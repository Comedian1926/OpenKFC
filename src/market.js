import {bindCloth} from './windCloth.js'
import * as THREE from 'three'
import { band } from './market/finishes.js'
import { ceramics } from './market/wares.js'
import { combine, loft, random, surface, workshop } from './market/craft.js'

const { sin, cos, PI } = Math
const oak = 0x90613b, beam = 0x61402a, rope = 0xc39a63, dark = 0x41291f
const brass = 0xc49450, red = 0xb43620, soot = 0x3b302b
const goods = [
  ['鮮果', 0xc49c60, 0x94604a],
  ['茶湯', 0x587375, 0x383e47],
  ['瓷器', 0xc4ac87, 0x5d7773],
  ['花燈', 0x9d483a, 0x763a31],
  ['錦絹', 0x6b5967, 0x985246],
]
const silk = [0x96554c, 0xa67555, 0xbc9354, 0x626f71, 0x708775, 0x524c61, 0xc4b698]

export function createMarket() {
  const workshopMaterials = workshop()
  const { put, box, oval, rod, wood, cloth, paper, lettering } = workshopMaterials
  const { wine, teaSet, display, stock } = ceramics(workshopMaterials)
  const prototypes = new Map()
  function cached(key, manufacture) {
    if (!prototypes.has(key)) prototypes.set(key, combine(manufacture()))
    return prototypes.get(key).clone()
  }
  function place(root, obj, x, y, z, scale = 1) {
    obj.position.set(x, y, z)
    obj.scale.multiplyScalar(scale)
    root.add(obj)
    return obj
  }

  // Silk shades share one atlas across three rib profiles and brass end caps.
  function lantern(variant = 0) {
    const lamp=cached('lantern'+variant, () => {
      const g = new THREE.Group()
      rod(g, dark, [0,0,0], [0,-.128,0], .009)
      const radii = [
        [.127,.179,.211,.231,.239,.24,.235,.218,.189,.124],
        [.128,.161,.18,.183,.183,.183,.183,.18,.161,.128],
        [.121,.146,.19,.222,.232,.232,.222,.19,.146,.121],
      ][variant]
      const rings=radii.map((r,i)=>[-.59+i*(.47/9),r])
      const mesh=band(loft(rings,16),variant,3)
      put(g,mesh,0xecaf74,0,0,0,paper)
      for(const y of [-.613,-.097]){
        put(g,loft([[-.028,.111],[-.022,.133],[.016,.133],[.03,.122]],12),dark,0,y,0)
        put(g,loft([[-.008,.135],[.003,.135]],12),brass,0,y,0)
        rod(g,beam,[0,y-.015,0],[0,y+.015,0],.119)
      }
      rod(g,brass,[0,-.628,0],[0,-.711,0],.011)
      oval(g,0xcf6f34,0,-.692,0,.029,.038,.029)
      put(g,loft([[-.881,.041],[-.796,.028],[-.725,.024],[-.711,.013]],8),red)
      put(g,loft([[-.751,.027],[-.742,.027]],8),brass)
      for(let s=0;s<6;s++){
        const x=sin(s*PI/3),z=cos(s*PI/3)
        rod(g,s%2?0x92261c:0xdb502e,[x*.021,-.744,z*.021],[x*.044,-.895+.021*sin(s),z*.044],.004)
      }
      return g
    })
    for(const o of lamp.children){
      if(o.geometry.attributes.windBind)continue
      const p=o.geometry.attributes.position
      const a=bindCloth(o.geometry,(_u,_v,y)=>-y,-1).attributes.windBind
      for(let i=0;i<p.count;i++)a.setZ(i,p.getX(i)).setW(i,p.getZ(i))
    }
    return lamp
  }

  const loose=(surface,length)=>bindCloth(surface,(_u,v)=>1-v,length)
  function pennant(root, text, x, y, z, width, drop) {
    const outline = (u, v) => {
      const s = sin(4 * PI * u + 2 * v)
      return [(u - 0.5) * width + 0.06 * (1 - v) ** 2, -drop * (1 - v) + 0.016 * s * (1 - v),
        (0.034 * s + 0.12 * sin(4 * v + 1)) * (1 - v)]
    }
    put(root, loose(surface(10, 8, outline),drop), 0xffffff, x, y, z, lettering(text))
    rod(root, oak, [x - width * 0.62, y, z], [x + width * 0.62, y, z], 0.024)
    for (const s of [-1, 1]) {
      const x0 = x + s * 0.43 * width
      rod(root, rope, [x0, y + 0.04, z], [x0, y - 0.064, z], 0.017)
      const [bx, by, bz] = outline(s === 1 ? 1 : 0, 0)
      const tassel=rod(root, 0xa13a24, [x + bx, y + by, z + bz], [x + bx, y + by - 0.126, z + bz], 0.019)
      // The pole is a shared unit cylinder. Bind a private copy before scaling.
      tassel.geometry=bindCloth(tassel.geometry.clone(),(_u,_v,y)=>(-by+.126*(.5+y))/drop,drop/.126)
    }
  }

  // A shop may retain its printed, wind-bound pennant after its timber
  // counter and the arm carrying the pennant have moved into a GLB.
  function tradeFlag(type,width,drop) {
    return cached('pennant:'+type+':'+width+':'+drop, () => {
      const g=new THREE.Group()
      pennant(g,goods[type][0],0,0,0,width,drop)
      return g
    })
  }
  function stand(text = '酒') {
    return cached('flag:' + text, () => {
      const g = new THREE.Group()
      box(g, 0x786c5f, -0.21, 0.08, 0, 0.42, 0.16, 0.47)
      box(g, 0x918473, -0.21, 0.21, 0, 0.32, 0.12, 0.34)
      rod(g, oak, [-0.29, 0.2, 0], [-0.33, 3.13, 0], 0.046, wood)
      for (let i = 0; i < 5; i++) {
        const y = 0.48 + i * 0.533
        const x = -0.29 - (y - 0.2) * 0.01365
        rod(g, rope, [x, y, 0], [x, y + 0.022, 0], 0.051)
      }
      rod(g, beam, [-0.437, 2.8, 0], [0.53, 2.8, 0], 0.039)
      rod(g, rope, [-0.33, 3.08, 0], [0.45, 2.81, 0], 0.009)
      oval(g, brass, -0.33, 3.15, 0, 0.065, 0.077, 0.065)
      for (const x of [0.386, -0.16]) rod(g, rope, [x, 2.8, 0], [x, 2.659, 0], 0.011)
      pennant(g, text, 0.113, 2.663, 0, 0.582, 1.316)
      return g
    })
  }

  function crate(g, x, y, z, w, h, d) {
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        box(g, oak, x + (w / 2 - 0.05) * s, y + h / 2, z + (d / 2 - 0.05) * t,
          0.055, h, 0.055, wood)
      }
      for (let j = 0; j < 3; j++) {
        const yy = y + (j + 0.5) * h / 3
        box(g, j === 1 ? 0xb57f4d : 0xa77246, x, yy, z + (d / 2 - 0.014) * s,
          w, h * 0.286, 0.027, wood)
        box(g, 0x936039, x + (w / 2 - 0.014) * s, yy, z, 0.027, h * 0.286, d - 0.054, wood)
      }
      for(const t of [-1,1]){
        const a=x+t*(w*.5-.066), b=z+s*(d*.5+.012)
        box(g,beam,a,y+h*.5,b,.048,h,.027,wood)
        for(const yy of [.14,.83]) box(g,soot,a,y+yy*h,b+s*.014,.019,.018,.009)
      }
    }
    box(g, oak, x, y + 0.02, z, w - 0.05, 0.04, d - 0.05, wood)
  }

  function cart(seed = 0) {
    return cached('cart' + (seed & 1), () => {
      const g = new THREE.Group()
      rod(g, soot, [-0.75, 0.444, 0], [0.75, 0.444, 0], 0.066)
      for (const s of [-1, 1]) {
        const x = 0.63 * s
        const wheel = place(g, new THREE.Group(), x, 0.444, 0)
        wheel.rotation.z = PI / 2
        put(wheel, loft([[-0.04, 0.393], [-0.04, 0.435], [0.04, 0.435], [0.04, 0.393], [-0.04, 0.393]], 18), oak)
        put(wheel, loft([[-0.036, 0.444], [0.036, 0.444]], 18), soot)
        rod(wheel, 0xa0794c, [0, -0.102, 0], [0, 0.102, 0], 0.09)
        for (let i = 0; i < 10; i++) {
          const a = i * PI / 5
          rod(wheel, beam, [0, 0, 0], [cos(a) * 0.414, 0, sin(a) * 0.414], 0.02)
        }
        box(g, beam, 0.39 * s, 0.533, 0.04, 0.112, 0.093, 1.68, wood)
        rod(g, oak, [s * 0.39, 0.53, 0.126], [s * 0.399, 0.563, 0.757], 0.052, wood)
        rod(g, oak, [s * 0.399, 0.563, 0.73], [s * 0.423, 0.785, 1.51], 0.052, wood)
        rod(g, rope, [s * 0.416, 0.711, 1.25], [s * 0.422, 0.774, 1.471], 0.057)
        rod(g, beam, [s * 0.289, 0.54, -0.52], [s * 0.326, 0.02, -0.658], 0.044, wood)
      }
      for (let i = 0; i < 6; i++) {
        box(g, i % 2 === 0 ? oak : 0xa27954, 0, 0.609, i * 0.248 - 0.62, 1.09, 0.061, 0.238, wood)
      }
      crate(g, 0, 0.631, -0.36, 0.879, 0.43, 0.66)
      if (seed & 1) {
        crate(g, -0.082, 1.061, -0.38, 0.59, 0.39, 0.55)
        wine(g, 0.19, 0.64, 0.413, 1.16, '酒')
        wine(g, -0.265, 0.64, 0.254, 0.79, '酒')
      } else {
        for (const s of [-1, 1]) oval(g, 0xc8ae80, 0.238 * s, 0.812, 0.301, 0.234, 0.201, 0.315, cloth)
        oval(g, 0xb79a71, 0.041, 1.075, 0.294, 0.321, 0.191, 0.244, cloth)
      }
      for (const child of g.children) child.position.z -= 0.357
      return g
    })
  }

  function awning(g, type, rng) {
    const [, dye, edging] = goods[type]
    const backY = 2.76 + rng() * 0.21, frontY = 2.38 + rng() * 0.12
    const base = (u, v) => {
      const fall = sin(v * PI)
      const folds = sin(10 * PI * u + v) * 0.017 + sin(22 * PI * u) * 0.021
      return [
        3.366 * (u - 0.5) * (1 - 0.021 * fall),
        frontY + (backY - frontY) * v - fall * (0.175 - folds) + folds * 0.45 + 0.066,
        1.063 - v * 2.134 + sin(u * 12) * 0.021,
      ]
    }
    put(g, bindCloth(surface(36, 7, base),(u,v)=>sin(PI*v)*sin(PI*u),.19), dye, 0, 0, 0, cloth)
    // Ragged, scalloped valance hangs from the leading edge.
    put(g, loose(surface(36, 3, (u, v) => {
      const [x, y, z] = base(u, 0)
      return [x, y - (1 - v) * (0.143 + Math.abs(sin(6 * PI * u)) * 0.09),
        z + 0.027 * sin(u * 52) * (1 - v)]
    }),.23), edging, 0, 0, 0, cloth)
    const backZ = -0.944, frontZ = 0.945
    for (const [z, height] of [[backZ, backY], [frontZ, frontY]]) {
      const railY = height - (z === backZ ? 0.083 : 0.031)
      rod(g, beam, [-1.694, railY, z], [1.694, railY, z], 0.05, wood)
      for (const x of [-1.482, 1.482]) {
        rod(g, oak, [x, 0, z], [x, height + 0.097, z], 0.053, wood)
        rod(g, beam, [x, 0, z], [x, 0.148, z], 0.074, wood)
        rod(g, oak, [x, height - 0.528, z], [x * 0.678, height - 0.038, z], 0.034, wood)
        for (let j = 0; j < 4; j++) {
          const y = railY - 0.074 + j * 0.03
          rod(g, j % 2 ? rope : 0xa17e51, [x, y, z], [x, y + 0.028, z], 0.071)
        }
        rod(g, rope, [x, height + 0.029, z], [x * 0.969, height - 0.106, z + 0.069], 0.02)
      }
    }
    const sideRailY = z => backY + (frontY - backY) * (z - backZ) / (frontZ - backZ) - 0.195
    for (const s of [-1, 1]) {
      const x = 1.482 * s
      rod(g, oak, [x, sideRailY(backZ), backZ], [x, sideRailY(frontZ), frontZ], 0.04, wood)
      if (type === 3) rod(g, rope, [x, sideRailY(-0.504), -0.504], [x, 2.43, -0.504], 0.013)
      rod(g, oak, [x, 1.996, frontZ], [x, sideRailY(0.381), 0.381], 0.026, wood)
    }
    // Rear stock cloth doubles as a shaded backdrop to the merchant.
    if (type !== 0) put(g, loose(surface(20, 5, (u, v) => [
      (u - 0.5) * 2.868,
      0.32 + v * (backY - 0.411),
      backZ + sin(14 * PI * u) * 0.034 + 0.094 * (1 - v),
    ]),.65), type === 2 ? 0x445e67 : edging, 0, 0, 0, cloth)
    return frontY
  }

  const fruit = new THREE.SphereGeometry(1, 8, 5)
  function produce(g, rng, x, y, z, color) {
    put(g, loft([[0, 0.23], [0.045, 0.262], [0.145, 0.309], [0.156, 0.305],
      [0.157, 0.288], [0.102, 0.26], [0.09, 0]]), 0xbe8c49, x, y, z)
    put(g, loft([[0.104, 0.294], [0.125, 0.304]]), 0x684426, x, y, z)
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, r = 0.223 * Math.sqrt(i / 13), size = 0.067 + rng() * 0.018
      const tint = new THREE.Color(color).multiplyScalar(.72+rng()*.58).getHex()
      const item = put(g, fruit, tint, x + r * sin(a), y + 0.263 - 0.11 * r / 0.223 + 0.025 * rng(), z + r * cos(a))
      item.scale.set(size, size * (0.9 + rng() * 0.3), size)
      if(i%2===0){
        const p=item.position
        oval(g,0x59643d,p.x+.021,p.y+item.scale.y,p.z,.042,.007,.014).rotation.y=a
      }
    }
  }

  function goodsDisplay(g, type, rng, top, frontY) {
    if (type === 0) {
      const fruitColors = [0xb14a28, 0xd99739, 0xb0ad57, 0x7b8e4a]
      fruitColors.forEach((c, i) => produce(g, rng, -1.012 + i * 0.667, top, 0.521, c))
      crate(g, -1.064, 0, -0.277, 0.568, 0.61, 0.574)
      produce(g, rng, -1.065, 0.612, -0.277, 0x839148)
    } else if (type === 1) {
      teaSet(g, top)
    } else if (type === 2) {
      display(g, top, rng)
    } else if (type === 3) {
      for (const x of [-1.238, 0.823]) {
        box(g, oak, x, top + 0.539, 0.544, 0.052, 1.078, 0.053, wood)
        box(g, dark, x, top + 0.039, 0.544, 0.142, 0.078, 0.22, wood)
      }
      box(g, oak, -0.204, top + 1.045, 0.544, 2.266, 0.051, 0.058, wood)
      for (let i = 0; i < 5; i++) {
        const scale = i % 2 === 0 ? 0.69 : 0.886
        const x = 0.583 - i * 0.398
        rod(g, dark, [x, top + 1.023, 0.544], [x, top + 0.964, 0.544], 0.009)
        place(g, lantern((i+1)%3), x, top + 0.964, 0.544, scale)
      }
      for (let i = 0; i < 6; i++) {
        const x = -1.19 + i * 0.467
        const y = 2.346 - (i % 2) * 0.19
        place(g, lantern(i%3), x, y, -0.504, 0.698)
        rod(g, rope, [x, 2.43, -0.524], [x, y, -0.504], 0.006)
      }
      rod(g, oak, [-1.493, 2.43, -0.504], [1.493, 2.43, -0.504], 0.026)
    } else {
      for (let i = 0; i < 8; i++) {
        const x = -1.028 + (i % 4) * 0.362, y = top + 0.096 + (i > 3 ? 0.19 : 0)
        rod(g, silk[(i + 3) % silk.length], [x, y, 0.218], [x, y, 0.824], 0.103, cloth)
        rod(g, oak, [x, y, 0.817], [x, y, 0.876], 0.029)
      }
      for (let i = 0; i < 4; i++) {
        const x = i % 2 ? 1.035 : 0.648, z = i % 2 ? 0.47 : 0.582
        box(g, silk[i], x, top + 0.094 + (i > 1 ? 0.17 : 0), z, 0.383, 0.166, 0.529, cloth)
      }
      for (let i = 0; i < 5; i++) {
        put(g, loose(surface(6, 5, (u, v) => [(u - 0.5) * 0.5, v * (1.536 + sin(i) * 0.221),
          0.018 * sin(16 * u + v) + 0.102 * (1 - v)]),.83), silk[i], -1.09 + i * 0.538, 0.81, -0.776, cloth)
      }
    }
    if (type !== 3 && type !== 4) {
      const y = 1.141
      for (const x of [-1.286, 1.286]) box(g, beam, x, y / 2, -0.703, 0.067, y, 0.139, wood)
      box(g, oak, 0, y - 0.039, -0.679, 2.715, 0.078, 0.341, wood)
      stock(g,type,y,rng)
    }
    const signX = 1.131
    rod(g, rope, [signX, frontY, 0.965], [signX, frontY - 0.21, 0.965], 0.013)
    pennant(g, goods[type][0], signX, frontY - 0.19, 0.995, 0.41, 0.883)
    place(g, lantern(type%3), -0.957, frontY, 0.958, 0.851)
    if (type === 3) place(g, lantern(1), -0.484, frontY, 0.958, 0.638)
  }

  function stall(type = 0, seed = 0) {
    type = Math.abs(type | 0) % goods.length
    return cached('stall:' + type + ':' + (seed % 4), () => {
      const rng = random((seed % 4) * 85 + 27 * type)
      const g = new THREE.Group()
      const frontY = awning(g, type, rng)
      const top = 0.867
      for (const x of [-1.208, 1.208]) {
        for (const z of [0.229, 0.843]) {
          box(g, beam, x, 0.402, z, 0.092, 0.804, 0.091, wood)
        }
      }
      for (let i = 0; i < 4; i++) box(g, i % 2 ? oak : 0xa16e43, 0, top - 0.039, 0.234 + 0.199 * i, 2.745, 0.078, 0.193, wood)
      for (let i = 0; i < 12; i++) {
        box(g, i % 3 === 0 ? beam : 0x775039, -1.155 + i * 0.21, 0.495, 0.899, 0.204, 0.605, 0.04, wood)
      }
      box(g, beam, 0, 0.223, 0.925, 2.589, 0.087, 0.052, wood)
      const drape = surface(16, 4, (u, v) => [2.67 * (u - 0.5), top - (1 - v) * (0.291 + 0.043 * sin(14 * u)),
        0.941 + (1 - v) * (0.014 + 0.022 * cos(23 * u))])
      put(g, loose(drape,.22), goods[type][2], 0, 0, 0, cloth)
      goodsDisplay(g, type, rng, top, frontY)
      return g
    })
  }
  return { stall, cart, lantern, stand, tradeFlag, lampTrim:workshopMaterials.plain }
}
