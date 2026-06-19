import express from 'express';
import { PORT, CLIENT_ORIGIN } from './config/env.config.js';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { globalErrorHandler } from './middlewares/errorMiddleware.js';
import authRouter from './routes/auth.routes.js';
import stockRouter from './routes/stock.routes.js';
import tradeRouter from './routes/trade.routes.js';
import watchlistRouter from './routes/watchlist.route.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import portfolioRouter from './routes/portfolio.routes.js';

const app = express();

if (!PORT) {
    console.error('Error: PORT is not defined in environment variables.');
    process.exit(1);
}

if (!CLIENT_ORIGIN) {
    console.error('Error: CLIENT_ORIGIN is not defined in environment variables.');
    process.exit(1);
}

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(helmet());
app.use(
    cors({
        origin: CLIENT_ORIGIN,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    })
);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
//app.use(apiLimiter); // enable in production

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'StochX API is running',
        pid: process.pid,
        time: new Date().toISOString()
    });
});

app.use('/api/auth', authRouter);
app.use('/api/stock', stockRouter);
app.use('/api/trade', tradeRouter);
app.use('/api/watchlist', watchlistRouter);
app.use('/api/portfolio', portfolioRouter);




app.use((req, res) => {
    res.status(404).json({
        success: false,
        statusCode: 404,
        message: `Route ${req.originalUrl} not found`
    });
});

app.use(globalErrorHandler);

export default app;
