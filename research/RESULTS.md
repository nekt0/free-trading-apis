# OpenTape research results

Rebuild with `node research/report.mjs` from the repository root. This run uses only the [bundled daily candles](../lab/prices) through **2026-12-18 UTC**. The app can fetch newer days.

## Comparing exits

Each strategy runs separately from 2023-12-20 to 2026-12-18 with $10,000.00, a 50% allocation and 10 bps of fees plus 5 bps of slippage per side. The same entry and final exit signals apply to both runs. A partial sale counts toward the same position. A win requires positive total P&L after costs.

| Strategy | Pair | Partial wins | Full wins | Partial P&L | Full P&L | Partial drawdown | Full drawdown |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Meridian | BTC/USD | 16/36 (44.44%) | 14/36 (38.89%) | $867.00 | $1,114.63 | 10.95% | 17.60% |
| Horizon | ETH/USD | 6/8 (75.00%) | 4/8 (50.00%) | $1,055.67 | $2,408.15 | 7.66% | 16.81% |
| Nightweave | SOL/USD | 6/9 (66.67%) | 5/9 (55.56%) | $688.08 | $1,384.71 | 7.30% | 13.84% |
| Orbit | BTC/USD | 7/13 (53.85%) | 4/13 (30.77%) | $269.22 | $2,303.91 | 18.63% | 22.11% |
| Pulse | XRP/USD | 9/16 (56.25%) | 6/16 (37.50%) | $2,221.94 | $12,264.14 | 15.38% | 15.52% |
| Vector | ETH/USD | 17/39 (43.59%) | 10/39 (25.64%) | $1,195.61 | $4,422.21 | 9.38% | 22.15% |

Across all six runs, partial exits produced **61/121 (50.41%)** profitable positions and full exits produced **43/121 (35.54%)**. This pools trade counts across separate accounts. The partial rule was chosen after inspecting this history. Its results are in-sample.

A partial exit sells 75% once if the daily high exceeds 105% of the entry fill. The model applies sell costs to that target. A full exit holds all units to the signal, close-based stop or end of the window. Drawdown measures the largest fall from peak daily equity. [Execution rules](../lab/strategies.mjs)

## Forecast checks

Each forecast uses completed outcomes available at its origin. Evaluation windows do not overlap within a market and horizon. Assets can move together. Fewer independent observations make the annual results particularly uncertain. A dash means there were no eligible checks.

Errors are mean absolute errors of returns in percentage points. The prior estimate uses the median simple return of the same matches. The flat estimate assumes an unchanged price. The two ranges share one point estimate. Coverage counts closes inside the selected band. [Model source](../lab/model.mjs)

| Days | Market | Tests | Prior error | Current error | Flat error | Inside 50% | Inside 80% |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | BTC | 90 | 1.92 | 1.90 | 1.90 | 50/90 (55.56%) | 75/90 (83.33%) |
| 1 | ETH | 90 | 2.11 | 2.06 | 2.06 | 57/90 (63.33%) | 73/90 (81.11%) |
| 1 | SOL | 90 | 2.24 | 2.24 | 2.25 | 60/90 (66.67%) | 75/90 (83.33%) |
| 1 | XRP | 90 | 2.26 | 2.20 | 2.20 | 42/90 (46.67%) | 73/90 (81.11%) |
| 1 | **Pooled** | 360 | 2.13 | 2.10 | 2.10 | 209/360 (58.06%) | 296/360 (82.22%) |
| 7 | BTC | 52 | 4.70 | 4.53 | 4.53 | 31/52 (59.62%) | 43/52 (82.69%) |
| 7 | ETH | 52 | 5.67 | 5.70 | 5.78 | 34/52 (65.38%) | 43/52 (82.69%) |
| 7 | SOL | 52 | 6.36 | 6.35 | 6.38 | 35/52 (67.31%) | 44/52 (84.62%) |
| 7 | XRP | 52 | 5.64 | 5.85 | 5.95 | 28/52 (53.85%) | 40/52 (76.92%) |
| 7 | **Pooled** | 208 | 5.59 | 5.61 | 5.66 | 128/208 (61.54%) | 170/208 (81.73%) |
| 30 | BTC | 24 | 10.57 | 9.96 | 9.87 | 15/24 (62.50%) | 20/24 (83.33%) |
| 30 | ETH | 24 | 17.95 | 17.32 | 17.15 | 12/24 (50.00%) | 17/24 (70.83%) |
| 30 | SOL | 24 | 18.26 | 16.46 | 16.08 | 14/24 (58.33%) | 18/24 (75.00%) |
| 30 | XRP | 24 | 13.02 | 13.06 | 13.13 | 11/24 (45.83%) | 16/24 (66.67%) |
| 30 | **Pooled** | 96 | 14.95 | 14.20 | 14.06 | 52/96 (54.17%) | 71/96 (73.96%) |
| 365 | BTC | 7 | 103.20 | 107.80 | 106.79 | 1/7 (14.29%) | 3/7 (42.86%) |
| 365 | ETH | 7 | 192.79 | 173.71 | 171.53 | 2/7 (28.57%) | 5/7 (71.43%) |
| 365 | SOL | 2 | 76.60 | 48.81 | 46.92 | 1/2 (50.00%) | 2/2 (100.00%) |
| 365 | XRP | 0 | — | — | — | — | — |
| 365 | **Pooled** | 16 | 139.07 | 129.26 | 127.63 | 4/16 (25.00%) | 10/16 (62.50%) |
