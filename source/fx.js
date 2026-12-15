// Праздничные анимации: этап, глава, новые игры. ON=false: видны только в режиме проверки (?startapp=test) и в галерее (?startapp=anim).
(function(){
var ON=__FX__;
function L(ru,en){return LANG==='ru'?ru:en;}
function enabled(){return ON||testMode;}
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var FL=new Path2D('M18 3H30V17L43 39Q45 45 39 45H9Q3 45 5 39L18 17Z'),CAP=[['#7ED38A','#3FA34D'],['#8EC0EC','#3B8ED8'],['#FFB86B','#F28C28'],['#FF9A9D','#E5484D'],['#BFEAF8','#4DB6DE'],['#C9A7F0','#8A5AC9'],['#FFE08A','#F0B429'],['#8DE3D0','#25A58D'],['#F7A8D0','#D9558F'],['#FFE27A','#F7B500']],GOLD=['#FFE27A','#F7B500'];
var CONF=['#F7C948','#E5484D','#5B9BD5','#9B6CC9','#FFFFFF','#FF9F45','#7ED38A'],TAN=[[[0,4],[4,4],[2,2],'#F2A33A'],[[0,4],[0,0],[2,2],'#E5484D'],[[4,4],[4,2],[3,3],'#F7C948'],[[3,1],[4,2],[3,3],[2,2],'#3FB37F'],[[2,2],[1,1],[3,1],'#9B6CC9'],[[4,0],[2,0],[4,2],'#5B9BD5'],[[0,0],[2,0],[3,1],[1,1],'#E66FA8']];
var spr=null;function sprite(){if(spr)return spr;var v=getComputedStyle(document.documentElement).getPropertyValue('--spr').trim().replace(/^url\(["']?|["']?\)$/g,'');if(v){spr=new Image();spr.src=v;}return spr;}
function cl(x){return Math.max(0,Math.min(1,x));}
function outBack(x){x=cl(x);var c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);}
function out3(x){return 1-Math.pow(1-cl(x),3);}
function io(x){x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}
function buzz(k){try{FLTG.buzz(k);}catch(e){}}
var cur=null;
// ---------- сцена ----------
function Scene(root,o){var cv=root.querySelector('canvas'),g=cv.getContext('2d'),W,H,D,P=[],t=0,fired={},self=this,items=Object.keys(SPOS);
 function size(){D=Math.min(2,window.devicePixelRatio||1);W=root.clientWidth;H=root.clientHeight;cv.width=W*D;cv.height=H*D;}
 size();this.size=size;
 var big=o.kind==='chapter',games=o.kind==='games',col=big?GOLD:CAP[(o.num-1)%10]||CAP[0],B=games?.95:big?1.75:1.35;
 this.burst=B;this.time=function(){return t;};
 function cx(){return W/2;}function cy(){return H*(games?.27:.28);}function S(){return Math.min(W*.5,H*.27,big?230:200)/48;}
 function boom(x,y,n,it,pow,up){for(var i=0;i<n;i++){var a=up?-Math.PI/2+(Math.random()-.5)*1.5:Math.random()*6.283,v=pow*(.35+Math.random()*.75);P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*6.28,w:(Math.random()-.5)*12,s:4+Math.random()*5,c:CONF[i%CONF.length],k:i%3,l:2.2+Math.random()*1.3,a:0});}
  for(i=0;i<it;i++){a=-Math.PI/2+(Math.random()-.5)*1.7;v=pow*(.6+Math.random()*.5);P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(Math.random()-.5),w:(Math.random()-.5)*5,s:30+Math.random()*12,it:items[Math.floor(Math.random()*items.length)],l:3,a:0});}}
 function once(k,at,f){if(t>=at&&!fired[k]){fired[k]=1;f();}}
 function step(dt){for(var i=P.length-1;i>=0;i--){var p=P[i];p.a+=dt;p.vy+=620*dt;p.vx*=1-.9*dt;if(!p.it)p.vy*=1-1.1*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt;if(p.a>p.l||p.y>H+60)P.splice(i,1);}}
 function parts(){for(var i=0;i<P.length;i++){var p=P[i],al=cl((p.l-p.a)/.5);g.save();g.globalAlpha=al;g.translate(p.x,p.y);
  if(p.it){g.rotate(p.r);var im=sprite(),q=SPOS[p.it];if(im&&im.complete&&im.naturalWidth){var u=im.naturalWidth/8;g.drawImage(im,q[0]*u,q[1]*u,u,u,-p.s/2,-p.s/2,p.s,p.s);}}
  else{g.rotate(p.r);g.scale(1,p.k===2?1:Math.cos(p.r*1.7));g.fillStyle=p.c;if(p.k===2){g.beginPath();g.arc(0,0,p.s*.45,0,6.3);g.fill();}else g.fillRect(-p.s/2,-p.s/3.4,p.s,p.s/1.7);}g.restore();}}
 function glow(x,y,r,c,a){var q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;}
 function rays(x,y,a){g.save();g.translate(x,y);g.rotate(t*.25);g.globalAlpha=a;g.fillStyle='#F7C948';var R=Math.max(W,H)*.75;for(var i=0;i<12;i++){g.rotate(6.2832/12);g.beginPath();g.moveTo(0,0);g.lineTo(-R*.09,-R);g.lineTo(R*.09,-R);g.fill();}g.restore();}
 function flask(){var s=S(),x=cx(),y=cy(),k=outBack(t/.5),f=io((t-.35)/(B-.5)),sh=t>B-.45&&t<B?Math.sin(t*70)*.055*cl((t-B+.45)/.3):t>=B?Math.sin((t-B)*16)*.06*Math.exp(-(t-B)*5):0;
  glow(x,y,s*46,col[1],.5*cl(f)*(t>B?1:.7));if(big)rays(x,y,.13*cl((t-B)/.5));
  g.save();g.translate(x,y+s*21);g.rotate(sh);g.scale(k*s,k*s);g.translate(-24,-45);
  g.fillStyle='rgba(225,245,230,.16)';g.fill(FL);g.save();g.clip(FL);
  var lv=45-f*27+(t>B?5*cl((t-B)/.4):0),w=1.1+(t>B-.45&&t<B+.5?1.2:0),q=g.createLinearGradient(0,16,0,46);q.addColorStop(0,col[0]);q.addColorStop(1,col[1]);
  if(f>0)for(var j=0;j<2;j++){g.globalAlpha=j?1:.45;g.fillStyle=q;g.beginPath();g.moveTo(0,48);for(var i=0;i<=48;i+=2)g.lineTo(i,lv-(j?0:1.1)+Math.sin(i*.28+t*(j?5:-4)+j*2)*w);g.lineTo(48,48);g.fill();}
  g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.55)';for(i=0;i<9;i++){var by=44-((t*(9+i%4*3)+i*7.3)%30);if(by>lv+1.5){g.beginPath();g.arc(12+((i*5.3)%25)+Math.sin(t*3+i)*.8,by,.7+(i%3)*.45,0,6.3);g.fill();}}
  g.restore();g.lineWidth=2.1;g.strokeStyle='#fff';g.lineJoin='round';g.stroke(FL);g.lineCap='round';g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(10.5,37);g.lineTo(18,24);g.stroke();
  g.fillStyle='#fff';g.beginPath();g.roundRect(15.5,1,17,4,2);g.fill();
  var ct=t-B,ox=ct>0?ct*46:0,oy=ct>0?-ct*95+ct*ct*105:0;if(ct<1.6){g.save();g.translate(24+ox*.5,-1.5+oy);g.rotate(ct>0?ct*9:0);g.fillStyle='#C98A4B';g.beginPath();g.roundRect(-4.6,-4,9.2,7,1.6);g.fill();g.fillStyle='#A86C33';g.fillRect(-4.6,.2,9.2,1.2);g.restore();}
  g.restore();
  var m=outBack((t-B-.12)/.45);if(m>0){g.save();g.translate(x,y+s*(big?8.5:9));var sw=1-cl((t-B-.12)/.7);g.scale(m*Math.cos(sw*sw*9.42),m);MEDALS.draw(g,o.medal,s*(big?13:13.5),((t-B-.6)%3.4)/.7<0?1:((t-B-.6)%3.4)/.7);g.restore();}}
 function lock(){var s=Math.min(W*.34,150)/16,x=cx(),y=cy(),k=outBack(t/.45)*(1-cl((t-B-.1)/.25)),open=out3((t-B+.2)/.2);if(k<=0)return;glow(x,y,s*18,'#F7C948',.35*cl(t/.4));
  g.save();g.translate(x,y);g.rotate(t>.45&&t<B-.15?Math.sin(t*48)*.09:0);g.scale(k*s,k*s);g.lineCap='round';g.strokeStyle='#E9E4D4';g.lineWidth=2.4;g.save();g.translate(4,-2);g.rotate(open*.55);g.translate(-4,2-open*2.2);g.beginPath();g.moveTo(-4,-1);g.lineTo(-4,-4.5);g.arc(0,-4.5,4,Math.PI,0);g.lineTo(4,-1);g.stroke();g.restore();g.fillStyle='#F7C948';g.beginPath();g.roundRect(-6.8,-2,13.6,10.6,2.3);g.fill();g.fillStyle='#5A3D00';g.beginPath();g.arc(0,2.4,1.5,0,6.3);g.fill();g.fillRect(-.6,2.6,1.2,3.1);g.restore();}
 function newGames(){var t2=t-B-.15;if(t2<0)return;var sz=Math.min(W*.33,H*.2,140),y=cy(),lx=W*.27,rx=W*.73;glow(lx,y,sz,'#9B6CC9',.35*cl(t2));glow(rx,y,sz,'#F7C948',.3*cl(t2));
  TAN.forEach(function(p,i){var k=out3((t2-i*.09)/.65);if(k<=0)return;var a=i*2.1+.6,d=(1-k)*W*.75,bob=Math.sin(t*2)*2;g.save();g.translate(lx+Math.cos(a)*d,y+Math.sin(a)*d+bob);g.rotate((1-k)*(i%2?4:-4));g.scale(sz/4,sz/4);g.fillStyle=p[p.length-1];g.strokeStyle='#1F5C2C';g.lineWidth=.06;g.beginPath();for(var j=0;j<p.length-1;j++)g[j?'lineTo':'moveTo'](p[j][0]-2,p[j][1]-2);g.closePath();g.fill();g.stroke();g.restore();});
  var k=outBack((t2-.35)/.8);if(t2>.35){var bx=rx+(1-k)*W*.8,s=sz/26;for(var i=0;i<4;i++){var pt=t2-.5-i*.1;if(pt>0&&pt<.6){g.globalAlpha=.35*(1-pt/.6);g.fillStyle='#fff';g.beginPath();g.arc(rx+sz*.55+i*16+pt*30,y+sz*.32,5+pt*16,0,6.3);g.fill();}}g.globalAlpha=1;
   g.save();g.translate(bx,y+(k<.99?0:Math.sin(t*9)*.8));g.scale(s,s);g.fillStyle='#F7C948';g.beginPath();g.roundRect(-13,-9,26,16,3);g.fill();g.fillStyle='#CDEBF7';for(i=0;i<3;i++){g.beginPath();g.roundRect(-11+i*7.7,-6.5,6.2,5.6,1.2);g.fill();}g.fillStyle='#E0A800';g.fillRect(-13,1.5,26,2);g.fillStyle='#fff';g.beginPath();g.arc(-12.4,4.6,1,0,6.3);g.fill();
   [-7,7].forEach(function(x){g.save();g.translate(x,7.4);g.rotate(-bx/s/3);g.fillStyle='#2A2A2A';g.beginPath();g.arc(0,0,3.1,0,6.3);g.fill();g.fillStyle='#B9B9B9';g.beginPath();g.arc(0,0,1.3,0,6.3);g.fill();g.fillStyle='#2A2A2A';g.fillRect(-.3,-1.3,.6,2.6);g.restore();});g.restore();}}
 this.frame=function(dt){t+=dt;step(dt);
  once('b',B,function(){var s=S();if(games){boom(cx(),cy(),60,0,W*1.1);buzz('success');}else{boom(cx(),cy()-s*22,big?120:75,big?20:11,H*(big?.95:.85),true);buzz('success');}});
  if(big)[.55,.95,1.4,1.9].forEach(function(d,i){once('f'+i,B+d,function(){boom(W*[.2,.8,.32,.7][i],H*[.2,.16,.1,.24][i],46,0,W*.75);buzz('tap');});});
  g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);if(games){lock();newGames();}else flask();parts();};
 this.end=function(){t=Math.max(t,B+1.2);fired.b=1;};}
