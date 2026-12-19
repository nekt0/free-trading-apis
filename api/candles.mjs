import {coins,DAY,midnight,extend} from '../lab/history.mjs'

// Same-origin daily updates for markets whose exchanges restrict browser CORS.
export default async function candles(req,res){
  const {symbol,start}=req.query, t=Number(start), today=midnight()
  if(req.method!=='GET'||typeof symbol!=='string'||!Object.hasOwn(coins,symbol)||
    typeof start!=='string'||!Number.isSafeInteger(t)||t%DAY||t<today-990*DAY||t>=today)
    return res.status(400).json({error:'Invalid market or day'})
  try{
    const data=await extend(symbol,[],t,today)
    res.setHeader('Cache-Control','public, max-age=60, s-maxage=600')
    return res.status(200).json(data)
  }catch(err){
    console.warn('Upstream data unavailable',symbol,err.message)
    return res.status(502).json({error:'Daily bars unavailable'})
  }
}
