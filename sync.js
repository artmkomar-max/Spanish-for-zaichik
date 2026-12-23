// Cuentas y sincronización entre dispositivos (Firebase). Cada página define window.SYNC_LESSONS.
(function(){
'use strict';
var cfg=window.FIREBASE_CONFIG||{};if(!cfg.apiKey)return;
var L=window.SYNC_LESSONS||{},B='https://www.gstatic.com/firebasejs/10.14.1/';
var applying=false,pushT=null,auth,db,user=null,TSK='es_sync_ts',ts={};
try{ts=JSON.parse(localStorage.getItem(TSK)||'{}');}catch(e){}
var tracked={};Object.keys(L).forEach(function(l){Object.keys(L[l]).forEach(function(k){tracked[k]=1;});});
var rawSet=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===localStorage&&tracked[k]&&!applying){ts[k]=Date.now();rawSet.call(localStorage,TSK,JSON.stringify(ts));schedule();}};
function schedule(){if(!user)return;clearTimeout(pushT);pushT=setTimeout(push,2500);}
function parse(s,d){try{return s?JSON.parse(s):d;}catch(e){return d;}}
function merge(type,lv,cv,lt,ct){
 if(cv==null)return lv;if(lv==null)return cv;
 if(type==='max'){return String(Math.max(parseInt(lv,10)||0,parseInt(cv,10)||0));}
 if(type==='union'){return JSON.stringify(Array.from(new Set(parse(lv,[]).concat(parse(cv,[])))));}
 if(type==='log'){var m={};parse(lv,[]).concat(parse(cv,[])).forEach(function(r){m[r.id+'|'+r.t]=r;});
  return JSON.stringify(Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return a.t-b.t;}).slice(-1500));}
 return (ct||0)>(lt||0)?cv:lv;}
function lref(lid){return db.doc('users/'+user.uid+'/lessons/'+lid);}
function profile(){return db.doc('users/'+user.uid).set({email:user.email||'',name:user.displayName||(user.email||'').split('@')[0],lastSeen:Date.now(),streak:parse(localStorage.getItem('es_streak'),null)},{merge:true});}
async function pull(){var changed=false;
 for(var lid in L){var snap=await lref(lid).get(),d=snap.exists?snap.data():{},cv=d.values||{},ct=d.ts||{},out={},ot={};
  Object.keys(L[lid]).forEach(function(k){var lv=localStorage.getItem(k),m=merge(L[lid][k],lv,cv[k],ts[k],ct[k]);
   if(m!=null&&m!==lv){applying=true;rawSet.call(localStorage,k,m);applying=false;changed=true;}
   if(m!=null){out[k]=m;ot[k]=Math.max(ts[k]||0,ct[k]||0);ts[k]=ot[k];}});
  rawSet.call(localStorage,TSK,JSON.stringify(ts));
  await lref(lid).set({values:out,ts:ot,updatedAt:Date.now()},{merge:true});}
 await profile();return changed;}
async function push(){if(!user)return;try{
 for(var lid in L){var vals={},t={};Object.keys(L[lid]).forEach(function(k){var v=localStorage.getItem(k);if(v!=null){vals[k]=v;t[k]=ts[k]||0;}});
  await lref(lid).set({values:vals,ts:t,updatedAt:Date.now()},{merge:true});}
 await profile();setStatus('☁ Сохранено');}catch(e){setStatus('☁ Нет связи');}}
// ---- интерфейс ----
var btn,modal,msg;
function el(tag,css,txt){var e=document.createElement(tag);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e;}
function setStatus(t){if(btn&&user)btn.textContent=t;}
function ui(){
 btn=el('button','position:fixed;top:max(12px,env(safe-area-inset-top));right:12px;z-index:50;border:1px solid #e4e9e4;background:#fff;color:#202722;border-radius:999px;padding:8px 14px;font:600 13px system-ui,sans-serif;box-shadow:0 6px 18px rgba(27,45,34,.12);cursor:pointer','Войти');
 btn.onclick=function(){modal.style.display='flex';render();};document.body.appendChild(btn);
 modal=el('div','display:none;position:fixed;inset:0;z-index:60;background:rgba(20,30,24,.5);align-items:center;justify-content:center;padding:18px');
 modal.onclick=function(e){if(e.target===modal)modal.style.display='none';};document.body.appendChild(modal);}
