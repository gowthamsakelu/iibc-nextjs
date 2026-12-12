'use client';

import { useState } from 'react';
import { callWin, getWinProp, ModalUser } from './modalUtils';
import FundHandlingPanel from './FundHandlingPanel';
import EditProjectLinksModal from './EditProjectLinksModal';

const PITCH_GUIDELINES_SLIDES = [
  { num: '01', title: 'Project Idea Presentation (Cover Slide)', sub: 'From Idea → Problem → Solution → Impact • Name, Programme/School, Division/Roll No. & Faculty Mentor' },
  { num: '02', title: '1. Project Snapshot', sub: 'Short meaningful Project Title, Team Members (Name, Roll No., Program, Division), School/Dept & Mentor' },
  { num: '03', title: '2. Problem Statement', sub: 'Core problem, why it needs solving, Target Users / Beneficiaries & supporting evidence / observation' },
  { num: '04', title: '3. Research Analysis', sub: 'Research objective, methods/sources (data, patents, field study), key findings & research gap / opportunity' },
  { num: '05', title: '4. Comparative Analysis', sub: 'Feature-by-feature comparison vs. existing solutions, Why It Matters & End-to-End solution advantage' },
  { num: '06', title: '5. Proposed Solution', sub: 'Solution overview, how it works, main features, differentiator, one-line pitch & key innovation' },
  { num: '07', title: '6. Technology & Resources', sub: 'Hardware (sensors/devices with quantities), Software / Platforms (apps, cloud, AI/ML, DB) & Skills / Support' },
  { num: '08', title: '7. Methodology / Workflow', sub: '5-step journey (01 Research → 02 Design → 03 Build → 04 Test → 05 Deploy) & Week / Month timeline' },
  { num: '09', title: '8. Expected Outcomes & Impact', sub: 'Concrete deliverables (prototype/app/device/model) & measurable social, educational, user & business impact' },
  { num: '10', title: '9. Budget & Funding Requirement', sub: 'Itemized estimate in ₹ (Hardware, Software, Materials, Travel/Testing, Total) & funding justification' },
  { num: '11', title: '10. Challenges, Risks & Mitigation', sub: 'Key risks (Technical, Financial, Time, Safety, Adoption), possible impact & practical mitigation plan' },
  { num: '12', title: 'Project in One Minute (Closing & Q&A)', sub: 'Problem → Solution → Innovation → Impact summary, why it should be supported & Questions / Discussion' },
];

export interface DetailSheetProps {
  user?: ModalUser | null;
}

