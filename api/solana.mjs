import {getJSON,batchURL,networkURL,candlesURL,leaderboard} from '../solana/markets.mjs'
import {tokens} from '../solana/tokens.mjs'

// Fixed public routes. No arbitrary URL, mint or wallet is passed upstream.
export default async function solana(req,res){
 const {symbol}=req.query
 if(req.method!=='GET'||symbol!==undefined&&!tokens.some(t=>t.symbol===symbol))return res.status(400).json({error:'Unknown market'})
 try{
   if(symbol){
     const rows=await getJSON(candlesURL(symbol))
     if(!Array.isArray(rows)||!rows.length)throw Error()
     res.setHeader('Cache-Control','public, max-age=60, s-maxage=600')
     return res.status(200).json(rows)
   }
   const [pairs,network]=await Promise.all([getJSON(batchURL),getJSON(networkURL).catch(()=>null)])
   if(leaderboard(pairs).length!==tokens.length)throw Error()
   res.setHeader('Cache-Control','public, max-age=30, s-maxage=120')
   return res.status(200).json({at:new Date().toISOString(),pairs,total24h:network?.total24h??null})
 }catch{return res.status(502).json({error:'Source temporarily unavailable'})}
}
