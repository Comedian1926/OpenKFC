import {rowSoil} from './rowSoil.js'
import {southwestSoil} from './southwestSoil.js'
import {addressKey} from '../capital/trades.js'
import {yardWear} from './yardWear.js'
import {extents,facing,flat} from '../capital/bearing.js'
import * as T from 'three'
import {rng} from '../craft.js'

// Four independent, maximum-composited footprints. Use metres for both
// the soft fringe and the interior so a long path has no stretched ends.
export function yardGround(center,n,clip={left:0,top:0,right:n,bottom:n}){
  const a=new Uint8Array(n*n*4)
  const map=new T.DataTexture(a,n,n)
  map.magFilter=map.minFilter=T.LinearFilter
  function mark(x,z,w,d,ch,spread,weight=1,axis){
    const [a0,b0]=extents(w,d,axis),[c,s]=axis??flat
    const u=x-center.x+n/4,v=z-center.y+n/4
    const x0=Math.max(clip.left,Math.floor(2*(u-a0-spread))),x1=Math.min(clip.right,2*(u+a0+spread))
    const z0=Math.max(clip.top,Math.floor(2*(v-b0-spread))),z1=Math.min(clip.bottom,2*(v+b0+spread))
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      const px=.5*i+.25-u,pz=.5*j+.25-v
      const dx=Math.max(0,Math.abs(px*c+pz*s)-w)
      const dz=Math.max(0,Math.abs(pz*c-px*s)-d)
      const f=Math.max(0,1-(dx*dx+dz*dz)/(spread*spread))
      const k=4*(j*n+i)+ch
      a[k]=Math.max(a[k],Math.round(255*weight*f*f))
    }
  }
  function stamp(lot,workshop){
    const {x,z,type,yard}=lot
    const box=(...p)=>mark(...p,lot.axis)
    if(type<0){
      mark(x,z,0,0,0,4.86)
      mark(x,z,0,0,1,3.11)
      mark(x,z,.19,.19,3,.81)
    }
    // Three overlapping footprints describe a widening entrance, the worn
    // diagonal to the road and a sheltered patch along one end of the eave.
    if(lot.annexes)southwestSoil(lot,mark)
    else if(lot.roof?.rowStyle!==undefined)rowSoil(lot,mark,workshop)
    else if(lot.roof){
      const k=addressKey(x,z),[c,s]=facing(lot)
      const half=lot.side%2?lot.d:lot.w,depth=lot.side%2?lot.w:lot.d
      const sign=k&1?1:-1,skew=sign*(.09+(k>>>4)%26*.01)
      const a=Math.atan2(-s,c)+skew,axis=[Math.cos(a),Math.sin(a)]
      const forward=(k>>>9)%8*.27+1.5
      mark(x+s*(depth+.32),z+c*(depth+.32),half*.86,.62,0,1.4,.89,[c,-s])
      mark(x+s*(depth+forward)+c*skew*forward,z+c*(depth+forward)-s*skew*forward,
        .49+(k>>>11)%5*.11,forward,2,1.09,.83,axis)
      const u=sign*half*.68,v=depth+.97
      mark(x+s*v-c*u,z+c*v+s*u,half*.28,.22+(k>>>18)%8*.14,1,1.13,.92,axis)
    }
    if(lot.plot){
      const {x,z,w,d,depth}=lot.plot
      const {axis,length,bank,strength}=yardWear(lot)
      box(x,z,w,d,0,1.38,.92)
      mark(x,z,length*.45,.54,2,1.11,.89,axis)
      const a=depth*.36
      box(...bank,lot.side%2?a:.24,lot.side%2?.24:a,1,.91,strength)
    }
    if(lot.passage||lot.apron){
      const {x,z,w,d}=(lot.passage||lot.apron)
      box(x,z,w,d,0,1.7,.79)
      box(x,z,w>d?w:.81,w>d?.81:d,2,1.15,.85)
    }
    if(lot.stand){
      const {x,z,w,d}=lot.stand.parts[0]
      box(x,z,w*.81,d*.81,3,.76,.79)
      box(x,z,w,d,2,1.08,.73)
    }
    if(!workshop&&lot.curb){
      const {x,z,w,d,kind}=lot.curb
      box(x,z,w*.87,d*.78,3,.31,.93)
      box(x,z,w,d,kind==='water'||kind==='seedling'?1:0,.75,.78)
    }
    if(!workshop)for(const item of lot.stoops??[]){
      const {x,z,w,d,id}=item
      box(x,z,w*.91,d*.89,3,.54,id===4?.84:.62)
      box(x,z,w,d,0,1.53,.86)
      if(id===1||id===2||id===5)box(x,z,w,d,1,1.14,.79)
    }
    if(lot.service){
      const {x,z,w,d}=lot.service,plot=lot.plot
      box(plot.x,plot.z,plot.w*.78,plot.d*.78,0,1.28,.68)
      box(x,z,w*.91,d*.91,3,.77,.91)
      box(x,z,w,d,1,.67,.78)
    }
    if(!yard)return
    const gate=yard[0],[c,s]=facing(gate),swap=gate.side%2
    box(gate.x-9*s,gate.z-9*c,swap?7:6,swap?6:7,0,4.75,1)
    for(const {kind,x,z,w,d,rear,turn} of yard){
      if(rear&&kind==='return'){
        box(x,z,w,d,3,.72,.8)
        box(x,z,w,d,1,1.47,.72)
      }
      if(kind==='portal'||kind==='innerHall'||kind==='return'||kind==='croft'||kind==='stem')continue
      if(kind==='path'){
        box(x,z,w,d,2,1.46,1)
        continue
      }
      box(x,z,w*.72,d*.72,3,.84,kind==='rack'?.47:.84)
      box(x,z,w*.7,d*.7,1,1.57,kind==='basin'?1:.74)
      if(rear){
        const u=x+turn*c*1.07,v=z-turn*s*1.07
        box(u,v,w*.63,d*.63,0,1.44,.93)
        box(u,v,w*.49,d*.49,2,1.38,kind==='wash'?.89:.63)
      }
    }
  }
  // The pair of ruts follows the local direction, including both arms
  // of a bend. Feather the end caps into the adjoining parcel.
  function alley({x,z,w,d,width,axis}){
    const [a,b]=extents(w,d,axis),[c,s]=axis??flat
    if(Math.abs(x-center.x)>a+n/4+4||Math.abs(z-center.y)>b+n/4+4)return
    const half=width/2
    mark(x,z,w+(d?half*.61:0),d+(w?half*.61:0),2,.87,.63,axis)
    for(const sign of [-1,1]){
      const dx=sign*(d?c:-s),dz=sign*(d?s:c)
      mark(x+dx*.78,z+dz*.78,w,d,2,.42,1,axis)
      mark(x+dx*half,z+dz*half,w,d,1,.81,.51,axis)
    }
  }
  return {map,stamp,alley,mark,clear(){a.fill(0)}}
}

