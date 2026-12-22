export const title='纸画铺·拼花笺'
export const rules='八步内把梅、竹、荷分别排满上、中、下行。每次整行右移或整列下移一格，移出边缘的花版会从另一端回来。'

const flowers=['梅','竹','荷']
const labels=['上行右移','中行右移','下行右移','左列下移','中列下移','右列下移']
const target=[0,0,0,1,1,1,2,2,2]
const patterns=[
  [4,1,6,2,5],
  [5,3,4,1,6,2],
  [6,2,4,3,5,1,6],
  [4,5,1,6,3,5,2,4]
]
const limit=8

function line(n){
  const k=(n-1)%3
  return n<=3?[3*k,3*k+1,3*k+2]:[k,k+3,k+6]
}
function shift(cells,n,reverse=false){
  const next=cells.slice(),indices=line(n)
  indices.forEach((p,i)=>{next[indices[(i+(reverse?2:1))%3]]=cells[p]})
  return next
}
function count(cells){return cells.reduce((sum,v,i)=>sum+Number(v===target[i]),0)}
function outcome(s){return count(s.cells)===9?'won':s.used>=limit?'lost':'playing'}

export function start({round=0}={}){
  const index=Number.isSafeInteger(round)&&round>=0?round%patterns.length:0
  let cells=target.slice()
  for(const n of patterns[index])cells=shift(cells,n,true)
  return {cells,used:0,last:0,change:0}
}

export function act(state,choice){
  if(outcome(state)!=='playing'||!Number.isInteger(choice)||choice<1||choice>6)return state
  const cells=shift(state.cells,choice)
  return {cells,used:state.used+1,last:choice,change:count(cells)-count(state.cells)}
}

function motif(v){
  if(v===0)return `<g stroke='#963f32' stroke-width='1.8'>${[0,72,144,216,288].map(a=>`<path transform='rotate(${a})' d='M0 1C-5-2-15-8-11-17Q-8-25 0-21Q8-25 11-17C15-8 5-2 0 1Z' fill='#c85c51'/>`).join('')}<circle r='6.5' fill='#f7d181'/><g fill='#7a3c28' stroke='none'>${[0,72,144,216,288].map(a=>`<circle transform='rotate(${a})' cy='-4' r='1.4'/>`).join('')}</g></g>`
  if(v===1)return `<g fill='#356b53' stroke='#275842' stroke-linejoin='round'><path d='M-15 22Q-3 5 10-23M-6 9L-17-7M2-6L19-15' fill='none' stroke-width='3'/><path d='M-6 9Q-25 7-25-13Q-10-11-6 9ZM-2 3Q9-8 25-3Q14 7-2 3ZM3-9Q-10-14-9-25Q3-22 3-9ZM8-17Q18-26 26-21Q19-13 8-17ZM-10 15Q4 7 16 15Q4 20-10 15Z'/><path d='M-10 9l7 3M0-8l6 3' stroke='#d3c481' stroke-width='2'/></g>`
  return `<g stroke='#71506a' stroke-width='1.6' stroke-linejoin='round'><path d='M0 14Q-22 15-26-5Q-8-6 0 14ZM0 14Q22 15 26-5Q8-6 0 14Z' fill='#b77991'/><path d='M0 13Q-19 4-15-17Q0-12 0 13ZM0 13Q19 4 15-17Q0-12 0 13Z' fill='#d99aaa'/><path d='M0 13Q-15-3 0-25Q15-3 0 13Z' fill='#efb9bb'/><path d='M-25 16Q0 10 25 16Q11 25 0 19Q-11 25-25 16Z' fill='#46786c' stroke='#315e50'/><path d='M0 9V-12' stroke='#a76280'/></g>`
}

function tile(v,i,last){
  const r=Math.floor(i/3),c=i%3,x=86+c*112,y=51+r*84
  const active=last>0&&line(last).includes(i)
  const right=v===r
  return `<g transform='translate(${x} ${y})'>
    <rect x='1' y='4' width='104' height='76' rx='6' fill='#0b2426'/>
    <rect width='104' height='76' rx='6' fill='url(#paper)' stroke='${active?'#ffd16c':'#ac8752'}' stroke-width='${active?4:2}'/>
    <rect x='5' y='5' width='94' height='66' rx='3' fill='none' stroke='#b69b6f' stroke-width='1'/>
    <path d='M9 16V9H16M88 9H95V16M9 60V67H16M88 67H95V60' fill='none' stroke='#947748' stroke-width='1.7'/>
    <g transform='translate(39 38) scale(1.04)'>${motif(v)}</g>
    <text x='78' y='46' font-size='23' fill='${['#923d31','#255840','#76475e'][v]}'>${flowers[v]}</text>
    ${right?`<path d='M84 60l4 4 8-10' stroke='#386a50' stroke-width='3' fill='none' stroke-linecap='round'/>`:''}
  </g>`
}

