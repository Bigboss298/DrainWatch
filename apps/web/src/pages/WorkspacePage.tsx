import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { incidentApi } from '../services/incidentApi';
import { opportunityApi } from '../services/opportunityApi';
import { agencyApi } from '../services/agencyApi';
import { impactApi } from '../services/impactApi';
import type { Incident, RecoveryOpportunity } from '../types/api';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorNotice, LoadingState, SuccessNotice } from '../components/ui/PageStates';
import { OpportunityCard } from '../components/features/OpportunityCard';
import { EvidenceForm } from '../components/features/EvidenceForm';
import { TextField, TextAreaField } from '../components/ui/TextField';
import { errorMessage } from '../utils/errors';

export function WorkspacePage() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <section className="content-wrap page-section workspace-page">
      <div className="workspace-heading">
        <div>
          <span className="eyebrow">
            {user.role === 'Admin' ? 'Platform administrator' : user.role} workspace
          </span>
          <h1>Good to see you, {user.name.split(' ')[0]}.</h1>
          <p>Manage the latest activity in your DrainWatch workspace.</p>
        </div>
        <span className="user-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
      </div>
      {notice && <SuccessNotice>{notice}</SuccessNotice>}
      {user.role === 'Resident' ? (
        <ResidentWorkspace />
      ) : user.role === 'Agency' ? (
        <AgencyWorkspace />
      ) : (
        <CoordinatorWorkspace />
      )}
    </section>
  );
}

