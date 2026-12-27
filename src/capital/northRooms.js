// Coordinates in the eight-metre front wall. Both households keep their
// original back rooms, right-hand work area and south-facing threshold.
export const northElevations={
  酱灶长屋:{
    door:-2.04,half:.88,head:2.41,recess:.38,posts:[-3.76,-.425,3.77],
    pier:-.425,wash:0xc29369,station:'oven',stationSize:[2.308,1.147,1.772],
    windows:[[-.051,1.276,1.28,2.298,'kitchen'],[1.606,3.424,1.04,2.35,'open']],
    lamps:[[2.34,2.59,2.06,0]],garden:1
  },
  竹灯门楼:{
    door:-.93,half:.87,head:2.568,recess:.94,posts:[-2.39,.53],
    pier:.53,wash:0xd3c2a1,station:'table',stationSize:[2.26,1.12,1.64],
    windows:[[-3.53,-2.523,1.03,2.565,'moon'],[.88,2.36,.97,2.57,'counter'],
      [2.558,3.516,1.268,2.57,'fan']],
    lamps:[[1.66,2.6,2.02,0]],garden:1
  }
}

// The lower eave is continuous over the kitchen. The tall house has two
// independent overhangs. Their planes also drive the travel height solver.
export function northPorch({front,posts,elevation:{door,half,recess}},emit){
  const cook=front==='酱灶长屋',edge=cook?2.893:2.846
  for(const x of posts)emit('post',x,3.89,.24,.24,edge,.084)
  for(const sign of [-1,1]){
    emit('reveal',door+sign*(half+.196),3.078,.244,.243,2.879,.087)
    emit('reveal',door+sign*(half+.088),3-recess+.06,.162,.16,2.843,.088)
  }
  if(cook){
    emit('pent',0,3.502,8.042,1.056,3.5,edge-.22)
    emit('beam',0,3.883,7.955,.212,edge-.067,edge-.288)
  }else{
    emit('gable',door,3.487,3.45,1.018,3.53,edge-.22)
    emit('pent',2.421,3.362,3.117,.761,3.5,2.756)
    emit('beam',door,3.851,3.19,.204,edge-.059,edge-.203)
  }
}
