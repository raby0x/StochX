import cron from 'node-cron';
import Stock from '../models/stock.model.js';
import PriceHistory from '../models/priceHistory.model.js';
import redisClient from '../config/redis.config.js';
import { warmPriceHistoryCache } from '../helpers/stock.helper.js';

import {
    calculateRSI,
    calculateMACD,
    getCompositeSignal
} from './indicators/index.js';

import { updateMarketOverviewCache } from '../helpers/stock.helper.js';

import {
    isMarketOpen,
    isMarketOpeningMinute,
    isMarketClosingMinute
} from './marketHours.js';

const MARKET_MINUTES = 300;
const dt = 1 / MARKET_MINUTES;

/*
--------------------------------------------
Box-Muller Random Generator
--------------------------------------------
*/
const randomNormal = () => {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

/*
--------------------------------------------
GBM Price Step
--------------------------------------------
*/
const gbmStep = (price, drift, vol) => {
    const z = randomNormal();

    return price * Math.exp(
        (drift - 0.5 * vol * vol) * dt +
        vol * Math.sqrt(dt) * z
    );
};

/*
--------------------------------------------
Circuit Breaker ±10%
--------------------------------------------
*/
const clampToCircuit = (price, dayOpen) =>
    Math.min(Math.max(price, dayOpen * 0.9), dayOpen * 1.1);

const circuitTriggered = (price, dayOpen) =>
    price >= dayOpen * 1.099 || price <= dayOpen * 0.901;

/*
--------------------------------------------
Redis Helpers
--------------------------------------------
*/
const pushCandleToCache = async (symbol, candle) => {
    const key = `stock:${symbol}:history`;

    await redisClient.lPush(key, JSON.stringify(candle));
    await redisClient.lTrim(key, 0, 299);
};

const invalidateStockCache = async (symbol) => {
    await Promise.all([
        redisClient.del(`cache:stock:${symbol}`),
        redisClient.del('cache:stocks:all')
    ]);
};

/*
--------------------------------------------
Reset Daily Open (10:00 AM)
--------------------------------------------
*/
const resetDailyOpen = async () => {
    try {
        const stocks = await Stock.find({ isActive: true });

        await Promise.all(
            stocks.map(s => {
                s.openPrice = s.currentPrice;
                s.highPrice = s.currentPrice;
                s.lowPrice = s.currentPrice;
                s.volume = 0;
                return s.save();
            })
        );

        await Promise.all(
            stocks.map(s => invalidateStockCache(s.symbol))
        );

        console.log('[Engine] Market open reset (10:01 start)');
    } catch (err) {
        console.error('[Engine] Reset error:', err.message);
    }
};

/*
--------------------------------------------
Tick Single Stock
--------------------------------------------
*/
const tickStock = async (stock) => {
    let price = stock.currentPrice;
    let currentVol = stock.volatility;
    const dayOpen = stock.openPrice;

    if (circuitTriggered(price, dayOpen)) return;

    const ticks = 2 + Math.floor(Math.random() * 5);
    let tickHigh = price;
    let tickLow = price;

    for (let i = 0; i < ticks; i++) {
        const prev = price;

        price = gbmStep(price, stock.drift, currentVol);
        price = clampToCircuit(price, dayOpen);

        const ret = Math.abs((price - prev) / prev);
        currentVol = Math.min(Math.max(
            currentVol * 0.985 + ret * 0.35,
            0.008
        ), 0.035);

        tickHigh = Math.max(tickHigh, price);
        tickLow = Math.min(tickLow, price);
    }

    const newPrice = +price.toFixed(2);

    const tickVolume = Math.floor(
        (80000 + Math.random() * 320000) *
        (1 / MARKET_MINUTES) *
        (0.5 + Math.random()) *
        (1 + currentVol * 4)
    );

    /*
    --------------------------------------------
    Update stock state
    --------------------------------------------
    */
    stock.currentPrice = newPrice;
    stock.highPrice = Math.max(stock.highPrice, newPrice);
    stock.lowPrice = Math.min(stock.lowPrice, newPrice);
    stock.volume += tickVolume;

    const candle = {
        symbol: stock.symbol,
        date: new Date(),
        open: +stock.openPrice.toFixed(2),
        high: +tickHigh.toFixed(2),
        low: +tickLow.toFixed(2),
        close: newPrice,
        volume: tickVolume
    };

    /*
    --------------------------------------------
    Indicators (RSI / MACD / Signal)
    --------------------------------------------
    */
    const history = await PriceHistory
        .find({ symbol: stock.symbol })
        .sort({ date: -1 })
        .limit(100)
        .select('close -_id')
        .lean();

    const closes = history.map(h => h.close).reverse();
    closes.push(newPrice);

    const rsi = calculateRSI(closes);
    const macd = calculateMACD(closes);

    stock.rsi = rsi.value;
    stock.macdSignal = macd.macdSignal;
    stock.compositeSignal = getCompositeSignal(rsi, macd);
    stock.dayChange = +((newPrice - dayOpen) / dayOpen * 100).toFixed(2);

    /*
    --------------------------------------------
    Persist changes (DB + Redis)
    --------------------------------------------
    */
    await Promise.all([
        stock.save(),
        PriceHistory.create(candle),
        pushCandleToCache(stock.symbol, candle),
    ]);
};

/*
--------------------------------------------
Market Engine Cron
--------------------------------------------
*/
export const startPriceEngine = () => {
    cron.schedule('* * * * *', async () => {
        try {
            /*
            ----------------------------------------
            Reset at 9:50 (pre-market warmup)
            ----------------------------------------
            */
            if (isMarketOpeningMinute()) {
                await resetDailyOpen();
                await warmPriceHistoryCache();
            }

            /*
            ----------------------------------------
            Skip if market closed
            ----------------------------------------
            */
            if (!isMarketOpen()) return;

            const stocks = await Stock.find({ isActive: true });

            const results = await Promise.allSettled(
                stocks.map(tickStock)
            );

            const failed = results.filter(r => r.status === 'rejected');

            if (failed.length) {
                failed.forEach(f =>
                    console.error('[Engine] Tick failed:', f.reason?.message)
                );
            }

            /*
            ----------------------------------------
            Update global overview 
            ----------------------------------------
            */
            await updateMarketOverviewCache();

            console.log(
                `[Engine] Tick complete — ${new Date().toLocaleTimeString()} — ${stocks.length} stocks`
            );

            /*
            ----------------------------------------
            Market close log
            ----------------------------------------
            */
            if (isMarketClosingMinute()) {
                console.log('[Engine] Market closed — last candle saved');
            }

        } catch (err) {
            console.error('[Engine] Cron error:', err.message);
        }
    });

    console.log('[Engine] Price engine running (10:01–15:00)');
};