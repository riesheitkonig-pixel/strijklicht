// Lucht en nevel. De hemel (dampkring plus echte wolken met diepte) wordt bij het laden een keer uitgerekend en op een kaart gezet;
// tijdens het rijden kost hij dan niets. De nevel gebruikt dezelfde kleurfunctie als de horizon, zodat verre bomen er vanzelf in oplossen.
import * as T from 'three';
export const SUN=new T.Vector3(.88,.19,.47).normalize();
const Z=`vec3(${SUN.toArray().map(v=>v.toFixed(6)).join()})`;
// kleur van de nevel in kijkrichting v: koel van de zon af, warm en helder naar de zon toe. fogColor.r<0 = geen zon (regen of avond)
export const NEVEL=`vec3 nevelKl(vec3 v,vec3 b){if(b.r<0.)return -b;float c=dot(v,${Z}),h=.5+.5*c;vec3 k=mix(b,vec3(.95,.70,.44),h*h*h*.7);return k+vec3(1.,.66,.36)*(pow(max(c,0.),8.)*.15+pow(max(c,0.),60.)*.3);}
`;
// near = dichtheid, far = hoogte van de grond: zo passen beide in de gewone mist-uniforms van three
export class Nevel{constructor(kleur,dichtheid){this.isFog=true;this.name='';this.color=new T.Color().copy(kleur);this.density=dichtheid;this.grond=0}get near(){return this.density}get far(){return this.grond}clone(){const n=new Nevel(this.color,this.density);n.grond=this.grond;return n}}
Object.assign(T.ShaderChunk,{
  fog_pars_vertex:'#ifdef USE_FOG\n varying vec3 vNevel;\n#endif',
  fog_vertex:'#ifdef USE_FOG\n vNevel=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif',
  fog_pars_fragment:'#ifdef USE_FOG\n uniform vec3 fogColor;varying vec3 vNevel;uniform float fogNear,fogFar;\n'+NEVEL+'#endif',
  // dunne nevel overal, plus een lage laag die op het land ligt (hoogte ongeveer 2,5 m, wisselend van plek tot plek)
  fog_fragment:`#ifdef USE_FOG
 {float nd=length(vNevel);vec3 nv=vNevel/max(nd,.001);float a=clamp((cameraPosition.y-fogFar)/2.6,-1.,60.),b=clamp(vNevel.y/2.6,-3.,60.);
 float laag=exp(-a)*(abs(b)<.001?1.:(1.-exp(-b))/b);vec2 nw=cameraPosition.xz+vNevel.xz;
 laag*=.55+.3*sin(nw.x*.011+nw.y*.006)+.25*sin(nw.y*.017-nw.x*.007+2.);
 float tau=nd*fogNear*(.42+.95*laag*smoothstep(12.,120.,nd));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,nevelKl(nv,fogColor),1.-exp(-tau*(fogColor.r<0.?vec3(1.):vec3(.80,1.,1.24))));}
#endif`});

