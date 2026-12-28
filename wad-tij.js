// Het tij van De Waddenzee: eerst trekt het water weg, dan rolt er een vloedgolf over het wad, daarna staat het hoog en zakt het.
// Alles hangt alleen af van plek en rittijd, dus elke race is precies gelijk. De shaders rekenen met dezelfde formule (NIVEAU).
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
// D = looprichting (met het lange rechte stuk na de Zeehondenbocht mee), snelheid in m/s, om de PER seconden een golf
export const DX=-.88,DZ=.475,SNEL=44,PER=75,D0=-329,T0=31,BASIS=.05,LAAG=-.95,TOP=7.6,HOOG=2.2,KRUIN=.45;
let sch=null;export const zetSchip=(x,z,h)=>{sch=[x,z,Math.sin(h),Math.cos(h)]};
// seconden sinds de golf hier langskwam; -20 = nog niets aan de hand
export const tau=(x,z,t)=>{const q=t-T0-(x*DX+z*DZ-D0)/SNEL;return q<-20?-20:(q+20)%PER-20};
export function niveau(x,z,t){const q=tau(x,z,t);let y=q<=0?mix(BASIS,LAAG,sm(-19,-10,q)):q<KRUIN?mix(LAAG,TOP,sm(0,KRUIN,q)):HOOG+(TOP-HOOG)*(1-sm(KRUIN,2.4,q))-(HOOG-BASIS)*sm(10,34,q);
  y=mix(Math.min(y,BASIS),y,sm(-2,70,z));if(sch&&y>2){const u=x-sch[0],v=z-sch[1],a=Math.max(0,Math.abs(u*sch[2]+v*sch[3])-40),b=Math.max(0,Math.abs(u*sch[3]-v*sch[2])-12.4);y=mix(2,y,sm(0,14,Math.hypot(a,b)))}return y}
const F=v=>{const s=String(v);return s.includes('.')?s:s+'.'};
export const NIVEAU=`uniform float uTij;uniform vec4 uSchip;
float tijTau(vec2 p){float q=uTij-${F(T0)}-(dot(p,vec2(${DX},${DZ}))-(${F(D0)}))/${F(SNEL)};return q<-20.?-20.:mod(q+20.,${F(PER)})-20.;}
float tijRem(vec2 p,float y){y=mix(min(y,${BASIS}),y,smoothstep(-2.,70.,p.y));vec2 q=p-uSchip.xy;q=max(abs(vec2(q.x*uSchip.z+q.y*uSchip.w,q.x*uSchip.w-q.y*uSchip.z))-vec2(40.,12.4),0.);return y>2.?mix(2.,y,smoothstep(0.,14.,length(q))):y;}
float niveau(vec2 p){float q=tijTau(p),y;if(q<=0.)y=mix(${BASIS},${LAAG},smoothstep(-19.,-10.,q));else if(q<${KRUIN})y=mix(${LAAG},${TOP},smoothstep(0.,${KRUIN},q));else y=${HOOG}+${(TOP-HOOG).toFixed(3)}*(1.-smoothstep(${KRUIN},2.4,q))-${(HOOG-BASIS).toFixed(3)}*smoothstep(10.,34.,q);return tijRem(p,y);}
`;
