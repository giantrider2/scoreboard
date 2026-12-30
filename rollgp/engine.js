const paceByMap=[.620,.565,.570,.588,.654,.605,.600]
const BASE=5020,R=25,PI=Math.PI,rand=Math.random,cl=(x,a,b)=>Math.min(b,Math.max(a,x))
// Polylines are the shared source of visible rails and swept exit slots.
function outlet(map,t){
 const rails=[],slots=[]
 function rail(...points){rails.push(points)}
 function mouth(x,w,y){
  let left=x-w/2,right=x+w/2
  slots.push({x,w,left,right})
  rail([left,y],[left,BASE+65]);rail([right,y],[right,BASE+65])
  return [left,right]
 }
 if(map===0){
  let [l,r]=mouth(500,116,4900)
  rail([19,4460],[l,4900]);rail([981,4460],[r,4900])
 }else if(map===1){
  for(let side of [-1,1]){
   let x=500+side*235
   mouth(x,156,4910)
   for(let s of [-1,1]){
    let pts=[]
    for(let i=0;i<=16;i++){
     let u=i/16
     pts.push([x+s*(78+157*(1-u)**2)+side*53*Math.sin(2*Math.PI*u),4470+440*u])
    }
    rail(...pts)
   }
  }
 }else if(map===2){
  rail([16,4390],[696,4560]);rail([984,4610],[305,4780])
  let [l,r]=mouth(165,192,4920)
  rail([20,4800],[l,4920]);rail([980,4800],[r,4920])
 }else if(map===3){
  const x=500+220*Math.sin(t*1.32)
  let [l,r]=mouth(x,206,4930)
  rail([14,4520],[l,4930]);rail([986,4520],[r,4930])
 }else if(map===5){
  for(let x of [265,735]){
   let [l,r]=mouth(x,155,4780)
   rail([x-235,4410],[l,4780]);rail([x+235,4410],[r,4780])
  }
 }else if(map===6){
  let [l,r]=mouth(500,156,4820)
  rail([20,4360],[210,4600],[l,4820]);rail([980,4360],[790,4600],[r,4820])
 }else{
  for(let x of [184,500,816]){
   let [l,r]=mouth(x,123,4910)
   rail([x-158,4660],[x-134,4800],[l,4910])
   rail([x+158,4660],[x+134,4800],[r,4910])
  }
 }
 if(map>=5)for(let pts of rails)for(let pt of pts)pt[1]+=BASE
 return {rails,slots}
}
function guide(p,track,map,t,dt){
 let slot=track.slots.reduce((a,b)=>Math.abs(p.x-a.x)<Math.abs(p.x-b.x)?a:b)
 if(track.inlet&&p.y>track.bottom)return
 if(map===3){
  p.u+=cl((slot.x-p.x)*3-p.u,-750,750)*dt
 }else if(map===2){
  let dir=track.inlet?-1:p.y<4580?1:-1
  p.u+=dir*490*dt
 }else if(map===1||map===4){
  p.u+=cl((slot.x-p.x)*4,-320,320)*dt
 }
 for(let pts of track.rails)for(let i=1;i<pts.length;i++){
  let [x,y]=pts[i-1],[ex,ey]=pts[i],dx=ex-x,dy=ey-y
  if(p.y<y-40||p.y>ey+40)continue
  let u=cl(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy),0,1)
  let nx=p.x-x-u*dx,ny=p.y-y-u*dy,d=Math.hypot(nx,ny)
  if(d>=R+11||d===0)continue
  nx/=d;ny/=d;p.x+=nx*(R+11-d);p.y+=ny*(R+11-d)
  let wall=map===3?290.4*Math.cos(t*1.32)*(dy>200?u:1):0
  let vn=(p.u-wall)*nx+p.v*ny
  if(vn<0){p.u-=vn*nx*1.18;p.v-=vn*ny*1.18}
 }
 if(!track.inlet&&p.v>=0&&p.y>=4940+(map>=5?BASE:0)){
  p.x=cl(p.x,slot.left+R+11,slot.right-R-11)
  p.u=0;p.v=Math.max(170,p.v)
 }
}

