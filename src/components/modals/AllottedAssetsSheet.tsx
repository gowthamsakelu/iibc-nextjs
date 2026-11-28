'use client';

import { callWin } from './modalUtils';

export default function AllottedAssetsSheet() {
  return (
    <div id="allottedAssetsSheet" className="sheet-modal" style={{ maxHeight: '82vh' }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Sheet Header (Clean, No Logo, Compact Spacing) */}
      <div className="sheet-header" style={{ padding: '10px 14px 6px' }}>
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Allotted Assets
            </h3>
            <p className="sheet-meta-desc" style={{ fontSize: '11px', color: '#64748B', margin: '2px 0 0' }}>Hardware, devices, equipment and financial grants issued to this startup</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="allottedAssetsSheet" title="Close">&times;</button>
        </div>
      </div>

      {/* Sheet Body Container (Adjusted Spacing, No Banner) */}
      <div className="sheet-body-content no-scrollbar" style={{ padding: '6px 14px 16px' }}>
        {/* Section Title: Currently Allotted Assets */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '2px 0 6px' }}>
          <h4 style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', margin: 0 }}>
            Issued Inventory &amp; Allocation
          </h4>
          <span id="assetsCountBadge" style={{ fontSize: '10.5px', fontWeight: 700, color: '#7B1113', background: '#FDF2F2', padding: '2px 7px', borderRadius: '5px', border: '1px solid #FECDD3' }}>
            0 Assets Allotted
          </span>
        </div>

        {/* Allotted Assets List Container */}
        <div id="allottedAssetsListContainer" style={{ marginBottom: '8px' }}>
          {/* Dynamically populated without icons/emojis */}
        </div>

        {/* Allot New Asset Card / Form (Tight Compact Spacing, No Logo) */}
        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '10px 12px', marginTop: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <h4 style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A', margin: 0, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              Allot New Asset to Startup
            </h4>
          </div>

          <form id="allotAssetForm" onSubmit={(e) => callWin('handleAllotAssetSubmit', e)}>
            <input type="hidden" id="allotAssetProjectId" defaultValue="" />

            {/* 1. Asset Type Selector (Hardware Device vs Money / Grant) - Matching App Theme, No Emojis */}
            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label className="form-label" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Select Asset Type *</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <label id="assetTypeHardwareLabel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '6px 10px', borderRadius: '7px', border: '1.5px solid #7B1113', background: '#FDF2F2', color: '#7B1113', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s ease' }}>
                  <input type="radio" name="asset_type_choice" id="assetTypeHardware" value="hardware" defaultChecked onChange={(e) => callWin('toggleAssetType', e.target.value)} style={{ margin: 0, accentColor: '#7B1113' }} />
                  <span>Hardware Device</span>
                </label>
                <label id="assetTypeMoneyLabel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '6px 10px', borderRadius: '7px', border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#475569', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s ease' }}>
                  <input type="radio" name="asset_type_choice" id="assetTypeMoney" value="money" onChange={(e) => callWin('toggleAssetType', e.target.value)} style={{ margin: 0, accentColor: '#7B1113' }} />
                  <span>Money / Grant</span>
                </label>
              </div>
            </div>

            {/* 2A. Hardware Device Fields (Default) */}
            <div id="hardwareFieldsContainer">
              <div className="form-group" style={{ marginBottom: '7px' }}>
                <label className="form-label" htmlFor="newAssetName" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Hardware Device Name *</label>
                <input type="text" id="newAssetName" className="form-input" placeholder="e.g. Dell Latitude 5430 (Laptop), ESP32 IoT Kit" style={{ fontSize: '12px', padding: '6px 9px', height: '32px', borderRadius: '7px' }} />
              </div>

              <div className="form-group" style={{ marginBottom: '7px' }}>
                <label className="form-label" htmlFor="newAssetCategory" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Hardware Category *</label>
                <select id="newAssetCategory" className="form-select" style={{ fontSize: '12px', padding: '6px 9px', height: '32px', borderRadius: '7px' }}>
                  <option value="Laptop / Computer">Laptop / Computer</option>
                  <option value="IoT & Hardware Kit">IoT &amp; Hardware Kit</option>
                  <option value="Lab Equipment / Tools">Lab Equipment / Tools</option>
                  <option value="Mobile / Tablet Device">Mobile / Tablet Device</option>
                  <option value="Workstation / Server">Workstation / Server</option>
                  <option value="Office / Desk Space">Office / Desk Space</option>
                  <option value="Other Hardware">Other Hardware</option>
                </select>
              </div>
            </div>

            {/* 2B. Money / Grant Fields (Hidden initially) */}
            <div id="moneyFieldsContainer" style={{ display: 'none' }}>
              <div className="form-group" style={{ marginBottom: '7px' }}>
                <label className="form-label" htmlFor="newMoneyTitle" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Grant / Allocation Purpose *</label>
                <input type="text" id="newMoneyTitle" className="form-input" placeholder="e.g. Prototype Development Grant, Seed Capital Tranche 1" style={{ fontSize: '12px', padding: '6px 9px', height: '32px', borderRadius: '7px' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '7px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="newMoneyAmount" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Grant Amount (₹) *</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#7B1113', fontSize: '12px' }}>₹</span>
                    <input type="number" id="newMoneyAmount" className="form-input" placeholder="e.g. 250000" min={0} step={1000} style={{ fontSize: '12px', padding: '6px 9px 6px 20px', height: '32px', fontWeight: 700, color: '#0F172A', borderRadius: '7px' }} />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="newMoneyCategory" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Grant Scheme</label>
                  <select id="newMoneyCategory" className="form-select" style={{ fontSize: '12px', padding: '6px 9px', height: '32px', borderRadius: '7px' }}>
                    <option value="Seed Capital">Seed Capital</option>
                    <option value="Prototyping Grant">Prototyping Grant</option>
                    <option value="Hardware & Cloud Fund">Hardware &amp; Cloud Fund</option>
                    <option value="Travel / Conference Grant">Travel / Conference Grant</option>
                    <option value="Competition Prize Grant">Competition Prize Grant</option>
                    <option value="Direct Incubation Fund">Direct Incubation Fund</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Common Fields (Allotted Person, Asset Sr No / Ref No) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '7px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="newAssetAllottee" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Allotted Person *</label>
                <select id="newAssetAllottee" className="form-select" required style={{ fontSize: '12px', padding: '6px 9px', height: '32px', borderRadius: '7px' }}>
                  {/* Populated dynamically with lead & team members */}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="newAssetTag" id="newAssetTagLabel" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Asset Sr No.</label>
                <input type="text" id="newAssetTag" className="form-input" placeholder="e.g. IIBC-LAP-2024-081" style={{ fontSize: '12px', padding: '6px 9px', height: '32px', borderRadius: '7px' }} />
              </div>
            </div>

            {/* 3B. Custom Interactive Calendar Picker (Matching Reference Design) */}
            <div className="form-group" style={{ marginBottom: '7px', position: 'relative' }}>
              <label className="form-label" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Issue / Allotment Date *</label>

              <div id="assetDateTrigger" onClick={(e) => callWin('toggleAssetCalendar', e)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '7px', padding: '6px 10px', height: '32px', cursor: 'pointer', userSelect: 'none' }}>
                <span id="assetDateDisplay" style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>24-11-2026</span>
                <svg id="assetCalendarChevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.5" style={{ transition: 'transform 0.2s' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
              <input type="hidden" id="newAssetDate" defaultValue="2026-11-24" />

              {/* Custom Popover Calendar Matching Image 3 */}
              <div id="assetDatePickerPopup" style={{ display: 'none', position: 'absolute', left: 0, right: 0, bottom: 'calc(100% + 4px)', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '12px', padding: '12px', boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.18), 0 8px 10px -6px rgba(15, 23, 42, 0.08)', zIndex: 1080 }}>
                {/* Presets */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid #F1F5F9' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>PRESETS:</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button type="button" onClick={() => callWin('applyAssetPreset', 7)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '5px', cursor: 'pointer', transition: 'all 0.15s ease' }}>+7 Days</button>
                    <button type="button" onClick={() => callWin('applyAssetPreset', 15)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '5px', cursor: 'pointer', transition: 'all 0.15s ease' }}>+15 Days</button>
                    <button type="button" onClick={() => callWin('applyAssetPreset', 30)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#475569', fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '5px', cursor: 'pointer', transition: 'all 0.15s ease' }}>+30 Days</button>
                    <button type="button" onClick={() => callWin('applyAssetPreset', 0)} style={{ background: '#F1F5F9', border: '1px solid #E2E8F0', color: '#64748B', fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '5px', cursor: 'pointer' }}>Today</button>
                  </div>
                </div>

                {/* Month Navigation Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <button type="button" onClick={() => callWin('navigateAssetCalendarMonth', -1)} style={{ width: '26px', height: '26px', borderRadius: '6px', background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
                  </button>
                  <span id="assetCalendarMonthLabel" style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    November 2026
                  </span>
                  <button type="button" onClick={() => callWin('navigateAssetCalendarMonth', 1)} style={{ width: '26px', height: '26px', borderRadius: '6px', background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </button>
                </div>

                {/* Weekdays Header */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: '5px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>SU</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>MO</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>TU</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>WE</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>TH</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>FR</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8' }}>SA</span>
                </div>

                {/* Days Grid */}
                <div id="assetCalendarDaysGrid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}></div>
              </div>
            </div>

            {/* 4. Specifications Option */}
            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label className="form-label" htmlFor="newAssetSpecs" id="newAssetSpecsLabel" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Specifications &amp; Details</label>
              <textarea id="newAssetSpecs" className="form-input" rows={2} placeholder="e.g. 16GB RAM, Core i7, 512GB SSD, 65W charger & laptop bag included" style={{ fontSize: '12px', padding: '6px 9px', resize: 'vertical', minHeight: '42px', borderRadius: '7px' }}></textarea>
            </div>

            {/* Submit Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
              <button type="submit" id="btnSubmitAllotAsset" className="btn-primary" style={{ background: '#7B1113', border: 'none', color: '#FFFFFF', fontSize: '12px', fontWeight: 700, padding: '7px 16px', borderRadius: '7px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                <span id="btnSubmitAllotAssetText">Confirm &amp; Allot Asset</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
