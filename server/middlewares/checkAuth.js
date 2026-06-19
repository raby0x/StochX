// middleware/checkAuth.js — access JWT + optional Redis user cache
import { HTTP_STATUS } from '../constants/constants.js';
import { verifyAccessToken, isTokenBlacklisted } from '../utils/createToken.js';
import { ApiError, asyncHandler } from '../utils/apiUtils.js';
import User from '../models/user.model.js';
import redisClient from '../config/redis.config.js';


const AUTH_CACHE_TTL = 5 * 60; // 5 minutes in seconds

//Helper Functions

const extractToken = (req) => {
    const authHeader = req.get('Authorization');

    if (authHeader?.startsWith('Bearer ')) {
        const raw = authHeader.slice(7).trim();
        return raw.length ? raw : null;
    }

    const cookieToken = req.cookies?.accessToken;
    if (typeof cookieToken === 'string' && cookieToken.trim().length) {
        return cookieToken.trim();
    }

    return null;
};

const decodeToken = (token) => {
    try {
        return verifyAccessToken(token);
    } catch {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired token');
    }
};

const getCachedUser = async (cacheKey) => {
    try {
        const raw = await redisClient.get(cacheKey);
        if (!raw) return null;

        const parsed = JSON.parse(raw);
        return parsed?._id ? parsed : null; // guard against corrupt cache
    } catch (err) {
        console.error('[Auth] Redis GET error:', err.message);
        return null;
    }
};

const setCachedUser = async (cacheKey, user) => {
    try {
        await redisClient.setEx(cacheKey, AUTH_CACHE_TTL, JSON.stringify(user));
    } catch (err) {
        console.error('[Auth] Redis SET error:', err.message);
    }
};

const fetchUserFromDB = async (userId) => {
    const user = await User.findById(userId)
        .select('-password -refreshToken')
        .lean();

    if (!user) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'User no longer exists');
    }

    return user;
};

//Middleware

export const checkAuth = asyncHandler(async (req, _res, next) => {
    const token = extractToken(req);

    if (!token) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authorization token missing');
    }

    const { id: userId } = decodeToken(token);

    if (!userId) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token payload');
    }

    if (await isTokenBlacklisted(token)) {
        throw new ApiError(
            HTTP_STATUS.UNAUTHORIZED,
            'Token has been invalidated. Please sign in again.'
        );
    }

    const cacheKey = `cache:auth:user:${userId}`;

    const cachedUser = await getCachedUser(cacheKey);
    if (cachedUser) {
        req.user = cachedUser;
        return next();
    }

    const user = await fetchUserFromDB(userId);
    await setCachedUser(cacheKey, user);

    req.user = user;
    next();
});