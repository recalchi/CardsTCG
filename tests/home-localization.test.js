import {it,expect} from 'vitest';
import {heroCards,rememberCard} from '../src/home.js';
import {typeLabel,raceLabel} from '../src/localization.js';
import {readFileSync} from 'node:fs';
it('has Portuguese names and effects with provenance for the complete bundled catalog',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../public/data/cards.json',import.meta.url),'utf8'));
 expect(catalog).toHaveLength(14713);
 for(const c of catalog){
  expect(c.name_pt?.trim(),c.name).toBeTruthy();
  expect(c.desc_pt?.trim(),c.name).toBeTruthy();
  expect(['konami','ygoprodeck','machine','editorial']).toContain(c.pt_source);
  expect(c.desc_pt).not.toMatch(/ZXQ(?:REF|BREAK)/);
  expect(c.desc_pt).not.toMatch(/\b(You can|your opponent|from your Deck|Once per turn|Chain Link)\b/i);
 }
 const pendulum=catalog.find(c=>c.pt_source==='konami'&&c.type.includes('Pendulum')&&c.desc.includes('[ Pendulum Effect ]'));
 expect(pendulum.desc_pt).toContain('[Efeito de Pêndulo]');
 expect(pendulum.desc_pt).toContain('[Efeito de Monstro]');
 expect(catalog.find(c=>c.name==='"A Case for K9"').name_pt).toContain('Caso para K9');
}, 30000);
const cards=[{id:1},{id:2},{id:3}],map=new Map(cards.map(c=>[c.id,c]));
const decks=[{id:'a',main:[1,1],extra:[2],side:[]},{id:'b',main:[3],extra:[],side:[]}];
it('prioritizes the selected deck without repeated copies',()=>{
 expect(heroCards(decks,'a',[3],[],'auto',map).map(c=>c.id)).toEqual([1,2]);
 expect(heroCards(decks,'b',[2],[],'auto',map).map(c=>c.id)).toEqual([3,2]);
});
it('uses recents with no deck and supports pinned cards and empty installations',()=>{
 expect(heroCards([],'',[2,1],[],'auto',map).map(c=>c.id)).toEqual([2,1]);
 expect(heroCards(decks,'a',[3],[2,3],'custom',map).map(c=>c.id)).toEqual([2,3]);
 expect(heroCards(decks,'a',[3,2],[],'recent',map).map(c=>c.id)).toEqual([3,2]);
 expect(heroCards([],'',[],[],'auto',map)).toEqual([]);
 expect(heroCards([],'',[999,1,1],[],'auto',map).map(c=>c.id)).toEqual([1]);
 expect(heroCards([],'',[1],[null,2],'custom',map).map(c=>c?.id)).toEqual([1,2]);
 expect(heroCards([],'',[],[null,2],'custom',map).map(c=>c?.id)).toEqual([undefined,2]);
});
it('deduplicates and bounds recent history',()=>{
 expect(rememberCard([1,2],2)).toEqual([2,1]);
 expect(rememberCard(Array.from({length:20},(_,i)=>i),22)).toHaveLength(20);
});
it('translates every catalog card category and gameplay race in PT',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../public/data/cards.json',import.meta.url),'utf8'));
 for(const type of new Set(catalog.map(c=>c.type)))expect(typeLabel(type,'pt')).not.toBe(type);
 expect(raceLabel('Warrior','pt')).toBe('Guerreiro');
 expect(raceLabel('Quick-Play','pt')).toBe('Rápida');
 expect(typeLabel('XYZ Monster','en')).toBe('XYZ Monster');
 expect(raceLabel('Yugi','pt')).toBe('Yugi');
});
