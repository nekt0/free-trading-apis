import {DAY,stamp,midnight,verify} from './history.mjs'
import {outlook} from './model.mjs'

// Release dates are UTC days. The first seven dates are days 0 to 6.
// Every subsequent release is one week after the preceding one.
export const launch=Date.parse('2026-12-19T00:00:00Z')/1000
export function releaseDay(day){
  const n=Math.floor((day-launch)/DAY)
  if(n<0)return null
  return launch+DAY*(n<=6?n:6+7*Math.floor((n-6)/7))
}
export const nextRelease=t=>t+(t<launch+DAY*6?1:7)*DAY
export function prediction(rows,h,band,symbol,now=midnight()){
  verify(rows)
  // Ignore bars beyond the requested as-of date, including realized outcomes.
  if(rows.at(-1)[0]>=now)rows=rows.filter(r=>r[0]<now)
  if(!rows.length)throw Error('No completed bars at this date')
  const last=rows.at(-1)[0]
  const published=releaseDay(Math.min(now,last+DAY))
  if(published===null)throw Error('No complete candle for this release yet')
  const end=1+(published-DAY-rows[0][0])/DAY
  const report=outlook(rows.slice(0,end),h,band,{symbol})
  const observed=rows[end+h-1]
  const previous=[]
  for(let d=published;d!==null&&d>=launch&&previous.length<7;d=releaseDay(d-DAY)){
    const limit=end-(published-d)/DAY
    const estimate=d===published?report:outlook(rows.slice(0,limit),h,band,{symbol,validate:false})
    previous.push({release:stamp(d),target:estimate.target,price:estimate.path.at(-1).mid,actual:rows[limit+h-1]?.[4]??null})
  }
  return {...report,published:stamp(published),next:stamp(nextRelease(published)),
    observed:observed?.[4]??null,latest:rows.at(-1)[4],latestDay:stamp(last),previous}
}
