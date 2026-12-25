// Regen: vallende druppels rond de camera, druppels op de voorruit met werkende ruitenwissers, en opspattend water.
import * as T from 'three';
export function makeRegen({scene,L,world,car}){
  let nat=false,tt=0;const AANTAL=[1800,3600,6000],B=new T.Vector3(30,16,30),wind=new T.Vector3(1.6,-9.5,1.1),weg=new T.Vector3,vorig=new T.Vector3,vc=new T.Vector3;let eerste=true;
  // elke druppel is een smal vlakje, uitgerekt langs de richting waarin hij ten opzichte van de camera beweegt
  const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const s=new Float32Array(AANTAL[2]*4);for(let i=0;i<s.length;i++)s[i]=Math.random();g.setAttribute('zaad',new T.InstancedBufferAttribute(s,4));g.instanceCount=AANTAL[2];
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{B:{value:B},weg:{value:weg},rel:{value:new T.Vector3(0,-9,0)},vrij:{value:.6},kl:{value:new T.Color(.62,.68,.74)}},
    vertexShader:`attribute vec4 zaad;uniform vec3 B,weg,rel;uniform float vrij;varying float a;void main(){vec3 q=mod(zaad.xyz*B+weg-cameraPosition,B)-.5*B;q.y+=2.;float d=length(q);vec3 r=rel*(.8+.4*zaad.w),z=normalize(cross(r,q+.001));vec3 p=cameraPosition+q-r*(position.y-.5)*.017+z*position.x*(.0016+d*.00055);
      a=(.42-.2*zaad.w)*smoothstep(vrij,vrij+.8,length(q.xz))*(1.-smoothstep(9.,14.5,d))*(1.-abs(position.y-.5)*.8);gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'varying float a;uniform vec3 kl;void main(){gl_FragColor=vec4(kl,a);}'});
  const val=new T.Mesh(g,m);val.frustumCulled=false;val.renderOrder=5;val.visible=false;scene.add(val);
  // voorruit: het stofvlak uit car.js krijgt in de regen druppels en wissers (uv loopt mee met de ruit, in meters x 1,4 en y ,45)
  let ruit=null;car.group.traverse(o=>{if(o.isMesh&&o.name==='vast:dust')ruit=o});const stof=ruit?.material;
  const nr=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tijd:{value:0},aan:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv*vec2(1.4,.45);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float tijd;const float P=1.15;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float ang(float t){return 3.1416*(.02+.9*(.5-.5*cos(6.2832*t/P)));}
    void main(){float oud=9.,blad=0.;for(int i=0;i<2;i++){vec2 q=u-vec2(i==0?.2:.76,.004);float r=length(q),a=atan(q.y,q.x);if(r<.43&&a>.02){float f=(a/3.1416-.02)/.9;if(f>0.&&f<1.){float w=acos(1.-2.*f)/6.2832,t=tijd/P;oud=min(oud,min(fract(t-w),fract(t+w))*P);}}
       float b=ang(tijd);vec2 d=vec2(cos(b),sin(b));float s=dot(q,d),k=abs(dot(q,vec2(-d.y,d.x)));blad=max(blad,step(.0,s)*step(s,.43)*(1.-smoothstep(s>.1?.0045:.006,s>.1?.0065:.008,k)));}
     vec3 c=vec3(.5,.55,.58);float al=.035+.05*smoothstep(.1,1.2,oud);
     for(int i=0;i<3;i++){float S=i==0?.034:i==1?.021:.013;vec2 v=u/S+float(i)*7.3,id=floor(v),f=fract(v)-.5;float r1=h(id),r2=h(id+31.7),wanneer=r1*1.5;if(oud>8.){float cyc=tijd*.13+r2;id+=floor(cyc)*3.;r1=h(id);r2=h(id+9.1);wanneer=0.;if(r1>.72)continue;f.y+=(fract(cyc)-.5)*.25;}else if(oud<wanneer)continue;
       vec2 o=(vec2(h(id+3.3),h(id+8.1))-.5)*.45;float R=(.16+.17*r2)*min(1.,(oud-wanneer)*5.+.35);vec2 n=(f-o)/R;n.y*=.86;float d=length(n);if(d<1.){float rand=smoothstep(1.,.72,d);vec3 k=mix(vec3(.9,.95,.98),vec3(.13,.16,.17),smoothstep(-.75,.7,n.y+n.x*.15));k+=vec3(1.1)*smoothstep(.3,.05,length(n-vec2(-.25,-.5)));c=mix(c,k,rand);al=max(al,rand*(.3+.42*smoothstep(.2,1.,d)));}}
     c=mix(c,vec3(.012),blad);al=max(al,blad*.97);gl_FragColor=vec4(c,al);}`});
  function set(v){nat=v;val.visible=v;if(ruit)ruit.material=v?nr:stof;L.weer(v);world.nat(v?1:0);eerste=true}
  return{set,get nat(){return nat},quality(q){g.instanceCount=AANTAL[q]},update(dt,cam,cockpit){if(!nat)return;tt+=dt;nr.uniforms.tijd.value=tt%600;if(eerste){vorig.copy(cam.position);eerste=false}
    if(dt>0){vc.copy(cam.position).sub(vorig).divideScalar(dt);if(vc.length()>90)vc.set(0,0,0);vorig.copy(cam.position)}weg.addScaledVector(wind,dt);for(const k of['x','y','z'])weg[k]=((weg[k]%B[k])+B[k])%B[k];m.uniforms.rel.value.lerp(vc.multiplyScalar(-1).add(wind),Math.min(1,dt*10));m.uniforms.vrij.value=cockpit?2:.5}}}
