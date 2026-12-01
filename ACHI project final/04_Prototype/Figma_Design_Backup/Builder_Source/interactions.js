const frames=[];
let idx=0;
function o(key,title,children,h=824,w=376){
 const node=overlay(key,title,children,idx++,w,h,12);
 frames.push(node);return node;
}
function oHead(title,sub=''){
 return V('Overlay heading',[H('Panel title',[heading(title),btn('Close','CLOSE')],{...wfixed(336),primaryAxisAlignItems:'SPACE_BETWEEN'}),...(sub?[small(sub,336)]:[])],{itemSpacing:gap(6)});
}
function say(message,author='Study Planner · simulated') {return $fig.instance(C.chat,{props:{Author:author,Message:message}});}
function prompt(text,to,show=''){return $fig.instance(C.prompt,{name:tag(text,to,show),props:{Label:text}});}
function dialog(title,msg){return $fig.instance(C.dialog,{props:{Title:title,Message:msg}});}
function mini(text,width=330,tone='muted'){return small(text,width,tone);}
function plHeader(sub='Simulated study suggestions'){return oHead('Study Planner',sub);}
function actions(items){return H('Panel actions',items,{itemSpacing:gap(6)});}
function panelGroup(title,kids){return V(title,[label(title),...kids],{itemSpacing:gap(6)});}
function inputChoice(labelText,value,to){return V(tag(labelText,to),[label(labelText),H('Input',[tx('Value',value,13,'Medium','ink',286),icon('arrow')],{...z(328,36),paddingLeft:gap(8),fills:fill('canvas'),strokes:fill('line'),strokeWeight:1,cornerRadius:radius(6)})],{itemSpacing:gap(4)});}

o('PL_WELCOME','Planner / conversation start',[
 plHeader(),say('Tell me when you are available, and I’ll help you organise your upcoming work.'),
 label('TRY A PROMPT'),prompt('Plan my next seven days.','SWAP_PL_WEEK_FORM'),prompt('What should I work on today?','SWAP_PL_TODAY_FORM'),prompt('Help me prepare for my quiz.','SWAP_PL_QUIZ_FORM'),
 prompt('I only have one hour today.','SWAP_PL_ONE_FORM'),prompt('Reschedule an unfinished session.','SWAP_PL_RESCHEDULE'),
 mini('Nothing will be added to your calendar until you accept a preview.')
]);

