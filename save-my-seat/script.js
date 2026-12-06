(function(){
'use strict';
/* ============================================================
   LEVEL LOGIC (pure, no rendering)
   ============================================================ */
/*LOGIC-BEGIN*/
const TYPE_LEN={car:2,van:3,bus:4}, TYPE_CAP={car:4,van:6,bus:10};
const DIRV={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(rng){let u=0,v=0;while(u===0)u=rng();while(v===0)v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
function levelParams(n){
  const nVeh=Math.min(10+Math.round((n-1)*7.5),56);
  const nColors=Math.min(3+Math.floor((n-1)/2),8);
  const t=Math.min(1,(n-1)/8);
  const pBus=0.08+0.30*t, pVan=0.25+0.08*t;
  const win=n<3?1:(n<8?2:3);
  const maxWait=n<2?0:(n<5?1:(win===3?1:2));
  const depthBias=Math.min(1,0.15+n*0.08);
  const pMix=n<2?0:Math.min(0.85,0.35+n*0.05);
  return {n,nVeh,nColors,pBus,pVan,win,maxWait,depthBias,pMix,timed:n>=6,timeLimit:0};
}
function frontCell(v){const c=v.cells;switch(v.dir){case 'N':return c.reduce((a,b)=>b[1]<a[1]?b:a);case 'S':return c.reduce((a,b)=>b[1]>a[1]?b:a);case 'E':return c.reduce((a,b)=>b[0]>a[0]?b:a);default:return c.reduce((a,b)=>b[0]<a[0]?b:a);}}
function pathIds(v,occ,C,R){const d=DIRV[v.dir];let c=frontCell(v)[0],r=frontCell(v)[1];const out=[];for(;;){c+=d[0];r+=d[1];if(c<0||c>=C||r<0||r>=R)break;const id=occ[r*C+c];if(id>=0&&id!==v.id&&out.indexOf(id)<0)out.push(id);}return out;}
function planOrder(rng,vehicles,occ0,C,R,p){
  const n=vehicles.length,occ=occ0.slice();const dispatched=new Uint8Array(n),served=new Uint8Array(n);const waiting=new Set();const order=[];
  const needOf=(v)=>{const set=new Set([v]);const st=[v];while(st.length){const u=st.pop();for(const b of pathIds(vehicles[u],occ,C,R))if(!set.has(b)){set.add(b);st.push(b);}}return set;};
  let guard=0;
  while(order.length<n&&guard++<5000){
    const needs=[];for(let v=0;v<n;v++)needs.push(served[v]||dispatched[v]?null:needOf(v));
    const cands=[];let wsum=0;
    for(let v=0;v<n;v++){if(served[v])continue;let w,need=null;
      if(dispatched[v]){w=1+3*waiting.size/Math.max(1,p.maxWait);}
      else{need=needs[v];const nw=waiting.size+need.size-1;if(nw>p.maxWait)continue;const depth=need.size-1;
        let skip=false;for(let u=0;u<n;u++){if(u===v||served[u]||dispatched[u]||vehicles[u].color!==vehicles[v].color)continue;
          if(depth>0&&needs[u].size===1){skip=true;break;}
          if(depth===0&&needs[u].size===1&&vehicles[u].cap===vehicles[v].cap&&u<v){skip=true;break;}}
        if(skip)continue;
        w=depth===0?1:p.depthBias*1.5/depth;}
      cands.push({v,w,need});wsum+=w;}
    if(!cands.length){for(let v=0;v<n;v++)if(!served[v]&&!dispatched[v]&&needs[v].size===1){cands.push({v,w:1,need:needs[v]});wsum+=1;}}
    if(!cands.length)break;
    let pick=cands[cands.length-1];let r=rng()*wsum;for(const c of cands){r-=c.w;if(r<=0){pick=c;break;}}
    if(pick.need){for(const u of pick.need){dispatched[u]=1;for(const cell of vehicles[u].cells)occ[cell[1]*C+cell[0]]=-1;if(u!==pick.v)waiting.add(u);}}else waiting.delete(pick.v);
    served[pick.v]=1;order.push(pick.v);
  }
  return order;
}
function chooseMove(getV,ids,inLot,occ,C,R,queue){
  if(!queue.length)return -1;const color=queue[0];let run=0;while(run<queue.length&&queue[run]===color)run++;
  const needSet=(v)=>{const set=new Set([v.id]);const st=[v.id];while(st.length){const u=st.pop();for(const b of pathIds(getV(u),occ,C,R))if(!set.has(b)){set.add(b);st.push(b);}}return set;};
  let best=null;
  for(const id of ids){const m=getV(id);if(!inLot(id)||m.color!==color)continue;const ns=needSet(m);const sc=(ns.size-1)*10+(m.cap<run?3:0)+Math.abs(m.cap-run)*0.5;if(!best||sc<best.sc)best={m,ns,sc};}
  if(!best)return -1;
  if(best.ns.size===1)return best.m.id;
  for(const id of best.ns){if(id===best.m.id)continue;if(inLot(id)&&pathIds(getV(id),occ,C,R).length===0)return id;}
  return -1;
}
function simulateProxy(lv,S){
  const C=lv.C,R=lv.R,vs=lv.vehicles;const occ=lv.occ.slice();const slot=new Array(S).fill(null);const left={};const inLotArr=vs.map(()=>true);
  const ids=vs.map(v=>v.id);const getV=id=>vs[id];const inLot=id=>inLotArr[id];
  const q=lv.queue.slice();let steps=0,maxBay=0;
  while(q.length){if(++steps>30000)return {ok:false,maxBay};
    let bs=-1;for(let s=0;s<S;s++){const id=slot[s];if(id!==null&&vs[id].color===q[0]&&left[id]>0&&(bs<0||left[id]<left[slot[bs]]))bs=s;}
    if(bs>=0){const id=slot[bs];left[id]--;q.shift();if(left[id]===0)slot[bs]=null;continue;}
    const free=slot.indexOf(null);if(free<0)return {ok:false,maxBay,left:q.length};
    const h=chooseMove(getV,ids,inLot,occ,C,R,q);if(h<0)return {ok:false,maxBay,left:q.length};
    inLotArr[h]=false;for(const c of vs[h].cells)occ[c[1]*C+c[0]]=-1;slot[free]=h;left[h]=vs[h].cap;let cnt=0;for(const x of slot)if(x!==null)cnt++;if(cnt>maxBay)maxBay=cnt;}
  return {ok:true,maxBay};
}
function generateLevel(n){
  const oks=[];let fallback=null;
  for(let attempt=0;attempt<64;attempt++){const lv=buildLevel(n,attempt);const r=simulateProxy(lv,4);lv.verified=r.ok;lv.maxBay=r.maxBay;lv.attempt=attempt;
    if(r.ok){oks.push(lv);if(oks.length>=(n<3?1:5))break;}else if(!fallback||(r.left||0)<(fallback.left||1e9)){fallback=lv;fallback.left=r.left||0;}}
  if(!oks.length)return fallback;
  if(n<3)return oks[0];
  oks.sort((a,b)=>b.maxBay-a.maxBay);return oks[0];
}
function buildLevel(n,attempt){
  const p=levelParams(n);const rng=mulberry32(n*7919+1013+attempt*104729);
  if(attempt>=16){p.maxWait=Math.max(0,p.maxWait-1);p.pMix*=0.6;}if(attempt>=32){p.win=Math.max(1,p.win-1);p.maxWait=0;p.depthBias*=0.5;}if(attempt>=48){p.pMix=0;p.win=1;}
  const avgLen=2*(1-p.pBus-p.pVan)+3*p.pVan+4*p.pBus;
  const area=p.nVeh*avgLen/0.66;let C=Math.ceil(Math.sqrt(area*1.15)),R=Math.ceil(area/C);C=Math.max(C,5);R=Math.max(R,5);
  const occ=new Int16Array(C*R).fill(-1);const vehicles=[];const cx=(C-1)/2,cz=(R-1)/2;
  for(let i=0;i<p.nVeh;i++){
    const r0=rng();const type=r0<p.pBus?'bus':(r0<p.pBus+p.pVan?'van':'car');const len=TYPE_LEN[type];
    let best=null;
    for(let a=0;a<500;a++){
      const dir='NSEW'[Math.floor(rng()*4)];const horiz=(dir==='E'||dir==='W');
      const gx=cx+gauss(rng)*C*0.21,gz=cz+gauss(rng)*R*0.21;
      const c0=Math.round(gx-(horiz?(len-1)/2:0)),rr0=Math.round(gz-(horiz?0:(len-1)/2));
      const cells=[];let ok=true;
      for(let k=0;k<len;k++){const c=c0+(horiz?k:0),rr=rr0+(horiz?0:k);if(c<0||c>=C||rr<0||rr>=R||occ[rr*C+c]>=0){ok=false;break;}cells.push([c,rr]);}
      if(!ok)continue;
      if(pathIds({id:-1,dir,cells},occ,C,R).length)continue;
      const mx=c0+(horiz?(len-1)/2:0)-cx,mz=rr0+(horiz?0:(len-1)/2)-cz;const score=mx*mx+mz*mz+rng()*3;
      if(!best||score<best.score)best={cells,dir,score};
      if(a>=50&&best)break;
    }
    if(!best)continue;
    const id=vehicles.length;for(const cell of best.cells)occ[cell[1]*C+cell[0]]=id;
    vehicles.push({id,type,dir:best.dir,cells:best.cells,cap:TYPE_CAP[type],color:0});
  }
  const n2=vehicles.length;const colorOf=[];for(let i=0;i<n2;i++)colorOf.push(i<p.nColors?i:Math.floor(rng()*p.nColors));
  shuffle(colorOf,rng);vehicles.forEach((v,i)=>{v.color=colorOf[i];});
  const order=planOrder(rng,vehicles,occ,C,R,p);
  const blocks=order.map(id=>new Array(vehicles[id].cap).fill(vehicles[id].color));
  const queue=[];for(let i=0;i<blocks.length;){const g=(rng()<p.pMix)?Math.min(p.win,blocks.length-i):1;let merged=[];for(let k=0;k<g;k++)merged=merged.concat(blocks[i+k]);if(g>1)shuffle(merged,rng);for(const c of merged)queue.push(c);i+=g;}
  p.timeLimit=p.timed?Math.round(90+vehicles.length*4+queue.length*0.25):0;
  let c0=C,c1=0,r0=R,r1=0;for(const v of vehicles)for(const cl of v.cells){if(cl[0]<c0)c0=cl[0];if(cl[0]>c1)c1=cl[0];if(cl[1]<r0)r0=cl[1];if(cl[1]>r1)r1=cl[1];}
  return {p,C,R,occ,vehicles,queue,order,b:{c0,c1,r0,r1},W:c1-c0+1,H:r1-r0+1};
}
/*LOGIC-END*/
if(typeof module!=='undefined'&&module.exports){module.exports={generateLevel,levelParams,pathIds,planOrder};return;}

/* ============================================================
   AUDIO (procedural)
   ============================================================ */
const MUSIC_STYLES=[
  {name:'Cozy',bpm:104,base:261.63,wave:'triangle',chords:[[0,4,7,14],[-3,0,4,11],[-7,-3,0,4],[-5,-1,2,9]],pat:[0,2,1,3,2,1,3,0, 0,2,3,1,2,3,1,2],patB:[0,3,2,1,3,2,1,0, 1,2,3,2,1,3,2,0],hat:1},
  {name:'Upbeat',bpm:122,base:174.61,wave:'triangle',chords:[[0,4,7,11],[-5,-1,2,7],[-3,0,4,10],[-7,-3,0,7]],pat:[0,1,2,3,0,2,3,1, 0,3,2,1,2,3,1,2],patB:[0,2,3,2,1,3,2,0, 2,3,1,2,3,1,2,0],hat:2},
  {name:'Chill',bpm:88,base:220,wave:'sine',chords:[[-7,-4,0,3],[-2,2,5,9],[0,4,7,11],[-3,1,4,10]],pat:[0,1,2,1,3,2,1,2, 0,2,1,3,2,1,3,1],patB:[0,2,3,1,2,3,1,2, 1,3,2,1,3,2,0,1],hat:1}
];
const Sfx={ctx:null,comp:null,sfxGain:null,musicGain:null,musicFilter:null,on:true,musicOn:true,muted:false,sfxVol:0.85,musicVol:0.55,styleIdx:0,musicTimer:null,musicIdx:0,musicNext:0,
  init(){if(this.ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;this.ctx=new AC();
    this.comp=this.ctx.createDynamicsCompressor();this.comp.threshold.value=-14;this.comp.ratio.value=4;this.comp.connect(this.ctx.destination);
    this.sfxGain=this.ctx.createGain();this.sfxGain.connect(this.comp);
    this.musicFilter=this.ctx.createBiquadFilter();this.musicFilter.type='lowpass';this.musicFilter.frequency.value=2300;this.musicFilter.Q.value=0.6;
    this.musicGain=this.ctx.createGain();this.musicFilter.connect(this.musicGain);this.musicGain.connect(this.comp);
    this.applyGains(true);this.startMusic();},
  resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();},
  applyGains(inst){if(!this.ctx)return;const sv=(!this.muted&&this.on)?this.sfxVol:0,mv=(!this.muted&&this.musicOn)?this.musicVol*0.26:0;
    if(inst){this.sfxGain.gain.value=sv;this.musicGain.gain.value=mv;}
    else{const t=this.ctx.currentTime;this.sfxGain.gain.setTargetAtTime(sv,t,0.03);this.musicGain.gain.setTargetAtTime(mv,t,0.04);}},
  setOn(v){this.on=v;this.applyGains();},
  setMusic(v){this.musicOn=v;this.applyGains();},
  setMuted(v){this.muted=v;this.applyGains();},
  setSfxVol(v){this.sfxVol=v;this.applyGains();},
  setMusicVol(v){this.musicVol=v;this.applyGains();},
  setStyle(i){this.styleIdx=Math.max(0,Math.min(MUSIC_STYLES.length-1,i|0));this.musicIdx=0;if(this.ctx)this.musicNext=this.ctx.currentTime+0.05;},
  tone(f0,f1,dur,type,vol,t0,bus){if(!this.ctx||this.muted||(!bus&&!this.on))return;type=type||'sine';vol=vol||0.2;t0=t0||0;
    const t=this.ctx.currentTime+t0;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);
    if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(bus||this.sfxGain);o.start(t);o.stop(t+dur+0.03);},
  noise(dur,vol,freq,q,t0,bus,ftype){if(!this.ctx||this.muted||(!bus&&!this.on))return;t0=t0||0;
    const t=this.ctx.currentTime+t0;const n=Math.max(1,Math.floor(this.ctx.sampleRate*dur));const buf=this.ctx.createBuffer(1,n,this.ctx.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    const src=this.ctx.createBufferSource();src.buffer=buf;const f=this.ctx.createBiquadFilter();f.type=ftype||'bandpass';f.frequency.value=freq;f.Q.value=q;
    const g=this.ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(f);f.connect(g);g.connect(bus||this.sfxGain);src.start(t);src.stop(t+dur);},
  click(){this.tone(640,900,0.05,'sine',0.13);this.tone(1280,1400,0.025,'triangle',0.04);},
  engine(){this.noise(0.45,0.08,360,0.7,0,null,'lowpass');this.tone(78,155,0.42,'triangle',0.09);this.tone(110,220,0.35,'sine',0.06,0.04);},
  bump(){this.tone(145,58,0.16,'triangle',0.14);this.noise(0.1,0.11,240,1.1);this.tone(392,370,0.08,'triangle',0.08,0.02);this.tone(494,466,0.09,'sine',0.07,0.03);},
  pop(i){const pent=[0,2,4,7,9,12,14,16,19,21,24];const f=523.25*Math.pow(2,pent[i%pent.length]/12);this.tone(f,f*1.12,0.11,'sine',0.14);this.tone(f*2,f*2,0.07,'triangle',0.045);},
  leave(){this.tone(523.25,523.25,0.09,'triangle',0.12);this.tone(659.25,783.99,0.16,'triangle',0.13,0.07);this.engine();},
  coin(){this.tone(1318.5,1760,0.09,'sine',0.13);this.tone(1760,2637,0.18,'sine',0.11,0.06);this.tone(2637,2637,0.14,'triangle',0.05,0.08);},
  whoosh(){this.noise(0.42,0.12,820,0.55);},
  hook(){this.tone(560,940,0.06,'triangle',0.14);this.tone(1180,880,0.06,'sine',0.11,0.04);},
  chopper(){for(let i=0;i<11;i++)this.noise(0.065,0.075,165,1.3,i*0.14);this.tone(185,270,0.38,'sine',0.045);},
  unlock(){this.tone(587.3,880,0.15,'triangle',0.14);this.tone(880,1318.5,0.22,'sine',0.13,0.12);},
  win(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>{this.tone(f,f,0.28,'triangle',0.14,i*0.1);this.tone(f*1.5,f*1.5,0.2,'sine',0.05,i*0.1);});this.tone(1318.5,1318.5,0.5,'sine',0.13,0.42);},
  fail(){[392,349.2,293.7,246.9].forEach((f,i)=>this.tone(f,f*0.97,0.24,'triangle',0.11,i*0.16));},
  pluck(f,t,vol,type,dur){const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+(dur||0.38));o.connect(g);g.connect(this.musicFilter);o.start(t);o.stop(t+(dur||0.38)+0.05);},
  kick(t,vol){const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='sine';o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(42,t+0.12);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.14);o.connect(g);g.connect(this.musicFilter);o.start(t);o.stop(t+0.16);},
  startMusic(){if(this.musicTimer||!this.ctx)return;this.musicIdx=0;this.musicNext=this.ctx.currentTime+0.15;
    const sched=()=>{const st=MUSIC_STYLES[this.styleIdx]||MUSIC_STYLES[0];const step=60/st.bpm/2;
      if(this.muted||!this.musicOn){this.musicNext=Math.max(this.musicNext,this.ctx.currentTime+0.1);return;}
      while(this.musicNext<this.ctx.currentTime+0.28){
        const i=this.musicIdx,bar=Math.floor(i/16)%4,s=i%16,phrase=Math.floor(i/64)%2;const ch=st.chords[bar];
        const p=phrase?st.patB:st.pat;const noteF=st.base*2*Math.pow(2,ch[p[s]]/12);
        if(s%2===0||s===7||s===15)this.pluck(noteF,this.musicNext,0.28,st.wave,0.34);
        if(s===0){for(const iv of ch.slice(0,3))this.pluck(st.base*Math.pow(2,iv/12),this.musicNext,0.13,'sine',step*12);}
        if(s===0||s===8||(st.hat===2&&s===10))this.pluck(st.base/2*Math.pow(2,ch[0]/12),this.musicNext,0.38,'sine',0.55);
        if(s===0||(st.hat===2&&s===8))this.kick(this.musicNext,0.26);
        if(st.hat===2&&(s%4===2))this.noise(0.035,0.035,6200,1.5,this.musicNext-this.ctx.currentTime,this.musicFilter,'highpass');
        else if(st.hat===1&&(s===4||s===12))this.noise(0.04,0.025,4200,1.2,this.musicNext-this.ctx.currentTime,this.musicFilter,'highpass');
        this.musicNext+=step;this.musicIdx++;
      }};
    this.musicTimer=setInterval(sched,75);}
};

function main(){
const T=THREE;
/* ---------- constants ---------- */
const PALETTE=[0xe8463b,0xf58a1f,0x5ccf35,0x2f6fe4,0x7b3fe4,0xf26ac8,0x3fc8d8,0x8d97a3];
const VEH={car:{L:1.9,W:0.86,cap:4,rows:2},van:{L:2.85,W:0.86,cap:6,rows:3},bus:{L:3.8,W:0.9,cap:10,rows:5}};
const ROAD={z0:-1.4,z1:1.55,laneInW:-0.92,laneInE:0.05,laneOut:1.05};
const BAY={z0:-5.6,z1:-1.4,zc:-3.5,slotX0:-5.81,slotDX:1.66,nSlots:8,slotW:1.86,slotD:4.0,yaw:0.0875};
const QUEUE={gateX:-3.8,z:-6.9,sp:0.5,H:15,V:18};
const PSCALE=1.7, PSEAT=1.3;
const KVIS=QUEUE.H+QUEUE.V;
const LOT_Z0=2.75;
const UNLOCK_PRICE=120, BOOSTER_PRICE=100, VIP_PRICE=100, LEVEL_REWARD=50, TIME_RESCUE_PRICE=100;

/* ---------- save ---------- */
const DATA_KEY='sms_data', LEGACY_KEYS=['sms_save','srbs_save','bej_save'];
let save={level:1,maxLevel:1,coins:200,boosters:{vip:1,arrange:1,jumble:1,time:1},sound:true,music:true,muted:false,sfxVol:0.85,musicVol:0.55,musicStyle:0,onboarded:false};
function persist(){try{localStorage.setItem(DATA_KEY,JSON.stringify(save));}catch(e){}}
try{
  let raw=localStorage.getItem(DATA_KEY),migrated=false;
  if(!raw){for(const k of LEGACY_KEYS){raw=localStorage.getItem(k);if(raw){migrated=true;break;}}}
  const s=raw?JSON.parse(raw):null;
  if(s&&s.level){save=Object.assign(save,s);save.boosters=Object.assign({vip:1,arrange:1,jumble:1,time:1},s.boosters||{});if(s.onboarded===undefined&&s.level>1)save.onboarded=true;}
  if(migrated){persist();for(const k of LEGACY_KEYS)localStorage.removeItem(k);}
}catch(e){}

/* ---------- DOM ---------- */
const $=id=>document.getElementById(id);
const canvas=$('c'),hud=$('hud'),coinText=$('coinText'),coinPill=$('coinPill'),levelText=$('levelText'),timerBox=$('timerBox'),timerText=$('timerText');
const overlay=$('overlay'),dialogEl=$('dialog'),toastEl=$('toast'),handEl=$('hand'),vipBar=$('vipBar'),fadeEl=$('fade'),tutTip=$('tutTip');
function setLoad(p,msg){$('barFill').style.width=(p*100)+'%';if(msg)$('loadMsg').textContent=msg;}

/* ---------- renderer / scene ---------- */
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const syncDpr=()=>renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio||1,1),2));
const MAX_ANISO=Math.min(16,(renderer.capabilities&&renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():4)||4);
syncDpr();
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.setClearColor(0xdce7f5);
const scene=new T.Scene();
scene.fog=new T.Fog(0xdce7f5,75,190);
const camera=new T.PerspectiveCamera(42,1,2.5,180);
scene.add(new T.HemisphereLight(0xffffff,0xb9c5d6,1.5));
const sun=new T.DirectionalLight(0xffffff,2.3);sun.position.set(-9,22,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
{const sc=sun.shadow.camera;sc.left=-18;sc.right=18;sc.top=18;sc.bottom=-18;sc.near=1;sc.far=80;sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.04;sun.shadow.radius=2.5;}
sun.target.position.set(0,0,0);scene.add(sun,sun.target);

/* ---------- geometry helpers ---------- */
function xf(geo,x,y,z,rx,ry,rz){const m=new T.Matrix4();m.compose(new T.Vector3(x||0,y||0,z||0),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),new T.Vector3(1,1,1));geo.applyMatrix4(m);return geo;}
function merge(geos){const list=geos.map(g=>g.index?g.toNonIndexed():g);let n=0;for(const g of list){if(!g.attributes.normal)g.computeVertexNormals();n+=g.attributes.position.count;}const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;for(const g of list){pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count;}const out=new T.BufferGeometry();out.setAttribute('position',new T.BufferAttribute(pos,3));out.setAttribute('normal',new T.BufferAttribute(nor,3));return out;}
function roundedShape(w,d,r){
  const s=new T.Shape();const hw=w/2,hd=d/2,rr=Math.min(Math.max(0.001,r),hw-0.001,hd-0.001);
  s.moveTo(-hw+rr,-hd);s.lineTo(hw-rr,-hd);s.absarc(hw-rr,-hd+rr,rr,-Math.PI/2,0,false);s.lineTo(hw,hd-rr);s.absarc(hw-rr,hd-rr,rr,0,Math.PI/2,false);s.lineTo(-hw+rr,hd);s.absarc(-hw+rr,hd-rr,rr,Math.PI/2,Math.PI,false);s.lineTo(-hw,-hd+rr);s.absarc(-hw+rr,-hd+rr,rr,Math.PI,Math.PI*1.5,false);
  return s;
}
function roundedBoxGeo(w,h,d,r,bevel){bevel=bevel||0.03;const s=roundedShape(w-bevel*2,d-bevel*2,r-bevel);
  const g=new T.ExtrudeGeometry(s,{depth:h-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,-(h/2-bevel),0);return g;}
function roundedRimGeo(w,h,d,r,wall,bevel){
  bevel=bevel||0.015;const s=roundedShape(w-bevel*2,d-bevel*2,r-bevel);
  const iw=Math.max(0.05,(w-wall*2)/2),id=Math.max(0.05,(d-wall*2)/2),ir=Math.min(Math.max(0.01,r-wall*0.7),iw-0.005,id-0.005);
  const hp=new T.Path();
  hp.moveTo(-iw+ir,-id);hp.absarc(-iw+ir,-id+ir,ir,-Math.PI/2,Math.PI,true);hp.lineTo(-iw,id-ir);hp.absarc(-iw+ir,id-ir,ir,Math.PI,Math.PI/2,true);hp.lineTo(iw-ir,id);hp.absarc(iw-ir,id-ir,ir,Math.PI/2,0,true);hp.lineTo(iw,-id+ir);hp.absarc(iw-ir,-id+ir,ir,0,-Math.PI/2,true);hp.closePath();
  s.holes.push(hp);
  const g=new T.ExtrudeGeometry(s,{depth:h-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,-(h/2-bevel),0);return g;}
function boxGeo(w,h,d){return new T.BoxGeometry(w,h,d);}
function arrowGeo(len,wid,thick){thick=thick||0.025;const s=new T.Shape();const hl=len/2,hw=wid/2,stem=wid*0.34,head=Math.min(len*0.5,wid*0.95);
  s.moveTo(-stem,hl);s.lineTo(stem,hl);s.lineTo(stem,-hl+head);s.lineTo(hw,-hl+head);s.lineTo(0,-hl);s.lineTo(-hw,-hl+head);s.lineTo(-stem,-hl+head);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false});g.rotateX(-Math.PI/2);return g;}
