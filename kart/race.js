'use strict';
/* Dukes Kart: karts, driving, items, bots, and drawing the race. Every phone drives its own kart; the host also drives the bots. */
/* ---------- rides: speed, pickup, turning, weight, each 1 to 5 ---------- */
const RIDE=[
{n:'Beach Buggy',t:'Good at everything',s:[3,3,3,3],f(b,c){b.add(box(1.1,.3,1.9),c,0,.42,0).add(box(.9,.24,.7),c,0,.56,.86,{rx:.18}).add(cyl(.05,.05,1.05,6),'#e9eef0',-.5,1,-.62).add(cyl(.05,.05,1.05,6),'#e9eef0',.5,1,-.62).add(cyl(.05,.05,1.05,6),'#e9eef0',0,1.5,-.62,{rz:HPI});for(const s of[-1,1])b.add(sph(.13),'#fff6cf',s*.3,.66,1.2).add(box(.12,.1,1.3),'#fffaf0',s*.6,.5,0)}},
{n:'Bar Cart',t:'Fast once it gets going',s:[5,2,2,3],f(b,c){b.add(box(1.15,.1,2.1),'#8a4a22',0,.36,0).add(box(1.15,.1,.8),'#8a4a22',0,.74,.72).add(box(1.2,.16,.1),c,0,.5,1.06).add(box(1.2,.12,.1),c,0,.86,1.08);for(const s of[-1,1])b.add(cyl(.035,.035,.5,6),'#f4c95a',s*.53,.6,1).add(cyl(.035,.035,.95,6),'#f4c95a',s*.53,.8,-.95).add(box(.06,.2,2),c,s*.58,.46,0);b.add(cyl(.035,.035,1.1,6),'#f4c95a',0,1.27,-.95,{rz:HPI});[['#2f8a55',-.34],['#ffcf4a',-.1],['#dc4a30',.14],['#4fb8d8',.37]].forEach(([q,x])=>b.add(cyl(.09,.09,.3,8),q,x,.94,.82).add(cyl(.035,.04,.16,6),q,x,1.15,.82))}},
{n:'The Woodie',t:'Heavy. Move over.',s:[4,2,2,5],f(b,c){b.add(box(1.25,.42,2.2),c,0,.5,0).add(box(1.28,.26,1.2),'#c98a4a',0,.55,-.35).add(box(1,.22,.5),c,0,.78,.72);for(let k=0;k<4;k++)b.add(box(1.31,.28,.06),'#8a4a22',0,.55,-.9+k*.37);b.add(box(1.3,.12,.14),'#e9eef0',0,.34,1.14).add(box(1.3,.12,.14),'#e9eef0',0,.34,-1.14).add(sph(.3),'#fffaf0',.42,1.32,-.5,{sz:3.4,sy:.18}).add(box(.05,.03,1.8),'#dc4a30',.42,1.38,-.5).add(cyl(.04,.04,.8,6),'#5c2a12',.42,.96,-.95);for(const s of[-1,1])b.add(sph(.15),'#fff6cf',s*.42,.62,1.08)}},
{n:'Bus Tub',t:'Quickest off the line',s:[2,5,4,1],f(b,c){b.add(box(1.1,.08,1.7),'#3d4450',0,.34,0).add(box(1.14,.5,.08),'#59626f',0,.58,.86).add(box(1.14,.5,.08),'#59626f',0,.58,-.86);for(const s of[-1,1])b.add(box(.08,.5,1.7),'#59626f',s*.56,.58,0).add(box(.14,.07,1.8),c,s*.57,.85,0);b.add(box(1.24,.07,.14),c,0,.85,.87).add(box(1.24,.07,.14),c,0,.85,-.87).add(cyl(.26,.2,.05,14),'#fff',.2,.9,.62,{rx:.3}).add(cyl(.24,.2,.05,14),'#fff',.12,.97,.58,{rx:.15}).add(cyl(.09,.07,.26,8),'#bfe8f5',-.3,.9,.6)}},
{n:'Outrigger',t:'Loves a long drift',s:[3,3,5,2],f(b,c){b.add(sph(.5),c,0,.46,.05,{sx:.95,sy:.55,sz:2.7}).add(box(.7,.1,1.5),'#5c2a12',0,.62,-.05).add(sph(.16),'#f4b73a',1.02,.34,0,{sz:5.6}).add(cyl(.045,.045,1.1,6),'#8a5a34',.55,.62,.5,{rz:HPI-.3}).add(cyl(.045,.045,1.1,6),'#8a5a34',.55,.62,-.5,{rz:HPI-.3}).add(cone(.12,.5,6),'#f4b73a',0,.78,1.34,{rx:-.5})}},
{n:'Pie Wagon',t:'Slippery but lively',s:[3,4,3,2],f(b,c){b.add(cyl(.95,.8,.14,3),'#3a1f14',0,.34,.05).add(cyl(.9,.92,.3,3),'#f5e3bd',0,.54,.05).add(cyl(.95,.95,.08,3),'#4a2413',0,.72,.05).add(box(.9,.1,.9),c,0,.4,-.5).add(box(.9,.5,.1),c,0,.66,-.94);for(let k=0;k<8;k++)b.add(sph(.08,6),k%2?'#fff':'#c98a4a',Math.cos(k*.8)*.5,.8,.25+Math.sin(k*.8)*.42);b.add(sph(.2),'#fff',0,.84,.72).add(sph(.11),'#dc2f2a',0,1.03,.72)}}];
const WHL=[[-.66,.72],[.66,.72],[-.66,-.68],[.66,-.68]];
function mkKart(r,col){const g=new T.Group,b=Bin();(RIDE[r]||RIDE[0]).f(b,col);b.add(box(.46,.36,.1),'#26323a',0,.72,-.46).add(tor(.17,.03),'#1b1a22',0,.94,.42,{rx:-.5}).add(cyl(.025,.025,.4,5),'#1b1a22',0,.78,.55,{rx:-1});for(const s of[-1,1])b.add(cyl(.08,.1,.34,8),'#c3ccca',s*.26,.5,-1.12,{rx:HPI});g.add(b.mesh({roughness:.4}));g.w=WHL.map(([x,z],i)=>{const o=new T.Group,m=Bin().add(cyl(.33,.33,.26,14),'#1b1a22',0,0,0,{rz:HPI}).add(cyl(.17,.17,.28,8),'#f4c95a',0,0,0,{rz:HPI}).add(box(.29,.07,.24),'#fffaf0').mesh();o.add(m);o.position.set(x,.33,z);o.m=m;g.add(o);return o});return g}

