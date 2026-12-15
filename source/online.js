// Слой сервера: настоящие друзья, таблица и список игроков. Без адреса сервера или вне Telegram игра работает как раньше.
(function(){
var API='__API__',BOT='fliplab_game_bot',W=window.Telegram&&Telegram.WebApp;
var on=/^https?:/.test(API)&&!!(W&&W.platform&&W.platform!=='unknown'&&W.initData);
FR=[];if(!on)return;
function L(ru,en){return LANG==='ru'?ru:en;}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
function ls(k,x){try{if(x===undefined)return localStorage.getItem(k);localStorage.setItem(k,x);}catch(e){return null;}}
var me=null,inc=[],out=[],COL=['#E5484D','#5B9BD5','#9B6CC9','#E07A1F','#3FB37F','#E66FA8','#4D7C8A','#B8901A'],invite=null,busy=false,loaded=false;
try{var sp=(W.initDataUnsafe&&W.initDataUnsafe.start_param)||'';if(/^f_[A-Z0-9]{10}$/.test(sp)&&ls('fl_inv')!==sp)invite=sp.slice(2);}catch(e){}
// fl_online: '1' — видел сообщение и согласен; 'off' — сам удалил профиль, больше ничего не отправляем; пусто или старый ответ '0' — показать сообщение.
function agreed(){return ls('fl_online')==='1';}
function need(){return !agreed()&&ls('fl_online')!=='off';}
// ---------- лучшие ходы на уровне ----------
var best={};try{best=JSON.parse(ls('fl_best')||'{}');}catch(e){}
var r0=render;render=function(){var r=r0.apply(this,arguments);if(st&&st.status==='win'&&!st.sentBest){st.sentBest=true;if(!(best[st.n]<=st.used)){best[st.n]=st.used;ls('fl_best',JSON.stringify(best));}later();}return r;};
var w0=c2win;c2win=function(){var r=w0.apply(this,arguments);later();return r;};
// ---------- связь ----------
function cnt(k){try{return Object.keys((JSON.parse(ls(k)||'{}')||{}).done||{}).length;}catch(e){return 0;}}
function stats(){var s=statsOf('me');return{lvl:s.lvl,stars:s.stars,boss:s.boss,three:s.three,c2:Object.keys(c2done).length,tangram:cnt('tg_v2'),bus:cnt('bo_v1'),best:best};}
async function api(op,x){var c=new AbortController(),t=setTimeout(function(){c.abort();},10000);
 try{var r=await fetch(API+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({init:W.initData,op:op},x||{})),signal:c.signal});var j=await r.json();if(j.error)throw new Error(j.error);return j;}
 catch(e){throw (e.name==='AbortError'||e instanceof TypeError)?new Error('net'):e;}finally{clearTimeout(t);}}
function take(d){if(!d.me)return;me=d.me;inc=d.incoming;out=d.outgoing;loaded=true;myName=me.nick;myCode=me.code;ls('s8name',myName);ls('s8code',myCode);
 FR=d.friends.map(function(f){var h=0;for(var i=0;i<f.code.length;i++)h=(h*31+f.code.charCodeAt(i))%997;return{id:f.code,n:f.nick,c:COL[h%COL.length],lvl:f.lvl,s:f};});
 if(!$('home').hidden&&$('sheet').hidden){var p=document.querySelector('#home .prof');if(p)p.innerHTML=av(esc(myName[0]).toUpperCase(),'#F5A623',36)+esc(myName);dot();}}
