export const title='金明池·夺锦'
export const rules='你驾朱舟，每鼓选一招，八鼓后须超过青舟的31丈，平局青舟守擂。看顺水谱选道，换道当鼓生效，顺水多行2丈。'

const courses=[
  {flow:'00111001',script:'21112123'},
  {flow:'01000111',script:'21111132'},
  {flow:'01110011',script:'21112132'}
]
const names=['平桨','催鼓','换道']
const stride=[2,4,1]
const laneName=lane=>lane?'外':'内'
const boat=()=>({lane:0,power:2,distance:0})

export function start({round=0}={}){
  return {course:round%courses.length,beat:0,player:boat(),rival:boat(),last:0}
}

// Both boats change lanes before taking the current on this beat.
function row({lane,power,distance},move,flow){
  if(move===3)lane=1-lane
  power=Math.min(3,power+[1,-2,0][move-1])
  distance+=stride[move-1]+(lane===flow?2:0)
  return {lane,power,distance}
}

export function act(state,choice){
  const {course,beat,player,rival}=state
  if(beat>=8||![1,2,3].includes(choice)||(choice===2&&player.power<2))return state
  const {flow,script}=courses[course]
  const current=Number(flow[beat])
  return {
    course,beat:beat+1,last:choice,
    player:row(player,choice,current),
    rival:row(rival,Number(script[beat]),current)
  }
}

function feedback({beat,last,player,rival},flow){
  const gap=player.distance-rival.distance
  if(beat===8){
    if(gap>0)return `八鼓齐收，朱舟领先${gap}丈，夺得彩锦！`
    if(!gap)return '两舟同抵31丈，青舟守擂。再多一丈便能夺锦！'
    return `落后青舟${-gap}丈，未能夺锦。再试时留意连续顺水的几鼓。`
  }
  const next=Number(flow[beat])
  const hint=`第${beat+1}鼓${laneName(next)}道顺水`
  if(!beat)return hint+'，你已在内道。平桨蓄力，催鼓耗力。'
  const bonus=player.lane===Number(flow[beat-1])
  const gain=stride[last-1]+(bonus?2:0)
  return `${names[last-1]}${bonus?'顺水':''}行${gain}丈。${hint}，${player.lane===next?'留在本道可借流':'换道可借流'}。`
}

export function view(state){
  const {course,beat,player,rival}=state
  const {flow}=courses[course]
  const done=beat===8
  const won=player.distance>rival.distance
  const lane=laneName(player.lane)
  const stats=`朱舟${player.distance}丈 · 青舟${rival.distance}丈 · 桨力${player.power}/3`
  return {
    status:done?(won?'won':'lost'):'playing',
    stats,message:feedback(state,flow),
    actions:done?[]:['平桨 2丈 力+1','催鼓 4丈 力−2',`换${laneName(1-player.lane)}道 1丈 保力`],
    disabled:!done&&player.power<2?[2]:[],
    art:board(state,flow),
    alt:`${stats}。朱舟在${lane}道，青舟在${laneName(rival.lane)}道。八鼓顺水依次为${[...flow].map(n=>laneName(Number(n))).join('、')}。已行${beat}鼓。`
  }
}

function raceBoat(crew,y,red){
  const main=red?'#ce3c1e':'#118589',light=red?'#ffb85a':'#8ee7d4'
  // Separate rows keep the hulls visible when the boats occupy the same lane.
  const x=172+12*crew.distance
  return `<g transform="translate(${x} ${y})">
    <ellipse cy="4" rx="73" ry="6" fill="#0c2f36" opacity=".65"/>
    <path d="M-78 0h29m-16 6h39m30 1h46m-1-4q14-2 20-7" fill="none" stroke="#f5e6ba" stroke-width="2"/>
    <path d="M-53-9v-44" stroke="#edd490" stroke-width="3"/>
    <path d="M-52-51q-14-4-30 1l9 7-8 9q16-5 29 0Z" fill="${main}" stroke="${light}" stroke-width="2"/>
    <path d="M-68-43l5-5 5 5-5 5Z" fill="#ffedb4"/>
    ${[-35,-12,11,34].map(px=>`<g transform="translate(${px} -25)">
      <path d="M-9 12l5-12 8-1 4 13" fill="${main}" stroke="${light}" stroke-width="2"/>
      <circle cx="2" cy="-5" r="5" fill="#ffdda0"/>
      <path d="M-4-7h12l-3-5h-6Z" fill="#152e32"/>
      <path d="M-4 3l6 3 8-3" fill="none" stroke="#ffe4af" stroke-width="3"/>
    </g>`).join('')}
    <path d="M-70-25Q-48-9 41-15L62-29Q57-5 39-1H-43Q-62-6-70-25Z" fill="${main}" stroke="#ffde87" stroke-width="3"/>
    <path d="M-55-12Q4-1 47-10" fill="none" stroke="${light}" stroke-width="3" stroke-dasharray="4 3"/>
    ${[-35,-12,11,34].map(px=>`<path d="M${px+10}-22l-17 25-4 1 2-5Z" fill="#f3cc87" stroke="#fbd992" stroke-width="2"/>`).join('')}
    <path d="M41-15l15-16-9-13 15 7 7-1 4 6 9 1-2 8-14-2-9 15Z" fill="#ffcb65" stroke="#703b21" stroke-width="1.4"/>
    <path d="M52-24l-8-7 9 1-3-6 10 4-4 10-9 6Z" fill="${main}"/>
    <circle cx="66" cy="-32" r="2.6" fill="#182c30"/>
  </g>
  <g transform="translate(42 ${y-22})">
    <rect x="-38" y="-34" width="76" height="68" rx="8" fill="#0d3034" stroke="${light}" stroke-width="2"/>
    <text y="-5" fill="${light}">${red?'朱':'青'}舟</text>
    <text y="24">${laneName(crew.lane)}道</text>
  </g>`
}

