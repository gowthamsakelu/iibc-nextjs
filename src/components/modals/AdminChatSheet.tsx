'use client';

import { callWin } from './modalUtils';

export default function AdminChatSheet() {
  return (
    <div id="adminChatSheet" className="sheet-modal" style={{ height: '90vh', maxHeight: '94vh', borderRadius: '20px 20px 0 0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="sheet-handle-bar" style={{ flexShrink: 0 }}></div>

      {/* Super Admin Top Mode Switcher: [ Chat ] | [ Announcement ] (Hidden for non-SuperAdmin) */}
      <div id="saTopModeHeader" style={{ display: 'none', alignItems: 'center', gap: '10px', padding: '14px 18px 10px', borderBottom: '1px solid #E2E8F0', background: '#F8FAFC', flexShrink: 0 }}>
        <div id="saTopModeTabs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', flex: 1 }}>
          <button
            type="button"
            id="saTabBtnChat"
            className="sa-mode-tab-btn"
            onClick={() => callWin('switchSuperAdminMainTab', 'chat')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span>Chat</span>
          </button>

          <button
            type="button"
            id="saTabBtnAnnouncement"
            className="sa-mode-tab-btn is-active"
            onClick={() => callWin('switchSuperAdminMainTab', 'announcement')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11l18-5v12L3 14v-3z"></path>
              <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>
            </svg>
            <span>Announcement</span>
          </button>
        </div>

        <button
          type="button"
          className="sheet-close-btn"
          data-close-sheet="adminChatSheet"
          onClick={() => callWin('closeAdminChatSheet')}
          style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#FFFFFF', color: '#475569', border: '1px solid #E2E8F0', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
        >
          &times;
        </button>
      </div>

      {/* Super Admin 2-Column Split Workspace */}
      <div id="saSplitWorkspace" style={{ display: 'none', flex: '1 1 0', minHeight: 0, padding: '14px 18px', gap: '14px', background: '#F8FAFC' }}>
        {/* Left Sidebar: Channels (in Announcement tab) or Directory (in Chat tab) */}
        <aside id="saSplitSidebar" style={{ width: '285px', flexShrink: 0, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 14px', borderBottom: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div id="saSidebarHeading" style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
              <span>Announcement Channels (4)</span>
            </div>
          </div>

          <div id="saSidebarList" className="scrollable" style={{ flex: 1, overflowY: 'auto', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {/* Populated dynamically by admin-chat.js */}
          </div>
        </aside>

        {/* Right Main Pane: Either Announcement Broadcast Feed OR Personal Chat */}
        <section id="saSplitMainPane" style={{ flex: 1, minWidth: 0, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Announcement Right View */}
          <div id="saAnnouncementRightView" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#FEE2E2', color: '#7A1C1C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                </div>
                <div style={{ minWidth: 0 }}>
                  <h4 id="saChannelHeaderTitle" style={{ margin: 0, fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
                    Admin and Staff — Announcements
                  </h4>
                  <p id="saChannelHeaderSub" style={{ margin: '1px 0 0', fontSize: '12px', color: '#64748B' }}>
                    Broadcast to Admin and Staff
                  </p>
                </div>
              </div>
              <span id="saChannelMemberBadge" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#F8FAFC', fontSize: '12px', fontWeight: 600, color: '#334155', whiteSpace: 'nowrap' }}>
                0 Members
              </span>
            </div>

            <div id="saAnnouncementFeed" className="scrollable" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px', background: '#FFFFFF' }}>
              {/* Populated dynamically */}
            </div>

            {/* Bottom Broadcast Composer Bar */}
            <div style={{ padding: '10px 14px 12px', borderTop: '1px solid #F1F5F9', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '7px' }}>
              <div id="saAnnounceFeedback" style={{ display: 'none', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  id="saAnnounceTitleInput"
                  maxLength={180}
                  placeholder="Headline (e.g., Project Review Meeting)"
                  style={{ flex: '1 1 200px', padding: '7px 11px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', background: '#F8FAFC' }}
                />
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#475569', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <input type="checkbox" id="saAnnounceImportantCheck" defaultChecked />
                  <span>Important</span>
                </label>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #CBD5E1', borderRadius: '999px', padding: '4px 6px 4px 14px', background: '#FFFFFF' }}>
                <input
                  type="text"
                  id="saAnnounceBodyInput"
                  placeholder="Write an announcement..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      callWin('submitSuperAdminAnnouncement');
                    }
                  }}
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: '13px', color: '#0F172A', background: 'transparent' }}
                />
                <button
                  type="button"
                  id="saAnnounceSubmitBtn"
                  onClick={() => callWin('submitSuperAdminAnnouncement')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#7A1C1C',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '7px 16px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                  <span>Broadcast</span>
                </button>
              </div>
            </div>
          </div>

          {/* Personal Chat Right View Host (Moved here in Super Admin Chat tab) */}
          <div id="saChatRightHost" style={{ display: 'none', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div id="saChatEmptyPrompt" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px', color: '#64748B', textAlign: 'center' }}>
              <strong style={{ fontSize: '14px', color: '#0F172A', marginBottom: '4px' }}>Select a member to start chatting</strong>
              <span style={{ fontSize: '12.5px' }}>Click any profile from the left directory to open a personal chat.</span>
            </div>
          </div>
        </section>
      </div>

      {/* Standard Non-SuperAdmin Header & Controls (Preserved for regular Admins) */}
      <div className="admin-chat-header" id="standardAdminChatHeader" style={{ flexShrink: 0 }}>
        <div className="admin-chat-header-main" style={{ gap: '10px', flexWrap: 'wrap' }}>
          <div className="admin-chat-title-wrap" style={{ minWidth: 0, flex: '1 1 220px' }}>
            <div className="admin-chat-title-row">
              <span className="admin-chat-icon-badge">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              </span>
              <h3 className="admin-chat-title" id="adminChatMainTitle">Admin Discussion</h3>
            </div>
            <p className="admin-chat-subtitle" id="adminChatHeaderSubtitle">Direct discussion between admins linked to specific startup projects</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <button type="button" className="sheet-close-btn" data-close-sheet="adminChatSheet" onClick={() => callWin('closeAdminChatSheet')} style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#F1F5F9', color: '#475569', border: 'none', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>&times;</button>
          </div>
        </div>

        {/* Selection Controls */}
        <div className="admin-chat-controls-card">
          <div className="admin-ctrl-group" style={{ minWidth: 0, width: '100%' }}>
            <div className="admin-peers-scroll" id="adminPeerPillsContainer">
              {/* Populated dynamically via JS */}
            </div>
          </div>

          <div className="admin-ctrl-group" id="adminChatProjectCtrlGroup" style={{ marginTop: '8px' }}>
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

      {/* Active Chat / Project Header Banner */}
      <div className="admin-chat-topic-banner" id="adminChatTopicBanner" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'nowrap', background: '#FFFFFF', borderBottom: '1px solid #F1F5F9', padding: '10px 16px' }}>
        <div className="topic-left" id="saSelectedPeerHeader" style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
          {/* Clean Img-1 style Avatar + Online dot + Name + Online */}
          <div id="saChatHeaderAvatarWrap" style={{ position: 'relative', width: '38px', height: '38px', flexShrink: 0, display: 'none' }}>
            <div id="saChatHeaderAvatarInner" style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: '#FCE7F3', color: '#7A1C1C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px' }}>AB</div>
            <span style={{ position: 'absolute', bottom: '0px', right: '0px', width: '10px', height: '10px', borderRadius: '50%', background: '#10B981', border: '2px solid #FFFFFF' }}></span>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="topic-indicator-dot" id="adminChatTopicDot"></span>
              <span className="topic-label" id="adminChatTopicPrefix">PROJECT:</span>
              <span className="topic-project-title" id="adminChatTopicTitle" style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>EcoCharge AI - Smart EV Fleet Management</span>
            </div>
            <span id="saChatHeaderOnlineText" style={{ display: 'none', fontSize: '12px', color: '#64748B', fontWeight: 500 }}>Online</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <select
            id="saBannerProjectSelect"
            className="admin-proj-select"
            onChange={(e) => callWin('handleAdminChatProjectChange', e.target.value)}
            style={{
              display: 'none',
              height: '32px',
              padding: '2px 26px 2px 10px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
              width: '215px',
              maxWidth: '220px',
            }}
          >
            {/* Populated dynamically via JS */}
          </select>
          <span className="topic-stage-pill" id="adminChatTopicStage">Approved</span>
        </div>
      </div>

      {/* Chat Messages Scroll Container */}
      <div className="admin-chat-messages-container scrollable" id="adminChatMessagesContainer" style={{ display: 'block', flex: '1 1 0', minHeight: 0, overflowY: 'auto', padding: '14px 16px', touchAction: 'pan-y', WebkitOverflowScrolling: 'touch', background: '#F8FAFC' }}>
        <div id="adminChatLoadingState" style={{ textAlign: 'center', padding: '30px 10px', color: '#94A3B8', fontSize: '13px' }}>
          <span>Loading discussion thread...</span>
        </div>
        <div id="adminChatThreadBody" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}></div>
      </div>

      {/* Bottom Composer Bar */}
      <div className="admin-chat-composer" id="adminChatComposerBar" style={{ flexShrink: 0 }}>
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

        <div id="adminChatNormalRow" className="chat-input-row">
          <button type="button" className="btn-chat-audio" id="btnAdminChatVoiceRecord" onClick={() => callWin('startAdminChatVoiceRecording')} title="Record Voice / Audio Note" aria-label="Record Audio">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
              <line x1="12" y1="19" x2="12" y2="23"></line>
              <line x1="8" y1="23" x2="16" y2="23"></line>
            </svg>
          </button>
          <input type="text" id="adminChatMessageInput" className="chat-text-input" placeholder="Discuss this project or add notes..." onKeyDown={(e) => callWin('handleAdminChatInputKeydown', e)} autoComplete="off" />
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
