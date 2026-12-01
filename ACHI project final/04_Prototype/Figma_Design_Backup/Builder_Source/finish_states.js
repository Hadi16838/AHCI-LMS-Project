const demo=$fig.getVarCollection('StudyFlow / Demo state');
for(const name of ['todayPlan','monPlan','cdnPlan'])demo.boolVar({name,values:{Default:false}});
demo.stringVar({name:'confidence',values:{Default:'Medium'}});
demo.numVar({name:'nLimited',values:{Default:9}});
let frames=[];
const rawPage=figma.currentPage;
const sectionB=await figma.getNodeByIdAsync(S.B);
const sectionA=await figma.getNodeByIdAsync(S.A);
const byName=prefix=>rawPage.findOne(n=>n.type==='FRAME'&&n.name.startsWith(prefix+' | '));
const frameA=byName('A_SEARCH');
const pageArea=frameA.findOne(n=>n.type==='FRAME'&&n.name==='Page content');
for(const child of pageArea.children)$fig.get(child.id).remove();
$fig.get(pageArea.id).append(intro('Search academic work','Select a sample search query to see matching academic work.'),card('Search examples',790,[
 H('Search input',[icon('search'),tx('Search','Search sample coursework',14,'Regular','muted')],{...z(754,46),paddingLeft:gap(12),cornerRadius:radius(8),strokes:fill('focus'),strokeWeight:2,fills:fill('canvas')}),
 label('TASK TITLE'),btn('socket programming','A_SEARCH_SOCKET'),label('COURSE'),
 H('Course queries',[btn('Computer Networks','A_ASSESS_CN'),btn('DAA','A_ASSESS_DAA'),btn('Computer Architecture','A_ASSESS_CA')])
]),btn('Back to courses','A_HOME'));
frames.push(screen('A_SEARCH_SOCKET','Search / socket programming','Search','A','courses',[
 intro('Search results','Sample query: socket programming'),table([BY.SOCKET],'A'),btn('Back to search','A_SEARCH')
],'A',pos(19)));
function fControl(l,opt,action){return $fig.instance(C.filter,{name:tag(l,action),props:{Label:l,Option:opt}});}
function statusView(key,status,rows,variable,n,empty,readyFlag=''){
 const results=readyFlag?[tableHeader(),rowFor(BY.QUIZ,'B',readyFlag==='quizReady'?'ready':'',readyFlag)]:[table(rows,'B','pending')];
 const nodes=[
  intro('All Pending Work','Filter unfinished work by assessment status.'),
  H('Pending and completed',[btn('Pending work','B_PENDING',true),btn('Completed / submitted','B_COMPLETED'),btn('Reset filters','B_PENDING')],{itemSpacing:gap(10)}),
  H('Search and sort',[btn('Search task title or course','B_SEARCH'),btn('Sort: earliest deadline','OPEN_FILTER_SORT')],{...wfixed(790),primaryAxisAlignItems:'SPACE_BETWEEN'}),
  H('Filters',[fControl('Course','All courses','OPEN_FILTER_COURSE'),fControl('Task type','All types','OPEN_FILTER_TYPE'),fControl('Status',status,'OPEN_FILTER_STATUS'),fControl('Date range','All dates','OPEN_FILTER_DATE')],{itemSpacing:gap(12)}),
  H('Results',[tx('Result count',n,14,'Semi Bold','ink',null,variable),label('results')],{itemSpacing:gap(4)}),...results
 ];
 if(empty)nodes.push(V(tag('No matches','',empty),[card('Empty state',790,[heading('No pending work matches'),body('Choose another status or reset filters.',754),btn('Reset filters','B_PENDING')])]));
 return screen(key,'Pending work / '+status,'All Pending Work','B','pending',nodes,'B',pos(36+frames.length-1));
}
frames.push(statusView('B_READY','Ready',[BY.QUIZ],'nReady',0,'quizNotReady','quizReady'));
frames.push(statusView('B_NOT_STARTED','Not started',[BY.QUIZ],'nNotStarted',1,'quizReady','quizNotReady'));
frames.push(statusView('B_PREPARING','Preparing',[BY.EXAM],'',1,''));
const menu=byName('FILTER_STATUS');
$fig.get(menu.id).set({height:760});
$fig.get(menu.id).append(...[
 ['Not started','B_NOT_STARTED'],['Preparing','B_PREPARING'],['Ready','B_READY']
].map(([l,a])=>$fig.instance(C.prompt,{name:tag(l,a),props:{Label:l}})));
const bs=await figma.getNodeByIdAsync(S.B);

