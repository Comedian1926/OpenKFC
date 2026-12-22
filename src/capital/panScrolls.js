// Fitted into the north recess of the west study. Local +Z faces the court.
const plum=0x633729, dark=0x38231c, gilt=0xb18851
export function scrollPress(m,block,x,y,z){
  const box=(u,v,w,a,b,c,color,layer)=>m.box(x+u,y+v,z+w,a,b,c,color,layer)
  box(0,.42,0,1.74,.66,.42,dark)
  for(const s of [-1,1]){
    for(const t of [-1,1])box(.82*s,.09,.16*t,.086,.18,.084,plum)
    box(s*.43,.427,.218,.806,.53,.038,plum)
    box(s*.43,.427,.242,.708,.418,.017,0x925735)
    box(s*.11,.46,.26,.086,.126,.022,gilt,'stone')
    box(s*.11,.448,.283,.04,.045,.032,dark)
    box(s*.74,1.474,-.16,.064,1.32,.072,plum)
  }
  box(0,.78,0,1.86,.072,.506,plum)
  box(0,2.154,-.16,1.63,.052,.115,plum)
  block(x,z+.022,1.86,.54,y+.816)
  // Twill jackets, tie bands, exposed paper ends and stepped axle knobs.
  function roll(u,v,w,len,r,pattern,tie){
    function cylinder(a,b,radius,tint,material,panel=0){
      const at=(d,i)=>[x+u+d,y+v+radius*Math.cos(i*Math.PI/6),z+w+radius*Math.sin(i*Math.PI/6)]
      for(let i=0;i<12;i++){
        // U runs around the jacket within one of four brocade strips.
        const stripU=j=>panel*.25+.009+.232*j/12
        m.quad(material,tint,at(a,i),at(a,i+1),at(b,i+1),at(b,i),[stripU(i),.024,stripU(i+1),.976])
        if(radius===r||radius===.033)for(const d of [a,b]){
          const center=[x+u+d,y+v,z+w]
          m.quad('mulberry',radius===r?0xd7bc8b:tint,at(d,i+(d===a?1:0)),at(d,i+(d===a?0:1)),center,center)
        }
      }
    }
    cylinder(-len,len,r,0xffedcf,'loom',pattern)
    for(const s of [-1,1]){
      const end=s*len
      cylinder(end-.054*s-.011,end-.054*s+.011,r+.002,gilt,'mulberry')
      cylinder(end+.024*s-.025,end+.024*s+.025,.027,dark,'wood')
      cylinder(end+.05*s-.012,end+.05*s+.012,.033,gilt,'wood')
    }
    cylinder(-.02,.02,r+.004,tie,'mulberry')
    for(const s of [-1,1])m.beam([x+u,y+v,z+w+r],[x+u+.041*s,y+v-r-.038+.021*s,z+w+r+.012],.016,.008,tie,'loom',true)
  }
  for(const [i,len,pattern] of [[0,.677,2],[1,.592,1],[2,.704,0],[3,.531,2]]){
    const h=1.03+i*.287
    box(0,h-.075,-.193,1.5,.085,.083,dark)
    for(const s of [-1,1]){
      box(.42*s,h,-.017,.05,.038,.305,plum)
      box(.42*s,h+.029,.12,.05,.055,.032,gilt)
      box(.42*s,h-.066,-.12,.05,.17,.068,plum)
    }
    roll(0,h+.095,.018,len,.076,pattern,i%2?0x423634:0x933923)
  }
  roll(-.25,.878,.154,.454,.062,3,0x863329)
}

// A sketch in progress, seen across the paper from the court.
export function bambooSketch(m,x,y,z){
  function mark(a,b,c,d,width,tint){
    const k=width/Math.hypot(c-a,d-b)
    const mid=s=>[x+.64*a+.36*c+s*(b-d)*k,y+.0005,z+.64*b+.36*d+s*(c-a)*k]
    m.quad('stone',tint,[x+a,y,z+b],mid(1),[x+c,y,z+d],mid(-1))
  }
  const ink=0x302f27
  for(const [a,b,c,d,t] of [
    [-.34,.238,-.224,.084,.018],[-.22,.081,-.132,-.09,.014],[-.13,-.094,-.084,-.218,.009],
    [-.22,.082,-.057,.024,.006],[-.057,.024,.108,-.069,.005],[.108,-.069,.247,-.09,.003],
    [-.132,-.09,-.247,-.14,.004],[-.057,.024,.075,.105,.004]
  ])mark(a,b,c,d,t,ink)
  for(const [a,b,s] of [[.107,-.069,1],[.23,-.086,1],[.068,.105,1],[-.226,-.134,-1],[-.067,.028,1]]){
    for(let j=-2;j<=2;j++){
      const theta=j*.57+4*a
      mark(a,b,a+s*.12*Math.cos(theta),b+.103*Math.sin(theta),.012+.003*Math.sin(j),j%2?ink:0x656346)
    }
  }
}
