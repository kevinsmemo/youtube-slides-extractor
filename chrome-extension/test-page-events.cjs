const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/content.js','utf8');
const window=new EventTarget(),document=new EventTarget(),player=new EventTarget();
const panel={hidden:true},auto={checked:true};
const intervals=new Set(),timeouts=new Set();
let checks=0,updates=0,advert=false;
Object.assign(player,{paused:true,readyState:4,videoWidth:1080});
const ctx=vm.createContext({
  window,document,AbortController,location:{pathname:'/watch'},host:{isConnected:true},
  retired:false,current:{},running:false,scan:null,historyView:false,jobsView:false,
  starting:false,exporting:false,folderBusy:0,autoChannels:new Set(),
  $:id=>id==='panel'?panel:auto,video:()=>player,ad:()=>advert,
  route(){},maybeAutoStart(){checks++},maybeStartTour(){},pollCloudStatus(){updates++},
  setInterval(fn){intervals.add(fn);return fn},clearInterval:fn=>intervals.delete(fn),
  setTimeout(fn){timeouts.add(fn);return fn},clearTimeout:fn=>timeouts.delete(fn)
});
vm.runInContext(src.slice(src.indexOf('  const pageEvents='),src.indexOf('  let captureTimer=')),ctx);
ctx.watchPage();
function fire(target,name){
 const event=new Event(name);
 if(name==='playing')Object.defineProperty(event,'target',{value:player});
 target.dispatchEvent(event);
}
fire(window,'yt-navigate-finish');
assert.equal(checks,1);
assert.equal(intervals.size+timeouts.size,0);
player.paused=false;
advert=true;
fire(document,'playing');
assert.equal(checks,2);
assert.equal(timeouts.size,1);
advert=false;
const [retry]=timeouts;
timeouts.delete(retry);
retry();
assert.equal(checks,3);
assert.equal(intervals.size+timeouts.size,0);
panel.hidden=false;
ctx.syncPanelTimer();
ctx.syncPanelTimer();
assert.equal(intervals.size,1);
for(const tick of intervals)tick();
assert.equal(updates,1);
document.hidden=true;
fire(document,'visibilitychange');
assert.equal(intervals.size,0);
document.hidden=false;
fire(document,'visibilitychange');
assert.equal(intervals.size,1);
panel.hidden=true;
ctx.syncPanelTimer();
assert.equal(intervals.size,0);
console.log('PASS: navigation, playback, ad recovery, idle and visible panel timers');
