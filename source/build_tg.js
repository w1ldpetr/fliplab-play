// Сборка версии для Telegram из полной версии игры (orig.html) и выпускных правок iOS-сборки.
const fs=require('fs');const O=fs.readFileSync('orig.html','utf8').split('\n');const I=fs.readFileSync('/home/claude/fliplab-ios/www/index.html','utf8').split('\n');
const ok=(c,m)=>{if(!c)throw new Error(m)};
const only=(a,s)=>{const r=a.map((l,i)=>l.startsWith(s)?i:-1).filter(i=>i>=0);ok(r.length===1,s+' -> '+r.length);return r[0]};
const take=(s)=>{O[only(O,s)]=I[only(I,s)]};
take("ov.innerHTML='<div class=\"rc\"><div class=\"rbadge\" style=\"background:#E5484D\">'");   // проигрыш без кнопки рекламы
take("$('sheet').innerHTML=LX('<div class=\"sbox\"><div class=\"grab\"></div><svg width=\"64\""); // нет жизней: без рекламы и покупки
take("$('sheet').innerHTML=LX('<div class=\"sbox\"><h2>Настройки</h2>");                         // настройки без проверочных кнопок
take('var FR=[');take('if(me){');                                                                // без примеров друзей
O[only(O,"+'<div class=\"hbottom\">")]=I[only(I,"+'<div class=\"hbottom\">")];
O[only(O,"$('sheet').addEventListener('change',function(e){if(e.target.id==='tm')")]='';
O.splice(only(O,'var EN={')+1,0,I[only(I,'Object.assign(EN,{"</div><button')]);
const seed=only(O,"(function(){try{if(!localStorage.getItem('tg_demo_seed'))");O[seed]='showHome();';
let h=O.join('\n');
const rep=(a,b)=>{ok(h.split(a).length===2,a+' x'+(h.split(a).length-1));h=h.replace(a,()=>b)};
rep('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap">\n','');
h=h.replace(/<meta name="claude:search"[^\n]*\n/,'<meta name="description" content="FlipLab: Shelf, Tangram, Bus Out">\n<meta name="theme-color" content="#1F5C2C">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black">\n<meta name="apple-mobile-web-app-title" content="FlipLab">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" type="image/png" href="icon-192.png">\n<link rel="manifest" href="manifest.webmanifest">\n<script src="telegram-web-app.js"></script>\n');
rep('initial-scale=1, viewport-fit=cover">\n<title>FlipLab','initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">\n<title>FlipLab');
rep('op=prog()>=125,','op=testMode||prog()>=125,');
rep("if(b.dataset.sure){done={};seen={};STARS={};save();","if(b.dataset.sure){['c2done','c2best','c2stars','tg_v2','bo_v1'].forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});c2done={};c2best={};c2stars={};[TG,BO].forEach(function(g){if(g.fr){g.fr.remove();g.fr=null;}});done={};seen={};STARS={};save();");
h=h.split(' (из сумки или за рекламу)').join('').split(' (from the bag or for an ad)').join('');
const css='<style>:root{padding:0!important}html,body{height:100%;background:#1F5C2C;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}body.th-w3 main{max-width:none;margin:0;padding:0}#lvl,#info{display:none!important}body.th-w3 .screen{border-radius:0;min-height:100vh;min-height:100dvh;max-width:520px;margin:0 auto;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 12px)}.map,.home,.sheet,.ov,.c2,#tg,#bo{border-radius:0!important}.home,.map{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 18px)!important}.sheet{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 10px)!important}body.tight #shelves .slot{width:var(--sh);height:var(--sh);justify-self:center}body.tight #shelves .shelf{padding-top:8px}body.tight.spr #shelves .em[data-k],body.tight .spr #shelves .em[data-k],body.tight #shelves .em[data-k]{width:min(40px,calc(var(--sh)*.94))!important;height:min(40px,calc(var(--sh)*.94))!important}body.tight #shelves .fk{flex:none;margin:calc((var(--sh) - 48px)/2);transform:scale(var(--fk,.8))}body.tight #shelves{gap:9px 7px}body.tight .top{margin-bottom:9px}body.tight .bottom{margin-top:10px!important}body.tight .belt{margin-bottom:18px!important}.gplay2{border:0;border-radius:999px;background:#F7C948;color:#3A2A00;font:800 13px system-ui;padding:7px 14px;cursor:pointer}.gno{border:0;background:none;color:#CDEBD3;font-size:16px;padding:6px;cursor:pointer}.plink{border:0;background:none;color:#F7C948;font:700 13px system-ui;text-decoration:underline;cursor:pointer;padding:6px}#soc .play.wide{margin-top:6px}.map.soc{padding-bottom:40px}#flsplash{position:absolute;inset:0;z-index:99;background:#1F5C2C;display:grid;place-items:center}</style>\n</head>';
h=h.replace('</head>',()=>css);
const e=h.lastIndexOf('</body>');h=h.slice(0,e)+'<script>\n'+fs.readFileSync('tg-layer.js','utf8')+'</script>\n<script>\n'+fs.readFileSync('online.js','utf8').replace('__API__',()=>process.env.API||'')+'</script>\n'+h.slice(e);
for(const bad of ['googleapis','за рекламу).','for an ad).','data-s="ad"','id="tm"\'','data-s="refill"','claude:search','tg_demo_seed'])console.log(bad,h.split(bad).length-1);
fs.writeFileSync(process.env.OUT||'dist/index.html',h);console.log(h.length);
