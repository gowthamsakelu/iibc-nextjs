'use client';

export default function PitchDeckGuidelinesSheet() {
  return (
    <div id="pitchDeckGuidelineSheet" className="sheet-modal" style={{ maxHeight: '88vh' }}>
      {/* Grab Handle */}
      <div className="sheet-handle-bar"></div>

      {/* Sheet Header */}
      <div className="sheet-header" style={{ paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
        <div className="sheet-header-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FDF2F2', color: '#7B1113', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #FECDD3', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg>
              </span>
              <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Pitch Deck Presentation Rules</h3>
            </div>
            <p className="sheet-meta-desc" style={{ marginTop: '3px', fontSize: '11.5px', color: '#64748B' }}>Atharva University Mumbai • Student Project / Project Friday 12-Slide Format</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="pitchDeckGuidelineSheet" title="Close guidelines" aria-label="Close" style={{ flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      {/* Sheet Body */}
      <div className="sheet-body-content no-scrollbar" style={{ paddingTop: '14px', paddingBottom: '24px' }}>

        {/* Two Core Compact Highlight Cards: 12 Slides Max & 25 MB Max */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
          {/* Card 1: 12 Slides Maximum */}
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '9px 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800, flexShrink: 0 }}>
              12
            </div>
            <div style={{ minWidth: 0, lineHeight: 1.25 }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>Max 12 Slides</div>
              <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 500 }}>University PPT standard</div>
            </div>
          </div>

          {/* Card 2: 25 MB Maximum Size */}
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '9px 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#FFFBEB', border: '1px solid #FDE68A', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800, flexShrink: 0 }}>
              25M
            </div>
            <div style={{ minWidth: 0, lineHeight: 1.25 }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>Max 25 MB</div>
              <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 500 }}>.pdf (recommended) • .pptx • .ppt</div>
            </div>
          </div>
        </div>

        {/* Section Title: Mandatory Slide Outline */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.5"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
            <span>Mandatory 12-Slide College Format</span>
          </span>
          <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#7B1113', background: '#FDF2F2', border: '1px solid #FECDD3', padding: '2px 7px', borderRadius: '6px' }}>
            AUM Standard
          </span>
        </div>

        {/* 12 Slide Interactive Checklist */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '16px' }}>
          {/* Slide 1 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">01</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">Project Idea Presentation (Cover Slide)</div>
              <div className="pitch-slide-sub">From Idea &rarr; Problem &rarr; Solution &rarr; Impact &bull; Name, Programme/School, Division/Roll No. &amp; Faculty Mentor</div>
            </div>
          </div>

          {/* Slide 2 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">02</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">1. Project Snapshot</div>
              <div className="pitch-slide-sub">Short meaningful Project Title, Team Members (Name, Roll No., Program, Division), School/Dept &amp; Mentor</div>
            </div>
          </div>

          {/* Slide 3 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">03</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">2. Problem Statement</div>
              <div className="pitch-slide-sub">Core problem, why it needs solving, Target Users / Beneficiaries &amp; supporting evidence / observation</div>
            </div>
          </div>

          {/* Slide 4 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">04</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">3. Research Analysis</div>
              <div className="pitch-slide-sub">Research objective, methods/sources (data, patents, field study), key findings &amp; research gap / opportunity</div>
            </div>
          </div>

          {/* Slide 5 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">05</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">4. Comparative Analysis</div>
              <div className="pitch-slide-sub">Feature-by-feature comparison vs. existing solutions, Why It Matters &amp; End-to-End solution advantage</div>
            </div>
          </div>

          {/* Slide 6 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">06</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">5. Proposed Solution</div>
              <div className="pitch-slide-sub">Solution overview, how it works, main features, differentiator, one-line pitch &amp; key innovation</div>
            </div>
          </div>

          {/* Slide 7 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">07</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">6. Technology &amp; Resources</div>
              <div className="pitch-slide-sub">Hardware (sensors/devices with quantities), Software / Platforms (apps, cloud, AI/ML, DB) &amp; Skills / Support</div>
            </div>
          </div>

          {/* Slide 8 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">08</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">7. Methodology / Workflow</div>
              <div className="pitch-slide-sub">5-step journey (01 Research &rarr; 02 Design &rarr; 03 Build &rarr; 04 Test &rarr; 05 Deploy) &amp; Week / Month timeline</div>
            </div>
          </div>

          {/* Slide 9 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">09</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">8. Expected Outcomes &amp; Impact</div>
              <div className="pitch-slide-sub">Concrete deliverables (prototype/app/device/model) &amp; measurable social, educational, user &amp; business impact</div>
            </div>
          </div>

          {/* Slide 10 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">10</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">9. Budget &amp; Funding Requirement</div>
              <div className="pitch-slide-sub">Itemized estimate in &rupee; (Hardware, Software, Materials, Travel/Testing, Total) &amp; funding justification</div>
            </div>
          </div>

          {/* Slide 11 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">11</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">10. Challenges, Risks &amp; Mitigation</div>
              <div className="pitch-slide-sub">Key risks (Technical, Financial, Time, Safety, Adoption), possible impact &amp; practical mitigation plan</div>
            </div>
          </div>

          {/* Slide 12 */}
          <div className="pitch-guideline-slide-row">
            <span className="pitch-slide-num">12</span>
            <div className="pitch-slide-info">
              <div className="pitch-slide-title">Project in One Minute (Closing &amp; Q&amp;A)</div>
              <div className="pitch-slide-sub">Problem &rarr; Solution &rarr; Innovation &rarr; Impact summary, why it should be supported &amp; Questions / Discussion</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
