import {SurfaceLoader} from './loading/surfaceLoader.js'
import {streetGust} from './breeze.js'
import * as THREE from 'three'

const TAU = 2 * Math.PI
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const up = V(0, 1, 0)
const outward = (angle, y = 0) => V(Math.cos(angle), y, Math.sin(angle))
function random(seed) {
  let s = seed >>> 0
  return (a = 0, b = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return a + (b - a) * (s / 4294967296)
  }
}

// Bark albedo and OpenGL normals: Rob Tuytel, Tree Bark 03, Poly Haven (CC0).
// https://polyhaven.com/a/tree_bark_03 — 1K maps resampled to 768px WebP.
// The Cycles atlas pairs two shoots per habit, bottom row first in UV space.
function plantTextures() {
  const loader = new SurfaceLoader()
  const bark = loader.load(new URL('./trees/bark.webp', import.meta.url).href)
  const relief = loader.load(new URL('./trees/bark-normal.webp', import.meta.url).href)
  const leaves = loader.load(new URL('./trees/canopy.webp', import.meta.url).href)
  for (const map of [bark, leaves]) {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 2
  }
  return { bark, relief, leaves }
}

function buffer() {
  const p = [], n = [], uv = [], colors = [], indices = []
  return {
    get count() { return indices.length },
    get last() { return p.length / 3 - 1 },
    add(a, normal, u, v, tint, value) {
      p.push(a.x, a.y, a.z)
      n.push(normal.x, normal.y, normal.z)
      uv.push(u, v)
      colors.push(tint.r * value, tint.g * value, tint.b * value)
      return p.length / 3 - 1
    },
    triangle(a, b, c) { indices.push(a,b,c) },
    strip(a, b, c, d) { indices.push(a, b, c, b, d, c) },
    mesh(material) {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3))
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      g.setIndex(indices)
      const mesh = new THREE.Mesh(g, material)
      mesh.castShadow = true
      mesh.receiveShadow = !material.alphaTest
      if (material.userData.depthMaterial) mesh.customDepthMaterial = material.userData.depthMaterial
      return mesh
    }
  }
}

const species = {
  pear: { height: 3.76, radius: .224, width: 1.94, count: 6, tile: 0, shades: [0x758341,0x83954d,0xab9548,0x657e37] },
  maple: { height: 6.3, radius: .39, width: 3.85, count: 8, tile: 0, shades: [0xb33337,0xa52838,0xde4841,0x842036] },
  scholar: { height: 7.7, radius: 0.51, width: 3.78, count: 8, tile: 0, shades: [0x61804c, 0x789452, 0x89a455, 0x54724a] },
  ginkgo:  { height: 9.5, radius: 0.38, width: 3.18, count: 10, tile: 1, shades: [0xffba34, 0xe17a21, 0xffdd65, 0xd99429, 0xfbbb50] },
  willow:  { height: 7.3, radius: 0.47, width: 3.56, count: 8, tile: 2, shades: [0x618144, 0x90a851, 0x517145, 0x849956] },
  far:     { height: 7.3, radius: 0.41, width: 2.5, count: 6, tile: 0, shades: [0x728753, 0x8e965e, 0xb9ab68] }
}