function flatShape(pts2d,y){const s=new T.Shape();pts2d.forEach((p,i)=>{if(i===0)s.moveTo(p[0],-p[1]);else s.lineTo(p[0],-p[1]);});const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,y||0,0);return g;}

/* ---------- materials ---------- */
const M={
  glass:new T.MeshStandardMaterial({color:0x26303e,roughness:0.25,metalness:0.15}),
  tire:new T.MeshStandardMaterial({color:0x2b2e34,roughness:0.95}),
  white:new T.MeshStandardMaterial({color:0xf7f7f7,roughness:0.55}),
  tail:new T.MeshStandardMaterial({color:0xff4438,emissive:0x661108,roughness:0.45}),
  floor:new T.MeshStandardMaterial({color:0x3a3f47,roughness:0.95}),
  seat:new T.MeshStandardMaterial({color:0xf4f4f4,roughness:0.7}),
  ground:new T.MeshStandardMaterial({color:0xdce3ec,roughness:0.95}),
  road:new T.MeshStandardMaterial({color:0x515864,roughness:0.96}),
  grass:new T.MeshStandardMaterial({color:0x9bd952,roughness:0.98}),
  tree:new T.MeshStandardMaterial({color:0xbce277,roughness:0.9,flatShading:true}),
  tree2:new T.MeshStandardMaterial({color:0x8ec955,roughness:0.9,flatShading:true}),
  trunk:new T.MeshStandardMaterial({color:0x8f5a2b,roughness:1}),
  post:new T.MeshStandardMaterial({color:0xf4f6f8,roughness:0.8}),
  chain:new T.MeshStandardMaterial({color:0xe9edf1,roughness:0.6,metalness:0.1}),
  board:new T.MeshStandardMaterial({color:0x3b4049,roughness:0.9}),
  wood:new T.MeshStandardMaterial({color:0x8a5a2b,roughness:1}),
  bldg1:new T.MeshStandardMaterial({color:0xf3e7d3,roughness:0.95}),
  bldg2:new T.MeshStandardMaterial({color:0xd65a4b,roughness:0.95}),
  win:new T.MeshStandardMaterial({color:0x6fa6dc,roughness:0.3}),
  frame:new T.MeshStandardMaterial({color:0xf5f5f5,roughness:0.9}),
  roof:new T.MeshStandardMaterial({color:0x6b4a3a,roughness:1}),
  stripe:new T.MeshBasicMaterial({color:0xf4f7fb,transparent:true,opacity:0.78,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  shelter:new T.MeshStandardMaterial({color:0x3f88d6,roughness:0.45}),
  shelterGlass:new T.MeshStandardMaterial({color:0x9cd3ff,transparent:true,opacity:0.45,roughness:0.2}),
};
const colorMats={};function colorMat(hex){return colorMats[hex]||(colorMats[hex]=new T.MeshStandardMaterial({color:hex,roughness:0.72,metalness:0}));}

/* ---------- vehicle geometry cache ---------- */
const vehGeo={};
function buildVehGeo(type){
  if(vehGeo[type])return vehGeo[type];
  const S=VEH[type],L=S.L,W=S.W;const g={shell:[],top:[],glass:[],topGlass:[],white:[],tail:[],arrow:[],tire:[],floor:[],seats:[],rim:[]};
  const wheelR=type==='bus'?0.19:0.17,wheelW=0.14,wz=type==='car'?0.58:(type==='van'?0.95:1.35);
  for(const sx of[-1,1])for(const sz of[-1,1]){g.tire.push(xf(new T.CylinderGeometry(wheelR,wheelR,wheelW,12),sx*(W/2-0.04),wheelR,sz*wz,0,0,Math.PI/2));g.white.push(xf(new T.CylinderGeometry(wheelR*0.5,wheelR*0.5,wheelW+0.02,8),sx*(W/2-0.04),wheelR,sz*wz,0,0,Math.PI/2));}
  let shellTop,by=0.12,cockpitW,cockpitL,cockpitZ,rimH,rearZ,frontZ;
  if(type==='car'){
    const bh=0.36;shellTop=by+bh;g.shell.push(xf(roundedBoxGeo(W,bh,L,0.12),0,by+bh/2,0));
    const ch=0.32,cl=1.06,cz=-0.12;g.top.push(xf(roundedBoxGeo(W-0.16,ch,cl,0.1),0,shellTop+ch/2-0.01,cz));
    // Front grille + headlights, rear bumper + glowing taillights (visible both driving and parked)
    g.tire.push(xf(boxGeo(W-0.34,0.08,0.04),0,by+0.13,L/2+0.005));
    g.white.push(xf(boxGeo(0.16,0.09,0.04),0.26,by+0.25,L/2));g.white.push(xf(boxGeo(0.16,0.09,0.04),-0.26,by+0.25,L/2));
    g.tire.push(xf(boxGeo(W-0.34,0.06,0.03),0,by+0.11,-L/2-0.004));
    g.tail.push(xf(boxGeo(0.18,0.085,0.04),0.26,by+0.25,-L/2));g.tail.push(xf(boxGeo(0.18,0.085,0.04),-0.26,by+0.25,-L/2));
    // Driving roof windows (lift away when parked)
    g.topGlass.push(xf(boxGeo(W-0.3,0.2,0.05),0,shellTop+ch*0.55,cz+cl/2,0.35,0,0));
    g.topGlass.push(xf(boxGeo(W-0.3,0.2,0.05),0,shellTop+ch*0.55,cz-cl/2,-0.35,0,0));
    g.topGlass.push(xf(boxGeo(0.05,0.17,cl-0.32),(W-0.16)/2,shellTop+ch*0.55,cz));
    g.topGlass.push(xf(boxGeo(0.05,0.17,cl-0.32),-(W-0.16)/2,shellTop+ch*0.55,cz));
    g.arrow.push(xf(arrowGeo(0.86,0.52),0,shellTop+ch-0.012,cz));
    // Parked open-top convertible: keeps front hood open, angled front windshield + rounded cabin rim + rear deck trim
    cockpitW=W-0.10;cockpitL=1.14;cockpitZ=-0.16;rimH=0.17;
    const wsZ=cockpitZ+cockpitL/2-0.02,wsH=0.27;
    g.rim.push(xf(boxGeo(cockpitW-0.06,wsH,0.055),0,shellTop+wsH/2-0.01,wsZ,-0.35,0,0));
    g.glass.push(xf(boxGeo(cockpitW-0.15,wsH*0.76,0.03),0,shellTop+wsH*0.53,wsZ+0.02,-0.35,0,0));
    // Subtle rear roll-bar / rear deck glass strip
    const rwZ=cockpitZ-cockpitL/2+0.04,rwH=0.19;
    g.rim.push(xf(boxGeo(cockpitW-0.08,rwH,0.05),0,shellTop+rwH/2-0.01,rwZ,0.22,0,0));
    g.glass.push(xf(boxGeo(cockpitW-0.2,rwH*0.55,0.025),0,shellTop+rwH*0.55,rwZ-0.015,0.22,0,0));
    rearZ=-0.46;frontZ=0.14;
  }else if(type==='van'){
    const bh=0.42;shellTop=by+bh;g.shell.push(xf(roundedBoxGeo(W,bh,L,0.12),0,by+bh/2,0));
    const ch=0.38,cl=L-0.62,cz=-0.26;g.top.push(xf(roundedBoxGeo(W-0.06,ch,cl,0.1),0,shellTop+ch/2-0.01,cz));
    g.tire.push(xf(boxGeo(W-0.32,0.08,0.04),0,by+0.12,L/2+0.005));
    g.white.push(xf(boxGeo(0.18,0.1,0.04),0.27,by+0.28,L/2));g.white.push(xf(boxGeo(0.18,0.1,0.04),-0.27,by+0.28,L/2));
    g.tire.push(xf(boxGeo(W-0.32,0.06,0.03),0,by+0.11,-L/2-0.004));
    g.tail.push(xf(boxGeo(0.18,0.1,0.04),0.27,by+0.28,-L/2));g.tail.push(xf(boxGeo(0.18,0.1,0.04),-0.27,by+0.28,-L/2));
    g.topGlass.push(xf(boxGeo(W-0.26,0.24,0.05),0,shellTop+ch*0.55,cz+cl/2,0.3,0,0));
    g.topGlass.push(xf(boxGeo(W-0.3,0.2,0.05),0,shellTop+ch*0.55,cz-cl/2));
    g.topGlass.push(xf(boxGeo(0.05,0.2,cl-0.5),(W-0.06)/2,shellTop+ch*0.58,cz-0.05));
    g.topGlass.push(xf(boxGeo(0.05,0.2,cl-0.5),-(W-0.06)/2,shellTop+ch*0.58,cz-0.05));
    g.arrow.push(xf(arrowGeo(1.5,0.52),0,shellTop+ch-0.012,cz));
    cockpitW=W-0.06;cockpitL=L-0.66;cockpitZ=-0.26;rimH=0.19;
    const wsZ=cockpitZ+cockpitL/2-0.02,wsH=0.31;
    g.rim.push(xf(boxGeo(cockpitW-0.04,wsH,0.055),0,shellTop+wsH/2-0.01,wsZ,-0.28,0,0));
    g.glass.push(xf(boxGeo(cockpitW-0.14,wsH*0.76,0.03),0,shellTop+wsH*0.53,wsZ+0.02,-0.28,0,0));
    const rwZ=cockpitZ-cockpitL/2+0.03,rwH=0.22;
    g.rim.push(xf(boxGeo(cockpitW-0.06,rwH,0.05),0,shellTop+rwH/2-0.01,rwZ));
    g.glass.push(xf(boxGeo(cockpitW-0.18,rwH*0.55,0.025),0,shellTop+rwH*0.55,rwZ-0.015));
    rearZ=-1.00;frontZ=0.50;
  }else{
    const bh=0.46;shellTop=by+bh;g.shell.push(xf(roundedBoxGeo(W,bh,L,0.13),0,by+bh/2,0));
    const ch=0.44,cl=L-0.12;g.top.push(xf(roundedBoxGeo(W-0.04,ch,cl,0.12),0,shellTop+ch/2-0.01,0));
    g.tire.push(xf(boxGeo(W-0.3,0.08,0.04),0,by+0.13,L/2+0.005));
    g.white.push(xf(boxGeo(0.2,0.11,0.04),0.28,by+0.3,L/2));g.white.push(xf(boxGeo(0.2,0.11,0.04),-0.28,by+0.3,L/2));
    g.tire.push(xf(boxGeo(W-0.3,0.06,0.03),0,by+0.12,-L/2-0.004));
    g.tail.push(xf(boxGeo(0.2,0.11,0.04),0.28,by+0.3,-L/2));g.tail.push(xf(boxGeo(0.2,0.11,0.04),-0.28,by+0.3,-L/2));
    g.topGlass.push(xf(boxGeo(W-0.24,0.3,0.05),0,shellTop+ch*0.55,cl/2,0.15,0,0));
    g.topGlass.push(xf(boxGeo(W-0.24,0.28,0.05),0,shellTop+ch*0.55,-cl/2));
    g.topGlass.push(xf(boxGeo(0.05,0.24,cl-0.6),(W-0.04)/2,shellTop+ch*0.58,0));
    g.topGlass.push(xf(boxGeo(0.05,0.24,cl-0.6),-(W-0.04)/2,shellTop+ch*0.58,0));
    g.arrow.push(xf(arrowGeo(2.4,0.56),0,shellTop+ch-0.012,0));
    cockpitW=W-0.04;cockpitL=L-0.2;cockpitZ=-0.02;rimH=0.21;
    const wsZ=cockpitZ+cockpitL/2-0.02,wsH=0.33;
    g.rim.push(xf(boxGeo(cockpitW-0.04,wsH,0.055),0,shellTop+wsH/2-0.01,wsZ,-0.14,0,0));
    g.glass.push(xf(boxGeo(cockpitW-0.14,wsH*0.76,0.03),0,shellTop+wsH*0.53,wsZ+0.02,-0.14,0,0));
    const rwZ=cockpitZ-cockpitL/2+0.03,rwH=0.24;
    g.rim.push(xf(boxGeo(cockpitW-0.06,rwH,0.05),0,shellTop+rwH/2-0.01,rwZ));
    g.glass.push(xf(boxGeo(cockpitW-0.18,rwH*0.55,0.025),0,shellTop+rwH*0.55,rwZ-0.015));
    rearZ=-1.45;frontZ=1.35;
  }
  g.floor.push(xf(boxGeo(cockpitW-0.1,0.03,cockpitL-0.12),0,shellTop+0.01,cockpitZ));
  g.floor.push(xf(boxGeo(cockpitW-0.22,0.11,0.18),0,shellTop+0.065,cockpitZ+cockpitL/2-0.16));
  g.rim.push(xf(roundedRimGeo(cockpitW,rimH,cockpitL,0.11,0.075),0,shellTop+rimH/2-0.01,cockpitZ));
  const seats=[];const rows=S.rows;
  for(let r=0;r<rows;r++){const z=rows===1?rearZ:rearZ+(frontZ-rearZ)*r/(rows-1);for(const sx of[-1,1]){const x=sx*0.18;seats.push({x,z});g.seats.push(xf(boxGeo(0.25,0.06,0.25),x,shellTop+0.05,z));g.seats.push(xf(boxGeo(0.25,0.17,0.05),x,shellTop+0.125,z-0.11));}}
  const out={shellTop,L,W};for(const k in g)out[k]=merge(g[k]);out.seatPos=seats;
  vehGeo[type]=out;return out;
}
function makeVehicleMesh(type,hex){
  const G=buildVehGeo(type);const mat=colorMat(hex).clone();const grp=new T.Group();
  const shell=new T.Mesh(G.shell,mat),top=new T.Mesh(G.top,mat),topGlass=new T.Mesh(G.topGlass,M.glass),glass=new T.Mesh(G.glass,M.glass),white=new T.Mesh(G.white,M.white),tail=new T.Mesh(G.tail,M.tail),arrow=new T.Mesh(G.arrow,M.white),tire=new T.Mesh(G.tire,M.tire);
  const roof=new T.Group();roof.add(top,topGlass,arrow);
  const interior=new T.Group();interior.add(new T.Mesh(G.floor,M.floor),new T.Mesh(G.seats,M.seat),new T.Mesh(G.rim,mat),glass);interior.visible=false;
  [shell,top,topGlass,glass,white,tail,arrow,tire].forEach(m=>{m.castShadow=true;});
  const body=new T.Group();body.add(shell,roof,white,tail,tire,interior);grp.add(body);
  const hh=type==='car'?0.82:(type==='van'?0.94:1.06);const hit=new T.Mesh(new T.BoxGeometry(G.W+0.08,hh,G.L+0.08),new T.MeshBasicMaterial({visible:false}));hit.position.y=hh/2;grp.add(hit);
  return {group:grp,body,shell,roof,top,topGlass,glass,arrow,interior,hit,mat,seats:G.seatPos,shellTop:G.shellTop,L:G.L,W:G.W};
}

/* ---------- crowd (instanced passengers) ---------- */
const CROWD_CAP=140;
const crowd={body:null,legL:null,legR:null,free:[],list:[]};
const CROWD_HIDE=new T.Matrix4().compose(new T.Vector3(0,-999,0),new T.Quaternion(),new T.Vector3(0.0001,0.0001,0.0001));
(function buildCrowd(){
  const parts=[];parts.push(xf(new T.SphereGeometry(0.105,12,10),0,0.565,0));parts.push(xf(new T.CapsuleGeometry(0.095,0.2,4,10),0,0.33,0));
  parts.push(xf(new T.CapsuleGeometry(0.034,0.16,3,8),0.135,0.33,0,0,0,0.15));parts.push(xf(new T.CapsuleGeometry(0.034,0.16,3,8),-0.135,0.33,0,0,0,-0.15));
  const bodyGeo=merge(parts);const legGeo=merge([xf(new T.CapsuleGeometry(0.04,0.12,3,8),0,-0.1,0)]);
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:0.75});
  crowd.body=new T.InstancedMesh(bodyGeo,mat,CROWD_CAP);crowd.legL=new T.InstancedMesh(legGeo,mat,CROWD_CAP);crowd.legR=new T.InstancedMesh(legGeo,mat,CROWD_CAP);
  const white=new T.Color(0xffffff);
  for(const im of[crowd.body,crowd.legL,crowd.legR]){im.castShadow=true;im.frustumCulled=false;for(let i=0;i<CROWD_CAP;i++){im.setMatrixAt(i,CROWD_HIDE);im.setColorAt(i,white);}im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;scene.add(im);}
  for(let i=CROWD_CAP-1;i>=0;i--)crowd.free.push(i);
})();
const _m1=new T.Matrix4(),_m2=new T.Matrix4(),_m3=new T.Matrix4(),_v1=new T.Vector3(),_q1=new T.Quaternion(),_s1=new T.Vector3(),_c1=new T.Color();
function crowdAlloc(colorIdx){if(!crowd.free.length)return-1;const i=crowd.free.pop();_c1.setHex(PALETTE[colorIdx]);crowd.body.setColorAt(i,_c1);crowd.legL.setColorAt(i,_c1);crowd.legR.setColorAt(i,_c1);crowd.body.instanceColor.needsUpdate=crowd.legL.instanceColor.needsUpdate=crowd.legR.instanceColor.needsUpdate=true;return i;}
function crowdColor(i,colorIdx){_c1.setHex(PALETTE[colorIdx]);crowd.body.setColorAt(i,_c1);crowd.legL.setColorAt(i,_c1);crowd.legR.setColorAt(i,_c1);crowd.body.instanceColor.needsUpdate=crowd.legL.instanceColor.needsUpdate=crowd.legR.instanceColor.needsUpdate=true;}
function crowdFree(i){if(i<0)return;crowd.body.setMatrixAt(i,CROWD_HIDE);crowd.legL.setMatrixAt(i,CROWD_HIDE);crowd.legR.setMatrixAt(i,CROWD_HIDE);crowd.body.instanceMatrix.needsUpdate=crowd.legL.instanceMatrix.needsUpdate=crowd.legR.instanceMatrix.needsUpdate=true;if(crowd.free.indexOf(i)<0)crowd.free.push(i);}
function crowdSet(i,x,y,z,heading,scale,legA,legB){
  _q1.setFromAxisAngle(_v1.set(0,1,0),heading);_s1.set(scale,scale,scale);_m1.compose(_v1.set(x,y,z),_q1,_s1);crowd.body.setMatrixAt(i,_m1);
  _m2.makeRotationX(legA);_m2.setPosition(0.05,0.2,0);_m3.multiplyMatrices(_m1,_m2);crowd.legR.setMatrixAt(i,_m3);
  _m2.makeRotationX(legB);_m2.setPosition(-0.05,0.2,0);_m3.multiplyMatrices(_m1,_m2);crowd.legL.setMatrixAt(i,_m3);
}

