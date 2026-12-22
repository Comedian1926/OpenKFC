// Only an explicit, original comment by this personal repository's owner
// supplies a goal. Never pass an issue title, body or discussion to a model.
import assert from 'node:assert/strict'

const positive=n=>Number.isSafeInteger(n)&&n>0
const labelled=(issue,name)=>issue.labels.some(label=>label.name===name)

export function requestQueue(repo,issues,comments){
  const owner=repo.split('/')[0],latest=new Map()
  const open=issues.filter(i=>i.state==='open'&&!i.pull_request&&positive(i.number))
  const byURL=new Map(open.map(i=>['https://api.github.com/repos/'+repo+'/issues/'+i.number,i]))
  for(const c of comments){
    const issue=byURL.get(c.issue_url)
    if(!issue||!positive(c.id)||c.user?.login!==owner||c.user.type!=='User'||
      c.author_association!=='OWNER'||c.performed_via_github_app||!/^\/rsi(?:\s|$)/.test(c.body))continue
    // A later cancellation or invalid edit also supersedes the previous goal.
    if(c.id>(latest.get(issue)?.id??0))latest.set(issue,c)
  }
  const requests=[]
  for(const [issue,c] of latest){
    if(!c.created_at||c.created_at!==c.updated_at||c.minimized||!c.body.startsWith('/rsi '))continue
    const goal=c.body.slice(5).trim()
    if(!goal||goal.length>300||goal.toLowerCase()==='cancel'||/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(c.body))continue
    requests.push({number:issue.number,comment:c.id,goal,
      paused:labelled(issue,'ai-paused')||labelled(issue,'ai-working'),ready:labelled(issue,'ai-ready')})
  }
  return requests.sort((a,b)=>Number(b.ready)-Number(a.ready)||a.comment-b.comment)
}

export function nextRequest(requests,rows){
  const attempted=new Set(rows.map(r=>r.data.request?.comment))
  const next=requests?.find(r=>!r.paused&&!attempted.has(r.comment))
  if(next)return {number:next.number,comment:next.comment,goal:next.goal}
}

export function requestState(request,requests){
  if(!requests)return 'unavailable'
  const current=requests.find(r=>r.number===request.number&&r.comment===request.comment&&r.goal===request.goal)
  if(!current)return 'withdrawn'
  return current.paused?'paused':'active'
}

export function checkRequest(request,plan){
  assert.ok(positive(request.number)&&positive(request.comment)&&request.goal===plan.goal,
    '本轮目标必须与仓库所有者确认的需求一致')
}
