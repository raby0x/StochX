import {isMarketOpen} from '../engine/marketHours.js';
import {ApiError} from '../utils/apiUtils.js';
import {HTTP_STATUS} from '../constants/constants.js';

export const marketSessionMiddleware = (req, res, next) => {
    if (!isMarketOpen()) {
        throw new ApiError(HTTP_STATUS.SERVICE_UNAVAILABLE, 'Available During Market Hours Only');
    }
    next();
}