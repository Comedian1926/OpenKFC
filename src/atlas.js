import {categoryOf} from './game/atlasCategories.js'
import {westGalleryMap,westGalleryPaths} from './capital/westGalleryPlan.js'
import {atlasView} from './game/atlasView.js'
import {eastTowMap} from './capital/eastTowPlan.js'
import {workshopQuaySites} from './capital/workshopQuaysPlan.js'
import {eastGroveMap,eastGrovePaths} from './capital/eastGrovePlan.js'
import {crownWings} from './capital/xuandeCrownPlan.js'
import {mulberryPlots} from './capital/mulberryPlan.js'
import {groundXZ} from './capital/tilth.js'
import {districtLots,districtPaths,districtWalls} from './capital/districtCourts.js'
import {eastPalaceMap} from './capital/eastPalacePlan.js'
import {ceremonyMap} from './capital/ceremonyPlan.js'
import {eastPlots} from './capital/eastOrchardPlan.js'
import {northWardPaths,northWardLots,northWardWalls} from './capital/northWardPlan.js'
import {rainbowWardPaths,rainbowWardLots,rainbowWardWalls} from './capital/rainbowWardPlan.js'
import {eastLandingPads,eastLandingPaths} from './capital/eastLandingPlan.js'
import {lectureLots,lecturePaths,lectureWalls} from './capital/lecturePlan.js'
import {fieldLifts} from './capital/liftPlan.js'
import {gateReturns} from './capital/gateReturnsPlan.js'
import {washeLots,washePaths} from './capital/washePlan.js'
import {wardCourtPaths,wardCourtLots,wardCourtWalls} from './capital/wardCourtPlan.js'
import {cornerAprons,cornerWatches,watchStairs} from './capital/cornerPlan.js'
import {eastWharfLots,eastWharfPaths} from './capital/eastWharf.js'
import {westCourtLots} from './capital/westCourtPlan.js'
import {physicLots,physicPaths,physicWalls} from './capital/physicPlan.js'
import {southFairLots,southFairPaths} from './capital/southFair.js'
import {towGates} from './capital/towGatePlan.js'
import {sluices,landing} from './capital/sluicePlan.js'
import {escortOffices,escortTowers} from './capital/escortPlan.js'
import {loadingLanes} from './capital/deliveryLanes.js'
import {crossing} from './capital/westFerry.js'
import {westLots,westLanes} from './capital/westPort.js'
import {musterLots,musterPaths,musterWalls} from './capital/musterPlan.js'
import {shadeWalks,festivalGates} from './capital/processionPlan.js'
import {ritualLots} from './capital/ritualPlan.js'
import {lakePaths,lakeLots,lakeBridges} from './capital/jinmingPlan.js'
import {riverPosts} from './capital/riverPosts.js'
import {ditches,fieldLanes} from './capital/irrigationPlan.js'
import {eastGateLanes,eastGateLots} from './capital/eastGatePlan.js'
import {watchLanes} from './capital/scarp.js'
import {moatRuns,gateBridges} from './capital/moatPlan.js'
import {eastLots} from './capital/easternPlan.js'
import {villageLanes,villageLots} from './capital/roadVillages.js'
import {imperialPools,poolBridges,royalLots} from './capital/royalGardenPlan.js'
import {gatePaths,gateTowers} from './capital/xuandePlan.js'
import {postLanes,postLots} from './capital/postRoadPlan.js'
import {householdLanes,householdRooms,householdWalls} from './capital/householdPlan.js'
import {precinctLots,precinctWalls,precinctLanes} from './capital/precinctPlan.js'
import {barbicans,horseRamps} from './capital/barbicanPlan.js'
import {forecourtLots} from './capital/forecourtPlan.js'
import {crossMarkets,crossStreets} from './capital/crossMarkets.js'
import {bankStreets,quarterLanes,walls} from './capital/bridgeQuarter.js'
import {courtPaths,wings} from './capital/courtPlan.js'
import {courtOffset,bounds} from './capital/scale.js'
import {rainbow,ferryRoads,storehouses,quayHalls,decks,ferryStalls} from './capital/bridgeMarket.js'
import {bridges,destinations} from './layout.js'
import {roads,channels,holes,circuit,inner,palace,portals,crossings} from './capital/plan.js'
import {rng} from './craft.js'

