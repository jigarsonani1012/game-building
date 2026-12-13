(function () {
'use strict';

/* =====================================================================
   Logic Chain Master – single file build
   ===================================================================== */
var TAU = Math.PI * 2;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function easeOutBack(t) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
function $(s) { return document.querySelector(s); }
function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
var FONT = '"Arial Rounded MT Bold","Nunito","Varela Round","Trebuchet MS",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

/* ---------- persistence ---------- */
var SAVE_KEY = 'logic-chain-master-data';
var VALID_TOOLS = ['pencil', 'brush', 'pen', 'wand', 'neon', 'quill', 'none'];
var VALID_BOARDS = ['classic', 'pond', 'obsidian', 'cosmos', 'sakura', 'xmas'];
var save = { unlocked: 1, coins: 25, sound: true, vib: true, tool: 'pencil', ownedTools: ['pencil', 'none'], board: 'classic', ownedBoards: ['classic'], daily: { streak: 0, lastDate: '', total: 0 } };
try {
  var _raw = localStorage.getItem(SAVE_KEY), _migrated = false;
  if (!_raw) { _raw = localStorage.getItem('logic-chain-master-v1'); if (_raw) _migrated = true; }
  var _s = _raw ? JSON.parse(_raw) : null;
  if (_s && typeof _s === 'object') { for (var k in _s) save[k] = _s[k]; }
  if (_migrated) { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); localStorage.removeItem('logic-chain-master-v1'); }
} catch (e) {}
if ('stars' in save) delete save.stars;
if ('seen' in save) delete save.seen;
if ('run' in save) delete save.run;
if (save.vib === undefined) save.vib = true;
if (!Array.isArray(save.ownedTools)) save.ownedTools = ['pencil', 'none'];
save.ownedTools = save.ownedTools.filter(function (id) { return VALID_TOOLS.indexOf(id) >= 0; });
if (save.ownedTools.indexOf('pencil') < 0) save.ownedTools.unshift('pencil');
if (save.ownedTools.indexOf('none') < 0) save.ownedTools.push('none');
if (VALID_TOOLS.indexOf(save.tool) < 0) save.tool = 'pencil';
if (!Array.isArray(save.ownedBoards)) save.ownedBoards = ['classic'];
save.ownedBoards = save.ownedBoards.filter(function (id) { return VALID_BOARDS.indexOf(id) >= 0; });
if (save.ownedBoards.indexOf('classic') < 0) save.ownedBoards.unshift('classic');
if (VALID_BOARDS.indexOf(save.board) < 0) save.board = 'classic';
if (!save.daily || typeof save.daily !== 'object') save.daily = { streak: 0, lastDate: '', total: 0 };
var legacyDone = save.daily.done && typeof save.daily.done === 'object' ? Object.keys(save.daily.done).length : 0;
if (save.daily.total === undefined) save.daily.total = legacyDone;
if ('done' in save.daily) delete save.daily.done;
if ('run' in save.daily) delete save.daily.run;
if (save.coins === undefined) {
  save.coins = 25 + Math.max(0, (save.unlocked | 0) - 1) * 20 + (save.daily.total | 0) * 40;
}
var sessionTips = {};
var lastEarnedCoins = 0;
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function updateShopBadge() {
  var ts = $('#tShop');
  if (!ts) return;
  var owned = save.ownedTools || ['pencil', 'none'], ownedB = save.ownedBoards || ['classic'], canBuy = false;
  for (var i = 0; i < TOOLS.length; i++) {
    var t = TOOLS[i];
    if (t.draw && owned.indexOf(t.id) < 0 && (save.coins | 0) >= t.price) { canBuy = true; break; }
  }
  if (!canBuy) {
    for (var j = 0; j < BOARDS.length; j++) {
      var b = BOARDS[j];
      if (ownedB.indexOf(b.id) < 0 && (save.coins | 0) >= b.price) { canBuy = true; break; }
    }
  }
  ts.classList.toggle('has-buy', canBuy);
}
function updatePlaySub() {
  var u = Math.max(1, save.unlocked);
  $('#playSub').textContent = 'Level ' + u;
  updateDailyBtn();
  updateShopBadge();
}

/* =====================================================================
   PUZZLE GENERATOR  (Hamiltonian king-path + uniqueness-checked clues)
   ===================================================================== */
//#GEN-START
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a,r){for(var i=a.length-1;i>0;i--){var j=(r()*(i+1))|0;var tmp=a[i];a[i]=a[j];a[j]=tmp;}return a;}
function cutoutMask(cols,rows,shape){
  if(!shape||shape==='none') return null;
  var N=cols*rows, m=new Uint8Array(N); m.fill(1);
  function off(x,y){ if(x>=0&&x<cols&&y>=0&&y<rows) m[y*cols+x]=0; }
  if(shape==='chamfer'){
    off(0,0); off(cols-1,0); off(0,rows-1); off(cols-1,rows-1);
  } else if(shape==='waist'){
    var my=(rows/2)|0; off(0,my); off(cols-1,my);
    if(rows>=8){ off(0,my-1); off(cols-1,my-1); }
  } else if(shape==='diamond'&&cols>=6&&rows>=6){
    off(0,0); off(1,0); off(0,1);
    off(cols-1,0); off(cols-2,0); off(cols-1,1);
    off(0,rows-1); off(1,rows-1); off(0,rows-2);
    off(cols-1,rows-1); off(cols-2,rows-1); off(cols-1,rows-2);
  } else if(shape==='arch'){
    off(0,0); off(cols-1,0); off((cols/2)|0,rows-1);
    if(cols%2===0) off(((cols/2)|0)-1,rows-1);
  } else if(shape==='ring'&&cols>=6&&rows>=6){
    var cx=(cols/2)|0, cy=(rows/2)|0;
    if(cols>=7&&rows>=7){ off(cx,cy); off(cx-1,cy); off(cx,cy-1); off(cx-1,cy-1); }
    else off(cx,cy);
  }
  return m;
}
function buildNB(cols,rows,mask){
  var nb=[];
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
    var id=y*cols+x, l=[];
    if(!mask||mask[id]){
      for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;
        var X=x+dx,Y=y+dy, nid=Y*cols+X;
        if(X>=0&&X<cols&&Y>=0&&Y<rows&&(!mask||mask[nid]))l.push(nid);
      }
    }
    nb.push(l);
  }
  return nb;
}
function genPath(cols,rows,nb,rng,mask){
  var N=cols*rows, active=[];
  for(var c=0;c<N;c++) if(!mask||mask[c]) active.push(c);
  var T=active.length;
  for(var att=0;att<600;att++){
    var vis=new Uint8Array(N),cur=active[(rng()*T)|0],p=[cur];vis[cur]=1;
    while(p.length<T){
      var best=-1,bs=1e9,opts=nb[cur];
      for(var i=0;i<opts.length;i++){
        var m=opts[i];if(vis[m])continue;
        var d=0,o2=nb[m];for(var j=0;j<o2.length;j++)if(!vis[o2[j]])d++;
        if(d===0&&p.length<T-1)d=50;
        var diag=(m%cols!==cur%cols)&&(((m/cols)|0)!==((cur/cols)|0));
        var s=d+rng()*4-(diag?1.5:0);
        if(s<bs){bs=s;best=m;}
      }
      if(best<0)break;
      vis[best]=1;p.push(best);cur=best;
    }
    if(p.length===T)return p;
  }
  // DFS fallback with degree ordering
  var vis2=new Uint8Array(N), out=[], steps=0;
  function dfs(u){
    if(++steps>200000)return false;
    vis2[u]=1; out.push(u);
    if(out.length===T)return true;
    var o=nb[u].filter(function(m){return !vis2[m];});
    o.sort(function(a,b){
      var da=0,db=0,na=nb[a],nb2=nb[b];
      for(var i=0;i<na.length;i++)if(!vis2[na[i]])da++;
      for(var j=0;j<nb2.length;j++)if(!vis2[nb2[j]])db++;
      return da-db;
    });
    for(var k=0;k<o.length;k++) if(dfs(o[k]))return true;
    vis2[u]=0; out.pop(); return false;
  }
  for(var s0=0;s0<active.length;s0++){ steps=0; if(dfs(active[s0]))return out; }
  return active;
}
function chooseHidden(path,nb,cfg,rng,n,cols){
  var N=path.length,Hd=new Uint8Array(N+2),numAt=new Int16Array(N);
  for(var i=0;i<N;i++)numAt[path[i]]=i+1;
  function adj(a,b){return Math.abs(a%cols-b%cols)<=1&&Math.abs(((a/cols)|0)-((b/cols)|0))<=1;}
  function valid(){
    var linked=new Uint8Array(N);
    for(var k=1;k<N;k++){
      var ck=path[k-1];linked[ck]=1;
      if(!Hd[k+1])continue;
      var c=0,o=nb[ck];
      for(var j=0;j<o.length;j++){
        var m=o[j];if(linked[m]||!Hd[numAt[m]])continue;
        if(k+2<=N&&!Hd[k+2]&&!adj(m,path[k+1]))continue;
        c++;
      }
      if(c>cfg.amb)return false;
    }
    return true;
  }
  var order=[];for(var k2=2;k2<N;k2++){if(n===1&&k2<=3)continue;order.push(k2);}
  shuffle(order,rng);
  var target=Math.round(N*cfg.hide),cnt=0;
  for(var t=0;t<order.length&&cnt<target;t++){var kk=order[t];Hd[kk]=1;if(valid())cnt++;else Hd[kk]=0;}
  return Hd;
}
function makePuzzle(cols,rows,cfg,seed,n){
  var R=mulberry32(seed),G=cols*rows,mask=cutoutMask(cols,rows,cfg&&cfg.shape),nb=buildNB(cols,rows,mask);
  var path=genPath(cols,rows,nb,R,mask),T=path.length;
  var num=new Int16Array(G);for(var i=0;i<T;i++)num[path[i]]=i+1;
  var hidNum=chooseHidden(path,nb,cfg,R,n,cols),hidden=[];
  for(var c=0;c<G;c++)hidden.push(num[c]>0&&!!hidNum[num[c]]);
  return {cols:cols,rows:rows,N:T,num:num,hidden:hidden,mask:mask};
}
//#GEN-END


/* =====================================================================
   PROCEDURAL PAINTINGS (100% Canvas, Offline)
   ===================================================================== */
function rgbS(c,a){ if(a===undefined||a>=1) return 'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')'; return 'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+Math.max(0,a).toFixed(3)+')'; }
function rgb2hsl(c){ var r=c[0]/255,g=c[1]/255,b=c[2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2; if(mx!==mn){ var d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); if(mx===r)h=(g-b)/d+(g<b?6:0); else if(mx===g)h=(b-r)/d+2; else h=(r-g)/d+4; h/=6; } return [h,s,l]; }
function hsl2rgb(h,s,l){ function f(p,q,t){ if(t<0)t+=1; if(t>1)t-=1; if(t<1/6)return p+(q-p)*6*t; if(t<1/2)return q; if(t<2/3)return p+(q-p)*(2/3-t)*6; return p; } var r,g,b; if(s===0){r=g=b=l;} else { var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q; r=f(p,q,h+1/3); g=f(p,q,h); b=f(p,q,h-1/3);} return [r*255,g*255,b*255]; }
function lg(g,x0,y0,x1,y1,stops){ var gr=g.createLinearGradient(x0,y0,x1,y1); for(var i=0;i<stops.length;i++) gr.addColorStop(stops[i][0],stops[i][1]); return gr; }
function glow(g,x,y,r,col,a){ var gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,rgbS(col,a)); gr.addColorStop(1,rgbS(col,0)); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); }
function ridge(g,w,h,base,amp,rng,color,sharp){
  var p=[rng()*7,rng()*7,rng()*7,rng()*7], f=[1+rng()*1.2,2.3+rng()*1.5,5+rng()*3,11+rng()*5];
  g.beginPath(); g.moveTo(0,h);
  for(var x=0;x<=w+2;x+=2){
    var u=x/w*Math.PI*2, y;
    if(sharp) y=base-amp*(0.55*Math.abs(Math.sin(u*f[0]*0.5+p[0]))+0.3*Math.abs(Math.sin(u*f[1]*0.5+p[1]))+0.1*Math.sin(u*f[2]+p[2])+0.05*Math.sin(u*f[3]+p[3]));
    else y=base-amp*(0.5+0.32*Math.sin(u*f[0]*0.5+p[0])+0.15*Math.sin(u*f[1]*0.5+p[1])+0.04*Math.sin(u*f[2]+p[2]));
    g.lineTo(x,y);
  }
  g.lineTo(w,h); g.closePath(); g.fillStyle=color; g.fill();
}
function cloud(g,x,y,cw,ch,col,a,rng){
  for(var i=0;i<7;i++){ var ex=x+(rng()-.5)*cw, ey=y+(rng()-.5)*ch*0.6, rx=cw*(0.18+rng()*0.25), ry=ch*(0.3+rng()*0.3);
    g.fillStyle=rgbS(col,a*(0.5+rng()*0.5)); g.beginPath(); g.ellipse(ex,ey,rx,ry,0,0,Math.PI*2); g.fill(); }
}
function pick(arr,rng){ return arr[(rng()*arr.length)|0]; }
function parseCol(s){
  if(s.charAt(0)==='#') return hex(s);
  var m=s.match(/\d+/g); return m?[+m[0],+m[1],+m[2]]:[180,220,255];
}
function star4(g,x,y,r,col){
  g.fillStyle=col; g.beginPath();
  g.moveTo(x,y-r); g.quadraticCurveTo(x,y,x+r,y); g.quadraticCurveTo(x,y,x,y+r);
  g.quadraticCurveTo(x,y,x-r,y); g.quadraticCurveTo(x,y,x,y-r); g.fill();
}
function drawCosmic(g,w,h,rng,M){
  var sx=w*(0.35+rng()*0.3), sy=h*(0.38+rng()*0.2), pr=Math.min(w,h)*(0.18+rng()*0.06);
  g.fillStyle=lg(g,0,0,w,h,[[0,M.sky[0]],[0.55,M.sky[1]],[1,M.sky[2]]]); g.fillRect(0,0,w,h);
  for(var nb=0;nb<4;nb++) glow(g,rng()*w,rng()*h,w*(0.3+rng()*0.32),parseCol(nb%2?M.acc:M.acc2),0.28);
  for(var s=0;s<70;s++){
    var stx=rng()*w, sty=rng()*h, sr=Math.max(0.7,w*(0.002+rng()*0.004));
    g.fillStyle='rgba(255,255,255,'+(0.25+rng()*0.75).toFixed(2)+')'; g.beginPath(); g.arc(stx,sty,sr,0,7); g.fill();
    if(s<6) star4(g,stx,sty,sr*4.5,'rgba(255,255,255,0.85)');
  }
  var ang=(rng()<0.5?-0.34:0.34)+(rng()-0.5)*0.12;
  function ringArc(a0,a1){
    g.save(); g.translate(sx,sy); g.rotate(ang);
    g.strokeStyle=M.acc2; g.lineWidth=Math.max(3,pr*0.18); g.beginPath(); g.ellipse(0,0,pr*2.02,pr*0.54,0,a0,a1); g.stroke();
    g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=Math.max(1,pr*0.04); g.beginPath(); g.ellipse(0,0,pr*1.82,pr*0.48,0,a0,a1); g.stroke();
    g.strokeStyle=M.acc; g.lineWidth=Math.max(1.5,pr*0.08); g.beginPath(); g.ellipse(0,0,pr*1.6,pr*0.41,0,a0,a1); g.stroke();
    g.restore();
  }
  ringArc(Math.PI,TAU);
  glow(g,sx,sy,pr*2.2,parseCol(M.acc),0.36);
  g.save(); g.beginPath(); g.arc(sx,sy,pr,0,7); g.clip();
  g.fillStyle=lg(g,sx-pr,sy-pr,sx+pr,sy+pr,[[0,M.cel],[0.55,M.water[0]],[1,M.sil]]); g.fillRect(sx-pr,sy-pr,pr*2,pr*2);
  g.save(); g.translate(sx,sy); g.rotate(ang);
  for(var b=-3;b<=3;b++){ g.fillStyle=b%2?'rgba(255,255,255,0.12)':'rgba(0,0,0,0.12)'; g.fillRect(-pr*1.2,b*pr*0.24,pr*2.4,pr*0.12); }
  g.restore();
  g.fillStyle='rgba(8,6,24,0.42)'; g.beginPath(); g.arc(sx+pr*0.36,sy+pr*0.24,pr*1.04,0,7); g.fill();
  g.restore();
  ringArc(0,Math.PI);
  // diagonal stardust band & sunlit crescent rim on moons
  for(var sd=0;sd<24;sd++){ glow(g,lerp(0,w,sd/24),lerp(h*0.85,h*0.15,sd/24)+(rng()-0.5)*h*0.18,pr*0.24,parseCol(sd%2?M.acc:M.cel),0.16); }
  for(var m=0;m<2;m++){ var mx=sx+(m?-1:1)*pr*(1.48+rng()*0.6), my=sy+(rng()-0.5)*pr*1.3, mr=pr*(0.11+rng()*0.07); g.fillStyle=M.cel; g.beginPath(); g.arc(mx,my,mr,0,7); g.fill(); glow(g,mx,my,mr*2.2,parseCol(M.cel),0.32); }
}
function drawKoiPond(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,w,h,[[0,M.water[0]],[0.55,M.water[1]],[1,M.sil]]); g.fillRect(0,0,w,h);
  for(var rp=0;rp<6;rp++){ g.strokeStyle='rgba(255,255,255,0.16)'; g.lineWidth=1.5; g.beginPath(); g.arc(rng()*w,rng()*h,w*(0.06+rng()*0.18),0,TAU); g.stroke(); }
  for(var k=0;k<3;k++){
    var kx=w*(0.18+rng()*0.64), ky=h*(0.2+rng()*0.6), ka=rng()*TAU, kl=w*(0.085+rng()*0.04);
    g.save(); g.translate(kx,ky); g.rotate(ka);
    g.fillStyle='rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(0,kl*0.18,kl*1.05,kl*0.34,0,0,TAU); g.fill();
    g.fillStyle=k%2?M.acc2:M.acc;
    g.beginPath(); g.ellipse(-kl*0.1,kl*0.35,kl*0.26,kl*0.14,-0.6,0,TAU); g.fill();
    g.beginPath(); g.ellipse(-kl*0.1,-kl*0.35,kl*0.26,kl*0.14,0.6,0,TAU); g.fill();
    g.beginPath(); g.moveTo(-kl*0.85,0); g.lineTo(-kl*1.48,-kl*0.38); g.lineTo(-kl*1.2,0); g.lineTo(-kl*1.48,kl*0.38); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(kl,0); g.bezierCurveTo(kl*0.4,-kl*0.42,-kl*0.35,-kl*0.22,-kl*0.9,0); g.bezierCurveTo(-kl*0.35,kl*0.22,kl*0.4,kl*0.42,kl,0); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.ellipse(kl*0.15,0,kl*0.32,kl*0.18,0,0,TAU); g.fill();
    g.fillStyle=M.sil; g.beginPath(); g.arc(kl*0.65,-kl*0.12,kl*0.05,0,7); g.arc(kl*0.65,kl*0.12,kl*0.05,0,7); g.fill();
    g.restore();
  }
  for(var p=0;p<7;p++){
    var px=w*(0.1+rng()*0.8), py=h*(0.1+rng()*0.8), pr=w*(0.06+rng()*0.06), ang=rng()*TAU;
    g.fillStyle='rgba(0,0,0,0.2)'; g.beginPath(); g.arc(px+pr*0.08,py+pr*0.12,pr*1.02,0,TAU); g.fill();
    g.fillStyle=p%2?M.mtn[0]:M.mtn[1]; g.beginPath(); g.moveTo(px,py); g.arc(px,py,pr,ang+0.35,ang+TAU-0.35); g.closePath(); g.fill();
    g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=1; for(var v=0;v<6;v++){ var va=ang+0.6+v*0.85; g.beginPath(); g.moveTo(px,py); g.lineTo(px+Math.cos(va)*pr*0.85,py+Math.sin(va)*pr*0.85); g.stroke(); }
    if(rng()<0.48){
      for(var tier=0;tier<2;tier++){ g.fillStyle=tier?M.acc2:M.cel; for(var pt=0;pt<6;pt++){ var pa=pt/6*TAU+tier*0.5; g.beginPath(); g.ellipse(px+Math.cos(pa)*pr*(0.28-tier*0.1),py+Math.sin(pa)*pr*(0.28-tier*0.1),pr*(0.28-tier*0.08),pr*(0.12-tier*0.03),pa,0,TAU); g.fill(); } }
      g.fillStyle=M.acc; g.beginPath(); g.arc(px,py,pr*0.13,0,TAU); g.fill();
    }
  }
}
function drawCrystalCave(g,w,h,rng,M){
  var hz=h*0.66;
  g.fillStyle=lg(g,0,0,0,hz,[[0,M.sil],[0.6,M.sky[0]],[1,M.sky[1]]]); g.fillRect(0,0,w,hz+2);
  g.fillStyle=lg(g,0,hz,0,h,[[0,M.water[0]],[1,M.sil]]); g.fillRect(0,hz,w,h-hz);
  function spire(cx,by,cw,ch,dir,tilt){
    g.save(); g.translate(cx,by); g.rotate(tilt);
    var tipY=dir*ch, shY=dir*ch*0.72;
    g.fillStyle=lg(g,0,0,0,tipY,[[0,M.mtn[1]],[0.65,M.acc],[1,M.cel]]);
    g.beginPath(); g.moveTo(-cw*0.5,0); g.lineTo(-cw*0.36,shY); g.lineTo(0,tipY); g.lineTo(cw*0.36,shY); g.lineTo(cw*0.5,0); g.closePath(); g.fill();
    g.fillStyle='rgba(255,255,255,0.34)'; g.beginPath(); g.moveTo(-cw*0.5,0); g.lineTo(-cw*0.36,shY); g.lineTo(0,tipY); g.lineTo(0,0); g.closePath(); g.fill();
    g.fillStyle='rgba(0,0,0,0.2)'; g.beginPath(); g.moveTo(0,0); g.lineTo(0,tipY); g.lineTo(cw*0.36,shY); g.lineTo(cw*0.5,0); g.closePath(); g.fill();
    g.restore();
  }
  for(var i=0;i<16;i++){
    var top=i<7, cx=rng()*w, cw=w*(0.045+rng()*0.055), ch=h*(0.14+rng()*0.25), by=top?0:hz+rng()*(h-hz)*0.55, dir=top?1:-1, tlt=(rng()-0.5)*0.32;
    if(!top) glow(g,cx,by-ch*0.5,cw*2.1,parseCol(M.acc),0.32);
    spire(cx,by,cw,ch,dir,tlt);
    if(!top && by>hz){ g.globalAlpha=0.22; spire(cx,by,cw*0.9,ch*0.55,1,-tlt); g.globalAlpha=1; }
  }
  for(var sp=0;sp<26;sp++){ var sx=rng()*w, sy=rng()*h; g.fillStyle=M.cel; g.beginPath(); g.arc(sx,sy,Math.max(1,w*0.005),0,7); g.fill(); if(sp<5) star4(g,sx,sy,w*0.025,M.cel); }
}
function drawMandala(g,w,h,rng,M){
  var cx=w*0.5, cy=h*0.5, R=Math.min(w,h)*0.48, pet=pick([8,10,12],rng);
  g.fillStyle=lg(g,0,0,w,h,[[0,M.sky[0]],[0.5,M.sky[1]],[1,M.sky[2]]]); g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,0.08)';
  for(var r=0;r<pet*2;r++){ var a0=r/(pet*2)*TAU; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,Math.max(w,h),a0,a0+TAU/(pet*4)); g.closePath(); g.fill(); }
  glow(g,cx,cy,R*1.25,parseCol(M.acc),0.48);
  var cols=[M.mtn[1],M.acc,M.water[0],M.acc2,M.cel];
  for(var layer=4;layer>=0;layer--){
    var lr=R*(0.24+layer*0.18), rot=layer*Math.PI/pet;
    for(var i=0;i<pet;i++){
      var a=i/pet*TAU+rot;
      g.save(); g.translate(cx,cy); g.rotate(a);
      g.fillStyle=cols[layer]; g.strokeStyle=M.sil; g.lineWidth=Math.max(1.4,w*0.007);
      g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(lr*0.6,-lr*0.26,lr,0); g.quadraticCurveTo(lr*0.6,lr*0.26,0,0); g.fill(); g.stroke();
      g.fillStyle=M.cel; g.beginPath(); g.arc(lr*0.72,0,Math.max(1.4,lr*0.055),0,TAU); g.fill();
      g.restore();
    }
  }
  g.fillStyle=M.cel; g.strokeStyle=M.sil; g.lineWidth=Math.max(2,w*0.01); g.beginPath(); g.arc(cx,cy,R*0.14,0,TAU); g.fill(); g.stroke();
  g.fillStyle=M.acc; g.beginPath(); g.arc(cx,cy,R*0.07,0,TAU); g.fill();
}
function drawSkyIslands(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,0,h,[[0,M.sky[0]],[0.45,M.sky[1]],[0.82,M.sky[2]],[1,M.sky[3]]]); g.fillRect(0,0,w,h);
  var sx=w*(0.25+rng()*0.5), sy=h*0.2; glow(g,sx,sy,w*0.42,parseCol(M.cel),0.5); g.fillStyle=M.cel; g.beginPath(); g.arc(sx,sy,w*0.08,0,7); g.fill();
  for(var c=0;c<6;c++) cloud(g,rng()*w,h*(0.55+rng()*0.38),w*0.45,h*0.07,[255,255,255],0.48,rng);
  var pts=[];
  for(var i=0;i<3;i++){
    var ix=w*(0.2+i*0.3+(rng()-0.5)*0.06), iy=h*(0.36+i*0.11), iw=w*(0.18-i*0.025), ih=h*(0.16-i*0.02);
    pts.push([ix,iy,iw,ih]);
    g.fillStyle=M.mtn[i%3]; g.beginPath(); g.moveTo(ix-iw,iy); g.lineTo(ix+iw,iy); g.lineTo(ix+iw*0.35,iy+ih); g.lineTo(ix-iw*0.2,iy+ih*0.85); g.closePath(); g.fill();
    g.fillStyle=M.acc; g.beginPath(); g.ellipse(ix,iy,iw*1.04,ih*0.22,0,0,TAU); g.fill();
    if(i===0){ g.fillStyle='rgba(255,255,255,0.78)'; g.fillRect(ix-iw*0.12,iy+ih*0.08,iw*0.18,h*0.38); cloud(g,ix-iw*0.03,iy+ih*0.08+h*0.38,iw*0.9,h*0.06,[255,255,255],0.6,rng); }
    if(i===1){ g.fillStyle=M.sil; g.fillRect(ix-iw*0.24,iy-ih*0.35,iw*0.48,ih*0.28); g.fillStyle=M.acc2; g.fillRect(ix-iw*0.08,iy-ih*0.26,iw*0.16,ih*0.14); }
    for(var t=0;t<3;t++){ var tx=ix+(t-1)*iw*0.42; g.fillStyle=M.sil; g.beginPath(); g.moveTo(tx-iw*0.14,iy-ih*0.1); g.lineTo(tx,iy-ih*0.65); g.lineTo(tx+iw*0.14,iy-ih*0.1); g.fill(); }
  }
  g.strokeStyle=M.sil; g.lineWidth=Math.max(1.2,w*0.005); g.beginPath();
  g.moveTo(pts[0][0]+pts[0][2]*0.7,pts[0][1]-pts[0][3]*0.05); g.quadraticCurveTo((pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2+h*0.05,pts[1][0]-pts[1][2]*0.7,pts[1][1]-pts[1][3]*0.05); g.stroke();
  // dreamy floating lantern motes drifting upward
  for(var lm=0;lm<12;lm++){ var lx=w*(0.15+rng()*0.7), ly=h*(0.08+rng()*0.48); glow(g,lx,ly,w*0.035,parseCol(M.acc2),0.55); g.fillStyle='#fffbe8'; g.beginPath(); g.arc(lx,ly,Math.max(1,w*0.005),0,TAU); g.fill(); }
}
function drawJellyAbyss(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,0,h,[[0,M.sky[0]],[0.5,M.water[1]],[1,M.sil]]); g.fillRect(0,0,w,h);
  for(var b=0;b<35;b++){ var bx=rng()*w, by=rng()*h; glow(g,bx,by,w*0.03,parseCol(b%2?M.acc:M.acc2),0.35); g.fillStyle='#fff'; g.beginPath(); g.arc(bx,by,Math.max(1,w*0.005),0,7); g.fill(); }
  for(var j=0;j<4;j++){
    var jx=w*(0.18+j*0.22+(rng()-0.5)*0.08), jy=h*(0.24+rng()*0.38), jr=w*(0.06+rng()*0.045), col=j%2?M.acc:M.acc2;
    glow(g,jx,jy,jr*2.4,parseCol(col),0.46);
    g.strokeStyle=col; g.lineWidth=Math.max(1.5,w*0.007);
    for(var t=-2;t<=2;t++){ g.beginPath(); g.moveTo(jx+t*jr*0.28,jy); g.bezierCurveTo(jx+t*jr*0.55,jy+jr*0.8,jx+t*jr*0.05,jy+jr*1.6,jx+t*jr*0.25,jy+jr*2.5); g.stroke(); }
    g.fillStyle=col; g.beginPath(); g.arc(jx,jy,jr,Math.PI,TAU);
    for(var sc=3;sc>=-3;sc--) g.arc(jx+sc*jr*0.28,jy,jr*0.16,0,Math.PI);
    g.closePath(); g.fill();
    g.fillStyle='rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(jx-jr*0.28,jy-jr*0.42,jr*0.3,jr*0.16,-0.4,0,TAU); g.fill();
  }
}
function drawRainyStreet(g,w,h,rng,M){
  var hz=h*0.58;
  g.fillStyle=lg(g,0,0,0,hz,[[0,M.sky[0]],[0.7,M.sky[1]],[1,M.sky[2]]]); g.fillRect(0,0,w,hz+2);
  g.fillStyle=lg(g,0,hz,0,h,[[0,M.mtn[2]],[1,M.sil]]); g.fillRect(0,hz,w,h-hz);
  for(var b=0;b<5;b++){
    var bx=b*w*0.2, bh=h*(0.26+rng()*0.22); g.fillStyle=M.sil; g.fillRect(bx,hz-bh,w*0.21,bh+2);
    g.fillStyle=b%2?M.acc:M.acc2; for(var wy=hz-bh+h*0.04;wy<hz-h*0.04;wy+=h*0.055) for(var wx=bx+w*0.03;wx<bx+w*0.17;wx+=w*0.055) if(rng()<0.65) g.fillRect(wx,wy,w*0.032,h*0.032);
  }
  for(var l=0;l<3;l++){
    var lx=w*(0.16+l*0.34), ly=hz-h*0.18;
    glow(g,lx,ly,w*0.16,parseCol(M.acc),0.6); g.fillStyle='#fffbe8'; g.beginPath(); g.arc(lx,ly,w*0.022,0,7); g.fill();
    g.fillStyle=M.sil; g.fillRect(lx-1.5,ly,3,hz-ly);
    g.fillStyle=lg(g,lx,hz,lx,h,[[0,rgbS(parseCol(M.acc),0.45)],[1,rgbS(parseCol(M.acc),0)]]); g.fillRect(lx-w*0.04,hz,w*0.08,h-hz);
  }
  var ux=w*(0.35+rng()*0.3), uy=hz+h*0.18;
  g.fillStyle=M.sil; g.fillRect(ux-w*0.015,uy-h*0.11,w*0.03,h*0.12);
  g.fillStyle=M.acc2; g.beginPath(); g.arc(ux,uy-h*0.12,w*0.075,Math.PI,TAU); g.fill();
  g.fillStyle='rgba(255,215,130,0.22)'; g.beginPath(); g.ellipse(ux+w*0.02,hz+h*0.26,w*0.18,h*0.04,0,0,TAU); g.fill();
  g.strokeStyle='rgba(255,255,255,0.22)'; g.lineWidth=1;
  for(var rn=0;rn<45;rn++){ var rx=rng()*w, ry=rng()*h; g.beginPath(); g.moveTo(rx,ry); g.lineTo(rx-w*0.012,ry+h*0.04); g.stroke(); }
  for(var pd=0;pd<4;pd++){ g.strokeStyle='rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(rng()*w,hz+h*0.08+rng()*(h-hz)*0.8,w*0.05,h*0.015,0,0,TAU); g.stroke(); }
}
function drawOrigamiWaves(g,w,h,rng,M){
  var hz=h*0.52;
  g.fillStyle=lg(g,0,0,0,hz,[[0,M.sky[0]],[0.5,M.sky[1]],[1,M.sky[3]]]); g.fillRect(0,0,w,hz+2);
  var sx=w*(0.3+rng()*0.4), sy=hz-h*0.1, sr=w*0.11;
  g.fillStyle=M.cel; g.beginPath();
  for(var i=0;i<8;i++){ var a=i/8*TAU; if(i) g.lineTo(sx+Math.cos(a)*sr,sy+Math.sin(a)*sr); else g.moveTo(sx+Math.cos(a)*sr,sy+Math.sin(a)*sr); }
  g.closePath(); g.fill();
  g.fillStyle=M.water[1]; g.fillRect(0,hz,w,h-hz);
  for(var r=0;r<4;r++){
    var y0=hz+r*h*0.12, y1=y0+h*0.16, cols=5+r;
    for(var c=0;c<cols;c++){
      var x0=(c/cols)*w, x1=((c+1)/cols)*w, xm=(x0+x1)/2+(rng()-0.5)*w*0.06, ym=y0+(rng()-0.5)*h*0.05;
      g.fillStyle=(c+r)%2?M.water[0]:M.mtn[r%3]; g.beginPath(); g.moveTo(x0,y1); g.lineTo(xm,ym); g.lineTo(x1,y1); g.closePath(); g.fill();
      g.fillStyle='rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(x0,y1); g.lineTo(xm,ym); g.lineTo(xm,y1); g.closePath(); g.fill();
    }
  }
  for(var cr=0;cr<3;cr++){ var cx=w*(0.2+cr*0.28), cy=h*(0.16+rng()*0.18), cs=w*0.04; g.fillStyle=M.sil; g.beginPath(); g.moveTo(cx-cs,cy); g.lineTo(cx,cy-cs*0.4); g.lineTo(cx+cs,cy+cs*0.2); g.lineTo(cx-cs*0.2,cy+cs*0.5); g.closePath(); g.fill(); }
}
function drawGlowingFungi(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,0,h,[[0,M.sil],[0.6,M.sky[0]],[1,M.sky[1]]]); g.fillRect(0,0,w,h);
  for(var tr=0;tr<5;tr++){ g.fillStyle='rgba(0,0,0,0.28)'; g.fillRect(rng()*w,0,w*(0.05+rng()*0.06),h); }
  g.fillStyle=M.mtn[2]; g.fillRect(0,h*0.74,w,h*0.26);
  for(var m=0;m<5;m++){
    var mx=w*(0.12+m*0.19+(rng()-0.5)*0.06), mh=h*(0.16+rng()*0.26), cw=w*(0.06+rng()*0.05), my=h*(0.84-rng()*0.08), col=m%2?M.acc:M.acc2;
    g.fillStyle=M.cel; g.fillRect(mx-cw*0.14,my-mh,cw*0.28,mh);
    glow(g,mx,my-mh,cw*1.9,parseCol(col),0.5);
    g.fillStyle=col; g.beginPath(); g.arc(mx,my-mh,cw,Math.PI,TAU); g.closePath(); g.fill();
    g.fillStyle='rgba(255,255,255,0.55)'; for(var d=-1;d<=1;d++){ g.beginPath(); g.arc(mx+d*cw*0.42,my-mh-cw*0.38+Math.abs(d)*cw*0.12,cw*0.11,0,7); g.fill(); }
  }
  for(var sp=0;sp<26;sp++){ glow(g,rng()*w,rng()*h*0.8,w*0.025,parseCol(M.acc),0.45); }
}
function drawFerrisNight(g,w,h,rng,M){
  var hz=h*0.64, cx=w*0.5, cy=h*0.36, R=Math.min(w,h)*0.27;
  g.fillStyle=lg(g,0,0,0,hz,[[0,M.sky[0]],[0.6,M.sky[1]],[1,M.sky[2]]]); g.fillRect(0,0,w,hz+2);
  g.fillStyle=lg(g,0,hz,0,h,[[0,M.water[0]],[1,M.sil]]); g.fillRect(0,hz,w,h-hz);
  function wheel(yCenter,scY){
    g.save(); g.translate(cx,yCenter); g.scale(1,scY);
    glow(g,0,0,R*1.4,parseCol(M.acc),0.32);
    g.strokeStyle=M.cel; g.lineWidth=Math.max(2,w*0.01); g.beginPath(); g.arc(0,0,R,0,TAU); g.stroke();
    for(var s=0;s<12;s++){
      var a=s/12*TAU; g.strokeStyle='rgba(255,255,255,0.45)'; g.lineWidth=1; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a)*R,Math.sin(a)*R); g.stroke();
      g.fillStyle=s%2?M.acc:M.acc2; g.beginPath(); g.arc(Math.cos(a)*R,Math.sin(a)*R,Math.max(2.5,R*0.08),0,7); g.fill();
    }
    g.strokeStyle=M.sil; g.lineWidth=Math.max(3,w*0.018); g.beginPath(); g.moveTo(-R*0.42,hz-yCenter); g.lineTo(0,0); g.lineTo(R*0.42,hz-yCenter); g.stroke();
    g.restore();
  }
  g.globalAlpha=0.28; wheel(hz+h*0.2,-0.75); g.globalAlpha=1; wheel(cy,1);
  // nostalgic boardwalk pier lights
  g.fillStyle=M.sil; g.fillRect(0,hz-h*0.018,w,h*0.028);
  for(var pl=0;pl<11;pl++){ var px=w*(0.06+pl*0.088); glow(g,px,hz-h*0.025,w*0.035,parseCol(pl%2?M.acc:M.acc2),0.55); g.fillStyle='#fffbe8'; g.beginPath(); g.arc(px,hz-h*0.025,Math.max(1.5,w*0.007),0,7); g.fill(); }
}
function drawCathedralArch(g,w,h,rng,M){
  var cx=w*0.5, cy=h*0.36, rw=w*0.32, pet=10;
  g.fillStyle=lg(g,0,0,0,h,[[0,M.sky[0]],[0.5,M.acc],[1,M.acc2]]); g.fillRect(0,0,w,h);
  glow(g,cx,cy,rw*1.5,parseCol(M.cel),0.5);
  var cols=[M.mtn[0],M.acc,M.water[0],M.acc2,M.cel];
  for(var i=0;i<pet;i++){ var a0=i/pet*TAU, a1=(i+1)/pet*TAU; g.fillStyle=cols[i%cols.length]; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,rw,a0,a1); g.closePath(); g.fill(); g.strokeStyle=M.sil; g.lineWidth=2; g.stroke(); }
  g.fillStyle=M.sil;
  g.beginPath(); g.rect(0,0,w,h);
  g.moveTo(cx-rw*1.12,h); g.lineTo(cx-rw*1.12,cy); g.arc(cx,cy,rw*1.12,Math.PI,TAU); g.lineTo(cx+rw*1.12,h); g.closePath(); g.fill('evenodd');
  g.fillStyle=lg(g,cx,cy,cx,h,[[0,'rgba(255,255,255,0.22)'],[1,'rgba(255,255,255,0)']]);
  g.beginPath(); g.moveTo(cx-rw*0.7,h); g.lineTo(cx-rw*0.4,cy); g.lineTo(cx+rw*0.4,cy); g.lineTo(cx+rw*0.7,h); g.fill();
}
function drawButterfly(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,w,h,[[0,M.sky[0]],[0.5,M.sky[2]],[1,M.water[1]]]); g.fillRect(0,0,w,h);
  for(var b=0;b<14;b++){ glow(g,rng()*w,rng()*h,w*(0.06+rng()*0.1),parseCol(b%2?M.acc:M.cel),0.32); }
  var cx=w*0.5, cy=h*0.48, S=Math.min(w,h)*0.42;
  glow(g,cx,cy,S*1.3,parseCol(M.acc),0.4);
  for(var s=-1;s<=1;s+=2){
    g.save(); g.translate(cx,cy); g.scale(s,1);
    g.fillStyle=M.acc; g.strokeStyle=M.sil; g.lineWidth=Math.max(2,S*0.045);
    g.beginPath(); g.moveTo(0,-S*0.18); g.bezierCurveTo(S*0.4,-S*0.9,S*1.15,-S*0.65,S*0.92,S*0.02); g.quadraticCurveTo(S*0.5,S*0.18,0,S*0.12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle=M.acc2; g.beginPath(); g.moveTo(0,S*0.06); g.bezierCurveTo(S*0.68,S*0.08,S*0.82,S*0.78,S*0.36,S*0.82); g.quadraticCurveTo(S*0.06,S*0.65,0,S*0.24); g.closePath(); g.fill(); g.stroke();
    g.fillStyle=M.cel; g.beginPath(); g.arc(S*0.56,-S*0.3,S*0.11,0,TAU); g.arc(S*0.72,-S*0.08,S*0.055,0,TAU); g.arc(S*0.42,S*0.44,S*0.08,0,TAU); g.fill();
    g.restore();
  }
  g.fillStyle=M.sil; g.beginPath(); g.ellipse(cx,cy+S*0.06,S*0.06,S*0.34,0,0,TAU); g.fill();
  g.strokeStyle=M.sil; g.lineWidth=Math.max(1.5,S*0.025);
  [-1,1].forEach(function(s){ g.beginPath(); g.moveTo(cx,cy-S*0.24); g.quadraticCurveTo(cx+s*S*0.15,cy-S*0.52,cx+s*S*0.24,cy-S*0.56); g.stroke(); });
}
function drawTerrarium(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,0,h,[[0,M.sky[0]],[0.7,M.sky[1]],[1,M.sil]]); g.fillRect(0,0,w,h);
  for(var bk=0;bk<10;bk++) glow(g,rng()*w,rng()*h,w*0.14,parseCol(M.acc),0.22);
  var cx=w*0.5, cy=h*0.54, jr=Math.min(w*0.32,h*0.34), jh=jr*1.12;
  g.save(); g.beginPath(); g.moveTo(cx-jr*0.48,cy-jh); g.lineTo(cx+jr*0.48,cy-jh); g.lineTo(cx+jr*0.52,cy-jh*0.76);
  g.quadraticCurveTo(cx+jr*1.05,cy-jh*0.5,cx+jr,cy+jh*0.6); g.quadraticCurveTo(cx+jr,cy+jh,cx+jr*0.5,cy+jh);
  g.lineTo(cx-jr*0.5,cy+jh); g.quadraticCurveTo(cx-jr,cy+jh,cx-jr,cy+jh*0.6); g.quadraticCurveTo(cx-jr*1.05,cy-jh*0.5,cx-jr*0.52,cy-jh*0.76); g.closePath();
  g.save(); g.clip();
  g.fillStyle=lg(g,cx,cy-jh,cx,cy+jh,[[0,M.sky[2]],[0.65,M.water[0]],[1,M.mtn[2]]]); g.fillRect(cx-jr*1.2,cy-jh,jr*2.4,jh*2);
  g.fillStyle=M.mtn[1]; g.beginPath(); g.ellipse(cx,cy+jh*0.8,jr*1.1,jh*0.45,0,0,TAU); g.fill();
  g.fillStyle=M.acc; g.beginPath(); g.moveTo(cx-jr*0.16,cy+jh*0.45); g.lineTo(cx,cy-jh*0.2); g.lineTo(cx+jr*0.18,cy+jh*0.45); g.fill();
  for(var t=-1;t<=1;t+=2){ var tx=cx+t*jr*0.42; g.fillStyle=M.sil; g.beginPath(); g.moveTo(tx-jr*0.18,cy+jh*0.48); g.lineTo(tx,cy-jh*0.05); g.lineTo(tx+jr*0.18,cy+jh*0.48); g.fill(); }
  for(var ff=0;ff<10;ff++){ glow(g,cx+(rng()-0.5)*jr*1.2,cy+(rng()-0.4)*jh*0.9,jr*0.14,parseCol(M.acc2),0.7); }
  g.restore();
  g.strokeStyle='rgba(255,255,255,0.65)'; g.lineWidth=Math.max(2,w*0.01); g.stroke();
  g.fillStyle='#a16207'; g.fillRect(cx-jr*0.42,cy-jh-jh*0.12,jr*0.84,jh*0.15);
  g.restore();
}
function drawWhaleMoon(g,w,h,rng,M){
  var hz=h*0.48;
  g.fillStyle=lg(g,0,0,0,hz,[[0,M.sky[0]],[0.6,M.sky[1]],[1,M.sky[2]]]); g.fillRect(0,0,w,hz+2);
  for(var s=0;s<36;s++){ g.fillStyle='rgba(255,255,255,'+(0.3+rng()*0.7).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*hz*0.8,Math.max(0.7,w*0.003),0,7); g.fill(); }
  var mx=w*0.5, my=hz*0.48; glow(g,mx,my,w*0.42,parseCol(M.cel),0.5); g.fillStyle=M.cel; g.beginPath(); g.arc(mx,my,w*0.11,0,7); g.fill();
  g.fillStyle=lg(g,0,hz,0,h,[[0,M.water[0]],[0.5,M.water[1]],[1,M.sil]]); g.fillRect(0,hz,w,h-hz);
  g.strokeStyle='rgba(255,255,255,0.55)'; g.lineWidth=Math.max(1.5,h*0.006); g.beginPath(); g.moveTo(0,hz); g.lineTo(w,hz); g.stroke();
  // diving whale silhouette below surface with moonlight shafts & bubbles
  for(var r=0;r<3;r++){ var rx=w*(0.32+r*0.18); g.fillStyle=lg(g,rx,hz,rx,h*0.95,[[0,'rgba(255,255,255,0.22)'],[1,'rgba(255,255,255,0)']]); g.beginPath(); g.moveTo(rx-w*0.03,hz); g.lineTo(rx+w*0.03,hz); g.lineTo(rx+w*0.14,h); g.lineTo(rx-w*0.1,h); g.fill(); }
  var wx=w*0.52, wy=hz+h*0.26, ws=w*0.24;
  glow(g,wx,wy,ws*1.4,parseCol(M.acc),0.35);
  g.fillStyle=M.sil; g.beginPath(); g.ellipse(wx,wy,ws,ws*0.36,-0.25,0,TAU); g.fill();
  g.beginPath(); g.moveTo(wx-ws*0.85,wy+ws*0.15); g.lineTo(wx-ws*1.32,wy-ws*0.22); g.lineTo(wx-ws*1.12,wy+ws*0.14); g.lineTo(wx-ws*1.28,wy+ws*0.42); g.closePath(); g.fill();
  g.fillStyle='rgba(255,255,255,0.26)'; g.beginPath(); g.ellipse(wx+ws*0.1,wy+ws*0.12,ws*0.55,ws*0.14,-0.25,0,TAU); g.fill();
  for(var bb=0;bb<10;bb++){ g.fillStyle='rgba(255,255,255,0.45)'; g.beginPath(); g.arc(wx+ws*(0.3+rng()*0.6),wy-bb*h*0.025,w*(0.004+rng()*0.006),0,TAU); g.fill(); }
}
function drawCozyWindow(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,0,h,[[0,M.sky[0]],[0.6,M.sky[2]],[1,M.sky[3]]]); g.fillRect(0,0,w,h);
  var sx=w*0.64, sy=h*0.28; glow(g,sx,sy,w*0.32,parseCol(M.cel),0.5); g.fillStyle=M.cel; g.beginPath(); g.arc(sx,sy,w*0.075,0,7); g.fill();
  ridge(g,w,h,h*0.68,h*0.14,rng,M.mtn[1],true);
  for(var sn=0;sn<32;sn++){ g.fillStyle='rgba(255,255,255,0.75)'; g.beginPath(); g.arc(rng()*w,rng()*h*0.8,Math.max(1,w*0.005),0,7); g.fill(); }
  // interior arched window frame & sill
  var cx=w*0.5, rw=w*0.36, wy=h*0.34, sb=h*0.84;
  g.fillStyle=M.sil; g.beginPath(); g.rect(0,0,w,h); g.moveTo(cx-rw,sb); g.lineTo(cx-rw,wy); g.arc(cx,wy,rw,Math.PI,TAU); g.lineTo(cx+rw,sb); g.closePath(); g.fill('evenodd');
  g.strokeStyle=M.sil; g.lineWidth=Math.max(3,w*0.018); g.beginPath(); g.moveTo(cx,wy-rw); g.lineTo(cx,sb); g.moveTo(cx-rw,h*0.56); g.lineTo(cx+rw,h*0.56); g.stroke();
  // steaming mug on sill with warm ember aura
  var mx=cx-rw*0.42;
  glow(g,mx,sb-h*0.05,w*0.14,[251,191,36],0.36);
  g.fillStyle=M.acc; g.fillRect(mx-w*0.042,sb-h*0.082,w*0.084,h*0.082);
  g.strokeStyle=M.acc; g.lineWidth=Math.max(2,w*0.012); g.beginPath(); g.arc(mx+w*0.042,sb-h*0.042,w*0.02,-Math.PI/2,Math.PI/2); g.stroke();
  g.strokeStyle='rgba(255,255,255,0.68)'; g.lineWidth=Math.max(1.5,w*0.008);
  g.beginPath(); g.moveTo(mx-w*0.01,sb-h*0.1); g.quadraticCurveTo(mx-w*0.03,sb-h*0.16,mx+w*0.008,sb-h*0.21); g.stroke();
  g.beginPath(); g.moveTo(mx+w*0.016,sb-h*0.1); g.quadraticCurveTo(mx+w*0.034,sb-h*0.15,mx+w*0.01,sb-h*0.19); g.stroke();
}
function drawBauhausSun(g,w,h,rng,M){
  g.fillStyle=M.cel; g.fillRect(0,0,w,h);
  var cols=[M.sky[1],M.acc,M.water[0],M.acc2,M.mtn[0],M.sil], rot=(rng()*4)|0;
  g.fillStyle=cols[0]; g.fillRect(0,0,w*0.5,h*0.5);
  g.fillStyle=cols[2]; g.fillRect(w*0.5,0,w*0.5,h*0.5);
  g.fillStyle=cols[1]; g.beginPath(); g.arc(w*0.5,h*0.5,Math.min(w,h)*0.34,rot*Math.PI/2,rot*Math.PI/2+Math.PI); g.fill();
  g.fillStyle=cols[3]; g.beginPath(); g.arc(w*0.5,h*0.5,Math.min(w,h)*0.22,(rot+2)*Math.PI/2,(rot+2)*Math.PI/2+Math.PI); g.fill();
  g.fillStyle=cols[4]; g.beginPath(); g.moveTo(0,h); g.lineTo(w*0.35,h*0.56); g.lineTo(w*0.7,h); g.fill();
  g.fillStyle=cols[5]; g.beginPath(); g.arc(w*0.78,h*0.78,Math.min(w,h)*0.12,0,TAU); g.fill();
}
function drawSynthGrid(g,w,h,rng){
  var hz=h*0.56;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#09041c'],[0.55,'#2e1065'],[1,'#be185d']]); g.fillRect(0,0,w,hz+2);
  for(var s=0;s<36;s++){ g.fillStyle='rgba(255,255,255,'+(0.35+rng()*0.65).toFixed(2)+')'; g.fillRect(rng()*w,rng()*hz*0.62,Math.max(1.2,w*0.004),Math.max(1.2,w*0.004)); }
  var sx=w*0.5, sy=hz-h*0.04, sr=Math.min(w,h)*0.24;
  glow(g,sx,sy,sr*1.7,[244,63,94],0.45);
  g.save(); g.beginPath(); g.arc(sx,sy,sr,0,TAU); g.clip();
  g.fillStyle=lg(g,sx,sy-sr,sx,sy+sr,[[0,'#fef08a'],[0.45,'#fb923c'],[0.82,'#f43f5e'],[1,'#c026d3']]);
  g.fillRect(sx-sr,sy-sr,sr*2,sr*2);
  g.fillStyle='#2a0a4a';
  for(var sl=0;sl<5;sl++){ var ly=sy+sr*(0.06+sl*0.18), lh=sr*(0.03+sl*0.015); g.fillRect(sx-sr,ly,sr*2,lh); }
  g.restore();
  ridge(g,w,h,hz+2,h*0.17,rng,'#14072b',true);
  g.fillStyle=lg(g,0,hz,0,h,[[0,'#170730'],[1,'#09031a']]); g.fillRect(0,hz,w,h-hz);
  g.strokeStyle='rgba(34,211,238,0.85)'; g.lineWidth=Math.max(1.4,w*0.006);
  g.beginPath(); g.moveTo(0,hz); g.lineTo(w,hz); g.stroke();
  g.strokeStyle='rgba(232,121,249,0.58)'; g.lineWidth=Math.max(1,w*0.004);
  for(var i=-7;i<=7;i++){ g.beginPath(); g.moveTo(w*0.5+i*w*0.03,hz); g.lineTo(w*0.5+i*w*0.17,h); g.stroke(); }
  for(var r=1;r<=7;r++){ var t=Math.pow(r/7,1.85), gy=lerp(hz,h,t); g.beginPath(); g.moveTo(0,gy); g.lineTo(w,gy); g.stroke(); }
}
function drawVolcano(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h*0.72,[[0,'#1a0814'],[0.45,'#5c141d'],[0.85,'#c2410c'],[1,'#fb923c']]); g.fillRect(0,0,w,h);
  for(var c=0;c<6;c++) cloud(g,w*(0.2+rng()*0.6),h*(0.12+rng()*0.28),w*0.42,h*0.08,[45,18,28],0.55,rng);
  var cx=w*(0.46+rng()*0.08), cy=h*0.36;
  glow(g,cx,cy,w*0.34,[251,146,60],0.62);
  for(var e=0;e<28;e++){ var ex=cx+(rng()-0.5)*w*0.36, ey=cy-rng()*h*0.3; g.fillStyle=e%2?'#fde047':'#fb923c'; g.beginPath(); g.arc(ex,ey,Math.max(1.2,w*(0.004+rng()*0.007)),0,TAU); g.fill(); }
  // volcanic cone
  g.fillStyle='#1f0c14'; g.beginPath(); g.moveTo(0,h); g.lineTo(cx-w*0.11,cy); g.lineTo(cx-w*0.04,cy+h*0.03); g.lineTo(cx+w*0.04,cy+h*0.03); g.lineTo(cx+w*0.11,cy); g.lineTo(w,h); g.closePath(); g.fill();
  g.fillStyle='#fde047'; g.beginPath(); g.moveTo(cx-w*0.08,cy); g.quadraticCurveTo(cx,cy+h*0.04,cx+w*0.08,cy); g.lineTo(cx+w*0.04,cy+h*0.035); g.lineTo(cx-w*0.04,cy+h*0.035); g.fill();
  // glowing lava veins
  for(var v=-1;v<=1;v++){
    g.strokeStyle=v===0?'#fde047':'#f97316'; g.lineWidth=Math.max(2.5,w*(v===0?0.022:0.015)); g.lineCap='round';
    g.beginPath(); g.moveTo(cx+v*w*0.04,cy+h*0.02); g.bezierCurveTo(cx+v*w*0.12,h*0.54,cx+v*w*0.08,h*0.7,cx+v*w*0.22,h*0.92); g.stroke();
  }
  ridge(g,w,h,h*0.9,h*0.12,rng,'#100509',true);
}
function drawTrainViaduct(g,w,h,rng){
  var hz=h*0.62;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#1e1b4b'],[0.45,'#5b21b6'],[0.82,'#f472b6'],[1,'#fed7aa']]); g.fillRect(0,0,w,hz+4);
  for(var s=0;s<22;s++){ g.fillStyle='rgba(255,255,255,0.6)'; g.beginPath(); g.arc(rng()*w,rng()*h*0.3,Math.max(0.8,w*0.003),0,TAU); g.fill(); }
  glow(g,w*0.22,h*0.19,w*0.28,[254,243,199],0.42); g.fillStyle='#fffbeb'; g.beginPath(); g.arc(w*0.22,h*0.19,w*0.055,0,TAU); g.fill();
  ridge(g,w,h,hz+h*0.08,h*0.14,rng,'#311b4e',false);
  g.fillStyle='#1b102d'; g.fillRect(0,hz+h*0.1,w,h);
  // stone viaduct deck & arches
  var dy=h*0.52;
  g.fillStyle='#1f1638'; g.beginPath(); g.rect(0,dy,w,h*0.48);
  var ac=5;
  for(var a=0;a<ac;a++){ var ax=(a+0.5)*w/ac, ar=w*0.068; g.moveTo(ax-ar,h); g.lineTo(ax-ar,dy+h*0.14); g.arc(ax,dy+h*0.14,ar,Math.PI,TAU); g.lineTo(ax+ar,h); g.closePath(); }
  g.fill('evenodd');
  // steam locomotive & illuminated cars
  var lx=w*0.68, ty=dy-h*0.062;
  for(var st=0;st<7;st++) cloud(g,lx-st*w*0.085,ty-h*(0.05+st*0.025),w*(0.11+st*0.025),h*0.06,[248,236,248],0.55-st*0.06,rng);
  g.fillStyle='#fde047';
  glow(g,lx+w*0.18,ty+h*0.02,w*0.16,[254,240,138],0.45);
  for(var c=0;c<4;c++){
    var cx=w*(0.04+c*0.14);
    g.fillStyle='#0f0a1e'; g.fillRect(cx,ty,w*0.125,h*0.062);
    g.fillStyle='#fbbf24'; for(var win=0;win<3;win++) g.fillRect(cx+w*(0.015+win*0.036),ty+h*0.016,w*0.022,h*0.022);
  }
  g.fillStyle='#0f0a1e'; g.fillRect(lx,ty-h*0.012,w*0.14,h*0.074); g.fillRect(lx+w*0.09,ty-h*0.045,w*0.024,h*0.04);
  g.fillStyle='#fef08a'; g.beginPath(); g.arc(lx+w*0.142,ty+h*0.02,w*0.014,0,TAU); g.fill();
}
function drawLavenderValley(g,w,h,rng){
  var hz=h*0.42;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#0284c7'],[0.55,'#7dd3fc'],[1,'#fef3c7']]); g.fillRect(0,0,w,hz+2);
  var sx=w*0.76, sy=hz-h*0.14; glow(g,sx,sy,w*0.36,[254,240,138],0.6); g.fillStyle='#fffbeb'; g.beginPath(); g.arc(sx,sy,w*0.065,0,TAU); g.fill();
  ridge(g,w,h,hz+h*0.02,h*0.08,rng,'#84cc16',false);
  g.fillStyle=lg(g,0,hz,0,h,[[0,'#bef264'],[0.4,'#65a30d'],[1,'#365314']]); g.fillRect(0,hz,w,h-hz);
  // Tuscan villa + cypress silhouettes at vanishing apex
  var vx=w*0.58, vy=hz;
  g.fillStyle='#fef3c7'; g.fillRect(vx-w*0.055,vy-h*0.065,w*0.11,h*0.07);
  g.fillStyle='#c2410c'; g.beginPath(); g.moveTo(vx-w*0.065,vy-h*0.065); g.lineTo(vx,vy-h*0.1); g.lineTo(vx+w*0.065,vy-h*0.065); g.fill();
  [-0.09,0.08,0.12].forEach(function(ox){ var tx=vx+w*ox; g.fillStyle='#14532d'; g.beginPath(); g.ellipse(tx,vy-h*0.06,w*0.014,h*0.075,0,0,TAU); g.fill(); });
  // converging lavender stripes
  for(var s=-6;s<=5;s++){
    g.fillStyle=s%2?'#7e22ce':'#a855f7';
    g.beginPath(); g.moveTo(vx+s*w*0.022,vy+h*0.02); g.lineTo(w*0.5+s*w*0.18,h); g.lineTo(w*0.5+(s+0.52)*w*0.18,h); g.lineTo(vx+(s+0.48)*w*0.022,vy+h*0.02); g.closePath(); g.fill();
    g.fillStyle='rgba(233,213,255,0.45)';
    g.beginPath(); g.moveTo(vx+(s+0.08)*w*0.022,vy+h*0.02); g.lineTo(w*0.5+(s+0.08)*w*0.18,h); g.lineTo(w*0.5+(s+0.25)*w*0.18,h); g.lineTo(vx+(s+0.22)*w*0.022,vy+h*0.02); g.closePath(); g.fill();
  }
}
function drawIcebergSplit(g,w,h,rng){
  var wl=h*0.36;
  g.fillStyle=lg(g,0,0,0,wl,[[0,'#0c4a6e'],[0.6,'#38bdf8'],[1,'#e0f2fe']]); g.fillRect(0,0,w,wl+1);
  g.fillStyle=lg(g,0,wl,0,h,[[0,'#22d3ee'],[0.4,'#0284c7'],[1,'#082f49']]); g.fillRect(0,wl,w,h-wl);
  for(var r=0;r<4;r++){
    var rx=w*(0.15+r*0.22); g.fillStyle=lg(g,rx,wl,rx,h*0.9,[[0,'rgba(255,255,255,0.22)'],[1,'rgba(255,255,255,0)']]);
    g.beginPath(); g.moveTo(rx-w*0.03,wl); g.lineTo(rx+w*0.03,wl); g.lineTo(rx+w*0.15,h*0.95); g.lineTo(rx-w*0.08,h*0.95); g.fill();
  }
  var cx=w*0.5;
  // above-water ice facets
  g.fillStyle='#f8fafc'; g.beginPath(); g.moveTo(cx-w*0.22,wl); g.lineTo(cx-w*0.08,wl-h*0.22); g.lineTo(cx+w*0.04,wl-h*0.27); g.lineTo(cx+w*0.22,wl); g.fill();
  g.fillStyle='#bae6fd'; g.beginPath(); g.moveTo(cx+w*0.04,wl-h*0.27); g.lineTo(cx+w*0.02,wl); g.lineTo(cx+w*0.22,wl); g.fill();
  // deep underwater glacier keel
  g.fillStyle='#67e8f9'; g.beginPath(); g.moveTo(cx-w*0.24,wl); g.lineTo(cx-w*0.34,wl+h*0.22); g.lineTo(cx-w*0.1,wl+h*0.54); g.lineTo(cx+w*0.04,wl+h*0.58); g.lineTo(cx+w*0.28,wl+h*0.25); g.lineTo(cx+w*0.24,wl); g.fill();
  g.fillStyle='#0284c7'; g.beginPath(); g.moveTo(cx,wl); g.lineTo(cx+w*0.04,wl+h*0.58); g.lineTo(cx+w*0.28,wl+h*0.25); g.lineTo(cx+w*0.24,wl); g.fill();
  g.fillStyle='#0e7490'; g.beginPath(); g.moveTo(cx-w*0.34,wl+h*0.22); g.lineTo(cx-w*0.1,wl+h*0.54); g.lineTo(cx,wl+h*0.24); g.fill();
  g.strokeStyle='rgba(255,255,255,0.8)'; g.lineWidth=Math.max(2,h*0.008); g.beginPath(); g.moveTo(0,wl); g.lineTo(w,wl); g.stroke();
  for(var b=0;b<20;b++){ g.fillStyle='rgba(224,242,254,0.45)'; g.beginPath(); g.arc(rng()*w,wl+h*0.06+rng()*(h-wl)*0.88,w*(0.004+rng()*0.008),0,TAU); g.fill(); }
}
function drawPyramids(g,w,h,rng){
  var hz=h*0.64;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#3b0764'],[0.45,'#9d174d'],[0.8,'#ea580c'],[1,'#fde047']]); g.fillRect(0,0,w,hz+4);
  var sx=w*0.52, sy=hz-h*0.12; glow(g,sx,sy,w*0.48,[253,224,71],0.55); g.fillStyle='#fffbeb'; g.beginPath(); g.arc(sx,sy,w*0.13,0,TAU); g.fill();
  function pyr(px,py,pw,ph){
    g.fillStyle='#f59e0b'; g.beginPath(); g.moveTo(px-pw,py); g.lineTo(px,py-ph); g.lineTo(px+pw*0.15,py); g.closePath(); g.fill();
    g.fillStyle='#4c1d45'; g.beginPath(); g.moveTo(px,py-ph); g.lineTo(px+pw*0.15,py); g.lineTo(px+pw,py); g.closePath(); g.fill();
  }
  pyr(w*0.24,hz+h*0.02,w*0.2,h*0.22);
  pyr(w*0.66,hz+h*0.03,w*0.25,h*0.3);
  pyr(w*0.42,hz+h*0.05,w*0.28,h*0.34);
  g.fillStyle=lg(g,0,hz,0,h,[[0,'#d97706'],[0.45,'#9a3412'],[1,'#451a03']]); g.fillRect(0,hz,w,h-hz);
  ridge(g,w,h,h*0.85,h*0.1,rng,'#291007',false);
  // camel silhouette
  var cx=w*0.32, cy=h*0.84, s=w*0.038;
  g.fillStyle='#1a0704';
  for(var k=0;k<2;k++){ var kx=cx+k*w*0.16, ky=cy-k*h*0.02; g.beginPath(); g.ellipse(kx,ky,s,s*0.55,0,0,TAU); g.arc(kx,ky-s*0.55,s*0.48,0,TAU); g.fill();
    g.fillRect(kx-s*0.6,ky+s*0.2,s*0.16,s*0.95); g.fillRect(kx+s*0.4,ky+s*0.2,s*0.16,s*0.95);
    g.beginPath(); g.moveTo(kx+s*0.7,ky); g.lineTo(kx+s*1.25,ky-s*0.75); g.lineTo(kx+s*1.5,ky-s*0.62); g.lineTo(kx+s*1.0,ky+s*0.2); g.fill();
  }
}
function drawOrrery(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#06091f'],[0.55,'#15173d'],[1,'#090d24']]); g.fillRect(0,0,w,h);
  for(var s=0;s<45;s++){ g.fillStyle='rgba(255,255,255,'+(0.25+rng()*0.6).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*h,Math.max(0.7,w*0.003),0,TAU); g.fill(); }
  var cx=w*0.5, cy=h*0.5, R=Math.min(w,h)*0.44;
  glow(g,cx,cy,R*1.2,[245,158,11],0.26);
  // brass gear corners
  [[0,0],[w,0],[0,h],[w,h]].forEach(function(pt){
    g.strokeStyle='rgba(217,119,6,0.45)'; g.lineWidth=Math.max(2,w*0.01);
    g.beginPath(); g.arc(pt[0],pt[1],R*0.36,0,TAU); g.stroke();
    g.beginPath(); g.arc(pt[0],pt[1],R*0.2,0,TAU); g.stroke();
  });
  var radii=[0.26,0.44,0.64,0.86], pCols=['#38bdf8','#f43f5e','#a855f7','#22d3ee'];
  g.strokeStyle='rgba(253,230,138,0.42)'; g.lineWidth=Math.max(1.2,w*0.004);
  g.beginPath(); g.arc(cx,cy,R*0.96,0,TAU); g.stroke();
  for(var t=0;t<24;t++){ var a=t/24*TAU; g.beginPath(); g.moveTo(cx+Math.cos(a)*R*0.92,cy+Math.sin(a)*R*0.92); g.lineTo(cx+Math.cos(a)*R*0.98,cy+Math.sin(a)*R*0.98); g.stroke(); }
  for(var i=0;i<4;i++){
    var rr=R*radii[i], pa=i*1.6+rng()*1.2;
    g.strokeStyle='rgba(251,191,36,0.52)'; g.lineWidth=Math.max(1.2,w*0.005); g.beginPath(); g.ellipse(cx,cy,rr,rr*0.86,-0.22,0,TAU); g.stroke();
    var px=cx+Math.cos(pa)*rr, py=cy+Math.sin(pa)*rr*0.86;
    glow(g,px,py,R*0.14,hex(pCols[i]),0.55);
    g.fillStyle=pCols[i]; g.beginPath(); g.arc(px,py,R*(0.048+i*0.008),0,TAU); g.fill();
    g.fillStyle='rgba(255,255,255,0.48)'; g.beginPath(); g.arc(px-R*0.015,py-R*0.015,R*0.018,0,TAU); g.fill();
  }
  glow(g,cx,cy,R*0.32,[253,224,71],0.75); g.fillStyle='#fbbf24'; g.beginPath(); g.arc(cx,cy,R*0.11,0,TAU); g.fill();
  g.fillStyle='#fffbeb'; g.beginPath(); g.arc(cx-R*0.025,cy-R*0.025,R*0.045,0,TAU); g.fill();
}
function drawPeacockFeather(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#022c22'],[0.5,'#064e3b'],[1,'#091426']]); g.fillRect(0,0,w,h);
  function plume(px,py,ang,sc){
    g.save(); g.translate(px,py); g.rotate(ang); g.scale(sc,sc);
    var S=Math.min(w,h)*0.42;
    glow(g,0,-S*0.55,S*0.95,[16,185,129],0.38);
    for(var i=-22;i<=22;i++){
      var t=i/22, bx=Math.sin(t*1.2)*S*0.72, by=-S*0.55+Math.abs(t)*S*0.72;
      g.strokeStyle=Math.abs(i)%2?'rgba(52,211,153,0.75)':'rgba(34,211,238,0.68)'; g.lineWidth=Math.max(1.2,S*0.022);
      g.beginPath(); g.moveTo(0,S*0.5); g.quadraticCurveTo(bx*0.35,-S*0.15,bx,by); g.stroke();
    }
    g.strokeStyle='#fde68a'; g.lineWidth=Math.max(2,S*0.025); g.beginPath(); g.moveTo(0,S*0.65); g.lineTo(0,-S*0.55); g.stroke();
    // eye ocellus
    var ey=-S*0.55;
    g.fillStyle='#d97706'; g.beginPath(); g.ellipse(0,ey,S*0.3,S*0.38,0,0,TAU); g.fill();
    g.fillStyle='#10b981'; g.beginPath(); g.ellipse(0,ey,S*0.23,S*0.3,0,0,TAU); g.fill();
    g.fillStyle='#2563eb'; g.beginPath(); g.ellipse(0,ey+S*0.02,S*0.15,S*0.21,0,0,TAU); g.fill();
    g.fillStyle='#090d24'; g.beginPath(); g.arc(0,ey+S*0.04,S*0.09,0,TAU); g.fill();
    g.restore();
  }
  plume(w*0.22,h*0.86,-0.38,0.7);
  plume(w*0.78,h*0.86,0.38,0.7);
  plume(w*0.5,h*0.72,0,1.02);
}
function drawSavanna(g,w,h,rng){
  var hz=h*0.72;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#581c1c'],[0.4,'#dc2626'],[0.78,'#f97316'],[1,'#fde047']]); g.fillRect(0,0,w,hz+4);
  var sx=w*0.5, sy=hz-h*0.08, sr=Math.min(w,h)*0.24;
  glow(g,sx,sy,sr*1.7,[254,240,138],0.58); g.fillStyle='#fef08a'; g.beginPath(); g.arc(sx,sy,sr,0,TAU); g.fill();
  g.fillStyle='#1c0905'; g.fillRect(0,hz,w,h-hz);
  ridge(g,w,h,hz+h*0.02,h*0.05,rng,'#2d1007',false);
  // iconic umbrella acacia on left
  var tx=w*0.24, tw=Math.max(4,w*0.028);
  g.strokeStyle='#140603'; g.lineWidth=tw; g.beginPath(); g.moveTo(tx,hz+h*0.02); g.quadraticCurveTo(tx-w*0.02,h*0.54,tx+w*0.02,h*0.38); g.stroke();
  g.lineWidth=tw*0.55; g.beginPath(); g.moveTo(tx,h*0.52); g.lineTo(tx-w*0.14,h*0.39); g.moveTo(tx+w*0.01,h*0.48); g.lineTo(tx+w*0.16,h*0.38); g.stroke();
  g.fillStyle='#140603';
  [[-0.08,0.37,0.16,0.038],[0.1,0.37,0.18,0.036],[0.01,0.34,0.22,0.042]].forEach(function(c){
    g.beginPath(); g.ellipse(tx+w*c[0],h*c[1],w*c[2],h*c[3],0,0,TAU); g.fill();
  });
  // giraffe silhouette on right
  var gx=w*0.7, gy=hz+h*0.02, gs=w*0.035;
  g.fillStyle='#140603';
  g.fillRect(gx-gs*0.5,gy-gs*1.8,gs*0.18,gs*1.85); g.fillRect(gx+gs*0.35,gy-gs*1.8,gs*0.18,gs*1.85);
  g.beginPath(); g.ellipse(gx,gy-gs*2.1,gs*0.8,gs*0.48,-0.18,0,TAU); g.fill();
  g.beginPath(); g.moveTo(gx-gs*0.35,gy-gs*2.3); g.lineTo(gx-gs*0.85,gy-gs*5.3); g.lineTo(gx-gs*1.3,gy-gs*5.2); g.lineTo(gx-gs*0.65,gy-gs*5.6); g.lineTo(gx+gs*0.05,gy-gs*2.4); g.fill();
  for(var gr=0;gr<26;gr++){ var rx=rng()*w; g.strokeStyle='#140603'; g.lineWidth=1.5; g.beginPath(); g.moveTo(rx,h); g.lineTo(rx+(rng()-0.5)*w*0.02,hz-h*(0.02+rng()*0.06)); g.stroke(); }
}
function drawWaterfall(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h*0.5,[[0,'#065f46'],[0.5,'#34d399'],[1,'#fef9c3']]); g.fillRect(0,0,w,h);
  // mossy canyon cliffs
  g.fillStyle='#14532d'; g.beginPath(); g.moveTo(0,0); g.lineTo(w*0.36,0); g.lineTo(w*0.28,h*0.76); g.lineTo(0,h*0.82); g.closePath(); g.fill();
  g.fillStyle='#166534'; g.beginPath(); g.moveTo(w,0); g.lineTo(w*0.64,0); g.lineTo(w*0.72,h*0.76); g.lineTo(w,h*0.82); g.closePath(); g.fill();
  g.fillStyle='#064e3b'; g.fillRect(w*0.28,h*0.12,w*0.44,h*0.64);
  // twin turquoise waterfalls
  [0.39,0.58].forEach(function(px){
    g.fillStyle=lg(g,0,h*0.14,0,h*0.78,[[0,'#f0fdfa'],[0.4,'#67e8f9'],[1,'#ffffff']]);
    g.fillRect(w*px-w*0.055,h*0.14,w*0.11,h*0.64);
    for(var s=0;s<6;s++){ g.fillStyle='rgba(255,255,255,0.42)'; g.fillRect(w*px-w*0.04+s*w*0.015,h*(0.16+rng()*0.2),w*0.008,h*0.4); }
  });
  g.fillStyle=lg(g,0,h*0.72,0,h,[[0,'#2dd4bf'],[0.5,'#0d9488'],[1,'#042f2e']]); g.fillRect(0,h*0.72,w,h*0.28);
  for(var m=0;m<8;m++) cloud(g,w*(0.28+rng()*0.44),h*0.74,w*0.26,h*0.06,[255,255,255],0.55,rng);
  for(var v=0;v<5;v++){ g.strokeStyle='#052e16'; g.lineWidth=Math.max(1.5,w*0.006); g.beginPath(); g.moveTo(w*(0.08+v*0.2),0); g.quadraticCurveTo(w*(0.1+v*0.19),h*0.18,w*(0.09+v*0.2),h*0.32); g.stroke(); }
}
function drawSantorini(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h*0.65,[[0,'#0284c7'],[0.6,'#38bdf8'],[1,'#bae6fd']]); g.fillRect(0,0,w,h);
  g.fillStyle=lg(g,0,h*0.5,0,h,[[0,'#0369a1'],[1,'#1e3a8a']]); g.fillRect(w*0.52,h*0.48,w*0.48,h*0.52);
  // cliff rocks
  g.fillStyle='#475569'; g.beginPath(); g.moveTo(0,h*0.25); g.lineTo(w*0.62,h*0.52); g.lineTo(w*0.74,h); g.lineTo(0,h); g.closePath(); g.fill();
  // whitewashed Cycladic houses
  [[0.04,0.22,0.22,0.18],[0.18,0.36,0.26,0.22],[0.02,0.52,0.32,0.26],[0.3,0.48,0.24,0.2],[0.26,0.68,0.34,0.26]].forEach(function(b){
    g.fillStyle='#f8fafc'; g.fillRect(w*b[0],h*b[1],w*b[2],h*b[3]);
    g.fillStyle='#cbd5e1'; g.fillRect(w*(b[0]+b[2]*0.72),h*b[1],w*b[2]*0.28,h*b[3]);
    g.fillStyle='#1d4ed8'; g.fillRect(w*(b[0]+b[2]*0.2),h*(b[1]+b[3]*0.32),w*b[2]*0.22,h*b[3]*0.32);
  });
  // cobalt church domes
  [[0.22,0.22,0.11],[0.42,0.48,0.095]].forEach(function(d){
    var dx=w*d[0], dy=h*d[1], dr=w*d[2];
    g.fillStyle='#2563eb'; g.beginPath(); g.arc(dx,dy,dr,Math.PI,TAU); g.closePath(); g.fill();
    g.fillStyle='rgba(255,255,255,0.25)'; g.beginPath(); g.arc(dx-dr*0.25,dy-dr*0.3,dr*0.35,0,TAU); g.fill();
    g.fillStyle='#f8fafc'; g.fillRect(dx-1.5,dy-dr-h*0.04,3,h*0.04); g.fillRect(dx-w*0.02,dy-dr-h*0.028,w*0.04,2.5);
  });
  for(var fl=0;fl<24;fl++){ g.fillStyle=fl%2?'#ec4899':'#f43f5e'; g.beginPath(); g.arc(w*(0.04+rng()*0.32),h*(0.62+rng()*0.3),w*(0.014+rng()*0.016),0,TAU); g.fill(); }
}
function drawHummingbird(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#064e3b'],[0.55,'#059669'],[1,'#6ee7b7']]); g.fillRect(0,0,w,h);
  for(var bk=0;bk<12;bk++) glow(g,rng()*w,rng()*h,w*(0.08+rng()*0.12),[253,230,138],0.26);
  // giant coral hibiscus flower on right
  var fx=w*0.74, fy=h*0.58, fr=Math.min(w,h)*0.28;
  for(var p=0;p<5;p++){
    var a=p/5*TAU-0.3; g.save(); g.translate(fx,fy); g.rotate(a);
    g.fillStyle=p%2?'#f43f5e':'#fb7185'; g.beginPath(); g.ellipse(fr*0.42,0,fr*0.52,fr*0.34,0,0,TAU); g.fill();
    g.fillStyle='#9f1239'; g.beginPath(); g.arc(fr*0.12,0,fr*0.14,0,TAU); g.fill(); g.restore();
  }
  g.strokeStyle='#fde047'; g.lineWidth=Math.max(2,w*0.01); g.beginPath(); g.moveTo(fx,fy); g.lineTo(fx-fr*0.8,fy-fr*0.32); g.stroke();
  g.fillStyle='#fef08a'; g.beginPath(); g.arc(fx-fr*0.8,fy-fr*0.32,fr*0.07,0,TAU); g.fill();
  // hovering emerald-ruby hummingbird
  var bx=w*0.34, by=h*0.42, bs=w*0.095;
  glow(g,bx,by,bs*1.8,[52,211,153],0.25);
  g.fillStyle='rgba(209,250,229,0.52)';
  g.beginPath(); g.ellipse(bx-bs*0.25,by-bs*0.95,bs*0.36,bs*1.05,-0.55,0,TAU); g.fill();
  g.beginPath(); g.ellipse(bx+bs*0.18,by-bs*0.85,bs*0.28,bs*0.95,-0.15,0,TAU); g.fill();
  g.fillStyle='#10b981'; g.beginPath(); g.ellipse(bx,by,bs*0.9,bs*0.42,-0.55,0,TAU); g.fill();
  g.beginPath(); g.moveTo(bx-bs*0.65,by+bs*0.55); g.lineTo(bx-bs*1.5,by+bs*1.25); g.lineTo(bx-bs*0.95,by+bs*1.4); g.closePath(); g.fill();
  g.fillStyle='#e11d48'; g.beginPath(); g.arc(bx+bs*0.52,by-bs*0.42,bs*0.34,0,TAU); g.fill();
  g.fillStyle='#10b981'; g.beginPath(); g.arc(bx+bs*0.58,by-bs*0.55,bs*0.3,0,TAU); g.fill();
  g.strokeStyle='#0f172a'; g.lineWidth=Math.max(2,w*0.009); g.beginPath(); g.moveTo(bx+bs*0.8,by-bs*0.52); g.lineTo(fx-fr*0.72,fy-fr*0.28); g.stroke();
}
function drawArtDecoSkyline(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#060919'],[0.65,'#172042'],[1,'#090d20']]); g.fillRect(0,0,w,h);
  // golden art deco fanburst
  var sx=w*0.5, sy=h*0.46; glow(g,sx,sy,w*0.52,[245,158,11],0.35);
  g.strokeStyle='rgba(251,191,36,0.34)'; g.lineWidth=Math.max(1.2,w*0.005);
  for(var i=0;i<16;i++){ var a=-Math.PI+i/15*Math.PI; g.beginPath(); g.moveTo(sx,sy); g.lineTo(sx+Math.cos(a)*w,sy+Math.sin(a)*h); g.stroke(); }
  // ziggurat skyscrapers
  var blds=[[0,0.44,0.16],[0.15,0.32,0.14],[0.28,0.22,0.14],[0.41,0.11,0.18],[0.58,0.2,0.14],[0.71,0.3,0.14],[0.84,0.4,0.16]];
  blds.forEach(function(b,idx){
    var bx=w*b[0], by=h*b[1], bw=w*b[2], bh=h-by;
    g.fillStyle='#090d1f'; g.fillRect(bx,by,bw,bh);
    g.fillRect(bx+bw*0.2,by-h*0.05,bw*0.6,h*0.06);
    if(idx===3){ g.fillRect(bx+bw*0.46,by-h*0.14,bw*0.08,h*0.14); }
    g.fillStyle='#fbbf24';
    for(var c=0;c<3;c++) if((idx+c)%2===0) g.fillRect(bx+bw*(0.2+c*0.24),by+h*0.03,Math.max(1.5,bw*0.1),bh*0.82);
  });
  g.strokeStyle='#f59e0b'; g.lineWidth=Math.max(2,w*0.008);
  g.strokeRect(w*0.04,h*0.04,w*0.92,h*0.92);
}
function drawRocketLaunch(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#06091e'],[0.45,'#1e3a8a'],[0.82,'#0284c7'],[1,'#fb923c']]); g.fillRect(0,0,w,h);
  for(var s=0;s<40;s++){ g.fillStyle='rgba(255,255,255,'+(0.3+rng()*0.7).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*h*0.58,Math.max(0.8,w*0.003),0,TAU); g.fill(); }
  var rx=w*0.5, ry=h*0.34, rs=w*0.09;
  glow(g,rx,ry+rs*2.8,rs*3.8,[251,191,36],0.75);
  // fiery exhaust plume
  g.fillStyle='#f97316'; g.beginPath(); g.moveTo(rx-rs*0.6,ry+rs*1.3); g.lineTo(rx,ry+rs*4.4); g.lineTo(rx+rs*0.6,ry+rs*1.3); g.fill();
  g.fillStyle='#fffbeb'; g.beginPath(); g.moveTo(rx-rs*0.32,ry+rs*1.3); g.lineTo(rx,ry+rs*3.2); g.lineTo(rx+rs*0.32,ry+rs*1.3); g.fill();
  // clouds at base
  for(var c=0;c<12;c++) cloud(g,rx+(rng()-0.5)*w*0.85,h*(0.76+rng()*0.2),w*0.32,h*0.1,[254,243,199],0.8,rng);
  // rocket body & fins
  g.fillStyle='#dc2626';
  g.beginPath(); g.moveTo(rx-rs*0.65,ry+rs*0.6); g.lineTo(rx-rs*1.35,ry+rs*1.55); g.lineTo(rx-rs*0.5,ry+rs*1.25); g.fill();
  g.beginPath(); g.moveTo(rx+rs*0.65,ry+rs*0.6); g.lineTo(rx+rs*1.35,ry+rs*1.55); g.lineTo(rx+rs*0.5,ry+rs*1.25); g.fill();
  g.fillStyle='#f8fafc'; g.beginPath(); g.ellipse(rx,ry,rs*0.65,rs*1.45,0,0,TAU); g.fill();
  g.fillStyle='#dc2626'; g.beginPath(); g.moveTo(rx-rs*0.48,ry-rs*0.75); g.quadraticCurveTo(rx,ry-rs*1.75,rx+rs*0.48,ry-rs*0.75); g.fill();
  g.fillStyle='#38bdf8'; g.beginPath(); g.arc(rx,ry-rs*0.15,rs*0.26,0,TAU); g.fill();
  g.strokeStyle='#1e293b'; g.lineWidth=Math.max(1.5,rs*0.08); g.stroke();
}
function drawVeniceCanal(g,w,h,rng){
  var hz=h*0.56;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#1e3a8a'],[0.5,'#f472b6'],[1,'#fde68a']]); g.fillRect(0,0,w,hz+2);
  g.fillStyle=lg(g,0,hz,0,h,[[0,'#0d9488'],[0.6,'#0e7490'],[1,'#042f2e']]); g.fillRect(0,hz,w,h-hz);
  // arched Rialto bridge at vanishing canal
  g.fillStyle='#fef3c7'; g.beginPath(); g.moveTo(w*0.25,hz); g.quadraticCurveTo(w*0.5,hz-h*0.1,w*0.75,hz); g.lineTo(w*0.75,hz+h*0.04); g.quadraticCurveTo(w*0.5,hz-h*0.04,w*0.25,hz+h*0.04); g.fill();
  // colorful flanking Venetian palazzos
  var fL=['#ea580c','#f59e0b'], fR=['#e11d48','#d97706'];
  g.fillStyle=fL[0]; g.beginPath(); g.moveTo(0,h*0.12); g.lineTo(w*0.28,hz-h*0.14); g.lineTo(w*0.28,hz+h*0.06); g.lineTo(0,h*0.76); g.closePath(); g.fill();
  g.fillStyle=fR[0]; g.beginPath(); g.moveTo(w,h*0.1); g.lineTo(w*0.72,hz-h*0.16); g.lineTo(w*0.72,hz+h*0.06); g.lineTo(w,h*0.78); g.closePath(); g.fill();
  g.fillStyle='#fef08a'; [[0.06,0.3],[0.15,0.36],[0.88,0.28],[0.8,0.34]].forEach(function(wn){ g.fillRect(w*wn[0],h*wn[1],w*0.045,h*0.065); });
  // striped mooring poles
  [[0.12,0.74],[0.86,0.78]].forEach(function(pl){ g.fillStyle='#f8fafc'; g.fillRect(w*pl[0],h*(pl[1]-0.24),w*0.025,h*0.26); g.fillStyle='#e11d48'; g.fillRect(w*pl[0],h*(pl[1]-0.2),w*0.025,h*0.05); });
  // gondola silhouette + reflection shimmer
  var gx=w*0.52, gy=h*0.79;
  g.fillStyle='#090d16'; g.beginPath(); g.moveTo(gx-w*0.24,gy-h*0.05); g.quadraticCurveTo(gx,gy+h*0.07,gx+w*0.26,gy-h*0.04); g.lineTo(gx+w*0.18,gy+h*0.03); g.lineTo(gx-w*0.18,gy+h*0.03); g.closePath(); g.fill();
  glow(g,gx-w*0.2,gy-h*0.05,w*0.06,[253,224,71],0.7);
  for(var rf=0;rf<14;rf++){ g.fillStyle='rgba(253,230,138,0.26)'; g.fillRect(w*(0.3+rng()*0.4),hz+h*0.05+rng()*h*0.32,w*(0.06+rng()*0.18),Math.max(1.5,h*0.005)); }
}
function drawPrismSpectrum(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#050614'],[0.55,'#11122e'],[1,'#090a1f']]); g.fillRect(0,0,w,h);
  for(var d=0;d<28;d++){ g.fillStyle='rgba(255,255,255,'+(0.2+rng()*0.5).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*h,Math.max(0.8,w*0.003),0,TAU); g.fill(); }
  var cx=w*0.44, cy=h*0.5, R=Math.min(w,h)*0.22;
  // incoming pure white beam
  g.strokeStyle='rgba(255,255,255,0.25)'; g.lineWidth=Math.max(8,w*0.035); g.beginPath(); g.moveTo(0,cy+h*0.16); g.lineTo(cx-R*0.42,cy); g.stroke();
  g.strokeStyle='#ffffff'; g.lineWidth=Math.max(3,w*0.012); g.beginPath(); g.moveTo(0,cy+h*0.16); g.lineTo(cx-R*0.42,cy); g.stroke();
  // dispersed rainbow spectrum fan
  var rb=['#ef4444','#f97316','#facc15','#22c55e','#06b6d4','#6366f1','#d946ef'];
  for(var i=0;i<rb.length;i++){
    var u=i/(rb.length-1);
    g.fillStyle=rb[i]; g.globalAlpha=0.86;
    g.beginPath(); g.moveTo(cx+R*0.35,cy-R*0.1+u*R*0.26); g.lineTo(w,cy-h*0.18+u*h*0.48); g.lineTo(w,cy-h*0.18+(u+0.15)*h*0.48); g.lineTo(cx+R*0.35,cy-R*0.1+(u+0.15)*R*0.26); g.closePath(); g.fill();
  }
  g.globalAlpha=1;
  // luminous crystalline glass triangle prism
  glow(g,cx,cy,R*1.65,[186,230,253],0.28);
  g.fillStyle='rgba(224,242,254,0.16)';
  g.beginPath(); g.moveTo(cx,cy-R); g.lineTo(cx+R*0.92,cy+R*0.68); g.lineTo(cx-R*0.92,cy+R*0.68); g.closePath(); g.fill();
  g.fillStyle='rgba(255,255,255,0.26)';
  g.beginPath(); g.moveTo(cx,cy-R); g.lineTo(cx+R*0.92,cy+R*0.68); g.lineTo(cx,cy+R*0.1); g.closePath(); g.fill();
  g.strokeStyle='rgba(240,249,255,0.88)'; g.lineWidth=Math.max(2,w*0.009);
  g.beginPath(); g.moveTo(cx,cy-R); g.lineTo(cx+R*0.92,cy+R*0.68); g.lineTo(cx-R*0.92,cy+R*0.68); g.closePath(); g.stroke();
}
function drawBiolumBay(g,w,h,rng){
  var hz=h*0.44;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#020617'],[0.6,'#0f172a'],[1,'#1e293b']]); g.fillRect(0,0,w,hz+2);
  for(var s=0;s<55;s++){ g.fillStyle='rgba(224,242,254,'+(0.3+rng()*0.7).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*hz*0.86,Math.max(0.7,w*0.003),0,TAU); g.fill(); }
  g.fillStyle=lg(g,0,hz,0,h,[[0,'#061428'],[0.55,'#042f4b'],[1,'#090d16']]); g.fillRect(0,hz,w,h-hz);
  for(var wv=0;wv<3;wv++){
    var wy=hz+h*(0.14+wv*0.13);
    glow(g,w*0.5,wy,w*0.55,[34,211,238],0.26);
    g.strokeStyle=wv===2?'#67e8f9':'#22d3ee'; g.lineWidth=Math.max(2.5,w*0.015);
    g.beginPath(); g.moveTo(0,wy+h*0.04); g.quadraticCurveTo(w*0.5,wy-h*0.07,w,wy+h*0.05); g.stroke();
  }
  g.fillStyle='#0b101b'; g.beginPath(); g.moveTo(0,h*0.8); g.quadraticCurveTo(w*0.5,h*0.7,w,h*0.84); g.lineTo(w,h); g.lineTo(0,h); g.fill();
  for(var sp=0;sp<32;sp++){ glow(g,rng()*w,h*(0.68+rng()*0.25),w*0.025,[34,211,238],0.6); }
}
function drawHorseshoeBend(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#9a3412'],[0.45,'#c2410c'],[1,'#7c2d12']]); g.fillRect(0,0,w,h);
  // curved canyon rim shadows
  g.fillStyle='#0d9488'; g.beginPath(); g.arc(w*0.5,h*0.48,w*0.42,Math.PI*0.9,Math.PI*2.1); g.lineTo(w*0.84,h); g.lineTo(w*0.64,h); g.arc(w*0.5,h*0.48,w*0.24,Math.PI*2.1,Math.PI*0.9,true); g.lineTo(w*0.34,h); g.lineTo(w*0.14,h); g.closePath(); g.fill();
  g.strokeStyle='rgba(103,232,249,0.5)'; g.lineWidth=Math.max(2,w*0.01);
  g.beginPath(); g.arc(w*0.5,h*0.48,w*0.33,Math.PI*0.95,Math.PI*2.05); g.stroke();
  // inner red rock island spire
  g.fillStyle='#b45309'; g.beginPath(); g.arc(w*0.5,h*0.48,w*0.23,0,TAU); g.fill();
  g.fillStyle='#f59e0b'; g.beginPath(); g.arc(w*0.46,h*0.45,w*0.14,0,TAU); g.fill();
  g.fillStyle='#451a03'; g.beginPath(); g.arc(w*0.53,h*0.52,w*0.1,0,TAU); g.fill();
}
function drawCenoteManta(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#064e3b'],[0.4,'#0369a1'],[1,'#082f49']]); g.fillRect(0,0,w,h);
  // ceiling limestone rim & bright sunlit sky hole above
  var ox=w*0.5, oy=h*0.15;
  glow(g,ox,oy,w*0.45,[103,232,249],0.5);
  for(var r=0;r<4;r++){
    g.fillStyle=lg(g,ox,oy,ox,h,[[0,'rgba(167,243,208,0.34)'],[1,'rgba(167,243,208,0)']]);
    g.beginPath(); g.moveTo(ox-w*0.12+r*w*0.05,oy); g.lineTo(ox+w*0.04+r*w*0.05,oy); g.lineTo(w*(0.15+r*0.26),h); g.lineTo(w*(r*0.22),h); g.fill();
  }
  g.fillStyle='#1c1917';
  g.beginPath(); g.moveTo(0,0); g.lineTo(w,0); g.lineTo(w,h*0.22); g.quadraticCurveTo(ox,oy-h*0.08,0,h*0.22); g.closePath(); g.fill();
  // two gliding manta rays
  [[0.42,0.56,0.19,-0.2],[0.68,0.74,0.11,0.18]].forEach(function(m){
    var mx=w*m[0], my=h*m[1], ms=w*m[2];
    g.save(); g.translate(mx,my); g.rotate(m[3]);
    g.fillStyle='#082f49'; g.beginPath(); g.moveTo(0,-ms*0.55); g.quadraticCurveTo(ms,-ms*0.1,ms*1.15,ms*0.15); g.quadraticCurveTo(ms*0.35,ms*0.35,0,ms*0.55); g.quadraticCurveTo(-ms*0.35,ms*0.35,-ms*1.15,ms*0.15); g.quadraticCurveTo(-ms,-ms*0.1,0,-ms*0.55); g.fill();
    g.strokeStyle='#082f49'; g.lineWidth=Math.max(1.5,ms*0.06); g.beginPath(); g.moveTo(0,ms*0.45); g.quadraticCurveTo(ms*0.12,ms*1.1,-ms*0.08,ms*1.45); g.stroke();
    g.restore();
  });
}
function drawChameleon(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#064e3b'],[0.6,'#15803d'],[1,'#052e16']]); g.fillRect(0,0,w,h);
  for(var bk=0;bk<10;bk++) glow(g,rng()*w,rng()*h,w*0.14,[163,230,53],0.26);
  // mossy diagonal branch
  g.strokeStyle='#451a03'; g.lineWidth=Math.max(8,w*0.06); g.lineCap='round';
  g.beginPath(); g.moveTo(-w*0.05,h*0.72); g.quadraticCurveTo(w*0.45,h*0.64,w*1.05,h*0.46); g.stroke();
  // coiled rainbow chameleon
  var cx=w*0.5, cy=h*0.46, S=Math.min(w,h)*0.24;
  g.strokeStyle='#06b6d4'; g.lineWidth=Math.max(6,S*0.24);
  g.beginPath(); g.arc(cx-S*0.7,cy+S*0.05,S*0.42,0,TAU*0.85); g.stroke();
  g.fillStyle=lg(g,cx-S,cy-S,cx+S,cy+S,[[0,'#84cc16'],[0.5,'#10b981'],[1,'#06b6d4']]);
  g.beginPath(); g.ellipse(cx,cy-S*0.05,S*0.88,S*0.52,-0.15,0,TAU); g.fill();
  g.beginPath(); g.moveTo(cx+S*0.55,cy-S*0.5); g.lineTo(cx+S*1.12,cy-S*0.25); g.lineTo(cx+S*0.85,cy+S*0.12); g.closePath(); g.fill();
  g.fillStyle='#facc15'; g.beginPath(); g.arc(cx+S*0.82,cy-S*0.22,S*0.17,0,TAU); g.fill();
  g.fillStyle='#0f172a'; g.beginPath(); g.arc(cx+S*0.84,cy-S*0.22,S*0.07,0,TAU); g.fill();
}
function drawRamenBowl(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#451a03'],[0.6,'#78350f'],[1,'#291002']]); g.fillRect(0,0,w,h);
  // steam wisps
  g.strokeStyle='rgba(255,251,235,0.45)'; g.lineWidth=Math.max(3,w*0.015); g.lineCap='round';
  [-0.14,0,0.14].forEach(function(ox){ g.beginPath(); g.moveTo(w*(0.5+ox),h*0.36); g.bezierCurveTo(w*(0.44+ox),h*0.24,w*(0.56+ox),h*0.16,w*(0.48+ox),h*0.06); g.stroke(); });
  // ceramic bowl & rich broth
  var cx=w*0.5, cy=h*0.62, R=Math.min(w,h)*0.34;
  g.fillStyle='#1e3a8a'; g.beginPath(); g.arc(cx,cy,R,0,Math.PI); g.closePath(); g.fill();
  g.fillStyle='#f8fafc'; g.beginPath(); g.ellipse(cx,cy,R,R*0.42,0,0,TAU); g.fill();
  g.fillStyle='#d97706'; g.beginPath(); g.ellipse(cx,cy+R*0.02,R*0.88,R*0.34,0,0,TAU); g.fill();
  // noodles, egg halves & naruto
  g.strokeStyle='#fde047'; g.lineWidth=Math.max(2,w*0.01);
  for(var n=0;n<5;n++){ g.beginPath(); g.ellipse(cx-R*0.12,cy+n*R*0.04,R*0.5,R*0.18,0.2,0,Math.PI*1.3); g.stroke(); }
  g.fillStyle='#fffbeb'; g.beginPath(); g.ellipse(cx+R*0.34,cy-R*0.02,R*0.22,R*0.16,0.3,0,TAU); g.fill();
  g.fillStyle='#f97316'; g.beginPath(); g.arc(cx+R*0.34,cy-R*0.02,R*0.09,0,TAU); g.fill();
  g.fillStyle='#f43f5e'; g.beginPath(); g.arc(cx-R*0.42,cy-R*0.06,R*0.12,0,TAU); g.fill();
  // chopsticks
  g.strokeStyle='#fef3c7'; g.lineWidth=Math.max(3,w*0.014);
  g.beginPath(); g.moveTo(cx+R*0.1,cy-R*0.22); g.lineTo(w*0.88,h*0.14); g.moveTo(cx+R*0.22,cy-R*0.16); g.lineTo(w*0.95,h*0.2); g.stroke();
}
function drawCableCar(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h*0.75,[[0,'#0284c7'],[0.55,'#7dd3fc'],[1,'#f8fafc']]); g.fillRect(0,0,w,h);
  ridge(g,w,h,h*0.66,h*0.28,rng,'#475569',true);
  ridge(g,w,h,h*0.78,h*0.2,rng,'#94a3b8',true);
  ridge(g,w,h,h*0.9,h*0.1,rng,'#f8fafc',true);
  // steel suspension cables
  g.strokeStyle='#1e293b'; g.lineWidth=Math.max(2,w*0.008);
  g.beginPath(); g.moveTo(0,h*0.14); g.lineTo(w,h*0.38); g.stroke();
  g.lineWidth=Math.max(1.2,w*0.004); g.beginPath(); g.moveTo(0,h*0.18); g.lineTo(w,h*0.42); g.stroke();
  // vintage crimson alpine cabin
  var gx=w*0.48, gy=h*0.46, cw=w*0.22, ch=h*0.2;
  g.strokeStyle='#334155'; g.lineWidth=Math.max(2.5,w*0.01); g.beginPath(); g.moveTo(gx,h*0.26); g.lineTo(gx,gy-ch*0.5); g.stroke();
  g.fillStyle='#dc2626'; g.fillRect(gx-cw/2,gy-ch/2,cw,ch);
  g.fillStyle='#f8fafc'; g.fillRect(gx-cw/2,gy-ch*0.55,cw,ch*0.14);
  g.fillStyle='#bae6fd'; for(var win=-1;win<=1;win++) g.fillRect(gx+win*cw*0.3-cw*0.11,gy-ch*0.26,cw*0.22,ch*0.36);
  g.fillStyle='#fbbf24'; g.fillRect(gx-cw*0.12,gy+ch*0.28,cw*0.24,ch*0.16);
}
function drawPianoWaves(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#090d24'],[0.5,'#312e81'],[1,'#7c3aed']]); g.fillRect(0,0,w,h);
  glow(g,w*0.5,h*0.3,w*0.45,[244,114,182],0.42);
  // glowing melodic staves & floating music sparks
  g.strokeStyle='rgba(253,224,71,0.45)'; g.lineWidth=Math.max(1.5,w*0.005);
  for(var s=0;s<4;s++){ g.beginPath(); g.moveTo(0,h*(0.24+s*0.04)); g.bezierCurveTo(w*0.35,h*(0.1+s*0.04),w*0.65,h*(0.42+s*0.04),w,h*(0.2+s*0.04)); g.stroke(); }
  for(var nt=0;nt<6;nt++){ var nx=w*(0.15+nt*0.14), ny=h*(0.22+Math.sin(nt)*0.08); g.fillStyle='#fde047'; g.beginPath(); g.arc(nx,ny,w*0.022,0,TAU); g.fill(); g.fillRect(nx+w*0.015,ny-h*0.09,w*0.009,h*0.09); }
  // sweeping curved white/black piano keyboard
  var kw=w/11;
  for(var k=0;k<11;k++){
    var ky=h*0.54+Math.sin(k*0.65)*h*0.06, kh=h-ky;
    g.fillStyle='#f8fafc'; g.fillRect(k*kw+1,ky,kw-2,kh);
  }
  for(var bk=0;bk<10;bk++){
    if(bk%7===2||bk%7===6) continue;
    var by=h*0.54+Math.sin((bk+0.5)*0.65)*h*0.06;
    g.fillStyle='#0f172a'; g.fillRect((bk+0.68)*kw,by,kw*0.64,h*0.24);
  }
}
function drawTeaTerraces(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h*0.48,[[0,'#0284c7'],[0.6,'#7dd3fc'],[1,'#fef3c7']]); g.fillRect(0,0,w,h*0.5);
  for(var i=0;i<9;i++){
    var y0=h*(0.28+i*0.085), gCol=i%2?'#10b981':'#059669';
    g.fillStyle=gCol; g.beginPath(); g.moveTo(0,h); g.lineTo(0,y0);
    for(var x=0;x<=w;x+=w/12) g.lineTo(x,y0-Math.sin(x/w*4+i*0.9)*h*0.045);
    g.lineTo(w,h); g.closePath(); g.fill();
    g.strokeStyle=i<4?'rgba(254,243,199,0.55)':'rgba(167,243,208,0.65)'; g.lineWidth=Math.max(2,h*0.01);
    g.beginPath(); for(var x2=0;x2<=w;x2+=w/12){ var yy=y0-Math.sin(x2/w*4+i*0.9)*h*0.045; if(x2) g.lineTo(x2,yy); else g.moveTo(x2,yy); } g.stroke();
  }
}
function drawArcticFox(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#0f172a'],[0.5,'#312e81'],[1,'#818cf8']]); g.fillRect(0,0,w,h);
  for(var s=0;s<40;s++){ g.fillStyle='rgba(255,255,255,0.75)'; g.beginPath(); g.arc(rng()*w,rng()*h*0.65,Math.max(0.8,w*0.004),0,TAU); g.fill(); }
  ridge(g,w,h,h*0.76,h*0.12,rng,'#e0e7ff',false);
  ridge(g,w,h,h*0.86,h*0.06,rng,'#f8fafc',false);
  // curled sleeping arctic fox silhouette in snow
  var fx=w*0.5, fy=h*0.68, R=w*0.18;
  g.fillStyle='#ffffff'; g.beginPath(); g.ellipse(fx,fy,R*1.05,R*0.64,0,0,TAU); g.fill();
  g.fillStyle='#dbeafe'; g.beginPath(); g.ellipse(fx-R*0.12,fy+R*0.24,R*0.88,R*0.42,-0.15,0,TAU); g.fill();
  g.fillStyle='#ffffff'; g.beginPath(); g.arc(fx+R*0.58,fy-R*0.22,R*0.38,0,TAU); g.fill();
  // pointed ears & closed sleepy eye/nose
  g.beginPath(); g.moveTo(fx+R*0.4,fy-R*0.48); g.lineTo(fx+R*0.5,fy-R*0.84); g.lineTo(fx+R*0.68,fy-R*0.48); g.fill();
  g.fillStyle='#1e293b'; g.beginPath(); g.arc(fx+R*0.92,fy-R*0.14,R*0.08,0,TAU); g.fill();
}
function drawNeonDiner(g,w,h,rng){
  var hz=h*0.62;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#09041c'],[0.55,'#3b0764'],[1,'#9d174d']]); g.fillRect(0,0,w,hz+2);
  for(var s=0;s<32;s++){ g.fillStyle='rgba(255,255,255,'+(0.3+rng()*0.6).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*hz*0.5,Math.max(0.8,w*0.003),0,TAU); g.fill(); }
  ridge(g,w,hz+2,hz+2,h*0.1,rng,'#24083a',false);
  g.fillStyle='#18181b'; g.fillRect(0,hz,w,h-hz);
  var dx=w*0.14, dy=h*0.36, dw=w*0.72, dh=h*0.28;
  glow(g,w*0.5,dy+dh*0.4,w*0.55,[244,63,94],0.32);
  g.fillStyle='#e2e8f0'; g.fillRect(dx,dy,dw,dh);
  g.fillStyle='#ec4899'; g.fillRect(dx-w*0.03,dy,dw+w*0.06,dh*0.14);
  g.fillStyle='#22d3ee'; g.fillRect(dx,dy+dh*0.78,dw,dh*0.12);
  g.fillStyle='#fef08a';
  for(var win=0;win<5;win++) g.fillRect(dx+w*0.05+win*w*0.13,dy+dh*0.26,w*0.1,dh*0.42);
  // glowing neon diner roof sign
  g.strokeStyle='#f43f5e'; g.lineWidth=Math.max(3,w*0.012); g.strokeRect(w*0.32,h*0.22,w*0.36,h*0.1);
  glow(g,w*0.5,h*0.27,w*0.24,[244,63,94],0.55);
  // wet asphalt neon streaks
  g.fillStyle='rgba(34,211,238,0.28)'; g.fillRect(dx,hz+h*0.08,dw,h*0.06);
  g.fillStyle='rgba(250,204,21,0.34)'; for(var st=0;st<4;st++) g.fillRect(w*(0.1+st*0.24),h*0.84,w*0.12,h*0.02);
}
function drawGeometricOwl(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#090a1f'],[0.6,'#1e1b4b'],[1,'#312e81']]); g.fillRect(0,0,w,h);
  glow(g,w*0.5,h*0.24,w*0.45,[253,224,71],0.3);
  g.fillStyle='#fef08a'; g.beginPath(); g.arc(w*0.5,h*0.22,w*0.14,0,TAU); g.fill();
  g.fillStyle='#1e1b4b'; g.beginPath(); g.arc(w*0.56,h*0.2,w*0.12,0,TAU); g.fill();
  // faceted jeweled owl silhouette
  var cx=w*0.5, cy=h*0.56, S=Math.min(w,h)*0.28;
  var cols=['#f59e0b','#0284c7','#7c3aed','#ea580c','#0d9488'];
  for(var i=-1;i<=1;i+=2){
    g.fillStyle='#4338ca'; g.beginPath(); g.moveTo(cx,cy-S*0.7); g.lineTo(cx+i*S*0.9,cy+S*0.2); g.lineTo(cx+i*S*0.5,cy+S*1.1); g.lineTo(cx,cy+S*0.9); g.closePath(); g.fill();
    g.fillStyle=cols[(i+1)%3]; g.beginPath(); g.moveTo(cx,cy-S*0.2); g.lineTo(cx+i*S*0.75,cy-S*0.3); g.lineTo(cx+i*S*0.55,cy+S*0.55); g.closePath(); g.fill();
    g.fillStyle='#ea580c'; g.beginPath(); g.moveTo(cx+i*S*0.22,cy-S*0.72); g.lineTo(cx+i*S*0.58,cy-S*1.12); g.lineTo(cx+i*S*0.62,cy-S*0.6); g.closePath(); g.fill();
  }
  g.fillStyle='#f8fafc'; g.beginPath(); g.arc(cx-S*0.26,cy-S*0.48,S*0.2,0,TAU); g.arc(cx+S*0.26,cy-S*0.48,S*0.2,0,TAU); g.fill();
  g.fillStyle='#f59e0b'; g.beginPath(); g.arc(cx-S*0.26,cy-S*0.48,S*0.12,0,TAU); g.arc(cx+S*0.26,cy-S*0.48,S*0.12,0,TAU); g.fill();
  g.fillStyle='#090d24'; g.beginPath(); g.arc(cx-S*0.26,cy-S*0.48,S*0.055,0,TAU); g.arc(cx+S*0.26,cy-S*0.48,S*0.055,0,TAU); g.fill();
  g.fillStyle='#fde047'; g.beginPath(); g.moveTo(cx-S*0.09,cy-S*0.36); g.lineTo(cx+S*0.09,cy-S*0.36); g.lineTo(cx,cy-S*0.14); g.fill();
}
function drawCitrusGrove(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#0284c7'],[0.55,'#38bdf8'],[1,'#bae6fd']]); g.fillRect(0,0,w,h);
  g.fillStyle='#0369a1'; g.fillRect(0,h*0.68,w,h*0.32);
  // leafy canopy arches framing bright yellow lemons
  for(var lf=0;lf<45;lf++){ g.fillStyle=lf%2?'#15803d':'#166534'; g.beginPath(); g.ellipse(rng()*w,rng()*h*0.66,w*(0.06+rng()*0.07),w*(0.03+rng()*0.03),rng()*TAU,0,TAU); g.fill(); }
  for(var lm=0;lm<11;lm++){
    var lx=w*(0.1+rng()*0.8), ly=h*(0.12+rng()*0.52), lr=w*(0.04+rng()*0.025);
    g.fillStyle='#facc15'; g.beginPath(); g.ellipse(lx,ly,lr*1.15,lr*0.86,rng()*0.7,0,TAU); g.fill();
    g.fillStyle='rgba(255,255,255,0.45)'; g.beginPath(); g.arc(lx-lr*0.28,ly-lr*0.24,lr*0.28,0,TAU); g.fill();
  }
}
function drawCloudPagoda(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#1e1b4b'],[0.45,'#9d174d'],[0.82,'#fb7185'],[1,'#fef08a']]); g.fillRect(0,0,w,h);
  var sx=w*0.28, sy=h*0.3; glow(g,sx,sy,w*0.42,[254,240,138],0.55); g.fillStyle='#fffbeb'; g.beginPath(); g.arc(sx,sy,w*0.09,0,TAU); g.fill();
  ridge(g,w,h,h*0.66,h*0.18,rng,'#2e1036',true);
  // five-tiered scarlet mountain pagoda
  var px=w*0.62, base=h*0.62;
  for(var t=0;t<4;t++){
    var tw=w*(0.24-t*0.042), ty=base-t*h*0.095;
    g.fillStyle='#7f1d1d'; g.fillRect(px-tw*0.36,ty-h*0.07,tw*0.72,h*0.075);
    g.fillStyle='#dc2626'; g.beginPath(); g.moveTo(px-tw*0.65,ty-h*0.065); g.quadraticCurveTo(px,ty-h*0.12,px+tw*0.65,ty-h*0.065); g.lineTo(px+tw*0.42,ty-h*0.095); g.quadraticCurveTo(px,ty-h*0.14,px-tw*0.42,ty-h*0.095); g.fill();
  }
  g.fillStyle='#fde047'; g.fillRect(px-1.5,base-h*0.44,3,h*0.08);
  for(var c=0;c<14;c++) cloud(g,rng()*w,h*(0.68+rng()*0.28),w*(0.35+rng()*0.25),h*0.08,[255,241,242],0.7,rng);
}
function drawNautilusSpiral(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#0f172a'],[0.5,'#115e59'],[1,'#4c1d95']]); g.fillRect(0,0,w,h);
  glow(g,w*0.52,h*0.52,w*0.48,[253,230,138],0.32);
  var cx=w*0.52, cy=h*0.52, maxR=Math.min(w,h)*0.42;
  for(var ch=26;ch>=1;ch--){
    var t=ch/26, a=ch*0.38, r=maxR*Math.pow(t,1.35);
    var sx=cx+Math.cos(a)*r*0.26, sy=cy+Math.sin(a)*r*0.26;
    g.fillStyle=lg(g,sx-r,sy-r,sx+r,sy+r,[[0,'#fef3c7'],[0.6,'#fb923c'],[1,'#be185d']]);
    g.beginPath(); g.arc(sx,sy,r*0.76,0,TAU); g.fill();
    g.strokeStyle='rgba(255,251,235,0.65)'; g.lineWidth=Math.max(1.5,r*0.04); g.stroke();
  }
}
function drawSlotCanyon(g,w,h,rng){
  g.fillStyle='#38bdf8'; g.fillRect(0,0,w,h);
  var waves=[['#431407',0.42],['#9a3412',0.32],['#ea580c',0.22],['#fb923c',0.12]];
  waves.forEach(function(wv,idx){
    var gap=w*wv[1];
    g.fillStyle=wv[0];
    g.beginPath(); g.moveTo(0,0);
    for(var y=0;y<=h;y+=h/10) g.lineTo(w*0.5-gap+Math.sin(y/h*8+idx)*w*0.07,y);
    g.lineTo(0,h); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(w,0);
    for(var y2=0;y2<=h;y2+=h/10) g.lineTo(w*0.5+gap+Math.cos(y2/h*7+idx)*w*0.07,y2);
    g.lineTo(w,h); g.closePath(); g.fill();
  });
  glow(g,w*0.5,h*0.18,w*0.35,[253,224,71],0.35);
}
function drawGreenhouse(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#0f172a'],[0.65,'#1e3a8a'],[1,'#312e81']]); g.fillRect(0,0,w,h);
  var cx=w*0.5, bw=w*0.64, bh=h*0.56, by=h*0.86;
  glow(g,cx,by-bh*0.45,bw*0.9,[251,191,36],0.45);
  // glowing glass conservatory dome
  g.save(); g.beginPath(); g.moveTo(cx-bw/2,by); g.lineTo(cx-bw/2,by-bh*0.58); g.arc(cx,by-bh*0.58,bw/2,Math.PI,TAU); g.lineTo(cx+bw/2,by); g.closePath();
  g.fillStyle=lg(g,cx,by-bh,cx,by,[[0,'#fde68a'],[0.5,'#f59e0b'],[1,'#9a3412']]); g.fill();
  g.save(); g.clip();
  for(var p=0;p<6;p++){ g.fillStyle='#064e3b'; g.beginPath(); g.ellipse(cx+(p-2.5)*bw*0.16,by-bh*0.2,bw*0.12,bh*0.42,(p-2.5)*0.2,0,TAU); g.fill(); }
  g.restore();
  g.strokeStyle='#1e293b'; g.lineWidth=Math.max(2.5,w*0.012); g.stroke();
  for(var rb=-1;rb<=1;rb++){ g.beginPath(); g.moveTo(cx+rb*bw*0.24,by); g.lineTo(cx+rb*bw*0.24,by-bh*0.58); g.stroke(); }
  g.restore();
}
function drawObservatory(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#020617'],[0.55,'#0f172a'],[1,'#1e1b4b']]); g.fillRect(0,0,w,h);
  for(var mw=0;mw<14;mw++) glow(g,w*(0.15+mw*0.055),h*(0.7-mw*0.05),w*0.16,[129,140,248],0.22);
  for(var s=0;s<60;s++){ g.fillStyle='rgba(255,255,255,'+(0.35+rng()*0.65).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*h*0.72,Math.max(0.7,w*0.003),0,TAU); g.fill(); }
  g.strokeStyle='rgba(255,255,255,0.85)'; g.lineWidth=Math.max(1.5,w*0.005); g.beginPath(); g.moveTo(w*0.18,h*0.16); g.lineTo(w*0.36,h*0.24); g.stroke();
  ridge(g,w,h,h*0.8,h*0.18,rng,'#090d16',true);
  // observatory dome & slit
  var ox=w*0.54, oy=h*0.68, or=w*0.14;
  g.fillStyle='#cbd5e1'; g.fillRect(ox-or,oy,or*2,h*0.14);
  g.fillStyle='#f8fafc'; g.beginPath(); g.arc(ox,oy,or,Math.PI,TAU); g.fill();
  g.fillStyle='#334155'; g.fillRect(ox+or*0.05,oy-or*0.92,or*0.32,or*0.92);
}
function drawVinylTurntable(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#78350f'],[0.5,'#92400e'],[1,'#451a03']]); g.fillRect(0,0,w,h);
  var cx=w*0.44, cy=h*0.5, R=Math.min(w,h)*0.39;
  g.fillStyle='#e2e8f0'; g.fillRect(cx-R*1.04,cy-R*1.04,R*2.42,R*2.08);
  g.fillStyle='#090d16'; g.beginPath(); g.arc(cx,cy,R,0,TAU); g.fill();
  [0.86,0.72,0.58,0.44].forEach(function(f){ g.strokeStyle='rgba(255,255,255,0.12)'; g.lineWidth=1; g.beginPath(); g.arc(cx,cy,R*f,0,TAU); g.stroke(); });
  g.fillStyle='#f43f5e'; g.beginPath(); g.arc(cx,cy,R*0.28,0,TAU); g.fill();
  g.fillStyle='#fde047'; g.beginPath(); g.arc(cx,cy,R*0.12,0,TAU); g.fill();
  g.fillStyle='#0f172a'; g.beginPath(); g.arc(cx,cy,R*0.03,0,TAU); g.fill();
  // chrome tonearm
  var ax=cx+R*1.12, ay=cy-R*0.72;
  g.fillStyle='#475569'; g.beginPath(); g.arc(ax,ay,R*0.14,0,TAU); g.fill();
  g.strokeStyle='#94a3b8'; g.lineWidth=Math.max(4,R*0.055); g.beginPath(); g.moveTo(ax,ay); g.lineTo(ax-R*0.16,cy+R*0.24); g.lineTo(cx+R*0.5,cy+R*0.45); g.stroke();
}
function drawFlamingoFlock(g,w,h,rng){
  var hz=h*0.46;
  g.fillStyle=lg(g,0,0,0,hz,[[0,'#fda4af'],[0.55,'#fbcfe8'],[1,'#fef3c7']]); g.fillRect(0,0,w,hz+2);
  g.fillStyle=lg(g,0,hz,0,h,[[0,'#67e8f9'],[0.5,'#f9a8d4'],[1,'#0e7490']]); g.fillRect(0,hz,w,h-hz);
  [[0.34,0.68,0.09],[0.68,0.74,0.075]].forEach(function(fl){
    var fx=w*fl[0], fy=h*fl[1], fs=w*fl[2];
    g.strokeStyle='#be185d'; g.lineWidth=Math.max(2,w*0.008);
    g.beginPath(); g.moveTo(fx,fy); g.lineTo(fx,fy+fs*1.4); g.moveTo(fx-fs*0.2,fy); g.lineTo(fx+fs*0.2,fy+fs*0.6); g.lineTo(fx-fs*0.15,fy+fs*0.8); g.stroke();
    g.fillStyle='#f43f5e'; g.beginPath(); g.ellipse(fx,fy,fs*0.95,fs*0.58,-0.15,0,TAU); g.fill();
    g.strokeStyle='#fb7185'; g.lineWidth=Math.max(4,fs*0.28); g.lineCap='round';
    g.beginPath(); g.moveTo(fx+fs*0.65,fy); g.bezierCurveTo(fx+fs*1.2,fy-fs*0.8,fx+fs*0.3,fy-fs*1.6,fx+fs*0.9,fy-fs*1.9); g.stroke();
  });
}
function drawBasaltColumns(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h*0.58,[[0,'#334155'],[0.6,'#64748b'],[1,'#cbd5e1']]); g.fillRect(0,0,w,h);
  // stepped hexagonal basalt cliff pipes on left
  for(var i=0;i<11;i++){
    var cx=i*w*0.068, ch=h*(0.82-i*0.042);
    g.fillStyle=i%2?'#1e293b':'#0f172a'; g.fillRect(cx,h-ch,w*0.064,ch);
    g.fillStyle='#475569'; g.fillRect(cx,h-ch,w*0.064,h*0.015);
  }
  g.fillStyle=lg(g,0,h*0.58,0,h*0.82,[[0,'#0284c7'],[1,'#0f172a']]); g.fillRect(w*0.58,h*0.58,w*0.42,h*0.25);
  g.fillStyle='#f8fafc'; g.fillRect(w*0.44,h*0.76,w*0.56,h*0.03);
  g.fillStyle='#090d16'; g.fillRect(0,h*0.8,w,h*0.2);
}
function drawSummitCamp(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h,[[0,'#0f172a'],[0.45,'#4c1d95'],[0.78,'#f472b6'],[1,'#fde047']]); g.fillRect(0,0,w,h);
  for(var c=0;c<8;c++) cloud(g,rng()*w,h*(0.76+rng()*0.2),w*0.45,h*0.08,[251,207,232],0.55,rng);
  // steep snowy knife-edge alpine peak
  g.fillStyle='#f8fafc'; g.beginPath(); g.moveTo(0,h); g.lineTo(w*0.46,h*0.42); g.lineTo(w*0.76,h); g.closePath(); g.fill();
  g.fillStyle='#475569'; g.beginPath(); g.moveTo(w*0.46,h*0.42); g.lineTo(w*0.76,h); g.lineTo(w,h); g.lineTo(w*0.56,h*0.54); g.closePath(); g.fill();
  // bright glowing saffron alpine expedition tent
  var tx=w*0.45, ty=h*0.42;
  glow(g,tx,ty-h*0.04,w*0.22,[251,191,36],0.75);
  g.fillStyle='#f59e0b'; g.beginPath(); g.moveTo(tx-w*0.085,ty+h*0.01); g.quadraticCurveTo(tx,ty-h*0.14,tx+w*0.085,ty+h*0.01); g.closePath(); g.fill();
  g.fillStyle='#fffbeb'; g.beginPath(); g.moveTo(tx-w*0.025,ty+h*0.01); g.lineTo(tx,ty-h*0.06); g.lineTo(tx+w*0.025,ty+h*0.01); g.fill();
}
function drawRiverBend(g,w,h,rng){
  g.fillStyle='#15803d'; g.fillRect(0,0,w,h);
  for(var t=0;t<85;t++){ g.fillStyle=pick(['#dc2626','#ea580c','#f59e0b','#16a34a','#65a30d'],rng); g.beginPath(); g.arc(rng()*w,rng()*h,w*(0.03+rng()*0.055),0,TAU); g.fill(); }
  // meandering overhead sapphire river
  g.strokeStyle='#fef3c7'; g.lineWidth=w*0.26; g.lineCap='round';
  g.beginPath(); g.moveTo(w*0.22,-h*0.06); g.bezierCurveTo(w*0.9,h*0.3,w*0.1,h*0.7,w*0.78,h*1.06); g.stroke();
  g.strokeStyle='#0284c7'; g.lineWidth=w*0.21;
  g.beginPath(); g.moveTo(w*0.22,-h*0.06); g.bezierCurveTo(w*0.9,h*0.3,w*0.1,h*0.7,w*0.78,h*1.06); g.stroke();
  g.strokeStyle='rgba(186,230,253,0.45)'; g.lineWidth=w*0.05;
  g.beginPath(); g.moveTo(w*0.22,-h*0.06); g.bezierCurveTo(w*0.9,h*0.3,w*0.1,h*0.7,w*0.78,h*1.06); g.stroke();
}
function drawCosmicHourglass(g,w,h,rng){
  g.fillStyle=lg(g,0,0,w,h,[[0,'#09041c'],[0.5,'#312e81'],[1,'#0f172a']]); g.fillRect(0,0,w,h);
  glow(g,w*0.5,h*0.5,w*0.48,[245,158,11],0.3);
  var cx=w*0.5, cy=h*0.5, hw=w*0.24, hh=h*0.34;
  // brass frame caps & pillars
  g.fillStyle='#d97706'; g.fillRect(cx-hw*1.12,cy-hh-h*0.03,hw*2.24,h*0.045); g.fillRect(cx-hw*1.12,cy+hh-h*0.015,hw*2.24,h*0.045);
  g.fillRect(cx-hw*0.98,cy-hh,w*0.022,hh*2); g.fillRect(cx+hw*0.98-w*0.022,cy-hh,w*0.022,hh*2);
  // glass bulbs + golden cosmic sand
  g.fillStyle='rgba(186,230,253,0.2)';
  g.beginPath(); g.moveTo(cx-hw*0.86,cy-hh); g.lineTo(cx+hw*0.86,cy-hh); g.quadraticCurveTo(cx+hw*0.8,cy-hh*0.2,cx+hw*0.08,cy); g.quadraticCurveTo(cx+hw*0.8,cy+hh*0.2,cx+hw*0.86,cy+hh); g.lineTo(cx-hw*0.86,cy+hh); g.quadraticCurveTo(cx-hw*0.8,cy+hh*0.2,cx-hw*0.08,cy); g.quadraticCurveTo(cx-hw*0.8,cy-hh*0.2,cx-hw*0.86,cy-hh); g.fill();
  g.fillStyle='#fde047'; g.beginPath(); g.moveTo(cx-hw*0.65,cy+hh); g.quadraticCurveTo(cx,cy+hh*0.25,cx+hw*0.65,cy+hh); g.fill();
  g.strokeStyle='#fffbeb'; g.lineWidth=Math.max(1.5,w*0.006); g.beginPath(); g.moveTo(cx,cy-hh*0.2); g.lineTo(cx,cy+hh*0.65); g.stroke();
  for(var d=0;d<16;d++){ g.fillStyle='#fef08a'; g.beginPath(); g.arc(cx+(rng()-0.5)*hw*1.2,cy-hh*0.55+(rng()-0.5)*hh*0.5,Math.max(1,w*0.006),0,TAU); g.fill(); }
}
function drawCourtyardFountain(g,w,h,rng){
  g.fillStyle='#fef3c7'; g.fillRect(0,0,w,h);
  // courtyard floor tiles
  g.fillStyle='#fde68a'; g.fillRect(0,h*0.62,w,h*0.38);
  g.fillStyle='#0284c7'; g.beginPath(); g.ellipse(w*0.5,h*0.82,w*0.28,h*0.09,0,0,TAU); g.fill();
  g.fillStyle='#67e8f9'; g.beginPath(); g.ellipse(w*0.5,h*0.8,w*0.2,h*0.06,0,0,TAU); g.fill();
  // Andalusian keyhole arch framing sun garden
  g.fillStyle='#0f766e'; g.beginPath(); g.arc(w*0.5,h*0.34,w*0.24,Math.PI*0.78,Math.PI*2.22); g.lineTo(w*0.68,h*0.62); g.lineTo(w*0.32,h*0.62); g.closePath(); g.fill();
  g.fillStyle='#15803d'; g.fillRect(w*0.32,h*0.42,w*0.36,h*0.2);
  g.strokeStyle='#d97706'; g.lineWidth=Math.max(4,w*0.018); g.beginPath(); g.arc(w*0.5,h*0.34,w*0.25,Math.PI*0.78,Math.PI*2.22); g.stroke();
}
function drawKiteCliffs(g,w,h,rng){
  g.fillStyle=lg(g,0,0,0,h*0.75,[[0,'#0284c7'],[0.6,'#38bdf8'],[1,'#e0f2fe']]); g.fillRect(0,0,w,h);
  for(var c=0;c<5;c++) cloud(g,rng()*w,h*(0.12+rng()*0.32),w*0.42,h*0.06,[255,255,255],0.68,rng);
  g.fillStyle='#0369a1'; g.fillRect(0,h*0.64,w,h*0.36);
  for(var sp=0;sp<12;sp++){ g.fillStyle='rgba(255,255,255,0.45)'; g.fillRect(w*(0.5+rng()*0.46),h*(0.68+rng()*0.25),w*(0.04+rng()*0.07),Math.max(1.5,h*0.006)); }
  // bright green coastal cliff promontory
  g.fillStyle='#16a34a'; g.beginPath(); g.moveTo(0,h); g.lineTo(0,h*0.58); g.quadraticCurveTo(w*0.38,h*0.58,w*0.54,h*0.84); g.lineTo(w*0.44,h); g.fill();
  // colorful dancing diamond kites with fluttering tail bows
  [[0.36,0.24,'#f43f5e',0.16],[0.64,0.18,'#facc15',-0.18],[0.78,0.34,'#a855f7',0.24]].forEach(function(k,idx){
    var kx=w*k[0], ky=h*k[1], ks=w*0.07;
    g.strokeStyle='rgba(255,255,255,0.6)'; g.lineWidth=1.3; g.beginPath(); g.moveTo(kx,ky+ks); g.quadraticCurveTo(w*0.25,h*0.48,w*0.22,h*0.64); g.stroke();
    [0.24,0.46].forEach(function(t){ var bx=lerp(kx,w*0.25,t), by=lerp(ky+ks,h*0.52,t); g.fillStyle=k[2]; g.beginPath(); g.arc(bx,by,Math.max(2,w*0.01),0,TAU); g.fill(); });
    g.save(); g.translate(kx,ky); g.rotate(k[3]);
    g.fillStyle=k[2]; g.beginPath(); g.moveTo(0,-ks); g.lineTo(ks*0.72,0); g.lineTo(0,ks); g.lineTo(-ks*0.72,0); g.closePath(); g.fill();
    g.restore();
  });
}
var THEMES=[
 { name:'Violet Peaks', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#2b2e55','#665a8d','#d39aa1','#f2cfb4'],sun:'#fbe5c6',r:['#a993b0','#7f6c99','#544c7a','#30304f','#1b1c31']},
      {sky:['#184166','#3a7ca5','#8ecae6','#e0f4fc'],sun:'#fff8dc',r:['#8ab3cf','#5d89ab','#3c6486','#254563','#13283d']},
      {sky:['#6a1f3d','#b8434a','#ee8444','#ffd17a'],sun:'#fff3c4',r:['#c86d60','#9b484d','#6e3040','#471e30','#27101f']},
      {sky:['#1e3b3a','#3f7268','#87b89c','#e8e6c8'],sun:'#fff7d6',r:['#82ab94','#59836f','#3a5f50','#243f36','#122320']}],rng);
    g.fillStyle=lg(g,0,0,0,h*0.72,[[0,P.sky[0]],[0.45,P.sky[1]],[0.82,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,h);
    var sx=w*(0.22+rng()*0.56), sy=h*(0.2+rng()*0.12);
    glow(g,sx,sy,w*0.45,hex(P.sun),0.45); g.fillStyle=P.sun; g.beginPath(); g.arc(sx,sy,w*0.068,0,7); g.fill();
    for(var c=0;c<4;c++) cloud(g,rng()*w,h*(0.1+rng()*0.25),w*0.5,h*0.06,hex(P.sky[2]),0.35,rng);
    g.strokeStyle=rgbS(hex(P.r[2]),0.75); g.lineWidth=Math.max(1.3,w*0.005);
    for(var bd=0;bd<4;bd++){ var bx=w*(0.18+bd*0.09+rng()*0.05), by=h*(0.24+rng()*0.1), bs=w*0.018; g.beginPath(); g.moveTo(bx-bs,by); g.quadraticCurveTo(bx-bs*0.4,by-bs*0.45,bx,by); g.quadraticCurveTo(bx+bs*0.4,by-bs*0.45,bx+bs,by); g.stroke(); }
    for(var i=0;i<5;i++){
      ridge(g,w,h,h*(0.5+i*0.105),h*(0.2-i*0.025),rng,P.r[i],i<3);
      if(i<4){ g.fillStyle=lg(g,0,h*(0.42+i*0.105),0,h*(0.56+i*0.105),[[0,rgbS(hex(P.sky[3]),0)],[1,rgbS(hex(P.sky[3]),0.24)]]); g.fillRect(0,h*(0.42+i*0.105),w,h*0.14); }
    }
 }},
 { name:'Northern Aurora', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#061024','#0c2442','#153f59'],aur:['#3ff7b8','#18c4d8','#a855f7'],pk:'#09182b',lk:['#0e2e49','#061221']},
      {sky:['#0b0d26','#1c1b47','#2b2a66'],aur:['#52ffa8','#2be2ff','#f472b6'],pk:'#111230',lk:['#1d2454','#090b1d']}],rng);
    var hz=h*0.64;
    g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.6,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,hz+2);
    for(var s=0;s<45;s++){ g.fillStyle='rgba(255,255,255,'+(0.3+rng()*0.7).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*hz*0.75,Math.max(0.7,w*(0.002+rng()*0.004)),0,7); g.fill(); }
    for(var a=0;a<3;a++){
      var bx=w*(0.15+rng()*0.7), ay=h*(0.06+a*0.1);
      var gr=lg(g,0,ay,0,ay+h*0.36,[[0,rgbS(hex(P.aur[a%3]),0)],[0.45,rgbS(hex(P.aur[a%3]),0.55)],[1,rgbS(hex(P.aur[(a+1)%3]),0)]]);
      g.fillStyle=gr; g.beginPath(); g.moveTo(0,ay+h*0.2);
      for(var x=0;x<=w;x+=Math.max(4,w/24)){ g.lineTo(x,ay+Math.sin(x/w*6+a+rng()*0.2)*h*0.07); }
      g.lineTo(w,ay+h*0.36); g.lineTo(0,ay+h*0.36); g.closePath(); g.fill();
      for(var vr=0;vr<10;vr++){ var vx=w*(0.06+vr*0.095); g.strokeStyle=rgbS(hex(P.aur[(a+vr)%3]),0.24); g.lineWidth=Math.max(1.5,w*0.008); g.beginPath(); g.moveTo(vx,ay+h*0.04); g.lineTo(vx+w*0.02,ay+h*0.28); g.stroke(); }
    }
    ridge(g,w,h,hz,h*0.22,rng,P.pk,true);
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.lk[0]],[1,P.lk[1]]]); g.fillRect(0,hz,w,h-hz);
    for(var r=0;r<22;r++){ g.fillStyle=rgbS(hex(P.aur[r%2]),0.28*rng()); g.fillRect(w*(0.1+rng()*0.7),hz+rng()*(h-hz),w*(0.1+rng()*0.25),Math.max(1.5,h*0.01)); }
 }},
 { name:'Cherry Blossom', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#4673a8','#8cb6d9','#f7cad5','#fde8ec'],sun:'#fff5e4',water:['#a8c4e0','#5b80a8'],br:'#c83e4d',bl:['#ff9ebb','#ffc2d4','#fff0f5']},
      {sky:['#594177','#a2678a','#ef9cb4','#fce0e6'],sun:'#fff0db',water:['#d192aa','#5f4b78'],br:'#9c2c44',bl:['#ff8fab','#ffb3c6','#ffe5ec']}],rng);
    var hz=h*0.56;
    g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.45,P.sky[1]],[0.82,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,hz+2);
    var sx=w*(0.3+rng()*0.4), sy=h*0.28;
    glow(g,sx,sy,w*0.42,hex(P.sun),0.5); g.fillStyle=P.sun; g.beginPath(); g.arc(sx,sy,w*0.08,0,7); g.fill();
    ridge(g,w,h,hz+h*0.03,h*0.09,rng,rgbS(mix(hex(P.sky[1]),[60,40,80],0.45)),false);
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.water[0]],[1,P.water[1]]]); g.fillRect(0,hz,w,h-hz);
    // arched bridge
    g.strokeStyle=P.br; g.lineWidth=Math.max(4,w*0.035);
    g.beginPath(); g.moveTo(w*0.14,hz+h*0.07); g.quadraticCurveTo(w*0.5,hz-h*0.14,w*0.86,hz+h*0.07); g.stroke();
    g.lineWidth=Math.max(2,w*0.012);
    g.beginPath(); g.moveTo(w*0.14,hz+h*0.01); g.quadraticCurveTo(w*0.5,hz-h*0.2,w*0.86,hz+h*0.01); g.stroke();
    for(var px=0.22;px<=0.78;px+=0.14){ var py=hz-h*0.055+Math.abs(px-0.5)*h*0.25; g.fillRect(w*px-1.5,py,3,h*0.08); }
    // blossoming bough + petals + floating dawn petals
    g.strokeStyle='#3d2438'; g.lineWidth=Math.max(3,w*0.025);
    var side=rng()<0.5; g.beginPath(); g.moveTo(side?0:w,h*0.12); g.quadraticCurveTo(side?w*0.35:w*0.65,h*0.16,side?w*0.55:w*0.45,h*0.28); g.stroke();
    for(var i=0;i<78;i++){
      var bx=side?rng()*w*0.68:w*(0.32+rng()*0.68), by=rng()*h*0.42;
      if(i>46 && i<64){ bx=rng()*w; by=hz+rng()*(h-hz); }
      else if(i>=64){ bx=rng()*w; by=h*(0.2+rng()*0.65); }
      g.fillStyle=pick(P.bl,rng); g.beginPath(); g.arc(bx,by,w*(i>=64?0.008+rng()*0.008:0.012+rng()*0.022),0,7); g.fill();
    }
 }},
 { name:'Tropical Lagoon', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#0284c7','#38bdf8','#bae6fd'],sun:'#fef08a',sea:['#06b6d4','#0e7490'],sand:'#f5d090',palm:'#16302b'},
      {sky:['#0ea5e9','#fb7185','#fde68a'],sun:'#fff7cc',sea:['#14b8a6','#115e59'],sand:'#eab676',palm:'#1b1a30'}],rng);
    var hz=h*0.48;
    g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.6,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,hz+2);
    var sx=w*(0.2+rng()*0.6), sy=h*0.22;
    glow(g,sx,sy,w*0.4,hex(P.sun),0.55); g.fillStyle=P.sun; g.beginPath(); g.arc(sx,sy,w*0.075,0,7); g.fill();
    for(var c=0;c<5;c++) cloud(g,rng()*w,h*(0.1+rng()*0.25),w*0.38,h*0.055,[255,255,255],0.55,rng);
    g.fillStyle=lg(g,0,hz,0,h*0.84,[[0,P.sea[0]],[1,P.sea[1]]]); g.fillRect(0,hz,w,h*0.38);
    g.fillStyle=P.sand; g.beginPath(); g.moveTo(0,h*0.76); g.quadraticCurveTo(w*0.5,h*0.7+rng()*h*0.06,w,h*0.78); g.lineTo(w,h); g.lineTo(0,h); g.fill();
    g.strokeStyle='rgba(255,255,255,0.65)'; g.lineWidth=Math.max(2,h*0.01);
    g.beginPath(); g.moveTo(0,h*0.76); g.quadraticCurveTo(w*0.5,h*0.7,w,h*0.78); g.stroke();
    var side=rng()<0.5, tx=w*(side?0.12:0.88), topX=w*(side?0.32:0.68), topY=h*0.22;
    g.strokeStyle=P.palm; g.lineWidth=Math.max(4,w*0.045); g.beginPath(); g.moveTo(tx,h); g.quadraticCurveTo(tx,h*0.5,topX,topY); g.stroke();
    for(var f=0;f<6;f++){ var ang=-2.5+f*0.85, fx=topX+Math.cos(ang)*w*0.24, fy=topY+Math.sin(ang)*h*0.18+h*0.05;
      g.lineWidth=Math.max(2.5,w*0.022); g.beginPath(); g.moveTo(topX,topY); g.quadraticCurveTo((topX+fx)/2,topY-h*0.04,fx,fy); g.stroke(); }
 }},
 { name:'Lighthouse Cliff', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#1e293b','#475569','#f59e0b'],sea:['#1e3a5f','#0f172a'],cliff:'#1e2433',beam:'#fef08a',twr:'#ffffff',str:'#ef4444'},
      {sky:['#312e81','#7c3aed','#fb923c'],sea:['#3730a3','#1e1b4b'],cliff:'#1c1836',beam:'#fde68a',twr:'#f8fafc',str:'#e11d48'}],rng);
    var hz=h*0.58, side=rng()<0.5;
    g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.55,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,hz+2);
    for(var c=0;c<6;c++) cloud(g,rng()*w,h*(0.1+rng()*0.3),w*0.42,h*0.055,hex(P.sky[1]),0.5,rng);
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.sea[0]],[1,P.sea[1]]]); g.fillRect(0,hz,w,h-hz);
    for(var i=0;i<26;i++){ g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(rng()*w,hz+rng()*(h-hz),w*(0.06+rng()*0.18),Math.max(1.5,h*0.005)); }
    var cx=side?w*0.26:w*0.74, lx=cx, ly=h*0.54;
    g.fillStyle=P.cliff; g.beginPath(); g.moveTo(side?0:w,h); g.lineTo(side?0:w,ly); g.lineTo(cx+(side?w*0.08:-w*0.08),ly); g.lineTo(cx+(side?w*0.18:-w*0.18),h); g.closePath(); g.fill();
    // glowing light beam
    var dir=side?1:-1;
    g.fillStyle=lg(g,lx,ly-h*0.28,lx+dir*w*0.65,ly-h*0.22,[[0,rgbS(hex(P.beam),0.52)],[1,rgbS(hex(P.beam),0)]]);
    g.beginPath(); g.moveTo(lx,ly-h*0.29); g.lineTo(lx+dir*w*0.72,ly-h*0.44); g.lineTo(lx+dir*w*0.72,ly-h*0.12); g.closePath(); g.fill();
    // tower
    var tw=w*0.075, th=h*0.28;
    g.fillStyle=P.twr; g.beginPath(); g.moveTo(lx-tw*0.65,ly); g.lineTo(lx-tw*0.42,ly-th); g.lineTo(lx+tw*0.42,ly-th); g.lineTo(lx+tw*0.65,ly); g.closePath(); g.fill();
    g.fillStyle=P.str; g.fillRect(lx-tw*0.48,ly-th*0.65,tw*0.96,th*0.22); g.fillRect(lx-tw*0.58,ly-th*0.25,tw*1.16,th*0.18);
    g.fillStyle=P.beam; g.fillRect(lx-tw*0.35,ly-th-h*0.045,tw*0.7,h*0.045);
    g.fillStyle='#111827'; g.beginPath(); g.moveTo(lx-tw*0.45,ly-th-h*0.045); g.lineTo(lx,ly-th-h*0.09); g.lineTo(lx+tw*0.45,ly-th-h*0.045); g.fill();
 }},
 { name:'Hot Air Balloons', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#38bdf8','#bae6fd','#fef9c3'],h:['#86efac','#4ade80','#22c55e','#15803d'],b:['#ef4444','#f59e0b','#8b5cf6','#ec4899']},
      {sky:['#6366f1','#f472b6','#fde68a'],h:['#a5b4fc','#818cf8','#4f46e5','#312e81'],b:['#fbbf24','#34d399','#fb7185','#38bdf8']}],rng);
    g.fillStyle=lg(g,0,0,0,h*0.75,[[0,P.sky[0]],[0.6,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,h);
    for(var c=0;c<5;c++) cloud(g,rng()*w,h*(0.12+rng()*0.3),w*0.35,h*0.05,[255,255,255],0.5,rng);
    for(var i=0;i<4;i++) ridge(g,w,h,h*(0.66+i*0.09),h*0.08,rng,P.h[i],false);
    for(var b=0;b<4;b++){
      var bx=w*(0.18+b*0.22+(rng()-0.5)*0.08), by=h*(0.2+rng()*0.32), r=w*(0.042+rng()*0.036);
      g.fillStyle=P.b[b]; g.beginPath(); g.arc(bx,by,r,0,7); g.fill();
      g.fillStyle=rgbS(mix(hex(P.b[b]),[255,255,255],0.5),0.65); g.beginPath(); g.ellipse(bx-r*0.25,by,r*0.35,r*0.92,0,0,7); g.fill();
      g.strokeStyle='rgba(40,30,60,0.5)'; g.lineWidth=1; g.beginPath(); g.moveTo(bx-r*0.4,by+r*0.85); g.lineTo(bx-r*0.2,by+r*1.35); g.moveTo(bx+r*0.4,by+r*0.85); g.lineTo(bx+r*0.2,by+r*1.35); g.stroke();
      g.fillStyle='#5c3a21'; g.fillRect(bx-r*0.25,by+r*1.32,r*0.5,r*0.32);
    }
 }},
 { name:'Canyon Mesa', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#7c2d12','#ea580c','#fb923c','#fde047'],sun:'#fffbeb',m:['#c2410c','#9a3412','#7c2d12','#431407'],cac:'#2b1008'},
      {sky:['#3b0764','#a21caf','#f43f5e','#fed7aa'],sun:'#fff1f2',m:['#be123c','#9f1239','#6b1030','#35071b'],cac:'#1e0615'}],rng);
    g.fillStyle=lg(g,0,0,0,h*0.65,[[0,P.sky[0]],[0.4,P.sky[1]],[0.75,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,h);
    var sx=w*(0.25+rng()*0.5), sy=h*0.32;
    glow(g,sx,sy,w*0.5,hex(P.sun),0.5); g.fillStyle=P.sun; g.beginPath(); g.arc(sx,sy,w*0.095,0,7); g.fill();
    for(var i=0;i<3;i++){
      var base=h*(0.56+i*0.14), mw=w*(0.3+rng()*0.25), mx=rng()*(w-mw), mh=h*(0.16-i*0.02);
      g.fillStyle=P.m[i];
      g.beginPath(); g.moveTo(0,h); g.lineTo(0,base); g.lineTo(mx,base); g.lineTo(mx+mw*0.15,base-mh); g.lineTo(mx+mw*0.85,base-mh); g.lineTo(mx+mw,base); g.lineTo(w,base); g.lineTo(w,h); g.closePath(); g.fill();
    }
    g.fillStyle=P.m[3]; g.fillRect(0,h*0.84,w,h*0.16);
    var cx=w*(rng()<0.5?0.22:0.78), ch=h*0.26, cw=Math.max(4,w*0.026);
    g.fillStyle=P.cac; g.fillRect(cx-cw/2,h*0.86-ch,cw,ch); g.fillRect(cx-cw*2,h*0.86-ch*0.65,cw*1.6,cw*0.8); g.fillRect(cx-cw*2,h*0.86-ch*0.85,cw*0.8,cw*2.4);
    g.fillRect(cx+cw*0.4,h*0.86-ch*0.5,cw*1.6,cw*0.8); g.fillRect(cx+cw*1.3,h*0.86-ch*0.78,cw*0.8,cw*2.4);
 }},
 { name:'Autumn Birch', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#0284c7','#7dd3fc','#fef3c7'],fol:['#f59e0b','#ea580c','#fbbf24','#dc2626'],gnd:'#9a3412'},
      {sky:['#4f46e5','#a5b4fc','#fde68a'],fol:['#fbbf24','#f97316','#facc15','#e11d48'],gnd:'#78350f'}],rng);
    g.fillStyle=lg(g,0,0,0,h*0.8,[[0,P.sky[0]],[0.6,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,h);
    g.fillStyle=P.gnd; g.fillRect(0,h*0.78,w,h*0.22);
    for(var i=0;i<70;i++){ g.fillStyle=pick(P.fol,rng); g.beginPath(); g.arc(rng()*w,rng()*h*0.58,w*(0.03+rng()*0.06),0,7); g.fill(); }
    for(var t=0;t<6;t++){
      var tx=w*(0.1+t*0.16+(rng()-0.5)*0.05), tw=w*(0.03+rng()*0.025);
      g.fillStyle='#f8fafc'; g.fillRect(tx-tw/2,0,tw,h*0.88);
      g.fillStyle='rgba(30,41,59,0.28)'; g.fillRect(tx+tw*0.15,0,tw*0.35,h*0.88);
      g.fillStyle='#1e293b'; for(var m=0;m<8;m++) g.fillRect(tx-tw*0.45,rng()*h*0.82,tw*(0.3+rng()*0.4),Math.max(1.5,h*0.008));
    }
    for(var lf=0;lf<40;lf++){ g.fillStyle=pick(P.fol,rng); g.beginPath(); g.ellipse(rng()*w,h*(0.76+rng()*0.22),w*0.02,h*0.008,rng()*3,0,7); g.fill(); }
 }},
 { name:'Harbor at Dusk', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#272a4e','#5b4a78','#b56b7f','#f1aa8b'],sun:'#ffd9aa',sea:['#47406a','#1d1f3c']},
      {sky:['#0f766e','#2dd4bf','#a7f3d0','#fef3c7'],sun:'#fffbeb',sea:['#0d9488','#134e4a']},
      {sky:['#4c1d95','#a855f7','#f472b6','#fed7aa'],sun:'#fff0c2',sea:['#7e22ce','#2e1065']}],rng);
    var hz=h*(0.52+rng()*0.06);
    g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.4,P.sky[1]],[0.78,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,hz+1);
    var sx=w*(0.3+rng()*0.4), sy=hz-h*0.06;
    glow(g,sx,sy,w*0.55,hex(P.sun),0.5);
    for(var c=0;c<9;c++){ cloud(g,rng()*w,h*(0.08+rng()*0.36),w*(0.35+rng()*0.3),h*0.04,mix(hex(P.sky[1]),hex(P.sky[3]),rng()),0.5,rng); }
    g.fillStyle=P.sun; g.beginPath(); g.arc(sx,sy,w*0.075,0,7); g.fill();
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.sea[0]],[1,P.sea[1]]]); g.fillRect(0,hz,w,h-hz);
    for(var i=0;i<46;i++){ var y=hz+Math.pow(i/46,1.5)*(h-hz), ww=w*(0.03+(y-hz)/h*0.5)*(0.4+rng()); g.fillStyle=rgbS(hex(P.sun),0.55*(1-i/50)); g.fillRect(sx-ww/2+(rng()-.5)*w*0.04,y,ww,Math.max(1.5,h*0.006)); }
    var side=rng()<.5; g.save(); g.beginPath(); g.rect(side?0:w*0.55,0,w*0.45,h); g.clip(); ridge(g,w,hz+2,hz+2,h*0.07,rng,'#2a2643',false); g.restore();
    var bx=w*(side?0.72:0.2), by=hz+h*0.12; g.fillStyle='#1b1a2c'; g.beginPath(); g.moveTo(bx-w*0.06,by); g.lineTo(bx+w*0.06,by); g.lineTo(bx+w*0.045,by+h*0.02); g.lineTo(bx-w*0.045,by+h*0.02); g.fill();
    g.fillRect(bx-1,by-h*0.09,2.2,h*0.09); g.beginPath(); g.moveTo(bx+2,by-h*0.085); g.lineTo(bx+w*0.05,by-h*0.01); g.lineTo(bx+2,by-h*0.01); g.fill();
 }},
 { name:'Evening Meadow', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#3a3962','#7c5e86','#c58b96','#e9bba7'],ground:['#33355a','#212238'],fl:['#d98aa0','#e8b39a','#b36a85','#f1cfb9','#8f6aa0','#5b7fa8']},
      {sky:['#0369a1','#38bdf8','#bae6fd','#fef08a'],ground:['#15803d','#14532d'],fl:['#f43f5e','#facc15','#fb923c','#ffffff','#a855f7','#ec4899']},
      {sky:['#4c1d95','#9333ea','#f472b6','#fde68a'],ground:['#3b2d5a','#1e1635'],fl:['#f472b6','#fbbf24','#c084fc','#fef08a','#fb7185','#38bdf8']}],rng);
    var hz=h*0.58;
    g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.45,P.sky[1]],[0.8,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,hz+2);
    for(var c=0;c<8;c++) cloud(g,rng()*w,h*(0.08+rng()*0.4),w*(0.3+rng()*0.4),h*0.05,mix(hex(P.sky[2]),hex(P.sky[3]),rng()),0.45,rng);
    glow(g,w*(0.3+rng()*0.4),hz,w*0.5,hex(P.sky[3]),0.5);
    ridge(g,w,h,hz+h*0.02,h*0.06,rng,P.ground[0],false);
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.ground[0]],[1,P.ground[1]]]); ridge(g,w,h,hz+h*0.05,h*0.04,rng,g.fillStyle,false);
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.ground[0]],[1,P.ground[1]]]); g.fillRect(0,hz+h*0.06,w,h);
    for(var s=0;s<14;s++){
      var x0=rng()*w, top=h*(0.12+rng()*0.4), bend=(rng()-.5)*w*0.12;
      g.strokeStyle='#26253c'; g.lineWidth=Math.max(1.2,w*(0.004+rng()*0.004)); g.beginPath(); g.moveTo(x0,h); g.quadraticCurveTo(x0+bend*0.3,(h+top)/2,x0+bend,top); g.stroke();
      for(var lf=0;lf<4;lf++){ var ty=lerp(h,top,0.2+lf*0.18), tx=x0+bend*Math.pow((h-ty)/(h-top),2); g.fillStyle='#2b2b44'; g.beginPath(); g.ellipse(tx+(lf%2?6:-6)*w/400,ty,w*0.02,w*0.006,(lf%2?-0.6:0.6),0,7); g.fill(); }
      if(rng()<0.6){ var hc=hex(pick(P.fl,rng)); g.fillStyle=rgbS(hc); g.beginPath(); g.arc(x0+bend,top,w*(0.016+rng()*0.014),0,7); g.fill(); g.fillStyle=rgbS(mix(hc,[40,30,50],0.4)); g.beginPath(); g.arc(x0+bend,top,w*0.007,0,7); g.fill(); }
    }
    for(var i=0;i<110;i++){
      var y=hz+h*0.05+Math.pow(rng(),0.7)*(h-hz), sz=w*(0.006+(y-hz)/(h-hz)*0.03)*(0.6+rng()*0.7), x=rng()*w, col=hex(pick(P.fl,rng));
      g.fillStyle=rgbS(mix(col,[30,30,50],0.25)); g.beginPath(); g.arc(x,y+sz*0.3,sz*1.05,0,7); g.fill();
      g.fillStyle=rgbS(col); g.beginPath(); g.arc(x,y,sz,0,7); g.fill();
      g.fillStyle=rgbS(mix(col,[255,255,255],0.35),0.7); g.beginPath(); g.arc(x-sz*0.3,y-sz*0.3,sz*0.4,0,7); g.fill();
    }
 }},
 { name:'Moonlit Pines', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#1b2537','#36506a','#7f93a6','#cdbdb3'],moon:'#f4e8d2',t:['#5d7286','#3d5065','#253546','#141d29'],fog:'#c9c7c6'},
      {sky:['#064e3b','#059669','#6ee7b7','#ecfdf5'],moon:'#fef9c3',t:['#34d399','#10b981','#047857','#064e3b'],fog:'#d1fae5'},
      {sky:['#271f3d','#4f4170','#9a7ea2','#dcbcb6'],moon:'#fbe9d6',t:['#6f6390','#4b416a','#2e2845','#17142a'],fog:'#d6c4cc'}],rng);
    g.fillStyle=lg(g,0,0,0,h*0.75,[[0,P.sky[0]],[0.45,P.sky[1]],[0.8,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,h);
    var mx=w*(0.25+rng()*0.5), my=h*(0.18+rng()*0.1);
    glow(g,mx,my,w*0.4,hex(P.moon),0.5); g.fillStyle=P.moon; g.beginPath(); g.arc(mx,my,w*0.09,0,7); g.fill();
    g.fillStyle=rgbS(hex(P.sky[2]),0.25); g.beginPath(); g.arc(mx+w*0.025,my-w*0.015,w*0.03,0,7); g.fill();
    for(var l=0;l<4;l++){
      var base=h*(0.55+l*0.13), cnt=8+l*3, sc=0.55+l*0.3;
      for(var i=0;i<cnt;i++){
        var x=(i+rng()*0.8)/cnt*w*1.1-w*0.05, th=h*(0.16+rng()*0.1)*sc, tw=w*(0.07+rng()*0.03)*sc;
        g.fillStyle=P.t[l];
        for(var tier=0;tier<4;tier++){ var ty=base-th*(tier/4), tww=tw*(1-tier*0.2); g.beginPath(); g.moveTo(x-tww/2,ty); g.lineTo(x,ty-th*0.42); g.lineTo(x+tww/2,ty); g.fill(); }
        g.fillRect(x-tw*0.05,base-th*0.05,tw*0.1,th*0.2);
      }
      g.fillStyle=P.t[l]; g.fillRect(0,base,w,h-base);
      if(l<3){ g.fillStyle=lg(g,0,base-h*0.06,0,base+h*0.04,[[0,rgbS(hex(P.fog),0)],[0.6,rgbS(hex(P.fog),0.28)],[1,rgbS(hex(P.fog),0)]]); g.fillRect(0,base-h*0.06,w,h*0.1); }
    }
 }},
 { name:'Coral Reef', draw:function(g,w,h,rng){
    var P=pick([
      {sea:['#67e8f9','#06b6d4','#0e7490','#083344'],c:['#fb7185','#f43f5e','#f97316','#a855f7'],fish:'#fde047'},
      {sea:['#a7f3d0','#14b8a6','#0f766e','#042f2e'],c:['#f472b6','#fb923c','#fbbf24','#38bdf8'],fish:'#fff1f2'}],rng);
    g.fillStyle=lg(g,0,0,0,h,[[0,P.sea[0]],[0.35,P.sea[1]],[0.7,P.sea[2]],[1,P.sea[3]]]); g.fillRect(0,0,w,h);
    for(var r=0;r<5;r++){
      var rx=w*(0.1+rng()*0.8);
      g.fillStyle=lg(g,rx,0,rx,h*0.75,[[0,'rgba(255,255,255,0.28)'],[1,'rgba(255,255,255,0)']]);
      g.beginPath(); g.moveTo(rx-w*0.04,0); g.lineTo(rx+w*0.04,0); g.lineTo(rx+w*0.18,h*0.8); g.lineTo(rx-w*0.12,h*0.8); g.closePath(); g.fill();
    }
    for(var b=0;b<28;b++){ g.fillStyle='rgba(255,255,255,0.35)'; g.beginPath(); g.arc(rng()*w,rng()*h*0.85,w*(0.005+rng()*0.012),0,7); g.fill(); }
    for(var f=0;f<9;f++){
      var fx=w*(0.15+rng()*0.7), fy=h*(0.2+rng()*0.45), fs=w*(0.02+rng()*0.015), dir=rng()<0.5?1:-1;
      g.fillStyle=P.fish; g.beginPath(); g.ellipse(fx,fy,fs,fs*0.55,0,0,7); g.fill();
      g.beginPath(); g.moveTo(fx-dir*fs*0.9,fy); g.lineTo(fx-dir*fs*1.5,fy-fs*0.5); g.lineTo(fx-dir*fs*1.5,fy+fs*0.5); g.fill();
    }
    for(var cr=0;cr<10;cr++){
      var cx=cr/9*w, cy=h*(0.76+rng()*0.15);
      g.strokeStyle=P.c[cr%4]; g.lineWidth=Math.max(3,w*0.025); g.lineCap='round';
      g.beginPath(); g.moveTo(cx,h); g.quadraticCurveTo(cx+(rng()-0.5)*w*0.08,(h+cy)/2,cx+(rng()-0.5)*w*0.08,cy); g.stroke();
    }
 }},
 { name:'Bamboo Mist', draw:function(g,w,h,rng){
    var P=pick([
      {bg:['#f0fdf4','#bbf7d0','#6ee7b7'],sun:'#ef4444',st:['#14532d','#166534','#15803d']},
      {bg:['#fefce8','#fde68a','#a7f3d0'],sun:'#dc2626',st:['#1e3a2f','#2d5a45','#40795f']}],rng);
    g.fillStyle=lg(g,0,0,0,h,[[0,P.bg[0]],[0.6,P.bg[1]],[1,P.bg[2]]]); g.fillRect(0,0,w,h);
    var sx=w*(0.25+rng()*0.5), sy=h*(0.22+rng()*0.12);
    g.fillStyle=rgbS(hex(P.sun),0.75); g.beginPath(); g.arc(sx,sy,w*0.1,0,7); g.fill();
    ridge(g,w,h,h*0.86,h*0.12,rng,rgbS(hex(P.st[2]),0.35),false);
    for(var b=0;b<7;b++){
      var bx=w*(0.08+rng()*0.84), bw=w*(0.022+rng()*0.025), col=P.st[b%3];
      g.fillStyle=col; g.fillRect(bx,0,bw,h);
      g.fillStyle='rgba(255,255,255,0.45)'; for(var j=1;j<6;j++) g.fillRect(bx-1,j*h*0.18+(rng()-0.5)*h*0.04,bw+2,Math.max(1.5,h*0.006));
      for(var lf=0;lf<5;lf++){
        var lx=bx+bw/2, ly=h*(0.15+rng()*0.65), dir=rng()<0.5?-1:1;
        g.fillStyle=col; g.beginPath(); g.ellipse(lx+dir*w*0.06,ly,w*0.055,w*0.012,dir*0.45,0,7); g.fill();
      }
    }
 }},
 { name:'Sunflower Hills', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#0284c7','#38bdf8','#e0f2fe'],hill:['#65a30d','#4d7c0f','#365314'],pet:'#facc15',ctr:'#451a03'},
      {sky:['#c2410c','#fb923c','#fef08a'],hill:['#a16207','#713f12','#422006'],pet:'#fde047',ctr:'#2b1008'},
      {sky:['#4c1d95','#8b5cf6','#fbcfe8'],hill:['#15803d','#166534','#052e16'],pet:'#fbbf24',ctr:'#3b0764'}],rng);
    g.fillStyle=lg(g,0,0,0,h*0.6,[[0,P.sky[0]],[0.6,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,h);
    for(var c=0;c<4;c++) cloud(g,rng()*w,h*(0.1+rng()*0.25),w*0.4,h*0.05,[255,255,255],0.6,rng);
    for(var i=0;i<3;i++) ridge(g,w,h,h*(0.54+i*0.14),h*0.07,rng,P.hill[i],false);
    for(var f=0;f<42;f++){
      var fy=h*(0.56+rng()*0.4), fx=rng()*w, r=w*(0.018+(fy-h*0.5)/(h*0.5)*0.028);
      g.fillStyle=P.pet; g.beginPath(); g.arc(fx,fy,r,0,7); g.fill();
      g.fillStyle=P.ctr; g.beginPath(); g.arc(fx,fy,r*0.48,0,7); g.fill();
    }
 }},
 { name:'Quiet Reeds', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#3a3465','#8a6b9a','#e2a7a3','#f6d7bd'],hill:'#4a3f68',water:['#cf9fa6','#3d3a64'],reed:'#1d2035'},
      {sky:['#0c4a6e','#0284c7','#7dd3fc','#fef3c7'],hill:'#075985',water:['#bae6fd','#0369a1'],reed:'#082f49'},
      {sky:['#7f1d1d','#dc2626','#fb923c','#fef08a'],hill:'#450a0a',water:['#fdba74','#7c2d12'],reed:'#2a0808'}],rng);
    var hz=h*0.5;
    g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.45,P.sky[1]],[0.82,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,hz+1);
    for(var c=0;c<7;c++) cloud(g,rng()*w,h*(0.08+rng()*0.3),w*0.4,h*0.05,mix(hex(P.sky[2]),hex(P.sky[3]),rng()),0.4,rng);
    var sx=w*(0.2+rng()*0.6); glow(g,sx,hz-h*0.04,w*0.4,hex(P.sky[3]),0.6);
    g.save(); g.beginPath(); g.rect(0,0,w,hz); g.clip(); ridge(g,w,hz,hz,h*0.08,rng,P.hill,false); g.restore();
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.water[0]],[1,P.water[1]]]); g.fillRect(0,hz,w,h-hz);
    g.save(); g.translate(0,hz*2); g.scale(1,-1); g.globalAlpha=0.35; g.beginPath(); g.rect(0,0,w,hz); g.clip(); ridge(g,w,hz,hz,h*0.08,mulberry32(7),P.hill,false); g.restore(); g.globalAlpha=1;
    for(var i=0;i<60;i++){ var y=hz+rng()*(h-hz); g.fillStyle=rgbS(hex(P.sky[3]),0.25*rng()); g.fillRect(rng()*w,y,w*(0.05+rng()*0.2),Math.max(1,h*0.004)); }
    for(var r=0;r<36;r++){
      var x0=(rng()<0.5?rng()*0.35:0.65+rng()*0.35)*w, top=h*(0.42+rng()*0.35), bend=(rng()-.5)*w*0.08;
      g.strokeStyle=P.reed; g.lineWidth=Math.max(1,w*(0.003+rng()*0.004)); g.beginPath(); g.moveTo(x0,h); g.quadraticCurveTo(x0,(h+top)/2,x0+bend,top); g.stroke();
      if(rng()<0.45){ g.fillStyle=rgbS(mix(hex(P.reed),[90,60,60],0.35)); g.beginPath(); g.ellipse(x0+bend,top+h*0.025,w*0.009,h*0.026,0,0,7); g.fill(); }
    }
 }},
 { name:'Rose Dunes', draw:function(g,w,h,rng){
    var P=pick([
      {sky:['#46396a','#9d6889','#e69f8b','#f8d4a8'],sun:'#fff0cc',d:['#e0a68e','#c07c80','#8d5672','#53395a']},
      {sky:['#0284c7','#38bdf8','#fef08a','#ffedd5'],sun:'#ffffff',d:['#fbbf24','#f59e0b','#d97706','#92400e']},
      {sky:['#1e1b4b','#4338ca','#818cf8','#e0e7ff'],sun:'#f8fafc',d:['#818cf8','#6366f1','#4338ca','#1e1b4b']}],rng);
    g.fillStyle=lg(g,0,0,0,h*0.6,[[0,P.sky[0]],[0.45,P.sky[1]],[0.82,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,h);
    var sx=w*(0.25+rng()*0.5), sy=h*(0.38+rng()*0.06);
    glow(g,sx,sy,w*0.55,hex(P.sun),0.55); g.fillStyle=P.sun; g.beginPath(); g.arc(sx,sy,w*0.11,0,7); g.fill();
    for(var c=0;c<5;c++){ g.fillStyle=rgbS(hex(P.sky[1]),0.45); g.fillRect(0,h*(0.12+rng()*0.25),w,Math.max(2,h*0.008*(1+rng()*2))); }
    for(var i=0;i<4;i++){
      var base=h*(0.48+i*0.13), pk=w*(0.15+rng()*0.7), amp=h*(0.08+rng()*0.05);
      g.fillStyle=P.d[i]; g.beginPath(); g.moveTo(0,h); g.lineTo(0,base);
      g.bezierCurveTo(pk*0.5,base,pk*0.75,base-amp,pk,base-amp); g.bezierCurveTo(pk+(w-pk)*0.3,base-amp,(w+pk)/2,base+amp*0.3,w,base-amp*0.2); g.lineTo(w,h); g.fill();
      g.fillStyle=rgbS(mix(hex(P.d[i]),[40,25,55],0.4),0.55); g.beginPath(); g.moveTo(pk,base-amp); g.bezierCurveTo(pk+(w-pk)*0.3,base-amp,(w+pk)/2,base+amp*0.3,w,base-amp*0.2); g.lineTo(w,base+h*0.08); g.quadraticCurveTo(pk+w*0.1,base+h*0.02,pk,base-amp); g.fill();
    }
 }},
 { name:'Cosmic Rings', draw:function(g,w,h,rng){ drawCosmic(g,w,h,rng,pick([MOODS[6],MOODS[1],MOODS[0],MOODS[5]],rng)); }},
 { name:'Koi Lotus Pond', draw:function(g,w,h,rng){ drawKoiPond(g,w,h,rng,pick([MOODS[9],MOODS[2],MOODS[4],MOODS[5]],rng)); }},
 { name:'Crystal Cavern', draw:function(g,w,h,rng){ drawCrystalCave(g,w,h,rng,pick([MOODS[6],MOODS[1],MOODS[5],MOODS[9]],rng)); }},
 { name:'Sacred Mandala', draw:function(g,w,h,rng){ drawMandala(g,w,h,rng,pick([MOODS[3],MOODS[6],MOODS[0],MOODS[2]],rng)); }},
 { name:'Torii Mirror', draw:function(g,w,h,rng){
    var P=pick([{sky:['#1e1b4b','#7c2d12','#fb7185','#fde68a'],water:['#fda4af','#31102f'],gate:'#dc2626',mtn:'#4c1d3d'},
      {sky:['#0f172a','#0369a1','#7dd3fc','#f0f9ff'],water:['#bae6fd','#0c4a6e'],gate:'#e11d48',mtn:'#1e3a5f'}],rng);
    var hz=h*0.58; g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.45,P.sky[1]],[0.82,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,hz+2);
    glow(g,w*0.5,hz-h*0.1,w*0.42,hex(P.sky[3]),0.55); ridge(g,w,hz+2,hz+2,h*0.1,rng,P.mtn,false);
    g.fillStyle=lg(g,0,hz,0,h,[[0,P.water[0]],[1,P.water[1]]]); g.fillRect(0,hz,w,h-hz);
    var cx=w*0.5, gy=hz+h*0.08, gw=w*0.36, gh=h*0.28;
    function gate(yBase,sy){
      g.save(); g.translate(cx,yBase); g.scale(1,sy);
      g.fillStyle=P.gate; g.fillRect(-gw*0.32,-gh,gw*0.09,gh); g.fillRect(gw*0.23,-gh,gw*0.09,gh);
      g.fillStyle='#1e1b2e'; g.fillRect(-gw*0.34,-gh*0.14,gw*0.13,gh*0.14); g.fillRect(gw*0.21,-gh*0.14,gw*0.13,gh*0.14);
      g.fillStyle=P.gate; g.fillRect(-gw*0.48,-gh*0.76,gw*0.96,gh*0.09);
      g.beginPath(); g.moveTo(-gw*0.58,-gh); g.quadraticCurveTo(0,-gh*0.91,gw*0.58,-gh); g.lineTo(gw*0.52,-gh*1.14); g.quadraticCurveTo(0,-gh*1.03,-gw*0.52,-gh*1.14); g.fill();
      g.restore();
    }
    g.globalAlpha=0.28; gate(gy,-0.75); g.globalAlpha=1; gate(gy,1);
    for(var r=0;r<16;r++){ g.fillStyle=rgbS(hex(P.sky[3]),0.25); g.fillRect(w*(0.2+rng()*0.6),hz+h*0.04+rng()*(h-hz)*0.8,w*(0.06+rng()*0.18),Math.max(1,h*0.004)); }
 }},
 { name:'Tulip Windmill', draw:function(g,w,h,rng){
    var P={sky:['#0284c7','#7dd3fc','#fef9c3'],rows:['#e11d48','#f59e0b','#9333ea','#f43f5e','#facc15'],gr:'#15803d',mill:'#1e293b'};
    var hz=h*0.46; g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.65,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,hz+2);
    for(var c=0;c<4;c++) cloud(g,rng()*w,h*(0.1+rng()*0.22),w*0.38,h*0.05,[255,255,255],0.55,rng);
    g.fillStyle=P.gr; g.fillRect(0,hz,w,h-hz);
    var vx=w*(0.28+rng()*0.44);
    for(var s=-4;s<=4;s++){
      var col=P.rows[(s+8)%P.rows.length];
      g.fillStyle=col; g.beginPath(); g.moveTo(vx+s*w*0.02,hz); g.lineTo(vx+s*w*0.18,h); g.lineTo(vx+(s+0.55)*w*0.18,h); g.lineTo(vx+(s+0.55)*w*0.02,hz); g.closePath(); g.fill();
      for(var row=0;row<10;row++){ var t=Math.pow((row+0.5)/10,1.4), ty=lerp(hz,h,t), tx=lerp(vx+(s+0.28)*w*0.02,vx+(s+0.28)*w*0.18,t); g.fillStyle='rgba(255,255,255,0.42)'; g.beginPath(); g.arc(tx,ty,w*(0.004+t*0.014),0,7); g.fill(); }
    }
    var mx=w*(vx<w*0.5?0.74:0.26), my=hz+h*0.04, mh=h*0.24;
    g.fillStyle=P.mill; g.beginPath(); g.moveTo(mx-w*0.06,my); g.lineTo(mx-w*0.03,my-mh); g.lineTo(mx+w*0.03,my-mh); g.lineTo(mx+w*0.06,my); g.fill();
    g.fillStyle='#fde047'; g.fillRect(mx-w*0.012,my-mh*0.42,w*0.024,h*0.035);
    g.save(); g.translate(mx,my-mh*0.84); g.rotate(rng()); g.strokeStyle=P.mill; g.lineWidth=Math.max(2.5,w*0.014);
    for(var b=0;b<4;b++){ g.rotate(Math.PI/2); g.beginPath(); g.moveTo(0,0); g.lineTo(0,h*0.14); g.stroke(); g.fillStyle='rgba(255,255,255,0.65)'; g.fillRect(2,h*0.03,w*0.03,h*0.1); }
    g.restore();
 }},
 { name:'Sky Archipelago', fine:true, draw:function(g,w,h,rng){ drawSkyIslands(g,w,h,rng,pick([MOODS[2],MOODS[7],MOODS[4],MOODS[3]],rng)); }},
 { name:'Abyssal Jellyfish', fine:true, draw:function(g,w,h,rng){ drawJellyAbyss(g,w,h,rng,pick([MOODS[1],MOODS[6],MOODS[10],MOODS[5]],rng)); }},
 { name:'Rainy Lantern Street', fine:true, draw:function(g,w,h,rng){ drawRainyStreet(g,w,h,rng,pick([MOODS[10],MOODS[0],MOODS[3],MOODS[8]],rng)); }},
 { name:'Origami Sunset', fine:true, draw:function(g,w,h,rng){ drawOrigamiWaves(g,w,h,rng,pick([MOODS[0],MOODS[2],MOODS[8],MOODS[6]],rng)); }},
 { name:'Glowing Fungi', fine:true, draw:function(g,w,h,rng){ drawGlowingFungi(g,w,h,rng,pick([MOODS[5],MOODS[6],MOODS[9],MOODS[1]],rng)); }},
 { name:'Carnival Ferris', fine:true, draw:function(g,w,h,rng){ drawFerrisNight(g,w,h,rng,pick([MOODS[1],MOODS[6],MOODS[0],MOODS[4]],rng)); }},
 { name:'Cathedral Rose', fine:true, draw:function(g,w,h,rng){ drawCathedralArch(g,w,h,rng,pick([MOODS[6],MOODS[3],MOODS[0],MOODS[1]],rng)); }},
 { name:'Prism Butterfly', fine:true, draw:function(g,w,h,rng){ drawButterfly(g,w,h,rng,pick([MOODS[4],MOODS[2],MOODS[6],MOODS[3]],rng)); }},
 { name:'Crystal Terrarium', fine:true, draw:function(g,w,h,rng){ drawTerrarium(g,w,h,rng,pick([MOODS[5],MOODS[9],MOODS[6],MOODS[1]],rng)); }},
 { name:'Moonlit Whale', fine:true, draw:function(g,w,h,rng){ drawWhaleMoon(g,w,h,rng,pick([MOODS[1],MOODS[2],MOODS[10],MOODS[6]],rng)); }},
 { name:'Winter Window', fine:true, draw:function(g,w,h,rng){ drawCozyWindow(g,w,h,rng,pick([MOODS[1],MOODS[8],MOODS[7],MOODS[6]],rng)); }},
 { name:'Bauhaus Horizon', fine:true, draw:function(g,w,h,rng){ drawBauhausSun(g,w,h,rng,pick([MOODS[0],MOODS[3],MOODS[2],MOODS[6]],rng)); }},
 { name:'Synthwave Grid', fine:true, draw:drawSynthGrid },
 { name:'Volcanic Caldera', fine:true, draw:drawVolcano },
 { name:'Midnight Viaduct', fine:true, draw:drawTrainViaduct },
 { name:'Provence Lavender', fine:true, draw:drawLavenderValley },
 { name:'Glacier Depths', fine:true, draw:drawIcebergSplit },
 { name:'Sands of Giza', fine:true, draw:drawPyramids },
 { name:'Clockwork Orrery', fine:true, draw:drawOrrery },
 { name:'Peacock Plume', fine:true, draw:drawPeacockFeather },
 { name:'Savanna Sunset', fine:true, draw:drawSavanna },
 { name:'Emerald Cascade', fine:true, draw:drawWaterfall },
 { name:'Santorini Terraces', fine:true, draw:drawSantorini },
 { name:'Ruby Hummingbird', fine:true, draw:drawHummingbird },
 { name:'Deco Metropolis', fine:true, draw:drawArtDecoSkyline },
 { name:'Orbital Liftoff', fine:true, draw:drawRocketLaunch },
 { name:'Venice Canal', fine:true, draw:drawVeniceCanal },
 { name:'Rainbow Prism', fine:true, draw:drawPrismSpectrum },
 { name:'Bioluminescent Bay', fine:true, draw:drawBiolumBay },
 { name:'Canyon River Bend', fine:true, draw:drawHorseshoeBend },
 { name:'Cenote Manta Rays', fine:true, draw:drawCenoteManta },
 { name:'Emerald Chameleon', fine:true, draw:drawChameleon },
 { name:'Steaming Ramen', fine:true, draw:drawRamenBowl },
 { name:'Alpine Cable Car', fine:true, draw:drawCableCar },
 { name:'Piano Aurora', fine:true, draw:drawPianoWaves },
 { name:'Emerald Terraces', fine:true, draw:drawTeaTerraces },
 { name:'Arctic Fox Snowfall', fine:true, draw:drawArcticFox },
 { name:'Retro Neon Diner', fine:true, draw:drawNeonDiner },
 { name:'Mosaic Night Owl', fine:true, draw:drawGeometricOwl },
 { name:'Amalfi Lemons', fine:true, draw:drawCitrusGrove },
 { name:'Cloud-Sea Pagoda', fine:true, draw:drawCloudPagoda },
 { name:'Nautilus Fibonacci', fine:true, draw:drawNautilusSpiral },
 { name:'Antelope Canyon', fine:true, draw:drawSlotCanyon },
 { name:'Botanical Conservatory', fine:true, draw:drawGreenhouse },
 { name:'Starry Observatory', fine:true, draw:drawObservatory },
 { name:'Vinyl Turntable', fine:true, draw:drawVinylTurntable },
 { name:'Flamingo Shallows', fine:true, draw:drawFlamingoFlock },
 { name:'Basalt Sea Cliffs', fine:true, draw:drawBasaltColumns },
 { name:'Alpenglow Camp', fine:true, draw:drawSummitCamp },
 { name:'Autumn River S-Bend', fine:true, draw:drawRiverBend },
 { name:'Starlight Hourglass', fine:true, draw:drawCosmicHourglass },
 { name:'Mosaic Courtyard', fine:true, draw:drawCourtyardFountain },
 { name:'Windy Cliff Kites', fine:true, draw:drawKiteCliffs }
];
var HERO_ORDER=[
  // Top 15 flagship nostalgic & universally loved opening showcase (Levels 1-15)
  0,36,2,34,22,24,42,74,1,27,32,5,31,59,16,
  // Balanced varied journey across Levels 16-75
  17,44,50,67,49,57,29,60,38,63,
  47,68,13,66,72,18,41,51,61,35,
  64,48,70,58,39,65,11,56,45,62,
  25,69,40,71,3,73,46,26,37,4,
  43,19,30,8,54,23,21,6,12,33,
  10,20,7,28,14,15,9,52,53,55
];
function painterly(g,w,h,rng,strength){
  var img=g.getImageData(0,0,w,h).data, n=Math.floor(w*h/26*strength), sc=w/400;
  g.lineCap='round';
  for(var i=0;i<n;i++){
    var x=rng()*w, y=rng()*h, idx=(((y|0)*w+(x|0))*4), j=(rng()-.5)*18;
    var r=img[idx], gg=img[idx+1], b=img[idx+2], lum=(r+gg+b)/3;
    g.strokeStyle='rgba('+clamp(r+j,0,255)+','+clamp(gg+j,0,255)+','+clamp(b+j,0,255)+','+(lum>195?0.36:0.46)+')';
    g.lineWidth=(1.2+rng()*3.0)*sc;
    var a=(rng()-.5)*0.58+(rng()<0.17?1.25:0), len=(3.8+rng()*8.6)*sc;
    g.beginPath(); g.moveTo(x-Math.cos(a)*len/2,y-Math.sin(a)*len/2); g.lineTo(x+Math.cos(a)*len/2,y+Math.sin(a)*len/2); g.stroke();
  }
  var vg=g.createRadialGradient(w/2,h/2,Math.min(w,h)*0.35,w/2,h/2,Math.max(w,h)*0.76);
  vg.addColorStop(0,'rgba(20,15,35,0)'); vg.addColorStop(1,'rgba(20,15,35,0.25)'); g.fillStyle=vg; g.fillRect(0,0,w,h);
}
var MOODS=[
  { name:'Crimson',  sky:['#4c0519','#9f1239','#f43f5e','#fda4af'], cel:'#fff1f2', mtn:['#9f1239','#6b1030','#3b071c'], water:['#fb7185','#4c0519'], acc:'#fde047', acc2:'#fb923c', sil:'#240412', night:false },
  { name:'Cobalt',   sky:['#0f172a','#1e3a8a','#3b82f6','#bfdbfe'], cel:'#f8fafc', mtn:['#3b82f6','#1d4ed8','#172554'], water:['#60a5fa','#0f172a'], acc:'#38bdf8', acc2:'#fde68a', sil:'#091128', night:true  },
  { name:'Tropical', sky:['#0369a1','#06b6d4','#67e8f9','#fef9c3'], cel:'#fef08a', mtn:['#0e7490','#155e75','#083344'], water:['#22d3ee','#0e7490'], acc:'#fb7185', acc2:'#facc15', sil:'#0c2a30', night:false },
  { name:'Amber',    sky:['#451a03','#b45309','#f59e0b','#fde68a'], cel:'#fffbeb', mtn:['#b45309','#78350f','#451a03'], water:['#fbbf24','#78350f'], acc:'#fef08a', acc2:'#ef4444', sil:'#291002', night:false },
  { name:'Sakura',   sky:['#500724','#be185d','#f472b6','#fce7f3'], cel:'#fff5f7', mtn:['#9d174d','#701a45','#3f0a27'], water:['#f9a8d4','#6d1b49'], acc:'#fbcfe8', acc2:'#fde047', sil:'#280819', night:false },
  { name:'Emerald',  sky:['#022c22','#065f46','#10b981','#a7f3d0'], cel:'#ecfdf5', mtn:['#059669','#047857','#064e3b'], water:['#34d399','#064e3b'], acc:'#6ee7b7', acc2:'#fde047', sil:'#04241b', night:true  },
  { name:'Violet',   sky:['#1e1b4b','#5b21b6','#a855f7','#f3e8ff'], cel:'#fefce8', mtn:['#7e22ce','#4c1d95','#2e1065'], water:['#c084fc','#2e1065'], acc:'#f472b6', acc2:'#38bdf8', sil:'#160836', night:true  },
  { name:'Arctic',   sky:['#0c4a6e','#38bdf8','#bae6fd','#f8fafc'], cel:'#ffffff', mtn:['#94a3b8','#475569','#1e293b'], water:['#e0f2fe','#0369a1'], acc:'#f8fafc', acc2:'#7dd3fc', sil:'#0f2136', night:false },
  { name:'Copper',   sky:['#27272a','#7c2d12','#ea580c','#fed7aa'], cel:'#ffedd5', mtn:['#9a3412','#5c1f0c','#291007'], water:['#fb923c','#431407'], acc:'#fde047', acc2:'#f97316', sil:'#1a0904', night:false },
  { name:'Jade',     sky:['#134e4a','#0d9488','#5eead4','#f0fdfa'], cel:'#fef3c7', mtn:['#115e59','#134e4a','#092b28'], water:['#99f6e4','#115e59'], acc:'#fb7185', acc2:'#fde68a', sil:'#07201e', night:false },
  { name:'Indigo',   sky:['#090d24','#312e81','#4338ca','#a5b4fc'], cel:'#fef9c3', mtn:['#3730a3','#1e1b4b','#0f102b'], water:['#6366f1','#0f102b'], acc:'#22d3ee', acc2:'#f472b6', sil:'#090a1d', night:true  },
  { name:'Meadow',   sky:['#0284c7','#60a5fa','#bae6fd','#fef9c3'], cel:'#fef08a', mtn:['#65a30d','#3f6212','#1a2e05'], water:['#84cc16','#1a2e05'], acc:'#facc15', acc2:'#f43f5e', sil:'#152606', night:false },
  { name:'Obsidian', sky:['#09090b','#27272a','#52525b','#d4d4d8'], cel:'#fde047', mtn:['#3f3f46','#27272a','#18181b'], water:['#71717a','#09090b'], acc:'#f59e0b', acc2:'#38bdf8', sil:'#09090b', night:true  },
  { name:'Sunset',   sky:['#450a0a','#b91c1c','#fb923c','#fef08a'], cel:'#fffbeb', mtn:['#9a3412','#5c1f0c','#291007'], water:['#fdba74','#450a0a'], acc:'#fde047', acc2:'#f43f5e', sil:'#230606', night:false },
  { name:'Coral',    sky:['#0c4a6e','#0284c7','#fb7185','#fed7aa'], cel:'#fff1f2', mtn:['#be123c','#881337','#4c0519'], water:['#fda4af','#0c4a6e'], acc:'#fde047', acc2:'#22d3ee', sil:'#290918', night:false },
  { name:'TealDusk', sky:['#042f2e','#0f766e','#2dd4bf','#fde68a'], cel:'#fef3c7', mtn:['#115e59','#134e4a','#042f2e'], water:['#5eead4','#042f2e'], acc:'#fb923c', acc2:'#fde047', sil:'#031e1d', night:false },
  { name:'Plum',     sky:['#2e1065','#6b21a8','#c026d3','#fbcfe8'], cel:'#fdf4ff', mtn:['#701a75','#4a044e','#2e1065'], water:['#e879f9','#2e1065'], acc:'#fde047', acc2:'#67e8f9', sil:'#1a0630', night:true  },
  { name:'Starlight',sky:['#020617','#1e293b','#475569','#e2e8f0'], cel:'#f8fafc', mtn:['#334155','#1e293b','#0f172a'], water:['#94a3b8','#020617'], acc:'#38bdf8', acc2:'#fde68a', sil:'#020617', night:true  }
];
var TER_NAMES=['Peaks','Hills','Canyon','Skyline','Fjord','Pagoda','Pyramid','Castle','Waterfall','Caldera','RockArch','Dome'];
var LND_NAMES=['Lantern','Balloon','Harbor','Beacon','Flock','Birch','Palm','Firefly','Campfire','Torii','Windmill','Gondola'];
var GRD_NAMES=['Lake','Sea','Valley','Dunes','Meadow'];
var ALT_CONCEPTS=[
  'Cosmos','Lotus Pond','Crystal Cave','Mandala','Sky Islands','Jellyfish','Lantern Street','Origami Waves',
  'Fungi Grove','Ferris Wheel','Cathedral Rose','Butterfly','Terrarium','Whale Moon','Winter Window','Bauhaus Sun',
  'Spiral Galaxy','Glass Mosaic','Cresting Wave','Agate Geode','Paper Valley','Meteor Storm','Oasis Palms','Prism Bloom'
];

function drawGalaxySpiral(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,w,h,[[0,M.sil],[0.5,M.sky[0]],[1,M.sky[1]]]); g.fillRect(0,0,w,h);
  var cx=w*0.5, cy=h*0.5, R=Math.min(w,h)*0.45;
  glow(g,cx,cy,R*0.95,parseCol(M.cel),0.6);
  for(var arm=0;arm<3;arm++){
    for(var i=0;i<55;i++){
      var u=i/55, a=arm*TAU/3+u*4.2+rng()*0.35, r=u*R, sx=cx+Math.cos(a)*r, sy=cy+Math.sin(a)*r*0.72;
      glow(g,sx,sy,R*(0.06+(1-u)*0.08),parseCol(i%2?M.acc:M.acc2),0.26*(1-u*0.4));
      g.fillStyle='#fff'; g.beginPath(); g.arc(sx,sy,Math.max(0.8,R*(0.008+rng()*0.014)*(1-u*0.4)),0,TAU); g.fill();
    }
  }
  g.fillStyle=M.cel; g.beginPath(); g.arc(cx,cy,R*0.1,0,TAU); g.fill();
}
function drawGlassMosaic(g,w,h,rng,M){
  var cols=[M.sky[0],M.sky[1],M.water[0],M.acc,M.acc2,M.mtn[0],M.cel], nx=6, ny=7, pts=[];
  for(var y=0;y<=ny;y++){ pts[y]=[]; for(var x=0;x<=nx;x++){ var jx=(x>0&&x<nx)?(rng()-0.5)*w/nx*0.55:0, jy=(y>0&&y<ny)?(rng()-0.5)*h/ny*0.55:0; pts[y][x]=[x*w/nx+jx,y*h/ny+jy]; } }
  for(var y=0;y<ny;y++) for(var x=0;x<nx;x++){
    var p0=pts[y][x], p1=pts[y][x+1], p2=pts[y+1][x+1], p3=pts[y+1][x];
    [[p0,p1,p2],[p0,p2,p3]].forEach(function(tr){
      g.fillStyle=pick(cols,rng); g.strokeStyle='rgba(10,12,24,0.65)'; g.lineWidth=Math.max(1.5,w*0.006);
      g.beginPath(); g.moveTo(tr[0][0],tr[0][1]); g.lineTo(tr[1][0],tr[1][1]); g.lineTo(tr[2][0],tr[2][1]); g.closePath(); g.fill(); g.stroke();
    });
  }
}
function drawCrestingWave(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,0,h,[[0,M.sky[0]],[0.6,M.sky[2]],[1,M.sky[3]]]); g.fillRect(0,0,w,h);
  var sx=w*(0.24+rng()*0.48), sy=h*0.24; glow(g,sx,sy,w*0.36,parseCol(M.cel),0.55); g.fillStyle=M.cel; g.beginPath(); g.arc(sx,sy,w*0.095,0,TAU); g.fill();
  g.fillStyle=M.water[1]; g.beginPath(); g.moveTo(0,h*0.64); g.quadraticCurveTo(w*0.42,h*0.18,w*0.76,h*0.38); g.quadraticCurveTo(w*0.54,h*0.46,w*0.64,h*0.7); g.lineTo(w,h*0.62); g.lineTo(w,h); g.lineTo(0,h); g.closePath(); g.fill();
  g.strokeStyle='#f8fafc'; g.lineWidth=Math.max(5,w*0.028); g.lineCap='round';
  g.beginPath(); g.moveTo(w*0.04,h*0.62); g.quadraticCurveTo(w*0.42,h*0.18,w*0.76,h*0.38); g.stroke();
  for(var d=0;d<24;d++){ g.fillStyle='#ffffff'; g.beginPath(); g.arc(w*(0.55+rng()*0.35),h*(0.28+rng()*0.32),w*(0.008+rng()*0.015),0,TAU); g.fill(); }
}
function drawAgateGeode(g,w,h,rng,M){
  g.fillStyle=M.sil; g.fillRect(0,0,w,h);
  var cx=w*0.5, cy=h*0.5, bands=[M.mtn[2],M.mtn[0],M.sky[1],M.water[0],M.acc,M.cel];
  for(var b=0;b<bands.length;b++){
    var rx=w*(0.46-b*0.062), ry=h*(0.44-b*0.058);
    g.fillStyle=bands[b]; g.beginPath();
    for(var i=0;i<=24;i++){ var a=i/24*TAU, rad=1+Math.sin(a*5+b)*0.06, x=cx+Math.cos(a)*rx*rad, y=cy+Math.sin(a)*ry*rad; if(i) g.lineTo(x,y); else g.moveTo(x,y); }
    g.closePath(); g.fill();
  }
  for(var sp=0;sp<14;sp++) star4(g,cx+(rng()-0.5)*w*0.18,cy+(rng()-0.5)*h*0.18,w*(0.015+rng()*0.02),'#ffffff');
}
function drawPaperValley(g,w,h,rng,M){
  g.fillStyle=M.sky[3]; g.fillRect(0,0,w,h);
  glow(g,w*0.5,h*0.2,w*0.5,parseCol(M.cel),0.65); g.fillStyle=M.cel; g.beginPath(); g.arc(w*0.5,h*0.22,w*0.11,0,TAU); g.fill();
  var cols=[M.sky[2],M.sky[1],M.water[0],M.mtn[0],M.mtn[1],M.mtn[2],M.sil];
  for(var l=0;l<cols.length;l++){
    g.save(); g.shadowColor='rgba(10,10,30,0.38)'; g.shadowBlur=Math.max(4,h*0.03); g.shadowOffsetY=-h*0.01;
    ridge(g,w,h,h*(0.36+l*0.09),h*0.09,rng,cols[l],l%2===0);
    g.restore();
  }
}
function drawMeteorStorm(g,w,h,rng,M){
  var hz=h*0.68; g.fillStyle=lg(g,0,0,0,hz,[[0,M.sil],[0.6,M.sky[0]],[1,M.sky[1]]]); g.fillRect(0,0,w,hz+2);
  for(var s=0;s<40;s++){ g.fillStyle='rgba(255,255,255,0.75)'; g.beginPath(); g.arc(rng()*w,rng()*hz*0.8,Math.max(0.7,w*0.003),0,TAU); g.fill(); }
  for(var m=0;m<10;m++){
    var mx=w*(0.1+rng()*0.8), my=h*(0.06+rng()*0.38), len=w*(0.14+rng()*0.2);
    g.strokeStyle=lg(g,mx,my,mx+len,my+len*0.5,[[0,'rgba(255,255,255,0)'],[1,'#ffffff']]); g.lineWidth=Math.max(1.8,w*0.007);
    g.beginPath(); g.moveTo(mx,my); g.lineTo(mx+len,my+len*0.5); g.stroke();
  }
  ridge(g,w,h,hz,h*0.18,rng,M.mtn[2],true);
  g.fillStyle=lg(g,0,hz,0,h,[[0,M.water[0]],[1,M.sil]]); g.fillRect(0,hz,w,h-hz);
}
function drawOasisPalms(g,w,h,rng,M){
  var hz=h*0.5; g.fillStyle=lg(g,0,0,0,hz,[[0,M.sky[0]],[0.6,M.sky[2]],[1,M.sky[3]]]); g.fillRect(0,0,w,hz+2);
  var sx=w*(0.3+rng()*0.4), sy=h*0.24; glow(g,sx,sy,w*0.42,parseCol(M.cel),0.55); g.fillStyle=M.cel; g.beginPath(); g.arc(sx,sy,w*0.09,0,TAU); g.fill();
  g.fillStyle=M.mtn[0]; g.fillRect(0,hz,w,h-hz);
  ridge(g,w,h,hz+h*0.14,h*0.1,rng,M.mtn[1],false);
  g.fillStyle=M.water[0]; g.beginPath(); g.ellipse(w*0.5,h*0.82,w*0.32,h*0.1,0,0,TAU); g.fill();
  [0.24,0.76].forEach(function(px,idx){
    var tx=w*px, topX=w*(idx?0.68:0.32), topY=h*0.36;
    g.strokeStyle=M.sil; g.lineWidth=Math.max(3,w*0.025); g.beginPath(); g.moveTo(tx,h*0.8); g.quadraticCurveTo(tx,h*0.56,topX,topY); g.stroke();
    for(var f=0;f<5;f++){ var a=-2.3+f*0.95; g.lineWidth=Math.max(2,w*0.012); g.beginPath(); g.moveTo(topX,topY); g.lineTo(topX+Math.cos(a)*w*0.15,topY+Math.sin(a)*h*0.12+h*0.03); g.stroke(); }
  });
}
function drawPrismBloom(g,w,h,rng,M){
  g.fillStyle=lg(g,0,0,w,h,[[0,M.sil],[0.5,M.sky[0]],[1,M.water[1]]]); g.fillRect(0,0,w,h);
  var cx=w*0.5, cy=h*0.5, R=Math.min(w,h)*0.45, n=8, cols=[M.sky[2],M.water[0],M.acc,M.acc2,M.cel];
  glow(g,cx,cy,R*1.2,parseCol(M.acc),0.45);
  for(var r=3;r>=0;r--){
    var rad=R*(0.3+r*0.22); g.fillStyle=cols[r%cols.length]; g.globalAlpha=0.8;
    for(var i=0;i<n;i++){ var a=i/n*TAU+r*0.2; g.beginPath(); g.moveTo(cx,cy); g.lineTo(cx+Math.cos(a-0.18)*rad,cy+Math.sin(a-0.18)*rad); g.lineTo(cx+Math.cos(a)*rad*1.25,cy+Math.sin(a)*rad*1.25); g.lineTo(cx+Math.cos(a+0.18)*rad,cy+Math.sin(a+0.18)*rad); g.closePath(); g.fill(); }
  }
  g.globalAlpha=1; g.fillStyle=M.cel; g.beginPath(); g.arc(cx,cy,R*0.11,0,TAU); g.fill();
}

function shiftHex(hStr,dh,ds,dl){
  var hsl=rgb2hsl(hex(hStr)), h=(hsl[0]+dh)%1; if(h<0)h+=1;
  return rgbS(hsl2rgb(h,clamp(hsl[1]+(ds||0),0.08,0.96),clamp(hsl[2]+(dl||0),0.06,0.95)));
}
function shuffleDeck(size, seed){
  var a=[]; for(var i=0;i<size;i++) a.push(i);
  return shuffle(a, mulberry32(seed));
}
function sceneSpec(n){
  if(n<=THEMES.length) return null;
  var off=n-THEMES.length-1, epC=(off/ALT_CONCEPTS.length)|0, slotC=off%ALT_CONCEPTS.length;
  var epT=(off/12)|0, slotT=off%12, epM=(off/MOODS.length)|0, slotM=off%MOODS.length;
  var epL=(off/12)|0, slotL=off%12;
  var deckC=shuffleDeck(ALT_CONCEPTS.length, 4099+epC*7919);
  var deckM=shuffleDeck(MOODS.length, 8191+epM*3571);
  var deckT=shuffleDeck(12, 12289+epT*5381);
  var deckL=shuffleDeck(12, 16381+epL*4219);
  var r=mulberry32(n*2654435761+97);
  // First 16 endless levels (76-91) showcase only brand-new generative concepts (17..24) + new terrain/mood mixes
  var concept=0;
  if(off<16){
    if(off%2===0){ var d8=shuffleDeck(8, 9973); concept=17+d8[(off>>1)%8]; }
  } else {
    var useConcept=(off%2===0) ? true : r()<0.35;
    concept=useConcept ? (1+deckC[slotC]) : 0;
  }
  var m=deckM[slotM], ter=deckT[slotT], lnd=deckL[slotL];
  var grd=((off*3+((r()*5)|0))%5), cel=((off*5+((r()*6)|0))%6), lay=((off+((r()*4)|0))%4);
  return {concept:concept,m:m,cel:cel,ter:ter,grd:grd,lnd:lnd,lay:lay,flip:(n%2===0)^(r()<0.35),dh:(r()-0.5)*0.09,dl:(r()-0.5)*0.06};
}
function composeScene(sp,g,w,h,rng){
  var B=MOODS[sp.m], dh=sp.dh, dl=sp.dl;
  var M={
    sky:B.sky.map(function(c){return shiftHex(c,dh,0,dl*0.7);}),
    cel:B.cel,
    mtn:B.mtn.map(function(c){return shiftHex(c,dh,0,dl*0.5);}),
    water:B.water.map(function(c){return shiftHex(c,dh,0,dl*0.6);}),
    acc:shiftHex(B.acc,-dh*0.6,0.05,0), acc2:shiftHex(B.acc2,dh*0.8,0.05,0),
    sil:B.sil, haze:hex(B.sky[3]), night:B.night
  };
  if(sp.concept===1){ drawCosmic(g,w,h,rng,M); return; }
  if(sp.concept===2){ drawKoiPond(g,w,h,rng,M); return; }
  if(sp.concept===3){ drawCrystalCave(g,w,h,rng,M); return; }
  if(sp.concept===4){ drawMandala(g,w,h,rng,M); return; }
  if(sp.concept===5){ drawSkyIslands(g,w,h,rng,M); return; }
  if(sp.concept===6){ drawJellyAbyss(g,w,h,rng,M); return; }
  if(sp.concept===7){ drawRainyStreet(g,w,h,rng,M); return; }
  if(sp.concept===8){ drawOrigamiWaves(g,w,h,rng,M); return; }
  if(sp.concept===9){ drawGlowingFungi(g,w,h,rng,M); return; }
  if(sp.concept===10){ drawFerrisNight(g,w,h,rng,M); return; }
  if(sp.concept===11){ drawCathedralArch(g,w,h,rng,M); return; }
  if(sp.concept===12){ drawButterfly(g,w,h,rng,M); return; }
  if(sp.concept===13){ drawTerrarium(g,w,h,rng,M); return; }
  if(sp.concept===14){ drawWhaleMoon(g,w,h,rng,M); return; }
  if(sp.concept===15){ drawCozyWindow(g,w,h,rng,M); return; }
  if(sp.concept===16){ drawBauhausSun(g,w,h,rng,M); return; }
  if(sp.concept===17){ drawGalaxySpiral(g,w,h,rng,M); return; }
  if(sp.concept===18){ drawGlassMosaic(g,w,h,rng,M); return; }
  if(sp.concept===19){ drawCrestingWave(g,w,h,rng,M); return; }
  if(sp.concept===20){ drawAgateGeode(g,w,h,rng,M); return; }
  if(sp.concept===21){ drawPaperValley(g,w,h,rng,M); return; }
  if(sp.concept===22){ drawMeteorStorm(g,w,h,rng,M); return; }
  if(sp.concept===23){ drawOasisPalms(g,w,h,rng,M); return; }
  if(sp.concept===24){ drawPrismBloom(g,w,h,rng,M); return; }
  var hzRat=[0.54,0.68,0.40,0.56][sp.lay], hz=h*(hzRat+(rng()-0.5)*0.05), flip=sp.flip?-1:1;
  // 1. Sky gradient + stars + painterly clouds
  g.fillStyle=lg(g,0,0,0,hz+4,[[0,M.sky[0]],[0.42,M.sky[1]],[0.78,M.sky[2]],[1,M.sky[3]]]); g.fillRect(0,0,w,hz+4);
  if(M.night) for(var s=0;s<42;s++){ g.fillStyle='rgba(255,255,255,'+(0.28+rng()*0.72).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*hz*0.82,Math.max(0.7,w*(0.002+rng()*0.003)),0,7); g.fill(); }
  for(var c=0;c<5;c++) cloud(g,rng()*w,h*(0.07+rng()*hzRat*0.55),w*(0.3+rng()*0.32),h*0.045,mix(hex(B.sky[2]),hex(B.sky[3]),0.55),0.4,rng);
  // 2. Celestial (Crescent / Sunburst / Aurora / Eclipse / Comet / Dawn Rays)
  var sx=w*(0.22+rng()*0.56), sy=h*(0.14+rng()*(hzRat*0.38));
  if(sp.cel===2){
    for(var a=0;a<2;a++){
      var ay=h*(0.06+a*0.1);
      g.fillStyle=lg(g,0,ay,0,ay+h*0.34,[[0,rgbS(hex(a?B.acc2:B.acc),0)],[0.45,rgbS(hex(a?B.acc2:B.acc),0.6)],[1,rgbS(hex(a?B.acc2:B.acc),0)]]);
      g.beginPath(); g.moveTo(0,ay+h*0.18);
      for(var ax=0;ax<=w;ax+=Math.max(4,w/20)) g.lineTo(ax,ay+Math.sin(ax/w*6+a*2)*h*0.065);
      g.lineTo(w,ay+h*0.34); g.lineTo(0,ay+h*0.34); g.closePath(); g.fill();
    }
  } else {
    if(sp.cel===1||sp.cel===5){
      g.fillStyle=rgbS(hex(M.cel),0.15);
      for(var rb=0;rb<6;rb++){ var ang=-1.1+rb*0.44; g.beginPath(); g.moveTo(sx,sy); g.lineTo(sx+Math.sin(ang-0.09)*w,sy+Math.cos(ang-0.09)*h); g.lineTo(sx+Math.sin(ang+0.09)*w,sy+Math.cos(ang+0.09)*h); g.closePath(); g.fill(); }
    }
    glow(g,sx,sy,w*(sp.cel===1?0.54:0.38),hex(M.cel),0.52);
    g.fillStyle=M.cel; g.beginPath(); g.arc(sx,sy,w*0.072,0,7); g.fill();
    if(sp.cel===0){ g.fillStyle=M.sky[0]; g.beginPath(); g.arc(sx+flip*w*0.025,sy-w*0.015,w*0.06,0,7); g.fill(); }
    if(sp.cel===3){ g.fillStyle=M.sil; g.beginPath(); g.arc(sx,sy,w*0.056,0,7); g.fill(); }
    if(sp.cel===4){ g.strokeStyle=M.cel; g.lineWidth=Math.max(2,w*0.008); g.beginPath(); g.moveTo(w*0.16,h*0.12); g.lineTo(w*0.46,h*0.26); g.stroke(); glow(g,w*0.46,h*0.26,w*0.08,hex(M.cel),0.6); g.beginPath(); g.arc(w*0.46,h*0.26,w*0.016,0,7); g.fill(); }
  }
  // 3. Terrain midground + inter-layer mist
  var terSeed=mulberry32((rng()*99999)|0);
  function drawTerLayer(gg,yy,scY){
    if(sp.ter===0||sp.ter===4){
      for(var i=0;i<3;i++){
        ridge(gg,w,yy+6,yy-(2-i)*h*0.036*scY,h*(0.17-i*0.03)*scY,terSeed,M.mtn[i],true);
        if(i<2){ gg.fillStyle=lg(gg,0,yy-h*0.14*scY,0,yy+4,[[0,rgbS(M.haze,0)],[1,rgbS(M.haze,0.28)]]); gg.fillRect(0,yy-h*0.14*scY,w,h*0.14*scY+4); }
      }
    } else if(sp.ter===1){
      for(var i=0;i<3;i++){
        ridge(gg,w,yy+6,yy-(2-i)*h*0.02*scY,h*(0.11-i*0.02)*scY,terSeed,M.mtn[i],false);
        if(i<2){ gg.fillStyle=lg(gg,0,yy-h*0.08*scY,0,yy+4,[[0,rgbS(M.haze,0)],[1,rgbS(M.haze,0.22)]]); gg.fillRect(0,yy-h*0.08*scY,w,h*0.08*scY+4); }
      }
    } else if(sp.ter===2){
      for(var i=0;i<2;i++){
        var mw=w*(0.32+terSeed()*0.2), mx=terSeed()*(w-mw), mh=h*(0.14-i*0.03)*scY;
        gg.fillStyle=M.mtn[i+1]; gg.beginPath(); gg.moveTo(0,yy+4); gg.lineTo(mx,yy+4); gg.lineTo(mx+mw*0.15,yy-mh); gg.lineTo(mx+mw*0.85,yy-mh); gg.lineTo(mx+mw,yy+4); gg.lineTo(w,yy+4); gg.fill();
      }
    } else if(sp.ter===3){
      ridge(gg,w,yy+4,yy+2,h*0.05*scY,terSeed,M.mtn[0],false);
      for(var bx=0.04;bx<0.94;bx+=0.085){
        var bw=w*(0.06+terSeed()*0.03), bh=h*(0.08+terSeed()*0.17)*scY;
        gg.fillStyle=M.mtn[2]; gg.fillRect(bx*w,yy-bh,bw,bh+4);
        gg.fillStyle=rgbS(hex(B.acc),0.65); for(var wy=yy-bh+h*0.02;wy<yy-h*0.02;wy+=h*0.028) if(terSeed()<0.6) gg.fillRect(bx*w+bw*0.28,wy,bw*0.44,h*0.012);
      }
    } else if(sp.ter===6){
      for(var p=0;p<2;p++){
        var pcx=w*(p===0?(sp.flip?0.35:0.65):(sp.flip?0.68:0.32)), pw=w*(p===0?0.34:0.22)*scY, ph=h*(p===0?0.24:0.16)*scY;
        gg.fillStyle=M.mtn[p+1]; gg.beginPath(); gg.moveTo(pcx-pw,yy+4); gg.lineTo(pcx,yy-ph); gg.lineTo(pcx+pw,yy+4); gg.fill();
        gg.fillStyle='rgba(0,0,0,0.22)'; gg.beginPath(); gg.moveTo(pcx,yy-ph); gg.lineTo(pcx+pw,yy+4); gg.lineTo(pcx+pw*0.2,yy+4); gg.fill();
      }
    } else if(sp.ter===7){
      ridge(gg,w,yy+4,yy+2,h*0.07*scY,terSeed,M.mtn[0],false);
      var cx=w*(sp.flip?0.3:0.7), cw=w*0.22; gg.fillStyle=M.sil; gg.fillRect(cx-cw*0.5,yy-h*0.14*scY,cw,h*0.14*scY);
      [-0.45,0,0.45].forEach(function(off,idx){ var tw=cw*0.2, th=h*(idx===1?0.24:0.19)*scY, tx=cx+off*cw; gg.fillRect(tx-tw/2,yy-th,tw,th); gg.beginPath(); gg.moveTo(tx-tw*0.75,yy-th); gg.lineTo(tx,yy-th-h*0.06*scY); gg.lineTo(tx+tw*0.75,yy-th); gg.fill(); });
    } else if(sp.ter===8){
      ridge(gg,w,yy+4,yy+2,h*0.14*scY,terSeed,M.mtn[1],false);
      var wx=w*(sp.flip?0.35:0.65), ww=w*0.09; gg.fillStyle=lg(gg,wx,yy-h*0.16*scY,wx,yy+4,[[0,'rgba(255,255,255,0.85)'],[1,'rgba(220,245,255,0.3)']]); gg.fillRect(wx-ww/2,yy-h*0.14*scY,ww,h*0.15*scY);
      glow(gg,wx,yy+2,ww*1.8,[255,255,255],0.45);
    } else if(sp.ter===9){
      var vx=w*(sp.flip?0.36:0.64), vr=w*0.1; gg.fillStyle=M.mtn[2];
      gg.beginPath(); gg.moveTo(0,yy+4); gg.lineTo(vx-vr,yy-h*0.19*scY); gg.lineTo(vx+vr,yy-h*0.19*scY); gg.lineTo(w,yy+4); gg.fill();
      glow(gg,vx,yy-h*0.19*scY,vr*1.8,hex(B.acc),0.45);
    } else if(sp.ter===10){
      var ax=w*0.5, ar=w*0.2; gg.fillStyle=M.mtn[1];
      gg.beginPath(); gg.moveTo(0,yy+4); gg.lineTo(ax-ar*1.6,yy-h*0.18*scY); gg.quadraticCurveTo(ax,yy-h*0.24*scY,ax+ar*1.6,yy-h*0.18*scY); gg.lineTo(w,yy+4);
      gg.lineTo(ax+ar*0.8,yy+4); gg.arc(ax,yy+4,ar*0.8,0,Math.PI,true); gg.lineTo(ax-ar*0.8,yy+4); gg.closePath(); gg.fill();
    } else if(sp.ter===11){
      ridge(gg,w,yy+4,yy+2,h*0.12*scY,terSeed,M.mtn[1],true);
      var dx=w*(sp.flip?0.32:0.68), dr=w*0.08; gg.fillStyle=M.cel; gg.beginPath(); gg.arc(dx,yy-h*0.09*scY,dr,Math.PI,TAU); gg.fill();
      gg.fillStyle=M.sil; gg.fillRect(dx-dr,yy-h*0.09*scY,dr*2,h*0.1*scY);
    } else {
      ridge(gg,w,yy+4,yy+2,h*0.09*scY,terSeed,M.mtn[0],false);
      var px=w*(sp.flip?0.26:0.74), pw=w*0.14;
      gg.fillStyle=M.sil; gg.fillRect(px-pw*0.35,yy-h*0.14*scY,pw*0.7,h*0.14*scY);
      for(var tr=0;tr<2;tr++){ var ry=yy-h*(0.12+tr*0.065)*scY, rw=pw*(0.9-tr*0.24); gg.beginPath(); gg.moveTo(px-rw,ry); gg.lineTo(px+rw,ry); gg.lineTo(px+rw*0.55,ry-h*0.04*scY); gg.lineTo(px-rw*0.55,ry-h*0.04*scY); gg.fill(); }
    }
  }
  drawTerLayer(g,hz,1);
  // 4. Foreground Surface (+ mirrored mountain/city reflection on calm Lake)
  if(sp.grd<=1){
    g.fillStyle=lg(g,0,hz,0,h,[[0,M.water[0]],[1,M.water[1]]]); g.fillRect(0,hz,w,h-hz);
    if(sp.grd===0){
      g.save(); g.beginPath(); g.rect(0,hz,w,h-hz); g.clip();
      g.translate(0,hz*2); g.scale(1,-1); g.globalAlpha=0.28;
      terSeed=mulberry32(sp.ter*911+sp.m*37); drawTerLayer(g,hz,0.85);
      g.restore(); g.globalAlpha=1;
    }
    for(var r=0;r<44;r++){ var y=hz+Math.pow(r/44,1.35)*(h-hz), ww=w*(0.05+(y-hz)/h*0.46)*(0.4+rng()); g.fillStyle=rgbS(hex(M.cel),0.42*(1-r/48)); g.fillRect(sx-ww/2+(rng()-0.5)*w*0.08,y,ww,Math.max(1.5,h*0.005)); }
  } else if(sp.grd===3){
    g.fillStyle=M.mtn[0]; g.fillRect(0,hz,w,h-hz);
    for(var d=0;d<3;d++){ var db=hz+d*h*0.14, pk=w*(0.2+rng()*0.6); g.fillStyle=M.mtn[d]; g.beginPath(); g.moveTo(0,h); g.lineTo(0,db); g.quadraticCurveTo(pk,db-h*0.08,w,db+h*0.04); g.lineTo(w,h); g.fill(); }
  } else {
    g.fillStyle=lg(g,0,hz,0,h,[[0,M.mtn[1]],[1,M.sil]]); g.fillRect(0,hz,w,h-hz);
    if(sp.grd===4) for(var f=0;f<55;f++){ var fx=rng()*w, fy=hz+h*0.04+rng()*(h-hz)*0.9, fr=w*(0.008+rng()*0.014); g.fillStyle=f%2?M.acc:M.acc2; g.beginPath(); g.arc(fx,fy,fr,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.45)'; g.beginPath(); g.arc(fx-fr*0.25,fy-fr*0.25,fr*0.35,0,7); g.fill(); }
  }
  // 5. Detailed Landmark & Atmospheric Accents
  if(sp.lnd===0){
    for(var ln=0;ln<8;ln++){
      var lx=w*(0.12+rng()*0.76), ly=h*(0.18+rng()*0.48), lr=w*(0.018+rng()*0.018);
      glow(g,lx,ly,lr*3.8,hex(B.acc),0.48); g.fillStyle=M.acc; g.beginPath(); g.ellipse(lx,ly,lr*0.72,lr,0,0,7); g.fill();
      g.fillStyle='#fffbe8'; g.beginPath(); g.ellipse(lx,ly+lr*0.2,lr*0.32,lr*0.42,0,0,7); g.fill();
      if(sp.grd<=1){ glow(g,lx,hz+(h-hz)*(0.2+rng()*0.6),lr*2.4,hex(B.acc),0.25); }
    }
  } else if(sp.lnd===1){
    for(var b=0;b<3;b++){
      var bx=w*(0.2+b*0.28+(rng()-0.5)*0.08), by=h*(0.16+rng()*0.22), br=w*(0.04+rng()*0.024);
      g.fillStyle=b%2?M.acc:M.acc2; g.beginPath(); g.arc(bx,by,br,0,7); g.fill();
      g.fillStyle='rgba(255,255,255,0.42)'; g.beginPath(); g.ellipse(bx-br*0.26,by,br*0.32,br*0.92,0,0,7); g.fill();
      g.strokeStyle='rgba(30,20,50,0.45)'; g.lineWidth=1; g.beginPath(); g.moveTo(bx-br*0.38,by+br*0.86); g.lineTo(bx-br*0.2,by+br*1.26); g.moveTo(bx+br*0.38,by+br*0.86); g.lineTo(bx+br*0.2,by+br*1.26); g.stroke();
      g.fillStyle=M.sil; g.fillRect(bx-br*0.22,by+br*1.24,br*0.44,br*0.28);
    }
  } else if(sp.lnd===2){
    for(var sb=0;sb<2;sb++){
      var bx=w*(sb===0?(sp.flip?0.26:0.74):(sp.flip?0.62:0.38)), by=hz+h*(sb===0?0.18:0.08), sc=sb===0?1:0.65;
      g.fillStyle=M.sil; g.beginPath(); g.moveTo(bx-w*0.08*sc,by); g.lineTo(bx+w*0.08*sc,by); g.lineTo(bx+w*0.055*sc,by+h*0.03*sc); g.lineTo(bx-w*0.055*sc,by+h*0.03*sc); g.fill();
      g.fillRect(bx-1,by-h*0.12*sc,2.4*sc,h*0.12*sc); g.fillStyle=sb===0?M.acc:M.acc2; g.beginPath(); g.moveTo(bx+2*sc,by-h*0.115*sc); g.lineTo(bx+flip*w*0.075*sc,by-h*0.015*sc); g.lineTo(bx+2*sc,by-h*0.015*sc); g.fill();
    }
  } else if(sp.lnd===3){
    var lx=w*(sp.flip?0.18:0.82), ly=hz+h*0.06, tw=w*0.065, th=h*0.24;
    g.fillStyle=M.sil; g.beginPath(); g.moveTo(sp.flip?0:w,h); g.lineTo(sp.flip?0:w,ly); g.lineTo(lx-flip*w*0.06,ly); g.lineTo(lx-flip*w*0.14,h); g.closePath(); g.fill();
    g.fillStyle='#f8fafc'; g.beginPath(); g.moveTo(lx-tw*0.6,ly); g.lineTo(lx-tw*0.38,ly-th); g.lineTo(lx+tw*0.38,ly-th); g.lineTo(lx+tw*0.6,ly); g.fill();
    g.fillStyle=M.acc2; g.fillRect(lx-tw*0.46,ly-th*0.62,tw*0.92,th*0.2);
    g.fillStyle=lg(g,lx,ly-th,lx-flip*w*0.62,ly-th*0.85,[[0,rgbS(hex(B.acc),0.58)],[1,rgbS(hex(B.acc),0)]]);
    g.beginPath(); g.moveTo(lx,ly-th); g.lineTo(lx-flip*w*0.68,ly-th*1.45); g.lineTo(lx-flip*w*0.68,ly-th*0.35); g.closePath(); g.fill();
    g.fillStyle=M.acc; g.fillRect(lx-tw*0.32,ly-th-h*0.035,tw*0.64,h*0.035);
    g.fillStyle=M.sil; g.beginPath(); g.moveTo(lx-tw*0.42,ly-th-h*0.035); g.lineTo(lx,ly-th-h*0.075); g.lineTo(lx+tw*0.42,ly-th-h*0.035); g.fill();
  } else if(sp.lnd===4){
    g.strokeStyle=M.sil; g.lineWidth=Math.max(1.5,w*0.006);
    for(var br=0;br<8;br++){ var kx=w*(0.18+rng()*0.64), ky=h*(0.14+rng()*0.28), ks=w*(0.022+rng()*0.018); g.beginPath(); g.moveTo(kx-ks,ky); g.quadraticCurveTo(kx-ks*0.4,ky-ks*0.45,kx,ky); g.quadraticCurveTo(kx+ks*0.4,ky-ks*0.45,kx+ks,ky); g.stroke(); }
  } else if(sp.lnd===5){
    for(var t=0;t<4;t++){
      var tx=w*(0.1+t*0.25+(rng()-0.5)*0.08), tw=w*0.032;
      g.fillStyle='#f8fafc'; g.fillRect(tx,0,tw,h); g.fillStyle=M.sil;
      for(var m=0;m<5;m++) g.fillRect(tx,rng()*h*0.85,tw*0.6,h*0.008);
      for(var lf=0;lf<8;lf++){ g.fillStyle=lf%2?M.acc:M.acc2; g.beginPath(); g.arc(tx+tw/2+(rng()-0.5)*w*0.14,h*(0.05+rng()*0.25),w*(0.018+rng()*0.024),0,7); g.fill(); }
    }
  } else if(sp.lnd===6){
    var px=w*(sp.flip?0.12:0.88), topX=w*(sp.flip?0.3:0.7), topY=h*0.22;
    g.strokeStyle=M.sil; g.lineWidth=Math.max(4,w*0.04); g.beginPath(); g.moveTo(px,h); g.quadraticCurveTo(px,h*0.5,topX,topY); g.stroke();
    for(var f=0;f<6;f++){ var ang=-2.5+f*0.85, fx=topX+Math.cos(ang)*w*0.22, fy=topY+Math.sin(ang)*h*0.16+h*0.04; g.lineWidth=Math.max(2.2,w*0.02); g.beginPath(); g.moveTo(topX,topY); g.quadraticCurveTo((topX+fx)/2,topY-h*0.03,fx,fy); g.stroke(); }
  } else if(sp.lnd===7){
    for(var ff=0;ff<28;ff++){ var fx=rng()*w, fy=h*(0.24+rng()*0.66); glow(g,fx,fy,w*0.042,hex(ff%2?B.acc:B.acc2),0.65); g.fillStyle='#fff'; g.beginPath(); g.arc(fx,fy,Math.max(1.2,w*0.006),0,7); g.fill(); }
  } else if(sp.lnd===8){
    var tx=w*(sp.flip?0.28:0.72), ty=hz+h*0.22;
    g.fillStyle=M.sil; g.beginPath(); g.moveTo(tx-w*0.14,ty); g.lineTo(tx,ty-h*0.16); g.lineTo(tx+w*0.14,ty); g.fill();
    g.fillStyle=M.acc; g.beginPath(); g.moveTo(tx-w*0.04,ty); g.lineTo(tx,ty-h*0.12); g.lineTo(tx+w*0.04,ty); g.fill();
    var fx2=tx-flip*w*0.24, fy2=ty+h*0.03; glow(g,fx2,fy2,w*0.14,hex(B.acc2),0.65); g.fillStyle=M.acc2; g.beginPath(); g.arc(fx2,fy2-h*0.02,w*0.025,0,7); g.fill();
  } else if(sp.lnd===10){
    var mx=w*(sp.flip?0.25:0.75), my=hz+h*0.06, mh=h*0.2;
    g.fillStyle=M.sil; g.beginPath(); g.moveTo(mx-w*0.045,my); g.lineTo(mx-w*0.02,my-mh); g.lineTo(mx+w*0.02,my-mh); g.lineTo(mx+w*0.045,my); g.fill();
    g.save(); g.translate(mx,my-mh*0.82); g.rotate(0.4); g.strokeStyle=M.acc; g.lineWidth=Math.max(2,w*0.01);
    for(var b=0;b<4;b++){ g.rotate(Math.PI/2); g.beginPath(); g.moveTo(0,0); g.lineTo(0,h*0.11); g.stroke(); } g.restore();
  } else if(sp.lnd===11){
    var gx=w*0.5, gy=hz+h*0.2; g.fillStyle=M.sil;
    g.beginPath(); g.moveTo(gx-w*0.16,gy-h*0.03); g.quadraticCurveTo(gx,gy+h*0.05,gx+w*0.16,gy-h*0.03); g.lineTo(gx+w*0.1,gy+h*0.02); g.lineTo(gx-w*0.1,gy+h*0.02); g.closePath(); g.fill();
    glow(g,gx-w*0.12,gy-h*0.03,w*0.05,hex(B.acc),0.65);
  } else {
    var gx=w*0.5, gy=hz+h*0.1, gw=w*0.32, gh=h*0.22;
    g.fillStyle=M.acc2; g.fillRect(gx-gw*0.3,gy-gh,gw*0.08,gh); g.fillRect(gx+gw*0.22,gy-gh,gw*0.08,gh);
    g.fillRect(gx-gw*0.44,gy-gh*0.76,gw*0.88,gh*0.08);
    g.beginPath(); g.moveTo(gx-gw*0.52,gy-gh); g.quadraticCurveTo(gx,gy-gh*0.92,gx+gw*0.52,gy-gh); g.lineTo(gx+gw*0.46,gy-gh*1.12); g.quadraticCurveTo(gx,gy-gh*1.04,gx-gw*0.46,gy-gh*1.12); g.fill();
  }
  // 6. Optional natural arch framing (layout 3)
  if(sp.lay===3){
    g.fillStyle=M.sil;
    g.beginPath(); g.moveTo(0,0); g.lineTo(w*0.22,0); g.quadraticCurveTo(w*0.06,h*0.35,w*0.14,h); g.lineTo(0,h); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(w,0); g.lineTo(w*0.78,0); g.quadraticCurveTo(w*0.94,h*0.35,w*0.86,h); g.lineTo(w,h); g.closePath(); g.fill();
  }
}
function paintingTitle(n){
  if(n<=THEMES.length) return THEMES[HERO_ORDER[n-1]].name;
  var sp=sceneSpec(n);
  if(sp.concept>0) return MOODS[sp.m].name+' '+ALT_CONCEPTS[sp.concept-1];
  var place=(sp.ter===1||sp.grd===3)?GRD_NAMES[sp.grd]:TER_NAMES[sp.ter];
  return MOODS[sp.m].name+' '+LND_NAMES[sp.lnd]+' '+place;
}
function makePainting(n,cols,rows,px){
  var pw=cols*px, ph=rows*px, c=document.createElement('canvas'); c.width=pw; c.height=ph;
  var g=c.getContext('2d'), rng=mulberry32(n*31337+7), sp=null, th=null;
  if(n<=THEMES.length){ th=THEMES[HERO_ORDER[n-1]]; th.draw(g,pw,ph,rng); }
  else { sp=sceneSpec(n); composeScene(sp,g,pw,ph,rng); }
  var fine=(th&&th.fine) || (th&&HERO_ORDER[n-1]>=16) || (sp && sp.concept>0);
  painterly(g,pw,ph,rng,(px<30?0.45:1)*(fine?0.55:1));
  return c;
}

/* =====================================================================
   DAILY PUZZLE MODE  (12 Exclusive Styles + Golden-Angle Palettes)
   ===================================================================== */
var MONTHS_S = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function dailyMeta(dateOpt) {
  var dt = dateOpt ? new Date(dateOpt + 'T12:00:00') : new Date();
  var y = dt.getFullYear(), m = dt.getMonth() + 1, d = dt.getDate();
  function pad2(v) { return v < 10 ? '0' + v : '' + v; }
  var utc = Date.UTC(y, m - 1, d), idx = Math.floor(utc / 86400000);
  var pv = new Date(utc - 86400000);
  return {
    key: y + '-' + pad2(m) + '-' + pad2(d),
    prevKey: pv.getUTCFullYear() + '-' + pad2(pv.getUTCMonth() + 1) + '-' + pad2(pv.getUTCDate()),
    label: MONTHS_S[m - 1] + ' ' + d,
    idx: idx
  };
}
function dailyPalette(dayIdx, rng) {
  var h0 = ((dayIdx * 0.38196601125) + (rng() - 0.5) * 0.03) % 1; if (h0 < 0) h0 += 1;
  var h1 = (h0 + 0.38 + rng() * 0.24) % 1;
  var h2 = (h0 + 0.14 + rng() * 0.08) % 1;
  var night = (dayIdx % 2 === 0) ? (rng() < 0.72) : (rng() < 0.38);
  var sky = night
    ? [rgbS(hsl2rgb(h0, 0.74, 0.08)), rgbS(hsl2rgb(h0, 0.68, 0.20)), rgbS(hsl2rgb(h2, 0.75, 0.42)), rgbS(hsl2rgb(h1, 0.85, 0.72))]
    : [rgbS(hsl2rgb(h0, 0.80, 0.32)), rgbS(hsl2rgb(h2, 0.82, 0.54)), rgbS(hsl2rgb(h1, 0.86, 0.74)), rgbS(hsl2rgb(h1, 0.90, 0.90))];
  return {
    sky: sky,
    cel: rgbS(hsl2rgb(h1, 0.92, 0.92)),
    acc: rgbS(hsl2rgb(h1, 0.90, 0.60)),
    acc2: rgbS(hsl2rgb(h2, 0.88, 0.58)),
    water: [rgbS(hsl2rgb(h0, 0.65, 0.42)), rgbS(hsl2rgb(h0, 0.78, 0.12))],
    sil: rgbS(hsl2rgb(h0, 0.55, 0.08)),
    night: night
  };
}
function drawDailyEclipse(g,w,h,rng,P){
  var hz=h*0.6;
  g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.55,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,hz+2);
  for(var s=0;s<44;s++){ g.fillStyle='rgba(255,255,255,'+(0.3+rng()*0.7).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*hz*0.8,Math.max(0.7,w*0.003),0,TAU); g.fill(); }
  var sx=w*0.5, sy=hz*0.48, sr=Math.min(w,h)*0.16;
  glow(g,sx,sy,sr*2.9,parseCol(P.acc),0.65);
  for(var r=0;r<12;r++){ var a=r/12*TAU+rng()*0.2; g.strokeStyle=rgbS(parseCol(r%2?P.acc:P.acc2),0.45); g.lineWidth=Math.max(2,w*0.009); g.beginPath(); g.moveTo(sx+Math.cos(a)*sr*0.95,sy+Math.sin(a)*sr*0.95); g.lineTo(sx+Math.cos(a)*sr*(1.5+rng()*0.6),sy+Math.sin(a)*sr*(1.5+rng()*0.6)); g.stroke(); }
  g.fillStyle=P.cel; g.beginPath(); g.arc(sx,sy,sr*1.08,0,TAU); g.fill();
  g.fillStyle='#050610'; g.beginPath(); g.arc(sx,sy,sr*0.98,0,TAU); g.fill();
  var ba=0.7; glow(g,sx+Math.cos(ba)*sr,sy+Math.sin(ba)*sr,sr*0.45,[255,255,255],0.95);
  g.fillStyle=lg(g,0,hz,0,h,[[0,P.water[0]],[1,P.sil]]); g.fillRect(0,hz,w,h-hz);
  for(var i=0;i<26;i++){ var y=hz+Math.pow(i/26,1.3)*(h-hz), ww=w*(0.06+(y-hz)/h*0.42); g.fillStyle=rgbS(parseCol(P.acc),0.45*(1-i/28)); g.fillRect(sx-ww/2,y,ww,Math.max(1.5,h*0.005)); }
}
function drawDailyTurtle(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,w,h,[[0,P.water[0]],[0.6,P.water[1]],[1,P.sil]]); g.fillRect(0,0,w,h);
  for(var r=0;r<4;r++){ var rx=w*(0.15+r*0.24); g.fillStyle=lg(g,rx,0,rx,h,[[0,'rgba(255,255,255,0.2)'],[1,'rgba(255,255,255,0)']]); g.beginPath(); g.moveTo(rx-w*0.03,0); g.lineTo(rx+w*0.04,0); g.lineTo(rx+w*0.18,h); g.lineTo(rx-w*0.1,h); g.fill(); }
  for(var b=0;b<22;b++){ g.fillStyle='rgba(255,255,255,0.3)'; g.beginPath(); g.arc(rng()*w,rng()*h,w*(0.005+rng()*0.01),0,TAU); g.fill(); }
  var cx=w*0.5, cy=h*0.52, S=Math.min(w,h)*0.28;
  g.save(); g.translate(cx,cy); g.rotate((rng()-0.5)*0.5-0.35);
  glow(g,0,0,S*1.6,parseCol(P.acc),0.26);
  g.fillStyle=P.sil;
  [[-1,-0.32,-0.55,1.15],[1,-0.32,0.55,1.15],[-0.75,0.72,0.4,0.62],[0.75,0.72,-0.4,0.62]].forEach(function(fl){
    g.beginPath(); g.ellipse(fl[0]*S*0.72,fl[1]*S,S*0.24*fl[3],S*0.62*fl[3],fl[2],0,TAU); g.fill();
  });
  g.beginPath(); g.ellipse(0,-S*0.92,S*0.26,S*0.36,0,0,TAU); g.fill();
  g.fillStyle=P.acc; g.beginPath(); g.ellipse(0,0,S*0.62,S*0.84,0,0,TAU); g.fill();
  g.fillStyle=P.acc2; g.beginPath(); g.ellipse(0,0,S*0.44,S*0.62,0,0,TAU); g.fill();
  g.strokeStyle=P.sil; g.lineWidth=Math.max(2,S*0.06); g.stroke();
  for(var sc=-1;sc<=1;sc++){ g.fillStyle=P.cel; g.beginPath(); g.arc(0,sc*S*0.3,S*0.14,0,TAU); g.fill(); }
  g.restore();
}
function drawDailyCompassRose(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,w,h,[[0,P.sky[0]],[0.5,P.water[1]],[1,P.sil]]); g.fillRect(0,0,w,h);
  for(var y=h*0.12;y<h*0.92;y+=h*0.16){ g.strokeStyle='rgba(255,255,255,0.08)'; g.lineWidth=1.5; g.beginPath(); for(var x=0;x<=w;x+=w/12){ var yy=y+Math.sin(x/w*9+y)*h*0.02; if(x) g.lineTo(x,yy); else g.moveTo(x,yy); } g.stroke(); }
  var cx=w*0.5, cy=h*0.5, R=Math.min(w,h)*0.4;
  glow(g,cx,cy,R*1.2,parseCol(P.acc),0.36);
  g.strokeStyle=P.cel; g.lineWidth=Math.max(2,R*0.035); g.beginPath(); g.arc(cx,cy,R*0.92,0,TAU); g.stroke();
  g.beginPath(); g.arc(cx,cy,R*0.76,0,TAU); g.stroke();
  for(var t=0;t<16;t++){ var a=t/16*TAU; g.beginPath(); g.moveTo(cx+Math.cos(a)*R*0.82,cy+Math.sin(a)*R*0.82); g.lineTo(cx+Math.cos(a)*R*0.92,cy+Math.sin(a)*R*0.92); g.stroke(); }
  function starPts(n, rOut, rIn, rot){
    for(var i=0;i<n;i++){
      var a=i/n*TAU+rot, nx=cx+Math.cos(a)*rOut, ny=cy+Math.sin(a)*rOut;
      var l1=[cx+Math.cos(a-Math.PI/n)*rIn,cy+Math.sin(a-Math.PI/n)*rIn], l2=[cx+Math.cos(a+Math.PI/n)*rIn,cy+Math.sin(a+Math.PI/n)*rIn];
      g.fillStyle=P.cel; g.beginPath(); g.moveTo(cx,cy); g.lineTo(l1[0],l1[1]); g.lineTo(nx,ny); g.closePath(); g.fill();
      g.fillStyle=P.acc; g.beginPath(); g.moveTo(cx,cy); g.lineTo(nx,ny); g.lineTo(l2[0],l2[1]); g.closePath(); g.fill();
    }
  }
  starPts(4,R*0.64,R*0.2,Math.PI/4);
  starPts(4,R*0.92,R*0.24,0);
  g.fillStyle=P.acc2; g.beginPath(); g.arc(cx,cy,R*0.14,0,TAU); g.fill();
}
function drawDailyDreamcatcher(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,0,h,[[0,P.sky[0]],[0.5,P.sky[1]],[1,P.sky[3]]]); g.fillRect(0,0,w,h);
  var cx=w*0.5, cy=h*0.38, R=Math.min(w,h)*0.24;
  glow(g,cx,cy,R*1.8,parseCol(P.cel),0.48);
  g.fillStyle=P.cel; g.beginPath(); g.arc(cx,cy,R*0.72,0,TAU); g.fill();
  g.fillStyle=P.sky[0]; g.beginPath(); g.arc(cx+R*0.22,cy-R*0.1,R*0.58,0,TAU); g.fill();
  g.strokeStyle=P.acc; g.lineWidth=Math.max(3,w*0.015); g.beginPath(); g.arc(cx,cy,R,0,TAU); g.stroke();
  g.strokeStyle='rgba(255,255,255,0.6)'; g.lineWidth=1.2;
  for(var i=0;i<10;i++){ var a0=i/10*TAU, a1=((i+3)%10)/10*TAU; g.beginPath(); g.moveTo(cx+Math.cos(a0)*R,cy+Math.sin(a0)*R); g.lineTo(cx+Math.cos(a1)*R,cy+Math.sin(a1)*R); g.stroke(); }
  g.fillStyle=P.acc2; g.beginPath(); g.arc(cx,cy,R*0.14,0,TAU); g.fill();
  [-0.55,0,0.55].forEach(function(ox,idx){
    var fx=cx+ox*R*0.95, fy=cy+R*1.02+(idx===1?R*0.22:0), fl=R*(idx===1?1.1:0.85);
    g.strokeStyle=P.cel; g.lineWidth=1.4; g.beginPath(); g.moveTo(fx,cy+R*0.9); g.lineTo(fx,fy); g.stroke();
    g.fillStyle=idx===1?P.acc2:P.acc; g.beginPath(); g.ellipse(fx,fy+fl*0.42,R*0.14,fl*0.42,ox*0.12,0,TAU); g.fill();
  });
}
function drawDailyStargazerCabin(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,0,h*0.78,[[0,P.sky[0]],[0.6,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,h);
  for(var s=0;s<48;s++){ g.fillStyle='rgba(255,255,255,'+(0.35+rng()*0.65).toFixed(2)+')'; g.beginPath(); g.arc(rng()*w,rng()*h*0.58,Math.max(0.7,w*0.003),0,TAU); g.fill(); }
  g.strokeStyle='#ffffff'; g.lineWidth=Math.max(1.5,w*0.006); g.beginPath(); g.moveTo(w*0.14,h*0.14); g.lineTo(w*0.36,h*0.22); g.stroke();
  ridge(g,w,h,h*0.8,h*0.12,rng,'#e2e8f0',false);
  [0.14,0.26,0.76,0.88].forEach(function(px){ var tx=w*px, th=h*(0.24+rng()*0.1); g.fillStyle=P.sil; g.beginPath(); g.moveTo(tx-w*0.07,h*0.82); g.lineTo(tx,h*0.82-th); g.lineTo(tx+w*0.07,h*0.82); g.fill(); });
  var cx=w*0.5, by=h*0.82, cw=w*0.36, ch=h*0.38;
  glow(g,cx,by-ch*0.4,w*0.3,[251,191,36],0.55);
  g.fillStyle=P.sil; g.beginPath(); g.moveTo(cx-cw*0.56,by); g.lineTo(cx,by-ch); g.lineTo(cx+cw*0.56,by); g.closePath(); g.fill();
  g.fillStyle='#fde047'; g.beginPath(); g.moveTo(cx-cw*0.34,by-ch*0.08); g.lineTo(cx,by-ch*0.76); g.lineTo(cx+cw*0.34,by-ch*0.08); g.closePath(); g.fill();
  g.strokeStyle=P.sil; g.lineWidth=Math.max(2,w*0.008); g.beginPath(); g.moveTo(cx,by-ch*0.76); g.lineTo(cx,by); g.moveTo(cx-cw*0.2,by-ch*0.38); g.lineTo(cx+cw*0.2,by-ch*0.38); g.stroke();
}
function drawDailyEnchantedBook(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,w,h,[[0,P.sky[0]],[0.6,P.sky[1]],[1,P.sil]]); g.fillRect(0,0,w,h);
  var cx=w*0.5, cy=h*0.68, bw=w*0.34, bh=h*0.18;
  glow(g,cx,h*0.42,w*0.44,parseCol(P.acc),0.55);
  for(var m=0;m<24;m++){ var mx=cx+(rng()-0.5)*w*0.55, my=h*(0.1+rng()*0.48); star4(g,mx,my,w*(0.01+rng()*0.02),m%2?P.cel:P.acc2); }
  // open glowing leather tome
  g.fillStyle=P.sil; g.beginPath(); g.moveTo(cx-bw,cy+bh*0.4); g.lineTo(cx,cy+bh*0.65); g.lineTo(cx+bw,cy+bh*0.4); g.lineTo(cx+bw*0.92,cy-bh*0.2); g.lineTo(cx,cy); g.lineTo(cx-bw*0.92,cy-bh*0.2); g.closePath(); g.fill();
  g.fillStyle='#fffbeb';
  g.beginPath(); g.moveTo(cx,cy); g.quadraticCurveTo(cx-bw*0.5,cy-bh*0.6,cx-bw*0.92,cy-bh*0.24); g.lineTo(cx-bw*0.88,cy+bh*0.3); g.quadraticCurveTo(cx-bw*0.45,cy+bh*0.05,cx,cy+bh*0.48); g.fill();
  g.beginPath(); g.moveTo(cx,cy); g.quadraticCurveTo(cx+bw*0.5,cy-bh*0.6,cx+bw*0.92,cy-bh*0.24); g.lineTo(cx+bw*0.88,cy+bh*0.3); g.quadraticCurveTo(cx+bw*0.45,cy+bh*0.05,cx,cy+bh*0.48); g.fill();
}
function drawDailyShipwreck(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,0,h,[[0,P.water[0]],[0.65,P.water[1]],[1,P.sil]]); g.fillRect(0,0,w,h);
  for(var r=0;r<4;r++){ var rx=w*(0.2+r*0.2); g.fillStyle=lg(g,rx,0,rx,h*0.8,[[0,'rgba(255,255,255,0.22)'],[1,'rgba(255,255,255,0)']]); g.beginPath(); g.moveTo(rx-w*0.03,0); g.lineTo(rx+w*0.04,0); g.lineTo(rx+w*0.16,h); g.lineTo(rx-w*0.08,h); g.fill(); }
  ridge(g,w,h,h*0.86,h*0.08,rng,P.acc2,false);
  g.save(); g.translate(w*0.48,h*0.72); g.rotate(-0.22);
  g.fillStyle=P.sil;
  g.beginPath(); g.moveTo(-w*0.28,-h*0.06); g.lineTo(w*0.28,-h*0.08); g.lineTo(w*0.18,h*0.08); g.lineTo(-w*0.2,h*0.08); g.closePath(); g.fill();
  [-w*0.14,0,w*0.14].forEach(function(mx,idx){
    var mh=h*(idx===1?0.34:0.25); g.fillRect(mx-2,-mh,4,mh);
    g.fillStyle='rgba(255,255,255,0.22)'; g.fillRect(mx-w*0.06,-mh*0.8,w*0.12,mh*0.38); g.fillStyle=P.sil;
  });
  g.restore();
  for(var b=0;b<18;b++){ g.fillStyle='rgba(255,255,255,0.4)'; g.beginPath(); g.arc(w*(0.28+rng()*0.44),rng()*h*0.66,w*(0.004+rng()*0.008),0,TAU); g.fill(); }
}
function drawDailyLightning(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,0,h,[[0,P.sky[0]],[0.65,P.sky[1]],[1,P.sky[2]]]); g.fillRect(0,0,w,h);
  for(var c=0;c<7;c++) cloud(g,w*(0.15+rng()*0.7),h*(0.14+rng()*0.18),w*0.45,h*0.1,[20,16,38],0.75,rng);
  var bx=w*(0.35+rng()*0.3), by=h*0.24;
  glow(g,bx,by,w*0.36,parseCol(P.acc),0.55);
  g.strokeStyle=P.cel; g.lineWidth=Math.max(3,w*0.015); g.lineJoin='round';
  g.beginPath(); g.moveTo(bx,by);
  var pts=[[bx-w*0.06,h*0.42],[bx+w*0.05,h*0.54],[bx-w*0.04,h*0.72],[bx+w*0.03,h*0.86]];
  pts.forEach(function(pt){ g.lineTo(pt[0],pt[1]); }); g.stroke();
  g.lineWidth=Math.max(1.5,w*0.007); g.beginPath(); g.moveTo(pts[1][0],pts[1][1]); g.lineTo(pts[1][0]+w*0.12,h*0.68); g.stroke();
  ridge(g,w,h,h*0.86,h*0.1,rng,P.sil,false);
}
function drawDailyKintsugi(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,w,h,[[0,P.sky[0]],[0.5,P.water[1]],[1,P.sil]]); g.fillRect(0,0,w,h);
  var cx=w*0.5, cy=h*0.44, R=Math.min(w,h)*0.22;
  glow(g,cx,cy,R*1.6,parseCol(P.cel),0.36);
  g.fillStyle=P.cel; g.beginPath(); g.arc(cx,cy,R,0,TAU); g.fill();
  // tactile golden kintsugi repair veins across the ceramic composition
  for(var v=0;v<5;v++){
    var x0=rng()*w, y0=rng()<0.5?0:h*0.1, x1=rng()*w, y1=h;
    g.strokeStyle='rgba(251,191,36,0.35)'; g.lineWidth=Math.max(5,w*0.025);
    g.beginPath(); g.moveTo(x0,y0); g.bezierCurveTo(w*(0.2+rng()*0.6),h*0.35,w*(0.2+rng()*0.6),h*0.65,x1,y1); g.stroke();
    g.strokeStyle='#fde047'; g.lineWidth=Math.max(2,w*0.01); g.stroke();
  }
}
function drawDailyParisTwilight(g,w,h,rng,P){
  var hz=h*0.68; g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.5,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,hz+4);
  glow(g,w*0.5,h*0.44,w*0.45,parseCol(P.acc),0.4);
  // iconic Iron spire silhouette
  var ex=w*0.5, eb=hz;
  g.fillStyle=P.sil; g.beginPath(); g.moveTo(ex-w*0.14,eb); g.quadraticCurveTo(ex-w*0.03,h*0.45,ex-w*0.014,h*0.14); g.lineTo(ex+w*0.014,h*0.14); g.quadraticCurveTo(ex+w*0.03,h*0.45,ex+w*0.14,eb); g.closePath(); g.fill();
  g.fillStyle=P.sky[2]; g.beginPath(); g.arc(ex,eb,w*0.065,Math.PI,TAU); g.fill();
  g.fillStyle=P.acc; g.beginPath(); g.arc(ex,h*0.14,w*0.014,0,TAU); g.fill();
  // mansard Parisian foreground rooftops & lit golden café windows
  g.fillStyle=P.sil;
  [[0,0.68,0.32],[0.26,0.74,0.22],[0.54,0.72,0.22],[0.72,0.66,0.28]].forEach(function(b){
    g.fillRect(w*b[0],h*b[1],w*b[2],h);
    g.fillStyle='#fde047'; for(var wx=0;wx<2;wx++) g.fillRect(w*(b[0]+0.05+wx*0.09),h*(b[1]+0.06),w*0.04,h*0.06);
    g.fillStyle=P.sil;
  });
}
function drawDailyCliffBonsai(g,w,h,rng,P){
  g.fillStyle=lg(g,0,0,0,h,[[0,P.sky[0]],[0.6,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,h);
  var sx=w*0.66, sy=h*0.32; glow(g,sx,sy,w*0.42,parseCol(P.acc2),0.55); g.fillStyle=P.acc2; g.beginPath(); g.arc(sx,sy,w*0.14,0,TAU); g.fill();
  // cliff ledge & gnarled sculpted pine bonsai
  g.fillStyle=P.sil; g.beginPath(); g.moveTo(0,h); g.lineTo(0,h*0.58); g.lineTo(w*0.44,h*0.62); g.lineTo(w*0.26,h); g.fill();
  g.strokeStyle=P.sil; g.lineWidth=Math.max(5,w*0.04); g.lineCap='round';
  g.beginPath(); g.moveTo(w*0.22,h*0.62); g.bezierCurveTo(w*0.16,h*0.42,w*0.46,h*0.45,w*0.54,h*0.32); g.stroke();
  [[0.52,0.3,0.16],[0.34,0.38,0.12],[0.62,0.4,0.11]].forEach(function(pad){ g.fillStyle=P.water[1]; g.beginPath(); g.ellipse(w*pad[0],h*pad[1],w*pad[2],h*0.045,0,0,TAU); g.fill(); });
  for(var c=0;c<5;c++) cloud(g,w*(0.45+rng()*0.5),h*(0.76+rng()*0.2),w*0.4,h*0.07,[255,255,255],0.55,rng);
}
function drawDailyBottleGalaxy(g,w,h,rng,P){
  var hz=h*0.56;
  g.fillStyle=lg(g,0,0,0,hz,[[0,P.sky[0]],[0.6,P.sky[2]],[1,P.sky[3]]]); g.fillRect(0,0,w,hz+2);
  g.fillStyle=lg(g,0,hz,0,h,[[0,P.water[0]],[1,P.water[1]]]); g.fillRect(0,hz,w,h-hz);
  var cx=w*0.5, cy=h*0.58, bw=w*0.32, bh=h*0.18;
  g.save(); g.translate(cx,cy); g.rotate(-0.18);
  g.fillStyle='rgba(224,242,254,0.22)'; g.strokeStyle='rgba(255,255,255,0.78)'; g.lineWidth=Math.max(2,w*0.009);
  g.beginPath(); g.ellipse(0,0,bw,bh,0,0,TAU); g.fill(); g.stroke();
  g.save(); g.clip();
  g.fillStyle='#090d24'; g.fillRect(-bw,-bh,bw*2,bh*2);
  glow(g,0,0,bw*0.8,parseCol(P.acc),0.7);
  for(var s=0;s<28;s++){ g.fillStyle=s%2?'#fff':P.acc2; g.beginPath(); g.arc((rng()-0.5)*bw*1.5,(rng()-0.5)*bh*1.4,Math.max(1,w*0.005),0,TAU); g.fill(); }
  g.restore();
  g.fillStyle='#92400e'; g.fillRect(bw*0.95,-bh*0.26,bw*0.26,bh*0.52);
  g.restore();
}
var DAILY_STYLES = [
  { name: 'Solar Eclipse', draw: drawDailyEclipse },
  { name: 'Sea Turtle', draw: drawDailyTurtle },
  { name: 'Compass Rose', draw: drawDailyCompassRose },
  { name: 'Dreamcatcher Moon', draw: drawDailyDreamcatcher },
  { name: 'Stargazer Cabin', draw: drawDailyStargazerCabin },
  { name: 'Enchanted Tome', draw: drawDailyEnchantedBook },
  { name: 'Sunken Galleon', draw: drawDailyShipwreck },
  { name: 'Storm Lightning', draw: drawDailyLightning },
  { name: 'Kintsugi Moon', draw: drawDailyKintsugi },
  { name: 'Paris Twilight', draw: drawDailyParisTwilight },
  { name: 'Cliff Bonsai', draw: drawDailyCliffBonsai },
  { name: 'Starlight Bottle', draw: drawDailyBottleGalaxy }
];
function dailySpec(dayIdx) {
  var grids = [{cols:6,rows:7,hide:0.48,amb:2},{cols:7,rows:8,hide:0.50,amb:2},{cols:7,rows:9,hide:0.51,amb:2},{cols:8,rows:9,hide:0.52,amb:2}];
  var N = DAILY_STYLES.length, ep = Math.floor(dayIdx / N), slot = ((dayIdx % N) + N) % N;
  var deck = shuffleDeck(N, 7309 + ep * 4999);
  var si = deck[slot];
  if (slot === 0) {
    var prevDeck = shuffleDeck(N, 7309 + (ep - 1) * 4999);
    if (si === prevDeck[N - 1]) si = (si + 1) % N;
  }
  var gs = grids[Math.abs(dayIdx) % grids.length];
  var shapes = ['chamfer', 'waist', 'diamond', 'arch', 'ring'];
  var shape = (Math.abs(dayIdx) % 3 === 1) ? shapes[Math.floor(Math.abs(dayIdx) / 3) % shapes.length] : 'none';
  return { cols: gs.cols, rows: gs.rows, hide: gs.hide, amb: gs.amb, shape: shape, style: si, title: DAILY_STYLES[si].name };
}
function makeDailyPainting(dayIdx, cols, rows, px) {
  var pw = cols * px, ph = rows * px, c = document.createElement('canvas'); c.width = pw; c.height = ph;
  var g = c.getContext('2d'), rng = mulberry32(dayIdx * 48271 + 13);
  var sp = dailySpec(dayIdx), pal = dailyPalette(dayIdx, rng);
  DAILY_STYLES[sp.style].draw(g, pw, ph, rng, pal);
  painterly(g, pw, ph, rng, (px < 30 ? 0.45 : 1) * 0.55);
  return c;
}
function analyzePainting(c,cols,rows){
  var pw=c.width, ph=c.height, px=pw/cols, d=c.getContext('2d').getImageData(0,0,pw,ph).data, avg=[], disp=[];
  for(var y=0;y<rows;y++) for(var x=0;x<cols;x++){
    var r=0,gg=0,b=0,cnt=0;
    for(var yy=Math.floor(y*px);yy<Math.floor((y+1)*px);yy+=2) for(var xx=Math.floor(x*px);xx<Math.floor((x+1)*px);xx+=2){ var i=(yy*pw+xx)*4; r+=d[i]; gg+=d[i+1]; b+=d[i+2]; cnt++; }
    var a=[r/cnt,gg/cnt,b/cnt]; avg.push(a);
    var hsl=rgb2hsl(a);
    // Keep linked 3D discs vibrant & balanced so white numbers always read crisply
    disp.push(hsl2rgb(hsl[0],clamp(hsl[1]*1.25+0.12,0.38,0.85),clamp(hsl[2],0.24,0.52)));
  }
  var stages=[2,4,8].map(function(k){ var s=document.createElement('canvas'); s.width=cols*k; s.height=rows*k; var sg=s.getContext('2d'); sg.imageSmoothingQuality='high'; sg.drawImage(c,0,0,s.width,s.height); return s; });
  return {avg:avg,disp:disp,stages:stages};
}

/* =====================================================================
   LEVELS
   ===================================================================== */
function levelSpec(L) {
  var sp;
  if (L === 1) sp = { cols: 4, rows: 4, hide: 0.22, amb: 1 };
  else if (L === 2) sp = { cols: 5, rows: 5, hide: 0.36, amb: 1 };
  else if (L === 3) sp = { cols: 6, rows: 6, hide: 0.47, amb: 2 };
  else if (L <= 5) sp = { cols: 6, rows: 7, hide: 0.47, amb: 2 };
  else if (L <= 8) sp = { cols: 7, rows: 8, hide: 0.49, amb: 2 };
  else if (L <= 12) sp = { cols: 7, rows: 9, hide: 0.50, amb: 2 };
  else if (L <= 18) sp = { cols: 8, rows: 9, hide: 0.52, amb: 2 };
  else sp = { cols: 8, rows: 10, hide: Math.min(0.58, 0.52 + (L - 19) * 0.004), amb: (L % 4 === 0 ? 3 : 2) };
  if (L >= 4 && L % 3 === 1) {
    var shapes = ['chamfer', 'waist', 'diamond', 'arch', 'ring'];
    sp.shape = shapes[Math.floor((L - 4) / 3) % shapes.length];
  } else sp.shape = 'none';
  return sp;
}
function makeNode(i, cols, rows, num, hidden) {
  var gx = i % cols, gy = (i / cols) | 0;
  return { i: i, gx: gx, gy: gy, x: gx - (cols - 1) / 2, y: (rows - 1) / 2 - gy, num: num, clue: !hidden, known: !hidden,
    linked: false, order: 0, blueV: 0, delay: 0, bounce: 0, miss: 0, shake: 0, press: 0, hintT: 0, revealT: -9, lastReject: -9,
    spawn: -(gy * 0.07 + gx * 0.045) - 0.12 };
}
function assemble(L, cols, rows, nums, hiddenArr, mask) {
  var nodes = [], G = cols * rows, byNum = new Array(G + 2), H = 0;
  for (var i = 0; i < G; i++) {
    if (nums[i] <= 0) continue;
    var n = makeNode(i, cols, rows, nums[i], hiddenArr[i]);
    nodes.push(n); byNum[n.num] = n; if (hiddenArr[i]) H++;
  }
  nodes.forEach(function (a) {
    a.adj = nodes.filter(function (b) { return b !== a && Math.abs(a.gx - b.gx) <= 1 && Math.abs(a.gy - b.gy) <= 1; });
  });
  var paint = null, paintInfo = null;
  if (L > 0) { paint = makePainting(L, cols, rows, 48); paintInfo = analyzePainting(paint, cols, rows); }
  return { L: L, cols: cols, rows: rows, N: nodes.length, mask: mask || null, nodes: nodes, byNum: byNum, H: H, paint: paint, paintInfo: paintInfo, title: L > 0 ? paintingTitle(L) : '',
    sorted: nodes.slice().sort(function (a, b) { return b.y - a.y || a.x - b.x; }) };
}
function buildLevel(L) {
  var sp = levelSpec(L);
  var pz = makePuzzle(sp.cols, sp.rows, sp, L * 9973 + 17, L);
  return assemble(L, sp.cols, sp.rows, pz.num, pz.hidden, pz.mask);
}
function buildDemo() {
  // 4x4 board mirroring the key art: chain 1..7 in blue, blanks hide 8 and 12
  var grid = [12,13,15,16, 11,10,14,1, 9,7,4,2, 8,5,6,3];
  var hid = grid.map(function (v) { return v === 8 || v === 12; });
  var lv = assemble(0, 4, 4, grid, hid);
  lv.demo = true;
  return lv;
}

/* =====================================================================
   AUDIO (procedural)
   ===================================================================== */
var AC = null, master = null, holdOsc = null, holdGain = null;
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination);
  } catch (e) { AC = null; }
}
function tone(f, t0, dur, type, vol, f2) {
  if (!AC || !save.sound) return;
  var o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.03);
}
var PENTA = [0, 2, 4, 7, 9];
function noteFreq(k) { var o = Math.floor(k / 5), s = PENTA[k % 5]; return 261.63 * Math.pow(2, (s + 12 * Math.min(o, 3)) / 12); }
var sfx = {
  link: function (len) { if (!AC) return; var t = AC.currentTime, f = noteFreq(len - 1); tone(f, t, .32, 'triangle', .26); tone(f * 2, t, .2, 'sine', .08); },
  retract: function () { if (!AC) return; var t = AC.currentTime; tone(520, t, .14, 'sine', .12, 330); },
  guess: function () { if (!AC) return; var t = AC.currentTime; tone(620, t, .12, 'sine', .14, 940); },
  miss: function () { if (!AC) return; var t = AC.currentTime; tone(230, t, .32, 'sawtooth', .13, 80); tone(120, t, .22, 'square', .1, 60); },
  nope: function () { if (!AC) return; var t = AC.currentTime; tone(200, t, .09, 'square', .06, 150); },
  click: function () { if (!AC) return; var t = AC.currentTime; tone(740, t, .08, 'sine', .14, 560); },
  hint: function () { if (!AC) return; var t = AC.currentTime; tone(880, t, .14, 'sine', .14); tone(1320, t + .09, .2, 'sine', .12); },
  pixel: function (i) { if (!AC) return; var t = AC.currentTime; tone(600 + i * 190, t, .12, 'sine', .07); },
  reveal: function () { if (!AC) return; var t = AC.currentTime; [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * .06, .6, 'sine', .07); }); },
  win: function () { if (!AC) return; var t = AC.currentTime; [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { tone(261.63 * Math.pow(2, s / 12), t + i * .085, .5, 'triangle', .2); tone(523.25 * Math.pow(2, s / 12), t + i * .085, .3, 'sine', .07); }); },
  fail: function () { if (!AC) return; var t = AC.currentTime; [392, 330, 247].forEach(function (f, i) { tone(f, t + i * .1, .28, 'triangle', .16); }); },
  rescue: function () { if (!AC) return; var t = AC.currentTime; tone(523.25, t, .14, 'sine', .16); tone(783.99, t + .09, .24, 'triangle', .18); }
};
function startHold(dur) {
  if (!AC || !save.sound) return; stopHold();
  var t = AC.currentTime;
  holdOsc = AC.createOscillator(); holdGain = AC.createGain();
  holdOsc.type = 'sine'; holdOsc.frequency.setValueAtTime(300, t); holdOsc.frequency.exponentialRampToValueAtTime(760, t + dur);
  holdGain.gain.setValueAtTime(0.0001, t); holdGain.gain.exponentialRampToValueAtTime(0.06, t + 0.05);
  holdOsc.connect(holdGain); holdGain.connect(master); holdOsc.start(t);
}
function stopHold() {
  if (!holdOsc) return;
  try { var t = AC.currentTime; holdGain.gain.cancelScheduledValues(t); holdGain.gain.setValueAtTime(Math.max(holdGain.gain.value, 0.0001), t); holdGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); holdOsc.stop(t + 0.08); } catch (e) {}
  holdOsc = null; holdGain = null;
}
function vibe(ms) { if (!save.vib) return; try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

/* =====================================================================
   CANVAS / CAMERA  (true perspective projection of the board plane)
   ===================================================================== */
var cv = $('#cv'), ctx = cv.getContext('2d');
var W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  bgDirty = true; lastSlot = '';
}
var cam = { theta: 40 * Math.PI / 180, D: 12, F: 100, cx: 0, cy: 0 };
function proj(x, y, z) {
  var s = cam.sin !== undefined ? cam.sin : Math.sin(cam.theta), c = cam.cos !== undefined ? cam.cos : Math.cos(cam.theta);
  var d = cam.D + y * s - z * c, k = cam.F / d;
  return [cam.cx + x * k, cam.cy - (y * c + z * s) * k, k];
}
function unproj(sx, sy, z) {
  var s = Math.sin(cam.theta), c = Math.cos(cam.theta);
  var q = (cam.cy - sy) / cam.F;
  var y = (q * (cam.D - z * c) - z * s) / (c - q * s);
  var d = cam.D + y * s - z * c;
  return [(sx - cam.cx) * d / cam.F, y];
}
var BOARD_PAD = 0.52, DISC_R = 0.39, DISC_H = 0.19, MAX_CELL_PX = 104;
function fitCamera(rect, lv) {
  var hx = lv.cols / 2 + BOARD_PAD, hy = lv.rows / 2 + BOARD_PAD;
  var pts = [[-hx,-hy,-.3],[hx,-hy,-.3],[-hx,hy,.12],[hx,hy,.12],[-hx,-hy,.12],[hx,-hy,.12],[-hx,hy,-.3],[hx,hy,-.3]];
  // Balanced 3D perspective: punchier upright angle for taller grids so top rows stay crisp & readable,
  // while smaller boards keep a playful tabletop tilt without ever feeling flat 2D or "sleepy".
  cam.D = 12.5 + Math.max(0, lv.rows - 4) * 0.85;
  var maxDeg = clamp(Math.round(29 - (lv.rows - 4) * 2.0), 17, 28);
  var minDeg = Math.max(15, maxDeg - 4);
  var best = null;
  for (var deg = maxDeg; deg >= minDeg; deg -= 2) {
    var th = deg * Math.PI / 180, s = Math.sin(th), c = Math.cos(th);
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], d = cam.D + p[1] * s - p[2] * c, rx = p[0] / d, ry = -(p[1] * c + p[2] * s) / d;
      if (rx < minX) minX = rx; if (rx > maxX) maxX = rx; if (ry < minY) minY = ry; if (ry > maxY) maxY = ry;
    }
    minY -= 0.22 / cam.D; maxY += 0.14 / cam.D;
    var F = Math.min(rect.w / (maxX - minX), rect.h / (maxY - minY), MAX_CELL_PX * cam.D);
    if (!best || F > best.F * 1.015) {
      best = { th: th, F: F, cx: rect.x + rect.w / 2 - F * (minX + maxX) / 2, cy: rect.y + rect.h / 2 - F * (minY + maxY) / 2 };
    }
  }
  cam.theta = best.th; cam.sin = Math.sin(best.th); cam.cos = Math.cos(best.th); cam.F = best.F; cam.cx = best.cx; cam.cy = best.cy;
}

/* ---------- colour helpers ---------- */
function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgb(c, a) { return a === undefined || a >= 1 ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')' : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
var WHITE = [255, 255, 255], BLACK = [0, 0, 0];
var COL = {
  greyTop: hex('#a9a9b3'), greySide: hex('#6c6c78'),
  blueTop: hex('#2f84ff'), blueSide: hex('#1649b8'),
  redTop: hex('#ff5560'), redSide: hex('#a8232f')
};
var BOARDS = [
  {
    id: 'classic', name: 'Porcelain Studio', price: 0,
    shadow: '#7f84b8', slabBot: hex('#9aa1d2'), slabTop: hex('#d7daf3'),
    rimA: '#ffffff', rimB: '#eef0ff', wall: '#b4bae2',
    floorA: '#dde1f6', floorB: '#eff1fd',
    innerShad: '#c3c8ea', innerShadCol: 'rgba(70,60,150,.5)',
    socket: 'rgba(110,116,185,.12)', rimLine: 'rgba(255,255,255,.9)',
    greyTop: hex('#a9a9b3'), greySide: hex('#6c6c78'),
    numFill: '#ffffff', numShad: 'rgba(10,16,52,.5)',
    blankRing: 'rgba(255,255,255,.28)', candRGB: '255,255,255',
    previewAccent: '#38bdf8', finish: 'none'
  },
  {
    id: 'pond', name: 'Koi Pond', price: 60,
    shadow: '#0c4a6e', slabBot: hex('#0e7490'), slabTop: hex('#67e8f9'),
    rimA: '#ecfeff', rimB: '#a5f3fc', wall: '#22b8cf',
    floorA: '#0e7490', floorB: '#06b6d4',
    innerShad: '#189ab4', innerShadCol: 'rgba(6,40,60,.36)',
    socket: 'rgba(236,254,255,.16)', rimLine: 'rgba(236,254,255,.88)',
    greyTop: hex('#67e8f9'), greySide: hex('#0e7490'),
    numFill: '#083344', numShad: 'rgba(236,254,255,.55)',
    blankRing: 'rgba(236,254,255,.38)', candRGB: '253,224,71',
    previewAccent: '#fb923c', finish: 'pond'
  },
  {
    id: 'obsidian', name: 'Midnight Neon', price: 90,
    shadow: '#090d1a', slabBot: hex('#0f172a'), slabTop: hex('#334155'),
    rimA: '#273549', rimB: '#162033', wall: '#334155',
    floorA: '#0f172a', floorB: '#1e293b',
    innerShad: '#1e293b', innerShadCol: 'rgba(2,6,23,.52)',
    socket: 'rgba(56,189,248,.14)', rimLine: 'rgba(56,189,248,.65)',
    greyTop: hex('#475569'), greySide: hex('#1e293b'),
    numFill: '#e0f2fe', numShad: 'rgba(2,6,23,.85)',
    blankRing: 'rgba(56,189,248,.34)', candRGB: '34,211,238',
    previewAccent: '#22d3ee', finish: 'obsidian'
  },
  {
    id: 'cosmos', name: 'Cosmic Galaxy', price: 130,
    shadow: '#1e1b4b', slabBot: hex('#1e1b4b'), slabTop: hex('#6366f1'),
    rimA: '#312e81', rimB: '#1e1b4b', wall: '#3730a3',
    floorA: '#09091f', floorB: '#1e1b4b',
    innerShad: '#25216e', innerShadCol: 'rgba(6,6,28,.5)',
    socket: 'rgba(165,180,252,.15)', rimLine: 'rgba(165,180,252,.65)',
    greyTop: hex('#6366f1'), greySide: hex('#312e81'),
    numFill: '#eef2ff', numShad: 'rgba(10,10,40,.85)',
    blankRing: 'rgba(199,210,254,.38)', candRGB: '244,114,182',
    previewAccent: '#a855f7', finish: 'cosmos'
  },
  {
    id: 'sakura', name: 'Sakura Blossom', price: 170,
    shadow: '#831843', slabBot: hex('#9d174d'), slabTop: hex('#f9a8d4'),
    rimA: '#fff1f5', rimB: '#fbcfe8', wall: '#d67fa6',
    floorA: '#fce7f3', floorB: '#fff5f7',
    innerShad: '#f3bfd6', innerShadCol: 'rgba(131,24,67,.38)',
    socket: 'rgba(219,39,119,.12)', rimLine: 'rgba(255,255,255,.94)',
    greyTop: hex('#d19cb9'), greySide: hex('#864e6e'),
    numFill: '#ffffff', numShad: 'rgba(80,7,36,.48)',
    blankRing: 'rgba(255,255,255,.42)', candRGB: '236,72,153',
    previewAccent: '#ec4899', finish: 'sakura'
  },
  {
    id: 'xmas', name: "Santa's Night", price: 220,
    shadow: '#7f1d1d', slabBot: hex('#991b1b'), slabTop: hex('#ef4444'),
    rimA: '#ffffff', rimB: '#dbeafe', wall: '#2563eb',
    floorA: '#0b1d3a', floorB: '#16355e',
    innerShad: '#173770', innerShadCol: 'rgba(11,29,58,.46)',
    socket: 'rgba(224,242,254,.16)', rimLine: 'rgba(255,255,255,.92)',
    greyTop: hex('#bae6fd'), greySide: hex('#0284c7'),
    numFill: '#0c4a6e', numShad: 'rgba(255,255,255,.65)',
    blankRing: 'rgba(224,242,254,.42)', candRGB: '253,224,71',
    previewAccent: '#ef4444', finish: 'xmas'
  }
];
function getBoard(id) {
  for (var i = 0; i < BOARDS.length; i++) if (BOARDS[i].id === id) return BOARDS[i];
  return BOARDS[0];
}

/* =====================================================================
   RAINBOW SWIRL BACKGROUND
   ===================================================================== */
var bgc = document.createElement('canvas'), bgx = bgc.getContext('2d');
var bgW = 0, bgH = 0, bgAng = null, bgLog = null, bgImg = null, bgDirty = true, bgT = 0, bgLast = -1;
var PAL = (function () {
  var stops = ['#ffe01a', '#a2f21e', '#2ee86a', '#14d4de', '#3d8bff', '#8f55ff', '#e43dff', '#ff3fa0', '#ff6a3d', '#ffa51a', '#ffe01a'].map(hex);
  var lut = new Uint8Array(256 * 3);
  for (var i = 0; i < 256; i++) {
    var p = i / 255 * (stops.length - 1), a = Math.floor(p), b = Math.min(a + 1, stops.length - 1), f = p - a;
    f = f * f * (3 - 2 * f);
    for (var c = 0; c < 3; c++) lut[i * 3 + c] = stops[a][c] + (stops[b][c] - stops[a][c]) * f;
  }
  return lut;
})();
function setupBG() {
  bgW = 110; bgH = Math.max(80, Math.round(110 * H / Math.max(1, W)));
  if (bgH > 260) bgH = 260;
  bgc.width = bgW; bgc.height = bgH;
  bgAng = new Float32Array(bgW * bgH); bgLog = new Float32Array(bgW * bgH);
  var cx = bgW * 0.5, cy = bgH * 0.46, ref = Math.max(bgH, bgW);
  for (var y = 0; y < bgH; y++) for (var x = 0; x < bgW; x++) {
    var dx = x - cx, dy = y - cy, i = y * bgW + x;
    bgAng[i] = Math.atan2(dy, dx) / TAU;
    bgLog[i] = Math.log(Math.sqrt(dx * dx + dy * dy) / ref + 0.07);
  }
  bgImg = bgx.createImageData(bgW, bgH);
  bgDirty = false; bgLast = -1; bgVig = null;
}
var bgVig = null;
function drawBG(t) {
  if (bgDirty) setupBG();
  if (t - bgLast > 0.045) {
    bgLast = t;
    var d = bgImg.data, tt = t * 0.018, n = bgW * bgH;
    for (var i = 0; i < n; i++) {
      var u = bgAng[i] - bgLog[i] * 0.62 + tt; u -= Math.floor(u);
      var j = ((u * 255) | 0) * 3, o = i * 4;
      d[o] = PAL[j]; d[o + 1] = PAL[j + 1]; d[o + 2] = PAL[j + 2]; d[o + 3] = 255;
    }
    bgx.putImageData(bgImg, 0, 0);
  }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bgc, 0, 0, W, H);
  if (!bgVig) {
    bgVig = ctx.createRadialGradient(W * .5, H * .42, 0, W * .5, H * .42, Math.max(W, H) * .75);
    bgVig.addColorStop(0, 'rgba(255,255,255,.16)'); bgVig.addColorStop(.6, 'rgba(255,255,255,0)'); bgVig.addColorStop(1, 'rgba(60,20,120,.22)');
  }
  ctx.fillStyle = bgVig; ctx.fillRect(0, 0, W, H);
}

/* =====================================================================
   GAME STATE
   ===================================================================== */
var mode = 'title';           // 'title' | 'play'
var level = null, demoLevel = null;
var chain = [], segs = [], ghosts = [], fx = [];
var misses = 0, hints = 0, gameState = 'idle';  // idle | play | won
var drag = false, ptr = { x: 0, y: 0, sx: 0, sy: 0 }, ptrInit = false;
var dwell = { node: null, t: 0 };
var DWELL = 0.34;
var now = 0, idleT = 0, guideT = 0, boardIn = 1, winClock = 0, winShown = false, winSndStage = -1, winRevealSnd = false, winHudHidden = false, runId = 0;
var overlayOpen = false;
var pencil = { x: 0, y: 0, init: false };
var demo = { t: 0, linked: 0 };
var boardCache = null;

/* ---------- link / unlink ---------- */
function addRing(n, color, big) {
  fx.push({ type: 'ring', x: n.x, y: n.y, t: 0, dur: big ? .7 : .5, color: color || '255,255,255', r1: big ? 1.5 : 1.0 });
}
function addSparks(n, col, count) {
  var p = proj(n.x, n.y, DISC_H + .1);
  for (var i = 0; i < count; i++) {
    var a = Math.random() * TAU, sp = 60 + Math.random() * 110;
    fx.push({ type: 'spark', x: p[0], y: p[1], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, t: 0, dur: .45 + Math.random() * .3, c: col, s: 2 + Math.random() * 3 });
  }
}
function spawnLinkFx(n, spCol) {
  var cStr = (spCol[0] | 0) + ',' + (spCol[1] | 0) + ',' + (spCol[2] | 0);
  var tid = getTool(save.tool).id;
  if (tid === 'wand') {
    addRing(n, '253,224,71', true); addRing(n, cStr);
    addSparks(n, '253,224,71', 8);
    var pt = proj(n.x, n.y, DISC_H + .12);
    for (var s = 0; s < 3; s++) {
      var a = s / 3 * TAU + Math.random();
      fx.push({ type: 'twinkle', x: pt[0] + Math.cos(a) * DISC_R * pt[2] * .75, y: pt[1] + Math.sin(a) * DISC_R * pt[2] * .55, t: -s * .05, dur: .55, s: DISC_R * pt[2] * .28 });
    }
  } else if (tid === 'neon') {
    addRing(n, '34,211,238', true);
    fx.push({ type: 'ring', x: n.x, y: n.y, t: -.06, dur: .52, color: '232,121,249', r1: 1.25 });
    addSparks(n, '34,211,238', 7); addSparks(n, '232,121,249', 4);
  } else if (tid === 'brush') {
    addRing(n, cStr);
    var bp = proj(n.x, n.y, DISC_H + .1);
    for (var b = 0; b < 11; b++) {
      var ba = Math.random() * TAU, bsp = 45 + Math.random() * 130;
      fx.push({ type: 'spark', x: bp[0], y: bp[1], vx: Math.cos(ba) * bsp, vy: Math.sin(ba) * bsp - 35, t: 0, dur: .42 + Math.random() * .28, c: cStr, s: 2.2 + Math.random() * 4.4 });
    }
  } else if (tid === 'pen') {
    addRing(n, cStr);
    fx.push({ type: 'ring', x: n.x, y: n.y, t: 0, dur: .55, color: '251,191,36', r1: 1.22 });
    addSparks(n, '253,224,71', 7);
  } else if (tid === 'quill') {
    addRing(n, '56,189,248', true);
    fx.push({ type: 'ring', x: n.x, y: n.y, t: -.05, dur: .55, color: '251,191,36', r1: 1.15 });
    var qp = proj(n.x, n.y, DISC_H + .1);
    for (var q = 0; q < 8; q++) {
      var qa = Math.random() * TAU, qsp = 35 + Math.random() * 75;
      fx.push({ type: 'spark', x: qp[0], y: qp[1], vx: Math.cos(qa) * qsp, vy: Math.sin(qa) * qsp - 75, t: 0, dur: .55 + Math.random() * .25, c: q % 2 ? '186,230,253' : '253,230,138', s: 2 + Math.random() * 2.5 });
    }
  } else {
    addRing(n, cStr); addSparks(n, cStr, 6);
  }
  if (getBoard(save.board).finish === 'pond') {
    fx.push({ type: 'ring', x: n.x, y: n.y, t: -.04, dur: .72, color: '224,242,254', r1: 1.48 });
  }
}
function link(n, silent) {
  var prev = chain[chain.length - 1];
  var wasKnown = n.known;
  chain.push(n); n.linked = true; n.known = true; n.order = chain.length; n.delay = 0; n.bounce = 1;
  if (!wasKnown) n.revealT = now;
  if (prev) segs.push({ a: prev, b: n, p: 0 });
  var spCol = (mode === 'play' && level && level.paintInfo) ? level.paintInfo.disp[n.i] : [120,190,255];
  spawnLinkFx(n, spCol);
  if (!silent) { sfx.link(chain.length); vibe(8); }
  idleT = 0;
  refreshKnown();
  if (mode === 'play' && level && chain.length === level.N && gameState === 'play') onWin();
}
function dropHead(delay, silent) {
  var n = chain.pop();
  if (!n) return;
  n.linked = false; n.delay = delay || 0;
  for (var i = segs.length - 1; i >= 0; i--) if (segs[i].b === n) { var sg = segs.splice(i, 1)[0]; sg.delay = delay || 0; ghosts.push(sg); break; }
  if (!silent) sfx.retract();
}
function truncateTo(len) {
  var cnt = 0, total = chain.length - len;
  while (chain.length > len) { dropHead(cnt * 0.03, cnt > 0); cnt++; }
  if (total > 0) refreshKnown();
}
function retract() { dropHead(0); refreshKnown(); }

function clearDwell() {
  if (dwell.node) { dwell.node = null; dwell.t = 0; stopHold(); }
}
function resolveGuess(n) {
  clearDwell(); n.press = 0;
  if (n.num === chain.length + 1) { sfx.guess(); link(n); }
  else onMiss(n);
}
function onMiss(n) {
  n.known = true; n.revealT = now; n.miss = 1; n.shake = 1; n.press = 0;
  misses++; lives = Math.max(0, lives - 1); sfx.miss(); vibe(45);
  addRing(n, '255,90,100', true);
  refreshKnown(); updateHearts();
  if (lives <= 0) {
    drag = false; clearDwell();
    setTimeout(function () { if (mode === 'play' && gameState === 'play' && lives <= 0) openFailOverlay(); }, 280);
    return;
  }
  if (!level.daily && level.L <= 3 && !sessionTips.miss) { sessionTips.miss = 1; setTip('Careful! Wrong guesses cost a heart. Use revealed numbers to deduce the rest.', 4200); }
}
function hintsEnabled() { return !!(level && (level.daily || level.L >= 3)); }
function useHint() {
  if (mode !== 'play' || gameState !== 'play' || overlayOpen || !hintsEnabled()) return;
  initAudio();
  var k0 = chain.length + 1; if (k0 > level.N) return;
  var target = null;
  for (var k = k0; k <= level.N; k++) {
    var cand = level.byNum[k];
    if (cand && !cand.known) { target = cand; break; }
  }
  if (!target) {
    level.byNum[k0].hintT = 2.4; sfx.hint(); idleT = 0;
    return;
  }
  if (hintsLeft <= 0) { sfx.nope(); setTip('No hints left on this level!', 2200); return; }
  target.known = true; target.revealT = now; hints++; hintsLeft--;
  refreshKnown(); updateHearts();
  target.hintT = 2.4; sfx.hint(); idleT = 0;
}

/* ---------- input ---------- */
function nodeAt(x, y, rad) {
  var best = null, bd = rad * rad, ns = level.nodes;
  for (var i = 0; i < ns.length; i++) {
    var dx = ns[i].x - x, dy = ns[i].y - y, d = dx * dx + dy * dy;
    if (d <= bd) { bd = d; best = ns[i]; }
  }
  return best;
}
function isAdj(a, b) { return a !== b && Math.abs(a.gx - b.gx) <= 1 && Math.abs(a.gy - b.gy) <= 1; }
function setPtr(e) {
  var introOff = (mode === 'play' && boardIn < 1) ? (1 - easeOut(boardIn)) * 40 : 0;
  ptr.sx = e.clientX; ptr.sy = e.clientY - introOff;
  var p = unproj(ptr.sx, ptr.sy, DISC_H);
  ptr.x = p[0]; ptr.y = p[1]; ptrInit = true;
}
function checkLink() {
  var head = chain[chain.length - 1];
  if (!head) return;
  var n = nodeAt(ptr.x, ptr.y, 0.38);
  if (!n || n === head) return;
  if (n.linked) { if (chain.length >= 2 && n === chain[chain.length - 2]) retract(); return; }
  if (!isAdj(head, n)) return;
  if (n.known) {
    if (n.num === chain.length + 1) link(n);
    else if (now - n.lastReject > .7) { n.lastReject = now; n.shake = .7; sfx.nope(); }
  }
}
function pressAt() {
  var n = nodeAt(ptr.x, ptr.y, 0.58);
  idleT = 0;
  if (!n) return;
  if (chain.length === 0) {
    if (n.num === 1) { link(n); drag = true; }
    else { var one = level.byNum[1]; one.hintT = 1.2; one.shake = .6; sfx.nope(); setTip('Every chain starts at the disc marked 1.', 2600); }
    return;
  }
  if (n.linked) {
    var idx = chain.indexOf(n);
    if (idx < chain.length - 1) truncateTo(idx + 1);
    drag = true;
    return;
  }
  var head = chain[chain.length - 1];
  if (head && isAdj(head, n) && n.known) {
    if (n.num === chain.length + 1) { link(n); drag = true; }
    else if (now - n.lastReject > .35) { n.lastReject = now; n.shake = .7; sfx.nope(); }
  }
}
function onDown(e) {
  initAudio();
  if (mode !== 'play' || gameState !== 'play' || overlayOpen || !level) return;
  e.preventDefault();
  try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  setPtr(e); pressAt();
}
function onMove(e) {
  if (!drag || gameState !== 'play') {
    if (mode === 'play' && gameState === 'play' && !overlayOpen && level) {
      setPtr(e);
      cv.style.cursor = nodeAt(ptr.x, ptr.y, 0.58) ? 'pointer' : 'default';
    } else if (cv.style.cursor !== 'default') {
      cv.style.cursor = 'default';
    }
    return;
  }
  cv.style.cursor = 'grabbing';
  var ox = ptr.x, oy = ptr.y;
  setPtr(e);
  var dist = Math.hypot(ptr.x - ox, ptr.y - oy), steps = Math.max(1, Math.ceil(dist / 0.12));
  var tx = ptr.x, ty = ptr.y;
  for (var i = 1; i <= steps; i++) {
    ptr.x = lerp(ox, tx, i / steps); ptr.y = lerp(oy, ty, i / steps);
    checkLink();
  }
  ptr.x = tx; ptr.y = ty;
}
function onUp() {
  drag = false; clearDwell();
  cv.style.cursor = (mode === 'play' && gameState === 'play' && !overlayOpen && level && nodeAt(ptr.x, ptr.y, 0.58)) ? 'pointer' : 'default';
}
cv.addEventListener('pointerdown', onDown);
cv.addEventListener('pointermove', onMove);
cv.addEventListener('pointerup', onUp);
cv.addEventListener('pointercancel', onUp);
cv.addEventListener('lostpointercapture', onUp);
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

/* =====================================================================
   WIN
   ===================================================================== */
function onWin() {
  var rid = runId;
  gameState = 'won'; drag = false; clearDwell(); winClock = 0; winShown = false; cv.style.cursor = 'default';
  if (level.daily) {
    var dDone = save.daily.lastDate === level.dailyKey;
    lastEarnedCoins = dDone ? 15 : (25 + lives * 10);
    save.coins = (save.coins | 0) + lastEarnedCoins;
    if (!dDone) {
      save.daily.streak = (save.daily.lastDate === level.dailyPrevKey) ? (save.daily.streak | 0) + 1 : 1;
      save.daily.lastDate = level.dailyKey;
      save.daily.total = (save.daily.total | 0) + 1;
    }
    persist();
    updateDailyBtn();
  } else {
    var isNew = level.L >= save.unlocked;
    lastEarnedCoins = isNew ? (15 + lives * 7) : 8;
    save.coins = (save.coins | 0) + lastEarnedCoins;
    if (level.L + 1 > save.unlocked) save.unlocked = level.L + 1;
    persist();
  }
  setTimeout(function () { if (runId === rid) { sfx.win(); vibe([30, 40, 60]); } }, 150);
  for (var i = 0; i < 150; i++) {
    var ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = 380 + Math.random() * 620;
    var hue = Math.floor(Math.random() * 360);
    fx.push({ type: 'conf', x: W * (.25 + Math.random() * .5), y: H * .55, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, rot: Math.random() * TAU, vr: (Math.random() - .5) * 14,
      w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, c: 'hsl(' + hue + ',95%,60%)', t: 0, dur: 2.6 + Math.random() * 1.2 });
  }
  setTip('', 0);
}

function renderWinArt() {
  if (!level) return;
  var art = level.daily ? makeDailyPainting(level.dailyIdx, level.cols, level.rows, 64) : makePainting(level.L, level.cols, level.rows, 64);
  var frame = $('#winArtFrame'), cvA = $('#winArtCv');
  frame.style.aspectRatio = level.cols + ' / ' + level.rows;
  cvA.width = art.width; cvA.height = art.height;
  $('#winArtTitle').textContent = level.daily ? (level.title + '  ·  Daily ' + level.dailyLabel) : (level.title + '  ·  Level ' + level.L);
  var ctxA = cvA.getContext('2d');
  ctxA.imageSmoothingEnabled = true; ctxA.imageSmoothingQuality = 'high';
  ctxA.clearRect(0, 0, cvA.width, cvA.height);
  ctxA.drawImage(art, 0, 0);
}
function openZoom(canvas, caption) {
  var z = $('#zcv'); z.width = canvas.width; z.height = canvas.height;
  z.style.aspectRatio = canvas.width + ' / ' + canvas.height;
  z.getContext('2d').drawImage(canvas, 0, 0);
  $('#zcap').textContent = caption;
  openOverlay('zoomOv');
}
var galLimit = 60;
function renderGalleryGrid() {
  var grid = $('#ggrid'); grid.innerHTML = '';
  var done = Math.max(0, save.unlocked - 1);
  $('#galSub').textContent = done ? (done + ' Painting' + (done === 1 ? '' : 's') + ' Unlocked') : 'Unlocked artworks appear here as you play';
  if (!done) {
    grid.style.display = 'block';
    grid.innerHTML = '<div class="gempty">Complete Level 1 to unlock your first painting!</div>';
  } else {
    grid.style.display = 'grid';
    var from = Math.max(1, done - galLimit + 1);
    for (var n = done; n >= from; n--) {
      (function (n) {
        var sp = levelSpec(n), b = document.createElement('button'), th = makePainting(n, sp.cols, sp.rows, 36);
        b.appendChild(th); var num = document.createElement('span'); num.textContent = n; b.appendChild(num);
        b.addEventListener('click', function () { sfx.click(); openZoom(makePainting(n, sp.cols, sp.rows, Math.round(480 / Math.max(sp.cols, sp.rows))), paintingTitle(n) + '  ·  Level ' + n); });
        grid.appendChild(b);
      })(n);
    }
    if (from > 1) {
      var mb = document.createElement('button'); mb.id = 'galMore'; mb.textContent = 'Show Earlier Paintings (' + (from - 1) + ' more)';
      mb.addEventListener('click', function () { sfx.click(); galLimit += 60; renderGalleryGrid(); });
      grid.appendChild(mb);
    }
  }
}
function openGallery() {
  galLimit = 60;
  renderGalleryGrid();
  openOverlay('galOv');
}
function openDailyShowcase(m) {
  if (!save.daily || save.daily.lastDate !== m.key) { startDaily(false); return; }
  var sp = dailySpec(m.idx), art = makeDailyPainting(m.idx, sp.cols, sp.rows, 64);
  var frame = $('#dArtFrame'), cvA = $('#dArtCv');
  frame.style.aspectRatio = sp.cols + ' / ' + sp.rows;
  cvA.width = art.width; cvA.height = art.height;
  var ctxA = cvA.getContext('2d'); ctxA.imageSmoothingEnabled = true; ctxA.imageSmoothingQuality = 'high';
  ctxA.clearRect(0, 0, cvA.width, cvA.height); ctxA.drawImage(art, 0, 0);
  $('#dArtTitle').textContent = sp.title + '  ·  ' + m.label;
  $('#dStreak').textContent = save.daily.streak || 1;
  $('#dCount').textContent = save.daily.total || 1;
  openOverlay('dailyOv');
}
var shopTab = 'tools';
var shopCanvases = [];
function drawKoiFish(g, x, y, ang, sc, tm, styleIdx, alpha) {
  var a = alpha === undefined ? 1 : alpha;
  var ph = (tm || 0) * (6.2 + (styleIdx % 2) * 1.1) + styleIdx * 2.3;
  var w1 = Math.sin(ph) * sc * 0.08, w2 = Math.sin(ph - 1.0) * sc * 0.14, w3 = Math.sin(ph - 2.0) * sc * 0.22;
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  if (a < 1) g.globalAlpha *= a;
  // soft underwater shadow
  g.fillStyle = 'rgba(4,28,44,.28)';
  g.beginPath(); g.ellipse(0, sc * 0.14, sc * 0.42, sc * 0.16, 0, 0, TAU); g.fill();
  // flowing translucent pectoral fins
  var finCol = styleIdx === 1 ? 'rgba(254,240,138,.58)' : 'rgba(255,255,255,.62)';
  g.fillStyle = finCol;
  for (var s = -1; s <= 1; s += 2) {
    var flap = Math.sin(ph * 0.5 + (s > 0 ? 0 : 0.4)) * 0.16;
    g.save(); g.translate(sc * 0.08, s * sc * 0.11); g.rotate(s * (0.68 + flap));
    g.beginPath(); g.ellipse(0, s * sc * 0.11, sc * 0.085, sc * 0.17, 0, 0, TAU); g.fill();
    g.restore();
  }
  // forked flowing veil-tail fin (special visitors get extra-long flowing fins)
  var tailL = styleIdx >= 3 ? 0.72 : 0.62;
  g.fillStyle = styleIdx === 1 ? 'rgba(251,191,36,.72)'
    : styleIdx === 3 ? 'rgba(186,230,253,.82)'
    : styleIdx === 4 ? 'rgba(253,224,71,.78)'
    : styleIdx === 5 ? 'rgba(167,243,208,.80)'
    : 'rgba(255,237,213,.76)';
  g.beginPath();
  g.moveTo(-sc * 0.30, w2);
  g.quadraticCurveTo(-sc * 0.50, w3 - sc * 0.20, -sc * tailL, w3 - sc * 0.16);
  g.quadraticCurveTo(-sc * 0.48, w3, -sc * tailL, w3 + sc * 0.16);
  g.quadraticCurveTo(-sc * 0.50, w3 + sc * 0.20, -sc * 0.30, w2);
  g.closePath(); g.fill();
  // articulated teardrop Koi body (S-curve spine)
  var baseCol = styleIdx === 1 ? '#fbbf24'
    : styleIdx === 3 ? '#f8fafc'
    : styleIdx === 4 ? '#dc2626'
    : styleIdx === 5 ? '#34d399'
    : '#fff7ed';
  g.fillStyle = baseCol;
  g.beginPath();
  g.moveTo(sc * 0.36, 0);
  g.bezierCurveTo(sc * 0.32, -sc * 0.19, sc * 0.02, -sc * 0.18 + w1, -sc * 0.32, w2 - sc * 0.03);
  g.lineTo(-sc * 0.32, w2 + sc * 0.03);
  g.bezierCurveTo(sc * 0.02, sc * 0.18 + w1, sc * 0.32, sc * 0.19, sc * 0.36, 0);
  g.closePath(); g.fill();
  // Koi dorsal markings (3 core styles + 3 rare visitor styles)
  if (styleIdx === 1) {
    g.fillStyle = '#f59e0b';
    g.beginPath(); g.ellipse(sc * 0.10, w1 * 0.4, sc * 0.16, sc * 0.09, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,251,235,.72)';
    g.beginPath(); g.ellipse(-sc * 0.06, w1 * 0.8, sc * 0.09, sc * 0.04, 0, 0, TAU); g.fill();
  } else if (styleIdx === 3) {
    // Platinum Dragon: violet-blue metallic crown & dorsal scales
    g.fillStyle = '#6366f1';
    g.beginPath(); g.ellipse(sc * 0.14, 0, sc * 0.12, sc * 0.09, 0, 0, TAU); g.fill();
    g.fillStyle = '#38bdf8';
    g.beginPath(); g.ellipse(-sc * 0.08, w1, sc * 0.11, sc * 0.06, 0, 0, TAU); g.fill();
  } else if (styleIdx === 4) {
    // Crimson Emperor: ink-black & gold spots over ruby body
    g.fillStyle = '#1e293b';
    g.beginPath(); g.ellipse(sc * 0.10, -sc * 0.03, sc * 0.10, sc * 0.075, 0.2, 0, TAU); g.fill();
    g.fillStyle = '#fde047';
    g.beginPath(); g.arc(-sc * 0.09, w1, sc * 0.055, 0, TAU); g.fill();
  } else if (styleIdx === 5) {
    // Emerald Jade: teal-cyan dorsal spots & pearlescent shimmer
    g.fillStyle = '#0d9488';
    g.beginPath(); g.ellipse(sc * 0.12, -sc * 0.02, sc * 0.12, sc * 0.08, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(236,253,245,.85)';
    g.beginPath(); g.ellipse(-sc * 0.08, w1, sc * 0.09, sc * 0.045, 0, 0, TAU); g.fill();
  } else {
    g.fillStyle = '#ea580c';
    g.beginPath(); g.ellipse(sc * 0.16, -sc * 0.02, sc * 0.11, sc * 0.085, 0.2, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-sc * 0.08, w1 + sc * 0.01, sc * 0.10, sc * 0.065, -0.15, 0, TAU); g.fill();
    if (styleIdx === 2) {
      g.fillStyle = '#1e293b';
      g.beginPath(); g.arc(sc * 0.03, sc * 0.04 + w1 * 0.5, sc * 0.038, 0, TAU); g.fill();
    }
  }
  // subtle dorsal fin ridge + tiny dark eyes
  g.strokeStyle = styleIdx === 1 ? 'rgba(255,251,235,.65)' : 'rgba(255,255,255,.8)';
  g.lineWidth = Math.max(1, sc * 0.025); g.lineCap = 'round';
  g.beginPath(); g.moveTo(sc * 0.10, w1 * 0.3); g.quadraticCurveTo(-sc * 0.04, w1, -sc * 0.18, w2 * 0.8); g.stroke();
  g.fillStyle = '#0f172a';
  g.beginPath(); g.arc(sc * 0.27, -sc * 0.065, Math.max(0.8, sc * 0.026), 0, TAU);
  g.arc(sc * 0.27, sc * 0.065, Math.max(0.8, sc * 0.026), 0, TAU); g.fill();
  g.restore();
}
function drawPondFrog(g, x, y, ang, sc, hopP, tm, alpha, landP) {
  var a = alpha === undefined ? 1 : alpha, hp = hopP || 0, lp = landP || 0;
  var t = tm || 0;
  var croak = hp > 0.05 ? 0 : Math.max(0, Math.sin(t * 2.8)) * 0.16;
  var blink = hp > 0.05 ? 0 : (Math.sin(t * 1.7) > 0.96 ? 1 : 0);
  var legP = hp;
  // subtle squash on landing
  var sqX = 1 + hp * 0.16 + lp * 0.14, sqY = 1 + hp * 0.14 - lp * 0.10;
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  if (a < 1) g.globalAlpha *= a;
  // dynamic shadow (shifts & softens with leap height)
  g.fillStyle = 'rgba(4,28,44,' + (0.36 - hp * 0.18).toFixed(2) + ')';
  g.beginPath(); g.ellipse(-hp * sc * 0.10, sc * (0.11 + hp * 0.34), sc * (0.38 + hp * 0.09), sc * (0.30 + hp * 0.06), 0, 0, TAU); g.fill();
  g.scale(sqX, sqY);
  // sculpted hind thighs + webbed feet (tucked when seated, kicking in jump)
  for (var s = -1; s <= 1; s += 2) {
    g.fillStyle = '#15803d';
    g.beginPath();
    g.ellipse(-sc * (0.14 + legP * 0.14), s * sc * (0.20 - legP * 0.05), sc * (0.15 + legP * 0.06), sc * 0.085, s * (0.45 - legP * 0.65), 0, TAU);
    g.fill();
    var fx0 = -sc * (0.18 + legP * 0.36), fy0 = s * sc * (0.26 - legP * 0.12);
    g.fillStyle = '#22c55e';
    g.beginPath();
    g.ellipse(fx0, fy0, sc * (0.11 + legP * 0.05), sc * 0.055, s * (-0.35 + legP * 0.25), 0, TAU);
    g.fill();
    g.fillStyle = '#16a34a';
    g.beginPath();
    g.moveTo(fx0 + sc * 0.04, fy0);
    g.lineTo(fx0 - sc * (0.06 + legP * 0.12), fy0 + s * sc * 0.09);
    g.lineTo(fx0 - sc * (0.09 + legP * 0.14), fy0 + s * sc * 0.01);
    g.lineTo(fx0 - sc * (0.05 + legP * 0.11), fy0 - s * sc * 0.06);
    g.closePath(); g.fill();
  }
  // cute front arms & little toes
  for (var s2 = -1; s2 <= 1; s2 += 2) {
    g.fillStyle = '#16a34a';
    g.beginPath(); g.ellipse(sc * (0.18 + hp * 0.06), s2 * sc * 0.19, sc * 0.11, sc * 0.052, s2 * 0.55, 0, TAU); g.fill();
    g.fillStyle = '#4ade80';
    g.beginPath(); g.arc(sc * (0.26 + hp * 0.08), s2 * sc * 0.22, sc * 0.045, 0, TAU); g.fill();
  }
  // inflating croak throat sac peek at front
  if (croak > 0.02) {
    g.fillStyle = 'rgba(217,249,157,.88)';
    g.beginPath(); g.ellipse(sc * 0.24, 0, sc * (0.11 + croak * 0.45), sc * (0.14 + croak * 0.42), 0, 0, TAU); g.fill();
  }
  // plump 3D-shaded frog torso & broad rounded head
  var bg = g.createRadialGradient(sc * 0.06, -sc * 0.05, sc * 0.03, 0, 0, sc * 0.34);
  bg.addColorStop(0, '#86efac'); bg.addColorStop(0.45, '#22c55e'); bg.addColorStop(1, '#15803d');
  g.fillStyle = bg;
  g.beginPath(); g.ellipse(0, 0, sc * (0.29 + croak * 0.12), sc * (0.23 + croak * 0.1), 0, 0, TAU); g.fill();
  // dorsal highlight ridge + cute darker-green frog spots
  g.fillStyle = 'rgba(187,247,208,.45)';
  g.beginPath(); g.ellipse(-sc * 0.02, 0, sc * 0.16, sc * 0.075, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(20,83,45,.42)';
  g.beginPath(); g.arc(-sc * 0.08, -sc * 0.09, sc * 0.042, 0, TAU);
  g.arc(-sc * 0.12, sc * 0.08, sc * 0.036, 0, TAU);
  g.arc(-sc * 0.01, sc * 0.11, sc * 0.028, 0, TAU); g.fill();
  // cute rosy cheek blushes
  g.fillStyle = 'rgba(244,114,182,.38)';
  g.beginPath(); g.arc(sc * 0.15, -sc * 0.15, sc * 0.042, 0, TAU); g.arc(sc * 0.15, sc * 0.15, sc * 0.042, 0, TAU); g.fill();
  // expressive raised frog eye domes with specular catchlights
  for (var e = -1; e <= 1; e += 2) {
    var ex = sc * 0.18, ey = e * sc * 0.125;
    g.fillStyle = '#16a34a'; g.beginPath(); g.arc(ex, ey, sc * 0.095, 0, TAU); g.fill();
    if (blink) {
      g.strokeStyle = '#14532d'; g.lineWidth = Math.max(1, sc * 0.028);
      g.beginPath(); g.moveTo(ex - sc * 0.04, ey); g.lineTo(ex + sc * 0.05, ey); g.stroke();
    } else {
      g.fillStyle = '#fef9c3'; g.beginPath(); g.arc(ex + sc * 0.01, ey, sc * 0.072, 0, TAU); g.fill();
      g.fillStyle = '#0f172a'; g.beginPath(); g.arc(ex + sc * 0.025, ey, sc * 0.044, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex + sc * 0.04, ey - sc * 0.016, sc * 0.017, 0, TAU); g.fill();
    }
  }
  g.restore();
}
function drawGalaxyDecor(g, cx, cy, rad, plx, ply, pr, tm, box) {
  function srG(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
  var bx = box[0], by = box[1], bw = box[2], bh = box[3];
  g.save();
  // 1. Seamless rotating Spiral Galaxy with luminous galactic nucleus & star-cloud wisps
  var cg = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
  cg.addColorStop(0, 'rgba(255,250,235,.48)');
  cg.addColorStop(0.16, 'rgba(245,208,254,.36)');
  cg.addColorStop(0.45, 'rgba(147,51,234,.20)');
  cg.addColorStop(0.75, 'rgba(56,189,248,.09)');
  cg.addColorStop(1, 'rgba(9,9,31,0)');
  g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, rad, 0, TAU); g.fill();
  for (var arm = 0; arm < 2; arm++) {
    for (var s = 1; s <= 12; s++) {
      var u = s / 12, a = tm * 0.13 + arm * Math.PI + u * 3.0, r = u * rad * 0.90;
      var sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r * 0.66;
      var puff = rad * (0.26 - u * 0.14);
      g.fillStyle = arm ? 'rgba(56,189,248,' + (0.095 * (1 - u * 0.55)).toFixed(3) + ')' : 'rgba(216,180,254,' + (0.11 * (1 - u * 0.55)).toFixed(3) + ')';
      g.beginPath(); g.arc(sx, sy, puff, 0, TAU); g.fill();
      if (s % 3 === 0) {
        g.fillStyle = 'rgba(255,255,255,' + (0.48 * (1 - u * 0.4)).toFixed(2) + ')';
        g.beginPath(); g.arc(sx + Math.cos(a * 2) * puff * 0.3, sy + Math.sin(a * 2) * puff * 0.3, Math.max(0.7, pr * 0.10), 0, TAU); g.fill();
      }
    }
  }
  // 2. Constellation lines + 4-point twinkling stars + drifting stardust
  var anchors = [[0.14, 0.24], [0.28, 0.16], [0.42, 0.30], [0.22, 0.72], [0.40, 0.80], [0.76, 0.74]];
  g.strokeStyle = 'rgba(165,180,252,.18)'; g.lineWidth = Math.max(0.8, pr * 0.12);
  g.beginPath();
  g.moveTo(bx + bw * anchors[0][0], by + bh * anchors[0][1]);
  g.lineTo(bx + bw * anchors[1][0], by + bh * anchors[1][1]);
  g.lineTo(bx + bw * anchors[2][0], by + bh * anchors[2][1]);
  g.moveTo(bx + bw * anchors[3][0], by + bh * anchors[3][1]);
  g.lineTo(bx + bw * anchors[4][0], by + bh * anchors[4][1]);
  g.stroke();
  var starCols = ['255,255,255', '125,211,252', '253,224,71'];
  for (var st = 0; st < 14; st++) {
    var px0 = bx + bw * (0.08 + srG(st * 19.3) * 0.84), py0 = by + bh * (0.08 + srG(st * 31.7) * 0.84);
    var pulse = 0.28 + 0.72 * Math.max(0, Math.sin(tm * 2.5 + st * 1.6));
    g.fillStyle = 'rgba(' + starCols[st % 3] + ',' + pulse.toFixed(2) + ')';
    if (st % 3 === 0) {
      var ds = pr * (0.44 + 0.26 * pulse);
      g.beginPath();
      g.moveTo(px0, py0 - ds); g.quadraticCurveTo(px0, py0, px0 + ds, py0);
      g.quadraticCurveTo(px0, py0, px0, py0 + ds); g.quadraticCurveTo(px0, py0, px0 - ds, py0);
      g.quadraticCurveTo(px0, py0, px0, py0 - ds); g.fill();
    } else {
      g.beginPath(); g.arc(px0, py0, Math.max(0.9, pr * 0.14), 0, TAU); g.fill();
    }
  }
  // drifting stardust motes
  for (var dm = 0; dm < 7; dm++) {
    var dPh = tm * (0.06 + dm * 0.01) + dm * 0.19, dCyc = Math.floor(dPh), dU = dPh - dCyc;
    var dx = bx + bw * clamp(srG(dCyc * 13.1 + dm) + Math.cos(srG(dCyc * 29 + dm) * TAU) * 0.22 * dU, 0.05, 0.95);
    var dy = by + bh * clamp(srG(dCyc * 41.7 + dm) + Math.sin(srG(dCyc * 29 + dm) * TAU) * 0.22 * dU, 0.05, 0.95);
    g.fillStyle = 'rgba(224,231,255,' + (Math.sin(dU * Math.PI) * 0.56).toFixed(2) + ')';
    g.beginPath(); g.arc(dx, dy, Math.max(0.8, pr * 0.11), 0, TAU); g.fill();
  }
  // distant soft teal crescent mini-planet in opposite bottom-left corner
  var mpX = bx + bw * 0.16, mpY = by + bh * 0.80, mpR = pr * 0.62;
  var mpg0 = g.createRadialGradient(mpX - mpR * 0.4, mpY - mpR * 0.4, 0, mpX, mpY, mpR * 1.4);
  mpg0.addColorStop(0, 'rgba(103,232,249,.65)'); mpg0.addColorStop(0.65, 'rgba(14,116,144,.45)'); mpg0.addColorStop(1, 'rgba(9,9,31,0)');
  g.fillStyle = mpg0; g.beginPath(); g.arc(mpX, mpY, mpR, 0, TAU); g.fill();
  // 3. 3D Double-Ringed Planet + atmospheric halo + orbiting moon
  var ahg = g.createRadialGradient(plx, ply, pr * 0.6, plx, ply, pr * 1.6);
  ahg.addColorStop(0, 'rgba(192,132,252,.30)'); ahg.addColorStop(1, 'rgba(168,85,247,0)');
  g.fillStyle = ahg; g.beginPath(); g.arc(plx, ply, pr * 1.6, 0, TAU); g.fill();
  var mAng = tm * 0.9, mFront = Math.sin(mAng) >= 0;
  var mx = plx + Math.cos(mAng) * pr * 2.15, my = ply + Math.sin(mAng) * pr * 0.72;
  function drawMoon() {
    g.fillStyle = '#e0e7ff'; g.beginPath(); g.arc(mx, my, pr * 0.25, 0, TAU); g.fill();
    g.fillStyle = 'rgba(49,46,129,.45)'; g.beginPath(); g.arc(mx + pr * 0.06, my + pr * 0.04, pr * 0.18, 0, TAU); g.fill();
  }
  if (!mFront) drawMoon();
  g.strokeStyle = 'rgba(253,224,71,.52)'; g.lineWidth = Math.max(1.1, pr * 0.18);
  g.beginPath(); g.ellipse(plx, ply, pr * 1.56, pr * 0.42, -0.34, Math.PI, TAU); g.stroke();
  g.strokeStyle = 'rgba(125,211,252,.42)'; g.lineWidth = Math.max(0.9, pr * 0.12);
  g.beginPath(); g.ellipse(plx, ply, pr * 1.92, pr * 0.54, -0.34, Math.PI, TAU); g.stroke();
  var pg = g.createRadialGradient(plx - pr * 0.35, ply - pr * 0.35, pr * 0.08, plx, ply, pr);
  pg.addColorStop(0, '#f5d0fe'); pg.addColorStop(0.5, '#a855f7'); pg.addColorStop(1, '#2e1065');
  g.fillStyle = pg; g.beginPath(); g.arc(plx, ply, pr, 0, TAU); g.fill();
  // subtle cloud bands across planet
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = Math.max(0.8, pr * 0.12);
  g.beginPath(); g.ellipse(plx, ply - pr * 0.1, pr * 0.85, pr * 0.18, -0.25, 0.2, Math.PI - 0.2); g.stroke();
  g.strokeStyle = 'rgba(253,224,71,.82)'; g.lineWidth = Math.max(1.1, pr * 0.18);
  g.beginPath(); g.ellipse(plx, ply, pr * 1.56, pr * 0.42, -0.34, 0, Math.PI); g.stroke();
  g.strokeStyle = 'rgba(125,211,252,.65)'; g.lineWidth = Math.max(0.9, pr * 0.12);
  g.beginPath(); g.ellipse(plx, ply, pr * 1.92, pr * 0.54, -0.34, 0, Math.PI); g.stroke();
  if (mFront) drawMoon();
  // 4. Random-angle glowing comets with fuzzy coma & gradient tails
  for (var cm = 0; cm < 2; cm++) {
    var cPh = tm * (0.24 + cm * 0.05) + cm * 0.52, cCyc = Math.floor(cPh), cp = cPh - cCyc;
    if (cp < 0.34) {
      var cu = cp / 0.34, cang = srG(cCyc * 43.7 + cm * 11) * TAU;
      var csx = bx + bw * lerp(0.18, 0.82, srG(cCyc * 19.1 + cm * 7)), csy = by + bh * lerp(0.18, 0.82, srG(cCyc * 29.3 + cm * 5));
      var clen = Math.min(bw, bh) * lerp(0.32, 0.60, srG(cCyc * 53.9 + cm * 3));
      var hx0 = csx + Math.cos(cang) * clen * cu, hy0 = csy + Math.sin(cang) * clen * cu;
      var tx0 = hx0 - Math.cos(cang) * clen * 0.38, ty0 = hy0 - Math.sin(cang) * clen * 0.38;
      var ca = Math.sin(cu * Math.PI);
      var cg2 = g.createLinearGradient(hx0, hy0, tx0, ty0);
      cg2.addColorStop(0, 'rgba(255,255,255,' + (0.95 * ca).toFixed(2) + ')');
      cg2.addColorStop(0.35, cm ? 'rgba(244,114,182,' + (0.65 * ca).toFixed(2) + ')' : 'rgba(56,189,248,' + (0.65 * ca).toFixed(2) + ')');
      cg2.addColorStop(1, 'rgba(168,85,247,0)');
      g.strokeStyle = cg2; g.lineWidth = Math.max(1.4, pr * 0.28); g.lineCap = 'round';
      g.beginPath(); g.moveTo(hx0, hy0); g.lineTo(tx0, ty0); g.stroke();
      g.fillStyle = 'rgba(255,255,255,' + ca.toFixed(2) + ')';
      g.beginPath(); g.arc(hx0, hy0, Math.max(1.4, pr * 0.22), 0, TAU); g.fill();
    }
  }
  // 5. Faceted Cratered Asteroid (glows with branching molten fissures, cracks open & scatters rock shards)
  var ax = bx + bw * 0.20, ay = by + bh * 0.76, ar = pr * 0.62;
  var crPh = tm * 0.19, crU = crPh - Math.floor(crPh);
  var split = (crU > 0.65 && crU < 0.92) ? Math.sin(((crU - 0.65) / 0.27) * Math.PI) : 0;
  var crackGlow = crU > 0.42 && crU < 0.92 ? Math.sin(((crU - 0.42) / 0.50) * Math.PI) : 0;
  for (var half = -1; half <= 1; half += 2) {
    g.save();
    g.translate(ax + half * split * ar * 0.48, ay - half * split * ar * 0.24);
    g.rotate(tm * 0.22 + half * split * 0.34);
    g.fillStyle = half < 0 ? '#64748b' : '#475569';
    g.beginPath();
    if (half < 0) {
      g.moveTo(0, -ar); g.lineTo(-ar * 0.85, -ar * 0.4); g.lineTo(-ar * 0.9, ar * 0.55); g.lineTo(0, ar); g.lineTo(ar * 0.16, 0);
    } else {
      g.moveTo(0, -ar); g.lineTo(ar * 0.85, -ar * 0.35); g.lineTo(ar * 0.8, ar * 0.6); g.lineTo(0, ar); g.lineTo(ar * 0.16, 0);
    }
    g.closePath(); g.fill();
    // subtle craters on rock halves
    g.fillStyle = 'rgba(15,23,42,.38)';
    g.beginPath(); g.arc(half * ar * 0.42, -ar * 0.12, ar * 0.16, 0, TAU); g.arc(half * ar * 0.36, ar * 0.35, ar * 0.11, 0, TAU); g.fill();
    g.restore();
  }
  if (crackGlow > 0.05) {
    g.strokeStyle = 'rgba(251,146,60,' + crackGlow.toFixed(2) + ')'; g.lineWidth = Math.max(1.1, pr * 0.16); g.lineCap = 'round';
    g.beginPath(); g.moveTo(ax, ay - ar * 0.9); g.lineTo(ax + ar * 0.18, ay); g.lineTo(ax, ay + ar * 0.9);
    g.moveTo(ax + ar * 0.12, ay - ar * 0.15); g.lineTo(ax + ar * 0.55, ay - ar * 0.38);
    g.moveTo(ax + ar * 0.08, ay + ar * 0.22); g.lineTo(ax - ar * 0.45, ay + ar * 0.42); g.stroke();
    g.strokeStyle = 'rgba(254,240,138,' + (crackGlow * 0.75).toFixed(2) + ')'; g.lineWidth = Math.max(0.7, pr * 0.07);
    g.beginPath(); g.moveTo(ax, ay - ar * 0.85); g.lineTo(ax + ar * 0.16, ay); g.lineTo(ax, ay + ar * 0.85); g.stroke();
  }
  if (split > 0.08) {
    if (split > 0.72) {
      var swa = ((split - 0.72) / 0.28) * 0.55;
      g.strokeStyle = 'rgba(254,240,138,' + swa.toFixed(2) + ')'; g.lineWidth = Math.max(1, pr * 0.12);
      g.beginPath(); g.arc(ax, ay, ar * (1.2 + (1 - split) * 2.5), 0, TAU); g.stroke();
    }
    for (var sh = 0; sh < 4; sh++) {
      var sa0 = sh * TAU / 4 + 0.4, sd = ar * (0.9 + split * 1.15);
      g.fillStyle = sh % 2 ? '#94a3b8' : '#fb923c';
      g.beginPath(); g.arc(ax + Math.cos(sa0) * sd, ay + Math.sin(sa0) * sd, Math.max(1, pr * 0.12 * split), 0, TAU); g.fill();
    }
  }
  // 5b. Swirling Cosmic Wormhole Portal in top-left corner
  var wx = bx + bw * 0.16, wy = by + bh * 0.22, wr = pr * 0.72;
  var wg = g.createRadialGradient(wx, wy, 0, wx, wy, wr * 1.5);
  wg.addColorStop(0, 'rgba(255,255,255,.45)'); wg.addColorStop(0.35, 'rgba(56,189,248,.32)'); wg.addColorStop(0.75, 'rgba(168,85,247,.16)'); wg.addColorStop(1, 'rgba(9,9,31,0)');
  g.fillStyle = wg; g.beginPath(); g.arc(wx, wy, wr * 1.5, 0, TAU); g.fill();
  g.lineCap = 'round';
  for (var wi = 0; wi < 2; wi++) {
    g.strokeStyle = wi ? 'rgba(216,180,254,.55)' : 'rgba(56,189,248,.62)';
    g.lineWidth = Math.max(0.9, pr * 0.12);
    var wa0 = tm * (wi ? -1.8 : 1.4);
    g.beginPath(); g.arc(wx, wy, wr * (wi ? 0.56 : 0.92), wa0, wa0 + 2.1); g.stroke();
    g.beginPath(); g.arc(wx, wy, wr * (wi ? 0.56 : 0.92), wa0 + Math.PI, wa0 + Math.PI + 2.1); g.stroke();
  }
  // 6. Detailed Starfighters + Fading Engine Wake Trails + Occasional Laser Skirmish
  var sh1t = tm * 0.48, sh2t = tm * 0.42 + 2.1;
  var ships = [
    { x: bx + bw * (.48 + .30 * Math.sin(sh1t)), y: by + bh * (.46 + .24 * Math.cos(sh1t * 1.3)),
      dx: .30 * Math.cos(sh1t) * bw, dy: -.24 * 1.3 * Math.sin(sh1t * 1.3) * bh, col: '#38bdf8', dark: '#0369a1', eng: '#67e8f9', s: 0 },
    { x: bx + bw * (.52 + .28 * Math.cos(sh2t)), y: by + bh * (.52 + .26 * Math.sin(sh2t * 1.2)),
      dx: -.28 * Math.sin(sh2t) * bw, dy: .26 * 1.2 * Math.cos(sh2t * 1.2) * bh, col: '#f472b6', dark: '#9d174d', eng: '#fde047', s: 1 }
  ];
  // engine wake dust trail behind each ship
  for (var wt = 1; wt <= 4; wt++) {
    var dt0 = wt * 0.08;
    var w1x = bx + bw * (.48 + .30 * Math.sin(sh1t - dt0 * 0.48)), w1y = by + bh * (.46 + .24 * Math.cos((sh1t - dt0 * 0.48) * 1.3));
    var w2x = bx + bw * (.52 + .28 * Math.cos(sh2t - dt0 * 0.42)), w2y = by + bh * (.52 + .26 * Math.sin((sh2t - dt0 * 0.42) * 1.2));
    var wa = (0.42 - wt * 0.09).toFixed(2);
    g.fillStyle = 'rgba(103,232,249,' + wa + ')'; g.beginPath(); g.arc(w1x, w1y, Math.max(0.8, pr * (0.14 - wt * 0.025)), 0, TAU); g.fill();
    g.fillStyle = 'rgba(253,224,71,' + wa + ')'; g.beginPath(); g.arc(w2x, w2y, Math.max(0.8, pr * (0.14 - wt * 0.025)), 0, TAU); g.fill();
  }
  ships.forEach(function (sp, idx) {
    var ang = Math.atan2(sp.dy, sp.dx), sz = Math.max(4.5, pr * 0.68);
    g.save(); g.translate(sp.x, sp.y); g.rotate(ang);
    // twin thruster exhaust flames + faint engine glow
    for (var ex = -1; ex <= 1; ex += 2) {
      g.fillStyle = sp.eng;
      g.beginPath(); g.moveTo(-sz * 0.55, ex * sz * 0.22 - sz * 0.12);
      g.lineTo(-sz * (1.15 + Math.sin(tm * 20 + idx + ex) * 0.28), ex * sz * 0.22);
      g.lineTo(-sz * 0.55, ex * sz * 0.22 + sz * 0.12); g.closePath(); g.fill();
    }
    // shaded swept wings & fuselage
    g.fillStyle = sp.dark;
    g.beginPath(); g.moveTo(sz * 0.65, 0); g.lineTo(-sz * 0.72, -sz * 0.74); g.lineTo(-sz * 0.42, 0); g.lineTo(-sz * 0.72, sz * 0.74); g.closePath(); g.fill();
    g.fillStyle = sp.col;
    g.beginPath(); g.moveTo(sz * 1.05, 0); g.lineTo(-sz * 0.55, -sz * 0.42); g.lineTo(-sz * 0.35, 0); g.lineTo(-sz * 0.55, sz * 0.42); g.closePath(); g.fill();
    // bright cockpit canopy
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sz * 0.20, 0, sz * 0.28, sz * 0.13, 0, 0, TAU); g.fill();
    g.restore();
  });
  // occasional laser dogfight with glowing shield bubble & spark impact
  if (Math.sin(tm * 0.75) > 0.10) {
    var lU = (tm * 2.5) % 1, shooter = Math.floor(tm * 2.5) % 2, sA = ships[shooter], sB = ships[1 - shooter];
    var lx = lerp(sA.x, sB.x, lU), ly = lerp(sA.y, sB.y, lU);
    var ltx = lerp(sA.x, sB.x, Math.max(0, lU - 0.24)), lty = lerp(sA.y, sB.y, Math.max(0, lU - 0.24));
    g.strokeStyle = shooter ? '#f472b6' : '#38bdf8'; g.lineWidth = Math.max(1.3, pr * 0.24); g.lineCap = 'round';
    g.beginPath(); g.moveTo(lx, ly); g.lineTo(ltx, lty); g.stroke();
    if (lU > 0.78) {
      var imp = Math.sin(((lU - 0.78) / 0.22) * Math.PI);
      g.strokeStyle = (shooter ? 'rgba(56,189,248,' : 'rgba(244,114,182,') + (imp * 0.85).toFixed(2) + ')';
      g.lineWidth = Math.max(1.2, pr * 0.18);
      g.beginPath(); g.arc(sB.x, sB.y, pr * 0.95, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(253,224,71,' + imp.toFixed(2) + ')';
      g.beginPath(); g.arc(sB.x, sB.y, pr * 0.42 * imp, 0, TAU); g.fill();
    }
  }
  g.restore();
}
function drawXmasDecor(g, bx, by, bw, bh, tm, sc) {
  function srX(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
  g.save();
  // 1. Glowing Full Winter Moon + twinkling sky stars
  var mX = bx + bw * 0.78, mY = by + bh * 0.21, mR = sc * 0.56;
  var mg = g.createRadialGradient(mX, mY, mR * 0.3, mX, mY, mR * 2.5);
  mg.addColorStop(0, 'rgba(254,249,195,.58)'); mg.addColorStop(0.5, 'rgba(224,242,254,.18)'); mg.addColorStop(1, 'rgba(11,29,58,0)');
  g.fillStyle = mg; g.beginPath(); g.arc(mX, mY, mR * 2.5, 0, TAU); g.fill();
  g.fillStyle = '#fefce8'; g.beginPath(); g.arc(mX, mY, mR, 0, TAU); g.fill();
  for (var st = 0; st < 9; st++) {
    var sa = 0.25 + 0.65 * Math.max(0, Math.sin(tm * 2.4 + st * 1.9));
    g.fillStyle = 'rgba(255,255,255,' + sa.toFixed(2) + ')';
    g.beginPath(); g.arc(bx + bw * (0.08 + srX(st * 19.3) * 0.84), by + bh * (0.07 + srX(st * 31.7) * 0.44), Math.max(0.8, sc * 0.055), 0, TAU); g.fill();
  }
  // 2. Flying Santa Sleigh (with gift sack & beard) + Reindeer & glowing Rudolph across the moonlit sky
  var sPh = tm * 0.14, sCyc = Math.floor(sPh), sU = sPh - sCyc;
  var rev = sCyc % 2 === 1;
  var sx = bx + bw * (rev ? lerp(1.10, -0.22, sU) : lerp(-0.22, 1.10, sU));
  var sy = by + bh * (lerp(0.18, 0.32, srX(sCyc * 17.3)) + Math.sin(sU * TAU * 1.5) * 0.045);
  for (var tk = 1; tk <= 5; tk++) {
    var tu = sU - tk * 0.028;
    if (tu > 0 && tu < 1) {
      var tx0 = bx + bw * (rev ? lerp(1.10, -0.22, tu) : lerp(-0.22, 1.10, tu));
      var ty0 = by + bh * (lerp(0.18, 0.32, srX(sCyc * 17.3)) + Math.sin(tu * TAU * 1.5) * 0.045);
      g.fillStyle = 'rgba(253,224,71,' + (0.68 - tk * 0.11).toFixed(2) + ')';
      g.beginPath(); g.arc(tx0, ty0 + Math.sin(tm * 5 + tk) * sc * 0.08, Math.max(1, sc * (0.08 - tk * 0.01)), 0, TAU); g.fill();
    }
  }
  g.save();
  g.translate(sx, sy);
  if (rev) g.scale(-1, 1);
  // golden sleigh runners
  g.strokeStyle = '#fbbf24'; g.lineWidth = Math.max(1.2, sc * 0.075); g.lineCap = 'round';
  g.beginPath(); g.moveTo(-sc * 0.52, sc * 0.16); g.lineTo(sc * 0.24, sc * 0.16); g.quadraticCurveTo(sc * 0.38, sc * 0.12, sc * 0.36, sc * 0.02); g.stroke();
  // colorful gift sack peeking out of back of sleigh
  g.fillStyle = '#16a34a'; g.fillRect(-sc * 0.44, -sc * 0.16, sc * 0.18, sc * 0.14);
  g.fillStyle = '#fde047'; g.fillRect(-sc * 0.34, -sc * 0.18, sc * 0.14, sc * 0.12);
  // festive red sleigh body
  g.fillStyle = '#dc2626';
  g.beginPath(); g.moveTo(-sc * 0.48, -sc * 0.06); g.lineTo(sc * 0.28, -sc * 0.04); g.quadraticCurveTo(sc * 0.32, sc * 0.12, sc * 0.18, sc * 0.13); g.lineTo(-sc * 0.42, sc * 0.13); g.closePath(); g.fill();
  g.strokeStyle = '#fde047'; g.lineWidth = Math.max(0.8, sc * 0.035);
  g.beginPath(); g.moveTo(-sc * 0.46, -sc * 0.05); g.lineTo(sc * 0.26, -sc * 0.03); g.stroke();
  // Santa coat, white beard & red hat with pom-pom
  g.fillStyle = '#ef4444'; g.beginPath(); g.arc(-sc * 0.06, -sc * 0.14, sc * 0.12, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-sc * 0.01, -sc * 0.14, sc * 0.07, 0, TAU); g.fill();
  g.fillStyle = '#dc2626'; g.beginPath(); g.moveTo(-sc * 0.12, -sc * 0.22); g.lineTo(sc * 0.01, -sc * 0.22); g.lineTo(-sc * 0.14, -sc * 0.34); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-sc * 0.15, -sc * 0.34, sc * 0.045, 0, TAU); g.fill();
  // reins + 2 galloping reindeer with legs, antlers & glowing Rudolph nose
  g.strokeStyle = 'rgba(254,240,138,.68)'; g.lineWidth = Math.max(0.8, sc * 0.028);
  g.beginPath(); g.moveTo(sc * 0.24, -sc * 0.04); g.lineTo(sc * 1.12, -sc * 0.06); g.stroke();
  for (var rd = 0; rd < 2; rd++) {
    var rx0 = sc * (0.58 + rd * 0.44), ry0 = Math.sin(tm * 8 + rd * 1.4) * sc * 0.045;
    g.strokeStyle = '#78350f'; g.lineWidth = Math.max(0.8, sc * 0.032);
    var legA = Math.sin(tm * 9 + rd) * sc * 0.07;
    g.beginPath(); g.moveTo(rx0 - sc * 0.08, ry0 + sc * 0.04); g.lineTo(rx0 - sc * 0.12 - legA, ry0 + sc * 0.16);
    g.moveTo(rx0 + sc * 0.08, ry0 + sc * 0.04); g.lineTo(rx0 + sc * 0.12 + legA, ry0 + sc * 0.16); g.stroke();
    g.fillStyle = '#92400e';
    g.beginPath(); g.ellipse(rx0, ry0, sc * 0.15, sc * 0.072, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(rx0 + sc * 0.13, ry0 - sc * 0.08, sc * 0.058, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(rx0 + sc * 0.12, ry0 - sc * 0.12); g.lineTo(rx0 + sc * 0.08, ry0 - sc * 0.22); g.stroke();
    if (rd === 1) {
      g.fillStyle = 'rgba(239,68,68,.38)'; g.beginPath(); g.arc(rx0 + sc * 0.19, ry0 - sc * 0.08, sc * 0.09, 0, TAU); g.fill();
      g.fillStyle = '#ef4444'; g.beginPath(); g.arc(rx0 + sc * 0.19, ry0 - sc * 0.08, sc * 0.045, 0, TAU); g.fill();
    }
  }
  g.restore();
  // 3. Layered 3D-shaded snow hills + cozy warm-lit cabin + snow-dusted Christmas trees
  var sb = by + bh, sh = bh * 0.16;
  var sg0 = g.createLinearGradient(0, sb - sh * 1.3, 0, sb);
  sg0.addColorStop(0, '#ffffff'); sg0.addColorStop(0.55, '#e0f2fe'); sg0.addColorStop(1, '#93c5fd');
  g.fillStyle = sg0;
  g.beginPath(); g.moveTo(bx, sb); g.quadraticCurveTo(bx + bw * 0.28, sb - sh * 1.25, bx + bw * 0.56, sb - sh * 0.45);
  g.quadraticCurveTo(bx + bw * 0.82, sb - sh * 1.15, bx + bw, sb - sh * 0.5); g.lineTo(bx + bw, sb); g.closePath(); g.fill();
  // cozy snowy cabin silhouette on left hill with warm glowing window
  var cx0 = bx + bw * 0.27, cy0 = sb - sh * 0.72, cw0 = sc * 0.70, ch0 = sc * 0.48;
  g.fillStyle = '#451a03'; g.fillRect(cx0 - cw0 / 2, cy0 - ch0, cw0, ch0);
  g.fillStyle = '#f8fafc'; g.beginPath(); g.moveTo(cx0 - cw0 * 0.65, cy0 - ch0); g.lineTo(cx0, cy0 - ch0 * 1.72); g.lineTo(cx0 + cw0 * 0.65, cy0 - ch0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(253,224,71,' + (0.78 + 0.18 * Math.sin(tm * 3.1)).toFixed(2) + ')';
  g.fillRect(cx0 - cw0 * 0.16, cy0 - ch0 * 0.68, cw0 * 0.32, ch0 * 0.36);
  // snow-dusted decorated Christmas pine trees with golden star & twinkling fairy lights
  var lightCols = ['#ef4444', '#fde047', '#38bdf8', '#4ade80'];
  [0.13, 0.87].forEach(function (txP, ti) {
    var tx = bx + bw * txP, th = bh * (ti ? 0.26 : 0.30), tw = sc * 0.56;
    for (var tr = 0; tr < 3; tr++) {
      var ty0 = sb - sh * 0.3 - tr * th * 0.28, w0 = tw * (1 - tr * 0.24), h0 = th * 0.46;
      g.fillStyle = '#14532d';
      g.beginPath(); g.moveTo(tx, ty0 - h0); g.lineTo(tx + w0, ty0); g.lineTo(tx - w0, ty0); g.closePath(); g.fill();
      // soft snow dusting along top edge of each tier
      g.fillStyle = 'rgba(240,249,255,.72)';
      g.beginPath(); g.moveTo(tx, ty0 - h0); g.lineTo(tx + w0 * 0.62, ty0 - h0 * 0.44); g.lineTo(tx, ty0 - h0 * 0.54); g.lineTo(tx - w0 * 0.62, ty0 - h0 * 0.44); g.closePath(); g.fill();
    }
    var topY = sb - sh * 0.3 - th * 0.56 - th * 0.46;
    g.fillStyle = '#fde047'; g.beginPath(); g.arc(tx, topY, Math.max(1.8, sc * 0.12), 0, TAU); g.fill();
    for (var li = 0; li < 4; li++) {
      var la = 0.4 + 0.6 * Math.max(0, Math.sin(tm * 4.2 + li * 1.7 + ti));
      g.fillStyle = lightCols[(li + ti) % 4]; g.globalAlpha = la;
      g.beginPath(); g.arc(tx + (li % 2 ? 1 : -1) * tw * (0.28 - li * 0.04), sb - sh * 0.4 - li * th * 0.20, Math.max(1.2, sc * 0.07), 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  });
  // 4. Multi-depth gentle downward snowfall with randomized wind sway & branched ice crystals
  for (var sf = 0; sf < 14; sf++) {
    var layer = sf < 3 ? 2 : sf < 8 ? 1 : 0; // 2 = foreground crystal, 1 = fluffy flake, 0 = far dust
    var spd = layer === 2 ? 0.105 : layer === 1 ? 0.082 : 0.058;
    var fPh = tm * (spd + (sf % 3) * 0.009) + sf * 0.19, fCyc = Math.floor(fPh), fU = fPh - fCyc;
    var ssx = lerp(0.06, 0.94, srX(fCyc * 13.7 + sf * 3));
    var wind = lerp(-0.22, 0.22, srX(fCyc * 43.3 + sf * 5));
    var sway = Math.sin(fU * TAU * (1.2 + (sf % 2) * 0.5) + sf) * (0.025 + layer * 0.012);
    var fx0 = bx + bw * clamp(ssx + wind * fU + sway, 0.03, 0.97);
    var fy0 = by + bh * lerp(-0.04, 0.94, fU);
    var sa0 = Math.sin(fU * Math.PI) * (layer === 2 ? 0.92 : layer === 1 ? 0.78 : 0.52);
    if (layer === 2) {
      var cr = sc * 0.18, tip = cr * 0.36;
      g.strokeStyle = 'rgba(255,255,255,' + sa0.toFixed(2) + ')'; g.lineWidth = Math.max(0.8, sc * 0.036); g.lineCap = 'round';
      for (var k = 0; k < 6; k++) {
        var ka = tm * (sf % 2 ? 0.85 : -0.85) + sf + k * TAU / 6;
        var kx = fx0 + Math.cos(ka) * cr, ky = fy0 + Math.sin(ka) * cr;
        g.beginPath(); g.moveTo(fx0, fy0); g.lineTo(kx, ky);
        // tiny V-branch near tip
        var mx = fx0 + Math.cos(ka) * cr * 0.62, my = fy0 + Math.sin(ka) * cr * 0.62;
        g.moveTo(mx, my); g.lineTo(mx + Math.cos(ka + 0.55) * tip, my + Math.sin(ka + 0.55) * tip);
        g.moveTo(mx, my); g.lineTo(mx + Math.cos(ka - 0.55) * tip, my + Math.sin(ka - 0.55) * tip);
        g.stroke();
      }
    } else if (layer === 1) {
      var fr = Math.max(1.2, sc * 0.085);
      g.fillStyle = 'rgba(224,242,254,' + (sa0 * 0.38).toFixed(2) + ')';
      g.beginPath(); g.arc(fx0, fy0, fr * 1.75, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,' + sa0.toFixed(2) + ')';
      g.beginPath(); g.arc(fx0, fy0, fr, 0, TAU); g.fill();
    } else {
      g.fillStyle = 'rgba(255,255,255,' + sa0.toFixed(2) + ')';
      g.beginPath(); g.arc(fx0, fy0, Math.max(0.8, sc * 0.045), 0, TAU); g.fill();
    }
  }
  g.restore();
}
function drawNeonDecor(g, bx, by, bw, bh, tm, sc) {
  function srN(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
  var cx = bx + bw * 0.5, cy = by + bh * 0.5;
  g.save();
  var rr = Math.min(bw, bh) * 0.26;
  var eU = (tm * 0.31) % 1;
  // 1. Living Neon Hex-Matrix (cells randomly light up + reacting to reactor pulse wave)
  var hr = Math.max(8, Math.min(bw, bh) * 0.145), dx = hr * 1.5, dy = hr * 1.732;
  var colsH = Math.ceil(bw / dx) + 2, rowsH = Math.ceil(bh / dy) + 2;
  var pulseR = eU * Math.hypot(bw, bh) * 0.58;
  for (var c = 0; c < colsH; c++) {
    for (var r = 0; r < rowsH; r++) {
      var hx0 = bx + c * dx, hy0 = by + r * dy + (c % 2 ? dy * 0.5 : 0);
      var id = c * 31 + r * 17;
      var wave = Math.max(0, Math.sin(tm * (1.4 + srN(id) * 1.2) + srN(id * 3.7) * TAU));
      var dPulse = Math.max(0, 1 - Math.abs(Math.hypot(hx0 - cx, hy0 - cy) - pulseR) / (hr * 1.8));
      var aFill = (wave > 0.72 ? (wave - 0.72) * 0.55 : 0) + dPulse * 0.16;
      g.beginPath();
      for (var k = 0; k < 6; k++) {
        var a = k * TAU / 6, px = hx0 + Math.cos(a) * hr * 0.92, py = hy0 + Math.sin(a) * hr * 0.92;
        if (k) g.lineTo(px, py); else g.moveTo(px, py);
      }
      g.closePath();
      if (aFill > 0.01) {
        g.fillStyle = (id % 3 === 0 ? 'rgba(232,121,249,' : 'rgba(34,211,238,') + Math.min(0.42, aFill).toFixed(2) + ')';
        g.fill();
      }
      g.strokeStyle = (wave > 0.78 || dPulse > 0.45 ? 'rgba(103,232,249,' : 'rgba(56,189,248,') + (0.09 + wave * 0.16 + dPulse * 0.22).toFixed(2) + ')';
      g.lineWidth = Math.max(0.8, sc * 0.032);
      g.stroke();
    }
  }
  // 2. Counter-rotating Neon Arc Reactor rings + orbiting energy orbs
  var rg = g.createRadialGradient(cx, cy, 0, cx, cy, rr * 1.6);
  rg.addColorStop(0, 'rgba(34,211,238,.24)'); rg.addColorStop(0.5, 'rgba(232,121,249,.12)'); rg.addColorStop(1, 'rgba(15,23,42,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rr * 1.6, 0, TAU); g.fill();
  g.lineCap = 'round';
  for (var ring = 0; ring < 2; ring++) {
    var rad0 = rr * (ring ? 0.64 : 1.0), dir = ring ? -1.4 : 0.95;
    g.strokeStyle = ring ? 'rgba(232,121,249,.65)' : 'rgba(34,211,238,.65)';
    g.lineWidth = Math.max(1.2, sc * 0.055);
    for (var seg = 0; seg < 3; seg++) {
      var a0 = tm * dir + seg * TAU / 3;
      g.beginPath(); g.arc(cx, cy, rad0, a0, a0 + 1.15); g.stroke();
    }
    var orbA = tm * dir * 1.35 + ring * Math.PI;
    g.fillStyle = ring ? '#f0abfc' : '#67e8f9';
    g.beginPath(); g.arc(cx + Math.cos(orbA) * rad0, cy + Math.sin(orbA) * rad0, Math.max(1.5, sc * 0.075), 0, TAU); g.fill();
  }
  // expanding shockwave ring
  g.strokeStyle = 'rgba(34,211,238,' + (Math.sin(eU * Math.PI) * 0.28).toFixed(2) + ')';
  g.lineWidth = Math.max(1, sc * 0.04);
  g.beginPath(); g.arc(cx, cy, Math.max(2, pulseR), 0, TAU); g.stroke();
  // 3. Pulsing HUD corner brackets + corner nodes
  g.strokeStyle = 'rgba(34,211,238,' + (0.48 + 0.34 * Math.sin(tm * 3.4)).toFixed(2) + ')';
  g.lineWidth = Math.max(1.2, sc * 0.065);
  var bk = sc * 0.36, pd = sc * 0.16;
  g.beginPath();
  g.moveTo(bx + pd, by + pd + bk); g.lineTo(bx + pd, by + pd); g.lineTo(bx + pd + bk, by + pd);
  g.moveTo(bx + bw - pd - bk, by + pd); g.lineTo(bx + bw - pd, by + pd); g.lineTo(bx + bw - pd, by + pd + bk);
  g.moveTo(bx + pd, by + bh - pd - bk); g.lineTo(bx + pd, by + bh - pd); g.lineTo(bx + pd + bk, by + bh - pd);
  g.moveTo(bx + bw - pd - bk, by + bh - pd); g.lineTo(bx + bw - pd, by + bh - pd); g.lineTo(bx + bw - pd, by + bh - pd - bk);
  g.stroke();
  g.fillStyle = '#67e8f9';
  [[bx + pd, by + pd], [bx + bw - pd, by + pd], [bx + pd, by + bh - pd], [bx + bw - pd, by + bh - pd]].forEach(function (pt) {
    g.beginPath(); g.arc(pt[0], pt[1], Math.max(1.2, sc * 0.055), 0, TAU); g.fill();
  });
  g.restore();
}
function drawBoardPreview(g, w, h, b, tm) {
  g.clearRect(0, 0, w, h);
  var cx = w * 0.5, cy = h * 0.54, bw = 96, bh = 68, rad = 14;
  function rrect(x, y, rw, rh, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + rw - r, y); g.quadraticCurveTo(x + rw, y, x + rw, y + r);
    g.lineTo(x + rw, y + rh - r); g.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
    g.lineTo(x + r, y + rh); g.quadraticCurveTo(x, y + rh, x, y + rh - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  var x0 = cx - bw / 2, y0 = cy - bh / 2;
  g.save();
  g.shadowColor = 'rgba(20,16,60,.28)'; g.shadowBlur = 10; g.shadowOffsetY = 6;
  rrect(x0, y0 + 8, bw, bh, rad); g.fillStyle = rgb(b.slabBot); g.fill();
  g.restore();
  for (var k = 7; k >= 1; k--) {
    rrect(x0, y0 + k, bw, bh, rad); g.fillStyle = rgb(mix(b.slabTop, b.slabBot, k / 7)); g.fill();
  }
  var rg = g.createLinearGradient(0, y0, 0, y0 + bh);
  rg.addColorStop(0, b.rimA); rg.addColorStop(1, b.rimB);
  rrect(x0, y0, bw, bh, rad); g.fillStyle = rg; g.fill();
  var pad = 6, fx = x0 + pad, fy = y0 + pad, fw = bw - pad * 2, fh = bh - pad * 2, fr = 9;
  rrect(fx, fy, fw, fh, fr); g.fillStyle = b.wall; g.fill();
  g.save();
  rrect(fx, fy, fw, fh, fr); g.clip();
  var fg = g.createLinearGradient(0, fy, 0, fy + fh);
  fg.addColorStop(0, b.floorB); fg.addColorStop(1, b.floorA);
  rrect(fx, fy + 2, fw, fh, fr); g.fillStyle = fg; g.fill();
  var t0 = tm || 0;
  function sr(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
  if (b.finish === 'pond') {
    // Koi pond: random-spot ripples, organically wandering Koi fish & lily pad + lotus
    var rPh = t0 * 0.34, rCyc = Math.floor(rPh), rp = rPh - rCyc;
    var rpx = fx + fw * lerp(0.22, 0.82, sr(rCyc * 13.7)), rpy = fy + fh * lerp(0.24, 0.80, sr(rCyc * 29.3));
    g.strokeStyle = 'rgba(236,254,255,' + ((1 - rp) * 0.48).toFixed(2) + ')'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(rpx, rpy, 3 + rp * 18, 0, TAU); g.stroke();
    // organically wandering articulated Koi fish
    var kt = t0 * 0.85, kx = fx + fw * (.5 + .22 * Math.sin(kt * .73) + .08 * Math.cos(kt * 1.41)), ky = fy + fh * (.5 + .18 * Math.cos(kt * .61) + .07 * Math.sin(kt * 1.19));
    var kdx = .22 * .73 * Math.cos(kt * .73) - .08 * 1.41 * Math.sin(kt * 1.41), kdy = -.18 * .61 * Math.sin(kt * .61) + .07 * 1.19 * Math.cos(kt * 1.19);
    drawKoiFish(g, kx, ky, Math.atan2(kdy * fh, kdx * fw), 18, t0, 0, 0.96);
    // lily pad + pink lotus + hopping tiny pond frog
    g.fillStyle = '#22c55e';
    g.beginPath(); g.moveTo(fx + fw * .18, fy + fh * .26); g.arc(fx + fw * .18, fy + fh * .26, 8.5, 0.4, TAU - 0.25); g.closePath(); g.fill();
    g.fillStyle = '#f472b6'; g.beginPath(); g.arc(fx + fw * .18, fy + fh * .26, 3.2, 0, TAU); g.fill();
    var fHop = Math.max(0, Math.sin(t0 * 2.1) - 0.72) / 0.28;
    drawPondFrog(g, fx + fw * .19 + fHop * 5, fy + fh * .29 + fHop * 3, 0.6, 11, Math.sin(fHop * Math.PI), t0, 0.96);
  } else if (b.finish === 'cosmos') {
    drawGalaxyDecor(g, fx + fw * 0.44, fy + fh * 0.52, fw * 0.46, fx + fw * 0.78, fy + fh * 0.26, 6.2, t0, [fx, fy, fw, fh]);
  } else if (b.finish === 'obsidian') {
    drawNeonDecor(g, fx, fy, fw, fh, t0, Math.min(fw, fh) * 0.14);
  } else if (b.finish === 'sakura') {
    // synced Japanese sakura preview: two-sided tapered branches + notched 5-petal blossoms
    g.save();
    var t0 = tm || 0, glowP = 0.24 + 0.08 * Math.sin(t0 * 2.5);
    var sg = g.createRadialGradient(fx + fw * .28, fy + fh * .28, 2, fx + fw * .28, fy + fh * .28, fw * .64);
    sg.addColorStop(0, 'rgba(244,114,182,' + glowP.toFixed(2) + ')'); sg.addColorStop(1, 'rgba(255,241,242,0)');
    g.fillStyle = sg; g.fillRect(fx, fy, fw, fh);
    var sg2 = g.createRadialGradient(fx + fw * .78, fy + fh * .26, 2, fx + fw * .78, fy + fh * .26, fw * .45);
    sg2.addColorStop(0, 'rgba(244,114,182,' + (glowP * 0.8).toFixed(2) + ')'); sg2.addColorStop(1, 'rgba(255,241,242,0)');
    g.fillStyle = sg2; g.fillRect(fx, fy, fw, fh);
    function qPt(p0, p1, p2, t) {
      var u = 1 - t;
      return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
    }
    var bMain0 = [fx - 2, fy + fh + 2], bMain1 = [fx + fw * .18, fy + fh * .56], bMain2 = [fx + fw * .36, fy + fh * .24];
    var bR0 = qPt(bMain0, bMain1, bMain2, .56), bR1 = [fx + fw * .42, fy + fh * .30], bR2 = [fx + fw * .60, fy + fh * .22];
    var bL0 = qPt(bMain0, bMain1, bMain2, .48), bL1 = [fx + fw * .11, fy + fh * .34], bL2 = [fx + fw * .12, fy + fh * .14];
    var bS0 = [fx + fw + 2, fy + fh * .34], bS1 = [fx + fw * .80, fy + fh * .24], bS2 = [fx + fw * .64, fy + fh * .14];
    function strokeMiniBranch(a, b2, c, w0, w1) {
      var N = 8, L = [], R = [];
      for (var i = 0; i <= N; i++) {
        var t = i / N, p = qPt(a, b2, c, t);
        var tx = 2 * (1 - t) * (b2[0] - a[0]) + 2 * t * (c[0] - b2[0]);
        var ty = 2 * (1 - t) * (b2[1] - a[1]) + 2 * t * (c[1] - b2[1]);
        var dl = Math.hypot(tx, ty) || 1, nx = -ty / dl, ny = tx / dl, hw = lerp(w0, w1, t) * 0.5;
        L.push([p[0] + nx * hw, p[1] + ny * hw]); R.push([p[0] - nx * hw, p[1] - ny * hw]);
      }
      g.fillStyle = '#5c2638'; g.beginPath(); g.moveTo(L[0][0], L[0][1]);
      for (var iL = 1; iL <= N; iL++) g.lineTo(L[iL][0], L[iL][1]);
      for (var iR = N; iR >= 0; iR--) g.lineTo(R[iR][0], R[iR][1]);
      g.closePath(); g.fill();
    }
    strokeMiniBranch(bMain0, bMain1, bMain2, 5.2, 1.3);
    strokeMiniBranch(bR0, bR1, bR2, 2.6, 1.0);
    strokeMiniBranch(bL0, bL1, bL2, 2.4, 1.0);
    strokeMiniBranch(bS0, bS1, bS2, 3.2, 1.0);
    function miniBlossom(pt, br, col, rot) {
      var bx = pt[0], by = pt[1], r0 = rot || 0;
      g.save(); g.translate(bx, by);
      g.fillStyle = col; g.strokeStyle = 'rgba(190,24,93,.22)'; g.lineWidth = 0.7;
      for (var p = 0; p < 5; p++) {
        g.save(); g.rotate(p * TAU / 5 - .3 + r0);
        g.beginPath(); g.moveTo(0, 0);
        g.bezierCurveTo(br * .34, -br * .28, br * .86, -br * .34, br * .98, -br * .11);
        g.lineTo(br * .83, 0); g.lineTo(br * .98, br * .11);
        g.bezierCurveTo(br * .86, br * .34, br * .34, br * .28, 0, 0);
        g.fill(); g.stroke(); g.restore();
      }
      g.fillStyle = '#be185d'; g.beginPath(); g.arc(0, 0, br * .20, 0, TAU); g.fill();
      g.fillStyle = '#fde047'; g.beginPath(); g.arc(0, 0, br * .11, 0, TAU); g.fill();
      g.restore();
    }
    miniBlossom(qPt(bL0, bL1, bL2, .55), 6.8, '#f9a8d4', .2);
    miniBlossom(bL2, 8.2, '#f472b6', .8);
    miniBlossom(qPt(bMain0, bMain1, bMain2, .82), 8.2, '#fbcfe8', .4);
    miniBlossom(bMain2, 9.0, '#fff1f2', 1.1);
    miniBlossom(qPt(bR0, bR1, bR2, .65), 7.4, '#f472b6', .5);
    miniBlossom(bR2, 7.8, '#fbcfe8', 1.3);
    miniBlossom(qPt(bS0, bS1, bS2, .45), 7.2, '#f9a8d4', .3);
    miniBlossom(bS2, 8.0, '#fff1f2', .9);
    // animated drifting petals + occasional whole falling blossoms in random wind directions
    function sr(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
    for (var dp = 0; dp < 5; dp++) {
      var spd = 0.16 + dp * 0.025, ph = t0 * spd + dp * 0.21;
      var cyc = Math.floor(ph), u = ph - cyc;
      var sx = lerp(0.14, 0.56, sr(cyc * 17.3 + dp * 3.1));
      var sy = lerp(0.14, 0.36, sr(cyc * 29.7 + dp * 5.7));
      var dx = lerp(-0.28, 0.55, sr(cyc * 41.1 + dp * 7.3));
      var dy = lerp(0.28, 0.72, sr(cyc * 53.9 + dp * 9.1));
      var px = fx + fw * (sx + dx * u + Math.sin(u * TAU + dp) * 0.04);
      var py = fy + fh * (sy + dy * u + Math.cos(u * 4 + dp) * 0.025);
      if (px > fx + 3 && px < fx + fw - 3 && py > fy + 3 && py < fy + fh - 3) {
        g.globalAlpha = Math.sin(u * Math.PI) * 0.85;
        g.fillStyle = dp % 2 ? '#f472b6' : '#ffffff';
        g.beginPath(); g.ellipse(px, py, 2.6, 1.4, (sr(cyc + dp) > .5 ? 1 : -1) * t0 * 2.2 + dp, 0, TAU); g.fill();
      }
    }
    var fPh = t0 * 0.15, fCyc = Math.floor(fPh), fU = fPh - fCyc;
    if (fU < 0.85) {
      var u0 = fU / 0.85;
      var fsx = lerp(0.18, 0.52, sr(fCyc * 19.1)), fsy = lerp(0.16, 0.34, sr(fCyc * 37.3));
      var fdx = lerp(-0.22, 0.56, sr(fCyc * 61.7)), fdy = lerp(0.36, 0.70, sr(fCyc * 79.9));
      var fpx = fx + fw * (fsx + fdx * u0 + Math.sin(u0 * TAU) * 0.05);
      var fpy = fy + fh * (fsy + fdy * u0);
      g.globalAlpha = Math.sin(u0 * Math.PI) * 0.92;
      miniBlossom([clamp(fpx, fx + 6, fx + fw - 6), clamp(fpy, fy + 6, fy + fh - 6)], 4.8, fCyc % 2 ? '#fbcfe8' : '#f9a8d4', (sr(fCyc * 11.3) > .5 ? 1 : -1) * t0 * 2.0);
    }
    g.globalAlpha = 1;
    g.restore();
  } else if (b.finish === 'xmas') {
    drawXmasDecor(g, fx, fy, fw, fh, t0, Math.min(fw, fh) * 0.14);
  }
  g.restore();
  function miniDisc(dx, dy, topCol, sideCol, lbl, pulse) {
    g.fillStyle = 'rgba(10,10,30,.24)'; g.beginPath(); g.arc(dx + 1, dy + 4, 10.5, 0, TAU); g.fill();
    g.fillStyle = sideCol; g.beginPath(); g.arc(dx, dy + 2.5, 10, 0, TAU); g.fill();
    g.fillStyle = topCol; g.beginPath(); g.arc(dx, dy, 10, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.stroke();
    if (lbl) {
      g.fillStyle = lbl === '1' ? '#fff' : b.numFill;
      g.font = '900 10px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(lbl, dx, dy + .5);
    } else {
      g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(dx, dy, 4.5, 0, TAU); g.fill();
    }
    if (pulse) {
      var a = 0.38 + 0.35 * Math.sin((tm || 0) * 4);
      g.strokeStyle = 'rgba(' + b.candRGB + ',' + a.toFixed(2) + ')';
      g.lineWidth = 1.8; g.beginPath(); g.arc(dx, dy, 13.5, 0, TAU); g.stroke();
    }
  }
  var d1x = cx - 23, d1y = cy + 2, d2x = cx + 2, d2y = cy - 6, d3x = cx + 24, d3y = cy + 8;
  g.strokeStyle = b.previewAccent; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(d1x, d1y); g.lineTo(d2x, d2y); g.stroke();
  miniDisc(d1x, d1y, b.previewAccent, rgb(mix(hex(b.previewAccent), BLACK, .35)), '1', false);
  miniDisc(d2x, d2y, rgb(b.greyTop), rgb(b.greySide), '2', true);
  miniDisc(d3x, d3y, rgb(b.greyTop), rgb(b.greySide), '', false);
  rrect(fx, fy, fw, fh, fr); g.strokeStyle = b.rimLine; g.lineWidth = 1.2; g.stroke();
}
function renderShopPreviews() {
  for (var i = 0; i < shopCanvases.length; i++) {
    var it = shopCanvases[i];
    if (it.tool) {
      it.pg.clearRect(0, 0, it.pc.width, it.pc.height);
      it.tool.draw(it.pg, 44, 102, 22, '#38bdf8', now + i * 0.45);
    } else if (it.board) {
      drawBoardPreview(it.pg, it.pc.width, it.pc.height, it.board, now + i * 0.6);
    }
  }
}
function openShop(tab) {
  if (tab === 'tools' || tab === 'boards') shopTab = tab;
  var sc = $('#shopCoins'), sg = $('#shopGrid'), sub = $('#shopSub');
  if (sc) sc.textContent = (save.coins | 0);
  $$('#shopTabs button').forEach(function (bt) {
    var on = bt.getAttribute('data-tab') === shopTab;
    bt.classList.toggle('on', on);
    bt.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  if (sub) sub.textContent = shopTab === 'boards'
    ? 'Customize your 3D puzzle board & discs.'
    : 'Earn coins from levels & Dailies to unlock custom pointers.';
  shopCanvases = [];
  if (sg) {
    sg.innerHTML = '';
    if (shopTab === 'boards') {
      var ownedB = save.ownedBoards || ['classic'];
      var activeB = getBoard(save.board).id;
      BOARDS.forEach(function (b) {
        var has = ownedB.indexOf(b.id) >= 0;
        var eq = has && b.id === activeB;
        var canBuy = !has && (save.coins | 0) >= b.price;
        var card = document.createElement('div'); card.className = 'sitem' + (eq ? ' eq' : '');
        var pc = document.createElement('canvas'); pc.width = 140; pc.height = 120;
        var pg = pc.getContext('2d'); drawBoardPreview(pg, pc.width, pc.height, b, now);
        shopCanvases.push({ pc: pc, pg: pg, board: b });
        card.appendChild(pc);
        var nm = document.createElement('div'); nm.className = 'sname'; nm.textContent = b.name; card.appendChild(nm);
        var bt = document.createElement('button'); bt.type = 'button';
        if (eq) { bt.className = 'sbtn on'; bt.textContent = 'Equipped'; }
        else if (has) { bt.className = 'sbtn equip'; bt.textContent = 'Equip'; }
        else {
          bt.className = 'sbtn ' + (canBuy ? 'buy' : 'lock');
          bt.innerHTML = '<span class="coin-dot" style="width:12px;height:12px"></span>' + b.price;
        }
        bt.addEventListener('click', function () {
          initAudio();
          if (eq) return;
          if (has) {
            save.board = b.id; persist(); updateSettingsUI(); sfx.click(); openShop('boards');
          } else if ((save.coins | 0) >= b.price) {
            save.coins -= b.price;
            if (ownedB.indexOf(b.id) < 0) ownedB.push(b.id);
            save.ownedBoards = ownedB; save.board = b.id;
            persist(); updateSettingsUI(); updateShopBadge(); sfx.rescue(); vibe(16); openShop('boards');
          } else {
            sfx.nope();
          }
        });
        card.appendChild(bt);
        sg.appendChild(card);
      });
    } else {
      var owned = save.ownedTools || ['pencil', 'none'];
      var active = getTool(save.tool).id;
      TOOLS.forEach(function (t) {
        if (t.id === 'none' || !t.draw) return;
        var has = owned.indexOf(t.id) >= 0;
        var eq = has && t.id === active;
        var canBuy = !has && (save.coins | 0) >= t.price;
        var card = document.createElement('div'); card.className = 'sitem' + (eq ? ' eq' : '');
        var pc = document.createElement('canvas'); pc.width = 140; pc.height = 120;
        var pg = pc.getContext('2d'); t.draw(pg, 44, 102, 22, '#38bdf8', now);
        shopCanvases.push({ pc: pc, pg: pg, tool: t });
        card.appendChild(pc);
        var nm = document.createElement('div'); nm.className = 'sname'; nm.textContent = t.name; card.appendChild(nm);
        var bt = document.createElement('button'); bt.type = 'button';
        if (eq) { bt.className = 'sbtn on'; bt.textContent = 'Equipped'; }
        else if (has) { bt.className = 'sbtn equip'; bt.textContent = 'Equip'; }
        else {
          bt.className = 'sbtn ' + (canBuy ? 'buy' : 'lock');
          bt.innerHTML = '<span class="coin-dot" style="width:12px;height:12px"></span>' + t.price;
        }
        bt.addEventListener('click', function () {
          initAudio();
          if (eq) return;
          if (has) {
            save.tool = t.id; persist(); updateSettingsUI(); sfx.click(); openShop('tools');
          } else if ((save.coins | 0) >= t.price) {
            save.coins -= t.price;
            if (owned.indexOf(t.id) < 0) owned.push(t.id);
            save.ownedTools = owned; save.tool = t.id;
            persist(); updateSettingsUI(); updateShopBadge(); sfx.rescue(); vibe(16); openShop('tools');
          } else {
            sfx.nope();
          }
        });
        card.appendChild(bt);
        sg.appendChild(card);
      });
    }
  }
  openOverlay('shopOv');
}

function showWin() {
  winShown = true;
  renderWinArt();
  $('#wMiss').textContent = misses; $('#wHints').textContent = hints; $('#wCoins').textContent = '+' + lastEarnedCoins;
  if (level.daily) {
    $('#winOv h2').textContent = 'Daily Complete!';
    var stk = save.daily.streak || 1;
    $('#winMsg').textContent = 'Daily streak: ' + stk + ' day' + (stk === 1 ? '' : 's') + '! A brand-new unique painting arrives tomorrow.';
    $('#btnNext').firstElementChild.textContent = 'PLAY LEVELS';
  } else {
    $('#winOv h2').textContent = 'Level Complete!';
    $('#winMsg').textContent = (lives === 3 && hints === 0) ? 'Flawless logic! All 3 hearts kept!' : lives === 3 ? 'Clean chain! All 3 hearts kept!' : 'Chain complete!';
    $('#btnNext').firstElementChild.textContent = 'NEXT LEVEL';
  }
  openOverlay('winOv');
}

/* =====================================================================
   UPDATE
   ===================================================================== */
function guideActive() {
  return mode === 'play' && gameState === 'play' && !drag && !overlayOpen && !level.daily && level.L <= 2 && idleT > 3.2;
}
function nodeTopScreen(n) { var p = proj(n.x, n.y, DISC_H); return [p[0], p[1], p[2]]; }
function update(dt) {
  now += dt; bgT += dt;
  var lv = (mode === 'title') ? demoLevel : level;
  if (!lv) return;
  if (mode === 'title') updateDemo(dt);
  if (mode === 'play') {
    boardIn = Math.min(1, boardIn + dt * 2.2);
    if (gameState === 'play' && !drag && !overlayOpen) idleT += dt;
    if (guideActive()) guideT += dt; else guideT = 0;
    if (gameState === 'won') { winClock += dt; if (winClock > 0.72 && !winHudHidden) { winHudHidden = true; $('#hud').classList.add('hide'); } if (!winShown && winClock > 2.68) showWin(); }
  }
  // nodes
  var nodes = lv.nodes;
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    n.spawn += dt;
    if (n.delay > 0) n.delay -= dt;
    else n.blueV += clamp((n.linked ? 1 : 0) - n.blueV, -dt * 7, dt * 7);
    if (n.bounce > 0) n.bounce = Math.max(0, n.bounce - dt * 2.4);
    if (n.miss > 0) n.miss = Math.max(0, n.miss - dt * 1.5);
    if (n.shake > 0) n.shake = Math.max(0, n.shake - dt * 2.2);
    if (n.hintT > 0) n.hintT = Math.max(0, n.hintT - dt);
    if (n !== dwell.node && n.press > 0 && !lv.demo) n.press = Math.max(0, n.press - dt * 6);
  }
  // segments
  var segSpd = (mode === 'title') ? 3.2 : 7.5;
  for (i = 0; i < segs.length; i++) segs[i].p = Math.min(1, segs[i].p + dt * segSpd);
  for (i = ghosts.length - 1; i >= 0; i--) {
    var g = ghosts[i];
    if (g.delay > 0) { g.delay -= dt; continue; }
    g.p -= dt * 5.5; if (g.p <= 0) ghosts.splice(i, 1);
  }
  // dwell (hold-to-guess on a hidden disc)
  if (mode === 'play' && gameState === 'play' && drag && chain.length && !overlayOpen) {
    var head = chain[chain.length - 1];
    var cand = null;
    if (dwell.node && !dwell.node.linked && !dwell.node.known && Math.hypot(dwell.node.x - ptr.x, dwell.node.y - ptr.y) <= 0.46) cand = dwell.node;
    if (!cand) { var nn = nodeAt(ptr.x, ptr.y, 0.38); if (nn && !nn.linked && !nn.known && isAdj(head, nn)) cand = nn; }
    if (cand) {
      if (dwell.node !== cand) { clearDwell(); dwell.node = cand; dwell.t = 0; startHold(DWELL); }
      dwell.t += dt; cand.press = clamp(dwell.t / DWELL, 0, 1);
      if (dwell.t >= DWELL) resolveGuess(cand);
    } else clearDwell();
  } else if (dwell.node) clearDwell();
  // fx
  for (i = fx.length - 1; i >= 0; i--) {
    var f = fx[i]; f.t += dt;
    if (f.type === 'conf') { f.vy += 900 * dt; f.vx *= (1 - dt * .8); f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; }
    else if (f.type === 'spark') { f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    if (f.t >= f.dur) fx.splice(i, 1);
  }
  // pencil follows pointer / rests on chain head
  var tgt = pencilTarget(lv);
  if (tgt) {
    if (!pencil.init) { pencil.x = tgt[0]; pencil.y = tgt[1]; pencil.init = true; }
    var ox = pencil.x, oy = pencil.y;
    var k = 1 - Math.exp(-((drag || mode === 'title') ? 26 : 12) * dt);
    pencil.x += (tgt[0] - pencil.x) * k; pencil.y += (tgt[1] - pencil.y) * k;
    var spd = Math.hypot(pencil.x - ox, pencil.y - oy);
    if (mode === 'play' && gameState === 'play' && drag && spd > 1.8 && (now - (pencil.trailT || 0)) > 0.055) {
      pencil.trailT = now;
      var tid = getTool(save.tool).id;
      if (tid === 'wand') {
        fx.push({ type: 'twinkle', x: pencil.x + (Math.random() - .5) * 8, y: pencil.y + (Math.random() - .5) * 8, t: 0, dur: .42, s: 5 + Math.random() * 4 });
      } else if (tid === 'neon') {
        fx.push({ type: 'spark', x: pencil.x, y: pencil.y, vx: (Math.random() - .5) * 24, vy: -12, t: 0, dur: .24, c: Math.random() < .5 ? '34,211,238' : '232,121,249', s: 2.6 });
      } else if (tid === 'quill') {
        fx.push({ type: 'spark', x: pencil.x + (Math.random() - .5) * 6, y: pencil.y, vx: (Math.random() - .5) * 18, vy: -38, t: 0, dur: .46, c: '186,230,253', s: 2.4 });
      } else if (tid === 'brush' && level && level.paintInfo && chain.length > 0) {
        var bc = level.paintInfo.disp[chain[chain.length - 1].i];
        fx.push({ type: 'spark', x: pencil.x + (Math.random() - .5) * 6, y: pencil.y, vx: (Math.random() - .5) * 20, vy: 8, t: 0, dur: .34, c: (bc[0] | 0) + ',' + (bc[1] | 0) + ',' + (bc[2] | 0), s: 3.1 });
      } else if (tid === 'pen') {
        fx.push({ type: 'spark', x: pencil.x, y: pencil.y, vx: (Math.random() - .5) * 18, vy: -10, t: 0, dur: .28, c: '253,224,71', s: 2.2 });
      }
    }
  }
}
function pencilTarget(lv) {
  if (mode === 'title') {
    if (segs.length > 0) {
      var sg = segs[segs.length - 1];
      if (sg.p < 1) {
        var sa = nodeTopScreen(sg.a), sb = nodeTopScreen(sg.b), ep = easeOut(sg.p);
        return [lerp(sa[0], sb[0], ep), lerp(sa[1], sb[1], ep)];
      }
      if (demo.linked === 7 && demoLevel.byNum[8]) {
        var s7 = nodeTopScreen(sg.b), s8 = nodeTopScreen(demoLevel.byNum[8]);
        var t8 = DEMO_START + 7 * DEMO_STEP;
        var u8 = easeInOut(clamp((demo.t - (t8 - DEMO_STEP * 0.55)) / (DEMO_STEP * 0.45), 0, 1));
        return [lerp(s7[0], s8[0], u8), lerp(s7[1], s8[1], u8)];
      }
      return nodeTopScreen(sg.b);
    }
    return nodeTopScreen(demoLevel.byNum[1]);
  }
  if (gameState === 'won') {
    var last = chain[chain.length - 1]; var p = nodeTopScreen(last); return [p[0], p[1] - 4];
  }
  if (drag) return [ptr.sx, ptr.sy];
  var head = chain.length ? chain[chain.length - 1] : level.byNum[1];
  var a = nodeTopScreen(head);
  if (guideActive()) {
    var nxt = chain.length ? level.byNum[chain.length + 1] : level.byNum[2];
    if (nxt) {
      var b = nodeTopScreen(nxt), u = clamp(((guideT % 2.6) - 0.3) / 1.4, 0, 1), e = easeInOut(u);
      return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
    }
  }
  return [a[0], a[1] + Math.sin(now * 3) * 2.5];
}

/* ---------- title demo (auto-plays the key-art chain) ---------- */
var DEMO_STEP = 0.62, DEMO_START = 0.9, DEMO_END = 0.9 + 8 * 0.62 + 2.4;
function demoSeqNow() { return clamp(Math.floor((demo.t - DEMO_START) / DEMO_STEP) + 2, 1, 8); }
function resetDemo() {
  demoLevel.nodes.forEach(function (n) { n.linked = false; n.known = n.clue; n.blueV = 0; n.delay = 0; n.press = 0; n.miss = 0; n.bounce = 0; });
  chain = []; segs = []; ghosts = []; demo.t = 0; demo.linked = 0;
  demoLevel.nodes.forEach(function (n) { n.spawn = -(n.gy * 0.07 + n.gx * 0.045) - 0.12; });
}
function updateDemo(dt) {
  demo.t += dt;
  var lv = demoLevel;
  if (demo.t < 0.3 && chain.length === 0 && demo.linked === 0 && false) return;
  var want = demo.t < DEMO_START ? 0 : Math.min(8, Math.floor((demo.t - DEMO_START) / DEMO_STEP) + 1);
  // press animation on the hidden "8"
  var n8 = lv.byNum[8], t8 = DEMO_START + 7 * DEMO_STEP;
  if (demo.linked === 7 && demo.t < t8 + DEMO_STEP * .98) n8.press = clamp((demo.t - (t8 - DEMO_STEP * .02)) / (DEMO_STEP * .95) , 0, 1);
  while (demo.linked < want) {
    var nx = lv.byNum[demo.linked + 1];
    if (nx.num === 8) { nx.press = 0; nx.known = true; nx.revealT = now; }
    link(nx, true); demo.linked++;
  }
  if (demo.t > DEMO_END) resetDemo();
}

/* =====================================================================
   RENDER
   ===================================================================== */
function pathPoly(pts, z, ox, oy) {
  ctx.beginPath();
  for (var i = 0; i < pts.length; i++) {
    var p = proj(pts[i][0] + (ox || 0), pts[i][1] + (oy || 0), z);
    if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
  }
  ctx.closePath();
}
var CS = [], CC = [], CS24 = [], CC24 = [];
for (var _i = 0; _i < 36; _i++) { CS.push(Math.sin(_i / 36 * TAU)); CC.push(Math.cos(_i / 36 * TAU)); }
for (var _j = 0; _j < 24; _j++) { CS24.push(Math.sin(_j / 24 * TAU)); CC24.push(Math.cos(_j / 24 * TAU)); }
function pathCircle(x, y, z, r) {
  ctx.beginPath();
  for (var i = 0; i < 36; i++) {
    var p = proj(x + CC[i] * r, y + CS[i] * r, z);
    if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
  }
  ctx.closePath();
}
function pathDisc(x, y, z, r) {
  ctx.beginPath();
  for (var i = 0; i < 24; i++) {
    var p = proj(x + CC24[i] * r, y + CS24[i] * r, z);
    if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
  }
  ctx.closePath();
}
function rrPts(hx, hy, rad) {
  var pts = [], n = 8;
  var cs = [[hx - rad, hy - rad, 0], [-hx + rad, hy - rad, Math.PI / 2], [-hx + rad, -hy + rad, Math.PI], [hx - rad, -hy + rad, Math.PI * 1.5]];
  for (var c = 0; c < 4; c++) for (var i = 0; i <= n; i++) {
    var a = cs[c][2] + i / n * Math.PI / 2;
    pts.push([cs[c][0] + Math.cos(a) * rad, cs[c][1] + Math.sin(a) * rad]);
  }
  return pts;
}
function strokeArc(x, y, z, r, a0, a1, lw, color) {
  var n = Math.max(3, Math.ceil(36 * Math.abs(a1 - a0) / TAU));
  ctx.beginPath();
  for (var i = 0; i <= n; i++) {
    var a = lerp(a0, a1, i / n), p = proj(x + Math.cos(a) * r, y + Math.sin(a) * r, z);
    if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
  }
  ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke();
}
function drawBoard(lv) {
  var bt = getBoard(save.board);
  var hx = lv.cols / 2 + BOARD_PAD, hy = lv.rows / 2 + BOARD_PAD, key = hx + ',' + hy;
  if (!boardCache || boardCache.key !== key) boardCache = { key: key, outer: rrPts(hx, hy, .72), inner: rrPts(hx - .2, hy - .2, .52) };
  var o = boardCache.outer, inn = boardCache.inner, cellPx = cam.F / cam.D;
  // ground shadow (fast 2-pass soft shadow without expensive Gaussian shadowBlur)
  pathPoly(o, -.3, .08, -.32); ctx.fillStyle = 'rgba(40,10,100,.16)'; ctx.fill();
  pathPoly(o, -.3, .04, -.16); ctx.fillStyle = 'rgba(40,10,100,.24)'; ctx.fill();
  // slab (stacked extrusion)
  var LAY = 7, bot = bt.slabBot, top = bt.slabTop;
  for (var i = 0; i <= LAY; i++) {
    var z = -.3 + i * (.1 + .3) / LAY;
    pathPoly(o, z); ctx.fillStyle = rgb(mix(bot, top, i / LAY)); ctx.fill();
  }
  // rim top surface
  pathPoly(o, .12);
  var rg = ctx.createLinearGradient(0, proj(0, hy, .12)[1], 0, proj(0, -hy, .12)[1]);
  rg.addColorStop(0, bt.rimA); rg.addColorStop(1, bt.rimB);
  ctx.fillStyle = rg; ctx.fill();
  // inner wall + floor
  pathPoly(inn, .12); ctx.fillStyle = bt.wall; ctx.fill();
  ctx.save();
  pathPoly(inn, .12); ctx.clip();
  pathPoly(inn, 0);
  var fg = ctx.createLinearGradient(0, proj(0, hy, 0)[1], 0, proj(0, -hy, 0)[1]);
  fg.addColorStop(0, bt.floorA); fg.addColorStop(1, bt.floorB);
  ctx.fillStyle = fg; ctx.fill();
  // theme floor finish (default classic stays pure & clean; pond / cosmos / obsidian / sakura / aurora)
  function srB(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
  if (bt.finish === 'pond') {
    // Koi pond: sunlit caustics, smooth river pebbles, ripples, bubbles, core + rare Koi & lily pads
    ctx.save();
    // 1. Sunlit water caustics (soft dancing aqua light ribbons)
    ctx.strokeStyle = 'rgba(224,242,254,.08)'; ctx.lineWidth = Math.max(2, cellPx * .16); ctx.lineCap = 'round';
    for (var cw = 0; cw < 4; cw++) {
      var wy = lerp(-hy * .65, hy * .65, cw / 3);
      var c0 = proj(-hx * .85, wy + Math.sin(now * .8 + cw) * .22, 0);
      var c1 = proj(0, wy + Math.cos(now * .9 + cw * 1.4) * .32, 0);
      var c2 = proj(hx * .85, wy + Math.sin(now * .7 + cw * 2) * .22, 0);
      ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.quadraticCurveTo(c1[0], c1[1], c2[0], c2[1]); ctx.stroke();
    }
    // 2. Smooth underwater river pebbles tucked in corners
    [[-hx * .74, -hy * .66, .20, '#0c4a6e'], [-hx * .56, -hy * .74, .14, '#155e75'], [hx * .72, hy * .66, .18, '#0c4a6e'], [hx * .58, hy * .74, .13, '#155e75']].forEach(function (pb) {
      var pp = proj(pb[0], pb[1], 0), pr = pb[2] * pp[2];
      ctx.fillStyle = pb[3]; ctx.beginPath(); ctx.ellipse(pp[0], pp[1], pr, pr * .76, pb[0], 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(165,243,252,.18)'; ctx.beginPath(); ctx.ellipse(pp[0] - pr * .2, pp[1] - pr * .2, pr * .42, pr * .25, pb[0], 0, TAU); ctx.fill();
    });
    for (var rp = 0; rp < 3; rp++) {
      var rPh = now * (0.22 + rp * 0.05) + rp * 0.37, rCyc = Math.floor(rPh), rpu = rPh - rCyc;
      var rx = lerp(-hx * .65, hx * .65, srB(rCyc * 17.3 + rp * 3)), ry = lerp(-hy * .65, hy * .65, srB(rCyc * 31.1 + rp * 5));
      var rpc = proj(rx, ry, 0);
      ctx.strokeStyle = 'rgba(236,254,255,' + ((1 - rpu) * 0.36).toFixed(2) + ')'; ctx.lineWidth = Math.max(1, cellPx * .02);
      ctx.beginPath(); ctx.arc(rpc[0], rpc[1], (0.18 + rpu * 0.95) * cellPx, 0, TAU); ctx.stroke();
    }
    // 3 permanent core Koi + occasional random special visiting Koi swimming in & away
    for (var kf = 0; kf < 3; kf++) {
      var kt = now * (0.31 + kf * 0.07) + kf * 2.4;
      var kx = (Math.sin(kt * 0.71) * 0.56 + Math.cos(kt * 1.37 + kf) * 0.24) * hx;
      var ky = (Math.cos(kt * 0.63 + kf) * 0.52 + Math.sin(kt * 1.19) * 0.26) * hy;
      var kdx = (0.56 * 0.71 * Math.cos(kt * 0.71) - 0.24 * 1.37 * Math.sin(kt * 1.37 + kf)) * hx;
      var kdy = (-0.52 * 0.63 * Math.sin(kt * 0.63 + kf) + 0.26 * 1.19 * Math.cos(kt * 1.19)) * hy;
      var pA = proj(kx, ky, 0), pB = proj(kx + kdx * 0.05, ky + kdy * 0.05, 0);
      drawKoiFish(ctx, pA[0], pA[1], Math.atan2(pB[1] - pA[1], pB[0] - pA[0]), cellPx * (0.74 - kf * 0.08), now, kf, 0.90);
    }
    for (var vf = 0; vf < 2; vf++) {
      var vPh = now * (0.075 + vf * 0.018) + vf * 0.43, vCyc = Math.floor(vPh), vU = vPh - vCyc;
      if (srB(vCyc * 19.7 + vf * 7) < 0.68 && vU < 0.78) {
        var u = vU / 0.78, ang = srB(vCyc * 43.1 + vf * 11) * TAU;
        var sx = Math.cos(ang + Math.PI) * hx * 0.95, sy = Math.sin(ang + Math.PI) * hy * 0.95;
        var dist = Math.hypot(hx, hy) * 1.45, curve = (srB(vCyc * 61.3 + vf) - 0.5) * 0.9;
        var vx = sx + Math.cos(ang) * dist * u - Math.sin(ang) * Math.sin(u * Math.PI) * curve;
        var vy = sy + Math.sin(ang) * dist * u + Math.cos(ang) * Math.sin(u * Math.PI) * curve;
        var vdx = Math.cos(ang) * dist - Math.sin(ang) * Math.cos(u * Math.PI) * Math.PI * curve;
        var vdy = Math.sin(ang) * dist + Math.cos(ang) * Math.cos(u * Math.PI) * Math.PI * curve;
        var pVA = proj(vx, vy, 0), pVB = proj(vx + vdx * 0.02, vy + vdy * 0.02, 0);
        var vStyle = 3 + (Math.floor(srB(vCyc * 89.3 + vf * 13) * 3) % 3);
        var vAlpha = Math.sin(u * Math.PI) * 0.94;
        drawKoiFish(ctx, pVA[0], pVA[1], Math.atan2(pVB[1] - pVA[1], pVB[0] - pVA[0]), cellPx * (0.78 - vf * 0.08), now, vStyle, vAlpha);
      }
    }
    // corner lily pads + pink lotus
    [[-hx * .66, hy * .56, .42, true], [hx * .64, -hy * .52, .36, false]].forEach(function (lp0) {
      var pc0 = proj(lp0[0], lp0[1], 0), lr = lp0[2] * pc0[2];
      ctx.fillStyle = 'rgba(34,197,94,.46)';
      ctx.beginPath(); ctx.moveTo(pc0[0], pc0[1]); ctx.arc(pc0[0], pc0[1], lr, 0.45, TAU - 0.25); ctx.closePath(); ctx.fill();
      if (lp0[3]) {
        ctx.fillStyle = 'rgba(244,114,182,.75)'; ctx.beginPath(); ctx.arc(pc0[0], pc0[1], lr * .34, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(253,224,71,.85)'; ctx.beginPath(); ctx.arc(pc0[0], pc0[1], lr * .14, 0, TAU); ctx.fill();
      }
    });
    // 3. Rising & popping underwater air bubbles
    for (var bb = 0; bb < 5; bb++) {
      var bPh = now * (0.19 + bb * 0.03) + bb * 0.21, bCyc = Math.floor(bPh), bU = bPh - bCyc;
      var bx = lerp(-hx * .72, hx * .72, srB(bCyc * 17.9 + bb * 3)) + Math.sin(now * 3 + bb) * 0.08;
      var by = lerp(-hy * .70, hy * .65, srB(bCyc * 29.7 + bb * 5)) + bU * 0.35;
      var bp = proj(bx, by, 0.01), ba = Math.sin(bU * Math.PI) * 0.55;
      ctx.strokeStyle = 'rgba(236,254,255,' + ba.toFixed(2) + ')'; ctx.lineWidth = Math.max(0.9, cellPx * .018);
      ctx.beginPath(); ctx.arc(bp[0], bp[1], cellPx * (0.035 + bU * 0.03), 0, TAU); ctx.stroke();
    }
    ctx.restore();
  } else if (bt.finish === 'cosmos') {
    // Rotating spiral galaxy + 3D ringed planet & moon + 4-point stars + gradient comet tails (scales to any board size)
    var pC = proj(-hx * 0.08, 0, 0), pTL = proj(-hx, hy, 0), pBL = proj(-hx, -hy, 0), pBR = proj(hx, -hy, 0), pPL = proj(hx * 0.64, hy * 0.56, 0);
    var cBW = pBR[0] - pBL[0], cBH = pBR[1] - pTL[1];
    drawGalaxyDecor(ctx, pC[0], pC[1], Math.min(cBW, cBH) * 0.44, pPL[0], pPL[1], Math.min(cBW, cBH) * 0.058, now, [pBL[0], pTL[1], cBW, cBH]);
  } else if (bt.finish === 'obsidian') {
    ctx.strokeStyle = 'rgba(56,189,248,.11)'; ctx.lineWidth = Math.max(1, cellPx * .018);
    for (var gx = -lv.cols / 2; gx <= lv.cols / 2; gx += 1) {
      var g0 = proj(gx, -hy, 0), g1 = proj(gx, hy, 0);
      ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.lineTo(g1[0], g1[1]); ctx.stroke();
    }
    for (var gy = -lv.rows / 2; gy <= lv.rows / 2; gy += 1) {
      var h0 = proj(-hx, gy, 0), h1 = proj(hx, gy, 0);
      ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.stroke();
    }
    var pNTL = proj(-hx, hy, 0), pNBL = proj(-hx, -hy, 0), pNBR = proj(hx, -hy, 0);
    var nBW = pNBR[0] - pNBL[0], nBH = pNBR[1] - pNTL[1];
    drawNeonDecor(ctx, pNBL[0], pNTL[1], nBW, nBH, now, Math.min(nBW, nBH) * 0.068);
  } else if (bt.finish === 'sakura') {
    // pre-rendered notched sakura blossom sprites + cached full tree canvas (zero per-frame tree/blossom cost)
    ctx.save();
    if (!window._sakuraSprites) {
      var sCols = ['rgba(255,241,242,.94)', 'rgba(251,207,232,.92)', 'rgba(249,168,212,.88)', 'rgba(244,114,182,.84)', 'rgba(253,164,175,.86)'];
      window._sakuraSprites = sCols.map(function (col) {
        var sc = document.createElement('canvas'); sc.width = 72; sc.height = 72;
        var sg = sc.getContext('2d'), r = 30;
        sg.translate(36, 36);
        sg.fillStyle = col; sg.strokeStyle = 'rgba(190,24,93,.22)'; sg.lineWidth = 1.3;
        for (var p = 0; p < 5; p++) {
          sg.save(); sg.rotate(p * TAU / 5);
          sg.beginPath(); sg.moveTo(0, 0);
          sg.bezierCurveTo(r * .34, -r * .28, r * .86, -r * .34, r * .98, -r * .11);
          sg.lineTo(r * .83, 0); sg.lineTo(r * .98, r * .11);
          sg.bezierCurveTo(r * .86, r * .34, r * .34, r * .28, 0, 0);
          sg.fill(); sg.stroke(); sg.restore();
        }
        sg.fillStyle = 'rgba(236,72,153,.24)'; sg.beginPath(); sg.arc(0, 0, r * .34, 0, TAU); sg.fill();
        sg.strokeStyle = 'rgba(190,24,93,.52)'; sg.lineWidth = 1.2;
        for (var st = 0; st < 6; st++) {
          var sa = st * TAU / 6;
          sg.beginPath(); sg.moveTo(0, 0); sg.lineTo(Math.cos(sa) * r * .30, Math.sin(sa) * r * .30); sg.stroke();
        }
        sg.fillStyle = 'rgba(190,24,93,.82)'; sg.beginPath(); sg.arc(0, 0, r * .16, 0, TAU); sg.fill();
        sg.fillStyle = 'rgba(253,224,71,.96)'; sg.beginPath(); sg.arc(0, 0, r * .085, 0, TAU); sg.fill();
        return sc;
      });
    }
    var _sSprites = window._sakuraSprites;
    var skKey = hx + ',' + hy + ',' + Math.round(cam.F) + ',' + Math.round(cam.cx) + ',' + Math.round(cam.cy) + ',' + W + 'x' + H + 'x' + DPR;
    if (!window._sakuraTreeCache || window._sakuraTreeCache.key !== skKey) {
      var tc = (window._sakuraTreeCache && window._sakuraTreeCache.cv) || document.createElement('canvas');
      tc.width = Math.max(1, Math.round(W * DPR)); tc.height = Math.max(1, Math.round(H * DPR));
      var tctx = tc.getContext('2d');
      tctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      function qW(a, b, c, t) {
        var u = 1 - t;
        return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      }
      var m0 = [-hx * 1.06, -hy * .92], m1 = [-hx * .64, -hy * .08], m2 = [-hx * .28, hy * .66];
      var r0 = qW(m0, m1, m2, .56), r1 = [-hx * .10, hy * .42], r2 = [hx * .16, hy * .72];
      var l0 = qW(m0, m1, m2, .48), l1 = [-hx * .80, hy * .24], l2 = [-hx * .82, hy * .64];
      var w0 = qW(l0, l1, l2, .55), w1 = [-hx * .92, hy * .44], w2 = [-hx * .94, hy * .78];
      var s0 = [hx * 1.06, hy * .20], s1 = [hx * .72, hy * .50], s2 = [hx * .34, hy * .78];
      var sb0 = qW(s0, s1, s2, .48), sb1 = [hx * .78, hy * .66], sb2 = [hx * .64, hy * .86];
      var sp0 = proj(-hx * .42, hy * .52, 0), sp1 = proj(hx * .62, hy * .58, 0);
      var spg = tctx.createRadialGradient(sp0[0], sp0[1], 0, sp0[0], sp0[1], cellPx * 3.1);
      spg.addColorStop(0, 'rgba(244,114,182,.24)'); spg.addColorStop(1, 'rgba(255,241,242,0)');
      tctx.fillStyle = spg; tctx.beginPath(); tctx.arc(sp0[0], sp0[1], cellPx * 3.1, 0, TAU); tctx.fill();
      var spg2 = tctx.createRadialGradient(sp1[0], sp1[1], 0, sp1[0], sp1[1], cellPx * 2.4);
      spg2.addColorStop(0, 'rgba(244,114,182,.20)'); spg2.addColorStop(1, 'rgba(255,241,242,0)');
      tctx.fillStyle = spg2; tctx.beginPath(); tctx.arc(sp1[0], sp1[1], cellPx * 2.4, 0, TAU); tctx.fill();
      function strokeBranchCached(a, b, c, wStart, wEnd) {
        var N = 12, left = [], right = [];
        for (var bi2 = 0; bi2 <= N; bi2++) {
          var t = bi2 / N, pt = qW(a, b, c, t);
          var p = proj(pt[0], pt[1], 0);
          var tx = 2 * (1 - t) * (b[0] - a[0]) + 2 * t * (c[0] - b[0]);
          var ty = 2 * (1 - t) * (b[1] - a[1]) + 2 * t * (c[1] - b[1]);
          var p2 = proj(pt[0] + tx * 0.05, pt[1] + ty * 0.05, 0);
          var dx = p2[0] - p[0], dy = p2[1] - p[1], dl = Math.hypot(dx, dy) || 1;
          var nx = -dy / dl, ny = dx / dl, hw = lerp(wStart, wEnd, t) * 0.5;
          left.push([p[0] + nx * hw, p[1] + ny * hw]);
          right.push([p[0] - nx * hw, p[1] - ny * hw]);
        }
        tctx.fillStyle = '#5c2638';
        tctx.beginPath(); tctx.moveTo(left[0][0], left[0][1]);
        for (var iL = 1; iL <= N; iL++) tctx.lineTo(left[iL][0], left[iL][1]);
        for (var iR = N; iR >= 0; iR--) tctx.lineTo(right[iR][0], right[iR][1]);
        tctx.closePath(); tctx.fill();
        tctx.strokeStyle = 'rgba(157,78,104,.28)'; tctx.lineWidth = Math.max(1, wStart * .16); tctx.lineCap = 'round';
        tctx.beginPath(); tctx.moveTo(left[1][0], left[1][1]);
        for (var iH = 2; iH < N; iH++) tctx.lineTo(left[iH][0], left[iH][1]);
        tctx.stroke();
      }
      strokeBranchCached(m0, m1, m2, Math.max(7.5, cellPx * .30), Math.max(1.8, cellPx * .055));
      strokeBranchCached(r0, r1, r2, Math.max(3.6, cellPx * .13), Math.max(1.2, cellPx * .04));
      strokeBranchCached(l0, l1, l2, Math.max(3.4, cellPx * .12), Math.max(1.2, cellPx * .04));
      strokeBranchCached(w0, w1, w2, Math.max(2.0, cellPx * .075), Math.max(1.0, cellPx * .035));
      strokeBranchCached(s0, s1, s2, Math.max(4.4, cellPx * .16), Math.max(1.3, cellPx * .045));
      strokeBranchCached(sb0, sb1, sb2, Math.max(2.2, cellPx * .08), Math.max(1.0, cellPx * .035));
      function srT(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
      var bScale = Math.max(1, (hx + hy) / 5.2);
      var subCnt = (lv.nodes && lv.nodes.length > 36) ? 4 : 3;
      var anchors = [
        qW(m0, m1, m2, .68), qW(m0, m1, m2, .85), m2,
        qW(l0, l1, l2, .55), l2, qW(w0, w1, w2, .6), w2,
        qW(r0, r1, r2, .52), r2,
        qW(s0, s1, s2, .42), qW(s0, s1, s2, .75), s2, qW(sb0, sb1, sb2, .58), sb2
      ];
      if (bScale > 1.25) anchors.push([0, hy * .78], qW(m0, m1, m2, .50), qW(s0, s1, s2, .22));
      for (var ai = 0; ai < anchors.length; ai++) {
        var anc = anchors[ai];
        for (var sub = 0; sub < subCnt; sub++) {
          var sd = ai * 13.7 + sub * 5.3;
          var ox = (srT(sd + 1) - 0.5) * 0.58 * (0.65 + 0.35 * bScale);
          var oy = (srT(sd + 2) - 0.5) * 0.46 * (0.65 + 0.35 * bScale);
          var rad = (0.21 + srT(sd + 3) * 0.15) * (0.85 + 0.15 * bScale);
          var bc = proj(anc[0] + ox, anc[1] + oy, 0), sz = rad * bc[2] * 2.4;
          var spr = _sSprites[(ai + sub) % _sSprites.length];
          tctx.drawImage(spr, bc[0] - sz * .5, bc[1] - sz * .5, sz, sz);
        }
      }
      [[-hx * .64, -hy * .78, .3], [-hx * .48, -hy * .84, 1.1], [hx * .58, -hy * .76, -.5], [hx * .74, -hy * .68, .8], [hx * .42, -hy * .82, 1.8]].forEach(function (fp) {
        var fpp = proj(fp[0], fp[1], 0);
        tctx.fillStyle = 'rgba(244,114,182,.36)';
        tctx.beginPath(); tctx.ellipse(fpp[0], fpp[1], cellPx * .095, cellPx * .052, fp[2], 0, TAU); tctx.fill();
      });
      window._sakuraTreeCache = { key: skKey, cv: tc };
    }
    ctx.drawImage(window._sakuraTreeCache.cv, 0, 0, W, H);
    function boardBlossom(wpt, rad, colIdx, rot, alphaMul) {
      var bc = proj(wpt[0], wpt[1], 0), sz = rad * bc[2] * 2.4;
      var spr = _sSprites[(colIdx | 0) % _sSprites.length];
      ctx.save();
      if (alphaMul !== undefined && alphaMul < 1) ctx.globalAlpha *= alphaMul;
      ctx.translate(bc[0], bc[1]); ctx.rotate(rot || 0);
      ctx.drawImage(spr, -sz * .5, -sz * .5, sz, sz);
      ctx.restore();
    }
    // petals & occasional whole 5-petal flowers drifting across full board in randomized directions
    function srW(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
    var dpCnt = (lv.nodes && lv.nodes.length > 36) ? 12 : 8;
    for (var dp = 0; dp < dpCnt; dp++) {
      var spd = 0.068 + dp * 0.011, ph = now * spd + dp * 0.19;
      var cyc = Math.floor(ph), u = ph - cyc;
      var sx = lerp(-hx * 0.80, hx * 0.80, srW(cyc * 13.7 + dp * 3.3));
      var sy = lerp(hy * 0.14, hy * 0.78, srW(cyc * 27.1 + dp * 5.9));
      var ang = lerp(-Math.PI * 0.88, -Math.PI * 0.12, srW(cyc * 43.3 + dp * 7.1));
      var dist = lerp(hx * 0.95, hx * 1.95, srW(cyc * 59.9 + dp * 9.7));
      var wx = sx + Math.cos(ang) * dist * u + Math.sin(now * 1.6 + dp * 2.1) * 0.24;
      var wy = sy + Math.sin(ang) * dist * u + Math.cos(now * 1.2 + dp) * 0.16;
      var p2 = proj(wx, wy, 0.01), pa = Math.sin(u * Math.PI) * 0.78;
      var spinDir = srW(cyc * 71.1 + dp) > 0.5 ? 1 : -1;
      ctx.fillStyle = dp % 2 ? 'rgba(244,114,182,' + pa.toFixed(2) + ')' : 'rgba(251,207,232,' + (pa * 1.1).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(p2[0], p2[1], cellPx * .09, cellPx * .05, spinDir * now * (1.1 + dp * 0.15) + dp, 0, TAU); ctx.fill();
    }
    for (var ff = 0; ff < 3; ff++) {
      var fSpd = 0.08 + ff * 0.018, fPh = now * fSpd + ff * 0.37;
      var fCyc = Math.floor(fPh), fU = fPh - fCyc;
      if (fU < 0.80) {
        var u0 = fU / 0.80;
        var fsx = lerp(-hx * 0.72, hx * 0.72, srW(fCyc * 19.3 + ff * 4.1));
        var fsy = lerp(hy * 0.18, hy * 0.74, srW(fCyc * 31.7 + ff * 6.3));
        var fang = lerp(-Math.PI * 0.86, -Math.PI * 0.14, srW(fCyc * 47.9 + ff * 8.7));
        var fdist = lerp(hx * 0.85, hx * 1.85, srW(fCyc * 67.1 + ff * 11.3));
        var fwx = fsx + Math.cos(fang) * fdist * u0 + Math.sin(now * 1.5 + ff * 2.8) * 0.28;
        var fwy = fsy + Math.sin(fang) * fdist * u0 + Math.cos(now * 1.1 + ff) * 0.18;
        var fSpin = (srW(fCyc * 83.7 + ff) > 0.5 ? 1 : -1) * now * (1.2 + ff * 0.35);
        var fa = Math.sin(u0 * Math.PI) * 0.86;
        boardBlossom([fwx, fwy], 0.21 - ff * 0.02, fCyc % 2 ? 0 : 2, fSpin, fa);
      }
    }
    ctx.restore();
  } else if (bt.finish === 'xmas') {
    var pXTL = proj(-hx, hy, 0), pXBL = proj(-hx, -hy, 0), pXBR = proj(hx, -hy, 0);
    var xBW = pXBR[0] - pXBL[0], xBH = pXBR[1] - pXTL[1];
    drawXmasDecor(ctx, pXBL[0], pXTL[1], xBW, xBH, now, Math.min(xBW, xBH) * 0.068);
  }
  // inner shadow
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H);
  for (i = 0; i < inn.length; i++) { var p = proj(inn[i][0], inn[i][1], 0); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
  ctx.closePath();
  ctx.shadowColor = bt.innerShadCol; ctx.shadowBlur = Math.min(10, cellPx * .18); ctx.shadowOffsetY = cellPx * .08;
  ctx.fillStyle = bt.innerShad; ctx.fill('evenodd');
  ctx.restore();
  // sockets (single batched path + subtle under-paint bloom as discs link) & sculpted cutout blocker caps
  ctx.beginPath();
  for (i = 0; i < lv.nodes.length; i++) {
    var n = lv.nodes[i], sr = DISC_R + .1;
    for (var si2 = 0; si2 < 24; si2++) {
      var sp2 = proj(n.x + CC24[si2] * sr, n.y + CS24[si2] * sr, 0);
      if (si2) ctx.lineTo(sp2[0], sp2[1]); else ctx.moveTo(sp2[0], sp2[1]);
    }
    ctx.closePath();
  }
  ctx.fillStyle = bt.socket; ctx.fill();
  if (!lv.demo && lv.paintInfo) {
    for (i = 0; i < lv.nodes.length; i++) {
      var np = lv.nodes[i];
      if (np.blueV > 0.01) {
        pathDisc(np.x, np.y, 0, DISC_R + .085);
        ctx.fillStyle = rgb(lv.paintInfo.avg[np.i], 0.36 * np.blueV);
        ctx.fill();
      }
    }
  }
  if (lv.mask) {
    var capPts = rrPts(0.36, 0.36, 0.12);
    for (var ci = 0; ci < lv.mask.length; ci++) {
      if (lv.mask[ci]) continue;
      var cgx = ci % lv.cols, cgy = (ci / lv.cols) | 0;
      var cx0 = cgx - (lv.cols - 1) / 2, cy0 = (lv.rows - 1) / 2 - cgy;
      pathPoly(capPts, 0.01, cx0, cy0); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fill();
      pathPoly(capPts, 0.05, cx0, cy0); ctx.fillStyle = bt.wall; ctx.fill();
      ctx.lineWidth = Math.max(1, cellPx * .02); ctx.strokeStyle = bt.rimLine; ctx.stroke();
      var dp = proj(cx0, cy0, 0.05), ds = cellPx * 0.10;
      ctx.fillStyle = bt.rimLine; ctx.beginPath(); ctx.moveTo(dp[0], dp[1] - ds); ctx.lineTo(dp[0] + ds, dp[1]); ctx.lineTo(dp[0], dp[1] + ds); ctx.lineTo(dp[0] - ds, dp[1]); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  // rim highlight
  pathPoly(inn, .12); ctx.lineWidth = Math.max(1, cellPx * .02); ctx.strokeStyle = bt.rimLine; ctx.stroke();
}
function ribbon(ax, ay, bx, by, w, z) {
  var dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w;
  var p1 = proj(ax + nx, ay + ny, z), p2 = proj(bx + nx, by + ny, z), p3 = proj(bx - nx, by - ny, z), p4 = proj(ax - nx, ay - ny, z);
  ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath();
}

function drawTexTri(img, u0, v0, u1, v1, u2, v2, p0, p1, p2, bleed) {
  var du1 = u1 - u0, dv1 = v1 - v0, du2 = u2 - u0, dv2 = v2 - v0;
  var det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-6) return;
  var x0 = p0[0], y0 = p0[1], x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
  var dx1 = x1 - x0, dy1 = y1 - y0, dx2 = x2 - x0, dy2 = y2 - y0;
  var a = (dx1 * dv2 - dx2 * dv1) / det;
  var b = (dy1 * dv2 - dy2 * dv1) / det;
  var c = (du1 * dx2 - du2 * dx1) / det;
  var d = (du1 * dy2 - du2 * dy1) / det;
  var e = x0 - a * u0 - c * v0;
  var f = y0 - b * u0 - d * v0;
  var mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3;
  function pad(px, py) { var lx = px - mx, ly = py - my, ll = Math.hypot(lx, ly) || 1; return [px + lx / ll * bleed, py + ly / ll * bleed]; }
  var q0 = pad(x0, y0), q1 = pad(x1, y1), q2 = pad(x2, y2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath();
  ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}
function drawBoardTex3D(lv, src, z, smooth, clipPts, bleed) {
  var colsG = Math.max(lv.cols, 6), rowsG = Math.max(lv.rows, 6);
  var hw = lv.cols / 2, hh = lv.rows / 2, sw = src.width, sh = src.height;
  ctx.save();
  if (clipPts) { pathPoly(clipPts, z); ctx.clip(); }
  ctx.imageSmoothingEnabled = !!smooth;
  if (smooth) ctx.imageSmoothingQuality = 'high';
  for (var r = 0; r < rowsG; r++) {
    var v0 = r / rowsG * sh, v1 = (r + 1) / rowsG * sh;
    var wy0 = lerp(hh, -hh, r / rowsG), wy1 = lerp(hh, -hh, (r + 1) / rowsG);
    for (var c = 0; c < colsG; c++) {
      var u0 = c / colsG * sw, u1 = (c + 1) / colsG * sw;
      var wx0 = lerp(-hw, hw, c / colsG), wx1 = lerp(-hw, hw, (c + 1) / colsG);
      var p00 = proj(wx0, wy0, z), p10 = proj(wx1, wy0, z), p11 = proj(wx1, wy1, z), p01 = proj(wx0, wy1, z);
      drawTexTri(src, u0, v0, u1, v0, u1, v1, p00, p10, p11, bleed);
      drawTexTri(src, u0, v0, u1, v1, u0, v1, p00, p11, p01, bleed);
    }
  }
  ctx.restore();
}
function drawBoardSheen3D(lv, z, u, clipPts) {
  if (u <= 0 || u >= 1) return;
  var hw = lv.cols / 2, hh = lv.rows / 2;
  var band = hw * 0.55, sweep = lerp(-hw - band, hw + band, easeInOut(u));
  ctx.save();
  if (clipPts) { pathPoly(clipPts, z); ctx.clip(); }
  ctx.beginPath();
  var p0 = proj(sweep - band * 0.5, hh + 0.1, z), p1 = proj(sweep + band * 0.35, hh + 0.1, z);
  var p2 = proj(sweep + band * 0.05, -hh - 0.1, z), p3 = proj(sweep - band * 0.8, -hh - 0.1, z);
  ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,' + (0.28 * Math.sin(u * Math.PI)).toFixed(3) + ')';
  ctx.fill();
  ctx.restore();
}
function winTimings(lv) {
  var N = lv.N, step = Math.min(0.03, 0.72 / N);
  var M0 = N * step + 0.12, MD = 0.58, D0 = M0 + MD + 0.04;
  return { step: step, M0: M0, MD: MD, D0: D0 };
}
function spawnBoardSparkles(lv) {
  for (var i = 0; i < 24; i++) {
    var wx = (Math.random() - 0.5) * lv.cols, wy = (Math.random() - 0.5) * lv.rows;
    var p = proj(wx, wy, 0.08);
    fx.push({ type: 'twinkle', x: p[0], y: p[1], t: -Math.random() * 0.9, dur: 0.75 + Math.random() * 0.4, s: DISC_R * p[2] * (0.28 + Math.random() * 0.28) });
  }
}

function drawSeg(a, b, p, alpha, glow, col) {
  if (p <= 0.001) return;
  var ex = lerp(a.x, b.x, p), ey = lerp(a.y, b.y, p);
  ctx.globalAlpha = alpha;
  var baseCol = col || COL.blueTop, deepCol = col ? mix(col, BLACK, 0.36) : [26, 63, 154];
  ribbon(a.x, a.y, ex, ey, .115, 0.0); ctx.fillStyle = rgb(deepCol); ctx.fill();
  ribbon(a.x, a.y, ex, ey, .105, .045); ctx.fillStyle = rgb(baseCol); ctx.fill();
  ribbon(a.x, a.y, ex, ey, .045, .05); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  var ep = proj(ex, ey, .045); ctx.beginPath(); ctx.arc(ep[0], ep[1], .105 * ep[2], 0, TAU); ctx.fillStyle = rgb(baseCol); ctx.fill();
  if (glow > 0) { ctx.globalAlpha = alpha * glow; ribbon(a.x, a.y, ex, ey, .1, .06); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.globalAlpha = 1;
}
function drawRubber(head) {
  var hover = nodeAt(ptr.x, ptr.y, 0.3);
  if (hover === head) return;
  var dx = ptr.x - head.x, dy = ptr.y - head.y, L = Math.hypot(dx, dy), maxL = 2.4;
  var tx = ptr.x, ty = ptr.y;
  if (L > maxL) { tx = head.x + dx / L * maxL; ty = head.y + dy / L * maxL; }
  var rCol = (level && level.paintInfo && !level.demo) ? level.paintInfo.disp[head.i] : [47, 128, 255];
  ctx.globalAlpha = .65;
  ribbon(head.x, head.y, tx, ty, .1, .03); ctx.fillStyle = rgb(rCol); ctx.fill();
  pathCircle(tx, ty, .03, .1); ctx.fill();
  ctx.globalAlpha = 1;
}
function drawGuideLine(lv) {
  var head = chain.length ? chain[chain.length - 1] : lv.byNum[1];
  var pt = unproj(pencil.x, pencil.y + 0, DISC_H);
  ctx.globalAlpha = .75; ribbon(head.x, head.y, pt[0], pt[1], .085, .04); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1;
}
function dropZ(t) {
  if (t < 0) return 9;
  if (t < .42) { var u = 1 - t / .42; return 8 * u * u; }
  if (t < .68) return .32 * Math.sin((t - .42) / .26 * Math.PI);
  return 0;
}
function drawText(str, x, y, z, size, fill, scale, shadow) {
  var e = 0.05, c0 = proj(x, y, z), cx1 = proj(x + e, y, z), cy1 = proj(x, y - e, z);
  var m = 1 / e / 100;
  ctx.save();
  ctx.transform((cx1[0] - c0[0]) * m, (cx1[1] - c0[1]) * m, (cy1[0] - c0[0]) * m, (cy1[1] - c0[1]) * m, c0[0], c0[1]);
  ctx.scale(scale, scale);
  ctx.font = '900 ' + (size * 100) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var oy = size * 100 * 0.04;
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(str, 2.5, oy + 4); }
  ctx.fillStyle = fill; ctx.fillText(str, 0, oy);
  ctx.restore();
}
function drawNode(n, lv, morphP) {
  var drop = dropZ(n.spawn);
  if (n.spawn < 0) return;
  morphP = morphP || 0;
  var wt = (gameState === 'won' && mode === 'play') ? winTimings(lv) : null;
  var hop = 0;
  if (wt) {
    var lt = winClock - (n.order - 1) * wt.step;
    hop = Math.sin(clamp(lt / 0.34, 0, 1) * Math.PI) * 0.34 * (1 - morphP);
    if (lt > 0 && lt < 0.04) n.bounce = Math.max(n.bounce, 0.55);
  }
  var bounce = n.bounce > 0 ? Math.sin((1 - n.bounce) * Math.PI) * .2 * n.bounce * (1 - morphP) : 0;
  var pressDip = n.press * .07;
  var z0 = (drop + hop + bounce - pressDip) * (1 - morphP * 0.88);
  var sh = n.shake > 0 ? Math.sin(n.shake * 38) * .07 * n.shake : 0;
  var x = n.x + sh, y = n.y;
  var r = DISC_R * (1 + (n.bounce > 0 ? .05 * Math.sin((1 - n.bounce) * Math.PI) : 0));
  var hh = lerp(DISC_H, 0.022, morphP);
  var bt = lerp(0, 1, n.blueV);
  var targetTop = (lv.paintInfo && !lv.demo) ? lv.paintInfo.disp[n.i] : COL.blueTop;
  var targetSide = (lv.paintInfo && !lv.demo) ? mix(targetTop, BLACK, 0.36) : COL.blueSide;
  if (morphP > 0 && lv.paintInfo && !lv.demo) {
    targetTop = mix(targetTop, lv.paintInfo.avg[n.i], morphP);
    targetSide = mix(targetTop, BLACK, 0.25);
  }
  var bTheme = getBoard(save.board);
  var top = mix(bTheme.greyTop, targetTop, bt), side = mix(bTheme.greySide, targetSide, bt);
  if (n.miss > 0) { var m = Math.min(1, n.miss * 1.4); top = mix(top, COL.redTop, m); side = mix(side, COL.redSide, m); }
  var sa = (0.26 / (1 + Math.max(0, z0) * 2.2)) * (1 - morphP);
  if (sa > 0.01) {
    pathDisc(x + .09 + Math.max(0, z0) * .12, y - .11 - Math.max(0, z0) * .15, 0, r * (1.08 + Math.max(0, z0) * .15));
    ctx.fillStyle = 'rgba(32,18,98,' + sa + ')'; ctx.fill();
  }
  var zt = z0 + hh, c0 = proj(x, y, zt), R = r * c0[2];
  if (morphP > 0.005) {
    var hs = lerp(r, 0.504, morphP), cr = Math.max(0.004, lerp(r * 0.99, 0.004, Math.pow(morphP, 0.5)));
    var sqPts = rrPts(hs, hs, cr);
    var lay = morphP > 0.85 ? 1 : 5;
    for (var sIdx = 0; sIdx < lay; sIdx++) {
      var f2 = lay === 1 ? 1 : sIdx / (lay - 1);
      pathPoly(sqPts, z0 + hh * sIdx / lay, x, y);
      ctx.fillStyle = rgb(mix(mix(side, BLACK, .14), top, f2 * 0.6)); ctx.fill();
    }
    pathPoly(sqPts, zt, x, y);
    ctx.fillStyle = rgb(top); ctx.fill();
    if (morphP < 0.75) {
      ctx.lineWidth = Math.max(1, R * 0.04 * (1 - morphP / 0.75));
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.stroke();
    }
  } else {
    var LAY = (lv.nodes && lv.nodes.length > 36) ? 3 : 5;
    var ck = bTheme.id + '|' + ((bt * 100 + 0.5) | 0) + '|' + (n.miss > 0 ? ((n.miss * 50 + 0.5) | 0) : 0) + '|' + LAY;
    if (n._cKey !== ck) {
      n._cKey = ck;
      n._cSides = [];
      for (var i = 0; i < LAY; i++) {
        var f = i / (LAY - 1);
        n._cSides.push(rgb(mix(mix(side, BLACK, .18), mix(side, WHITE, .12), f)));
      }
      n._cG0 = rgb(mix(top, WHITE, .3));
      n._cG1 = rgb(top);
      n._cG2 = rgb(mix(top, BLACK, .14));
      n._cRimHi = rgb(mix(top, WHITE, .35), .55);
      n._cRimLo = rgb(mix(top, BLACK, .3), .35);
    }
    for (var i = 0; i < LAY; i++) {
      pathDisc(x, y, z0 + hh * i / LAY, r);
      ctx.fillStyle = n._cSides[i]; ctx.fill();
    }
    pathDisc(x, y, zt, r);
    var g = ctx.createRadialGradient(c0[0] - R * .35, c0[1] - R * .45, R * .05, c0[0], c0[1], R * 1.25);
    g.addColorStop(0, n._cG0); g.addColorStop(.55, n._cG1); g.addColorStop(1, n._cG2);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = n._cRimHi;
    pathDisc(x, y, zt, r * .86); ctx.lineWidth = Math.max(1, R * .045); ctx.stroke();
    pathDisc(x, y, zt, r); ctx.lineWidth = Math.max(1, R * .04); ctx.strokeStyle = n._cRimLo; ctx.stroke();
  }
  var textA = 1 - clamp(morphP * 2.4, 0, 1);
  if (n.known && textA > 0.01) {
    var age = now - n.revealT, sc = 1;
    if (age < .38) sc = Math.max(0.05, easeOutBack(clamp(age / .38, 0, 1)));
    var str = String(n.num), sz = str.length > 1 ? .48 : .56;
    if (textA < 0.99) { ctx.save(); ctx.globalAlpha = textA; }
    drawText(str, x, y, zt, sz, bt > 0.45 ? '#ffffff' : bTheme.numFill, sc, bt > 0.45 ? 'rgba(10,16,52,.5)' : bTheme.numShad);
    if (textA < 0.99) ctx.restore();
  } else if (!n.known && textA > 0.01) {
    if (textA < 0.99) { ctx.save(); ctx.globalAlpha = textA; }
    pathDisc(x, y, zt, r * .5); ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.fill();
    ctx.lineWidth = Math.max(1, R * .04); ctx.strokeStyle = bTheme.blankRing; ctx.stroke();
    if (textA < 0.99) ctx.restore();
  }
  if (n.press > 0.01 && !n.known && morphP < 0.05) {
    var lw = Math.max(2, R * .2);
    strokeArc(x, y, zt, r + .13, 0, TAU, lw, 'rgba(255,255,255,.28)');
    strokeArc(x, y, zt, r + .13, -Math.PI / 2, -Math.PI / 2 + TAU * n.press, lw, '#ffe14a');
  }
  if (n.hintT > 0 && morphP < 0.05) {
    var pa = Math.min(1, n.hintT) * (.55 + .45 * Math.sin(now * 9));
    strokeArc(x, y, zt, r + .12, 0, TAU, Math.max(2, R * .22), 'rgba(255,217,58,' + pa + ')');
  }
}
var frogState = { key: '', cyc: -1, prev: null, cur: null };
function drawBoardTop(lv, alpha) {
  if (!lv || !lv.nodes || !lv.nodes.length || alpha <= 0.01) return;
  if (getBoard(save.board).finish !== 'pond') return;
  function srF(seed) { var v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); }
  var hx = lv.cols / 2 + BOARD_PAD, hy = lv.rows / 2 + BOARD_PAD, cellPx = cam.F / cam.D;
  var lilyX = -hx * 0.66, lilyY = hy * 0.56;
  function spotForNode(nd) { return { x: nd.x + 0.22, y: nd.y - 0.18, z: DISC_H + 0.02, lily: false, node: nd }; }
  function nextSpot(from, cyc) {
    if (from.lily) {
      var near = lv.nodes.slice().sort(function (a, b) { return Math.hypot(a.x - lilyX, a.y - lilyY) - Math.hypot(b.x - lilyX, b.y - lilyY); });
      var pick = near[Math.floor(srF(cyc * 23.1) * Math.min(3, near.length))];
      return spotForNode(pick);
    }
    if (Math.hypot(from.x - lilyX, from.y - lilyY) < 1.9 && srF(cyc * 17.3) < 0.34) {
      return { x: lilyX, y: lilyY, z: 0.02, lily: true, node: null };
    }
    var opts = (from.node && from.node.adj && from.node.adj.length) ? from.node.adj : lv.nodes;
    var nd = opts[Math.floor(srF(cyc * 31.7) * opts.length)];
    return spotForNode(nd);
  }
  var fPh = now * 0.25, fCyc = Math.floor(fPh), fU = fPh - fCyc;
  var lKey = lv.cols + 'x' + lv.rows + ':' + lv.nodes.length;
  if (frogState.key !== lKey || Math.abs(fCyc - frogState.cyc) > 2) {
    var start = { x: lilyX, y: lilyY, z: 0.02, lily: true, node: null };
    frogState = { key: lKey, cyc: fCyc, prev: start, cur: nextSpot(start, fCyc) };
  } else if (frogState.cyc !== fCyc) {
    frogState.cyc = fCyc;
    frogState.prev = frogState.cur;
    frogState.cur = nextSpot(frogState.cur, fCyc);
  }
  var s0 = frogState.prev, s1 = frogState.cur;
  var hU = fU < 0.20 ? easeInOut(fU / 0.20) : 1;
  var hopP = fU < 0.20 ? Math.sin(hU * Math.PI) : 0;
  var landP = (fU >= 0.20 && fU < 0.30) ? Math.sin(((fU - 0.20) / 0.10) * Math.PI) : 0;
  var fx = lerp(s0.x, s1.x, hU), fy = lerp(s0.y, s1.y, hU), fz = lerp(s0.z, s1.z, hU) + hopP * 0.26;
  var pCur = proj(fx, fy, fz), pFrom = proj(s0.x, s0.y, s0.z), pTo = proj(s1.x, s1.y, s1.z);
  var ang = Math.atan2(pTo[1] - pFrom[1], pTo[0] - pFrom[0]);
  if (fU >= 0.20) ang += Math.sin(fCyc * 5.1) * 0.28;
  if (fU >= 0.20 && fU < 0.44) {
    var ru = (fU - 0.20) / 0.24;
    ctx.strokeStyle = (s1.lily ? 'rgba(236,254,255,' : 'rgba(134,239,172,') + ((1 - ru) * 0.48 * alpha).toFixed(2) + ')';
    ctx.lineWidth = Math.max(1.2, cellPx * 0.025);
    ctx.beginPath(); ctx.arc(pTo[0], pTo[1], cellPx * (0.14 + ru * 0.30), 0, TAU); ctx.stroke();
  }
  drawPondFrog(ctx, pCur[0], pCur[1], ang, cellPx * 0.44, hopP, now, alpha, landP);
  // 4. Occasional skimming iridescent dragonfly over the pond surface
  var dPh = now * 0.11, dCyc = Math.floor(dPh), dU = dPh - dCyc;
  if (srF(dCyc * 47.3) < 0.55 && dU < 0.62) {
    var du = dU / 0.62, dang = srF(dCyc * 61.7) * TAU;
    var dsx = Math.cos(dang + Math.PI) * hx * 1.05, dsy = Math.sin(dang + Math.PI) * hy * 1.05;
    var ddist = Math.hypot(hx, hy) * 1.65;
    var dfx = dsx + Math.cos(dang) * ddist * du + Math.sin(du * TAU * 2) * 0.35;
    var dfy = dsy + Math.sin(dang) * ddist * du + Math.cos(du * TAU * 1.5) * 0.25;
    var dp0 = proj(dfx, dfy, DISC_H + 0.16), dp1 = proj(dfx + Math.cos(dang) * 0.1, dfy + Math.sin(dang) * 0.1, DISC_H + 0.16);
    var dfAng = Math.atan2(dp1[1] - dp0[1], dp1[0] - dp0[0]), dfSc = cellPx * 0.26, da = Math.sin(du * Math.PI) * alpha;
    ctx.save(); ctx.translate(dp0[0], dp0[1]); ctx.rotate(dfAng); ctx.globalAlpha *= da;
    var wFlap = Math.sin(now * 42) * 0.25;
    ctx.fillStyle = 'rgba(224,242,254,.55)';
    for (var s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.ellipse(dfSc * 0.1, s * dfSc * (0.48 + wFlap * 0.2), dfSc * 0.16, dfSc * 0.48, s * 0.25, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-dfSc * 0.12, s * dfSc * (0.38 - wFlap * 0.15), dfSc * 0.12, dfSc * 0.38, s * -0.18, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = Math.max(1.6, dfSc * 0.14); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-dfSc * 0.65, 0); ctx.lineTo(dfSc * 0.45, 0); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(dfSc * 0.45, 0, dfSc * 0.13, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
function drawCandidates(lv) {
  var head = chain[chain.length - 1]; if (!head) return;
  var next = chain.length + 1, candRGB = getBoard(save.board).candRGB;
  head.adj.forEach(function (n) {
    if (n.linked) return;
    if (n.known && n.num !== next) return;
    var z = DISC_H + .01, a = .3 + .22 * Math.sin(now * 6 + n.i);
    var c0 = proj(n.x, n.y, z);
    strokeArc(n.x, n.y, z + .0, DISC_R + .08, 0, TAU, Math.max(2, DISC_R * c0[2] * .13), 'rgba(' + candRGB + ',' + a + ')');
  });
}
function toolShadow(g, x, y, u, tilt, bob) {
  g.save(); g.translate(x, y);
  g.save(); g.translate(u * .1, u * .14); g.rotate(1.8); g.scale(.3, 1);
  var sg = g.createRadialGradient(0, -u * 1.15, 0, 0, -u * 1.15, u * 1.3);
  sg.addColorStop(0, 'rgba(40,20,110,.3)'); sg.addColorStop(1, 'rgba(40,20,110,0)');
  g.fillStyle = sg; g.beginPath(); g.arc(0, -u * 1.15, u * 1.3, 0, TAU); g.fill(); g.restore();
  if (bob) g.translate(0, bob);
  g.rotate(tilt);
}
function drawPencil(g, x, y, u, tm) {
  toolShadow(g, x, y, u, .56, 0);
  var hw = u * .4, wood = u * .85, bodyEnd = u * 3.0, fer = u * .42, er = u * .55;
  g.fillStyle = '#f6d3a3'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-hw, -wood); g.lineTo(hw, -wood); g.closePath(); g.fill();
  g.fillStyle = 'rgba(196,128,66,.4)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(hw, -wood); g.lineTo(hw * .15, -wood); g.closePath(); g.fill();
  var gl = u * .3; g.fillStyle = '#2f2f3a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-hw * gl / wood, -gl); g.lineTo(hw * gl / wood, -gl); g.closePath(); g.fill();
  var bg = g.createLinearGradient(-hw, 0, hw, 0);
  bg.addColorStop(0, '#ffe66e'); bg.addColorStop(.42, '#ffd21c'); bg.addColorStop(1, '#df9600');
  g.fillStyle = bg; g.fillRect(-hw, -bodyEnd, hw * 2, bodyEnd - wood + .5);
  g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-hw * .6, -bodyEnd, hw * .2, bodyEnd - wood);
  g.fillStyle = 'rgba(150,80,0,.28)'; g.fillRect(hw * .35, -bodyEnd, hw * .14, bodyEnd - wood);
  var fg = g.createLinearGradient(-hw, 0, hw, 0);
  fg.addColorStop(0, '#f2f3f8'); fg.addColorStop(.4, '#c4c8d6'); fg.addColorStop(1, '#8d92a6');
  g.fillStyle = fg; g.fillRect(-hw, -bodyEnd - fer, hw * 2, fer);
  g.fillStyle = 'rgba(70,75,100,.35)'; g.fillRect(-hw, -bodyEnd - fer * .62, hw * 2, u * .04); g.fillRect(-hw, -bodyEnd - fer * .3, hw * 2, u * .04);
  var ey = -bodyEnd - fer - er, rr = u * .22;
  g.beginPath(); g.moveTo(-hw, ey + er); g.lineTo(-hw, ey + rr); g.quadraticCurveTo(-hw, ey, -hw + rr, ey); g.lineTo(hw - rr, ey); g.quadraticCurveTo(hw, ey, hw, ey + rr); g.lineTo(hw, ey + er); g.closePath();
  var eg = g.createLinearGradient(-hw, 0, hw, 0); eg.addColorStop(0, '#ffb3cb'); eg.addColorStop(.5, '#ff8fb1'); eg.addColorStop(1, '#e8608d');
  g.fillStyle = eg; g.fill();
  g.restore();
}
function drawBrush(g, x, y, u, col, tm) {
  var sway = Math.sin(tm * 6.5) * .085;
  toolShadow(g, x, y, u, .54 + sway, Math.sin(tm * 5) * u * .06);
  var hw = u * .36, tip = u * 1.12, fer = u * .72, bodyEnd = u * 4.0;
  g.fillStyle = '#3b2416';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-hw * 1.15, -tip * .45, -hw * .82, -tip); g.lineTo(hw * .82, -tip); g.quadraticCurveTo(hw * 1.15, -tip * .45, 0, 0); g.fill();
  g.fillStyle = col || '#38bdf8';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-hw * .95, -tip * .35, -hw * .62, -tip * .62); g.quadraticCurveTo(0, -tip * .48, hw * .62, -tip * .62); g.quadraticCurveTo(hw * .95, -tip * .35, 0, 0); g.fill();
  var fg = g.createLinearGradient(-hw, 0, hw, 0); fg.addColorStop(0, '#f8fafc'); fg.addColorStop(.5, '#cbd5e1'); fg.addColorStop(1, '#64748b');
  g.fillStyle = fg; g.fillRect(-hw * .85, -tip - fer, hw * 1.7, fer + .5);
  var hg = g.createLinearGradient(-hw, 0, hw, 0); hg.addColorStop(0, '#38bdf8'); hg.addColorStop(.45, '#0284c7'); hg.addColorStop(1, '#075985');
  g.fillStyle = hg;
  g.beginPath(); g.moveTo(-hw * .82, -tip - fer); g.lineTo(hw * .82, -tip - fer); g.quadraticCurveTo(hw * .55, -bodyEnd, 0, -bodyEnd); g.quadraticCurveTo(-hw * .55, -bodyEnd, -hw * .82, -tip - fer); g.fill();
  // wet paint shimmer droplet
  g.fillStyle = 'rgba(255,255,255,' + (.35 + .25 * Math.sin(tm * 7)) + ')'; g.beginPath(); g.arc(-hw * .22, -tip * .28, hw * .2, 0, TAU); g.fill();
  g.restore();
}
function drawFountainPen(g, x, y, u, tm) {
  toolShadow(g, x, y, u, .45 + Math.sin(tm * 4) * .045, 0);
  var hw = u * .4, nib = u * 1.1, col = u * .28, bodyEnd = u * 4.05;
  var ng = g.createLinearGradient(-hw, 0, hw, 0); ng.addColorStop(0, '#fef08a'); ng.addColorStop(.5, '#f59e0b'); ng.addColorStop(1, '#b45309');
  g.fillStyle = ng;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-hw * .92, -nib * .55); g.lineTo(-hw * .68, -nib); g.lineTo(hw * .68, -nib); g.lineTo(hw * .92, -nib * .55); g.closePath(); g.fill();
  g.strokeStyle = '#78350f'; g.lineWidth = Math.max(1, u * .06); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -nib * .66); g.stroke();
  g.fillStyle = '#fbbf24'; g.fillRect(-hw * .88, -nib - col, hw * 1.76, col);
  var bg = g.createLinearGradient(-hw, 0, hw, 0); bg.addColorStop(0, '#fb7185'); bg.addColorStop(.4, '#be123c'); bg.addColorStop(1, '#4c0519');
  g.fillStyle = bg;
  g.beginPath(); g.moveTo(-hw * .88, -nib - col); g.lineTo(hw * .88, -nib - col); g.lineTo(hw * .62, -bodyEnd); g.quadraticCurveTo(0, -bodyEnd - u * .25, -hw * .62, -bodyEnd); g.closePath(); g.fill();
  // moving gold glint along barrel
  var gp = (.5 + .5 * Math.sin(tm * 3.5));
  g.fillStyle = 'rgba(255,248,200,' + (.35 + .25 * gp) + ')'; g.fillRect(-hw * .35, lerp(-bodyEnd * .9, -nib - col * 2, gp), hw * .22, u * .65);
  g.fillStyle = '#fde047'; g.fillRect(-hw * .76, -nib - col * 3.2, hw * 1.52, col * .7);
  g.restore();
}
function drawMagicWand(g, x, y, u, tm) {
  toolShadow(g, x, y, u, .54 + Math.sin(tm * 4.2) * .075, Math.sin(tm * 4.8) * u * .13);
  var hw = u * .28, bodyEnd = u * 4.0;
  var wg = g.createLinearGradient(-hw, 0, hw, 0); wg.addColorStop(0, '#c084fc'); wg.addColorStop(.5, '#6d28d9'); wg.addColorStop(1, '#2e1065');
  g.fillStyle = wg; g.beginPath(); g.moveTo(-hw * .8, -u * .7); g.lineTo(hw * .8, -u * .7); g.lineTo(hw * 1.15, -bodyEnd); g.lineTo(-hw * 1.15, -bodyEnd); g.closePath(); g.fill();
  g.fillStyle = '#fde047'; g.fillRect(-hw, -u * 1.35, hw * 2, u * .24); g.fillRect(-hw * 1.2, -bodyEnd, hw * 2.4, u * .24);
  var sx = 0, sy = -u * .52, sr = u * .92, pulse = 1 + Math.sin(tm * 7) * .12;
  var gg = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 1.65 * pulse);
  gg.addColorStop(0, 'rgba(253,224,71,.82)'); gg.addColorStop(1, 'rgba(253,224,71,0)');
  g.fillStyle = gg; g.beginPath(); g.arc(sx, sy, sr * 1.65 * pulse, 0, TAU); g.fill();
  // slowly spinning enchanted star
  g.save(); g.translate(sx, sy); g.rotate(tm * 1.3);
  g.fillStyle = '#fde047'; g.strokeStyle = '#d97706'; g.lineWidth = Math.max(1, u * .08); g.beginPath();
  for (var i = 0; i < 10; i++) {
    var r = (i % 2 === 0) ? sr : sr * .44, a = i / 10 * TAU - Math.PI / 2;
    if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath(); g.fill(); g.stroke();
  g.restore();
  // orbiting tiny sparkle diamond
  var oa = tm * 3.2; g.fillStyle = '#fffbeb'; g.beginPath(); g.arc(sx + Math.cos(oa) * sr * 1.25, sy + Math.sin(oa) * sr * 1.25, u * .14, 0, TAU); g.fill();
  g.restore();
}
function drawCyberStylus(g, x, y, u, tm) {
  toolShadow(g, x, y, u, .48, 0);
  var hw = u * .36, tip = u * .95, bodyEnd = u * 4.05, p = .5 + .5 * Math.sin(tm * 8);
  var gg = g.createRadialGradient(0, -u * .2, 0, 0, -u * .2, u * (.8 + p * .28));
  gg.addColorStop(0, 'rgba(34,211,238,.88)'); gg.addColorStop(1, 'rgba(34,211,238,0)');
  g.fillStyle = gg; g.beginPath(); g.arc(0, -u * .2, u * (.8 + p * .28), 0, TAU); g.fill();
  // expanding cyan holo pulse ring at tip
  var rp = (tm * 1.6) % 1;
  g.strokeStyle = 'rgba(34,211,238,' + (1 - rp).toFixed(2) + ')'; g.lineWidth = Math.max(1, u * .08);
  g.beginPath(); g.arc(0, 0, u * (.2 + rp * .7), 0, TAU); g.stroke();
  g.fillStyle = '#22d3ee'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-hw * .7, -tip); g.lineTo(hw * .7, -tip); g.closePath(); g.fill();
  var sg = g.createLinearGradient(-hw, 0, hw, 0); sg.addColorStop(0, '#94a3b8'); sg.addColorStop(.5, '#1e293b'); sg.addColorStop(1, '#090d16');
  g.fillStyle = sg; g.beginPath(); g.moveTo(-hw * .88, -tip); g.lineTo(hw * .88, -tip); g.lineTo(hw * .78, -bodyEnd); g.lineTo(-hw * .78, -bodyEnd); g.closePath(); g.fill();
  g.fillStyle = p > .5 ? '#e879f9' : '#38bdf8'; g.fillRect(-hw * .86, -tip - u * .45, hw * 1.72, u * .18); g.fillRect(-hw * .82, -bodyEnd + u * .3, hw * 1.64, u * .24);
  g.restore();
}
function drawQuill(g, x, y, u, tm) {
  toolShadow(g, x, y, u, .58 + Math.sin(tm * 3.4) * .1, Math.sin(tm * 3.8) * u * .15);
  var nib = u * .65, top = u * 4.15;
  g.fillStyle = '#1e293b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-u * .2, -nib); g.lineTo(u * .2, -nib); g.closePath(); g.fill();
  g.fillStyle = '#fffbeb'; g.beginPath(); g.moveTo(0, -nib); g.bezierCurveTo(-u * .95, -u * 1.8, -u * .85, -u * 3.4, u * .1, -top); g.bezierCurveTo(u * .95, -u * 3.2, u * .75, -u * 1.5, 0, -nib); g.fill();
  g.fillStyle = '#bae6fd'; g.beginPath(); g.moveTo(0, -nib); g.bezierCurveTo(u * .75, -u * 1.5, u * .95, -u * 3.2, u * .1, -top); g.lineTo(0, -nib); g.fill();
  g.strokeStyle = '#f59e0b'; g.lineWidth = Math.max(1.5, u * .11); g.beginPath(); g.moveTo(0, -u * .25); g.quadraticCurveTo(u * .12, -u * 2.1, u * .08, -top * .95); g.stroke();
  // sapphire ink bead glint at nib
  g.fillStyle = 'rgba(56,189,248,' + (.45 + .35 * Math.sin(tm * 6)) + ')'; g.beginPath(); g.arc(0, -nib * .35, u * .16, 0, TAU); g.fill();
  g.restore();
}
// Extensible pointer theme registry (Starter + Unlockable Shop skins)
var TOOLS = [
  { id: 'pencil', name: 'Pencil', price: 0, draw: function (g, x, y, u, col, tm) { drawPencil(g, x, y, u, tm || 0); } },
  { id: 'brush',  name: 'Artist Brush', price: 40, draw: function (g, x, y, u, col, tm) { drawBrush(g, x, y, u, col, tm || 0); } },
  { id: 'pen',    name: 'Gold Pen', price: 75, draw: function (g, x, y, u, col, tm) { drawFountainPen(g, x, y, u, tm || 0); } },
  { id: 'wand',   name: 'Star Wand', price: 120, draw: function (g, x, y, u, col, tm) { drawMagicWand(g, x, y, u, tm || 0); } },
  { id: 'neon',   name: 'Cyber Stylus', price: 160, draw: function (g, x, y, u, col, tm) { drawCyberStylus(g, x, y, u, tm || 0); } },
  { id: 'quill',  name: 'Royal Quill', price: 220, draw: function (g, x, y, u, col, tm) { drawQuill(g, x, y, u, tm || 0); } },
  { id: 'none',   name: 'None', price: 0, draw: null }
];
function getTool(id) {
  for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) return TOOLS[i];
  return TOOLS[0];
}
function drawFx() {
  for (var i = 0; i < fx.length; i++) {
    var f = fx[i];
    if (f.t < 0) continue;
    var u = f.t / f.dur;
    if (f.type === 'ring') {
      var r = lerp(DISC_R, f.r1, easeOut(u)), c0 = proj(f.x, f.y, .06);
      strokeArc(f.x, f.y, .06, r, 0, TAU, Math.max(1.5, c0[2] * .09 * (1 - u)), 'rgba(' + f.color + ',' + (1 - u) * .85 + ')');
    }
  }
}
function drawFxTop() {
  for (var i = 0; i < fx.length; i++) {
    var f = fx[i], u = f.t / f.dur;
    if (f.type === 'spark') {
      ctx.globalAlpha = 1 - u; ctx.fillStyle = 'rgb(' + f.c + ')';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.s * (1 - u * .5), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    } else if (f.type === 'twinkle') {
      if (f.t < 0) continue;
      var a2 = Math.sin(u * Math.PI), sz = f.s * a2;
      ctx.fillStyle = 'rgba(255,252,232,' + (0.95 * a2).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - sz * 2); ctx.quadraticCurveTo(f.x, f.y, f.x + sz * 2, f.y);
      ctx.quadraticCurveTo(f.x, f.y, f.x, f.y + sz * 2); ctx.quadraticCurveTo(f.x, f.y, f.x - sz * 2, f.y);
      ctx.quadraticCurveTo(f.x, f.y, f.x, f.y - sz * 2); ctx.fill();
    } else if (f.type === 'conf') {
      ctx.save(); ctx.globalAlpha = clamp(1 - (u - .7) / .3, 0, 1);
      ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(1, Math.cos(f.t * 9 + f.rot));
      ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.restore();
    }
  }
}
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawBG(bgT);
  var lv = mode === 'title' ? demoLevel : level;
  if (!lv) return;
  // layout slot
  var slot = $(mode === 'title' ? '#demoslot' : '#boardslot').getBoundingClientRect();
  var sk = Math.round(slot.left) + ',' + Math.round(slot.top) + ',' + Math.round(slot.width) + ',' + Math.round(slot.height) + ',' + lv.cols + 'x' + lv.rows;
  if (sk !== lastSlot) { lastSlot = sk; fitCamera({ x: slot.left, y: slot.top, w: slot.width, h: slot.height }, lv); }
  var introE = mode === 'play' ? easeOut(boardIn) : 1;
  ctx.save();
  if (introE < 1) { ctx.globalAlpha = introE; ctx.translate(0, (1 - introE) * 40); }
  drawBoard(lv);
  var i, morphP = 0, q = -1, wt = null;
  if (gameState === 'won' && mode === 'play' && lv.paintInfo) {
    wt = winTimings(lv);
    morphP = easeInOut(clamp((winClock - wt.M0) / wt.MD, 0, 1));
    q = winClock - wt.D0;
  }
  if (q < 0) {
    var segA = 1 - clamp(morphP * 1.75, 0, 1), winGlow = 0;
    if (segA > 0.01) {
      for (i = 0; i < ghosts.length; i++) {
        var g = ghosts[i], gc = (lv.paintInfo && !lv.demo) ? lv.paintInfo.disp[g.a.i] : null;
        if (g.delay > 0) drawSeg(g.a, g.b, g.p, segA, 0, gc); else drawSeg(g.a, g.b, Math.max(0, g.p), clamp(g.p * 2, 0, 1) * segA, 0, gc);
      }
      for (i = 0; i < segs.length; i++) {
        if (wt) winGlow = Math.max(0, 1 - Math.abs(winClock * 16 - i) / 3.2) * .85;
        var sc = (lv.paintInfo && !lv.demo) ? lv.paintInfo.disp[segs[i].a.i] : null;
        drawSeg(segs[i].a, segs[i].b, easeOut(segs[i].p), segA, winGlow, sc);
      }
    }
    if (mode === 'play' && drag && gameState === 'play' && chain.length && ptrInit) drawRubber(chain[chain.length - 1]);
    if (mode === 'play' && guideActive() && !drag) drawGuideLine(lv);
    drawFx();
    var order = lv.sorted;
    for (i = 0; i < order.length; i++) drawNode(order[i], lv, morphP);
    if (mode === 'play' && drag && gameState === 'play') drawCandidates(lv);
  } else {
    var stageDur = 0.2, fullA = clamp((q - 0.14 - 3 * stageDur) / 0.45, 0, 1);
    var clipFrame = rrPts(lv.cols / 2, lv.rows / 2, 0.14);
    if (q < 0.14) {
      var order2 = lv.sorted;
      for (i = 0; i < order2.length; i++) drawNode(order2[i], lv, 1);
      var st0A = clamp(q / 0.14, 0, 1);
      ctx.save(); ctx.globalAlpha = st0A;
      drawBoardTex3D(lv, lv.paintInfo.stages[0], 0.025, false, clipFrame, 0.5);
      ctx.restore();
    } else {
      var si = Math.min(2, Math.floor((q - 0.14) / stageDur));
      if (si !== winSndStage && q < 0.14 + 3 * stageDur) { winSndStage = si; sfx.pixel(si); }
      drawBoardTex3D(lv, lv.paintInfo.stages[si], 0.025, false, clipFrame, 0.5);
      if (fullA > 0) {
        ctx.save(); ctx.globalAlpha = fullA;
        drawBoardTex3D(lv, lv.paint, 0.025, true, clipFrame, 0.28);
        ctx.restore();
        if (fullA >= 1) {
          var sheenT = clamp((q - 0.14 - 3 * stageDur - 0.42) / 0.55, 0, 1);
          drawBoardSheen3D(lv, 0.028, sheenT, clipFrame);
        }
        if (!winRevealSnd) { winRevealSnd = true; sfx.reveal(); spawnBoardSparkles(lv); }
      }
    }
  }
  ctx.restore();
  var penA = 1 - clamp(morphP * 2.2, 0, 1);
  if (lv) drawBoardTop(lv, penA * (mode === 'play' ? introE : 1));
  var activeTool = getTool(save.tool);
  if (activeTool && activeTool.draw && pencil.init && penA > 0.01 && !(mode === 'play' && overlayOpen && gameState !== 'won')) {
    var u = DISC_R * cam.F / cam.D * 1.0;
    var tipCol = (mode === 'play' && lv && lv.paintInfo && chain.length > 0) ? rgb(lv.paintInfo.disp[chain[chain.length - 1].i]) : '#38bdf8';
    ctx.save(); ctx.globalAlpha = penA * (mode === 'play' ? introE : 1);
    activeTool.draw(ctx, pencil.x, pencil.y, u, tipCol, now); ctx.restore();
  }
  drawFxTop();
}
var lastSlot = '';

/* =====================================================================
   UI
   ===================================================================== */
var HEART_SVG = '<svg viewBox="0 0 48 48"><path class="heart-f" d="M24 41.5S7.5 30.8 7.5 18.2c0-5.4 4.2-9.7 9.5-9.7 3.1 0 5.8 1.5 7 3.9 1.2-2.4 3.9-3.9 7-3.9 5.3 0 9.5 4.3 9.5 9.7C40.5 30.8 24 41.5 24 41.5z"/></svg>';
var MAX_HINTS = 2, lives = 3, hintsLeft = MAX_HINTS;
function setTip(text, ms) {
  var el = $('#tipText');
  clearTimeout(setTip.t);
  if (!text) { el.classList.remove('show'); return; }
  el.textContent = text; el.classList.add('show');
  if (ms) setTip.t = setTimeout(function () { el.classList.remove('show'); }, ms);
}
function refreshKnown() { updateTracker(); }
function updateTracker() {
  if (!level) return;
  var el = $('#tracker'), next = chain.length + 1, html = '', cnt = 0, shown = 0, maxShown = 8;
  for (var k = 2; k <= level.N; k++) {
    var n = level.byNum[k];
    if (!n.known) {
      cnt++;
      if (shown < maxShown) { shown++; html += '<div class="chip' + (k === next ? ' next' : '') + '">' + k + '</div>'; }
    }
  }
  if (cnt > maxShown) html += '<div class="chip more">+' + (cnt - maxShown) + '</div>';
  if (el.dataset.sig !== html) { el.innerHTML = html; el.dataset.sig = html; }
  $('#trackWrap').style.visibility = cnt ? 'visible' : 'hidden';
  $('#trackWrap').style.display = level.H === 0 ? 'none' : '';
  updateRestartState();
}
function hasBoardProgress() {
  return !!(level && (chain.length > 0 || misses > 0 || hints > 0));
}
function updateRestartState() {
  var canRst = hasBoardProgress();
  var rb = $('#btnRestart'); if (rb) rb.disabled = !canRst;
  var sr = $('#setRestart'); if (sr && mode === 'play') sr.style.display = canRst ? '' : 'none';
}
var pendingConfirm = null;
function openConfirm(title, msg, okLabel, onOk) {
  $('#rstTitle').textContent = title;
  var p = $('#rstOv p'); if (p) p.textContent = msg;
  var ob = $('#rstOk'); if (ob) ob.textContent = okLabel;
  pendingConfirm = onOk;
  openOverlay('rstOv');
}
function requestRestart() {
  if (mode !== 'play' || !level || !hasBoardProgress()) return;
  openConfirm(
    level.daily ? 'Restart Daily?' : 'Restart Level ' + level.L + '?',
    'Your current links and progress on this board will be reset.',
    'Restart',
    function () { if (level) { if (level.daily) startDaily(); else startLevel(level.L); } }
  );
}
function requestLeave(onLeave) {
  if (mode === 'play' && gameState === 'play' && hasBoardProgress()) {
    openConfirm(
      level.daily ? 'Leave Daily?' : 'Leave Level ' + level.L + '?',
      'Your current progress on this board will be lost.',
      'Leave',
      onLeave
    );
  } else {
    onLeave();
  }
}
function updateHearts() {
  $$('#hearts3 svg').forEach(function (s, i) { s.classList.toggle('lost', i >= lives); });
  $('#missTxt').textContent = 'Hearts ' + lives + '/3';
  var hl = $('#hintLeft'), hb = $('#btnHint'), showH = hintsEnabled();
  if (hl) hl.textContent = hintsLeft;
  if (hb) {
    hb.style.visibility = showH ? '' : 'hidden';
    hb.style.pointerEvents = showH ? '' : 'none';
    hb.disabled = !showH || hintsLeft <= 0;
  }
  updateRestartState();
}
function openFailOverlay() {
  var canCont = (save.coins | 0) >= 20;
  var cb = $('#failCont');
  if (cb) cb.disabled = !canCont;
  $('#failContTxt').innerHTML = '+1 Heart · <span class="coin-dot" style="width:12px;height:12px;border-width:1.5px"></span>20';
  $('#failMsg').textContent = canCont
    ? 'You ran out of hearts! Spend 20 coins for +1 Heart or retry fresh.'
    : 'You ran out of hearts! Retry the level to try again.';
  sfx.fail(); vibe(30);
  openOverlay('failOv');
}
function openOverlay(id) { overlayOpen = true; $('#' + id).classList.add('show'); drag = false; clearDwell(); cv.style.cursor = 'default'; }
function closeOverlays() { $$('.overlay').forEach(function (o) { o.classList.remove('show'); }); overlayOpen = false; }
function fillSeg(seg, items, owned, active, onPick) {
  if (!seg) return;
  seg.innerHTML = '';
  items.forEach(function (it) {
    if (owned.indexOf(it.id) < 0) return;
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = it.name;
    var on = it.id === active;
    b.className = on ? 'on' : '';
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(on));
    b.addEventListener('click', function () { initAudio(); onPick(it.id); });
    seg.appendChild(b);
  });
}
function canVibrateDevice() {
  return typeof navigator.vibrate === 'function' && (window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : /Android|Mobile/i.test(navigator.userAgent || ''));
}
function updateSettingsUI() {
  var ts = $('#tgSound'), tv = $('#tgVib'), vr = $('#setVibRow');
  if (ts) { ts.classList.toggle('on', !!save.sound); ts.setAttribute('aria-checked', String(!!save.sound)); }
  if (vr) vr.style.display = canVibrateDevice() ? '' : 'none';
  if (tv) { tv.classList.toggle('on', !!save.vib); tv.setAttribute('aria-checked', String(!!save.vib)); }
  fillSeg($('#toolSeg'), TOOLS, save.ownedTools || ['pencil', 'none'], getTool(save.tool).id, function (id) {
    save.tool = id; persist(); updateSettingsUI(); sfx.click();
  });
  fillSeg($('#boardSeg'), BOARDS, save.ownedBoards || ['classic'], getBoard(save.board).id, function (id) {
    save.board = id; persist(); updateSettingsUI(); sfx.click();
  });
  $$('.sndbtn').forEach(function (b) { b.classList.toggle('off', !save.sound); });
}
function openSettings() {
  updateSettingsUI();
  var inPlay = mode === 'play';
  $('#setRestart').style.display = (inPlay && hasBoardProgress()) ? '' : 'none';
  $('#setHome').style.display = inPlay ? '' : 'none';
  $('#setResume').textContent = inPlay ? 'Resume' : 'Done';
  openOverlay('setOv');
}

function syncCameraNow(lv, slotSel) {
  if (!lv) return;
  var slot = $(slotSel).getBoundingClientRect();
  if (slot.width > 0 && slot.height > 0) {
    lastSlot = Math.round(slot.left) + ',' + Math.round(slot.top) + ',' + Math.round(slot.width) + ',' + Math.round(slot.height) + ',' + lv.cols + 'x' + lv.rows;
    fitCamera({ x: slot.left, y: slot.top, w: slot.width, h: slot.height }, lv);
  }
}
function updateDailyBtn() {
  var btn = $('#btnDaily'), bd = $('#dailyBadge');
  if (!btn || !bd) return;
  var m = dailyMeta();
  var isDone = !!(save.daily && save.daily.lastDate === m.key);
  btn.classList.toggle('done', isDone);
  if (isDone) bd.textContent = '✓ ' + m.label;
  else bd.textContent = m.label + ' · New';
}
function buildDaily(m) {
  var sp = dailySpec(m.idx);
  var pz = makePuzzle(sp.cols, sp.rows, sp, m.idx * 14983 + 53, 99);
  var lv = assemble(0, sp.cols, sp.rows, pz.num, pz.hidden, pz.mask);
  lv.daily = true; lv.dailyIdx = m.idx; lv.dailyKey = m.key; lv.dailyPrevKey = m.prevKey; lv.dailyLabel = m.label;
  lv.title = sp.title;
  lv.paint = makeDailyPainting(m.idx, sp.cols, sp.rows, 48);
  lv.paintInfo = analyzePainting(lv.paint, sp.cols, sp.rows);
  return lv;
}
function initPlaySession(lv) {
  level = lv;
  chain = []; segs = []; ghosts = []; fx = []; misses = 0; hints = 0; lives = 3; hintsLeft = MAX_HINTS; drag = false; dwell.node = null; dwell.t = 0;
  gameState = 'play'; boardIn = 0; idleT = 0; guideT = 0; winClock = 0; winShown = false; winSndStage = -1; winRevealSnd = false; winHudHidden = false; lastSlot = ''; pencil.init = false; boardCache = null;
  mode = 'play'; document.body.dataset.mode = 'play';
  $('#hud').classList.remove('hide');
  syncCameraNow(level, '#boardslot');
  $('#lvlLbl').textContent = level.daily ? 'DAILY' : 'LEVEL';
  $('#lvlNum').textContent = level.daily ? level.dailyLabel : level.L;
  $('#tracker').dataset.sig = '';
  $('#hearts3').innerHTML = HEART_SVG + HEART_SVG + HEART_SVG;
  updateHearts(); updateTracker();
  setTip('', 0);
  updatePlaySub();
}
function startLevel(L) {
  runId++;
  closeOverlays(); stopHold();
  initPlaySession(buildLevel(L));
  var tipFor = {
    1: 'Hold on 1 and drag to 2, 3… Hold blank discs to peek—wrong guesses cost a heart!',
    2: 'Lines may cross and diagonals count! Work out blank discs from their neighbours.',
    3: 'Stuck on a tricky blank? You have 2 Hints per level to reveal the next hidden number.'
  };
  var rid = runId;
  if (tipFor[L] && (L === 1 || !sessionTips['tip' + L])) {
    setTimeout(function () { if (runId === rid && mode === 'play') setTip(tipFor[L], 6500); }, 900);
    if (L > 1) sessionTips['tip' + L] = 1;
  }
}
function startDaily() {
  runId++;
  closeOverlays(); stopHold();
  var m = dailyMeta();
  initPlaySession(buildDaily(m));
  setTip('Daily Puzzle · Unique painting for ' + m.label, 3400);
}
function showTitle() {
  runId++;
  closeOverlays(); stopHold();
  mode = 'title'; document.body.dataset.mode = 'title'; gameState = 'idle'; drag = false; cv.style.cursor = 'default';
  resetDemo(); pencil.init = false; lastSlot = ''; fx = [];
  syncCameraNow(demoLevel, '#demoslot');
  updatePlaySub();
}
function openLevels() {
  var grid = $('#lvGrid'); grid.innerHTML = '';
  var shown = Math.min(200, Math.max(20, save.unlocked + 4));
  shown = Math.ceil(shown / 5) * 5;
  for (var L = 1; L <= shown; L++) {
    var b = document.createElement('button');
    var locked = L > save.unlocked, cur = L === save.unlocked;
    b.className = 'lv' + (locked ? ' lock' : '') + (cur ? ' cur' : '');
    if (locked) b.innerHTML = '<svg class="lk" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.5A1.5 1.5 0 0 1 20 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-8A1.5 1.5 0 0 1 5.5 10zm2.2 0h5.6V8a2.8 2.8 0 0 0-5.6 0z"/></svg>';
    else {
      b.innerHTML = '<span>' + L + '</span>' + (L < save.unlocked ? '<span class="chk">&#10003;</span>' : '');
      (function (L) { b.addEventListener('click', function () { sfx.click(); requestLeave(function () { startLevel(L); }); }); })(L);
    }
    b.setAttribute('aria-label', 'Level ' + L + (locked ? ' locked' : ''));
    grid.appendChild(b);
  }
  $('#lvHome').style.display = mode === 'play' ? '' : 'none';
  var ls = $('#lvStats'); if (ls) ls.textContent = Math.max(0, save.unlocked - 1) + ' Completed   ·   ' + (save.coins | 0) + ' Coins';
  openOverlay('lvOv');
  var c = grid.querySelector('.cur');
  if (c) grid.scrollTop = Math.max(0, c.offsetTop - grid.clientHeight / 2 + c.offsetHeight / 2);
}
function wire() {
  $('#btnPlay').addEventListener('click', function () { initAudio(); sfx.click(); startLevel(Math.max(1, save.unlocked)); });
  $('#btnDaily').addEventListener('click', function () {
    initAudio(); sfx.click();
    var m = dailyMeta();
    if (save.daily && save.daily.lastDate === m.key) openDailyShowcase(m);
    else startDaily(false);
  });
  $('#tLevels').addEventListener('click', function () { initAudio(); sfx.click(); openLevels(); });
  $('#btnMenu').addEventListener('click', function () { sfx.click(); openLevels(); });
  $('#tHelp').addEventListener('click', function () { initAudio(); sfx.click(); openOverlay('helpOv'); });
  $('#helpOk').addEventListener('click', function () { sfx.click(); closeOverlays(); });
  $('#lvHome').addEventListener('click', function () { sfx.click(); closeOverlays(); requestLeave(showTitle); });
  function syncOverlayFlag() { overlayOpen = $$('.overlay.show').length > 0; }
  function closeTopOverlay() {
    if ($('#zoomOv').classList.contains('show')) { $('#zoomOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#shopOv').classList.contains('show')) { $('#shopOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#dailyOv').classList.contains('show')) { $('#dailyOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#galOv').classList.contains('show')) { $('#galOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#lvOv').classList.contains('show')) { $('#lvOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#setOv').classList.contains('show')) { $('#setOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#rstOv').classList.contains('show')) { $('#rstOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#helpOv').classList.contains('show')) { $('#helpOv').classList.remove('show'); syncOverlayFlag(); return; }
    if ($('#winOv').classList.contains('show')) { return; }
    syncOverlayFlag();
  }
  $('#lvClose').addEventListener('click', function () { sfx.click(); $('#lvOv').classList.remove('show'); syncOverlayFlag(); });
  $('#lvOv').addEventListener('pointerdown', function (e) { if (e.target === this) { $('#lvOv').classList.remove('show'); syncOverlayFlag(); } });
  $('#helpOv').addEventListener('pointerdown', function (e) { if (e.target === this) { $('#helpOv').classList.remove('show'); syncOverlayFlag(); } });
  $('#btnRestart').addEventListener('click', function () { sfx.click(); requestRestart(); });
  $('#rstCancel').addEventListener('click', function () { sfx.click(); $('#rstOv').classList.remove('show'); syncOverlayFlag(); });
  $('#rstOv').addEventListener('pointerdown', function (e) { if (e.target === this) { $('#rstOv').classList.remove('show'); syncOverlayFlag(); } });
  $('#rstOk').addEventListener('click', function () { sfx.click(); $('#rstOv').classList.remove('show'); syncOverlayFlag(); var fn = pendingConfirm; pendingConfirm = null; if (fn) fn(); });
  $('#failRetry').addEventListener('click', function () { sfx.click(); if (level) { if (level.daily) startDaily(); else startLevel(level.L); } });
  $('#failCont').addEventListener('click', function () {
    initAudio();
    if ((save.coins | 0) < 20) { sfx.nope(); return; }
    save.coins -= 20; lives = 1; persist(); updateHearts(); updateShopBadge();
    sfx.rescue(); vibe(16);
    $('#failOv').classList.remove('show'); syncOverlayFlag();
  });
  $('#btnHint').addEventListener('click', useHint);
  $('#btnNext').addEventListener('click', function () { sfx.click(); if (level && level.daily) startLevel(Math.max(1, save.unlocked)); else startLevel(level.L + 1); });
  $('#btnReplay').addEventListener('click', function () { sfx.click(); if (level) { if (level.daily) startDaily(); else startLevel(level.L); } });
  $('#tGal').addEventListener('click', function () { initAudio(); sfx.click(); openGallery(); });
  $('#tShop').addEventListener('click', function () { initAudio(); sfx.click(); openShop(); });
  $('#btnWinGal').addEventListener('click', function () { sfx.click(); openGallery(); });
  $('#btnWinLevels').addEventListener('click', function () { sfx.click(); openLevels(); });
  $('#winArtFrame').addEventListener('click', function () {
    if (!level) return;
    sfx.click();
    var zpx = Math.round(480 / Math.max(level.cols, level.rows));
    var cvZ = level.daily ? makeDailyPainting(level.dailyIdx, level.cols, level.rows, zpx) : makePainting(level.L, level.cols, level.rows, zpx);
    var cap = level.daily ? (level.title + '  ·  Daily ' + level.dailyLabel) : (level.title + '  ·  Level ' + level.L);
    openZoom(cvZ, cap);
  });
  function closeGal() { $('#galOv').classList.remove('show'); syncOverlayFlag(); }
  $('#galClose').addEventListener('click', function () { sfx.click(); closeGal(); });
  $('#galOv').addEventListener('pointerdown', function (e) { if (e.target === this) closeGal(); });
  function closeDailyOv() { $('#dailyOv').classList.remove('show'); syncOverlayFlag(); }
  $('#dailyClose').addEventListener('click', function () { sfx.click(); closeDailyOv(); });
  $('#btnDailyPlay').addEventListener('click', function () { sfx.click(); closeDailyOv(); });
  $('#btnDailyReplay').addEventListener('click', function () { sfx.click(); closeDailyOv(); startDaily(true); });
  $('#dailyOv').addEventListener('pointerdown', function (e) { if (e.target === this) closeDailyOv(); });
  $('#dArtFrame').addEventListener('click', function () {
    sfx.click();
    var m = dailyMeta(), sp = dailySpec(m.idx);
    openZoom(makeDailyPainting(m.idx, sp.cols, sp.rows, Math.round(480 / Math.max(sp.cols, sp.rows))), sp.title + '  ·  Daily ' + m.label);
  });
  $('#zoomOv').addEventListener('click', function () { $('#zoomOv').classList.remove('show'); syncOverlayFlag(); });
  $('#btnSaveArt').addEventListener('click', function (e) {
    e.stopPropagation();
    sfx.click();
    var z = $('#zcv'), cap = ($('#zcap').textContent || 'painting').replace(/[^a-z0-9_-]+/gi, '_').replace(/^_|_$/g, '');
    try {
      var a = document.createElement('a');
      a.download = (cap || 'logic-chain-art') + '.png';
      a.href = z.toDataURL('image/png');
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    } catch (err) {}
  });
  $('#tSet').addEventListener('click', function () { initAudio(); sfx.click(); openSettings(); });
  $('#btnSet').addEventListener('click', function () { initAudio(); sfx.click(); openSettings(); });
  $('#setClose').addEventListener('click', function () { sfx.click(); $('#setOv').classList.remove('show'); syncOverlayFlag(); });
  $('#setResume').addEventListener('click', function () { sfx.click(); $('#setOv').classList.remove('show'); syncOverlayFlag(); });
  $('#setOv').addEventListener('pointerdown', function (e) { if (e.target === this) { $('#setOv').classList.remove('show'); syncOverlayFlag(); } });
  $('#tgSound').addEventListener('click', function () {
    initAudio(); save.sound = !save.sound;
    if (!save.sound) stopHold();
    persist(); updateSettingsUI();
    if (save.sound) sfx.click();
  });
  $('#tgVib').addEventListener('click', function () {
    initAudio(); save.vib = !save.vib;
    persist(); updateSettingsUI(); sfx.click();
    if (save.vib) vibe(16);
  });
  $('#setGal').addEventListener('click', function () { sfx.click(); closeOverlays(); openGallery(); });
  $('#setShop').addEventListener('click', function () { sfx.click(); closeOverlays(); openShop(); });
  $('#setHelp').addEventListener('click', function () { sfx.click(); closeOverlays(); openOverlay('helpOv'); });
  $('#shopClose').addEventListener('click', function () { sfx.click(); $('#shopOv').classList.remove('show'); syncOverlayFlag(); });
  $('#shopOv').addEventListener('pointerdown', function (e) { if (e.target === this) { $('#shopOv').classList.remove('show'); syncOverlayFlag(); } });
  $$('#shopTabs button').forEach(function (bt) {
    bt.addEventListener('click', function () {
      initAudio(); sfx.click();
      openShop(bt.getAttribute('data-tab'));
    });
  });
  $('#setRestart').addEventListener('click', function () { sfx.click(); closeOverlays(); requestRestart(); });
  $('#setHome').addEventListener('click', function () { sfx.click(); closeOverlays(); requestLeave(showTitle); });
  function bindResetBtn(rb, onReset) {
    var rt = 0;
    rb.addEventListener('click', function () {
      if (!rb.classList.contains('warn')) { rb.classList.add('warn'); rb.textContent = 'Tap again to erase all progress'; rt = setTimeout(function () { rb.classList.remove('warn'); rb.textContent = 'Reset progress'; }, 3000); return; }
      clearTimeout(rt); rb.classList.remove('warn'); rb.textContent = 'Reset progress';
      save.unlocked = 1; save.daily = { streak: 0, lastDate: '', total: 0 }; save.coins = 25; save.tool = 'pencil'; save.ownedTools = ['pencil', 'none']; save.board = 'classic'; save.ownedBoards = ['classic']; persist();
      updateSettingsUI();
      updatePlaySub();
      onReset();
    });
  }
  bindResetBtn($('#btnReset'), openLevels);
  bindResetBtn($('#btnSetReset'), function () { closeOverlays(); if (mode === 'play') showTitle(); });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (overlayOpen) { closeTopOverlay(); } else if (mode === 'play') openLevels(); }
    else if (e.key === 'r' || e.key === 'R') { if (mode === 'play' && !overlayOpen && level) requestRestart(); }
    else if (e.key === 'h' || e.key === 'H') useHint();
  });
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 150); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { stopHold(); drag = false; } });
}

/* =====================================================================
   BOOT
   ===================================================================== */
var lastT = 0;
function frame(t) {
  var dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
  update(dt); render();
  if ($('#shopOv').classList.contains('show')) renderShopPreviews();
  requestAnimationFrame(frame);
}
resize(); wire(); updateSettingsUI();
demoLevel = buildDemo(); resetDemo();
updatePlaySub();
requestAnimationFrame(function (t) { lastT = t; requestAnimationFrame(frame); });
})();
