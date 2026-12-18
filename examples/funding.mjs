// Different contracts and windows. Preserve the venue's own time basis.
import { get } from '../tape.mjs'
const [okx, deribit] = await Promise.all([get('funding'), get('perpetual')])
const rate = okx.data.data[0], perp = deribit.data.result[0]
function percent(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) throw Error('Rate unavailable')
  return (100 * Number(value)).toFixed(6) + '%'
}
console.table([
  { venue: 'OKX', contract: rate.instId, field: 'fundingRate',
    rate: percent(rate.fundingRate), retrievedUTC: okx.retrievedUTC },
  { venue: 'Deribit', contract: perp.instrument_name, field: 'funding_8h',
    rate: percent(perp.funding_8h), retrievedUTC: deribit.retrievedUTC }
])
console.log('OKX funding time (UTC)', new Date(Number(rate.fundingTime)).toISOString())
console.log('OKX shows the current funding estimate. Deribit reports an eight-hour rate.')