// A single north-up survey drives both crops and the live compass.
const W=10400,H=10400,cz=(bounds.north+bounds.south)/2
export function chart(structures,w=W,h=H,center=cz,density=.25,cx=0){
  const image=document.createElement('canvas'),rand=rng(738)
  image.width=w*density;image.height=h*density
  const c=image.getContext('2d',{willReadFrequently:true})
  c.scale(density,density);c.translate(w/2-cx,h/2-center)
  const rect=(color,x,z,w,d)=>{
    c.fillStyle=color
    c.fillRect(x-w/2,z-d/2,w,d)
    if(color==='#446364'&&density>1&&Math.min(w,d)>3){
      c.lineWidth=.34;c.strokeStyle='#98a78999'
      c.strokeRect(x-w/2,z-d/2,w,d)
      c.fillStyle='#203e3d'
      c.fillRect(x-w/2,z,w,d*.5)
    }
  }
  function line(points,colour,width=1,fill=null){
    c.beginPath()
    points.forEach(([x,z])=>c.lineTo(x,z))
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    c.strokeStyle=colour;c.lineWidth=width;c.stroke()
  }
  rect('#112b30',0,cz,W,H)
  for(let i=0;i<6000;i++){
    const x=rand()*W-W/2,z=rand()*H-H/2+cz
    c.fillStyle=rand()<.5?'#d8c38a38':'#091b2499'
    c.beginPath();c.arc(x,z,rand()*4,0,Math.PI*2);c.fill()
  }
  // Ink washes at the rim indicate distant hills, beyond the walking limit.
  for(let i=0;i<310;i++){
    const a=rand()*Math.PI*2,s=Math.sin(a),t=Math.cos(a)
    const r=(.49+rand()*.071)/Math.max(Math.abs(s),Math.abs(t))
    const x=W*s*r,z=cz+H*t*r,h=rand()*26+12
    line([[x-h,z],[x-h*.45,z-.36*h],[x,z-h],[x+h*.72,z-h*.14],[x+h,z]],'#526853',1,'#526853')
    line([[x,z-h],[x-3,z-.46*h],[x-h*.42,z-.12*h]],'#f7cc82',1.5)
  }
  line(circuit,'#627364',2,'#1c3737')
  line(inner,'#627364',2,'#203e3e')
  line(palace,'#627364',2,'#3c483f')
  // Groves sit beneath the streets and buildings, like the stippled
  // foliage on an engraved plan. Keep the seed fixed across detail buffers.
  if(density>1){
    const tree=rng(252)
    const canopy=new Path2D('M-.95 .2Q-1.15 -.04 -.82 -.31Q-.91 -.74 -.43 -.7Q-.24 -1.16 .05 -.9Q.42 -1.12 .53 -.66Q1 -.53 .8 -.22Q1.2 .05 .87 .38Q.84 .78 .35 .73Q0 1.12 -.29 .81Q-.81 .95 -.74 .45Z')
    for(let i=0;i<780;i++){
      const a=tree()*1100-550,b=tree()*1020-570
      for(let j=0;j<19;j++){
        const x=a+tree()*42-21,z=b+tree()*36-18,r=1+tree()*4
        if(Math.abs(x-cx)>w/2+r||Math.abs(z-center)>h/2+r)continue
        c.save();c.translate(x,z);c.scale(r,r);c.rotate(j*2)
        c.fillStyle=j%4?'#344f42ad':'#55644091'
        c.strokeStyle='#9eaa6745';c.lineWidth=.085
        c.fill(canopy);c.stroke(canopy)
        c.scale(.52,.52);c.translate(-.2,-.4);c.stroke(canopy)
        c.restore()
      }
    }
  }
  rect('#365448',-84,courtOffset-740,370,94)
  for(const [x,z,w,d] of courtPaths)rect('#7d7961',x,courtOffset+z,w,d)
  for(const [x,z,w,d] of [...eastGrovePaths,...westGalleryPaths])rect('#7d7961',x,z,w,d)
  const groveInk={pine:'#365448',bed:'#365448',wall:'#827758',gate:'#827758',rock:'#827758'}
  for(const {kind,x,z,w,d} of eastGroveMap)rect(groveInk[kind],x,z,w,d)
  for(const {kind,x,z,w,d} of westGalleryMap)rect(groveInk[kind]??groveInk.gate,x,z,w,d)
  for(const {x,z} of imperialPools)rect('#347982',x,z,15,11)
  for(const {x,z} of poolBridges)rect('#bd9a63',x,z,3.5,17.6)
  for(const {x,z,w,d,side} of [...wings,...forecourtLots,...royalLots,...eastLots,...westCourtLots,...ceremonyMap,...eastPalaceMap,...ritualLots,...escortOffices,...escortTowers])rect('#446364',x,courtOffset+z,side%2?d:w,side%2?w:d)
  for(const [x,z,a,b,w] of [...roads,...ferryRoads,...precinctLanes,...musterPaths,...physicPaths,...southFairPaths,...eastWharfPaths,...eastLandingPaths,...washePaths,...lecturePaths,...districtPaths,...loadingLanes,...crossStreets,...householdLanes,...wardCourtPaths,...northWardPaths,...rainbowWardPaths,...postLanes,...westLanes,...villageLanes,...fieldLanes,...gatePaths,...watchLanes,...cornerAprons,...eastGateLanes,...lakePaths])line([[x,z],[a,b]],'#706e55',w)
  for(const [x,z,a,b,w] of bankStreets)line([[x,z],[a,b]],'#776f55',w)
  for(const {path,width} of quarterLanes)line(path,'#7d7961',width)
  for(const [a,b,z] of walls)line([[a,z],[b,z]],'#253f40',.55)
  for(const {beds,point,bridges} of ditches){
    for(const [x,z,a,b,r] of beds)line([[x,z],[a,b]],'#347982',2*r)
    for(const [u,v,across] of bridges){
      const a=across?3:0,b=across?0:3
      line([point(u-a,v-b),point(u+a,v+b)],'#bd9a63',2.56)
    }
  }
  for(const {at,radius} of fieldLifts){
    line([at(-radius,0),at(radius,0)],'#827758',1.39)
    line([at(0,0),at(0,8.6)],'#827758',.86)
  }
  for(const {loop} of moatRuns)line(loop,'#afab79',.66,'#347982')
  for(const {point,w,run} of gateBridges)line([point(0,-run),point(0,run)],'#bd9a63',w)
  for(const {start,end,v,half,kind} of mulberryPlots){
    const steps=Math.ceil((end-start)/12)
    const strip=Array.from({length:steps+1},(_,i)=>groundXZ(start+(end-start)*i/steps,v))
    line(strip,kind==='row'?'#365448':'#25413b',half*2)
  }
  for(const {corners,kind} of eastPlots)
    line(corners,'#365448',.56,kind==='poplar'?'#395548':'#425941')
  // Outline the banks, with broken glints following the current. At city
  // scale widen the smallest channels enough to survive downsampling.
  for(const poly of holes)line(poly,'#b3ad78',1.4,'#307c84')
  for(const [,radius,path] of channels){
    const half=Math.max(radius,4/density)
    if(half>radius)line(path,'#307c84',half*2)
    line(path,'#1647578c',half*1.26)
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],len=Math.hypot(a-x,b-z)
      if(!len||Math.abs(x-cx)>w/2+len+half||Math.abs(z-center)>h/2+len+half)continue
      c.save();c.translate(x,z);c.rotate(Math.atan2(b-z,a-x))
      for(let j=0;j<len*density*.23;j++){
        rect(j%5?'#a0d7be77':'#f5cd7bba',rand()*len,(rand()-.5)*half*1.8,(rand()*13+2)/density,1/density)
      }
      c.restore()
    }
  }
  for(const s of [-1,1])rect('#827758',crossing.x,crossing.z+13.84*s,3.68,6.08)
  const footprint=(ink,x,z,w,d,yaw)=>{
    c.save();c.translate(x,z);c.rotate(-yaw)
    rect(ink,0,0,w,d)
    c.restore()
  }
  for(const {x,z,w,d,yaw} of eastTowMap)footprint('#446364',x,z,w,d,yaw)
  for(const {width,reach,yaw,point} of workshopQuaySites)if(width){
    const [x,z]=point(0,reach/2)
    footprint('#827758',x,z,width,reach,yaw)
  }
  for(const {x,z,w,d,yaw} of eastLandingPads){
    c.save();c.translate(x,z);c.rotate(-yaw)
    rect('#827758',0,0,w,d)
    rect('#827758',0,0,w-.43,d-.39)
    c.restore()
  }
  for(const {point,foot,lane} of sluices){
    for(const s of [-1,1])line([point(s*lane,-10.26),point(s*lane,12.26)],'#bd9a63',1.7)
    line([point(-foot,landing),point(foot,landing)],'#827758',3.94)
  }
  for(const {point,path,first,last} of towGates){
    line(path.map(([a,b])=>point(a,b)),'#857d60',2.1)
    line([point(first,1.15),point(last,1.15)],'#827758',2.54)
  }
  for(const {x,z,yaw,hall} of riverPosts){
    c.save();c.translate(x,z);c.rotate(-yaw)
    rect(hall?'#827758':'#446364',0,0,8.91,4.8)
    c.restore()
  }
  for(let i=0;i<340;i++)rect('#88e3dc99',rand()*278-139,(rand()-.5)*26,rand()*7,.27)
  for(const {x,z,width,run} of lakeBridges)rect("#bd9a63",x,z,width,2*run)
  for(const [x,z,w,d] of crossings)rect('#bd9a63',x,z,w,d)
  for(const {x,z,length} of shadeWalks)rect("#827758",x,z,3.36,length+1.7)
  for(const {z} of festivalGates)rect("#827758",0,z,14.72,4.22)
  for(const {x,z,w,d,side} of [...householdRooms,...wardCourtLots,...northWardLots,...rainbowWardLots,...postLots,...westLots,...villageLots,...gateTowers,...crownWings])rect('#446364',x,z,side%2?d:w,side%2?w:d)
  for(const [x,z,a,b] of [...householdWalls,...wardCourtWalls,...northWardWalls,...rainbowWardWalls])line([[x,z],[a,b]],'#253f40',.43)
  for(const {x,z,w,d,side,yaw} of [...precinctLots,...musterLots,...physicLots,...washeLots,...lectureLots,...districtLots,...eastGateLots,...lakeLots]){
    if(yaw!=null)footprint('#446364',x,z,w,d,yaw)
    else rect('#446364',x,z,side%2?d:w,side%2?w:d)
  }
  for(const [x,z,a,b] of [...precinctWalls,...musterWalls,...physicWalls,...lectureWalls,...districtWalls])line([[x,z],[a,b]],"#253f40",.54)
  for(const {x,z,w,d,use} of [...southFairLots,...eastWharfLots]){
    if(use==='stands'){
      const width=(w-4.6)/2
      for(const sign of [-1,1])rect('#446364',x+sign*(w-width)/2,z,width,d)
    }else rect(use==='wheel'||use==='hoist'?'#827758':'#446364',x,z,w,d)
  }
  for(const row of crossMarkets)for(const {x,z,w,d} of row.lots)rect('#446364',x,z,w,d)
  for(const {x,z,w,d} of [...storehouses,...quayHalls])rect('#446364',rainbow.x+x,rainbow.z+z,w,d)
  for(const [x,z] of ferryStalls)rect('#827758',rainbow.x+x,rainbow.z+z,2.3,3.3)
  for(const {x,z,w,d} of decks)rect('#827758',rainbow.x+x,rainbow.z+z,w,d)
  for(const b of bridges){
    rect('#253f40',b.x,b.z,b.width+1,2*b.run)
    rect('#bd9a63',b.x,b.z,b.width-.51,2*b.run)
    for(let z=-b.run;z<b.run;z+=2)rect('#827758',b.x,b.z+z,b.width,.29)
  }
  for(const loop of [circuit,inner,palace]){
    line([...loop,loop[0]],loop===palace?'#614f38':'#253f40',loop===palace?5:8)
    line([...loop,loop[0]],'#bd9a63',1.4)
  }
  for(const {x,z,angle,deckWidth,deckDepth,w,d,point} of cornerWatches){
    const {inner,outer,run,steps,head}=watchStairs,turn=head+run*steps+1.1
    line([point(head,outer),point(turn,outer),point(turn,inner),point(0,inner),point(0,0)],'#827758',2)
    c.save();c.translate(x,z);c.rotate(-angle)
    rect('#827758',0,0,deckWidth,deckDepth)
    rect('#827758',0,0,w,d)
    rect('#bd9a63',0,0,w-.5,.54)
    c.restore()
  }
  for(const {point,foot,turn,lane} of horseRamps){
    const path=[point(foot,lane),point(turn,lane),point(turn,0)]
    line(path,'#253f40',5.7)
    line(path,'#827758',3.7)
  }
  for(const {radius,point,reach,offset,clear} of barbicans){
    for(const s of [-1,1]){
      const a=s*(radius-1.56)
      line([point(a,-4),point(a,-reach),point(offset+s*clear/2,-reach)],'#253f40',3.29)
    }
  }
  for(const {footprints,flights} of gateReturns){
    for(const edge of footprints)line(edge,'#253f40',.61,'#827758')
    for(const run of flights)line(run,'#827758',2.1)
  }
  for(const {x,z,w,yaw,water} of portals){
    c.save();c.translate(x,z);c.rotate(-yaw)
    rect(water?'#347982':'#bd9a63',0,0,w,9)
    c.restore()
  }
  for(const {x,z,w,d,kind,angle=0} of structures){
    const main=!['house','shop','annex'].includes(kind)
    c.save();c.translate(x,z);c.rotate(-angle)
    rect('#112125a8',.73,1,w,d)
    rect(main?'#173339':'#446364',0,0,w,d)
    if(density>1){
      const ridge=Math.min(d*.3,w*.23)
      c.lineWidth=.36;c.strokeStyle=main?'#cda763':'#93a98b99'
      c.fillStyle=main?'#927b52':'#567261'
      c.beginPath()
      c.moveTo(-w/2,-d/2);c.lineTo(w/2,-d/2);c.lineTo(w/2-ridge,0);c.lineTo(-w/2+ridge,0)
      c.closePath();c.fill()
      c.fillStyle=main?'#64593c':'#304e49'
      c.fillRect(-w/2,0,w,d/2)
      c.strokeRect(-w/2,-d/2,w,d)
      for(let x=-w/2+ridge;x<w/2-ridge;x+=.94){
        c.fillStyle='#1a2b275c';c.fillRect(x,-d/2,.28,d)
      }
      rect(main?'#e2c380':'#9caf83',0,0,w-ridge,.55)
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(side*w/2,-d/2);c.lineTo(side*(w/2-ridge),0);c.lineTo(side*w/2,d/2);c.stroke()
      }
    }
    c.restore()
  }
  if(w===W)for(let i=0;i<100000;i++)rect(rand()<.5?'#09262b33':'#f1c67740',rand()*W-W/2,rand()*H-H/2+cz,rand()*2,1)
  return image
}
export function createAtlas(structures,travel,go,preview=()=>{},follow){
  const paper=chart(structures),core=chart(structures,1024,934,-60,3)
  const mini=document.querySelector('#mini')
  const selectedCategories=atlasView({paper,core,world:{left:-W/2,right:W/2,top:cz-H/2,bottom:cz+H/2},
    detail:(...args)=>chart(structures,...args),state:travel.state,destinations,go,preview,follow})
  const c=mini.getContext('2d',{willReadFrequently:true}),r=mini.width/2
  // The map stays north-up. Rasterize the heading once and let the browser
  // rotate it without redrawing the city survey on every mouse movement.
  const needle=document.createElement('canvas')
  needle.width=needle.height=2*r
  needle.id='miniHeading'
  needle.setAttribute('aria-hidden','true')
  mini.after(needle)
  {
    const c=needle.getContext('2d')
    c.translate(r,r)
    const cone=c.createRadialGradient(0,0,7,0,0,r)
    cone.addColorStop(0,'#ffffdecb');cone.addColorStop(1,'#ffecab00')
    c.beginPath();c.moveTo(0,0);c.lineTo(-.7*r,-r);c.lineTo(.7*r,-r);c.closePath()
    c.fillStyle=cone;c.fill()
    c.beginPath();c.moveTo(0,-23);c.lineTo(15,17);c.lineTo(0,10);c.lineTo(-15,17);c.closePath()
    c.shadowColor='#0b0907';c.shadowBlur=6;c.lineWidth=4;c.strokeStyle='#fff0bb';c.stroke()
    c.fillStyle='#62d6cb';c.fill()
  }
  // The edge tint is invariant. Rasterize it once instead of evaluating
  // the radial gradient at every pixel on every movement frame.
  const vignette=document.createElement('canvas')
  vignette.width=vignette.height=2*r
  {
    const paint=vignette.getContext('2d',{willReadFrequently:true})
    const shade=paint.createRadialGradient(r,r,r*.2,r,r,r)
    shade.addColorStop(0,'#00000000');shade.addColorStop(.82,'#15323538');shade.addColorStop(1,'#04151da6')
    paint.fillStyle=shade;paint.fillRect(0,0,2*r,2*r)
  }
  // The live target can move between posts while the player stands still.
  const radius=68
  const mark=document.createElement('i')
  mark.id='objective'
  mark.hidden=true
  mark.setAttribute('aria-hidden','true')
  needle.after(mark)
  let prevX=Infinity,prevZ=Infinity,prevYaw=Infinity,markX,markZ,prevCategories
  return target=>{
    const {p,yaw}=travel.state
    if(Math.abs(prevYaw-yaw)>=.001){
      prevYaw=yaw
      needle.style.transform='rotate('+yaw+'rad)'
    }
    const dx=target?.x-p.x,dz=target?.z-p.z
    const distance=target?Math.hypot(dx,dz):0
    if(distance<10){
      if(!mark.hidden)mark.hidden=true
    }else if(mark.hidden||Math.abs(dx-markX)>.04||Math.abs(dz-markZ)>.04){
      mark.hidden=false
      markX=dx;markZ=dz
      const extent=Math.max(distance/.84,radius)
      mark.style.left=50+50*dx/extent+'%'
      mark.style.top=50+50*dz/extent+'%'
    }
    const selected=selectedCategories()
    if(prevCategories===selected&&Math.abs(prevX-p.x)<.04&&Math.abs(prevZ-p.z)<.04)return
    prevCategories=selected
    prevX=p.x;prevZ=p.z
    c.save()
    c.fillStyle='#122327'
    c.fillRect(0,0,r*2,r*2)
    c.translate(r,r)
    const scale=r/radius
    if(Math.abs(p.x)<435&&Math.abs(p.z+60)<390)c.drawImage(core,(-p.x-512)*scale,(-p.z-527)*scale,1024*scale,934*scale)
    else c.drawImage(paper,(-p.x-W*.5)*scale,(-p.z-H*.5+cz)*scale,W*scale,H*scale)
    c.drawImage(vignette,-r,-r)
    for(const [i,d] of destinations.entries()){
      if(!selected.has(categoryOf.get(i)))continue
      const x=(d.x-p.x)*scale,z=(d.z-p.z)*scale
      if(Math.hypot(x,z)<22||Math.hypot(x,z)>r-12) continue
      c.save();c.translate(x,z);c.rotate(Math.PI/4)
      c.fillStyle='#14262c';c.strokeStyle=categoryOf.get(i).color;c.lineWidth=2.6
      c.fillRect(-8,-8,16,16);c.strokeRect(-8,-8,16,16)
      c.fillStyle=c.strokeStyle;c.fillRect(-3,-3,6,6)
      c.restore()
    }
    c.restore()
  }
}