/* ---------- canvas textures ---------- */
const FONT='"Lilita One","Arial Rounded MT Bold","Arial Black",sans-serif';
function paraPath(ctx,w,h,inset,skew){ctx.beginPath();ctx.moveTo(inset,inset);ctx.lineTo(w-inset-skew,inset);ctx.lineTo(w-inset,h-inset);ctx.lineTo(inset+skew,h-inset);ctx.closePath();}
function slotCanvas(kind){const c=document.createElement('canvas');const w=c.width=512,h=c.height=1024,inset=18,skew=83;const ctx=c.getContext('2d');const cx=y=>w/2+((y-h/2)/(h-2*inset))*skew;ctx.lineJoin='round';ctx.lineCap='round';
  if(kind==='open'){paraPath(ctx,w,h,inset,skew);ctx.fillStyle='rgba(15,20,30,0.22)';ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=20;ctx.stroke();}
  else if(kind==='locked'){paraPath(ctx,w,h,inset,skew);ctx.fillStyle='rgba(24,30,44,0.92)';ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=18;ctx.stroke();
    ctx.save();ctx.translate(cx(390),390);ctx.scale(1.62,1.62);ctx.fillStyle='#ffffff';ctx.strokeStyle='#ffffff';ctx.lineWidth=17;ctx.beginPath();ctx.arc(0,-30,38,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.roundRect?ctx.roundRect(-56,-26,112,92,15):ctx.rect(-56,-26,112,92);ctx.fill();ctx.fillStyle='#181e2c';ctx.beginPath();ctx.arc(0,15,13,0,Math.PI*2);ctx.fill();ctx.fillRect(-6.5,15,13,28);ctx.restore();
    const cy=676,tx=cx(cy);ctx.fillStyle='#ffd43a';ctx.beginPath();ctx.arc(tx-92,cy,34,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f5a60a';ctx.beginPath();ctx.arc(tx-92,cy,19,0,Math.PI*2);ctx.fill();
    ctx.font='bold 108px '+FONT;ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineWidth=14;ctx.strokeStyle='#0f172a';ctx.strokeText(String(UNLOCK_PRICE),tx-44,cy+4);ctx.fillStyle='#ffffff';ctx.fillText(String(UNLOCK_PRICE),tx-44,cy+4);}
  else{paraPath(ctx,w,h,inset,skew);ctx.fillStyle='rgba(255,210,31,0.1)';ctx.fill();ctx.strokeStyle='#ffd21f';ctx.lineWidth=18;ctx.setLineDash([44,28]);ctx.stroke();ctx.setLineDash([]);
    ctx.save();ctx.translate(cx(512),512);ctx.rotate(-0.28);ctx.font='bold 168px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=22;ctx.strokeStyle='#5c3300';ctx.strokeText('EXP',0,0);ctx.fillStyle='#ffe14d';ctx.fillText('EXP',0,0);ctx.restore();}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=MAX_ANISO;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;return tex;}
function softCircleTex(inner,outer){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');const g=ctx.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
function ringTex(){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');const g=ctx.createRadialGradient(64,64,10,64,64,62);g.addColorStop(0,'rgba(255,220,60,0.0)');g.addColorStop(0.55,'rgba(255,220,60,0.55)');g.addColorStop(0.8,'rgba(255,200,40,0.9)');g.addColorStop(1,'rgba(255,200,40,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}

/* ---------- environment & themes ---------- */
const THEMES=[
  {name:'Sunny Plaza',sky:0xdce7f5,fog:0xdce7f5,ground:0xdde4ee,road:0x515864,grass:0x9bd952,tree:0xbce277,tree2:0x8ec955,bldg1:0xf3e7d3,bldg2:0xd65a4b,roof:0x6b4a3a,shelter:0x3f88d6,sunCol:0xffffff,sunInt:2.3,hemiSky:0xffffff,hemiGnd:0xb9c5d6},
  {name:'Sunset Boulevard',sky:0xf6d5b8,fog:0xf6d5b8,ground:0xeadcc9,road:0x4b4954,grass:0xa3ba4a,tree:0xc8cc58,tree2:0x8ea83e,bldg1:0xf5d6b5,bldg2:0x348c84,roof:0x5c3e42,shelter:0xe87b35,sunCol:0xffe4bd,sunInt:2.4,hemiSky:0xfff1dc,hemiGnd:0xd4b59e},
  {name:'Sakura Terminal',sky:0xf4e1ea,fog:0xf4e1ea,ground:0xe8e0e8,road:0x524f5e,grass:0x8fd178,tree:0xf7a8c8,tree2:0xf28ab2,bldg1:0xfff3f0,bldg2:0xc96b8e,roof:0x5a465c,shelter:0xd95f94,sunCol:0xfff7fa,sunInt:2.25,hemiSky:0xfff5f9,hemiGnd:0xcfc0d4},
  {name:'Coastal Marina',sky:0xcde8f6,fog:0xcde8f6,ground:0xefe4cd,road:0x475666,grass:0x76cc8a,tree:0x8ee09c,tree2:0x5ab576,bldg1:0xf7f4ec,bldg2:0x3ba3b8,roof:0xc96846,shelter:0x2996b0,sunCol:0xfffdf5,sunInt:2.35,hemiSky:0xf4fbff,hemiGnd:0xbdd2dc}
];
function pavedTex(){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);
  ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillRect(2,2,60,60);ctx.fillRect(66,66,60,60);
  ctx.fillStyle='rgba(190,202,220,0.22)';ctx.fillRect(66,2,60,60);ctx.fillRect(2,66,60,60);
  ctx.strokeStyle='rgba(120,136,160,0.16)';ctx.lineWidth=2;
  ctx.strokeRect(0,0,128,128);ctx.beginPath();ctx.moveTo(64,0);ctx.lineTo(64,128);ctx.moveTo(0,64);ctx.lineTo(128,64);ctx.stroke();
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(92,92);t.anisotropy=MAX_ANISO;t.colorSpace=T.SRGBColorSpace;return t;
}
function applyTheme(n){
  const th=THEMES[Math.floor((Math.max(1,n)-1)/2)%THEMES.length];
  renderer.setClearColor(th.sky);
  if(scene.fog)scene.fog.color.setHex(th.fog);
  M.ground.color.setHex(th.ground);
  M.road.color.setHex(th.road);
  M.grass.color.setHex(th.grass);
  M.tree.color.setHex(th.tree);
  M.tree2.color.setHex(th.tree2);
  M.bldg1.color.setHex(th.bldg1);
  M.bldg2.color.setHex(th.bldg2);
  M.roof.color.setHex(th.roof);
  M.shelter.color.setHex(th.shelter);
  sun.color.setHex(th.sunCol);sun.intensity=th.sunInt;
  const hemi=scene.children.find(c=>c.isHemisphereLight);
  if(hemi){hemi.color.setHex(th.hemiSky);hemi.groundColor.setHex(th.hemiGnd);}
  fadeEl.style.background='#'+th.sky.toString(16).padStart(6,'0');
}
const env=new T.Group();scene.add(env);
const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=352;const signTex=new T.CanvasTexture(signCanvas);signTex.colorSpace=T.SRGBColorSpace;signTex.anisotropy=MAX_ANISO;let lastSignN=-1;
function drawSign(n){if(n===lastSignN)return;lastSignN=n;const ctx=signCanvas.getContext('2d');ctx.clearRect(0,0,512,352);ctx.fillStyle='#3b4049';ctx.fillRect(0,0,512,352);ctx.fillStyle='#ffd21f';ctx.font='bold 160px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n),256,122);ctx.fillStyle='#ffffff';ctx.font='bold 96px '+FONT;ctx.fillText('LEFT',256,262);signTex.needsUpdate=true;}
const slotMeshes=[];
function buildEnvironment(){
  M.ground.map=pavedTex();M.ground.needsUpdate=true;
  const ground=new T.Mesh(new T.PlaneGeometry(240,240),M.ground);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;env.add(ground);
  const road=new T.Mesh(new T.PlaneGeometry(240,ROAD.z1-ROAD.z0),M.road);road.rotation.x=-Math.PI/2;road.position.set(0,0.016,(ROAD.z0+ROAD.z1)/2);road.receiveShadow=true;env.add(road);
  // Dashed lane lines separating Westbound-In, Eastbound-In, and Exit lanes
  const dashGeos=[];
  for(let x=-64;x<=64;x+=2.6){
    dashGeos.push(xf(new T.PlaneGeometry(1.3,0.09),x,0.030,(ROAD.laneInW+ROAD.laneInE)/2,-Math.PI/2,0,0));
    dashGeos.push(xf(new T.PlaneGeometry(1.3,0.09),x,0.030,(ROAD.laneInE+ROAD.laneOut)/2,-Math.PI/2,0,0));
  }
  const dashMesh=new T.Mesh(merge(dashGeos),M.stripe);dashMesh.renderOrder=2;env.add(dashMesh);
  const bay=new T.Mesh(flatShape([[-8.5,-1.4],[8.5,-1.4],[7.1,-5.6],[-7.1,-5.6]],0.024),M.road);bay.receiveShadow=true;env.add(bay);
  const grass=new T.Mesh(new T.PlaneGeometry(240,112),M.grass);grass.rotation.x=-Math.PI/2;grass.position.set(0,0.008,-64);grass.receiveShadow=true;env.add(grass);
  for(let i=0;i<BAY.nSlots;i++){const kind=i===0?'vip':(i<=4?'open':'locked');const pl=new T.Mesh(new T.PlaneGeometry(BAY.slotW,BAY.slotD),new T.MeshBasicMaterial({map:slotCanvas(kind),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));pl.rotation.x=-Math.PI/2;pl.position.set(BAY.slotX0+i*BAY.slotDX,0.036,BAY.zc);pl.renderOrder=3;pl.userData.slot=i;env.add(pl);slotMeshes.push(pl);}
  const fenceParts=[];const fenceZ=-6.32,postX0=-1.6,postX1=4.4,step=1.0;const pts=[];for(let x=postX0;x<=postX1+0.01;x+=step)pts.push(x);
  for(const x of pts){fenceParts.push(xf(new T.CylinderGeometry(0.05,0.06,0.72,8),x,0.36,fenceZ));fenceParts.push(xf(new T.SphereGeometry(0.075,8,6),x,0.74,fenceZ));}
  const chainGeos=[];for(let i=0;i<pts.length-1;i++){const a=new T.Vector3(pts[i],0.68,fenceZ),b=new T.Vector3(pts[i+1],0.68,fenceZ),mid=new T.Vector3((pts[i]+pts[i+1])/2,0.42,fenceZ);chainGeos.push(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,mid,b),10,0.03,6,false));}
  const fence=new T.Mesh(merge(fenceParts),M.post);fence.castShadow=true;env.add(fence);const chain=new T.Mesh(merge(chainGeos),M.chain);chain.castShadow=true;env.add(chain);
  // Bus stop shelter canopy & bench behind the passenger queue
  const shPosts=merge([xf(boxGeo(0.12,1.65,0.12),-2.2,0.82,-8.05),xf(boxGeo(0.12,1.65,0.12),1.4,0.82,-8.05)]);
  const shM=new T.Mesh(shPosts,M.board);shM.castShadow=true;env.add(shM);
  const shRoof=new T.Mesh(roundedBoxGeo(4.2,0.14,1.3,0.06,0.02),M.shelter);shRoof.position.set(-0.4,1.72,-7.65);shRoof.rotation.x=0.08;shRoof.castShadow=true;env.add(shRoof);
  const shGlass=new T.Mesh(boxGeo(3.5,1.25,0.05),M.shelterGlass);shGlass.position.set(-0.4,0.95,-8.05);env.add(shGlass);
  const bench=new T.Mesh(boxGeo(2.4,0.12,0.44),M.wood);bench.position.set(-0.4,0.42,-7.75);bench.castShadow=true;env.add(bench);
  // Signboard
  const board=new T.Mesh(boxGeo(2.3,1.5,0.14),M.board);board.position.set(-5.3,1.95,-7.7);board.castShadow=true;env.add(board);
  const posts=new T.Mesh(merge([xf(boxGeo(0.16,1.3,0.16),-6.1,0.65,-7.7),xf(boxGeo(0.16,1.3,0.16),-4.5,0.65,-7.7)]),M.wood);posts.castShadow=true;env.add(posts);
  const face=new T.Mesh(new T.PlaneGeometry(2.16,1.38),new T.MeshBasicMaterial({map:signTex}));face.position.set(-5.3,1.95,-7.625);env.add(face);
  // Top treeline & buildings
  const treeGeo1=[],treeGeo2=[],trunkGeo=[];const treeAt=(x,z,s,alt)=>{const cone=xf(new T.ConeGeometry(0.42*s,1.15*s,7),x,0.3*s+0.575*s,z);(alt?treeGeo2:treeGeo1).push(cone);trunkGeo.push(xf(new T.CylinderGeometry(0.07*s,0.09*s,0.32*s,6),x,0.16*s,z));};
  const treeSpots=[[-12.6,-9.0],[-11.0,-9.4],[-9.4,-9.0],[-13.8,-10.6],[9.0,-9.1],[10.6,-9.6],[12.2,-9.1],[14.0,-10.4],[-1.2,-9.6],[0.4,-10.1],[6.4,-12.6],[-7.4,-12.4],[-16,-12.6],[16.6,-12.5],[-18.5,-9.5],[18.6,-9.8],[-5.0,-14.2],[13.4,-14.4],[21,-12.5],[-21,-12],[-24,-10.5],[24,-10.5]];
  treeSpots.forEach((p,i)=>treeAt(p[0],p[1],1.25+((i*7)%4)*0.15,i%3===1));
  const t1=new T.Mesh(merge(treeGeo1),M.tree);t1.castShadow=true;env.add(t1);const t2=new T.Mesh(merge(treeGeo2),M.tree2);t2.castShadow=true;env.add(t2);const tr=new T.Mesh(merge(trunkGeo),M.trunk);tr.castShadow=true;env.add(tr);
  const b1=new T.Mesh(boxGeo(5.6,3.0,3.2),M.bldg1);b1.position.set(-7.2,1.5,-13.4);b1.castShadow=true;b1.receiveShadow=true;env.add(b1);
  const b2=new T.Mesh(boxGeo(7.6,3.8,3.4),M.bldg2);b2.position.set(9.4,1.9,-13.6);b2.castShadow=true;b2.receiveShadow=true;env.add(b2);
  const b3=new T.Mesh(boxGeo(4.6,2.6,3),M.bldg1);b3.position.set(-0.6,1.3,-14.2);b3.castShadow=true;env.add(b3);
  const b4=new T.Mesh(boxGeo(5.2,3.4,3.2),M.bldg2);b4.position.set(-15.5,1.7,-13.8);b4.castShadow=true;env.add(b4);
  const b5=new T.Mesh(boxGeo(5.2,2.9,3.2),M.bldg1);b5.position.set(17.2,1.45,-14.0);b5.castShadow=true;env.add(b5);
  const r1=new T.Mesh(boxGeo(5.9,0.25,3.5),M.roof);r1.position.set(-7.2,3.1,-13.4);env.add(r1);const r2=new T.Mesh(boxGeo(7.9,0.25,3.7),M.roof);r2.position.set(9.4,3.9,-13.6);env.add(r2);const r3=new T.Mesh(boxGeo(4.9,0.25,3.3),M.roof);r3.position.set(-0.6,2.7,-14.2);env.add(r3);
  const r4=new T.Mesh(boxGeo(5.5,0.25,3.5),M.roof);r4.position.set(-15.5,3.5,-13.8);env.add(r4);const r5=new T.Mesh(boxGeo(5.5,0.25,3.5),M.roof);r5.position.set(17.2,3.0,-14.0);env.add(r5);
  const wins=[],frames=[];const addWin=(x,y,z,w,h,framed)=>{wins.push(xf(boxGeo(w,h,0.06),x,y,z));if(framed)frames.push(xf(boxGeo(w+0.16,h+0.16,0.03),x,y,z-0.02));};
  for(let i=0;i<4;i++){addWin(-9.1+i*1.25,0.95,-11.78,0.62,0.72,false);addWin(-9.1+i*1.25,2.05,-11.78,0.62,0.72,false);}
  for(let i=0;i<5;i++){for(let j=0;j<3;j++)addWin(6.5+i*1.45,0.8+j*1.1,-11.88,0.64,0.74,true);}
  for(let i=0;i<3;i++){addWin(-1.9+i*1.3,0.85,-12.68,0.6,0.7,false);addWin(-1.9+i*1.3,1.8,-12.68,0.6,0.7,false);}
  for(let i=0;i<3;i++){addWin(-17.1+i*1.5,1.1,-12.18,0.65,0.75,true);addWin(-17.1+i*1.5,2.2,-12.18,0.65,0.75,true);}
  for(let i=0;i<3;i++){addWin(15.6+i*1.5,1.0,-12.38,0.65,0.75,false);addWin(15.6+i*1.5,2.05,-12.38,0.65,0.75,false);}
  frames.push(xf(boxGeo(1.0,1.7,0.05),9.4,0.85,-11.86));
  env.add(new T.Mesh(merge(wins),M.win));env.add(new T.Mesh(merge(frames),M.frame));
  // Paved queue walkway & station entrance portal so waiting riders emerge from a building instead of empty grass
  const qx=QUEUE.gateX+(QUEUE.H-1)*QUEUE.sp;
  const qPath=new T.Mesh(new T.PlaneGeometry(1.4,9.6),new T.MeshStandardMaterial({color:0xdce3ee,roughness:0.95}));
  qPath.rotation.x=-Math.PI/2;qPath.position.set(qx,0.012,-12.8);qPath.receiveShadow=true;env.add(qPath);
  const stBody=new T.Mesh(merge([xf(boxGeo(1.45,2.3,2.2),qx-1.45,1.15,-16.8),xf(boxGeo(1.75,2.3,2.2),qx+1.6,1.15,-16.8),xf(boxGeo(4.8,0.85,2.2),qx+0.15,2.52,-16.8)]),M.bldg1);
  stBody.castShadow=true;stBody.receiveShadow=true;env.add(stBody);
  const stRoof=new T.Mesh(boxGeo(5.1,0.24,2.5),M.roof);stRoof.position.set(qx+0.15,3.05,-16.8);env.add(stRoof);
  const stAwning=new T.Mesh(roundedBoxGeo(2.3,0.14,0.95,0.05,0.02),M.shelter);stAwning.position.set(qx,2.08,-15.35);stAwning.rotation.x=0.1;stAwning.castShadow=true;env.add(stAwning);
  const stDoor=new T.Mesh(boxGeo(1.65,2.05,0.35),M.tire);stDoor.position.set(qx,1.02,-17.65);env.add(stDoor);
  const padBorder=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:0xf2f4f7,roughness:1}));padBorder.rotation.x=-Math.PI/2;padBorder.position.y=0.012;padBorder.receiveShadow=true;env.add(padBorder);
  const lotPad=new T.Mesh(new T.PlaneGeometry(1,1),M.road);lotPad.rotation.x=-Math.PI/2;lotPad.position.y=0.024;lotPad.receiveShadow=true;env.add(lotPad);env.userData.pad=lotPad;env.userData.padBorder=padBorder;
  const curbMat=new T.MeshStandardMaterial({color:0xebeef4,roughness:1});
  const curbL=new T.Mesh(new T.PlaneGeometry(111.5,0.14),curbMat);curbL.rotation.x=-Math.PI/2;curbL.position.set(-64.25,0.019,ROAD.z0-0.07);env.add(curbL);
  const curbR=curbL.clone();curbR.position.x=64.25;env.add(curbR);
  const curb2=new T.Mesh(new T.PlaneGeometry(240,0.14),curbMat);curb2.rotation.x=-Math.PI/2;curb2.position.set(0,0.019,ROAD.z1+0.07);env.add(curb2);
  // Foreground park border below the bottom turn lane (positioned dynamically in startLevel)
  const fgPark=new T.Group();
  const fgCurb=new T.Mesh(new T.PlaneGeometry(240,0.18),curbMat);fgCurb.rotation.x=-Math.PI/2;fgCurb.position.set(0,0.019,0.09);fgPark.add(fgCurb);
  const fgGrass=new T.Mesh(new T.PlaneGeometry(240,112),M.grass);fgGrass.rotation.x=-Math.PI/2;fgGrass.position.set(0,0.008,56.18);fgGrass.receiveShadow=true;fgPark.add(fgGrass);
  const fgT1=[],fgT2=[],fgTr=[];
  [[-6.2,1.6],[-8.6,2.1],[-11.4,1.5],[6.2,1.6],[8.6,2.1],[11.4,1.5],[-4.8,3.6],[4.8,3.6]].forEach((p,i)=>{
    const s=1.05+(i%3)*0.16;(i%2?fgT2:fgT1).push(xf(new T.ConeGeometry(0.38*s,1.0*s,7),p[0],0.26*s+0.5*s,p[1]));
    fgTr.push(xf(new T.CylinderGeometry(0.06*s,0.08*s,0.28*s,6),p[0],0.14*s,p[1]));
  });
  const ft1=new T.Mesh(merge(fgT1),M.tree),ft2=new T.Mesh(merge(fgT2),M.tree2),ftr=new T.Mesh(merge(fgTr),M.trunk);
  ft1.castShadow=ft2.castShadow=ftr.castShadow=true;fgPark.add(ft1,ft2,ftr);
  env.add(fgPark);env.userData.fgPark=fgPark;
}
const heli={group:new T.Group(),body:new T.Group(),rotor:null,tailRotor:null,cable:null,hook:null,beacon:null,veh:null,departT:-1,depart0:{x:0,y:0,z:0,h:0}};
(function buildHeli(){
  const g=heli.group,b=heli.body;b.rotation.order='YXZ';g.visible=false;scene.add(g);g.add(b);
  const hullMat=new T.MeshStandardMaterial({color:0xff9d1c,roughness:0.36,metalness:0.08});
  const fuse=new T.Mesh(merge([xf(roundedBoxGeo(0.98,0.74,1.86,0.26,0.04),0,0,0),xf(boxGeo(0.24,0.24,1.45),0,0.14,-1.44)]),hullMat);
  const tailFin=new T.Mesh(boxGeo(0.11,0.58,0.38),M.white);tailFin.position.set(0,0.36,-2.14);
  const cab=new T.Mesh(roundedBoxGeo(0.86,0.44,0.8,0.18,0.02),M.glass);cab.position.set(0,0.09,0.46);
  const stripe=new T.Mesh(boxGeo(1.01,0.12,1.12),M.white);stripe.position.set(0,-0.07,-0.12);
  const skids=new T.Mesh(merge([xf(boxGeo(0.08,0.06,1.68),0.46,-0.52,0.05),xf(boxGeo(0.08,0.06,1.68),-0.46,-0.52,0.05),xf(boxGeo(0.06,0.24,0.06),0.46,-0.4,0.42),xf(boxGeo(0.06,0.24,0.06),-0.46,-0.4,0.42),xf(boxGeo(0.06,0.24,0.06),0.46,-0.4,-0.36),xf(boxGeo(0.06,0.24,0.06),-0.46,-0.4,-0.36)]),M.tire);
  const hub=new T.Mesh(new T.CylinderGeometry(0.13,0.15,0.18,10),M.board);hub.position.set(0,0.45,0.02);
  const rotor=new T.Group();rotor.position.set(0,0.53,0.02);
  const blades=new T.Mesh(merge([xf(boxGeo(3.2,0.03,0.16),0,0,0),xf(boxGeo(0.16,0.03,3.2),0,0,0)]),M.white);
  const tips=new T.Mesh(merge([xf(boxGeo(0.28,0.034,0.17),1.48,0,0),xf(boxGeo(0.28,0.034,0.17),-1.48,0,0),xf(boxGeo(0.17,0.034,0.28),0,0,1.48),xf(boxGeo(0.17,0.034,0.28),0,0,-1.48)]),M.tail);
  const blurDisc=new T.Mesh(new T.CylinderGeometry(1.62,1.62,0.014,24),new T.MeshBasicMaterial({color:0xeaf4ff,transparent:true,opacity:0.2,depthWrite:false}));
  rotor.add(blades,tips,blurDisc);
  const tailRotor=new T.Mesh(merge([xf(boxGeo(0.02,0.72,0.09),0,0,0),xf(boxGeo(0.02,0.09,0.72),0,0,0)]),M.white);
  tailRotor.position.set(0.11,0.42,-2.14);
  const beaconMat=new T.MeshBasicMaterial({color:0xff4438});
  const beacon=new T.Mesh(new T.SphereGeometry(0.085,8,6),beaconMat);beacon.position.set(0,0.42,-0.62);
  [fuse,tailFin,cab,skids,blades].forEach(m=>{m.castShadow=true;});
  b.add(fuse,tailFin,cab,stripe,skids,hub,rotor,tailRotor,beacon);
  const cabGeo=new T.CylinderGeometry(0.032,0.032,1,6);cabGeo.translate(0,-0.5,0);
  const cable=new T.Mesh(cabGeo,M.board);cable.position.set(0,-0.35,0);
  const hook=new T.Mesh(merge([xf(boxGeo(0.64,0.09,0.42),0,0,0),xf(boxGeo(0.72,0.08,0.12),0,-0.05,0.16),xf(boxGeo(0.72,0.08,0.12),0,-0.05,-0.16)]),M.tail);
  hook.castShadow=true;
  g.add(cable,hook);
  heli.rotor=rotor;heli.tailRotor=tailRotor;heli.cable=cable;heli.hook=hook;heli.beacon=beacon;heli.hullMat=hullMat;
})();
function updateHeli(dt){
  if(!heli.group.visible)return;
  heli.rotor.rotation.y+=dt*28;heli.tailRotor.rotation.x+=dt*36;
  if(heli.beacon)heli.beacon.visible=Math.sin(gameTime*18)>0;
  if(heli.departT>=0){
    heli.departT+=dt;const u=Math.min(1,heli.departT/0.55);const k=u*u;
    heli.group.position.set(heli.depart0.x-5.4*k,heli.depart0.y+10.2*k,heli.depart0.z-5.4*k);
    heli.body.rotation.set(0.24*k,heli.depart0.h+0.45*k,-0.2*k);
    if(u>=1){heli.group.visible=false;heli.departT=-1;}
  }
}
function setSlotKind(i,kind){const pl=slotMeshes[i];pl.material.map.dispose();pl.material.map=slotCanvas(kind);pl.material.needsUpdate=true;}
function refreshTextTextures(){drawSign(Math.max(0,lastSignN));for(let i=0;i<BAY.nSlots;i++)setSlotKind(i,i===0?'vip':(slots[i-1]&&slots[i-1].locked?'locked':'open'));}

/* ---------- effects: dust + tap rings ---------- */
const dustTex=softCircleTex('rgba(255,255,255,0.85)','rgba(255,255,255,0)');
const dustPool=[];for(let i=0;i<70;i++){const s=new T.Sprite(new T.SpriteMaterial({map:dustTex,transparent:true,opacity:0,depthWrite:false}));s.visible=false;scene.add(s);dustPool.push({s,t:0,life:0});}
function spawnDust(x,z,scale){for(const d of dustPool){if(!d.s.visible){d.s.visible=true;d.t=0;d.life=0.65+Math.random()*0.25;d.s.position.set(x+(Math.random()-0.5)*0.4,0.12+Math.random()*0.1,z+(Math.random()-0.5)*0.4);d.base=scale||0.5;return;}}}
const ringT=ringTex();const ringPool=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:ringT,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=5;scene.add(m);ringPool.push({m,t:0});}
function spawnRing(x,z){for(const r of ringPool){if(!r.m.visible){r.m.visible=true;r.t=0;r.m.position.set(x,0.045,z);return;}}}
function updateFx(dt){for(const d of dustPool){if(!d.s.visible)continue;d.t+=dt;const k=d.t/d.life;if(k>=1){d.s.visible=false;continue;}const sc=d.base*(0.5+k*1.4);d.s.scale.set(sc,sc,1);d.s.material.opacity=0.6*(1-k);d.s.position.y+=dt*0.25;}
  for(const r of ringPool){if(!r.m.visible)continue;r.t+=dt*2.6;if(r.t>=1){r.m.visible=false;continue;}const sc=0.5+r.t*1.5;r.m.scale.set(sc,sc,1);r.m.material.opacity=0.9*(1-r.t);}}

/* ---------- paths ---------- */
function fillet(pts,r){const src=[pts[0]];for(let i=1;i<pts.length;i++){const pr=src[src.length-1];if(Math.hypot(pts[i].x-pr.x,pts[i].z-pr.z)>1e-4)src.push(pts[i]);}if(src.length<3)return src;const out=[src[0]];for(let i=1;i<src.length-1;i++){const A=src[i-1],P=src[i],B=src[i+1];const la=Math.hypot(P.x-A.x,P.z-A.z),lb=Math.hypot(B.x-P.x,B.z-P.z);const d=Math.min(r,la*0.5,lb*0.5);if(d<0.05){out.push(P);continue;}const p0={x:P.x+(A.x-P.x)/la*d,z:P.z+(A.z-P.z)/la*d},p2={x:P.x+(B.x-P.x)/lb*d,z:P.z+(B.z-P.z)/lb*d};for(let k=0;k<=8;k++){const t=k/8,mt=1-t;out.push({x:mt*mt*p0.x+2*mt*t*P.x+t*t*p2.x,z:mt*mt*p0.z+2*mt*t*P.z+t*t*p2.z});}}out.push(src[src.length-1]);return out;}
function bezierPts(p0,c,p2,n){n=n||18;const out=[];for(let k=0;k<=n;k++){const t=k/n,mt=1-t;out.push({x:mt*mt*p0.x+2*mt*t*c.x+t*t*p2.x,z:mt*mt*p0.z+2*mt*t*c.z+t*t*p2.z});}return out;}
function polyline(pts){const cum=[0];const clean=[pts[0]];for(let i=1;i<pts.length;i++){const p=clean[clean.length-1];const l=Math.hypot(pts[i].x-p.x,pts[i].z-p.z);if(l<1e-6)continue;clean.push(pts[i]);cum.push(cum[cum.length-1]+l);}return {pts:clean,cum,total:cum[cum.length-1]};}
function samplePoly(pl,d,out){const pts=pl.pts,cum=pl.cum;const n=pts.length;if(n<2){out.x=pts[0].x;out.z=pts[0].z;out.dx=0;out.dz=1;return;}
  let i=0;if(d>=pl.total){i=n-2;}else{let lo=0,hi=n-2;while(lo<hi){const mid=(lo+hi+1)>>1;if(cum[mid]<=d)lo=mid;else hi=mid-1;}i=lo;}
  const a=pts[i],b=pts[i+1],segL=cum[i+1]-cum[i];const t=Math.max(0,Math.min(1,(d-cum[i])/segL));out.x=a.x+(b.x-a.x)*t;out.z=a.z+(b.z-a.z)*t;out.dx=(b.x-a.x)/segL;out.dz=(b.z-a.z)/segL;}
class Runner{constructor(pl,o){this.pl=pl;this.d=0;this.v=o.v0||0;this.vmax=o.vmax;this.acc=o.acc||8;this.dec=o.dec||9;this.reverse=!!o.reverse;this.endSpeed=o.endSpeed||0;this.done=false;}
  step(dt,out,vmaxCap){const rem=this.pl.total-this.d;const vAllowed=Math.max(this.endSpeed,Math.sqrt(2*this.dec*Math.max(0,rem)));const cap=vmaxCap!==undefined?Math.min(this.vmax,vmaxCap):this.vmax;const target=Math.min(cap,vAllowed);if(this.v>target)this.v=Math.max(target,this.v-this.dec*1.6*dt);else this.v=Math.min(target,this.v+this.acc*dt);this.d+=this.v*dt;if(this.d>=this.pl.total){this.d=this.pl.total;this.done=true;}samplePoly(this.pl,this.d,out);if(this.reverse){out.dx=-out.dx;out.dz=-out.dz;}return this.done;}}
function lerpAngle(a,b,t){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*t;}
const DIR_HEADING={N:Math.PI,S:0,E:Math.PI/2,W:-Math.PI/2};

/* ---------- game state ---------- */
let lot=null,vehicles=[],vehById={},occ=null,queue=[],qPass=[],walkers=[],slots=[],vipSlot=null,lockedCount=3;
let level=save.level,coins=save.coins,boosters=save.boosters;
let phase='loading';// loading|play|dialog|won|lost
let hintCheck=0,tutTaps=0,settingsOpen=false,startHandler=null;
let paused=false,timeLeft=0,timed=false,boardTimer=0,popCount=0,winTimer=-1,hintTimer=0,hintVeh=null,vipMode=false,leftCount=0,totalQueue=1,firstTapDone=false,levelMoves=0,usedExtraSpot=false,tutStep=0,tutHideT=0,autoPlay=false,autoCooldown=0;
function markMove(){levelMoves++;$('btnRestart').classList.remove('off');}
function setTut(txt){if(txt){tutTip.textContent=txt;tutTip.classList.remove('hidden');}else tutTip.classList.add('hidden');}
const raycaster=new T.Raycaster();const ndc=new T.Vector2();const groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
const vehGroup=new T.Group();scene.add(vehGroup);

function cellCenter(c,r){return {x:c-(lot.b.c0+lot.b.c1)/2,z:LOT_Z0+(r-lot.b.r0)};}
function lotBounds(){return {x0:-lot.W/2,x1:lot.W/2,z0:LOT_Z0-0.5,z1:LOT_Z0-0.5+lot.H};}
function vehCenter(v){let x=0,z=0;for(const cl of v.cells){const p=cellCenter(cl[0],cl[1]);x+=p.x;z+=p.z;}return {x:x/v.cells.length,z:z/v.cells.length};}
function isFree(v){return pathIds(v,occ,lot.C,lot.R).length===0;}
function removeFromGrid(v){for(const cl of v.cells)if(occ[cl[1]*lot.C+cl[0]]===v.id)occ[cl[1]*lot.C+cl[0]]=-1;}

function clearLevel(){
  for(const v of vehicles){vehGroup.remove(v.group);v.mat.dispose();v.pass=[];}
  vehicles=[];vehById={};qPass=[];walkers=[];
  crowd.free.length=0;
  for(let i=0;i<CROWD_CAP;i++){
    crowd.body.setMatrixAt(i,CROWD_HIDE);crowd.legL.setMatrixAt(i,CROWD_HIDE);crowd.legR.setMatrixAt(i,CROWD_HIDE);
    crowd.free.push(CROWD_CAP-1-i);
  }
  crowd.body.instanceMatrix.needsUpdate=crowd.legL.instanceMatrix.needsUpdate=crowd.legR.instanceMatrix.needsUpdate=true;
  for(const d of dustPool)d.s.visible=false;for(const r of ringPool)r.m.visible=false;
  heli.group.visible=false;heli.departT=-1;heli.veh=null;
  usedExtraSpot=false;tutStep=0;tutHideT=0;hideHand();setTut('');
}
function startLevel(n,opts){
  opts=opts||{};clearLevel();level=n;save.level=n;save.maxLevel=Math.max(save.maxLevel||1,n);persist();
  lot=generateLevel(n);occ=lot.occ;queue=lot.queue.slice();
  timed=lot.p.timed;timeLeft=lot.p.timeLimit;popCount=0;winTimer=-1;boardTimer=0;hintTimer=0;hideHand();vipMode=false;levelMoves=0;usedExtraSpot=false;tutStep=0;tutHideT=0;setTut('');$('btnRestart').classList.add('off');vipBar.classList.add('hidden');
  slots=[];for(let i=1;i<=7;i++)slots.push({i,x:BAY.slotX0+i*BAY.slotDX,vehicle:null,locked:i>4});lockedCount=3;vipSlot={i:0,x:BAY.slotX0,vehicle:null,vip:true};
  for(let i=1;i<=7;i++)setSlotKind(i,i<=4?'open':'locked');
  for(const lv of lot.vehicles){const S=VEH[lv.type];const mesh=makeVehicleMesh(lv.type,PALETTE[lv.color]);const c=vehCenter(lv);
    const v={id:lv.id,type:lv.type,cap:lv.cap,color:lv.color,dir:lv.dir,cells:lv.cells,x:c.x,z:c.z,y:0,heading:DIR_HEADING[lv.dir],state:'lot',slot:null,reserved:0,seated:0,runners:[],group:mesh.group,mesh,mat:mesh.mat,flashT:0,nudgeT:0,leaveT:-1,dustT:0,lean:0,lastV:0,popT:0,roofT:-1,jit:(Math.random()-0.5)*0.03};
    v.group.position.set(v.x,0,v.z);v.group.rotation.y=v.heading+v.jit;v.group.userData.v=v;vehGroup.add(v.group);vehicles.push(v);vehById[v.id]=v;}
  applyTheme(n);
  {const B=lotBounds();const pad=env.userData.pad,pb=env.userData.padBorder;const pz0=Math.max(ROAD.z1+0.12,B.z0-0.55),pz1=B.z1+0.36;pad.scale.set(lot.W+0.56,pz1-pz0,1);pad.position.set(0,0.024,(pz0+pz1)/2);const bz1=B.z1+0.47;pb.scale.set(lot.W+0.78,bz1-pz0,1);pb.position.set(0,0.012,(pz0+bz1)/2);if(env.userData.fgPark)env.userData.fgPark.position.z=B.z1+3.05;}
  leftCount=queue.length;totalQueue=Math.max(1,leftCount);drawSign(leftCount);if($('progFill'))$('progFill').style.width='0%';
  for(let i=0;i<Math.min(KVIS,queue.length);i++)spawnQueuePassenger(i,true);
  levelText.textContent='Level '+n;levelText.classList.remove('pop');void levelText.offsetWidth;levelText.classList.add('pop');
  timerBox.classList.toggle('hidden',!timed);updateTimer();updateBoosterUI();updateCoins(false);
  fitCamera();phase='play';paused=false;
  if(n===1&&!firstTapDone)hintTimer=100;
  if(n===1&&!save.onboarded){tutStep=1;setTut('Tap the pointed ride to park it');}
}
function queuePoint(i){if(i<QUEUE.H)return {x:QUEUE.gateX+i*QUEUE.sp,z:QUEUE.z,h:-Math.PI/2};const j=i-QUEUE.H+1;return {x:QUEUE.gateX+(QUEUE.H-1)*QUEUE.sp,z:QUEUE.z-j*QUEUE.sp,h:0};}
function spawnQueuePassenger(qi,instant){const idx=crowdAlloc(queue[qi]);if(idx<0)return;const sp=queuePoint(instant?qi:KVIS+1);const p={idx,color:queue[qi],x:sp.x,z:sp.z,y:0,heading:queuePoint(qi).h,state:'queue',qi,phase:Math.random()*6,moving:false,hopT:0};qPass.push(p);}

/* ---------- vehicles behaviour ---------- */
function slotPos(s){return {x:s.x,z:BAY.zc};}
function buildExitRunners(v,slot){
  const L=v.mesh.L;const B=lotBounds();const bx0=B.x0,bx1=B.x1,bz0=B.z0,bz1=B.z1;const pts=[{x:v.x,z:v.z}];let enterX;
  if(v.dir==='N'){enterX=v.x;}
  else if(v.dir==='S'){const ez=Math.max(bz1+L/2+0.72,v.z+0.4);pts.push({x:v.x,z:ez});const sx=v.x<0?bx0-1.45:bx1+1.45;pts.push({x:sx,z:ez});enterX=sx;}
  else if(v.dir==='E'){const ex=Math.max(bx1+L/2+0.72,v.x+0.4);pts.push({x:ex,z:v.z});enterX=ex;}
  else{const ex=Math.min(bx0-L/2-0.72,v.x-0.4);pts.push({x:ex,z:v.z});enterX=ex;}
  const fromLeft=enterX<slot.x;const sgn=fromLeft?1:-1;const inZ=fromLeft?ROAD.laneInE:ROAD.laneInW;
  pts.push({x:enterX,z:inZ});
  const A={x:slot.x+sgn*1.8,z:inZ};pts.push(A);
  const sp=slotPos(slot);const rev=bezierPts(A,{x:sp.x+sgn*0.12,z:inZ-0.65},sp,20);
  return [new Runner(polyline(fillet(pts,v.dir==='N'?0.55:0.65)),{vmax:9.5,acc:10,dec:10}),new Runner(polyline(rev),{vmax:4.2,acc:6,dec:7,reverse:true})];
}
function buildLeaveRunner(v){const sp={x:v.x,z:v.z};const pts=bezierPts(sp,{x:sp.x+0.15,z:ROAD.laneOut},{x:sp.x+2.8,z:ROAD.laneOut},16);pts.push({x:70,z:ROAD.laneOut});return new Runner(polyline(pts),{vmax:9.5,acc:12,dec:200,endSpeed:9.5});}
function dispatch(v){
  if(v.state!=='lot'&&v.state!=='nudge')return;
  const slot=slots.find(s=>!s.locked&&!s.vehicle);
  if(!slot){nudge(v);toast('No free parking slot!');Sfx.bump();return;}
  v.nudgeT=0;v.flashT=0;v.mat.emissive.setHex(0x000000);
  slot.vehicle=v;v.slot=slot;removeFromGrid(v);markMove();v.state='drive';v.phaseName='toBay';v.runners=buildExitRunners(v,slot);v.runner=v.runners[0];Sfx.engine();
  hideHand();hintTimer=(level===1&&++tutTaps<4)?5.0:0;firstTapDone=true;
  if(tutStep===1){tutStep=2;tutHideT=3.8;setTut('Matching-color riders hop in automatically!');save.onboarded=true;persist();}
}
function nudge(v){v.state='nudge';v.nudgeT=0;v.flashT=0.42;}
function airlift(v){if(vipSlot.vehicle)return;v.nudgeT=0;v.flashT=0;v.mat.emissive.setHex(0x000000);vipSlot.vehicle=v;v.slot=vipSlot;removeFromGrid(v);markMove();v.state='airlift';v.airT=0;v.hooked=false;v.air0={x:v.x,z:v.z,h:v.heading};if(heli.hullMat)heli.hullMat.color.setHex(PALETTE[v.color]);heli.veh=v;heli.departT=-1;heli.group.visible=true;heli.cable.visible=true;heli.hook.visible=true;Sfx.chopper();}
function parkVehicle(v){v.state='parked';v.x=v.slot.x;v.z=BAY.zc;v.y=0;v.heading=BAY.yaw;v.mesh.interior.visible=true;v.roofT=0.26;v.popT=0.28;spawnDust(v.x,v.z+v.mesh.L/2,0.6);checkDeadlock();}
function canLeaveBay(v){for(const o of vehicles){if(o===v||o.state!=='drive'||o.phaseName!=='leaving')continue;if(o.z>-2.8&&o.x>=v.x-(v.mesh.W+o.mesh.L)*0.5-5.8&&o.x<=v.x+(v.mesh.L+o.mesh.L)*0.5+1.4)return false;if(o.z<1.3&&Math.abs(o.x-v.x)<(v.mesh.W+o.mesh.W)*0.5+1.2)return false;}return true;}
function vehicleFull(v){v.leaveT=0.22;}
function startLeaving(v){if(v.slot){v.slot.vehicle=null;}v.slot=null;v.state='drive';v.phaseName='leaving';v.runners=[buildLeaveRunner(v)];v.runner=v.runners[0];Sfx.leave();checkDeadlock();checkWin();}
function despawn(v){v.state='gone';vehGroup.remove(v.group);for(const p of v.pass||[]){const wi=walkers.indexOf(p);if(wi>=0)walkers.splice(wi,1);crowdFree(p.idx);}v.pass=[];}
const _out={x:0,z:0,dx:0,dz:1};
function updateVehicle(v,dt){
  if(v.flashT>0){v.flashT-=dt;v.mat.emissive.setHex(v.flashT>0?(Math.sin(v.flashT*26)>0?0xa03838:0x220808):0x000000);}
  if(v.popT>0){v.popT-=dt;const k=Math.max(0,v.popT/0.35);const s=1+Math.sin(k*Math.PI)*0.12;v.group.scale.set(s,s,s);if(v.popT<=0)v.group.scale.set(1,1,1);}
  if(v.roofT>0){v.roofT-=dt;const k=1-Math.max(0,v.roofT/0.26);const sc=Math.max(0.001,1-k*k);v.mesh.roof.position.y=k*0.42;v.mesh.roof.scale.set(sc,sc,sc);if(v.roofT<=0){v.mesh.roof.visible=false;v.roofT=-1;}}
  if(v.state==='lot'){v.group.position.set(v.x,0,v.z);return;}
  if(v.state==='nudge'){v.nudgeT+=dt;const k=v.nudgeT/0.32;const off=k<1?Math.sin(k*Math.PI)*0.22:0;const d=DIRV[v.dir];v.group.position.set(v.x+d[0]*off,0,v.z+d[1]*off);if(k>=1){v.state='lot';}return;}
  if(v.state==='airlift'){v.airT+=dt;const t=v.airT;const sp=slotPos(v.slot);const roofH=v.type==='car'?0.76:(v.type==='van'?0.9:1.02);const dropH=1.55;let x=v.air0.x,z=v.air0.z,y=0,h=v.air0.h,hx=x,hz=z,hy=roofH+dropH+0.35,hh=h,tilt=0,bank=0,swing=0,clen=dropH;
    const ease=u=>u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    if(t<0.42){const k=ease(t/0.42);hx=v.air0.x+6.0*(1-k);hz=v.air0.z-4.8*(1-k);hy=(roofH+dropH+0.35)+9.6*(1-k);hh=lerpAngle(Math.atan2(-6.0,4.8),v.air0.h,k);tilt=0.18*(1-k);bank=-0.12*(1-k);clen=Math.max(0.18,dropH*k);}
    else{if(!v.hooked){v.hooked=true;Sfx.hook();spawnRing(v.air0.x,v.air0.z);spawnDust(v.air0.x,v.air0.z,0.85);v.popT=0.22;}
      if(t<0.72){const k=ease((t-0.42)/0.3);y=k*2.5;hy=y+roofH+dropH+0.35;tilt=0.05*Math.sin(k*Math.PI);}
      else if(t<1.54){const k=ease((t-0.72)/0.82);x=v.air0.x+(sp.x-v.air0.x)*k;z=v.air0.z+(sp.z-v.air0.z)*k;y=2.5+Math.sin(k*Math.PI)*0.45;h=lerpAngle(v.air0.h,BAY.yaw,k);hx=x;hz=z;hy=y+roofH+dropH+0.35;hh=h;const sgn=Math.sign(sp.x-v.air0.x)||1;tilt=Math.sin(k*Math.PI)*0.18;bank=-sgn*Math.sin(k*Math.PI)*0.12;swing=Math.sin(k*Math.PI*2)*0.065;}
      else if(t<1.88){const k=ease((t-1.54)/0.34);x=sp.x;z=sp.z;y=2.5*(1-k);h=BAY.yaw;hx=x;hz=z;hy=y+roofH+dropH+0.35;hh=h;swing=0.03*(1-k);}
      else{v.x=sp.x;v.z=sp.z;parkVehicle(v);v.group.position.set(v.x,0,v.z);v.group.rotation.set(0,v.heading,0);
        heli.cable.visible=false;heli.hook.visible=false;heli.departT=0;heli.depart0={x:sp.x,y:roofH+dropH+0.35,z:sp.z,h:BAY.yaw};heli.veh=null;return;}}
    v.x=x;v.z=z;v.y=y;v.heading=h;v.group.position.set(x,y,z);v.group.rotation.set(swing*0.6,h,swing);
    heli.group.position.set(hx,hy,hz);heli.body.rotation.set(tilt,hh,bank);heli.cable.scale.y=clen;heli.hook.position.set(0,-0.35-clen,0);return;}
  if(v.state==='drive'){
    let speedCap;
    if(!v.runner.reverse){
      const fX=Math.sin(v.heading),fZ=Math.cos(v.heading),leaving=v.phaseName==='leaving';
      const leaveScore=u=>(u.z>=0.35?1000+u.x:u.z*100+u.x),myScore=leaving?leaveScore(v):0;
      for(const o of vehicles){
        if(o===v||o.state!=='drive'||o.phaseName!==v.phaseName||(o.runner&&o.runner.reverse))continue;
        if(leaving&&leaveScore(o)<=myScore)continue;
        const oFx=Math.sin(o.heading),oFz=Math.cos(o.heading),dot=fX*oFx+fZ*oFz;
        const dx=o.x-v.x,dz=o.z-v.z,fwd=dx*fX+dz*fZ,lat=Math.abs(dx*fZ-dz*fX);
        const minGap=(v.mesh.L+o.mesh.L)*0.5+(leaving?0.55:0.45);
        let gap=Infinity;
        if(dot>(leaving?0.2:0.5)&&fwd>0&&lat<(leaving?(v.mesh.W+o.mesh.W)*0.5+0.45:0.65))gap=fwd;
        if(leaving&&v.z>=-0.1&&o.z>=-0.1&&o.x>v.x)gap=Math.min(gap,o.x-v.x);
        if(leaving&&v.z<=0.4-v.mesh.L*0.45&&o.z>=0.35&&o.x>=v.x-o.mesh.L*0.5-0.8&&o.x<=v.x+(v.mesh.L+o.mesh.L)*0.5+0.4)gap=Math.min(gap,minGap+Math.max(0,(0.2-v.mesh.L*0.45)-v.z));
        const zone=leaving?2.2:1.6;
        if(gap<minGap+zone){
          const k=Math.max(0,Math.min(1,(gap-minGap)/zone));
          const cap=(leaving?k:(0.45+0.55*k))*v.runner.vmax;
          speedCap=speedCap===undefined?cap:Math.min(speedCap,cap);
        }
      }
    }
    const done=v.runner.step(dt,_out,speedCap);v.x=_out.x;v.z=_out.z;const target=Math.atan2(_out.dx,_out.dz);v.heading=lerpAngle(v.heading,target,1-Math.exp(-dt*15));
    const acc=(v.runner.v-v.lastV)/Math.max(dt,1e-3);v.lastV=v.runner.v;v.lean+=((v.runner.reverse?1:-1)*Math.max(-0.08,Math.min(0.08,acc*0.012))-v.lean)*Math.min(1,dt*6);
    v.group.position.set(v.x,0,v.z);v.group.rotation.set(v.lean,v.heading,0);
    v.dustT-=dt;if(v.runner.v>2&&v.dustT<=0){v.dustT=0.07;const back=v.runner.reverse?1:-1;spawnDust(v.x+Math.sin(v.heading)*back*v.mesh.L*0.5,v.z+Math.cos(v.heading)*back*v.mesh.L*0.5,0.45+v.runner.v*0.03);}
    if(done){v.runners.shift();v.lastV=0;if(v.runners.length){v.runner=v.runners[0];}else{v.lean=0;v.group.rotation.set(0,v.heading,0);if(v.phaseName==='toBay')parkVehicle(v);else despawn(v);}}
    if(v.phaseName==='leaving'&&v.x>6){_v1.set(v.x-v.mesh.L*0.65,0,v.z).project(camera);if(_v1.x>1.12)despawn(v);}
    return;}
  if(v.state==='parked'){v.group.position.set(v.x,0,v.z);v.group.rotation.set(0,v.heading,0);if(v.leaveT>0){v.leaveT-=dt;if(v.leaveT<=0){if(canLeaveBay(v)){v.leaveT=-1;startLeaving(v);}else v.leaveT=0.08;}}}
}

/* ---------- passengers behaviour ---------- */
function parkedCandidates(color){const list=[];if(vipSlot.vehicle&&vipSlot.vehicle.state==='parked')list.push(vipSlot.vehicle);for(const s of slots)if(s.vehicle&&s.vehicle.state==='parked')list.push(s.vehicle);return list.filter(v=>v.color===color&&v.reserved<v.cap&&v.leaveT<0).sort((x,y)=>(x.cap-x.reserved)-(y.cap-y.reserved));}
function seatWorld(v,seat,out){v.group.updateMatrixWorld();out.set(seat.x,v.mesh.shellTop+0.02,seat.z);v.group.localToWorld(out);return out;}
const _sw=new T.Vector3();
function sendPassenger(v){
  const p=qPass.shift();queue.shift();if(!p)return;
  for(let i=0;i<qPass.length;i++)qPass[i].qi=i;
  if(qPass.length<KVIS&&queue.length>qPass.length)spawnQueuePassenger(qPass.length,false);
  p.state='walk';p.veh=v;p.seat=v.mesh.seats[v.reserved];v.reserved++;(v.pass||(v.pass=[])).push(p);
  const rear=-v.mesh.L/2-0.55;const door={x:v.x+Math.sin(v.heading)*rear+(Math.random()-0.5)*0.15,z:v.z+Math.cos(v.heading)*rear};
  const wps=[];
  if(p.x>-1.75&&p.z<=-6.32)wps.push({x:-2.15,z:-6.72});
  if(door.x>-1.75){wps.push({x:-2.15,z:-5.85});wps.push({x:door.x,z:-5.85});}
  else if(door.z>-5.7&&Math.abs(p.x-door.x)>0.7){wps.push({x:door.x,z:-5.85});}
  wps.push(door);p.wps=wps;p.door=door;walkers.push(p);
}
function updateQueue(dt){
  const sp=3.8;
  for(const p of qPass){const t=queuePoint(p.qi);const dx=t.x-p.x,dz=t.z-p.z;const d=Math.hypot(dx,dz);if(d>0.015){const m=Math.min(d,sp*dt);p.x+=dx/d*m;p.z+=dz/d*m;p.heading=lerpAngle(p.heading,Math.atan2(dx,dz),Math.min(1,dt*12));p.moving=true;}else{p.x=t.x;p.z=t.z;p.heading=lerpAngle(p.heading,t.h,Math.min(1,dt*8));p.moving=false;}}
  boardTimer-=dt;
  if(boardTimer<=0&&queue.length&&qPass.length){const cands=parkedCandidates(queue[0]);if(cands.length){sendPassenger(cands[0]);boardTimer=0.11;}}
  for(let i=walkers.length-1;i>=0;i--){const p=walkers[i];
    if(p.state==='walk'){const wp=(p.wps&&p.wps[0])||p.door;const dx=wp.x-p.x,dz=wp.z-p.z;const d=Math.hypot(dx,dz);const m=Math.min(d,4.6*dt);if(d>0.02){p.x+=dx/d*m;p.z+=dz/d*m;p.heading=lerpAngle(p.heading,Math.atan2(dx,dz),Math.min(1,dt*12));p.moving=true;}
      if(d<=0.05){if(p.wps&&p.wps.length)p.wps.shift();if(!p.wps||!p.wps.length){p.state='hop';p.hopT=0;p.hop0={x:p.x,y:0,z:p.z};seatWorld(p.veh,p.seat,_sw);p.hop1={x:_sw.x,y:_sw.y,z:_sw.z};p.moving=false;}}}
    else if(p.state==='hop'){p.hopT+=dt/0.38;const k=Math.min(1,p.hopT);const e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;p.x=p.hop0.x+(p.hop1.x-p.hop0.x)*e;p.z=p.hop0.z+(p.hop1.z-p.hop0.z)*e;p.y=p.hop1.y*e+Math.sin(k*Math.PI)*0.7;p.heading=lerpAngle(p.heading,p.veh.heading,Math.min(1,dt*10));
      if(k>=1){p.state='seated';walkers.splice(i,1);const v=p.veh;v.seated++;leftCount--;drawSign(leftCount);if($('progFill'))$('progFill').style.width=Math.round(((totalQueue-leftCount)/totalQueue)*100)+'%';Sfx.pop(popCount++);if(v.seated>=v.cap)vehicleFull(v);checkDeadlock();}}
  }
  if(winTimer<0&&queue.length===0&&walkers.length===0&&phase==='play'&&!vehicles.some(v=>v.state==='parked'||v.state==='airlift'||(v.state==='drive'&&v.phaseName==='toBay'))){winTimer=0.9;}
}
function updateCrowdMatrices(now){
  for(const p of qPass){const bob=p.moving?Math.abs(Math.sin(now*13+p.phase))*0.08:0;const sw=p.moving?Math.sin(now*13+p.phase)*0.7:0;crowdSet(p.idx,p.x,p.y+bob,p.z,p.heading,PSCALE,sw,-sw);}
  for(const p of walkers){const bob=p.moving?Math.abs(Math.sin(now*14+p.phase))*0.08:0;const sw=p.moving?Math.sin(now*14+p.phase)*0.8:0;crowdSet(p.idx,p.x,p.y+bob,p.z,p.heading,PSCALE,sw,-sw);}
  for(const v of vehicles){if(!v.pass||v.state==='gone')continue;v.group.updateMatrixWorld();for(const p of v.pass){if(p.state!=='seated')continue;_sw.set(p.seat.x,v.mesh.shellTop+0.02,p.seat.z).applyMatrix4(v.group.matrixWorld);crowdSet(p.idx,_sw.x,_sw.y-0.16,_sw.z,v.heading,PSEAT,-1.35,-1.35);}}
  crowd.body.instanceMatrix.needsUpdate=crowd.legL.instanceMatrix.needsUpdate=crowd.legR.instanceMatrix.needsUpdate=true;
}

/* ---------- rules ---------- */
function checkDeadlock(){
  if(phase!=='play')return;if(queue.length===0)return;
  if(slots.some(s=>!s.locked&&!s.vehicle))return;
  if(vehicles.some(v=>v.state==='drive'&&v.phaseName==='toBay'||v.state==='airlift'))return;
  if(walkers.length)return;
  if(parkedCandidates(queue[0]).length)return;
  if(vehicles.some(v=>v.state==='parked'&&v.leaveT>0))return;
  failLevel('nospace');
}
function checkWin(){}
function resumePlay(){hideDialog();phase='play';paused=false;last=performance.now();}
function startVipMode(){vipMode=true;vipBar.classList.remove('hidden');hideHand();setTut('');}
function failLevel(reason){if(phase!=='play')return;phase='dialog';paused=true;Sfx.fail();
  if(reason==='nospace'){const canUnlock=lockedCount>0;const vipFree=!vipSlot.vehicle;const hasVip=(boosters.vip||0)>0;const btns=[];
    if(canUnlock)btns.push({cap:'+1 SPOT',label:String(UNLOCK_PRICE),coin:true,cls:'green col',disabled:coins<UNLOCK_PRICE,onClick:()=>{if(coins<UNLOCK_PRICE){toast('Need '+UNLOCK_PRICE+' coins!');return false;}spend(UNLOCK_PRICE);unlockSlot();resumePlay();}});
    if(vipFree)btns.push({cap:'EXPRESS',label:hasVip?'USE ('+boosters.vip+')':String(VIP_PRICE),coin:!hasVip,cls:'blue col',disabled:!hasVip&&coins<VIP_PRICE,onClick:()=>{if(!hasVip&&coins<VIP_PRICE){toast('Need '+VIP_PRICE+' coins!');return false;}hideDialog();phase='play';paused=false;last=performance.now();startVipMode();toast('Tap any ride to airlift it');}});
    const canAfford=(canUnlock&&coins>=UNLOCK_PRICE)||(vipFree&&(hasVip||coins>=VIP_PRICE));
    btns.push({label:'RETRY',cls:'orange'+(btns.length>=2?' wide':' col'),onClick:()=>{hideDialog();restartLevel();}});
    showDialog({title:'Out of Space!',art:artLock(),sub:canAfford?'Unlock a spot, use Express, or retry':'No parking spots left — try again!',buttons:btns});}
  else{showDialog({title:"Time's up!",art:artClock(),sub:coins>=TIME_RESCUE_PRICE?'Add +60 seconds or retry':'Time ran out — try again!',
      buttons:[{cap:'EXTRA +60s',label:String(TIME_RESCUE_PRICE),coin:true,cls:'green col',disabled:coins<TIME_RESCUE_PRICE,onClick:()=>{if(coins<TIME_RESCUE_PRICE){toast('Need '+TIME_RESCUE_PRICE+' coins!');return false;}spend(TIME_RESCUE_PRICE);timeLeft+=60;updateTimer();resumePlay();}},
        {label:'RETRY',cls:'orange col',onClick:()=>{hideDialog();restartLevel();}}]});}
}
function showFailed(msg){phase='lost';showDialog({title:'Level Failed',art:artSad(),sub:msg,buttons:[{label:'RETRY',cls:'orange',onClick:()=>{hideDialog();restartLevel();}}]});}
function winLevel(){if(phase!=='play')return;phase='won';paused=true;Sfx.win();confetti();hideHand();setTut('');tutStep=0;tutHideT=0;
  const base=LEVEL_REWARD+Math.min(50,Math.floor((level-1)/2)*10),cleanBonus=usedExtraSpot?0:15,reward=base+cleanBonus;
  const parts=['Level +'+base];if(cleanBonus)parts.push('Clean Clear +'+cleanBonus);
  let bonus='<div class="sub ol" style="color:#bfe3ff;font-size:15px">'+parts.join(' · ')+'</div>';
  if(level%4===0){boosters.vip=(boosters.vip||0)+1;boosters.arrange++;boosters.jumble++;if(level>=6)boosters.time++;bonus+='<div class="sub ol" style="color:#ffe066">+1 of each booster!</div>';}
  coins+=reward;save.coins=coins;save.boosters=boosters;save.level=level+1;save.maxLevel=Math.max(save.maxLevel||1,level+1);save.onboarded=true;persist();updateBoosterUI();setTimeout(()=>{updateCoins(true);Sfx.coin();},500);
  showDialog({title:'Level '+level+' Complete!',html:'<div class="reward ol"><div class="coinIcon"></div><span>+'+reward+'</span></div>'+bonus,buttons:[{label:'NEXT LEVEL',cls:'green',onClick:()=>{hideDialog();fadeTo(()=>startLevel(level+1));}}]});
}
function artRestart(){return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#ffbe33" stroke="#8a5a00" stroke-width="4"/><path d="M68 50a18 18 0 1 1-5.3-12.7" fill="none" stroke="#12294a" stroke-width="9" stroke-linecap="round"/><path d="M66 26 L66 42 L50 42 Z" fill="#12294a"/></svg>';}
function restartLevel(){fadeTo(()=>startLevel(level));}
function confirmLeaveLevel(targetLvl,onBack){
  const isSwitch=targetLvl!==level;
  phase='dialog';paused=true;exitVip();
  showDialog({title:isSwitch?'Play Level '+targetLvl+'?':'Restart Level?',art:artRestart(),
    sub:isSwitch?'Your current moves on Level '+level+' will be lost.':'Your current moves on this level will be reset.',
    closable:true,onClose:onBack||resumePlay,
    buttons:[{label:onBack?'BACK':'KEEP PLAYING',cls:'green col',onClick:onBack||resumePlay},{label:isSwitch?'PLAY':'RESTART',cls:'orange col',onClick:()=>{hideDialog();fadeTo(()=>startLevel(targetLvl));}}]});
}
function confirmRestart(){if(phase!=='play'||startHandler||!levelMoves)return;confirmLeaveLevel(level);}
function unlockSlot(){const s=slots.find(x=>x.locked);if(!s)return;s.locked=false;lockedCount--;usedExtraSpot=true;markMove();setSlotKind(s.i,'open');Sfx.unlock();}
function spend(n){coins-=n;save.coins=coins;persist();updateCoins(true);}

/* ---------- boosters ---------- */
function useArrange(){const parked=[];if(vipSlot.vehicle&&vipSlot.vehicle.state==='parked')parked.push(vipSlot.vehicle);for(const s of slots)if(s.vehicle&&s.vehicle.state==='parked')parked.push(s.vehicle);
  const useful=parked.filter(v=>v.reserved<v.cap&&queue.indexOf(v.color)>=0);if(!useful.length){toast('No waiting ride to line up');return false;}
  const front=[];const rest=queue.slice();for(const v of useful){let need=v.cap-v.reserved;for(let i=0;i<rest.length&&need>0;){if(rest[i]===v.color){front.push(rest[i]);rest.splice(i,1);need--;}else i++;}}
  queue=front.concat(rest);for(let i=0;i<qPass.length;i++){qPass[i].color=queue[i];crowdColor(qPass[i].idx,queue[i]);}
  Sfx.unlock();markMove();toast('Riders lined up!');return true;}
function useJumble(){const inLot=vehicles.filter(v=>v.state==='lot'||v.state==='nudge');const byCap={};for(const v of inLot)(byCap[v.cap]||(byCap[v.cap]=[])).push(v);let changed=false;
  for(const k in byCap){const g=byCap[k];if(g.length<2)continue;const cols=g.map(v=>v.color);for(let tries=0;tries<6;tries++){shuffle(cols,Math.random);if(cols.some((c,i)=>c!==g[i].color))break;}g.forEach((v,i)=>{if(v.color!==cols[i])changed=true;v.color=cols[i];v.mat.color.setHex(PALETTE[v.color]);v.popT=0.35;});}
  if(!changed){toast('Nothing to repaint!');return false;}hideHand();hintTimer=0;Sfx.whoosh();markMove();toast('Rides repainted!');return true;}
function useTime(){if(!timed){toast('No timer on this level');return false;}timeLeft*=2;updateTimer();Sfx.unlock();markMove();toast('Time doubled!');return true;}
function boosterTap(key){if(phase!=='play')return;Sfx.init();Sfx.click();
  if(key==='vip'&&vipMode){exitVip();return;}
  if((boosters[key]||0)<=0){
    const price=key==='vip'?VIP_PRICE:BOOSTER_PRICE;
    const titles={vip:'EXPRESS SPOT',arrange:'LINE UP',jumble:'REPAINT',time:'2X TIME'};
    const subs={vip:'Airlift any blocked ride straight to the Express spot',arrange:'Bring matching riders to the front',jumble:'Shuffle colors across lot rides',time:'Double the remaining time'};
    const afford=coins>=price;
    phase='dialog';paused=true;
    showDialog({title:titles[key],art:artBooster(key),sub:subs[key],closable:true,onClose:resumePlay,
      buttons:[
        {cap:'BUY',label:String(price),coin:true,cls:'blue col',disabled:!afford,onClick:()=>{if(coins<price){toast('Need '+price+' coins!');return false;}boosters[key]=(boosters[key]||0)+1;spend(price);save.boosters=boosters;persist();updateBoosterUI();resumePlay();toast('Added to your boosters!');}},
        {cap:'BUY & USE',label:String(price),coin:true,cls:'green col',disabled:!afford,onClick:()=>{if(coins<price){toast('Need '+price+' coins!');return false;}
          if(key==='vip'){if(vipSlot.vehicle){toast('Express spot is busy!');return false;}boosters.vip=(boosters.vip||0)+1;spend(price);save.boosters=boosters;persist();updateBoosterUI();resumePlay();startVipMode();return;}
          const ok=key==='arrange'?useArrange():key==='jumble'?useJumble():useTime();
          if(!ok)return false;
          spend(price);resumePlay();}}
      ]});return;}
  if(key==='vip'){if(vipSlot.vehicle){toast('Express spot is busy!');return;}startVipMode();return;}
  const ok=key==='arrange'?useArrange():key==='jumble'?useJumble():useTime();
  if(ok){boosters[key]--;save.boosters=boosters;persist();updateBoosterUI();}}
function exitVip(){vipMode=false;vipBar.classList.add('hidden');}
function updateBoosterUI(){const map={vip:'badgeVip',arrange:'badgeArrange',jumble:'badgeJumble',time:'badgeTime'};for(const k in map){const n=boosters[k]||0;$(map[k]).textContent=n>0?String(n):'+';}$('bTime').classList.toggle('hidden',!timed);}

/* ---------- UI helpers ---------- */
function updateCoins(flash){coinText.textContent=String(coins);if(flash){coinPill.classList.remove('flash');void coinPill.offsetWidth;coinPill.classList.add('flash');}}
function updateTimer(){if(!timed)return;const t=Math.max(0,Math.ceil(timeLeft));timerText.textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');timerBox.classList.toggle('low',t<=10);}
let toastTimer=null;function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),1500);}
function showDialog(o){dialogEl.innerHTML='';if(o.closable){const b=document.createElement('button');b.className='close';b.textContent='✕';b.onclick=()=>{Sfx.click();hideDialog();if(o.onClose)o.onClose();};dialogEl.appendChild(b);}
  const h=document.createElement('h2');h.className='ol';h.textContent=o.title;dialogEl.appendChild(h);
  if(o.art){const a=document.createElement('div');a.className='art';a.innerHTML=o.art;dialogEl.appendChild(a);}
  if(o.html){const d=document.createElement('div');d.innerHTML=o.html;dialogEl.appendChild(d);}
  if(o.sub){const s=document.createElement('div');s.className='sub ol';s.textContent=o.sub;dialogEl.appendChild(s);}
  const row=document.createElement('div');row.className='row';for(const bt of o.buttons||[]){const b=document.createElement('button');b.className='btn '+(bt.cls||'green')+(bt.disabled?' disabled':'')+' ol';if(bt.id)b.id=bt.id;const pr=(bt.coin?'<span class="coinIcon sm"></span>':'')+'<span>'+bt.label+'</span>';b.innerHTML=bt.cap?'<span class="bcap">'+bt.cap+'</span><span class="bprice">'+pr+'</span>':pr;b.onclick=()=>{Sfx.init();Sfx.click();bt.onClick();};row.appendChild(b);}
  dialogEl.appendChild(row);overlay.classList.remove('hidden');}
