'use strict';
/* Dukes Kart: the four tracks and everything you drive past. Shape helpers (Bin, box, sph, cone...) come from ../party/g3.js. */
const SEA=-.7;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mixN=(a,b,k)=>a+(b-a)*k;
const bump=(x,z)=>Math.sin(x*.045+1)*Math.cos(z*.06)*.6+Math.sin(x*.11+z*.07)*.3+Math.sin(x*.021-z*.033)*.9;
/* pts: x, z, height, surface. Surfaces: a asphalt, s sand, w wood deck, p pier (you can fall off), r inside the restaurant, l lava rock, L lava bridge (you can fall off), b bar top, B raised bar shelf (you can fall off) */
const SURF={a:{sh:5},s:{sh:7},w:{sh:3},p:{sh:0,open:1},r:{sh:1.2},l:{sh:4},L:{sh:0,open:1},b:{sh:4},B:{sh:0,open:1}};
const TRK=[
{k:'malibu',n:'PCH Sunset Run',st:'Malibu',blurb:'Down the highway, up the canyon, and straight through the dining room.',tod:'sunset',W:6.5,mus:'tropical-adventure',sea:-62,
 pts:[[-60,22,.6,'a'],[0,22,.6,'a'],[70,22,1,'a'],[130,25,2,'a'],[176,46,5,'a'],[188,86,9,'a'],[162,118,13,'a'],[115,122,17,'a'],[78,98,18,'a'],[36,90,15,'a'],[-8,108,12,'a'],[-56,106,13,'a'],[-96,86,10,'a'],[-144,92,8,'a'],[-184,74,6,'a'],[-196,30,4,'a'],[-184,-14,1.5,'s'],[-148,-38,.6,'s'],[-104,-38,.6,'s'],[-70,-34,.8,'r'],[-26,-34,.8,'r'],[14,-36,.7,'w'],[50,-42,.5,'s'],[96,-44,.5,'s'],[128,-28,.6,'s'],[112,-7,.6,'a'],[62,-5,.6,'a'],[0,-6,.6,'a'],[-64,-7,.6,'a'],[-118,-9,.6,'a'],[-143,5,.6,'a'],[-118,21,.6,'a']],
 base:(x,z)=>z<-46?[mixN(.2,-7,smooth(-46,-95,z)),'#f0d5a0']:z<-22?[.25,'#f2d9a6']:z<34?[.35,'#c9b98a']:[.4+Math.pow(Math.max(0,z-34),1.12)*.17+bump(x,z)*Math.min(5,(z-34)*.06),z>125?'#8a8f58':'#a3a763'],
 ramps:[[10.4,0,4],[23,0,5]],pads:[[2.2,2.5],[2.2,-2.5],[9.5,0],[16.6,0],[26.2,-2],[28,2]],boxes:[2.9,8.6,15.5,20.6,26.7],tips:[1.3,4.6,7.2,12.4,17.4,19.4,22.3,25,29.3],
 haz:[{k:'car',u:1.2,d:-3.3,v:11,c:0},{k:'car',u:5,d:3.2,v:9,c:1},{k:'car',u:12,d:-3.2,v:10,c:2},{k:'gull',u:24,d:0,a:5,w:1.1}]},
{k:'hb',n:'Pier Pressure',st:'Huntington Beach',blurb:'All the way out the pier and back. There are no railings.',tod:'day',W:6.5,mus:'happy-vibes',sea:-46,
 pts:[[0,62,2,'a'],[0,18,2,'a'],[0,-18,4.5,'p'],[0,-80,6,'p'],[0,-140,6,'p'],[0,-184,6,'p'],[16,-216,6,'p'],[46,-222,6,'p'],[64,-196,6,'p'],[52,-150,6,'p'],[50,-95,6,'p'],[54,-48,4,'p'],[74,-16,1.2,'s'],[112,-16,.6,'s'],[150,-26,.6,'s'],[184,-4,.7,'s'],[180,40,1.6,'a'],[142,62,3,'a'],[102,54,6,'a'],[66,74,4,'a'],[74,116,2.4,'a'],[38,142,2.2,'a'],[-14,138,2.2,'a'],[-62,126,2.2,'a'],[-102,92,2,'a'],[-126,42,1.2,'a'],[-116,0,.7,'s'],[-82,-12,.6,'s'],[-52,16,1.2,'a'],[-50,62,2,'a'],[-26,94,2.2,'a'],[-5,90,2.1,'a']],
 base:(x,z)=>z<-34?[mixN(.2,-7,smooth(-34,-75,z)),'#f5dfae']:z<14?[.3,'#f7e3b5']:[1.2+bump(x,z)*.12,(x*x+z)%7>3.4?'#7fae62':'#86b568'],
 ramps:[[3.6,0,4.5],[18.1,0,5],[26.7,0,4]],pads:[[1.2,0],[8.7,0],[13.3,2],[13.3,-2],[22.3,0],[28.6,0]],boxes:[2.6,8.3,14.4,20.5,27.3],tips:[.5,4.6,9.6,12.5,16.5,21.5,24.5,29.5],
 haz:[{k:'gull',u:3.1,d:0,a:4.6,w:1},{k:'gull',u:9.9,d:0,a:4.6,w:1.3},{k:'lion',u:14.9,d:0,a:5,w:.7},{k:'car',u:21,d:3,v:9,c:4}]},
{k:'waikiki',n:'Luau After Dark',st:'Waikiki',blurb:'Torches on the sand, then up around the volcano and over the lava.',tod:'night',W:6.5,mus:'tropical-quest',sea:-30,
 pts:[[0,0,1,'s'],[62,0,1,'s'],[112,-8,1,'s'],[152,10,2,'s'],[162,56,6,'l'],[132,88,11,'l'],[98,66,15,'l'],[58,46,19,'l'],[16,58,23,'l'],[-2,98,25,'l'],[18,138,24,'l'],[60,152,22,'l'],[104,152,19,'L'],[130,176,16,'L'],[106,206,13,'l'],[56,208,11,'l'],[4,194,9,'l'],[-40,166,8,'L'],[-58,122,8,'L'],[-90,88,6,'l'],[-134,92,4,'a'],[-166,58,2,'a'],[-150,16,1,'a'],[-104,2,1,'w'],[-52,0,1,'s']],
 base:(x,z)=>{const r=Math.hypot(x-57,z-99);if(r<62)return[Math.max(20+34*(1-smooth(8,46,r))-(r<11?12:0),8),r<11?'#ff6a1a':r<24?'#3a2030':'#2f3040'];return z<-18?[mixN(.5,-7,smooth(-18,-60,z)),'#b9a38a']:z<16?[.6,'#c2ab90']:[.8+bump(x,z)*.5+smooth(150,300,z)*30,'#2f5a48']},
 ramps:[[2.4,0,5],[11.4,0,5],[19.5,0,4.5]],pads:[[1.4,0],[6.3,2],[6.3,-2],[14.6,0],[16.4,0],[22.5,0]],boxes:[2,7.4,11,15.5,21.4],tips:[.6,3.5,5.4,9.5,12.8,18,20.5,23.5],
 haz:[{k:'turtle',u:1.7,d:0,a:5,w:.5},{k:'rock',u:9,d:0,a:5,w:1.2},{k:'rock',u:15.9,d:0,a:5,w:1.5},{k:'turtle',u:24.4,d:0,a:5,w:.6}]},
{k:'bar',n:'Last Call',st:'The Barefoot Bar',blurb:'You are two inches tall and somebody left the bar a mess.',tod:'bar',W:6.8,mus:'sea-side-village',sea:null,
 pts:[[-20,52,0,'b'],[62,52,0,'b'],[116,46,0,'b'],[142,14,0,'b'],[136,-26,0,'b'],[104,-50,0,'b'],[60,-44,2,'B'],[28,-22,6,'B'],[6,4,8,'B'],[-26,12,8,'B'],[-50,-8,8,'B'],[-58,-42,6,'B'],[-92,-54,2,'B'],[-130,-42,0,'b'],[-146,0,0,'b'],[-126,40,0,'b'],[-80,52,0,'b']],
 base:()=>[-.05,'#8a4a22'],
 ramps:[[3.3,0,5],[9.1,0,4.5],[13.6,0,5]],pads:[[1.3,0],[4.5,0],[7.5,0],[14.5,0],[15.6,2],[15.6,-2]],boxes:[1.8,5.2,9.5,13,16],tips:[.6,2.4,4,6.5,8.3,10.6,12.3,14.9],
 haz:[{k:'glass',u:.9,d:0,a:5.4,w:1.1},{k:'glass',u:4.1,d:0,a:5.4,w:1.5},{k:'lime',u:14.2,d:0,a:5,w:1.7},{k:'glass',u:15.3,d:0,a:5.4,w:.9}]}];

