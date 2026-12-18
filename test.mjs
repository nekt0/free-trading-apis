import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import vm from 'node:vm'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const catalog=JSON.parse(read('catalog.json'))
test('catalog and web bundle agree',()=>{
  const context={window:{}}
  vm.runInNewContext(read('data.js'),context)
  assert.equal(JSON.stringify(context.window.TAPE.endpoints),JSON.stringify(catalog))
  assert.equal(new Set(catalog.map(e=>e.id)).size,42)
  assert.equal(new Set(catalog.map(e=>e.provider)).size,12)
  for(const e of catalog){
    const u=new URL(e.url)
    assert.equal(u.protocol,'https:')
    assert(!u.username&&!u.password)
    assert(e.field&&e.guide&&e.docs)
  }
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
  assert.equal(results[1].result.tools.length,2)
  assert.equal(JSON.parse(results[2].result.content[0].text).length,6)
  assert.equal(results[3].result.isError,true)
})
test('every endpoint has a working README target',()=>{
  const doc=read('README.md')
  const ids=[...doc.matchAll(/https:\/\/opentape-nekt0\.vercel\.app\/#(?!provider\/)([a-z0-9-]+)/g)].map(m=>m[1])
  assert.deepEqual(new Set(ids),new Set(catalog.map(e=>e.id)))
  const providerIds = [...doc.matchAll(/opentape-nekt0\.vercel\.app\/#provider\/([a-z0-9-]+)/g)].map(m=>m[1])
  assert.deepEqual(new Set(providerIds),new Set(catalog.map(e=>e.provider.toLowerCase().replaceAll('.','-'))))
  for(const match of doc.matchAll(/href="#([\w-]+)"/g)){
    assert(doc.toLowerCase().includes('## '+match[1].replaceAll('-',' ')+'\n'),match[1])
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
