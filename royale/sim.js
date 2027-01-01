'use strict';
/* Dukes Royale: walking, jumping, rays and the walking map the bots use. No pictures in here. */
const GRAV=34,topOf=(s,x,z)=>{if(s.t!==2)return s.y1;const u=s.d===0?(x-s.x0)/(s.x1-s.x0):s.d===1?(z-s.z0)/(s.z1-s.z0):s.d===2?(s.x1-x)/(s.x1-s.x0):(s.z1-z)/(s.z1-s.z0);return s.y0+(s.y1-s.y0)*clamp(u,0,1)};
const under=(s,x,z)=>s.t===2?topOf(s,x,z)-.9:s.y0;
const over=(s,x,z,r)=>s.t===1?(x-s.x)**2+(z-s.z)**2<(s.r+r)**2:x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r;
/* the highest thing you could stand on here, at or below y */
/* fl marks real floors, which nobody can be underneath */
function floorAt(M,x,z,y,r=.3){let h=M.ground(x,z),w=null;for(const s of M.cell(x,z)){if(s.soft||!over(s,x,z,r))continue;const t=topOf(s,x,z);if((t<=y||s.fl&&t-y<14)&&t>h){h=t;w=s}}M.on=w;return h}
/* does a body standing at y bump into anything? */
function blocked(M,x,z,y,r=RAD,h=H1,st=STEP){for(const s of M.cell(x,z)){if(s.soft||!over(s,x,z,r))continue;if(topOf(s,x,z)>y+st&&under(s,x,z)<y+h)return s}return null}
function slideOut(M,k,ox,oz,r){for(let n=0;n<3;n++){let any=0;for(const s of M.cell(k.x,k.z)){if(s.soft||!over(s,k.x,k.z,r))continue;const st=k.gr?STEP:.5;if(topOf(s,k.x,k.z)<=k.y+st||under(s,k.x,k.z)>=k.y+H1)continue;any=1;
  if(s.t===1){const dx=k.x-s.x,dz=k.z-s.z,d=Math.hypot(dx,dz)||.01,q=s.r+r+.001;k.x=s.x+dx/d*q;k.z=s.z+dz/d*q}
  else if(s.t===2){k.x=ox;k.z=oz;if(s.d%2)k.x+=Math.sign(k.x-(s.x0+s.x1)/2)*.02;else k.z+=Math.sign(k.z-(s.z0+s.z1)/2)*.02}
  else{const a=k.x-(s.x0-r),b=s.x1+r-k.x,c=k.z-(s.z0-r),d=s.z1+r-k.z,m=Math.min(a,b,c,d);if(m===a)k.x=s.x0-r-.001;else if(m===b)k.x=s.x1+r+.001;else if(m===c)k.z=s.z0-r-.001;else k.z=s.z1+r+.001}}if(!any)return}}
function moveBody(M,k,dt,r=RAD){const ox=k.x,oz=k.z,b=M.D.b;k.x=clamp(k.x+k.vx*dt,b[0]+1,b[1]-1);k.z=clamp(k.z+k.vz*dt,b[2]+2,b[3]-1);slideOut(M,k,ox,oz,r);
 const py=k.y;k.vy-=GRAV*dt;let ny=k.y+k.vy*dt;if(k.vy>0)for(const s of M.cell(k.x,k.z)){if(s.soft||!over(s,k.x,k.z,r*.7))continue;const u=under(s,k.x,k.z);if(u>=py+H1-.25&&u<ny+H1){ny=Math.max(py,u-H1);k.vy=0}}
 const f=floorAt(M,k.x,k.z,py+(k.gr?STEP:.5),.3),w=M.on;k.pad=0;if(ny<=f||k.gr&&k.vy<=0&&ny-f<.9){const hard=k.vy;k.y=f;if(w?.pad&&k.vy<=.1){k.vy=w.pad;k.gr=0;k.pad=1;k.y=f+.05}else{if(!k.gr&&hard<-14)k.land=-hard;k.vy=0;k.gr=1}k.on=w}else{k.y=ny;k.gr=0}}
