// Baan "De Stapelplaats": korte bochtige techbaan over een containerterrein. Eigen ontwerp.
export const STAPELPLAATS={id:'stapelplaats',naam:'De Stapelplaats',sleutel:'@stapelplaats',klaar:'De poort gaat open',
  tekst:nat=>'Ruim vijfhonderd meter krap sturen tussen de containers: haakse bochten, een keerlus op het verhoogde dek en een knik waar je lijn moet kloppen, '+(nat?'in de stromende regen. Rem eerder dan je denkt.':'met de lage zon over de kade.'),
  async laad(){const{maakStapelplaats}=await import('./stapelplaats-baan.js'),track=maakStapelplaats();return{map:track.map,track}},
  async wereld(o){return(await import('./stapelplaats-wereld.js')).bouwStapelplaats(o)}};
