const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const src=read('content.js'),worker=read('worker.js');
async function checkReads(){
 let reads=0,queries=0,changed;
 const ctx=vm.createContext({
  chrome:{storage:{onChanged:{addListener:fn=>changed=fn}}},
  HISTORY_PREFIX:'hist:',HISTORY_LIST_KEY:'ids',
  readHistorySnapshot:async()=>++reads,cloudIndex:async()=>++queries
 });
 vm.runInContext(worker.slice(worker.indexOf('let dbPromise,'),worker.indexOf('function openDB'))+
  worker.slice(worker.indexOf('let sharedHistory='),worker.indexOf('async function readHistorySnapshot'))+
  worker.slice(worker.indexOf('let quickRead='),worker.indexOf('async function rebuildIndex')),ctx);
 await Promise.all(Array.from({length:20},()=>ctx.historySnapshot()));
 assert.equal(reads,1);
 changed({syncHealth:{}},'local');
 assert.equal(await ctx.historySnapshot(),1);
 changed({'hist:abc':{}},'local');
 assert.equal(await ctx.historySnapshot(),2);
 changed({ids:{}},'local');
 ctx.readHistorySnapshot=async()=>{throw Error('offline')};
 await assert.rejects(ctx.historySnapshot(),/offline/);
 ctx.readHistorySnapshot=async()=>++reads;
 assert.equal(await ctx.historySnapshot(),3);
 await Promise.all(Array.from({length:20},()=>ctx.indexQuick()));
 assert.equal(queries,1);
 const before=ctx.indexQuick();
 ctx.queue(async()=>{});
 const after=ctx.indexQuick();
 assert.deepEqual(await Promise.all([before,after]),[2,3]);
}
function checkBadges(){
 let intersect,scans=0,painted=0,removed=0,timer;
 const document=new EventTarget();
 document.head={append(){}};
 document.createElement=()=>({});
 const anchor={isConnected:true};
 document.querySelectorAll=()=>{scans++;return [anchor]};
 const ctx=vm.createContext({
  document,retired:false,positiveHistoryCount:1,pageEvents:new AbortController(),
  chrome:{storage:{onChanged:{addListener(){}}}},
  IntersectionObserver:class{constructor(fn){intersect=fn}observe(){}disconnect(){}},
  badgeRoots:new Set(),badgeRecords:new Map(),badgeTimer:null,badgeObserver:null,
  badgeClass:'test',badgeSelector:'a',badgeTarget:x=>x,paintBadge:()=>painted++,removeBadge:()=>removed++,
  setTimeout:fn=>timer=fn,clearTimeout:()=>timer=null
 });
 vm.runInContext(src.slice(src.indexOf('  const visibleThumbnails='),src.indexOf("  $('tabCurrent').onclick"))+';installBadgeLayer()',ctx);
 timer();
 assert.equal(painted,0);
 intersect([{target:anchor,isIntersecting:true}]);
 assert.equal(painted,1);
 intersect([{target:anchor,isIntersecting:false}]);
 assert.equal(removed,1);
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));
 ctx.queueBadgeScan(document);
 assert.equal(timer,null);
 document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));
 timer();
 assert.equal(scans,2);
}
function checkDeferredHistory(){
 const document=new EventTarget();
 document.hidden=true;
 let reads=0,queries=0,timer;
 const ctx=vm.createContext({
  document,retired:false,pageEvents:new AbortController(),
  initializeHistory:async()=>++reads,quickHistorySync:async()=>++queries,
  setTimeout:fn=>timer=fn
 });
 vm.runInContext(src.slice(src.indexOf('  let historyLoad='),src.indexOf('  async function initializeHistory'))+
  src.slice(src.indexOf('  let quickStarted='),src.lastIndexOf('})();')),ctx);
 assert.equal(reads,0);
 assert.equal(timer,undefined);
 document.hidden=false;
 document.dispatchEvent(new Event('visibilitychange'));
 assert.equal(reads,1);
 document.hidden=true;
 timer();
 assert.equal(queries,0);
 document.hidden=false;
 document.dispatchEvent(new Event('visibilitychange'));
 timer();
 assert.equal(queries,1);
 assert.equal(reads,1);
}
checkReads().then(()=>{checkDeferredHistory();checkBadges();console.log('PASS: shared reads, invalidation, queue order, viewport and visibility')}).catch(e=>{console.error(e);process.exitCode=1});
