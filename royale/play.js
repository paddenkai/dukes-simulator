'use strict';
/* Dukes Royale: weapons, loot, tide, damage and bots. Each phone runs its own player. The host also runs the bots and keeps score. */
const RAR=[['Well','#cfd8dc',1],['Call','#7fe08a',1.1],['Premium','#4fb8ff',1.2],['Top Shelf','#ffcf4a',1.34]];
/* d damage, cd seconds between shots, mag, rl reload, sp spread, rng range, rs spare shots (endless if missing), zm zoom */
const GUN=[
 {k:'mud',n:'Muddler',t:'Swing it. Hits hard up close and smashes trays.',d:30,cd:.45,rng:4.4},
 {k:'soda',n:'Soda Gun',t:'The one in your well. A fast spray that soaks people and slows them down.',d:8,cd:.085,mag:36,rl:1.5,sp:.03,rng:80,fall:30,zm:1.25,c:'#8fe8ff'},
 {k:'ice',n:'Coconut Shrimp',t:'Fires three crispy shrimp per pull. The all-rounder.',d:15,cd:.42,burst:3,mag:30,rl:1.8,sp:.009,rng:150,fall:80,zm:1.7,c:'#ffb45a'},
 {k:'mill',n:'Mac Nut Blaster',t:'Eight macadamia nuts at once. Ruins someone up close.',d:10,pel:8,cd:.82,mag:5,rl:2,sp:.075,rng:34,fall:13,zm:1.15,c:'#e2c07a'},
 {k:'cork',n:'Poema Popper',t:'A bottle of the Poema. One cork, long range, and headshots end it.',d:78,hd:2.3,cd:1.3,mag:4,rl:2.4,sp:.0015,rng:320,zm:3.6,c:'#ffe9a8'},
 {k:'torch',n:'Tiki Torch',t:'Short range fire that keeps burning them after you stop.',d:5.5,cd:.07,mag:60,rl:1.9,sp:.11,rng:15,zm:1.1,c:'#ff9a2a'},
 {k:'coco',n:'Coconut Cannon',t:'Bounces twice, then blows up. Shoot your feet to jump.',d:72,cd:.95,mag:3,rl:2.3,rs:9,pv:62,rad:9,zm:1.3,c:'#8a5a34'},
 {k:'krak',n:'Krakatini',t:'Opens a whirlpool. Tentacles drag everyone in, then it pops.',d:64,cd:1.3,mag:1,rl:1.4,rs:2,pv:46,rad:12,zm:1.2,c:'#9a5cf0'},
 {k:'frank',n:'Franklin Whistle',t:'Point at a spot. Franklin dive-bombs it.',d:115,cd:2,mag:1,rl:1.2,rs:1,rad:10,zm:1.5,c:'#fffdf6'},
 {k:'pie',n:'Hula Pie',t:'Sticks to anything, people too. Then boom.',d:84,cd:.7,mag:1,rl:.5,rs:4,pv:42,rad:8.5,zm:1.1,c:'#5c2f18'},
 {k:'lime',n:'Hawaiian Mule',t:'A copper six-shooter. Slow and accurate, and it kicks like one.',d:38,hd:1.9,cd:.36,mag:6,rl:1.6,sp:.006,rng:150,fall:55,zm:1.6,c:'#f0a070'},
 {k:'keg',n:'Duke\'s Blonde Keg',t:'Takes a moment to get pouring, then never stops. You walk slower with it.',d:7.5,cd:.06,mag:100,rl:3.2,rs:100,sp:.04,rng:95,fall:38,zm:1.2,spin:.55,c:'#ffcf4a'},
 {k:'shuck',n:'Steak Knives',t:'Straight off the filet. Throw them, lead your target, and two will do it.',d:58,cd:.42,mag:5,rl:1.3,pv:100,drop:.22,zm:1.35,c:'#dfe6e9'},
 {k:'oar',n:'Outrigger Paddle',t:'A huge swing that sends people flying. Great near an edge.',d:45,cd:.8,rng:6.6,kb:27,c:'#b5713f'},
 {k:'mine',n:'Lava Flow',t:'Set the drink down anywhere. It erupts when somebody walks by.',d:88,cd:.8,mag:1,rl:.6,rs:2,pv:26,rad:8,zm:1.1,c:'#ff5a3c'},
 {k:'crab',n:'Crab Wonton',t:'Throw it and it runs down the nearest person, then pops.',d:72,cd:1,mag:1,rl:.8,rs:1,pv:32,rad:7,zm:1.1,c:'#ef5a3c'},
 {k:'marg',n:'PPOG Slushie',t:'Slushie that splashes and chills. Chilled people can barely run.',d:36,cd:.55,mag:5,rl:2,rs:15,pv:58,rad:6,zm:1.3,c:'#ff9a5a'},
 {k:'pina',n:'Piña Colada',t:'A bouncing pineapple that bursts into five more.',d:58,cd:1,mag:1,rl:.9,rs:2,pv:44,rad:6.5,zm:1.1,c:'#ffd84a'}];
const ODD=[[1,20],[2,18],[3,17],[4,11],[5,10],[6,8],[9,9],[7,4],[8,3],[10,13],[11,6],[12,10],[13,7],[14,7],[15,6],[16,8],[17,7]],ODN=ODD.reduce((a,o)=>a+o[1],0),wpick=(r,top)=>{let q=r()*(top?0:ODN),L=top?[[7,3],[8,3],[4,2],[6,3],[2,2]]:ODD;if(top)q=r()*13;for(const[w,o]of L){if((q-=o)<0)return w}return 1},rpick=(r,top)=>top?3:r()<.46?0:r()<.58?1:r()<.75?2:3;
/* game modes. lim is the score that wins for short, normal and long matches */
const MODE=[
 {k:'ffa',n:'Free for All',t:'Everyone against everyone. Most knockouts wins.',lim:[15,25,40],min:[3,5,8],u:'knockouts'},
 {k:'tdm',n:'Team Brawl',t:'Two sides. Every knockout is a point for your side.',lim:[30,50,80],min:[4,6,10],tm:2,u:'knockouts'},
 {k:'gun',n:'Top Shelf',t:'Your knockouts swap your weapon. First to get through all 17 wins. Short is one knockout each, longer is two.',lim:[17,34,34],min:[5,8,12],u:'knockouts'},
 {k:'hill',n:'Hold the Table',t:'Stand in the glowing spot to score. It moves every 40 seconds.',lim:[60,100,160],min:[4,6,9],tm:1,u:'points'},
 {k:'tide',n:'Last One Dry',t:'The tide closes in. After Last call there are no more comebacks.',tm:1}];
const SHELF=[2,10,1,3,12,5,4,11,6,16,9,15,17,7,8,13,0],PER=()=>S.len?2:1,STREAK={3:[8,3],5:[6,3],7:[7,3]},PICK=[2,1,3,10,5,4,12];
const tideM=()=>S.mode===4,scoreOf=id=>S.mode===3?S.pts[sideOf(id)]||0:S.mode===1?S.grid.reduce((a,i)=>a+(S.tm[i]===S.tm[id]?S.kos[i]||0:0),0):S.kos[id]||0;
const spotAt=t=>{const H=MP.D.hills,i=Math.max(0,Math.floor(t/40)),o=S.seed%H.length,q=H[(o+i)%H.length];return{x:q[0],z:q[1],r:q[2],i,left:40-Math.max(0,t)%40}},inSpot=(k,h)=>k.st===1&&Math.hypot(k.x-h.x,k.z-h.z)<h.r&&k.y<24;
const PCX=['#ff6b4a','#4fd0ee','#ffd04a','#7fe08a','#d79bff','#ff9ccf','#ffffff','#ffa04a','#5a8cff','#b8f04a','#36d0a8','#e0b48a'],TCOL=['#4fd0ee','#ff6b4a','#ffd04a','#7fe08a','#d79bff','#ff9ccf'];
const SPD=15.5,JMP=21.3,DT=1/60,SAFE=1.6;
let MP=null,KS={},RT=-9,playK=-1,IT={},CHS=[],BLD={},PR={},VH=[],HQ={},BQ={},acc=0,lastRT=-99,uidN=0,TL=null,rw=[],feedL=[];
const uid=()=>ME.id.slice(0,4)+(uidN++).toString(36)+rnd(1296).toString(36),mine_=k=>k.id===ME.id&&!TV||k.bot&&isHost(),mate=(a,b)=>a!==b&&S.teams&&S.tm[a]===S.tm[b],foe=(a,b)=>a!==b&&!mate(a,b),alive=k=>k.st===1;
const nm=id=>id===ME.id&&!TV?'You':S.players.find(p=>p.id===id)?.name||'Someone';
/* ---------- the tide: a ring of water that closes on one spot. Everyone works it out from the same seed ---------- */
function mkTide(){if(!tideM()){const r=rng(S.seed),e=MODE[S.mode].min[S.len??1]*60;TL={still:{x:0,z:0,r:900,i:0,mv:0,nx:e,n:[0,0],nr:900},last:1e9,end:e,seg:[]};rw=MP.D.wave?[.35,.7].map((u,i)=>({i,at:e*u,x:(MP.D.b[0]+46)+r()*(MP.D.b[1]-MP.D.b[0]-92),w:46})):[];return}const r=rng(S.seed),D=MP.D,n=S.grid.length,f=D.fin[Math.floor(r()*D.fin.length)],full=D.quick?170:n>8?D.R0:n>5?200:140,sc=(D.quick?.72:1)*[.72,1,1.4][S.len??1],R=D.quick?[Math.hypot(D.b[1],D.b[3])+55,84,46,22,3]:[full,full*.6,full*.34,full*.15,4],a=r()*6.28,off=Math.min(full*.35,70),c0=[clamp(f[0]+Math.cos(a)*off,D.b[0]*.8,D.b[1]*.8)*(full>200?.15:1),clamp(f[1]+Math.sin(a)*off,D.b[2]*.8,D.b[3]*.8)*(full>200?.15:1)];
 const T_=[[0,46],[30,34],[24,26],[18,16]],seg=[];let t=12;T_.forEach(([mv,hold],i)=>{});[[46,30],[34,24],[26,18],[14,24]].forEach(([h,m],i)=>{seg.push({a:t+h*sc,b:t+(h+m)*sc,r0:R[i],r1:R[i+1]});t+=(h+m)*sc});
 TL={seg,f,c0,R,last:seg[1].b,end:t,n};rw=D.wave?[.3,.62].map((u,i)=>({i,at:12+(t-12)*u+r()*12,x:(MP.D.b[0]+46)+r()*(MP.D.b[1]-MP.D.b[0]-92),w:46})):[]}
