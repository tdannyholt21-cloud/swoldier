(function(){
const g=id=>document.getElementById(id);
const WT=()=>{S.weight=S.weight||{log:[],goal:0};return S.weight;};
const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const T=d=>new Date(d+'T12:00:00').getTime();
const r1=x=>Math.round(x*10)/10;
const DAY=864e5;
let st={range:90,mode:'weight'};
const css=document.createElement('style');
css.textContent='nav button{font-size:10px!important;padding:8px 0!important;line-height:1.3}.chip{padding:6px 12px;font-size:13px}.chip.on{background:var(--ac)}';
document.head.appendChild(css);
window.wtAdd=()=>{const w=parseFloat(g('wv').value),d=g('wd').value;if(!w||w<=0||!d){alert('Enter a date and weight.');return;}
const x=WT();x.log=x.log.filter(e=>e.d!==d);x.log.push({d,w});x.log.sort((a,b)=>a.d<b.d?-1:1);save();render();};
window.wtDel=d=>{if(confirm('Delete this entry?')){const x=WT();x.log=x.log.filter(e=>e.d!==d);save();render();}};
window.wtGoal=v=>{WT().goal=Math.max(0,parseFloat(v)||0);save();render();};
window.wtRange=n=>{st.range=n;render();};
function trendOf(L){return L.map(e=>{const t=T(e.d),win=L.filter(x=>T(x.d)<=t&&T(x.d)>t-7*DAY);return win.reduce((a,x)=>a+x.w,0)/win.length;});}
function chart(L,tr,goal){
const cut=st.range?Date.now()-st.range*DAY:0,ix=L.map((e,i)=>i).filter(i=>T(L[i].d)>=cut);
if(ix.length<2)return '<div class="mut" style="padding:24px 0;text-align:center">Log at least 2 weigh-ins in this range to see a chart.</div>';
const vals=ix.map(i=>L[i].w).concat(ix.map(i=>tr[i]));if(goal)vals.push(goal);
let lo=Math.min(...vals),hi=Math.max(...vals);const pad=(hi-lo)*.15||1;lo-=pad;hi+=pad;
const W=320,H=170,pl=36,pr=8,pt=8,pb=22,t0=T(L[ix[0]].d),t1=T(L[ix[ix.length-1]].d);
const x=t=>pl+(t-t0)/((t1-t0)||1)*(W-pl-pr),y=v=>pt+(1-(v-lo)/(hi-lo))*(H-pt-pb);
const fd=d=>new Date(T(d)).toLocaleDateString(undefined,{month:'short',day:'numeric'});
return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block">
<line x1="${pl}" y1="${y(lo)}" x2="${W-pr}" y2="${y(lo)}" stroke="#2a2a33"/><line x1="${pl}" y1="${y(hi)}" x2="${W-pr}" y2="${y(hi)}" stroke="#2a2a33"/>
${goal?`<line x1="${pl}" y1="${y(goal)}" x2="${W-pr}" y2="${y(goal)}" stroke="#2ecc71" stroke-dasharray="4 3"/>`:''}
<polyline fill="none" stroke="#4f8cff" stroke-width="2.5" points="${ix.map(i=>x(T(L[i].d))+','+y(tr[i])).join(' ')}"/>
${ix.map(i=>`<circle cx="${x(T(L[i].d))}" cy="${y(L[i].w)}" r="2.8" fill="#8b8b98"/>`).join('')}
<text x="2" y="${y(hi)+4}" fill="#8b8b98" font-size="10">${Math.round(hi)}</text><text x="2" y="${y(lo)+4}" fill="#8b8b98" font-size="10">${Math.round(lo)}</text>
<text x="${pl}" y="${H-6}" fill="#8b8b98" font-size="10">${fd(L[ix[0]].d)}</text><text x="${W-pr}" y="${H-6}" fill="#8b8b98" font-size="10" text-anchor="end">${fd(L[ix[ix.length-1]].d)}</text></svg>
<div class="mut" style="margin-top:6px">Blue line: 7-day average. Gray dots: daily weigh-ins.${goal?' Green dashed: goal.':''}</div>`;}
function wview(){const X=WT(),L=X.log,u=S.unit,tr=trendOf(L),today=dk(Date.now());
let stats='<div class="mut">No weigh-ins yet. Add your first one above.</div>';
if(L.length){const last=L[L.length-1],ltr=tr[tr.length-1],lt=T(last.d);
let wk=null;for(let i=L.length-2;i>=0;i--){if(T(L[i].d)<=lt-7*DAY){wk=L[i];break;}}
const ch=(a,b)=>{const d=r1(a-b);return (d>0?'+':'')+d+' '+u;};
const gl=X.goal?(Math.abs(r1(last.w-X.goal))+' '+u+(last.w>X.goal?' to lose':' to gain')):'';
stats=`<div class="row sp"><div><div style="font-size:34px;font-weight:700">${last.w} <span style="font-size:16px" class="mut">${u}</span></div><div class="mut">Latest · ${new Date(lt).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</div></div><div style="text-align:right"><div>${r1(ltr)} ${u}</div><div class="mut">7-day average</div></div></div>
<div class="row sp" style="margin-top:12px"><div><div>${wk?ch(last.w,wk.w):'–'}</div><div class="mut">vs 7+ days ago</div></div><div style="text-align:center"><div>${L.length>1?ch(last.w,L[0].w):'–'}</div><div class="mut">since first entry</div></div><div style="text-align:right"><div>${gl||'–'}</div><div class="mut">goal ${X.goal||'not set'}</div></div></div>`;}
const rb=[[30,'30D'],[90,'90D'],[365,'1Y'],[0,'All']].map(r=>`<button class="chip ${st.range===r[0]?'on':''}" onclick="wtRange(${r[0]})">${r[1]}</button>`).join('');
return `<h1>Body Weight</h1><div class="card"><div class="row"><input id="wd" type="date" value="${today}" max="${today}" style="flex:1.3"><input id="wv" type="number" inputmode="decimal" step="0.1" placeholder="${u}" style="flex:1"><button class="p" onclick="wtAdd()">Add</button></div><div class="mut" style="margin-top:6px">Adding a weight for a date that already has one replaces it.</div></div>
<div class="card">${stats}</div>
<div class="card"><div class="row sp" style="margin-bottom:8px"><h2>Trend</h2><span class="row" style="gap:4px">${rb}</span></div>${chart(L,tr,X.goal)}</div>
<div class="card row sp"><span>Goal weight (${u})</span><input type="number" inputmode="decimal" step="0.1" style="width:100px" value="${X.goal||''}" placeholder="optional" onchange="wtGoal(this.value)"></div>
<h2 style="margin:16px 0 8px">Entries</h2>`+
(L.slice().reverse().map((e,k,a)=>{const prev=a[k+1],d=prev?r1(e.w-prev.w):null;return `<div class="card row sp" style="padding:10px"><span><b>${e.w} ${u}</b> ${d===null?'':`<span class="mut">(${d>0?'+':''}${d})</span>`}<div class="mut">${new Date(T(e.d)).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'})}</div></span><button class="d" onclick="wtDel('${e.d}')">✕</button></div>`;}).join('')||'');}
window.wtMode=m=>{st.mode=m;render();};
function view(){const tg=`<h1>Progress</h1><div class="row" style="margin-bottom:12px"><button class="w ${st.mode==='weight'?'p':''}" onclick="wtMode('weight')">⚖️ Weight</button><button class="w ${st.mode==='activity'?'p':''}" onclick="wtMode('activity')">👟 Activity</button></div>`;
return tg+(st.mode==='activity'&&window.actView?window.actView():wview().replace('<h1>Body Weight</h1>',''));}
const orig=render;
window.render=function(){WT();const isW=tab==='weight';
if(isW){tab='workout';orig();tab='weight';}else orig();
const nav=g('nav');
nav.insertAdjacentHTML('beforeend',`<button class="${isW?'on':''}" onclick="tab='weight';ED=null;render()">📈 Progress</button>`);
nav.querySelectorAll('button').forEach(b=>{b.innerHTML=b.textContent.replace(' ','<br>');if(isW&&b.textContent.indexOf('Progress')<0)b.classList.remove('on');});
if(isW)g('app').innerHTML=view();};
render();
})();