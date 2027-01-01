'use strict';
/* Dukes Royale: the maps. Everyone is two inches tall, so furniture is scenery you can climb.
   Every solid thing is a box, a cylinder or a ramp, so walking, shooting and the bots all read the same list. Ocean is at negative z. */
const MAPS=[
{k:'malibu',n:'Duke\'s Malibu',st:'Best for 8 to 12',blurb:'The whole property: bar, dining room, kitchen, patio, parking lot and beach.',b:[-200,200,-150,150],tod:'patio',mus:'tropical-quest',top:78,R0:265,wave:1,
 rooms:[['Patio',-200,-75,-95,40,'#a9b39a'],['Barefoot Bar',-75,45,-95,40,'#c0703a'],['Dining Room',45,200,-95,30,'#b98a54'],['Kitchen',45,200,30,100,'#dbe3e0'],['Parking Lot',-200,45,40,150,'#77777f'],['Valet',45,200,100,150,'#77777f'],['Beach',-200,200,-150,-95,'#f0d49a']],
 fin:[[-10,-14],[85,-12],[155,-62],[-145,-28],[-95,96],[120,62]],hills:[[-10,14,11],[120,-38,11],[-141,-26,11],[-60,80,11],[115,80,11]]},
{k:'bar',n:'Last Call',st:'Best for 2 to 6',blurb:'On top of the bar itself. Do not fall off.',b:[-150,150,-60,60],tod:'bar',mus:'happy-vibes',top:52,R0:170,quick:1,
 rooms:[['Bar top',-130,130,-42,42,'#a35a2c']],fin:[[0,0],[-60,6],[62,-4]],hills:[[-60,4,9],[24,20,9],[100,8,9],[-10,-18,9]]}];
/* parts of the real restaurant for smaller groups: same place, with the edges roped off */
{const A=MAPS[0],cut=(n,st,blurb,b,go,fin,hills,x)=>({...A,n,st,blurb,b,go,fin,hills,cut:1,quick:1,wave:0,...x});MAPS.splice(1,0,
 cut('Bar and Patio','Best for 4 to 10','The Barefoot Bar and the patio, door to door.',[-199,44,-94,39],[-10,20],[[-10,-14],[-60,10],[-141,-26]],[[-10,16,10],[-141,-26,11],[-62,12,10],[-112,6,10],[18,-50,11]]),
 cut('Barefoot Bar','Best for 2 to 5','Just the bar. Nowhere to hide.',[-74,44,-94,39],[-10,20],[[-10,-14],[0,10]],[[-10,16,10],[18,-50,11],[-20,-50,10],[-58,24,10]]),
 cut('Dining and Kitchen','Best for 4 to 10','Run the food or get run over. Two doors join the rooms.',[46,199,-94,99],[120,-38],[[120,-38],[85,-12],[120,62]],[[120,-38,11],[78,30,9],[120,78,10],[158,-10,11],[85,-65,11]]),
 cut('Parking Lot','Best for 4 to 10','Cars, kegs and two golf carts.',[-199,44,41,149],[-20,56],[[-95,96],[-20,60]],[[-60,60,10],[-112,120,11],[-18,120,10],[20,84,10]]))}
