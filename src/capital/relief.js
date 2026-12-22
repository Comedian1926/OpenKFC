import {irrigationTile,digField} from './irrigationPlan.js'
import {alluvium} from './floodplain.js'
import {ponds,pondAt,dig,bedHeight} from './poolBeds.js'
import {SimplexNoise} from 'three/addons/math/SimplexNoise.js'
import {rng} from '../craft.js'
import {circuit,holes,routingHoles,parcelHoles,lake} from './survey.js'
import {rainbow} from './bridgeMarket.js'

// Elevations in metres relative to the quay at Zhou Bridge. The regional
// inclination is a scale reference. The individual knolls, drains and
// terraces are inferred landscape design, not a recovered Song survey.
export const pitch=20,half=6240,cells=2*half/pitch,stride=cells+1
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const walls=circuit.map(([x,z],i)=>{
  const [a,b]=circuit[(i+1)%4],d=Math.hypot(a-x,b-z)
  return [x,z,(a-x)/d,(b-z)/d]
})
// x, z, long and short radii, bearing, height. Use overlapping tapered
// ridges and shallow swales along the old floodplain, never a noise grid.
const features=[
  [-4270,-1580,695,284,-.73,4.12],[-4050,-1760,535,182,-.91,2.28],
  [-4290,-1495,359,92,-.56,2.84],[-4010,-1690,310,114,-.95,2.37],
  [-3940,-1630,308,106,-.91,-.89],[-4480,-1330,292,101,-.81,1.83],
  [-4690,-1120,417,172,-.39,1.85],[-4050,-1170,581,159,-.38,-1.26],
  [4050,-4560,625,279,.66,4.98],[4540,-4230,513,227,.35,3.94],
  [4210,-4300,412,94,.51,3.06],[4380,-4140,258,87,.77,1.91],
  [4010,-4460,233,86,.79,1.96],[3750,-4710,274,122,.63,1.77],
  [4300,-4010,551,142,.54,-1.42],[4150,-3750,684,175,.21,1.84],
  [-1710,-5480,781,238,.36,2.35],[4010,2410,658,204,.86,1.86],
  [-1280,1770,983,553,-.25,-.46],[1410,2100,993,508,.41,-.52],
  [-1790,3450,949,307,-.22,-.99],[1360,3800,1190,349,.28,-.84],
  [-1850,3410,409,74,-.24,1.28],[-1420,3320,330,94,-.53,1.12],
  [-2970,3510,763,202,-.5,1.38],[-493,3900,608,179,.18,.83]
].map(([x,z,w,d,a,h])=>({x,z,w,d,c:Math.cos(a),s:Math.sin(a),h}))

