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
 update();window.addEventListener('profilechange',update);
 account.onclick=os.account;
 for(const link of document.querySelectorAll('a[href="../../../#biblioteca"]')){
  link.onclick=e=>{e.preventDefault();os.back()};
 }
 if(['impostor','cartas-contra-tugas'].includes(slug)&&os.online)document.querySelector('.choice:last-child')?.click();
})();