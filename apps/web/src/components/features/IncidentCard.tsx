import { Link } from 'react-router-dom';
import type { Incident } from '../../types/api';
import { StatusBadge } from '../ui/StatusBadge';

export function IncidentCard({ incident }: { incident: Incident }) {
  return (
    <Link className="record-card" to={`/reports/${incident.id}`}>
      <div className="record-card-top">
        <span className="record-kind">{incident.category.replace(/([a-z])([A-Z])/g, '$1 $2')}</span>
        <StatusBadge status={incident.status} />
      </div>
      <h3>{incident.title}</h3>
      <p>{incident.location}</p>
      <small>{new Date(incident.createdAtUtc).toLocaleDateString()}</small>
    </Link>
  );
}
