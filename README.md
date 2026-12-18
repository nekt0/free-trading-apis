<p align="center">
  <a href="https://opentape-nekt0.vercel.app/"><img src="social.png" width="100%" alt="Free Trading APIs · OpenTape by @Nekt_0"></a>
</p>

<p align="center">
  <a href="https://opentape-nekt0.vercel.app/"><b>🌐 Playground</b></a> &nbsp;·&nbsp;
  <a href="#quick-start"><b>⚡ Quick start</b></a> &nbsp;·&nbsp;
  <a href="#walkthrough"><b>🎬 Video</b></a> &nbsp;·&nbsp;
  <a href="#markets"><b>📈 Markets</b></a> &nbsp;·&nbsp;
  <a href="#examples"><b>💻 Examples</b></a> &nbsp;·&nbsp;
  <a href="#catalog"><b>📚 Catalog</b></a> &nbsp;·&nbsp;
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

## Walkthrough

[![OpenTape in action. Open a chart, filter futures, run a funding request and connect MCP.](assets/tour.gif)](https://opentape-nekt0.vercel.app/assets/opentape.mp4)

<p align="center">
  <a href="https://opentape-nekt0.vercel.app/assets/opentape.mp4"><b>▶ Watch the 23-second video</b></a> &nbsp;·&nbsp;
  <a href="https://opentape-nekt0.vercel.app/"><b>Open the playground ↗</b></a>
</p>

Click a price to inspect hourly candles over 24 hours, three days or seven days. Press `/` to search, select a provider and click **Run request**. Copy the response or switch between **Python**, **JavaScript** and **cURL**. Bookmarks stay in your browser.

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

Choose a provider for its documentation or a request to open it directly in the playground. The [JSON catalog](catalog.json) includes a URL, an expected field, a parsing note and the last check for each entry.

| Provider | Requests | Data |
| --- | ---: | --- |
| [Coinbase](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) | 5 | [BTC / USD candles](https://opentape-nekt0.vercel.app/#btc-candles) · [BTC / USD ticker](https://opentape-nekt0.vercel.app/#ticker) · [Best bid & ask](https://opentape-nekt0.vercel.app/#best-bid-ask) · [BTC / USD daily stats](https://opentape-nekt0.vercel.app/#stats) · [BTC / USD trades](https://opentape-nekt0.vercel.app/#trades) |
| [OKX](https://www.okx.com/docs-v5/en/) | 7 | [Perpetual funding rate](https://opentape-nekt0.vercel.app/#funding) · [BTC open interest](https://opentape-nekt0.vercel.app/#interest) · [BTC / USDT candles](https://opentape-nekt0.vercel.app/#okx-candles) · [Five-level order book](https://opentape-nekt0.vercel.app/#okx-depth) · [BTC / USDT prints](https://opentape-nekt0.vercel.app/#okx-trades) · [BTC perpetual mark price](https://opentape-nekt0.vercel.app/#mark) · [BTC / USDT ticker](https://opentape-nekt0.vercel.app/#okx-ticker) |
| [Kraken](https://docs.kraken.com/api/docs/rest-api/get-ohlc-data/) | 6 | [BTC / USD order book](https://opentape-nekt0.vercel.app/#depth) · [BTC / USD quotes](https://opentape-nekt0.vercel.app/#kraken-ticker) · [Hourly OHLC & VWAP](https://opentape-nekt0.vercel.app/#kraken-candles) · [Recent spot prints](https://opentape-nekt0.vercel.app/#kraken-trades) · [Bid-ask history](https://opentape-nekt0.vercel.app/#spreads) · [BTC pair metadata](https://opentape-nekt0.vercel.app/#pair) |
| [Deribit](https://docs.deribit.com/api-reference/market-data/public-get_book_summary_by_instrument) | 6 | [BTC perpetual summary](https://opentape-nekt0.vercel.app/#perpetual) · [BTC historical volatility](https://opentape-nekt0.vercel.app/#volatility) · [Bitcoin index price](https://opentape-nekt0.vercel.app/#index) · [Perpetual order book](https://opentape-nekt0.vercel.app/#perp-depth) · [Perpetual trades](https://opentape-nekt0.vercel.app/#perp-trades) · [BTC futures contracts](https://opentape-nekt0.vercel.app/#contracts) |
| [DefiLlama](https://api-docs.defillama.com/) | 3 | [TVL by chain](https://opentape-nekt0.vercel.app/#chains) · [Solana TVL history](https://opentape-nekt0.vercel.app/#solana) · [Ethereum TVL history](https://opentape-nekt0.vercel.app/#ethereum) |
| [Alternative.me](https://alternative.me/crypto/fear-and-greed-index/) | 1 | [Fear & Greed Index](https://opentape-nekt0.vercel.app/#sentiment) |
| [Binance](https://developers.binance.com/docs/binance-spot-api-docs/faqs/market_data_only) | 4 | [24h price change](https://opentape-nekt0.vercel.app/#binance-ticker) · [BTC / USDT hourly bars](https://opentape-nekt0.vercel.app/#binance-candles) · [BTC / USDT depth](https://opentape-nekt0.vercel.app/#binance-depth) · [Last ten trades](https://opentape-nekt0.vercel.app/#binance-trades) |
| [mempool.space](https://mempool.space/docs/api/rest) | 4 | [Bitcoin fee estimates](https://opentape-nekt0.vercel.app/#fees) · [Bitcoin block height](https://opentape-nekt0.vercel.app/#height) · [Bitcoin hashrate](https://opentape-nekt0.vercel.app/#hashrate) · [Difficulty adjustment](https://opentape-nekt0.vercel.app/#difficulty) |
| [CoinPaprika](https://docs.coinpaprika.com/) | 2 | [Global crypto market](https://opentape-nekt0.vercel.app/#global) · [Bitcoin market cap](https://opentape-nekt0.vercel.app/#bitcoin) |
| [ECB](https://data.ecb.europa.eu/help/api/overview) | 1 | [EUR / USD reference rate](https://opentape-nekt0.vercel.app/#eur-usd) |
| [Bitstamp](https://www.bitstamp.net/api/) | 2 | [48 hourly candles](https://opentape-nekt0.vercel.app/#bitstamp-candles) · [Last minute of trades](https://opentape-nekt0.vercel.app/#minute) |
| [Blockstream](https://github.com/Blockstream/esplora/blob/master/API.md) | 1 | [Fees by block target](https://opentape-nekt0.vercel.app/#fee-targets) |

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

Try this after connecting.

> Fetch BTC perpetual funding, open interest and mark price on OKX. Include the contract, units, funding time, retrieval time in UTC and all source URLs.

The server only accepts named catalog requests. Arrays over 32 items keep the first and last 16, with truncation recorded in `omitted`. Use the CLI for complete arrays. [Download SKILL.md](SKILL.md) for reusable instructions.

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
