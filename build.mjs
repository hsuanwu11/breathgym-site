// 讀 content/（文字）、screenshots/（截圖）、layout/（版面）→ 產生 dist/（網站）
// 內容有問題時會停止並說明原因，線上的網站維持前一版。
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {marked} from 'marked';
import subsetFont from 'subset-font';

const OUT='dist', read=p=>fs.readFile(p,'utf8'), hash=x=>createHash('sha1').update(x).digest('hex').slice(0,12);
const json=async p=>{try{return JSON.parse(await read(p))}catch(x){throw new Error(`${p} 讀不出來：${x.message}`)}};
const e=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const each=(a,f)=>(a??[]).map(f).join('');
// 短句在詞與詞之間換行，不把「熟悉」「記錄」拆成兩行
const words=new Intl.Segmenter('zh-Hant',{granularity:'word'});
const w_=t=>{const o=[];for(const {segment:x} of words.segment(String(t??''))){if(o.length&&(/^[的了著過們，。、；：？！」』）\s]/.test(x)||/[「『（\s]$/.test(o.at(-1))))o[o.length-1]+=x;else o.push(x)}return `<x-w>${o.map(e).join('<wbr>').replace(/[，。、：；]$/,'<x-p>$&</x-p>')}</x-w>`};
const spans=a=>each(a,x=>`<span>${w_(x)}</span>`);
const clauses=s=>each(String(s??'').match(/[^，、？]+[，、？]?/g),x=>`<span class="k${/[，。、：；）]$/.test(x)?' p':''}">${w_(x)}</span>`);

const P='content/pages/';
const home=await json('content/home.json'), site=await json('content/site.json');
const faq=await json(P+'faq.json'), contact=await json(P+'contact.json'), founder=await json(P+'founder.json'), media=await json(P+'media.json');
const showMedia=media.show===true&&media.items?.length>0;
const LIVE=new Set(['home','guide','faq','disclaimer','privacy','founder','contact',...(showMedia?['media']:[])]);
const url=p=>p==='home'?'/':`/${p}/`;
await fs.rm(OUT,{recursive:true,force:true});
for(const d of ['','/screenshots','/fonts','/badges']) await fs.mkdir(OUT+d,{recursive:true});

// 檔名可以是中文或有空格；輸出時改用圖片內容產生的代號，換圖後訪客也不會看到舊圖
const files=await fs.readdir('screenshots'), done=new Map();
async function shot(s,cls='',lazy=true){
  const name=path.basename(s?.file??''), real=files.find(f=>f.normalize('NFC')===name.normalize('NFC')), src='screenshots/'+real;
  if(!name||!real) throw new Error(`找不到截圖「${name||'（空白）'}」，請在後台重新選一張`);
  if(!done.has(src)){
    const data=await fs.readFile(src), out=`/screenshots/${hash(data)}.webp`;
    const i=await sharp(data).rotate().resize({width:690,withoutEnlargement:true}).webp({quality:88}).toFile(OUT+out);
    done.set(src,{out,w:i.width,h:i.height});
  }
  const {out,w,h}=done.get(src);
  return `<img class="ph ${cls}" src="${out}" width="${w}" height="${h}" alt="${e(s.alt)}"${lazy?' loading="lazy"':''}>`;
}
const pair=async(x,k='')=>`<div class="pair ${k}">${await shot(x.back,'back')}${await shot(x.front,'front')}</div>`;

