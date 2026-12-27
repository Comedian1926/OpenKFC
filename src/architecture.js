import {rearShell} from './capital/yardPassage.js'
import {rearOpening} from './capital/shopBacks.js'
import {hallPaving} from './architecture/hallPaving.js'
import {publicPlan,publicInterior} from './architecture/publicHall.js'
import {pineDeck} from './architecture/pineTea.js'
import {vermilionRoom,vermilionDeck} from './capital/vermilionRooms.js'
import {panlou} from './architecture/panlou.js'
import {lineFanlou} from './architecture/fanlouRooms.js'
import {rainHall} from './architecture/rainHall.js'
import {hasLoft,loftDeck} from './capital/zhouLofts.js'
import {shopShell,shopRoom} from './capital/shopRoom.js'
import {loftShell} from './capital/tradeLoft.js'
import {hallDepth,hallShell} from './capital/shopHall.js'
import {homeStructure} from './capital/familyRooms.js'
import {roomPanel,roomAt} from './lighting/rooms.js'
import {household} from './architecture/household.js'
import {serviceBay} from './architecture/returns.js'
import {guildFront} from './architecture/guilds.js'
import {laneBay,laneBays} from './architecture/laneBays.js'
import {rooflines,houseRoof} from './architecture/rooflines.js'
import {wornBay,wornStep} from './architecture/masonry.js'
import {southHall} from './capital/southRooms.js'
import {frontage,streetFace} from './architecture/southStreet.js'
import {shopType,shopfront,upstairs} from './architecture/shops.js'
import {signboard as plaque} from './architecture/signboard.js'
import {silkLamp as hang} from './architecture/silkLamp.js'
import {innInterior} from './architecture/inn.js'
import {gateAssembly} from './architecture/gates.js'
import { finishes } from './architecture/finishes.js'
import { meshWriter } from './architecture/mesh.js'
import { tiledRoof,roofLantern } from './architecture/roof.js'
import {innFront,shopStyle,counter,canopy,projectingSign} from './architecture/frontage.js'
import {apron, columnBase, corbel, doorLeaf, openLeaf, rafterEnds, railPattern, screen, shutter, spanSupport} from './architecture/joinery.js'

const dark = 0x513932, oak = 0x886349, red = 0x894b37, brass = 0xc7a06a
const plinth = 0x9d978b, pale = 0xe8deca, soot = 0x4c4541, teal = 0x48615b

function bracket(m,x,y,z,rich,wood,carved=false,corner=false) {
  m.box(x,y-.45,z+.07,.31,.23,.34,wood)
  m.box(x,y-.3,z+.17,.66,.14,.32,rich?teal:oak)
  m.box(x,y-.16,z+.265,.2,.17,.78,wood)
  m.box(x,y-.065,z+.46,1.04,.145,.21,rich?teal:dark)
  if (rich) {
    for (const i of [-1,1]) {
      m.box(x+i*.31,y-.265,z+.19,.14,.22,.34,brass)
      m.box(x+i*.41,y-.15,z+.42,.16,.115,.33,wood)
    }
  }
  if(carved)corbel(m,x,y-.159,z,rich,corner)
}

function balcony(m,w,y,z,wood,rich,carved,cx=0) {
  const n=Math.ceil(w/1.34)
  m.box(cx,y+.21,z,w+.12,.13,.13,wood)
  m.box(cx,y+.94,z,w+.16,.114,.15,wood)
  m.box(cx,y+.765,z,w,.061,.076,rich?brass:oak)
  for (let i=0;i<n;i++){
    const x=cx+w*(i/n-.5)
    m.box(x,y+.52,z,.106,1.125,.106,wood)
    m.box(x,y+1.076,z,.14,.072,.14,rich?brass:oak)
    for (const s of [.33,.67])m.box(x+s*w/n,y+.488,z,.048,.5,.072,wood)
    if(carved)railPattern(m,x+w/(2*n),y,z-.027,w/n,rich)
  }
}

