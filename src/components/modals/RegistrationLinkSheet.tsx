'use client';

import { callWin } from './modalUtils';

export default function RegistrationLinkSheet() {
  return (
    <div id="registrationLinkSheet" className="sheet-modal" style={{ maxHeight: '88vh', zIndex: 1055 }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Header */}
      <div className="sheet-header">
        <div className="sheet-header-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '7px', background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#64748B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                </svg>
              </span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Generate Link &amp; Share</span>
            </h3>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="registrationLinkSheet" title="Close" aria-label="Close" style={{ flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      {/* Sheet Content */}
      <div className="sheet-body-content no-scrollbar" style={{ paddingBottom: '30px' }}>

        {/* Active Link Live Card Container */}
        <div id="activeLinkCardContainer" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '16px', marginBottom: '14px', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span id="activeLinkStatusDot" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
              <span id="activeLinkHeaderTag" style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Registration Link</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {/* Active and Pause Interactive Clickable Pills */}
              <button type="button" id="btnLinkStatusActive" onClick={() => callWin('setCampaignActiveStatus', true)} style={{ fontSize: '11px', fontWeight: 700, color: '#15803D', background: '#DCFCE7', border: '1px solid #86EFAC', padding: '2.5px 12px', borderRadius: '9999px', cursor: 'pointer', transition: 'all 0.15s ease', outline: 'none' }}>
                Active
              </button>
              <button type="button" id="btnLinkStatusPause" onClick={() => callWin('setCampaignActiveStatus', false)} style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', background: '#FFFFFF', border: '1px solid #CBD5E1', padding: '2.5px 12px', borderRadius: '9999px', cursor: 'pointer', transition: 'all 0.15s ease', outline: 'none' }}>
                Pause
              </button>
            </div>
          </div>

          <div id="activeLinkTitle" style={{ fontSize: '14.5px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
            IIBC Incubation Cohort 2024-25 • Student Project Registration
          </div>
          <div id="activeLinkDeadline" style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Deadline: Open (No deadline set)
          </div>

          {/* Public Link Box with Copy Button */}
          <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '7px 10px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <input type="text" id="activeLinkUrlInput" readOnly defaultValue="" style={{ flex: 1, border: 'none', background: 'transparent', fontSize: '12px', fontFamily: 'monospace', color: '#1E293B', outline: 'none', textOverflow: 'ellipsis' }} />
            <button type="button" onClick={() => callWin('copyRegistrationLinkToClipboard')} style={{ background: '#7B1113', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              <span>Copy</span>
            </button>
          </div>

          {/* Small Share Icons Row (WhatsApp, Email & Share) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', padding: '7px 10px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>Share link to students:</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {/* Small WhatsApp Icon Button */}
              <button type="button" onClick={() => callWin('shareOnWhatsApp')} title="Share link on WhatsApp" style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#25D366', color: '#FFFFFF', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 4px rgba(37, 211, 102, 0.25)' }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.043.073.043.419-.101.824z" />
                </svg>
              </button>

              {/* Small Email Icon Button */}
              <button type="button" onClick={() => callWin('shareOnEmail')} title="Share link via Email" style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#7B1113', color: '#FFFFFF', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 4px rgba(123, 17, 19, 0.25)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </button>

              {/* Small More Share Icon Button */}
              <button type="button" onClick={() => callWin('shareRegistrationLink')} title="More Share Options" style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
              </button>
            </div>
          </div>

          {/* Two Action Buttons: 1 for Preview Form, 1 for View Submissions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {/* Button 1: Preview Form */}
            <a id="btnPreviewPublicForm" href="#" target="_blank" rel="noopener noreferrer" className="btn-action-secondary" style={{ height: '38px', fontSize: '12px', fontWeight: 700, justifyContent: 'center', gap: '6px', textDecoration: 'none', borderRadius: '8px', background: '#FFFFFF', border: '1px solid #CBD5E1', color: '#1E293B', display: 'inline-flex', alignItems: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              <span>Preview Form ↗</span>
            </a>

            {/* Button 2: View Submissions */}
            <button type="button" onClick={() => callWin('openLinkSubmissionsSheet')} id="btnOpenLinkSubmissions" className="btn-action-primary" style={{ height: '38px', fontSize: '12px', fontWeight: 700, justifyContent: 'center', gap: '6px', borderRadius: '8px', background: '#7B1113', color: '#FFFFFF', border: 'none', display: 'inline-flex', alignItems: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
              <span id="btnSubmissionsCountLabel">View Submissions (0)</span>
            </button>
          </div>
        </div>

        {/* Toggle Form to Create New / Edit Settings */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>Registration Link Settings</span>
          <button type="button" onClick={() => callWin('toggleNewCampaignForm')} id="btnToggleNewCampaign" style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 700, color: '#7B1113', cursor: 'pointer', padding: 0 }}>
            + Create New Campaign
          </button>
        </div>

        {/* Campaign Configuration Form (Create / Edit) */}
        <form id="campaignConfigForm" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '16px' }}>
          <input type="hidden" id="configLinkId" defaultValue="" />

          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label className="form-label" htmlFor="configTitle">Campaign / Form Title *</label>
            <input type="text" id="configTitle" className="form-input" placeholder="e.g. Incubation Cohort 2024-25 Registration" required />
          </div>

          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label className="form-label" htmlFor="configInstructions">Instructions for Students</label>
            <textarea id="configInstructions" className="form-textarea" rows={2} placeholder="Guidelines, requirements, or details shown to applicants..."></textarea>
          </div>

          {/* Submission Deadline with Custom Calendar & Time Picker (Image 3 Fix) */}
          <div className="form-group" style={{ position: 'relative', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
              <label className="form-label" style={{ margin: 0, fontSize: '12.5px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>Submission Deadline</span>
              </label>
              <button type="button" onClick={(e) => callWin('clearCustomDeadline', e)} id="btnClearDeadline" style={{ display: 'none', background: 'none', border: 'none', fontSize: '11px', fontWeight: 700, color: '#EF4444', cursor: 'pointer', padding: 0 }}>
                Clear (Open)
              </button>
            </div>

            {/* Custom Trigger Display Box */}
            <div id="customDeadlineTrigger" onClick={(e) => callWin('toggleCustomDatePicker', e)} style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 0.15s ease', userSelect: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span id="customDeadlineDisplayText" style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  No deadline set (Open)
                </span>
              </div>
              <svg id="customDeadlineChevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.5" style={{ transition: 'transform 0.2s' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>

            {/* Hidden input storing ISO datetime string */}
            <input type="hidden" id="configDeadline" defaultValue="" />

            {/* Custom Popover Calendar & Time Picker */}
            <div id="customDatePickerPopup" style={{ display: 'none', position: 'absolute', left: 0, right: 0, top: 'calc(100% + 6px)', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '14px', padding: '14px', boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.15), 0 8px 10px -6px rgba(15, 23, 42, 0.05)', zIndex: 1060 }}>

              {/* Quick Presets */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Presets:</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button type="button" onClick={() => callWin('applyDeadlinePreset', 7)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10.5px', fontWeight: 700, padding: '2.5px 7px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.15s ease' }}>+7 Days</button>
                  <button type="button" onClick={() => callWin('applyDeadlinePreset', 15)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10.5px', fontWeight: 700, padding: '2.5px 7px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.15s ease' }}>+15 Days</button>
                  <button type="button" onClick={() => callWin('applyDeadlinePreset', 30)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10.5px', fontWeight: 700, padding: '2.5px 7px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.15s ease' }}>+30 Days</button>
                  <button type="button" onClick={(e) => callWin('clearCustomDeadline', e)} style={{ background: '#F1F5F9', border: '1px solid #E2E8F0', color: '#64748B', fontSize: '10.5px', fontWeight: 700, padding: '2.5px 7px', borderRadius: '6px', cursor: 'pointer' }}>Open</button>
                </div>
              </div>

              {/* Month Navigation Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <button type="button" onClick={() => callWin('navigateCustomCalendarMonth', -1)} style={{ width: '28px', height: '28px', borderRadius: '7px', background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </button>
                <span id="calendarCurrentMonthLabel" style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                  January 2027
                </span>
                <button type="button" onClick={() => callWin('navigateCustomCalendarMonth', 1)} style={{ width: '28px', height: '28px', borderRadius: '7px', background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>
              </div>

              {/* Weekdays Header */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>SU</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>MO</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>TU</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>WE</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>TH</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>FR</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>SA</span>
              </div>

              {/* Days Grid (Rendered dynamically) */}
              <div id="calendarDaysGrid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px', marginBottom: '12px' }}></div>

              {/* Time Selector Row */}
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '10px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <span>Time of Deadline:</span>
                  </span>
                  <div style={{ display: 'flex', gap: '3px' }}>
                    <button type="button" onClick={() => callWin('setQuickTime', 23, 59)} style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '5px', cursor: 'pointer' }}>11:59 PM</button>
                    <button type="button" onClick={() => callWin('setQuickTime', 17, 0)} style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '5px', cursor: 'pointer' }}>05:00 PM</button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  {/* Hour Select */}
                  <select id="calHourSelect" onChange={() => callWin('handleTimeChange')} style={{ padding: '5px 8px', borderRadius: '7px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 700, background: '#FFFFFF', color: '#0F172A', outline: 'none' }}>
                    <option value="01">01</option><option value="02">02</option><option value="03">03</option><option value="04">04</option><option value="05">05</option><option value="06">06</option><option value="07">07</option><option value="08">08</option><option value="09">09</option><option value="10">10</option><option value="11">11</option><option value="12">12</option>
                  </select>
                  <span style={{ fontWeight: 800, color: '#64748B' }}>:</span>
                  {/* Minute Select */}
                  <select id="calMinuteSelect" onChange={() => callWin('handleTimeChange')} style={{ padding: '5px 8px', borderRadius: '7px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 700, background: '#FFFFFF', color: '#0F172A', outline: 'none' }}>
                    <option value="00">00</option><option value="15">15</option><option value="30">30</option><option value="45">45</option><option value="49">49</option><option value="59">59</option>
                  </select>
                  {/* AM / PM Toggle */}
                  <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '7px', overflow: 'hidden', background: '#FFFFFF' }}>
                    <button type="button" id="calAmBtn" onClick={() => callWin('setAmPm', 'AM')} style={{ padding: '5px 8px', border: 'none', fontSize: '11px', fontWeight: 800, cursor: 'pointer', background: '#7B1113', color: '#FFFFFF' }}>AM</button>
                    <button type="button" id="calPmBtn" onClick={() => callWin('setAmPm', 'PM')} style={{ padding: '5px 8px', border: 'none', fontSize: '11px', fontWeight: 800, cursor: 'pointer', background: '#FFFFFF', color: '#64748B' }}>PM</button>
                  </div>
                </div>
              </div>

              {/* Popover Actions */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => callWin('closeCustomDatePicker')} style={{ flex: 1, height: '34px', borderRadius: '8px', background: '#7B1113', color: '#FFFFFF', border: 'none', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                  <span>Set Deadline ✓</span>
                </button>
              </div>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label" htmlFor="configMaxSub">Max Submissions</label>
            <input type="number" id="configMaxSub" className="form-input" placeholder="Optional (e.g. 50)" min={1} />
          </div>

          {/* Removed redundant Registration Status dropdown from Image 2 as requested, maintaining state silently */}
          <input type="hidden" id="configStatus" defaultValue="1" />

          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" id="btnSaveConfig" className="btn-action-primary" style={{ flex: 1, height: '42px', fontSize: '13.5px', fontWeight: 700 }}>
              Save Link Settings
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