async function sync(){if(!agreed()||busy)return;busy=true;try{take(await api('sync',{s:stats()}));}finally{busy=false;}}
var lt=null;function later(){clearTimeout(lt);lt=setTimeout(function(){sync().catch(function(){});},1500);}
var MSG={net:['Нет связи с сервером. Попробуй ещё раз','No connection to the server. Try again'],not_found:['Такого игрока нет','No such player'],self:['Это твой собственный код','That is your own code'],nick_bad:['Ник: 3–14 знаков, латиница, цифры и _, первая буква','Nickname: 3–14 characters, letters, digits and _, starting with a letter'],nick_taken:['Этот ник уже занят','This nickname is taken'],nick_used:['Бесплатная смена ника уже использована','The free nickname change is already used'],too_many:['Слишком много друзей','Too many friends'],expired:['Закрой игру и открой снова','Close the game and open it again'],old_telegram:['Обнови Telegram, чтобы играть с друзьями','Update Telegram to play with friends'],slow:['Слишком часто, подожди минуту','Too many requests, wait a minute']};
function fail(e){var m=MSG[e.message];toast(m?L(m[0],m[1]):L('Не получилось. Попробуй позже','Something went wrong. Try later'));}
// ---------- данные друзей для готовых экранов ----------
var s0=statsOf;statsOf=function(w){if(w==='me')return s0('me');var f=FR.filter(function(x){return x.id===w;})[0];return{stars:f.s.stars,lvl:f.s.lvl,boss:f.s.boss,three:f.s.three,bossAll:Math.floor(LEVELS.length/10),max:LEVELS.length*3,medals:STG.map(function(g){return f.s.lvl>g.b;})};};
fMoves=function(f,n){return f.s.best[n]||null;};
winFriends=function(Lv,used){var rows=friendsOn(Lv.level).map(function(x){return{l:x.f.n[0].toUpperCase(),c:x.f.c,n:x.f.n,m:x.m};});if(!rows.length)return '';
 rows.push({l:(myName[0]||'P').toUpperCase(),c:'#F5A623',n:L('Ты','You'),m:used,me:true});rows.sort(function(a,b){return a.m-b.m||(a.me?-1:1);});
 var h='<div class="wf"><div class="wft">'+L('Друзья на этом уровне','Friends on this level')+'</div>';rows.slice(0,4).forEach(function(r,i){h+='<div class="wfr'+(r.me?' me':'')+'"><span class="wi">'+(i+1)+'</span>'+av(r.l,r.c,20)+'<span class="wn">'+esc(r.n)+'</span><span class="wm">'+r.m+' '+pl(r.m)+'</span><span class="ws">'+'★★★'.slice(0,starsFor(Lv,r.m))+'</span></div>';});
 var b=rows[0];return h+'</div>'+(b.me?'':'<p class="wfb">'+esc(b.n)+': '+b.m+' '+pl(b.m)+L('. Попробуешь догнать?','. Can you catch up?')+'</p>');};
// ---------- согласие ----------
function box(h){$('sheet').innerHTML='<div class="sbox"><div class="grab"></div>'+h+'</div>';$('sheet').dataset.after='';$('sheet').hidden=false;}
var from='';
// Это сообщение должно быть понятно сразу, поэтому берём язык Telegram, даже если игра на английском.
function N(ru,en){var c='';try{c=W.initDataUnsafe.user.language_code||'';}catch(e){}return LANG==='ru'||/^ru/.test(c)?ru:en;}
function ask(f){from=f;box('<h2>'+N('Добро пожаловать в FlipLab!','Welcome to FlipLab!')+'</h2><p>'+N('Создатель игры видит ник, уровень и звёзды всех игроков, чтобы делать игру лучше. Другие игроки увидят их, только если вы станете друзьями.','The game’s creator sees every player’s nickname, level and stars to make the game better. Other players see yours only if you become friends.')+'</p><button class="sbtn" data-o="yes">'+N('Понятно','Got it')+'</button>'+(f==='start'?'':'<button class="sbtn txt" data-o="no">'+N('Отмена','Cancel')+'</button>')+'<p class="fnote">'+N('Удалить свой профиль можно в настройках','You can delete your profile in Settings')+'</p>');}
async function askInvite(){var c=invite;invite=null;ls('fl_inv','f_'+c);try{if(!loaded)await sync();var p=await api('who',{q:c});if(p.code===myCode||FR.some(function(f){return f.id===p.code;}))return;
 box('<h2>'+L('Приглашение','Invitation')+'</h2><p><b>'+esc(p.nick)+'</b> '+L('зовёт тебя в друзья','invites you to be friends')+'</p><button class="sbtn" data-o="join" data-c="'+esc(c)+'">'+L('Добавить в друзья','Add friend')+'</button><button class="sbtn alt" data-o="x">'+L('Не надо','No, thanks')+'</button>');}catch(e){fail(e);}}
// ---------- экраны ----------
function dot(){var b=document.querySelector('#home [data-h=friends]');if(b)b.innerHTML=FRI+L('Друзья','Friends')+(inc.length?'<i class="dot"></i>':'');}
var h0=showHome;showHome=function(){var g0=giftShown;if(need()||invite)giftShown=true;h0.apply(this,arguments);if(need()||invite)giftShown=g0;var g=document.querySelector('#home [data-h=gift]');if(g&&!document.querySelector('#home [data-h=friends]')){g.insertAdjacentHTML('afterend','<button class="setb" data-h="friends"></button>');dot();}
 if($('sheet').hidden){if(invite){if(agreed())askInvite();else ask('invite');}else if(need())ask('start');}};
