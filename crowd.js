// Publiek langs de route: juicht, springt weg, gilt, buitelt slapstick-achtig door de lucht en staat altijd weer op.
import * as T from 'three';import{maakMensen,uiterlijk,houding,zak,HOU}from'./mensen.js';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const JAS=[0xa8322a,0x24507e,0xc98a24,0x2f5b38,0x8c8c84,0x24262a,0x6d4a30,0x3d7480,0xd8cfb8,0x7a2d55],HUID=[0xd9a37e,0xb87a55,0x7c4c32,0xe3b795],HAAR=[0x2a1d14,0x5b3c22,0x8c6a3c,0x15130f,0x9a9488,0xb0342c,0x2b4a7a],BROEK=[0x27344c,0x3b342c,0x20211f,0x5a5648];
const BOOS=['Hé! Ben je gek geworden?','Kom terug, jij!','Dat ga je betalen!','Kijk uit je doppen!','Mafkees!','Ik heb je nummer!','Mijn goeie jas!','Stop dan, lafbek!','Mijn broodje kroket!','Wacht maar, ik krijg je nog wel!','Heb jij je rijbewijs bij een pakje boter gekregen?','Hier blijven!'];
export function makeCrowd({track,world,notes,start,fin,snd,extra=[],onRoep=()=>{}}){
  const{P}=track,group=new T.Group,r=rng(4711),all=[];group.name='publiek';
  const add=(i,lat)=>{i=cl(Math.round(i),start+2,fin+18);const p=P[i],al=(r()-.5)*2,x=p.x-Math.cos(p.h)*lat+Math.sin(p.h)*al,z=p.z+Math.sin(p.h)*lat+Math.cos(p.h)*al;if(world.hit(x,z,.45))return;
    const q=track.nearest(x,z);if(!q||Math.abs(q.lat)<q.W+1.1||track.weg(x,z,.4)||all.some(o=>Math.hypot(o.hx-x,o.hz-z)<.75))return;
    all.push({i,hx:x,hz:z,ha:p.h+(lat>0?Math.PI/2:-Math.PI/2)+(r()-.5)*.6,k:.9+r()*.16,ph:r()*6.3,lui:r(),toon:r(),re:.08+r()*.6,jas:JAS[r()*JAS.length|0],huid:HUID[r()*HUID.length|0],haar:HAAR[r()*HAAR.length|0],broek:BROEK[r()*BROEK.length|0]})};
  // drukte bij de bochten, groepjes langs de rest
  for(const n of notes){const m=n.g<4?34:14;for(let k=0;k<m;k++){const uit=r()<.68;add(n.i-10+r()*(n.e-n.i+20),(uit?-n.s:n.s)*((uit?7:6.4)+r()*3.6))}}
  for(let i=start+34;i<fin;i+=24+r()*26){const s=r()<.5?-1:1,m=2+r()*5|0;for(let k=0;k<m;k++)add(i+(r()-.5)*5,s*(P[Math.min(fin,Math.round(i))].W+1.5+r()*2.6))}
  for(const e of[start+16,fin-14])for(let k=0;k<26;k++)add(e+(r()-.5)*20,(r()<.5?-1:1)*(5+r()*3));
  // haag langs het looppad naar de auto
  for(const[x,z,o]of extra){if(world.hit(x,z,.4)||all.some(q=>Math.hypot(q.hx-x,q.hz-z)<.5))continue;all.push({i:start,hx:x,hz:z,ha:r()*6.3,k:.9+r()*.16,ph:r()*6.3,lui:.35+r()*.65,toon:r(),re:.08+r()*.6,jas:JAS[r()*JAS.length|0],huid:HUID[r()*HUID.length|0],haar:HAAR[r()*HAAR.length|0],broek:BROEK[r()*BROEK.length|0]});if(o)Object.assign(all.at(-1),o)}
  // figuren: volle, halve en grove versie (mensen.js); uiterlijk en houding per persoon
  const N=all.length,MAX=[16,90,N],DICHT=[[4,16],[7,26],[10,36]],M=maakMensen(T,MAX);let maat=DICHT[2];group.add(...M);for(const o of all){o.uit=uiterlijk(o);if(o.rood){o.uit[2]=o.rood;o.uit[6]=o.uit[6]&~(1<<3|1<<4|1<<5|4)|2;o.uit[9]=0;o.uit[10]=.15;o.uit[11]=.9}o.hou=new Float32Array(HOU);o.wil=new Float32Array(HOU);o.gezien=-9;o.zakt=0}
  const B=new T.Matrix4,Q=new T.Matrix4,E=new T.Euler,V=new T.Vector3;let cam0=null,hits=0,near=0,ver=230,rust=0,roepT=0,roepN=0,roeper=null;
  function reset(){hits=0;rust=roepT=0;for(const o of all)Object.assign(o,{x:o.hx,z:o.hz,g:track.ground(o.hx,o.hz,o.i),h:0,a:o.ha,st:'kijk',t:0,vx:0,vy:0,vz:0,rx:0,rz:0,sx:0,sz:0,zag:0,juich:0,riep:false,gezien:-9})}reset();
  // een gil tegelijk, en alleen van wie echt (bijna) geraakt wordt
  const gil=(o,cam,d,v,pauze)=>{if(rust>0)return;const dx=o.x-cam.position.x,dz=o.z-cam.position.z,l=Math.hypot(dx,dz);if(l>75)return;V.set(1,0,0).applyQuaternion(cam.quaternion);if(snd.scream(d,v/(1+l*.05),cl((dx*V.x+dz*V.z)/(l+1),-1,1),o.toon)!==false)rust=pauze};
  const schreeuw=(o,d)=>{if(roepT>0||d>60)return;const eig=BOOS.filter(z=>snd.isEigen?.(z)),lijst=eig.length>3?eig:BOOS,t=lijst[(roepN+5)%lijst.length],e=cam0.matrixWorld.elements,dx=o.x-e[12],dz=o.z-e[14];if(snd.roep(t,1,o.toon,cl((dx*e[0]+dz*e[2])/(d+1),-.85,.85),Math.hypot(dx,dz))===false)return;roeper=o;roepT=3.2;roepN+=5;if(!eig.includes(t))onRoep(t)};
  // over de auto: plek (m voor/achter het midden) en hoogte van motorkap, ruit en dak, gemeten op het model
  const DAK=[[2.3,.75],[1.8,.84],[.95,.97],[.3,1.31],[0,1.43],[-1.5,1.44],[-1.9,1.1],[-2.5,.8]],dak=b=>{for(let i=1;i<DAK.length;i++)if(b>=DAK[i][0]){const[p,q]=[DAK[i-1],DAK[i]],t=cl((b-q[0])/(p[0]-q[0]),0,1);return q[1]+(p[1]-q[1])*t}return .8};
  // auto = {x,z,phi,yaw,v}; geeft terug hoeveel mensen er dit beeld geraakt zijn
  let rolt=null;function update(dt,tt,auto,cam,live,feest=false){let raak=0;const n=[0,0,0],pe=cam.projectionMatrix.elements,kx=1/pe[0],ky=1/pe[5],zie=(x,y,z,R)=>{const e=cam.matrixWorld.elements,a=x-e[12],b=y-e[13],c=z-e[14],w=-(a*e[8]+b*e[9]+c*e[10])+R;return w>0&&Math.abs(a*e[0]+b*e[1]+c*e[2])<w*kx+R&&Math.abs(a*e[4]+b*e[5]+c*e[6])<w*ky+R};cam0=cam;rolt=null;if(roeper){const e=cam.matrixWorld.elements,dx=roeper.x-e[12],dz=roeper.z-e[14],d=Math.hypot(dx,dz);snd.plek(d,cl((dx*e[0]+dz*e[2])/(d+1),-.85,.85))}near=0;rust-=dt;roepT-=dt;const fx=Math.sin(auto.phi),fz=Math.cos(auto.phi),nx=Math.sin(auto.yaw),nz=Math.cos(auto.yaw),v=Math.abs(auto.v),dir=Math.sign(auto.v)||1,ex=cam.matrixWorld.elements;
    for(const o of all){const dx=o.x-auto.x,dz=o.z-auto.z,d=Math.hypot(dx,dz);if(d>260&&o.st==='kijk')continue;
      if((live||feest)&&d<70)near+=1/(1+d*.06);const al=(dx*fx+dz*fz)*dir,la=-dx*fz+dz*fx,bl=dx*nx+dz*nz,bs=-dx*nz+dz*nx;
      if(live&&Math.abs(bl)<(auto.lang||2.35)&&Math.abs(bs)<(auto.breed||1.12)&&o.h<1.1&&o.st!=='vlieg'&&o.st!=='lig'&&o.st!=='rol'){
        if(v>3.5){const k=cl(v,6,34),side=Math.sign(bs)||1;o.st='vlieg';o.t=0;o.vx=fx*dir*k*.5-nz*side*(1.5+r()*3);o.vz=fz*dir*k*.5+nx*side*(1.5+r()*3);o.vy=3.6+k*.15+r()*1.6;o.sx=-(5+r()*7);o.sz=(r()-.5)*9;o.stuit=0;if(!auto.breed&&dir>0&&v>8&&Math.abs(bs)<.85&&bl>.8&&r()<.55&&!all.some(q=>q.st==='rol')){o.st='rol';rolt=o;o.b0=Math.min(bl,2.3);o.bs=bs;o.duur=cl(17/v,.75,1.25);o.plof=0;o.h0=o.h;o.rz=0}raak++;hits++;rust=Math.min(rust,raak>1?1:0);gil(o,cam,1.7+r()*.8,.8,.7)}
        else{const s=Math.sign(bs)||1,u=(1.15-Math.abs(bs));o.x-=nz*s*u;o.z+=nx*s*u}}
      else if(live&&o.st==='kijk'&&v>5&&al>0&&al<v*.6+2&&Math.abs(la)<1.9){o.zag+=dt;if(o.zag>o.re){const s=Math.sign(la)||1;o.st='spring';o.t=0;const w=1.9+r()*1.1;o.vx=-fz*s*w;o.vz=fx*s*w;o.vy=1.7+r()*.7;if(Math.abs(la)<1.5&&d<14)gil(o,cam,.8+r()*.4,.45,3.5)}}
      else if(o.st==='kijk')o.zag=0;
      // beweging
      o.t+=dt;let c=.9,bob=0,run=0,flap=0;const G0=()=>track.ground(o.x,o.z,o.i);
      if(o.st==='spring'){o.x+=o.vx*dt;o.z+=o.vz*dt;o.vy-=9.8*dt;o.h=Math.max(0,o.h+o.vy*dt);o.g=G0();o.rz=0;flap=1;run=1;if(o.h<=0&&o.t>.2){o.st='terug';o.t=-1.2}}
      else if(o.st==='rol'){// rolt over motorkap, voorruit en dak en valt er achter af
        const k=Math.min(1,o.t/o.duur),b=o.b0+(-2.45-o.b0)*(k*.55+k*k*.45),s=o.bs*(1-k*.3);o.x=auto.x+nx*b-nz*s;o.z=auto.z+nz*b+nx*s;o.g=G0();o.a=auto.yaw+Math.PI;o.rx=k*Math.PI*2.5;o.rz=Math.sin(k*9)*.22;const wil=dak(b)+.24+.6*Math.abs(Math.cos(o.rx)),in_=Math.min(1,o.t*9);o.h=o.h0+(wil+(auto.y-o.g)-c-o.h0)*in_;flap=.8;run=.8;if(o.t>[.06,.3,.6][o.plof]*o.duur){o.plof++;snd.botsing(.5,'mens')}
        if(k===1||v<2){o.st='vlieg';o.t=0;o.stuit=0;const w=v*.45;o.vx=fx*dir*w-nz*s;o.vz=fz*dir*w+nx*s;o.vy=1.8;o.sx=5;o.sz=(r()-.5)*4}}
      else if(o.st==='vlieg'){o.x+=o.vx*dt;o.z+=o.vz*dt;o.vy-=9.8*dt;o.h+=o.vy*dt;o.rx+=o.sx*dt;o.rz+=o.sz*dt;o.g=G0();flap=1;run=1;if(o.h<-.65&&o.vy<0){if(o.stuit++<1){o.h=-.65;o.vy=Math.min(3.2,-o.vy*.38);o.vx*=.5;o.vz*=.5;o.sx*=.5;snd.burst(170,.22,.25)}else{o.st='lig';o.t=0;o.h=-.7;o.rx=wrap(o.rx);o.rz=wrap(o.rz);o.fx=o.rx>0?Math.PI/2:-Math.PI/2}}}
      else if(o.st==='lig'){const k=Math.min(1,dt*9);o.rx+=(o.fx-o.rx)*k;o.rz-=o.rz*k;o.h+=(-.72-o.h)*k;if(o.t>.55){o.st='op';o.t=0;schreeuw(o,d)}}
      else if(o.st==='op'){const k=cl(o.t/.5,0,1),e=k*k*(3-2*k);o.rx=o.fx*(1-e);o.rz=0;o.h=-.72*(1-e);if(k===1){o.st='boos';o.t=0;o.h=0}}
      else if(o.st==='boos'){// rent met gebalde vuist achter de auto aan
        o.a+=wrap(Math.atan2(-dx,-dz)-o.a)*Math.min(1,dt*9);if(d>2.6){const s=Math.min(d-2.5,(7.6+o.lui*1.6)*dt);const nx2=o.x-dx/d*s,nz2=o.z-dz/d*s,ob=world.hit(nx2,nz2,.35);if(ob){const ux=nx2-ob.x,uz=nz2-ob.z,ul=Math.hypot(ux,uz)||1;o.x=ob.x+ux/ul*(ob.r+.36);o.z=ob.z+uz/ul*(ob.r+.36);o.x+=-uz/ul*s;o.z+=ux/ul*s}else{o.x=nx2;o.z=nz2}run=1.15;bob=Math.abs(Math.sin(tt*13+o.ph))*.09}else bob=Math.abs(Math.sin(tt*10+o.ph))*.06;o.g=G0();if(live)schreeuw(o,d);if(o.t>11||d>190||Math.hypot(o.x-o.hx,o.z-o.hz)>85){o.st='terug';o.t=-1.2}}
      else if(o.st==='terug'){if(o.t>0){const ax=o.hx-o.x,az=o.hz-o.z,l=Math.hypot(ax,az);if(l<.25){o.st='kijk';o.x=o.hx;o.z=o.hz}else{o.a+=wrap(Math.atan2(ax,az)-o.a)*Math.min(1,dt*8);const s=Math.min(l,3*dt);o.x+=ax/l*s;o.z+=az/l*s;run=.7;bob=Math.abs(Math.sin(tt*9+o.ph))*.05}}else flap=.35;o.g=G0()}
      if((o.st==='kijk'||o.st==='terug'&&o.t<0)&&d<90)o.a+=wrap(Math.atan2(-dx,-dz)-o.a)*Math.min(1,dt*5);
      const wil=o.st==='kijk'&&(live&&d<(o.lui>.3?55:14)||feest&&d<45)?1:0;o.juich+=(wil-o.juich)*Math.min(1,dt*5);if(o.juich>.05&&o.lui>.5)bob+=Math.abs(Math.sin(tt*6.5+o.ph))*.13*o.juich;
      if(d>ver||!zie(o.x,o.g+o.h+1,o.z,1.6)&&!zie(o.x+3.6,o.g+.6,o.z-3.2,5.4))continue;// buiten beeld, en de schaduw (lage zon uit het zuidwesten) ook
      // houding: elk gewricht loopt soepel naar de gewenste stand
      const st=o.st,wacht=st==='kijk'||st==='terug'&&o.t<0;houding(o,tt,{run,flap,juich:o.juich,boos:st==='boos',lig:st==='lig',op:st==='op'?Math.max(.001,cl(o.t/.5,0,1)):0,kijk:wacht&&d<90?cl(wrap(Math.atan2(-dx,-dz)-o.a),-1,1):0},o.wil);
      const vers=Math.abs(tt-o.gezien)>.5,kz=vers?1:Math.min(1,dt*(flap||run?22:11));o.gezien=tt;for(let i=0;i<HOU;i++)o.hou[i]+=(o.wil[i]-o.hou[i])*kz;const zw=st==='vlieg'||st==='rol'||st==='lig'||st==='op'||o.h>.02?0:zak(o.hou);o.zakt+=(zw-o.zakt)*(vers?1:Math.min(1,dt*25));
      // tekenen: draaipunt op heuphoogte
      B.makeRotationY(o.a).multiply(Q.makeRotationFromEuler(E.set(o.rx,0,o.rz)));B.setPosition(o.x,o.g+(c+o.h+bob)*o.k,o.z);B.scale(V.set(o.k,o.k,o.k)).multiply(Q.makeTranslation(0,-c-o.zakt,0));
      const cd=Math.hypot(o.x-ex[12],o.z-ex[14]);let l=cd<maat[0]?0:cd<maat[1]?1:2;while(l<2&&n[l]>=MAX[l])l++;M[l].userData.zet(n[l]++,B,o.hou,o.uit)}
    M.forEach((m,i)=>m.userData.klaar(n[i]));
    snd.crowd(feest?Math.min(1.7,near/11):live?Math.min(1,near/9):0);return raak}
  return{group,update,reset,all,quality(q){ver=[95,160,230][q];maat=DICHT[q];for(const m of M)m.castShadow=q>0},get rolt(){return rolt},get hits(){return hits}}}
