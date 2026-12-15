// Окно закрытой игры: живая картинка, правило, прогресс до уровня 125 и один пробный уровень.
(function(){
var NEED=125,COL=['#E5484D','#5B9BD5','#3FB37F','#F28C28','#9B6CC9'],TAN=[[[0,4],[4,4],[2,2],'#F2A33A'],[[0,4],[0,0],[2,2],'#E5484D'],[[4,4],[4,2],[3,3],'#F7C948'],[[3,1],[4,2],[3,3],[2,2],'#3FB37F'],[[2,2],[1,1],[3,1],'#9B6CC9'],[[4,0],[2,0],[4,2],'#5B9BD5'],[[0,0],[2,0],[3,1],[1,1],'#E66FA8']];
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function L(ru,en){return LANG==='ru'?ru:en;}
function cl(x){return Math.max(0,Math.min(1,x));}
function io(x){x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}
function back(x){x=cl(x);return 1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);}
var GM={tg:{G:function(){return TG;},n:'Tangram',k:'tg_v2',t:function(){return L('Собери квадрат из разноцветных кусочков','Build a square from colorful pieces');}},
 bo:{G:function(){return BO;},n:'Bus Out',k:'bo_v1',t:function(){return L('Выведи автобусы и развези людей по цветам','Drive the buses out and pick people up by color');}}};
function tried(k){try{return !!JSON.parse(localStorage.getItem(GM[k].k)||'{}').done[0];}catch(e){return false;}}
// ---------- живые картинки ----------
function tan(g,W,H,t){var T=4.6,q=calm?2.5:t%T,s=H*.8/4,x0=W/2-2*s,y0=H/2-2*s;g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([5,5]);g.lineWidth=2;g.strokeRect(x0,y0,4*s,4*s);g.setLineDash([]);
 TAN.forEach(function(p,i){var a=back((q-.25-i*.22)/.5)*(1-io((q-3.7)/.6)),side=i%2?1:-1,hx=side*(W*.36+(i%3)*8),hy=((i*37)%70-35)/100*H,n=p.length-1,cx=0,cy=0;for(var j=0;j<n;j++){cx+=p[j][0]/n;cy+=p[j][1]/n;}
  var tx=x0+cx*s,ty=y0+cy*s,x=W/2+hx+(tx-W/2-hx)*a,y=H/2+hy+(ty-H/2-hy)*a,z=.62+.38*a;g.save();g.translate(x,y);g.scale(z*s,z*s);g.beginPath();for(j=0;j<n;j++)g[j?'lineTo':'moveTo'](p[j][0]-cx,p[j][1]-cy);g.closePath();g.fillStyle=p[n];g.fill();g.lineWidth=.07;g.lineJoin='round';g.strokeStyle='#1F5C2C';g.stroke();g.restore();});
 var f=cl((q-2.4)/.35);if(f>0&&f<1){g.globalAlpha=.6*(1-f);g.fillStyle='#fff';g.fillRect(x0,y0,4*s,4*s);g.globalAlpha=1;}}
function man(g,x,y,r,c){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(x,y+r*1.05,r*.8,r*.22,0,0,6.3);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.3);g.fill();g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,.75)';g.stroke();g.fillStyle='#fff';[-.34,.34].forEach(function(d){g.beginPath();g.arc(x+d*r,y-r*.14,r*.23,0,6.3);g.fill();});g.fillStyle='#222';[-.34,.34].forEach(function(d){g.beginPath();g.arc(x+d*r,y-r*.11,r*.11,0,6.3);g.fill();});g.strokeStyle='#222';g.lineWidth=1.3;g.beginPath();g.arc(x,y+r*.14,r*.34,.35,2.8);g.stroke();}
function bus(g,W,H,t){var T=4,k=calm?0:Math.floor(t/T),q=calm?2.2:t%T,C=COL[k%5],C2=COL[(k+1)%5],ry=H*.8,bw=H*.78,bh=H*.4,r=H*.085,gap=r*2.35,stop=W*.7;
 g.fillStyle='#4A5560';g.beginPath();g.roundRect(0,ry-H*.1,W,H*.24,8);g.fill();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.setLineDash([12,10]);g.beginPath();g.moveTo(0,ry+H*.04);g.lineTo(W,ry+H*.04);g.stroke();g.setLineDash([]);
 var x=stop+(1-back((q-.05)/.85))*W*.75-Math.pow(cl((q-2.75)/1),2)*W*1.35,by=ry-bh*.98+(q>1&&q<2.4?-Math.abs(Math.sin(q*11))*1.5:0),shift=io((q-2.3)/.7)*3,seat=0;
 for(var j=0;j<3;j++)if(q>1.35+j*.32)seat++;
 var front=stop-bw*.62;for(j=5;j>=0;j--){var ab=cl((q-1-j*.32)/.35),px=front-j*gap,py=ry-H*.2;if(j<3){if(ab>=1)continue;px+=(stop-px)*ab;py-=Math.sin(ab*3.14)*H*.3;man(g,px,py,r*(1-.25*ab),C);}else man(g,px+shift*gap,py-Math.abs(Math.sin(shift*3.14))*3,r,C2);}
 for(j=0;j<3;j++){var fx=front-(j+6)*gap+shift*gap;if(shift>0)man(g,fx,ry-H*.2,r,C2);}
 g.save();g.translate(x,by);g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(0,bh*1.1,bw*.5,bh*.09,0,0,6.3);g.fill();g.fillStyle=C;g.beginPath();g.roundRect(-bw/2,0,bw,bh*.92,bh*.2);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-bw*.46,bh*.08,bw*.92,bh*.06);
 for(j=0;j<3;j++){g.fillStyle='#EAF7FC';g.beginPath();g.roundRect(-bw*.42+j*bw*.29,bh*.2,bw*.25,bh*.34,4);g.fill();if(j<seat)man(g,-bw*.295+j*bw*.29,bh*.4,r*.62,C);}
 g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-bw/2,bh*.64,bw,bh*.08);g.fillStyle='#FFF3B0';g.beginPath();g.arc(-bw*.48,bh*.78,bh*.07,0,6.3);g.fill();[-.27,.27].forEach(function(d){g.fillStyle='#222';g.beginPath();g.arc(d*bw,bh*.95,bh*.17,0,6.3);g.fill();g.fillStyle='#C9C9C9';g.beginPath();g.arc(d*bw,bh*.95,bh*.075,0,6.3);g.fill();});g.restore();}
