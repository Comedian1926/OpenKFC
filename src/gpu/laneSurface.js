import {smoothstep} from 'three/tsl'

// 沿用半米路幅图。小巷的绿通道最多为 191/255，只有大路另有细车辙图。
// 只调土路底色，保留原来的碎石、压痕法线、积水和街坊底色。
export function laneSurface(bed,section,foot,dust,wear,eye,params=new URLSearchParams(globalThis.location?.search)){
  if(params.get('laneSurface')!=='1')return bed
  const {g:width,b:track,a:ditch}=section
  const road=smoothstep(.76,.99,width)
  const inside=smoothstep(.49,.74,width)

  // 沟内积细泥，向街一侧留一道松土。路口按通行面收掉横穿的沟影，
  // 用现有土斑打断亮边，避免把断续的散水石连成一根白线。
  const lip=smoothstep(.11,.43,width.add(dust.sub(.5).mul(.43)))
  const shoulder=lip.mul(.62).sub(.31).mul(ditch).mul(smoothstep(0,.1,width))

  // 巷心和门前脚道压实泛浅，衬出两旁的磨损。大路只加强宽辙底，
  // 不给已有的多组窄轮缘再套细线。两种路幅在交叉处平滑过渡。
  const groove=smoothstep(.065,.61,track)
  const path=foot.mul(.09).add(.061).mul(road.oneMinus()).mul(groove.oneMinus())
  const traffic=path.sub(groove.mul(road.mul(.145).add(.105)))
  const strength=wear.mul(.56).add(.44).mul(smoothstep(14,32,eye).oneMinus())
  const change=shoulder.mul(inside.oneMinus()).add(traffic.mul(inside))
  return bed.mul(change.mul(strength).add(1))
}
