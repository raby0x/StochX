import { Router } from 'express';
import {
    getUserDetail,
    handleLogout,
    handleSignIn,
    handleSignUp,
    handleVerifyEmail,
    handleResendVerificationOtp,
    handleRefreshToken
} from '../controllers/auth.controller.js';
import { checkAuth } from '../middlewares/checkAuth.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const authRouter = Router();

authRouter.post('/sign-up', authLimiter, handleSignUp);
authRouter.post('/verify-email', authLimiter, handleVerifyEmail);
authRouter.post('/resend-verification-otp', authLimiter, handleResendVerificationOtp);
authRouter.post('/sign-in', authLimiter, handleSignIn);
authRouter.post('/refresh-token', authLimiter, handleRefreshToken);

authRouter.post('/logout', checkAuth, handleLogout);

authRouter.get('/me', checkAuth, getUserDetail);

export default authRouter;