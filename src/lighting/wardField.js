import {parasolHeight} from '../capital/rowProps.js'
import {streetBody} from '../capital/rowVolumes.js'
import {streetHome} from '../capital/rowHouses.js'
import {passageLevel} from '../capital/rowPassages.js'
import {awningLevel,awningWidth,basketShade} from '../capital/rowShades.js'
import {daylight,elevations} from '../capital/southwestRooms.js'
import {westCornerBody,cornerForm} from '../capital/westCornerHome.js'
import {cornerLamps} from '../capital/westCornerHomeRooms.js'
import {occupiedHome,garrisonAt,garrisonPlans} from '../capital/garrisonRoomsPlan.js'
import {homeEntry,homeLamps} from '../capital/familyRooms.js'
import {yardShop,rearDoor,rearHalf} from '../capital/yardPassage.js'
import {openGallery} from '../capital/tradeGallery.js'
import {marketTrees,marketWest,marketEast,marketZ,courtTree} from '../capital/stoneMarketPlan.js'
import {soilPages} from '../capital/livedYards.js'
import {top as topOf} from '../travel.js'
import {pitch,datum} from '../capital/relief.js'
import {extents,flat,facing,within} from '../capital/bearing.js'
import {stampWindows} from './rooms.js'
import {yardGround} from './yardGround.js'
import {fishSoil} from '../fish/ground.js'
import {guestSoil} from '../guest/ground.js'
import {lotusSoil} from '../lotus/ground.js'
import * as T from 'three'
import {span,forms} from '../capital/compounds.js'
import {shopTypes} from '../capital/trades.js'

const pendants=forms.map(([w,d,f])=>homeLamps(w,d,f))

