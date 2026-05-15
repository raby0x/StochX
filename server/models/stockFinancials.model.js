import mongoose from 'mongoose';

const stockFinancialsSchema = new mongoose.Schema(
    {
        symbol: {
            type: String,
            required: true,
            unique: true,
            uppercase: true
        },
        listingPrice: { type: Number, required: true },
        totalShares: Number,
        publicFloat: Number,
        listedDate: Date,
        revenue: Number,
        netProfit: Number,
        profitMargin: Number,
        eps: Number,
        totalAssets: Number,
        totalLiabilities: Number,
        debtToEquity: Number,
        bookValue: Number,
        dividendPerShare: Number,
        fiscalYearEnd: String,
        lastReportedDate: Date,
        peRatio: Number,
        pbRatio: Number,
        dividendYield: Number,
        marketCap: Number
    },
    { timestamps: true }
);

const StockFinancials =
    mongoose.models.StockFinancials ||
    mongoose.model('StockFinancials', stockFinancialsSchema);

export default StockFinancials;
