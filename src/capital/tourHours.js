// Only the two towpaths use the low opening. The wall walk, nearby
// merchants and the aerial voyage share the place name, not this crossing.
const crossings=new Map([
  ['grand-walk/bian','南北栈'],
  ['bian-passage/outer-south','南栈'],
  ['bian-passage/outer-north','北栈']
])

export function tourGateHint(id){
  const bank=crossings.get(id)
  return bank?'东水门'+bank+'夜间落闸':''
}

// Use the actual lowered leaf, including its oblique orientation. A boat
// or walker can still be clearing the opening after the hour changes.
export function gateAhead(id,p,target,gate){
  if(!gate||!crossings.has(id)||p.y>=gate.h)return false
  const [u,v]=gate.axis
  const a=p.x-gate.x,b=p.z-gate.z
  const depth=b*u-a*v
  if(Math.abs(depth)>3||Math.abs(a*u+b*v)>gate.w+.24)return false
  const next=(target[1]-gate.z)*u-(target[0]-gate.x)*v
  return depth*next<=0
}