function treeGeometry(kind, seed, materials, streetSide=0, tier=0, quay=null, branchLod=false, crownLod=false) {
  // All tiers consume the same structural random stream. Simplify only at
  // emission, so a fork never moves when its leaf clusters are regrouped.
  const farWard=tier>=2,horizon=tier===3
  let leafIndex=0,pendantIndex=0
  const r = random(seed)
  const preset = kind==='far' && seed%5===1
    ? {...species.far, height:10.4, width:2.09, tile:1, shades:[0xc38b37,0xe7ad46,0xb79a48]}
    : species[kind]
  const { height, radius, width, count, tile, shades } = preset
  const distant = kind === 'far', weeping = kind === 'willow', gold = kind === 'ginkgo'
  const scarlet=kind==='maple',orchard=kind==='pear'
  const wood = buffer(), leaves = buffer()
  const twigs=branchLod?[]:null
  const outer=crownLod?[]:null
  const bark = new THREE.Color(gold ? 0xf2e4cf : 0xe8e1d8)
  const center = V(0, height * 0.79, 0)

  // Swept, tapering tubes. Parallel transport keeps ridges continuous even
  // on a strongly bent trunk, and the emitted rings share a closed UV seam.
  function branch(path, baseRadius, tipRadius, sides, trunk = false, root = false) {
    let right = V(1, 0, 0), v = r(), first
    if(tier){
      if(root||(horizon&&!trunk)||(!trunk&&(farWard?path.length<6:baseRadius<.03)))return
      if(trunk){
        const step=horizon?12:farWard?4:2
        path=path.filter((_,i)=>i%step===0)
        sides=horizon?3:farWard?5:9
      }else{
        sides=4
        if(farWard)path=[path[0],path[2],path.at(-1)]
        else if(path.length===6)path=[path[0],path[2],path[3],path[5]]
      }
    }
    const begin=wood.count
    const wraps = Math.max(1, Math.round(baseRadius * TAU))
    for (let i = 0; i < path.length; i++) {
      const t = i / (path.length - 1)
      const axis = path[Math.min(i + 1, path.length - 1)].clone()
        .sub(path[Math.max(i - 1, 0)]).normalize()
      if (Math.abs(axis.dot(right)) > 0.98) right = V(0, 0, 1)
      const back = axis.clone().cross(right).normalize()
      right = back.clone().cross(axis).normalize()
      const flare = trunk && !distant ? Math.exp(-Math.max(0,path[i].y)*2.95) : 0
      const radiusHere = THREE.MathUtils.lerp(baseRadius, tipRadius, t) * (1 + .54*flare)
      if (i) v += path[i].distanceTo(path[i - 1]) / (trunk ? 1.21 : 1.54)
      for (let j = 0; j <= sides; j++) {
        const a = TAU * j / sides
        const normal = right.clone().multiplyScalar(Math.cos(a)).addScaledVector(back, Math.sin(a))
        const ridge = Math.sin(a * 5 + t*2.8) + .55*Math.cos(a*3-t*3.1)
        const flute=streetSide && trunk ? Math.sin(11*a+4*t+Math.sin(16*t)) : 0
        const lobe = 1 + (.043+.13*flare) * ridge + .036*flute
        const p = path[i].clone().addScaledVector(normal, radiusHere * lobe)
        if (root && normal.y < 0) {
          // Flatten the underside of each buttress into the ground plane,
          // even where the curved centre line turns away from the trunk.
          const settle = THREE.MathUtils.smoothstep(t,.14,.51)
          p.y = THREE.MathUtils.lerp(p.y,Math.min(-.07,p.y),settle)
        }
        if(streetSide && trunk){
          const slope=.28*Math.cos(11*a+4*t+Math.sin(16*t))+.124*Math.cos(5*a+t*2.8)
          normal.addScaledVector(right,slope*Math.sin(a)).addScaledVector(back,-slope*Math.cos(a))
        }
        normal.addScaledVector(axis,(baseRadius-tipRadius)/Math.max(1,path.length*.51)).normalize()
        const k = wood.add(p, normal, j / sides * wraps, v, bark,
          (.44 + THREE.MathUtils.clamp(p.y * .71,0,.64)) * (1 + .08 * ridge + .147*flute) * (streetSide?.73:1))
        if (i && j) wood.strip(first + j - 1, first + j, k - 1, k)
      }
      // Start of the just-emitted ring, independent of previous branches.
      first = wood.last - sides
    }
    if(twigs&&!trunk&&!root&&baseRadius<.03)twigs.push(begin,wood.count)
  }

  const cultivar=random(seed^0x3c39)
  function spray(origin, dir, length, span, tint, atlas, roll, simple = false, stream=r) {
    if(orchard){length*=.61;span*=.68}
    const hang = atlas === 3
    const column=2*(atlas%2)+(cultivar()<.5?0:1)
    simple ||= tier>0
    const bands=simple?1:2
    const fold=cultivar(.083,.204)*(hang?.72:1)
    const side = dir.clone().cross(up).normalize().applyAxisAngle(dir, roll)
    const mirror = stream() < .5
    const twist = stream(-.48,.48)
    const vigor = stream(.88,1.2)
    // Quay willows are planted at different angles. Shorten each pendant
    // along its original stem only where the spray reaches over the path.
    // Keep the full atlas, stem attachment and wind weights on the new tip.
    if(hang&&quay&&dir.y<0){
      const {axis,scale}=quay
      const reach=(origin.dot(axis)+Math.max(0,dir.dot(axis))*length+.095*length+.55*span)*scale
      const edge=THREE.MathUtils.smoothstep(reach,1.55,2.85)
      const headroom=(2.75+.46*Math.sin(roll*7+origin.x*1.7)+.35*edge)*edge
      const available=Math.max(.12,origin.y-headroom/scale)
      length=Math.min(length,available/-dir.y)
    }
    if(tier){
      // Keep pendants on their own cadence. Their lengths encode ground clearance.
      const stride=horizon?(hang?16:21):farWard?(hang?5:6):2
      if((hang?pendantIndex++:leafIndex++)%stride)return
      if(hang)span*=Math.sqrt(stride)
      else {
        const gain=Math.sqrt(stride)
        // Recenter the enlarged spray on its old footprint. Stemward overlap
        // covers the twigs that are below a pixel on the far tier.
        origin=origin.clone().addScaledVector(dir,-.43*(gain-1)*length)
        span*=gain
        length*=gain
      }
    }
    let previous
    const rows = simple ? 1 : hang ? 4 : 2
    const offset = hang ? dir.clone().setY(0).normalize() : up
    for (let row = 0; row <= rows; row++) {
      const t = row / rows
      const mid = origin.clone().addScaledVector(dir, length * t)
        .addScaledVector(offset, (hang ? .095 : .147) * length * Math.sin(t * Math.PI))
      const rib = side.clone().applyAxisAngle(dir, twist*t)
      // Approximate sky visibility below the exposed tips, where several
      // layers of neighbouring sprays shade the same part of the crown.
      const shell = THREE.MathUtils.clamp(mid.distanceTo(center)/(1.18*width),0,1)
      const exposure = hang ? .65 + .23*t : .23 + .52*shell + .35*t
      const gap=THREE.MathUtils.smoothstep(mid.y/height,.39,.98)
      const value = (hang ? .87 + .21*t : .64 + .55*t) * vigor * exposure * (hang||distant?1:.76+.41*gap)
        * THREE.MathUtils.clamp(1 + (mid.y - height) * .064, .72, 1.16)
      let last
      const across=dir.clone().cross(rib).normalize()
      for (let k=0;k<=bands;k++) {
        const x=k/bands
        const p = mid.clone().addScaledVector(rib, (x-.5)*span*(.76+.27*t+(simple?0:.109*Math.sin(t*Math.PI))))
        // A creased midrib and twisted tip keep the outer leaves visible edge-on.
        if(!simple)p.addScaledVector(across,Math.abs(x-.5)*2*fold*span*Math.sin(Math.PI*t))
        const normal = p.clone().sub(center)
        normal.y *= 0.45
        normal.normalize().addScaledVector(dir,hang ? .12 : .41)
          .addScaledVector(rib,(x-.5)*.68).addScaledVector(across,simple?0:(x-.5)*fold*2.6).addScaledVector(up,hang ? 1.15 : 1.28).normalize()
        const u = (column + 0.006 + 0.988 * (mirror ? 1-x : x)) * 0.25
        const v = (Math.floor(atlas / 2) + 0.006 + 0.988 * t) * 0.5
        last = leaves.add(p, normal, u, v, tint, value*(scarlet?1.32:1))
      }
      if (row) {
        for(let i=1;i<=bands;i++) leaves.strip(previous-i,previous-i+1,last-i,last-i+1)
        // Keep both sides of every spray and every row along its length.
        // Only the crosswise fold disappears at distance, including on
        // willows where the stem and hanging tip must stay attached.
        if(outer)outer.push(previous-bands,previous,last-bands,previous,last,last-bands)
      }
      previous = last
    }
  }

  let trunk = [V(0, -0.16, 0)]
  const lean = outward(r(0, TAU)).multiplyScalar(gold ? 0.32 : orchard ? r(.27,.62) : r(0.66, 1.37))
  const twist = V(-lean.z,0,lean.x).multiplyScalar(gold ? .24 : .39)
  const steps = distant ? 5 : 12
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const p = lean.clone().multiplyScalar(t + 0.19 * Math.sin(t * TAU))
      .addScaledVector(twist, Math.sin(t*8.1)*t)
    p.x += r(-0.055, 0.055)
    p.z += r(-0.055, 0.055)
    p.y = height * t
    trunk.push(p)
  }
  if (!distant) trunk = new THREE.CatmullRomCurve3(trunk).getPoints(steps*2)
  branch(trunk, radius, 0.036, distant ? 5 : streetSide ? 36 : 15, true)
  if (!distant) {
    for (let i = 0; i < 7; i++) {
      const angle = TAU * (i + r(-0.23, 0.23)) / 7
      const length = radius * r(1.91, 3.12)
      const root = [trunk[3], outward(angle).multiplyScalar(radius*.75).setY(.34),
        outward(angle+.09).multiplyScalar(length*.64).setY(.032),
        outward(angle + r(-.36,.36)).multiplyScalar(length).setY(-.11)]
      branch(new THREE.CatmullRomCurve3(root).getPoints(5),radius*.49,.04,6,false,true)
    }
  }
  const terminals=[]
  const slots = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(r(0, i + 1))
    ;[slots[i], slots[j]] = [slots[j], slots[i]]
  }

  // A separate stream adds outer shoots without changing trunks or scaffold branches.
  const tips=random(seed^0x86ad)
  // Independent stream keeps the existing branches and crown palette stable.
  const fringe=random(seed^0xaf187)
  const droops=[]
  function crown(base, a, spread, tint, count) {
    for (let i = 0; i < count; i++) {
      const angle = a + TAU * (i + r(-0.35, 0.35)) / count
      const dir = outward(angle, weeping ? r(-.76,.64) : r(-.31,1.17)).normalize()
      spray(base, dir, spread * r(.72,1.21), spread * r(.85,1.27),
        tint, tile, r(-1.4, 1.4), distant)
      if(!distant && i===0){
        const accent=tint.clone().lerp(new THREE.Color(gold?0xffd343:weeping?0xc7b54c:0xc39135),tips(.24,.83))
        spray(base,outward(angle+.74,tips(.04,1.04)).normalize(),spread*1.15,spread*.93,accent,tile,tips(-1.5,1.5),false,tips)
      }
    }
  }
  for (let i = 0; i < count; i++) {
    const t = i / count
    const a = (slots[i] + r(-0.29, 0.29)) * TAU / count
    const id = Math.round((trunk.length-1) * (orchard ? .26+t*.51 : .315+t*.66))
    const start = trunk[id]
    const length = width * r(.71,1.21) * (1 - (gold ? .74 : .46) * t)
    const lift = (height - start.y) * (gold ? r(.29,.53) : weeping ? r(.49,.69) : r(.46,.64))
    const path = [start]
    const segments = distant ? 2 : 5
    const bend = r(-.35,.35), arch = weeping ? r(.56,1.22) : r(-.26,.29)
    for (let j = 1; j <= segments; j++) {
      const f = j / segments
      const p = start.clone().addScaledVector(outward(a+bend*f+r(-.043,.043)), f * length)
      p.y += lift * f + arch * Math.sin(f * Math.PI) + r(-.11,.11)
      path.push(p)
    }
    branch(path, radius * (1 - t * .71) * .49, .025, distant ? 3 : 7)
    const tint = new THREE.Color(shades[Math.floor(r(0, shades.length))])
    if (distant) {
      const spread=r(2.62,3.57)*(tile===1?.77:1)
      crown(path.at(-1), a, spread, tint, 9)
      const tip=path.at(-1)
      for(let j=0;j<3;j++){
        const shoot=outward(a+tips(-1.7,1.7),tips(.41,1.4)).normalize()
        const fork=tip.clone().addScaledVector(shoot,spread*.59)
        spray(fork,shoot,spread*.84,spread*.62,tint,tile,tips(-1,1),true,tips)
      }
      continue
    }
    for (let j = 0; j < 4; j++) {
      const p = path[j + 2]
      const b = a + (j % 2 ? 1 : -1) * r(0.53, 1.47)
      const run = r(0.78, 1.49) * (gold ? 0.8 : orchard ? .53 : 1)
      const h = r(0.42, 1.56) * (weeping ? 0.67 : orchard ? .45 : 1)
      const mid = p.clone().addScaledVector(outward(b - 0.15), run * 0.48).setY(p.y + h * 0.61)
      const tip = p.clone().addScaledVector(outward(b), run).setY(p.y + h)
      branch([p, mid, tip], 0.083 - j * 0.013, 0.019, 4)
      const shade = tint.clone().lerp(new THREE.Color(shades[Math.floor(r(0,shades.length))]),r(.07,.64))
        .multiplyScalar(r(.83,1.28))
      for (let k = 0; k < 3; k++) {
        const q = k === 0 ? mid : tip
        const c = b + (k - 1) * r(0.65, 1.58)
        const twig = q.clone().addScaledVector(outward(c, r(-0.08, 0.86)), r(0.39, 0.81))
        branch([q, twig], 0.028, 0.006, 3)
        if(!weeping && k!==1)terminals.push([twig,c,shade])
        crown(twig, c, gold ? 1.38 : weeping ? 1.3 : 1.51, shade, k === 0 ? 2 : 3)
        if (weeping && (k === 2 || (k === 1 && r() < .45))) {
          const drop = Math.min(twig.y - .49, r(2.6, 6.55))
          droops.push([twig,c,shade,drop])
          const thread=outward(c+.42,-tips(3,6)).normalize()
          spray(twig,thread,Math.min(twig.y-.45,drop*1.3),tips(.64,1.04),shade,3,tips(0,3),false,tips)
          for (let strand = 0; strand < 2; strand++) {
            const dir = outward(c + r(-.67,.67),-r(3.4,9)).normalize()
            spray(twig, dir, drop*r(.68,1),r(.94,1.76),shade,3,strand*1.42+r(-.33,.33))
          }
        }
      }
    }
  }
  crown(trunk.at(-1), 0, distant ? 3.6 : 1.91, new THREE.Color(shades[1]), 9)
  const group = new THREE.Group()
  // Avenue and garden trees have lateral branches. Work in their local
  // frame and attach to the trunk, keeping the older upper crown seed stable.
  if(streetSide){
    const fine = buffer(), grow = random(seed ^ 0x571b)
    const palette = (gold ? [0xb59624,0xe6a21e,0xfbc135,0xffdc64,0xffb32b]
                          : [0x64733a,0x859545,0x9b9f4a,0xbd9e39]).map(c=>new THREE.Color(c))
    // Keep biological variation independent of the structural random stream.
    const hue=random(seed^0xb177)
    function leaflet(root,a,length,tint){
      const autumn=tint.clone().lerp(new THREE.Color(gold?
        (hue()<.26?0x87923e:0xe98319):0xc4a437),hue(.04,.52))
      const rim=autumn.clone().lerp(new THREE.Color(gold?0xffde62:0xc2c563),hue(.14,.54))
      const axis=outward(a,grow(-1.65,.44)).normalize()
      const side=axis.clone().cross(up).normalize().applyAxisAngle(axis,grow(-1.09,1.09))
      const normal=side.clone().cross(axis).normalize().addScaledVector(up,.84).normalize()
      const point=(t,w,roll)=>root.clone().addScaledVector(axis,t*length)
        .addScaledVector(side,w*length).addScaledVector(normal,roll*length)
      // uv.y uses the first half of the spray wind channel so petioles stay fixed.
      function pair(left,right,v,light){
        fine.add(left,normal,0,.003+.493*v,autumn,light)
        const i=fine.add(right,normal,.49,.003+.493*v,autumn,light)
        if(v)fine.strip(i-3,i-2,i-1,i)
      }
      pair(point(0,-.018,0),point(0,.018,0),0,.48)
      pair(point(.29,-.019,.02),point(.29,.019,.02),.29,.62)
      if(gold){
        // Fluted fan with a central notch, each lobe curled independently.
        const tip=fine.last
        for(let k=-4;k<=4;k++){
          const f=k/4,extent=k===0?.58:grow(.72,.81)
          const p=point(.29+Math.cos(f*.89)*extent,Math.sin(f*.89)*extent,.04*(k%2)-f*f*.12)
          const fold=normal.clone().addScaledVector(side,.47*f+.18*(k%2)).normalize()
          const i=fine.add(p,fold,.25+.24*f,.496,rim,grow(.78,1.12))
          if(k>-4)fine.triangle(k<=0?tip-1:tip,i-1,i)
          if(!k)fine.triangle(tip-1,i,tip)
        }
      }else{
        pair(point(.54,-.231,-.045),point(.54,.23,-.065),.54,.78)
        pair(point(.78,-.172,-.03),point(.78,.17,-.064),.78,1)
        pair(point(1,-.011,-.12),point(1,.011,-.12),1,1.09)
      }
    }
    const spurs=[]
    function spur(node,b,tint){
      // Whorls on short lateral spurs break up the straight ends of twigs.
      const end=node.clone().addScaledVector(outward(b,hue(-.96,.21)),hue(.096,.21))
      const side=outward(b+Math.PI/2).multiplyScalar(.004)
      const stem=new THREE.Color(0x796035)
      const k=fine.add(node.clone().sub(side),up,0,0,stem,.83)
      fine.add(node.clone().add(side),up,0,0,stem,.83)
      fine.add(end.clone().sub(side),up,0,0,stem,.78)
      fine.add(end.clone().add(side),up,0,0,stem,.78)
      fine.strip(k,k+1,k+2,k+3)
      for(let j=-1;j<=1;j++)leaflet(end,b+j*1.92,hue(.087,.147),tint)
    }
    // A second leader forks toward the open street. Branches start on the
    // swept centre line and turn upwards independently of the main crown.
    const split=random(seed^0x2fa41)
    const azimuth=(streetSide>0?Math.PI:0)+split(-.94,.94)
    const fork=trunk[gold?6:5]
    const reach=gold?2.51:3.29
    const forkNode=(a,d,h)=>fork.clone().addScaledVector(outward(azimuth+a),d*reach).addScaledVector(up,h)
    const leader=new THREE.CatmullRomCurve3([fork,forkNode(.18,.19,.75),
      forkNode(-.11,.52,1.73),forkNode(-.27,.76,2.19),forkNode(-.16,.85,3.48),
      forkNode(.04,1,gold?5.83:4.53)])
    branch(leader.getPoints(19),radius*.678,.032,11)
    for(let i=0;i<8;i++){
      const start=leader.getPoint(.35+.09*i)
      const a=azimuth+(i%2?1:-1)*split(.77,2.09)
      const dir=outward(a,split(.22,.84))
      const mid=start.clone().addScaledVector(dir,.69)
      const end=start.clone().addScaledVector(dir,split(1.22,1.83)).addScaledVector(up,split(.21,.73))
      mid.y+=split(-.28,.22)
      branch([start,start.clone().lerp(mid,.55).addScaledVector(up,.17),mid,end],.089-.006*i,.012,6)
      const tint=palette[Math.floor(split(0,palette.length))]
      for(let k=-1;k<=1;k++){
        const b=a+k*split(.72,1.31)
        const tip=end.clone().addScaledVector(outward(b,split(-.18,.52)),split(.38,.94))
        branch([mid,mid.clone().lerp(tip,.66).addScaledVector(up,.11),tip],.021,.005,4)
        if(i%3||k)spray(tip,outward(b,split(-.58,.74)).normalize(),split(.89,1.66),
          split(.94,1.73),tint,tile,split(-1.57,1.57),false,split)
        spur(tip,b,tint)
      }
    }
    // Rounded bark collar and a recessed broken limb. The concentric rings
    // are tilted with the branch, so the cut is visible from the footpath.
    const start=trunk[gold?4:5]
    const axis=outward(azimuth+1.16,.36).normalize()
    const side=axis.clone().cross(up).normalize(),vertical=axis.clone().cross(side)
    const rings=[[.3,.45,0x9b8e78],[.86,.39,0x9c8f76],[1.19,.31,0xbfab8a],
      [1.29,.258,0xdac799],[1.24,.208,0x976943],[1.18,.156,0x61452c],[1.12,.008,0x302620]]
    for(const [k,[d,width,col]] of rings.entries()){
      const tint=new THREE.Color(col)
      for(let j=0;j<=16;j++){
        const a=j*TAU/16
        const n=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(vertical,Math.sin(a))
        const p=start.clone().addScaledVector(axis,radius*(d+.04*Math.sin(a*3)))
          .addScaledVector(n,width*radius*(1+.082*Math.cos(5*a)))
        const idx=wood.add(p,n.lerp(axis,Math.min(1,k*.235)).normalize(),j/16,k*.056,tint,1)
        if(k&&j)wood.strip(idx-18,idx-17,idx-1,idx)
      }
    }
    const limbs=gold?5:4
    for(let i=0;i<limbs;i++){
      const a=(streetSide>0?Math.PI:0)+(i/(limbs-1)-.5)*2.53+grow(-.2,.2)
      const root=trunk[(gold?9:11)+(i*3)%5]
      const reach=grow(2.5,4.35)
      const p=root.clone().addScaledVector(outward(a,grow(.14,.32)),reach)
      const mid=root.clone().lerp(p,.54).addScaledVector(outward(a+1.57,.75),grow(.25,.64))
      const arc=new THREE.CatmullRomCurve3([root,mid,p])
      branch(arc.getPoints(8),.104,.014,6)
      for(let j=0;j<7;j++){
        const start=arc.getPoint(.36+.105*j)
        const b=a+(j%2?1:-1)*grow(.47,1.39)
        const end=start.clone().addScaledVector(outward(b,grow(-1.1,.32)),grow(.65,1.34))
        end.y=Math.max(3.54,end.y)
        const joint=start.clone().lerp(end,.53).addScaledVector(up,grow(.13,.37))
        const curve=new THREE.QuadraticBezierCurve3(start,joint,end)
        branch(curve.getPoints(5),.025,.004,4)
        const tint=palette[Math.floor(grow(0,palette.length))]
        spray(end,outward(b,grow(-.86,.34)).normalize(),grow(.63,1.14),grow(.67,1.15),tint,tile,grow(-1,1),false,grow)
        for(let k=1;k<=8;k++){
          const node=curve.getPoint(k/8)
          if((k===4||k===7)&&j%2===0)spurs.push([node,b+(k===4?-1.12:1.12),tint])
          const count=gold?4:2
          for(let l=0;l<count;l++){
            const angle=b+l*TAU/count+grow(-.48,.48)+(k%2)*1.2
            leaflet(node,angle,grow(.083,.153),tint)
          }
        }
      }
    }
    for(const args of spurs)spur(...args)
    const mesh=fine.mesh(materials.leaflets)
    mesh.userData.nearDetail=true
    group.add(mesh)
  }
  // Subordinate shoots fork from a node, not from the centre of a leaf card.
  // Preserve holes through the crown by thinning whole forks together.
  const spursInBloom=orchard&&!tier?[]:null
  const buds=random(seed^0x723ad)
  for(const [node,a,tint] of terminals){
    const inner=1-Math.min(1,node.distanceTo(center)/(1.2*width))
    if(buds()<(streetSide?.16:.55)+inner*.18)continue
    const heading=a+buds(-1.23,1.23)
    const length=buds(.32,streetSide?1.24:.89)
    const reach=outward(heading,buds(-.68,.2))
    const joint=node.clone().addScaledVector(reach,length*.47).addScaledVector(up,.146)
    const end=node.clone().addScaledVector(reach,length)
    end.y=Math.max(end.y,orchard?1.91:3.28)
    if(streetSide&&end.x*streetSide>1.96&&end.y<6.3)continue
    branch([node,joint,end],.023,.004,4)
    const sunward=THREE.MathUtils.smoothstep(end.y/height,.38,.96)
    const warm=new THREE.Color(scarlet?0xf35949:gold?0xffad18:0x91ae52)
    const cool=new THREE.Color(scarlet?0x771d33:gold?0x9c7927:0x507239)
    const color=tint.clone().lerp(cool,.24+inner*.27).lerp(warm,buds(.08,.61)*sunward)
    const spread=buds(.73,1.35)
    for(let j=0;j<4;j++){
      const angle=heading+(j%2?1:-1)*buds(.38,1.63)
      const tip=(j<2?joint:end).clone().addScaledVector(outward(angle,buds(-.52,.71)),.33*spread)
      if(spursInBloom&&j>=2)spursInBloom.push([tip,angle])
      branch([j<2?joint:end,tip],.009,.002,3)
      const dir=outward(angle,buds(-.73,.42)).normalize()
      spray(tip,dir,spread*buds(.61,1.09),spread*buds(.72,1.17),color,tile,buds(-1.49,1.49),false,buds)
    }
  }
  for(const [twig,a,tint,drop] of droops){
    // Long, narrow willow sprays at the fringe retain gaps between branches.
    for(const side of [-1,1]){
      const d=outward(a+side*fringe(.26,1.12),-fringe(3.6,8)).normalize()
      const len=Math.min(twig.y-.236,drop*fringe(.82,1.41))
      const tip=tint.clone().multiplyScalar(fringe(.87,1.24))
      spray(twig,d,len,fringe(.29,.61),tip,3,fringe(-1.3,1.3),false,fringe)
    }
  }
  if(streetSide||gold){
    for(const [node,a,tint] of terminals){
      if(fringe()>(streetSide?.82:.42))continue
      const dir=outward(a+fringe(-.9,.9),fringe(-.85,.37)).normalize()
      const light=tint.clone().lerp(new THREE.Color(gold?0xf1b735:0xbabd68),fringe(.17,.58))
      spray(node,dir,fringe(.83,1.73),fringe(.66,1.22),light,tile,fringe(-1.31,1.47),false,fringe)
    }
  }
  // Fruit grows from scaffold tips. This stream never changes the fork
  // or leaf sequence. Drop the small fruit with the distant twigs.
  if(orchard&&!tier){
    const fruit=random(seed^0x84b),tint=new THREE.Color(0xffcf54)
    const pears=buffer(),flowers=buffer(),petals=random(seed^0x5173)
    for(const [node] of terminals){
      if(fruit()>.43)continue
      const radius=fruit(.058,.089)
      const start=pears.last+1
      for(const [j,h] of [0,.72,1.78,2.22].entries()){
        for(let i=0;i<=6;i++){
          const normal=outward(i*TAU/6,1.24-j*.86).normalize()
          const p=node.clone().addScaledVector(outward(i*TAU/6),radius*[.17,.69,.93,.28][j])
          p.y-=radius*h
          const k=pears.add(p,normal,.41+i*.003,.43+h*.005,tint,2.2)
          if(i&&k>=start+7)pears.strip(k-8,k-7,k-1,k)
        }
      }
    }
    // Outer fruiting spurs flower along with the terminal joints. Their
    // independent stream cannot perturb the tree's branches or neighbours.
    const cream=new THREE.Color(0xfff7e2),honey=new THREE.Color(0xe2a746)
    for(const [node,azimuth] of [...terminals,...spursInBloom]){
      const axis=outward(azimuth,petals(.16,1.37)).normalize()
      const right=axis.clone().cross(up).normalize(),along=axis.clone().cross(right)
      for(let j=0;j<4;j++){
        const angle=j*2.4+petals(-.44,.44),r=petals(.051,.087)
        const center=node.clone().addScaledVector(right,r*Math.cos(angle)).addScaledVector(along,r*Math.sin(angle))
        const p=(u,v,h)=>center.clone().addScaledVector(right,u*r).addScaledVector(along,v*r).addScaledVector(axis,h*r)
        const k=flowers.add(center,axis,.5,.5,honey,.97)
        for(let t=0;t<5;t++){
          const a=angle+t*TAU/5
          for(const f of [-.51,0,.51]){
            const l=f?.74:1
            flowers.add(p(l*Math.cos(a+f),l*Math.sin(a+f),f?.13:.29),axis,.5+f*.8,l,cream,petals(.8,1.23))
          }
          flowers.triangle(k,flowers.last-2,flowers.last-1)
          flowers.triangle(k,flowers.last-1,flowers.last)
        }
      }
    }
    group.add(pears.mesh(materials.pears),flowers.mesh(materials.flowers))
  }
  const stem=wood.mesh(materials.bark)
  // Keep the same authored rings, UV seams, and full-resolution leaves.
  // Only omit whole small shoots in distant blocks. Never cut a ring.
  if(twigs?.length){
    const g=stem.geometry,src=g.index.array
    let count=src.length
    for(let i=0;i<twigs.length;i+=2)count-=twigs[i+1]-twigs[i]
    const far=new src.constructor(count)
    let cursor=0,at=0
    for(let i=0;i<twigs.length;i+=2){
      far.set(src.subarray(cursor,twigs[i]),at)
      at+=twigs[i]-cursor
      cursor=twigs[i+1]
    }
    far.set(src.subarray(cursor),at)
    g.userData.farIndex=new THREE.BufferAttribute(far,1)
  }
  const canopyMesh=leaves.mesh(orchard?materials.pearLeaves:materials.leaves)
  if(outer?.length&&outer.length<canopyMesh.geometry.index.count){
    const Index=canopyMesh.geometry.index.array.constructor
    canopyMesh.geometry.userData.farIndex=new THREE.BufferAttribute(new Index(outer),1)
  }
  group.add(stem,canopyMesh)
  return group
}