// ---------- показ ----------
function show(o,cb){if(cur)cur.close();var d=document.createElement('div');d.id='fx';d.className='fx-'+o.kind;
 var c='<canvas></canvas><div class="fxt"><h1>'+o.title+'</h1>'+(o.sub?'<p class="fxs">'+o.sub+'</p>':'');
 if(o.kind==='games')c+='<div class="fxg"><button data-fx="tg"><b>Tangram</b><span>'+L('Собери квадрат','Build a square')+'</span><i>'+L('Играть','Play')+'</i></button><button data-fx="bo"><b>Bus Out</b><span>'+L('Развези людей','Pick everyone up')+'</span><i>'+L('Играть','Play')+'</i></button></div>';
 else if(o.next)c+='<div class="fxn"><small>'+o.nextLabel+'</small><b>'+o.next+'</b></div>';
 d.innerHTML=c+'<button class="play" data-fx="go">'+(o.btn||L('Дальше ›','Continue ›'))+'</button></div>';document.body.appendChild(d);
 var sc=new Scene(d,o),last=0,raf=0,dead=false,ready=false;
 function reveal(){if(ready)return;ready=true;d.classList.add('in');}
 function tick(n){if(dead)return;var dt=last?Math.min(.1,(n-last)/1000):0;last=n;sc.frame(dt);if(sc.time()>sc.burst+.25)reveal();raf=requestAnimationFrame(tick);}
 function close(r){if(dead)return;dead=true;cancelAnimationFrame(raf);window.removeEventListener('resize',sc.size);cur=null;d.classList.add('bye');setTimeout(function(){d.remove();},220);if(cb)cb(r);}
 d.addEventListener('click',function(e){e.stopPropagation();var b=e.target.closest('[data-fx]');if(b&&ready)close(b.dataset.fx);else if(!ready){sc.end();reveal();}});
 window.addEventListener('resize',sc.size);cur={close:close,d:d,sc:sc,reveal:reveal,stop:function(){dead=true;cancelAnimationFrame(raf);}};
 if(calm){sc.end();sc.frame(0);reveal();}else raf=requestAnimationFrame(tick);}
