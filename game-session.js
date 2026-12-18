// Trusted same-origin modules. Account controls stay in the OS.
(()=>{
 const slug=location.pathname.split('/modules/').pop().split('/')[0];
 if(parent===window){location.replace('../../../#biblioteca/'+slug);return}
 const os=parent.buedaedgy;
 if(!os)return;
 window.buedaedgy=os;
 const account=document.querySelector('#accountPreview');
 function update(){
  const profile=os.profile();
  account.querySelector('span').textContent=profile.name;
  account.setAttribute('aria-label','Conta · '+profile.name);
  document.documentElement.classList.toggle('lowMotion',profile.reduced);
 }
 if(!['daily-word','impostor','cartas-contra-tugas'].includes(slug)){
  const stage=document.querySelector('#stage');
  const disablePending=()=>{for(const button of stage.querySelectorAll('button.choice')){if(!/^Online\.?$/i.test(button.querySelector('strong')?.textContent?.trim()||''))continue;if(!button.disabled)button.disabled=true;const desc=button.querySelector('span');if(desc&&desc.textContent!=='Online ainda indisponível')desc.textContent='Online ainda indisponível';}};
  disablePending();new MutationObserver(disablePending).observe(stage,{childList:true,subtree:true});
 }
 update();window.addEventListener('profilechange',update);
 account.onclick=os.account;
 for(const link of document.querySelectorAll('a[href="../../../#biblioteca"]')){
  link.onclick=e=>{e.preventDefault();os.back()};
 }
 if(['impostor','cartas-contra-tugas'].includes(slug)&&os.online)document.querySelector('.choice:last-child')?.click();
})();