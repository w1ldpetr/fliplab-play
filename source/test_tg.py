import json,time,urllib.parse
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/index.html'
H='#'+urllib.parse.urlencode({'tgWebAppData':urllib.parse.urlencode({'user':json.dumps({'id':1,'first_name':'Пётр <b>','language_code':'ru'}),'auth_date':'1','hash':'x'}),'tgWebAppVersion':'8.0','tgWebAppPlatform':'ios','tgWebAppThemeParams':'{}'})
cloud={};events=[];cfg={'fail':False};res=[]
def ok(n,c):res.append(bool(c));print('OK ' if c else 'FAIL',n)
def method(m,p):
    if cfg['fail']:return None
    if m=='saveStorageValue':
        assert len(p['value'])<=4096 and len(p['key'])<=128; cloud[p['key']]=p['value'];return {'result':True}
    if m=='getStorageValues':return {'result':{k:cloud.get(k,'') for k in p['keys']}}
    return {'error':'x '+m}
def ctx(b,w=402,h=700):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5,has_touch=True,is_mobile=True)
    def pe(src,t,d):
        d=json.loads(d or '{}') if d else {}; events.append((t,d))
        if t=='web_app_invoke_custom_method':
            r=method(d['method'],d['params']); return None if r is None else json.dumps({'req_id':d['req_id'],**r})
    c.expose_binding('__pe',pe)
    c.add_init_script("if(window===top&&!localStorage.fl_online)localStorage.fl_online='off'");c.add_init_script("if(window===top)window.TelegramWebviewProxy={postEvent:(t,d)=>{__pe(t,d).then(r=>{if(r)setTimeout(()=>Telegram.WebView.receiveEvent('custom_method_invoked',JSON.parse(r)),20)})}}")
    return c
def page(c,h=H,q=''):
    g=c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.on('requestfailed',lambda r:g.errs.append(r.url));g.on('request',lambda r:None if r.url.startswith(('http://127','data:','blob:','about:')) else g.errs.append('EXT '+r.url))
    g.goto(U+q+h);g.wait_for_timeout(900);return g
