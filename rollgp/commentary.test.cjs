const fs=require('fs'),vm=require('vm'),assert=require('assert');
const path=require('path');process.chdir(__dirname);
let seed=126397;const math=Object.create(Math);math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const ctx=vm.createContext({console,Math:math});vm.runInContext(fs.readFileSync('engine.js','utf8')+'\n'+fs.readFileSync('commentary.js','utf8'),ctx);
const results=vm.runInContext(`(()=>{
 let reports=[];
 for(let map=0;map<7;map++)for(let count of [2,8,40]){
 const names=Array.from({length:count},(_,i)=>'선수'+(i+1)),r=new Race(names,map),c=new RaceCommentary(r),variants=map===0&&count===8?['core','decisive','off'].map(mode=>({mode,c:new RaceCommentary(r),messages:[]})):[];c.begin();for(const v of variants)v.c.begin();let messages=[],last=-99,dt=.05;
 for(let i=0;i<6000&&r.done.length<count;i++){for(let j=0;j<Math.round(r.pace*dt/.01);j++){if(r.done.length===count)break;r.step(.01);c.observe(.01);for(const v of variants)v.c.observe(.01);}
 const e=c.tick(dt);if(e){if(c.wall-last<.75)throw Error('too many messages');last=c.wall;let text=e.tokens.map(x=>x.text).join('');if(/undefined|Infinity|NaN|\\{[a-z]+\\}/.test(text))throw Error(text);messages.push(e.type);}
 for(const v of variants){const e=v.c.tick(dt,v.mode);if(e)v.messages.push(e.type);}
 }
 if(r.done.length!==count)throw Error('not finished '+map+' '+count);
 let awards=c.awards();if(new Set(awards.map(x=>x.id)).size!==awards.length||awards.length>3)throw Error('awards');if(!messages.length)throw Error('no messages');
 for(const v of variants){if(v.mode==='off'&&v.messages.length)throw Error('off emitted commentary');if(v.mode==='decisive'&&v.messages.some(t=>!['final','win','winBack','close','comeback'].includes(t)))throw Error('decisive mode emitted ordinary event');if(v.mode==='core'&&v.messages.some(t=>!['start','lead','rise','comeback','duel','recover','hit','final','win','winBack','close'].includes(t)))throw Error('core mode emitted low-priority event');if(v.mode!=='off'&&!v.messages.length)throw Error('mode silent');if(v.c.stats.size!==count||v.c.finished!==count)throw Error('telemetry missing');}
 if(variants.length)reports.push({modeCheck:variants.map(v=>({mode:v.mode,count:v.messages.length,types:v.messages}))});
 reports.push({map,count,time:Math.round(c.wall),messages:messages.length,types:[...new Set(messages)],awards:awards.length});
 }
 return reports;
})()`,ctx);console.log(JSON.stringify(results,null,2));