function hideDialog(){overlay.classList.add('hidden');}
let fading=false;function fadeTo(fn){if(fading)return;fading=true;fadeEl.style.pointerEvents='auto';fadeEl.style.opacity='1';setTimeout(()=>{fn();setTimeout(()=>{fadeEl.style.opacity='0';fadeEl.style.pointerEvents='none';fading=false;},60);},370);}
function confetti(){const cols=['#e8463b','#f58a1f','#5ccf35','#2f6fe4','#f26ac8','#3fc8d8','#ffd21f'];for(let i=0;i<46;i++){const d=document.createElement('div');d.className='confetti';d.style.left=(Math.random()*100)+'vw';d.style.background=cols[i%cols.length];d.style.animationDuration=(1.8+Math.random()*1.6)+'s';d.style.animationDelay=(Math.random()*0.6)+'s';d.style.transform='rotate('+(Math.random()*360)+'deg)';d.style.borderRadius=Math.random()<0.5?'50%':'2px';document.body.appendChild(d);setTimeout(()=>d.remove(),4200);}}
function artLock(){return '<svg viewBox="0 0 120 100"><g transform="skewX(-12)"><rect x="34" y="8" width="52" height="84" rx="8" fill="#2a3b55" stroke="#fff" stroke-width="4"/><text x="60" y="66" font-size="52" fill="#fff" text-anchor="middle" font-family="Lilita One,Arial Black,sans-serif">P</text></g><g transform="translate(74,46)"><path d="M8 18 V10 a12 12 0 0 1 24 0 v8" fill="none" stroke="#3fd0ff" stroke-width="6"/><rect x="0" y="18" width="40" height="32" rx="7" fill="#3fd0ff" stroke="#17407e" stroke-width="3"/><circle cx="20" cy="33" r="5" fill="#17407e"/></g></svg>';}
function artClock(){return '<svg viewBox="0 0 100 100"><rect x="42" y="4" width="16" height="10" rx="3" fill="#e8463b"/><circle cx="50" cy="56" r="38" fill="#fff" stroke="#e8463b" stroke-width="7"/><path d="M50 56 L50 30 M50 56 L66 66" stroke="#17407e" stroke-width="6" stroke-linecap="round"/></svg>';}
function artSad(){return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#ffd21f" stroke="#8a5a00" stroke-width="4"/><circle cx="36" cy="42" r="5" fill="#17407e"/><circle cx="64" cy="42" r="5" fill="#17407e"/><path d="M32 70 Q50 56 68 70" fill="none" stroke="#17407e" stroke-width="5" stroke-linecap="round"/></svg>';}
function artBooster(k){const el=$({vip:'bVip',arrange:'bArrange',jumble:'bJumble',time:'bTime'}[k]);return el.querySelector('.bIcon').innerHTML;}
function closeSettings(){settingsOpen=false;hideDialog();phase='play';paused=false;last=performance.now();}
function openSettings(force,initSel){
  if(!force&&phase!=='play')return;phase='dialog';paused=true;settingsOpen=true;Sfx.init();exitVip();
  let sel=initSel||level;const maxL=Math.max(save.maxLevel||1,level);
  showDialog({title:'Settings',closable:true,onClose:()=>{settingsOpen=false;phase='play';paused=false;last=performance.now();},
    html:'<div class="setrow ol"><span>Sound</span><input type="range" class="vol" id="volSfx" min="0" max="100" aria-label="Sound volume"><button class="tog" id="tgSound" aria-label="Toggle sound"></button></div><div class="setrow ol"><span>Music</span><input type="range" class="vol" id="volMus" min="0" max="100" aria-label="Music volume"><button class="tog" id="tgMusic" aria-label="Toggle music"></button></div><div class="setrow ol"><span>Vibe</span><span class="vibes" id="vibeRow"></span></div><div class="setrow ol"><span>Level</span><span class="stepper"><button class="step" id="lvPrev" aria-label="Previous level">&#9664;</button><b class="ol" id="lvVal"></b><button class="step" id="lvNext" aria-label="Next level">&#9654;</button></span></div>',
    buttons:[{label:'RESUME',cls:'green',onClick:closeSettings},{label:'RESTART',cls:'orange',id:'goBtn',onClick:()=>{settingsOpen=false;if(levelMoves>0){confirmLeaveLevel(sel,()=>openSettings(true,sel));return;}hideDialog();phase='dialog';fadeTo(()=>startLevel(sel));}}]});
  const tgS=$('tgSound'),tgM=$('tgMusic'),vS=$('volSfx'),vM=$('volMus'),vr=$('vibeRow'),val=$('lvVal'),prev=$('lvPrev'),next=$('lvNext'),go=$('goBtn');
  MUSIC_STYLES.forEach((st,i)=>{const b=document.createElement('button');b.className='vibe';b.textContent=st.name;b.onclick=()=>{save.musicStyle=i;save.music=true;save.muted=false;persist();Sfx.setMuted(false);Sfx.setMusic(true);Sfx.setStyle(i);setSoundUI();Sfx.click();sync();};vr.appendChild(b);});
  const sync=()=>{tgS.classList.toggle('on',save.sound);tgM.classList.toggle('on',save.music!==false);vS.value=Math.round((save.sfxVol??0.85)*100);vM.value=Math.round((save.musicVol??0.55)*100);
    [...vr.children].forEach((b,i)=>b.classList.toggle('on',(save.musicStyle||0)===i));
    val.textContent=sel;prev.classList.toggle('off',sel<=1);next.classList.toggle('off',sel>=maxL);go.querySelector('span:last-child').textContent=sel===level?'RESTART':'PLAY';};
  tgS.onclick=()=>{save.sound=!save.sound;if(save.sound)save.muted=false;persist();Sfx.setMuted(!!save.muted);Sfx.setOn(save.sound);setSoundUI();if(save.sound)Sfx.click();sync();};
  tgM.onclick=()=>{save.music=save.music===false;if(save.music)save.muted=false;persist();Sfx.setMuted(!!save.muted);Sfx.setMusic(save.music!==false);setSoundUI();Sfx.click();sync();};
  vS.oninput=()=>{save.sfxVol=vS.value/100;save.sound=save.sfxVol>0;if(save.sound)save.muted=false;persist();Sfx.setMuted(!!save.muted);Sfx.setOn(save.sound);Sfx.setSfxVol(save.sfxVol);setSoundUI();tgS.classList.toggle('on',save.sound);};
  vM.oninput=()=>{save.musicVol=vM.value/100;save.music=save.musicVol>0;if(save.music)save.muted=false;persist();Sfx.setMuted(!!save.muted);Sfx.setMusic(save.music);Sfx.setMusicVol(save.musicVol);setSoundUI();tgM.classList.toggle('on',save.music);};
  prev.onclick=()=>{if(sel>1){sel--;Sfx.click();sync();}};next.onclick=()=>{if(sel<maxL){sel++;Sfx.click();sync();}};
  const reset=document.createElement('button');reset.className='linkbtn';reset.textContent='Reset progress';reset.onclick=()=>{Sfx.click();showDialog({title:'Reset progress?',art:artSad(),sub:'Level, coins and boosters will be lost.',buttons:[{label:'NO',cls:'green',onClick:()=>openSettings(true)},{label:'YES',cls:'red',onClick:()=>{try{localStorage.removeItem(DATA_KEY);for(const k of LEGACY_KEYS)localStorage.removeItem(k);}catch(e){}location.reload();}}]});};
  dialogEl.appendChild(reset);sync();}
function showHand(v){if(!v)return hideHand();hintVeh=v;handEl.classList.remove('hidden');}
function hideHand(){hintVeh=null;handEl.classList.add('hidden');}
function pickHint(){if(!queue.length)return null;const ids=vehicles.map(v=>v.id);const inLot=i=>{const v=vehById[i];return !!v&&(v.state==='lot'||v.state==='nudge');};const handled=c=>vehicles.some(v=>v.color===c&&v.reserved<v.cap&&(v.state==='parked'||v.state==='airlift'||(v.state==='drive'&&v.phaseName==='toBay')));
  let q=queue;if(handled(q[0])){const freeSlots=slots.filter(s=>!s.locked&&!s.vehicle).length;if(freeSlots<3)return null;let i=0;while(i<q.length&&q[i]===q[0])i++;if(i>=q.length||handled(q[i]))return null;q=q.slice(i);}
  const id=chooseMove(i=>vehById[i],ids,inLot,occ,lot.C,lot.R,q);return id>=0?vehById[id]:null;}
function pickAutoMove(){if(!queue.length)return null;const freeSlots=slots.filter(s=>!s.locked&&!s.vehicle).length;if(freeSlots<=0)return null;
  const active=[];
  if(vipSlot.vehicle&&vipSlot.vehicle.leaveT<0&&(vipSlot.vehicle.state==='parked'||vipSlot.vehicle.state==='airlift'))active.push({c:vipSlot.vehicle.color,rem:vipSlot.vehicle.cap-vipSlot.vehicle.reserved});
  for(const s of slots){const v=s.vehicle;if(v&&v.leaveT<0&&(v.state==='parked'||v.state==='airlift'||(v.state==='drive'&&v.phaseName==='toBay')))active.push({c:v.color,rem:v.cap-v.reserved});}
  let qi=0;
  while(qi<queue.length){let best=-1;for(let i=0;i<active.length;i++)if(active[i].c===queue[qi]&&active[i].rem>0&&(best<0||active[i].rem<active[best].rem))best=i;if(best<0)break;active[best].rem--;qi++;}
  if(qi>=queue.length)return null;
  const ids=vehicles.map(v=>v.id),inLot=i=>{const v=vehById[i];return !!v&&v.state==='lot';};
  const id=chooseMove(i=>vehById[i],ids,inLot,occ,lot.C,lot.R,queue.slice(qi));
  if(id>=0)return vehById[id];
  if(!active.length){const fv=vehicles.find(v=>v.state==='lot'&&isFree(v));if(fv)return fv;}
  return null;}
function toggleAuto(){autoPlay=!autoPlay;autoCooldown=0;if(autoPlay&&vipMode)exitVip();$('btnAuto').classList.toggle('on',autoPlay);toast(autoPlay?'Auto-Play ON (Test)':'Auto-Play OFF');}

/* ---------- camera ---------- */
function fitCamera(){
  syncDpr();const w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;const portrait=h>w;camera.fov=portrait?50:42;camera.updateProjectionMatrix();
  if(!lot)return;
  const pitch=T.MathUtils.degToRad(portrait?55:58);const dir=new T.Vector3(0,Math.sin(pitch),Math.cos(pitch));
  const zFar=-7.9,zNear=LOT_Z0-0.5+lot.H+0.5,zTurn=LOT_Z0-0.5+lot.H+(portrait?1.8:2.35);
  const bw=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bw'))||100;
  const btnH=(bw*0.84+h*0.03+14)/h,btnW=(bw*2+10+w*0.016+8)/w;
  const yBot=-1+2*btnH+0.03,xMid=1-2*btnW,yTop=portrait?0.72:(h<600?0.78:0.86);
  const pts=portrait?[
    {x:-6.6,z:-5.6,k:'t'},{x:6.6,z:-5.6,k:'t'},{x:-6.6,z:-1.4,k:'m'},{x:6.6,z:-1.4,k:'m'},
    {x:-(lot.W/2+0.45),z:LOT_Z0,k:'s'},{x:lot.W/2+0.45,z:LOT_Z0,k:'s'},
    {x:-(lot.W/2+0.45),z:zNear-0.5,k:'n'},{x:lot.W/2+0.45,z:zNear-0.5,k:'n'},
    {x:0,z:zFar,k:'t'},{x:0,z:zTurn,k:'e'}
  ]:[
    {x:-Math.max(lot.W/2+2.15,7.1),z:zFar,k:'t'},{x:Math.max(lot.W/2+2.15,7.1),z:zFar,k:'t'},{x:0,z:zFar,k:'t'},
    {x:-6.4,y:2.75,z:-7.7,k:'t'},{x:-4.2,y:2.75,z:-7.7,k:'t'},
    {x:-Math.max(lot.W/2+2.15,7.1),z:BAY.z1,k:'m'},{x:Math.max(lot.W/2+2.15,7.1),z:BAY.z1,k:'m'},
    {x:-(lot.W/2+2.35),z:LOT_Z0+lot.H*0.45,k:'s'},{x:lot.W/2+2.35,z:LOT_Z0+lot.H*0.45,k:'s'},
    {x:-(lot.W/2+0.4),z:zNear,k:'n'},{x:lot.W/2+0.4,z:zNear,k:'n'},
    {x:-(lot.W/2+1.5),z:zTurn-0.8,k:'s'},{x:lot.W/2+1.5,z:zTurn-0.8,k:'s'},{x:0,z:zTurn,k:'e'}
  ];
  const v=new T.Vector3();
  const test=(d,tz)=>{camera.position.set(0,dir.y*d,tz+dir.z*d);camera.lookAt(0,0,tz);camera.updateMatrixWorld();for(const p of pts){v.set(p.x,p.y||0,p.z).project(camera);if(Math.abs(v.x)>(portrait?0.98:0.96))return false;if(v.y>yTop)return false;if(v.y<(portrait?-0.78:-0.94))return false;if(p.k==='n'&&Math.abs(v.x)>xMid&&v.y<yBot)return false;}return true;};
  const cands=[];for(let k=0;k<=28;k++){const tz=zFar+(zTurn-zFar)*(0.15+0.8*k/28);let lo=6,hi=200;for(let it=0;it<24;it++){const mid=(lo+hi)/2;if(test(mid,tz))hi=mid;else lo=mid;}
    camera.position.set(0,dir.y*hi,tz+dir.z*hi);camera.lookAt(0,0,tz);camera.updateMatrixWorld();const yf=v.set(0,0,zFar).project(camera).y,yn=v.set(0,0,zTurn).project(camera).y;cands.push({d:hi,tz,bal:Math.abs(((portrait?0.58:0.9)-yf)-(yn-(portrait?-0.76:-0.92)))});}
  let dmin=Infinity;for(const c of cands)dmin=Math.min(dmin,c.d);let best=null;for(const c of cands){if((portrait||c.d<=dmin*1.03)&&(!best||c.bal<best.bal))best=c;}
  camera.position.set(0,dir.y*best.d,best.tz+dir.z*best.d);camera.lookAt(0,0,best.tz);camera.updateMatrixWorld();
  if(scene.fog){scene.fog.near=best.d+36;scene.fog.far=best.d+130;}
}

/* ---------- input ---------- */
function onPointer(e){
  if(phase!=='play')return;Sfx.init();Sfx.resume();
  const r=canvas.getBoundingClientRect();ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(ndc,camera);
  const gp=new T.Vector3();raycaster.ray.intersectPlane(groundPlane,gp);if(gp)spawnRing(gp.x,gp.z);
  hintTimer=0;
  const hits=raycaster.intersectObjects(vehicles.filter(v=>v.state==='lot'||v.state==='nudge').map(v=>v.mesh.hit),false);
  if(hits.length){const v=hits[0].object.parent.userData.v;if(!v)return;
    if(vipMode){if((boosters.vip||0)>0){boosters.vip--;save.boosters=boosters;persist();updateBoosterUI();}else{if(coins<VIP_PRICE){toast('Not enough coins!');exitVip();return;}spend(VIP_PRICE);}exitVip();airlift(v);return;}
    if(v.state!=='lot'&&v.state!=='nudge')return;
    if(isFree(v))dispatch(v);else if(v.state==='lot'){nudge(v);Sfx.bump();}
    return;}
  const sh=raycaster.intersectObjects(slotMeshes,false);
  if(sh.length){const i=sh[0].object.userData.slot;const s=slots.find(x=>x.i===i);if(s&&s.locked){Sfx.click();openUnlockDialog();}}
}
function openUnlockDialog(){phase='dialog';paused=true;showDialog({title:'Unlock Spot?',art:artLock(),sub:'Unlock 1 extra parking spot',closable:true,onClose:resumePlay,
  buttons:[{cap:'+1 SPOT',label:String(UNLOCK_PRICE),coin:true,cls:'green',disabled:coins<UNLOCK_PRICE,onClick:()=>{if(coins<UNLOCK_PRICE){toast('Need '+UNLOCK_PRICE+' coins!');return;}spend(UNLOCK_PRICE);unlockSlot();resumePlay();}}]});}
canvas.addEventListener('pointerdown',onPointer);
let lastMoveT=0;canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||phase!=='play')return;const t=performance.now();if(t-lastMoveT<60)return;lastMoveT=t;
  const r=canvas.getBoundingClientRect();ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(ndc,camera);
  const h=raycaster.intersectObjects(vehicles.filter(v=>v.state==='lot'||v.state==='nudge').map(v=>v.mesh.hit),false);canvas.style.cursor=h.length||vipMode?'pointer':'default';});
