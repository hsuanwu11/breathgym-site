/* 休息畫面的密碼（Tina 2026-12-26）：輸入對了才載入畫面和音樂；不記住，每次進來都要輸入（Tina 指定）。
   這只能擋一般訪客：網站檔案和這個 GitHub 都是公開的，不要拿來保護個人資料。
   換密碼：把下面的 KEY 換成新密碼的雜湊值，指令是 printf 'breathgym:新密碼' | sha256sum。
   新密碼如果有英文字母，build.mjs 裡密碼格的 inputmode="numeric" 也要拿掉，手機才會出現英文鍵盤。 */
{
const KEY='ac9c9808a293e9d3669beaa82f9db658725d9f5a334a330f78308a64d9440a01',g=document.getElementById('gate'),box=document.getElementById('word'),no=document.getElementById('no');
try{localStorage.removeItem('restKey')}catch{}/* 清掉舊版記住的密碼 */
const open=()=>{g.remove();document.body.classList.add('open');rest()};
/* 按瀏覽器的上一頁回來時，也要重新輸入 */
addEventListener('pageshow',v=>{if(v.persisted)location.reload()});
{g.hidden=false;box.value='';box.focus();
 g.addEventListener('submit',async v=>{v.preventDefault();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('breathgym:'+box.value.trim())))].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(h===KEY)open();else{no.hidden=false;box.value='';box.focus()}});
 box.addEventListener('input',()=>{if(box.value)no.hidden=true})}
}
