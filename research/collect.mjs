import {mkdir,writeFile} from 'node:fs/promises'
import {extend,midnight,stamp} from '../lab/history.mjs'
const starts = {BTC:'2015-12-01',ETH:'2017-01-01',SOL:'2021-07-01',XRP:'2023-08-01',
  BNB:'2018-01-01',TRX:'2018-07-01',ZEC:'2019-04-01',HYPE:'2024-12-10',DOGE:'2019-08-01',
  PEPE:'2023-05-06',NEAR:'2020-11-01',SUI:'2023-05-04',ADA:'2018-05-01',LTC:'2018-01-01',
  LINK:'2019-02-01',UNI:'2020-10-01',WLD:'2023-07-25',ENA:'2024-04-03',AVAX:'2020-10-01',BCH:'2020-01-01'}
const selected=process.argv.slice(2)
const dir=new URL('../lab/prices/',import.meta.url)
await mkdir(dir,{recursive:true})
const cutoff=midnight()
for(const [symbol,date] of Object.entries(starts)){
  if(selected.length&&!selected.includes(symbol))continue
  try {
    const rows=await extend(symbol,[],Date.parse(date)/1000,cutoff)
    await writeFile(new URL(symbol+'.json',dir),JSON.stringify(rows)+'\n')
    console.log(symbol,rows.length,stamp(rows[0][0]),stamp(rows.at(-1)[0]))
  }catch(error){console.error(symbol,error.message,error.cause?.message);process.exitCode=1}
}
