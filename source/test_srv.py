import base64,json,os,subprocess,sys,time,urllib.parse,urllib.request,tempfile,shutil
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from playwright.sync_api import sync_playwright
K=Ed25519PrivateKey.generate();PUB=K.public_key().public_bytes_raw().hex();BOT='123456789'
T=tempfile.mkdtemp();ORI='http://127.0.0.1:8124'
env=dict(os.environ,BOT_ID=BOT,ORIGIN=ORI,DB=T+'/x.db',PORT='8190',TG_KEY=PUB)
SP='/home/claude/fliplab-play/server/server.py'
srv=subprocess.Popen([sys.executable,SP],env=env)
W=T+'/w';shutil.copytree('dist',W);subprocess.run(['node','build_tg.js'],env=dict(os.environ,API='http://127.0.0.1:8190',OUT=W+'/index.html'),check=True,stdout=subprocess.DEVNULL)
web=subprocess.Popen([sys.executable,'-m','http.server','8124','-d',W],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
res=[]
def ok(n,c):res.append(bool(c));print('OK ' if c else 'FAIL',n)
def init(uid,name,sp='',age=0,bot=BOT,key=K):
    d={'user':json.dumps({'id':uid,'first_name':name},ensure_ascii=False),'auth_date':str(int(time.time())-age),'chat_type':'private'}
    if sp:d['start_param']=sp
    t=bot+':WebAppData\n'+'\n'.join(f'{k}={d[k]}' for k in sorted(d))
    d['hash']='0'*64;d['signature']=base64.urlsafe_b64encode(key.sign(t.encode())).decode().rstrip('=');return urllib.parse.urlencode(d)
def api(i,op,**k):
    r=urllib.request.Request('http://127.0.0.1:8190/api',json.dumps(dict(init=i,op=op,**k)).encode(),{'Content-Type':'application/json'})
    try:return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e:return json.load(e)
try:
    # ---- сервер ----
    a=init(1,'Пётр');b=init(2,'Маша');c=init(3,'Маша')
    ok('forged signature refused',api(init(1,'X',key=Ed25519PrivateKey.generate()),'sync').get('error')=='auth')
    ok('changed user refused',api(a.replace('%22id%22%3A+1','%22id%22%3A+7'),'sync').get('error')=='auth')
    ok('other bot refused',api(init(1,'X',bot='999'),'sync').get('error')=='auth');ok('expired refused',api(init(1,'X',age=200000),'sync').get('error')=='expired')
    for bad in(None,5,'','a=1&a=2&signature=zz','signature=%FF'):ok(f'garbage init {bad!r}',api(bad,'sync').get('error') in('auth',))
    A=api(a,'sync',s={'lvl':30,'stars':80,'best':{'1':2,'2':'x','999':4,'3':-1}})['me'];B=api(b,'sync',s={'lvl':10,'stars':20,'best':{'1':3}})['me'];C=api(c,'sync',s={'lvl':1e99,'stars':'zz'})['me']
    ok(f"nicks unique: {A['nick']} {B['nick']} {C['nick']}",[A['nick'],B['nick'],C['nick']]==['Petr','Masha','Masha2'] and C['lvl']==1)
    r=api(a,'add',q='masha');ok('request is pending, not friend',r['outgoing'][0]['nick']=='Masha' and not r['friends']);ok('incoming seen',api(b,'sync',s={'lvl':10,'stars':20,'best':{'1':3}})['incoming'][0]['nick']=='Petr')
    r=api(b,'accept',q=A['code']);ok('mutual after accept, bad results dropped',r['friends'][0]['nick']=='Petr' and r['friends'][0]['best']=={'1':2})
    ok('no telegram ids leak','"id"' not in json.dumps(r));ok('requester cannot self-accept',api(c,'add',q='Petr')and api(c,'accept',q='Petr').get('error')=='not_found')
    ok('nick or public code cannot force friendship',api(c,'join',q=B['code']).get('error')=='not_found' and api(c,'who',q='Masha').get('error')=='not_found' and 'invite' not in json.dumps(api(c,'add',q='Masha')['outgoing']))
    ok('self add',api(a,'add',q=A['code']).get('error')=='self');ok('nick rules',[api(a,'nick',nick=n).get('error') for n in('Ваня','ab','MASHA','<b>x')]==['nick_bad','nick_bad','nick_taken','nick_bad'])
    ok('first change free, second refused',api(a,'nick',nick='FlipPetr')['me']['nick']=='FlipPetr' and api(a,'nick',nick='Other').get('error')=='nick_used')
    ok('players only for admin',api(a,'players').get('error')=='forbidden');o=subprocess.run([sys.executable,SP,'admin',A['code']],env=env,capture_output=True,text=True).stdout;ok('cli admin: '+o.strip(),api(a,'players').get('total')==3)
    print(subprocess.run([sys.executable,SP,'players'],env=env,capture_output=True,text=True).stdout)
    api(c,'delete');ok('delete removes player and requests',api(a,'players')['total']==2 and not api(a,'sync',s={'lvl':30,'stars':80,'best':{'1':2}})['incoming'])
    ok('rate limit',[api(init(50,'Spam'),'sync') for _ in range(62)][-1].get('error')=='slow')
    # ---- игра ----
    with sync_playwright() as p:
        br=p.chromium.launch();ev=[]
        def dev(i,pre=''):
            c=br.new_context(viewport={'width':402,'height':740},device_scale_factor=1.5,has_touch=True,is_mobile=True)
            c.expose_binding('__pe',lambda s,t,d:ev.append((t,d)));c.add_init_script("if(window===top)window.TelegramWebviewProxy={postEvent:(t,d)=>__pe(t,d)};"+pre)
            g=c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)))
            g.goto(ORI+'/index.html#'+urllib.parse.urlencode({'tgWebAppData':i,'tgWebAppVersion':'6.1','tgWebAppPlatform':'ios','tgWebAppThemeParams':'{}'}));g.wait_for_timeout(900);return g
        H="var d=new Date(),k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(!localStorage.s9gift)localStorage.s9gift=JSON.stringify({last:k,day:1});"
        P=lambda n:H+"if(!localStorage.s4done){var o={},s={};for(var i=1;i<=%d;i++){o[i]=true;s[i]=3}localStorage.s4done=JSON.stringify(o);localStorage.s7stars=JSON.stringify(s);}"%n
        g=dev(init(10,'Дима'),H);ok('new player is not asked before level 1',g.locator('#sheet').is_hidden());n0=api(a,'players')['total'];ok('nothing sent before consent',n0==3);g.context.close()
        g=dev(init(10,'Дима'),P(12));ok('asked after level 1','Play with friends' in g.inner_text('#sheet'));g.screenshot(path='/tmp/f1.png');g.click('[data-o=yes]');g.wait_for_timeout(700);ok('nick on home: '+g.inner_text('.prof'),'Dima' in g.inner_text('.prof'))
        code=g.evaluate("FLON.state().me.code");inv=g.evaluate("FLON.state().me.invite");g.click('[data-h=friends]');g.wait_for_timeout(500);ok('empty friends screen','No friends yet' in g.inner_text('#soc'));g.screenshot(path='/tmp/f2.png')
        ev.clear();g.click('[data-o=invite]');g.wait_for_timeout(300);ok('invite opens Telegram share '+str([e for e in ev if 'link' in e[0]])[:170],any('f_'+inv in str(e) for e in ev))
        h=dev(init(11,'Аня','f_'+inv),H);ok('invited newcomer asked at once','Play with friends' in h.inner_text('#sheet'));h.click('[data-o=yes]');h.wait_for_timeout(900);ok('invitation names the friend','Dima' in h.inner_text('#sheet'));h.screenshot(path='/tmp/f3.png');h.click('[data-o=join]');h.wait_for_timeout(700);ok('friends at once','Dima' in h.inner_text('#soc'))
        h.evaluate("FLTG.back()");h.evaluate("startLevel(1);st.status='play';render();var q=SOL[1].split(',');q.forEach(x=>{var m=x.slice(1).split('.').map(Number);tryMove(st,m[0],m[1],m[2],null)});render()");h.wait_for_timeout(2500);ok('level 1 result reached server',api(a,'players')['players'][0]['nick'] in('Anya',))
        g.evaluate("FLON.sync().then(()=>showFriends())");g.wait_for_timeout(700);ok('friend listed','Anya' in g.inner_text('#soc'));g.screenshot(path='/tmp/f4.png');g.click('#soc .frow:not(.me)');g.wait_for_timeout(200);ok('friend profile','Tangram' in g.inner_text('#soc'));g.screenshot(path='/tmp/f5.png')
        g.evaluate("showHome();startLevel(1);st.status='play';render();var q=SOL[1].split(',');q.forEach(x=>{var m=x.slice(1).split('.').map(Number);tryMove(st,m[0],m[1],m[2],null)});render()");g.wait_for_timeout(600);ok('win screen shows friends','Anya' in g.inner_text('#ov'));g.screenshot(path='/tmp/f6.png')
        subprocess.run([sys.executable,SP,'admin',code],env=env,capture_output=True);g.evaluate("FLON.sync().then(()=>{showHome();showProfile('me')})");g.wait_for_timeout(600);g.click('[data-o=players]');g.wait_for_timeout(500);ok('admin sees everyone','FlipPetr' in g.inner_text('#soc'));g.screenshot(path='/tmp/f7.png')
        g.evaluate("FLTG.back();showProfile('me')");g.click('[data-o=nickform]');g.fill('#ofield','Dim_77');g.click('[data-o=nick]');g.wait_for_timeout(500);ok('nick changed in game','Dim_77' in g.inner_text('#soc') and g.locator('[data-o=nickform]').count()==0)
        g.evaluate("LANG='ru';showHome();showFriends()");g.wait_for_timeout(500);ok('russian texts','Пригласить друга' in g.inner_text('#soc'));g.screenshot(path='/tmp/f8.png')
        srv.terminate();srv.wait();g.evaluate("showHome();showFriends()");g.wait_for_timeout(700);ok('server down: message, game alive',g.locator('.toast').count()==1);g.evaluate("showHome()");g.click('[data-h=play]',force=True);ok('map opens without server',not g.locator('#map').is_hidden());ok('no page errors '+str(g.errs+h.errs),not(g.errs+h.errs));br.close()
finally:
    srv.kill();web.kill()
print(sum(res),'of',len(res))