const profiles=[
 [[470,30,970],[1390,30,970],[1760,196,804],[2060,30,970],[2420,30,970],[2750,30,724],[2960,30,724],[3290,30,970],[3520,30,970],[3810,210,790],[4030,30,970]],
 [[490,30,970],[945,47,610],[1510,397,943],[2000,40,960],[2520,30,970],[2940,286,970],[3430,30,528],[3890,124,961],[4210,30,970]],
 [[470,30,970],[790,194,900],[1060,74,743],[1320,324,921],[1500,175,970],[1660,30,865],[1910,117,970],[2230,30,857],[2530,131,875],[2830,30,705],[3120,212,970],[3350,206,867],[3580,30,680],[3860,30,970]],
 [],[]
]
function edges(m,y){
 if(m>=5){
  if(y<490||y>=9320)return [30,970]
  let bend=m===5?(y>1800&&y<3400||y>5100&&y<6940):(y>1930&&y<3750||y>4660&&y<6380)
  let a=m===5?Math.asin(Math.sin(y*.0042))*2/PI:Math.sin(y*.004)
  let u=bend?1:0
  let start=m===5?(y<4000?1800:5100):(y<4000?1930:4660),end=m===5?(y<4000?3400:6940):(y<4000?3750:6380)
  let mix=u*cl(Math.min(y-start,end-y)/310,0,1)
  let mid=500+mix*a*160,w=470-mix*172-(1-mix)*(m===5?24:35)*(1-Math.cos(y*.006))
  return [mid-w,mid+w]
 }
 if(y<470||y>=4300)return [30,970]
 if(m>=3){
  let f=Math.min(1,(y-470)/250,(4300-y)/360)
  let a=2*PI*(y-470)/(m===3?940:1260)
  let mid=500+(m===3?Math.sin(a*.5)*103:0)*f
  let width=470-f*(m===3?152-100*Math.cos(a):202*(1-Math.sqrt(Math.max(0,1-((a/PI%2)-1)**2))))
  return [Math.max(30,mid-width),Math.min(970,mid+width)]
 }
 let arr=profiles[m]
 for(let i=1;i<arr.length;i++){
  let [y1,l,r]=arr[i-1],[y2,L,U]=arr[i]
  if(y<=y2){let u=cl((y-y1)/(y2-y1),0,1);if(m===1)u=(1-Math.cos(PI*u))/2
   return [l+(L-l)*u,r+(U-r)*u]}
 }
 return [30,970]
}
function terrain(r){
 r.edges=Array.from({length:Math.ceil((r.height+140)/10)+1},(_,i)=>edges(r.map,i*10))
}
function contain(r,p){
 if(p.y<440||p.y>r.height-700)return
 const row=Math.floor(p.y/10),a=r.edges[row],b=r.edges[row+1]
 for(let j=0;j<2;j++){
  const side=j?-1:1,k=(b[j]-a[j])/10,L=Math.hypot(k,1),x=a[j]+k*(p.y-row*10)
  const gap=(p.x-x)*side/L
  if(gap>=R+6)continue
  const nx=side/L,ny=-k*nx,h=R+6-gap
  p.x+=h*nx;p.y+=h*ny
  const vn=p.u*nx+p.v*ny
  if(vn<0){let e=r.map===4?.68:.19;p.u-=vn*nx*(1+e);p.v-=vn*ny*(1+e)}
 }
}
function expedition(m,add){
 if(m===5){
  for(let i=0;i<5;i++){
   let y=620+i*298
   for(let x of i===4?[500]:i%2?[248,752]:[198,500,802])add('crystal',x,y,64,0,i%2?1.2:-1.2,x)
  }
  for(let i=0;i<4;i++){
   let y=2140+i*338,[l,r]=edges(m,y)
   add('ice', (l+r)/2,y,15,152,0,i%2?-.44:.44)
  }
  for(let x of [200,500,800])add('swing',x,3520,58,0,2.1,x)
  for(let i=0;i<4;i++){
   let y=3910+i*375
   add('blizzard',500,y,95,0,i%2?1:-1)
   for(let x of i%2?[235,680]:[310,765])add('crystal',x,y+75,60,0,1.85,x)
  }
  for(let i=0;i<4;i++){
   let y=5470+i*399,[l,h]=edges(m,y)
   add('star',(l+h)/2,y,13,132,i%2?1.38:-1.38,i)
  }
  for(let i=0;i<3;i++){
   for(let x of [193,500,807])add('bridge',x,7140+360*i,19,90)
   add('crystal',i===1?330:665,7320+i*360,54,0,1.4)
  }
  add('seesaw',500,8240,18,221)
  for(let x of [288,712])add('arm',x,8710,16,113,1.38,x)
  add('bucket',500,9100,17,240)
 }else{
  for(let i=0;i<5;i++){
   let y=620+i*308
   for(let x of i%2?[180,505,820]:[315,685])add('lantern',x,y,56,0,1.68,x+i)
  }
  for(let i=0;i<5;i++){
   let y=2180+345*i,[l,h]=edges(m,y)
   add('bamboo',(l+h)/2,y,16,164,i%2?1.6:-1.65,i)
  }
  add('reef',500,4180,76,309,0,PI/2)
  for(let x of [246,754]){
   add('lantern',x,3900,62,0,2.5,x);add('jet',x,4420,61,0,1.72,x)
  }
  for(let i=0;i<4;i++){
   let y=4860+i*398,[l,h]=edges(m,y)
   if(i%2)add('seesaw',(l+h)/2,y,16,162)
   else add('whirl',(l+h)/2,y,175,0,1.7)
  }
  for(let x of [230,770])add('bucket',x,6530,15,149)
  for(let i=0;i<4;i++){
   let y=6950+i*315
   for(let x of i%2?[150,483,850]:[320,680])add('lantern',x,y,62,0,2.35,i+x)
  }
  add('switch',500,8230,62,0,1.3).target=add('hatch',500,8540,16,266)
  for(let x of [264,736])add('bamboo',x,8990,20,162,1.86,x)
 }
}
// The same moving segments drive canvas art and ball contacts.
const trials=['역전 게이트','위성 휠','점프 피스톤','쌍추 망치','이동식 틈새','맞물림 회전날','핀볼 범퍼','소용돌이 대포','양쪽 플리퍼','회전 바구니']
function finishMouths(map,t){
 const wave=Math.sin(t*1.35)
 let openings
 switch(map){
 case 0: openings=[[500,148]];break
 case 1: openings=[[265+64*wave,192],[735-64*wave,192]];break
 case 2: openings=[[203,210],[782,126]];break
 case 3: openings=[[500+252*wave,236]];break
 case 4: openings=[[170,128],[500,162],[830,128]];break
 case 5: openings=[[255,222+94*wave],[745,222-94*wave]];break
 case 6: openings=[[500,356+194*wave]];break
 }
 return openings.map(([x,w])=>({x,w,left:x-w/2,right:x+w/2}))
}
function exitFloor(r,p){
 const s=r.outlet.slots.reduce((a,b)=>Math.abs(p.x-a.x)<Math.abs(p.x-b.x)?a:b)
 const dx=s.x-p.x,gap=Math.abs(dx)-s.w/2+R
 if(gap<=0){if(p.v>=0)p.v=Math.max(p.v,200);return}
 const floor=r.height-10-Math.min(40,gap*.18)
 if(p.y<floor)return
 p.y=floor
 if(p.v>=0){
  p.v=0
  p.u+=.26*(Math.sign(dx)*Math.min(390,175+gap*1.4)-p.u)
 }
}
function finishTrack(r,t){
 const track=outlet(r.map,t)
 if(!r.trial)return track
 if(r.map===2){track.rails.splice(0,2);track.rails.at(-1)[0][1]=4440}
 for(const line of track.rails)for(const pt of line)
   pt[1]=r.height-402-(r.height-pt[1])*.46
 track.slots=finishMouths(r.map,t)
 track.inlet=true;track.bottom=r.height-335
 return track
}
function finalY(r){return r.height-(r.trial?71:0)-[43,192,142,166,130,193,172,134,182,173][r.trial]}
function machinery(r,t,dt){
 const y=finalY(r),a=r.seed,tau=PI*2,prev=r.parts
 let parts=[],phase=a+t*2.4
 function part(x1,y1,x2,y2,rad,style,power=0){
  const old=prev[parts.length],k=old&&dt&&r.lastTrial&&t-r.lastTrial<dt*1.5?1/dt:0
  y1+=y;y2+=y
  parts.push({x1,y1,x2,y2,rad,style,power,vx:k*(x1-(old?.x1||0)),vy:k*(y1-(old?.y1||0)),wx:k*(x2-(old?.x2||0)),wy:k*(y2-(old?.y2||0))})
 }
 function ball(x,b,radius,style,power){part(x,b,x,b,radius,style,power)}
 function rotor(x,b,angle,l,n,style){
  for(let i=0;i<n;i++){let u=angle+tau*i/n
   part(x,b,x+l*Math.cos(u),b+l*Math.sin(u),16,style,Math.cos(u)*Math.sin(angle)>.12?420:0)}
  ball(x,b,34,'hub',0)
 }
 switch(r.trial){
 case 1:
  for(let i=0;i<6;i++){
   let u=phase+tau*i/6
   ball(500+164*Math.cos(u),146*Math.sin(u),34,'wheel',Math.cos(u)<0?490:0)
  }
  ball(500,0,68,'hub',0)
  for(let x of [90,910])ball(x,25,77,'spring',360)
  break
 case 2:
  for(let i=0;i<5;i++){
   let z=(1+Math.sin(a+t*3.5+2.5*i))*.5,b=113-220*z**3
   part(67+182*i,b,205+182*i,b,18,'piston',z>.67?490:0)
   parts.at(-1).inactive=z<.47
  }break
 case 3:
  for(let i of [-1,1]){
   let angle=1.04*Math.sin(a+2.9*t+i*1.28)
   ball(500+i*183+202*Math.sin(angle),-135+202*Math.cos(angle),85,'hammer',550)
   parts.at(-1).anchor=500+i*183
  }break
 case 4:
  for(let i of [-1,1]){
   let x=500+i*255*Math.sin(a+2*t),b=100*i
   part(12,b,x-128,b,15,'slide',0);part(x+128,b,988,b,15,'slide',0)
   parts.at(-2).push=1;parts.at(-1).push=-1
  }break
 case 5:
  rotor(290,0,phase,181,3,'blade');rotor(710,0,-phase+.6,181,3,'blade');break
 case 6:
  for(let i=0;i<7;i++){
   let z=(1+Math.sin(a+t*4+i*2.7))*.5
   ball(98+i*134,92*(i%2?1:-1),35+z*29,'spring',z>.4?505:0)
  }break
 case 7:
  for(let i of [-1,1]){
   let x=500+i*183+78*Math.sin(phase),b=55*i*Math.cos(phase)
   ball(x,b,89,'vortex',0)
  }break
 case 8:
  for(let i of [-1,1]){
   let x=500+i*360,u=.65*Math.sin(4*t+a+i*1.1)
   part(x,0,x-i*307*Math.cos(u),254*Math.sin(u),20,'flipper',Math.cos(4*t+a+i*1.1)<-.35?510:0)
  }break
 case 9:
  for(let i of [-1,1]){
   let x=500+i*191+63*Math.sin(t*2+a),spin=(t*2.55+a+i*1.6)%tau,rot=i*PI*(1-Math.cos(spin))*.5
   let point=(u,v)=>[x+u*Math.cos(rot)-v*Math.sin(rot),u*Math.sin(rot)+v*Math.cos(rot)]
   let pts=[point(-137,-59),point(-112,64),point(112,64),point(137,-59)]
   for(let j=0;j<3;j++)part(...pts[j],...pts[j+1],14,'scoop',j===1&&Math.sin(spin)>.15?530:0)
  }break
 }
 r.parts=parts;r.lastTrial=t
}
function finalContact(r,p,t,dt){
 const base=finalY(r)
 if(p.y<base-290||p.y>base+280)return
 p.entered??=t
 if(t-p.entered>6.4&&!p.released){r.openUntil=t+1.25;p.released=true}
 if(t<r.openUntil){p.v=Math.max(220,p.v);return}
 if(p.flight>t)return
 for(let o of r.parts){
  if(o.inactive)continue
  let {x1,y1,x2,y2,rad,style,power}=o,dx=x2-x1,dy=y2-y1
  let f=cl(((p.x-x1)*dx+(p.y-y1)*dy)/(dx*dx+dy*dy||1),0,1)
  let nx=p.x-x1-dx*f,ny=p.y-y1-dy*f,d=Math.hypot(nx,ny)||.001
  if(style==='vortex'){
   if(d<251){
    let spin=x1<500?1:-1
    p.u+=(-nx*7-ny*spin*6)*dt;p.v+=(-ny*6+nx*spin*6)*dt
   }
   if(d<rad+R){
    let u=t*3+r.seed+(x1>500?PI:0)
    p.u=465*Math.cos(u);p.v=Math.sin(u)>.08?355:-498
    p.flight=t+.57;p.hit=p.kickTime=t;p.impact=460;r.blocks++;p.kicks=(p.kicks||0)+1
   }
   continue
  }
  if(d>=rad+R)continue
  nx/=d;ny/=d
  p.x+=nx*(rad+R-d);p.y+=ny*(rad+R-d)
  const vx=o.vx*(1-f)+o.wx*f,vy=o.vy*(1-f)+o.wy*f
  let vn=(p.u-vx)*nx+(p.v-vy)*ny
  if(vn>=0)continue
  let e=style==='spring'?.95:style==='scoop'||style==='slide'?.08:.39
  p.u-=vn*nx*(1+e);p.v-=vn*ny*(1+e)
  if(style==='slide')p.u+=.32*(o.push*398-p.u)
  if(style==='scoop'){p.u+=(vx-p.u)*.24;p.v+=(vy-p.v)*.25}
  if(power&&ny<.32&&(!p.kickTime||t-p.kickTime>.75)&&(p.kicks||0)<2){
   p.u=cl(nx*390+vx*.42,-430,430);p.v=-power*(r.map===3?.72:1)
   p.kickTime=t;p.kicks=(p.kicks||0)+1
  }
  if(vn<-95||p.kickTime===t){p.hit=t;p.impact=Math.max(180,-vn);r.blocks++}
 }
}

