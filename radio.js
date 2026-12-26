// Autoradio. Radio Rechtdoor speelt een eigen liedje; halverwege de Muizengatweg breekt zendpiraat Toldiek FM in, en bij de Beekstraat valt die weer weg.
// Beide nummers zijn zelf bedacht (gereedschap/radio-maken.js) en staan met het praatje van de piraat (computerstem) in assets/radio.json.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
export function maakRadio(track){const P=track.P||[],eerst=P.findIndex(p=>p.road==='Muizengatweg');let van=1e9,tot=-1;if(eerst>=0){let e=eerst;while(P[e+1]?.road==='Muizengatweg')e++;van=Math.round((eerst+e)/2);const b=P.findIndex((p,i)=>i>van&&p.road==='Beekstraat');tot=b>0?b:Math.min(P.length-1,van+540)}
  let A=null,uit,gew,pir,sis,fluit,fo,klaar=null,lied=null,zend=null,sL=null,sP=null,aan=true,storing=0,piraat=false,speelt=false;
  function bouw(ctx,bus){A=ctx;const G=v=>{const g=A.createGain();g.gain.value=v;return g},F=(t,f,q=.7)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
    // klank van een autoradio: weinig laag, geen echt hoog; de piraat smaller en overstuurd
    uit=G(0);const hp=F('highpass',170),lp=F('lowpass',6200),mid=F('peaking',1700,.8);mid.gain.value=3;hp.connect(mid).connect(lp).connect(uit).connect(bus);gew=G(1);gew.connect(hp);
    pir=G(0);const ws=A.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*2.4)*.62;ws.curve=cv;const h2=F('highpass',330),l2=F('lowpass',3700);pir.in=G(1);pir.in.connect(h2).connect(ws).connect(l2).connect(pir).connect(hp);
    const rb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=rb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.004?1.6:.6);const s=A.createBufferSource();s.buffer=rb;s.loop=true;sis=G(0);{const f=F('bandpass',2300,.5);s.connect(f).connect(sis).connect(hp)}s.start();fo=A.createOscillator();fo.frequency.value=900;fluit=G(0);fo.connect(fluit).connect(hp);fo.start();
    klaar=fetch(new URL('./assets/radio.json',import.meta.url)).then(r=>r.json()).then(async j=>{const dec=s=>A.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);[lied,zend]=[await dec(j.lied),{b:await dec(j.zend),lus:j.lus}]}).catch(e=>console.warn('Radio niet geladen',e))}
  const bron=(b,naar,lus,v=1)=>{const s=A.createBufferSource(),g=A.createGain();g.gain.value=v;s.buffer=b;s.loop=true;s.loopStart=lus;s.loopEnd=b.duration;s.connect(g).connect(naar);s.start();s.onended=()=>g.disconnect();return s};
  const weg=()=>{if(sP){const s=sP;sP=null;s.stop(A.currentTime+.5)}};
  // elke tel: i = plek op de route, dicht = bij de route, rijdt = er wordt gespeeld en niet gepauzeerd
  function update(dt,{i,dicht,rijdt,v=0}){if(!A)return null;const t=A.currentTime,S=(p,w,k=.06)=>p.setTargetAtTime(w,t,k);let melding=null;speelt=rijdt&&aan;S(uit.gain,speelt?.8+Math.min(.35,Math.abs(v)/90):0,.08);
    for(const s of[sL,sP])if(s){const r=rijdt?1:0;if(s.r!==r){s.r=r;s.playbackRate.value=r}}if(!rijdt)return null;
    if(!sL&&lied)sL=bron(lied,gew,0);
    const wil=!!zend&&dicht&&i>=van&&i<tot;if(wil!==piraat){piraat=wil;storing=1;if(wil){weg();sP=bron(zend.b,pir.in,zend.lus);melding='piraat'}else{weg();melding='terug'}}
    storing=Math.max(0,storing-dt/1.5);
    // zwakker wordend signaal vlak voor de Beekstraat
    const zwak=piraat?cl((i-(tot-45))/45,0,1):0,hap=zwak>0&&Math.random()<zwak*.5?.25:1,over=storing>0?1-Math.abs(storing-.5)*2:0;
    S(gew.gain,piraat?0:storing>.5?.12:1,.12);S(pir.gain,piraat?(storing>.6?.2:.78-.33*zwak)*hap:0,.05);S(sis.gain,(piraat?.035+.16*zwak:0)+storing*.34*(.6+Math.random()*.4),.03);S(fluit.gain,over*.07+(zwak>.5?.012:0),.05);S(fo.frequency,storing>0?500+2600*Math.abs(Math.sin(storing*5)):1400+Math.random()*500,.05);return melding}
  return{bouw,update,opnieuw(){if(piraat){piraat=false;weg()}storing=0},zet(q){aan=q},get aan(){return aan},get staat(){return{piraat,speelt,van,tot,lied:!!lied,zend:zend&&zend.b.duration,lus:zend?.lus,storing}},get klaar(){return klaar},get _(){return{lied,zend,uit}}}}
