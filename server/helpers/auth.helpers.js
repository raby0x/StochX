import redisClient from "../config/redis.config.js";
import crypto from 'crypto';
import { sendVerificationOtpEmail } from "../utils/emailUtils.js";
import { createAccessToken,createRefreshToken,hashToken } from "../utils/createToken.js";
import { cookieOptions, refreshCookieOptions } from '../constants/constants.js';

const OTP_TTL_SECONDS = 10 * 60; // 10 minutes
const otpKey = (email) => `cache:auth:otp:${email}`;

export const saveOtp = async (email, otp) => {
    await redisClient.setEx(otpKey(email), OTP_TTL_SECONDS, otp);
};

export const getOtp = async (email) => {
    return redisClient.get(otpKey(email));
};

export const deleteOtp = async (email) => {
    await redisClient.del(otpKey(email));
};

//Helper Functions

export const generateOtp = () => crypto.randomInt(100_000, 1_000_000).toString();

export const sanitizeUser = (userDoc) => {
    const { password, refreshToken, emailVerificationOtp, emailVerificationOtpExpiresAt, ...user } =
        userDoc.toObject ? userDoc.toObject() : userDoc;
    return user;
};

export const sanitizeInput = (...fields) => fields.map((f) => f?.trim() ?? '');

export const sendOtp = async (user) => {
    const otp = generateOtp();
    console.log(user.email)
    await saveOtp(user.email,otp)
    await sendVerificationOtpEmail(user.email, otp, user.name);
};

export const setAuthCookies = async (res, user) => {
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    user.refreshToken = await hashToken(refreshToken);
    await user.save({ validateBeforeSave: false });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, refreshCookieOptions);

    return { accessToken, refreshToken };
};