function tideAt(t){if(TL.still)return TL.still;const L=TL,at=r=>{const u=clamp((L.R[0]-r)/(L.R[0]-L.R[4]),0,1);return[L.c0[0]+(L.f[0]-L.c0[0])*u,L.c0[1]+(L.f[1]-L.c0[1])*u]};let r=L.R[0],i=0,mv=0,nx=L.seg[0].a;for(const s of L.seg){if(t>=s.b){r=s.r1;i++;nx=L.seg[i]?.a??0}else if(t>=s.a){const u=(t-s.a)/(s.b-s.a);r=s.r0+(s.r1-s.r0)*u;mv=1;nx=s.b;break}else break}const c=at(r),s=L.seg[Math.min(i,3)],nr=s.r1;return{x:c[0],z:c[1],r,i,mv,nx,n:at(nr),nr}}
/* ---------- start ---------- */
function startPlay(){playK=S.k;if(!MP||MP.mi!==S.map){dropMap();MP=mkMap(S.map)}else for(const s of MP.SO.filter(s=>s.b))MP.del(s);KS={};BLD={};PR={};HQ={};BQ={};feedL=[];IT={};lastRT=-99;mkTide();const r=rng(S.seed+5);
 CHS=MP.chests.map((c,i)=>({...c,i,open:0}));VH=MP.carts.map((c,i)=>({...c,i,y:MP.ground(c.x,c.z),v:0,by:null}));
 const L=MP.nav.list;if(!tideM()){CHS=[];SPOTS=mkSpots()}else for(let i=0;i<(MP.D.quick?26:74);i++){const n=L[Math.floor(r()*L.length)];if(MP.nav.Y[n]>40)continue;const q=r(),x=MP.nav.X[n],y=MP.nav.Y[n],z=MP.nav.Z[n],id='f'+i;IT[id]=q<.56?{i:id,x,y,z,k:'w',w:wpick(r),r:rpick(r)}:q<.74?{i:id,x,y,z,k:'tai'}:q<.9?{i:id,x,y,z,k:'ice'}:{i:id,x,y,z,k:'tray'}}
 S.grid.forEach(id=>addK(id));drawReset()}
function addK(id){const i=S.players.findIndex(p=>p.id===id);if(i<0||KS[id])return KS[id];const p=S.players[i],g=S.grid.indexOf(id),k=KS[id]={id,p,str:0,dn:0,bot:!!p.bot,i:g,st:S.out[id]?3:2,x:0,y:MP.D.top,z:0,vx:0,vy:0,vz:0,yaw:0,pit:0,hp:100,sh:0,gr:0,inv:[{w:1,r:0,a:36}],cur:0,cd:0,rl:0,bq:0,bt:0,tai:1,tr:6,trt:0,drk:0,inv_:0,wet:0,burn:0,veh:-1,sc:0,lastBy:null,lastAt:-99,dead:0,jump:0,seq:0,fx:0,hitAt:-9,dmg:0};k.cols=S.teams?TCOL[S.tm[id]%6]:PCX[g%12];if(k.bot)k.ai={at:0,path:null,pi:0,seenAt:-9,tgt:null,strafe:1,sk:[.42,.75,1.3][S.bots??1]*(.8+((g*37)%10)/22),drop:3+((g*29)%90)/10};if(tideM()){if(RT>14)place(k)}else if(!S.out[id]){k.st=1;if(mine_(k))place(k)}return k}
/* refills: weapons, ice and drinks keep coming back to the same places */
const REF=[11,6,15,13,4,16,14,9,7,12,17,10,5,16,17];let SPOTS=[];function mkSpots(){const r=rng(S.seed+9),N=MP.nav,L=N.list.filter(n=>N.Y[n]<30),b=MP.D.b,ar=(b[1]-b[0])*(b[3]-b[2]),n=clamp(Math.round(ar/2600),8,30),O=[];for(let g=0;g<600&&O.length<n;g++){const q=L[Math.floor(r()*L.length)],o={x:N.X[q],y:N.Y[q],z:N.Z[q]};if(O.every(a=>Math.hypot(a.x-o.x,a.z-o.z)>24))O.push(o)}return O}
function refill(){if(tideM()||S.mode===2||RT<0)return;const w=Math.floor(RT/24);SPOTS.forEach((o,j)=>{if(o.w_===w)return;o.w_=w;for(const i in IT)if(i.startsWith('p'+j+'_'))delete IT[i];const r=rng(S.seed+w*57+j*13),i='p'+j+'_'+w,q={i,x:o.x,y:o.y,z:o.z,at:RT};IT[i]=j%3===0?{...q,k:'w',w:REF[Math.floor(r()*REF.length)],r:1+Math.floor(r()*3)}:{...q,k:j%3===1?'ice':'tai'}})}
/* come back somewhere random, away from trouble. Everyone agrees on the first spots */
function spawnAt(k){const N=MP.nav,L=N.list.filter(n=>N.Y[n]<23),r=RT<1?rng(S.seed+41):Math.random,go=F=>{let b=L[0],q=-1;for(let i=0;i<26;i++){const n=L[Math.floor(r()*L.length)];let d=70;for(const f of F)d=Math.min(d,Math.hypot(f.x-N.X[n],f.z-N.Z[n])*(f.live&&i<14&&see(MP,{x:N.X[n],y:N.Y[n],z:N.Z[n]},f)?.5:1));d+=r()*12;if(d>q){q=d;b=n}}return{x:N.X[b],y:N.Y[b],z:N.Z[b]}};if(RT<1){const T_=[];for(const id of S.grid){const s=go(T_);if(id===k.id)return s;T_.push(s)}}return go(Object.values(KS).filter(q=>q.st===1&&foe(k.id,q.id)).map(q=>({x:q.x,y:q.y,z:q.z,live:1})))}
const shelfW=k=>SHELF[Math.min(SHELF.length-1,Math.floor((S.kos[k.id]||0)/PER()))];
function loadout(k){if(S.mode===2){const w=shelfW(k);return w?[mkG({w,r:2})]:[]}const w=k.bot?PICK[(k.i*3+k.dn)%PICK.length]:PICK.includes(OPT.lo)?OPT.lo:2;return[mkG({w,r:1}),{...mkG({w:9,r:1}),n:1}]}
/* the pelican flies everyone in */
function bus(t){const r=rng(S.seed+2),b=MP.D.b,a=r()*6.28,c=tideAt(0),L=Math.min(150,c.r)*(MP.D.quick?.75:1),u=clamp((t+1)/12,0,1)*2-1,x=clamp(c.x+Math.cos(a)*L*u,b[0]+12,b[1]-12),z=clamp(c.z+Math.sin(a)*L*u,b[2]+18,b[3]-12);return{x,z,y:MP.D.top+Math.sin(t*2)*1.2,h:Math.atan2(Math.cos(a),Math.sin(a))}}
/* start out looking down the longest open view, leaning toward the middle of the room */
const openYaw=(s,c)=>{let b=c,m=-1;for(let i=0;i<16;i++){const a=c+i*PI/8,v=ray(MP,s.x,s.y+1.9,s.z,Math.sin(a),0,Math.cos(a),60).t*(.75+.25*Math.cos(a-c))+Math.min(6,ray(MP,s.x,s.y+1.9,s.z,-Math.sin(a),0,-Math.cos(a),6).t)*2;if(v>m){m=v;b=a}}return b};
function place(k){if(!tideM()){const s=spawnAt(k),b=MP.D.b,cy=Math.atan2((b[0]+b[1])/2-s.x,(b[2]+b[3])/2-s.z),yw=openYaw(s,cy);Object.assign(k,{st:1,x:s.x,y:s.y+.05,z:s.z,vx:0,vy:0,vz:0,yaw:yw,pit:0,hp:100,sh:0,fall:0,glide:0,gr:1,inv_:RT<1?4:1.6,wet:0,burn:0,cur:0,tai:0,tr:6,rl:0,bq:0,drk:0,veh:-1,lastBy:null,str:0,near:null});k.inv=loadout(k);k.cur=k.inv.length?0:-1;if(k.id===ME.id){IN.yaw=yw;IN.pitch=0}if(k.ai){k.ai.path=null;k.ai.tgt=null;if(k.ai.I)k.ai.I.yaw=yw}return}const c=tideAt(RT+6),N=MP.nav;let n=N.list[rnd(N.list.length)],g=0;while(g++<60&&Math.hypot(N.X[n]-c.x,N.Z[n]-c.z)>Math.max(6,c.r*.75))n=N.list[rnd(N.list.length)];Object.assign(k,{st:1,x:N.X[n],z:N.Z[n],y:Math.min(MP.D.top-14,N.Y[n]+42),vx:0,vy:-8,vz:0,hp:100,sh:0,fall:1,gr:0,inv_:5.5,wet:0,burn:0,inv:[{w:1,r:RT>TL.last*.6?1:0,a:36}],cur:0,tai:1,tr:Math.max(k.tr,5),rl:0,bq:0,veh:-1,lastBy:null})}
/* ---------- events everybody hears ---------- */
function ev(e){e.t='ev';e.id=ME.id;e.rk=S.k;bus_(e);onEv(e)}
const gunOf=k=>k.cur<0?{w:0,r:0,a:1}:k.inv[k.cur]||{w:0,r:0,a:1},eyeOf=(k)=>({x:k.x,y:k.y+1.95,z:k.z}),dirOf=(yaw,pit)=>({x:Math.sin(yaw)*Math.cos(pit),y:Math.sin(pit),z:Math.cos(yaw)*Math.cos(pit)});
function onEv(e){if(!MP||e.rk!==S.k||playK!==S.k)return;const k=e.k,V=KS[e.who],A=KS[e.by];
 if(k==='hit'){if(!V||V.st!==1)return;if(V.id!==ME.id||TV)V.hitAt=RT;if(mine_(V))hurt(V,e.d,e.by,e.w,e);if(A&&!mine_(A))A.hotAt=RT;fxHit(V,e)}
 else if(k==='die'){if(!V)return;V.st=S.phase==='play'&&RT<TL.last&&!e.nr?0:3;V.dieAt=RT;V.veh=-1;V.dn++;V.str=0;for(const v of VH)if(v.by===e.who)v.by=null;for(const d of e.drop||[])IT[d.i]=d;if(A&&A!==V){A.sc++;if(!tideM()){if(mine_(A))streak(A)}else if(mine_(A)){A.hp=Math.min(100,A.hp+25);A.sh=Math.min(100,A.sh+25);A.tr=Math.min(12,A.tr+2)}A.koL=(A.koL||[]).filter(t=>RT-t<5).concat(RT)}fxDie(V,A,e);if(isHost())scoreDie(e)}
 else if(k==='tk'){delete IT[e.i];if(V&&!TV&&V.id===ME.id)good2()}
 else if(k==='op'){const c=CHS[e.i];if(c&&!c.open){c.open=1;c.oAt=RT;const r=rng(S.seed*3+e.i*131),n=c.top?4:3;for(let j=0;j<n;j++){const a=j/n*6.28+r()*.8,x=c.x+Math.cos(a)*2.6,z=c.z+Math.sin(a)*2.6,y=floorAt(MP,x,z,c.y+1.2,.1),ok=y>c.y-3&&!blocked(MP,x,z,y,.3),i='c'+e.i+'_'+j,o={i,x:ok?x:c.x,y:ok?y:c.y,z:ok?z:c.z,at:RT};IT[i]=j===0||c.top&&j===1?{...o,k:'w',w:wpick(r,c.top),r:Math.max(1,rpick(r,c.top))}:{...o,k:j===1?'ice':j===2?'tai':'tray'}}fxChest(c)}}
 else if(k==='dr'){IT[e.o.i]=e.o}
 else if(k==='bd'){addBuild(e.b)}
 else if(k==='bh'){for(const[i,d]of e.l){const b=BLD[i];if(!b)continue;b.hp-=d;b.hitAt=RT;if(b.hp<=0)dropBuild(b)}}
 else if(k==='pj'){if(!PR[e.p.i]){const own=e.id===ME.id;PR[e.p.i]={...e.p,own,age:0,b:0};fxShot(KS[e.p.by],e.p.w)}}
 else if(k==='vx'){const p=PR[e.i]??={i:e.i,w:7,by:e.by};Object.assign(p,{x:e.x,y:e.y,z:e.z,vx:0,vy:0,vz:0,stuck:1,vort:RT});fxVort(p)}
 else if(k==='st'){const p=PR[e.i];if(p){Object.assign(p,{x:e.x,y:e.y,z:e.z,stuck:1,on:e.on,ox:e.ox,oy:e.oy,oz:e.oz})}}
 else if(k==='gn'){delete PR[e.i]}
 else if(k==='cr'){const q=PR[e.i]??={i:e.i,w:15,by:e.by,own:e.id===ME.id};Object.assign(q,{x:e.x,y:e.y,z:e.z,vx:0,vy:0,vz:0,gr:0,run:RT,to:e.to})}
 else if(k==='bm'){delete PR[e.i];boomAt(e)}
 else if(k==='ve'){const v=VH[e.i];if(v){v.by=e.who;if(V)V.veh=e.i}}
 else if(k==='vl'){const v=VH[e.i];if(v){Object.assign(v,{x:e.x,y:e.y,z:e.z,h:e.h,by:null,v:0});if(V)V.veh=-1}}
 else if(k==='say')feed(e.m)}
