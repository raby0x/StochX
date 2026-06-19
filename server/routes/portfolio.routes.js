import express from 'express';
import {
    getPortfolio,
    getPortfolioSummary,
    getHoldingBySymbol
} from '../controllers/portfolio.controller.js';
import { checkAuth } from '../middlewares/checkAuth.js';


const portfolioRouter = express.Router();

portfolioRouter.use(checkAuth);

portfolioRouter.get('/', getPortfolio);
portfolioRouter.get('/summary', getPortfolioSummary);
portfolioRouter.get('/:symbol', getHoldingBySymbol);

export default portfolioRouter;