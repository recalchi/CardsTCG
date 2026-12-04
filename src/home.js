export const rememberCard = (history, id) => [id, ...history.filter(x => x !== id)].slice(0,20);
export function heroCards(decks, activeId, recent, pinned, mode, map) {
  const ids = d => [...d.main,...d.extra,...d.side];
  const deck = decks.find(d=>d.id===activeId && ids(d).length) || decks.find(d=>ids(d).length);
  const deckIds = deck ? ids(deck) : [];
  if(mode === 'custom') {
    const slots=[pinned[0],pinned[1]].map(id=>map.has(id)?id:null);
    if(slots[0]===slots[1])slots[1]=null;
    const fallback=[...new Set([...recent,...deckIds])].filter(id=>map.has(id)&&!slots.includes(id));
    return slots.map(id=>map.get(id || fallback.shift()));
  }
  const pool = mode === 'recent' ? recent : mode === 'custom' ? [...pinned,...recent,...deckIds] : [...deckIds,...recent];
  return [...new Set(pool)].filter(id=>map.has(id)).slice(0,2).map(id=>map.get(id));
}
