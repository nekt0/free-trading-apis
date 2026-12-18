// Compare top-of-book BTC/USD quotes. No order execution or venue credentials.
import { get } from '../tape.mjs'
const sources = [
  ['best-bid-ask', data => data],
  ['depth', data => data.result.XXBTZUSD]
]
const results = await Promise.all(sources.map(async ([id, bookOf]) => {
  const { data, provider, retrievedUTC } = await get(id)
  const { bids, asks } = bookOf(data)
  const bid = Number(bids[0][0]), ask = Number(asks[0][0])
  if (!(ask >= bid && bid > 0)) throw Error('Invalid quotes from ' + provider)
  const mid = (bid + ask) / 2
  return { provider, bid, ask, spreadUSD: (ask - bid).toFixed(2),
    spreadBps: (10000 * (ask - bid) / mid).toFixed(4), retrievedUTC }
}))
console.table(results)
