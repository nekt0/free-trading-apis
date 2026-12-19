import {writeFile} from 'node:fs/promises'
import {coins, history, stamp} from '../lab/history.mjs'
import {outlook, horizons} from '../lab/model.mjs'
import {bots, backtest, defaults} from '../lab/strategies.mjs'

const data = new Map()
for (const symbol of Object.keys(coins)) data.set(symbol,await history(symbol,{offline:true}))
const cutoffs = new Set([...data.values()].map(rows=>stamp(rows.at(-1)[0])))
if (cutoffs.size!==1) throw Error('Bundle the same last UTC day for all markets before comparing.')
const usd = n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'})
const pct = n=>n==null?'—':(100*n).toFixed(2)+'%'
const error = n=>n==null?'—':(100*n).toFixed(2)
const ratio = (n,d)=>d?`${n}/${d} (${pct(n/d)})`:'—'
const reports = bots.map(bot=>[bot,...['scale','classic'].map(exitMode=>backtest(data.get(bot.symbol),bot.id,{exitMode}))])
const {from,to} = reports[0][1]
const output = [
  '# OpenTape research results','',
  `Rebuild with \`node research/report.mjs\` from the repository root. This run uses only the [bundled daily candles](../lab/prices) through **${to} UTC**. The app can fetch newer days.`,'',
  '## Comparing exits','',
  `Each strategy runs separately from ${from} to ${to} with ${usd(defaults.capital)}, a 50% allocation and ${defaults.fee} bps of fees plus ${defaults.slippage} bps of slippage per side. The same entry and final exit signals apply to both runs. A partial sale counts toward the same position. A win requires positive total P&L after costs.`,'',
  '| Strategy | Pair | Partial wins | Full wins | Partial P&L | Full P&L | Partial drawdown | Full drawdown |',
  '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |'
]
let count=0,scaled=0,full=0
for (const [bot,a,b] of reports) {
  if(a.trades.length!==b.trades.length || a.trades.some((t,i)=>t.entry!==b.trades[i].entry||t.exit!==b.trades[i].exit)) throw Error('Signal dates differ')
  count+=a.trades.length
  scaled+=a.win
  full+=b.win
  output.push(`| ${bot.name} | ${bot.symbol}/USD | ${ratio(a.win,a.trades.length)} | ${ratio(b.win,b.trades.length)} | ${usd(a.profit)} | ${usd(b.profit)} | ${pct(a.drawdown)} | ${pct(b.drawdown)} |`)
}
output.push('',`Across all six runs, partial exits produced **${ratio(scaled,count)}** profitable positions and full exits produced **${ratio(full,count)}**. This pools trade counts across separate accounts. The partial rule was chosen after inspecting this history. Its results are in-sample.`,'',
  'A partial exit sells 75% once if the daily high exceeds 105% of the entry fill. The model applies sell costs to that target. A full exit holds all units to the signal, close-based stop or end of the window. Drawdown measures the largest fall from peak daily equity. [Execution rules](../lab/strategies.mjs)','',
  '## Forecast checks','',
  'Each forecast uses completed outcomes available at its origin. Evaluation windows do not overlap within a market and horizon. Assets can move together. Fewer independent observations make the annual results particularly uncertain. A dash means there were no eligible checks.','',
  'Errors are mean absolute errors of returns in percentage points. Prior applies the previous volatility-adjusted median formula to every market, including newly added pairs and the new 90-day window. Flat assumes an unchanged price. Coverage counts closes inside the selected band. [Model source](../lab/model.mjs)','',
  'Current uses the same point estimate as Prior through 30 days. The 90-day and annual targets use separate formulas. BTC has additional price history from December 2015 for its annual cycle calculation. Both estimators use the same test dates. The data include periods examined during model development. [Market data sources](../README.md#supported-markets)','',
  '| Days | Market | Tests | Prior error | Current error | Flat error | Inside 50% | Inside 80% |',
  '| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |')
for (const days of horizons) {
  const totals={windows:0,prior:0,mae:0,flat:0,inside:0,wide:0}
  function format(label,v) {
    output.push(`| ${days} | ${label} | ${v.windows} | ${error(v.prior)} | ${error(v.mae)} | ${error(v.flat)} | ${ratio(v.inside,v.windows)} | ${ratio(v.wide,v.windows)} |`)
  }
  for (const [symbol,rows] of data) {
    const v=outlook(rows,days,50,{symbol}).validation
    const wide=outlook(rows,days,80,{symbol}).validation
    format(symbol,{...v,wide:wide.inside})
    for (const field of ['prior','mae','flat']) totals[field]+=(v[field]??0)*v.windows
    totals.windows+=v.windows
    totals.inside+=v.inside
    totals.wide+=wide.inside
  }
  for (const field of ['prior','mae','flat']) totals[field]=totals.windows?totals[field]/totals.windows:null
  format('**Pooled**',totals)
}
await writeFile(new URL('./RESULTS.md',import.meta.url),output.join('\n')+'\n')