// ---------- что показывать ----------
function cut(s){return String(s).replace(/^[^:]*:\s*/,'');}
function starSum(S,a,b){var n=0;for(var i=a;i<=b;i++)n+=S[i]||0;return n;}
function starTxt(n,m){return '<span>★</span> '+n+L(' из ',' of ')+m;}
function stageEv(i){var s=STG[i],n=STG[i+1],k=s.b-s.a+1;return{kind:'stage',num:i+1,medal:MEDALS.get('shelf',1,i+1),title:L('Этап '+(i+1)+' пройден!','Stage '+(i+1)+' complete!'),sub:starTxt(starSum(STARS,s.a,s.b),k*3),nextLabel:L('Дальше: этап ','Next: stage ')+(i+2),next:n?cut(n.t):''};}
function stage2Ev(i){var s=C2STG[i],n=C2STG[i+1];return{kind:'stage',num:i+1,medal:MEDALS.get('shelf',2,i+1),title:L('Этап '+(i+1)+' пройден!','Stage '+(i+1)+' complete!'),sub:L('Глава 2 · ','Chapter 2 · ')+starTxt(starSum(c2stars,s[0],s[1]),(s[1]-s[0]+1)*3),nextLabel:L('Дальше: этап ','Next: stage ')+(i+2),next:n?cut(LX(n[2])):''};}
function chapEv(c){return c===1?{kind:'chapter',medal:MEDALS.get('shelf',1),title:L('Глава 1 пройдена!','Chapter 1 complete!'),sub:L('250 уровней · ','250 levels · ')+starTxt(starSum(STARS,1,250),750),nextLabel:L('Открыта глава 2','Chapter 2 is open'),next:L('Без лимита ходов, только время','No move limit, just the clock')}
 :{kind:'chapter',medal:MEDALS.get('shelf',2),title:L('Shelf пройден!','Shelf complete!'),sub:L('Все 500 уровней','All 500 levels'),nextLabel:L('Ты прошёл обе главы','Both chapters are done'),next:L('Теперь можно собрать все звёзды','Now go for every star')};}