function streak(A){A.str++;const q=STREAK[A.str];if(!q||S.mode===2)return;const g=mkG({w:q[0],r:q[1]}),h=A.inv.findIndex(x=>x.w===q[0]);g.n=0;if(h>=0)A.inv[h].a=g.a;else if(A.inv.length<4)A.inv.push(g);else A.inv[3]=g;if(A.id===ME.id){splash(A.str+' in a row!');$('#splash').classList.remove('sm');feed(`You earned the <b style="color:#ffcf4a">${GUN[q[0]].n}</b>`);fan()}else ev({k:'say',m:`<b style="color:${A.cols}">${esc(A.p.name)}</b> has ${A.str} in a row`})}
function boomAt(e){const W=GUN[e.w];fxBoom(e);for(const id in KS){const q=KS[id];if(!mine_(q)||q.st!==1||mate(e.by,id))continue;const dx=q.x-e.x,dy=q.y+1-e.y,dz=q.z-e.z,d=Math.hypot(dx,dy,dz);if(d<W.rad+1){const f=1-d/(W.rad+4),s=id===e.by?27:19;q.vx+=dx/(d||1)*s*f;q.vz+=dz/(d||1)*s*f;q.vy=Math.max(q.vy,0)+(id===e.by?25:13)*f;q.gr=0;q.kb=.35}}}
/* whoever fired it works out the damage */
function blast(p){const W=GUN[p.w],m=RAR[p.r||0][2]*(p.c?.42:1);if(p.w===17&&!p.c)for(let j=0;j<5;j++){const a=j*1.257+Math.random()*.5;ev({k:'pj',p:{i:uid(),by:p.by,w:17,r:p.r||0,c:1,x:r2(p.x),y:r2(p.y+.5),z:r2(p.z),vx:r1(Math.cos(a)*11),vy:r1(13+Math.random()*4),vz:r1(Math.sin(a)*11)}})}ev({k:'bm',i:p.i,x:r1(p.x),y:r1(p.y),z:r1(p.z),w:p.w,by:p.by});for(const id in KS){const q=KS[id];if(q.st!==1||mate(p.by,id))continue;const d=Math.hypot(q.x-p.x,q.y+1-p.y,q.z-p.z);if(d>W.rad+.8)continue;const l=d||.01;if(d>3&&ray(MP,p.x,p.y+.3,p.z,(q.x-p.x)/l,(q.y+1-p.y)/l,(q.z-p.z)/l,d).t<d-1.2)continue;const f=d<2.4?1:1-.72*(d-2.4)/(W.rad-1.6);ev({k:'hit',who:id,by:p.by,d:Math.round(W.d*m*f*(id===p.by?.3:1)),w:p.w})}
 const l=Object.values(BLD).filter(b=>Math.hypot(b.x-p.x,b.y+2-p.y,b.z-p.z)<W.rad+2).map(b=>[b.i,120]);if(l.length)ev({k:'bh',l})}
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
function hurt(k,d,by,w,e){if(!(d>0)||k.inv_>0||k.st!==1||S.phase!=='play')return;if(k.veh>=0)d*=.6;if(by&&by!==k.id){k.lastBy=by;k.lastW=w;k.lastAt=RT;if(k.ai){k.ai.hit=by;k.ai.hitAt=RT}}if(w===1)k.wet=1.1;if(w===16){k.wet=2.2;k.chill=2.2}if(w===5){k.burn=2.6;k.burnBy=by}if(e?.kx){k.vx+=e.kx;k.vz+=e.kz;k.vy=Math.max(k.vy,9);k.gr=0;k.kb=.3}
 k.hitAt=RT;const s=Math.min(k.sh,d);k.sh-=s;k.hp-=d-s;if(k.id===ME.id&&!TV)fxHurt(k,by,d);if(k.hp<=0)die(k,by||(RT-k.lastAt<9?k.lastBy:null),w)}
