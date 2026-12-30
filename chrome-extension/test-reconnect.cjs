const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const src=read('content.js'),worker=read('worker.js'),manifest=JSON.parse(read('manifest.json'));
(async()=>{
 const injected=[],matches=manifest.content_scripts[0].matches;
 assert.deepEqual(matches,['https://www.youtube.com/*','https://m.youtube.com/*']);
 for(const url of matches)assert(manifest.host_permissions.includes(url));
 assert(manifest.permissions.includes('scripting'));
 const chrome={runtime:{getManifest:()=>manifest,id:'test'},tabs:{query:async q=>{
   assert.deepEqual(q.url,matches);
   return [{id:1,status:'complete'},{id:2,status:'complete',discarded:true}];
 }},scripting:{executeScript:async x=>injected.push(x)}};
 const ctx=vm.createContext({chrome,sleep:async()=>{}});
 await vm.runInContext(worker.slice(worker.indexOf('async function reconnectYouTube'),worker.indexOf('chrome.runtime.onInstalled.addListener(reconnectYouTube)'))+';reconnectYouTube()',ctx);
 assert.deepEqual(JSON.parse(JSON.stringify(injected)),[{target:{tabId:1},files:['content.js']}]);
 vm.runInContext(src.slice(src.indexOf('  async function rpc('),src.indexOf('  function toBase64(')),ctx);
 let calls=0;
 chrome.runtime.sendMessage=async()=>{if(++calls<3)throw Error('Could not establish connection. Receiving end does not exist.');return {ok:true,data:{files:[]}}};
 assert.equal((await ctx.rpc('listLocal')).files.length,0);assert.equal(calls,3);
 for(const type of ['save','deleteSlide','jobClaim']){
   calls=0;await assert.rejects(ctx.rpc(type),/Receiving end/);
   assert.equal(calls,1);
 }
 let mounts=0,hidden=0;
 ctx.window={};ctx.Event=Event;ctx.mount=()=>mounts++;
 ctx.document={getElementById:()=>({shadowRoot:{getElementById:()=>true},dispatchEvent(){},isConnected:true,removeAttribute(){},style:{setProperty(){hidden++}}})};
 const boot='(()=>{'+src.slice(src.indexOf('  if(window.top!==window.self'),src.indexOf('  const extVersion='))+'mount()})()';
 vm.runInContext(boot,ctx);vm.runInContext(boot,ctx);
 assert.equal(mounts,1);assert.equal(hidden,1);
 assert.match(read('options.html'),/<section class="panel" id="advanced">\s*<h2>進階/);
 console.log('PASS reconnect, duplicate mount, read retries, single writes, advanced section');
})().catch(e=>{console.error(e);process.exitCode=1});
