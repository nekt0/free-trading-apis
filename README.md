<p align="center">
  <a href="https://opentape-nekt0.vercel.app/"><img src="social.png" width="100%" alt="Free Trading APIs by @Nekt_0 · Coinbase, Binance, Kraken, OKX, Deribit and Bitstamp"></a>
</p>

<p align="center">
  <a href="https://opentape-nekt0.vercel.app/"><b>🌐 Playground</b></a> &nbsp;·&nbsp;
  <a href="https://opentape-nekt0.vercel.app/#outlook"><b>AI Outlook</b></a> &nbsp;·&nbsp;
  <a href="https://opentape-nekt0.vercel.app/#bots"><b>Bot Prompts</b></a> &nbsp;·&nbsp;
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

## Quick start

**OpenTape** lets you query public market data in a browser, a terminal or an MCP client. Pick one of **42 endpoints from 12 providers** and see the actual response before writing code.

The providers publish these specific requests without requiring an API key. You can fetch quotes, order books and blockchain data without signing in. Each provider sets its own rate limits, regional access and data terms.

| I want to… | Start here | What I get |
| --- | --- | --- |
| Check the latest BTC trade | [Coinbase ticker](https://opentape-nekt0.vercel.app/#ticker) | Last price, bid, ask and trade time |
| Compare two order books | [Spread script](examples/spreads.mjs) | Dollar spreads and basis points |
| Build a data pipeline | [Download the catalog](https://opentape-nekt0.vercel.app/catalog.json) | URLs, response fields and parsing notes |
| Use a local tool | [Connect MCP](#mcp) | Search and fetch data by endpoint ID |

Try a quote immediately with cURL.

```sh
curl -fsSL 'https://api.exchange.coinbase.com/products/BTC-USD/ticker'
```

For the full toolkit, clone the repository and run any of these commands with **Node.js 20+**. There are no packages to install.

```sh
git clone https://github.com/nekt0/free-trading-apis.git
cd free-trading-apis
node tape.mjs list futures
node tape.mjs get funding
node tape.mjs get depth
```

## Market outlook

[AI Outlook](https://opentape-nekt0.vercel.app/#outlook/BTC/7) compares BTC, ETH, SOL and XRP with earlier periods in the same USD market. Choose 1, 7, 30 or 365 days. The model runs in your browser or in Node.js. No hosted model or API key is required.

The [nearest-neighbor model](lab/model.mjs) compares four volatility-adjusted returns, recent volatility and distance from the 60-day closing high. Every match needs a complete forward outcome. The line shows median prices and the band spans the 10th to 90th percentiles across matches. Overlapping samples can reflect the same market move, especially on the annual horizon. Check the walk-forward error against an unchanged-price baseline before using a result.

## Bot prompts

[Open the strategy library](https://opentape-nekt0.vercel.app/#bots). Choose the market, capital, fee and test window. Open a strategy to see how much of the result came from its best trade. Download the trades or copy the full build prompt into your coding agent with [OpenTape MCP](#mcp) connected.

| Strategy | Default pair | Entry logic |
| --- | --- | --- |
| [Meridian](https://opentape-nekt0.vercel.app/#bots/meridian) | BTC/USD | Six-day momentum adjusted for volatility |
| [Horizon](https://opentape-nekt0.vercel.app/#bots/channel) | ETH/USD | Close above the previous 55 daily highs |
| [Nightweave](https://opentape-nekt0.vercel.app/#bots/nightweave) | SOL/USD | Two standard deviations below the mean in an uptrend |
| [Orbit](https://opentape-nekt0.vercel.app/#bots/orbit) | BTC/USD | Fast moving average above the slow average |
| [Pulse](https://opentape-nekt0.vercel.app/#bots/pulse) | XRP/USD | Twenty-day breakout confirmed by volume |
| [Vector](https://opentape-nekt0.vercel.app/#bots/vector) | ETH/USD | Price reclaims its ten-day average during an uptrend |

The [backtest](lab/strategies.mjs) uses 50% of cash per entry, one long spot position, next-open fills and a stop evaluated at the close. Fees default to 10 basis points with an additional 5 basis points of adverse slippage per side. Remaining inventory is sold at the final close. Drawdown uses end-of-day equity. Results are historical and can change with the date and cost assumptions. Neither the site nor the MCP server submits orders.

```sh
node tape.mjs outlook SOL 30
node tape.mjs backtest meridian BTC 1095 10000 10
node tape.mjs prompt meridian BTC 1095 10000 10 > meridian.md
```

The last three arguments specify days, starting USD and fee in basis points per side. The browser and CLI load [daily bars](lab/prices) and request missing closed days from [Coinbase Exchange](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles). If that fails, check the displayed cutoff or the CLI's `stale` flag. To rebuild the files, run `node research/collect.mjs`. For local web development serve this directory over HTTP, for example with `python -m http.server 8080 --bind 127.0.0.1` in a checkout without secrets.

Research background includes [Hudson and Urquhart on technical rules](https://link.springer.com/article/10.1007/s10479-019-03357-1) and [Gerritsen et al. on Bitcoin breakouts](https://www.sciencedirect.com/science/article/abs/pii/S1544612319303770). The parameters and calculations here belong to OpenTape.

## Walkthrough

Watch how to go from a chart to a working market data request. Open the BTC chart, switch from Coinbase to Binance, then choose **OKX → Futures → Perpetual funding rate**. The response shows the rate and the time it applies to.

[![OpenTape in action. Open a chart, filter futures, run a funding request and connect MCP.](assets/tour.gif)](https://opentape-nekt0.vercel.app/assets/opentape.mp4)

<p align="center">
  <a href="https://opentape-nekt0.vercel.app/assets/opentape.mp4"><b>▶ Watch the 26-second video</b></a> &nbsp;·&nbsp;
  <a href="https://opentape-nekt0.vercel.app/"><b>Open the playground ↗</b></a>
</p>

**Try it yourself** with [OKX funding](https://opentape-nekt0.vercel.app/#funding). Click **Run request** and find `fundingRate` in the JSON. Multiply the decimal by 100 to display it as a percentage. Switch between Python, JavaScript and cURL to bring the same request into your code.

Use **Copy link** to share a whole exchange. Use **Share** in the request panel for a single endpoint. Bookmarks stay in your browser.

## Markets

[![Market feeds flow through OpenTape to the browser, terminal and MCP tools](assets/guide.png)](https://opentape-nekt0.vercel.app/)

| Market | Requests | Try it | What to watch for |
| --- | ---: | --- | --- |
| Spot | 21 | [Candles](https://opentape-nekt0.vercel.app/#btc-candles) · [Depth](https://opentape-nekt0.vercel.app/#depth) | Candle order and timestamp units vary by venue. |
| Futures | 9 | [Funding](https://opentape-nekt0.vercel.app/#funding) · [Open interest](https://opentape-nekt0.vercel.app/#interest) | Compare the contract and period before comparing rates. |
| On-chain | 5 | [Fees](https://opentape-nekt0.vercel.app/#fees) · [Hashrate](https://opentape-nekt0.vercel.app/#hashrate) | A fee rate in sat/vB needs transaction size to get the total. |
| DeFi | 3 | [Solana](https://opentape-nekt0.vercel.app/#solana) · [Ethereum](https://opentape-nekt0.vercel.app/#ethereum) | Align observation dates before comparing TVL. |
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
| [**DefiLlama**](https://opentape-nekt0.vercel.app/#provider/defillama) | 3 | [TVL by chain](https://opentape-nekt0.vercel.app/#chains) · [Solana TVL history](https://opentape-nekt0.vercel.app/#solana) · [Ethereum TVL history](https://opentape-nekt0.vercel.app/#ethereum) | [Docs ↗](https://api-docs.defillama.com/) |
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
| `market_outlook` | `{"symbol":"ETH","horizon":30}` | Matched outcomes, projected range and walk-forward errors |
| `bot_backtest` | `{"id":"channel","symbol":"ETH","days":730,"capital":10000,"fee":10}` | Net result, drawdown, benchmark, costs and best-trade attribution |
| `bot_prompt` | `{"id":"nightweave","symbol":"SOL"}` | Strategy-specific build instructions with the chosen settings |

Try this after connecting.

> Fetch BTC perpetual funding, open interest and mark price on OKX. Include the contract, units, funding time, retrieval time in UTC and all source URLs.

The server accepts named catalog entries, supported symbols and preset strategies. For `market_get`, arrays over 32 items keep the first and last 16, with truncation recorded in `omitted`. Use the CLI for complete arrays. [Download SKILL.md](SKILL.md) for reusable instructions.

## Checks

```sh
node --test test.mjs
node tape.mjs check
```

| Check | What it verifies |
| --- | --- |
| Offline tests | Catalog consistency, MCP handshake, search and input handling |
| Network check | Each URL returns the expected field. Transient connection failures get one retry. |

If a browser blocks a request, try its cURL command to see the provider’s response. If a provider rate-limits you, wait before retrying. The hosted price strip refreshes Coinbase candles every two minutes while the tab is visible. Opening `index.html` locally starts with a dated snapshot. **Run request** still calls the selected provider directly.

## License & credits

[MIT](LICENSE) covers the code. [Inter](Inter-OFL.txt) uses the SIL Open Font License. The globe uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) coastlines. Provider names, marks and market data belong to their respective owners. The charts use [Coinbase Exchange](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) data. The order book snapshot comes from [Kraken](https://docs.kraken.com/api/docs/rest-api/get-order-book/). Credit [Alternative.me](https://alternative.me/crypto/fear-and-greed-index/) for its Fear & Greed Index and [CoinPaprika](https://coinpaprika.com/) for its market figures.

<p align="center">
  <b>OpenTape by <a href="https://x.com/Nekt_0">@Nekt_0</a></b>
  <br>
  <a href="https://x.com/Nekt_0">Follow on 𝕏</a> &nbsp;·&nbsp; <a href="https://opentape-nekt0.vercel.app/">Open the playground</a> &nbsp;·&nbsp; <a href="https://github.com/nekt0/free-trading-apis/issues">Report a broken endpoint</a>
</p>
