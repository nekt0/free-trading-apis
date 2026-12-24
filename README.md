<p align="center">
  <a href="https://opentape-nekt0.vercel.app/"><img src="social.png" width="100%" alt="Free Trading APIs by @Nekt_0 · 48 endpoints, 20 markets, six strategies and MCP"></a>
</p>

<p align="center">
  <a href="https://opentape-nekt0.vercel.app/"><b>🌐 Playground</b></a> &nbsp;·&nbsp;
  <a href="#solana-memecoins"><b>Solana Memecoins</b></a> &nbsp;·&nbsp;
  <a href="#market-outlook"><b>AI Outlook</b></a> &nbsp;·&nbsp;
  <a href="#bot-prompts"><b>Bot Prompts</b></a> &nbsp;·&nbsp;
  <a href="#supported-markets"><b>20 coins</b></a> &nbsp;·&nbsp;
  <a href="#risk-and-execution"><b>Risk controls</b></a> &nbsp;·&nbsp;
  <a href="#compare-exits"><b>Backtests</b></a> &nbsp;·&nbsp;
  <a href="#quick-start"><b>⚡ Quick start</b></a> &nbsp;·&nbsp;
  <a href="#walkthrough"><b>🎬 Video</b></a> &nbsp;·&nbsp;
  <a href="#markets"><b>📈 Markets</b></a> &nbsp;·&nbsp;
  <a href="#examples"><b>💻 Examples</b></a> &nbsp;·&nbsp;
  <a href="#exchanges"><b>🏦 Exchanges</b></a> &nbsp;·&nbsp;
  <a href="#data-sources"><b>📡 Data sources</b></a> &nbsp;·&nbsp;
  <a href="#mcp"><b>🔌 MCP</b></a> &nbsp;·&nbsp;
  <a href="#checks"><b>🧪 Checks</b></a>
</p>

<p align="center">
  <sub>Built by <a href="https://x.com/Nekt_0"><b>@Nekt_0</b></a> · Star the repo to find it again · <a href="https://x.com/Nekt_0">Follow on 𝕏</a></sub>
</p>

## Solana memecoins