for(const frame of sectionB.children.filter(n=>n.type==='FRAME')){
 const rail=frame.findOne(n=>n.type==='FRAME'&&n.name==='Today study plan');
 if(!rail)continue;
 const prev=rail.findOne(n=>n.type==='FRAME'&&n.name.includes('Accepted preview'));
 if(prev)$fig.get(prev.id).set({name:tag('Accepted preview','','monPlan')});
 $fig.get(rail.id).append(
  V(tag('One-hour preview','','shortPlan'),[
   shown(V('Practice slot',[label('16:00–17:00 · DAA','brand'),small('Practice assignment',294)],{itemSpacing:gap(4)}),'overduePending','DAA short session'),
   btn('View study plan','B_CALENDAR')],{itemSpacing:gap(6)}),
  V(tag('December plan preview','','cdnPlan'),[small('Your CN project sessions are planned for 30 Nov–2 Dec.',294),btn('View next week','B_CAL_NEXT')],{itemSpacing:gap(6)})
 );
}
const cal=byName('B_CALENDAR');
const mon=cal.findOne(n=>n.type==='FRAME'&&n.name==='Day / Mon');
const monPlan=mon.findOne(n=>n.type==='FRAME'&&n.name.includes('Long study plan'));
$fig.get(monPlan.id).set({name:tag('Accepted Monday sessions','','monPlan')});
const planNote=cal.findOne(n=>n.type==='FRAME'&&n.name.includes('Accepted schedule'));
$fig.get(planNote.id).set({name:tag('Accepted full schedule','','longPlan')});
const calendarArea=cal.findOne(n=>n.type==='FRAME'&&n.name==='Page content');
$fig.get(calendarArea.id).append(V(tag('Short or future plan','','shortPlan'),[small('One-hour schedule accepted. The other work remains pending.',790)]));
$fig.get(calendarArea.id).append(V(tag('Today only','','todayPlan'),[small('Today’s sessions have been accepted. The rest of the week remains unplanned.',790)]));
const nextCal=byName('B_CAL_NEXT');
for (const day of ['Mon 30','Tue 1','Wed 2']){
 const dayNode=nextCal.findOne(n=>n.type==='FRAME'&&n.name==='Day '+day);
 $fig.get(dayNode.id).append(V(tag('CN project sessions','','cdnPlan'),[
  V(tag('Project unfinished','','cdnPending'),[
   $fig.instance(C.cal_study,{name:tag('CN CDN session','B_DETAIL_CDN'),props:{Time:'17:00–18:00',Title:'CN CDN work'}}),
   $fig.instance(C.cal_break,{props:{Time:'18:00–18:15',Title:'Break'}}),
   $fig.instance(C.cal_study,{name:tag('CN CDN session','B_DETAIL_CDN'),props:{Time:'18:15–19:15',Title:'CN CDN work'}})
  ],{itemSpacing:gap(4)})
 ],{itemSpacing:gap(4)}));
}
const today=byName('PL_TODAY_PREVIEW');
const old= today.findOne(n=>n.type==='INSTANCE'&&n.name.includes('Review seven-day plan'));
$fig.get(old.id).set({name:tag('Accept today’s plan','ACCEPT_TODAY'),props:{Label:'Accept today’s plan'}});
const oldCopy=today.findOne(n=>n.type==='TEXT'&&n.characters==='Review the full week before accepting the calendar plan.');
if(oldCopy)$fig.get(oldCopy.id).set({characters:'You can accept just these sessions for today.'});
function pn(title,sub){return V('Panel heading',[H('Title',[heading(title),btn('Close','CLOSE')],{...wfixed(336),primaryAxisAlignItems:'SPACE_BETWEEN'}),small(sub,336)],{itemSpacing:gap(6)});}
function prompt(l,a){return $fig.instance(C.prompt,{name:tag(l,a),props:{Label:l}});}
function chat(c){return $fig.instance(C.chat,{props:{Author:'Study Planner · simulated',Message:c}});}
frames.push(overlay('PL_CDN_FORM','Plan next-week project',[
 pn('Study Planner','CN Mini CDN · due 3 December'),chat('The project falls outside 23–29 November. Plan six hours across the three days before its deadline.'),
 label('AVAILABLE WINDOWS'),small('Mon 30 Nov, Tue 1 Dec, Wed 2 Dec · 17:00–19:30 PKT',328,'ink'),label('ESTIMATED EFFORT: 6 H'),small('Medium confidence · 60-minute sessions · 15-minute breaks · CN project priority.',328),
 btn('Review project plan','SWAP_PL_CDN_PREVIEW',true),btn('Choose a different week','SWAP_PL_WEEK_FORM')
],43));
frames.push(overlay('PL_CDN_PREVIEW','Next-week project preview',[
 pn('Study Planner','Review suggested project sessions'),
 chat('I divided the six-hour project into two one-hour blocks each day, with a break between them. All sessions finish before the fixed 3 December deadline.'),
 ...['Mon 30 Nov','Tue 1 Dec','Wed 2 Dec'].map(x=>V('Day plan',[label(x,'brand'),small('17:00–18:00 work · 18:00–18:15 break · 18:15–19:15 work',328,'ink')],{itemSpacing:gap(4)})),
 badge('Preview · 6 h','Progress'),btn('Accept project plan','ACCEPT_CDN',true),btn('Edit availability','SWAP_PL_CDN_FORM')
],44));
frames.push(overlay('PL_LIMIT_CHANGED','Remaining selected work',[
 pn('Study Planner','Availability check'),H('Effort',[tx('Remaining hours','7',18,'Semi Bold','ink',null,'nLimited'),label('hours remaining / 5 available')]),
 chat('Some selected tasks are now submitted. The remaining estimate still exceeds five hours. Increase availability or choose one task to prioritise.'),
 btn('Use full-week availability','SWAP_PL_WEEK_FORM',true),btn('Choose one hour','SWAP_PL_ONE_FORM')
],45));
frames.push(overlay('PL_LIMIT_FITS','Remaining work fits available time',[
 pn('Study Planner','Availability check'),badge('Fits your window','Success'),
 H('Effort',[tx('Remaining hours','4',18,'Semi Bold','ink',null,'nLimited'),label('hours remaining / 5 available')]),
 chat('The remaining selected work fits five hours. Review the full-week preview for the other due work, or choose one task to prioritise.'),
 btn('Review week inputs','SWAP_PL_WEEK_FORM',true),btn('Choose one hour','SWAP_PL_ONE_FORM')
],46));
const confidence=byName('PL_ESTIMATES');
$fig.get(confidence.id).append(tx('Confidence','Medium',13,'Semi Bold','brand',328,'confidence'),
 H('Confidence controls',[btn('High','CONFIDENCE_HIGH'),btn('Medium','CONFIDENCE_MEDIUM'),btn('Low','CONFIDENCE_LOW')],{itemSpacing:gap(6)}));
const reschedule=byName('PL_RESCHEDULE');
$fig.get(reschedule.id).append(
 V(tag('Today plan','','todayPlan'),[chat('Today’s accepted plan has no CA review slot. Preview your week to plan that session.'),btn('Plan week','SWAP_PL_WEEK_FORM')]),
 V(tag('Project plan','','cdnPlan'),[chat('Your accepted plan covers the CN project next week. Plan this week to schedule a CA review.'),btn('Plan week','SWAP_PL_WEEK_FORM')]));
await $fig.done();
bs.resizeWithoutConstraints(6200,10200);
return {frames:Object.fromEntries(frames.map(n=>[n.node.name.split(' | ')[0],n.node.id]))};