$('btnSettings').onclick=()=>openSettings();
$('btnRestart').onclick=()=>{if(phase!=='play')return;Sfx.init();Sfx.click();confirmRestart();};
function setSoundUI(){const off=!!save.muted||(!save.sound&&save.music===false);$('sndWaves').classList.toggle('hidden',off);$('sndWaves2').classList.toggle('hidden',off);$('sndX').classList.toggle('hidden',!off);}
function toggleMute(){save.muted=!save.muted;if(!save.muted&&!save.sound&&save.music===false){save.sound=true;save.music=true;}persist();Sfx.init();Sfx.setMuted(!!save.muted);Sfx.setOn(save.sound);Sfx.setMusic(save.music!==false);setSoundUI();if(!save.muted&&save.sound)Sfx.click();}
$('btnSound').onclick=toggleMute;
$('btnAuto').onclick=()=>{Sfx.init();Sfx.click();toggleAuto();};
Sfx.on=save.sound;Sfx.musicOn=save.music!==false;Sfx.muted=!!save.muted;Sfx.sfxVol=save.sfxVol??0.85;Sfx.musicVol=save.musicVol??0.55;Sfx.styleIdx=save.musicStyle||0;setSoundUI();
$('bVip').onclick=()=>boosterTap('vip');$('bArrange').onclick=()=>boosterTap('arrange');$('bJumble').onclick=()=>boosterTap('jumble');$('bTime').onclick=()=>boosterTap('time');
$('vipCancel').onclick=()=>{Sfx.click();exitVip();checkDeadlock();};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;});canvas.addEventListener('webglcontextrestored',()=>location.reload());
let rotateDismissed=false;const rotGate=$('rotGate');
function needRotate(){return !rotateDismissed&&window.innerHeight>window.innerWidth&&window.innerWidth<=900;}
function syncRotateGate(){const show=needRotate();rotGate.classList.toggle('hidden',!show);if(!show&&!startHandler&&phase==='play'&&!settingsOpen&&paused){paused=false;last=performance.now();}}
$('rotSkip').onclick=()=>{Sfx.init();Sfx.click();rotateDismissed=true;syncRotateGate();};
window.addEventListener('resize',()=>{fitCamera();syncRotateGate();});window.addEventListener('orientationchange',()=>setTimeout(()=>{fitCamera();syncRotateGate();},250));
document.addEventListener('contextmenu',e=>e.preventDefault());
[['btnRestart','Restart level'],['btnSound','Toggle sound'],['btnAuto','Toggle auto-play for testing'],['btnSettings','Settings'],['bVip','Express bay booster'],['bArrange','Line up booster'],['bJumble','Repaint booster'],['bTime','2x Time booster']].forEach(p=>$(p[0]).setAttribute('aria-label',p[1]));
window.addEventListener('keydown',e=>{const k=e.key;if(startHandler&&!needRotate()&&(k==='Enter'||k===' ')){e.preventDefault();startHandler();return;}
  if(k==='Escape'||k==='p'||k==='P'){if(settingsOpen)closeSettings();else if(phase==='play'&&!startHandler)openSettings();}
  else if((k==='m'||k==='M')&&!startHandler){toggleMute();}
  else if((k==='a'||k==='A')&&!startHandler){Sfx.init();toggleAuto();}
  else if((k==='r'||k==='R')&&phase==='play'&&!startHandler){Sfx.init();Sfx.click();confirmRestart();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(Sfx.ctx)Sfx.ctx.suspend();}else{Sfx.resume();}});

