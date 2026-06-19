import { ApiError, ApiResponse, asyncHandler } from '../utils/apiUtils.js';
import { HTTP_STATUS } from '../constants/constants.js';
import redisClient from '../config/redis.config.js';
import Stock from '../models/stock.model.js';
import Portfolio from '../models/portfolio.model.js';
import Trade from '../models/trade.model.js';
import User from '../models/user.model.js';




// ── get live price — Redis first, MongoDB fallback ────────────
const getLivePrice = async (symbol) => {
    try {
        const cached = await redisClient.get(`cache:stock:${symbol}`);
        if (cached) {
            const { data: { stock } } = JSON.parse(cached);
            if (stock?.currentPrice) return stock.currentPrice;
        }
    } catch (err) {
        console.error(`[Trade] Redis price fetch error ${symbol}:`, err.message);
    }

    // fallback — hit MongoDB
    const stock = await Stock.findOne({ symbol, isActive: true })
        .select('currentPrice')
        .lean();

    if (!stock) throw new ApiError(HTTP_STATUS.NOT_FOUND, `Stock ${symbol} not found`);

    return stock.currentPrice;
};

// ── POST /api/trade/buy ───────────────────────────────────────
export const executeBuy = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    let { symbol, qty } = req.body;

    symbol = symbol?.trim().toUpperCase();
    qty    = parseInt(qty);

    if (!symbol || !qty || qty < 10) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Valid symbol and quantity are required');
    }

    // fetch stock for name + sector
    const stock = await Stock
        .findOne({ symbol, isActive: true })
        .select('symbol name sector currentPrice')
        .lean();

    if (!stock) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, `Stock ${symbol} not found`);
    }

    // get live price from Redis
    const livePrice = await getLivePrice(symbol);
    const totalCost = parseFloat((livePrice * qty).toFixed(2));

    // check balance
    const user = await User.findById(userId);
    if (!user) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');

    if (user.balance < totalCost) {
        throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            `Insufficient balance. Need ₹${totalCost} but have ₹${user.balance.toFixed(2)}`
        );
    }

    // deduct balance
    user.balance = parseFloat((user.balance - totalCost).toFixed(2));
    await user.save({ validateBeforeSave: false });

    // upsert portfolio holding
    const existing = await Portfolio.findOne({ userId, symbol });

    if (existing) {
        const newQty      = existing.qty + qty;
        const newAvgPrice = parseFloat(
            ((existing.avgBuyPrice * existing.qty + livePrice * qty) / newQty).toFixed(4)
        );
        existing.qty           = newQty;
        existing.avgBuyPrice   = newAvgPrice;
        existing.totalInvested = parseFloat((existing.totalInvested + totalCost).toFixed(2));
        await existing.save();
    } else {
        await Portfolio.create({
            userId,
            symbol,
            companyName:   stock.name,
            sector:        stock.sector,
            qty,
            avgBuyPrice:   livePrice,
            totalInvested: totalCost
        });
    }

    // log trade
    const trade = await Trade.create({
        userId,
        symbol,
        companyName:  stock.name,
        type:         'BUY',
        qty,
        priceAtTrade: livePrice,
        totalValue:   totalCost
    });

    return new ApiResponse(HTTP_STATUS.CREATED, `Bought ${qty} share(s) of ${symbol}`, {
        trade,
        newBalance:    user.balance,
        executedPrice: livePrice,
        totalCost
    }).send(res);
});

// ── POST /api/trade/sell ──────────────────────────────────────
export const executeSell = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    let { symbol, qty } = req.body;

    symbol = symbol?.trim().toUpperCase();
    qty    = parseInt(qty);

    if (!symbol || !qty || qty < 1) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Valid symbol and quantity are required');
    }

    // check holding
    const holding = await Portfolio.findOne({ userId, symbol });
    if (!holding || holding.qty < qty) {
        throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            `Insufficient shares. You own ${holding?.qty || 0} share(s) of ${symbol}`
        );
    }

    // get live price from Redis
    const livePrice   = await getLivePrice(symbol);
    const revenue     = parseFloat((livePrice * qty).toFixed(2));
    const realizedPnL = parseFloat(((livePrice - holding.avgBuyPrice) * qty).toFixed(2));

    // update holding
    holding.qty           -= qty;
    holding.totalInvested  = parseFloat((holding.totalInvested - holding.avgBuyPrice * qty).toFixed(2));
    holding.realizedPnL    = parseFloat((holding.realizedPnL + realizedPnL).toFixed(2));

    if (holding.qty === 0) {
        await holding.deleteOne();
    } else {
        await holding.save();
    }

    // credit balance
    const user = await User.findById(userId);
    user.balance = parseFloat((user.balance + revenue).toFixed(2));
    await user.save({ validateBeforeSave: false });

    // log trade
    const trade = await Trade.create({
        userId,
        symbol,
        companyName:       holding.companyName,
        type:              'SELL',
        qty,
        priceAtTrade:      livePrice,
        totalValue:        revenue,
        realizedPnL,
        avgBuyPriceAtSell: holding.avgBuyPrice
    });

    return new ApiResponse(HTTP_STATUS.OK, `Sold ${qty} share(s) of ${symbol}`, {
        trade,
        newBalance:    user.balance,
        executedPrice: livePrice,
        revenue,
        realizedPnL
    }).send(res);
});

// ── GET /api/trade/history ────────────────────────────────────
export const getTradeHistory = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { symbol, type, page = 1, limit = 10 } = req.query;

    const filter = { userId };
    if (symbol) filter.symbol = symbol.toUpperCase();
    if (type)   filter.type   = type.toUpperCase();

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Trade.countDocuments(filter);
    const trades = await Trade
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

    return new ApiResponse(HTTP_STATUS.OK, 'Trade history fetched', {
        trades,
        pagination: {
            total,
            page:  parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(total / parseInt(limit))
        }
    }).send(res);
});

// ── GET /api/trade/history/:symbol ───────────────────────────
export const getTradesBySymbol = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const symbol = req.params.symbol?.toUpperCase();

    const trades = await Trade
        .find({ userId, symbol })
        .sort({ createdAt: -1 })
        .lean();

    return new ApiResponse(HTTP_STATUS.OK, 'Trades fetched', { trades }).send(res);
});