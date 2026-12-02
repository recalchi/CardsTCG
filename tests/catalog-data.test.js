import {readFileSync,existsSync} from 'node:fs';
import {it,expect} from 'vitest';
const read=name=>JSON.parse(readFileSync(new URL(`../public/data/${name}.json`,import.meta.url),'utf8'));
const cards=read('cards'),ids=new Set(cards.map(c=>c.id));
it('ships the full indexed snapshot with unique IDs and modern categories',()=>{
 expect(cards.length).toBeGreaterThan(14000);
 expect(ids.size).toBe(cards.length);
 expect(cards.every(c=>c.name && c.desc && Number.isSafeInteger(c.id))).toBe(true);
 expect(cards.filter(c=>/Synchro|XYZ/.test(c.type)).length).toBeGreaterThan(500);
 expect(existsSync(new URL('../public/data/decks.json',import.meta.url))).toBe(false);
});
it('resolves all restrictions to known cards and records official provenance',()=>{
 const ban=read('banlist');
 expect(new URL(ban.source).hostname).toBe('www.yugioh-card.com');
 expect(Object.keys(ban.entries).length).toBeGreaterThan(150);
 for(const [id,entry] of Object.entries(ban.entries)){
  expect(ids.has(Number(id))).toBe(true);
  expect(['Forbidden','Limited','Semi-Limited']).toContain(entry.advanced);
  expect(['Limited','Semi-Limited']).toContain(entry.traditional);
 }
});
it('has no dangling or one-way named relationships',()=>{
 const relations=read('relations');
 for(const [id,links] of Object.entries(relations)){
  expect(ids.has(Number(id))).toBe(true);
  for(const other of links){
   expect(ids.has(other)).toBe(true);
   expect(relations[other]).toContain(Number(id));
  }
 }
});
