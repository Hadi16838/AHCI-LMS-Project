const C=CONFIG.components,S=CONFIG.sections;
const colors=$fig.getVarCollection('StudyFlow / Semantic');
const color=k=>colors.getVar('color/'+k);
const gap=n=>colors.getVar('space/'+n);
const radius=n=>colors.getVar('radius/'+n);
const fill=k=>[{type:'SOLID',color:color(k)}];
const z=(w,h)=>({width:w,height:h,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED'});
const wfixed=w=>({width:w,layoutSizingHorizontal:'FIXED'});
const padding=n=>({paddingLeft:gap(n),paddingRight:gap(n),paddingTop:gap(n),paddingBottom:gap(n)});
const tag=(label,action='',show='',value='')=>[action?'GO['+action+']':'',show?'SHOW['+show+']':'',value?'VAL['+value+']':'',label].filter(Boolean).join(' · ');
function tx(label,value,size=14,style='Regular',tone='ink',width=null,variable=''){
  const p={name:tag(label,'','',variable),characters:String(value),fontName:{family:'Inter',style},fontSize:size,fills:fill(tone),textAutoResize:width===null?'WIDTH_AND_HEIGHT':'HEIGHT'};
  if(width!==null)p.width=width;
  return $fig.text(p);
}
function H(name,kids,opts={}){return $fig.autoLayout({name,layoutMode:'HORIZONTAL',itemSpacing:gap(8),counterAxisAlignItems:'CENTER',fills:[],...opts},kids);}
function V(name,kids,opts={}){return $fig.autoLayout({name,layoutMode:'VERTICAL',itemSpacing:gap(8),fills:[],...opts},kids);}
function icon(name){return $fig.instance(C['icon_'+name],{name:'Icon / '+name});}
function btn(label,action,primary=false,show=''){
  return $fig.instance(C[primary?'btnPrimary':'btnSecondary'],{name:tag(label,action,show),props:{Label:label}});
}
function badge(label,kind='Neutral'){return $fig.instance(C['badge'+kind],{props:{Label:label}});}
function navItem(key,label,action,active){return $fig.instance(C['nav_'+key+'_'+(active?'on':'off')],{name:tag(label,action)});}
function label(value,tone='muted',width=null){return tx('Label',value,12,'Semi Bold',tone,width);}
function heading(value,width=null){return tx('Heading',value,20,'Semi Bold','ink',width);}
function body(value,width=760,tone='muted'){return tx('Body',value,14,'Regular',tone,width);}
function small(value,width=760,tone='muted'){return tx('Supporting text',value,12,'Regular',tone,width);}
function card(name,width,children,opts={}){
  return V(name,children,{...wfixed(width),...padding(16),itemSpacing:gap(12),fills:fill('surface'),strokes:fill('line'),strokeWeight:1,cornerRadius:radius(12),...opts});
}
function shown(node,variable,label){node.set({name:tag(label,'',variable)});return node;}
function spacer(w=4,h=1){return $fig.rectangle({name:'Spacer',width:w,height:h,fills:[]});}
function rule(w){return $fig.rectangle({name:'Divider',width:w,height:1,fills:fill('line')});}
const COURSES=[
  {code:'CN',title:'Computer Networks',summary:'2 academic tasks',description:'Socket programming and content delivery networks.'},
  {code:'DAA',title:'Design & Analysis of Algorithms',summary:'2 academic tasks',description:'Algorithm analysis, practice and quizzes.'},
  {code:'TBW',title:'Technical & Business Writing',summary:'1 academic task',description:'Technical writing and structured reports.'},
  {code:'CA',title:'Computer Architecture',summary:'1 academic task',description:'Processor design, pipelining and performance.'},
  {code:'AHCI',title:'Applied Human–Computer Interaction',summary:'1 academic task',description:'Interaction design, prototype and evaluation.'}
];
const TASKS=[
 {id:'OVERDUE',course:'DAA',title:'Practice assignment',type:'Assignment',date:'22 Nov · 11:59 PM',full:'Sunday, 22 November 2026, 11:59 PM PKT',relative:'Overdue · 1 day',status:'Not submitted',effort:'1 h',minutes:60,format:'PDF',instruction:'Solve the scheduling and complexity questions. Show the algorithm steps and final answers.',attachments:'practice_questions.pdf · sample',sample:'DAA_Practice.pdf',state:'overdue'},
 {id:'SOCKET',course:'CN',title:'Socket programming assignment',type:'Assignment',date:'24 Nov · 11:59 PM',full:'Tuesday, 24 November 2026, 11:59 PM PKT',relative:'Tomorrow',status:'In progress',effort:'2 h',minutes:120,format:'ZIP',instruction:'Implement a TCP client and server. Include source files, a short README with run instructions, and one labelled test screenshot.',attachments:'socket_brief.pdf · sample README.txt',sample:'CN_Socket_Programming.zip',state:'socket'},
 {id:'QUIZ',course:'DAA',title:'DAA quiz',type:'Quiz',date:'25 Nov · 10:00 AM',full:'Wednesday, 25 November 2026, 10:00 AM PKT',relative:'In 2 days',status:'Not started',effort:'2 h',minutes:120,topics:['Interval scheduling','Greedy choice and proof idea','Dijkstra’s algorithm'],assessment:'30 minutes · short questions and problem solving'},
 {id:'TBW',course:'TBW',title:'TBW report',type:'Assignment',date:'26 Nov · 11:59 PM',full:'Thursday, 26 November 2026, 11:59 PM PKT',relative:'In 3 days',status:'Submitted',effort:'0 h',minutes:0,format:'PDF',instruction:'Write a structured technical report with a summary, findings and references.',attachments:'report_template.pdf · sample',sample:'TBW_Report.pdf'},
 {id:'EXAM',course:'CA',title:'CA exam',type:'Exam / paper',date:'27 Nov · 9:00 AM',full:'Friday, 27 November 2026, 9:00 AM PKT',relative:'In 4 days',status:'Preparing',effort:'4 h',minutes:240,topics:['RISC-V instructions','Pipeline hazards and forwarding','Branch prediction'],assessment:'90 minutes · written problems'},
 {id:'MILESTONE',course:'AHCI',title:'AHCI prototype milestone',type:'Project',date:'29 Nov · 11:59 PM',full:'Sunday, 29 November 2026, 11:59 PM PKT',relative:'In 6 days',status:'In progress',effort:'3 h',minutes:180,format:'PDF with Figma link',instruction:'Prepare the clickable interface, annotate its main screens and include the Figma prototype link in a PDF.',attachments:'milestone_checklist.pdf · sample',sample:'AHCI_Milestone.pdf',state:'milestone'},
 {id:'CDN',course:'CN',title:'CN Mini CDN project',type:'Project',date:'3 Dec · 11:59 PM',full:'Thursday, 3 December 2026, 11:59 PM PKT',relative:'In 10 days',status:'In progress',effort:'6 h',minutes:360,format:'ZIP',instruction:'Submit source code, configuration notes, README and a short test report. Include evidence of a content request.',attachments:'cdn_project_brief.pdf · sample',sample:'CN_Mini_CDN.zip',state:'cdn'}
];
const BY=Object.fromEntries(TASKS.map(t=>[t.id,t]));
const byCourse=Object.fromEntries(COURSES.map(c=>[c.code,c]));
const pending=TASKS.filter(t=>t.id!=='TBW');
const nextWeek=pending.filter(t=>!['OVERDUE','CDN'].includes(t.id));
function rowFor(t,mode,variant='',show=''){
 let status=t.status,effort=t.effort;
 if(variant==='submitted'){status='Submitted';effort='0 h';}
 if(variant==='ready'){status='Ready';effort='0 h';}
 return $fig.instance(C.taskRow,{name:tag(t.title,mode+'_DETAIL_'+t.id,show),props:{
   Task:t.title,Meta:t.course+' · '+t.type,Due:t.date,Relative:t.relative,Status:status,Effort:effort}});
}
function recordRows(tasks,mode,kind='all'){
 const result=[];
 for(const t of tasks){
   if(t.id==='TBW'){if(kind==='all'||kind==='completed')result.push(rowFor(t,mode));continue;}
   if(t.state){
     if(kind!=='completed')result.push(rowFor(t,mode,'',t.state+'Pending'));
     if(kind!=='pending')result.push(rowFor(t,mode,'submitted',t.state+'Submitted'));
   }else if(kind!=='completed'){
     if(t.id==='QUIZ'){
       result.push(rowFor(t,mode,'','quizNotReady'),rowFor(t,mode,'ready','quizReady'));
     }else result.push(rowFor(t,mode));
   }
 }
 return result;
}
function tableHeader(){
 return H('Task table header',[label('Task',nullTone(),226),label('Deadline (PKT)',nullTone(),146),label('Status',nullTone(),132),label('Effort',nullTone(),58),label('Action',nullTone(),100)],
   {...z(790,34),paddingLeft:gap(12),paddingRight:gap(12),itemSpacing:gap(14),fills:fill('canvas')});
}
function nullTone(){return 'muted';}
function table(tasks,mode,kind='all'){
 return V('Academic work table',[tableHeader(),...recordRows(tasks,mode,kind)],{...wfixed(790),itemSpacing:gap(4)});
}
function brand(){
 return H('StudyFlow brand',[
   H('Logo tile',[icon('courses')],{...z(38,38),primaryAxisAlignItems:'CENTER',cornerRadius:radius(8),fills:fill('brandSoft')}),
   V('Wordmark',[tx('Product','StudyFlow',19,'Bold'),tx('Subtitle','UNIVERSITY LMS',10,'Semi Bold','muted')],{itemSpacing:gap(4)})
 ],{itemSpacing:gap(10)});
}
function sideNav(mode,active){
 const nav=mode==='A'?[['courses','Courses','A_HOME']]:[
  ['dashboard','Dashboard','B_HOME'],['pending','All Pending Work','B_PENDING'],['courses','Courses','B_COURSES'],
  ['calendar','Calendar & Study Plan','B_CALENDAR']];
 return V('Main navigation',[
   V('Brand and links',[brand(),rule(196),...nav.map(([k,label,a])=>navItem(k,label,a,active===k))],{itemSpacing:gap(12)}),
   V('Demo controls',[small('Illustrative prototype data',196),rule(196),btn('Reset demo','RESET_'+mode),btn('Research start','RESET_START')],{itemSpacing:gap(10)})
 ],{...z(220,900),...padding(12),primaryAxisAlignItems:'SPACE_BETWEEN',fills:fill('surface'),strokes:fill('line'),strokeWeight:1});
}
function topBar(title,mode){
 const search=H(tag('Search academic work',mode==='B'?'B_SEARCH':'A_SEARCH'),[icon('search'),tx('Search placeholder','Search academic work',13,'Regular','muted')],{
  ...z(334,42),paddingLeft:gap(12),cornerRadius:radius(8),fills:fill('canvas'),strokes:fill('line'),strokeWeight:1});
 return H('Top bar',[
  tx('Page title',title,22,'Semi Bold','ink',304),search,
  V('Fixed demonstration date',[label('MON 23 NOV 2026','muted'),small('Demo date · PKT',150)],{itemSpacing:gap(4)}),
  H('Student profile',[icon('user'),V('Profile label',[tx('Name','Student',13,'Semi Bold'),tx('Role','Demo account',11,'Regular','muted')],{itemSpacing:gap(4)})],{itemSpacing:gap(8)})
 ],{...z(1220,76),...padding(16),itemSpacing:gap(24),primaryAxisAlignItems:'SPACE_BETWEEN',fills:fill('surface'),strokes:fill('line'),strokeWeight:1});
}
function rail(mode){
 if(mode==='A')return V('Course menu support',[
   card('Study context',328,[label('TODAY'),heading('Monday, 23 November',294),small('Use Courses to access assessments. All deadlines use Pakistan Standard Time.',294)]),
   card('Academic calendar note',328,[label('COURSEWORK'),body('The assessments within each course contain their deadlines, instructions and submission or preparation status.',294)])
 ],{...z(376,824),...padding(24),itemSpacing:gap(16),fills:fill('canvas')});
 const planOff=V(tag('No accepted plan','','planOff'),[small('No study sessions accepted yet.',294),btn('Suggest a plan','OPEN_PL_WELCOME',true)],{itemSpacing:gap(10)});
 const planOn=V(tag('Accepted preview','','monPlan'),[
  shown(V('CN item',[label('16:00–17:00 · CN','brand'),small('Socket programming',294)],{itemSpacing:gap(4)}),'socketPending','CN accepted session'),
  shown(V('DAA overdue item',[label('17:15–18:15 · DAA','brand'),small('Practice assignment',294)],{itemSpacing:gap(4)}),'overduePending','DAA accepted session'),
  small('15-minute breaks between sessions.',294),btn('View study plan','B_CALENDAR')],{itemSpacing:gap(8)});
 return V('Study and reminder rail',[
   card('Planner trigger',328,[H('Planner title',[icon('planner'),heading('Study Planner')]),small('Organise upcoming work around your available time.',294),btn('Open Study Planner','OPEN_PL_WELCOME',true),small('Simulated assistant · suggestions only',294)]),
   card('Today study plan',328,[label('MON 23 NOV'),heading('Today’s study plan',294),planOff,planOn,
      V(tag('One-hour preview','','shortPlan'),[shown(V('Practice slot',[label('16:00–17:00 · DAA','brand'),small('Practice assignment',294)],{itemSpacing:gap(4)}),'overduePending','DAA short session'),btn('View study plan','B_CALENDAR')]),
      V(tag('December plan preview','','cdnPlan'),[small('Your CN project sessions are planned for 30 Nov–2 Dec.',294),btn('View next week','B_CAL_NEXT')])]),
   card('Daily reminder',328,[H('Reminder title',[icon('bell'),heading('Daily reminder')]),
    V(tag('Daily reminder on','','reminderOn'),[label('ON · EVERY DAY','success'),tx('Reminder time','8:00 AM PKT',14,'Semi Bold','ink',null,'reminderTime'),small('Review deadlines and today’s study plan.',294)],{itemSpacing:gap(4)}),
    V(tag('Daily reminder off','','reminderOff'),[label('OFF','muted'),small('Daily reminders are paused.',294)],{itemSpacing:gap(4)}),btn('Reminder settings','OPEN_REMINDER'),small('Demo notification settings',294)]),
 ],{...z(376,824),...padding(24),itemSpacing:gap(14),fills:fill('canvas')});
}
function screen(key,display,title,mode,active,children,sec,position){
 const work=V('Page content',children,{...z(844,824),...padding(24),itemSpacing:gap(14),fills:fill('canvas'),clipsContent:true});
 const shell=H(key+' | '+display,[sideNav(mode,active),V('Application',[topBar(title,mode),H('Workspace',[work,rail(mode)],{...z(1220,824),itemSpacing:0})],{...z(1220,900),itemSpacing:0})],{...z(1440,900),itemSpacing:0,fills:fill('canvas'),clipsContent:true,...position});
 $fig.get(S[sec]).append(shell);return shell;
}
function pos(index,columns=4,width=1440,height=900){return {x:40+(index%columns)*(width+92),y:56+Math.floor(index/columns)*(height+90)};}
function intro(title,description){return V('Page introduction',[heading(title,790),body(description,790)],{itemSpacing:gap(4)});}
function courseCards(mode){
 const items=COURSES.map(c=>$fig.instance(C.courseCard,{name:tag(c.title,mode==='A'?'A_COURSE_'+c.code:'B_COURSE_'+c.code),props:{Code:c.code,Title:c.title,Summary:c.summary}}));
 return [H('Course row 1',items.slice(0,2),{itemSpacing:gap(16)}),H('Course row 2',items.slice(2,4),{itemSpacing:gap(16)}),H('Course row 3',items.slice(4,5),{itemSpacing:gap(16)})];
}
function fiscalDetails(t,mode){
 const assignment=Boolean(t.format);
 const states=t.state?[
  H(tag('Status pending','',t.state+'Pending'),[badge(t.status,t.id==='OVERDUE'?'Danger':'Progress'),label(t.effort+' remaining')]),
  H(tag('Status submitted','',t.state+'Submitted'),[badge('Submitted','Success'),label('0 h remaining')])
 ]:t.id==='QUIZ'?[
  H(tag('Quiz not ready','','quizNotReady'),[badge('Not started'),label('2 h estimated')]),
  H(tag('Quiz ready','','quizReady'),[badge('Ready','Success'),label('0 h remaining · quiz still upcoming')])
 ]:[H('Task status',[badge(t.status,t.id==='TBW'?'Success':'Warning'),label(t.effort+(t.id==='TBW'?'':' remaining'))])];
 const header=card('Task overview',790,[label(t.course+'  /  '+t.type,'brand'),tx('Task name',t.title,24,'Semi Bold','ink',754),...states,
  rule(754),label(assignment?'SUBMISSION DEADLINE':'ASSESSMENT DATE AND TIME'),tx('Exact date and time',t.full,17,'Semi Bold','ink',754),small(t.relative,754)],{itemSpacing:gap(8)});
 const result=[btn('Back','BACK'),header];
 if(assignment){
   result.push(card('Requirements',790,[
    heading('Instructions and requirements'),body(t.instruction,754),H('Format row',[label('Required submission format','muted',220),badge(t.format,'Progress')]),
    H('Attachments',[icon('file'),small(t.attachments,720)]),
   ]));
   if(t.state){
     result.push(V(tag('Pending assignment actions','',t.state+'Pending'),[
       H('Actions',[btn('Simulate submission','OPEN_SUB_'+t.id+'_SELECT',true),...(mode==='B'?[btn('Add to study plan','PLAN_'+t.id)]:[])])
     ],{itemSpacing:gap(6)}));
     result.push(V(tag('Submission receipt','',t.state+'Submitted'),[
       card('Receipt summary',790,[H('Success',[icon('check'),heading('Submission received')]),small(t.sample+' · 23 Nov 2026, 4:42 PM PKT · Sample receipt',754),btn('View receipt','OPEN_SUB_'+t.id+'_RECEIPT')])
     ]));
   }else{
     result.push(card('Receipt summary',790,[H('Success',[icon('check'),heading('Submitted')]),small(t.sample+' · 23 Nov 2026, 9:00 AM PKT · Illustrative receipt',754)]));
   }
 }else{
   const checklist=t.topics.map(topic=>H('Checklist row',[label('○','muted'),body(topic,700,'ink')]));
   result.push(card('Preparation requirements',790,[
    heading('Topics to prepare'),...t.id==='QUIZ'?[V(tag('Checklist','','quizNotReady'),checklist,{itemSpacing:gap(8)}),
      V(tag('Ready checklist','','quizReady'),t.topics.map(topic=>H('Completed topic',[icon('check'),body(topic,700,'success')])),{itemSpacing:gap(8)})]:checklist,
    rule(754),label('ASSESSMENT FORMAT'),body(t.assessment,754),
    small('Preparation status is separate from attendance. The assessment remains upcoming until it occurs.',754)
   ]));
   const buttons=[...(mode==='B'?[btn('Plan preparation','PLAN_'+t.id,true)]:[]),
    ...(t.id==='QUIZ'?[btn('Mark preparation ready','QUIZ_READY',false,'quizNotReady'),btn('Reopen preparation','QUIZ_REOPEN',false,'quizReady')]:[])];
   if(buttons.length)result.push(H('Preparation actions',buttons,{itemSpacing:gap(10)}));
 }
 return result;
}
function overlay(key,display,children,index,w=376,h=824,columns=12){
 const p=pos(index,columns,400,840);
 const shell=V(key+' | '+display,children,{...z(w,h),...padding(20),itemSpacing:gap(12),fills:fill('surface'),strokes:fill('line'),strokeWeight:1,clipsContent:true,...p});
 $fig.get(S.P).append(shell);return shell;
}