const ic=d=>`<svg viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
const FACTS=['<path d="M16 5v15M10 14.500l6 6 6-6M6 26h20"/>','<rect x="5" y="8" width="22" height="16" rx="3"/><path d="M5 13.500h22M7 28L25 4"/>','<circle cx="16" cy="11" r="5"/><path d="M6.500 26c1-5 5-7.500 9.500-7.500s8.500 2.500 9.500 7.500M7 28L25 4"/>','<path d="M6 13v6h4l11 5V8l-11 5zM25 13.500v5M7 28L25 4"/>','<rect x="9" y="4" width="14" height="24" rx="3"/><path d="M14 12.500v7l5.500-3.500z"/>'];
const LOCK=ic('<path d="M16 4l10 4v8c0 6-4.200 10-10 12C10.200 26 6 22 6 16V8z"/><path d="M11.500 16l3.200 3.200L20.500 13"/>');
const GROUPS=['<path d="M4 12h15a4 4 0 1 0-4-4M4 17h20a4 4 0 1 1-4 4M4 22h9"/>','<circle cx="16" cy="16" r="11"/><path d="M20.500 11.500l-2.800 6.200-6.200 2.800 2.800-6.200z"/>'];
const RHYTHMS=[[4,0,4,0],[4,7,8,0],[3,1,6.5,2]];
function curve(r,i){
  const [a,h,o]=r, n=r.reduce((x,y)=>x+y), z=q=>(1-Math.cos(Math.PI*q))/2, P=[];
  for(let k=0;k<97;k++){const u=k/96*n,y=u<a?z(u/a):u<a+h?1:u<a+h+o?1-z((u-a-h)/o):0;P.push(`${(10+280*u/n).toFixed(1)} ${(172-157*y).toFixed(1)}`)}
  const d='M'+P.join('L');
  return `<svg class="curve" viewBox="0 0 300 186" data-r="${r}" aria-hidden="true"><defs><clipPath id="c${i}"><rect x="0" y="-10" width="150" height="210"/></clipPath></defs><path class="rest" d="${d}"/><path class="done" d="${d}" clip-path="url(#c${i})"/><circle r="11" cx="150" cy="20"/></svg>`;
}
const edge=k=>`<svg class="edge ${k}" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path class="e1" d="M0 46C170 0 330 4 520 40S900 96 1200 22V101H0Z"/><path class="e2" d="M0 72C210 72 300 22 520 30C760 39 860 84 1040 78C1110 75 1160 62 1200 52V101H0Z"/></svg>`;
// 商店圖標：badges/ 有官方檔案就用官方檔案，沒有就先用預留位置
async function badge(file,name,cls){
  if(existsSync('badges/'+file)){await fs.copyFile('badges/'+file,`${OUT}/badges/${file}`);return `<li><img src="/badges/${file}" alt="${name}"></li>`}
  return `<li class="slot ${cls}"><small>官方圖標預留位置</small><b>${name}</b></li>`;
}

// 選單與頁尾：page 是頁面代號；還沒公開的頁面不會出現
const links=(a,now)=>each((a??[]).filter(x=>{if(!x.page||!/^(home|guide|faq|disclaimer|privacy|founder|contact|media)$/.test(x.page))throw new Error(`選單「${x.label}」沒有選頁面`);return LIVE.has(x.page)}),x=>`<li><a href="${url(x.page)}"${x.page===now?' aria-current="page"':''}>${e(x.label)}</a></li>`);
const head=now=>`<header><div class="in"><a class="logo" href="/"><img src="/logo.webp" width="38" height="38" alt=""><span>${e(site.name)}<small>${e(site.en)}</small></span></a><button class="bars" type="button" aria-label="選單" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button><nav id="menu" aria-label="主選單"><ul>${links(site.menu,now)}${site.download?`<li class="get"><a href="/#download">${e(site.download)}</a></li>`:''}</ul></nav></div></header>
<script>{const h=document.querySelector('header'),b=h.querySelector('.bars'),set=v=>{h.classList.toggle('open',v);b.setAttribute('aria-expanded',v)};b.addEventListener('click',()=>set(!h.classList.contains('open')));document.addEventListener('click',v=>{if(!v.target.closest('.bars,#menu'))set(false)});document.addEventListener('keydown',v=>{if(v.key==='Escape'&&h.classList.contains('open')){set(false);b.focus()}});addEventListener('pageshow',()=>set(false));const far=()=>{h.classList.toggle('stuck',scrollY>24);document.querySelector('.up')?.classList.toggle('on',scrollY>innerHeight*1.2)};addEventListener('scroll',far,{passive:true});addEventListener('DOMContentLoaded',far)}</script>`;
const foot=now=>`<footer><div class="in"><ul>${links([...site.footer.links,...(showMedia?[{label:media.title,page:'media'}]:[])],now)}</ul><p>${w_(site.footer.note)}</p><p class="copy"><a href="/quiet-meadow/" rel="nofollow">${e(site.footer.copy)}</a></p></div></footer>${now==='home'?'':'<a class="up" href="#" aria-label="回到最上面"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6"/></svg></a>'}`;
const band=a=>a?.length?`<section class="close">${edge('top')}<p>${each(a,x=>`<span>${clauses(x)}</span>`)}</p>${edge('bot')}</section>`:'';

const {hero:h,intro:it,moment:m,start:s,which:w,level:l,track:t,end:n}=home;
const main=`${head('home')}
<main>
<section class="hero"><svg class="wave wb" aria-hidden="true"><path class="w1"/><path class="w2"/></svg><svg class="wave wf" aria-hidden="true"><path class="w3"/></svg><div class="cue" aria-hidden="true"><i></i><b></b><span></span></div>
<div class="in"><div class="text"><h1>${spans(h.title)}</h1></div><div class="lead2">${await shot(h.back,'back',false)}${await shot(h.front,'front',false)}</div></div><button class="pause" id="pause" type="button" aria-label="暫停動畫"></button></section>
<section class="info"><div class="in"><p class="say">${each(it.about,x=>`<span>${clauses(x)}</span>`)}</p><div class="panel"><ul>${each(it.facts,(x,i)=>`<li>${ic(FACTS[i]??'')}${e(x)}</li>`)}</ul><p>${LOCK}<span>${e(it.privacy)}</span></p></div>${it.launch?`<p class="launch">${w_(it.launch)}</p>`:''}</div></section>
<section class="sec moment"><div class="in"><h2>${clauses(m.title)}</h2><div class="duo">${each(m.pair,x=>`<p><b${/^[\x20-\x7e]+$/.test(x.who)?' class="latin"':''}>${e(x.who)}</b><span>${e(x.does)}</span></p>`)}</div><p class="verse">${spans(m.lines)}</p></div></section>
<section class="sec start"><div class="in two">${await pair(s)}<div class="text">${(([h,r])=>`<h2>${clauses(h)}</h2>${r?`<p class="lead">${clauses(r)}</p>`:''}`)(String(s.title).split(/(?<=？)/).map(x=>x.trim()).reduce((a,x,i)=>i?[a[0],(a[1]+x)]:[x,''],[]))}<ol>${s.steps.map((x,i)=>`<li><div><span class="ord">第${'一二三四五六七八九'[i]}步</span><h3>${w_(x.name)}</h3><p class="soft">${clauses(x.text)}</p></div></li>`).join('')}</ol></div></div></section>
${band(s.close)}
<section class="sec which"><div class="in"><div class="two"><div class="text"><h2>${w_(w.title)}</h2><p class="lead">${each(w.lead,x=>`<span>${clauses(x)}</span>`)}</p><div class="cats"><ul>${each(w.groups,(x,i)=>`<li><i>${ic(GROUPS[i]??'')}</i><div><h3>${w_(x.name)}</h3><p>${clauses(x.text)}</p></div></li>`)}</ul></div></div>${await pair(w,'flip')}</div></div></section>
${band(w.close)}
<section class="sec guides"><div class="in two"><div class="trio">${(await Promise.all(l.guides.map(x=>shot(x)))).join('')}</div><div class="text"><h2>${w_(l.title)}</h2><ul class="ways">${each(l.items,(x,i)=>`<li>${curve(RHYTHMS[i%3],i)}<div><h3>${w_(x.name)}</h3><p>${clauses(x.text)}</p></div></li>`)}</ul></div></div></section>
${band(l.close)}
<section class="sec track"><div class="in two">${await pair(t)}<div class="text"><h2>${w_(t.title)}</h2><p class="soft">${w_(t.text)}</p></div></div></section>
<section class="end" id="download"><svg viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path fill="#fff" fill-opacity=".5" d="M0 92C150 10 290 6 430 70S760 150 900 70 1110 10 1200 40V160H0Z"/><path fill="#0b4f5c" d="M0 128C190 128 250 34 420 34S700 140 880 140 1080 72 1200 72V160H0Z"/></svg><div><h2>${e(n.title)}</h2><div class="stores"><p>${e(n.soon)}</p><ul>${await badge('app-store.svg','App Store','app')}${await badge('google-play.svg','Google Play','goo')}</ul></div></div></section>
</main>
${foot('home')}`;

// 長文：內文是 Markdown。先處理粗體，避免「**文字：**」緊接中文時判斷錯誤
const OUTSIDE=['policies.google.com/privacy','netlify.com/privacy','netlify.com/gdpr-ccpa'];
const NAMES={'免責聲明與練習提醒':'disclaimer','隱私權政策':'privacy','常見問題':'faq'};
const a=(p,t)=>`<a href="${url(p)}">${t}</a>`;
function md(text,now){
  let h=marked.parse(String(text??'').replace(/\r\n/g,'\n').replace(/\*\*([^*\n]+?)\*\*/g,'<strong>$1</strong>'));
  for(const u of OUTSIDE) h=h.replaceAll(u,`<a href="https://www.${u}" target="_blank" rel="noopener">${u}</a>`.replace('www.policies','policies'));
  if(now!=='disclaimer') h=h.replaceAll('「免責聲明與練習提醒」',`「${a('disclaimer','免責聲明與練習提醒')}」`);
  return h;
}
const linkNames=(t,names)=>String(t??'').split(new RegExp(`(${names.join('|')})`)).map((x,i)=>i%2?a(NAMES[x],x).replace('<a ','<a class="nw" '):x&&w_(x)).join('');
async function doc(p){
  const raw=(await read(`${P}${p}.md`)).replace(/\r\n/g,'\n'), fm=raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const get=k=>(fm?.[1].match(new RegExp(`^${k}:\\s*(.*)$`,'m'))?.[1]??'').replace(/^(['"])(.*)\1$/,'$2');
  const toc=[]; let n=0;
  const body=md(raw.slice(fm?.[0].length??0),p).replace(/<h2>([\s\S]*?)<\/h2>/g,(_,t)=>{toc.push(`<li><a href="#s${++n}">${t}</a></li>`);return `<h2 id="s${n}">${t}</h2>`});
  return {title:get('title'),updated:get('updated'),notice:get('notice'),body,toc:toc.length>6?`<details class="toc"><summary>目錄</summary><ul>${toc.join('')}</ul></details>`:''};
}
const shell=(p,title,body,cls='')=>`${head(p)}<div class="mast"><h1>${e(title)}</h1>${edge('bot')}</div><main class="sheet ${cls}">${body}</main>${foot(p)}`;

// 搜尋結果的描述：用第一段內文（跳過提醒、日期、職稱），中文字之間不留空格
const flat=t=>t.replace(/<\/?(x-w|x-p|wbr|span|a|b|strong|em|small|br)\b[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').replace(/([\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]) (?=[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef])/g,'$1').trim();
const pages={}, text=t=>{const m=t.replace(/<details\b[\s\S]*?<\/details>/g,'').match(/<p(?![^>]*class="(notice|date|role|small)")[^>]*>[\s\S]*?<\/p>/);return flat(m?m[0]:t)};
const css=(await read('layout/style.css')), js=await read('layout/wave.js'), V=hash(css+js);
const page=(t,desc,cls,body,script='')=>`<!DOCTYPE html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>${e(t)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${e(desc)}"><meta name="theme-color" content="#0a4654"><link rel="icon" href="/logo.webp">
<link rel="stylesheet" href="/fonts.css?FONTS"><link rel="stylesheet" href="/style.css?${V}"></head><body class="vb ${cls}">
${body}
${script}</body></html>`;
const add=(p,title,body,cls,desc)=>{const b=shell(p,title,body,cls);pages[p+'/index.html']=page(`${title}｜${site.name} ${site.en}`,(desc??text(body)).slice(0,120),'plain',b)};

pages['index.html']=page(`${site.name} ${site.en}｜${site.tagline}`,it.about.join(''),'',main,`<script src="/wave.js?${V}"></script>`);
for(const p of ['guide','disclaimer','privacy']){
  const d=await doc(p);
  add(p,d.title,`${d.notice?`<p class="notice">${linkNames(d.notice,['免責聲明與練習提醒'])}</p>`:''}${d.updated?`<p class="date">最後更新日期：${e(d.updated)}</p>`:''}${d.toc}${d.body}`,'article');
}
add('faq',faq.title,each(faq.items,x=>`<details><summary><span>${w_(x.q)}</span></summary><div>${md(x.a,'faq')}</div></details>`),'faq article',faq.items.slice(0,4).map(x=>x.q).join(''));
add('contact',contact.title,`<p class="big">${each(contact.intro,x=>`<span>${linkNames(x,['常見問題'])}</span>`)}</p>
<div class="mail"><a href="mailto:${e(contact.email)}">${e(contact.email)}</a><button type="button" data-copy="${e(contact.email)}">複製</button></div>
<p>${w_(contact.note)}</p><section class="reply"><h2>${e(contact.reply.title)}</h2><p>${w_(contact.reply.text)}</p></section><p class="small">${linkNames(contact.privacy,['隱私權政策'])}</p>
<script>document.querySelector('[data-copy]').addEventListener('click',async v=>{const b=v.currentTarget;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='已複製';setTimeout(()=>b.textContent='複製',2000)}catch{location.href='mailto:'+b.dataset.copy}})</script>`,'contact');
const photo=founder.photo?await shot({file:founder.photo,alt:founder.photoAlt}):'';
add('founder',founder.title,`${photo.replace('class="ph "','class="photo"')}<div><h2>${e(founder.name)}</h2><p class="role">${String(founder.role).split('、').map(x=>`<span>${e(x)}</span>`).join('<span class="sep">、</span>')}</p>${each(founder.text,x=>`<p>${w_(x)}</p>`)}<ul class="small">${each(founder.notes,x=>`<li>${e(x)}</li>`)}</ul></div>`,'founder'+(photo?' with':''));

// 影音頁：後台打開「公開這一頁」而且有影片時才會產生。封面存到自己的網站，點了另開新分頁到 YouTube
if(showMedia){
  const list=String(media.playlist??'').match(/[?&]list=([\w-]+)/)?.[1];
  await fs.mkdir(OUT+'/covers',{recursive:true});
  const cards=await Promise.all(media.items.map(async x=>{
    const id=String(x.link??'').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/)?.[1];
    if(!id) throw new Error(`影片「${x.name}」的 YouTube 連結看不懂，請重新貼上`);
    let img='';
    try{
      let data;
      if(x.cover) data=await fs.readFile('screenshots/'+files.find(f=>f.normalize('NFC')===path.basename(x.cover).normalize('NFC')));
      else for(const k of ['maxresdefault','hqdefault']){const r=await fetch(`https://i.ytimg.com/vi/${id}/${k}.jpg`,{signal:AbortSignal.timeout(15000)});if(r.ok){data=Buffer.from(await r.arrayBuffer());break}}
      const out=`/covers/${hash(data)}.webp`; await sharp(data).resize(960,540,{fit:'cover'}).webp({quality:82}).toFile(OUT+out); img=`<img src="${out}" width="960" height="540" alt="" loading="lazy">`;
    }catch(z){console.warn(`影片「${x.name}」抓不到封面，先用純色代替`)}
    return `<li><a href="https://www.youtube.com/watch?v=${id}${list?'&amp;list='+list:''}" target="_blank" rel="noopener"><span class="cover">${img}<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23"/><path d="M19 15l15 9-15 9z"/></svg></span><h2>${e(x.name)}</h2><p>${e(x.text)}</p></a></li>`;
  }));
  add('media',media.title,`<ul>${cards.join('')}</ul>${list?`<p class="more"><a href="https://www.youtube.com/playlist?list=${list}" target="_blank" rel="noopener">${e(media.more)}</a></p>`:''}`,'media');
}
pages['404.html']=page(`找不到這個頁面｜${site.name}`,site.name,'plain',shell('','找不到這個頁面','<p>網址可能打錯了，或頁面已經移走。</p><p class="more"><a href="/">回首頁</a></p>','contact'));

