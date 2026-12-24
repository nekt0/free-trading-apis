import {leaderboard,mergeDays,getJSON,isCurrent,batchURL,candlesURL,networkURL} from './markets.mjs'
import {outlook} from '../lab/model.mjs'
import {tokens} from './tokens.mjs'
import {stamp,DAY} from '../lab/history.mjs'
const money=n=>Number.isFinite(n)?'$'+n.toLocaleString('en-US',{maximumSignificantDigits:5}):'—'
const compact=n=>Number.isFinite(n)?'$'+n.toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2}):'—'
const pct=n=>Number.isFinite(n)?(n>0?'+':'')+n.toFixed(2)+'%':'—'
const tone=n=>n>0?'up':n<0?'down':''
const logo=s=>`<img class="sol-icon" src="assets/solana/${s}.webp" alt="" width="30" height="30">`
const date=s=>new Date(s).toISOString().slice(0,16).replace('T',' ')+' UTC'
const resource=p=>new URL(p,import.meta.url)
const cache=new Map()
let feed,loaded=0,sort='volume'
const local=()=>getJSON(resource('./snapshot.json'))
async function quotes(){
 let q
 try{q=await getJSON('/api/solana');if(leaderboard(q.pairs).length!==tokens.length)throw Error()}
 catch{
  const pairs=await getJSON(batchURL)
  if(leaderboard(pairs).length!==tokens.length)throw Error()
  q={pairs,at:new Date().toISOString()}
 }
 feed=q;loaded=Date.now()
 return q
}
function graph(rows,model){
 const hist=rows.slice(-46).map(r=>r[4]),path=model.path
 const min=Math.min(...hist,...path.map(x=>x.low)),max=Math.max(...hist,...path.map(x=>x.high))
 const y=v=>171-145*(v-min)/(max-min||1)
 const past=hist.map((v,i)=>[i*360/(hist.length-1)+6,y(v)])
 const future=k=>path.map(r=>[366+187*r.day/model.horizon,y(r[k])])
 const end=path.at(-1),col=end.mid>=model.price?'#6eebbc':'#ff9a95'
 const toLine=pts=>pts.map(a=>a.join(',')).join(' ')
 return `<svg viewBox="0 0 560 203" role="img" aria-label="45 days of closing prices and a ${model.horizon}-day projection to ${money(end.mid)}" class="sol-chart">
 <defs><linearGradient id="sol-fill" x2="0" y2="1"><stop stop-color="#8d9bff" stop-opacity=".25"/><stop offset="1" stop-color="#8d9bff" stop-opacity="0"/></linearGradient></defs>
 ${[30,75,120,165].map(h=>`<path d="M6 ${h}H554" stroke="#28344b" stroke-dasharray="4 5"/>`).join('')}
 <polygon points="6,180 ${toLine(past)} 366,180" fill="url(#sol-fill)"/>
 <polygon points="${toLine([...future('high'),...future('low').reverse()])}" fill="${col}" opacity=".17"/>
 <polyline points="${toLine(past)}" stroke="#b6b7ff" fill="none" stroke-width="2.5" stroke-linejoin="round"/>
 <path d="M366 10V179" stroke="#8190aa" stroke-dasharray="3 5"/>
 <polyline points="${toLine(future('mid'))}" stroke="${col}" fill="none" stroke-width="2.6" stroke-dasharray="5 4"/>
 <circle cx="366" cy="${y(model.price)}" r="4" fill="#dce5ff"/><circle cx="553" cy="${y(end.mid)}" r="5" fill="${col}"/>
 <g fill="#a5b3ce" font-size="13" font-family="monospace"><text x="6" y="199">45D HISTORY</text><text x="366" y="199" text-anchor="middle">${model.asOf.slice(5)}</text><text x="554" y="199" text-anchor="end">+${model.horizon}D</text></g></svg>`
}
function stats(label,value){return `<div><small>${label}</small><strong>${value}</strong></div>`}
function forecast(rows,s,h){
 const model=outlook(rows,h,50,{symbol:s})
 const last=model.path.at(-1),change=(last.mid/model.price-1)*100,v=model.validation
 return `<div class="sol-target"><div><small>AI target · ${model.target} close</small><strong>${money(last.mid)}</strong></div><b class="${tone(change)}">${pct(change)}</b></div>
 ${graph(rows,model)}
 <div class="sol-nums">${stats('Lower · P25',money(last.low))}${stats('Daily close',money(model.price))}${stats('Upper · P75',money(last.high))}</div>
 <p class="sol-asof ${isCurrent(rows)?'':'old'}">${isCurrent(rows)?'Forecast as of':'Historical forecast'} · ${stamp(rows.at(-1)[0]+DAY)} 00:00 UTC<br><a href="${candlesURL(s)}" target="_blank" rel="noopener">Coinbase ${s}/USD ↗</a> · ${model.rows} closed days · ${model.count} matches</p>
 <details><summary>How accurate was it?</summary><p>Across ${v.windows} past ${h}-day windows, the mean absolute return error was ${(100*v.mae).toFixed(2)} percentage points. A flat price had ${(100*v.flat).toFixed(2)} points of error. ${v.inside} of ${v.windows} closes fell inside the middle band.</p><p>The model matches momentum, volatility and drawdown to similar periods. The dotted line shows the adjusted median path. The band shows the middle half of modeled outcomes. A token can move outside it.</p></details>`
}
function learn(){
 const api=window.TAPE.endpoints.filter(e=>e.id.startsWith('sol-')||e.id==='solana')
 return `<section class="sol-learn"><div class="sol-title"><h2>Solana trading APIs</h2><a href="#provider/dexscreener">Open API playground ↗</a></div>
 <p>Inspect real pool quotes, compare liquidity and look up network activity. Public reads need no wallet or API key.</p>
 <div class="sol-links">${api.map(e=>`<a href="#${e.id==='solana'?'solana-tvl':e.id}"><small>${e.provider} · GET</small><b>${e.name} ↗</b></a>`).join('')}<a href="#outlook/SOL/7"><small>Native asset · USD</small><b>SOL price outlook ↗</b></a></div>
 <div class="sol-notes"><div><h3>Start with the mint</h3><p>Multiple tokens can share a ticker. Match the Solana mint in the explorer before comparing pools. SOL pays network fees. Wrapped SOL is a token used in many pools.</p></div>
 <div><h3>Volume vs liquidity</h3><p>Volume measures trading over 24 hours. Liquidity is the value currently in the pool. A thin pool can have large price impact even after a busy day.</p></div>
 <div><h3>Read a forecast</h3><p>Targets use the latest completed UTC candle, not a changing pool quote. The chart gives the future its own scale. Compare the model’s past error with a flat price.</p></div></div></section>`
}

