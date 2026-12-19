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
    return {vector,price,vol}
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
export function outlook(rows,h=7){
  if(!horizons.includes(h))throw Error('Choose 1, 7, 30 or 365 days')
  verify(rows)
  if(rows.length<1000)throw Error('Need at least 1,000 complete daily candles')
  const ts=states(rows), end=rows.length-1, date=rows[end][0], {price,vol}=ts[end]
  const indices=nearest(ts,end,h)
  const path=[]
  for(let day=0;day<=h;day++){
    const values=returns(ts,indices,day)
    const [low,mid,high]=[.1,.5,.9].map(q=>price*(1+quantile(values,q)))
    path.push({day,low,mid,high})
  }
  const final=returns(ts,indices,h)
  // Expanding training windows and disjoint forward evaluation periods.
  const errors=[],base=[]
  for(let origin=end-h;origin>=90+h+180 && errors.length<24;origin-=h){
    const training=nearest(ts,origin,h)
    if(training.length<10)break
    const forecast=quantile(returns(ts,training,h),.5)
    const actual=priceAt(origin+h)/priceAt(origin)-1
    errors.push(Math.abs(forecast-actual))
    base.push(Math.abs(actual))
  }
  function priceAt(i){return ts[i].price}
  return {
    asOf:stamp(date),target:stamp(date+h*DAY),horizon:h,price,
    from:stamp(rows[0][0]),rows:rows.length,vol,week:price/ts[end-7].price-1,
    month:price/ts[end-30].price-1,
    count:indices.length,up:final.filter(v=>v>0).length,
    nearest:indices.slice(0,5).map(i=>({date:stamp(rows[i][0]),change:ts[i+h].price/ts[i].price-1})),
    validation:{windows:errors.length,mae:errors.length?mean(errors):null,flat:base.length?mean(base):null},
    path
  }
}
