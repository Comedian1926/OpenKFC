import {span} from '../capital/compounds.js'
import {rhythm} from './workRhythm.js'

// Short mono grains. Vary the noise and resonances, keeping the tool
// recognizable at either end of a stroke. No decoded sound asset needed.
export function toolGrain(id,variant,rate=24000){
  let seed=(id+7)*3191+variant*797
  const seconds=[.57,.34,.18,.28][id]
  const pcm=new Float32Array(Math.ceil(rate*seconds))
  const pitch=1+.027*(variant-1),tau=2*Math.PI
  let body=0,fibre=0,peak=0
  for(let i=0;i<pcm.length;i++){
    const t=i/rate,u=t/seconds
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const noise=seed/2147483648-1
    body+=.086*(noise-body)
    fibre+=(.31+.14*Math.sin(t*31))*(noise-fibre)
    const rasp=fibre-body
    const ring=(hz,decay,delay=0)=>t>delay?Math.sin(tau*hz*pitch*(t-delay))*Math.exp((delay-t)/decay):0
    let v
    if(id===0){
      // Two fabric folds pass the fork, followed by a softer flap.
      const flap=Math.sin(Math.PI*u)
      v=(.72*rasp+.8*body)*flap*flap*(.68+.32*Math.cos(14*u))+.16*ring(126,.053,.312)
    }else if(id===1){
      v=rasp*Math.sin(Math.PI*u)**1.4*(.76+.24*Math.cos(143*t))+.067*ring(408,.093,.047)
    }else if(id===2){
      const click=Math.exp(-t*285)+(t>.024?.55*Math.exp((.024-t)*260):0)
      v=noise*click+.35*ring(2651,.026)+.22*ring(4184,.016,.024)+.12*ring(1190,.037)
    }else{
      v=.51*rasp*Math.sin(Math.PI*u)**2+.21*ring(641,.028,.024)+.14*ring(1033,.025,.024)+.14*ring(842,.036,.171)
    }
    pcm[i]=v*Math.min(1,t*2400,(seconds-t)*75)
    peak=Math.max(peak,Math.abs(pcm[i]))
  }
  for(let i=0;i<pcm.length;i++)pcm[i]*=.68/peak
  return pcm
}

// Ray-box intersection in the horizontal plane. Ignore open gates and
// trees, and only muffle a source when the ray crosses an actual wall.
function blocked(x,z,dx,dz,o){
  if(!dx&&Math.abs(o.x-x)>o.w||!dz&&Math.abs(o.z-z)>o.d)return false
  const ax=dx?(o.x-x)/dx:0,az=dz?(o.z-z)/dz:0
  const rx=dx?o.w/Math.abs(dx):Infinity,rz=dz?o.d/Math.abs(dz):Infinity
  return Math.max(0,ax-rx,az-rz)<Math.min(1,ax+rx,az+rz)
}
export function workMix(districts,job,x,z,yaw,height){
  const {point,work}=job
  const dx=point.x-x+.67*Math.cos(point.yaw),dz=point.z-z-.67*Math.sin(point.yaw)
  const range=Math.hypot(dx,dz,height+1.46-work.h)
  if(range>=10)return null
  let hidden=false
  if(districts){
    // A ten metre ray may cross a page corner, so cover all four pages.
    for(let i=Math.floor(Math.min(x,x+dx)/span);!hidden&&i<=Math.floor(Math.max(x,x+dx)/span);i++)
      for(let j=Math.floor(Math.min(z,z+dz)/span);!hidden&&j<=Math.floor(Math.max(z,z+dz)/span);j++){
        hidden=districts.at(i*span+1,j*span+1).some(o=>o.type>=0&&
          (blocked(x,z,dx,dz,o)||o.yard?.some(q=>q.kind==='return'&&blocked(x,z,dx,dz,q))))
      }
  }
  return {
    gain:(1-range/10)**1.55*(hidden?.16:1),
    pan:.9*(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,Math.hypot(dx,dz)),
    cutoff:hidden?760:9600-435*range
  }
}

export function workAudio(ctx,out,districts){
  const samples=new Map()
  const voices=Array.from({length:2},()=>{
    const pan=ctx.createStereoPanner(),level=ctx.createGain(),tone=ctx.createBiquadFilter()
    tone.type='lowpass'
    level.gain.value=0
    tone.connect(level).connect(pan).connect(out)
    return {pan,level,tone,seed:null,stroke:null}
  })
  function play(v,work,stroke){
    const variant=(stroke+work.seed)%3,k=work.id*3+variant
    if(!samples.has(k)){
      const data=toolGrain(work.id,variant)
      const sample=ctx.createBuffer(1,data.length,24000)
      sample.getChannelData(0).set(data)
      samples.set(k,sample)
    }
    const node=ctx.createBufferSource()
    node.buffer=samples.get(k)
    node.playbackRate.value=.965+.011*(work.seed%8)
    node.connect(v.tone)
    node.start(ctx.currentTime)
    v.node=node
  }
  return (tick,jobs,x,z,yaw,y)=>{
    const nearby=[]
    for(const [actor,job] of jobs?.entries()??[]){
      if(!job.work)continue
      if(actor?.showLook){
        const {library,requestedLibrary}=actor.root.userData
        if(actor.indoors||!requestedLibrary||library!==requestedLibrary)continue
      }
      const mix=workMix(districts,job,x,z,yaw,y)
      if(mix)nearby.push({work:job.work,mix})
    }
    nearby.sort((a,b)=>b.mix.gain-a.mix.gain)
    const selected=nearby.slice(0,2)
    // Retain the voice when two neighbours exchange distance order.
    const used=new Set()
    for(const item of selected){
      item.voice=voices.find(v=>v.seed===item.work.seed)
      if(item.voice)used.add(item.voice)
    }
    for(const v of voices)if(!used.has(v)&&v.seed!==null){
      v.level.gain.setTargetAtTime(0,ctx.currentTime,.014)
      v.node?.stop(ctx.currentTime+.045)
      v.node=null
      v.seed=null
    }
    for(const {work,mix,voice} of selected){
      const v=voice??voices.find(q=>q.seed===null)
      const {effort,stroke}=rhythm(tick,work)
      const at=ctx.currentTime
      v.level.gain.setTargetAtTime(mix.gain*[.14,.115,.135,.13][work.id],at,.027)
      v.pan.pan.setTargetAtTime(mix.pan,at,.041)
      v.tone.frequency.setTargetAtTime(mix.cutoff,at,.046)
      if(v.seed===work.seed&&stroke===v.stroke+1&&effort>.45)play(v,work,stroke)
      v.seed=work.seed
      v.stroke=stroke
    }
  }
}
