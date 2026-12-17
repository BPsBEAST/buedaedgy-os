"""Run from repo root with Playwright and Chromium. Auth uses simulated responses."""
import os
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for width in [320,390,768,1100,1440,1887]:
  p=b.new_page(viewport=dict(width=width,height=820))
  p.set_default_timeout(4000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  profile=dict(name='Player',xp=0,badges=[False,False],icon='◆',invites=False,code='1234567890123456',friends=[])
  def mock(route):
   req=route.request
   data=dict(access_token='test',refresh_token='refresh',user=dict(email='test@example.org'))
   if 'signup' in req.url: data={}
   if '/rpc/' in req.url:
    op=req.post_data_json['op']
    if op=='save':profile.update(name=req.post_data_json['payload']['name'],badges=[True,False],xp=25)
    if op=='invite':profile.update(friends=[dict(name='Demo',icon='★',incoming=False,token='demo')])
    if op=='remove':profile.update(friends=[])
    data=profile
   route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
  p.route('https://*.supabase.co/**',mock)
  p.goto('http://127.0.0.1:%s/'%server.server_port)
  p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
  if width>1050:
   p.click('#toggle')
   p.wait_for_timeout(360)
   assert p.locator('#panel').evaluate("e=>getComputedStyle(e).visibility==='hidden'")
   p.click('#toggle')
   p.wait_for_timeout(360)
   assert p.locator('#panel').evaluate("e=>getComputedStyle(e).opacity==='1'")
  if width>740:
   for label in ['Início','Biblioteca','Conquistas']:
    link=p.locator('nav').get_by_role('link',name=label,exact=True)
    link.hover()
    link.focus()
    assert link.locator('span').evaluate("s=>getComputedStyle(s).clipPath==='inset(50%)'")
   p.click('#menu')
   assert link.locator('span').evaluate("s=>getComputedStyle(s).clipPath==='none'")
   p.click('#menu')
  else:
   assert p.locator('nav span').first.evaluate("s=>getComputedStyle(s).clipPath==='none'")
  p.click('.summary')
  p.click('[data-filter=yes]')
  assert p.is_visible('#noBadges')
  p.click('[data-filter=no]')
  assert p.locator('#badges .empty:visible').count()==2
  p.click('.guest')
  boxes=[]
  for key in ['profile','friends','account']:
   p.click('[data-tab='+key+']')
   p.wait_for_timeout(250)
   boxes.append(p.locator('#settings').bounding_box())
  assert boxes[0]==boxes[1]==boxes[2]
  for action in ['signup','login']:
   p.fill('#email','demo@example.org');p.fill('#password','simulated-password')
   p.check('#reveal')
   assert p.get_attribute('#password','type')=='text'
   p.click('[value='+action+']')
   if action=='signup':p.locator('#feedback').filter(has_text='Verifica o email').wait_for()
   else:p.wait_for_selector('#personal:visible')
   assert p.get_attribute('#password','type')=='password'
  p.fill('#alias','Pinto')
  p.click('#profile .buttons button')
  p.wait_for_selector('#toast.visible')
  assert p.locator('#milestones progress').evaluate('e=>e.value')==1
  assert '25 XP' in p.inner_text('#score')
  p.click('.guest');p.click('[data-tab=friends]')
  p.fill('#code','abcdef1234567890')
  p.click('#invite button')
  p.wait_for_selector('.contact')
  assert p.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
  p.fill('#searchFriend','nada')
  assert p.is_visible('#noMatch')
  p.fill('#searchFriend','DéMo')
  assert p.is_visible('.contact')
  p.click('.contact button')
  p.wait_for_selector('.contact',state='detached')
  p.click('[data-tab=account]');p.click('#logout');p.wait_for_selector('#auth:visible')
  p.keyboard.press('Escape')
  p.emulate_media(reduced_motion='reduce')
  p.click('header a')
  p.wait_for_timeout(600)
  assert p.evaluate("document.getAnimations().length===0")
  p.context.set_offline(True)
  p.reload()
  p.wait_for_selector('.hero')
  assert p.inner_text('#nickname')=='Convidado'
  assert p.evaluate("Promise.all(['favicon.ico','apple-touch-icon.png','maskable.png','app.webmanifest'].map(async url=>(await fetch(url)).ok)).then(a=>a.every(Boolean))")
  assert not errors,errors
  p.close()
  print(width,'ok')
server.shutdown()

from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for touch in (False,True):
  p=b.new_page(viewport=dict(width=390 if touch else 1440,height=850),has_touch=touch,is_mobile=touch)
  p.set_default_timeout(2200)
  p.goto(Path('index.html').resolve().as_uri())
  p.wait_for_timeout(600)
  if touch:
   p.tap('.summary')
   p.wait_for_selector('#conquistas:visible')
   assert not p.locator('.tracking').count()
   p.tap('nav a:first-child')
   p.wait_for_selector('.hero')
  else:
   for item in ['.summary','.social','.empty','.action']:
    p.locator(item).first.hover(position={'x':21,'y':24})
    p.wait_for_selector('.magnetic' if item=='.action' else item+'.tracking')
    p.wait_for_timeout(200)
    assert p.locator('.tracking').evaluate("e=>getComputedStyle(e).transform!=='none'")
   p.mouse.move(1,1)
   assert not p.locator('.tracking').count()
   p.emulate_media(reduced_motion='reduce')
   p.hover('.summary')
   assert not p.locator('.tracking').count()
  p.emulate_media(reduced_motion='no-preference')
  if touch:
   p.tap('.guest')
   p.tap('[data-tab=account]')
   target='[data-tab=account]'
  else:
   p.focus('#menu')
   p.keyboard.press('Enter')
   target='#menu'
  assert p.locator(target).evaluate("e=>getComputedStyle(e,'::after').animationName==='buttonLight'")
  p.emulate_media(reduced_motion='reduce')
  assert p.locator(target).evaluate("e=>getComputedStyle(e,'::after').animationName==='none'")
  print('passed',touch)

# Session and recovery tests on an isolated local origin with simulated Auth.
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 ctx=b.new_context(viewport=dict(width=390,height=844),service_workers='block')
 ctx.set_default_timeout(4000)
 root='http://127.0.0.1:%s/'%server.server_port
 calls=[]
 def auth_mock(route):
  req=route.request
  calls.append(req.url)
  data=dict(access_token='test',refresh_token='refresh',user=dict(email='test@example.org'))
  if '/rpc/' in req.url:
   if len([c for c in calls if '/rpc/' in c])==2:
    route.fulfill(status=401,json={},headers={'Access-Control-Allow-Origin':'*'})
    return
   data=dict(name='Player',xp=0,badges=[False,False],icon='◆',invites=False,code='1234567890123456',friends=[])
  if 'recover?' in req.url:
   assert len(req.post_data_json['code_challenge'])==43
   data={}
  if 'grant_type=pkce' in req.url:
   assert req.post_data_json['auth_code']=='demo'
   assert len(req.post_data_json['code_verifier'])==43
  if req.url.endswith('/user'):
   assert req.method=='PUT' and req.headers['authorization']=='Bearer test'
  route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
 ctx.route('https://*.supabase.co/**',auth_mock)
 def new_page(url):
  p=ctx.new_page()
  p.on('pageerror',lambda e: print(e))
  p.goto(url)
  return p
 p=new_page(root)
 p.click('.guest');p.click('[data-tab=account]')
 p.fill('#email','test@example.org');p.fill('#password','simulated-password')
 p.check('#keep');p.click('[value=login]');p.wait_for_selector('#personal:visible')
 p.close()
 p=new_page(root)
 p.locator('#nickname').filter(has_text='Player').wait_for()
 assert any('grant_type=refresh_token' in c for c in calls)
 p.click('.guest');p.click('[data-tab=account]');p.click('#logout')
 p.wait_for_selector('#auth:visible')
 assert p.evaluate("!localStorage.getItem('be.session')&&!sessionStorage.getItem('be.session')")
 p.fill('#email','test@example.org');p.click('#forgot')
 p.locator('#feedback').filter(has_text='receberás').wait_for()
 assert p.is_disabled('#forgot')
 assert not p.evaluate("window.injected")
 p.evaluate("()=>{const s=document.createElement('script');s.text='window.injected=true';document.body.append(s)}")
 assert not p.evaluate("window.injected")
 p=new_page(root+'?code=demo')
 p.wait_for_selector('#resetForm:visible')
 assert p.url==root
 p.fill('#newPassword','simulated-password');p.fill('#confirmPassword','different-password')
 p.click('#resetForm button')
 assert 'coincidem' in p.inner_text('#feedback')
 p.fill('#confirmPassword','simulated-password');p.click('#resetForm button')
 p.wait_for_selector('#auth:visible')
 assert any(c.endswith('/user') for c in calls)
 assert any(c.endswith('/logout?scope=global') for c in calls)
 p=new_page(root+'?code=demo')
 p.locator('#feedback').filter(has_text='inválido').wait_for()
 assert not p.is_visible('#resetForm')
 entry=dict(gameId='test-only',title='Test',version='1.0.0',approved=True,status='final')
 p.evaluate('item=>mountLibrary([{...item,approved:false},{...item,status:"beta"},{...item,gameId:"../invalid"}])',entry)
 assert not p.locator('[data-release]').count()
 p.evaluate('item=>mountLibrary([item,item])',entry)
 assert p.locator('[data-release]').get_attribute('href')=='./modules/test-only/1.0.0/index.html'
 p.reload()
 assert not p.locator('[data-release]').count()
 print('library ok')
 print('session, refresh, recovery and replay ok')
server.shutdown()

from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for width in [390,768,1100,1440,1905]:
  p=b.new_page(viewport=dict(width=width,height=890))
  p.goto(Path('index.html').resolve().as_uri())
  p.wait_for_timeout(650)
  def widths():return p.evaluate("['.hero','.recent .empty'].map(s=>document.querySelector(s).getBoundingClientRect().width)")
  for btn in ['#menu','#toggle']:
   if not p.is_visible(btn):continue
   for i in range(2):
    a=widths()
    p.click(btn)
    p.wait_for_timeout(85)
    mid=widths()
    p.wait_for_timeout(400)
    end=widths()
    print(width,btn,a[0],mid[0],end[0])
    assert all(min(x,z)<y<max(x,z) for x,y,z in zip(a,mid,end))
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  p.emulate_media(reduced_motion='reduce')
  if width>740:
   p.click('#menu')
   assert p.evaluate('panelEffects.size===0')
  p.close()
