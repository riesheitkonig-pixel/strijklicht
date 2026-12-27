// Alles wat Arne zegt. soort = waar hij op reageert (zie arne.js). Een opname staat in assets/arne-zinnen.json onder precies dezelfde zin (base64 mp3).
const Z={
 start:['Rustig aan, ik heb net gegeten.','Gordel zit vast. Nou jij nog wakker.','Even voor de zekerheid: rechts is gas.'],
 klap:['Die stond er vanochtend ook al, hoor.','Remmen is dat middelste pedaal.','Zo krijgen we hem nooit door de keuring.','Ik zei links. Nou ja, ik dacht links.','Mooi. Nu past hij wel in de garage.','Bijna. Alleen die muur nog even leren zien.','Dat ging maar net niet.'],
 // knoeien met zijn weizen: deze twaalf staan ook in de Pitbox om in te spreken
 mors:['Godverdomme, mijn weizen!','Kijk nou wat je doet, alles zit onder!','Dat was een halve liter, jij kluns!','Ik zit hier in een plas bier, gek!','Remmen, man! Remmen!','Nog één keer en ik stap uit!','Jij betaalt het volgende glas!','Mijn broek is zeiknat, bedankt hè!','Wie heeft jou dat rijbewijs gegeven?','Geef mij dat stuur maar!','Rij toch eens normaal, man!','Zonde van dat bier. Die auto boeit me niet.'],
 vol:['Gelukkig heb ik er nog een bij me.','Zo, nieuw glas. En nu rustig aan.'],
 gras:['De weg ligt daar, dat grijze.','Ga je de wei maaien of zo?','Lekker plat gras, maar we hadden haast.','Dit is geen kortere weg. Dit is gewoon gras.','Zo, even bij de boer langs?','Asfalt, dat was ook een optie.'],
 spin:['Achteruit telt niet mee, hè.','Zo, het uitzicht hebben we nu rondom gezien.','Ik ben geen wasgoed.','Doe die nog eens, maar dan niet.'],
 traag:['Mijn oma haalt je in. Op de fiets.','Zit de handrem er nog op?','Als je wacht tot het donker wordt: goed bezig.','Er zit nog meer pedaal onder je voet, jong.','Loop ik anders even vooruit?'],
 stil:['Zijn we er al, of durf je niet meer?','Zal ik dan maar rijden?','Mooi plekje. Heb je ook koffie bij je?','Even bellen voor een sleepje?'],
 om:['Andere kant, jong. Omdraaien.','De finish is achter ons. Ik zeg het maar.','Hier komen we net vandaan.'],
 hek:['Er zat ook gewoon een poortje in.','Dat hek was net geverfd.','Kun jij vanavond een hek gaan zetten.'],
 bord:['Dat bord was juist voor jou bedoeld.','Lezen kan ook zonder hem mee te nemen.','Die mag jij straks weer rechtzetten.'],
 kliko:['Het is pas donderdag ophaaldag.','Oud papier. Zit nu overal.','Goed gemikt, als dat de bedoeling was.'],
 dier:['Dat komt niet meer goed met die boer.','Die liep daar gewoon te eten, joh.'],
 mens:['Die mensen komen voor jou kijken. Niet andersom.','Even zwaaien was ook goed geweest.'],
 lus:['Mijn weizen zit nu in het dak.','Nou, dat deed je zowaar best aardig.','Ik wil eruit. Of nog een keer.'],
 lusval:['Met een beetje meer gas was het gelukt.','Halve looping. Halve punten.'],
 sprong:['We hebben ook wielen, die mag je gebruiken.','Zeg het even als je gaat vliegen.','Mijn rug zegt dankjewel.'],
 terug:['Twee seconden straf. Voor mij voelt het langer.','Tweede poging. Nu met kijken.'],
 netjes:['Kijk, dat was er nou eens eentje.','Hé, die bocht was gewoon netjes.','Niet slecht. Niet aan wennen.'],
 snel:['Harder kan hij niet, maar jij probeert het wel.','Zo mag ik het zien. Bijna.'],
 los:['Ik had ook gewoon thuis kunnen zitten.','Links houden. Nee, het andere links.','Heb jij dit eigenlijk wel eens eerder gedaan?','Ik zeg niks. Maar ik denk van alles.','Als ik reed, waren we er al.','Lekker weertje nog, hè.'],
 // achteraan laten staan: de Pitbox telt de zinnen op volgorde
 dief:['Hé, afblijven! Dat is mijn bier!','Rijden! Ze jatten mijn weizen!','Doe die deur nou op slot, man!','Dat was de laatste koude, vuile dief!','Omkeren. Die heeft mijn fles.']
};
export const ARNE=Object.entries(Z).flatMap(([soort,L])=>L.map((zin,i)=>({id:soort+(i+1),soort,zin})));

// Wat de bestuurder roept als er een biertje wordt gejat. Opnames staan in hetzelfde bestand als die van Arne.
export const JIJ=['Hé! Blijf met je poten van mijn bier!','Kom hier met die fles, boef!','Arne, hij heeft er één! Doe iets!','Godverdomme, dat was een koude!','Proost dan maar, vuile bierdief!','Ik draai om, en dan ben jij aan de beurt!','Het statiegeld wil ik wel terug, hè!','Wie trekt er nou andermans deur open? Mafkees!','Haal je eigen kratje, klaploper!','Dat was mijn laatste, godverdomme!','Rennen kun je wel, hè? Nou, ik heb een turbo!','Deur dicht, het tocht hier!'].map((zin,i)=>({id:'jij'+(i+1),soort:'jij',zin}));