const H1=2.1,RAD=.6,STEP=1.4;
function mkMap(mi){
 const D=MAPS[mi],SO=[],HASH=new Map,pads=[],chests=[],carts=[],haz=[],sc=new T.Scene,R=rng(mi*91+7),cells={},anim=[],sk=SKY[D.tod];let CMx=new T.Matrix4,cx=0,cz=0,glo=Bin();
 const M={D,mi,SO,HASH,pads,chests,carts,haz,sc,anim,stamp:0};
 const key=(i,j)=>i*4096+j,put=s=>{const q=1.6;for(let i=Math.floor((s.x0-q)/16);i<=Math.floor((s.x1+q)/16);i++)for(let j=Math.floor((s.z0-q)/16);j<=Math.floor((s.z1+q)/16);j++){const k=key(i,j);let l=HASH.get(k);if(!l)HASH.set(k,l=[]);l.push(s)}return s};
 M.cell=(x,z)=>HASH.get(key(Math.floor(x/16),Math.floor(z/16)))||NONE;M.cellI=(i,j)=>HASH.get(key(i,j))||NONE;
 M.add=s=>{SO.push(s);return put(s)};M.del=s=>{for(const l of HASH.values()){const i=l.indexOf(s);if(i>=0)l.splice(i,1)}const i=SO.indexOf(s);if(i>=0)SO.splice(i,1)};
 M.ground=D.k==='malibu'?(x,z)=>z>-95?0:z>-108?-4*smooth(-95,-108,z)*1:z>-136?-4:-4-(-136-z)*.35:()=>-400;
 const sBox=(x0,x1,y0,y1,z0,z1,o)=>M.add({t:0,x0,x1,y0,y1,z0,z1,...o}),sCyl=(x,z,r,y0,y1,o)=>M.add({t:1,x,z,r,x0:x-r,x1:x+r,z0:z-r,z1:z+r,y0,y1,...o}),sRamp=(x0,x1,z0,z1,y0,y1,d,o)=>M.add({t:2,x0,x1,z0,z1,y0,y1,d,...o});
 /* pictures: grouped in tiles so the ones behind you are skipped */
 const at=(x,z,y=0,r=0,k=1)=>{cx=x;cz=z;CMx=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,r,0)),new T.Vector3(k,k,k))},A=(g,c,x=0,y=0,z=0,o={})=>{(cells[Math.floor(cx/100)+'_'+Math.floor(cz/100)]??=Bin()).add(g,c,x,y,z,{...o,m:CMx})},GL=(g,c,x=0,y=0,z=0,o={})=>glo.add(g,c,x,y,z,{...o,m:CMx});
 const H={sc,R,A,GL,anim,used:[],clear:()=>true,sy:-9,W:0,at:(x,z,y,r)=>at(x,z,y,r,H.k),k:1};
 const B=(x,z,y,w,h,d,c,o={})=>{at(x,z,y);A(B1(),c,0,h/2,0,{sx:w,sy:h,sz:d});if(!o.ghost)sBox(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,o)},C=(x,z,y,r,h,c,o={})=>{at(x,z,y);A(cyl(1,1,1,20),c,0,h/2,0,{sx:r,sy:h,sz:r});if(!o.ghost)sCyl(x,z,r,y,y+h,o)};
 /* a plank, menu or sheet tray leaning on something. d: 0 climbs to +x, 1 to +z, 2 to -x, 3 to -z */
 const ramp=(x0,x1,z0,z1,y0,y1,d,c='#8a2b20',trim='#f4b73a')=>{const run=d%2?z1-z0:x1-x0,w=d%2?x1-x0:z1-z0,a=Math.atan2(y1-y0,run),L=Math.hypot(run,y1-y0);at((x0+x1)/2,(z0+z1)/2,(y0+y1)/2,[HPI,0,-HPI,PI][d]);A(B1(),c,0,-.3,0,{sx:w,sy:.6,sz:L,rx:-a});if(trim)for(const s of[-1,1])A(B1(),trim,s*(w/2-.35),-.22,0,{sx:.5,sy:.62,sz:L,rx:-a});sRamp(x0,x1,z0,z1,y0,y1,d)};
 const plank=(x0,x1,z0,z1,y,c)=>B((x0+x1)/2,(z0+z1)/2,y-.8,x1-x0,.8,z1-z0,c);
 /* lime wheels: bounce pads */
 const pad=(x,z,y,up=28,r=3.2)=>{at(x,z,y);A(cyl(1,1,.5,26),'#3f9a35',0,.25,0,{sx:r,sz:r});A(cyl(1,1,.52,26),'#dcf7a0',0,.27,0,{sx:r*.86,sz:r*.86});for(let k=0;k<4;k++)A(B1(),'#8fd04a',0,.53,0,{sx:r*1.64,sy:.06,sz:.22,ry:k*PI/4});const v=Math.sqrt(2*GRAV*up);pads.push({x,z,y,r,v,up});sCyl(x,z,r,y,y+.5,{pad:v})};
 const chest=(x,z,y,top)=>chests.push({x,z,y,top:top?1:0});
 const wall=(x0,z0,x1,z1,gaps,tx='koa',h=34)=>{const ax=Math.abs(x1-x0)>1,a=ax?x0:z0,b=ax?x1:z1,f=ax?z0:x0,g=gaps.slice().sort((p,q)=>p[0]-q[0]);const seg=(p,q,y0,y1)=>{if(q-p<.1)return;const L=q-p,m=new T.Mesh(new T.BoxGeometry(ax?L:2.4,y1-y0,ax?2.4:L),new T.MeshLambertMaterial({map:tile_(tx,L/55,(y1-y0)/55)}));m.position.set(ax?(p+q)/2:f,(y0+y1)/2,ax?f:(p+q)/2);m.receiveShadow=m.castShadow=true;sc.add(m);ax?sBox(p,q,y0,y1,f-1.2,f+1.2):sBox(f-1.2,f+1.2,y0,y1,p,q)};let p=a;for(const[c,w]of g){seg(p,c-w/2,0,h);seg(c-w/2,c+w/2,19,h);for(const s of[-1,1])B(ax?c+s*(w/2+.1):f,ax?f:c+s*(w/2+.1),0,ax?1.4:3.4,19.5,ax?3.4:1.4,'#f0c27a',{ghost:1});p=c+w/2}seg(p,b,0,h);B(ax?(a+b)/2:f,ax?f:(a+b)/2,h,ax?b-a:3.6,1.2,ax?3.6:b-a,'#f0c27a',{ghost:1})};
 const sign=(x,z,y,w,h,bg,txt,ry=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide,map:canv(1024,Math.round(1024*h/w),(q,W,Hh)=>{q.fillStyle=bg;q.fillRect(0,0,W,Hh);q.strokeStyle='#f4b73a';q.lineWidth=16;q.strokeRect(12,12,W-24,Hh-24);q.fillStyle='#fcf3dd';q.textAlign='center';q.textBaseline='middle';const L=txt.split('|');q.font=`${Math.min(Hh/L.length*.66,200)}px Shrikhand,serif`;L.forEach((l,i)=>q.fillText(l,W/2,Hh*(i+.5)/L.length+6,W-70))})}));m.position.set(x,y,z);m.rotation.y=ry;sc.add(m)};
 const bot=(x,z,y,s,i)=>{bottle(H,x,z,y,s,BOT[i%8],BC[i%6]);sCyl(x,z,6.6*s,y,y+27*s);sCyl(x,z,2.4*s,y+27*s,y+43*s)},glass=(x,z,y,s,i)=>{tum(H,x,z,['#ff8a2a','#dc4a30','#ffd04a','#4fd0ee','#ff6fa8'][i%5],s,y);sCyl(x,z,5.9*s,y,y+13*s)};
 const dish=(x,z,y,r,f)=>{FOOD[f](H,x,z,r,y);sCyl(x,z,r*.95,y,y+r*.14);sCyl(x,z,r*.52,y,y+r*.95)};
 const ketch_=(x,z,y,c)=>{H.k=.7;at(x,z,y,0,.7);A(cyl(3.2,3.4,13,16),c,0,6.5,0);A(part(3.2,0,HPI),c,0,13,0,{sy:.7});A(cone(1.2,4,10),'#fffaf0',0,16.6,0);H.k=1;sCyl(x,z,2.3,y,y+12)};
 const cand=(x,z,y)=>{candle(H,x,z,.9,y);sCyl(x,z,3,y,y+6)};
 const chair_=(x,z,d,c='#b06c38',s='#2a98a2')=>{const w=5.4;for(const a of[-1,1])for(const b of[-1,1])B(x+a*w,z+b*w,0,1.1,11,1.1,c);B(x,z,11,13,1.5,13,s);const bx=[6,0,-6,0][d],bz=[0,6,0,-6][d];B(x+bx,z+bz,12.5,d%2?13:1.3,13,d%2?1.3:13,c)};
 const table=(x0,x1,z0,z1,h,o={})=>{const cx_=(x0+x1)/2,cz_=(z0+z1)/2,w=x1-x0,d=z1-z0;if(o.cloth){B(cx_,cz_,h-1.4,w,1.4,d,'#fffdf8');for(const[a,b,p,q]of[[cx_,z0,w,.3],[cx_,z1,w,.3],[x0,cz_,.3,d],[x1,cz_,.3,d]]){at(a,b,h-9.4);A(B1(),'#f4eee0',0,4,0,{sx:p,sy:8,sz:q});sBox(a-p/2,a+p/2,h-9.4,h-1.4,b-q/2,b+q/2,{soft:1})}B(cx_,cz_,h,w*.94,.05,5,'#3aa6c4',{ghost:1})}else{slab(H,'table',x0,x1,z0,z1,h,w/70,d/70,{th:1.4,r:.35});sBox(x0,x1,h-1.4,h,z0,z1)}for(const a of[x0+4,x1-4])for(const b of[z0+4,z1-4])B(a,b,0,2.2,h-1.4,2.2,o.leg||'#5c2a14')};
 const brolly=(x,z,y,r,h,c)=>{C(x,z,y,.7,h,'#8a5a34');for(let k=0;k<8;k++){at(x,z,y+h-3.4,k*TAU/8);A(gm('brl',()=>new T.ConeGeometry(1,1,8,1,false,0,TAU/8)),k%2?'#fffaf0':c,0,2.2,0,{sx:r,sy:4.4,sz:r})}const v=Math.sqrt(2*GRAV*22);sCyl(x,z,r*.9,y+h-2.6,y+h-1.4,{pad:v})};
 const car_=(x,z,rot,c,van)=>{const L=54,w=25,q=(px,pz,y,a,h,b,col,o)=>rot?B(x+pz,z+px,y,b,h,a,col,o):B(x+px,z+pz,y,a,h,b,col,o);q(0,0,4.6,w,van?8:7.4,L,c);if(van){q(0,-2,12.6,w-1,11,L-8,'#fffaf0');q(0,L/2-5.6,14,w-3,7.6,.6,'#26323a',{ghost:1});for(const s of[-1,1])q(s*(w/2-.3),-3,15,.6,6,L-16,'#26323a',{ghost:1});for(const s of[-1,1])q(s*6,-3,23.6,5,1.2,34,s>0?'#4fd0ee':'#ff6b4a')}else{q(0,-3,12,w-3,7.4,27,'#26323a');q(0,-3,19.4,w-3,1,24,c)}for(const a of[-1,1])for(const b of[-1,1]){const tx=a*(w/2-2.2),tz=b*(L/2-10);at(rot?x+tz:x+tx,rot?z+tx:z+tz,4.4);A(cyl(4.4,4.4,3.6,18),'#17181b',0,0,0,rot?{rx:HPI}:{rz:HPI});A(cyl(2.2,2.2,3.8,12),'#cfd8dc',0,0,0,rot?{rx:HPI}:{rz:HPI});const X=rot?x+tz:x+tx,Z=rot?z+tx:z+tz;sBox(X-(rot?4:1.8),X+(rot?4:1.8),0,5,Z-(rot?1.8:4),Z+(rot?1.8:4))}for(const s of[-1,1]){q(s*8,L/2+.1,8,4,2.2,.6,'#fff6cf',{ghost:1});q(s*8,-L/2-.1,8,4,2,.6,'#dc2f2a',{ghost:1})}};
 const cone_=(x,z)=>{at(x,z);A(cone(2.4,7,14),'#ff7a2a',0,3.9,0);A(cyl(1.3,1.75,1.5,14),'#fffaf0',0,3.6,0);A(B1(),'#e0601a',0,.3,0,{sx:6,sy:.6,sz:6});sCyl(x,z,1.7,0,5)};
 const pot=(x,z,s)=>{plant(H,x,z,s);sCyl(x,z,13*s,0,27*s)};
 const coast=dz=>{
  /* ocean */
  const d=sk,w=new T.Mesh(new T.PlaneGeometry(1800,700),new T.ShaderMaterial({uniforms:{t:{value:0},a:{value:new T.Color(d.sea[0])},b:{value:new T.Color(d.sea[1])},f:{value:new T.Color(d.sea[2])}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`uniform float t;uniform vec3 a,b,f;varying vec3 w;void main(){float d=${-136+dz}.-w.z;vec3 c=mix(a,b,smoothstep(0.,90.,d));float r=length(w-cameraPosition);float n=sin(w.x*.5+sin(w.z*.42+t*.7)*1.6)*sin(w.z*.7+t+sin(w.x*.31)*1.4);float n2=sin(w.x*1.3+t*1.2+sin(w.z*.9))*sin(w.z*1.7-t*.8);c+=(n*.05+n2*.035)*exp(-r*.006);float wob=sin(w.x*.09+t*.5)*1.6+sin(w.x*.23)*.8;for(int i=0;i<3;i++){float k=float(i);float l=d-wob-k*9.-4.*sin(t*.35+k*2.);c=mix(c,vec3(1.),smoothstep(1.5-k*.3,0.,abs(l))*(.85-k*.22));}c=mix(c,f,smoothstep(120.,560.,r)*.85);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));w.rotation.x=-PI/2;w.position.set(0,-4.25,-484+dz);sc.add(w);anim.push(x=>w.material.uniforms.t.value=x);H.sy=-5;surfers(H,-190+dz);
  {const g=new T.Mesh(new T.PlaneGeometry(2400,900),new T.MeshLambertMaterial({color:'#6f9a5e'}));g.rotation.x=-PI/2;g.position.set(0,-.6,600-(dz?92:0));sc.add(g);for(const s of[-1,1]){const e=new T.Mesh(new T.PlaneGeometry(900,300),new T.MeshLambertMaterial({color:'#f0d49a'}));e.rotation.x=-PI/2;e.position.set(s*652,-4.1,12);sc.add(e)}for(let i=0;i<16;i++){at(-560+i*75,360+(i*37)%80-dz,0);A(sph(1,12),['#7d9a5a','#8fa866','#6a8a50'][i%3],0,-10,0,{sx:90,sy:70+(i*29)%50,sz:60})}for(let i=0;i<9;i++){const x=-240+i*62,z=178+(i%3)*14-(dz?92:0);at(x,z,0);A(cyl(1.6,2.4,1,8),'#8a5a34',0,35,0,{sy:70});for(let k=0;k<8;k++)A(sph(1,8),k%2?'#2f8a45':'#3fa356',Math.cos(k*.785)*12,70-2,Math.sin(k*.785)*12,{sx:13,sy:1.4,sz:3.4,ry:-k*.785,rz:-.32})}}};
 ({malibu(){
  /* ground */
  const fl=(k,x0,x1,z0,z1,rx,ry,o)=>slab(H,k,x0,x1,z0,z1,-.02,rx,ry,o);fl('flag',-200,-75,-95,40,2.6,2.8);fl('bigtile',-75,45,-95,40,1.6,1.8);fl('table',45,200,-95,30,2.4,2);fl('smalltile',45,200,30,100,4,1.8);
  const sand=new T.Mesh(new T.PlaneGeometry(400,60,50,30),new T.MeshLambertMaterial({map:(()=>{const t=canv(256,256,x=>{x.fillStyle='#f0d49a';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){x.fillStyle=['#e2bb7c','#f9e6ba','#d9ac6d'][i%3];x.fillRect(rnd(256),rnd(256),2,2)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(12,2);return t})()}));sand.rotation.x=-PI/2;sand.position.set(0,0,-125);{const p=sand.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,M.ground(p.getX(i),-125-p.getY(i))-.04);sand.geometry.computeVertexNormals()}sand.receiveShadow=true;sc.add(sand);
  const asph=(x0,x1,z0,z1)=>{const t=canv(256,256,x=>{x.fillStyle='#5b5a62';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){x.fillStyle=['#67666e','#505058','#727079'][i%3];x.fillRect(rnd(256),rnd(256),2,2)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set((x1-x0)/60,(z1-z0)/60);const m=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.MeshLambertMaterial({map:t}));m.rotation.x=-PI/2;m.position.set((x0+x1)/2,-.02,(z0+z1)/2);m.receiveShadow=true;sc.add(m)};asph(-200,45,40,150);asph(45,200,100,150);
  for(let i=0;i<7;i++)B(-190+i*38,92,0,1.2,.06,62,'#f4e6c0',{ghost:1});
  /* edge of the world */
  for(const[x,z,w,d]of[[0,151,404,4],[-202,26,4,250],[202,26,4,250]]){B(x,z,0,w,16,d,'#2f7a45');for(let k=0;k<(w>d?40:25);k++){const u=(k+.5)/(w>d?40:25)-.5;at(x+(w>d?u*w:0),z+(w>d?0:u*d),16);A(sph(1,8),k%2?'#3a8f52':'#2a6e3e',0,0,0,{sx:6,sy:4,sz:5})}}
  /* rooms */
  wall(-75,-95,-75,40,[[-58,22],[12,24]]);wall(45,-95,45,100,[[-58,24],[14,18],[66,18]]);wall(-75,40,45,40,[[-30,26],[28,18]]);wall(45,30,200,30,[[78,20],[168,20]],'subway');wall(45,100,200,100,[[108,22]],'subway');
  /* ocean windows */
  for(const[a,b]of[[-75,45],[45,200]]){const n=Math.round((b-a)/26),q=(b-a)/n;for(let i=0;i<=n;i++)B(a+i*q,-95,0,2.2,36,2.2,'#5c2314');for(let i=0;i<n;i++){if(i%3!==1)B(a+(i+.5)*q,-95,0,q-2.2,4,3,'#7a3d1c');B(a+(i+.5)*q,-95,34,q,2.4,3,'#5c2314')}}
  for(let i=0;i<9;i++)if(i%4!==2){const x=-193+i*14;B(x,-95,0,13,4,2,'#8a5a34')}for(const x of[-195,-160,-120,-90])if(x!==-160)pot(x,33,.55);
  /* ---- Barefoot Bar ---- */
  const bar=(x0,x1,z0,z1)=>{slab(H,'koa',x0,x1,z0,z1,18.6,(x1-x0)/50,.3,{th:18.6});slab(H,'table',x0-1,x1+1,z0-1,z1+1,20,(x1-x0)/60,(z1-z0)/60,{th:1.4,r:.28});sBox(x0,x1,0,18.6,z0,z1);sBox(x0-1,x1+1,18.6,20,z0-1,z1+1)};bar(-50,26,-20,-4);bar(-50,-34,-82,-21);
  B(-2,-88,0,56,9,11,'#5c2a14');B(-2,-90.5,9,56,8,6,'#6d351c');for(let k=0;k<8;k++)bot(-26+k*6.8,-90.5,17,.36,k);for(const x of[-22,-8,18])bot(x,-85,9,.4,Math.abs(x));
  B(-8,-27,0,44,6,5,'#98a2a8');for(let k=0;k<7;k++)bot(-27+k*6.2,-27,6,.3,k+2);B(21,-28,0,11,4,10,'#98a2a8');B(21,-28,4,9,1.2,8,'#dff6ff',{ghost:1});
  ramp(4,12,-3,36,0,20,3);ramp(-33,0,-64,-56,0,20,2,'#b9c1c6','#8d979d');
  for(const[x,z]of[[-44,4],[-28,4],[-14,4],[20,4],[-57,-34],[-57,-56],[-57,-74]]){C(x,z,0,.7,11,'#1d2024');C(x,z,11,4.4,1.6,'#2a98a2')}
  bot(-44,-13,20,.62,0);bot(-22,-16,20,.5,1);bot(-42,-62,20,.55,3);bot(-46,-42,20,.5,5);glass(-32,-10,20,.62,0);glass(-8,-14,20,.6,2);glass(20,-9,20,.62,4);glass(-38,-76,20,.6,3);dish(6,-13,20,4.6,'pie');ketch_(14,-16,20,'#dc2f2a');
  B(-16,-9,20,9,1.2,7,'#d9b27a');for(let k=0;k<3;k++)C(-18+k*2.6,-9,21.2,1.6,.7,['#4aa83a','#ffb01f','#ffd83a'][k]);B(-42,-30,20,7,4.4,7,'#fffaf0');
  C(-64,-20,0,1.2,20,'#1d2024');C(-64,-20,20,8.5,1.4,'#b5713f');glass(-62,-18,21.4,.45,1);C(34,-44,0,1.2,20,'#1d2024');C(34,-44,20,8.5,1.4,'#b5713f');cand(34,-44,21.4);
  pad(-64,26,0);pad(36,-20,0);pad(14,-62,0,24);chest(-41,-52,20);chest(22,-16,20);chest(4,-84.5,9);chest(38,34,0);chest(-66,-88,0);
  sign(-40,38.6,27,26,8,'#1f6f7a','Barefoot Bar',PI);sign(-15,42,27,40,10,'#8a2b20','Duke\'s Malibu');
  /* ---- Patio ---- */
  for(const[x,z]of[[-170,-58],[-112,-58],[-170,6],[-112,6]]){table(x-16,x+16,z-16,z+16,20,{leg:'#1d2024'});brolly(x,z,20,17,22,x<-140?'#dc4a30':'#3aa6c4');chair_(x-23,z,2);chair_(x+23,z,0);if(z<0)chair_(x,z-23,3);else chair_(x,z+23,1)}
  plank(-173,-167,-42,-10,20,'#4fd0ee');plank(-115,-109,-42,-10,20,'#ff8a2a');ramp(-154,-128,-61,-53,0,20,0);ramp(-152,-128,2,10,0,20,0,'#3aa6c4','#fffaf0');
  dish(-162,-66,20,5,'burger');glass(-178,-50,20,.55,2);dish(-104,-50,20,5,'tacos');ketch_(-120,-66,20,'#ffcf4a');glass(-160,14,20,.55,3);dish(-179,-1,20,5,'shrimp');ketch_(-103,-2,20,'#dc2f2a');glass(-120,14,20,.5,0);
  pot(-192,-84,.7);pot(-140,-26,.62);pot(-84,-24,.55);pot(-192,-26,.6);pad(-141,-82,0);pad(-190,24,0);pad(-88,-84,0);
  for(const[x,z,r,c]of[[-145,22,.4,'#3aa6c4'],[-138,28,.9,'#3aa6c4']]){at(x,z,0,r);A(sph(1,16),c,0,.8,0,{sx:4,sy:.8,sz:9});A(tor(3,.6,PI),'#fffaf0',0,1,2,{rx:-.5})}
  chest(-164,0,20);chest(-118,-50,20);chest(-196,-60,0);chest(-82,30,0);chest(-142,-44,0);
  /* ---- Dining Room ---- */
  table(60,110,-80,-50,22,{cloth:1});table(130,186,-80,-50,22);table(60,110,-25,5,22);table(130,186,-25,5,22,{cloth:1});plank(109,131,-68,-62,22,'#d5dce0');plank(109,131,-13,-7,22,'#d5dce0');plank(168,174,-51,-24,22,'#4fd0ee');ramp(88,96,4,28,0,22,3);ramp(138,146,-51,-26,0,22,3,'#3aa6c4','#fffaf0');
  dish(74,-70,22,7.5,'pie');dish(96,-58,22,7,'ribs');dish(146,-72,22,7,'burger');dish(174,-60,22,7,'tacos');dish(72,-14,22,7,'shrimp');dish(100,-4,22,6,'pie');dish(146,-4,22,7.5,'ribs');dish(176,-16,22,7,'burger');
  cand(86,-66,22);cand(160,-64,22);cand(86,-18,22);cand(160,-10,22);glass(104,-74,22,.6,0);glass(66,-56,22,.6,1);glass(136,-56,22,.6,2);glass(180,-76,22,.6,3);glass(64,-2,22,.6,4);glass(104,-20,22,.6,2);glass(136,-20,22,.6,0);glass(182,0,22,.6,1);bot(158,-76,22,.55,5);bot(80,-22,22,.5,6);
  for(const[x,z,d]of[[52,-65,2],[120,-76,0],[72,-88,3],[98,-88,3],[146,-88,3],[172,-88,3],[74,-43,1],[98,-43,1],[52,-10,2],[192,-8,0],[120,2,0],[192,-66,0]])chair_(x,z,d,'#8c4f2e','#1f7f88');
  B(130,23,0,46,9,11,'#1f7f88');B(130,27.4,9,46,12,2.6,'#2a98a2');B(130,27.4,21,48,1.2,4,'#5c2a14',{ghost:1});
  pad(120,-38,0,30);pad(56,22,0);pad(192,20,0,30);chest(64,-76,22);chest(180,-52,22);chest(108,2,22);chest(130,23,9);chest(85,-65,0);chest(196,-90,0);chest(158,-10,0);
  /* ---- Kitchen ---- */
  const ct=(x0,x1,z0,z1,h=20)=>{slab(H,'steel',x0,x1,z0,z1,h,(x1-x0)/60,.4,{th:1.4,r:.28,m:.5});B((x0+x1)/2,(z0+z1)/2,0,x1-x0-1,h-1.4,z1-z0-1,'#98a2a8',{ghost:1});for(let x=x0+7;x<x1-4;x+=13)for(const z of[z0+.3,z1-.3])B(x,z,2,11,h-5,.5,'#b9c1c6',{ghost:1});sBox(x0,x1,0,h,z0,z1)};
  ct(86,158,56,70);ct(128,192,84,97);ct(52,92,84,97);B(122,63,32,70,1.4,9,'#b9c1c6');for(const x of[88,122,156])B(x,63,20,1,12,1,'#8d979d');for(let x=94;x<156;x+=12){at(x,63,32);A(cone(2.6,2.6,14),'#3a3f44',0,-1.6,0);GL(sph(1.3,10),'#ffb04a',0,-2.8,0)}
  for(let k=0;k<12;k++){at(90+k*5.6,58.3,0,R()*.1-.05);A(B1(),'#fffaf0',0,29,0,{sx:3.4,sy:5.4,sz:.2})}
  B(148,91,19.95,30,.14,11,'#2b2725',{ghost:1});haz.push({x0:133,x1:163,z0:85.5,z1:96.5,y:20,k:'hot'});for(let k=0;k<4;k++){C(138+k*6.6,90+(k%2)*2.6,20.1,2.2,.8,'#5a2f1a',{ghost:1})}for(let k=0;k<4;k++){at(137+k*7,84,15);A(cyl(.9,.9,1,10),'#dc2f2a',0,0,0,{rx:HPI})}
  for(const x of[172,183]){B(x,92,20,9,2,8,'#6e787e');B(x,92,21.9,7,.3,6,'#f0b23a',{ghost:1})}
  B(72,91,19.96,36,.1,10,'#5fa8bc',{ghost:1});haz.push({x0:54,x1:90,z0:85.5,z1:96.5,y:20,k:'slip'});{const bm=new T.MeshStandardMaterial({color:'#f4fdff',transparent:true,opacity:.8,roughness:.1}),im=new T.InstancedMesh(new T.SphereGeometry(1,10,8),bm,60),o=new T.Object3D;for(let n=0;n<60;n++){const r=.5+R()*1.6;o.position.set(56+R()*32,20+r*.6,86+R()*10);o.scale.setScalar(r);o.updateMatrix();im.setMatrixAt(n,o.matrix)}sc.add(im)}
  {at(112,44,.02);A(cyl(1,1,.04,30),'#c9a43a',0,.02,0,{sx:10,sz:8});haz.push({x0:103,x1:121,z0:37,z1:51,y:0,k:'slip'})}
  dish(100,62,20,5,'burger');dish(134,64,20,5,'tacos');dish(148,61,20,4.6,'shrimp');for(let k=0;k<7;k++){at(114,66,20+k*.8);A(cyl(4,2.8,.6,18),'#fffdf8',0,.3,0)}sCyl(114,66,3.8,20,25.6);
  for(const[x,z,c]of[[62,40,'#3a7ab8'],[62,48,'#dc4a30'],[70,42,'#f4b73a']])B(x,z,0,9,8,7,c);B(64,43,8,9,8,7,'#2f8a55');
  ramp(52,86,58,66,0,20,0,'#b9c1c6','#8d979d');
  /* walk-in: the vault */
  for(const[x,z,w,d]of[[183,35,30,2],[183,71,30,2],[197.4,53,2.4,36]])B(x,z,0,w,24,d,'#cfd8dc');B(169,41,0,2.4,24,12,'#cfd8dc');B(169,66,0,2.4,24,10,'#cfd8dc');B(169,54,15,2.4,9,14,'#cfd8dc');B(183,53,24,31,1.6,38,'#b9c7cc');sign(167.6,54,19.5,13,6,'#1f6f8a','Walk-in',-HPI);B(192,42,0,8,7,10,'#3a7ab8');B(192,64,0,8,10,10,'#8a5a34');for(const[x,z]of[[178,39],[186,39]]){C(x,z,0,3.2,9,'#c3ccd0')}
  ramp(157,169,59,66,20,25.6,0,'#d5dce0','#8d979d');chest(187,50,0,1);chest(187,58,0,1);chest(191,53,25.6,1);chest(122,63,33.4);chest(56,91,20);chest(189,90,20);chest(50,36,0);chest(118,92,0);
  pad(110,82,0);pad(160,42,0,30);sign(100,31.4,27,34,8,'#dc2f2a','Kitchen');
  /* ---- Parking Lot ---- */
  car_(-170,96,0,'#dc4a30');car_(-132,96,0,'#f4b73a');car_(-38,98,0,'#3aa6c4');car_(4,98,0,'#e9eef0');car_(150,126,1,'#2f8a55',1);car_(82,128,1,'#4a4f8a');
  /* delivery truck with a ramp up the back */
  B(-85,104,8,26,2,54,'#8a4a22');B(-85,137,4,26,20,12,'#f4b73a');B(-85,131,15,22,7,.6,'#26323a',{ghost:1});for(const s of[-1,1])for(const z of[86,122,138]){B(-85+s*10.5,z,0,3.6,8.4,8.4,'#17181b')}for(const s of[-1,1])B(-85+s*12.6,104,10,.8,5,54,'#5c2a14');ramp(-90,-80,50,77,0,10,1,'#b9c1c6','#8d979d');
  for(const[x,z]of[[-91,96],[-79,104],[-91,116],[-84,124]]){C(x,z,10,3.8,8.5,'#c3ccd0');at(x,z,10);A(tor(3.8,.35),'#8d979d',0,2.5,0,{rx:HPI});A(tor(3.8,.35),'#8d979d',0,6,0,{rx:HPI})}B(-78,92,10,7,6,7,'#b98348');chest(-84,112,10,1);
  for(const[x,z]of[[-150,62],[-112,70],[-60,60],[-20,140],[30,120],[60,110],[118,112],[186,142],[-190,140]])cone_(x,z);B(24,62,0,14,13,9,'#7a3d1c');B(24,62,13,16,1.2,11,'#f0c27a');sign(24,57.2,7,11,5,'#5c2a12','Valet',PI);
  for(const x of[-170,-132,-38,4])B(x,64,0,18,1.3,3,'#d9d4c4');B(-190,60,0,14,14,10,'#2f6f8a');B(-190,60,14,15,1.4,11,'#26323a');
  pad(-151,112,0);pad(-58,122,0);pad(26,84,0);pad(116,136,0,30);pad(-110,140,0);chest(-151,96,0);chest(-38,98,20.5);chest(-196,120,0);chest(28,140,0);chest(150,120,23.6);chest(192,108,0);chest(82,127,0);
  carts.push({x:-20,z:58,h:-HPI},{x:60,z:140,h:HPI},{x:-112,z:54,h:HPI},{x:-60,z:-118,h:0});
  /* ---- Beach ---- */
  {const s='#e6c07c',t='#d9ae66',x=-140,z=-122;B(x,z,-4,36,6,24,s);B(x,z,2,16,7,12,t);for(const a of[-1,1])for(const b of[-1,1]){C(x+a*16,z+b*10,-4,4,13,t);at(x+a*16,z+b*10,9);A(cone(4.6,5,16),'#f0d49a',0,2.5,0)}for(let k=0;k<5;k++)for(const b of[-1,1])B(x-10+k*5,z+b*11,2,2.6,2,1.6,t);ramp(x-4,x+4,z+12,z+24,-4,2,3,'#d9ae66',null);at(x,z,9);A(cyl(.25,.25,9,6),'#8a5a34',0,4.5,0);A(B1(),'#dc4a30',2.2,7.6,0,{sx:4,sy:2.6,sz:.2});chest(x,z,9,1);pad(x+28,z,-4,18)}
  {const x=-8,z=-122;for(const a of[-1,1])for(const b of[-1,1])B(x+a*9,z+b*8,-4,1.6,22,1.6,'#fffaf0');B(x,z,18,24,1.2,21,'#3aa6c4');for(const b of[-1,1])B(x+b*11.4,z-2,19.2,.9,11,.9,'#fffaf0');B(x,z-5,30,27,1.2,14,'#dc2f2a');B(x,z-9.8,19.2,24,3,.8,'#fffaf0');ramp(x+12,x+46,z-4,z+4,-4,19.2,2,'#fffaf0','#dc2f2a');chest(x-7,z-4,19.2);sign(x,z+10.8,14,16,4.5,'#dc2f2a','Lifeguard')}
  B(78,-120,-4,26,11,15,'#dc2f2a');B(78,-120,7,27,2,16,'#fffaf0');pad(78,-106,-4,20);at(120,-112,-4);B(124,-118,-3.98,26,.08,15,'#4fd0ee',{ghost:1});for(let k=0;k<4;k++)B(115+k*6,-118,-3.97,2.4,.09,15,'#fffaf0',{ghost:1});
  for(const[x,c]of[[36,'#ff6b4a'],[43,'#ffd04a'],[50,'#4fd0ee']]){at(x,-104,-4);A(sph(1,16),c,0,9,0,{sx:3,sy:10,sz:.7});A(B1(),'#fffaf0',0,9,.5,{sx:.4,sy:17,sz:.5});sBox(x-2.4,x+2.4,-4,14,-104.7,-103.3)}
  B(164,-124,-3,46,1.4,8,'#7a3d1c');for(const s of[-1,1])B(164,-124+s*4,-3,46,5,1,'#8a4a22');for(const s of[-1,1])B(164+s*23,-124,-3,1.2,6,8,'#5c2a14');chest(164,-124,-1.6);brolly(-70,-122,-4,12,20,'#2f8a55');at(-96,-112,-4);A(sph(4.4,20),'#fffaf0',0,4.4,0);for(let k=0;k<3;k++)A(tor(4.3,.7),['#dc4a30','#3aa6c4','#f4b73a'][k],0,4.4,0,{ry:k*PI/3});sCyl(-96,-112,4,-4,4.4);chest(-186,-128,-4);chest(108,-130,-4);chest(-70,-116,-4);C(20,-130,-4,6,9,'#3aa6c4');
  coast(0);
 },
 bar(){
  slab(H,'table',-130,130,-42,42,0,4,1.3,{th:7,r:.3});sBox(-130,130,-7,0,-42,42);const fl=new T.Mesh(new T.PlaneGeometry(1600,1600),new T.MeshLambertMaterial({color:'#4a2a18'}));fl.rotation.x=-PI/2;fl.position.y=-120;sc.add(fl);at(0,0,-110);A(B1(),KOAD,0,52,0,{sx:246,sy:104,sz:72});
  at(0,-150,0);A(B1(),'#3a1c0e',0,40,-24,{sx:560,sy:300,sz:10});for(const y of[-20,46,112])A(B1(),'#7a4320',0,y,-4,{sx:540,sy:5,sz:34});for(let k=0;k<22;k++)for(const y of[-17.5,48.5])bottle(H,-235+k*22.4,-154,y,1.15+(k%3)*.12,BOT[(k*3+(y>0?2:0))%8],BC[k%6]);
  for(const[x,z,s,i]of[[-104,-26,.8,0],[-88,26,.7,1],[-30,-30,.8,3],[34,30,.8,4],[92,-26,.75,5],[110,24,.7,6],[0,33,.6,2]])bot(x,z,0,s,i);for(const[x,z,s,i]of[[-70,-24,.95,0],[-116,6,.8,2],[-40,26,.9,4],[14,-28,.95,1],[66,26,.9,3],[116,-6,.85,0],[72,-30,.8,2]])glass(x,z,0,s,i);
  /* cutting board, service tray bridge, tip jar and menus to climb */
  B(-60,4,0,34,3,22,'#d9b27a');for(let k=0;k<4;k++)C(-70+k*7,0+(k%2)*8,3,3.4,1.1,['#4aa83a','#ffb01f','#ffd83a','#ff6b4a'][k]);B(48,-2,0,20,14,26,'#5c2a14');B(48,-2,14,22,1.2,28,'#b9c1c6');ramp(14,37,-6,2,0,15.2,0);C(-4,0,0,7,15,'#9fd6e6');plank(-4,38,-1,1.6,16,'#8d979d');sBox(-1,-.9,0,.1,0,.1);B(92,4,0,13,10,13,'#fffaf0');ramp(58.9,86,0,8,10,15.2,2,'#3aa6c4','#fffaf0');dish(-92,-4,0,8,'pie');dish(24,14,0,7,'burger');ketch_(-22,12,0,'#dc2f2a');ketch_(80,20,0,'#ffcf4a');cand(-112,-34,0);cand(122,34,0);cand(-8,-34,0);
  for(const[x,z]of[[-50,-28],[50,26],[104,-14],[-122,28]])pad(x,z,0,20);haz.push({x0:-38,x1:-20,z0:-14,z1:2,y:0,k:'slip'});at(-29,-6,.02);A(cyl(1,1,.04,30),'#9fd6e6',0,.02,0,{sx:9,sz:8});
  chest(48,-2,15.2,1);chest(-60,4,3);chest(92,4,10);chest(-120,-20,0);chest(-98,36,0);chest(-14,-12,0);chest(16,36,0);chest(100,38,0);chest(124,-34,0);chest(-76,34,0);chest(56,-36,0);chest(-4,0,16);
 }})[D.k]();
 for(const k in cells){const q=cells[k].mesh(),m=new T.Mesh(q.geometry,WMAT());m.castShadow=m.receiveShadow=true;sc.add(m)}
 glo.add(box(.01,.01,.01),'#fff',0,-50,0);sc.add(new T.Mesh(glo.mesh().geometry,new T.MeshBasicMaterial({vertexColors:true})));
 /* light */
 sc.fog=new T.Fog(sk.fog[0],170,620);sc.background=new T.Color(sk.fog[0]);M.sky=sky_(D.tod);sc.add(M.sky);sc.add(new T.HemisphereLight(...sk.h));const su=M.sun=new T.DirectionalLight(...sk.s);su.castShadow=true;su.shadow.mapSize.set(1536,1536);Object.assign(su.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:230});su.shadow.bias=-.0008;su.shadow.normalBias=.08;sc.add(su,su.target);M.sp=sk.sp;
 if(D.k!=='bar'){const cl=canv(256,128,x=>{for(let i=0;i<16;i++){const a=40+rnd(176),b=50+rnd(34),r=14+rnd(26),g=x.createRadialGradient(a,b,2,a,b,r);g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}});for(let i=0;i<12;i++){const s=new T.Sprite(new T.SpriteMaterial({map:cl,fog:false,transparent:true,depthWrite:false,opacity:.75}));s.position.set(Math.cos(i*2.4)*700,130+(i*53)%190,Math.sin(i*2.4)*700);s.scale.set(240+(i*37)%150,80,1);s.renderOrder=-3;M.sky.add(s)}}
 if(D.cut){const[x0,x1,z0,z1]=D.b,inb=o=>o.x>x0+1&&o.x<x1-1&&o.z>z0+1&&o.z<z1-1;for(const l of[pads,chests,carts])for(let i=l.length-1;i>=0;i--)if(!inb(l[i]))l.splice(i,1);
  /* gold rope and a see-through curtain along the edge */
  const t=canv(64,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#ffcf4a00');g.addColorStop(1,'#ffcf4a88');x.fillStyle=g;x.fillRect(0,0,64,64);x.strokeStyle='#ffe9a8aa';x.lineWidth=5;for(const o of[-64,0,64]){x.beginPath();x.moveTo(o,64);x.lineTo(o+64,0);x.stroke()}});t.wrapS=T.RepeatWrapping;for(const[cx_,cz_,L,r]of[[(x0+x1)/2,z0,x1-x0,0],[(x0+x1)/2,z1,x1-x0,0],[x0,(z0+z1)/2,z1-z0,HPI],[x1,(z0+z1)/2,z1-z0,HPI]]){const u=t.clone();u.repeat.set(L/9,1);u.needsUpdate=true;const q=new T.Mesh(new T.PlaneGeometry(L,9),new T.MeshBasicMaterial({map:u,transparent:true,side:T.DoubleSide,depthWrite:false}));q.position.set(cx_,4.5,cz_);q.rotation.y=r;sc.add(q)}}
 mkNav(M);return M}
const NONE=[];
