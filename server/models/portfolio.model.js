import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        symbol: {
            type: String,
            required: true,
            uppercase: true,
            trim: true
        },
        companyName: {
            type: String,
            trim: true
        },
        sector: {
            type: String,
            trim: true
        },
        qty: {
            type: Number,
            required: true,
            min: 0
        },
        avgBuyPrice: {
            type: Number,
            required: true,
            min: 0
        },
        totalInvested: {
            type: Number,
            required: true,
            min: 0
        },
        realizedPnL: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// one holding per user per symbol
portfolioSchema.index({ userId: 1, symbol: 1 }, { unique: true });

export default mongoose.models.Portfolio ||
    mongoose.model('Portfolio', portfolioSchema);