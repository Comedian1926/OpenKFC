import * as THREE from 'three'

const { sin, cos, PI } = Math

// The potter's designs and the lamp paintings occupy horizontal strips. Each
// strip keeps a small gutter, so the two atlases still filter cleanly at night.
export function band(geo, row, rows, height) {
  const { uv, position } = geo.attributes
  for (let i = 0; i < uv.count; i++) {
    const t = height ? position.getY(i) / height : uv.getY(i)
    uv.setY(i, 1 - (row + 0.03 + 0.94 * (1 - t)) / rows)
  }
  return geo
}

function ellipse(c, x, y, a, b, angle, color) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, a, b, angle, 0, 2 * PI)
  c.fill()
}

function gradient(c, w, h, colors) {
  const g = c.createLinearGradient(0, 0, 0, h)
  colors.forEach(([p, color]) => g.addColorStop(p, color))
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
}

function lines(c, w, color, ...positions) {
  c.fillStyle = color
  for (const [y, size] of positions) c.fillRect(0, y, w, size)
}

function lotus(c, x, y, color, scale) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  for (let i = -2; i <= 2; i++) {
    c.save()
    c.rotate(i * 0.552)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-9, -8, -12, -19, 0, -38)
    c.bezierCurveTo(11, -19, 9, -7, 0, 0)
    c.fillStyle = color
    c.fill()
    c.strokeStyle = '#fff0c599'
    c.lineWidth = 1.8
    c.stroke()
    c.restore()
  }
  c.restore()
}

function ceramicAtlas(c, w, h, rnd) {
  const rows = [
    ['#aecaba','#78a398','#3b6e6a','#d6d39f'],
    ['#f1ead5','#d9d7c5','#254b64','#bb8242'],
    ['#49382d','#28292b','#906139','#c99150'],
    ['#755340','#583529','#3a2521','#bc8a57'],
    ['#73aaa6','#397679','#193f4c','#c3a163'],
  ]
  rows.forEach(([high, mid, ink, gold], row) => {
    c.save()
    c.translate(0, row * 256)
    c.beginPath()
    c.rect(0, 0, w, 256)
    c.clip()
    gradient(c, w, 256, [[0,ink],[0.05,high],[0.11,mid],[0.21,high],[0.44,mid],
      [0.64,high],[0.83,mid],[0.94,ink],[1,'#674733']])
    // Pooled glaze at the foot, wheel ridges, and hairline crazing.
    for (let i = 0; i < 1900; i++) {
      c.fillStyle = i%2 ? '#60361c0c' : '#fff7d70f'
      c.fillRect(w*rnd(),256*rnd(),25+150*rnd(),0.35+rnd())
    }
    if (row === 2) {
      for (let i = 0; i < 780; i++) {
        ellipse(c, w*rnd(), 48 + rnd()*68, 0.5+rnd()*2.7, 12+rnd()*74,
          rnd()*0.04, i%2 ? '#d18c415c' : '#15152277')
      }
    } else {
      for (let i=0; i<480; i++) {
        const x=w*rnd(), y=256*rnd()
        c.beginPath()
        c.moveTo(x-7,y+13)
        c.lineTo(x,y)
        c.lineTo(x-4,y-10)
        c.moveTo(x,y)
        c.lineTo(x+17,y+2)
        c.strokeStyle='#482b1e25'
        c.lineWidth=0.65
        c.stroke()
      }
    }
    if (row===4) {
      // A carved, fluted band below the shoulders of the deep green ware.
      for(let x=0;x<w;x+=32){
        for(const dx of [-2,1]){
          c.strokeStyle=dx>0?'#163d4485':'#d6e8c582'
          c.lineWidth=2.2
          c.beginPath()
          c.moveTo(x+dx,193)
          c.quadraticCurveTo(x+dx-27,144,x+dx,94)
          c.quadraticCurveTo(x+dx+27,144,x+dx,193)
          c.stroke()
        }
        ellipse(c,x,83,3,4,0,gold)
        ellipse(c,x,201,4,3,0,gold)
      }
      lines(c,w,ink,[63,3],[74,7],[206,5],[214,2])
      lines(c,w,gold,[73,2.5],[209,2])
    } else if (row!==2 && row!==3) {
      if(row===0) c.globalAlpha=.49
      for (let x=0; x<w; x+=128) {
        c.strokeStyle = ink
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(x,158)
        c.bezierCurveTo(x+28,113,x+78,199,x+128,158)
        c.stroke()
        lotus(c,x+51,158,ink,1.17)
        ellipse(c,x+101,144,18,5,-0.62,ink)
        ellipse(c,x+87,178,15,4,0.45,ink)
        for(let i=0;i<4;i++){
          const u=x+i*32
          c.beginPath()
          c.moveTo(u,213)
          c.quadraticCurveTo(u+3,191,u+16,188)
          c.quadraticCurveTo(u+28,191,u+32,213)
          c.stroke()
        }
        lotus(c,x+21,93,ink,0.69)
        lotus(c,x+85,93,ink,0.69)
      }
      lines(c,w,ink,[98,4],[105,1.5],[182,2],[218,4])
      lines(c,w,gold,[101,2],[214,2])
      c.globalAlpha=1
    }
    lines(c,w,ink,[12,3],[29,1.5],[223,1.5],[233,4])
    lines(c,w,gold,[8,3.5],[16,2],[25,1.5],[229,2.5])
    c.restore()
  })
}

