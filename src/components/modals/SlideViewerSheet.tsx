'use client';

import { callWin } from './modalUtils';

export default function SlideViewerSheet() {
  return (
    <>
      {/* Presentation Slides Vertical Viewer Modal (Unified Single Component Bottom Sheet) */}
      <div id="slideViewerSheet" className="sheet-modal" style={{ height: '92vh', maxHeight: '92vh' }}>
        {/* Top Grab Handle */}
        <div className="sheet-handle-bar"></div>

        {/* Unified Sheet Header: Single cohesive header matching all app bottom sheets */}
        <div className="sheet-header" style={{ padding: '10px 14px 10px 14px', borderBottom: '1px solid #F1F5F9' }}>
          <div className="sheet-header-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div className="sheet-title-group" style={{ minWidth: 0, flex: 1 }}>
              <div className="sheet-title-text-col" style={{ minWidth: 0 }}>
                <h2 id="slideViewerProjectTitle" className="sheet-modal-title" style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Smart AgroBot AI
                </h2>
                <p id="slideViewerDocMeta" className="sheet-meta-desc" style={{ marginTop: '2px', fontSize: '11px', color: '#64748B' }}>
                  Pitch Deck Presentation • 5 Slides Total
                </p>
              </div>
            </div>
            <button type="button" className="sheet-close-btn" data-close-sheet="slideViewerSheet" title="Close" aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable Vertical Slides Body */}
        <div id="slideViewerScrollBody" className="sheet-body-content no-scrollbar" style={{ padding: '8px 10px 24px 10px' }}>
          {/* Loading State Indicator */}
          <div id="slideViewerLoadingBox" style={{ display: 'none', padding: '30px 16px', textAlign: 'center', color: '#64748B' }}>
            <div className="spinner" style={{ width: '24px', height: '24px', border: '2.5px solid #CBD5E1', borderTopColor: '#7B1113', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 10px auto' }}></div>
            <p style={{ fontSize: '12px', fontWeight: 600, margin: 0 }}>Loading presentation slides...</p>
          </div>

          {/* Vertical Slides Stack Container */}
          <div id="slideViewerVerticalList" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Slides dynamically rendered here */}
          </div>
        </div>
      </div>

      {/* Full-Screen 9:16 Mobile Presentation Stage Overlay */}
      <div id="mobilePresentationStageOverlay" style={{ display: 'none', position: 'fixed', inset: 0, width: '100vw', height: '100dvh', background: '#050811', zIndex: 9999, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', userSelect: 'none', touchAction: 'pan-y' }}>
        {/* 9:16 Portrait Full-Screen Frame */}
        <div id="mobilePresentFrame" style={{ position: 'relative', width: 'min(100vw, calc(100dvh * 9 / 16))', height: 'min(100dvh, calc(100vw * 16 / 9))', aspectRatio: '9 / 16', background: 'linear-gradient(160deg, #0F172A 0%, #1E293B 60%, #111827 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden', boxShadow: '0 0 40px rgba(0, 0, 0, 0.7)' }}>
          {/* Top Overlay HUD */}
          <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '14px 14px 10px 14px', background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0) 100%)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span id="mobilePresentCounter" style={{ background: '#7B1113', border: '1px solid #FECDD3', color: '#FFFFFF', fontSize: '11px', fontWeight: 800, padding: '4px 10px', borderRadius: '9999px', whiteSpace: 'nowrap' }}>Slide 1 / 5</span>
              <span id="mobilePresentTitle" style={{ fontSize: '12px', fontWeight: 700, color: '#E2E8F0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Pitch Deck</span>
            </div>
            <button type="button" id="mobilePresentExitBtn" onClick={() => callWin('exitMobilePresentation')} style={{ height: '32px', padding: '0 12px', borderRadius: '9999px', background: 'rgba(255, 255, 255, 0.14)', border: '1px solid rgba(255, 255, 255, 0.25)', color: '#FFFFFF', fontSize: '12px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer', flexShrink: 0 }} aria-label="Exit Full Screen">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              <span>Exit</span>
            </button>
          </div>

          {/* 9:16 Slide Content Viewport */}
          <div id="mobilePresentationViewport" style={{ flex: '1 1 auto', minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '8px 14px', boxSizing: 'border-box', position: 'relative', overflow: 'hidden' }}>
            {/* Dynamically rendered slide canvas or 9:16 high-contrast deck card */}
          </div>

          {/* Bottom Overlay Controls HUD */}
          <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '10px 14px 16px 14px', background: 'linear-gradient(0deg, rgba(15, 23, 42, 0.94) 0%, rgba(15, 23, 42, 0) 100%)', flexShrink: 0 }}>
            <button type="button" onClick={() => callWin('navigateMobilePresentation', -1)} style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.14)', border: '1px solid rgba(255, 255, 255, 0.22)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} aria-label="Previous slide">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6"><polyline points="15 18 9 12 15 6" /></svg>
            </button>

            <div id="mobilePresentSlideDots" style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', maxWidth: '60%', padding: '2px 4px' }} className="no-scrollbar">
              {/* Slide pills */}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button type="button" id="mobilePresentAutoBtn" onClick={() => callWin('toggleMobilePresentationAutoplay')} style={{ height: '36px', padding: '0 11px', borderRadius: '9999px', background: 'rgba(255, 255, 255, 0.14)', border: '1px solid rgba(255, 255, 255, 0.22)', color: '#FFFFFF', fontSize: '11px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4" /></svg>
                <span>Auto</span>
              </button>
              <button type="button" onClick={() => callWin('navigateMobilePresentation', 1)} style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#7B1113', border: '1px solid #FECDD3', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} aria-label="Next slide">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
