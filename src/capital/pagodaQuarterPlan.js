import {facing,yawOf} from './bearing.js'
import {quarterVisits} from './pagodaQuarterVisits.js'

export const pagodaQuarterLots=[],pagodaQuarterPaths=[],pagodaQuarterWalls=[]
export function quarterPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

// Frontage is in local +Z. Give a narrow door its own clear span even
// when the flanking counter bays are only wide enough for one vendor.
// D passage, C counter, O open, B plaster, R rail, W lattice.
function house(key,name,x,z,side,w,d,h,rise,hip,front,rear,goods,gallery='',frame='shop'){
  const rooms=goods.split('/').map(row=>row.split(' ')),levels=rooms.length
  const deck=rooms.map((_,i)=>.16+3.2*i),upper=gallery?gallery.split(' '):[]
  const bays=front.length,pitch=bays===1?w:Math.max(2.55,w/bays),bay=bays===1?w:(w-pitch)/(bays-1)
  const grid=[-w/2]
  for(let j=0;j<bays;j++)grid.push(grid[j]+(j===(bays-1)/2?pitch:bay))
  const over=levels>1?.81:.62,formal=['gate','loft','hall'].includes(frame)
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*(formal?.93:.63),
    tint:formal?0x506368:hip?0x707573:0x8b7969}
  if(!hip)Object.assign(roof,{gable:frame==='kitchen'?'brick':'loft',local:true,lined:true})
  if(formal)roof.bell=true
  const id='pagoda-quarter/'+key
  pagodaQuarterLots.push({id,key,name,prototype:id,use:key,frame,x,z,side,yaw:yawOf({side}),
    w,d,h,bays,pitch,grid,over,roof,front,rear,upper,formal,through:rear.includes('D'),
    rooms,deck,levels,transverse:levels>1&&d<8&&!rear.includes('D')})
}

// Temple grounds. The return on the east side of the bell loft faces
// the old entrance to the pagoda. No new object on the south stair axis.
house('chime','塔西·钟经阁',159.35,-229.04,1,10.15,9.34,11.53,3.67,.77,'RDR','WDW','chimes/shelves/bell','WRW RRR','loft')
house('seal','西院·请印小门',146.9,-236.85,3,6.32,4.56,4.3,2.02,.55,'WDW','RDO','seal books','','gate')
house('canon','河街·校经长轩',158.8,-238.56,3,4.52,10.45,4.89,2.25,.18,'D','D','books','','gallery')
house('paper','寺前·洒金笺铺',166.31,-171.83,2,7.58,3.93,3.97,1.74,0,'CDW','BWB','paper stamp')
house('cord','南巷·彩绳穿堂',216.48,-174.85,1,6.93,5.5,4.25,2.15,.42,'ODC','BDW','knots silk')
house('sandals','南巷·换履棚',215.82,-167.55,1,3.46,9.1,3.85,1.68,.07,'D','D','shoes','','gallery')

// North bank lanes end at the existing towpath. The release basins
// are movable glazed vessels. They have no terrain or water mask.
house('vow','放生院·愿文廊',145.2,-318.12,2,15.87,4.59,4.19,1.77,.28,'WODOR','BWDWB','books seal','','gate')
house('reed','放生院·编篓间',152.14,-309.82,2,4.71,6.7,4.21,2.28,.53,'D','D','basket')
house('rinse','放生院·净钵亭',143.44,-302.47,1,5.6,5.8,4.38,2.31,.95,'D','D','basin','','porch')
house('release','放生院·护生水阁',138.84,-291.55,2,9.14,8.42,7.43,2.74,.83,'RDO','WDW','urn/net','RRR','loft')
house('creel','放生院·收篓廊',165.69,-298.29,3,4.52,12.38,4.05,1.61,.12,'D','D','net','','gallery')
house('lotus','五丈河北·折莲作',170.93,-278.78,2,7.41,5.81,4.56,2.28,.39,'WDO','WDW','flowers silk')
house('float','五丈河北·莲舟亭',178.61,-271.41,3,4.24,9.65,4.03,1.56,.23,'D','D','boat','','porch')

