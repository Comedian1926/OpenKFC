// Parcel centres before streetBody applies the setback. Neither parcel
// objects nor the shared facade plans survive every page unload / reload.
// Ridge stations are [axis, start, end, transverse offset] in metres.
// Axis 1 puts the gable on the street. Heights follow the imported mesh.
export const streetFittings=[
  {x:208201,z:-339642,bay:1,style:2,mass:0,name:'晒线',stoneGain:1.04,ridges:[[0,-3.32,3.03,-.247]],
    models:{house:'house/loom',roof:'slates/loom',steps:'steps/west',west:'west/yarn',window:'lights/loom'}},
  {x:209352,z:-339787,bay:3,style:2,mass:3,name:'卷帘',stoneGain:0.98,ridges:[[0,-3.508,3.233,-.853],[1,.21,3.613,1.882]],
    models:{house:'house/garden',roof:'slates/garden',steps:'steps/garden',west:'west/blind',window:'lights/garden'}},
  {x:210397,z:-339919,bay:0,style:0,mass:0,name:'酱坊',stoneGain:1.02,ridges:[[0,-4.39,4.613,0]],
    models:{house:'house/soy',roof:'slates/soy',steps:'steps/central',window:'windows/soy',hood:'hoods/soy',base:'skirting/soy',vent:'vent/soy',latch:'latch/soy'}},
  {x:211496,z:-340067,bay:2,style:0,mass:0,name:'竹棚',stoneGain:0.91,ridges:[[1,-3.52,3.827,.39]],
    models:{house:'house/bamboo',roof:'slates/bamboo',steps:'steps/central',awning:'canopy/bamboo',passage:'passage/bamboo'}},
  {x:212577,z:-340254,bay:1,style:0,mass:0,name:'花案',stoneGain:1.12,ridges:[[0,-1.584,1.013,-.436]],
    models:{house:'house/flower',roof:'slates/flower',steps:'steps/central',window:'windows/flower',hood:'hoods/flower',base:'skirting/flower',eaves:'eaves/flower',arbor:'arbor/flower'}},
  {x:213647,z:-340407,bay:3,style:0,mass:1,name:'染坊',stoneGain:0.96,ridges:[[0,-4.536,4.431,-1.244]],
    models:{house:'house/dye',roof:'slates/dye',steps:'steps/east',sign:'signs/dye',window:'workroom/dye'}},
  {x:214716,z:-340520,bay:0,style:0,mass:1,name:'篾铺',stoneGain:1.1,ridges:[[0,-4.594,4.61,-1.444]],
    models:{house:'house/cane',roof:'slates/cane',steps:'steps/east',window:'windows/cane',sign:'signs/cane',transom:'transom/cane',stock:'stock/cane'}}
]
export const fittingNames=new Set(streetFittings.flatMap(s=>Object.values(s.models)))
const byX=new Map(streetFittings.map(s=>[s.x,s]))
export function sampleFront(lot){
  if(lot.type!==5||lot.x<2082||lot.x>2148||lot.side!==2||lot.group!=='terrace'||lot.annexes||lot.trade)return
  const s=byX.get(Math.round(lot.x*100))
  if(s&&s.z===Math.round(lot.z*100)&&s.bay===lot.courtBay&&s.style===lot.roof?.rowStyle&&s.mass===lot.roof.mass)return s
}

// Attachment planes in the house's +Z-facing coordinates, in metres.
// The sign arms bear on the outer post of the recessed workshop.
export function frontParts(p,s){
  const z=p.depth/2,parts=[]
  if(s.window)parts.push([s.window,2,1.995,z])
  if(s.hood)parts.push([s.hood,p.door,p.head,z-p.inset])
  if(s.west)parts.push([s.west,p.door,p.outer,z-p.inset])
  if(s.sign)parts.push([s.sign,-p.width/2+.174,2.65,z+.043,.9])
  if(s.awning)parts.push([s.awning,2,0,z+.035])
  if(s.base)parts.push([s.base,0,0,z])
  if(s.transom)parts.push([s.transom,0,0,z])
  for(const id of [s.steps,s.stock,s.vent,s.latch,s.eaves,s.arbor,s.house,s.mark,s.roof])if(id)parts.push([id,0,0,0])
  if(s.passage)parts.push([s.passage,5.54,0,1.2])
  return parts
}

