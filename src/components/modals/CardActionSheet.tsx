'use client';

import { callWin } from './modalUtils';

export default function CardActionSheet({
  isStudentUser = false,
  isFacultyUser = false,
}: {
  isStudentUser?: boolean;
  isFacultyUser?: boolean;
}) {
  return (
    <div id="cardActionSheet" className="bottom-popup-menu" style={{ display: 'none' }}>
      <div id="cardActionMenuProjectTitle" className="popup-menu-title">
        PROJECT
      </div>

      <div className="popup-menu-list">
        {isFacultyUser ? (
          <>
            {/* 1. Call Lead */}
            <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuCallLead')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
              <span>Call Lead</span>
            </button>

            {/* 2. Evaluation */}
            <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuOpenEvaluation')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4"></path>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
              </svg>
              <span>Evaluation</span>
            </button>

            {/* 3. Download Overview */}
            <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuDownloadDetails')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download Overview</span>
            </button>
          </>
        ) : isStudentUser ? (
          <>
            {/* 1. Download details */}
            <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuDownloadDetails')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download details</span>
            </button>

            {/* 2. Share */}
            <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuShareProject')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
              <span>Share</span>
            </button>

            {/* 3. Copy Project ID */}
            <button type="button" className="popup-menu-item" onClick={() => callWin('actionMenuCopyProjectId')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              <span>Copy Project ID</span>
            </button>
          </>
        ) : (
          <>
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
          </>
        )}
      </div>
    </div>
  );
}
