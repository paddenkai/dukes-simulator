'use strict';
/* Dukes Tycoon: rules, network and screens. One phone (the host) runs the rules and sends the state to everyone. */
const BUILD='m9';
const SBU='https://xthugqvchaibpynitfnb.supabase.co',SBA='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh0aHVncXZjaGFpYnB5bml0Zm5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNjgyNTEsImV4cCI6MjExMTg0NDI1MX0.UpfhbJs_yDX2_W18_BszZtN9xce0zD3e34XyvXmYv-A';
let ME=store.get('me')||{id:Math.random().toString(36).slice(2,10),name:'',c:0},S=null,ROOM='',net=null,seen={},heard=0,lastTick=Date.now(),deadline=0,tvAt=0,noCtl=false,tvMus,TR=null,sheetFn=null,lastK=-1;ME.o??=1;ME.m??=1;store.set('me',ME);
/* ---------- network, same approach as Dukes Party ---------- */
async function connect(code){ROOM=code;if(net)net.close();
 if(SOLO)net={send(){},close(){}};
 else if(LOCAL){const b=new BroadcastChannel('dt'+code);b.onmessage=e=>onMsg(e.data);net={send:m=>b.postMessage(m),close:()=>b.close()}}
 else{if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';s.onload=ok;s.onerror=()=>no(Error('offline'));document.head.append(s)});
  const sb=supabase.createClient(SBU,SBA,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:20}}}),ch=sb.channel('dukes-tycoon-'+code,{config:{broadcast:{self:false}}});ch.on('broadcast',{event:'m'},({payload})=>onMsg(payload));
  await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('slow')),12000);ch.subscribe(s=>{if(s==='SUBSCRIBED'){clearTimeout(t);ok();net&&net.send({t:'hi',id:ME.id})}})});
  net={send:m=>ch.send({type:'broadcast',event:'m',payload:m}),close:()=>sb.removeChannel(ch)}}
 net.send({t:'hi',id:ME.id})}
const isHost=()=>S&&S.host===ME.id,meP=()=>S?.players.find(p=>p.id===ME.id),here=p=>p.bot||p.id===ME.id||Date.now()-(seen[p.id]||0)<12000,auto=p=>p.bot||!here(p);
function onMsg(m){if(!m||typeof m!=='object')return;if(m.id)seen[m.id]=Date.now();if(m.t==='hb'&&m.tv)tvAt=Date.now();
 if(m.t==='st'){const n=m.s;if(!n||!Array.isArray(n.players))return;if(!S||n.ep>S.ep||n.ep===S.ep&&(n.host===S.host?n.v>=S.v:n.host<S.host)){if(n.host===S?.host||!S||n.ep>S.ep)heard=Date.now();take(n)}else if(isHost()&&n.ep<S.ep)push()}
 else if(m.t==='hb'&&S&&m.id===S.host&&m.ep===S.ep){heard=Date.now();if(m.v>S.v)net.send({t:'hi',id:ME.id})}
 else if(m.t==='hi'){if(isHost())net.send({t:'st',id:ME.id,s:S})}
 else if(m.t==='act'&&isHost())act(m.id,m.a,m.x)}
function push(){S.v++;store.set('t_'+ROOM,{at:Date.now(),s:S});net.send({t:'st',id:ME.id,s:S});render()}
function take(n){S=n;store.set('t_'+ROOM,{at:Date.now(),s:S});render()}
function send(a,x){if(isHost())act(ME.id,a,x);else net.send({t:'act',id:ME.id,a,x})}
const BT={turn:1700,buy:1500,end:1200,debt:1500,trade:2600};
setInterval(()=>{if(!S||!net)return;const now=Date.now(),gap=now-lastTick;lastTick=now;if(gap>5000){heard=now;net.send({t:'hi',id:ME.id});if(isHost())deadline=Math.max(deadline,now+2500);return}
 if(isHost()){const w=S.phase==='trade'?pl(S.tr.to):S.phase==='debt'?pl(S.debt.p):S.players[S.turn];if(BT[S.phase]&&w&&auto(w))deadline=Math.min(deadline,S._t+BT[S.phase]);if(S.phase==='auc')botBid(now);if(S.phase==='turn'&&w&&!auto(w)&&S.slow!==S.k&&now>S._t+22000){S.slow=S.k;say('slow',{p:w.name});push()}if(S.dur&&now>deadline)advance()}
 else if(meP()){const i=S.players.filter(p=>!p.bot).findIndex(p=>p.id===ME.id);if(now-heard>7500+i*1800){S.host=ME.id;S.ep++;deadline=now+Math.min(S.dur||0,8000);S._t=now;push()}}},200);
setInterval(()=>{if(S&&net)net.send({t:'hb',id:ME.id,ep:S.ep,v:S.v,tv:TV?1:0});if(S&&!$('#sheet').hidden&&sheetFn&&(S.players[S.turn]?.id===ME.id||S.debt?.p===ME.id))send('busy')},2500);
/* ---------- money and property ---------- */
const pl=id=>S.players.find(p=>p.id===id),alive=()=>S.players.filter(p=>!p.out),mine=pid=>OWNABLE.filter(i=>S.own[i]===pid),full=(pid,g)=>GI[g].every(i=>S.own[i]===pid),priceOf=(i,p)=>SPC[i].t==='r'&&has(p,'Parking')?SPC[i].p/2:SPC[i].p,
 costOf=(i,p)=>Math.round(GR[SPC[i].g].h*(has(p,'Bartender')?.8:1)),back=i=>GR[SPC[i].g].h/2,mortV=i=>SPC[i].p/2,unmort=i=>Math.round(SPC[i].p*.55),
 worth=p=>p.out?0:p.cash+mine(p.id).reduce((a,i)=>a+(S.mort[i]?mortV(i):SPC[i].p)+(S.lv[i]?S.lv[i]*GR[SPC[i].g].h:0),0),
 canRaise=p=>p.cash+mine(p.id).reduce((a,i)=>a+(S.mort[i]?0:mortV(i))+(S.lv[i]?S.lv[i]*back(i):0),0);
