import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { RecoveryOpportunity } from '../../types/api';
import { StatusBadge } from '../ui/StatusBadge';

export function OpportunityCard({
  opportunity,
  action,
}: {
  opportunity: RecoveryOpportunity;
  action?: ReactNode;
}) {
  return (
    <article className="record-card">
      <div className="record-card-top">
        <span className="record-kind">Recovery opportunity</span>
        <StatusBadge status={opportunity.status} />
      </div>
      <Link className="record-title-link" to={`/opportunities/${opportunity.id}`}>
        <h3>{opportunity.title}</h3>
      </Link>
      <p>{opportunity.location}</p>
      <p className="record-detail">
        {opportunity.materials} · Priority {opportunity.priority}
      </p>
      <div className="record-actions">
        {action}
        <Link className="text-link" to={`/opportunities/${opportunity.id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
