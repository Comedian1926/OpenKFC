import {addressKey} from './trades.js'

// One south-facing farm was generated on the 60 m strip beyond the
// walkable north edge. Keep the gate centre, turn the entire plan together
// and retain the survey coordinates for household, furniture and finish.
export const northGate='-25/-40/-347291/-569420'
const gx=-3472.91,gz=-5694.20
// Offsets from the original gate, type, side. No array-index dependency.
const houses=[[0,-22,3,0],[-11,-9,5,1],[11,-9,5,3]]
const plan=[...houses,[-6,0,12,0],[6,0,12,0]]
const near=(a,b)=>Math.abs(a-b)<.005
const matches=(o,x,z,type,side)=>o.type===type&&o.side===side&&near(o.x,x)&&near(o.z,z)

// Run once after the seeded page, including its tree filters, is complete.
// Plain data survives structuredClone and worker prefetch.
export function turnNorthYard(lots){
  const members=plan.map(([u,v,type,side])=>lots.find(o=>o.group==='court'&&!o.axis&&
    matches(o,gx+u,gz+v,type,side)))
  const yard=members[3]?.yard,gate=yard?.[0]
  if(members.some(o=>!o)||gate?.kind!=='portal'||gate.side!==0||
     !near(gate.x,gx)||!near(gate.z,gz)||!yard.some(p=>p.kind==='croft'&&p.k===0))return lots
  const {x:cx,z:cz}=gate
  for(const o of [...members,...yard]){
    const {x,z,w,d,side}=o
    o.northOrigin={x,z,w,d,side,key:addressKey(x,z)}
    o.x=2*cx-x
    o.z=2*cz-z
    o.side=(side+2)%4
  }
  return lots
}

// Translate packed rows before distance and frustum selection. Accept a
// future pack made from the turned page too, without turning it twice.
export function northYardSkyline(row){
  for(const [u,v,type,side] of houses){
    const x=gx+u,z=gz+v,next=(side+2)%4
    if(matches(row,x,z,type,side)||matches(row,gx-u,gz-v,type,next)){
      row.northOrigin={x,z}
      row.x=gx-u
      row.z=gz-v
      row.side=next
      break
    }
  }
}

// Filter after the last random draw. Keep the field grid and every root
// outside the court, including those sharing a cell with a new foundation.
export function northYardClearing(x,z){
  if(x<gx-16||x>gx+16||z<gz-3||z>gz+29)return false
  const u=Math.abs(x-gx),v=z-gz
  return v<0?u<2.4:v<4?u<11.4:v<15?u<16:v<23?u<12:u<9
}

// The old 3 m terrain shadow grid has an isolated group of three roofs.
// Rotate only its height channel to the nearest half-cell pivot. Leave
// root density, tree records, gate strip and any updated atlas untouched.
export function northYardShadow(soil,size,west,north,metres){
  const index=(x,z)=>2*(Math.floor((x-west)/metres)+size*Math.floor((z-north)/metres))+1
  if(!soil[index(gx,gz-22)]||soil[index(gx,gz+22)])return
  const column=Math.floor((gx-west)/metres),seam=Math.round((gz-north)/metres)
  for(let j=1;j<=9;j++)for(let i=-5;i<=5;i++){
    const a=2*(column+i+size*(seam-1-j))+1
    const b=2*(column-i+size*(seam+j))+1
    if(soil[a]&&!soil[b]){
      soil[b]=soil[a]
      soil[a]=0
    }
  }
}
