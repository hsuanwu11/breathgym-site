{
/* 小班課測量共振頻率時，兩組之間的 2 分鐘休息畫面。
   原則：畫面裡沒有任何固定節拍的起伏（尤其是 4–15 秒一次的），以免大家不自覺跟著呼吸。
   變化都是「往前走」的：生長、開花、飄過、天色改變；風和水光用不規則的雜訊。 */
const LEN=120,H=1000,PI=Math.PI,{sin,cos,min,max,floor,abs}=Math;
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rough=(i,s)=>{const x=sin(i*127.1+s*311.7)*43758.5453;return(x-floor(x))*2-1};
const N=(t,s=0)=>{const i=floor(t),f=t-i,u=f*f*(3-2*f);return rough(i,s)*(1-u)+rough(i+1,s)*u};
const sm=(a,b,t)=>{const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,f)=>a+(b-a)*f;
const hex=new Map(),rgb=h=>{if(h[0]==='r')return h.match(/\d+/g).map(Number);let v=hex.get(h);if(!v){const n=parseInt(h.slice(1),16);hex.set(h,v=[n>>16,n>>8&255,n&255])}return v};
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
 return order.map((o,i)=>{const[kind,col]=kinds[floor(r()*kinds.length*.999)],u=(i+.5+(r()-.5)*.7)/n,x=u*W,edge=abs(u-.5)*2,s=(.8+r()*.45)*.7,h=lerp(hs[0],hs[1],.25*r()+.75*edge**1.3*(.6+.4*r()));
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

/* 場景的主角不重複，也不放會讓人發笑或嚇一跳、影響心率的動物（Tina 2026-12-24）：花、蝴蝶、大樹只在草地；蘑菇、落葉只在森林；飛鳥、船、日落、城市燈光只在海邊 */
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
 const fl=garden(W,small?7:4,small?9:20,x=>g2(x)-6,[150,300],[['cosmos','pink'],['cosmos','lilac'],['daisy','white'],['anemone','blue'],['tulip','rose'],['tulip','lemon'],['lav'],['lav'],['cosmos','pink'],['daisy','white']]);
 const seeds=[...Array(26)].map(()=>({x:r(),y:.45+r()*.4,t0:62+r()*50,v:14+r()*16,k:r()*99}));
 return(c,t)=>{
  c.fillStyle=grad(c,0,760,...pal(sky,t));c.fillRect(0,0,W,H);
  const sy=lerp(560,215,sm(-30,130,t));glow(c,W*.25,sy,430,'#fffbe6',.85);
  drift(c,W,t,clouds);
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

/* 遠方的鹿：淡色剪影、邊緣柔和，像隔著薄霧。腳步跟著走的距離動，走走停停，沒有固定節拍 */
const taper=(c,a,b,w,x,y,v)=>{const q=Math.atan2(y-b,x-a)+PI/2,X=cos(q),Y=sin(q);c.beginPath();c.moveTo(a+X*w,b+Y*w);c.lineTo(x+X*v,y+Y*v);c.arc(x,y,v,q,q-PI,true);c.lineTo(a-X*w,b-Y*w);c.arc(a,b,w,q+PI,q,true);c.fill()};
const DEER=spr(250,220,()=>{});
function deer(c,x,y,s,dir,ph,amp,h,buck){
 const g=DEER.getContext('2d'),K=.95,body='#a3b096',far='#b3bfa6',pale='#cdd6c0';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,250,220);g.setTransform(K,0,0,K,112,214);
 const leg=(hx,hy,a,b,p,back,w)=>{p=p-floor(p);const st=p<.62,u=st?p/.62:(p-.62)/.38,fx=hx+(st?lerp(26,-26,u):lerp(-26,26,sm(0,1,u)))*amp,fy=st?0:-13*sin(u*PI)*amp,D=min(Math.hypot(fx-hx,fy-hy),a+b-.4),q=Math.atan2(fy-hy,fx-hx),k=Math.acos((a*a+D*D-b*b)/(2*a*D))*back,kx=hx+cos(q+k)*a,ky=hy+sin(q+k)*a;taper(g,hx,hy,w,kx,ky,3.4);taper(g,kx,ky,3.1,fx,fy-2,2.3)};
 g.fillStyle=far;leg(-40,-72,38,40,ph+.5,1,8.5);leg(29,-68,36,37,ph+.75,-1,6);
 g.fillStyle=body;leg(-43,-72,38,40,ph,1,9.5);leg(25,-68,36,37,ph+.25,-1,6.5);
 g.fill(new Path2D('M28-103C10-98-16-98-36-104C-51-106-59-94-56-80C-53-66-42-61-32-65C-14-63 6-57 24-59C37-62 43-78 39-93Z'));
 const a=lerp(1.0,-.98,h),n=lerp(62,47,h),jx=31+n*cos(a),jy=-90+n*sin(a);taper(g,27,-87,15,jx,jy,7);
 g.save();g.translate(-56,-94);g.rotate(.3);g.fillStyle=pale;g.beginPath();g.ellipse(0,6,4,10,0,0,7);g.fill();g.restore();
 g.save();g.translate(jx,jy);g.rotate(lerp(1.25,.3,h));
 if(buck){g.strokeStyle='#b4b39a';g.lineCap='round';for(const[k,w]of[[7,2.4],[0,2.9]]){g.lineWidth=w;g.stroke(new Path2D(`M${k-2}-7C${k-12}-20 ${k-13}-34 ${k}-46M${k-9}-20C${k-3}-25 ${k+3}-28 ${k+5}-34M${k-10}-32C${k-15}-37 ${k-17}-41 ${k-16}-47`))}}
 g.fillStyle=far;g.save();g.translate(-2,-6);g.rotate(-2.0);g.beginPath();g.ellipse(9,0,10,3.8,0,0,7);g.fill();g.restore();
 g.fillStyle=body;g.fill(new Path2D('M-7-7C3-10 13-6 29 0C33 3 31 7 27 7.500C14 9 0 11-7 7Z'));g.save();g.translate(-5,-5);g.rotate(-2.45);g.beginPath();g.ellipse(9,0,10.500,4.200,0,0,7);g.fill();g.restore();g.restore();
 c.save();c.translate(x,y);c.scale(dir*s/K,s/K);c.drawImage(DEER,-112,-214);c.restore();
}
/* go：[秒, 畫面寬度的比例, 再加幾單位]，兩點之間慢慢起步、慢慢停；look：[秒, 頭的高度 0 低頭～1 抬頭] */
const walk=(k,t,W)=>{const X=q=>q[1]*W+q[2];if(t<=k[0][0])return[X(k[0]),0];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i],d=b[0]-a[0],u=(t-a[0])/d,e=min(.2,2/d),z=1-e,p=u<e?u*u/(2*e*z):u>z?1-(1-u)**2/(2*e*z):(u-e/2)/z;return[lerp(X(a),X(b),p),abs(X(b)-X(a))/d/z*min(1,u/e,(1-u)/e)]}return[X(k[k.length-1]),0]},headAt=(k,t)=>{let i=0;while(i<k.length-1&&t>k[i+1][0])i++;const b=k[min(i+1,k.length-1)];return lerp(k[i][1],b[1],sm(k[i][0],k[i][0]+(k[i][2]||3),t))};
/* ---------- 二：森林溪流（主角：晨霧、光、溪水、酢漿草、小蘑菇、落葉） ---------- */
const CLOVER=[['#5fb487','#a5dca0'],['#77c290','#c2e9ae'],['#8fcf9b','#d7f1bd']].map(([a,b])=>spr(120,124,c=>{const p=new Path2D('M60 122C40 92 2 74 6 36C9 6 46 0 60 26C74 0 111 6 114 36C118 74 80 92 60 122');c.fillStyle=grad(c,122,0,a,b);c.fill(p);c.save();c.clip(p);c.strokeStyle='#ffffff66';c.lineWidth=9;c.beginPath();c.moveTo(14,66);c.quadraticCurveTo(44,40,60,62);c.quadraticCurveTo(76,40,106,66);c.stroke();c.restore();c.strokeStyle='#ffffff59';c.lineWidth=2.5;c.beginPath();c.moveTo(60,116);c.lineTo(60,34);c.stroke()}));
function clover(c,p,t){const g=sm(p.t0,p.t0+20,t);if(g<=.01)return;const h=p.h*g,x=p.x+p.l*h+wind(p.x,t)*.07*h,y=p.y-h,q=sm(.35,1,g),r=p.r*(.25+.75*q);
 c.strokeStyle='#7fc593';c.lineCap='round';c.lineWidth=2+p.r*.05;c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x,p.y-h*.6,x,y);c.stroke();
 for(const a of[-1.75,1.75,0])put(c,CLOVER[p.k],x,y,a*(.25+.75*q)+p.l,r*1.02,r)}
function shroom(c,p,t){const g=sm(p.t0,p.t0+17,t);if(g<=.01)return;const o=sm(.35,1,g),s=p.s*g;c.save();c.translate(p.x,p.y);c.rotate(p.l);c.scale(s,s);
 c.fillStyle='#fbf6ee';c.beginPath();c.moveTo(-.17,.04);c.quadraticCurveTo(-.09,-.4,-.13,-.72);c.lineTo(.13,-.72);c.quadraticCurveTo(.09,-.4,.19,.04);c.quadraticCurveTo(0,.12,-.17,.04);c.fill();
 c.translate(0,-.66);const w=lerp(.24,.56,o),h=lerp(.44,.46,o);c.fillStyle='#eadfd8';c.beginPath();c.ellipse(0,0,w*.93,.09*o+.03,0,0,7);c.fill();
 c.fillStyle=grad(c,-h,.04,p.c[0],p.c[1]);c.beginPath();c.moveTo(-w,0);c.bezierCurveTo(-w*1.02,-h*1.25,w*1.02,-h*1.25,w,0);c.quadraticCurveTo(0,.1,-w,0);c.fill();
 c.fillStyle='#ffffffd0';for(const[a,b,r]of[[-.5,-.3,.06],[-.08,-.68,.075],[.38,-.42,.065],[.05,-.22,.045],[.68,-.13,.035]]){c.beginPath();c.ellipse(a*w,b*h,r*(.5+.5*o),r*.8*(.5+.5*o),0,0,7);c.fill()}c.restore()}
