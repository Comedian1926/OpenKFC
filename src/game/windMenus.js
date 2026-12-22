export function windGuide(guide,game){
  const help=guide.querySelector('.touchGuide')
  help.textContent='点听风可追踪附近的地标。'+(game?'点时辰可拨盘预览天气，确认后才会等待。':'')+help.textContent
  guide.querySelector('.instructions').insertAdjacentHTML('afterbegin',
    '<p><strong>听风辨位</strong><span>X　/　左右选点，回车追踪</span></p>')
  if(game){
    const row=[...guide.querySelectorAll('strong')].find(el=>el.textContent.includes('等待'))
    if(row)row.textContent='等待 · 四季 · 观象 · 琴音'
  }
}
