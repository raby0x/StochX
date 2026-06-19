import { ApiError, ApiResponse, asyncHandler } from '../utils/apiUtils.js';
import Stock from '../models/stock.model.js';
import { HTTP_STATUS } from '../constants/constants.js';
import priceHistory from '../models/priceHistory.model.js';
import StockFinancials from '../models/stockFinancials.model.js';
import { getHistoryFromCache, updateMarketOverviewCache } from '../helpers/stock.helper.js';
import redisClient from '../config/redis.config.js';
import PriceHistory from '../models/priceHistory.model.js';

export const getAllStockData = asyncHandler(async (req, res) => {
    const stockData = await Stock.find({ isActive: true })
        .select('symbol name sector currentPrice openPrice lowPrice highPrice dayChange volume rsi macd compositeSignal')
        .lean();

    if (stockData.length === 0) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'No Stock Data Found!');

    return new ApiResponse(HTTP_STATUS.OK, 'Stock Data', stockData).send(res);
});

export const getSpecificStockData = asyncHandler(async (req, res) => {
    const symbol = req.params.symbol;

    if (!symbol) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Symbol is required');
    }

    const [stock, financials] = await Promise.all([
        Stock.findOne({symbol : symbol.toUpperCase()}).lean(),
        StockFinancials.findOne({symbol : symbol.toUpperCase()}).lean()
    ])

    if (!stock) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Stock Not Found!');
    }
  
    return new ApiResponse(HTTP_STATUS.OK, 'Data fetch Success', {stock,financials}).send(res);
});

export const getStockPriceHistory = asyncHandler(async (req, res) => {
    const symbol = req.params.symbol?.toUpperCase();

    if (!symbol) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Symbol is required');
    }

    let history = await getHistoryFromCache(symbol);

    if(history.length === 0){
        history = await PriceHistory.find({ symbol }).sort({ date: 1 }).limit(300).lean();
    }

    return new ApiResponse(HTTP_STATUS.OK, 'Price history fetched', {
        symbol,
        count: history.length,
        history
    }).send(res);
});


export const getMarketOverview = asyncHandler(async (req, res) => {
    let cached = await redisClient.get('stocks:overview');

    if(!cached){
        await updateMarketOverviewCache()
        cached = await redisClient.get('stocks:overview')
    }

    if (!cached) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Market overview not available yet');
    }

    return new ApiResponse(
        HTTP_STATUS.OK,
        'Market overview fetched',
        JSON.parse(cached)
    ).send(res);
});