// 小班課的 2 分鐘休息畫面：唯一的入口是頁尾的版權文字（看不出可以點），進來要輸入密碼（layout/rest-gate.js）；其他地方都不連到這裡，也永遠不讓搜尋引擎收錄（正式上線後仍要保留）
pages['quiet-meadow/index.html']=page('安靜片刻','','rest',`<form class="gate" id="gate" hidden><h1>課堂專用</h1><label for="word">請輸入密碼</label><input id="word" type="text" inputmode="numeric" autocomplete="off" required><button>進入</button><p id="no" role="alert" hidden>密碼不對，請再試一次</p><a href="/">回官網首頁</a></form>`+await read('layout/rest.html'),`<script>const rest=()=>{${(await read('layout/rest.js')).replace("IMG='rest-img/'","IMG='/quiet-meadow/rest-img/'").replace("AUDIO='rest-audio/'","AUDIO='/quiet-meadow/rest-audio/'")}};${await read('layout/rest-gate.js')}</script>`).replace('</head>',`<meta name="robots" content="noindex,nofollow"><style>${await read('layout/rest.css')}.rest:not(.open) :is(.pick,.bar){visibility:hidden}</style></head>`).replace('<meta name="description" content="">','');

await fs.cp('layout/rest-audio',`${OUT}/quiet-meadow/rest-audio`,{recursive:true});
await fs.cp('layout/rest-img',`${OUT}/quiet-meadow/rest-img`,{recursive:true});

