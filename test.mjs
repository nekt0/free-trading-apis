import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import vm from 'node:vm'
import {prediction,releaseDay,nextRelease,launch} from './lab/releases.mjs'
import {coins,verify,stamp,DAY,extend,venue,availableDays} from './lab/history.mjs'
import {outlook,horizons} from './lab/model.mjs'
import {bots,features,backtest} from './lab/strategies.mjs'
import {promptFor} from './lab/prompts.mjs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const catalog=JSON.parse(read('catalog.json'))
test('catalog and web bundle agree',()=>{
  const context={window:{}}
  vm.runInNewContext(read('data.js'),context)
  assert.equal(JSON.stringify(context.window.TAPE.endpoints),JSON.stringify(catalog))
  assert.equal(new Set(catalog.map(e=>e.id)).size,44)
  assert.equal(new Set(catalog.map(e=>e.provider)).size,13)
  for(const e of catalog){
    const u=new URL(e.url)
    assert.equal(u.protocol,'https:')
    assert(!u.username&&!u.password)
    assert(e.field&&e.guide&&e.docs)
  }
})
test('USDC reserves preserve zero rates and reject missing observations and wrong networks',async t=>{
  const {get}=await import('./tape.mjs')
  const snapshot={resource:'aave.reserve',state:'available',observedAt:1700000000000,
    data:{slug:'base',symbol:'USDC',apy:0,variableBorrowApr:4.25}}
  t.mock.method(globalThis,'fetch',async()=>Response.json(snapshot))
  const result=await get('aave-usdc-base')
  assert.equal(result.field,'data.apy')
  assert.equal(result.data.data.apy,0)
  assert.equal(result.data.data.variableBorrowApr,4.25)
  await assert.rejects(get('aave-usdc-ethereum'),/mismatched/)
  snapshot.data.slug='ethereum'
  assert.equal((await get('aave-usdc-ethereum')).data.data.slug,'ethereum')
  snapshot.observedAt=null
  await assert.rejects(get('aave-usdc-ethereum'),/Unavailable/)
})
test('MCP handshake, search and unknown input handling',()=>{
  const input=[
    {id:1,method:'initialize',params:{protocolVersion:'2025-06-18'}},
    {method:'notifications/initialized'},
    {id:2,method:'tools/list'},
    {id:3,method:'tools/call',params:{name:'market_list',arguments:{query:'Kraken'}}},
    {id:4,method:'tools/call',params:{name:'market_get',arguments:{id:'https://example.org/'}}}
  ].map(m=>JSON.stringify({jsonrpc:'2.0',...m})).join('\n')+'\n'
  const child=spawnSync(process.execPath,[fileURLToPath(new URL('./tape.mjs',import.meta.url)),'mcp'],{input,encoding:'utf8',timeout:5000})
  assert.equal(child.status,0)
  const results=child.stdout.trim().split('\n').map(JSON.parse)
  assert.equal(results.length,4)
  assert.equal(results[0].result.serverInfo.name,'opentape')
  assert.deepEqual(results[1].result.tools.map(t=>t.name).sort(),['bot_backtest','bot_prompt','market_get','market_list','market_outlook'])
  assert.equal(JSON.parse(results[2].result.content[0].text).length,6)
  assert.equal(results[3].result.isError,true)
})
test('every endpoint has a working README target',()=>{
  const doc=read('README.md')
  const ids=[...doc.matchAll(/https:\/\/opentape-nekt0\.vercel\.app\/#(?!(?:provider|bots|outlook)\b)([a-z0-9-]+)/g)].map(m=>m[1])
  assert.deepEqual(new Set(ids),new Set(catalog.map(e=>e.id)))
  const providerIds = [...doc.matchAll(/opentape-nekt0\.vercel\.app\/#provider\/([a-z0-9-]+)/g)].map(m=>m[1])
  assert.deepEqual(new Set(providerIds),new Set(catalog.map(e=>e.provider.toLowerCase().replaceAll('.','-'))))
  for(const match of doc.matchAll(/href="#([\w-]+)"/g)){
    assert(doc.toLowerCase().includes('## '+match[1].replaceAll('-',' ')+'\n'),match[1])
  }
})
test('tour chapters, strategy covers and local README images point to shipped files',()=>{
  const html=read('index.html'), doc=read('README.md')
  const chapters=[...html.matchAll(/data-seek="(\d+)"/g)].map(m=>+m[1])
  assert.deepEqual(chapters,[...doc.matchAll(/opentape\.mp4#t=(\d+)/g)].map(m=>+m[1]))
  assert.equal(chapters.length,4)
  assert.ok(chapters.every((sec,i)=>i===0?sec===0:sec>chapters[i-1]))
  for(const symbol of Object.keys(coins)){
    assert.ok(doc.includes('/#outlook/'+symbol+'/7)'),symbol+' outlook link')
    if(!['BTC','ETH','SOL','XRP'].includes(symbol)){
      const icon=readFileSync(new URL('./assets/coins/'+symbol+'.png',import.meta.url))
      assert.equal(icon.toString('ascii',1,4),'PNG')
    }
  }
  const paths=new Set([
    ...[...doc.matchAll(/(?:src="|\]\()([\w./-]+\.(?:png|webp|gif))/g)].map(m=>m[1]),
    ...bots.map(b=>'assets/bots/'+b.id+'.webp'),
    ...[...html.matchAll(/(?:poster|src)="(assets\/[^"]+\.(?:webp|mp4))"/g)].map(m=>m[1])
  ])
  for(const file of paths){
    const bytes=readFileSync(new URL(file,import.meta.url))
    assert.ok(bytes.length>1000,file)
    if(file.endsWith('.webp'))assert.equal(bytes.toString('ascii',8,12),'WEBP')
    if(file.endsWith('.mp4'))assert.ok(bytes.indexOf('moov')>0&&bytes.indexOf('moov')<bytes.indexOf('mdat'))
  }
})
test('bundled market charts use consistent hourly OHLC series',()=>{
  const context={window:{}}
  vm.runInNewContext(read('data.js'),context)
  const {feed}=context.window.TAPE
  assert.deepEqual(Object.keys(feed), ['BTC','ETH','SOL','XRP'])
  for(const {rows, at} of Object.values(feed)){
    assert.ok(Number.isFinite(Date.parse(at)))
    assert.equal(rows.length,169)
    rows.forEach(([t,o,h,l,c],i)=>{
      if(i)assert.equal(t-rows[i-1][0],3600)
      assert.ok(h>=Math.max(o,c)&&l<=Math.min(o,c)&&l>0)
    })
  }
})
const bars=symbol=>JSON.parse(read('lab/prices/'+symbol+'.json'))
test('all 100 outlooks use completed outcomes and ordered percentiles',()=>{
  for(const s of Object.keys(coins)){
    const rows=bars(s)
    for(const horizon of horizons){
      const o=outlook(rows,horizon,50,{symbol:s})
      assert.equal(o.path.length,horizon+1)
      assert.equal(o.path[0].mid,rows.at(-1)[4])
      assert.equal(o.target,stamp(rows.at(-1)[0]+DAY*horizon))
      assert.ok(o.count>=(horizon===365?4:10)&&o.up<=o.count)
      assert.ok(o.path.every(p=>p.low>0&&p.low<=p.mid&&p.mid<=p.high&&Number.isFinite(p.high)))
      for(const n of o.nearest)assert.ok(Date.parse(n.date)+DAY*1000*horizon<=Date.parse(o.asOf))
      assert.equal(o.validation.mae==null,!o.validation.windows)
    }
  }
})
test('capital, trade P&L and final equity reconcile across all supported markets, exit rules and periods',()=>{
  for(const s of Object.keys(coins)){
    const rows=bars(s)
    for(const b of bots)for(const days of availableDays(rows.length))for(const exitMode of ['classic','scale']){
      const result=backtest(rows,b.id,{days,exitMode})
      const {curve,capital,profit,drawdown,trades}=result
      assert.equal(curve.length,days+1)
      assert.equal(curve[0],capital)
      assert.equal(curve.at(-1)-capital,profit)
      assert.ok(Math.abs(trades.reduce((a,t)=>a+t.profit,0)-profit)<.000001)
      if(trades.length){
        const {best,other}=result.attribution
        assert.equal(best,Math.max(...trades.map(t=>t.profit)))
        assert.ok(Math.abs(best+other-profit)<1e-7)
      }else assert.equal(result.attribution,null)
      assert.ok(drawdown>=0&&drawdown<=1)
      assert.ok(trades.every((t,i)=>t.entry<=t.exit&&(!i||trades[i-1].exit<t.entry)))
    }
  }
})
test('a close breakout fills at the following open and a stop can gap through',()=>{
  const rows=Array.from({length:465},(_,i)=>[i*DAY,100,100,100,100,10])
  assert.equal(backtest(rows,'meridian',{days:365}).trades.length,0)
  rows[100]=[100*DAY,100,115,100,112,10]
  rows[101]=[101*DAY,120,120,100,105,10]
  rows[102]=[102*DAY,90,100,90,100,10]
  const r=backtest(rows,'channel',{days:365,exitMode:'classic'})
  assert.equal(r.trades.length,1)
  assert.equal(r.trades[0].entry,stamp(101*DAY))
  assert.equal(r.trades[0].exit,stamp(102*DAY))
  assert.equal(r.trades[0].reason,'close stop')
  const expected=5000*(90*.9995*.999/(120*1.0005*1.001)-1)
  assert.ok(Math.abs(r.profit-expected)<1e-7)
  assert.ok(backtest(rows,'channel',{days:365,fee:60,exitMode:'classic'}).profit<r.profit)
  assert.equal(features(rows,100).top(55),100)
  assert.throws(()=>verify(rows.slice(0,2).concat(rows.slice(3))),/Gap/)
})
test('refresh deduplicates Coinbase rows and excludes incomplete days',async t=>{
  const rows=bars('BTC').slice(-5)
  const raw=rows.map(([time,o,h,l,c,v])=>[time,l,h,o,c,v]).reverse()
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>[...raw,raw[1]]}))
  const actual=await extend('BTC',rows.slice(0,1),rows[1][0],rows[4][0])
  assert.deepEqual(actual,rows.slice(0,-1))
})
test('central bands are nested and do not move the estimate or the accuracy comparison',()=>{
  for(const symbol of Object.keys(coins))for(const h of horizons){
    const rows=bars(symbol), core=outlook(rows,h,50,{symbol}), wide=outlook(rows,h,80,{symbol})
    assert.equal(core.validation.mae,wide.validation.mae)
    assert.ok(core.validation.inside<=wide.validation.inside)
    assert.ok(core.path.every((p,i)=>p.mid===wide.path[i].mid&&p.low>=wide.path[i].low&&p.high<=wide.path[i].high))
    if(core.validation.windows){
      assert.equal(core.validation.coverage,core.validation.inside/core.validation.windows)
      assert.ok(Number.isFinite(core.validation.prior))
    }
  }
})
test('partial profits are taken once, strict trigger, no double counting or fictitious win',()=>{
  const rows=Array.from({length:465},(_,i)=>[i*DAY,100,100,100,100,10])
  const entry=110*1.0005,trigger=entry*1.05
  rows[99]=[99*DAY,100,110,100,110,10]
  rows[100]=[100*DAY,110,trigger,110,110,10]
  rows[101]=[101*DAY,110,trigger+1,105,110,10]
  rows[102]=[102*DAY,110,trigger+1,90,90,10]
  rows[103]=[103*DAY,80,100,80,100,10]
  const r=backtest(rows,'channel',{days:365})
  const units=5000/(entry*1.001), partial=units*.75*trigger*.9995*.999
  assert.equal(r.trades.length,1)
  assert.equal(r.win,0)
  assert.equal(r.trades[0].partialDate,stamp(DAY*101))
  assert.equal(r.trades[0].exit,stamp(DAY*103))
  assert.ok(Math.abs(r.curve[2]-(5000+partial+units*.25*110))<1e-7)
  assert.ok(Math.abs(r.profit-(partial+units*.25*80*.9995*.999-5000))<1e-7)
  assert.throws(()=>backtest(rows,'channel',{days:365,exitMode:'other'}))
  assert.throws(()=>outlook(bars('BTC'),7,75))
})
test('each build prompt contains its parameters, rules and MCP call',()=>{
  for(const b of bots)for(const s of Object.keys(coins))for(const exitMode of ['scale','classic']){
    const p=promptFor(b.id,s,{days:730,fee:35,capital:4555,exitMode})
    for(const snippet of [b.rules,b.inspect,'bot_backtest',s+'-'+venue(s).quote,'4555','730','35 bps','"exitMode":"'+exitMode+'"','730 4555 35 '+exitMode])assert.ok(p.includes(snippet))
    assert.equal(p.includes('Activate the historical trigger'),exitMode==='scale')
    assert.ok(p.length>5000)
  }
  assert.throws(()=>promptFor('pulse','INVALID'))
  assert.throws(()=>backtest(bars('BTC'),'pulse',{fee:-1}))
})
test('UTC releases are daily for seven days, then weekly, with no post-release inputs',()=>{
  const records=bars('BTC').filter(row=>row[0]<launch),last=records.at(-1)
  assert.equal(last[0]+DAY,launch)
  for(let day=0;day<30;day++){
    const actual=releaseDay(launch+DAY*day)
    assert.equal((actual-launch)/DAY,day<=6?day:day<=12?6:day<=19?13:day<=26?20:27)
    assert.ok(nextRelease(actual)>launch+DAY*day)
  }
  const rows=records.concat(Array.from({length:13},(_,j)=>[launch+j*DAY,100,101,99,100,30]))
  const a=prediction(rows.slice(0,-7),1,50,'BTC',launch+6*DAY)
  const b=prediction(rows.slice(0,-1),1,50,'BTC',launch+12*DAY)
  assert.deepEqual(a.path,b.path)
  assert.equal(a.observed,null)
  assert.equal(b.observed,100)
  assert.equal(b.previous.length,7)
  assert.equal(b.published,stamp(launch+6*DAY))
  assert.equal(b.next,stamp(launch+13*DAY))
  assert.equal(prediction(records,7,50,'BTC',launch+4*DAY).published,stamp(launch))
  assert.equal(prediction(rows,7,50,'BTC',launch+13*DAY).published,stamp(launch+13*DAY))
})
test('BTC cycle predictions reconcile with independent rolling origins',()=>{
  const r=bars('BTC').filter(row=>row[0]<launch),o=outlook(r,365,50,{symbol:'BTC'})
  const samples=[]
  for(let i=1;i<=o.validation.windows;i++){
    const cut=r.slice(0,-365*i)
    const point=outlook(cut,365,50,{symbol:'BTC',validate:false}).path.at(-1)
    samples.push(Math.abs(point.mid-r[cut.length+364][4])/cut.at(-1)[4])
  }
  assert.equal(samples.length,7)
  assert.ok(Math.abs(o.validation.mae-samples.reduce((a,b)=>a+b)/samples.length)<1e-10)
})
test('custom execution settings change real fills, validate thresholds and preserve defaults',()=>{
  const rows=bars('XRP').filter(row=>row[0]<launch), original=backtest(rows,'pulse')
  assert.equal(original.profit.toFixed(2),'2221.94')
  const custom=backtest(rows,'pulse',{allocation:20,stop:6,target:3,trim:40,slippage:0})
  assert.notEqual(custom.profit,original.profit)
  assert.ok(Math.abs(custom.trades[0].units*custom.trades[0].priceIn*1.001-2000)<1e-6)
  const hit=custom.trades.find(t=>t.partialDate)
  assert.equal(hit.partialPrice,hit.priceIn*1.03)
  assert.ok(Math.abs(hit.priceOut-.4*hit.partialPrice-.6*hit.finalPrice)<1e-8)
  for(const options of [{stop:0},{allocation:101},{trim:100},{slippage:-1},{target:0}]){
    assert.throws(()=>backtest(rows,'pulse',options))
  }
  assert.equal(availableDays(bars('HYPE').length).at(-1),365)
})
test('Binance and KuCoin normalize spot candles and exclude the open day',async t=>{
  const records={BNB:[[DAY*1000,'100','120','90','110','99']],HYPE:{data:[[DAY,'100','110','120','90','99','10500']]}}
  for(const [symbol,raw] of Object.entries(records)){
    const m=t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>raw}))
    assert.deepEqual(await extend(symbol,[],DAY,DAY*2),[[DAY,100,120,90,110,99]])
    m.mock.restore()
  }
})
test('CLI prompts select the longest supported period on short histories',()=>{
  const child=spawnSync(process.execPath,[fileURLToPath(new URL('./tape.mjs',import.meta.url)),'prompt','pulse','HYPE'],{encoding:'utf8',timeout:5000})
  assert.equal(child.status,0)
  assert.equal(child.stdout.trim(),promptFor('pulse','HYPE',{days:availableDays(bars('HYPE').length).at(-1)}))
})
test('MCP returns a tailored prompt and rejects invalid symbols and extra fields',()=>{
  const calls=[['bot_prompt',{id:'pulse',symbol:'SOL'}],['market_outlook',{symbol:'../BTC',horizon:7}],['bot_backtest',{id:'pulse',extra:true}]]
  const input=calls.map(([name,args],id)=>JSON.stringify({jsonrpc:'2.0',id,method:'tools/call',params:{name,arguments:args}})).join('\n')+'\n'
  const child=spawnSync(process.execPath,[fileURLToPath(new URL('./tape.mjs',import.meta.url)),'mcp'],{input,encoding:'utf8',timeout:5000})
  const [a,b,c]=child.stdout.trim().split('\n').map(JSON.parse)
  assert.equal(a.result.content[0].text,promptFor('pulse','SOL'))
  assert.ok(b.result.isError&&c.result.isError)
})
