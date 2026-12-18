// Coinbase rows are [seconds, low, high, open, close, volume].
import { get } from '../tape.mjs'
const { data, retrievedUTC } = await get('btc-candles')
const end = Math.floor(Date.parse(retrievedUTC) / 3600000) * 3600
const bars = data.filter(([t]) => t >= end - 24 * 3600 && t < end).sort((a,b) => a[0] - b[0])
if (bars.length !== 24 || bars.some(([t],i) => t !== end - (24-i)*3600))
  throw Error('Missing or duplicate hourly candles')
const low = Math.min(...bars.map(bar => bar[1]))
const high = Math.max(...bars.map(bar => bar[2]))
const open = bars[0][3], close = bars.at(-1)[4]
console.table([{
  pair: 'BTC-USD', open, high, low, close, rangeUSD: (high - low).toFixed(2),
  changePct: (100 * (close / open - 1)).toFixed(2)
}])
console.log('24 complete hours ending at', new Date(end * 1000).toISOString())
