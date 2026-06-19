import app from './app.js';
import { PORT } from './config/env.config.js';
import { connectToDataBase } from './config/db.config.js';
import { connectRedis } from './config/redis.config.js';
import {startPriceEngine} from './engine/priceEngine.js'
import { updateMarketOverviewCache } from './helpers/stock.helper.js';

const start = async () => {
    try {
        // connection to db and redis
        await connectToDataBase();
        await connectRedis();

        // seed overview cache on boot so first request never misses
        await updateMarketOverviewCache();

        // start price engine
        startPriceEngine();

        app.listen(PORT, () => {
            console.log(`[Server] PID ${process.pid} listening on port ${PORT}`);
        });
    } catch (err) {
        console.error('[Server] Failed to start:', err.message);
        process.exit(1);
    }
};

start();