export default function DetailSheet({ user }: DetailSheetProps) {
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isSuperAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    user?.emp_id === 'IIBC_SUPERADMIN';
  const isAdminUser = isSuperAdminUser || roleLower === 'admin' || roleLower === 'manager';
  const isStudentUser = roleLower === 'student';
  const isPfCommitteeUser = roleLower === 'pf committee';
  const isFacultyUser = roleLower === 'faculty' || roleLower === 'mentor' || isPfCommitteeUser;
  const [showPitchGuidelinesModal, setShowPitchGuidelinesModal] = useState(false);
  const [showEditLinksModal, setShowEditLinksModal] = useState(false);
  const [editLinksTarget, setEditLinksTarget] = useState<{
    id: number;
    github_url: string;
    demo_url: string;
  }>({ id: 0, github_url: '', demo_url: '' });
  return (
    <>
      {/* Reusable Project Details Bottom Sheet Modal (Matching Updated References) */}
      <div id="projectDetailSheet" className="sheet-modal" style={{ height: '92vh' }}>
        {/* Top Grab Handle */}
        <div className="sheet-handle-bar"></div>

        {/* Sheet Header */}
        <div className="sheet-header" style={{ paddingBottom: '8px' }}>
          <div className="sheet-header-top">
            <div className="sheet-title-group">
              <div id="modalAvatarCode" className="project-code-avatar">
                LF
              </div>
              <div className="sheet-title-text-col">
                <div className="sheet-title-headline">
                  <h2 id="modalProjectTitle" className="sheet-modal-title">
                    LayerFlow
                  </h2>
                </div>
                <p id="modalTagline" className="sheet-meta-desc">
                  AI workflow automation for teams
                </p>
                <div className="sheet-meta-pills">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#94A3B8', flexShrink: 0 }}>
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                  </svg>
                  <span id="modalMetaLine">Team of 4 • B.E. (IT) • Applied: 28 Oct</span>
                </div>
              </div>
            </div>

            {/* Close 'x' Button */}
            <button type="button" className="sheet-close-btn" data-close-sheet="projectDetailSheet" title="Close" aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Horizontal Stepper in Header (Visible Across All Tabs) */}
          <div id="stageProgressStepper" className="stepper-container">
            {/* Injected dynamically by JS */}
          </div>
        </div>

        {/* Sheet Navigation Tabs */}
        <nav className="sheet-tabs-nav">
          <button type="button" className="sheet-tab-btn active" data-tab="tab-overview">Overview</button>
          <button type="button" className="sheet-tab-btn" data-tab="tab-team">Team</button>
          {!isStudentUser && (
            <button type="button" className="sheet-tab-btn" data-tab="tab-evaluation">Evaluation</button>
          )}
          <button type="button" className="sheet-tab-btn" data-tab="tab-updates">Updates</button>
          {(isStudentUser || isFacultyUser || isAdminUser) && (
            <button type="button" className="sheet-tab-btn" data-tab="tab-fund-handling">Fund Handling</button>
          )}
          {isAdminUser && (
            <button type="button" className="sheet-tab-btn" data-tab="tab-funding">Funding</button>
          )}
        </nav>

        {/* Scrollable Tab Content Container */}
        <div className="sheet-body-content no-scrollbar">
          {/* 1. OVERVIEW TAB (Image 1, Screen 3) */}
          <div id="tab-overview" className="tab-pane active">

            {/* Registration Info Bar (Compact Single Row: Registration Number & Submitted Date Only, Zero Extra Spacing) */}
            <div id="projectRegistrationBanner" style={{ display: 'none', alignItems: 'center', justifyContent: 'space-between', gap: '10px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '4px 10px', marginBottom: '6px', boxSizing: 'border-box', width: '100%' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748B', flexShrink: 0 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span>Submitted: <strong id="detailRegDate" style={{ color: '#1E293B', fontWeight: 600 }}>--</strong></span>
              </span>
            </div>

            {/* Idea Overview Card */}
            <div className="sheet-info-card" style={{ padding: '10px 12px', marginBottom: '6px' }}>
              <div className="sheet-card-header" style={{ marginBottom: '6px' }}>
                <div className="sheet-card-title">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                  </svg>
                  <span>Idea Overview</span>
                </div>
                {!isFacultyUser && (
                <button type="button" className="btn-card-action" onClick={() => callWin('openEditOverviewSheet')}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                  </svg>
                  <span>Edit</span>
                </button>
                )}
              </div>

              <p id="overviewDescription" className="overview-desc-text" style={{ fontSize: '12.5px', lineHeight: 1.45, margin: '0 0 8px 0' }}>
                An AI-powered workflow platform to help businesses automate repetitive tasks, collaborate and track project progress.
              </p>

              {/* 2x2 Details Grid (Project Lead, Department, Team Size, Faculty Mentor, Class Teacher, Category) */}
              <div className="details-2x2-grid" style={{ gap: '6px', marginTop: '6px' }}>
                <div className="detail-box-item" style={{ padding: '6px 8px' }}>
                  <div className="detail-box-label">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    <span>Project Lead</span>
                  </div>
                  <div id="overviewLead" className="detail-box-value">Aarav Deshmukh</div>
                </div>

                <div className="detail-box-item" style={{ padding: '6px 8px' }}>
                  <div className="detail-box-label">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="22" x2="9" y2="22"></line><line x1="15" y1="22" x2="15" y2="22"></line></svg>
                    <span>Department</span>
                  </div>
                  <div id="overviewDepartment" className="detail-box-value">B.E. (IT)</div>
                </div>

                <div className="detail-box-item" style={{ padding: '6px 8px' }}>
                  <div className="detail-box-label">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="16" rx="2"></rect><line x1="7" y1="9" x2="17" y2="9"></line><line x1="7" y1="13" x2="13" y2="13"></line></svg>
                    <span>Project ID</span>
                  </div>
                  <div className="detail-box-value" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                    <span id="detailRegRefBadge" style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A', background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '2px 7px', borderRadius: '6px', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                      REG-2024-0012
                    </span>
                    <button
                      type="button"
                      id="detailRegRefCopyBtn"
                      title="Copy Project ID Number"
                      aria-label="Copy Project ID Number"
                      onClick={() => {
                        const el = document.getElementById('detailRegRefBadge');
                        const val = el?.textContent?.trim() || '';
                        const numMatch = val.match(/(\d+)$/);
                        const copyVal = numMatch ? numMatch[1] : val;
                        if (copyVal && navigator.clipboard) {
                          navigator.clipboard.writeText(copyVal);
                          const btn = document.getElementById('detailRegRefCopyBtn');
                          if (btn) {
                            btn.setAttribute('data-copied', '1');
                            setTimeout(() => btn.removeAttribute('data-copied'), 1200);
                          }
                          callWin('showToast', `Copied ${copyVal}`);
                        }
                      }}
                      style={{
                        width: '22px',
                        height: '22px',
                        padding: 0,
                        borderRadius: '6px',
                        border: '1px solid #E2E8F0',
                        background: '#F8FAFC',
                        color: '#7B1113',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="detail-box-item detail-box-mentor" id="overviewMentorBox" onClick={() => { if (isAdminUser) callWin('openAssignMentorModalForCurrentProject'); }} title={isAdminUser ? 'Click to assign or change mentor' : 'Assigned Mentor'} style={{ padding: '6px 8px', cursor: isAdminUser ? 'pointer' : 'default' }}>
                  <div className="detail-box-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>
                      <span>Faculty Mentor</span>
                    </span>
                    {isAdminUser && (
                      <span id="overviewMentorBadge" style={{ fontSize: '10px', fontWeight: 700, color: '#7B1113', textTransform: 'none', letterSpacing: 0 }}>Change ↗</span>
                    )}
                  </div>
                  <div id="overviewMentor" className="detail-box-value">Dr. R. K. Sen</div>
                </div>

                <div className="detail-box-item" style={{ padding: '6px 8px' }}>
                  <div className="detail-box-label">
                    <span>Class Teacher</span>
                  </div>
                  <div id="mobileOvClassTeacher" className="detail-box-value">Not Assigned</div>
                </div>

                <div className="detail-box-item" style={{ padding: '6px 8px' }}>
                  <div className="detail-box-label">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
                    <span>Category</span>
                  </div>
                  <div id="overviewCategory" className="detail-box-value">AI / Productivity</div>
                </div>

                {/* Allotted Assets Box (Super Admin only) */}
                {isSuperAdminUser && (
                <div className="detail-box-item detail-box-assets" id="overviewAssetsBox" onClick={() => callWin('openProjectAssetsModal')} title="Click to view and manage allotted assets" style={{ gridColumn: '1 / -1', padding: '7px 9px', cursor: 'pointer', transition: 'all 0.15s ease' }}>
                  <div className="detail-box-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                        <line x1="2" y1="20" x2="22" y2="20"></line>
                      </svg>
                      <span>Allotted Assets</span>
                    </span>
                    <span id="overviewAssetsBadge" style={{ fontSize: '10px', fontWeight: 700, color: '#7B1113', textTransform: 'none', letterSpacing: 0 }}>Manage ↗</span>
                  </div>
                  <div id="overviewAssetsListPreview" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', minHeight: '20px' }}>
                    {/* Injected dynamically without emojis */}
                  </div>
                </div>
                )}

                {/* Approval & Total Evaluation Score Card (Matches Desktop) */}
                <div className="detail-box-item" style={{ gridColumn: '1 / -1', padding: '10px 11px', background: '#F8FAFC' }}>
                  <div className="detail-box-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A', textTransform: 'none', letterSpacing: 0 }}>Approval &amp; Total Evaluation Score</span>
                    <span id="mobileOverviewTotalScoreBadge" style={{ fontSize: '11px', fontWeight: 800, color: '#7B1113', background: '#FDF2F2', border: '1px solid #FECDD3', padding: '2px 8px', borderRadius: '999px', textTransform: 'none' }}>Total Marks: 0 / 50</span>
                  </div>
                  <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 9px', marginBottom: '6px' }}>
                    <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Approval Status</div>
                    <div id="mobileOverviewApprovalDecision" style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>Pending Review</div>
                  </div>
                  <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 9px' }}>
                    <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Mentor / Review Note</div>
                    <div id="mobileOverviewNoteText" style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>No review notes added yet.</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Repository & Demo Links Card (Visible so users can view or edit links) */}
            <div id="dossierLinksSection" className="sheet-info-card" style={{ marginTop: '6px', padding: '8px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                  Repository &amp; Demo Links
                </span>
                <button
                  type="button"
                  className="btn-card-action"
                  onClick={() => {
                    const cp = getWinProp<{ id?: number; github_url?: string; demo_url?: string }>('currentProject');
                    setEditLinksTarget({
                      id: Number(cp?.id || 0),
                      github_url: String(cp?.github_url || ''),
                      demo_url: String(cp?.demo_url || ''),
                    });
                    setShowEditLinksModal(true);
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                  </svg>
                  <span>Edit</span>
                </button>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <a id="detailGithubLink" href="#" target="_blank" rel="noopener noreferrer" style={{ display: 'none', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 700, color: '#7B1113', textDecoration: 'none', background: '#FDF2F2', padding: '5px 10px', borderRadius: '7px', border: '1px solid #FECDD3', boxShadow: '0 1px 2px rgba(123, 17, 19, 0.04)', transition: 'all 0.15s ease' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path>
                  </svg>
                  <span>GitHub Repository</span> ↗
                </a>
                <a id="detailDemoLink" href="#" target="_blank" rel="noopener noreferrer" style={{ display: 'none', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 700, color: '#15803D', textDecoration: 'none', background: '#DCFCE7', padding: '5px 10px', borderRadius: '7px', border: '1px solid #86EFAC', boxShadow: '0 1px 2px rgba(22, 163, 74, 0.08)', transition: 'all 0.15s ease' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                  </svg>
                  <span>Live Demo</span> ↗
                </a>
              </div>
            </div>

            {/* Project Presentation Card (Featured Large Legible Slide Preview) */}
            <div className="sheet-info-card" style={{ marginTop: '6px', padding: '10px 12px' }}>
              <div className="sheet-card-header" style={{ marginBottom: '6px' }}>
                <div className="sheet-card-title">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                    <line x1="8" y1="21" x2="16" y2="21"></line>
                    <line x1="12" y1="17" x2="12" y2="21"></line>
                  </svg>
                  <span>Project Presentation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setShowPitchGuidelinesModal(true)}
                    title="Pitch Deck Instructions & 12-Slide Format"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 8px',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      borderRadius: '6px',
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="16" x2="12" y2="12"></line>
                      <line x1="12" y1="8" x2="12.01" y2="8"></line>
                    </svg>
                    <span>Instructions</span>
                  </button>
                  <label
                    htmlFor="mobileUploadPitchDeckInput"
                    title="Upload / Replace Presentation (PDF or PPT/PPTX)"
                    aria-label="Edit Project Presentation"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '26px',
                      height: '26px',
                      borderRadius: '6px',
                      background: '#FDF2F2',
                      border: '1px solid #FECDD3',
                      color: '#7B1113',
                      cursor: 'pointer',
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </label>
                  <input
                    id="mobileUploadPitchDeckInput"
                    type="file"
                    accept=".pdf,.ppt,.pptx,.doc,.docx"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const f = e.currentTarget.files?.[0];
                      e.currentTarget.value = '';
                      if (!f) return;
                      if (f.size > 25 * 1024 * 1024) {
                        const sizeMb = (f.size / (1024 * 1024)).toFixed(1);
                        alert(`Presentation File Exceeds 25 MB (${sizeMb} MB)!\n\nPlease compress media to ensure your deck is strictly under 25 MB and 12 slides max for IIBC evaluation.`);
                        return;
                      }
                      const pid = Number(getWinProp<{ id?: number }>('currentProject')?.id || 0);
                      if (!pid) return;
                      const formData = new FormData();
                      formData.append('pitch_deck', f);
                      try {
                        callWin('showToast', 'Uploading presentation...');
                        const res = await fetch(`/api/projects/${pid}/pitch-deck`, { method: 'POST', body: formData });
                        const data = await res.json().catch(() => ({}));
                        if (!res.ok || !data?.success) {
                          alert(data?.error || 'Failed to upload presentation.');
                          return;
                        }
                        callWin('showToast', 'Presentation updated!');
                        callWin('openProjectDetails', pid);
                      } catch {
                        alert('Network error uploading presentation.');
                      }
                    }}
                  />
                  <a
                    id="btnDownloadPitchDeck"
                    href="#"
                    download
                    className="btn-card-action"
                    style={{
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '26px',
                      height: '26px',
                      padding: 0,
                      borderRadius: '6px',
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#334155',
                    }}
                    title="Download original file"
                    aria-label="Download Presentation"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                  </a>
                </div>
              </div>

              {/* Featured Large 16:9 Slide Preview Container */}
              <div id="featuredSlideContainer" style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', maxHeight: '220px', background: '#0F172A', borderRadius: '10px', overflow: 'hidden', border: '1.5px solid #E2E8F0', boxShadow: '0 2px 8px rgba(15,23,42,0.06)', cursor: 'pointer' }} onClick={() => callWin('openProjectSlideViewer', getWinProp<number>('currentFeaturedSlideIndex') || 1)} title="Click to view full slide deck">
                {/* Featured Slide Viewport */}
                <div id="featuredSlideViewport" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {/* Injected dynamically by JS */}
                </div>

                {/* Slide Floating Controls Overlay (Counter Pill & Prev / Next Arrows) */}
                <div style={{ position: 'absolute', bottom: '6px', left: '8px', right: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', pointerEvents: 'none', zIndex: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span id="featuredSlideCounter" style={{ background: 'rgba(15,23,42,0.85)', color: '#FFFFFF', fontSize: '10px', fontWeight: 700, padding: '2.5px 8px', borderRadius: '9999px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                      Slide 1 of 5
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '5px', pointerEvents: 'auto' }}>
                    <button type="button" id="btnPrevFeaturedSlide" onClick={(e) => { e.stopPropagation(); callWin('navigateFeaturedSlide', -1); }} style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(255,255,255,0.25)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(4px)', transition: 'background 0.15s' }} title="Previous slide">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    </button>
                    <button type="button" id="btnNextFeaturedSlide" onClick={(e) => { e.stopPropagation(); callWin('navigateFeaturedSlide', 1); }} style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(255,255,255,0.25)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(4px)', transition: 'background 0.15s' }} title="Next slide">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Slide Thumbnails Filmstrip Strip Below Featured Slide */}
              <div id="projectSlideCarousel" style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', overflowY: 'hidden', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', padding: '6px 2px 4px 2px', marginTop: '6px', width: '100%', boxSizing: 'border-box' }} className="no-scrollbar">
                {/* Populated dynamically by renderProjectSlideDeck(project) */}
              </div>

              {/* Presentation File Link & Preview Trigger */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9', paddingTop: '6px', marginTop: '4px', fontSize: '11px', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748B', minWidth: 0, flex: 1 }}>
                  <span id="modalPitchDeckIcon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                  </span>
                  <span id="modalPitchDeckFileName" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600, color: '#334155' }}>LayerFlow_Pitch_Deck.pptx</span>
                  <span id="modalPitchDeckFileSize" style={{ fontSize: '10px', color: '#94A3B8', flexShrink: 0 }}></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  <button type="button" id="btnMobilePresentSlides" className="btn-card-action" onClick={() => callWin('startMobilePresentation', getWinProp<number>('currentFeaturedSlideIndex') || 1)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 9px', fontSize: '11px', borderRadius: '6px', background: '#7B1113', border: '1px solid #7B1113', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4" /></svg>
                    <span>Present</span>
                  </button>
                  <button type="button" className="btn-card-action" onClick={() => callWin('openProjectSlideViewer', getWinProp<number>('currentFeaturedSlideIndex') || 1)} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '3px 8px', fontSize: '11px', borderRadius: '6px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', fontWeight: 700 }}>
                    <span>Preview all</span>
                    <span>↗</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Sticky Action (Hidden for Student & Faculty Login) */}
            {!isStudentUser && !isFacultyUser && (
            <div style={{ marginTop: '10px', paddingBottom: '14px' }}>
              <button type="button" className="btn-primary-large" onClick={() => callWin('openStageUpdateSheet')}>
                <span>Update Stage</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
            )}
          </div>

          {/* 2. TEAM TAB */}
          <div id="tab-team" className="tab-pane">
            <div className="sheet-info-card">
              <div className="sheet-card-header">
                <div className="sheet-card-title">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                  </svg>
                  <span>Team Roster</span>
                </div>
              </div>

              <div id="teamMembersList" className="team-grid-list">
                {/* Injected by JS */}
              </div>
            </div>

            {/* Student ID Card (Campus Identity Card Component) - Hidden first until admin clicks student name */}
            <div id="teamTabStudentIdCard" className="student-id-card-container" style={{ display: 'none' }}>
              {/* ID Card Body: Big Photo on Left, Details on Right */}
              <div className="id-card-body">
                <div className="id-card-main-layout">
                  {/* Left Column: Big Student Photo */}
                  <div className="id-card-photo-box">
                    <div id="idCardAvatar" className="id-card-avatar team-avatar-blue">
                      <img
                        src="/assets/images/students/student-1.jpg"
                        alt="Aarav Deshmukh"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const next = e.currentTarget.nextElementSibling as HTMLElement | null;
                          if (next) next.style.display = 'flex';
                        }}
                      />
                      <span style={{ display: 'none' }}>AD</span>
                    </div>
                  </div>

                  {/* Right Column: Student Details */}
                  <div className="id-card-info-main">
                    <div id="idCardName" className="id-card-student-name">Aarav Deshmukh</div>
                    <div className="id-card-role-line">
                      <span id="idCardRoleBadge" className="id-card-role-pill lead">Project Lead</span>
                      <span id="idCardDeptBadge" className="id-card-role-pill dept">B.E. (IT)</span>
                    </div>

                    {/* Key/Value Grid (Class, Roll No., Department, Batch, Academic Year) */}
                    <div className="id-card-grid">
                      <div className="id-card-field">
                        <span className="id-card-field-label">Class</span>
                        <span id="idCardClass" className="id-card-field-value">Final Year B.E.</span>
                      </div>
                      <div className="id-card-field">
                        <span className="id-card-field-label">Roll No.</span>
                        <span id="idCardRollNumber" className="id-card-field-value">2021-IT-017</span>
                      </div>
                      <div className="id-card-field">
                        <span className="id-card-field-label">Department</span>
                        <span id="idCardDepartment" className="id-card-field-value">B.E. (IT)</span>
                      </div>
                      <div className="id-card-field">
                        <span className="id-card-field-label">Batch</span>
                        <span id="idCardBatch" className="id-card-field-value">2021-2025</span>
                      </div>
                      <div className="id-card-field">
                        <span className="id-card-field-label">Academic Year</span>
                        <span id="idCardYear" className="id-card-field-value">4th Year • Sem 8</span>
                      </div>
                      <div className="id-card-field" style={{ position: 'relative' }}>
                        <span className="id-card-field-label">Ongoing Projects</span>
                        <button
                          type="button"
                          id="idCardOngoingBtn"
                          onClick={(e) => {
                            e.stopPropagation();
                            const dd = document.getElementById('idCardOngoingDropdown');
                            if (dd && dd.getAttribute('data-can-open') === '1') {
                              dd.style.display = dd.style.display === 'block' ? 'none' : 'block';
                            }
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            border: '1px solid #E2E8F0',
                            background: '#F8FAFC',
                            color: '#0F172A',
                            borderRadius: '6px',
                            padding: '2px 8px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            width: 'fit-content',
                          }}
                        >
                          <span id="idCardOngoingCount">1</span>
                          <span id="idCardOngoingChevron" style={{ fontSize: '9px', color: '#64748B' }}>▼</span>
                        </button>
                        <div
                          id="idCardOngoingDropdown"
                          data-can-open="1"
                          style={{
                            display: 'none',
                            position: 'absolute',
                            top: 'calc(100% + 4px)',
                            right: 0,
                            minWidth: '200px',
                            maxWidth: '250px',
                            background: '#FFFFFF',
                            border: '1px solid #CBD5E1',
                            borderRadius: '10px',
                            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
                            padding: '6px',
                            zIndex: 60,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Domain Chips (1 or 2 Domains e.g. IoT, Software etc) */}
                <div className="id-card-domains-row">
                  <span className="id-card-domains-label">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                      <line x1="8" y1="21" x2="16" y2="21"></line>
                      <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>
                    <span>Domain:</span>
                  </span>
                  <div id="idCardDomainsList" className="id-card-domains-list">
                    <span className="id-domain-pill iot">IoT</span>
                    <span className="id-domain-pill">Software</span>
                  </div>
                </div>
              </div>

              {/* ID Card Barcode & Contact Footer */}
              <div className="id-card-footer">
                <div className="id-card-barcode-strip">
                  <div className="id-barcode-lines"></div>
                  <span id="idCardBarcodeNum" className="id-barcode-number">IIBC-STU-8123-AUTH</span>
                </div>
                {!isStudentUser && (
                <div className="id-card-quick-actions">
                  <a id="idCardPhoneBtn" href="tel:" className="id-action-icon-btn" title="Call Student">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  </a>
                  <a id="idCardWaBtn" href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="id-action-icon-btn" title="WhatsApp Student">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                  </a>
                  <a id="idCardEmailBtn" href="mailto:" className="id-action-icon-btn" title="Email Student">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  </a>
                </div>
                )}
              </div>
            </div>

            {/* Bottom Primary Action for Team Tab */}
            <div style={{ marginTop: '10px', paddingBottom: '20px' }}>
              <button type="button" className="btn-primary-large" onClick={() => callWin('openAddTeamSheet')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Add Team Member</span>
              </button>
            </div>
          </div>

          {/* 3. EVALUATION TAB (Image Rubric Reference) */}
          <div id="tab-evaluation" className="tab-pane">
            {/* Evaluation Criteria Card */}
            <div className="sheet-info-card" style={{ padding: '8px 10px', marginBottom: '6px' }}>
              <div className="sheet-card-header" style={{ marginBottom: '6px' }}>
                <div className="sheet-card-title" style={{ fontSize: '12.5px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                  </svg>
                  <span>Evaluation Criteria</span>
                </div>
                <div id="evaluationTotalScore" className="eval-header-score-badge" style={{ fontSize: '10.5px', padding: '2px 7px' }}>
                  Total: 0 / 50
                </div>
              </div>

              {/* Criteria Rubric Table (Matches Rubric Table Specification) */}
              <div className="rubric-table-responsive">
                <table className="rubric-table">
                  <thead>
                    <tr>
                      <th className="col-sr">Sr. No.</th>
                      <th className="col-criteria">Evaluation Criteria</th>
                      <th className="col-max">Max Marks</th>
                      <th className="col-awarded">Marks Awarded</th>
                    </tr>
                  </thead>
                  <tbody id="evaluationRubricBody">
                    {/* Injected dynamically by JS */}
                  </tbody>
                </table>
              </div>

              {/* Request Fund Field */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '5px', padding: '4px 8px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '7px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>Request Fund</span>
                <div style={{ position: 'relative', maxWidth: '120px' }}>
                  <input type="text" id="evaluationFundingInput" className="form-input" placeholder="₹ 0" defaultValue="₹ 0" style={{ height: '26px', padding: '2px 8px', fontSize: '12px', fontWeight: 500, textAlign: 'right' }} onChange={(e) => callWin('saveFundingAmount', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Project Note Card (Internal project notes & observations) */}
            <div className="sheet-info-card" style={{ marginTop: '4px', padding: '8px 10px', marginBottom: '6px' }}>
              <div className="sheet-card-header" style={{ marginBottom: '3px' }}>
                <div className="sheet-card-title" style={{ fontSize: '12.5px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <line x1="10" y1="9" x2="8" y2="9"></line>
                  </svg>
                  <span>Project Note</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span id="projectNoteSaveBadge" className="remark-status-badge" style={{ display: 'none' }}>Saved</span>
                </div>
              </div>
              <div style={{ marginTop: '2px' }}>
                <div className="textarea-voice-wrapper voice-note-ctrl" data-target="projectNoteInput">
                  <textarea id="projectNoteInput" className="form-textarea evaluation-remarks-textarea" placeholder="Add internal project notes, background or incubation observations..." rows={1} style={{ minHeight: '42px', fontSize: '12px', padding: '6px 30px 6px 8px' }} onInput={(e) => callWin('saveProjectNoteDebounced', (e.target as HTMLTextAreaElement).value)} onChange={(e) => callWin('saveProjectNote', e.target.value)}></textarea>
                  <button type="button" className="btn-voice-mic btn-voice-mic-inline" title="Voice to text (dictate note)" aria-label="Voice to text">
                    <svg className="mic-icon-idle" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                      <line x1="12" y1="19" x2="12" y2="23"></line>
                      <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                  </button>
                </div>
                <div className="voice-status-feedback" id="projectNoteInput-voice-status" style={{ display: 'none' }}></div>
              </div>
            </div>

            {/* Review Decision Card */}
            <div className="sheet-info-card" style={{ marginTop: '4px', marginBottom: '10px', padding: '8px 10px' }}>
              <div className="sheet-card-header" style={{ marginBottom: '4px' }}>
                <div className="sheet-card-title" style={{ fontSize: '12.5px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                  </svg>
                  <span>Update Stage</span>
                </div>
              </div>

              {/* 3 Quick Update Stage Options */}
              <div
                className="decision-options-group"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '5px',
                  marginTop: '6px',
                  marginBottom: '8px',
                }}
              >
                {[
                  isPfCommitteeUser ? 'To Chancellor Sir' : 'PF Presentation',
                  'Re - Evaluation',
                  'Rejected',
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className="decision-option-label"
                    data-decision={opt}
                    onClick={() => callWin('selectReviewDecision', opt)}
                    style={{
                      background: '#FFFFFF',
                      textAlign: 'center',
                      justifyContent: 'center',
                      padding: '5px 4px',
                      fontSize: '10px',
                      fontWeight: 500,
                      lineHeight: 1.2,
                      gap: '3px',
                      borderRadius: '7px',
                      minHeight: '28px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span className="custom-radio" style={{ width: '10px', height: '10px', borderWidth: '1.5px' }}></span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>

              {/* Dropdown Remark Note */}
              <div id="reviewRemarkDropdownSection" className="review-remark-dropdown-wrap">
                <div id="reviewRemarkToggleBar" className="review-remark-toggle-bar is-open" onClick={() => callWin('toggleReviewRemarkDropdown')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>Remark Note</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <svg id="reviewRemarkChevron" className="review-remark-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </div>
                </div>

                <div id="reviewRemarkDropdownContent" className="review-remark-dropdown-content is-open">
                  {/* Remark Note Textarea */}
                  <div className="textarea-voice-wrapper" data-target="reviewRemarkNoteInput">
                    <textarea id="reviewRemarkNoteInput" className="form-textarea evaluation-remarks-textarea" placeholder="Add specific evaluator remarks and feedback for this decision..." rows={2} onInput={(e) => callWin('saveReviewRemarksDebounced', (e.target as HTMLTextAreaElement).value)} onChange={(e) => callWin('saveReviewRemarks', e.target.value)}></textarea>
                  </div>

                  {/* Save Option Below Remark Note */}
                  <div className="review-remark-save-row" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                    <span id="reviewRemarkSaveNotice" style={{ fontSize: '11.5px', fontWeight: 600, color: '#16A34A', display: 'none' }}>Saved successfully!</span>
                    <button type="button" id="saveReviewRemarkBtn" className="btn-save-remark" onClick={() => callWin('handleManualSaveReviewRemarks')}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4. UPDATES TAB */}
          <div id="tab-updates" className="tab-pane">
            {/* Vertical Timeline Stream */}
            <div id="updatesTimelineContainer" className="timeline-stream-container">
              {/* Injected dynamically by JS */}
            </div>
          </div>

          {/* 6. FUND HANDLING TAB */}
          {(isStudentUser || isFacultyUser || isAdminUser) && (
          <div id="tab-fund-handling" className="tab-pane">
            <FundHandlingPanel
              projectId={Number(getWinProp<{ id?: number }>('currentProject')?.id || 0)}
              isAdminUser={isAdminUser}
            />
          </div>
          )}

          {/* 5. FUNDING TAB */}
          <div id="tab-funding" className="tab-pane">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '10px 12px',
                marginBottom: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Approved</div>
                  <div id="mobileFundingSummaryApproved" style={{ fontSize: '13.5px', fontWeight: 800, color: '#047857' }}>&#8377;0</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Disbursed</div>
                  <div id="mobileFundingSummaryDisbursed" style={{ fontSize: '13.5px', fontWeight: 800, color: '#B45309' }}>&#8377;0</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Remaining</div>
                  <div id="mobileFundingSummaryRemaining" style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>&#8377;0</div>
                </div>
              </div>

              <button
                type="button"
                id="mobileFundingAddBtn"
                onClick={() => (window as unknown as { openFundingAddModal?: (pid: number) => void; currentProject?: { id?: number } }).openFundingAddModal?.((window as unknown as { currentProject?: { id?: number } }).currentProject?.id || 0)}
                style={{
                  background: '#7B1113',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '9px',
                  padding: '7px 13px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                + Add
              </button>
            </div>

            <div id="mobileFundingTimelineContainer" className="timeline-stream-container">
              {/* Populated dynamically by JS */}
            </div>
          </div>
        </div>
      </div>

      {/* Slide Deck Full Preview Modal */}
      <div id="slidePreviewModal" className="sheet-modal" style={{ maxHeight: '85vh' }}>
        <div className="sheet-handle-bar"></div>

        <div className="sheet-header">
          <div className="sheet-header-top">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Presentation Pitch Deck</h3>
              <p className="sheet-meta-desc">LayerFlow_Pitch_Deck.pptx (12 Slides)</p>
            </div>
            <button type="button" className="sheet-close-btn" data-close-sheet="slidePreviewModal">&times;</button>
          </div>
        </div>

        <div className="sheet-body-content no-scrollbar">
          {/* Big Slide 1 */}
          <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '14px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span className="stage-badge purple">Slide 01 / 12</span>
              <span style={{ fontSize: '11px', color: '#94A3B8' }}>Title Slide</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>LayerFlow</h2>
            <p style={{ fontSize: '13px', color: '#7B1113', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>AI WORKFLOW AUTOMATION FOR TEAMS</p>
            <p style={{ fontSize: '12.5px', color: '#64748B' }}>Student Founder: Aarav Deshmukh • Department of Information Technology</p>
          </div>

          {/* Big Slide 2 */}
          <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '14px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span className="stage-badge amber">Slide 02 / 12</span>
              <span style={{ fontSize: '11px', color: '#94A3B8' }}>Problem Statement</span>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#D97706', marginBottom: '8px' }}>The Problem</h3>
            <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>Enterprise teams lose 18+ hours weekly switching between fragmented SaaS tools and manual spreadsheets, resulting in lost client communications and stalled projects.</p>
          </div>

          {/* Big Slide 3 */}
          <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '14px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span className="stage-badge green">Slide 03 / 12</span>
              <span style={{ fontSize: '11px', color: '#94A3B8' }}>Our Solution</span>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#16A34A', marginBottom: '8px' }}>One Connected Workspace</h3>
            <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>Autonomous agents orchestrating tasks across email, calendar, and CRM databases with self-healing webhook automations.</p>
          </div>
        </div>
      </div>

      {/* Pitch Deck Instructions & 12-Slide Guidelines Bottom Sheet */}
      {showPitchGuidelinesModal && (
        <div
          onClick={() => setShowPitchGuidelinesModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            background: 'rgba(15, 23, 42, 0.52)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '540px',
              height: '86vh',
              maxHeight: '86vh',
              background: '#FFFFFF',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 -10px 30px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div style={{ width: '40px', height: '4px', background: '#CBD5E1', borderRadius: '99px', margin: '10px auto 6px', flexShrink: 0 }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 16px 12px', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>Pitch Deck Presentation Rules</h3>
                <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: '#64748B' }}>Atharva University Mumbai • 12-Slide Format</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPitchGuidelinesModal(false)}
                style={{ width: '28px', height: '28px', borderRadius: '50%', border: 'none', background: '#F1F5F9', color: '#475569', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <div
              className="no-scrollbar"
              style={{
                padding: '14px 16px 28px',
                overflowY: 'auto',
                flex: '1 1 0',
                minHeight: 0,
                WebkitOverflowScrolling: 'touch',
                overscrollBehavior: 'contain',
                touchAction: 'pan-y',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ background: '#FDF2F2', border: '1px solid #FECDD3', borderRadius: '10px', padding: '10px' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#7B1113' }}>Max 12 Slides</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>University PPT standard</div>
                </div>
                <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '10px' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>Max 25 MB</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>.pdf (recommended) • .pptx • .ppt</div>
                </div>
              </div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: '4px' }}>
                Mandatory 12-Slide Structure
              </div>
              {PITCH_GUIDELINES_SLIDES.map((s) => (
                <div key={s.num} style={{ display: 'flex', gap: '10px', padding: '8px 10px', border: '1px solid #E2E8F0', borderRadius: '10px', background: '#FFFFFF' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#7B1113', background: '#FDF2F2', border: '1px solid #FECDD3', borderRadius: '6px', padding: '2px 7px', height: 'fit-content' }}>
                    {s.num}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{s.title}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.4, marginTop: '2px' }}>{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <EditProjectLinksModal
        isOpen={showEditLinksModal}
        onClose={() => setShowEditLinksModal(false)}
        projectId={editLinksTarget.id}
        initialGithubUrl={editLinksTarget.github_url}
        initialDemoUrl={editLinksTarget.demo_url}
      />
    </>
  );
}