// Distance to the actual mitred bank lines, including the lake and both
// ends of each canal. Clamp the calculation to the blending strip.
export function bankGrid(loops=holes){
  const buffer=new Float32Array(stride*stride).fill(184)
  for(const loop of loops)for(let k=0;k<loop.length;k++){
    const [x,z]=loop[k],[u,v]=loop[(k+1)%loop.length]
    const a=u-x,b=v-z,length2=a*a+b*b||1
    const i0=Math.max(0,Math.ceil((Math.min(x,u)+half-184)/pitch))
    const j0=Math.max(0,Math.ceil((Math.min(z,v)+half-184)/pitch))
    const i1=Math.min(cells,Math.floor((Math.max(x,u)+half+184)/pitch))
    const j1=Math.min(cells,Math.floor((Math.max(z,v)+half+184)/pitch))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const dx=i*pitch-half-x,dz=j*pitch-half-z
      const t=Math.max(0,Math.min(1,(a*dx+b*dz)/length2))
      const m=j*stride+i,r2=(dx-t*a)**2+(dz-t*b)**2
      if(r2<buffer[m]**2)buffer[m]=Math.sqrt(r2)
    }
  }
  return buffer
}
const sediment=new SimplexNoise({random:rng(1084)})
function grade(x,z,bank,routing){
  // Retain flat bases under the old fixed street kit, palace platforms,
  // ferry market and shared reflection plane. Blend into the hinterland.
  const pad=Math.min(Math.max(Math.abs(x)-390,Math.abs(z+42)-366),
    Math.max(Math.abs(x)-330,Math.abs(z+1750)-406),
    Math.max(Math.abs(x-lake.x)-86,Math.abs(z-lake.z)-130),
    Math.max(Math.abs(x-rainbow.x)-100,Math.abs(z-rainbow.z)-100))
  if(pad<=0||bank<=32)return 0
  let edge=Infinity
  for(let k=0;k<4;k++){
    const [a,b,u,v]=walls[k]
    edge=Math.min(edge,(z-b)*u-(x-a)*v)
  }
  const countryside=smooth((-edge-36)/290)
  // Stretch low swales downstream, bending their course at a much
  // longer wavelength so adjacent fields never repeat in a lattice.
  const u=.85*x+.53*z,v=.85*z-.53*x
  const drift=sediment.noise(.00104*u,.00155*v)
  const bend=sediment.noise(u*.00138+8,v*.00185-27)
  const fold=sediment.noise(.00185*u+.18*drift,.00432*v+.38*bend)
  const silt=sediment.noise(x*.0064+17,z*.0061-.23*fold)
  let y=-.00023*(x+z)+(.192+.41*countryside)*drift+
    (.113+.29*countryside)*fold+(.037+.064*countryside)*silt
  // Keep the crest of each large knoll beyond the defensive ditch.
  // Preserve the broad alluvial slope inside the wall.
  const outskirts=smooth((-edge-15)/172)
  for(let k=0;k<features.length;k++){
    const f=features[k],a=x-f.x,b=z-f.z
    if(Math.abs(a)>f.w||Math.abs(b)>f.w)continue
    const t=1-((a*f.c+b*f.s)/f.w)**2-((b*f.c-a*f.s)/f.d)**2
    if(t>0)y+=t*t*f.h*(f.h>1?outskirts:1)
  }
  // Banks meet the same waterline. The raised shoulder fades to lower
  // garden plots on either side. Avoid steep grades under the ramparts.
  const lift=smooth((bank-32)/152)
  const shoulder=(.245+.09*bend)*smooth((bank-32)/34)*(1-smooth((bank-66)/65))
  let deposit=routing?0:alluvium(x,z,countryside,bend)
  // Keep lowland gardens in their original hollows.
  if(deposit>0&&z>300&&z<2800)for(const p of ponds.values()){
    const dx=x-p.x,dz=z-p.z
    if(Math.abs(dx)<290&&Math.abs(dz)<290)
      deposit=Math.min(deposit,smooth((Math.hypot(dx,dz)-125)/165))
  }
  return smooth(pad/175)*(y*lift+shoulder+deposit*smooth((bank-45)/139))
}
let lattice
export function elevationGrid(){
  if(lattice)return lattice
  const h=bankGrid()
  for(let j=0;j<=cells;j++)for(let i=0;i<=cells;i++){
    const m=j*stride+i
    h[m]=grade(i*pitch-half,j*pitch-half,h[m],false)
  }
  return lattice=h
}

// Survey stations use the original floodplain. Sample only the vertices
// needed during street layout, then release the temporary bank distances.
export function surveyLevels(){
  return sampledLevels(routingHoles,true)
}
// Reconstruct a pre-expansion wall survey from its own river and lake
// outlines. Only the historical register uses this lattice.
export function originalWallLevels(){
  return sampledLevels(parcelHoles,false)
}
function sampledLevels(loops,routing){
  const h=bankGrid(loops),done=new Set()
  return (x,z)=>interpolate(h,x,z,k=>{
    if(done.has(k))return
    h[k]=grade(k%stride*pitch-half,Math.floor(k/stride)*pitch-half,h[k],routing)
    done.add(k)
  })
}

// Interpolate on the exact two faces rendered in each grid square. Bilinear
// filtering here would give a different foot height at a diagonal crossing.
export function plainDatum(x,z){
  return interpolate(elevationGrid(),x,z)
}
function interpolate(h,x,z,prepare){
  const u=Math.max(0,Math.min(cells,(x+half)/pitch)),v=Math.max(0,Math.min(cells,(z+half)/pitch))
  const i=Math.min(cells-1,Math.floor(u)),j=Math.min(cells-1,Math.floor(v))
  const a=u-i,b=v-j,k=j*stride+i
  if(prepare){prepare(k);prepare(k+1);prepare(k+stride);prepare(k+stride+1)}
  return a+b<=1?h[k]*(1-a-b)+h[k+1]*a+h[k+stride]*b:
    h[k+stride+1]*(a+b-1)+h[k+1]*(1-b)+h[k+stride]*(1-a)
}
export function datum(x,z){
  const tile=irrigationTile(x,z)
  if(tile)return bedHeight(digField(tile,plainDatum),x,z)
  const pond=pondAt(x,z)
  return pond?bedHeight(dig(pond,plainDatum),x,z):plainDatum(x,z)
}
