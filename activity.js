(function(){
const g=id=>document.getElementById(id);
const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const T=d=>new Date(d+'T12:00:00').getTime();
const DAY=864e5,r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const AC=()=>{S.act=S.act||{};const a=S.act;a.steps=a.steps||{};a.dist=a.dist||{};a.gps=a.gps||[];if(a.auto===undefined)a.auto=true;if(!a.goal)a.goal=10000;if(!a.stride)a.stride=0;return a;};
const useMi=()=>S.unit==='lb',dU=()=>useMi()?'mi':'km';
const toU=m=>useMi()?m/1609.344:m/1000,fromU=v=>useMi()?v*1609.344:v*1000;
const st={date:dk(Date.now()),metric:'steps',range:7,type:'walk'};
const stride=()=>{const a=AC();if(a.stride>0)return a.stride;const h=S.profile&&parseFloat(S.profile.hcm);return h?0.413*h:0;};
const estDist=d=>{const s=stride();return s?(AC().steps[d]||0)*s/100:null;};
const dayDist=d=>{const m=AC().dist[d];if(m>0)return{m,man:true};return{m:estDist(d),man:false};};
const gpsDay=d=>AC().gps.filter(s=>dk(s.date)===d).reduce((t,s)=>t+s.dist,0);
const fmtDur=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
const fmtPace=sec=>{if(!isFinite(sec)||sec<=0)return'--';const m=Math.floor(sec/60),s=Math.round(sec%60);return(s===60?m+1:m)+':'+String(s===60?0:s).padStart(2,'0');};
const ICON={walk:'🚶',run:'🏃',bike:'🚴'},NAME={walk:'Walk',run:'Run',bike:'Bike'};
const css=document.createElement('style');
css.textContent='.aseg{display:flex;gap:6px}.aseg button{flex:1}.aseg button.on{background:var(--ac);font-weight:600}.big{font-size:34px;font-weight:700}.bar{height:10px;background:var(--card2);border-radius:5px;overflow:hidden;margin-top:8px}.bar i{display:block;height:100%;background:var(--ok)}';
document.head.appendChild(css);

window.actDate=v=>{if(v){st.date=v;render();}};
window.actGoal=v=>{AC().goal=Math.max(1,parseInt(v)||10000);save();render();};
window.actSteps=sg=>{const v=parseInt(g('asv').value);if(!v||v<=0){alert('Enter a number of steps.');return;}const a=AC(),c=a.steps[st.date]||0,n=Math.max(0,c+sg*v);if(n)a.steps[st.date]=n;else delete a.steps[st.date];save();render();};
window.actDist=sg=>{const v=parseFloat(g('adv').value);if(!v||v<=0){alert('Enter a distance.');return;}const a=AC(),c=a.dist[st.date]||0,n=Math.max(0,c+sg*fromU(v));if(n>=1)a.dist[st.date]=n;else delete a.dist[st.date];save();render();};
window.actDistClear=()=>{delete AC().dist[st.date];save();render();};
window.actStride=v=>{const x=parseFloat(v);AC().stride=x>0?(useMi()?x*2.54:x):0;save();render();};
window.actMetric=m=>{st.metric=m;render();};
window.actRange=n=>{st.range=n;render();};
window.actType=t=>{if(!G){st.type=t;render();}};
window.actAuto=v=>{AC().auto=!!v;save();};
window.actDelS=id=>{if(confirm('Delete this session?')){const a=AC();a.gps=a.gps.filter(s=>s.id!==id);save();render();}};

let G=null,WL=null;
const LIM={walk:{stop:.5,go:.65,max:6},run:{stop:1,go:1.3,max:10},bike:{stop:1.5,go:2,max:25}};
const hav=(a,b)=>{const R=6371000,t=x=>x*Math.PI/180,dl=t(b.lat-a.lat),dn=t(b.lon-a.lon),q=Math.sin(dl/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(q)));};
const runMs=()=>G.acc+(G.runStart?Date.now()-G.runStart:0);
async function lock(){try{if(navigator.wakeLock)WL=await navigator.wakeLock.request('screen');}catch(e){}}
function unlock(){try{if(WL){WL.release();WL=null;}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(G&&document.visibilityState==='visible')lock();});
function onErr(e){if(!G)return;if(e.code===1){alert('Location permission denied. Allow location for this app in iPhone Settings > Privacy & Security > Location Services.');killG();render();}else G.weak=true;}
function onPos(p){if(!G)return;const c=p.coords,t=p.timestamp||Date.now();
if(c.accuracy>30){G.weak=true;return;}G.weak=false;
const pt={t,lat:c.latitude,lon:c.longitude};G.win.push(pt);G.win=G.win.filter(x=>t-x.t<=8000);
if(!G.last){G.last=pt;return;}
if(G.paused){checkAuto();return;}
const d=hav(G.last,pt),dt=(t-G.last.t)/1000;if(dt<=0)return;
if(d>=Math.max(3,c.accuracy*0.5)){if(d/dt<=LIM[G.type].max)G.dist+=d;G.last=pt;}
checkAuto();}
function checkAuto(){if(!G||!AC().auto)return;const w=G.win;if(w.length<2)return;const a=w[0],b=w[w.length-1],span=(b.t-a.t)/1000;if(span<3)return;
const disp=hav(a,b),sp=disp/span,L=LIM[G.type],now=Date.now();
if(!G.paused){if(sp<L.stop){if(!G.slow)G.slow=now;else if(now-G.slow>=6000)pauseG(true);}else G.slow=0;}
else if(G.auto){if(sp>=L.go&&disp>=6){G.fast++;if(G.fast>=2)resumeG();}else G.fast=0;}}
function pauseG(auto){if(!G||G.paused)return;G.acc+=Math.max(0,Date.now()-G.runStart-(auto?6000:0));G.runStart=0;G.paused=true;G.auto=!!auto;G.slow=0;G.fast=0;render();}
function resumeG(){if(!G||!G.paused)return;G.paused=false;G.auto=false;G.runStart=Date.now();G.last=G.win[G.win.length-1]||null;G.slow=0;G.fast=0;render();}
function killG(){if(!G)return;try{navigator.geolocation.clearWatch(G.id);}catch(e){}clearInterval(G.tick);unlock();G=null;}
window.actStart=()=>{if(G)return;if(!navigator.geolocation){alert('Location is not available on this device.');return;}
G={type:st.type,acc:0,runStart:Date.now(),dist:0,last:null,win:[],paused:false,auto:false,slow:0,fast:0,weak:false,startTs:Date.now()};
G.id=navigator.geolocation.watchPosition(onPos,onErr,{enableHighAccuracy:true,maximumAge:0,timeout:20000});
G.tick=setInterval(tick,1000);lock();render();};
window.actPause=()=>{if(!G)return;G.paused?resumeG():pauseG(false);};
window.actStop=()=>{if(!G)return;const sec=Math.round(runMs()/1000),dist=G.dist,type=G.type,ts=G.startTs;killG();
if(sec<5&&dist<10){alert('Session too short to save.');render();return;}
AC().gps.push({id:uid(),date:ts,type,dur:sec,dist:Math.round(dist)});save();render();};
window.actDiscard=()=>{if(G&&confirm('Discard this session?')){killG();render();}};
function tick(){if(!G)return;checkAuto();if(!G)return;const sec=runMs()/1000,du=toU(G.dist);
const set=(id,v)=>{const e=g(id);if(e)e.textContent=v;};
set('gT',fmtDur(sec));set('gD',r2(du)+' '+dU());
set('gP',G.type==='bike'?(sec>0?r1(du/(sec/3600)):0)+' '+dU()+'/h':(du>0.01?fmtPace(sec/du)+' /'+dU():'-- /'+dU()));
set('gS',G.paused?(G.auto?'Auto-paused (you stopped)':'Paused'):G.weak?'Weak GPS signal - waiting for a better fix':'Tracking');}

function bars(){const n=st.range,days=[];for(let i=n-1;i>=0;i--)days.push(dk(Date.now()-i*DAY));
const m=st.metric,val=d=>m==='steps'?(AC().steps[d]||0):m==='dist'?toU(dayDist(d).m||0):toU(gpsDay(d));
const v=days.map(val),goal=m==='steps'?AC().goal:0,hi=Math.max(...v,goal,m==='steps'?100:0.1)*1.1;
const W=320,H=170,pl=36,pr=8,pt=8,pb=22,bw=(W-pl-pr)/n,y=x=>pt+(1-x/hi)*(H-pt-pb);
const fd=d=>new Date(T(d)).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const lab=x=>m==='steps'?(x>=1000?Math.round(x/100)/10+'k':Math.round(x)):r1(x);
const tot=v.reduce((a,b)=>a+b,0),days0=v.filter(x=>x>0).length;
return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block"><line x1="${pl}" y1="${y(0)}" x2="${W-pr}" y2="${y(0)}" stroke="#2a2a33"/>
${goal?`<line x1="${pl}" y1="${y(goal)}" x2="${W-pr}" y2="${y(goal)}" stroke="#2ecc71" stroke-dasharray="4 3"/>`:''}
${v.map((x,i)=>x>0?`<rect x="${pl+i*bw+bw*0.15}" y="${y(x)}" width="${bw*0.7}" height="${y(0)-y(x)}" rx="2" fill="${m==='steps'&&x>=goal?'#2ecc71':'#4f8cff'}"/>`:'').join('')}
<text x="2" y="${y(hi/1.1)+4}" fill="#8b8b98" font-size="10">${lab(hi/1.1)}</text><text x="2" y="${y(0)+4}" fill="#8b8b98" font-size="10">0</text>
<text x="${pl}" y="${H-6}" fill="#8b8b98" font-size="10">${fd(days[0])}</text><text x="${W-pr}" y="${H-6}" fill="#8b8b98" font-size="10" text-anchor="end">${fd(days[n-1])}</text></svg>
<div class="mut" style="margin-top:6px">${m==='steps'?'Total '+Math.round(tot).toLocaleString()+' steps · avg '+Math.round(tot/n).toLocaleString()+'/day · green dashed = goal':'Total '+r1(tot)+' '+dU()+' · avg '+r2(tot/n)+' '+dU()+'/day'}${m==='dist'?'<br>Estimated distance is based on your step length; manual distances override it.':''}</div>`;}

function gpsCard(){const a=AC();
if(!G)return `<div class="card"><h2>GPS session</h2><div class="aseg" style="margin-top:10px">${['walk','run','bike'].map(t=>`<button class="${st.type===t?'on':''}" onclick="actType('${t}')">${ICON[t]} ${NAME[t]}</button>`).join('')}</div>
<button class="g w" style="margin-top:10px" onclick="actStart()">Start ${NAME[st.type].toLowerCase()}</button>
<label class="row sp" style="margin-top:12px"><span>Auto-pause when I stop</span><input type="checkbox" style="width:24px;height:24px" ${a.auto?'checked':''} onchange="actAuto(this.checked)"></label>
<div class="mut" style="margin-top:8px">Keep the app open with the screen on. GPS sessions are saved separately and do not add steps. Tracking stops if the phone locks or you leave the app.</div></div>`;
return `<div class="card"><div class="row sp"><h2>${ICON[G.type]} ${NAME[G.type]} in progress</h2><span class="mut" id="gS"></span></div>
<div class="row sp" style="margin-top:12px"><div><div class="big" id="gT">0:00</div><div class="mut">moving time</div></div><div style="text-align:right"><div class="big" id="gD">0 ${dU()}</div><div class="mut" id="gP"></div></div></div>
<div class="row" style="margin-top:12px"><button class="w" onclick="actPause()">${G.paused?'Resume':'Pause'}</button><button class="g w" onclick="actStop()">Stop & save</button></div>
<button class="d w" style="margin-top:8px" onclick="actDiscard()">Discard</button>
<div class="mut" style="margin-top:8px">Auto-pause is ${a.auto?'on':'off'}.</div></div>`;}

window.actView=function(){const a=AC(),u=dU(),today=dk(Date.now()),cur=a.steps[st.date]||0,pct=Math.min(100,cur/a.goal*100),dd=dayDist(st.date),gd=gpsDay(st.date),sl=stride();
const strideShow=a.stride>0?(useMi()?r1(a.stride/2.54):r1(a.stride)):'';
const distTxt=dd.m!=null?`<div class="big">${r2(toU(dd.m))} <span style="font-size:16px" class="mut">${u}</span></div><div class="mut">${dd.man?'Manual distance (overrides step estimate)':'Estimated from steps'}</div>`:`<div class="mut">Add your height in Profile, or enter a step length below, to estimate distance from steps.</div>`;
const rb=(arr,k,fn)=>arr.map(r=>`<button class="chip ${st[k]===r[0]?'on':''}" onclick="${fn}(${typeof r[0]==='string'?"'"+r[0]+"'":r[0]})">${r[1]}</button>`).join('');
const sess=a.gps.slice().sort((x,y)=>y.date-x.date).slice(0,40).map(s=>{const du=toU(s.dist),sp=s.type==='bike'?(s.dur>0?r1(du/(s.dur/3600))+' '+u+'/h':'--'):(du>0.01?fmtPace(s.dur/du)+' /'+u:'--');
return `<div class="card row sp" style="padding:10px"><span><b>${ICON[s.type]||''} ${NAME[s.type]||s.type} · ${r2(du)} ${u}</b><div class="mut">${new Date(s.date).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})} ${new Date(s.date).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})} · ${fmtDur(s.dur)} · ${sp}</div></span><button class="d" onclick="actDelS('${s.id}')">✕</button></div>`;}).join('');
return `<div class="card"><div class="row sp"><h2>Day</h2><input type="date" value="${st.date}" max="${today}" style="width:160px" onchange="actDate(this.value)"></div></div>
<div class="card"><div class="row sp"><h2>Steps</h2><span class="row"><span class="mut">Goal</span><input type="number" inputmode="numeric" style="width:90px" value="${a.goal}" onchange="actGoal(this.value)"></span></div>
<div class="big" style="margin-top:8px">${cur.toLocaleString()} <span style="font-size:16px" class="mut">/ ${a.goal.toLocaleString()}</span></div><div class="bar"><i style="width:${pct}%"></i></div>
<div class="row" style="margin-top:12px"><input id="asv" type="number" inputmode="numeric" placeholder="steps"><button class="p" onclick="actSteps(1)">Add</button><button onclick="actSteps(-1)">Remove</button></div>
<div class="mut" style="margin-top:6px">Adds to or removes from the total for the selected day. It does not overwrite it.</div></div>
<div class="card"><h2>Distance</h2><div style="margin-top:8px">${distTxt}</div>
<div class="row" style="margin-top:12px"><input id="adv" type="number" inputmode="decimal" step="0.01" placeholder="${u}"><button class="p" onclick="actDist(1)">Add</button><button onclick="actDist(-1)">Remove</button></div>
${dd.man?`<button class="w" style="margin-top:8px" onclick="actDistClear()">Clear manual distance (use estimate)</button>`:''}
<div class="row sp" style="margin-top:12px"><span>Step length (${useMi()?'in':'cm'})</span><input type="number" inputmode="decimal" step="0.1" style="width:100px" value="${strideShow}" placeholder="${sl?(useMi()?r1(sl/2.54):r1(sl)):'auto'}" onchange="actStride(this.value)"></div>
<div class="mut" style="margin-top:6px">Leave blank to use 0.413 × your Profile height${sl&&!a.stride?' ('+(useMi()?r1(sl/2.54)+' in':r1(sl)+' cm')+')':''}.</div>
${gd>0?`<div class="mut" style="margin-top:8px">GPS sessions this day: ${r2(toU(gd))} ${u} (kept separate from steps)</div>`:''}</div>
${gpsCard()}
<div class="card"><div class="row sp" style="margin-bottom:8px"><h2>Trend</h2><span class="row" style="gap:4px">${rb([[7,'7D'],[30,'30D'],[90,'90D']],'range','actRange')}</span></div>
<div class="row" style="gap:4px;margin-bottom:8px">${rb([['steps','Steps'],['dist','Distance'],['gps','GPS']],'metric','actMetric')}</div>${bars()}</div>
<h2 style="margin:16px 0 8px">GPS sessions</h2>${sess||'<div class="mut">No GPS sessions yet.</div>'}`;};
})();