function rentBase(i,dice=7){const o=S.own[i],s=SPC[i];if(!o||S.mort[i])return 0;if(s.t==='r')return 25*2**(RIDES.filter(r=>S.own[r]===o).length-1);if(s.t==='u')return dice*(UTIL.every(u=>S.own[u]===o)?10:4);return S.lv[i]?s.r[S.lv[i]]:s.r[0]*(full(o,s.g)?2:1)}
const rentFor=(i,p,d)=>{const o=pl(S.own[i]);let r=rentBase(i,d);if(r&&has(o,'Server'))r+=10;if(has(p,'Busser'))r=Math.round(r*.9);return r};
const ranked=()=>[...S.players].sort((a,b)=>worth(b)-worth(a)||(b.outR||0)-(a.outR||0));
const START=1500;
function newGame(){return{v:0,ep:1,k:1,host:ME.id,phase:'lobby',dur:0,players:[],round:0,rounds:15,deal:2,turn:0,pot:0,own:{},lv:{},mort:{},cards:[],last:[],hist:[]}}
function addP(id,name,c,bot,x){if(S.players.length>=8||pl(id))return;if(S.players.some(p=>p.c===c))c=[...Array(NC).keys()].find(i=>!S.players.some(p=>p.c===i));const p={id,name:String(name||'Guest').slice(0,10),c:c%NC,bot:!!bot,pos:0,cash:START,jail:0,pass:0,dbl:0,out:0};dress(p,x);S.players.push(p)}
function go(ph,dur,x={}){Object.assign(S,{phase:ph,dur,k:S.k+1},x);S._t=Date.now();deadline=S._t+dur;push()}
const STEP=330,FLY=1700,diceMs=1900;
/* ---------- what players can ask for; only the host runs this ---------- */
const canMan=p=>!p.out&&(S.players[S.turn]===p&&['turn','end','buy'].includes(S.phase)||S.phase==='debt'&&S.debt.p===p.id);
function act(id,a,x){const p=pl(id),cur=S.players[S.turn],lob=S.phase==='lobby';
 if(a==='join'){if(p){p.name=String(x.name||p.name).slice(0,10);if(lob&&!S.players.some(o=>o!==p&&o.c===x.c))p.c=clamp(x.c|0,0,NC-1);if(lob)dress(p,x)}else if(S.phase!=='final')addP(id,x.name,clamp(x.c|0,0,NC-1),0,x);return push()}
 if(!p)return;
 if(a==='card'){const e=x.e in FX?x.e:'gain';if(x.txt&&S.cards.length<40){S.cards.push([String(x.txt).slice(0,90),e,FX[e][1],p.name]);push()}return}
 if(lob){if(a==='bot'){const nm=['Salty','Marge','Big Lou','Skip','Dottie','Chaz','Flo'].filter(n=>!S.players.some(p=>p.name===n));addP('bot'+rnd(1e9),nm[0],rnd(NC),1,{o:rnd(OUT.length),m:rnd(PET.length),h:rnd(3)?0:rnd(HATS.length),b:rnd(GEAR.length)})}
  else if(a==='kick'&&x!==id)S.players=S.players.filter(p=>p.id!==x);else if(a==='rounds')S.rounds=clamp(x|0,0,40);else if(a==='deal')S.deal=clamp(x|0,0,3);else if(a==='start'&&S.players.length>1)return begin();else return;return push()}
 if(a==='again'&&S.phase==='final'){const P=S.players;Object.assign(S,newGame(),{v:S.v,ep:S.ep,host:S.host,k:S.k+1,cards:S.cards,say:S.say,fl:S.fl,rounds:S.rounds,deal:S.deal,players:P});return push()}
 if(a==='busy'){if((S.debt?.p===id||cur===p)&&['turn','end','buy','debt'].includes(S.phase))deadline=Math.min(S._t+180000,Math.max(deadline,Date.now()+20000));return}
 if(a==='roll'&&S.phase==='turn'&&cur===p)return roll();
 if(a==='bail'&&S.phase==='turn'&&cur===p&&p.jail)return bail(x);
 if(a==='next'&&S.phase==='card'&&cur===p&&Date.now()-S._t>900)return advance();
 if(a==='buy'&&S.phase==='buy'&&cur===p)return x?buy():auction();
 if(a==='bid'&&S.phase==='auc'&&x?.n===S.auc.n)return bid(p,x.add|0);
 if(a==='fold'&&S.phase==='auc'&&S.auc.by!==id&&!S.auc.out.includes(id)){S.auc.out.push(id);if(aucDone())return sold();return push()}
 if(a==='done'&&S.phase==='end'&&cur===p)return advance();
 if(a==='pay'&&S.phase==='debt'&&S.debt.p===id&&p.cash>=S.debt.amt)return settle();
 if(a==='auto'&&S.phase==='debt'&&S.debt.p===id){raise(p,S.debt.amt);return settle()}
 if(a==='quit'&&S.phase==='debt'&&S.debt.p===id)return bust(p,S.debt.to);
 if(a==='man'&&canMan(p)&&manage(p,x.do,x.i|0)){deadline=Math.max(deadline,Date.now()+20000);return push()}
 if(a==='offer'&&cur===p&&!p.out&&['turn','end'].includes(S.phase))return offer(p,x);
 if((a==='yes'||a==='no')&&S.phase==='trade'&&S.tr.to===id)return answer(a==='yes')}
function manage(p,d,i){const s=SPC[i];if(!s||S.own[i]!==p.id)return 0;const G=s.t==='p'?GI[s.g]:[],L=S.lv[i]||0;
 if(d==='up'){const c=costOf(i,p);if(S.phase==='debt'||s.t!=='p'||!full(p.id,s.g)||G.some(j=>S.mort[j])||L>=5||G.some(j=>(S.lv[j]||0)<L)||p.cash<c)return 0;p.cash-=c;S.lv[i]=L+1;L===4?say('tiki',{p:p.name,s:s.n}):say('torch',{p:p.name,s:s.n},.4);return 1}
 if(d==='down'){if(!L||G.some(j=>(S.lv[j]||0)>L))return 0;S.lv[i]=L-1;p.cash+=back(i);return 1}
 if(d==='mort'){if(S.mort[i]||G.some(j=>S.lv[j]))return 0;S.mort[i]=1;p.cash+=mortV(i);return 1}
 if(d==='unmort'){if(!S.mort[i]||S.phase==='debt'||p.cash<unmort(i))return 0;p.cash-=unmort(i);delete S.mort[i];return 1}return 0}
/* sell the least painful things first until there is enough cash */
function raise(p,amt){let g=0;while(p.cash<amt&&g++<200){const m=mine(p.id),a=m.filter(i=>!S.mort[i]&&!(SPC[i].t==='p'&&(full(p.id,SPC[i].g)||GI[SPC[i].g].some(j=>S.lv[j])))).sort((a,b)=>SPC[a].p-SPC[b].p)[0];if(a!==undefined){manage(p,'mort',a);continue}const b=m.filter(i=>S.lv[i]).sort((a,b)=>back(a)-back(b)||S.lv[b]-S.lv[a]).find(i=>manage(p,'down',i));if(b!==undefined)continue;const c=m.find(i=>manage(p,'mort',i));if(c===undefined)break}}
/* ---------- a turn ---------- */
function begin(){S.players.sort(()=>Math.random()-.5);Object.assign(S,{round:1,turn:0,pot:0,own:{},lv:{},mort:{},hist:[],last:[],debt:null,nx:null,tr:null,bt:{},tod:0});
 S.players.forEach(p=>Object.assign(p,{pos:0,cash:START+(has(p,'Greeter')?150:0),jail:0,pass:has(p,'Barback')?2:0,dbl:0,out:0,outR:0}));
 const d=[...OWNABLE].sort(()=>Math.random()-.5);S.players.forEach(p=>{for(let k=0;k<S.deal+(has(p,'Prep cook')?1:0);k++){const i=d.findIndex(i=>SPC[i].t!=='p'||!GI[SPC[i].g].some(j=>S.own[j]===p.id));S.own[d.splice(Math.max(0,i),1)[0]]=p.id}});snap();
 go('start',9000,{b:{t:'The boss is selling the place',x:`Franklin here. I live on the window ledge and I see everything. Buy up Duke's, build torches and tiki bars, and charge your friends rent. ${S.rounds?`Richest after ${S.rounds} rounds wins.`:'Last one with money wins.'}${S.deal?` Everybody starts with ${S.deal} random spots.`:''} ${S.players[0].name} goes first.`,i:'gull'}})}
const snap=()=>S.hist.push(S.players.map(worth));
function turnOn(i){S.turn=i;const p=S.players[i];p.dbl=0;S.again=0;S.debt=null;S.nx=null;S.deal1=0;go('turn',45000,{b:null,mv:null})}
function next(){const A=alive();if(A.length<2)return finish();let i=S.turn,w=0;do{i++;if(i>=S.players.length){i=0;w=1}}while(S.players[i].out);if(w){snap();S.round++;if(S.rounds&&S.round>S.rounds)return finish();const f=S.rounds?(S.round-1)/S.rounds:((S.round-1)%18)/18;S.tod=f<.34?0:f<.7?1:2;S.note=S.rounds&&S.round===S.rounds?'Last call! Final round':'';if(S.rounds&&S.round===S.rounds)say('last');else if(S.round%3===0){const r=ranked().filter(p=>!p.out);say('lead',{p:r[0].name,o:r[r.length-1].name,n:S.round})}}turnOn(i)}
function finish(){say('win',{p:ranked()[0].name});if(!S.hist.length||S.hist[S.hist.length-1].some((w,i)=>w!==worth(S.players[i])))snap();go('final',0,{b:null})}
const card=(t,x,o={})=>go('card',o.ms||5200,{b:{t,x,who:S.players[S.turn].id,...o}});
const pay=(p,n)=>{p.cash+=n},tip=(p,n)=>{const m=Math.min(p.cash,n);p.cash-=m;return m};
function roll(){const p=S.players[S.turn],ds=[1+rnd(6),1+rnd(6)];if(Q.get('ds')&&LOCAL){const q=Q.get('ds').split(',').map(Number);ds[0]=q[0];ds[1]=q[1]}const d=ds[0]===ds[1],n=ds[0]+ds[1];S.dice=n;S.again=0;
 if(p.jail){if(d){p.jail=0;return walk(n,ds)}p.jail++;if(p.jail>3){p.jail=0;S.fine=1;return walk(n,ds)}return go('move',diceMs+500,{mv:{id:p.id,ds,path:[],from:p.pos,stay:1}})}
 if(d){p.dbl++;if(has(p,'Expo'))pay(p,50);if(p.dbl>=3)return go('move',diceMs+500,{mv:{id:p.id,ds,path:[],from:p.pos,bust:1}});S.again=1;say('dbl',{p:p.name},.35)}walk(n,ds)}