function forest(W){
 const r=rng(77),small=W<800,Y0=600,P=y=>max(0,(y-Y0)/(H-Y0)),/* 溪在右邊、從遠方彎過來，寬度要配得上鹿的大小；左邊留給鹿走動（Tina 2026-12-25） */
  mid=y=>W*(lerp(.77,.6,P(y))+(.065-.02*P(y))*sin(P(y)**.6*2*PI)*sm(-.02,.2,P(y))),half=y=>W*lerp(.024,.21,P(y)**1.1);
 const near=[],trunks=[0,1].map(L=>spr(floor(W*1.4),1400,c=>{c.scale(1.4,1.4);
  for(const[n,col,w0,w1,y0,y1,shade]of[[W/52,'#cbe6d4',7,16,600,625,0],[W/100,'#abd4be',15,30,622,665,.05],[W/210,'#8bbfa6',30,52,665,740,.08]].filter((_,i)=>!!i===!!L))for(let i=0;i<n;i++){const u=(i+r()*.9)/n;if(shade&&abs(u-.5)<(shade>.06?.2:.1))continue;const x=u*W,w=lerp(w0,w1,r()),y=lerp(y0,y1,r()),l=(r()-.5)*50;if(abs(x-mid(Y0))<half(Y0)+w*.7+10)continue;/* 溪流過去的地方沒有樹 */if(L)near.push([x-w*.62,x+w*.62]);
   const p=new Path2D(`M${x-w*.95} ${y+12}Q${x-w*.5} ${y-30} ${x-w*.42+l*.5} ${y-250}L${x-w*.3+l} -10H${x+w*.3+l}L${x+w*.42+l*.5} ${y-250}Q${x+w*.5} ${y-30} ${x+w*.95} ${y+12}Z`);c.fillStyle=col;c.fill(p);if(shade){c.save();c.clip(p);c.fillStyle=`rgba(20,70,60,${shade})`;c.fillRect(x+l*.5,0,w,y+20);c.restore()}}}));
 const bank=d=>{const p=new Path2D();p.moveTo(d<0?-20:W+20,H+20);p.lineTo(d<0?-20:W+20,Y0-6);for(let i=0;i<=120;i++){const y=lerp(Y0,H+20,(i/120)**2);if(i===0)p.quadraticCurveTo(mid(y)+d*W*.1,Y0-12,mid(y)+d*half(y),Y0-9);else p.lineTo(mid(y)+d*(half(y)+N((y-Y0)/20,d+5)*16*P(y)),y)}p.closePath();return p},banks=[bank(-1),bank(1)];
 const flow=[...Array(small?60:120)].map(()=>({u:(r()-.5)*1.8,p:r(),v:.026+r()*.022,l:.03+r()*.05,k:r()*99}));
 const rocks=[[-1.0,.2],[1.02,.3],[-.98,.46],[1.0,.6],[-.62,.34],[1.04,.84],[-1.03,.74],[.5,.16]].map(([u,p])=>({u,p,w:r()*.4+.8}));
 const cols=[['#4c9a7c','#5cab83','#72bc8b'],['#66b088','#7dc392','#9bd49c'],['#8fcd98','#b0dfa2','#d3efb5']].map((g,i)=>bush(80+i,g));
 /* 樹冠一開始就是茂密的，只隨風輕輕動 */
 const crown=[...Array(small?70:170)].map(()=>{const u=r(),e=abs(u-.5)*2,d=r();return{x:u*W,y:-30+d*(70+240*e**2.2),s:lerp(80,170,r())*(small?.8:1),im:cols[d>.66?2:d>.3?1:0],d,a:r()*6}}).sort((a,b)=>b.d-a.d);
 const shafts=[...Array(6)].map((_,i)=>({x:.2+i*.11+r()*.05,w:.03+r()*.05,k:i*9}));
 const puff=[['#a6d9a4','#7fc493'],['#c0e6ae','#93cf9c'],['#b3dfb4','#86c7a0']].map(([a,b],j)=>spr(240,150,c=>{const q=rng(90+j);c.fillStyle='#fff';for(let i=0;i<9;i++){const u=i/8,k=sin(u*PI);c.beginPath();c.arc(42+u*156,112-k*(22+q()*20),24+k*(14+q()*12),0,7);c.fill()}c.fillRect(40,104,160,32);c.globalCompositeOperation='source-atop';c.fillStyle=grad(c,30,140,a,b);c.fillRect(0,0,240,150);for(let i=0;i<46;i++){const x=34+q()*172,y=46+q()*84;c.save();c.translate(x,y);c.rotate((x-120)/90+(q()-.5)*.9);c.fillStyle=i%3?'rgba(70,150,115,.13)':'rgba(225,245,200,.2)';c.beginPath();c.ellipse(0,0,4.2,8.5,0,0,7);c.fill();c.restore()}}));
 /* 三隻鹿都在溪的左邊：公鹿一開始就在，偶爾低頭、走幾步；母鹿帶著小鹿從左邊走進來 */
 const herd=[{s:.47,dir:1,go:[[8,0,-70],[30,.17,0],[54,.17,0],[72,.28,0]],look:[[0,.86],[29,.86,4],[33,0],[47,0,3],[50,1],[55,.86],[73,.86,4],[77,.02],[96,.02,3],[99,.95]]},
  {s:.32,dir:1,go:[[13,0,-70],[36,.12,0],[60,.12,0],[80,.22,0]],look:[[0,.88],[36,.88,2],[38,1],[47,1,3],[50,0],[57,0,2.500],[59.500,.88],[81,.88,3],[84,0],[106,0,3],[109,1]]},
  {s:.54,dir:-1,buck:1,go:[[0,.52,0],[34,.52,0],[45,.46,0],[84,.46,0],[94,.41,0]],look:[[0,.9],[16,.9,4],[20,.04],[29,.04,3],[32,.95],[46,.95,4],[50,.04],[62,.04,3],[65,1],[72,1,3],[75,.05],[80,.05,3],[83,.9],[95,.9,3],[98,1]]}];
 const gap=(x,d)=>{let best=x,low=1e9;for(let o=-70;o<=70;o+=5){const a=x+o-(d.dir>0?60:85)*d.s,b=x+o+(d.dir>0?85:60)*d.s,q=near.reduce((n,[p,e])=>n+max(0,min(b,e)-max(a,p)),0)+abs(o)*.06;if(q<low){low=q;best=x+o}}return best};
 for(const d of herd){const seen={};let far=d.dir>0?-1e9:1e9;d.go=d.go.map(([a,f,o])=>{if(o)return[a,f,o];const x=seen[f]??=d.dir>0?max(far,gap(f*W,d)):min(far,gap(f*W,d));far=x;return[a,0,x]})}
 /* 窄螢幕上公鹿不要和母鹿疊在一起 */
 const keep=herd[0].go.at(-1)[2]+105;for(const q of herd[2].go)q[2]=max(q[2],keep);
 const off=(x,y,m)=>abs(x-mid(y))>half(y)*m+30;
 const shrubs=[...Array(small?10:26)].map(()=>{const y=628+r()**1.6*110;return{x:r()*W,y,s:(60+(y-610)*.75)*(.8+r()*.4),im:puff[floor(r()*3)]}}).filter(b=>off(b.x,b.y,1.4)&&off(b.x-b.s*.9,b.y,1)&&off(b.x+b.s*.9,b.y,1)).sort((a,b)=>a.y-b.y);
 const grow=[],m=small?16:44;for(let i=0;i<m;i++){const y=lerp(860,1015,r()**.7),x=r()*W,z=.45+(y-860)/155*.75;if(off(x,min(y,H),1.02))grow.push({f:clover,x,y,h:(46+r()*70)*z,r:(30+r()*16)*z,l:(r()-.5)*.35,k:floor(r()*3),t0:2+(i*17%m)/m*92})}
 const caps=[['#f3b9c9','#df8fa8'],['#f8dfe4','#ecb6c5'],['#c9d3f3','#9fb0e2']];
 (small?[[.1,985,120],[.22,1000,76],[.9,975,100]]:[[.07,962,128],[.115,985,84],[.045,992,64],[.245,905,62],[.27,915,42],[.9,975,136],[.945,990,88],[.862,994,66],[.83,905,46]]).forEach(([x,y,s],i,a)=>grow.push({f:shroom,x:x*W,y,s:s*.7,l:(r()-.5)*.22,c:caps[i%3],t0:5+(i*4%a.length)*(74/a.length)}));
 /* 酢漿草不擋在蘑菇前面 */
 const sh=grow.filter(p=>p.f===shroom);for(let i=grow.length;i--;){const p=grow[i];if(p.f===clover&&sh.some(q=>p.y>=q.y&&abs(p.x-q.x)<q.s*.6+p.r*1.6&&p.y-p.h<q.y+10))grow.splice(i,1)}
 grow.sort((a,b)=>a.y-b.y);
 const motes=[...Array(60)].map((_,i)=>({x:r(),y:.25+r()*.65,k:r()*99,s:1.6+r()*2.8,big:i%3===0,t0:60+r()*45}));
 const fall=[...Array(15)].map((_,i)=>({t0:4+i*7.6+r()*3,x:.12+r()*.76,y0:120+r()*120,y1:700+r()*240,k:i*7+3,s:.7+r()*.6}));
 const boats=[8,30,52,74,96].map((a,i)=>({a,u:rough(i,3)*.55,k:i})),xy=(u,p)=>{const y=Y0+p*(H-Y0);return[mid(y)+u*half(y),y]};
 return(c,t)=>{
  const day=sm(0,80,t),late=sm(70,120,t);c.fillStyle=grad(c,0,800,mix('#bcd9d8','#abdec6',day),mix('#e6f2ee','#f3fbe3',day),mix('#b3d5c5','#a9daae',day));c.fillRect(0,0,W,H);glow(c,W*.5,430,460,'#fffff0',.6+.4*day);
  c.drawImage(trunks[0],0,0,W,H);
  herd.forEach((d,i)=>{const[x,v]=walk(d.go,t,W);deer(c,x,Y0-5,d.s,d.dir,(d.dir>0?x:W-x)/(84*d.s)+i*.37,min(1,v/(26*d.s/.62)),headAt(d.look,t),d.buck)});
  c.drawImage(trunks[1],0,0,W,H);
  c.fillStyle=grad(c,Y0-20,H,mix('#cdebe6','#d8f3ea',day),'#8bcfcd','#5fb0ba');c.fillRect(0,Y0+1,W,H);c.fillStyle=mix('#c0e2c2','#c6eab0',day);c.fillRect(0,Y0-7,W,9);c.fillStyle=grad(c,Y0-20,H,mix('#cdebe6','#d8f3ea',day),'#8bcfcd','#5fb0ba');c.fillRect(mid(Y0)-half(Y0)-1,Y0-9,half(Y0)*2+2,12);
  c.lineCap='round';for(const f of flow){const q=(f.p+t*f.v)%1.05,p=q**1.7,p2=min(1.05,(q+f.l)**1.7),a=xy(f.u,p),b=xy(f.u+.03*N(f.k,1),(p+p2)/2),e=xy(f.u,p2);c.globalAlpha=.6*sm(0,.12,q)*(.55+.45*N(t*.5+f.k,2));c.strokeStyle=f.k%3<1?'#4a9cab':'#ffffff';c.lineWidth=.8+p*5;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...b,...e);c.stroke()}c.globalAlpha=1;
  for(const b of boats){const q=(t-b.a)/36;if(q<0||q>1)continue;const p=(.12+q*.95)**1.7,[x,y]=xy(b.u+N(t*.25,b.k)*.12,p);c.globalAlpha=sm(0,.08,q);c.fillStyle='#2e7f8c44';c.beginPath();c.ellipse(x,y+3+p*5,8+p*26,2+p*6,0,0,7);c.fill();c.save();c.translate(x,y);c.scale(1,.55);put(c,LEAF[2],0,0,1+N(t*.2,b.k+9)*1.4,7+p*30,16+p*62);c.restore()}c.globalAlpha=1;
  banks.forEach(p=>{c.save();c.beginPath();c.rect(0,Y0+6,W,H);c.clip();c.strokeStyle='#3b8f8a44';c.lineWidth=9;c.stroke(p);c.restore();c.fillStyle=grad(c,Y0-20,H,mix('#c0e2c2','#c6eab0',day),mix('#93c9a3','#9ad69a',day),mix('#6fb592','#76c290',day));c.fill(p)});
  /* 溪的盡頭融進遠方的光 */
  c.save();c.translate(mid(Y0),Y0-8);c.scale(1,.42);glow(c,0,0,half(Y0)*2.6,mix('#e6f3f0','#f6fbe6',day),.95);c.restore();
  for(const p of shrubs){const w=p.s*1.7,h=p.s*1.06;c.fillStyle='#3f8f7020';c.beginPath();c.ellipse(p.x,p.y,w*.42,h*.08,0,0,7);c.fill();c.drawImage(p.im,p.x-w/2,p.y-h*.9,w,h)}
  for(const k of rocks){const[x,y]=xy(k.u,k.p**1.1),s=(14+k.p*74)*k.w;c.fillStyle='#2f7f8a33';c.beginPath();c.ellipse(x,y+s*.2,s*1.15,s*.3,0,0,7);c.fill();c.fillStyle=grad(c,y-s*.6,y+s*.3,'#d3dfdc','#9ab5b3');c.beginPath();c.moveTo(x-s,y+s*.16);c.bezierCurveTo(x-s*1.02,y-s*.5,x-s*.3,y-s*.72,x+s*.15,y-s*.58);c.bezierCurveTo(x+s*.8,y-s*.5,x+s*1.05,y-s*.05,x+s,y+s*.16);c.quadraticCurveTo(x,y+s*.42,x-s,y+s*.16);c.fill()}
  shafts.forEach((s,i)=>{const a=(.03+.24*sm(8+i*9,45+i*9,t))*(.7+.3*N(t*.16+s.k,6)),x=s.x*W,w=s.w*W,g=c.createLinearGradient(0,60,0,880);g.addColorStop(0,`rgba(255,255,226,${a*1.5})`);g.addColorStop(1,'rgba(255,255,226,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w*3+(i-1)*W*.09,880);c.lineTo(x-w*.6+(i-1)*W*.09,880);c.fill()});
  for(const p of grow)p.f(c,p,t);
  for(const p of crown){c.save();c.translate(p.x+wind(p.x,t)*7,p.y);c.rotate(p.a+wind(p.x+p.y,t)*.06);c.drawImage(p.im,-p.s/2,-p.s/2,p.s,p.s);c.restore()}
  for(const f of fall){const u=(t-f.t0)/17;if(u<0||u>1)continue;c.globalAlpha=sm(0,.08,u)*sm(1,.88,u);put(c,LEAF[2],f.x*W+N(t*.45,f.k)*70+u*40,lerp(f.y0,f.y1,u),N(t*.4,f.k+1)*2.2,17*f.s,40*f.s)}c.globalAlpha=1;
  for(const m of motes){const x=(m.x+N(t*.09,m.k)*.05)*W,y=(m.y+N(t*.08,m.k+1)*.06)*H,a=max(0,.35+.6*N(t*.4,m.k+2));if(m.big){const b=a*sm(m.t0,m.t0+8,t);if(b>.02)glow(c,x,y,26,'#fff9c4',b)}c.globalAlpha=a*sm(0,25,t);c.fillStyle='#fffde0';c.beginPath();c.arc(x,y,m.s,0,7);c.fill();c.globalAlpha=1}
  if(late>0){c.fillStyle=grad(c,0,900,`rgba(255,246,190,${.2*late})`,'rgba(255,250,215,0)');c.fillRect(0,0,W,900)}
  if(day<1){c.fillStyle=grad(c,200,960,'rgba(240,248,247,0)',`rgba(240,248,247,${.78*(1-day)})`,'rgba(240,248,247,0)');c.fillRect(0,200,W,760)}
 };
}

/* ---------- 三：海邊暮色（主角：日落、小船、海鷗、遠山、城市燈光、星空） ---------- */
function sea(W){
 const r=rng(5),small=W<800,HZ=590,sx=W*(small?.6:.64);
 const sky=[[0,'#74badb','#b4dfeb','#eef6f0'],[40,'#7aaad6','#bccdea','#f5e0e8'],[78,'#5d73b4','#a797cf','#f1bfd0'],[120,'#22386c','#4c5a98','#a59bc8']];
 const wat=[[0,'#bfe7e6','#5cb3c2','#3a8ea6'],[40,'#dcdff0','#7fa9cf','#4686ae'],[78,'#e0b4d0','#7d80bd','#405f9a'],[120,'#8d8cc0','#40528e','#1f3363']];
 /* 雲是細長的薄雲，和草地的蓬鬆白雲不同 */
 const veil=spr(900,120,c=>{const q=rng(6);for(let i=0;i<26;i++){const x=140+q()*620,y=24+q()*72,w=90+q()*190,h=5+q()*10,k=min(1,min(x-w*.7,900-x-w*.7)/60);if(k<=0)continue;c.save();c.translate(x,y);c.scale(w*.7,h);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}});
 const tint=col=>spr(900,120,c=>{c.drawImage(veil,0,0);c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,900,120)}),sets=['#ffffff','#ffdbe7','#a9a6d8'].map(tint),clouds=[[.05,120,1,4.2,.9],[.4,235,.8,3,.8],[.62,70,.9,3.6,.75],[.86,330,.75,2.2,.85],[.2,420,.7,1.7,.8],[.6,470,.85,1.4,.8]].map(([x,y,s,v,a])=>({x,y,s,v,a}));
 const gl=[...Array(small?170:380)].map(()=>{const p=r()**1.8,y=HZ+4+p*330,near=r()<.5;return{x:near?sx+(r()+r()-1)*W*(.07+.16*p):r()*W,y,w:8+p*52*(.4+r()),h:.9+p*3.4,k:r()*999,v:.35+r()*.5,near}});
 const bands=[...Array(26)].map(()=>{const p=r()**1.5;return{x:r()*W,y:HZ+10+p*330,w:120+p*420,h:2+p*11,v:(r()-.5)*7}});
 const stars=[...Array(small?70:150)].map(()=>({x:r()*W,y:r()**1.3*440,s:.9+r()*1.9,t0:70+r()*46,k:r()*99}));
 const shore=x=>918-34*(x/W-.35)**2*4+10*sin(x*.0052+1);
 const pebbles=[...Array(small?14:34)].map(()=>{const x=r()*W;return{x,y:lerp(shore(x)+34,H-6,r()),s:3+r()*8,c:['#d9d3dd','#c4c9d8','#f3eef0','#cdbfcf'][floor(r()*4)]}}).sort((a,b)=>a.y-b.y);
 /* 海平面上的遠山，山腳是城市 */
 const hill=(seed,h,f,env)=>{const p=new Path2D();p.moveTo(-20,HZ+3);for(let x=-20;x<=W+20;x+=7){const v=N(x*f,seed)*.6+N(x*f*2.4,seed+1)*.27+N(x*f*6,seed+2)*.09;p.lineTo(x,HZ+3-h*env(x/W)*(.62+v*.6))}p.lineTo(W+20,HZ+3);p.closePath();return p};
 const hillsS=[hill(71,125,.0052,u=>max(0,1-abs(u-.2)/.46)**.8+max(0,(u-.72)/.28)**.8*.75),hill(83,74,.0075,u=>max(0,1-abs(u-.12)/.42)**.7+max(0,(u-.8)/.2)**.7*.8)];
 const blocks=[...Array(small?18:46)].map((_,i,a)=>{const u=i/(a.length-1),x=W*(.05+u*.36+(r()-.5)*.008),k=Math.exp(-((u-.52)**2)/.03);return{x,w:5+r()*8,h:5+r()*9+k*(12+r()*24)}});
 const lit=[];for(const b of blocks)for(let y=HZ-3;y>HZ-b.h+2;y-=5)if(r()<.62)lit.push({x:b.x+b.w*(.25+r()*.5),y,s:.55+r()*.5});
 for(let i=0;i<(small?34:95);i++){const L=r()<.7,u=L?r()*.5:.79+r()*.21;lit.push({x:u*W,y:HZ-1-r()**2.4*(L?34:24),s:.7+r()*.8})}
 lit.forEach((q,i)=>{q.t0=44+r()**.8*62;q.k=i;q.c=floor(r()*3);q.v=.5+r()});
 const lamp=['#fff0bd','#ffffff','#ffdfe8'].map(col=>spr(48,48,c=>{glow(c,24,24,24,col,.9);c.fillStyle='#fffdf2';c.beginPath();c.arc(24,24,3.4,0,7);c.fill()}));
 return(c,t)=>{
  const s=pal(sky,t),w=pal(wat,t),dusk=sm(25,72,t),night=sm(72,120,t),sy=lerp(265,HZ+75,min(1,t/84));
  c.fillStyle=grad(c,0,HZ,...s);c.fillRect(0,0,W,HZ+2);
  for(const q of stars){const a=sm(q.t0,q.t0+9,t);if(a<=0)continue;c.globalAlpha=a*(.72+.28*N(t*.9,q.k));c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,q.s,0,7);c.fill()}c.globalAlpha=1;
  const ma=sm(64,98,t);if(ma>0){const mx=W*(small?.16:.16),my=165;glow(c,mx,my,170,'#e8ecff',.4*ma);c.globalAlpha=ma;c.fillStyle='#fbfbf0';c.beginPath();c.arc(mx,my,34,.7-PI/2,.7+PI/2);c.ellipse(mx,my,19,34,.7,PI/2,-PI/2,true);c.fill();c.globalAlpha=1}
  glow(c,sx,min(sy,HZ+20),lerp(380,560,dusk),mix('#fffbe8','#ffd3df',dusk),.8*(1-night*.75));
  c.fillStyle=mix('#fffef4','#fff0ee',dusk);if(sy<HZ+60){c.beginPath();c.arc(sx,sy,46,0,7);c.fill()}
  for(const k of clouds){const ww=900*k.s*(small?.8:1.25),x=((k.x*(W+ww)+t*k.v)%(W+ww))-ww;[1-dusk,dusk*(1-night*.85),night*.8].forEach((b,j)=>{if(b>.01){c.globalAlpha=b*k.a;c.drawImage(sets[j],x,k.y,ww,130*k.s)}})}c.globalAlpha=1;
  birds(c,W,t,{at:14,dur:32,y0:400,y1:270,dir:-1,n:4,s:17,col:mix('#f7fbfb','#7a86a8',.55)});birds(c,W,t,{at:56,dur:32,y0:300,y1:430,dir:1,n:6,s:17.6,col:'#5c6796'});
  hillsS.forEach((p,i)=>{const d=max(dusk*.62,night);c.fillStyle=grad(c,HZ-120,HZ+3,mix(['#9cc3d6','#7fb0c4'][i],['#46558f','#35437b'][i],d),mix(['#bcd9e2','#9cc4d1'][i],['#6a72a8','#4a578f'][i],d));c.fill(p)});
  c.fillStyle=mix('#86b2c4','#2f3c72',max(dusk*.65,night));for(const b of blocks)c.fillRect(b.x,HZ+2-b.h,b.w,b.h);
  c.fillStyle=grad(c,HZ,960,...w);c.fillRect(0,HZ,W,H-HZ);
  c.fillStyle=w[1];for(const b of bands){const x=((b.x+t*b.v+b.w)%(W+2*b.w)+W+2*b.w)%(W+2*b.w)-b.w;c.globalAlpha=.3;c.beginPath();c.ellipse(x,b.y,b.w,b.h,0,0,7);c.fill()}
  c.fillStyle=mix('#ffffff','#ffe6ee',dusk);for(const g of gl){const a=max(0,N(t*g.v,g.k)*.9+(g.near?.35:-.12))*(g.near?1-night*.6:.75);if(a<.03)continue;c.globalAlpha=min(.95,a);const k=g.w*(.5+a*.6);c.beginPath();c.ellipse(g.x+N(t*.12,g.k+1)*16,g.y,k,g.h,0,0,7);c.fill()}c.globalAlpha=1;
  /* 小船：兩分鐘慢慢從左邊航行到右邊 */
  {const x=W*lerp(.12,small?.8:.56,t/LEN>1?1+(t-LEN)/900:t/LEN),y=652,l=wind(x,t*.5)*.025;c.save();c.translate(x,y);c.rotate(l);c.fillStyle='#ffffff30';c.beginPath();c.ellipse(-8,26,58,5,0,0,7);c.fill();c.fillStyle=mix('#5b7f93','#33406f',max(dusk*.6,night));c.beginPath();c.moveTo(-46,6);c.quadraticCurveTo(0,14,50,4);c.quadraticCurveTo(38,26,18,27);c.lineTo(-30,27);c.quadraticCurveTo(-42,22,-46,6);c.fill();c.fillRect(-1.5,-92,3,100);c.fillStyle=mix('#ffffff','#d9d3ee',night);c.beginPath();c.moveTo(5,-90);c.quadraticCurveTo(42,-38,47,-2);c.lineTo(5,2);c.fill();c.fillStyle=mix('#e3f1f3','#b9b4dc',night);c.beginPath();c.moveTo(-5,-78);c.quadraticCurveTo(-30,-32,-38,0);c.lineTo(-5,2);c.fill();c.restore()}
  /* 城市燈光一盞一盞亮起，倒映在水面上 */
  for(const q of lit){const a=sm(q.t0,q.t0+3.5,t)*(.86+.14*N(t*q.v,q.k));if(a<=.01)continue;const z=15*q.s;c.globalAlpha=a;c.drawImage(lamp[q.c],q.x-z/2,q.y-z/2,z,z);if(q.k%2){c.fillStyle=['#ffeeb5','#ffffff','#ffd5e2'][q.c];const l=(18+q.k%7*7)*q.s;for(let i=0;i<4;i++){c.globalAlpha=a*(.34-.07*i)*(.75+.25*N(t*.8+i*3,q.k));c.beginPath();c.ellipse(q.x+N(t*.6+i,q.k)*2.5,HZ+6+l*(i+.4)*.55,2.4+i*1.3,1.2,0,0,7);c.fill()}}}c.globalAlpha=1;
  /* 小魚群：偶爾在帆船前方、靠近岸邊的水面輕輕躍起；次數少、間隔不相等 */
  for(const[t0,fx,fy,d,n]of[[27.5,.5,815,-1,4],[47,.3,795,1,6],[60,.9,770,-1,5],[77.5,.36,820,1,5],[99,.9,790,-1,6]])for(let i=0;i<n;i++){
   const a=t0+i*.42+rough(i,t0)*.16,u=(t-a)/1.7,y0=fy+rough(i,t0+3)*24,z=lerp(.62,.96,sm(740,835,y0))*(1+.12*rough(i,t0+1)),R=118*z,x0=fx*W+d*i*46+rough(i,t0+2)*16;if(u<0||u>2.4)continue;
   /* 入水、出水的小漣漪 */
   for(const[s,X]of[[u,x0],[u-.94,x0+d*R]])if(s>0&&s<1.3){c.globalAlpha=.55*sm(1.3,.1,s);c.strokeStyle='#ffffff';c.lineWidth=1.8;c.beginPath();c.ellipse(X,y0,(6+26*s)*z,(1.6+5.5*s)*z,0,0,7);c.stroke()}
   if(u<1){const X=x0+d*R*u,Y=y0-4*40*z*u*(1-u),an=Math.atan2(-4*40*z*(1-2*u),d*R),l=15*z;c.save();c.beginPath();c.rect(X-60,0,120,y0+1);c.clip();c.globalAlpha=1;c.translate(X,Y);c.rotate(an);if(d<0)c.scale(1,-1);
    c.fillStyle=grad(c,-5*z,5*z,mix('#5e8fa8','#46538f',max(dusk*.6,night)),mix('#ffffff','#dfe2f8',max(dusk*.5,night)));c.beginPath();c.moveTo(l,0);c.bezierCurveTo(l*.55,-6.4*z,-l*.35,-5.4*z,-l*.8,-.8*z);c.lineTo(-l*1.32,-5*z);c.quadraticCurveTo(-l*1.12,0,-l*1.32,5*z);c.lineTo(-l*.8,.8*z);c.bezierCurveTo(-l*.35,5.4*z,l*.55,6*z,l,0);c.fill();c.fillStyle='#2c3f5c';c.beginPath();c.arc(l*.62,-1.2*z,1.1*z,0,7);c.fill();c.restore()}
   c.globalAlpha=1}
  /* 流星：間隔刻意不相等，位置、方向、長短都不同 */
  for(const[a,x,y,d,z]of[[80,.3,70,1,.8],[91,.82,85,-1,1.15],[96.5,.47,120,1,.7],[108,.62,60,1,1.25],[114.5,.9,190,-1,.85]]){const u=(t-a)/2.6;if(u<0||u>1)continue;const e=sm(-.25,1,u),X=x*W+d*e*300*z,Y=y+e*125*z,l=150*z*sin(u*PI),g=c.createLinearGradient(X,Y,X-d*l,Y-l*.42),b=sin(u*PI)**.7;g.addColorStop(0,`rgba(255,255,255,${.95*b})`);g.addColorStop(1,'rgba(255,255,255,0)');c.lineCap='round';c.strokeStyle=g;c.lineWidth=3*z+.6;c.beginPath();c.moveTo(X,Y);c.lineTo(X-d*l,Y-l*.42);c.stroke();glow(c,X,Y,15*z,'#ffffff',.8*b)}
  /* 沙灘：水邊只有不規則的微動，沒有一來一回的浪 */
  const edge=(o,m)=>{c.beginPath();c.moveTo(-20,H+20);for(let x=-20;x<=W+20;x+=16)c.lineTo(x,shore(x)+o+N(x*.006+t*.09,m)*9);c.lineTo(W+20,H+20);c.fill()};
  c.fillStyle='#ffffff40';edge(-16,20);c.fillStyle=mix('#ffffff','#cfcbe8',night);edge(-3,21);c.fillStyle=mix('#d8dfe0','#6f72a6',max(dusk*.6,night));edge(6,21);
  c.fillStyle=grad(c,890,H,mix(mix('#f1efe6','#e2d6e4',dusk),'#8583b4',night),mix(mix('#e3e1da','#c9bfd8',dusk),'#5d5d95',night));edge(24,22);
  for(const p of pebbles){c.globalAlpha=.9-.45*night;c.fillStyle='#4d4a7022';c.beginPath();c.ellipse(p.x+2,p.y+p.s*.4,p.s*1.2,p.s*.5,0,0,7);c.fill();c.fillStyle=p.c;c.beginPath();c.ellipse(p.x,p.y,p.s*1.15,p.s*.7,.2,0,7);c.fill()}c.globalAlpha=1;
 };
}

