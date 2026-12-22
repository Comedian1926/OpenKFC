import {districts} from './cityCast.js'

export const modelURL=name=>new URL(`../market/library/${name}.glb`,import.meta.url)

export function manner(id,name){
  if(id==='cast11'||name==='御前侍卫'||name==='商队护卫')return 'guard'
  if(id==='cast10'||id==='cast12')return 'official'
  if(/老翁|老妇|拄杖|老僧|老儒|老侠/.test(name))return 'elder'
  if(id==='cast02'||/掌柜|马夫|船老大/.test(name))return 'middle'
  if(id==='cast01'||/青年|伙计|小二|传令/.test(name))return 'young'
  return 'civilian'
}
export const cityStreets=Object.fromEntries(districts.map(({id,title,cx,cz,roles},n)=>{
  const residents=roles.map(({name,height,rig})=>{
    const style=manner(id,name)
    const pace=({elder:.74,official:.87,middle:.93,young:1.06})[style]??1
    return [name,modelURL(name),height,rig,pace]
  })
  const routes=roles.map(({name},i)=>{
    const x=[-3.52,-2.17,-.81,.81,2.17,3.52][i]
    const k=(i+n)%6
    const key=manner(id,name)==='guard'?'look':['talk','nod','look','idle','present','nod'][k]
    const depth=cz===19||cz===-19?1.92:2.53
    return [
      [x,.23*Math.sin(i*2+n),key,1.45+.36*k,i^1],
      [x*1.04,depth+.08*k,k%2?'idle':'look',2.4+.13*k],
      [x,-depth,k%2?'talk':'nod',2.7+.16*k,i^1]
    ]
  })
  return [id,{cx,cz,span:4.9,name:title,residents,routes}]
}))
