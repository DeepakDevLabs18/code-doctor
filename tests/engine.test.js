const test=require('node:test');
const assert=require('node:assert/strict');
const {inspect,trace,exercise,sample,lessons,pools}=require('../extension/web/doctor');
test('The original two mistakes are different',()=>{
  const a=inspect(sample,'python'),b=inspect('def square(a):return a * aprint(square(5))','python');
  assert.equal(a.i,1);assert.equal(a.id,'indent');assert.equal(b.id,'joined');assert.equal(b.fix,a.fix);
  const {steps}=trace(a.fix,'python');
  assert.deepEqual(steps.map(s=>s.line),[0,2,1,2]);assert.equal(steps.at(-1).detail,'25');
});
for(const [lang,ids] of Object.entries(pools)){
  for(const id of ids)test(lang+' '+id,()=>{
    for(let n=0;n<17;n++){
      const {broken,answer}=exercise(lang,id,n);
      const found=inspect(broken,lang);
      assert.equal(found?.id,id,broken);assert.equal(found.fix,answer);
      assert.equal(inspect(answer,lang),null,answer);
      if(id!=='assign')assert.equal(trace(answer,lang).steps.at(-1).detail,String(['joined','indent','colon'].includes(id)?(n+2)**2:n+2));
    }
  });
}
test('setup diagnostics',()=>{
 for(const [text,id] of [['ModuleNotFoundError: No module named x','module'],['npm: command not found','path'],['address already in use','port'],['EADDRINUSE','port']])
   assert.equal(inspect(text,'python').id,id);
});
test('bilingual content',()=>{
 for(const fields of Object.values(lessons)){
   assert.equal(fields.length,7);
   for(const field of fields)assert.match(field,/^[^|]+\|.*[\u0900-\u097f]/);
 }
});
test('trace limits and zero divisors',()=>{
 assert.equal(trace('print(3 / 2)','python').unsupported,0);
 assert.equal(inspect('a = 0\nprint(7 / a)','python').id,'zero');
 assert.equal(inspect('print(8 / 0)','python').id,'zero');
 assert.equal(trace('globalThis.hacked = 1','javascript').unsupported,0);
 assert.equal(globalThis.hacked,undefined);
 assert.equal(inspect('def f(a):\n    # comment\n    return a','python'),null);
});
test('standalone compiler errors never fabricate a source location',()=>{
 for(const text of ['IndentationError: expected an indented block', "SyntaxError: expected ':'", 'error CS1002: ; expected','ZeroDivisionError: division by zero',"NameError: name 'demo' is not defined","ReferenceError: test is not defined"])
   assert.equal(inspect(text,'python').log,true);
});
test('unsupported const mutation stops',()=>{
 assert.equal(trace('const a = 1;\na = 2;','javascript').unsupported,1);
});