[Open the Solana tab](https://opentape-nekt0.vercel.app/#solana) · [DEX Screener APIs](https://opentape-nekt0.vercel.app/#provider/dexscreener) · [Solana network volume](https://opentape-nekt0.vercel.app/#sol-dex-volume)

[![Solana memecoins in OpenTape. AI price forecasts, 24h volume rankings and public Solana APIs by @Nekt_0](assets/solana-release.jpg)](https://opentape-nekt0.vercel.app/#solana)

Compare **11 Solana memecoins** by 24-hour pool volume, liquidity or price change. Click a token to inspect its mint, pool, buy and sell counts and **1, 7 or 30 day** forecast. You can use the full dashboard without connecting a wallet.

| Start here | Markets |
| --- | --- |
| Day | [BONK](https://opentape-nekt0.vercel.app/#solana/BONK/1) · [WIF](https://opentape-nekt0.vercel.app/#solana/WIF/1) · [POPCAT](https://opentape-nekt0.vercel.app/#solana/POPCAT/1) · [PENGU](https://opentape-nekt0.vercel.app/#solana/PENGU/1) |
| Week | [FARTCOIN](https://opentape-nekt0.vercel.app/#solana/FARTCOIN/7) · [TRUMP](https://opentape-nekt0.vercel.app/#solana/TRUMP/7) · [MOODENG](https://opentape-nekt0.vercel.app/#solana/MOODENG/7) · [GIGA](https://opentape-nekt0.vercel.app/#solana/GIGA/7) |
| Month | [PNUT](https://opentape-nekt0.vercel.app/#solana/PNUT/30) · [USELESS](https://opentape-nekt0.vercel.app/#solana/USELESS/30) · [TROLL](https://opentape-nekt0.vercel.app/#solana/TROLL/30) |

**Read the ranking.** The [watchlist](solana/tokens.mjs) matches Coinbase USD markets with Solana mint addresses. [DEX Screener](https://docs.dexscreener.com/api/reference) returns pool quotes. For each mint OpenTape chooses the highest 24h USD volume among returned pairs with liquidity. This ranks individual pools within the list. [DefiLlama](https://api-docs.defillama.com/) supplies the separate network-wide figure.

**Read the chart.** The [nearest-neighbor model](lab/model.mjs) compares volatility, momentum and drawdown using completed [Coinbase USD candles](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles). Each target refers to a UTC daily close. The displayed change uses the last completed close as its starting price. A DEX quote can differ. Check past error against the unchanged-price baseline and note the sample count. The band can miss large moves.

**Check the mint.** Copy the address from the selected token and compare it with the [Solana explorer](https://explorer.solana.com/). Check the quote token and liquidity before comparing pools with identical ticker symbols. No wallet credentials, swap signing or trade execution are used.

```sh
git clone -b solana-memecoins https://github.com/nekt0/free-trading-apis.git
cd free-trading-apis
node tape.mjs list Solana
node tape.mjs get sol-bonk
node tape.mjs outlook WIF 7
node --test test.mjs solana/test.mjs
```

**Try this with OpenTape MCP**

> Use market_get with sol-pools to rank the returned Solana pools by volume.h24. Give me each top-three mint, quote token, liquidity in USD and source time. Run market_outlook for each ticker at horizons 1 and 7. Report the UTC close used, target, middle range and historical error versus a flat price. Flag stale results and skip missing observations.

The [six new requests](solana/markets.mjs) cover the watchlist, individual BONK, WIF, PENGU and FARTCOIN pool lists, and network DEX volume. If a provider is unavailable the tab keeps the last dated snapshot visible. Select **Refresh** to retry.

## Quick start

**OpenTape** brings **48 public endpoints from 13 providers**, **20 crypto markets**, **11 Solana memecoins** and **six spot strategies** into one browser workspace. Try an API, inspect a forecast and turn a backtest into a build prompt for your coding agent.

The providers publish these specific requests without requiring an API key. You can fetch quotes, order books and blockchain data without signing in. Each provider sets its own rate limits, regional access and data terms.

| I want to… | Start here | What I get |
| --- | --- | --- |
| Check the latest BTC trade | [Coinbase ticker](https://opentape-nekt0.vercel.app/#ticker) | Last price, bid, ask and trade time |
| Check a weekly forecast | [AI Outlook](https://opentape-nekt0.vercel.app/#outlook/BTC/7) | Two price ranges and past errors |
| Test a strategy | [Bot Prompts](https://opentape-nekt0.vercel.app/#bots) | Equity curve, costs, drawdown and a CSV trade log |
| Build a trading bot | [Build a bot](#build-a-bot) | Strategy rules, implementation steps and tests |
| Compare two order books | [Spread script](examples/spreads.mjs) | Dollar spreads and basis points |
| Build a data pipeline | [Download the catalog](https://opentape-nekt0.vercel.app/catalog.json) | URLs, response fields and parsing notes |
| Use a local tool | [Connect MCP](#mcp) | Search and fetch data by endpoint ID |

Try a quote immediately with cURL.

```sh
curl -fsSL 'https://api.exchange.coinbase.com/products/BTC-USD/ticker'
```

For the full toolkit, clone the repository and run any of these commands with **Node.js 20+**. There are no packages to install.

```sh
git clone -b solana-memecoins https://github.com/nekt0/free-trading-apis.git
cd free-trading-apis
node tape.mjs list futures
node tape.mjs get funding
node tape.mjs get depth
```

## Walkthrough

<p align="center">
  <a href="https://opentape-nekt0.vercel.app/assets/opentape.mp4"><img src="assets/tour.gif" width="100%" alt="Change the BTC horizon, inspect prediction history, select HYPE and adjust position size"></a><br>
  <a href="https://opentape-nekt0.vercel.app/assets/opentape.mp4"><b>▶ Watch the full 50-second tour · 60 fps</b></a> &nbsp;·&nbsp;
  <a href="https://opentape-nekt0.vercel.app/">Open the playground ↗</a>
</p>

| Chapter | Follow along |
| --- | --- |
| [00:00 · APIs](https://opentape-nekt0.vercel.app/assets/opentape.mp4#t=0) | Choose [OKX funding](https://opentape-nekt0.vercel.app/#funding), inspect the request and open the Bitcoin chart. |
| [00:12 · AI Outlook](https://opentape-nekt0.vercel.app/assets/opentape.mp4#t=12) | Switch to [BTC for one year](https://opentape-nekt0.vercel.app/#outlook/BTC/365), widen the range and open the release history. |
| [00:28 · Bot Prompts](https://opentape-nekt0.vercel.app/assets/opentape.mp4#t=28) | Compare [six bots on HYPE](https://opentape-nekt0.vercel.app/#bots?symbol=HYPE&days=365). Set position size to 25% and run the backtest. |
| [00:40 · MCP](https://opentape-nekt0.vercel.app/assets/opentape.mp4#t=40) | Open [Pulse with the tour settings](https://opentape-nekt0.vercel.app/#bots/pulse?symbol=HYPE&days=365&allocation=25), connect MCP and copy the build prompt. |

## Market outlook

[AI Outlook](https://opentape-nekt0.vercel.app/#outlook/BTC/365) gives each market a price target, a target date and a range. Choose **1 day, 1 week, 1 month, 3 months or 1 year**. The corresponding windows are 1, 7, 30, 90 and 365 UTC days.

[![Annual Bitcoin target and historical range with release dates and model checks](assets/guide-outlook.webp)](https://opentape-nekt0.vercel.app/#outlook/BTC/365)

### Supported markets

Choose **All 20 markets** to search by name or ticker. These links open the weekly outlook. Each forecast and backtest uses daily spot candles from the venue listed below.

| Source | Quote | Open a market |
| --- | --- | --- |
| [Coinbase Exchange](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) | USD | [BTC](https://opentape-nekt0.vercel.app/#outlook/BTC/7) · [ETH](https://opentape-nekt0.vercel.app/#outlook/ETH/7) · [SOL](https://opentape-nekt0.vercel.app/#outlook/SOL/7) · [XRP](https://opentape-nekt0.vercel.app/#outlook/XRP/7) |
| [Binance](https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints) | USDT | [BNB](https://opentape-nekt0.vercel.app/#outlook/BNB/7) · [TRX](https://opentape-nekt0.vercel.app/#outlook/TRX/7) · [ZEC](https://opentape-nekt0.vercel.app/#outlook/ZEC/7) · [DOGE](https://opentape-nekt0.vercel.app/#outlook/DOGE/7) · [PEPE](https://opentape-nekt0.vercel.app/#outlook/PEPE/7) · [NEAR](https://opentape-nekt0.vercel.app/#outlook/NEAR/7) · [SUI](https://opentape-nekt0.vercel.app/#outlook/SUI/7) · [ADA](https://opentape-nekt0.vercel.app/#outlook/ADA/7) · [LTC](https://opentape-nekt0.vercel.app/#outlook/LTC/7) · [LINK](https://opentape-nekt0.vercel.app/#outlook/LINK/7) · [UNI](https://opentape-nekt0.vercel.app/#outlook/UNI/7) · [WLD](https://opentape-nekt0.vercel.app/#outlook/WLD/7) · [ENA](https://opentape-nekt0.vercel.app/#outlook/ENA/7) · [AVAX](https://opentape-nekt0.vercel.app/#outlook/AVAX/7) · [BCH](https://opentape-nekt0.vercel.app/#outlook/BCH/7) |
| [KuCoin](https://www.kucoin.com/docs-new/rest/spot-trading/market-data/get-klines) | USDT | [HYPE](https://opentape-nekt0.vercel.app/#outlook/HYPE/7) |

### Prediction history

Open **Prediction history** below the chart to compare the last seven releases with actual closing prices. Each entry uses only data through its cutoff. A pending result fills in when the target candle closes.

[![BTC release date, next update, historical accuracy and forecast history](assets/guide-history.webp)](https://opentape-nekt0.vercel.app/#outlook/BTC/365?band=80)

The [release calendar](lab/releases.mjs) starts on December 19, 2026 UTC. The first seven releases are daily. Subsequent releases are seven days apart. The browser and CLI reconstruct each target from the available candles when you open the market. If data is late, the last available release stays visible. A short forecast can close before the next release.

| On the chart | How to read it |
| --- | --- |
| [50% range](https://opentape-nekt0.vercel.app/#outlook/BTC/7) | The middle half of the model distribution, from the 25th to the 75th percentile. |
| [80% range](https://opentape-nekt0.vercel.app/#outlook/BTC/7?band=80) | The 10th to 90th percentiles. Changing the width leaves the price target fixed. |
| Inside range | How many actual closes landed inside the selected bounds in historical checks. |
| Model error and flat price error | Mean absolute return errors in percentage points. The flat baseline carries the starting close forward. Lower errors are better. |

<details>
<summary>How the targets are calculated and checked</summary>

The [model](lab/model.mjs) matches periods by returns over four time scales, volatility and distance from a 60-day high. Short horizons use a volatility-adjusted median pulled toward zero. At 90 days the model includes monthly momentum and distance to the 200-day mean. Annual targets for assets other than BTC combine historical moves and a partial return toward that mean.

For Bitcoin, the annual target uses the one-year log return starting 1,460 days earlier. Its magnitude is capped at one annualized standard deviation of daily log returns over the prior four years. The target uses the most recent release’s closing price as its starting point.

[All 100 combinations](research/RESULTS.md#forecast-checks) include sample counts and a comparison with an unchanged-price baseline. On the December 18 snapshot the annual BTC error fell from 107.80 to 59.44 percentage points across seven historical periods. The pooled annual error across markets increased from 116.15 to 122.76 points. These comparisons use limited history and include periods examined during development.

</details>

```sh
node tape.mjs outlook BTC 365 50
node tape.mjs outlook HYPE 90 80
```

## Bot prompts

[Choose a bot](https://opentape-nekt0.vercel.app/#bots) and set the market, period, exit rule, starting capital and fee. The chart, trade list and exported instructions all use your settings. Copy the page URL to share the same configuration.

[![Six trading strategies with individual covers, equity curves, win rates and drawdowns](assets/guide-bots.webp)](https://opentape-nekt0.vercel.app/#bots)

| Strategy | Default pair | Entry signal |
| --- | --- | --- |
| [Meridian](https://opentape-nekt0.vercel.app/#bots/meridian) | BTC/USD | Six-day momentum exceeds one volatility unit and price closes above its 50-day average. |
| [Horizon](https://opentape-nekt0.vercel.app/#bots/channel) | ETH/USD | Price closes above the previous 55 daily highs. |
| [Nightweave](https://opentape-nekt0.vercel.app/#bots/nightweave) | SOL/USD | Price closes two standard deviations below its 20-day mean while above its 100-day mean. |
| [Orbit](https://opentape-nekt0.vercel.app/#bots/orbit) | BTC/USD | The 20-day average is above the 100-day average. |
| [Pulse](https://opentape-nekt0.vercel.app/#bots/pulse) | XRP/USD | Price breaks a 20-day high on more than 1.5 times recent average volume. |
| [Vector](https://opentape-nekt0.vercel.app/#bots/vector) | ETH/USD | Price reclaims its ten-day average during an uptrend. |

### Risk and execution

Open **Risk & execution** under the market selector. Change the values, then press **Run backtest**. The URL, exported CSV and build prompt carry the same settings.

[![HYPE backtest with 25 percent position size, a close-based stop, slippage, trigger and trim controls](assets/guide-risk.webp)](https://opentape-nekt0.vercel.app/#bots?symbol=HYPE&days=365&allocation=25)

| Setting | Default | Available values |
| --- | ---: | --- |
| Period | Longest available | 30, 90, 180, 365, 730 or 1,095 days, plus 100 warm-up bars |
| Capital | 10,000 | 100 to 1,000,000 units of the quote currency |
| Position size | 50% | 1–100% of available cash |
| Stop at close | 8% | 1–50% below entry, filled at the next open |
| Fee and slippage | 10 + 5 bps | 0–200 bps each, applied per side |
| Profit trigger | +5% | +1–100% above entry |
| Sell at trigger | 75% | 1–99% of the original units, once per position |

Try [HYPE at 50% size](https://opentape-nekt0.vercel.app/#bots?symbol=HYPE&days=365&risk=open) and [HYPE at 25% size](https://opentape-nekt0.vercel.app/#bots?symbol=HYPE&days=365&allocation=25). Keep all other inputs fixed and compare costs, drawdown and net P&L. **Reset risk** restores the five execution controls.

### Compare exits

With the default settings, **Partial exit** sells 75% of the original units once when the daily high exceeds 105% of the entry fill. The last 25% follows the normal exit. **Full exit** keeps the entire position until the signal, stop or end of the test. One position counts as one trade, including all partial fills. A win requires a positive result after costs.

The same 121 positions across six historical runs produced **61 profitable trades with partial exits** and **43 with full exits**. Partial exits lowered both drawdown and net profit on all six default pairs. The rule was selected after inspecting this history, so the comparison is in-sample.

| Strategy | Partial wins | Full wins | Partial net P&L | Full net P&L |
| --- | ---: | ---: | ---: | ---: |
| Meridian | 16/36 · 44.44% | 14/36 · 38.89% | $867.00 | $1,114.63 |
| Horizon | 6/8 · 75.00% | 4/8 · 50.00% | $1,055.67 | $2,408.15 |
| Nightweave | 6/9 · 66.67% | 5/9 · 55.56% | $688.08 | $1,384.71 |
| Orbit | 7/13 · 53.85% | 4/13 · 30.77% | $269.22 | $2,303.91 |
| Pulse | 9/16 · 56.25% | 6/16 · 37.50% | $2,221.94 | $12,264.14 |
| Vector | 17/39 · 43.59% | 10/39 · 25.64% | $1,195.61 | $4,422.21 |

[Reproduce the comparison](research/RESULTS.md) with `node research/report.mjs`. Each run starts with $10,000 on December 20, 2023 and ends December 18, 2026 UTC. The [backtest](lab/strategies.mjs) allocates 50% of cash to one long spot position. Signals and the 8% close-based stop fill at the following open. Each fill includes a 10 bps fee and 5 bps of adverse slippage. Remaining units sell at the final close. Drawdown uses daily closing equity.

### Build a bot

[![Pulse strategy with its equity chart, cost breakdown, signal rules, CSV export and build prompt](assets/guide-pulse.webp)](https://opentape-nekt0.vercel.app/#bots/pulse)

1. Open [Pulse on XRP](https://opentape-nekt0.vercel.app/#bots/pulse). Check **Best trade** and **Other** to see how much one position affected the result. Use **Trades CSV** to inspect each fill.
2. [Connect OpenTape MCP](#mcp). Choose **Copy prompt** or **Save .md**. Each [prompt](lab/prompts.mjs) specifies candle ingestion, exact entry and exit rules, position sizing, restart handling and tests.
3. Ask your coding agent to reconcile the generated strategy against `bot_backtest` on the same dates. Check the first differing fill, net result, drawdown and fees. Repeat with higher fees and delayed execution.

```sh
node tape.mjs backtest pulse XRP 1095 10000 10 scale
node tape.mjs backtest pulse XRP 1095 10000 10 classic
node tape.mjs backtest pulse HYPE 365 10000 10 scale 25 8 5 5 75
node tape.mjs prompt pulse HYPE 365 10000 10 scale 25 8 5 5 75 > pulse.md
```

The first six arguments are strategy ID, symbol, days, starting capital, fee in basis points per side and exit mode. The final five specify position size, stop, slippage in basis points, profit trigger and percentage sold. Use `scale` for a partial sale or `classic` for a full exit. The site and MCP server only read public data and run calculations. The instructions for a separate trading app require approval for each real order.

<details>
<summary>Data freshness, local development and research references</summary>

The browser and CLI start from [daily bars](lab/prices) and request missing completed days from the [market’s venue](#supported-markets). The hosted site uses a [same-origin endpoint](api/candles.mjs) for Binance and KuCoin, with direct requests as a fallback. Check the displayed cutoff or the CLI’s `stale` flag if data is delayed. The research report stays fixed until rebuilt.

To refresh all 20 files, run `node research/collect.mjs` followed by `node research/report.mjs`. For a local web server, run `python -m http.server 8080 --bind 127.0.0.1` in a checkout without secrets.

Research background includes [Hudson and Urquhart on technical rules](https://link.springer.com/article/10.1007/s10479-019-03357-1) and [Gerritsen et al. on Bitcoin breakouts](https://www.sciencedirect.com/science/article/abs/pii/S1544612319303770). The parameters and calculations here belong to OpenTape.

</details>

## Markets

[![Market feeds flow through OpenTape to the browser, terminal and MCP tools](assets/guide.png)](https://opentape-nekt0.vercel.app/)

| Market | Requests | Try it | What to watch for |
| --- | ---: | --- | --- |
| Spot | 21 | [Candles](https://opentape-nekt0.vercel.app/#btc-candles) · [Depth](https://opentape-nekt0.vercel.app/#depth) | Candle order and timestamp units vary by venue. |
| Futures | 9 | [Funding](https://opentape-nekt0.vercel.app/#funding) · [Open interest](https://opentape-nekt0.vercel.app/#interest) | Compare the contract and period before comparing rates. |
| On-chain | 5 | [Fees](https://opentape-nekt0.vercel.app/#fees) · [Hashrate](https://opentape-nekt0.vercel.app/#hashrate) | A fee rate in sat/vB needs transaction size to get the total. |
| DeFi | 9 | [Solana](https://opentape-nekt0.vercel.app/#solana-tvl) · [Ethereum](https://opentape-nekt0.vercel.app/#ethereum) | Align observation dates before comparing TVL. |
| Insights | 4 | [Sentiment](https://opentape-nekt0.vercel.app/#sentiment) · [EUR/USD](https://opentape-nekt0.vercel.app/#eur-usd) | Publication time and retrieval time can differ. |

## Examples

### 1. Measure the spread on two exchanges

[![Kraken BTC/USD book. A $45,333.10 best ask and a $45,333.00 best bid give a $0.10 spread.](assets/guide-depth.png)](https://opentape-nekt0.vercel.app/#depth)

The two nearest prices in this Kraken snapshot are ten cents apart. To compare markets with different price levels, divide that gap by the midpoint and multiply by 10,000. That gives the spread in basis points.

```sh
node examples/spreads.mjs
```

[View the script](examples/spreads.mjs) · The two books arrive separately. The calculation describes each venue’s displayed spread before fees and slippage.

### 2. Read perpetual funding

```sh
node examples/funding.mjs
```

| Source | Instrument | Raw field | Interpretation |
| --- | --- | --- | --- |
| [OKX](https://opentape-nekt0.vercel.app/#funding) | BTC-USDT-SWAP | `data[0].fundingRate` | Check the funding time for this contract. |
| [Deribit](https://opentape-nekt0.vercel.app/#perpetual) | BTC-PERPETUAL | `result[0].funding_8h` | Eight-hour rate from the instrument summary. |

[View the script](examples/funding.mjs) · Both decimal rates are converted to percentages. The time windows and contract types stay visible.

### 3. Get the last 24 completed candles

```sh
node examples/range.mjs
```

[View the script](examples/range.mjs) · The script sorts Coinbase hours, drops the open candle and checks for gaps before calculating the high, low, range and price change.

<details>
<summary><b>How candle arrays differ across venues</b></summary>

| Source | Start time | First five fields |
| --- | --- | --- |
| [Coinbase](https://opentape-nekt0.vercel.app/#btc-candles) | Seconds | time, low, high, open, close |
| [Binance](https://opentape-nekt0.vercel.app/#binance-candles) | Milliseconds | time, open, high, low, close |
| [Kraken](https://opentape-nekt0.vercel.app/#kraken-candles) | Seconds | time, open, high, low, close |

</details>

## Catalog

[![OpenTape market strip, endpoint search and request editor](preview.png)](https://opentape-nekt0.vercel.app/)

Pick **Exchanges** for venue-specific prices and derivatives, or **Data sources** for on-chain activity, DeFi and economic indicators. **All endpoints** groups every request by provider. Press `/` to search across both sections.

Select a provider below to open its workspace, or select a request to jump straight to the code. The [JSON catalog](catalog.json) includes the source URL, expected field and parsing notes for every request.

### Exchanges

| Provider | Requests | Open a request | Reference |
| --- | ---: | --- | --- |
| [**Coinbase**](https://opentape-nekt0.vercel.app/#provider/coinbase) | 5 | [BTC / USD candles](https://opentape-nekt0.vercel.app/#btc-candles) · [BTC / USD ticker](https://opentape-nekt0.vercel.app/#ticker) · [Best bid & ask](https://opentape-nekt0.vercel.app/#best-bid-ask) · [BTC / USD daily stats](https://opentape-nekt0.vercel.app/#stats) · [BTC / USD trades](https://opentape-nekt0.vercel.app/#trades) | [Docs ↗](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) |
| [**Binance**](https://opentape-nekt0.vercel.app/#provider/binance) | 4 | [24h price change](https://opentape-nekt0.vercel.app/#binance-ticker) · [BTC / USDT hourly bars](https://opentape-nekt0.vercel.app/#binance-candles) · [BTC / USDT depth](https://opentape-nekt0.vercel.app/#binance-depth) · [Last ten trades](https://opentape-nekt0.vercel.app/#binance-trades) | [Docs ↗](https://developers.binance.com/docs/binance-spot-api-docs/faqs/market_data_only) |
| [**Kraken**](https://opentape-nekt0.vercel.app/#provider/kraken) | 6 | [BTC / USD order book](https://opentape-nekt0.vercel.app/#depth) · [BTC / USD quotes](https://opentape-nekt0.vercel.app/#kraken-ticker) · [Hourly OHLC & VWAP](https://opentape-nekt0.vercel.app/#kraken-candles) · [Recent spot prints](https://opentape-nekt0.vercel.app/#kraken-trades) · [Bid-ask history](https://opentape-nekt0.vercel.app/#spreads) · [BTC pair metadata](https://opentape-nekt0.vercel.app/#pair) | [Docs ↗](https://docs.kraken.com/api/docs/rest-api/get-ohlc-data/) |
| [**OKX**](https://opentape-nekt0.vercel.app/#provider/okx) | 7 | [Perpetual funding rate](https://opentape-nekt0.vercel.app/#funding) · [BTC open interest](https://opentape-nekt0.vercel.app/#interest) · [BTC / USDT candles](https://opentape-nekt0.vercel.app/#okx-candles) · [Five-level order book](https://opentape-nekt0.vercel.app/#okx-depth) · [BTC / USDT prints](https://opentape-nekt0.vercel.app/#okx-trades) · [BTC perpetual mark price](https://opentape-nekt0.vercel.app/#mark) · [BTC / USDT ticker](https://opentape-nekt0.vercel.app/#okx-ticker) | [Docs ↗](https://www.okx.com/docs-v5/en/) |
| [**Deribit**](https://opentape-nekt0.vercel.app/#provider/deribit) | 6 | [BTC perpetual summary](https://opentape-nekt0.vercel.app/#perpetual) · [BTC historical volatility](https://opentape-nekt0.vercel.app/#volatility) · [Bitcoin index price](https://opentape-nekt0.vercel.app/#index) · [Perpetual order book](https://opentape-nekt0.vercel.app/#perp-depth) · [Perpetual trades](https://opentape-nekt0.vercel.app/#perp-trades) · [BTC futures contracts](https://opentape-nekt0.vercel.app/#contracts) | [Docs ↗](https://docs.deribit.com/api-reference/market-data/public-get_book_summary_by_instrument) |
| [**Bitstamp**](https://opentape-nekt0.vercel.app/#provider/bitstamp) | 2 | [48 hourly candles](https://opentape-nekt0.vercel.app/#bitstamp-candles) · [Last minute of trades](https://opentape-nekt0.vercel.app/#minute) | [Docs ↗](https://www.bitstamp.net/api/) |

### Data sources

| Provider | Requests | Open a request | Reference |
| --- | ---: | --- | --- |
| [**DEX Screener**](https://opentape-nekt0.vercel.app/#provider/dexscreener) | 5 | [Watchlist](https://opentape-nekt0.vercel.app/#sol-pools) · [BONK](https://opentape-nekt0.vercel.app/#sol-bonk) · [WIF](https://opentape-nekt0.vercel.app/#sol-wif) · [PENGU](https://opentape-nekt0.vercel.app/#sol-pengu) · [FARTCOIN](https://opentape-nekt0.vercel.app/#sol-fartcoin) | [Docs ↗](https://docs.dexscreener.com/api/reference) |
| [**DefiLlama**](https://opentape-nekt0.vercel.app/#provider/defillama) | 4 | [Solana DEX volume](https://opentape-nekt0.vercel.app/#sol-dex-volume) · [TVL by chain](https://opentape-nekt0.vercel.app/#chains) · [Solana TVL history](https://opentape-nekt0.vercel.app/#solana-tvl) · [Ethereum TVL history](https://opentape-nekt0.vercel.app/#ethereum) | [Docs ↗](https://api-docs.defillama.com/) |
| [**mempool.space**](https://opentape-nekt0.vercel.app/#provider/mempool-space) | 4 | [Bitcoin fee estimates](https://opentape-nekt0.vercel.app/#fees) · [Bitcoin block height](https://opentape-nekt0.vercel.app/#height) · [Bitcoin hashrate](https://opentape-nekt0.vercel.app/#hashrate) · [Difficulty adjustment](https://opentape-nekt0.vercel.app/#difficulty) | [Docs ↗](https://mempool.space/docs/api/rest) |
| [**Blockstream**](https://opentape-nekt0.vercel.app/#provider/blockstream) | 1 | [Fees by block target](https://opentape-nekt0.vercel.app/#fee-targets) | [Docs ↗](https://github.com/Blockstream/esplora/blob/master/API.md) |
| [**CoinPaprika**](https://opentape-nekt0.vercel.app/#provider/coinpaprika) | 2 | [Global crypto market](https://opentape-nekt0.vercel.app/#global) · [Bitcoin market cap](https://opentape-nekt0.vercel.app/#bitcoin) | [Docs ↗](https://docs.coinpaprika.com/) |
| [**Alternative.me**](https://opentape-nekt0.vercel.app/#provider/alternative-me) | 1 | [Fear & Greed Index](https://opentape-nekt0.vercel.app/#sentiment) | [Docs ↗](https://alternative.me/crypto/fear-and-greed-index/) |
| [**ECB**](https://opentape-nekt0.vercel.app/#provider/ecb) | 1 | [EUR / USD reference rate](https://opentape-nekt0.vercel.app/#eur-usd) | [Docs ↗](https://data.ecb.europa.eu/help/api/overview) |

## MCP

Use the local [stdio server](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports) with an MCP client. Click **Connect MCP** in the [playground](https://opentape-nekt0.vercel.app/) and enter your absolute path to `tape.mjs` to generate the configuration.

```json
{
  "mcpServers": {
    "opentape": {
      "command": "node",
      "args": ["/absolute/path/free-trading-apis/tape.mjs", "mcp"]
    }
  }
}
```

| Tool | Input | Result |
| --- | --- | --- |
| `market_list` | `{"query":"Kraken"}` | Matching endpoint IDs, names and categories |
| `market_get` | `{"id":"depth"}` | Provider response, source URL, UTC retrieval time and parsing guide |
| `market_outlook` | `{"symbol":"HYPE","horizon":90,"band":80}` | Target, range, release dates, previous forecasts and historical errors |
| `bot_backtest` | `{"id":"pulse","symbol":"HYPE","days":365,"allocation":25,"exitMode":"scale"}` | Wins, trade count, net result, drawdown, costs and best-trade contribution |
| `bot_prompt` | `{"id":"pulse","symbol":"XRP","exitMode":"classic"}` | Full build instructions using the original exit rule |

Try this after connecting.

> Fetch BTC perpetual funding, open interest and mark price on OKX. Include the contract, units, funding time, retrieval time in UTC and all source URLs.

For a strategy comparison, paste this into your MCP client.

> Run bot_backtest twice for Pulse on XRP/USD over 1,095 days with $10,000 and a 10 bps fee. Change only exitMode between scale and classic. Verify the dates and trade counts match. Put wins, net P&L, maximum drawdown and profit excluding the largest winner side by side. Use bot_prompt to export the scale settings.

The server accepts named catalog entries, supported symbols and preset strategies. For `market_get`, arrays over 32 items keep the first and last 16, with truncation recorded in `omitted`. Use the CLI for complete arrays. [Download SKILL.md](SKILL.md) for reusable instructions.

## Checks

```sh
node --test test.mjs
node research/report.mjs
node tape.mjs check
```

| Check | What it verifies |
| --- | --- |
| Offline tests | Catalog links, MCP inputs, release dates, 100 forecast combinations and 1,404 backtest configurations on the bundled candles |
| Research report | Rebuilds the [exit and forecast tables](research/RESULTS.md) from the bundled candles |
| Network check | Each URL returns the expected field. Transient connection failures get one retry. |

If a browser blocks a request, try its cURL command to see the provider’s response. If a provider rate-limits you, wait before retrying. The hosted price strip refreshes Coinbase candles every two minutes while the tab is visible. Opening `index.html` locally starts with a dated snapshot. **Run request** still calls the selected provider directly.

## License & credits

[MIT](LICENSE) covers the code. [Inter](Inter-OFL.txt) uses the SIL Open Font License. The globe uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) coastlines. Provider names, marks and market data belong to their respective owners. The forecast and strategy charts use [three spot data sources](#supported-markets). Additional token icons come from [CoinMarketCap](https://coinmarketcap.com/). The order book snapshot comes from [Kraken](https://docs.kraken.com/api/docs/rest-api/get-order-book/). Credit [Alternative.me](https://alternative.me/crypto/fear-and-greed-index/) for its Fear & Greed Index and [CoinPaprika](https://coinpaprika.com/) for its market figures.

<p align="center">
  <b>OpenTape by <a href="https://x.com/Nekt_0">@Nekt_0</a></b>
  <br>
  <a href="https://x.com/Nekt_0">Follow on 𝕏</a> &nbsp;·&nbsp; <a href="https://opentape-nekt0.vercel.app/">Open the playground</a> &nbsp;·&nbsp; <a href="https://github.com/nekt0/free-trading-apis/issues">Report a broken endpoint</a>
</p>