function availabilityForm(kind){
 const one=kind==='one';
 const limited=kind==='limited';
 const quiz=kind==='quiz';
 const today=kind==='today';
 const title=one?'One hour today':limited?'Limited availability':quiz?'Quiz preparation':today?'Today’s priorities':'Next seven days';
 const windows=one?'Mon 23 Nov, 16:00–17:00':limited?'Mon 16:00–18:00 • Wed 17:00–20:00':today?'Mon 16:00–20:00':'Mon 16:00–20:00 · Tue 17:00–21:00\nWed 17:00–20:00 · Thu 16:00–19:00\nFri 16:00–19:00 · Sat 14:00–17:00\nSun 15:00–17:00';
 const avail=one?'1 available hour':limited?'5 available hours':today?'4 available hours':'22 available hours';
 const duration=one?'60 min · single session':'60-minute sessions · 15-minute breaks';
 const scope=limited?'Selected CN, CA and AHCI work requires about 9 h.':one?'Select one task for the hour; other work remains pending.':today?'Overdue practice and CN assignment: 3 h before breaks.':'Due this week plus overdue work (initial estimate: 12 h).';
 return [
 plHeader('Availability and preferences'),say(title+'. Review your inputs before generating.'),
 panelGroup('AVAILABLE DAYS AND WINDOWS',[mini(windows,328,'ink'),badge(avail,'Progress'),actions([btn('Week preset','SWAP_PL_WEEK_FORM'),btn('5 h preset','SWAP_PL_LIMIT_FORM')])]),
 panelGroup('ESTIMATED REMAINING EFFORT',[mini(scope,328),mini('CN 2h · DAA quiz 2h · CA 4h · AHCI 3h · practice 1h. Task estimates are editable in the example input.',328),btn('Review effort & confidence','SWAP_PL_ESTIMATES')]),
 panelGroup('SESSION PREFERENCE',[mini(duration,328,'ink'),mini('Confidence: '+(quiz?'Low for the DAA quiz; medium elsewhere.':'Medium for the example tasks; review or change.'),328)]),
 panelGroup('PRIORITY',[tx('Selected priority',quiz?'DAA quiz':'Deadline first',13,'Semi Bold','brand',328,'priority'),actions([btn('Deadline first','PRIORITY_DEADLINE'),btn('DAA quiz','PRIORITY_QUIZ')])]),
 actions([btn('Generate preview',one?'SWAP_PL_ONE_PREVIEW':limited?'SWAP_PL_INSUFFICIENT':today?'SWAP_PL_TODAY_PREVIEW':'SWAP_PL_PREVIEW',true),btn('Back','SWAP_PL_WELCOME')]),
 mini('Illustrative inputs · no calendar changes yet.')
 ];
}
o('PL_WEEK_FORM','Seven-day availability',availabilityForm('week'));
o('PL_QUIZ_FORM','Quiz-focused availability',availabilityForm('quiz'));
o('PL_TODAY_FORM','Today’s availability',availabilityForm('today'));
o('PL_ONE_FORM','One-hour availability',availabilityForm('one'));
o('PL_LIMIT_FORM','Five-hour availability',availabilityForm('limited'));
o('PL_ESTIMATES','Review effort and confidence',[
 plHeader('Edit example preferences'),
 mini('Choose a preset estimate and confidence rating. The demo uses the saved task estimates; confidence and priority may be adjusted.',330),
 ...[BY.OVERDUE,BY.SOCKET,BY.QUIZ,BY.EXAM,BY.MILESTONE,BY.CDN].map(t=>H('Effort entry',[tx('Task',t.title,12,'Medium','ink',218),badge(t.effort,'Neutral')],{...wfixed(328),primaryAxisAlignItems:'SPACE_BETWEEN'})),
 label('CONFIDENCE'),actions([btn('Medium','PRIORITY_DEADLINE'),btn('Quiz: low','PRIORITY_QUIZ')]),
 mini('Session preference: 60 minutes of work and 15 minutes of rest. With a single hour, take a break afterward.'),
 btn('Use these inputs','SWAP_PL_WEEK_FORM',true)
]);

