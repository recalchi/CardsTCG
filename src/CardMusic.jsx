import React, {useEffect, useRef, useState} from "react";
import {TRACKS,readSound} from './card-sound';
const KEY = "duel-atlas-card-music";
const read = readSound;
export default function CardMusic({lang}) {
  const [enabled,setEnabled] = useState(() => read().enabled !== false);
  const [volume,setVolume] = useState(() => { const n=read().volume; return Number.isFinite(n) ? Math.max(0,Math.min(1,n)) : .25; });
  const [blocked,setBlocked] = useState(false);
  const [track,setTrack] = useState(()=>TRACKS.some(t=>t.id===read().track)?read().track:'password');
  const [effects,setEffects] = useState(()=>read().effects!==false);
  const audio = useRef(null);
  const pt = lang === "pt";
  useEffect(() => {
    const player = new Audio('/audio/'+TRACKS.find(t=>t.id===track).file); player.loop=true; audio.current=player;
    return () => { player.pause(); player.removeAttribute("src"); player.load(); audio.current=null; };
  }, [track]);
  useEffect(() => {
    const player=audio.current; let active=true;
    const sync=() => {
      player.volume=volume;
      if (enabled && !document.hidden) player.play().then(()=>{if(active)setBlocked(false);}).catch(()=>{if(active)setBlocked(true);});
      else player.pause();
    };
    sync(); document.addEventListener("visibilitychange",sync);
    try { localStorage.setItem(KEY,JSON.stringify({enabled,volume,track,effects})); } catch {}
    return () => { active=false; document.removeEventListener("visibilitychange",sync); };
  }, [enabled,volume,track,effects]);
  return <div className="card-music" aria-label={pt?"Música da carta":"Card music"}>
    <button aria-pressed={enabled && !blocked} onClick={()=>{if(blocked){audio.current?.play().then(()=>setBlocked(false)).catch(()=>setBlocked(true));}else setEnabled(!enabled);}}>{blocked?(pt?"▶ Tocar música":"▶ Play music"):enabled?(pt?"♫ Silenciar":"♫ Mute"):(pt?"♫ Ativar música":"♫ Enable music")}</button>
    <label>{pt?"Volume":"Volume"}<input aria-label={pt?"Volume da música":"Music volume"} type="range" min="0" max="1" step="0.05" value={volume} onChange={e=>setVolume(Number(e.target.value))}/></label>
    <label>{pt?'Trilha':'Track'}<select aria-label={pt?'Trilha da carta':'Card soundtrack'} value={track} onChange={e=>setTrack(e.target.value)}>{TRACKS.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
    <label><input type="checkbox" checked={effects} onChange={e=>setEffects(e.target.checked)}/>{pt?'Sons ao tocar':'Touch sounds'}</label>
  </div>;
}
