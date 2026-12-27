// Additional carpentry on the common 8 x 6 m house. The seven addresses with
// a complete Blender shell have their own openings, hoods and side profiles.
import {mountTimber} from './mountTimber.js'
import {galleryEnd,hoodLight,seatShade,swallow} from './cottageBayData.js'
import {cottageSeat,cottageReturn} from './lanePorchFrames.js'

const dark=0x503224,oak=0x70442b,aged=0x805338,cut=0x90603f
const both=[-1,1]

function arm(m,fine,x,y,z,scale,rise=1){
  if(fine)return mountTimber(m,swallow,x,y,z,scale,rise)
  m.beam([x+.054*scale,y-.301*rise,z],[x+.547*scale,y-.037*rise,z],.098,.132,aged,'wood',true)
  m.box(x+.09*scale,y-.147*rise,z,.14,.322*rise,.117,dark)
}

// The original jambs support a sheltered transom. After a repair the
// casement has its own awning and the door keeps only a pair of shoulders.
function paired(m,p,fine,b){
  const eave=p.volume?.ceiling??p.eave
  const x=p.door,z=b-p.inset
  if(p.propped||p.mass===1||p.mass===2){
    const hi=eave-.166
    const span=p.mass?.59:.92
    for(const s of both){
      const u=x+s*1.067
      m.box(u,(2.641+hi)/2,z+.026,.143,hi-2.619,.145,dark)
      arm(m,fine,u,hi,z+.04,-s*span,Math.min(1,(hi-2.579)/.399))
    }
    return
  }
  const y=p.head+.312,h=Math.min(1.17,(eave-y-.162)/.547)
  if(fine)mountTimber(m,hoodLight,x,y,z,1,h)
  else{
    m.box(x,y+.219*h,z+.034,2.219,.432*h,.096,dark)
    m.box(x+.623,y+.216*h,z+.077,.749,.344*h,.073,aged)
    m.beam([x-1.229,y+.478*h,z+.144],[x+1.229,y+.478*h,z+.144],.339,.109*h,oak,'wood',true)
  }
  if(!p.inset){
    const base=2.61,top=eave-.104
    for(const u of [.922,3.083])m.box(u,(top+base)/2,z+.018,.108,top-base,.109,oak)
    m.box(2.0025,base,z+.018,2.409,.095,.146,dark)
  }
}

// A seven-decimetre panel returns across one short end. One wall of the
// long room stays entirely open. Follow the altered upper casement when the
// house has been repaired, leaving the working side clear of the screen.
function gallery(m,p,fine,b){
  const x=cottageReturn(p)
  m.face(1,x,b+.379)
  if(fine)mountTimber(m,galleryEnd,0,.824,0)
  else{
    for(const u of [-.346,.321])m.box(u,1.912,0,.1,2.209,.109,dark)
    m.box(0,1.261,0,.707,.847,.092,aged)
    m.beam([-.31,1.692,0],[.316,2.234,0],.088,.092,oak,'wood',true)
    m.box(0,2.246,0,.655,.093,.082,dark)
  }
  m.face(0)
  // The east post is closer to the open door than its partner. Shorten
  // its chord, keeping the full-width approach clear up to the lintel.
  for(const [u,s] of [[-3.689,1],[-.466,-.618]])
    arm(m,fine,u,2.997,b+.764,s,1.032)
  if(fine){
    m.box(x,2.963,b+.37,.171,.112,.837,oak)
    m.box(x,1.642,b+.367,.138,.093,.833,cut)
  }
}

// The short shed is founded on the cap of the existing masonry wing.
// A deeper recess changes its starting point, not the position of the bench.
function recessed(m,p,fine,b){
  const {end,scale}=cottageSeat(p)
  const hi=2.276
  if(fine)mountTimber(m,seatShade,end,hi,b,scale)
  else{
    m.box(end,2.486,b+.564,.24,.431,.442,dark)
    m.box(end+.813*scale,2.658,b+.705,1.939*scale,.143,.195,oak)
    m.beam([end+.815*scale,2.882,b-.007],[end+.815*scale,2.703,b+.881],
      1.977*scale,.085,aged,'wood',true)
  }
  const u=end+1.588*scale
  m.beam([u,2.514,b+.012],[u,2.686,b+.684],.104,.104,oak,'wood',true)
  if(fine){
    m.box(u,2.557,b+.046,.157,.143,.153,dark)
    m.box(u,2.628,b+.76,.183,.081,.147,cut)
  }
}

function boarded(m,p,fine,b){
  if(p.mass===3){
    // The projecting room has a full roof of its own. Carry the lintel
    // on short uprights in the infill between the two actual openings.
    const y=p.volume.ceiling-.209
    m.box(1.7125,2.838,b+.048,3.851,.112,.193,dark)
    for(const x of [-.051,1.124,3.602])m.box(x,(2.8+y)/2,b+.031,.112,y-2.776,.155,aged)
    for(const [x,s] of [[-.051,1],[3.602,-1]])arm(m,fine,x,y,b+.038,s*.782,.82)
  }else{
    const repaired=p.panel===32
    const y=repaired?2.696:2.56,z=b+(repaired?.571:.717)
    for(const [x,s] of [[.125,1],[3.751,-1]]){
      arm(m,fine,x,y,z,s*(repaired?.625:1.127),repaired?.789:1)
      if(fine)m.box(x,y-.106,z,.201,.087,.244,oak)
    }
    // The crown under an open gable remains a through-truss. A boarded
    // lintel is used only under the shallower replacement pent roof.
    if(repaired){
      m.box(1.938,2.728,z,2.577,.146,.127,dark)
      if(fine)for(const u of [.76,3.106])m.box(u,2.737,z+.047,.097,.193,.099,cut)
    }
  }
}

export function cottageBays(m,p,fine){
  m.face(0)
  const b=p.depth/2
  if(p.style===0)paired(m,p,fine,b)
  if(p.style===1)gallery(m,p,fine,b)
  if(p.style===2)recessed(m,p,fine,b)
  if(p.style===3)boarded(m,p,fine,b)
  m.face(0)
}
