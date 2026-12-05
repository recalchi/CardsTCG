export const SOURCES = [
 {key:'cardmarket_price',name:'Cardmarket',currency:'EUR'},
 {key:'tcgplayer_price',name:'TCGplayer',currency:'USD'},
 {key:'ebay_price',name:'eBay',currency:'USD'},
 {key:'amazon_price',name:'Amazon',currency:'USD'},
 {key:'coolstuffinc_price',name:'CoolStuffInc',currency:'USD'},
];
export function amount(value){const n=Number(value);return Number.isFinite(n)&&n>0?n:null;}
export function convert(value,from,to,fx){if(value===null)return null;if(from===to)return value;const rates={USD:1,...fx?.rates};return rates[from]>0&&rates[to]>0?value/rates[from]*rates[to]:null;}
export function deckCost(ids,entries,source,currency,fx){let total=0,missing=0;const vendor=SOURCES.find(s=>s.key===source);for(const id of ids){const price=convert(amount(entries[id]?.[source]),vendor?.currency,currency,fx);if(price===null)missing++;else total+=price;}return{total,missing,priced:ids.length-missing,count:ids.length};}
export function purchaseText(cards,prefs={},lang='pt',template='quote'){
 const pt=lang==='pt';const start=template==='epicone'?(pt?'Olá, equipe EpicOne! Gostaria de um orçamento para estas cartas originais de Yu-Gi-Oh!:':'Hello EpicOne team! Please quote these genuine Yu-Gi-Oh! cards:'):template==='short'?(pt?'Lista de compra:':'Shopping list:'):pt?'Olá! Gostaria de solicitar um orçamento para os cards originais de Yu-Gi-Oh! abaixo:':'Hello! Please quote the following genuine Yu-Gi-Oh! cards:';
 const lines=cards.map(c=>{const p=prefs[c.id]||{};const qty=Math.max(1,Math.min(99,Math.trunc(Number(p.quantity)||1)));return `${qty}x ${pt?(c.name_pt||c.name):c.name}${pt&&c.name_pt!==c.name?' / '+c.name:''} | ${c.passcode?'Senha / Passcode '+c.passcode:'ID '+c.id} | ${p.edition|| (pt?'edição a combinar':'printing flexible')} | ${p.language||'PT/EN'} | ${p.condition||'NM/LP'}`;});
 return [start,'',...lines,'',pt?'Por favor, informe disponibilidade, código da edição, idioma, condição, preço unitário, total e frete para meu CEP. Envie fotos reais das cartas. Não substitua edições sem confirmar comigo.':'Please confirm stock, set code, language, condition, unit prices, total and shipping to my postal code. Please send actual photos. Do not substitute printings without confirmation.'].join('\n');
}
export function marketLinks(card,edition=''){
 const q=encodeURIComponent(`${card.name} ${edition}`.trim());return [
 {key:'cardmarket_price',name:'Cardmarket',url:`https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=${q}`,currency:'EUR'},
 {key:'tcgplayer_price',name:'TCGplayer',url:`https://www.tcgplayer.com/search/yugioh/product?productLineName=yugioh&q=${q}&view=grid`,currency:'USD'},
 {key:'ebay_price',name:'eBay',url:`https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent('Yu-Gi-Oh '+card.name+' '+edition)}`,currency:'USD'},
 {key:'amazon_price',name:'Amazon US',url:`https://www.amazon.com/s?k=${encodeURIComponent('Yu-Gi-Oh '+card.name+' '+edition)}`,currency:'USD'},
 {key:'coolstuffinc_price',name:'CoolStuffInc',url:'https://www.coolstuffinc.com/',currency:'USD'},
 {key:'epicone',name:'EpicOne · Brasil',url:'https://www.epicone.com.br/',currency:'BRL',research:true},
 {key:'liga',name:'LigaYuGiOh · Brasil',url:`https://www.ligayugioh.com.br/?view=cards/card&card=${encodeURIComponent(card.name)}`,currency:'BRL',research:true},
 ];
}
let baselinePromise,fxPromise;const memory=new Map();
try { for(const [id,value] of JSON.parse(localStorage.getItem('duel-atlas-price-cache')||'[]')) { if(Number.isSafeInteger(id)&&value?.prices&&Number.isFinite(value.time))memory.set(id,value); } } catch {}
function persistQuotes(){try { localStorage.setItem('duel-atlas-price-cache',JSON.stringify([...memory].slice(-1000))); } catch {}}
let queue=Promise.resolve();
export const baseline=()=>baselinePromise ||= fetch('/data/market-snapshot.json').then(r=>{if(!r.ok)throw Error('Snapshot unavailable');return r.json();}).catch(e=>{baselinePromise=null;throw e;});
export const exchange=()=>fxPromise ||= fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=BRL,EUR,GBP,CAD').then(r=>{if(!r.ok)throw Error('FX unavailable');return r.json();}).catch(e=>{fxPromise=null;throw e;});
export async function currentQuotes(ids,force=false){
 const unique=[...new Set(ids)].filter(id=>Number.isSafeInteger(id)&&id<1000000000);const missing=unique.filter(id=>force||!memory.has(id)||Date.now()-memory.get(id).time>3600000);
 for(let i=0;i<missing.length;i+=20){const batch=missing.slice(i,i+20);const task=queue.catch(()=>{}).then(async()=>{
   const response=await fetch('https://db.ygoprodeck.com/api/v7/cardinfo.php?id='+batch.join(','));if(!response.ok)throw Error('Price provider unavailable');const result=await response.json();
   for(const card of result.data||[])memory.set(card.id,{prices:card.card_prices?.[0]||{},sets:card.card_sets||[],time:Date.now()});
   persistQuotes();
   await new Promise(resolve=>setTimeout(resolve,550));
 });queue=task;await task;}
 return Object.fromEntries(unique.filter(id=>memory.has(id)).map(id=>[id,memory.get(id)]));
}
