from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,threading
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/#biblioteca'%server.server_port
games={'checkers':None,'codigo-secreto':'Ver mapa','stop':'Começar','barricade':'Começar','vira':'Começar','sueca':'Jogar contra bots','chess':None,'sketch':'Começar'}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for w,h in [(320,740),(390,844),(1440,900)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<500,is_mobile=w<500)
  p.set_default_timeout(6500)
  errors=[]; p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(url)
  assert p.locator('[data-release]').count()==11
  assert p.locator('#dockProfile').count()==0
  p.locator('#upgrade').evaluate("e=>e.hidden=false")
  assert p.locator('#upgrade button').is_visible()
  assert p.locator('#upgrade').evaluate("e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth")
  p.locator('#upgrade').evaluate("e=>e.hidden=true")
  for game,action in games.items():
   p.locator('[data-release="'+game+'"]').click()
   f=p.frame_locator('#gameFrame')
   c=f.locator('button.choice');c.first.wait_for()
   assert c.last.is_enabled(),game
   f.locator('#accountPreview').click();p.locator('#settings[open]').wait_for();p.locator('#cancel').click()
   c.first.click()
   if game in ('checkers','chess'):f.locator('button.choice').first.click()
   elif action:f.get_by_role('button',name=action,exact=True).click()
   p.wait_for_timeout(350)
   assert f.locator('body').evaluate('e=>e.scrollWidth<=innerWidth+2'),game
   f.locator('.backHub').click();p.locator('#gameFrame').wait_for(state='detached')
   assert not errors,(game,errors)
   print(w,game,'ok',flush=True)
  p.locator('[data-release="cartas-contra-tugas"]').click()
  f=p.frame_locator('#gameFrame');f.locator('.choice').first.click()
  checkbox=f.locator('.packOption input').first;checkbox.check();assert checkbox.is_checked()
  assert checkbox.evaluate('e=>e.getBoundingClientRect().height<=22')
  checkbox.uncheck();assert not checkbox.is_checked()
  p.close()
 b.close()