function gamesEv(){return{kind:'games',title:L('Новые игры!','New games!'),sub:L('Ты прошёл 125 уровней Shelf','You finished 125 Shelf levels'),btn:L('Продолжить Shelf','Keep playing Shelf')};}
function frameEv(name,S,n,total){var ch=Math.floor((n-1)/250)+1,st=((n-1)%250+1)/25,sum=starSum(S.stars,n-25,n-1),gm=name==='Tangram'?'tangram':'bus';
 if(n%250===0)return{kind:'chapter',medal:MEDALS.get(gm,ch),title:name+(total>250?': '+L('глава '+ch+' пройдена!','chapter '+ch+' complete!'):L(' пройден!',' complete!')),sub:L('250 уровней · ','250 levels · ')+starTxt(starSum(S.stars,n-250,n-1),750),nextLabel:n<total?L('Открыта глава '+(ch+1),'Chapter '+(ch+1)+' is open'):L('Все уровни позади','Every level is done'),next:n<total?L('Только треугольники','Triangles only'):L('Теперь можно собрать все звёзды','Now go for every star')};
 return{kind:'stage',num:st,medal:MEDALS.get(gm,ch,st),title:L('Этап '+st+' пройден!','Stage '+st+' complete!'),sub:name+' · '+starTxt(sum,75),nextLabel:'',next:''};}
