from playwright.sync_api import sync_playwright
from PIL import Image
res=[]
def ok(n,c):res.append(bool(c));print('OK ' if c else 'FAIL',n)
SEED="var d=new Date();localStorage.s9gift=JSON.stringify({last:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),day:1});"
def prog(n):return SEED+"if(!localStorage.s4done){var o={},s={};for(var i=1;i<=%d;i++){o[i]=true;s[i]=3}localStorage.s4done=JSON.stringify(o);localStorage.s7stars=JSON.stringify(s);}"%n
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(n,w=402,h=745):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True);c.add_init_script(prog(n));g=c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.goto('http://127.0.0.1:8125/index.html');g.wait_for_timeout(600);return g
    vis=lambda g,i:not g.locator(i).is_hidden()
    g=page(12)
    for k,name,key in((0,'Tangram','TG'),(1,'Bus Out','BO')):
        g.locator('[data-tg=lock]').nth(k).click();g.wait_for_timeout(300);t=g.inner_text('#sheet');ok(f'{name} window','%s'%name in t and '12 of 125' in t and 'Try one level' in t)
        for i,s in enumerate((.2,1.1,1.7,2.6,3.4)):
            g.evaluate("s=>{document.querySelector('.lkc').dataset.t=s}",str(s));g.wait_for_timeout(90);g.locator('.lkc').screenshot(path=f'/tmp/k{k}{i}.png')
        g.screenshot(path=f'/tmp/lw{k}.png')
        g.click('[data-lk=try]');g.wait_for_timeout(900);f=g.frames[-1];ok('level 1 opened, no map',f.evaluate("G.i")==0 and f.locator('.tmap').count()==0);g.screenshot(path=f'/tmp/lt{k}.png')
        g.evaluate("FLTG.back()");g.wait_for_timeout(250);ok('Back returns to the window, map stays closed',vis(g,'#sheet') and vis(g,'#home') and 'Try one level' in g.inner_text('#sheet'))
        g.click('[data-lk=try]');g.wait_for_timeout(400);f=[x for x in g.frames if x!=g.main_frame and x.evaluate("typeof G!=='undefined'&&!!G")][-1]
        if k==1:
            for _ in range(3):
                q=f.locator('#okr');
                if q.count():q.click();f.wait_for_timeout(100)
        f.evaluate("()=>{G.t0=Date.now()-4000;win()}");f.wait_for_selector('#mp');f.wait_for_timeout(150);ok('win: no Next, only Done',f.locator('#nx').count()==0 or not f.locator('#nx').is_visible());ok('button says Done',f.inner_text('#mp')=='Done');g.screenshot(path=f'/tmp/lv{k}.png')
        f.click('#mp');g.wait_for_timeout(300);ok('then the window with a tick','Trial level done' in g.inner_text('#sheet') and not vis(g,'#tg') and not vis(g,'#bo'));g.screenshot(path=f'/tmp/ld{k}.png');g.click('[data-lk=x]');ok('still locked',g.locator('[data-tg=lock]').count()==2)
    Q='[localStorage.tg_v2,localStorage.bo_v1]';print('before',g.evaluate(Q));g.reload();g.wait_for_timeout(600);print('after',g.evaluate(Q));g.locator('[data-tg=lock]').first.click();x=g.inner_text('#sheet');print(repr(x));ok('remembered after restart','Trial level done' in x);g.click('[data-lk=shelf]');g.wait_for_timeout(300);ok('Play Shelf starts level 13',g.evaluate("st.n")==13 and not vis(g,'#home') and not vis(g,'#map'));ok('errors '+str(g.errs),not g.errs);g.context.close()
    g=page(0);g.locator('[data-tg=lock]').last.click();g.wait_for_timeout(200);ok('newcomer: 0 of 125','0 of 125' in g.inner_text('#sheet'));g.evaluate("lives=0;saveLives()");g.click('[data-lk=try]');g.wait_for_timeout(700);ok('trial works without lives',g.frames[-1].evaluate("G.i")==0);g.context.close()
    g=page(125);ok('open at 125',g.locator('[data-tg=lock]').count()==0);g.click('[data-tg=open] .gplay');g.wait_for_timeout(800);f=g.frames[-1];ok('full game has the map',f.locator('.tmap').count()==1);g.evaluate("FLTG.back()")
    g.evaluate("LK.trial('tg')");g.wait_for_timeout(300);g.evaluate("FLTG.back()");g.evaluate("TG.open()");g.wait_for_timeout(300);ok('after a trial the full game opens normally',g.frames[-1].locator('.tmap').count()==1 and not g.frames[-1].evaluate("document.body.classList.contains('trial')"));ok('errors '+str(g.errs),not g.errs);g.context.close()
    g=page(60,375,553);g.evaluate("LANG='ru';showHome()");
    for k in(0,1):
        g.locator('[data-tg=lock]').nth(k).click();g.wait_for_timeout(250);r=g.evaluate("()=>{var r=document.querySelector('.lkw').getBoundingClientRect();return [r.top,r.bottom,innerHeight]}");ok(f'small screen fits {r}',r[0]>=0 and r[1]<=r[2]+1);g.screenshot(path=f'/tmp/lr{k}.png');g.click('[data-lk=x]')
    b.close()
print(sum(res),'of',len(res))
def join(fs,out,h):
    I=[Image.open(f).convert('RGB') for f in fs];I=[i.resize((round(i.width*h/i.height),h)) for i in I];c=Image.new('RGB',(sum(i.width+10 for i in I),h),'white');x=0
    for i in I:c.paste(i,(x,0));x+=i.width+10
    c.save(out)
join([f'/tmp/k{k}{i}.png' for k in(0,1) for i in range(5)],'/tmp/anim.png',150)
join([f'/tmp/{n}.png' for n in('lw0','lt0','lv0','ld0','lw1','lr1')],'/tmp/all.png',600)