/* ---------- race state on this device ---------- */
let TK=null,WD=null,KS={},OBJ={},RT=-9,raceK=-1,boxOut={},tipOut={},acc=0,inkT=0,waves=[],lastRT=-9,msgs=[],wrongT=0,rank_=[];
const CCV=[25,30,35],LAPS=()=>S.laps||3,isOpen=i=>SURF[TK.sf[i]].open;
const stat=k=>{const q=(RIDE[k.r]||RIDE[0]).s;return{sp:.94+q[0]*.02,ac:.62+q[1]*.13,hn:.86+q[2]*.05,wt:.7+q[3]*.12}};
function mkK(p,i,slot){const s=TK.N-7-slot*3.4,d=slot%2?3:-3,o=pos3(TK,s,d);return{id:p.id,bot:!!p.bot,i,r:p.r|0,p,x:o.x,y:o.y,z:o.z,h:o.h,m:o.h,v:0,vy:0,s,d,lap:0,air:0,st:0,dr:0,dc:0,bo:0,spin:0,inv:0,star:0,lei:0,slow:0,fall:0,it:-1,n:0,rol:0,tips:0,fin:0,hop:0,vx:o.x,vz:o.z,vyy:o.y,vh:o.h,rx:0,trick:0,lane:(i*1.7%3-1.5)*1.9,ai:Math.random()*9,sk:.9+((i*37)%10)*.011,use:0,near:0,cp:0}}
const mine_=k=>k.id===ME.id&&!TV||k.bot&&isHost();
const prog=k=>k.fin?1e7-k.fin:k.lap*TK.N+k.s;
function startRace(){raceK=S.k;OBJ={};boxOut={};tipOut={};waves=[];inkT=0;msgs=[];lastRT=-99;goT=0;if(!TK||TK.i!==S.trk){dropWorld();TK=mkTrack(S.trk);WD=buildWorld(TK)}for(const id in KV)dropKV(id);KS={};S.grid.forEach((id,slot)=>{const i=S.players.findIndex(p=>p.id===id);if(i>=0)KS[id]=mkK(S.players[i],i,slot)});
 for(const q of TK.boxes)q.m=null;mkPick()}
function dropWorld(){if(!WD)return;WD.sc.traverse(o=>{if(o.geometry&&!Object.values(G_).includes(o.geometry))o.geometry.dispose();if(o.material){const m=o.material;m.map?.dispose?.();m.dispose?.()}});WD=null}

/* ---------- driving ---------- */
const DT=1/60,LV_=[.85,1.9,3.1],BOO=[.75,1.25,2];
const IN={st:0,brake:0,drift:0,use:0,gas:1};let driftAt=-9,goT=0;
function hit(k,kind,by,o){if(k.star>0||k.inv>0||k.fall>0||k.fin)return false;if(k.lei>0){k.lei=0;k.inv=1;ev({k:'pop',who:k.id});return true}k.spin=kind==='wave'?1.5:1.15;k.inv=k.spin+1.6;k.v*=kind==='wave'?.1:.3;k.bo=0;k.dr=0;k.dc=0;const l=Math.min(3,k.tips);k.tips-=l;ev({k:'hit',who:k.id,by,w:kind});return true}
function step(k,I){const t=TK,q=stat(k),go=RT>=0;k.inv=Math.max(0,k.inv-DT);k.star=Math.max(0,k.star-DT);k.lei=Math.max(0,k.lei-DT);k.bo=Math.max(0,k.bo-DT);k.slow=Math.max(0,k.slow-DT);
 if(k.fall>0){k.fall-=DT;if(k.fall>1.3){k.vy-=30*DT;k.y+=k.vy*DT;k.x+=Math.sin(k.m)*k.v*DT*.5;k.z+=Math.cos(k.m)*k.v*DT*.5}else{if(!k.back){k.back=1;const o=pos3(t,k.safe??k.s,0);Object.assign(k,{x:o.x,z:o.z,h:o.h,m:o.h,v:0,vy:0,d:0,s:k.safe??k.s,dr:0,spin:0,bo:0})}k.y=pos3(t,k.s,0).y+Math.max(0,k.fall)*5;if(k.fall<=0){k.fall=0;k.back=0;k.inv=2}}return}
 if(k.rol>0){k.rol-=DT;if(k.rol<=0){k.rol=0;giveItem(k)}}
 if(k.spin>0){k.spin-=DT;k.v*=.985;I={st:0,brake:0,drift:0,gas:0}}
 const sf=t.sf[Math.floor(k.s)%t.N],off=Math.abs(k.d)>t.W+.3&&!SURF[sf].open,base=CCV[S.cc]*(k.bot&&!k.fin?k.sk*k.rub:1)*q.sp*(1+k.tips*.006)*(k.fin?.72:1);
 let top=base;if(off&&!k.bo&&!k.star)top*=.5;if(sf==='s'&&!off)top*=.97;if(k.star>0)top*=1.24;if(k.bo>0)top*=1.36;if(k.slow>0)top*=.7;if(k.dr)top*=.97;
 if(!go){k.v=0;top=0}
 if(I.brake){k.v=k.v>0?Math.max(0,k.v-46*DT):Math.max(-9,k.v-14*DT)}else if(I.gas&&k.spin<=0){const g=k.bo>0?5:k.v<top?1.25*q.ac:1.9;k.v+=(top-k.v)*Math.min(1,g*DT*(k.v<top&&k.v<base*.5?1.7:1));if(k.v<top&&go)k.v=Math.min(top,k.v+3*DT)}else k.v*=1-DT*.8;
 k.st+=(clamp(I.st,-1,1)-k.st)*Math.min(1,DT*11);
 /* drifting: hold while turning, let go for a boost */
 if(I.drift&&!k.pd){if(k.air>0&&!k.trick&&k.y-groundY(t,k.s,k.d)>.25){k.trick=1;k.sp=.5;if(k.id===ME.id)beep(700,.1)}else if(!k.air){k.hop=.26}}
 if(I.drift&&!k.dr&&!k.air&&k.v>11&&Math.abs(k.st)>.22&&!off){k.dr=k.st>0?1:-1;k.dc=0}
 if(k.dr){if(!I.drift||k.v<8||k.spin>0){const l=k.dc>LV_[2]?3:k.dc>LV_[1]?2:k.dc>LV_[0]?1:0;if(l&&k.spin<=0&&!I.brake){k.bo=Math.max(k.bo,BOO[l-1]);if(k.id===ME.id)whoosh(l)}k.dr=0;k.dc=0}else if(!k.air)k.dc+=DT*(.72+.6*Math.max(0,k.st*k.dr))}
 k.pd=I.drift;k.hop=Math.max(0,k.hop-DT);
 const f=clamp(k.v/9,-.6,1)*(1-clamp((k.v-22)/90,0,.25)),rt=k.dr?k.dr*(1.1+k.dr*k.st*.92)*q.hn:k.st*1.84*q.hn;k.h-=rt*f*DT*(k.air?.5:1);
 let a=k.h-k.m;a=Math.atan2(Math.sin(a),Math.cos(a));k.m+=a*Math.min(1,DT*(k.dr?5.5:sf==='s'?8:13));
 k.x+=Math.sin(k.m)*k.v*DT;k.z+=Math.cos(k.m)*k.v*DT;
 const o=locate(t,k.x,k.z,k.s),ds=((o.s-k.s+t.N*1.5)%t.N)-t.N/2,os=k.s;k.s=o.s;k.d=o.d;if(ds>0&&os>t.N-60&&k.s<60)k.lap++,k.lapd=1;else if(ds<0&&os<60&&k.s>t.N-60)k.lap--;
 /* walls and open edges */
 const sh=SURF[sf].sh,lim=t.W+sh,i=o.i;if(SURF[sf].open){if(Math.abs(k.d)>t.W+.55&&k.y<t.Y[i]+1.6){if(k.help&&k.spin<=0){const w=k.d>0?-1:1,dd=Math.abs(k.d)-t.W-.5;k.x+=-t.TZ[i]*w*dd;k.z+=t.TX[i]*w*dd;k.v*=.985;bend(k,i,w,.12)}else{k.fall=2.5;k.vy=2;ev({k:'splash',who:k.id});return}}}
 else if(Math.abs(k.d)>lim){const w=k.d>0?-1:1,dd=Math.abs(k.d)-lim;k.x+=-t.TZ[i]*w*dd;k.z+=t.TX[i]*w*dd;k.d=-w*lim;k.v*=.975;bend(k,i,w,.1)}
 if(!SURF[sf].open||Math.abs(k.d)<t.W-1)if(!k.air&&!SURF[sf].open)k.safe=k.s;else if(!k.air)k.safe=k.s;
 if(k.help&&!k.dr&&Math.abs(k.d)>t.W-1.8){const w=k.d>0?-1:1;let e=Math.atan2(t.TX[i],t.TZ[i])-k.h;e=Math.atan2(Math.sin(e),Math.cos(e));if(e*w>-.05||1)k.h+=clamp(e-w*.16,-.5,.5)*DT*3.2}
 /* height, ramps and jumps */
 const gy=groundY(t,k.s,k.d);if(k.air){k.air+=DT;k.vy-=27*DT;k.y+=k.vy*DT;if(k.y<=gy){k.y=gy;if(k.air>.25&&k.id===ME.id)beep(120,.1,'sine',.25);if(k.trick){k.bo=Math.max(k.bo,.9);if(k.id===ME.id)whoosh(1)}k.air=0;k.trick=0;k.vy=0}}
 else{const py=k.y+k.vy*DT-27*DT*DT;if(py>gy+.045&&k.v>10){k.air=DT;k.y=py;k.vy=Math.min(k.vy,10)}else{k.vy=(gy-k.y)/DT;k.vy=clamp(k.vy,-16,11);k.y=gy}}
 if(!k.air&&go)for(const p of t.pads){const c=Math.abs(((k.s-p.s+t.N*1.5)%t.N)-t.N/2);if(c<2.9&&Math.abs(k.d-p.d)<2.3){if(k.bo<.8&&k.id===ME.id)whoosh(2);k.bo=Math.max(k.bo,1.15)}}}
