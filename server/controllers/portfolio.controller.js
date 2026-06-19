import { ApiResponse, asyncHandler } from '../utils/apiUtils.js';
import { HTTP_STATUS } from '../constants/constants.js';
import Portfolio from '../models/portfolio.model.js';
import Stock from '../models/stock.model.js';
import redisClient from '../config/redis.config.js';

// ── get live price ────────────────────────────────────────────
const getLivePrice = async (symbol) => {
    try {
        const cached = await redisClient.get(`cache:stock:${symbol}`);

        if (cached) {
            const {
                data: { stock }
            } = JSON.parse(cached);

            if (stock?.currentPrice) {
                return Number(stock.currentPrice);
            }
        }
    } catch (err) {
        console.error(
            `[Portfolio] Redis error ${symbol}:`,
            err.message
        );
    }

    const stock = await Stock.findOne({
        symbol,
        isActive: true
    })
        .select('currentPrice')
        .lean();

    return stock?.currentPrice || 0;
};

// ── GET /api/portfolio ────────────────────────────────────────
export const getPortfolio = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const holdings = await Portfolio.find({
        userId,
        qty: { $gt: 0 }
    })
        .sort({ symbol: 1 })
        .lean();

    const portfolio = await Promise.all(
        holdings.map(async (holding) => {
            const livePrice = await getLivePrice(
                holding.symbol
            );

            const currentValue = Number(
                (livePrice * holding.qty).toFixed(2)
            );

            const unrealizedPnL = Number(
                (currentValue - holding.totalInvested).toFixed(2)
            );

            const unrealizedPnLPercent =
                holding.totalInvested > 0
                    ? Number(
                          (
                              (unrealizedPnL /
                                  holding.totalInvested) *
                              100
                          ).toFixed(2)
                      )
                    : 0;

            return {
                ...holding,
                livePrice,
                currentValue,
                unrealizedPnL,
                unrealizedPnLPercent
            };
        })
    );

    return new ApiResponse(
        HTTP_STATUS.OK,
        'Portfolio fetched successfully',
        { holdings: portfolio }
    ).send(res);
});

// ── GET /api/portfolio/summary ────────────────────────────────
export const getPortfolioSummary = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const holdings = await Portfolio.find({
        userId,
        qty: { $gt: 0 }
    }).lean();

    // parallel — not sequential
    const livePrices = await Promise.all(
        holdings.map(h => getLivePrice(h.symbol))
    );

    let totalInvested = 0;
    let currentValue  = 0;
    let realizedPnL   = 0;

    holdings.forEach((holding, i) => {
        totalInvested += holding.totalInvested;
        currentValue  += livePrices[i] * holding.qty;
        realizedPnL   += holding.realizedPnL || 0;
    });

    totalInvested  = Number(totalInvested.toFixed(2));
    currentValue   = Number(currentValue.toFixed(2));

    const unrealizedPnL    = Number((currentValue - totalInvested).toFixed(2));
    const totalPnL         = Number((realizedPnL + unrealizedPnL).toFixed(2));
    const totalPnLPercent  = totalInvested > 0
        ? Number(((unrealizedPnL / totalInvested) * 100).toFixed(2))
        : 0;

    return new ApiResponse(HTTP_STATUS.OK, 'Portfolio summary fetched', {
        totalHoldings: holdings.length,
        totalInvested,
        currentValue,
        unrealizedPnL,
        realizedPnL,
        totalPnL,
        totalPnLPercent,
        cashBalance: req.user.balance,
        netWorth: Number((currentValue + req.user.balance).toFixed(2))
    }).send(res);
});
// ── GET /api/portfolio/:symbol ────────────────────────────────
export const getHoldingBySymbol = asyncHandler(
    async (req, res) => {
        const userId = req.user._id;
        const symbol =
            req.params.symbol?.toUpperCase();

        const holding = await Portfolio.findOne({
            userId,
            symbol
        }).lean();

        if (!holding) {
            return new ApiResponse(
                HTTP_STATUS.OK,
                'Holding not found',
                null
            ).send(res);
        }

        const livePrice = await getLivePrice(
            holding.symbol
        );

        const currentValue = Number(
            (livePrice * holding.qty).toFixed(2)
        );

        const unrealizedPnL = Number(
            (
                currentValue -
                holding.totalInvested
            ).toFixed(2)
        );

        return new ApiResponse(
            HTTP_STATUS.OK,
            'Holding fetched successfully',
            {
                ...holding,
                livePrice,
                currentValue,
                unrealizedPnL
            }
        ).send(res);
    }
);