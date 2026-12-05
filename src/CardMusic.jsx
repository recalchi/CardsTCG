import React,{useEffect,useRef,useState} from 'react';
import {TRACKS,readSound} from './card-sound';
const KEY='duel-atlas-card-music';
function usePreferences(){
 const [prefs,setPrefs]=useState(readSound);
 useEffect(()=>{const sync=()=>setPrefs(readSound());window.addEventListener('atlas-audio',sync);return()=>window.removeEventListener('atlas-audio',sync);},[]);
 const update=(key,value)=>{const next={...readSound(),[key]:value};try{localStorage.setItem(KEY,JSON.stringify(next));}catch{}setPrefs(next);window.dispatchEvent(new Event('atlas-audio'));};
 return [prefs,update];
}
export function AudioScene({scene}){
 const [prefs]=usePreferences();const audio=useRef(null);
 const [randomHome]=useState(()=>['input-name','duel-ground','pharaoh-palace'][Math.floor(Math.random()*3)]);
 const track=scene==='card'?(prefs.track||'password'):prefs.homeTrack&&prefs.homeTrack!=='random'?prefs.homeTrack:randomHome;
 const enabled=scene==='card'?prefs.enabled!==false:prefs.homeEnabled!==false;
 const volume=Number.isFinite(prefs.volume)?Math.max(0,Math.min(1,prefs.volume)):.25;
 useEffect(()=>{
  if(!scene)return;
  const file=TRACKS.find(t=>t.id===track)?.file||'password.mp3';
  const player=new Audio('/audio/'+file);player.loop=true;player.volume=volume;audio.current=player;
  const sync=()=>{if(enabled&&!document.hidden)player.play().catch(()=>{});else player.pause();};
  sync();document.addEventListener('visibilitychange',sync);document.addEventListener('pointerdown',sync);document.addEventListener('keydown',sync);
  return()=>{document.removeEventListener('visibilitychange',sync);document.removeEventListener('pointerdown',sync);document.removeEventListener('keydown',sync);player.pause();player.removeAttribute('src');player.load();audio.current=null;};
 },[scene,track,enabled]);
 useEffect(()=>{if(audio.current)audio.current.volume=volume;},[volume]);
 return null;
}
export default function CardMusic({lang}){
 const [p,set]=usePreferences();const pt=lang==='pt';
 return <section className="panel audio-settings"><h2>{pt?'Música e efeitos':'Music and effects'}</h2>
 <label className="switch-row"><span>{pt?'Música na Home':'Home music'}</span><input type="checkbox" checked={p.homeEnabled!==false} onChange={e=>set('homeEnabled',e.target.checked)}/></label>
 <label>{pt?'Tema da Home':'Home theme'}<select aria-label="Home soundtrack" value={p.homeTrack||'random'} onChange={e=>set('homeTrack',e.target.value)}><option value="random">{pt?'Aleatório a cada abertura':'Random each session'}</option>{TRACKS.filter(t=>t.id!=='password').map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
 <label className="switch-row"><span>{pt?'Música ao abrir cartas':'Music on card details'}</span><input type="checkbox" checked={p.enabled!==false} onChange={e=>set('enabled',e.target.checked)}/></label>
 <label>{pt?'Trilha das cartas':'Card soundtrack'}<select aria-label="Card soundtrack" value={p.track||'password'} onChange={e=>set('track',e.target.value)}>{TRACKS.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
 <label>{pt?'Volume':'Volume'}<input aria-label="Music volume" type="range" min="0" max="1" step="0.05" value={p.volume??.25} onChange={e=>set('volume',Number(e.target.value))}/></label>
 <label className="switch-row"><span>{pt?'Sons ao tocar nas cartas':'Card touch sounds'}</span><input type="checkbox" checked={p.effects!==false} onChange={e=>set('effects',e.target.checked)}/></label>
 <p className="muted small">{pt?'O navegador pode iniciar a música somente após seu primeiro toque.':'Your browser may start music only after your first tap.'}</p></section>;
}