function bend(k,i,w,r){const t=TK,th=Math.atan2(t.TX[i],t.TZ[i]);let e=th-k.h;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)<1.6){k.h+=(e-w*.06)*r;k.m+=(e-w*.06)*r}}

/* ---------- items ---------- */
const ITEM=[{n:'Mai Tai'},{n:'Three Mai Tais',q:3},{n:'Hula Pie'},{n:'Coconut'},{n:'Three Coconuts',q:3},{n:'Franklin'},{n:'Lei Shield'},{n:'Rogue Wave'},{n:'Aloha Friday'},{n:'Krakatini Ink'}];
const ODDS=[[1,0,7,4,0,0,5,0,0,0],[3,0,5,5,1,1,3,0,0,1],[4,2,2,4,3,3,1,0,1,2],[3,5,0,1,3,3,0,2,4,2]];
function giveItem(k){const n=Object.keys(KS).length,r=rank_.indexOf(k.id),q=n<2?1:r/(n-1),o=ODDS[q<.08?0:q<.45?1:q<.8?2:3].slice();if(n>2&&r<n-2)o[7]=0;if(Object.values(OBJ).some(x=>x.k==='gull'))o[5]=0;let w=Math.random()*o.reduce((a,b)=>a+b,0),i=0;while((w-=o[i])>0)i++;k.it=i;k.n=ITEM[i].q||1;k.use=RT+1.5+Math.random()*5;if(k.id===ME.id)good()}
const uid=()=>Math.random().toString(36).slice(2,9);
function useItem(k){if(k.it<0||k.fall>0||k.spin>0||RT<0||k.fin)return;const i=k.it;if(--k.n<=0)k.it=-1;const t=TK;
 if(i<2){k.bo=Math.max(k.bo,1.7);if(k.id===ME.id)whoosh(3)}
 if(i===2){ev({k:'pie',i:uid(),s:k.s-3.2,d:k.d,at:RT,by:k.id})}
 if(i===3||i===4){let a=k.h-Math.atan2(t.TX[Math.floor(k.s)],t.TZ[Math.floor(k.s)]);a=Math.atan2(Math.sin(a),Math.cos(a));ev({k:'coco',i:uid(),s:k.s+3,d:k.d,a:clamp(-a,-.5,.5),at:RT,v:CCV[S.cc]*1.75,by:k.id})}
 if(i===5){const r=rank_.indexOf(k.id),o=r>0?rank_[r-1]:null;if(!o){k.it=5;k.n=1;if(k.id===ME.id)toast('Franklin only chases people ahead of you');return}ev({k:'gull',i:uid(),s:k.s+2,d:k.d,at:RT,to:o,by:k.id})}
 if(i===6)k.lei=12;
 if(i===7)ev({k:'wave',i:uid(),s:k.s,lap:k.lap,at:RT,by:k.id});
 if(i===8)k.star=7;
 if(i===9)ev({k:'ink',by:k.id,who:rank_.slice(0,Math.max(0,rank_.indexOf(k.id)))})}
