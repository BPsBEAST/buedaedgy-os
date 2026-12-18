from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,os
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
root='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for width,height in [(390,844),(320,640),(1440,900)]:
  p=b.new_page(viewport=dict(width=width,height=height),has_touch=width<500,is_mobile=width<500)
  p.set_default_timeout(3900)
  p.add_init_script('window.WebSocket=undefined')
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:print(m.text[:140]) if m.type=='error' else None)
  events=[]
  def mock(route):
   u=route.request.url
   data={}
   if '/token?' in u:data=dict(access_token='test',refresh_token='refresh',user=dict(id='me',email='test@example.org'))
   if 'be_party' in u:data={'room':dict(owner=True,pin='123456789A',game='impostor',expires='2028-01-01',names=['Pinto','A','B']),'catalog':[dict(slug='impostor',title='Impostor')]}
   if 'be_impostor' in u:
    op=route.request.post_data_json['op']
    if not events and op=='state':data={'error':'room'}
    else:
     events.append(op)
     data=dict(code='123456789A',phase='reveal' if 'start' in events else 'lobby',me='me',host=True,hostId='me',players=[dict(id=x,name=x) for x in ['me','A','B']],word='Praia')
   if 'be_dashboard' in u:data=dict(self='me',name='Pinto',xp=25,played=0,icon='◆',code='1234567890123456',badges=[True,False],friends=[])
   route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
  p.route('https://*.supabase.co/**',mock)
  p.goto(root+'#biblioteca')
  for slug in ['daily-word','impostor']:
   p.click('[data-release="'+slug+'"]')
   fr=p.frame_locator('#gameFrame')
   fr.locator('#accountPreview').wait_for()
   p.wait_for_timeout(810)
   print(width,slug,fr.locator('body').evaluate('e=>[e.scrollWidth,innerWidth,e.scrollHeight,innerHeight]'),errors)
   assert fr.locator('body').evaluate('e=>e.scrollWidth<=innerWidth')
   if os.getenv('QA'):p.screenshot(path='/tmp/'+slug+str(width)+'.png')
   fr.locator('#accountPreview').click()
   if slug=='daily-word':
    p.fill('#email','test@example.org');p.fill('#password','simulated-password');p.click('[value=login]')
    p.wait_for_selector('#personal:visible')
   p.click('#cancel')
   fr.locator('#accountPreview[aria-label*="Pinto"]').wait_for()
   if slug=='daily-word':
    fr.locator('#nativeGuess').fill('AMIGO')
    fr.locator('#nativeSubmit').click()
    p.wait_for_timeout(900)
    assert p.evaluate("JSON.parse(localStorage['buedaedgy.wordle.v1me']).daily.guesses[0]==='AMIGO'")
    if fr.locator('#results').is_visible():fr.locator('#closeResult').click()
   if slug=='impostor':
    fr.locator('.choice').first.click()
    fr.locator('input').first.wait_for()
    p.wait_for_timeout(400)
    if os.getenv('QA'):p.screenshot(path='/tmp/local'+str(width)+'.png')
   fr.locator('.backHub').click()
   p.wait_for_selector('#gameFrame',state='detached')
   assert p.url.endswith('#biblioteca'),p.url
  p.wait_for_timeout(650)
  if os.getenv('QA'):p.screenshot(path='/tmp/library'+str(width)+'.png')
  p.click('[data-release="impostor"]')
  fr.locator('.choice').last.click()
  fr.locator('.formGrid').wait_for()
  p.wait_for_timeout(850)
  if os.getenv('QA'):p.screenshot(path='/tmp/online'+str(width)+'.png')
  events.append('lobby')
  fr.locator('.formCard button').first.click()
  fr.locator('.roomCode').wait_for()
  assert fr.locator('body').evaluate('e=>e.scrollWidth<=innerWidth')
  fr.locator('.backHub').click()
  p.click('#openParty');p.click('#chooseGame a')
  fr.locator('.roomCode').wait_for()
  fr.get_by_role('button',name='Começar',exact=True).click()
  fr.get_by_text('Praia',exact=True).wait_for()
  fr.locator('#accountPreview').click()
  p.click('[data-tab=account]');p.click('#logout');p.click('#cancel')
  fr.locator('#accountPreview[aria-label*="Convidado"]').wait_for()
  print('passed',width,errors)
  assert not errors
  p.close()
