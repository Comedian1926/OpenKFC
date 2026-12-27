import {edgeShadows} from './edgeHomes.js'
import {northYardShadow} from './northYard.js'
import {expand,unpack} from '../loading/archive.js'
import {DataTexture,RGFormat,LinearFilter,LinearMipmapLinearFilter} from 'three'
import {span} from './compounds.js'
import {teaRoomFootprint} from './bridgeMarket.js'

export const size=3456,metres=3,west=-5184,north=-5904
export const species=['scholar','willow','ginkgo']
export async function loadCopse(){
  const file=await fetch(new URL('./copse.bin',import.meta.url))
  if(!file.ok)throw Error('坊林数据加载失败 '+file.status)
  return readCopse(await expand(file))
}

export function readCopse(bytes){
  const raw=unpack(bytes),data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
  const end=4+size*size*2
  if(raw.length<=end||data.getUint32(0)!==0x4b464302)throw Error('Invalid copse atlas')
  const soil=raw.subarray(4,end)
  northYardShadow(soil,size,west,north,metres)
  edgeShadows(soil,size,west,north,metres)
  const map=new DataTexture(soil,size,size,RGFormat)
  map.name='坊林·土壤与屋面高度'
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  const pages=new Map()
  for(let k=end;k<raw.length;){
    const i=data.getInt8(k++),j=data.getInt8(k++),n=raw[k++]
    if(!n||k+6*n>raw.length||pages.has(i*256+j))throw Error('Invalid copse page')
    pages.set(i*256+j,[k,k+6*n])
    k+=6*n
  }
  function visit(i,j,emit){
    const page=pages.get(i*256+j)
    if(!page)return
    for(let k=page[0];k<page[1];k+=6){
      const x=i*span+data.getUint16(k,true)/32,z=j*span+data.getUint16(k+2,true)/32
      if(teaRoomFootprint(x,z))continue
      emit(x,z,species[raw[k+4]>>1],1+(raw[k+4]&1),raw[k+5]/28)
    }
  }
  function sample(x,z,channel=0){
    const i=Math.floor((x-west)/metres),j=Math.floor((z-north)/metres)
    return i<0||j<0||i>=size||j>=size?0:soil[2*(i+j*size)+channel]/255
  }
  return {map,sample,visit,height:(x,z)=>sample(x,z,1)*25.5}
}

// Decoded rows own the renderer's cached tree transforms. Only keep a
// neighbourhood of pages, even on a gate-to-gate trip. Visibility and the
// inner seam are still evaluated for every camera bucket.
export function copsePages(source,limit=320){
  const pages=new Map()
  return {visit(i,j,emit){
    const key=i*256+j
    let rows=pages.get(key)
    if(rows)pages.delete(key)
    else{
      rows=[]
      source.visit(i,j,(x,z,kind,variant,space)=>rows.push({x,z,kind,variant,space,tree:null}))
      if(pages.size>=limit)pages.delete(pages.keys().next().value)
    }
    pages.set(key,rows)
    for(const row of rows)emit(row.x,row.z,row.kind,row.variant,row.space,row)
  }}
}

// Classify both passes in the same 1/32 m grid as the tree seed. Each trunk
// belongs to exactly one pass, even while moving across a 144 m seam.
export function visitOuter(copse,p,inner,outer,view,place){
  function emit(x,z,kind,variant,space,row){
    const r=Math.hypot(x-p.x,z-p.z)
    if(r>inner&&r<=outer&&view.inView(x,z,r))place(x,z,kind,variant,space,row)
  }
  for(let i=Math.floor((p.x-outer)/span);i<=Math.floor((p.x+outer)/span);i++)
    for(let j=Math.floor((p.z-outer)/span);j<=Math.floor((p.z+outer)/span);j++){
      const x=(i+.5)*span,z=(j+.5)*span,r=Math.hypot(x-p.x,z-p.z)
      if(r+102>inner&&r-102<outer&&view.inView(x,z,r,120))copse.visit(i,j,emit)
    }
}