/* tell everyone, and do it here too */
function ev(e){e.t='ev';e.id=ME.id;e.rk=S.k;bus(e);onEv(e)}
const nm=id=>id===ME.id?'You':S.players.find(p=>p.id===id)?.name||'Someone';
function say(t,c){msgs.push({t,c,at:performance.now()});if(msgs.length>3)msgs.shift();drawMsgs()}
function onEv(e){if(!TK||e.rk!==S.k)return;const k=e.k,me=e.who===ME.id&&!TV;
 if(k==='pie'||k==='coco'||k==='gull')OBJ[e.i]={...e,s0:e.s,d0:e.d,rt:0};
 if(k==='gone'){const o=OBJ[e.i];if(o){if(o.m)SCx(o.m);delete OBJ[e.i]}}
 if(k==='box'){boxOut[e.n]=RT+4;const q=TK.boxes[e.n];if(q)spark(q.x,q.y+1,q.z,'#ffe98a',8)}
 if(k==='hit'){const K=KS[e.who],w={pie:'a Hula Pie',coco:'a coconut',gull:'Franklin',wave:'a rogue wave',star:'Aloha Friday',haz:''}[e.w];if(K){spark(K.vx,K.vyy+1,K.vz,'#fff',14);if(e.w==='pie')spark(K.vx,K.vyy+1,K.vz,'#5c2f18',10);if(!mine_(K)){K.spin=1.15}}if(me){bad();navigator.vibrate?.(160)}if(w&&e.by!==e.who){if(e.by===ME.id&&!TV)say(`You got ${nm(e.who)} with ${w}`,'#9df08a');else if(me)say(`${nm(e.by)} got you with ${w}`,'#ff9a86')}else if(me&&w)say(`That was your own ${w.replace(/^an? /,'')}`,'#ffcf4a');
  const B=KS[e.by];if(B&&mine_(B)&&e.w==='gull'&&B!==K){B.tips=Math.min(10,B.tips+3)}}
 if(k==='pop'){const K=KS[e.who];if(K){spark(K.vx,K.vyy+1,K.vz,'#ff5d8f',16);K.lei=0}if(me)say('Your lei took the hit','#ffb0d0')}
 if(k==='splash'){const K=KS[e.who];if(K)K.fall=2.5;if(me)beep(200,.5,'sine',.2)}
 if(k==='wave'){waves.push({...e,rt:0});if(!TV)say(e.by===ME.id?'Rogue wave is out!':`${nm(e.by)} called a rogue wave!`,'#8fe8ff');rumble()}
 if(k==='ink'){if(e.who.includes(ME.id)&&!TV&&!(KS[ME.id]?.star>0)){inkT=6;drawInk();say(`${nm(e.by)} inked you`,'#d9a8ff')}if(isHost())for(const id of e.who){const K=KS[id];if(K?.bot)K.slow=3}}
 if(k==='fin'){if(isHost())finish(e.who,e.time);if(KS[e.who]&&!KS[e.who].fin)KS[e.who].fin=e.time}}
const SCx=m=>{m.parent?.remove(m);free(m)};
function objPos(o){const t=TK,a=RT-o.at;if(o.k==='pie')return{s:o.s,d:o.d};if(o.k==='coco'){const W=t.W-.5;let d=o.d0+o.v*Math.sin(o.a)*a,c=4*W;d=((d+W)%c+c)%c;d=d<2*W?d-W:3*W-d;return{s:o.s0+o.v*Math.cos(o.a)*a,d}}}
function hazPos(h){const a=Math.max(0,RT),t=TK;if(h.v)return{s:(h.s0+h.v*a)%t.N,d:h.d};const w=a*h.w+h.s0;return{s:h.s0,d:Math.sin(w)*h.a,dir:Math.cos(w)}}
const HR={car:1.9,gull:1,lion:1.5,turtle:1.4,rock:1.7,glass:1.7,lime:1.6};
const gap=(a,b)=>((a-b+TK.N*1.5)%TK.N)-TK.N/2;
function collide(k){const t=TK,low=k.y-groundY(t,k.s,k.d)<1.4;
 if(k.it<0&&!k.rol||k.it<0)for(let i=0;i<t.boxes.length;i++){const b=t.boxes[i];if((boxOut[i]||0)>RT)continue;if(Math.abs(gap(k.s,b.s))<1.5&&Math.abs(k.d-b.d)<1.5&&low){ev({k:'box',n:i});if(k.it<0&&!k.rol){k.rol=1.15;if(k.id===ME.id)beep(620,.1)}}}
 for(let i=0;i<t.tips.length;i++){const b=t.tips[i];if((tipOut[i]||0)>RT)continue;if(Math.abs(gap(k.s,b.s))<1.3&&Math.abs(k.d-b.d)<1.3&&low){tipOut[i]=RT+7;if(k.tips<10)k.tips++;if(k.id===ME.id){beep(1180,.07,'triangle',.12);beep(1560,.1,'triangle',.12,.06)}}}
 for(const i in OBJ){const o=OBJ[i];if(o.k==='gull')continue;const p=objPos(o);if(o.by===k.id&&RT-o.at<.6)continue;if(Math.abs(gap(k.s,p.s))<1.7&&Math.abs(k.d-p.d)<1.5&&low&&k.fall<=0){ev({k:'gone',i});hit(k,o.k,o.by)}}
 for(const h of t.haz){const p=hazPos(h);if(low&&Math.abs(gap(k.s,p.s))<(h.k==='car'?2.6:1.5)&&Math.abs(k.d-p.d)<HR[h.k])hit(k,'haz',k.id)}
 for(const id in KS){const o=KS[id];if(o===k||o.fall>0)continue;const dx=k.x-o.x,dz=k.z-o.z,q=Math.hypot(dx,dz);if(q<1.75&&Math.abs(k.y-o.y)<1.6){if(o.star>0&&!(k.star>0)){hit(k,'star',o.id);continue}const w=stat(o).wt/(stat(k).wt+stat(o).wt),n=(1.75-q)*(k.star>0?.1:w*1.1);k.x+=(dx/(q||1))*n;k.z+=(dz/(q||1))*n;if(k.id===ME.id&&RT-(k.bt||0)>.4){k.bt=RT;beep(160,.07,'square',.08)}}}
 for(const w of waves){if(w.by===k.id||w[k.id])continue;const f=w.lap*t.N+w.s+(RT-w.at)*CCV[S.cc]*2.6,pg=k.lap*t.N+k.s;if(pg>w.lap*t.N+w.s&&f>pg){w[k.id]=1;if(low||k.air<.5)hit(k,'wave',w.by)}}}
/* Franklin flies up the track to whoever he was sent after; that kart's own driver decides when he lands */
function gullTick(o,dt){const to=KS[o.to];if(!to){delete OBJ[o.i];return}o.s=(o.s+dt*CCV[S.cc]*(Math.abs(gap(to.s,o.s))>40?2.3:1.75))%TK.N;o.d+=(to.d-o.d)*Math.min(1,dt*3);const g=gap(to.s,o.s);if(g<1.5&&g>-25||RT-o.at>14){if(mine_(to)){const a=to.it,n=to.n;if(RT-o.at<14&&hit(to,'gull',o.by)&&a>=0&&!to.lei){to.it=-1}ev({k:'gone',i:o.i})}else if(RT-o.at>15)ev({k:'gone',i:o.i})}}

