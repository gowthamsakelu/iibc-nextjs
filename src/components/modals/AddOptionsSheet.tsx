'use client';

import { callWin } from './modalUtils';

export default function AddOptionsSheet({ isAdminUser = false }: { isAdminUser?: boolean }) {
  return (
    <div id="addProjectOptionsSheet" className="sheet-modal" style={{ maxHeight: '44vh', paddingBottom: '18px' }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Header */}
      <div className="sheet-header" style={{ paddingBottom: '10px', borderBottom: '1px solid #F1F5F9' }}>
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>New Project Registration</h3>
            <p className="sheet-meta-desc" style={{ marginTop: '3px', fontSize: '11.5px', color: '#64748B' }}>Choose how you want to add or receive startup proposals</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="addProjectOptionsSheet" title="Close" style={{ width: '28px', height: '28px', fontSize: '18px' }}>&times;</button>
        </div>
      </div>

      {/* Body: Two Streamlined Compact Options */}
      <div className="sheet-body-content no-scrollbar" style={{ paddingTop: '10px', paddingBottom: '8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>

          {/* Option 1: Add Project by Own */}
          <div className="action-option-card" onClick={() => callWin('selectAddProjectChoice', 'manual')} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '11px 13px', display: 'flex', alignItems: 'center', gap: '11px', cursor: 'pointer', transition: 'all 0.15s ease', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)' }}>
            {/* Crisp Vector Icon Box */}
            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </div>

            {/* Text Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Add Project by Own</div>
            </div>

            {/* Subtle Navigation Chevron */}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </div>

          {/* Option 2: Generate Link & Share (Admin only) */}
          {isAdminUser && (
          <div className="action-option-card" onClick={() => callWin('selectAddProjectChoice', 'link')} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '11px 13px', display: 'flex', alignItems: 'center', gap: '11px', cursor: 'pointer', transition: 'all 0.15s ease', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)' }}>
            {/* Crisp Vector Icon Box */}
            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: '#F0FDF4', border: '1px solid #BBF7D0', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
            </div>

            {/* Text Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Generate Link &amp; Share</div>
            </div>

            {/* Subtle Navigation Chevron */}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </div>
          )}

        </div>
      </div>
    </div>
  );
}
