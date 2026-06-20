// engine/marketHours.js

// Market open: 10:01 → 14:59 (ticks allowed)
export const isMarketOpen = () => {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours();
    const min = now.getMinutes();

    // weekend closed
    if (day === 0 || day === 6) return false;

    // before 10:01
    if (hour < 10) return false;
    if (hour === 10 && min < 1) return false;

    // after 14:59 (stop trading before close candle)
    if (hour > 14) return false;

    return true;
};

// Market open reset trigger (first tick start)
export const isMarketOpeningMinute = () => {
    const now = new Date();
    const day = now.getDay();

    // Weekend
    if (day === 0 || day === 6) return false;

    return now.getHours() === 9 && now.getMinutes() === 50;
};

// Market close snapshot (no trading here)
export const isMarketClosingMinute = () => {
    const now = new Date();
    const day = now.getDay();

    // Weekend
    if (day === 0 || day === 6) return false;

    return now.getHours() === 14 && now.getMinutes() === 59;
};