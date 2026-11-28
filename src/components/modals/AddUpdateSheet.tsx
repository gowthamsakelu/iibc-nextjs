'use client';

export default function AddUpdateSheet() {
  return (
    <div id="addUpdateSheet" className="sheet-modal" style={{ maxHeight: '85vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Post Timeline Note</h3>
            <p className="sheet-meta-desc">Log milestone updates, review feedback, or committee minutes</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="addUpdateSheet">&times;</button>
        </div>
      </div>

      <form id="addUpdateForm" className="sheet-body-content no-scrollbar">
        <input type="hidden" id="addUpdateProjectId" name="project_id" defaultValue="" />

        <div className="form-group">
          <label className="form-label" htmlFor="addUpdateTitle">Update Title *</label>
          <input type="text" id="addUpdateTitle" name="title" className="form-input" placeholder="e.g. Pitch Deck Review Completed" required />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="addUpdateType">Category</label>
            <select id="addUpdateType" name="type" className="form-select">
              <option value="Approvals">Approvals</option>
              <option value="Comments">Comments</option>
              <option value="Changes">Changes</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="addUpdateIcon">Icon Type</label>
            <select id="addUpdateIcon" name="icon_type" className="form-select">
              <option value="check">Checkmark (Approved / Suitable)</option>
              <option value="users">Group / Class Teacher / Team</option>
              <option value="mentor">Faculty Guide / Mentor</option>
              <option value="forward">Forward / Shifted to Core PF</option>
              <option value="award">Panel Marks / Award</option>
              <option value="refresh">Corrections / Feedback Rework</option>
              <option value="crown">Founder Sir Review</option>
              <option value="rocket">Incubation Track / Pre &amp; Post</option>
              <option value="cross">Not Approved / Rejected</option>
              <option value="screen">Presentation Screen</option>
              <option value="document">Document / PDF</option>
              <option value="building">Chancellor / Office</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="addUpdateColor">Accent Color</label>
          <select id="addUpdateColor" name="color" className="form-select">
            <option value="green">Green (Approved / Suitable for Incubation)</option>
            <option value="blue">Blue (Group Formation / Team / Panel)</option>
            <option value="purple">Purple (Faculty Guide / Mentor)</option>
            <option value="teal">Teal (Shifted to Core PF Team)</option>
            <option value="amber">Amber (Corrections / Needs Revision / Rework)</option>
            <option value="indigo">Indigo (Founder Sir Review)</option>
            <option value="red">Red (Not Approved / Rejected)</option>
            <option value="sky">Sky Blue (Submission / Document)</option>
          </select>
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" htmlFor="addUpdateDesc" style={{ marginBottom: 0 }}>Remarks &amp; Details</label>
            <div className="voice-note-ctrl" data-target="addUpdateDesc">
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
          <textarea id="addUpdateDesc" name="description" className="form-textarea" placeholder="Provide context, committee observations, or next required action..."></textarea>
          <div className="voice-status-feedback" id="addUpdateDesc-voice-status" style={{ display: 'none' }}></div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '8px', paddingBottom: '20px' }}>
          <button type="button" className="btn-action-secondary" data-close-sheet="addUpdateSheet" style={{ flex: 1, height: '44px' }}>
            Cancel
          </button>
          <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px' }}>
            Post Update
          </button>
        </div>
      </form>
    </div>
  );
}
