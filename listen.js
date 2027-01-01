(()=>{
 const D=document, nodes=Array.from(D.querySelectorAll('video,audio'));
 const records=new WeakMap();
 function metric(el,name){
  const id=(el.getAttribute('src')||'').match(/(\d+)\.(m4a|mp4)/)?.[1];
  if(!id)return;
  const track=window.ALBUM?.find(t=>t.n===id)?.name||D.body.dataset.song;
  if(!track)return;
  (window.dataLayer=window.dataLayer||[]).push({event:name,track_name:track,media_type:el.tagName==='AUDIO'?'song':'mv',position_seconds:Math.floor(el.currentTime||0)})
 }
 for(const m of nodes){
  m.addEventListener('loadstart',()=>records.delete(m));
  m.addEventListener('playing',()=>{
   if(!records.has(m)){records.set(m,{elapsed:0,last:m.currentTime,logged:false});metric(m,'track_start')}
  });
  const reset=()=>{const s=records.get(m);if(s)s.last=m.currentTime};
  m.addEventListener('seeked',reset);m.addEventListener('seeking',reset);
  m.addEventListener('timeupdate',()=>{
   const s=records.get(m);if(!s||s.logged||m.seeking||m.paused)return;
   const delta=m.currentTime-s.last;
   if(delta>=0&&delta<2)s.elapsed+=delta;
   s.last=m.currentTime;
   if(s.elapsed>=30){s.logged=true;metric(m,'listen_30s')}
  });
  m.addEventListener('ended',()=>{metric(m,'track_complete');records.delete(m)},{capture:true})
 }
 if(!D.body.classList.contains('single'))return;
 const a=D.querySelector('audio'),v=D.querySelector('video'),lines=[...D.querySelectorAll('[data-time]')];
 let active,playingEl,hilite;
 function light(el){
  let last;
  for(const b of lines){if(+b.dataset.time>el.currentTime+.05)break;last=b}
  if(last===hilite)return;
  hilite?.classList.remove('active');last?.classList.add('active');hilite=last
 }
 for(const m of [a,v]){
  m.addEventListener('play',()=>{
   const other=m===v?a:v;
   if(!other.paused)other.pause();
   if(playingEl&&playingEl!==m&&other.currentTime>0&&!other.ended&&!m.seeking)m.currentTime=other.currentTime;
   active=m;playingEl=m;light(m)
  });
  m.addEventListener('timeupdate',()=>{if(active===m)light(m)});
  m.addEventListener('seeking',()=>{if(!playingEl||playingEl.paused)light(m)});
 }
 lines.forEach(b=>b.addEventListener('click',()=>{
  active=a;playingEl=a;v.pause();a.currentTime=+b.dataset.time;
  a.play().catch(()=>status('请点播放器继续收听'));light(a)
 }));
 function status(str){const out=D.getElementById('copyPlace');out.textContent=str;out.hidden=false;setTimeout(()=>out.hidden=true,3700)}
 D.getElementById('sendLink').addEventListener('click',async()=>{
  const url=D.querySelector('link[rel=canonical]').href;
  try{if(navigator.share){await navigator.share({title:D.title,url})}
  else{await navigator.clipboard.writeText(url);status('已复制这首歌的网址')}}catch(e){if(e.name!=='AbortError')status(url)}
 })
})();
