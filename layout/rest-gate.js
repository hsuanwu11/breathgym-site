/* 休息畫面的密碼（Tina 2026-12-26）：輸入對了才載入畫面和音樂；同一台電腦、同一個瀏覽器輸入過一次就記住。
   這只能擋一般訪客：網站檔案和這個 GitHub 都是公開的，不要拿來保護個人資料。
   換密碼：把下面的 KEY 換成新密碼的雜湊值，指令是 printf 'breathgym:新密碼' | sha256sum。換了以後，每台電腦都要重新輸入。 */
{
const KEY='ac9c9808a293e9d3669beaa82f9db658725d9f5a334a330f78308a64d9440a01',g=document.getElementById('gate'),box=document.getElementById('word'),no=document.getElementById('no'),mem=f=>{try{return f(localStorage)}catch{return null}};
const open=()=>{g.remove();document.body.classList.add('open');rest()};
if(mem(s=>s.getItem('restKey'))===KEY)open();
else{g.hidden=false;box.focus();
 g.addEventListener('submit',async v=>{v.preventDefault();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('breathgym:'+box.value.trim())))].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(h===KEY){mem(s=>s.setItem('restKey',KEY));open()}else{no.hidden=false;box.value='';box.focus()}});
 box.addEventListener('input',()=>{if(box.value)no.hidden=true})}
}
