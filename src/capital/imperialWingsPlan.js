import {axis} from './scale.js'
import {courtGates} from './courtPlan.js'

// 《东京梦华录》卷一·大内 (docs/rebuild/court-sources.md): the five
// openings, paired 阙亭, painted wood and glazed tiles are already here.
// These high timber canopies are a game interpretation of that vocabulary.
// All Z and eave levels are world metres. No upper decks or new doors.
const xuande=axis.宣德门,daqing=courtGates.find(([name])=>name==='大庆门')[2]
const forms=[
  // The south girder bridges the folded stair. Only its two ends touch
  // ground. The rear row fits between the handrail and the old 仪廊.
  {name:'宣德门夹阙',x:21.5,z:xuande-8.25,posts:[-7.75,-4.65,-1.55,1.55,4.65,7.75],
    depth:1.22,tie:15.3,bridge:true,
    skirt:{hw:10.85,hd:4.76,eave:20.85,rise:1.84,collar:[6.72,1.94],wing:1.14,tint:0x52736a},
    roof:{hw:9.86,hd:5.18,eave:25.68,rise:4.47,hip:.62,wing:1.32,sweep:.65,tint:0x567b73,cap:.293},fin:1.08},
  // The missing fourth bearing straddles the old north-south colonnade
  // at |x|=46. Mirror the post pattern, not just the origin.
  {name:'宣德门外翼披檐',x:42.3,z:xuande-7.82,posts:[-9,-4.5,0,4.5,9],
    depth:1.46,tie:9.95,skip:3,
    roof:{hw:11.34,hd:3.94,eave:12.88,rise:3.06,hip:.88,wing:.94,sweep:.31,tint:0x496e69,cap:.293}},
  // Behind the original gate and in front of the timekeepers' approaches.
  {name:'大庆门夹檐',x:22.95,z:daqing-5.13,posts:[-7.2,-4.32,-1.44,1.44,4.32,7.2],
    depth:1.38,tie:6.85,
    skirt:{hw:10,hd:4.24,eave:9.78,rise:1.43,collar:[6.12,1.65],wing:.83,tint:0x5e8075},
    roof:{hw:8.86,hd:4.35,eave:13.74,rise:3.65,hip:.76,wing:1.16,sweep:.51,tint:0x63857d,cap:.293},fin:.82}
]
export const imperialWingsPlan=forms.flatMap(form=>[-1,1].map(side=>({
  ...form,side,x:side*form.x,id:form.name+(side<0?'西':'东')
})))
