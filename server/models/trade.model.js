import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema(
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
        type: {
            type: String,
            enum: ['BUY', 'SELL'],
            required: true
        },
        qty: {
            type: Number,
            required: true,
            min: 1
        },
        priceAtTrade: {
            type: Number,
            required: true
        },
        totalValue: {
            type: Number,
            required: true
        },
        realizedPnL: {
            type: Number,
            default: null
        },
        avgBuyPriceAtSell: {
            type: Number,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// fast history queries
tradeSchema.index({ userId: 1, createdAt: -1 });
tradeSchema.index({ userId: 1, symbol: 1 });

export default mongoose.models.Trade ||
    mongoose.model('Trade', tradeSchema);