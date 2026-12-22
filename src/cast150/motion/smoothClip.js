import {Interpolant,InterpolateLinear} from 'three'

// Cubic Hermite interpolation on the original timeline. Cap slopes at
// reversals so a planted foot or held pose stays still between equal keys.
class PoseCurve extends Interpolant {
  constructor(track,slopes,result){
    super(track.times,track.values,track.getValueSize(),result)
    this.slopes=slopes
  }
  interpolate_(end,t0,t,t1){
    const u=(t-t0)/(t1-t0),w=u*u*(3-2*u)
    const left=u*(1-u)*(1-u)*(t1-t0),right=-u*u*(1-u)*(t1-t0)
    const {resultBuffer:out,sampleValues:v,slopes:m,valueSize:n}=this
    for(let j=0;j<n;j++){
      const k=end*n+j
      out[j]=v[k-n]*(1-w)+v[k]*w+left*m[k-n]+right*m[k]
    }
    if(n===4){
      const inv=1/Math.sqrt(out[0]**2+out[1]**2+out[2]**2+out[3]**2)
      for(let j=0;j<4;j++)out[j]*=inv
    }
    return out
  }
}

function curvedTrack(track,loop){
  const n=track.getValueSize(),last=track.times.length-1
  const rotation=track.ValueTypeName==='quaternion'
  if(last<2||track.getInterpolation()!==InterpolateLinear||
    !(rotation&&n===4||track.ValueTypeName==='vector'&&n===3))return
  const {times:t,values:v}=track
  const slopes=new Float32Array(v.length)
  // q and -q represent one orientation. Follow the short arc throughout.
  if(rotation)for(let k=n;k<v.length;k+=n){
    let dot=0
    for(let j=0;j<n;j++)dot+=v[k+j]*v[k+j-n]
    if(dot<0)for(let j=0;j<n;j++)v[k+j]*=-1
  }
  for(let j=0;j<n;j++)if(Math.abs(v[j]-v[last*n+j])>1e-5)loop=false
  for(let f=0;f<=last;f++){
    if(!loop&&(f===0||f===last))continue
    const before=f===0?last:f,after=f===last?0:f
    for(let j=0;j<n;j++){
      const a=(v[before*n+j]-v[(before-1)*n+j])/(t[before]-t[before-1])
      const b=(v[(after+1)*n+j]-v[after*n+j])/(t[after+1]-t[after])
      if(a*b>0)slopes[f*n+j]=2*a*b/(a+b)
    }
  }
  track.createInterpolant=result=>new PoseCurve(track,slopes,result)
}

const cache=new WeakMap()
export function smoothClip(source){
  if(cache.has(source))return cache.get(source)
  const clip=source.clone()
  const loop=source.userData?.loop??(/_Loop$/.test(source.name)||source.name==='Glide')
  for(const track of clip.tracks)curvedTrack(track,loop)
  cache.set(source,clip)
  return clip
}