/* ---------- main loop ---------- */
let last=performance.now(),gameTime=0;const _hp=new T.Vector3();
function simulate(dt){gameTime+=dt;
  if(phase==='play'&&!paused){
    for(const v of vehicles)if(v.state!=='gone')updateVehicle(v,dt);
    updateQueue(dt);
    if(timed&&phase==='play'){timeLeft-=dt;updateTimer();if(timeLeft<=0){timeLeft=0;failLevel('time');}}
    if(winTimer>0){winTimer-=dt;if(winTimer<=0){winTimer=-1;winLevel();}}
    if(tutHideT>0){tutHideT-=dt;if(tutHideT<=0){tutHideT=0;tutStep=0;setTut('');}}
    hintTimer+=dt;hintCheck-=dt;if(hintTimer>9&&!hintVeh&&!vipMode&&hintCheck<=0){hintCheck=0.35;const hv=pickHint();if(hv)showHand(hv);}
    if(hintVeh&&(hintVeh.state!=='lot'))hideHand();
    if(autoPlay&&!vipMode){autoCooldown-=dt;if(autoCooldown<=0){const av=pickAutoMove();if(av&&isFree(av)){dispatch(av);autoCooldown=0.26;}else autoCooldown=0.14;}}
  }else if(phase==='won'){
    for(const v of vehicles)if(v.state==='drive'||(v.state==='parked'&&v.leaveT>0))updateVehicle(v,dt);
  }
  updateFx(dt);updateHeli(dt);updateCrowdMatrices(gameTime);
  if(hintVeh){_hp.set(hintVeh.x,0.7,hintVeh.z).project(camera);handEl.style.left=((_hp.x+1)/2*window.innerWidth)+'px';handEl.style.top=((1-_hp.y)/2*window.innerHeight)+'px';}
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(0.05,(now-last)/1000);last=now;simulate(dt);renderer.render(scene,camera);}

