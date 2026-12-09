(function(){
const g=id=>document.getElementById(id);
const PF=()=>{S.profile=S.profile||{name:'',photo:'',sex:'',age:'',hcm:'',act:1.375,goal:'maintain',pace:0.5,perWeek:4};if(S.profile.sex!=='male'&&S.profile.sex!=='female')S.profile.sex='';return S.profile;};
const r1=x=>Math.round(x*10)/10;
const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const ACT=[[1.2,'Sedentary (desk job, little exercise)'],[1.375,'Lightly active (1-3 workouts/week)'],[1.55,'Moderately active (3-5 workouts/week)'],[1.725,'Very active (6-7 workouts/week)']];
const paces=()=>{const P=PF(),lb=S.unit==='lb';return P.goal==='lose'?(lb?[0.5,1,1.5,2]:[0.25,0.5,0.75,1]):P.goal==='gain'?(lb?[0.25,0.5,1]:[0.1,0.25,0.5]):[];};
const SPD={male:[[25,3.04],[35,3.2],[45,3.2],[55,3.2],[65,3.0],[75,2.82],[85,2.17]],female:[[25,3.0],[35,3.0],[45,3.11],[55,2.93],[65,2.77],[75,2.53],[85,2.10]]};
const REF={male:3.16,female:3.01};
function tabSpeed(sex,age){const t=SPD[sex],a=Math.min(85,Math.max(25,age));for(let i=0;i<t.length-1;i++){if(a<=t[i+1][0]){const f=(a-t[i][0])/(t[i+1][0]-t[i][0]);return t[i][1]+f*(t[i+1][1]-t[i][1]);}}return t[t.length-1][1];}
function walkMph(){const P=PF();if(!P.sex||!P.age||!P.hcm)return null;const h=0.413*(P.hcm/100)*116.65*60/1609.344,f=tabSpeed(P.sex,P.age)/REF[P.sex];return Math.min(4.5,Math.max(1.5,h*f));}
window.swWalkMph=walkMph;
const css=document.createElement('style');
css.textContent='nav button{font-size:9.5px!important}.pf label{display:block;color:var(--mut);font-size:13px;margin:10px 0 4px}.seg{display:flex;gap:6px}.seg button{flex:1}.seg button.on{background:var(--ac);font-weight:600}.est{font-size:28px;font-weight:700}.av{width:112px;height:112px;border-radius:50%;background:var(--card2) center/cover no-repeat;border:3px solid var(--ac);display:flex;align-items:center;justify-content:center;font-size:48px;margin:0 auto 10px}';
document.head.appendChild(css);
window.pfSet=(k,v)=>{const P=PF();if(['age','act','pace','perWeek'].includes(k))v=parseFloat(v)||0;P[k]=v;if(k==='goal'){const p=paces();P.pace=p.length?p[1]||p[0]:0;}save();render();};
window.pfName=v=>{PF().name=v.trim();save();render();};
window.pfPhoto=ev=>{const f=ev.target.files[0];if(!f)return;const rd=new FileReader();
rd.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=256;
c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,256,256);PF().photo=c.toDataURL('image/jpeg',0.85);save();render();};
im.onerror=()=>alert('Could not read that image.');im.src=rd.result;};rd.readAsDataURL(f);};
window.pfPhotoDel=()=>{if(confirm('Remove profile picture?')){PF().photo='';save();render();}};
window.pfHt=()=>{const P=PF();if(S.unit==='lb'){const f=parseFloat(g('hf').value)||0,i=parseFloat(g('hi').value)||0;P.hcm=f||i?Math.round((f*12+i)*2.54*10)/10:'';}else P.hcm=parseFloat(g('hc').value)||'';save();render();};
window.pfWeight=v=>{const w=parseFloat(v);if(!w||w<=0)return;S.weight=S.weight||{log:[],goal:0};const d=dk(Date.now());S.weight.log=S.weight.log.filter(e=>e.d!==d);S.weight.log.push({d,w});S.weight.log.sort((a,b)=>a.d<b.d?-1:1);save();render();};
window.pfTarget=v=>{S.weight=S.weight||{log:[],goal:0};S.weight.goal=Math.max(0,parseFloat(v)||0);save();render();};
function est(){const P=PF(),L=(S.weight&&S.weight.log)||[];if(!P.sex||!P.age||!P.hcm||!L.length)return null;
const w=L[L.length-1].w,wkg=S.unit==='lb'?w/2.20462:w,wlb=wkg*2.20462;
const base=10*wkg+6.25*P.hcm-5*P.age,bmr=P.sex==='male'?base+5:base-161,tdee=bmr*P.act;
const k=(S.unit==='lb'?3500:7700)/7,delta=P.goal==='lose'?-P.pace*k:P.goal==='gain'?P.pace*k:0;
const floor=P.sex==='male'?1500:1200;let cal=Math.round((tdee+delta)/10)*10,floored=false;if(cal<floor){cal=floor;floored=true;}
const p=Math.round(0.8*wlb),f=Math.round(cal*0.25/9),c=Math.max(0,Math.round((cal-p*4-f*9)/4));
return {bmr:Math.round(bmr),tdee:Math.round(tdee),delta:Math.round(delta),cal,p,c,f,floored};}
window.pfApply=()=>{const e=est();if(!e)return;S.food=S.food||{goal:{},log:{},mine:[]};S.food.goal={cal:e.cal,p:e.p,c:e.c,f:e.f};save();alert('Food goals updated: '+e.cal+' cal, '+e.p+'P / '+e.c+'C / '+e.f+'F.');render();};
function weekCount(){const d=new Date(),s=new Date(d.getFullYear(),d.getMonth(),d.getDate()-((d.getDay()+6)%7)).getTime();return S.history.filter(h=>h.date>=s).length;}
function view(){const P=PF(),u=S.unit,lb=u==='lb',L=(S.weight&&S.weight.log)||[],cur=L.length?L[L.length-1].w:'',tg=(S.weight&&S.weight.goal)||'';
let hh='';if(lb){const ti=P.hcm?P.hcm/2.54:0;let ft=ti?Math.floor(ti/12):'',inn=ti?Math.round(ti%12):'';if(inn===12){ft+=1;inn=0;}
hh=`<div class="row"><input id="hf" type="number" placeholder="ft" value="${ft}" onchange="pfHt()"><input id="hi" type="number" placeholder="in" value="${inn}" onchange="pfHt()"></div>`;}
else hh=`<input id="hc" type="number" placeholder="cm" value="${P.hcm}" onchange="pfHt()">`;
const seg=(k,opts)=>`<div class="seg">${opts.map(o=>`<button class="${P[k]===o[0]?'on':''}" onclick="pfSet('${k}','${o[0]}')">${o[1]}</button>`).join('')}</div>`;
const pc=paces(),e=est(),wm=walkMph();
const walkCard=wm?`<div class="card"><h2>Estimated walking pace</h2><div class="row sp" style="margin-top:10px"><div><div class="est">${lb?r1(wm)+' mph':r1(wm*1.609344)+' km/h'}</div><div class="mut">comfortable pace</div></div><div style="text-align:right"><div>${(()=>{const m=60/(lb?wm:wm*1.609344),mm=Math.floor(m),ss=Math.min(59,Math.round((m-mm)*60));return mm+':'+String(ss).padStart(2,'0');})()} per ${lb?'mile':'km'}</div></div></div><div class="mut" style="margin-top:8px">Based on your height (step length 0.413 × height at about 117 steps per minute), adjusted for how typical walking speed changes with your age and sex. This is an estimate, not a measurement. It will also be used for calorie estimates later.</div></div>`:'<div class="card mut">Add your sex, age and height to see an estimated walking pace.</div>';
let out='';
if(e){out=`<div class="card"><h2>Your estimates</h2><div class="row sp" style="margin-top:10px"><div><div class="est">${e.cal}</div><div class="mut">calories / day target</div></div><div style="text-align:right"><div>${e.tdee} maintenance</div><div class="mut">${e.bmr} at rest (BMR)</div></div></div>
<div class="mut" style="margin-top:8px">Suggested macros: ${e.p} g protein · ${e.c} g carbs · ${e.f} g fat</div>${e.floored?'<div class="mut" style="color:#ffb020;margin-top:6px">Target raised to a minimum safe floor. Choose a slower pace or talk to a doctor or dietitian.</div>':''}
<button class="p w" style="margin-top:12px" onclick="pfApply()">Apply to my Food goals</button><div class="mut" style="margin-top:8px">Uses the Mifflin-St Jeor equation and your activity level. These are estimates, not medical advice. Adjust based on how your weight trends over a few weeks.</div></div>`;}
else out='<div class="card mut">Fill in sex, age, height, current weight and activity level to see calorie and macro estimates.</div>';
const avatar=`<div class="card" style="text-align:center"><div class="av" style="${P.photo?`background-image:url(${P.photo})`:''}" onclick="document.getElementById('pfile').click()">${P.photo?'':'👤'}</div>
<input id="pfile" type="file" accept="image/*" style="display:none" onchange="pfPhoto(event)">
<div class="row" style="justify-content:center"><button onclick="document.getElementById('pfile').click()">${P.photo?'Change photo':'Add photo'}</button>${P.photo?'<button class="d" onclick="pfPhotoDel()">Remove</button>':''}</div>
<input placeholder="Your name (optional)" value="${esc(P.name||'')}" onchange="pfName(this.value)" style="margin-top:12px;text-align:center"></div>`;
const settings=`<h2 style="margin:18px 0 8px">App settings</h2><div class="card"><div class="row sp"><span>Units</span><select style="width:90px" onchange="S.unit=this.value;save();render()"><option ${S.unit=='lb'?'selected':''}>lb</option><option ${S.unit=='kg'?'selected':''}>kg</option></select></div>
<div class="mut" style="margin-top:6px">Changing units does not convert past entries.</div>
<div class="row sp" style="margin-top:12px"><span>Rest timer (sec)</span><input type="number" style="width:90px" value="${S.rest}" onchange="S.rest=+this.value||90;save()"></div></div>
<h2 style="margin:18px 0 8px">Backup</h2><div class="card"><div class="row"><button class="w" onclick="exportD()">Export backup</button><button class="w" onclick="document.getElementById('imp').click()">Import</button><input id="imp" type="file" accept=".json" style="display:none" onchange="importD(event)"></div>
<div class="mut" style="margin-top:8px">The backup file includes workouts, routines, food, weight, activity and your profile (with photo). Export one regularly and save it to iCloud Drive.</div></div>`;
return `<div class="pf"><h1>Profile</h1>${avatar}<div class="card"><h2>About you</h2>
<label>Sex</label>${seg('sex',[['male','Male'],['female','Female']])}
<label>Age</label><input type="number" inputmode="numeric" value="${P.age}" placeholder="years" onchange="pfSet('age',this.value)">
<label>Height (${lb?'ft / in':'cm'})</label>${hh}
<label>Current weight (${u}) - also logs today in the Weight tab</label><input type="number" inputmode="decimal" step="0.1" value="${cur}" placeholder="${u}" onchange="pfWeight(this.value)">
<label>Activity level</label><select onchange="pfSet('act',this.value)">${ACT.map(a=>`<option value="${a[0]}" ${P.act===a[0]?'selected':''}>${a[1]}</option>`).join('')}</select></div>
${walkCard}
<div class="card"><h2>Goals</h2>
<label>Main goal</label>${seg('goal',[['lose','Lose fat'],['maintain','Maintain'],['gain','Build muscle']])}
${pc.length?`<label>Weekly pace (${u}/week)</label><select onchange="pfSet('pace',this.value)">${pc.map(x=>`<option ${P.pace===x?'selected':''}>${x}</option>`).join('')}</select>`:''}
<label>Target weight (${u}) - optional</label><input type="number" inputmode="decimal" step="0.1" value="${tg}" placeholder="${u}" onchange="pfTarget(this.value)">
<label>Workouts per week</label><input type="number" inputmode="numeric" value="${P.perWeek}" onchange="pfSet('perWeek',this.value)">
<div class="mut" style="margin-top:10px">This week: <b style="color:var(--tx)">${weekCount()} / ${P.perWeek||0}</b> workouts</div></div>${out}${settings}</div>`;}
const orig=render;
window.render=function(){PF();const isP=tab==='profile';
if(isP){tab='workout';orig();tab='profile';}else orig();
const app=g('app');
if(tab==='exercises'){const h=[...app.querySelectorAll('h2')].find(x=>x.textContent.trim()==='Settings');if(h){const c=h.nextElementSibling;h.remove();if(c)c.remove();}}
const nav=g('nav');nav.insertAdjacentHTML('beforeend',`<button class="${isP?'on':''}" onclick="tab='profile';ED=null;render()">👤<br>Profile</button>`);
if(isP){nav.querySelectorAll('button').forEach(b=>{if(b.textContent.indexOf('Profile')<0)b.classList.remove('on');});app.innerHTML=view();}};
render();
})();