function entry(day,text,show=''){
 return H(tag(day+' session','',show),[tx('Day',day,11,'Semi Bold','brand',42),tx('Session',text,12,'Regular','ink',280)],{itemSpacing:gap(6),counterAxisAlignItems:'MIN'});
}
function preview(adjusted){
 const entries=[
  entry('Mon','16:00–17:00 CN assignment','socketPending'),
  entry('Mon','17:15–18:15 DAA practice (overdue)','overduePending'),
  entry('Mon','18:30–19:30 CN assignment','socketPending'),
  entry('Tue','17:00–18:00 + 18:15–19:15 DAA quiz','quizNotReady'),
  ...(adjusted?[entry('Tue','19:30–20:30 CA review')]:[entry('Wed','17:00–18:00 CA review')]),
  entry('Wed','18:15–19:15 CA review'),
  entry('Thu','16:00–17:00 + 17:15–18:15 CA review'),
  entry('Fri','16:00–17:00 AHCI milestone','milestonePending'),
  entry('Sat','14:00–15:00 AHCI milestone','milestonePending'),
  entry('Sun','15:00–16:00 AHCI milestone','milestonePending')];
 return [plHeader('Review suggestion · not accepted'),
  H('Estimate',[tx('Effort','12',18,'Semi Bold','ink',null,'nWeekEffort'),label('hours scheduled'),badge('Preview','Progress')]),
  say('I put the overdue task and CN assignment first, then spread quiz and exam preparation before the assessments. The project is divided across the weekend.'),
  V('Proposed week',entries,{itemSpacing:gap(4)}),
  mini('Each block is 60 min. Gaps of at least 15 min are breaks. The December project is outside this week. Unfinished work only.',330),
  actions([btn('Accept plan',adjusted?'ACCEPT_ADJUSTED':'ACCEPT_WEEK',true),btn('Edit availability','SWAP_PL_WEEK_FORM')]),
  actions([btn(adjusted?'Undo adjustment':'Adjust a session',adjusted?'SWAP_PL_PREVIEW':'SWAP_PL_ADJUST'),btn('Regenerate','SWAP_PL_PREVIEW')])
 ];
}
o('PL_PREVIEW','Week plan preview',preview(false));
o('PL_ADJUSTED','Week plan preview / adjusted',preview(true));
o('PL_ADJUST','Adjust preview session',[
 plHeader('Adjust the proposed schedule'),
 dialog('CA review','Wednesday 25 Nov, 17:00–18:00. This is a proposed study block; the CA exam remains fixed on Friday 27 Nov at 9:00 AM.'),
 label('CHOOSE NEW TIME'),prompt('Tue 24 Nov, 19:30–20:30 · available','SWAP_PL_ADJUSTED'),
 prompt('Tue 24 Nov, 16:00–17:00 · unavailable','SWAP_PL_PRECONFLICT'),
 btn('Keep current preview','SWAP_PL_PREVIEW')
]);
o('PL_PRECONFLICT','Preview conflict',[
 plHeader('Time conflict'),badge('Unavailable period','Danger'),
 say('Tuesday 16:00–17:00 overlaps unavailable time. Your Tuesday availability starts at 17:00. Choose another time. The assessment deadline stays fixed.'),
 btn('Choose another time','SWAP_PL_ADJUST',true),btn('Back to preview','SWAP_PL_PREVIEW')
]);
o('PL_INSUFFICIENT','Insufficient time warning',[
 plHeader('Review availability'),badge('Insufficient time','Danger'),
 say('Your tasks need approximately 9 hours, but you have provided 5 available hours. Adjust your availability or choose which work to prioritise.'),
 card('Selected planning scope',328,[label('CN, CA AND AHCI'),mini('Socket assignment 2h · CA exam 4h · AHCI milestone 3h',294,'ink'),mini('DAA quiz and overdue practice also remain visible in your dashboard. Submitted tasks are excluded.',294)]),
 btn('Use full-week availability','SWAP_PL_WEEK_FORM',true),btn('Prioritise one hour today','SWAP_PL_ONE_FORM'),
 mini('No calendar sessions have changed.')
]);
o('PL_TODAY_PREVIEW','Today’s suggested work',[
 plHeader('Today · Monday 23 November'),
 say('Work on the overdue practice and the CN assignment due tomorrow. Three hours of work fit your four-hour window with breaks.'),
 entry('16:00','CN socket, 60 min','socketPending'),entry('17:15','DAA practice, 60 min','overduePending'),entry('18:30','CN socket, 60 min','socketPending'),
 mini('Review the full week before accepting the calendar plan.'),
 btn('Review seven-day plan','SWAP_PL_PREVIEW',true),btn('Edit availability','SWAP_PL_TODAY_FORM')
]);
o('PL_ONE_PREVIEW','One-hour plan preview',[
 plHeader('Review one-hour plan'),badge('Limited study time','Warning'),
 V(tag('Overdue suggestion','','overduePending'),[say('You have one hour today. I suggest the overdue DAA practice assignment (estimated 1 h). Other work remains pending.'),entry('Mon','16:00–17:00 DAA practice')]),
 V(tag('Alternative suggestion','','overdueSubmitted'),[say('The practice assignment has been submitted. Use the available hour to review your next due coursework. This scripted preset is for the practice task.')]),
 btn('Accept one-hour plan','ACCEPT_SHORT',true,'overduePending'),btn('Edit availability','SWAP_PL_WEEK_FORM'),mini('No study session is added until you accept.')
]);
o('PL_ACCEPTED','Plan accepted',[
 plHeader('Study plan updated'),badge('Plan accepted','Success'),
 $fig.instance(C.dialog,{props:{Title:'Your calendar is updated',Message:'The accepted sessions are now visible in Calendar & Study Plan. Assessment deadlines remain fixed. You can edit or complete sessions there.'}}),
 btn('Close planner','CLOSE',true),mini('The page and filters behind the planner have been preserved.')
]);
o('PL_RESCHEDULE','Reschedule unfinished session',[
 plHeader('Reschedule a study session'),
 V(tag('Full schedule available','','longPlan'),[
  V(tag('Session unfinished','','slotUnfinished'),[
    V(tag('Original time','','originalSlot'),[say('Your Wednesday CA review session is unfinished. Choose a new available time.'),prompt('Move Wednesday CA review','SWAP_CAL_EDIT')]),
    V(tag('Moved time','','movedSlot'),[say('Your CA review is now on Tuesday at 19:30. You can move it back to Wednesday.'),prompt('Review Tuesday CA session','SWAP_CAL_RETURN')])
  ]),
  V(tag('Completed session','','slotDone'),[say('The example CA review session is complete.'),btn('Review calendar','CLOSE')])
 ]),
 V(tag('No plan yet','','planOff'),[say('There is no accepted study plan yet. Set your availability and accept a plan before rescheduling.'),btn('Plan my week','SWAP_PL_WEEK_FORM',true)]),
 V(tag('Short plan','','shortPlan'),[say('Your one-hour plan does not include the CA review session. Review a full-week plan first.'),btn('Plan my week','SWAP_PL_WEEK_FORM',true)])
]);
function calSession(moved){
 const time=moved?'Tuesday, 24 Nov · 19:30–20:30':'Wednesday, 25 Nov · 17:00–18:00';
 return [oHead('Study session','Calendar · Editable work'),dialog('CA review',time),
  label('LINKED ASSESSMENT'),mini('CA exam · Friday 27 November 2026, 9:00 AM PKT',330,'ink'),btn('View linked task','B_DETAIL_EXAM'),
  V(tag('Session unfinished','','slotUnfinished'),[badge('Not complete','Progress'),btn('Move session',moved?'SWAP_CAL_RETURN':'SWAP_CAL_EDIT',true),btn('Mark complete','COMPLETE_CA')]),
  V(tag('Session complete','','slotDone'),[badge('Complete','Success'),mini('Completed study session. Exam remains upcoming.')]),
  mini('Editing a session never changes the exam deadline.')];
}
o('CAL_SESSION','Calendar session details',calSession(false));
o('CAL_MOVED','Calendar moved session details',calSession(true));
o('CAL_EDIT','Choose a new study time',[
 oHead('Move study session','CA review · 60 minutes'),
 prompt('Tue 24 Nov · 19:30–20:30','SWAP_CAL_REVIEW'),
 prompt('Tue 24 Nov · 16:00–17:00','SWAP_CAL_CONFLICT'),
 mini('Your Tuesday window is 17:00–21:00. Fixed CA exam: Fri 27 Nov, 9:00 AM.'),
 btn('Cancel','CLOSE')
]);
o('CAL_CONFLICT','Conflicting study time',[
 oHead('Unavailable time'),badge('Conflict','Danger'),
 dialog('That time is unavailable','Tuesday 16:00–17:00 is outside your 17:00–21:00 availability. The study session and fixed deadline stay as they are.'),
 btn('Choose another time','SWAP_CAL_EDIT',true),btn('Cancel','CLOSE')
]);
o('CAL_REVIEW','Review moved study session',[
 oHead('Review change'),dialog('Move CA review?','From Wed 25 Nov, 17:00–18:00 to Tue 24 Nov, 19:30–20:30. The Tuesday window has room for this 60-minute session.'),
 badge('No conflict','Success'),mini('CA exam deadline: Fri 27 Nov, 9:00 AM (unchanged).'),
 btn('Save change','MOVE_CA',true),btn('Cancel','CLOSE')
]);
o('CAL_RETURN','Review returning study session',[
 oHead('Review change'),dialog('Move CA review?','From Tue 24 Nov, 19:30–20:30 back to Wed 25 Nov, 17:00–18:00. Both windows are available.'),
 badge('No conflict','Success'),btn('Save change','RETURN_CA',true),btn('Cancel','CLOSE')
]);
o('CAL_SAVED','Study session changed',[
 oHead('Calendar updated'),badge('Saved','Success'),dialog('Study session moved','Your accepted study schedule has changed. The assessment remains on its original date and time.'),btn('Return to calendar','CLOSE',true)
]);
o('CAL_DONE','Session marked complete',[
 oHead('Session complete'),badge('Complete','Success'),dialog('CA review finished','The study session is marked complete. The CA exam is still upcoming on Friday 27 Nov.'),btn('Return to calendar','CLOSE',true)
]);
o('REMINDER','Daily reminder settings',[
 oHead('Daily reminder','Demo notification settings'),
 V(tag('Reminder enabled','','reminderOn'),[badge('On · every day','Success'),btn('Pause reminder','REMINDER_OFF')]),
 V(tag('Reminder paused','','reminderOff'),[badge('Off','Neutral'),btn('Enable daily reminder','REMINDER_ON',true)]),
 label('PREFERRED TIME'),tx('Current reminder','8:00 AM PKT',18,'Semi Bold','ink',328,'reminderTime'),
 actions([btn('8:00 AM','REMINDER_MORNING'),btn('6:00 PM','REMINDER_EVENING')]),
 mini('Daily reminder: review upcoming deadlines, pending work and the accepted study plan. This prototype simulates settings; it does not send live notifications.'),
 btn('Done','CLOSE',true)
]);
const menus=[
 ['FILTER_COURSE','Course',[['All courses','B_PENDING'],['Computer Networks','B_CN'],['DAA','B_DAA'],['TBW','B_TBW'],['Computer Architecture','B_CA'],['Applied HCI','B_AHCI']]],
 ['FILTER_TYPE','Task type',[['All task types','B_PENDING'],['Assignment','B_ASSIGNMENTS'],['Quiz','B_QUIZZES'],['Exam / paper','B_EXAMS'],['Project','B_PROJECTS']]],
 ['FILTER_TYPE_CN','Task type · CN selected',[['All task types','B_CN'],['Quiz (no matches)','B_EMPTY'],['All courses / assignments','B_ASSIGNMENTS'],['All courses / projects','B_PROJECTS']]],
 ['FILTER_STATUS','Status',[['All statuses','B_PENDING'],['In progress','B_PROGRESS'],['Overdue / not submitted','B_OVERDUE'],['Submitted / completed','B_COMPLETED']]],
 ['FILTER_DATE','Date range',[['All dates','B_PENDING'],['23–29 November 2026','B_WEEK'],['30 November–6 December','B_DEC'],['Past deadlines','B_OVERDUE']]],
 ['FILTER_SORT','Sort by',[['Earliest deadline','B_PENDING'],['Remaining effort: highest first','B_EFFORT']]]
];
for(const [key,title,options] of menus)o(key,title,[
 oHead(title,'Select a demo filter or sort preset.'),
 ...options.map(([labelText,dest])=>prompt(labelText,dest)),
 btn('Reset filters','B_PENDING'),mini('Preset views set the other filters to All unless the selected chip is explicitly shown.')
],Math.min(824,240+options.length*60));
for(const t of TASKS.filter(t=>t.state)){
 const name=t.title;
 o('SUB_'+t.id+'_SELECT','Choose sample file / '+name,[
  oHead('Select sample file','Simulated submission'),dialog(name,'Required format: '+t.format+'. No actual file is uploaded.'),
  label('AVAILABLE SAMPLE'),prompt(t.sample,'SWAP_SUB_'+t.id+'_REVIEW'),btn('Cancel','CLOSE')
 ],420);
 o('SUB_'+t.id+'_REVIEW','Review submission / '+name,[
  oHead('Review submission','Simulated file submission'),dialog('Check your sample file',t.sample+' · '+t.format),mini('Assignment: '+name+' · '+t.course,328,'ink'),btn('Confirm submission','SUBMIT_'+t.id,true),btn('Back','SWAP_SUB_'+t.id+'_SELECT')
 ],430);
 o('SUB_'+t.id+'_RECEIPT','Submission receipt / '+name,[
  oHead('Submission receipt','Illustrative confirmation'),badge('Submitted','Success'),
  dialog('Submission received',name),label('SAMPLE FILE'),mini(t.sample,328,'ink'),label('SIMULATED SUBMISSION TIME'),mini('23 November 2026 · 4:42 PM PKT',328,'ink'),
  mini('Status is updated across the dashboard, pending and course views.'),btn('Done','CLOSE',true)
 ],440);
}
const evalFrame=V('EVAL | Researcher evaluation tasks',[
 label('RESEARCHER USE ONLY','brand'),tx('Title','Usability evaluation · Participant record',30,'Bold'),
 body('Use the same two navigation tasks in both versions. Record first exposure before showing the other version. Reset the sample data between blocks.',1280),
 H('Evaluation body',[
  card('Tasks',650,[heading('Task instructions'),...[
   '1. Find the earliest pending assignment (including overdue work) and say its exact deadline.',
   '2. Find the required format for the CN socket programming assignment.',
   '3. In Version B, list unfinished academic work due 23–29 November.',
   '4. Find the topics for the upcoming DAA quiz.',
   '5. Enter the provided available windows, review and accept a plan, then move the CA review session.'
  ].map(x=>body(x,614,'ink')),small('Tasks 1 and 2 in A and B. Tasks 3–5 in B only.',614)]),
  card('Recording fields',650,[heading('Blank participant record'),...['Participant code _____    Version / order _____','Task completion ______    Correctness ______','Completion time ______ sec','Navigation errors ______','Mental effort (1–9) ______','Comments / observed hesitation ____________________'].map(x=>body(x,614,'ink'))])
 ],{itemSpacing:gap(20),counterAxisAlignItems:'MIN'}),
 H('Research links',[btn('Research start','START'),btn('Design notes','EVAL_NOTES')])
],{...z(1440,900),...padding(40),itemSpacing:gap(16),fills:fill('surface'),...pos(0,2)});
$fig.get(S.E).append(evalFrame);frames.push(evalFrame);
const notes=V('EVAL_NOTES | Design notes',[
 label('DESIGN RATIONALE','brand'),tx('Title','Cognitive & behavioral HCI design notes',30,'Bold'),
 H('Design rationale columns',[
  card('Visibility and recognition',650,[heading('Visibility and recognition'),body('The seven-day list surfaces names, dates, status and effort. Course and type labels help users recognise the correct record. Overdue work is separated explicitly.',614,'ink'),heading('Consistency'),body('Both versions use identical task facts, components and detail layouts. The conventional course menu provides clear assessment navigation.',614,'ink')]),
  card('Feedback and control',650,[heading('Clear feedback and error prevention'),body('Submission uses select, review, confirm and receipt states. Filters display results and allow reset. Calendar conflicts block invalid moves.',614,'ink'),heading('Student control'),body('Planner suggestions remain previews until accepted. Closing the right panel preserves the source page and filters. Session changes preserve fixed assessment dates.',614,'ink')])
 ],{itemSpacing:gap(20),counterAxisAlignItems:'MIN'}),
 card('Study boundary',1320,[heading('Study assumptions'),body('Scripted presets use fictional academic records and availability. Assessments stay upcoming if preparation is Ready. No real upload or live AI. The research outcomes depend on actual participant observations.',1280)]),
 H('Navigation',[btn('Research start','START'),btn('Evaluation tasks','EVAL')])
],{...z(1440,900),...padding(40),itemSpacing:gap(20),fills:fill('surface'),...pos(1,2)});
$fig.get(S.E).append(notes);frames.push(notes);
await $fig.done();
const p=await figma.getNodeByIdAsync(S.P);p.resizeWithoutConstraints(6200,4300);
return {frames:Object.fromEntries(frames.map(n=>[n.node.name.split(' | ')[0],n.node.id])),count:frames.length};
