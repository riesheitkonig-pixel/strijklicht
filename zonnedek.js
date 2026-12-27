// Baan "Het Zonnedek": brede snelle baan op hoge palen. De lijn volgt de kaart die is aangeleverd; uiterlijk, materialen en omgeving zijn van het spel zelf.
export const ZONNEDEK={id:'zonnedek',naam:'Het Zonnedek',sleutel:'@zonnedek',klaar:'Het dek is vrij',
  tekst:nat=>'Ruim twee kilometer vol gas op een brede baan hoog boven het land: een slinger, de afdaling, twee lange bochten naar links en dan de sprong omhoog over het gat, '+(nat?'in de stromende regen. Er staat geen vangrail.':'met de lage zon opzij. Er staat geen vangrail.'),
  async laad(){const{maakZonnedek}=await import('./zonnedek-baan.js'),track=maakZonnedek();return{map:track.map,track}},
  async wereld(o){return(await import('./zonnedek-wereld.js')).bouwZonnedek(o)}};
