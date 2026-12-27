// Both stations use the local axes of the occupied stoop, +Z toward the street.
const oak=0x70492e,aged=0x4d3529,elm=0x96653d,split=0xd5a65e,hemp=0xa88253
const turn=2*Math.PI

// Thrown basins with a rolled lip and a darker hollow. Leave the rough foot
// unglazed, and let the firing vary around the belly of each vat.
function vat(m,fine,x,z,r,h,base,tint,lip){
  const steps=fine?36:12
  const profile=fine?
    [[.63,0],[.68,.02],[.69,.09],[.75,.13],[.852,.26],[.918,.399],[.932,.411],
      [.935,.434],[.931,.442],[.948,.48],[.987,.66],[1,.79],[.99,.853],[.968,.89],
      [.944,.917],[.988,.933],[1,.97],[.983,.998],
      [.944,1],[.904,.978],[.893,.931],[.921,.856],[.906,.722]]:
    [[.66,0],[.84,.27],[1,.74],[.947,.92],[1,1],[.905,1],[.909,.73]]
  const foot=base-.064
  for(const s of [-1,1]){
    m.box(x+s*r*.44,foot/2,z,.197,foot,r*1.51,0x756555,'stone')
    m.box(x+s*r*.44,base-.032,z,.393,.064,r*1.65,s<0?oak:elm)
  }
  // Break at the shoulder. The last ring of clay is shared with the
  // first ring of glaze, so the rolled lip is the only polished band.
  const start=fine?11:2
  function throwClay(rows,layer,color){
    const glaze=layer==='glaze'
    m.lathe(x,base,z,rows.map(([u,v])=>[r*u,h*v,.009]),color,layer,steps,(i,a,c)=>{
      const v=rows[i][1]
      const ash=.179*Math.sin(5*a+3*v)+.087*Math.sin(13*a+v*4+x)+.076*Math.cos(3*a+4*x)
      const run=.34*Math.max(0,Math.cos(9*a+2*x))**6*Math.max(0,v-.31)*2
      const light=(glaze?(i>=rows.length-(fine?4:1)?.32:v>.94?1.37:.84):
        v<.12?.53:v>.65?.69:fine&&i===7?1.27:1)+ash-run
      return {r:c.r*light,g:c.g*light,b:c.b*(light+.03)}
    })
  }
  throwClay(profile.slice(0,start+1),'stone',tint)
  throwClay(profile.slice(start),'glaze',lip)
  if(!fine)return
  m.lathe(x,base,z,[[.635*r,0],[.697*r,.018*h],[.7*r,.073*h],[.683*r,.087*h]],0x884c34,'stone',steps)
  // Short lug handles turned inward at the ends. Both roots meet the wall.
  for(const s of [-1,1]){
    const at=t=>[x+s*(r*.945+.095*Math.sin(t)),base+h*(.827-.078*Math.sin(t)),z+.126*Math.cos(t)]
    for(let i=0;i<8;i++)m.beam(at(i*Math.PI/8),at((i+1)*Math.PI/8),.04,.046,lip,'glaze')
  }
  // Narrow fingers of slip follow the actual taper of the shoulder.
  const bead=(a,t)=>{
    const rad=r*(1-.013*t)*(1+.009*Math.cos(4*a))+.0019
    return [x+rad*Math.sin(a),base+h*(.79-.13*t),z+rad*Math.cos(a)]
  }
  for(const [a,w,t] of [[.021,.073,.41],[.114,.034,.907],[.605,.061,.242],
    [1.016,.041,.577],[-.651,.057,.617],[-.823,.089,.193],[1.998,.052,.762]]){
    const u=a+x*.19
    m.quad('glaze',lip,bead(u-w*.34,t),bead(u+w*.38,t),bead(u+w,0),bead(u-w,0))
  }
}

