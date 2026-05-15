import redisClient from '../config/redis.config.js';
import PriceHistory from '../models/priceHistory.model.js';
import Stock from '../models/stock.model.js';

export const getHistoryFromCache = async (symbol) => {
    const key = `stock:${symbol}:history`;

    const len = await redisClient.lLen(key);

    if (len > 0) {
        const raw = await redisClient.lRange(key, 0, -1);

        return raw.map((c) => JSON.parse(c)).reverse();
    }

    const history = await PriceHistory.find({ symbol })
        .sort({ date: 1 })
        .select('-_id symbol date open high low close volume')
        .lean();

    if (history.length > 0) {
        const pipeline = redisClient.multi();
        for (const candle of history) {
            pipeline.rPush(key, JSON.stringify(candle));
        }

        await pipeline.exec();
    }

    return history;
};

export const pushCandleToCache = async (symbol, candle) => {
    const key = `stock:${symbol}:history`;
    await redisClient.lPush(key, JSON.stringify(candle));
};

export const updateMarketOverviewCache = async () => {
    const cached = await redisClient.get('cache:stocks:all');
    console.log(cached);
    if (!cached) return; 

    const { data: stocks } = JSON.parse(cached);

    const withChange = stocks.map(s => ({
        ...s,
        dayChange: s.openPrice
            ? parseFloat(((s.currentPrice - s.openPrice) / s.openPrice * 100).toFixed(2))
            : 0
    }));

    const byChange   = [...withChange].sort((a, b) => b.dayChange - a.dayChange);
    const topGainers = byChange.slice(0, 3);
    const topLosers  = byChange.slice(-3).reverse();
    const mostActive = [...withChange]
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 3);

    await redisClient.set('stocks:overview', JSON.stringify({
        topGainers,
        topLosers,
        mostActive
    }));
};
