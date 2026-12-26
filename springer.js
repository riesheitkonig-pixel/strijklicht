// Blauw hatchbackje dat de Dollemansstraat uit komt, over de Zutphen-Emmerikseweg springt en de Wolfsstraat in verdwijnt, precies als jij er vanuit Toldijk zo'n 100 meter voor zit.
// Zelfde model als de geparkeerde auto's (zonder merk of kenteken). Alleen beeld en geluid: je kunt er niet tegenaan rijden.
import{gedeeld,maakWagens}from'./wagens.js';
const PAD=[[228.3,-1212.8],[204.4,-1213.9],[180.4,-1214.6],[144.4,-1215.4],[128.3,-1215.3],[124.3,-1215.2],[120.3,-1214.9],[116.3,-1214.6],[108.3,-1213.7],[100.4,-1212.6],[84.6,-1209.9],[75.7,-1208.6],[65.8,-1207.5],[30,-1203.9],[14,-1202.3],[10.1,-1202],[6.1,-1201.8],[-1.9,-1201.6],[-9.9,-1201.7],[-25.9,-1202.6],[-65.7,-1206.7],[-101.5,-1210.6],[-133.3,-1214],[-145.2,-1215.2],[-153.2,-1216.3],[-165,-1218.1],[-168.9,-1219],[-172.8,-1220.1],[-180.3,-1222.8],[-184,-1224.3],[-187.7,-1225.8],[-191.3,-1227.5],[-194.9,-1229.3],[-198.4,-1231.2],[-201.8,-1233.3],[-205,-1235.7],[-208.2,-1238.1],[-211.3,-1240.6],[-214.2,-1243.3],[-217,-1246.1],[-219.8,-1249],[-222.5,-1251.9],[-227.7,-1258],[-230.1,-1261.2],[-232.4,-1264.5],[-238.7,-1274.6],[-259.7,-1308.7],[-278.7,-1339.3],[-287.5,-1352.6],[-292,-1359.2],[-294.4,-1362.5],[-309.1,-1381.3],[-329.7,-1405.8]];// middellijn van beide straten uit de open kaartdata
const KRUIS=[75.4,-1208.8],AF=91,NEER=53,V=26,AANLOOP=88,HOOG=3,VER=100;
export function maakSpringer(T,track,{puff,snd}){if(!track.P.some(p=>p.road==='Dollemansstraat'))return null;
  const L=[0];for(let i=1;i<PAD.length;i++)L.push(L[i-1]+Math.hypot(PAD[i][0]-PAD[i-1][0],PAD[i][1]-PAD[i-1][1]));const eind=L.at(-1);
  const op=s=>{s=Math.min(eind-.01,Math.max(0,s));let i=0;while(L[i+1]<s)i++;const f=(s-L[i])/(L[i+1]-L[i]);return[PAD[i][0]+(PAD[i+1][0]-PAD[i][0])*f,PAD[i][1]+(PAD[i+1][1]-PAD[i][1])*f]},bij=x=>{let s=0;while(op(s)[0]>x&&s<eind)s+=.1;return s};
  const sA=bij(AF),sN=bij(NEER),s0=Math.max(4,sA-AANLOOP),H=(x,z)=>track.ground(x,z);
  const[W]=gedeeld()||maakWagens(T),geo=W.fijn.clone();geo.setAttribute('aEigen',new T.InstancedBufferAttribute(new Float32Array([0,.075,.36]),3));
  const m=new T.InstancedMesh(geo,W.mat,1),d=new T.Object3D;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.visible=false;m.name='springer';d.rotation.order='YXZ';d.scale.set(.95,.97,.95);
  let s=0,bezig=false,klaar=false,veer=9,toet=false;
  const reset=()=>{bezig=klaar=toet=false;m.visible=false;veer=9};
  // a = speler {x,z,v}; oor = plek van de camera
  function update(dt,a,oor){const D=Math.hypot(a.x-KRUIS[0],a.z-KRUIS[1]);if(klaar&&!bezig&&D>420)klaar=false;
    if(!bezig){if(klaar||a.z<KRUIS[1]+40||Math.abs(a.x-KRUIS[0])>60||Math.abs(a.v)<5||D>VER+Math.abs(a.v)*(sA-s0)/V)return;bezig=klaar=true;toet=false;s=s0;veer=9;m.visible=true}
    const oud=s;s+=(V+(s>sN+20?Math.min(6,(s-sN-20)*.1):0))*dt;if(s>=eind-3){bezig=false;m.visible=false;return}
    const[x,z]=op(s),[x1,z1]=op(s+1.3),[x0,z0]=op(s-1.3),h=Math.atan2(x1-x0,z1-z0),af=Math.hypot(x-oor.x,z-oor.z),k=1/(1+(Math.max(0,af-12)/55)**1.4);
    let y,p,r=0;if(s>sA&&s<sN){const u=(s-sA)/(sN-sA),A=op(sA),N=op(sN);y=H(...A)*(1-u)+H(...N)*u+4*HOOG*u*(1-u);p=-.2+.36*u;r=Math.sin(u*Math.PI)*.07}
    else{veer+=dt;const b=veer<2?Math.exp(-veer*3.6):0;y=H(x,z)-.07*b*Math.cos(veer*13);p=-Math.atan2(H(x1,z1)-H(x0,z0),2.6)+b*.12*Math.cos(veer*11);const o=sA-s;if(o>0&&o<5)p-=.035*(5-o)/5*4;r=b*.04*Math.sin(veer*9)}
    d.position.set(x,y,z);d.rotation.set(p,h,r);d.updateMatrix();m.setMatrixAt(0,d.matrix);m.instanceMatrix.needsUpdate=true;
    const stof=(n,q,kl)=>{for(let i=0;i<n;i++)puff(x+(Math.random()-.5)*2,y+.2,z+(Math.random()-.5)*2,(Math.random()-.5)*q-3,.6+Math.random()*q*.4,(Math.random()-.5)*q,1.3+Math.random()*.6,1+Math.random()*.8,kl)};
    if(!toet&&s>sA-24){toet=true;snd.tone(415,.16,.22*k,415,'square');setTimeout(()=>snd.tone(415,.42,.22*k,415,'square'),230)}
    if(oud<=sA&&s>sA){stof(14,4,[.72,.64,.5,.3]);snd.burst(420,.25,.7*k);snd.tone(150,1.35,.3*k,330,'sawtooth')}
    if(oud<sN&&s>=sN){veer=0;stof(26,7,[.68,.62,.52,.34]);for(let i=0;i<14;i++)puff(x+(Math.random()-.5)*1.4,y+.08,z+(Math.random()-.5)*1.4,-10-Math.random()*9,1+Math.random()*2.6,(Math.random()-.5)*5,.5,.05,[1,.72,.3,1],11);snd.burst(170,.35,1.3*k);snd.burst(1500,.5,.35*k,'bandpass')}
    if(s>sN&&s<sN+45&&Math.random()<dt*22)stof(1,2,[.72,.66,.56,.16])}
  return{mesh:m,update,reset,get staat(){return{s,sA,sN,s0,eind,bezig,klaar,hoog:d.position.y,x:d.position.x,z:d.position.z}}}}