/* ---------- 四：遠山星空（和官網首頁的波浪同一組顏色與線條） ---------- */
/* 黃道十二星座：[赤經(時), 赤緯(度), 星等]…，連線。2026-12-24 查核：星星位置取自依巴谷星表（d3-celestial），連線照國際天文聯合會 IAU 版（Stellarium modern_iau），由程式產生，不要手改；唯一例外：射手座多一條 σ–ξ² 的線，把左上角那塊接到茶壺（Stellarium modern 版畫法，Tina 2026-12-25 決定）。名稱在 rest.html 的 #signs，順序相同 */
const SIGNS=[
[[[10.14,11.97,1.36],[10.122,16.76,3.48],[10.333,19.84,2.01],[10.278,23.42,3.43],[9.879,26.01,3.88],[9.764,23.77,2.97],[11.235,20.52,2.56],[11.818,14.57,2.14],[11.237,15.43,3.33],[9.411,26.18,4.47],[9.529,22.97,4.32],[11.399,10.53,4],[11.352,6.03,4.05]],'0-1-2-3-4-5 2-6-7-8-6 8-1 4-9-10-5-1 8-11-12'],
[[[12.332,-0.67,3.89],[12.087,8.73,4.12],[11.764,6.53,4.04],[11.845,1.76,3.59],[12.694,-1.45,2.74],[12.927,3.4,3.39],[13.036,10.96,2.85],[13.166,-5.54,4.38],[13.42,-11.16,0.98],[13.578,-0.6,3.38],[14.027,1.54,4.23],[14.771,1.89,3.73],[14.267,-6.0,4.07],[14.718,-5.66,3.87]],'0-1-2-3-0-4-5-6 4-7-8 4-9-10-11 9-12-13'],
[[[14.848,-16.04,2.75],[15.283,-9.38,2.61],[15.068,-25.28,3.25],[15.592,-14.79,3.91],[15.617,-28.14,3.6],[15.644,-29.78,3.66]],'0-1 0-2 1-3-0 3-4-5'],
[[[16.091,-19.81,2.56],[16.006,-22.62,2.29],[15.981,-26.11,2.89],[16.353,-25.59,2.9],[16.49,-26.43,1.06],[16.598,-28.22,2.82],[16.836,-34.29,2.29],[16.865,-38.05,3],[16.91,-42.36,3.62],[17.203,-43.24,3.32],[17.622,-43.0,1.86],[17.793,-40.13,2.99],[17.708,-39.03,2.39],[17.513,-37.3,2.7],[17.56,-37.1,1.62],[17.831,-37.04,3.19],[16.2,-19.46,4],[15.948,-29.21,3.87]],'0-1-2 1-3-4-5-6-7-8-9-10-11-12-13-14-15 0-16 2-17'],
[[[18.403,-34.38,1.79],[18.097,-30.42,2.98],[18.35,-29.83,2.72],[18.466,-25.42,2.82],[18.761,-26.99,3.17],[18.921,-26.3,2.05],[19.116,-27.67,3.32],[19.044,-29.88,2.6],[18.294,-36.76,3.1],[18.229,-21.06,3.84],[19.361,-17.85,3.92],[19.163,-21.02,2.88],[19.078,-21.74,3.76],[18.962,-21.11,3.52]],'0-1-2-0 2-3-4-2 4-5-6-7-4 7-0-8 3-9 10-11-12-13-11 5-13'],
[[[20.301,-12.54,3.58],[20.35,-14.78,3.05],[20.768,-25.27,4.13],[20.864,-26.92,4.12],[21.444,-22.41,3.77],[21.618,-19.47,4.51],[21.784,-16.13,2.85],[21.668,-16.66,3.69],[21.099,-17.23,4.08]],'0-1-2-3-4-5-6-7-8-0'],
[[[20.795,-9.5,3.78],[21.526,-5.57,2.9],[22.096,-0.32,2.95],[22.361,-1.39,3.86],[22.481,-0.02,3.65],[22.589,-0.12,4.04],[22.421,1.38,4.8],[22.107,-13.87,4.29],[22.281,-7.78,4.17],[22.877,-7.58,3.73],[23.239,-6.05,4.22],[23.298,-9.18,4.41],[23.383,-20.1,3.96],[23.157,-21.17,3.68],[22.911,-15.82,3.27],[22.827,-13.59,4.05]],'0-1-2-3-4-5 4-6-2 7-1 2-8-9-10-11-12 11-13 11-14-15-9'],
[[[25.229,24.58,4.67],[25.324,27.26,4.74],[25.194,30.09,4.51],[25.525,15.35,3.62],[25.757,9.16,4.26],[26.034,2.76,3.82],[25.691,5.49,4.45],[25.049,7.89,4.27],[24.811,7.59,4.44],[23.989,6.86,4.03],[23.666,5.63,4.13],[23.466,6.38,4.27],[23.286,3.28,3.7],[23.449,1.26,4.95],[23.701,1.78,4.49]],'0-1-2-0-3-4-5-6-7-8-9-10-11-12-13-14-10'],
[[[1.892,19.29,3.88],[1.911,20.81,2.64],[2.12,23.46,2.01],[2.833,27.26,3.61]],'0-1-2-3'],
[[[5.627,21.14,2.97],[4.599,16.51,0.87],[4.478,15.87,3.4],[4.33,15.63,3.65],[4.382,17.54,3.77],[4.477,19.18,3.53],[5.438,28.61,1.65],[3.453,9.73,3.73],[4.053,5.99,3.91],[3.414,9.03,3.61],[3.615,0.4,4.29],[4.011,12.49,3.41]],'0-1-2-3-4-5-6 7-8 9-10 3-11-7'],
[[[6.755,12.9,3.35],[7.302,16.54,3.58],[7.335,21.98,3.5],[7.068,20.57,4.01],[6.629,16.4,1.93],[7.599,26.9,4.06],[7.741,24.4,3.57],[7.755,28.03,1.16],[7.429,27.8,3.78],[7.186,30.25,4.41],[7.577,31.89,1.58],[6.88,33.96,3.6],[6.732,25.13,3.06],[6.483,20.21,4.13],[6.383,22.51,2.87],[6.248,22.51,3.31],[6.069,23.26,4.16]],'0-1-2-3-4 2-5-6 5-7 5-8-9-10 9-11 9-12-13 12-14-15-16'],
[[[8.975,11.86,4.26],[8.745,18.15,3.94],[8.275,9.19,3.53],[8.721,21.47,4.66],[8.778,28.76,4.03]],'0-1-2 1-3-4']];
const sign=(k,cx,cy,bw,bh)=>{const[S,l]=SIGNS[k],D=S.reduce((a,s)=>a+s[1],0)/S.length*PI/180,p=S.map(([h,d])=>[-h*15*cos(D),-d]),X=p.map(q=>q[0]),Y=p.map(q=>q[1]),x0=min(...X),x1=max(...X),y0=min(...Y),y1=max(...Y),z=min(bw/(x1-x0),bh/(y1-y0));
 return{pts:p.map(([x,y],i)=>({x:cx+(x-(x0+x1)/2)*z,y:cy+(y-(y0+y1)/2)*z,m:S[i][2]})),base:cy+(y1-y0)/2*z,cx,lines:l.split(' ').flatMap(s=>{const a=s.split('-').map(Number);return a.slice(1).map((b,i)=>[a[i],b])})}};
