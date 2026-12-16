// 讀 content/（文字）、screenshots/（截圖）、layout/（版面）→ 產生 dist/（網站）
// 內容有問題時會停止並說明原因，線上的網站維持前一版。
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {marked} from 'marked';

const OUT='dist', read=p=>fs.readFile(p,'utf8');
const json=async p=>{try{return JSON.parse(await read(p))}catch(x){throw new Error(`${p} 讀不出來：${x.message}`)}};
const e=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const each=(a,f)=>(a??[]).map(f).join('');
const spans=a=>each(a,x=>`<span>${e(x)}</span>`);
const clauses=s=>each(String(s??'').match(/[^，、？]+[，、？]?/g),x=>`<span class="k">${e(x)}</span>`);

const home=await json('content/home.json'), site=await json('content/site.json');
await fs.rm(OUT,{recursive:true,force:true});
for(const d of ['','/screenshots','/fonts','/badges']) await fs.mkdir(OUT+d,{recursive:true});

// 檔名可以是中文或有空格；輸出時改用圖片內容產生的代號，換圖後訪客也不會看到舊圖
const files=await fs.readdir('screenshots'), done=new Map();
async function shot(s,cls='',lazy=true){
  const name=path.basename(s?.file??''), real=files.find(f=>f.normalize('NFC')===name.normalize('NFC')), src='screenshots/'+real;
  if(!name||!real) throw new Error(`找不到截圖「${name||'（空白）'}」，請在後台重新選一張`);
  if(!done.has(src)){
    const data=await fs.readFile(src), out=`/screenshots/${createHash('sha1').update(data).digest('hex').slice(0,12)}.webp`;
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

const head=`<header style="color:#fff"><div class="in"><a class="logo" href="/"><img src="/logo.webp" width="38" height="38" alt=""><span>${e(site.name)}<small>${e(site.en)}</small></span></a><nav aria-label="主選單"><ul>${each(site.menu,x=>`<li>${e(x)}</li>`)}</ul></nav></div></header>`;
const foot=`<footer><div class="in"><ul>${each(site.footer.links,x=>`<li>${e(x)}</li>`)}</ul><p>${e(site.footer.note)}</p><p>${e(site.footer.copy)}</p></div></footer>`;

const {hero:h,intro:it,moment:m,start:s,which:w,track:t,end:n}=home;
const main=`${head}
<main>
<section class="hero"><svg class="wave wb" aria-hidden="true"><path class="w1"/><path class="w2"/></svg><svg class="wave wf" aria-hidden="true"><path class="w3"/></svg><div class="cue" aria-hidden="true"><i></i><b></b><span></span></div>
<div class="in"><div class="text"><h1>${spans(h.title)}</h1><p class="say">${e(h.line)}</p></div><div class="lead2">${await shot(h.back,'back',false)}${await shot(h.front,'front',false)}</div></div><button class="pause" id="pause" type="button" aria-label="暫停動畫"></button></section>
<section class="info"><div class="in"><p class="say">${spans(it.about)}</p><div class="panel"><ul>${each(it.facts,(x,i)=>`<li>${ic(FACTS[i]??'')}${e(x)}</li>`)}</ul><p>${LOCK}<span>${e(it.privacy)}</span></p></div></div></section>
<section class="sec moment" style="text-align:center"><div class="in"><h2>${clauses(m.title)}</h2><div class="duo">${each(m.pair,x=>`<p><b>${e(x.who)}</b><span>${e(x.does)}</span></p>`)}</div><div class="verse">${each(m.groups,g=>`<p>${spans(g.lines)}</p>`)}</div></div></section>
<section class="sec start"><div class="in two">${await pair(s)}<div class="text"><h2>${clauses(s.title)}</h2><ol>${each(s.steps,x=>`<li><div><h3>${e(x.name)}</h3><p class="soft">${clauses(x.text)}</p></div></li>`)}</ol></div></div></section>
<section class="close">${edge('top')}<p>${each(s.close,x=>`<span>${clauses(x)}</span>`)}</p>${edge('bot')}</section>
<section class="sec which"><div class="in"><div class="two"><div class="text"><h2>${e(w.title)}</h2><p class="lead">${e(w.lead)}</p><div class="cats"><p class="hint">${e(w.hint)}</p><ul>${each(w.groups,(x,i)=>`<li><i>${ic(GROUPS[i]??'')}</i><div><h3>${e(x.name)}</h3><p>${clauses(x.text)}</p></div></li>`)}</ul></div></div>${await pair(w,'flip')}</div></div></section>
<section class="sec"><div class="in two"><div class="trio">${(await Promise.all(w.guides.map(x=>shot(x)))).join('')}</div><ul class="ways">${each(w.items,(x,i)=>`<li>${curve(RHYTHMS[i%3],i)}<div><h3>${e(x.name)}</h3><p>${clauses(x.text)}</p></div></li>`)}</ul></div></section>
<section class="sec track"><div class="in two">${await pair(t)}<div class="text"><h2>${e(t.title)}</h2><p class="soft">${e(t.text)}</p></div></div></section>
<section class="end"><svg viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path fill="#fff" fill-opacity=".5" d="M0 92C150 10 290 6 430 70S760 150 900 70 1110 10 1200 40V160H0Z"/><path fill="#0b4f5c" d="M0 128C190 128 250 34 420 34S700 140 880 140 1080 72 1200 72V160H0Z"/></svg><div><h2>${e(n.title)}</h2><div class="stores"><p>${e(n.soon)}</p><ul>${await badge('app-store.svg','App Store','app')}${await badge('google-play.svg','Google Play','goo')}</ul></div></div></section>
</main>
${foot}`;

// 長文頁：內文是 Markdown。先處理粗體，避免「**文字：**」緊接中文時判斷錯誤
const raw=(await read('content/long-text-test.md')).replace(/\r\n/g,'\n');
const fm=raw.match(/^---\n([\s\S]*?)\n---\n?/);
const title=(fm?.[1].match(/^title:\s*(.*)$/m)?.[1]??'').replace(/^(['"])(.*)\1$/,'$2');
const md=marked.parse(raw.slice(fm?.[0].length??0).replace(/\*\*([^*\n]+?)\*\*/g,'<strong>$1</strong>'));
const article=`${head}<main class="in article"><h1>${e(title)}</h1>${md}</main>${foot}`;

const css=await read('layout/style.css'), js=await read('layout/wave.js');
const page=(t,desc,cls,body,script='')=>`<!DOCTYPE html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>${e(t)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${e(desc)}"><link rel="icon" href="/logo.webp">
<link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/style.css"></head><body class="vb ${cls}">
${body}
${script}</body></html>`;
const pages={'index.html':page(`${site.name} ${site.en}`,it.about.join(''),'',main,`<script src="/wave.js"></script>`),'test/index.html':page(title,title,'plain',article)};
await fs.mkdir(OUT+'/test',{recursive:true});
for(const [f,x] of Object.entries(pages)) await fs.writeFile(`${OUT}/${f}`,x);
await fs.writeFile(OUT+'/style.css',css); await fs.writeFile(OUT+'/wave.js',js);
await sharp('layout/logo.png').resize(160,160).webp({quality:92}).toFile(OUT+'/logo.webp');

// 字型：只放頁面上的字會用到的檔案
const need=new Set([...Object.values(pages).join('').replace(/<[^>]+>/g,'')+'吸氣吐氣'].map(x=>x.codePointAt(0)));
let faces='',count=0;
for(const b of (await read('fonts/fonts.css')).split('\n').filter(Boolean)){
  const f=b.match(/fonts\/([^)]+\.woff2)/)[1], r=b.match(/unicode-range:([^;}]+)/)?.[1];
  if(r&&!r.split(',').some(x=>{const [a,z=a]=x.trim().slice(2).split('-').map(v=>parseInt(v,16));for(const k of need)if(k>=a&&k<=z)return true;return false})) continue;
  await fs.copyFile('fonts/'+f,`${OUT}/fonts/${f}`); faces+=b+'\n'; count++;
}
await fs.writeFile(OUT+'/fonts.css',faces);
console.log(`完成：${Object.keys(pages).length} 頁、${done.size} 張截圖、${count} 個字型檔`);
