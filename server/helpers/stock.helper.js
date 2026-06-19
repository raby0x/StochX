import redisClient from '../config/redis.config.js';
import PriceHistory from '../models/priceHistory.model.js';
import Stock from '../models/stock.model.js';

export const getHistoryFromCache = async (symbol) => {
    const key = `stock:${symbol}:history`;

    const len = await redisClient.lLen(key);

    if (len >= 300) {
        const raw = await redisClient.lRange(key, 0, 299);

        return raw
            .map(JSON.parse)
            .sort((a,b)=>a.date-b.date);
    }


    const history = await PriceHistory.find({symbol})
        .sort({date:-1})
        .limit(300)
        .lean();


    if(history.length){

        await redisClient.del(key);

        const pipeline = redisClient.multi();

        for(const candle of history){
            pipeline.rPush(
                key,
                JSON.stringify(candle)
            );
        }

        await pipeline.exec();

        await redisClient.lTrim(key,0,299);
    }


    return history.reverse();
};


export const warmPriceHistoryCache = async () => {
    const stocks = await Stock.find({ isActive: true }).lean();

    for (const stock of stocks) {
        const key = `stock:${stock.symbol}:history`;

        const history = await PriceHistory.find({ symbol: stock.symbol })
            .sort({ date: 1 }) // oldest → newest (IMPORTANT)
            .limit(300)
            .lean();

        if (!history.length) continue;

        await redisClient.del(key);

        const pipeline = redisClient.multi();

        for (const candle of history) {
            pipeline.lPush(key, JSON.stringify(candle));
        }

        await pipeline.exec();

        await redisClient.lTrim(key, 0, 299);
    }

    console.log('[Engine] Cache warm completed');
};

export const pushCandleToCache = async (symbol, candle) => {
    const key = `stock:${symbol}:history`;
    await redisClient.lPush(key, JSON.stringify(candle));
};



// Market Overview Cache Builder (60s TTL)
export const updateMarketOverviewCache = async () => {
    try {
        const cached = await redisClient.get('cache:stocks:all');
        if (!cached) return;

        let parsed;
        try {
            parsed = JSON.parse(cached);
        } catch {
            return;
        }

        const stocks = parsed?.data ?? parsed ?? [];

        if (!Array.isArray(stocks) || stocks.length === 0) return;

        const withChange = stocks.map((s) => {
            const open = Number(s.openPrice);
            const current = Number(s.currentPrice);
            const volume = Number(s.volume ?? 0);

            const dayChange =
                open > 0
                    ? +(((current - open) / open) * 100).toFixed(2)
                    : 0;

            return {
                ...s,
                openPrice: open,
                currentPrice: current,
                volume,
                dayChange
            };
        });

        const sortedByChange = [...withChange].sort(
            (a, b) => b.dayChange - a.dayChange
        );

        const topGainers = sortedByChange.slice(0, 5);
        const topLosers = sortedByChange.slice(-5).reverse();

        const mostActive = [...withChange]
            .sort((a, b) => b.volume - a.volume)
            .slice(0, 5);

        // Save overview with 60s expiry
        await redisClient.set(
            'stocks:overview',
            JSON.stringify({
                topGainers,
                topLosers,
                mostActive,
                updatedAt: Date.now()
            }),
            { EX: 60 }
        );

    } catch (err) {
        console.error('[Overview] Cache update failed:', err.message);
    }
};
