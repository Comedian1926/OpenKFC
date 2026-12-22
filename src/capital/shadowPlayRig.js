// 汴水饲鹭. Dimensions in cm from the lower edge of the silk. Angles are
// absolute on the stage, so a hand or bill can level out as its parent turns.
const rad=Math.PI/180
function joint(){
  return {x:0,y:0,c:1,s:0,scale:1}
}
function place(j,x,y,degrees=0){
  j.x=x
  j.y=y
  j.c=Math.cos(degrees*rad)
  j.s=Math.sin(degrees*rad)
}
function hinge(j,parent,x,y,degrees=0){
  place(j,parent.x+parent.c*x-parent.s*y,parent.y+parent.s*x+parent.c*y,degrees)
}
function ease(t,start,end){
  const u=Math.max(0,Math.min(1,(t-start)/(end-start)))
  return u*u*(3-2*u)
}

export function shadowPlayRig(){
  const stage=joint(),boat=joint(),coat=joint(),hat=joint(),sleeve=joint(),cuff=joint(),hand=joint()
  const breast=joint(),neck=joint(),head=joint(),wing=joint(),bill=joint(),fish=joint()
  const parts={stage,boat,coat,hat,sleeve,cuff,hand,breast,neck,head,wing,bill,fish}
  // Rods are unit strips running down from a rivet. Only their exposed
  // length changes. The handles stay behind the bottom rail.
  const rods=[joint(),joint(),joint()]
  function rod(j,p,dx){
    j.x=p.x
    j.y=p.y
    j.s=dx
    j.scale=p.y
  }

  function pose(t){
    const drift=ease(t,0,3.1)-ease(t,11.8,14.8)
    const hail=ease(t,1.6,2.4)-ease(t,3,3.65)
    const look=ease(t,2.75,3.3)-ease(t,3.65,4.2)
    const wind=ease(t,4,5.24)-ease(t,5.24,5.83)
    const cast=ease(t,5.24,5.83)-ease(t,6.33,7.63)
    const catchFish=ease(t,5.87,6.66)-ease(t,7.03,7.74)
    const gulp=ease(t,7,7.45)-ease(t,7.55,8.08)
    const thanks=ease(t,9.23,9.9)-ease(t,10.4,11.14)
    const bow=ease(t,10.5,11.28)-ease(t,11.54,12.4)
    const flap=ease(t,6.18,6.72)-ease(t,6.72,7.16)+.7*(ease(t,7.16,7.62)-ease(t,7.62,8.43))

    place(boat,140+27*drift,21+2*drift-cast,1.5*(wind-cast)-bow)
    const lean=12*wind-13*cast-19*bow
    hinge(coat,boat,0,24,lean)
    hinge(hat,coat,1,43,lean-6*hail+11*cast-10*bow)
    hinge(sleeve,coat,2,30,-51+49*cast-32*wind+16*hail-15*bow)
    hinge(cuff,sleeve,27,0,18+32*cast-42*wind+40*hail-26*bow)
    hinge(hand,cuff,23,0,7+15*cast+20*hail-15*wind)

    // A bent neck straightens on the catch. The fan opens twice, then
    // folds over the breast before the two bows, with a held beat between.
    place(breast,361,67,5*flap+9*thanks)
    hinge(neck,breast,-16,6,-23+33*catchFish+27*thanks+12*look-6*gulp)
    hinge(head,neck,-22,35,11*look+25*thanks-11*catchFish-47*gulp)
    hinge(bill,head,-32,1)
    hinge(wing,breast,-9,3,-12+79*flap+9*thanks)

    const flight=Math.max(0,Math.min(1,(t-5.83)/.83))
    const swallow=ease(t,7.06,7.49)
    const x=hand.x+8*hand.c-6*hand.s,y=hand.y+8*hand.s+6*hand.c
    place(fish,x+(bill.x-x)*flight+(head.x-bill.x)*swallow,
      y+(bill.y-y)*flight+172*flight*(1-flight)+(head.y-bill.y)*swallow,
      18*cast+36*Math.sin(flight*Math.PI*2)-66*flight+86*swallow)
    fish.scale=ease(t,5.2,5.46)*(1-swallow)
    rod(rods[0],coat,-15)
    rod(rods[1],hand,23+13*cast)
    rod(rods[2],head,22-8*thanks)
  }
  return {parts,rods,pose}
}