// 字型：只留網站用到的字。首頁的字一組，其他頁多出來的字另一組，看到那些頁才會下載
const chars=x=>new Set([...x.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&')].filter(c=>c.codePointAt(0)>32));
const other=Object.entries(pages).filter(([f])=>f!=='index.html').map(([,x])=>x).join('');
const ASCII=String.fromCharCode(...Array.from({length:95},(_,i)=>32+i));
const A=new Set([...chars(pages['index.html']),...ASCII,...'吸氣吐氣已複製']);
const minus=x=>new Set([...x].filter(c=>!A.has(c)));
const B=minus(chars(other)), H=minus(chars((other.match(/<(h1|h2|h3|summary)[\s\S]*?<\/\1>|<p class="(?:big|role)">[\s\S]*?<\/p>/g)??[]).join('')));
const range=s=>[...s].map(c=>'U+'+c.codePointAt(0).toString(16)).join(',');
let faces='',kb=0;
for(const [family,file,w,sets] of [['Noto Sans TC Variable','noto-sans-tc',[400,700],[A,B]],['Noto Serif TC Variable','noto-serif-tc',[400,700],[A,H]]]){
  const src=await fs.readFile(`fonts/${file}.woff2`);
  for(const s of sets){
    if(!s.size) continue;
    const data=await subsetFont(src,[...s].join(''),{targetFormat:'woff2',variationAxes:{wght:{min:w[0],max:w[1]}}}), out=`/fonts/${hash(data)}.woff2`;
    await fs.writeFile(OUT+out,data); kb+=data.length/1024;
    faces+=`@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${w.join(' ')};src:url(${out}) format('woff2');unicode-range:${range(s)}}\n`;
  }
}
await fs.writeFile(OUT+'/fonts.css',faces);
for(const [f,x] of Object.entries(pages)){await fs.mkdir(path.dirname(`${OUT}/${f}`),{recursive:true});await fs.writeFile(`${OUT}/${f}`,x.replace('?FONTS','?'+hash(faces)))}
await fs.writeFile(OUT+'/style.css',css); await fs.writeFile(OUT+'/wave.js',js);
await sharp('layout/logo.png').resize(160,160).webp({quality:92}).toFile(OUT+'/logo.webp');
console.log(`完成：${Object.keys(pages).length} 頁、${done.size} 張截圖、字型共 ${Math.round(kb)} KB`);
