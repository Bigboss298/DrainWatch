import { Link } from 'react-router-dom';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link className={`brand ${compact ? 'brand-compact' : ''}`} to="/" aria-label="DrainWatch home">
      <span className="brand-mark">D</span>
      <span className="brand-name">
        drain<span>watch</span>
        {!compact && <small>REPORT. RECOVER. RESTORE.</small>}
      </span>
    </Link>
  );
}
