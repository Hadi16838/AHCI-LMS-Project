const page=figma.currentPage,frames=new Map();
for(const section of page.children.filter(n=>n.type==='SECTION'))for(const n of section.children)if(n.type==='FRAME'&&n.name.includes(' | '))frames.set(n.name.split(' | ')[0],n);
const codeURL=CONFIG.codeURL;
const cref=(key,navigation='NAVIGATE')=>{
 const n=frames.get(key);if(!n)throw Error('Missing destination '+key);
 return {type:'NODE',navigation,destinationId:n.id,transition:null};
};
const close={type:'CLOSE'},back={type:'BACK'};
const snap=CONFIG.snapshots;
function remap(source,target){
 if(snap[source]){
   if(source.startsWith('S_')){
     const p=source.split('_').slice(0,2).join('_')+'_';
     if(frames.has(p+target))return p+target;
   }
   if(source.startsWith('Q_')&&frames.has('Q_'+target))return 'Q_'+target;
   if(source==='N_PLAN_HOME'&&target==='B_CALENDAR')return 'N_CAL_WEEK';
   if(source.startsWith('N_CAL_')&&target==='B_HOME')return 'N_PLAN_HOME';
 }
 return target;
}
function direct(source,target,navigation='NAVIGATE'){
 const resolved=remap(source,target);
 return resolved===source?null:cref(resolved,navigation);
}
function resolve(source,key,node){
 if(key==='CODE')return {type:'URL',url:codeURL,openInNewTab:true};
 if(key.startsWith('RESET_')){
   const target={RESET_A:'A_HOME',RESET_B:'B_HOME',RESET_START:'START'}[key];
   return cref(target===source?'START':target);
 }
 if(key==='BACK'){
   if(source.startsWith('S_')&&source.includes('_A_DETAIL_')){
     const pre=source.split('_').slice(0,2).join('_')+'_A_ASSESS_';
     const dest=[...frames.keys()].find(k=>k.startsWith(pre));
     if(dest)return cref(dest);
   }
   if(source.startsWith('S_')&&source.includes('_B_DETAIL_'))return cref(source.split('_').slice(0,2).join('_')+'_B_PENDING');
   if(source==='Q_B_DETAIL_QUIZ')return cref('Q_B_PENDING');
   if(source==='Q_A_DETAIL_QUIZ')return cref('Q_A_ASSESS_DAA');
   return back;
 }
 if(key==='CLOSE'){
   const s=source.match(/^(ASUB|SUB)_([A-Z]+)_RECEIPT$/);
   if(s)return cref('S_'+s[2]+'_'+(s[1]==='ASUB'?'A':'B')+'_DETAIL_'+s[2]);
   return close;
 }
 if(key==='OPEN_PL_WELCOME'&&(source.startsWith('N_CAL_')||source==='N_PLAN_HOME'))return cref('N_PL_WELCOME','OVERLAY');
 if(key.startsWith('OPEN_SUB_')&&(source.startsWith('A_')||source.includes('_A_')))return cref('ASUB_'+key.slice(9),'OVERLAY');
 if(key.startsWith('OPEN_'))return cref(key.slice(5),'OVERLAY');
 if(key.startsWith('PLAN_')){
   const id=key.slice(5);return cref(id==='CDN'?'PL_CDN_FORM':id==='QUIZ'?'PL_QUIZ_FORM':'PL_WEEK_FORM','OVERLAY');
 }
 if(key==='SWAP_PL_RESCHEDULE'&&source==='N_PL_WELCOME')return cref('CAL_EDIT','SWAP');
 if(key==='SWAP_PL_PREVIEW'&&source==='PL_PREVIEW')return cref('PL_ADJUSTED','SWAP');
 if(key.startsWith('SWAP_SUB_')&&source.startsWith('ASUB_'))return direct(source,'ASUB_'+key.slice(9),'SWAP');
 if(key.startsWith('SWAP_'))return direct(source,key.slice(5),'SWAP');
 if(key.startsWith('SUBMIT_'))return cref((source.startsWith('ASUB_')?'ASUB_':'SUB_')+key.slice(7)+'_RECEIPT','SWAP');
 if(key==='QUIZ_READY')return cref(source.startsWith('A_')?'Q_A_DETAIL_QUIZ':'Q_B_DETAIL_QUIZ');
 if(key==='QUIZ_REOPEN')return cref(source.includes('_A_')||source.startsWith('A_')?'A_DETAIL_QUIZ':'B_DETAIL_QUIZ');
 const special={ACCEPT_WEEK:'N_CAL_WEEK',ACCEPT_ADJUSTED:'N_CAL_ADJUSTED',ACCEPT_TODAY:'N_CAL_TODAY',ACCEPT_SHORT:'N_CAL_SHORT',ACCEPT_CDN:'N_CAL_CDN',
 MOVE_CA:'N_CAL_ADJUSTED',RETURN_CA:'N_CAL_WEEK',COMPLETE_CA:source==='CAL_MOVED'?'N_CAL_DONE_MOVED':'N_CAL_DONE',
 REMINDER_ON:'B_HOME',REMINDER_OFF:'N_REMINDER_PAUSED',REMINDER_MORNING:'B_HOME',REMINDER_EVENING:'N_REMINDER_EVENING'};
 if(special[key])return cref(special[key]);
 if(/^(PRIORITY_|CONFIDENCE_)/.test(key)){
   const existing=node.reactions?.[0]?.actions?.[0];if(existing?.type==='SET_VARIABLE')return existing;
   if(key==='PRIORITY_QUIZ')return direct(source,'PL_QUIZ_FORM','SWAP');
   if(key==='PRIORITY_DEADLINE')return direct(source,'PL_WEEK_FORM','SWAP');
   return null;
 }
 return direct(source,key);
}
const issues=[];let wired=0,active=0,unchanged=0,invalidNumericTags=0;
const jobs=[];
for(const [source,frame] of frames)for(const node of frame.findAll(n=>/GO\[|VAL\[n/.test(n.name))){
 const key=node.name.match(/GO\[([^\]]+)\]/)?.[1];
 if(node.name.match(/VAL\[n[^\]]+\]/)&&node.type==='TEXT'){
   node.name=node.name.replace(/VAL\[n[^\]]+\]\s*·\s*/,'');invalidNumericTags++;
 }
 if(key)jobs.push({source,node,key});
}
for(let start=0;start<jobs.length;start+=64)await Promise.all(jobs.slice(start,start+64).map(async ({source,node,key})=>{
 try{
  let action=resolve(source,key,node);
  if(action?.type==='NODE'&&action.destinationId===frames.get(source).id)action=null;
  if(!action){
    if(node.reactions.length)await node.setReactionsAsync([]);
    node.name=node.name.replace(/GO\[[^\]]+\]\s*·\s*/,'Current / ');
    active++;return;
  }
  const existing=node.reactions?.[0]?.actions;
  if(existing?.length===1&&existing[0].type===action.type&&existing[0].destinationId===action.destinationId&&existing[0].navigation===action.navigation&&existing[0].url===action.url&&action.type!=='SET_VARIABLE'){unchanged++;return;}
  await node.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[action]}]);wired++;
 }catch(error){issues.push({source,name:node.name,key,error:String(error).slice(0,150)});}
}));
const code=await figma.getNodeByIdAsync('7:3377');let codeInfo=null;
try{
 if(code){code.name='StudyFlow LMS / Runnable working model';code.x=40;code.y=5350;if('resize' in code)code.resize(1440,900);
 codeInfo={name:code.name,type:code.type,width:code.width,height:code.height,x:code.x,y:code.y};}
}catch(e){codeInfo={error:String(e),id:'7:3377'};}
const results={};
for(const key of ['START','A_HOME','B_HOME','B_PENDING','PL_WEEK_FORM','PL_PREVIEW','N_CAL_WEEK','N_CAL_ADJUSTED','S_SOCKET_B_HOME','S_SOCKET_B_COMPLETED']){
 const f=frames.get(key),hot=f.findAll(n=>n.name.includes('GO['));
 const vis=f.findAll(n=>n.type==='TEXT'&&n.visible).filter(n=>n.name==='Status'||n.name.includes('Summary value')||n.name==='Result number').map(n=>({name:n.name,text:n.characters}));
 results[key]={id:f.id,hotspots:hot.length,connected:hot.filter(n=>n.reactions.length===1).length,text:vis.slice(0,12)};
}
return {frames:frames.size,hotspots:jobs.length,wired,unchanged,activeControls:active,invalidNumericTags,issueCount:issues.length,issues:issues.slice(0,25),codeInfo,checks:results};
