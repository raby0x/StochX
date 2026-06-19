import mongoose from 'mongoose';

const stockSchema = new mongoose.Schema(
    {
        symbol: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        sector: {
            type: String,
            required: true,
            trim: true
        },
        currentPrice: {
            type: Number,
            required: true
        },
        listingPrice: {
            type: Number,
            required: true
        },
        openPrice: {
            type: Number,
            required: true
        },
        highPrice: {
            type: Number,
            required: true
        },
        lowPrice: {
            type: Number,
            required: true
        },
        volume: {
            type: Number,
            default: 0
        },
        drift: {
            type: Number,
            required: true
        },
        rsi: { 
            type: Number, 
            default: 50 
        },
        macdSignal: { 
            type: String, 
            default: 'HOLD' 
        },
        compositeSignal: { 
            type: String, 
            default: 'HOLD' 
        },
        dayChange:{
            type: Number,
            required: true,
            default: 0
        },
        volatility: {
            type: Number,
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

stockSchema.index({ sector: 1, isActive: 1 });

const Stock = mongoose.models.Stock || mongoose.model('Stock', stockSchema);

export default Stock;
