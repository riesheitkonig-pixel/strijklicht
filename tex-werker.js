// Rekendraad: tekent een deel van de texturen of rekent vormen uit, terwijl de hoofddraad de wereld bouwt. Zie reken() in world-tex.js.
import{KLUS}from'./world-tex.js';import{koeData}from'./koeien.js';import{paardData}from'./paarden.js';
onmessage=async e=>{try{const uit=await(e.data==='koeien'?koeData():e.data==='paarden'?paardData():KLUS[e.data]()),b=new Set;(function zoek(o){if(ArrayBuffer.isView(o))b.add(o.buffer);else if(o&&typeof o==='object')Object.values(o).forEach(zoek)})(uit);postMessage({uit},[...b])}catch(f){postMessage({fout:String(f)})}};