/* ---------- bots ---------- */
function brain(k){const t=TK,I={st:0,brake:0,drift:0,gas:1};if(k.fin){k.lane=0}
 const la=7+k.v*.42,a=pos3(t,k.s+la,0),n=Math.floor(k.s+la)%t.N;k.ai-=DT;if(k.ai<0){k.ai=1.5+Math.random()*3;k.lane=(Math.random()*2-1)*(t.W-2.2);if(k.it<0)for(const b of t.boxes){const g=gap(b.s,k.s);if(g>8&&g<50&&(boxOut[t.boxes.indexOf(b)]||0)<RT&&Math.abs(b.d-k.d)<3.5)k.lane=b.d}}
 let L=k.lane;for(const r of t.ramps){const g=gap(r.s,k.s);if(g>-4&&g<36)L=clamp(L,-2,2)}
 const see=(s,d,w)=>{const g=gap(s,k.s);if(g>0&&g<17&&Math.abs(d-L)<w)L=d>0?d-w-.6:d+w+.6};for(const i in OBJ)if(OBJ[i].k==='pie'&&k.i%3)see(OBJ[i].s,OBJ[i].d,2);for(const h of t.haz){const p=hazPos(h);see(p.s,p.d,2.6)}
 L=clamp(L,1.4-t.W,t.W-1.4);const x=a.x-t.TZ[n]*L,z=a.z+t.TX[n]*L;let e=Math.atan2(x-k.x,z-k.z)-k.h;e=Math.atan2(Math.sin(e),Math.cos(e));I.st=clamp(-e*3.4,-1,1);if(Math.abs(e)>.9&&k.v>17)I.brake=1;
 if(k.air>.05&&k.i%2&&!k.trick&&k.y-groundY(t,k.s,k.d)>.4)I.drift=1;
 /* keep the pack together */
 let h=0,c=0;for(const id in KS)if(!KS[id].bot){h+=prog(KS[id]);c++}const g=c&&!k.fin?clamp((h/c-k.lap*t.N-k.s)/t.N,-1,1):0;k.rub=1+clamp(g*.55,-.13,.16);
 if(k.it>=0&&RT>k.use){const r=rank_.indexOf(k.id);if([3,4].includes(k.it)){let ok=0;for(const id in KS){const o=KS[id],q=gap(o.s,k.s);if(o!==k&&q>5&&q<32&&Math.abs(o.d-k.d)<2.5)ok=1}if(ok||RT>k.use+9)useItem(k),k.use=RT+1.5}else if(k.it===5&&!r)k.use=RT+4;else{useItem(k);k.use=RT+2}}
 return I}

/* ---------- each tick ---------- */
function simulate(dt){for(const q of S.players)if(KS[q.id])KS[q.id].p=q;rank_=Object.values(KS).sort((a,b)=>prog(b)-prog(a)||a.i-b.i).map(k=>k.id);
 acc=Math.min(acc+dt,.12);const t0=RT;while(acc>=DT){acc-=DT;for(const id in KS){const k=KS[id];if(!mine_(k))continue;k.rub??=1;const auto_=k.bot||k.fin;let I=auto_?brain(k):{...IN};k.help=k.bot||k.fin||help;if(!auto_&&RT<0){if(IN.drift&&!k.pd)driftAt=RT;k.pd=IN.drift}step(k,I);if(!auto_&&IN.use){IN.use=0;useItem(k)}if(RT>0){if(!k.fin)collide(k);if(k.lapd){k.lapd=0;if(k.lap>LAPS()&&!k.fin){k.fin=Math.round(RT*1000);ev({k:'fin',who:k.id,time:k.fin});if(k.id===ME.id)onFinish(k)}else if(k.lap>1&&k.lap>k.cp){if(k.id===ME.id){say(k.lap===LAPS()?'Last lap!':'Lap '+k.lap,'#ffcf4a');k.lap===LAPS()?fan():good()}}k.cp=Math.max(k.cp,k.lap)}}}}
 /* a rocket start if Drift was pressed just before go */
 if(lastRT<0&&RT>=0){for(const id in KS){const k=KS[id];if(mine_(k)){if(k.bot?Math.random()<.3:driftAt>-.75)k.bo=1.3,k.v=9}}driftAt=-9}
 lastRT=RT;for(const i in OBJ){const o=OBJ[i];if(o.k==='gull')gullTick(o,dt);if(o.k==='coco'&&RT-o.at>5)ev2gone(i);}
 waves=waves.filter(w=>RT-w.at<9);
 for(const id in KS){const k=KS[id];if(mine_(k)){k.vx=k.x;k.vz=k.z;k.vyy=k.y;k.vh=k.h}else ghost(k,dt)}}
function ev2gone(i){const o=OBJ[i];if(o?.m)SCx(o.m);delete OBJ[i]}
/* other people's karts: carry on from the last news we had */
function ghost(k,dt){k.spin=Math.max(0,k.spin-dt);k.fall=Math.max(0,k.fall-dt);if(!k.rx)return;const a=Math.min(.5,(performance.now()-k.rx)/1000);k.h-=k.tr*dt*(a<.3?1:0);const x=k.nx+Math.sin(k.nm)*k.v*a,z=k.nz+Math.cos(k.nm)*k.v*a,far=Math.hypot(x-k.vx,z-k.vz)>14,q=far?1:Math.min(1,dt*11);k.vx+=(x-k.vx)*q+Math.sin(k.nm)*k.v*dt*(far?0:1)*.55;k.vz+=(z-k.vz)*q+Math.cos(k.nm)*k.v*dt*(far?0:1)*.55;const o=locate(TK,k.vx,k.vz,k.s,30);k.s=o.s;k.d=o.d;const gy=groundY(TK,k.s,k.d);k.vyy+=((k.airN||k.fall?k.ny:gy)-k.vyy)*Math.min(1,dt*16);let e=k.h-k.vh;e=Math.atan2(Math.sin(e),Math.cos(e));k.vh+=e*Math.min(1,dt*12);k.x=k.vx;k.z=k.vz;k.y=k.vyy}
const r2=v=>Math.round(v*100)/100;
const pack=k=>[k.id,r2(k.x),r2(k.y),r2(k.z),r2(k.h),r2(k.v),r2(k.s),k.lap,r2(k.m),(k.air?1:0)|(k.star>0?2:0)|(k.lei>0?4:0)|(k.bo>0?8:0)|(k.dc>LV_[2]?48:k.dc>LV_[1]?32:k.dc>LV_[0]?16:0)|(k.trick?64:0),k.dr,r2(k.st),k.it,k.tips,k.fin||0,r2(k.spin),r2(k.fall)];
function unpack(a){const k=KS[a[0]];if(!k||mine_(k))return;[,k.nx,k.ny,k.nz,k.h,k.v,,k.lap,k.nm]=a;const f=a[9];if(!k.rx){k.vx=k.nx;k.vz=k.nz;k.vyy=k.ny;k.vh=k.h;k.x=k.nx;k.z=k.nz;k.y=k.ny}if(Math.abs(gap(a[6],k.s))>10)k.s=a[6];k.airN=f&1;k.star=f&2?.5:0;k.lei=f&4?1:0;k.bo=f&8?.4:0;k.dc=[0,1,2,4][f>>4&3];k.trick=f>>6&1;k.dr=a[10];k.st=a[11];k.it=a[12];k.tips=a[13];if(a[14])k.fin=a[14];k.spin=a[15];k.fall=a[16];k.tr=k.dr?k.dr*(1.1+k.dr*k.st*.9):k.st*1.7;k.rx=performance.now();k.safe=k.s;k.m=k.nm}

