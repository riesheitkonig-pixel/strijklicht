// Baan "De Keienkuil": korte sprint door een grindgroeve. Eigen ontwerp.
export const KEIENKUIL={id:'keienkuil',naam:'De Keienkuil',sleutel:'@keienkuil',klaar:'De slagboom gaat open',
  tekst:nat=>'Een halve minuut vol gas door de grindgroeve: van de weegbrug de kuil in, twee verkante bochten over de bodem, een lange sprong en de finish tussen de grindbergen, '+(nat?'in de stromende regen. Hou tempo over voor de sprong, maar til je voet op in de bochten.':'met de lage zon over de rand.'),
  async laad(){const{maakKeienkuil}=await import('./keienkuil-baan.js'),track=maakKeienkuil();return{map:track.map,track}},
  async wereld(o){return(await import('./keienkuil-wereld.js')).bouwKeienkuil(o)}};
