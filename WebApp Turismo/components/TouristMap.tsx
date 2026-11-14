 "use client";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
type Place={id:string;name:string;category:string;area:string;distance:string;description:string;image:string;lat:number;lng:number};
const pin=L.divIcon({className:"custom-pin",html:"<span></span>",iconSize:[24,24],iconAnchor:[12,12]});
function Fit({places}:{places:Place[]}){const map=useMap();useEffect(()=>{if(places.length)map.fitBounds(places.map(p=>[p.lat,p.lng] as [number,number]),{padding:[35,35],maxZoom:13})},[places,map]);return null}
export default function TouristMap({places,onSelect}:{places:Place[];onSelect:(p:Place)=>void}){return <MapContainer center={[-33.3186,-71.4081]} zoom={11} scrollWheelZoom={false} className="leaflet-map"><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Fit places={places}/>{places.map(p=><Marker key={p.id} position={[p.lat,p.lng]} icon={pin}><Popup><b>{p.name}</b><br/><button className="popup-link" onClick={()=>onSelect(p)}>Ver ficha turística →</button></Popup></Marker>)}</MapContainer>}