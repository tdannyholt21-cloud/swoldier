(function(){
const g=id=>document.getElementById(id);
const GROUPS=[
['activity','🏃','Activity',[['workout','Workout'],['routines','Routines'],['exercises','Exercises'],['steps','Steps & GPS']]],
['health','❤️','Health',[['food','Food'],['weight','Weight']]],
['record','📒','Record',[['history','History']]],
['settings','⚙️','Settings',[['profile','Profile']]]];
const last={};
const subOf=()=>tab==='weight'?(window.wtGetMode&&window.wtGetMode()==='activity'?'steps':'weight'):tab;
const grpOf=s=>(GROUPS.find(G=>G[3].some(x=>x[0]===s))||GROUPS[0]);
const css=document.createElement('style');
css.textContent='#nav{padding-top:6px}#nav button{font-size:14px!important;font-weight:600;padding:12px 0 10px!important;line-height:1.25;border-radius:12px;margin:0 3px}#nav button .ic{display:block;font-size:26px;line-height:1.1;margin-bottom:2px}#nav button.on{background:var(--card2)}#rest{bottom:calc(92px + env(safe-area-inset-bottom))!important}#app{padding-bottom:190px!important}.subbar{display:flex;gap:8px;overflow-x:auto;margin:0 0 12px;padding-bottom:2px}.subbar button{flex:none;padding:10px 16px;font-size:15px;border-radius:20px}.subbar button.on{background:var(--ac);font-weight:600}';
document.head.appendChild(css);
window.navGo=(gid,s)=>{const G=GROUPS.find(x=>x[0]===gid);s=s||last[gid]||G[3][0][0];last[gid]=s;
if(s==='steps'||s==='weight'){tab='weight';ED=null;wtMode(s==='steps'?'activity':'weight');}else{tab=s;ED=null;render();}};
const orig=render;
window.render=function(){orig();const s=subOf(),G=grpOf(s);last[G[0]]=s;
g('nav').innerHTML=GROUPS.map(x=>`<button class="${x[0]===G[0]?'on':''}" onclick="navGo('${x[0]}')"><span class="ic">${x[1]}</span>${x[2]}</button>`).join('');
if(G[3].length>1)g('app').insertAdjacentHTML('afterbegin',`<div class="subbar">${G[3].map(x=>`<button class="${x[0]===s?'on':''}" onclick="navGo('${G[0]}','${x[0]}')">${x[1]}</button>`).join('')}</div>`);};
render();
})();