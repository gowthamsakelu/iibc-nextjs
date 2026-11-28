'use client';

export default function RegistrationSubmissionsSheet() {
  return (
    <div id="registrationSubmissionsSheet" className="sheet-modal" style={{ maxHeight: '88vh', zIndex: 1060 }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Header */}
      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#7C3AED' }}>📋</span>
              <span>Received Student Submissions</span>
            </h3>
            <p id="regSubmissionsMetaDesc" className="sheet-meta-desc">External student projects registered via public link</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="registrationSubmissionsSheet" title="Close">&times;</button>
        </div>
      </div>

      {/* Sheet Content */}
      <div className="sheet-body-content no-scrollbar" style={{ paddingBottom: '24px' }}>
        {/* Submissions List Container */}
        <div id="linkSubmissionsListContainer" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ textAlign: 'center', padding: '24px', color: '#64748B' }}>
            Loading submissions...
          </div>
        </div>
      </div>
    </div>
  );
}