/* ---------- drawing ---------- */
const KV={};let pickM,tipM,sparkM,sparks=[],waveM=[],hazM=[],skid,bubM,chev;const o3=new T.Object3D,c3=new T.Color;
function dropKV(id){const v=KV[id];if(!v)return;v.g.parent?.remove(v.g);free(v.g);delete KV[id]}
const blobT=()=>G_.blobT??=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canv(64,64,x=>{const g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#0009');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64)})});
function mkKV(k){const p=k.p,u=mkChar(p.c,p.o,p),g=new T.Group,bd=new T.Group,kt=mkKart(p.r,PC[k.i%8]);pose(u,0,'ride');u.g.position.set(0,.16,-.12);u.g.scale.setScalar(.98);bd.add(kt,u.g);const pet=mkPet(p.m);if(pet){pet.scale.setScalar(.72);pet.position.set(.02,pet.fly?1.7:.86,-.98);bd.add(pet)}g.add(bd);const bl=new T.Mesh(gm('blob',()=>new T.PlaneGeometry(2.5,3.3)),blobT());bl.rotation.x=-HPI;const bg=new T.Group;bg.add(bl);
 const fl=[-1,1].map(s=>{const m=new T.Mesh(gm('kfl',()=>new T.ConeGeometry(.17,.9,8)),new T.MeshBasicMaterial({color:'#ffb13a',transparent:true,opacity:.9}));m.rotation.x=-HPI;m.position.set(s*.26,.5,-1.6);bd.add(m);return m}),
 lei=new T.Mesh(gm('kle',()=>new T.TorusGeometry(1.5,.16,8,26)),new T.MeshBasicMaterial({color:'#ff7ab0',transparent:true,opacity:.85}));lei.rotation.x=HPI;lei.position.y=.9;bd.add(lei);const tg=tag(p.name,PC[k.i%8]);tg.position.y=2.75;tg.scale.multiplyScalar(1.25);g.add(tg);g.scale.setScalar(1.12);return KV[k.id]={g,bd,u,kt,pet,bl:bg,fl,lei,tg,ya:0,pit:0,lk:lk(p)}}
function mkPick(){const sc=WD.sc;const sh=Bin().add(cyl(.34,.26,.62,14),'#e9eef0',0,-.14,0).add(cyl(.2,.34,.24,14),'#cfd8dc',0,.29,0).add(cyl(.13,.17,.18,12),'#e9eef0',0,.5,0).add(tor(.33,.05),'#dc4a30',0,0,0,{rx:HPI}).mesh({roughness:.2,metalness:.35});sh.castShadow=false;pickM=new T.InstancedMesh(sh.geometry,sh.material,TK.boxes.length);bubM=new T.InstancedMesh(new T.SphereGeometry(1.02,18,12),new T.MeshStandardMaterial({color:'#9fe8ff',transparent:true,opacity:.38,roughness:.05,emissive:'#3ac0ff',emissiveIntensity:.35,depthWrite:false}),TK.boxes.length);
 tipM=new T.InstancedMesh(new T.CylinderGeometry(.5,.5,.12,16).rotateX(HPI),new T.MeshStandardMaterial({color:'#ffc21f',roughness:.25,metalness:.3,emissive:'#ff9a00',emissiveIntensity:.5}),TK.tips.length);sparkM=new T.InstancedMesh(new T.IcosahedronGeometry(.16,0),new T.MeshBasicMaterial({color:'#fff'}),160);for(let i=0;i<160;i++)sparkM.setColorAt(i,c3.set('#fff'));for(const m of[pickM,bubM,tipM,sparkM]){m.frustumCulled=false;sc.add(m)}sparks=[];
 hazM=TK.haz.map(h=>{const b=Bin();let m;if(h.k==='car')m=carB(b,CARC[h.c]).mesh({roughness:.35});else if(h.k==='gull'){m=mkGull();m.scale.setScalar(2.2)}else if(h.k==='turtle'){b.add(part(1.2,0,HPI),'#2f8a55',0,.4,0,{sy:.8}).add(cyl(1.25,1.15,.3,16),'#d9c98a',0,.4,0).add(sph(.5),'#8fd08a',0,.75,1.45);for(const[x,z]of[[-.9,.8],[.9,.8],[-.9,-.8],[.9,-.8]])b.add(sph(.4),'#8fd08a',x,.25,z,{sy:.5});for(const s of[-1,1])b.add(sph(.1),'#14100d',s*.22,.95,1.85);m=b.mesh()}else if(h.k==='lion'){b.add(sph(.9),'#5a4636',0,.7,-.2,{sz:1.9,sy:.85}).add(sph(.55),'#6b5442',0,1.5,1).add(sph(.24),'#8a6f58',0,1.4,1.5).add(sph(.1),'#14100d',0,1.5,1.72);for(const s of[-1,1])b.add(sph(.09),'#14100d',s*.25,1.66,1.43).add(box(.9,.12,.5),'#4a392c',s*1,.25,.5,{rz:-s*.3,ry:s*.5}).add(box(.5,.1,.7),'#4a392c',s*.3,.3,-1.9,{ry:s*.4});m=b.mesh()}else if(h.k==='rock'){b.add(gm('ico',()=>new T.IcosahedronGeometry(1.5,0)),'#4a3a44').add(gm('ico2',()=>new T.IcosahedronGeometry(1.42,0)),'#ff6a1a',.1,.1,.1,{ry:.7});m=b.mesh({emissive:'#a02a00',emissiveIntensity:.35})}else if(h.k==='lime'){b.add(cyl(1.6,1.6,.7,24),'#4aa83a',0,0,0,{rz:HPI}).add(cyl(1.35,1.35,.74,24),'#c8f07a',0,0,0,{rz:HPI});for(let k=0;k<4;k++)b.add(box(.78,2.6,.1),'#f4ffe0',0,0,0,{rx:k*PI/4});m=b.mesh()}else{b.add(cyl(1.35,1,2.3,16),'#ff8a2a',0,1.3,0).add(cyl(1.45,1.45,.2,16),'#dff6ff',0,2.5,0).add(cyl(.09,.09,2.6,6),'#dc4a30',.5,2.9,0,{rz:-.3}).add(cyl(.7,.7,.14,16),'#7fe08a',-1.1,2.7,0,{rz:HPI});m=b.mesh({roughness:.15})}sc.add(m);return m});
 waveM=[0,1].map(()=>{const g=new T.Group,b=Bin();for(let k=0;k<14;k++){const x=-9.5+k*1.46;b.add(sph(1.5,10),k%2?'#19a3b5':'#1fb5c4',x,1.2,0,{sy:2.1,sz:1.2}).add(sph(.95,8),'#f4fdff',x+.3,4,1.1,{sy:.8}).add(sph(.6,7),'#fff',x,.5,2)}g.add(b.mesh({roughness:.2,transparent:true,opacity:.93}));g.visible=false;sc.add(g);return g})}
function spark(x,y,z,c,n,v=5){if(!sparkM)return;for(let i=0;i<n;i++){if(sparks.length>=160)sparks.shift();const a=Math.random()*6.3,q=Math.random();sparks.push({x,y,z,vx:Math.cos(a)*v*q,vy:2+Math.random()*v,vz:Math.sin(a)*v*q,t:.35+Math.random()*.35,c})}}
const DC=['','#b6f05a','#ff9a2a','#ff5db0'];
function mkObj(o){const b=Bin();let m;if(o.k==='gull'){m=mkGull();m.scale.setScalar(2)}else if(o.k==='coco'){b.add(sph(.62,14),'#7d4e30').add(part(.64,0,.9),'#fffaf0');for(const a of[-.2,.2])b.add(sph(.1),'#26130a',a,.2,.56);m=b.mesh()}else{b.add(cyl(.95,.85,.24,3),'#3a1f14',0,.16,0).add(cyl(.9,.92,.42,3),'#f5e3bd',0,.44,0).add(cyl(.95,.95,.1,3),'#4a2413',0,.7,0).add(sph(.42),'#fff',0,.86,0,{sy:.7}).add(sph(.24),'#fff',0,1.12,0).add(sph(.12),'#dc2f2a',0,1.34,0);m=b.mesh()}WD.sc.add(m);return m}
function drawWorld(dt){const t=TK,now=performance.now()/1000,sc=WD.sc;for(const f of WD.anim)f(now);
 for(const id in KS){const k=KS[id];let v=KV[id];if(v&&v.lk!==lk(k.p)){dropKV(id);v=null}if(!v){v=mkKV(k);sc.add(v.g,v.bl)}const g=v.g,gy=groundY(t,k.s,k.d),a=pos3(t,k.s+1.2,k.d).y,b=pos3(t,k.s-1.2,k.d).y,air=k.air>0||k.airN;
  g.position.set(k.vx,k.vyy+(k.hop>0?Math.sin(k.hop/.26*PI)*.45:0),k.vz);g.rotation.y=k.vh;v.ya+=((k.dr?-k.dr*(.36+.1*k.dr*k.st):-k.st*.1)-v.ya)*Math.min(1,dt*9);v.pit+=((air?-.12:-Math.atan2(a-b,2.4))-v.pit)*Math.min(1,dt*9);v.bd.rotation.set(v.pit+(k.trick?-PI*2*clamp((k.tk=(k.tk||0)+dt)*1.9,0,1):(k.tk=0)),v.ya+(k.spin>0?k.spin*11:0),k.st*.05+(k.dr?k.dr*.07:0));v.bd.position.y=k.bo>0?Math.sin(now*50)*.02:0;
  v.kt.w.forEach((w,i)=>{w.m.rotation.x+=k.v*dt*2.6;if(i<2)w.rotation.y=-k.st*.45});v.fl.forEach(f=>{f.visible=k.bo>0||k.star>0;f.scale.setScalar(.8+Math.random()*.7)});v.lei.visible=k.lei>0;v.lei.rotation.z=now*2;v.bl.visible=k.fall<=0;v.bl.position.set(k.vx,gy+.06,k.vz);v.bl.rotation.y=k.vh;g.visible=!(k.inv>0&&k.spin<=0&&k.fall<=0&&Math.floor(now*14)%2&&mine_(k));
  v.u.head.rotation.y=-k.st*.5;v.u.body.rotation.z=k.st*.12;v.u.arms[1].rotation.x=v.u.arms[0].rotation.x=-1.25;if(k.fin){const q=Math.sin(now*9)*.3;v.u.arms[0].rotation.set(0,0,-2.6-q);v.u.arms[1].rotation.set(0,0,2.6+q)}if(k.star>0){if(Math.random()<dt*40)spark(k.vx,k.vyy+.6,k.vz,pick(['#ff5d8f','#ffd75e','#7fe08a','#4fd0ee']),1,3)}
  const l=k.dc>LV_[2]?3:k.dc>LV_[1]?2:k.dc>LV_[0]?1:0;if(k.dr&&!air&&Math.random()<dt*50){const s=pick([-1,1]),c=Math.cos(k.vh+v.ya),q=Math.sin(k.vh+v.ya);spark(k.vx+c*.8*s-q*.9,k.vyy+.2,k.vz-q*.8*s-c*.9,l?DC[l]:'#fff3da',1,l?4:1.6)}
  if(Math.abs(k.d)>t.W+.3&&k.v>9&&!air&&Math.random()<dt*22)spark(k.vx,k.vyy+.2,k.vz,'#e0c48a',1,2.5);
  if(k.fall>0&&k.fall<1.3){v.gl??=(()=>{const m=mkGull();m.scale.setScalar(2);m.position.y=3.3;g.add(m);return m})();v.gl.visible=true;v.gl.w.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(now*18)*.6)}else if(v.gl)v.gl.visible=false}
 for(const id in KV)if(!KS[id])dropKV(id);
 t.boxes.forEach((b,i)=>{const on=(boxOut[i]||0)<RT,z=on?1:.001;o3.position.set(b.x,b.y+1.25+Math.sin(now*2.2+i)*.14,b.z);o3.rotation.set(.25,now*1.5+i,0);o3.scale.setScalar(z);o3.updateMatrix();pickM.setMatrixAt(i,o3.matrix);o3.scale.setScalar(z*(1+Math.sin(now*3+i)*.04));o3.updateMatrix();bubM.setMatrixAt(i,o3.matrix)});
 t.tips.forEach((b,i)=>{o3.position.set(b.x,b.y+.85,b.z);o3.rotation.set(0,now*3+i*.4,0);o3.scale.setScalar((tipOut[i]||0)<RT?1:.001);o3.updateMatrix();tipM.setMatrixAt(i,o3.matrix)});
 sparks=sparks.filter(p=>(p.t-=dt)>0);for(let i=0;i<160;i++){const p=sparks[i];if(p){p.vy-=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;o3.position.set(p.x,p.y,p.z);o3.scale.setScalar(p.t*2.6);sparkM.setColorAt(i,c3.set(p.c))}else o3.scale.setScalar(.0001);o3.rotation.set(i,i,0);o3.updateMatrix();sparkM.setMatrixAt(i,o3.matrix)}for(const m of[pickM,bubM,tipM,sparkM])m.instanceMatrix.needsUpdate=true;if(sparkM.instanceColor)sparkM.instanceColor.needsUpdate=true;
 for(const i in OBJ){const o=OBJ[i];o.m??=mkObj(o);const q=o.k==='gull'?o:objPos(o),p=pos3(t,q.s,q.d);if(o.k==='gull'){o.m.position.set(p.x,p.y+2.6+Math.sin(now*6)*.3,p.z);o.m.rotation.y=p.h;o.m.w.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(now*20)*.6)}else if(o.k==='coco'){o.m.position.set(p.x,p.y+.62,p.z);o.m.rotation.set(now*14,p.h,0,'YXZ')}else{o.m.position.set(p.x,p.y,p.z);o.m.rotation.y=now}}
 TK.haz.forEach((h,i)=>{const q=hazPos(h),p=pos3(t,q.s,q.d),m=hazM[i];m.position.set(p.x,p.y,p.z);if(h.k==='car')m.rotation.y=p.h;else if(h.k==='gull'){m.position.y+=1.1+Math.sin(now*3)*.3;m.rotation.y=p.h+(q.dir>0?-HPI:HPI);m.w.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(now*12)*.55)}else if(h.k==='rock'){m.position.y+=1.4;m.rotation.set(0,p.h,-q.d/1.45,'YXZ')}else if(h.k==='lime'){m.position.y+=1.6;m.rotation.set(0,p.h+HPI,0,'YXZ');m.children.length||m.rotateX(q.d/1.6)}else if(h.k==='glass')m.rotation.y=now*.8;else{m.rotation.y=p.h+(q.dir>0?-HPI:HPI);m.position.y+=Math.abs(Math.sin(now*5))*.12}});
 waveM.forEach((m,i)=>{const w=waves[i];m.visible=!!w;if(w){const f=w.s+(RT-w.at)*CCV[S.cc]*2.6,p=pos3(t,f,0);m.position.set(p.x,p.y-.4+Math.min(0,(RT-w.at-.5)*4)+Math.max(0,RT-w.at-8)*-6,p.z);m.rotation.y=p.h;if(Math.random()<.7)spark(p.x+rnd(10)-5,p.y+2,p.z+rnd(10)-5,'#e8fbff',2,6)}})}
