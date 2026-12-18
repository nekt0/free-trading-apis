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
