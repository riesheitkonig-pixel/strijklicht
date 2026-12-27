// Baan "Het Hondenveld": springbaan met Max de hond op alle borden. Eigen ontwerp.
export const HONDENVELD={id:'hondenveld',naam:'Het Hondenveld',sleutel:'@hondenveld',klaar:'Max staat te kwispelen',
  tekst:nat=>'Ruim twee kilometer met tien schansen, onder het toeziend oog van Max. '+(nat?'Het regent: kom recht op de schansen af, in de lucht kun je niets meer goedmaken.':'Kom recht op de schansen af: in de lucht kun je niets meer goedmaken.'),
  async laad(){const{maakHondenveld}=await import('./hond-baan.js'),track=maakHondenveld();return{map:track.map,track}},
  async wereld(o){return(await import('./hond-wereld.js')).bouwHondenveld(o)}};
