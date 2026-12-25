// Regen: vallende druppels rond de camera, druppels op de voorruit met werkende ruitenwissers, en opspattend water.
import * as T from 'three';import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';import{SPIEGEL}from'./nabewerking.js';
export function makeRegen({scene,L,world,car,track}){
  let nat=false,tt=0;const AANTAL=[1800,3600,6000],B=new T.Vector3(30,16,30),wind=new T.Vector3(1.6,-9.5,1.1),weg=new T.Vector3,vorig=new T.Vector3,vc=new T.Vector3;let eerste=true;
  // elke druppel is een smal vlakje, uitgerekt langs de richting waarin hij ten opzichte van de camera beweegt
  const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const s=new Float32Array(AANTAL[2]*4);for(let i=0;i<s.length;i++)s[i]=Math.random();g.setAttribute('zaad',new T.InstancedBufferAttribute(s,4));g.instanceCount=AANTAL[2];
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{B:{value:B},weg:{value:weg},rel:{value:new T.Vector3(0,-9,0)},vrij:{value:.6},kl:{value:new T.Color(.66,.69,.70)}},
    vertexShader:`attribute vec4 zaad;uniform vec3 B,weg,rel;uniform float vrij;varying float a;void main(){vec3 q=mod(zaad.xyz*B+weg-cameraPosition,B)-.5*B;q.y+=2.;float d=length(q);vec3 r=rel*(.8+.4*zaad.w),z=normalize(cross(r,q+.001));vec3 p=cameraPosition+q-r*(position.y-.5)*.017+z*position.x*(.0016+d*.00055);
      a=(.42-.2*zaad.w)*smoothstep(vrij,vrij+.8,length(q.xz))*(1.-smoothstep(9.,14.5,d))*(1.-abs(position.y-.5)*.8);gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'varying float a;uniform vec3 kl;void main(){gl_FragColor=vec4(kl,a);}'});
  const val=new T.Mesh(g,m);val.frustumCulled=false;val.renderOrder=5;val.visible=false;scene.add(val);
  // voorruit: het stofvlak uit car.js krijgt in de regen druppels en wissers (uv loopt mee met de ruit, in meters x 1,4 en y ,45); x vanaf 2 = zijruit
  let ruit=null,zij=null;car.group.traverse(o=>{if(!o.isMesh)return;if(o.name==='vast:dust')ruit=o;if(o.name==='zijruit')zij=o});const stof=ruit?.material;
  const nr=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tijd:{value:0},tVorig:SPIEGEL.tVorig,uSpiegel:{value:0}},vertexShader:'varying vec2 u;varying vec4 sp;void main(){u=uv*vec2(1.4,.45);gl_Position=sp=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;varying vec4 sp;uniform float tijd,uSpiegel;uniform sampler2D tVorig;const float P=1.15;
    float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31);}
    void main(){float oud=9.,blad=0.,rib=0.,spoor=0.,fase=6.2832*tijd/P,b=3.1416*(.02+.45*(1.-cos(fase))),om=abs(3.1416*.45*sin(fase)*6.2832/P);
     if(u.x<2.)for(int i=0;i<2;i++){vec2 q=u-vec2(i==0?.2:.76,.004);float r=length(q),a=atan(q.y,q.x);rib=max(rib,smoothstep(.016,.0,abs(r-.436))*step(.02,a));
       if(r<.43&&a>.02){float f=(a/3.1416-.02)/.9;if(f>0.&&f<1.){float w=acos(1.-2.*f)/6.2832,t=tijd/P,o=min(fract(t-w),fract(t+w))*P;if(o<oud){oud=o;spoor=h(vec2(floor(r*420.),3.));}}}
       // het blad veegt uit over de afstand die het tijdens een beeld aflegt
       float v=om*.0125*r,k=r>.12?.0048:.0065,d=abs(a-b)*r;blad=max(blad,(k+.0012)/(k+.0012+v*.20)*(1.-smoothstep(v*.45+k*.55,v*.75+k*1.35,d))*smoothstep(.436,.422,r));}
     float vol=step(8.,oud);vec2 g=vec2(0.);float D=2.,dek=0.,groot=0.;
     for(int i=0;i<4;i++){float S=(i==0?.0165:i==1?.0098:i==2?.0060:.0040)*(u.x>2.?.62:1.);vec2 v=u/S+float(i)*7.3,id=floor(v),f=fract(v)-.5;float r1=h(id),r2=h(id+31.7),m=1.;
       if(vol>.5){float cyc=tijd*(.05+.08*r1)+r2*9.,c=fract(cyc);id+=floor(cyc)*3.;r1=h(id+1.3);r2=h(id+9.1);if(r1>(i==0?.34:i==1?.55:.72)+rib*.3)continue;m=smoothstep(0.,.12,c)*(1.-smoothstep(.94,1.,c));m*=1.+rib*.25;}
       else{float w=(i<2?.5:.12)+r1*(i==0?26.:i==1?13.:5.5);if(oud<w)continue;m=min(1.,(oud-w)*6.+.4);}
       vec2 o=(vec2(h(id+3.3),h(id+8.1))-.5)*.5;float R=(.10+.27*r2*r2*r2+.05*r2)*m;vec2 n=(f-o)/R;n.x*=1.+.25*(r1-.5);n.y*=.80+.12*r2;n+=.10*sin(n.yx*3.+r1*20.);float d=length(n);if(d<D&&d<1.){D=d;g=n;groot=S*R;}}
     // waas: vuil in de hoeken en langs de rand, een dunne film waar de wisser niet komt, vegen vlak na het blad
     float rand=u.x<2.?max(smoothstep(.055,0.,u.y)*.8,max(smoothstep(.10,.0,u.x),smoothstep(1.30,1.40,u.x))):smoothstep(.05,0.,u.y),vlek=h(floor(u*90.))*.4+.6;
     vec3 c=mix(vec3(.40,.415,.415),vec3(.20,.185,.155),rand);float al=.018+.040*vol*vlek+.10*rand+.05*rib+(1.-vol)*.13*exp(-oud*7.)*spoor*spoor*.32;
     if(D<1.){vec2 s=sp.xy/sp.w*.5+.5;vec3 k;float z=sqrt(max(0.,1.-D*D));
       if(uSpiegel>.5){k=min(texture2D(tVorig,clamp(s-g*vec2(.05,.11)*(1.25-z)-vec2(0.,.01),.003,.997)).rgb,vec3(3.));k*=mix(1.12,.42,smoothstep(.45,1.,D))*(.92-.25*g.y);}
       else k=mix(vec3(.33,.35,.355),vec3(.075,.085,.085),smoothstep(-.75,.7,g.y+g.x*.15));
       k+=mix(.3,.75,uSpiegel)*smoothstep(.34,.08,length(g-vec2(-.28,.42)));float e=smoothstep(1.,1.-clamp(fwidth(D)*1.5,.12,.6),D);c=mix(c,k,e);al=max(al,e*(.50+.35*smoothstep(.2,.95,D)));}
     blad*=.95;float A=1.-(1.-al)*(1.-blad);gl_FragColor=vec4(mix(c*al,vec3(.010),blad)/max(A,.001),A);}`});
  // lichtbundels van de lampenbalk: twee zachte kegels in de regen en een warme gloed over het natte wegdek
  const kg=[];for(const x of[-.21,.21]){const L0=7.5,q=new T.CylinderGeometry(1.25,.16,L0,22,10,true).rotateX(Math.PI/2);q.translate(x,.74,2.05+L0/2);kg.push(q)}
  const bundelM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{},vertexShader:'varying vec3 n,p;varying float z;void main(){z=(position.z-2.05)/7.5;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
    fragmentShader:'varying vec3 n,p;varying float z;void main(){float k=abs(dot(normalize(n),normalize(p)));gl_FragColor=vec4(vec3(1.,.87,.66)*pow(k,2.2)*pow(1.-z,2.)*smoothstep(0.,.04,z)*.13*smoothstep(.4,1.6,length(p)),1.);}'});
  const bundel=new T.Mesh(mergeGeometries(kg),bundelM);bundel.renderOrder=4;bundel.visible=false;car.group.add(bundel);
  const RZ=12,pg=new T.PlaneGeometry(1,1,4,RZ-1),pp=pg.attributes.position,plasM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float r(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}void main(){float z=1.-u.y,x=(u.x-.5)*2.,b=.30+.35*z;float I=exp(-x*x/(b*b))*smoothstep(0.,.16,z)*pow(1.-z,1.4);vec2 q=mod(w.xz,512.);I*=.45+.9*r(q*1.1)*r(q*4.3+7.);gl_FragColor=vec4(vec3(1.,.80,.52)*I*.20,1.);}'}),plas=new T.Mesh(pg,plasM);plas.frustumCulled=false;plas.visible=false;plas.renderOrder=3;scene.add(plas);
  function gloed(){const e=car.group.matrixWorld.elements,fx=e[8],fz=e[10],l=Math.hypot(fx,fz)||1,sx=fx/l,sz=fz/l,cx=e[12],cz=e[14];let hint;for(let j=0;j<RZ;j++){const t=j/(RZ-1),d=2.1+t*t*22,b=1.5+d*.17;for(let i=0;i<5;i++){const k=(i/4*2-1)*b,x=cx+sx*d+sz*k,z=cz+sz*d-sx*k;let y=track.ground(x,z,hint);if(!Number.isFinite(y))y=e[13];pp.setXYZ((RZ-1-j)*5+i,x,y+.035,z)}}pp.needsUpdate=true}
  function set(v){nat=v;val.visible=v;if(ruit)ruit.material=v?nr:stof;if(zij){zij.material=v?nr:stof;zij.visible=v}bundel.visible=plas.visible=v&&!!track;L.weer(v);world.nat(v?1:0);eerste=true}
  return{set,get nat(){return nat},quality(q){g.instanceCount=AANTAL[q]},update(dt,cam,cockpit){if(!nat)return;tt+=dt;nr.uniforms.tijd.value=tt%598;nr.uniforms.uSpiegel.value=L.stand>0&&SPIEGEL.tVorig.value?1:0;if(plas.visible)gloed();if(eerste){vorig.copy(cam.position);eerste=false}
    if(dt>0){vc.copy(cam.position).sub(vorig).divideScalar(dt);if(vc.length()>90)vc.set(0,0,0);vorig.copy(cam.position)}weg.addScaledVector(wind,dt);for(const k of['x','y','z'])weg[k]=((weg[k]%B[k])+B[k])%B[k];m.uniforms.rel.value.lerp(vc.multiplyScalar(-1).add(wind),Math.min(1,dt*10));m.uniforms.vrij.value=cockpit?2:.5}}}