function reedGeometry(seed, material, meadow=false) {
  const r = random(seed)
  const blades = buffer()
  const straw = new THREE.Color(0xe8cc89)
  for (let clump = 0; clump < (meadow?36:7); clump++) {
    // Several off-centre drifts with irregular gaps at the base of each tree.
    const p = meadow ? outward(clump%4*1.59+r(-.58,.58)).multiplyScalar(r(.64,clump%4===0?2.41:1.68))
      : outward(r(0, TAU)).multiplyScalar(r(0, 0.56))
    const h = meadow?r(.14,.68):r(0.35, 1.04)
    const tint = meadow?new THREE.Color([0x7a803a,0x646e38,0x8b924d,0xbe9f54][Math.floor(r(0,4))]):new THREE.Color(r() > 0.25 ? 0x9f9f53 : 0xd6b469)
    for (let i = 0; i < 11; i++) {
      const angle = TAU * (i + r()) / 11
      const axis = outward(angle)
      const right = outward(angle + Math.PI / 2)
      const root = p.clone().addScaledVector(axis, r(0, 0.11))
      const length = h * r(0.61, 1.22)
      const lean = r(0.17, 0.77)
      const head = i === 10 && h > 0.6
      const normal = right.clone().addScaledVector(up, 0.48).normalize()
      for (let j = 0; j <= 3; j++) {
        const t = j / 3
        const x = root.clone().addScaledVector(axis, length * t * (head ? 0.06 : lean * t))
        x.y = head ? h * (0.8 * t + 0.13 * j) : length * t * (1 - 0.73 * lean * t * t) - 0.03
        const w = head ? [0.009, 0.007, 0.023, 0.002][j] : 0.03 * (1 - 0.99 * t * t)
        const color = head && j > 1 ? straw : tint
        const v=meadow?.003+.493*t:t
        blades.add(x.clone().addScaledVector(right, -w), normal, 0, v, color, 0.31 + t * 0.79)
        const k = blades.add(x.clone().addScaledVector(right, w), normal, 1, v, color, 0.31 + t * 0.79)
        if (j) blades.strip(k - 3, k - 2, k - 1, k)
      }
    }
  }
  const group = new THREE.Group()
  group.add(blades.mesh(material))
  return group
}