export function ceramic(canvas) {
  const map = canvas(1024, 1280, ceramicAtlas)
  const glaze = new THREE.MeshStandardMaterial({ vertexColors:true, map, roughness:0.237 })
  // A small analytic reflection of the open sky strip and the two rows of
  // lanterns. View dependent, without a separate cubemap render for each pot.
  glaze.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 eye = normalize(vViewPosition);
      vec3 r = inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float edge = pow(1.-clamp(dot(eye,normal),0.,1.),4.);
      float skyStrip = smoothstep(.12,.57,r.y)*(.35+.65*abs(r.z));
      float shop = exp(-8.*pow(abs(r.y-.22),2.))*
        (pow(abs(r.x),100.) + pow(abs(dot(r.xz,vec2(.518,.855))),87.));
      float shine = .032+.117*edge;
      outgoingLight += shine*(skyStrip*vec3(.67,.86,1.15)+shop*vec3(5.,3.25,1.81));
      #include <opaque_fragment>
    `)
  }
  return glaze
}

export function silkAtlas(c,w,h,rnd) {
  for(let row=0; row<3; row++){
    c.save()
    c.translate(0,row*256)
    c.beginPath()
    c.rect(0,0,w,256)
    c.clip()
    const gold=row===1
    gradient(c,w,256,[[0,'#571509'],[0.12,gold?'#c05f25':'#ad2c12'],
      [0.47,gold?'#ffe4aa':row===2?'#ff9452':'#ffbc6c'],
      [0.82,gold?'#d3842e':'#cf421b'],[1,'#651307']])
    for(let i=0;i<6500;i++) {
      c.fillStyle=i%2?'#ffdbab29':'#64150222'
      c.fillRect(rnd()*w,256*rnd(),rnd()*12,1.2)
    }
    for(let i=0;i<24;i++) {
      const x=i*w/24
      c.fillStyle='#61170550'
      c.fillRect(x,0,3,256)
      c.fillStyle='#fff4b133'
      c.fillRect(x+3,0,2,256)
    }
    for(let i=0;i<28;i++) {
      c.fillStyle='#500f0759'
      c.fillRect(0,8+i*9,w,1.5)
    }
    for(const y of [30,219]){
      lines(c,w,'#6f1918d0',[y-4,4],[y+4,4])
      lines(c,w,'#eaa23c',[y,3])
    }
    // Painted flowering plum branches, with dark petals visible through silk.
    for(let x=0;x<w;x+=256) {
      if(row===2){
        lotus(c,x+128,168,'#861918b8',2.61)
        continue
      }
      c.strokeStyle=gold?'#563124da':'#781508ba'
      c.lineWidth=4.6
      c.beginPath()
      c.moveTo(x,194)
      c.bezierCurveTo(x+117,135,x+62,79,x+231,71)
      c.moveTo(x+97,119)
      c.quadraticCurveTo(x+137,158,x+202,131)
      c.moveTo(x+68,150)
      c.lineTo(x+44,96)
      c.stroke()
      for(const [u,v,r] of [[47,93,11],[78,125,9],[120,101,16],[177,77,12],[200,128,14],[159,144,9],[221,62,6]]){
        for(let i=0;i<5;i++){
          const a=2*PI*i/5
          ellipse(c,x+u+r*cos(a),v+r*sin(a),r*.81,r*.67,a,gold?'#912514e0':'#a52211cc')
        }
        ellipse(c,x+u,v,r*.47,r*.47,0,'#ffd284')
      }
    }
    c.restore()
  }
}

export function weathered(c,w,h,rnd) {
  for (let i=0;i<730;i++){
    const y=rnd()**3*h*.42, x=rnd()*w, r=1+rnd()**3*23
    ellipse(c,x,i%3 ? h-y : y,r,r*(0.29+rnd()),rnd(),'#44291510')
  }
  for(let i=0;i<16;i++) {
    const x=w*rnd(), radius=27+rnd()*94
    const fade=c.createRadialGradient(x,h,0,x,h,radius)
    fade.addColorStop(0,'#48251445')
    fade.addColorStop(1,'#67523400')
    c.fillStyle=fade
    c.fillRect(x-radius,h-radius,radius*2,radius)
  }
  c.setLineDash([5,5])
  c.lineWidth=1.5
  for(const y of [12,h-16]){
    c.strokeStyle='#422d1e72'
    c.beginPath()
    c.moveTo(0,y)
    c.lineTo(w,y)
    c.stroke()
    c.strokeStyle='#fff0cca9'
    c.beginPath()
    c.moveTo(0,y+1.5)
    c.lineTo(w,y+1.5)
    c.stroke()
  }
  c.setLineDash([])
}