function head(t,b){return '<div class="mh"><button class="rb" data-soc="'+b+'" aria-label="'+L('Назад','Back')+'">'+BACKI+'</button>'+t+'</div>';}
function paint(){cancelDrag();stopTimer();var all=[{id:'me'}].concat(FR).map(function(x){return{id:x.id,p:person(x.id),s:statsOf(x.id)};});
 all.sort(function(a,b){return socTab==='stars'?(b.s.stars-a.s.stars||b.s.lvl-a.s.lvl):(b.s.lvl-a.s.lvl||b.s.stars-a.s.stars);});
 var mi=all.findIndex(function(x){return x.id==='me';}),v=function(x){return socTab==='stars'?x.s.stars:x.s.lvl;},u=socTab==='stars'?L(' звёзд',' stars'):L(' ур.',' levels');
 var h=head(L('Друзья','Friends'),'home');
 inc.forEach(function(p){h+='<div class="frow me"><span class="fn"><b>'+esc(p.nick)+'</b><small>'+L('хочет дружить','wants to be friends')+'</small></span><button class="gplay2" data-o="accept" data-c="'+esc(p.code)+'">'+L('Принять','Accept')+'</button><button class="gno" data-o="decline" data-c="'+esc(p.code)+'" aria-label="'+L('Отклонить','Decline')+'">✕</button></div>';});
 if(FR.length){h+='<div class="tabs"><button class="'+(socTab==='stars'?'on':'')+'" data-tab="stars">'+L('По звёздам','By stars')+'</button><button class="'+(socTab==='lvl'?'on':'')+'" data-tab="lvl">'+L('По уровню','By level')+'</button></div>';
  if(mi===0){var d0=v(all[0])-v(all[1]);h+='<div class="fhint ok"><b>'+(d0?L('Ты первый среди друзей!','You are first among friends!'):L('Вы идёте вровень!','You are level!'))+'</b><span>'+(d0?esc(all[1].p.n)+L(' отстаёт: ',' is behind by ')+d0+u:esc(all[1].p.n))+'</span></div>';}
  else h+='<div class="fhint"><b>'+esc(all[mi-1].p.n)+L(' впереди: ',' is ahead by ')+(v(all[mi-1])-v(all[mi]))+u+'</b><span>'+(socTab==='stars'?L('перепройди уровни на 3 звезды, чтобы догнать','replay levels for 3 stars to catch up'):L('проходи дальше, чтобы догнать','keep playing to catch up'))+'</span></div>';
  all.forEach(function(x,i){h+='<button class="frow'+(x.id==='me'?' me':'')+'" data-who="'+x.id+'"><span class="place p'+(i+1)+'">'+(i+1)+'</span>'+av(esc(x.p.l),x.p.c,34)+'<span class="fn"><b>'+esc(x.p.n)+(x.id==='me'?L(' (ты)',' (you)'):'')+'</b><small>'+L('уровень ','level ')+x.s.lvl+'</small></span><span class="fs">'+(socTab==='stars'?STARI+x.s.stars:x.s.lvl)+'</span></button>';});}
 else h+='<div class="fhint ok"><b>'+L('Пока тут пусто','No friends yet')+'</b><span>'+L('Отправь ссылку другу: он откроет игру и сразу станет твоим другом','Send a friend your link: they open the game and become your friend')+'</span></div>';
 h+='<button class="play wide" data-o="invite">'+L('Пригласить друга','Invite a friend')+'</button><button class="fadd" data-o="addform">'+L('+ Добавить по коду или нику','+ Add by code or nickname')+'</button>';
 if(out.length)h+='<p class="fnote">'+L('Ждут ответа: ','Waiting for an answer: ')+out.map(function(p){return esc(p.nick);}).join(', ')+'</p>';
 socOpen(h);}
showFriends=function(){if(!agreed()){ask('friends');return;}if(loaded){paint();sync().then(function(){if(!$('soc').hidden&&$('sheet').hidden&&$('soc').querySelector('[data-o=invite]'))paint();}).catch(fail);}
 else{socOpen(head(L('Друзья','Friends'),'home')+'<p class="fnote">'+L('Загружаю…','Loading…')+'</p>');sync().then(paint).catch(function(e){fail(e);if(!$('soc').hidden)showHome();});}};