/* ---------- boot ---------- */
buildEnvironment();setLoad(0.6,'Opening the lot…');
['car','van','bus'].forEach(buildVehGeo);setLoad(0.85,'Setting up rides…');
startLevel(level);
refreshTextTextures();
if(document.fonts&&document.fonts.load){document.fonts.load('40px "Lilita One"').then(refreshTextTextures,refreshTextTextures);document.fonts.ready.then(refreshTextTextures);}
setLoad(1,'Ready!');
setTimeout(()=>{$('loader').classList.add('hidden');hud.classList.remove('hidden');const st=$('start');st.classList.remove('hidden');paused=true;syncRotateGate();
  const go=()=>{st.classList.add('hidden');startHandler=null;rotateDismissed=true;rotGate.classList.add('hidden');Sfx.init();Sfx.resume();paused=false;last=performance.now();st.removeEventListener('pointerdown',go);};startHandler=go;st.addEventListener('pointerdown',go);},250);
requestAnimationFrame(frame);
}

let booted=false,threeLoading=false;
function boot(){if(booted||!window.THREE)return;booted=true;try{main();}catch(e){console.error(e);const m=document.getElementById('loadMsg');if(m)m.textContent=(window.WebGLRenderingContext?'Could not start the 3D engine: ':'Your browser does not support WebGL: ')+e.message;}}
function loadCdn(){if(booted||threeLoading)return;threeLoading=true;const u=document.createElement('script');u.src='https://unpkg.com/three@0.158.0/build/three.min.js';u.onload=()=>{threeLoading=false;boot();};u.onerror=()=>{const m=document.getElementById('loadMsg');if(m)m.textContent='Could not load the 3D engine.';};const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js';s.onload=()=>{threeLoading=false;boot();};s.onerror=()=>{document.head.appendChild(u);};document.head.appendChild(s);}
if(window.THREE){boot();}else{loadCdn();}
})();
