'use client';

import { callWin } from './modalUtils';

export default function AdminChatSheet() {
  return (
    <div id="adminChatSheet" className="sheet-modal" style={{ height: '90vh', maxHeight: '94vh', borderRadius: '20px 20px 0 0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="sheet-handle-bar" style={{ flexShrink: 0 }}></div>

      {/* Header Section */}
      <div className="admin-chat-header" style={{ flexShrink: 0 }}>
        <div className="admin-chat-header-main">
          <div className="admin-chat-title-wrap">
            <div className="admin-chat-title-row">
              <span className="admin-chat-icon-badge">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              </span>
              <h3 className="admin-chat-title">Admin Discussion</h3>
              <span className="admin-chat-live-badge">
                <span className="pulse-dot"></span>
                Admin Direct
              </span>
            </div>
            <p className="admin-chat-subtitle">Direct discussion between admins linked to specific startup projects</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <button
              type="button"
              id="adminBroadcastAnnouncementBtn"
              onClick={() => {
                callWin('closeAdminChatSheet');
                setTimeout(() => {
                  const win = window as unknown as { openAnnouncementsPanel?: (compose?: boolean) => void };
                  win.openAnnouncementsPanel?.(true);
                }, 120);
              }}
              title="Draft student-wide announcement (requires Admin approval)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#FEF2F2',
                color: '#7A1C1C',
                border: '1px solid #FECACA',
                borderRadius: '9px',
                padding: '6px 11px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
              <span>Broadcast Announcement</span>
            </button>
            <button type="button" className="sheet-close-btn" data-close-sheet="adminChatSheet" onClick={() => callWin('closeAdminChatSheet')} style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#F1F5F9', color: '#475569', border: 'none', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>&times;</button>
          </div>
        </div>

        {/* 2 Selection Controls: 1) Admin Colleague, 2) Target Project */}
        <div className="admin-chat-controls-card">
          {/* 1. Select Admin Colleague */}
          <div className="admin-ctrl-group">
            <span className="admin-ctrl-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
              <span>Discuss With Admin</span>
            </span>
            <div className="admin-peers-scroll" id="adminPeerPillsContainer">
              {/* Populated dynamically via JS */}
            </div>
          </div>

          {/* 2. Select Project to discuss */}
          <div className="admin-ctrl-group" style={{ marginTop: '8px' }}>
            <span className="admin-ctrl-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
              <span>Selected Project Context</span>
            </span>
            <div className="admin-proj-select-wrap">
              <select id="adminChatProjectSelect" className="admin-proj-select" onChange={(e) => callWin('handleAdminChatProjectChange', e.target.value)}>
                {/* Populated dynamically via JS */}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Active Project Topic Indicator Banner */}
      <div className="admin-chat-topic-banner" id="adminChatTopicBanner" style={{ flexShrink: 0 }}>
        <div className="topic-left">
          <span className="topic-indicator-dot"></span>
          <span className="topic-label">PROJECT:</span>
          <span className="topic-project-title" id="adminChatTopicTitle">EcoCharge AI - Smart EV Fleet Management</span>
        </div>
        <span className="topic-stage-pill" id="adminChatTopicStage">Approved</span>
      </div>

      {/* Chat Messages Scroll Container */}
      <div className="admin-chat-messages-container scrollable" id="adminChatMessagesContainer" style={{ display: 'block', flex: '1 1 0', minHeight: 0, overflowY: 'auto', padding: '14px 16px', touchAction: 'pan-y', WebkitOverflowScrolling: 'touch', background: '#F8FAFC' }}>
        {/* Loading state */}
        <div id="adminChatLoadingState" style={{ textAlign: 'center', padding: '30px 10px', color: '#94A3B8', fontSize: '13px' }}>
          <span>Loading discussion thread...</span>
        </div>
        {/* Messages container */}
        <div id="adminChatThreadBody" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}></div>
      </div>

      {/* Bottom Composer Bar */}
      <div className="admin-chat-composer" style={{ flexShrink: 0 }}>
        {/* Recording Mode Banner */}
        <div id="adminChatRecordingBanner" className="chat-recording-banner" style={{ display: 'none' }}>
          <div className="rec-pulsing-badge">
            <span className="rec-red-dot"></span>
            <span className="rec-label">Recording Voice Note</span>
          </div>
          <span className="rec-timer-digits" id="adminChatRecordTimer">0:00</span>
          <div className="rec-actions">
            <button type="button" className="btn-rec-discard" onClick={() => callWin('cancelAdminChatVoiceRecording')}>Discard</button>
            <button type="button" className="btn-rec-finish" onClick={() => callWin('stopAndSendAdminChatVoiceRecording')}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Send Voice</span>
            </button>
          </div>
        </div>

        {/* Normal Input Box (with Audio Mic & Send) */}
        <div id="adminChatNormalRow" className="chat-input-row">
          {/* Audio / Mic Option Button */}
          <button type="button" className="btn-chat-audio" id="btnAdminChatVoiceRecord" onClick={() => callWin('startAdminChatVoiceRecording')} title="Record Voice / Audio Note" aria-label="Record Audio">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
              <line x1="12" y1="19" x2="12" y2="23"></line>
              <line x1="8" y1="23" x2="16" y2="23"></line>
            </svg>
          </button>

          {/* Text Input */}
          <input type="text" id="adminChatMessageInput" className="chat-text-input" placeholder="Discuss this project or add notes..." onKeyDown={(e) => callWin('handleAdminChatInputKeydown', e)} autoComplete="off" />

          {/* Send Button */}
          <button type="button" className="btn-chat-submit" id="btnAdminChatSendMsg" onClick={() => callWin('sendAdminChatMessage')} title="Send Message" aria-label="Send">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
