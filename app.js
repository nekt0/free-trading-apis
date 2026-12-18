'use strict'
const $ = id=>document.getElementById(id)
const {endpoints,chart} = window.TAPE
const icons = {
 save:'<path d="M6 4a1 1 0 011-1h10a1 1 0 011 1v17l-6-4-6 4Z"/>',
 git:'<path fill="currentColor" stroke="none" d="M12 1a11 11 0 00-3.47 21.44c.55.1.75-.24.75-.53v-2.1c-3.06.67-3.7-1.29-3.7-1.29-.5-1.27-1.22-1.61-1.22-1.61-1-.68.07-.67.07-.67 1.1.08 1.69 1.14 1.69 1.14.98 1.68 2.57 1.2 3.2.91.1-.71.39-1.2.7-1.48-2.44-.28-5-1.22-5-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .93-.3 3.03 1.13a10.7 10.7 0 015.51 0c2.11-1.43 3.03-1.13 3.03-1.13.6 1.51.22 2.63.11 2.91a4.24 4.24 0 011.14 2.95c0 4.23-2.58 5.16-5.03 5.43.4.34.75 1.01.75 2.04v3.07c0 .3.2.64.76.53A11 11 0 0012 1Z"/>',
 up:'<path d="m6 18 12-12M6 6h12v12"/>',down:'<path d="m6 9 6 6 6-6"/>',
 terminal:'<path d="m4 5 7 7-7 7m9 0h7"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',filter:'<path d="M3 7h6m4 0h8M3 17h9m4 0h5"/><circle cx="11" cy="7" r="2"/><circle cx="14" cy="17" r="2"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 00-1-1H4a1 1 0 00-1 1v11a1 1 0 001 1h1"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',run:'<path d="m6 4 14 8-14 8Z" fill="currentColor"/>',
 link:'<path d="M10 14l4-4m-4-2 3-3a4.25 4.25 0 016 6l-3 3m-2 2-3 3a4.25 4.25 0 01-6-6l3-3"/>'
}
const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
const icon=name=>'<i data-i="'+name+'">'+svg(name)+'</i>'
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=svg(el.dataset.i))
const badges={
 Coinbase:['#185aff','<circle cx="12" cy="12" r="10" fill="white"/><rect x="8" y="8" width="8" height="8" rx="1.4" fill="#185aff"/>'],
 Kraken:['#7044ef','<path fill="white" d="M2 12a10 10 0 0 1 20 0v6a1.6 1.6 0 0 1-3.2 0v-5h-1v5a1.6 1.6 0 0 1-3.2 0v-5h-1v5a1.6 1.6 0 0 1-3.2 0v-5h-1v5a1.6 1.6 0 0 1-3.2 0v-5h-1v5A1.6 1.6 0 0 1 2 18Z"/>'],
 OKX:['#020303','<path fill="#fafafa" d="M1 2h7v7H1zm14 0h7v7h-7zM8 9h7v7H8zm-7 7h7v7H1zm14 0h7v7h-7z"/>'],
 Deribit:['#103d39','<path fill="#35e6c0" d="M2 3h12l7 7H9zM2 21h12l7-7H9z"/>'],
 Binance:['#2b2515','<path fill="#ffce41" d="m12 0 7 7-3 3-4-4-4 4-3-3zm0 24-7-7 3-3 4 4 4-4 3 3zM0 12l3-3 3 3-3 3zm18 0 3-3 3 3-3 3zm-9 0 3-3 3 3-3 3z"/>'],
 DefiLlama:['#183155','<path fill="#6dafff" d="M3 2h3l3 6h6l3-6h3v12l-4 7H7l-4-7z"/><path fill="#daeeff" d="m7 14 5-3 5 3-1 5H8Z"/><path fill="#183155" d="M10 14h4l-2 2z"/>'],
 'Alternative.me':['#392b16','<path stroke="#ffbe60" fill="none" stroke-width="2.5" d="M3 18a10 10 0 0 1 18 0M12 17l5-8"/><circle cx="12" cy="17" r="2.5" fill="#ffbe60"/>'],
 'mempool.space':['#17304b','<path fill="#66acff" d="M2 7h5v13H2zm7 4h5v9H9zm7-8h5v17h-5z"/>'],
 Blockstream:['#0d3449','B'],ECB:['#263b72','€'],CoinPaprika:['#9b3849','P'],Bitstamp:['#0e7448','b']
}
function badge(v){
 const [bg,d]=badges[v]
 return '<span aria-hidden="true" class="logo" style="background:'+bg+'">'+(d.startsWith('<')?'<svg viewBox="0 0 24 24">'+d+'</svg>':d)+'</span>'
}
function paintChart(rows,at,live=false){
 const prices=rows.flatMap(d=>d.slice(1)),min=Math.min(...prices),max=Math.max(...prices)
 const y=v=>222-(v-min)/(max-min||1)*190
 const last=rows.at(-1)[4],Y=y(last)
 let s='<defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#49e8b6" stop-opacity=".14"/><stop offset="1" stop-color="#49e8b6" stop-opacity="0"/></linearGradient></defs>'
 for(let i=0;i<10;i++)s+='<path stroke="#879a9b" opacity=".105" d="M'+(i*65)+' 12v226 M0 '+(i*24+23)+'h660" />'
 let coords=[]
 rows.forEach(([t,o,h,l,c],i)=>{
  const x=8+i*573/(rows.length-1),color=c>=o?'#5ce7b7':'#647a88'
  coords.push(x+','+y(c))
  s+='<path stroke="'+color+'" stroke-width="1.15" d="M'+x+' '+y(h)+'V'+y(l)+'"/><rect rx=".75" x="'+(x-2.85)+'" y="'+y(Math.max(o,c))+'" width="5.7" height="'+Math.max(1.8,Math.abs(y(c)-y(o)))+'" fill="'+color+'"/>'
 })
 s+='<polygon points="8,240 '+coords.join(' ')+' 581,240" fill="url(#area)"/><path d="M0 '+Y+'H600" stroke="#73ffd2" stroke-dasharray="3 4" opacity=".52"/><rect x="594" y="'+(Y-11)+'" width="76" height="22" rx="4" fill="#64ecbd"/><text x="632" y="'+(Y+4)+'" fill="#10211a" text-anchor="middle" font-family="Consolas,monospace" font-size="12" font-weight="bold">'+last.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</text>'
 $('chart').innerHTML=s
 $('chartinfo').textContent='BTC-USD  /  1H  ·  COINBASE  ·  '+(live?'':'SNAPSHOT  ')+at.slice(0,16).replace('T',' ')+' UTC'
}
paintChart(chart.series,chart.at)
const mobile=matchMedia('(max-width:760px)')
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem('opentape')||'[]').filter(id=>endpoints.some(e=>e.id===id)))}catch{}
let cat='All',onlySaved=false,lang='Python',selected=endpoints.find(e=>e.id===location.hash.slice(1))||endpoints[0],collapsed=mobile.matches&&!location.hash
let timer,request
function toast(message){
 const t=$('toast')
 t.textContent=message
 if($('connect').open)$('connect').append(t);else document.body.append(t)
 t.className='visible';clearTimeout(timer);timer=setTimeout(()=>t.className='',1900)
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function highlight(code){
 return esc(code).replace(/"(?:\\.|[^"\\])*"|'[^'\n]*'|\b(?:from|import|with|as|print|const|await|if|throw|new|curl|true|false|null)\b|\b\d+(?:\.\d+)?\b/g,(m,i,s)=>{
 const cls=/^['"]/.test(m)?(s[i+m.length]===':'?'key':'str'):/^\d/.test(m)?'num':'kw'
 return '<span class="'+cls+'">'+m+'</span>'
 })
}
const examples=e=>({
 Python:'import json, urllib.request\n\nurl = "'+e.url+'"\nwith urllib.request.urlopen(url, timeout=15) as r:\n    print(json.load(r))',
 JavaScript:'const res = await fetch("'+e.url+'");\nif (!res.ok) throw new Error(res.statusText);\nconsole.log(await res.json());',
 cURL:"curl -fsSL --max-time 15 '"+e.url+"'"
})
const prompt=e=>'Use OpenTape market_get with id "'+e.id+'". Check '+e.field+' and explain the latest reading with units, source URL and UTC time. '+e.guide+' If the request fails, report the error.'
function copyButton(id,label){return '<button class="copy" data-copy="'+id+'" aria-label="Copy '+label+'" title="Copy '+label+'">'+icon('copy')+'</button>'}
function showCode(){
 $('tabs').innerHTML=Object.keys(examples(selected)).map(l=>'<button data-lang="'+l+'" aria-pressed="'+(lang===l)+'">'+l+'</button>').join('')+copyButton('code','code')
 $('code').innerHTML=highlight(examples(selected)[lang])
}
function showDetails(){
 request?.abort()
 const e=selected
 $('details').innerHTML='<div class="sidehead">'+badge(e.provider)+'<h2>'+e.name+'</h2><a class="docs" target="_blank" rel="noopener" href="'+e.docs+'">Docs '+icon('up')+'</a><button class="mobile" data-collapse aria-label="Close details">'+icon('close')+'</button></div><p>'+e.description+'</p>'+
 '<div class="url"><span>GET</span><a href="'+e.url+'" title="'+e.url+'" id="endpoint" target="_blank" rel="noopener">'+esc(e.url)+'</a>'+copyButton('endpoint','URL')+'</div>'+
 '<div class="codebox"><div class="tabs" id="tabs"></div><pre id="code"></pre></div>'+
 '<button class="primary" id="run">'+icon('run')+'Run request</button>'+
 '<div class="resp"><div class="resphead">Response <small id="status" role="status"></small><span id="jsoncopy"></span></div><div class="hint" id="hint"><code>'+esc(e.field)+'</code>'+e.guide+'</div><pre hidden id="result" tabindex="0"></pre></div>'+
 '<div class="bottom"><button data-copy="prompt" id="copyai">'+icon('terminal')+'Copy AI prompt</button><button data-copy="share">'+icon('link')+'Share</button><span>Checked '+e.checked.slice(0,10)+'</span></div>'
 $('prompt').textContent=prompt(e)
 showCode()
 $('run').onclick=run
}
function setHash(id){
 try{history.replaceState(null,'',location.pathname+location.search+(id?'#'+id:''))}catch{location.hash=id}
}
function render(scroll=false){
 const q=$('query').value.toLowerCase().trim().split(/\s+/),p=$('provider').value
 const hits=endpoints.filter(e=>(!onlySaved||saved.has(e.id))&&(cat==='All'||e.category===cat)&&(!p||p===e.provider)&&q.every(w=>[e.id,e.provider,e.name,e.description,e.category,e.url,e.guide].join(' ').toLowerCase().includes(w)))
 $('savedcount').textContent=saved.size
 $('saved').setAttribute('aria-pressed',onlySaved)
 $('count').textContent=hits.length
 $('providerlabel').textContent=p||'All providers'
 $('filters').innerHTML=['All','Spot','Futures','On-chain','DeFi','Insights'].map(n=>'<button data-cat="'+n+'" aria-pressed="'+(cat===n)+'">'+n+'</button>').join('')
 const details=$('details')
 if(!hits.includes(selected)){selected=hits[0]||endpoints[0];setHash('');collapsed=mobile.matches}
 const opened=hits.length&&!(mobile.matches&&collapsed)
 details.hidden=!opened
 if(details.parentElement===$('list'))document.querySelector('.desk').append(details)
 $('list').innerHTML=hits.map(e=>'<div class="entry '+(e===selected&&opened?'active':'')+'" id="row-'+e.id+'"><button class="endpoint" aria-pressed="'+!!(e===selected&&opened)+'" data-id="'+e.id+'">'+badge(e.provider)+e.name+'</button><span class="source">'+e.provider+'</span><span class="tag '+e.category.toLowerCase()+'">'+e.category+'</span><button class="bookmark" data-save="'+e.id+'" aria-pressed="'+saved.has(e.id)+'" aria-label="Save '+e.provider+' '+e.name+'">'+icon('save')+'</button></div>').join('')||'<div class="empty">'+(onlySaved&&!saved.size?'Use the bookmark icon to save an endpoint.':'No matching endpoints.')+'<button data-reset>Show all endpoints</button></div>'
 if(!opened){request?.abort();return}
 if(mobile.matches)$('row-'+selected.id).after(details)
 if(details.dataset.item!==selected.id){details.dataset.item=selected.id;showDetails()}
 if(scroll&&mobile.matches)$('row-'+selected.id).scrollIntoView({block:'start'})
}
let responseText=''
async function run(){
 const e=selected,runBtn=$('run'),result=$('result'),status=$('status')
 const ctrl=request=new AbortController()
 const timeout=setTimeout(()=>ctrl.abort(),15000),start=performance.now()
 $('hint').hidden=true;$('jsoncopy').innerHTML='';result.hidden=true;status.className=''
 runBtn.disabled=true;runBtn.textContent='Requesting…';status.textContent='Waiting for '+e.provider
 try{
  const res=await fetch(e.url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
  if(!res.ok)throw Error('HTTP '+res.status)
  const data=await res.json()
  if(data.error?.length||data.error?.message||data.code&&data.code!=='0')throw Error('Provider error. Check the source URL.')
  if(ctrl!==request)return
  responseText=JSON.stringify(data,null,2)
  result.innerHTML=highlight(responseText.slice(0,5000))+(responseText.length>5000?'\n… Preview limited. Copy for full JSON.':'')
  status.textContent=res.status+' OK · '+Math.round(performance.now()-start)+' ms'
  $('jsoncopy').innerHTML=copyButton('json','full JSON')
  if(e.id==='btc-candles'&&data.length>=66)paintChart(data.slice(0,66).reverse().map(([t,l,h,o,c])=>[t,o,h,l,c]),new Date().toISOString(),true)
 }catch(err){
  status.className='failed';status.textContent=ctrl.signal.aborted?'Timed out':err instanceof TypeError?'Network error':err.message
  result.textContent='Could not retrieve data from '+e.provider+'. Check provider availability or try the cURL command in a terminal.'
 }finally{
  clearTimeout(timeout);runBtn.disabled=false;runBtn.innerHTML=icon('run')+'Run request';result.hidden=false
 }
}
function reset(){cat='All';onlySaved=false;$('query').value='';$('provider').value='';render()}
for(const p of [...new Set(endpoints.map(e=>e.provider))].sort())$('provider').add(new Option(p,p))
$('query').oninput=$('provider').onchange=()=>render()
$('saved').onclick=()=>{onlySaved=!onlySaved;cat='All';$('query').value='';$('provider').value='';render()}
$('path').oninput=()=>{$('config').textContent=JSON.stringify({mcpServers:{opentape:{command:'node',args:[$('path').value.trim()||$('path').placeholder,'mcp']}}},null,2)}
$('agent').onclick=()=>{$('path').oninput();$('prompt').textContent=prompt(selected);$('connect').showModal()}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!$('connect').open&&e.target!==$('query')){e.preventDefault();$('query').focus()}})
document.addEventListener('click',async event=>{
 const el=event.target.closest('button')
 if(!el)return
 const d=el.dataset
 if('close' in d)$('connect').close()
 if('collapse' in d){collapsed=true;setHash('');render()}
 if('reset' in d)reset()
 if(d.cat){cat=d.cat;render()}
 if(d.id){
  collapsed=mobile.matches&&selected.id===d.id&&!collapsed
  selected=endpoints.find(e=>e.id===d.id);setHash(collapsed?'':d.id);render(true)
 }
 if(d.save){
  if(saved.has(d.save))saved.delete(d.save);else saved.add(d.save)
  try{localStorage.setItem('opentape',JSON.stringify([...saved]))}catch{toast('Saved for this session')}
  render()
 }
 if(d.lang){lang=d.lang;showCode()}
 if(d.copy){
  const value=d.copy==='share'?(location.protocol==='file:'?'https://github.com/nekt0/free-trading-apis#'+selected.id:location.href.split('#')[0]+'#'+selected.id):d.copy==='json'?responseText:$(d.copy).textContent
  try{
   await navigator.clipboard.writeText(value)
   const old=el.innerHTML
   el.innerHTML='✓ Copied';setTimeout(()=>{el.innerHTML=old},1150)
  }catch{toast('Clipboard unavailable. Select the text to copy.')}
 }
})
mobile.addEventListener('change',()=>{collapsed=false;render()})
window.addEventListener('hashchange',()=>{const e=endpoints.find(e=>e.id===location.hash.slice(1));if(e){selected=e;collapsed=false;reset();render(true)}})
render(!!location.hash)