function walk(n,ds){const p=S.players[S.turn],b=n<0;go('move',(ds?diceMs:300)+Math.abs(n)*STEP+450,{mv:{id:p.id,ds,from:p.pos,back:b?1:0,path:[...Array(Math.abs(n))].map((_,i)=>(p.pos+(b?-1-i:1+i)+40)%40)}})}
const fly=to=>{const p=S.players[S.turn];go('move',300+FLY+350,{mv:{id:p.id,from:p.pos,path:[to],fly:1}})};
function toPit(p){say('pit',{p:p.name});p.jail=has(p,'Dishwasher')?0:1;S.again=0;p.dbl=0;return fly(10)}
function bail(how){const p=S.players[S.turn];if(how==='pass'&&p.pass){p.pass--;S.note=p.name+' used a pass'}else if(p.cash>=50){p.cash-=50;S.pot+=50;S.note=p.name+' paid $50 to get out'}else return;p.jail=0;say('out',{p:p.name},.7);go('turn',45000)}
function land(){const p=S.players[S.turn],i=p.pos,s=SPC[i],o=S.own[i];
 if(s.p){if(!o)return p.cash>=priceOf(i,p)||canRaise(p)>=priceOf(i,p)?go('buy',30000,{b:null}):auction();
  if(o===p.id){if(has(p,'Cook')){pay(p,40);return card('Home cooking',`${p.name} checked on ${s.n}.`,{d:40,ms:3000})}return after()}
  const w=pl(o);if(S.mort[i])say('mort',{p:p.name,o:w.name,s:s.n});if(S.mort[i])return card(s.n,`It is mortgaged, so ${p.name} owes nothing.`,{ms:3000});const r=rentFor(i,p,S.dice||7);say(r>=150?'big':'rent',{p:p.name,o:w.name,s:s.n,n:'$'+r},r>=150?1:.4);return charge(p,r,o,s.n,`${p.name} owes ${w.name} ${s.t==='p'?S.lv[i]?`for ${LV[S.lv[i]].toLowerCase()}`:full(o,s.g)?'double, for the full set':'rent':s.t==='r'?'for the appetizer':`for a roll of ${S.dice||7}`}.`)}
 if(s.t==='x'){if(!has(p,'Office'))say(s.n==='Krakatini'?'krak':'tax',{p:p.name});if(has(p,'Office'))return card(s.n,`${p.name} had the paperwork ready. No charge.`,{ms:3200});return charge(p,s.a,null,s.n==='Krakatini'?'KRAKATINI!':'Tip Out',s.n==='Krakatini'?'He wants a cocktail, and you are paying for it.':'The bar, the bussers and the host stand all get a cut.',s.n==='Krakatini'?{i:'krak'}:{})}
 if(s.t==='c'||s.t==='o')return draw(s.t);
 if(s.t==='f'){const r=alive().sort((a,b)=>b.cash-a.cash),T=r[0];if(T!==p){const n=tip(T,75);pay(p,n);say('rob',{p:p.name,o:T.name});return card('Franklin!',`The seagull robbed ${T.name} and dropped it on ${p.name}.`,{d:n,i:'gull'})}const l=r[r.length-1],n=tip(p,75);pay(l,n);say('robbed',{p:p.name});return card('Franklin!',`The seagull robbed ${p.name} and fed ${l.name}.`,{d:-n,i:'gull'})}
 if(s.t==='free'){const n=S.pot;S.pot=0;pay(p,n);say(n?'jar':'nojar',{p:p.name,n:'$'+n});return card('Beach Day',n?`${p.name} gets the whole tip jar.`:'The tip jar is empty. At least it is sunny.',n?{d:n,fx:'win'}:{ms:3200})}
 if(s.t==='bust'){S.nx={a:'pit'};return card("You're 86'd",`${p.name}, off the floor. Go do dishes.`,{ms:3600,sad:1})}
 after()}
/* money owed: paid now if they have it, otherwise they have to sell something */
function charge(p,amt,to,t,x,o={}){const short=p.cash<amt;if(!short){p.cash-=amt;to?pay(pl(to),amt):S.pot+=amt}else S.debt={p:p.id,amt,to};card(t,x,{d:-amt,to,...o})}
function settle(){const d=S.debt,p=pl(d.p);if(p.cash<d.amt)return bust(p,d.to);p.cash-=d.amt;d.to?pay(pl(d.to),d.amt):S.pot+=d.amt;S.debt=null;S.note=`${p.name} paid up`;after()}
function bust(p,to){const w=to&&pl(to);mine(p.id).forEach(i=>{if(S.lv[i]){p.cash+=S.lv[i]*back(i);delete S.lv[i]}if(w)S.own[i]=to;else{delete S.own[i];delete S.mort[i]}});if(w)pay(w,p.cash);else S.pot+=p.cash;p.cash=0;p.out=1;p.outR=S.k;S.debt=null;S.nx=null;S.again=0;say('broke',{p:p.name});
 card('Broke!',w?`${p.name} is out. Everything they own goes to ${w.name}.`:`${p.name} is out, and their spots are back on the market.`,{gone:1,ms:6000})}
function draw(k){const p=S.players[S.turn];let D=k==='c'?CHAOS:OHANA;if(S.cards.length&&Math.random()<.4)D=S.cards;let c,t=0;do c=pick(D);while(S.last.includes(c[0])&&t++<12);S.last=[...S.last,c[0]].slice(-10);const n=c[2]||0,ti=k==='c'?'Shift chaos':'Ohana',o={by:c[3],ms:6500},B=(x='',e={})=>card(ti,c[0]+x,{...o,...e});
 switch(c[1]){case'gain':pay(p,n);return B('',{d:n});case'lose':return charge(p,n,null,ti,c[0],o);
 case'all':{let d=0;alive().forEach(q=>{if(q!==p)d+=tip(q,n)});pay(p,d);return B('',{d})}
 case'give':{let d=0;alive().forEach(q=>{if(q!==p){const m=tip(p,n);pay(q,m);d+=m}});return B('',{d:-d})}
 case'every':alive().forEach(q=>pay(q,n));return B('',{d:n});
 case'robin':{const r=alive().sort((a,b)=>b.cash-a.cash),z=r[r.length-1],m=tip(r[0],n);pay(z,m);return B(` ${r[0].name} gave ${z.name} $${m}.`)}
 case'free':p.pass++;return B();case'pit':S.nx={a:'pit'};return B('',{sad:1});case'go':S.nx={a:'go',to:n};return B();case'back':S.nx={a:'back',n};return B();
 case'ride':{let j=p.pos;do j=(j+1)%40;while(SPC[j].t!=='r');S.nx={a:'go',to:j};return B(` It is the ${SPC[j].n}.`)}
 case'wave':{const L=OWNABLE.filter(i=>S.lv[i]).sort((a,b)=>S.lv[b]-S.lv[a]||SPC[b].p-SPC[a].p)[0];if(L===undefined)return B(' Nothing is built yet, so everybody just got wet.',{i:'wave'});S.lv[L]--;return B(` ${pl(S.own[L]).name} lost one at ${SPC[L].n}.`,{i:'wave'})}
 case'fix':{const d=mine(p.id).reduce((a,i)=>a+(S.lv[i]===5?100:(S.lv[i]||0)*30),0);if(!d)return B(' You built nothing. Nice.');return charge(p,d,null,ti,c[0],o)}}B()}
