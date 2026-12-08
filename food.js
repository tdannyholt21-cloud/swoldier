(function(){
const BASEF=[["Egg (large)","1 egg",72,6,0,5],["Oatmeal, cooked","1 cup",154,6,27,3],["Greek yogurt, nonfat","170 g",100,17,6,0],["Banana","1 medium",105,1,27,0],["Apple","1 medium",95,0,25,0],["Orange","1 medium",62,1,15,0],["Strawberries","1 cup",49,1,12,0],["Blueberries","1 cup",84,1,21,0],["Whole wheat bread","1 slice",80,4,14,1],["Bagel, plain","1 medium",277,11,55,1],["Tortilla, flour","1 (8 in)",146,4,25,3],["Cereal, Cheerios","1 cup",100,3,20,2],["Peanut butter","2 tbsp",190,7,7,16],["Almonds","1 oz",164,6,6,14],["Chicken breast, cooked","100 g",165,31,0,4],["Ground beef 90% lean, cooked","100 g",217,26,0,12],["Sirloin steak, cooked","100 g",206,27,0,10],["Salmon, cooked","100 g",206,22,0,12],["Tuna, canned in water","1 can",120,27,0,1],["Shrimp, cooked","100 g",99,24,0,0],["Turkey breast, deli","2 oz",60,12,2,1],["White rice, cooked","1 cup",205,4,45,0],["Brown rice, cooked","1 cup",216,5,45,2],["Pasta, cooked","1 cup",220,8,43,1],["Sweet potato, baked","1 medium",103,2,24,0],["Potato, baked","1 medium",161,4,37,0],["Broccoli, cooked","1 cup",55,4,11,1],["Spinach, raw","1 cup",7,1,1,0],["Avocado","1/2 fruit",120,1,6,11],["Black beans, cooked","1/2 cup",114,8,20,0],["Lentils, cooked","1/2 cup",115,9,20,0],["Cottage cheese, low-fat","1/2 cup",90,12,5,2],["Milk, 2%","1 cup",122,8,12,5],["Cheddar cheese","1 oz",113,7,0,9],["Whey protein powder","1 scoop",120,24,3,1],["Protein bar","1 bar",200,20,22,7],["Olive oil","1 tbsp",119,0,0,14],["Butter","1 tbsp",102,0,0,12],["Pizza, cheese","1 slice",285,12,36,10],["Hamburger, fast food","1 burger",300,15,33,12],["French fries","medium",365,4,48,17],["Soda, cola","12 oz",140,0,39,0],["Beer","12 oz",153,2,13,0],["Coffee, black","1 cup",2,0,0,0]].map(x=>({name:x[0],s:x[1],cal:x[2],p:x[3],c:x[4],f:x[5]}));
const MEALS=['Breakfast','Lunch','Dinner','Snacks'];
const F=()=>{S.food=S.food||{goal:{cal:2200,p:150,c:250,f:70},log:{},mine:[]};return S.food;};
const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const r1=x=>Math.round(x*10)/10;
let st={date:dk(Date.now()),add:null,pool:[]};
const g=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent='nav button{font-size:11px!important}.bar{height:8px;background:var(--card2);border-radius:6px;overflow:hidden;margin-top:6px}.bar i{display:block;height:100%;background:var(--ac)}.bar i.over{background:var(--bad)}.mrow{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid #222;gap:8px}.gi{display:grid;grid-template-columns:1fr 1fr;gap:8px}';
document.head.appendChild(css);
window.fdShift=n=>{const d=new Date(st.date+'T12:00:00');d.setDate(d.getDate()+n);st.date=dk(d);render();};
window.fdToday=()=>{st.date=dk(Date.now());render();};
window.fdAdd=m=>{st.add=m;render();setTimeout(fdQ,0);};
window.fdBack=()=>{st.add=null;render();};
window.fdDel=id=>{const f=F();f.log[st.date]=(f.log[st.date]||[]).filter(e=>e.id!==id);save();render();};
window.fdGoal=(k,v)=>{F().goal[k]=Math.max(0,+v||0);save();render();};
function addEntry(x,n){const f=F();(f.log[st.date]=f.log[st.date]||[]).push({id:uid(),meal:st.add,name:x.name,s:x.s,n,cal:Math.round(x.cal*n),p:r1(x.p*n),c:r1(x.c*n),f:r1(x.f*n)});st.add=null;save();render();}
window.fdPick=i=>{const x=st.pool[i];const n=parseFloat(prompt('How many servings of '+x.name+' ('+x.s+')?','1'));if(!n||n<=0)return;addEntry(x,n);};
window.fdDelMine=i=>{const x=st.pool[i];if(confirm('Remove '+x.name+' from My Foods?')){const f=F();f.mine=f.mine.filter(m=>m.name!==x.name);save();fdQ();}};
window.fdQ=()=>{const q=(g('fq')||{value:''}).value.toLowerCase(),f=F();
const mine=f.mine.map(x=>Object.assign({mine:1},x));st.pool=mine.concat(BASEF).filter(x=>x.name.toLowerCase().includes(q)).slice(0,50);
const el=g('fres');if(el)el.innerHTML=st.pool.map((x,i)=>`<div class="li row sp" onclick="fdPick(${i})"><span>${x.mine?'⭐ ':''}${esc(x.name)}<div class="mut">${esc(x.s)} · ${x.cal} cal · P${x.p} C${x.c} F${x.f}</div></span>${x.mine?`<button class="d" onclick="event.stopPropagation();fdDelMine(${i})">✕</button>`:''}</div>`).join('')||'<div class="mut" style="padding:10px">No match. Use the custom entry below.</div>';};
window.fdCustom=()=>{const n=g('cn').value.trim(),cal=parseFloat(g('cc').value);if(!n||isNaN(cal)){alert('Enter a name and calories.');return;}
const x={name:n,s:'1 serving',cal:cal,p:+g('cp').value||0,c:+g('cb').value||0,f:+g('cf').value||0};
if(g('cs').checked){const f=F();if(!f.mine.some(m=>m.name===n))f.mine.push(x);}addEntry(x,1);};
function bar(v,goal){const pct=goal?Math.min(100,v/goal*100):0;return `<div class="bar"><i class="${goal&&v>goal?'over':''}" style="width:${pct}%"></i></div>`;}
function view(){const f=F(),L=f.log[st.date]||[];
if(st.add)return `<div class="row sp"><h1 style="margin:0">Add to ${st.add}</h1><button onclick="fdBack()">Cancel</button></div><input id="fq" placeholder="Search foods" oninput="fdQ()" style="margin:12px 0"><div id="fres" class="card" style="padding:4px 12px"></div>
<h2 style="margin:16px 0 8px">Custom entry</h2><div class="card"><input id="cn" placeholder="Food name" style="margin-bottom:8px"><div class="gi"><input id="cc" type="number" inputmode="decimal" placeholder="Calories"><input id="cp" type="number" inputmode="decimal" placeholder="Protein (g)"><input id="cb" type="number" inputmode="decimal" placeholder="Carbs (g)"><input id="cf" type="number" inputmode="decimal" placeholder="Fat (g)"></div><label class="row mut" style="margin:10px 0"><input id="cs" type="checkbox" checked style="width:auto"> Save to My Foods</label><button class="p w" onclick="fdCustom()">Add</button></div>`;
const t=L.reduce((a,e)=>({cal:a.cal+e.cal,p:a.p+e.p,c:a.c+e.c,f:a.f+e.f}),{cal:0,p:0,c:0,f:0}),G=f.goal,left=G.cal-t.cal;
const isT=st.date===dk(Date.now()),lab=isT?'Today':new Date(st.date+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const mac=(n,v,gl)=>`<div style="margin-top:10px"><div class="row sp mut"><span>${n}</span><span>${Math.round(v)} / ${gl} g</span></div>${bar(v,gl)}</div>`;
return `<div class="row sp"><button onclick="fdShift(-1)">‹</button><h1 style="margin:0" onclick="fdToday()">${lab}</h1><button onclick="fdShift(1)">›</button></div>
<div class="card" style="margin-top:14px"><div class="row sp"><div><div style="font-size:34px;font-weight:700;color:${left<0?'var(--bad)':'var(--tx)'}">${Math.abs(Math.round(left))}</div><div class="mut">${left<0?'cal over goal':'cal remaining'}</div></div><div style="text-align:right"><div>${Math.round(t.cal)} eaten</div><div class="mut">Goal ${G.cal}</div></div></div>${bar(t.cal,G.cal)}${mac('Protein',t.p,G.p)}${mac('Carbs',t.c,G.c)}${mac('Fat',t.f,G.f)}</div>`+
MEALS.map(m=>{const e=L.filter(x=>x.meal===m);return `<div class="card"><div class="row sp"><h2>${m} <span class="mut">${Math.round(e.reduce((a,x)=>a+x.cal,0))} cal</span></h2><button class="p" onclick="fdAdd('${m}')">+ Add</button></div>`+
e.map(x=>`<div class="mrow"><span>${esc(x.name)}<div class="mut">${x.n!=1?x.n+' × ':''}${esc(x.s)} · P${x.p} C${x.c} F${x.f}</div></span><span class="row"><b>${x.cal}</b><button class="d" onclick="fdDel('${x.id}')">✕</button></span></div>`).join('')+`</div>`;}).join('')+
`<h2 style="margin:18px 0 8px">Daily goals</h2><div class="card"><div class="gi"><div><div class="mut">Calories</div><input type="number" value="${G.cal}" onchange="fdGoal('cal',this.value)"></div><div><div class="mut">Protein (g)</div><input type="number" value="${G.p}" onchange="fdGoal('p',this.value)"></div><div><div class="mut">Carbs (g)</div><input type="number" value="${G.c}" onchange="fdGoal('c',this.value)"></div><div><div class="mut">Fat (g)</div><input type="number" value="${G.f}" onchange="fdGoal('f',this.value)"></div></div></div><div class="mut">Starter food values are approximate. Check labels for exact numbers.</div>`;}
const orig=render;
window.render=function(){F();const isF=tab==='food';
if(isF){tab='workout';orig();tab='food';}else orig();
const nav=g('nav');nav.insertAdjacentHTML('beforeend',`<button class="${isF?'on':''}" onclick="tab='food';ED=null;render()">🍎 Food</button>`);
if(isF){nav.querySelectorAll('button').forEach(b=>{if(b.textContent.indexOf('Food')<0)b.classList.remove('on');});g('app').innerHTML=view();if(st.add)fdQ();}};
render();
})();