// East side of the pack street, opposite the old lamp gallery.
house('scent','驮街·合香肆',235.14,-260.64,3,9.31,4.41,4.21,2.07,.32,'CDO','WWB','incense pestle')
house('token','驮街·香会筹铺',235.98,-249.98,3,5.72,5.81,4.43,2.58,.72,'D','D','tally')
house('rope','驮街·束幡廊',235.68,-271.9,3,7.23,5.11,3.85,1.78,0,'ODW','BDO','knots paper')
house('oil','驮街·添油间',236.26,-219.48,3,4.12,5.65,4.38,2.1,.49,'D','B','urn')
house('sandal','驮街·檀屑筛房',239.66,-209.02,2,4.75,4.08,3.86,1.88,.65,'D','D','pestle')
house('pouch','南桥·佩香楼',236.42,-177.41,3,9.68,6.37,7.54,2.47,.41,'WDC','WWB','silk/knots','WRW','shop')
house('leaf','南桥·粽叶摊屋',242.38,-186.24,3,3.53,7.47,3.72,1.56,.24,'D','D','basket')
house('tea','南桥·候渡香茶亭',265.13,-182.97,3,3.48,6.29,4.39,2.02,.51,'D','D','tea','','porch')

// The alms kitchen is served through two gates from the north road.
house('alms','斋院·分签门',296.05,-370.67,0,10.63,5.46,5.08,2.38,.55,'WDR','RDO','tally bench','','gate')
house('meal','斋院·五间供斋堂',303.75,-379.5,0,23.8,5.98,5.75,3.09,.7,'WODOW','BWWWB','bowls rice','','hall')
house('pot','斋院·饭釜楼',310.99,-370.23,0,10.51,5.53,7.3,2.56,0,'ODC','WDW','kettle/rice','WWR','kitchen')
house('salt','东斋·调味间',257.75,-206.31,3,7.29,6.42,4.78,2.08,.21,'CDO','WDB','urn pestle')
house('gruel','东斋·粥饭房',267.3,-207.55,3,4.78,7.42,4.57,2.35,.53,'D','B','kettle','','kitchen')
house('slice','东斋·切菜作',295.17,-321.68,1,5.57,9.86,4.01,1.85,.11,'D','D','greens')
house('steam','东斋·蒸笼廊',309.55,-321.68,1,5.53,12.12,4.39,2.19,.25,'D','D','steamer','','gallery')
house('herb','东斋·菜蔬肆',285.16,-286.37,1,5.14,12.05,4.23,1.85,.34,'D','D','basket')
house('tofu','东斋·豆腐作',298.8,-286.37,3,5.02,9.74,3.96,1.79,0,'D','D','mill')

// Pilgrims' lodgings. The west alley bends between guest rooms,
// a wash yard, a linen court and a quiet room facing the bank.
house('lamp','香会街·剪烛铺',312.34,-275.07,1,10.13,7.41,4.68,2.38,0,'WDC','BBW','candles knots')
house('key','客巷·寄包过楼',314.45,-260,1,9.15,5.91,7.18,2.39,.4,'CDW','WDW','chest/book','RRW','shop')
house('mat','客巷·客席间',300,-248.47,1,7.45,8.45,4.57,2.37,.63,'WDW','BWB','mat chest','','home')
house('pillow','客巷·安枕楼',313.09,-248.47,1,9.42,8.03,7.67,2.86,.48,'RDC','WDB','tea/bed','WWR','home')
house('bath','客巷·濯尘屋',311.08,-237.57,1,7.66,8,4.68,2.35,.15,'WDW','BWB','basin chest','','home')
house('quilt','客巷·缉被作',310.61,-226.96,1,8.86,9.64,7.62,2.73,0,'ODW','WDB','silk/bed','RWW','home')
house('dry','客巷·晾衣轩',311.42,-214.59,1,10.74,8.87,4.29,1.89,.26,'RODOR','BWDOB','rack mat','','gallery')
house('host','净舍·知客楼',313.55,-198.19,1,13.23,7.35,7.96,2.81,.71,'CWDOW','BWDWB','book/tea','WWRRW','loft')
house('sleep','净舍·北窗卧房',300.82,-197.93,1,11.96,7.43,4.37,2.21,0,'WDW','BDW','bed mat','','home')
house('still','净舍·临水静室',287.48,-199.53,1,9.05,9.28,7.84,3.3,.86,'WDW','BBB','shelves/censer','RRW','loft')
house('settle','寺前商巷·赁席前楼',314.66,-170.73,1,10.27,5.88,7.32,2.64,.34,'CDR','BDW','tally/mat','RWW','shop')
house('stove','寺前商巷·素饼灶',303.01,-174.42,2,11.46,5.38,4.44,1.94,0,'CODWC','BBDWB','oven steamer','','kitchen')
house('gift','寺前商巷·回礼屋',292.04,-167.51,1,5.14,5.88,4.15,1.9,.44,'D','D','box')
house('rest','寺前商巷·家客卧楼',304.19,-166.3,1,5.44,10.15,7.55,2.69,.42,'D','D','chest/bed','W','home')

