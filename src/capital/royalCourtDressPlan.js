// World metres, on the level palace datum. These are movable furnishings,
// staged for the game. No new paving, roofs, doorways or resident slots.
// Each row faces local +Z after a quarter turn (1 east, 3 west).
export const royalCourtDressPlan=[]
function court(name,rows){
  const lots=rows.map(([kind,x,z,side=0,count=1],i)=>({
    id:'royal-dress/'+name+'/'+i,kind,x,z,side,count
  }))
  royalCourtDressPlan.push({name,lots})
}

// Keep the store's double approach, the east-west casket run at -1811.25
// and the sightline up the six risers open. The cart shafts point east.
court('御府·核封卸匣',[
  ['cart',156.8,-1817],['open',143.2,-1811,1],['sled',162.3,-1817.4,1]
])
court('东华·受物待运',[
  ['cart',189,-1809,2],['sled',195.4,-1808],['open',185,-1799.8,2],
  ['sled',220.5,-1796,3]
])
// Three gates in the streamed court face west. Leave a break at each
// centre (-1781, -1747, -1711) and set the low bowls under the views.
court('颁物廊南·迎仗',[
  ['sled',142.5,-1790,1],['arms',142,-1771,1],
  ['parasol',142,-1761,1],['fans',142,-1755,1]
])
court('宣祐东廊·折道',[
  ['flowers',142,-1735.9,1],['veil',142,-1724,1,3],['bowl',142,-1696.35,1]
])
// The old diagonal through the orchard splits the changing ground into
// two wings. The curtains stop short of the paths across both ends.
court('宣祐西廊·张幄',[
  ['veil',96,-1744,3,5],['bowl',96,-1761,3],
  ['swag',49,-1738,1,4],['fans',49,-1749.6,1],['flowers',51,-1719]
])
court('裁旌作西·展样',[
  ['swag',49,-1790,1,3],['sled',54,-1802],['open',55,-1797,1]
])
court('东序·列卤簿',[
  ['arms',130.5,-1664,1],['parasol',130.5,-1656.4,1],
  ['fans',130.5,-1649.4,1],['flowers',131,-1641,1],
  ['bowl',132,-1672],['veil',86,-1672,2,4],['fans',72,-1672,2],
  ['arms',100,-1672,2]
])
// Flank the east end of the cross street. The lowered centre preserves
// the skyline of the hall behind the red wall, including its end hips.
court('横街·引班',[
  ['swag',180,-1672,2,4],['parasol',193,-1672,2],
  ['flowers',212,-1672,2],['parasol',231,-1672,2],['fans',244,-1672,2]
])
court('礼器院·备乐',[
  ['case',151.45,-1579,1],['open',151.45,-1566,1],['bowl',108,-1599]
])
court('集英·赐宴',[
  ['swag',-225,-1751,1,4],['swag',-201,-1751,3,4],
  ['flowers',-163,-1749,1],['flowers',-145,-1749,3]
])
court('资善堂·赏花',[
  ['flowers',166,-2029],['bowl',220,-2033.6]
])
