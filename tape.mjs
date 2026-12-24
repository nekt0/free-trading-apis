#!/usr/bin/env node
// OpenTape. Node.js 20+, no dependencies.
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import {prediction} from './lab/releases.mjs'
import {coins,history,DAY,midnight,venue,periods,availableDays} from './lab/history.mjs'
import {horizons,outlook} from './lab/model.mjs'
import {tokens} from './solana/tokens.mjs'
import {mergeDays,isCurrent,getJSON,candlesURL} from './solana/markets.mjs'
import {bots,byId,backtest,settings,exits,ranges,exitRule} from './lab/strategies.mjs'
import {promptFor} from './lab/prompts.mjs'
const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'))
const index = new Map(catalog.map(e => [e.id, e]))
const find = query => catalog.filter(e =>
  String(query ?? '').toLowerCase().split(/\s+/).every(word =>
    [e.name,e.provider,e.id,e.description,e.category].join(' ').toLowerCase().includes(word)))
function validate(e, data) {
  if (data?.error?.message || data?.error?.length || (e.provider === 'OKX' && data.code !== '0'))
    throw Error('Provider error: '+JSON.stringify(data.error || data.msg).slice(0,160))
  if (data == null || Array.isArray(data) && !data.length) throw Error('No observations')
  const field = e.field === '$' ? data : e.field.match(/\w+/g).reduce((v,k)=>v?.[k],data)
  if (field == null || field === '') throw Error('Missing field '+e.field)
}
export async function get(id) {
  const e = index.get(id)
  if (!e) throw Error('Unknown endpoint. Run node tape.mjs list')
  const response = await fetch(e.url, {
    signal: AbortSignal.timeout(15000), redirect:'error',
    headers:{Accept:'application/json, text/plain', 'User-Agent':'OpenTape/1.0 (+https://github.com/nekt0/free-trading-apis)'}
  })
  if (!response.ok) throw Error(e.provider+' HTTP '+response.status)
  const data = await response.json()
  validate(e,data)
  const {provider,url,field,guide} = e
  return {id,provider,url,retrievedUTC:new Date().toISOString(),field,guide,data}
}
function concise(result) {
  // Keep both ends of time series. Include the original length and exact omissions.
  const omitted = {}
  function shorten(item,path) {
    if (Array.isArray(item)) {
      let values=item
      if(item.length>32){
        omitted[path]={length:item.length,kept:'first 16 and last 16'}
        values=item.slice(0,16).concat(item.slice(-16))
      }
      return values.map((x,i)=>shorten(x,path+'['+i+']'))
    }
    if(item && typeof item==='object')
      return Object.fromEntries(Object.entries(item).map(([k,v])=>[k,shorten(v,path+'.'+k)]))
    return item
  }
  const data=shorten(result.data,'data')
  return {...result,data,omitted}
}
const market={type:'string',enum:Object.keys(coins)}
const strategyInput={type:'object',properties:{
  id:{type:'string',enum:bots.map(b=>b.id)},symbol:market,
  exitMode:{type:'string',enum:Object.keys(exits),description:'scale takes a partial profit, classic waits for signal or stop.'},
  days:{type:'integer',enum:periods},
  ...Object.fromEntries(Object.entries(ranges).map(([key,[minimum,maximum]])=>[key,{type:'integer',minimum,maximum,description:['fee','slippage'].includes(key)?'Basis points per side':key==='capital'?'Starting quote units':'Percent'}]))
},required:['id'],additionalProperties:false}
async function research(name,args){
  const {id,horizon}=args
  const bot=byId(id), symbol=args.symbol??bot?.symbol
  if(name==='market_outlook'&&tokens.some(t=>t.symbol===symbol)){
    if(![1,7,30].includes(horizon))throw Error('Solana memecoins support 1, 7 or 30 days')
    let rows=mergeDays(JSON.parse(readFileSync(new URL('./solana/prices/'+symbol+'.json',import.meta.url),'utf8')),[])
    if(!isCurrent(rows)){
      try{rows=mergeDays(rows,await getJSON(candlesURL(symbol)))}catch{/* Report dated history below. */}
    }
    const {path,...stats}=outlook(rows,horizon,args.band??50,{symbol})
    return {symbol,provider:'Coinbase Exchange',quote:'USD',stale:!isCurrent(rows),...stats,range:path.at(-1),model:'Volatility-adjusted historical neighbors'}
  }
  if(!Object.hasOwn(coins,symbol)||typeof symbol!=='string')throw Error('Unknown market')
  if(name==='market_outlook'){
    if(!horizons.includes(horizon))throw Error('Invalid horizon')
  }else{
    if(!bot)throw Error('Unknown strategy')
    settings(args)
  }
  const rows=await history(symbol,{offline:name==='bot_prompt'})
  if(name!=='market_outlook'){
    const supported=availableDays(rows.length)
    if(args.days===undefined)args={...args,days:supported.at(-1)}
    if(name==='bot_prompt')return promptFor(id,symbol,args)
    if(!supported.includes(args.days))throw Error('Insufficient '+symbol+' history. Available periods in days: '+supported.join(', '))
  }
  const source={symbol,quote:venue(symbol).quote,provider:venue(symbol).name,stale:rows.at(-1)[0]+DAY<midnight()}
  if(name==='market_outlook'){
    const {path,...stats}=prediction(rows,horizon,args.band??50,symbol)
    return {...source,...stats,model:stats.indicators.cycle!==null?'Volatility-limited BTC cycle target with historical range.':'Volatility-adjusted historical matches and horizon-specific target.',range:path.at(-1)}
  }
  const {curve,trades,...report}=backtest(rows,id,args)
  return {...source,...report,trades:trades.length,method:`Historical spot backtest. ${report.allocation}% allocation, ${report.stop}% close stop, next open signal fills, costs in bps per side.`,rules:bot.rules+' '+exitRule(report)}
}
const tools = [
  {name:'market_outlook',description:'Nearest-neighbor historical scenarios for a spot pair. Solana memecoins support 1, 7 and 30 days. Check sample size, overlapping windows and walk-forward error. Rates are fractions.',
    inputSchema:{type:'object',properties:{symbol:{type:'string',enum:[...Object.keys(coins),...tokens.map(t=>t.symbol)]},horizon:{type:'integer',enum:horizons},band:{type:'integer',enum:[50,80]}},required:['symbol','horizon'],additionalProperties:false}},
  {name:'bot_backtest',description:'Calculate a historical long-only strategy report on daily closes. Returns and drawdown are fractions. No orders.',inputSchema:strategyInput},
  {name:'bot_prompt',description:'Build instructions for a specific OpenTape strategy, market and backtest settings.',inputSchema:strategyInput},
  {name:'market_list',description:'Search the OpenTape catalog by keyword, category or provider.',
    inputSchema:{type:'object',properties:{query:{type:'string'}},additionalProperties:false}},
  {name:'market_get',description:'Fetch one public market endpoint. Arrays over 32 entries keep the first and last 16. Check omitted before drawing conclusions.',
    inputSchema:{type:'object',properties:{id:{type:'string',enum:[...index.keys()]}},required:['id'],additionalProperties:false}}
]
async function rpc(message) {
  const {id,method,params={}} = message || {}
  const reply = result=>({jsonrpc:'2.0',id,result})
  const error = (code,message)=>({jsonrpc:'2.0',id:id??null,error:{code,message}})
  if (message?.jsonrpc!=='2.0'||typeof method!=='string')return error(-32600,'Invalid request')
  if (id===undefined)return
  if (method==='initialize') {
    const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
    return reply({protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'opentape',version:'1.0.0'}})
  }
  if(method==='ping')return reply({})
  if(method==='tools/list')return reply({tools})
  if(method!=='tools/call')return error(-32601,'Unknown method')
  const args=params?.arguments??{},name=params?.name
  if(!tools.some(t=>t.name===name))return error(-32602,'Unknown tool')
  try {
    const {properties,required=[]}=tools.find(t=>t.name===name).inputSchema
    if(typeof args!=='object'||Array.isArray(args)||required.some(k=>!Object.hasOwn(args,k)))throw Error('Missing arguments')
    for(const [key,value] of Object.entries(args)){
      if(!Object.hasOwn(properties,key))throw Error('Unexpected argument')
      const spec=properties[key]
      if((spec.type==='integer'?!Number.isInteger(value):typeof value!==spec.type)||spec.enum&&!spec.enum.includes(value))throw Error('Invalid '+key)
    }
    const value=name==='market_get'?concise(await get(args.id)):
      name==='market_list'?find(args.query).map(({id,name,category,provider})=>({id,name,category,provider})):
      await research(name,args)
    return reply({content:[{type:'text',text:typeof value==='string'?value:JSON.stringify(value)}]})
  } catch(e) {
    return reply({isError:true,content:[{type:'text',text:e.message}]})
  }
}
async function serve() {
  const input=createInterface({input:process.stdin,crlfDelay:Infinity})
  for await(const line of input){
    if(!line.trim())continue
    try{
      const response=await rpc(JSON.parse(line))
      if(response)console.log(JSON.stringify(response))
    }catch{console.log(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON'}}))}
  }
}
async function check(){
  let ok=0
  const pending=[...new Set(catalog.map(e=>e.provider))]
  async function worker(){
    while(pending.length){
      const provider=pending.shift()
      for(const e of catalog.filter(e=>e.provider===provider)){
        try{
          try{await get(e.id)}
          catch(err){
            if(err.name!=='TimeoutError' && !err.cause?.code) throw err
            await new Promise(resolve=>setTimeout(resolve,1800))
            await get(e.id)
          }
          ok++;console.log('OK',e.id)
        }
        catch(err){console.error('FAIL',e.id,err.message,err.cause?.message||'')}
        await new Promise(resolve=>setTimeout(resolve,550))
      }
    }
  }
  await Promise.all([worker(),worker(),worker(),worker()])
  console.log(ok+'/'+catalog.length+' endpoints returned the expected field')
  if(ok!==catalog.length)process.exitCode=1
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const [command='help',...args]=process.argv.slice(2)
try{
  if(command==='mcp')await serve()
  else if(command==='list')for(const e of find(args.join(' ')))console.log(e.id.padEnd(21),e.provider.padEnd(16),e.name)
  else if(command==='check')await check()
  else if(command==='get')console.log(JSON.stringify(await get(args[0]),null,2))
  else if(command==='outlook')console.log(JSON.stringify(await research('market_outlook',{symbol:args[0],horizon:Number(args[1]),band:args[2]===undefined?50:Number(args[2])}),null,2))
  else if(command==='backtest'||command==='prompt'){
    const [id,symbol]=args,exitMode=args[5],[days,capital,fee]=args.slice(2,5).map(Number)
    const [allocation,stop,slippage,target,trim]=args.slice(6,11).map(Number)
    const value=await research('bot_'+command,{id,symbol,days,capital,fee,exitMode,allocation,stop,slippage,target,trim})
    console.log(typeof value==='string'?value:JSON.stringify(value,null,2))
  }else console.log('node tape.mjs list [query] | get <id> | check | mcp | outlook BTC 7 [50|80] | backtest|prompt <'+bots.map(b=>b.id).join('|')+'> [symbol days capital feeBps scale|classic allocation stop slippage target trim]')
}catch(err){console.error(err.message);process.exitCode=1}
}
