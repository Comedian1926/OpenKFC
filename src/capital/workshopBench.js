// Work on a single bench, coordinates relative to the floor of the annex.
// Dimensions are game scale, inspired by Yingzao Fashi, juan 6.
export function joinery(m,variant){
  const heart=0x94532f,sap=0xc18c53,edge=0x703b24
  const box=(x,y,z,w,h,d,col)=>m.box(x,.82+y,z,w,h,d,col)
  if(!variant){
    // Five cross rails on the back of a short boarded door.
    for(let j=-2;j<=2;j++)box(-.47,.034,-1.26+j*.16,2.18,.068,.157,j%2?0xad7142:sap)
    for(let j=-2;j<=2;j++)box(-.47+j*.47,.108,-1.26,.093,.08,.735,heart)
    // Try square and a short offcut.
    box(.84,.012,-1.25,.075,.024,.65,edge)
    box(1.053,.012,-1.535,.351,.024,.08,sap)
    box(1.24,.035,-1.12,.42,.07,.15,heart)
    return
  }
  // Feet with paired cheeks hold the frames for a dry fitting.
  const frame=(x,w,h,z)=>{
    for(const sign of [-1,1]){
      const post=x+sign*(w/2-.036)
      box(post,.03,z,.14,.06,.48,edge)
      for(const side of [-1,1])box(post,.13,z+side*.075,.11,.14,.05,heart)
      box(post,.06+h/2,z,.072,h,.1,heart)
      box(x,.06+h/2+sign*(h/2-.036),z,w-.144,.072,.09,sap)
    }
  }
  if(variant===1){
    frame(-.36,1.94,1.18,-1.4)
    // Leave the right end open with the last three bars laid out below.
    for(let j=0;j<14;j++)box(-1.175+j*.102,.65,-1.4,.04,1.036,.052,sap)
    for(let j=0;j<3;j++)box(.32,.026,-1.04+j*.083,1.036,.052,.04,sap)
  }else{
    // Two leaves from a partition awaiting infill. One is still on the bench.
    for(const x of [-1.15,-.41]){
      frame(x,.66,1.46,-1.34)
      for(const y of [.4,1.27])box(x,y,-1.34,.516,.06,.08,edge)
      for(let j=-1;j<=1;j++)box(x+j*.13,.835,-1.34,.031,.81,.044,sap)
    }
    for(const sign of [-1,1]){
      box(.8,.05,-1.26+sign*.294,1.46,.1,.072,heart)
      box(.8+sign*.694,.05,-1.26,.072,.09,.516,sap)
    }
  }
}