/* ---------- turn control points into an evenly spaced centre line ---------- */
function mkTrack(i){const D=TRK[i],n=D.pts.length,c=new T.CatmullRomCurve3(D.pts.map(p=>new T.Vector3(p[0],p[2],p[1])),true,'centripetal'),raw=[];let L=0,pv=null;
 const M=n*50;for(let k=0;k<=M;k++){const p=c.getPoint(k/M%1);if(pv)L+=Math.hypot(p.x-pv.x,p.z-pv.z);raw.push([L,p.x,p.y,p.z,k/50]);pv=p}
 const N=Math.round(L),A=k=>new Float32Array(N),t={i,D,N,L,X:A(),Y:A(),Z:A(),TX:A(),TZ:A(),U:A(),sf:[],W:D.W};let j=0;
 for(let k=0;k<N;k++){const s=k*L/N;while(raw[j+1][0]<s)j++;const a=raw[j],b=raw[j+1],f=(s-a[0])/(b[0]-a[0]||1);t.X[k]=mixN(a[1],b[1],f);t.Y[k]=mixN(a[2],b[2],f);t.Z[k]=mixN(a[3],b[3],f);t.U[k]=mixN(a[4],b[4],f);t.sf.push(D.pts[Math.floor(t.U[k])%n][3])}
 for(let k=0;k<N;k++){const a=(k+N-2)%N,b=(k+2)%N,x=t.X[b]-t.X[a],z=t.Z[b]-t.Z[a],l=Math.hypot(x,z);t.TX[k]=x/l;t.TZ[k]=z/l}
 let bx=[1e9,-1e9,1e9,-1e9];for(let i=0;i<N;i++){bx[0]=Math.min(bx[0],t.X[i]);bx[1]=Math.max(bx[1],t.X[i]);bx[2]=Math.min(bx[2],t.Z[i]);bx[3]=Math.max(bx[3],t.Z[i])}t.bx=bx;
 t.uS=u=>{let lo=0,hi=N-1;while(lo<hi){const m=lo+hi>>1;t.U[m]<u?lo=m+1:hi=m}return lo};
 t.ramps=D.ramps.map(([u,d,w])=>({s:t.uS(u),d,w,l:9,h:1.9}));t.pads=D.pads.map(([u,d])=>({s:t.uS(u),d}));
 t.boxes=[];D.boxes.forEach(u=>{const s=t.uS(u);for(let q=-1.5;q<2;q++)t.boxes.push({s,d:q*3.1,off:0})});
 t.tips=[];D.tips.forEach((u,a)=>{const s=t.uS(u),d=[-3,3,0][a%3];for(let q=0;q<5;q++)t.tips.push({s:(s+q*4)%N,d:d+(a%2?Math.sin(q*.8)*1.5:0),off:0})});
 t.haz=D.haz.map(h=>({...h,s0:t.uS(h.u)}));for(const o of[...t.boxes,...t.tips,...t.pads])Object.assign(o,pos3(t,o.s,o.d));return t}
/* a spot on the track: s along it, d to the right of centre */
function pos3(t,s,d,lift=0){const N=t.N;s=((s%N)+N)%N;const a=Math.floor(s),b=(a+1)%N,f=s-a,tx=mixN(t.TX[a],t.TX[b],f),tz=mixN(t.TZ[a],t.TZ[b],f);return{x:mixN(t.X[a],t.X[b],f)-tz*d,z:mixN(t.Z[a],t.Z[b],f)+tx*d,y:groundY(t,s,d)+lift,h:Math.atan2(tx,tz)}}
function groundY(t,s,d){const N=t.N;s=((s%N)+N)%N;const a=Math.floor(s),b=(a+1)%N;let y=mixN(t.Y[a],t.Y[b],s-a);for(const r of t.ramps){const q=(s-r.s+N)%N;if(q<r.l&&Math.abs(d-r.d)<r.w)y+=r.h*(q/r.l)**1.3}return y}
/* find the closest point on the centre line near where we were */
function locate(t,x,z,s0,win=14){const N=t.N;let b=0,q=1e9;const c=Math.round(s0);for(let k=-win;k<=win;k++){const i=((c+k)%N+N)%N,dx=x-t.X[i],dz=z-t.Z[i],e=dx*dx+dz*dz;if(e<q){q=e;b=i}}const dx=x-t.X[b],dz=z-t.Z[b];return{s:((b+dx*t.TX[b]+dz*t.TZ[b])%N+N)%N,d:-dx*t.TZ[b]+dz*t.TX[b],i:b}}

/* ---------- light and sky ---------- */
const SKY={sunset:{g:[[0,'#3a2f78'],[.25,'#a0508c'],[.42,'#f5836a'],[.5,'#ffcf7d'],[1,'#ffcf7d']],fog:['#f4ab7c',90,420],h:['#ffe0c8','#8a6a70',1.9],s:['#ffc98a',3.2],sp:[-60,45,-70],sea:['#1c8f9c','#114a78','#ffb070'],sun:[.1,-1,'#fff0b0',26]},
 day:{g:[[0,'#1f7fe0'],[.3,'#58b4f0'],[.5,'#d6f1fa'],[1,'#d6f1fa']],fog:['#cdebf5',120,520],h:['#eef8ff','#c0a478',2.1],s:['#fff3d8',3.3],sp:[50,80,-30],sea:['#27b9b4','#1167a6','#cdebf5'],sun:[.55,-.8,'#fffbe6',14]},
 night:{g:[[0,'#060922'],[.3,'#131a4c'],[.5,'#3d3a78'],[1,'#3d3a78']],fog:['#2c2f62',80,380],h:['#b0bdfa','#5d4670',2.6],s:['#b6c4ff',1.9],sp:[-50,70,-40],sea:['#1d5a84','#0a1f4a','#3d3a78'],sun:[.35,-1,'#f4f2ff',12],stars:1},
 bar:{g:[[0,'#2a130a'],[.5,'#7a3d1c'],[1,'#3a1c0e']],fog:['#6b3a1c',130,520],h:['#ffe9c8','#7a4a30',2.2],s:['#ffd9a0',3],sp:[40,90,30]}};
