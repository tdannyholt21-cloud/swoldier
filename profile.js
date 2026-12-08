(function(){
const g=id=>document.getElementById(id);
const PF=()=>{S.profile=S.profile||{sex:'',age:'',hcm:'',act:1.375,goal:'maintain',pace:0.5,perWeek:4};return S.profile;};
const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const r1=x=>Math.round(x*10)/10;
const ACT=[[1.2,'Sedentary (desk job, little exercise)'],[1.375,'Lightly active (1-3 workouts/week)'],[1.55,'Moderately active (3-5 workouts/week)'],[1.725,'Very active (6-7 workouts/week)']];
const paces=()=>{const P=PF(),lb=S.unit==='lb';return P.goal==='lose'?(lb?[0.5,1,1.5,2]:[0.25,0.5,0.75,1]):P.goal==='gain'?(lb?[0.25,0.5,1]:[0.1,0.25,0.5]):[];};
const css=document.createElement('style');
css.textContent='nav button{font-size:9.5px!important}.pf label{display:block;color:var(--mut);font-size:13px;margin:10px 0 4px}.seg{display:flex;gap:6px}.seg button{flex:1}.seg button.on{background:var(--ac);font-weight:600}.est{font-size:28px;font-weight:700}';
document.head.appendChild(css);
window.pfSet=(k,v)=>{const P=PF();if(['age','act','pace','perWeek'].includes(k))v=parseFloat(v)||0;P[k]=v;if(k==='goal'){const p=paces();P.pace=p.length?p[1]||p[0]:0;}save();render();};
window.pfHt=()=>{const P=PF();if(S.unit==='lb'){const f=parseFloat(g('hf').value)||0,i=parseFloat(g('hi').value)||0;P.hcm=f||i?Math.round((f*12+i)*2.54*10)/10:'';}else P.hcm=parseFloat(g('hc').value)||'';save();render();};
window.pfWeight=v=>{const w=parseFloat(v);if(!w||w<=0)return;S.weight=S.weight||{log:[],goal:0};const d=dk(Date.now());S.weight.log=S.weight.log.filter(e=>e.d!==d);S.weight.log.push({d,w});S.weight.log.sort((a,b)=>a.d<b.d?-1:1);save();render();};
window.pfTarget=v=>{S.weight=S.weight||{log:[],goal:0};S.weight.goal=Math.max(0,parseFloat(v)||0);save();render();};
function est(){const P=PF(),L=(S.weight&&S.weight.log)||[];if(!P.sex||!P.age||!P.hcm||!L.length)return null;
const w=L[L.length-1].w,wkg=S.unit==='lb'?w/2.20462:w,wlb=wkg*2.20462;
const base=10*wkg+6.25*P.hcm-5*P.age,bmr=P.sex==='male'?base+5:P.sex==='female'?base-161:base-78,tdee=bmr*P.act;
const k=(S.unit==='lb'?3500:7700)/7,delta=P.goal==='lose'?-P.pace*k:P.goal==='gain'?P.pace*k:0;
const floor=P.sex==='male'?1500:P.sex==='female'?1200:1350;let cal=Math.round((tdee+delta)/10)*10,floored=false;if(cal<floor){cal=floor;floored=true;}
const p=Math.round(0.8*wlb),f=Math.round(cal*0.25/9),c=Math.max(0,Math.round((cal-p*4-f*9)/4));
return {bmr:Math.round(bmr),tdee:Math.round(tdee),delta:Math.round(delta),cal,p,c,f,floored};}
window.pfApply=()=>{const e=est();if(!e)return;S.food=S.food||{goal:{},log:{},mine:[]};S.food.goal={cal:e.cal,p:e.p,c:e.c,f:e.f};save();alert('Food goals updated: '+e.cal+' cal, '+e.p+'P / '+e.c+'C / '+e.f+'F.');render();};
function weekCount(){const d=new Date(),s=new Date(d.getFullYear(),d.getMonth(),d.getDate()-((d.getDay()+6)%7)).getTime();return S.history.filter(h=>h.date>=s).length;}
function view(){const P=PF(),u=S.unit,lb=u==='lb',L=(S.weight&&S.weight.log)||[],cur=L.length?L[L.length-1].w:'',tg=(S.weight&&S.weight.goal)||'';
let hh='';if(lb){const ti=P.hcm?P.hcm/2.54:0;let ft=ti?Math.floor(ti/12):'',inn=ti?Math.round(ti%12):'';if(inn===12){ft+=1;inn=0;}
hh=`<div class="row"><input id="hf" type="number" placeholder="ft" value="${ft}" onchange="pfHt()"><input id="hi" type="number" placeholder="in" value="${inn}" onchange="pfHt()"></div>`;}
else hh=`<input id="hc" type="number" placeholder="cm" value="${P.hcm}" onchange="pfHt()">`;
const seg=(k,opts)=>`<div class="seg">${opts.map(o=>`<button class="${P[k]===o[0]?'on':''}" onclick="pfSet('${k}','${o[0]}')">${o[1]}</button>`).join('')}</div>`;
const pc=paces(),e=est();
let out='';
if(e){out=`<div class="card"><h2>Your estimates</h2><div class="row sp" style="margin-top:10px"><div><div class="est">${e.cal}</div><div class="mut">calories / day target</div></div><div style="text-align:right"><div>${e.tdee} maintenance</div><div class="mut">${e.bmr} at rest (BMR)</div></div></div>
<div class="mut" style="margin-top:8px">Suggested macros: ${e.p} g protein · ${e.c} g carbs · ${e.f} g fat</div>${e.floored?'<div class="mut" style="color:#ffb020;margin-top:6px">Target raised to a minimum safe floor. Choose a slower pace or talk to a doctor or dietitian.</div>':''}
<button class="p w" style="margin-top:12px" onclick="pfApply()">Apply to my Food goals</button><div class="mut" style="margin-top:8px">Uses the Mifflin-St Jeor equation and your activity level. These are estimates, not medical advice. Adjust based on how your weight trends over a few weeks.</div></div>`;}
else out='<div class="card mut">Fill in sex, age, height, current weight and activity level to see calorie and macro estimates.</div>';
return `<div class="pf"><h1>Profile</h1><div class="card"><h2>About you</h2>
<label>Sex</label>${seg('sex',[['male','Male'],['female','Female'],['other','Other']])}
<label>Age</label><input type="number" inputmode="numeric" value="${P.age}" placeholder="years" onchange="pfSet('age',this.value)">
<label>Height (${lb?'ft / in':'cm'})</label>${hh}
<label>Current weight (${u}) - also logs today in the Weight tab</label><input type="number" inputmode="decimal" step="0.1" value="${cur}" placeholder="${u}" onchange="pfWeight(this.value)">
<label>Activity level</label><select onchange="pfSet('act',this.value)">${ACT.map(a=>`<option value="${a[0]}" ${P.act===a[0]?'selected':''}>${a[1]}</option>`).join('')}</select></div>
<div class="card"><h2>Goals</h2>
<label>Main goal</label>${seg('goal',[['lose','Lose fat'],['maintain','Maintain'],['gain','Build muscle']])}
${pc.length?`<label>Weekly pace (${u}/week)</label><select onchange="pfSet('pace',this.value)">${pc.map(x=>`<option ${P.pace===x?'selected':''}>${x}</option>`).join('')}</select>`:''}
<label>Target weight (${u}) - optional</label><input type="number" inputmode="decimal" step="0.1" value="${tg}" placeholder="${u}" onchange="pfTarget(this.value)">
<label>Workouts per week</label><input type="number" inputmode="numeric" value="${P.perWeek}" onchange="pfSet('perWeek',this.value)">
<div class="mut" style="margin-top:10px">This week: <b style="color:var(--tx)">${weekCount()} / ${P.perWeek||0}</b> workouts</div></div>${out}</div>`;}
const orig=render;
window.render=function(){PF();const isP=tab==='profile';
if(isP){tab='workout';orig();tab='profile';}else orig();
const nav=g('nav');nav.insertAdjacentHTML('beforeend',`<button class="${isP?'on':''}" onclick="tab='profile';ED=null;render()">👤<br>Profile</button>`);
if(isP){nav.querySelectorAll('button').forEach(b=>{if(b.textContent.indexOf('Profile')<0)b.classList.remove('on');});g('app').innerHTML=view();}};
render();
})();