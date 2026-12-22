import {bakeWind} from '../windCloth.js'
import * as THREE from 'three'
import { ceramic, silkAtlas, weathered } from './finishes.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function random(seed = 0) {
  let state = (seed | 0) + 839
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// Positions use metres. Rows advance in V, with U across each row.
export function surface(columns, rows, point) {
  const position = [], uv = [], index = []
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const u = i / columns, v = j / rows
      position.push(...point(u, v, j))
      uv.push(u, v)
      if (i < columns && j < rows) {
        const a = j * (columns + 1) + i, b = a + columns + 1
        index.push(a, a + 1, b, a + 1, b + 1, b)
      }
    }
  }
  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geom.setIndex(index)
  geom.computeVertexNormals()
  return geom
}

// Elliptical section loft. Each ring specifies Y, X radius, Z radius, Z offset, pleat depth.
export function loft(rings, sides = 12) {
  const geom = surface(sides, rings.length - 1, (u, v, j) => {
    const [y, rx, rz = rx, z = 0, fold = 0] = rings[j]
    const a = 2 * Math.PI * u, f = 1 + fold * Math.cos(a * 6)
    return [Math.sin(a) * rx * f, y, z + Math.cos(a) * rz * f]
  })
  const n = geom.attributes.normal, normal = new THREE.Vector3(), end = new THREE.Vector3()
  for (let i = 0; i < n.count; i += sides + 1) {
    normal.fromBufferAttribute(n, i).add(end.fromBufferAttribute(n, i + sides)).normalize()
    for (const k of [i, i + sides]) n.setXYZ(k, normal.x, normal.y, normal.z)
  }
  return geom
}

// Bake vertex tints and local transforms. Keep indexed UVs so these meshes can
// also pass through the city's static batcher.
export function combine(root,palette=null) {
  root.updateMatrixWorld(true)
  const pieces = new Map(), result = new THREE.Group()
  root.traverse(node => {
    if (!node.isMesh) return
    const shared=palette?.get(node.material),material=shared??node.material
    if (!pieces.has(material)) pieces.set(material, [])
    const g=bakeWind(node.geometry.clone().applyMatrix4(node.matrixWorld),node.matrixWorld)
    if(shared){
      // Source geometry can be shared with an unpainted part. Only colour
      // the transformed copy, using the original linear material albedo.
      const rgb=new Float32Array(g.attributes.position.count*3)
      for(let i=0;i<rgb.length;i+=3)node.material.color.toArray(rgb,i)
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3))
    }
    pieces.get(material).push(g)
  })
  for (const [material, list] of pieces) {
    if(list.some(g=>g.attributes.windBind))for(const g of list){
      if(!g.attributes.windBind)g.setAttribute('windBind',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*4),4))
    }
    const mesh = new THREE.Mesh(mergeGeometries(list), material)
    mesh.castShadow = mesh.receiveShadow = true
    result.add(mesh)
  }
  return result
}

function canvas(width, height, paint) {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  paint(c.getContext('2d',{willReadFrequently:true}), width, height, random(325))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function fabric(ctx, w, h, rnd) {
  ctx.fillStyle = '#e5e2d9'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 7000; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(63,38,14,.045)' : 'rgba(255,255,251,.15)'
    const weft = i % 3 === 0
    ctx.fillRect(w * rnd(), h * rnd(), weft ? rnd() * 24 : 1, weft ? 1 : rnd() * 24)
  }
  const shade = ctx.createLinearGradient(0, 0, 0, h)
  shade.addColorStop(0, '#3c1b0b50')
  shade.addColorStop(0.18, '#3c1b0b00')
  shade.addColorStop(0.84, '#3c1b0b00')
  shade.addColorStop(1, '#3c1b0b66')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, w, h)
}