// A low, slightly skewed rush cap with a patched edge and a carrying loop.
function rushLid(m,fine,x,y,z){
  const n=fine?28:12
  const crown=(r,a)=>[x+r*Math.sin(a)+.039*(1-r/.444),
    y+.035+.135*(1-(r/.444)**1.45),z+r*Math.cos(a)]
  const edge=(a,k)=>[x+.443*Math.sin(a),y+k,z+.443*Math.cos(a)]
  const radii=fine?[.444,.366,.271,.157,.067,0]:[.444,.269,0]
  for(let i=0;i<n;i++){
    const a=turn*i/n,b=turn*(i+1)/n
    m.quad('reed',0xc49968,edge(a,-.019),edge(b,-.019),crown(.444,b),crown(.444,a),[i/n,0,(i+1)/n,.12])
    for(let j=1;j<radii.length;j++){
      const r=radii[j-1],q=radii[j]
      const patch=fine&&i>=3&&i<=6&&j<3
      m.quad('reed',patch?0xc9a36e:0xffe6b5,crown(r,a),crown(r,b),crown(q,b),crown(q,a),
        [i/n,1-r*2,(i+1)/n,1-q*2])
      if(fine&&i%2===0)m.beam(crown(r,a),crown(q,a),.017,.017,i%6?hemp:elm)
    }
  }
  // The underside of the binding sits on the lip and closes the overhang.
  m.lathe(x,y,z,[[.384,-.004],[.446,-.009],[.447,.014],[.433,.026]],oak,'wood',n)
  const handle=t=>[x+.039+.104*Math.cos(t),y+.158+.085*Math.sin(t),z+.014*Math.cos(t)]
  const spans=fine?8:4
  for(let i=0;i<spans;i++)m.beam(handle(i*Math.PI/spans),handle((i+1)*Math.PI/spans),.021,.024,elm)
  if(!fine)return
  for(const r of [.368,.197]){
    const pt=i=>{
      const [u,v,w]=crown(r,turn*i/n)
      return [u,v+.009,w]
    }
    for(let i=0;i<n;i++)m.beam(pt(i),pt(i+1),.012,.014,r>.3?oak:hemp)
  }
  for(const i of [3,4,6,12,18,23]){
    const a=turn*i/n
    m.beam(crown(.396,a),edge(a,-.025),.018,.018,hemp)
  }
}

function sauce(m,fine,x,y,z){
  // A shallow wave in the wake of the rake. The outer ring meets the dark
  // inside of the vessel below the lip, leaving the edge visibly recessed.
  const n=fine?28:12
  const point=(r,a)=>[x+r*Math.sin(a),y+r*(.019*Math.cos(3*a+r*21)+.012*Math.sin(7*a)),z+r*Math.cos(a)]
  const rings=fine?[.45,.417,.367,.302,.248,.161,.101,0]:[.45,0]
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
    const a=turn*i/n,b=turn*(i+1)/n,r=rings[j-1],q=rings[j]
    const col=j===1&&fine?0x381b10:0x5e2914
    m.quad('glaze',col,point(r,a),point(r,b),point(q,b),point(q,a),undefined,
      .94+.17*Math.cos(a*5+j)+.14*Math.sin(a*3-r*34))
  }
}

function ferment(m,fine){
  vat(m,fine,-.852,.048,.414,.679,.119,0x995d3d,0x623120)
  rushLid(m,fine,-.852,.798,.048)
  vat(m,fine,.626,-.018,.48,.825,.153,0x696047,0x403626)
  sauce(m,fine,.626,.901,-.018)
  // A loose slat supports the rake shaft above the rolled rim.
  m.box(.27,1.008,-.018,.088,.068,.766,oak)
  m.beam([-.373,1.28,-.323],[.782,.895,.117],.049,.055,0xb9844c,'wood',true)
  m.beam([.857,.904,-.044],[.713,.904,.273],.053,.064,elm,'wood',true)
  if(!fine)return
  for(let i=0;i<5;i++){
    const x=.831-i*.025,z=.005+i*.055
    m.beam([x,.906,z],[x+.087,.854,z+.038],.024,.037,aged,'wood',true)
  }
  for(let i=0;i<4;i++){
    const k=.021*i
    m.beam([-.326+k,1.264-k/3,-.305+k*.381],[-.31+k,1.259-k/3,-.299+k*.381],.067,.068,oak)
  }
  // Two turns of rope below the lugs. The loose ends lie against the belly.
  for(const y of [.578,.601])m.lathe(-.852,y,.048,[[.414,0],[.42,.009],[.415,.021]],hemp,'wood',28)
  m.beam([-.898,.614,.465],[-.813,.574,.465],.024,.024,elm,'wood',true)
  for(const s of [-1,1])m.beam([-.852,.591,.465],[-.852+s*.048,.476+s*.036,.45+s*.014],.017,.016,hemp,'wood',true)
}

