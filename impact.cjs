#!/usr/bin/env node
'use strict';
// Read committed and staged blobs only. No checkout, project imports or shell.
const {execFileSync}=require('node:child_process');
const I=require('./extension/web/impact');
function compare(before,after){
  const reports=[];
  const fn=n=>n.kind==='function';
  const group=g=>{
    const names=new Map();
    for(const n of g.nodes.filter(fn))names.set(n.name,names.has(n.name)?null:n);
    return names;
  };
  const prev=group(before),next=group(after);
  for(const [name,a] of prev){
    if(!a)continue;
    if(!next.has(name)){
      reports.push({type:'removed or renamed',name,old:a.arity,body:I.markdown(before,I.report(before,a)),flags:0});
      continue;
    }
    const b=next.get(name);
    if(!b||a.arity==null||b.arity==null||a.arity===b.arity)continue;
    const r=I.report(after,b);
    reports.push({type:'argument count '+a.arity+' → '+b.arity,name,body:I.markdown(after,r),flags:r.conflicts.length});
  }
  return reports;
}
function staged(cwd){
  const git=(...args)=>execFileSync('git',['--no-pager','--no-replace-objects',...args],
    {cwd,encoding:'utf8',maxBuffer:16000000,env:{...process.env,GIT_OPTIONAL_LOCKS:'0',GIT_NO_LAZY_FETCH:'1'}});
  const cache=new Map();
  function snapshot(rows){
    const files=[];
    let total=0;
    for(const line of rows.split('\0').filter(Boolean)){
      const pos=line.indexOf('\t'),path=line.slice(pos+1);
      if(!I.supported.test(path)||I.ignore.test(path))continue;
      const [mode,sha,stage]=line.slice(0,pos).split(' ');
      if(!mode.startsWith("100"))continue;
      if(stage!=='0')throw Error('Resolve staged conflicts before analysis.');
      if(!cache.has(sha)){
        const size=Number(git('cat-file','-s',sha));
        if(size>300000||total+size>6000000||files.length>=400)throw Error('Project exceeds analysis limits. Use the folder view on a smaller subtree.');
        cache.set(sha,{size,text:git('cat-file','blob',sha)});
      }
      total+=cache.get(sha).size;
      files.push({path,text:cache.get(sha).text});
      if(total>6000000||files.length>400)throw Error('Project exceeds analysis limits.');
    }
    return I.index(files);
  }
  if(git('rev-parse','--show-prefix').trim())throw Error('Run from the project root.');
  const head=git('ls-tree','-rz','HEAD').replace(/(^|\0)(\d+) blob ([0-9a-f]+)\t/g,'$1$2 $3 0\t');
  const before=snapshot(head),after=snapshot(git('ls-files','--stage','-z'));
  return {before,after,reports:compare(before,after)};
}
if(require.main===module){
  try{
    const {before,after,reports}=staged(process.cwd());
    console.log('# Staged change review\n');
    for(const [label,g] of [['HEAD',before],['Index',after]])console.log(label+' · '+g.accepted+' files · '+g.ambiguous+' ambiguous · '+g.unmatched+' unmatched · '+g.skipped.length+' skipped');
    if(!reports.length)console.log('\nNo supported signature changes detected. This does not establish safety.');
    for(const item of reports){
      console.log('\n## '+item.name+' · '+item.type+'\n');
      if(item.type==='removed or renamed')console.log('Prior callers from HEAD. Verify manually against the new version.\n');
      console.log(item.body);
    }
    if(process.argv.includes('--fail-on-mismatch')&&reports.some(x=>x.flags))process.exitCode=1;
  }catch(err){console.error(err.message);process.exitCode=2}
}
module.exports={compare,staged};
