---
title: "Multi Factor Compute Unit Cost"
metadata:
  robots: "index"
description: "How endpoints that combine several parameters calculate CU cost, with examples so you can estimate usage before you scale."
sidebarTitle: "Multi-factor CU Cost"
keywords:
  - "multi-factor CU cost"
  - "compute unit calculation"
  - "endpoint cost"
---

This CU pricing model applies to the following endpoints:

| API | Endpoint |
| :-- | :-- |
| Liquidity OHLC - Pair | `/defi/v3/liquidity/ohlc/pair` |
| Liquidity OHLC - Token | `/defi/v3/liquidity/ohlc/token` |
| Liquidity History - Token | `/defi/v3/liquidity/history/token` |

<br />The CU (compute unit) cost is calculated dynamically from three factors:

- **Resolution** – the requested candle interval.
- **Depth** – the number of candles requested (`limit`).
- **Lookback** – the time between the request and the oldest returned candle.

Depth uses the requested `limit`, not the number of records returned. Lookback uses the oldest returned candle timestamp; if none is available, it falls back to the requested anchor time, then the request time.

**💡 CU Formula**

```text
CU = ceil(Base CU (Resolution) × Depth Multiplier × Lookback Multiplier)
```

where:

```text
lookback_days = max(0, (request_time - reference_time) / 86400)
reference_time = oldest returned candle time, or requested anchor time if no candle time is available
```

### 1. Resolution Base CU

| Resolution | Description | Base CU |
| :-- | :-- | --: |
| \< 1H | High resolution | 20 |
| \< 1D | Intraday | 50 |
| ≥ 1D | Daily\+ | 200 |

### 2. Depth Multiplier

| Candles per Request | Multiplier |
| :-- | --: |
| ≤ 100 | ×1 |
| 101 – 300 | ×2 |
| 301 – 500 | ×3 |

### 3. Lookback Multiplier

| Lookback Range | Description | Multiplier |
| :-- | :-- | --: |
| \< 1 day | Realtime / Intraday | ×1 |
| 1 – 100 days | Standard Historical | ×1.5 |
| \> 100 days | Deep Historical / Archive | ×3 |

ℹ️ **Examples**

The examples assume the oldest returned candle is at the stated lookback.

### Example 1 — Realtime (no lookback multiplier)

Request:

- Resolution: **1m**
- Limit: **500**
- Lookback: **500 minutes (~0.35 day)**

Calculation:

```text
Base CU = 20
Depth Multiplier = ×3
Lookback Multiplier = ×1

CU = 20 × 3 × 1 = 60 CU
```

---

### Example 2 — Standard historical lookback

Request:

- Resolution: **1H**
- Limit: **240**
- Lookback: **240 hours (10 days)**

Calculation:

```text
Base CU = 50
Depth Multiplier = ×2
Lookback Multiplier = ×1.5

CU = 50 × 2 × 1.5 = 150 CU
```

---

### Example 3 — Deep historical archive

Request:

- Resolution: **1D**
- Limit: **365**
- Lookback: **365 days**

Calculation:

```text
Base CU = 200
Depth Multiplier = ×3
Lookback Multiplier = ×3

CU = 200 × 3 × 3 = 1,800 CU
```

---

### Example 4 — Large intraday historical query

Request:

- Resolution: **15m**
- Limit: **500**
- Lookback: **7,500 minutes (~5.2 days)**

Calculation:

```text
Base CU = 20
Depth Multiplier = ×3
Lookback Multiplier = ×1.5

CU = 20 × 3 × 1.5 = 90 CU
```

<br />
