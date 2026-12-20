import {statuses,open,overdue,dueToday,lateDays,predicates,scenario,group,ordered,filterJobs} from './logic.mjs';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=v=>new Date(v+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const metricDefs=[['overdue','Overdue','red','◷','Past deadline'],['blocked','Blocked','amber','!','Needs unblocking'],['today','Due today','blue','▣','Plan today'],['review','Client review','green','↗','Awaiting feedback']];
const groupDefs=[['attention','Needs attention','red','Overdue or blocked'],['today','Due today','blue','Due today, not blocked'],['review','Waiting for client','green','Pending client review'],['upcoming','Upcoming work','blue','Open, not overdue or blocked'],['completed','Completed','green','Finished jobs']];
let today='',original=[],items=[],people={},clients=[],quick='all',collapsed=new Set(['completed']),limits={},mode='normal';
const filters=()=>({quick,search:$('search').value,client:$('client').value,status:$('status').value,priority:$('priority').value,owner:$('owner').value});
function setTheme(theme){document.documentElement.dataset.theme=theme;try{localStorage.setItem('studio-theme',theme)}catch{}$('theme').innerHTML=theme==='dark'?'☀ <span>Light</span>':'☾ <span>Dark</span>';$('theme').setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' theme')}
let saved;try{saved=localStorage.getItem('studio-theme')}catch{}setTheme(saved|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
function options(el,values){el.insertAdjacentHTML('beforeend',values.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join(''))}
function nav(){
  const current=$('client').value;
  $('navCount').textContent=items.length;
  $('allNav').classList.toggle('selected',!current);
  $('clientNav').innerHTML=clients.map((c,i)=>{
    const count=items.filter(j=>j.client===c.name).length;
    return `<button class="nav-item" data-client="${esc(c.name)}" aria-pressed="${current===c.name}">
      <i class="dot d${i}"></i>${esc(c.name)}<span class="count">${count}</span></button>`;
  }).join('');
}
function metrics(){
  $('metrics').innerHTML=metricDefs.map(([k,label,tone,icon,desc])=>{
    const total=items.filter(j=>predicates[k](j,today)).length;
    return `<button class="metric ${tone}" data-quick="${k}" aria-pressed="${quick===k}">
      <span class="symbol" aria-hidden="true">${icon}</span>
      <span class="metric-copy">${label}<small>${desc}</small></span>
      <strong>${total}</strong></button>`;
  }).join('');
}
function chips(){
  $('quick').innerHTML=[['all','All'],['urgent','Urgent open'],['done','Completed']].map(([k,l])=>
    `<button data-quick="${k}" aria-pressed="${quick===k}">${l}</button>`).join('');
}
function row(j){
  const late=overdue(j,today), due=dueToday(j,today);
  const deadline=late?lateDays(j,today)+'d overdue':due?'Due today':date(j.due);
  const owners=j.owners.map(o=>esc(people[o]?.name||o)).join(', ');
  const priority=j.priority[0].toUpperCase()+j.priority.slice(1);
  return `<button class="job ${late?'late':''} ${j.status}" data-id="${esc(j.id)}">
    <span class="job-main"><b>${esc(j.title)}</b><small>${esc(j.client)} · ${esc(j.brand)} · ${esc(j.id)}</small></span>
    <span class="tag">${statuses[j.status]}</span>
    <span class="priority ${j.priority}">${esc(priority)}</span>
    <span class="owners">${owners}</span>
    <span class="deadline ${due?'blue':''}">${deadline}${late||due?'<small>'+date(j.due)+'</small>':''}</span>
    <span class="arrow" aria-hidden="true">›</span>
  </button>`;
}
function render(){
  const active=document.activeElement;
  const host=active?.parentElement?.id;
  const selector=['quick','client','group','more'].find(k=>active?.dataset[k]);
  nav();metrics();chips();
  const shown=filterJobs(items,today,filters(),people);
  $('subtitle').textContent=items.filter(open).length+' open';
  const selected=metricDefs.find(m=>m[0]===quick);
  $('resultCount').textContent=(selected?selected[1]+' · ':'')+shown.length+' of '+items.length+' jobs';
  if(!shown.length){
    $('workList').innerHTML=`<div class="empty"><span class="cube"></span>
      <h2>${items.length?'No matching jobs':'No jobs in this workspace'}</h2>
      <p>${items.length?'Try another search or remove your filters.':'Choose a different data preview to explore the queue.'}</p>
      <button class="primary" id="emptyAction">${items.length?'Reset filters':'Show full studio'}</button></div>`;
  }else{
    $('workList').innerHTML=groupDefs.map(([key,label,tone,desc])=>{
      const list=ordered(shown.filter(j=>group(j,today)===key),today);
      if(!list.length)return '';
      const folded=collapsed.has(key), limit=limits[key]||8;
      const remaining=list.length-limit;
      return `<section class="group">
        <button class="group-head ${tone}" data-group="${key}" aria-expanded="${!folded}">
          <span class="fold" aria-hidden="true">⌄</span>${label} <b>${list.length}</b><small>${desc}</small>
        </button>
        ${folded?'':`<div class="columns" aria-hidden="true"><span>Job / client</span><span>Status</span><span>Priority</span><span>Owners</span><span>Deadline</span></div>
          ${list.slice(0,limit).map(row).join('')}
          ${remaining>0?'<button class="more" data-more="'+key+'">Show '+Math.min(12,remaining)+' more · '+remaining+' remaining</button>':''}`}
      </section>`;
    }).join('');
  }
  if(selector&&!active.isConnected){
    const root=host?$(host):$('workList');
    [...root.querySelectorAll('button')].find(b=>b.dataset[selector]===active.dataset[selector])?.focus({preventScroll:true});
  }
}
function reveal(){
  limits={};
  collapsed=new Set(quick==='all'&& !filters().search && !filters().status?['completed']:[]);
  render();
}
function toggleMenu(show){
  $('navigation').classList.toggle('visible',show);
  $('menu').setAttribute('aria-expanded',String(show));
}
$('menu').onclick=()=>toggleMenu(!$('navigation').classList.contains('visible'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu')&&(!e.target.closest('aside')||e.target.closest('.nav-item')))toggleMenu(false);
});
function reset(){quick='all';for(const key of ['search','client','status','priority','owner'])$(key).value='';limits={};collapsed=new Set(['completed']);render()}
function setMode(value){mode=value;items=scenario(original,mode);reset()}
function setQuick(k){quick=quick===k?'all':k;reveal()}
function details(id){const j=items.find(i=>i.id===id);if(!j)return;const rows=[['Job ID',j.id],['Client',j.client],['Brand',j.brand],['Type',j.type],['Status',statuses[j.status]],['Priority',j.priority],['Due',j.due],['Owners',j.owners.map(o=>people[o]?people[o].name+' ('+people[o].role+')':o).join(', ')],['Dependency',j.status==='client_review'?'Awaiting client review':j.status==='blocked'?'Blocked — reason and blocker not supplied':'No dependency recorded']];$('detailBody').innerHTML='<p class="muted small">JOB DETAILS</p><h2>'+esc(j.title)+'</h2><dl>'+rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>';$('details').showModal()}
$('closeDetails').onclick=()=>$('details').close();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.quick)setQuick(b.dataset.quick);if(b.dataset.client){$('client').value=b.dataset.client;reveal()}if(b.dataset.group){const k=b.dataset.group;collapsed.has(k)?collapsed.delete(k):collapsed.add(k);render()}if(b.dataset.more){let k=b.dataset.more;limits[k]=(limits[k]||8)+12;render()}if(b.dataset.id)details(b.dataset.id);if(b.id==='emptyAction'){if(!items.length){$('scenario').value='normal';setMode('normal')}else reset()}});
$('allNav').onclick=reset;$('reset').onclick=reset;$('scenario').onchange=e=>setMode(e.target.value);
for(const key of ['search','client','status','priority','owner'])$(key).addEventListener(key==='search'?'input':'change',()=>{reveal()});
async function main(){try{const [work,directory]=await Promise.all(['data/work-items.json','data/people-and-clients.json'].map(async p=>{const r=await fetch(p);if(!r.ok)throw Error('Unable to load '+p);return r.json()}));today=work.today;original=work.items;people=Object.fromEntries(directory.people.map(p=>[p.initials,p]));clients=directory.clients;options($('client'),clients.map(c=>[c.name,c.name]));options($('owner'),directory.people.map(p=>[p.initials,p.name]));options($('status'),Object.entries(statuses));options($('priority'),['urgent','high','normal','low'].map(p=>[p,p[0].toUpperCase()+p.slice(1)]));$('date').textContent=new Date(today+'T00:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});setMode('normal')}catch(err){$('subtitle').textContent='Failed to load work';$('workList').innerHTML='<div class="empty"><h3>Work data could not be loaded</h3><p>Run the project using a local HTTP server, then reload.</p></div>';console.error(err)}}main();
