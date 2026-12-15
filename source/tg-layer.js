// Слой Telegram: запуск, кнопка «Назад», вибрация, сохранение прогресса в облаке Telegram.
(function(){
var W=window.Telegram&&Telegram.WebApp, inTg=!!(W&&W.platform&&W.platform!=='unknown');
function v(x){return inTg&&W.isVersionAtLeast(x);}
function qs(n){try{return new URLSearchParams(location.search).get(n);}catch(e){return null;}}
// Режим проверки: ?test=1 в адресе или ?startapp=test в ссылке Telegram
if(qs('test')==='1'||(inTg&&W.initDataUnsafe&&W.initDataUnsafe.start_param==='test')){testMode=true;showHome();}
// ---------- запуск ----------
if(inTg){try{W.ready();W.expand();
 if(v('6.1')){W.setHeaderColor('#1F5C2C');W.setBackgroundColor('#1F5C2C');}
 if(v('7.7'))W.disableVerticalSwipes();
 if(v('7.10'))W.setBottomBarColor('#1F5C2C');
 if(v('8.0'))W.lockOrientation();}catch(e){}
 try{var u=W.initDataUnsafe&&W.initDataUnsafe.user;
  if(u&&u.first_name&&!localStorage.getItem('s8name')){myName=String(u.first_name).replace(/[<>&"']/g,'').slice(0,14)||myName;localStorage.setItem('s8name',myName);giftShown=false;showHome();}}catch(e){}
}
// ---------- кнопка «Назад» ----------
function frame(id,G){var w=$(id);return !w.hidden&&G.fr&&G.fr.contentWindow;}
function back(){var f;if(window.FX&&FX.active()){FX.skip();return;}
 if((f=frame('tg',TG))||(f=frame('bo',BO))){if(f.document.querySelector('.tmap'))f.home();else{f.stop();f.map();}return;}
 if(!$('sheet').hidden){$('sheet').hidden=true;showHome();return;}
 if(!$('soc').hidden||!$('map').hidden){showHome();return;}
 if($('home').hidden)showMap();}
function atHome(){return !$('home').hidden&&$('sheet').hidden&&$('soc').hidden&&$('map').hidden;}
var shown=null;
function syncBack(){if(!v('6.1'))return;var need=!atHome();if(need===shown)return;shown=need;if(need)W.BackButton.show();else W.BackButton.hide();}
if(v('6.1'))W.BackButton.onClick(back);
new MutationObserver(syncBack).observe(document.querySelector('.screen'),{subtree:true,attributes:true,attributeFilter:['hidden']});
// ---------- вибрация ----------
function buzz(k){if(!v('6.1'))return;try{if(k==='tap')W.HapticFeedback.impactOccurred('medium');else W.HapticFeedback.notificationOccurred(k);}catch(e){}}
var lastS='',lastC=0,r0=render;
render=function(){var r=r0.apply(this,arguments);if(st){if(st.status!==lastS){if(st.status==='win')buzz('success');else if(st.status==='lose')buzz('error');}
 else if(st.status==='play'&&st.cleared>lastC)buzz('tap');lastS=st.status;lastC=st.cleared||0;}return r;};
var w0=c2win,l0=c2lose;c2win=function(){buzz('success');return w0.apply(this,arguments);};c2lose=function(){buzz('error');return l0.apply(this,arguments);};
// ---------- весь уровень на экране ----------
// В Telegram экран ниже, чем у обычного приложения: на высоких уровнях сжимаем отступы и полки, чтобы ничего не уходило вниз.
var fitKey='',sh=$('shelves');
function over(){var b=document.querySelector('.bottom').getBoundingClientRect();return b.height?b.bottom+window.scrollY+12-window.innerHeight:0;}
function setH(h){document.body.style.setProperty('--sh',h+'px');document.body.style.setProperty('--fk',(Math.min(48,h*1.06)/48).toFixed(3));}
function fit(force){if(!st)return;var k=st.n+'_'+window.innerWidth+'_'+window.innerHeight;if(k===fitKey&&!force)return;fitKey=k;
 var B=document.body;B.classList.remove('tight');B.style.removeProperty('--sh');if(over()<=0)return;
 var q=document.querySelector('#shelves .slot'),h=q?Math.floor(q.getBoundingClientRect().width):48;setH(h);B.classList.add('tight');
 for(;over()>0&&h>30;h--)setH(h-1);}
var r1=render;render=function(){var r=r1.apply(this,arguments);fit();return r;};
window.addEventListener('resize',function(){fit();});
// ---------- облако Telegram ----------
// В облаке два набора кусочков (a и b): новый пишется в свободный, потом переключается метка. Обрыв связи не портит старую копию.
var KEYS=['fl_lang','s4done','s4seen','s7stars','s6lives','s8name','s8code','s9bag','s9gift','c2done','c2best','c2stars','tg_v2','bo_v1','fl_best','fl_online'],PART=3500;
function snap(){var o={};KEYS.forEach(function(k){var x=localStorage.getItem(k);if(x!==null)o[k]=x;});return JSON.stringify(o);}
function score(s){var n=0;try{var o=JSON.parse(s),c=function(x){return x?Object.keys(x).length:0;},p=function(k){return o[k]?JSON.parse(o[k]):null;};
 n=c(p('s4done'))+c(p('c2done'));['tg_v2','bo_v1'].forEach(function(k){var q=p(k);if(q)n+=c(q.done);});}catch(e){}return n;}
function call(m,a){return new Promise(function(ok,no){var t=setTimeout(function(){no(new Error('timeout'));},8000);W.CloudStorage[m].apply(W.CloudStorage,a.concat(function(e,r){clearTimeout(t);if(e)no(e);else ok(r);}));});}
var can=false,busy=false,slot='a',last=null;
function ls(k,x){try{if(x===undefined)return localStorage.getItem(k);localStorage.setItem(k,x);}catch(e){return null;}}
async function pull(){var m=await call('getItem',['fl_meta']);if(!m)return null;m=JSON.parse(m);var ks=[];for(var i=0;i<m.n;i++)ks.push('fl_'+m.s+i);
 var r=await call('getItems',[ks]),s=ks.map(function(k){return r[k]||'';}).join('');if(s.length!==m.len)throw new Error('broken');return{ts:m.ts,s:m.s,data:s};}
async function push(){if(!can||busy)return;var s=snap();if(s===last)return;busy=true;
 try{var t=slot==='a'?'b':'a',n=Math.ceil(s.length/PART),ts=Date.now();for(var i=0;i<n;i++)await call('setItem',['fl_'+t+i,s.slice(i*PART,(i+1)*PART)]);
  await call('setItem',['fl_meta',JSON.stringify({ts:ts,s:t,n:n,len:s.length})]);slot=t;last=s;ls('fl_sync',JSON.stringify({ts:ts,data:s}));}catch(e){}busy=false;}
function adopt(c){var o=JSON.parse(c.data);KEYS.forEach(function(k){if(o[k]!==undefined)localStorage.setItem(k,o[k]);else localStorage.removeItem(k);});ls('fl_sync',JSON.stringify({ts:c.ts,data:c.data}));location.reload();}
async function start(){if(!v('6.9'))return;var sp=document.createElement('div');sp.id='flsplash';sp.innerHTML='<div class="logo"><span class="f1">Flip</span><span class="f2">Lab</span></div>';
 var fresh=!ls('fl_sync');if(fresh)document.querySelector('.screen').appendChild(sp);var hide=function(){sp.remove();};setTimeout(hide,5000);
 for(var k=0;k<3;k++){try{var c=await pull(),me=snap(),sy=null;try{sy=JSON.parse(ls('fl_sync')||'null');}catch(e){}
  if(c){slot=c.s;if((!sy||sy.ts!==c.ts)&&c.data!==me&&((sy&&sy.data===me)||score(c.data)>score(me)||(!sy&&score(me)===0))){if(fresh||atHome()){adopt(c);return;}
   // игра уже идёт, а в облаке больше пройдено: не перезаписываем облако в этом запуске
   hide();return;}
   if(sy&&sy.ts===c.ts)last=c.data;}
  can=true;hide();push();return;}catch(e){await new Promise(function(r){setTimeout(r,3000);});}}
 hide();}
window.FLTG={buzz:buzz,push:push,snap:snap,back:back,state:function(){return{inTg:inTg,can:can,slot:slot};}};
if(inTg){start();setInterval(push,4000);document.addEventListener('visibilitychange',function(){if(document.hidden)push();});}
syncBack();
})();
