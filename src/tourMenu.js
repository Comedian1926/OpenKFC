import {tourDetails} from './capital/tourIndex.js'

// Public guide numbers are also stable #walk-N links. Older guides have
// no slug. Keep their index and never renumber the results of a search.
const shelves=[
  ['虹桥与汴河',[2,13,18,19,32,52,53,67,80,81,88,94,101,111,112,113,131,132,133,134,135,136,137,139]],
  ['皇城宫苑',[4,8,11,14,24,31,33,39,61,62,63,71,72,85,102,103,104,105,219]],
  ['寺观与公廨',[16,22,27,28,40,41,45,58,65,84,100,115,116,117,140,141,214,215,216]],
  ['城墙与水门',[7,25,26,36,43,44,50,51,73,74,75,89,90,93]],
  ['湖塘与河渠',[9,15,42,54,55,56,82,99,220,221]],
  ['村镇与田野',[30,37,38,47,68,86,87,95,96,114,118]],
  ['里坊与宅院',[5,6,10,12,29,48,60,91,92,106,107,108,109,110]]
]
const legacy=new Map(shelves.flatMap(([name,ids])=>ids.map(id=>[id,name])))
const legacyAliases=new Map([[4,['宣德门','宣德楼']]])
const directions={east:'东城',west:'西城',north:'北城',south:'南城'}
function district(n,id){
  if(id.startsWith('trade/'))return '穿店环游'
  if(id.startsWith('lantern-ward/'))return '东北里坊'
  if(id.startsWith('south-avenue/'))return '南门大街'
  if(n>=145&&n<=147||n>=160&&n<=169)return '东南渔村'
  if(n>=119&&n<=130)return '村镇与田野'
  return legacy.get(n)??'市井商街'
}

export function tourIndex(walks){
  return walks.map(({name,id='',district:area},i)=>{
    const number=i+1,original=area??district(number,id)
    const {group,hint,topics,tags}=tourDetails(walks[i],original)
    const location=id.startsWith('trade/')?directions[id.split('/')[1]]:''
    const aliases=legacyAliases.get(number)??[]
    return {name,number,group,hint,topics,tags:[name,tags,location,id,...aliases].join(' ').toLowerCase()}
  })
}

export function filterTours(entries,group,query){
  const words=query.normalize('NFKC').trim().toLowerCase().split(/\s+/)
  return entries.filter(e=>(!group||e.group===group||e.topics?.has(group))&&words.every(word=>{
    const link=word.match(/^(?:#?(?:walk-)?)?(\d+)$/)
    return link?e.number===Number(link[1]):e.tags.includes(word)
  }))
}

export function mountTourMenu(root,walks,start){
  const entries=tourIndex(walks)
  const bar=document.createElement('div'),region=document.createElement('select')
  const search=document.createElement('input'),count=document.createElement('output')
  bar.className='tour-filter'
  region.id='tourRegion'
  region.setAttribute('aria-label','按街区选择导览')
  region.add(new Option('全城',''))
  const groups=new Set(entries.map(e=>e.group))
  for(const name of ['整段畅游','百工联游','近城','外城','城郊']){
    if(groups.delete(name)||entries.some(e=>e.topics.has(name)))
      region.add(new Option(name==='整段畅游'?'长线 · 整段畅游':name,name))
  }
  for(const name of groups)region.add(new Option(name,name))
  search.type='search'
  search.id='tourSearch'
  search.autocomplete='off'
  search.placeholder='地名、行当或编号'
  search.setAttribute('aria-label','查找导览')
  for(const el of [region,search])el.setAttribute('aria-controls',root.id)
  count.setAttribute('aria-live','polite')
  bar.append(region,search,count)
  root.before(bar)
  const buttons=entries.map(({name,number,hint},index)=>{
    const button=document.createElement('button')
    button.id='walk-'+number
    button.dataset.number=String(number).padStart(2,'0')
    button.type='button'
    button.textContent=name
    if(hint)button.dataset.hint=hint
    button.setAttribute('aria-label',number+'　'+name+(hint?'　'+hint:''))
    button.onclick=()=>start(index)
    root.appendChild(button)
    return button
  })
  let matches
  function refresh(){
    matches=filterTours(entries,region.value,search.value)
    root.scrollTop=0
    const visible=new Set(matches)
    buttons.forEach((button,i)=>{button.hidden=!visible.has(entries[i])})
    count.textContent=matches.length?matches.length+' 条':'未找到'
  }
  region.addEventListener('change',refresh)
  search.addEventListener('input',refresh)
  bar.addEventListener('keydown',event=>{
    // The map also binds digits and letter keys. Let the native controls
    // handle typing and composition without teleporting the player.
    event.stopPropagation()
    if(event.target===search&&event.key==='Enter'&&!event.isComposing&&matches.length===1){
      event.preventDefault()
      start(matches[0].number-1)
    }
  })
  refresh()
}
