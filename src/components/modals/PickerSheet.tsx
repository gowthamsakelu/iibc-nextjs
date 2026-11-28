'use client';

function getPicker(): {
  close?: () => void;
  filterOptions?: (val: string) => void;
  clearSearch?: () => void;
} | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { MobileSelectPicker?: { close?: () => void; filterOptions?: (val: string) => void; clearSearch?: () => void } }).MobileSelectPicker;
}

export default function PickerSheet() {
  return (
    <div id="customPickerSheet" className="sheet-modal" style={{ height: '74vh', maxHeight: '85vh', borderRadius: '20px 20px 0 0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="sheet-handle-bar" style={{ flexShrink: 0 }}></div>

      <div className="sheet-header" style={{ flexShrink: 0, padding: '12px 18px 10px 18px' }}>
        <div className="sheet-header-top">
          <div>
            <h3 id="customPickerTitle" style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Select Option
            </h3>
            <p id="customPickerSubtitle" className="sheet-meta-desc" style={{ marginTop: '3px', fontSize: '13px', color: '#64748B' }}>
              Choose from the list below
            </p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="customPickerSheet" onClick={() => getPicker()?.close?.()}>&times;</button>
        </div>

        {/* Live Option Search Bar */}
        <div className="picker-search-bar" id="customPickerSearchWrap" style={{ marginTop: '12px', position: 'relative', display: 'flex', alignItems: 'center' }}>
          <svg className="picker-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }}>
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="customPickerSearchInput"
            className="picker-search-input"
            placeholder="Search options..."
            autoComplete="off"
            spellCheck={false}
            onInput={(e) => getPicker()?.filterOptions?.((e.target as HTMLInputElement).value)}
          />
          <button
            type="button"
            id="customPickerSearchClear"
            className="picker-search-clear"
            onClick={() => getPicker()?.clearSearch?.()}
            title="Clear search"
          >
            &times;
          </button>
        </div>
      </div>

      {/* Scrollable Option List */}
      <div id="customPickerOptionsList" className="sheet-body-content scrollable" style={{ flex: '1 1 0', minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', padding: '6px 18px 28px 18px', touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }}>
        {/* Injected dynamically by CustomSelect JS */}
      </div>
    </div>
  );
}
