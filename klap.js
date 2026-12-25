// Botsgeluid, berekend uit honderden losse tikjes: doffe dreun, scheurend plaatwerk, naklinkend metaal, glas en vallende stukjes.
const TAU=Math.PI*2,rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// k = kracht 0..1, soort: 'hout' (boom), 'paal' (dun metaal of hout), 'muur' (gebouw, hoop, steen), 'mens' (alleen een doffe bons)
export function klap(sr,k,soort,zaad=1){
  const r=rng(zaad*7919+k*1000|0),dur=soort==='mens'?.4:.7+k*1.5,N=sr*dur|0,o=new Float32Array(N);
  // een tikje: gedempte trilling met ruis erin
  const tik=(t,f,tau,a,ruis=.5)=>{const s=t*sr|0,n=Math.min(N-s,tau*6*sr|0),w=TAU*f/sr,d=Math.exp(-1/(tau*sr)),p=r()*TAU;let e=a,l=0;for(let i=0;i<n;i++){l+=((r()*2-1)-l)*.45;o[s+i]+=e*Math.min(1,i/20)*((1-ruis)*Math.sin(w*i+p)+ruis*l*1.7*Math.sin(w*i));e*=d}};
  const dreun=(f0,f1,tau,a)=>{let p=0,lp=0;for(let i=0;i<N;i++){const t=i/sr;if(t>tau*7)break;p+=TAU*(f1+(f0-f1)*Math.exp(-t*28))/sr;lp+=((r()*2-1)-lp)*.06;o[i]+=a*Math.exp(-t/tau)*Math.min(1,i/40)*(Math.sin(p)+lp*2.2)}};
  if(soort==='mens'){dreun(130,62,.045,.9);for(let i=0;i<14;i++)tik(r()*.03,180+r()*500,.006+r()*.01,.12,.9)}
  else if(soort==='kliko'){dreun(150,88,.075,.8);for(let j=0;j<4;j++){const t=[0,.11,.26,.43][j]+r()*.05,a=[1,.55,.4,.25][j];for(const[f,q]of[[172,.4],[297,.3],[466,.22],[830,.12]])tik(t,f*(.95+r()*.1),.03,a*q,.45);tik(t+.012,1500+r()*900,.005,a*.28,.9)}for(let i=0;i<50;i++)tik(r()*.55,500+r()*2600,.004+r()*.008,.09*r(),.9)}
  else{
    dreun(125,46,.05+k*.075,.75+k*.5);
    // kreukelen: dicht op elkaar bij de klap, daarna uitdunnend
    const lang=.035+k*.17,m=40+k*300|0;for(let i=0;i<m;i++){const t=-Math.log(1-r()*.985)*lang,f=220*2**(r()*r()*4.4);tik(t,f,.003+r()*r()*.022,(.05+r()**3*.5)*Math.exp(-t/(lang*2.6))*(.55+k*.6),.35+r()*.5)}
    // plaatwerk klinkt kort na, met scheve boventonen
    const ring=soort==='paal'?1.5:soort==='hout'?.55:.8;for(const t0 of[0,.028+r()*.02,.08+r()*.05,.17+r()*.1].slice(0,2+k*2.4|0))for(let i=0;i<9;i++)tik(t0,(soort==='paal'?410:190)*(1+i*.73+r()*.4)*(1+i*.05),(.028+r()*.075)*(1.2-i*.07)*(soort==='paal'?1.7:1),.085*ring*(1-t0*2.5)*(1-i*.07),.08);
    if(soort==='hout')for(const[f,t,a]of[[118,.05,.5],[232,.032,.42],[405,.02,.3],[760,.011,.2]]){tik(0,f,t,a,.2);if(k>.55)tik(.05+r()*.04,f*1.4,t*.6,a*.6,.5)}
    if(soort==='muur')for(let i=0;i<30+k*60;i++)tik(r()*r()*.45,500+r()*1800,.004+r()*.006,.1*r(),.95);// steentjes
    // glas en brokstukken die op de weg vallen
    if(k>.45)for(let i=0,g=(k-.45)*150;i<g;i++){const t=.02+r()**1.7*(dur-.35);tik(t,3200+r()*5600,.006+r()*.022,.1*r()*Math.exp(-t*1.6),.05)}
    for(let i=0;i<3+k*16;i++){const t=.16+r()*(dur-.4);tik(t,480+r()*1900,.007+r()*.025,.13*r()*(1-t/dur),.25)}
  }
  // weerkaatsing van de omgeving, zachte begrenzing
  for(const[d,g]of[[.017,.2],[.031,.15],[.053,.1],[.11,.06]]){const s=d*sr|0;let l=0;for(let i=N-1;i>=s;i--){l+=(o[i-s]-l)*.35;o[i]+=l*g}}
  let p=0;for(let i=0;i<N;i++){o[i]=Math.tanh(o[i]*1.5);p=Math.max(p,Math.abs(o[i]))}const e=sr*.06|0;for(let i=0;i<N;i++)o[i]*=.95/p*Math.min(1,(N-i)/e);return o}

// Loszittend plaatwerk of een hangende bumper: een paar doffe tikken van metaal op metaal vlak na elkaar, zonder zuivere toon.
export function rammel(sr,zaad=1){
  const r=rng(zaad*6151+77),N=sr*.3|0,o=new Float32Array(N),basis=150+r()*170,vol=[1,1.62+r()*.2,2.47+r()*.3,3.9+r()*.5];let t0=.002;
  for(let c=0,m=2+r()*3|0;c<m;c++){const a=(1-c*.22)*(.6+r()*.4);let l=0,h=0;const s=t0*sr|0;for(let i=0;i<N-s;i++){const t=i/sr;if(t>.09)break;const w=r()*2-1;l+=(w-l)*.22;h+=(l-h)*.03;let x=(l-h)*Math.exp(-t/.007)*2.2;vol.forEach((k,j)=>x+=Math.sin(TAU*basis*k*t+j)*Math.exp(-t/(.016-j*.003))*(.34-j*.075));o[s+i]+=x*a*Math.min(1,i/24)}t0+=.022+r()*.05}
  let l=0,p=0;for(let i=0;i<N;i++){l+=(o[i]-l)*.42;o[i]=l;p=Math.max(p,Math.abs(l))}for(let i=0;i<N;i++)o[i]*=.9/p*Math.min(1,(N-i)/(sr*.04));return o}