var p0=showProfile;showProfile=function(who,back){if(who==='me'&&!me)return p0(who,back);cancelDrag();stopTimer();var p=person(who),s=statsOf(who),m=who==='me';
 var h=head(m?L('Профиль','Profile'):L('Профиль друга','Friend’s profile'),back||'home')+'<div class="pcard">'+av(esc(p.l),p.c,64,true)+'<div class="pname">'+esc(p.n)+'</div><div class="psub">'+(m?(me&&me.nickFree?'<button class="plink" data-o="nickform">'+L('сменить ник','change nickname')+'</button>':''):L('уровень ','level ')+s.lvl)+'</div></div>';
 h+='<div class="pstats"><div>'+STARI+'<b>'+s.stars+'</b><span>'+L('звёзд','stars')+'</span></div><div><b>'+s.lvl+'</b><span>'+L('уровень','level')+'</span></div><div><b>'+s.boss+L(' из ',' of ')+s.bossAll+'</b><span>'+L('боссов побеждено','bosses beaten')+'</span></div><div><b>'+s.three+'</b><span>'+L('уровней на 3 звезды','levels with 3 stars')+'</span></div></div>';
 h+='<div class="ptitle">'+L('Медали этапов','Stage medals')+'</div><div class="medals">'+s.medals.map(function(x,i){return '<span class="medal'+(x?' on':'')+(x&&i===STG.length-1?' gold':'')+'">'+STG[i].m+'</span>';}).join('')+'</div>';
 if(m){if(me)h+='<div class="pcode"><span>'+L('Мой код:','My code:')+'</span><b>'+esc(myCode)+'</b><button data-o="copy">'+L('копир.','copy')+'</button></div>';
  h+='<button class="sbtn alt" data-soc="friends">'+L('Друзья','Friends')+'</button>'+(me&&me.admin?'<button class="sbtn alt" data-o="players">'+L('Все игроки','All players')+'</button>':'');}
 else{var a=statsOf('me'),row=function(t,x,y){return '<tr><td>'+t+'</td><td class="'+(x>y?'win':'')+'">'+x+'</td><td class="'+(y>x?'win':'')+'">'+y+'</td></tr>';},my=stats(),f=FR.filter(function(x){return x.id===who;})[0].s;
  h+='<div class="ptitle">'+L('Сравнение','Compare')+'</div><table class="cmp"><tr><th></th><th>'+L('Ты','You')+'</th><th>'+esc(p.n)+'</th></tr>'+row(L('Звёзды','Stars'),a.stars,s.stars)+row(L('Уровень','Level'),a.lvl,s.lvl)+row(L('Боссы','Bosses'),a.boss,s.boss)+row(L('На 3 звезды','3-star levels'),a.three,s.three)+row(L('Глава 2','Chapter 2'),my.c2,f.c2)+row('Tangram',my.tangram,f.tangram)+row('Bus Out',my.bus,f.bus)+'</table><button class="sbtn txt" data-o="unfriend" data-c="'+esc(who)+'">'+L('Удалить из друзей','Remove friend')+'</button>';}
 socOpen(h);};
