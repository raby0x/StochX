import mongoose from 'mongoose';

const priceHistorySchema = new mongoose.Schema(
    {
        symbol: {
            type: String,
            required: true,
            uppercase: true,
            index: true
        },
        date: {
            type: Number,
            required: true,
            index: true
        },
        open: { type: Number, required: true },
        high: { type: Number, required: true },
        low: { type: Number, required: true },
        close: { type: Number, required: true },
        volume: { type: Number, default: 0 }
    },
    { timestamps: false }
);

priceHistorySchema.index({ symbol: 1, date: -1 });

const PriceHistory =
    mongoose.models.PriceHistory || mongoose.model('PriceHistory', priceHistorySchema);

export default PriceHistory;
