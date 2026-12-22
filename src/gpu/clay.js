import {diffuseColor,vec3,float} from 'three/tsl'

// Linear reflectances. Keep the figure readable against a sunlit road,
// without bringing the original garment dyes or painted trim back in.
export function clayValue(name){
  if(name.startsWith('tripo_mat_'))return .15
  if(/冠层|藤叶|秋草|近枝/.test(name))return .24
  if(/市民·|筒瓦|覆瓦/.test(name))return .30
  if(/磨砖|错缝|郊原与坊巷/.test(name))return .34
  return .43
}

// Install on this renderer only. The material library sees both the initial
// scene and the rigid-draw clones and residents created after streaming.
// Three applies vertex, instance and batch tints after colorNode. Replace
// only RGB at the end of that stage, preserving cutout and opacity coverage.
export function installClay(library){
  const from=library.fromMaterial.bind(library)
  const prepared=new WeakSet()
  library.fromMaterial=source=>{
    const m=from(source)
    if(!(m?.isMeshStandardNodeMaterial||m?.isMeshLambertNodeMaterial)||prepared.has(m))return m
    prepared.add(m)
    if(!m.alphaTest&&!m.transparent)m.map=null
    m.normalMap=m.roughnessMap=m.metalnessMap=m.aoMap=m.bumpMap=null
    m.emissiveNode=vec3(0)
    m.roughnessNode=float(.95)
    m.metalnessNode=float(0)
    const setup=m.setupDiffuseColor
    const value=clayValue(m.name)
    m.setupDiffuseColor=function(builder){
      setup.call(this,builder)
      diffuseColor.rgb.assign(vec3(value))
    }
    return m
  }
}
