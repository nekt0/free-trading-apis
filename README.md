# OpenTape · Free Trading APIs

**42 market data endpoints · 12 providers · zero API keys**

[Open the playground](https://nekt0.github.io/free-trading-apis/) · [JSON catalog](catalog.json) · [Agent skill](SKILL.md) · [MCP setup](#connect-an-ai-agent)

Run a public request in your browser, grab the equivalent Python, JavaScript or cURL snippet, or ask your agent to look up the latest funding rate. The CLI and local MCP server use Node.js 20+ with no packages to install.

[![OpenTape playground showing hourly BTC candles and the endpoint explorer](preview.png)](https://nekt0.github.io/free-trading-apis/)

## Get a real quote in one command

```sh
curl -fsSL 'https://api.exchange.coinbase.com/products/BTC-USD/ticker'
```

## Run locally

```sh
git clone https://github.com/nekt0/free-trading-apis.git
cd free-trading-apis
node tape.mjs list futures
node tape.mjs get funding
node tape.mjs get depth
```

Open **index.html** directly to use the playground. Your saved endpoints stay in your browser. The header starts with a dated [Coinbase Exchange](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) snapshot. Run the BTC / USD candles request to refresh it. Some providers restrict browsers or regions. The CLI reports access errors and returns complete JSON for successful requests.

## Connect an AI agent

Add this server to a [stdio MCP client](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports). Set the absolute path to your checkout and restart the client. The playground generates the JSON for your path.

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

> Use OpenTape to fetch BTC perpetual funding, open interest and mark price on OKX. Include contract, units, funding time, retrieval time in UTC and all source URLs.

- **market_list** takes an optional query. Try "Kraken", "fees" or "candles".
- **market_get** takes an endpoint ID from the catalog. It issues one public GET to a fixed URL. It accepts no custom URLs, credentials or trading instructions.
- Long arrays keep their first and last 16 items in MCP. Check the returned `omitted` map. Use the CLI for full histories.

## Catalog

Each entry in [catalog.json](catalog.json) has a URL, an expected field, a parsing note and a provider documentation link. On 18 December 2026 all 42 requests returned the expected fields without credentials. Availability, usage limits and data rights are set by each provider.

| Provider | Requests | Data |
| --- | ---: | --- |
| [Coinbase](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) | 5 | [BTC / USD candles](https://nekt0.github.io/free-trading-apis/#btc-candles) · [BTC / USD ticker](https://nekt0.github.io/free-trading-apis/#ticker) · [Best bid & ask](https://nekt0.github.io/free-trading-apis/#best-bid-ask) · [BTC / USD daily stats](https://nekt0.github.io/free-trading-apis/#stats) · [BTC / USD trades](https://nekt0.github.io/free-trading-apis/#trades) |
| [OKX](https://www.okx.com/docs-v5/en/) | 7 | [Perpetual funding rate](https://nekt0.github.io/free-trading-apis/#funding) · [BTC open interest](https://nekt0.github.io/free-trading-apis/#interest) · [BTC / USDT candles](https://nekt0.github.io/free-trading-apis/#okx-candles) · [Five-level order book](https://nekt0.github.io/free-trading-apis/#okx-depth) · [BTC / USDT prints](https://nekt0.github.io/free-trading-apis/#okx-trades) · [BTC perpetual mark price](https://nekt0.github.io/free-trading-apis/#mark) · [BTC / USDT ticker](https://nekt0.github.io/free-trading-apis/#okx-ticker) |
| [Kraken](https://docs.kraken.com/api/docs/rest-api/get-ohlc-data/) | 6 | [BTC / USD order book](https://nekt0.github.io/free-trading-apis/#depth) · [BTC / USD quotes](https://nekt0.github.io/free-trading-apis/#kraken-ticker) · [Hourly OHLC & VWAP](https://nekt0.github.io/free-trading-apis/#kraken-candles) · [Recent spot prints](https://nekt0.github.io/free-trading-apis/#kraken-trades) · [Bid-ask history](https://nekt0.github.io/free-trading-apis/#spreads) · [BTC pair metadata](https://nekt0.github.io/free-trading-apis/#pair) |
| [Deribit](https://docs.deribit.com/api-reference/market-data/public-get_book_summary_by_instrument) | 6 | [BTC perpetual summary](https://nekt0.github.io/free-trading-apis/#perpetual) · [BTC historical volatility](https://nekt0.github.io/free-trading-apis/#volatility) · [Bitcoin index price](https://nekt0.github.io/free-trading-apis/#index) · [Perpetual order book](https://nekt0.github.io/free-trading-apis/#perp-depth) · [Perpetual trades](https://nekt0.github.io/free-trading-apis/#perp-trades) · [BTC futures contracts](https://nekt0.github.io/free-trading-apis/#contracts) |
| [DefiLlama](https://api-docs.defillama.com/) | 3 | [TVL by chain](https://nekt0.github.io/free-trading-apis/#chains) · [Solana TVL history](https://nekt0.github.io/free-trading-apis/#solana) · [Ethereum TVL history](https://nekt0.github.io/free-trading-apis/#ethereum) |
| [Alternative.me](https://alternative.me/crypto/fear-and-greed-index/) | 1 | [Fear & Greed Index](https://nekt0.github.io/free-trading-apis/#sentiment) |
| [Binance](https://developers.binance.com/docs/binance-spot-api-docs/faqs/market_data_only) | 4 | [24h price change](https://nekt0.github.io/free-trading-apis/#binance-ticker) · [BTC / USDT hourly bars](https://nekt0.github.io/free-trading-apis/#binance-candles) · [BTC / USDT depth](https://nekt0.github.io/free-trading-apis/#binance-depth) · [Last ten trades](https://nekt0.github.io/free-trading-apis/#binance-trades) |
| [mempool.space](https://mempool.space/docs/api/rest) | 4 | [Bitcoin fee estimates](https://nekt0.github.io/free-trading-apis/#fees) · [Bitcoin block height](https://nekt0.github.io/free-trading-apis/#height) · [Bitcoin hashrate](https://nekt0.github.io/free-trading-apis/#hashrate) · [Difficulty adjustment](https://nekt0.github.io/free-trading-apis/#difficulty) |
| [CoinPaprika](https://docs.coinpaprika.com/) | 2 | [Global crypto market](https://nekt0.github.io/free-trading-apis/#global) · [Bitcoin market cap](https://nekt0.github.io/free-trading-apis/#bitcoin) |
| [ECB](https://data.ecb.europa.eu/help/api/overview) | 1 | [EUR / USD reference rate](https://nekt0.github.io/free-trading-apis/#eur-usd) |
| [Bitstamp](https://www.bitstamp.net/api/) | 2 | [48 hourly candles](https://nekt0.github.io/free-trading-apis/#bitstamp-candles) · [Last minute of trades](https://nekt0.github.io/free-trading-apis/#minute) |
| [Blockstream](https://github.com/Blockstream/esplora/blob/master/API.md) | 1 | [Fees by block target](https://nekt0.github.io/free-trading-apis/#fee-targets) |

## Verify

```sh
node --test test.mjs
node tape.mjs check
```

The offline tests cover catalog consistency and MCP requests. The online check looks for a specific response field on each provider and retries transient network failures once. Respect provider limits when running repeated checks.

## Credits

Built by [nekt0](https://github.com/nekt0). Code under [MIT](LICENSE). [Inter](Inter-OFL.txt) under the SIL Open Font License. Provider names, marks and data belong to their respective owners. Credit [Alternative.me](https://alternative.me/crypto/fear-and-greed-index/) when displaying its Fear & Greed Index and [CoinPaprika](https://coinpaprika.com/) for its market figures.
