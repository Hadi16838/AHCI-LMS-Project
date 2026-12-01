const demo=$fig.getVarCollection('StudyFlow / Demo state');
for(const [key,val] of Object.entries({nDAA:2,nAHCI:1,nProjects:2,nEarly:2,nLate:1,nQuiz:1,nReady:0,nNotStarted:1}))demo.numVar({name:key,values:{Default:val}});
demo.boolVar({name:'longPlan',values:{Default:false}});
demo.boolVar({name:'shortPlan',values:{Default:false}});
demo.boolVar({name:'cnEmpty',values:{Default:false}});
demo.boolVar({name:'noWeekSubmissions',values:{Default:false}});
let frames=[],index=0;
function add(key,display,title,active,kids){frames.push(screen(key,display,title,'B',active,kids,'B',pos(index++)));}
function stat(labelText,value,variable=''){
 if(!variable)return $fig.instance(C.stat,{props:{Value:value,Label:labelText}});
 return card('Summary '+labelText,252,[tx('Summary value',value,20,'Semi Bold','ink',null,variable),small(labelText,216)],{...z(252,72),...padding(12),itemSpacing:gap(4)});
}
add('B_HOME','Dashboard','Dashboard','dashboard',[
 H('Summary indicators',[stat('Pending work','6','nAll'),stat('Due today','0'),stat('Upcoming quizzes / exams','2')],{itemSpacing:gap(16)}),
 V('Seven-day title',[H('Title and link',[heading('Due in the Next 7 Days'),btn('View all pending work','B_PENDING')],{...wfixed(790),primaryAxisAlignItems:'SPACE_BETWEEN'}),body('23–29 November 2026 · Today and the next six calendar days.',790)],{itemSpacing:gap(4)}),
 table(nextWeek,'B','pending'),
 H('Overdue heading',[heading('Overdue work'),badge('Past deadline','Danger')],{itemSpacing:gap(12)}),
 ...recordRows([BY.OVERDUE],'B','pending'),
 V(tag('No overdue tasks','','overdueSubmitted'),[small('No overdue unfinished work.',790)]),
 small('Deadlines are shown in PKT. Submitted work is available under All Pending Work → Completed.',790)
]);
function filter(labelText,option,action){
 return $fig.instance(C.filter,{name:tag(labelText,action),props:{Label:labelText,Option:option}});
}
const filters=[
 {id:'B_PENDING',title:'All pending',course:'All courses',type:'All types',status:'All statuses',date:'All dates',rows:pending,n:6,var:'nAll'},
 {id:'B_CN',title:'Computer Networks',course:'CN',type:'All types',status:'All statuses',date:'All dates',rows:[BY.SOCKET,BY.CDN],n:2,var:'nCN',empty:'cnEmpty'},
 {id:'B_DAA',title:'DAA',course:'DAA',type:'All types',status:'All statuses',date:'All dates',rows:[BY.OVERDUE,BY.QUIZ],n:2,var:'nDAA'},
 {id:'B_TBW',title:'TBW',course:'TBW',type:'All types',status:'All statuses',date:'All dates',rows:[],n:0},
 {id:'B_CA',title:'CA',course:'CA',type:'All types',status:'All statuses',date:'All dates',rows:[BY.EXAM],n:1},
 {id:'B_AHCI',title:'AHCI',course:'AHCI',type:'All types',status:'All statuses',date:'All dates',rows:[BY.MILESTONE],n:1,var:'nAHCI',empty:'milestoneSubmitted'},
 {id:'B_ASSIGNMENTS',title:'Assignments',course:'All courses',type:'Assignment',status:'All statuses',date:'All dates',rows:[BY.OVERDUE,BY.SOCKET],n:2,var:'nAssignments',empty:'assignmentsEmpty'},
 {id:'B_QUIZZES',title:'Quizzes',course:'All courses',type:'Quiz',status:'All statuses',date:'All dates',rows:[BY.QUIZ],n:1},
 {id:'B_EXAMS',title:'Exams / papers',course:'All courses',type:'Exam / paper',status:'All statuses',date:'All dates',rows:[BY.EXAM],n:1},
 {id:'B_PROJECTS',title:'Projects',course:'All courses',type:'Project',status:'All statuses',date:'All dates',rows:[BY.MILESTONE,BY.CDN],n:2,var:'nProjects',empty:'projectsEmpty'},
 {id:'B_PROGRESS',title:'In-progress tasks',course:'All courses',type:'All types',status:'In progress',date:'All dates',rows:[BY.SOCKET,BY.MILESTONE,BY.CDN],n:3,var:'nProgress',empty:'progressEmpty'},
 {id:'B_OVERDUE',title:'Overdue tasks',course:'All courses',type:'All types',status:'Overdue',date:'All dates',rows:[BY.OVERDUE],n:1,var:'nOverdue',empty:'overdueSubmitted'},
 {id:'B_WEEK',title:'Due this week',course:'All courses',type:'All types',status:'All statuses',date:'23–29 Nov',rows:nextWeek,n:4,var:'nWeek'},
 {id:'B_DEC',title:'Due next week',course:'All courses',type:'All types',status:'All statuses',date:'30 Nov–6 Dec',rows:[BY.CDN],n:1,var:'nLate',empty:'cdnSubmitted'},
 {id:'B_EFFORT',title:'Sorted by effort',course:'All courses',type:'All types',status:'All statuses',date:'All dates',rows:[BY.CDN,BY.EXAM,BY.MILESTONE,BY.SOCKET,BY.QUIZ,BY.OVERDUE],n:6,var:'nAll',effort:true},
 {id:'B_EMPTY',title:'No matches',course:'CN',type:'Quiz',status:'All statuses',date:'All dates',rows:[],n:0},
 {id:'B_SEARCH_SOCKET',title:'Socket search',course:'All courses',type:'All types',status:'All statuses',date:'All dates',rows:[BY.SOCKET],n:1,var:'nSocket',empty:'socketSubmitted',query:'socket programming'},
 {id:'B_SEARCH_CN',title:'CN search',course:'All courses',type:'All types',status:'All statuses',date:'All dates',rows:[BY.SOCKET,BY.CDN],n:2,var:'nCN',empty:'cnEmpty',query:'Computer Networks'}
];
for(const x of ['assignmentsEmpty','projectsEmpty','progressEmpty'])demo.boolVar({name:x,values:{Default:false}});
function filterContent(f){
 const search=H(tag('Task or course search','B_SEARCH'),[icon('search'),tx('Search',f.query||'Search task title or course',13,'Regular',f.query?'ink':'muted')],{...z(430,42),paddingLeft:gap(12),cornerRadius:radius(8),fills:fill('surface'),strokes:fill('line'),strokeWeight:1});
 const toolRow=H('Pending and completed',[btn('Pending work','B_PENDING',true),btn('Completed / submitted','B_COMPLETED'),btn('Reset filters','B_PENDING')],{...wfixed(790),itemSpacing:gap(10)});
 const filterRow=H('Filters',[filter('Course',f.course,'OPEN_FILTER_COURSE'),filter('Task type',f.type,f.course==='CN'?'OPEN_FILTER_TYPE_CN':'OPEN_FILTER_TYPE'),filter('Status',f.status,'OPEN_FILTER_STATUS'),filter('Date range',f.date,'OPEN_FILTER_DATE')],{...wfixed(790),itemSpacing:gap(12)});
 const counts=H('Result count',[tx('Result number',f.n,14,'Semi Bold','ink',null,f.var||''),label('results')],{itemSpacing:gap(4)});
 const sortBtn=btn(f.effort?'Sort: remaining effort':'Sort: earliest deadline','OPEN_FILTER_SORT');
 let content=[];
 if(f.rows.length){
  if(f.effort){
    const first=f.rows.filter(t=>!['QUIZ','OVERDUE'].includes(t.id));
    content=[V('Effort sorted work',[tableHeader(),...recordRows(first,'B','pending'),rowFor(BY.QUIZ,'B','','quizNotReady'),...recordRows([BY.OVERDUE],'B','pending'),rowFor(BY.QUIZ,'B','ready','quizReady')],{itemSpacing:gap(4)})];
  }else content=[table(f.rows,'B','pending')];
  if(f.empty)content.push(V(tag('Empty result','',''+f.empty),[card('No matches',790,[heading('No pending work matches'),body('Try a different filter or view completed work.',754),btn('Reset filters','B_PENDING')])]));
 }else content=[card('No matches',790,[heading('No pending work matches'),body(f.course==='TBW'?'The TBW report has been submitted. View completed work to see it.':'Try another course, assessment type or date range.',754),H('Empty state actions',[btn('Reset filters','B_PENDING',true),btn('View completed work','B_COMPLETED')])])];
 return [intro('All Pending Work','Assignments, projects, quizzes and exams across all courses.'),toolRow,
  H('Search and sort',[search,sortBtn],{...wfixed(790),primaryAxisAlignItems:'SPACE_BETWEEN'}),filterRow,
  counts,...content];
}
for(const f of filters)add(f.id,'Pending work / '+f.title,'All Pending Work','pending',filterContent(f));
add('B_COMPLETED','Completed and submitted','All Pending Work','pending',[
 intro('Completed / submitted work','Submitted assignments are kept here for reference. Upcoming assessments remain pending even when you are ready.'),
 H('Pending and completed',[btn('Pending work','B_PENDING'),btn('Completed / submitted','',true)]),
 H('Results',[tx('Completed count','1',14,'Semi Bold','ink',null,'nCompleted'),label('results')],{itemSpacing:gap(4)}),
 table(TASKS,'B','completed')
]);
add('B_SEARCH','Search academic work','Search','pending',[
 intro('Search academic work','Select a sample search query to see task-title or course results.'),
 card('Search examples',790,[H('Search input',[icon('search'),tx('Input','Search sample coursework',14,'Regular','muted')],{...z(754,46),paddingLeft:gap(12),cornerRadius:radius(8),fills:fill('canvas'),strokes:fill('focus'),strokeWeight:2}),
  label('TASK TITLE'),btn('socket programming','B_SEARCH_SOCKET'),label('COURSE'),H('Course queries',[btn('Computer Networks','B_SEARCH_CN'),btn('DAA','B_DAA'),btn('Computer Architecture','B_CA')])]),btn('Back to pending work','B_PENDING')
]);
add('B_COURSES','Courses','Courses','courses',[intro('My courses','View all assessments and task details within an individual course.'),...courseCards('B')]);
for(const course of COURSES){
 add('B_COURSE_'+course.code,course.code+' course details',course.code+' · Course','courses',[
  btn('Back to courses','B_COURSES'),intro(course.title,course.description),heading('Assessments'),table(TASKS.filter(t=>t.course===course.code),'B')
 ]);
}
for(const t of TASKS)add('B_DETAIL_'+t.id,t.title+' details','Task details','courses',fiscalDetails(t,'B'));