function die(k,by,w){if(k.st!==1)return;const drop=[],fast=!tideM();let a=0;const put=o=>{const x=k.x+Math.cos(a)*1.8,z=k.z+Math.sin(a)*1.8;a+=1.9;const y=floorAt(MP,x,z,k.y+1,.1);if(y<-20)return;drop.push({i:uid(),x:r1(x),y:r1(y),z:r1(z),at:r1(RT),...o})};if(fast){if(S.mode!==2&&k.cur>=0&&gunOf(k).w!==9){const g=gunOf(k);put({k:'w',w:g.w,r:g.r,a:g.a,n:g.n,tmp:1})}}else for(const g of k.inv)if(!(g.w===1&&g.r===0))put({k:'w',w:g.w,r:g.r,a:g.a,n:g.n});if(!fast){if(k.tai)put({k:'tai'});put({k:'ice'})}k.hp=0;ev({k:'die',who:k.id,by,w,x:r1(k.x),y:r1(k.y),z:r1(k.z),drop,nr:RT>=TL.last?1:0});k.rsp=RT+(fast?2.2:4)}
/* ---------- trays you throw down for cover and ramps ---------- */
const bid=b=>[b.k,Math.round(b.x),Math.round(b.y),Math.round(b.z),b.d].join('_');
function planBuild(k,kind){const d=((Math.round(k.yaw/HPI)%4)+4)%4,f=[[0,1],[1,0],[0,-1],[-1,0]][d],dd=[1,0,3,2][d],snap=v=>Math.floor(v/6)*6+3;let y=k.gr?k.y:floorAt(MP,k.x,k.z,k.y+.3);if(y<-20)return null;
 if(kind==='w'){const x=f[0]?k.x+f[0]*3.1:snap(k.x),z=f[1]?k.z+f[1]*3.1:snap(k.z);return{k:'w',x:r1(x),z:r1(z),y:r1(y),d:dd}}
 let x=snap(k.x+f[0]*3.4),z=snap(k.z+f[1]*3.4);const on=MP.on;if(on?.b&&BLD[on.b]?.k==='r'&&BLD[on.b].d===dd){const q=BLD[on.b];x=q.x+f[0]*6;z=q.z+f[1]*6;y=q.y+5.2}else{const g=floorAt(MP,x,z,y+1.2,.2);if(g>y-1)y=g}return{k:'r',x:r1(x),z:r1(z),y:r1(y),d:dd}}
function build(k,kind){if(k.tr<1||k.st!==1||k.fall||k.veh>=0)return false;const b=planBuild(k,kind);if(!b)return false;b.i=bid(b);if(BLD[b.i])return false;b.by=k.id;k.tr--;ev({k:'bd',b});return true}
function addBuild(b){if(BLD[b.i])return;BLD[b.i]=b;b.hp=b.hp||(b.k==='w'?140:110);b.at=RT;b.s=b.k==='w'?MP.add(b.d%2?{t:0,x0:b.x-3,x1:b.x+3,y0:b.y,y1:b.y+5,z0:b.z-.3,z1:b.z+.3,b:b.i}:{t:0,x0:b.x-.3,x1:b.x+.3,y0:b.y,y1:b.y+5,z0:b.z-3,z1:b.z+3,b:b.i}):MP.add({t:2,x0:b.x-3,x1:b.x+3,z0:b.z-3,z1:b.z+3,y0:b.y,y1:b.y+5.2,d:b.d,b:b.i});
 for(const id in KS){const q=KS[id];if(mine_(q)&&q.st===1&&over(b.s,q.x,q.z,RAD)&&b.k==='r'){const t=topOf(b.s,q.x,q.z);if(q.y<t&&q.y>b.y-2&&t-q.y<3.4)q.y=t}}fxBuild(b)}
function dropBuild(b){MP.del(b.s);delete BLD[b.i];fxBreak(b)}
/* ---------- shooting ---------- */
function bodyRay(q,o,d,max,fat){/* closest approach to the body line, then the head */const hx=q.x-o.x,hz=q.z-o.z,hy=q.y+1.8-o.y;let t=hx*d.x+hy*d.y+hz*d.z,best=null;if(t>0&&t<max+1){const a=hx-d.x*t,b=hy-d.y*t,c=hz-d.z*t;if(a*a+b*b+c*c<(.6+fat*.4)**2)best={t:Math.max(.1,t-.4),hd:1}}
 const dd=d.x*d.x+d.z*d.z;if(dd>1e-4){const s=(hx*d.x+hz*d.z)/dd,e=Math.hypot(hx-d.x*s,hz-d.z*s),y=o.y+d.y*s-q.y;if(s>0&&s<max+1&&e<.68+fat&&y>-.3-fat*.5&&y<1.45&&(!best||!best.hd))best={t:Math.max(.1,s-.5),hd:0}}return best}
/* how forgiving a shot is: wider on phones and game pads. Menu: Aim help */
const help=()=>OPT.aid===0?0:(touchy||padOn?.45:.2)*(OPT.aid===1?.5:1);
function trace(k,o,d,max,fat){const w=ray(MP,o.x,o.y,o.z,d.x,d.y,d.z,max);let t=w.t,who=null,hd=0;for(const id in KS){const q=KS[id];if(q.st!==1||!foe(k.id,id))continue;const h=bodyRay(q,o,d,t,q.veh>=0?fat+.8:fat);if(h&&h.t<t){t=h.t;who=q;hd=h.hd}}return{t,who,hd,s:who?null:w.s,end:{x:o.x+d.x*t,y:o.y+d.y*t,z:o.z+d.z*t}}}
const qHit=(by,who,d,w,hd)=>{const q=HQ[by+who+w]??={by,who,w,d:0,hd:0};q.d+=d;q.hd|=hd},qB=(i,d)=>{BQ[i]=(BQ[i]||0)+d};
function flushHits(){for(const i in HQ){const q=HQ[i];ev({k:'hit',who:q.who,by:q.by,d:Math.round(q.d*10)/10,w:q.w,hd:q.hd})}HQ={};const l=Object.entries(BQ);if(l.length)ev({k:'bh',l:l.map(([i,d])=>[i,Math.round(d)])});BQ={}}
/* where the shots go: bots use their own eyes, people use the middle of the screen */
function aimDir(k){if(k.aimP){const o=eyeOf(k),a=k.aimP,x=a.x-o.x,y=a.y-o.y,z=a.z-o.z,l=Math.hypot(x,y,z)||1;return{x:x/l,y:y/l,z:z/l}}return dirOf(k.yaw,k.pit)}
function spray(d,s){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*s,rx=d.z,rz=-d.x,l=Math.hypot(rx,rz)||1,X=rx/l,Z=rz/l,c=Math.cos(a)*r,q=Math.sin(a)*r,x=d.x+X*c-d.x*d.y*q,y=d.y+q,z=d.z+Z*c-d.z*d.y*q,n=Math.hypot(x,y,z);return{x:x/n,y:y/n,z:z/n}}
function fire1(k,g,W,aim){const m=RAR[g.r][2],o=eyeOf(k),d=aimDir(k),fat=k.bot?0:help();k.seq++;k.inv_=0;
 if(!W.mag){const kb=W.kb||11;for(const id in KS){const q=KS[id];if(q.st!==1||!foe(k.id,id))continue;const x=q.x-k.x,z=q.z-k.z,l=Math.hypot(x,z);if(l<W.rng&&Math.abs(q.y-k.y)<2.6&&(x*Math.sin(k.yaw)+z*Math.cos(k.yaw))/(l||1)>.45){ev({k:'hit',who:id,by:k.id,d:W.d*m,w:g.w,kx:r1(x/(l||1)*kb),kz:r1(z/(l||1)*kb)})}}const w=ray(MP,o.x,o.y-.6,o.z,Math.sin(k.yaw),0,Math.cos(k.yaw),W.rng);if(w.s?.b)qB(w.s.b,W.kb?140:60);fxShot(k,g.w);return}
 if(W.pv){const u=W.k==='shuck'?.012:.1+(W.k==='pie'||W.k==='mine'||W.k==='crab'||W.k==='pina'?.1:0),p={i:uid(),by:k.id,w:g.w,r:g.r,x:r2(o.x+d.x*1.1),y:r2(o.y+d.y*1.1),z:r2(o.z+d.z*1.1),vx:r1(d.x*W.pv),vy:r1((d.y+u)*W.pv),vz:r1(d.z*W.pv)};ev({k:'pj',p});return}
 if(W.k==='frank'){const h=ray(MP,o.x,o.y,o.z,d.x,d.y,d.z,220),e={x:o.x+d.x*(h.t-.3),y:o.y+d.y*(h.t-.3),z:o.z+d.z*(h.t-.3)};e.y=Math.max(MP.ground(e.x,e.z),e.y);ev({k:'pj',p:{i:uid(),by:k.id,w:g.w,r:g.r,x:r1(e.x),y:r1(e.y),z:r1(e.z),vx:0,vy:0,vz:0,stuck:1,gull:1}});return}
 const sp=W.sp*(aim?.45:1)*(k.gr?1:1.7)*(k.bot?1.6:OPT.aid===0?1:.62),ends=[];for(let i=0;i<(W.pel||1);i++){const q=spray(d,sp),h=trace(k,o,q,W.rng,fat);ends.push(h);let dm=W.d*m;if(W.fall&&h.t>W.fall)dm*=Math.max(.35,1-(h.t-W.fall)/(W.rng-W.fall)*.75);if(h.who){const hd=h.hd&&W.k!=='torch';qHit(k.id,h.who.id,dm*(hd?W.hd||1.5:1),g.w,hd?1:0)}else if(h.s?.b)qB(h.s.b,W.d*m*(W.k==='torch'?1.5:1))}fxShot(k,g.w,ends)}
