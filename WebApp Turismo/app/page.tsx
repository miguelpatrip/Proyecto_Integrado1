 "use client";
import { useEffect, useMemo, useState } from "react";
import { Home, MapPin, UserRound, Search, Globe2, ChevronDown, ChevronRight, ScanLine, Navigation, Play, Pause, Volume2, Trophy, Compass, Clock3, Route, X, Camera, CheckCircle2, LocateFixed } from "lucide-react";
import dynamic from "next/dynamic";
const TouristMap = dynamic(() => import("../components/TouristMap"), { ssr: false, loading: () => <div className="map-loading">Preparando mapa turístico…</div> });
type Tab = "inicio"|"lugares"|"album";
type Place = {id:string;name:string;category:string;area:string;distance:string;description:string;image:string;lat:number;lng:number};
const places:Place[] = [
 {id:"plaza",name:"Plaza de Armas",category:"Patrimonio",area:"Casablanca",distance:"Centro",description:"El corazón de la ciudad y punto de partida para descubrir la historia y vida local.",image:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1000&q=85",lat:-33.3186,lng:-71.4081},
 {id:"casas",name:"Viña Casas del Bosque",category:"Viñedos",area:"Valle de Casablanca",distance:"8 km",description:"Paisajes de viñedos, experiencias enoturísticas y sabores del valle.",image:"https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=1000&q=85",lat:-33.326,lng:-71.371},
 {id:"quintay",name:"Ballenera de Quintay",category:"Costa",area:"Quintay",distance:"25 km",description:"Un sitio de memoria junto al mar que permite conocer parte de la historia costera.",image:"https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1000&q=85",lat:-33.191,lng:-71.699},
 {id:"tunquen",name:"Playa Tunquén",category:"Naturaleza",area:"Tunquén",distance:"30 km",description:"Un entorno costero de gran belleza natural, dunas y biodiversidad.",image:"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=85",lat:-33.28,lng:-71.65},
 {id:"lo-vasquez",name:"Santuario de Lo Vásquez",category:"Patrimonio",area:"Lo Vásquez",distance:"8 km",description:"Un importante lugar de peregrinación y encuentro religioso de la región.",image:"https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1000&q=85",lat:-33.29,lng:-71.39}
];
const routes = [
 {name:"Casco histórico",desc:"Recorre el centro de Casablanca",km:"1,2 km",stops:3,tag:"Patrimonio",image:places[0].image},
 {name:"Viñedos del valle",desc:"Descubre los sabores del valle",km:"8,1 km",stops:5,tag:"Enoturismo",image:places[1].image},
 {name:"Del faro a las playas",desc:"Conoce las maravillas de Quintay",km:"3,5 km",stops:5,tag:"Costa",image:places[2].image}
];
export default function Page(){
 const [tab,setTab]=useState<Tab>("inicio"),[selected,setSelected]=useState<Place|null>(null),[filter,setFilter]=useState("Todos"),[query,setQuery]=useState(""),[done,setDone]=useState<string[]>([]),[scanning,setScanning]=useState(false),[playing,setPlaying]=useState(false),[language,setLanguage]=useState("ES"),[toast,setToast]=useState("");
 useEffect(()=>{try{setDone(JSON.parse(localStorage.getItem("casablanca-visits")||"[]"))}catch{}},[]);
 useEffect(()=>{if("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(()=>{});},[]);
 useEffect(()=>{localStorage.setItem("casablanca-visits",JSON.stringify(done))},[done]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(""),2600);return()=>clearTimeout(t)},[toast]);
 const filtered=useMemo(()=>places.filter(p=>(filter==="Todos"||p.category===filter)&&(p.name.toLowerCase().includes(query.toLowerCase())||p.area.toLowerCase().includes(query.toLowerCase()))),[filter,query]);
 function visit(p:Place){if(!done.includes(p.id)){setDone(v=>[...v,p.id]);setToast("¡Hito registrado en tu álbum!")}else setToast("Este hito ya está en tu álbum");}
 function openPlace(p:Place){setSelected(p);setTab("lugares")}
 return <main className="app-shell">
  <header className="topbar"><button className="brand" onClick={()=>{setTab("inicio");setSelected(null)}}><span className="brand-mark"><Compass size={27}/></span><span className="brand-title"><b>Casablanca</b><b>Tour</b></span></button><button className="language" onClick={()=>setLanguage(language==="ES"?"EN":"ES")} aria-label="Cambiar idioma"><Globe2 size={18}/>{language}<ChevronDown size={15}/></button></header>
  {tab==="inicio"&&<>
  <section className="welcome-hero">
    <div className="welcome-content">
      <h1>Bienvenidos</h1>
      <p>Presiona el botón frente a un Tótem de un Hito Histórico para empezar</p>
      <button className="figma-scan-button" onClick={()=>setScanning(true)}><ScanLine size={21}/> Escanear código QR</button>
    </div>
  </section>
  <section className="figma-routes">
    <h2>Rutas Recomendadas</h2>
    <div className="figma-route-list">
      {[
        {name:"Casco histórico",desc:"Recorre el centro de Casablanca - 1.2 km",stops:3,image:routes[0].image},
        {name:"Viñedos del valle",desc:"El refugio vitivinícola con mayor proyección del país - 8.1 km",stops:5,image:routes[1].image},
        {name:"Del faro a las playas",desc:"Conoce las maravillas de Quintay - 3.5 km",stops:5,image:routes[2].image}
      ].map((r)=> <button className="figma-route-card" key={r.name} onClick={()=>{setFilter("Todos");setTab("lugares");setToast("Ruta seleccionada: "+r.name)}}>
        <img src={r.image} alt=""/>
        <span className="figma-route-copy"><b>{r.name}</b><small>{r.desc}</small><em>{r.stops} Hitos</em></span>
        <span className="figma-route-chevron"><ChevronRight size={20}/></span>
      </button>)}
    </div>
    <button className="figma-all-routes" onClick={()=>setTab("lugares")}>Ver todas las rutas</button>
  </section>
</>}
  {tab==="lugares"&&<section className="places-page"><div className="page-title"><span className="eyebrow green">DESCUBRE EL TERRITORIO</span><h1>{selected?selected.name:"Lugares y mapa"}</h1><p>{selected?"Conoce este lugar y guarda tu visita.":"Encuentra experiencias cerca de ti."}</p></div>{selected?<><div className="detail-image" style={{backgroundImage:`url(${selected.image})`}}/><div className="detail-body"><span className="pill">{selected.category}</span><p>{selected.description}</p><div className="detail-facts"><span><MapPin size={16}/>{selected.area}</span><span><Navigation size={16}/>{selected.distance}</span></div><div className="audio-card"><div className="audio-icon"><Volume2/></div><div className="audio-copy"><b>Relato del lugar</b><small>Audio-guía · 2 min aprox.</small></div><button className="play" onClick={()=>setPlaying(!playing)} aria-label="Reproducir audio">{playing?<Pause/>:<Play/>}</button></div><button className="primary wide" onClick={()=>visit(selected)}><CheckCircle2 size={18}/>{done.includes(selected.id)?"Visita registrada":"Registrar mi visita"}</button><button className="back-link" onClick={()=>setSelected(null)}>← Volver al mapa y lugares</button></div></>:<><div className="searchbox"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar un lugar o localidad…"/></div><div className="filters">{["Todos","Viñedos","Patrimonio","Costa","Naturaleza"].map(f=><button key={f} className={filter===f?"filter active":"filter"} onClick={()=>setFilter(f)}>{f}</button>)}</div><div className="map-wrap"><TouristMap places={filtered} onSelect={openPlace}/></div><div className="place-list">{filtered.map(p=><button key={p.id} className="place-row" onClick={()=>setSelected(p)}><img src={p.image} alt=""/><span><b>{p.name}</b><small>{p.area} · {p.category}</small></span><ChevronRight size={18}/></button>)}</div></>}</section>}
  {tab==="album"&&<section className="album-page"><div className="page-title"><span className="eyebrow green">TU VIAJE, TUS RECUERDOS</span><h1>Mi álbum</h1><p>Revisa los hitos que has completado y tus recompensas.</p></div><div className="progress-card"><div className="progress-top"><span><Trophy size={19}/> Explorador de Casablanca</span><b>{done.length}/{places.length}</b></div><div className="progress-track"><span style={{width:`${done.length/places.length*100}%`}}/></div><small>{done.length===places.length?"¡Completaste todos los hitos!":"Sigue explorando para completar tu colección."}</small></div><h2 className="subheading">Tus hitos visitados</h2><div className="badge-grid">{places.map(p=><div className={`badge-card ${done.includes(p.id)?"earned":""}`} key={p.id}><span className="badge-emoji">{done.includes(p.id)?"🏅":"🔒"}</span><b>{p.name}</b><small>{done.includes(p.id)?"¡Completado!":"Por descubrir"}</small></div>)}</div><div className="reward-card"><span className="reward-emoji">🎁</span><div><b>Tu próxima recompensa</b><p>Completa la ruta del Casco Histórico y descubre beneficios en comercios locales.</p></div></div></section>}
  <nav className="bottom-nav"><button className={tab==="inicio"?"nav-item active": "nav-item"} onClick={()=>{setTab("inicio");setSelected(null)}}><Home/><span>Inicio</span></button><button className={tab==="lugares"?"nav-item active":"nav-item"} onClick={()=>{setTab("lugares");setSelected(null)}}><MapPin/><span>Lugares</span></button><button className={tab==="album"?"nav-item active":"nav-item"} onClick={()=>setTab("album")}><UserRound/><span>Álbum</span></button></nav>
  {scanning&&<div className="modal-backdrop" onClick={()=>setScanning(false)}><div className="scan-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setScanning(false)}><X/></button><div className="scan-icon"><Camera size={34}/></div><h2>Escanea un código QR</h2><p>En esta primera versión de prototipo, puedes simular la lectura seleccionando un hito.</p>{places.slice(0,4).map(p=><button className="scan-choice" key={p.id} onClick={()=>{setScanning(false);openPlace(p)}}>{p.name}<ChevronRight size={17}/></button>)}</div></div>}
  {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
 </main>
}