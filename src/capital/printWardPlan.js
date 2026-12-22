import {facing,yawOf} from './bearing.js'
import {printVisits} from './printWardVisits.js'

export const printWardLots=[],printWardPaths=[],printWardWalls=[]
export function printPoint(l,u,v){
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
  const id='print-ward/'+key,balcony=frame==='inn'
  if(balcony)roof.hd+=1.4
  // Reuse the prototype for repeated structural layouts regardless of finish or dimensions.
  const transverse=levels>1&&d<8&&!rear.includes('D')
  const prototype=['print',frame,front,rear,...upper,transverse?'cross':'long'].join('/')
  printWardLots.push({id,key,name,prototype,balcony,use:key,frame,x,z,side,yaw:yawOf({side}),
    w,d,h,bays,pitch,grid,over,roof,front,rear,upper,formal,through:rear.includes('D'),
    rooms,deck,levels,transverse})
}

// Inferred book trade outside Tianqing Temple. Keep the old western approach,
// the five occupied courts and the R15 view from the library free of new roofs.
house('grain','西街·梨木选板棚',106.07,187.8,1,11.6,3.03,3.74,1.43,.14,'RCDOR','BWBWB','planks bench','','porch')
house('cut','西街·双窗刻版房',124.8,207.64,3,7.21,9.22,7.56,2.62,.34,'WDC','BDW','cut/shelves','BBW')
house('ink','西街·研墨井屋',102.76,230.12,1,4.68,9.25,4.32,2.08,.74,'D','B','inkstone','','home')
house('proof','西街·长案校样廊',120.51,247.6,3,15.45,3.24,4.21,1.72,.21,'WCDOW','WRBRW','proof books','','gallery')
house('press','南巷·刷印院',150.91,227.7,0,12.16,6.64,7.64,2.76,.47,'CWDRC','BWBWB','brush/shelves','WRWRW')
house('fold','南巷·折页舍',137.1,240.94,2,9.53,3.72,4.13,1.55,0,'CDW','WBW','fold seal')
house('glue','树下·熬糊间',121.81,279.49,3,12.84,5.31,4.68,2.06,0,'RWDOC','BBWWB','kettle basin','','kitchen')
house('trim','树下·裁纸铺',130.3,266.71,2,9.85,3.51,3.91,1.48,.12,'ODC','BBB','cut paper')
house('cloth','树下·裱绢廊',144.15,266.26,2,11.53,3.48,3.62,1.44,.33,'RODOR','BWWWB','rack silk','','gallery')
house('bind','南巷·蝴蝶装作院',184.12,271.6,2,7.92,11.33,7.85,2.95,.69,'CDW','WDB','bind/books','RWW','loft')
house('ties','南巷·帙带铺',207.38,256.42,0,12.71,3.54,4.1,1.89,.16,'CODWC','WBBBW','knots box')
house('store','南巷·过院版库',220.23,270.81,2,8.26,9.3,7.57,2.85,0,'BDW','BDB','planks/chest','WBW','home')
house('case','南巷·经匣小屋',220.23,284.01,2,6.51,5.54,4.49,2.35,.56,'WDR','BWW','chest seal','','home')

// Continue past the last old rice counter, then fork off the freight walk.
// No apron extends into the river or into the tree row at the bend.
house('stone','东街·碑样拓室',187.36,209.47,1,7.49,5.13,4.88,2.31,.83,'ODW','BBW','rubbing inkstone','','porch')
house('mount','东街·托裱楼',193.34,241.66,2,9.76,6.47,7.25,2.05,.36,'CDR','WBW','mount/rack','RRW')
house('hang','东街·悬拓棚',212.81,234.68,0,3.82,14.32,3.85,1.41,.13,'D','W','dry','','gallery')
house('wash','河曲·洗刷亭',228.54,189.64,0,5.32,6.31,4.09,2.54,.97,'D','R','basin','','porch')
house('folio','河曲·收帖楼',262.11,209.93,2,8.76,11.89,7.91,3.23,.61,'WRDWC','BCDRW','proof/chest','RWWRR','loft')

