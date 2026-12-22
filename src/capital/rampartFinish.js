// The same KFW2 page can stand at dozens of different addresses. Keep the
// work gangs and runoff on the survey, leaving the Blender pigment, chips,
// UVs and shared page lifetime alone. Each strip reads clockwise in metres.
import {DataTexture,LinearFilter,RGFormat} from 'three'
import {rng} from '../craft.js'
import {walls,wallCuts} from './survey.js'
import {patrols} from './patrolPlan.js'
import {horseRamps} from './barbicanPlan.js'

const columns=4096,faces=16
export const levels=11
function fade(x){
  if(x<=0)return 0
  if(x>=1)return 1
  return x*x*(3-2*x)
}

function column(data,offset,stone,soil,bleed,lip,lap,lift,depth,light){
  const skirt=1.17+.58*stone+lip+.36*bleed
  for(let y=0;y<levels;y++){
    const foot=fade((skirt+.6-y)/1.24)
    const band=lap*fade((y-lift-lip+1.1)*.83)*fade((lift+depth+lip+.94-y)*.9)
    const wet=bleed*fade((y-6+4.7*bleed+lip)*.35)
    const body=(1-foot)*fade((9.43-y)*.81)
    // R is neutral value, G is warm clay versus cool blue-grey facing.
    // Decode as 0.5 + R, G - 0.5 in linear light.
    const value=1+light*body-.22*foot-.28*wet-.12*band-.06*stone-(y===9?.12:0)
    const clay=(soil*(.42+.71*band)-.16*stone)*body-.09*foot-.13*wet
    const i=offset+y*2
    data[i]=Math.max(0,(value-.5)*255+.5)
    data[i+1]=128+clay*.32*255
  }
}

// A new lift of earth ends with a short, feathered lap. Leave a broad
// shoulder of dressed stone around doorways, especially under tall lodges.
// Drains break up the top edge in small groups with long dry gaps.
function strip(data,wall,inside){
  const {edge,ring,len,portals,u}=wall
  const side=2*(4*ring+edge)+inside,step=len/columns
  const rand=rng(11329+side*53279)
  const rain=new Float32Array(columns),stone=new Float32Array(columns)
  function stroke(field,k,radius,value){
    const end=Math.min(columns,Math.ceil((k+radius)/step))
    for(let j=Math.max(0,Math.floor((k-radius)/step));j<end;j++){
      const a=fade(1-Math.abs((j+.5)*step-k)/radius)
      field[j]=Math.max(field[j],value*a)
    }
  }
  for(let k=rand()*12;k<len;k+=9+rand()*19){
    stroke(rain,k,3+rand()*4,.22+rand()*.34)
    for(let i=0,n=1+Math.floor(rand()*3);i<n;i++)
      stroke(rain,k+rand()*7-3,1.6+rand()*1.8,.53+rand()*.47)
  }
  for(const k of [0,len])stroke(stone,k,14,1)
  const patrol=patrols[ring][edge],piers=patrol.decks.flatMap(d=>d.piers)
  for(const p of portals){
    // Patrol reservations include 4.3 m for the stair. Keep the runnels
    // below the actual lodge ends. The unroofed side gates have no pier.
    const pier=piers.find(q=>q.k===p.k)
    const half=pier?pier.r-4.3:p.w/2
    for(const d of [-1,1]){
      const jamb=p.k+d*p.w/2
      stroke(stone,jamb,half+6,1)
      if(pier)stroke(rain,p.k+d*(half+1.4),3,.79)
    }
    const ramp=inside&&horseRamps.find(r=>r.name===p.name)
    if(ramp){
      stroke(stone,p.k+ramp.turn,12,.94)
      stroke(stone,p.k+(ramp.head+ramp.foot)*.5,ramp.head-ramp.foot,.57)
      stroke(rain,p.k+ramp.head,3.1,.82)
    }
  }
  // Local +Z faces the city. The north face retains deeper cool streaks.
  const shade=.5+.5*u*(inside?-1:1)
  for(const {k,kind} of piers)if(kind==='post'){
    stroke(stone,k,10,.84)
    for(const d of [-1,1])stroke(rain,k+d*5.6,2.8,.9)
  }
  // Projecting bases occur more often than watch houses. Their exposed
  // cheeks catch the runoff at either end of a row of header stones.
  if(!inside)for(const [i,cut] of wallCuts([wall]).entries())if(cut.tower){
    const k=patrol.sections[i][0]+cut.width*.5
    stroke(stone,k,8,.61)
    for(const d of [-1,1])stroke(rain,k+d*5.8,2.1,.68)
  }
  let j=0
  for(const [left,right] of patrol.sections){
    const w=right-left,mid=(left+right)*.5
    const ochre=(ring?.24:.41)+rand()*.46-.12*shade
    const lift=2.4+rand()*2.2,depth=1.2+rand()*2.1
    const patch=mid+(rand()-.5)*w*.56,radius=w*(.14+rand()*.34)
    const phase=rand()*6.28,light=(rand()-.5)*.14
    // Fill the gate gaps too, so filtering on the jamb never reads black.
    const end=Math.min(columns,Math.round(right/step))
    for(;j<end;j++){
      const k=(j+.5)*step
      const lip=.18*Math.sin(k*.49+phase)+.29*Math.sin(k*.18)
      const lap=fade(1-Math.abs(k-patch)/radius)
      const soil=ochre*(1-.93*stone[j])
      const bleed=rain[j]*(.71+.29*shade)
      column(data,2*(j*faces+side)*levels,stone[j],soil,bleed,lip,lap,lift,depth,light)
    }
  }
}

export function rampartPigment(){
  const data=new Uint8Array(columns*levels*faces*2)
  for(const wall of walls)if(wall.ring<2)for(const inside of [0,1])strip(data,wall,inside)
  const map=new DataTexture(data,levels*faces,columns,RGFormat)
  map.name='城垣·夯层与檐雨'
  map.minFilter=map.magFilter=LinearFilter
  map.needsUpdate=true
  return map
}

// Inverse of the surveyed parallelogram. Coordinates range from -1 to 1.
// Opposite sides run backwards. The projection also works after batching.
export function rampartFrame(ring){
  const [a,b,c,d]=walls.filter(w=>w.ring===ring)
  const x=b.x-a.x,z=b.z-a.z,v=d.x-a.x,w=d.z-a.z,s=2/(x*w-z*v)
  return {center:[(a.x+c.x)/2,(a.z+c.z)/2],east:[w*s,-v*s],south:[-z*s,x*s]}
}
