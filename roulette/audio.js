const sound=(()=>{
 const music=document.getElementById('music'),fx=document.getElementById('fx'),mute=document.getElementById('mute');
 let ctx,bed,effects,muted=false,started=false,loop,duckUntil=0;
 const buffers={};
 try{
   const saved=JSON.parse(localStorage.getItem('pop-volume')||'null');
   if(saved){music.value=saved.music;fx.value=saved.fx;muted=saved.muted}
 }catch{}
 function levels(){
   mute.textContent=muted?'소리 켜기':'전체 음소거';
   mute.setAttribute('aria-pressed',String(muted));
   for(const el of [music,fx])el.nextElementSibling.textContent=el.value+'%';
   if(!ctx)return;
   const now=ctx.currentTime;
   const m=muted?0:music.value/100;
   bed.gain.cancelScheduledValues(now);
   bed.gain.setTargetAtTime(now<duckUntil?m*.33:m,now,.06);
   if(now<duckUntil)bed.gain.setTargetAtTime(m,duckUntil,.22);
   effects.gain.setTargetAtTime(muted?0:fx.value/100,now,.012);
 }
 function play(name,delay=0,rate=1,volume=1){
   if(!ctx||!buffers[name]||muted||document.hidden)return;
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=buffers[name];src.playbackRate.value=rate;gain.gain.value=volume;
   src.connect(gain).connect(effects);src.start(ctx.currentTime+delay);return src;
 }
 function background(){
   if(!started||loop||!buffers.music||document.hidden)return;
   loop=ctx.createBufferSource();loop.buffer=buffers.music;loop.loop=true;loop.connect(bed);loop.start();
 }
 function init(){
   if(ctx)return;
   try{
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     bed=ctx.createGain();effects=ctx.createGain();bed.connect(ctx.destination);effects.connect(ctx.destination);
     levels();
     for(const name of ['tick','win','minus','swap','fanfare','music']){
       fetch('./'+name+(name==='tick'?'.wav':'.mp3')).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buf=>{buffers[name]=buf;background()}).catch(()=>{});
     }
   }catch{mute.textContent='소리 지원 안 됨'}
 }
 function enable(){if(!ctx)return;started=true;ctx.resume().catch(()=>{});background()}
 function change(){levels();enable();try{localStorage.setItem('pop-volume',JSON.stringify({music:music.value,fx:fx.value,muted}))}catch{}}
 mute.onclick=()=>{muted=!muted;change()};
 music.oninput=fx.oninput=()=>{muted=false;change()};
 fx.onchange=()=>play('tick');
 document.addEventListener('visibilitychange',()=>{
   if(!ctx||!started)return;
   if(document.hidden)ctx.suspend().catch(()=>{});else enable()
 });
 levels();init();
 let victory;
 function spin(seconds){
   enable();if(!ctx)return;
   duckUntil=ctx.currentTime+seconds+1.3;levels()
 }
 function celebrate(){
   spin(4.5);victory=play(buffers.fanfare?'fanfare':'win')
 }
 function closeShow(){
   if(victory)victory.stop();victory=null;duckUntil=0;levels()
 }
 function tick(speed){play('tick',0,.86+.32*speed,.82-.39*speed)}
 function result(a){
   if(a.all){play('minus',0,.62);play('swap',.22,.78);return}
   if(a.reset){play('minus',0,.72);return}
   if(a.swap){play('swap');return}
   if(a.n<0){play('minus');return}
   if(a.n>0){play('win',0,a.n>=10?1.1:1);return}
   play('swap',0,1.4,.75)
 }
 return {spin,tick,celebrate,closeShow,result,exchange:()=>play('swap',0,1.25,.8)}
})();
