import {tokens} from './tokens.mjs'
import {verify,midnight,DAY} from '../lab/history.mjs'

export const batchURL='https://api.dexscreener.com/tokens/v1/solana/'+tokens.map(t=>t.mint).join(',')
export const networkURL='https://api.llama.fi/overview/dexs/Solana?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true'
export const candlesURL=s=>'https://api.exchange.coinbase.com/products/'+s+'-USD/candles?granularity=86400'
const safe=s=>typeof s==='string'&&/^[a-zA-Z0-9._-]{1,48}$/.test(s)
const positive=x=>Number.isFinite(+x)&&+x>0

// One pool per mint, even when the upstream batch returns multiple venues.
export function leaderboard(pairs){
 if(!Array.isArray(pairs))throw Error('Invalid DEX response')
 const board=[]
 for(const token of tokens){
  const p=pairs.filter(p=>p?.chainId==='solana'&&p.baseToken?.address===token.mint&&
    safe(p.pairAddress)&&safe(p.dexId)&&safe(p.quoteToken?.symbol)&&
    positive(p.priceUsd)&&positive(p.liquidity?.usd)&&Number.isFinite(p.volume?.h24)&&p.volume.h24>=0)
   .sort((a,b)=>b.volume.h24-a.volume.h24)[0]
  if(!p)continue
  board.push({...token,price:+p.priceUsd,volume:p.volume.h24,change:Number.isFinite(p.priceChange?.h24)?p.priceChange.h24:null,
   liquidity:+p.liquidity.usd,pair:p.pairAddress,exchange:p.dexId,quote:p.quoteToken.symbol,
   buys:p.txns?.h24?.buys,sells:p.txns?.h24?.sells})
 }
 return board.sort((a,b)=>b.volume-a.volume)
}

export function mergeDays(base,fresh,cutoff=midnight()){
 const rows=new Map(verify(base).filter(r=>r[0]<cutoff).map(r=>[r[0],r]))
 for(const [t,l,h,o,c,v] of fresh){
   if(t<cutoff)rows.set(t,[t,o,h,l,c,v])
 }
 return verify([...rows.values()].sort((a,b)=>a[0]-b[0]))
}
export async function getJSON(url){
 const response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(5400)})
 if(!response.ok)throw Error('Market data unavailable')
 return response.json()
}
export const isCurrent=rows=>rows.at(-1)[0]+DAY===midnight()
