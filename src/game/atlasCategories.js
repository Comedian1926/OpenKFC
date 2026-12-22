// Destination numbers are shared with the travel shortcuts and saved routes.
export const atlasCategories=[
  {name:'城门宫府',short:'宫城',color:'#ffd180',places:[5,7,9,13,16,19,20,21]},
  {name:'街市商铺',short:'街市',color:'#ff9173',places:[3,4,8,26,30,36,37,38,39,40,41,42,43,44,45,46]},
  {name:'楼阁寺观',short:'楼阁',color:'#d2abff',places:[0,2,6,10,14,18,32,34,47]},
  {name:'水岸桥梁',short:'水岸',color:'#7abaff',places:[1,11,12,15,25]},
  {name:'坊巷民生',short:'坊巷',color:'#b4df83',places:[17,22,23,24,27,28,29,31,33,35]}
]
export const categoryOf=new Map(atlasCategories.flatMap(group=>group.places.map(i=>[i,group])))

// Each change also invalidates the minimap's cached marker layer.
export function toggleCategory(selected,group){
  if(!group)return new Set(selected.size===atlasCategories.length?[]:atlasCategories)
  const next=new Set(selected)
  if(next.has(group))next.delete(group)
  else next.add(group)
  return next
}