function calSlot(kind,time,title,action='',show=''){
 return $fig.instance(C['cal_'+kind],{name:tag(title,action,show),props:{Time:time,Title:title}});
}
const schedule=[
 {day:'Mon',date:'23 Nov',available:'16:00–20:00',fixed:[],study:[
  ['study','16:00–17:00','CN socket','B_DETAIL_SOCKET','socketPending'],
  ['break','17:00–17:15','Break'],
  ['study','17:15–18:15','DAA practice','B_DETAIL_OVERDUE','overduePending'],
  ['break','18:15–18:30','Break'],
  ['study','18:30–19:30','CN socket','B_DETAIL_SOCKET','socketPending']]},
 {day:'Tue',date:'24 Nov',available:'17:00–21:00',fixed:[['fixed','11:59 PM','CN due','B_DETAIL_SOCKET']],study:[
  ['study','17:00–18:00','DAA quiz prep','B_DETAIL_QUIZ','quizNotReady'],
  ['break','18:00–18:15','Break'],
  ['study','18:15–19:15','DAA quiz prep','B_DETAIL_QUIZ','quizNotReady']]},
 {day:'Wed',date:'25 Nov',available:'17:00–20:00',fixed:[['fixed','10:00 AM','DAA quiz','B_DETAIL_QUIZ']],study:[
  ['break','18:00–18:15','Break'],['study','18:15–19:15','CA review','B_DETAIL_EXAM']]},
 {day:'Thu',date:'26 Nov',available:'16:00–19:00',fixed:[['fixed','11:59 PM','TBW · submitted','B_DETAIL_TBW']],study:[
  ['study','16:00–17:00','CA review','B_DETAIL_EXAM'],['break','17:00–17:15','Break'],['study','17:15–18:15','CA review','B_DETAIL_EXAM']]},
 {day:'Fri',date:'27 Nov',available:'16:00–19:00',fixed:[['fixed','9:00 AM','CA exam','B_DETAIL_EXAM']],study:[['study','16:00–17:00','AHCI project','B_DETAIL_MILESTONE','milestonePending']]},
 {day:'Sat',date:'28 Nov',available:'14:00–17:00',fixed:[],study:[['study','14:00–15:00','AHCI project','B_DETAIL_MILESTONE','milestonePending']]},
 {day:'Sun',date:'29 Nov',available:'15:00–17:00',fixed:[['fixed','11:59 PM','AHCI due','B_DETAIL_MILESTONE']],study:[['study','15:00–16:00','AHCI project','B_DETAIL_MILESTONE','milestonePending']]}
];
function moveSlot(day){
 const original=day==='Wed';
 const state=original?'originalSlot':'movedSlot';
 const time=original?'17:00–18:00':'19:30–20:30';
 const target=original?'OPEN_CAL_SESSION':'OPEN_CAL_MOVED';
 return V(tag('Editable CA session','',state),[
  calSlot('study',time,'CA review',target,'slotUnfinished'),calSlot('done',time,'CA · done',target,'slotDone')
 ],{itemSpacing:gap(4)});
}
function dayCol(d){
 const full=d.study.map(s=>calSlot(...s));
 if(d.day==='Wed')full.unshift(moveSlot('Wed'));
 if(d.day==='Tue')full.push(moveSlot('Tue'));
 const short=d.day==='Mon'?[calSlot('study','16:00–17:00','DAA practice','B_DETAIL_OVERDUE','overduePending')]:[];
 return V('Day / '+d.day,[
  V('Date header',[label(d.day,'ink'),tx('Date',d.date,12,'Semi Bold','ink'),small(d.available,104)],{...wfixed(104),itemSpacing:gap(4)}),
  ...d.fixed.map(s=>calSlot(...s)),
  V(tag('Long study plan','','longPlan'),full,{itemSpacing:gap(6)}),
  V(tag('One-hour study plan','','shortPlan'),short,{itemSpacing:gap(6)})
 ],{...wfixed(104),itemSpacing:gap(6)});
}
add('B_CALENDAR','Calendar and weekly study plan','Calendar & Study Plan','calendar',[
 intro('Weekly calendar','23–29 November 2026 · Fixed deadlines and editable study sessions.'),
 H('Week controls',[btn('Next week','B_CAL_NEXT'),btn('Open Study Planner','OPEN_PL_WELCOME',true)],{...wfixed(790),primaryAxisAlignItems:'SPACE_BETWEEN'}),
 H('Calendar legend',[badge('Fixed assessment','Warning'),badge('Study session','Progress'),badge('Break / free time')],{itemSpacing:gap(8)}),
 V(tag('Unplanned','','planOff'),[small('Example availability is shown below. Accept a suggested plan to add study sessions.',790)]),
 V(tag('Accepted schedule','','planOn'),[small('Accepted study plan. Select the CA review session to move it, see details or mark it complete.',790)]),
 H('Calendar week',schedule.map(dayCol),{itemSpacing:gap(10),counterAxisAlignItems:'MIN'}),
 small('Assessment deadlines remain fixed when study sessions are moved. All times are PKT.',790)
]);
add('B_CAL_NEXT','Calendar 30 November–6 December','Calendar & Study Plan','calendar',[
 intro('Weekly calendar','30 November–6 December 2026 · Fixed deadlines.'),
 H('Week controls',[btn('Previous week','B_CALENDAR'),btn('Open Study Planner','OPEN_PL_WELCOME',true)]),
 H('Week grid',['Mon 30','Tue 1','Wed 2','Thu 3','Fri 4','Sat 5','Sun 6'].map((v,i)=>V('Day '+v,[label(v,'ink'),...(i===3?[calSlot('fixed','11:59 PM','CN CDN due','B_DETAIL_CDN')]:[small('Available',104)])],{...wfixed(104),itemSpacing:gap(8)})),{itemSpacing:gap(10),counterAxisAlignItems:'MIN'}),
 card('Following week',790,[heading('CN Mini CDN project'),body('Deadline: Thursday, 3 December 2026, 11:59 PM PKT. Estimated 6 h remaining in the initial demo state.',754),btn('View project','B_DETAIL_CDN')])
]);
await $fig.done();
return {frames:Object.fromEntries(frames.map(n=>[n.node.name.split(' | ')[0],n.node.id])),count:frames.length};
