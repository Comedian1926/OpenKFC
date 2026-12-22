import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {datum} from './relief.js'
import {horseRamps} from './barbicanPlan.js'

const block=0x96918a,ash=0x746d65,paving=0xb6a38b,red=0x913927
// The high platform straddles the inner merlons. A short return falls to
// the patrol walk and leaves a continuous outer lane along the wall.
export function buildHorseRoads(root,props,palette,solid){
  for(const {name,foot,head,lane,turn,crest,point,u,v,x,z,yaw} of horseRamps){
    const m=meshWriter(palette),n=meshWriter(palette)
    const base=datum(...point(turn,0)),offset=datum(...point(foot,lane))-base+.025
    const length=head-foot,rise=(crest-offset)/length
    const axis=[u,v],normal=[-v,u],floor=a=>offset+rise*(a-foot)
    function hit(a,b,w,d,h,slope=0,cross=false,min=-1){
      const [x,z]=point(a,b)
      solid.push({x,z,axis:cross?normal:axis,w:w/2,d:d/2,h,slope,min,shift:base-datum(x,z)})
    }
    // One plane for the full run. Project the side UVs in metres so that
    // the brick courses stay level under the rising edge of the road.
    function wedge(a,b,y,end,lo,hi,bottom){
      const L=b-a,D=hi-lo
      const left=[a,y,hi],right=[b,end,hi],back=[a,y,lo],far=[b,end,lo]
      const A=[a,bottom,hi],B=[b,bottom,hi],C=[a,bottom,lo],E=[b,bottom,lo]
      m.quad('stone',paving,left,right,far,back,[0,0,L*.44,D*.44])
      m.quad('masonry',block,A,B,right,left,[0,0,L/4,0,L/4,(end-bottom)/4,0,(y-bottom)/4])
      m.quad('masonry',block,E,C,back,far,[L/4,0,0,0,0,(y-bottom)/4,L/4,(end-bottom)/4])
      m.quad('masonry',ash,C,A,left,back,[0,0,D/4,(y-bottom)/4])
      m.quad('masonry',ash,B,E,far,right,[0,0,D/4,(end-bottom)/4])
    }
    wedge(foot,head,offset,crest,4.34,10.06,Math.min(offset,0)-.6)
    hit((foot+head)/2,lane,length,5.72,(offset+crest)/2,rise)
    m.box(turn,(crest-.8)/2,lane,6.6,crest+.8,5.72,block,'masonry')
    m.box(turn,crest-.135,3.8,6.6,.27,1.25,paving,'stone')
    hit(turn,6.62,6.6,6.88,crest)
    m.face(1,turn,0)
    wedge(-3.19,1.23,crest,9.03,-3.3,3.3,8.8)
    m.face(0)
    hit(turn,.98,4.42,6.6,(crest+9.03)/2,(crest-9.03)/4.42,true,8.8)

    // Stepped retaining piers, transverse traction strips and stone kerbs.
    const bays=Math.round(length/5.6)
    for(let i=1;i<=bays;i++){
      const a=foot+(length-1)*i/bays,h=floor(a)-.33
      m.box(a,(h-.48)/2,10.15,1.16,h+.48,.71,ash,'masonry')
      m.box(a,h,10.15,1.33,.24,.85,paving,'stone')
      hit(a,10.15,1.33,.85,h+.12)
    }
    const count=Math.floor(length/.83)
    for(let i=0;i<count;i++){
      const a=foot+(i+.5)*length/count
      n.box(a,floor(a),lane,.085,.046,4.95,ash,'stone')
    }
    for(const b of [4.6,9.8]){
      m.beam([foot,offset+.37,b],[head,crest+.37,b],.42,.78,block,'masonry',true)
      m.beam([foot,offset+.78,b],[head,crest+.78,b],.53,.14,paving,'stone',true)
      hit((foot+head)/2,b,length,.53,(offset+crest)/2+.86,rise)
    }
    for(const [a,b,w,d] of [[turn,9.8,6.6,.43],[turn+3.06,6.53,.43,6.14]]){
      m.box(a,crest+.38,b,w,.76,d,block,'masonry')
      m.box(a,crest+.8,b,w+.08,.14,d+.08,paving,'stone')
      hit(a,b,w+.08,d+.08,crest+.87)
    }
    for(const a of [head+.46,turn+2.74]){
      m.box(a,crest+2.51,9.49,.16,5.02,.16,ash)
      m.box(a,crest+4.76,9.49,1.46,.09,.1,ash)
      for(let i=-1;i<=1;i++)m.box(a+i*.39,crest+3.82,9.49,.38,i?1.68:1.99,.04,i?red:0xb18b50,'loom')
      hit(a,9.49,.18,.18,crest+5.02)
    }
    place(root,m.finish(name+'·登城马道'),x,base,z,yaw)
    place(props,n.finish(name+'·马道防滑石'),x,base,z,yaw)
  }
}