/* 星光：每顆快慢不同、不規則地閃 */
const twinkle=(t,k,v)=>.62+.38*N(t*v,k)+.35*max(0,N(t*v*1.9,k+7)-.35);
const star=(c,x,y,s,a)=>{if(a<=.01)return;glow(c,x,y,s*5.5,'#dff6ff',min(1,a*.6));c.globalAlpha=min(1,a);c.fillStyle='#fff';c.beginPath();c.arc(x,y,s,0,7);c.fill();if(s>2.6){const l=s*(2.2+3.4*a);c.globalAlpha=min(1,a*.75);c.beginPath();for(const[u,v]of[[l,0],[0,l]]){c.moveTo(x-u,y-v);c.quadraticCurveTo(x,y,x+v*.13,y+u*.13);c.quadraticCurveTo(x,y,x+u,y+v);c.quadraticCurveTo(x,y,x-v*.13,y-u*.13);c.quadraticCurveTo(x,y,x-u,y-v)}c.fill()}c.globalAlpha=1};
/* set：0、1、2 → 遠山星空一、二、三，每支四個星座。parts=3 → 合輯：十二個星座連著出現，最後才天亮 */
const GAP=98;
function ranges(W,set,parts=1){
 const S=GAP*(parts-1)+120;
 const r=rng(404+set*31),n=7,small=W<800,names=document.getElementById('signs').textContent.split('、'),font=getComputedStyle(document.documentElement).getPropertyValue('--serif');document.fonts?.load(`500 24px ${font}`,names.join('')).catch(()=>{});
 const L=[...Array(n)].map((_,i)=>{const u=i/(n-1);return{u,y:lerp(500,935,u**1.12),a:lerp(36,56,u),f:lerp(.0052,.0026,u),q:r()*9,q2:r()*9,v:lerp(3,13,u),night:mix('#23798a','#05262f',u),dawn:mix('#cdebec','#0f5f6c',u**.85)}});
 const veils=[...Array(9)].map((_,i)=>({i:i%(n-1),x:r(),w:520+r()*520,h:34+r()*34,v:(12+r()*13)*(i%2?1:-1),a:.2+r()*.2,k:i*9}));
 const field=[...Array(small?70:170)].map(()=>({x:r()*W,y:r()**1.15*500,s:.8+r()**2*1.9,k:r()*999,v:.8+r()*1.5,t0:r()*7-2}));
 const puff=spr(512,128,c=>{c.scale(256,64);c.translate(1,1);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(240,250,250,.9)');g.addColorStop(.5,'rgba(240,250,250,.38)');g.addColorStop(1,'rgba(240,250,250,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2)});
 /* 一次播放出現四個星座；間隔刻意不相等，不形成固定節拍。第一個等開頭文字完全消失後才出現（Tina 2026-12-25） */
 const show=[...Array(parts).keys()].flatMap(z=>(z?[[2.5,24,.17,235],[24,28,.7,225],[49.5,24,.4,220],[71,28,.76,235]]:[[16.8,23.2,.17,235],[37.6,21,.7,225],[56,23.6,.4,220],[77,25,.76,235]]).map(([at,dur,x,y],i)=>{const k=(set+z)*4+i;return{at:at+z*GAP,dur,name:names[k],...sign(k,W*(small?.5:x),small?250:y,small?W*.7:430,small?260:275)}}));
 return(c,t)=>{
  const T=t>S-52?t-S+120:min(t,68),day=sm(66,119,T),warm=sm(78,120,T),dark=1-sm(88,113,T);
  c.fillStyle=grad(c,0,720,...pal([[0,'#042731','#083f4c','#12687a'],[68,'#073442','#0f5767','#2f8593'],[94,'#1f7183','#4fa3b0','#a6d6d6'],[120,'#5fb0bf','#a9dce0','#f4faee']],T));c.fillRect(0,0,W,H);
  for(const s of field)star(c,s.x,s.y,s.s,dark*sm(s.t0,s.t0+2.5,t)*twinkle(t,s.k,s.v)*.85);
  for(const g of show){const q=t-g.at,out=dark*sm(g.dur,g.dur-5,q);if(q<0||out<=0)continue;
   c.lineCap='round';g.lines.forEach(([a,b],i)=>{const d=6/g.lines.length,u=sm(3+i*d,3+i*d+1.6,q);if(u<=0)return;const A=g.pts[a],B=g.pts[b];c.globalAlpha=.42*out;c.strokeStyle='#bfeaf0';c.lineWidth=1.5;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(lerp(A.x,B.x,u),lerp(A.y,B.y,u));c.stroke()});c.globalAlpha=1;
   g.pts.forEach((p,i)=>{const d=4/g.pts.length;star(c,p.x,p.y,max(2.7,6.4-p.m*.95),out*sm(i*d,i*d+1.3,q)*(.35+.75*twinkle(t,i*13+g.at,1.3+i%3*.4)))});
   c.globalAlpha=.8*out*sm(8,11,q);c.fillStyle='#e6f7f8';c.font=`500 ${small?26:24}px ${font}`;c.textAlign='center';c.fillText([...g.name].join('\u2009'),g.cx,min(g.base+52,450));c.globalAlpha=1}
  if(warm>0)glow(c,W*lerp(.3,.42,day),lerp(620,430,warm),620,'#fdfdea',.85*warm);
  L.forEach((l,i)=>{const X=t*l.v,Y=x=>l.y+l.a*(sin((x+X)*l.f+l.q)*.62+sin((x+X*1.3)*l.f*2.1+l.q2)*.38);
   const p=new Path2D(),e=new Path2D();p.moveTo(-20,H+20);for(let x=-20;x<=W+20;x+=14){const y=Y(x);p.lineTo(x,y);x===-20?e.moveTo(x,y):e.lineTo(x,y)}p.lineTo(W+20,H+20);p.closePath();
   const col=mix(l.night,l.dawn,day);c.fillStyle=grad(c,l.y-l.a,l.y+230,col,mix(col,'#c9ebea',(.1+.34*day)*(1-l.u*.75)));c.fill(p);
   /* 光沿著稜線走過，一開始就有，每一層時間不同 */
   for(let z=0;z<parts;z++)for(const a0 of[i*7.3-3,50+i*8.7]){const at=a0+z*GAP;const g0=(t-at)/31;if(g0<=0||g0>=1)continue;const m=lerp(-.25,1.25,g0)*W,g=c.createLinearGradient(m-W*.24,0,m+W*.24,0),a=.85*sm(0,.12,g0)*sm(1,.88,g0);g.addColorStop(0,'rgba(196,246,232,0)');g.addColorStop(.5,`rgba(226,252,244,${a})`);g.addColorStop(1,'rgba(196,246,232,0)');c.strokeStyle=g;c.lineWidth=1.6+l.u*2;c.stroke(e)}
   for(const v of veils)if(v.i===i){const w=v.w*1.6,x=((v.x*(W+w)+t*v.v)%(W+w)+W+w)%(W+w)-w;c.globalAlpha=v.a*(.5+.5*day)*(.8+.2*N(t*.12,v.k));c.drawImage(puff,x,l.y+30-v.h,w,v.h*2.6)}c.globalAlpha=1});
 };
}

