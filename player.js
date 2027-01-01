(()=>{
"use strict";
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q)),
 songs=[1,2,0,3,4,5,6,7,8,9,10,11].map((id,i)=>({...window.ALBUM[id],no:String(i+1).padStart(2,"0")})),lyrics=window.WILSON_LYRICS,a=$('sound'),v=$('screen'),stage=$('theater'),sheet=$('paper'),list=$('lines'),
 motion=matchMedia('(prefers-reduced-motion:reduce)'),local=['localhost','127.0.0.1',''].includes(location.hostname)||location.protocol==='file:';
const shapes={
 play:'<path d="M5.8 4.1a1 1 0 0 1 1.55-.85l13 7.9a1 1 0 0 1 0 1.7l-13 7.9a1 1 0 0 1-1.55-.85Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M6 4.5h4v15H6zm8 0h4v15h-4z" fill="currentColor" stroke-width=".45"/>',
 next:'<path d="M4.5 4.5 16 12 4.5 19.5Z" fill="currentColor"/><path d="M19 4.5v15" stroke-width="2.4"/>',
 previous:'<path d="M19.5 4.5 8 12l11.5 7.5Z" fill="currentColor"/><path d="M5 4.5v15" stroke-width="2.4"/>',
 shuffle:'<path d="M3 6h1.5c6 0 8 12 14 12H21m-3.3-3.3L21 18l-3.3 3.3M3 18h1.5c2.3 0 4-1.8 5.3-3.6M14.6 8.7C16 7 17 6 18.5 6H21m-3.3-3.3L21 6l-3.3 3.3"/>',
 loop:'<path d="M3 11V9c0-2.2 1.8-4 4-4h13l-3-3m3 3-3 3m4 5v2c0 2.2-1.8 4-4 4H4l3 3m-3-3 3-3"/>',
 ordered:'<path d="M3 5h17M3 12h12M3 19h8m6-3 4 3-4 3Z"/>',
 one:'<path d="M3 11V9c0-2.2 1.8-4 4-4h13l-3-3m3 3-3 3m4 5v2c0 2.2-1.8 4-4 4H4l3 3m-3-3 3-3M10 11l2-2v6"/>',
 mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.6"/><path d="m3 6.5 7.5 6a2.5 2.5 0 0 0 3 0l7.5-6"/>',
 share:'<path d="M12 15V2.5m-4.3 4L12 2l4.3 4.5M7 10H5a2 2 0 0 0-2 2v7c0 1.3 1 2.5 2.5 2.5h13A2.5 2.5 0 0 0 21 19v-7c0-1-1-2-2-2h-2"/>',
 heart:'<path d="M20.45 5.6a5.54 5.54 0 0 0-7.85 0l-.6.67-.61-.67a5.55 5.55 0 0 0-7.85 7.86L12 21.3l8.45-7.84a5.55 5.55 0 0 0 0-7.86Z"/>',
 down:'<path d="m5 9 7 7 7-7"/>', close:'<path d="M5 5l14 14M5 19 19 5"/>',
 expand:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
 video:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="M10 9v6l5-3z" fill="currentColor" stroke-width=".8"/>',
 volume:'<path d="M2 9h4l5-4.5v15L6 15H2zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M2 9h4l5-4.5v15L6 15H2zM16 9l6 6m-6 0 6-6"/>'
};
function icon(name,filled=false){return '<svg width="24" height="24" viewBox="0 0 24 24" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[name]+'</svg>'}
all('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
function time(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function getLikes(){try{return JSON.parse(localStorage.getItem('wilson.1.likes')||'[]')}catch{return []}}
const likes=new Set(getLikes()),modes=['顺序播放','列表循环','单曲循环','随机播放'],symbols=['ordered','loop','one','shuffle'];
let current=Math.max(0,songs.findIndex(t=>location.hash==='#song-'+t.no)),tab='tracks',media=a,mode=0,bag=[],history=[],active=-2,manual=false,moveTimer,noticeTimer,request=0,vol=1;
const now=()=>songs[current],isPlaying=()=>!media.paused&&!media.ended,art=t=>'art/'+t.n+'.jpg',url=(t,m)=>m===a?'music/'+t.n+'.m4a':'cinema/'+t.n+'.mp4';
function tell(text){
 const box=document.querySelector(stage.open?'#theater .notices':'body > .notices');
 all('.notices').forEach(n=>n.textContent='');box.textContent=text;clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>box.textContent='',2400);
}
function heart(btn,i){
 const liked=likes.has(i);btn.innerHTML=icon('heart',liked);
 btn.setAttribute('aria-pressed',liked);btn.setAttribute('aria-label',(liked?'取消喜欢':'喜欢')+songs[i].name);
}
function star(i){
 const old=likes.has(i);if(old)likes.delete(i);else likes.add(i);
 try{localStorage.setItem('wilson.1.likes',JSON.stringify([...likes]))}catch{tell('本次打开期间可以保留喜欢的歌曲')}
 all('[data-do=like]').forEach(b=>heart(b,current));
 if(tab==='saved'){drawShelf();bag=[]}
 else all('[data-like="'+i+'"]').forEach(b=>heart(b,i));
}
function meter(){
 all('[data-track]').forEach(row=>{
 const i=+row.dataset.track,on=i===current;
 row.classList.toggle('ison',on);
 row.querySelector('.num').innerHTML=(on&&isPlaying()?'<span class="meter"><i></i><i></i><i></i><i></i></span>':'<span>'+songs[i].no+'</span>')+icon(on&&isPlaying()?'pause':'play');
 row.querySelector('.soundpick').setAttribute('aria-label',(on&&isPlaying()?'暂停':'播放')+songs[i].name);
 });
}
function drawShelf(){
 const ids=songs.map((t,i)=>i).filter(i=>tab!=='saved'||likes.has(i));
 const length=Math.round(ids.reduce((total,i)=>total+songs[i].len,0));
 $('count').textContent=tab==='videos'?'12 支 MV':ids.length+' 首'+(ids.length?' · '+time(length):'');
 all('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 const box=$('shelf');box.className=tab==='videos'?'tiles':'';
 box.innerHTML=ids.map(i=>{
 const t=songs[i],clock=time(Math.round(t.len));
 if(tab==='videos')return '<button class="clip" data-video="'+i+'" aria-label="观看'+t.name+'完整版 MV"><span class="frame"><img alt="" class="poster" src="'+art(t)+'" loading="lazy"><span class="clipPlay">'+icon('play')+'</span><time>'+clock+'</time></span><span class="clipName"><small>'+t.no+'</small>'+t.name+'</span></button>';
 return '<div class="track" data-track="'+i+'"><button class="soundpick" data-song="'+i+'"><span class="num"></span><img src="'+art(t)+'" alt="" class="thumb" loading="lazy"><span>'+t.name+'</span>'+(i===0?'<em class="flag">主打曲</em>':'')+'</button><a class="readSong" href="songs/'+t.no+'/" aria-label="《'+t.name+'》歌词与故事">歌词</a><button class="filmBtn" data-video="'+i+'" aria-label="观看'+t.name+'的 MV"><span>'+icon('play')+'MV</span></button><button class="like" data-like="'+i+'"></button><span class="len">'+clock+'</span></div>'
 }).join('')||'<div class="empty"><p>还没有喜欢的歌</p>点一下歌名旁的爱心，就能把它留在这里。<button data-tab="tracks">去听专辑</button></div>';
 all('[data-like]').forEach(b=>heart(b,+b.dataset.like));meter();
}
const albumTitle=document.title;
function state(){
 document.title=isPlaying()?now().name+' · Wilson 冠尊':albumTitle;
 document.body.classList.toggle('playing',isPlaying());
 const leadActive=current===0&&isPlaying();
 $('start').innerHTML=icon(leadActive?'pause':'play')+(leadActive?'暂停《我等》':'播放《我等》');
 all('[data-do="play"]').forEach(b=>{b.innerHTML=icon(isPlaying()?'pause':'play');b.setAttribute('aria-label',isPlaying()?'暂停':'播放')});
 if('mediaSession' in navigator)navigator.mediaSession.playbackState=isPlaying()?'playing':'paused';
 meter();
}
function changeMode(m,announce=true){
 mode=m;bag=[];history=[];
 all('.mode').forEach(b=>{b.innerHTML=icon(symbols[mode]);b.setAttribute('aria-label',modes[mode]+'，点击切换');b.setAttribute('aria-pressed',mode!==0);b.title=modes[mode]});
 if(announce)tell(modes[mode]);
}
function choices(){
 const picks=songs.map((s,i)=>i);return tab==='saved'&&likes.size&&likes.has(current)?picks.filter(i=>likes.has(i)):picks
}
function step(delta,auto=false){
 const pool=choices(),pos=pool.indexOf(current);
 let n=pool[(pos+delta+pool.length)%pool.length];
 if(auto&&mode===0&&pos===pool.length-1){state();return}
 if(auto&&mode===2)n=current;
 if(mode===3&&pool.length>1){
  if(delta<0)n=history.pop()??n;
  else{
   if(!bag.length)bag=pool.filter(i=>i!==current);
   history.push(current);n=bag.splice(Math.floor(Math.random()*bag.length),1)[0]
  }
 }
 load(n,media,0,true);
}
function updateDetails(){
 const t=now();$('song').textContent=$('tsong').textContent=t.name;
 $('thumb').src=$('bigArt').src=art(t);
 all('.duration').forEach(n=>n.textContent=time(Math.round(t.len)));
 all('.seek').forEach(b=>b.max=t.len);
 all('[data-do=like]').forEach(b=>heart(b,current));
 if('mediaSession' in navigator && 'MediaMetadata' in window){
 try{navigator.mediaSession.metadata=new MediaMetadata({title:t.name,artist:'Wilson 冠尊',album:'我等 · Wilson 1st EP',artwork:[{src:'art/sleeve.jpg',type:'image/jpeg',sizes:'800x800'}]})}catch{}
 }
 list.innerHTML=lyrics[t.name].map(([s,e,l],i)=>'<button data-at="'+s+'" data-line="'+i+'"></button>').join('');
 Array.from(list.children).forEach((b,i)=>b.textContent=lyrics[t.name][i][2]);
 follow();active=-2;
}
function centerLine(smooth=true){
 const el=list.children[Math.max(0,active)];
 if(!el||manual||media===v||!stage.open)return;
 const offset=el.offsetTop+el.offsetHeight/2-list.clientHeight/2;
 list.scrollTo({top:Math.max(0,offset),behavior:motion.matches||!smooth?'instant':'smooth'})
}
function lightLine(force=false){
 if(!stage.open||media===v)return;
 const rows=lyrics[now().name],at=media.currentTime+.07;
 let i=rows.length-1;while(i>=0&&rows[i][0]>at)i--;
 if(i===active&&!force)return;
 list.querySelector('.lit')?.classList.remove('lit');active=i;
 if(i>=0)list.children[i].classList.add('lit');
 centerLine(!force)
}
function follow(){manual=false;clearTimeout(moveTimer);$('follow').hidden=true;lightLine(true)}
function freeScroll(){manual=true;$('follow').hidden=false;clearTimeout(moveTimer);moveTimer=setTimeout(follow,4800)}
function tick(){
 const t=media.currentTime||0;
 all('.played').forEach(n=>n.textContent=time(t));
 all('.seek').forEach(r=>{
  r.value=t;r.style.setProperty('--amount',100*Math.min(1,t/now().len)+'%');r.setAttribute('aria-valuetext',time(t)+' / '+time(Math.round(now().len)))
 });
 lightLine()
}
function safePlay(){
 const id=request;
 if(media.error){const t=media.currentTime;load(current,media,t,true);return}
 const promise=media.play();
 if(promise)promise.catch(err=>{if(id!==request||err.name==='AbortError')return;state();tell(err.name==='NotAllowedError'?'请轻点播放继续':'暂时无法播放，请检查网络后重试')})
}
function load(i,m,at=0,play=true){
 const prior=media,id=++request,different=i!==current;
 prior.pause();media=m;current=i;
 if(m!==prior){prior.removeAttribute('src');prior.load()}
 const src=url(now(),m);
 if(m===v)v.poster=+now().n<=2?'art/stills/'+now().n+'.jpg':art(now());
 if(m.getAttribute('src')!==src||m.error){m.src=src;m.load()}
 const expected=Math.max(0,Math.min(now().len-.05,at));
 if(m.readyState>=1||expected>0)try{m.currentTime=expected}catch{}
 if(m.readyState<1&&expected>0)m.addEventListener('loadedmetadata',()=>{if(id===request&&Math.abs(m.currentTime-expected)>.55)m.currentTime=expected},{once:true});
 try{m.volume=vol}catch{}
 if(different)updateDetails();
 if(play)safePlay();
 state();tick();
}
function toggle(){if(isPlaying()){media.pause();return}if(!media.getAttribute('src'))load(current,media);else safePlay()}
function show(movie,i=current,play=movie||isPlaying()){
 const m=movie?v:a;
 if(!stage.open)stage.showModal();
 stage.classList.toggle('movie',movie);
 all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.view==='movie')===movie));
 if(media!==m||i!==current)load(i,m,i===current&&!media.ended?media.currentTime:0,play);
 else if(play&&!isPlaying())toggle();
 requestAnimationFrame(()=>{follow();lightLine(true)})
}
function collapse(){
 if(stage.open)stage.close();
 if(media===v)load(current,a,media.ended?0:media.currentTime,isPlaying());
}
function seek(t,start=false){
 if(!media.getAttribute('src'))load(current,media,t,start);
 else{media.currentTime=t;if(start&&!isPlaying())safePlay()}
 tick()
}
[a,v].forEach(m=>{
 for(const event of ['play','pause','playing','ended','error','timeupdate','seeked','loadedmetadata']){
  m.addEventListener(event,()=>{
   if(m!==media)return;
   if(event==='ended'&&m.ended){step(1,true);return}
   if(event==='error'&&m.error&&m.getAttribute('src'))tell('这首暂时无法载入，轻点播放可重试');
   if(['play','pause','playing','error'].includes(event))state();else tick()
  })
 }
});
function paper(content){
 $('sheet').innerHTML=content;sheet.showModal()
}
function share(){
 const title='我等 · Wilson 冠尊 · 1st EP',text='愿这十二首歌里，有一首刚好唱进你心里。';
 const url='https://guanzun.my/';
 if(!local&&navigator.share){
   navigator.share({title,text,url}).catch(e=>{if(e.name!=='AbortError')copyPanel()});return
 }
 copyPanel();
 function copyPanel(){
  const copy=local?title+'\n'+text:url;
  paper('<h2>分享专辑</h2><p>'+text+'</p><p class="by">'+(local?'这是本地预览。上线后，这里就可以直接分享收听网址。':'我等 · Wilson 冠尊 · 1st EP')+'</p><button id="copy" class="pill">'+(local?'复制赠言':'复制专辑网址')+'</button>');
  $('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(copy);$('copy').textContent='已复制'}
   catch{const msg=document.createElement('p');msg.textContent=copy;msg.style.overflowWrap='anywhere';$('copy').replaceWith(msg);const range=document.createRange();range.selectNodeContents(msg);window.getSelection().removeAllRanges();window.getSelection().addRange(range)}
  }
 }
}
const actions={
 play:toggle,prev:()=>step(-1),next:()=>step(1),like:()=>star(current),mode:()=>changeMode((mode+1)%4),video:()=>show(true)
};
function chooseTab(t){tab=t;bag=[];history=[];drawShelf()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const data=b.dataset;
 if(data.do){actions[data.do]();return}
 if(data.tab){chooseTab(data.tab);return}
 if(data.song!==undefined){
  const i=+data.song;
  if(current===i)toggle();else{bag=[];history=[];load(i,a)}
  return
 }
 if(data.video!==undefined){bag=[];history=[];show(true,+data.video);return}
 if(data.like!==undefined){star(+data.like);return}
 if(data.view){show(data.view==='movie',current,isPlaying()||!media.getAttribute('src'));return}
 if(data.at!==undefined){seek(+data.at,true);follow()}
});
$('start').onclick=()=>{changeMode(0,false);if(tab==='saved')chooseTab('tracks');if(current===0)toggle();else load(0,a)};
$('mix').onclick=()=>{if(tab==='saved')chooseTab('tracks');changeMode(3);step(1)};
$('words').onclick=$('open').onclick=()=>show(false);
$('back').onclick=collapse;
stage.oncancel=e=>{e.preventDefault();collapse()};
$('follow').onclick=follow;
['touchstart','wheel','pointerdown'].forEach(n=>list.addEventListener(n,freeScroll,{passive:true}));
window.addEventListener('resize',()=>{if(stage.open)centerLine(false)});
$('notes').onclick=()=>paper('<p class="by">'+now().no+' / 12</p><h2>'+now().name+'</h2><p>'+now().note+'</p><img src="sign.svg" alt="Wilson">');
$('letter').onclick=()=>paper('<h2>给收到这张卡的你</h2><p>我把《我等》放在第一首，想送给那个曾经认真等过一个人的你。</p><p>有些写给妈妈，有些写给多年没见的朋友。还有一首，写给那个骑着单车，以为一条小路就能通往全世界的少年。</p><p>谢谢你，愿意把一点时间留给我的第一张专辑。听到哪一首想起了谁，就给他打个电话吧。</p><img src="sign.svg" alt="Wilson">');
$('close').onclick=()=>sheet.close();
sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
$('share').onclick=share;
all('.seek').forEach(r=>r.addEventListener('input',()=>seek(+r.value)));
function volume(value){
 vol=value;
 for(const m of [a,v]){m.muted=vol===0;try{m.volume=vol}catch{}}
 $('volume').value=vol;$('volume').style.setProperty('--amount',vol*100+'%');
 $('mute').innerHTML=icon(vol?'volume':'mute');$('mute').setAttribute('aria-label',vol?'静音':'取消静音')
}
let prevVol=1;
$('volume').oninput=e=>volume(+e.target.value);
$('mute').onclick=()=>{if(vol)prevVol=vol;volume(vol?0:prevVol)};
$('full').onclick=async()=>{
 try{
  if(v.webkitEnterFullscreen&&!v.requestFullscreen){v.webkitEnterFullscreen();return}
  v.controls=true;await v.requestFullscreen()
 }catch{v.controls=false;try{v.webkitEnterFullscreen()}catch{tell('请将手机横放观看')}}
};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)v.controls=false});
document.addEventListener('keydown',e=>{
 if(sheet.open||e.target.matches('input,button')||document.fullscreenElement)return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();seek(Math.max(0,Math.min(now().len,media.currentTime+(e.code==='ArrowLeft'?-5:5))))}
});
if('mediaSession' in navigator){
 for(const [name,handler] of Object.entries({play:()=>!isPlaying()&&toggle(),pause:()=>media.pause(),nexttrack:actions.next,previoustrack:actions.prev,seekto:d=>seek(d.seekTime)})){
  try{navigator.mediaSession.setActionHandler(name,handler)}catch{}
 }
}
drawShelf();changeMode(0,false);updateDetails();tick();state();
})();
