import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { impactApi } from '../services/impactApi';
import { opportunityApi } from '../services/opportunityApi';
import { LoadingState, EmptyState, ErrorNotice } from '../components/ui/PageStates';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SectionHeading } from '../components/ui/SectionHeading';

export function ImpactPage() {
  const summary = useQuery({
    queryKey: ['impact'],
    queryFn: impactApi.summary,
  });
  const work = useQuery({
    queryKey: ['opportunities', 'public'],
    queryFn: opportunityApi.list,
  });
  if (summary.isLoading || work.isLoading)
    return (
      <section className="content-wrap page-section">
        <LoadingState label="Loading verified impact…" />
      </section>
    );
  if (summary.isError || work.isError)
    return (
      <section className="content-wrap page-section">
        <ErrorNotice>{summary.error?.message || work.error?.message}</ErrorNotice>
      </section>
    );
  if (!summary.data || !work.data)
    return (
      <section className="content-wrap page-section">
        <LoadingState label="Loading verified impact…" />
      </section>
    );
  const impact = summary.data;
  const completed = work.data.filter((item) => item.status === 'Completed');
  return (
    <section className="content-wrap page-section impact-page">
      <SectionHeading eyebrow="Public impact" title="Progress confirmed by coordinators">
        These figures come from DrainWatch records. Recovered material totals include completed,
        coordinator-verified cleanups only.
      </SectionHeading>
      <div className="metric-grid impact-metrics">
        {[
          ['Environmental reports', impact.totalIncidents],
          ['Open incidents', impact.openIncidents],
          ['Verified reports', impact.verifiedIncidents],
          ['Resolved reports', impact.resolvedIncidents],
          ['Available cleanups', impact.availableOpportunities],
          ['Verified cleanups', impact.completedCleanups],
        ].map(([label, value]) => (
          <article className="metric-card" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="impact-columns">
        <section className="surface">
          <div className="section-row">
            <div>
              <span className="eyebrow">Confirmed by material</span>
              <h2>Recovered materials</h2>
            </div>
          </div>
          {impact.recoveredMaterials.length ? (
            <div className="material-totals">
              {impact.recoveredMaterials.map((row) => (
                <div className="material-total" key={`${row.category}-${row.unit}`}>
                  <span>{row.category}</span>
                  <strong>
                    {row.quantity.toLocaleString()} <small>{row.unit}</small>
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No verified recovery records yet." />
          )}
        </section>
        <section className="surface">
          <div className="section-row">
            <div>
              <span className="eyebrow">Coordinator verified</span>
              <h2>Completed interventions</h2>
            </div>
          </div>
          {completed.length ? (
            <div className="stack-list">
              {completed.map((item) => (
                <Link
                  className="impact-intervention"
                  key={item.id}
                  to={`/opportunities/${item.id}`}
                >
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.location}</small>
                  </span>
                  <StatusBadge status={item.status} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No completed interventions yet." />
          )}
        </section>
      </div>
    </section>
  );
}
