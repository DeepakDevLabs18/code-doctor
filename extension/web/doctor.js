'use strict';
// Each row pairs English and Hindi. Fields: name, symptom, cause, hint, repair, habit, detail.
const lessons = {
  indent: [
    'Missing indentation|इंडेंटेशन गायब है',
    'Python cannot tell which lines belong inside this block.|Python को पता नहीं चल रहा कि कौन सी लाइन इस ब्लॉक के अंदर है।',
    'The first statement after the colon starts too far left.|कोलन के बाद पहला निर्देश बहुत बाईं ओर है।',
    'Compare the first letters on these two lines. Should they line up?|दोनों लाइनों के पहले अक्षर देखिए। क्या वे एक ही जगह से शुरू होने चाहिए?',
    'Move the body four spaces to the right of the header.|अंदर वाली लाइन को पहली लाइन से चार स्पेस आगे लिखें।',
    'Turn on auto-indent and show whitespace in the editor.|एडिटर में ऑटो इंडेंट और खाली जगह दिखाने का विकल्प चालू करें।',
    'Python expects an INDENT token before a multiline suite. Four spaces is a convention, not a syntax requirement.|कई लाइनों वाले ब्लॉक में Python को INDENT टोकन चाहिए। चार स्पेस एक प्रचलित शैली है, अनिवार्य संख्या नहीं।'
  ],
  joined: [
    'Two statements joined|दो निर्देश जुड़ गए',
    'The print call became part of the return expression.|प्रिंट का निर्देश रिटर्न के हिसाब में जुड़ गया है।',
    'Python reads aprint as one name. Defining the function alone prints nothing.|Python aprint को एक नाम समझता है। सिर्फ़ फ़ंक्शन बनाने पर कुछ प्रिंट नहीं होता।',
    'Find where the multiplication should end and the call should begin.|सोचिए गुणा कहाँ खत्म होना चाहिए और कॉल कहाँ से शुरू होनी चाहिए।',
    'Put return inside the function. Put print on its own line outside it.|return को फ़ंक्शन के अंदर और print को अलग लाइन में बाहर लिखें।',
    'Check line breaks when copying code from chat.|चैट से कोड कॉपी करते समय लाइन ब्रेक जाँचें।',
    'A one-line function body is valid. The accidental identifier would usually raise NameError if the function were called.|एक लाइन में फ़ंक्शन मान्य है। इसे कॉल करने पर अनजाने में बने नाम के कारण आम तौर पर NameError आएगा।'
  ],
  colon: [
    'Missing colon|कोलन गायब है','Python cannot see where the header ends.|Python को पहली लाइन का अंत नहीं मिला।',
    'A block header needs a colon before its body.|ब्लॉक की शुरुआत वाली लाइन के अंत में कोलन चाहिए।',
    'Look immediately after the condition or parameter list.|शर्त या पैरामीटर के ठीक बाद देखिए।',
    'Add : at the end of the header.|पहली लाइन के अंत में : लगाएँ।',
    'Write the header and colon together before the body.|ब्लॉक लिखने से पहले कोलन लगाएँ।',
    'The colon separates a compound statement header from its suite.|कोलन हेडर को उसके ब्लॉक से अलग करता है।'
  ],
  paren: [
    'Unclosed call|कॉल अधूरी है','A call is still open.|फ़ंक्शन कॉल बंद नहीं हुई।','There are more opening than closing parentheses here.|यहाँ खुलने वाले कोष्ठक ज़्यादा हैं।',
    'Count pairs from the inside out.|अंदर से बाहर की तरफ़ कोष्ठक के जोड़े गिनें।',
    'Close the call with ) before a final semicolon.|अंतिम सेमीकोलन से पहले ) लगाकर कॉल बंद करें।',
    'Enable bracket matching.|ब्रैकेट मिलाने का विकल्प चालू करें।',
    'A later line can close a multiline call. This check handles simple single-line calls only.|कॉल अगली लाइन पर भी बंद हो सकती है। यह जाँच सिर्फ़ एक लाइन की कॉल के लिए है।'
  ],
  zero: [
    'Zero divisor|शून्य से भाग','This calculation divides by zero.|इस हिसाब में शून्य से भाग दिया है।',
    'No finite quotient is defined for a zero denominator.|हर शून्य होने पर कोई निश्चित सीमित भागफल नहीं होता।',
    'Inspect the value on the right of /.|/ के दाईं ओर का मान देखिए।',
    'Choose a meaningful nonzero divisor or handle the zero case separately.|सही गैर-शून्य भाजक चुनें या शून्य को अलग संभालें।',
    'Test with zero and with a normal input.|शून्य और सामान्य इनपुट दोनों से जाँचें।',
    'Python raises ZeroDivisionError. JavaScript Number can yield Infinity or NaN. Integer and floating-point rules differ by language.|Python में ZeroDivisionError आता है। JavaScript में Infinity या NaN मिल सकता है। भाषा और डेटा प्रकार से नियम बदलते हैं।'
  ],
  semi: [
    'Missing semicolon|सेमीकोलन गायब है','This statement appears unfinished.|यह निर्देश अधूरा लगता है।',
    'This declaration or output statement needs a terminator.|इस निर्देश के अंत में चिह्न चाहिए।',
    'Compare the end of this line with another complete statement.|इस लाइन का अंत किसी पूरे निर्देश से मिलाएँ।',
    'End this statement with a semicolon.|इस लाइन के अंत में सेमीकोलन लगाएँ।',
    'Check the line before a compiler error too.|कंपाइलर की बताई लाइन से पिछली लाइन भी देखिए।',
    'A newline alone does not terminate these Java or C# statements.|Java या C# के इन निर्देशों के लिए सिर्फ़ नई लाइन काफ़ी नहीं है।'
  ],
  assign: [
    'Assignment in a condition|शर्त में असाइनमेंट','The condition writes a value instead of checking it.|शर्त मान की तुलना करने की जगह मान बदल रही है।',
    'A single equals sign usually assigns a value.|एक बराबर चिह्न आम तौर पर मान देता है।',
    'Should this line change the variable?|क्या इस लाइन को वेरिएबल बदलना चाहिए?',
    'Use == for equality, or === for strict JavaScript equality.|तुलना के लिए == या JavaScript में सख्त तुलना के लिए === लगाएँ।',
    'Test both true and false cases.|शर्त सही और गलत दोनों होने पर जाँचें।',
    'Assignment can be legal in a JavaScript condition. Confirm intent before changing it.|JavaScript की शर्त में असाइनमेंट मान्य हो सकता है। पहले इरादा जाँचें।'
  ],
  output: [
    'Wrong output call|गलत प्रिंट कॉल','This looks like a print command from another language.|यह दूसरी भाषा का प्रिंट निर्देश लगता है।',
    'The selected language has a different standard output API.|चुनी हुई भाषा में आउटपुट का तरीका अलग है।',
    'Check the language selector and the receiver before the parentheses.|चुनी हुई भाषा और कोष्ठक से पहले का नाम जाँचें।',
    'Use the standard print call shown below.|नीचे दिखाया मानक प्रिंट निर्देश इस्तेमाल करें।',
    'Keep a working hello-world example for each language.|हर भाषा का एक चलता हुआ छोटा उदाहरण रखें।',
    'This assumes no custom print function or alias has been declared.|यह मानकर चल रहे हैं कि आपने अपना प्रिंट फ़ंक्शन या उपनाम नहीं बनाया है।'
  ],
  name: [
    'Unknown name|अनजान नाम','This name has no matching value in the trace.|इस नाम का मान नहीं मिला।',
    'A name was read before assignment or spelled differently.|नाम को मान देने से पहले पढ़ा गया या वर्तनी अलग है।',
    'Check capital letters against the earlier definition.|पहले वाले नाम से बड़े और छोटे अक्षर मिलाएँ।',
    'Use the same spelling or define the value before reading it.|एक ही वर्तनी रखें या पहले मान दें।',
    'Use editor suggestions instead of retyping names.|नाम दोबारा टाइप करने की जगह एडिटर के सुझाव लें।',
    'The simulator only knows local numeric bindings in the supplied snippet. Imported and global names may exist elsewhere.|सिम्युलेटर सिर्फ़ दिए कोड के स्थानीय संख्यात्मक नाम जानता है। दूसरे नाम बाहर मौजूद हो सकते हैं।'
  ],
  module: [
    'Python package missing|Python पैकेज नहीं मिला','Python could not import a module.|Python मॉड्यूल इम्पोर्ट नहीं कर पाया।',
    'The active interpreter may differ from the one used for installation.|इंस्टॉल करते समय इस्तेमाल किया Python अलग हो सकता है।',
    'Compare the interpreter path in the editor and terminal.|एडिटर और टर्मिनल में Python का पथ मिलाएँ।',
    'Check the interpreter and pip paths below. Choose the project environment and install only a verified dependency from its requirements.|नीचे दिए आदेशों से Python और pip के पथ जाँचें। प्रोजेक्ट का परिवेश चुनें और उसकी सूची से सत्यापित पैकेज ही लगाएँ।',
    'Use one virtual environment per project.|हर प्रोजेक्ट का अलग वर्चुअल परिवेश रखें।',
    'Import names and package distribution names can differ. Also check spelling and local files.|इम्पोर्ट नाम और पैकेज का नाम अलग हो सकते हैं। वर्तनी और स्थानीय फ़ाइलें भी जाँचें।'
  ],
  path: [
    'Command unavailable|कमांड नहीं मिली','Your terminal cannot find the program.|टर्मिनल को प्रोग्राम नहीं मिला।',
    'The tool may be missing or its directory may be outside PATH.|टूल इंस्टॉल नहीं है या उसका फ़ोल्डर PATH में नहीं है।',
    'Try a version check in a new terminal.|नए टर्मिनल में वर्ज़न जाँचें।',
    'Check installation and PATH. On Windows try the py launcher for Python. Restart the editor after setup.|इंस्टॉलेशन और PATH जाँचें। Windows पर Python के लिए py आज़माएँ। फिर एडिटर दोबारा खोलें।',
    'Verify the version before starting a project.|प्रोजेक्ट से पहले वर्ज़न जाँचें।',
    'Shells inherit environment variables at launch. javac requires a JDK.|शेल शुरू होते समय परिवेश लेता है। javac के लिए JDK चाहिए।'
  ],
  port: [
    'Port already in use|पोर्ट पहले से व्यस्त है','The server could not claim this address.|सर्वर को यह पता नहीं मिला।',
    'Another process may be listening on the same port.|उसी पोर्ट पर दूसरा प्रोग्राम चल सकता है।',
    'Look for a second running copy of your app.|देखिए ऐप दूसरी जगह भी चल रहा है क्या।',
    'Stop your own duplicate server or choose a free port in project settings. Update the client URL too.|अपना अतिरिक्त सर्वर बंद करें या सेटिंग में खाली पोर्ट चुनें। क्लाइंट का URL भी बदलें।',
    'Document development ports.|डेवलपमेंट पोर्ट लिखकर रखें।',
    'Check both the interface and port in the bind error. Do not terminate unknown processes.|त्रुटि में पता और पोर्ट दोनों देखें। अनजान प्रोग्राम बंद न करें।'
  ]
};
const calls={python:'print',javascript:'console.log',java:'System.out.println',csharp:'Console.WriteLine'};
const output=(lang,x)=>calls[lang]+'('+x+')'+(lang==='python'?'':';');
const decl=(lang,x)=>({python:'',javascript:'let ',java:'int ',csharp:'int '})[lang]+x+(lang==='python'?'':';');
const sample='def square(a):\nreturn a * a\nprint(square(5))';