function shooting(k,I,dt){k.cd=Math.max(0,k.cd-dt);const g=gunOf(k),W=GUN[g.w];if(I.slot!==undefined&&I.slot!==null){const n=I.slot;if(n<k.inv.length&&n!==k.cur){k.cur=n;k.rl=0;k.bq=0;k.cd=Math.max(k.cd,.25);k.drk=0}I.slot=null;return}
 if(k.drk>0){k.drk-=dt;if(I.fire)k.drk=0;else if(k.drk<=0){k.drk=0;k.tai--;k.hp=Math.min(100,k.hp+50);fxHeal(k)}return}
 if(I.drink){I.drink=0;if(k.tai>0&&k.hp<100&&k.veh<0){k.drk=1.3;k.bq=0;k.rl=0;return}}
 if(k.bq>0){k.bt-=dt;if(k.bt<=0&&g.a>0){k.bq--;k.bt=.075;g.a--;fire1(k,g,W,I.aim)}if(k.bq<=0||g.a<=0)k.bq=0;return}
 if(k.rl>0){k.rl-=dt;if(k.rl<=0){k.rl=0;const q=W.mag-g.a,t=g.n===undefined?q:Math.min(q,g.n);g.a+=t;if(g.n!==undefined)g.n-=t}return}
 if(W.spin){k.spin=clamp((k.spin||0)+(I.fire&&g.a>0?dt:-dt*2),0,W.spin);if(I.fire&&k.spin<W.spin&&g.a>0)return}else k.spin=0;
 if(!W.mag){if(I.fire&&k.cd<=0){k.cd=W.cd;fire1(k,g,W)}return}
 if(g.a<=0||I.reload&&g.a<W.mag){I.reload=0;if(g.n===0&&g.a<=0){k.inv.splice(k.cur,1);k.cur=k.inv.length?Math.min(k.cur,k.inv.length-1):-1;k.cd=.3;return}if(g.n!==0)k.rl=W.rl;return}
 if(I.fire&&k.cd<=0&&!(k.sp_&&!I.aim)){k.cd=W.cd;if(W.burst){k.bq=Math.min(W.burst,g.a);k.bt=0}else{g.a--;fire1(k,g,W,I.aim)}}}
/* ---------- picking things up ---------- */
function near_(k){let b=null,q=3.1;for(const i in IT){const o=IT[i],d=Math.hypot(o.x-k.x,o.z-k.z);if(d<q&&Math.abs(o.y-k.y)<2.6&&RT-(o.at||-9)>.35){if(d<2.1&&grab(k,o))return null;if(o.k==='w'){q=d;b=o}}}return b}
function grab(k,o){if(o.k==='ice'){if(k.sh>=100)return 0;k.sh=Math.min(100,k.sh+50)}else if(o.k==='tai'){if(k.tai>=3)return 0;k.tai++}else if(o.k==='tray'){if(k.tr>=12)return 0;k.tr=Math.min(12,k.tr+6)}else{const s=k.inv.findIndex(g=>g.w===o.w),W=GUN[o.w];if(s>=0&&k.inv[s].r>=o.r){const g=k.inv[s];if(W.rs!==undefined&&g.n<W.rs*2){g.n=Math.min(W.rs*2,g.n+W.rs+W.mag)}else return 0}else if(s>=0)k.inv[s]=mkG(o);else if(k.inv.length<4){k.inv.push(mkG(o));if(k.cur<0||gunOf(k).w===1&&gunOf(k).r===0)k.cur=k.inv.length-1}else return 0}ev({k:'tk',who:k.id,i:o.i});return 1}
const mkG=o=>{const W=GUN[o.w],g={w:o.w,r:o.r,a:o.a??W.mag};if(W.rs!==undefined)g.n=o.n??W.rs;return g};
function swap(k,o){if(k.cur<0)return;const g=k.inv[k.cur];k.inv[k.cur]=mkG(o);k.rl=0;k.bq=0;ev({k:'tk',who:k.id,i:o.i});ev({k:'dr',o:{i:uid(),x:r1(k.x),y:r1(k.y),z:r1(k.z),k:'w',w:g.w,r:g.r,a:g.a,n:g.n,at:r1(RT+.6)}})}
const vehNear=k=>k.veh>=0?null:VH.find(v=>!v.by&&Math.hypot(v.x-k.x,v.z-k.z)<4.6&&Math.abs(v.y-k.y)<3);
function use(k){if(k.veh>=0)return leave(k);const o=k.near;if(o&&IT[o.i])return swap(k,o);const v=vehNear(k);if(v){k.x=v.x;k.z=v.z;k.y=v.y;k.cs=0;k.ch=v.h;ev({k:'ve',i:v.i,who:k.id})}}
function leave(k){const i=k.veh;if(i<0)return;ev({k:'vl',i,who:k.id,x:r1(k.x),y:r1(k.y),z:r1(k.z),h:r2(k.ch||0)});k.vy=12;k.gr=0;k.x+=Math.cos(k.ch)*2.6;k.z-=Math.sin(k.ch)*2.6}
/* ---------- one tick for somebody this phone runs ---------- */
function step(k,I,dt){k.inv_=Math.max(0,k.inv_-dt);k.wet=Math.max(0,k.wet-dt);k.kb=Math.max(0,(k.kb||0)-dt);
 if(k.st===3)return;if(k.st===0){if(S.phase==='play'&&RT>(k.rsp||0)&&RT<TL.last+4)place(k);else if(RT>=TL.last+4)k.st=3;return}
 if(k.st===2){const b=bus(RT);k.x=b.x;k.y=b.y-3;k.z=b.z;if(RT>11||RT>1&&I.jump){k.st=1;k.fall=1;k.vx=Math.sin(b.h)*10;k.vz=Math.cos(b.h)*10;k.vy=-4;k.inv_=7;if(!k.bot)I.jump=0}return}
 if(S.phase!=='play'){I={mx:0,mz:0,yaw:I.yaw,pitch:I.pitch}}
 k.yaw=I.yaw;k.pit=I.pitch;if(RT<0){moveBody(MP,k,dt);k.mv=0;return}
 /* fast modes: catch your breath and you heal */
 if(!tideM()){if(RT-k.hitAt>4.5&&k.hp<100)k.hp=Math.min(100,k.hp+32*dt);if(S.mode===2){const w=shelfW(k);if((k.inv[0]?.w||0)!==w){k.inv=loadout(k);k.cur=k.inv.length?0:-1;k.rl=k.bq=0;k.cd=.35;if(k.id===ME.id)splash(GUN[w].n)}else if(k.inv[0]?.n!==undefined)k.inv[0].n=9}}
 /* tide, burns and hot spots */
 const c=tideAt(RT),out=Math.hypot(k.x-c.x,k.z-c.z)>c.r;k.tide=out&&!k.fall?1:0;k.tk=(k.tk||0)+dt;if(k.tk>=.5){k.tk=0;if(out&&!k.fall)hurt(k,[1.6,2.5,4.5,8,14][c.i+(c.mv?1:0)]||14,null,-1);if(k.burn>0){hurt(k,3.4,k.burnBy,5.1)}if(k.st!==1)return;let hot=0;k.slip=0;for(const h of MP.haz)if(k.gr&&k.x>h.x0&&k.x<h.x1&&k.z>h.z0&&k.z<h.z1&&Math.abs(k.y-h.y)<1.3){if(h.k==='hot')hot=1;else k.slip=1}if(hot){hurt(k,6,null,-2);if(k.st!==1)return;k.vy=7;k.gr=0}}k.burn=Math.max(0,k.burn-dt);
 k.trt+=dt;if(k.trt>5){k.trt=0;if(k.tr<8)k.tr++}
 if(k.veh>=0){drive(k,I,dt);return}
 let sp=k.fall?24:SPD;if(k.wet>0)sp*=.68;k.chill=Math.max(0,(k.chill||0)-dt);if(k.chill>0)sp*=.66;if(k.spin>0&&!k.fall)sp*=.68;if(I.aim&&!k.fall)sp*=.62;if(k.drk>0)sp*=.55;if(out&&!k.fall)sp*=.85;const l=Math.hypot(I.mx,I.mz),q=l>1?1/l:1,ac=(k.kb>0?1.5:k.fall?2.6:k.gr?(k.slip?1.5:13):5.5)*dt,f=Math.min(1,ac);k.vx+=(I.mx*q*sp-k.vx)*f;k.vz+=(I.mz*q*sp-k.vz)*f;
 if(k.fall){const h=k.y-floorAt(MP,k.x,k.z,k.y+.5);k.glide=h<34||k.inv_<3.5?1:0;const t=k.glide?-10:-30;k.vy+=(t-k.vy)*Math.min(1,dt*3)+GRAV*dt}
 else if(I.jump&&(k.gr||k.coy>0)){k.vy=JMP;k.gr=0;k.coy=0;k.jump=.2;I.jump=0}k.coy=k.gr?.09:Math.max(0,(k.coy||0)-dt);
 /* whirlpools and the rogue wave */
 for(const i in PR){const p=PR[i];if(p.vort===undefined||mate(p.by,k.id))continue;const dx=p.x-k.x,dz=p.z-k.z,d=Math.hypot(dx,dz);if(d<16&&Math.abs(p.y-k.y)<12){const s=p.by===k.id?16:62;k.vx+=dx/(d||1)*s*dt+(-dz/(d||1))*14*dt;k.vz+=dz/(d||1)*s*dt+(dx/(d||1))*14*dt}}
 for(const w of rw){const z=waveZ(w);if(z===null)continue;if(Math.abs(k.x-w.x)<w.w&&Math.abs(k.z-z)<4.5&&k.y<MP.ground(k.x,k.z)+6.5&&k.wvd!==w.i+S.k*9){k.wvd=w.i+S.k*9;k.vz=52;k.vy=17;k.gr=0;k.kb=.9;k.wet=1.5;hurt(k,18,null,-3);if(k.st!==1)return}}
 const was=k.gr,px=k.x,pz=k.z;moveBody(MP,k,dt);if(k.pad)fxPad(k);if(k.gr&&k.fall){k.fall=0;k.glide=0;k.inv_=Math.min(k.inv_,SAFE);if(k.id===ME.id)fxLand(k)}if(k.y<-28){k.fell=1;die(k,RT-k.lastAt<8?k.lastBy:null,-4);return}
 k.mv=Math.hypot(k.x-px,k.z-pz)/dt;if(!k.fall)shooting(k,I,dt);if(k.st!==1)return;
 if(I.wall){I.wall=0;build(k,'w')}if(I.ramp){I.ramp=0;build(k,'r')}
 k.sct=(k.sct||0)+dt;if(k.sct>.1){k.sct=0;k.near=k.fall?null:near_(k);for(const h of CHS)if(!h.open&&Math.hypot(h.x-k.x,h.z-k.z)<2.8&&Math.abs(h.y-k.y)<2.6)ev({k:'op',i:h.i,who:k.id})}
 if(I.use){I.use=0;use(k)}}