function play(cv,k){var D=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight,g=cv.getContext('2d'),t0=0;cv.width=W*D;cv.height=H*D;
 (function tick(n){if(!cv.isConnected||$('sheet').hidden)return;t0=t0||n||0;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);(k==='tg'?tan:bus)(g,W,H,cv.dataset.t?+cv.dataset.t:((n||0)-t0)/1000);requestAnimationFrame(tick);})(0);}
// ---------- окно ----------
function open(k){var m=GM[k],p=Math.min(NEED,prog()),d=tried(k);
 var sh='<button class="sbtn'+(d?'':' alt')+'" data-lk="shelf">'+L('Играть в Shelf','Play Shelf')+'</button>',tr='<button class="sbtn'+(d?' alt':'')+'" data-lk="try" data-k="'+k+'">'+(d?L('Пройти пробный ещё раз','Play the trial again'):L('Попробовать один уровень','Try one level'))+'</button>';
 $('sheet').innerHTML='<div class="sbox lkw"><div class="grab"></div><canvas class="lkc"></canvas><h2>'+m.n+'</h2><p>'+m.t()+'</p><div class="lkp"><i><b style="width:'+Math.max(2,p/NEED*100)+'%"></b></i><span>'+L('Shelf: '+p+' из '+NEED+' уровней','Shelf: '+p+' of '+NEED+' levels')+'</span></div>'
 +(d?'<p class="lkd">✓ '+L('Пробный уровень пройден. Остальные откроются после '+NEED+' уровней Shelf','Trial level done. The rest opens after '+NEED+' Shelf levels')+'</p>':'')
 +(d?sh+tr:tr+sh)+'<button class="sbtn txt" data-lk="x">'+L('Закрыть','Close')+'</button></div>';
 $('sheet').dataset.after='';$('sheet').hidden=false;play($('sheet').querySelector('.lkc'),k);}
// ---------- пробный уровень: только первый, карта и следующие уровни закрыты ----------
function trial(k){var G=GM[k].G(),had=!!G.fr;G.trial='opening';
 function go(){var f=G.fr.contentWindow;if(!f.lkw){f.lkw=true;var m0=f.map,w0=f.win,st=f.document.createElement('style');st.textContent='body.trial #nx{display:none!important}';f.document.head.appendChild(st);
   f.map=function(){if(!G.trial)return m0.apply(f,arguments);if(G.trial==='opening')return;G.trial=null;f.document.body.classList.remove('trial');f.stop();G.hide();showHome();open(k);};
   f.win=function(){var r=w0.apply(this,arguments);if(G.trial){var n=0,iv=setInterval(function(){var b=f.document.getElementById('mp');if(b){b.textContent=L('Готово','Done');b.className='btn';clearInterval(iv);}else if(++n>40)clearInterval(iv);},30);try{FLTG.buzz('success');}catch(e){}}return r;};}
  f.document.body.classList.add('trial');G.trial='on';f.play(0);}
 $('sheet').hidden=true;G.open();if(had)go();else G.fr.addEventListener('load',go,{once:true});}
var s0=showHome;showHome=function(){[TG,BO].forEach(function(G){if(G.trial&&G.trial!=='opening'){G.trial=null;try{G.fr.contentDocument.body.classList.remove('trial');}catch(e){}}});return s0.apply(this,arguments);};
$('home').addEventListener('click',function(e){var c=e.target.closest('[data-tg=lock]');if(!c)return;e.stopImmediatePropagation();open(c.parentNode.children[0]===c?'tg':'bo');},true);
$('sheet').addEventListener('click',function(e){var b=e.target.closest('[data-lk]');if(!b)return;e.stopImmediatePropagation();var a=b.dataset.lk;if(a==='x')showHome();else if(a==='try')trial(b.dataset.k);else{showMap();var n=$('map').querySelector('[data-n="'+nextLevel()+'"]');if(n)n.click();}},true);
window.LK={open:open,trial:trial};
})();
