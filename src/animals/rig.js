import * as T from 'three'

// Build one indexed skin per species. Author in centimetres, +X forward.
// A section is [x, centre height, vertical radius, half width, z offset].
export function rig(type){
  const positions=[],colors=[],indices=[],weights=[],faces=[],joints=[]
  function joint(x,y,z=0){
    joints.push([x,y,z])
    return joints.length-1
  }
  const body=joint(0,0)
  function point(x,y,z,color,bone){
    positions.push(x,y,z)
    colors.push(color.r,color.g,color.b)
    const [a,b,w]=typeof bone==='function'?bone(x,y,z):[bone,0,0]
    indices.push(a,b,0,0)
    weights.push(1-w,w,0,0)
  }
  function rings(rows,paint,bone=body,n=12){
    const first=positions.length/3
    for(const [i,[x,y,h,w,z=0]] of rows.entries()){
      for(let k=0;k<n;k++){
        const t=k*2*Math.PI/n,c=Math.cos(t),s=Math.sin(t)
        const color=new T.Color(typeof paint==='function'?paint(x,c,s,i):paint)
        point(x,y+c*h,z+s*w,color.multiplyScalar(.84+.16*c),bone)
        if(!i)continue
        const a=first+(i-1)*n+k,b=first+(i-1)*n+(k+1)%n
        faces.push(a,b,a+n,b,b+n,a+n)
      }
    }
  }
  function oval(x,y,z,w,h,d,color,bone=body,tilt=0,n=10){
    const rows=[]
    for(let i=0;i<=8;i++){
      const t=i*Math.PI/8,r=Math.sin(t),u=-Math.cos(t)
      rows.push([x+w*u,y+tilt*u,h*r,d*r,z])
    }
    rings(rows,color,bone,n)
  }
  // Tapered sections rotate with the local tangent. This keeps a curled
  // tail round at the tip and allows a leg to bend across two joints.
  function tube(path,paint,bone=body,n=8){
    const first=positions.length/3
    for(let i=0;i<path.length;i++){
      const [x,y,z,r,w=r]=path[i]
      const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)]
      const t=Math.atan2(next[1]-prev[1],next[0]-prev[0])
      const color=new T.Color(typeof paint==='function'?paint(i):paint)
      for(let k=0;k<n;k++){
        const a=2*Math.PI*k/n,u=r*Math.cos(a)
        point(x-u*Math.sin(t),y+u*Math.cos(t),z+w*Math.sin(a),color,bone)
        if(!i)continue
        const j=first+(i-1)*n+k,l=first+(i-1)*n+(k+1)%n
        faces.push(j,l,j+n,l,l+n,j+n)
      }
    }
  }
  const dog=type==='dog',hen=type==='hen',small=type==='sparrow'
  const dark=0x2d211b,cream=0xf3debb,black=0x160f0e
  const legs=[],wings=[]
  let head,tail
  if(dog||type==='cat'){
    const fur=dog?0xb06834:0xd48743,shade=dog?0x754125:0x934427
    head=joint(12,22)
    tail=joint(-15,24)
    const coat=(x,c,s,i)=>c<-.51?cream:dog?(c>.5&&x<9?shade:fur):
      c>.12&&i%3===1?shade:fur
    rings([[-20,23,0,0],[-19,23,4,4],[-17,22,6.5,6],[-14,22,7.4,7],
      [-11,22,7.2,7],[-8,22,6.6,6.4],[-5,22,6.3,6.1],[-2,22,6.5,6.2],
      [1,22,6.8,6.4],[4,22,7.2,6.6],[7,22,7.6,7],[10,22,8,7.1],
      [13,22.6,7.5,6.5],[16,23,5.8,5.5],[18,24,0,0]],coat,body,18)
    tube([[10,22,0,5.6],[14,25,0,6.4],[17,28,0,5.1],[19,31,0,4.7]],fur,head,12)
    oval(16.7,25,0,3.8,6,5,cream,head,3)
    if(dog)tube([[15,25.7,0,6.12],[15.9,26.7,0,6.08]],0x933824,head,18)
    const face=dog?20:19
    oval(face,31,0,6.45,6.2,6.25,fur,head,.3,18)
    const nose=dog?31:26.5
    oval(dog?25.4:23.3,29.7,0,dog?5.8:3.4,2.95,3.8,cream,head,-.48,14)
    oval(nose,30,0,dog?1.35:.75,dog?1.14:.66,dog?1.65:.96,dog?black:0x9b5549,head)
    for(const s of [-1,1]){
      if(!dog){
        for(let i=0;i<3;i++){
          oval(17+i*1.7,35.9,s*2.4,.91,.61,1.35,shade,head,-.25)
        }
      }
      const ear=dog?17:16.7
      tube([[ear,33,s*3.8,3,3],[ear-.5,36,s*4.3,2.5,2.34],[ear-1,40,s*5,1,1.2],
        [ear-1.1,41,s*5.2,0]],shade,head)
      tube([[ear+2.2,34.9,s*4.1,.7,1.9],[ear+1.4,37,s*4.5,.59,1.39],[ear-.7,40.5,s*5.1,0]],0xca8067,head)
      oval(face+3.6,29.5,s*3.5,2.65,2.62,2.5,cream,head,-.4)
      oval(face+4.68,32.2,s*3.58,1.06,1.18,1.15,dog?dark:0xb1ac55,head)
      oval(face+5.19,32.2,s*4.02,.64,.99,.7,black,head)
      oval(face+5.56,32.67,s*4.39,.22,.22,.23,0xfff6d0,head)
      if(dog)oval(face+3.57,34.3,s*3.5,1.23,.57,1.1,cream,head)
      else for(let i=0;i<3;i++){
        tube([[22.6,29.5,s*4,.09],[22-i*.7,29.2+i*.55,s*8,.07],
          [21-i,28.7+i*1.2,s*10,0]],cream,head,4)
      }
      for(const front of [false,true]){
        const x=front?11:-13,z=s*4.25,k=x+(front?-1.9:3.9)
        const knee=joint(k,12,z),paw=joint(x,2,z)
        legs.push({knee,paw,front,s})
        const bind=(_,y)=>y>12?[body,knee,T.MathUtils.smoothstep(22-y,0,10)]:
          [knee,paw,T.MathUtils.smoothstep(12-y,0,10)]
        tube([[x,25,z,0],[x,22,z,front?3.7:4.85,3.2],[x,18,z,front?3.1:4.2,3.1],
          [k,12,z,front?2.1:2.8,2.1],[x-(front?0:2),7,z,1.55],[x,4,z,1.5],
          [x,1.5,z,1.65],[x,1,z,0]],i=>i>4?cream:fur,bind,10)
        oval(x+1.1,1.65,z,2.8,1.65,1.93,cream,paw)
      }
    }
    if(dog){
      oval(26.9,28.5,0,3.45,.38,3.6,dark,head,-.1)
      oval(26.3,27.95,0,3.54,.97,3.15,cream,head,-.1)
    }
    tube(dog?[[-14,24,0,3],[-20,27,0,3.4],[-23,32,0,3.8],[-22,36,0,3.8],
      [-18,38,0,3.4],[-13,37,0,2.9],[-11,34,0,2],[-12,32,0,0]]:
      [[-15,24,0,2],[-21,26,0,2.2],[-25,30,0,2.12],[-27,35,0,2],[-28,40,0,1.98],
      [-29,44,0,1.88],[-31.5,47,0,1.76],[-35,47,0,1.65],[-37,45,0,1.44],[-37,44,0,0]],
      i=>dog?(i>4?cream:fur):i%2?shade:fur,tail,10)
  }else{
    head=joint(7,17)
    tail=joint(-9,19)
    const rust=hen?0xae5526:0x936644,chest=hen?0xd3853a:0xd4b993
    oval(0,16,0,14,10,9,chest,body,-1.9,16)
    tube([[4,15,0,7],[8,20,0,6],[10,24,0,4.3],[11,27,0,3.6]],rust,head,12)
    const size=hen?4.5:6.6
    oval(12,27,0,size,size,size,hen?0xd37d38:0x71432d,head,0,14)
    if(hen){
      for(let i=0;i<4;i++)oval(9+i*1.8,31,0,1.46,2.3+.85*Math.sin(i),.93,0xbd281a,head)
      oval(14,23.5,0,1.8,2.35,1.1,0xad241c,head)
    }else oval(15.7,23.7,0,3,3,4,dark,head)
    rings([[13,26.5,2.3,2.5],[17,26.5,1.86,2.2],[21,25.8,0,0]],hen?0xe5a439:dark,head)
    for(const s of [-1,1]){
      if(small){
        oval(13,25.8,s*4.84,4.55,3.26,2.06,cream,head,.29)
        oval(11.7,25.8,s*6.57,1.59,1.49,.58,dark,head)
      }
      oval(14.1,28,s*(size-.6),1.12,1.11,.75,black,head)
      oval(14.5,28.42,s*(size+.04),.29,.29,.21,cream,head)
      const wing=joint(1,20,s*6)
      wings.push({wing,s})
      oval(-2,17,s*7.29,10.5,5.7,2.85,rust,wing,-1.8)
      for(let i=0;i<6;i++){
        oval(-8+i*1.6,19-i*.95,s*9.2,8.8-i*.75,1.38,.81,
          i%2?dark:hen?0x78401f:0xb28253,wing,-.35-i*.2)
      }
      const paw=joint(0,2,s*3.2)
      legs.push({paw,s})
      const leg=hen?0xcd8834:0x9d6648
      tube([[0,13,s*3.2,1.5],[-2,6,s*3.2,.85],[0,.7,s*3.2,.7]],leg,
        (_,y)=>[body,paw,T.MathUtils.smoothstep(13-y,0,12)])
      for(let i=-1;i<=1;i++)tube([[0,.8,s*3.2,.65],[4,.45,s*3.2+i*1.45,.36],[5,.3,s*3.2+i*2,0]],leg,paw,5)
    }
    for(let i=-2;i<=2;i++)oval(-14,hen?23:19,i*1.54,hen?7.8:11,2.9,1.5,
      i%2?0x42352b:hen?0x283932:0x61412d,tail,hen?-7:-2)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return {geometry,joints,body,head,tail,legs,wings}
}
