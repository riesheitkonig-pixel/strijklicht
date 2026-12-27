// De Pijlstaart (eigen ontwerp en eigen rijgedrag): stuntracer met losse wielen. Veel grip, driften met een duw bij het uitkomen, en echte versnellingen die ertoe doen.
import*as T from'three';import{cl,bak,stoffen}from'./kit.js';import{step as stap,pilot,snap}from'./physics.js';
const PI=Math.PI,TAU=PI*2,DX=.36,ZW='#131416',ST='#b9bec2';
const LAKKEN=[{id:'mint',name:'mintgroen',k:'#1fae8a'},{id:'koraal',name:'koraalrood',k:'#e2493b'},{id:'nacht',name:'nachtblauw',k:'#1c2f74'},{id:'room',name:'roomwit',k:'#e9e2d0'}];
// ---- rijgedrag ----
const nieuw=c=>Object.assign(c,{strak:true,snel:1.55,kracht:24,greep:1.32,glijVerlies:.35,glijT:0,duw:0,plakT:0,luT2:0});
// eigen model: (1) elke versnelling trekt het hardst net onder het schakelpunt, laag schakelen na een fout kost dus tijd; (2) na een landing drukt hij zich even vast;
// (3) hard remmen terwijl je stuurt schuift rechtdoor, behalve in een drift; (4) heel licht schuiven op hoge snelheid met vol gas loopt net iets harder
const TREK=[1.28,1.2,1.1,1.02,.96,.9];
export function step(c,inp,dt,track,q){const was=c.glijd,g=Math.max(1,c.gear)-1,rp=cl(c.rpm,0,1),vol=.8+.34*Math.sin(Math.PI*Math.min(1,.12+rp*.62));
  c.plakT=c.ground?(c.luT2>.18?.4:Math.max(0,c.plakT-dt)):c.plakT;c.luT2=c.ground?0:c.air;
  c.kracht=22.5*TREK[g]*vol;c.greep=1.32*(c.plakT>0?1.22:1)*(inp.brake>.3&&!c.glijd&&Math.abs(c.st)>.3?.72:1);
  const uit=stap(c,inp,dt,track,q),sl=Math.abs(c.slip);if(c.ground&&!c.glijd&&!c.bugs&&inp.gas>.9&&c.v>50&&c.v<94&&sl>.03&&sl<.16)c.v+=2.4*dt;
  // drift: hoe langer je hem vasthoudt, hoe harder hij wegschiet als je hem rechtzet
  if(c.glijd)c.glijT=Math.min(1.6,(c.glijT||0)+dt);else{if(was&&c.glijT>.35&&c.v>8)c.duw=.25+c.glijT*.35;c.glijT=0}
  if(c.duw>0){c.duw=Math.max(0,c.duw-dt);if(inp.gas>.3&&c.ground&&c.v<92){c.v+=9*dt;c.boost=1}}
  return uit}