function ago(t){var d=Math.max(0,Date.now()/1000-t);return d<120?L('сейчас','now'):d<7200?Math.floor(d/60)+L(' мин',' min'):d<172800?Math.floor(d/3600)+L(' ч',' h'):Math.floor(d/86400)+L(' дн',' d');}
async function players(){try{var d=await api('players');var h=head(L('Все игроки','All players'),'me')+'<div class="pstats">'+[[d.total,L('всего','total')],[d.today,L('за сутки','last 24 h')],[d.week,L('за неделю','last 7 days')],[d.month,L('за месяц','last 30 days')]].filter(function(x){return x[0]!==undefined;}).map(function(x){return '<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div>'
 +(d.new===undefined?'':'<p class="fnote" style="margin:0 0 10px">'+L('Вернулись на следующий день: ','Came back the next day: ')+(d.new?d.back+L(' из ',' of ')+d.new+' ('+Math.round(d.back/d.new*100)+'%)':L('пока нет данных','no data yet'))+'</p>');
 d.players.forEach(function(p){h+='<div class="frow"><span class="fn"><b>'+esc(p.nick)+'</b><small>'+L('ур. ','lvl ')+p.lvl+(p.c2?' · '+L('гл. 2: ','ch. 2: ')+p.c2:'')+(p.tangram?' · Tangram: '+p.tangram:'')+(p.bus?' · Bus: '+p.bus:'')+'</small></span><span class="fs">'+STARI+p.stars+'</span><small>'+ago(p.seen)+'</small></div>';});socOpen(h);}catch(e){fail(e);}}
var set0=showSettings;showSettings=function(){set0.apply(this,arguments);if(!agreed())return;var b=$('sheet').querySelector('[data-s=close]');if(b)b.insertAdjacentHTML('beforebegin','<label class="srow">'+L('Мой профиль на сервере','My online profile')+'<button class="rb" style="width:auto;height:auto;padding:4px 12px;border-radius:999px" data-o="wipe">'+L('Удалить','Delete')+'</button></label>');};
function form(t,p,act,max,ph){box('<h2>'+t+'</h2><p>'+p+'</p><input id="ofield" class="fcode" style="text-transform:none" maxlength="'+max+'" placeholder="'+ph+'" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="sbtn" data-o="'+act+'">'+L('Готово','Done')+'</button><button class="sbtn txt" data-o="x">'+L('Отмена','Cancel')+'</button>');}
async function act(b){var a=b.dataset.o,c=b.dataset.c,f=$('ofield');
 var hide=function(){$('sheet').hidden=true;};
 try{
 if(a==='yes'){var w=from;ls('fl_online','1');hide();if(w==='friends'){showFriends();return;}if(w==='invite'){await sync();await askInvite();if($('sheet').hidden)showHome();return;}showHome();sync().catch(function(){});}
 else if(a==='no'){invite=null;hide();if(!$('home').hidden)showHome();}
 else if(a==='x')hide();
 else if(a==='join'){take(await api('join',{q:c}));hide();showFriends();}
 else if(a==='accept'){take(await api('accept',{q:c}));paint();}
 else if(a==='decline'){take(await api('remove',{q:c}));paint();}
 else if(a==='unfriend'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=L('Точно удалить?','Remove for sure?');return;}take(await api('remove',{q:c}));paint();}
 else if(a==='addform')form(L('Добавить друга','Add a friend'),L('Введи код или ник друга','Enter your friend’s code or nickname'),'add',20,'ABC234');
 else if(a==='add'){if(!f.value.trim())return;var n=FR.length;take(await api('add',{q:f.value}));hide();paint();toast(FR.length>n?L('Теперь вы друзья!','You are friends now!'):L('Заявка отправлена','Request sent'));}
 else if(a==='nickform')form(L('Новый ник','New nickname'),L('Латиница, цифры и _. Бесплатно сменить можно один раз.','Letters, digits and _. One free change.'),'nick',14,esc(myName));
 else if(a==='nick'){take(await api('nick',{nick:f.value}));hide();showProfile('me');toast(L('Ник сохранён','Nickname saved'));}
 else if(a==='copy'){try{await navigator.clipboard.writeText(myCode);toast(L('Код скопирован','Code copied'));}catch(e){toast(myCode);}}
 else if(a==='invite'){var u='https://t.me/'+BOT+'?startapp=f_'+me.invite,t=L('Играй со мной в FlipLab!','Play FlipLab with me!');W.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(u)+'&text='+encodeURIComponent(t));}
 else if(a==='players')await players();
 else if(a==='wipe'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=L('Точно?','Sure?');return;}await api('delete');ls('fl_online','off');me=null;FR=[];inc=[];out=[];loaded=false;hide();showHome();toast(L('Профиль на сервере удалён','Online profile deleted'));}
 }catch(e){if(a==='yes'){showHome();}fail(e);}}
var acting=false;['soc','sheet'].forEach(function(id){$(id).addEventListener('click',function(e){var b=e.target.closest('[data-o]');if(b){e.stopImmediatePropagation();e.preventDefault();if(acting)return;acting=true;act(b).finally(function(){acting=false;});return;}
 var m=e.target.closest('[data-soc=me]');if(m){e.stopImmediatePropagation();showProfile('me');}},true);});
window.FLON={sync:sync,state:function(){return{me:me,friends:FR,inc:inc,out:out};},api:api};
if(agreed())sync().then(function(){if(invite&&$('sheet').hidden&&!$('home').hidden)askInvite();}).catch(function(){});
setInterval(function(){if(!document.hidden)sync().catch(function(){});},120000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)sync().catch(function(){});});
giftShown=false;showHome();
})();
