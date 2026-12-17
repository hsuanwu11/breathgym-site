{
const $=s=>document.querySelector(s),hero=$('.hero'),p1=$('.w1'),p2=$('.w2'),p3=$('.w3'),cue=$('.cue'),halo=$('.cue i'),word=$('.cue span'),btn=$('.pause');
const IN=4,OUT=6,T=10,ease=v=>(1-Math.cos(Math.PI*v))/2;
// one breath: 4 seconds in, 6 seconds out
const breath=s=>{s=((s%T)+T)%T;return s<IN?ease(s/IN):1-ease((s-IN)/OUT)};
const curves=[...document.querySelectorAll('.curve')].map(el=>({r:el.dataset.r.split(',').map(Number),clip:el.querySelector('rect'),dot:el.querySelector('circle')}));
let W=0,H=0,base=0,amp=0,speed=0,up=[40,22],dot=0,t=1.6,last=0,run=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const size=()=>{W=hero.clientWidth;H=Math.ceil(hero.getBoundingClientRect().height);const s=W<=820;amp=s?48:76;base=H-(s?16:34);up=s?[22,12]:[40,22];speed=s?42:84;dot=s?W*.14:W*.34;draw()};
const fill=(shift,a,b)=>{let d='M0 '+H;for(let x=0;x<=W+14;x+=14)d+='L'+x+' '+(b-a*breath(t+shift+(x-dot)/speed)).toFixed(1);return d+'L'+(W+14)+' '+H+'Z'};
function draw(){
 p1.setAttribute('d',fill(-2.4,amp*1.1,base-up[0]));p2.setAttribute('d',fill(1.5,amp*.9,base-up[1]));p3.setAttribute('d',fill(0,amp,base));
 const b=breath(t),s=((t%T)+T)%T,w=s<IN?'吸氣':'吐氣';
 cue.style.transform='translate('+dot+'px,'+(base-amp*b).toFixed(1)+'px)';halo.style.transform='scale('+(.62+.6*b).toFixed(3)+')';
 if(word.textContent!==w)word.textContent=w;
 for(const c of curves){const[a,h,o,e]=c.r,n=a+h+o+e,u=((t+n*.3)%n+n)%n,y=u<a?ease(u/a):u<a+h?1:u<a+h+o?1-ease((u-a-h)/o):0,x=10+280*u/n;c.clip.setAttribute('width',x.toFixed(1));c.dot.setAttribute('cx',x.toFixed(1));c.dot.setAttribute('cy',(172-157*y).toFixed(1))}
}
function tick(now){if(run){t+=(now-last)/1000;draw()}last=now;requestAnimationFrame(tick)}
// 依真實時間走：手機跑得慢時，一次呼吸仍然是吸氣 4 秒、吐氣 6 秒
const label=()=>{btn.setAttribute('aria-label',run?'暫停動畫':'播放動畫');btn.innerHTML=run?'<svg viewBox="0 0 18 18" fill="currentColor"><rect x="4" y="3" width="3" height="12" rx="1"/><rect x="11" y="3" width="3" height="12" rx="1"/></svg>':'<svg viewBox="0 0 18 18" fill="currentColor"><path d="M5 3l10 6-10 6z"/></svg>'};
btn.addEventListener('click',()=>{run=!run;label()});
const ro=new ResizeObserver(size);ro.observe(hero);
label();size();requestAnimationFrame(n=>{last=n;requestAnimationFrame(tick)});
}
