'use client';

export default function ProjectSummarySheet() {
  return (
    <div id="projectSummarySheet" className="sheet-modal" style={{ maxHeight: '85vh' }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Sheet Header */}
      <div className="sheet-header" style={{ paddingBottom: '12px' }}>
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
              </svg>
              <span>Project Summary</span>
            </h3>
            <p className="sheet-meta-desc">Executive overview and incubation metrics</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="projectSummarySheet" title="Close">&times;</button>
        </div>
      </div>

      {/* Scrollable Content Body */}
      <div id="projectSummaryContent" className="sheet-body-content no-scrollbar" style={{ paddingBottom: '28px' }}>
        {/* Injected dynamically by JS */}
        <div style={{ textAlign: 'center', padding: '30px', color: '#94A3B8' }}>
          Loading summary...
        </div>
      </div>
    </div>
  );
}