function motor({n,S,s,l,v,A}){const t=A.currentTime,r=s.rpm,f=66+r*390;n.osc.forEach(([o,k])=>S(o.frequency,f*k*(1+.006*Math.sin(t*47))));S(n.lp.frequency,520+r*2600+s.gas*1200);S(n.eg.gain,l*(.06+s.gas*.1));for(const k of[n.tur2,n.zuig])S(k[1].gain,0);S(n.tur[0].frequency,1500+r*2600);S(n.tur[1].gain,l*(.02+s.gas*.05));S(n.wind[1].gain,l*Math.min(1,v/65)**2*.28)}
function simulate(c,track,eind,skill){nieuw(c);const rec=[];let f=0,ml=0;while(c.i<eind&&c.t<900){step(c,pilot(c,track,skill),1/120,track,null);ml=Math.max(ml,Math.abs(c.lat));if(f++%6===0)rec.push(snap(c))}return{time:c.t,rec,maxLat:ml,end:c.i}}
// ---- model ----
export function maakStunt(){
  const group=new T.Group,body=new T.Group,M=stoffen();group.name='stunt';group.add(body);M.rem=new T.MeshStandardMaterial({color:'#5a0705',emissive:'#ff1a08',emissiveIntensity:1});M.licht=new T.MeshStandardMaterial({color:'#fff',emissive:'#dff1ff',emissiveIntensity:2});M.gloed=new T.MeshStandardMaterial({color:'#16343a',emissive:'#39e0d0',emissiveIntensity:.6});M.glas=new T.MeshPhysicalMaterial({color:'#9fc6cf',transparent:true,opacity:.28,roughness:.05,depthWrite:false,side:T.DoubleSide});
  const B=bak(M,'stunt-'),{doos,buis,pijp,slang,zet}=B;
  // neus, kuip, zijkasten en motordek
  slang('lak',[[0,.38,.72,.6,.2],[0,.38,1.05,.5,.18],[0,.34,1.5,.33,.13],[0,.29,1.95,.2,.08],[0,.27,2.2,.06,.03]],'#fff',34,28);slang('mat',[[0,.5,.84,.16,.075],[0,.47,1.2,.12,.06],[0,.4,1.6,.07,.04]],ZW,16,16);
  doos('mat',0,.245,.02,1.36,.05,1.66,ZW);for(const s of[1,-1]){doos('lak',s*.68,.42,.05,.05,.38,1.6);pijp('lak',[[s*.68,.61,.86],[s*.69,.63,.1],[s*.67,.66,-.76]],.04,'#fff',24);slang('lak',[[s*.86,.36,.62,.04,.09],[s*.88,.37,.45,.13,.15],[s*.88,.36,-.2,.15,.15],[s*.8,.36,-.85,.1,.12],[s*.7,.36,-1.05,.03,.05]],'#fff',26,20);zet('mat',new T.CircleGeometry(.1,20).scale(1,1.1,1).translate(s*.88,.37,.6),ZW);doos('gloed',s*1.025,.36,.02,.012,.025,.75)}
  slang('lak',[[0,.36,-.74,.62,.17],[0,.36,-1.15,.5,.16],[0,.36,-1.6,.32,.13],[0,.38,-1.95,.18,.09]],'#fff',26,26);doos('mat',0,.525,-1.12,.5,.03,.44,ZW);for(let k=0;k<5;k++)doos('mat',0,.5-k*.022,-1.42-k*.07,.36-k*.03,.012,.03,ZW);
  // vleugels, vin en diffusor
  doos('mat',0,.2,2.05,1.75,.022,.32,ZW,.08);doos('lak',0,.27,1.93,1.6,.018,.16,'#fff',.22);for(const s of[1,-1]){doos('lak',s*.875,.27,2.02,.02,.18,.4);doos('mat',s*.42,.8,-1.92,.03,.62,.2,ZW,.18);doos('lak',s*.84,1.12,-2.02,.022,.3,.46)}doos('mat',0,1.1,-2.02,1.68,.025,.34,ZW,-.14);doos('lak',0,1.2,-2.16,1.68,.02,.16,'#fff',-.45);doos('rem',0,1.12,-2.2,.5,.03,.02);doos('rem',0,.42,-2.03,.22,.05,.03);for(let k=-3;k<=3;k++)doos('mat',k*.16,.22,-1.85,.014,.16,.4,ZW);
  for(const s of[1,-1]){zet('staal',new T.CylinderGeometry(.05,.05,.24,20,1,true).rotateX(PI/2).translate(s*.1,.5,-1.86),ST);doos('licht',s*.3,.4,1.62,.14,.025,.05,'#fff',0,s*.5)}
  // wielophanging en beugel
  for(const s of[1,-1])for(const z of[1.35,-1.35])for(const[y,q]of[[.27,.14],[.27,-.14],[.42,.12],[.42,-.12]])buis('staal',[s*(z>0?.3:.36),y,z+q*1.6],[s*.8,y+.02,z],.014,'#3a3d40',.014,8);pijp('mat',[[-.6,.62,-.76],[-.54,1.3,-.8],[0,1.46,-.82],[.54,1.3,-.8],[.6,.62,-.76]],.032,ZW,34);
  // stoelen, dashboard en ruitje
  doos('mat',DX,.38,-.26,.36,.1,.46,'#262a2e');doos('mat',DX,.78,-.56,.36,.62,.08,'#262a2e',-.14);doos('mat',-DX-.02,.36,-.22,.4,.09,.5,'#262a2e');doos('mat',-DX-.04,.72,-.68,.38,.62,.06,'#262a2e',-.08);doos('mat',0,.6,.72,1.26,.12,.16,ZW);doos('gloed',DX,.665,.655,.2,.05,.01,'#fff',-.5);B.klaar(body);
  {const g=new T.CylinderGeometry(.68,.74,.2,32,1,true,-1,2).scale(1,1,.45);const m=new T.Mesh(g,M.glas);m.position.set(0,.74,.56);m.renderOrder=3;body.add(m)}
  // bestuurder
  const H=bak(M,'helm-'),L=bak(M,'lijf-'),PAK='#24272b';H.bol('mat',DX,1.24,-.32,.135,.15,.16,'#efeae0');H.bol('mat',DX,1.24,-.27,.112,.05,.125,'#0f1720');H.doos('mat',DX,1.33,-.19,.2,.014,.08,'#1fae8a',-.15);
  L.slang('mat',[[DX,.44,-.34,.16,.13],[DX,.66,-.37,.17,.13],[DX,.9,-.38,.195,.115],[DX,1.02,-.37,.14,.085],[DX,1.08,-.36,.055,.055],[DX,1.16,-.34,.05,.05]],PAK);for(const s of[1,-1]){L.pijp('mat',[[DX+s*.09,.5,-.28],[DX+s*.12,.6,.06],[DX+s*.1,.42,.4],[DX+s*.09,.33,.56]],.07,PAK,22);L.bol('mat',DX+s*.09,.32,.62,.045,.05,.11,ZW);L.pijp('mat',[[DX+s*.19,.97,-.37],[DX+s*.27,.76,-.14],[DX+s*.15,.8,.13]],.043,PAK,18);L.bol('mat',DX+s*.14,.81,.17,.04,.045,.045,'#1fae8a')}
  const helm=H.klaar(),lijf=L.klaar();body.add(helm,lijf);const sb=bak(M,'stuur-');sb.doos('mat',0,0,0,.2,.1,.03,ZW);for(const s of[1,-1])sb.pijp('mat',[[s*.09,.06,0],[s*.15,.05,0],[s*.15,-.06,0],[s*.09,-.06,0]],.016,ZW,14);sb.doos('gloed',0,.02,-.017,.1,.035,.004);const as=new T.Group,stuur=sb.klaar();as.position.set(DX,.8,.2);as.rotation.x=.45;as.add(stuur);body.add(as);
  const w1=bak(M,'wiel-');w1.lat('mat',[[.21,-.15],[.32,-.16],[.345,-.12],[.345,.12],[.32,.16],[.21,.15]],'#161617',g=>g.rotateZ(-PI/2),52);w1.lat('staal',[[0,.09],[.05,.12],[.07,.08],[.19,.11],[.215,.14]],'#50565b',g=>g.rotateZ(-PI/2),40);w1.lat('mat',[[0,-.08],[.21,-.1]],ZW,g=>g.rotateZ(-PI/2),24);for(let k=0;k<7;k++)w1.doos('lak',.115,Math.cos(k/7*TAU)*.13,Math.sin(k/7*TAU)*.13,.012,.13,.035,'#fff',k/7*TAU);const wiel=w1.klaar(),wl=[0,1,2,3].map(i=>{const s=i&1?-1:1,st=new T.Group,sp=new T.Group,w=i?wiel.clone():wiel;if(s<0)w.rotation.y=PI;sp.add(w);st.add(sp);st.position.set(s*.9,.345,i<2?1.35:-1.35);group.add(st);return{st,sp,rol:0}});
  // vlammetjes uit de uitlaten tijdens de duw na een drift
  const vm=new T.MeshBasicMaterial({color:'#5fe8ff',transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}),vlam=[1,-1].map(s=>{const m=new T.Mesh(new T.ConeGeometry(.055,1,16,1,true).rotateX(-PI/2).translate(0,0,-.5),vm);m.position.set(s*.1,.5,-1.98);m.visible=false;m.renderOrder=14;body.add(m);return m});let duwt=0;
  const eye=new T.Object3D,eyeBij=new T.Object3D;eye.position.set(DX,1.27,-.22);eyeBij.position.set(-DX,1.27,-.22);body.add(eye,eyeBij);
  function update(s,dt){for(let i=0;i<4;i++){const w=wl[i];w.rol=(w.rol+(s.wiel?s.wiel[i]:s.speed+(i>1?(s.spin||0)*12:0))*dt/.345)%TAU;w.sp.rotation.x=w.rol;if(i<2)w.st.rotation.y=-s.steer*.45;w.st.position.y=.345+cl(s.susp?.[i]||0,-.04,.04)}body.rotation.z=-(s.roll||0)*.5;body.rotation.x=-(s.pitch||0)*.6;stuur.rotation.z=-s.steer*1.5;M.rem.emissiveIntensity=s.brake>.05?3.6:1;M.gloed.emissiveIntensity=.6+(s.boost||0)*1.6;duwt=Math.max(0,duwt-dt);for(const v of vlam){v.visible=duwt>0;v.scale.z=.5+Math.random()*.5}}
  const extra=(s,dt,puff,c)=>{if(c.duw>0)duwt=.06};
  const setLook=id=>{const l=LAKKEN.find(l=>l.id===id)||LAKKEN[0];M.lak.color.set(l.k)};setLook('mint');update({speed:0,steer:0},.001);
  return{id:'stunt',open:true,plek:[0,0,.02],intro:'In de Pijlstaart door {baan}: stuntracer van ruim 300. Tik de rem aan in de bocht om te driften; zet hem recht en hij schiet weg. ',nat:'Het is nat, dus de drift duurt langer.',droog:'Rem in de lucht houdt hem recht.',stap:'In de stuntracer',extra,motor,
    model:{group,body,eye,eyeBij,bij:new T.Object3D,hideInCockpit:[helm],rijder:[helm,lijf],update,setLook,looks:LAKKEN.map(({id,name})=>({id,name}))},step,pilot,snap,nieuw,simulate,pace:{}}}
