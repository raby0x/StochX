import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema(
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
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// one entry per user per symbol
watchlistSchema.index({ userId: 1, symbol: 1 }, { unique: true });

export default mongoose.models.Watchlist ||
    mongoose.model('Watchlist', watchlistSchema);