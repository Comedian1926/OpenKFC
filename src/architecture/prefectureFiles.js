// Song shi 166, Chongning 3 proposal. The rack, tags and distribution of
// files are invented. Draw the characters directly for offline use.
const marks=[
  // 士 戶 儀 兵 刑 工
  'M9 39H91M50 10V84M18 84H82',
  'M81 9Q55 18 23 18V50Q23 80 9 92M23 34H83V64H23M83 61V70',
  'M25 7L7 43M18 26V93M46 7L51 15M79 6L72 15M36 18H91M63 18V40M41 29H85M31 41H94M56 49L36 53M48 52V88L41 90M31 62H94M32 79L60 70M66 48Q72 79 91 91L95 81M89 68L65 92M80 48L86 54',
  'M75 9L24 19V62M24 36H86M67 36V62M6 63H94M37 74L12 92M63 74L87 91',
  'M9 16H59M6 44H61M22 16V50Q22 76 7 90M46 16V89M69 21V69M87 7V86Q87 94 74 89',
  'M16 19H84M50 19V81M7 82H93'
]
export function paintFiles(c){
  c.fillStyle='#cfb27b'
  c.fillRect(0,0,768,128)
  for(const [i,path] of marks.entries()){
    c.save()
    c.translate(i*128+14,14)
    c.strokeStyle='#875332'
    c.lineWidth=2
    c.strokeRect(-7,-7,114,114)
    c.strokeStyle='#321f1a'
    c.lineWidth=i===2?4.7:6.6
    c.lineCap='round'
    c.lineJoin='round'
    c.stroke(new Path2D(path))
    c.restore()
  }
}

export function fileBays(m,block,y){
  const x=-2.35,z=-.89
  if(block)return block(x,z,.774,4.434,y+2.51,y)
  m.face(1,x,z)
  const oak=0x73462d,red=0x713124,ink=0x3d251e,brass=0xb78242
  const wood=(a,h,b,w,t,d,c)=>m.box(a,y+h,b,w,t,d,c)
  wood(0,1.244,-.308,4.28,2.35,.072,ink)
  for(let j=0;j<=6;j++){
    const a=(j-3)*.708
    wood(a,1.216,0,.097,2.432,.676,red)
    wood(a,.087,0,.144,.174,.731,ink)
  }
  for(const h of [.194,.768,1.352,1.924,2.412])
    wood(0,h,0,4.344,.076,.704,oak)
  wood(0,2.475,0,4.434,.07,.774,ink)
  for(let i=0;i<6;i++){
    const a=(2.5-i)*.708
    wood(a,2.147,0,.602,.418,.646,red)
    wood(a,2.147,.331,.34,.343,.038,ink)
    m.panel('fileTags',a,y+2.147,.352,.28,.28,0xfff5db,[(i+.014)/6,.014,(i+.986)/6,.986])
    // Closed lower case, open document bundles on the middle shelves.
    wood(a,.48,.024,.602,.477,.595,oak)
    wood(a,.48,.328,.512,.376,.021,red)
    wood(a,.543,.351,.134,.113,.027,brass)
    wood(a,.513,.374,.078,.032,.019,ink)
    for(let j=0;j<2;j++){
      const n=[1,4,2,2,4,1][i]-j
      for(let k=0;k<n;k++){
        const b=a+.028*Math.sin(5*i+2*j+k),h=.806+j*.584+k*.114
        m.box(b,y+h+.053,.041,.493,.098,.418,0xd2b98d,'fibrePaper')
        for(const t of [-1,1]){
          wood(b,h+.053+t*.052,.041,.509,.009,.432,j?0x474539:0x354449)
          wood(b+t*.16,h+.054,.041,.021,.114,.442,0x935239)
        }
        wood(b+.052,h+.053,.258,.089,.075,.017,brass)
      }
    }
  }
  m.face(0)
}
