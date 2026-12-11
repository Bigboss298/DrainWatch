import type { PropsWithChildren } from 'react';

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="state-box" role="status">
      <span className="spinner" />
      {label}
    </div>
  );
}
export function EmptyState({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <div className="state-box empty-state">
      <strong>{title}</strong>
      {children && <span>{children}</span>}
    </div>
  );
}
export function ErrorNotice({ children }: PropsWithChildren) {
  return (
    <div className="notice notice-error" role="alert">
      {children}
    </div>
  );
}
export function SuccessNotice({ children }: PropsWithChildren) {
  return (
    <div className="notice notice-success" role="status">
      {children}
    </div>
  );
}
