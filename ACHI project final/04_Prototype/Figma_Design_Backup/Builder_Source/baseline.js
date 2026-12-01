const demo=$fig.getVarCollection('StudyFlow / Demo state');
for (const key of ['overdue','milestone','cdn']){
 demo.boolVar({name:key+'Pending',values:{Default:true}});
 demo.boolVar({name:key+'Submitted',values:{Default:false}});
}
demo.boolVar({name:'quizReady',values:{Default:false}});
demo.boolVar({name:'quizNotReady',values:{Default:true}});
demo.stringVar({name:'priority',values:{Default:'Deadline first'}});
for(const [key,val] of Object.entries({nAll:6,nCN:2,nWeek:4,nAssignments:2,nProgress:3,nCompleted:1,nOverdue:1,nSocket:1,nWeekEffort:12,nFullEffort:18}))demo.numVar({name:key,values:{Default:val}});
let frames=[];
frames.push(screen('A_HOME','Courses','Courses','A','courses',[
 intro('My courses','Choose a course and open its assessments.'),...courseCards('A')
],'A',pos(0)));
let index=1;
for(const course of COURSES){
 const list=TASKS.filter(t=>t.course===course.code);
 frames.push(screen('A_COURSE_'+course.code,course.code+' course overview',course.code+' · Course','A','courses',[
  btn('Back to courses','A_HOME'),intro(course.title,course.description),
  H('Tabs',[btn('Overview','',true),btn('Assessments','A_ASSESS_'+course.code)]),
  card('Course overview',790,[label('COURSE OVERVIEW'),heading('Assessments'),body('Open the assessments section to view academic tasks, their dates and requirements.',754),
   H('Course information',[badge(list.length+' '+(list.length===1?'task':'tasks'),'Progress'),btn('Open assessments','A_ASSESS_'+course.code,true)])
  ])
 ],'A',pos(index++)));
 frames.push(screen('A_ASSESS_'+course.code,course.code+' assessments',course.code+' · Assessments','A','courses',[
  btn('Back to course','A_COURSE_'+course.code),intro(course.title,'Course assessments and requirements.'),
  H('Tabs',[btn('Overview','A_COURSE_'+course.code),btn('Assessments','',true)]),table(list,'A')
 ],'A',pos(index++)));
}
for(const t of TASKS)frames.push(screen('A_DETAIL_'+t.id,t.title+' details','Task details','A','courses',fiscalDetails(t,'A'),'A',pos(index++)));
frames.push(screen('A_SEARCH','Search academic work','Search','A','courses',[
 intro('Search academic work','Choose a sample query to find a course.'),card('Search examples',790,[btn('Computer Networks','A_COURSE_CN'),btn('DAA','A_COURSE_DAA'),btn('AHCI','A_COURSE_AHCI'),small('Search directs the student to the selected course.',754)]),btn('Back to courses','A_HOME')
],'A',pos(index++)));
const start=V('START | Research start',[
 V('Research heading',[label('AHCI RESEARCH PROJECT','brand'),tx('Title','StudyFlow LMS',36,'Bold'),heading('Assignment navigation study'),body('Choose the version assigned by the researcher. The two versions use identical illustrative coursework.',680)],{itemSpacing:gap(10)}),
 H('Version selection',[
  card('Version A',340,[heading('Version A'),body('Course-menu interface',304),btn('Open Version A','RESET_A',true)]),
  card('Version B',340,[heading('Version B'),body('Task-focused interface',304),btn('Open Version B','RESET_B',true)])
 ],{itemSpacing:gap(20)}),
 small('Fixed demo date: Monday, 23 November 2026. All entries are illustrative.',680),btn('Research overview','RESEARCH')
],{...z(1440,900),primaryAxisAlignItems:'CENTER',counterAxisAlignItems:'CENTER',itemSpacing:gap(28),fills:fill('canvas'),...pos(0,2)});
$fig.get(S.OVER).append(start);frames.push(start);
const overview=V('RESEARCH | Overview and user flows',[
 label('COGNITIVE & BEHAVIORAL HCI','brand'),tx('Title','Improving Assignment Navigation Through a Task-Focused Student Dashboard',30,'Bold','ink',1240),
 body('Research question: Does the task-focused dashboard support faster, more accurate deadline and submission-format lookup with less reported mental effort? Planner usefulness is explored separately.',1220),
 H('Navigation routes',[
  card('Version A route',610,[heading('Version A · Course menu'),body('Courses → Selected course → Assessments → Shared task details',570),small('Course-level access to identical deadlines and requirements.',570)]),
  card('Version B route',610,[heading('Version B · Dashboard'),body('Dashboard / All Pending Work → Shared task details',570),small('Cross-course task list, filters, reminder and optional study planner.',570)])
 ],{itemSpacing:gap(20)}),
 card('Research boundary',1240,[heading('Evaluation design'),body('Twenty participants: ten see A first, ten see B first. Time, correctness, errors and mental effort are recorded for the same two core tasks. A seven-day lookup, quiz-topic check and planner activity follow in Version B.',1204),
  body('All dates, coursework, receipt times, planner messages and sessions are illustrative. Benefits are research hypotheses; student observations are still to be collected.',1204)]),
 H('Team',[label('Hadi Kashif · 24K-0715'),label('Sarim · 24K-0861'),label('Aakif Abrar · 24K-0889')],{itemSpacing:gap(24)}),H('Research links',[btn('Research start','START'),btn('Evaluation tasks','EVAL')])
],{...z(1440,900),...padding(40),itemSpacing:gap(20),fills:fill('surface'),...pos(1,2)});
$fig.get(S.OVER).append(overview);frames.push(overview);
await $fig.done();
return {frames:Object.fromEntries(frames.map(n=>[n.node.name.split(' | ')[0],n.node.id]))};
