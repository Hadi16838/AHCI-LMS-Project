const page=figma.currentPage,sec=await figma.getNodeByIdAsync(CONFIG.sections.P);
const panels=sec.children.filter(n=>n.type==='FRAME'&&/^(PL_|CAL_|N_PL_WELCOME|REMINDER \|)/.test(n.name));
const yStart=Math.ceil(sec.height/990)*990+100;
const jobs=[];
for(const [i,p] of panels.entries()){
 const name=p.name;
 const wrapper=$fig.frame({name,x:40+(i%4)*1532,y:yStart+Math.floor(i/4)*990,width:1440,height:900,fills:[],clipsContent:true});
 const inner=$fig.get(p.id);inner.set({name:'Sidebar / '+name.split(' | ')[1]});
 wrapper.append(inner);$fig.get(sec.id).append(wrapper);jobs.push({key:name.split(' | ')[0],p,wrapper});
}
await $fig.done();
for(const {p} of jobs){p.x=1064;p.y=76;p.overflowDirection='VERTICAL';}
sec.resizeWithoutConstraints(6200,yStart+Math.ceil(jobs.length/4)*990+200);
return {wrappers:Object.fromEntries(jobs.map(j=>[j.key,{frame:j.wrapper.node.id,panel:j.p.id,position:[j.p.x,j.p.y],size:[j.wrapper.node.width,j.wrapper.node.height]}])),count:jobs.length};