// ---------- очередь: показываем, когда игрок уходит с экрана победы ----------
var Q=[];
function run(done){var e=Q.shift();if(!e){done&&done();return;}show(e,function(r){if(r==='tg'||r==='bo'){Q=[];showHome();(r==='tg'?TG:BO).open();return;}run(done);});}
var r0=render;render=function(){var n=st&&st.n,first=st&&st.status==='win'&&!st.fxd&&(!done[n]||testMode),p=first?prog():0,had=first&&done[n];var r=r0.apply(this,arguments);
 if(first){st.fxd=true;if(enabled()){Q=[];var i=STG.findIndex(function(s){return s.b===n;});if(n===LAST)Q.push(chapEv(1));else if(i>=0)Q.push(stageEv(i));if(n===125&&(had?testMode:p<125))Q.push(gamesEv());}}return r;};
var w0=c2win;c2win=function(){var n=c2.n,first=!c2done[n]||testMode,r=w0.apply(this,arguments);if(first&&enabled()){Q=[];var i=C2STG.findIndex(function(s){return s[1]===n;});if(n===250)Q.push(chapEv(2));else if(i>=0)Q.push(stage2Ev(i));}return r;};
function guard(root,sel){root.addEventListener('click',function(e){var b=e.target.closest(sel);if(!b||!Q.length)return;e.stopImmediatePropagation();e.preventDefault();run(function(){b.click();});},true);}
guard($('ov'),'[data-act]');guard($('c2'),'#c2ov [data-c2a]');
var m0=showMap;showMap=function(){var a=arguments,t=this;if(Q.length&&!cur){run(function(){m0.apply(t,a);});return;}return m0.apply(t,a);};
var s0=startLevel;startLevel=function(){Q=[];return s0.apply(this,arguments);};var s1=c2start;c2start=function(){Q=[];return s1.apply(this,arguments);};
function hook(G,name){var o=G.open;G.open=function(){var r=o.apply(this,arguments),fr=G.fr;if(fr&&!fr.fxh){fr.fxh=true;fr.addEventListener('load',function(){var f=fr.contentWindow,w=f.win;f.win=function(){var n=f.G.i+1,was=f.S.done[n-1],r=w.apply(this,arguments);if(enabled()&&(!was||testMode)&&n%25===0){Q=[frameEv(name,f.S,n,f.LV.length)];}return r;};
 f.document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#nx,#mp');if(!b||!Q.length)return;e.stopImmediatePropagation();e.preventDefault();run(function(){b.click();});},true);});}return r;};}
hook(TG,'Tangram');hook(BO,'Bus Out');
// ---------- галерея для просмотра ----------
function gallery(){var b=function(k,ru,en){return '<button class="sbtn alt" data-g="'+k+'">'+L(ru,en)+'</button>';};$('sheet').innerHTML='<div class="sbox"><div class="grab"></div><h2>'+L('Анимации','Animations')+'</h2>'+b('s','Этап пройден','Stage complete')+b('c','Глава пройдена','Chapter complete')+b('g','Новые игры','New games')+b('e','Весь Shelf пройден','Shelf complete')+b('m','Все медали','All medals')+'<button class="sbtn txt" data-s="close">'+L('Закрыть','Close')+'</button></div>';$('sheet').dataset.after='';$('sheet').hidden=false;}
function img(gm,ch,n){return '<img class="mdi" alt="" src="'+MEDALS.url(gm,ch,n,132)+'">';}
function allMedals(){var h='<div class="sbox" style="max-height:86%;overflow:auto"><div class="grab"></div><h2>'+L('Все медали','All medals')+'</h2>';[['Shelf','shelf',1],[L('Shelf, глава 2','Shelf, chapter 2'),'shelf',2],['Tangram','tangram',1],[L('Tangram, глава 2','Tangram, chapter 2'),'tangram',2],['Bus Out','bus',1]].forEach(function(x){h+='<div class="ptitle">'+x[0]+'</div><div class="mdg">';for(var n=1;n<=11;n++)h+=img(x[1],x[2],n<11?n:0);h+='</div>';});$('sheet').innerHTML=h+'<button class="sbtn" data-g="b">'+L('Назад','Back')+'</button></div>';$('sheet').hidden=false;}
// ---------- медали в профиле ----------
function cnt(k){try{return Object.keys((JSON.parse(localStorage.getItem(k)||'{}')||{}).done||{}).length;}catch(e){return 0;}}
if(ON||testMode||/anim/.test(location.href+location.hash)){var sp0=showProfile;showProfile=function(who){sp0.apply(this,arguments);var box=$('soc').querySelector('.medals');if(!box)return;
 [].forEach.call(box.children,function(e,i){if(e.classList.contains('on')){e.className='medal mdl';e.innerHTML=img('shelf',1,i+1);}});
 var f=who==='me'?null:(FR.filter(function(x){return x.id===who;})[0]||{}).s,c=f?{c2:f.c2,t:f.tangram,b:f.bus}:{c2:Object.keys(c2done).length,t:cnt('tg_v2'),b:cnt('bo_v1')},h='';
 [['Shelf, '+L('глава 2','chapter 2'),'shelf',2,c.c2],['Tangram','tangram',1,Math.min(250,c.t||0)],['Tangram, '+L('глава 2','chapter 2'),'tangram',2,(c.t||0)-250],['Bus Out','bus',1,c.b]].forEach(function(x){var k=Math.min(10,Math.floor((x[3]||0)/25));if(k<1)return;h+='<div class="ptitle">'+x[0]+'</div><div class="medals">';for(var n=1;n<=10;n++)h+=n<=k?'<span class="medal mdl">'+img(x[1],x[2],n)+'</span>':'<span class="medal">'+n+'</span>';h+='</div>';});
 if(h)box.insertAdjacentHTML('afterend',h);};}
var gi=0;$('sheet').addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;e.stopImmediatePropagation();var k=b.dataset.g;if(k==='m'){allMedals();return;}if(k==='b'){gallery();return;}show(k==='s'?stageEv(gi++%10):k==='c'?chapEv(1):k==='e'?chapEv(2):gamesEv(),function(r){if(r==='tg'||r==='bo'){showHome();(r==='tg'?TG:BO).open();}});},true);
window.FX={show:show,active:function(){return !!cur;},cur:function(){return cur;},skip:function(){if(!cur)return;if(cur.d.classList.contains('in'))cur.close('go');else{cur.sc.end();cur.reveal();}},queue:function(){return Q;},gallery:gallery,ev:{stage:stageEv,stage2:stage2Ev,chap:chapEv,games:gamesEv,frame:frameEv}};
var sp='';try{sp=Telegram.WebApp.initDataUnsafe.start_param||'';}catch(e){}if(sp==='anim'||/[?&]anim=1/.test(location.search)){giftShown=true;showHome();gallery();}
})();
