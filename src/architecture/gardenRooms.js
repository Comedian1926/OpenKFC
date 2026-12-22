import {table,porcelain,teaService,branch} from './shops.js'
import {scroll} from '../capital/zhouPaper.js'
import {volumes} from './sanctuary.js'

// These activities are an original allocation of the four existing bays.
export const pavilions=['调弦','对弈','插花','临画']
const black=0x321d18,gold=0xd9a256,red=0x7b2e20,celadon=0x89ac91,ivory=0xe8d5ab
const sides=[-1,1]
function zither(m,x,y,z){
  for(const s of sides){
    m.box(x+s*.48,y+.028,z,.048,.056,.141,black)
    m.box(x+s*.61,y+.107,z,.033,.058,.208,gold)
  }
  m.box(x,y+.081,z,1.32,.081,.192,black)
  for(let k=-3;k<=3;k++)m.box(x,y+.138,z+k*.022,1.24,.004,.004,ivory)
  for(let k=0;k<13;k++)m.box(x+.568*Math.sin((k-6)*.216),y+.123,z-.084,.014,.006,.014,gold)
}
function go(m,x,y,z){
  m.box(x,y+.043,z,.69,.086,.69,0xc99150)
  for(let k=-9;k<=9;k++){
    m.box(x,y+.087,z+k*.035,.634,.002,.002,black)
    m.box(x+k*.035,y+.087,z,.002,.002,.634,black)
  }
  for(const s of sides){
    m.lathe(x+s*.548,y,z+s*.164,[[.084,0],[.127,.085],[.112,.144],[.091,.144],[0,.097]],red,'wood',16)
    const stone=(a,b,h)=>m.lathe(a,h,b,[[.015,0],[.016,.008],[.01,.013],[0,.014]],s<0?black:ivory,'detail:glaze',10)
    for(let k=0;k<9;k++){
      const a=x+s*.548+.054*Math.cos(k*.7),b=z+s*.164+.054*Math.sin(k*.7)
      stone(a,b,y+.125)
    }
    for(const [a,b] of [[6,6],[5,4],[-6,5],[-5,6],[-5,4],[-4,4],[5,-3],[3,-4]])stone(x+s*a*.035,z+s*b*.035,y+.088)
  }
}
function flower(m,x,y,z,seed){
  porcelain(m,x,y,z,.189,.484,celadon)
  branch(m,x,y+.411,z,.911,seed)
}
export function fitGarden(name,i,levels,m,block){
  const {floor:y,w,d}=levels[i]
  const put=(x,z,a,b,h,draw)=>block?block(x,z,a,b,y+h,y):draw()
  function desk(x,z,activity){
    put(x,z,2.52,1.06,activity==='插花'?2.36:1.23,()=>{
      const h=table(m,x,y,z,2.52,1.06,activity==='茶')
      if(activity==='调弦')zither(m,x,h,z)
      if(activity==='对弈')go(m,x,h,z)
      if(activity==='茶')teaService(m,x,h,z)
      if(activity==='插花'){
        flower(m,x-.48,h,z,62+i)
        porcelain(m,x+.191,h,z+.18,.151,.376,ivory)
        porcelain(m,x+.682,h,z-.09,.22,.34,0x4d5644)
      }
      if(activity==='临画'){
        m.box(x-.18,h+.007,z,1.246,.014,.786,ivory,'fibrePaper')
        for(const s of sides)m.beam([x-.18+s*.63,h+.033,z-.441],[x-.18+s*.63,h+.033,z+.441],.062,.062,gold)
        m.beam([x+.13,h+.026,z+.15],[x+.33,h+.026,z-.18],.019,.019,black)
        volumes(m,x+.82,h,z,3,0x3c5a62)
      }
    })
    if(activity!=='插花')for(const s of activity==='对弈'?sides:[1]){
      const b=z+s*1.008
      put(x,b,.68,.424,.457,()=>{
        for(const j of sides)m.box(x+j*.246,y+.196,b,.082,.392,.355,black)
        m.box(x,y+.409,b,.68,.074,.424,red)
        m.box(x,y+.448,b,.607,.019,.368,0xba7838)
      })
    }
  }
  function panel(x,z,n){
    put(x,z,3.61,.48,2.86,()=>{
      for(let k=-1;k<=1;k++){
        const a=x+k*1.16
        m.box(a,y+1.506,z,1.16,2.614,.086,black)
        scroll(m,a,z+.054,y+1.534,1.043,2.368,(k+4+n)%3)
        for(const s of sides)m.box(a+s*.545,y+1.454,z+.044,.051,2.81,.071,gold)
        m.box(a,y+.108,z,.263,.216,.48,red)
      }
    })
  }
  if(pavilions.includes(name)){
    const j=pavilions.indexOf(name)
    panel(0,-2.661,j)
    desk(j%2?3.48:-3.48,-.56,name)
    desk(j%2?-3.48:3.48,.165,['茶','临画','调弦','插花'][j])
    return
  }
  const palace=name==='延福宫'
  for(const s of sides){
    const x=w*.333*s
    if(palace)panel(x,-d*.35,i+(s>0?1:0))
    desk(x,palace?-.96:0,palace?(i?(s>0?'临画':'调弦'):(s>0?'茶':'对弈')):(i?(s>0?'调弦':'茶'):(s>0?'临画':'插花')))
    if(palace)desk(x,d*.263,s>0?'插花':'茶')
  }
  if(!palace&&i&&m)for(const k of [-1,0,1])scroll(m,k*1.26,-d*.5+.42,y+1.689,1.09,2.36,k+1)
  if(palace&&!i){
    panel(0,-2.22,2)
    desk(0,-1.06,'调弦')
  }
}
