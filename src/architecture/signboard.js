import {periodText} from './periodText.js'
import {merchantSign} from './shopSigns.js'
import * as T from 'three'
import {relief} from './relief.js'

const names = new Set([
  '潘府',
  '资善堂','左掖门','右掖门','大庆门','端礼门','文德门','文德殿','垂拱殿','福宁殿','皇仪殿','集英殿','崇政殿','保和殿','睿思殿','宣祐门','端拱门','左长庆门','右长庆门','左太和门','右太和门','太子宫','学士院','枢密院','中书省','门下省','天章阁','宝文阁','凝晖殿','御厨','明堂','坤宁殿',
  '永顺水门','卫州门','新酸枣门','新封丘门','陈桥门','东北水门','新曹门','新宋门','东水门','陈州门','普济水门','南薰门','广利水门','戴楼门','顺天门','西水门','万胜门','固子门','西北水门','金水门','天波门','景龙门','旧封丘门','旧曹门','旧宋门','下水门','角门','保康门','朱雀门','崇明门','旧郑门','上水门','梁门','拱宸门','东华门','宣德门','西华门','大庆殿','紫宸殿','延福宫','艮岳','金明池','琼林苑','开宝寺','繁塔','潘楼','殿前司','广盈仓','太学','樊楼','相国寺','大相国寺','景云坊','开封府','御街','汴京','太平坊','州桥夜市','听雨楼','南熏门'])

export function signFinish() {
  // Small variations in burnish, in linear colour. The gold leaf is applied over ochre.
  const n=64, data=new Uint8Array(n*n*4)
  let rand=873
  for(let i=0;i<data.length;i+=4) {
    rand=(Math.imul(rand,1664525)+1013904223)>>>0
    const t=rand/4294967296
    data.set([255-33*t*t,253-48*t*t,245-62*t*t,255],i)
  }
  const grain=new T.DataTexture(data,n,n)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=true
  grain.needsUpdate=true
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:grain,color:0xe1d5c2,roughness:.61,metalness:.28})
  mat.name='匾额·贴金'
  mat.userData.noShadow=true // Backed by the opaque sign board.
  // Dense calligraphy still needs per-pass index trimming after vertex sharing.
  mat.userData.batchTriangleLimit=16384
  mat.userData.streetReflection=true
  return mat
}

function fitting(m,x,y,z,r) {
  const peak=[x,y,z+r*.68]
  const at=i=>[x+r*Math.cos(i*Math.PI/4),y+r*Math.sin(i*Math.PI/4),z]
  for(let i=0;i<8;i++)m.quad('gilt',0xac844e,at(i),at(i+1),peak,peak)
}

export function signboard(m,materials,name,x,y,z,width,height) {
  if(!name)return
  if(!names.has(name))return merchantSign(m,materials,name,x,y,z,width,height)
  m.box(x,y,z,width+.16,height+.16,.16,0x886349)
  const lacquer=/寺|坊|御街/.test(name)?0x233834:0x36201b
  m.box(x,y,z+.087,width+.102,height+.102,.045,0x4a281b)
  m.box(x,y,z+.11,width+.04,height+.04,.034,0x85603b,'gilt')
  m.box(x,y,z+.127,width-.024,height-.024,.026,lacquer)
  const face=z+.14
  const line=(u,v,w,h)=>m.box(x+u,y+v,face+.003,w,h,.009,0x987045,'gilt')
  const w=width*.5-.052,h=height*.5-.052
  for(const s of [-1,1]) {
    line(0,s*h,w*2+.012,.012)
    line(s*w,0,.012,2*h-.012)
    for(const t of [-1,1]) {
      // Stepped fret and a hammered pin at the inner corner.
      line(s*(w-.105),t*(h-.05),.198,.012)
      line(s*(w-.198),t*(h-.025),.012,.038)
      line(s*(w-.057),t*(h-.105),.012,.098)
      line(s*(w-.029),t*(h-.149),.044,.012)
      fitting(m,x+s*(w-.03),y+t*(h-.025),face,.018)
    }
  }
  const letters=Array.from(periodText(name,false)), advance=Math.min((width-.48)/letters.length,1.19*height)
  letters.forEach((letter,i)=>relief(m,letter,x+advance*(i-(letters.length-1)*.5),y,face,advance*.9,height*.87))
}
