import { useMemo, useState } from 'react';
import type { Incident, RecoveryOpportunity } from '../../types/api';

interface MapRecord {
  id: number;
  title: string;
  location: string;
  latitude: number;
  longitude: number;
  status: string;
  categoryLabel: string;
  recordType: 'Incident' | 'Recovery opportunity';
}
function embedUrl(record: MapRecord) {
  const delta = 0.025;
  const { latitude, longitude } = record;
  const box = [longitude - delta, latitude - delta, longitude + delta, latitude + delta].join(
    '%2C',
  );
  return `https://www.openstreetmap.org/export/embed.html?bbox=${box}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}
export function OSMMap({
  incidents,
  opportunities = [],
}: {
  incidents: Incident[];
  opportunities?: RecoveryOpportunity[];
}) {
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const records = useMemo<MapRecord[]>(
    () => [
      ...incidents.map((x) => ({
        id: x.id,
        title: x.title,
        location: x.location,
        latitude: x.latitude,
        longitude: x.longitude,
        status: x.status,
        categoryLabel: x.category,
        recordType: 'Incident' as const,
      })),
      ...opportunities.map((x) => ({
        id: x.id,
        title: x.title,
        location: x.location,
        latitude: x.latitude,
        longitude: x.longitude,
        status: x.status,
        categoryLabel: 'Recovery opportunity',
        recordType: 'Recovery opportunity' as const,
      })),
    ],
    [incidents, opportunities],
  );
  const categories = [...new Set(records.map((x) => x.categoryLabel))];
  const statuses = [...new Set(records.map((x) => x.status))];
  const visible = records.filter(
    (x) =>
      (category === 'All' || category === x.categoryLabel) &&
      (status === 'All' || status === x.status),
  );
  const selected = visible.find((x) => x.id === selectedId) || visible[0];
  return (
    <section className="map-card" aria-label="Community environmental map">
      <div className="map-toolbar">
        <label>
          <span>Type</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>All</option>
            {categories.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option>
            {statuses.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      {selected ? (
        <>
          <iframe
            className="map-frame"
            title="OpenStreetMap location preview"
            loading="lazy"
            src={embedUrl(selected)}
          />
          <div className="map-list">
            {visible.slice(0, 12).map((item) => (
              <button
                key={`${item.recordType}-${item.id}`}
                className={`map-list-item ${selected.id === item.id ? 'is-selected' : ''}`}
                onClick={() => setSelectedId(item.id)}
              >
                <span
                  className={`map-dot ${item.recordType === 'Recovery opportunity' ? 'dot-opportunity' : ''}`}
                />
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {item.location} · {item.recordType}
                  </small>
                </span>
                <span className="map-item-status">
                  {item.status.replace(/([a-z])([A-Z])/g, '$1 $2')}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="state-box">No locations match those filters.</div>
      )}
    </section>
  );
}
