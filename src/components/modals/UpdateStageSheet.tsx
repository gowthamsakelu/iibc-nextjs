'use client';

import { callWin } from './modalUtils';

export default function UpdateStageSheet() {
  return (
    <div id="updateStageSheet" className="sheet-modal" style={{ maxHeight: '85vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Update Project Stage</h3>
            <p className="sheet-meta-desc">Select the new incubation workflow stage</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="updateStageSheet">&times;</button>
        </div>
      </div>

      <form id="stageUpdateForm" className="sheet-body-content no-scrollbar">
        <input type="hidden" id="stageUpdateProjectId" name="project_id" defaultValue="" />
        <input type="hidden" id="stageSelectInput" name="stage" defaultValue="Presentation" />

        {/* Stage Selection Options Grid / List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div className="stage-picker-item" data-stage="Applied" onClick={() => callWin('selectStagePickerItem', 'Applied')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="stage-badge blue">Applied</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>1. Initial Application</span>
            </div>
            <div className="stage-picker-check">✓</div>
          </div>

          <div className="stage-picker-item" data-stage="In Review" onClick={() => callWin('selectStagePickerItem', 'In Review')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="stage-badge amber">In Review</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>2. Committee Screening</span>
            </div>
            <div className="stage-picker-check">✓</div>
          </div>

          <div className="stage-picker-item selected" data-stage="Presentation" onClick={() => callWin('selectStagePickerItem', 'Presentation')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="stage-badge purple">Presentation</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>3. Pitch Session &amp; Rubric</span>
            </div>
            <div className="stage-picker-check">✓</div>
          </div>

          <div className="stage-picker-item" data-stage="Approved" onClick={() => callWin('selectStagePickerItem', 'Approved')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="stage-badge green">Approved</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>4. IIBC Head &amp; Chancellor Approval</span>
            </div>
            <div className="stage-picker-check">✓</div>
          </div>

          <div className="stage-picker-item" data-stage="Development" onClick={() => callWin('selectStagePickerItem', 'Development')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="stage-badge blue">Development</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>5. Lab Prototyping &amp; MVP</span>
            </div>
            <div className="stage-picker-check">✓</div>
          </div>

          <div className="stage-picker-item" data-stage="Incubation" onClick={() => callWin('selectStagePickerItem', 'Incubation')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="stage-badge indigo">Incubation</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>6. Official Incubatee Status</span>
            </div>
            <div className="stage-picker-check">✓</div>
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '14px' }}>
          <label className="form-label" htmlFor="stageRemarkInput">Timeline Remark / Meeting Decision Note</label>
          <input type="text" id="stageRemarkInput" name="remark" className="form-input" placeholder="e.g. Cleared for presentation before committee." />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '8px', paddingBottom: '20px' }}>
          <button type="button" className="btn-action-secondary" data-close-sheet="updateStageSheet" style={{ flex: 1, height: '44px' }}>
            Cancel
          </button>
          <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px' }}>
            Confirm Stage
          </button>
        </div>
      </form>
    </div>
  );
}
