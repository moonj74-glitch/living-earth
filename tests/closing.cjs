// The tab is closed at once after something changed, or while another window's progress is waiting: nothing is lost. Made-up player, own server.
//   node tests/closing.cjs
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(q.url.startsWith('/favicon')?204:404);return r.end();}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
const K='living-earth-regions-v5';let bad=0;const ok=(m,v)=>{if(!v)bad++;console.log((v?'PASS: ':'FAIL: ')+m);};
server.listen(0,'127.0.0.1',async()=>{const url=`http://127.0.0.1:${server.address().port}/index.html`,b=await chromium.launch(),errs=[];try{
 const open=async c=>{const p=await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.locator('#loading').waitFor({state:'hidden'});return p;};
 const saved=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),K);
 let kept=0;const N=4;for(let i=0;i<N;i++){const c=await b.newContext({viewport:{width:500,height:400}}),p=await open(c);await p.click('#settingsButton');const was=await p.evaluate(()=>document.querySelector('#soundSetting').checked);
  await p.click('#soundSetting');await p.close();const q=await open(c);if((await saved(q))?.settings.sound===!was)kept++;await c.close();}
 ok(`closed at once after a change: kept ${kept} of ${N}`,kept===N);
 const c=await b.newContext({viewport:{width:500,height:400}}),p=await open(c);await p.click('#settingsButton');await p.click('#soundSetting');await p.waitForTimeout(300);const mine=(await saved(p)).settings.sound;
 await p.evaluate(k=>{const v=JSON.parse(localStorage.getItem(k));v.tasks.meadow=['observe'];const f=document.createElement('iframe');document.body.append(f);f.contentWindow.localStorage.setItem(k,JSON.stringify(v));},K);
 await p.locator('#conflictNotice').waitFor({state:'attached'});await p.waitForFunction(()=>!document.querySelector('#conflictNotice').hidden);await p.close();
 const v=await saved(await open(c));ok('closed while another window\u2019s progress waits: both are kept',v.settings.sound===mine&&v.tasks.meadow.includes('observe'));
 ok('no page errors',!errs.length);if(errs.length)console.log(errs);
}finally{await b.close();server.close();process.exitCode=bad?1:0;}});
