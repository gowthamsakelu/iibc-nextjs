import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div className="empty-state" style={{ maxWidth: 420, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 24, padding: '40px 28px', textAlign: 'center', boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)' }}>
        <div className="empty-state-icon" style={{ background: '#FDF2F2', color: '#7B1113', margin: '0 auto 16px', width: 56, height: 56, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>404</h1>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1E293B', margin: '0 0 8px' }}>Page Not Found</h2>
        <p style={{ fontSize: 13.5, color: '#64748B', margin: '0 0 20px' }}>The page you requested does not exist in the IIBC Incubation CRM.</p>
        <Link href="/projects" className="btn-primary-full" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 'auto', padding: '0 24px', height: 42, borderRadius: 12, background: '#7B1113', color: '#FFFFFF', fontWeight: 700, textDecoration: 'none' }}>
          Back to Projects
        </Link>
      </div>
    </div>
  );
}