/* first solid thing along a ray. los also counts tablecloths */
function ray(M,ox,oy,oz,dx,dy,dz,max,los){let best=max,hit=null;const st=++M.stamp;let i=Math.floor(ox/16),j=Math.floor(oz/16);const sx=dx>0?1:-1,sz=dz>0?1:-1,tx=Math.abs(dx)>1e-6?16/Math.abs(dx):1e9,tz=Math.abs(dz)>1e-6?16/Math.abs(dz):1e9;let nx=Math.abs(dx)>1e-6?((i+(sx>0?1:0))*16-ox)/dx:1e9,nz=Math.abs(dz)>1e-6?((j+(sz>0?1:0))*16-oz)/dz:1e9,t0=0;
 for(let g=0;g<80&&t0<best;g++){for(const s of M.cellI(i,j)){if(s.st===st)continue;s.st=st;if(s.inv||s.soft&&!los)continue;let t=-1;
   if(s.t===1){const px=ox-s.x,pz=oz-s.z,a=dx*dx+dz*dz,b=px*dx+pz*dz,c=px*px+pz*pz-s.r*s.r,D=b*b-a*c;if(a>1e-9&&D>=0){const q=(-b-Math.sqrt(D))/a,y=oy+dy*q;if(q>=0&&y>=s.y0&&y<=s.y1)t=q}if(t<0&&Math.abs(dy)>1e-6)for(const Y of[s.y1,s.y0]){const q=(Y-oy)/dy;if(q>=0&&(t<0||q<t)&&(px+dx*q)**2+(pz+dz*q)**2<=s.r*s.r)t=q}}
   else if(s.t===2){const A=s.d%2?(s.z1-s.z0):(s.x1-s.x0),k=(s.y1-s.y0)/A*(s.d<2?1:-1),o=s.d%2?oz:ox,d=s.d%2?dz:dx,o0=s.d===0?s.x0:s.d===1?s.z0:s.d===2?s.x1:s.z1,y=s.y0+k*(o-o0),den=dy-k*d;if(Math.abs(den)>1e-6){const q=(y-oy)/den;if(q>=0){const X=ox+dx*q,Z=oz+dz*q;if(X>=s.x0&&X<=s.x1&&Z>=s.z0&&Z<=s.z1)t=q}}}
   else{let a=0,b=best;const f=(o,d,l,h)=>{if(Math.abs(d)<1e-9){if(o<l||o>h)b=-1;return}let p=(l-o)/d,q=(h-o)/d;if(p>q){const w=p;p=q;q=w}if(p>a)a=p;if(q<b)b=q};f(ox,dx,s.x0,s.x1);f(oy,dy,s.y0,s.y1);f(oz,dz,s.z0,s.z1);if(a<=b)t=a}
   if(t>=0&&t<best){best=t;hit=s}}
  if(nx<nz){t0=nx;nx+=tx;i+=sx}else{t0=nz;nz+=tz;j+=sz}if(t0>1e8)break}
 if(dy<0)for(const G of[0,-4]){const q=(G-oy)/dy;if(q>=0&&q<best&&M.ground(ox+dx*q,oz+dz*q)>=G-.3){best=q;hit=null;M.rt=best;return{t:best,s:null,g:1}}}
 return{t:best,s:hit,g:0}}
const see=(M,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=Math.hypot(dx,dy,dz)||.01;return ray(M,a.x,a.y+1.6,a.z,dx/l,dy/l,dz/l,l,1).t>=l-.05};
/* ---------- the walking map ---------- */
const NC_=4;
function mkNav(M){const b=M.D.b,w=Math.floor((b[1]-b[0])/NC_),h=Math.floor((b[3]-b[2])/NC_),X=[],Y=[],Z=[],C=[...Array(w*h)].map(()=>[]),bad=[];
 const hz=(x,z,y)=>M.haz.some(q=>q.k==='hot'&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&Math.abs(y-q.y)<1);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=b[0]+(i+.5)*NC_,z=b[2]+(j+.5)*NC_;if(false)continue;const g=M.ground(x,z),L=g>-50?[g]:[];for(const s of M.cell(x,z))if(!s.soft&&!s.pad&&over(s,x,z,-.3)){const t=topOf(s,x,z);if(!L.some(q=>Math.abs(q-t)<.3))L.push(t)}
  for(const y of L){if(y>45||blocked(M,x,z,y,.55)||floorAt(M,x,z,y+.2,.1)<y-.3)continue;C[j*w+i].push(X.length);X.push(x);Y.push(y);Z.push(z);bad.push(hz(x,z,y)?1:0)}}
 const E=X.map(()=>[]);for(let j=0;j<h;j++)for(let i=0;i<w;i++)for(const a of C[j*w+i])for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const p=i+di,q=j+dj;if(p<0||q<0||p>=w||q>=h)continue;for(const c of C[q*w+p]){const dy=Y[c]-Y[a];if(dy>6)continue;if(dy<-.5&&M.D.k==='bar'&&Y[c]<-5)continue;const m=Math.max(Y[a],Y[c]),sl=Math.abs(dy)<=4&&walk(M,X[a],Z[a],Y[a],X[c],Z[c],Y[c]);if(!sl){let ok=1;for(const u of[.3,.5,.7])if(blocked(M,X[a]+(X[c]-X[a])*u,Z[a]+(Z[c]-Z[a])*u,m+.1,.5,H1,.4)){ok=0;break}if(!ok)continue}
   E[a].push(c,Math.hypot(di,dj)*NC_+(sl?0:dy>1.2?7:dy<-6?6:1.5)+bad[c]*40,sl||dy<=1.2?0:1)}}
 /* bounce pads throw you up onto things */
 const N=M.nav={w,h,X,Y,Z,C,E,bad,g:new Float32Array(X.length),f:new Float32Array(X.length),p:new Int32Array(X.length),s:new Int32Array(X.length),sn:0};
 for(const p of M.pads){const a=nodeAt(M,p.x,p.z,p.y+1);let from=a>=0&&Math.hypot(X[a]-p.x,Z[a]-p.z)<6?[a]:[];if(a>=0)for(let q=0;q<E[a].length;q+=3)if(Math.hypot(X[E[a][q]]-p.x,Z[E[a][q]]-p.z)<6)from.push(E[a][q]);for(let c=0;c<X.length;c++){const d=Math.hypot(X[c]-p.x,Z[c]-p.z);if(d<23&&d>3&&Y[c]>p.y+5&&Y[c]<p.y+p.up-4&&(c%2))for(const f of from)E[f].push(c,16+d*.5,2)}p.n=from}
 /* keep only what you can actually walk to from the middle of the floor */
 /* start from a few spots and keep the biggest connected part */
 let seen=null,bn=0;const st0=nodeAt(M,M.D.go?.[0]??0,M.D.go?.[1]??20,0);for(let g=-1;g<14;g++){const st=g<0?st0:Math.floor((g+.5)/14*X.length);if(st<0||seen&&seen[st])continue;const sn=new Uint8Array(X.length),Q=[st];let n=0;sn[st]=1;while(Q.length){const a=Q.pop();n++;for(let q=0;q<E[a].length;q+=3)if(!sn[E[a][q]]){sn[E[a][q]]=1;Q.push(E[a][q])}}if(n>bn*1.15){bn=n;seen=sn}}N.ok=seen;N.list=[];for(let i=0;i<X.length;i++)if(seen[i]&&!bad[i])N.list.push(i)}
