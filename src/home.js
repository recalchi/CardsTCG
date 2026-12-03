export const rememberCard = (history, id) => [id, ...history.filter(x => x !== id)].slice(0,20);
export function heroCards(decks, activeId, recent, pinned, mode, map) {
  const ids = d => [...d.main,...d.extra,...d.side];
  const deck = decks.find(d=>d.id===activeId && ids(d).length) || decks.find(d=>ids(d).length);
  const deckIds = deck ? ids(deck) : [];
  const pool = mode === 'recent' ? recent : mode === 'custom' ? [...pinned,...recent,...deckIds] : [...deckIds,...recent];
  return [...new Set(pool)].filter(id=>map.has(id)).slice(0,2).map(id=>map.get(id));
}