function board(s){
  const status=outcome(s)
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 688 344' fill='#fff0ca' font-family='Noto Serif CJK SC,serif' font-weight='700' text-anchor='middle'>
  <defs>
    <linearGradient id='ground' x2='0' y2='1'><stop stop-color='#234c4b'/><stop offset='1' stop-color='#102d32'/></linearGradient>
    <linearGradient id='paper' x2='.8' y2='1'><stop stop-color='#fff5d8'/><stop offset='.65' stop-color='#f1dfb9'/><stop offset='1' stop-color='#dfc394'/></linearGradient>
    <pattern id='grain' width='48' height='32' patternUnits='userSpaceOnUse'><path d='M0 16Q12 0 24 16T48 16M0 22Q12 6 24 22T48 22' stroke='#a9c4ab' fill='none' opacity='.08'/></pattern>
  </defs>
  <rect width='688' height='344' rx='12' fill='url(#ground)'/>
  <rect width='688' height='344' rx='12' fill='url(#grain)'/>
  <rect x='8' y='8' width='672' height='328' rx='8' fill='none' stroke='#a9905c'/>
  <rect x='76' y='41' width='348' height='264' rx='8' fill='#523b2c' stroke='#d9af66' stroke-width='2'/>
  ${[0,1,2].map(i=>`<g fill='${s.last===i+4?'#ffd26f':'#e0c895'}'><text x='${138+i*112}' y='32' font-size='20'>${i+4} ↓</text></g><g fill='${s.last===i+1?'#ffd26f':'#e0c895'}'><text x='43' y='${96+i*84}' font-size='21'>${i+1} →</text></g>`).join('')}
  ${s.cells.map((v,i)=>tile(v,i,s.last)).join('')}
  <path d='M446 27V315' stroke='#b99f6a' stroke-width='1.5'/>
  <text x='562' y='36' font-size='23' fill='#f3cf88' letter-spacing='5'>花笺样谱</text>
  ${flowers.map((name,i)=>`<g transform='translate(562 ${89+i*84})'>
    <rect x='-99' y='-33' width='198' height='66' rx='5' fill='#143638' stroke='#947e50'/>
    <circle cx='-60' r='28' fill='#f1dfb9'/>
    <g transform='translate(-60 0) scale(.85)'>${motif(i)}</g>
    <text x='29' y='-3' font-size='20'>${['上','中','下'][i]}行 · ${name}</text>
    <g transform='translate(29 17)'>${[0,1,2].map(j=>`<path transform='translate(${(j-1)*25} 0)' d='M0-6L6 0 0 6-6 0Z' fill='${s.cells[i*3+j]===i?'#f4cd7c':'none'}' stroke='#d4b67a' stroke-width='1.4'/>`).join('')}</g>
  </g>`).join('')}
  <text x='250' y='327' font-size='16' fill='#e7d3a5'>金边示移版　·　勾记已归位</text>
  <text x='562' y='319' font-size='19' fill='#f5d08a'>${status==='won'?'花样已合':status==='lost'?'八步已尽':'余 '+(limit-s.used)+' 步'}</text>
  </svg>`
}

export function view(state){
  const status=outcome(state),correct=count(state.cells),left=limit-state.used
  const rows=[0,1,2].map(r=>state.cells.slice(r*3,r*3+3).map(v=>flowers[v]).join(''))
  const stats=`归位 ${correct}/9 · 余 ${left} 步`
  let message='先看右侧样谱。轮移一列，能把花版送到另一行。'
  if(state.used){
    const effect=state.change>0?`多归位${state.change}块`:state.change<0?`少归位${-state.change}块`:'归位数不变'
    message=`${labels[state.last-1]}一格，${effect}。${left===1?'只剩最后一步。':'留意边缘绕回的花版。'}`
  }
  if(status==='won')message=`${labels[state.last-1]}后，梅竹荷各归其行。用${state.used}步拼成花笺！`
  if(status==='lost')message=`${labels[state.last-1]}后，八步用尽，尚有${9-correct}块错行。重试时可先安排跨行的花版。`
  return {status,stats,message,actions:status==='playing'?labels.slice():[],art:board(state),alt:`花版从上到下为${rows.join('、')}。目标为梅梅梅、竹竹竹、荷荷荷。${stats}。${state.last?'刚才'+labels[state.last-1]+'一格。':''}`}
}
