// Edit this list to add, rename or categorize works. Files are relative to the assets folder.
const projects = [
  {id:'czn',name:'Chaos Zero Nightmare',company:'SUPERCREATIVE',tools:'Spine 2D',role:'Character · In-game · Monster Animation',description:'캐릭터의 자세와 원화의 매력을 우선으로, 강조할 부분과 자연스러운 반복 동작을 고려하여 제작했습니다.',works:[
    ['project02-e.gif','캐릭터 애니메이션','character'],
    ['project02-c.gif','전투 캐릭터 모션 02','combat'],
    ['project02-a.mp4','캐릭터 모션','character'],
    ['project02-b.gif','전투 캐릭터 모션 01','combat'],
    ['project02-g.mp4','캐릭터 모션','character'],
    ['project02-d.gif','SD 캐릭터 모션','sd'],
    ['project02-h.gif','SD 캐릭터 애니메이션','sd'],
    ['project02-i.gif','몬스터 애니메이션','combat'],
    ['project02-f.mp4','캐릭터 연출','combat']
  ]},
  {id:'fhc',name:'Full House Casino',company:'ME2ON',tools:'Spine 2D / Unity',role:'2D Animation · Unity Integration · VFX',description:'테마와 원화의 특징을 살리고, 반복 재생되는 동작의 텐션과 최적화를 고려한 게임 연출을 제작했습니다.',works:[
    ['project01-a.mp4','SD 캐릭터 애니메이션','sd'],
    ['project01-b.mp4','슬롯 보상 연출','ui'],
    ['project01-e.mp4','캐릭터 애니메이션','character'],
  ]},
  {id:'reels',name:'Showreel',company:'SELECTED ANIMATION',tools:'Spine 2D',role:'Animation Showcase',description:'대표 쇼릴 및 추가 애니메이션 작업입니다.',works:[
    ['showreel.mp4','대표 쇼릴','showreel'],
    ['showreel-sub01.mp4','SD 애니메이션 쇼릴','showreel'],
    ['showreel-sub02.mp4','애니메이션 쇼릴','showreel']
  ]}
];
const all = projects.flatMap(p=>p.works.map(([file,title,category])=>({file,title,category,project:p.name,tools:p.tools,poster:'assets/posters/'+file.replace(/\.[^.]+$/,'.webp'),url:'assets/'+file})));
if(typeof window.PORTFOLIO_ABOUT==='string') document.querySelector('.about-text').textContent=window.PORTFOLIO_ABOUT;
for(const w of all){
 const d=window.WORK_DETAILS?.[w.file]||{};
 w.tags=Array.isArray(d.tags)?d.tags:[];
 w.title=String(d.title||w.title);w.thumbnail=String(d.thumbnail||w.poster);
 w.thumbnailFit=d.thumbnailFit==='cover'?'cover':'contain';w.details=d;
}
function localAsset(path, extensions){
 const value=String(path||'').trim();
 return /^assets\//i.test(value)&&!value.includes('..')&&extensions.test(value)?value:'';
}
function attachments(items,extensions){
 return (Array.isArray(items)?items:[]).map(item=>{
  const entry=typeof item==='string'?{src:item}:item||{};
  return {src:localAsset(entry.src,extensions),label:String(entry.label||'').trim()};
 }).filter(item=>item.src);
}
function clips(w){return [{src:w.url,label:String(w.details.primaryLabel||'대표 영상'),poster:w.poster},...attachments(w.details.media,/\.(mp4|gif|webm)$/i)];}
function references(w){return attachments(w.details.images,/\.(png|jpe?g|webp|avif|gif)$/i);}
const gallery=document.querySelector('#gallery'), dialog=document.querySelector('#viewer'), stage=document.querySelector('#viewer-stage'), hero=document.querySelector('#hero-video');
let filter='all', visible=all, queue=all, current=0, previousFocus=null, clipIndex=0;
document.querySelector('[data-filter=all] span').textContent=all.length;
const mediaType=w=>w.file.endsWith('.gif')?'GIF':'MP4';
function draw(){
 gallery.replaceChildren();visible=all.filter(w=>filter==='all'||w.tags.includes(filter));
 if(!visible.length){const msg=document.createElement('p');msg.className='project-desc';msg.textContent='이 태그에 등록된 작업물이 없습니다.';gallery.append(msg);}
 for(const p of projects){
  const works=visible.filter(w=>w.project===p.name);if(!works.length)continue;
  const group=document.createElement('article');group.className='project';
  const head=document.createElement('div');head.className='project-head';
  head.innerHTML='<div><p class="project-company"></p><h3></h3></div><p class="project-meta"><strong></strong><br><span></span></p>';
  head.querySelector('.project-company').textContent=p.company;head.querySelector('h3').textContent=p.name;head.querySelector('strong').textContent=p.tools;head.querySelector('.project-meta span').textContent=p.role;group.append(head);
  const grid=document.createElement('div');grid.className='grid';
  for(const w of works){
   const card=document.createElement('button');card.type='button';card.className='work-card';card.setAttribute('aria-label',w.title+' 재생');card.innerHTML='<div class="thumb"><img loading="lazy" decoding="async" alt=""><span class="play-badge" aria-hidden="true"><span class="triangle"></span></span></div><div class="card-info"><strong></strong><small></small></div>';
   const img=card.querySelector('img');img.style.objectFit=w.thumbnailFit;img.addEventListener('error',()=>{if(img.getAttribute('src')!==w.poster){img.style.objectFit='contain';img.src=w.poster;}});img.src=w.thumbnail;img.alt=w.title+' 미리보기';card.querySelector('strong').textContent=w.title;card.querySelector('small').textContent=clips(w).length>1?clips(w).length+'개 영상 · Play':mediaType(w)+' · Play';card.addEventListener('click',()=>open(w, visible));grid.append(card);
  }
  group.append(grid);const desc=document.createElement('p');desc.className='project-desc';desc.textContent=p.description;group.append(desc);gallery.append(group);
 }
}
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('.filter').forEach(a=>{a.classList.toggle('active',a===b);a.setAttribute('aria-pressed',String(a===b));});draw();}));
let pendingClip=null;
function clearPending(){
 if(!pendingClip)return;
 const el=pendingClip.el;
 pendingClip=null;
 el.removeAttribute('src');
 if(el.tagName==='VIDEO')el.load();
}
function warmAfter(el,next){
 if(!next || navigator.connection?.saveData)return;
 let started=false;
 function check(){
  if(started || !dialog.open || el.parentNode!==stage || el.error)return;
  if(el.tagName==='IMG'){
   if(!el.complete || !el.naturalWidth)return;
  }else{
   const b=el.buffered;
   if(!Number.isFinite(el.duration)||el.duration<=0||b.length!==1||b.start(0)>0.05||b.end(0)<el.duration-0.01)return;
  }
  started=true;
  const node=document.createElement(/\.gif$/i.test(next.src)?'img':'video');
  if(node.tagName==='VIDEO'){node.preload='auto';node.muted=true;node.playsInline=true;}
  pendingClip={src:next.src,el:node};
  node.onerror=()=>{if(pendingClip?.el===node)pendingClip=null;};
  node.src=next.src;
 }
 for(const event of ['load','progress','loadeddata','canplaythrough','suspend','playing','timeupdate'])el.addEventListener(event,check);
 check();
}
function release(){const old=stage.querySelector('video');if(old){old.pause();old.removeAttribute('src');old.load();}stage.replaceChildren();}
function renderViewer(){
 release();clipIndex=0;const w=queue[current];document.querySelector('#viewer-title').textContent=w.title;document.querySelector('#viewer-project').textContent=w.project+' · '+w.tools;document.querySelector('#viewer-count').textContent=(current+1)+' / '+queue.length;
 document.querySelector('#detail-type').textContent=w.title;
 document.querySelector('#detail-tool').textContent=w.tools;
 for(const key of ['description','duration','focus','comment']){
  const value=String(w.details[key]||'').trim();
  const row=document.querySelector('#detail-'+key);
  row.hidden=!value;row.querySelector('dd').textContent=value;
 }
 document.querySelector('#prev').disabled=current===0;document.querySelector('#next').disabled=current===queue.length-1;
 renderReferences(w);
 renderClip(w,0);
}
function renderClip(w,index){
 release();clipIndex=index;
 const list=clips(w), clip=list[index], selector=document.querySelector('#media-list');
 selector.replaceChildren();selector.hidden=list.length<2;
 list.forEach((item,i)=>{
  const btn=document.createElement('button');btn.type='button';btn.className='clip-choice';
  btn.setAttribute('aria-pressed',String(index===i));
  btn.textContent=(i+1)+'. '+(item.label||'추가 영상')+' · '+item.src.split('.').pop().toUpperCase();
  btn.onclick=()=>{renderClip(w,i);selector.children[i]?.focus();};selector.append(btn);
 });
 const loading=document.createElement('span');loading.className='loading';loading.textContent='작업물 불러오는 중…';stage.append(loading);
 const gif=/\.gif$/i.test(clip.src), reused=pendingClip?.src===clip.src;
 const m=reused?pendingClip.el:document.createElement(gif?'img':'video');
 if(reused){pendingClip=null;m.onerror=null;}else clearPending();
 m.addEventListener(gif?'load':'loadeddata',()=>loading.remove(),{once:true});
 m.addEventListener('error',()=>{loading.textContent='재생할 수 없습니다.';const a=document.createElement('a');a.href=clip.src;a.target='_blank';a.rel='noopener';a.textContent=' 원본 열기 ↗';loading.append(a);loading.style.pointerEvents='auto';},{once:true});
 if(gif){m.alt=clip.label||w.title;}else{if(clip.poster)m.poster=clip.poster;m.controls=true;m.autoplay=true;m.muted=true;m.loop=true;m.playsInline=true;m.preload='auto';}
 stage.prepend(m);
 if(!reused)m.src=clip.src;
 else if(gif?m.complete && m.naturalWidth:m.readyState>=2)loading.remove();
 const following=queue[current+1];
 warmAfter(m,list[index+1] || (following?.project===w.project?clips(following)[0]:null));
 if(!gif)m.play().catch(()=>{});
}
const imageDialog=document.querySelector('#image-viewer'), expanded=document.querySelector('#expanded-image');
let zoomFocus=null,resumeVideo=null;
function renderReferences(w){
 const grid=document.querySelector('#reference-grid'), items=references(w);
 grid.replaceChildren();document.querySelector('#detail-images').hidden=!items.length;
 items.forEach((item,i)=>{
  const btn=document.createElement('button');btn.type='button';btn.className='reference-card';
  const label=item.label||'작업 이미지 '+(i+1);
  btn.setAttribute('aria-label',label+' 확대');
  const img=document.createElement('img');img.alt=label;img.loading='lazy';img.decoding='async';img.src=item.src;
  const caption=document.createElement('span');caption.textContent=label+' ↗';
  btn.append(img,caption);btn.onclick=()=>{zoomFocus=btn;expanded.src=item.src;expanded.alt=label;document.querySelector('#image-viewer-caption').textContent=label;document.querySelector('#original-image').href=item.src;
   const video=stage.querySelector('video');resumeVideo=video&&!video.paused?video:null;if(resumeVideo)resumeVideo.pause();imageDialog.showModal();document.querySelector('#close-image-viewer').focus();};
  grid.append(btn);
 });
}
document.querySelector('#close-image-viewer').onclick=()=>imageDialog.close();
imageDialog.addEventListener('click',e=>{if(e.target===imageDialog){const r=imageDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)imageDialog.close();}});
imageDialog.addEventListener('close',()=>{expanded.removeAttribute('src');if(zoomFocus?.isConnected)zoomFocus.focus();if(resumeVideo?.isConnected)resumeVideo.play().catch(()=>{});resumeVideo=null;});