const WMAT=()=>new T.MeshLambertMaterial({vertexColors:true});
const sky_=(k)=>{const d=SKY[k],c=canv(512,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);d.g.forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillRect(0,0,w,h);if(d.stars)for(let i=0;i<260;i++){x.fillStyle='#ffffff'+(i%3?'77':'dd');x.fillRect(rnd(w),rnd(h*.44),i%5?1:2,1)}});const m=new T.Mesh(new T.SphereGeometry(900,32,20),new T.MeshBasicMaterial({map:c,side:T.BackSide,fog:false,toneMapped:false,depthWrite:false}));m.renderOrder=-5;return m};
/* textures that repeat down the road: u runs across, v runs along, 16 units per tile */
function roadTex(k){const c=canv(256,256,(x,w,h)=>{const sp=(a,n,z=2)=>{for(let i=0;i<n;i++){x.fillStyle=a[i%a.length];x.fillRect(rnd(w),rnd(h),z,z)}};
 if(k==='a'){x.fillStyle='#55585f';x.fillRect(0,0,w,h);sp(['#62656c','#4b4e55','#6b6e74'],1500);x.fillStyle='#ffc93c';x.fillRect(w/2-5,0,4,h);x.fillRect(w/2+2,0,4,h);x.fillStyle='#f4f1e8';x.fillRect(9,0,5,h);x.fillRect(w-14,0,5,h)}
 if(k==='s'){x.fillStyle='#e3bf80';x.fillRect(0,0,w,h);sp(['#eccb90','#d5ae6c','#f2d7a2'],2200);x.fillStyle='#c99f5c55';for(const a of[60,92,164,196])x.fillRect(a,0,10,h)}
 if(k==='w'||k==='p'||k==='r'){const A=k==='p'?['#a9855c','#9b784f','#b59268','#8f6c45']:k==='w'?['#b07a46','#a56f3d','#bb8650','#9a6535']:['#8f5128','#9c5b2f','#85491f','#a56436'];for(let i=0;i<16;i++){x.fillStyle=A[(i*7)%4];x.fillRect(0,i*16,w,16);x.fillStyle='#00000048';x.fillRect(0,i*16,w,2);x.fillStyle='#00000018';for(let q=0;q<4;q++)x.fillRect(rnd(w),i*16+3+rnd(11),50,1)}x.fillStyle='#fff3';if(k!=='p'){x.fillRect(12,0,4,h);x.fillRect(w-16,0,4,h)}else{x.fillStyle='#f4f1e8';x.fillRect(6,0,8,h);x.fillRect(w-14,0,8,h)}}
 if(k==='l'||k==='L'){x.fillStyle='#675f74';x.fillRect(0,0,w,h);sp(['#766d85','#5a5268','#82789a'],1700,3);x.strokeStyle='#ff7a2a';x.lineWidth=k==='L'?4:2;for(let i=0;i<(k==='L'?6:2);i++){x.beginPath();let a=rnd(w),b=rnd(h);x.moveTo(a,b);for(let q=0;q<4;q++)x.lineTo(a+=rnd(50)-25,b+=rnd(44));x.stroke()}x.fillStyle='#ffb13a';x.fillRect(6,0,5,h);x.fillRect(w-11,0,5,h)}
 if(k==='b'){x.fillStyle='#23262b';x.fillRect(0,0,w,h);x.fillStyle='#31353c';for(let a=6;a<w;a+=16)for(let b=6;b<h;b+=16){x.beginPath();x.arc(a+2,b+2,4.5,0,7);x.fill()}x.fillStyle='#f4b73a';x.fillRect(2,0,8,h);x.fillRect(w-10,0,8,h)}
 if(k==='B'){x.fillStyle='#fbf3df';x.fillRect(0,0,w,h);x.fillStyle='#dc4a30';x.fillRect(0,0,14,h);x.fillRect(w-14,0,14,h);x.fillStyle='#e9dcc0';for(let b=10;b<h;b+=24)x.fillRect(40,b,w-80-(b*7)%60,7)}});c.wrapS=c.wrapT=T.RepeatWrapping;c.anisotropy=8;return c}
