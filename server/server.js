import cluster from 'cluster';
import os from 'os';
import app from './app.js';
import { PORT } from './config/env.config.js';
import { connectToDataBase } from './config/db.config.js';
import { connectRedis } from './config/redis.config.js';
import { updateMarketOverviewCache } from './helpers/stock.helper.js';

const NUM_WORKERS = Math.max(1, os.cpus().length - 1);
const MAX_RESTARTS = 5;
const isProd = process.env.NODE_ENV === 'production';

//Primary Process

const startPrimary = () => {
    console.log(`[Primary] PID ${process.pid} — forking ${NUM_WORKERS} workers`);


    for (let i = 0; i < NUM_WORKERS; i++) {
        cluster.fork();
    }

    let restartCount = 0;

    cluster.on('exit', (worker, code, signal) => {
        const reason = signal ?? `exit code ${code}`;
        console.warn(`[Primary] Worker ${worker.process.pid} died (${reason})`);

        if (restartCount >= MAX_RESTARTS) {
            console.error('[Primary] Max restarts reached. Shutting down.');
            process.exit(1);
            return;
        }

        restartCount++;
        console.log(`[Primary] Restarting worker (${restartCount}/${MAX_RESTARTS})`);
        cluster.fork();
    });

    cluster.on('online', (worker) => {
        console.log(`[Primary] Worker ${worker.process.pid} is online`);
    });
};

//Worker Process

const startWorker = async () => {
    try {
        await connectToDataBase();
        await connectRedis();
        

        app.listen(PORT, () => {
            console.log(`[Worker] PID ${process.pid} listening on port ${PORT}`);
        });
    } catch (err) {
        console.error(`[Worker] PID ${process.pid} failed to start:`, err.message);
        process.exit(1);
    }
};

//Entry Point

if (cluster.isPrimary && isProd) {
    startPrimary();
} else {
    startWorker();
}
