{
/* 小班課測量共振頻率時，兩組之間的 2 分鐘休息畫面。
   原則：畫面裡沒有任何固定節拍的起伏（尤其是 4–15 秒一次的），以免大家不自覺跟著呼吸。
   變化都是「往前走」的：生長、開花、飄過、天色改變；風和水光用不規則的雜訊。 */
const LEN=120,H=1000,PI=Math.PI,{sin,cos,min,max,floor,abs}=Math;
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rough=(i,s)=>{const x=sin(i*127.1+s*311.7)*43758.5453;return(x-floor(x))*2-1};
const N=(t,s=0)=>{const i=floor(t),f=t-i,u=f*f*(3-2*f);return rough(i,s)*(1-u)+rough(i+1,s)*u};
const sm=(a,b,t)=>{const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,f)=>a+(b-a)*f;
const hex=new Map(),rgb=h=>{let v=hex.get(h);if(!v){const n=parseInt(h.slice(1),16);hex.set(h,v=[n>>16,n>>8&255,n&255])}return v};
const mix=(a,b,f)=>{a=rgb(a);b=rgb(b);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],f)))})`};
const pal=(k,t)=>{let i=0;while(i<k.length-2&&t>k[i+1][0])i++;const f=sm(k[i][0],k[i+1][0],t);return k[i].slice(1).map((c,j)=>mix(c,k[i+1][j+1],f))};
const grad=(c,y0,y1,...s)=>{const g=c.createLinearGradient(0,y0,0,y1);s.forEach((x,i)=>g.addColorStop(i/(s.length-1),x));return g};
const glow=(c,x,y,r,col,a)=>{const[q,w,e]=rgb(col),g=c.createRadialGradient(x,y,0,x,y,r);[[0,1],[.25,.6],[.55,.22],[1,0]].forEach(([p,k])=>g.addColorStop(p,`rgba(${q},${w},${e},${a*k})`));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
const spr=(w,h,f)=>{const s=document.createElement('canvas');s.width=w;s.height=h;f(s.getContext('2d'));return s};
const wind=(x,t)=>N(t*.5+x*.0015,1)*.6+N(t*1.15+x*.004,2)*.25;

/* ---------- 小圖：花瓣、葉子、葉叢、雲 ---------- */
const SHAPE={round:'M50 200C-22 135-4 8 50 6C104 8 122 135 50 200',wavy:'M50 200C14 145-6 62 12 20Q24 2 36 14Q50 0 64 14Q76 2 88 20C106 62 86 145 50 200',slim:'M50 200C20 150 18 18 50 4C82 18 80 150 50 200'};
const petal=(shape,base,mid,tip)=>spr(100,204,c=>{const p=new Path2D(SHAPE[shape]);c.fillStyle=grad(c,200,0,base,mid,tip);c.fill(p);c.clip(p);c.strokeStyle='#ffffff40';c.lineWidth=2;for(const k of[-30,-15,0,15,30]){c.beginPath();c.moveTo(50,200);c.quadraticCurveTo(50+k*1.1,110,50+k,14);c.stroke()}c.strokeStyle='#5a3a7018';c.lineWidth=5;c.stroke(p)});
const leafSpr=(a,b)=>spr(100,204,c=>{const p=new Path2D('M50 202C2 150 8 60 50 2C92 60 98 150 50 202');c.fillStyle=grad(c,200,0,a,b);c.fill(p);c.save();c.clip(p);c.fillStyle='#0a40301c';c.fillRect(50,0,60,204);c.restore();c.strokeStyle='#ffffff55';c.lineWidth=2.5;c.beginPath();c.moveTo(50,198);c.lineTo(50,16);c.stroke()});
const put=(c,im,x,y,a,w,h)=>{c.save();c.translate(x,y);c.rotate(a);c.drawImage(im,-w/2,-h,w,h);c.restore()};
const bush=(seed,cols,flower)=>spr(180,180,c=>{const r=rng(seed);for(let i=0;i<(cols.length&&46);i++){const a=r()*2*PI,d=Math.sqrt(r())*64,x=90+cos(a)*d,y=90+sin(a)*d*.86;c.save();c.translate(x,y);c.rotate(r()*2*PI);const k=min(cols.length-1,floor((1-(y-26)/128)*cols.length*.8+r()*1.1));c.fillStyle=cols[max(0,k)];c.beginPath();c.ellipse(0,0,8+r()*4,15+r()*7,0,0,7);c.fill();c.restore()}
 if(flower)for(let i=0;i<15;i++){const a=r()*2*PI,d=Math.sqrt(r())*66,x=90+cos(a)*d,y=90+sin(a)*d*.86;c.fillStyle=flower[i%flower.length];for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+cos(k*1.257)*7,y+sin(k*1.257)*7,6.5,6.5,0,0,7);c.fill()}c.fillStyle='#fff6c9';c.beginPath();c.arc(x,y,3.2,0,7);c.fill()}});
const cloud=(seed,top,low)=>spr(700,280,c=>{const r=rng(seed);c.fillStyle='#fff';for(let i=0;i<26;i++){const u=i/25,k=sin(u*PI),R=22+k*(40+r()*38);c.beginPath();c.arc(70+u*560,218-k*(20+r()*70),R,0,7);c.fill()}c.globalCompositeOperation='source-atop';c.fillStyle=grad(c,40,260,top,top,low);c.fillRect(0,0,700,280);for(let i=0;i<9;i++){const x=120+r()*460,y=110+r()*70,R=40+r()*40,g=c.createRadialGradient(x,y-R*.3,0,x,y,R);g.addColorStop(0,'#ffffff90');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,700,280)}c.globalCompositeOperation='destination-in';const g=c.createLinearGradient(0,130,0,262);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,700,280)});

const LEAF=[leafSpr('#3f8f6c','#8ccb86'),leafSpr('#2f7d68','#6bb58a'),leafSpr('#5aa06a','#b5dc8c')];
const PET={pink:petal('wavy','#c9629c','#f0a3c6','#fbd3e4'),white:petal('slim','#dfe9d8','#ffffff','#ffffff'),blue:petal('round','#eef2ff','#8fa8ea','#6f8fe0'),lilac:petal('wavy','#8d62b8','#bb9be0','#e2d2f6'),rose:petal('round','#f3dbe0','#ea8fae','#d96f98'),lemon:petal('round','#e3cf5a','#f7ea92','#fdf6c4'),cream:petal('round','#dcecc8','#fffdf2','#ffffff')};
const EYE=spr(64,64,c=>{const g=c.createRadialGradient(26,24,2,32,32,30);g.addColorStop(0,'#fff3a8');g.addColorStop(.6,'#f2d35c');g.addColorStop(1,'#cfa53e');c.fillStyle=g;c.beginPath();c.arc(32,32,29,0,7);c.fill();c.fillStyle='#b98c3466';for(let i=0;i<40;i++){const a=i*2.4,d=4.2*Math.sqrt(i);c.beginPath();c.arc(32+cos(a)*d,32+sin(a)*d,1.6,0,7);c.fill()}});
/* 花：種類 → 花瓣數、花瓣寬、花心 */
const KIND={cosmos:[8,.62,.22],daisy:[17,.27,.3],anemone:[6,.86,.2]};

function head(c,x,y,r,o,k,im,tilt){
 c.save();c.translate(x,y);c.rotate(tilt);
 if(k==='tulip'){const sp=.1+.26*o,L=r*(.8+.75*o),w=r*(.42+.62*o);for(const a of[-1.3,1.3,-.55,.55,0])put(c,im,0,r*.55,a*sp*1.5,w,L);c.restore();return}
 const[n,w,e]=KIND[k];c.scale(1,lerp(1,.84,o));
 for(let j=0;j<n;j++){const i=j%2?(j+1)/2:-j/2,a=i/n*2*PI*lerp(.16,1,o),L=r*lerp(.55,1,o);put(c,im,0,r*.3*(1-o),a,L*w*lerp(.7,1,o)*1.05,L)}
 const s=r*e*2*sm(.35,.9,o);if(s>.5)c.drawImage(EYE,-s/2,-s/2,s,s);
 c.restore();
}
function plant(c,p,t){
 const g=sm(p.t0,p.t0+24,t);if(g<=.002)return;
 const h=p.h*g,x2=p.x+p.lean*h+wind(p.x,t)*.06*h,y2=p.y-h,x1=p.x+p.lean*h*.05,y1=p.y-h*.55;
 const at=f=>[lerp(lerp(p.x,x1,f),lerp(x1,x2,f),f),lerp(lerp(p.y,y1,f),lerp(y1,y2,f),f)];
 c.strokeStyle=p.stem;c.lineCap='round';c.lineWidth=p.s*(2.2+3.4*g);c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke();
 for(let i=0;i<p.n;i++){const f=.12+.56*i/p.n,q=sm(f*.75,f*.75+.42,g);if(q<=.01)continue;const[x,y]=at(f),d=(i+p.side)%2?1:-1;put(c,LEAF[(i+p.side)%3],x,y,d*(.35+.6*q)+wind(p.x+i*60,t)*.1,p.s*28*q,p.s*(84-34*f)*q)}
 const o=sm(p.t0+13,p.t0+29,t),b=sm(.45,.95,g);
 if(p.kind==='lav'){for(let i=0;i<20;i++){const f=.52+.48*i/19,q=sm(i*.035,i*.035+.34,o);if(q<=0)continue;const[x,y]=at(f);c.fillStyle=['#8f7bd0','#a994e2','#c6b6f0'][i%3];const z=p.s*(9.5-5*i/19)*q;for(const d of[-1,1]){c.beginPath();c.ellipse(x+d*z*.75,y,z,z*.72,d*-.6,0,7);c.fill()}}return}
 if(b>0){if(o<.5){c.fillStyle=p.stem;c.beginPath();c.ellipse(x2,y2,p.s*7*b,p.s*10*b,0,0,7);c.fill()}if(o>0)head(c,x2,y2,p.r*lerp(.3,1,o),o,p.kind,PET[p.col],p.lean*1.2+wind(p.x,t)*.09)}
}
/* 前景植物：陸續發芽，讓每隔幾秒就有新的東西 */
function garden(W,seed,n,yf,hs,kinds,first=1,last=88){
 const r=rng(seed),order=[...Array(n).keys()].sort(()=>r()-.5);
 return order.map((o,i)=>{const[kind,col]=kinds[floor(r()*kinds.length*.999)],u=(i+.5+(r()-.5)*.7)/n,x=u*W,edge=abs(u-.5)*2,s=.8+r()*.45,h=lerp(hs[0],hs[1],.25*r()+.75*edge**1.3*(.6+.4*r()));
  return{x,y:yf(x)+30,h:h*(kind==='lav'?.8:1),s,t0:first+(last-first)*o/(n-1||1),kind,col,r:s*(kind==='tulip'?40:kind==='daisy'?42:50),lean:(r()-.5)*.28,n:3+floor(r()*3),side:floor(r()*2),stem:r()<.5?'#4a9470':'#3d8468'}}).sort((a,b)=>b.h-a.h);
}
function grass(W,seed,rows,xa=-10,xb=W+10){
 const r=rng(seed);return rows.map(([yf,h0,h1,gap,top,low])=>{const b=[];for(let x=xa;x<xb;x+=gap*(.5+r()))b.push([x,yf(x)+14,lerp(h0,h1,r()),(r()-.5)*.7,3+r()*4]);
  return(c,t)=>{const g=.4+.6*sm(0,95,t);c.fillStyle=grad(c,yf(W/2)-h1*.8,yf(W/2)+30,top,low);c.beginPath();for(const[x,y,h,l,w]of b){const k=h*g,X=x+l*k+wind(x,t)*k*.2;c.moveTo(x-w,y);c.quadraticCurveTo(x-w*.4,y-k*.55,X,y-k);c.quadraticCurveTo(x+w*.7,y-k*.5,x+w,y)}c.fill()}});
}
function ridge(W,seed,y,a,f,trees){
 const p=new Path2D(),r=rng(seed),q=r()*9,Y=x=>y+a*(sin(x*f+q)*.6+sin(x*f*2.3+q*2)*.28+sin(x*f*5.1+q*3)*.08);
 p.moveTo(-20,H);for(let x=-20;x<=W+20;x+=12)p.lineTo(x,Y(x));p.lineTo(W+20,H);p.closePath();
 for(let i=0;i<(trees||0);i++){const x=r()*W,s=9+r()*15;p.moveTo(x+s,Y(x)-s*.7);p.ellipse(x,Y(x)-s*.7,s,s*(1.05+r()*.4),0,0,7)}
 p.Y=Y;return p;
}
/* 飛鳥：拍幾下、滑翔一段，每隻不同步 */
function birds(c,W,t,f){
 const u=(t-f.at)/f.dur;if(u<0||u>1)return;c.strokeStyle=f.col;c.lineCap='round';c.lineJoin='round';
 for(let i=0;i<f.n;i++){const r=k=>rough(i+f.at,k),w=W+300,x0=-150+u*w-i*46+r(4)*18,x=f.dir>0?x0:W-x0,y=lerp(f.y0,f.y1,u)-sin(u*PI)*50+(i%2?1:-1)*i*13+r(5)*14+N(t*.3+i*7,3)*8,s=f.s*(1+r(6)*.18),e=sm(-.1,.45,N(t*.42+i*5,4)),a=.3+e*.75*sin(t*6.2+i*2);
  c.globalAlpha=sm(0,.07,u)*sm(1,.93,u);c.lineWidth=s*.13;c.beginPath();
  for(const d of[-1,1]){const X=x+d*s*.55,Y=y-s*.42*a;c.moveTo(x,y);c.quadraticCurveTo(x+d*s*.26,y-s*.5*a,X,Y);c.quadraticCurveTo(x+d*s*.85,Y-s*.03,x+d*s*1.08,Y+s*.2)}c.stroke();c.lineWidth=s*.2;c.beginPath();c.moveTo(x-f.dir*s*.16,y+s*.03);c.lineTo(x+f.dir*s*.24,y-s*.02);c.stroke()}
 c.globalAlpha=1;
}
function butterfly(c,W,t,b){
 const u=(t-b.at)/b.dur;if(u<0||u>1)return;const x=W*lerp(b.x0,b.x1,u)+N(t*.6,b.k)*55,y=b.y+N(t*.5,b.k+1)*85-sin(u*PI)*60,f=.3+.7*abs(sin(t*5.2+N(t,b.k)*2));
 c.save();c.globalAlpha=sm(0,.08,u)*sm(1,.92,u);c.translate(x,y);c.rotate(.35+N(t*.7,b.k+2)*.4);for(const d of[-1,1]){c.save();c.scale(d*f,1);c.fillStyle=b.a;c.beginPath();c.ellipse(13,-9,15,11,-.6,0,7);c.fill();c.fillStyle=b.b;c.beginPath();c.ellipse(10,8,10,8,.6,0,7);c.fill();c.restore()}c.fillStyle='#4d5a6b';c.beginPath();c.ellipse(0,0,2.2,11,0,0,7);c.fill();c.restore();
}
const drift=(c,W,t,l)=>{for(const k of l){const w=700*k.s,x=((k.x*(W+w)+t*k.v)%(W+w))-w;c.globalAlpha=k.a;c.drawImage(k.im,x,k.y,w,280*k.s)}c.globalAlpha=1};

/* ---------- 一：草地花開 ---------- */
function meadow(W){
 const r=rng(11),small=W<800;
 const sky=[[0,'#8db4d3','#c9d9ea','#f4e6ee'],[45,'#86c1e2','#c0e2ef','#f3f3ee'],[120,'#74bfe6','#aeddf0','#e6f7f3']];
 const hills=[[21,600,46,.0042,0,['#c3d3e2','#a9d0d6']],[22,650,50,.0035,26,['#b0cbd2','#8fc9b8']],[23,712,44,.003,34,['#9cc3b9','#7dc29a']],[24,775,30,.0026,0,['#90bd9c','#8fce86']]].map(h=>[ridge(W,...h.slice(0,5)),h[5]]);
 const cl=[cloud(3,'#ffffff','#cfe0ee'),cloud(8,'#ffffff','#d6e6f0'),cloud(15,'#ffffff','#dbe6f2')],clouds=[[.1,70,.95,5,.9],[.42,190,.55,3.2,.75],[.66,40,.75,4.2,.85],[.88,230,.45,2.6,.7],[.27,300,.4,2.1,.55]].map(([x,y,s,v,a],i)=>({x,y,s,v,a,im:cl[i%3]}));
 /* 大樹：樹枝先在，葉子一叢叢長出來，最後開花 */
 const tx=W*(small?.68:.73),ty=800,seg=[],tips=[];
 (function br(x,y,a,l,w,d){const x2=x+cos(a)*l,y2=y+sin(a)*l,b=(r()-.5)*l*.24;seg.push([x,y,(x+x2)/2-sin(a)*b,(y+y2)/2+cos(a)*b,x2,y2,w]);if(d>=2)tips.push([x2,y2]);if(d>=5)return;const n=d<1?3:2;for(let i=0;i<n;i++)br(x2,y2,a+(i-(n-1)/2)*(d<1?.72:.66)+(r()-.5)*.24,l*(.7+r()*.12),w*.63,d+1)})(tx,ty,-PI/2+.04,132,31,0);
 const greens=[['#3f8a68','#4f9d70','#62ae74'],['#55a270','#6fb879','#8ccb83'],['#6fb878','#92cf84','#b7e095']].map((g,i)=>bush(30+i,g)),bloom=[bush(41,[],['#fbdbe8','#f6c1d7','#fff3f7']),bush(42,[],['#ffffff','#f9cfe0','#f3b2cd'])];
 const cy=tips.reduce((s,p)=>s+p[1],0)/tips.length,tuft=tips.map(([x,y])=>{const k=(cy-y)/130+(tx-x)/330+(r()-.5)*.5;return{x:x+(r()-.5)*26,y:y+(r()-.5)*22,im:greens[k<-.35?0:k<.45?1:2],s:74+r()*40,t0:-14+r()*76,a:r()*.8-.4,k}}).sort((a,b)=>a.k-b.k),blos=tuft.filter((_,i)=>i%2).map(p=>({...p,im:bloom[floor(r()*2)],s:p.s*.95,t0:58+r()*42}));
 const g0=x=>838+18*sin(x*.0031+1),g1=x=>930+14*sin(x*.004),g2=x=>996+6*sin(x*.005+2);
 const dots=[...Array(Math.round(W*.13))].map(()=>{const y=845+r()**1.2*105;return{x:r()*W,y,s:(y-800)*.055,c:['#ffffff','#fbd3e4','#d9ccf5','#fdf3b0','#bcd0fa'][floor(r()*5)],t0:6+r()*95}}).sort((a,b)=>a.y-b.y);
 const field=new Path2D();field.moveTo(-20,H);for(let x=-20;x<=W+20;x+=14)field.lineTo(x,g0(x));field.lineTo(W+20,H);
 const tufts=grass(W,5,[[g0,14,34,7,'#a4d88c','#7cc083'],[g1,50,105,10,'#86c97f','#4f9f72'],[g2,60,130,10,'#5bae78','#2f7f66']]);
 const [roots]=grass(W,3,[[()=>825,18,36,5,'#9dd38a','#79bf80']],tx-78,tx+80);
 const fl=garden(W,small?7:4,small?9:20,x=>g2(x)-6,[130,390],[['cosmos','pink'],['cosmos','lilac'],['daisy','white'],['anemone','blue'],['tulip','rose'],['tulip','lemon'],['lav'],['lav'],['cosmos','pink'],['daisy','white']]);
 const seeds=[...Array(26)].map(()=>({x:r(),y:.45+r()*.4,t0:62+r()*50,v:14+r()*16,k:r()*99}));
 return(c,t)=>{
  c.fillStyle=grad(c,0,760,...pal(sky,t));c.fillRect(0,0,W,H);
  const sy=lerp(560,215,sm(-30,130,t));glow(c,W*.25,sy,430,'#fffbe6',.85);c.fillStyle='#fffdf0';c.beginPath();c.arc(W*.25,sy,42,0,7);c.fill();
  drift(c,W,t,clouds);
  birds(c,W,t,{at:20,dur:27,y0:330,y1:190,dir:1,n:7,s:20,col:'#4f6f86'});birds(c,W,t,{at:78,dur:30,y0:240,y1:330,dir:-1,n:5,s:25,col:'#4f6f86'});
  const day=sm(0,60,t);hills.forEach(([p,k],i)=>{c.fillStyle=grad(c,540+i*50,860,mix(k[0],k[1],day),mix(k[1],i>1?'#9ad38c':'#bfe3d6',.55*day));c.fill(p);
   const m=.55*(1-day)+.1;c.fillStyle=grad(c,620+i*45,790+i*25,'rgba(246,244,248,0)',`rgba(246,246,248,${m})`);c.fillRect(0,600,W,240)});
  c.fillStyle=grad(c,820,H,mix('#9cc79a','#a6da8c',day),mix('#5f9f7c','#5fb27a',day));c.fill(field);
  c.fillStyle='rgba(40,100,80,.16)';c.beginPath();c.ellipse(tx+30,ty+38,190*(.4+.6*sm(5,80,t)),17,0,0,7);c.fill();
  c.lineCap='round';c.strokeStyle='#7d6a66';c.fillStyle='#7d6a66';c.beginPath();c.moveTo(tx-15,ty-20);c.quadraticCurveTo(tx-17,ty+22,tx-42,ty+37);c.lineTo(tx+44,ty+37);c.quadraticCurveTo(tx+18,ty+22,tx+16,ty-20);c.fill();for(const s of seg){c.lineWidth=s[6];c.beginPath();c.moveTo(s[0],s[1]);c.quadraticCurveTo(s[2],s[3],s[4],s[5]);c.stroke()}
  for(const l of[tuft,blos])for(const p of l){const g=sm(p.t0,p.t0+20,t);if(g<=0)continue;const s=p.s*g;c.save();c.translate(p.x+wind(p.x,t)*7,p.y);c.rotate(p.a+wind(p.x+p.y,t)*.08);c.drawImage(p.im,-s/2,-s/2,s,s);c.restore()}
  tufts[0](c,t);roots(c,t);
  for(const d of dots){const g=sm(d.t0,d.t0+7,t)*d.s;if(g<=.1)continue;c.fillStyle=d.c;c.beginPath();for(let k=0;k<5;k++){const X=d.x+cos(k*1.257)*g*.8,Y=d.y+sin(k*1.257)*g*.62;c.moveTo(X+g*.62,Y);c.ellipse(X,Y,g*.62,g*.5,0,0,7)}c.fill();c.fillStyle='#f0cf5e';c.beginPath();c.arc(d.x,d.y,g*.36,0,7);c.fill()}
  tufts[1](c,t);for(const p of fl)plant(c,p,t);tufts[2](c,t);
  butterfly(c,W,t,{at:46,dur:30,x0:-.03,x1:.62,y:690,a:'#a9c4f5',b:'#d5e2fb',k:50});butterfly(c,W,t,{at:86,dur:36,x0:1.03,x1:.3,y:660,a:'#fbe58e',b:'#fdf3c4',k:60});
  for(const s of seeds){const q=t-s.t0;if(q<0)continue;const x=(s.x*W+q*s.v)%(W+40)-20,y=s.y*H-q*3+N(q*.4,s.k)*26;c.globalAlpha=.85*sm(0,5,q);c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,4.5,2.7,N(q*.3,s.k)*2,0,7);c.fill()}c.globalAlpha=1;
 };
}

/* ---------- 二：森林溪流 ---------- */
function forest(W){
 const r=rng(77),small=W<800,Y0=600,P=y=>max(0,(y-Y0)/(H-Y0)),mid=y=>W*.5+sin(P(y)**1.5*4.2)*W*(small?.05:.075),half=y=>lerp(12,W*(small?.34:.23),P(y)**1.45);
 const trunks=spr(floor(W*1.4),1400,c=>{c.scale(1.4,1.4);
  for(const[n,col,w0,w1,y0,y1,shade]of[[W/52,'#c4e2cf',7,16,600,625,0],[W/100,'#9fcdb6',15,30,622,665,.06],[W/210,'#79b19b',30,52,665,740,.1]])for(let i=0;i<n;i++){const u=(i+r()*.9)/n;if(shade&&abs(u-.5)<(shade>.08?.2:.1))continue;const x=u*W,w=lerp(w0,w1,r()),y=lerp(y0,y1,r()),l=(r()-.5)*50;
   const p=new Path2D(`M${x-w*.95} ${y+12}Q${x-w*.5} ${y-30} ${x-w*.42+l*.5} ${y-250}L${x-w*.3+l} -10H${x+w*.3+l}L${x+w*.42+l*.5} ${y-250}Q${x+w*.5} ${y-30} ${x+w*.95} ${y+12}Z`);c.fillStyle=col;c.fill(p);if(shade){c.save();c.clip(p);c.fillStyle=`rgba(20,70,60,${shade})`;c.fillRect(x+l*.5,0,w,y+20);c.restore()}}});
 const bank=(d,o)=>{const p=new Path2D();p.moveTo(d<0?-20:W+20,H+20);p.lineTo(d<0?-20:W+20,Y0-6-o*.2);for(let i=0;i<=30;i++){const y=lerp(Y0,H+20,i/30);if(i===0)p.quadraticCurveTo(mid(y)+d*W*.22,Y0-26,mid(y)+d*half(y),y);else p.lineTo(mid(y)+d*(half(y)+o*P(y)+N(i*.7,d+5)*16*P(y)),y)}p.closePath();return p};
 const banks=[bank(-1,0),bank(1,0)];
 const flow=[...Array(small?60:120)].map(()=>({u:(r()-.5)*1.8,p:r(),v:.026+r()*.022,l:.03+r()*.05,k:r()*99}));
 const rocks=[[-1.0,.2],[1.02,.3],[-.98,.46],[1.0,.6],[-.62,.34],[1.04,.84],[-1.03,.74],[.5,.16]].map(([u,p])=>({u,p,w:r()*.4+.8,s:floor(r()*99)}));
 const cols=[['#2f7a66','#3b8a6c','#4c9b73'],['#4a9a74','#63b07c','#86c888'],['#7cc188','#a2d794','#cdeaab']].map((g,i)=>bush(80+i,g));
 /* 樹冠：從稀疏長到茂密 */
 const crown=[...Array(small?70:170)].map(()=>{const u=r(),e=abs(u-.5)*2,d=r();return{x:u*W,y:-30+d*(70+240*e**2.2),s:lerp(80,170,r())*(small?.8:1),im:cols[d>.66?2:d>.3?1:0],d,t0:-24+r()*105,a:r()*6}}).sort((a,b)=>b.d-a.d);
 const shafts=[...Array(5)].map((_,i)=>({x:.26+i*.12+r()*.05,w:.03+r()*.05,k:i*9}));
 /* 蕨類：從捲著的嫩芽慢慢展開 */
 const nf=small?9:18,ferns=[...Array(nf)].map((_,i)=>{const p=.12+.88*((i*7%nf)/nf),y=lerp(Y0,H,p),d=i%2?1:-1,far=r();return{x:mid(y)+d*(half(y)+W*(.04+.23*far)*(.35+p)),y:y+16,s:.3+p*.95,t0:1+i*(80/nf)+r()*4,n:4+floor(r()*3),k:floor(r()*999),c:p>.6?['#2c7a62','#6cbb83']:['#5aa97c','#a2d99c']}}).filter(f=>f.x>-60&&f.x<W+60).sort((a,b)=>a.y-b.y);
 function fern(c,f,t){c.lineCap='round';
  for(let j=f.n-1;j>=0;j--){c.fillStyle=c.strokeStyle=mix(f.c[0],f.c[1],1-(j+.4)/f.n);const g=sm(f.t0+j*3.5,f.t0+j*3.5+30,t);if(g<=.01)continue;const S=17,L=f.s*(210+rough(j,f.k)*45)*g,dir=j%2?1:-1,sp=(floor(j/2)+.6)*.36*dir;let a=-PI/2+sp*.75+wind(f.x+j*40,t)*.06,x=f.x,y=f.y;const curl=(1-g)*1.25;c.beginPath();const pts=[[x,y,a]];
   for(let i=0;i<S;i++){const q=i/S;a+=dir*(.03+.065*q*g+curl*q*q);x+=cos(a)*L/S;y+=sin(a)*L/S;pts.push([x,y,a])}
   c.lineWidth=f.s*4.2*(.5+.5*g);c.moveTo(f.x,f.y);for(const q of pts)c.lineTo(q[0],q[1]);c.stroke();c.beginPath();
   for(let i=2;i<=S;i++){const[X,Y,A]=pts[i],q=i/S,l=f.s*62*sin(PI*min(1,q*.86+.12))*sm(q*.5,q*.5+.5,g);if(l<1)continue;for(const d of[-1,1]){const b=A+d*1.12,ex=X+cos(b)*l,ey=Y+sin(b)*l,n=l*.17;c.moveTo(X,Y);c.quadraticCurveTo(X+cos(b-.35)*l*.55,Y+sin(b-.35)*l*.55,ex,ey);c.quadraticCurveTo(X+cos(b+.35)*l*.55,Y+sin(b+.35)*l*.55+n*.1,X,Y)}}c.fill()}}
 const gy=x=>998+5*sin(x*.006),fl=garden(W,small?12:19,small?6:13,x=>gy(x)-4,[90,270],[['anemone','cream'],['anemone','blue'],['cosmos','lilac'],['daisy','white'],['anemone','cream'],['lav']],10,86).filter(p=>abs(p.x-mid(H))>half(H)*.8);
 const tufts=grass(W,9,[[gy,40,95,9,'#5cab7c','#2c7562']]);
 const motes=[...Array(46)].map(()=>({x:r(),y:.25+r()*.6,k:r()*99,s:1.6+r()*2.8}));
 const boats=[8,34,58,84,104].map((a,i)=>({a,u:rough(i,3)*.55,k:i}));
 const xy=(u,p)=>{const y=Y0+p*(H-Y0);return[mid(y)+u*half(y),y]};
 return(c,t)=>{
  const day=sm(0,75,t);c.fillStyle=grad(c,0,800,mix('#b9dcd4','#a5dcc0',day),mix('#e3f2ea','#eefae0',day),mix('#a9d2bd','#9bd3a4',day));c.fillRect(0,0,W,H);glow(c,W*.5,430,460,'#fffff0',.7+.25*day);
  c.drawImage(trunks,0,0,W,H);
  birds(c,W,t,{at:30,dur:20,y0:420,y1:330,dir:1,n:3,s:19,col:'#3f7f9c'});birds(c,W,t,{at:82,dur:24,y0:350,y1:450,dir:-1,n:4,s:17,col:'#3f7f9c'});
  c.fillStyle=grad(c,Y0-20,H,mix('#cdebe6','#d8f3ea',day),'#7cc4c4','#4d9fab');c.fillRect(0,Y0-14,W,H);
  /* 水流：一直往前流 */
  c.lineCap='round';for(const f of flow){const q=(f.p+t*f.v)%1.05,p=q**1.7,p2=min(1.05,(q+f.l)**1.7),a=xy(f.u,p),b=xy(f.u+.03*N(f.k,1),(p+p2)/2),e=xy(f.u,p2);if(abs(f.u)>1)continue;c.globalAlpha=.6*sm(0,.12,q)*(.55+.45*N(t*.5+f.k,2));c.strokeStyle=f.k%3<1?'#3b8b9a':'#ffffff';c.lineWidth=.8+p*5;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...b,...e);c.stroke()}c.globalAlpha=1;
  for(const b of boats){const q=(t-b.a)/36;if(q<0||q>1)continue;const p=(.12+q*.95)**1.7,[x,y]=xy(b.u+N(t*.25,b.k)*.12,p);c.globalAlpha=sm(0,.08,q);c.fillStyle='#2e7f8c55';c.beginPath();c.ellipse(x,y+3+p*5,8+p*26,2+p*6,0,0,7);c.fill();c.save();c.translate(x,y);c.scale(1,.55);put(c,LEAF[2],0,0,1+N(t*.2,b.k+9)*1.4,7+p*30,16+p*62);c.restore()}c.globalAlpha=1;
  banks.forEach(p=>{c.save();c.beginPath();c.rect(0,Y0+6,W,H);c.clip();c.strokeStyle='#2f7f7a55';c.lineWidth=9;c.stroke(p);c.restore();c.fillStyle=grad(c,Y0-20,H,mix('#b4dcb4','#b5e2a4',day),mix('#79b78d','#7cc383',day),'#3f8f6c');c.fill(p)});
  for(const k of rocks){const[x,y]=xy(k.u,k.p**1.1),s=(14+k.p*74)*k.w;c.fillStyle='#2f7f8a44';c.beginPath();c.ellipse(x,y+s*.2,s*1.15,s*.3,0,0,7);c.fill();c.fillStyle=grad(c,y-s*.6,y+s*.3,'#b3c7c4','#6f9494');c.beginPath();c.moveTo(x-s,y+s*.2);c.bezierCurveTo(x-s*1.02,y-s*.5,x-s*.3,y-s*.72,x+s*.15,y-s*.58);c.bezierCurveTo(x+s*.8,y-s*.5,x+s*1.05,y-s*.05,x+s,y+s*.2);c.quadraticCurveTo(x,y+s*.42,x-s,y+s*.2);c.fill();const m=sm(5,100,t);c.fillStyle='#7dbf83';c.globalAlpha=.4+.6*m;c.beginPath();c.ellipse(x-s*.12,y-s*.5,s*(.3+.32*m),s*.15,.08,0,7);c.fill();c.globalAlpha=1}
  shafts.forEach((s,i)=>{const a=(.1+.13*day)*(.65+.35*N(t*.16+s.k,6)),x=s.x*W,w=s.w*W,g=c.createLinearGradient(0,60,0,860);g.addColorStop(0,`rgba(255,255,232,${a*1.5})`);g.addColorStop(1,'rgba(255,255,232,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w*3+(i-1)*W*.09,880);c.lineTo(x-w*.6+(i-1)*W*.09,880);c.fill()});
  for(const f of ferns)fern(c,f,t);
  for(const p of crown){const g=.25*(p.t0<0)+(p.t0<0?.75:1)*sm(p.t0,p.t0+26,t);if(g<=.01)continue;const s=p.s*g;c.save();c.translate(p.x+wind(p.x,t)*7,p.y);c.rotate(p.a+wind(p.x+p.y,t)*.06);c.drawImage(p.im,-s/2,-s/2,s,s);c.restore()}
  for(const p of fl)plant(c,p,t);tufts[0](c,t);
  c.fillStyle='#fffde0';for(const m of motes){const x=(m.x+N(t*.09,m.k)*.05)*W,y=(m.y+N(t*.08,m.k+1)*.06)*H;c.globalAlpha=max(0,.25+.6*N(t*.4,m.k+2))*sm(0,25,t);c.beginPath();c.arc(x,y,m.s,0,7);c.fill()}c.globalAlpha=1;
  butterfly(c,W,t,{at:54,dur:28,x0:1.03,x1:.35,y:700,a:'#cfe0ff',b:'#eef4ff',k:70});butterfly(c,W,t,{at:94,dur:34,x0:-.03,x1:.7,y:680,a:'#fbe9a0',b:'#fff7d2',k:75});
  if(day<1){c.fillStyle=grad(c,250,900,'rgba(240,248,245,0)',`rgba(240,248,245,${.62*(1-day)})`,'rgba(240,248,245,0)');c.fillRect(0,250,W,650)}
 };
}

/* ---------- 三：海邊暮色 ---------- */
function sea(W){
 const r=rng(5),small=W<800,HZ=590,sx=W*(small?.6:.64);
 const sky=[[0,'#74badb','#b4dfeb','#eef6f0'],[40,'#7aaad6','#bccdea','#f5e0e8'],[78,'#5d73b4','#a797cf','#f1bfd0'],[120,'#22386c','#4c5a98','#a59bc8']];
 const wat=[[0,'#bfe7e6','#5cb3c2','#3a8ea6'],[40,'#dcdff0','#7fa9cf','#4686ae'],[78,'#e0b4d0','#7d80bd','#405f9a'],[120,'#8d8cc0','#40528e','#1f3363']];
 const mk=(a,b)=>[4,9,16].map(s=>cloud(s,a,b)),sets=[mk('#ffffff','#cfe2ee'),mk('#fbdfe9','#a9a0d2'),mk('#8f8ec2','#4a5792')],clouds=[[.08,90,.85,5.5,.9],[.36,250,.6,3.4,.8],[.6,60,.7,4.6,.8],[.84,310,.5,2.6,.75],[.2,390,.42,2,.6],[.72,420,.36,1.7,.6]].map(([x,y,s,v,a],i)=>({x,y,s,v,a,i:i%3}));
 const isles=[ridge(W,61,HZ+34,60,.0046),ridge(W,64,HZ+40,62,.0033)];
 const gl=[...Array(small?170:380)].map(()=>{const p=r()**1.8,y=HZ+4+p*330,near=r()<.5;return{x:near?sx+(r()+r()-1)*W*(.07+.16*p):r()*W,y,w:8+p*52*(.4+r()),h:.9+p*3.4,k:r()*999,v:.35+r()*.5,near}});
 const bands=[...Array(26)].map(()=>{const p=r()**1.5;return{x:r()*W,y:HZ+10+p*330,w:120+p*420,h:2+p*11,v:(r()-.5)*7}});
 const stars=[...Array(small?70:150)].map(()=>({x:r()*W,y:r()**1.3*440,s:.9+r()*1.9,t0:70+r()*46,k:r()*99}));
 const g1=x=>890-70*(abs(x/W-.5)*2)**2.2+9*sin(x*.007),g2=x=>g1(x)+110;
 const land=new Path2D();land.moveTo(-20,H+20);for(let x=-20;x<=W+20;x+=14)land.lineTo(x,g1(x));land.lineTo(W+20,H+20);
 const tufts=grass(W,15,[[g1,24,58,8,'#94cf97','#5aa982'],[x=>g1(x)+52,45,100,10,'#6db88a','#3b8871'],[g2,60,120,10,'#4d9e7e','#27705f']]);
 const kinds=[['daisy','white'],['lav'],['anemone','blue'],['cosmos','pink'],['lav'],['anemone','cream'],['cosmos','lilac'],['tulip','rose']],fl=garden(W,small?21:33,small?8:18,x=>g1(x)+66,[110,300],kinds,1,86);
 return(c,t)=>{
  const s=pal(sky,t),w=pal(wat,t),dusk=sm(25,72,t),night=sm(72,120,t),sy=lerp(265,HZ+75,min(1,t/84));
  c.fillStyle=grad(c,0,HZ,...s);c.fillRect(0,0,W,HZ+2);
  for(const q of stars){const a=sm(q.t0,q.t0+9,t);if(a<=0)continue;c.globalAlpha=a*(.72+.28*N(t*.9,q.k));c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,q.s,0,7);c.fill()}c.globalAlpha=1;
  const ma=sm(64,98,t);if(ma>0){const mx=W*(small?.3:.47),my=150;glow(c,mx,my,170,'#e8ecff',.4*ma);c.globalAlpha=ma;c.fillStyle='#fbfbf0';c.beginPath();c.arc(mx,my,34,.7-PI/2,.7+PI/2);c.ellipse(mx,my,19,34,.7,PI/2,-PI/2,true);c.fill();c.globalAlpha=1}
  glow(c,sx,min(sy,HZ+20),lerp(380,560,dusk),mix('#fffbe8','#ffd3df',dusk).replace(/rgb\((\d+),(\d+),(\d+)\)/,(_,a,b,d)=>'#'+[a,b,d].map(v=>(+v).toString(16).padStart(2,'0')).join('')),.8*(1-night*.75));
  c.fillStyle=mix('#fffef4','#fff0ee',dusk);if(sy<HZ+60){c.beginPath();c.arc(sx,sy,46,0,7);c.fill()}
  for(const k of clouds){const ww=700*k.s,x=((k.x*(W+ww)+t*k.v)%(W+ww))-ww;[1,dusk,night].forEach((a,j)=>{const b=[1-dusk*.9,dusk*(1-night*.9),night][j]*k.a;if(b>.01){c.globalAlpha=b;c.drawImage(sets[j][k.i],x,k.y,ww,280*k.s)}})}c.globalAlpha=1;
  birds(c,W,t,{at:14,dur:32,y0:400,y1:270,dir:-1,n:4,s:30,col:mix('#f7fbfb','#7a86a8',.55)});birds(c,W,t,{at:56,dur:32,y0:300,y1:430,dir:1,n:6,s:22,col:'#5c6796'});
  isles.forEach((p,i)=>{c.save();c.beginPath();c.rect(i?W*.8:0,0,i?W*.2+2:W*.34,HZ+2);c.clip();c.fillStyle=mix(['#a9cfdb','#94c3d0'][i],['#4c5a98','#435292'][i],max(dusk*.6,night));c.fill(p);c.restore()});
  c.fillStyle=grad(c,HZ,960,...w);c.fillRect(0,HZ,W,H-HZ);
  c.fillStyle=w[1];for(const b of bands){const x=((b.x+t*b.v+b.w)%(W+2*b.w)+W+2*b.w)%(W+2*b.w)-b.w;c.globalAlpha=.3;c.beginPath();c.ellipse(x,b.y,b.w,b.h,0,0,7);c.fill()}
  c.fillStyle=mix('#ffffff','#ffe6ee',dusk);for(const g of gl){const a=max(0,N(t*g.v,g.k)*.9+(g.near?.35:-.12))*(g.near?1-night*.6:.75);if(a<.03)continue;c.globalAlpha=min(.95,a);const k=g.w*(.5+a*.6);c.beginPath();c.ellipse(g.x+N(t*.12,g.k+1)*16,g.y,k,g.h,0,0,7);c.fill()}c.globalAlpha=1;
  /* 小船：兩分鐘慢慢從左邊航行到右邊 */
  {const x=W*lerp(.12,small?.8:.56,t/LEN>1?1+(t-LEN)/900:t/LEN),y=652,l=wind(x,t*.5)*.025;c.save();c.translate(x,y);c.rotate(l);c.fillStyle='#ffffff30';c.beginPath();c.ellipse(-8,26,58,5,0,0,7);c.fill();c.fillStyle=mix('#5b7f93','#33406f',max(dusk*.6,night));c.beginPath();c.moveTo(-46,6);c.quadraticCurveTo(0,14,50,4);c.quadraticCurveTo(38,26,18,27);c.lineTo(-30,27);c.quadraticCurveTo(-42,22,-46,6);c.fill();c.fillRect(-1.5,-92,3,100);c.fillStyle=mix('#ffffff','#d9d3ee',night);c.beginPath();c.moveTo(5,-90);c.quadraticCurveTo(42,-38,47,-2);c.lineTo(5,2);c.fill();c.fillStyle=mix('#e3f1f3','#b9b4dc',night);c.beginPath();c.moveTo(-5,-78);c.quadraticCurveTo(-30,-32,-38,0);c.lineTo(-5,2);c.fill();c.restore()}
  c.fillStyle=grad(c,820,H,'#86c795','#27705f');c.fill(land);tufts[0](c,t);
  tufts[1](c,t);for(const p of fl)plant(c,p,t);tufts[2](c,t);
  butterfly(c,W,t,{at:34,dur:30,x0:-.03,x1:.5,y:760,a:'#ffffff',b:'#e4eefb',k:90});
  if(dusk>0){c.fillStyle=grad(c,740,H,'rgba(44,52,110,0)',`rgba(44,52,110,${.12*dusk+.34*night})`,`rgba(36,44,98,${.16*dusk+.42*night})`);c.fillRect(0,740,W,H-740)}
 };
}

/* ---------- 播放 ---------- */
const $=i=>document.getElementById(i),view=$('view'),cx=view.getContext('2d',{alpha:false}),body=document.body,bar=$('bar'),pick=$('pick'),MAKE=[meadow,forest,sea],cards=[...pick.querySelectorAll('button')];
let now=0,scene=null,t=0,run=false,on=false,last=0,wide=0,scale=1,lock=null,timer=0;
const build=()=>{const w=innerWidth,h=innerHeight,k=min(devicePixelRatio||1,2,Math.sqrt(2.6e6/(w*h)));view.width=Math.round(w*k);view.height=Math.round(h*k);scale=view.height/H;const W=Math.round(view.width/scale);if(W!==wide||!scene){wide=W;scene=MAKE[now](W)}paint()};
const paint=()=>{cx.setTransform(scale,0,0,scale,0,0);cx.globalAlpha=1;scene(cx,t)};
const awake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
const show=()=>{body.classList.remove('idle');clearTimeout(timer);if(on&&run&&t<LEN)timer=setTimeout(()=>body.classList.add('idle'),2600)};
const state=()=>{const s=max(0,Math.ceil(LEN-t)),x=floor(s/60)+':'+String(s%60).padStart(2,'0');if($('left').textContent!==x)$('left').textContent=x;$('hello').classList.toggle('on',on&&t>.6&&t<9);$('bye').classList.toggle('on',on&&t>=LEN)};
const hold=v=>{run=v;const[a,b]=$('hold').children;a.hidden=!v;b.hidden=v;last=performance.now();show()};
const start=i=>{now=i;scene=null;t=0;on=true;pick.hidden=true;bar.hidden=false;build();hold(true);state();awake();document.activeElement?.blur()};
const menu=()=>{on=false;run=false;clearTimeout(timer);body.classList.remove('idle');pick.hidden=false;bar.hidden=true;state();lock?.release?.().catch(()=>{});lock=null};
/* 依真實時間走：就算中途切到別的視窗，回來時仍然是正確的剩餘時間 */
const loop=n=>{if(on&&run){const was=t;t+=max(0,n-last)/1000;last=n;paint();state();if(was<LEN&&t>=LEN)body.classList.add('idle')}requestAnimationFrame(loop)};
cards.forEach((b,i)=>b.addEventListener('click',()=>start(i)));
$('hold').addEventListener('click',()=>hold(!run));$('again').addEventListener('click',()=>start(now));$('next').addEventListener('click',()=>start((now+1)%3));$('menu2').addEventListener('click',menu);
const root=document.documentElement;if(root.requestFullscreen)$('full').addEventListener('click',()=>{(document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()).catch(()=>{});document.activeElement?.blur()});else $('full').hidden=true;
for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,show);
addEventListener('keydown',e=>{if(on&&e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();hold(!run)}});
addEventListener('resize',()=>{if(scene)build()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on)awake()});
bar.hidden=true;build();requestAnimationFrame(loop);
cards.forEach((b,i)=>setTimeout(()=>{const v=b.querySelector('canvas'),c=v.getContext('2d',{alpha:false});c.scale(.4,.4);MAKE[i](1600)(c,i===2?74:112)},60+i*60));
window.restView={still:(i,s)=>{start(i);hold(false);t=s;paint();state()},speed:()=>{const a=performance.now();for(let i=0;i<40;i++){t=100+i/60;paint();cx.getImageData(0,0,1,1)}return(performance.now()-a)/40}};
}
