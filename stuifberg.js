// Baan "De Stuifberg": heuvelbaan door het bos met lange bochten. Eigen ontwerp.
export const STUIFBERG={id:'stuifberg',naam:'De Stuifberg',sleutel:'@stuifberg',klaar:'De slagboom gaat open',
  tekst:nat=>'Bijna twee kilometer over een beboste heuvelrug: lange, snelle bochten met ruim dertig meter klimmen en dalen, '+(nat?'in de stromende regen. Hou je snelheid rustig in de afdalingen.':'met de lage zon tussen de dennen.'),
  async laad(){const{maakStuifberg}=await import('./stuifberg-baan.js'),track=maakStuifberg();return{map:track.map,track}},
  async wereld(o){return(await import('./stuifberg-wereld.js')).bouwStuifberg(o)}};
