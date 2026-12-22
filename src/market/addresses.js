// These residents have permanent addresses. Their routes use the same lane
// clock as the crowd, but their names keep them out of the rotating ward pool.
// Stride is the travel in metres over one full cycle of the source clip.
export const neighbours=[
  {id:'han-citizen',name:'樊楼·斗笠村妇',kind:'woman',height:1.63,
    route:['x',-23.5,-15,-22.54,.52,1,1.12],phase:.19,stride:1.54,
    pitches:[[-20,-24.87,0,2]]},
  {id:'han-basket',name:'南门大街·背篓农妇',kind:'woman',height:1.59,
    route:['z',33,41.5,3.03,.43,1,.94],phase:.06,stride:1.49,pitches:[[6.26,37,0,1]]},
  {id:'han-healer',name:'同春堂·束发医者',kind:'man',height:1.71,
    route:['x',48,60,-25.45,.64,1,.94],phase:.18,stride:1.14,pitches:[[57,-27.68,0,5]]},
  {id:'han-minister',name:'开封府·长袍官员',kind:'man',height:1.76,
    route:['x',-70,-56,-47.8,.95,1,.89],phase:.14,stride:1.19},
  {id:'han-fisherman',name:'汴河南岸·短衣渔民',kind:'man',height:1.73,
    route:['x',-35,-12,17.09,.42,1,1.02],phase:.25,stride:1.38},
  {id:'chinese-ventor',name:'州桥·行商',kind:'man',height:1.69,point:{x:51.3,z:21.52,yaw:-2.83}},
  {id:'rice-farmer-in-conical-hat',name:'南门大街·捧秧稻农',kind:'man',height:1.72,point:{x:4.44,z:37.3,yaw:-1.94}},
  {id:'fisherman-with-fishing-net',name:'汴河南岸·提网渔夫',kind:'man',height:1.77,point:{x:-30.65,z:15.3,yaw:.26}},
  {id:'martial-arts-monk-character',name:'相国寺·持杖僧人',kind:'man',height:1.75,point:{x:43.6,z:-34.45,yaw:.5}},
  {id:'wuxia-fighter',name:'州桥·紫衣女侠',kind:'woman',height:1.68,point:{x:27.47,z:21.51,yaw:-2.66}},
  {id:'young-priestess',name:'相国寺·少女祭司',kind:'woman',height:1.03,point:{x:50.1,z:-34.1,yaw:-.32}}
]
