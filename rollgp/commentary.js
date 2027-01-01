/* JUNLAB LIVE — read-only race telemetry, independent of the physics engine. */
(function(root){
'use strict';
const lines={
 start:['{n} 출발! 마지막까지 결과는 알 수 없습니다.','{n}, 첫 발걸음부터 경쾌합니다!','{n}, 이제 본격적인 레이스입니다!','{n}도 결승선을 향해 출발했습니다!','{n}의 레이스가 시작됩니다.','{n}을 포함한 모든 선수에게 기회가 있습니다!'],
 lead:['{n}, 선두를 빼앗습니다!','{n}이 순위표 맨 위에 올라섭니다!','새로운 선두는 {n}!','{n}, 이제 가장 앞에 있습니다!','{n}이 앞자리를 차지합니다.','선두의 이름이 바뀌었습니다. {n}!'],
 rise:['{n}, 순식간에 {g}계단 상승!','{n}이 {g}자리를 올라왔습니다!','{n}, 추격에 불이 붙었습니다. {g}계단 상승!','순위표를 보세요. {n}, {g}계단 상승!','{n}, 기회를 놓치지 않고 {g}계단 전진!','{n}의 역습! {g}계단 올라갑니다.'],
 comeback:['{n}, 한때 {w}위였습니다. 지금은 {r}위!','{n}의 추격이 결실을 맺습니다. {w}위에서 {r}위!','{n}, 포기하지 않고 {w}위에서 {r}위까지!','이 레이스의 반전! {n}, {w}위에서 {r}위!','{n}, 순위표를 뒤집고 있습니다. 현재 {r}위!','{n}, 뒤쪽에서 이어진 추격이 어느새 {r}위입니다.'],
 duel:['{n}과 {b}, 선두권에서 바짝 붙었습니다!','{n}과 {b}의 접전! 다음 장애물이 관건입니다.','{n}, 바로 뒤에 {b}가 있습니다!','{n}과 {b}, 어느 쪽이 먼저 빠져나갈까요?','{n}과 {b}, 순위가 언제든 바뀔 수 있는 거리!','{n}과 {b}의 격차가 아주 작습니다.'],
 solo:['{n}, 두 번째 선수와 거리를 벌립니다!','{n}의 독주! 뒤에서는 추격전이 계속됩니다.','{n}, 앞쪽에 여유 공간이 생겼습니다.','{n}, 선두에서 차이를 만들어 냅니다!','{n}, 현재 한발 크게 앞서 있습니다.','{n}, 추격자들과 간격을 넓혔습니다!'],
 hit:['{n}, 큰 충돌! 다시 방향을 잡습니다.','아이고, {n}에게 큰 반동이 발생했습니다!','{n}, 장애물의 반격을 받습니다!','{n}, 이번 장애물과 제대로 만났습니다.','{n}, 예상 밖의 방향으로 튕겨 나갑니다!','{n}, 물리 법칙과 잠시 협상 중입니다.'],
 stuck:['{n}, 이 구간에서 잠시 발이 묶였습니다.','{n}, 다음 움직임을 기다리고 있습니다.','{n}, 쉽지 않은 관문을 만났습니다.','{n}, 잠깐의 정체! 기회는 아직 있습니다.','{n}, 이 구간을 어떻게 빠져나갈까요?','{n}, 장애물이 길을 쉽게 내주지 않네요.'],
 recover:['{n}, 정체를 벗어나 다시 전진합니다!','{n}, 드디어 길을 찾았습니다!','{n}, 다시 결승선을 향해 움직입니다.','{n}, 멈췄던 레이스가 다시 이어집니다!','{n}, 답답했던 구간을 벗어납니다.','{n}, 다시 속도를 올릴 기회입니다!'],
 tail:['{n}, 아직 레이스는 끝나지 않았습니다.','{n}, 뒤쪽에서도 끝까지 달립니다.','{n}에게도 반전의 기회가 남아 있습니다.','{n}, 자신의 경로를 따라 전진 중입니다.','{n}, 마지막까지 지켜봐야 합니다.','{n}, 이제 남은 구간이 승부처입니다.'],
 final:['{n}, 결승 직전 마지막 관문에 들어갑니다!','{n}, 결승선이 눈앞입니다. 아직 안심할 수 없습니다!','{n}, 마지막 장애물 앞에서 승부를 봅니다!','{n}, 이제 단 한 번의 반동도 중요합니다.','{n}, 결승까지 얼마 남지 않았습니다!','{n}, 마지막 관문이 순위를 결정합니다!'],
 win:['{n}, 가장 먼저 결승선을 넘었습니다!','오늘의 첫 완주자는 {n}!','{n}, 이 경기의 레이스 우승입니다!','결승선을 통과한 첫 선수, {n}!','{n}, 마지막 관문까지 통과해 1위입니다!','{n}, 치열한 레이스 끝에 첫 번째로 도착!'],
 winBack:['{n}, 한때 {w}위에서 결국 우승까지!','{n}, {w}위에서 1위로! 대역전극입니다!','꼬였던 레이스를 뒤집은 {n}, 우승입니다!','{n}, 포기하지 않은 추격의 결말은 1위!','{n}, {w}위였던 선수가 첫 번째로 결승선을 넘습니다!','{n}, 오늘의 역전승을 완성합니다!'],
 finish:['{n}, {r}위로 결승선을 통과합니다!','{n}, 완주 성공! 최종 {r}위입니다.','{n}, 마지막 관문 통과! {r}위로 마칩니다.','{n}의 레이스가 {r}위로 끝났습니다.','{n}, 결승선 도착! 기록은 {r}위.','{n}, 끝까지 달려 {r}위로 완주합니다.'],
 close:['{n}과 {b}, 간발의 차이로 완주했습니다!','{n}과 {b}, 결승 기록 차이가 0.3초도 안 됩니다!','{n}과 {b}, 마지막 순간까지 접전이었습니다!','{n}과 {b}, 아주 근소한 기록 차이입니다!','{n}과 {b}, 결승선의 아주 작은 차이!','{n}과 {b}, 눈 깜빡할 사이에 연달아 골인!'],
 pack:['{n} 주변에 선수들이 몰렸습니다.','{n}과 주변 선수들, 좁은 구간에서 대혼전!','{n} 주변은 지금 치열한 자리 경쟁 중입니다.','{n}, 여럿이 함께 뭉쳐 이동합니다.','{n} 주변의 선수들이 한꺼번에 몰립니다.','{n}, 이 밀집 구간에서 누가 먼저 빠져나갈까요?']
};
const mapLines=[
 ['톱니 공장','톱니와 프레스 사이','기계 장치가 가득한 공장','기계식 관문','공장의 마지막 출구'],
 ['아틀란티스','물속 장애물','수중 경로','해저 관문','아틀란티스의 출구'],
 ['용암섬','용암섬 장애물','섬의 굴곡진 길','뜨거운 관문','용암섬의 출구'],
 ['우주','우주 장애물','우주 항로','우주 관문','우주 미아 구출의 마지막 구간'],
 ['디저트 왕국','디저트 장애물','달콤한 왕국의 경로','왕국의 관문','디저트 왕국의 출구'],
 ['오로라 빙하','빙하 장애물','긴 빙하 코스','빙하의 관문','오로라 빙하의 출구'],
 ['달빛 대숲','대숲 장애물','달빛 아래 긴 경로','대숲의 관문','달빛 대숲의 출구']
];
const mapTemplates=['{n}, {place}의 레이스가 계속됩니다!','{n}, {route}를 지나고 있습니다.','{n}, {path}를 따라 앞으로 나아갑니다!','{n}, {gate} 통과를 향해 달립니다.','{n}, {exit}까지 끝까지 지켜봐야 합니다.'];
const prefixes=['','지금! ','중계석에서 주목합니다. ','자, '];
const ordered=r=>r.ps.slice().sort((a,b)=>(a.rank||Infinity)-(b.rank||Infinity)||b.y-a.y||a.id-b.id);
class RaceCommentary{
 constructor(race){this.race=race;this.wall=0;this.nextSample=0;this.nextLine=1.5;this.lastLine=-99;this.serial=0;this.variantOffset=Math.floor((race.seed||0)*1000);this.seen=new Set();this.pending=[];this.finished=0;this.started=false;this.stats=new Map(race.ps.map(p=>[p.id,{p,rank:0,worst:0,best:Infinity,rises:0,hits:0,lastHit:0,lastHitWall:-99,blocked:false,blockedTime:0,leadTime:0,mentions:0,lastMention:-99,lateRank:null,lateGain:0,comeback:0}]));}
 observe(dt){if(!this.started)return;const r=this.race;
  for(const p of r.ps){const s=this.stats.get(p.id);if(p.hit>s.lastHit){s.lastHit=p.hit;if(r.t-p.hit<.1&&r.t-s.lastHitWall>.65){s.lastHitWall=r.t;if(Math.abs((p.prevV||0)-p.v)>=150&&!p.rank){s.hits++;this.offer('hit',p,30,{once:false});}}}
   if(!p.rank&&r.t-p.last>3.2){s.blockedTime+=dt/r.pace;if(!s.blocked){s.blocked=true;this.offer('stuck',p,43);}}
   else if(s.blocked&&!p.rank){s.blocked=false;this.offer('recover',p,53);}
  }
 }
 begin(){this.started=true;}
 offer(type,p,priority,extra={}){if(!p)return;const key=type+':'+p.id+(extra.b?':'+extra.b.id:'');if(extra.once!==false&&this.seen.has(key))return;let old=this.pending.find(e=>e.key===key);if(old){old.at=this.wall;old.priority=priority;Object.assign(old,extra);return;}this.pending.push({type,p,priority,key,at:this.wall,...extra});if(this.pending.length>100)this.pending.splice(0,this.pending.length-100);}
 sample(){const r=this.race,o=ordered(r),live=o.filter(p=>!p.rank),n=o.length,first=live[0],second=live[1];
  for(let i=0;i<n;i++){let p=o[i],s=this.stats.get(p.id),rank=i+1,prev=s.rank;
   if(this.wall>=2){if(prev){let gain=prev-rank;if(gain>0&&!p.rank){s.rises+=gain;if(gain>=2)this.offer('rise',p,56,{g:gain,r:rank});}s.worst=Math.max(s.worst,rank);s.best=Math.min(s.best,rank);}else{s.worst=rank;s.best=rank;}
   s.comeback=Math.max(s.comeback,s.worst-rank);
   if(s.worst-rank>=Math.max(2,Math.ceil(n*.3))&&!p.rank)this.offer('comeback',p,70,{w:s.worst,r:rank});}
   if(!p.rank&&p.y>=r.height*.76&&s.lateRank===null)s.lateRank=rank;
   if(s.lateRank!==null)s.lateGain=Math.max(s.lateGain,s.lateRank-rank);
   if(this.wall>=2&&prev&&rank===1&&prev!==1&&!p.rank)this.offer('lead',p,78);
   if(rank===1&&!p.rank)s.leadTime+=.3;
   s.rank=rank;
  }
  if(!this.opened&&this.wall>=1.2){this.opened=true;this.offer('start',o[0],90);}
  if(first&&first.y>=r.height-720)this.offer('final',first,88);
  if(first&&second&&!r.done.length&&this.wall>3){let gap=first.y-second.y;if(gap<90)this.offer('duel',first,56,{b:second});if(gap>420)this.offer('solo',first,52);}
  for(const p of live){if(this.wall>4&&live.filter(q=>q!==p&&Math.abs(q.y-p.y)<85&&Math.abs(q.x-p.x)<170).length>=2)this.offer('pack',p,35);}
  if(first&&this.wall>5){const p=live[live.length-1];if(live.length>=3)this.offer('tail',p,30);for(const q of live)if(q.y>r.height*.25&&q.y<r.height*.85)this.offer('map',q,36);}
  this.arrivals();
 }
 arrivals(){const r=this.race;
  while(this.finished<r.done.length){let p=r.done[this.finished++],s=this.stats.get(p.id),prev=r.done[p.rank-2];s.rank=p.rank;s.best=Math.min(s.best,p.rank);s.comeback=Math.max(s.comeback,s.worst-p.rank);if(s.lateRank!==null)s.lateGain=Math.max(s.lateGain,s.lateRank-p.rank);
   if(p.rank===1)this.offer(s.worst>=3?'winBack':'win',p,120,{w:s.worst,urgent:true});
   else if(prev&&(p.time-prev.time)/r.pace<=.3)this.offer('close',p,93,{b:prev,urgent:false});
   else this.offer('finish',p,68,{r:p.rank});
  }
 }
 tick(dt,mode='rich'){if(!this.started)return null;this.wall+=dt;if(this.wall>=this.nextSample){this.sample();this.nextSample=this.wall+.3;}else this.arrivals();
  this.pending=this.pending.filter(e=>this.wall-e.at<(e.urgent?6:3.6)&&this.valid(e));
  if(mode==='off'){this.pending.length=0;return null;}
  const gap=mode==='decisive'?8:mode==='core'?5.4:0;
  const allowed=e=>mode==='rich'||(mode==='core'?['start','lead','rise','comeback','duel','recover','hit','final','win','winBack','close'].includes(e.type):['final','win','winBack','close'].includes(e.type)||(e.type==='comeback'&&e.w-e.r>=Math.max(3,Math.ceil(this.stats.size*.4))&&e.r<=3));
  let choices=this.pending.filter(e=>allowed(e)&&(e.urgent?this.wall-this.lastLine>=.8:this.opened&&this.wall>=Math.max(this.nextLine,this.lastLine+gap)));
  if(!choices.length)return null;
  if(choices.some(e=>e.urgent))choices=choices.filter(e=>e.urgent);else if(choices.some(e=>e.type==='start'))choices=choices.filter(e=>e.type==='start');else if(choices.some(e=>e.priority>=88))choices=choices.filter(e=>e.priority>=88);else {const fresh=choices.filter(e=>this.wall-this.stats.get(e.p.id).lastMention>=8);if(fresh.length)choices=fresh;}choices.sort((a,b)=>this.score(b)-this.score(a));let e=choices[0],s=this.stats.get(e.p.id);this.pending=this.pending.filter(q=>q!==e);if(e.once!==false)this.seen.add(e.key);s.mentions++;s.lastMention=this.wall;if(e.b){const other=this.stats.get(e.b.id);other.mentions++;other.lastMention=this.wall;}
  this.lastLine=this.wall;this.nextLine=this.wall+(e.urgent?3.2:3.3+(this.serial%3)*.35);return this.message(e);
 }
 valid(e){let p=e.p,s=this.stats.get(p.id);switch(e.type){case 'lead':return !p.rank&&s.rank===1;case 'rise':return !p.rank&&s.rank<=e.r;case 'comeback':return !p.rank&&s.worst-s.rank>=2;case 'duel':return !p.rank&&!e.b.rank&&s.rank===1&&Math.abs(p.y-e.b.y)<120;case 'solo':return !p.rank&&s.rank===1&&ordered(this.race)[1]?.y<p.y-360;case 'hit':return !p.rank;case 'stuck':return !p.rank&&s.blocked;case 'recover':return !p.rank&&!s.blocked;case 'tail':return !p.rank&&s.rank>=this.stats.size-1;case 'pack':return !p.rank&&this.race.ps.filter(q=>q!==p&&!q.rank&&Math.abs(q.y-p.y)<100&&Math.abs(q.x-p.x)<190).length>=2;case 'map':return !p.rank;case 'final':return !p.rank;default:return true;}}
 score(e){const s=this.stats.get(e.p.id);return e.priority+Math.max(0,16-s.mentions*7)-(this.wall-s.lastMention<7?19:0);}
 message(e){let s=this.stats.get(e.p.id),t=e.type,i=(this.serial++)+this.variantOffset,source=t==='map'?mapTemplates:lines[t],template=source[i%source.length],map=mapLines[this.race.map]||mapLines[0],values={n:e.p.name,b:e.b?.name,g:e.g,w:e.w??s.worst,r:t==='comeback'?s.rank:e.r??s.rank,place:map[0],route:map[1],path:map[2],gate:map[3],exit:map[4]};
  // Tokenized presentation: names are never inserted as HTML.
  const tokens=(prefixes[Math.floor(i/source.length)%prefixes.length]+template).split(/(\{[a-z]+\})/g).filter(Boolean).map(part=>{const k=part.match(/^\{([a-z]+)\}$/)?.[1];return k?{text:String(values[k]),id:k==='n'?e.p.id:k==='b'?e.b?.id:undefined}:{text:part};});
  return {tokens,important:e.priority>=88,type:t,id:e.p.id};
 }
 awards(){this.arrivals();const all=[...this.stats.values()],out=[],used=new Set();const award=(title,metric,threshold,detail)=>{let a=all.filter(s=>!used.has(s.p.id)&&metric(s)>=threshold).sort((a,b)=>metric(b)-metric(a)||a.p.rank-b.p.rank)[0];if(a){used.add(a.p.id);out.push({title,id:a.p.id,name:a.p.name,detail:detail(a)});}};
  award('역전의 명수',s=>s.worst-s.p.rank,2,s=>s.worst+'위 → '+s.p.rank+'위');
  award('막판 스퍼트',s=>s.lateRank===null?0:s.lateRank-s.p.rank,2,s=>s.lateRank+'위 → '+s.p.rank+'위');
  award('폭풍 추격상',s=>s.rises,3,s=>'누적 순위 상승 '+s.rises+'계단');
  award('불굴의 레이서',s=>s.hits,3,s=>'큰 반동 '+s.hits+'회 극복');
  award('독주의 제왕',s=>s.leadTime,3,s=>'선두 유지 약 '+Math.round(s.leadTime)+'초');
  return out.slice(0,3);
 }
}
root.RaceCommentary=RaceCommentary;
})(typeof window!=='undefined'?window:globalThis);

