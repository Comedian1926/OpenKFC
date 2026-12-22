import * as T from 'three'

const white=[1,1,1]
const grades={leaf:[.79,.77,.94],wood:[1.05,1.19,1.34],stone:[.184,.221,.264]}

// Source layout is frozen by scripts/song-teahouse/rt/pack.py. Move the
// source pivots to the roots before applying the city's ground and wind.
export function decodeMarket(buffer){
  const header=new DataView(buffer).getUint32(0,true)
  const models=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,header)))
  const shared=new Map()
  return models.map(({name,offset,anchor,parts})=>({
    name,
    parts:parts.map(part=>{
      const {n,count,kind,lo,span,gain}=part
      if(part.shared!==undefined){
        const g=shared.get(part.shared)
        if(!g)throw Error('Missing shared roof at '+part.shared)
        return {kind,g,part}
      }
      const start=4+header+offset+part.offset
      const src=new DataView(buffer,start,17*n)
      const position=new Float32Array(n*3),normal=new Float32Array(n*3)
      const color=new Float32Array(n*3),uv=new Uint16Array(n*2)
      const pivot=[anchor[0],0,anchor[1]]
      const grade=grades[kind]??white
      for(let i=0;i<n;i++){
        const base=i*16
        const ao=.25+.75*src.getUint8(16*n+i)/255
        for(let j=0;j<3;j++){
          position[3*i+j]=lo[j]-pivot[j]+span[j]*src.getUint16(base+j*2,true)/65535
          normal[3*i+j]=src.getInt8(base+6+j)/127
          color[3*i+j]=grade[j]*gain*ao*(src.getUint8(base+9+j)/255)**2
        }
        uv[2*i]=src.getUint16(base+12,true)
        uv[2*i+1]=src.getUint16(base+14,true)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(position,3))
      g.setAttribute('normal',new T.BufferAttribute(normal,3))
      g.setAttribute('color',new T.BufferAttribute(color,3))
      g.setAttribute('uv',new T.Float16BufferAttribute(uv,2))
      const Index=n<65536?Uint16Array:Uint32Array
      const at=start+17*n
      g.setIndex(new T.BufferAttribute(new Index(buffer.slice(at,at+count*Index.BYTES_PER_ELEMENT)),1))
      g.computeBoundingSphere()
      g.boundingSphere.radius+=.18
      if(part.roof)shared.set(offset+part.offset,g)
      return {kind,g,part}
    })
  }))
}


export async function loadMarketPack(url){
  const response=await fetch(url)
  if(!response.ok)throw Error('Qingshi pack '+response.status)
  const raw=response.body.pipeThrough(new DecompressionStream('gzip'))
  return decodeMarket(await new Response(raw).arrayBuffer())
}
