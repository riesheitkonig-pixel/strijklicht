// Baan "De Waddenzee": over het drooggevallen wad, met zeemuizen en Max met een snorkel. Eigen ontwerp.
export const WADDENZEE={id:'wad',naam:'De Waddenzee',sleutel:'@wad5'/* na de vloedgolf tellen oude eigen tijden niet meer */,klaar:'Max heeft zijn snorkel op',
  tekst:nat=>'Van de zeedijk het drooggevallen wad op: dwars door een veerboot, onder water door de Diepe Kuil en de duinen in, met overal zeemuizen. Trekt het water weg, dan komt er een vloedgolf. '+(nat?'Het regent: het zand is glad, stuur op tijd in.':'In het water rem je af, dus houd het droge zand.'),
  async laad(){const{maakWad}=await import('./wad-baan.js'),track=maakWad();return{map:track.map,track}},
  async wereld(o){return(await import('./wad-wereld.js')).bouwWad(o)}};