const after=()=>{S.nx=null;const p=S.players[S.turn];if(p.out)return next();go('end',p.bot?1200:35000,{b:null})};
function advance(){const p=S.players[S.turn];switch(S.phase){
 case'start':return turnOn(0);
 case'turn':if(auto(p)){if(p.jail){if(p.pass)return bail('pass');if(p.cash>300&&S.round<(S.rounds||20)*.6)return bail()}botBuild(p);if(p.bot&&botOffer(p))return}return roll();
 case'move':{const m=S.mv;if(m.stay)say('stay',{p:p.name},.6);if(m.stay)return card('Still scrubbing',`No doubles. ${p.name} stays in the dish pit.`,{ms:2800,sad:1});if(m.bust){S.nx={a:'pit'};return card('Three doubles?',`Nobody is that lucky. ${p.name} is off to the dish pit.`,{ms:3600,sad:1})}
  p.pos=m.path[m.path.length-1]??p.pos;if(!m.fly&&!m.back&&m.path.includes(0)){const n=has(p,'Manager')?250:200;pay(p,n);S.note=`${p.name} clocked in: +$${n}`;say('clock',{p:p.name},.25)}
  if(m.fly&&p.pos===10)return after();if(S.fine){S.fine=0;if(p.cash<50)raise(p,50);S.pot+=tip(p,50);S.note=p.name+' paid $50 to get out'}return land()}
 case'card':{if(S.b.gone)return next();if(S.debt){const q=pl(S.debt.p);if(canRaise(q)<S.debt.amt)return bust(q,S.debt.to);say('debt',{p:q.name});return go('debt',60000)}const x=S.nx;S.nx=null;if(x){if(x.a==='pit')return toPit(p);if(x.a==='back')return walk(-x.n);return walk((x.to-p.pos+40)%40||40)}return after()}
 case'buy':{const c=priceOf(p.pos,p);if(auto(p)){const v=valueTo(p.pos,p);if(p.cash<c&&v>c*1.3)raise(p,c);return p.cash>=c&&(p.cash-c>=Math.min(150,c)||v>c*1.3)?buy():auction()}return auction()}
 case'auc':return sold();
 case'trade':return answer(auto(pl(S.tr.to))&&likes(pl(S.tr.to)));
 case'debt':{const q=pl(S.debt.p);raise(q,S.debt.amt);return settle()}
 case'end':if(auto(p))botBuild(p);if(S.again&&!p.jail&&!p.out){S.again=0;return auto(p)?go('turn',45000,{b:null}):roll()}return next()}}