// The broad lantern rests on its bottom ferrule. A taller bare frame hangs
// from the opposite end of the rack, leaving the middle of the rail open.
const broad=[[.118,0],[.206,.043],[.28,.128],[.323,.243],[.329,.329],[.306,.448],[.267,.522],[.196,.602],[.118,.638]]
const tall=[[.096,0],[.167,.044],[.225,.126],[.245,.218],[.245,.416],[.242,.539],[.221,.637],[.168,.715],[.096,.752]]

function lampFrame(m,fine,x,y,z,profile){
  const paper=profile===broad
  const ribs=fine?12:6,step=fine?1:2
  const pt=(a,[r,h],d=0,w=0)=>[x+(r+d)*Math.sin(a)+w*Math.cos(a),y+h,z+(r+d)*Math.cos(a)-w*Math.sin(a)]
  // Continuous rectangular strips keep their orientation through the belly,
  // even where the vertical tangent reverses at the shoulder.
  for(let i=0;i<ribs;i++){
    const a=turn*i/ribs,b=turn*(i+1)/ribs
    for(let k=0;k<8;k+=step){
      const lo=profile[k],hi=profile[k+step]
      const w=fine?.009:.013
      const section=[[.007,-w],[.007,w],[-.007,w],[-.007,-w]]
      for(let j=0;j<4;j++){
        const p=section[j],q=section[(j+1)%4]
        m.quad('wood',i%3?split:0xba8047,pt(a,lo,...p),pt(a,lo,...q),pt(a,hi,...q),pt(a,hi,...p),
          [0,0,.026,hi[1]-lo[1]],j===0?1:.78)
      }
      // Leave the front open. Glue at the edges darkens each gore and a
      // torn corner lifts off the last splint at the widest part.
      if(paper&&i>=ribs/2){
        const edge=j=>pt(b,profile[j],.011+(i===ribs-1&&j===4?.027:0))
        const shade=k===0||k+step===8?.7:k===2||k===5?.9:1
        const uv=[i*2/ribs,lo[1]*1.5,(i+1)*2/ribs,hi[1]*1.5]
        m.quad('fibrePaper',i%3?0xf1d2a6:0xeaca93,pt(a,lo,.011),edge(k),
          edge(k+step),pt(a,hi,.011),uv,shade)
        // Looking in through the unclad ribs reveals the back of the paper.
        m.quad('fibrePaper',0xdabe90,edge(k),pt(a,lo,.011),pt(a,hi,.011),
          edge(k+step),[uv[2],uv[1],uv[0],uv[3]],shade*.78)
        if(fine)m.quad('fibrePaper',0xcc9e68,pt(a,lo,.012),pt(a,lo,.012,.014),
          pt(a,hi,.012,.014),pt(a,hi,.012),uv)
      }
    }
  }
  const courses=fine?(paper?[1,3,4,6,7]:[1,2,3,5,6,7]):[2,6]
  for(const i of courses){
    const [r,h]=profile[i],t=fine?.007:.012
    const u=r-.004,v=r-.015
    m.lathe(x,y+h,z,[[u,-t],[u,t],[v,t],[v,-t],[u,-t]],i===1||i===7?elm:split,'wood',ribs)
  }
  for(const [r,h] of [profile[0],profile[8]]){
    m.lathe(x,y+h,z,[[r+.018,-.021],[r+.018,.024],[r-.014,.024],[r-.014,-.021],[r+.018,-.021]],aged,'wood',ribs)
    if(fine)m.lathe(x,y+h,z,[[r+.02,-.008],[r+.02,.004]],hemp,'wood',ribs)
  }
}