function endTrial(r,t){
 const y=finalY(r)
 for(let i=0;i<r.outlet.slots.length;i++){
  let s=r.outlet.slots[i],phase=(r.seed+i*2.45+t*[3.5,3.2,3.9,3.5,3.3,3.85,3.25][r.map])
  s.locked=Math.cos(phase)>-.28&&!(t<r.opens[i])
  s.light=(1+Math.cos(phase))*.5
  s.y=y
 }
}
function lastBarrier(r,p,t){
 let y=finalY(r)
 if(p.y<y-36||p.y>y+2)return
 for(let s of r.outlet.slots){
  let center=s.x
  if(p.kicks&&p.kicks>=2&&Math.abs(p.x-center)<s.w/2+35){s.locked=false;r.opens[r.outlet.slots.indexOf(s)]=t+.53}
  if(!s.locked||Math.abs(p.x-center)>s.w/2+35||p.v<0)continue
  p.y=y-36;p.v=r.map===3?-338:-485-48*s.light;p.hit=t;p.impact=510
  p.kickTime=t;p.kicks=(p.kicks||0)+1
  p.u=(p.x<center?-1:1)*(150+100*s.light)
  r.opens[r.outlet.slots.indexOf(s)]=t+1.4;s.locked=false
  p.u+=(center-p.x)*1.4;r.blocks++;break
 }
}
function shuffleSeats(ps){
 let idx
 do{
  idx=ps.map((_,i)=>i)
  for(let i=idx.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
 }while(idx.some((n,i)=>i===n))
 let seats=ps.map(p=>[p.x,p.y])
 ps.forEach((p,i)=>{[p.x,p.y]=seats[idx[i]]})
}

function course(race){
 let m=race.map
 terrain(race)
 function add(kind,x,y,r,l=0,omega=0,a=0){
  let o={kind,x,y,X:x,Y:y,r,l,bar:l>0,omega,phase:a,a,dx:0,dy:0,until:0,load:0,torque:0}
  race.obs.push(o);return o
 }
 function rotor(x,y,l){add('arm',x,y,14,l,1.26,rand()*PI)}
 function switchGate(x,y,len){
  let gate=add('hatch',x,y,17,len)
  gate.release=0
  return gate
 }
 if(m>=5)return expedition(m,add)
 if(!m){
  const phase=race.seed
  add('gear',500,594,102,0,2.2,phase)
  add('spine',500,1040,23,346,0,PI/2)
  for(let side of [-1,1]){
   const x=500+side*241
   add('press',x,875,22,101,2.5,phase+(side<0?PI:0)).side=side
   add('gear',x,1160,72,0,-side*2.6)
   add('belt',x,1410,20,141,0,-side*.21).dir=-side
  }
  add('seesaw',500,1750,18,171)
  add('arm',500,2120,17,217,1.65,phase)
  for(let x of [160,840])add('gear',x,2260,62,0,x<500?2:-2)
  add('belt',588,2510,22,225,0,-.18).dir=-1
  add('press',375,2840,26,154,2.12,phase).side=1
  add('belt',314,3110,21,214,0,.19).dir=1
  for(let x of [264,736])add('bucket',x,3430,19,155)
  switchGate(500,3820,260)
 }else if(m===1){
  for(let i=0;i<6;i++){
   let y=598+i*176,[l,h]=edges(1,y)
   for(let f of i%2?[.30,.70]:[.18,.49,.82])add('bubble',l+(h-l)*f,y,34,0,1.7,f*6)
  }
  add('current',500,1180,87,0,1)
  add('current',500,1680,90,0,-1)
  add('reef',500,2220,92,287,0,PI/2)
  for(let [x,y] of [[251,2080],[782,2220],[240,2430]])add('medusa',x,y,49,0,1.5,x)
  add('whirl',582,2810,196,0,1.7)
  add('jet',525,3100,51,0,1.7)
  add('jet',190,3430,47,0,1.9)
  add('seesaw',400,3700,16,119)
 }else if(m===2){
  for(let [x,y] of [[390,690],[532,1040],[620,1370]])add('rock',x,y,81,0,1.6,y)
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   let x=170+164*j,y=1670+i*325
   if(j!==(i===1?3:1))add('bridge',x,y,19,67)
  }
  for(let [x,y] of [[455,1920],[692,2190],[510,2650]])add('fire',x,y,62,0,1.5,x)
  add('ridge',583,2570,35,112,0,1.2)
  add('seesaw',540,3000,16,125)
  add('fire',736,3270,78,0,1.9)
  add('rock',340,3510,58,0,1.7)
  for(let x of [180,505,820])add('bridge',x,3800,19,133)
 }else if(m===3){
  for(let [i,x] of [428,538,389,610].entries()){
   let y=640+i*940
   add('orbit',x,y,98,0,i%2?-1:1)
   add('planet',i%2?235:755,y+110,51,0,1.3,i)
   if(i!==3)add('gravity',500+(i%2?-103:103),y+310,143,0,1.85,i)
  }
  add('portal',711,1420,76,0,2);add('portal',264,2430,78,0,2)
  add('switch',490,3050,48,0,1.4).target=switchGate(526,3370,185)
 }else{
  for(let i=0;i<4;i++)for(let x of i%2?[200,500,800]:[350,650])add('jelly',x,593+i*242,69,0,1.6,x)
  add('seesaw',500,1520,17,138)
  add('donut',500,1910,77,0,1.6)
  add('syrup',234,2180,97,0,.8)
  add('candy',706,2250,18,151,2.45)
  add('donut',498,2460,80,0,-2)
  add('candy',298,2720,18,132,2.3)
  add('seesaw',500,2985,17,139)
  for(let x of [265,735])add('jelly',x,3360,68,0,1.45,x)
  add('bucket',500,3660,18,312)
  add('switch',500,3340,47,0,1.4).target=switchGate(500,3910,210)
 }
}
function actuate(o,t,dt){
 let k=o.kind
 if(k==='seesaw'){
  o.omega=cl(o.omega+dt*(o.torque*8-o.a*5-o.omega*2.8),-2.2,2.2)
  o.a=cl(o.a+o.omega*dt,-.85,.85);o.torque=0
 }else if(k==='bucket'){
  if(o.load>0&&!o.dump)o.dump=t+(o.load>=2?.08:.57)
  if(o.load>=2&&o.dump>t+.08)o.dump=t+.08
  if(o.dump&&t>o.dump){o.omega=3.2;o.a+=dt*o.omega;if(o.a>=PI){o.a=0;o.omega=0;o.dump=0}}
  o.load=0
 }else if(k==='hatch'){
  if(o.load&&!o.release)o.release=t+(o.load>=2?.03:.48)
  if(o.load>=2&&o.release>t+.03)o.release=t+.03
  if(o.release&&t>=o.release){o.until=t+1.3;o.release=0}
  o.load=0
 }
}
class Race{
constructor(names,map,trial=Math.floor(rand()*trials.length)){
 this.map=map;this.trial=trial;this.parts=[];
 this.pace=paceByMap[map]*1.4;this.opens=[];this.height=BASE*(map>=5?2:1);this.seed=rand()*2*PI;this.blocks=0;this.outlet=finishTrack(this,0);if(this.trial)machinery(this,0,0);else endTrial(this,0);this.map=map;this.t=0;this.obs=[];this.done=[];this.rescues=0
 let ids=names.map((_,i)=>i)
 for(let i=ids.length-1;i;i--){let j=Math.floor(rand()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 let cols=Math.min(10,names.length)
 this.ps=ids.map((id,i)=>({id,name:names[id],x:55+(i%cols+.5)*890/cols,y:154+Math.floor(i/cols)*74,u:(rand()-.5)*38,v:0,best:0,last:0,hit:0,warp:0}))
 this.offset=(Math.ceil(names.length/cols)-1)*74
 course(this)
 const gate=(kind,x,y,r,l=0,omega=1.5,a=0)=>this.obs.push({kind,x,y,X:x,Y:y,a,omega,phase:a,bar:l>0,l,r,dx:0,dy:0,gate:true})
 const a=rand()*PI
 if(map>=5)return
 if(map===0){
  gate('arm',500,4100,18,195,2.05,a)
  for(let x of [115,885])gate('gear',x,4080,77,0,-1.5,a)
 }else if(map===1){
  for(let i=0;i<4;i++)gate('tentacle',140+240*i,4090,17,97,1.85,a+i*1.6)
 }else if(map===2){
  for(let i=0;i<3;i++)gate('fire',185+i*315,4140,97,0,2.25,a+i*PI/3)
 }else if(map===3){
  for(let i=0;i<3;i++)gate('portal',190+i*310,4010,88,0,2,a+i)
  gate('arm',500,this.trial?4060:4220,16,130,-2,a)
 }else{
  if(!this.trial)for(let x of [500])gate("jelly",x,4490,73,0,1,a)
  for(let x of [266,734])gate('star',x,4070,16,145,x<500?1.45:-1.45,a)
 }
}
step(dt){
 let t=this.t+=dt,ps=this.ps
 for(let o of this.obs){
 let b=o.phase+t*o.omega
 if(o.kind==='bridge'&&o.crack&&t>o.crack){o.until=Infinity;o.fell=t;o.crack=0}
 if(['seesaw','hatch','bucket'].includes(o.kind))actuate(o,t,dt)
 else o.a=o.kind==='candy'?1.15*Math.sin(b):o.kind==='tentacle'?Math.sin(b)*1.3:b
 let x=o.x,y=o.y
 if(o.kind==='press'){y+=99*Math.sin(b);x+=o.side*48*Math.cos(b);o.a=0}
 if(o.kind==='lantern'){x+=72*Math.sin(b);y+=22*Math.cos(2*b)}
 if(o.kind==='swing'){x+=82*Math.sin(b);y+=35*Math.cos(2*b)}
 if(o.kind==='rock'){x+=136*Math.sin(b);y+=83*Math.cos(b)}
 if(o.kind==='planet'){x+=89*Math.sin(b);y+=54*Math.cos(b)}
 if(o.kind==='medusa'){x+=124*Math.sin(b);y+=25*Math.cos(b)}
 if(o.kind==='bubble')y+=34*Math.sin(b)
 if(o.kind==='jelly')x+=25*Math.sin(b)
 o.dx=t===dt?0:(x-o.X)/dt;o.dy=t===dt?0:(y-o.Y)/dt;o.X=x;o.Y=y
 }
 if(this.map===3&&ps.some(p=>p.y>4280))this.outlet=finishTrack(this,t)
 else if(this.trial&&ps.some(p=>p.y>this.height-1500))this.outlet.slots=finishMouths(this.map,t)
 if(this.trial){if(ps.some(p=>!p.rank&&p.y>this.height-1550))machinery(this,t,dt)}else endTrial(this,t)
 let arrivals=[]
 for(let p of ps){
 if(p.rank)continue
 let g=this.map===3?320:620
 p.prevV=p.v;p.u+=(this.map===1&&p.y<4300?70*Math.sin(t*1.6+p.y/250):0)*dt
 p.u*=1-.45*dt;p.v+=g*dt
 p.x+=p.u*dt;p.y+=p.v*dt
 for(let o of this.obs){
 let x=p.x-o.X,y=p.y-o.Y,k=o.kind
 if(k==='blizzard'){if(Math.abs(y)<o.r)p.u+=dt*o.omega*775;continue}
 if(k==='current'){if(Math.abs(y)<o.r)p.u+=dt*o.omega*610;continue}
 if(o.until>t)continue
 if(Math.abs(y)>Math.max(300,o.l+o.r+R)||Math.abs(x)>Math.max(300,o.l+o.r+R))continue
 let d=Math.hypot(x,y)||.01
 if(k==='orbit'||k==='whirl'){
  let radius=k==='orbit'?294:o.r
  if(d<radius){
   let a=(1-d/radius),spin=k==='orbit'?o.omega:1
   let pull=k==='orbit'?435:375
   p.u+=(-x*pull-y*spin*740)*a*dt/d
   p.v+=(-y*pull+x*spin*740)*a*dt/d
   if(k==='whirl'&&d<126&&t>=(p.swirlUntil||0)){
    p.u=(y<=0?1:-1)*355;p.v=-170;p.hit=t;p.impact=320;p.swirlUntil=t+1.6
   }
  }
  if(k==='whirl')continue
 }
 if(k==='gravity'){if(d<180&&Math.cos(o.a*2)>.42&&(!p.gravityAt||t-p.gravityAt<.32||t-p.gravityAt>2.5)){if(!p.gravityAt||t-p.gravityAt>2.5)p.gravityAt=t;p.u-=x*dt*7;p.v-=dt*1220}continue}
 if(k==='syrup'){if(d<o.r+28){p.v*=.965;p.u*=.94}continue}
 if(k==='portal'){if(d<o.r&&t>p.warp){if(o.gate){p.y=o.X===500?4310:o.X===190?4210:4110;p.x=o.X===500?285:o.X===190?790:530;p.v=220}else{p.y+=210;p.x=1000-p.x;}p.warp=t+2;p.hit=t}continue}
 if((k==='jet'||k==='fire')&&Math.sin(o.a*2)>.35&&Math.abs(x)<o.r*.68&&y<0&&y>-220){
  if(t>=(p.blastUntil||0)){p.v=-305;p.u+=(x<0?-1:1)*155;p.hit=t;p.impact=370;p.blastUntil=t+.95}
  p.v-=900*dt
 }
 let count=o.bar?(k==='star'?3:k==='arm'?2:1):1
 for(let z=0;z<count;z++){
 let ax=0,ay=0
 if(o.bar){let a=o.a+PI*z/count,c=Math.cos(a),s=Math.sin(a),q=cl(x*c+y*s,-o.l,o.l);ax=c*q;ay=s*q}
 let nx=x-ax,ny=y-ay,D=Math.hypot(nx,ny)||.001,r=o.r+R+(k==='gear'?5*Math.cos(12*(Math.atan2(y,x)-o.a)):0)
 if(D>=r)continue
 if(k==='bridge'){if(!o.crack)o.crack=t+.35;if(o.lastTouch===t)o.crack=t+.01;o.lastTouch=t}
 if(k==='switch')o.target.until=t+1.95
 if(k==='seesaw')o.torque+=cl(x/o.l,-1,1)*cl(1+p.v/160,.5,3)
 if(k==='bucket'||k==='hatch')o.load++
 if(k==='medusa'&&(!p.sting||t-p.sting>1.2)){p.sting=t;p.hit=t;p.v=0;p.u=0}
 nx/=D;ny/=D;p.x+=nx*(r-D);p.y+=ny*(r-D)
 let rate=k==="press"?0:k==="candy"?1.15*o.omega*Math.cos(o.phase+t*o.omega):k==="tentacle"?1.3*o.omega*Math.cos(o.phase+t*o.omega):o.omega;let u=p.u-o.dx+rate*(ay+ny*o.r),v=p.v-o.dy-rate*(ax+nx*o.r),vn=u*nx+v*ny
 if(vn<0){
 let e=['belt','seesaw','bucket','bridge','hatch'].includes(k)?.08:k==="jelly"?.79:['jelly','shell','bubble'].includes(k)?.73:.54
 let f=(u*ny-v*nx)*.19
 p.u-=(1+e)*vn*nx+f*ny;p.v-=(1+e)*vn*ny-f*nx
 if(k==='crystal')p.u+=Math.sign(nx||1)*76; if(k==='press'&&ny<-.55&&o.dy<-65&&t>(p.pressUntil||0)){p.v=-385;p.u=310*Math.sign(nx||o.side);p.pressUntil=t+1.8;p.hit=t;p.impact=420}
 if(k==='ice')p.u+=Math.sign(o.a)*75
 if(k==='belt')p.u+=.35*(o.dir*335-p.u)
 if(vn<-155){p.hit=t;p.impact=-vn;p.material=k}
 }break
 }}
 for(let q of ps){
 if(q===p)break
 if(q.rank||Math.abs(p.y-q.y)>50)continue
 let x=p.x-q.x,y=p.y-q.y,d=Math.hypot(x,y)||.001
 if(d>=50)continue
 x/=d;y/=d;let h=(50-d)*.5,v=Math.min(0,(p.u-q.u)*x+(p.v-q.v)*y)*.82
 p.x+=x*h;p.y+=y*h;q.x-=x*h;q.y-=y*h;p.u-=v*x;p.v-=v*y;q.u+=v*x;q.v+=v*y
 }
 if(p.sting&&t-p.sting<.26){p.u*=.6;p.v*=.6}
 if(this.trial)finalContact(this,p,t,dt)
 contain(this,p)
 if(p.y>this.height-720){guide(p,this.outlet,this.map,t,dt);if(!this.trial)lastBarrier(this,p,t)}
 if(p.x<55||p.x>945){p.x=cl(p.x,55,945);p.u=(p.x===55?1:-1)*(Math.abs(p.u)*.7+50)}
 if(this.trial&&p.y>this.height-65)exitFloor(this,p)
 if(p.y<40){p.y=40;p.v=Math.abs(p.v)}
 p.u=cl(p.u,-440,440);p.v=cl(p.v,p.kickTime&&t-p.kickTime<.36?-580:-390,this.map===5?288:this.map===6?282:355)
 if(p.y>p.best+35){p.best=p.y;p.last=t;p.help=0}
 let stuck=t-p.last
 if(stuck>5&&!p.help||stuck>8&&p.help===1){p.help=(p.help||0)+1;p.u=(rand()>.5?1:-1)*280;p.v=-260}
 if(stuck>12){if(p.best>=this.height-820){
 let s=this.outlet.slots.reduce((a,b)=>Math.abs(p.x-a.x)<Math.abs(p.x-b.x)?a:b)
 p.y=this.height-80;p.x=s.x;p.v=200
 }else{p.y=Math.min(this.height-720,p.best+245);let [l,h]=edges(this.map,p.y);p.x=l+45+(h-l-90)*rand()}p.last=t;this.rescues++}
 if(p.y>=this.height&&this.outlet.slots.some(s=>p.x>=s.left+R&&p.x<=s.right-R)){p.time=t-cl((p.y-this.height)/Math.max(1,p.v),0,dt);arrivals.push(p)}
 }
 for(let p of arrivals.sort((a,b)=>a.time-b.time)){this.done.push(p);p.rank=this.done.length}
}
}

