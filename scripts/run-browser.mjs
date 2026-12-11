import http from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const reportDir=path.join(root,'output','session-10',new Date().toISOString().replace(/[:.]/g,'-'));
await mkdir(reportDir,{recursive:true});
const allowed=new Set(['/','/index.html','/app.mjs','/chatbot.mjs','/review.mjs','/evidence-ui.mjs','/evidence.mjs','/fixture-catalog.mjs','/favicon.ico']);
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(req.method!=='GET'||!allowed.has(url.pathname)){res.writeHead(403);res.end();return;}
 try{const name=url.pathname==='/'?'index.html':url.pathname.slice(1);const body=await readFile(path.join(root,name));res.writeHead(200,{'Content-Type':name.endsWith('.mjs')?'text/javascript; charset=utf-8':name.endsWith('.html')?'text/html; charset=utf-8':'image/x-icon','Cache-Control':'no-store'});res.end(body);}
 catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const files=['index.html','app.mjs','chatbot.mjs','review.mjs','evidence-ui.mjs','evidence.mjs','fixture-catalog.mjs','features/chatbot.feature','browser-tests/steps.mjs','scripts/run-browser.mjs','package.json','package-lock.json'];
const fingerprints={};for(const file of files)fingerprints[file]=createHash('sha256').update(await readFile(path.join(root,file))).digest('hex');
const git=args=>execFileSync('git',['-c','core.fsmonitor=false',...args],{cwd:root,encoding:'utf8'}).trim();
const metadata={startedAt:new Date().toISOString(),operator:'Codex',mode:'Local classroom practice; deterministic lookup; simulated local outage; live model/trace pending',node:process.version,browserChannel:'chrome',baseCommit:git(['rev-parse','HEAD']),workingTree:git(['status','--short']),fingerprints,origin};
try{
 const child=spawn(process.execPath,[path.join(root,'node_modules/@cucumber/cucumber/bin/cucumber.js'),'features/chatbot.feature','--import','browser-tests/steps.mjs','--format','progress','--format','json:'+JSON.stringify(path.join(reportDir,'cucumber.json')),'--format','html:'+JSON.stringify(path.join(reportDir,'cucumber.html'))],{cwd:root,env:{...process.env,METER_CHECK_TEST_URL:origin,METER_CHECK_REPORT_DIR:reportDir},stdio:['ignore','pipe','pipe']});
 let output='';for(const stream of [child.stdout,child.stderr])stream.on('data',data=>{output+=data;process.stdout.write(data);});
 const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',resolve);});
 metadata.exitCode=code;metadata.finishedAt=new Date().toISOString();
 await writeFile(path.join(reportDir,'console.txt'),output);await writeFile(path.join(reportDir,'run.json'),JSON.stringify(metadata,null,2));
 console.log('Actual report directory:',reportDir);process.exitCode=code;
}finally{await new Promise(resolve=>server.close(resolve));}
