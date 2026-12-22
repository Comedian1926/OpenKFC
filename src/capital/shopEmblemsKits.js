import {meshWriter} from '../architecture/mesh.js'

const oak=0x553228,pear=0xa5673d,reed=0xd2a159,red=0xaa3925,blue=0x365770
const jade=0x407366,ivory=0xedd29c,ink=0x332825,both=[-1,1],tau=Math.PI*2

// Local zero is the tie at the end of the bracket. The little articles
// are carved shop samples, not luminous lanterns or text on new plaques.
function bracket(m,form,hand,rise){
  const y=-rise,end=form==='end'?1.126:1.065
  m.box(0,y-.032,.142,.111,.14,.104,oak)
  m.box(0,y,.221,.078,.07,.267,pear)
  m.beam([0,y-.079,.154],[0,y,.345],.046,.046,oak)
  m.beam([0,y,.337],[0,0,.628],.075,.065,pear)
  m.box(0,0,(end+.61)/2,.069,.066,end-.61,oak)
  for(const z of [.206,end-.052])m.box(0,z<.3?y:0,z,.088,.084,.032,reed)
  if(form==='end')return
  const w=form==='triple'?.731:.49
  m.box(hand*(w-.075)/2,0,.696,w+.075,.058,.061,pear)
  const foot=.435
  m.beam([0,y*(.628-foot)/(.628-.337),foot],[hand*.284,0,.696],.041,.042,oak)
  m.box(hand*(w-.04),0,.696,.043,.076,.079,red)
}

function loop(m,x,y,z,r,wire,color,spokes=false){
  const point=i=>[x+r*Math.cos(i*tau/12),y+r*Math.sin(i*tau/12),z]
  for(let i=0;i<12;i++){
    m.beam(point(i),point(i+1),wire,wire,color)
    if(spokes&&i%2===0)m.beam([x,y,z],point(i),.021,.019,pear)
  }
}
function tie(m,x,y,z=0){m.beam([0,-.016,0],[x,y,z],.014,.014,reed)}
function turn(m,x,y,r,h,color){
  m.lathe(x,y,0,[[.001,0],[r,0],[r,h],[.001,h]],color,'wood',8)
}
function vessel(m,kind){
  const [color,shape]={
    gourd:[0xcf8735,[[0,0],[.092,.023],[.131,.103],[.109,.169],[.054,.209],[.089,.263],[.078,.318],[.029,.35],[.024,.383],[0,.385]]],
    flask:[jade,[[0,0],[.082,.008],[.127,.104],[.129,.205],[.049,.263],[.041,.334],[.068,.351],[.049,.373],[0,.373]]],
    jar:[0x74402d,[[0,0],[.085,0],[.145,.17],[.13,.249],[.074,.291],[.087,.317],[0,.32]]],
    bell:[reed,[[.001,.058],[.159,.017],[.134,.085],[.115,.225],[.086,.271],[.026,.295],[0,.316]]],
    bowl:[jade,[[0,0],[.079,0],[.074,.05],[.145,.094],[.183,.202],[.161,.199],[.118,.117],[.001,.081]]],
    basket:[0xb1773d,[[0,0],[.106,0],[.164,.169],[.159,.192],[.134,.186],[.105,.082],[0,.04]]]
  }[kind]
  const y=-.462
  m.lathe(0,y,0,shape,color,'wood',10)
  if(kind==='bowl'||kind==='basket'){
    for(const s of both)tie(m,s*.145,y+.15)
    turn(m,0,y+.158,.171,.023,kind==='bowl'?ivory:reed)
    if(kind==='basket')for(let j=0;j<8;j++){
      const a=tau*j/8
      m.beam([.104*Math.cos(a),y,.104*Math.sin(a)],[.162*Math.cos(a),y+.17,.162*Math.sin(a)],.017,.018,reed)
    }
    return
  }
  tie(m,0,y+shape.at(-1)[1]-.025)
  if(kind==='bell'){
    turn(m,0,y+.057,.151,.021,pear)
    turn(m,0,y-.029,.038,.09,red)
  }else if(kind==='gourd'){
    turn(m,0,y+.193,.076,.032,red)
    for(const s of both)m.beam([0,y+.202,.061],[s*.086,y+.086,.117],.02,.015,red)
  }else{
    turn(m,0,y+.29,kind==='jar'?.092:.06,.032,red)
    if(kind==='flask'){
      m.beam([-.105,y+.12,0],[-.195,y+.29,0],.047,.048,jade,'wood',true)
      loop(m,.123,y+.217,0,.067,.027,pear)
    }else turn(m,0,y+.318,.072,.027,reed)
  }
}