/* chase camera */
function camFor(c,k,dt,asp){const now=performance.now()/1000;c.userData.o??={x:0,y:0,z:0,h:null,f:60};const o=c.userData.o,por=asp<.95;
 if(RT<-3.4){/* fly along the track before the lights */const u=clamp((RT+(S.intro||9))/((S.intro||9)-3.4),0,1),s=TK.N*(.1+.84*u),p=pos3(TK,s,8),q=pos3(TK,s+26,0);c.position.set(p.x,p.y+13-5*u,p.z);c.lookAt(q.x,q.y+1,q.z);c.fov=por?74:58;c.aspect=asp;c.near=.3;c.far=1400;c.updateProjectionMatrix();o.h=null;return}
 const back=(por?8:6.9)+(k.bo>0?.5:0),hi=por?4.5:3.5;let th=k.fin?k.vh+now*.5:k.fall>0?o.h??k.vh:k.vh;if(o.h===null){o.h=th;o.x=k.vx-Math.sin(th)*back;o.z=k.vz-Math.cos(th)*back;o.y=k.vyy+hi}
 let e=th-o.h;e=Math.atan2(Math.sin(e),Math.cos(e));o.h+=e*Math.min(1,dt*(k.fin?3:5.2));const x=k.vx-Math.sin(o.h)*back,z=k.vz-Math.cos(o.h)*back;o.x=x;o.z=z;const gl=locate(TK,x,z,k.s-back,20),gy=Math.abs(gl.d)<TK.W+7?groundY(TK,gl.s,0):-99;o.y+=(Math.max(k.vyy+hi,gy+1.8)-o.y)*Math.min(1,dt*9);
 const r=c.userData.sh=Math.max(0,(c.userData.sh||0)-dt);c.position.set(x+(r?Math.random()-.5:0)*r,o.y,z);const L=por?6.5:5;c.lookAt(k.vx+Math.sin(o.h)*L,k.vyy+(por?.6:1.25),k.vz+Math.cos(o.h)*L);o.f+=((por?80:62)+(k.bo>0?11:0)-o.f)*Math.min(1,dt*5);c.fov=o.f;c.aspect=asp;c.near=.3;c.far=1400;c.updateProjectionMatrix()}
