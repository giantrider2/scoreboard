const soundBank={},pending={},channels=[],getLevel=()=>mute?0:Number($('fx').value)/100
let musicNode,fxNode,master,voice,currentTrack='',pos=0,started=0,fast=false,lastHit=-1
async function sample(id){
 if(!ac)return
 if(!pending[id])pending[id]=fetch(id+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>soundBank[id]=b).catch(()=>{delete pending[id]})
 return pending[id]
}
function boot(){
 if(ac){ac.resume();return}
 if(!window.AudioContext)return
 ac=new AudioContext();master=ac.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=8;master.connect(ac.destination)
 musicNode=ac.createGain();fxNode=ac.createGain();musicNode.connect(master);fxNode.connect(master);volume();ac.resume();sample(m);sample('win');sample('sfx')
}
function volume(){
 $('sound').innerHTML=icon(mute?'mute':'sound')
 if(ac){musicNode.gain.setTargetAtTime(mute?0:$('music').value/100,ac.currentTime,.04);fxNode.gain.setTargetAtTime(getLevel(),ac.currentTime,.025)}
}
function stopAudio(pause=false){
 currentTrack='';if(voice){
 if(pause)pos+=(ac.currentTime-started)*voice.playbackRate.value
 voice.stop();voice=null}
 if(!pause){fast=false;pos=0}
 channels.splice(0).forEach(o=>{try{o.stop()}catch{}})
}
async function music(id){
 if(!ac)return
 let tag=currentTrack=Symbol(),buf=await sample(id)
 if(currentTrack!==tag||!buf)return
 if(voice)voice.stop()
 voice=ac.createBufferSource();voice.buffer=buf;voice.loop=id!=='win'
 if(voice.loop){
 let fade=Math.floor(.17*buf.sampleRate)
 if(!buf.blended){
 for(let ch=0;ch<buf.numberOfChannels;ch++){let d=buf.getChannelData(ch);for(let j=0;j<fade;j++){let v=j/fade;d[d.length-fade+j]=d[d.length-fade+j]*(1-v)+d[j]*v}}
 buf.blended=true}
 voice.loopStart=.17;voice.loopEnd=buf.duration
 }
 voice.playbackRate.value=fast?1.085:1;voice.connect(musicNode);started=ac.currentTime;voice.start(0,pos%buf.duration)
}
function tension(){
 if(fast||!ac||!voice)return
 fast=true;pos+=ac.currentTime-started;started=ac.currentTime
 voice.playbackRate.setTargetAtTime(1.085,started,.38)
 impact(3,1.2,true)
}
function track(o){channels.push(o);o.onended=()=>{let i=channels.indexOf(o);if(i>=0)channels.splice(i,1)}}
function impact(idx,level,important=false){
 if(!ac||!soundBank.sfx||mute||channels.length>7)return
 let t=ac.currentTime;if(!important&&t-lastHit<.12)return
 lastHit=t
 let sound=ac.createBufferSource(),amp=ac.createGain();sound.buffer=soundBank.sfx
 sound.playbackRate.value=(.91+Math.random()*.18)*(idx===4?1.45:1)
 amp.gain.setValueAtTime(level*.61,t);amp.gain.setTargetAtTime(.0001,t+.22,.052)
 sound.connect(amp).connect(fxNode);track(sound);sound.start(t,[0,1.86,3.98,6.06,1.86][idx],.54)
 if(important){musicNode.gain.cancelScheduledValues(t);musicNode.gain.setTargetAtTime($('music').value*.004,t,.025);musicNode.gain.setTargetAtTime($('music').value*.01,t+.22,.2)}
}
function beep(f,len=.09,delay=0){
 if(!ac||mute)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(fxNode);track(o);o.start(t);o.stop(t+len)
}