function buy(){const p=S.players[S.turn],i=p.pos,c=priceOf(i,p);if(p.cash<c)return;p.cash-=c;S.own[i]=p.id;const f=SPC[i].t==='p'&&full(p.id,SPC[i].g);say(f?'set':'buy',{p:p.name,s:SPC[i].n,n:'$'+c},f?1:.75);card(f?'Full set!':'Sold!',f?`${p.name} has the whole set: ${GR[SPC[i].g].n}. Time to build.`:`${p.name} bought ${SPC[i].n}.`,{ms:f?4500:2600,fx:f?'win':'buy',spot:i})}
/* ---------- auctions ---------- */
function auction(){go('auc',15000,{b:null,auc:{i:S.players[S.turn].pos,bid:0,by:null,out:[],n:0}})}
const aucDone=()=>{const a=S.auc,l=alive().filter(p=>!a.out.includes(p.id)&&p.id!==a.by&&p.cash>a.bid);return!l.length};
function bid(p,add){const a=S.auc,b=a.bid+add;if(![10,50,100].includes(add)||p.out||a.out.includes(p.id)||a.by===p.id||p.cash<b)return;a.bid=b;a.by=p.id;a.n++;S.dur=8000;deadline=Date.now()+8000;if(aucDone())deadline=Date.now()+900;push()}
function sold(){const a=S.auc,w=a.by&&pl(a.by);S.auc=null;if(!w)say('none',{s:SPC[a.i].n});if(!w)return card('No takers',`Nobody wanted ${SPC[a.i].n}.`,{ms:2400});w.cash-=a.bid;S.own[a.i]=w.id;const f=SPC[a.i].t==='p'&&full(w.id,SPC[a.i].g);say(f?'set':a.bid>SPC[a.i].p*1.2?'over':a.bid<SPC[a.i].p*.55?'steal':'auc',{p:w.name,s:SPC[a.i].n,n:'$'+a.bid});card(f?'Full set!':'Sold!',`${w.name} won ${SPC[a.i].n} for $${a.bid}.`,{ms:3400,fx:f?'win':'buy',spot:a.i})}
/* ---------- trades ---------- */
const canSwap=i=>SPC[i].t!=='p'||!GI[SPC[i].g].some(j=>S.lv[j]);
function offer(p,x){const o=pl(x?.to),ids=(l,w)=>[...new Set((l||[]).map(Number))].filter(i=>S.own[i]===w&&canSwap(i));if(!o||o===p||o.out)return;const give=ids(x.give,p.id),get=ids(x.get,o.id),cash=clamp(x.cash|0,-o.cash,p.cash);if(!give.length&&!get.length)return;S.bk=S.phase;go('trade',45000,{tr:{from:p.id,to:o.id,give,get,cash}})}
function answer(y){const t=S.tr,a=pl(t.from),b=pl(t.to);if(y){t.give.forEach(i=>S.own[i]=b.id);t.get.forEach(i=>S.own[i]=a.id);a.cash-=t.cash;b.cash+=t.cash}say(y?'deal':'nodeal',{p:a.name,o:b.name},y?1:.6);S.note=y?`Deal! ${a.name} and ${b.name} shook on it`:`${b.name} said no`;go(S.bk||'end',35000,{tr:null,deal1:y?S.k:0})}
/* ---------- bots, also used for anyone whose phone went away ---------- */
function valueTo(i,p){const s=SPC[i];let v=s.p;if(s.t==='r')v*=1+.2*RIDES.filter(r=>S.own[r]===p.id&&r!==i).length;else if(s.t==='p'){const G=GI[s.g].filter(j=>j!==i),m=G.filter(j=>S.own[j]===p.id).length;v*=m===G.length?2.4:m?1.35:1;const h=G[0]!==undefined&&S.own[G[0]];if(h&&h!==p.id&&G.every(j=>S.own[j]===h))v*=1.4}return S.mort[i]?v-s.p*.5:v}
function likes(p){const t=S.tr,a=pl(t.from),get=t.give.reduce((v,i)=>v+valueTo(i,p),0)+Math.max(0,t.cash),give=t.get.reduce((v,i)=>v+valueTo(i,p)*.95+(valueTo(i,a)>SPC[i].p*2?SPC[i].p*.45:0),0)+Math.max(0,-t.cash);return get>=give*1.05&&p.cash>=-t.cash}
function botBuild(p){let g=0;while(g++<30){const L=mine(p.id).filter(i=>SPC[i].t==='p'&&full(p.id,SPC[i].g)&&(S.lv[i]||0)<5&&p.cash-costOf(i,p)>=180).sort((a,b)=>SPC[b].p-SPC[a].p);if(!L.some(i=>manage(p,'up',i)))break}mine(p.id).filter(i=>S.mort[i]).forEach(i=>{if(p.cash-unmort(i)>350)manage(p,'unmort',i)})}
function botOffer(p){S.bt??={};if(S.round-(S.bt[p.id]??-2)<2||Math.random()<.35)return 0;for(const G of GI){const miss=G.filter(i=>S.own[i]!==p.id);if(miss.length!==1||!S.own[miss[0]]||!canSwap(miss[0]))continue;const i=miss[0],o=pl(S.own[i]);if(o.out)continue;const sw=mine(p.id).filter(j=>canSwap(j)&&!G.includes(j)&&valueTo(j,o)>SPC[j].p*1.2&&valueTo(j,o)<SPC[j].p*2).sort((a,b)=>valueTo(b,o)-valueTo(a,o))[0];let c=Math.round((SPC[i].p*2-(sw!==undefined?valueTo(sw,o):0))/10)*10;c=clamp(c,0,Math.max(0,p.cash-120));if(sw===undefined&&c<SPC[i].p*1.2)continue;S.bt[p.id]=S.round;offer(p,{to:o.id,give:sw!==undefined?[sw]:[],get:[i],cash:c});return 1}return 0}
let bidAt=0,bidMax={},bidK=-1;
function botBid(now){const a=S.auc;if(bidK!==S.k){bidK=S.k;bidAt=now+1600;bidMax={}}if(now<bidAt)return;bidAt=now+700+rnd(900);const L=alive().filter(p=>auto(p)&&p.id!==a.by&&!a.out.includes(p.id));if(!L.length)return;const p=pick(L),m=bidMax[p.id]??=Math.min(p.cash-40,valueTo(a.i,p)*(.6+Math.random()*.45)),add=a.bid+100<=m*.6?100:a.bid+50<=m*.85?50:10;if(a.bid+add<=m)return bid(p,add);a.out.push(p.id);if(aucDone()&&a.by)return sold();if(aucDone()&&!alive().some(q=>!a.out.includes(q.id)))return sold();push()}
/* ---------- screens ---------- */
const html=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},m$=n=>(n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const B_=(a,x,t,c='alt',o='')=>`<button class="btn ${c}" data-a="${a}" data-x='${esc(JSON.stringify(x??null))}' ${o}>${t}</button>`;
const who3=()=>{const c=CREW[ME.c]||CREW[0],k=PK[jobOf(c)],ln=STAR[c.full]?.[2]||LINE[c.full];return`<h2 style="font-size:28px">${esc(c.n)}</h2><p><b>${k[0]}.</b> ${k[1]}</p>${ln?`<p class="dim">${esc(ln)}</p>`:''}`};
const hue=i=>SPC[i].t==='p'?GR[SPC[i].g].c:SPC[i].t==='r'?'#5b4a3a':'#5d8792',grpN=i=>SPC[i].t==='p'?GR[SPC[i].g].n:SPC[i].t==='r'?'Appetizer':'Utility';
const pips=pid=>`<span class="pips">${[...GI,RIDES,UTIL].map(G=>{const n=G.filter(i=>S.own[i]===pid).length;return n?`<i class="${n===G.length?'f':''}" style="background:${hue(G[0])}">${n}</i>`:''}).join('')}</span>`;
/* rent drawn as bars, so you can see what building does */
function deed(i,big){const s=SPC[i],o=S.own[i]&&pl(S.own[i]),lv=S.lv[i]||0;let r;if(s.t==='p'){const v=[s.r[0],s.r[0]*2,...s.r.slice(1)],n=['Rent','Full set','1 torch','2 torches','3 torches','4 torches','Tiki bar'],at=!o?-1:lv?lv+1:full(o.id,s.g)?1:0,m=v[6];r=v.map((a,k)=>`<div class="rb ${k===at?'on':''}"><span>${n[k]}</span><u><i style="width:${Math.max(2,Math.sqrt(a/m)*100)}%;background:${hue(i)}"></i></u><b>$${a}</b></div>`).join('')+(big?`<p class="sm">Each torch costs $${GR[s.g].h}. Mortgage for $${mortV(i)}.</p>`:'')}else if(s.t==='r'){const n=o?RIDES.filter(x=>S.own[x]===o.id).length:0;r=[25,50,100,200].map((a,k)=>`<div class="rb ${k+1===n?'on':''}"><span>${k+1} app${k?'s':''}</span><u><i style="width:${a/2}%;background:#5b4a3a"></i></u><b>$${a}</b></div>`).join('')}else r='<p>Rent is 4 times the dice, or 10 times if one person owns both.</p>';
 return`<div class="deed"><div class="dh" style="background:${hue(i)}"><small>${grpN(i)}</small><b>${esc(s.n)}</b></div>${r}${o?`<p class="sm">Owned by ${esc(o.name)}${S.mort[i]?', mortgaged':''}</p>`:''}</div>`}
const mini=(i,x='')=>`<span class="mini" style="background:${hue(i)}">${esc(SPC[i].n)}${S.mort[i]?' (mortgaged)':''}${x}</span>`;
function chips(){const r=ranked();html($('#chips'),S.players.map((p,i)=>`<div class="chip ${i===S.turn?'on':''} ${p.out||!here(p)?'off':''}" data-a=":who" data-x='${esc(JSON.stringify(p.id))}' role="button" tabindex="0" style="box-shadow:inset 5px 0 ${PCOL(i)}">${av(p.c,p.o,p)}<div><b>${esc(p.name)}</b>${p.out?'Broke':m$(p.cash)+(r[0]===p?' <em>1st</em>':'')}${p.out?'':pips(p.id)}</div></div>`).join(''));$('#chips').className=S.players.length>6?'m':S.players.length===4?'t':''}
const bar=(ms,k)=>`<div class="tvt" data-k="${k}"><i style="animation-duration:${ms}ms"></i></div>`;
function panel(){const ph=S.phase,A=$('#act'),P=$('#pop'),c=S.players[S.turn],me=meP(),my=!!me&&c===me&&!TV,ct=document.body.classList.contains('ctl');let a='',p='',cls='';
 const tools=B_(':spots',ME.id,'My spots')+B_(':trade',null,'Trade');
 if(ph==='start'||ph==='card'){const b=S.b,pic={gull:FRANK,krak:KRAK,wave:WAVE}[b.i];p=`${pic?ic(pic,70):''}<h2>${esc(b.t)}</h2>${b.d?`<div class="d ${b.d<0?'n':''}">${b.d<0?'-':'+'}$${Math.abs(b.d)}</div>`:''}<p>${esc(b.x)}</p>${b.by?`<p class="sm">Card by ${esc(b.by)}</p>`:''}`;if(my&&ph==='card')a=B_('next',null,'Continue');else a=`<span>${ph==='start'?'Good luck':''}</span>`}
 if(ph==='turn'){if(my)a=me.jail?`${me.pass?B_('bail','pass','Use a pass'):''}${B_('bail','cash','Pay $50','alt',me.cash<50?'disabled':'')}${B_(':spots',ME.id,'My spots')}${B_('roll',null,'Roll for doubles','roll')}`:tools+B_('roll',null,'Roll!','roll');else a=`<span>${esc(c.name)} is up${c.jail?', stuck in the dish pit':''}</span>`}
 if(ph==='move')a=`<span>${esc(c.name)} is moving</span>`;
 if(ph==='end'){if(my)a=tools+B_('done',null,S.again?'Roll again!':'End turn','roll');else a=`<span>${esc(c.name)} is wrapping up</span>`}
 if(ph==='buy'){const i=c.pos,$c=priceOf(i,c);p=deed(i)+(my?'':`<p>${esc(c.name)} is deciding. It costs $${$c}.</p>`)+bar(S.dur,S.k);if(my)a=B_(':spots',ME.id,'Raise cash')+B_('buy',0,'Auction it')+B_('buy',1,`Buy $${$c}`,'roll',me.cash<$c?'disabled':'');else a=`<span>${esc(c.name)} landed on ${esc(SPC[i].n)}</span>`}
 if(ph==='auc'){const u=S.auc,w=u.by&&pl(u.by);p=`<h2>Auction</h2>${mini(u.i)} <span class="sm">Usually $${SPC[u.i].p}</span><div class="d">${u.bid?'$'+u.bid:'No bids yet'}</div><p>${w?esc(w.name)+' is winning':'Everyone can bid'}</p>${bar(S.dur,S.k+'.'+u.n)}`;
  if(me&&!TV&&!me.out)a=u.out.includes(me.id)?'<span>You passed</span>':u.by===me.id?'<span>You have the top bid!</span>':[10,50,100].map(n=>B_('bid',{n:u.n,add:n},`$${u.bid+n}`,n===10?'':'alt',me.cash<u.bid+n?'disabled':'')).join('')+B_('fold',null,'Pass')}
 if(ph==='trade'){const t=S.tr,f=pl(t.from),o=pl(t.to),side=(w,l,n)=>`<div><b>${esc(w.name)} gives</b>${l.map(i=>mini(i)).join('')}${n>0?`<strong>$${n}</strong>`:''}${!l.length&&n<=0?'<span class="sm">Nothing</span>':''}</div>`;p=`<h2>Trade offer</h2><div class="trd">${side(f,t.give,t.cash)}${side(o,t.get,-t.cash)}</div>${bar(S.dur,S.k)}`;a=t.to===ME.id&&!TV?B_('no',null,'No thanks')+B_('yes',null,'Deal!','roll'):`<span>${esc(o.name)} is thinking it over</span>`}
 if(ph==='debt'){const d=S.debt,q=pl(d.p),n=d.amt-q.cash;p=`<h2>${esc(q.name)} owes $${d.amt}</h2><p>${n>0?`Needs $${n} more. Sell torches or mortgage spots.`:'Got it covered.'}</p>${bar(S.dur,S.k)}`;a=q.id===ME.id&&!TV?(n>0?B_(':spots',ME.id,'My spots','')+B_('auto',null,'Sell for me')+B_(':quit',null,'Give up'):B_('pay',null,`Pay $${d.amt}`,'roll')):`<span>${esc(q.name)} is scraping it together</span>`}
 P.hidden=!p;html(P,p);P.className=ct?'':'';html(A,a)}
function render(){if(!S)return;const ph=S.phase,fresh=S.k!==lastK;if(!TV&&!meP())return ph==='final'?finale():joinScr();
 if(ph==='lobby'){lastK=S.k;$('#app').hidden=true;closeSheet();return TV?tvLobby():lobby()}
 $('#app').hidden=false;if(!R3)boot3();
 if(ph==='final'){closeSheet();$('#scr').hidden=false;lastK=S.k;if(fresh||!$('#fin'))finale();return}
 $('#scr').hidden=true;$('#scr').innerHTML='';cast();stuff3();if(!(ph==='move'))seat();ctlDraw();chips();panel();$('#ttl').textContent=(S.rounds?`Round ${S.round} of ${S.rounds}`:`Round ${S.round}`)+' · '+SPC[S.players[S.turn].pos].n;
 if(sheetFn&&!$('#sheet').hidden)sheetFn();speak();if(!fresh)return;lastK=S.k;tod3(S.tod||0);
 const c=S.players[S.turn],my=c?.id===ME.id&&!TV;if(ph!=='turn'||!S.mv)$('#dice').hidden=true;if(ph!=='move')DI.forEach(d=>d.visible=ph==='card'||ph==='buy');
 if(['auc','trade','buy','move','start'].includes(ph)||ph==='debt'&&S.debt.p!==ME.id)closeSheet();
 if(S.note){toast(S.note);if(/Deal!/.test(S.note)){fan();splash('Deal!')}if(isHost())S.note=''}
 if(ph==='turn'){if(!S.deal1)splash(my?'Your turn!':c.name+"'s turn");if(my){navigator.vibrate?.(60);beep(880,.1);beep(1175,.15,'triangle',.15,.1)}}
 if(ph==='move')anim(S.mv,S.k);
 if(ph==='start'){splash('Dukes Tycoon');fan()}
 if(ph==='auc'){splash('Auction!');good()}
 if(ph==='trade'&&S.tr.to===ME.id){navigator.vibrate?.([60,60,60]);good()}
 if(ph==='card'){const b=S.b;if(b.fx==='win'){fan();boom(2200);splash(b.t)}else if(b.fx==='buy'){beep(988,.1);beep(1319,.25,'triangle',.18,.09)}else if(b.i==='krak'){for(let i=0;i<9;i++)beep(90-i*4,.3,'sawtooth',.12,i*.1)}else if(b.d<0||b.sad||b.gone)bad();else if(b.d>0)good();if(b.i==='wave'){for(let i=0;i<20;i++)beep(200+rnd(1200),.25,'square',.03,i*.04);splash('ROGUE WAVE!')}}}
async function anim(mv,k){const a=ACT[mv.id],live=()=>S.k===k;if(!a)return;let w=300;if(mv.ds){w=diceMs;throwDice(mv.ds,mv.from);for(let t=0;t<800;t+=100){beep(260+rnd(220),.04,'square',.04);await wait(100)}if(!live())return;const D=$('#dice'),n=mv.ds[0]+mv.ds[1];await wait(180);if(!live())return;D.hidden=false;D.innerHTML=`<h2>${n}${mv.ds[0]===mv.ds[1]?', doubles!':''}</h2>`;navigator.vibrate?.(30);mv.ds[0]===mv.ds[1]?good():beep(880,.25);await wait(w-980);D.hidden=true;if(!live())return}else await wait(w);
 if(mv.path.length&&live()){a.run={from:mv.from,path:mv.path,ms:mv.fly?FLY:STEP,fly:mv.fly,back:mv.back,t:0,s:-1};if(mv.ds)setTimeout(()=>{if(S.k===k)DI.forEach(d=>d.visible=false)},900)}}
/* ---------- sheets ---------- */
function openSheet(f){sheetFn=f;$('#sheet').hidden=false;$('#sheet').scrollTop=0;f()}
function closeSheet(){sheetFn=null;$('#sheet').hidden=true}
function spotsSheet(pid){const p=pl(pid);if(!p)return closeSheet();const my=pid===ME.id&&!TV,man=my&&canMan(p),L=mine(pid).sort((a,b)=>(SPC[a].g??8+(SPC[a].t==='u'))-(SPC[b].g??8+(SPC[b].t==='u'))||a-b),sel=man&&S.phase!=='debt';
 html($('#sheet'),`<div class="col"><div class="rank">${av(p.c,p.o,p)}<span>${esc(p.name)}</span><b>${m$(p.cash)}</b></div><p class="dim">Worth ${m$(worth(p))} in total.${p.pass?` Holding ${p.pass} dish pit pass${p.pass>1?'es':''}.`:''} ${esc(PK[pj(p)][0])}: ${esc(PK[pj(p)][1])}.</p>${my&&!man?'<p>You can build and mortgage on your own turn.</p>':''}
 ${L.length?L.map(i=>{const s=SPC[i],lv=S.lv[i]||0,G=s.t==='p'?GI[s.g]:[],f=s.t==='p'&&full(pid,s.g),up=sel&&f&&lv<5&&!G.some(j=>S.mort[j]||(S.lv[j]||0)<lv),dn=man&&lv&&!G.some(j=>(S.lv[j]||0)>lv),mo=man&&!S.mort[i]&&!G.some(j=>S.lv[j]),um=sel&&S.mort[i];return`<div class="spot" style="border-color:${hue(i)}"><button class="sn" data-a=":deed" data-x="${i}"><b>${esc(s.n)}</b><small>${S.mort[i]?'Mortgaged, no rent':s.t==='u'?'Rent '+(rentBase(i,1))+' times the dice':`Rent $${rentBase(i)}`}${s.t==='p'&&!f?`, ${G.filter(j=>S.own[j]===pid).length} of ${G.length} in the set`:''}</small>${lv?`<span class="tch">${lv===5?'<i class="tk">Tiki bar</i>':'<i></i>'.repeat(lv)}</span>`:''}</button><div>${up?B_('man',{do:'up',i},`${lv===4?'Tiki bar':'Torch'} $${costOf(i,p)}`,'',p.cash<costOf(i,p)?'disabled':''):''}${dn?B_('man',{do:'down',i},`Sell +$${back(i)}`):''}${mo?B_('man',{do:'mort',i},`Mortgage +$${mortV(i)}`):''}${um?B_('man',{do:'unmort',i},`Pay off $${unmort(i)}`,'',p.cash<unmort(i)?'disabled':''):''}</div></div>`}).join(''):'<p>No spots yet.</p>'}<button class="btn stick" data-a=":close">Back to the game</button></div>`)}
function tradeSheet(){const p=meP(),T=TR;if(!p||S.players[S.turn]!==p||!['turn','end'].includes(S.phase))return closeSheet();const o=T.to&&pl(T.to);
 if(!o||o.out)return html($('#sheet'),`<div class="col"><h2>Trade with who?</h2>${alive().filter(q=>q!==p).map(q=>`<button class="rank" data-a=":tto" data-x='${esc(JSON.stringify(q.id))}'>${av(q.c,q.o,q)}<span style="text-align:left">${esc(q.name)}${pips(q.id)}</span><b>${m$(q.cash)}</b></button>`).join('')}<button class="btn alt" data-a=":close">Never mind</button></div>`);
 const li=(w,set,k)=>mine(w.id).map(i=>`<button class="tp ${set.includes(i)?'sel':''}" style="border-color:${hue(i)}" data-a=":tpick" data-x='{"k":"${k}","i":${i}}' ${canSwap(i)?'':'disabled'}>${esc(SPC[i].n)}<small>${canSwap(i)?'$'+SPC[i].p+(S.mort[i]?', mortgaged':''):'Sell torches first'}</small></button>`).join('')||'<p class="dim">No spots</p>';T.cash=clamp(T.cash,-o.cash,p.cash);
 html($('#sheet'),`<div class="col"><h2>Trade with ${esc(o.name)}</h2><div class="trd dk"><div><b>You give</b>${li(p,T.give,'give')}</div><div><b>You get</b>${li(o,T.get,'get')}</div></div><div class="cash"><p>${T.cash>0?`You add <b>$${T.cash}</b>`:T.cash<0?`${esc(o.name)} adds <b>$${-T.cash}</b>`:'No cash in the deal'}</p><div class="row">${[-100,-10,10,100].map(n=>B_(':tc',n,(n>0?'+':'-')+'$'+Math.abs(n))).join('')}</div><p class="dim">Plus means you pay, minus means they pay.</p></div><button class="btn stick" data-a=":tgo" ${T.give.length||T.get.length?'':'disabled'}>Send the offer</button><button class="btn alt" data-a=":close">Never mind</button></div>`)}
const UI={close:closeSheet,spots:x=>openSheet(()=>spotsSheet(x)),who:x=>openSheet(()=>spotsSheet(x)),deed(i){const b=sheetFn;openSheet(()=>html($('#sheet'),`<div class="col">${deed(i,1)}<button class="btn" data-a=":bk">Back</button></div>`));UI.bk=()=>b?openSheet(b):closeSheet()},
 trade(){TR={to:null,give:[],get:[],cash:0};openSheet(tradeSheet)},tto(x){TR.to=x;TR.get=[];tradeSheet()},tpick({k,i}){TR[k]=TR[k].includes(i)?TR[k].filter(j=>j!==i):[...TR[k],i];tradeSheet()},tc(n){TR.cash+=n;tradeSheet()},tgo(){send('offer',TR);closeSheet()},
 quit(){openSheet(()=>html($('#sheet'),`<div class="col"><h2>Give up?</h2><p>You are out of the game and lose everything you own.</p>${B_('quit',null,'Yes, I am broke')}<button class="btn" data-a=":close">Keep playing</button></div>`))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,x=b.dataset.x?JSON.parse(b.dataset.x):null;beep(600,.05);if(a[0]===':')return UI[a.slice(1)](x);if(a==='roll'||a==='done'||a==='buy'){b.disabled=true;setTimeout(()=>b.disabled=false,2500)}send(a,x)});
/* ---------- TV and phone controllers ---------- */
const ctl=()=>!TV&&!noCtl&&Date.now()-tvAt<9000;
function ctlDraw(){const was=document.body.classList.contains('ctl'),on=!!(ctl()&&S&&meP()&&!['lobby','final'].includes(S.phase));document.body.classList.toggle('ctl',on);if(was!==on&&S&&!['lobby','final'].includes(S.phase))panel();if(!on)return;const p=meP(),r=ranked().indexOf(p)+1,L=mine(p.id);
 html($('#ctl'),`<div class="ca">${av(p.c,p.o,p)}<div><h1>${m$(p.cash)}</h1><p>${p.out?'You are out':`${esc(p.name)}, place ${r} of ${S.players.length}`}</p></div></div><div class="cs">${L.map(i=>`<button class="mini" style="background:${hue(i)}" data-a=":deed" data-x="${i}">${esc(SPC[i].n)}${S.lv[i]?`<br>${LV[S.lv[i]]}`:''}</button>`).join('')||'<p>No spots yet. Go buy something.</p>'}</div><button class="btn alt" data-a=":board">Show the board here</button>`)}
UI.board=()=>{noCtl=true;ctlDraw()};setInterval(()=>S&&ctlDraw(),700);
const joinURL=()=>location.origin+location.pathname+(LOCAL?'?local=1':'')+'#'+ROOM;
function qrTo(e){try{const q=qrcode(0,'M');q.addData(joinURL());q.make();e.innerHTML=q.createSvgTag({scalable:true,margin:0})}catch{e.hidden=true}}
function tvLobby(){$('#scr').hidden=false;html($('#scr'),`<div class="tvl"><div><h1>Dukes Tycoon</h1><p>Scan with your phone to join</p><div id="qr"></div><p>or type this code</p><h1 class="code">${esc(ROOM)}</h1></div><div><div class="tvp">${S.players.map(p=>`<div>${av(p.c,p.o,p)}<b>${esc(p.name)}</b></div>`).join('')}</div><p>${S.players.length<2?'Waiting for players':'Tap Start on any phone'}</p></div></div>`);if(!$('#qr').innerHTML)qrTo($('#qr'))}
function tvMusic(){if(!TV)return;if(!tvMus){tvMus=new Audio('../mus/island.mp3');tvMus.loop=true;tvMus.volume=.2}sndOn?tvMus.play().catch(()=>{}):tvMus.pause()}
if(TV){document.body.classList.add('tv');addEventListener('pointerdown',()=>tvMusic());addEventListener('keydown',()=>tvMusic())}
/* ---------- home, join, lobby, final ---------- */
const HERO=`<div class="hero">${GR.map(g=>`<i style="background:${g.c}"></i>`).join('')}</div>`;
function home(){$('#scr').hidden=false;html($('#scr'),`<div class="col"><div style="text-align:center">${ic(PIC.free,130)}</div><h1 style="font-size:50px;text-align:center">Dukes Tycoon</h1>${HERO}<p style="text-align:center">${TV?'This screen shows the board. Everyone plays from their phone.':'Buy up the restaurant, build tiki bars, and bankrupt your friends. 2 to 8 phones.'}</p><button class="btn" id="hs">${TV?'Start a table on this screen':'Start a table'}</button><form class="row" id="hj"><input id="hc" aria-label="Table code" placeholder="Table code" maxlength="4" autocapitalize="characters" autocomplete="off"><button class="btn alt">${TV?'Show it':'Join'}</button></form>${TV?'':'<a class="btn alt" style="text-align:center;text-decoration:none" href="?tv">Use this device as the TV</a>'}</div>`);
 $('#hs').onclick=()=>open_([...Array(4)].map(()=>'BCDFGHJKLMNPRSTVWXZ'[rnd(19)]).join(''),1);$('#hj').onsubmit=e=>{e.preventDefault();const c=$('#hc').value.toUpperCase().replace(/[^A-Z]/g,'');c.length===4?open_(c):toast('Codes are 4 letters')}}
async function open_(code,fresh){html($('#scr'),'<div class="col"><h1>Dukes Tycoon</h1><p>Finding your table...</p></div>');try{await connect(code)}catch{html($('#scr'),'<div class="col"><h1>No signal</h1><p>Could not reach the game server.</p><button class="btn" onclick="location.reload()">Try again</button></div>');return}
 if(!SOLO)history.replaceState(null,'',location.pathname+location.search+'#'+code);if(!fresh){for(let i=0;i<15&&!S;i++){if(i===7)net.send({t:'hi',id:ME.id});await wait(200)}if(!S){const o=store.get('t_'+code);if(o&&Date.now()-o.at<108e5){heard=Date.now()-4000;take(o.s);if(isHost()){S.ep++;deadline=Date.now()+Math.min(S.dur,6000);S._t=Date.now();push()}}}}
 if(!S){S=newGame();heard=Date.now()}render()}
function joinScr(){if($('#jn'))return;$('#app').hidden=true;$('#scr').hidden=false;html($('#scr'),`<div class="col"><h1>Who's buying in?</h1><form id="jf" class="col" style="width:100%"><input id="jn" aria-label="Your name" placeholder="Nickname (optional)" maxlength="10" value="${esc(ME.name)}" autocomplete="off">${charGrid()}<button class="btn stick">Sit down</button></form></div>`);
 wireChar();$('#jf').onsubmit=e=>{e.preventDefault();ME.name=$('#jn').value.trim()||CREW[ME.c].n;store.set('me',ME);send('join',myLook());if(SOLO)for(let i=0;i<3;i++)send('bot')}}
function lobby(){const sc=$('#scr');sc.hidden=false;const py=$('#pk')?.scrollTop||0,fs=document.activeElement?.selectionStart,old=$('#ct')?.value||'',oe=$('#ce')?.value||'gain',f=document.activeElement?.id,y=sc.scrollTop;
 sc._h=null;sc.innerHTML=`<div class="col">${SOLO?'<h1>Your table</h1>':`<div class="row"><div><p class="dim">Table code</p><h1 style="font-size:48px">${esc(ROOM)}</h1></div><div id="qr"></div></div><button class="btn alt" id="cp">Copy invite link</button>`}
 ${S.players.map(p=>`<div class="rank">${av(p.c,p.o,p)}<span>${esc(p.name)}</span>${p.id===ME.id?'<b>You</b>':(here(p)?'':'<small>away</small>')+`<button data-k="${esc(p.id)}">Remove</button>`}</div>`).join('')}<button class="btn alt" id="bt">Add a bot</button>
 <div class="row"><label>Game length<select id="rd">${[[8,'Short, 8 rounds'],[15,'Normal, 15 rounds'],[25,'Long, 25 rounds'],[0,'Until one is left']].map(([n,t])=>`<option value="${n}" ${n===S.rounds?'selected':''}>${t}</option>`).join('')}</select></label><label>Starting spots<select id="dl">${[[0,'None'],[1,'1 each'],[2,'2 each'],[3,'3 each']].map(([n,t])=>`<option value="${n}" ${n===S.deal?'selected':''}>${t}</option>`).join('')}</select></label></div>
 ${charGrid()}
 <form id="cf" class="col" style="width:100%;background:var(--koa2);border-radius:16px;padding:14px"><h2 style="font-size:24px">Write a card</h2><p class="dim">It goes in the deck for everyone. ${S.cards.length} added so far.</p><input id="ct" aria-label="Card text" maxlength="90" placeholder="What happened on shift?" autocomplete="off"><select id="ce" aria-label="What the card does">${Object.entries(FX).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select><button class="btn alt">Add to deck</button></form>
 <button class="btn stick" id="st" ${S.players.length<2?'disabled':''}>${S.players.length<2?'Waiting for players':'Start the game'}</button></div>`;
 $('#ct').value=old;$('#ce').value=oe;if(f==='ct')$('#ct').focus();wireChar(()=>send('join',myLook()));$('#pk').scrollTop=py;if(f==='fl'){$('#fl').focus();$('#fl').setSelectionRange(fs,fs)}sc.scrollTop=y;
 if(!SOLO){qrTo($('#qr'));const url=joinURL();$('#cp').onclick=()=>navigator.clipboard?.writeText(url).then(()=>toast('Link copied'),()=>toast(url))}$('#rd').onchange=e=>send('rounds',+e.target.value);$('#dl').onchange=e=>send('deal',+e.target.value);$('#bt').onclick=()=>send('bot');$('#st').onclick=()=>send('start');
 sc.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>send('kick',b.dataset.k));
 $('#cf').onsubmit=e=>{e.preventDefault();const t=$('#ct').value.trim();if(!t)return;const x=$('#ce').value;$('#ct').value='';send('card',{txt:t,e:x});toast('Card added')}}