function inspect(source,lang){
  const lines=source.replace(/\r/g,'').split('\n');
  const hit=(id,i,fix=null,commands='')=>({id,i,fix,commands});
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(/IndentationError: expected an indented block/i.test(line))return {...hit('indent',i),log:true};
    if(/SyntaxError: expected ':'/.test(line))return {...hit('colon',i),log:true};
    if(/ZeroDivisionError:/.test(line))return {...hit('zero',i),log:true};
    if(/NameError: name .* is not defined|ReferenceError: \w+ is not defined/.test(line))return {...hit('name',i),log:true};
    if(/error CS1002|error: ';' expected/.test(line))return {...hit('semi',i),log:true};
    if(/^\s*(?:#|\/\/|(?:print|console\.log|System\.out\.println|Console\.WriteLine)\()/.test(line))continue;
    if(/ModuleNotFoundError|No module named/i.test(line))return hit('module',i,null,'python -c "import sys; print(sys.executable)"\npython -m pip --version');
    if(/EADDRINUSE|address already in use/i.test(line))return hit('port',i);
    if(/not recognized|command not found|not found in PATH|python was not found/i.test(line)){
      const tool=line.match(/\b(python3|python|py|pip|node|npm|javac|java|dotnet|git)\b/i);
      return hit('path',i,null,(tool?tool[1]:{python:'python',javascript:'node',java:'javac',csharp:'dotnet'}[lang])+' --version');
    }
  }
  for(let i=0;i<lines.length;i++){
    const raw=lines[i], s=raw.trim();
    if(!s||/^(#|\/\/)/.test(s)) continue;
    const replace=(id,value)=>hit(id,i,lines.map((l,j)=>i===j?value:l).join('\n'));
    if(lang==='python'){
      const m=raw.match(/^def (\w+)\((\w+)\):\s*return\s+\2\s*\*\s*\2(print\(\1\(\d+\)\))$/);
      if(m)return replace('joined','def '+m[1]+'('+m[2]+'):\n    return '+m[2]+' * '+m[2]+'\n'+m[3]);
      if(/^(def \w+\([^()]*\)|(?:if|while|for) [^:#]+)$/.test(s)) {
        if(!/^if\s+\w+\s*=\s*\d+$/.test(s))return replace('colon',raw.trimEnd()+':');
      }
      if(/^(def |if |for |while |else:|elif ).*:\s*(#.*)?$/.test(s)){
        let j=i+1;
        while(j<lines.length&&/^\s*(#.*)?$/.test(lines[j]))j++;
        const pad=raw.match(/^\s*/)[0];
        if(j===lines.length)return hit('indent',i);
        if(lines[j].search(/\S/)<=pad.length){
          const copy=lines.slice();copy[j]=pad+'    '+copy[j].trimStart();
          return hit('indent',j,copy.join('\n'));
        }
      }
    }
    if(/^if\s*\(?\s*\w+\s*=\s*\d+\s*\)?\s*[:{]?$/.test(s))
      return replace('assign',raw.replace('=',lang==='javascript'?'===':'=='));
    if(!/['"\x60]/.test(s)&&/^(?:print|console\.log|System\.out\.println|Console\.WriteLine)\(/.test(s)){
      const n=s.split('(').length-s.split(')').length;
      if(n>0&&lines.slice(i+1).every(x=>!x.trim()))
        return replace('paren',raw.trimEnd().replace(/;?$/,end=>')'.repeat(n)+end));
      const call=s.slice(0,s.indexOf('('));
      if(call!==calls[lang])return replace('output',raw.slice(0,raw.indexOf(call))+output(lang,s.slice(s.indexOf('(')+1,s.lastIndexOf(')'))));
    }
    if(['java','csharp'].includes(lang)&&/^(?:(?:int|double) \w+ *= *-?\d+|(?:System\.out\.println|Console\.WriteLine)\(.*\))$/.test(s))
      return replace('semi',raw.trimEnd()+';');
    if(/^(?:print|console\.log|System\.out\.println|Console\.WriteLine)\(\s*\w+\s*\/\s*0\s*\);?$/.test(s))
      return hit('zero',i);
  }
  return trace(source,lang).issue||null;
}

// Deliberately small grammar. No eval, subprocesses, dynamic imports or shell.
function trace(source,lang){
  const constants=new Set(),env=new Map(), functions=new Map(), steps=[], lines=source.split(/\r?\n/);
  let i=0, scope=env, issue=null;
  const step=(line,event,detail)=>steps.push({line,event,detail,vars:[...scope].map(([k,v])=>k+' = '+v).join(', ')});
  const stop=()=>{throw Error('unsupported')};
  function atom(x){
    if(/^-?\d+$/.test(x)){
      if(!Number.isSafeInteger(Number(x)))stop();
      return Number(x);
    }
    if(!scope.has(x)){
      const alt=[...scope.keys()].filter(k=>k.toLowerCase()===x.toLowerCase());
      const copy=lines.slice();
      if(alt.length===1)copy[i]=copy[i].replace(new RegExp('\\b'+x+'\\b','g'),alt[0]);
      issue={id:'name',i,fix:alt.length===1?copy.join('\n'):null};
      stop();
    }
    return scope.get(x);
  }
  function calc(expr){
    const a=expr.trim().match(/^([a-zA-Z_]\w*|-?\d+)(?:\s*([-+*/])\s*([a-zA-Z_]\w*|-?\d+))?$/);
    if(!a)stop();
    const left=atom(a[1]);
    if(!a[2])return left;
    const right=atom(a[3]);
    if(a[2]==='/'&&right===0){issue={id:'zero',i};stop()}
    const value={'+':left+right,'-':left-right,'*':left*right,'/':left/right}[a[2]];
    if(!Number.isSafeInteger(value)||Math.abs(value)>2147483647)stop();
    return value;
  }
  try{
    for(;i<lines.length;i++){
      const s=lines[i].trim().replace(/;$/,'');
      if(!s||s.startsWith(lang==='python'?'#':'//'))continue;
      if(lang==='python'&&/^\s/.test(lines[i]))stop();
      if(['java','csharp'].includes(lang)&&!lines[i].trim().endsWith(';'))stop();
      let m=s.match(/^def (\w+)\((\w+)\):$/);
      if(m&&lang==='python'){
        const body=lines[i+1]?.match(/^\s+return (.+)$/);
        if(!body)stop();
        functions.set(m[1],{param:m[2],body:body[1],line:i+1});
        step(i,'define',m[1]);i++;continue;
      }
      m=s.match(/^(?:(let|const|var|int) )?([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if(m){
        if(m[1]&&!({python:[],javascript:['let','var','const'],java:['int'],csharp:['int']}[lang]).includes(m[1]))stop();
        if(['java','csharp'].includes(lang)&&!m[1]&&!env.has(m[2]))stop();
        if(constants.has(m[2])||(m[1]&&env.has(m[2])))stop();
        if(m[1]==='const')constants.add(m[2]);
        const v=calc(m[3]);env.set(m[2],v);step(i,'store',m[2]+' = '+v);continue;
      }
      if(s.startsWith(calls[lang]+'(')&&s.endsWith(')')){
        const expr=s.slice(calls[lang].length+1,-1);
        const call=expr.match(/^(\w+)\((\w+|-?\d+)\)$/);
        let value;
        if(call&&functions.has(call[1])){
          const f=functions.get(call[1]),v=atom(call[2]),from=i;
          scope=new Map([[f.param,v]]);
          step(i,'call',expr);
          i=f.line;value=calc(f.body);step(i,'return',f.body+' → '+value);
          scope=env;i=from;
        }else value=calc(expr);
        step(i,'print',String(value));continue;
      }
      stop();
    }
    return {steps};
  }catch{return {steps,issue,unsupported:i}}
}

const pools={
  python:['indent','colon','joined','name','paren','assign'],
  javascript:['name','output','paren','assign'],
  java:['semi','name','output','paren'],
  csharp:['semi','name','output','paren']
};
function exercise(lang,id,n){
  const k=2+n%17,x=['count','score','total'][n%3],p=v=>output(lang,v);
  const square='def square(a):\n    return a * a\nprint(square('+k+'))';
  const start=decl(lang,x+' = '+k)+'\n';
  const choices={
    indent:[square.replace('    ',''),square],
    colon:[square.replace(':',''),square],
    joined:[square.replace(':\n    ',':').replace('\nprint','print'),square],
    name:[start+p(x.toUpperCase()),start+p(x)],
    output:[start+output(lang==='python'?'javascript':'python',x),start+p(x)],
    paren:[start+p(x).replace(')',''),start+p(x)],
    semi:[start.replace(';','')+p(x),start+p(x)],

  };
  const condition=lang==='python'?'if '+x+' = '+k+':\n    '+p(x):'if ('+x+' = '+k+') {\n  '+p(x)+'\n}';
  choices.assign=[start+condition,start+condition.replace('=',lang==='javascript'?'===':'==')];
  const pair=choices[id];
  return {broken:pair[0],answer:pair[1]};
}
if(typeof module!=='undefined')module.exports={lessons,inspect,trace,pools,exercise,sample};