function ResidentWorkspace() {
  const reports = useQuery({
    queryKey: ['incidents', 'mine'],
    queryFn: incidentApi.mine,
  });
  const impact = useQuery({ queryKey: ['impact'], queryFn: impactApi.summary });
  if (reports.isLoading || impact.isLoading) return <LoadingState label="Loading your reports…" />;
  if (reports.isError || impact.isError)
    return <ErrorNotice>{reports.error?.message || impact.error?.message}</ErrorNotice>;
  if (!reports.data || !impact.data) return <LoadingState label="Loading your reports…" />;
  return (
    <>
      <div className="metric-grid">
        {[
          ['Your reports', reports.data.length],
          ['Community reports', impact.data.totalIncidents],
          ['Verified cleanups', impact.data.completedCleanups],
          ['Open incidents', impact.data.openIncidents],
        ].map(([label, value]) => (
          <div className="metric-card" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="section-row workspace-section-title">
        <div>
          <h2>Your reports</h2>
          <p>Follow coordinator review and local response.</p>
        </div>
        <Link className="button button-primary" to="/report">
          New report +
        </Link>
      </div>
      {reports.data.length ? (
        <div className="record-grid">
          {reports.data.map((report) => (
            <article className="record-card" key={report.id}>
              <div className="record-card-top">
                <span className="record-kind">
                  {report.category.replace(/([a-z])([A-Z])/g, '$1 $2')}
                </span>
                <StatusBadge status={report.status} />
              </div>
              <Link className="record-title-link" to={`/reports/${report.id}`}>
                <h3>{report.title}</h3>
              </Link>
              <p>{report.location}</p>
              <small>{new Date(report.createdAtUtc).toLocaleDateString()}</small>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="You have not submitted a report yet.">
          <Link to="/report">Create your first community report.</Link>
        </EmptyState>
      )}
    </>
  );
}

function CoordinatorWorkspace() {
  const [tab, setTab] = useState<'reports' | 'recovery' | 'agencies'>('reports');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [severity, setSeverity] = useState('All');
  const cache = useQueryClient();
  const incidents = useQuery({
    queryKey: ['incidents', 'public'],
    queryFn: incidentApi.list,
  });
  const opportunities = useQuery({
    queryKey: ['opportunities', 'public'],
    queryFn: opportunityApi.list,
  });
  const agencies = useQuery({
    queryKey: ['agencies'],
    queryFn: agencyApi.list,
  });
  const refresh = () =>
    Promise.all([
      cache.invalidateQueries({ queryKey: ['incidents'] }),
      cache.invalidateQueries({ queryKey: ['opportunities'] }),
      cache.invalidateQueries({ queryKey: ['agencies'] }),
      cache.invalidateQueries({ queryKey: ['impact'] }),
    ]);
  const run = useMutation({
    mutationFn: async (action: () => Promise<unknown>) => action(),
    onSuccess: refresh,
  });
  const [actionError, setActionError] = useState('');
  const [createFor, setCreateFor] = useState<number | null>(null);
  const allReports = incidents.data || [];
  const filtered = allReports.filter(
    (item) =>
      (!query || `${item.title} ${item.location}`.toLowerCase().includes(query.toLowerCase())) &&
      (status === 'All' || item.status === status) &&
      (category === 'All' || item.category === category) &&
      (severity === 'All' || item.severity === severity),
  );
  if (incidents.isLoading || opportunities.isLoading || agencies.isLoading)
    return <LoadingState label="Loading coordinator workspace…" />;
  if (incidents.isError || opportunities.isError || agencies.isError)
    return (
      <ErrorNotice>
        {incidents.error?.message || opportunities.error?.message || agencies.error?.message}
      </ErrorNotice>
    );
  if (!incidents.data || !opportunities.data || !agencies.data)
    return <LoadingState label="Loading coordinator workspace…" />;
  const act = async (operation: () => Promise<unknown>) => {
    setActionError('');
    try {
      await run.mutateAsync(operation);
    } catch (error) {
      setActionError(errorMessage(error));
    }
  };
  return (
    <>
      <div className="metric-grid">
        {[
          ['All reports', allReports.length],
          [
            'Waiting review',
            allReports.filter((x) => ['Submitted', 'UnderReview'].includes(x.status)).length,
          ],
          ['Pending agencies', agencies.data.filter((x) => x.status === 'Pending').length],
          [
            'Cleanup verification',
            opportunities.data.filter((x) => x.status === 'AwaitingVerification').length,
          ],
        ].map(([label, value]) => (
          <div className="metric-card" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {actionError && <ErrorNotice>{actionError}</ErrorNotice>}
      <div className="tabs" role="tablist">
        <button
          className={tab === 'reports' ? 'tab active' : 'tab'}
          onClick={() => setTab('reports')}
        >
          Reports
        </button>
        <button
          className={tab === 'recovery' ? 'tab active' : 'tab'}
          onClick={() => setTab('recovery')}
        >
          Recovery work
        </button>
        <button
          className={tab === 'agencies' ? 'tab active' : 'tab'}
          onClick={() => setTab('agencies')}
        >
          Agencies
        </button>
      </div>
      {tab === 'reports' && (
        <section className="surface workspace-panel">
          <div className="section-row">
            <div>
              <h2>Incident reports</h2>
              <p>Search, filter, and review community reports.</p>
            </div>
          </div>
          <div className="filter-bar">
            <input
              aria-label="Search reports"
              placeholder="Search title or location"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>All</option>
              <option value="IllegalDumping">Illegal dumping</option>
              <option value="BlockedDrainage">Blocked drainage</option>
              <option value="Flooding">Flooding</option>
              <option value="Other">Other</option>
            </select>
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>All</option>
              {[...new Set(allReports.map((x) => x.status))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              aria-label="Filter by severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
            >
              <option>All</option>
              {[...new Set(allReports.map((x) => x.severity))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          {filtered.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Report</th>
                    <th>Category / severity</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/reports/${item.id}`}>
                          <strong>{item.title}</strong>
                        </Link>
                        <small>{new Date(item.createdAtUtc).toLocaleDateString()}</small>
                        {item.imageUrl && (
                          <a
                            className="table-link"
                            href={item.imageUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open photo
                          </a>
                        )}
                      </td>
                      <td>
                        {item.category}
                        <small>{item.severity}</small>
                      </td>
                      <td>{item.location}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div className="table-actions">
                          {['Submitted', 'UnderReview'].includes(item.status) && (
                            <>
                              <Button
                                disabled={run.isPending}
                                onClick={() =>
                                  act(() =>
                                    incidentApi.updateStatus(
                                      item.id,
                                      'Verified',
                                      'Coordinator verified report',
                                    ),
                                  )
                                }
                              >
                                Verify
                              </Button>
                              <Button
                                variant="danger"
                                disabled={run.isPending}
                                onClick={() =>
                                  act(() =>
                                    incidentApi.updateStatus(
                                      item.id,
                                      'Rejected',
                                      'Rejected by coordinator',
                                    ),
                                  )
                                }
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {item.category === 'IllegalDumping' && item.status === 'Verified' && (
                            <Button variant="secondary" onClick={() => setCreateFor(item.id)}>
                              Create recovery
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No reports match those filters." />
          )}
          {createFor && (
            <OpportunityCreateForm
              incident={allReports.find((x) => x.id === createFor)!}
              onCancel={() => setCreateFor(null)}
              onCreated={() => {
                setCreateFor(null);
                void refresh();
              }}
            />
          )}
        </section>
      )}
      {tab === 'recovery' && (
        <div className="stack-list">
          {opportunities.data.map((item) => (
            <CoordinatorOpportunity
              key={item.id}
              item={item}
              agencies={agencies.data}
              onAction={act}
              busy={run.isPending}
            />
          ))}
          {!opportunities.data.length && <EmptyState title="No recovery opportunities yet." />}
        </div>
      )}
      {tab === 'agencies' && (
        <section className="surface workspace-panel">
          <h2>Agency applications</h2>
          <div className="record-grid">
            {agencies.data.map((agency) => (
              <article className="record-card" key={agency.id}>
                <div className="record-card-top">
                  <span className="record-kind">Recovery partner</span>
                  <StatusBadge status={agency.status} />
                </div>
                <h3>{agency.organisationName}</h3>
                <p>
                  {agency.contactPerson} · {agency.phone}
                </p>
                <p>{agency.address}</p>
                <p className="record-detail">Materials: {agency.materials}</p>
                {agency.status === 'Pending' && (
                  <div className="record-actions">
                    <Button
                      onClick={() => act(() => agencyApi.updateStatus(agency.id, 'Approved'))}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => act(() => agencyApi.updateStatus(agency.id, 'Rejected'))}
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
          {!agencies.data.length && <EmptyState title="No agency applications." />}
        </section>
      )}
    </>
  );
}

function OpportunityCreateForm({
  incident,
  onCancel,
  onCreated,
}: {
  incident: Incident;
  onCancel: () => void;
  onCreated: () => void;
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await incidentApi.createOpportunity(incident.id, {
        title: String(data.get('title')),
        description: String(data.get('description')),
        materials: String(data.get('materials')),
        priority: String(data.get('priority')),
      });
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };
  return (
    <form className="inline-form form-stack" onSubmit={submit}>
      <div className="section-row">
        <h3>Create a recovery opportunity</h3>
        <button type="button" className="icon-close" onClick={onCancel} aria-label="Close">
          ×
        </button>
      </div>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      <TextField label="Opportunity title" name="title" defaultValue={incident.title} required />
      <TextAreaField
        label="Description"
        name="description"
        defaultValue="Clear and recover recyclable material from this verified site."
        rows={3}
        required
      />
      <div className="form-grid">
        <TextField
          label="Supported materials"
          name="materials"
          defaultValue="Plastic, Metal"
          required
        />
        <label className="field">
          Priority
          <select name="priority" defaultValue="Medium">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </select>
        </label>
      </div>
      <Button disabled={busy}>{busy ? 'Publishing…' : 'Publish opportunity'}</Button>
    </form>
  );
}

function CoordinatorOpportunity({
  item,
  agencies,
  onAction,
  busy,
}: {
  item: RecoveryOpportunity;
  agencies: { id: number; organisationName: string; status: string }[];
  onAction: (fn: () => Promise<unknown>) => Promise<void>;
  busy: boolean;
}) {
  const [agencyId, setAgencyId] = useState(agencies.find((x) => x.status === 'Approved')?.id || 0);
  const approved = agencies.filter((x) => x.status === 'Approved');
  return (
    <article className="surface recovery-row">
      <div className="recovery-row-info">
        <Link className="record-title-link" to={`/opportunities/${item.id}`}>
          <h3>{item.title}</h3>
        </Link>
        <p>
          {item.location} · {item.materials}
        </p>
        {item.agencyName && <p>Assigned to {item.agencyName}</p>}
        <StatusBadge status={item.status} />
      </div>
      <div className="recovery-row-actions">
        {item.status === 'Published' && approved.length > 0 && (
          <div className="assign-controls">
            <select
              aria-label="Choose approved agency"
              value={agencyId}
              onChange={(e) => setAgencyId(Number(e.target.value))}
            >
              {approved.map((agency) => (
                <option key={agency.id} value={agency.id}>
                  {agency.organisationName}
                </option>
              ))}
            </select>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => onAction(() => opportunityApi.assign(item.id, agencyId))}
            >
              Assign
            </Button>
          </div>
        )}
        {item.status === 'AwaitingVerification' && (
          <Button disabled={busy} onClick={() => onAction(() => opportunityApi.verify(item.id))}>
            Verify cleanup
          </Button>
        )}
      </div>
    </article>
  );
}

function AgencyWorkspace() {
  const [tab, setTab] = useState<'available' | 'active' | 'history'>('available');
  const [search, setSearch] = useState('');
  const [material, setMaterial] = useState('All');
  const [evidenceFor, setEvidenceFor] = useState<number | null>(null);
  const [error, setError] = useState('');
  const cache = useQueryClient();
  const profile = useQuery({
    queryKey: ['agency', 'mine'],
    queryFn: agencyApi.mine,
  });
  const work = useQuery({
    queryKey: ['opportunities', 'mine'],
    queryFn: opportunityApi.mine,
  });
  const all = useQuery({
    queryKey: ['opportunities', 'public'],
    queryFn: opportunityApi.list,
  });
  const run = useMutation({
    mutationFn: async ({ action, id }: { action: 'accept' | 'start'; id: number }) =>
      action === 'accept' ? opportunityApi.accept(id) : opportunityApi.start(id),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['opportunities'] }),
  });
  if (profile.isLoading || work.isLoading || all.isLoading)
    return <LoadingState label="Loading agency workspace…" />;
  if (profile.isError || work.isError || all.isError)
    return (
      <ErrorNotice>
        {profile.error?.message || work.error?.message || all.error?.message}
      </ErrorNotice>
    );
  if (!profile.data || !work.data || !all.data)
    return <LoadingState label="Loading agency workspace…" />;
  const assignments = work.data;
  const available = all.data.filter((x) => x.status === 'Published');
  const active = assignments.filter((x) => x.status !== 'Completed');
  const history = assignments.filter((x) => x.status === 'Completed');
  const filtered = available.filter(
    (x) =>
      (!search || `${x.title} ${x.location}`.toLowerCase().includes(search.toLowerCase())) &&
      (material === 'All' || x.materials.toLowerCase().includes(material.toLowerCase())),
  );
  const act = async (kind: 'accept' | 'start', id: number) => {
    setError('');
    try {
      await run.mutateAsync({ action: kind, id });
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  const list = tab === 'available' ? filtered : tab === 'active' ? active : history;
  return (
    <>
      <div
        className={`notice ${profile.data.status === 'Approved' ? 'notice-success' : 'notice-warn'}`}
      >
        Agency status: <strong>{profile.data.status}</strong>.{' '}
        {profile.data.status === 'Approved'
          ? 'You can accept published recovery work.'
          : 'A coordinator must approve the organisation before it can accept work.'}
      </div>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      <div className="tabs">
        <button
          className={tab === 'available' ? 'tab active' : 'tab'}
          onClick={() => setTab('available')}
        >
          Available work ({available.length})
        </button>
        <button
          className={tab === 'active' ? 'tab active' : 'tab'}
          onClick={() => setTab('active')}
        >
          Active assignments ({active.length})
        </button>
        <button
          className={tab === 'history' ? 'tab active' : 'tab'}
          onClick={() => setTab('history')}
        >
          Recovery history ({history.length})
        </button>
      </div>
      {tab === 'available' && (
        <div className="filter-bar">
          <input
            aria-label="Search opportunities"
            placeholder="Search by location or title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filter by material"
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
          >
            <option>All</option>
            {['Plastic', 'Metal', 'Paper', 'Glass', 'Electronic waste', 'Textile'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      )}
      {tab === 'active' && evidenceFor && (
        <EvidenceForm
          opportunityId={evidenceFor}
          onCancel={() => setEvidenceFor(null)}
          onComplete={() => {
            setEvidenceFor(null);
            void cache.invalidateQueries({ queryKey: ['opportunities'] });
          }}
        />
      )}
      {list.length ? (
        <div className="record-grid">
          {list.map((item) => {
            const action =
              tab === 'available' ? (
                profile.data.status === 'Approved' ? (
                  <Button disabled={run.isPending} onClick={() => void act('accept', item.id)}>
                    Accept work
                  </Button>
                ) : (
                  <span className="muted">Approval required to accept work</span>
                )
              ) : item.status === 'Assigned' ? (
                <Button disabled={run.isPending} onClick={() => void act('start', item.id)}>
                  Start cleanup
                </Button>
              ) : item.status === 'InProgress' ? (
                <Button variant="secondary" onClick={() => setEvidenceFor(item.id)}>
                  Submit evidence
                </Button>
              ) : undefined;
            return <OpportunityCard key={item.id} opportunity={item} action={action} />;
          })}
        </div>
      ) : (
        <EmptyState
          title={
            tab === 'available'
              ? 'No opportunities match those filters.'
              : tab === 'active'
                ? 'No active assignments.'
                : 'No completed cleanups yet.'
          }
        />
      )}
    </>
  );
}
