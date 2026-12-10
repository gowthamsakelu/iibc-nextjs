'use client';

import { callWin } from './modalUtils';

export default function TeamMemberActionSheet({ isStudentUser = false }: { isStudentUser?: boolean }) {
  return (
    <div id="teamMemberActionSheet" className="bottom-popup-menu" style={{ zIndex: 1050 }}>
      <div style={{ padding: '2px 6px 8px 6px', borderBottom: '1px solid #F1F5F9', marginBottom: '4px' }}>
        <div id="teamMemberActionTitle" className="popup-menu-title" style={{ padding: 0, border: 'none', margin: 0, fontSize: '11px' }}>
          PRIYA SHARMA
        </div>
        <div id="teamMemberActionSubtitle" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Frontend &amp; UI/UX Designer
        </div>
      </div>

      <div className="popup-menu-list">
        {/* 1. Assign as Project Lead */}
        <button type="button" id="btnTeamActionMakeLead" className="popup-menu-item" onClick={() => callWin('actionTeamMakeLead')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          <span>Assign as Project Lead</span>
        </button>

        {/* Current Lead Indicator (When member is already lead) */}
        <div id="teamActionCurrentLeadBadge" className="popup-menu-item" style={{ color: '#7B1113', background: '#FDF2F2', cursor: 'default', display: 'none' }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <span style={{ fontWeight: 700 }}>Current Project Lead</span>
        </div>

        {/* 2. Edit Member Details */}
        <button type="button" className="popup-menu-item" onClick={() => callWin('actionTeamOpenEdit')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
          <span>Edit Member Details</span>
        </button>

        {!isStudentUser && (
          <>
            {/* 3. Send Email */}
            <a id="btnTeamActionEmail" href="#" className="popup-menu-item" style={{ textDecoration: 'none' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <span id="teamActionEmailText">Send Email</span>
            </a>

            {/* 4. Call Phone */}
            <a id="btnTeamActionPhone" href="#" className="popup-menu-item" style={{ textDecoration: 'none' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
              <span id="teamActionPhoneText">Call Member</span>
            </a>
          </>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid #F1F5F9', margin: '3px 0' }} />

        {/* 5. Remove from Team */}
        <button type="button" id="btnTeamActionRemove" className="popup-menu-item danger" onClick={() => callWin('actionTeamRemove')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
          <span>Remove from Team</span>
        </button>
      </div>
    </div>
  );
}