function trade(m,kind){
  if(['jar','gourd','flask','bell','bowl','basket'].includes(kind))return vessel(m,kind)
  if(kind==='silk'||kind==='scroll'||kind==='spool'){
    for(const j of (kind==='spool'?[0]:[-1,0,1])){
      const x=.111*j,h=.315-.05*Math.abs(j),y=-.128-h+.022*j
      tie(m,x,y+h)
      const r=kind==='spool'?.098:.05
      turn(m,x,y,r,h,kind==='scroll'?ivory:[blue,red,jade][j+1])
      for(const a of [y-.012,y+h-.013])turn(m,x,a,r*(kind==='spool'?1.28:1.07),.025,kind==='scroll'?oak:reed)
      turn(m,x,y+h*.47,r+.003,.034,kind==='spool'?ivory:pear)
    }
  }else if(kind==='block'||kind==='folio'||kind==='tag'){
    const w=kind==='tag'?.193:.355
    for(const s of both)tie(m,s*w*.33,-.133)
    m.box(0,-.283,0,w,.319,.068,kind==='folio'?ivory:pear)
    for(const s of both){
      if(kind==='block'){
        m.box(0,-.283,s*.037,w-.042,.274,.013,ink)
        for(let j=-2;j<=2;j++)for(const t of both)
          m.box(j*.054,-.283+t*.061,s*.05,.022,.089-.009*Math.abs(j),.016,reed)
      }else if(kind==='folio'){
        m.box(0,-.283,s*.04,w+.014,.334,.015,blue)
        m.box(.102,-.241,s*.051,.052,.165,.008,ivory)
        for(let j=-2;j<=2;j++)m.box(-.159,-.283+j*.062,s*.05,.05,.012,.012,reed)
      }else m.box(0,-.33,s*.04,.102,.093,.013,red)
    }
  }else if(kind==='brush'){
    for(const j of [-1,0,1]){
      const x=j*.078,y=-.477+.056*Math.abs(j)
      tie(m,x,-.101)
      turn(m,x,y+.105,.023,-.193-y,pear)
      turn(m,x,y+.093,.032,.042,red)
      m.lathe(x,y,0,[[0,0],[.031,.063],[.028,.101]],ink,'wood',6)
    }
  }else if(kind==='coil'||kind==='wheel'){
    tie(m,0,-.126)
    loop(m,0,-.291,0,.17,.035,kind==='coil'?reed:oak,kind==='wheel')
    if(kind==='coil')loop(m,0,-.291,0,.125,.032,pear)
    else m.box(0,-.291,0,.067,.067,.098,red)
    for(const s of both)m.box(0,-.291+s*.15,0,.043,.077,.053,red)
  }else if(kind==='balance'){
    tie(m,0,-.136)
    m.beam([-.19,-.171,0],[.19,-.099,0],.035,.029,oak,'wood',true)
    for(const s of both)m.beam([-.137,-.16,0],[-.137+s*.077,-.395,0],.012,.012,reed)
    turn(m,-.137,-.416,.086,.024,reed)
    m.box(.142,-.186,0,.015,.155,.015,oak)
    turn(m,.142,-.34,.046,.089,ink)
  }else if(kind==='skewer'){
    for(const j of [-1,0,1]){
      const x=j*.103
      tie(m,x,-.11)
      m.box(x,-.291,0,.015,.376,.016,reed)
      for(let k=0;k<3;k++)m.box(x,-.17-k*.097+.018*j,0,.087,.08,.075,k%2?pear:red)
    }
  }else if(kind==='lute'){
    m.box(0,-.164,0,.039,.292,.04,oak)
    m.box(0,-.056,0,.077,.059,.063,red)
    for(const s of both){
      m.box(s*.035,-.103+s*.025,0,.05,.016,.019,ivory)
      for(const t of both){
        const outline=[[0,-.192],[.068,-.279],[.113,-.341],[.103,-.43],[.066,-.47],[0,-.487]]
        const at=(i,z)=>[s*outline[i][0],outline[i][1],z]
        for(let j=0;j<5;j++){
          const a=at(j,t*.033),b=at(j+1,t*.033),centre=[0,-.355,t*.033]
          m.quad('wood',reed,s===t?b:a,s===t?a:b,centre,centre)
          if(t===s)m.quad('wood',oak,a,b,at(j+1,-t*.033),at(j,-t*.033))
        }
        m.box(s*.012,-.257,t*.036,.006,.32,.008,ivory)
        m.box(s*.036,-.406,t*.038,.072,.026,.013,ink)
      }
    }
  }else if(kind==='parasol'){
    turn(m,0,-.478,.018,.47,oak)
    m.lathe(0,-.302,0,[[.21,0],[.15,.067],[.04,.134],[.001,.156]],red,'wood',10)
    for(let j=0;j<10;j++){
      const a=tau*j/10
      m.beam([0,-.152,0],[.211*Math.sin(a),-.304,.211*Math.cos(a)],.012,.013,reed)
    }
    turn(m,0,-.461,.025,.063,reed)
  }else if(kind==='shoe'){
    for(const s of both){
      const x=s*.082,y=-.47+(s+1)*.026
      tie(m,x,y+.273)
      m.box(x,y+.137,0,.12,.273,.046,ivory)
      m.box(x,y+.075,.036,.119,.154,.083,blue)
      m.box(x,y+.155,.042,.121,.026,.084,red)
    }
  }else if(kind==='comb'){
    for(const s of both)tie(m,s*.13,-.17)
    m.box(0,-.197,0,.377,.099,.052,red)
    m.box(0,-.18,0,.39,.026,.061,reed)
    for(let j=-5;j<=5;j++)m.box(j*.035,-.329,0,.018,.18,.035,ivory)
  }else if(kind==='fan'){
    tie(m,0,-.126)
    const pivot=[0,-.402,0],pt=i=>[.288*Math.sin(i*.21),-.402+.288*Math.cos(i*.21),.017*(i%2)]
    for(let j=-4;j<4;j++){
      const a=pt(j),b=pt(j+1)
      for(const s of both)m.quad('wood',j%2?red:reed,s>0?a:b,s>0?b:a,pivot,pivot)
      m.beam(pivot,a,.011,.012,oak)
    }
    turn(m,0,-.482,.023,.095,oak)
  }else if(kind==='steam'){
    for(const s of both)tie(m,.133*s,-.214)
    for(let j=0;j<3;j++){
      turn(m,0,-.44+j*.087,.157,.083,j===2?ivory:reed)
      turn(m,0,-.433+j*.087,.161,.015,pear)
    }
    m.box(0,-.16,0,.115,.041,.041,oak)
  }else if(kind==='fruit'||kind==='root'){
    for(const j of [-1,0,1]){
      const x=.114*j,y=-.48+.114*Math.abs(j)
      tie(m,x,y+.134)
      const shape=kind==='fruit'?[[0,0],[.075,.04],[.081,.113],[.036,.15],[0,.14]]:
        [[0,0],[.05,.075],[.055,.182],[0,.218]]
      m.lathe(x,y,0,shape,kind==='root'?ivory:j?red:reed,'wood',8)
      m.beam([x,y+.139,0],[x+.039,y+.242,.025],.039,.019,jade,'wood',true)
    }
  }else if(kind==='pouch'||kind==='knot'){
    tie(m,0,-.133)
    m.lathe(0,-.45,0,[[0,0],[.119,.021],[.148,.144],[.06,.262],[.098,.307],[0,.32]],kind==='knot'?red:blue,'wood',7)
    turn(m,0,-.202,.081,.038,reed)
    for(const s of both)loop(m,s*.076,-.177,.067,.055,.017,red)
  }else if(kind==='wine'){
    // Same atlas and pinned wind strip as nightFront. Reverse UVs on the
    // far face so the woven 酒 reads from both approaches.
    m.box(0,-.049,0,.348,.031,.036,pear)
    tie(m,0,-.05)
    m.hanging(([,y])=>(-.05-y)/.432,.14)
    for(const face of both)for(let j=0;j<8;j++){
      const at=(i,s)=>[s*.143,-.05-i*.054,.029*Math.sin(i*.95)+s*i*.002+face*.004]
      m.quad('damask',0xffffff,at(j+1,-face),at(j+1,face),at(j,face),at(j,-face),
        [.504,1-(j+1)/8,.746,1-j/8])
    }
    m.hanging()
  }else throw Error('Unknown shop sample '+kind)
}

// Small, shared wind-bound swallowtails. Only the unlettered half of the
// original damask is sampled. No material, atlas entry or lamp is added.
function ribbon(m){
  m.hanging(0,.125)
  for(const t of both)for(let i=0;i<5;i++){
    const at=(j,s)=>[t*(.049+.006*j)+s*.041,-j*(.058+.007*t)+.021*s*j/5,.019*Math.sin(j+t)]
    m.quad('damask',t>0?red:reed,at(i+1,-1),at(i+1,1),at(i,1),at(i,-1),[.02,.95-(i+1)*.18,.46,.95-i*.18])
  }
  m.hanging()
}

export function emblemKit(art,key){
  const m=meshWriter(art),[form,hand,rise]=key.split('/')
  if(hand)bracket(m,form,+hand,+rise)
  else if(key==='ribbon')ribbon(m)
  else trade(m,key)
  return m.finish('百业挑幌·'+key).children
}