/* ---------- 五：山水長卷（青綠水墨，慢慢往前展開，每隔一段就有新的景物進來） ---------- */
function scroll(W){
 const V=24,LEN2=W+V*LEN+260,ink=a=>`rgba(22,62,72,${a})`,grn=a=>`rgba(48,122,108,${a})`,r=rng(808);
 /* 墨色沿著稜線最深，往下暈開到沒有 */
 const layer=(w,y0,y1,k,f)=>spr(Math.ceil(w*k),Math.ceil((y1-y0)*k),c=>f(c,k,y0));
 const flat=(x,a,b)=>sm(a-90,a,x)*sm(b+90,b,x);
 const shore=x=>lerp(lerp(868+N(x*.0042,31)*22+N(x*.017,32)*6,876,flat(x,770,1150)),892+N(x*.012,33)*4,flat(x,3300,3960));
 /* cut：畫到水邊為止；fade(y)：矮的地方淡掉，不留橫線 */
 const PAPER='236,243,240';
 /* body：先用紙色把山體填實，前面的山才會擋住後面的山，只有山腳化在霧裡 */
 const body2=(c,k,y0,Y,b,xa=0,xb=1e9,cut=0)=>{c.setTransform(1,0,0,1,0,0);const e=min(c.canvas.width,xb*k);for(let X=max(0,floor(xa*k));X<e;X++){const w=Y(X/k),end=cut?shore(X/k)+2:b;if(!(w<end))continue;const y=(w-y0)*k,h=(end-w)*k;if(cut)c.fillStyle=`rgb(${PAPER})`;else{const g=c.createLinearGradient(0,(b-150-y0)*k,0,(b-y0)*k);g.addColorStop(0,`rgba(${PAPER},1)`);g.addColorStop(1,`rgba(${PAPER},0)`);c.fillStyle=g}c.fillRect(X,y,1,h)}c.setTransform(k,0,0,k,0,-y0*k)};
 const soft=Y=>x=>{let a=0,n=0;for(let d=-120;d<=120;d+=24){const v=Y(x+d);if(v<1e6){a+=v;n++}}return n?a/n:1e9};
 const wash=(c,k,y0,Y,L,col,a,xa=0,xb=1e9,cut=0,fade=0)=>{c.setTransform(1,0,0,1,0,0);const S=soft(Y),e=min(c.canvas.width,xb*k);for(let X=max(0,floor(xa*k));X<e;X++){const w=Y(X/k),y=(w-y0)*k;if(!(y<c.canvas.height))continue;const A=fade?a*sm(fade,fade-90,w):a,l=min(max(L*.45,L+(S(X/k)-w)*.9),fade?max(30,fade+45-w):1e9),h=cut?min(l,shore(X/k)+3-w):l;if(A<.004||h<=0)continue;const g=c.createLinearGradient(0,y,0,y+l*k);g.addColorStop(0,col(A));g.addColorStop(.18,col(A*.76));g.addColorStop(.55,col(A*.32));g.addColorStop(1,col(cut?A*.1:0));c.fillStyle=g;c.fillRect(X,y,1,h*k)}c.setTransform(k,0,0,k,0,-y0*k)};
  const peak=(b,h,f,s)=>x=>{const v=N(x*f,s)*.46+N(x*f*1.9,s+1)*.34+N(x*f*4.7,s+2)*.13+N(x*f*12,s+3)*.04;return b-h*max(0,.45+v*1.05)**1.3};
 const range=(c,k,y0,b,h,f,s,L,col,a)=>{const Y=peak(b,h,f,s);body2(c,k,y0,Y,b);wash(c,k,y0,Y,L,col,a,0,1e9,0,b);for(let j=1;j<4;j++)wash(c,k,y0,x=>{const y=Y(x);return y+(b-y)*(.2+j*.17)+N(x*.02,s+j*5)*26+N(x*.07,s+j)*8},L*.32,col,a*.3,0,1e9,0,b)};
 const far=layer(W+V*.18*LEN+40,10,760,1,(c,k,y)=>range(c,k,y,560,300,.0031,21,260,ink,.36));
 const mid=layer(W+V*.45*LEN+40,160,900,1.2,(c,k,y)=>{range(c,k,y,735,430,.0036,57,330,(a)=>`rgba(20,74,82,${a})`,.86)});

  const pad=(c,x,y,s)=>{c.fillStyle=ink(.2);c.beginPath();c.ellipse(x,y-s*.1,s*1.05,s*.2,0,0,7);c.fill();c.lineCap='round';for(let i=0;i<190;i++){const u=(r()-.5)*2,a=-PI/2+u*.9+(r()-.5)*.7,X=x+u*s,Y=y-(1-u*u)*s*.24*r(),l=s*(.13+r()*.15);c.strokeStyle=(r()<.4?ink:grn)(.25+r()*.4);c.lineWidth=.9+r()*1.1;c.beginPath();c.moveTo(X,Y);c.lineTo(X+cos(a)*l,Y+sin(a)*l);c.stroke()}};
 const pine=(c,x,y,s,d=1)=>{c.lineCap='round';c.strokeStyle='#33606a';const P=[[0,0],[10,-60],[-6,-125],[16,-190],[6,-250]].map(([a,b])=>[x+a*s*d,y+b*s]);for(let i=0;i<4;i++){c.lineWidth=(15-i*3.2)*s;c.beginPath();c.moveTo(...P[i]);c.quadraticCurveTo(P[i][0]+(i%2?-9:9)*s*d,(P[i][1]+P[i+1][1])/2,...P[i+1]);c.stroke()}
  for(const[q,a,b,z]of[[1,-78,-18,44],[2,82,-20,52],[2,-52,-34,38],[3,-88,-14,46],[3,70,-26,44],[4,-30,-22,42],[4,34,-34,46],[4,0,-58,36]]){const[X,Y]=P[q],x2=X+a*s*d,y2=Y+b*s;c.strokeStyle='#3f6a73';c.lineWidth=3.6*s;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+a*.5*s*d,Y+b*.1*s,x2,y2);c.stroke();pad(c,x2,y2,z*s)}};
  /* 有稜角、一階一階的山岩，不可以畫成圓土丘 */
 const PR=[[0,0],[.05,.24],[.13,.32],[.19,.62],[.27,.72],[.32,.97],[.6,1],[.66,.78],[.75,.7],[.8,.44],[.9,.34],[.95,.1],[1,0]];
 const rock=(c,k,y0,x,w,y,h,d=1)=>{const f=q=>{let i=0;while(i<PR.length-2&&q>PR[i+1][0])i++;const a=PR[i],b=PR[i+1];return lerp(a[1],b[1],sm(a[0],b[0],q))},T=X=>{let q=(X-x)/w+.5;if(d<0)q=1-q;return q<=0||q>=1?1e9:y-h*f(q)+N(X*.06,3)*5+N(X*.19,4)*3};
  body2(c,k,y0,T,y,x-w/2,x+w/2,1);wash(c,k,y0,T,h*1.5,ink,.72,x-w/2,x+w/2,1);for(let j=1;j<5;j++)wash(c,k,y0,X=>{const Y=T(X);return Y>1e6?1e9:Y+(y-Y)*(.1+j*.17)+N(X*.035,j*7)*20+N(X*.13,j)*6},h*.3,j%2?ink:grn,.26,x-w/2,x+w/2,1);
  c.lineCap='round';for(let i=0;i<w*h/1500;i++){const X=x+(r()-.5)*w*.9,Y=T(X),l=10+r()*24,Z=Y+(y-Y)*r()*.8+8;if(Y>1e6||Z+l>shore(X))continue;c.strokeStyle=ink(.12+r()*.2);c.lineWidth=1+r()*1.4;c.beginPath();c.moveTo(X,Z);c.quadraticCurveTo(X-3*d,Z+l*.5,X+(4+r()*8)*d,Z+l);c.stroke()}};
 const pavilion=(c,x,y,s)=>{c.fillStyle='#40707a';for(const a of[-44,-19,19,44])c.fillRect(x+a*s-2*s,y-62*s,4*s,62*s);c.fillRect(x-60*s,y-3*s,120*s,7*s);c.strokeStyle='#5f8890';c.lineWidth=1.6*s;c.beginPath();c.moveTo(x-46*s,y-18*s);c.lineTo(x-19*s,y-18*s);c.moveTo(x+19*s,y-18*s);c.lineTo(x+46*s,y-18*s);c.stroke();
  for(const[w,h,o]of[[80,34,60],[46,34,92]]){c.fillStyle=grad(c,y-(o+h)*s,y-o*s,'#234f5a','#3c7a7c');c.beginPath();c.moveTo(x-w*s,y-(o+7)*s);c.quadraticCurveTo(x-w*.45*s,y-(o+4)*s,x-w*.17*s,y-(o+h)*s);c.lineTo(x+w*.17*s,y-(o+h)*s);c.quadraticCurveTo(x+w*.45*s,y-(o+4)*s,x+w*s,y-(o+7)*s);c.quadraticCurveTo(x+w*.6*s,y-(o-5)*s,x,y-(o-4)*s);c.quadraticCurveTo(x-w*.6*s,y-(o-5)*s,x-w*s,y-(o+7)*s);c.fill()}c.beginPath();c.arc(x,y-131*s,5*s,0,7);c.fill()};
 const bridge=(c,x,y,s,f=1,a=1)=>{const p=new Path2D(),Y=v=>y+v*s*f;p.moveTo(x-190*s,Y(0));p.bezierCurveTo(x-110*s,Y(-8),x-70*s,Y(-92),x,Y(-92));p.bezierCurveTo(x+70*s,Y(-92),x+110*s,Y(-8),x+190*s,Y(0));p.lineTo(x+62*s,Y(0));p.bezierCurveTo(x+60*s,Y(-82),x-60*s,Y(-82),x-62*s,Y(0));p.closePath();c.fillStyle=a<1?ink(.5*a):'#80a2a7';c.fill(p);c.strokeStyle=ink(.62*a);c.lineWidth=2.4*s;c.beginPath();c.moveTo(x-178*s,Y(-20));c.bezierCurveTo(x-108*s,Y(-28),x-70*s,Y(-112),x,Y(-112));c.bezierCurveTo(x+70*s,Y(-112),x+108*s,Y(-28),x+178*s,Y(-20));c.stroke();for(let i=-6;i<=6;i++){const u=abs(i)/6.6,h=lerp(92,6,u*u*(3-2*u));c.beginPath();c.moveTo(x+i*27*s,Y(-h));c.lineTo(x+i*27*s,Y(-h-20));c.stroke()}};
 const tree=(c,x,y,s)=>{c.strokeStyle=ink(.6);c.lineWidth=3*s;c.beginPath();c.moveTo(x,y);c.lineTo(x+2*s,y-46*s);c.stroke();for(let i=0;i<60;i++){const a=r()*7,d=Math.sqrt(r())*30*s;c.fillStyle=(r()<.4?ink:grn)(.1+r()*.16);c.beginPath();c.ellipse(x+cos(a)*d,y-62*s+sin(a)*d*.9,6*s,4.6*s,r()*3,0,7);c.fill()}};
 const house=(c,x,y,w,h,s)=>{c.fillStyle='#fafcf9';c.fillRect(x,y-h*s,w*s,h*s);c.strokeStyle=ink(.4);c.lineWidth=1.4;c.strokeRect(x,y-h*s,w*s,h*s);c.fillStyle=grad(c,y-(h+34)*s,y-h*s,'#2d5c66','#4a8185');c.beginPath();c.moveTo(x-13*s,y-(h-3)*s);c.quadraticCurveTo(x+8*s,y-(h+6)*s,x+16*s,y-(h+34)*s);c.lineTo(x+(w-16)*s,y-(h+34)*s);c.quadraticCurveTo(x+(w-8)*s,y-(h+6)*s,x+(w+13)*s,y-(h-3)*s);c.closePath();c.fill();c.fillStyle=ink(.45);for(let i=0;i<floor(w/34);i++)c.fillRect(x+(14+i*32)*s,y-(h*.62)*s,12*s,14*s)};
  /* 茶園：緩坡上一排一排的茶樹 */
 const terrace=(c,k,y0,x,w,y,h,sd)=>{const T=X=>{const u=(X-x)/w+.5;return u<=0||u>=1?1e9:y-h*sin(PI*u**.8)**1.1*(1+.2*N(X*.0065,sd))};body2(c,k,y0,T,y,x-w/2,x+w/2,1);wash(c,k,y0,T,h*1.7,grn,.62,x-w/2,x+w/2,1);
  for(let j=0;j<9;j++)for(let X=x-w/2+r()*9;X<x+w/2;X+=9+j*.9+r()*3){const a=T(X);if(a>1e6||y-a<26)continue;const Y=a+(y-a)*((j+.5)/9)**1.15+N(X*.012,j+sd)*4,z=3.2+j*.42;if(Y>shore(X)-3)continue;c.fillStyle=(r()<.35?ink:grn)(.16+r()*.2);c.beginPath();c.ellipse(X,Y,z*1.35,z,0,0,7);c.fill()}};
 const bamboo=(c,x,y,s)=>{c.lineCap='butt';for(let i=0;i<11;i++){const X=x+(i-5)*27*s+(r()-.5)*18*s,h=(330+r()*150)*s,l=(r()-.5)*60*s,a=.3+r()*.4,w=(5+r()*5)*s;let py=0;for(let j=0;j<9;j++){const u=j/9,v=(j+.94)/9;c.strokeStyle=(i%3?grn:ink)(a);c.lineWidth=w*(1-u*.45);c.beginPath();c.moveTo(X+l*u*u,y-h*u);c.lineTo(X+l*v*v,y-h*v);c.stroke();if(j>3)for(let q=0;q<4;q++){const d=r()<.5?-1:1,b=.35+r()*.75,L=(34+r()*30)*s,x0=X+l*v*v,Y0=y-h*v,x1=x0+d*cos(b)*L,y1=Y0+sin(b)*L,n=5*s;c.fillStyle=(r()<.6?grn:ink)(.25+r()*.35);c.beginPath();c.moveTo(x0,Y0);c.quadraticCurveTo((x0+x1)/2+n,(Y0+y1)/2-n,x1,y1);c.quadraticCurveTo((x0+x1)/2-n,(Y0+y1)/2+n,x0,Y0);c.fill()}}}};
 const near=layer(LEN2,330,1000,1.3,(c,k,y0)=>{
  const at=(f)=>f;c.setTransform(k,0,0,k,0,-y0*k);
  terrace(c,k,y0,2700,1050,880,120,3);terrace(c,k,y0,2380,1000,884,165,9);
  
  wash(c,k,y0,shore,72,ink,.5);
  rock(c,k,y0,330,470,884,112);pine(c,300,784,1.15);pine(c,415,806,.72,-1);
  bridge(c,960,872,1.05);c.save();c.beginPath();c.rect(740,878,440,122);c.clip();bridge(c,960,884,1.05,-1,.32);c.restore();tree(c,735,shore(735)+3,1.15);tree(c,1190,shore(1190)+3,1);
  rock(c,k,y0,1690,640,886,222);pavilion(c,1660,668,1.02);pine(c,1822,732,.66,-1);pine(c,1500,742,.5);
  for(const[x,s]of[[3330,1.15],[3392,.9],[3560,1.25],[3700,1.2],[3925,1.2]])tree(c,x,876,s);
  for(const[x,w,h,s]of[[3655,140,50,1.1],[3440,120,52,1.05],[3790,96,66,1],[3560,100,72,1.05]])house(c,x,880,w,h,s);
  /* 河岸在房子前面，把牆腳接到地面上 */
  {const B=x=>x<3230||x>4030?1e9:lerp(shore(x)-1,873+N(x*.03,41)*2.5,sm(3230,3320,x)*sm(4030,3950,x));body2(c,k,y0,B,0,3230,4030,1);wash(c,k,y0,B,34,grn,.6,3230,4030,1);c.lineCap='round';for(let i=0;i<260;i++){const x=3300+r()*670,y=B(x)+2+r()*5,l=4+r()*8;c.strokeStyle=(r()<.5?ink:grn)(.25+r()*.3);c.lineWidth=1.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*5,y-l);c.stroke()}}
  bamboo(c,4230,876,.92);rock(c,k,y0,4260,420,888,52,-1);
  rock(c,k,y0,4720,480,888,120,-1);pine(c,4700,785,1.05,-1);
 });
 const puff=spr(512,128,c=>{c.scale(256,64);c.translate(1,1);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(248,251,248,.95)');g.addColorStop(.5,'rgba(248,251,248,.45)');g.addColorStop(1,'rgba(248,251,248,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2)});
 const veils=[...Array(12)].map((_,i)=>({d:i%3,x:r(),y:[560,700,800][i%3]+r()*50,w:600+r()*700,h:90+r()*70,v:-(6+r()*10),k:i*7}));
 const rip=[...Array(46)].map(()=>{const p=r()**.8;return{x:r(),y:908+p*88,w:(30+r()*90)*(.5+p),k:r()*99,a:.12+r()*.2,s:.75+p*.6}});
 const mist=(c,t,d)=>{for(const v of veils)if(v.d===d){const w=v.w,x=((v.x*(W+w)+t*v.v)%(W+w)+W+w)%(W+w)-w;c.globalAlpha=.75+.2*N(t*.15,v.k);c.drawImage(puff,x,v.y,w,v.h)}c.globalAlpha=1};
 return(c,t)=>{
  const T=min(t,LEN+60),k=min(1,(LEN2-W)/(V*LEN)),pan=T<=LEN?T:LEN+(1-Math.exp(-(T-LEN)/9))*9,[p0,p1,p2]=pal([[0,'#e6efee','#f3f6f1','#dbe9e8'],[55,'#dcedec','#f4f8ef','#cfe5e0'],[120,'#d3e4ee','#f7f1f2','#cfe0e6']],t);
  c.fillStyle=grad(c,0,H,p0,p1,p2);c.fillRect(0,0,W,H);
  glow(c,W*.7-pan*.9,235,300,'#ffffff',.9);c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(W*.7-pan*.9,235,50,0,7);c.fill();
  c.drawImage(far,-pan*V*.18,10,far.width,750);mist(c,t,0);
  c.drawImage(mid,-pan*V*.45,160,mid.width/1.2,740);mist(c,t,1);
  c.drawImage(near,-pan*V,330,near.width/1.3,670);
  c.lineCap='round';for(const q of rip){const x=((q.x*(W+300)-pan*V*q.s)%(W+300)+W+300)%(W+300)-150;c.strokeStyle=ink(q.a*(.7+.3*N(t*.6,q.k)));c.lineWidth=1.6;c.beginPath();c.moveTo(x-q.w/2,q.y);c.quadraticCurveTo(x,q.y+3,x+q.w/2,q.y-1);c.stroke()}
  mist(c,t,2);
  /* 開頭：墨色從左到右慢慢暈開 */
  const e=lerp(-.1,1.45,sm(-16,14,t))*W;if(e<W*1.4){const[q,w,z]=[246,248,244],g=c.createLinearGradient(e-W*.4,0,e,0);g.addColorStop(0,`rgba(${q},${w},${z},0)`);g.addColorStop(.6,`rgba(${q},${w},${z},.8)`);g.addColorStop(1,`rgba(${q},${w},${z},.97)`);c.fillStyle=g;c.fillRect(max(0,e-W*.4),0,W*1.5,H)}
 };
}

