import {RunBounds} from './runBounds.js'

// Union consecutive runs without changing index order. A parent uses the
// same precision, plane test and margin as its children. Only a miss proves
// anything, including for an oblique reflection or a partly filled tail.
const width=16
export class StaticSight {
  constructor(boxes){
    this.boxes=boxes
    this.groups=null
    if(boxes.length<4*width)return
    const groups=this.groups=Object.create(RunBounds.prototype)
    groups.length=Math.ceil(boxes.length/width)
    const src=boxes.values,dst=groups.values=new src.constructor(6*groups.length)
    for(let i=0,k=0;i<src.length;i+=6*width,k+=6){
      const end=Math.min(i+6*width,src.length)
      let a=src[i],b=src[i+1],c=src[i+2],d=src[i+3],e=src[i+4],f=src[i+5]
      for(let j=i+6;j<end;j+=6){
        a=Math.min(a,src[j]);b=Math.min(b,src[j+1]);c=Math.min(c,src[j+2])
        d=Math.max(d,src[j+3]);e=Math.max(e,src[j+4]);f=Math.max(f,src[j+5])
      }
      dst[k]=a;dst[k+1]=b;dst[k+2]=c;dst[k+3]=d;dst[k+4]=e;dst[k+5]=f
    }
  }

  // Return end on a miss. Check the first leaf directly so a fully visible
  // range still needs just one test at each end.
  find(i,end,step,frustum,margin){
    const {boxes,groups}=this
    if(!groups){
      while(i!==end&&!boxes.intersects(i,frustum,margin))i+=step
      return i
    }
    if(i===end||boxes.intersects(i,frustum,margin))return i
    i+=step
    while(i!==end){
      const group=Math.floor(i/width)
      const stop=step>0?Math.min(end,(group+1)*width):Math.max(end,group*width-1)
      if(Math.abs(stop-i)>2&&!groups.intersects(group,frustum,margin)){i=stop;continue}
      for(;i!==stop;i+=step)if(boxes.intersects(i,frustum,margin))return i
    }
    return end
  }
}
