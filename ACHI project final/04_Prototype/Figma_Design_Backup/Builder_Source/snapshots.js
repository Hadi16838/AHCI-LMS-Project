const page=figma.currentPage,frames=new Map();
for(const sec of page.children.filter(n=>n.type==='SECTION'))for(const n of sec.children)if(n.type==='FRAME'&&n.name.includes(' | '))frames.set(n.name.split(' | ')[0],n);
const altSection=$fig.get(CONFIG.sections.P);
let index=0;
const records=[];
function snapshot(base,key,state,description=null){
 const n=frames.get(base);
 if(!n)throw Error('Missing base '+base);
 const plan=$fig.get(n.id).clone({name:key+' | '+(description||n.name.split(' | ')[1]),x:40+(index%4)*1532,y:4700+Math.floor(index/4)*990});
 index++;altSection.append(plan);records.push({base,key,state,plan});
 return plan;
}
const planPatch=(mode,adjusted=false,done=false)=>({
 planOn:true,planOff:false,longPlan:mode==='week',todayPlan:mode==='today',shortPlan:mode==='short',monPlan:mode==='week'||mode==='today',cdnPlan:mode==='cdn',
 originalSlot:mode==='week'&&!adjusted,movedSlot:mode==='week'&&adjusted,slotUnfinished:!done,slotDone:done
});
for(const [key,mode,adjusted,done,base] of [
 ['N_CAL_WEEK','week',false,false,'B_CALENDAR'],
 ['N_CAL_ADJUSTED','week',true,false,'B_CALENDAR'],
 ['N_CAL_TODAY','today',false,false,'B_CALENDAR'],
 ['N_CAL_SHORT','short',false,false,'B_CALENDAR'],
 ['N_CAL_DONE','week',false,true,'B_CALENDAR'],
 ['N_CAL_DONE_MOVED','week',true,true,'B_CALENDAR'],
 ['N_CAL_CDN','cdn',false,false,'B_CAL_NEXT'],
 ['N_PLAN_HOME','week',false,false,'B_HOME']
])snapshot(base,key,planPatch(mode,adjusted,done),'Accepted plan / '+key.slice(2).replaceAll('_',' '));
const submitted=[
 {id:'SOCKET',flag:'socket',course:'CN',counts:{nAll:5,nCN:1,nWeek:3,nCompleted:2,nAssignments:1,nProgress:2,nSocket:0,nWeekEffort:10}},
 {id:'OVERDUE',flag:'overdue',course:'DAA',counts:{nAll:5,nDAA:1,nCompleted:2,nAssignments:1,nOverdue:0,nWeekEffort:11}},
 {id:'MILESTONE',flag:'milestone',course:'AHCI',counts:{nAll:5,nAHCI:0,nWeek:3,nCompleted:2,nProjects:1,nProgress:2,nWeekEffort:9}},
 {id:'CDN',flag:'cdn',course:'CN',counts:{nAll:5,nCN:1,nCompleted:2,nProjects:1,nProgress:2,nLate:0}}
];
for(const s of submitted){
 const st={[s.flag+'Pending']:false,[s.flag+'Submitted']:true,...s.counts};
 for(const base of ['B_HOME','B_PENDING','B_COMPLETED','B_COURSES','B_COURSE_'+s.course,'B_DETAIL_'+s.id,'A_HOME','A_COURSE_'+s.course,'A_ASSESS_'+s.course,'A_DETAIL_'+s.id]){
  snapshot(base,'S_'+s.id+'_'+base,st,'After submitting '+s.id+' / '+frames.get(base).name.split(' | ')[1]);
 }
}
const ready={quizReady:true,quizNotReady:false,nReady:1,nNotStarted:0,nWeekEffort:10};
for(const base of ['B_HOME','B_PENDING','B_READY','B_COURSE_DAA','B_DETAIL_QUIZ','A_ASSESS_DAA','A_DETAIL_QUIZ'])snapshot(base,'Q_'+base,ready,'Quiz preparation ready / '+frames.get(base).name.split(' | ')[1]);
snapshot('B_HOME','N_REMINDER_PAUSED',{reminderOn:false,reminderOff:true},'Daily reminder paused');
snapshot('B_HOME','N_REMINDER_EVENING',{reminderTime:'6:00 PM PKT'},'Daily reminder at 6 PM');
const overlays=[];
let oi=47;
for(const s of submitted)for(const stage of ['SELECT','REVIEW','RECEIPT']){
 const base='SUB_'+s.id+'_'+stage,raw=frames.get(base),key='ASUB_'+s.id+'_'+stage;
 const n=$fig.get(raw.id).clone({name:key+' | Version A · '+raw.name.split(' | ')[1],x:40+(oi%12)*492,y:56+Math.floor(oi/12)*930});
 oi++;altSection.append(n);overlays.push({key,n});
}
const welcome=frames.get('PL_WELCOME');
const nWelcome=$fig.get(welcome.id).clone({name:'N_PL_WELCOME | Accepted plan planner',x:40+11*492,y:56+4*930});
altSection.append(nWelcome);overlays.push({key:'N_PL_WELCOME',n:nWelcome});
const start=frames.get('START');
$fig.get(start.id).append($fig.instance(CONFIG.components.btnSecondary,{name:'GO[CODE] · Open runnable study model',props:{Label:'Open runnable study model'}}));
await $fig.done();
const sec=await figma.getNodeByIdAsync(CONFIG.sections.P);
sec.resizeWithoutConstraints(6200,4700+Math.ceil(index/4)*990+200);
await Promise.all(['Regular','Medium','Semi Bold','Bold'].map(style=>figma.loadFontAsync({family:'Inter',style})));
let changed=0;const errors=[];
for(const record of records){
 for(const n of record.plan.node.findAll(x=>/SHOW\[|VAL\[/.test(x.name))){
  const v=n.name.match(/SHOW\[([^\]]+)\]/)?.[1];
  const text=n.name.match(/VAL\[([^\]]+)\]/)?.[1];
  try{
   if(v&&v in record.state){n.setBoundVariable('visible',null);n.visible=Boolean(record.state[v]);changed++;}
   if(text&&text in record.state&&n.type==='TEXT'){n.setBoundVariable('characters',null);n.characters=String(record.state[text]);changed++;}
  }catch(e){errors.push({key:record.key,name:n.name,error:String(e).slice(0,120)});}
 }
}
const code=await figma.getNodeByIdAsync('7:3377');
const codeInfo=code?{type:code.type,id:code.id,name:code.name}:null;
return {snapshots:Object.fromEntries(records.map(r=>[r.key,{base:r.base,state:r.state,id:r.plan.node.id}])),overlays:Object.fromEntries(overlays.map(o=>[o.key,o.n.node.id])),changed,errors:errors.slice(0,12),codeInfo};
