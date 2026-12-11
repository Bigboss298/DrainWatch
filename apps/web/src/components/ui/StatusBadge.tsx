export function StatusBadge({ status }: { status: string }) {
  const tone = ['Rejected', 'Suspended', 'Cancelled'].includes(status)
    ? 'danger'
    : ['Submitted', 'Pending', 'UnderReview', 'AwaitingVerification'].includes(status)
      ? 'pending'
      : ['Completed', 'Approved', 'Verified', 'Resolved'].includes(status)
        ? 'success'
        : 'neutral';
  return (
    <span className={`status-badge status-${tone}`}>
      {status.replace(/([a-z])([A-Z])/g, '$1 $2')}
    </span>
  );
}
