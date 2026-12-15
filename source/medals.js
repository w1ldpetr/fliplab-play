// Медали: у каждого этапа своя форма, цвет и рисунок. Рисуются кодом, одинаково на всех телефонах.
var MEDALS=(function(){
// цвета: светлый, основной, тёмный, рисунок
var M={bronze:['#FFD2A6','#D98A4A','#8A4B1C','#4A2508'],steel:['#FFFFFF','#B9C4CF','#6B7885','#2F3A45'],copper:['#FFC7B0','#E0704A','#8E3519','#47150A'],silver:['#FFFFFF','#D9DEE6','#8D96A3','#37414D'],ice:['#FFFFFF','#8FDCF5','#2C8DB8','#0B4361'],sapphire:['#BFD9FF','#4C83E0','#1E3F8F','#FFFFFF'],ember:['#FFE39A','#FF9A2E','#B4530A','#4F2000'],aqua:['#D2FFF4','#35C7AE','#0E7264','#FFFFFF'],amethyst:['#EBD3FF','#A066DB','#57258F','#FFFFFF'],gold:['#FFF2B8','#F7C948','#B07C00','#5A3D00'],ruby:['#FFC9CC','#E5484D','#8F1620','#FFFFFF'],emerald:['#CBF7D2','#3FB35A','#146129','#FFFFFF'],pink:['#FFDDF0','#E66FA8','#94275F','#FFFFFF'],night:['#A9B6D9','#3C4A78','#171F3D','#F7C948']};
function poly(g,n,R,rot,inn){g.beginPath();var k=inn?n*2:n;for(var i=0;i<k;i++){var a=(rot||-Math.PI/2)+i/k*6.28319,r=inn&&i%2?R*inn:R;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}g.closePath();}
function wavy(g,n,R,d){g.beginPath();for(var i=0;i<=180;i++){var a=i/180*6.28319,r=R*(1-d/2+d/2*Math.cos(a*n));g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}g.closePath();}
function gear(g,n,R){g.beginPath();for(var i=0;i<n;i++){var a=i/n*6.28319,s=6.28319/n;[[0,.86],[.14,1],[.42,1],[.56,.86]].forEach(function(p,j){g[i||j?'lineTo':'moveTo'](Math.cos(a+p[0]*s)*R*p[1],Math.sin(a+p[0]*s)*R*p[1]);});}g.closePath();}
var SH={round:function(g,R){g.beginPath();g.arc(0,0,R*.97,0,6.3);},scallop:function(g,R){wavy(g,14,R,.1);},
shield:function(g,R){g.beginPath();g.moveTo(0,-R*1.02);g.quadraticCurveTo(R*.5,-R*.72,R*.92,-R*.74);g.quadraticCurveTo(R*1.02,R*.42,0,R*1.08);g.quadraticCurveTo(-R*1.02,R*.42,-R*.92,-R*.74);g.quadraticCurveTo(-R*.5,-R*.72,0,-R*1.02);g.closePath();},
gear:function(g,R){gear(g,12,R*1.05);},hex:function(g,R){poly(g,6,R*1.06);},flower:function(g,R){wavy(g,6,R*1.08,.2);},gem:function(g,R){poly(g,8,R*1.05,-Math.PI/2+Math.PI/8);},sun:function(g,R){poly(g,16,R*1.1,0,.84);},star8:function(g,R){poly(g,8,R*1.12,0,.8);},drop:function(g,R){wavy(g,9,R*1.06,.16);},burst:function(g,R){poly(g,24,R*1.1,0,.9);}};
for(var q=3;q<=13;q++)(function(n){SH['p'+n]=function(g,R){poly(g,n,R*(n<5?1.16:1.06),n===4?-Math.PI/4:0);};})(q);
// рисунки в поле от -12 до 12
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function dot(g,x,y,r){g.beginPath();g.arc(x,y,r,0,6.3);g.fill();}
var FLP=new Path2D('M-3 -10H3V-3.5L9 7Q10 10 7 10H-7Q-10 10 -9 7L-3 -3.5Z'),TAN=[[[-9,9],[9,9],[0,0],'#F2A33A'],[[-9,9],[-9,-9],[0,0],'#E5484D'],[[9,9],[9,0],[4.5,4.5],'#F7C948'],[[4.5,-4.5],[9,0],[4.5,4.5],[0,0],'#3FB37F'],[[0,0],[-4.5,-4.5],[4.5,-4.5],'#9B6CC9'],[[9,-9],[0,-9],[9,0],'#5B9BD5'],[[-9,-9],[0,-9],[4.5,-4.5],[-4.5,-4.5],'#E66FA8']];
var IC={shelf:function(g){[-7,0,7].forEach(function(x){dot(g,x,-2.2,3);});rr(g,-11.5,2.6,23,4,1.4);g.fill();},
lock:function(g){g.lineWidth=2.8;g.beginPath();g.moveTo(-4.6,-1);g.lineTo(-4.6,-4.6);g.arc(0,-4.6,4.6,Math.PI,0);g.lineTo(4.6,-1);g.stroke();rr(g,-8,-2,16,12,2.6);g.fill();},
belt:function(g){g.lineWidth=2.4;rr(g,-11,.5,22,8.4,4.2);g.stroke();[-6,0,6].forEach(function(x){dot(g,x,4.7,1.7);});rr(g,-8.5,-7.5,6.4,6,1.2);g.fill();g.beginPath();g.moveTo(1,-4.6);g.lineTo(8.5,-4.6);g.moveTo(5.4,-7.7);g.lineTo(8.7,-4.6);g.lineTo(5.4,-1.5);g.stroke();},
snow:function(g){g.lineWidth=2.1;for(var i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-10.5);g.moveTo(-3.2,-9);g.lineTo(0,-6);g.lineTo(3.2,-9);g.stroke();g.restore();}},
loop:function(g){g.lineWidth=2.9;g.beginPath();g.arc(0,0,7.8,-2.6,.15);g.stroke();g.beginPath();g.arc(0,0,7.8,.55,3.3);g.stroke();[[7.9,1.6,.25],[-7.9,-1.6,3.39]].forEach(function(p){g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.beginPath();g.moveTo(-4.2,-1.6);g.lineTo(4.2,-1.6);g.lineTo(0,4.2);g.fill();g.restore();});dot(g,0,0,2.5);},
flask:function(g){g.lineWidth=2.2;g.stroke(FLP);g.save();g.clip(FLP);g.fillRect(-12,2,24,12);g.restore();g.lineWidth=2.6;g.beginPath();g.moveTo(-4.6,-10.4);g.lineTo(4.6,-10.4);g.stroke();},
crown:function(g){g.beginPath();g.moveTo(-10,7);g.lineTo(-11,-6);g.lineTo(-5,0);g.lineTo(0,-9);g.lineTo(5,0);g.lineTo(11,-6);g.lineTo(10,7);g.closePath();g.fill();},
lift:function(g){[-6.5,6.5].forEach(function(x){rr(g,x-4.7,3,9.4,4.6,1.3);g.fill();});g.lineWidth=2.8;g.beginPath();g.moveTo(0,.5);g.lineTo(0,-9);g.moveTo(-4.4,-5);g.lineTo(0,-9.4);g.lineTo(4.4,-5);g.stroke();},
many:function(g){for(var y=-1;y<2;y++)for(var x=-1;x<2;x++)dot(g,x*7,y*7,2.7);},
sixty:function(g){g.font='700 17px Fredoka,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('60',0,1);},
star:function(g){poly(g,5,11,0,.45);g.fill();},
cup:function(g){g.beginPath();g.moveTo(-6.5,-10);g.lineTo(6.5,-10);g.quadraticCurveTo(6.5,2,0,3);g.quadraticCurveTo(-6.5,2,-6.5,-10);g.fill();g.lineWidth=2;g.beginPath();g.arc(-7,-5.5,3.4,1.2,4.9);g.stroke();g.beginPath();g.arc(7,-5.5,3.4,-1.8,1.9);g.stroke();g.fillRect(-1.4,2,2.8,5);rr(g,-6,6.5,12,3.6,1);g.fill();},
tan:function(g){TAN.forEach(function(p){g.beginPath();for(var i=0;i<p.length-1;i++)g[i?'lineTo':'moveTo'](p[i][0],p[i][1]);g.closePath();g.fillStyle=p[p.length-1];g.fill();g.lineWidth=.8;g.strokeStyle='#fff';g.stroke();});},
tri:function(g){[[-9,9,9,9,0,0,'#E5484D'],[-9,9,-9,-9,0,0,'#F7C948'],[9,9,9,-9,0,0,'#5B9BD5'],[-9,-9,9,-9,0,0,'#3FB37F']].forEach(function(p){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);g.lineTo(p[4],p[5]);g.closePath();g.fillStyle=p[6];g.fill();g.lineWidth=.8;g.strokeStyle='#fff';g.stroke();});},
bus:function(g,c){g.fillStyle=c||'#F7C948';rr(g,-11,-7.5,22,13,2.6);g.fill();g.fillStyle='#EAF7FC';[-8.8,-2.5,3.8].forEach(function(x){rr(g,x,-5,5,4.6,1);g.fill();});g.fillStyle='rgba(0,0,0,.22)';g.fillRect(-11,1.4,22,1.7);[-6,6].forEach(function(x){g.fillStyle='#222';dot(g,x,6,2.8);g.fillStyle='#ccc';dot(g,x,6,1.1);});}};
function laurel(g,R){g.fillStyle='#3FB35A';[-1,1].forEach(function(s){for(var i=0;i<8;i++){var a=Math.PI/2+s*(.35+i*.29),r=R*1.2;g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.rotate(a+s*.55+(s>0?0:Math.PI));g.fillStyle=i%2?'#3FB35A':'#7ED38A';g.beginPath();g.ellipse(0,0,R*.1,R*.23,0,0,6.3);g.fill();g.restore();}});}
// s={shape,c,icon:[...],num,ribbon,wreath,bus}
function draw(g,s,R,gl){var c=M[s.c],path=SH[s.shape];g.save();g.lineJoin='round';g.lineCap='round';
 if(s.ribbon){[[-1,s.ribbon],[1,s.ribbon]].forEach(function(p){g.save();g.rotate(p[0]*-.32);g.fillStyle=p[1];g.beginPath();g.moveTo(-R*.27,R*.5);g.lineTo(R*.27,R*.5);g.lineTo(R*.27,R*1.62);g.lineTo(0,R*1.4);g.lineTo(-R*.27,R*1.62);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-R*.06,R*.5,R*.12,R*.96);g.restore();});}
 if(s.wreath)laurel(g,R);
 g.save();g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=R*.22;g.shadowOffsetY=R*.07;g.fillStyle=c[2];path(g,R*1.08);g.fill();g.restore();
 var q=g.createLinearGradient(-R,-R,R,R);q.addColorStop(0,c[0]);q.addColorStop(.5,c[1]);q.addColorStop(1,c[2]);g.fillStyle=q;path(g,R);g.fill();
 q=g.createLinearGradient(R*.7,R*.7,-R*.7,-R*.7);q.addColorStop(0,c[0]);q.addColorStop(.55,c[1]);q.addColorStop(1,c[1]);g.fillStyle=q;path(g,R*.82);g.fill();g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=R*.035;g.stroke();
 var n=s.icon.length,up=s.num?-R*.1:0,P=n===1?[[0,0,.051]]:n===2?[[-.34,0,.031],[.34,0,.031]]:[[-.34,-.2,.027],[.34,-.2,.027],[0,.27,.027]];if(s.shape==='p3')up+=R*.16;
 s.icon.forEach(function(k,i){g.save();g.translate(P[i][0]*R,P[i][1]*R+up);var z=P[i][2]*R*(s.big||1);g.scale(z,z);g.fillStyle=g.strokeStyle=c[3];IC[k](g,s.bus);g.restore();});
 if(gl!==undefined&&gl<1){g.save();path(g,R);g.clip();g.rotate(.5);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-R*1.7+gl*R*3.4,-R*2,R*.35,R*4);g.restore();}
 if(s.num){var w=R*(String(s.num).length>1?.78:.62),h=R*.46,y=R*.74;g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=R*.1;g.fillStyle=c[2];rr(g,-w/2,y-h/2,w,h,h/2);g.fill();g.restore();g.strokeStyle='#fff';g.lineWidth=R*.04;rr(g,-w/2,y-h/2,w,h,h/2);g.stroke();g.fillStyle='#fff';g.font='700 '+R*.36+'px Fredoka,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(s.num,0,y+R*.025);}
 g.restore();}
