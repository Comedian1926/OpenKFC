// Shared by the wrist pose and the sound cue. Use simulation time so a
// stalled frame or a suspended tab cannot advance the rhythm on its own.
export function rhythm(tick,{seed,id}){
  const time=tick*(.91+(seed%23)*.009)+seed%127
  const beat=time*[1.68,3.4,2.1,3.1][id]
  const u=Math.max(0,Math.min(1,(Math.sin(time*.88)+.91)/.69))
  const effort=u*u*(3-2*u)
  const stroke=Math.floor((beat+(id===1?Math.PI/2:0))/(id===2?2*Math.PI:Math.PI))
  return {beat,effort,stroke}
}
