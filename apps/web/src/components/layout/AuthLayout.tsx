import type { PropsWithChildren } from 'react';
import { Brand } from './Brand';

export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: PropsWithChildren<{ eyebrow: string; title: string; description: string }>) {
  return (
    <section className="auth-page">
      <div className="auth-aside">
        <Brand />
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="auth-aside-note">Local reports. Coordinated recovery. Verified impact.</div>
      </div>
      <div className="auth-main">
        <div className="auth-card">{children}</div>
      </div>
    </section>
  );
}
