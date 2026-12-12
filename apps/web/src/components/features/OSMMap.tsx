import { useEffect } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import type { Incident, RecoveryOpportunity } from '../../types/api';

function FitToRecords({ records }: { records: Array<{ latitude: number; longitude: number }> }) {
  const map = useMap();
  useEffect(() => { if (records.length) map.fitBounds(records.map((record) => [record.latitude, record.longitude] as [number, number]), { padding: [24, 24], maxZoom: 14 }); }, [map, records]);
  return null;
}
export function OSMMap({ incidents, opportunities = [] }: { incidents: Incident[]; opportunities?: RecoveryOpportunity[] }) {
  const points = [...incidents.map((item) => ({ ...item, kind: 'Incident' })), ...opportunities.map((item) => ({ ...item, kind: 'Recovery' }))];
  const center: [number, number] = points.length ? [points[0].latitude, points[0].longitude] : [6.5244, 3.3792];
  return <div className="map-card" aria-label="Community environmental map"><MapContainer center={center} zoom={12} scrollWheelZoom className="map-frame"><TileLayer attribution="&copy; OpenStreetMap contributors" url={import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'} /><FitToRecords records={points} />{points.map((point) => <CircleMarker key={`${point.kind}-${point.id}`} center={[point.latitude, point.longitude]} radius={point.kind === 'Recovery' ? 9 : 7} pathOptions={{ color: point.kind === 'Recovery' ? '#b56b24' : '#28745a', fillOpacity: 0.8 }}><Popup><strong>{point.title}</strong><br />{point.location}<br />{point.kind} · {point.status}</Popup></CircleMarker>)}</MapContainer><div className="map-legend"><span><i className="map-dot" /> Incidents</span><span><i className="map-dot dot-opportunity" /> Recovery work</span></div></div>;
}
