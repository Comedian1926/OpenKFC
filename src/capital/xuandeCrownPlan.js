import {axis} from './scale.js'

// World coordinates. 《东京梦华录》卷一·大内 describes paired pavilions,
// painted rails and 朵楼. These proportions and the open wall-top bays
// are game designs fitted between the existing lodge and the two 阙亭.
export const crownWings=[-1,1].map(s=>({
  id:'xuande/'+(s<0?'west':'east'),name:(s<0?'西':'东')+'朵楼',
  x:s*22.7,z:axis.宣德门,w:7.54,d:4.68
}))

// The west return stair ends at |x|=16.92. Even the lower skirt and
// its hip tips stay outboard of that landing. Neither wing adds a door.
export const wingPosts=[-3.35,-1.26,1.26,3.35]
export const wingDepth=1.93
export const wingFloor=10.6
export const wingSkirt={hw:5.25,hd:3.58,eave:9.62,rise:wingFloor-9.62,
  collar:[crownWings[0].w/2,crownWings[0].d/2],wing:.57,tint:0x597974}
// The long ridge brings the inner chiwei into the sightline between
// the last shade walks. Keep the same overall height below the lodge.
export const wingRoof={hw:5.66,hd:3.82,eave:14.85,rise:2.85,
  hip:.39,wing:.97,sweep:.42,tint:0x577970,crown:true,cap:.293}

// The single main ridge follows the inset between the two swept ends of
// gate.blend. Travel evaluates this exact pitch through pitchTop.
export const xuandePitch={eave:18.45,rise:4.08,hip:1.36,hw:15.275,hd:5.125,wing:.948,sweep:.205,cap:.525}
