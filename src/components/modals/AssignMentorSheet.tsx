'use client';

import { callWin } from './modalUtils';

export default function AssignMentorSheet() {
  return (
    <div id="assignMentorSheet" className="sheet-modal" style={{ maxHeight: '85vh' }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Sheet Header */}
      <div className="sheet-header" style={{ paddingBottom: '12px' }}>
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <polyline points="17 11 19 13 23 9"></polyline>
              </svg>
              <span>Assign Mentor</span>
            </h3>
            <p className="sheet-meta-desc">Connect startup with faculty or industry specialist</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="assignMentorSheet" title="Close">&times;</button>
        </div>
      </div>

      {/* Form Container */}
      <form id="assignMentorForm" className="sheet-body-content no-scrollbar" style={{ paddingBottom: '28px' }}>
        <input type="hidden" id="assignMentorProjectIds" defaultValue="" />

        {/* Selected Project Banner */}
        <div id="assignMentorProjectBanner" style={{ background: '#FDF2F2', border: '1px solid #FECDD3', borderRadius: '12px', padding: '10px 14px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#7B1113', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#7B1113', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Selected Project</div>
            <div id="assignMentorProjectName" style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>LayerFlow</div>
          </div>
        </div>

        {/* Select Mentor */}
        <div className="form-group">
          <label className="form-label" htmlFor="assignMentorSelect">Choose Mentor *</label>
          <select id="assignMentorSelect" className="form-select" onChange={(e) => callWin('toggleCustomMentorFields', e.target.value)} required>
            <option value="">Select a faculty mentor...</option>
            <option value="__custom__">+ Add Custom Mentor...</option>
          </select>
        </div>

        {/* Custom Mentor Fields (Hidden unless "+ Add Custom Mentor..." is chosen) */}
        <div id="customMentorContainer" style={{ display: 'none', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '12px', marginBottom: '14px' }}>
          <div className="form-group" style={{ marginBottom: '10px' }}>
            <label className="form-label" htmlFor="customMentorName">Mentor Full Name *</label>
            <input type="text" id="customMentorName" className="form-input" placeholder="e.g. Dr. Rajesh Verma" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="customMentorRole">Designation / Role</label>
              <input type="text" id="customMentorRole" className="form-input" placeholder="e.g. Faculty Mentor" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="customMentorEmail">Email Address</label>
              <input type="email" id="customMentorEmail" className="form-input" placeholder="e.g. mentor@univ.edu" />
            </div>
          </div>
        </div>

        {/* Instructions / Notes */}
        <div className="form-group">
          <label className="form-label" htmlFor="assignMentorNotes" style={{ marginBottom: '4px' }}>Mentorship Objectives &amp; Notes</label>
          <textarea id="assignMentorNotes" className="form-textarea" rows={3} placeholder="Key deliverables, prototype review milestones, or supervision requirements..."></textarea>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          <button type="button" className="btn-action-secondary" data-close-sheet="assignMentorSheet" style={{ flex: 1, height: '44px' }}>
            Cancel
          </button>
          <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px', backgroundColor: '#7B1113', borderColor: '#7B1113' }}>
            Confirm Assignment
          </button>
        </div>
      </form>
    </div>
  );
}
