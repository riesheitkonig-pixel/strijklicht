// Nabewerking: omgevingsschaduw, gloed, zonnestralen, oogaanpassing, kleurcurve en kantvloeiing. Alles in eigen, kleine stappen
// zodat elke beeldstand alleen betaalt voor wat hij laat zien: 2 = alles, 1 = zonder omgevingsschaduw, 0 = alleen de kleurcurve.
import * as T from 'three';import{NEVEL,SUN}from'./lucht.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
// gedeeld met de weg: het vorige beeld (kleur + afstand in alpha), voor spiegeling in plassen
export const SPIEGEL={uKopB:{value:1},tVorig:{value:null},uVorigVP:{value:new T.Matrix4},uVorigP:{value:new T.Vector3},uSpiegel:{value:0},uKop:{value:new T.Vector3},uKopR:{value:new T.Vector3(1,0,0)},uKopF:{value:new T.Vector3(0,0,1)},uKopK:{value:0}};
// regen: het licht van de eigen koplampen en achterlichten op het natte wegdek. Kop = warme plek voor de auto, streep = lange verticale spiegeling
// in de richting van de kijker (ruw water strekt een lamp uit in de hoogte, nauwelijks opzij).
export const KOPLAMP=`uniform vec3 uKop,uKopR,uKopF;uniform float uKopK,uKopB;
vec3 kopWarm(vec3 P){vec3 d=P-uKop;float z=dot(d,uKopF)-1.85,x=dot(d,uKopR);if(z<.2||z>45.)return vec3(0.);float a=x/z,b=exp(-a*a*5.)+.5*exp(-a*a*40.);return vec3(1.,.80,.52)*b*smoothstep(.2,2.5,z)*62.*uKopK/((z*z+9.)*sqrt(z*z+.4));}
vec3 kopStreep(vec3 P,vec3 kv,vec3 n,float plas){vec3 s=vec3(0.),t1=normalize(vec3(kv.x,0.,kv.z)),t2=vec3(-t1.z,0.,t1.x);float F=.03+.97*pow(1.-clamp(-kv.y,0.,1.),5.);
 for(int i=0;i<4;i++){float kant=(i&1)==0?1.:-1.,ach=i<2?0.:1.;vec3 L=uKop+uKopR*kant*uKopB*mix(.585,.62,ach)+uKopF*mix(1.9,-1.95,ach)+vec3(0.,mix(.63,.72,ach),0.)-P;float ld=length(L);L/=ld;float zicht=smoothstep(.05,.75,dot(-L,uKopF)*(1.-2.*ach));if(zicht<=0.)continue;
  vec3 h=normalize(L-kv);h/=max(h.y,.05);float x=dot(h,t2)-dot(n,t2)*.35,y=dot(h,t1)-dot(n,t1)*.5,sx=mix(.05,.022,plas),sy=mix(.42,.20,plas);
  s+=mix(vec3(1.,.83,.55)*30.,vec3(1.,.07,.035)*9.,ach)*zicht*exp(-x*x/(sx*sx)-abs(y)/sy)/(1.+ld*.12);}return s*F*uKopK*mix(.35,1.,plas);}
`;
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const RT=(f=T.HalfFloatType,o={})=>new T.WebGLRenderTarget(4,4,{type:f,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const pas=(uniforms,fragmentShader,defines={})=>new FullScreenQuad(new T.ShaderMaterial({uniforms,vertexShader:VS,fragmentShader:'precision highp float;varying vec2 u;'+fragmentShader,defines,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending}));
const u=v=>({value:v});
export function maakNabewerking({renderer,scene,camera}){
  const beeld=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});beeld.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
  const NIV=6,neer=Array.from({length:NIV},()=>RT()),op=Array.from({length:NIV-1},()=>RT()),stral=RT(),bun=[RT(),RT()],ao=[RT(T.HalfFloatType,{format:T.RGFormat}),RT(T.HalfFloatType,{format:T.RGFormat})],oog=[RT(),RT()].map(r=>(r.setSize(1,1),r)),ldr=RT(T.UnsignedByteType),oud=[RT(),RT()];
  const vlak=u(new T.Vector2),LZ='uniform vec2 vlak;float lz(float d){return vlak.x*vlak.y/(vlak.y-d*(vlak.y-vlak.x));}';
  // halve maat: kleur gemiddeld, dichtstbijzijnde afstand in alpha
  const p0=pas({t:u(null),z:u(null),px:u(new T.Vector2),vlak},LZ+`uniform sampler2D t,z;uniform vec2 px;void main(){vec3 c=vec3(0.);float d=1.;for(int i=0;i<4;i++){vec2 o=u+px*(vec2(i&1,i>>1)-.5);c+=min(texture2D(t,o).rgb,vec3(60.));d=min(d,texture2D(z,o).x);}gl_FragColor=vec4(c*.25,min(lz(d),6e4));}`);
  const pN=pas({t:u(null),px:u(new T.Vector2)},`uniform sampler2D t;uniform vec2 px;vec3 s(float x,float y){return texture2D(t,u+px*vec2(x,y)).rgb;}void main(){vec3 c=s(0.,0.)*.125+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125+(s(0.,-2.)+s(0.,2.)+s(-2.,0.)+s(2.,0.))*.0625+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125;gl_FragColor=vec4(max(c,0.),1.);}`);
  const pO=pas({t:u(null),b:u(null),px:u(new T.Vector2),k:u(.7)},`uniform sampler2D t,b;uniform vec2 px;uniform float k;vec3 s(float x,float y){return texture2D(t,u+px*vec2(x,y)).rgb;}void main(){vec3 c=s(0.,0.)*.25+(s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))*.125+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.0625;gl_FragColor=vec4(mix(texture2D(b,u).rgb,c,k),1.);}`);
  // oogaanpassing: lichtmeting met de nadruk op waar je naar kijkt (de weg en de horizon, niet het dashboard)
  const pE=pas({t:u(null),ver:u(null),oud:u(null),dt:u(1),laag:u(.5),hoog:u(1.7),doel:u(.2)},`uniform sampler2D t,oud,ver;uniform float dt,laag,hoog,doel;void main(){float s=0.,w=0.;for(int y=0;y<8;y++)for(int x=0;x<12;x++){vec2 p=(vec2(x,y)+.5)/vec2(12.,8.),q=(p-vec2(.5,.54))*vec2(1.5,2.1);float g=exp(-dot(q,q)*2.2)*(texture2D(ver,p).a<2.2?.12:1.);/* het donkere dashboard telt nauwelijks mee, anders brandt buiten uit */s+=g*log2(clamp(dot(texture2D(t,p).rgb,vec3(.2126,.7152,.0722)),.012,9.));w+=g;}
   float l=exp2(s/w),e=clamp(pow(doel/l,.62),laag,hoog),o=texture2D(oud,vec2(.5)).r;gl_FragColor=vec4(dt>.5||o<=0.?e:mix(o,e,dt*(e<o?1.6:1.)),0.,0.,1.);}`);
  // omgevingsschaduw (GTAO) op halve maat, uit de diepte
  const pA=pas({z:u(null),px:u(new T.Vector2),pr:u(new T.Vector2),vlak,rad:u(.9),fase:u(0),zv:u(new T.Vector3),kz:u(0)},LZ+`uniform sampler2D z;uniform vec2 px,pr;uniform float rad,fase,kz;uniform vec3 zv;
   vec3 P(vec2 q){float d=lz(texture2D(z,q).x);return vec3((q*2.-1.)*pr*d,-d);}
   void main(){vec3 p=P(u);float d=-p.z;if(d>150.){gl_FragColor=vec4(1.,d,0.,1.);return;}
    vec3 l=P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.)),b=P(u-vec2(0.,px.y)),t=P(u+vec2(0.,px.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;vec3 N=normalize(cross(dx,dy)),V=normalize(-p);
    float R=rad*mix(1.,2.2,smoothstep(8.,60.,d)),rp=clamp(R/(d*pr.y*2.)/px.y,3.,72.);// straal in halve pixels
    float ru=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+fase),rv=fract(ru*7.13+dot(floor(mod(gl_FragCoord.xy,4.)),vec2(.25,.0625)));float som=0.;
    for(int s=0;s<SNEDE;s++){float f=(float(s)+ru)*3.14159265/float(SNEDE);vec2 o=vec2(cos(f),sin(f));vec3 D=vec3(o,0.),ort=D-V*dot(D,V),as=normalize(cross(ort,V)),pn=N-as*dot(N,as);float ln=length(pn),cn=clamp(dot(pn,V)/max(ln,1e-4),-1.,1.),n=sign(dot(ort,pn))*acos(cn);
     vec2 h=vec2(-1.);for(int k=0;k<STAP;k++){float q=(float(k)+rv)/float(STAP);vec2 m=o*(1.+q*q*rp)*px;for(int e=0;e<2;e++){vec3 g=P(u+(e==0?m:-m))-p;float L=length(g),c=dot(g,V)/max(L,1e-4),w=clamp(1.6-1.6*L/R,0.,1.);c=mix(-1.,c,w);h[e]=max(h[e],c);}}
     float h0=-acos(h.y),h1=acos(h.x);h0=n+max(h0-n,-1.5708);h1=n+min(h1-n,1.5708);som+=ln*.25*((-cos(2.*h0-n)+cos(n)+2.*h0*sin(n))+(-cos(2.*h1-n)+cos(n)+2.*h1*sin(n)));}
    som=clamp(som/float(SNEDE),0.,1.);
    // contactschaduw: een kort stukje richting de zon, voor sprieten, stenen en randen die te klein zijn voor de schaduwkaart
    if(kz>0.&&d<45.){float ct=0.,B=min(.12+d*.035,.9);for(int i=0;i<6;i++){float a=(float(i)+rv)/6.;vec3 s=p+N*.004*d+zv*B*a*a;vec2 q=s.xy/(-s.z*pr)*.5+.5;float g=-s.z-lz(texture2D(z,q).x);if(g>.003*d+.004&&g<.1+.03*d)ct=max(ct,1.-a*.6);}som*=1.-kz*ct*(1.-smoothstep(25.,45.,d));}
    gl_FragColor=vec4(mix(som,1.,smoothstep(70.,150.,d)),d,0.,1.);}`,{SNEDE:2,STAP:5});
  const pB=pas({t:u(null),px:u(new T.Vector2)},`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,u).rg;float s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 q=texture2D(t,u+px*float(i)).rg;float g=exp(-float(i*i)*.12)*max(0.,1.-abs(q.g-c.g)/(.02*c.g+.04));s+=q.r*g;w+=g;}gl_FragColor=vec4(w>0.?s/w:c.r,c.g,0.,1.);}`);
  // zonnestralen: lucht die nog zichtbaar is, uitgesmeerd vanaf de zon
  const pS=pas({t:u(null),sp:u(new T.Vector2),asp:u(1),ver:u(900)},`uniform sampler2D t;uniform vec2 sp;uniform float asp,ver;float l(vec2 p){if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 0.;vec2 q=(p-sp)*vec2(asp,1.);return step(ver,texture2D(t,p).a)*(exp(-dot(q,q)*11.)+.05);}
   void main(){vec2 d=(sp-u)*.94/float(STAP),p=u+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float s=0.,w=1.;for(int i=0;i<STAP;i++){s+=l(p)*w;w*=1.-1.6/float(STAP);p+=d;}float v=0.;for(int i=0;i<12;i++){float a=float(i)*2.39996,r=.004+.0026*float(i)*.6;v+=l(clamp(sp+vec2(cos(a)/asp,sin(a))*r,.001,.999));}gl_FragColor=vec4(s/(float(STAP)*.55),min(1.,v/10.),0.,1.);}`,{STAP:28});
  // lichtbundels: loop langs de kijkstraal door de nevel en kijk in de schaduwkaarten waar de zon erbij kan
  const pV=pas({t:u(null),pr:u(new T.Vector2),wm:u(new T.Matrix3),oog:u(new T.Vector3),kl:u(new T.Color),dg:u(new T.Vector2),s0:u(null),s1:u(null),s2:u(null),m0:u(new T.Matrix4),m1:u(new T.Matrix4),m2:u(new T.Matrix4),gr:u(new T.Vector3(5.5,42,190))},`uniform sampler2D t,s0,s1,s2;uniform vec2 pr,dg;uniform mat3 wm;uniform vec3 oog,kl,gr;uniform mat4 m0,m1,m2;${NEVEL}
   float un(vec4 v){return dot(v,vec4(255./256.,255./65536.,255./16777216.,1./16777216.));}
   float vrij(sampler2D s,mat4 m,vec3 p){vec3 q=(m*vec4(p,1.)).xyz;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;return step(q.z-.0006,un(textureLod(s,q.xy,0.)));}
   void main(){float d=texture2D(t,u).a;vec3 r=vec3((u*2.-1.)*pr,-1.);float ln=length(r);vec3 v=wm*r;float L=min(d,150.),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float li=0.,do_=0.;
    for(int i=0;i<STAP;i++){float a=(float(i)+j)/float(STAP),z=L*a*a,dz=2.*L*a/float(STAP)*ln;vec3 p=oog+v*z;float h=clamp((p.y-dg.y)/2.6,-1.,60.),sg=dg.x*(.42+1.6*exp(-h));float w=z<gr.x?vrij(s0,m0,p):z<gr.y?vrij(s1,m1,p):vrij(s2,m2,p);w=mix(w,1.,smoothstep(130.,150.,z));li+=sg*dz*w;do_+=sg*dz*(1.-w);}
    vec3 n=v/ln,zon=max(nevelKl(n,kl)-kl,0.);gl_FragColor=vec4(zon*(li*.55-do_*.9),1.);}`,{STAP:16});
  const pW=pas({t:u(null),px:u(new T.Vector2)},`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,u+vec2(x,y)*px*1.34).rgb;gl_FragColor=vec4(c/9.,1.);}`);
  const pC=pas({t:u(null),b:u(null),g:u(null),e:u(null),s:u(null),v:u(null),a:u(null),z:u(null),px:u(new T.Vector2),vlak,on:u(0),sp:u(new T.Vector2),asp:u(1),ex:u(1),bk:u(.06),tijd:u(0),nat:u(0),vig:u(.40),lok:u(.24),groen:u(.34)},LZ+`uniform sampler2D t,b,g,e,s,v,a,z;uniform vec2 px,sp;uniform float on,asp,ex,bk,tijd,nat,vig,lok,groen;
   // kleurcurve: rechte middentonen, zachte voet en schouder (Uchimura)
   vec3 kurve(vec3 x){const float P=1.,A=1.04,m=.24,l=.42,c=1.22;const float l0=((P-m)*l)/A,S0=m+l0,S1=m+A*l0,C2=(A*P)/(P-S1);vec3 w0=1.-smoothstep(vec3(0.),vec3(m),x),w2=step(vec3(m+l0),x),w1=1.-w0-w2;return m*pow(x/m,vec3(c))*w0+(m+A*(x-m))*w1+(P-(P-S1)*exp(-C2*(x-S0)/P))*w2;}
   float ruis(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   void main(){vec3 c=texture2D(t,u).rgb;float E=ex;
#ifdef AO
    {float d=lz(texture2D(z,u).x),so=0.,w=0.;vec2 f=u/px-.5,i=floor(f);for(int k=0;k<4;k++){vec2 o=vec2(k&1,k>>1),r=f-i;vec2 q=texture2D(a,(i+o+.5)*px).rg;float h=mix(1.-r.x,r.x,o.x)*mix(1.-r.y,r.y,o.y)*exp(-abs(q.g-d)/(.02*d+.02))+1e-4;so+=q.r*h;w+=h;}
     float vv=so/w,L=dot(c,vec3(.3,.59,.11));vec3 al=clamp(c*1.4,0.,.6),m=max(vec3(vv),((vv*(2.0404*al-.3324)+(-4.7951*al+.6417))*vv+(2.7552*al+.6903))*vv);c*=mix(m,vec3(1.),smoothstep(.35,2.2,L)*.75);}
#endif
#ifdef BUNDEL
    c=max(c*.35,c+texture2D(v,u).rgb);
#endif
#ifdef GLOED
    E*=texture2D(e,vec2(.5)).r;vec3 wb=texture2D(b,u).rgb;
    // plaatselijke belichting, zoals een oog of fototoestel: donkere partijen op, felle een tikje terug, op grond van de omgeving van het beeldpunt
    float om=dot(wb,vec3(.2126,.7152,.0722))*E,ik=dot(c,vec3(.2126,.7152,.0722))*E;E*=clamp(pow(max(mix(om,ik,.35),.01)/.2,om>.2?-lok*.1:-lok),.8,1.6);c=mix(c,wb,bk);
    if(on>.001){vec2 q=(u-sp)*vec2(asp,1.);float l=length(q),an=atan(q.y,q.x);vec2 r=texture2D(s,u).rg;float vz=texture2D(s,clamp(sp,vec2(.01),vec2(.99))).g*on;
     c+=vec3(1.,.70,.40)*r.r*on*.24;vec3 gl=vec3(1.,.72,.44)*vz*(.05/(l*l*14.+.05)*.3+pow(max(0.,sin(an*7.+.6)),30.)*.035/(l*5.+.2)+pow(max(0.,sin(an*3.+2.)),60.)*.05/(l*4.+.2));
     vec2 m=1.-sp;for(int i=0;i<3;i++){float f=float(i),R=.03+.02*f;vec2 o=mix(sp,m,.55+f*.33);float h=length((u-o)*vec2(asp,1.));gl+=mix(vec3(.2,.5,.35),vec3(.8,.35,.2),f*.5)*smoothstep(R,R*.75,h)*.02*vz;}c+=gl*.9;}
#endif
    c*=E;vec2 q=u-.5;c*=1.-dot(q,q)*vig;
    c=kurve(max(c,0.));float L=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(L),c,mix(1.09,1.2,nat)*mix(1.,.86,smoothstep(.55,1.,L)));c*=mix(mix(vec3(.975,1.,1.05),vec3(1.),nat),mix(vec3(1.025,1.,.97),vec3(1.01,1.,.985),nat),smoothstep(.03,.5,L));// herfstfoto: groen en blauw gedempt, oker en roest houden hun kleur
    float gx=max(0.,c.g-max(c.r,c.b))/max(c.g,.001),bx=max(0.,c.b-max(c.r,c.g))/max(c.b,.001);c=mix(c,L*mix(vec3(1.16,1.04,.66),vec3(1.05,1.02,.86),nat),min(1.,gx*2.2)*groen*(1.+.15*nat));c=mix(c,L*vec3(.96,1.,1.05),min(1.,bx*1.6)*mix(.3,.75,nat));c+=mix(vec3(.004,.007,.012),vec3(0.),smoothstep(0.,.25,L));
    c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41666))-.055,step(.0031308,c));float n=ruis(gl_FragCoord.xy+fract(tijd)*61.)+ruis(gl_FragCoord.yx*1.3+17.)-1.;
    
    #ifdef GLOED
    gl_FragColor=vec4(c+n/255.,dot(c,vec3(.299,.587,.114)));
    #else
    gl_FragColor=vec4(c+n/255.,1.); // laagste stand gaat rechtstreeks naar het scherm
    #endif
    }`,{});
  // kantvloeiing op het eindbeeld (FXAA): vangt wat MSAA mist, zoals donkere takken tegen een felle lucht
  const pF=pas({t:u(null),px:u(new T.Vector2)},`uniform sampler2D t;uniform vec2 px;float L(vec2 o){return texture2D(t,u+o*px).a;}
   void main(){vec4 c=texture2D(t,u);float m=c.a,n=L(vec2(0.,1.)),s=L(vec2(0.,-1.)),e=L(vec2(1.,0.)),w=L(vec2(-1.,0.)),hi=max(m,max(max(n,s),max(e,w))),lo=min(m,min(min(n,s),min(e,w))),r=hi-lo;gl_FragColor=vec4(c.rgb,1.);if(r<max(.045,hi*.11))return;
    float ne=L(vec2(1.,1.)),nw=L(vec2(-1.,1.)),se=L(vec2(1.,-1.)),sw=L(vec2(-1.,-1.));float sub=clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-m)/r,0.,1.);sub=smoothstep(0.,1.,sub);sub=sub*sub*.7;
    bool H=abs(n+s-2.*m)*2.+abs(ne+se-2.*e)+abs(nw+sw-2.*w)>=abs(e+w-2.*m)*2.+abs(ne+nw-2.*n)+abs(se+sw-2.*s);float a=H?n:e,b=H?s:w,ga=abs(a-m),gb=abs(b-m),st=H?px.y:px.x,ln,gr;if(gb>ga){st=-st;ln=.5*(b+m);gr=gb;}else{ln=.5*(a+m);gr=ga;}
    vec2 q=u,o=H?vec2(px.x,0.):vec2(0.,px.y);if(H)q.y+=st*.5;else q.x+=st*.5;vec2 A=q-o,B=q+o;float da=0.,db=0.;bool fa=false,fb=false;float k=1.;
    for(int i=0;i<9;i++){if(!fa){da=texture2D(t,A).a-ln;fa=abs(da)>=gr*.25;}if(!fb){db=texture2D(t,B).a-ln;fb=abs(db)>=gr*.25;}if(fa&&fb)break;k=i<4?1.:i<6?2.:4.;if(!fa)A-=o*k;if(!fb)B+=o*k;}
    float ea=H?u.x-A.x:u.y-A.y,eb=H?B.x-u.x:B.y-u.y,ed=min(ea,eb),len=ea+eb;bool goed=((ea<eb?da:db)<0.)!=(m-ln<0.);float of=max(goed?.5-ed/len:0.,sub);q=u;if(H)q.y+=of*st;else q.x+=of*st;gl_FragColor=vec4(texture2D(t,q).rgb,1.);}`);
  // tijdelijke kantvloeiing: elk beeld een fractie van een punt verschoven en opgeteld bij het vorige. Elk punt wordt teruggezocht waar het
  // vorig beeld stond: de wereld via de camera, de eigen auto (en dus het hele interieur) via zijn eigen stand. Klopt het oude punt niet met de buren, dan wordt het bijgeknipt.
  const pT=pas({t:u(null),oud:u(null),z:u(null),px:u(new T.Vector2),pr:u(new T.Vector2),vlak,mW:u(new T.Matrix4),mA:u(new T.Matrix4),inA:u(new T.Matrix4),auto:u(0),nieuw:u(1),nat:u(0)},LZ+`uniform sampler2D t,oud,z;uniform vec2 px,pr;uniform mat4 mW,mA,inA;uniform float auto,nieuw,nat;
   vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),c.r*.5-c.b*.5,dot(c,vec3(-.25,.5,-.25)));}vec3 Z(vec3 y){float a=y.x-y.z;return vec3(a+y.y,y.x+y.z,a-y.y);}
   vec3 K(vec2 p){vec2 q=p/px-.5,i=floor(q)+.5,f=q-floor(q);i=floor(q)+.5;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(i-1.)*px,b=(i+w2/w)*px,c=(i+2.)*px;
    vec4 s=vec4(texture2D(oud,vec2(b.x,a.y)).rgb,1.)*(w.x*w0.y)+vec4(texture2D(oud,vec2(a.x,b.y)).rgb,1.)*(w0.x*w.y)+vec4(texture2D(oud,b).rgb,1.)*(w.x*w.y)+vec4(texture2D(oud,vec2(c.x,b.y)).rgb,1.)*(w3.x*w.y)+vec4(texture2D(oud,vec2(b.x,c.y)).rgb,1.)*(w.x*w3.y);return max(s.rgb/s.a,0.);}
   void main(){vec3 c=texture2D(t,u).rgb;gl_FragColor=vec4(c,1.);if(nieuw>.5)return;
    vec2 q=u;float d=texture2D(z,u).x;for(int i=0;i<4;i++){vec2 o=u+px*(vec2(i&1,i>>1)*2.-1.);float e=texture2D(z,o).x;if(e<d){d=e;q=o;}}
    d=lz(d);vec4 P=vec4((q*2.-1.)*pr*d,-d,1.);vec3 l=(inA*P).xyz;bool A=auto>.5&&abs(l.x)<1.15&&abs(l.z)<2.4&&l.y>.1&&l.y<1.75;gl_FragColor.a=A?0.:1.;
    vec4 k=(A?mA:mW)*P;vec2 h=u+k.xy/k.w*.5+.5-q;if(k.w<=0.||h.x<0.||h.y<0.||h.x>1.||h.y>1.)return;
    vec3 g=vec3(0.),g2=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 n=Y(texture2D(t,u+px*vec2(x,y)).rgb);g+=n;g2+=n*n;}g/=9.;vec3 sg=sqrt(max(g2/9.-g*g,0.))*mix(1.25,.9,nat)+.002;
    vec3 o=Y(K(h))-g,r=abs(o)/sg;float m=max(r.x,max(r.y,r.z));o=g+(m>1.?o/m:o);float s=length((h-u)/px);
    gl_FragColor=vec4(Z(mix(o,Y(c),mix(mix(.09,.17,smoothstep(1.,30.,s)),.3,nat*.7))),A?0.:1.);}`);
  // naar het scherm, licht aangescherpt zonder randen te laten overschieten
  const pX=pas({t:u(null),px:u(new T.Vector2),kr:u(.85),tijd:u(0),z:u(null),pr:u(new T.Vector2),vlak,mW:u(new T.Matrix4),veeg:u(0)},LZ+`uniform sampler2D t,z;uniform vec2 px,pr;uniform mat4 mW;uniform float kr,tijd,veeg;float r(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   void main(){vec4 c4=texture2D(t,u);vec3 c=c4.rgb,a=texture2D(t,u+vec2(px.x,0.)).rgb,b=texture2D(t,u-vec2(px.x,0.)).rgb,e=texture2D(t,u+vec2(0.,px.y)).rgb,f=texture2D(t,u-vec2(0.,px.y)).rgb;vec3 lo=min(c,min(min(a,b),min(e,f))),hi=max(c,max(max(a,b),max(e,f)));
    vec3 w=sqrt(clamp(min(lo,1.-hi)/max(hi,.001),0.,1.))*-.2*kr;c=clamp(((a+b+e+f)*w+c)/(1.+4.*w),0.,1.);
    // bewegingsonscherpte: de wereld veegt langs haar eigen weg door het beeld, het midden en de eigen auto blijven scherp
    if(veeg>0.&&c4.a>.5){float d=lz(texture2D(z,u).x);vec4 k=mW*vec4((u*2.-1.)*pr*d,-d,1.);vec2 v=(u-k.xy/max(k.w,.01)*.5-.5)*veeg*smoothstep(.07,.40,abs(u.x-.5));float l=length(v/px);if(l>1.5&&k.w>0.){v*=min(1.,64./l);vec3 s=c;float g=1.,j=r(gl_FragCoord.xy+fract(tijd)*17.)-.5;for(int i=0;i<9;i++){vec4 q=texture2D(t,u+v*((float(i)+.5+j)/9.-.5));s+=q.rgb*q.a;g+=q.a;}c=mix(c,s/g,min(1.,(l-1.5)*.4));}}
    gl_FragColor=vec4(c+(r(gl_FragCoord.xy+fract(tijd)*61.)-.5)/255.,1.);}`);
  // shaders van de nabewerking alvast laten maken voor een stand, zonder te wachten
  function warm(q,bu=true){const L=[],m=(p,d,naar=beeld)=>L.push([p,d,naar]);if(q){for(const p of[p0,pN,pO,pE])m(p);m(pS,{STAP:q>1?28:18});if(q<2)m(pF,null,null);if(q>1){m(pT);m(pX,null,null);m(pA);m(pB);if(bu){m(pV);m(pW)}}m(pC,{...(q>1&&{AO:1}),...(q>1&&bu&&{BUNDEL:1}),GLOED:1})}else m(pC,{},null);
    const d=renderer.getRenderTarget(),c=new T.Camera,g=new T.PlaneGeometry(2,2);for(const[p,def,naar]of L){const k=p.material,o=k.defines;if(def){k.defines=def;k.needsUpdate=true}renderer.setRenderTarget(naar);renderer.compile(new T.Mesh(g,k),c);if(def){k.defines=o;k.needsUpdate=true}}renderer.setRenderTarget(d)}
  let bundels=false,stand=2,W=4,Hh=4,k=0,vers=true,naarScherm=null;const teken=(q,rt)=>{renderer.setRenderTarget(rt);q.render(renderer)},M=q=>q.material.uniforms,v=new T.Vector2,VP=new T.Matrix4,VPo=new T.Matrix4,Ao=new T.Matrix4,Ai=new T.Matrix4,pos=new T.Vector3;const pos0=new T.Vector3;let nr=0,kt=0,lampN=null,lampA=null,gloei=null;const vlakH=u(900);
  const halton=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=i/b|0}return r},J=Array.from({length:8},(_,i)=>[halton(i+1,2)-.5,halton(i+1,3)-.5]);
  function maten(){const h=(a,n)=>Math.max(1,Math.ceil(a/2**n));vlakH.value=Hh;neer.forEach((r,i)=>r.setSize(h(W,i+1),h(Hh,i+1)));op.forEach((r,i)=>r.setSize(h(W,i+2),h(Hh,i+2)));stral.setSize(h(W,1),h(Hh,1));for(const r of[...ao,...bun])r.setSize(h(W,1),h(Hh,1));if(stand>0)ldr.setSize(W,Hh);for(const r of oud)stand>1?r.setSize(W,Hh):r.dispose();vers=true}
  function defs(){const d=pC.material.defines,A=stand>1,G=stand>0,B=A&&bundels;if(!!d.AO!==A||!!d.GLOED!==G||!!d.BUNDEL!==B){pC.material.defines={...(A&&{AO:1}),...(B&&{BUNDEL:1}),...(G&&{GLOED:1})};pC.material.needsUpdate=true}pS.material.defines.STAP=stand>1?28:18;pS.material.needsUpdate=true}defs();
  const ik={beeld,warm,auto:null,trillen:true,veeg:false,
    // instellingen: laag/hoog = grenzen van de oogaanpassing, doel = gewenste helderheid
    set(o){for(const n in o)(n in M(pE)?M(pE):M(pC))[n].value=o[n]},
    stand(q){stand=q;const m=[2,2,4][q];if(beeld.samples!==m){beeld.samples=m;beeld.dispose()}defs();if(!q){for(const r of[...neer,...op,...ao,...bun,stral,ldr])r.dispose()}maten()},
    size(w,h,pr){W=Math.floor(w*pr);Hh=Math.floor(h*pr);beeld.setSize(W,Hh);maten()},reset(){vers=true},
    render(dt,{on,sp,belichting,nat,lampen}){const ac=renderer.autoClear;renderer.autoClear=true;SPIEGEL.uSpiegel.value=stand>1&&!vers?1:0;
      const kr=nat&&stand>1&&ik.auto;SPIEGEL.uKopK.value=kr?1:0;if(kr){ik.auto.matrixWorld.extractBasis(SPIEGEL.uKopR.value,pos0,SPIEGEL.uKopF.value);SPIEGEL.uKop.value.setFromMatrixPosition(ik.auto.matrixWorld)}
      if(ik.auto&&(lampN!==!!nat||lampA!==ik.auto)){lampN=!!nat;lampA=ik.auto;const lp=lampA.userData.lampen;gloei=lampA.userData.gloei;SPIEGEL.uKopB.value=lp?0:1;if(nat&&!gloei&&stand>1){// gloed van de twee koplampen, alleen te zien als ze naar de camera wijzen
        const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(lp||[.585,.63,1.9,-.585,.63,1.9],3));gloei=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{H:vlakH},vertexShader:'uniform float H;varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=smoothstep(.1,.9,dot(normalize(-p.xyz),normalize(mat3(modelViewMatrix)*vec3(0.,0.,1.))));p.xyz*=1.-.12/max(length(p.xyz),.5);gl_Position=f<=0.?vec4(2.,2.,2.,1.):projectionMatrix*p;gl_PointSize=min(400.,H*projectionMatrix[1][1]*.5*.62/-p.z);}',fragmentShader:'varying float f;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.86,.62)*f*(14.*smoothstep(.17,.09,r)+.9*pow(max(0.,1.-r),3.)),1.);}'}));gloei.frustumCulled=false;gloei.renderOrder=14;ik.auto.add(gloei);lampA.userData.gloei=gloei}if(gloei)gloei.visible=!!nat;ik.auto.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.emissive?.getHex()===0xffe9bd)m.emissiveIntensity=nat?14:2.2})}
      const TA=stand>1&&ik.trillen;if(TA){// verschuif het beeld minder dan een punt; een sprong van de camera begint opnieuw
        if(pos.distanceToSquared(camera.position)>64)vers=true;pos.copy(camera.position);nr=(nr+1)%8;VP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse.copy(camera.matrixWorld).invert())}
      const pm=camera.projectionMatrix.elements,p8=pm[8],p9=pm[9];if(TA){pm[8]+=J[nr][0]*2/W;pm[9]+=J[nr][1]*2/Hh}renderer.setRenderTarget(beeld);renderer.render(scene,camera);renderer.autoClear=false;pm[8]=p8;pm[9]=p9;
      vlak.value.set(camera.near,camera.far);const C=M(pC),B=!!(lampen&&!nat);if(B!==bundels){bundels=B;defs()}C.t.value=beeld.texture;C.nat.value=nat?1:0;C.tijd.value=(C.tijd.value+.6180339)%1;C.ex.value=belichting;C.asp.value=W/Hh;C.on.value=stand?on:0;C.sp.value.copy(sp);C.px.value.set(1/neer[0].width,1/neer[0].height);
      if(stand>0){M(p0).t.value=beeld.texture;M(p0).z.value=beeld.depthTexture;M(p0).px.value.set(1/W,1/Hh);
        // het vorige beeld is nog nodig tijdens het tekenen van de weg; hierna mag het overschreven worden
        teken(p0,neer[0]);SPIEGEL.tVorig.value=neer[0].texture;SPIEGEL.uVorigVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);SPIEGEL.uVorigP.value.copy(camera.position);
        for(let i=1;i<NIV;i++){M(pN).t.value=neer[i-1].texture;M(pN).px.value.set(1/neer[i-1].width,1/neer[i-1].height);teken(pN,neer[i])}
        let b=neer[NIV-1];for(let i=NIV-2;i>=0;i--){if(i===0)break;M(pO).t.value=b.texture;M(pO).b.value=neer[i].texture;M(pO).px.value.set(1/b.width,1/b.height);M(pO).k.value=[0,.5,.55,.6,.62][i];teken(pO,op[i]);b=op[i]}C.b.value=b.texture;
        k^=1;const E=M(pE);E.t.value=neer[4].texture;E.ver.value=neer[0].texture;E.oud.value=oog[k^1].texture;E.dt.value=vers?1:1-Math.exp(-dt*2.2);teken(pE,oog[k]);C.e.value=oog[k].texture;
        if(on>.001){const S=M(pS);S.t.value=neer[0].texture;S.sp.value.copy(sp);S.asp.value=W/Hh;S.ver.value=camera.far*.96;teken(pS,stral)}C.s.value=stral.texture;
        if(stand>1){const A=M(pA);A.z.value=beeld.depthTexture;A.px.value.set(1/ao[0].width,1/ao[0].height);const t=Math.tan(camera.fov*Math.PI/360);A.pr.value.set(t*camera.aspect,t);A.kz.value=nat||!lampen?0:.42;A.zv.value.copy(SUN).transformDirection(camera.matrixWorldInverse);A.fase.value=TA?nr*.61803:0;teken(pA,ao[0]);M(pB).t.value=ao[0].texture;M(pB).px.value.set(1/ao[0].width,0);teken(pB,ao[1]);M(pB).t.value=ao[1].texture;M(pB).px.value.set(0,1/ao[0].height);teken(pB,ao[0]);C.a.value=ao[0].texture;C.z.value=beeld.depthTexture}
        if(bundels&&stand>1&&lampen[2].shadow.map){const V=M(pV),t=Math.tan(camera.fov*Math.PI/360);V.t.value=neer[0].texture;V.pr.value.set(t*camera.aspect,t);V.wm.value.setFromMatrix4(camera.matrixWorld);V.oog.value.copy(camera.position);V.kl.value.copy(scene.fog.color);V.dg.value.set(scene.fog.density,scene.fog.grond);lampen.forEach((l,i)=>{V['s'+i].value=l.shadow.map.texture;V['m'+i].value.copy(l.shadow.matrix)});teken(pV,bun[0]);M(pW).t.value=bun[0].texture;M(pW).px.value.set(1/bun[0].width,1/bun[0].height);teken(pW,bun[1]);C.v.value=bun[1].texture}
        teken(pC,ldr);if(TA){const Q=M(pT),t=Math.tan(camera.fov*Math.PI/360),a=ik.auto;kt^=1;Q.t.value=ldr.texture;Q.oud.value=oud[kt^1].texture;Q.z.value=beeld.depthTexture;Q.px.value.set(1/W,1/Hh);Q.pr.value.set(t*camera.aspect,t);Q.nieuw.value=vers?1:0;Q.nat.value=nat?1:0;Q.mW.value.multiplyMatrices(VPo,camera.matrixWorld);Q.auto.value=a?1:0;
          if(a){Ai.copy(a.matrixWorld).invert();Q.inA.value.multiplyMatrices(Ai,camera.matrixWorld);Q.mA.value.multiplyMatrices(VPo,Ao).multiply(Q.inA.value);Ao.copy(a.matrixWorld)}VPo.copy(VP);
          teken(pT,oud[kt]);const S=M(pX);S.t.value=oud[kt].texture;S.px.value.set(1/W,1/Hh);S.tijd.value=C.tijd.value;S.z.value=beeld.depthTexture;S.pr.value.copy(Q.pr.value);S.mW.value.copy(Q.mW.value);S.veeg.value=ik.veeg&&!vers?Math.min(1,.0095/Math.max(dt,.002)):0;teken(pX,naarScherm)}
        else{M(pF).t.value=ldr.texture;M(pF).px.value.set(1/W,1/Hh);teken(pF,naarScherm)}}
      else teken(pC,naarScherm);
      vers=false;renderer.setRenderTarget(null);renderer.autoClear=ac},
    get oogtex(){return oog[k]},passen:{pV,p0,pN,pO,pE,pA,pB,pS,pC,pF,pT,pX}};return ik}
