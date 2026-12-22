import {waterMix} from './capital/bankSound.js'
import {workAudio} from './market/workAudio.js'
import {audible,playStreet,sources,wardSources} from './streetSounds.js'
// D, E, F#, A, B. Each phrase has its own open strings, slides and rests.
const phrases = [
  [[0,0],[.63,7],[1.73,9],[2.1,12,true],[3.54,9],[4.08,7],[5.74,4]],
  [[0,-5],[.16,4],[1.86,7],[2.4,4,true],[3.19,2],[4.75,0]],
  [[0,9],[.52,12],[1.64,14,true],[2.86,9],[3.35,7],[5.56,12]],
]
const string = [[1,1,3.7],[2.001,.47,2.68],[3.005,.31,1.7],[4.012,.13,1.17],[5.027,.09,.65]]
const bronze = [[1,1,11],[1.005,.58,9],[1.506,.28,7],[2.03,.38,5],[2.72,.12,2.9],[4.17,.09,1.8]]

export function createSound(buildings=[],districts) {
  const spots=sources(buildings),nearby=wardSources(districts)
  let labour,hiss,street,panner,current,nextStreet=0
  let ctx,master,atmosphere,music,wind,water,rain,temple,pause
  let nextClap=0,lastX,lastZ,steps=0
  let enabled=false,nextMix=0,nextPhrase=0,nextBell=0,phrase=0

  function bus(out,level=0) {
    const g=ctx.createGain()
    g.gain.value=level
    g.connect(out)
    return g
  }

  function init() {
    master=bus(ctx.destination)
    // A low-pass on location sound only. The strings and UI remain
    // intelligible when the lens is close to the water in heavy fog.
    atmosphere=ctx.createBiquadFilter()
    atmosphere.type='lowpass'
    atmosphere.frequency.value=Math.min(17500,ctx.sampleRate*.46)
    atmosphere.Q.value=-3
    atmosphere.connect(master)
    labour=workAudio(ctx,atmosphere,districts)
    music=bus(master,.078)
    temple=bus(music)
    const echo=ctx.createDelay()
    echo.delayTime.value=.283
    music.connect(echo)
    echo.connect(bus(master,.19))
    echo.connect(bus(echo,.23))

    panner=ctx.createStereoPanner()
    panner.connect(atmosphere)
    street=bus(panner)
    hiss=ctx.createBuffer(2,120000,24000)
    for(let i=0;i<2;i++){
      const data=hiss.getChannelData(i)
      for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
    }
    function wash(buffer,low,high,rate) {
      const level=bus(atmosphere),src=ctx.createBufferSource()
      src.buffer=buffer
      src.loop=true
      const bottom=ctx.createBiquadFilter(),top=ctx.createBiquadFilter()
      bottom.type='highpass'
      bottom.frequency.value=low
      top.frequency.value=high
      top.Q.value=-3
      const lfo=ctx.createOscillator()
      lfo.frequency.value=rate
      lfo.connect(bus(top.frequency,high*.32))
      lfo.start()
      src.connect(bottom).connect(top).connect(level)
      src.start(0,Math.random()*buffer.duration)
      return level
    }
    rain=wash(hiss,640,6200,.119)
    wind=wash(hiss,95,445,.067)
    water=wash(hiss,245,2100,.23)
  }

  function strike(out,partials,at,freq,volume,slide=false) {
    for(const [ratio,weight,tail] of partials) {
      const wave=ctx.createOscillator(),env=bus(out)
      wave.frequency.value=freq*ratio
      if(slide) {
        wave.frequency.setValueAtTime(freq*ratio*.893,at)
        wave.frequency.exponentialRampToValueAtTime(freq*ratio,at+.2)
      }
      env.gain.setValueAtTime(0,at)
      env.gain.linearRampToValueAtTime(weight*volume,at+(partials===bronze ? .065 : .012))
      env.gain.exponentialRampToValueAtTime(.0001,at+tail)
      wave.connect(env)
      wave.start(at)
      wave.stop(at+tail+.01)
    }
  }

  function splash(t,power=1){
    const noise=ctx.createBufferSource(),band=ctx.createBiquadFilter(),env=bus(master)
    noise.buffer=hiss
    band.type='bandpass'
    band.frequency.setValueAtTime(1840,t)
    band.frequency.exponentialRampToValueAtTime(485,t+.18)
    env.gain.setValueAtTime(.001,t)
    env.gain.linearRampToValueAtTime(.096*power,t+.036)
    env.gain.exponentialRampToValueAtTime(.0001,t+.32)
    noise.connect(band).connect(env)
    noise.start(t,Math.random()*(hiss.duration-.36),.34)
  }

  async function toggle() {
    if(!ctx) {
      const Audio=globalThis.AudioContext || globalThis.webkitAudioContext
      if(!Audio)return false
      ctx=new Audio()
      init()
    }
    enabled=!enabled
    clearTimeout(pause)
    if(enabled) {
      await ctx.resume()
      if(enabled)master.gain.setTargetAtTime(.72,ctx.currentTime,.19)
    } else {
      master.gain.setTargetAtTime(0,ctx.currentTime,.023)
      pause=setTimeout(()=>{if(!enabled)ctx.suspend()},180)
    }
    return enabled
  }

  function update(x,z,phase,yaw=0,y=0,rainfall=0,tick=0,jobs,fog=0,lensY) {
    const night=phase===3
    if(!enabled || ctx.currentTime<nextMix)return
    const t=ctx.currentTime
    nextMix=t+.1
    labour(tick,jobs,x,z,yaw,y)
    const event=audible(spots.concat(nearby(x,z)),x,z,yaw,phase,y)
    if(event&&t>=nextStreet){
      playStreet(ctx,street,hiss,strike,event,t+.05)
      current=event
      nextStreet=t+(event.kind==='drum'?10:3.7)+Math.random()*3
    }
    const same=event&&current?.source===event.source&&current.kind===event.kind
    street.gain.setTargetAtTime(same?event.gain:0,t,.061)
    panner.pan.setTargetAtTime(event?.pan??0,t,.092)
    const near=(distance,reach)=>1/(1+(distance/reach)**2)
    const mix=(g,v)=>g.gain.setTargetAtTime(v,t,.54)
    mix(wind,(night ? .041 : .053)+.053*rainfall)
    mix(rain,.119*rainfall)
    const shore=waterMix(x,z,y)
    const damp=mistMix(phase,fog,shore.level,lensY??y+1.67)
    atmosphere.frequency.setTargetAtTime(Math.min(damp.cutoff,ctx.sampleRate*.46),t,.28)
    mix(water,shore.level*damp.water)
    const travel=lastX===undefined?0:Math.hypot(x-lastX,z-lastZ)
    lastX=x;lastZ=z
    if(shore.wading&&lensY===undefined&&travel<2.1){
      steps+=travel
      if(steps>.86){splash(t+.01);steps%=.86}
    }else steps=0
    mix(temple,.075+.81*near(Math.hypot(x-47,z+56),42))
    if(t>=nextPhrase) {
      for(const [beat,pitch,slide] of phrases[phrase++%phrases.length]){
        strike(music,string,t+.18+beat*(night?1.22:1),146.83*2**(pitch/12),.68+.28*Math.random(),slide)
      }
      nextPhrase=t+(night?15:11)+Math.random()*5
    }
    // At the storytelling platform the block strikes just before the drum.
    const stage=near(Math.hypot(x+9.5,z-57),5.7)
    if(night&&stage>.14&&t>=nextClap){
      const wood=[[1,1,.081],[1.824,.59,.052],[3.2,.34,.041]]
      strike(master,wood,t+.08,541,.102*stage)
      strike(master,wood,t+.53,173,.077*stage)
      strike(master,wood,t+.69,149,.065*stage)
      nextClap=t+10.5+Math.random()*7
    }
    if(t>=nextBell){
      strike(temple,bronze,t+2.75,97.8,.88)
      nextBell=t+32+Math.random()*20
    }
  }
  return {toggle,update,step(power){if(enabled)splash(ctx.currentTime+.01,power)}}
}

// Approximation for the mix, not a measured acoustic model. Apply the
// deepest filtering only during the low pass over a misty surface.
export function mistMix(phase,fog,level,height){
  const low=Math.max(0,Math.min(1,(3.4-height)/3.4))
  const water=Math.max(0,Math.min(1,level/.071))*low
  const dense=Math.min(1,fog*.86+(phase===0?.66:0))
  const damp=dense*(.095+.905*water)
  return {cutoff:17500*Math.pow(538/17500,damp),water:1+.51*water}
}