function drive(k,I,dt){const fw=Math.hypot(I.mx,I.mz);k.cs=k.cs||0;if(fw>.15){const a=Math.atan2(I.mx,I.mz);let d=Math.atan2(Math.sin(a-k.ch),Math.cos(a-k.ch));const rev=Math.abs(d)>2.3&&k.cs<6;if(rev){k.cs+=(-14-k.cs)*Math.min(1,dt*3)}else{k.ch+=clamp(d,-1,1)*dt*(1.6+Math.min(2,Math.abs(k.cs)*.1));k.cs+=(36*Math.min(1,fw)-k.cs)*Math.min(1,dt*1.5)}}else k.cs*=1-Math.min(1,dt*1.6);
 const wx=Math.sin(k.ch)*k.cs,wz=Math.cos(k.ch)*k.cs;k.vx+=(wx-k.vx)*Math.min(1,dt*7);k.vz+=(wz-k.vz)*Math.min(1,dt*7);const px=k.x,pz=k.z;moveBody(MP,k,dt,1.7);k.mv=Math.hypot(k.x-px,k.z-pz)/dt;if(Math.abs(k.cs)>10&&k.mv<Math.abs(k.cs)*.3)k.cs*=.4;if(k.y<-28){die(k,null,-4);return}
 if(k.mv>13)for(const id in KS){const q=KS[id];if(q.st===1&&foe(k.id,id)&&Math.hypot(q.x-k.x,q.z-k.z)<3.1&&Math.abs(q.y-k.y)<2.6&&RT-(k['rm'+id]||-9)>1.1){k['rm'+id]=RT;ev({k:'hit',who:id,by:k.id,d:42,w:-5,kx:k.vx*.9,kz:k.vz*.9})}}
 if(I.use||I.jump){I.use=I.jump=0;leave(k)}}
const waveZ=w=>{const t=RT-w.at;return t<0||t>(MP.D.b[3]-MP.D.b[2])/34+.4?null:MP.D.b[2]-8+t*34};
/* the crab scuttles after whoever it picked. Everyone runs it, the thrower decides when it pops */
function crabRun(p,dt){const t=KS[p.to],a=RT-p.run;if(t&&t.st===1&&a<8){const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz)||1,w=Math.sin(a*7)*.35,s=14.2;p.vx+=((dx/d-dz/d*w)*s-p.vx)*Math.min(1,dt*7);p.vz+=((dz/d+dx/d*w)*s-p.vz)*Math.min(1,dt*7);if(p.own&&d<2.3&&Math.abs(t.y-p.y)<2.6)return blast(p)}else if(p.own)return blast(p);if(a>10){delete PR[p.i];return}const ox=p.x,oz=p.z;moveBody(MP,p,dt,.5);if(p.gr&&Math.hypot(p.x-ox,p.z-oz)<.1&&a>.2)p.vy=17,p.gr=0;if(p.y<-28){if(p.own)ev({k:'gn',i:p.i})}}
/* ---------- things in the air ---------- */
function projs(dt){for(const i in PR){const p=PR[i],W=GUN[p.w];p.age=(p.age||0)+dt;if(p.gull){if(p.own&&p.age>1.55)blast(p);else if(p.age>4)delete PR[i];continue}
 if(p.vort!==undefined){if(p.own&&RT-p.vort>2.1)blast(p);else if(RT-p.vort>5)delete PR[i];continue}
 if(p.run!==undefined){crabRun(p,dt);continue}
 if(p.stuck){if(p.on&&KS[p.on]&&KS[p.on].st===1){const q=KS[p.on];p.x=q.x+(p.ox||0);p.y=q.y+(p.oy||1);p.z=q.z+(p.oz||0)}p.sa=(p.sa||0)+dt;if(p.w===14){if(p.own&&p.sa>.8&&(p.sa>45||Object.values(KS).some(q=>q.st===1&&foe(p.by,q.id)&&q.inv_<=0&&Math.hypot(q.x-p.x,q.z-p.z)<4.6&&Math.abs(q.y+1-p.y)<4.5)))blast(p);else if(p.sa>50)delete PR[i];continue}if(p.own&&p.sa>1.35)blast(p);else if(p.sa>4)delete PR[i];continue}
 p.vy-=GRAV*(W.drop||.62)*dt;const l=Math.hypot(p.vx,p.vy,p.vz)||.01,d={x:p.vx/l,y:p.vy/l,z:p.vz/l},m=l*dt;
 if(p.own){let hit=null,t=m+.5;for(const id in KS){const q=KS[id];if(q.st!==1||p.c&&p.age<.35||id===p.by&&p.age<.5||mate(p.by,id))continue;const h=bodyRay(q,p,d,t,KS[p.by]?.bot?.3:.3+help());if(h&&h.t<t){t=h.t;hit=q}}if(hit&&ray(MP,p.x,p.y,p.z,d.x,d.y,d.z,t).t>=t-.1){p.x+=d.x*t;p.y+=d.y*t;p.z+=d.z*t;if(W.k==='shuck'){const hd=p.y>hit.y+1.3;ev({k:'hit',who:hit.id,by:p.by,d:Math.round(W.d*RAR[p.r||0][2]*(hd?1.5:1)),w:12,hd:hd?1:0});ev({k:'gn',i})}else if(W.k==='pie'||W.k==='mine'){ev({k:'st',i,x:r1(p.x),y:r1(p.y),z:r1(p.z),on:hit.id,ox:r1(p.x-hit.x),oy:r1(p.y-hit.y),oz:r1(p.z-hit.z)})}else if(W.k==='krak')ev({k:'vx',i,x:r1(p.x),y:r1(p.y),z:r1(p.z),by:p.by});else blast(p);continue}}
 const w=ray(MP,p.x,p.y,p.z,d.x,d.y,d.z,m+.4);if(w.t<m+.4){const t=Math.max(0,w.t-.42);p.x+=d.x*t;p.y+=d.y*t;p.z+=d.z*t;if(W.k==='krak'){if(p.own)ev({k:'vx',i,x:r1(p.x),y:r1(p.y),z:r1(p.z),by:p.by});else p.vx=p.vy=p.vz=0;continue}if(W.k==='shuck'){if(w.s?.b&&p.own)qB(w.s.b,45);beep(1900,.05,'square',.05*vol(p.x,p.y,p.z));pt(p.x,p.y,p.z,'#dfe6e9',4,3,.5);delete PR[i];continue}if(W.k==='marg'){if(p.own)blast(p);else p.vx=p.vy=p.vz=0;continue}if(W.k==='crab'){if(p.own){let b=null,q=70;for(const id in KS){const t=KS[id],d=Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z);if(t.st===1&&foe(p.by,id)&&d<q){q=d;b=id}}ev({k:'cr',i,x:r1(p.x),y:r1(p.y+.2),z:r1(p.z),by:p.by,to:b})}else p.vx=p.vy=p.vz=0;continue}if(W.k==='pie'||W.k==='mine'){if(p.own)ev({k:'st',i,x:r1(p.x),y:r1(p.y),z:r1(p.z)});else p.vx=p.vz=p.vy=0;continue}
   if(++p.b>2&&p.own){blast(p);continue}/* bounce off the side we hit */const s=w.s;let n=[0,1,0];if(s&&s.t===0){const e=[[Math.abs(p.x-s.x0),-1,0,0],[Math.abs(p.x-s.x1),1,0,0],[Math.abs(p.y-s.y1),0,1,0],[Math.abs(p.y-s.y0),0,-1,0],[Math.abs(p.z-s.z0),0,0,-1],[Math.abs(p.z-s.z1),0,0,1]].sort((a,b)=>a[0]-b[0])[0];n=e.slice(1)}else if(s&&s.t===1&&p.y<s.y1-.1){const x=p.x-s.x,z=p.z-s.z,q=Math.hypot(x,z)||1;n=[x/q,0,z/q]}const v=p.vx*n[0]+p.vy*n[1]+p.vz*n[2];if(v<0){p.vx=(p.vx-1.75*v*n[0])*.85;p.vy=(p.vy-1.75*v*n[1])*.9;p.vz=(p.vz-1.75*v*n[2])*.85}fxBounce(p)}
 else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}if(p.own&&(p.age>(p.w===17?(p.c?1:2.2):4)||p.y<-60)){p.y<-60||!W.rad?ev({k:'gn',i}):blast(p)}else if(p.age>7)delete PR[i]}}
