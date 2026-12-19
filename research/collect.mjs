import {mkdir,writeFile} from 'node:fs/promises'
import {extend,midnight,stamp} from '../lab/history.mjs'
const starts = {BTC:'2017-01-01',ETH:'2017-01-01',SOL:'2021-07-01',XRP:'2023-08-01'}
const dir=new URL('../lab/prices/',import.meta.url)
await mkdir(dir,{recursive:true})
const cutoff=midnight()
for(const [symbol,date] of Object.entries(starts)){
  try {
    const rows=await extend(symbol,[],Date.parse(date)/1000,cutoff)
    await writeFile(new URL(symbol+'.json',dir),JSON.stringify(rows)+'\n')
    console.log(symbol,rows.length,stamp(rows[0][0]),stamp(rows.at(-1)[0]))
  }catch(error){console.error(symbol,error.message,error.cause?.message);process.exitCode=1}
}
