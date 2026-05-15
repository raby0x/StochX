import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import {
    JWT_SECRET,
    JWT_REFRESH_SECRET,
    ACCESS_TOKEN_EXPIRES_IN,
    REFRESH_TOKEN_EXPIRES_IN
} from '../config/env.config.js';
import { ApiError } from '../utils/apiUtils.js';
import { HTTP_STATUS } from '../constants/constants.js';
import redisClient from '../config/redis.config.js';

// Generic signer
const signJwt = (payload, secret, expiresIn) => {
    if (!secret) {
        throw new ApiError(HTTP_STATUS.INTERNAL_SERVER_ERROR, 'JWT secret is not configured');
    }
    return jwt.sign(payload, secret, { expiresIn });
};

// ACCESS TOKEN (optimized payload)
export const createAccessToken = (user) => {
    const payload = {
        id: user._id.toString()
    };

    return signJwt(payload, JWT_SECRET, ACCESS_TOKEN_EXPIRES_IN);
};

// REFRESH TOKEN
export const createRefreshToken = (user) => {
    const payload = {
        id: user._id.toString()
    };

    return signJwt(payload, JWT_REFRESH_SECRET, REFRESH_TOKEN_EXPIRES_IN);
};

// Hash token (for refresh token storage)
export const hashToken = async (token) => {
    return bcrypt.hash(token, 10);
};

// Compare token
export const compareToken = async (token, hashedToken) => {
    return bcrypt.compare(token, hashedToken);
};

//  VERIFY JWT 
const verifyJwt = (token, secret) => {
    try {
        return jwt.verify(token, secret);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Token expired');
        }
        if (error.name === 'JsonWebTokenError') {
            throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token');
        }
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authentication failed');
    }
};

// Access / Refresh verifiers
export const verifyAccessToken = (token) => verifyJwt(token, JWT_SECRET);
export const verifyRefreshToken = (token) => verifyJwt(token, JWT_REFRESH_SECRET);

export const isTokenBlacklisted = async (token) => {
    try {
        const exists = await redisClient.get(`blacklist:${token}`);
        return !!exists;
    } catch (err) {
        console.error('Redis blacklist check error:', err);
        return false; // fail-open
    }
};

export const blacklistToken = async (token, expiresInSeconds) => {
    try {
        await redisClient.setEx(`blacklist:${token}`, expiresInSeconds, '1');
    } catch (err) {
        console.error('Redis blacklist set error:', err);
    }
};
