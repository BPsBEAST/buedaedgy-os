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
  p.click('.guest');p.click('[data-tab=account]')
  for action in ['signup','login']:
   p.fill('#email','demo@example.org');p.fill('#password','simulated-password')
   p.check('#reveal')
   assert p.get_attribute('#password','type')=='text'
   p.click('[value='+action+']')
   if action=='signup':p.wait_for_function("document.querySelector('#feedback').textContent.includes('Verifica o email')")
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
  p.wait_for_function("document.getAnimations().length===0",timeout=600)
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
