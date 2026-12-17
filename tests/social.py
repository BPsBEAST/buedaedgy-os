"""Profile, Storage and Realtime browser tests with simulated services."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for width in [320,390,1440]:
  p=b.new_page(is_mobile=True,has_touch=True,viewport=dict(width=width,height=820))
  p.set_default_timeout(4000)
  p.add_init_script("""window.WebSocket=class{
   constructor(){window.ws=this;this.readyState=1;setTimeout(()=>this.onopen(),10)}
   close(){this.readyState=3;this.onclose()}
   send(s){window.lastPacket=JSON.parse(s)}
  }""")
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  profile=dict(self='me',name='Tester',xp=25,played=0,icon='◆',code='1234567890123456',badges=[True,False],friends=[dict(id='other',name='Friend',token='demo',accepted=True,icon='★')])
  updates=[]
  p.add_init_script("navigator.vibrate=()=>{window.buzzed=true;return true}")
  photos=[]
  def respond(route):
   req=route.request
   data={}
   headers={'Access-Control-Allow-Origin':'*'}
   if '/token?' in req.url:data=dict(access_token='test',refresh_token='refresh',user=dict(id='me',email='test@example.org'))
   elif req.url.endswith('/user'):
    updates.append(req.post_data_json)
   elif '/be_dashboard' in req.url:
    if req.post_data_json['op']=='save':profile['online']=req.post_data_json['payload']['online']
    if req.post_data_json['op']=='seen':profile['notices'][0]['seen']=True
    data=profile
   elif '/be_presence' in req.url:data=[]
   elif '/storage/' in req.url:
    if req.method=='POST':
     image=req.post_data_buffer
     assert image[8:12]==b'WEBP' and len(image)<=65536
     photos.append(image)
     profile['photo']='version1'
    elif req.method=='GET':
     route.fulfill(body=photos[0],content_type='image/webp',headers=headers)
     return
    elif req.method=='DELETE':
     photos.clear()
     profile['photo']=None
   route.fulfill(json=data,headers=headers)
  p.route('https://*.supabase.co/**',respond)
  p.goto(Path('index.html').resolve().as_uri())
  p.tap('#dockProfile' if width<741 else '.guest');p.click('[data-tab=account]')
  p.fill('#email','test@example.org');p.fill('#password','simulated-password');p.click('[value=login]')
  p.wait_for_selector('#personal:visible')
  assert not p.is_checked('#sounds') and not p.is_checked('#vibrate')
  p.check('#sounds');p.check('#vibrate')
  p.click('#profile .buttons button')
  p.wait_for_selector('#settings',state='hidden')
  assert p.evaluate("window.buzzed && localStorage.getItem('buedaedgy.sounds')==='true'")
  profile['friends'][0]['stats']=dict(xp=175,earned=2,played=0)
  profile['notices']=[dict(kind='invite',link='pending',at='2026-12-17T01:00:00Z',id='n',seen=False)]
  profile['friends'].append(dict(name='Nova',token='pending',incoming=True,accepted=False,icon='★'))
  p.evaluate("""()=>ws.onmessage({data:JSON.stringify({event:'postgres_changes',payload:{data:{record:{recipient:'me'}}}})})""")
  p.wait_for_selector('#unread:visible')
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  p.tap('.guest');p.wait_for_selector('#settings');p.tap('#cancel');p.tap('#bell');p.wait_for_timeout(300)
  assert p.evaluate("visualViewport.scale")==1
  assert 'Nova' in p.inner_text('#notices')
  p.click('#markRead');p.wait_for_selector('#markRead',state='hidden')
  p.click('#notices button')
  p.get_by_text('Ver perfil',exact=True).click()
  assert 'Nível 2' in p.inner_text('.friendCard')
  p.click('[data-tab=account]')
  p.click('#session details:first-of-type summary')
  p.fill('#nextEmail','updated@example.org');p.fill('#emailPass','mock-password')
  p.click('#editEmail button')
  p.locator('#feedback').filter(has_text='Confirma').wait_for()
  assert updates[0]['email']=='updated@example.org'
  p.click('#session details:last-of-type summary')
  p.fill('#oldPass','mock-password');p.fill('#nextPass','new-mock-password');p.fill('#againPass','new-mock-password')
  p.click('#editPass button')
  p.wait_for_selector('#auth:visible')
  assert len(updates)==2 and not errors,errors
  print(width,'social ok')
  p.close()
