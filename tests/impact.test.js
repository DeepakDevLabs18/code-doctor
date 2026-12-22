const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync,spawnSync}=require('node:child_process');
const I=require('../extension/web/impact');
const files=(...snippets)=>snippets.map((text,i)=>({path:i+'.ts',text}));
test('demo walks from C# through HTTP to UI and SQL, including two tests',()=>{
 const g=I.index(I.demo),r=I.report(g,g.nodes[0],2);
 assert.deepEqual(r.deps.map(x=>x.node.name),['dbo.AttendanceSummary','dbo.Attendance']);
 assert.deepEqual(r.tests.map(x=>x.node.name),['MorningTest','dashboardTest']);
 assert.equal(r.files,6);assert.equal(r.conflicts.length,1);
 assert.match(I.markdown(g,r),/Services\/Report.cs:2 passes 1/);
 assert.equal(I.report(g,g.nodes[0]).conflicts.length,0);
});
test('cycle detection, quoted commas, nested arguments, TS arrows and comments',()=>{
 const g=I.index(files('export const calc = (a: number,b: string) => { other(); }',
 'function other(){ calc(sum(1, 2), "a,b"); }',
 'function none(){ /* calc() */ const s="calc()"; }'));
 assert.equal(g.nodes[0].arity,2);
 const r=I.report(g,g.nodes[0]);
 assert.equal(r.callers.length,1);assert.equal(r.conflicts.length,0);
 assert.equal(r.callers[0].edge.arity,2);
});
test('ambiguous definitions are skipped',()=>{
 const g=I.index(files('function f() {}','function f() {}','function g(){f()}'));
 assert.equal(g.ambiguous,1);assert.equal(g.edges.length,0);
});
test('skip unsupported, binary, vendor and large files',()=>{
 const g=I.index([{path:'node_modules/lib/index.js',text:'bad'},...files('x'.repeat(300001),'\0'),{path:'data.csv',text:''}]);
 assert.equal(g.accepted,0);assert.equal(g.skipped.length,4);
});
test('staged changes use index, ignore unstaged edits and handle deletions',t=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'lens-'));
 t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
 const git=(...args)=>execFileSync('git',args,{cwd});
 const write=(name,body)=>fs.writeFileSync(path.join(cwd,name),body);
 const run=()=>spawnSync(process.execPath,[path.resolve('impact.cjs'),'--fail-on-mismatch'],{cwd,encoding:'utf8'});
 git('init','-q');write('my api.js','function sum(x) { return x }');
 write('view.ts','function card(){return sum(4)}');git('add','.');
 git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','initial');
 assert.equal(run().status,0);
 write('my api.js','function sum(x,y) { return x+y }');git('add','.');
 write('view.ts','function card(){return sum(4,1)}');
 assert.equal(run().status,1);assert.match(run().stdout,/view.ts:1 passes 1/);
 git('add','.');assert.equal(run().status,0);
 git('rm','-qf','my api.js');assert.match(run().stdout,/removed or renamed/);
});
test('multiline C# ERP signature and literal SQL command',()=>{
 const g=I.index([{path:'Data.cs',text:'public DataSet GetMgntDashboardData(\n string member,\n string shift,\n string section\n)\n{\n string sql = "EXEC dbo.Report @member";\n}'},
 {path:'Service.cs',text:'public DataSet Dashboard()\n{\n return repo.GetMgntDashboardData("A","MG","Summary");\n}'},
 {path:'Data.sql',text:'CREATE PROC dbo.Report AS\nSELECT * FROM dbo.Enrollment'}]);
 assert.equal(g.nodes[0].arity,3);
 assert.equal(g.nodes[0].line,1);
 const r=I.report(g,g.nodes[0],4);
 assert.equal(r.conflicts.length,1);
 assert.equal(r.conflicts[0].line,3);
 assert.deepEqual(r.deps.map(x=>x.node.name),['dbo.Report','dbo.Enrollment']);
});
