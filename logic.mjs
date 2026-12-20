export const statuses={todo:'To do',in_progress:'In progress',client_review:'Client review',blocked:'Blocked',done:'Done'};
export const ranks={urgent:0,high:1,normal:2,low:3};
export const open=j=>j.status!=='done';
export const overdue=(j,t)=>open(j)&&j.due<t;
export const dueToday=(j,t)=>open(j)&&j.due===t;
export const lateDays=(j,t)=>Math.round((Date.parse(t)-Date.parse(j.due))/86400000);
export const predicates={all:()=>true,overdue,blocked:j=>j.status==='blocked',today:dueToday,review:j=>j.status==='client_review',urgent:j=>open(j)&&j.priority==='urgent',done:j=>!open(j)};
export function scenario(items,mode){if(mode==='empty')return [];if(mode==='overload')return Array.from({length:5},(_,i)=>items.map(j=>({...j,id:i===0?j.id:j.id+'-D'+(i+1)}))).flat();return items.slice()}
export function group(j,t){if(!open(j))return 'completed';if(overdue(j,t)||j.status==='blocked')return 'attention';if(dueToday(j,t))return 'today';if(j.status==='client_review')return 'review';return 'upcoming'}
export function ordered(items,t){return items.slice().sort((a,b)=>Number(b.status==='blocked'&&overdue(b,t))-Number(a.status==='blocked'&&overdue(a,t))||Number(overdue(b,t))-Number(overdue(a,t))||Number(b.status==='blocked')-Number(a.status==='blocked')||a.due.localeCompare(b.due)||ranks[a.priority]-ranks[b.priority]||a.id.localeCompare(b.id))}
export function filterJobs(items,t,filters,people){const query=filters.search.toLowerCase().trim();return items.filter(j=>predicates[filters.quick](j,t)&&(!filters.client||j.client===filters.client)&&(!filters.status||j.status===filters.status)&&(!filters.priority||j.priority===filters.priority)&&(!filters.owner||j.owners.includes(filters.owner))&&(!query||[j.id,j.title,j.client,j.brand,j.type,statuses[j.status],j.priority,j.due,...j.owners.flatMap(o=>[o,people[o]?.name,people[o]?.role])].join(' ').toLowerCase().includes(query)))}