// Full widths and depths, measured on the re-imported meshes. A window leaf
// stops a shoulder but leaves the floor below it available to the camera.
export function frontContacts(p,models,box,canopy){
  for(const [name,x,y,z,k=1] of frontParts(p,models)){
    if(name===models.house)houseContacts(p,name,box,canopy)
    else if(name===models.window&&models.west){
      const d=name==='lights/garden'?.397:.197
      box(x-.739,z+d/2,2.494,d,y+.549,y-1.062)
      box(x+1.055,z+.076,.951,.152,y+.549,y-.28)
    }else if(name==='workroom/dye'){
      box(x-.708,z+.096,2.19,.192,y+.577,y-.947)
      box(x+.78,z+.096,.842,.192,y+.577,y-.322)
      box(x-1.023,z+.372,1.34,.62,y+.468,y-.352)
      box(x-.06,z+.2,.661,.036,y-.115,y-.442)
    }else if(name===models.window){
      const soy=name==='windows/soy',flower=name==='windows/flower'
      const d=flower?.315:.41
      box(x,z+d/2,flower?2.054:2.122,d,y+.54,y-(soy?.71:.551))
    }else if(name===models.hood){
      const soy=name==='hoods/soy',d=soy?.921:.857
      const part=box(x,z+d/2,soy?2.734:2.574,d,y+(soy?1.017:.887),y+(soy?.305:.313))
      Object.assign(part,{pitch:'hood',hood:name,lintel:y})
      canopy(part)
      // Brackets flank the door. The space between them stays clear
      // right up to the underside of the horizontal purlin.
      for(const s of [-1,1])box(x+s*(soy?1.017:1.004),z+.286,.158,.534,y+.31,y-(soy?.238:.095))
    }else if(name===models.west){
      const yarn=name==='west/yarn'
      box(x,z+.259,yarn?2.964:2.68,.317,y+(yarn?.168:.206),y-(yarn?.606:.66))
    }else if(name===models.sign){
      const dye=name==='signs/dye',d=(dye?1.32:1.134)*k
      box(x,z+d/2,(dye?.278:.213)*k,d,y+.072*k,y-(dye?.852:.855)*k)
    }else if(name===models.vent){
      const part=box(1.24,0,4.68,2.492,7.325,4.733)
      part.pitch='vent'
      canopy(part)
    }else if(name===models.latch){
      for(const at of [-3.162,-1.4])box(at,2.387,.067,.889,2.121,.173)
    }else if(name===models.arbor){
      // The flower seller trains one vine from the right-hand pot.
      // Only the pot and two stone sockets touch the ground. Splitting
      // the curved head keeps the flagstone approach open to each side.
      box(-.483,4.235,.545,.545,.404,-.066)
      for(const [side,d] of [[-1,4.217],[1,4.124]]){
        const u=p.door+1.396*side
        box(u,d,.345,.345,.297,-.129)
        box(u,d+.014,.151,.169,3.19,.221)
        box(u,(3.045+d)/2,.165,d-3.025,3.266,1.652)
        box(u,d+.013,.28,.243,1.855,1.754)
        for(const [a,b,h] of [[1.184,1.369,1.805],[1.045,1.184,2.13],
          [.868,1.045,2.323],[.56,.868,2.451],[0,.56,2.636]]){
          const dx=side*(a+b)/2
          box(p.door+dx,4.241-.041*dx,b-a,.233,3.212,h+(side<0&&a>0 ? .083 : 0))
        }
      }
    }else if(name===models.eaves){
      for(const side of [-1,1]){
        box(3.92*side,2.984,.252,.29,3.41,.964)
        box(3.92*side,3.1925,.17,.265,3.34,3.02)
      }
      box(-3.622,3.181,.924,.386,3.719,3.31)
      box(3.4365,3.181,1.295,.386,3.719,3.31)
    }else if(name===models.stock){
      box(-4.183,-.495,.252,3.654,2.161,1.757)
      for(const at of [-1.412,.618])box(-4.174,at,.361,.128,1.931,1.388)
      box(-4.257,.033,.171,.732,1.902,1.04)
    }else if(name===models.transom){
      box(-1.9805,z-.052,2.586,.114,2.689,2.365)
      for(const side of [-1,1]){
        box(-1.9805+side*1.085,z-.052,.17,.114,2.365,2.32)
        box(-1.9805+side*1.234,z-.052,.128,.114,2.365,2.236)
      }
    }else if(name===models.base){
      const soy=name==='skirting/soy',d=soy?.169:.216
      box(soy?1.039:1.145,z+d/2,soy?4.376:4.58,d,soy?1.087:1.045,.466)
    }else if(name===models.awning){
      // The existing awningLevel handles the poles and pitched cloth.
      // The pair of hand fans hangs over the left end of the table.
      box(x-1.046,z+2.19,.766,.224,2.414,1.677)
    }
  }
}

// Match the two distinct Blender sweeps. Limit a foot over the drip edge
// to its last tile, including the extended upturned corners at the florist.
export function hoodHeight(part,x,z){
  const d=Math.max(0,Math.min(part.d*2,z+part.d)),u=Math.min(1,Math.abs(x)/part.w)**4
  if(part.hood==='hoods/soy')return part.lintel+.99-.557*d+.116*d*d+.045*u*(.18+d)
  const t=Math.min(1,d/(.731+.089*u))
  return part.lintel+.735-.323*t+.079*t*t+(.134+.082*t)*u
}