function doubleDoor(m,x,y,z,w,timber,style,carved) {
  const half=w/2
  const official=style==='court'
  for (const s of [-1,1]) {
    const cx=x+s*half/2
    m.box(cx,y+1.37,z,half-.022,2.43,.086,official ? 0x98382a : timber)
    if(!official)m.panel('paper',cx,y+1.862,z+.059,half-.23,1.16,0x9c805c,[0,0,.5,.25])
    for(const h of [.41,1.12,2.51])m.box(cx,y+h,z+.064,half-.035,.113,.08,dark)
    m.box(x+s*.084,y+1.37,z+.067,.076,2.37,.09,dark)
    m.box(x+s*.205,y+1.127,z+.103,.14,.188,.034,0x9d7539)
    if(carved)doorLeaf(m,cx,y,z+.043,half-.022,s,style,timber)
  }
}

// Generate each facade in its own local frame so a corner post belongs to one side.
function elevation(m,materials,side,floor,width,depth,y,eave,options) {
  const {kind,open,sign,seed,wood,rich,raised}=options
  m.face(side)
  const front=side===0
  const entry=front && floor===0
  const doorWidth=Math.min(width-.44,open?4.65:Math.min(3.1,width*.32))
  const halves=Math.max(1,Math.round((width-doorWidth)/6.2))
  const n=entry?halves*2+1:Math.max(2,Math.round(width/3.12))
  const half=width/2
  const z=depth/2
  const edge=i=>entry
    ? (i<=halves ? -half+i*(width-doorWidth)/(halves*2) : half-(n-i)*(width-doorWidth)/(halves*2))
    : width*(i/n-.5)
  const wallZ=z-.14
  const faceZ=raised?z+.48:z
  const beamY=eave-.33
  const crown=beamY-.13
  const room=kind==='inn'
  const shop=kind==='shop' && front && sign
  const specialty=shop&&shopType(sign)
  if(options.south&&entry){
    streetFace(m,materials,sign,z,eave,seed,false)
    rafterEnds(m,width,z,eave,options.over,options.wing,false)
    return
  }
  if(options.south&&front&&floor===1){
    streetFace(m,materials,sign,z,eave,seed,true)
    rafterEnds(m,width,z,eave,options.over,options.wing,sign==='三元楼')
    return
  }
  if(specialty&&entry){
    shopfront(m,materials,width,z,eave,sign,specialty,seed)
    rafterEnds(m,width,z,eave,options.over,options.wing,false)
    if(specialty==='tea'||specialty==='wine')projectingSign(m,specialty==='tea'?-half+.29:half-.29,z,specialty==='tea')
    return
  }
  const landmark=room || ['开封府','潘楼','听雨楼','相国寺','大相国寺'].includes(sign)
  const court=sign==='开封府' || kind==='tower'
  const temple=kind==='pagoda' || sign==='大相国寺'
  const style=court ? 'court' : temple ? 'temple' : 'shop'
  // Concentrate relief on the lower storeys and visible shopfronts. Only
  // landmark buildings continue the joinery around their side elevations.
  const carved=(front && (shop || (landmark && floor<3) || (court && floor===0)))
    || (landmark && side!==2 && floor===0)
  const ornate=carved && landmark && front && floor<2
  const trade=shop?shopStyle(sign,seed):0
  const panelTones=[0xc5b394,0xe0c6a0,0xa59479,0x968674]
  const variation=Math.abs(Math.floor(seed)+side+floor)
  for(let j=0;j<n;j++) {
    const l=edge(j),r=edge(j+1),x=(l+r)/2,w=r-l
    const centerDoor=entry && j===halves
    if(!centerDoor || !(open || options.publicHall || sign==='听雨楼' || sign==='潘楼')){
      const bay=Math.abs(Math.floor(Math.sin((j+1)*12.92+variation*81.29+floor*9.3)*71842))
      const blank=(kind==='pagoda' && Math.abs(j-(n-1)*.5)>.64)
        || (room && floor>0 && (j===0 || j===n-1) && floor%2===0)
        || (shop && raised && trade>=2 && j===trade%n)
      const lattice=!blank && !centerDoor && (front || rich || (j+side+floor+seed)%3!==0)
      const aperture=w-Math.min(.42,w*.22)
      if(centerDoor){
        doubleDoor(m,x,y,wallZ+.08,w-.14,wood,style,carved)
      }else if(lattice) {
        m.box(x,y+.608,wallZ,w,1.04,.15,front?wood:oak)
        const color=panelTones[bay%4]
        const reps=Math.max(1,Math.round(w/2))
        const light=(bay%7<2 ? 3 : bay%3)/4
        const stall=shop && entry && j===(trade%2===0?0:n-1)
        if(stall){
          counter(m,x,y,z,w,trade)
          canopy(m,x+Math.sign(x)*.295,z,w-.74,trade)
        } else {
          const lakeView=front&&Math.abs(x)<(options.publicHall?.levels[floor]?.viewHalf??0)
          if(!lakeView&&!(sign==='听雨楼'&&front&&floor===1&&j===2)){
            m.panel('paper',x,y+1.845,wallZ+.058,w,1.58,color,[0,light+.002,reps,light+.248])
            if(carved)screen(m,x,y+1.845,wallZ+.059,w,1.58,reps*4,ornate?2:1)
          }
        }
        if ((shop && !stall && (j+variation)%3!==0) || (room && bay%4===0)) {
          // A reed shade with two suspension cords and a weighted timber edge.
          const drop=room ? .69+.26*(bay%3) : (j+variation)%3===1 ? .445 : .79
          m.panel('reed',x,y+2.577-drop/2,z+.064,w-.22,drop,0xffffff,[0,0,w*.49,drop*1.25])
          m.box(x,y+2.577-drop,z+.068,w-.194,.069,.081,oak)
          for (const s of [-.32,.32])m.box(x+w*s,y+2.577-drop/2,z+.077,.028,drop,.028,dark)
        }
        m.box(x,y+1.064,wallZ+.12,w,.127,.22,wood)
        if(!stall && w>=1.9 && !(front&&Math.abs(x)<(options.publicHall?.levels[floor]?.viewHalf??0)))m.box(x,y+1.857,wallZ+.092,.073,1.59,.09,dark)
        if(front || rich || floor===0){
          m.box(x,y+.388,wallZ+.103,aperture,.081,.1,dark)
          m.box(x,y+.743,wallZ+.078,aperture,.48,.076,dark)
          m.box(x,y+.743,wallZ+.115,aperture-.132,.347,.054,wood)
          if(carved && !stall)apron(m,x,y+.743,wallZ+.143,aperture-.132,ornate)
        }
      }else{
        if(options.south&&!raised)wornBay(m,x,y,wallZ,w,bay,pale)
        else{
          m.box(x,y+1.385,wallZ,w,2.62,.16,blank?0xd0b592:pale,options.south?'lime':'stone')
          m.box(x,y+.421,wallZ+.04,w,.565,.138,plinth,'stone')
        }
        if(blank){
          m.box(x,y+1.763,wallZ+.098,w*.46,1.19,.094,wood)
          m.panel('reed',x,y+1.763,wallZ+.149,w*.39,1,0x67513e,[0,0,1,.68])
          if(carved)shutter(m,x,y+1.763,wallZ+.151,w)
        }
      }
    }
    m.box(x,(crown+y+2.56)/2,wallZ,w,Math.max(.16,crown-y-2.53),.158,rich?teal:dark)
    if(rich || room) {
      const height=beamY-y-2.84
      if(height>.19)m.panel('beamPaint',x,y+2.686+height/2,wallZ+.092,w-.18,height,0xfff6e4,[0,0,Math.max(1,Math.round(w/(4.3*height))),1])
      m.box(x,y+2.748,wallZ+.11,w-.09,.032,.076,brass)
      m.box(x,y+2.894,wallZ+.11,w-.09,.039,.079,brass)
    }
    m.box(l,y+1.66,z,.188,3.12,.223,wood)
    if (raised || rich) {
      m.lathe(l,y+.13,faceZ,[[.158,0],[.148,beamY-y-.13]],wood,'wood')
      m.box(l,y+.197,faceZ,.44,.24,.428,plinth,'stone')
      if(carved)columnBase(m,l,y,faceZ,rich)
    }
    if(!raised && !rich)m.box(l,y+.197,z,.31,.193,.31,plinth,'stone')
    const atJamb=entry && (j===halves || j===halves+1)
    bracket(m,l,beamY+.16,faceZ,rich,wood,carved && !atJamb,j===0)
    if(ornate && !centerDoor && w>2.5)spanSupport(m,x,beamY,faceZ)
  }
  if(carved)rafterEnds(m,width,z,eave,options.over,options.wing,rich)
  m.box(0,y+2.60,z+.01,width+.12,.141,.25,wood)
  m.box(0,beamY,faceZ,width+.27,.254,.27,wood)
  if(rich||shop)m.panel('beamPaint',0,beamY,faceZ+.139,width-.08,.224,0xfff0df,[0,0,Math.round(width/1.32),1])
  m.box(0,beamY+.319,wallZ,width,.581,.211,dark)
  if(raised)m.box(0,beamY+.217,z+.27,width+.16,.148,.871,dark)
  m.box(0,beamY+.125,faceZ+.326,width+.56,.118,.19,rich?teal:dark)
  m.box(0,y+.194,z,width+.12,.151,.198,wood)
  if(raised && floor>0) {
    if(specialty)upstairs(m,specialty,width,faceZ,y,seed)
    // Stop the front balustrade at the cheeks of each attached roof.
    const span=width+1.27
    if(options.hasPorch && front && floor<=3){
      if(floor===2)balcony(m,span*.515,y,faceZ+.155,wood,rich,carved)
      else {
        const segment=(span-(floor===1?7.19:8.22))*.5
        for(const s of [-1,1])balcony(m,segment,y,faceZ+.155,wood,rich,carved,s*(span-segment)*.5)
      }
    } else balcony(m,span,y,faceZ+.155,wood,rich,carved)
  }
  if(entry) {
    if(shop && trade<=1)projectingSign(m,trade ? -half+.36 : half-.36,z,trade===1)
    if(!options.hasPorch)plaque(m,materials,sign,0,y+2.92,faceZ+.25,Math.min(doorWidth+.92,sign?.length===2?2.28:3.28),.716)
    if(!options.hasPorch)for(const s of [-1,1]) {
      hang(m,s*(doorWidth/2+.29),beamY-.017,faceZ+.61,rich?1.19:.93)
    }
    if(open||options.publicHall||sign==='听雨楼'||sign==='潘楼') {
      for(const s of [-1,1]) {
        m.box(s*(doorWidth/2-.04),y+1.374,wallZ-.57,.132,2.434,1.19,wood)
        for(const h of [.52,2.29])m.box(s*(doorWidth/2-.04),y+h,wallZ-.57,.164,.081,1.22,brass)
        if(carved){
          m.face(s===1?3:1,s*(doorWidth/2-.106),wallZ-.57)
          openLeaf(m,-s)
          m.face(side)
        }
      }
    }
  }else if(rich && (kind!=='pagoda' || floor%3===0)) {
    for(const s of [-1,1])hang(m,s*(width/2-.55),beamY,faceZ+.54,.82)
  }
}