/* ---------- 六：市集長卷（清院本清明上河圖，1736，國立故宮博物院藏，公有領域） ----------
   照原畫從右邊開始看，慢慢往左走。編號 1–10 是原畫由右到左的順序；只放人少的 1、3、9、10，頁面上稱為市集長卷一、二、三、四；10 的左端已裁掉落款與印章；人多的 2、4–8 已拿掉（Tina 2026-12-24），圖檔保留在 layout/rest-img-off/，不會放上網站 */
const PICS={},IMG='rest-img/',pic=f=>PICS[f]||(PICS[f]=Object.assign(new Image(),{src:IMG+f}));
/* z 放大倍數：放大後畫走得比較快，也看得更清楚（Tina 2026-12-25：四集改三集、跑快一點） */
const market=(file,z=1)=>W=>{const im=pic(file);let seen=null;
 return(c,t)=>{
  c.fillStyle='#ece6d3';c.fillRect(0,0,W,H);if(!im.complete||!im.naturalWidth){im.onload=()=>{if(on||!pick.hidden)paint()};return}
  if(seen===null)seen=t<20?t:-20;
  const w=im.naturalWidth/im.naturalHeight*H*z,u=min(1,t/LEN),x=(w-W)*(1-u);
  c.imageSmoothingQuality='high';c.drawImage(im,-x,-(z-1)*H*lerp(.8,.45,sm(0,1,u)),w,H*z);
  /* 開頭：從右邊慢慢浮現 */
  const e=lerp(1.02,-.5,sm(-10,9,t-max(0,seen)))*W;if(e>-W*.45){const g=c.createLinearGradient(e,0,e+W*.42,0);g.addColorStop(0,'rgba(236,230,211,1)');g.addColorStop(.45,'rgba(236,230,211,.72)');g.addColorStop(1,'rgba(236,230,211,0)');c.fillStyle=g;c.fillRect(0,0,max(0,e+W*.42),H)}
 }};

