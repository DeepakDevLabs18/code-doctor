const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const Module=require('node:module');
test('VS Code command, selection boundaries and resource packaging',()=>{
  let command,webview,warning;
  const editor={selection:{isEmpty:false},document:{languageId:'javascript',getText:()=>'</script><img src=x>$&'}};
  const mock={
    commands:{registerCommand:(name,fn)=>{assert.equal(name,'codeDoctor.inspect');command=fn;return {}}},
    ViewColumn:{Beside:2},
    Uri:{joinPath:(base,name)=>({fsPath:path.join(base.fsPath,name)})},
    window:{activeTextEditor:editor,showWarningMessage:m=>{warning=m},
      createWebviewPanel:()=>({webview:webview={cspSource:'https://webview.local',asWebviewUri:u=>'https://webview.local/'+path.basename(u.fsPath)}})}
  };
  const old=Module._load;
  try{
    Module._load=(id,...args)=>id==='vscode'?mock:old(id,...args);
    require('../extension/extension.js').activate({subscriptions:[],extensionUri:{fsPath:path.resolve('extension')}});
  }finally{Module._load=old}
  command();
  const html=webview.html;
  assert.ok(!html.includes('<img'));
  assert.equal(JSON.parse(html.match(/id="initial">(.+?)<\/script>/)[1]).text,editor.document.getText());
  assert.equal((html.match(/<script nonce=/g)||[]).length,3);
  for(const file of ['style.css','doctor.js','app.js'])assert.ok(html.includes('https://webview.local/'+file));
  editor.document.getText=()=> 'x'.repeat(10001);
  command();assert.ok(warning);
});
