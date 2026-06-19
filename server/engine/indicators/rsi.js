export const calculateRSI = (closes, period = 14) => {
    if (!closes || closes.length < period + 1) {
        return { value: 50, label: 'NEUTRAL', signal: 'HOLD' };
    }

    let gains  = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
        const change = closes[i] - closes[i - 1];
        if (change >= 0) gains  += change;
        else             losses += Math.abs(change);
    }

    let avgGain = gains  / period;
    let avgLoss = losses / period;

    for (let i = period + 1; i < closes.length; i++) {
        const change = closes[i] - closes[i - 1];
        avgGain = (avgGain * (period - 1) + (change >= 0 ? change : 0))             / period;
        avgLoss = (avgLoss * (period - 1) + (change <  0 ? Math.abs(change) : 0))   / period;
    }

    if (avgLoss === 0) {
        return { value: 100, label: 'OVERBOUGHT', signal: 'SELL' };
    }

    const rs    = avgGain / avgLoss;
    const value = parseFloat((100 - 100 / (1 + rs)).toFixed(2));

    let label, signal;
    if (value < 30)      { label = 'OVERSOLD';   signal = 'BUY';  }
    else if (value > 70) { label = 'OVERBOUGHT'; signal = 'SELL'; }
    else                 { label = 'NEUTRAL';     signal = 'HOLD'; }

    return { value, label, signal };
};