// Paving stops at the existing streets. Bridge decks, old courtyards and
// approach steps used by the guides keep their original ground treatment.
function line(key,width,...points){
  for(let i=1;i<points.length;i++){
    const segment=[...points[i-1],...points[i]]
    const id='pagoda-quarter/'+(width?'path/':'wall/')+key+'/'+i
    if(width){
      segment.push(width)
      segment.id=id
      pagodaQuarterPaths.push(segment)
    }else{
      Object.assign(segment,{id,side:segment[0]===segment[2]?1:0})
      pagodaQuarterWalls.push(segment)
    }
  }
}
line('seal',1.78,[143.32,-236.85],[144.35,-236.85])
line('scripture',1.7,[149.45,-236.85],[151.81,-236.85],[151.81,-238.56],[153.32,-238.56])
line('chime',1.72,[164.28,-238.56],[166.78,-238.56],[166.78,-229.04],[164.28,-229.04])
line('tower',1.37,[166.78,-229.04],[165.86,-225.4],[165.86,-220.38],[165.36,-216.5],[165.36,-210.3])
line('paper',1.44,[166.31,-174.05],[166.31,-175.18])
line('cord',1.14,[219.5,-174.85],[221.38,-174.85],[221.38,-167.55],[220.64,-167.55])
line('sandals',1.44,[211.02,-167.55],[210.12,-167.55])
line('vow',1.69,[145.2,-321.45],[145.2,-320.66])
line('reed',1.16,[145.2,-315.57],[145.2,-314.72],[152.14,-314.72],[152.14,-313.45])
line('wash',1.55,[152.14,-306.2],[152.14,-302.47],[146.59,-302.47])
line('basin',1.48,[140.3,-302.47],[139.22,-302.47],[139.22,-297.95],[138.84,-297.95],[138.84,-296.01])
line('nets',1.39,[152.14,-302.47],[154.62,-302.47],[154.62,-298.29],[159.24,-298.29])
line('lotus',1.25,[172.13,-298.29],[173.13,-298.29],[173.13,-295.05],[172.12,-294.4],[172.12,-284.2],[170.93,-284.2],[170.93,-281.94])
line('float',1.36,[170.93,-275.62],[170.93,-271.41],[173.54,-271.41])
line('rope',1.54,[231.84,-271.9],[232.88,-271.9])
line('scent',1.59,[231.76,-260.64],[232.69,-260.64])
line('token',1.39,[231.82,-249.98],[232.84,-249.98])
line('oil',1.53,[231.86,-219.48],[233.19,-219.48])
line('sandal',1.32,[239.66,-211.17],[239.66,-212.35],[236.48,-212.35])
line('pouch',1.48,[231.8,-177.41],[232.99,-177.41])
line('leaf',1.41,[231.87,-186.24],[238.37,-186.24])
line('tea',1.24,[259.72,-182.97],[261.74,-182.97])
line('alms',1.84,[296.05,-365.89],[296.05,-367.68])
line('meal',1.57,[296.05,-373.66],[296.05,-374.98],[310.99,-374.98],[310.99,-373.26])
line('hall',1.87,[303.75,-374.98],[303.75,-376.25])
line('pot',1.68,[310.99,-367.2],[310.99,-365.99])
line('salt',1.32,[252.48,-206.31],[254.29,-206.31])
line('gruel',1.28,[261.21,-206.31],[262.43,-206.31],[262.43,-207.55],[263.34,-207.55])
line('steam',1.61,[318.91,-321.68],[315.86,-321.68])
line('slice',1.6,[303.25,-321.68],[300.36,-321.68])
line('herb',1.4,[277.92,-286.37],[278.88,-286.37])
line('tofu',1.77,[291.44,-286.37],[293.67,-286.37])
line('lamp',1.72,[318.69,-275.07],[316.31,-275.07])
line('key',1.69,[318.76,-260],[317.68,-260])
line('mat',1.62,[304.48,-248.47],[308.82,-248.47])
line('pillow',1.67,[317.36,-248.47],[318.81,-248.47])
line('bath',1.51,[318.69,-237.57],[315.35,-237.57])
line('quilt',1.61,[318.71,-226.96],[315.68,-226.96])
line('dry',1.84,[318.66,-214.59],[316.13,-214.59])
line('host',1.68,[318.55,-198.19],[317.48,-198.19])
line('sleep',1.53,[309.62,-198.19],[307.19,-198.19],[307.19,-197.93],[304.8,-197.93])
line('still',1.63,[296.85,-197.93],[294.88,-197.93],[294.88,-199.53],[292.37,-199.53])
line('settle',1.64,[317.86,-170.73],[319.23,-170.73])
line('rest',1.15,[311.46,-170.73],[310.54,-170.73],[310.54,-166.3],[309.52,-166.3])
line('gift',1.32,[298.86,-166.3],[297.21,-166.3],[297.21,-167.51],[295.25,-167.51])
line('stove',1.16,[294.28,-178.49],[303.01,-178.49],[303.01,-177.37])

