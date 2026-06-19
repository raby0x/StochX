import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: [30, 'Name cannot exceed 30 characters']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address']
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false
        },
        balance: {
            type: Number,
            default: 10_0000,
            min: [0, 'Balance cannot be negative']
        },
        isEmailVerified: {
            type: Boolean,
            default: false
        },
        emailVerificationOtp: {
            type: String,
            select: false
        },
        emailVerificationOtpExpiresAt: {
            type: Date,
            select: false
        },
        refreshToken: {
            type: String,
            select: false
        }
    },
    { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
