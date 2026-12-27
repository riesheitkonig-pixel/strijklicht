// Rijden onder water, voor elk voertuig hetzelfde. Een baan doet mee door track.onderWater(x,y,z) te geven: 0 = droog, 1 = helemaal onder.
// Banen zonder die functie merken hier niets van.
export function onderwater(c,k,dt,track){
  const w=track.onderWater(c.x,c.y,c.z,c);c.diep=w;
  // ondiep water over de weg: remt met het kwadraat van de snelheid, dus wie langzaam rijdt komt er altijd doorheen
  const o=c.ground&&track.ondiep?track.ondiep(c):0;if(o>0){const a=Math.abs(c.v);c.v=Math.sign(c.v)*Math.max(0,a-o*(.0016*a*a+.018*a)*dt)}
  // de weerstand bouwt rustig op en is na het bovenkomen snel weer weg
  const n=c.natT||0;c.natT=n+(w-n)*Math.min(1,dt*(w>n?1.1:5));if(c.natT<.004){c.natT=0;return k}
  const v=c.v,rem=Math.min(24,26*(v/38)**2)*c.natT*(c.ground?1:.55)*dt;c.v=Math.sign(v)*Math.max(0,Math.abs(v)-rem);
  // drijfvermogen: in de zweef blijft nog een kwart van de zwaartekracht over, en vallen gaat traag
  if(!c.ground){c.vy+=8.4*w*dt;c.vy*=Math.exp(-dt*.9*w)}
  return{...k,steer:(+k.steer||0)*(1-.35*c.natT)}}