export function workshop() {
  const paints = new Map()
  const mat = params => new THREE.MeshLambertMaterial({ vertexColors: true, ...params })
  const plain = mat({})
  const fabricMap = canvas(768, 384, (ctx, w, h, rnd) => {
    fabric(ctx, w, h, rnd)
    for (const x of [10, w / 3, 2 * w / 3, w - 10]) {
      ctx.fillStyle = '#fff9dd33'
      ctx.fillRect(x, 0, 2, h)
      ctx.fillStyle = '#3a1a1460'
      ctx.fillRect(x + 2, 0, 1.5, h)
    }
    for (const y of [8, h - 12]) {
      ctx.fillStyle = '#ffebc399'
      ctx.fillRect(0, y, w, 2)
      ctx.fillRect(0, y + 4, w, 1)
    }
    weathered(ctx,w,h,rnd)
    for (let y=1;y<h;y+=3) {
      ctx.fillStyle='#3a271716'
      ctx.fillRect(0,y,w,1)
    }
    for(let x=0;x<w;x+=3){
      ctx.fillStyle='#fff8ce20'
      ctx.fillRect(x,0,1,h)
    }
  })
  const cloth = new THREE.MeshStandardMaterial({ vertexColors:true, map:fabricMap,
    bumpMap:fabricMap, bumpScale:0.017, side:THREE.DoubleSide, roughness:0.96 })
  const grain = canvas(256, 512, (c, w, h, rnd) => {
    c.fillStyle = '#e2d3c2'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1980; i++) {
      const x = rnd() * w, y = rnd() * h
      c.strokeStyle = i % 3 ? '#39160032' : '#ffefd94b'
      c.lineWidth = 0.4 + rnd() * 1.6
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + 1.3 * Math.cos(x * 0.17), y + 33, x + 0.4, y + rnd() * 100)
      c.stroke()
    }
    for(let i=0;i<8;i++){
      const x=rnd()*w, y=rnd()*h
      for(let k=0;k<9;k++){
        c.beginPath()
        c.ellipse(x,y,1.8+1.19*k,4+4*k,0,0,Math.PI*2)
        c.strokeStyle=k<4?'#3e200f4a':'#43271628'
        c.stroke()
      }
    }
    const shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#1e120960')
    shade.addColorStop(0.19,'#45251306')
    shade.addColorStop(0.72,'#43251500')
    shade.addColorStop(1,'#2b170b92')
    c.fillStyle=shade
    c.fillRect(0,0,w,h)
  })
  const wood = new THREE.MeshStandardMaterial({vertexColors:true,map:grain,roughness:0.825,
    bumpMap:grain,bumpScale:0.007})
  const silk = canvas(1024,768,silkAtlas)
  const paper = mat({ map:silk, emissiveMap:silk, emissive:0xffba73 })
  paper.userData.glow = 1.32
  const glaze = ceramic(canvas)
  function lettering(text) {
    if (paints.has(text)) return paints.get(text)
    const surface = mat({ map: canvas(192, 432, (c, w, h, rnd) => {
      fabric(c, w, h, rnd)
      weathered(c,w,h,rnd)
      c.fillStyle = '#e9ba711f'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#87371c'
      c.lineWidth = 6
      c.strokeRect(7, 7, w - 14, h - 14)
      c.lineWidth = 2
      c.strokeRect(15, 15, w - 30, h - 30)
      const chars = Array.from(text).slice(0, 4)
      const step = Math.min(154, 330 / chars.length)
      c.font = '700 ' + step + 'px Kai, "Song", "Kaiti SC", KaiTi, serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#322018'
      chars.forEach((s, i) => c.fillText(s, w * 0.5, h * 0.465 + step * (i - (chars.length - 1) / 2), w * 0.77))
      c.fillStyle = '#9b3522'
      c.fillRect(w - 58, h - 59, 34, 34)
      c.fillStyle = '#f2d2a5'
      c.font = '700 26px Kai, Song, serif'
      c.fillText('記', w - 41, h - 42)
    }), side: THREE.DoubleSide })
    paints.set(text, surface)
    return surface
  }

  const tints = new WeakMap()
  const cube = new THREE.BoxGeometry(), ball = new THREE.SphereGeometry(1, 9, 6)
  const bead = new THREE.SphereGeometry(1, 6, 4)
  // Align wood fibres to the long axis of a board.
  const board = cube.clone()
  const boardUV = board.attributes.uv
  for (let i=0;i<boardUV.count;i++) boardUV.setXY(i,boardUV.getY(i),1-boardUV.getX(i))
  const pole = new THREE.CylinderGeometry(1, 1, 1, 8)
  const cord = new THREE.CylinderGeometry(1, 1, 1, 5)
  const up = new THREE.Vector3(0, 1, 0)
  function put(g, shape, color, x = 0, y = 0, z = 0, coating = plain) {
    if (!tints.has(shape)) tints.set(shape, new Map())
    const variants = tints.get(shape)
    if (!variants.has(color)) {
      const geom = shape.clone(), count = geom.attributes.position.count
      const vals = new Float32Array(count * 3), paint = new THREE.Color(color)
      for (let i = 0; i < count; i++) paint.toArray(vals, 3 * i)
      geom.setAttribute('color', new THREE.BufferAttribute(vals, 3))
      variants.set(color, geom)
    }
    const mesh = new THREE.Mesh(variants.get(color), coating)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
    return mesh
  }
  function box(g, c, x, y, z, w, h, d, m) {
    const obj = put(g, m===wood && w>h ? board : cube, c, x, y, z, m)
    obj.scale.set(w, h, d)
    return obj
  }
  function oval(g, c, x, y, z, w, h, d, m) {
    const obj = put(g, Math.max(w,h,d) < 0.079 ? bead : ball, c, x, y, z, m)
    obj.scale.set(w, h, d)
    return obj
  }
  function rod(g, c, from, to, radius, m) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
    const obj = put(g, radius < 0.04 ? cord : pole, c, 0, 0, 0, m)
    obj.position.lerpVectors(a, b, 0.5)
    obj.scale.set(radius, a.distanceTo(b), radius)
    obj.quaternion.setFromUnitVectors(up, b.sub(a).normalize())
    return obj
  }
  return { plain, wood, cloth, paper, glaze, lettering, box, oval, rod, put }
}
