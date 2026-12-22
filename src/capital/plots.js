import {drawings} from './drawings.js'
import {houseRoof} from '../architecture/rooflines.js'

// Keyed to the existing survey, never to generation order. Positive returns
// are on the viewer's right. Heights and depths are in game metres.
export const commissions={
  2164414609:{name:'寺前笔墨',type:'brush',return:-1.62,room:'door',rise:2.24,gable:'round',tone:0x594437},
  1643658010:{name:'廊下书画',type:'scroll',return:2.86,room:'moon',rise:2.87,hip:.68,wing:.85,sweep:.28,tone:0x34524c},
  2969124924:{name:'州桥果行',type:'fruit',return:-1.89,room:'rack',rise:1.93,hip:.34,wing:.49,sweep:.11,tone:0x82402e},
  3859594114:{name:'纸画初灯',type:'paper',return:2.18,room:'screen',rise:2.48,gable:'loft',tone:0x584534},
  631807214:{name:'马行药柜',type:'herbs',return:-1.35,room:'door',rise:2.64,hip:.28,wing:.39,sweep:.22,tone:0x354d3a},
  206938215:{name:'潘楼匹帛',type:'silk',return:1.91,room:'screen',rise:2.76,hip:.43,wing:.79,sweep:.29,tone:0x933b34},
  175280490:{name:'梁门客舍',type:'inn',return:-2.74,room:'door',rise:2.92,gable:'brick',tone:0x632e26},
  2273645626:{name:'朱雀茶坊',type:'tea',return:-3.19,room:'moon',rise:3.33,hip:.79,wing:.71,sweep:.35,tone:0x41605a},
  3782216507:{name:'五丈粮行',type:'grain',return:2.52,room:'gate',rise:2.81,gable:'loft',tone:0x634936},
  3515097055:{name:'汴东竹器',type:'reed',return:-2.66,room:'rack',rise:1.95,hip:.36,wing:.21,sweep:.16,tone:0x71553a},
  1462979705:{name:'南巷窑货',type:'kiln',return:2.31,room:'rack',rise:2.46,gable:'brick',tone:0x4a4136},
  2984918847:{name:'人家檐下',type:'garden',return:2.26,room:'screen',rise:1.68,gable:'round',tone:0x634a3a},
  4158085118:{name:'保康蒸饼',type:'oven',return:-2.3,room:'gate',rise:2.27,hip:.47,wing:.44,sweep:.16,tone:0x6e4027},
  3088191881:{name:'南街汤饼',type:'noodles',return:3.33,room:'rack',rise:2.85,hip:.18,wing:.58,sweep:.17,tone:0x92462e}
}

// Hip setback per metre, corner lift and ridge sweep. The eaves and
// ridge are shared by the visible mesh and walkable surface.
const slopes={
  缓坡:[.27,.22,.045],翘角:[.65,.72,.25],弧脊:[.4,.52,.335],
  低檐:[.16,.12,0],高脊:[.47,.41,.125],短脊:[.78,.51,.145]
}
const gables={砖山:'brick',仓山:'loft',圆窗山:'round'}
const timber=[0x574236,0x825034,0x5a382b,0x71402d,0x424a40,0x815d3e,0x49362d,0x913e2c,0x3a5550,0x663831]
const clay=[0x756b61,0x877d6b,0x686763,0x827166,0x63716d,0x928371,0x686569,0x77675d,0x6e807a,0x7f756c]
function readDrawing([roof,offset,room,feature,projection,paint,rise]){
  const [hip,wing,sweep]=slopes[roof]??[0,0,0]
  return {roof,return:offset,room,feature,projection,paint,rise,hip,wing,sweep,
    gable:gables[roof],tone:timber[paint],tint:clay[paint]}
}

// Depth, slope and end treatment respond to use. A gate for unloading
// stock requires more clearance than a borrowed-light slit in a party wall.
const yard=['door','screen','blind','moon','wall','door','wall','screen']
const wharf=['gate','rack','wall','gate','blind','rack']
const bazaar=['door','rack','screen','door','blind','moon','rack']
function fit(b){
  const storage=/糧|米|邸|竹/.test(b.trade)
  const sequence=!b.trade?yard:storage?wharf:bazaar
  const n=b.id>>>0
  const style=sequence[(n>>>5)%sequence.length]
  const wide=['moon','gate','rack'].includes(style)
  const available=Math.min(b.w-5.32,b.w*(wide?.28:.22))
  const span=Math.min(available,(wide?1.67:1.09)+.01*((n>>>12)%68))
  const room=span<1?'wall':span<1.46&&wide?'blind':style
  return {room,return:span*((n&1)?1:-1),
    tone:[0x543b2d,0x6d4230,0x733f2b,0x584634,0x4f4133,0x5b3934][(n>>>8)%6]}
}

export function planPlot(b){
  const {id,w,d,f,shop,seed}=b,custom=commissions[id],p=custom??(drawings[id]?readDrawing(drawings[id]):fit(b))
  const shrink=shop?.885**(f-1):1,over=.91+(f>1?.455:0)
  const base=shop?{hw:w*shrink/2+over,hd:d*shrink/2+over,eave:f*4-.15,
    rise:Math.max(1.38,d*shrink*.24),hip:.49,wing:.68,tint:seed===1?0x938d81:0x7c8080,cap:.219}:houseRoof(w,d,f,seed)
  const gable=p.gable
  const profile={...base,tint:p.tint??base.tint,local:!!p.feature,kiln:custom?id:undefined,
    rise:p.rise??base.rise*(.88+((id>>>10)%267)*.001),
    hip:gable?0:p.hip??Math.min(.83,base.hip*.77+((id>>>14)%220)*.001),
    wing:gable?0:p.wing??base.wing,sweep:gable?0:p.sweep??0,gable}
  const width=Math.abs(p.return),side=Math.sign(p.return)
  return {...p,width,side,span:w-width,shift:-p.return/2,at:side*(w-width)/2,profile}
}
