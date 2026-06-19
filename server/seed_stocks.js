import mongoose from 'mongoose';

import Stock from './models/stock.model.js';
import PriceHistory from './models/priceHistory.model.js';
import StockFinancials from './models/stockFinancials.model.js';

import { DB_NAME, MONGO_URI } from './config/env.config.js';

// ─────────────────────────────────────────────
// CONFIG (1–3 MONTH SIMULATION)
// ─────────────────────────────────────────────

const SIM_MONTHS = 2; // change: 1–3 months
const TRADING_DAYS = SIM_MONTHS * 22;

const BATCH_SIZE = 5000;
const SESSION_START_HOUR = 10;
const SESSION_START_MINUTE = 1;

const SESSION_END_HOUR = 15;
const SESSION_END_MINUTE = 0;

const MARKET_MINUTES = 300;

// ─────────────────────────────────────────────
// STOCK DATA (unchanged from your version)
// ─────────────────────────────────────────────

const STOCKS_DATA = [
    // ─────────────────────────────
    // MEGA CAP (stable giants)
    // ─────────────────────────────

    {
        symbol: 'AURX',
        name: 'Aurion Technologies',
        sector: 'TECH',
        listingPrice: 2600,
        tier: 'MEGA',
        financials: {
            totalShares: 3_680_000_000,
            publicFloat: 28,
            revenue: 2_408_940_000_000,
            netProfit: 460_990_000_000,
            profitMargin: 19.1,
            eps: 125.4,
            totalAssets: 1_431_000_000_000,
            totalLiabilities: 461_000_000_000,
            debtToEquity: 0.0,
            bookValue: 263.5,
            dividendPerShare: 28.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2005-06-14'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'BNKR',
        name: 'Bankara Ltd',
        sector: 'FINANCE',
        listingPrice: 1800,
        tier: 'MEGA',
        financials: {
            totalShares: 8_925_000_000,
            publicFloat: 43,
            revenue: 3_820_000_000_000,
            netProfit: 614_780_000_000,
            profitMargin: 16.1,
            eps: 68.9,
            totalAssets: 61_760_000_000_000,
            totalLiabilities: 57_820_000_000_000,
            debtToEquity: 16.8,
            bookValue: 382.4,
            dividendPerShare: 13.7,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2000-03-01'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'LUMN',
        name: 'Lumen Financial',
        sector: 'FINANCE',
        listingPrice: 1500,
        tier: 'MEGA',
        financials: {
            totalShares: 7_596_000_000,
            publicFloat: 55,
            revenue: 2_398_000_000_000,
            netProfit: 604_650_000_000,
            profitMargin: 25.2,
            eps: 79.6,
            totalAssets: 36_170_000_000_000,
            totalLiabilities: 12_080_000_000_000,
            debtToEquity: 7.85,
            bookValue: 524.5,
            dividendPerShare: 19.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2001-07-19'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    // ─────────────────────────────
    // LARGE CAP (strong companies)
    // ─────────────────────────────

    {
        symbol: 'NEXA',
        name: 'Nexora Systems',
        sector: 'TECH',
        listingPrice: 1200,
        tier: 'LARGE',
        financials: {
            totalShares: 4_128_000_000,
            publicFloat: 85,
            revenue: 1_535_400_000_000,
            netProfit: 264_820_000_000,
            profitMargin: 17.2,
            eps: 64.2,
            totalAssets: 1_065_000_000_000,
            totalLiabilities: 318_000_000_000,
            debtToEquity: 0.0,
            bookValue: 198.4,
            dividendPerShare: 20.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2010-09-18'),
            lastReportedDate: new Date('2026-04-02')
        }
    },

    {
        symbol: 'VYOM',
        name: 'Vyom Software',
        sector: 'TECH',
        listingPrice: 950,
        tier: 'LARGE',
        financials: {
            totalShares: 2_716_000_000,
            publicFloat: 65,
            revenue: 1_069_690_000_000,
            netProfit: 156_990_000_000,
            profitMargin: 14.7,
            eps: 57.8,
            totalAssets: 820_000_000_000,
            totalLiabilities: 246_000_000_000,
            debtToEquity: 0.02,
            bookValue: 210.3,
            dividendPerShare: 18.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2000-01-12'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'PTRL',
        name: 'Petralux Corp',
        sector: 'ENERGY',
        listingPrice: 820,
        tier: 'LARGE',
        financials: {
            totalShares: 12_583_000_000,
            publicFloat: 32,
            revenue: 6_618_990_000_000,
            netProfit: 400_960_000_000,
            profitMargin: 6.1,
            eps: 31.9,
            totalAssets: 5_900_000_000_000,
            totalLiabilities: 3_186_000_000_000,
            debtToEquity: 0.56,
            bookValue: 188.4,
            dividendPerShare: 8.25,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('1995-09-18'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    // ─────────────────────────────
    // MID CAP (growth + volatility)
    // ─────────────────────────────

    {
        symbol: 'QUAN',
        name: 'Quantium Systems',
        sector: 'TECH',
        listingPrice: 420,
        tier: 'MID',
        financials: {
            totalShares: 5_200_000_000,
            publicFloat: 72,
            revenue: 926_240_000_000,
            netProfit: 132_660_000_000,
            profitMargin: 14.3,
            eps: 25.5,
            totalAssets: 735_000_000_000,
            totalLiabilities: 220_000_000_000,
            debtToEquity: 0.0,
            bookValue: 142.8,
            dividendPerShare: 6.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2016-11-10'),
            lastReportedDate: new Date('2026-04-07')
        }
    },

    {
        symbol: 'CRYN',
        name: 'Cryonix Labs',
        sector: 'BIOTECH',
        listingPrice: 480,
        tier: 'MID',
        financials: {
            totalShares: 2_399_000_000,
            publicFloat: 45,
            revenue: 478_610_000_000,
            netProfit: 91_250_000_000,
            profitMargin: 19.1,
            eps: 38.0,
            totalAssets: 622_000_000_000,
            totalLiabilities: 183_000_000_000,
            debtToEquity: 0.08,
            bookValue: 183.2,
            dividendPerShare: 7.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2008-02-08'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'SYNX',
        name: 'Synex Pharmaceuticals',
        sector: 'HEALTHCARE',
        listingPrice: 360,
        tier: 'MID',
        financials: {
            totalShares: 1_664_000_000,
            publicFloat: 74,
            revenue: 276_150_000_000,
            netProfit: 50_640_000_000,
            profitMargin: 18.3,
            eps: 30.4,
            totalAssets: 386_000_000_000,
            totalLiabilities: 96_500_000_000,
            debtToEquity: 0.05,
            bookValue: 172.6,
            dividendPerShare: 10.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2003-04-11'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'ZENT',
        name: 'Zenith Motors',
        sector: 'AUTO',
        listingPrice: 390,
        tier: 'MID',
        financials: {
            totalShares: 3_306_000_000,
            publicFloat: 57,
            revenue: 4_437_870_000_000,
            netProfit: 313_920_000_000,
            profitMargin: 7.1,
            eps: 95.0,
            totalAssets: 3_820_000_000_000,
            totalLiabilities: 2_674_000_000_000,
            debtToEquity: 1.32,
            bookValue: 328.6,
            dividendPerShare: 6.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2009-09-20'),
            lastReportedDate: new Date('2026-03-29')
        }
    },

    // ─────────────────────────────
    // SMALL CAP (high volatility / retail / speculative)
    // ─────────────────────────────

    {
        symbol: 'FROX',
        name: 'Froxis Retail Group',
        sector: 'RETAIL',
        listingPrice: 180,
        tier: 'SMALL',
        financials: {
            totalShares: 648_000_000,
            publicFloat: 25,
            revenue: 503_420_000_000,
            netProfit: 20_630_000_000,
            profitMargin: 4.1,
            eps: 31.8,
            totalAssets: 256_000_000_000,
            totalLiabilities: 102_400_000_000,
            debtToEquity: 0.22,
            bookValue: 236.8,
            dividendPerShare: 0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2017-03-21'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'ALUX',
        name: 'Aluxon Materials',
        sector: 'MANUFACTURING',
        listingPrice: 210,
        tier: 'SMALL',
        financials: {
            totalShares: 4_468_000_000,
            publicFloat: 45,
            revenue: 2_363_780_000_000,
            netProfit: 151_780_000_000,
            profitMargin: 6.4,
            eps: 13.97,
            totalAssets: 2_180_000_000_000,
            totalLiabilities: 1_198_000_000_000,
            debtToEquity: 0.32,
            bookValue: 318.4,
            dividendPerShare: 19.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2012-01-14'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'ORNT',
        name: 'Orionet Global',
        sector: 'TECH',
        listingPrice: 2100,
        tier: 'MEGA',
        financials: {
            totalShares: 5_120_000_000,
            publicFloat: 35,
            revenue: 2_980_000_000_000,
            netProfit: 590_400_000_000,
            profitMargin: 19.8,
            eps: 115.2,
            totalAssets: 1_880_000_000_000,
            totalLiabilities: 620_000_000_000,
            debtToEquity: 0.05,
            bookValue: 310.2,
            dividendPerShare: 30.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2008-05-12'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'CRVX',
        name: 'Corvax Energy Systems',
        sector: 'ENERGY',
        listingPrice: 1750,
        tier: 'MEGA',
        financials: {
            totalShares: 6_240_000_000,
            publicFloat: 41,
            revenue: 4_120_000_000_000,
            netProfit: 680_000_000_000,
            profitMargin: 16.5,
            eps: 108.9,
            totalAssets: 3_210_000_000_000,
            totalLiabilities: 1_540_000_000_000,
            debtToEquity: 0.48,
            bookValue: 420.6,
            dividendPerShare: 22.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2003-11-19'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'TRIV',
        name: 'Trivanta Holdings',
        sector: 'FINANCE',
        listingPrice: 1600,
        tier: 'MEGA',
        financials: {
            totalShares: 9_100_000_000,
            publicFloat: 52,
            revenue: 3_450_000_000_000,
            netProfit: 520_000_000_000,
            profitMargin: 15.1,
            eps: 57.2,
            totalAssets: 48_200_000_000_000,
            totalLiabilities: 44_100_000_000_000,
            debtToEquity: 11.2,
            bookValue: 365.0,
            dividendPerShare: 14.5,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('1998-08-14'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'VELT',
        name: 'Veltra Semiconductor',
        sector: 'TECH',
        listingPrice: 1450,
        tier: 'LARGE',
        financials: {
            totalShares: 3_920_000_000,
            publicFloat: 78,
            revenue: 1_870_000_000_000,
            netProfit: 310_500_000_000,
            profitMargin: 16.6,
            eps: 79.2,
            totalAssets: 1_240_000_000_000,
            totalLiabilities: 410_000_000_000,
            debtToEquity: 0.03,
            bookValue: 230.5,
            dividendPerShare: 21.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2011-06-22'),
            lastReportedDate: new Date('2026-04-01')
        }
    },

    {
        symbol: 'NOVR',
        name: 'Novara Biotech',
        sector: 'BIOTECH',
        listingPrice: 980,
        tier: 'LARGE',
        financials: {
            totalShares: 2_480_000_000,
            publicFloat: 61,
            revenue: 620_000_000_000,
            netProfit: 120_800_000_000,
            profitMargin: 19.5,
            eps: 48.7,
            totalAssets: 540_000_000_000,
            totalLiabilities: 160_000_000_000,
            debtToEquity: 0.09,
            bookValue: 210.8,
            dividendPerShare: 9.5,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2014-09-10'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    // ─────────────────────────────
    // MID CAP EXPANSION
    // ─────────────────────────────

    {
        symbol: 'ARVO',
        name: 'Arvona Robotics',
        sector: 'TECH',
        listingPrice: 510,
        tier: 'MID',
        financials: {
            totalShares: 1_920_000_000,
            publicFloat: 70,
            revenue: 340_000_000_000,
            netProfit: 62_400_000_000,
            profitMargin: 18.4,
            eps: 32.5,
            totalAssets: 410_000_000_000,
            totalLiabilities: 130_000_000_000,
            debtToEquity: 0.02,
            bookValue: 160.4,
            dividendPerShare: 5.5,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2019-02-18'),
            lastReportedDate: new Date('2026-04-05')
        }
    },

    {
        symbol: 'MIRX',
        name: 'Mirax Healthcare',
        sector: 'HEALTHCARE',
        listingPrice: 440,
        tier: 'MID',
        financials: {
            totalShares: 2_110_000_000,
            publicFloat: 68,
            revenue: 310_000_000_000,
            netProfit: 54_200_000_000,
            profitMargin: 17.5,
            eps: 25.7,
            totalAssets: 390_000_000_000,
            totalLiabilities: 120_000_000_000,
            debtToEquity: 0.04,
            bookValue: 155.3,
            dividendPerShare: 7.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2012-07-08'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'SOLV',
        name: 'Solvara Energy',
        sector: 'ENERGY',
        listingPrice: 390,
        tier: 'MID',
        financials: {
            totalShares: 3_400_000_000,
            publicFloat: 62,
            revenue: 1_120_000_000_000,
            netProfit: 140_000_000_000,
            profitMargin: 12.5,
            eps: 41.2,
            totalAssets: 980_000_000_000,
            totalLiabilities: 510_000_000_000,
            debtToEquity: 0.41,
            bookValue: 210.9,
            dividendPerShare: 4.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2015-10-01'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'KORX',
        name: 'Korex Motors',
        sector: 'AUTO',
        listingPrice: 360,
        tier: 'MID',
        financials: {
            totalShares: 2_780_000_000,
            publicFloat: 59,
            revenue: 2_980_000_000_000,
            netProfit: 220_000_000_000,
            profitMargin: 7.4,
            eps: 79.1,
            totalAssets: 2_300_000_000_000,
            totalLiabilities: 1_600_000_000_000,
            debtToEquity: 1.05,
            bookValue: 280.0,
            dividendPerShare: 3.5,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2013-03-15'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    // ─────────────────────────────
    // SMALL CAP EXPANSION
    // ─────────────────────────────

    {
        symbol: 'BRYX',
        name: 'Bryxon Retail',
        sector: 'RETAIL',
        listingPrice: 190,
        tier: 'SMALL',
        financials: {
            totalShares: 720_000_000,
            publicFloat: 28,
            revenue: 410_000_000_000,
            netProfit: 18_500_000_000,
            profitMargin: 4.5,
            eps: 25.6,
            totalAssets: 220_000_000_000,
            totalLiabilities: 95_000_000_000,
            debtToEquity: 0.18,
            bookValue: 210.4,
            dividendPerShare: 0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2018-06-11'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'PLTX',
        name: 'Plutox Materials',
        sector: 'MANUFACTURING',
        listingPrice: 230,
        tier: 'SMALL',
        financials: {
            totalShares: 3_800_000_000,
            publicFloat: 40,
            revenue: 1_980_000_000_000,
            netProfit: 132_000_000_000,
            profitMargin: 6.6,
            eps: 34.7,
            totalAssets: 1_750_000_000_000,
            totalLiabilities: 980_000_000_000,
            debtToEquity: 0.36,
            bookValue: 300.2,
            dividendPerShare: 12.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2016-01-20'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'VORX',
        name: 'Vorix Logistics',
        sector: 'INDUSTRIAL',
        listingPrice: 175,
        tier: 'SMALL',
        financials: {
            totalShares: 1_950_000_000,
            publicFloat: 33,
            revenue: 620_000_000_000,
            netProfit: 24_000_000_000,
            profitMargin: 3.8,
            eps: 12.3,
            totalAssets: 410_000_000_000,
            totalLiabilities: 260_000_000_000,
            debtToEquity: 0.44,
            bookValue: 180.5,
            dividendPerShare: 2.0,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2017-09-05'),
            lastReportedDate: new Date('2026-03-31')
        }
    },

    {
        symbol: 'XELT',
        name: 'Xeltron Devices',
        sector: 'TECH',
        listingPrice: 205,
        tier: 'SMALL',
        financials: {
            totalShares: 1_420_000_000,
            publicFloat: 49,
            revenue: 280_000_000_000,
            netProfit: 19_600_000_000,
            profitMargin: 7.0,
            eps: 13.8,
            totalAssets: 210_000_000_000,
            totalLiabilities: 140_000_000_000,
            debtToEquity: 0.19,
            bookValue: 120.4,
            dividendPerShare: 1.5,
            fiscalYearEnd: 'Q4',
            listedDate: new Date('2020-12-01'),
            lastReportedDate: new Date('2026-03-31')
        }
    }
];

// ─────────────────────────────────────────────
// RANDOM NORMAL
// ─────────────────────────────────────────────

function randomNormal() {
    let u = 0,
        v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();

    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function buildVolumeWeights() {
    const weights = [];
    const n = MARKET_MINUTES;

    for (let i = 0; i < n; i++) {
        const x = i / n;

        // U-shaped curve: more volume at open & close
        const openBoost = Math.exp(-Math.pow(x - 0.05, 2) / 0.002);
        const closeBoost = Math.exp(-Math.pow(x - 0.95, 2) / 0.002);
        const midDrop = 0.3 + 0.7 * (1 - Math.exp(-Math.pow(x - 0.5, 2) / 0.08));

        const w = (openBoost + closeBoost + midDrop) / 3;

        weights.push(w);
    }

    // normalize
    const sum = weights.reduce((a, b) => a + b, 0);

    return weights.map((w) => w / sum);
}
// ─────────────────────────────────────────────
// DRIFT + VOL (WITH MARKET TIER SYSTEM)
// ─────────────────────────────────────────────

function deriveSimParams(financials) {
    const BASE_DRIFT = 0.0002 + financials.profitMargin / 1000;
    const BASE_VOL = 0.01;

    const growthBonus = (financials.profitMargin / 100) * 0.0002 + (financials.eps / 10) * 0.0001;

    const riskPenalty = (Math.min(financials.debtToEquity, 3) / 10) * 0.0001;

    const floatMultiplier = 1 + ((100 - Math.min(financials.publicFloat, 85)) / 100) * 0.3;

    const tier = financials.profitMargin > 20 ? 1.35 : financials.profitMargin > 10 ? 1.0 : 0.75;

    const drift = (BASE_DRIFT + growthBonus - riskPenalty) * tier;

    const vol = BASE_VOL * floatMultiplier * (1 + Math.min(financials.debtToEquity, 3) * 0.05);

    const baseVolume = financials.totalShares * (financials.publicFloat / 100) * 0.00005;

    return {
        drift: parseFloat(drift.toFixed(8)),
        vol: parseFloat(vol.toFixed(6)),
        baseVolume
    };
}

function buildTradingDays(totalDays) {
    const days = [];
    const cursor = new Date();

    cursor.setHours(0, 0, 0, 0);

    while (days.length < totalDays) {
        if (isTradingDay(cursor)) {
            days.unshift(new Date(cursor));
        }
        cursor.setDate(cursor.getDate() - 1);
    }

    return days;
}

function isTradingDay(date) {
    const day = date.getDay();
    return day !== 0 && day !== 6; // Sun=0, Sat=6
}

// ─────────────────────────────────────────────
// SAFE GBM STEP
// ─────────────────────────────────────────────

function gbmStep(price, drift, vol, listingPrice) {
    const dt = 1 / 78;
    const z = randomNormal();

    const ceiling = listingPrice * 3;
    const floor = listingPrice * 0.1;

    const reversionStrength = 0.00025;

    let reversion = 0;

    if (price > ceiling) {
        const midAnchor = listingPrice;

        reversion += ((midAnchor - price) / price) * 0.00005;
    } else if (price < floor) {
        reversion = (reversionStrength * (floor - price)) / price;
    }

    let next =
        price * Math.exp((drift + reversion - 0.5 * vol * vol) * dt + vol * Math.sqrt(dt) * z);

    // HARD SAFETY (critical fix)
    return Math.max(1, next);
}

// ─────────────────────────────────────────────
// CIRCUIT BREAKER
// ─────────────────────────────────────────────

function clampToCircuit(price, dayOpen) {
    return Math.min(Math.max(price, dayOpen * 0.9), dayOpen * 1.1);
}

function circuitTriggered(price, dayOpen) {
    return price >= dayOpen * 1.099 || price <= dayOpen * 0.901;
}

// ─────────────────────────────────────────────
// MARKET REGIME
// ─────────────────────────────────────────────

function sampleRegime() {
    const r = Math.random();

    if (r < 0.07) return 2.0;
    if (r < 0.14) return -1.5;
    if (r < 0.3) return 1.0;
    if (r < 0.46) return -0.6;

    return 0.2 + randomNormal() * 0.3;
}

function sampleMarketDrift() {
    const r = Math.random();
    if (r < 0.25) return 0.0015;
    if (r < 0.45) return -0.0013;
    return 0.0001;
}

function sampleSectorDrift() {
    return randomNormal() * 0.0008;
}

// ─────────────────────────────────────────────
// CANDLE GENERATION
// ─────────────────────────────────────────────

function generateCandles(startPrice, drift, baseVol, listingPrice, tradingDays) {
    const candles = [];

    let prevClose = Number(startPrice);

    for (let day = 0; day < tradingDays.length; day++) {
        const baseDate = tradingDays[day];

        let price = prevClose;
        let currentVol = baseVol;

        const dayOpenPrice = prevClose;

        const volumeWeights = buildVolumeWeights();
        const regimeMultiplier = sampleRegime();

        const stockMultiplier = 0.5 + Math.random() * 2.5;
        const liquidityShock = 1 + currentVol * 6;
        const eventSpike = Math.random() < 0.02 ? 1 + Math.random() * 3 : 1;

        const dayDrift = Math.max(-0.0008, Math.min(0.0008, drift * regimeMultiplier));

        for (let minute = 0; minute < MARKET_MINUTES; minute++) {
            const candleOpen = price;

            let tickHigh = price;
            let tickLow = price;

            const ticks = 2 + Math.floor(Math.random() * 5);

            for (let t = 0; t < ticks; t++) {
                const prev = price;

                price = gbmStep(price, dayDrift, currentVol, listingPrice);
                price = clampToCircuit(price, dayOpenPrice);

                const ret = Math.abs((price - prev) / prev);
                currentVol = Math.min(Math.max(currentVol * 0.985 + ret * 0.35, 0.008), 0.035);

                tickHigh = Math.max(tickHigh, price);
                tickLow = Math.min(tickLow, price);
            }

            const ts = new Date(baseDate);
            const hour = SESSION_START_HOUR + Math.floor((SESSION_START_MINUTE + minute) / 60);
            const min = (SESSION_START_MINUTE + minute) % 60;
            ts.setHours(hour, min, 0, 0);

            const volume = volumeWeights[minute] * baseVol * (1 + currentVol * 10) * eventSpike;

            const cappedVolume = Math.min(volume, baseVol * 8);

            candles.push({
                date: ts.getTime(),
                open: +candleOpen.toFixed(2),
                high: +tickHigh.toFixed(2),
                low: +tickLow.toFixed(2),
                close: +price.toFixed(2),
                volume: Math.floor(cappedVolume)
            });
        }

        prevClose = +price.toFixed(2);
    }

    return candles;
}

// ─────────────────────────────────────────────
// SEED
// ─────────────────────────────────────────────

async function seedDatabase() {
    await mongoose.connect(MONGO_URI, { dbName: DB_NAME });

    console.log('Connected');

    const existing = await Stock.countDocuments();
    if (existing > 0) {
        console.log('Dropping DB...');
        await mongoose.connection.db.dropDatabase();
    }

    for (const stock of STOCKS_DATA) {
        const { drift, vol, baseVolume } = deriveSimParams(stock.financials);

        console.log(`Generating ${stock.symbol}`);

        // FIXED CALL (critical)
        const tradingDays = buildTradingDays(TRADING_DAYS);

        const candles = generateCandles(
            stock.listingPrice,
            drift,
            baseVolume,
            stock.listingPrice,
            tradingDays
        );

        const lastDay = candles.slice(-MARKET_MINUTES);

        const finalPrice = lastDay.at(-1)?.close ?? stock.listingPrice;
        const openPrice = lastDay.at(0)?.open ?? finalPrice;

        const highPrice = Math.max(...lastDay.map((c) => c.high));
        const lowPrice = Math.min(...lastDay.map((c) => c.low));
        const volume = lastDay.reduce((a, b) => a + b.volume, 0);

        // previous trading day's close
        const previousClose =
            candles.length > MARKET_MINUTES
                ? candles[candles.length - MARKET_MINUTES - 1].close
                : openPrice;

        const dailyChange = Number(
            (((finalPrice - previousClose) / previousClose) * 100).toFixed(2)
        );

        await Stock.create({
            symbol: stock.symbol,
            name: stock.name,
            sector: stock.sector,
            listingPrice: stock.listingPrice,

            currentPrice: finalPrice,
            openPrice,
            highPrice,
            lowPrice,
            dayChange: dailyChange,
            drift,
            volatility: vol,
            volume,
            isActive: true
        });

        await StockFinancials.create({
            symbol: stock.symbol,
            listingPrice: stock.listingPrice,
            ...stock.financials,

            peRatio: finalPrice / stock.financials.eps,
            pbRatio: finalPrice / stock.financials.bookValue,
            dividendYield:
                stock.financials.dividendPerShare > 0
                    ? (stock.financials.dividendPerShare / finalPrice) * 100
                    : 0,
            marketCap: finalPrice * stock.financials.totalShares
        });

        const batch = candles.map((c) => ({
            symbol: stock.symbol,
            date: c.date,
            ...c
        }));

        await PriceHistory.insertMany(batch, { ordered: false });

        console.log(`Done ${stock.symbol}`);
    }

    await mongoose.connection.close();
    process.exit(0);
}

seedDatabase();

