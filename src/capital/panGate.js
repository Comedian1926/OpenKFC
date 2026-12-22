// Pan's folding-in plank doors. Dimensions in metres. See Yingzao Fashi,
// vol. 6, 版門. The chased fittings are an original interpretation.
const dark=0x412820,oak=0x83513a,bronze=0xb38a55,edge=0xe4c387,oxide=0x686044
const sides=[-1,1]
function pull(m,x,y){
  // Relief faces the passage. Sweep both faces of the rim and the loop
  // around the Z axis, preserving a hole through the hanging ring.
  function turn(cx,cy,profile,lobes=0,n=32){
    for(let i=0;i<n;i++){
      function point(j,k){
        const [r,d]=profile[k],a=2*Math.PI*j/n
        const radius=r*(1+lobes*Math.cos(8*a))
        return [cx+radius*Math.cos(a),cy+radius*Math.sin(a),d]
      }
      for(let k=1;k<profile.length;k++){
        const a=point(i,k-1),b=point(i+1,k-1),c=point(i+1,k),d=point(i,k)
        m.quad('detail:gilt',profile[k][2],a,b,c,d)
      }
    }
  }
  turn(x,y,[[.093,.049],[.093,.057,oxide],[.084,.065,edge],[.078,.062,bronze],
    [.072,.064,oxide],[.067,.07,edge],[.048,.067,bronze],[0,.071,oxide]],.079)
  // Draw each crest as two swept bevels with a dark return. Cross
  // sections taper independently at the tip, brow and cheek.
  function crest(side,path){
    let prev
    for(const [i,[u,v,w,h]] of path.entries()){
      const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
      const t=Math.atan2(b[1]-a[1],b[0]-a[0])
      const section=(r,d)=>[x+side*(u-r*w*Math.sin(t))*.001,y+(v+r*w*Math.cos(t))*.001,.068+d*.001]
      const row=[section(-1,0),section(-.33,h*.88),section(.18,h),section(1,0)]
      if(prev)for(let k=0;k<3;k++){
        const col=[oxide,edge,bronze][k]
        const l=prev[k],r=row[k],p=row[k+1],q=prev[k+1]
        if(side>0)m.quad('detail:gilt',col,l,r,p,q)
        else m.quad('detail:gilt',col,q,p,r,l)
      }
      prev=row
    }
  }
  for(const s of sides){
    // Inward curling brow, lower lid, temple, cheek whiskers and tusk.
    crest(s,[[6,-9,2,2],[9,15,6,10],[20,29,8,14],[36,35,8,12],[51,32,6,8],
      [57,24,4,6],[54,17,3,5],[48,18,2,4],[46,23,1,1]])
    crest(s,[[8,3,1,1],[20,-4,4,7],[32,-3,5,7],[43,8,4,8],[45,19,1,2]])
    crest(s,[[4,19,1,1],[11,39,5,7],[28,50,6,8],[39,50,3,5],[46,45,1,2]])
    crest(s,[[18,-14,1,1],[39,-11,5,9],[53,-2,4,6],[60,11,1,2]])
    crest(s,[[21,-21,1,2],[43,-19,4,7],[52,-14,1,2]])
    crest(s,[[24,-24,2,3],[35,-27,6,10],[32,-39,3,10],[26,-45,1,1]])
    crest(s,[[0,42,1,1],[8,53,4,6],[9,62,2,4],[3,69,1,1]])
    turn(x+.026*s,y+.012,[[.013,.067],[.012,.075,oxide],[.008,.082,edge],[.005,.083,bronze],[0,.084,dark]],0,12)
    turn(x+.012*s,y-.019,[[.014,.067],[.013,.092,bronze],[.009,.098,edge],[.006,.098,bronze],[0,.091,dark]],0,12)
  }
  crest(1,[[0,-22,9,26],[0,1,8,20],[0,19,6,11],[0,37,1,1]])
  // A through-lug carries the drop ring. The opening between the
  // curled cheeks lets the top of the ring pass behind its lip.
  m.box(x,y-.022,.093,.021,.016,.05,bronze,'detail:gilt')
  turn(x,y-.101,[[.071,.102],[.066,.111,edge],[.058,.111,bronze],[.054,.102,oxide],
    [.058,.094,bronze],[.066,.094,oxide],[.071,.102,bronze]])
  m.box(x,y-.033,.116,.018,.032,.013,bronze,'detail:gilt')
  m.box(x,y-.047,.094,.019,.012,.052,oxide,'detail:gilt')
}
export function panGate(m){
  // Fixed jambs, head rail and four projecting square-ended fasteners.
  m.box(0,3.119,.155,3.77,.243,.15,oak)
  m.box(0,3.061,.018,3.63,.18,.148,dark)
  for(const s of sides){
    for(const u of [.463,1.391]){
      m.box(u*s,3.132,.169,.124,.124,.442,dark)
      m.box(u*s,3.132,.35,.14,.14,.115,oak)
      m.box(u*s,3.132,.409,.076,.076,.009,bronze,'gilt')
    }
    m.box(1.794*s,1.536,.18,.216,3.072,.144,dark)
    const hinge=1.565*s
    m.box(hinge,.072,-.061,.292,.144,.477,0x978c77,'stone')
    m.lathe(hinge,.144,.025,[[.094,0],[.074,.035],[.064,.066]],oxide,'gilt',12)
    m.lathe(hinge,.154,.025,[[.047,0],[.047,2.914]],oak,'wood',12)
    // Inward rotation puts the reinforcing rails behind each leaf.
    m.face(s>0?3:1,hinge,.025)
    const widths=[.295,.241,.266,.257,.234,.269]
    let start=0
    for(const [j,w] of widths.entries()){
      const depth=j===0?.093:j===5?.079:.063
      m.box(-s*(start+w/2),1.581,.05-depth/2,w-.002,2.834,depth,
        [0x833e29,0x984732,0x88402b,0x904432,0x89412f,0x783522][j])
      start+=w
    }
    for(let j=0;j<7;j++){
      const y=.292+j*.429
      m.box(-s*.778,y,-.077,1.52,.105,.11,dark)
      for(const u of [.146,.816,1.449]){
        m.box(-s*u,y,.053,.034,.034,.01,oxide,'detail:gilt')
        m.box(-s*u,y,.06,.019,.019,.01,bronze,'detail:gilt')
      }
    }
    pull(m,-s*1.293,1.548)
    m.face(0)
  }
}
