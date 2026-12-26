// Short scraps read in place. No quest order is required.
export const notes={
  五味斋:['灶边留条','阿禾，灶上最后一笼蒸饼别卖。爹的船要是赶得上重阳，进了南门，头一句准问家里还有没有热的。','娘'],
  张记绸庄:['绣样背面','你画的船，帆怎么总向北？阿禾说，往北才是回家。我把那面帆拆了三回，总算绣对了。','张娘子'],
  三元楼:['说书底本','今晚《汴水归舟》讲到归人下了船，改走陆路赶到南薰门，且把醒木搁一搁。若见头一排那丫头跑出去，就多说两段风浪，等她带爹回来。','周先生'],
  清风客栈:['柜上寄物簿','草笠一顶，青布包袱一件。船家陈七寄下，说是去街尾赶买花糕。若有个扎红头绳的姑娘来寻，请她在廊下稍坐。','掌柜'],
  同春堂:['茶桌小笺','这碗茶钱，劳您替我收下。去年我在这里等爹，天擦黑了，您说茶没喝完，铺子就不关。那一碗我喝了两个时辰。','阿禾'],
  丰乐楼:['席面单','临街小桌，坐三人。菊花酿一壶，热羹三碗，碗里都不要葱。小姑娘付的定钱，夹在账簿重阳那一页。','楼上伙计'],
  孙羊正店:['酒坛封签','陈七兄，你托我藏的那坛酒，年年有人来摸一摸封泥。如今她得弯下腰，才能看清当年亲手按下的指头印了。','孙二'],
  梨香斋:['花糕包纸','阿禾，爹到家了。在街口瞧见你娘还在揉面，你坐在对面听书。我想悄悄走到你背后，哪晓得你一听脚步就回了头。','爹']
}

export function facingShop(shops,{p,yaw,pitch}){
  if(p.y>2.25||Math.abs(pitch)>.94||p.z<37||p.z>95)return null
  let nearest=9.25,result=null
  for(const b of shops){
    const side=Math.sign(b.x)
    const dx=b.x-side*b.w/2-p.x,dz=b.z-p.z
    const distance=Math.hypot(dx,dz)
    if(dx*side<0||distance>nearest||Math.abs(dz)>5.62)continue
    if((dx*Math.sin(yaw)-dz*Math.cos(yaw))<.49*distance)continue
    result=b.sign
    nearest=distance
  }
  return result
}
