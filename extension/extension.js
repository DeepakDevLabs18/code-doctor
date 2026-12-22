'use strict';
const vscode = require('vscode');
const fs = require('node:fs');
const crypto = require('node:crypto');

exports.activate = context => {
  context.subscriptions.push(vscode.commands.registerCommand('codeDoctor.inspect', () => {
    const editor = vscode.window.activeTextEditor;
    const text = editor && !editor.selection.isEmpty ? editor.document.getText(editor.selection) : '';
    if (text.length > 10000) return vscode.window.showWarningMessage('Select at most 10,000 characters.');
    const lang = editor?.document.languageId || 'python';
    const root = vscode.Uri.joinPath(context.extensionUri, 'web');
    const panel = vscode.window.createWebviewPanel('codeDoctor','Code Doctor',vscode.ViewColumn.Beside,
      {enableScripts:true,localResourceRoots:[root],retainContextWhenHidden:true});
    const view = panel.webview;
    const nonce = crypto.randomBytes(18).toString('base64');
    const url = file => view.asWebviewUri(vscode.Uri.joinPath(root,file)).toString();
    const source = fs.readFileSync(vscode.Uri.joinPath(root,'index.html').fsPath,'utf8');
    const data = JSON.stringify({text,lang}).replace(/</g,'\\u003c');
    view.html = source.replace("script-src 'self'; style-src 'self';",
        "script-src 'nonce-"+nonce+"'; style-src "+view.cspSource+";")
      .replace('href="style.css"',()=> 'href="'+url('style.css')+'"')
      .replace(/<script src="(doctor.js|app.js|impact.js|lens.js)">/g,(_,file)=>
        '<script nonce="'+nonce+'" src="'+url(file)+'">')
      .replace('<body>',()=>'<body><script nonce="'+nonce+'" type="application/json" id="initial">'+data+'</script>');
  }));
};