/* ---------- bots ---------- */
function brain(k,dt){const a=k.ai,I=a.I??={mx:0,mz:0,yaw:k.yaw||Math.random()*6,pitch:0};I.jump=0;I.fire=0;I.aim=0;if(k.st===2){I.jump=RT>a.drop?1:0;return I}if(k.st!==1)return I;
 const N=MP.nav,now=RT,c=tideAt(now+5);
 if(now>a.at){a.at=now+.22+Math.random()*.12;/* who can I see? */let b=null,q=95;for(const id in KS){const t=KS[id];if(t.st!==1||!foe(k.id,id)||t.fall&&t.inv_>2)continue;const d=Math.hypot(t.x-k.x,t.y-k.y,t.z-k.z)*(id===a.tgt?.7:1)*(id===a.hit&&now-a.hitAt<4?.5:1);if(d>q)continue;const an=Math.atan2(t.x-k.x,t.z-k.z),f=Math.abs(Math.atan2(Math.sin(an-k.yaw),Math.cos(an-k.yaw)));if(d>18&&f>1.5&&id!==a.hit)continue;if(!see(MP,k,t))continue;q=d;b=id}if(b){if(a.tgt!==b)a.react=now+.55/a.sk;a.tgt=b;a.seenAt=now}else if(now-a.seenAt>2.5)a.tgt=null;
  /* choose the gun that suits the distance */
  if(!k.rl&&!k.bq&&k.inv.length){const d=b?q:40,sc=g=>{const w=g.w;let s=g.r*1.3+[0,2,6,d<14?9:0,d>35?8:3,d<12?9:-4,d>10&&d<50?7:1,d>8&&d<36?8:1,d>14?7:0,d>7&&d<28?7:0,d<50?7.5:5,d<40?8:3,d>6&&d<40?6.5:2,d<8?10:-9,d>5&&d<16?5:-3,d>7&&d<35?8:-2,d>6&&d<35?6.5:1,d>9&&d<32?8:-1][w];if(!b&&GUN[w].rs!==undefined)s-=6;return s+(g===gunOf(k)?1.2:0)};let m=0;k.inv.forEach((g,i)=>{if(sc(g)>sc(k.inv[m]))m=i});if(m!==k.cur)I.slot=m}
  if(k.hp<55&&k.tai&&!k.drk&&(!b||now-k.hitAt>1.5))I.drink=1}
 const T_=a.tgt&&KS[a.tgt]?.st===1?KS[a.tgt]:null,vis=T_&&now-a.seenAt<.5;
 /* where to go */
 const out=Math.hypot(k.x-c.x,k.z-c.z)>c.r*.92;if(now>(a.pt||0)||!a.path){a.pt=now+2.2+Math.random()*1.6;let g=-1;if(out||now<a.fl){let n=0;do g=N.list[rnd(N.list.length)];while(n++<40&&Math.hypot(N.X[g]-c.n[0],N.Z[g]-c.n[1])>Math.max(5,c.nr*.8))}
  else if(S.mode===3&&(!T_||k.i%3)){const h=spotAt(RT+4),an=Math.random()*6.28,q=Math.random()*h.r*.7;g=nodeAt(MP,h.x+Math.cos(an)*q,h.z+Math.sin(an)*q,1)}
  else if(k.hp<35&&T_){g=N.list[rnd(N.list.length)]}
  else if(T_&&k.inv.length>1){const w=gunOf(k).w,wd=w===13?2.5:w===3||w===5?5:w===4?45:16,an=Math.random()*6.28;g=nodeAt(MP,T_.x+Math.cos(an)*wd,T_.z+Math.sin(an)*wd,T_.y+.5)}
  else{let q=70;const poor=k.inv.length<3||k.sh<50;for(const h of CHS)if(!h.open){const d=Math.hypot(h.x-k.x,h.z-k.z)+Math.abs(h.y-k.y)*1.2+((h.i*7+k.i*13)%9)*4;if(d<q&&Math.hypot(h.x-c.x,h.z-c.z)<c.r){const n=nodeAt(MP,h.x,h.z,h.y+.5);if(n>=0&&Math.hypot(N.X[n]-h.x,N.Z[n]-h.z)<4&&Math.abs(N.Y[n]-h.y)<2){q=d;g=n;a.goal=h}}}if(poor)for(const i in IT){const o=IT[i];if(o.k==='w'&&k.inv.some(g=>g.w===o.w&&g.r>=o.r)||o.k==='ice'&&k.sh>=100||o.k==='tai'&&k.tai>2||o.k==='tray'||o.k==='w'&&k.inv.length>3)continue;const d=Math.hypot(o.x-k.x,o.z-k.z)+Math.abs(o.y-k.y)*1.5;if(d<q){const n=nodeAt(MP,o.x,o.z,o.y+.5);if(n>=0&&Math.hypot(N.X[n]-o.x,N.Z[n]-o.z)<3.2&&Math.abs(N.Y[n]-o.y)<1.5){q=d;g=n;a.goal=o}}}
   if(g<0){/* go looking for a fight */let e=null,m=1e9;for(const id in KS){const t=KS[id];if(t.st===1&&foe(k.id,id)){const d=Math.hypot(t.x-k.x,t.z-k.z)*(1+((k.i+t.i*3)%5)*.15);if(d<m){m=d;e=t}}}g=e&&Math.random()<.75?nodeAt(MP,e.x+rnd(20)-10,e.z+rnd(20)-10,e.y+.5):N.list[rnd(N.list.length)]}}
  const s=nodeAt(MP,k.x,k.z,k.y+.3);a.path=findPath(MP,s,g,n=>Math.hypot(N.X[n]-c.x,N.Z[n]-c.z)>c.r?14:0);a.pi=1;a.stuck=0}
 let mx=0,mz=0;const P=a.path,n=P&&P[a.pi];if(n!=null&&!k.fall){const dx=N.X[n]-k.x,dz=N.Z[n]-k.z,d=Math.hypot(dx,dz),dy=N.Y[n]-k.y;const lk=a.pi?linkKind(MP,P[a.pi-1],n):0;if(d<1.5&&dy<1.5){a.pi++;a.stuck=0}else if(lk===2&&k.gr&&dy>4){let b=null,q=99;for(const p of MP.pads){const e=Math.hypot(p.x-k.x,p.z-k.z);if(e<q){q=e;b=p}}if(b){mx=(b.x-k.x)/(q||1);mz=(b.z-k.z)/(q||1);if(q>14)a.pt=0}}else{mx=dx/(d||1);mz=dz/(d||1);if((lk===1||dy>1.5)&&k.gr&&d<5&&dy<6.3&&dy>1.1)I.jump=1}
   a.stuck+=dt*(k.mv<4?1:-.5);if(a.stuck<0)a.stuck=0;if(a.stuck>.5&&k.gr&&Math.random()<.1)I.jump=1;if(a.stuck>1.5){a.stuck=0;a.pt=0;const r=ray(MP,k.x,k.y+1,k.z,Math.sin(k.yaw),0,Math.cos(k.yaw),4);if(r.s?.b)a.smash=now+1}}
 else if(!k.fall&&!T_)a.pt=Math.min(a.pt,now+.3);
 /* really stuck: wander off and hop */
 a.lt=(a.lt||0)+dt;if(a.lt>2.6){const d=a.lx===undefined?9:Math.hypot(k.x-a.lx,k.z-a.lz);a.lt=0;a.lx=k.x;a.lz=k.z;a.sq=d<3?(a.sq||0)+1:0;if(a.sq>3&&!(S.mode===3&&inSpot(k,spotAt(RT)))){/* truly wedged: step back out to the nearest open floor */a.sq=0;let b=-1,m=1e9;for(const n of N.list){const e=Math.hypot(N.X[n]-k.x,N.Z[n]-k.z);if(e>7&&e<m){m=e;b=n}}if(b>=0){k.x=N.X[b];k.y=N.Y[b]+.1;k.z=N.Z[b];k.vx=k.vy=k.vz=0;a.pt=0}}if(d<1.6&&!vis&&!k.drk&&!(S.mode===3&&inSpot(k,spotAt(RT)))){a.esc=now+1.5;a.ea=Math.random()*6.28}}if(a.esc>now&&!k.fall){mx=Math.sin(a.ea);mz=Math.cos(a.ea);if(k.gr&&Math.random()<.08)I.jump=1;a.pt=now}
 if(k.fall){const q=Math.hypot(c.x-k.x,c.z-k.z);const t=CHS[(k.i*5+S.seed)%CHS.length]||c;const dx=(q>c.r*.7?c.x:t.x)-k.x,dz=(q>c.r*.7?c.z:t.z)-k.z,d=Math.hypot(dx,dz);if(d>3){mx=dx/d;mz=dz/d}}
 let yaw=mx||mz?Math.atan2(mx,mz):I.yaw,pit=0;
 if(T_&&vis){const d=Math.hypot(T_.x-k.x,T_.z-k.z),W=GUN[gunOf(k).w],lead=W.pv?d/W.pv:d*.002,e=(.95/a.sk)*(1+d*.035),w=now*1.7+k.i*9;a.ex=(Math.sin(w)+Math.sin(w*2.3)*.6)*e*.6;a.ey=(Math.cos(w*1.3))*e*.35;const tx=T_.x+T_.vx*lead+a.ex,tz=T_.z+T_.vz*lead+a.ex*.6,ty=T_.y+(W.pv&&!W.k.startsWith('k')?.4:1.1)+a.ey+(W.pv?d*d*.0026*(62/W.pv)**2*.55:0);k.aimP={x:tx,y:ty,z:tz};yaw=Math.atan2(tx-k.x,tz-k.z);pit=Math.atan2(ty-k.y-1.95,d);const dy=Math.abs(Math.atan2(Math.sin(yaw-I.yaw),Math.cos(yaw-I.yaw)));
  if(now>a.react&&dy<.25&&d<(W.rng||75)*.9&&!k.drk&&!(W.rad&&d<9)){const on=(now*1000+k.i*777)%1500<(d<16?1300:850);I.fire=on||W.cd>.5||W.spin?1:0;I.aim=d>30?1:0}
  /* side to side while fighting, and throw up a tray when hurt */
  if(now>(a.st||0)){a.st=now+.5+Math.random();a.strafe=Math.random()<.5?-1:1;if(k.gr&&Math.random()<.25*a.sk)I.jump=1}if(d<40&&!out){const sx=Math.cos(yaw)*a.strafe,sz=-Math.sin(yaw)*a.strafe;const fx=k.x+sx*4,fz=k.z+sz*4;if(floorAt(MP,fx,fz,k.y+1.4)>k.y-3){mx=mx*.45+sx*.9;mz=mz*.45+sz*.9}}
  if(now-k.hitAt<.3&&k.tr>3&&k.hp+k.sh<80&&now>(a.bw||0)&&a.sk>.6&&d>9){a.bw=now+5;I.wall=1;I.yaw=yaw}}else k.aimP=null;
 if(a.smash>now){I.fire=1}
 const dy=Math.atan2(Math.sin(yaw-I.yaw),Math.cos(yaw-I.yaw));I.yaw+=clamp(dy,-dt*(5+4*a.sk),dt*(5+4*a.sk));I.pitch+=(pit-I.pitch)*Math.min(1,dt*9);I.mx=mx;I.mz=mz;return I}