function rack(m,fine){
  const back=-.184
  for(const x of [-.944,.979]){
    m.box(x,.054,0,.129,.108,.837,oak)
    m.box(x,1.146,back,.092,2.113,.101,elm)
    m.beam([x,.083,.309],[x,.568,back],.064,.066,aged)
    m.beam([x,1.816,back],[x-.319*Math.sign(x),2.16,back],.054,.071,oak)
    if(fine){
      m.box(x,.122,back,.126,.053,.145,aged)
      for(const h of [2.087,2.109,2.131])m.box(x,h,back,.117,.018,.127,hemp)
      m.box(x,2.172,back+.068,.035,.038,.037,aged)
    }
  }
  m.box(.021,2.172,back,2.278,.092,.112,oak)
  m.box(.017,.508,back,1.926,.092,.084,aged)
  // A narrow bench sits in the rack, with its own feet under the front rail.
  for(const x of [-.84,.648]){
    m.box(x,.279,.303,.068,.558,.082,oak)
    m.box(x,.51,.038,.083,.087,.655,elm)
  }
  m.box(-.102,.507,.302,1.556,.084,.091,aged)
  const n=fine?3:1
  for(let i=0;i<n;i++)m.box(-.091,.574,-.301+(i+.5)*.726/n,1.682,.05,.726/n-.006,i===1?elm:0x855635)
}

function lanterns(m,fine){
  rack(m,fine)
  lampFrame(m,fine,-.26,.62,.047,broad)
  lampFrame(m,fine,.527,1.148,-.184,tall)
  for(const s of [-1,1])
    m.beam([.527+s*.098,1.908,-.184],[.527,2.054,-.184],.016,.016,elm)
  m.box(.527,2.092,-.184,.023,.1,.023,aged)
  // A paste cup and brush occupy the clear space below the drying frame.
  const n=fine?16:8
  m.lathe(.374,.599,.163,[[.079,0],[.086,.023],[.113,.117],[.116,.146],[.101,.146],[.095,.097],[0,.097]],0x8e7b50,'glaze',n)
  m.lathe(.374,.716,.163,[[.105,0],[0,0]],0xf2e0ad,'glaze',n)
  m.beam([.446,.706,.153],[.606,.933,.072],.021,.021,elm,'wood',true)
  if(!fine)return
  m.beam([.446,.706,.153],[.487,.764,.132],.034,.037,aged,'wood',true)
  // A maker's sample of dyed paper. A few strips are already cut for
  // the bands around the top and bottom of a finished lantern.
  for(const [j,tint] of [0x9a3823,0xba4926,0xdc8651].entries()){
    const z=.188+.058*j,x=-.803+.021*j
    m.quad('fibrePaper',tint,[x,.603,z+.049],[x+.246,.605,z+.026],
      [x+.249,.605,z-.012],[x,.603,z])
  }
  for(const x of [-.841,-.757]){
    m.beam([x,2.171,-.119],[x+.054,2.239,-.119],.014,.016,hemp)
    m.beam([x+.054,2.239,-.119],[x+.054,2.179,-.241],.014,.016,hemp)
    m.beam([x,2.171,-.119],[x,2.004,-.113],.014,.017,hemp)
    m.lathe(x,2,-.113,[[.037,x<-.8?-.242:-.176],[.019,.003],[.026,.03],[.016,.045]],
      x<-.8?0xa8311f:0xc2572d,'wood',9)
  }
  for(let i=0;i<7;i++){
    const x=.186+.042*i
    m.beam([x,.611,-.187],[x+.11+.018*(i%3),.611,.011],.033,.019,i%2?split:hemp,'wood',true)
  }
  // Spare hoops hung over a short peg on the outside face of one upright.
  m.box(-.944,1.506,-.106,.039,.036,.204,aged)
  for(const [r,z] of [[.248,-.088],[.186,-.046]]){
    const pt=a=>[-.944+r*Math.sin(a),1.533-r+r*Math.cos(a),z+.02*Math.sin(a)]
    for(let i=0;i<18;i++)m.beam(pt(turn*i/18),pt(turn*(i+1)/18),.015,.018,r>.2?elm:split)
  }
}

export const northDisplays={'酱灶长屋':ferment,'竹灯门楼':lanterns}