line('west',0,[151.96,-234.85],[151.96,-232.53])
line('outer',0,[141.88,-241.79],[151.38,-241.79])
line('bell',0,[153.05,-230.88],[153.05,-224.22])
line('ritual',0,[134.85,-320.07],[134.85,-316.33])
line('screens',0,[145.85,-297.84],[145.85,-295.01])
line('lotus',0,[167.72,-303.51],[172.96,-303.51])
line('north',0,[290.19,-382.48],[290.19,-376.24])
line('refectory',0,[317.66,-382.03],[317.66,-375.91])
line('screen',0,[303.31,-373.15],[303.31,-368.61])
line('leaf',0,[254.33,-186.95],[259.82,-186.95])
line('market',0,[292.27,-290.66],[300.21,-290.66])
line('spice',0,[307.74,-267.48],[316.68,-267.48])
line('linen',0,[304.05,-242.62],[304.05,-238.37])
line('inner',0,[306.44,-204.52],[306.44,-199.98])
line('window',0,[306.44,-196.07],[306.44,-191.04])
line('lodge',0,[294.13,-204.44],[294.13,-201.11])
line('garden',0,[287.33,-193.31],[291.4,-193.31])
line('quiet',0,[297.87,-190.07],[304.58,-190.07])
line('south',0,[286.76,-171.61],[286.76,-166.33])

export function pagodaQuarterDaylight(field){
  for(const l of pagodaQuarterLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...quarterPoint(l,0,t*l.d/2),c*t,s*t,l.pitch-.42,-l.w/2,l.w/2)
  }
}

const bounds=pagodaQuarterLots.map(l=>[l.x,l.z,(l.side%2?l.roof.hd:l.roof.hw)+.52,
  (l.side%2?l.roof.hw:l.roof.hd)+.52])
for(const [x,z,a,b,w=.64] of [...pagodaQuarterPaths,...pagodaQuarterWalls])
  bounds.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.35,(Math.abs(z-b)+w)/2+.35])
export function pagodaQuarterClearing(x,z){
  if(x<130||x>321||z< -385||z> -161)return false
  for(const [a,b,w,d] of bounds)if(Math.abs(x-a)<w&&Math.abs(z-b)<d)return true
  return false
}

export const pagodaQuarterWalks=quarterVisits(pagodaQuarterLots,quarterPoint)
