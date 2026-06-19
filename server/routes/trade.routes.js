import { Router } from 'express';
import {
    executeBuy,
    executeSell,
    getTradeHistory,
    getTradesBySymbol
} from '../controllers/trade.controller.js';
import { checkAuth } from '../middlewares/checkAuth.js';
import {marketSessionMiddleware} from '../middlewares/marketSession.js';

const tradeRouter = Router();

tradeRouter.use(checkAuth);

tradeRouter.post('/buy',    marketSessionMiddleware,          executeBuy);
tradeRouter.post('/sell',    marketSessionMiddleware,          executeSell);
tradeRouter.get('/history',           getTradeHistory);
tradeRouter.get('/history/:symbol',   getTradesBySymbol);

export default tradeRouter;