from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,threading
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/#biblioteca'%server.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for w in [320,390,1440]:
  p=b.new_page(viewport=dict(width=w,height=820),has_touch=w<500,is_mobile=w<500)
  p.set_default_timeout(5000)
  p.add_init_script('window.WebSocket=undefined')
  errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  def mock(route):
   u=route.request.url;data={}
   if '/token?' in u:data=dict(access_token='test',refresh_token='refresh',user=dict(id='me',email='test@example.org'))
   if 'be_dashboard' in u:data=dict(self='me',name='Pinto',xp=0,played=0,icon='◆',code='1234567890123456',badges=[False,False],friends=[])
   if 'be_party' in u:data={'room':dict(owner=True,pin='123456789A',game='cartas-contra-tugas',expires='2028-01-01',names=['Pinto','A','B']),'catalog':[dict(slug='cartas-contra-tugas',title='Cartas Contra Tugas')]}
   if 'be_cards' in u:
    op=route.request.post_data_json['op']
    data=dict(code='123456789A',phase='lobby',me='me',host=True,hostId='me',round=0,packs=[],players=[dict(id=x,name=x,score=0) for x in ['me','A','B']])
   route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
  p.route('https://*.supabase.co/**',mock)
  p.goto(url);p.click('[data-release="cartas-contra-tugas"]')
  f=p.frame_locator('#gameFrame')
  f.locator('.choice').first.click()
  for i,name in enumerate(['Pinto','A','B']):f.locator('.field input').nth(i).fill(name)
  f.get_by_role('button',name='Começar',exact=True).click()
  for i in range(2):
   f.get_by_role('button',name='Ver as minhas cartas').click();f.locator('.answerCard').first.click();f.get_by_role('button',name='Confirmar resposta').click()
  f.get_by_role('button',name='Ver respostas').click();f.locator('.answerCard').first.click();f.get_by_role('button',name='Escolher vencedor').click()
  assert f.get_by_text('Vencedor da ronda.').is_visible()
  f.locator('#accountPreview').click();p.fill('#email','test@example.org');p.fill('#password','simulated-password');p.click('[value=login]');p.wait_for_selector('#personal:visible');p.click('#cancel')
  f.locator('#accountPreview[aria-label*="Pinto"]').wait_for()
  f.locator('.choice').last.click();f.locator('.roomCode').wait_for()
  assert f.locator('body').evaluate('e=>e.scrollWidth<=innerWidth')
  p.wait_for_timeout(600);p.screenshot(path='/tmp/cards'+str(w)+'.png')
  f.locator('.backHub').click();p.wait_for_selector('#gameFrame',state='detached')
  assert not errors,errors
  print(w,'ok')
  p.close()
