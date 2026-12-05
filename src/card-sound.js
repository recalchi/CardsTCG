export const TRACKS = [
  {id:'password',label:'Password · Zombie Kabuto',file:'password.mp3'},
  {id:'input-name',label:'Input Name Menu · Zombie Kabuto',file:'input-name.mp3'},
  {id:'duel-ground',label:'Duel Ground · Zombie Kabuto',file:'duel-ground.mp3'},
  {id:'pharaoh-palace',label:"Pharaoh’s Palace · Zombie Kabuto",file:'pharaoh-palace.mp3'},
  {id:'original',label:'Duel Atlas · Sala das cartas',file:'atlas-card-room.wav'},
];
export function readSound() { try { return JSON.parse(localStorage.getItem('duel-atlas-card-music')) || {}; } catch { return {}; } }
let effect,last=0;
export function cardSound() {
  if(readSound().effects===false || Date.now()-last<90 || document.hidden)return;
  last=Date.now(); effect ||= new Audio('/audio/card-touch.wav');
  effect.volume=.3;effect.currentTime=0;effect.play().catch(()=>{});
}
