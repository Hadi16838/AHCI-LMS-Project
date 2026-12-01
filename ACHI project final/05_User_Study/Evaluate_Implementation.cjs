/*
 StudyFlow LMS: reproducible technical evaluation.
 Run: node Evaluate_Implementation.cjs
 Requires Node.js; no external libraries, no real users and no generated
 participant responses. Tests exercise source functions and event handlers
 with a lightweight DOM stub. They do not measure browser usability.
*/
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const appPath=path.join(__dirname,'../04_Prototype/Working_Model/app.js');
const C=require(appPath),source=fs.readFileSync(appPath,'utf8');
const results=[];
function check(id,category,scenario,expected,fn){
 try{const observed=fn();results.push({id,category,scenario,expected,observed:String(observed),status:'PASS'});}
 catch(e){results.push({id,category,scenario,expected,observed:String(e.message),status:'FAIL'});}
}
const clean=()=>C.clone(C.TASKS), ids=rows=>rows.map(t=>t.id);
const expectedWeek=['SOCKET','QUIZ','EXAM','MILESTONE'];
let p,limited,moved;
function harness(){
 const handlers={},inputs={};let now=0;
 const root={innerHTML:'',className:'',addEventListener:(n,f)=>(handlers[n]??=[]).push(f)};
 const doc={getElementById:id=>id==='root'?root:(inputs[id]??null),addEventListener:()=>{}};
 class FormDataStub{
  constructor(t){this.data=t.data}
  get(k){return this.data[k]??null}
  getAll(k){return this.data[k]??[]}
  entries(){return Object.entries(this.data)}
 }
 vm.runInNewContext(source,{document:doc,window:{confirm:()=>true},navigator:{},FormData:FormDataStub,performance:{now:()=>now},setTimeout:()=>1,clearTimeout:()=>{},console});
 function has(t){assert(root.innerHTML.includes(t),'Missing rendered text: '+t)}
 function click(a,k=''){
  const target='data-action="'+a+'" data-key="'+k+'"';
  has(target);
  for(const fn of handlers.click)fn({target:{closest:()=>({dataset:{action:a,key:k}})}});
 }
 function change(data,value,checked=false){for(const fn of handlers.change)fn({target:{dataset:data,value,checked}})}
 function form(id,data){has('id="'+id+'"');for(const fn of handlers.submit)fn({preventDefault:()=>{},target:{id,data,elements:{participant:{setCustomValidity:()=>{},reportValidity:()=>{}}}}})}
 return {root,inputs,has,click,change,form,advance:ms=>now+=ms};
}
const timings={};
check('TC01','Data and visibility','Initial unfinished academic work','6 pending records',()=>{const t=clean();assert.equal(C.selectTasks(t).length,6);return '6 records';});
check('TC02','Data and visibility','23–29 November inclusive','Exactly four unfinished tasks',()=>{assert.deepEqual(ids(C.selectTasks(clean(),{date:'week'})),expectedWeek);return expectedWeek.join(', ');});
check('TC03','Data and visibility','Separate overdue work','DAA practice is the only overdue task',()=>{assert.deepEqual(ids(C.selectTasks(clean(),{date:'overdue'})),['OVERDUE']);return 'OVERDUE · 22 Nov 23:59';});
check('TC04','Data and visibility','Following-week project and submitted TBW report','CDN is pending outside this week; TBW appears only in completed',()=>{let t=clean();assert.deepEqual(ids(C.selectTasks(t,{date:'next'})),['CDN']);assert.deepEqual(ids(C.selectTasks(t,{tab:'completed'})),['TBW']);return 'CDN next week; TBW completed';});
check('TC05','Data and visibility','DAA quiz marked Ready','Remains upcoming and effective preparation effort becomes zero',()=>{let t=clean().find(x=>x.id==='QUIZ');t.status='Ready';assert(C.isPending(t));assert.equal(C.effectiveEffort(t),0);return 'Ready · upcoming · 0h';});
check('TC06','Navigation and recovery','Course filter CN','Socket assignment and Mini CDN project',()=>{assert.deepEqual(ids(C.selectTasks(clean(),{course:'CN'})),['SOCKET','CDN']);return '2 matching rows';});
check('TC07','Navigation and recovery','Combined CN + Quiz, planner close, filter reset','Empty message; closing planner preserves zero; reset restores six',()=>{let h=harness();h.click('open-version','B');h.click('nav','pending');h.change({filter:'course'},'CN');h.change({filter:'type'},'Quiz');h.has('0 results');h.has('No matching work.');h.click('planner-open');h.click('planner-close');h.has('0 results');h.click('reset-filters');h.has('6 results');return '0 → preserve 0 → reset 6';});
check('TC08','Navigation and recovery','Search title and full course name','Socket only by title; two CN records by course',()=>{assert.deepEqual(ids(C.selectTasks(clean(),{query:'socket programming'})),['SOCKET']);assert.deepEqual(ids(C.selectTasks(clean(),{query:'Computer Networks'})),['SOCKET','CDN']);return '1/2 matches';});
check('TC09','Navigation and recovery','Sort by deadline and remaining effort','Overdue first by deadline; CDN first by effort',()=>{assert.equal(C.selectTasks(clean())[0].id,'OVERDUE');assert.equal(C.selectTasks(clean(),{sort:'effort'})[0].id,'CDN');return 'OVERDUE / CDN';});
check('TC10','Navigation and recovery','Primary course-menu route to task details (A)','3 user selections for each designated route',()=>{for(const [course,task] of [['DAA','OVERDUE'],['CN','SOCKET']]){let h=harness();h.click('open-version','A');h.click('course',course);h.click('assessments',course);h.click('details',task);h.has('Required submission format');timings['A_'+task]=3;}return 'A: 3 selections to each detail';});
check('TC11','Navigation and recovery','Primary dashboard route (B)','Both tasks reachable in 1 selection; overdue deadline visible at entry',()=>{for(const task of ['OVERDUE','SOCKET']){let h=harness();h.click('open-version','B');h.has('22 Nov');h.click('details',task);h.has('Required submission format');timings['B_'+task]=1;}return 'B: 1 selection to each detail';});
check('TC12','Submission and feedback','Select sample, review, confirm and receipt','CN filename in receipt; pending total becomes 5; completed total becomes 2',()=>{let h=harness();h.click('open-version','B');h.click('details','SOCKET');h.click('submit-start','SOCKET');h.has('Select sample file');h.click('submit-review','SOCKET');h.has('Review submission');h.click('submit-confirm','SOCKET');h.has('Submission receipt');h.has('CN_Socket_Programming.zip');h.click('modal-close');h.click('nav','pending');h.has('5 results');h.click('tab','completed');h.has('2 results');h.has('TBW report');h.has('Socket programming assignment');return 'Receipt; 6→5 pending; 1→2 completed';});
check('TC13','Submission and feedback','Repeat the submission or submit an assessment','Duplicate and quiz submission both rejected',()=>{let t=clean();assert(C.submitTask(t,'SOCKET'));assert(!C.submitTask(t,'SOCKET'));assert(!C.submitTask(t,'QUIZ'));assert.equal(t.find(x=>x.id==='SOCKET').effort,0);return 'Both invalid submissions rejected';});
check('TC14','Study planning','Full-week capacity, schedule feasibility and breaks','12 work hours scheduled within 22 available hours, no overlaps or late sessions',()=>{let t=clean(),cfg=C.makeConfig(t,'week');p=C.buildPlan(t,cfg);assert.equal(p.required,720);assert.equal(p.available,1320);assert.equal(p.scheduled,720);assert.equal(p.unmet.length,0);assert(p.slots.some(s=>s.kind==='break'));for(const s of p.slots){const w=cfg.windows.find(x=>x.date===s.date&&x.enabled);assert(w&&s.start>=C.minutes(w.start)&&s.end<=C.minutes(w.end));if(s.kind==='study'){const task=t.find(x=>x.id===s.taskId);assert(task.date<C.DEMO||s.date<task.date||s.date===task.date&&s.end<=C.minutes(task.time));}}for(let i=1;i<p.slots.length;i++){let a=p.slots[i-1],b=p.slots[i];assert(a.date!==b.date||a.end<=b.start);}return '720/720 study min; 1320 available min; '+p.slots.filter(s=>s.kind==='break').length+' breaks';});
check('TC15','Study planning','Insufficient time preset','9h required, 5h available; explicit warning and unfinished work',()=>{let t=clean();limited=C.buildPlan(t,C.makeConfig(t,'five'));assert.equal(limited.required,540);assert.equal(limited.available,300);assert(limited.unmet.length>0);let h=harness();h.click('open-version','B');h.click('planner-open');h.click('planner-prompt','week');h.click('preset','five');h.click('generate-plan');h.has('9 hours, but you have provided 5 available hours');return '9h / 5h; '+limited.scheduled+' min planned; '+(540-limited.scheduled)+' min unscheduled';});
check('TC16','Study planning','One-hour availability','No more than 60 minutes scheduled',()=>{let t=clean(),plan=C.buildPlan(t,C.makeConfig(t,'one'));assert.equal(plan.available,60);assert(plan.scheduled<=60&&plan.scheduled>0);return plan.scheduled+' study min of '+plan.required+' required';});
check('TC17','Study planning','Next-week CN Mini CDN plan','6-hour project placed into available blocks before deadline',()=>{let t=clean(),plan=C.buildPlan(t,C.makeConfig(t,'week','CDN'));assert.equal(plan.required,360);assert.equal(plan.scheduled,360);assert(plan.slots.filter(s=>s.kind==='study').every(s=>s.taskId==='CDN'&&s.date<='2026-12-03'));return '360 min scheduled; no later than 3 Dec';});
check('TC18','Study planning','Preview, then explicit accept','Preview not accepted; calendar reports accepted with 12 study sessions',()=>{let h=harness();h.click('open-version','B');h.click('planner-open');h.click('planner-prompt','week');h.click('generate-plan');h.has('Review suggestion · not accepted');h.click('planner-close');h.click('nav','calendar');h.has('Review and accept a planner suggestion');h.click('planner-open');h.click('accept-plan');h.has('Plan accepted');h.click('planner-close');h.has('Accepted schedule');let n=[...h.root.innerHTML.matchAll(/data-action="session" data-key="[^"]+"/g)].length;assert.equal(n,12);return 'No sessions before acceptance; 12 after';});
check('TC19','Study planning','Invalid then valid move, fixed deadline, daily reminder','Unavailable move blocked; valid move saved with original deadline; reminder pauses',()=>{let t=clean(),s=p.slots.find(x=>x.kind==='study'&&x.taskId==='OVERDUE');assert(s);assert.match(C.checkMove(p,s,'2026-11-24',C.minutes('12:00'),t),/outside/);assert.equal(C.checkMove(p,s,'2026-11-26',C.minutes('17:15'),t),'');let h=harness();h.click('open-version','B');h.click('planner-open');h.click('planner-prompt','week');h.click('generate-plan');h.click('accept-plan');h.click('planner-close');h.click('nav','calendar');h.click('session','s1');h.click('move','s1');h.inputs['move-date']={value:'2026-11-24'};h.inputs['move-time']={value:'12:00'};h.click('save-move','s1');h.has('outside your available');h.inputs['move-date']={value:'2026-11-26'};h.inputs['move-time']={value:'17:15'};h.click('save-move','s1');h.has('assessment deadline is unchanged');h.click('reminder');h.inputs['reminder-time']={value:'18:00'};h.inputs['reminder-enabled']={value:'no'};h.click('save-reminder');h.has('Daily reminders are paused');moved={task:s.taskId,from:s.date+' '+C.clock(s.start),to:'2026-11-26 17:15',deadline:t.find(x=>x.id===s.taskId).date+' '+t.find(x=>x.id===s.taskId).time};return 'Conflict blocked; alternate slot saved; reminder paused';});
check('TC20','Recorder validation','Seven scripted recorder trials and final feedback export','7 records with correct order/scoring; JSON export exists; no human data retained',()=>{let h=harness();h.click('study-setup');h.form('study-setup',{participant:'P001'});for(const [ver,task] of [['A',1],['A',2],['B',1],['B',2],['B',3],['B',4],['B',5]]){h.has('Version '+ver+' · Task '+task);h.click('trial-start');let a={effort:'3',comments:'software test'};
 if(task===1){if(ver==='A'){h.click('course','DAA');h.click('assessments','DAA')}h.click('details','OVERDUE');Object.assign(a,{title:'Practice assignment',date:'2026-11-22',time:'23:59'});}
 if(task===2){if(ver==='A'){h.click('course','CN');h.click('assessments','CN')}h.click('details','SOCKET');a.format='ZIP';}
 if(task===3)a.items=expectedWeek;
 if(task===4){h.click('details','QUIZ');a.topics=C.TASKS.find(t=>t.id==='QUIZ').topics;}
 if(task===5){h.click('planner-open');h.click('planner-prompt','week');h.click('generate-plan');h.click('accept-plan');h.click('planner-close');h.click('nav','calendar');h.click('session','s1');h.click('move','s1');h.inputs['move-date']={value:'2026-11-26'};h.inputs['move-time']={value:'17:15'};h.click('save-move','s1');}
 h.advance(1000);h.click('trial-finish');h.form('rating',a);
 }
 h.form('feedback',{preference:'equal',reason:'Software test only',plannerUse:'3',plannerClear:'yes',improvement:''});h.has('Session complete');
 const encoded=h.root.innerHTML.match(/<textarea id="study-data"[^>]*>([\s\S]*?)<\/textarea>/)[1];
 const data=JSON.parse(encoded.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));assert.equal(data.records.length,7);assert(data.records.every(r=>r.correct===1));assert.equal(data.order,'AB');return '7/7 scoring checks passed; test export discarded';});
const csvCell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
function csv(name,fields,rows){fs.writeFileSync(path.join(__dirname,name),[fields,...rows.map(r=>fields.map(k=>r[k]))].map(r=>r.map(csvCell).join(',')).join('\n')+'\n')}
const result={method:'Deterministic software tests of working-model source and event handlers; no human participants or reaction-time measurements.',passed:results.filter(r=>r.status==='PASS').length,total:results.length,results,navigation_selections:timings,week:{required_minutes:p?.required,available_minutes:p?.available,scheduled_minutes:p?.scheduled,break_minutes:p?.slots.filter(s=>s.kind==='break').reduce((a,s)=>a+s.end-s.start,0),slots:p?.slots},limited:{required_minutes:limited?.required,available_minutes:limited?.available,scheduled_minutes:limited?.scheduled,unmet:limited?.unmet},move:moved};
fs.writeFileSync(path.join(__dirname,'Implementation_Evaluation_Results.json'),JSON.stringify(result,null,2));
csv('Implementation_Evaluation_Results.csv',['id','category','scenario','expected','observed','status'],results);
csv('../04_Prototype/Illustrative_Task_Data.csv',['id','course','title','type','date','time','status','effort','format','instructions','assessment','attachment','file'],C.TASKS);
if(p)csv('../04_Prototype/Illustrative_Study_Schedule.csv',['date','start','end','kind','taskId','reason'],p.slots.map(s=>({...s,start:C.clock(s.start),end:C.clock(s.end)})));
console.log(result.passed+'/'+result.total+' deterministic software checks passed.');for(const r of results.filter(x=>x.status==='FAIL'))console.log(r.id+': '+r.observed);
process.exitCode=result.total-result.passed>0?1:0;
