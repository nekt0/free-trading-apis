// A row is [UTC start in seconds, open, high, low, close, base volume].
export const DAY = 86400
export const coins = {BTC:'Bitcoin', ETH:'Ethereum', SOL:'Solana', XRP:'XRP'}
export const stamp = t => new Date(t * 1000).toISOString().slice(0,10)
export const midnight = () => Math.floor(Date.now() / 86400000) * DAY

export function verify(rows) {
  if (!Array.isArray(rows) || !rows.length) throw Error('No daily candles')
  rows.forEach((row, i) => {
    const [t,o,h,l,c,v] = row
    if (row.length!==6 || !row.every(Number.isFinite) || t%DAY || l<=0 || h<Math.max(o,c)
      || l>Math.min(o,c) || v<0) throw Error('Invalid daily bar at '+t)
    if (i && t-rows[i-1][0]!==DAY) throw Error('Gap before '+stamp(t))
  })
  return rows
}
export async function extend(symbol, rows, start, end=midnight()) {
  if (!Object.hasOwn(coins,symbol)) throw Error('Unsupported symbol')
  const result = rows.slice()
  for (let from = start; from<end; ) {
    const until = Math.min(end, from + 290*DAY)
    const params = new URLSearchParams({granularity:'86400',start:from,end:until})
    const url = 'https://api.exchange.coinbase.com/products/'+symbol+'-USD/candles?'+params
    let bars
    for (let attempt=0; attempt<3; attempt++) {
      try {
        const res = await fetch(url,{signal:AbortSignal.timeout(9000),credentials:'omit'})
        if (!res.ok) throw Error('Coinbase HTTP '+res.status)
        bars = await res.json()
        if (!Array.isArray(bars) || !bars.length) throw Error('Missing daily prices')
        break
      } catch (err) {
        if (attempt===2) throw err
        await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)))
      }
    }
    const page = new Map(bars.map(([t,l,h,o,c,v])=>[t,[t,o,h,l,c,v]]))
    for (let t=from;t<until;t+=DAY) {
      if (!page.has(t)) throw Error(symbol+' missing '+stamp(t))
      result.push(page.get(t))
    }
    from=until
  }
  return verify(result)
}

export async function history(symbol, options={}) {
  if (!Object.hasOwn(coins,symbol)) throw Error('Unsupported symbol')
  const url = new URL('./prices/'+symbol+'.json',import.meta.url)
  const rows = verify(url.protocol==='file:' ?
    JSON.parse(await (await import('node:fs/promises')).readFile(url,'utf8')) :
    await (await fetch(url)).json())
  const cutoff=midnight()
  if (rows.at(-1)[0]>=cutoff) throw Error('Data ahead of system clock')
  if (!options.offline && rows.at(-1)[0]+DAY<cutoff) {
    try { return await extend(symbol,rows,rows.at(-1)[0]+DAY,cutoff) }
    catch (error) { if(options.strict) throw error }
  }
  return rows
}
