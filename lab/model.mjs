import {DAY,stamp,verify} from './history.mjs'

export const horizons=[1,7,30,365]
export const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
export function sd(xs) {
  const avg=mean(xs)
  return Math.sqrt(mean(xs.map(v=>(v-avg)**2)))
}
export function quantile(sorted,p){
  const index=p*(sorted.length-1), lo=Math.floor(index)
  return sorted[lo]+(sorted[Math.ceil(index)]-sorted[lo])*(index-lo)
}

// Fixed feature scales let a historical forecast run without seeing future data.
function states(rows){
  const close=rows.map(r=>r[4])
  const changes=close.map((c,i)=>i?Math.log(c/close[i-1]):0)
  return close.map((price,i)=>{
    if(i<90)return null
    const vol=Math.max(.0001,sd(changes.slice(i-29,i+1)))
    const vector=[1,7,30,90].map(n=>Math.log(price/close[i-n])/(vol*Math.sqrt(n)))
    vector.push(Math.log(vol/.03),Math.log(price/Math.max(...close.slice(i-59,i+1)))/(vol*Math.sqrt(30)))
    return {vector,price,vol,change:changes[i]}
  })
}

function nearest(states,at,h){
  const {vector}=states[at], candidates=[]
  // Only labels whose full forward window has closed can enter the training set.
  for(let i=90;i+h<=at;i++){
    const distance=states[i].vector.reduce((sum,x,j)=>sum+(x-vector[j])**2,0)
    candidates.push({i,distance})
  }
  candidates.sort((a,b)=>a.distance-b.distance)
  const indices=[], gap=({1:1,7:3,30:10,365:45})[h]
  for(const {i} of candidates){
    if(indices.every(j=>Math.abs(j-i)>=gap))indices.push(i)
    if(indices.length===(h===365?20:40))break
  }
  return indices
}
function returns(states,indices,days){
  return indices.map(i=>states[i+days].price/states[i].price-1).sort((a,b)=>a-b)
}
// Place less weight on a noisy historical median when few distinct periods
// fit in the history. Scale deviations by volatility known at each origin.
function distribution(ts,indices,at,day,h){
  const weight=Math.min(.25,Math.floor((at-90)/h)/40)
  const moves=indices.map(i=>{
    const change=Math.log(ts[i+day].price/ts[i].price)
    const adjustment=Math.sqrt(ts[at].vol/ts[i].vol)
    return change*Math.max(.67,Math.min(1.5,adjustment))
  }).sort((a,b)=>a-b)
  const median=quantile(moves,.5)
  const center=median*weight
  // Annual matches can describe just two or three independent cycles. Blend
  // their log dispersion with a trailing one-year volatility reference.
  const years=Math.floor((at-90)/365)
  const share=h===365?years/(years+10):1
  const sigma=h===365?sd(ts.slice(at-364,at+1).map(s=>s.change))*Math.sqrt(day):0
  const z={0.1:-1.281552,0.25:-.67449,0.75:.67449,0.9:1.281552}
  const rate=p=>Math.expm1(center+share*(quantile(moves,p)-median)+(1-share)*z[p]*sigma)
  return {mid:Math.expm1(center),p10:rate(.1),p25:rate(.25),p75:rate(.75),p90:rate(.9)}
}
export function outlook(rows,h=7,band=50){
  if(!horizons.includes(h))throw Error('Choose 1, 7, 30 or 365 days')
  if(![50,80].includes(band))throw Error('Choose 50 or 80 percent')
  verify(rows)
  if(rows.length<1000)throw Error('Need at least 1,000 complete daily candles')
  const ts=states(rows), end=rows.length-1, date=rows[end][0], {price,vol}=ts[end]
  const indices=nearest(ts,end,h)
  const lower=band===50?25:10,upper=100-lower
  const interval=d=>[d['p'+lower],d['p'+upper]]
  const path=[]
  for(let day=0;day<=h;day++){
    const d=distribution(ts,indices,end,day,h)
    const [lo,hi]=interval(d)
    path.push({day,low:price*(1+lo),mid:price*(1+d.mid),high:price*(1+hi)})
  }
  const final=returns(ts,indices,h)
  // Expanding training windows and disjoint forward evaluation periods.
  const errors=[],base=[],legacy=[]
  let inside=0
  const maxTests=h===1?90:h===7?52:24
  for(let origin=end-h;origin>=90+h+180 && errors.length<maxTests;origin-=h){
    const training=nearest(ts,origin,h)
    if(training.length<10)break
    const forecast=distribution(ts,training,origin,h,h)
    const [lo,hi]=interval(forecast)
    const actual=priceAt(origin+h)/priceAt(origin)-1
    if(actual>=lo&&actual<=hi)inside++
    errors.push(Math.abs(forecast.mid-actual))
    legacy.push(Math.abs(quantile(returns(ts,training,h),.5)-actual))
    base.push(Math.abs(actual))
  }
  function priceAt(i){return ts[i].price}
  return {
    asOf:stamp(date),target:stamp(date+h*DAY),horizon:h,price,band,lower,upper,
    from:stamp(rows[0][0]),rows:rows.length,vol,week:price/ts[end-7].price-1,
    month:price/ts[end-30].price-1,
    count:indices.length,up:final.filter(v=>v>0).length,
    nearest:indices.slice(0,5).map(i=>({date:stamp(rows[i][0]),change:ts[i+h].price/ts[i].price-1})),
    validation:{windows:errors.length,inside,mae:errors.length?mean(errors):null,flat:base.length?mean(base):null,
      prior:legacy.length?mean(legacy):null,coverage:errors.length?inside/errors.length:null},
    path
  }
}