const RUIS=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p,int n){float a=0.,w=.5,t=0.;for(int i=0;i<n;i++){a+=w*n3(p);t+=w;p=p*2.03+vec3(17.1,3.7,9.2);w*=.5;}return a/t;}
`;
// kaart: u = windrichting, v = wortel van de hoogte (veel detail vlak boven de horizon)
const BAK=`precision highp float;varying vec2 u;uniform float STAP;const vec3 S=${Z};const float R0=6360.,R1=6440.;const vec3 BR=vec3(5.8,13.5,33.1)*1e-3,BO=vec3(.65,1.88,.085)*1e-3;const float BM=.0085;
${RUIS}
float uit(vec3 o,vec3 d,float R){float b=dot(o,d),c=dot(o,o)-R*R;return -b+sqrt(max(0.,b*b-c));}
vec2 diep(vec3 o,vec3 d){float L=uit(o,d,R1),s=L/8.;vec2 t=vec2(0.);for(int i=0;i<8;i++){float h=length(o+d*(float(i)+.5)*s)-R0;t+=vec2(exp(-h/8.),exp(-h/1.2))*s;}return t;}
vec3 tr(vec2 q){return exp(-(BR*q.x+BM*1.1*q.y+BO*q.x*.35));}
float hg(float c,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
vec3 damp(vec3 d,float L){vec3 o=vec3(0.,R0+.03,0.);float c=dot(d,S),s=0.,T0=min(L,uit(o,d,R1));vec2 od=vec2(0.);vec3 r=vec3(0.),m=vec3(0.),w=vec3(0.);const int N=24;
 for(int i=0;i<N;i++){float a=pow((float(i))/float(N),2.)*T0,b=pow((float(i)+1.)/float(N),2.)*T0,ds=b-a;vec3 p=o+d*(a+b)*.5;float h=length(p)-R0;vec2 q=vec2(exp(-h/8.),exp(-h/1.2))*ds;od+=q*.5;vec3 e=tr(od+diep(p,S)),v=tr(od);r+=q.x*e;m+=q.y*e;w+=(BR*q.x+BM*q.y)*v;od+=q*.5;}
 return 13.*(r*BR*.0597*(1.+c*c)+m*BM*(hg(c,.74)*.8+hg(c,.2)*.25))+w*vec3(.30,.36,.42)*1.15;}
// wolkenvelden: stapelwolken in banken op 1,5 km, schaapjes op 4 km
float dek;float wolk(vec3 p,int n){float h=(p.y-1.45)/.55;if(h<0.||h>1.)return 0.;vec3 q=p*vec3(.42,1.,.62);float bank=f3(vec3(q.xz*.23,3.).xzy+4.7,3);float v=f3(q*1.7+vec3(2.,0.,6.),n)*.62+bank*.55;float vorm=smoothstep(0.,.16,h)*smoothstep(1.,.35,h);return clamp((v-dek-(1.-vorm)*.24)*8.,0.,1.);}
void main(){float az=(u.x-.5)*6.2831853,e=u.y*u.y*1.5707963;vec3 d=vec3(cos(e)*cos(az),sin(e),cos(e)*sin(az));vec3 c=damp(d,1e5);float k=dot(d,S);c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.66)*vec3(1.03,.99,.96);
 // sluier heel hoog: gerekte vegen
 if(d.y>.02){float t=uit(vec3(0.,R0,0.),d,R0+8.5);vec3 p=d*t;vec2 q=mat2(.86,.5,-.5,.86)*p.xz;q+=f3(vec3(q*.06,1.),3)*7.;float v=f3(vec3(q.x*.035,q.y*.22,5.),6);v=smoothstep(.5,.85,v)*smoothstep(.35,.62,f3(vec3(p.xz*.025,8.),3));
  vec3 z=vec3(1.25,.98,.74)*(.34+hg(k,.55)*3.2);c=mix(c,z+c*.4,v*.42*smoothstep(.02,.14,d.y));}
 // schaapjes
 if(d.y>.02){float t=uit(vec3(0.,R0,0.),d,R0+4.2);vec3 p=d*t;vec2 q=mat2(.6,.8,-.8,.6)*p.xz;float veld=smoothstep(.53,.70,f3(vec3(p.xz*.045+3.1,2.),3));
  if(veld>.001){vec2 w=q+vec2(f3(vec3(q*.5,1.),3),f3(vec3(q*.5,7.),3))*1.3;float a=f3(vec3(w.x*.95,w.y*1.55,3.),5),b=f3(vec3((w+(mat2(.6,.8,-.8,.6)*S.xz)*.38)*vec2(.95,1.55),3.).xyz,5);float v=smoothstep(.44,.74,a)*veld,licht=clamp(.55+(a-b)*3.2,0.,1.3);
   vec3 z=mix(vec3(.40,.45,.54),vec3(1.34,1.0,.70),licht)*(.72+hg(k,.6)*1.7);c=mix(c,mix(c,z,exp(-t*.012)),v*.8*smoothstep(.02,.11,d.y));}}
 // stapelwolken met diepte
 if(d.y>.012){float t0=uit(vec3(0.,R0,0.),d,R0+1.45),t1=uit(vec3(0.,R0,0.),d,R0+2.);dek=.665+.13*smoothstep(.80,.97,k);int N=int(STAP);float ds=(t1-t0)/STAP,T1=1.,ja=h3(vec3(gl_FragCoord.xy,1.));vec3 a=vec3(0.);float ph=mix(hg(k,.72),hg(k,-.1),.45)*4.6+.16;
  for(int i=0;i<64;i++){if(i>=N||T1<.02)break;float t=t0+(float(i)+ja)*ds;vec3 p=d*t;p.y=1.45+(p.y+dot(p.xz,p.xz)/(2.*R0)-1.45);float v=wolk(p,7);if(v<=.001)continue;float l=0.;for(int j=1;j<6;j++){float g=float(j)*.11;l+=wolk(p+S*g*float(j)*.62,3)*g;}
   float bs=exp(-l*7.)+.32*exp(-l*1.5),h=(p.y-1.45)/.55;vec3 zon=vec3(1.95,1.30,.78)*bs*ph*1.35,om=mix(vec3(.31,.325,.36),vec3(.45,.52,.62),h)*.86;float ex=v*18.*ds,w=1.-exp(-ex);vec3 kl=mix(zon+om,c,1.-exp(-t*.021));a+=T1*w*kl;T1*=1.-w;}
  float zicht=smoothstep(.012,.05,d.y);c=mix(c,a+c*T1,zicht);}
 gl_FragColor=vec4(max(c,0.),1.);}`;

export function maakLucht({renderer,scene,avond=false,klein=false}){
  const W=klein?1024:4096,H=klein?256:1024,kaart=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  {const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{STAP:{value:klein?16:56}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:BAK}),q=new T.Mesh(new T.PlaneGeometry(2,2),m),s=new T.Scene;q.frustumCulled=false;s.add(q);const oud=renderer.getRenderTarget(),ac=renderer.autoClear;renderer.autoClear=false;kaart.scissorTest=true;
   if(!avond)for(let i=0;i<8;i++){kaart.scissor.set(0,i*H/8,W,H/8);renderer.setRenderTarget(kaart);renderer.render(s,cam)}renderer.setRenderTarget(oud);renderer.autoClear=ac;m.dispose();q.geometry.dispose()}
  const U={kaart:{value:kaart.texture},nat:{value:0},avond:{value:avond?1:0},tijd:{value:0},env:{value:0},nevel:{value:new T.Vector3(.5,.55,.6)}};
  const sky=new T.Mesh(new T.SphereGeometry(50,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww;}',
   fragmentShader:`varying vec3 d;uniform sampler2D kaart;uniform vec3 nevel;uniform float nat,tijd,avond,env;const vec3 s=${Z};${NEVEL}
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<6;i++){a+=w*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return a;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.),k=max(dot(v,s),0.);vec3 c;
    if(nat>.5){vec2 u=v.xz/(y+.18);float w=fb(u*.8+vec2(tijd*.013,tijd*.005)),z=fb(u*2.1-vec2(tijd*.02,0.)),w2=fb(u*.8+vec2(tijd*.013+.09,tijd*.005+.05));c=mix(-nevel,mix(vec3(.66,.67,.665),vec3(.34,.35,.355),smoothstep(.3,.72,w*.75+z*.25))+(w-w2)*vec3(.5,.51,.52),smoothstep(0.,.3,y));}
    else if(avond>.5){vec2 u=v.xz/(y+.18);float az=.5+.5*dot(normalize(v.xz+1e-4),normalize(s.xz));c=mix(vec3(.34,.22,.2),vec3(1.15,.46,.15),pow(az,3.));c=mix(c,mix(vec3(.12,.13,.22),vec3(.42,.2,.22),az*az),smoothstep(.02,.24,y));c=mix(c,vec3(.018,.034,.085),smoothstep(.12,.72,y));
     float w1=smoothstep(.44,.78,fb(u*vec2(.9,1.5)+7.))*smoothstep(.02,.16,y);c=mix(c,mix(vec3(.05,.05,.085),vec3(1.5,.5,.2),pow(az,4.)*(1.-smoothstep(.1,.6,y))),w1*.75);c+=vec3(1.,.5,.2)*(pow(k,10.)*.5+pow(k,90.)*1.3);c+=vec3(26.,14.,6.)*smoothstep(.99985,.99992,k);
     vec2 g=v.xz/(1.+v.y)*170.,gi=floor(g);float st=h(gi);c+=vec3(.8,.85,1.)*step(.985,st)*smoothstep(.35,.05,length(fract(g)-.5))*smoothstep(.3,.7,y)*(1.-w1)*fract(st*71.);}
    else{c=texture2D(kaart,vec2(atan(v.z,v.x)/6.2831853+.5,sqrt(asin(min(y,1.))/1.5707963))).rgb;c=mix(c,nevelKl(normalize(vec3(v.x,y,v.z)),nevel),exp(-y*15.)*.92);
     if(env<.5)c+=vec3(1.,.72,.42)*(pow(k,300.)*.7+pow(k,2500.)*5.)+vec3(95.,70.,44.)*smoothstep(.99990,.99996,k);else c=min(c,vec3(2.2));}
    if(env<.5&&avond<.5&&nat<.5){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(vec3(l),c,.86)*.86,smoothstep(.0,.22,y));}// rustiger lucht, de horizon blijft gelijk aan de nevel
    // omgevingslicht: onder de horizon ligt gras
    if(env>.5&&v.y<0.)c=mix(c,nat>.5?vec3(.075,.085,.06):vec3(.105,.115,.055),smoothstep(0.,-.06,v.y));
    gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=900;scene.add(sky);
  return{sky,U}}
