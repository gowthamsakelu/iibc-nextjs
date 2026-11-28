'use client';

export default function DeleteConfirmSheet() {
  return (
    <div id="deleteConfirmSheet" className="sheet-modal" style={{ maxHeight: '50vh' }}>
      <div className="sheet-handle-bar"></div>

      <div style={{ padding: '20px 24px 28px 24px', textAlign: 'center' }}>
        <div style={{ width: '52px', height: '52px', backgroundColor: '#FEE2E2', color: '#EF4444', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px auto' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </div>

        <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>Delete Startup Project?</h3>
        <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '22px', lineHeight: 1.45 }}>
          Are you sure you want to remove this project? This will permanently erase its evaluation criteria, scores, and timeline records.
        </p>

        <form id="deleteConfirmForm">
          <input type="hidden" id="deleteProjectIdInput" defaultValue="" />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn-action-secondary" data-close-sheet="deleteConfirmSheet" style={{ flex: 1, height: '44px' }}>
              Cancel
            </button>
            <button type="submit" className="btn-primary-large" style={{ flex: 1, height: '44px', backgroundColor: '#EF4444' }}>
              Yes, Delete
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
