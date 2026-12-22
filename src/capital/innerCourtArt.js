import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {courtFrame,innerFrames} from './innerCourts.js'

const ink=0x483027,wood=0x83432c,oak=0x865739,ash=0x908577,signs=[-1,1]

export function courtKit(art,k,near){
  const m=meshWriter(art)
  const spec=innerFrames[k],{eave:y,hw,hd,rise,set,posts}=spec
  tiledRoof(m,2*hw,2*hd,rise,near?'porch':'house',y,0,null,false,0,0,false,0,spec)
  const width=posts.at(-1)
  for(const s of signs){
    m.box(0,y-.29,set*s,hw*2-.49,.25,.22,ink)
    if(!near)continue
    m.box(0,y-.452,set*s,2*width+.23,.07,.123,wood)
    m.box(0,y-.326,set*s,2*hw-.54,.028,.234,0xaa834e)
    m.box(0,y-.038,set*s,2*hw-.39,.112,.146,oak)
    // Narrow purlins carry the inner slope. Keep the axial opening clear.
    m.box(0,y+.22,.79*s,2*width,.143,.148,ink)
    for(let i=-10;i<=10;i++){
      const u=i*(width-.07)/10
      m.beam([u,y-.173,s*(hd-.07)],[u,y+.24,s*.81],.088,.108,oak)
    }
  }
  for(const u of posts){
    m.box(u,y-.25,0,.17,.23,hd*2-.26,ink)
    if(near){
      m.box(u,y+.046,0,.14,.26,2.21,wood)
      for(const s of signs){
        m.beam([u,y-.914,s*set],[u,y-.34,s*(set-.59)],.117,.105,oak)
        m.box(u,y-.51,s*set,.37,.12,.32,wood)
        m.box(u,y-.16,s*set,.58,.135,.39,oak)
        m.box(u,y-.073,s*set,.71,.07,.254,ink)
      }
    }
  }
  function post(u,v){
    if(!near)return m.box(u,(y-.24)/2-.04,v,.226,y-.16,.226,wood)
    m.lathe(u,-.123,v,[[.174,0],[.174,.24],[.147,.272],[.15,.333],[.112,.351],[.113,y-.31],[.142,y-.27]],wood,'wood',10)
    m.lathe(u,-.119,v,[[.187,0],[.187,.258],[.144,.307],[.153,.355],[0,.355]],ash,'stone',10)
    m.box(u,.264,v,.237,.058,.237,ink)
  }
  function bench(u,v,l){
    m.box(u,.481,v,l,.098,.406,oak)
    for(const s of signs)m.box(u+s*l*.39,.205,v,.122,.5,.332,ink)
    if(near)m.box(u,.27,v,l-.25,.085,.077,wood)
  }
  function screen(u,v,l,h){
    m.box(u,.43,v,l,.9,.122,0x72412e)
    if(!near)return m.box(u,h-.073,v,l,.146,.132,ink)
    for(const a of [.13,.84,h-.088])m.box(u,a,v,l,.115,.155,ink)
    if(k===1){
      for(let i=-3;i<=3;i++)m.box(u+i*.39,.97,v,.053,.26,.063,oak)
      return
    }
    for(const s of signs){
      m.box(u+s*.628,1.793,v,.091,1.87,.118,wood)
      for(let i=1;i<5;i++)m.box(u+s*(.64+i*.16),1.79,v,.032,1.81,.063,oak)
    }
    for(const a of [1.14,2.41])m.box(u,a,v,l,.062,.091,wood)
    for(let j=-2;j<=2;j++)for(const s of signs){
      const a=Math.max(-.59,-.59+j*.39),b=Math.min(.59,.59+j*.39)
      m.beam([u+a,1.775+s*(a-j*.39),v],[u+b,1.775+s*(b-j*.39),v],.052,.046,oak)
    }
  }
  courtFrame(k,post,bench,screen)
  if(!k)for(const sign of signs){
    const u=1.55*sign
    if(near)silkLamp(m,u,y-.21,1.811,.84)
    else m.box(u,y-.65,1.811,.315,.48,.315,0xffdfab,'lantern')
  }
  return m.finish('宅院·'+spec.name+(near?'·近':'·远'))
}
