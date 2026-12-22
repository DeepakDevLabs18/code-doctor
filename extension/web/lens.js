'use strict';
(()=>{
 const I=Impact;
 let graph,selected,report,files=[],revision=0;
 const hindi=()=>document.documentElement.lang==='hi';
 const t=(a,b)=>hindi()?b:a;
 function mode(lens){
   for(const e of document.querySelectorAll('.intro,.columns,.history,footer,#level'))e.hidden=lens;
   $('lens').hidden=!lens;
   $('debugTab').setAttribute('aria-pressed',String(!lens));
   $('impactTab').setAttribute('aria-pressed',String(lens));
   if(lens&&!graph)open(I.demo,true);
 }
 $('debugTab').onclick=()=>mode(false);
 $('impactTab').onclick=()=>mode(true);
 function open(input,demo,skips=[]){
   revision++;
   files=input;
   graph=I.index(files);
   graph.skipped.push(...skips);
   graph.demo=demo;
   $('find').value='';
   $('busy').textContent='';
   options();
 }
 function options(){
   const term=$('find').value.trim().toLowerCase();
   const list=graph.nodes.filter(n=>n.kind!=='file'&&(n.name+' '+n.path).toLowerCase().includes(term));
   list.sort((a,b)=>b.incoming.length-a.incoming.length||a.id-b.id);
   const select=$('symbol');select.replaceChildren();
   for(const n of list.slice(0,350))el(select,'option',n.name+' · '+I.at(n)).value=n.id;
   if(graph.demo&&!term)select.value=0;
   select.disabled=!list.length;
   $('matches').textContent=list.length>350?'350 / '+list.length:'';
   choose();
 }
 function choose(){
   selected=graph.nodes[$('symbol').value];
   $('arity').value=selected?.arity??'';
   $('arity').disabled=selected?.arity==null;
   draw();
 }
 function source(node,line){
   const area=$('evidence');area.replaceChildren();
   const file=files.find(f=>f.path===node.path);
   if(!file)return;
   el(area,'small',node.path+' · '+line);
   const pre=el(area,'pre','');
   const rows=file.text.split(/\r?\n/);
   for(let j=Math.max(0,line-3);j<Math.min(rows.length,line+2);j++){
     const row=el(pre,'span','',j===line-1?'active':'');
     el(row,'em',String(j+1));row.append(document.createTextNode(rows[j].slice(0,500)));
   }
   return area;
 }
 function draw(){
   const out=$('map'),plan=$('plan');
   for(const box of [out,plan,$('evidence'),$('summary')])box.replaceChildren();
   const g=graph;
   $('coverage').textContent=(g.demo?t('School demo','स्कूल उदाहरण'):t('Local project','स्थानीय प्रोजेक्ट'))+' · '+g.accepted+t(' files · ',' फ़ाइलें · ')+g.edges.length+t(' links · ',' संबंध · ')+g.ambiguous+t(' ambiguous · ',' अस्पष्ट · ')+g.unmatched+t(' unmatched · ',' बिना मिलान · ')+g.skipped.length+t(' skipped',' छोड़े गए');
   $('export').disabled=!selected;
   if(!selected){el(out,'p',t('No matching declarations. Try a different name or folder.','कोई मेल नहीं मिला। दूसरा नाम या फ़ोल्डर आज़माएँ।'));return}
   const input=$('arity');
   if(!input.validity.valid){el(out,'p',t('Use a whole number from 0 to 99.','0 से 99 तक पूर्ण संख्या लिखें।'));$('export').disabled=true;return}
   report=I.report(g,selected,input.value===''?selected.arity:Number(input.value));
   const r=report;
   const cards=[[r.callers.length,t('Upstream symbols','निर्भर भाग')],[r.files,t('Caller files','निर्भर फ़ाइलें')],[r.tests.length,t('Related tests','संबंधित टेस्ट')],[r.conflicts.length,t('Calls to review','जाँचने योग्य कॉल')]];
   for(const [value,label] of cards){
     const card=el($('summary'),'div','');
     el(card,'strong',String(value));el(card,'span',label);
   }
   const chain=(items,last)=>{
     const links=new Map(items.map(x=>[x.node,x.via]));
     const path=[];
     while(last){path.push(last);last=links.get(last)}
     return path;
   };
   const path=[...chain(r.callers,r.callers.at(-1)?.node),...chain(r.deps,r.deps.at(-1)?.node).reverse().slice(1)];
   if(!r.callers.length)path.unshift(selected);
   if(path.length>1){
     el(out,'small',t('ONE DEPENDENCY PATH · SELECT TO INSPECT','एक निर्भरता पथ · देखने के लिए चुनें'));
     const trail=el(out,'div','','trail');
     for(const [i,node] of path.slice(0,35).entries()){
       if(i)el(trail,'span','→');
       btn(trail,node.name,()=>source(node,node.line).scrollIntoView({block:'nearest'}),node===selected?'main':'');
     }
   }
   el(out,'small',t('CHANGE TARGET','बदलाव का लक्ष्य'));
   el(out,'h2',selected.name);
   btn(out,I.at(selected),()=>source(selected,selected.line).scrollIntoView({block:'nearest'}));
   source(selected,selected.line);
   function group(title,items){
     el(out,'h3',title);
     if(!items.length)el(out,'p',t('No unique links found.','कोई स्पष्ट संबंध नहीं मिला।'));
     for(const x of items.slice(0,100)){
       const b=btn(out,'',()=>source(x.edge.from,x.edge.line).scrollIntoView({block:'nearest'}),'edge');
       el(b,'small',x.hops+' '+t('step(s)','चरण')+' · '+x.edge.kind);
       el(b,'strong',x.edge.from.name+' → '+x.edge.to.name);
       el(b,'span',x.edge.from.path+':'+x.edge.line);
     }
     if(items.length>100)el(out,'p','100 / '+items.length);
   }
   group(t('Who depends on it?','कौन इस पर निर्भर है?'),r.callers);
   group(t('What does it use?','यह क्या इस्तेमाल करता है?'),r.deps);
   el(plan,'h2',t('Review before changing','बदलाव से पहले जाँचें'));
   if(r.conflicts.length){
     el(plan,'p',t('These calls pass a different number of arguments. Check optional parameters before editing.','इन कॉल में आर्ग्युमेंट की गिनती अलग है। वैकल्पिक पैरामीटर जाँचें।'),'hint');
     for(const e of r.conflicts.slice(0,50))btn(plan,e.from.path+':'+e.line+' · '+e.arity+' → '+r.arity,()=>source(e.from,e.line).scrollIntoView({block:'nearest'}),'edge');
   }else el(plan,'p',t('No count mismatch detected. Unresolved calls still need review.','गिनती में अंतर नहीं मिला। बिना मिलान वाली कॉल भी जाँचें।'));
   el(plan,'h3',t('Test checklist','टेस्ट सूची'));
   for(const x of r.tests.slice(0,50))el(plan,'p',x.node.name+' · '+I.at(x.node),'good');
   if(!r.tests.length)el(plan,'p',t('No linked tests found. Add a regression case.','जुड़ा टेस्ट नहीं मिला। नया टेस्ट लिखें।'));
   for(const {node} of [{node:selected},...r.callers].slice(0,100))if(node.route)el(plan,'p',node.route+t(' · Compare fields and empty responses.',' · फ़ील्ड और खाली उत्तर जाँचें।'));
   el(plan,'p',selected.name+t(' · Check ordinary, empty and invalid inputs.',' · सामान्य, खाली और गलत इनपुट जाँचें।'));
   if(g.skipped.length){
     const details=el(plan,'details','');el(details,'summary',t('Skipped items','छोड़े गए भाग'));
     el(details,'pre',g.skipped.slice(0,50).join('\n'));
   }
 }
 $('exampleLens').onclick=()=>open(I.demo,true);
 $('find').oninput=options;
 $('symbol').onchange=choose;
 $('arity').oninput=draw;
 $('folder').onchange=async e=>{
   const seq=++revision,loaded=[],skips=[];
   const picked=Array.from(e.target.files);e.target.value='';
   $('busy').textContent='…';
   let size=0;
   for(const file of picked){
     if(seq!==revision)return;
     const path=file.webkitRelativePath||file.name;
     if(!I.supported.test(path))continue;
     if(I.ignore.test(path)||file.size>300000||size+file.size>6000000||loaded.length>=400){skips.push(path);continue}
     try{loaded.push({path,text:await file.text()});size+=file.size}catch{skips.push(path)}
   }
   if(seq===revision)open(loaded,false,skips);
 };
 $('export').onclick=()=>{
   const md=I.markdown(graph,report);
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'}));
   a.download='impact-review.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
 function labels(){
   for(const e of document.querySelectorAll('[data-lens]'))e.textContent=tr(e.dataset.lens);
   if(graph)draw();
 }
 $('language').addEventListener('click',labels);
 labels();mode(false);
})();
