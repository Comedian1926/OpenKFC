// Original additions between the inner face of Xuande Gate and the
// audience compounds. Local Z uses the same datum as courtPlan.
export const forecourtLots=[
  ['west-watch','西仪楼',-72,-165,18,13,5,'watch'],
  ['east-watch','东仪楼',72,-165,18,13,5,'watch'],
  ['west-muster','西候朝堂',-81,-135,30,10,7,'muster',2],
  ['east-muster','东候朝堂',81,-135,30,10,7,'muster',2],
  ['west-register','西籍房',-119,-135,21,9,5,'register',2],
  ['west-guard','右卫直堂',-119,-165,24,10,5,'muster'],
  ['east-register','东籍房',128,-165,16,8,5,'register'],
  ['west-court','西班院正堂',-222,-129,36,12,9,'muster',2],
  ['east-court','东班院正堂',225,-128,36,12,9,'muster',2],
  ['west-record','西班文书房',-184,-128,20,9,5,'register',2],
  ['east-record','东班文书房',195,-126,15,8,3,'register',2],
  ['east-guard','左卫直堂',173,-163,25,10,7,'muster'],
  ['west-relay','西传命房',-160,-167,17,8,5,'register']
].map(([id,name,x,z,w,d,bays,use,side=0])=>({id,name,x,z,w,d,bays,use,side}))

// Preserve the old cross street and both side gates. The stone walks go
// only as far as the first riser. The main axis is already paved.
export const forecourtPaths=[[-206,-149,112,5],[206,-149,112,5]]
for(const {x,z,d,side,use} of forecourtLots){
  const end=z+(side?-1:1)*(d/2+.5+(use==='register'?2:3)*.38)
  forecourtPaths.push([x,(end-149)/2,use==='register'?3.6:5.2,Math.abs(end+149)])
}

// Irregular bay spacing reserves the diagonal routes out of both side
// gates, and wide clear spans where the new hall stairs meet the gallery.
export const forecourtGalleries=[
  [-154,-157,-163,-167,-171,-175,-179,-181.5,-186.5,-191,-196,-201,-206,-211,-216,-219,-225,-229,-234,-238],
  [154,158,163,167,170,176,180,184,188,192,197,202,205,210,215,219,222,228,232,236]
]
