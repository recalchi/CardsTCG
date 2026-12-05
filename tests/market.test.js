import {it,expect} from 'vitest';
import {amount,convert,deckCost,purchaseText,marketLinks} from '../src/market.js';
import {filterCards} from '../src/domain.js';
import {readFileSync} from 'node:fs';
const cards=JSON.parse(readFileSync('public/data/cards.json','utf8'));
it('never counts unavailable quotes as free and counts repeated copies',()=>{
 expect(amount('0')).toBeNull();expect(amount('-2')).toBeNull();expect(amount('x')).toBeNull();
 const cost=deckCost([1,1,2],{1:{tcgplayer_price:'2'}},'tcgplayer_price','BRL',{rates:{BRL:5}});
 expect(cost).toEqual({total:20,missing:1,priced:2,count:3});
 expect(convert(2,'EUR','BRL',{rates:{EUR:.8,BRL:5}})).toBe(12.5);
 expect(convert(2,'USD','BRL',null)).toBeNull();
});
it('finds Soul Release by popular Portuguese name, leading zero and printing',()=>{
 for(const query of ['Liberação das Almas','05758500','MRD-PT058'])expect(filterCards(cards,{query}).map(c=>c.id)).toContain(5758500);
});
it('copies quantities and exact edition without implying an order was sent',()=>{
 const soul=cards.find(c=>c.id===5758500);
 const text=purchaseText([soul],{5758500:{quantity:3,edition:'MRD-PT058',language:'PT',condition:'NM'}});
 expect(text).toContain('3x Libertar Almas');expect(text).toContain('05758500');expect(text).toContain('MRD-PT058');expect(text).toContain('frete');
 expect(marketLinks(soul,'MRD-PT058')).toHaveLength(4);
});
it('links named Fusion materials and marks Polymerization as an example',()=>{
 const recipes=JSON.parse(readFileSync('public/data/recipes.json','utf8'));
 expect(recipes['23995348'].materials).toContain(89631139);
 expect(recipes['23995348'].methodRole).toBe('generic-example-not-universal');
});
