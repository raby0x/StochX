export { calculateRSI }  from './rsi.js';
export { calculateMACD } from './macd.js';

export const getCompositeSignal = (rsi, macd) => {
    const buyVotes  = [
        rsi.signal      === 'BUY',
        macd.macdSignal === 'BUY'
    ].filter(Boolean).length;

    const sellVotes = [
        rsi.signal      === 'SELL',
        macd.macdSignal === 'SELL'
    ].filter(Boolean).length;

    if (buyVotes  === 2) return 'STRONG BUY';
    if (buyVotes  === 1) return 'BUY';
    if (sellVotes === 2) return 'STRONG SELL';
    if (sellVotes === 1) return 'SELL';
    return 'HOLD';
};