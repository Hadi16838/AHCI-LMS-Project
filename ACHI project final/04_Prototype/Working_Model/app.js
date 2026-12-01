(function () {
"use strict";
const DEMO="2026-11-23", WEEK_END="2026-11-29";
const COURSES=[
 {code:"CN",name:"Computer Networks",description:"Socket programming and content delivery networks."},
 {code:"DAA",name:"Design & Analysis of Algorithms",description:"Algorithm analysis and problem solving."},
 {code:"TBW",name:"Technical & Business Writing",description:"Technical writing and structured reports."},
 {code:"CA",name:"Computer Architecture",description:"Processor design and performance."},
 {code:"AHCI",name:"Applied Human–Computer Interaction",description:"Interaction design, prototypes and evaluation."}
];
const TASKS=[
 {id:"OVERDUE",course:"DAA",title:"Practice assignment",type:"Assignment",date:"2026-11-22",time:"23:59",status:"Not submitted",effort:60,format:"PDF",instructions:"Solve the scheduling and complexity questions. Show the algorithm steps and final answers.",attachment:"practice_questions.pdf",file:"DAA_Practice.pdf"},
 {id:"SOCKET",course:"CN",title:"Socket programming assignment",type:"Assignment",date:"2026-11-24",time:"23:59",status:"In progress",effort:120,format:"ZIP",instructions:"Implement a TCP client and server. Include source files, a short README with run instructions, and one labelled test screenshot.",attachment:"socket_brief.pdf",file:"CN_Socket_Programming.zip"},
 {id:"QUIZ",course:"DAA",title:"DAA quiz",type:"Quiz",date:"2026-11-25",time:"10:00",status:"Not started",effort:120,topics:["Interval scheduling","Greedy choice and proof idea","Dijkstra’s algorithm"],assessment:"30 minutes · short questions and problem solving",duration:30},
 {id:"TBW",course:"TBW",title:"TBW report",type:"Assignment",date:"2026-11-26",time:"23:59",status:"Submitted",effort:0,format:"PDF",instructions:"Write a structured technical report with a summary, findings and references.",attachment:"report_template.pdf",file:"TBW_Report.pdf",receipt:"23 November 2026, 9:00 AM PKT"},
 {id:"EXAM",course:"CA",title:"CA exam",type:"Exam / paper",date:"2026-11-27",time:"09:00",status:"Preparing",effort:240,topics:["RISC-V instructions","Pipeline hazards and forwarding","Branch prediction"],assessment:"90 minutes · written problems",duration:90},
 {id:"MILESTONE",course:"AHCI",title:"AHCI prototype milestone",type:"Project",date:"2026-11-29",time:"23:59",status:"In progress",effort:180,format:"PDF with Figma link",instructions:"Prepare the clickable interface, annotate its main screens and include the Figma prototype link in a PDF.",attachment:"milestone_checklist.pdf",file:"AHCI_Milestone.pdf"},
 {id:"CDN",course:"CN",title:"CN Mini CDN project",type:"Project",date:"2026-12-03",time:"23:59",status:"In progress",effort:360,format:"ZIP",instructions:"Submit source code, configuration notes, README and a short test report. Include evidence of a content request.",attachment:"cdn_project_brief.pdf",file:"CN_Mini_CDN.zip"}
];
const clone=x=>JSON.parse(JSON.stringify(x));
function dateUTC(s){return new Date(s+"T00:00:00Z");}
function shiftDate(s,n){const d=dateUTC(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function shortDate(s){return dateUTC(s).toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"});}
function weekday(s){return dateUTC(s).toLocaleDateString("en-GB",{weekday:"short",timeZone:"UTC"});}
function minutes(s){const p=s.split(":").map(Number);return p[0]*60+p[1];}
function clock(n){return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
function prettyTime(s){const n=minutes(s),hour=Math.floor(n/60);return (hour%12||12)+":"+String(n%60).padStart(2,"0")+(hour<12?" AM":" PM");}
function due(t,full=false){return (full?dateUTC(t.date).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}):shortDate(t.date))+" · "+prettyTime(t.time)+(full?" PKT":"");}
function relative(t){const n=Math.round((dateUTC(t.date)-dateUTC(DEMO))/86400000);return n<0?"Overdue · "+Math.abs(n)+" day"+(n===-1?"":"s"):n===0?"Today":n===1?"Tomorrow":"In "+n+" days";}
function isPending(t){return t.format?t.status!=="Submitted":t.date>=DEMO;}
function effectiveEffort(t){return t.status==="Ready"||t.status==="Submitted"?0:t.effort;}
function hours(n){return String(Math.round(n/60*100)/100)+" h";}
function byDeadline(a,b){return (a.date+a.time).localeCompare(b.date+b.time);}
function selectTasks(tasks,filters={}){
 let list=tasks.filter(t=>filters.tab==="completed"?!isPending(t):isPending(t));
 const q=(filters.query||"").trim().toLowerCase();
 if(q)list=list.filter(t=>(t.title+" "+t.course+" "+COURSES.find(c=>c.code===t.course).name).toLowerCase().includes(q));
 if(filters.course&&filters.course!=="all")list=list.filter(t=>t.course===filters.course);
 if(filters.type&&filters.type!=="all")list=list.filter(t=>t.type===filters.type);
 if(filters.status&&filters.status!=="all")list=list.filter(t=>filters.status==="overdue"?t.date<DEMO:t.status===filters.status);
 if(filters.date==="week")list=list.filter(t=>t.date>=DEMO&&t.date<=WEEK_END);
 if(filters.date==="next")list=list.filter(t=>t.date>=shiftDate(DEMO,7)&&t.date<=shiftDate(DEMO,13));
 if(filters.date==="overdue")list=list.filter(t=>t.date<DEMO);
 if(filters.date==="today")list=list.filter(t=>t.date===DEMO);
 return list.sort(filters.sort==="effort"?(a,b)=>effectiveEffort(b)-effectiveEffort(a)||byDeadline(a,b):byDeadline);
}
function weekWindows(start=DEMO){
 const times=[["16:00","20:00"],["17:00","21:00"],["17:00","20:00"],["16:00","19:00"],["16:00","19:00"],["14:00","17:00"],["15:00","17:00"]];
 return times.map((t,i)=>({date:shiftDate(start,i),enabled:true,start:t[0],end:t[1]}));
}
function makeConfig(tasks,kind="week",target=""){
 let start=target==="CDN"?shiftDate(DEMO,7):DEMO;
 let windows=weekWindows(start),scope="week",priority=target||"",selected=[];
 if(kind==="today"||kind==="one"){
  windows.forEach((w,i)=>w.enabled=i===0);
  if(kind==="one")windows[0].end="17:00";
 }
 if(kind==="quiz")priority="QUIZ";
 if(kind==="five"){
  windows.forEach((w,i)=>w.enabled=i===0||i===2);
  windows[0].end="18:00";scope="selected";selected=["SOCKET","EXAM","MILESTONE"];
 }
 if(target==="CDN"){scope="selected";selected=["CDN"];windows.forEach((w,i)=>{w.enabled=i<3;w.start="17:00";w.end="19:30";});}
 if(target&&target!=="CDN")scope="all";
 return {start,windows,scope,selected,priority,length:60,breaks:15,efforts:Object.fromEntries(tasks.map(t=>[t.id,effectiveEffort(t)])),
  confidence:Object.fromEntries(tasks.map(t=>[t.id,kind==="quiz"&&t.id==="QUIZ"?"Low":"Medium"]))};
}
function scopedTasks(tasks,cfg){
 return tasks.filter(t=>isPending(t)&&t.status!=="Ready"&&(cfg.scope==="all"||cfg.scope==="selected"&&cfg.selected.includes(t.id)||cfg.scope==="week"&&(t.date<DEMO||t.date>=cfg.start&&t.date<=shiftDate(cfg.start,6))));
}
function buildPlan(tasks,cfg){
 const eligible=scopedTasks(tasks,cfg);
 const needs=eligible.map(t=>({task:t,left:Math.max(0,Math.round(Number(cfg.efforts[t.id]||0)))}));
 const required=needs.reduce((s,t)=>s+t.left,0);
 const windows=cfg.windows.filter(w=>w.enabled).sort((a,b)=>a.date.localeCompare(b.date));
 const invalid=windows.find(w=>!w.start||!w.end||minutes(w.start)>=minutes(w.end));
 if(invalid)return {error:"Choose an end time after the start time for "+shortDate(invalid.date)+"."};
 const available=windows.reduce((sum,w)=>sum+minutes(w.end)-minutes(w.start),0);
 const slots=[];let nextId=1;
 const projectStarts={};
 for(const item of needs.filter(x=>x.task.type==="Project"&&x.task.id!==cfg.priority)){
  const daysNeeded=Math.ceil(item.left/(Number(cfg.length)*(item.left>=360?2:1)));
  const days=windows.filter(w=>w.date<=item.task.date&&minutes(w.end)-minutes(w.start)>=Number(cfg.length));
  if(daysNeeded&&days.length>=daysNeeded)projectStarts[item.task.id]=days.at(-daysNeeded).date;
 }
 for(const window of windows){
  let cursor=minutes(window.start),end=minutes(window.end);
  const dayCounts={};
  const limitFor=t=>{
   if(projectStarts[t.id]&&window.date<projectStarts[t.id])return 0;
   if(t.date<DEMO||t.date<=window.date)return Infinity;
   if(t.type==="Project")return Number(cfg.efforts[t.id])>=360?2:1;
   return t.format?3:2;
  };
  const occupied=tasks.filter(t=>t.duration&&t.date===window.date).map(t=>({start:minutes(t.time),end:minutes(t.time)+t.duration}));
  const maxEndFor=t=>{
   const nextFixed=occupied.filter(s=>s.start>cursor).sort((a,b)=>a.start-b.start)[0];
   const freeEnd=nextFixed?Math.min(end,nextFixed.start):end;
   if(t.date<DEMO)return freeEnd;
   if(t.date<window.date)return -1;
   return t.date===window.date?Math.min(freeEnd,minutes(t.time)):freeEnd;
  };
  while(cursor<end){
   const fixed=occupied.find(s=>s.start<=cursor&&cursor<s.end);
   if(fixed){cursor=fixed.end;continue;}
   const options=needs.filter(x=>{
    const cap=maxEndFor(x.task)-cursor;
    if(x.left<=0||cap<=0||(dayCounts[x.task.id]||0)>=limitFor(x.task))return false;
    const nextRoom=windows.some(w=>w.date>window.date&&w.date<=x.task.date&&
      (w.date===x.task.date?Math.min(minutes(w.end),minutes(x.task.time)):minutes(w.end))-minutes(w.start)>=Math.min(x.left,Number(cfg.length)));
    return cap>=Math.min(x.left,Number(cfg.length))||!nextRoom;
   });
   if(!options.length){const next=occupied.find(s=>s.start>cursor);if(next){cursor=next.end;continue;}break;}
   options.sort((a,b)=>{
    const near=t=>t.date<=shiftDate(window.date,1)?0:1;
    return near(a.task)-near(b.task)||
     (a.task.id===cfg.priority?0:1)-(b.task.id===cfg.priority?0:1)||
     (Math.abs((dateUTC(a.task.date)-dateUTC(b.task.date))/86400000)<=1?
       (cfg.confidence[a.task.id]==="Low"?0:1)-(cfg.confidence[b.task.id]==="Low"?0:1):0)||
     byDeadline(a.task,b.task);
   });
   const item=options[0],t=item.task;
   const duration=Math.min(Number(cfg.length),item.left,maxEndFor(t)-cursor);
   if(duration<=0)break;
   const reason=t.date<DEMO?"Past deadline; address unfinished work.":t.id===cfg.priority?"Selected priority; finish before the assessment deadline.":t.topics?"Revision before the fixed assessment.":"Due "+shortDate(t.date)+"; divide remaining effort into study blocks.";
   slots.push({id:"s"+nextId++,taskId:t.id,date:window.date,start:cursor,end:cursor+duration,kind:"study",done:false,reason});
   cursor+=duration;item.left-=duration;dayCounts[t.id]=(dayCounts[t.id]||0)+1;
   if(cursor+Number(cfg.breaks)<end&&needs.some(x=>x.left>0&&maxEndFor(x.task)>cursor+Number(cfg.breaks))){
    const breakM=Number(cfg.breaks);
    if(breakM>0)slots.push({id:"s"+nextId++,date:window.date,start:cursor,end:cursor+breakM,kind:"break"});
    cursor+=breakM;
   }
  }
 }
 const unmet=needs.filter(x=>x.left>0).map(x=>({taskId:x.task.id,minutes:x.left}));
 return {config:clone(cfg),slots,required,available,unmet,scheduled:required-unmet.reduce((s,x)=>s+x.minutes,0)};
}
function checkMove(plan,slot,date,start,tasks){
 const duration=slot.end-slot.start;
 const end=start+duration,w=plan.config.windows.find(w=>w.enabled&&w.date===date&&minutes(w.start)<=start&&minutes(w.end)>=end);
 if(!w)return "This time is outside your available study windows.";
 const task=tasks.find(t=>t.id===slot.taskId);
 if(task.date>=DEMO&&(date>task.date||date===task.date&&end>minutes(task.time)))return "This session would end after its linked assessment deadline.";
 if(plan.slots.some(s=>s.id!==slot.id&&s.date===date&&s.start<end&&s.end>start))return "This time overlaps another study session or break.";
 if(tasks.some(t=>t.duration&&t.date===date&&minutes(t.time)<end&&minutes(t.time)+t.duration>start))return "This time overlaps a fixed quiz or exam.";
 return "";
}
function submitTask(tasks,taskId){
 const t=tasks.find(x=>x.id===taskId);
 if(!t||!t.format||t.status==="Submitted")return false;
 t.status="Submitted";t.effort=0;t.receipt="23 November 2026, 4:42 PM PKT";return true;
}
const CORE={DEMO,WEEK_END,COURSES,TASKS,clone,shiftDate,minutes,clock,isPending,effectiveEffort,selectTasks,makeConfig,buildPlan,checkMove,submitTask};
if(typeof module!=="undefined"&&module.exports)module.exports=CORE;
if(typeof document==="undefined")return;
const root=document.getElementById("root");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths={
 dashboard:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 pending:'<path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
 courses:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 planner:'<path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/><circle cx="12" cy="12" r="3"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 arrow:'<path d="m9 18 6-6-6-6"/>',check:'<path d="m5 12 4 4L19 6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>'
};
function icon(k){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[k]||"")+'</svg>';}
function btn(text,act,key="",cls="",extra=""){return '<button type="button" class="'+esc(cls)+'" data-action="'+esc(act)+'" data-key="'+esc(key)+'" '+extra+'>'+esc(text)+'</button>';}
function htmlBtn(content,act,key="",cls="",extra=""){return '<button type="button" class="'+esc(cls)+'" data-action="'+esc(act)+'" data-key="'+esc(key)+'" '+extra+'>'+content+'</button>';}
function pill(text,style=""){return '<span class="pill '+esc(style)+'">'+esc(text)+'</span>';}
function card(content,style=""){return '<section class="card '+esc(style)+'">'+content+'</section>';}
function h2(s){return '<h2>'+esc(s)+'</h2>';}
function small(s){return '<p class="small">'+esc(s)+'</p>';}
function label(s){return '<div class="label">'+esc(s)+'</div>';}
function row(content,cls="row"){return '<div class="'+cls+'">'+content+'</div>';}
function stack(content){return '<div class="stack">'+content+'</div>';}
function opts(values,current){return values.map(v=>{const [key,text]=Array.isArray(v)?v:[v,v];return '<option value="'+esc(key)+'"'+(String(current)===String(key)?' selected':'')+'>'+esc(text)+'</option>';}).join("");}
function field(name,content){return '<label class="field"><span>'+esc(name)+'</span>'+content+'</label>';}
function statusPill(t){return pill(t.status,t.status==="Submitted"||t.status==="Ready"?"success":t.status==="Preparing"?"warn":t.status==="In progress"?"progress":t.date<DEMO?"danger":"");}
function brand(){return '<div class="brand"><span class="brand-mark">'+icon("courses")+'</span><div><div class="brand-name">StudyFlow</div><div class="label">University LMS</div></div></div>';}
let study=null,trialTimer=null,app=null;
const initialFilters=()=>({tab:"pending",query:"",course:"all",type:"all",status:"all",date:"all",sort:"deadline"});
function reset(version){
 app={version,view:version==="A"?"courses":"dashboard",course:"",task:"",history:[],tasks:clone(TASKS),filters:initialFilters(),globalSearch:"",planner:false,plannerStage:"welcome",cfg:null,draft:null,plan:null,week:DEMO,reminder:{enabled:true,time:"08:00"},modal:null,toast:"",adjusted:false};
}
function tBy(id){return app.tasks.find(t=>t.id===id);}
function cBy(id){return COURSES.find(t=>t.code===id);}
function showToast(s){app.toast=s;}
function go(view,key=""){
 app.history.push({view:app.view,course:app.course,task:app.task,filters:clone(app.filters),week:app.week,globalSearch:app.globalSearch});
 app.view=view;
 if(view==="course"||view==="assessments")app.course=key;
 if(view==="details"){app.task=key;logNavigation("task",key);}
 if(view==="course")logNavigation("course",key);
 app.modal=null;app.toast="";
 render();
}
function back(){
 const prev=app.history.pop();
 if(prev){Object.assign(app,prev);app.toast="";app.modal=null;render();}
 else go(app.version==="A"?"courses":"dashboard");
}
function taskTable(tasks,emptyMessage="No academic work matches these filters."){
 if(!tasks.length)return card('<div class="empty">'+h2("No matching work.")+small(emptyMessage)+btn("Reset filters","reset-filters")+'</div>');
 return '<div class="table-wrap"><table class="task-table"><thead><tr><th>Task / Course / Type</th><th>Deadline (PKT)</th><th>Status</th><th>Effort</th><th>Action</th></tr></thead><tbody>'+
 tasks.map(t=>'<tr><td><div class="task-title">'+esc(t.title)+'</div><div class="task-meta">'+esc(t.course+" · "+t.type)+'</div></td><td><strong>'+esc(due(t))+'</strong><div class="task-meta">'+esc(relative(t))+'</div></td><td>'+statusPill(t)+'</td><td>'+esc(hours(effectiveEffort(t)))+'</td><td>'+htmlBtn("View details "+icon("arrow"),"details",t.id,"table-action")+'</td></tr>').join("")+'</tbody></table></div>';
}
function dashboard(){
 const all=selectTasks(app.tasks);
 const soon=all.filter(t=>t.date>=DEMO&&t.date<=WEEK_END);
 const overdue=all.filter(t=>t.date<DEMO);
 const stats=[[all.length,"Pending work"],[all.filter(t=>t.date===DEMO).length,"Due today"],[all.filter(t=>!t.format).length,"Upcoming quizzes / exams"]];
 return '<div class="stats">'+stats.map(([n,s])=>'<div class="stat"><strong>'+n+'</strong><span>'+esc(s)+'</span></div>').join("")+'</div>'+
 row(h2("Due in the Next 7 Days")+btn("View all pending work","nav","pending"),"between")+small("23–29 November 2026 inclusive · today and the next six calendar days.")+taskTable(soon,"There is no unfinished work due in this range.")+
 row(h2("Overdue work")+pill("Past deadline","danger"))+(overdue.length?taskTable(overdue):card(small("No overdue unfinished work.")))+small("All deadlines use PKT. All sample records are illustrative.");
}
function pending(){
 const f=app.filters;
 const control=(name,key,values)=>field(name,'<select data-filter="'+key+'">'+opts(values,f[key])+'</select>');
 const statusValues=[["all","All statuses"],"Not started","Not submitted","In progress","Preparing","Ready","Submitted",["overdue","Overdue"]];
 return h2("All Pending Work")+small("Assignments, projects, quizzes and exams across all courses.")+
 row(btn("Pending work","tab","pending",f.tab==="pending"?"primary":"")+btn("Completed / submitted","tab","completed",f.tab==="completed"?"primary":"")+btn("Reset filters","reset-filters"),"row")+
 row('<input type="search" id="pending-search" aria-label="Search by task or course" placeholder="Search task title or course" value="'+esc(f.query)+'" style="flex:1;min-width:220px">'+field("Sort",'<select data-filter="sort">'+opts([["deadline","Earliest deadline"],["effort","Remaining effort (high first)"]],f.sort)+'</select>'),"between")+
 '<div class="filterbar">'+control("Course","course",[["all","All courses"],...COURSES.map(c=>[c.code,c.code])])+control("Task type","type",[["all","All types"],"Assignment","Quiz","Exam / paper","Project"])+control("Status","status",statusValues)+control("Date range","date",[["all","All dates"],["today","23 Nov (today)"],["week","23–29 Nov"],["next","30 Nov–6 Dec"],["overdue","Past deadlines"]])+'</div>'+
 '<div id="pending-results" class="stack" aria-live="polite">'+pendingResults()+'</div>';
}
function pendingResults(){const list=selectTasks(app.tasks,app.filters);return '<b>'+list.length+' result'+(list.length===1?"":"s")+'</b>'+taskTable(list,"Try changing the filters or opening the completed view.");}
function courses(){return h2("My courses")+small(app.version==="A"?"Choose a course, then open its assessments.":"View academic work within an individual course.")+
 '<div class="course-grid">'+COURSES.map(c=>htmlBtn('<div class="course-code">'+c.code+'</div><h3>'+esc(c.name)+'</h3><p class="small">'+app.tasks.filter(t=>t.course===c.code).length+' academic tasks</p>',"course",c.code,"course-card")).join("")+'</div>';}
function coursePage(){
 const c=cBy(app.course),assess=app.view==="assessments"||app.version==="B";
 return row(btn("Back to courses","nav","courses"))+h2(c.name)+small(c.description)+
 (app.version==="A"?row(btn("Overview","course",c.code,assess?"":"primary")+btn("Assessments","assessments",c.code,assess?"primary":"")):"")+
 (assess?h2("Assessments")+taskTable(app.tasks.filter(t=>t.course===c.code).sort(byDeadline)):card(stack(h2("Course overview")+small("Open Assessments to see all assignments, quizzes, exams and submission instructions.")+btn("Open assessments","assessments",c.code,"primary"))));
}
function details(){
 const t=tBy(app.task);
 let out=row(btn("Back","back"))+card('<div class="detail-intro">'+label(t.course+" / "+t.type)+'<h1>'+esc(t.title)+'</h1>'+row(statusPill(t)+pill(hours(effectiveEffort(t))+" remaining"))+
 '<div class="detail-date">'+label(t.format?"Submission deadline":"Assessment date and time")+'<strong>'+esc(due(t,true))+'</strong>'+small(relative(t))+'</div></div>');
 if(t.format){
  out+=card(stack(h2("Instructions and requirements")+'<p>'+esc(t.instructions)+'</p>'+row(label("Required submission format")+pill(t.format,"progress"))+
  '<div class="attachment">'+icon("file")+esc(t.attachment)+' <span class="small">(illustrative attachment)</span></div>'));
  if(t.status==="Submitted")out+=card(stack(row(icon("check")+h2("Submission received"))+small(t.file+" · "+t.receipt+" · Sample receipt")));
  else out+=row(btn("Simulate submission","submit-start",t.id,"primary")+(app.version==="B"?btn("Add to study plan","planner-task",t.id):""));
 }else{
  const checklist=t.topics.map((v,i)=>'<label><input type="checkbox" data-topic="'+esc(t.id)+"-"+i+'" '+((t.checked||[]).includes(i)?"checked":"")+'> '+esc(v)+'</label>').join("");
  out+=card(stack(h2("Topics to prepare")+'<div class="check-list">'+checklist+'</div>'+label("Assessment format and duration")+'<p>'+esc(t.assessment)+'</p>'+small("Ready describes preparation only. The assessment remains upcoming until it occurs.")));
  out+=row((app.version==="B"?btn("Plan preparation","planner-task",t.id,"primary"):"")+btn(t.status==="Ready"?"Reopen preparation":"Mark preparation ready","toggle-ready",t.id));
 }
 return out;
}
function searchPage(){
 const q=app.globalSearch.trim().toLowerCase();
 const matching=q?app.tasks.filter(t=>(t.title+" "+t.course+" "+cBy(t.course).name).toLowerCase().includes(q)):[];
 return h2("Search academic work")+small("Result matches use the same task records in both versions.")+
 (!q?card(small("Enter a task title or course in the search field above.")):('<b>'+matching.length+" result"+(matching.length===1?"":"s")+'</b>'+taskTable(matching,"Search another title or course.")));
}
function activeSlots(plan){
 if(!plan)return [];
 return plan.slots.filter(s=>s.kind==="break"||s.done||isPending(tBy(s.taskId))&&tBy(s.taskId).status!=="Ready");
}
function calendar(){
 const days=Array.from({length:7},(_,i)=>shiftDate(app.week,i));
 const slots=activeSlots(app.plan);
 return h2("Weekly calendar")+small(shortDate(days[0])+" – "+shortDate(days[6])+" 2026 · Fixed deadlines and editable sessions.")+
 row(btn("Previous week","week","-7")+btn("Next week","week","7")+btn("Open Study Planner","planner-open","","primary"),"between")+
 row(pill("Fixed assessment","warn")+pill("Study session","progress")+pill("Break / available")+pill("Complete","success"))+
 (!app.plan?'<div class="notice">Example availability is shown. Review and accept a planner suggestion to add study sessions.</div>':'<div class="notice success">Accepted schedule. Select a study session to view, move or mark it complete.</div>')+
 '<div style="overflow:auto"><div class="calendar">'+days.map(date=>{
  const w=(app.plan?.config.windows||weekWindows(app.week)).find(w=>w.date===date&&w.enabled);
  const fixed=app.tasks.filter(t=>t.date===date).sort(byDeadline);
  const list=slots.filter(s=>s.date===date).sort((a,b)=>a.start-b.start);
  return '<div class="day"><div class="day-head"><strong>'+weekday(date)+'</strong>'+shortDate(date)+'<div class="available"><small>'+esc(w?w.start+"–"+w.end:"No study window")+'</small></div></div>'+
  fixed.map(t=>htmlBtn('<span>'+esc(prettyTime(t.time))+'</span><b>'+esc(t.title)+'</b><span>'+esc(t.status)+'</span>',"details",t.id,"cal-item fixed")).join("")+
  list.map(s=>s.kind==="break"?'<div class="cal-item break"><b>Break</b><span>'+clock(s.start)+"–"+clock(s.end)+'</span></div>':htmlBtn('<span>'+clock(s.start)+"–"+clock(s.end)+'</span><b>'+esc(tBy(s.taskId).title)+'</b>'+(s.done?'<span>Complete</span>':""),"session",s.id,"cal-item "+(s.done?"done":""))).join("")+
  (!fixed.length&&!list.length?'<span class="no-events">No events</span>':"")+'</div>';
 }).join("")+'</div></div>'+small("Fixed assessment deadlines remain unchanged when study sessions move. All times are PKT.");
}
function overviewRail(){
 if(app.version==="A")return card(stack(label("Today")+h2("Monday, 23 November")+small("Use the course menu to view assessments.")))+
 card(stack(label("Coursework")+small("Each course contains its deadlines, instructions and preparation or submission status. The search field contains the same academic records as Version B.")));
 const slots=activeSlots(app.plan).filter(s=>s.kind==="study"&&s.date===DEMO).sort((a,b)=>a.start-b.start);
 return card(stack(row(icon("planner")+h2("Study Planner"),"rail-title")+small("Organise academic work around your available time.")+btn("Open Study Planner","planner-open","","primary")+small("Simulated assistant · suggestions only")))+
 card(stack(label("Mon 23 Nov")+h2("Today’s study plan")+(app.plan?(slots.length?slots.slice(0,3).map(s=>'<div><b>'+clock(s.start)+"–"+clock(s.end)+'</b>'+small(tBy(s.taskId).title)+(s.done?pill("Complete","success"):"")+'</div>').join(""):small("No study sessions scheduled for today."))+btn("View study plan","nav","calendar"):small("No study sessions accepted yet.")+btn("Suggest a plan","planner-open","","primary"))))+
 card(stack(row(icon("bell")+h2("Daily reminder"),"rail-title")+pill(app.reminder.enabled?"On · every day":"Off",app.reminder.enabled?"success":"")+
 (app.reminder.enabled?'<strong>'+prettyTime(app.reminder.time)+' PKT</strong>'+small("Review deadlines, pending work and today’s plan."):small("Daily reminders are paused."))+btn("Reminder settings","reminder")+small("Demo notification settings")));
}
function chat(text){return '<div class="chat">'+label("Study Planner · simulated")+'<p>'+esc(text)+'</p></div>';}
function plannerHeader(sub){return row(h2("Study Planner")+htmlBtn(icon("close")+" Close","planner-close","","link","aria-label=\"Close study planner\""),"between")+small(sub);}
function openPlanner(kind="welcome",target=""){
 app.planner=true;app.plannerStage=kind==="welcome"?"welcome":"form";
 if(kind!=="welcome")app.cfg=makeConfig(app.tasks,kind,target);
 app.toast="";render();
}
function plannerForm(){
 const cfg=app.cfg,eligible=app.tasks.filter(t=>isPending(t)&&t.status!=="Ready");
 const choices=eligible.map(t=>[t.id,t.course+" · "+t.title]);
 const active=cfg.windows.filter(w=>w.enabled&&w.start&&w.end&&minutes(w.end)>minutes(w.start));
 const available=active.reduce((n,w)=>n+minutes(w.end)-minutes(w.start),0);
 const selectedText=eligible.filter(t=>cfg.selected.includes(t.id));
 return plannerHeader("Availability and preferences")+chat("Choose your available days, estimates and study preferences, then review a suggested plan.")+
 '<div class="form-section">'+label("Available study windows")+row(btn("Full week","preset","week")+btn("5 h example","preset","five"))+
 field("Week",'<select id="planner-week">'+opts([[DEMO,"23–29 November"],[shiftDate(DEMO,7),"30 November–6 December"]],cfg.start)+'</select>')+
 cfg.windows.map((w,i)=>'<label class="window"><input aria-label="Use '+weekday(w.date)+'" type="checkbox" data-window="'+i+'" data-part="enabled" '+(w.enabled?"checked":"")+'><span>'+weekday(w.date)+" "+shortDate(w.date).split(" ")[0]+'</span><input type="time" aria-label="Start '+weekday(w.date)+'" data-window="'+i+'" data-part="start" value="'+esc(w.start)+'"><input type="time" aria-label="End '+weekday(w.date)+'" data-window="'+i+'" data-part="end" value="'+esc(w.end)+'"></label>').join("")+
 pill(hours(available)+" available","progress")+'</div>'+
 '<div class="form-section">'+label("Work to include")+field("Scope",'<select id="planner-scope">'+opts([["week","Due this week + overdue"],["all","All pending work"],["selected","Selected tasks"]],cfg.scope)+'</select>')+
 (cfg.scope==="selected"?'<div class="check-list">'+eligible.map(t=>'<label><input type="checkbox" data-select-task="'+t.id+'" '+(cfg.selected.includes(t.id)?"checked":"")+'> '+esc(t.title)+'</label>').join("")+'</div>':"")+
 '<div class="estimate-row"><b>Task</b><b>Hours</b><b>Confidence</b></div>'+
 scopedTasks(app.tasks,cfg).map(t=>'<div class="estimate-row"><span>'+esc(t.course+" · "+t.title)+'</span><input type="number" min="0" max="40" step=".25" aria-label="Remaining hours for '+esc(t.title)+'" data-estimate="'+t.id+'" value="'+(Number(cfg.efforts[t.id])/60)+'"><select aria-label="Confidence for '+esc(t.title)+'" data-confidence="'+t.id+'">'+opts(["Low","Medium","High"],cfg.confidence[t.id])+'</select></div>').join("")+'</div>'+
 '<div class="form-section">'+label("Session preferences")+'<div class="two-cols">'+field("Work block",'<select id="planner-length">'+opts([["30","30 min"],["45","45 min"],["60","60 min"],["90","90 min"]],cfg.length)+'</select>')+field("Break",'<select id="planner-break">'+opts([["5","5 min"],["10","10 min"],["15","15 min"],["20","20 min"]],cfg.breaks)+'</select>')+'</div>'+
 field("Priority",'<select id="planner-priority">'+opts([["","Deadline first"],...choices],cfg.priority)+'</select>')+small("Urgent deadlines take precedence when a chosen priority can safely wait.")+'</div>'+
 btn("Generate preview","generate-plan","","primary","style=\"width:100%\"")+btn("Back to prompts","planner-welcome");
}
function plannerPreview(){
 const p=app.draft;
 const warning=p.unmet.length?'<div class="notice warn">'+esc(p.required>p.available?"Your tasks need approximately "+hours(p.required).replace(" h","")+" hours, but you have provided "+hours(p.available).replace(" h","")+" available hours. Adjust your availability or choose which work to prioritise.":"Some tasks cannot fit before their deadlines after allowing for breaks. Adjust the windows or priority.")+'</div>':"";
 const unmet=p.unmet.length?small(p.unmet.map(u=>tBy(u.taskId).title+": "+hours(u.minutes)+" unscheduled").join(" · ")):"";
 let current="";
 const rows=p.slots.map(s=>{
  let head="";
  if(current!==s.date){current=s.date;head='<div class="plan-day">'+weekday(s.date)+" "+shortDate(s.date)+'</div>';}
  if(s.kind==="break")return head+'<div class="plan-row"><span>'+clock(s.start)+"–"+clock(s.end)+'</span><span class="small">Break</span></div>';
  return head+'<div class="plan-row"><span>'+clock(s.start)+"–"+clock(s.end)+'</span><div><b>'+esc(tBy(s.taskId).title)+'</b>'+small(s.reason)+btn("Adjust","adjust-draft",s.id,"link")+'</div></div>';
 }).join("");
 return plannerHeader("Review suggestion · not accepted")+row(pill(hours(p.scheduled)+" scheduled","progress")+pill(hours(p.available)+" available"))+
 chat("I used the selected workload, availability, priority and confidence. Tasks are scheduled before their deadlines where possible, with larger tasks split into sessions. Review the assumptions and make changes.")+
 warning+unmet+rows+small("Assumptions: fixed demo date; "+p.config.length+"-minute preferred blocks and "+p.config.breaks+"-minute breaks. Each session links to its original task. Actual deadlines are unchanged.")+
 btn(p.unmet.length?"Accept partial plan":"Accept plan","accept-plan","","primary",p.scheduled?"":'disabled')+
 row(btn("Edit availability","edit-plan")+btn("Regenerate suggestion","generate-plan"));
}
function plannerContent(){
 if(app.plannerStage==="form")return plannerForm();
 if(app.plannerStage==="preview")return plannerPreview();
 if(app.plannerStage==="accepted")return plannerHeader("Plan accepted")+'<div class="notice success">The accepted plan is now in your calendar.</div>'+chat("Your study sessions are saved. Your assessment deadlines and the page behind this panel are unchanged.")+btn("View calendar","nav","calendar","primary")+btn("Close planner","planner-close");
 if(app.plannerStage==="reschedule"){
  const unfinished=activeSlots(app.plan).filter(s=>s.kind==="study"&&!s.done);
  return plannerHeader("Reschedule unfinished work")+(unfinished.length?chat("Choose an unfinished session, then select an available time.")+unfinished.map(s=>btn(shortDate(s.date)+" "+clock(s.start)+" · "+tBy(s.taskId).title,"move",s.id)).join(""):chat("There are no unfinished accepted sessions. Create and accept a plan first."))+btn("Plan my next seven days","preset","week","primary");
 }
 return plannerHeader("Simulated study suggestions")+chat("Tell me when you are available, and I’ll help you organise your upcoming work.")+label("Suggested prompts")+
 '<div class="quick-prompts">'+[
  ["Plan my next seven days.","week"],["What should I work on today?","today"],["Help me prepare for my quiz.","quiz"],["I only have one hour today.","one"],["Reschedule an unfinished session.","reschedule"]
 ].map(([t,k])=>htmlBtn(esc(t)+icon("arrow"),"planner-prompt",k)).join("")+'</div>'+small("Review, edit and accept changes before they are added to your calendar.");
}
function modalContent(){
 const m=app.modal;if(!m)return "";
 let content="";
 if(m.kind==="submit"){
  const t=tBy(m.id);
  if(m.stage==="select")content=h2("Select sample file")+small(t.title+" · required "+t.format)+card(row(icon("file")+"<b>"+esc(t.file)+"</b>"))+btn("Select sample file","submit-review",t.id,"primary")+small("No real file is uploaded.");
  else if(m.stage==="review")content=h2("Review submission")+card(stack(label("Sample filename")+"<b>"+esc(t.file)+"</b>"+small("Required format: "+t.format)))+btn("Confirm submission","submit-confirm",t.id,"primary")+btn("Choose another sample","submit-start",t.id);
  else content=h2("Submission receipt")+'<div class="notice success">Submission received. Status updated.</div>'+card(stack(label("Sample filename")+"<b>"+esc(t.file)+"</b>"+label("Simulated submission time")+small(t.receipt)))+btn("Done","modal-close","","primary");
 }else if(m.kind==="session"){
  const s=app.plan?.slots.find(x=>x.id===m.id);
  if(!s)return "";
  const t=tBy(s.taskId);
  content=h2("Study session")+card(stack(h2(t.title)+small(weekday(s.date)+" "+shortDate(s.date)+" · "+clock(s.start)+"–"+clock(s.end)+" PKT")+pill(s.done?"Complete":"Not complete",s.done?"success":"progress")+label("Linked task deadline")+small(due(t,true))))+
 row(btn("View linked task","details",t.id)+(!s.done?btn("Move session","move",s.id,"primary")+btn("Mark complete","session-complete",s.id):""))+small("Moving study time never changes the assessment deadline.");
 }else if(m.kind==="move"){
  const plan=m.draft?app.draft:app.plan,s=plan.slots.find(x=>x.id===m.id);
  content=h2("Move study session")+small(tBy(s.taskId).title+" · "+(s.end-s.start)+" min")+
 field("New day",'<select id="move-date">'+opts(plan.config.windows.map(w=>[w.date,weekday(w.date)+" "+shortDate(w.date)+(w.enabled?" · "+w.start+"–"+w.end:" · unavailable")]),m.date||s.date)+'</select>')+
 field("New start time (PKT)",'<input id="move-time" type="time" value="'+esc(m.time||clock(s.start))+'">')+
 (m.error?'<div class="notice error" role="alert">'+esc(m.error)+'</div>':"")+small("Choose another available time. Fixed deadlines and assessment times remain unchanged.")+btn(m.draft?"Apply to preview":"Save change","save-move",s.id,"primary");
 }else if(m.kind==="reminder"){
  content=h2("Daily reminder")+field("Enable daily reminders",'<select id="reminder-enabled">'+opts([["yes","On · every day"],["no","Off"]],app.reminder.enabled?"yes":"no")+'</select>')+
 field("Time (PKT)",'<input id="reminder-time" type="time" value="'+esc(app.reminder.time)+'">')+
 small("The daily reminder would prompt a review of deadlines, pending work and the current study plan. Notifications are simulated.")+btn("Save settings","save-reminder","","primary");
 }
 return '<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-label="StudyFlow dialog"><div class="between">'+label("StudyFlow · demo")+btn("Close","modal-close","","link")+'</div>'+content+'</section></div>';
}
function pageContent(){
 switch(app.view){
 case "dashboard":return dashboard();
 case "pending":return pending();
 case "courses":return courses();
 case "course":case "assessments":return coursePage();
 case "details":return details();
 case "calendar":return calendar();
 case "search":return searchPage();
 }
 return courses();
}
function pageTitle(){return {dashboard:"Dashboard",pending:"All Pending Work",courses:"Courses",course:app.course+" · Course",assessments:app.course+" · Assessments",details:"Task details",calendar:"Calendar & Study Plan",search:"Search"}[app.view];}
function renderApp(){
 const navigation=app.version==="A"?[["courses","Courses"]]:[["dashboard","Dashboard"],["pending","All Pending Work"],["courses","Courses"],["calendar","Calendar & Study Plan"]];
 const active=["course","assessments"].includes(app.view)?"courses":app.view;
 return '<div class="app"><aside class="sidebar"><div class="side-top">'+brand()+'<nav class="nav" aria-label="Student navigation">'+navigation.map(([k,l])=>htmlBtn(icon(k)+esc(l),"nav",k,"",active===k?'aria-current="page"':"")).join("")+'</nav></div><div class="side-bottom">'+small("Illustrative prototype data")+
 (study?.stage==="active"?btn("Return to task start","trial-home"):btn("Reset demo","reset")+btn("Research start","research-start"))+'</div></aside>'+
 '<div class="work"><header class="topbar"><h1>'+esc(pageTitle())+'</h1><form class="topsearch" id="global-search"><input type="search" aria-label="Search academic work" placeholder="Search academic work" name="query" value="'+esc(app.globalSearch)+'"></form><div class="demo-date"><b>MON 23 NOV 2026</b>'+small("Demo date · PKT")+'</div><div class="profile">'+icon("user")+'<span><b>Student</b>'+small("Demo account")+'</span></div></header>'+
 '<div class="workspace"><main class="main" aria-label="'+esc(pageTitle())+'">'+(app.toast?'<div class="notice success" role="status">'+esc(app.toast)+'</div>':"")+pageContent()+'</main>'+
 '<aside class="'+(app.planner&&app.version==="B"?"planner-panel":"rail")+'" aria-label="'+(app.planner?"Study Planner":"Study information")+'">'+(app.planner&&app.version==="B"?plannerContent():overviewRail())+'</aside></div></div></div>'+modalContent();
}
function startScreen(){
 return '<main class="start"><div class="start-inner">'+brand()+label("AHCI research project")+'<h1>Assignment navigation study</h1><p class="muted">Choose the version assigned by the researcher. Both versions use identical illustrative academic records.</p>'+
 '<div class="version-select">'+card(h2("Version A")+small("Course-menu interface")+btn("Open Version A","open-version","A","primary"),"version")+card(h2("Version B")+small("Task-focused interface")+btn("Open Version B","open-version","B","primary"),"version")+'</div>'+
 row(btn("Run researcher session","study-setup")+btn("Research tasks","study-info"))+
 small("Fixed demo date: Monday, 23 November 2026. Sample data, planner and submission interactions are simulated.")+'</div></main>';
}
const prompts={1:"Find the earliest pending assignment (including overdue work) and state its title and exact deadline.",2:"Find the required submission format for the CN socket programming assignment.",3:"Identify all unfinished academic work due 23–29 November inclusive.",4:"Find the topics for the upcoming DAA quiz.",5:"Generate and accept a study plan using the provided full-week availability. Move one unfinished study session to a different available time."};
function studyTask(){return study.tasks[study.index];}
function studyShell(content){return '<main class="start">'+card(brand()+content,"research-card")+'</main>';}
function researchRender(){
 if(study.stage==="setup")return studyShell(h2("Researcher session")+small("Use a code P001–P020. Students may stop at any time. The data remain in memory until you copy or download them.")+
 '<form id="study-setup" class="stack">'+field("Participant code",'<input name="participant" required pattern="P[0-9]{3}" maxlength="4" placeholder="P001" autocomplete="off">')+
 '<label class="row"><input type="checkbox" required> Participant voluntarily agrees to complete the study.</label><button type="submit" class="primary">Prepare first task</button></form>'+btn("Back","research-start"));
 if(study.stage==="info")return studyShell(h2("Research tasks")+
 Object.entries(prompts).map(([k,v])=>'<p><b>Task '+k+'.</b> '+esc(v)+'</p>').join("")+
 small("Tasks 1 and 2 in both versions; tasks 3–5 only in Version B. Record time, correctness, off-target opens, mental effort and comments.")+btn("Back","research-start"));
 if(study.stage==="ready"){
  const t=studyTask();
  return studyShell(label(study.code+" · trial "+(study.index+1)+" of "+study.tasks.length)+h2("Version "+t.version+" · Task "+t.id)+
  '<p>'+esc(prompts[t.id])+'</p>'+small("Read the task, then select Start. The timer begins when the student interface opens. Do not use outside help.")+
  (t.id===5?small("Use the example week windows shown in the planner (23–29 November), 60-minute sessions and 15-minute breaks. Choose the full-week setting."): "")+btn("Start task","trial-start","","primary")+btn("Withdraw","withdraw"));
 }
 if(study.stage==="rating"){
  const t=studyTask();
  return studyShell(label("Trial "+(study.index+1)+" · Version "+t.version)+h2("Record answer and effort")+
  '<form id="rating" class="stack">'+(study.trial.outcome==="finished"?answerFields(t.id):small("This task was skipped or timed out."))+
  '<fieldset><legend>How much mental effort did this task require?</legend><div class="effort-scale">'+Array.from({length:9},(_,i)=>'<label>'+String(i+1)+'<input required type="radio" name="effort" value="'+(i+1)+'"></label>').join("")+'</div><div class="between">'+small("1 · Very low")+small("9 · Very high")+'</div></fieldset>'+
  field("Comments (optional)",'<textarea name="comments" rows="2" maxlength="500" placeholder="Any difficulty or observation?"></textarea>')+
  '<button type="submit" class="primary">'+(study.index+1===study.tasks.length?"Finish session":"Save and continue")+'</button></form>');
 }
 if(study.stage==="done"){
  const result={participant:study.code,order:study.order,records:study.records,feedback:study.feedback||{}};
  return studyShell(h2("Session complete")+small("Send the recording below to the researcher. It contains only your study code and recorded trial results.")+
  '<textarea id="study-data" readonly rows="12">'+esc(JSON.stringify(result,null,2))+'</textarea>'+
  row(btn("Copy recording","copy-record","","primary")+btn("Download CSV","download")+btn("New session","research-start")));
 }
 return studyShell(h2("Final feedback")+
 '<form id="feedback" class="stack">'+field("Preferred layout",'<select required name="preference">'+opts([["","Choose"],["A","Version A"],["B","Version B"],["equal","No preference"]],"")+'</select>')+
 field("Why?",'<textarea name="reason" rows="2" required maxlength="500"></textarea>')+
 field("Planner usefulness (1–5)",'<select name="plannerUse" required>'+opts([["","Choose"],"1","2","3","4","5"],"")+'</select>')+
 field("Was the plan understandable and editable?",'<select name="plannerClear" required>'+opts([["","Choose"],["yes","Yes"],["partly","Partly"],["no","No"]],"")+'</select>')+
 field("One improvement",'<textarea name="improvement" rows="2" maxlength="500"></textarea>')+
 '<button type="submit" class="primary">Finish and export recording</button></form>');
}
function answerFields(id){
 if(id===1)return field("Assignment title",'<input name="title" required placeholder="Type title">')+
  row(field("Deadline date",'<input name="date" type="date" required>')+field("Deadline time (PKT)",'<input name="time" type="time" required>'));
 if(id===2)return field("Required submission format",'<select name="format" required>'+opts([["","Choose"],"ZIP","PDF","DOCX","PDF with Figma link"],"")+'</select>');
 if(id===3)return '<fieldset><legend>Select all due unfinished items in the date range.</legend><div class="check-list">'+TASKS.map(t=>'<label><input type="checkbox" name="items" value="'+t.id+'"> '+esc(t.title)+'</label>').join("")+'</div></fieldset>';
 if(id===4)return '<fieldset><legend>Select the quiz topics.</legend><div class="check-list">'+[...TASKS.find(t=>t.id==="QUIZ").topics,"TCP sockets","Branch prediction","Report writing"].map(t=>'<label><input type="checkbox" name="topics" value="'+esc(t)+'"> '+esc(t)+'</label>').join("")+'</div></fieldset>';
 return small("The recorder will check whether you accepted a plan and moved an unfinished session to a different valid time.");
}
function startTrial(){
 const t=studyTask();reset(t.version);
 study.stage="active";study.trial={start:performance.now(),errors:0};
 render();
 trialTimer=setTimeout(()=>finishTrial("timeout"),t.id===5?300000:120000);
}
function logNavigation(kind,key){
 if(study?.stage!=="active")return;
 const id=studyTask().id,correct={1:"OVERDUE",2:"SOCKET",4:"QUIZ"}[id];
 if(correct){if(kind==="task"&&key!==correct||kind==="course"&&key!==tBy(correct).course)study.trial.errors++;}
 else if(id===3&&kind==="task"&&!["SOCKET","QUIZ","EXAM","MILESTONE"].includes(key))study.trial.errors++;
}
function finishTrial(outcome){
 if(study?.stage!=="active")return;
 clearTimeout(trialTimer);
 study.trial.outcome=outcome;
 study.trial.seconds=Math.min((performance.now()-study.trial.start)/1000,studyTask().id===5?300:120);
 study.trial.adjusted=Boolean(app.plan?.slots.some(s=>s.kind==="study")&&app.adjusted&&
  app.plan.config.start===DEMO&&app.plan.config.scope==="week"&&
  app.plan.config.length===60&&app.plan.config.breaks===15&&
  weekWindows().every(w=>app.plan.config.windows.some(x=>x.date===w.date&&x.enabled&&x.start===w.start&&x.end===w.end)));
 study.stage="rating";render();
}
function score(t,form){
 if(study.trial.outcome!=="finished")return {correct:0,answer:""};
 const exact=(a,b)=>[...a].sort().join("|")===[...b].sort().join("|");
 if(t===1){
  const title=String(form.get("title")).toLowerCase().replace(/[^a-z ]/g,"").trim();
  const correct=(title==="practice assignment"||title==="daa practice assignment")&&form.get("date")==="2026-11-22"&&form.get("time")==="23:59";
  return {correct:Number(correct),answer:[form.get("title"),form.get("date"),form.get("time")].join(" | ")};
 }
 if(t===2)return {correct:Number(form.get("format")==="ZIP"),answer:form.get("format")};
 if(t===3){const a=form.getAll("items");return {correct:Number(exact(a,["SOCKET","QUIZ","EXAM","MILESTONE"])),answer:a.join("|")};}
 if(t===4){const a=form.getAll("topics");return {correct:Number(exact(a,TASKS.find(x=>x.id==="QUIZ").topics)),answer:a.join("|")};}
 return {correct:Number(study.trial.adjusted),answer:study.trial.adjusted?"Accepted plan and valid move recorded":"Required plan change was incomplete"};
}
function render(){
 root.className=study?.stage==="active"?"study-active":"";
 if(study&&study.stage!=="active"){root.innerHTML=researchRender();return;}
 if(!app){root.innerHTML=startScreen();return;}
 const strip=study?.stage==="active"?'<div class="research-strip"><div>'+small("Trial "+(study.index+1)+" of "+study.tasks.length+" · Version "+studyTask().version)+'<p>'+esc(prompts[studyTask().id])+'</p></div><div class="controls">'+btn("Finish task","trial-finish")+btn("Skip","trial-skip")+btn("Withdraw","withdraw")+'</div></div>':"";
 root.innerHTML=strip+renderApp();
}
function removeStaleSessions(id){
 for(const plan of [app.plan,app.draft])if(plan)plan.slots=plan.slots.filter(s=>s.taskId!==id||s.done);
}
function openMove(id,draft=false){
 app.modal={kind:"move",id,draft};render();
}
function csvValue(value){
 const s=String(value??"");const safe=/^[=+\-@\t\r]/.test(s)?"'"+s:s;
 return '"'+safe.replace(/"/g,'""')+'"';
}
function downloadRecording(){
 const rows=study.records,keys=Object.keys(rows[0]);
 const content=[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.map(csvValue).join(",")).join("\r\n");
 const url=URL.createObjectURL(new Blob([content],{type:"text/csv"}));
 const a=document.createElement("a");a.href=url;a.download=study.code+"_StudyFlow.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
root.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b)return;
 const action=b.dataset.action,k=b.dataset.key;
 if(action==="research-start"){clearTimeout(trialTimer);study=null;app=null;render();return;}
 if(action==="withdraw"){if(window.confirm("Withdraw and discard this session?")){clearTimeout(trialTimer);study=null;app=null;render();}return;}
 if(action==="open-version"){study=null;reset(k);render();return;}
 if(action==="study-setup"){study={stage:"setup"};render();return;}
 if(action==="study-info"){study={stage:"info"};render();return;}
 if(action==="trial-start"){startTrial();return;}
 if(action==="trial-finish"){finishTrial("finished");return;}
 if(action==="trial-skip"){finishTrial("skipped");return;}
 if(action==="download"){downloadRecording();return;}
 if(action==="copy-record"){const box=document.getElementById("study-data");box.select();if(navigator.clipboard)navigator.clipboard.writeText(box.value).catch(()=>{});return;}
 if(!app)return;
 switch(action){
 case "reset":reset(app.version);render();break;
 case "trial-home":app.view=app.version==="A"?"courses":"dashboard";app.planner=false;app.modal=null;app.toast="";render();break;
 case "nav":if(k!==app.view)go(k);else render();break;
 case "course":go("course",k);break;
 case "assessments":go("assessments",k);break;
 case "details":go("details",k);break;
 case "back":back();break;
 case "tab":app.filters.tab=k;app.filters.status="all";render();break;
 case "reset-filters":app.filters=initialFilters();if(app.view==="search"){app.globalSearch="";}render();break;
 case "submit-start":app.modal={kind:"submit",id:k,stage:"select"};render();break;
 case "submit-review":app.modal={kind:"submit",id:k,stage:"review"};render();break;
 case "submit-confirm":if(submitTask(app.tasks,k)){removeStaleSessions(k);app.modal={kind:"submit",id:k,stage:"receipt"};showToast("Submission confirmed for "+tBy(k).title+".");render();}break;
 case "toggle-ready":{
  const t=tBy(k);if(t.status==="Ready"){t.status="Preparing";t.checked=[];}else{t.status="Ready";t.checked=t.topics.map((_,i)=>i);removeStaleSessions(k);}render();break;}
 case "planner-open":app.planner=true;render();break;
 case "planner-task":openPlanner(k==="QUIZ"?"quiz":"week",k);break;
 case "planner-close":app.planner=false;render();break;
 case "planner-welcome":app.plannerStage="welcome";render();break;
 case "planner-prompt":
  if(k==="reschedule"){app.planner=true;app.plannerStage="reschedule";render();}
  else openPlanner(k);
  break;
 case "preset":openPlanner(k);break;
 case "generate-plan":{
  const p=buildPlan(app.tasks,app.cfg);
  if(p.error){app.toast=p.error;render();break;}
  app.draft=p;app.plannerStage="preview";render();break;}
 case "edit-plan":app.plannerStage="form";render();break;
 case "accept-plan":if(app.draft?.scheduled>0){app.plan=clone(app.draft);app.adjusted=Boolean(app.draft.adjusted);app.plannerStage="accepted";app.week=app.plan.config.start;render();}break;
 case "week":app.week=shiftDate(app.week,Number(k));render();break;
 case "session":app.modal={kind:"session",id:k};render();break;
 case "adjust-draft":openMove(k,true);break;
 case "move":openMove(k);break;
 case "save-move":{
  const m=app.modal,p=m.draft?app.draft:app.plan,s=p.slots.find(x=>x.id===k), date=document.getElementById("move-date").value,time=document.getElementById("move-time").value;
  const start=minutes(time),error=!time?"Choose a time.":checkMove(p,s,date,start,app.tasks);
  if(error){m.error=error;m.date=date;m.time=time;if(study?.stage==="active"&&studyTask().id===5)study.trial.errors++;render();break;}
  const duration=s.end-s.start,changed=s.date!==date||s.start!==start;s.date=date;s.start=start;s.end=start+duration;
  p.slots.sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
  if(changed){p.adjusted=true;if(!m.draft)app.adjusted=true;}
  app.modal=null;showToast("Study session updated. The assessment deadline is unchanged.");render();break;}
 case "session-complete":{const s=app.plan.slots.find(x=>x.id===k);s.done=true;app.modal=null;showToast("Study session marked complete.");render();break;}
 case "reminder":app.modal={kind:"reminder"};render();break;
 case "save-reminder":{const time=document.getElementById("reminder-time").value;if(!time)return;
  app.reminder={enabled:document.getElementById("reminder-enabled").value==="yes",time};app.modal=null;showToast("Daily reminder settings saved.");render();break;}
 case "modal-close":app.modal=null;render();break;
 }
});
root.addEventListener("input",e=>{
 const t=e.target;if(!app)return;
 if(t.id==="pending-search"){app.filters.query=t.value;const result=document.getElementById("pending-results");result.innerHTML=pendingResults();}
});
root.addEventListener("change",e=>{
 if(!app)return;const t=e.target;
 if(t.dataset.filter){app.filters[t.dataset.filter]=t.value;render();return;}
 if(t.dataset.topic){const [id,n]=t.dataset.topic.split("-"),task=tBy(id);const set=new Set(task.checked||[]);t.checked?set.add(Number(n)):set.delete(Number(n));task.checked=[...set];return;}
 const cfg=app.cfg;if(!cfg)return;
 if(t.dataset.window!==undefined){const w=cfg.windows[Number(t.dataset.window)];w[t.dataset.part]=t.dataset.part==="enabled"?t.checked:t.value;render();}
 else if(t.dataset.estimate){cfg.efforts[t.dataset.estimate]=Math.max(0,Number(t.value)||0)*60;render();}
 else if(t.dataset.confidence){cfg.confidence[t.dataset.confidence]=t.value;render();}
 else if(t.dataset.selectTask){const set=new Set(cfg.selected);t.checked?set.add(t.dataset.selectTask):set.delete(t.dataset.selectTask);cfg.selected=[...set];render();}
 else if(t.id==="planner-week"){cfg.start=t.value;cfg.windows=weekWindows(cfg.start);render();}
 else if(t.id==="planner-scope"){cfg.scope=t.value;render();}
 else if(t.id==="planner-length"){cfg.length=Number(t.value);render();}
 else if(t.id==="planner-break"){cfg.breaks=Number(t.value);render();}
 else if(t.id==="planner-priority"){cfg.priority=t.value;render();}
});
root.addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.target);
 if(e.target.id==="global-search"){app.globalSearch=String(f.get("query"));go("search");return;}
 if(e.target.id==="study-setup"){
  const code=String(f.get("participant"));
  if(!/^P(00[1-9]|01[0-9]|020)$/.test(code)){e.target.elements.participant.setCustomValidity("Use a code P001–P020.");e.target.elements.participant.reportValidity();return;}
  const first=Number(code.slice(1))%2===1?"A":"B",second=first==="A"?"B":"A";
  study={code,order:first+second,index:0,stage:"ready",records:[],tasks:[{version:first,id:1},{version:first,id:2},{version:second,id:1},{version:second,id:2},{version:"B",id:3},{version:"B",id:4},{version:"B",id:5}]};render();return;
 }
 if(e.target.id==="rating"){
  const t=studyTask(),s=score(t.id,f);
  study.records.push({participant:study.code,order:study.order,trial:study.index+1,version:t.version,task:t.id,first_exposure:study.index<2?1:0,outcome:study.trial.outcome,completed:Number(study.trial.outcome==="finished"),correct:s.correct,seconds:Number(study.trial.seconds.toFixed(2)),errors:study.trial.errors,effort:Number(f.get("effort")),answer:s.answer,comments:String(f.get("comments")||"")});
  study.index++;study.stage=study.index===study.tasks.length?"feedback":"ready";render();return;
 }
 if(e.target.id==="feedback"){study.feedback=Object.fromEntries(f.entries());study.stage="done";render();}
});
root.addEventListener("input",e=>{if(e.target.name==="participant")e.target.setCustomValidity("");});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&app){if(app.modal){app.modal=null;render();}else if(app.planner){app.planner=false;render();}}});
render();
})();
