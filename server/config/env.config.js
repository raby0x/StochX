import { config } from 'dotenv';

config({ path: '.env.local' });

const requiredVars = ['PORT', 'MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET', 'CLIENT_ORIGIN', 'FRONTEND_URL'];
const missingVars = requiredVars.filter((key) => !process.env[key]);

if (missingVars.length) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
}

export const {
    PORT,
    MONGO_URI,
    CLIENT_ORIGIN,
    JWT_SECRET,
    JWT_REFRESH_SECRET,
    FRONTEND_URL,
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_USER,
    EMAIL_PASS,
    DB_NAME = 'tradex-db',
    ACCESS_TOKEN_EXPIRES_IN = '15m',
    REFRESH_TOKEN_EXPIRES_IN = '7d',
    MARKET_SESSION_TTL
} = process.env;

export const EMAIL_CONFIGURED = Boolean(EMAIL_HOST && EMAIL_PORT && EMAIL_USER && EMAIL_PASS);
