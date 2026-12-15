from playwright.sync_api import sync_playwright
res=[]
def ok(n,c):res.append(bool(c));print('OK ' if c else 'FAIL',n)
SEED="var d=new Date();localStorage.s9gift=JSON.stringify({last:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),day:1});"
def prog(n,c2=0):return SEED+"if(!localStorage.s4done){var o={},s={},q={};for(var i=1;i<=%d;i++){o[i]=true;s[i]=3}localStorage.s4done=JSON.stringify(o);localStorage.s7stars=JSON.stringify(s);for(i=1;i<=%d;i++)q[i]=1;localStorage.c2done=JSON.stringify(q);localStorage.s4seen=JSON.stringify({start:1,lock:1,boss:1,belt:1,lock2:1,ice:1,auto:1,hid:1,fin:1,exam:1,lift:1})}"%(n,c2)
WIN="n=>{startLevel(n);st.status='play';st.used=3;st.status='win';render();}"
with sync_playwright() as p:
    b=p.chromium.launch()
    def open_(f,n,c2=0,q=''):
        c=b.new_context(viewport={'width':402,'height':745},has_touch=True);c.add_init_script(prog(n,c2));g=c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.goto('file://'+f+q);g.wait_for_timeout(500);return g
    fx=lambda g:g.locator('#fx:not(.bye)').count()
    title=lambda g:g.inner_text('#fx h1')
    def ready(g):
        g.wait_for_selector('#fx.in:not(.bye)',timeout=15000)
        g.wait_for_function("()=>{var a=[...document.querySelectorAll('#fx:not(.bye) .fxt>*')];return a.length&&a.every(e=>{var s=getComputedStyle(e);return s.opacity==='1'&&(s.transform==='none'||s.transform==='matrix(1, 0, 0, 1, 0, 0)')})}",timeout=15000)
    D='/home/claude/fliplab-tg/dist/index.html';F='/tmp/fx1.html'
    g=open_(D,3);ok('no gallery for players',g.locator('[data-g]').count()==0);g.context.close()
    g=open_(D,19,0,'?test=1');g.evaluate(WIN,20);g.click('#ov [data-act=next]');ready(g);ok('visible in test mode: '+title(g),'Stage 1' in title(g));g.context.close()
    g=open_(D,3,0,'?anim=1');ok('gallery opens',g.locator('[data-g]').count()==5)
    for k,t in(('s','Stage 1'),('c','Chapter 1'),('e','Shelf complete'),('g','New games')):
        g.click(f'[data-g={k}]');g.wait_for_timeout(200);g.click('#fx',position={'x':200,'y':150});g.wait_for_timeout(600);ok('tap skips to the end: '+title(g),t in title(g) and g.locator('#fx.in').count()==1);g.click('#fx [data-fx=go]');g.wait_for_timeout(300)
    g.click('[data-g=m]');g.wait_for_timeout(500);ok('55 medals, all different',g.evaluate("()=>{var a=[...document.querySelectorAll('.mdg img')];return a.length===55&&new Set(a.map(x=>x.src)).size===55}"));g.screenshot(path='/tmp/all_m.png');g.click('[data-g=b]')
    ok('gallery no errors '+str(g.errs),not g.errs);g.context.close()
    g=open_(F,19);g.evaluate(WIN,20);ok('win card first, no overlay yet',fx(g)==0);g.click('#ov [data-act=next]');ready(g);ok('stage sub '+g.inner_text('.fxs')+' | '+g.inner_text('.fxn').replace('\n',' '),'60 of 60' in g.inner_text('.fxs') or '59' in g.inner_text('.fxs') or '58' in g.inner_text('.fxs'));g.click('#fx [data-fx=go]');g.wait_for_timeout(400);ok('then next level',g.evaluate("st.n")==21 and fx(g)==0)
    g.evaluate(WIN,20);g.click('#ov [data-act=next]');g.wait_for_timeout(300);ok('replay of a finished stage shows nothing',fx(g)==0);g.evaluate(WIN,21);g.click('#ov [data-act=next]');g.wait_for_timeout(200);ok('ordinary level shows nothing',fx(g)==0);g.context.close()
    g=open_(F,124);g.evaluate(WIN,125);g.evaluate("FLTG.back()");ready(g);ok('125 opens games (via Back): '+title(g),'New games' in title(g));g.evaluate("FLTG.back()");g.wait_for_timeout(400);ok('Back closes it and goes to the map',fx(g)==0 and g.evaluate("!$('map').hidden"))
    g.context.close();g=open_(F,124);g.evaluate(WIN,125);g.click('#ov [data-act=next]');ready(g);g.click('#fx [data-fx=tg]');g.wait_for_timeout(900);ok('Play opens Tangram',g.evaluate("!$('tg').hidden"))
    T="()=>{var f=TG.fr.contentWindow;for(var i=0;i<24;i++){f.S.done[i]=1;f.S.stars[i]=3}f.play(24);f.G.t0=Date.now()-5000;f.win()}"
    g.evaluate(T);f=g.frames[-1];f.wait_for_selector('#nx');f.click('#nx');ready(g);ok('tangram stage: '+title(g)+' / '+g.inner_text('.fxs'),'Tangram' in g.inner_text('.fxs'));g.click('#fx [data-fx=go]');g.wait_for_timeout(500);ok('tangram goes on to 26',f.evaluate("G.i")==25)
    g.evaluate("()=>{TG.close();BO.open()}");g.wait_for_timeout(900);f=g.frames[-1];g.evaluate("()=>{var f=BO.fr.contentWindow;for(var i=0;i<249;i++){f.S.done[i]=1;f.S.stars[i]=3}f.play(249);f.G.t0=Date.now()-5000;f.win()}");f.wait_for_selector('#mp');f.click('#mp');ready(g);ok('bus finished: '+title(g),'Bus Out complete' in title(g));ok('errors '+str(g.errs),not g.errs);g.context.close()
    g=open_(F,249);g.evaluate(WIN,250);g.locator('#ov [data-act]').first.click();ready(g);ok('250: '+title(g),'Chapter 1' in title(g));ok('errors '+str(g.errs),not g.errs);g.context.close()
    g=open_(F,120,0);g.evaluate("showProfile('me')");g.wait_for_timeout(300);ok('profile: 4 earned medals of 10',g.locator('#soc .mdl').count()==4 and g.locator('#soc .medal').count()==10);g.context.close()
    g=open_(F,250,60);g.evaluate("()=>{localStorage.setItem('tg_v2',JSON.stringify({done:Object.fromEntries([...Array(30).keys()].map(i=>[i,1]))}));showProfile('me')}");g.wait_for_timeout(300);ok('profile: other games shown',g.locator('#soc .mdl').count()==13);g.screenshot(path='/tmp/prof.png');g.context.close()
    g=open_(F,250,24);g.evaluate("()=>{c2start(25);c2.status='play';c2win()}");g.click('#c2ov [data-c2a=next]');ready(g);ok('chapter 2 stage: '+g.inner_text('.fxs'),'Chapter 2' in g.inner_text('.fxs'));g.click('#fx [data-fx=go]');g.wait_for_timeout(300);ok('chapter 2 goes on',g.evaluate("c2.n")==26)
    g.evaluate("()=>{for(var i=1;i<250;i++)c2done[i]=1;c2start(250);c2.status='play';c2win()}");g.click('#c2ov [data-c2a=map]');ready(g);ok('500: '+title(g),'Shelf complete' in title(g));ok('errors '+str(g.errs),not g.errs)
    g.click('#fx [data-fx=go]');g.evaluate("LANG='ru';0")
    for w,h in((320,500),(375,553),(440,820)):
        g.set_viewport_size({'width':w,'height':h});g.evaluate("LANG='ru';FX.show(FX.ev.chap(1))");ready(g);g.wait_for_timeout(400)
        o=g.evaluate("()=>{var a=[...document.querySelectorAll('#fx .fxt>*')].map(e=>e.getBoundingClientRect());for(var i=1;i<a.length;i++)if(a[i].top<a[i-1].bottom-1)return 'overlap '+i;return a[a.length-1].bottom<=innerHeight&&a.every(r=>r.left>=0&&r.right<=innerWidth)?'':'cut'}");ok(f'fits {w}x{h} {o}',not o);g.screenshot(path=f'/tmp/r{w}.png');g.click('#fx [data-fx=go]');g.wait_for_timeout(300)
        g.evaluate("FX.show(FX.ev.games())");ready(g);g.wait_for_timeout(300);o=g.evaluate("()=>{var a=document.querySelector('.fxg').getBoundingClientRect(),b=document.querySelector('#fx .play').getBoundingClientRect();return b.top>=a.bottom&&b.bottom<=innerHeight}");ok(f'games fits {w}x{h}',o);g.screenshot(path=f'/tmp/q{w}.png');g.click('#fx [data-fx=go]');g.wait_for_timeout(300)
    b.close()
print(sum(res),'of',len(res))