/* ---------- run the clock ---------- */
function simulate(dt){refill();for(const i in IT)if(IT[i].tmp&&RT-IT[i].at>14)delete IT[i];for(const p of S.players)if(KS[p.id])KS[p.id].p=p;for(const id of S.grid)if(!KS[id])addK(id);acc=Math.min(.12,acc+dt);while(acc>=DT){acc-=DT;for(const id in KS){const k=KS[id];if(mine_(k)){if(RT<-1&&k.st===2){const b=bus(RT);k.x=b.x;k.y=b.y-3;k.z=b.z}else step(k,k.bot?brain(k,DT):IN,DT)}}projs(DT)}for(const id in KS){const k=KS[id];if(!mine_(k))ghost(k,dt)}
 for(const v of VH)if(v.by){const k=KS[v.by];if(!k||k.st!==1||k.veh!==v.i&&mine_(k)){v.by=null}else{v.x=k.x;v.y=k.y;v.z=k.z;v.h=k.ch||0}}
 if(lastRT<TL.last&&RT>=TL.last&&lastRT>-50){splash('Last call!');feed('<b>Last call!</b> No more coming back.');bell()}for(const s of TL.seg)if(lastRT<s.a&&RT>=s.a&&lastRT>-50)feed('The tide is moving in');for(const w of rw){if(lastRT<w.at-4&&RT>=w.at-4&&lastRT>-50){feed('<b>Rogue wave</b> coming off the ocean. Get up high!');horn()}}lastRT=RT}
/* smooth out everyone else */
function ghost(k,dt){if(k.rx===undefined)return;k.hot=RT-(k.hotAt||-9)<1;const a=Math.min(.35,(performance.now()-k.rx)/1000),tx=k.nx+k.nvx*a,ty=k.ny+(k.ng?0:k.nvy*a),tz=k.nz+k.nvz*a,q=Math.min(1,dt*13);if(Math.hypot(tx-k.x,ty-k.y,tz-k.z)>14){k.x=tx;k.y=ty;k.z=tz}else{k.x+=(tx-k.x)*q;k.y+=(ty-k.y)*q;k.z+=(tz-k.z)*q}k.vx=k.nvx;k.vz=k.nvz;k.vy=k.nvy;k.mv=Math.hypot(k.vx,k.vz);const e=Math.atan2(Math.sin(k.nyw-k.yaw),Math.cos(k.nyw-k.yaw));k.yaw+=e*Math.min(1,dt*16);k.pit+=(k.npt-k.pit)*Math.min(1,dt*16);k.wet=Math.max(0,k.wet-dt)}
function pack(k){const g=gunOf(k);return[k.id,r1(k.x),r1(k.y),r1(k.z),r2(k.yaw%(Math.PI*2)),r2(k.pit),r1(k.vx),r1(k.vy),r1(k.vz),(k.gr?1:0)|(k.glide?8:0)|(k.fall?16:0)|(k.burn>0?32:0)|(k.wet>0?64:0)|(k.drk>0?128:0)|(k.inv_>0?256:0)|(k.tide?512:0),g.w,g.r,Math.ceil(k.hp),Math.ceil(k.sh),k.seq,k.st,k.veh,r2(k.ch||0),k.sc]}
function unpack(a){const k=KS[a[0]];if(!k||mine_(k))return;const f=a[9];if(k.st!==a[15]&&!(k.st===0&&a[15]===1&&RT-(k.dieAt||-9)<1)){if(a[15]===1||k.rx===undefined){k.x=a[1];k.y=a[2];k.z=a[3]}k.st=a[15]}Object.assign(k,{nx:a[1],ny:a[2],nz:a[3],nyw:a[4],npt:a[5],nvx:a[6],nvy:a[7],nvz:a[8],ng:f&1,gr:f&1,glide:f&8?1:0,fall:f&16?1:0,burn:f&32?.3:0,drk:f&128?1:0,inv_:f&256?.3:0,tide:f&512?1:0,hp:a[12],sh:a[13],veh:a[16],ch:a[17]});if(f&64)k.wet=.3;if(!k.cg||k.cg.w!==a[10]||k.cg.r!==a[11])k.cg={w:a[10],r:a[11],a:1};k.inv=[k.cg];k.cur=a[10]?0:-1;
 /* draw the shots they fired since last time */
 if(k.rx!==undefined&&a[14]>k.seq&&k.st===1&&!GUN[a[10]].pv&&a[10]!==8){const W=GUN[a[10]],n=Math.min(3,a[14]-k.seq),o=eyeOf(k),d=dirOf(k.nyw,k.npt),E=[];if(W.sp){const t=ray(MP,o.x,o.y,o.z,d.x,d.y,d.z,W.rng).t;for(let i=0;i<(W.pel?6:n);i++){const s=spray(d,W.sp);E.push({t,end:{x:o.x+s.x*t,y:o.y+s.y*t,z:o.z+s.z*t}})}}fxShot(k,a[10],E);k.hotAt=RT}k.seq=a[14];k.rx=performance.now()}
/* for somebody who reloads in the middle of a match */
function snapFor(id){const k=KS[id];return{k:k?pack(k):null,op:CHS.filter(c=>c.open).map(c=>c.i),it:Object.values(IT),b:Object.values(BLD).map(({s,...b})=>b),sc:Object.fromEntries(Object.values(KS).map(k=>[k.id,k.sc])),v:VH.map(v=>[v.x,v.y,v.z,v.h,v.by])}}
function adoptSnap(m){for(const i of m.op)if(CHS[i])CHS[i].open=1;IT={};for(const o of m.it)IT[o.i]=o;for(const b of m.b)addBuild(b);for(const i in m.sc)if(KS[i])KS[i].sc=m.sc[i];m.v.forEach((v,i)=>VH[i]&&Object.assign(VH[i],{x:v[0],y:v[1],z:v[2],h:v[3],by:v[4]===ME.id?null:v[4]}));const k=KS[ME.id],a=m.k;if(k&&a&&a[15]===1&&tideM())Object.assign(k,{st:1,x:a[1],y:a[2]+.2,z:a[3],hp:a[12],sh:a[13],fall:a[9]&16?1:0,inv:[{w:1,r:1,a:36}],cur:0});else if(k&&!S.out[ME.id]&&RT<TL.last)place(k)}
