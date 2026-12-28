// Lijst van banen. Een baan toevoegen: een regel erbij met
//   id, naam, sleutel (achtervoegsel voor records; leeg = de oude sleutels), avond (schemerlicht), tekst(nat), en
//   laad() -> {track,map}  (track zoals track.js; optioneel haak(c,dt) voor physics.js en noten voor de bijrijder)
//   wereld(o) -> {update,hit,nat,quality,overzicht,startIndex,finishIndex} (optioneel publiek [[x,z],..] en stand(o))
const KEY='strijklicht-v1',VAN='strijklicht-baan:';
import{DOLLEMANSSTRAAT}from'./dollemansstraat.js';
import{STEENOVEN}from'./steenoven.js';
import{KEIENKUIL}from'./keienkuil.js';
import{STAPELPLAATS}from'./stapelplaats.js';
import{STUIFBERG}from'./stuifberg.js';
import{ZONNEDEK}from'./zonnedek.js';
import{HONDENVELD}from'./hond.js';
import{PSAS}from'./psas.js';
import{WADDENZEE}from'./wad.js';
import{BETUWE}from'./heteren.js';
import{ZWOLLE}from'./zwolle.js';
import{ROTTERDAM}from'./rotterdam.js';
export const BANEN=[
  {id:'toldijk',naam:'Toldijk',sleutel:'',klaar:'Kaart van Toldijk geladen',
   tekst:nat=>'Ruim vijf kilometer tijdrit rond Toldijk, van de Muizengatweg naar de Bakermarksedijk, '+(nat?'in de stromende regen. Rem vroeg, stuur rustig en geef pas gas als de auto recht staat.':'met de lage zon in je ogen.'),
   async laad(){const{makeTrack}=await import('./track.js'),map=await(await fetch('./assets/toldijk.json')).json();return{map,track:makeTrack(map)}},
   async wereld(o){return(await import('./world.js')).buildWorld(o)}},
  DOLLEMANSSTRAAT,BETUWE,ZWOLLE,ROTTERDAM,STEENOVEN,KEIENKUIL,STAPELPLAATS,STUIFBERG,ZONNEDEK,HONDENVELD,PSAS,WADDENZEE,
  ];// Het Stadion (stadion*.js) is er uit; de bestanden liggen er nog
// De keuze staat in de gewone opslag; waar die geblokkeerd is (ingesloten venster) onthoudt window.name haar over het herladen heen.
export function gekozen(){let id=null;try{id=JSON.parse(localStorage.getItem(KEY))?.baan}catch{}if(/^heteren/.test(id))id='betuwe';if(!id&&self.name?.startsWith(VAN))id=self.name.slice(VAN.length);return BANEN.find(b=>b.id===id)||BANEN[0]}
export function kies(n,store,save){store.baan=n.id;save();try{if(!self.name||self.name.startsWith(VAN))self.name=VAN+n.id}catch{}location.reload()}
