import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {outlook} from '../lab/model.mjs'
import {DAY} from '../lab/history.mjs'
import {tokens} from './tokens.mjs'
import {leaderboard,mergeDays,batchURL} from './markets.mjs'
import handler from '../api/solana.mjs'
const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)))
const {pairs}=json('./snapshot.json')
test('rank one Solana pool per allowlisted mint',()=>{
 const fake={...pairs[0],chainId:'ethereum',volume:{h24:999999999}}
 const rows=leaderboard([fake,...pairs,...pairs])
 assert.equal(rows.length,11)
 assert.equal(rows.length,tokens.length)
 assert.equal(new Set(rows.map(t=>t.mint)).size,11)
 assert(rows.every((t,i)=>t.volume>=0&&(!i||t.volume<=rows[i-1].volume)))
 assert.equal(leaderboard([fake]).length,0)
 assert.equal(json('../catalog.json').find(e=>e.id==='sol-pools').url,batchURL)
})
test('all 33 token forecasts have finite targets and historical errors',()=>{
 for(const {symbol} of tokens){
  const rows=json('./prices/'+symbol+'.json')
  for(const h of [1,7,30]){
   const m=outlook(rows,h,50,{symbol}),end=m.path.at(-1)
   assert(m.validation.windows>=3&&Number.isFinite(m.validation.mae))
   assert(end.low>0&&end.low<=end.mid&&end.mid<=end.high&&Number.isFinite(end.high))
   assert.equal(m.path.length,h+1)
  }
 }
})
test('discard the partial UTC day and reject gaps',()=>{
 const first=[0,4,6,3,5,10], next=[DAY,4,7,5,6,3]
 assert.deepEqual(mergeDays([first],[next,[DAY*2,4,7,5,6,3]],DAY*2),[first,[DAY,5,7,4,6,3]])
 assert.throws(()=>mergeDays([first],[[DAY*2,4,7,5,6,3]],DAY*3),/Gap/)
})
test('API rejects unsupported markets before fetching',async()=>{
 const res={status(code){this.code=code;return this},json(){}}
 await handler({method:'GET',query:{symbol:'FAKE'}},res)
 assert.equal(res.code,400)
})
