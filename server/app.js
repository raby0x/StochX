import express from 'express';
import { PORT, CLIENT_ORIGIN } from './config/env.config.js';
import { connectToDataBase } from './config/db.config.js';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { globalErrorHandler } from './middlewares/errorMiddleware.js';
import authRouter from './routes/auth.routes.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import stockRouter from './routes/stock.routes.js';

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
app.use(cors({
    origin:       "*", 
    credentials: true,                   
    methods:     ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
// app.use(apiLimiter);

app.use('/api/auth', authRouter);
app.use('/api/stock',stockRouter);

app.get('/', (req, res) => {
    res.status(200).json({ message: 'StochX API ON FULL POWER MODE!' });
});

app.use((req, res) => {
    res.status(404).json({
        status: 'Failed',
        statusCode: 404,
        message: 'Route not found'
    });
});

app.use(globalErrorHandler);

export default app;