// Projecting members below the main roof. The old inner shell still closes
// the rooms. Stop at the outer masonry on occupied sides, preserving the
// recessed door and the clear lane in front of each stall.
function houseContacts(p,id,box,canopy){
  const span=(x0,x1,z0,z1,h,lo=.08)=>box((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,h,lo)
  const wall=(x0,x1,z)=>span(x0,x1,z-.02,z+.15,2.53)
  const over=(x0,x1,z0,z1,top,bottom)=>{
    const part=span(x0,x1,z0,z1,top,bottom)
    part.pitch='apron'
    part.apron=id
    canopy(part)
  }
  const west=id==='house/loom'||id==='house/garden',east=p.mass===1
  if(west){
    span(-4.139,-3.98,-3.02,3.067-p.inset,3.53)
    if(id==='house/loom'){
      // The hanging bay has no posts on the ground. Keep the camera
      // space below its floor, except at the three timber knees.
      span(-4.92,-4.033,-.51,2.704,2.81,1.046)
      for(const z of [-.394,.878,2.562])span(-4.745,-4.094,z-.08,z+.08,1.13,.54)
      span(-4.096,-3.778,2.86,3.14,3.38)
      span(-.925,-.631,3.468,3.778,2.905,2.27)
      over(-4.161,-.539,3,3.936,3.503,2.70)
    }else{
      for(const x of [-3.936,-.658])box(x,1.687,.287,.283,3.29,.04)
      for(const x of [-.37,3.869])box(x,3.002,.295,.272,3.19,.04)
      span(-.571,-.36,1.688,3.045,2.8)
      span(-4.026,-3.842,1.711,2.563,2.879,2.179)
      span(-.78,-.407,1.693,3.088,3.2,2.574)
      over(-4.171,-.703,1.698,3.157,3.515,2.574)
    }
    return
  }
  span(-4.15,-3.98,-3.05,3.064-p.inset,2.51)
  span(3.98,4.15,-3.05,3.077,2.51)
  span(-4.04,4.04,-3.145,-2.98,2.51)
  const edge=3-p.inset
  wall(-4.02,p.door-p.half,edge)
  wall(p.door+p.half,east?p.cut:4.02,edge)
  if(east){
    span(-4.039,-3.613,2.72,3.14,2.06)
    span(-.281,.144,1.71,3.148,2.69)
    wall(p.cut,4.025,3)
  }
  switch(id){
    case 'house/soy':over(-.49,4.01,2.975,4.138,3.347,2.512);break
    case 'house/bamboo':over(-4.046,-.514,2.967,4.058,3.52,2.503);break
    case 'house/flower':span(-.808,3.412,2.99,3.312,3.51,2.529);break
    case 'house/dye':
      over(-4.715,-3.97,-2.608,.712,3.596,2.984)
      // The private drying floor closes the space under the new high
      // roof. Leave the outside of the low tiled apron clear.
      span(-4.03,4.03,-3.035,1.47,5.66,3.65).loft=true
      break
    case 'house/cane':
      span(-4.348,-3.98,-2.988,1.514,3.635,2.222)
      for(const x of [.061,3.23])box(x,3.2225,.184,.445,2.715,2.143)
      span(-4,-3.685,1.39,3.013,2.67,2.12)
      // The off-centre porch is open through the middle. Its roof is
      // already part of the fitted slate mesh, including the low lip.
      for(const [x,z] of [[-3.49,4.34],[-.19,3.92]]){
        box(x,z,.334,.342,2.493,0)
        span(x-.086,x+.086,2.98,4.586,2.746,2.445)
      }
      span(-.26,-.097,3.058,3.861,1.754,.264)
      span(-.764,-.238,3.848,3.992,1.033,.159)
      span(-3.62,.088,4.231,4.409,2.785,2.46)
      // Stepped clearances follow the rising underside of the haunch
      // and the diagonal knee without lowering the beam over the door.
      span(-3.33,-3.213,4.27,4.396,2.51,2.15)
      span(-3.213,-2.911,4.27,4.396,2.51,2.322)
      span(-.971,-.70,4.244,4.4,2.49,2.29)
      span(-.70,-.47,4.025,4.313,2.46,2.108)
      span(-.47,-.23,3.90,4.17,2.29,1.97)
      span(-.26,-.12,3.95,4.25,2.46,1.862)
      break
  }
}

// Measured sections through the auxiliary roofs. These also serve walkers
// below the height at which the full roof landing replaces the interior.
export function apronHeight(part,x,z){
  const t=Math.max(0,Math.min(1,.5+z/(2*part.d)))
  const u=Math.max(-1,Math.min(1,x/part.w))
  switch(part.apron){
    case 'house/loom':return 3.49-.487*t+.109*t*t+.04*u**4*t*t
    case 'house/garden':return 3.494-.567*t+.146*t*t+.104*((1-u)*.5)**6*t*t
    case 'house/soy':{
      const d=Math.max(0,t*2*part.d-.025)
      return 3.281-.506*d+.096*d*d+.045*u**4*d
    }
    case 'house/bamboo':return 3.461-.4*Math.abs(x)+.049*x*x
    case 'house/dye':return 3.284+.276*(u+1)*.5+.04*(2*t-1)**4
  }
}