export async function mount({root,hash,active,toast}){
 const [,raw,days]=hash.split('/')
 const h=[1,7,30].includes(+days)?+days:7
 const initial=feed||await local()
 if(!active())return
 const requested=tokens.find(t=>t.symbol===raw?.toUpperCase())
 const s=requested?.symbol||leaderboard(initial.pairs)[0].symbol
 const link=(symbol,d=h)=>'#solana/'+symbol+'/'+d
 root.innerHTML=`<div class="sol-page">
 <div class="sol-hero"><div><h1>Solana <span>Memecoins</span></h1><p>11 tracked tokens · DEX volume, liquidity and AI forecasts</p></div>
 <div class="sol-actions"><select id="sol-token" aria-label="Choose a Solana token">${tokens.map(t=>`<option ${t.symbol===s?"selected":""}>${t.symbol}</option>`).join("")}</select><button class="secondary" id="sol-refresh">↻ &nbsp; Refresh</button></div></div>
 <div id="sol-meta"></div>
 <div class="sol-layout">
 <section class="sol-panel sol-board"><div class="sol-title"><h2>Pool rankings</h2><select id="sol-sort" aria-label="Rank Solana pools by"><option value="volume">24h volume</option><option value="liquidity">Liquidity</option><option value="change">24h change</option></select></div>
 <div class="sol-row sol-columns"><span>Token</span><span>Price</span><span>24h</span><span id="sol-measure">Volume</span></div>
 <div id="sol-rows"></div><p class="sol-asof">One pool per token · Ranked within this watchlist. <a href="${batchURL}" target="_blank" rel="noopener">DEX Screener ↗</a></p></section>
 <section class="sol-panel sol-focus" id="sol-focus">
 <div class="sol-title"><h2>${logo(s)} ${s}</h2><div class="sol-switch">${[1,7,30].map(d=>`<a href="${link(s,d)}" ${h===d?'aria-current="true"':''}>${d}D</a>`).join('')}</div></div>
 <div id="sol-forecast" aria-live="polite">Reading daily candles…</div>
 <div id="sol-pool"></div></section></div>${learn()}</div>`
 const el=id=>root.querySelector('#sol-'+id)
 el('token').onchange=event=>{location.hash=link(event.target.value)}
 const sorter=el('sort')
 let current=initial
 function show(q){
  if(!active())return
  current=q
  const board=leaderboard(q.pairs),chosen=board.find(t=>t.symbol===s)
  const label=q===feed?'Pool data':'Saved snapshot'
  el('meta').innerHTML=`<span>${label} · ${date(q.at)}</span><a href="${networkURL}" target="_blank" rel="noopener">Solana DEX volume · 24h &nbsp; ${compact(q.total24h)} ↗</a>`
  sorter.value=sort
  el('measure').textContent=sort==='liquidity'?'Liquidity':'Volume'
  el('rows').innerHTML=board.sort((a,b)=>(b[sort]??-Infinity)-(a[sort]??-Infinity)).map((t,i)=>`<a class="sol-row" href="${link(t.symbol)}" ${s===t.symbol?'aria-current="true"':''}><span class="sol-symbol"><small>${i+1}</small>${logo(t.symbol)}<b>${t.symbol}</b></span><span>${money(t.price)}</span><span class="${tone(t.change)}">${pct(t.change)}</span><span>${compact(sort==='liquidity'?t.liquidity:t.volume)}</span></a>`).join('')
  if(!chosen)return
  const t=chosen
  el('pool').innerHTML=`<div class="sol-title"><h3>${t.name} · ${t.quote} pool</h3><a target="_blank" rel="noopener" href="https://dexscreener.com/solana/${t.pair}">${t.exchange} ↗</a></div>
  <div class="sol-nums">${stats('Liquidity',compact(t.liquidity))}${stats('24h buys',Number.isInteger(t.buys)?t.buys.toLocaleString('en-US'):'—')}${stats('24h sells',Number.isInteger(t.sells)?t.sells.toLocaleString('en-US'):'—')}</div>
  <div class="sol-mint"><a href="https://explorer.solana.com/address/${t.mint}" target="_blank" rel="noopener" title="${t.mint}">Mint · ${t.mint.slice(0,6)}…${t.mint.slice(-5)} ↗</a><button id="sol-copy">Copy mint</button></div>`
  el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(t.mint);toast('Mint copied')}catch{window.prompt('Solana mint',t.mint)}}
 }
 show(initial)
 sorter.onchange=()=>{sort=sorter.value;show(current)}
 const ref=el('refresh')
 async function refresh(){
  ref.disabled=true;ref.textContent='Refreshing…'
  try{show(await quotes())}catch{if(active())el('meta').firstElementChild.textContent='Refresh failed · Showing '+date(current.at)}
  finally{ref.disabled=false;ref.textContent='↻  Refresh'}
 }
 if(Date.now()-loaded>120000)refresh()
 if(requested&&matchMedia('(max-width: 850px)').matches)el('focus').scrollIntoView({block:'start'})
 async function project(force=false){
  let rows=cache.get(s)||await getJSON(resource('./prices/'+s+'.json'))
  if(!active())return
  if(rows.at(-1)[0]>=Math.floor(Date.now()/86400000)*DAY)rows=mergeDays(rows,[])
  el('forecast').innerHTML=forecast(rows,s,h)
  if(!isCurrent(rows)||force){
   try{
    const candles=await getJSON('/api/solana?symbol='+s).catch(()=>getJSON(candlesURL(s)))
    const merged=mergeDays(rows,candles)
    if(merged.length>=rows.length)rows=merged
    if(active())el('forecast').innerHTML=forecast(rows,s,h)
   }catch{/* The date above remains the date of the last complete candle. */}
  }
  cache.set(s,rows)
 }
 ref.onclick=()=>{refresh();project(true)}
 await project()
}
