import {landingBanks,landingX,landingHalfWidth,landingPile,pileReach,shadeReach} from './eastLandingWater.js'
import {rainbow,pier,freightPiers,passengerPiers} from './bridgeMarket.js'

// Centre of each row of eight piles, spacing, signed half-count. The old
// grain berth has seven posts with one on centre. Both backends select a
// row by its x interval, then find the nearest pile without a per-post loop.
export const pileRows=[pier,...freightPiers,...passengerPiers].map(p=>{
  const old=p===pier,side=Math.sign(p.z)
  return [rainbow.x+p.x,rainbow.z+p.z-side*(old?2.021:p.d/2-.26),
    old?2.14:(p.w-1)/8,side*(old?3:3.5)]
}).sort(([x],[u])=>x-u)
export const pileSplits=pileRows.slice(1).map(([x],i)=>(x+pileRows[i][0])/2)
const literal=row=>'vec4('+row.map(v=>v.toFixed(5)).join(',')+')'
const selectRow=pileSplits.reduceRight((tail,x,i)=>
  '(p.x<'+x.toFixed(3)+'?'+literal(pileRows[i])+':'+tail+')',literal(pileRows.at(-1)))

// Use the existing spectrum coordinates for the small deflection. The old
// global pile path has an unbounded exponential tail, unsuitable for cuts
// between these closely spaced, irregular rows.
function landingPatch({key,x,z,axis:[u,v],pads,minZ,maxZ}){
  const split=(axis,cut,a,b)=>`(q.${axis}<${cut.toFixed(5)}?${a}:${b})`
  const post=landingPile(key,split,(s,t)=>`vec2(${s},${t})`)
  const distance=pads.map(pad=>`deckDistance(q,${literal(pad)})`).reduce((a,b)=>`min(${a},${b})`)
  return `if(p.y>${minZ}. && p.y<${maxZ}.){
    mat2 frame=mat2(${u},${v},${-v},${u});
    vec2 q=transpose(frame)*(p-vec2(${x},${z}));
    vec2 delta=frame*(q-${post});
    float r=length(delta);
    float falloff=(1.-smoothstep(.12,${pileReach},r))*(1.-smoothstep(.035,.19,fp));
    quayShade=.8*(1.-smoothstep(0.,${shadeReach},sqrt(${distance})))+.2*falloff;
    flow+=delta/max(.04,r)*(.026*cos(29.*r-uTime*4.6)*falloff);
  }`
}

export const quayFlow=/* glsl */`
float deckDistance(vec2 q,vec4 pad){
  vec2 d=max(abs(q-pad.xy)-pad.zw,vec2(0.));
  return dot(d,d);
}
vec2 eastPiles(vec2 p,out float shade){
  vec4 row=${selectRow};
  vec2 q=p-row.xy;
  float last=abs(row.w);
  float ordinal=clamp(floor(q.x/row.z+last+.5),0.,last*2.)-last;
  float over=abs(q.x)-last*row.z;
  float inland=q.y*sign(row.w);
  shade=(1.-smoothstep(.18,1.49,over))*smoothstep(-.93,.67,inland)*(1.-smoothstep(5.,8.,inland));
  return vec2(q.x-ordinal*row.z,q.y);
}
`
export const quayPatch=`if(abs(p.x-${rainbow.x.toFixed(1)})<150. && abs(p.y-${rainbow.z.toFixed(1)})<29.)pile=eastPiles(p,quayShade);
else if(abs(p.x-${landingX.toFixed(1)})<${landingHalfWidth.toFixed(1)}){
  ${landingBanks.map(landingPatch).join('else ')}
}`
