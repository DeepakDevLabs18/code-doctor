'use strict';
// A small, conservative source index. Preserve offsets when masking comments and literals.
const Impact = (()=>{
  const supported=/\.(cs|js|jsx|ts|tsx|sql)$/i;
  const ignore=/(^|\/)(node_modules|\.git|bin|obj|dist|build|coverage|vendor|\.next|target|packages)\/|\.min\.|\.d\.ts$/i;
  const isTest=p=>/(^|[./_-])(tests?|specs?)[./_-]|(?:Test|Tests|Spec)\.[^.]+$/.test(p);
  const demo=[
    ['Data/Campus.cs','public int ReadAttendance(string shift) {\n  return db.Execute("EXEC dbo.AttendanceSummary");\n}'],
    ['Services/Report.cs','public int BuildReport(string shift) {\n  return repo.ReadAttendance(shift);\n}'],
    ['Api/Dashboard.cs','[HttpGet("/api/attendance")]\npublic int Summary(string shift) {\n  return service.BuildReport(shift);\n}'],
    ['Web/card.ts','export async function loadCard() {\n  return fetch("/api/attendance");\n}'],
    ['Web/home.js','function showDashboard() {\n  return loadCard();\n}'],
    ['Tests/ReportTests.cs','public void MorningTest() {\n  Assert.Equal(42, service.BuildReport("MG"));\n}'],
    ['Web/card.test.ts','function dashboardTest() {\n  showDashboard();\n}'],
    ['Database/report.sql','CREATE PROCEDURE dbo.AttendanceSummary AS\nSELECT COUNT(*) FROM dbo.Attendance;']
  ].map(([path,text])=>({path,text}));
  function mask(text,sql){
    const re=sql?/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'/g:
      /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60/g;
    return text.replace(re,v=>v.replace(/[^\n]/g,' '));
  }
  // Count only positional arguments. Quoted commas and nested calls stay inside one slot.
  function count(code,start,raw){
    let depth=0,n=0;
    for(let i=start+1;i<Math.min(code.length,start+4096);i++){
      const c=code[i];
      if(c===')'&&!depth)return raw.slice(start+1,i).trim()?n+1:0;
      if('([{'.includes(c)){
        if(c==='{'&&!depth&&code[i-1]==='\n')return null;
        depth++;
      }else if(')]}'.includes(c))depth--;
      else if(c===','&&!depth)n++;
    }
    return null;
  }
  function index(files){
    const nodes=[],edges=[],skipped=[],pending=[],names=new Map();
    let bytes=0,accepted=0;
    function add(path,name,line,arity,kind='function'){
      const node={id:nodes.length,path,name,line,arity,kind,test:isTest(path),incoming:[],outgoing:[]};
      nodes.push(node);
      const key=kind==='sql'?name.toLowerCase():name;
      if(!names.has(key))names.set(key,[]);
      names.get(key).push(node);
      return node;
    }
    for(const file of files){
      const {path,text}=file;
      if(!supported.test(path)||ignore.test(path)||text.length>300000||accepted>=400||bytes+text.length>6000000||text.includes('\0')){
        skipped.push(path);continue;
      }
      bytes+=text.length;accepted++;
      const sql=/\.sql$/i.test(path);
      const raw=text.split(/\r?\n/),clean=mask(text,sql).split(/\r?\n/);
      let owner=null,root=null,depth=0,route=null;
      const stack=[];
      for(let i=0;i<clean.length;i++){
        let line=clean[i],src=raw[i],offset=0;
        if(line.length>3000){skipped.push(path+':'+(i+1));continue}
        const location=i+1;
        if(sql){
          const proc=line.match(/^\s*(?:create(?:\s+or\s+alter)?|alter)\s+proc(?:edure)?\s+([\w.[\]]+)/i);
          if(proc) owner=add(path,proc[1].replace(/[[\]]/g,''),location,null,'sql');
          if(owner)for(const m of line.matchAll(/\b(?:from|join|update|into)\s+([\w.[\]]+)/gi)){
            pending.push({from:owner,key:m[1].replace(/[[\]]/g,''),kind:'table',line:location});
          }
          continue;
        }
        if(/^\s*\[Http(?:Get|Post|Put|Delete|Patch)\s*\(/.test(line)){
          route=src.match(/\(\s*"([^"]+)"/)?.[1];continue;
        }
        // Join simple wrapped signatures while preserving the first source line.

        if(/^\s*(?:(?:export\s+)?(?:async\s+)?function\s+\w+|(?:public|private|internal|protected|static)\s+[\w.<>,?[\] ]+\s+\w+|(?:export\s+)?(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?)\s*\([^()]*$/.test(line)){
          let j=i,combined=line,original=src;
          while(j+1<clean.length&&j-i<25&&combined.length<3000&&!combined.includes(')')){
            j++;combined+=' '+clean[j];original+=' '+raw[j];
          }
          if(combined.includes(')')&&combined.length<=3000){line=combined;src=original;i=j}
        }
        const prefix=line.match(/^\s*(?:(?:export|default|public|private|protected|internal|static|async|virtual|override|sealed|abstract|readonly|partial|new)\s+)*/)[0];
        const rest=line.slice(prefix.length);
        const decl=rest.match(/^(?:function\s+|(?:const|let|var)\s+(?=\w+\s*=)|(?:[A-Za-z_][\w.<>,?[\]]*\s+)?)([A-Za-z_$][\w$]*)\s*(?:=\s*(?:async\s*)?(?:function\s*)?)?\(([^()]*)\)\s*(?::\s*[^={]+)?(\{|=>|$)/);
        if(decl&&!/^(return|throw|await|if|for|while|switch|catch|using|else|yield|case)\b/.test(rest)&&
          (decl[3]||/^function\s/.test(rest)||clean[i+1]?.trim().startsWith('{'))){
          const open=line.indexOf('(',prefix.length);
          const params=decl[2].trim();
          const arity=/[<>=]|\bparams\b|\.\.\./.test(params)?null:count(line,open,src);
          const fn=add(path,decl[1],location,arity);
          if(route){names.set('@'+route,[...(names.get('@'+route)||[]),fn]);fn.route=route;route=null}
          stack.push({owner,depth});owner=fn;
          offset=line.indexOf(')',open)+1;
        }
        const scope=()=>owner||(root??=add(path,'(file scope)',1,null,'file'));
        const tail=line.slice(offset);
        for(const m of tail.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)){
          if(/^(if|while|for|switch|catch|return|using|typeof|nameof|sizeof|function)$/.test(m[1]))continue;
          const at=offset+m.index+m[0].length-1;
          pending.push({from:scope(),key:m[1],line:location,kind:'call',arity:count(line,at,src)});
          if(/^(fetch|get|post|put|delete|patch)$/.test(m[1])){
            const url=src.slice(at+1).match(/^\s*["'](\/[^"']*)["']/)?.[1];
            if(url)pending.push({from:scope(),key:'@'+url.split('?')[0],line:location,kind:'route'});
          }
        }
        if(/\.cs$/i.test(path)&&/^\s*(?:(?:var|string)\s+)?\w+\s*=/.test(line)){
          const exec=src.match(/=\s*@?"\s*EXEC(?:UTE)?\s+([\w.]+)/i);
          if(exec&&!/CommandText\s*=/.test(line))pending.push({from:scope(),key:exec[1].toLowerCase(),line:location,kind:'sql'});
        }
        if(/\.cs$/i.test(path)&&/\b(?:Execute\w*|Query\w*|SqlCommand|CommandText)\b/.test(line)){
          const literal=src.match(/(?:Execute\w*|Query\w*|SqlCommand|CommandText)\s*(?:\(|=)\s*@?"(?:EXEC(?:UTE)?\s+)?([\w.]+)(?=["\s])/i);
          if(literal)pending.push({from:scope(),key:literal[1].toLowerCase(),line:location,kind:'sql'});
        }
        for(const c of line){if(c==='{')depth++;if(c==='}')depth--}
        while(stack.length&&depth<=stack.at(-1).depth){
          if(decl&&!decl[3]&&owner?.line===location)break;
          owner=stack.pop().owner;
        }
      }
    }
    const tables=new Map();
    let ambiguous=0,unmatched=0;
    for(const p of pending){
      if(p.kind==='table'){
        if(!tables.has(p.key))tables.set(p.key,add(p.from.path,p.key,p.line,null,'table'));
        const e={...p,to:tables.get(p.key)};edges.push(e);p.from.outgoing.push(e);e.to.incoming.push(e);continue;
      }
      const candidates=(names.get(p.key)||[]).filter(n=>p.kind==='sql'?n.kind==='sql':n.kind==='function');
      if(candidates.length!==1){
        if(candidates.length>1)ambiguous++;else unmatched++;
        continue;
      }
      const e={...p,to:candidates[0]};
      edges.push(e);e.from.outgoing.push(e);e.to.incoming.push(e);
    }
    return {nodes,edges,skipped,accepted,ambiguous,unmatched};
  }
  function walk(start,reverse){
    const result=[],seen=new Set([start]),queue=[{node:start,hops:0}];
    for(let k=0;k<queue.length;k++){
      const item=queue[k];
      for(const edge of reverse?item.node.incoming:item.node.outgoing){
        const node=reverse?edge.from:edge.to;
        if(seen.has(node))continue;
        seen.add(node);
        const next={node,edge,hops:item.hops+1,via:item.node};
        queue.push(next);result.push(next);
      }
    }
    return result;
  }
  function report(graph,start,arity=start.arity){
    const callers=walk(start,true),deps=walk(start,false);
    const tests=callers.filter(x=>x.node.test);
    const conflicts=start.incoming.filter(e=>e.kind==='call'&&arity!=null&&e.arity!=null&&e.arity!==arity);
    return {start,callers,deps,tests,conflicts,arity,files:new Set(callers.map(c=>c.node.path)).size};
  }
  const at=n=>n.path+':'+n.line;
  function describe(x){
    const e=x.edge;
    return e.from.name+' → '+e.to.name+' ['+e.kind+'] · '+e.from.path+':'+e.line;
  }
  function markdown(g,r){
    const clean=s=>s.replace(/[\r\n\x60<>]/g,'_');
    const rows=['# ImpactLens • '+clean(r.start.name),'',clean(at(r.start)),
      'Proposed positional count: '+(r.arity??'unknown'),
      r.callers.length+' upstream symbols, '+r.files+' caller files, '+r.conflicts.length+' potential argument mismatches.',
      '','## Check these calls',...r.conflicts.map(e=>'- [ ] '+clean(e.from.path)+':'+e.line+' passes '+e.arity),
      '','## Caller map',...r.callers.map(x=>'- '+x.hops+' hop(s) · '+clean(describe(x))),
      '','## Dependencies',...r.deps.map(x=>'- '+clean(describe(x))),
      '','## Regression plan',...r.tests.map(x=>'- [ ] Run '+clean(at(x.node))+' · '+clean(x.node.name)),
      ...r.callers.concat([{node:r.start}]).filter(x=>x.node.route).map(x=>'- [ ] Compare response fields and empty results for '+clean(x.node.route)),
      '- [ ] Check normal, empty and invalid inputs to '+clean(r.start.name),
      '- [ ] Review unresolved calls before merging.',
      '',g.accepted+' files scanned · '+g.skipped.length+' skipped items · '+g.ambiguous+' ambiguous · '+g.unmatched+' unmatched references.',
      'Static hints only. A missing edge is not proof of safety.'];
    return rows.join('\n');
  }
  return {demo,index,report,describe,markdown,at,supported,ignore};
})();
if(typeof module!=='undefined')module.exports=Impact;
