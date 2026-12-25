// Baan "De Steenoven": korte, snelle ronde over een oude steenfabriek aan de zandwinplas. Eigen ontwerp.
export const STEENOVEN={id:'steenoven',naam:'De Steenoven',sleutel:'@steenoven',klaar:'De oven wordt gestookt',
  tekst:nat=>'Ruim 1,3 kilometer vol gas: van de laadkade langs de ringoven, over de verkante dijk om de plas en met een sprong over de haven naar de tasvelden, '+(nat?'in de stromende regen. Hou tempo over voor de sprong, maar til je voet op in de bochten.':'met de lage zon over het water.'),
  async laad(){const{maakSteenoven}=await import('./steenoven-baan.js'),track=maakSteenoven();return{map:track.map,track}},
  async wereld(o){return(await import('./steenoven-wereld.js')).bouwSteenoven(o)}};