// Periodic, linear data. One tile covers 3.7 m. R is grain, G holds
// raised aggregate and its recessed edge, B is a low-frequency soil mask.
export function aggregate(){
  const n=512,random=rng(86513),data=new Uint8Array(n*n*4)
  const index=(i,j)=>((j&(n-1))*n+(i&(n-1)))*4
  for(let k=0;k<data.length;k+=4){
    data[k]=random()*256
    data[k+1]=68
    data[k+3]=255
  }
  const mix=(a,b,t)=>a+t*(b-a)
  for(const step of [4,16,64]){
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=i%step,v=j%step,x=i-u,y=j-v
      const row=z=>mix(data[index(x,z)],data[index(x+step,z)],u/step)
      data[index(i,j)+2]+=mix(row(y),row(y+step),v/step)/3
    }
  }
  for(let k=0;k<5200;k++){
    const x=Math.floor(random()*n),y=Math.floor(random()*n)
    const r=.65+4.8*random()**5,b=1+random()*2.2,t=random()*Math.PI
    const c=Math.cos(t)/r,s=Math.sin(t)/r,h=65+random()*120
    for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
      const d2=(c*i+s*j)**2+((c*j-s*i)*b)**2
      const p=index(x+i,y+j)+1
      if(d2<1)data[p]=Math.max(data[p],68+h*(1-d2*.8))
      else if(d2<1.7&&data[p]===68)data[p]=31
    }
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  return map
}
