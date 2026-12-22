import {BoxGeometry,BufferAttribute,Color,Mesh} from 'three'

// Keep the landing gaps and bridge mouths clear on both sides. The baked
// bridge atlas has a strip without mortar joints above v=.875.
export function bianRail(root,stone,bridges,side){
  const paved=x=>x>=-130&&x<=130&&!bridges.some(b=>Math.abs(x-b.x)<b.width/2+1)
  const rail=x=>paved(x)&&Math.abs(x+45)>=9&&Math.abs(x-30)>=8
  const z=side*14.2
  let id=0
  function cut(x,y,depth,w,h,d,tone,top=0){
    const g=new BoxGeometry(w,h,d),{position:p,uv,normal}=g.attributes
    const color=new BufferAttribute(new Float32Array(3*p.count),3)
    const seed=Math.sin(31*x+id++*79+side*17)
    const base=new Color(0xaaa493).multiplyScalar(tone*(1+.096*seed))
    for(let i=0;i<p.count;i++){
      const end=Math.abs(normal.getX(i))>.5,flat=Math.abs(normal.getY(i))>.5
      const u=uv.getX(i)-.5,v=uv.getY(i)-.5
      const across=(end?d:w)*u,along=(flat?d:h)*v
      const tall=!flat&&h>w
      uv.setXY(i,.5+seed*.19+(tall?along:across)*.26,
        .9375+(tall?across:along)*.18)
      const foot=p.getY(i)<0
      if(top&&!foot)p.setXYZ(i,p.getX(i)*(1-2*top/w),p.getY(i),p.getZ(i)*(1-2*top/d))
      const shade=foot?(h>.4?.52:.77):1
      color.setXYZ(i,base.r*shade,base.g*shade,base.b*shade)
    }
    if(top)g.computeVertexNormals()
    g.setAttribute('color',color)
    const o=new Mesh(g,stone)
    o.position.set(x,y,depth)
    root.add(o)
  }
  function post(x){
    cut(x,.185,z,.29,.14,.287,.72,.028)
    cut(x,.548,z,.209,.59,.204,.92,.009)
    cut(x,.86,z,.237,.05,.237,.72)
    cut(x,.921,z,.285,.078,.285,1,.039)
    cut(x,.975,z,.193,.034,.193,.93,.026)
  }
  for(let x=-130;x<=130;x+=2){
    if(!paved(x))continue
    cut(x,.045,side*14.27,1.978,.14,.62,.75,.012)
    if(!rail(x))continue
    post(x-1)
    if(!rail(x+2))post(x+1)
    cut(x,.301,z,1.829,.157,.128,.78,.009)
    cut(x,.736,z,1.836,.131,.157,1,.012)
    cut(x,.514,z,.111,.291,.102,.84)
  }
}