function tide(n,i,beat){
  const active=i===beat
  return `<g transform="translate(${130+i*74} 270)" opacity="${i<beat ? 0.55 : 1}">
    ${active?'<rect x="-32" y="-41" width="64" height="84" rx="12" fill="#f6c76c"/>':''}
    <text y="-14" font-size="23" fill="${active?'#59391e':'#eed292'}">${i+1}</text>
    <circle cy="15" r="23" fill="${active?'#9c331e':n==='0'?'#21525b':'#18373c'}" stroke="${active?'#fff2c6':'#729998'}" stroke-width="2"/>
    <text y="25" font-size="28">${laneName(Number(n))}</text>
  </g>`
}

function board({beat,player,rival},flow){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 688 320" font-family="Noto Serif CJK SC,serif" font-size="25" font-weight="700" text-anchor="middle" fill="#fff3cf">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="#dd9e60"/><stop offset="1" stop-color="#ffe9b6"/>
      </linearGradient>
      <linearGradient id="lake" x2="0" y2="1">
        <stop stop-color="#448a85"/><stop offset="1" stop-color="#16414d"/>
      </linearGradient>
      <pattern id="waves" width="109" height="33" patternUnits="userSpaceOnUse">
        <path d="M1 7h23m7 0h5m12 12h44m-26 5h35" stroke="#c7ecde" stroke-width="2" opacity=".22"/>
      </pattern>
    </defs>
    <path fill="url(#sky)" d="M0 0h688v60H0z"/>
    <circle cx="421" cy="36" r="31" fill="#fff4bf"/>
    <path fill="#9d9572" d="M0 32Q78 3 138 35Q200 6 243 33T355 36T460 39Q559-5 614 28L688 9V60H0Z"/>
    <path fill="#466665" d="M0 19Q95 48 177 36T330 48Q450 57 541 33T688 22V61H0Z"/>
    <g fill="#183d40">
      ${[66,518,574].map((x,i)=>`<g transform="translate(${x} 55) scale(${i===1 ? 0.62 : 1})">
        <path d="M-20 0v-26h40V0h-6v-20h-10V0h-8v-20h-10V0ZM-37-34q18 9 37-16 19 25 37 16l-11 9h-52Z"/>
        <path d="M-31-16q11 3 31-9 20 12 31 9l-6 6h-50Z"/>
      </g>`).join('')}
      <path d="M0 52h688v8H0zM225 12q8 0 11 5 2-6 12-7-7 3-12 11ZM264 22q7 0 9 4 1-4 8-6l-8 9Z"/>
    </g>
    <path fill="url(#lake)" d="M0 60h688v161H0z"/>
    <path fill="url(#waves)" d="M0 60h688v161H0z"/>
    <path d="M91 140h597" stroke="#efce84" stroke-width="2" stroke-dasharray="12 10" opacity=".65"/>
    <path d="M401 62h47m-62 5h69m-51 7h31m-48 11h54m-43 14h20m15 11h19" stroke="#ffda8a" stroke-width="3" opacity=".5"/>
    <path d="M626 52v164" stroke="#ffdb8e" stroke-width="3" stroke-dasharray="6 6"/>
    <path d="M626 53V6h51l-8 19 8 18h-51" fill="#a62f22" stroke="#ffdb8e" stroke-width="2"/>
    <text x="648" y="34">锦</text>
    ${raceBoat(player,116,true)}
    ${raceBoat(rival,196,false)}
    <path fill="#102d32" d="M0 220h688v100H0z"/>
    <path stroke="#e1b66a" stroke-width="3" d="M0 220h688"/>
    <text x="47" y="260" fill="#f3ce84">顺水</text>
    <text x="47" y="298" font-size="23">${beat===8?'收鼓':`第${beat+1}鼓`}</text>
    ${[...flow].map((n,i)=>tide(n,i,beat)).join('')}
  </svg>`
}
