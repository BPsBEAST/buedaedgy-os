"""Profile, Storage and Realtime browser tests with simulated services."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for width in [320,390,1440]:
  p=b.new_page(viewport=dict(width=width,height=820))
  p.set_default_timeout(4000)
  p.add_init_script("""window.WebSocket=class{
   constructor(){window.ws=this;this.readyState=1;setTimeout(()=>this.onopen(),10)}
   close(){this.readyState=3;this.onclose()}
   send(s){window.lastPacket=JSON.parse(s)}
  }""")
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  profile=dict(self='me',name='Tester',xp=25,played=0,icon='◆',code='1234567890123456',badges=[True,False],friends=[dict(id='other',name='Friend',token='demo',accepted=True,icon='★')])
  photos=[]
  def respond(route):
   req=route.request
   data={}
   headers={'Access-Control-Allow-Origin':'*'}
   if '/token?' in req.url:data=dict(access_token='test',refresh_token='refresh',user=dict(email='test@example.org'))
   elif '/be_dashboard' in req.url:
    if req.post_data_json['op']=='save':profile['online']=req.post_data_json['payload']['online']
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
  p.click('.guest');p.click('[data-tab=account]')
  p.fill('#email','test@example.org');p.fill('#password','simulated-password');p.click('[value=login]')
  p.wait_for_selector('#personal:visible')
  assert p.locator('#stats strong').all_text_contents()==['25','1','1','0']
  assert not p.is_checked('#shareOnline')
  p.check('#shareOnline')
  image=p.evaluate("""()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;c.getContext('2d').fillRect(0,0,500,500);return c.toDataURL().split(',')[1]}""")
  p.set_input_files('#filePhoto',dict(name='test.png',mimeType='image/png',buffer=base64.b64decode(image)))
  p.wait_for_selector('#photo:visible')
  assert p.locator('#photo').evaluate('async e=>{await e.decode();return e.naturalWidth===384&&e.naturalHeight===384}')
  p.click('#profile .buttons button')
  p.wait_for_selector('#miniPhoto:visible')
  assert len(photos)==1 and profile['online']
  p.wait_for_timeout(200)
  p.evaluate("""()=>ws.onmessage({data:JSON.stringify({event:'postgres_changes',payload:{data:{record:{member_id:'other',active_until:new Date(Date.now()+90000)}}}})})""")
  assert p.inner_text('#onlineList')=='Friend'
  p.click('.guest');p.click('#deletePhoto');p.click('#profile .buttons button')
  p.wait_for_selector('#miniPhoto',state='hidden')
  assert not photos and not errors,errors
  p.close()
  print(width,'profile ok')