const walk=(M,x0,z0,y0,x1,z1,y1)=>{let y=y0;for(let i=1;i<=6;i++){const u=i/6,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u;if(blocked(M,x,z,y,.5))return false;const f=floorAt(M,x,z,y+STEP,.1);if(f<y-1.2)return false;y=f}return Math.abs(y-y1)<.5};
function nodeAt(M,x,z,y){const N=M.nav,b=M.D.b,i0=Math.floor((x-b[0])/NC_),j0=Math.floor((z-b[2])/NC_);let best=-1,q=1e9;for(let r=0;r<4&&best<0;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<0||j<0||i>=N.w||j>=N.h)continue;for(const c of N.C[j*N.w+i]){if(N.ok&&!N.ok[c])continue;const dy=N.Y[c]-y,d=Math.hypot(N.X[c]-x,N.Z[c]-z)+(dy>1.5?dy*4:-dy*1.2);if(d<q){q=d;best=c}}}return best}
/* A star with a small heap */
function findPath(M,a,b,cost){const N=M.nav,S_=++N.sn,g=N.g,f=N.f,p=N.p,s=N.s,X=N.X,Y=N.Y,Z=N.Z,H=[];if(a<0||b<0)return null;const hh=i=>Math.hypot(X[i]-X[b],Z[i]-Z[b]),push=i=>{let n=H.length;H.push(i);while(n){const q=n-1>>1;if(f[H[q]]<=f[i])break;H[n]=H[q];n=q}H[n]=i},pop=()=>{const r=H[0],l=H.pop();if(H.length){let n=0;for(;;){let c=n*2+1;if(c>=H.length)break;if(c+1<H.length&&f[H[c+1]]<f[H[c]])c++;if(f[H[c]]>=f[l])break;H[n]=H[c];n=c}H[n]=l}return r};
 g[a]=0;f[a]=hh(a);p[a]=-1;s[a]=S_;push(a);let n=0,best=a,bh=1e9;while(H.length&&n++<6000){const c=pop(),h=hh(c)+Math.abs(Y[c]-Y[b])*.3;if(h<bh){bh=h;best=c}if(c===b){best=c;break}const E=N.E[c];for(let q=0;q<E.length;q+=3){const d=E[q],G=g[c]+E[q+1]+(cost?cost(d):0);if(s[d]===S_&&g[d]<=G)continue;s[d]=S_;g[d]=G;f[d]=G+hh(d);p[d]=c;push(d)}}
 const P=[];for(let c=best;c>=0;c=p[c])P.push(c);return P.reverse()}
const linkKind=(M,a,b)=>{const E=M.nav.E[a];for(let q=0;q<E.length;q+=3)if(E[q]===b)return E[q+2];return 0};