const SHC={a:'#b7a67a',s:'#efd29a',w:'#8a5a34',p:'#8a6a48',r:'#6d3a1a',l:'#3a3442',L:'#3a3442',b:'#a3602f',B:'#f3e6c8'},KERB={a:['#fffaf0','#dc4a30'],s:['#dc4a30','#ffcf4a'],w:['#3aa6c4','#fffaf0'],p:['#6b4a2c','#7a5836'],r:['#f4b73a','#5c2a12'],l:['#ff7a2a','#3a2030'],L:['#ff7a2a','#3a2030'],b:['#fffaf0','#3aa6c4'],B:['#dc4a30','#fffaf0']};
function strip(t,a,b,d0,d1,y0,y1,mat,uv){const P=[],U=[],I=[],n=b-a;for(let k=0;k<=n;k++){const i=(a+k)%t.N,nx=-t.TZ[i],nz=t.TX[i];P.push(t.X[i]+nx*d0,t.Y[i]+y0,t.Z[i]+nz*d0,t.X[i]+nx*d1,t.Y[i]+y1,t.Z[i]+nz*d1);U.push(0,(a+k)/uv,1,(a+k)/uv);if(k<n){const q=k*2;I.push(q,q+2,q+1,q+1,q+2,q+3)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;return m}

/* ---------- build the whole scene for a track ---------- */
function buildWorld(t){const D=t.D,d=SKY[D.tod],sc=new T.Scene,W=t.W,N=t.N,R=rng(t.i*77+5),anim=[];
 sc.fog=new T.Fog(...d.fog);sc.background=new T.Color(d.fog[0]);const sky=sky_(D.tod);sc.add(sky);
 const he=new T.HemisphereLight(...d.h);sc.add(he);const su=new T.DirectionalLight(...d.s);su.castShadow=true;su.shadow.mapSize.set(1024,1024);Object.assign(su.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:190});su.shadow.bias=-.0008;su.shadow.normalBias=.06;sc.add(su,su.target);
 if(d.sun){const s=new T.Sprite(new T.SpriteMaterial({fog:false,toneMapped:false,depthWrite:false,transparent:true,map:canv(256,256,x=>{const g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,d.sun[2]);g.addColorStop(.32,d.sun[2]);g.addColorStop(.36,d.sun[2]+'66');g.addColorStop(1,d.sun[2]+'00');x.fillStyle=g;x.fillRect(0,0,256,256)})}));s.scale.setScalar(d.sun[3]*10);s.position.set(d.sun[0]*600,d.sun[3]===26?46:260,-760);s.renderOrder=-4;sky.add(s)}
 if(D.tod!=='bar'){const cl=canv(256,128,x=>{for(let i=0;i<16;i++){const a=40+rnd(176),b=50+rnd(34),r=14+rnd(26),g=x.createRadialGradient(a,b,2,a,b,r);g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}});for(let i=0;i<16;i++){const a=i*2.4,s=new T.Sprite(new T.SpriteMaterial({map:cl,fog:false,transparent:true,depthWrite:false,opacity:D.tod==='night'?.16:.75,color:D.tod==='sunset'?'#ffc9b0':'#fff'}));s.position.set(Math.cos(a)*700,110+(i*53)%190,Math.sin(a)*700);s.scale.set(240+(i*37)%150,80,1);s.renderOrder=-3;sky.add(s)}}
 /* distance from any spot to the road, for shaping the land and placing things */
 const near=(x,z,all)=>{let q=1e9,b=0;for(let i=0;i<N;i+=3){if(!all&&SURF[t.sf[i]].open)continue;const dx=x-t.X[i],dz=z-t.Z[i],e=dx*dx+dz*dz;if(e<q){q=e;b=i}}return[Math.sqrt(q),b]};
 const land=(x,z)=>{const[y,c]=D.base(x,z),[q,i]=near(x,z),r=W+SURF[t.sf[i]].sh+3.5;if(q<r+24){const k=1-smooth(r,r+24,q);return[mixN(y,t.Y[i]-.3,k),c]}return[y,c]};
 const clear=(x,z,m)=>near(x,z,1)[0]>W+m;
 const bx=t.bx;
 if(D.tod!=='bar'){const m=110,x0=bx[0]-m,x1=bx[1]+m,z0=Math.max(bx[2]-20,D.sea-60),z1=bx[3]+m,nx=Math.round((x1-x0)/3.6),nz=Math.round((z1-z0)/3.6),g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,C=new Float32Array(p.count*3),c=new T.Color;for(let i=0;i<p.count;i++){const x=mixN(x0,x1,p.getX(i)+.5),z=mixN(z0,z1,.5-p.getY(i)),[y,cc]=land(x,z);p.setXYZ(i,x,y,z);c.set(cc);const q=.93+.14*Math.abs(Math.sin(x*12.9+z*78.2)*43758%1);C[i*3]=c.r*q;C[i*3+1]=c.g*q;C[i*3+2]=c.b*q}g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();const gm_=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));gm_.receiveShadow=true;sc.add(gm_);
  /* ocean */
  const w=new T.Mesh(new T.PlaneGeometry(1800,900,1,1),new T.ShaderMaterial({uniforms:{t:{value:0},a:{value:new T.Color(d.sea[0])},b:{value:new T.Color(d.sea[1])},f:{value:new T.Color(d.sea[2])},sh:{value:D.sea},sx:{value:d.sun[0]}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`uniform float t,sh,sx;uniform vec3 a,b,f;varying vec3 w;void main(){float d=sh-w.z;vec3 c=mix(a,b,smoothstep(0.,90.,d));float r=length(w-cameraPosition);float n=sin(w.x*.5+sin(w.z*.42+t*.7)*1.6)*sin(w.z*.7+t+sin(w.x*.31)*1.4);float n2=sin(w.x*1.3+t*1.2+sin(w.z*.9))*sin(w.z*1.7-t*.8);c+=(n*.05+n2*.035)*exp(-r*.006);c+=smoothstep(.72,1.,n*n2*1.6)*.3*exp(-r*.008);float wob=sin(w.x*.09+t*.5)*1.6+sin(w.x*.23)*.8;for(int i=0;i<3;i++){float k=float(i);float l=d-wob-k*9.-4.*sin(t*.35+k*2.);c=mix(c,vec3(1.),smoothstep(1.5-k*.3,0.,abs(l))*(.85-k*.22));}vec3 v=normalize(w-cameraPosition);float g=pow(max(0.,dot(normalize(v.xz),normalize(vec2(sx,-1.2)))),60.);c+=f*g*.55*(.5+.5*n2);c=mix(c,f,smoothstep(120.,560.,r)*.85);gl_FragColor=vec4(c,1.);#include <colorspace_fragment>
}`.replace(';#include',';\n#include')}));w.rotation.x=-PI/2;w.position.set(0,SEA,-400);sc.add(w);anim.push(x=>w.material.uniforms.t.value=x)}
 t.land=land;
 /* road, one run per surface */
 const mats={};let a=0;const kb=Bin(),runs=[];while(a<N){let b=a;while(b<N&&t.sf[b]===t.sf[a])b++;runs.push([a,b,t.sf[a]]);a=b}
 for(const[a,b,k]of runs){mats[k]??=new T.MeshLambertMaterial({map:roadTex(k),side:T.DoubleSide});const S=SURF[k];sc.add(strip(t,a,b,-W,W,.02,.02,mats[k],16));const sm=mats['_'+k]??=new T.MeshLambertMaterial({color:SHC[k],side:T.DoubleSide});if(S.sh){sc.add(strip(t,a,b,-W-S.sh-5,-W,-.55,-.02,sm,8),strip(t,a,b,W,W+S.sh+5,-.02,-.55,sm,8))}else{sc.add(strip(t,a,b,-W-.5,-W+.01,-1,.0,sm,8),strip(t,a,b,W-.01,W+.5,0,-1,sm,8),strip(t,a,b,-W-.5,W+.5,-1,-1,sm,8))}
  for(let i=a;i<b;i+=3){const[c1,c2]=KERB[k];for(const s of[-1,1]){const p=pos3(t,i+1.5,s*(W+.15));kb.add(box(.5,S.open?.28:.14,2.9),(i/3|0)%2?c1:c2,p.x,t.Y[(i+1)%N]+.08,p.z,{ry:p.h})}}}
 const km=kb.mesh();sc.add(new T.Mesh(km.geometry,WMAT()));
 /* scenery is collected in squares so the phone only draws what is in view */
 const cells={},lit=Bin(),cell_=(x,z)=>cells[Math.floor(x/70)+'_'+Math.floor(z/70)]??=Bin();let CX=0,CZ=0,CY=0,CR=0;
 const at=(x,z,y,r=0)=>{CX=x;CZ=z;CY=y??land(x,z)[0];CR=r},mm=new T.Matrix4,A=(g,c,x=0,y=0,z=0,o={})=>{mm.makeRotationY(CR);mm.setPosition(CX,CY,CZ);cell_(CX,CZ).add(g,c,x,y,z,{...o,m:mm});return A},GL=(g,c,x=0,y=0,z=0,o={})=>{mm.makeRotationY(CR);mm.setPosition(CX,CY,CZ);lit.add(g,c,x,y,z,{...o,m:mm});return A};
 const H={t,sc,A,GL,at,land,clear,R,anim,W,near};
 /* start gate */
 {const p=pos3(t,0,0),g=new T.Group;g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;const b=Bin();for(const s of[-1,1]){b.add(cyl(.42,.5,8.4,10),'#7a4a22',s*(W+1.6),4,0).add(cyl(.62,.5,1,10),'#5c3217',s*(W+1.6),8,0);for(let k=0;k<5;k++)b.add(tor(.5,.1),['#ff5d8f','#ffd75e','#fff'][k%3],s*(W+1.6),1.6+k*1.3,0,{rx:PI/2})}b.add(box(W*2+4.6,2.3,.34),'#5c2a12',0,7.2,0);g.add(b.mesh());for(const s of[1,-1]){const q=new T.Mesh(new T.PlaneGeometry(W*2+2,2),new T.MeshBasicMaterial({map:canv(1024,160,(x,w,h)=>{x.fillStyle='#dc4a30';x.fillRect(0,0,w,h);for(let i=0;i<32;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#26130a':'#fffaf0';x.fillRect(i*32,j*12,32,12);x.fillRect(i*32,h-24+j*12,32,12)}x.fillStyle='#fff3da';x.textAlign='center';x.textBaseline='middle';x.font='92px Shrikhand,serif';x.fillText(s>0?'Dukes Kart':D.st,w/2,h/2+4,w-60)})}));q.position.set(0,7.2,s*-.19);if(s>0)q.rotation.y=PI;g.add(q)}sc.add(g);
  const ck=new T.Mesh(new T.PlaneGeometry(W*2,2.6),new T.MeshLambertMaterial({map:canv(256,48,x=>{for(let i=0;i<16;i++)for(let j=0;j<3;j++){x.fillStyle=(i+j)%2?'#1b1612':'#fffaf0';x.fillRect(i*16,j*16,16,16)}})}));ck.rotation.set(-PI/2,0,0);const cg=new T.Group;cg.add(ck);cg.position.set(p.x,p.y+.05,p.z);cg.rotation.y=p.h;sc.add(cg)}
 /* ramps and boost pads */
 t.ramps.forEach(r=>{const g=new T.BufferGeometry,P=[],I=[],U=[];for(let k=0;k<=9;k++){const s=r.s+k/9*(r.l-.05);for(const q of[-1,1]){const o=pos3(t,s,r.d+q*(r.w-.02),.05),b=Math.floor(s)%N;P.push(o.x,o.y,o.z,o.x,t.Y[b]-.1,o.z);U.push((q+1)/2,k/3,(q+1)/2,k/3)}if(k<9){const v=k*4;I.push(v,v+4,v+2,v+2,v+4,v+6, v+1,v,v+5,v,v+4,v+5, v+2,v+3,v+6,v+3,v+7,v+6)}}I.push(36,37,38,37,39,38);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,map:(()=>{const c=canv(128,128,x=>{x.fillStyle='#3aa6c4';x.fillRect(0,0,128,128);x.fillStyle='#fffaf0';for(let i=0;i<2;i++){x.beginPath();x.moveTo(14,54+i*64);x.lineTo(64,14+i*64);x.lineTo(114,54+i*64);x.lineTo(114,30+i*64);x.lineTo(64,-10+i*64);x.lineTo(14,30+i*64);x.fill()}});c.wrapT=T.RepeatWrapping;return c})()}));m.castShadow=true;sc.add(m)});
 const pt=canv(128,128,x=>{x.fillStyle='#ff8a2a';x.fillRect(0,0,128,128);x.fillStyle='#ffe98a';for(let i=0;i<2;i++){x.beginPath();x.moveTo(12,60+i*64);x.lineTo(64,16+i*64);x.lineTo(116,60+i*64);x.lineTo(116,34+i*64);x.lineTo(64,-10+i*64);x.lineTo(12,34+i*64);x.fill()}});pt.wrapT=T.RepeatWrapping;const pm=new T.MeshBasicMaterial({map:pt});t.pads.forEach(p=>{const g=new T.Group,m=new T.Mesh(new T.PlaneGeometry(3.6,5),pm);m.rotation.set(-PI/2,0,PI);const s2=pos3(t,p.s+2,p.d),s1=pos3(t,p.s-2,p.d);g.position.set(p.x,p.y+.09,p.z);g.rotation.set(-Math.atan2(s2.y-s1.y,4),p.h,0,'YXZ');g.add(m);sc.add(g)});anim.push(x=>pt.offset.y=-x*1.6%1);
 PROPS[D.k](H);
 for(const k in cells){const q=cells[k].mesh(),m=new T.Mesh(q.geometry,WMAT());m.castShadow=m.receiveShadow=true;sc.add(m)}
 if(lit){lit.add(box(.01,.01,.01),'#fff',0,-50,0);const q=lit.mesh();sc.add(new T.Mesh(q.geometry,new T.MeshBasicMaterial({vertexColors:true})))}
 return{sc,sky,sun:su,sp:d.sp,anim}}

/* ---------- things to drive past ---------- */
const GRN=['#2f8a55','#3a9a5f','#4aa868'];
function palm_(H,x,z,h,s=1){const{A,at,R}=H;at(x,z,undefined,R()*6);const ln=.5+R()*.9;for(let k=0;k<6;k++)A(cyl(.2,.26,1,7),k%2?'#9a6c44':'#86593a',Math.pow(k/6,2)*ln,h*(k+.5)/6-.1,0,{sy:h/6+.05,rz:-.05-k*.03,sx:s,sz:s});const X=ln*1.02,Y=h;for(let k=0;k<8;k++){const a=k/8*PI*2;for(let q=0;q<3;q++)A(box(1.3,.08,.75),GRN[(k+q)%3],X+Math.cos(a)*(.6+q*1.05)*s,Y+.25-q*q*.32,Math.sin(a)*(.6+q*1.05)*s,{ry:-a,rz:-.1-q*.36,sz:1-q*.25,sx:s})}for(let k=0;k<3;k++)A(sph(.26,7),'#5c3a1c',X+Math.cos(k*2)*.34,Y-.15,Math.sin(k*2)*.34)}
function umb_(H,x,z,c){const{A,at,R}=H;at(x,z,undefined,R()*6);A(cyl(.07,.07,3.2,6),'#fffaf0',0,1.6,0,{rz:.12});for(let k=0;k<8;k++)A(gm('uw',()=>new T.ConeGeometry(2.1,.9,3,1,false,0,PI/4)),k%2?c:'#fffaf0',-.38,3.2,0,{ry:k*PI/4,rz:0});A(box(1,.06,2.1),c,1.5,.12,0);A(box(1,.07,1.5),'#fffaf0',-1.6,.35,.2)}
function torch_(H,x,z,y){const{A,GL,at,sc}=H;at(x,z,y);A(cyl(.09,.12,3.1,6),'#6b3a1c',0,1.5,0);A(cyl(.26,.14,.5,8),'#3a2013',0,3.1,0);GL(cone(.24,.95,7),'#ffb13a',0,3.75,0);GL(cone(.13,.6,6),'#fff0a0',0,3.62,.1)}
function house_(H,x,z,r,c,w=8,h=4.5,l=7){const{A,GL,at}=H;at(x,z,undefined,r);A(box(1,1,1),c,0,h/2-.5,0,{sx:w,sy:h+1,sz:l});A(box(1,1,1),'#fffaf0',0,h+.05,0,{sx:w+.6,sy:.35,sz:l+.6});A(box(1,1,1),'#26495a',0,h*.56,l/2+.03,{sx:w*.62,sy:h*.34,sz:.1});A(box(1,1,1),'#5c2a12',w*.36,1.1,l/2+.05,{sx:1.1,sy:2.3,sz:.12});A(box(1,1,1),'#26495a',w/2+.03,h*.56,0,{sx:.1,sy:h*.34,sz:l*.5});A(box(1,1,1),'#26495a',-w/2-.03,h*.56,0,{sx:.1,sy:h*.34,sz:l*.5})}
function carB(b,c){b.add(box(1,.42,2),c,0,.42,0,{s:1.75}).add(box(.86,.38,1.05),'#26323a',0,1.3,-.14,{s:1.75}).add(box(.88,.07,.95),c,0,1.68,-.14,{s:1.75});for(const s of[-1,1]){for(const e of[-1.08,1.08])b.add(cyl(.36,.36,.26,12),'#17181b',s*.84,.37,e,{rz:PI/2});b.add(box(.4,.2,.06),'#fff6cf',s*.56,.82,1.76).add(box(.4,.18,.06),'#dc2f2a',s*.56,.82,-1.76)}return b}
const CARC=['#dc4a30','#3aa6c4','#f4b73a','#fffaf0','#2f8a55','#4a4f8a'];
function parked(H,x,z,r,c){const{A,at}=H;at(x,z,undefined,r);carB({add(g,cc,x,y,z,o){A(g,cc,x,y,z,o);return this}},c)}
function sign_(H,u,d,w,h,y,bg,txt,o={}){const p=pos3(H.t,H.t.uS(u),d),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide,map:canv(1024,Math.round(1024*h/w),(x,W,Hh)=>{x.fillStyle=bg;x.fillRect(0,0,W,Hh);x.strokeStyle='#f4b73a';x.lineWidth=16;x.strokeRect(12,12,W-24,Hh-24);x.fillStyle=o.c||'#fcf3dd';x.textAlign='center';x.textBaseline='middle';const L=txt.split('|');x.font=`${Math.min(Hh/L.length*.66,200)}px Shrikhand,serif`;L.forEach((l,i)=>x.fillText(l,W/2,Hh*(i+.5)/L.length+6,W-70))})}));const gy=o.y0??H.land(p.x,p.z)[0];m.position.set(p.x,gy+y,p.z);m.rotation.y=p.h+PI+(o.r||0);H.sc.add(m);if(!o.np){H.at(p.x,p.z,gy,p.h+(o.r||0));for(const s of[-1,1])H.A(cyl(.14,.14,1,7),'#6b3a1c',s*w*.4,(y+h/2)/2,.12,{sy:y+h/2});H.A(box(1,1,.12),'#3a2013',0,y,.1,{sx:w+.3,sy:h+.3})}}
/* rows of arrows on the outside of tight bends */
function bends(H){const{t,A,at,W}=H;let run=0;for(let i=0;i<t.N;i+=5){const a=(i+10)%t.N,cr=t.TX[i]*t.TZ[a]-t.TZ[i]*t.TX[a];if(Math.abs(cr)>.42&&!SURF[t.sf[i]].open&&t.sf[i]!=='r'){if(run++%2)continue;const s=cr>0?-1:1,p=pos3(t,i,s*-1*-(W+SURF[t.sf[i]].sh+.8)),o=pos3(t,i,-s*(W+SURF[t.sf[i]].sh+.8)),q=cr>0?o:p,side=cr>0?1:-1;const e=pos3(t,i,side*(W+SURF[t.sf[i]].sh+.9));at(e.x,e.z,t.Y[i]-.3,e.h);A(box(3.4,1.5,.2),'#dc4a30',0,1.15,0);for(let k=-1;k<2;k++)for(const v of[-1,1])A(box(.75,.26,.08),'#fffaf0',k*1.05,1.15+v*.22,-.14,{rz:v*side*.72})}else run=0}}
const scatter=(H,n,f,x0,x1,z0,z1,m)=>{let k=0,g=0;while(k<n&&g++<n*9){const x=mixN(x0,x1,H.R()),z=mixN(z0,z1,H.R());if(H.clear(x,z,m)){f(x,z,k);k++}}};
const BC=['#dc4a30','#3aa6c4','#f4b73a','#d84f86','#2f8a55','#ff8a2a'];
/* piles of boxes, people watching: a few cheering crew near the start */
function crowd(H,u0,u1,d,n){const{t,A,at,R}=H;for(let k=0;k<n;k++){const p=pos3(t,mixN(t.uS(u0),t.uS(u1),k/n),d+(k%2)*1.6*Math.sign(d));at(p.x,p.z,H.land(p.x,p.z)[0]+.1,p.h+(d>0?PI/2:-PI/2)+R()*.4);const c=BC[Math.floor(R()*6)],s=['#f1c9a5','#c98f62','#8a5a3a'][Math.floor(R()*3)];A(cap(.34,.7),c,0,1.05,0);A(cap(.16,.5),'#d8c39a',-.17,.4,0);A(cap(.16,.5),'#d8c39a',.17,.4,0);A(sph(.38,10),s,0,2,0);A(part(.4,0,1.5),['#2b1c14','#6b4423','#d9b26a'][Math.floor(R()*3)],0,2.05,-.03,{rx:-.3});for(const q of[-1,1])A(cap(.1,.6),s,q*.5,1.9,0,{rz:-q*.5})}}
const PROPS={
malibu(H){const{t,A,GL,at,R,sc,W,anim}=H;bends(H);crowd(H,.2,1,-(W+6),16);crowd(H,30.6,31.6,W+5.5,10);
 /* palms along the highway */
 for(let u=.2;u<4;u+=.28){const p=pos3(t,t.uS(u),W+7.5);palm_(H,p.x,p.z,8+R()*3)}for(const u of[26.3,27.4,28.5]){const p=pos3(t,t.uS(u),W+5);palm_(H,p.x,p.z,7)}
 /* canyon: trees, rocks and hillside houses */
 scatter(H,120,(x,z,k)=>{at(x,z);if(k%3){const s=.8+R()*1.3;A(cyl(.3,.4,2,6),'#6b4a2c',0,.8*s,0,{s});A(sph(1.6,9),['#5f7d3f','#6f8c46','#4f6f3a'][k%3],0,2.9*s,0,{sx:s*1.2,sy:s*.85,sz:s});A(sph(1.1,8),'#7f9a4f',.9*s,2.3*s,.3,{s})}else A(sph(1.2,6),'#a08a72',0,.2,0,{sx:1+R()*1.5,sy:.8+R(),sz:1+R()})},-240,240,45,190,9);
 scatter(H,15,(x,z,k)=>house_(H,x,z,PI+R()*.5-.25,['#fff3da','#e9d2a4','#cfe3e6','#f0c8a8'][k%4],9+R()*5,4.5+R()*2,8),-200,200,52,170,15);
 /* beach houses and umbrellas */
 scatter(H,20,(x,z)=>umb_(H,x,z,BC[Math.floor(R()*6)]),-210,170,-58,-40,10);scatter(H,9,(x,z)=>palm_(H,x,z,6+R()*2),-180,170,-30,-16,7);
 /* parking lot between the highway and the front door */
 for(let x=-52;x<56;x+=3.6)if(R()<.85)parked(H,x,7,R()<.5?0:PI,CARC[Math.floor(R()*6)]);
 /* the restaurant: you drive in the west door and out to the deck */
 const a=t.uS(18.75),b=t.uS(20.55);for(let s=a;s<b;s+=6){const p=pos3(t,s+3,0);at(p.x,p.z,t.Y[s+3],p.h);for(const q of[-1,1]){const e=q*(W+9);A(box(.5,8,6.4),'#e9d2a4',e,4,0);A(box(.56,1.2,6.4),'#8a4a22',e,.6,0);A(box(.6,3.2,4.4),'#9fe0ea',e,4,0);A(box(.66,3.3,.25),'#5c2a12',e,4,0);A(cyl(.35,.35,8,8),'#7a4a22',q*(W+1.9),4,-3)}
   A(box(W*2+19,.4,6.5),'#8a5a34',0,8.1,0);for(let k=-2;k<3;k++)A(box(.35,.5,6.5),'#5c2a12',k*5.4,7.75,0);for(const q of[-1,1])A(box(12,.3,6.6),'#9a683e',q*7.5,10.2,0,{rz:-q*.42});
   if((s-a)/6%2<1){for(const q of[-1,1]){const x=q*(W+5.2);A(cyl(1.2,1.2,.12,14),'#a8612c',x,1.25,0);A(cyl(.12,.3,1.2,8),'#3a2013',x,.6,0);A(cyl(.13,.1,.4,8),'#ff8a2a',x+.4,1.5,.2);A(cyl(.13,.1,.4,8),'#4fd0ee',x-.4,1.5,-.2);for(const z of[-1.9,1.9]){A(box(.9,.12,.9),'#dc4a30',x,.75,z);A(box(.9,1,.12),'#dc4a30',x,1.3,z*1.22);A(cyl(.06,.06,.7,5),'#3a2013',x,.35,z)}}}else{GL(sph(.42,12),'#ffdf9a',-4,6.9,0);GL(sph(.42,12),'#ffdf9a',4,6.9,0);A(cyl(.03,.03,1,4),'#26130a',-4,7.5,0);A(cyl(.03,.03,1,4),'#26130a',4,7.5,0)}}
 /* the bar against the sea side wall */
 {const s=t.uS(19.6),p=pos3(t,s,-(W+5));at(p.x,p.z,t.Y[s],p.h);A(box(2,1.9,17),'#a8612c',.6,.95,0);A(box(2.5,.16,17.6),'#f0c27a',.6,1.95,0);A(box(.5,4,15),'#5c2a12',-2.6,3,0);for(let k=0;k<26;k++)A(cyl(.13,.16,.8,7),['#2f8a55','#ffcf4a','#dc4a30','#4fd0ee','#fffaf0'][k%5],-2.1,2.4+(k%2)*1.4,-7+k*.54);for(let k=0;k<7;k++)A(cyl(.35,.35,.16,10),'#dc4a30',2.7,1.2,-7+k*2.3)}
 sign_(H,18.72,0,15,3,9.2,'#5c2a12','Duke\'s Malibu',{np:1,y0:.8,r:0});
 {const p=pos3(t,t.uS(27),W+13);at(p.x,p.z,.5,0)}
 sign_(H,1.05,W+8.5,11,4.4,4.2,'#5c2a12','Duke\'s|next left');
 for(let u=20.9;u<22;u+=.3)for(const q of[-1,1]){const p=pos3(t,t.uS(u),q*(W+2.6));torch_(H,p.x,p.z,p.y)}
 /* mountains across the back */
 for(let i=0;i<16;i++){at(-380+i*50,250+((i*37)%50),0);A(sph(1,10),['#8a6f8f','#a07f8c','#7d6a86'][i%3],0,0,0,{sx:52,sy:42+(i*23)%34,sz:40})}
 /* surfers out front */
 surfers(H,-90)},
hb(H){const{t,A,GL,at,R,sc,W,anim}=H;bends(H);crowd(H,.1,.9,W+6,14);crowd(H,.1,.9,-(W+6),14);
 /* pier legs and lamp posts */
 for(let i=0;i<t.N;i+=9)if(t.sf[i]==='p'){for(const q of[-1,1]){const p=pos3(t,i,q*(W-1));at(p.x,p.z,t.Y[i]-1);A(cyl(.45,.5,1,7),'#7a5c40',0,-5,0,{sy:10})}if(i%27===0)for(const q of[-1,1]){const p=pos3(t,i,q*(W+.9));at(p.x,p.z,t.Y[i],p.h);A(cyl(.1,.14,4.6,6),'#e9eef0',0,2,0);GL(sph(.36,8),'#fff6d0',0,4.5,0)}}
 /* diner at the end of the pier, in the middle of the loop */
 at(33,-196,5.9,.1);A(cyl(13,13,1,20),'#9b784f',0,-.5,0);A(cyl(.9,.9,14,8),'#7a5c40',7,-7,5);A(cyl(.9,.9,14,8),'#7a5c40',-7,-7,-5);A(cyl(8,8,4.6,8),'#fff3da',0,2.3,0);A(cyl(8.1,8.1,1.7,8),'#3aa6c4',0,2.9,0);A(cone(10,4.4,8),'#dc4a30',0,6.8,0);A(cone(4,2.4,8),'#fff3da',0,9.4,0);
 /* town */
 const col=['#ffd9a8','#9ad6d2','#ffb3a0','#fff3da','#b9d98a','#f4c95a'];for(let u=16.2;u<31.6;u+=.34)for(const q of[-1,1]){const p=pos3(t,t.uS(u),q*(W+17));if(H.near(p.x,p.z,1)[0]>W+15.5&&p.z>24&&R()<.8){const h=5+R()*5;house_(H,p.x,p.z,p.h+(q>0?-PI/2:PI/2)*-1+PI,col[Math.floor(R()*6)],9+R()*3,h,8);if(R()<.6)for(let k=0;k<6;k++)A(box(1.5,.12,1.7),k%2?'#fffaf0':BC[Math.floor(u*3)%6],-3.8+k*1.5,3,4.9,{rx:.35})}}
 for(let u=0;u<1.9;u+=.3)for(const q of[-1,1]){const p=pos3(t,t.uS(u),q*(W+7));palm_(H,p.x,p.z,9+R()*2)}for(let u=16.5;u<31;u+=.7){const p=pos3(t,t.uS(u),(u*10%2<1?1:-1)*(W+6.5));if(H.clear(p.x,p.z,5)&&p.z>10)palm_(H,p.x,p.z,8+R()*3)}
 scatter(H,46,(x,z)=>umb_(H,x,z,BC[Math.floor(R()*6)]),-200,230,-34,10,10);
 /* lifeguard towers */
 for(const[x,z]of[[95,-36],[-60,-34],[165,18]])if(H.clear(x,z,5)){at(x,z,undefined,PI);for(const a of[-1.4,1.4])for(const b of[-1.4,1.4])A(cyl(.15,.15,3.4,6),'#fffaf0',a,1.4,b);A(box(4,.25,4),'#fffaf0',0,3,0);A(box(3,2.3,3),'#3aa6c4',0,4.2,0);A(box(3.8,.25,3.8),'#dc4a30',0,5.5,0);A(box(2,.9,.1),'#26323a',0,4.5,1.55)}
 at(24,-70,2.6,.2);A(box(.1,.1,.1),'#fff',0,0,0);/* boats */
 for(const[x,z,r]of[[-60,-120,.5],[110,-130,2],[-90,-190,1.2],[140,-210,4]]){at(x,z,SEA,r);A(sph(1,10),'#fffaf0',0,.3,0,{sx:2.4,sy:1.1,sz:6});A(box(3.4,.2,8),'#a8612c',0,1.1,0);A(cyl(.14,.14,11,6),'#e9eef0',0,6,0);A(gm('sail',()=>new T.ConeGeometry(3.4,9,3)),BC[Math.floor(r*2)%6],0,7,-1.5,{sx:.06})}
 sign_(H,1.6,0,15,2.6,9,'#0f5f7d','Huntington Beach Pier',{y0:3.5,np:0});surfers(H,-100)},
waikiki(H){const{t,A,GL,at,R,sc,W,anim}=H;bends(H);crowd(H,.1,.9,W+8,16);crowd(H,23.9,24.9,W+8,10);
 for(let i=0;i<t.N;i+=16)if(!SURF[t.sf[i]].open)for(const q of[-1,1]){const p=pos3(t,i,q*(W+SURF[t.sf[i]].sh*.5+1));torch_(H,p.x,p.z,t.Y[i]-.2)}
 scatter(H,70,(x,z)=>palm_(H,x,z,6+R()*4),-215,210,8,230,9);
 scatter(H,60,(x,z,k)=>{at(x,z);A(sph(1.3,7),GRN[k%3],0,.4,0,{sx:1+R(),sy:.8,sz:1+R()});A(sph(.3,6),BC[k%6],.5,1.3,.5)},-200,210,14,230,9);
 /* lava: a glowing crater, rivers running down and a pool under the bridges */
 const lt=canv(128,128,x=>{x.fillStyle='#ff5a14';x.fillRect(0,0,128,128);for(let i=0;i<60;i++){x.fillStyle=i%2?'#ffb03a':'#d23208';x.beginPath();x.ellipse(rnd(128),rnd(128),6+rnd(14),4+rnd(8),rnd(6),0,7);x.fill()}});lt.wrapS=lt.wrapT=T.RepeatWrapping;const lm=new T.MeshBasicMaterial({map:lt,toneMapped:false});anim.push(x=>{lt.offset.set(Math.sin(x*.2)*.2,x*.05)});
 const pool=(x,y,z,r)=>{const g=new T.CircleGeometry(r,36);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*r/7,u.getY(i)*r/7);const m=new T.Mesh(g,lm);m.rotation.x=-PI/2;m.position.set(x,y,z);sc.add(m)};pool(57,48,99,13);
 for(const[u0,u1]of[[11.9,14],[16.9,19]]){for(let u=u0;u<=u1;u+=.5){const p=pos3(t,t.uS(u),0),g=H.land(p.x,p.z)[0];pool(p.x,Math.max(g+.5,t.Y[t.uS(u)]-7),p.z,17)}}
 const gl=new T.PointLight('#ff6a1a',900,90);gl.position.set(57,58,99);sc.add(gl);
 const smk=canv(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#ffb08a88');g.addColorStop(1,'#ffb08a00');x.fillStyle=g;x.fillRect(0,0,64,64)}),sm=[...Array(9)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:smk,transparent:true,depthWrite:false}));sc.add(s);s.k=i/9;return s});anim.push(x=>sm.forEach(s=>{const k=(x*.07+s.k)%1;s.position.set(57+k*26,50+k*60,99-k*10);s.scale.setScalar(12+k*40);s.material.opacity=Math.sin(k*PI)*.8}));
 for(let i=0;i<t.N;i+=8)if(t.sf[i]==='L')for(const q of[-1,1]){const p=pos3(t,i,q*(W-.5));at(p.x,p.z,t.Y[i]-1);A(cyl(.8,1.2,1,6),'#3a3442',0,-5,0,{sy:10})}
 /* luau stage, huts, canoes, Diamond Head */
 for(const[x,z]of[[30,24],[-30,24],[-90,30],[98,26]])if(H.clear(x,z,6)){at(x,z,undefined,PI);A(box(9,.5,7),'#8a5a34',0,.4,0);for(const a of[-4,4])for(const b of[-3,3])A(cyl(.2,.2,4.4,6),'#6b3a1c',a,2.5,b);A(cone(7.4,3.4,4),'#c9a04a',0,6,0,{ry:PI/4});A(cone(4.4,2.2,4),'#e0b85c',0,7.3,0,{ry:PI/4});GL(sph(.3,8),'#ffe08a',-2.5,3.9,2);GL(sph(.3,8),'#ffe08a',2.5,3.9,2);A(box(7,1.3,1),'#a8612c',0,1.2,2.4);A(box(7.4,.15,1.4),'#f0c27a',0,1.9,2.4)}
 for(const[x,z,r]of[[40,-17,.4],[-20,-18,2.7],[85,-24,.2],[-70,-17,1.9]])if(H.clear(x,z,4)){at(x,z,undefined,r);A(sph(1,10),'#8a3a1c',0,.5,0,{sx:.8,sy:.7,sz:6});A(sph(1,8),'#f4b73a',2.6,.3,0,{sx:.25,sy:.25,sz:3.6});for(const q of[-1.6,1.6])A(cyl(.08,.08,2.7,5),'#6b3a1c',1.3,.8,q,{rz:PI/2})}
 for(let i=0;i<7;i++){at(260+i*26,-40+i*16,0);A(sph(1,10),i%2?'#22264e':'#2a2c58',0,0,0,{sx:34,sy:30+Math.sin(i*.9)*26,sz:30})}for(let i=0;i<12;i++){at(-330+i*62,330,0);A(sph(1,10),'#1f2a4c',0,0,0,{sx:60,sy:60+(i*31)%40,sz:40})}
 /* hotel skyline with lit windows */
 for(let i=0;i<9;i++){const x=-372+i*17,z=60+(i*29)%70,h=26+(i*17)%34;at(x,z,0);A(box(1,1,1),'#3a3f6e',0,h/2,0,{sx:12,sy:h,sz:12});for(let a=0;a<h/3-1;a++)for(let b=0;b<4;b++)if(R()<.6)GL(box(.15,1.4,1.6),R()<.5?'#ffdf9a':'#ffc36a',6.05,2.5+a*3,-4.2+b*2.8)}
 sign_(H,24.35,-(W+10),11,4.4,4.2,'#3a1c52','Luau tonight|Aloha Friday')},
bar(H){const{t,A,GL,at,R,sc,W,anim}=H;
 /* the bar itself, polished wood, with the room far below */
 const wt=canv(1024,512,(x,w,h)=>{const C=['#96501f','#a35a26','#8b481b','#ad6430'];for(let i=0;i<8;i++){x.fillStyle=C[i%4];x.fillRect(0,i*64,w,64);x.fillStyle='#00000040';x.fillRect(0,i*64,w,2);for(let k=0;k<40;k++){x.fillStyle=k%2?'#00000014':'#ffffff10';x.fillRect(rnd(w),i*64+rnd(62),80+rnd(200),1+rnd(2))}}});wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(3,2);const top=new T.Mesh(new T.BoxGeometry(372,7,176),new T.MeshStandardMaterial({map:wt,roughness:.32}));top.position.set(-2,-3.62,0);top.receiveShadow=true;sc.add(top);
 const fl=new T.Mesh(new T.PlaneGeometry(1600,1600),new T.MeshLambertMaterial({color:'#4a2a18'}));fl.rotation.x=-PI/2;fl.position.y=-150;sc.add(fl);
 /* back bar shelves of giant bottles */
 at(0,-190,0);A(box(520,300,10),'#3a1c0e',0,40,-24);for(const y of[-20,62,140])A(box(500,6,40),'#7a4320',0,y,-4);
 const BOT=['#2f8a55','#ffcf4a','#dc4a30','#4fb8d8','#f3ead6','#b5652e','#7a3f9a','#1f6f8a'];const bottle=(x,z,y,s,c,lab)=>{at(x,z,y,R()*.6-.3);A(cyl(7,7,26,18),c,0,13*s,0,{s});A(part(7,0,HPI),c,0,26*s,0,{s});A(cyl(2.3,2.7,13,12),c,0,35*s,0,{s});A(cyl(2.7,2.7,3.4,12),'#26130a',0,42*s,0,{s});A(cyl(7.15,7.15,11,18),'#fff3da',0,13*s,0,{s});A(cyl(7.25,7.25,2.4,18),lab,0,15*s,0,{s})};
 for(let k=0;k<22;k++)for(const y of[-17,65])bottle(-225+k*21.5,-194,y,1.25+(k%3)*.12,BOT[(k*3+(y>0?2:0))%8],BC[k%6]);
 /* clutter on the bar, kept off the road */
 const ok=(x,z,m)=>H.clear(x,z,m);
 for(const[x,z,c,l]of[[92,14,'#2f8a55','#dc4a30'],[66,8,'#b5652e','#3aa6c4'],[-96,-4,'#4fb8d8','#f4b73a'],[-104,18,'#dc4a30','#2f8a55'],[100,-4,'#ffcf4a','#7a3f9a']])if(ok(x,z,9))bottle(x,z,0,.95,c,l);
 const tum=(x,z,c,s=1)=>{at(x,z,0,R()*6);const g=new T.Group,gls=new T.Mesh(new T.CylinderGeometry(6*s,5*s,13*s,22,1,true),new T.MeshStandardMaterial({color:'#dff6ff',transparent:true,opacity:.28,roughness:.05,side:T.DoubleSide,depthWrite:false}));gls.position.set(x,6.5*s,z);sc.add(gls);A(cyl(5.3,4.8,9,20),c,0,4.8*s,0,{s});A(cyl(5,5,.8,20),'#dff6ff',0,.4*s,0,{s});for(let k=0;k<3;k++)A(box(2.6,2.6,2.6),'#e9fbff',Math.cos(k*2)*2.2*s,9.2*s,Math.sin(k*2)*2.2*s,{s,ry:k,rx:k*.4});A(cyl(.4,.4,17,8),'#dc4a30',2*s,11*s,0,{s,rz:-.3});A(cyl(3.6,3.6,.7,20),'#ffb13a',-4.6*s,13*s,0,{s,rz:HPI,ry:.4});A(cone(4,2.4,10),'#ff6fa8',-1*s,16*s,3*s,{s,rz:.3})};
 tum(70,24,'#ff8a2a');tum(30,26,'#dc4a30',.9);tum(-84,18,'#ffd04a');tum(4,-50,'#4fd0ee',.9);tum(-14,-36,'#ff6fa8',.8);tum(158,-58,'#ff8a2a',1.1);tum(-160,58,'#dc4a30',1.1);tum(158,62,'#7fe08a');tum(-165,-62,'#ffd04a');
 const fruit=(x,z,c,i,s=1)=>{if(!ok(x,z,5))return;at(x,z,0,R()*6);A(cyl(4,4,1,22),c,0,.5*s,0,{s});A(cyl(3.4,3.4,1.05,22),i,0,.52*s,0,{s});for(let k=0;k<4;k++)A(box(6.6,1.1,.25),'#fffbe6',0,.54*s,0,{s,ry:k*PI/4})};scatter(H,26,(x,z,k)=>fruit(x,z,['#4aa83a','#ffb01f','#ffd83a'][k%3],['#b9e86a','#ffcf6a','#fff08a'][k%3],.7+R()*.6),-165,165,-72,72,8);
 scatter(H,18,(x,z,k)=>{at(x,z,0,R()*6);A(sph(1.6,12),'#b0162c',0,1.5,0);A(cyl(.12,.12,4,5),'#5c7a2a',.5,4,0,{rz:-.3})},-165,165,-72,72,8);
 scatter(H,14,(x,z,k)=>{at(x,z,0,R()*6);A(box(12,.16,12),['#fffaf0','#cdeaf0','#ffd9c9'][k%3],0,.06,0);A(box(12,.16,12),['#fffaf0','#cdeaf0','#ffd9c9'][k%3],.6,.14,.4,{ry:.25})},-165,165,-74,74,10);
 /* straws and coasters as barriers on the bends */
 for(let i=0;i<t.N;i+=9)if(t.sf[i]==='b'){const a=(i+10)%t.N,cr=t.TX[i]*t.TZ[a]-t.TZ[i]*t.TX[a];if(Math.abs(cr)>.3){const p=pos3(t,i,Math.sign(cr)*(W+5));at(p.x,p.z,0,p.h);A(cyl(.7,.7,8.6,10),BC[(i/9|0)%6],0,.8,0,{rx:HPI});A(cyl(.7,.7,8.6,10),'#fffaf0',Math.sign(cr)*1.2,.8,0,{rx:HPI})}}
 /* stacked plates and menus holding up the high road */
 for(let i=0;i<t.N;i+=17)if(t.sf[i]==='B'&&t.Y[i]>1.6){const n=Math.floor((t.Y[i]-1)/.9);at(t.X[i],t.Z[i],0);for(let k=0;k<n;k++)A(cyl(5.2,3.6,.7,20),k%2?'#fffaf0':'#3aa6c4',0,.45+k*.9,0)}
 /* tip jar, napkin holder, phone */
 at(-2,78,0);A(cyl(8,7,1,20),'#dff6ff',0,.5,0);for(let k=0;k<16;k++)A(box(7,.3,3.2),k%2?'#4fb06f':'#7fce92',Math.cos(k*2.4)*2.4,1+k*.7,Math.sin(k*2.4)*2.4,{ry:k*1.3,rx:.2});const jr=new T.Mesh(new T.CylinderGeometry(8,7,18,24,1,true),new T.MeshStandardMaterial({color:'#dff6ff',transparent:true,opacity:.26,roughness:.05,side:T.DoubleSide,depthWrite:false}));jr.position.set(-2,9,78);sc.add(jr);
 for(let k=0;k<9;k++){const x=-180+k*45;at(x,150,-150);A(cyl(16,16,7,20),'#dc4a30',0,104,0);A(cyl(3,3,104,8),'#3a2013',0,52,0)}
 for(let k=0;k<6;k++){at(-170+k*68,10+((k*31)%40),100);GL(sph(7,14),'#ffdf9a',0,0,0);A(cone(13,10,18),'#8a5a34',0,7,0);A(cyl(.5,.5,80,5),'#26130a',0,50,0)}
 sign_(H,.55,-(W+9),15,5.6,6,'#5c2a12','Happy hour|2 inches or less')}};
function surfers(H,z){const list=[];for(let i=0;i<3;i++){const u=mkChar([CREW.findIndex(c=>c.full==='Aidan'),CREW.findIndex(c=>c.full==='Dylan'),0][i]>=0?[CREW.findIndex(c=>c.full==='Aidan'),CREW.findIndex(c=>c.full==='Dylan'),0][i]:i);u.g.add(Bin().add(sph(.3),'#fffaf0',0,-.02,0,{sz:3.2,sy:.2}).add(box(.05,.03,1.7),BC[i],0,.05,0).mesh());u.g.scale.setScalar(2.4);H.sc.add(u.g);list.push(u)}H.anim.push(t=>list.forEach((u,i)=>{const k=(t*.03+i*.37)%1,x=(k*2-1)*210*(i%2?1:-1);u.g.position.set(x,SEA+.5+Math.sin(t*2+i)*.3,z-i*16+Math.sin(t*.5+i)*5);u.g.rotation.y=(i%2?1:-1)*PI/2;pose(u,t,'surf')}))}
