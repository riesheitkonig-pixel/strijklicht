// Psies Psas, alles waar je op en langs rijdt: wegdek, randen, wanden, steunen, poorten, pijlborden, vlag en het fort.
// Het wegdek wordt uit dezelfde stroken getekend als waar track.ground op rekent (track.stroken); zo ligt het altijd gelijk.
import{B}from'./world-build.js';import{VLAK}from'./psas-baan.js';
const PI=Math.PI,KV=y=>1-y/1664,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),VK=[[0,0],[1,0],[1,1],[0,1]];
const WIT=[.86,.87,.88],LICHT=[.62,.65,.69],GRIJS=[.3,.32,.35],DK=[.045,.05,.06],STAAL=[.4,.43,.47];
const BLAUW=[.015,.17,.72],GEEL=[.95,.55,.02],CYAAN=[.02,.55,.8],ORANJE=[.95,.22,.015],GROEN=[.02,.48,.14],ROOD=[.75,.02,.025],PAARS=[.5,.03,.62];
const STIJL={tech:0,brug:1,sneeuw:2,zand:3,ruw:4,schans:5,podium:6,gras:7,beton:8,steen:9};
// borden langs de weg: [x, y, z, graden, soort(, kanteling)]; het bord kijkt in de richting van de graden (0 = zuid, 90 = oost)
const BORD=[];{const rij=(k,t)=>t.split(' ').forEach(q=>BORD.push([...q.split(',').map(Number).slice(0,4),k,+(q.split(',')[4]||0)]));
  rij(1,'790.3,26,831.3,90 725.3,26,800.1,90 958,27,484,180 870,28,497,180 651,26,321,90,-30 651,30,326,90,-30 965,27,415,-90 748.4,25,376.4,94 749.6,25,385.1,102 752.1,25,393.6,110 755.8,25,401.6,119 760.5,25,409,127 766.3,25,415.7,135 773,25,421.5,143 780.4,25,426.2,151 788.4,25,429.9,160 796.9,25,432.4,168 805.6,25,433.6,176 967.4,24,239.3,-81 964.5,24,230.5,-63 959.1,24,222.9,-45 951.5,24,217.5,-27 942.7,24,214.6,-9 747,23,224,180');
  rij(2,'747.2,28.6,583.3,90 747.2,28.6,594,90 747.2,28.6,604.7,90 836.9,28.5,484.3,2 828.8,28.5,485,7 820.7,28.5,486.4,12 812.8,28.5,488.5,17 805.1,28.5,491.3,22 797.7,28.5,494.8,27 790.6,28.5,498.9,32 783.9,28.5,503.6,37 777.6,28.5,508.8,42 771.8,28.5,514.6,48 766.6,28.5,520.9,53 761.9,28.5,527.6,58 757.8,28.5,534.7,63 754.3,28.5,542.1,68 751.5,28.5,549.8,73 749.4,28.5,557.7,78 748,28.5,565.8,83 747.3,28.5,573.9,88 665,23,322,-90');
  rij(0,'910.7,24,337.4,-171 919.5,24,334.5,-153 927.1,24,329.1,-135 932.5,24,321.5,-117 935.4,24,312.7,-99 936.1,24,303.9,-99 938.7,24,296.1,-118 943.6,24,289.6,-136 949.7,24,284,-138 955.4,24,278.1,-130 960.2,24,271.4,-121 963.9,24,264.1,-112 966.4,24,256.2,-103 967.6,24,248.1,-94');
  rij(3,'832,26,451,90 832,26,469,90')}

// voorjaarsbomen: per boom 4 tekens (base36), (x-590)*2 en (z-350)*2; palmen: [x, z, draai]; schermen: [x, z, graden, onderkant, soort], x en z zijn een hoek
const BOOM='ezbveyc9dzcidycxezdneye1dzeadyepedevere4ejeie6dxe3djedgnerfwejgae6fpe3fbezh7eyhldzhudyi9edk7erjgejjue6j9e3ivedlzerl8ejlme6l1e3knf0lldhl8ewlcdnktednrern0ejnee6mte3mfedpjerosejp6e6ole3o7f0p5dhosewowdnodedrberqkejqye6qde3pzezrveys9dzsidysxedt3erscejsqe6s5e3rreztneyu1dzuadyupedvverv4ejvie6uxe3ujdvwwdiwsevwfe2xkdxxodjxmevwxecwwdjx4e4wcbvx3cmxhc8x9ctwwd7wtbhxpb3xoauwpafwoa9x3b0xhamx9b7wwblwt8hx398xh8ux99fww9twt8vxq98w794xm9nwd6px37gxh72x97nww81wt73xq7gw77cxm7vwd5owl5sw865xl50ws4wwn4yw95nxl5ox25gw968wu6mwq7dx36nxn7tx44vvt4wvf5vv65wur5hul53vc5buy5ovj5rvx4uuz6dvc4yv867vr5htl53uc5bty5ouj5rux4utz6duc4yu867ur5hrt53sk5bs65osr5rt54us76dsk4ysg67sz5urq5hsh4xrr5gsx5vst56t45dt967rv4vr94wqv5vqm5wq75hq153qs5bqe5oqz5rrd5ho953p05bom5op75rpl4uon6dp04yow67pf5hmh53n85bmu5onf5rnt4umv6dn84yn467nn4vlx4wlj5vla5wkv5hkp53lg5bl25oln5rm14vk54wjr5vji5wj35hix53jo5bja5ojv5rk95hh553hw5bhi5oi35rih4uhj6dhw4yhs67ib54fb5ffd5qgm68g54vfn5tgf51g55jg05ig84dgp3zgo3qfp3bfo35g33wgh3ig943fw4hft3hgp33go2ufp2ffo18fl1cf81pgl0kfs0gfn0if917gl29g330gh2mg937fw3lft2ngq30f72wgm3ffd0fet0gef1fe61gdr11dl0nec0vdy18ej1bex0edz1xec0ie81rer11bt0nck0vc618cr1bd50ec71xck0icg1rcz11a10nas0vae18az1bbd0eaf1xas0iao1rb71e9y11ap0h9z10b511890n900v8m18971b9l0e8n1x900i8w1r9f116h0n780v6u187f1b7t3ia92ibh27bd2sb93beu23du27dj2be42mbw3hcj3gcr26cq2ad32uci32cn32c73ibv2md43lc62oca2yd42mdo3heb3gej26ei5zeu4rdu4vdj4ze45ado65eb64ej4uei4ubw5pcj5ocr4fcq4id352ci5acn5ac750ay5na35va45ube4ua45par5oaz4fay668h569p4v9l5g9h5j7q4f6q4f6f4j70507e5n6j5v6k5u7u3i8h2i9p279l2s9h2t9h3j9i2y8y338q2n8q2c7e2z6j376k367u3j7q2y76336y2n6y3i4x2i6527612s5x2c5m2z4r374s36623j5y2y5e33562n560f5x0g5j1f5a1g4v114p0n5g0v52185n1b610f450g3r1f3i1g33112x0n3o0v3a183v1b493i1d2i2l272h2s2d2c222z173718362i2c3u2z2z3730364a1e2u113l0h2v10411f3x0q480x4d1r2z0f2d0g1z1f1q1g1b11150n1w0v1i18231b2h664x56654v615g5x677q5m765r6y5b6y679i5m8y5r8q5b8q61876a854v8m5w995j9i4f8i4f874j8s50965n8b5v8c5u9m66c156d94vd55gd15qbv4ud45vc64wca56d44yev5iea5qef5qdzfdatezaseq9teb9se5a7ewaleiadf3a0fh9xedbberakejaye6ade39zfxa7goalgaadgva0h99xgbaugo9bgkaqh39hfu9ugla7fvarh1a8hpa7igali2adina0j19xi3auig9bicaqiv9hhm9uida7hnarita8jha7k8aljuadkfa0kt9xjvauk89bk4aqkn9hmhatm3aslu9tlf9sl9a7m0allmadm7a0ml9xlnaum09blwaqmf9hl69ulxa7l7armda8n9a0mw9wo99jngaonbasmxaqo9a1od7roc85nd8enc8tnr8zo588nx8mnk81nh7noe8lmv88oa8cn17tnr77o56gnx6unk69nh5vod47oc4lnd4unc59nr5fo54onx52nk4hnh43od2foc2tnd32nc3hnr3no52wnx3ank2pnh2bnk1nng20n30noe39mv2woa30n12hoe6tmv6goa6kn161o81goc1loa1znl0nlb0jlp0kly1jmd1kmj15ls0rm60zll1cl71fnk16ns1zn01em50ils21lw0mld1vjj0jjx0kk61jkl1kkr15k00rke0zjt1cjf1fkd0ik021k40mjl1vhr0ji50kie1jit1kiz15i80rim0zi11chn1ffz0jgd0kgm1jh11kh715gg0rgu0zg91cfv1fgt0igg21gk0mg11ve70jel0keu1jf91kff15eo0rf20zeh1ce31ff10ieo21es0me91vd80odd0kdr0mcf1bcy1cdr14d61wcw1rca1ycu1zdj0uf0ehdhe4ewe8dndpf0cpdhccewcgdnbxf0g9dhfwewg0dnfhediferhoeji2e6hhe3h3f0i1dhhoewhsdnh9f0jtdhjgewjkdnj1dzj7eoiwehirdnk5';
const PALM=[[859,549.7,-2.17],[854.3,552.1,-1.57],[834,553.4,-1.57],[854.8,545.9,-1.57],[834.8,538.4,-1.57],[859.9,544.2,-1.57],[843.5,528.9,-.95],[846.3,543.8,-2.92]];
const SCHERM=[[671,299,-135,21,0],[671,299,-135,37,0],[678,594,-90,21,1],[874,419,90,26,1],[970,415,0,25,1]];

