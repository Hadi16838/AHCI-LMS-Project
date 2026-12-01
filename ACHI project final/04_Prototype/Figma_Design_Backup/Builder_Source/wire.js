const page=figma.currentPage;
const sections=page.children.filter(n=>n.type==='SECTION');
const frames=new Map();
for(const section of sections){
 for(const node of section.children){
  if(node.type==='FRAME' && node.name.includes(' | '))frames.set(node.name.split(' | ')[0],node);
 }
}
const collection=(await figma.variables.getLocalVariableCollectionsAsync()).find(c=>c.name==='StudyFlow / Demo state');
if(!collection)throw Error('Demo state collection missing');
const variables={};
for(const v of await figma.variables.getLocalVariablesAsync()){
 if(v.variableCollectionId===collection.id)variables[v.name]=v;
}
const state={
 socketPending:true,socketSubmitted:false,overduePending:true,overdueSubmitted:false,milestonePending:true,milestoneSubmitted:false,cdnPending:true,cdnSubmitted:false,quizReady:false,quizNotReady:true,
 planOn:false,planOff:true,longPlan:false,shortPlan:false,todayPlan:false,monPlan:false,cdnPlan:false,originalSlot:false,movedSlot:false,slotUnfinished:true,slotDone:false,
 reminderOn:true,reminderOff:false,reminderTime:'8:00 AM PKT',priority:'Deadline first',confidence:'Medium',
 cnEmpty:false,assignmentsEmpty:false,projectsEmpty:false,progressEmpty:false,
 nAll:6,nCN:2,nWeek:4,nAssignments:2,nProgress:3,nCompleted:1,nOverdue:1,nSocket:1,nWeekEffort:12,nDAA:2,nAHCI:1,nProjects:2,nLate:1,nReady:0,nNotStarted:1,nLimited:9
};
const resetNames=Object.keys(state);
function vref(key){
 const v=variables[key];if(!v)throw Error('Unknown state variable '+key);
 return {type:'VARIABLE_ALIAS',resolvedType:v.resolvedType,value:{type:'VARIABLE_ALIAS',id:v.id}};
}
const literal=(value)=>({type:typeof value==='boolean'?'BOOLEAN':typeof value==='number'?'FLOAT':'STRING',value});
function expr(fn,result,...args){return {type:'EXPRESSION',resolvedType:result,value:{expressionFunction:fn,expressionArguments:args}};}
function sv(key,value){
 const v=variables[key];if(!v)throw Error('Unknown state variable '+key);
 return {type:'SET_VARIABLE',variableId:v.id,variableValue: value&&typeof value==='object'&&'type' in value?value:{...literal(value),resolvedType:v.resolvedType}};
}
function add(key,n){return sv(key,expr(n<0?'SUBTRACTION':'ADDITION','FLOAT',vref(key),literal(Math.abs(n))));}
const not=(key)=>expr('NOT','BOOLEAN',vref(key));
const and=(a,b)=>expr('AND','BOOLEAN',a,b);
function nav(key,navigation='NAVIGATE'){
 const dest=frames.get(key);if(!dest)throw Error('Unknown destination '+key);
 return {type:'NODE',navigation,destinationId:dest.id,transition:null,...(navigation==='OVERLAY'?{overlayRelativePosition:{x:1064,y:76}}:{})};
}
const close={type:'CLOSE'},back={type:'BACK'};
const setMany=obj=>Object.entries(obj).map(([k,val])=>sv(k,val));
function planMode(mode,adjusted=false){
 const long=mode==='week';
 return setMany({planOn:true,planOff:false,longPlan:long,shortPlan:mode==='short',todayPlan:mode==='today',monPlan:long||mode==='today',cdnPlan:mode==='cdn',
 originalSlot:long&&!adjusted,movedSlot:long&&adjusted,slotUnfinished:true,slotDone:false});
}
const submissionInfo={
 OVERDUE:{flag:'overdue',changes:{nAll:-1,nAssignments:-1,nOverdue:-1,nDAA:-1,nWeekEffort:-1,nCompleted:1},empty:{assignmentsEmpty:not('socketPending')}},
 SOCKET:{flag:'socket',changes:{nAll:-1,nCN:-1,nWeek:-1,nAssignments:-1,nProgress:-1,nSocket:-1,nWeekEffort:-2,nCompleted:1,nLimited:-2},
 empty:{cnEmpty:not('cdnPending'),assignmentsEmpty:not('overduePending'),progressEmpty:and(not('milestonePending'),not('cdnPending'))}},
 MILESTONE:{flag:'milestone',changes:{nAll:-1,nAHCI:-1,nWeek:-1,nProjects:-1,nProgress:-1,nWeekEffort:-3,nCompleted:1,nLimited:-3},
 empty:{projectsEmpty:not('cdnPending'),progressEmpty:and(not('socketPending'),not('cdnPending'))}},
 CDN:{flag:'cdn',changes:{nAll:-1,nCN:-1,nProjects:-1,nProgress:-1,nLate:-1,nCompleted:1},
 empty:{cnEmpty:not('socketPending'),projectsEmpty:not('milestonePending'),progressEmpty:and(not('socketPending'),not('milestonePending'))}}
};
const titleFor={OVERDUE:'DAA practice assignment',SOCKET:'CN socket programming assignment',QUIZ:'DAA quiz',EXAM:'CA exam',MILESTONE:'AHCI prototype milestone',CDN:'CN Mini CDN project'};
function actionsFor(key){
 if(key.startsWith('RESET_')){
  const dest={RESET_A:'A_HOME',RESET_B:'B_HOME',RESET_START:'START'}[key];
  return [...resetNames.map(name=>sv(name,state[name])),nav(dest)];
 }
 if(key==='BACK')return [back];
 if(key==='CLOSE')return [close];
 if(key.startsWith('OPEN_'))return [nav(key.slice(5),'OVERLAY')];
 if(key==='SWAP_PL_QUIZ_FORM')return [sv('priority','DAA quiz'),sv('confidence','Low (DAA quiz)'),nav('PL_QUIZ_FORM','SWAP')];
 if(key==='SWAP_PL_INSUFFICIENT')return [{
  type:'CONDITIONAL',conditionalBlocks:[
    {condition:expr('EQUALS','BOOLEAN',vref('nLimited'),literal(9)),actions:[nav('PL_INSUFFICIENT','SWAP')]},
    {condition:expr('GREATER_THAN','BOOLEAN',vref('nLimited'),literal(5)),actions:[nav('PL_LIMIT_CHANGED','SWAP')]},
    {actions:[nav('PL_LIMIT_FITS','SWAP')]}
  ]
 }];
 if(key.startsWith('SWAP_'))return [nav(key.slice(5),'SWAP')];
 if(key.startsWith('SUBMIT_')){
  const id=key.slice(7),info=submissionInfo[id];
  if(!info)throw Error('Unexpected task '+id);
  return [sv(info.flag+'Pending',false),sv(info.flag+'Submitted',true),...Object.entries(info.changes).map(([k,n])=>add(k,n)),...Object.entries(info.empty).map(([k,v])=>sv(k,v)),nav('SUB_'+id+'_RECEIPT','SWAP')];
 }
 if(key.startsWith('PLAN_')){
  const id=key.slice(5);
  return [sv('priority',titleFor[id]||'Deadline first'),...(id==='QUIZ'?[sv('confidence','Low (DAA quiz)')]:[]),
    nav(id==='CDN'?'PL_CDN_FORM':id==='QUIZ'?'PL_QUIZ_FORM':'PL_WEEK_FORM','OVERLAY')];
 }
 const specials={
   QUIZ_READY:()=>[sv('quizReady',true),sv('quizNotReady',false),sv('nReady',1),sv('nNotStarted',0),add('nWeekEffort',-2)],
   QUIZ_REOPEN:()=>[sv('quizReady',false),sv('quizNotReady',true),sv('nReady',0),sv('nNotStarted',1),add('nWeekEffort',2)],
   ACCEPT_WEEK:()=>[...planMode('week'),nav('PL_ACCEPTED','SWAP')],
   ACCEPT_ADJUSTED:()=>[...planMode('week',true),nav('PL_ACCEPTED','SWAP')],
   ACCEPT_SHORT:()=>[...planMode('short'),nav('PL_ACCEPTED','SWAP')],
   ACCEPT_TODAY:()=>[...planMode('today'),nav('PL_ACCEPTED','SWAP')],
   ACCEPT_CDN:()=>[...planMode('cdn'),nav('PL_ACCEPTED','SWAP')],
   MOVE_CA:()=>[sv('originalSlot',false),sv('movedSlot',true),nav('CAL_SAVED','SWAP')],
   RETURN_CA:()=>[sv('originalSlot',true),sv('movedSlot',false),nav('CAL_SAVED','SWAP')],
   COMPLETE_CA:()=>[sv('slotDone',true),sv('slotUnfinished',false),nav('CAL_DONE','SWAP')],
   REMINDER_ON:()=>setMany({reminderOn:true,reminderOff:false}),
   REMINDER_OFF:()=>setMany({reminderOn:false,reminderOff:true}),
   REMINDER_MORNING:()=>[sv('reminderTime','8:00 AM PKT')],
   REMINDER_EVENING:()=>[sv('reminderTime','6:00 PM PKT')],
   PRIORITY_DEADLINE:()=>[sv('priority','Deadline first')],
   PRIORITY_QUIZ:()=>[sv('priority','DAA quiz')],
   CONFIDENCE_HIGH:()=>[sv('confidence','High')],
   CONFIDENCE_MEDIUM:()=>[sv('confidence','Medium')],
   CONFIDENCE_LOW:()=>[sv('confidence','Low')]
 };
 if(key in specials)return specials[key]();
 return [nav(key)];
}
const nodes=[];
const metadata=[];
for(const [key,frame] of frames){
 for(const node of frame.findAll(n=>/GO\[|SHOW\[|VAL\[/.test(n.name))){
  const go=node.name.match(/GO\[([^\]]+)\]/)?.[1];
  const show=node.name.match(/SHOW\[([^\]]+)\]/)?.[1];
  const value=node.name.match(/VAL\[([^\]]+)\]/)?.[1];
  nodes.push({frame:key,node,go,show,value});
 }
}
const issues=[];
let bound=0,wired=0;
for(const {node,show,value,frame} of nodes){
 if(show)try{
  if(!variables[show])throw Error('Unknown variable '+show);
  node.visible=Boolean(state[show]);
  node.setBoundVariable('visible',variables[show]);bound++;
 }catch(error){issues.push({frame,node:node.name,binding:show,error:String(error).slice(0,180)});}
 if(value)try{
  if(!variables[value])throw Error('Unknown text variable '+value);
  node.setBoundVariable('characters',variables[value]);bound++;
 }catch(error){issues.push({frame,node:node.name,binding:value,error:String(error).slice(0,180)});}
}
const jobs=nodes.filter(x=>x.go);
for(let start=0;start<jobs.length;start+=64){
 const group=jobs.slice(start,start+64);
 await Promise.all(group.map(async ({node,go,frame})=>{
  try{
   const actions=actionsFor(go);
   await node.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions}]);
   wired++;
  }catch(error){issues.push({frame,node:node.name,action:go,error:String(error).slice(0,180)});}
 }));
}
const expectedFlows=['START','A_HOME','B_HOME','EVAL'];
try{page.flowStartingPoints=expectedFlows.map(key=>({nodeId:frames.get(key).id,name:{START:'Research start',A_HOME:'Version A — Courses',B_HOME:'Version B — Dashboard',EVAL:'Researcher evaluation'}[key]}));}catch(e){issues.push({flowError:String(e)});}
const checks={};
for(const key of ['START','A_HOME','A_ASSESS_CN','B_HOME','B_PENDING','B_CALENDAR','B_DETAIL_SOCKET','PL_WEEK_FORM','PL_PREVIEW','SUB_SOCKET_REVIEW']){
 const frame=frames.get(key);if(!frame)continue;
 const descendants=frame.findAll(()=>true);
 const types={};const fonts=new Set();let imageFills=0;
 for(const n of descendants){
  types[n.type]=(types[n.type]||0)+1;
  if(n.type==='TEXT'&&typeof n.fontName==='object'&&n.fontName.family)fonts.add(n.fontName.family);
  if('fills' in n && Array.isArray(n.fills)&&n.fills.some(f=>f.type==='IMAGE'))imageFills++;
 }
 const hot=nodes.filter(x=>x.frame===key&&x.go);
 checks[key]={id:frame.id,dimensions:[frame.width,frame.height],descendants:descendants.length,types,fonts:[...fonts],imageFills,hotspots:hot.length,withReactions:hot.filter(x=>x.node.reactions.length>0).length};
}
return {frames:frames.size,hotspots:jobs.length,wired,bound,issues:issues.slice(0,40),issueCount:issues.length,startingPoints:page.flowStartingPoints,checks};
