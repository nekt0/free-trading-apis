#!/usr/bin/env node
// OpenTape. Node.js 20+, no dependencies.
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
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
const tools = [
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
    if(Object.keys(args).some(k=>k!==(name==='market_list'?'query':'id')))throw Error('Unexpected argument')
    const value=name==='market_get'?concise(await get(args.id)):
      find(args.query).map(({id,name,category,provider})=>({id,name,category,provider}))
    return reply({content:[{type:'text',text:JSON.stringify(value)}]})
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
  else console.log('node tape.mjs list [query] | get <id> | check | mcp')
}catch(err){console.error(err.message);process.exitCode=1}
}