// East bridge head. The rear door continues through the key room to the
// western lane. The high gallery opens east above the bend of the street.
house('inn','东桥·临街挑廊客楼',304.32,152.31,1,14.96,9.1,11.18,3.64,.77,'CWDOR','WWDBW','tally/bed/tea','WWRWW RROWR','inn')
house('key','东桥·交牌门房',293.57,152.31,1,8.68,4.65,4.39,2.19,.67,'CDR','RDO','chest shoes','','gate')
house('tea','东桥·迎客茶棚',323.16,157.1,3,6.48,4.15,3.88,1.71,.23,'RDC','BWR','tea','','porch')
house('bag','河背·寄囊所',286.34,137.16,3,10.49,4.6,4.2,1.73,0,'CDO','BWB','basket chest')
house('dry','河背·凉纸长廊',286.41,123.61,3,11.44,4.77,4.01,1.82,.41,'RRDOR','WBWRB','dry mat','','gallery')
house('packs','河背·裹书铺',286.4,98.14,3,10.93,4.73,4.29,2.14,.27,'WDC','WBB','bind box')
house('rest','河背·歇脚亭',286.45,86.26,3,6.83,4.59,3.94,2.37,.93,'RDR','WRB','bench tea','','porch')
house('register','客巷·录名穿房',296.01,110.06,3,6.27,9.87,7.32,2.26,.17,'WDC','WDR','books/bed','BRW','home')
house('lodge','客巷·双进卧楼',310.82,110.06,1,6.64,10.86,7.6,2.94,.6,'WDW','BDB','shoes/bed','WWR','loft')
house('bath','北里·浴室前厅',333.91,113.76,3,5.3,11.64,4.55,2.11,0,'D','D','basin mat','','home')
house('bed','北里·赁席院',347.82,113.76,3,5.04,9.75,4.27,1.95,.3,'D','B','bed','','home')
house('gate','北里·素宿门楼',361.15,137.54,0,8.26,10.52,7.78,2.88,.71,'RDC','WDW','tally/tea','RRR','gate')
house('quilt','北里·晒被堂',361.15,123.1,0,8.33,9.12,4.58,2.18,.25,'RDR','BDR','rack bed','','gallery')
house('quiet','北里·静读小阁',361.15,107.69,0,8.24,11.44,7.82,3.31,.83,'WDW','BBB','shelves/proof','WRW','loft')

// Paving stops at the existing streets. Bridge decks, old courtyards and
// approach steps used by the guides keep their original ground treatment.
function line(key,width,...points){
  for(let i=1;i<points.length;i++){
    const segment=[...points[i-1],...points[i]]
    const id='print-ward/'+(width?'path/':'wall/')+key+'/'+i
    if(width){
      segment.push(width)
      segment.id=id
      printWardPaths.push(segment)
    }else{
      Object.assign(segment,{id,side:segment[0]===segment[2]?1:0})
      printWardWalls.push(segment)
    }
  }
}
// Ends are surveyed kerb positions. Only pave as far as the apron, leaving
// the old street surface continuous even when an itinerary crosses it.
function path(key,end,sign=1,width=1.68){
  const l=printWardLots.find(o=>o.key===key)
  const [x,z]=printPoint(l,0,sign*(l.d/2+.24))
  line(key+(sign<0?'-back':''),width,[x,z],l.side%2?[end,z]:[x,end])
}
path('grain',108.36)
path('cut',117.65)
path('ink',108.45)
path('proof',117.64)
path('fold',237.87)
line('press',1.67,[150.91,231.26],[150.91,234.17],[148.18,234.17])
path('glue',117.66)
path('trim',263.63)
path('cloth',263.65)
path('bind',263.58)
path('ties',259.26)
path('store',263.33)
path('store',281,-1)
path('stone',191.03)
path('mount',237.2)
line('hang',1.58,[199.12,243.34],[212.81,243.34],[212.81,242.08])
path('wash',196.52)
path('folio',196.42)
path('folio',219.48,-1)
path('inn',311.94,1,1.95)
path('inn',296.14,-1,1.99)
line('keys',1.7,[291,152.31],[288.8,152.31],[288.8,145.12],[282.55,145.12])
path('tea',320.06)
for(const key of ['bag','dry','packs','rest'])path(key,282.38)
path('register',282.41)
path('register',305.15,-1)
path('lodge',319.44)
path('bath',325.52)
path('bath',342.7,-1)
path('gate',144.96)
path('gate',127.9,-1)
path('quilt',113.65,-1)
line('carve',0,[130.9,204.38],[130.9,210.89])
line('proof',0,[119.52,237.99],[123.06,237.99])
line('press',0,[158.78,223.57],[158.78,231.24])
line('ties',0,[215.7,254.2],[215.7,258.66])
line('case',0,[215.3,279.53],[215.3,287.6])
line('store',0,[225.17,276.89],[225.17,287.32])
line('folio',0,[255.97,201.91],[255.97,216.92])
line('inn',0,[293.48,143.19],[305.68,143.19])
line('porch',0,[298.01,161.41],[308.22,161.41])
line('key',0,[290.33,158.02],[296.7,158.02])
line('register',0,[303.2,106.44],[303.2,108.54])
line('lodge',0,[303.2,111.56],[303.2,113.77])
line('bath',0,[341.29,114.98],[341.29,116.94])
line('quilt',0,[357,129.87],[359.48,129.87])
line('bed',0,[354.49,111.27],[354.49,116.82])

export function printWardDaylight(field){
  for(const l of printWardLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...printPoint(l,0,t*l.d/2),c*t,s*t,l.pitch-.42,-l.w/2,l.w/2)
  }
}

const bounds=printWardLots.map(l=>[l.x,l.z,(l.side%2?l.roof.hd:l.roof.hw)+.52,
  (l.side%2?l.roof.hw:l.roof.hd)+.52])
for(const [x,z,a,b,w=.64] of [...printWardPaths,...printWardWalls])
  bounds.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.35,(Math.abs(z-b)+w)/2+.35])
export function printWardClearing(x,z){
  if(x<70||x>459||z<80||z>480)return false
  for(const [a,b,w,d] of bounds)if(Math.abs(x-a)<w&&Math.abs(z-b)<d)return true
  return false
}

export const printWardWalks=printVisits(printWardLots,printPoint)