def names():return [e[0] for e in events]
with sync_playwright() as p:
    b=p.chromium.launch()
    c=ctx(b);g=page(c)
    ok('ready/expand/swipes/orientation',all(x in names() for x in['web_app_ready','web_app_expand','web_app_setup_swipe_behavior','web_app_toggle_orientation_lock']))
    ok('name from Telegram, escaped: '+g.inner_text('.prof'),'Пётр' in g.inner_text('.prof') and '<' not in g.inner_text('.prof'))
    ok('new player starts at level 1','Level 1' in g.inner_text('#home') and g.locator('[data-tg=lock]').count()==2)
    ok('friends button once',g.locator('[data-h=friends]').count()==1)
    g.screenshot(path='/tmp/s1.png')
    if not g.locator('#sheet').is_hidden():g.evaluate("$('sheet').hidden=true")
    g.click('[data-h=settings]');t=g.inner_text('#sheet');ok('settings clean: '+repr(t[:60]),'Test' not in t and 'bag' not in t.lower());ok('back shown',events[-1] and any(e==('web_app_setup_back_button',{'is_visible':True}) for e in events));g.screenshot(path='/tmp/s2.png')
    back=lambda:(g.evaluate("Telegram.WebView.receiveEvent('back_button_pressed')"),g.wait_for_timeout(120))
    back();ok('back closes settings',g.locator('#sheet').is_hidden())
    g.click('[data-h=play]',force=True);g.wait_for_timeout(100);g.screenshot(path='/tmp/s3.png');g.click('#map [data-n="1"]');g.click('[data-act=play]')
    # решаем уровни 1..3 настоящими нажатиями по записанному решению
    def solve(n):
        for m in g.evaluate("n=>SOL[n]",n).split(','):
            s,i,d=map(int,m[1:].split('.'))
            # ячейка для предмета
            free=g.evaluate("d=>st.shelves[d].indexOf(null)",d)
            g.locator(f'.slot[data-s="{s}"][data-i="{i}"]').tap();g.wait_for_timeout(30);g.locator(f'.slot[data-s="{d}"][data-i="{free}"]').tap();g.wait_for_timeout(700)
    try:
        solve(1)
    except Exception as e:print('solve err',str(e)[:200])
    g.wait_for_timeout(500);ok('level 1 won by taps',g.evaluate("st.status")=='win');g.screenshot(path='/tmp/s4.png')
    ok('haptics sent',any(e[0]=='web_app_trigger_haptic_feedback' for e in events))
    back();ok('back from level -> map',not g.locator('#map').is_hidden());back();ok('back -> home',g.evaluate("!$('home').hidden&&$('map').hidden"))
    g.evaluate("FLTG.push()");g.wait_for_timeout(800);ok('cloud saved',('fl_meta' in cloud))
    ok('no errors/no external requests '+str(g.errs),not g.errs);c.close()
    # новое устройство
    c=ctx(b);g=page(c);g.wait_for_timeout(1500);ok('new device restores progress','Level 2' in g.inner_text('#home'))
    # большой прогресс
    g.evaluate("""()=>{for(var i=1;i<=250;i++){done[i]=true;STARS[i]=3;}save();var o={},q={},z={};for(i=1;i<=250;i++){o[i]=true;q[i]=3;z[i]=88.123456;}localStorage.setItem('c2done',JSON.stringify(o));localStorage.setItem('c2stars',JSON.stringify(q));localStorage.setItem('c2best',JSON.stringify(z));localStorage.setItem('tg_v2',JSON.stringify({done:o,stars:q,best:z,shelf:126,open:null}));localStorage.setItem('bo_v1',JSON.stringify({done:o,stars:q,best:z,seen:{}}));return FLTG.push()}""");g.wait_for_timeout(1500)
    m=json.loads(cloud['fl_meta']);ok(f"full progress fits cloud: {m['len']} chars, {m['n']} parts",m['n']<20);c.close()
    c=ctx(b);g=page(c);g.wait_for_timeout(1800);ok('full progress restored',g.evaluate("prog()")==250 and g.evaluate("JSON.parse(localStorage.getItem('bo_v1')).done[250]"))
    # головоломки внутри
    if not g.locator('#sheet').is_hidden():g.evaluate("$('sheet').hidden=true")
    for a,i in(('open','tg'),('bus','bo')):
        g.evaluate("$('sheet').hidden=true");g.locator(f'[data-tg={a}]').first.click();g.wait_for_timeout(900);f=g.frames[-1];ok(i+' map opened',f.locator('.tmap').count()==1)
        f.evaluate("play(3)");g.wait_for_timeout(500);g.screenshot(path=f'/tmp/s_{i}.png');back();ok(i+' back -> its map',f.locator('.tmap').count()==1);back();ok(i+' back -> home',not g.locator('#home').is_hidden())
    # сброс
    g.click('[data-h=settings]');g.click('[data-s=reset]');g.click('[data-s=reset]');g.wait_for_timeout(200);ok('reset clears everything',g.evaluate("prog()")==0 and g.evaluate("localStorage.getItem('bo_v1')") is None);g.evaluate("FLTG.push()");g.wait_for_timeout(1200);ok('errors '+str(g.errs),not g.errs);c.close()
    c=ctx(b);g=page(c);g.wait_for_timeout(1500);ok('reset stays reset after relaunch',g.evaluate("prog()")==0);c.close()
    # облако недоступно: игра работает, облако не затирается
    before=dict(cloud);cfg['fail']=True;c=ctx(b);g=page(c);g.wait_for_timeout(5500);ok('cloud down: splash gone',g.locator('#flsplash').count()==0);g.evaluate("done[1]=true;save();FLTG.push()");ok('cloud down: cloud untouched',cloud==before);c.close();cfg['fail']=False
    # все уровни проверочной ссылкой и обычный браузер
    c=b.new_context(viewport={'width':375,'height':667},device_scale_factor=1.5);g=page(c,'','?test=1');ok('plain browser + test link',g.evaluate("testMode&&!FLTG.state().inTg") and g.locator('[data-tg=open]').count()==1 and not g.errs);g.evaluate("$('sheet').hidden=true");g.screenshot(path='/tmp/s5.png')
    g.evaluate("startLevel(95)");g.evaluate("st.status='play';render()");g.wait_for_timeout(400);g.screenshot(path='/tmp/s6.png');print('lvl95 heights',g.evaluate("[document.documentElement.scrollHeight,innerHeight]"));c.close()
    c=ctx(b,390,640);g=page(c,H.replace('tgWebAppVersion=8.0','tgWebAppVersion=6.0'));ok('old Telegram 6.0 works '+str(g.errs),not g.errs and g.locator('[data-h=play]').count()==1)
    b.close()
print(sum(res),'of',len(res))