// Keep the threshold, counter and rear wall solid even past the joinery LOD.
// Shop fittings are shared in street coordinates by capital/frontages.js.
function arcadeShell(m,w,z,h,seed,house,mode,plot){
  if(plot?.design.width){
    serviceBay(m,plot,z,h)
    w=plot.design.span
  }
  if(mode==='shop-backed')return shopShell(m,plot,z,h)
  const k=w/10
  m.face(0,plot?.design.shift??0,z)
  if(house)m.box(0,.12,-.73,w+.14,.24,1.94,plinth,'stone')
  m.box(0,h-.31,-.67,w,.62,1.56,dark)
  if(h>3.42)m.box(0,(h+2.68)/2,-.66,w,h-2.68,1.47,oak)
  const deep=mode!=='doors'
  m.box(0,1.46,deep?-3.19:-1.54,w,2.92,.13,0x443127)
  if(deep){
    m.box(0,.21,-1.66,2.88*k,.21,3.12,dark)
    m.box(0,2.794,-1.93,2.88*k,.158,2.48,oak)
    m.panel('paper',0,1.565,-3.116,2.65*k,2.08,0xb39778,[0,.012,2,.24])
    const shelf=mode==='counter'?.90:.33
    m.box(0,.62,-shelf/2,2.79*k,.793,shelf,dark)
    m.box(0,1.019,.073-shelf/2,2.82*k,.079,shelf,oak)
  }
  m.box(0,2.77,-.66,w,.19,1.56,dark)
  for(const side of [-1,1]){
    const x=side*3.17*k
    m.box(side*(w/2-.075),h/2,deep?-1.63:-.81,.15,h,deep?3.26:1.62,dark)
    if(deep){
      m.box(x,1.459,-1.51,3.604*k,2.89,.148,dark)
      m.box(side*1.42*k,1.49,-1.575,.14*k,2.76,3.19,dark)
    }
    m.panel('paper',x,1.822,-1.415,2.64*k,1.43,0x976644,[0,seed*.25+.008,1,seed*.25+.241])
    m.box(x,.62,-.271,3.25*k,.762,.544,0x714733)
    m.box(x,1.027,-.237,3.38*k,.077,.692,oak)
    if(!deep)m.box(side*.705*k,1.46,-.214,1.396*k,2.46,.16,0x5b392d)
    if(!deep)m.panel('paper',side*.704*k,1.903,-.126,1.081*k,1.079,0xcda87a,[0,.253,1,.49])
    for(const a of [1.45,4.84])m.box(side*a*k,1.52,0,.202*k,2.66,.203,dark)
  }
  m.face(0)
}

