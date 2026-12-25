// Finishmuziek: een eigen stuk van een halve minuut voor pauken, strijkers, koper en koor. Wordt vooraf doorgerekend, zodat het afspelen niets kost.
const TEL=.625,MAAT=TEL*4,DUUR=36,hz=m=>440*2**((m-69)/12);
export async function maakMuziek(sr=44100){
  const O=new OfflineAudioContext(2,DUUR*sr,sr),G=(v=1)=>{const g=O.createGain();g.gain.value=v;return g};let zaad=7;const R=()=>(zaad=zaad*16807%2147483647)/2147483647;
  const uit=O.createDynamicsCompressor();uit.threshold.value=-16;uit.ratio.value=3;uit.attack.value=.012;uit.release.value=.25;uit.connect(O.destination);
  // zaal: uitstervende ruis, naar het eind toe doffer
  const zaal=O.createConvolver(),ib=O.createBuffer(2,sr*3.2|0,sr);for(let k=0;k<2;k++){const d=ib.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){const t=i/sr;l+=((R()*2-1)-l)*(.6*Math.exp(-t*1.1)+.05);d[i]=l*Math.exp(-t*2)*Math.min(1,t/.012)}}zaal.buffer=ib;const nat=G(.62);zaal.connect(nat).connect(uit);
  const bus=(v,echo,pan=0)=>{const g=G(v),p=O.createStereoPanner(),e=G(echo);p.pan.value=pan;g.connect(p);p.connect(uit);p.connect(e).connect(zaal);return g};
  const ruis=O.createBuffer(1,sr*4,sr);{const d=ruis.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
  const filt=(t,f,q=.7)=>{const b=O.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
  const env=(g,t,d,v,a,r)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,Math.max(t+a,t+d-r*.3));g.gain.linearRampToValueAtTime(0,t+d+r)};
  const zagen=(m,t,d,doel,cent,tril=0)=>{for(const c of cent){const o=O.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=c+(R()-.5)*3;if(tril){const l=O.createOscillator(),g=G(0);l.frequency.value=4.9+R()*.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(tril,t+Math.min(.7,d*.7));l.connect(g).connect(o.detune);l.start(t);l.stop(t+d)}o.connect(doel);o.start(t);o.stop(t+d)}};
  const B={laag:bus(.5,.25),str:[bus(.3,.6,-.45),bus(.3,.6,.4)],kort:[bus(.34,.35,-.3),bus(.34,.35,.35)],koper:bus(.5,.5,.12),hoorn:bus(.5,.65,-.2),koor:bus(.5,.95),slag:bus(.95,.4),bek:bus(.35,.6,.1)};
  const strijk=(m,t,d,v)=>{for(const[i,b]of B.str.entries()){const g=G(0),f=filt('lowpass',700+v*3600);env(g,t,d,v*.16,.28,.35);f.connect(g).connect(b);zagen(m,t,d+.35,f,i?[-9,4]:[-4,10],7)}};
  const kort=(m,t,v,k)=>{const g=G(0),f=filt('lowpass',400,1);f.frequency.setValueAtTime(900+v*3800,t);f.frequency.exponentialRampToValueAtTime(420,t+.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.3,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+.27);f.connect(g).connect(B.kort[k]);zagen(m,t,.29,f,[-7,6])};
  // koper: het filter gaat open met de aanzet, dat geeft de schetterende klank
  const koper=(m,t,d,v,b=B.koper)=>{const g=G(0),f=filt('lowpass',300,.9),q=f.frequency;q.setValueAtTime(320,t);q.linearRampToValueAtTime(700+v*3400,t+.09);q.linearRampToValueAtTime(600+v*1900,t+.4);env(g,t,d-.05,v*.24,.045,.14);f.connect(g).connect(b);zagen(m,t,d+.1,f,[-5,0,6],9)};
  const koor=(m,t,d,v)=>{const g=G(0);env(g,t,d,v*.34,.4,.5);g.connect(B.koor);for(const[f,q,k]of[[640,5,1],[1080,7,.55],[2650,8,.2]]){const b=filt('bandpass',f,q),h=G(k*2.2);b.connect(h).connect(g);zagen(m,t,d+.5,b,[-12,3,13],16)}};
  const laag=(m,t,d,v)=>{const g=G(0),f=filt('lowpass',420);env(g,t,d,v*.5,.06,.25);f.connect(g).connect(B.laag);zagen(m,t,d+.25,f,[-4,4]);const o=O.createOscillator();o.frequency.value=hz(m);o.connect(g);o.start(t);o.stop(t+d+.25)};
  const ruisje=(t,d,b)=>{const s=O.createBufferSource();s.buffer=ruis;s.loop=true;s.connect(b);s.start(t,R()*3);s.stop(t+d)};
  const pauk=(t,v,f=73)=>{const o=O.createOscillator(),g=G(0),h=G(0),l=filt('lowpass',900+v*1500);o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.8,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+1.1);o.connect(g).connect(B.slag);o.start(t);o.stop(t+1.15);h.gain.setValueAtTime(v*.55,t);h.gain.exponentialRampToValueAtTime(.0008,t+.13);l.connect(h).connect(B.slag);ruisje(t,.15,l)};
  const bekken=(t,v,d=3)=>{const f=filt('highpass',3600),g=G(0);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);f.connect(g).connect(B.bek);ruisje(t,d,f)};
  const zwel=(t,d,v)=>{const f=filt('highpass',2600),g=G(0);g.gain.setValueAtTime(.0008,t);g.gain.exponentialRampToValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.06);f.connect(g).connect(B.bek);ruisje(t,d+.1,f)};
  const roffel=(t,d,v0,v1)=>{const n=Math.round(d/.0781);for(let i=0;i<n;i++)pauk(t+i*d/n,(v0+(v1-v0)*(i/n)**1.6)*(.85+R()*.3))};
  // akkoorden: [bas, klanken]
  const AK={d:[38,[62,65,69]],bes:[34,[62,65,70]],f:[41,[60,65,69]],c:[36,[60,64,67]],g:[31,[62,67,70]],a:[33,[61,64,69]],D:[38,[62,66,69]]};
  const blok=(k,t,d,v,groot)=>{const[b,n]=AK[k];laag(b,t,d,.55+v*.4);if(groot)laag(b+12,t,d,.3);for(const m of n){strijk(m,t,d,v);if(groot){strijk(m+12,t,d,v*.6);koor(m,t,d,v*.55)}}};
  const figuur=(k,t,tellen,v)=>{const n=AK[k][1],p=[n[0]-12,n[0],n[1],n[0],n[2],n[0],n[1],n[0]];for(let i=0;i<tellen*2;i++)kort(p[i%8],t+i*TEL/2,v*(i%4?.68:1),i&1)};
  // aanloop: diepe toon, zachte strijkers en een paukenroffel die aanzwelt
  laag(26,.02,MAAT*2,.9);strijk(50,.05,MAAT*2,.5);strijk(57,MAAT*.5,MAAT*1.5,.45);strijk(62,MAAT,MAAT,.5);pauk(.02,1,55);bekken(.02,.2,2.5);figuur('d',MAAT,4,.42);roffel(MAAT*1.5,MAAT*.5,.08,.6);zwel(MAAT,MAAT,.4);
  // thema in de hoorns
  const lied=(t,rij,fn)=>{for(const[m,d]of rij){if(m)fn(m,t,d*TEL);t+=d*TEL}};
  ['d','bes','f','c'].forEach((k,i)=>{const t=MAAT*(2+i);blok(k,t,MAAT,.5);figuur(k,t,4,.72);pauk(t,.85);pauk(t+TEL*1.5,.4);pauk(t+TEL*3,.55);pauk(t+TEL*3.5,.45)});bekken(MAAT*2,.5);
  lied(MAAT*2,[[62,1.5],[69,1.5],[67,1],[65,2],[62,1],[65,1],[69,1.5],[72,1.5],[69,1],[67,3],[64,1]],(m,t,d)=>{koper(m,t,d,.72,B.hoorn);koper(m-12,t,d,.4,B.hoorn)});roffel(MAAT*5.5,MAAT*.5,.12,.85);zwel(MAAT*5,MAAT,.6);
  // hoogtepunt: alles samen, terwijl het hele landschap in beeld komt
  ['d','bes','g','a'].forEach((k,i)=>{const t=MAAT*(6+i);blok(k,t,MAAT,.8,true);figuur(k,t,4,.95);for(const[x,v]of[[0,1],[.75,.5],[1.5,.7],[2,.9],[3,.75],[3.5,.6]])pauk(t+x*TEL,v,i===2?65:73);if(!(i&1))bekken(t,.6)});
  lied(MAAT*6,[[74,1.5],[81,1.5],[79,1],[77,2],[74,1],[77,1],[79,1.5],[82,1.5],[79,1],[81,2],[76,1],[73,1]],(m,t,d)=>{koper(m,t,d,.8);koper(m-12,t,d,.75,B.hoorn);strijk(m+12,t,d,.4)});
  // slot: bes, c en dan het open D groot
  const s=MAAT*10;blok('bes',s,TEL*2,.85,true);blok('c',s+TEL*2,TEL*2,.9,true);figuur('bes',s,2,1);figuur('c',s+TEL*2,2,1);pauk(s,1);pauk(s+TEL*2,1);roffel(s+TEL*2.5,TEL*1.5,.25,.95);zwel(s,MAAT,.75);lied(s,[[74,1],[77,1],[79,1],[76,1]],(m,t,d)=>{koper(m,t,d,.85);koper(m-12,t,d,.8,B.hoorn)});
  const e=MAAT*11;blok('D',e,MAAT*1.7,.95,true);for(const m of[62,66,69,74,78])koper(m,e,MAAT*1.6,.7,m<70?B.hoorn:B.koper);strijk(86,e,MAAT*1.7,.5);bekken(e,.9,4.5);for(const[x,v]of[[0,1.1],[1,.6],[1.5,.6],[2,.9]])pauk(e+x*TEL,v);roffel(e+TEL*2.5,TEL*3.5,.2,.75);pauk(e+TEL*6.4,1.1,55);
  const b=await O.startRendering();
  // opbouw: ingetogen beginnen, in het thema groeien, vol open bij het hoogtepunt
  const op=[[0,.55],[MAAT*2,.66],[MAAT*2.1,.74],[MAAT*5.9,.84],[MAAT*6,1],[DUUR,1]];for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0,j=0;i<d.length;i++){const t=i/sr;while(t>op[j+1][0]&&j<op.length-2)j++;const[a,c]=[op[j],op[j+1]];d[i]*=a[1]+(c[1]-a[1])*(t-a[0])/(c[0]-a[0])}}
  let p=0;for(let k=0;k<2;k++)for(const x of b.getChannelData(k))p=Math.max(p,Math.abs(x));const u=Math.round((DUUR-3)*sr);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<d.length;i++)d[i]*=.88/p*(i>u?1-(i-u)/(d.length-u):1)}return b}
