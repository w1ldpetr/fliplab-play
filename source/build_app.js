// Основная версия (ссылка для друзей) и сборка для App Store: анимации, медали и окно закрытой игры поверх утверждённых версий.
// node build_app.js main | ios
const fs=require('fs');const who=process.argv[2];
const ok=(c,m)=>{if(!c)throw new Error(m)};
const orig=fs.readFileSync('orig.html','utf8');
let h=who==='main'?orig:fs.readFileSync('ios_base.html','utf8');
const rep=(a,b)=>{const n=h.split(a).length-1;ok(n===1,a.slice(0,60)+' x'+n);h=h.replace(a,()=>b)};
const between=(s,a,b)=>{const i=s.indexOf(a);ok(i>=0&&s.indexOf(a,i+1)<0,'from '+a.slice(0,40));const j=s.indexOf(b,i);ok(j>=0,'to '+b.slice(0,40));return s.slice(i,j)};
// стили анимаций и окна берём из сборки для Telegram, чтобы они не расходились
const tgcss=fs.readFileSync('build_tg.js','utf8').match(/^const css='(.*)';$/m)[1];
let css=between(tgcss,'#fx{position:fixed','#flsplash{');
if(who==='ios'){
  // две игры, которых в сборке для App Store ещё не было
  rep('<style>/*app*/',between(orig,'#tg{position:absolute','</style>').replace(/^/,'<style>')+'</style>\n<style>/*app*/');
  const L=orig.split('\n'),line=s=>{const r=L.filter(l=>l.startsWith(s));ok(r.length===1,s+' '+r.length);return r[0]};
  const div=line('<div id="tg" hidden>');rep('<div class="c2" id="c2" hidden></div>\n','<div class="c2" id="c2" hidden></div>\n'+div+'\n');
  rep('function showHome(){cancelDrag();stopTimer();',line('function gameCards(){')+'\nfunction showHome(){cancelDrag();stopTimer();if(window.TG)TG.hide();if(window.BO)BO.hide();');
  rep("\n+'<div class=\"hbottom\">","\n+gameCards()\n+'<div class=\"hbottom\">");
  const ab='</script>\n<script>\nvar TGDOC=',i=orig.indexOf(ab);ok(i>0,'games');
  let games=orig.slice(i+10);games=games.slice(0,games.lastIndexOf('</script>'));
  const seed=games.indexOf("(function(){try{if(!localStorage.getItem('tg_demo_seed'))");ok(seed>0,'seed');
  games=games.slice(0,seed)+'showHome();\n';
  const e=h.lastIndexOf('</body>');h=h.slice(0,e)+games+'</script>\n'+h.slice(e);
  // вырез и полоса внизу iPhone: страница ровно по высоте экрана, кнопки не уходят под край
  css+=':root{padding-bottom:0!important}body.th-w3 .screen{min-height:calc(100vh - env(safe-area-inset-top,0px));min-height:calc(100dvh - env(safe-area-inset-top,0px));padding-top:10px}.map,.home,.sheet,.ov,.c2,#tg,#bo{border-radius:0!important}.home,.map{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 18px)!important}.sheet{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 10px)!important}#tg,#bo{box-sizing:border-box;padding-bottom:env(safe-area-inset-bottom,0px)}';
}
// «Сбросить прогресс» сбрасывает и вторую главу, и Tangram с Bus Out
rep("if(b.dataset.sure){done={};seen={};STARS={};save();","if(b.dataset.sure){['c2done','c2best','c2stars','tg_v2','bo_v1'].forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});c2done={};c2best={};c2stars={};[TG,BO].forEach(function(g){if(g.fr){g.fr.remove();g.fr=null;}});done={};seen={};STARS={};save();");
const hd=h.lastIndexOf('</head>');h=h.slice(0,hd)+'<style>/*fx*/'+css+'</style>\n'+h.slice(hd);
const lay=f=>fs.readFileSync(f,'utf8');let fx=lay('fx.js').replace('__FX__','true').replace(/^\/\/ Праздничные.*$/m,'// Праздничные анимации: этап, глава, новые игры.');
if(who==='ios'){const n=fx.split(/^var sp=.*$/m).length;ok(n===2,'sp');fx=fx.replace(/^var sp=.*$/m,'');}
let js='<script>\n'+lay('medals.js')+fx+'</script>\n<script>\n'+lay('lock.js')+'</script>\n';
if(who==='main')js+="<script>\n// просмотр анимаций и медалей из настроек (для проверки)\n(function(){var s0=showSettings;showSettings=function(){s0.apply(this,arguments);var r=$('sheet').querySelector('[data-s=\"reset\"]');if(!r)return;var ru=LANG==='ru',l=document.createElement('label');l.className='srow';l.innerHTML=(ru?'Анимации и медали (для проверки)':'Animations and medals (for testing)')+'<button class=\"rb\" style=\"width:auto;height:auto;padding:4px 12px;border-radius:999px\" data-fxgal>'+(ru?'Смотреть':'View')+'</button>';r.parentNode.before(l);l.querySelector('button').onclick=function(e){e.stopPropagation();e.preventDefault();FX.gallery();};};})();\n</script>\n";
const e=h.lastIndexOf('</body>');h=h.slice(0,e)+js+h.slice(e);
if(who==='ios')for(const bad of ['googleapis','tg_demo_seed','data-s="ad"','data-s="refill"','id="tm"\'','elegram','sslip.io'])console.log('ios:',bad,h.split(bad).length-1);
const out=who==='main'?'dist-main/index.html':'dist-ios/index.html';fs.mkdirSync(out.split('/')[0],{recursive:true});fs.writeFileSync(out,h);console.log(out,h.length);