function light(k){const sp=WD.sp;WD.sun.target.position.set(k.vx,k.vyy,k.vz);WD.sun.position.set(k.vx+sp[0],k.vyy+sp[1],k.vz+sp[2])}
/* minimap */
function mapPath(t){const[a,b,c,d]=t.bx,w=Math.max(b-a,d-c),ox=(a+b)/2,oz=(c+d)/2;return[(x)=>50+(x-ox)/w*88,(z)=>50+(z-oz)/w*88]}
function drawMap(cv,t,ks){const s=cv.width/100,x=cv.getContext('2d'),[fx,fz]=mapPath(t);x.setTransform(s,0,0,s,0,0);x.clearRect(0,0,100,100);x.lineJoin='round';for(const[c,w]of[['#26130acc',8],['#fcf3dd',4.4]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let i=0;i<t.N;i+=6)x.lineTo(fx(t.X[i]),fz(t.Z[i]));x.closePath();x.stroke()}x.fillStyle='#dc4a30';x.fillRect(fx(t.X[0])-1.6,fz(t.Z[0])-4,3.2,8);for(const k of ks||[]){x.beginPath();x.arc(fx(k.vx),fz(k.vz),k.id===ME.id?5:3.8,0,7);x.fillStyle=PC[k.i%8];x.fill();x.lineWidth=k.id===ME.id?2:1.2;x.strokeStyle=k.id===ME.id?'#fff':'#26130a';x.stroke()}}
