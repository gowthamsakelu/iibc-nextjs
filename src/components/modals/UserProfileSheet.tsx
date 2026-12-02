'use client';

import { ModalUser } from './modalUtils';

export interface UserProfileSheetProps {
  user?: ModalUser | null;
}

export default function UserProfileSheet({ user }: UserProfileSheetProps) {
  const avatarInitials = user?.avatar_initials || 'IA';
  const name = user?.name || 'IIBC Administrator';
  const userId = user?.user_id || 'IIBC_admin';
  const role = user?.role || 'System Administrator';
  const email = user?.email || 'admin@iibc.ac.in';
  const roleLower = role.toLowerCase().trim();
  const canEvaluate =
    roleLower === 'faculty' ||
    roleLower === 'mentor' ||
    roleLower === 'admin' ||
    roleLower === 'manager' ||
    roleLower === 'super admin' ||
    roleLower === 'super administrator';

  return (
    <div id="userProfileSheet" className="sheet-modal" style={{ maxHeight: '60vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Officer Profile</h3>
            <p className="sheet-meta-desc">Incubation center credentials &amp; active role</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="userProfileSheet">&times;</button>
        </div>
      </div>

      <div className="sheet-body-content no-scrollbar" style={{ textAlign: 'center', paddingTop: '10px' }}>
        <div className="user-avatar-circle" style={{ width: '58px', height: '58px', fontSize: '22px', margin: '0 auto 12px auto', boxShadow: '0 4px 14px rgba(123, 17, 19, 0.35)' }}>
          {avatarInitials}
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>{name}</h3>
        <p style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>User ID: <strong style={{ color: '#0F172A' }}>{userId}</strong></p>
        <span className="stage-badge green" style={{ marginTop: '6px', fontSize: '11px' }}>{role}</span>
        <p style={{ fontSize: '12.5px', color: '#64748B', marginTop: '6px', fontWeight: 600 }}>{email}</p>

        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '24px' }}>
          <div style={{ padding: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', fontSize: '12.5px', color: '#475569', textAlign: 'left' }}>
            <div><strong>Campus:</strong> IIBC Innovation &amp; Incubation Park</div>
            <div style={{ marginTop: '2px' }}><strong>Logged In As:</strong> {userId}</div>
            <div style={{ marginTop: '2px' }}><strong>Session Status:</strong> Active &amp; Authenticated</div>
          </div>

          <a href="/logout" className="btn-secondary-large" style={{ height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#DC2626', border: '1.5px solid #FCA5A5', background: '#FEF2F2', textDecoration: 'none', borderRadius: '12px', fontWeight: 700, fontSize: '13.5px', marginTop: '6px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sign Out (Log Out)
          </a>

          <button type="button" className="btn-primary-large" data-close-sheet="userProfileSheet" style={{ height: '44px', marginTop: '4px' }}>
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}