function distant(m,w,d,floors,seed,residential,arcade,plot){
  const profile=plot?.design.profile??(residential?houseRoof(w,d,floors,seed):null)
  const h=profile?.eave??4*floors-.27
  const recess=arcade==='hall'?hallDepth:!arcade?0:arcade==='doors'?1.6:3.25
  const through=plot?.design.through
  const loft=arcade==='hall'&&floors>1,gallery=loft&&plot?.design.gallery
  if(arcade){
    if(loft){
      hallShell(m,w,d/2,3.64,true,through)
      loftShell(m,w,d,floors,h,gallery,through)
    }else if(arcade==='hall')hallShell(m,w,d/2,Math.min(3.88,h),false,through)
    else arcadeShell(m,w,d/2,Math.min(3.88,h),seed,true,arcade,plot)
    if(!loft&&h>3.88)m.box(0,(h+3.46)*.5,(d-recess)/2,w,h-3.46,recess,seed%3?0xc4ad92:0xf1e7d6,'lime')
  }
  const home=plot?.design.home
  if(home!==undefined){
    homeStructure(home,[w,d,floors],h,(x,z,w,d,top,base,color,layer)=>{
      if(layer!=='rail'&&layer!=='rack')m.box(x,(base+top)/2,z,w,top-base,d,color,layer)
    },(...args)=>m.box(...args))
  }else if(through)rearShell(m,w,d,loft?3.64:h)
  else m.box(0,(loft?3.64:h)*.5,-recess/2,w,loft?3.64:h,d-recess,seed%3===0?0xf1e7d6:0xc4ad92,residential?'lime':'stone')
  for(let i=0;i<4;i++){
    m.face(i)
    const width=i%2?d:w, z=(i%2?w:d)/2
    m.box(-width/2,h/2,z,.195,h,.21,dark)
    m.panel('wood',0,h-.255,z+.012,width,.51,dark)
    if(((!arcade&&home===undefined)||i)&&!(through&&i===2))m.panel('wood',0,.287,z+.012,width,.574,soot)
    if(residential){
      // Timber bays break up blank party walls seen from across the roofs.
      // Use the ordinary house batches and keep the projecting sills shallow.
      const bays=width>8?3:2,pitch=width/bays
      const sill=arcade&&!i?3.36:0
      for(let k=1;k<bays;k++)m.box(-width/2+k*pitch,(h+sill)*.5,z,.127,h-sill,.132,dark)
      for(let j=0;j<floors;j++){
        if(arcade&&!i&&!j)continue
        const base=j*4
        if(j&&!(gallery&&!i&&j===1)){
          m.box(0,base-.12,z,width,.271,.254,dark)
          m.box(0,base+.096,z,width,.105,.34,oak)
        }
        for(let k=0;k<bays;k++){
          if((gallery&&!i&&j===1&&k===1)||(through&&i===2&&!j&&k===bays-1))continue
          const px=(k-(bays-1)/2)*pitch
          const variant=(seed+2*k+i+j)%3
          // Offset weather hoods over the busiest bays, held by a pair of braces.
          if(!j&&((i===0&&k===seed%bays&&!plot?.design.separateRoof)||(i===1+seed%3&&k===(seed+1)%bays))){
            const l=px-pitch*.47,r=px+pitch*.47,depth=.7+.18*variant
            const a=[l,2.664,z+depth],b=[r,2.664,z+depth]
            m.quad('tiles',profile.tint,a,b,[r,3.028,z],[l,3.028,z],[0,0,pitch/1.92,.47])
            m.quad('wood',dark,[r,2.595,z+depth],[l,2.595,z+depth],[l,2.959,z],[r,2.959,z],[0,0,pitch/2,.5])
            for(const x of [l,r]){
              const edge=x===l?-.037:.037
              m.beam([x+edge,2.63,z+depth],[x+edge,2.994,z],.075,.09,oak,'wood',true)
            }
            m.box(px,2.595,z+depth,pitch*.94,.139,.118,oak)
            for(const dir of [-1,1]){
              const x=px+dir*pitch*.39
              m.beam([x,2.978,z],[x,2.591,z+depth],.116,.125,dark)
              m.beam([x,2.242,z],[x,2.641,z+depth*.8],.094,.094,dark)
            }
          }
          if(i===0&&k===seed%bays&&j===0){
            if(home!==undefined)continue
            m.panel('wood',px,1.287,z+.018,1.87,2.574,dark)
            for(const side of [-1,1]){
              m.panel('wood',px+side*.392,1.276,z+.034,.762,2.418,oak)
              m.box(px+side*.133,1.191,z+.052,.117,.146,.095,soot)
            }
            m.box(px,2.614,z+.079,2.273,.18,.323,dark)
          }else if(i%2===0||variant!==1){
            const aperture=variant===2?1.12:pitch*.65
            const height=variant===2?.88:1.49
            const center=base+(variant===2?2.09:1.882)
            m.panel('wood',px,center,z+.021,aperture+.254,height+.222,dark)
            const light=(seed+j+k)%3*.25
            if(home!==undefined){
              const room=roomAt(width,seed,i,j,k,arcade)
              m.face((i+2)%4)
              m.panel('wood',-px,center,-z+.164,aperture+.22,height+.19,dark)
              roomPanel(m,{...room,x:-px},-z+.171)
              m.box(-px,center,-z+.205,.067,height,.06,oak)
              m.box(-px,center-height/2,-z+.212,aperture+.32,.135,.186,oak)
              m.face(i)
            }
            if(plot?.design.separateRoof)roomPanel(m,roomAt(width,seed,i,j,k,arcade),z+.039)
            else m.panel('paper',px,center,z+.039,aperture,height,0xb89f79,[0,light+.004,1,light+.246])
            m.box(px,center-height*.5-.069,z+.042,aperture+.366,.111,.244,oak)
            if(!variant)m.box(px,center,z+.064,.065,height,.071,dark)
            if(variant===2)m.panel('reed',px,center+.169,z+.072,aperture+.03,.565,0xb0966d,[0,0,.83,.65])
          }
        }
      }
    }else if(i%2===0) {
      m.panel('wood',0,h-.31-1.2,z+.025,width*.89,1.96,dark)
      m.panel('paper',0,h-.31-1.2,z+.042,width*.86,1.64,0x94785d,[0,0,Math.round(width*.42),.25])
    }
  }
  if(plot?.design.separateRoof)return
  if(profile)tiledRoof(m,2*profile.hw,2*profile.hd,profile.rise,'house',h,0,null,false,0,0,false,0,profile,profile.hw-w/2)
  else tiledRoof(m,w+.97,d+1.21,Math.min(3.15,d*.24),'house',h)
}

