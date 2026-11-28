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
            <option value="Dr. R. K. Sen" data-role="Faculty Mentor" data-email="rk.sen@university.ac.in" data-domain="Cloud Computing & AI Systems">Dr. R. K. Sen • Professor, CSE (AI &amp; Cloud Systems)</option>
            <option value="Prof. Meera Iyer" data-role="Industry Mentor" data-email="meera.iyer@advisory.io" data-domain="Product Management & UX">Prof. Meera Iyer • Industry Mentor (Product &amp; UX)</option>
            <option value="Dr. Arvind Kumar" data-role="Faculty Mentor" data-email="arvind.k@university.ac.in" data-domain="Hardware & IoT Systems">Dr. Arvind Kumar • Associate Dean (IoT &amp; Hardware)</option>
            <option value="Sanjay Singhania" data-role="Startup Advisor" data-email="sanjay@ventures.in" data-domain="Business Model & Go-To-Market">Sanjay Singhania • Angel Investor (Strategy &amp; GTM)</option>
            <option value="Dr. Kavita Nair" data-role="Biotech Mentor" data-email="kavita.nair@healthlab.org" data-domain="Healthcare & Life Sciences">Dr. Kavita Nair • Lead Mentor (Biotech &amp; Healthcare)</option>
            <option value="Shri Sunil Rane Sir" data-role="Founder Sir" data-email="sunil.rane@iibc.ac.in" data-domain="Executive Strategy & Incubation">Shri Sunil Rane Sir • Founder Sir</option>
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

        {/* Mentorship Focus Domain */}
        <div className="form-group">
          <label className="form-label" htmlFor="assignMentorDomain">Mentorship Focus Domain *</label>
          <select id="assignMentorDomain" className="form-select" required>
            <option value="AI & Technical Architecture">AI &amp; Technical Architecture</option>
            <option value="Product-Market Fit & Business Strategy">Product-Market Fit &amp; Business Strategy</option>
            <option value="Fundraising, Grants & Investor Pitch">Fundraising, Grants &amp; Investor Pitch</option>
            <option value="Patent, IPR & Regulatory Compliance">Patent, IPR &amp; Regulatory Compliance</option>
            <option value="Hardware Prototyping & Lab Testing">Hardware Prototyping &amp; Lab Testing</option>
          </select>
        </div>

        {/* Mentorship Cadence */}
        <div className="form-group">
          <label className="form-label" htmlFor="assignMentorCadence">Guidance Frequency</label>
          <select id="assignMentorCadence" className="form-select">
            <option value="Weekly Mentorship Sessions">Weekly Mentorship Sessions</option>
            <option value="Bi-Weekly Progress Reviews">Bi-Weekly Progress Reviews</option>
            <option value="Monthly Milestone Evaluation">Monthly Milestone Evaluation</option>
            <option value="Ad-hoc On-Demand Consultation">Ad-hoc On-Demand Consultation</option>
          </select>
        </div>

        {/* Instructions / Notes */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" htmlFor="assignMentorNotes" style={{ marginBottom: 0 }}>Guidance Objectives &amp; Notes</label>
            <div className="voice-note-ctrl" data-target="assignMentorNotes">
              <select className="voice-lang-select" title="Voice Language" aria-label="Voice Language">
                <option value="en">EN</option>
                <option value="hi">HI</option>
              </select>
              <button type="button" className="btn-voice-mic" title="Voice to text" aria-label="Voice to text">
                <svg className="mic-icon-idle" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                  <line x1="12" y1="19" x2="12" y2="23"></line>
                  <line x1="8" y1="23" x2="16" y2="23"></line>
                </svg>
                <span className="voice-btn-label">Voice</span>
              </button>
            </div>
          </div>
          <textarea id="assignMentorNotes" className="form-textarea" rows={2} placeholder="Key deliverables, prototype review milestones, or supervision requirements..."></textarea>
          <div className="voice-status-feedback" id="assignMentorNotes-voice-status" style={{ display: 'none' }}></div>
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