/* ---------- 形狀漫步：下方是矮矮的波紋，圓形和其他形狀在上面慢慢彈跳（Tina 2026-12-25：不要像星空的顏色、不用具體）。
   有的從左跳到右，有的從上一層一層跳下來。每一跳的高度、時間都不同，好幾個同時在動，不會形成呼吸的節拍 ---------- */
/* 底色分三段：晴空 → 檸檬園 → 西瓜，中間自然轉變（Tina 2026-12-25：三個都可以）。形狀的顏色依它出現的時段挑 */
const TINT={COL:[['#ffd23f','#ffffff','#ff8a70','#ffffff','#ffd23f','#5fcf9a'],['#ff9140','#ffffff','#ff7d5c','#4fb477','#ff7d5c','#ff9140'],['#ffffff','#2fae84','#ffcf4a','#ffffff','#2fae84','#ffcf4a']],
 BG:[[0,'#a9defb','#e6f7ff'],[34,'#9ed9fa','#dff5ff'],[52,'#fbfde2','#eef6ae'],[74,'#fffbe0','#ffeea0'],[94,'#fff3ec','#ffdccf'],[120,'#fff4f3','#ffd9d9']],
 WV:[[0,'#7fcdf5','#2b97d8'],[34,'#74d3e6','#1c98c4'],[52,'#c4e480','#45ad6a'],[74,'#e2e87a','#7cc05c'],[84,'#ffd98a','#f3a95a'],[96,'#ffb9a4','#f5837c'],[120,'#ffb0b2','#f0758a']]};
function shapes(W){
 const r=rng(2207),n=4,small=W<800,G=6.7,{COL,BG,WV}=TINT;
 const L=[...Array(n)].map((_,i)=>{const u=i/(n-1);return{u,y:lerp(715,915,u),a:lerp(15,27,u),k:2*PI/(lerp(620,1050,u)*(.92+r()*.16)),v:lerp(9,22,u),q:r()*9,q2:r()*9,s:i*17}});
 const surf=(l,x,t)=>l.y+N(t*.06,l.s+5)*7-l.a*(1+.3*N(t*.045,l.s))*(sin((x-t*l.v)*l.k+l.q+N(x*.0011-t*.02,l.s+9)*.8)*.75+sin((x-t*l.v*1.45)*l.k*1.83+l.q2)*.28);
 /* 形狀：foot 底部離中心多遠、turn 每一跳轉幾度剛好又站平 */
 const K=[{foot:1,turn:0,d:'M1 0A1 1 0 1 1-1 0A1 1 0 1 1 1 0Z'},{foot:.86,turn:PI/2,d:'M-.6-.6H.6V.6H-.6Z',j:.52},{foot:.72,turn:PI*2/3,d:'M0-.9L.78.45H-.78Z',j:.54},{foot:.5,turn:0,d:'M-.95.36A.95.95 0 0 1 .95.36Z',j:.28},{foot:1,turn:0,d:'M1 0A1 1 0 1 1-1 0A1 1 0 1 1 1 0ZM.5 0A.5.5 0 1 0-.5 0A.5.5 0 1 0 .5 0Z'},{foot:.52,turn:PI,d:'M-.55 0H.55',j:1.04},{foot:.95,turn:PI/3,d:'M0-.78L.675-.39V.39L0 .78L-.675.39V-.39Z',j:.34}].map(k=>({...k,p:new Path2D(k.d)}));
 const size=b=>lerp(.72,1.12,min(1,b/(n-1))),g=8*G,HZ=30,END=160;
 const plan=seed=>{const r=rng(seed),acts=[],hits=L.map(()=>[]),meet=[];let no=0;
 /* 演員：t 出場時間、b 目標波紋層、kind walk 往右走／drop 一層層往下／stay 最後停在 x1 */
 const add=(t,kind,x,b,s,x1=0)=>{const i=no++,c=COL[t+16<42?0:t+16<86?1:2];acts.push({t,kind,x,b,s,x1,k:K[[0,1,0,4,3,6,5,2,1][i%9]],c:c[(i*5+floor(i/6))%6],y:-1e3,vx:0,vy:0,on:0,end:1e9,log:[],n:0})};
 for(const[t,b,s]of[[-26,1,76],[9,3,84],[46,2,72]])add(t,'walk',-150,b,s);
 for(const[t,u,s]of[[-5,.62,66],[24,.3,78],[58,.72,64]])add(t,'drop',W*u-30,0,s);
 for(const[t,u,b,s]of small?[[84,.26,2,62],[92,.72,3,70]]:[[82,.2,2,78],[87,.52,3,88],[93,.8,2,70]])add(t,'stay',W*u-190,b,s,W*u);
 /* 先把整段動作算好：每一跳的時間都不同；兩個形狀碰到就互相彈開，不會重疊 */
 const foot=a=>a.k.foot*a.s*size(a.bs),R=a=>a.s*size(a.bs)*1.02+1,floorY=(a,x,t)=>a.b>=n?H+400:surf(L[a.b],x,t)-a.k.foot*a.s*size(a.b);
 const turn=(a,t,T,goal)=>{a.r0=a.rot;a.r1=goal;a.s0=a.bs;a.h0=t;a.hT=T};
 const leap=(a,t,T,x1)=>{if(t<31)T=min(T,5.7);/* 開頭有文字，跳低一點不要遮到 */const y1=floorY(a,x1,t+T);a.vx=(x1-a.x)/T;a.vy=(min(y1,H+260)-a.y-.5*g*T*T)/T;turn(a,t,T,a.flat+=a.k.turn)};
 /* 偶爾朝另一個在空中的形狀跳過去，中途輕輕碰一下（兩者受同樣的重力，所以相對路線是直線） */
 const aim=(a,t)=>{if(t<31||t>104||t-(meet.at(-1)??-9)<13||a.b>=n)return false;for(const o of acts){if(o===a||!o.on||o.rest||o.end<1e9||o.kind==='stay')continue;const left=o.h0+o.hT-t;
   for(let q=1.6;q<left-.5;q+=.4){const vx=o.vx+(o.x-a.x)/q,vy=o.vy+(o.y+(r()-.5)*30-a.y)/q,mx=a.x+vx*q,my=a.y+vy*q+.5*g*q*q;if(abs(vx)>62||vy>-125||vy<-235||mx<W*.12||mx>W*.88||my>H*.62||my<130)continue;
    a.vx=vx;a.vy=vy;a.flat+=a.k.turn;replan(a,t);return true}}return false};
 const land=(a,t)=>{a.last=t;if(a.b<n)hits[a.b].push({t,x:a.x,m:a.s});a.rot=a.flat;a.bs=a.b;
  if(a.kind==='drop')a.b++;if(a.kind!=='stay'&&aim(a,t))return;
  if(a.kind==='walk')leap(a,t,5.4+r()*3.4,a.x+(small?90:170)+r()*(small?60:150));
  else if(a.kind==='drop'){leap(a,t,5.6+r()*3,a.x+(r()-.35)*(small?120:250))}
  else{const T=[6.6,4.6,2.8][a.n++];if(T)leap(a,t,T,lerp(a.x,a.x1,[.75,.85,1][a.n-1]));else{a.rest=1;a.vx=a.vy=0}}};
 /* 碰撞後重算還要多久落地，轉動才接得順 */
 const replan=(a,t)=>{if(a.rest)return;let T=3;for(let i=0;i<6;i++){const d=floorY(a,a.x+a.vx*T,t+T)-a.y;T=(-a.vy+Math.sqrt(max(0,a.vy*a.vy+2*g*d)))/g}turn(a,t,max(.4,T),a.flat)};
 for(let f=floor(-26*HZ);f<END*HZ;f++){for(let z=0;z<2;z++){const t=(f+z/2)/HZ,d=.5/HZ;
   for(const a of acts){if(t<a.t||a.end<1e9)continue;
    /* 從上面落下來的，等下面有形狀剛跳起來時才落下，在空中輕輕碰到再彈開 */
    let o=null;if(!a.on&&a.kind==='drop'&&t>17){if(t<30.5)continue;/* 等兩句文字都消失 */o=acts.find(o=>o.on&&!o.rest&&o.end>1e8&&o.kind==='walk'&&t-o.h0<.5&&o.hT>5.6&&o.x>W*.14&&o.x<W*.74);if(!o&&t<a.t+16)continue}
    if(!a.on){a.on=1;if(o)a.x=o.x+(r()<.5?-1:1)*(16+r()*26);a.rot=a.flat=0;a.bs=a.b;a.first=f+1;a.last=-99;if(a.kind==='walk'){a.y=floorY(a,a.x,t);land(a,t)}else{a.y=-140;const T=Math.sqrt(2*(floorY(a,a.x+30,t+5)+140)/g);a.vx=o?o.vx:30/T;turn(a,t,T,0);if(o)replan(a,t)}}
    if(a.rest){a.y=floorY(a,a.x,t);continue}
    a.x+=a.vx*d;a.vy+=g*d;a.y+=a.vy*d;const u=min(1,(t-a.h0)/a.hT);a.rot=lerp(a.r0,a.r1,sm(.05,.95,u));a.bs=lerp(a.s0,min(a.b,n-1),u);
    if(a.vy>0&&a.b<n){const y=floorY(a,a.x,t);if(a.y>=y){a.y=y;land(a,t)}}
    if(a.x>W+190||a.y>H+230)a.end=f}
   const live=acts.filter(a=>a.on&&a.end>1e8);
   for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],dx=b.x-a.x,dy=b.y-a.y,q=Math.hypot(dx,dy)||1,m=R(a)+R(b)-q;if(m<=0)continue;
    const X=dx/q,Y=dy/q,wa=a.rest?0:1/a.s**2,wb=b.rest?0:1/b.s**2,w=wa+wb;if(!w)continue;a.x-=X*m*wa/w;a.y-=Y*m*wa/w;b.x+=X*m*wb/w;b.y+=Y*m*wb/w;
    const v=(b.vx-a.vx)*X+(b.vy-a.vy)*Y;if(v<0){if(t-(meet.at(-1)??-9)>.5)meet.push(t);const J=-1.9*min(v,-34)/w;a.vx-=J*wa*X;a.vy-=J*wa*Y;b.vx+=J*wb*X;b.vy+=J*wb*Y;
     for(const o of[a,b])if(!o.rest){const top=t<31?430:90;o.vy=max(o.vy,-Math.sqrt(max(0,2*g*(o.y-top))));o.vx=max(-90,min(90,o.vx));replan(o,t)}}}}
  const t=(f+1)/HZ;for(const a of acts)if(a.on&&a.end>1e8){const e0=(t-a.last)/.45,e1=a.rest?9:(a.h0+a.hT-t)/.3;a.log.push([a.x,a.y,a.rot,a.bs,a.b>=n?n:a.b,a.b<n||e0<3?.17*min(1,Math.exp(-e0*e0)+(a.b<n?Math.exp(-e1*e1):0)):0])}}
 /* 好的走法：中間輕輕相碰 2–4 次，開頭有文字時不碰，結束前只剩停下來的 */
  const m=meet.filter(t=>t>0&&t<120),late=acts.some(a=>!a.rest&&a.on&&(a.end/HZ>118));
  return{acts,hits,bad:abs(m.length-3)*(m.length<2||m.length>4?3:0)+(m.some(t=>t<22)?4:0)+(late?5:0)+(m.length>1&&m.at(-1)-m[0]<20?2:0)}};
 let best=null;for(let k=0;k<14&&!(best&&best.bad===0);k++){const q=plan(2207+k*7);if(!best||q.bad<best.bad)best=q}
 const{acts,hits}=best;
 const big=[...Array(4)].map((_,i)=>({x:[.16,.52,.86,.7][i],y:[300,190,330,560][i],R:[190,120,230,90][i],k:i*31,c:'#ffffff'}));
 const draw=(c,a,x,y,rot,b,sq)=>{const s=a.s*size(b);c.save();c.translate(x,y+a.k.foot*s);c.scale(1+sq*.5,1-sq);c.translate(0,-a.k.foot*s);c.rotate(rot);c.scale(s,s);c.fillStyle=c.strokeStyle=a.c;c.lineJoin=c.lineCap='round';if(a.k.j){c.lineWidth=a.k.j;c.stroke(a.k.p)}c.fill(a.k.p,'evenodd');c.restore()};
 const at=(a,t)=>{const q=t*HZ-a.first,i=floor(q);if(q<0||i>=a.log.length)return null;const p=a.log[i],e=a.log[min(i+1,a.log.length-1)],f=q-i;return{a,z:p[4],x:lerp(p[0],e[0],f),y:lerp(p[1],e[1],f),rot:abs(e[2]-p[2])>.5?e[2]:lerp(p[2],e[2],f),b:lerp(p[3],e[3],f),sq:lerp(p[5],e[5],f)}};
 const look=t=>acts.map(a=>at(a,min(t,END-1))).filter(Boolean);
 return O((c,t)=>{const[b0,b1]=pal(BG,t),[far,near]=pal(WV,t);c.fillStyle=grad(c,0,H*.85,b0,b1);c.fillRect(0,0,W,H);
  /* 背景的大圓，很淡，慢慢飄 */
  for(const g of big){c.fillStyle=mix(mix(b0,b1,.5),g.c,.4);c.beginPath();c.arc(g.x*W+N(t*.035,g.k)*90+t*.5,g.y+N(t*.03,g.k+7)*60,g.R*(small?.6:1),0,7);c.fill()}
  const now=look(t),put=z=>{for(const o of now)if(o.z===z)draw(c,o.a,o.x,o.y,o.rot,o.b,o.sq)};
  L.forEach((l,i)=>{put(i);const live=hits[i].filter(o=>t>o.t&&t<o.t+7),p=new Path2D();p.moveTo(-20,H+20);
   /* 形狀落下時，波紋輕輕凹下去再彈回來 */
   for(let x=-20;x<=W+30;x+=12){let y=surf(l,x,t);for(const o of live){const q=t-o.t;y+=o.m*.46*Math.exp(-(((x-o.x)/(o.m*2.3))**2))*sm(0,.4,q)*Math.exp(-q*.6)*cos(q*1.9)}p.lineTo(x,y)}
   p.lineTo(W+30,H+20);p.closePath();const col=mix(far,near,l.u);c.fillStyle=grad(c,l.y-30,l.y+170,col,mix(col,'#fff6ec',.3));c.fill(p)});put(n)},{look:t=>look(t).map(o=>({x:o.x,y:o.y,r:o.a.s*size(o.b),rest:!!o.a.rest,kind:o.a.kind}))});
}

