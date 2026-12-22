// The text gives the motifs, not their placement or outlines. These paired
// reliefs replace four courses within each pier's existing stone envelope.
import {SplineCurve,Vector2} from 'three'

export function gateCarving(m,x,y,edge,height){
  const direction=x<0?1:-1
  const slab=(dx,dy,width,h,front,color)=>{
    const rear=edge-.025
    m.box(x+dx,y+dy,(rear+edge+front)/2,width,h,edge+front-rear,color,'stone')
  }
  slab(0,0,1.428,height-.014,.139,0x9b9185)
  for(const s of [-1,1]){
    slab(0,s*(height/2-.057),1.426,.092,.215,0xd4c7b5)
    slab(s*.663,0,.09,height-.21,.213,0xc6b7a4)
    slab(s*.591,0,.023,height-.214,.171,0xb8a998)
    slab(0,s*(height/2-.133),1.152,.025,.174,0xc8bba7)
  }
  // Sweep a tapering ridge along the stone. Both flanks meet below the
  // tablet face so the shadow remains attached at oblique views.
  function stroke(width,points,rise=.042,color=0xd9cbb3){
    const curve=new SplineCurve(points.map(([u,v])=>new Vector2(u*direction,v)))
    const steps=(points.length-1)*(width>.075?6:3)
    let prev
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=curve.getPoint(t),a=curve.getTangent(t)
      const taper=Math.sqrt(Math.sin(Math.PI*t))
      const r=width*(.04+.96*taper)
      const side=s=>[x+p.x-s*a.y*r,y+p.y+s*a.x*r,edge+.134]
      const row=[side(-1),[x+p.x,y+p.y,edge+.134+rise*taper],side(1)]
      if(prev)for(let j=0;j<2;j++)
        m.quad('stone',color,prev[j],row[j],row[j+1],prev[j+1],[i*.05,0,(i+1)*.05,width],j?.95:.86)
      prev=row
    }
  }
  function eye(u,v){
    stroke(.043,[[u-.058,v],[u,v+.012],[u+.056,v]],.075,0xf1e4cc)
    stroke(.021,[[u-.026,v],[u,v+.006],[u+.026,v]],.081,0x685b4d)
  }
  if(Math.abs(x)<5){
    // Ascending dragon, head turned inward, branching horns and two feet.
    stroke(.123,[[-.47,-.73],[-.21,-.55],[.27,-.44],[.32,-.22],[-.25,.02],[-.29,.28],[-.02,.44],[.14,.48],[.36,.38]],.061)
    stroke(.085,[[.01,.47],[.18,.53],[.31,.44],[.45,.47]],.064)
    stroke(.036,[[.06,.41],[.21,.32],[.38,.31],[.43,.35]],.052)
    eye(.173,.499)
    // Swept mane and lower jaw meet the neck rather than floating
    // above the recessed ground of the relief.
    stroke(.048,[[.27,.453],[.14,.386],[.112,.307],[.23,.304],[.385,.344]],.057)
    for(let j=0;j<3;j++)
      stroke(.035,[[.101,.473],[-.102,.542-j*.03],[-.32,.477-j*.047],[-.48,.56-j*.09]],.057)
    for(const s of [0,.14]){
      stroke(.032,[[.1-s,.54],[-.03-s,.695],[-.18-s,.69],[-.24-s,.79]])
      stroke(.023,[[-.09-s,.68],[-.1-s,.75],[-.067-s,.81]])
    }
    stroke(.018,[[.39,.428],[.51,.29],[.4,.16],[.31,.18],[.34,.24]],.034)
    for(let i=0;i<6;i++){
      const u=-.3+i*.095,v=.042-i*.043
      stroke(.019,[[u,v+.041],[u+.068,v],[u+.059,v-.073]],.073,0xb7a48b)
    }
    stroke(.053,[[.257,-.41],[.108,-.483],[.057,-.59],[.212,-.633]],.064)
    stroke(.04,[[-.095,-.52],[-.204,-.388],[-.352,-.422],[-.407,-.321]],.058)
    for(const j of [-1,0,1]){
      stroke(.019,[[.134,-.622],[.21,-.627+j*.045],[.284,-.594+j*.06]],.036)
      stroke(.017,[[-.393,-.389],[-.421+j*.042,-.321],[-.43+j*.052,-.256]],.035)
    }
    for(let j=0;j<4;j++)stroke(.019,[[.2-.07*j,-.43-.025*j],[.156-.07*j,-.484-.024*j],[.15-.07*j,-.543-.017*j]],.055)
    for(const s of [-1,1]){
      stroke(.046,[[.08*s,-.12*s],[.21*s,.023*s],[.35*s,.006*s],[.407*s,.084*s]],.053)
      for(const d of [-1,0,1])stroke(.02,[[.36*s,.058*s],[(.412+.045*d)*s,.117*s],[(.44+.056*d)*s,(.15-.033*d)*s]],.044)
    }
  }else{
    // A crested bird with a swept wing and three separate tail plumes.
    stroke(.112,[[-.28,-.29],[.021,-.034],[.226,.119],[.155,.37],[.168,.51],[.34,.48]],.061)
    stroke(.04,[[.23,.485],[.355,.517],[.456,.435]],.053)
    eye(.201,.515)
    for(let j=0;j<3;j++){
      stroke(.023,[[.17,.567],[.088-j*.04,.652],[.17-j*.13,.787]])
      stroke(.052,[[-.016,.006],[-.195,.208-j*.073],[-.358,.408-j*.123],[-.485,.768-j*.193]],.052)
      const u=-.38+.319*j
      stroke(.05,[[-.21,-.145],[u*.72,-.32],[u+.112,-.53],[u,-.772],[u-.075,-.647],[u+.012,-.574]],.048)
    }
    stroke(.039,[[.22,.178],[.155,.041],[.185,-.105],[.35,-.14],[.43,-.079]],.058)
    stroke(.035,[[.112,.035],[.1,-.156],[.225,-.208],[.349,-.194]],.055)
    for(let j=0;j<3;j++){
      stroke(.032,[[.095,.008],[-.026,.167],[-.095-j*.069,.33],[-.135-j*.08,.531-j*.088]],.05)
      stroke(.015,[[.354,-.132],[.43,-.104+j*.036],[.49,-.117+j*.058]],.035)
    }
  }
  stroke(.032,[[-.53,-.845],[-.115,-.796],[.203,-.827],[.445,-.708],[.446,-.598],[.371,-.61],[.393,-.661]],.04)
  stroke(.02,[[.014,.852],[.255,.733],[.405,.774],[.495,.68],[.424,.623],[.386,.682]],.035)
}