/* net worth by round, one line per player, named at the end of each line */
function graph(){const H=S.hist,n=H.length;if(n<2)return'';const W=420,Ht=210,mx=Math.max(1,...H.flat()),X=i=>8+i/(n-1)*(W-92),Y=v=>Ht-24-(v||0)/mx*(Ht-40),E=S.players.map((p,i)=>({p,i,y:Y(H[n-1][i])})).sort((a,b)=>a.y-b.y);E.forEach((e,k)=>{if(k&&e.y-E[k-1].y<15)e.y=E[k-1].y+15});const o=E.length?Math.max(0,E[E.length-1].y-(Ht-22)):0;return`<div class="gr"><h2 style="font-size:22px">What everyone was worth</h2><svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="Net worth by round">${[0,.5,1].map(f=>`<path d="M8 ${Y(mx*f)}H${W-84}" stroke="#ffffff26"/><text x="8" y="${Y(mx*f)-4}" fill="#d9bfa0" font-size="11">${m$(mx*f)}</text>`).join('')}${S.players.map((p,i)=>`<polyline points="${H.map((h,k)=>X(k).toFixed(1)+','+Y(h[i]).toFixed(1)).join(' ')}" fill="none" stroke="${PCOL(i)}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}${E.map(e=>`<circle cx="${X(n-1)}" cy="${Y(H[n-1][e.i])}" r="4" fill="${PCOL(e.i)}"/><text x="${X(n-1)+9}" y="${e.y+4-o}" fill="#fcf3dd" font-size="13" font-weight="700">${esc(p_(e.p.name))}</text>`).join('')}<text x="8" y="${Ht-4}" fill="#d9bfa0" font-size="11">Start</text><text x="${X(n-1)}" y="${Ht-4}" fill="#d9bfa0" font-size="11" text-anchor="end">End</text></svg></div>`}
const p_=s=>s.length>9?s.slice(0,8)+'.':s;
function finale(){const r=ranked();$('#scr').hidden=false;html($('#scr'),`<div class="col" id="fin"><div style="width:170px;margin:auto">${av(r[0].c,r[0].o,r[0])}</div><h1 style="text-align:center;font-size:44px">${esc(r[0].name)} owns Duke's now</h1>${S.say?`<div class="fq">${ic(FRANK,64)}<p>${esc(S.say.t)}</p></div>`:''}${r.map((p,i)=>`<div class="rank ${i?'':'w'}">${av(p.c,p.o,p)}<span>${esc(p.name)}</span><small>${p.out?'Broke':`${mine(p.id).length} spot${mine(p.id).length===1?'':'s'}`}</small><b>${m$(worth(p))}</b></div>`).join('')}${graph()}${TV||!meP()?'':B_('again',null,'Run it back','')}</div>`);fan();boom(6000)}
/* ---------- live updates and start ---------- */
async function ver(){if(SOLO||!/^http/.test(location.protocol))return;try{const v=(await(await fetch('version.txt?'+Date.now(),{cache:'no-store'})).text()).trim();if(/^m\d+$/.test(v)&&v!==BUILD&&Q.get('v')!==v){const ok=()=>!S||!TV&&!meP()||['turn','lobby','final'].includes(S.phase)&&document.activeElement?.id!=='ct';const go=()=>{if(!ok())return setTimeout(go,500);Q.set('v',v);location.replace(location.pathname+'?'+Q+location.hash)};toast('New version! Updating...');setTimeout(go,1200)}}catch{}}setInterval(ver,15000);
{let d=null;const b=$('#world');b.addEventListener('pointerdown',e=>d={x:e.clientX,y:e.clientY,m:0,l:e.clientX});addEventListener('pointermove',e=>{if(!d)return;d.m=Math.max(d.m,Math.hypot(e.clientX-d.x,e.clientY-d.y));if(mapOn&&d.m>6)yaw-=(e.clientX-d.l)*.008;d.l=e.clientX});addEventListener('pointerup',e=>{if(d&&d.m<8&&S&&!$('#app').hidden){const i=tapAt(e.clientX,e.clientY);if(i>=0){if(SPC[i].p)UI.deed(i);else toast(SPC[i].n+(SPC[i].t==='free'?': take the tip jar':SPC[i].t==='pit'?': just visiting, unless you got sent here':SPC[i].a?': pay $'+SPC[i].a:''))}}d=null})}
$('#bmap').onclick=()=>{mapOn=!mapOn;$('#bmap').textContent=mapOn?'Zoom in':'Map'};$('#bsnd').textContent=sndOn?'Sound on':'Sound off';$('#bsnd').onclick=()=>{sndOn=!sndOn;store.set('snd',sndOn);tvMusic();$('#bsnd').textContent=sndOn?'Sound on':'Sound off'};
$('#bmenu').onclick=()=>openSheet(()=>html($('#sheet'),`<div class="col"><h2>${SOLO?'How to play':'Table '+esc(ROOM)}</h2>${SOLO?'':`<p>Friends can join with this code. For the TV, open this page on the device you AirPlay from, tap Use this device as the TV, and type the code.</p>${noCtl?'<button class="btn alt" data-a=":ctl">Use this phone as a controller</button>':''}`}<p>Land on a spot nobody owns and you can buy it. If you don't, it goes to auction and everyone bids.</p><p>Own a full color set and rent doubles. Then build torches, evenly across the set. The fifth one is a tiki bar.</p><p>Short on cash? Mortgage a spot for half its price, or sell torches back for half.</p><p>Roll doubles and you go again. Three in a row sends you to the dish pit.</p><p>Everything paid to the house goes in the tip jar. Land on Beach Day to take it.</p><p>Tap any spot on the board to see its rent.</p><button class="btn stick" data-a=":close">Back to the game</button></div>`));
UI.ctl=()=>{noCtl=false;closeSheet();ctlDraw()};
addEventListener('load',()=>{if(SOLO)return open_('SOLO',1);const c=location.hash.slice(1).toUpperCase();/^[A-Z]{4}$/.test(c)?open_(c):home()});