function render(){modal.textContent='';var box=el('div','background:#fff;color:#202722;border-radius:18px;padding:22px;max-width:380px;width:100%;font:15px/1.5 system-ui,sans-serif');modal.appendChild(box);
 var inp='display:block;width:100%;padding:11px 12px;margin:8px 0;border:1px solid #d9e0da;border-radius:10px;font:15px system-ui,sans-serif;box-sizing:border-box';
 var bt='display:block;width:100%;padding:11px;margin:8px 0;border:0;border-radius:10px;font:600 15px system-ui,sans-serif;cursor:pointer;background:#244d3b;color:#fff';
 if(user){box.appendChild(el('h3','margin:0 0 8px','Ты вошла'));box.appendChild(el('p','margin:0 0 10px',(user.displayName||'')+' '+(user.email||'')));
  box.appendChild(el('p','margin:0 0 12px;color:#6d7770;font-size:14px','Прогресс и ответы синхронизируются между твоими устройствами.'));
  var o=el('button',bt+';background:#eef2ee;color:#202722','Выйти');o.onclick=function(){auth.signOut();modal.style.display='none';};box.appendChild(o);return;}
 box.appendChild(el('h3','margin:0 0 6px','Войти, чтобы прогресс был на всех устройствах'));
 box.appendChild(el('p','margin:0 0 10px;color:#6d7770;font-size:13px','Мы сохраняем твой прогресс и ответы в облаке. Артём может видеть твой прогресс и ответы, чтобы помогать с учёбой.'));
 var g=el('button',bt,'Войти через Google');g.onclick=function(){var p=new firebase.auth.GoogleAuthProvider();auth.signInWithPopup(p).catch(function(e){if(e.code==='auth/popup-blocked'){auth.signInWithRedirect(p);}else err(e);});};box.appendChild(g);
 box.appendChild(el('p','text-align:center;color:#6d7770;margin:6px 0','или по почте'));
 var nm=el('input',inp);nm.placeholder='Имя (только при регистрации)';var em=el('input',inp);em.type='email';em.placeholder='Почта';var pw=el('input',inp);pw.type='password';pw.placeholder='Пароль (не меньше 6 символов)';
 box.appendChild(nm);box.appendChild(em);box.appendChild(pw);
 var i1=el('button',bt,'Войти');i1.onclick=function(){auth.signInWithEmailAndPassword(em.value.trim(),pw.value).catch(err);};
 var i2=el('button',bt+';background:#eef2ee;color:#202722','Создать аккаунт');i2.onclick=function(){auth.createUserWithEmailAndPassword(em.value.trim(),pw.value).then(function(c){if(nm.value.trim())return c.user.updateProfile({displayName:nm.value.trim()});}).catch(err);};
 var fp=el('button','background:none;border:0;color:#244d3b;font:14px system-ui,sans-serif;cursor:pointer;padding:6px 0','Забыла пароль?');fp.onclick=function(){if(!em.value.trim()){msg.textContent='Впиши почту выше.';return;}auth.sendPasswordResetEmail(em.value.trim()).then(function(){msg.textContent='Письмо для сброса пароля отправлено.';}).catch(err);};
 box.appendChild(i1);box.appendChild(i2);box.appendChild(fp);msg=el('p','color:#a33;font-size:13px;margin:6px 0 0');box.appendChild(msg);}
function err(e){var m={'auth/invalid-credential':'Неверная почта или пароль.','auth/wrong-password':'Неверный пароль.','auth/user-not-found':'Такого аккаунта нет.','auth/email-already-in-use':'Эта почта уже зарегистрирована.','auth/weak-password':'Пароль слишком короткий.','auth/invalid-email':'Проверь адрес почты.'};if(msg)msg.textContent=m[e.code]||('Ошибка: '+(e.message||e.code));}
function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function start(){
 load(B+'firebase-app-compat.js').then(function(){return Promise.all([load(B+'firebase-auth-compat.js'),load(B+'firebase-firestore-compat.js')]);}).then(function(){
  firebase.initializeApp(cfg);auth=firebase.auth();db=firebase.firestore();ui();
  auth.getRedirectResult().catch(function(){});
  auth.onAuthStateChanged(function(u){user=u;if(!u){btn.textContent='Войти';return;}btn.textContent='☁ Синхронизация…';modal.style.display='none';
   pull().then(function(ch){btn.textContent='☁ '+(u.displayName||(u.email||'').split('@')[0]);
    if(ch&&!sessionStorage.getItem('es_synced')){sessionStorage.setItem('es_synced','1');location.reload();}
    else window.dispatchEvent(new Event('sync:done'));}).catch(function(){btn.textContent='☁ Нет связи';});});
 }).catch(function(){});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
