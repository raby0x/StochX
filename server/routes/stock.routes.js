import e from 'express';
import { cache } from '../middlewares/redisCache.js';
import {
    getAllStockData,
    getSpecificStockData,
    getStockPriceHistory,
    getMarketOverview
} from '../controllers/stock.controller.js';
import { MARKET_SESSION_TTL } from '../config/env.config.js';

const stockRouter = e.Router();

stockRouter.get(
    '/all',
    cache(MARKET_SESSION_TTL, () => 'stocks:all'),
    getAllStockData
);
stockRouter.get(
    '/each/:symbol',
    cache(MARKET_SESSION_TTL, (req) => `stock:${req.params.symbol.toUpperCase()}`),
    getSpecificStockData
);
stockRouter.get('/:symbol/history', getStockPriceHistory);

stockRouter.get(
    '/overview',
    cache(MARKET_SESSION_TTL, () => 'stocks:overview'),
    getMarketOverview
)

export default stockRouter;