export function buildingKey({plot,kind,w,d,floors,sign='',south=false,residential=false,arcade=false,seed=0,open=false}){
  const rear=south||(sign==='松月茶寮'&&w===11)||(arcade==='shop-backed'&&rearOpening(shopRoom(plot)))
  return [plot?.id,kind,w,d,floors,sign,south,residential,arcade,seed%(kind==='house'?3:12),open].join('|')+(rear?'|rear-1':'')
}

export function createArchitecture(fanlou,archive){
  const materials=finishes(archive?.inlay)
  // The UV atlas is populated in call order. Record those calls along with
  // the mesh so skipping the generator never skips painting a merchant sign.
  const inscriptions=[]
  if(archive?.record){
    const label=materials.label
    materials.label=(...args)=>{
      const uv=label(...args)
      inscriptions.push([args,uv])
      return uv
    }
  }
  const prototypes=new Map()
  function building({kind='shop',w=10,d=8,floors=1,sign='',seed=0,open=false,south=false,residential=false,arcade=false,plot=null,customCrown=false,raisedPorch=false}={}){
    const key=buildingKey({plot,kind,w,d,floors,sign,south,residential,arcade,seed,open})+(customCrown?'|open-top':raisedPorch?'|gallery':'')
    if(prototypes.has(key))return prototypes.get(key).clone()
    inscriptions.length=0
    const cached=archive?.get?.(key,materials)
    if(cached){
      if(plot)return cached
      prototypes.set(key,cached)
      return cached.clone()
    }
    const m=meshWriter(materials,south ? sign.charCodeAt(0)+seed : null)
    if(kind==='inn' && sign==='樊楼' && fanlou){
      innInterior(m,w,d,hang,true)
      const result=m.finish(sign)
      fanlou(result,materials,raisedPorch)
      lineFanlou(result,materials)
      prototypes.set(key,result)
      return result.clone()
    }
    const spire=kind==='pagoda'
    const publicHall=publicPlan(sign,kind,w,d,floors,seed)
    const hasPorch=kind==='inn' && w>=19 && floors>=3
    const rich=kind==='hall'||kind==='tower'||kind==='inn'||spire
    const timber=spire ? 0x79523d : kind==='tower' ? 0x754137 : kind==='inn' ? 0x8d4c38 : red
    const wood=rich?timber:[0x76503b,0x86563c,0x664536][Math.abs(Math.floor(seed))%3]
    if(kind==='house') {
      distant(m,w,d,floors,seed,residential,arcade,plot)
    }else{
      m.box(0,.092,0,w+.68,.24,d+.68,plinth,'stone')
      if(publicHall&&['太学','广盈仓','殿前司'].includes(sign))hallPaving(m,w,d)
      else m.box(0,.203,0,w+.515,.074,d+.515,pale,'stone')
      if(south)wornStep(m,d/2+.542,Math.min(5.25,w-.32),sign.charCodeAt(0))
      else m.box(0,.055,d/2+.542,Math.min(5.25,w-.32),.11,.52,plinth,'stone')
      if(open)innInterior(m,w,d,hang)
      for(let i=0;i<floors;i++) {
        const at=k=> Math.pow(spire ? .908 : .885,k)
        const width=w*at(i),depth=d*at(i)
        const next=i+1<floors
        const y=i*4,eave=y+(next?3.563:3.85)
        const extra=rich?1.46:.91
        if(i===1&&sign==='听雨楼')rainHall(m)
        else if(i===1&&sign==='松月茶寮'&&w===11)pineDeck(m)
        else if(i>0&&vermilionRoom(plot))vermilionDeck(m,plot,i)
        else if(i===1&&south)loftDeck(m,frontage[sign].shop)
        else if(i===1&&arcade==='shop-backed'&&hasLoft(shopRoom(plot)))loftDeck(m,shopRoom(plot))
        else if(i>0&&!publicHall&&sign!=='潘楼') {
          m.face(0)
          m.box(0,y+.082,0,width+1.6,.233,depth+1.6,dark)
          m.box(0,y+.194,0,width+1.72,.079,depth+1.72,oak)
        }
        const profile=next?null:south?rooflines[sign]:plot?.design.profile
        const rise=profile?profile.rise:next ? .477 : Math.min(4.49,Math.max(1.38,depth*(spire ? .51 : rich ? .292 : .24)))
        const top=next?[w*at(i+1)+1.45,d*at(i+1)+1.45]:null
        const over=extra+(i>0 ? .455 : 0)
        const wing=profile?profile.wing:Math.min(rich?1.08:.68,rise*(next ? (rich?1.49:.83) : .5))
        for(let side=0;side<4;side++){
          if(side===2&&!i&&(south||(sign==='松月茶寮'&&w===11)||(arcade==='shop-backed'&&rearOpening(shopRoom(plot)))))continue
          if(arcade&&!i&&!side){
            arcadeShell(m,w,d/2,eave,seed,false,arcade,plot)
            continue
          }
          elevation(m,materials,side,i,side%2?depth:width,side%2?width:depth,y,eave,
            {kind,open,south,sign,seed,wood,rich,publicHall,hasPorch,raised:i>0,over,wing})
        }
        // An authored crown replaces this pitch only. The intermediate
        // roof, upper landing, stair aperture and room fittings stay put.
        if(customCrown&&!next)continue
        const hero=next ? sign==='松月茶寮'&&w===11 : sign==='听雨楼'
        tiledRoof(m,width+over*2,depth+over*2,rise,spire?'spire':rich?'jade':seed%3===1?'ash':'slate',eave,0,top,hero,0,hasPorch && !i ? 3.54 : 0,south,south?sign.charCodeAt(0)*17+seed+i*113:0,profile,over)
        if(profile?.lantern)roofLantern(m,profile.lantern,eave+rise)
      }
    }
    if(south)southHall(m,frontage[sign].shop)
    if(south&&laneBays[sign])laneBay(m,materials,laneBays[sign],sign==='五味斋'?1:3,w/2,floors>1)
    if(publicHall)publicInterior(m,publicHall)
    if(sign==='潘楼')panlou(m)
    if(hasPorch)innFront(m,w,d,hang,plaque,materials,sign)
    if(south||sign==="听雨楼")guildFront(m,sign,d,floors)
    const result=m.finish(sign||kind)
    if(plot){
      if(plot.design.feature){
        const work=meshWriter(materials)
        household(work,plot)
        const feature=work.finish(plot.design.feature)
        for(const part of [...feature.children]){
          part.userData.household=true
          result.add(part)
        }
      }
      if(plot.design.profile.kiln)for(const mesh of result.children)
        if(mesh.geometry.userData.farIndex)mesh.userData.ownBatch=true
      archive?.record?.(key,result,materials,inscriptions.slice())
      return result
    }
    if(kind!=='inn')archive?.record?.(key,result,materials,inscriptions.slice())
    prototypes.set(key,result)
    return result.clone()
  }
  function roof(w,d,rise,style='slate') {
    const m=meshWriter(materials)
    tiledRoof(m,w,d,rise,style)
    return m.finish('歇山檐')
  }
  function gate(w=13,sign='御街'){
    const m=meshWriter(materials)
    const roofs=gateAssembly(m,materials,w,sign,hang,plaque)
    const group=m.finish(sign)
    group.userData.roofs=roofs
    return group
  }
  return {building,roof,gate,materials}
}
