'use client';

import { callWin } from './modalUtils';

export default function CardActionSheet() {
  return (
    <div id="cardActionSheet" className="bottom-popup-menu" style={{ display: 'none' }}>
      <div id="cardActionMenuProjectTitle" className="popup-menu-title">
        PROJECT
      </div>

      <div className="popup-menu-list">
        {/* 1. Assign mentor */}
        <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuAssignMentor')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <line x1="19" y1="8" x2="19" y2="14"></line>
            <line x1="22" y1="11" x2="16" y2="11"></line>
          </svg>
          <span>Assign mentor</span>
        </button>

        {/* 2. Add comment */}
        <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuAddNote')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span>Add comment</span>
        </button>

        {/* 3. Update project stage */}
        <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuUpdateStage')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
          </svg>
          <span>Update project stage</span>
        </button>

        <hr style={{ border: 'none', borderTop: '1px solid #F1F5F9', margin: '4px 0' }} />

        {/* 4. Archive project */}
        <button type="button" className="popup-menu-item danger" id="cardActionBtnArchive" onClick={() => callWin('actionMenuArchive')}>
          <svg id="cardActionBtnArchiveIcon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="21 8 21 21 3 21 3 8"></polyline>
            <rect x="1" y="3" width="22" height="5"></rect>
            <line x1="10" y1="12" x2="14" y2="12"></line>
          </svg>
          <span id="cardActionBtnArchiveText">Archive project</span>
        </button>
      </div>
    </div>
  );
}