// Half-metre texels snapped to world space. R stores lamp falloff, G facade
// proximity, B shelter height in decimetres, A the depth beneath a shop canopy.
// Read the same lots used for walking, never the camera-culled render list.
export function wardField(pages,fixtures,workshops){
  const n=256,half=n/4,data=new Uint8Array(n*n*4*4)
  const map=new T.DataTexture(data,n,n*4)
  map.magFilter=map.minFilter=T.LinearFilter
  const center=new T.Vector2()
  const grade=new Float32Array(12*12)
  const clip={left:0,top:0,right:n,bottom:n}
  const ground=yardGround(center,n,clip)
  let ready=false
  function stamp(lot,workshop){
    const corner=westCornerBody(lot)
    const {type,side,x,z,w,d,roof,stand,wallType,h,axis}=corner??streetBody(lot)
    if(type<0)return
    const [width,depth,floors]=corner?cornerForm:forms[type]
    const hall=garrisonPlans[garrisonAt(lot)?.use]
    const elevation=lot.annexes?elevations[roof.front]:streetHome(lot,forms[type])
    const gallery=openGallery(lot),home=occupiedHome(lot),door=home?homeEntry(type,width):0
    const shop=shopTypes.has(type),lamp=shop||type===6
    const rear=yardShop(lot)
    const cover=workshop?.shelter
    const link=roof?.passage,shade=!workshop&&basketShade(lot)
    const reach=stand?.detached||lamp?8:cover?3.6:link?link.w+.25:shade?2.71:2
    const [c,s]=facing(lot),[a,b]=axis??flat,[rx,rz]=extents(w,d,axis)
    const ox=x-center.x+half,oz=z-center.y+half
    if(floors)stampWindows(data,n,ox,oz,x,z,side,width,depth,floors,hall?.seed??type%3,
      shop||hall?.arcade,clip,axis,rear,gallery,hall?.skipRoom,elevation?.lightFaces??elevation?.lights,elevation?.highFaces)
    const x0=Math.max(clip.left,Math.floor((ox-rx-reach)*2)),x1=Math.min(clip.right,Math.ceil((ox+rx+reach)*2))
    const z0=Math.max(clip.top,Math.floor((oz-rz-reach)*2)),z1=Math.min(clip.bottom,Math.ceil((oz+rz+reach)*2))
    const canopy=gallery?(width>11?6.92:6.53):floors>1?3.56:shop?3.34:2.86
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      const dx=i*.5+.25-ox,dz=j*.5+.25-oz,k=(j*n+i)*4
      const u=Math.abs(c*dx-s*dz),v=s*dx+c*dz-depth*.5
      let gap=Math.max(Math.abs(dx*a+dz*b)-w,Math.abs(dz*a-dx*b)-d,0)
      const localX=c*dx-s*dz
      const entry=elevation?.inset&&localX<elevation.cut?elevation.inset:0
      if(entry)gap=Math.max(gap,Math.min(entry+v,elevation.cut-localX))
      const inside=(home||hall)&&u<width/2&&v< -entry&&v> -depth
      if(inside){
        const localZ=v+depth*.5
        for(const [px,py,pz,storey] of corner?cornerLamps:hall?.lamps??elevation?.lamps??pendants[type]){
          const du=px-localX,dv=pz-localZ,r=du*du+dv*dv
          if(r>=18)continue
          const flux=Math.round(182*(1-r/18)**2/(1+.156*r)),p=k+(storey+1)*4*n*n
          if(flux<=data[p+3])continue
          data[p]=Math.round(128+25*(du*c+dv*s))
          data[p+1]=Math.round(128+25*(dv*c-du*s))
          data[p+2]=Math.round(64*(py-4*storey))
          data[p+3]=flux
        }
        const dist=hall?.through?Math.min(-v,depth+v):-v
        const aperture=elevation?daylight(elevation,localX,dist-entry):Math.max(0,1-dist/4.5)*Math.max(0,1-Math.abs(localX-door)/((hall?.opening??1.3)+.37*dist))
        data[k+3]=Math.max(data[k+3],Math.round(255*aperture))
      }
      const under=lamp&&u<width/2+.28&&v>-.5&&v<(shop?2.04:1.17)
      const building=elevation?.volume?.ceiling??roof?.tier?.eave??roof?.eave??(wallType||type>=24?h:2.5)
      const y=gap<.48||entry&&elevation.mass===1&&v<.5?building:under?canopy:0
      data[k+1]=Math.max(data[k+1],Math.round(255*(inside?Math.max(.14,1-.62*Math.min(width/2-u,-v-entry,depth+v)):Math.max(0,1-gap*.64)**2)))
      if(cover){
        const a=i+2*(center.x-half)-cover.x,b=j+2*(center.y-half)-cover.z
        if(a>=0&&b>=0&&a<cover.w&&b<cover.d)
          data[k+2]=Math.max(data[k+2],cover.heights[b*cover.w+a])
      }else data[k+2]=Math.max(data[k+2],Math.round(y*10))
      if(link){
        const across=(localX-link.x)*2/link.w,along=(v+depth*.5-link.z)*2/link.d
        if(Math.abs(across)<=1&&Math.abs(along)<=1){
          data[k+2]=Math.max(data[k+2],Math.round(10*passageLevel(across,along)))
          data[k+3]=Math.max(data[k+3],Math.round(95+81*(1-Math.abs(along))))
        }
      }
      if(shade){
        const across=(localX-shade.x)*2/awningWidth,t=.5+(v+depth*.5-shade.z)/shade.d
        if(Math.abs(across)<=1&&t>=0&&t<=1){
          data[k+2]=Math.max(data[k+2],Math.round(10*awningLevel(across,t)))
          data[k+3]=Math.max(data[k+3],Math.round(168-95*t))
        }
      }
      if(under)data[k+3]=Math.max(data[k+3],Math.round(255*Math.min(1,1.13-v*.37)))
      if(stand?.parts[1]){
        const sign=stand.side===1?1:-1
        const lateral=stand.detached?-sign*(dz+z-stand.z):c*dx-s*dz-stand.sign*width*.275
        const forward=stand.detached?sign*(dx+x-stand.x):v-1.91
        const round=stand.style==='parasol'
        const distance=Math.hypot(lateral,forward)
        if(round?distance<1.31:Math.abs(lateral)<1.3&&Math.abs(forward)<.82){
          const height=round?2.82-.496*(distance/1.32)**1.45:2.64-.16*forward
          data[k+2]=Math.max(data[k+2],Math.round(height*10))
          data[k+3]=Math.max(data[k+3],152)
        }
      }
      if(shop&&u<width/2&&v<0&&v> -3.4){
        // Light from the open front falls off towards the paper screens.
        const openness=Math.min(1,1+v/3.4)
        data[k]=Math.max(data[k],Math.round(116*(.24+.76*openness)))
        data[k+3]=Math.max(data[k+3],Math.round(255*openness))
      }
      if(rear&&u<width/2&&v> -depth&&v<4.5-depth){
        const inward=v+depth,lateral=Math.abs(c*dx-s*dz-rearDoor*width/10)
        const aperture=Math.max(0,1-lateral/(rearHalf*width/10+.34*inward))
        data[k+3]=Math.max(data[k+3],Math.round(255*aperture*(1-inward/4.5)))
      }
      if(lamp&&v>-.4){
        const d2=(u-width/2+.93)**2+(v-(shop?1.77:.90))**2
        if(d2<26)data[k]=Math.min(255,data[k]+Math.round(255*(1-d2/26)**2/(1+.34*d2)))
      }
    }
  }
  function leanRoof(item,service=false){
    const {x,z,w,d,axis}=item,[c,s]=facing(item,item.turn),[rw,rd]=extents(w,d,axis),[a,b]=axis??flat
    const u=x-center.x+half,v=z-center.y+half
    for(let j=Math.max(clip.top,Math.floor(2*(v-rd)));j<Math.min(clip.bottom,2*(v+rd));j++)
      for(let i=Math.max(clip.left,Math.floor(2*(u-rw)));i<Math.min(clip.right,2*(u+rw));i++){
        const dx=i*.5+.25-u,dz=j*.5+.25-v,k=4*(j*n+i)
        if(Math.abs(dx*a+dz*b)>w||Math.abs(dz*a-dx*b)>d)continue
        const forward=s*dx+c*dz
        // Vat cloth and oven tiles slope towards the aisle. Store the
        // actual local height so rain still hits the upper roof surface.
        const t=(forward+.746)/1.48
        const y=service?item.h-.025-.45*t-.069*Math.sin(Math.PI*t):1.767-.237*forward
        data[k+2]=Math.max(data[k+2],Math.round(y*10))
        data[k+3]=Math.max(data[k+3],service?Math.round(84+124*t):150)
      }
  }
  function portal(item){
    const {x,z,roof,variant}=item
    const ox=x-center.x+half,oz=z-center.y+half
    const [c,s]=facing(item)
    for(let j=Math.max(clip.top,Math.floor(oz*2-12));j<Math.min(clip.bottom,oz*2+12);j++)
      for(let i=Math.max(clip.left,Math.floor(ox*2-12));i<Math.min(clip.right,ox*2+12);i++){
        const dx=i*.5+.25-ox,dz=j*.5+.25-oz,k=(j*n+i)*4
        const u=Math.abs(c*dx-s*dz),v=s*dx+c*dz
        if(u<roof.hw&&Math.abs(v)<roof.hd){
          data[k+2]=Math.max(data[k+2],Math.round(10*roof.eave))
          data[k+3]=Math.max(data[k+3],122)
        }
        if(variant){
          const d2=(u-1.6)**2+(v-roof.hd*.68)**2
          if(d2<16)data[k]=Math.max(data[k],Math.round(218*(1-d2/16)**2/(1+.36*d2)))
        }
      }
  }
  function lineLamps({lamps}){
    for(const lamp of lamps){
      const u=lamp.x-center.x+half,v=lamp.z-center.y+half
      for(let j=Math.max(clip.top,Math.floor(2*v-9));j<Math.min(clip.bottom,2*v+9);j++)
        for(let i=Math.max(clip.left,Math.floor(2*u-9));i<Math.min(clip.right,2*u+9);i++){
          const r=(i*.5+.25-u)**2+(j*.5+.25-v)**2,k=4*(j*n+i)
          if(r<16)data[k]=Math.max(data[k],Math.round(208*lamp.size*(1-r/16)**2/(1+.267*r)))
        }
    }
  }
  function arbor(item){
    const {x,z,scale,w,d}=item,[c,s]=facing(item),[co,si]=item.axis??flat
    const u=x-center.x+half,v=z-center.y+half
    const a=u+.764*c*scale+.308*s,b=v-.764*s*scale+.308*c
    for(let j=Math.max(clip.top,Math.floor(2*v-11));j<Math.min(clip.bottom,2*v+11);j++)
      for(let i=Math.max(clip.left,Math.floor(2*u-11));i<Math.min(clip.right,2*u+11);i++){
        const dx=i*.5+.25,dz=j*.5+.25,k=4*(j*n+i)
        const r=(dx-a)**2+(dz-b)**2
        if(r<12)data[k]=Math.max(data[k],Math.round(186*(1-r/12)**2/(1+.57*r)))
        if(item.parasol){
          const p=item.parasol,q=Math.hypot(dx+center.x-half-p.x,dz+center.y-half-p.z)
          if(q<=p.w){
            data[k+2]=Math.max(data[k+2],Math.round(10*parasolHeight(q)))
            data[k+3]=Math.max(data[k+3],139)
          }
        }else if(Math.abs((dx-u)*co+(dz-v)*si)<w&&Math.abs((dz-v)*co-(dx-u)*si)<d){
          data[k+2]=Math.max(data[k+2],24)
          data[k+3]=Math.max(data[k+3],94)
        }
      }
  }
  function update(p){
    const x=Math.round(p.x/8)*8,z=Math.round(p.z/8)*8
    if(ready&&center.x===x&&center.y===z)return
    const dx=2*(x-center.x),dz=2*(z-center.y)
    center.set(x,z)
    const ix=Math.floor(x/pitch)-5,iz=Math.floor(z/pitch)-5
    for(let j=0;j<12;j++)for(let i=0;i<12;i++)grade[j*12+i]=datum((ix+i)*pitch,(iz+j)*pitch)
    if(!ready||Math.abs(dx)>=n||Math.abs(dz)>=n){
      ready=true
      paint(x,z,0,0,n,n)
    }else{
      // One overlap-safe move per texture. Bytes wrapping across rows or
      // storeys land exclusively in the strips that paint clears below.
      const shift=4*(dz*n+dx)
      for(const a of [data,ground.map.image.data])
        a.copyWithin(Math.max(0,-shift),Math.max(0,shift))
      const left=Math.max(0,-dx),right=Math.min(n,n-dx)
      if(dx)paint(x,z,dx>0?right:0,0,dx>0?n:left,n)
      // Exclude the first strip: lamp falloff adds, so a corner must
      // never be stamped twice on a diagonal step.
      if(dz)paint(x,z,left,dz>0?n-dz:0,right,dz>0?n:-dz)
    }
    map.needsUpdate=true
    ground.map.needsUpdate=true
  }
  function paint(x,z,left,top,right,bottom){
    Object.assign(clip,{left,top,right,bottom})
    for(const a of [data,ground.map.image.data]){
      if(!left&&right===n&&top===0&&bottom===n)a.fill(0)
      else for(let base=0;base<a.length;base+=4*n*n)
        for(let j=top;j<bottom;j++)a.fill(0,base+4*(j*n+left),base+4*(j*n+right))
    }
    // Free-standing cloth roofs have no lot wall to stamp. Only the
    // part inside this update strip needs to be copied after a move.
    for(const {shelter:g} of workshops?.courts??[]){
      if(!g)continue
      const u=g.x-2*(x-half),v=g.z-2*(z-half)
      for(let j=Math.max(v,top);j<Math.min(v+g.d,bottom);j++){
        for(let i=Math.max(u,left);i<Math.min(u+g.w,right);i++){
          const k=4*(j*n+i)+2
          data[k]=Math.max(data[k],g.heights[(j-v)*g.w+i-u])
        }
      }
    }
    // The street trees are placed outside the lot generator. Stamp their
    // roots in the same clipped soil channels as trees on ordinary lots.
    fishSoil(x,z,half,ground.mark)
    guestSoil(x,z,half,ground.mark)
    lotusSoil(x,z,half,ground.mark)
    if(x>=marketWest-half-2&&x<=marketEast+half+2&&Math.abs(z-marketZ)<=half+10){
      for(const tree of marketTrees)if(tree!==courtTree){
        const {x:tx,z:tz,width}=tree
        ground.mark(tx,tz,width*.36,.13,3,.79,.94)
        ground.mark(tx,tz,width*.49,.11,1,.86,.69)
      }
    }
    for(let i=Math.floor((x-half-10)/span);i<=Math.floor((x+half+10)/span);i++)
      for(let j=Math.floor((z-half-10)/span);j<=Math.floor((z+half+10)/span);j++){
        for(const path of pages.alleys?.(i,j)??[])ground.alley(path)
        workshops?.soil(i,j,ground.mark)
        for(const g of soilPages(i,j)){
          for(const m of g.marks)ground.mark(m.x,m.z,m.w,m.d,m.ch,m.spread,m.strength,m.axis)
          for(const o of g.solids)if(o.roof){
            // Stop rain under the eaves. This pavilion has open sides.
            const [rx,rz]=extents(o.w,o.d,o.axis)
            for(let b=Math.max(top,Math.floor(n/2+2*(o.z-z-rz)));b<Math.min(bottom,n/2+2*(o.z-z+rz));b++)
              for(let a=Math.max(left,Math.floor(n/2+2*(o.x-x-rx)));a<Math.min(right,n/2+2*(o.x-x+rx));a++){
                const u=x+(a+.5)*.5-half,v=z+(b+.5)*.5-half
                if(!within(o,u,v,o.w,o.d))continue
                const k=(b*n+a)*4
                data[k+2]=Math.max(data[k+2],Math.round(topOf(o,u,v)*10))
                data[k+3]=164
              }
          }
        }
        for(const lot of pages.get(i,j)){
          const workshop=workshops?.at(lot)
          stamp(lot,workshop)
          ground.stamp(westCornerBody(lot)??lot,workshop)
          if(lot.service?.k===3||lot.service?.k===5)leanRoof(lot.service,true)
          if(lot.strand)lineLamps(lot.strand)
          if(!workshop&&lot.stoops)for(const item of lot.stoops)if(item.id===2)arbor(item)
          if(lot.yard){
            portal(lot.yard[0])
            for(const part of lot.yard){
              if(part.kind==='return')stamp({...part,type:part.wallType})
              if(part.kind==='fuel')leanRoof(part)
              if(part.kind==='innerHall')portal(part)
            }
          }
        }
      }
    fixtures?.paint(data,n,x,z,clip)
  }
  // Adapt to broad shelter, not a single overhanging tile or a lone
  // ridge. Height samples share the atlas already used by rain and lamps.
  function cover(eye){
    const u=Math.floor(n/2+(eye.x-center.x)*2),v=Math.floor(n/2+(eye.z-center.y)*2)
    if(!ready||Math.min(u,v)<4||Math.max(u,v)>=n-4)return 0
    const y=eye.y-datum(eye.x,eye.z)
    if(y<0||y>25)return 0
    let total=0
    for(let j=-4;j<=4;j+=4)for(let i=-4;i<=4;i+=4){
      const height=data[4*((v+j)*n+u+i)+2]*.1
      total+=T.MathUtils.smoothstep(height-y,.56,1.87)
    }
    return T.MathUtils.smoothstep(total,4,9)
  }
  return {map,ground:ground.map,center,grade,update,cover}
}
// 36 vertex uniforms share the exact grid with rain and shaded surfaces.
// All heights in the baked shelter / window / irradiance fields are local.
export const gradeGLSL=`
  uniform vec2 wardCenter;
  uniform vec4 gradeGrid[36];
  float groundSample(int k){return gradeGrid[k/4][k%4];}
  float cityDatum(vec2 xz){
    vec2 cell=clamp(xz/${pitch}.-floor(wardCenter/${pitch}.)+5.,vec2(0.),vec2(10.999));
    vec2 t=fract(cell);
    int k=int(cell.x)+12*int(cell.y);
    float a=groundSample(k+1),b=groundSample(k+12);
    if(t.x+t.y<=1.)return (1.-t.x-t.y)*groundSample(k)+t.x*a+t.y*b;
    return (t.x+t.y-1.)*groundSample(k+13)+(1.-t.y)*a+(1.-t.x)*b;
  }
`
export const wardGLSL=`
  varying float groundLevel;
  uniform vec2 wardCenter;
  uniform sampler2D wardMap;
  vec4 wardTexel(vec2 uv){
    #ifdef COMPACT_WARD
      uv.y=clamp(uv.y*1024.,.5,1023.5)/1240.;
    #endif
    return textureLod(wardMap,uv,0.);
  }
  vec4 sampleWard(vec3 p){
    vec2 offset=abs(p.xz-wardCenter);
    float edge=max(offset.x,offset.y);
    if(edge>=64.)return vec4(0.);
    vec2 uv=.5+(p.xz-wardCenter)/128.;
    return wardTexel(vec2(uv.x,uv.y*.25))*(1.-smoothstep(49.,64.,edge));
  }
`
