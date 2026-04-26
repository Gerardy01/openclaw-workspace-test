# Holding Composition Analysis Framework

## Signal Types

### 1. Smart Money Signal
**Indicators:** Dana Pensiun, Asuransi, Reksadana lines
- **Accumulation (Bullish):** Lines trending up 3+ months → institutions with pro analysts are buying
- **Distribution (Bearish):** Lines trending down → smart money exiting
- **Neutral:** Flat lines → holding, no strong conviction

### 2. Institutional vs Individual Dominance
- **"Barang Terjaga" (Good):** Perusahaan/Institusi line is highest → strong hands, lower volatility risk
- **"Barang Berserakan" (Risky):** Individual/Ritel line is highest → weak hands dominate, high volatility

### 3. Foreign Sentiment
- **Net Buy (Bullish):** Foreign % increasing month-over-month
- **Net Sell (Bearish):** Foreign % decreasing → often precedes downtrend
- **Watch for acceleration:** Sudden spike/drop is more significant than gradual change

### 4. Trend Detection Rules
```
Strong Accumulation:  change > +2%
Mild Accumulation:    change +0.5% to +2%
Neutral:              abs(change) < 0.5%
Mild Distribution:    change -0.5% to -2%
Strong Distribution:  change < -2%
```

## Example: BBCA
- Foreign: 35% → 31% = strong net sell
- Local: 7.5% → 11.6% = locals accumulating
- → Signal: Foreign distributing, locals picking up — check if Dana Pensiun/Reksadana or just retail