/* ---------- 播放 ---------- */
const $=i=>document.getElementById(i),view=$('view'),cx=view.getContext('2d',{alpha:false}),body=document.body,bar=$('bar'),pick=$('pick'),PIANO='weiguang-piano.mp3',CHINA='chunshui.mp3',O=Object.assign,MK=(n,song,z)=>O(market(`market-${n}.webp`,z),{n,song,pale:1}),
/* song 音樂、th 縮圖的時間、pale 淺底深字；S 場景時間總長、d 實際秒數（只有合輯不跟著 90 秒／2 分鐘切換；比 2 分鐘版快 20%） */
MAKE=[O(W=>ranges(W,0),{song:'beijixing.mp3',th:32}),O(W=>ranges(W,1),{song:'xingguang.mp3',th:32}),O(W=>ranges(W,2),{song:PIANO,th:32}),O(W=>ranges(W,0,3),{song:'xinghai.mp3',th:49,S:GAP*2+120,d:(GAP*2+120)/1.2}),O(shapes,{song:'tiaotiao.mp3',th:36,pale:1}),O(scroll,{song:CHINA,th:46,pale:1}),MK(1,'bianhe.mp3',1.25),MK(3,'guizhou.mp3',1.25),MK('c','xingzhou.mp3'),O(meadow,{song:PIANO,th:112}),O(forest,{song:'nuanyang.mp3',pale:1,th:112}),O(sea,{song:'wanfeng.mp3',th:104})],cards=[...pick.querySelectorAll('.cards button')];
const seek=$('seek');let drag=false;
/* 播放長度：場景一律以 0–120 的「場景時間」t 繪製；90 秒就是走快一點，內容不變 */
let dur=90;try{dur=localStorage.getItem('restLen')==='120'?120:90}catch{}
const end=()=>MAKE[now].S||LEN,secs=()=>MAKE[now].d||dur,rate=()=>end()/secs();
let now=0,scene=null,t=0,run=false,on=false,last=0,wide=0,scale=1,lock=null,timer=0;
const build=()=>{const w=innerWidth,h=innerHeight,k=min(devicePixelRatio||1,2,Math.sqrt(2.6e6/(w*h)));view.width=Math.round(w*k);view.height=Math.round(h*k);scale=view.height/H;const W=Math.round(view.width/scale);if(W!==wide||!scene){wide=W;scene=MAKE[now](W)}paint()};
/* 開場先靜止 LEAD 秒：只有畫面，不動、沒有文字和音樂；之後畫面和音樂開始，再過 1.5 秒才出現文字（Tina 2026-12-25）。圖還沒載入就先等（最多 5 秒） */
const LEAD=4;/* 原本 2 秒，那時播放選單還沒消失（Tina 2026-12-25 改 4 秒） */let lead=0,wait=0,cue=false,drawn=false;
/* 選好畫面後先停著，等老師說明完、按下中間的播放鍵才開始（Tina 2026-12-25） */
const setCue=v=>{cue=v;drawn=false;$('play').hidden=!v};
const ready=()=>{const n=MAKE[now].n;if(!n)return true;const m=pic(`market-${n}.webp`);return m.complete&&m.naturalWidth>0};
const paint=()=>{cx.setTransform(scale,0,0,scale,0,0);cx.globalAlpha=1;scene(cx,t)};
const awake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
const show=()=>{body.classList.remove('idle');clearTimeout(timer);if(on&&(run||cue)&&t<end())timer=setTimeout(()=>body.classList.add('idle'),2600)};
const state=()=>{const s=max(0,Math.ceil((end()-t)/rate())),x=floor(s/60)+':'+String(s%60).padStart(2,'0');if($('left').textContent!==x)$('left').textContent=x;if(!drag)seek.value=min(end(),t);seek.style.setProperty('--at',min(100,t/end()*100)+'%');body.classList.toggle('lead',on&&(cue||lead>0));$('hello').classList.toggle('on',on&&!lead&&t>1.5*rate()&&t<10*rate());$('also').classList.toggle('on',on&&!lead&&t>12.8*rate()&&t<20.5*rate());$('bye').classList.toggle('on',on&&t>=end())};
/* 音樂：檔名寫在 MAKE 的 song。跟著畫面的時間走，暫停、拖拉都同步；作曲程式在 music/；bianhe〈汴河春水〉、guizhou〈歸舟〉、beijixing〈尋找北極星〉、xingguang〈一湖星光〉是 Tina 提供的檔案，沒有作曲程式 */
const AUDIO='rest-audio/',cut=m=>dur===90&&!m.d?m.song.replace('.mp3','-90.mp3'):m.song,song=new Audio();song.preload='auto';let want=true,playing='';
/* 先整首載入，拖拉時才跳得準 */
const READY={};const load=async()=>{const d=dur;for(const f of new Set([...MAKE].sort((a,b)=>!!a.d-!!b.d).map(cut))){if(d!==dur)return;if(!READY[f])try{const r=await fetch(AUDIO+f);if(r.ok)READY[f]=URL.createObjectURL(await r.blob())}catch{}}};
const lens=[...document.querySelectorAll('.len button')],setLen=v=>{dur=v;lens.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===v));try{localStorage.setItem('restLen',v)}catch{}load()};
lens.forEach(b=>b.addEventListener('click',()=>setLen(+b.dataset.s)));setLen(dur);
const sound=()=>{const f=cut(MAKE[now]),at=t/rate();$('music').hidden=!on||!f;const[a,b]=$('music').children;a.hidden=!want;b.hidden=want;$('tune').textContent=want&&f?'聽聽音樂':'休息';/* 第二句文字：音樂關掉時不請學員聽音樂 */
 if(!f||!on||!run||lead||drag||!want||at>secs()+6){song.pause();return}
 const src=READY[f]||AUDIO+f;if(playing!==src){playing=src;song.src=src}if(abs(song.currentTime-at)>.3)song.currentTime=at;song.play().catch(()=>{})};
$('music').addEventListener('click',()=>{want=!want;sound();document.activeElement?.blur()});
const hold=v=>{run=v;const[a,b]=$('hold').children;a.hidden=!v;b.hidden=v;last=performance.now();show();sound()};
/* iPhone、Safari 只准在點按的當下啟動聲音：先播放並立刻暫停，4 秒後才能自己開始 */
const unlock=()=>{const f=cut(MAKE[now]);if(!f||!want)return;const src=READY[f]||AUDIO+f;if(playing!==src){playing=src;song.src=src}song.play().catch(()=>{});song.pause()};
const start=(i,again)=>{now=i;seek.max=end();body.classList.toggle('pale',!!MAKE[i].pale);body.classList.toggle('silk',!!MAKE[i].n);scene=null;t=0;lead=0;on=true;pick.hidden=true;bar.hidden=false;build();setCue(true);hold(false);state();awake();if(again)go();else $('play').focus({preventScroll:true})};
const go=()=>{setCue(false);lead=t>0?0:LEAD;wait=5;hold(true);if(lead)unlock();state();document.activeElement?.blur();body.classList.add('idle')};
const menu=()=>{on=false;run=false;setCue(false);sound();clearTimeout(timer);body.classList.remove('idle');pick.hidden=false;bar.hidden=true;state();lock?.release?.().catch(()=>{});lock=null};
/* 依真實時間走：就算中途切到別的視窗，回來時仍然是正確的剩餘時間 */
const loop=n=>{requestAnimationFrame(loop);if(cue&&!drawn){drawn=ready();paint()}if(on&&run&&drag)last=n;else if(on&&run){let d=max(0,n-last)/1000;last=n;if(lead){if(!ready()&&wait>0)wait-=d;else lead=max(0,lead-d);d=0;if(!lead)sound()}const was=t;t+=d*rate();paint();state();if(was<end()&&t>=end())show()}};
cards.forEach((b,i)=>b.addEventListener('click',()=>start(i)));
const toggle=()=>cue?go():hold(!run);$('play').addEventListener('click',go);$('hold').addEventListener('click',toggle);$('again').addEventListener('click',()=>start(now,true));$('next').addEventListener('click',()=>start((now+1)%MAKE.length));$('menu2').addEventListener('click',menu);
const root=document.documentElement;if(root.requestFullscreen)$('full').addEventListener('click',()=>{(document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()).catch(()=>{});document.activeElement?.blur()});else $('full').hidden=true;
/* 拖拉時間軸：拖著的時候畫面停在那一刻，放開後從那裡繼續 */
seek.addEventListener('pointerdown',()=>{drag=true;lead=0;sound()});for(const e of['pointerup','pointercancel'])addEventListener(e,()=>{if(drag){drag=false;last=performance.now();seek.blur();show();sound()}});
seek.addEventListener('input',()=>{lead=0;t=+seek.value;last=performance.now();paint();state();show();if(!drag)sound()});
for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,show);
addEventListener('keydown',e=>{if(on&&e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}});
addEventListener('resize',()=>{if(scene)build()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on)awake()});
bar.hidden=true;build();requestAnimationFrame(loop);
cards.forEach((b,i)=>setTimeout(()=>{const v=b.querySelector('canvas'),c=v.getContext('2d',{alpha:false});if(MAKE[i].n){const m=pic(`market-${MAKE[i].n}-s.webp`),f=()=>c.drawImage(m,0,0,640,400);m.complete&&m.naturalWidth?f():m.addEventListener('load',f);return}c.scale(.4,.4);MAKE[i](1600)(c,MAKE[i].th)},60+i*60));
window.restView={look:s=>scene.look?.(s),at:s=>{lead=0;t=s;paint();state()},still:(i,s)=>{start(i);setCue(false);hold(false);t=s;paint();state()},speed:()=>{const a=performance.now();for(let i=0;i<40;i++){t=100+i/60;paint();cx.getImageData(0,0,1,1)}return(performance.now()-a)/40}};
}
