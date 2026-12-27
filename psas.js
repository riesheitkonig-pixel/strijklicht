// Baan "Psies Psas": strakke stadionbaan. De lijn volgt de kaart die is aangeleverd, op ware grootte; uiterlijk, materialen en stadion zijn van het spel zelf.
export const PSAS={id:'psas',naam:'Psies Psas',sleutel:'@psas',klaar:'Het stadion is open',dag:true,
  tekst:nat=>'Twee kilometer stadionbaan boven water en gras: smalle vakwerkbruggen, een schuin weglopende bocht, een keerlus door het water en kantelende bochten hoog boven het gras. '+(nat?'Het regent: houd de vaart erin, maar niet in de bochten.':'Helder weer. Een gemiste bocht kost je meer dan een gemist gaspedaal.'),
  async laad(){const{maakPsas}=await import('./psas-baan.js'),track=maakPsas();return{map:track.map,track}},
  async wereld(o){return(await import('./psas-wereld.js')).bouwPsas(o)}};
