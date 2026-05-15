import crypto from 'crypto';
import redisClient from '../config/redis.config.js';

const getCacheKey = (req) => {
    const authHeader = req.get('Authorization');
    const token = authHeader?.startsWith('Bearer ')
        ? authHeader.substring(7)
        : req.cookies?.authToken;

    const identifier = token ? crypto.createHash('sha256').update(token).digest('hex') : req.ip;

    return `cache:${identifier}:${req.originalUrl}`;
};

export const cache =
    (ttlSeconds = 60, keyFn) =>
    async (req, res, next) => {
        const key = keyFn ? `cache:${keyFn(req)}` : getCacheKey(req);

        try {
            const cached = await redisClient.get(key);
            if (cached) return res.status(200).json(JSON.parse(cached));
        } catch (err) {
            console.error('[Cache] GET error:', err.message);
            return next();
        }

        const originalJson = res.json.bind(res);

        res.json = async (body) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                try {
                    await redisClient.setEx(key, ttlSeconds, JSON.stringify(body));
                } catch (err) {
                    console.error('[Cache] SET error:', err.message);
                }
            }
            return originalJson(body);
        };

        next();
    };