function treeMaterials(clock,power) {
  const { bark: wood, relief, leaves: map } = plantTextures()
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping
  relief.wrapS = relief.wrapT = THREE.RepeatWrapping
  const bark = new THREE.MeshLambertMaterial({
    map:wood, normalMap:relief, normalScale:new THREE.Vector2(.67,.67), vertexColors:true
  })
  const leaves = new THREE.MeshLambertMaterial({
    map, vertexColors: true, side: THREE.DoubleSide, alphaTest: .3
  })
  const grass = new THREE.MeshLambertMaterial({ name:'汀岸·芦叶',vertexColors:true,side:THREE.DoubleSide })
  const pears=grass.clone(),flowers=grass.clone()
  pears.name='梨园·挂果'
  flowers.name='梨园·落英'
  pears.userData.orchard='fruit'
  flowers.userData.orchard='flower'
  flowers.visible=false
  // The two sides of a spray share a crown-volume normal. In particular, a
  // rotating camera must not reverse the apparent illumination of the leaf.
  const depth = new THREE.MeshDepthMaterial({
    map, alphaTest: leaves.alphaTest, side: THREE.DoubleSide, depthPacking: THREE.RGBADepthPacking
  })
  leaves.userData.depthMaterial = depth
  leaves.name='枝叶·冠层'
  bark.name='枝干·老皮'
  const wind = shader => {
    shader.uniforms.uBladeWindTime = clock
    shader.uniforms.uTreePower = power
    shader.vertexShader = 'uniform float uBladeWindTime,uTreePower;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      ${streetGust}
      float baseToTip = clamp((fract(uv.y * 2.) - 0.006) / 0.988, 0., 1.);
      float amplitude = uv.y > 0.5 && uv.x > 0.5 ? 0.128 : 0.058;
      gust+=.23*sin(5.4*t+windPoint.y*2.5+phase*4.)+.13*sin(8.1*t+phase*9.);
      vec3 direction=vec3(1.,0.,.42)*mat3(modelMatrix);
      #ifdef USE_INSTANCING
        direction=direction*mat3(instanceMatrix);
      #endif
      transformed+=normalize(direction)*(gust*uTreePower*amplitude*baseToTip*baseToTip);
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', `
      #include <normal_fragment_begin>
      normal *= faceDirection;
    `).replace('#include <lights_fragment_end>', `
      #include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        // A modest warm transmission lobe keeps backlit shoots luminous.
        vec3 sunDir = directionalLights[0].direction;
        float againstSun = max(0.,dot(-normalize(vViewPosition),sunDir));
        float thin=smoothstep(.09,.64,dot(vColor.rgb,vec3(.31,.58,.11)));
        float wrap = .013 + .042*max(0.,-dot(normal,sunDir)) +
          (.029+.313*thin)*pow(againstSun,5.);
        float exposed=smoothstep(.065,.54,dot(vColor.rgb,vec3(.34,.54,.12)));
        reflectedLight.indirectDiffuse*=mix(vec3(.59,.68,.76),vec3(1.12,1.04,.92),exposed);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * directionalLights[0].color *
          vec3(1.12,.97,.71) * wrap;
      #endif
    `)
  }
  const leaflets=grass.clone()
  leaflets.name='南门大街·近枝'
  leaflets.onBeforeCompile = depth.onBeforeCompile = leaves.onBeforeCompile = wind
  // Same atlas, normals and wind as the other crowns. The pear opens
  // flowers before most of its leaves unfold.
  const pearLeaves=new THREE.MeshLambertMaterial({
    name:leaves.name,map,vertexColors:true,side:leaves.side,alphaTest:leaves.alphaTest
  })
  pearLeaves.userData={pear:true,depthMaterial:depth}
  pearLeaves.onBeforeCompile=wind
  return { bark, leaves, grass, leaflets, pears, flowers, pearLeaves }
}

export function wardTree(kind,variant,tier,materials){
  const tree=treeGeometry(kind,variant*39119+kind.charCodeAt(0),materials,0,tier)
  tree.name=['近枝','中枝','远枝','天际林'][tier]+'·'+kind+variant
  return tree
}

export function createTrees(crowns=[],branchLod=false,crownLod=false) {
  const clock = { value: 0 }
  const power={value:1}
  const materials = treeMaterials(clock,power)
  const templates = new Map()
  function plant(kind, seed = 0, bank=0, size=1) {
    const id = Math.trunc(seed) >>> 0
    const variant = (id % (kind === 'far' ? 5 : 3)) + 1
    const r = random(id ^ 0x10990)
    const yaw=r(0, TAU) + (id * 2.399963) % TAU
    const scale=r(0.88, 1.1)
    const key = bank ? [kind,id,bank,size].join('/') : kind + variant
    if (!templates.has(key)) {
      const n = variant * 39119 + kind.charCodeAt(0)
      templates.set(key, kind === 'reeds'
        ? reedGeometry(n, materials.grass)
        : treeGeometry(kind, n, materials,0,0,bank?{
          axis:V(-bank*Math.sin(yaw),0,bank*Math.cos(yaw)),scale:scale*size
        }:null,branchLod&&kind!=='far',crownLod&&kind!=='far'))
    }
    const group = templates.get(key).clone()
    // Mesh.clone omits customDepthMaterial. Restore it for loose trees as
    // well as the instance batches assembled later by craft.js.
    for(const mesh of group.children){
      const depth=mesh.material.userData.depthMaterial
      if(depth)mesh.customDepthMaterial=depth
    }
    group.name = kind + '-' + id
    group.rotation.y = yaw
    group.scale.setScalar(scale)
    return group
  }
  return {
    marketCrowns(){
      // Solid double-sided leaf blades, with the same wind binding as ward trees.
      const leaf=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
      leaf.name='枝叶·冠层'
      leaf.userData.blades=true
      return crowns.map(({name,parts})=>{
        const model=new THREE.Group()
        model.name='青石市·'+name
        for(const {kind,g} of parts){
          const mesh=new THREE.Mesh(g,kind==='leaf'?leaf:materials.bark)
          mesh.castShadow=mesh.receiveShadow=true
          model.add(mesh)
        }
        return model
      })
    },
    tree(kind,seed,tier){
      if(kind==='understory'){
        const patch=reedGeometry(19261,materials.leaflets,true)
        patch.name='林下·秋草'
        return patch
      }
      return tier===undefined?plant(kind,seed):wardTree(kind,seed,tier,materials)
    },
    quayWillow(seed,bank,size){return plant('willow',seed,bank,size)},
    streetTree(kind,seed,side){
      const tree=treeGeometry(kind,seed*39119+kind.charCodeAt(0),materials,side,0,null,branchLod,crownLod)
      tree.name=kind+'-avenue-'+seed
      return tree
    },
    grass: seed => plant('reeds', seed),
    update(seconds,strength=1) { clock.value = seconds; power.value=strength }
  }
}