var S1=[['scallop','bronze',['shelf']],['shield','steel',['lock']],['gear','copper',['belt']],['hex','silver',['lock','belt']],['flower','ice',['snow']],['gem','sapphire',['lock','belt','snow']],['sun','ember',['loop']],['star8','aqua',['loop','snow']],['drop','amethyst',['flask']],['burst','gold',['crown']]],
S2=[['round','emerald',['lift']],['gem','pink',['many']],['flower','sapphire',['lift','snow']],['drop','aqua',['lift','flask']],['shield','ruby',['lift','lock']],['star8','ember',['sixty']],['gear','amethyst',['loop']],['hex','ice',['loop','snow']],['sun','copper',['loop','flask','lock']],['burst','night',['crown']]],
RB=['#E5484D','#5B9BD5','#9B6CC9','#3FB37F','#E66FA8','#F28C28','#2C8DB8','#8A5AC9','#25A58D','#E5484D'],TC=['bronze','emerald','sapphire','pink','aqua','ember','amethyst','ruby','ice','gold'],BS=['p8','shield','round','hex','gear','drop','gem','flower','sun','burst'],BB=['#F7C948','#E5484D','#5B9BD5','#3FB37F','#E66FA8','#9B6CC9','#FF9A2E','#35C7AE','#FFFFFF','#F7C948'],BC=['night','silver','steel','sapphire','emerald','silver','amethyst','night','ruby','emerald'];
function mk(a,n){return{shape:a[0],c:a[1],icon:a[2],num:n};}
function get(game,ch,n){var i=n-1;
 if(game==='tangram')return n?{shape:'p'+(n+3),c:TC[ch===2?9-i:i],icon:[ch===2?'tri':'tan'],num:n,ribbon:ch===2?RB[i]:null,big:n===1?1.15:.92}:{shape:'burst',c:ch===2?'night':'gold',icon:[ch===2?'tri':'tan'],wreath:true,ribbon:'#9B6CC9'};
 if(game==='bus')return n?{shape:BS[i],c:BC[i],icon:['bus'],bus:BB[i],num:n}:{shape:'burst',c:'gold',icon:['bus'],bus:'#E5484D',wreath:true,ribbon:'#E5484D'};
 if(!n)return ch===2?{shape:'star8',c:'night',icon:['cup'],wreath:true,ribbon:'#F7C948'}:{shape:'burst',c:'gold',icon:['star'],wreath:true,ribbon:'#E5484D'};
 var s=mk((ch===2?S2:S1)[i],n);if(ch===2)s.ribbon=RB[i];return s;}
var cache={};function url(game,ch,n,px){var k=[game,ch,n,px].join();if(cache[k])return cache[k];var c=document.createElement('canvas');c.width=c.height=px;var g=c.getContext('2d'),s=get(game,ch,n);g.translate(px/2,px*(s.ribbon?.4:.5));draw(g,s,px*(s.ribbon?.31:.4));return cache[k]=c.toDataURL();}
return{draw:draw,get:get,url:url};})();
