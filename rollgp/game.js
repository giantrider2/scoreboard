const $=s=>document.getElementById(s),namesBox=$('names'),maps=['톱니 공장','아틀란티스 대탈출','용암섬 대소동','우주 미아 구출작전','디저트 왕국','오로라 빙하','달빛 대숲'],colors=['#ffa644','#62dcda','#ff819a','#b7a0ff','#ffd841','#91dd61','#7dbfff','#f5c69c'],pal=[['#173044','#25475b','#ffb332','#49d8cf'],['#074376','#1699b3','#72f4fd','#ff9885'],['#451e33','#803836','#ff7433','#ffce43'],['#19153c','#39316a','#bd91ff','#46dbff'],['#71356b','#bf5786','#ffbcde','#83f8d3'],['#0b2749','#165fa8','#72ebff','#e1faff'],['#082b2b','#155947','#ffe39a','#6df9be']]
const paths={user:'M16 21v-2a6 5 0 0 0-6-5H7a6 5 0 0 0-6 5v2 M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 4q7 3 0 7 M19 15q4 1 4 6',set:'M3 6h7m4 0h7M3 12h2m4 0h12M3 18h10m4 0h4M10 4h4v4h-4zM5 10h4v4H5zM13 16h4v4h-4z',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',cup:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-5 1h10',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',sound:'M2 9h4l6-5v16l-6-5H2zM16 8q4 4 0 8m3-11q6 7 0 14',mute:'M2 9h4l6-5v16l-6-5H2zM16 9l6 6m0-6-6 6'}
function icon(i){return '<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
maps.forEach(m=>$('map').add(new Option(m)))
let names=['하늘','바다','별이','구름','햇살','초록','나래','단비']
try{names=JSON.parse(localStorage.rollNames)||names}catch{}
let animals={},roster=names.slice(),absent=new Set()
try{animals=JSON.parse(localStorage.rollAnimals)||{};roster=JSON.parse(localStorage.rollAll)||names.slice()}catch{}
const animal=id=>Number.isInteger(animals[names[id]])?animals[names[id]]:id%16
let H=BASE,race,mode='ready',round=0,scores=[],cam=0,follow=-1,m=0,c,theme,view=700,order=[],rows=[],acc=0,clock=0,prev=0,tick=0,mute=false,ac,awarded=false
const pictures={}
function picture(name){
 let im=pictures[name]=new Image();im.src=name+'.webp';return im
}
for(let name of ['face','bounce','props','scene0','scene1','scene2','scene3','scene4','scene6','scene7'])picture(name)
const reduced=()=>$('reduce').checked
$('reduce').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
$('music').oninput=$('fx').oninput=volume;$('sound').onclick=()=>{mute=!mute;volume()};volume()
function sprite(name,n,id,r){
 let im=pictures[name];if(!im.naturalWidth)return false
 let w=im.naturalWidth/n,h=im.naturalHeight/n
 c.drawImage(im,id%n*w,Math.floor(id/n)*h,w,h,-r,-r,2*r,2*r);return true
}
function face(id,x,y,s,hit=false,angle=0,squash=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s*squash,s/squash)
 if(!sprite(hit&&pictures.bounce.naturalWidth?'bounce':'face',4,id%16,29))txt(String(id+1),0,0,24,'white')
 c.restore()
}
const props={donut:7,gear:0,peg:1,swing:2,bubble:3,shell:4,rock:5,planet:6,jelly:8}
function scenery(t){
 const im=pictures['scene'+(m>=5?m+1:m)],still=reduced(),a=still?0:t
 const h=Math.max(1000,view+110),shift=still?0:90*cam/H
 if(im.naturalWidth){
  const w=Math.min(h,1150)
  c.drawImage(im,(1000-w)/2,cam-shift,w,h)
 }
 const shade=c.createLinearGradient(0,0,1000,0)
 for(let [u,v] of [[0,'18'],[.26,'65'],[.5,'83'],[.74,'65'],[1,'18']])shade.addColorStop(u,'#06132b'+v)
 box(0,cam,1000,view,0,shade)
 c.save()
 const color=['#ffb544','#83eeff','#ff601c','#c5aaff','#ff92bd','#d1faff','#ffdf75'][m]
 c.globalAlpha=.64
 for(let i=0;i<44;i++){
  let z=1+i%4,fall=m===4||m===5||m===6
  let x=(i*347+55*Math.sin(a*.64+i)+1000)%1000,y=cam+((i*167+view*100+(fall?1:-1)*a*(9+z*6)-cam*z*.11)%view)
  if(m===1){dot(x,y,z*2.7,'#a3ffff22','#9ffaff',1.3);dot(x-z,y-z,z*.6,'white')}
  else if(m===4||m===6){c.save();c.translate(x,y);c.rotate(i+a*.8);dot(0,0,z*2.4,i%2?color:'#ffecdc','',0,z);c.restore()}
  else if(m===3&&i%4===0){dot(x,y,1.3,'white','',0,6);dot(x,y,5,color,'',0,1)}
  else{dot(x,y,z*2.8,color+'29');dot(x,y,z*.82,color,'',0,m===2?z*1.7:z*.82)}
 }
 c.restore()
}
function racer(p){
 let {x,y,id}=p,t=race.t,age=p.hit?t-p.hit:99,soft=reduced(),idle=mode==='ready'||mode==='count',bounce=soft?0:Math.max(0,1-age/.23)
 if(!soft&&idle)y+=Math.sin(prev*.003+id)*3
 if(!soft&&mode==='run'){
  if(p.kickTime&&t-p.kickTime<.42){
   let u=(t-p.kickTime)/.42
   c.save();c.globalAlpha=1-u;dot(x,y,31+26*u,'','#ffda70',5);dot(x,y,39+40*u,'','#ff7534',4);c.restore()
  }
 if(p.v>270)for(let j=1;j<=3;j++)dot(x-p.u*j*.039,y-p.v*j*.049,11-j*2,colors[id%8]+'77')
 if(age<.3)for(let j=0;j<6;j++){let a=j*PI/3+t,d=28+age*105;dot(x+Math.sin(a)*d,y+Math.cos(a)*d,4*(1-age/.3),theme[2])}
 }
 dot(x,y+6,25,'#02132877')
 face(animal(id),x,y,1,age<.21,soft?0:idle?.07*Math.sin(prev*.003+id):cl(p.u/850,-.4,.4),1+bounce*.14)
 if(p===order[0]&&mode==='run'&&!race.done.length)txt('♛',x+26,y-24,28,'#ffda62')
 if(t-p.last>4)txt('!',x-29,y,24,'#ffdc63')
}

const ink='#0b192a'
function box(x,y,w,h,r,col,line='',lw=3){c.beginPath();c.roundRect(x,y,w,h,r);paint(col,line,lw)}
function paint(col,line,lw){if(col){c.fillStyle=col;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=lw;c.stroke()}}
function dot(x,y,r,col,line='',lw=3,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,2*PI);paint(col,line,lw)}
function txt(str,x,y,size,color,max=900){c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px system-ui,sans-serif';c.fillText(str,x,y,max)}

function avatar(id){let a=document.createElement('canvas');a.width=a.height=80;let old=c;c=a.getContext('2d');face(animal(id),40,44,1.29);c=old;return a}
function cog(r,col,ghost=false){
 c.beginPath();for(let i=0;i<48;i++){let a=i*PI/24-PI/48,d=r+(i%4<2?6:-5);c.lineTo(d*Math.cos(a),d*Math.sin(a))}c.closePath();paint(col,ink,4)
 dot(0,0,r*.76,'#0003','#fff7',2)
 for(let j=0;j<6;j++){c.rotate(PI/3);dot(r*.52,0,r*.115,theme[0],ink,2)}
 dot(0,0,r*.31,col,ink);dot(0,0,r*.16,'#c4d9df',ink);box(-6,-2,12,4,2,ink)
}
function strokePath(points,color,width){
 c.beginPath();for(let [x,y] of points)c.lineTo(x,y)
 c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function drawFinal(r,mini=false){
 if(!r.trial)return
 const y=finalY(r)
 c.save()
 const base=pal[r.map][2],aqua='#58ffde',hot='#ff5973',gold='#ffd153'
 if(r.openUntil>r.t)c.globalAlpha=.16
 if(!mini&&r.trial===1){
  dot(500,y,156,'#0b1d393b','#051326ae',20,144)
  dot(500,y,156,'','#c6f7ff70',6,144)
  for(let q of r.parts)if(q.style==='wheel')strokePath([[500,y],[q.x1,q.y1]],'#253e59bb',18)
 }
 for(let o of r.parts){
  let {x1,y1,x2,y2,style,rad:d,power}=o
  let col=power?hot:base
  if(mini){
   if(!o.inactive)strokePath([[x1,y1],[x2+.1,y2]],col,Math.max(36,d*2))
   continue
  }
  c.save()
  if(style==='hammer'){
   strokePath([[o.anchor,y-135],[x1,y1]],ink,15)
   c.setLineDash([9,4]);strokePath([[o.anchor,y-135],[x1,y1]],'#afcbe1',7);c.setLineDash([])
   dot(o.anchor,y-135,16,gold,ink,4)
  }
  if(style==='piston'){
   const mid=(x1+x2)/2
   box(x1-12,y+137,x2-x1+24,33,9,ink,base,3)
   if(o.inactive){box(x1+9,y+144,x2-x1-18,10,5,aqua);c.restore();continue}
   box(mid-23,y1,46,y+142-y1,7,'#54748c',ink,5)
   box(mid-14,y1,9,y+137-y1,3,'#c8eaf9')
  }
  c.translate(x1,y1)
  if(style==='vortex'){
   c.rotate(r.t*3+r.seed+(x1>500?PI:0))
   dot(0,0,191,'#675aee28')
   for(let j=0;j<6;j++){
    let pts=[]
    for(let i=0;i<24;i++){let u=i*.095+j*PI/3;pts.push([(61+i*5)*Math.cos(u),(61+i*5)*Math.sin(u)])}
    strokePath(pts,j%2?'#bc9cffb0':'#64faffaa',5)
   }
   dot(0,0,d,'#071228',ink,7);dot(0,0,d-6,'',aqua,8)
   dot(0,0,d*.58,'#3a145a','#bd83ff',5);dot(d-5,0,14,gold,ink,3)
  }else if(style==='hub'){
   c.rotate(r.t*2.4+r.seed);cog(d,gold)
  }else if(x1===x2&&y1===y2){
   dot(0,5,d,ink);dot(0,0,d,style==='hammer'?'#445575':col,ink,5)
   dot(0,0,d*.82,'#102436','#ffffffad',3)
   if(style==='hammer'){c.rotate(r.t*1.7);for(let i=0;i<6;i++){c.rotate(PI/3);dot(d*.63,0,6,gold)}}
   dot(0,0,d*.54,col,ink,3);dot(-d*.13,-d*.19,d*.20,'#fff9','',0,d*.1)
   if(style==='spring')dot(0,0,d*.7,'',power?gold:aqua,4)
  }else{
   let len=Math.hypot(x2-x1,y2-y1)
   c.rotate(Math.atan2(y2-y1,x2-x1))
   box(-d,-d,len+2*d,2*d,d,style==='scoop'?gold:col,ink,5)
   box(0,-d+4,len,5,2,'#fffc')
   for(let i=20;i<len-12;i+=24)box(i,-d+10,9,2*d-15,2,'#18223880')
   for(let x of [0,len])dot(x,0,d*.55,ink,'#fff8',2)
   if(style==='flipper'){dot(0,0,25,ink);dot(0,0,16,gold)}
   if(style==='slide')dot(len*(o.push===1?1:0),0,12,aqua,ink)
  }
  c.restore()
 }
 c.restore()
}

function passage(mini){
 let {rails,slots}=race.outlet
 c.save()
 for(let pts of rails){
  strokePath(pts,ink,mini?41:28);strokePath(pts,theme[2],mini?28:22)
  if(!mini){
   strokePath(pts,'#fff6',10)
   c.setLineDash(m===4?[20,20]:[6,22]);strokePath(pts,m===4?'#f24b72':theme[0],10);c.setLineDash([])
   for(let [x,y] of [pts[0],pts.at(-1)])dot(x,y,10,theme[3],ink)
  }
 }
 if(race.trial){
  let start=25
  for(let i=0;i<=slots.length;i++){
   const end=slots[i]?.left??975
   const pts=[]
   for(let j=0;j<=32;j++){
    let x=start+(end-start)*j/32
    let d=Math.min(i?x-start:Infinity,i<slots.length?end-x:Infinity)
    pts.push([x,H+11-Math.min(40,d*.18)])
   }
   c.beginPath();c.moveTo(start,H+90)
   for(let [x,y] of pts)c.lineTo(x,y)
   c.lineTo(end,H+90);c.closePath();paint(ink)
   strokePath(pts,theme[2],12);strokePath(pts,'#ffffffaa',4)
   if(i)dot(start,H+11,9,theme[3],ink,3)
   if(i<slots.length)dot(end,H+11,9,theme[3],ink,3)
   start=slots[i]?.right
  }
 }
 for(let s of slots){
  let w=s.w-22
  box(s.left+11,H-20,w,95,9,ink)
  if(m===3){dot(s.x,H,w*.59,'#8144ff77','#6ffbff',7,31);dot(s.x,H,w*.47,'#100e56','#d5a3ff',4,17)}
  else for(let n=Math.max(6,2*Math.round(w/34)),i=0;i<n;i++)for(let j=0;j<2;j++)box(s.x-w/2+i*w/n,H-12+j*12,w/n+.5,12,0,(i+j)%2?'white':ink)
  if(!mini){
   txt('FINISH',s.x,H+45,21,'white',w-4)
   if(race.trial)continue
   let center=s.x
   let length=w*.5,cap=s.locked?'#ff624e':'#76ffce'
   if(s.locked)box(center-length-5,s.y-15,w+10,30,11,'#ff5d3960')
   for(let dir of [-1,1]){
    let anchor=center+dir*length
    let width=s.locked?length+1:6
    box(dir===1?anchor-width:anchor,s.y-10,width,20,5,theme[2],ink,3)
    if(s.locked)for(let j=12;j<width;j+=21)dot(anchor-dir*j,s.y,5,'#ff4322',ink,2)
    dot(anchor,s.y,13,cap,ink,4);dot(anchor,s.y,5,'white')
   }
  }
 }
 c.restore()
}
function walls(track,mini=false){
 let id=track.map,lo=mini?0:Math.max(0,Math.floor(cam/10)-2),hi=mini?track.edges.length-1:Math.min(track.edges.length-1,Math.ceil((cam+view)/10)+2)
 c.save()
 for(let j=0;j<2;j++){
  let pts=[]
  for(let i=lo;i<=hi;i++)pts.push([track.edges[i][j],i*10])
  c.beginPath();c.moveTo(j*1000,lo*10)
  for(let [x,y] of pts)c.lineTo(x,y)
  c.lineTo(j*1000,hi*10);c.closePath()
  paint(mini?'#091321':['#08172490','#061c3280','#22112090','#080c23bb','#390f3980','#05295299','#072d2999'][id])
  if(!mini&&id===3){
   strokePath(pts,"#8375ff45",18);strokePath(pts,"#9886ff",4)
   c.setLineDash([15,17]);strokePath(pts,'#d4c2ff99',4);c.setLineDash([])
  }else{
   strokePath(pts,ink,mini?40:24);strokePath(pts,pal[id][2],mini?24:14)
   if(!mini){
    c.setLineDash(id===0?[18,14]:id===4?[28,25]:[4,18])
    strokePath(pts,id===4?'#ff4489':id===0?ink:'#fff8',id===4?11:6)
   }
   c.setLineDash([])
  }
 }
 c.restore()
}
function device(o,t){
 let {r,l,kind:k}=o,a=theme[2],b=theme[3]
 if(k==='press'){
  const x=o.x-o.X,y=o.y-o.Y-157,lit=o.dy< -65
  strokePath([[x,y],[0,0]],ink,30)
  strokePath([[x,y],[0,0]],'#8297a3',20)
  strokePath([[x-4,y],[-4,0]],'#e4f7ff',5)
  dot(x,y,22,'#293748',ink,4);dot(x,y,13,lit?'#ff6047':'#7affcf',ink,3)
  box(-l-r,-r,2*(l+r),2*r,r,'#142639',ink,4)
  box(-l-r+4,-r+3,2*(l+r)-8,2*r-9,r-4,lit?'#ff7a32':'#ffc744')
  for(let h=-l+25;h<l-12;h+=31)strokePath([[h-9,r-10],[h+4,-r+8]],ink,10)
  for(let h of [-l,l])dot(h,-2,8,'#d4ecff',ink,4)
 }else if(k==='spine'){
  box(-r,-l-r,2*r,2*(l+r),r,'#273b4d',ink,5)
  for(let h=-l;h<=l;h+=36){dot(0,h,13,'#748693',ink,3);dot(0,h,6,'#ffd463')}
 }else if(k==='crystal'){
  c.rotate(o.a);c.beginPath()
  for(let i=0;i<12;i++){let d=i%2?r*.78:r;c.lineTo(d*Math.cos(i*PI/6),d*Math.sin(i*PI/6))}
  c.closePath();paint('#67e1ff','#eaffff',4)
  for(let i=0;i<6;i++){c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(r,0);c.lineTo(.68*r,.39*r);paint(i%2?'#337cdd':'#589ee9')}
  dot(0,0,r*.36,'#d8fcff','#70bcf8',4)
 }else if(k==='lantern'){
  strokePath([[o.x-o.X,-130],[0,-r]],'#ffcc66',4)
  dot(0,0,r+12,'#ffcb441a');dot(0,0,r,'#e74334','#42202d',4)
  for(let x of [.73,.39])dot(0,0,r*x,'#ff733940','#ffbf5f',3,r)
  for(let side of [-1,1])box(-r*.44,side*r*.94-6,r*.88,12,5,'#432c27','#ffdf81',2)
  dot(0,0,13,'#ffee85');strokePath([[0,r],[0,r+18]],'#ffd67d',5)
 }else if(k==='ice'||k==='bamboo'){
  c.rotate(o.a);let icy=k==='ice'
  box(-l-r,-r,2*(l+r),2*r,r,icy?'#69dcff':'#5ba83e',ink,4)
  box(-l,-r+3,2*l,6,3,icy?'white':'#c3ee6d')
  if(!icy)for(let j=-2;j<=2;j++)box(j*l*.42-5,-r-1,10,2*r+2,3,'#255b32')
  dot(0,0,r+3,icy?'#e8fbff':'#ffd17b',ink)
 }else if(k==='blizzard'){
  for(let i=0;i<33;i++){
   let x=((i*73+(reduced()?0:t*245*o.omega))%920+920)%920-460
   dot(x,Math.sin(i*3.7)*76,3+i%4,'#ebfbffab','',0,2)
  }
 }else
 if(k==='belt'){
  c.rotate(o.a);box(-l-r,-r,2*(l+r),r*2,r,'#172739',ink,5)
  for(let x=-l;x<=l;x+=54){dot(x,0,16,'#627b8d','#b4cdd9');dot(x,0,7,ink)}
  for(let side of [-1,1]){
   c.setLineDash([18,9]);c.lineDashOffset=-t*126*side*o.dir;strokePath([[-l,side*r],[l,side*r]],a,8);c.setLineDash([])
  }
 }else if(k==='bucket'||k==='seesaw'||k==='hatch'){
  if(k==='hatch'&&o.until>t){
   for(let s of [-1,1])dot(s*l,0,15,'#32ff9b',ink)
   return true
  }
  c.rotate(o.a);box(-l-r,-r,2*(l+r),2*r,r,ink,ink,4)
  box(-l-r+3,-r+3,2*(l+r)-6,2*r-6,r-3,k==='hatch'?'#e67745':a)
  for(let x=-l+12;x<l;x+=25)strokePath([[x-5,-9],[x+5,9]],'#08162466',6)
  for(let x of [-l,l])dot(x,0,r-3,k==='hatch'?(o.release?'#ffeb57':'#fb6450'):b,ink)
  dot(0,0,24,ink);dot(0,0,18,b)
 }else if(k==='switch'){
  dot(0,0,r+8,'#22ff9899');dot(0,0,r,'#1cfbba',ink,5);dot(0,0,r*.75,ink);txt('ϟ',0,0,45,'#67ffcb')
 }else if(k==='reef'||k==='ridge'){
  c.rotate(o.a);box(-l-r,-r,2*(l+r),r*2,r,k==='reef'?'#155165':'#602341',ink,6)
  for(let i=-l;i<=l;i+=r*.8){dot(i,Math.sin(i)*r*.24,r*.57,k==='reef'?'#247f92':'#b14b34','#ffffff44',3);dot(i+8,0,r*.2,a)}
 }else if(k==='whirl'||k==='orbit'){
  c.rotate(t*o.omega)
  let size=k==='orbit'?288:r;dot(0,0,size,a+'24')
  for(let j=0;j<5;j++){
   c.rotate(PI*2/5);let pts=[]
   for(let i=0;i<=32;i++){let d=(.19+.8*i/32)*size;pts.push([Math.cos(i*.09)*d,Math.sin(i*.09)*d])}
   strokePath(pts,j%2?b+'92':a+'99',k==='orbit'?3:7)
  }
  if(k==='orbit'){sprite('props',3,6,r*1.13);dot(209,0,9,'white')}else dot(0,0,33,'#e5ffff88','#b6faff',4)
 }else return false
 return true
}
function smallTrack(track,preview=false){
 const H=track.height
 let id=track.map
 box(0,0,1000,H+90,0,pal[id][1])
 for(let o of track.obs){
  if(o.until>track.t||o.kind==='current')continue
  c.save();c.translate(o.X,o.Y);c.rotate(o.a)
  if(o.bar){
   box(-o.l-o.r,-Math.max(22,o.r),2*(o.l+o.r),2*Math.max(22,o.r),o.r,pal[id][3])
   if(o.kind==='arm')box(-22,-o.l,44,o.l*2,20,pal[id][3])
  }else dot(0,0,o.r,pal[id][2])
  c.restore()
 }
 if(!preview)drawFinal(track,true)
 walls(track,true)
 for(let line of track.outlet.rails)strokePath(line,pal[id][2],22)
 for(let slot of track.outlet.slots)box(slot.left,H-23,slot.w,46,9,'#fff')
}
function special(o,t){
 let k=o.kind,r=o.r
 if(k==='current'){
  c.scale(Math.sign(o.omega),1);box(-470,-70,940,140,0,'#30efde35')
  for(let i=0;i<8;i++){
   let x=-465+i*109+(reduced()?0:t*120%109)
   dot(x,Math.sin(i*3)*32,23,'#9ffff8ab','',0,3)
  }
 }else if(k==='medusa'){
  for(let j=-2;j<=2;j++){
   let x=j*18;strokePath([[x,0],[x+6,25],[x-5,45],[x+7*Math.sin(t*5+j),63]],'#fac7ff',7)
  }
  dot(0,-9,r,'#c079f6',ink,4,42);dot(-16,-26,14,'#ffffff95','',0,7)
  for(let x of [-16,16])dot(x,-5,6,ink)
 }else if(k==='bridge'){
  if(o.until>t){if(!reduced()&&t-o.fell<.4){c.globalAlpha=1-(t-o.fell)/.4;c.translate(0,(t-o.fell)*185)}else return true}
  for(let i=-1;i<=1;i++){
   box(i*59-30,-18,60,36,7,'#744833',ink,4)
   box(i*59-28,-16,56,9,3,o.crack?'#ff4024':'#ffbb76')
   strokePath([[i*59-8,-12],[i*59,0],[i*59-5,12]],o.crack?'#ffcd38':ink,4)
  }
 }else if(k==='candy'){
  c.rotate(o.a);box(-o.l-r,-r,2*(o.l+r),2*r,18,'#fff2df',ink,4)
  for(let i=-110;i<120;i+=32)strokePath([[i,-13],[i+12,13]],'#ff4180',14)
  sprite('props',3,7,36)
 }else if(k==='syrup'){
  dot(0,0,r+28,'#4a1e12ce','#ffb779',5);dot(0,0,r,'#803615','#482014',6)
  for(let i=0;i<5;i++){let a=i*1.25+o.a;dot(Math.sin(a)*83,Math.cos(a)*80,10,'#ffc69399')}

 }else if(k==='fire'||k==='jet'){
  let fire=k==='fire',on=Math.sin(o.a*2)>.35,col=fire?'#ff5312':'#4fe5ff'
  if(on)for(let i=-2;i<=2;i++){let x=i*r*.24;strokePath([[x,-40],[x+Math.sin(t*11+i)*9,-130],[x,-205+Math.abs(i)*24]],i%2?col:'#fff9',r*.28)}
  if(fire){c.beginPath();c.moveTo(-r,r*.57);c.lineTo(-r*.57,-r*.6);c.lineTo(r*.57,-r*.6);c.lineTo(r,r*.57);c.closePath();paint('#582831',ink,5)}
  else dot(0,0,r,'#0e709b',ink,5)
  dot(0,-r*.5,r*.64,on?'white':col,ink,4,r*.24);dot(0,7,9,col)
 }else if(k==='gravity'){
  let on=Math.cos(o.a*2)>.42
  dot(0,0,180,on?'#894cff99':'#19224c66',on?'#d6aaff':'#5986cc',3)
  for(let i=0;i<3;i++)dot(0,0,32+i*44,'',on?'#ccbcff':'#698ccc',4,20+i*17)
 }else return false
 return true
}

function obstacle(o,t){
 c.save();c.translate(o.X,o.Y);let k=o.kind,r=o.r,a=theme[2],b=theme[3],l=o.l
 if(o.until<=t||!o.until){
   let beam=['fire','jet'].includes(k)&&Math.sin(o.a*2)>.35
   if(beam||k==='portal'||k==='switch'&&o.target.until>t){
    let col=k==='fire'?'#ff5724':k==='portal'?'#bc88ff':'#45fff1',y=beam?-115:0,d=beam?145:r*1.7
    let g=c.createRadialGradient(0,y,0,0,y,d)
    g.addColorStop(0,col+'ac');g.addColorStop(1,col+'00');dot(0,y,d,g)
   }
 }
 if(device(o,t)||special(o,t)){c.restore();return}
 if(k==='swing'){c.rotate(0);c.beginPath();c.moveTo(o.x-o.X,o.y-o.Y-110);c.lineTo(0,0);paint('',ink,12);paint('','#aec8d6',5)}
 if(['fire','jet'].includes(k)&&Math.sin(o.a*2)>.35){for(let i=0;i<6;i++)dot(Math.sin(t*13+i)*12,-205+i*30,12+i*5,a+'aa')}
 c.rotate(o.a)
 if(k in props&&sprite('props',3,props[k],(r+(k==='gear'?6:0))*1.12)){}
 else if(k==='gear')cog(r,a)
 else if(o.bar){
 for(let j=0;j<(k==='arm'?2:k==='star'?3:1);j++){
 box(-l-r,-r+4,2*(l+r),2*r,r,ink,ink)
 box(-l-r,-r,2*(l+r),2*r,r,k==="tentacle"?"#d17cf2":j%2?a:b,ink)
 box(-l,-10,l*2,5,2,'#ffffff82')
 for(let i of [-1,1]){dot(l*i,0,8,'#d6ecee',ink,2);for(let h=32;h<l-14;h+=16)box(h*i,-9,6,18,2,'#08213566')}
 c.rotate(k==='star'?PI/3:PI/2)}
 dot(0,0,25,'#415d73',ink,4);dot(0,0,16,'#dff4fa',ink);box(-10,-3,20,6,3,ink)
 }else if(k==='gravity'||k==='portal'||k==='syrup'){
 let d=k==='gravity'?180:k==='syrup'?r+28:r
 dot(0,0,d,k==='gravity'&&Math.cos(o.a*2)<.1?'#ffffff09':a+'50',a,2)
 for(let i=1;i<5;i++){c.rotate(1.4);c.beginPath();c.arc(0,0,d*i/5,0,4);paint('',b,4)}
 }else{
 dot(0,4,r,ink);dot(0,0,r,k==='peg'?b:a,ink,4);dot(0,0,r*.8,'#07193140','#fff9',3)
 if(k==='peg'||k==='swing'){dot(0,0,r*.58,'#324b62',ink);dot(0,0,r*.35,b,ink);box(-r*.23,-3,r*.46,6,2,ink)}
 else {dot(-r*.28,-r*.32,r*.21,'#fff9');dot(r*.25,r*.2,r*.26,'#fff4')}
 }
 c.restore()
}
function fit(el){
 let d=Math.min(devicePixelRatio,2),w=el.clientWidth,h=el.clientHeight
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 c=el.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle=theme[0];c.fillRect(0,0,el.width,el.height);return [el.width,el.height]
}
function flag(y){
 for(let i=0;i<48;i++)for(let j=0;j<2;j++)box(20+i*20,y+j*12,20,12,0,(i+j)%2?'#f2f9ff':ink)
}
let zoom=1,focusY=0,finishLock=false
function autoRate(done,n){
 if(!done||done>=n||!$('fastEnd').checked)return 1
 if(n-done<=2)return 3
 return done*2>=n?2:1.5
}
function draw(dt){
 let [w,h]=fit($('board')),kind=$('camera').selectedIndex,base=Math.min(w/1000,h/570)
 let live=order.filter(p=>!p.rank).sort((a,b)=>b.y-a.y),leader=live[0],target=kind===4?race.ps.find(p=>p.id===follow):leader
 let automatic=kind===0||kind===1,normal=h/base
 let furthest=race.done.length?H:leader?.y||154
 let spread=furthest-(live.at(-1)?.y??furthest)
 let want=kind===0&&!reduced()&&mode!=='ready'&&mode!=='count'?cl((spread+normal*.28)/normal,1,1.47):1
 if(automatic&&race.trial&&furthest>H-1550&&!reduced())want=Math.max(want,cl(1020/normal,1,1.8))
 if(automatic&&furthest>H-405)finishLock=true
 if(!automatic)finishLock=false
 if(!finishLock&&mode!=='pause')zoom+=(want-zoom)*(1-Math.exp(-dt*1.6))
 let scale=kind===2?Math.min(h/(H+120),w/1000):base/zoom
 view=h/scale
 let goal=target?target.y-view*.52:H-view+90
 if(automatic){
  focusY=Math.max(focusY,furthest)
  goal=finishLock?H-view+96:focusY-view*(kind===1?.5:.63)
 }
 if(kind!==3&&!(automatic&&mode==='pause')){
  let gap=cl(goal,0,Math.max(0,H+100-view))-cam
  let step=gap*(1-Math.exp(-dt*(finishLock?8:5.8)))
  cam+=cl(step,-dt*(automatic?110:1100),dt*1650)
 }
 if(kind===2||mode==='ready'&&kind!==3)cam=0
 if(kind===2)zoom=1
 let boundary=live.filter(p=>p.y<cam-18||p.y>cam+view+18)
 $('edge').hidden=true
 c.translate((w-scale*1000)/2,-cam*scale);c.scale(scale,scale)
 c.save();c.beginPath();c.rect(0,0,1000,H+130);c.clip()
 scenery(race.t)
 flag(202+race.offset)
 if(cam+view>H-700)passage(false)
 if(cam<225){box(385,190+race.offset,230,48,10,ink,theme[2]);txt('S T A R T',500,213+race.offset,26,theme[2])}
 for(let o of race.obs)if(o.y>cam-450&&o.y<cam+view+450)obstacle(o,race.t)
 if(cam+view>=H-880)drawFinal(race)
 walls(race)
 let labels=[]
 for(let p of race.ps){
 if(p.rank||p.y<cam-70||p.y>cam+view+70)continue
 let {x,y,id}=p,f=+$('font').value
 if(follow===id)dot(x,y,34,'#fff2','white')
 racer(p)
 let bw=Math.min(146,p.name.length*f+20),bx=cl(x,bw/2,1000-bw/2),by=y-56
 for(let j=0;j<5&&labels.some(([a,b,d])=>Math.abs(a-bx)<(bw+d)/2&&Math.abs(b-by)<f+7);j++)by-=f+8
 by=Math.max(cam+22,by);labels.push([bx,by,bw])
 if(by<y-60){c.beginPath();c.moveTo(x,y-28);c.lineTo(bx,by);paint('',colors[id%8],2)}
 box(bx-bw/2,by-f/2-4,bw,f+8,9,'#071322ec',colors[id%8],2);txt(p.name,bx,by,f,'white',bw-8)
 }
 c.restore()
 ;[w,h]=fit($('mini'));scale=Math.min(w/1050,h/(H+190));c.translate((w-scale*1000)/2,70*scale);c.scale(scale,scale);box(0,0,1000,H,38,theme[1])
 smallTrack(race)
 for(let p of live)dot(p.x,p.y,32,colors[p.id%8],'white',8)
 box(0,cam,1000,Math.min(view,H+100),20,'#ffffff16','#e6fafc',16)
 $('pct').textContent=Math.floor(100*cl((race.done.length?H:(leader?.y||154)-154)/(race.done.length?H:H-154),0,1))+'%'
}
const gp=()=>$('mode').selectedIndex>0,legs=()=>$('mode').selectedIndex===2?7:5
function update(){
 order=race.ps.slice().sort((a,b)=>(a.rank||99)-(b.rank||99)||b.y-a.y||a.id-b.id)
 if(mode==='ready'||mode==='count')order.sort((a,b)=>a.id-b.id)
 order.forEach((p,i)=>{
 let el=rows[p.id];el.firstChild.textContent=i+1;el.style.order=i;el.classList.toggle('active',follow===p.id)
 el.lastChild.textContent=p.rank?(p.time/race.pace).toFixed(2)+'s':mode==='ready'||mode==='count'?gp()?scores[p.id]+'점':'':Math.floor(cl(p.y/H,0,1)*100)+'%'
 })
 $('state').textContent=mode==='ready'?'출발 대기':mode==='pause'?'일시정지':mode==='end'?'완주':race.done.length+'/'+names.length+'명'
 let rate=autoRate(race.done.length,names.length)*parseFloat($('speed').value);$('time').textContent=(rate>1?'×'+rate+'  ':'')+new Date(race.t*1000/race.pace).toISOString().slice(14,22)
}
function controls(){
 $('play').textContent=({ready:'▶  경기 시작',count:'준비 중',run:'Ⅱ  일시정지',pause:'▶  계속하기',end:'결과 보기'})[mode]
 $('seats').disabled=$('shuffle').disabled=mode!=='ready';$('play').disabled=mode==='count'
 for(let id of ['map','chooseTrack','mode','roster','lucky','rule'])$(id).disabled=mode!=='ready'||round>0
 $('choiceName').textContent='코스 · '+maps[m]
 $('status').textContent=gp()?(round+1)+' / '+legs()+'  ·  '+maps[m]:maps[m]+'  ·  '+drawLabel()
 update()
}

let liveCommentary,liveUntil=0;
const commentaryMode=$('commentaryMode'),legacyCommentary=$('commentaryEnabled');
const selectedCommentary=()=>commentaryMode?commentaryMode.value:legacyCommentary?.checked?'rich':'off';
try{const stored=localStorage.rollCommentary;const mode=['rich','core','decisive','off'].includes(stored)?stored:'rich';if(commentaryMode)commentaryMode.value=mode;else if(legacyCommentary)legacyCommentary.checked=mode!=='off'}catch{}
function clearCommentary(){const box=$('liveCommentary');if(!box)return;box.hidden=true;box.classList.remove('show','important','longLine');$('commentaryText').replaceChildren();liveUntil=0}
function syncCommentaryRail(){const rail=$('commentaryRail');if(rail)rail.hidden=selectedCommentary()==='off'}
function changeCommentaryMode(){try{localStorage.rollCommentary=selectedCommentary()}catch{}clearCommentary();syncCommentaryRail()}
if(commentaryMode)commentaryMode.onchange=changeCommentaryMode;
if(legacyCommentary)legacyCommentary.onchange=changeCommentaryMode;
syncCommentaryRail();
function showCommentary(e){
 if(selectedCommentary()==='off')return;
 const box=$('liveCommentary'),body=$('commentaryText');body.replaceChildren();
 for(const token of e.tokens){const el=document.createElement('span');el.textContent=token.text;if(token.id!==undefined)el.style.color=colors[token.id%colors.length];body.append(el)}
 body.title=e.tokens.map(token=>token.text).join('');box.hidden=false;box.classList.toggle('longLine',body.title.length>50);box.classList.toggle('important',e.important);box.classList.remove('show');void box.offsetWidth;box.classList.add('show');liveUntil=liveCommentary.wall+(e.important?3.2:2.8);
 if(e.important&&!['win','winBack','close'].includes(e.type)&&!mute){beep(660,.09);beep(880,.12,.08)}
}
function renderLiveAwards(){
 const recap=$('raceRecap'),awards=$('specialAwards');if(!recap||!awards)return;recap.textContent='';awards.replaceChildren();
 if(selectedCommentary()==='off'||!liveCommentary)return;
 const winner=race.done[0],stats=liveCommentary.stats.get(winner?.id);
 if(winner)recap.textContent=stats?.worst>=3?winner.name+' · '+stats.worst+'위에서 레이스 1위까지!':winner.name+' · 레이스 최종 1위!';
 for(const a of liveCommentary.awards()){const row=document.createElement('div'),title=document.createElement('strong'),name=document.createElement('span'),detail=document.createElement('small');row.className='liveAward';title.textContent=a.title;name.textContent=a.name;name.style.color=colors[a.id%colors.length];detail.textContent=a.detail;row.append(title,name,detail);awards.append(row)}
}

function init(next=false){
 if(!next){scores=names.map(()=>0);round=0}
 zoom=1;finishLock=false;focusY=0;stopAudio();mode='ready';cam=acc=0;follow=-1;awarded=false;$('count').textContent='';$('camera').selectedIndex=0
 m=$('map').selectedIndex;theme=pal[m];race=new Race(names,m);H=race.height;liveCommentary=typeof RaceCommentary==='function'?new RaceCommentary(race):{begin(){},observe(){},tick(){return null},wall:0,stats:new Map(),awards(){return []}};clearCommentary()
 $('num').textContent=names.length+'명';$('lucky').max=names.length;$('lucky').value=cl(Math.floor(+$('lucky').value),1,names.length)
 $('list').replaceChildren()
 rows=names.map((name,id)=>{
 let el=document.createElement('button');el.className='person';el.innerHTML='<b></b><strong></strong><small></small>';el.children[1].textContent=name;el.insertBefore(avatar(id),el.children[1]);el.title=name+' 추적';el.onclick=()=>{follow=id;$('camera').selectedIndex=4;update()};$('list').append(el);return el})
 controls()
}
function finish(){
 mode='end';clearCommentary();stopAudio();music('win')
 if(!awarded){
 race.done.forEach((p,i)=>scores[p.id]+=names.length<=8?[15,12,10,8,6,4,2,1][i]:names.length-i+([5,3,1][i]||0))
 awarded=true;impact(0,.7)
 }
 controls()
 let final=gp()&&round===legs()-1,rank=race.done.slice()
 if(final)rank.sort((a,b)=>scores[b.id]-scores[a.id]||a.rank-b.rank)
 $('title').textContent=final?'종합 우승 · '+rank[0].name:gp()?(round+1)+'차전 우승 · '+rank[0].name:$('lucky').value+'위 당첨 · '+rank[$('lucky').value-1].name
 let wins=gp()?[]:rule()===3?[]:rule()===1?rank.slice(0,+$('lucky').value):[rank[$('lucky').value-1]]
 if(!gp())$('title').textContent=drawLabel()+(wins.length>0&&wins.length<=4?' · '+wins.map(p=>p.name).join(', '):'')
 $('exclude').hidden=!wins.length||names.length-wins.length<2
 $('exclude').onclick=()=>{names=names.filter((n,i)=>!wins.some(p=>p.id===i));$('end').close();init()}
 $('save').onclick=()=>exportRank(rank,final,wins)
 $('podium').replaceChildren();$('results').replaceChildren()
 for(let i of [1,0,2])if(rank[i]){let d=document.createElement('div'),b=document.createElement('b');b.style.height=[76,56,40][i]+'px';b.textContent=i+1;d.append(avatar(rank[i].id),rank[i].name,b);$('podium').append(d)}
 rank.forEach((p,i)=>{let d=document.createElement('div'),s=document.createElement('span');d.className='result'+(wins.includes(p)?' winner':'');s.textContent=(final?'':(p.time/race.pace).toFixed(2)+'초 ')+(gp()?' 누적 '+scores[p.id]+'점':'');d.append(s,(i+1)+'위　'+p.name);$('results').append(d)})
 renderLiveAwards();
 if(final)$('results').append('동점이면 마지막 경기 순위가 높은 참가자가 앞섭니다.')
 $('newFromResult').hidden=!gp()||final
 $('next').textContent=gp()&&!final?'다음 경기 준비 · '+maps[(m+1)%7]:'새 게임'
 $('confetti').replaceChildren()
 if(!reduced())for(let i=0;i<56;i++){let el=document.createElement('i');el.style.cssText='left:'+rand()*100+'%;background:'+colors[i%8]+';animation-delay:'+rand()+'s';$('confetti').append(el)}
 $('end').showModal()
}
$('next').onclick=()=>{$('end').close();if(gp()&&round<legs()-1){round++;$('map').selectedIndex=(m+1)%7;init(true)}else restartGame()}
$('play').onclick=()=>{
 boot()
 if(mode==='ready'){focusY=0;zoom=1;finishLock=false;if($('camera').selectedIndex===3){$('camera').selectedIndex=0;cam=0}if(!gp()&&rule()===2)$('lucky').value=1+Math.floor(rand()*names.length);mode='count';clock=3;$('count').textContent='3';beep(440)}
 else if(mode==='run'){mode='pause';stopAudio(true)}
 else if(mode==='pause'){mode='run';music(m)}
 else if(mode==='end')return finish()
 controls()
}
function restartGame(){
 if($('end').open)$('end').close()
 if(gp())$('map').selectedIndex=(m-round+7)%7
 clock=0;init();$('list').scrollTop=0;$('list').scrollLeft=0
 $('play').focus({preventScroll:true})
}
let resumeMode
function askRestart(){
 if((mode==='ready'&&!round)||(mode==='end'&&(!gp()||round===legs()-1)))return restartGame()
 resumeMode=mode
 if(mode==='run'||mode==='count'){stopAudio(true);mode='pause'}
 $('restartDialog').returnValue=''
 $('restartDialog').showModal()
}
$('restartDialog').onclose=()=>{
 prev=performance.now()
 if($('restartDialog').returnValue==='start')return restartGame()
 mode=resumeMode
 if(mode==='run')music(m)
 controls()
}
$('newGame').onclick=$('newFromResult').onclick=askRestart
$('map').onchange=$('mode').onchange=()=>init()
$('lucky').onchange=()=>{$('lucky').value=cl(Math.floor(+$('lucky').value),1,names.length);controls()}
$('roster').onclick=()=>{draft=Object.create(null);roster.forEach((n,i)=>draft[n]=Number.isInteger(animals[n])?animals[n]:(names.includes(n)?names.indexOf(n):i)%16);namesBox.value=roster.join('\n');absent=new Set(roster.filter(n=>!names.includes(n)));refresh();$('error').textContent='';$('edit').showModal()}
$('apply').onclick=()=>{let a=namesBox.value.split(/[\n,\t]/).map(x=>x.trim()).filter(Boolean);if(a.length<2||a.length>40)return $('error').textContent='참가자를 2~40명으로 맞춰 주세요.'
 if(new Set(a).size!==a.length)return $('error').textContent='같은 이름에는 번호를 붙여 구분해 주세요.'
 if(a.filter(n=>!absent.has(n)).length<2)return $('error').textContent='두 명 이상 선택해 주세요.'
 animals=draft;roster=a;names=a.filter(n=>!absent.has(n));try{localStorage.rollAll=JSON.stringify(a);localStorage.rollAnimals=JSON.stringify(Object.fromEntries(a.filter(n=>typeof animals[n]==='number').map(n=>[n,animals[n]])));localStorage.rollNames=JSON.stringify(names)}catch{}$('edit').close();init()}
$('settings').onclick=()=>$('prefs').showModal()
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{alert('브라우저 전체 화면 기능을 이용해 주세요. PC에서는 F11을 누르세요.')}}
$('camera').onchange=()=>follow=-1
function free(y){follow=-1;$('camera').selectedIndex=3;cam=cl(y,0,Math.max(0,H+100-view))}
$('mini').onpointerdown=e=>{let a=e.target;free((e.offsetY/Math.min(a.clientHeight/(H+190),a.clientWidth/1050))-70-view/2)}
let drag
$('board').onpointerdown=e=>{drag=e.clientY;e.target.setPointerCapture(e.pointerId)}
$('board').onpointermove=e=>{if(drag!=null&&e.buttons){free(cam+(drag-e.clientY)*view/e.target.clientHeight);drag=e.clientY}}
$('board').onpointerup=()=>drag=null;$('board').onwheel=e=>free(cam+e.deltaY)
function frame(ms){
 let dt=Math.max(0,Math.min(.5,(ms-prev)/1000));prev=ms
 if(document.hidden)dt=0; if(mode==='count'){
 let n=Math.ceil(clock);clock-=dt
 if(clock<=0){mode='run';$('count').textContent='';beep(920,.32);music(m);liveCommentary.begin();controls()}
 else if(n!==Math.ceil(clock)){$('count').textContent=Math.ceil(clock);beep(440)}
 }
 if(mode==='run'){
 let before=race.done.length
 acc+=dt*parseFloat($('speed').value)*autoRate(before,names.length)*race.pace*(!before&&$('slow').checked&&order[0].y>H-140?.5:1)
 while(acc>=.01&&race.done.length<names.length){race.step(.01);liveCommentary.observe(.01);acc-=.01}
 if(race.done.length>before){beep(1020,.26);impact(0,.9,true)}
 if(order[0].y>H*.82)tension()
 const live=liveCommentary.tick(dt,selectedCommentary());if(live)showCommentary(live);else if(liveUntil&&liveCommentary.wall>=liveUntil)clearCommentary();
 if(race.done.length===names.length)finish()
 }
 if(ms-tick>105){tick=ms;update();if(mode==='run'&&race.ps.some(p=>p.hit&&race.t-p.hit<.075))impact([0,1,2,3,4,0,2][m],cl(Math.max(...race.ps.filter(p=>race.t-p.hit<.075).map(p=>p.impact||250))/550,.24,.85))}
 draw(dt);requestAnimationFrame(frame)
}
const rule=()=>$('rule').selectedIndex
function drawLabel(){let n=$('lucky').value;return [n+'위 당첨','상위 '+n+'명',mode==='ready'?'행운의 순위':'행운의 '+n+'위','전체 순서'][rule()]}
$('rule').onchange=controls
function shuffleAnimals(prev){
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 let out=[],counts=Array(16).fill(0)
 for(let start=0;start<prev.length;start+=16){
  let owners=Array(16).fill(-1)
  function match(i,seen){
   let candidates=shuffle(Array.from({length:16},(_,k)=>k)).sort((a,b)=>counts[a]-counts[b])
   for(let k of candidates){
    if(k===prev[i]||seen.has(k))continue
    seen.add(k)
    if(owners[k]===-1||match(owners[k],seen)){owners[k]=i;out[i]=k;return true}
   }
   return false
  }
  let group=shuffle(Array.from({length:Math.min(16,prev.length-start)},(_,i)=>start+i))
  for(let i of group)if(!match(i,new Set()))out[i]=(prev[i]+1+Math.floor(Math.random()*15))%16
  for(let i of group)counts[out[i]]++
 }
 return out
}

let draft={}
function paintChoices(list,source){
 let next=shuffleAnimals(list.map((name,i)=>Number.isInteger(source[name])?source[name]:i%16))
 list.forEach((name,i)=>source[name]=next[i])
}
$('seats').onclick=()=>{
 if(mode!=='ready')return
 shuffleSeats(race.ps)
 if($('camera').selectedIndex===3){cam=0;$('camera').selectedIndex=0}
 if(!reduced())$('seats').animate([{background:'#376764'},{background:'#1c293d'}],300)
}
$('shuffle').onclick=()=>{
 if(mode!=='ready')return
 paintChoices(names,animals)
 try{localStorage.rollAnimals=JSON.stringify(animals)}catch{}
 rows.forEach((el,id)=>{
  let a=avatar(id);el.querySelector('canvas').replaceWith(a)
  if(!reduced())a.animate([{transform:'scale(.6) rotate(-18deg)'},{transform:'scale(1.12)'},{transform:'none'}],{duration:250})
 })
}
$('shuffleList').onclick=()=>{
 let list=Array.from($('choices').children).filter(el=>el.firstChild.checked).map(el=>el.dataset.name)
 paintChoices(list,draft);refresh()
}
function refresh(){
 $('choices').replaceChildren()
 let arr=namesBox.value.split(/[\n,\t]/).map(x=>x.trim()).filter(Boolean).slice(0,40)
 arr.forEach((name,i)=>{
 let row=document.createElement('label'),cb=document.createElement('input'),sel=document.createElement('select')
 cb.type='checkbox';cb.checked=!absent.has(name);cb.onchange=()=>cb.checked?absent.delete(name):absent.add(name)
 '고양이 곰 토끼 여우 병아리 개구리 늑대 강아지 판다 레서판다 사자 물개 펭귄 다람쥐 코알라 호랑이'.split(' ').forEach(v=>sel.add(new Option(v)))
 row.dataset.name=name
 sel.selectedIndex=draft[name]??i%16
 let img=document.createElement('canvas');img.width=img.height=80
 let preview=()=>{let old=c;c=img.getContext('2d');c.clearRect(0,0,80,80);face(sel.selectedIndex,40,44,1.29);c=old}
 preview();sel.onchange=()=>{draft[name]=sel.selectedIndex;preview()}
 row.append(cb,img,name,sel);$('choices').append(row)
 })
}
namesBox.oninput=refresh
function exportRank(rank,final,wins){
 let out=document.createElement('canvas'),old=c;out.width=1000;out.height=168+rank.length*76;c=out.getContext('2d')
 box(0,0,out.width,out.height,0,ink);txt('데굴데굴 그랑프리   /   '+(final?'종합 결과':maps[m]),500,48,35,'#ffcb58')
 txt($('title').textContent,500,106,29,'white',950)
 rank.forEach((p,i)=>{let y=174+76*i;box(26,y-33,948,68,12,wins.includes(p)?'#705022':'#1b2e42');txt((i+1)+'위',100,y,26,'white');face(animal(p.id),205,y,1);txt(p.name,470,y,28,'white',380);txt((final?'':(p.time/race.pace).toFixed(2)+'초 ')+(gp()?scores[p.id]+'점':''),815,y,26,'#ffcf66')})
 c=old;let a=document.createElement('a');a.href=out.toDataURL();a.download='데굴데굴_그랑프리.png';a.click()
}
pictures.face.onload=()=>{if(mode==='ready')rows.forEach((el,i)=>el.querySelector('canvas').replaceWith(avatar(i)))}
let selected=0,series=0
function pick(i,champ=series){
 selected=i;series=champ
 $('single').setAttribute('aria-pressed',!series)
 $('series').setAttribute('aria-pressed',series===1)
 $('seven').setAttribute('aria-pressed',series===2)
 Array.from($('cards').children).forEach((button,id)=>{
  button.setAttribute('aria-pressed',id===i)
  button.querySelector('.no').textContent=series?((id-i+7)%7<(series===2?7:5)?((id-i+7)%7+1)+'차전':'제외'):(id===i?'✓ ':'')+'0'+(id+1)
 })
 $('estimate').textContent=series?'선택한 코스부터 '+(series===2?7:5)+'경기를 순서대로 진행합니다.':'예상 시간은 8명 · 1배속 · 결승 후 자동 가속 기준입니다.'
 $('applyTrack').textContent=series?'그랑프리 준비':'경기 준비'
}
function trackMenu(){
 if(mode!=='ready'||round)return
 pick(m,$('mode').selectedIndex);$('tracks').showModal()
}
maps.forEach((name,i)=>{
 let button=document.createElement('button'),preview=new Race(Array(8).fill(''),i,0),old=c
 button.className=i>=5?'course long':'course'
 button.innerHTML='<span class="art"><canvas width="150" height="768"></canvas><span class="no"></span></span><strong></strong><small></small>'
 button.querySelector('.art').style.backgroundImage='linear-gradient(0deg,#04112455,transparent),url(scene'+(i>=5?i+1:i)+'.webp)'
 button.querySelector('strong').textContent=name
 button.querySelector('small').textContent=['교차 프레스 · 약 29초','소용돌이 · 약 29초','붕괴 발판 · 약 29초','행성 궤도 · 약 29초','핀볼 · 약 29초','장거리 · 약 58초','장거리 · 약 58초'][i]
 c=button.querySelector('canvas').getContext('2d');c.scale(.15,768/(preview.height+100));smallTrack(preview,true);c=old
 button.onclick=()=>pick(i)
 $('cards').append(button)
})
$('chooseTrack').onclick=trackMenu
$('single').onclick=()=>pick(selected,0)
$('series').onclick=()=>pick(selected,1)
$('seven').onclick=()=>pick(selected,2)
$('randomTrack').onclick=()=>pick((selected+1+Math.floor(rand()*6))%7)
$('exitTracks').onclick=()=>$('tracks').close()
$('applyTrack').onclick=()=>{
 $('mode').selectedIndex=+series;$('map').selectedIndex=selected
 $('tracks').close();init();$('play').focus({preventScroll:true})
}

init();requestAnimationFrame(frame);trackMenu()



