'use client';

export default function ScheduleMeetingSheet() {
  return (
    <div id="scheduleMeetingSheet" className="sheet-modal" style={{ maxHeight: '85vh' }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Sheet Header */}
      <div className="sheet-header" style={{ paddingBottom: '12px' }}>
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>Schedule Meeting</span>
            </h3>
            <p className="sheet-meta-desc">Assign pitch review, mentorship session, or progress check-in</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="scheduleMeetingSheet" title="Close">&times;</button>
        </div>
      </div>

      {/* Form Container */}
      <form id="scheduleMeetingForm" className="sheet-body-content no-scrollbar" style={{ paddingBottom: '28px' }}>
        <input type="hidden" id="scheduleMeetingProjectIds" defaultValue="" />

        {/* Selected Project Banner */}
        <div id="scheduleMeetingProjectBanner" style={{ background: '#FDF2F2', border: '1px solid #FECDD3', borderRadius: '12px', padding: '10px 14px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#7B1113', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#7B1113', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Selected Project</div>
            <div id="scheduleMeetingProjectName" style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>LayerFlow</div>
          </div>
        </div>

        {/* Meeting Type */}
        <div className="form-group">
          <label className="form-label" htmlFor="scheduleMeetingType">Meeting Type *</label>
          <select id="scheduleMeetingType" className="form-select" required>
            <option value="Pitch Session & Committee Review">Pitch Session &amp; Committee Review</option>
            <option value="Mentorship & Guidance Session">Mentorship &amp; Guidance Session</option>
            <option value="Technical Architecture Review">Technical Architecture Review</option>
            <option value="Quarterly Incubation Milestone Review">Quarterly Incubation Milestone Review</option>
            <option value="Grant & Seed Funding Evaluation">Grant &amp; Seed Funding Evaluation</option>
          </select>
        </div>

        {/* Date & Time Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="scheduleMeetingDate">Date *</label>
            <input type="date" id="scheduleMeetingDate" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="scheduleMeetingTime">Time *</label>
            <input type="time" id="scheduleMeetingTime" className="form-input" defaultValue="11:00" required />
          </div>
        </div>

        {/* Venue / Platform */}
        <div className="form-group">
          <label className="form-label" htmlFor="scheduleMeetingVenue">Venue / Mode *</label>
          <select id="scheduleMeetingVenue" className="form-select" required>
            <option value="Incubation Boardroom A (Main Campus)">Incubation Boardroom A (Main Campus)</option>
            <option value="Innovation Hub Demo Hall (B-Wing)">Innovation Hub Demo Hall (B-Wing)</option>
            <option value="Faculty Advisory Lounge">Faculty Advisory Lounge</option>
            <option value="Virtual Google Meet / Zoom">Virtual Google Meet / Zoom</option>
          </select>
        </div>

        {/* Attendees */}
        <div className="form-group">
          <label className="form-label" htmlFor="scheduleMeetingAttendees">Reviewers &amp; Attendees</label>
          <select id="scheduleMeetingAttendees" className="form-select">
            <option value="IIBC Review Committee & Head">IIBC Review Committee &amp; Head</option>
            <option value="Faculty Mentorship Board">Faculty Mentorship Board</option>
            <option value="Industry Advisory Panel">Industry Advisory Panel</option>
            <option value="Student Core Team & Mentors">Student Core Team &amp; Mentors</option>
          </select>
        </div>

        {/* Agenda Notes */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" htmlFor="scheduleMeetingNotes" style={{ marginBottom: 0 }}>Agenda / Notes</label>
            <div className="voice-note-ctrl" data-target="scheduleMeetingNotes">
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
          <textarea id="scheduleMeetingNotes" className="form-textarea" rows={2} placeholder="Key agenda items, rubric evaluation focus, or prototype demo notes..."></textarea>
          <div className="voice-status-feedback" id="scheduleMeetingNotes-voice-status" style={{ display: 'none' }}></div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          <button type="button" className="btn-action-secondary" data-close-sheet="scheduleMeetingSheet" style={{ flex: 1, height: '44px' }}>
            Cancel
          </button>
          <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px', backgroundColor: '#7B1113', borderColor: '#7B1113' }}>
            Confirm Slot
          </button>
        </div>
      </form>
    </div>
  );
}
