// Model counts follow the order of the packed street.
function street(name,homes,yards=''){
  const houses=homes.split(' '),courts=yards?yards.split(' '):[]
  return {name,houses:houses.length,courts:courts.length,places:[...houses,...courts]}
}

export const wardStreetPlans={
  paper:   street('纸墨巷','墨圃 砑光间 梨版局 收笺楼 晒纸院 装潢作','抄纸槽 树下修书案'),
  pottery: street('城根陶坊','澄泥院 轮作间 坯栈 火照窑 合匣作 青釉行 封篓房','沉泥池 候火场 退窑角'),
  wright:  street('车木街','起车大架 开料锯间 轮牙作 车厢铺 穿毂坊 修辕长棚','吊车修轴坪 晒料场'),
  grain:   street('碾米仓巷','验粮栈 垛板仓 高栈廒 悬斗楼 筛扬间 卧碾坊 秤米行'),
  lantern: street('灯彩坊','分篾铺 弓弯作 绷绢院 结彩楼 点绛间 游鳞铺 合笼房'),
  herbs:   street('药圃里','青篓行 锉切间 百草晒阁 砂焙灶 分剂堂 留种圃'),
  grove:   street('井畔人家','辘轳井 绷花阁 洗衣埠 篾竹院 蒸笼灶'),
  keel:    street('汴西船作','刨桨间 合肋坞 系桁户 錾钉铺 缀帆家 捻缝坊'),
  tea:     street('临汴茶肆','焙香碾房 望汴楼 点瓯间 临流歇廊'),
  catch:   street('河汊鱼行','活鳞槽 结网铺 鲞作'),
  bing:    street('五更饼巷','胡饼炉 卓花案 油饼铛 糖饼檐 歇担家 筛面户 蒸饼间'),
  feast:   street('筵席里','写帖铺 交椅库 长卓作 酒担栈 盒盘行 厨司铺 择菜间','试席棚')
}
