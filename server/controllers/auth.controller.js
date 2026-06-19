// controllers/auth.controller.js

import User from '../models/user.model.js';
import bcrypt from 'bcrypt';
import { compareToken, verifyRefreshToken } from '../utils/createToken.js';
import { cookieOptions, refreshCookieOptions, HTTP_STATUS } from '../constants/constants.js';
import { ApiResponse, ApiError, asyncHandler } from '../utils/apiUtils.js';
import {
    sanitizeInput,
    sanitizeUser,
    setAuthCookies,
    sendOtp,
    getOtp,
    deleteOtp
} from '../helpers/auth.helpers.js';

const SALT_ROUNDS = 10;

//Auth Controllers

export const handleSignUp = asyncHandler(async (req, res) => {
    const [name, email, password] = sanitizeInput(
        req.body.name,
        req.body.email?.toLowerCase(),
        req.body.password
    );

    if (!name || !email || !password) {
        throw new ApiError(HTTP_STATUS.VALIDATION_ERROR, 'All fields are required');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new ApiError(HTTP_STATUS.VALIDATION_ERROR, 'Invalid email address');
    }

    if (password.length < 6) {
        throw new ApiError(HTTP_STATUS.VALIDATION_ERROR, 'Password must be at least 6 characters');
    }

    const existingUser = await User.findOne({ email }).lean();

    if (existingUser) {
        if (!existingUser.isEmailVerified) {
            await sendOtp(existingUser);
            return new ApiResponse(
                HTTP_STATUS.CONFLICT,
                'Verification code resent. Please verify your account.'
            ).send(res);
        }
        throw new ApiError(HTTP_STATUS.CONFLICT, 'User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({ name, email, password: hashedPassword });
    await sendOtp(user);

    return new ApiResponse(
        HTTP_STATUS.CREATED,
        'Account created. Verification code sent to your email.',
        { user: sanitizeUser(user) }
    ).send(res);
});

export const handleVerifyEmail = asyncHandler(async (req, res) => {
    const [email, otp] = sanitizeInput(req.body.email?.toLowerCase(), req.body.otp);

    if (!email || !otp) {
        throw new ApiError(HTTP_STATUS.VALIDATION_ERROR, 'Email and OTP are required');
    }

    const storedOtp = await getOtp(email);

    if (!storedOtp) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'OTP Expired or Not Found!');
    }

    if (storedOtp !== otp) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid Verification Code!');
    }

    const user = await User.findOne({ email }).select('+refreshToken');
    if (!user) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not Found!');
    if (user.isEmailVerified) throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Email already verified');

    await deleteOtp(email);

    user.isEmailVerified = true;
    const { accessToken } = await setAuthCookies(res, user);

    return new ApiResponse(HTTP_STATUS.OK, 'Email verified successfully', {
        user: sanitizeUser(user),
        accessToken
    }).send(res);
});

export const handleResendVerificationOtp = asyncHandler(async (req, res) => {
    const [email] = sanitizeInput(req.body.email?.toLowerCase());

    if (!email) throw new ApiError(HTTP_STATUS.VALIDATION_ERROR, 'Email is required');

    const user = await User.findOne({ email }).select('+isEmailVerified');

    if (!user) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
    if (user.isEmailVerified) throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Email already verified');

    await sendOtp(user);

    return new ApiResponse(HTTP_STATUS.OK, 'New verification code sent to your email').send(res);
});

export const handleSignIn = asyncHandler(async (req, res) => {
    const [email, password] = sanitizeInput(req.body.email?.toLowerCase(), req.body.password);

    if (!email || !password) {
        throw new ApiError(HTTP_STATUS.VALIDATION_ERROR, 'All fields are required');
    }

    const user = await User.findOne({ email }).select('+password +refreshToken');

    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials');
    }

    if (!user.isEmailVerified) {
        throw new ApiError(
            HTTP_STATUS.FORBIDDEN,
            'Please verify your email before signing in. Use resend verification if you need a new code.'
        );
    }

    const { accessToken } = await setAuthCookies(res, user);

    return new ApiResponse(HTTP_STATUS.OK, 'Sign in successful', {
        user: sanitizeUser(user),
        accessToken
    }).send(res);
});

export const handleRefreshToken = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken ?? req.body?.refreshToken;

    if (!refreshToken) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Refresh token missing');
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user?.refreshToken) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
    }

    if (!user.isEmailVerified) {
        throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Email not verified');
    }

    const isValid = await compareToken(refreshToken, user.refreshToken);
    if (!isValid) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
    }

    user.refreshToken = undefined;
    await user.save({ validateBeforeSave: false });

    const { accessToken } = await setAuthCookies(res, user);

    return new ApiResponse(HTTP_STATUS.OK, 'Token refreshed', { accessToken }).send(res);
});

export const handleLogout = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
        try {
            const decoded = verifyRefreshToken(refreshToken);
            const user = await User.findById(decoded.id).select('+refreshToken');
            if (user) {
                user.refreshToken = undefined;
                await user.save({ validateBeforeSave: false });
            }
        } catch {
            // Silently ignore invalid/expired refresh tokens on logout
        }
    }

    res.clearCookie('accessToken', cookieOptions);
    res.clearCookie('refreshToken', refreshCookieOptions);

    return new ApiResponse(HTTP_STATUS.OK, 'Logged out successfully').send(res);
});

export const getUserDetail = asyncHandler(async (req, res) => {
    return new ApiResponse(HTTP_STATUS.OK, 'User details retrieved', {
        user: sanitizeUser(req.user)
    }).send(res);
});