function open(w,list){previousFocus=document.activeElement;queue=[...list];current=queue.indexOf(w);hero.pause();dialog.showModal();document.body.classList.add('modal-open');renderViewer();document.querySelector('#close-viewer').focus();}
function step(n){if(current+n>=0&&current+n<queue.length){current+=n;renderViewer();}}
document.querySelector('#close-viewer').onclick=()=>dialog.close();
document.querySelector('#prev').onclick=()=>step(-1);document.querySelector('#next').onclick=()=>step(1);
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('keydown',e=>{if(imageDialog.open||e.target.tagName==='VIDEO'||e.target.closest('.media-list'))return;if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}if(e.key==='ArrowRight'){e.preventDefault();step(1);}});
dialog.addEventListener('close',()=>{if(imageDialog.open)imageDialog.close();clearPending();release();document.body.classList.remove('modal-open');if(previousFocus?.isConnected)previousFocus.focus();if(heroVisible&&!reduced)startHero();});
const main=all.find(w=>w.file==='showreel.mp4');
for(const id of ['hero-play','open-main'])document.querySelector('#'+id).onclick=()=>open(main,all.filter(w=>w.category==='showreel'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let heroVisible=false;
function startHero(){if(dialog.open||reduced||!heroVisible||document.hidden)return;if(!hero.getAttribute('src'))hero.src=main.url;hero.play().catch(()=>{});}
const observe=new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;if(heroVisible)startHero();else hero.pause();},{threshold:.2});
observe.observe(hero);document.addEventListener('visibilitychange',()=>{if(document.hidden)hero.pause();else startHero();});
draw();
