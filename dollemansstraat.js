// Tweede echte route: over de N314 door Toldijk en via de Dollemansstraat. Zelfde start- en eindterrein als de gewone route.
// De baan past in de banenlijst (id, naam, sleutel, klaar, tekst, laad, wereld).
export const DOLLEMANSSTRAAT={id:'dollemansstraat',naam:'Dollemansstraat',sleutel:'@dollemansstraat',klaar:'Kaart van de Dollemansstraat geladen',
  tekst:nat=>'Een kleine vijf kilometer: rechtdoor over de N314, over de rotonde van Toldijk en dan rechtsaf de Dollemansstraat in naar de Bakermarksedijk, '+(nat?'in de stromende regen. Rem vroeg, stuur rustig en geef pas gas als de auto recht staat.':'met de lage zon in je ogen.'),
  async laad(){const{makeTrack}=await import('./track.js'),map=await(await fetch('./assets/dollemansstraat.json')).json();return{map,track:makeTrack(map)}},
  async wereld(o){const w=await(await import('./world.js')).buildWorld(o);return(await import('./dorp-details.js')).verrijk(o,w)}};
