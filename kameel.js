// Kamiel de kameel (eigen ontwerp): twee bulten, een ruiter ertussen en een draagplank opzij voor wie meerijdt. Zelfde aanroep als super.js.
import*as T from'three';import{V,cl,bak,stoffen}from'./kit.js';import{step,pilot,snap}from'./physics.js';import{burst}from'./sound.js';
const PI=Math.PI,VEL='#b98d58',DON='#7a5530',LI='#cfa873',HEUP=1.2,L1=.56,L2=.56;
const DEKKEN=[{id:'rood',name:'rood dekkleed',k:'#a5231c'},{id:'blauw',name:'blauw dekkleed',k:'#1f4f8f'},{id:'groen',name:'groen dekkleed',k:'#2f6b34'},{id:'oranje',name:'oranje dekkleed',k:'#e0701a'}];
export function maakKameel(){
  const group=new T.Group,body=new T.Group,M=stoffen();group.name='kameel';group.add(body);M.mat.roughness=.92;M.mat.metalness=0;M.lak.roughness=.85;M.lak.clearcoat=0;M.lak.metalness=0;
  const B=bak(M,'kam-'),{doos,buis,pijp,bol,slang}=B;
  // romp, bulten en wollige kraag
  slang('mat',[[0,1.42,-1.02,.04,.04],[0,1.43,-.92,.25,.27],[0,1.4,-.58,.38,.41],[0,1.32,0,.42,.46],[0,1.32,.48,.38,.45],[0,1.36,.8,.27,.35],[0,1.4,1,.05,.06]],VEL,34,26);
  for(const[z,h]of[[-.52,.36],[.5,.38]]){bol('mat',0,1.8,z,.24,h,.27,VEL,z<0?-.1:.1);bol('mat',.02,1.98,z,.17,h*.62,.19,DON,z<0?-.14:.14)}
  for(const s of[1,-1]){bol('mat',s*.22,1.28,.62,.17,.34,.24,VEL);bol('mat',s*.23,1.28,-.68,.18,.36,.28,VEL)}bol('mat',0,1.12,.86,.2,.27,.2,DON,.3);
  // dekkleed en zadel tussen de bulten
  {const g=new T.CylinderGeometry(.475,.475,.5,28,1,true,-1.9,3.8).rotateX(-PI/2);B.zet('lak',g.translate(0,1.36,0))}slang('mat',[[0,1.84,-.2,.17,.05],[0,1.85,0,.2,.07],[0,1.87,.2,.15,.05]],'#5b3018',16,16);pijp('mat',[[-.11,1.88,.21],[-.1,2,.24],[.1,2,.24],[.11,1.88,.21]],.016,'#3a1e0f',18);
  // draagplank rechts met stoel en kratje voor de koelkast, links hooi en een watervat als tegenwicht
  for(const z of[-.25,.25]){pijp('mat',[[-1.38,.82,z],[-.62,1.35,z*.9],[-.3,1.78,z*.8],[.3,1.78,z*.8],[.62,1.35,z*.9],[1.2,.86,z]],.018,'#8d7444',34);pijp('mat',[[-.56,.82,z],[-.5,1.3,z],[-.36,1.7,z*.9]],.018,'#8d7444',18)}
  doos('mat',-1.02,.8,-.17,1,.045,2.16,'#8a5a30');for(let k=0;k<6;k++)doos('mat',-1.02,.826,-1.05+k*.35,1,.008,.02,'#5f3c1e');for(const x of[-1.5,-.54])doos('mat',x,.84,-.17,.03,.06,2.16,'#6d4524');
  doos('mat',-1.1,.85,-.14,.36,.1,.34,'#6d4524');doos('mat',-1.1,.91,-.14,.42,.07,.5,DEKKEN[0].k);doos('mat',-1.1,1.18,-.535,.38,.58,.06,'#8a5a30',-.12);doos('mat',-.72,.955,-1.02,.46,.27,.4,'#a5723d');
  doos('mat',.88,.8,-.05,.72,.045,1.5,'#8a5a30');for(const z of[-.56]){doos('mat',.88,1,z,.62,.36,.54,'#c8a548',0,.05*z);for(const q of[-.13,.13])doos('mat',.88,1,z+q,.635,.375,.018,'#6b4a1f',0,.05*z)}buis('mat',[.88,.83,.62],[.88,1.27,.62],.15,'#3b6a86',.15,24);buis('mat',[.88,1.27,.62],[.88,1.31,.62],.06,'#1d2428');
  B.klaar(body);
  // hals en kop scharnieren bij de schouder
  const H=bak(M,'hals-');H.slang('mat',[[0,0,-.12,.17,.24],[0,-.05,.18,.16,.22],[0,.05,.46,.125,.165],[0,.36,.62,.105,.13],[0,.68,.67,.1,.115],[0,.84,.7,.09,.1]],VEL,30,20);H.slang('mat',[[0,-.26,.1,.06,.1],[0,-.18,.42,.07,.11],[0,.14,.68,.05,.08],[0,.5,.76,.03,.05]],DON,18,12);const hals=H.klaar();hals.position.set(0,1.42,.84);body.add(hals);
  const K=bak(M,'kop-');K.slang('mat',[[0,.05,-.13,.05,.06],[0,.05,-.04,.115,.13],[0,.03,.1,.105,.115],[0,-.02,.27,.075,.08],[0,-.05,.38,.082,.078],[0,-.06,.45,.05,.05]],VEL,24,18);K.bol('mat',0,.15,-.05,.09,.07,.1,DON);for(const s of[1,-1]){K.bol('mat',s*.1,.09,.08,.026,.03,.034,'#17100a');K.bol('mat',s*.103,.118,.08,.034,.014,.044,VEL);for(let k=0;k<4;k++)K.buis('mat',[s*.118,.105,.06+k*.014],[s*.15,.112,.055+k*.02],.0025,'#17100a',.001,5);K.bol('mat',s*.12,.16,-.08,.045,.03,.02,LI,0,s*.7);K.bol('mat',s*.035,-.02,.435,.014,.009,.012,'#241509');K.pijp('mat',[[s*.09,.02,.3],[s*.12,.06,.05],[s*.09,.14,-.1]],.008,'#5b1712',14)}K.pijp('mat',[[-.085,.02,.3],[0,.045,.34],[.085,.02,.3]],.009,'#5b1712',12);K.bol('mat',0,-.115,.41,.045,.02,.05,LI);const kop=K.klaar();kop.position.set(0,.86,.7);hals.add(kop);
  // onderkaak: kauwt
  const J=bak(M,'kaak-');J.slang('mat',[[0,0,0,.05,.035],[0,-.02,.16,.05,.035],[0,-.02,.29,.045,.03],[0,-.02,.33,.02,.015]],LI,14,12);const kaak=J.klaar();kaak.position.set(0,-.07,.08);kop.add(kaak);
  const S=bak(M,'staart-');S.slang('mat',[[0,0,0,.035,.035],[0,-.25,-.06,.025,.025],[0,-.45,-.05,.02,.02]],VEL,12,8);S.bol('mat',0,-.52,-.05,.04,.1,.04,DON);const staart=S.klaar();staart.position.set(0,1.48,-1);body.add(staart);
  // poten: bovenstuk en onderstuk met brede zool
  const po=[],bo=bak(M,'dij-'),on=bak(M,'poot-');bo.slang('mat',[[0,.12,0,.13,.16],[0,-.2,0,.1,.12],[0,-L1,0,.066,.07]],VEL,14,14);bo.bol('mat',0,-L1,0,.075,.08,.08,DON);on.slang('mat',[[0,.02,0,.062,.066],[0,-.3,0,.045,.048],[0,-L2+.06,0,.055,.055]],VEL,14,12);on.bol('mat',0,-L2+.02,.04,.1,.055,.13,LI);for(const s of[1,-1])on.bol('mat',s*.045,-L2+.005,.155,.025,.02,.025,'#3a2614');const b0=bo.klaar(),o0=on.klaar();
  for(const[x,z]of[[.24,.6],[-.24,.6],[.24,-.68],[-.24,-.68]]){const u=new T.Group,l=new T.Group;u.add(b0.clone(),l);l.add(o0.clone());l.position.y=-L1;u.position.set(x,HEUP-.02,z);group.add(u);po.push({u,l,neer:true})}
  // ruiter met helm, wijdbeens tussen de bulten, teugels in de hand
  const R=bak(M,'ruiter-'),C=bak(M,'helm-'),PAK='#24405f';R.slang('mat',[[0,1.86,-.02,.17,.14],[0,2.05,-.03,.165,.125],[0,2.26,-.03,.195,.115],[0,2.38,-.025,.14,.085],[0,2.44,-.02,.055,.055],[0,2.5,-.01,.05,.05]],PAK);R.doos('mat',0,2.2,.085,.1,.2,.012,'#e8e2d2',-.05);for(const s of[1,-1]){R.pijp('mat',[[s*.1,1.92,0],[s*.38,1.84,.18],[s*.5,1.55,.2],[s*.51,1.28,.08]],.072,PAK,24);R.bol('mat',s*.51,1.2,.14,.05,.055,.13,'#17181a');R.pijp('mat',[[s*.2,2.33,-.02],[s*.29,2.12,.06],[s*.13,2.06,.3]],.045,PAK,18);R.bol('mat',s*.12,2.06,.34,.042,.042,.05,'#17181a')}
  C.bol('mat',0,2.62,0,.135,.15,.16,'#eeeae0');C.bol('mat',0,2.62,.05,.112,.05,.125,'#15181c');C.doos('mat',0,2.7,.14,.2,.015,.08,'#a5231c',-.15);C.doos('mat',0,2.772,-.01,.05,.008,.16,'#a5231c');const lijf=R.klaar(),helm=C.klaar();body.add(lijf,helm);
  // teugels lopen van de handen naar de kop en worden elke beeldstap bijgetrokken
  const TG=new T.BufferGeometry,tp=new Float32Array(2*13*3*2),ti=[];for(let s=0;s<2;s++)for(let k=0;k<12;k++){const q=(s*13+k)*2;ti.push(q,q+1,q+2,q+1,q+3,q+2)}TG.setAttribute('position',new T.BufferAttribute(tp,3));TG.setIndex(ti);const teugel=new T.Mesh(TG,new T.MeshBasicMaterial({color:'#3a120e',side:T.DoubleSide}));teugel.frustumCulled=false;body.add(teugel);const q=V(0,0,0);
  const eye=new T.Object3D,eyeBij=new T.Object3D;eye.position.set(0,2.62,.06);eyeBij.position.set(-1.08,1.76,-.2);body.add(eye,eyeBij);
  let fase=0,t=0,gal=0,gang=0,schrik=0,vs=0;
  function update(s,dt){const v=s.speed,a=Math.abs(v);t+=dt;vs+=(a-vs)*Math.min(1,dt*6);gal=cl((vs-7)/6);gang=cl(vs/2.2);
    // paslengte groeit mee met de snelheid; telgang (links samen, rechts samen) gaat over in galop
    fase=(fase+Math.sign(v||1)*Math.min(3.4,a/(2+a*.16))*dt+10)%1;
    for(let i=0;i<4;i++){const vr=i<2,tel=(i&1?.5:0)+(vr?.08:0),ga=(vr?.5:0)+(i&1?.13:0);const f=(fase+tel*(1-gal)+ga*gal)*2*PI,z=(.34+.36*gal)*gang,p=po[i],h=-Math.sin(f)*z,til=Math.max(0,Math.cos(f))*gang;p.u.rotation.x=h+(vr?0:.04)-(til*.25*gal);p.l.rotation.x=til*(.75+.75*gal);p.u.rotation.z=(i&1?-1:1)*.03;const neer=Math.cos(f)<0;p.klap=neer&&!p.neer&&a>.6;p.neer=neer}
    const g2=fase*4*PI,g1=fase*2*PI,dy=gang*(.025*Math.sin(g2)*(1-gal)+.085*Math.sin(g1)*gal);schrik=Math.max(0,schrik-dt*1.4);
    body.position.y=dy+cl(((s.susp?.[0]||0)+(s.susp?.[3]||0))/2,-.05,.05);body.rotation.set(-(s.pitch||0)*.6+gal*gang*.05*Math.cos(g1),0,-(s.roll||0)*.6+(1-gal)*gang*.022*Math.sin(g1));
    hals.rotation.set(-.05+gal*.32+gang*(.05+gal*.09)*Math.sin(g1+.8)-schrik*.35,s.steer*-.22,0);kop.rotation.set(.1-gal*.3-gang*.07*Math.sin(g1+.8)+schrik*.3,s.steer*-.2+(1-gang)*.35*Math.sin(t*.4),0);kaak.rotation.set(.1+.09*Math.sin(t*5)+schrik*.5,.12*Math.cos(t*5),0);staart.rotation.set(.1+gal*.9+.1*Math.sin(t*7),0,.25*Math.sin(t*2.3));
    lijf.position.y=helm.position.y=-dy*.35;eye.position.y=2.62-dy*.75;eye.rotation.x=-body.rotation.x*.7;eye.rotation.z=-body.rotation.z*.5;
    hals.updateMatrix();kop.updateMatrix();for(let z=0;z<2;z++){const S2=z?-1:1;q.set(S2*.09,.02,.3).applyMatrix4(kop.matrix).applyMatrix4(hals.matrix);for(let k=0;k<=12;k++){const u=k/12,o=(z*13+k)*6,x=S2*.12+(q.x-S2*.12)*u,y=2.06-dy*.35+(q.y-2.06+dy*.35)*u-.16*Math.sin(u*PI)*(1-gal*.6),zz=.36+(q.z-.36)*u;tp[o]=tp[o+3]=x;tp[o+1]=y+.007;tp[o+4]=y-.007;tp[o+2]=tp[o+5]=zz}}TG.attributes.position.needsUpdate=true}
  const setLook=id=>{const l=DEKKEN.find(l=>l.id===id)||DEKKEN[0];M.lak.color.set(l.k)};setLook('rood');update({speed:0,steer:0},.001);
  // hoefslag, opspattend zand en een brul bij een klap
  const w=V(0,0,0);let klap=0,brulT=0;function extra(s,dt,puff,c){const los=/dirt|grass/.test(c.surf||''),a=Math.abs(s[4]);brulT-=dt;for(const p of po)if(p.klap&&s[12]&4){burst(los?150:420,.05,Math.min(.16,.05+a*.004),los?'lowpass':'bandpass');if(los)for(let k=0;k<2;k++){w.set(0,-L2,0).applyMatrix4(p.l.matrixWorld);puff(w.x,w.y+.05,w.z,(Math.random()-.5)*1.4,.5+Math.random()*.7,(Math.random()-.5)*1.4,.8,.35+Math.random()*.25,[.62,.53,.4,.16])}}
    if(c.hit>.25&&klap<.1&&brulT<0){brulT=1.2;schrik=1;for(let k=0;k<5;k++)setTimeout(()=>burst(210-k*18,.22,.34),k*75)}klap=c.hit}
  // geen motor: de klanken van de auto gaan uit, wind en ondergrond blijven
  function motor({n,S,l,v}){S(n.eg.gain,0);for(const k of[n.tur,n.tur2,n.zuig,n.piep,n.piep2,n.skid,n.sis])S(k[1].gain,0);S(n.road[1].gain,0);S(n.wind[1].gain,l*Math.min(1,v/50)**2*.3)}
  const nieuw=c=>Object.assign(c,{strak:true}),simulate=(c,track,eind,skill)=>{nieuw(c);const rec=[];let f=0,ml=0;while(c.i<eind&&c.t<900){step(c,pilot(c,track,skill),1/120,track,null);ml=Math.max(ml,Math.abs(c.lat));if(f++%6===0)rec.push(snap(c))}return{time:c.t,rec,maxLat:ml,end:c.i}};
  return{id:'kameel',dier:true,hoog:1,arneMee:true,open:true,plek:[-.72,.54,.1],plekS:[1.24,.35,.2],intro:'Op kameel Kamiel door {baan}: vier poten, twee bulten en geen motor. ',nat:'Het is nat, dus zijn zolen glijden wat eerder weg.',droog:'Hij heeft vanmorgen al gedronken, dus gas erop.',stap:'Op de kameel',extra,motor,
    model:{group,body,eye,eyeBij,bij:new T.Object3D,hideInCockpit:[helm,lijf],rijder:[helm,lijf],update,setLook,looks:DEKKEN.map(({id,name})=>({id,name}))},step,pilot,snap,nieuw,simulate,pace:{}}}
