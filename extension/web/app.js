'use strict';
const $=id=>document.getElementById(id);
const ui={
 log:'Error message · paste the source to locate the line|त्रुटि संदेश · लाइन खोजने के लिए कोड डालें',
 predict:'Predict the next output|अगला आउटपुट बताइए',
 correct:'Correct!|सही जवाब!',
 revisit:'Check the values and try again.|मान जाँचें और फिर कोशिश करें।',
 weak:'Practise my top topic|मेरी सबसे ज़रूरी गलती का अभ्यास',
 inspectFirst:'Paste the relevant code for a specific repair.|सटीक सुधार के लिए संबंधित कोड डालें।',
 studio:'OFFLINE DEBUGGING STUDIO|ऑफ़लाइन डिबगिंग स्टूडियो',
 title:'Find the bug. Keep the lesson.|गलती ढूँढें। उससे सीखें।',
 tag:'Understand your errors. Learn from your mistakes. Become a better developer.|अपनी गलतियाँ समझें। उनसे सीखें। बेहतर डेवलपर बनें।',
 input:'Your code or error|आपका कोड या त्रुटि',check:'Diagnose →|जाँचें →',example:'Load example|उदाहरण',setup:'Setup errors|सेटअप की त्रुटियाँ',
 privacy:'Local checks only. Paste a short snippet or terminal error. Remove secrets first.|जाँच यहीं होती है। छोटा कोड या टर्मिनल त्रुटि डालें। पहले गोपनीय जानकारी हटाएँ।',
 history:'Your practice queue|आपका अभ्यास',clear:'Clear counts|गिनती मिटाएँ',
 counts:'Checks / drills solved. Choose a topic to practise. Counts stay on this device when storage is available.|जाँच / हल किए अभ्यास। अभ्यास के लिए विषय चुनें। स्टोरेज उपलब्ध हो तो गिनती इसी डिवाइस पर रहती है।',
 limits:'Rule-based guidance, not a compiler. Trace supports simple integer assignments, arithmetic, output and single-return Python functions. Loops, branches, strings, full programs and fractional results are outside the simulator.|यह नियमों पर आधारित मदद है, कंपाइलर नहीं। ट्रेस में छोटे पूर्णांक, सरल हिसाब, आउटपुट और एक return वाले Python फ़ंक्शन चलते हैं। लूप, शर्तें, स्ट्रिंग, पूरे प्रोग्राम और दशमलव परिणाम शामिल नहीं हैं।',
 what:'What happened?|क्या हुआ?',why:'Why?|क्यों हुआ?',how:'How to fix it|कैसे ठीक करें?',habit:'Next time|अगली बार',detail:'Technical detail|तकनीकी जानकारी',
 hint:'Give me a hint|संकेत दें',fix:'Reveal repair|सुधार दिखाएँ',line:'Line|लाइन',practice:'Try a similar bug|ऐसा सवाल हल करें',again:'New challenge|नया अभ्यास',
 show:'Step through repair|सुधार का ट्रेस देखें',next:'Next step →|अगला चरण →',back:'← Back|← पीछे',step:'Step|चरण',
 define:'Define function|फ़ंक्शन बनाया',call:'Call function|फ़ंक्शन कॉल',store:'Store value|मान रखा',return:'Return value|मान लौटाया',print:'Output|आउटपुट',
 unsupported:'Simulation stops here. This statement is outside the teaching subset. Use your compiler to verify it.|सिम्युलेशन यहाँ रुकता है। यह निर्देश सिम्युलेटर के दायरे में नहीं है। अपने कंपाइलर में जाँचें।',
 clean:'No familiar pattern found|कोई परिचित त्रुटि नहीं मिली',empty:'Paste a snippet or load an example.|कोड डालें या उदाहरण चुनें।',
 retry:'Edit the snippet, then diagnose again.|कोड बदलें और फिर जाँचें।',
 ok:'Solved independently!|आपने खुद हल किया!',guided:'Completed with the repair shown.|सुधार देखकर अभ्यास पूरा हुआ।',
 goal:'Practice · Fix the highlighted concept without changing the values. Use the expected spelling and spacing.|अभ्यास · दिए हुए मान बदले बिना गलती ठीक करें। सही वर्तनी और स्पेस रखें।',
 different:'This differs from the target. Compare with the example repair. Other valid solutions may exist.|यह अपेक्षित उत्तर से अलग है। उदाहरण से मिलाएँ। दूसरे सही उत्तर भी संभव हैं।',
 unsaved:'Storage unavailable. Counts are temporary.|स्टोरेज उपलब्ध नहीं है। गिनती अस्थायी है।',
 confirm:'Clear local practice counts?|अभ्यास की गिनती मिटाएँ?',replace:'Replace your edited snippet?|आपका बदला हुआ कोड हटाकर उदाहरण दिखाएँ?',
 ready:'Choose Diagnose to check your changes.|बदलाव जाँचने के लिए जाँचें चुनें।',
 guide:'Select a terminal message|टर्मिनल संदेश चुनें',scope:'Local values|स्थानीय मान',result:'Suggested example|सुझाया उदाहरण',
 setupHint:'These checks run in your terminal, not in this page.|ये आदेश आपके टर्मिनल के लिए हैं, यहाँ नहीं चलते।',
};
let hi=0,phase=0,issue=null,stepIndex=-1,run=null,challenge=null,dirty=false,solved='',mode='analysis',stats={},serial=0;
const key='code-doctor-v1';
const tr=s=>s.split('|')[hi];
const txt=k=>tr(ui[k]);
const lang=()=>$('lang').value;
const source=()=>$('code').value;
function el(parent,tag,value,cls=''){
 const node=document.createElement(tag);node.textContent=value;node.className=cls;parent.append(node);return node;
}
function btn(parent,label,fn,cls=''){
 const b=el(parent,'button',label,cls);b.onclick=fn;return b;
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(stats))}catch{$('saved').textContent=txt('unsaved')}
}
try{
 const raw=JSON.parse(localStorage.getItem(key)||'{}');
 for(const [k,v] of Object.entries(raw)){
   const [l,id]=k.split(':');
   if(Object.hasOwn(pools,l)&&Object.hasOwn(lessons,id)&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isSafeInteger(n)&&n>=0))stats[k]=v;
 }
}catch{$('saved').textContent=txt('unsaved')}
function count(id,n){
 const k=lang()+':'+id;stats[k]??=[0,0];stats[k][n]++;save();
}
function queue(){
 const box=$('stats');box.replaceChildren();
 const list=Object.keys(stats).filter(k=>k.startsWith(lang()+':')).sort((a,b)=>(stats[b][0]-stats[b][1])-(stats[a][0]-stats[a][1]));
 for(const k of list){
   const id=k.split(':')[1],label=tr(lessons[id][0])+' · '+stats[k].join(' / ');
   if(pools[lang()].includes(id))btn(box,label,()=>drill(id));
   else el(box,'span',label);
 }
 const weak=list.find(k=>pools[lang()].includes(k.split(':')[1])&&stats[k][0]>stats[k][1]);
 if(weak)btn(box,txt('weak'),()=>drill(weak.split(':')[1]),'main');
 btn(box,txt('again'),()=>drill(pools[lang()][serial%pools[lang()].length]));
}
function lines(parent,code,index,cls){
 const pre=el(parent,'pre','');
 code.split('\n').forEach((s,j)=>{
   const row=el(pre,'span','',j===index?cls:'');
   el(row,'em',String(j+1));row.append(document.createTextNode(s||' '));
 });
}
function load(code,task=null){
 if(dirty&&!confirm(txt('replace')))return;
 $('code').value=code;dirty=false;challenge=task;analyze(false);
}
function drill(id){
 const n=(++serial+Math.floor(Math.random()*15))%17;
 const pair=exercise(lang(),id,n);
 if(pair.broken===source())return loadDrill(id,(n+1)%17);
 loadDrill(id,n);
}
function loadDrill(id,n){
 const pair=exercise(lang(),id,n);
 load(pair.broken,{id,answer:pair.answer,revealed:false});
}
function analyze(track){
 mode='analysis';phase=0;stepIndex=-1;run=null;solved='';
 issue=inspect(source(),lang());
 if(track&&challenge&&source().trimEnd()===challenge.answer.trimEnd()){
   count(challenge.id,1);solved=challenge.revealed?'guided':'ok';challenge=null;
 }else if(track&&issue)count(issue.id,0);
 if(!issue&&source().trim()){run=trace(source(),lang());stepIndex=0}
 render();
}
function visualize(box,code){
 const item=run.steps[stepIndex];
 if(!item){el(box,'p',txt('unsupported'));return}
 el(box,'small',txt('step')+' '+(stepIndex+1)+' / '+run.steps.length);
 lines(box,code,item.line,'active');
 el(box,'p',txt(item.event)+' · '+item.detail,'good');
 if(item.vars)el(box,'p',txt('scope')+' · '+item.vars);
 const upcoming=run.steps[stepIndex+1];
 if(upcoming?.event==='print'){
   el(box,'h3',txt('predict'));
   const value=Number(upcoming.detail);
   const options=el(box,'div','','actions');
   const feedback=el(box,'p','');
   const order=[value,value-1,value+1];
   const offset=Math.abs(value)%3;
   for(let j=0;j<3;j++){
     const guess=order[(j+offset)%3];
     btn(options,String(guess),()=>{
       feedback.textContent=txt(guess===value?'correct':'revisit');
       feedback.className=guess===value?'good':'hint';
     });
   }
 }
 const actions=el(box,'div','','actions');
 if(stepIndex>0)btn(actions,txt('back'),()=>{stepIndex--;render()});
 if(stepIndex<run.steps.length-1)btn(actions,txt('next'),()=>{stepIndex++;render()},'main');
 else if(run.unsupported!==undefined)el(box,'p',txt('unsupported'));
}
function render(){
 document.documentElement.lang=hi?'hi':'en';
 document.querySelectorAll('[data-t]').forEach(n=>n.textContent=txt(n.dataset.t));
 $('language').textContent=hi?'English':'हिन्दी';
 [...$('level').options].forEach((o,i)=>o.textContent=(hi?['शुरुआती','मध्यम','उन्नत']:['Beginner','Builder','Advanced'])[i]);
 $('task').textContent=challenge?txt('goal'):'';
 queue();
 const box=$('coach'),mark=$('mark');box.replaceChildren();mark.replaceChildren();
 if(mode==='setup'){
   el(box,'h2',txt('guide'));
   const row=el(box,'div','','actions');
   for(const [id,value] of [['module',"ModuleNotFoundError: No module named 'requests'"],['path','node: command not found'],['port','Error: listen EADDRINUSE']])
     btn(row,tr(lessons[id][0]),()=>load(value));
   return;
 }
 if(mode==='edit'){el(box,'p',txt('ready'));return}
 if(solved)el(box,'h2',txt(solved),'good');
 if(!issue){
   if(!run){el(box,'p',txt('empty'));return}
   if(!solved)el(box,'h2',txt(challenge?'different':'clean'));
   visualize(box,source());return;
 }
 const {id,i,fix,commands}=issue;
 const row=lessons[id].map(tr);
 const log=issue.log||['module','path','port'].includes(id);
 el(box,'span',log?(issue.log?txt('log'):txt('setup')):txt('line')+' '+(i+1),'badge');
 el(box,'h2',row[0]);
 lines(mark,source(),i,'error');
 el(box,'h3',txt('what'));el(box,'p',row[1]);
 const level=$('level').selectedIndex;
 if(level>0||phase>0){el(box,'h3',txt('why'));el(box,'p',row[2])}
 if(level===2){el(box,'h3',txt('detail'));el(box,'p',row[6])}
 if(phase>0)el(box,'p',row[3],'hint');
 if(phase<2)btn(box,txt(phase?'fix':'hint'),()=>{phase++;if(phase===2&&challenge)challenge.revealed=true;render()},'main');
 else{
   el(box,'h3',txt('how'));el(box,'p',row[4]);
   if(issue.log)el(box,'p',txt('inspectFirst'));
   if(fix){el(box,'small',txt('result'));el(box,'pre',fix)}
   if(commands){el(box,'p',txt('setupHint'));el(box,'pre',commands)}
   el(box,'h3',txt('habit'));el(box,'p',row[5]);
   if(fix&&stepIndex<0)btn(box,txt('show'),()=>{run=trace(fix,lang());stepIndex=0;render()});
   if(stepIndex>=0)visualize(box,fix);
 }
 if(pools[lang()].includes(id)&&!challenge)btn(box,txt('practice'),()=>drill(id));
 el(box,'p',txt('retry'),'muted');
}
$('check').onclick=()=>analyze(true);
$('code').oninput=()=>{dirty=true;mode='edit';render()};
$('language').onclick=()=>{hi=1-hi;render()};
$('level').onchange=render;
$('lang').onchange=()=>{challenge=null;mode='edit';render()};
$('example').onclick=()=>load(lang()==='python'?sample:exercise(lang(),lang()==='javascript'?'name':'semi',3).broken);
$('setup').onclick=()=>{mode='setup';render()};
$('clear').onclick=()=>{if(confirm(txt('confirm'))){stats={};save();queue()}};
const initial=document.getElementById('initial');
if(initial){
 const data=JSON.parse(initial.textContent);
 if(Object.hasOwn(pools,data.lang))$('lang').value=data.lang;
 load(data.text||sample);
}else load(sample);