// ---- materialen ----
function wegMateriaal(T,U){const m=new T.MeshStandardMaterial({roughness:.8,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});m.name='psas-weg';
  m.onBeforeCompile=s=>{s.uniforms.uNat=U.uNat;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aBaan;attribute vec4 aRand;varying vec4 vB;varying vec4 vR;varying vec2 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=aBaan;vR=aRand;vW=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uNat;varying vec4 vB;varying vec4 vR;varying vec2 vW;float gRuw;
float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
// streep van breedte b rond m, zacht aan de rand; w = pixelmaat
float st(float x,float m,float b,float w){return clamp((b*.5-abs(x-m))/w+.5,0.,1.)*min(1.,b/w);}
// herhaalde naad met afstand a en breedte b; vervaagt als hij kleiner wordt dan een pixel
float nd(float x,float a,float b,float w){float d=abs(fract(x/a+.5)-.5)*a;return clamp((b*.5-d)/w+.5,0.,1.)*min(1.,b/w);}
float bl(float x,float a,float w){float d=(abs(fract(x/a)-.5)-.25)*a;return mix(.5,clamp(d/w+.5,0.,1.),clamp(a/w*.25-.5,0.,1.));}`)
    .replace('#include <color_fragment>',`{float l=vB.x,s=vB.y,hb=vB.z,a=hb-abs(l);int k=int(vB.w+.5);float wl=fwidth(l)+1e-4,ws=fwidth(s)+1e-4,ver=clamp(1.5-max(wl,ws)*3.,0.,1.);
 float n=ru(vW*.23),f=mix(.5,ru(vW*7.),ver);vec3 c,rand=vR.rgb;gRuw=.8;float lijn=1.,kant=1.;
 if(k==0){c=vec3(.074,.08,.092)*(.93+.1*n+.08*f);c*=1.-.35*nd(s,8.,.06,ws);c=mix(c,vec3(.72),st(l,0.,.16,wl)*(1.-bl(s,8.,ws))*.8);gRuw=.72;}
 else if(k==1){float r=max(nd(l,.5,.09,wl),nd(s,.5,.09,ws));c=mix(vec3(.05,.055,.063),vec3(.17,.18,.2),r)*(.9+.2*n);c=mix(c,vec3(.3,.31,.33),nd(s,4.,.3,ws));gRuw=.5;}
 else if(k==2){float t=ru(vec2(l*1.3,s*.05));c=mix(vec3(.6,.7,.82),vec3(.86,.9,.94),.35+.45*n+.2*f)*(1.-.16*smoothstep(.55,.8,t));gRuw=.62;}
 else if(k==3){float t=ru(vec2(l*.9,s*.04));c=mix(vec3(.4,.17,.06),vec3(.55,.27,.105),n)*(.86+.24*f)*(1.-.2*smoothstep(.5,.85,t));gRuw=.95;}
 else if(k==4){float r=floor(l/1.);float na=max(nd(l,1.,.07,wl),nd(s+mod(r,2.),2.,.07,ws));float t=ha(vec2(r,floor((s+mod(r,2.))/2.+.5)));c=vec3(.34,.33,.31)*(.88+mix(.1,.24*t,ver)+.06*f)*(1.-.45*na);gRuw=.85;}
 else if(k==5){c=mix(vec3(.8,.32,.02),vec3(.05,.052,.06),bl(l+s,3.,wl+ws));gRuw=.6;}
 else if(k==6){c=vec3(.05,.047,.07)*(.92+.14*n);c=mix(c,vec3(.13,.115,.19),max(nd(l,2.,.05,wl),nd(s,4.,.05,ws)));gRuw=.42;}
 else if(k==7){c=mix(vec3(.075,.2,.035),vec3(.1,.26,.045),bl(vW.x+.7,8.,fwidth(vW.x)+1e-4))*(.85+.2*n+.12*f);kant=lijn=0.;gRuw=.95;}
 else if(k==8){c=vec3(.42,.44,.47)*(.92+.1*n)*(1.-.35*max(nd(vW.x,4.,.05,fwidth(vW.x)+1e-4),nd(vW.y,4.,.05,fwidth(vW.y)+1e-4)));kant=lijn=0.;}
 else{vec2 q=vW/vec2(2.,1.);float r=floor(q.y);float na=max(nd(vW.y,1.,.08,fwidth(vW.y)+1e-4),nd(vW.x+mod(r,2.),2.,.08,fwidth(vW.x)+1e-4));c=vec3(.5,.43,.33)*(.84+.24*n+.08*f)*(1.-.4*na);kant=lijn=0.;gRuw=.9;}
 // ruwe strook binnen de rand: gras dat remt
 if(vR.w>.1){float b=vR.w,u=clamp((b-a)/wl+.5,0.,1.);c=mix(c,vec3(.09,.23,.04)*(.72+.35*n+.3*f),u);c=mix(c,vec3(.8),st(a,b+.15,.24,wl));gRuw=mix(gRuw,.95,u);lijn=0.;}
 // witte lijn, daarbuiten de gekleurde rand in blokken
 c=mix(c,vec3(.82),lijn*st(a,1.35,.2,wl));
 float z=kant*clamp((.95-a)/wl+.5,0.,1.);c=mix(c,mix(rand,k==2?vec3(.05,.2,.5):vec3(.84),bl(s,4.,ws)*step(vR.w,.1)),z);gRuw=mix(gRuw,.55,z);
 c=mix(c,c*.62,uNat);gRuw=mix(gRuw,k==3||k==7?.6:.16,uNat);diffuseColor.rgb=c;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRuw;')};return m}
// lopende pijlen: aPijl = [meter in de looprichting, -1..1 dwars, lengte, dicht]; punt vooruit
function pijlMateriaal(T,U){const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});m.name='psas-pijl';
  m.onBeforeCompile=s=>{s.uniforms.uTijd=U.uTijd;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aPijl;varying vec4 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aPijl;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTijd;varying vec4 vP;').replace('#include <color_fragment>',`#include <color_fragment>
{float p=abs(vP.w),x=(vP.x+abs(vP.y)*p*.5)/p,w=fwidth(x)+1e-4,d=.24-abs(fract(x)-.5),b=mix(.42,clamp(d/w+.5,0.,1.),clamp(1.6-w*2.,0.,1.));
 float golf=vP.w<0. ? .8 : .55+.65*pow(.5+.5*cos(6.2832*(x/4.-uTijd*.9)),3.);float eind=smoothstep(0.,.6,vP.x)*smoothstep(0.,.6,vP.z-vP.x)*(1.-smoothstep(.93,1.,abs(vP.y)));
 diffuseColor.rgb*=golf;diffuseColor.a=b*eind*(.6+.4*golf);if(diffuseColor.a<.02)discard;}`)};return m}
// opschriften op de poorten en het verbodsbord; zelf getekend
const TEKST=['START','FINISH','TUSSENPUNT 1','TUSSENPUNT 2','TUSSENPUNT 3','TUSSENPUNT 4','TUSSENPUNT 5','TUSSENPUNT 6'],TK=['#0b4fd8','#111318','#0a86c9','#0a86c9','#0a86c9','#0a86c9','#0a86c9','#0a86c9'];
function opschriften(T){const c=document.createElement('canvas');c.width=1024;c.height=1664;const g=c.getContext('2d');
  TEKST.forEach((t,i)=>{const y=i*128;g.fillStyle=TK[i];g.fillRect(0,y,1024,128);
    if(i===1)for(let a=0;a<32;a++)for(let b=0;b<4;b++)if(a<7||a>24){g.fillStyle=(a+b)%2?'#f4f5f6':'#111318';g.fillRect(a*32,y+b*32,32,32)}
    if(i!==1){g.fillStyle='rgba(255,255,255,.9)';for(const m of[0,1])for(let k=0;k<3;k++){const x=m?1024-(40+k*46):40+k*46,d=m?-1:1;g.beginPath();g.moveTo(x-14*d,y+28);g.lineTo(x+4*d,y+28);g.lineTo(x+26*d,y+64);g.lineTo(x+4*d,y+100);g.lineTo(x-14*d,y+100);g.lineTo(x+8*d,y+64);g.closePath();g.fill()}}
    g.fillStyle='#fff';g.font='900 88px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,512,y+68,i===1?520:700)});
  g.fillStyle='#f3f4f5';g.fillRect(0,1024,1024,128);g.fillStyle='#c8101a';g.beginPath();g.arc(64,1088,58,0,7);g.fill();g.fillStyle='#fff';g.fillRect(24,1074,80,28);
  // plaatje voor de grote schermen: een juichende kat, zelf getekend
  g.save();g.beginPath();g.rect(0,1152,1024,512);g.clip();g.fillStyle='#ff7a1a';g.fillRect(0,1152,1024,512);for(let i=0;i<24;i++){g.fillStyle=i%2?'#ffb01f':'#ff8f1c';g.beginPath();g.moveTo(512,1430);const a=i/24*6.2832;g.lineTo(512+Math.cos(a)*700,1430+Math.sin(a)*700);g.lineTo(512+Math.cos(a+.262)*700,1430+Math.sin(a+.262)*700);g.fill()}
  {const K='#23252e',oor=m=>{g.fillStyle=K;g.beginPath();g.moveTo(512+m*150,1350);g.lineTo(512+m*140,1190);g.lineTo(512+m*30,1290);g.fill();g.fillStyle='#ff9bb0';g.beginPath();g.moveTo(512+m*128,1310);g.lineTo(512+m*124,1230);g.lineTo(512+m*62,1290);g.fill()};oor(1);oor(-1);g.fillStyle=K;g.beginPath();g.ellipse(512,1420,185,150,0,0,7);g.fill();
    for(const m of[-1,1]){g.fillStyle=K;g.beginPath();g.ellipse(512+m*290,1400,46,120,m*.5,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(512+m*75,1390,42,48,0,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(512+m*70,1394,24,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(512+m*70+9,1384,8,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=5;for(const k of[-1,0,1]){g.beginPath();g.moveTo(512+m*95,1455+k*8);g.lineTo(512+m*225,1450+k*28);g.stroke()}}
    g.fillStyle='#ff9bb0';g.beginPath();g.moveTo(494,1436);g.lineTo(530,1436);g.lineTo(512,1456);g.fill();g.fillStyle='#c8283c';g.beginPath();g.arc(512,1468,46,0,3.1416);g.fill()}g.restore();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

export async function bouwBlokken({T,renderer,root,track,items,blokken}){
  const U={uTijd:{value:0},uNat:{value:0}},{P,N}=track,STR=track.stroken,groep=new T.Group;groep.name='psas-blokken';root.add(groep);
  const bk={vast:new B,fijn:new B,gloei:new B,tekst:new B},pauze=()=>new Promise(r=>setTimeout(r));
  const poly=(k,V,c,uv=VK)=>bk[k].poly(V,uv,c);
  const balk=(k,A,Z,d,c,e=d)=>{const v=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]],l=Math.hypot(...v);if(l<.01)return;const D=v.map(q=>q/l);let r=Math.abs(D[1])>.97?[1,0,0]:[D[2],0,-D[0]];const m=Math.hypot(...r);r=r.map(q=>q/m);const u=[D[1]*r[2]-D[2]*r[1],D[2]*r[0]-D[0]*r[2],D[0]*r[1]-D[1]*r[0]];bk[k].box([0,1,2].map(i=>(A[i]+Z[i])/2),v.map(q=>q/2),u.map(q=>q*e/2),r.map(q=>q*d/2),c)};
  const blok=(k,x0,z0,x1,z1,y0,y1,c)=>bk[k].box([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,0,0],[0,(y1-y0)/2,0],[0,0,(z1-z0)/2],c);
  // ---- botsen: alleen wat je ziet, en alleen op de hoogte waar het staat ----
  const CG=8,vak=new Map,zet=(x,z,r,y0,y1)=>{const o={x,z,r,y0,y1},R=r+1.3;for(let a=Math.floor((x-R)/CG);a<=Math.floor((x+R)/CG);a++)for(let b=Math.floor((z-R)/CG);b<=Math.floor((z+R)/CG);b++){const k=a*100003+b;vak.has(k)?vak.get(k).push(o):vak.set(k,[o])}};
  const wand=(x0,z0,x1,z1,r,y0,y1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(l/(r*1.3)));for(let i=0;i<=n;i++)zet(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,r,y0,y1)};
  function hit(x,z,r){const L=vak.get(Math.floor(x/CG)*100003+Math.floor(z/CG));if(!L)return null;const y=r>.9&&track.autoY?track.autoY():1e9;let b=null,bd=0;for(const o of L){if(y<1e8&&(y>o.y1-.15||y+1.4<o.y0))continue;const d=o.r+r-Math.hypot(x-o.x,z-o.z);if(d>bd){bd=d;b=o}}return b&&{x:b.x,z:b.z,r:b.r}}
  // ---- wegdek ----
  const W={p:[],n:[],b:[],r:[],i:[]},HOOG=.012;let som=0;
  const kleur=p=>p.st==='brug'?GEEL:p.st==='sneeuw'?CYAAN:p.st==='zand'?ORANJE:p.st==='ruw'?GROEN:p.st==='podium'?PAARS:p.st==='schans'?ORANJE:/^Start/.test(p.n)?BLAUW:ROOD;
  const rooster=(ns,nl,pt,data,rand)=>{const o=W.p.length/3,m=nl+1,q=[];for(let i=0;i<=ns;i++)for(let j=0;j<=nl;j++){q.push(pt(i,j));W.b.push(...data(i,j));W.r.push(...rand)}
    for(let i=0;i<=ns;i++)for(let j=0;j<=nl;j++){const a=q[Math.max(0,i-1)*m+j],b=q[Math.min(ns,i+1)*m+j],c=q[i*m+Math.max(0,j-1)],d=q[i*m+Math.min(nl,j+1)],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];let x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0];const l=(Math.hypot(x,y,z)||1)*(y<0?-1:1);W.n.push(x/l,y/l,z/l);const v=q[i*m+j];W.p.push(v[0],v[1]+HOOG,v[2])}
    for(let i=0;i<ns;i++)for(let j=0;j<nl;j++){const s=i*m+j,a=q[s],b=q[s+1],c=q[s+m],op=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0,t=o+s;op?W.i.push(t,t+1,t+m,t+1,t+m+1,t+m):W.i.push(t,t+m,t+1,t+1,t+m,t+m+1)}};
  const SN=[];// per strook de gebruikte doorsneden, zodat randen en wanden naadloos aansluiten
  // de kwartpijp tekent de wereld zelf
  const TEK=STR.filter(p=>p.st!=='pijp');for(const p of TEK){const v=(s,l)=>p.y(cl(s,0,p.L),l),h0=v(0,p.mid),B0=p.B(0);let ds=false,dl=false;for(let i=0;i<=8;i++){const s=p.L*i/8,b=p.B(s);if(Math.abs(b-B0)>.01)ds=true;for(let j=0;j<=8;j++){const l=p.mid-b+2*b*j/8;if(Math.abs(v(s,l)-v(s,p.mid))>.001)dl=true;if(Math.abs(v(s,l)-v(0,p.mid-B0+2*B0*j/8))>.001)ds=true}}
    const stap=p.st==='schans'||ds&&p.st==='tech'?.5:ds?1:p.R?(Math.abs(p.R)<30?1:2):4,ns=Math.ceil(p.L/stap),nl=p.st==='podium'?Math.ceil(2*B0/.75):dl?14:2,s0=som,k=STIJL[p.st]??0,c=kleur(p);som+=p.L;
    const S=[];for(let i=0;i<=ns;i++)S.push(p.L*i/ns);SN.push(S);
    rooster(ns,nl,(i,j)=>{const s=S[i],l=p.mid+p.B(s)*(2*j/nl-1),[x,z]=p.op(s,l);return[x,v(s,l),z]},(i,j)=>[p.B(S[i])*(2*j/nl-1),s0+S[i],p.B(S[i]),k],[...c,p.ruw||0])}
  for(const[x0,z0,x1,z1,y,s]of VLAK){const k=STIJL[s];if(k===undefined)continue;rooster(1,1,(i,j)=>[i?x1:x0,y,j?z1:z0],(i,j)=>[j?z1-z0:0,i?x1-x0:0,999,k],[1,1,1,0]);
    // zijkanten van de plateaus
    const kl=s==='gras'?[.2,.22,.24]:s==='steen'?[.42,.35,.26]:LICHT;for(const[a,b,c,d]of[[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]]){const o=Math.min(track.terrein(a,b),track.terrein(c,d),track.terrein((a+c)/2,(b+d)/2))-.6;if(o<y-.7){poly('vast',[[a,y,b],[c,y,d],[c,y-.35,d],[a,y-.35,b]],WIT);poly('vast',[[a,y-.35,b],[c,y-.35,d],[c,o,d],[a,o,b]],kl)}}}
  {const g=new T.BufferGeometry;for(const[n,a,k]of[['position',W.p,3],['normal',W.n,3],['aBaan',W.b,4],['aRand',W.r,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(W.i);const m=new T.Mesh(g,wegMateriaal(T,U));m.name='psas-weg';m.receiveShadow=true;m.castShadow=false;groep.add(m)}
  await pauze();
  // ---- randen, wanden, onderkant en steunen ----
  TEK.forEach((p,pi)=>{const S=SN[pi],c=kleur(p),pt=(s,l,h)=>{const[x,z]=p.op(s,l);return[x,h,z]},Y=(s,l)=>p.y(s,cl(l,p.mid-p.B(s),p.mid+p.B(s))),DIK=p.st==='brug'?.35:.9,wit=p.st==='sneeuw'||p.st==='zand'?WIT:LICHT;
    const bodem=(s,l,y)=>{const[x,z]=p.op(s,l);return Math.min(y-DIK,track.terrein(x,z)-.6)};
    for(const m of[-1,1]){let teller=0;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],la=p.mid+m*p.B(a),lb=p.mid+m*p.B(b),ya=Y(a,la),yb=Y(b,lb),R=.22*m;
        poly('vast',[pt(a,la,ya),pt(b,lb,yb),pt(b,lb+R,yb-.05),pt(a,la+R,ya-.05)],WIT);poly('vast',[pt(a,la+R,ya-.05),pt(b,lb+R,yb-.05),pt(b,lb+R,yb-.6),pt(a,la+R,ya-.6)],c);
        if(p.vol){const oa=bodem(a,la+m,ya),ob=bodem(b,lb+m,yb);if(oa<ya-1){const v=((a/8|0)%2?.9:1),wk=LICHT.map(q=>q*v),ma=Math.max(oa,ya-1.5),mb=Math.max(ob,yb-1.5);poly('vast',[pt(a,la+R*.5,ya-.6),pt(b,lb+R*.5,yb-.6),pt(b,lb+R*.5,mb),pt(a,la+R*.5,ma)],GRIJS);poly('vast',[pt(a,la,ma),pt(b,lb,mb),pt(b,lb,ob),pt(a,la,oa)],[wk,wk,wk.map(q=>q*.62),wk.map(q=>q*.62)]);
            if(a>=teller){teller+=8;const A=pt(a+.01,la+m*.12,ya-1.4),Z=pt(a+.01,la+m*.12,oa);if(ya-oa>3)balk('fijn',Z,A,.7,WIT,.45)}}}
        else{poly('vast',[pt(a,la+R,ya-.6),pt(b,lb+R,yb-.6),pt(b,lb,yb-DIK),pt(a,la,ya-DIK)],GRIJS)}
        // lichtlijn in de zijkant
        poly('gloei',[pt(a,la+R*1.06,ya-.26),pt(b,lb+R*1.06,yb-.26),pt(b,lb+R*1.06,yb-.38),pt(a,la+R*1.06,ya-.38)],c.map(q=>q*1.5+.12))}}
    if(!p.vol)for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],n=p.st==='podium'?6:1;for(let j=0;j<n;j++){const f=k=>2*k/n-1,L=(s,k)=>p.mid+p.B(s)*f(k);poly('vast',[[a,j],[b,j],[b,j+1],[a,j+1]].map(([s,k])=>pt(s,L(s,k),Y(s,L(s,k))-DIK)),GRIJS)}}
    // kopse kanten: bij een gat of afstap in waarschuwingskleuren
    for(const[s,d]of[[0,-1],[p.L,1]]){const n=8,b=p.B(s),kant=Math.max(1,Math.round(b/2))*2;for(let j=0;j<kant;j++){const la=p.mid-b+2*b*j/kant,lb=la+2*b/kant,ya=Y(s,la),yb=Y(s,lb),oa=p.vol?bodem(s+d,la,ya):ya-DIK,ob=p.vol?bodem(s+d,lb,yb):yb-DIK,ka=Math.max(oa,ya-.8),kb=Math.max(ob,yb-.8);poly('vast',[pt(s,la,ya),pt(s,lb,yb),pt(s,lb,kb),pt(s,la,ka)],j%2?GEEL:DK);if(p.vol)poly('vast',[pt(s,la,ka),pt(s,lb,kb),pt(s,lb,ob),pt(s,la,oa)],LICHT.map(q=>q*.8))}}
    if(p.vol)return;
    // steunen tot in het water of op de grond; nooit door een lager wegdek heen
    const vrijOnder=(x,z,y)=>{const d=track.dek(x,z,y-1.5);return d===null||d<=track.terrein(x,z)+.05||d<y-6&&p.st==='podium'};
    if(p.st==='brug'){// vakwerk onder het smalle dek
      const n=Math.round(p.L/4),b=p.B(0)-.35;for(const m of[-1,1]){const l=p.mid+m*b,y=Y(0,l),o=y-3.4;balk('vast',pt(0,l,y-.55),pt(p.L,l,y-.55),.34,GEEL);balk('vast',pt(0,l,o),pt(p.L,l,o),.34,GEEL);for(let i=0;i<=n;i++){const s=p.L*i/n;balk('vast',pt(s,l,y-.5),pt(s,l,o),.22,STAAL);if(i<n)balk('vast',pt(s,l,i%2?y-.6:o),pt(p.L*(i+1)/n,l,i%2?o:y-.6),.18,STAAL)}}
      for(let i=0;i<=n;i++){const s=p.L*i/n;balk('fijn',pt(s,p.mid-b,Y(0,p.mid)-3.4),pt(s,p.mid+b,Y(0,p.mid)-3.4),.2,STAAL);if(i%4===2)for(const m of[-1,1]){const A=pt(s,p.mid+m*b,0);bk.vast.cyl([A[0],track.terrein(A[0],A[2])-2,A[2]],[A[0],Y(0,p.mid)-3.3,A[2]],.5,.42,10,WIT)}}return}
    const n=Math.max(1,Math.round(p.L/16));for(let i=0;i<n;i++){const s=p.L*(i+.5)/n,b=p.B(s),V=[];for(const m of[-1,1]){const l=p.mid+m*b*.66,y=Y(s,l)-DIK,[x,z]=p.op(s,l);if(!vrijOnder(x,z,y))continue;const t=track.terrein(x,z);if(y-t<.8)continue;V.push(m);bk.vast.cyl([x,t-2,z],[x,y-.5,z],.95,.85,14,WIT);bk.vast.cyl([x,y-1.5,z],[x,y,z],.86,1.5,14,c);bk.fijn.cyl([x,t-.2,z],[x,t+.7,z],1.25,1.1,14,GRIJS)}
      if(V.length===2){const A=p.mid-b*.66,Z=p.mid+b*.66;balk('vast',pt(s,A,Y(s,A)-DIK-.45),pt(s,Z,Y(s,Z)-DIK-.45),1,LICHT,.8)}}
    if(p.st==='podium'){// open spantwerk onder de hoge bocht
      const n=Math.round(p.L/6);for(const m of[-1,1]){let o=null;for(let i=0;i<=n;i++){const s=p.L*i/n,l=p.mid+m*(p.B(s)-.5),y=Y(s,l)-DIK,A=pt(s,l,y-.15),Z=pt(s,l,y-2.4);balk('fijn',A,Z,.16,STAAL);if(o){balk('vast',o[0],A,.26,DK);balk('vast',o[1],Z,.26,DK);balk('fijn',i%2?o[0]:o[1],i%2?Z:A,.14,STAAL)}o=[A,Z]}}}});
  await pauze();
  // ---- poorten ----
  const G=GEEL,strookBij=i=>{const p=P[i],q=p.q;if(!q||!q.y)return null;const[s]=q.loc(p.x,p.z);return{q,s:cl(s,0,q.L)}};
  const palen=[];
  function poort(i,rij,k,{hoog=6.4,van=null,tot=null}={}){const p=P[i],e=strookBij(i),f=[Math.sin(p.h),0,Math.cos(p.h)];let A,Z;
    if(e){const b=e.q.B(e.s),a=van??e.q.mid-b-.75,z=tot??e.q.mid+b+.75,g=l=>{const[x,q]=e.q.op(e.s,l);return[x,e.q.y(e.s,cl(l,e.q.mid-b,e.q.mid+b)),q]};A=g(a);Z=g(z);const h=e.q.op(e.s,0)[2];f[0]=Math.sin(h);f[2]=Math.cos(h)}
    else{const w=(p.W||14)+1,y=track.terrein(p.x,p.z);A=[p.x+f[2]*w,y,p.z-f[0]*w];Z=[p.x-f[2]*w,y,p.z+f[0]*w]}
    const op=(v,h,a=0)=>[v[0]+f[0]*a,v[1]+h,v[2]+f[2]*a],r=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]],br=Math.hypot(r[0],r[2]),R=r.map(q=>q/br),mid=[0,1,2].map(q=>(A[q]+Z[q])/2);
    for(const[v,m]of[[A,-1],[Z,1]]){const kn=[v[0]-R[0]*m*.9,v[1]+hoog-.2,v[2]-R[2]*m*.9];
      bk.vast.box(op(v,(hoog-1.6)/2),f.map(q=>q*.55),[0,(hoog+1.6)/2,0],[R[0]*.38,0,R[2]*.38],WIT);bk.vast.box(op(v,.45),f.map(q=>q*.85),[0,.55,0],[R[0]*.5,0,R[2]*.5],k);balk('vast',op(v,hoog-2),kn,.6,k);
      for(const a of[-.57,.57])poly('gloei',[[-.12,1.2],[.12,1.2],[.12,hoog-1],[-.12,hoog-1]].map(([b,h])=>{const q=op(v,h,a);return[q[0]+R[0]*b,q[1],q[2]+R[2]*b]}),k.map(q=>q*2+.25));
      zet(v[0],v[2],.55,v[1]-.6,v[1]+hoog);palen.push([v[0],v[2]])}
    balk('vast',op(A,hoog+.1),op(Z,hoog+.1),1,WIT,.7);balk('vast',op(A,hoog+1.75),op(Z,hoog+1.75),.5,k,.35);for(let s=2;s<br-1;s+=4){const a=[A[0]+R[0]*s,A[1]+R[1]*s,A[2]+R[2]*s];balk('fijn',op(a,hoog+.3),op(a,hoog+1.7),.2,GRIJS)}
    // opschrift aan beide kanten, lichtlijn eronder
    const b=Math.min(5.2,br*.46),u0=.002,u1=.998,v1=1-(rij*128+3)/1664,v0=1-(rij*128+125)/1664;for(const d of[-1,1]){const q=(s,h)=>{const m=op([mid[0]-R[0]*s*d,mid[1]-R[1]*s*d,mid[2]-R[2]*s*d],h,d*.55);return m};bk.tekst.poly([q(-b,hoog-.05),q(b,hoog-.05),q(b,hoog-.05+b*.25),q(-b,hoog-.05+b*.25)],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],[1,1,1]);
      const e=(s,h)=>op([A[0]+R[0]*s,A[1]+R[1]*s,A[2]+R[2]*s],h,d*.53);poly('gloei',[e(.6,hoog-.25),e(br-.6,hoog-.25),e(br-.6,hoog-.12),e(.6,hoog-.12)],k.map(q=>q*2+.25))}
    bk.vast.box(op(mid,hoog-.05+b*.125),f.map(q=>q*.5),[0,b*.125+.06,0],[R[0]*(b+.08),R[1]*b,R[2]*(b+.08)],DK)}
  poort(track.start,0,BLAUW,{hoog:7});poort(track.fin,1,ROOD,{hoog:6.6});
  // de vijfde poort staat alleen over de rechterhelft; daar hoort de vlaggenmast in het midden bij
  let vlagI=-1;track.poorten.forEach((i,n)=>{const q=P[i].q,half=n===4&&q&&q.y;if(half)vlagI=i;poort(i,2+Math.min(n,5),n===3?GROEN:CYAAN,half?{van:.2}:{hoog:q&&q.st==='brug'?5.6:6.4})});
  // ---- lopende pijlen: op het wegdek en op de borden ----
  const PL={p:[],c:[],a:[],i:[]};const pv=(V,a,c)=>{for(let j=0;j<V.length;j++){PL.p.push(...V[j]);PL.a.push(...a[j]);PL.c.push(...c)}};
  function loper(a,b,w,c,h=.045,per=3){a=cl(a,1,N-2);b=cl(b,1,N-2);const nl=4,o=PL.p.length/3,L=(b-a)*2;for(let i=a;i<=b;i++){const p=P[i],V=[],A=[];for(let j=0;j<=nl;j++){const v=2*j/nl-1,l=v*w,x=p.x-Math.cos(p.h)*l,z=p.z+Math.sin(p.h)*l;V.push([x,track.hoogte(x,z)+h,z]);A.push([(i-a)*2,v,L,per])}pv(V,A,c)}
    for(let i=0;i<b-a;i++)for(let j=0;j<nl;j++){const s=o+i*(nl+1)+j;PL.i.push(s,s+1,s+nl+1,s+1,s+nl+2,s+nl+1)}}
  loper(track.start+4,track.start+12,2.2,[.95,.96,1],.045,-3);
  for(const n of track.noten){const e=P[cl(n.i-2,0,N-1)];if(!e.nat&&!e.sprong)loper(n.i-9,n.i-2,1.8,[.95,.96,1],.045,-3)}
  // aanloop naar een sprong, als de baan er een heeft
  for(const g of track.gaten||[])loper(g.lip-8,g.lip,3.2,[2.4,1.1,.12],.05);
  // in het water wijzen drijvende pijlen de weg
  {let v=-1;for(let i=0;i<N;i++)if(P[i].nat){if(v<0)v=i+3;if(i>=v+3&&P[i+2]?.nat){loper(v,v+3,1.6,[.3,1.9,1],.09);v+=8}}}
  // ---- pijlborden, met de voet net buiten het wegdek ----
  const BB=4.4,BH=1.25;let verplaatst=0;for(const[x0,y0,z0,gr,soort,kan]of BORD){const h=gr*PI/180,n=[Math.sin(h),0,Math.cos(h)];let x=x0,z=z0,voet=-1e9;
    const opWeg=()=>STR.some(p=>{const[s,l]=p.loc(x,z);return s>=0&&s<=p.L&&Math.abs(l-p.mid)<p.B(s)+.3})||P.some(p=>p.nat&&Math.hypot(p.x-x,p.z-z)<p.W+1);
    if(soort!==3){let k=0;while(opWeg()&&k++<80){x-=n[0]*.4;z-=n[2]*.4}if(k>6)verplaatst++}
    // hoogte van het wegdek waar het bord bij staat
    for(let a=.2;a<3&&voet<-1e8;a+=.3){const d=track.dek(x+n[0]*a,z+n[2]*a);if(d!==null)voet=d}if(voet<-1e8)voet=track.terrein(x,z);
    let y=Math.abs(y0-voet)>4?voet+.35:Math.max(y0,voet)+.35;const w=soort===3?1.3:BB,t=[n[2],0,-n[0]],ck=Math.cos(kan*PI/180),sk=Math.sin(kan*PI/180),V=(a,u,d=0)=>[x+t[0]*(a*ck-u*sk)+n[0]*d,y+BH/2+a*sk+u*ck,z+t[2]*(a*ck-u*sk)+n[2]*d];
    const k=soort===3?ROOD:soort===2?ORANJE:soort===1?BLAUW:ROOD;bk.vast.box(V(0,0),[t[0]*ck*w/2,sk*w/2,t[2]*ck*w/2],[-t[0]*sk*BH/2,ck*BH/2,-t[2]*sk*BH/2],n.map(q=>q*.09),DK);
    for(const u of[-BH/2,BH/2])balk('fijn',V(-w/2-.06,u),V(w/2+.06,u),.26,k,.14);
    const grond=track.terrein(x,z),o=Math.max(voet-1.1,grond-.5);for(const a of[-w*.32,w*.32]){const A=V(a,-BH/2,-.1);balk('vast',[A[0],o,A[2]],A,.16,STAAL)}
    // staat er een dek hoger dan de grond, dan houdt een beugel de paal vast
    if(voet-grond>1.2)for(const a of[-w*.32,w*.32]){const A=V(a,0,-.1);balk('vast',[A[0],voet-.75,A[2]],[A[0]+n[0]*.6,voet-.75,A[2]+n[2]*.6],.18,STAAL)}
    if(soort===3){const q=(a,u)=>V(a,u,.11);bk.tekst.poly([q(-.55,-.55),q(.55,-.55),q(.55,.55),q(-.55,.55)],[[0,KV(1150)],[.125,KV(1150)],[.125,KV(1026)],[0,KV(1026)]],[1,1,1])}
    else{// de pijlen wijzen mee met de rijrichting
      let bi=0,bd=1e9;for(let i=0;i<N;i++){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<bd){bd=d;bi=i}}const p=P[bi];let r=Math.sin(p.h)*t[0]+Math.cos(p.h)*t[2];if(Math.abs(r)<.3){const m=P[Math.min(N-1,bi+12)];r=(m.x-x)*t[0]+(m.z-z)*t[2]}r=Math.sign(r)||1;
      const s=PL.p.length/3,H=BH/2-.12,E=w/2-.1,c=soort===2?[2.3,.8,.08]:soort===1?[.35,1.1,2.4]:[2.3,.25,.2];pv([V(-E*r,-H,.11),V(-E*r,0,.11),V(-E*r,H,.11),V(E*r,-H,.11),V(E*r,0,.11),V(E*r,H,.11)],[[0,-1,2*E,1.1],[0,0,2*E,1.1],[0,1,2*E,1.1],[2*E,-1,2*E,1.1],[2*E,0,2*E,1.1],[2*E,1,2*E,1.1]],c);PL.i.push(s,s+3,s+1,s+1,s+3,s+4,s+1,s+4,s+2,s+2,s+4,s+5)}
    wand(x-t[0]*w*.45,z-t[2]*w*.45,x+t[0]*w*.45,z+t[2]*w*.45,.3,o,y+BH)}
  // ---- fort op het stenen plateau: borstwering, twee poorttorens per kant en een boog ----
  {const f=VLAK.find(v=>v[5]==='steen'),ST=[.62,.52,.38],SD=[.4,.33,.24],[x0,z0,x1,z1,y]=f,mx=(x0+x1)/2,DO=5.2,T4=4.4;
    for(const m of[-1,1]){const x=m<0?x0+.5:x1-.5;blok('vast',x-.5,z0+.2,x+.5,z1-.2,y-.05,y+1.5,ST);wand(x,z0+.6,x,z1-.6,.5,y-.5,y+2.2);for(let z=z0+1.4;z<z1-1;z+=2.4)blok('fijn',x-.55,z-.6,x+.55,z+.6,y+1.5,y+2.2,ST)}
    for(const z of[z0+2.6,z1-2.6]){for(const m of[-1,1]){const x=mx+m*(DO+T4/2);blok('vast',x-T4/2,z-T4/2,x+T4/2,z+T4/2,y-.05,y+9,ST);blok('vast',x-T4/2-.35,z-T4/2-.35,x+T4/2+.35,z+T4/2+.35,y+9,y+9.7,SD);blok('fijn',x-T4/2-.12,z-T4/2-.12,x+T4/2+.12,z+T4/2+.12,y-.05,y+.8,SD);
          for(const a of[-1,0,1])for(const b of[-1,0,1])if(a||b)blok('fijn',x+a*2.1-.45,z+b*2.1-.45,x+a*2.1+.45,z+b*2.1+.45,y+9.7,y+10.6,ST);
          for(const a of[-1,1])poly('fijn',[[-.3,4.4],[.3,4.4],[.3,6.4],[-.3,6.4]].map(([b,u])=>[x+b,y+u,z+a*(T4/2+.03)]),DK);
          for(const a of[-1,0,1])for(const b of[-1,0,1])zet(x+a*1.35,z+b*1.35,.85,y-.5,y+10)}
        // boog tussen de torens
        const n=8,bo=a=>[mx-DO*Math.cos(a),y+4+2.6*Math.sin(a)];for(let i=0;i<n;i++){const[a,u]=bo(PI*i/n),[b,v]=bo(PI*(i+1)/n);for(const d of[-1.1,1.1])poly('vast',[[a,u,z+d],[b,v,z+d],[b,y+8,z+d],[a,y+8,z+d]],ST);poly('vast',[[a,u,z-1.1],[b,v,z-1.1],[b,v,z+1.1],[a,u,z+1.1]],SD)}blok('vast',mx-DO,z-1.3,mx+DO,z+1.3,y+8,y+8.6,SD)}}
  // ---- vlaggen: de hoge mast bij de vijfde poort en wimpels op het fort ----
  {const V={p:[],u:[],c:[],i:[],n:[]};const vlag=(x,y,z,b,h,c,c2)=>{const nx=10,ny=4,o=V.p.length/3;for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){V.p.push(x+b*i/nx,y-h*j/ny,z);V.n.push(0,0,1);V.u.push(i/nx,x*.7);V.c.push(...(j===2?c2:c))}for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const s=o+i*(ny+1)+j;V.i.push(s,s+1,s+ny+1,s+1,s+ny+2,s+ny+1)}};
    const mast=(x,y,z,h,r)=>{bk.vast.cyl([x,y-.4,z],[x,y+h,z],r,r*.6,10,WIT);bk.fijn.ball([x,y+h+.12,z],r*1.6,r*1.6,r*1.6,GEEL)};
    if(vlagI>=0){const{q,s}=strookBij(vlagI),[x,z]=q.op(s,-.6),y=q.y(s,-.6);mast(x,y,z,16,.2);bk.vast.cyl([x,y-.1,z],[x,y+.5,z],.42,.34,12,ROOD);vlag(x+.15,y+15.7,z,5.2,3.2,ROOD,[.86,.87,.88]);zet(x,z,.4,y-.5,y+16)}
    const f=VLAK.find(v=>v[5]==='steen'),mx=(f[0]+f[2])/2;for(const z of[f[1]+2.6,f[3]-2.6])for(const m of[-1,1]){const x=mx+m*7.4;mast(x,f[4]+9.7,z,4.2,.09);vlag(x+.08,f[4]+13.8,z,2.4,1.3,m<0?BLAUW:ORANJE,WIT)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(V.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(V.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(V.u,2));g.setAttribute('color',new T.Float32BufferAttribute(V.c,3));g.setIndex(V.i);
    const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uTijd=U.uTijd;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTijd;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=uv.x;transformed.z+=sin(a*7.-uTijd*6.+uv.y)*a*.45;transformed.y-=a*a*.35+sin(a*5.-uTijd*4.6+uv.y)*a*.1;}')};
    const o=new T.Mesh(g,m);o.name='psas-vlaggen';o.castShadow=true;groep.add(o)}
  // ---- grote schermen; wie in de kaart over de weg valt, schuift opzij tot de baan vrij is ----
  for(const[x0,z0,gr,y0,soort]of SCHERM){const h=gr*PI/180,n=[Math.sin(h),0,Math.cos(h)],t=[Math.cos(h),0,-Math.sin(h)],BR=32;let m=1,s=0;
    const vol=(m,s)=>{for(let a=0;a<=BR;a+=1){const x=x0+t[0]*(m*(a+s)),z=z0+t[2]*(m*(a+s));for(const p of STR){const[u,l]=p.loc(x,z);if(u>-2&&u<p.L+2&&Math.abs(l-p.mid)<p.B(cl(u,0,p.L))+1.5)return true}if(P.some(p=>p.nat&&Math.hypot(p.x-x,p.z-z)<p.W+1.5))return true}return false};
    zoek:for(s=0;s<40;s+=1)for(m of[1,-1])if(!vol(m,s))break zoek;
    const at=(a,u,d=0)=>[x0+t[0]*m*(a+s)+n[0]*d,u,z0+t[2]*m*(a+s)+n[2]*d],gd=Math.max(...[0,8,16,24,32].map(a=>{const q=at(a,0);return track.hoogte(q[0],q[2])})),o=Math.max(y0,gd+.6),top=o+15.4,hh=(top-o)/2,q=(a,u,d=.5)=>at(BR/2+a*m,(o+top)/2+u,d);
    bk.vast.box(q(0,0,0),[t[0]*16,0,t[2]*16],[0,hh,0],[n[0]*.4,0,n[2]*.4],DK);for(const u of[-hh,hh])balk('vast',q(-16.2,u,0),q(16.2,u,0),1.1,LICHT,.5);for(const a of[-16,16])balk('vast',q(a,-hh,0),q(a,hh,0),1.1,LICHT,.5);
    if(y0<30)for(const a of[-15,-5,5,15]){const A=q(a,0,-.2),g=track.hoogte(A[0],A[2]);if(o-g>.3)balk('vast',[A[0],track.terrein(A[0],A[2])-1.5,A[2]],[A[0],o+.2,A[2]],.8,STAAL)}
    // het beeld kijkt in de richting van n; t wijst dan voor de kijker naar rechts
    const V=[q(-15.4,-hh+.5),q(15.4,-hh+.5),q(15.4,hh-.5),q(-15.4,hh-.5)];
    if(soort)bk.tekst.poly(V,[[.002,KV(1662)],[.998,KV(1662)],[.998,KV(1154)],[.002,KV(1154)]],[1,1,1]);
    else{const H=2*hh-1,c=[.3,1.2,2.6];for(const a of[-10,0,10]){const f=PL.p.length/3;for(const b of[0,1])pv([-1,0,1].map(k=>q(a+k*4.4,-hh+.5+H*b,.52)),[-1,0,1].map(k=>[H*b,k,H,5]),c);PL.i.push(f,f+1,f+3,f+1,f+4,f+3,f+1,f+2,f+4,f+2,f+5,f+4)}}
    const A=at(0,0),Z=at(BR,0);wand(A[0],A[2],Z[0],Z[2],.8,o,top)}
  // ---- palmen ----
  for(const[x,z,a]of PALM){const y=track.hoogte(x,z),h=7.6+((x*7+z*3)%2),K=u=>[x+Math.sin(a)*u*u*1.5,y-.3+h*u,z+Math.cos(a)*u*u*1.5];for(let i=0;i<5;i++)bk.vast.cyl(K(i/5),K((i+1)/5),.3-.024*i,.28-.026*i,8,i%2?[.3,.21,.12]:[.36,.26,.15]);const k=K(1);
    for(let i=0;i<11;i++){const b=i/11*2*PI+a,r=[Math.sin(b),0,Math.cos(b)],w=[r[2],0,-r[0]],L=3.4+(i%3)*.35,up=.5+(i%2)*.35,F=(u,s,d)=>{const B=.5*Math.sin(PI*Math.min(.97,u*.86+.12));return[k[0]+r[0]*L*u+w[0]*s*B,k[1]+up*Math.sin(u*2.2)*1.3-u*u*1.9-d*B*.55,k[2]+r[2]*L*u+w[2]*s*B]};for(let j=0;j<4;j++){const u=j/4,v=(j+1)/4,c=[.05+.03*u,.2+.1*u,.03];poly('vast',[F(u,-1,1),F(v,-1,1),F(v,0,0),F(u,0,0)],c);poly('vast',[F(u,0,0),F(v,0,0),F(v,1,1),F(u,1,1)],c.map(q=>q*1.2))}}
    zet(x,z,.32,y-.5,y+h*.6)}
  // ---- voorjaarsbomen: dichtbij volle kronen, verder weg een eenvoudige kroon ----
  let boomOverslaan=0;const BM=[],BN=[];{let sd=7;const rs=()=>(sd=sd*16807%2147483647)/2147483647;
    const bol=(b,o,r,ry,det,c0,c1)=>{const g=new T.IcosahedronGeometry(1,det),a=g.attributes.position,s=b.p.length/3;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.13*Math.sin(x*5+o[0]*3)*Math.sin(z*5+o[2]*2)+.08*Math.sin(y*7+o[1]),u=y*.5+.5;b.p.push(o[0]+x*r*k,o[1]+y*ry*k,o[2]+z*r*k);const N3=[x*.8+o[0]*.12,y*.8+.25,z*.8+o[2]*.12],l=Math.hypot(...N3)||1;b.n.push(...N3.map(q=>q/l));b.u.push(2,u);for(let j=0;j<3;j++)b.c.push(c0[j]+(c1[j]-c0[j])*u);b.i.push(s+i)}};
    const D=[.035,.1,.012],H1=[.2,.42,.06],stam=(b,n)=>b.cyl([0,-.6,0],[0,3.6,0],.26,.15,n,[.2,.14,.09]);
    const nabij=new B,veraf=new B;stam(nabij,7);for(const[a,b,r]of[[.5,.6,.1],[-.6,.2,.08],[.1,-.7,.09]])nabij.cyl([0,2.6,0],[a*1.7,4.2,b*1.7],r,r*.6,4,[.2,.14,.09]);bol(nabij,[0,5.5,0],2.05,2.15,1,D,H1);bol(nabij,[1.15,4.5,.75],1.45,1.3,1,D,H1);bol(nabij,[-1.25,4.7,.25],1.4,1.3,1,D,H1);bol(nabij,[.1,4.4,-1.3],1.45,1.25,1,D,H1);
    stam(veraf,4);bol(veraf,[0,5.1,0],2.5,2.5,1,D,H1);
    // uv.x = 2 is kroon; de kroon wuift een beetje en krijgt een rafelige rand
    const stof=()=>{const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uTijd=U.uTijd;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTijd;varying vec3 vL;varying float vBl;varying vec3 vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 pl=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);vL=position+pl;vBl=step(1.5,uv.x);transformed.xz+=vec2(sin(uTijd*1.3+pl.x*.2+position.y),cos(uTijd*1.1+pl.z*.2+position.x))*.045*vBl;').replace('#include <project_vertex>','#include <project_vertex>\nvK=mvPosition.xyz;');
        s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vL;varying float vBl;varying vec3 vK;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <color_fragment>',`#include <color_fragment>
if(vBl>.5){float d=length(vK),v=clamp(1.5-d/70.,0.,1.),n=r3(vL*4.2);vec3 gn=normalize(cross(dFdx(vK),dFdy(vK)));float k=abs(dot(gn,normalize(vK)));if(k<.62*n*v)discard;diffuseColor.rgb*=mix(1.,.45+1.1*n,.35+.65*v);}`)};return m};
    const e=new T.Matrix4,qt=new T.Quaternion,as=new T.Vector3(0,1,0),po=new T.Vector3,sc=new T.Vector3;for(let i=0;i<BOOM.length;i+=4){const x=parseInt(BOOM.slice(i,i+2),36)/2+590,z=parseInt(BOOM.slice(i+2,i+4),36)/2+350,w=.84+rs()*.34,hk=rs()*6.28,t=rs();
      if(STR.some(p=>{const[s,l]=p.loc(x,z);return s>=0&&s<=p.L&&Math.abs(l-p.mid)<p.B(s)-.05})){boomOverslaan++;continue}const y=track.hoogte(x,z);BM.push({x,y,z,m:e.compose(po.set(x,y,z),qt.setFromAxisAngle(as,hk),sc.set(w*(.94+rs()*.12),w,w*(.94+rs()*.12))).clone(),k:[.85+t*.35,.88+rs()*.24,.8+rs()*.3]});zet(x,z,.3*w,y-.5,y+3.4*w)}
    const mt=stof();for(const[b,n]of[[nabij,150],[veraf,BM.length]]){const I=new T.InstancedMesh(b.geo(T),mt,n);I.name='psas-bomen';I.instanceMatrix.setUsage(T.DynamicDrawUsage);I.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);I.instanceColor.setUsage(T.DynamicDrawUsage);I.frustumCulled=false;I.receiveShadow=true;I.count=0;groep.add(I);BN.push(I)}BN[0].castShadow=true}
  let lx=1e9,lz=1e9,DICHT=62;const plant=cam=>{lx=cam.x;lz=cam.z;const[A,Z]=BN;A.count=Z.count=0;for(const b of BM){const I=Math.hypot(b.x-lx,b.z-lz)<DICHT&&A.count<150?A:Z,k=I.count++;I.setMatrixAt(k,b.m);I.instanceColor.setXYZ(k,...b.k)}for(const I of BN)I.instanceMatrix.needsUpdate=I.instanceColor.needsUpdate=true};plant(P[0]);
  // ---- samenvoegen ----
  const M={vast:new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.05,side:T.DoubleSide}),gloei:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),tekst:new T.MeshStandardMaterial({map:opschriften(T),roughness:.5,emissive:0xffffff,emissiveIntensity:.35})};M.fijn=M.vast;M.tekst.emissiveMap=M.tekst.map;
  const mesh={};for(const k in bk){const o=mesh[k]=new T.Mesh(bk[k].geo(T),M[k]);o.name='psas-'+k;o.castShadow=k==='vast'||k==='fijn';o.receiveShadow=k==='vast'||k==='fijn';groep.add(o)}
  {const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(PL.p,3));g.setAttribute('color',new T.Float32BufferAttribute(PL.c,3));g.setAttribute('aPijl',new T.Float32BufferAttribute(PL.a,4));g.setIndex(PL.i);const o=new T.Mesh(g,pijlMateriaal(T,U));o.name='psas-pijlen';o.renderOrder=2;groep.add(o)}
  function quality(q){mesh.fijn.visible=q>0;mesh.fijn.castShadow=q>1;mesh.vast.castShadow=q>0;BN[0].castShadow=q>0;DICHT=[26,45,62][q]??62;lx=1e9}
  let dr=0,tri=0;groep.traverse(o=>{if(o.isMesh){dr++;tri+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1)}});
  return{update(t,cam){U.uTijd.value=t%3600;if(cam&&Math.hypot(cam.x-lx,cam.z-lz)>8)plant(cam)},quality,hit,nat(v){U.uNat.value=+v||0},stats:{tekenbeurten:dr,driehoeken:tri,borden:BORD.length,verplaatst,bomen:BM.length,boomOverslaan},palen}}
