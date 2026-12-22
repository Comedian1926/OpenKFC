// Short forms from the received Ju Fang. These are invented stock
// locations, not recorded categories of the Southern Huimin office.
const forms=[
  // 圓
  'M10 93V8H90V93M10 89H90M34 30V16H66V30ZM28 66V37H72V66ZM28 47H72M28 56H72M40 70L23 80M60 70L77 80',
  // 散
  'M7 19H51M19 8V35M39 8V35M6 35H51M14 92V46H44V87L35 90M14 59H44M14 73H44M68 7Q62 32 52 42M62 27H94M84 27Q83 69 51 92M58 39Q66 76 94 90',
  // 膏
  'M47 5L52 11M10 15H90M29 34V23H71V34ZM10 54V41H91L87 54M32 59V48H68V59ZM24 95V66H76V92L65 91M24 75H76M24 83H76',
  // 丹
  'M9 91Q25 79 25 51V13H76V88Q75 92 61 88M41 25L55 41M6 53H94',
  // 香
  'M81 7Q47 17 17 16M8 29H92M50 13V52M42 29Q29 46 6 52M58 29Q76 46 94 50M24 94V57H76V94M24 73H76M24 90H76'
]
const rows=['M8 50H92','M18 26H82M8 76H92','M14 18H86M22 49H78M7 82H93',
  'M9 89V16H91V89M9 83H91M39 16Q41 55 19 65M61 16V53Q61 62 82 59',
  'M15 15H85M43 16L30 84M20 43H73L70 85M6 85H94',
  'M43 7L56 24M7 36H93M36 53Q28 76 9 89M65 54L90 88']

export function paintMedicineTags(c){
  c.fillStyle='#e6cd96'
  c.fillRect(0,0,768,768)
  for(const [i,form] of forms.entries())for(const [k,row] of rows.entries()){
    c.save()
    c.translate(i*144+4,k*128+4)
    c.lineCap=c.lineJoin='round'
    c.strokeStyle='#95472c'
    c.lineWidth=2
    c.strokeRect(5,5,126,110)
    for(const [glyph,x,size] of [[form,10,.69],[row,82,.43]]){
      c.save()
      c.translate(x,60-size*50)
      c.scale(size,size)
      c.strokeStyle='#301e12'
      c.lineWidth=glyph===row?9:5.6
      c.stroke(new Path2D(glyph))
      c.restore()
    }
    c.restore()
  }
}
