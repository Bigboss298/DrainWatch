import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { incidentApi } from '../services/incidentApi';
import { opportunityApi } from '../services/opportunityApi';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ErrorNotice, LoadingState } from '../components/ui/PageStates';

export function ReportDetailPage() {
  const id = Number(useParams().id);
  const query = useQuery({
    queryKey: ['incidents', 'public'],
    queryFn: incidentApi.list,
  });
  const report = query.data?.find((item) => item.id === id);
  if (query.isLoading)
    return (
      <section className="content-wrap page-section">
        <LoadingState label="Loading report…" />
      </section>
    );
  if (query.isError)
    return (
      <section className="content-wrap page-section">
        <ErrorNotice>{query.error.message}</ErrorNotice>
      </section>
    );
  if (!report)
    return (
      <section className="content-wrap page-section">
        <ErrorNotice>This report could not be found.</ErrorNotice>
        <Link to="/">Return home</Link>
      </section>
    );
  return (
    <section className="content-wrap page-section narrow">
      <Link className="back-link" to="/#activity">
        ← Back to community activity
      </Link>
      <article className="surface detail-panel">
        <div className="record-card-top">
          <span className="eyebrow">Environmental report</span>
          <StatusBadge status={report.status} />
        </div>
        <h1>{report.title}</h1>
        <p className="detail-location">{report.location}</p>
        <div className="detail-tags">
          <span className="chip">{report.category.replace(/([a-z])([A-Z])/g, '$1 $2')}</span>
          <span className="chip">Severity: {report.severity}</span>
          <time>{new Date(report.createdAtUtc).toLocaleString()}</time>
        </div>
        {report.imageUrl && (
          <img className="detail-image" src={report.imageUrl} alt="Resident submitted report" />
        )}
        <p className="detail-description">{report.description}</p>
        <div className="detail-map">
          <iframe
            title="Report location map"
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${report.longitude - 0.025}%2C${report.latitude - 0.025}%2C${report.longitude + 0.025}%2C${report.latitude + 0.025}&layer=mapnik&marker=${report.latitude}%2C${report.longitude}`}
          />
        </div>
      </article>
    </section>
  );
}

export function OpportunityDetailPage() {
  const id = Number(useParams().id);
  const user = useAuthStore((state) => state.user);
  const query = useQuery({
    queryKey: ['opportunities', 'public'],
    queryFn: opportunityApi.list,
  });
  const item = query.data?.find((opportunity) => opportunity.id === id);
  if (query.isLoading)
    return (
      <section className="content-wrap page-section">
        <LoadingState label="Loading recovery opportunity…" />
      </section>
    );
  if (query.isError)
    return (
      <section className="content-wrap page-section">
        <ErrorNotice>{query.error.message}</ErrorNotice>
      </section>
    );
  if (!item)
    return (
      <section className="content-wrap page-section">
        <ErrorNotice>This opportunity could not be found.</ErrorNotice>
        <Link to="/">Return home</Link>
      </section>
    );
  return (
    <section className="content-wrap page-section narrow">
      <Link className="back-link" to="/#activity">
        ← Back to community activity
      </Link>
      <article className="surface detail-panel">
        <div className="record-card-top">
          <span className="eyebrow">Recovery opportunity</span>
          <StatusBadge status={item.status} />
        </div>
        <h1>{item.title}</h1>
        <p className="detail-location">{item.location}</p>
        <div className="detail-tags">
          <span className="chip">Priority: {item.priority}</span>
          <span className="chip">Materials: {item.materials}</span>
        </div>
        {item.imageUrl && (
          <img className="detail-image" src={item.imageUrl} alt="Image of recovery location" />
        )}
        <p className="detail-description">{item.description}</p>
        <div className="detail-map">
          <iframe
            title="Recovery location map"
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${item.longitude - 0.025}%2C${item.latitude - 0.025}%2C${item.longitude + 0.025}%2C${item.latitude + 0.025}&layer=mapnik&marker=${item.latitude}%2C${item.longitude}`}
          />
        </div>
        {item.status === 'Published' &&
          (user?.role === 'Agency' ? (
            <Link className="button button-primary" to="/workspace">
              Open agency workspace
            </Link>
          ) : !user ? (
            <Link className="button button-primary" to="/login">
              Sign in
            </Link>
          ) : (
            <p className="muted">Published work is available to approved recovery agencies.</p>
          ))}
      </article>
    </section>
  );
}
