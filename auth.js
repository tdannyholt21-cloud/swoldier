(function(){
const K='swoldier_auth',SK='swoldier_session',enc=new TextEncoder();
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function hash(pw,salt){const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},k,256));}
function check(pw){if(pw.length<8)return 'Password must be at least 8 characters.';
if(!/\d/.test(pw))return 'Password needs at least one number.';
if(!/[^A-Za-z0-9\s]/.test(pw))return 'Password needs at least one special character (for example ! @ # $ %).';return '';}
const acct=()=>JSON.parse(localStorage.getItem(K)||'null');
const signedIn=()=>localStorage.getItem(SK)==='1'||sessionStorage.getItem(SK)==='1';
const css=document.createElement('style');
css.textContent='#authv{position:fixed;inset:0;z-index:99;background:#0b0b0f;display:flex;align-items:center;justify-content:center;padding:20px}#authv .bx{width:100%;max-width:360px}#authv h1{text-align:center;font-size:30px;margin:0 0 4px}#authv .sub{text-align:center;color:#8b8b98;margin-bottom:18px}#authv input{margin-bottom:10px}#authv .er{color:#ff5a5f;font-size:14px;min-height:20px;margin-bottom:8px}#authv .lk{background:none;color:#8b8b98;font-size:13px;width:100%;margin-top:8px}#authv label{color:#8b8b98;font-size:14px;display:flex;gap:8px;align-items:center;margin-bottom:12px}#authv label input{width:auto;margin:0}';
document.head.appendChild(css);
const v=document.createElement('div');v.id='authv';document.body.appendChild(v);
function lock(on){v.style.display=on?'flex':'none';document.getElementById('app').style.display=on?'none':'';document.getElementById('nav').style.display=on?'none':'';if(on)draw();}
let mode='login';
function draw(){const a=acct(),su=mode==='signup';
v.innerHTML='<div class="bx"><h1>Swoldier</h1><div class="sub">'+(su?'Create your account':'Log in')+'</div>'+
'<input id="au" placeholder="Username" autocapitalize="none" autocomplete="username">'+
'<input id="ap" type="password" placeholder="Password" autocomplete="'+(su?'new-password':'current-password')+'">'+
(su?'<input id="ap2" type="password" placeholder="Confirm password"><div class="sub" style="font-size:12px;margin:-4px 0 10px">8+ characters, at least 1 number and 1 special character</div>':'')+
'<label><input id="ak" type="checkbox" checked> Keep me signed in</label><div class="er" id="ae"></div>'+
'<button class="p w" id="ago">'+(su?'Create account':'Log in')+'</button>'+
'<button class="lk" id="amode">'+(su?'Already have an account? Log in':"Don't have an account? Create one")+'</button>'+
(!su&&a?'<button class="lk" id="arst">Forgot password? Reset (erases all data on this device)</button>':'')+'</div>';
document.getElementById('ago').onclick=su?signup:login;
document.getElementById('amode').onclick=()=>{mode=su?'login':'signup';draw();};
const r=document.getElementById('arst');if(r)r.onclick=reset;}
const err=m=>{document.getElementById('ae').textContent=m;};
function open(){(document.getElementById('ak').checked?localStorage:sessionStorage).setItem(SK,'1');lock(false);}
async function signup(){const u=document.getElementById('au').value.trim(),p=document.getElementById('ap').value,p2=document.getElementById('ap2').value,keep=document.getElementById('ak').checked;
if(!u)return err('Enter a username.');const e=check(p);if(e)return err(e);if(p!==p2)return err('Passwords do not match.');
const had=!!acct();
if(had&&!confirm('An account already exists on this device. Creating a new one erases ALL data on this device (workouts, routines, history, food, weight, profile). Continue?'))return;
const salt=crypto.getRandomValues(new Uint8Array(16)),rec=JSON.stringify({u,salt:b64(salt),h:await hash(p,salt)});
if(had){localStorage.clear();sessionStorage.clear();localStorage.setItem(K,rec);(keep?localStorage:sessionStorage).setItem(SK,'1');location.reload();return;}
localStorage.setItem(K,rec);open();}
async function login(){const a=acct();if(!a)return err('No account on this device yet. Tap "Create one" below.');const u=document.getElementById('au').value.trim(),p=document.getElementById('ap').value;
if(u.toLowerCase()!==a.u.toLowerCase()||await hash(p,unb(a.salt))!==a.h)return err('Wrong username or password.');open();}
function reset(){if(confirm('This deletes your account AND all workouts, routines and history on this device. Continue?')&&confirm('Last chance. Really erase everything?')){localStorage.clear();sessionStorage.clear();location.reload();}}
function logout(){localStorage.removeItem(SK);sessionStorage.removeItem(SK);location.reload();}
new MutationObserver(()=>{const ap=document.getElementById('app');
if(ap.innerHTML.indexOf('Export backup')>-1&&!document.getElementById('alo')){const b=document.createElement('button');b.id='alo';b.className='w d';b.textContent='Log out';b.style.marginTop='12px';b.onclick=logout;ap.appendChild(b);}
}).observe(document.getElementById('app'),{childList:true});
if(typeof render==='function')render();
lock(!signedIn());
})();