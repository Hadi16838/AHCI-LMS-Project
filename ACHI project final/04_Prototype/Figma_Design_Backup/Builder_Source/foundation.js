const P = {
  canvas:'#F4F6FA', surface:'#FFFFFF', ink:'#172439', muted:'#4D5C73', subtle:'#65748A',
  line:'#DCE3EE', brand:'#334FBC', brandSoft:'#EDF1FF', nav:'#172947', navText:'#E2EAF9',
  success:'#11664A', successBg:'#EAF7EF', warning:'#8B4A09', warningBg:'#FFF3DA',
  danger:'#A1263A', dangerBg:'#FFF0F1', focus:'#4569DF'
};
const primitives = $fig.varCollection({name:'StudyFlow / Primitives',modes:['Value']});
const semantic = $fig.varCollection({name:'StudyFlow / Semantic',modes:['Light']});
const colors = {};
for (const [name,value] of Object.entries(P)) {
  const primitive = primitives.colorVar({name:'color/'+name,values:{Value:value}});
  colors[name] = semantic.colorVar({name:'color/'+name,values:{Light:primitive}});
}
const spaces = {};
for (const px of [4,6,8,10,12,14,16,20,24,28,32,40]) {
  const primitive = primitives.numVar({name:'space/'+px,values:{Value:px}});
  spaces[px] = semantic.numVar({name:'space/'+px,values:{Light:primitive}});
}
const radii = {};
for (const px of [6,8,10,12,16,20]) {
  const primitive = primitives.numVar({name:'radius/'+px,values:{Value:px}});
  radii[px] = semantic.numVar({name:'radius/'+px,values:{Light:primitive}});
}
const demo = $fig.varCollection({name:'StudyFlow / Demo state',modes:['Default']});
const initial = {
  socketPending:true,socketSubmitted:false,planOn:false,planOff:true,
  originalSlot:false,movedSlot:false,slotUnfinished:true,slotDone:false,
  reminderOn:true,reminderOff:false,reminderTime:'8:00 AM PKT',
  socketStatus:'In progress',socketEffort:'2 h',pendingTotal:'6',weekTotal:'4 items',
  pendingAll:'6 results',pendingCN:'2 results',pendingWeek:'4 results',
  pendingAssignments:'2 results',pendingProgress:'3 results',completedCount:'1 result',
  socketSearch:'1 result'
};
for (const [name,val] of Object.entries(initial)) {
  if (typeof val === 'boolean') demo.boolVar({name,values:{Default:val}});
  else demo.stringVar({name,values:{Default:val}});
}
const sections={
  OVER:$fig.section({name:'01 Research overview and user flows',x:0,y:0,width:3100,height:1050,fills:[{type:'SOLID',color:'#EDF1F7'}]}),
  COMP:$fig.section({name:'02 Components and visual styles',x:0,y:1250,width:3100,height:2450,fills:[{type:'SOLID',color:'#EDF1F7'}]}),
  A:$fig.section({name:'03 Version A / Course menu',x:3400,y:0,width:6200,height:6400,fills:[{type:'SOLID',color:'#EEF2F9'}]}),
  B:$fig.section({name:'04 Version B / Task-focused dashboard',x:9900,y:0,width:6200,height:9000,fills:[{type:'SOLID',color:'#EEF2F9'}]}),
  P:$fig.section({name:'05 Planner conversations and alternate states',x:3400,y:6700,width:5400,height:1900,fills:[{type:'SOLID',color:'#F1F4FA'}]}),
  E:$fig.section({name:'06 Evaluation tasks and design notes',x:0,y:3900,width:3100,height:1050,fills:[{type:'SOLID',color:'#EDF1F7'}]})
};
$fig.get(figma.currentPage.id).set({name:'StudyFlow LMS / Desktop Prototype'});
const typography = [
  ['Display',32,'Bold',40],['Page title',26,'Semi Bold',34],['Heading',20,'Semi Bold',26],
  ['Body',14,'Regular',20],['Body strong',14,'Semi Bold',20],['Small',12,'Regular',17],
  ['Label',12,'Semi Bold',17],['Caption',11,'Medium',15]
];
const typeStyles = {};
for (const [name,size,style,line] of typography) typeStyles[name]=$fig.textStyle({name:'StudyFlow / '+name,fontName:{family:'Inter',style},fontSize:size,lineHeight:{unit:'PIXELS',value:line}});
function paint(k){return [{type:'SOLID',color:colors[k]}];}
function txt(name,characters,size=14,style='Regular',color='ink',width=null){
  const opts={name,characters,fontName:{family:'Inter',style},fontSize:size,fills:paint(color),textAutoResize:width===null?'WIDTH_AND_HEIGHT':'HEIGHT'};
  if(width!==null)opts.width=width;
  return $fig.text(opts);
}
function row(name,children,opts={}){
  return $fig.autoLayout({name,layoutMode:'HORIZONTAL',itemSpacing:spaces[8],counterAxisAlignItems:'CENTER',fills:[],...opts},children);
}
function col(name,children,opts={}){
  return $fig.autoLayout({name,layoutMode:'VERTICAL',itemSpacing:spaces[8],fills:[],...opts},children);
}
function pad(px){return {paddingTop:spaces[px],paddingBottom:spaces[px],paddingLeft:spaces[px],paddingRight:spaces[px]};}
function fixedW(width){return {width,layoutSizingHorizontal:'FIXED'};}
function fixed(width,height){return {width,height,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED'};}
const comps={};
function comp(key,label,opts,children,x,y){
  const n=$fig.component({name:label,x,y,...opts},children);sections.COMP.append(n);comps[key]=n;return n;
}
const paths={
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  pending:'<path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
  courses:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  planner:'<path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/> <circle cx="12" cy="12" r="3"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  arrow:'<path d="m9 18 6-6-6-6"/>',
  back:'<path d="m12 19-7-7 7-7M5 12h14"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  reset:'<path d="M3 12a9 9 0 1 1 3 7M3 4v8h8"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>'
};
for (const [i, key] of Object.keys(paths).entries()) {
  const svg='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#4D5C73" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
  const icon=$fig.svgComponent(svg,{name:'Icon / '+key,x:40+(i%7)*92,y:40+Math.floor(i/7)*64,width:20,height:20});
  sections.COMP.append(icon);comps['icon_'+key]=icon;
}
const baseButton={layoutMode:'HORIZONTAL',counterAxisAlignItems:'CENTER',primaryAxisAlignItems:'CENTER',itemSpacing:spaces[6],paddingLeft:spaces[16],paddingRight:spaces[16],paddingTop:spaces[10],paddingBottom:spaces[10],cornerRadius:radii[8]};
for (const [i,kind] of ['Primary','Secondary','Focused'].entries()){
  const isPrimary=kind==='Primary';
  const item=comp('btn'+kind,'Button / '+kind,{
    ...baseButton,fills:paint(isPrimary?'brand':'surface'),strokes:paint(kind==='Focused'?'focus':isPrimary?'brand':'line'),strokeWeight:kind==='Focused'?2:1
  },[txt('Label','Button',13,'Semi Bold',isPrimary?'surface':'ink').textProp('Label')],40+i*230,220);
}
const navEntries=[['dashboard','Dashboard'],['pending','All Pending Work'],['courses','Courses'],['calendar','Calendar & Study Plan']];
for(const [i,[icon,label]] of navEntries.entries()){
  for(const active of [false,true]){
    comp('nav_'+icon+'_'+(active?'on':'off'),'Navigation / '+label+' / '+(active?'Selected':'Default'),{
      layoutMode:'HORIZONTAL',...fixed(196,46),counterAxisAlignItems:'CENTER',itemSpacing:spaces[12],paddingLeft:spaces[12],paddingRight:spaces[8],cornerRadius:radii[8],fills:paint(active?'brandSoft':'surface')
    },[$fig.instance(comps['icon_'+icon]),txt('Navigation label',label,12,'Semi Bold',active?'brand':'muted')],40+i*355,310+(active?58:0));
  }
}
const badgeKinds=[['Neutral','Not started','canvas','muted'],['Progress','In progress','brandSoft','brand'],['Success','Submitted','successBg','success'],['Warning','Preparing','warningBg','warning'],['Danger','Overdue','dangerBg','danger']];
for (const [i,[key,label,bg,fg]] of badgeKinds.entries()) comp('badge'+key,'Status / '+key,{
  layoutMode:'HORIZONTAL',counterAxisAlignItems:'CENTER',paddingLeft:spaces[8],paddingRight:spaces[8],paddingTop:spaces[4],paddingBottom:spaces[4],cornerRadius:radii[6],fills:paint(bg)
},[txt('Status label',label,11,'Semi Bold',fg).textProp('Label')],40+i*200,455);
const meta=(title,sub,w,subColor='muted')=>col('Text cell',[txt('Primary',title,13,'Semi Bold','ink',w).textProp('Primary'),txt('Secondary',sub,11,'Regular',subColor,w).textProp('Secondary')],{...fixedW(w),itemSpacing:spaces[4]});
const rowBody=col('Title and type',[txt('Task title','Academic task',14,'Semi Bold','ink',226).textProp('Task'),txt('Course and type','Course · Type',12,'Regular','muted',226).textProp('Meta')],{...fixedW(226),itemSpacing:spaces[4]});
const dueBody=col('Due',[txt('Exact deadline','24 Nov · 11:59 PM',13,'Semi Bold','ink',146).textProp('Due'),txt('Relative deadline','Tomorrow',11,'Regular','muted',146).textProp('Relative')],{...fixedW(146),itemSpacing:spaces[4]});
const statusBody=col('Status cell',[txt('Status','In progress',12,'Semi Bold','brand',132).textProp('Status')],{...fixedW(132)});
comp('taskRow','Task row',{
  layoutMode:'HORIZONTAL',...fixed(790,68),counterAxisAlignItems:'CENTER',itemSpacing:spaces[14],paddingLeft:spaces[12],paddingRight:spaces[12],fills:paint('surface'),strokes:paint('line'),strokeWeight:1
},[rowBody,dueBody,statusBody,txt('Remaining effort','2 h',12,'Medium','muted',58).textProp('Effort'),
    row('Action',[txt('View details','View details',12,'Semi Bold','brand'),$fig.instance(comps.icon_arrow)],{itemSpacing:spaces[4]})],40,550);
comp('courseCard','Course card',{
  layoutMode:'VERTICAL',...fixed(380,128),...pad(16),itemSpacing:spaces[8],cornerRadius:radii[12],fills:paint('surface'),strokes:paint('line'),strokeWeight:1
},[txt('Course code','CN',12,'Semi Bold','brand').textProp('Code'),txt('Course name','Computer Networks',18,'Semi Bold','ink',342).textProp('Title'),txt('Task summary','2 academic tasks',13,'Regular','muted',342).textProp('Summary')],40,670);
comp('stat','Summary indicator',{
  layoutMode:'VERTICAL',...fixed(252,72),...pad(12),itemSpacing:spaces[4],cornerRadius:radii[10],fills:paint('surface'),strokes:paint('line'),strokeWeight:1
},[txt('Value','6',20,'Semi Bold','ink').textProp('Value'),txt('Label','Pending work',12,'Regular','muted').textProp('Label')],460,670);
comp('filter','Filter / dropdown',{
  layoutMode:'VERTICAL',...fixed(184,56),paddingLeft:spaces[12],paddingRight:spaces[12],paddingTop:spaces[8],paddingBottom:spaces[8],itemSpacing:spaces[4],cornerRadius:radii[8],fills:paint('surface'),strokes:paint('line'),strokeWeight:1
},[txt('Filter label','Course',11,'Semi Bold','muted').textProp('Label'),row('Filter selection',[txt('Selected option','All courses',13,'Medium','ink',128).textProp('Option'),$fig.instance(comps.icon_arrow)],{itemSpacing:spaces[4]})],760,670);
for(const [i,[key,bg,fg]] of [['fixed','warningBg','warning'],['study','brandSoft','brand'],['break','canvas','muted'],['done','successBg','success']].entries()){
  comp('cal_'+key,'Calendar session / '+key,{
    layoutMode:'VERTICAL',...fixed(104,52),paddingLeft:spaces[6],paddingRight:spaces[6],paddingTop:spaces[6],paddingBottom:spaces[6],itemSpacing:spaces[4],cornerRadius:radii[6],fills:paint(bg)
  },[txt('Session time','17:00–18:00',10,'Medium',fg,92).textProp('Time'),txt('Session title','CA review',11,'Semi Bold',fg,92).textProp('Title')],40+i*145,865);
}
comp('chat','Assistant message',{
  layoutMode:'VERTICAL',...fixedW(328),...pad(12),itemSpacing:spaces[6],cornerRadius:radii[12],fills:paint('brandSoft')
},[txt('Message author','Study Planner · simulation',11,'Semi Bold','brand').textProp('Author'),txt('Message','Tell me when you are available, and I’ll help you organise your upcoming work.',14,'Regular','ink',304).textProp('Message')],40,980);
comp('prompt','Assistant prompt',{
  layoutMode:'HORIZONTAL',...fixedW(328),...pad(12),counterAxisAlignItems:'CENTER',cornerRadius:radii[8],fills:paint('surface'),strokes:paint('line'),strokeWeight:1
},[txt('Prompt','Plan my next seven days.',13,'Medium','ink',286).textProp('Label'),$fig.instance(comps.icon_arrow)],400,980);
comp('dialog','Confirmation / message',{
  layoutMode:'VERTICAL',...fixedW(328),...pad(16),itemSpacing:spaces[10],cornerRadius:radii[12],fills:paint('surface'),strokes:paint('line'),strokeWeight:1
},[txt('Dialog title','Confirm submission',18,'Semi Bold','ink',296).textProp('Title'),txt('Dialog message','Review your sample file before confirming.',13,'Regular','muted',296).textProp('Message')],760,980);
const swatches=Object.entries(P).map(([key,hex],i)=>col('Swatch '+key,[
  $fig.rectangle({width:130,height:44,cornerRadius:radii[8],fills:paint(key),strokes:paint('line'),strokeWeight:1}),
  txt('Token',key,12,'Semi Bold'),txt('Hex',hex,11,'Regular','muted')],{...fixedW(150),itemSpacing:spaces[4],x:40+(i%8)*178,y:1220+Math.floor(i/8)*112}));
sections.COMP.append(...swatches);
await $fig.done();
return {page:figma.currentPage.id,sections:Object.fromEntries(Object.entries(sections).map(([k,n])=>[k,n.node.id])),components:Object.fromEntries(Object.entries(comps).map(([k,n])=>[k,n.node.id]))};
