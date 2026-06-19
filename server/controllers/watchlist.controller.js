import { asyncHandler , ApiError, ApiResponse } from "../utils/apiUtils.js";
import { HTTP_STATUS } from "../constants/constants.js";
import User from "../models/user.model.js";
import Stock from "../models/stock.model.js";
import watchlistModel from '../models/watchlist.model.js'

export const AddWatchlist = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const symbol = req.body.symbol?.toUpperCase();

    if (!userId || !symbol) {
        throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            "All fields required!"
        );
    }

    const stock = await Stock.findOne({ symbol }).lean();

    if (!stock) {
        throw new ApiError(
            HTTP_STATUS.NOT_FOUND,
            "Stock not found"
        );
    }

    const existing = await watchlistModel.findOne({
        userId,
        symbol,
    });

    if (existing) {
        throw new ApiError(
            HTTP_STATUS.CONFLICT,
            "Stock already in watchlist"
        );
    }

    const addedWatchlist = await watchlistModel.create({
        userId,
        symbol,
        companyName: stock.name,
        sector: stock.sector,
    });
    
    return new ApiResponse(HTTP_STATUS.OK,'Watchlist created Success!',addedWatchlist).send(res)
});

export const deleteWatchlist = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const symbol = req.body.symbol?.toUpperCase();

    if (!userId || !symbol) {
        throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            "All fields required!"
        );
    }

    const result = await watchlistModel.deleteOne({
        userId,
        symbol,
    });

    if (result.deletedCount === 0) {
        throw new ApiError(
            HTTP_STATUS.NOT_FOUND,
            "Stock not found in watchlist"
        );
    }

    return new ApiResponse(HTTP_STATUS.OK,'Watchlist Delete Success!',result).send(res)
});

export const fetchWatchlist = asyncHandler(async (req, res) => {
    const userId = req.user?._id;

    if (!userId) {
        throw new ApiError(
            HTTP_STATUS.VALIDATION_ERROR,
            "UserId missing!"
        );
    }

    const watchlist = await watchlistModel
        .find({ userId })
        .lean();

    return new ApiResponse(HTTP_STATUS.OK,'Watchlist fetched Success!',watchlist).send(res)
});