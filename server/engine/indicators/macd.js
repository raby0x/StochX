const calculateEMA = (data, period) => {
    if (data.length < period) return [];
    const k    = 2 / (period + 1);
    const seed = data.slice(0, period).reduce((a, b) => a + b, 0) / period;
    const ema  = [seed];
    for (let i = period; i < data.length; i++) {
        ema.push(data[i] * k + ema[ema.length - 1] * (1 - k));
    }
    return ema;
};

export const calculateMACD = (closes) => {
    if (!closes || closes.length < 35) {
        return {
            macd:          null,
            signal:        null,
            histogram:     null,
            trend:         'NEUTRAL',
            crossover:     null,
            macdSignal:    'HOLD',
            macdHistory:   [],
            signalHistory: []
        };
    }

    const ema12 = calculateEMA(closes, 12);
    const ema26 = calculateEMA(closes, 26);

    const macdLine = [];
    const offset   = ema12.length - ema26.length;
    for (let i = 0; i < ema26.length; i++) {
        macdLine.push(parseFloat((ema12[i + offset] - ema26[i]).toFixed(4)));
    }

    const signalLine = calculateEMA(macdLine, 9);
    const macdVal    = macdLine[macdLine.length - 1];
    const signalVal  = signalLine[signalLine.length - 1];
    const histogram  = parseFloat((macdVal - signalVal).toFixed(4));
    const prevMacd   = macdLine[macdLine.length - 2];
    const prevSig    = signalLine[signalLine.length - 2];

    let crossover = null;
    if (prevMacd <= prevSig && macdVal > signalVal) crossover = 'BULLISH';
    if (prevMacd >= prevSig && macdVal < signalVal) crossover = 'BEARISH';

    const trend      = macdVal > signalVal ? 'BULLISH' : 'BEARISH';
    const macdSignal = crossover === 'BULLISH' ? 'BUY'
                     : crossover === 'BEARISH' ? 'SELL'
                     : trend    === 'BULLISH'  ? 'BUY'  : 'SELL';

    return {
        macd:          parseFloat(macdVal.toFixed(4)),
        signal:        parseFloat(signalVal.toFixed(4)),
        histogram,
        trend,
        crossover,
        macdSignal,
        macdHistory:   macdLine.slice(-30),
        signalHistory: signalLine.slice(-30)
    };
};