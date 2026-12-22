import {assetWalls,walls,wallCuts} from "./plan.js"
import * as T from 'three'
import {expand,unpack} from '../loading/archive.js'

import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'
import {residentialCells} from '../loading/residentialCells.js'

export async function readWallPages(input,createWorker){
  await codec.ready
  const data=unpack(input),view=new DataView(data.buffer,data.byteOffset,data.byteLength)
  if(view.getUint32(0)!==0x4b465732)throw Error('Invalid wall pages')
  const start=8+view.getUint32(4,true)
  const {pages,mounts}=JSON.parse(new TextDecoder().decode(data.subarray(8,start)))
  const cuts=wallCuts(walls)
  if(cuts.length!==mounts.length||cuts.some((cut,i)=>pages[mounts[i]]?.width!==cut.width))
    throw Error('城墙分区与当前城门不匹配')
  const cells=residentialCells(data,start,pages,createWorker,435,12*1048576,input.pages)
  const assets=cells.sharedSections(mounts)
  assets.cells=cells
  return assets
}

export async function loadWallAssets(decode,stream=true){
  if(stream&&codec.supported){
    try{
      const response=await fetch(new URL('../architecture/wall-pages.bin',import.meta.url))
      if(!response.ok)throw Error('HTTP '+response.status)
      return await readWallPages(await expand(response),decode)
    }catch(error){
      console.warn('城墙预建读取失败，使用原始城墙',error.message)
    }
  }
  const file=await fetch(new URL('./ramparts.bin',import.meta.url))
  if(!file.ok)throw Error('城墙网格加载失败 '+file.status)
  return decodeWalls(await expand(file))
}

export function decodeWalls(bytes){
  const data=unpack(bytes)
  const view=new DataView(data.buffer,data.byteOffset,data.length)
  if(view.getUint32(0)!==0x4b465731)throw Error('Invalid rampart mesh signature')
  const sections=[],count=view.getUint32(4,true)
  let ptr=8
  for(let i=0;i<count;i++){
    const n=view.getUint32(ptr,true),length=view.getUint32(ptr+4,true),width=view.getFloat32(ptr+8,true)
    ptr+=12
    const packed=new Int16Array(data.buffer,data.byteOffset+ptr,8*n)
    ptr+=n*16
    const p=new Float32Array(n*3),uv=new Float32Array(n*2),c=new Float32Array(n*3)
    for(let j=0;j<n;j++){
      for(let k=0;k<3;k++){
        p[j*3+k]=packed[j*8+k]/1000
        c[j*3+k]=packed[j*8+5+k]/255
      }
      uv[j*2]=packed[j*8+3]/2048
      uv[j*2+1]=packed[j*8+4]/2048
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(p,3))
    geo.setAttribute('uv',new T.BufferAttribute(uv,2))
    geo.setAttribute('color',new T.BufferAttribute(c,3))
    geo.setIndex(new T.BufferAttribute(new Uint16Array(data.buffer,data.byteOffset+ptr,length).slice(),1))
    geo.computeVertexNormals()
    ptr+=length*2
    sections.push({width,geo})
  }
  if(ptr!==data.length)throw Error('Unexpected rampart data length')
  const source=wallCuts(assetWalls)
  if(source.length!==sections.length||source.some((p,i)=>Math.abs(p.width-sections[i].width)>.001))
    throw Error('城墙源网格与旧址不匹配')
  const pool=source.map((p,i)=>({...p,...sections[i]}))
  const fitted=new Map()
  return wallCuts(walls).map(({width,ring,tower},i)=>{
    const match=pool.filter(p=>(p.ring===2)===(ring===2)&&p.tower===tower).sort((a,b)=>Math.abs(a.width-width)-Math.abs(b.width-width))
    const best=match.filter(p=>Math.abs(p.width-width)<Math.abs(match[0].width-width)+1.4)
    const part=best[i%Math.min(2,best.length)],key=part.geo.uuid+':'+width
    if(!fitted.has(key)){
      const geo=part.geo.clone(),scale=width/part.width
      geo.scale(scale,1,1)
      const uv=geo.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*scale)
      fitted.set(key,{geo,width})
    }
    return fitted.get(key)
  })
}
