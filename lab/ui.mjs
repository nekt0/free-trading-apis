import {history,coins,DAY,midnight,stamp} from './history.mjs'
import {outlook,horizons} from './model.mjs'
import {backtest,bots,byId,defaults,settings,slippage} from './strategies.mjs'
import {promptFor} from './prompts.mjs'
import {projection,equityGraph,pct,usd,money,direction} from './charts.mjs'

const labels=['1D','1W','1M','1Y'], logo=window.TAPE.logo
const cache=new Map()
let observer
async function load(symbol){
  const key=symbol+midnight()
  if(!cache.has(key))cache.set(key,history(symbol).catch(error=>{cache.delete(key);throw error}))
  const bars=await cache.get(key)
  if(bars.at(-1)[0]+DAY<midnight())cache.delete(key)
  return bars
}
const colored=(v,format=pct)=>`<span class="${direction(v)}">${format(v)}</span>`
const stat=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`
const seg=(href,text,selected)=>`<a href="${href}" ${selected?'aria-current="true"':''}>${text}</a>`
const stale=day=>day<stamp(midnight()-DAY)?`<div class="stale" role="status">Last available data through ${day} UTC. <button data-retry>Refresh</button></div>`:''
const source='https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles'
const connect=icon=>`<button data-connect class="secondary">${icon('terminal')}Connect MCP</button>`
const head=(title,description,actions)=>`<div class="lab-head"><div><h1>${title}</h1><p>${description}</p></div>${actions}</div>`
const link=(bot='',config={},symbol='')=>{
  const args=new URLSearchParams()
  if(symbol)args.set('symbol',symbol)
  for(const k of Object.keys(defaults))if(config[k]!=null&&config[k]!==defaults[k])args.set(k,config[k])
  return '#bots'+(bot?'/'+bot:'')+(args.size?'?'+args:'')
}
function reportView(symbol,h,o,icon){
  const name=coins[symbol],{low,mid,high}=o.path.at(-1), v=o.validation
  const trend=mid/o.price-1
  const asset=s=>seg('#outlook/'+s+'/'+h,logo(s)+s,symbol===s)
  const period=(n,i)=>seg('#outlook/'+symbol+'/'+n,labels[i],h===n)
  const limits=h===365?'Annual windows overlap heavily. A few market cycles can dominate this estimate.':'Some matches share trading days, so their outcomes can move together.'
  const verdict=v.windows<5?'Too few independent periods to compare errors.':v.mae>v.flat?'The unchanged-price baseline had a smaller error.':'The model matched or improved on the unchanged-price baseline.'
  return `
    ${head('AI Outlook','Explore what followed similar market conditions for four USD pairs.',`<div class="switch coins">${Object.keys(coins).map(asset).join('')}</div>`)}
    ${stale(o.asOf)}
    <div class="forecast">
      <section class="panel graph-panel">
        <div class="spread">
          <div class="asset">${logo(symbol)}<div>${name}<small>${symbol} / USD</small></div></div>
          <div class="switch">${horizons.map(period).join('')}</div>
        </div>
        <div class="big-value">${money(o.price)} <small>Daily close · ${o.asOf} UTC</small></div>
        <div id="projection" tabindex="0" aria-label="Price chart. Use left and right arrows to inspect dates."></div>
        <div class="legend"><span>Close</span><span>Median</span><span>P10–P90</span></div>
      </section>
      <section class="panel forecast-info">
        <div class="lab-tag">${icon('orbit')} ${h}-day outlook</div>
        <div class="muted">Median close · ${o.target}</div>
        <div class="big-value">${money(mid)} ${colored(trend)}</div>
        <dl class="limits">${stat('Lower · P10',money(low))}${stat('Upper · P90',money(high))}</dl>
        <p>${o.up} of ${o.count} similar periods ended higher. ${name} moved ${pct(o.week)} over the past week and ${pct(o.month)} over 30 days.</p>
        <div class="upbar"><div style="width:${100*o.up/o.count}%"></div></div>
        <div class="spread ratios"><span>${o.up} higher</span><span>${o.count-o.up} flat or lower</span></div>
        <a class="secondary" href="${link('',{},symbol)}">${icon('bot')} Explore ${symbol} bot prompts →</a>
      </section>
    </div>
    <section class="panel validation">
      <div><h2>Model check</h2><p>${verdict} ${limits}</p></div>
      <dl>${stat('Test windows',v.windows)}${stat('Model error',v.windows?pct(v.mae,false):'—')}${stat('Flat price error',v.windows?pct(v.flat,false):'—')}</dl>
    </section>
    <details class="panel methodology">
      <summary>How the model works</summary>
      <p>OpenTape fits a k-nearest neighbors model to ${o.rows.toLocaleString('en-US')} closed daily candles from <a target="_blank" rel="noopener" href="${source}">Coinbase Exchange ↗</a>, starting ${o.from}. It compares volatility-scaled 1, 7, 30 and 90-day returns, 30-day volatility and distance from the 60-day closing high.</p>
      <p>Each match must have a complete ${h}-day outcome. The chart applies past returns to the latest close. At each step the middle line shows the median and the band contains the middle 80% of matched outcomes. Actual prices can fall outside it. Counts describe historical matches, not calibrated odds.</p>
      <p>Each walk-forward test only uses data available at its starting close. We compare mean absolute return error in percentage points with assuming no change, over up to 24 non-overlapping windows. A dash means there was too little history to score the model.</p>
      <h3>Closest starting dates and subsequent ${h}-day returns</h3>
      <div class="matches">${o.nearest.map(n=>`<span>${n.date} ${colored(n.change)}</span>`).join('')}</div>
    </details>`
}
const motifs=[
 'M3 19 9 9l4 6 8-12M3 12l5-8m7 16 6-9',
 'M2 17h20M4 12a8 8 0 0 1 16 0M7 21h10M9 12a3 3 0 0 1 6 0',
 'M2 7q5-7 10 0t10 0M2 12q5-7 10 0t10 0M2 17q5-7 10 0t10 0',
 'M19 12a7 7 0 1 1-7-7m3-2a9 9 0 1 1-12 9m6 0a3 3 0 1 0 3-3',
 'M2 12h4l3-9 5 18 3-9h5M2 17h3m14-10h3',
 'M3 20 13 4h8L11 20Zm6 0L19 4M3 10l4-6'
]
function botTitle(bot,symbol){
  return `<div class="bot-title"><div class="motif" style="--accent:${bot.color}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${motifs[bots.indexOf(bot)]}"/></svg></div>
  <div><h2>${bot.name}</h2><span>${bot.type}</span></div><div class="coin">${logo(symbol)}${symbol}</div></div>`
}
const metrics=r=>`<dl class="stats">${stat('Trades',r.trades.length)}${stat('Win rate',r.trades.length?pct(r.win/r.trades.length,false):'—')}${stat('Max drawdown',pct(-r.drawdown))}</dl>`
const total=r=>`<div class="pnl"><small>Backtest P&amp;L</small><div>${colored(r.profit,usd)} ${colored(r.net)}</div></div>`
const copy=(bot,icon)=>`<button class="primary" data-prompt="${bot.id}">${icon('copy')}Copy prompt</button>`
function card(bot,symbol,r,icon,filter){
  const url=link(bot.id,r,filter)
  return `<article class="panel strategy">
    <a href="${url}">${botTitle(bot,symbol)}
    <p>${bot.summary}</p>
    ${total(r)}
    ${equityGraph(r)}
    ${metrics(r)}</a>
    <div class="buttons"><a href="${url}" class="secondary">View strategy</a>${copy(bot,icon)}</div>
  </article>`
}
function controls(config,filter,bot){
  const options=(values,current)=>values.map(([v,t])=>`<option value="${v}" ${v===current?'selected':''}>${t}</option>`).join('')
  return `<form id="tuning">
    <label>Market<select name="symbol">${options([['',bot?'Default · '+bot.symbol:'Bot defaults'],...Object.keys(coins).map(k=>[k,k+' / USD'])],filter)}</select></label>
    <label>Period<select name="days">${options([[365,'1 year'],[730,'2 years'],[1095,'3 years']],config.days)}</select></label>
    <label>Capital ($)<input type="number" min="100" max="1000000" required name="capital" step="1" value="${config.capital}"></label>
    <label>Fee (bps)<input type="number" min="0" max="200" required name="fee" step="1" value="${config.fee}"></label>
    <button type="submit" class="secondary">Run backtest</button>
  </form>`
}
function botView(bot,symbol,r,icon){
  const a=r.attribution
  const sub=`<div class="panel strategy deep">${botTitle(bot,symbol)}
    ${total(r)}${equityGraph(r)}
    ${metrics(r)}
    <dl class="stats">${stat('Buy & hold',colored(r.hold))}${stat('Total costs',money(r.costs,2))}${stat('Days invested',r.exposed)}</dl>
    ${a?`<div class="contribution"><div class="spread">Best trade · ${a.exit} ${colored(a.best,usd)}</div>
    <div class="spread">Other ${r.trades.length-1} trades ${colored(a.other,usd)}</div></div>`:''}
    <h3>Signal rules</h3><p>${bot.rules}</p>
    <p>Exit on a close 8% below entry or worse. The next open can gap through the threshold.</p>
    <div class="buttons"><button class="secondary" data-csv>${icon('download')}Trades CSV</button>
    <a class="secondary" href="#outlook/${symbol}/7">${icon('orbit')}AI Outlook</a></div>
  </div>`
  return `<div class="build-layout">${sub}
    <section class="panel instructions"><div class="spread"><h2>Build prompt</h2>${copy(bot,icon)}</div>
      <p>Connect OpenTape MCP, then paste this into your coding agent.</p>
      <pre id="longPrompt" tabindex="0"></pre>
      <div class="buttons">${connect(icon)}<button class="secondary" data-file>${icon('download')}Save .md</button></div>
    </section></div>`
}

function save(name,content,type){
  const el=document.createElement('a')
  el.href=URL.createObjectURL(new Blob([content],{type}))
  el.download=name
  el.click()
  setTimeout(()=>URL.revokeObjectURL(el.href),5000)
}
function setupConnect(message){
  document.getElementById('agent').click()
  document.getElementById('prompt').textContent=message
}
export async function mount({root,mode,hash,icon,toast,active}){
  observer?.disconnect()
  root.onclick=null
  const [path,query]=hash.split('?')
  const [,key,days]=path.split('/')
  let example
  if(mode==='outlook'){
    const symbol=Object.hasOwn(coins,key)?key:'BTC', h=horizons.includes(+days)?+days:7
    const rows=await load(symbol)
    if(!active())return
    const o=outlook(rows,h)
    root.innerHTML=reportView(symbol,h,o,icon)
    const graph=root.querySelector('#projection')
    observer=new ResizeObserver(()=>{if(active())projection(graph,rows,o)})
    observer.observe(graph)
    example='Use market_outlook for '+symbol+' with horizon '+h+'. Compare the median with the baseline and report both errors.'
  }else{
    const bot=byId(key),args=new URLSearchParams(query)
    const filter=Object.hasOwn(coins,args.get('symbol'))?args.get('symbol'):''
    const config=settings(Object.fromEntries(Object.keys(defaults).filter(k=>args.has(k)).map(k=>[k,Number(args.get(k))])))
    const market=b=>filter||b.symbol
    const list=bot?[bot]:bots
    const names=[...new Set(list.map(market))]
    const histories=await Promise.all(names.map(load))
    if(!active())return
    const end=Math.min(...histories.map(rows=>rows.at(-1)[0]))
    const inputs=new Map(names.map((s,i)=>[s,histories[i].filter(r=>r[0]<=end)]))
    const reports=list.map(b=>backtest(inputs.get(market(b)),b.id,config))
    const r=reports[0]
    const main=bot?`<a class="back" href="${link('',config,filter)}">← All bot prompts</a>`:
      head('Bot Prompts','Choose a strategy, connect MCP and paste the prompt into your coding agent.',connect(icon))
    const note=`<div class="run-note">Coinbase spot · ${r.from} to ${r.to} UTC · 50% allocation · ${config.fee} bps fee + ${slippage} bps slippage per side</div>`
    root.innerHTML=main+controls(config,filter,bot)+stale(r.to)+note+
      (bot?botView(bot,market(bot),r,icon):`<div class="cards">${list.map((b,i)=>card(b,market(b),reports[i],icon,filter)).join('')}</div>`)+
      `<details class="panel methodology"><summary>Backtest method and sources</summary>
      <p>Each strategy starts with ${money(config.capital,0)} and holds at most one long spot position. Decisions use completed <a href="${source}" target="_blank" rel="noopener">Coinbase daily candles ↗</a>. Fills use the following open. An 8% close-based stop applies to every strategy. Positions still open at the end are sold at the last close for this comparison.</p>
      <p>The line tracks end-of-day equity. Drawdown measures the largest decline from a prior peak. Costs include fees and adverse slippage on each fill. Buy and hold uses the entire starting balance. A basis point is 0.01%. These are historical calculations, not account earnings.</p>
      <p>Further reading on <a href="https://link.springer.com/article/10.1007/s10479-019-03357-1" target="_blank" rel="noopener">technical rules in crypto ↗</a> and <a href="https://www.sciencedirect.com/science/article/abs/pii/S1544612319303770" target="_blank" rel="noopener">range breakouts ↗</a>. Inspect the <a href="https://github.com/nekt0/free-trading-apis/blob/main/lab/strategies.mjs" target="_blank" rel="noopener">exact OpenTape formulas ↗</a>.</p></details>`
    const build=b=>promptFor(b.id,market(b),config)
    if(bot)root.querySelector('#longPrompt').textContent=build(bot)
    const form=root.querySelector('#tuning')
    form.onsubmit=e=>{
      e.preventDefault()
      const params=Object.fromEntries(new FormData(form))
      const next=link(bot?.id,settings({capital:+params.capital,days:+params.days,fee:+params.fee}),params.symbol)
      if(location.hash===next)toast('Backtest is up to date')
      else location.hash=next
    }
    form.onchange=e=>{if(e.target.tagName==='SELECT')form.requestSubmit()}
    example='Run bot_backtest with '+JSON.stringify({id:r.id,symbol:market(list[0]),...config})+'. Compare net return, drawdown and buy-and-hold over the same dates.'
    root.onclick=async e=>{
      const el=e.target.closest('button')
      if(!el)return
      const d=el.dataset
      if(d.prompt){
        const b=byId(d.prompt),text=build(b)
        try{
          await navigator.clipboard.writeText(text)
          el.textContent='✓ Copied'
          setTimeout(()=>el.innerHTML=icon('copy')+'Copy prompt',1600)
        }catch{
          if(!bot)location.hash=link(b.id,config,filter)
          else window.getSelection().selectAllChildren(root.querySelector('#longPrompt'))
          toast('Select the prompt and copy it manually.')
        }
      }
      if('file' in d)save(bot.id+'-'+market(bot)+'.md',build(bot),'text/markdown')
      if('csv' in d){
        const fields=['entry','exit','units','priceIn','priceOut','profit','reason']
        save(bot.id+'-'+market(bot)+'.csv',[fields.join(','),...r.trades.map(t=>fields.map(f=>t[f]).join(','))].join('\n'),'text/csv')
      }
    }
  }
  const botAction=root.onclick
  root.onclick=e=>{
    if(e.target.closest('[data-connect]'))setupConnect(example)
    else if(e.target.closest('[data-retry]'))location.reload()
    else botAction?.(e)
  }
}
