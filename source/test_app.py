# Проверка анимаций, медалей и окна закрытой игры в основной версии и в сборке для App Store
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
res=[]
def ok(n,c):res.append(bool(c));print('OK ' if c else 'FAIL',n)
GIFT="var d=new Date();if(!localStorage.s9gift)localStorage.s9gift=JSON.stringify({last:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),day:1});"
def prog(n,c2=0):return GIFT+"if(!localStorage.s4done){localStorage.tg_demo_seed='1';var o={},s={},q={};for(var i=1;i<=%d;i++){o[i]=true;s[i]=3}localStorage.s4done=JSON.stringify(o);localStorage.s7stars=JSON.stringify(s);for(i=1;i<=%d;i++)q[i]=1;localStorage.c2done=JSON.stringify(q);localStorage.s4seen=JSON.stringify({start:1,lock:1,boss:1,belt:1,lock2:1,ice:1,auto:1,hid:1,fin:1,exam:1,lift:1})}"%(n,c2)
WIN="n=>{startLevel(n);st.status='play';st.used=3;st.status='win';render();}"
with sync_playwright() as p:
    b=p.chromium.launch()
    for who in('main','ios'):
        print('-----',who);URL=f'http://127.0.0.1:8126/dist-{who}/index.html'
        def page(init,w=402,h=874,top=59,bot=34):
            c=b.new_context(viewport={'width':w,'height':h},has_touch=True);c.add_init_script(init);g=c.new_page();g.errs=[];g.ext=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.on('request',lambda r:None if r.url.startswith(('http://127.0.0.1','data:','blob:','about:')) else g.ext.append(r.url))
            if who=='ios':c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':top,'bottom':bot}})
            g.goto(URL);g.wait_for_timeout(700);return g
        def ready(g):
            g.wait_for_selector('#fx.in:not(.bye)',timeout=15000);g.wait_for_timeout(1100)
        def done(g,*a):ok('no errors '+str(g.errs),not g.errs);g.context.close()
        shot=lambda g,n:g.screenshot(path=f'/tmp/pg/{who}_{n}.png')
        g=page(GIFT);L=g.locator('[data-tg=lock]').count()
        ok('first launch as before: '+('games open' if who=='main' else 'level 1, games locked'),(L==0 and g.evaluate('prog()')==125) if who=='main' else (L==2 and g.evaluate('prog()')==0));shot(g,'home')
        if who=='ios':ok('works without internet '+str(g.ext),not g.ext)
        if who=='main':
            g.evaluate('showSettings()');g.wait_for_timeout(200);shot(g,'set');ok('settings button',g.locator('[data-fxgal]').count()==1);g.click('[data-fxgal]');ok('gallery',g.locator('[data-g]').count()==5);g.click('[data-g=m]');g.wait_for_timeout(500);ok('55 medals',g.locator('.mdg img').count()==55);g.evaluate("$('sheet').hidden=true;showSettings()")
            g.click('[data-s=reset]');g.click('[data-s=reset]');g.wait_for_timeout(200);ok('reset closes the games',g.locator('[data-tg=lock]').count()==2 and g.evaluate('prog()')==0)
        else:
            g.evaluate('showSettings()');ok('no test tools in the App Store build',g.locator('[data-fxgal],#tm,[data-s=refill],[data-s=giftnext],[data-s=bagfill]').count()==0)
        done(g)
        g=page(prog(12))
        for k,name,cont in((0,'Tangram','tg'),(1,'Bus Out','bo')):
            g.locator('[data-tg=lock]').nth(k).click();g.wait_for_timeout(1900);t=g.inner_text('#sheet');ok(name+' window',name in t and '12 of 125' in t);r=g.evaluate("()=>{var r=document.querySelector('.lkw').getBoundingClientRect();return [r.top,r.bottom,innerHeight]}");ok('window fits '+str(r),r[0]>0 and r[1]<=r[2]);shot(g,'lock'+str(k))
            g.click('[data-lk=try]');g.wait_for_timeout(900);f=[x for x in g.frames if x!=g.main_frame][-1];ok('trial level 1, no map',f.evaluate('G.i')==0 and f.locator('.tmap').count()==0);shot(g,'try'+str(k))
            r=g.evaluate("i=>{var r=$(i).querySelector('iframe').getBoundingClientRect();return [r.top,r.bottom,innerHeight,$(i).querySelector('iframe').contentDocument.documentElement.scrollHeight]}",cont);ok('trial fits the screen '+str(r),r[1]<=r[2] and (who=='main' or r[3]<=r[1]-r[0]+1))
            if k==1 and f.locator('#okr').count():f.click('#okr')
            f.evaluate("()=>{G.t0=Date.now()-4000;win()}");f.wait_for_selector('#mp');f.wait_for_timeout(200);ok('only Done',f.inner_text('#mp')=='Done' and (f.locator('#nx').count()==0 or not f.locator('#nx').is_visible()));f.click('#mp');g.wait_for_timeout(300);ok('back in the window','Trial level done' in g.inner_text('#sheet') and g.locator('#'+cont).is_hidden());g.click('[data-lk=x]');ok('still locked',g.locator('[data-tg=lock]').count()==2)
        g.locator('[data-tg=lock]').first.click();g.click('[data-lk=try]');g.wait_for_timeout(500);f=[x for x in g.frames if x!=g.main_frame][0];f.locator('button').first.click();g.wait_for_timeout(300);ok('back arrow in the trial returns to the window',not g.locator('#sheet').is_hidden() and g.locator('#tg').is_hidden())
        g.reload();g.wait_for_timeout(600);g.locator('[data-tg=lock]').first.click();ok('trial remembered','Trial level done' in g.inner_text('#sheet'));g.click('[data-lk=shelf]');g.wait_for_timeout(300);ok('Play Shelf starts 13',g.evaluate('st.n')==13);done(g)
        g=page(prog(19));g.evaluate(WIN,20);g.click('#ov [data-act=next]');ready(g);ok('stage: '+g.inner_text('#fx h1'),'Stage 1' in g.inner_text('#fx h1'));shot(g,'stage');g.click('#fx [data-fx=go]');g.wait_for_timeout(400);ok('next level 21',g.evaluate('st.n')==21);g.evaluate("showProfile('me')");g.wait_for_timeout(300);ok('medal in the profile',g.locator('#soc .mdl').count()==1);done(g)
        g=page(prog(124));g.evaluate(WIN,125);g.click('#ov [data-act=next]');ready(g);ok('125: '+g.inner_text('#fx h1'),'New games' in g.inner_text('#fx h1'));shot(g,'games');g.click('#fx [data-fx=tg]');g.wait_for_timeout(900);ok('Tangram with the map',g.locator('#tg').is_visible() and g.frames[-1].locator('.tmap').count()==1);shot(g,'tgmap')
        g.evaluate("()=>{var f=TG.fr.contentWindow;for(var i=0;i<24;i++){f.S.done[i]=1;f.S.stars[i]=3}f.play(24);f.G.t0=Date.now()-5000;f.win()}");f=g.frames[-1];f.wait_for_selector('#nx');f.click('#nx');ready(g);ok('tangram stage: '+g.inner_text('.fxs'),'Tangram' in g.inner_text('.fxs'));g.click('#fx [data-fx=go]');g.wait_for_timeout(500);ok('goes on to 26',f.evaluate('G.i')==25);g.evaluate("TG.close()");g.wait_for_timeout(200);ok('home shows Play buttons',g.locator('[data-tg=lock]').count()==0 and g.locator('.gplay').count()>=2);shot(g,'home125')
        g.click('[data-tg=bus] .gplay');g.wait_for_timeout(800);f=[x for x in g.frames if x!=g.main_frame][-1];ok('Bus Out opens its map',f.locator('.tmap').count()==1);done(g)
        g=page(prog(249));g.evaluate(WIN,250);g.locator('#ov [data-act]').first.click();ready(g);ok('250: '+g.inner_text('#fx h1'),'Chapter 1' in g.inner_text('#fx h1'));shot(g,'chap');done(g)
        g=page(prog(250,24));g.evaluate("()=>{c2start(25);c2.status='play';c2win()}");g.click('#c2ov [data-c2a=next]');ready(g);ok('chapter 2 stage',"Chapter 2" in g.inner_text('.fxs'));g.click('#fx [data-fx=go]');g.wait_for_timeout(300);ok('chapter 2 level 26',g.evaluate('c2.n')==26);done(g)
        for w,h,t,bt in((375,667,20,0),(440,956,62,34),(1200,800,0,0)):
            if who=='ios' and w==1200:continue
            g=page(prog(30),w,h,t,bt);g.evaluate("LANG='ru';showHome()");g.locator('[data-tg=lock]').last.click();g.wait_for_timeout(1500);r=g.evaluate("()=>{var r=document.querySelector('.lkw').getBoundingClientRect();return [r.top,r.bottom,innerHeight,r.left,r.right]}");ok(f'{w}x{h} window {r}',r[0]>=0 and r[1]<=max(r[2],g.evaluate('document.documentElement.scrollHeight')));shot(g,f'ru{w}');g.click('[data-lk=x]');g.evaluate("FX.show(FX.ev.games())");ready(g);r=g.evaluate("document.querySelector('#fx .play').getBoundingClientRect().bottom<=innerHeight");ok(f'{w}x{h} animation fits',r);shot(g,f'fx{w}');done(g)
    # высота самых больших уровней в сборке для App Store, до и после
    for who,n in(('ios','after'),):
        for w,h,t,bt in((375,667,20,0),(390,844,47,34),(402,874,59,34),(440,956,62,34)):
            g=page(prog(249),w,h,t,bt);o=g.evaluate("()=>{var m=[];for(var n=1;n<=250;n++){startLevel(n);$('ov').hidden=true;var b=document.querySelector('.bottom').getBoundingClientRect();var x=Math.round(b.bottom+scrollY-innerHeight);if(x>0)m.push([n,x]);}return [m.length,Math.max(0,...m.map(x=>x[1]))]}");print('levels taller than the screen',w,h,o);g.context.close()
    b.close()
print(sum(res),'of',len(res))
