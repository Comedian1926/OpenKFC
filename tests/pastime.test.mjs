import test from 'node:test'
import assert from 'node:assert/strict'
import {playPlan,designPrompt} from '../evolution/playPlan.mjs'
import {start,act,view} from '../src/game/pastimes/jinming-regatta.js'

test('制作人先给出真实地标和两条不同操作序列，不能覆盖已有模块或指定任意路径',()=>{
  const places={jinming:'金明池'}
  const plan={id:'new-game',title:'竞渡',place:'jinming',goal:'夺锦',rules:'八鼓',win:[1,2],lose:[2,1]}
  const check=change=>playPlan({...plan,...change},places,['installed'])
  assert.deepEqual(check({file:'src/main.js'}),plan)
  for(const change of [{id:'../main'},{id:'installed'},{place:'constructor'},{win:[0,1]},{win:[1,7]},
    {lose:[1,2,3]},{lose:[1]},{rules:''},{goal:1},{title:''}])assert.throws(()=>check(change))
  assert.throws(()=>playPlan(plan,places,[],[{id:'other-game',title:plan.title}]))
  const prompt=designPrompt('愿景',places,['installed'])
  assert.match(prompt,/金明池/)
  assert.match(prompt,/installed/)
})

test('八鼓同一起点，末鼓选择决定夺锦还是守擂，不能重复结算',()=>{
  const go=(state,steps)=>[...steps].reduce((s,n)=>act(s,Number(n)),state)
  const s=go(start(),'1231121')
  assert.equal(s.player.distance,27)
  assert.equal(s.rival.distance,28)
  const win=act(s,2),tie=act(s,1)
  assert.equal(view(win).status,'won')
  assert.equal(win.player.distance,33)
  assert.equal(view(tie).status,'lost')
  assert.equal(tie.player.distance,tie.rival.distance)
  assert.equal(act(win,1),win)
  assert.deepEqual(view(win).actions,[])
  assert.equal(s.beat,7)
  const spent=act(start(),2)
  assert.deepEqual(view(spent).disabled,[2])
  for(const key of [-1,0,2,4,'3'])assert.equal(act(spent,key),spent)
  assert.equal(act(spent,1).player.power,1)
})

test('三套鼓谱各有多种胜法，换道先于顺水结算，不可用固定一套走法通关',()=>{
  const winners=[]
  for(const [round,flow] of ['00111001','01000111','01110011'].entries()){
    const wins=new Set()
    let count=0
    function explore(s,path){
      if(s.beat===8){
        count++
        assert.equal(s.rival.distance,31)
        if(s.player.distance>31)wins.add(path)
        return
      }
      for(const key of [1,2,3]){
        const next=act(s,key)
        if(key===2&&s.player.power<2){assert.equal(next,s);continue}
        assert.equal(next.beat,s.beat+1)
        assert.equal(next.player.lane,key===3?1-s.player.lane:s.player.lane)
        const bonus=Number(flow[s.beat])===next.player.lane?2:0
        assert.equal(next.player.distance-s.player.distance,[0,2,4,1][key]+bonus)
        for(const boat of [next.player,next.rival])assert.ok(boat.power>=0&&boat.power<=3)
        explore(next,path+key)
      }
    }
    explore(start({round}),'')
    assert.equal(count,2128)
    assert.equal(wins.size,[18,31,9][round])
    for(const key of ['11111111','33333333'])assert.ok(!wins.has(key))
    for(const old of winners)assert.ok([...wins].every(key=>!old.has(key)))
    winners.push(wins)
  }
  assert.deepEqual(start({round:3}),start())
})

test('限步玩法保留末步胜局，拒绝遗漏、重复、越界和任意断言，旧提案仍可回放',()=>{
  const base={id:'step-test',title:'踏板',place:'temple',goal:'织绢',rules:'四步',win:[1,2],lose:[1,1,1,1]}
  const check=change=>playPlan({...base,limit:4,...change},{temple:'寺市'},[])
  const last={steps:[1,1,1,2],expect:'won'}
  assert.deepEqual(check({extra:[{...last,eval:'ignored'}]}).extra,[last])
  assert.throws(()=>check({}),/末|最后/)
  for(const item of [{...last,steps:[2,1,7,2]},{...last,expect:'bad'},{...last,steps:base.lose},
    {...last,steps:[1,1,1,1,2]}])assert.throws(()=>check({extra:[item]}))
  assert.throws(()=>check({extra:Array(4).fill(last)}))
  assert.equal(check({noLastWin:'胜局只在偶数步，第四步必败'}).noLastWin.length>0,true)
  assert.deepEqual(check({limit:null}),base)
  assert.equal(check({win:last.steps}).limit,4)
})
