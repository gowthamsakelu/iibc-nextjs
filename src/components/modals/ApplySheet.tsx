'use client';

import { callWin } from './modalUtils';

export default function ApplySheet({ isAdminUser = false }: { isAdminUser?: boolean }) {
  void isAdminUser;
  return (
    <div id="applySheet" className="sheet-modal" style={{ height: '88vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Submit Startup Proposal
            </h2>
            <p className="sheet-meta-desc" style={{ marginTop: '3px', fontSize: '11.5px', color: '#64748B' }}>
              Register a new student startup idea for incubation evaluation
            </p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="applySheet" title="Close" aria-label="Close" style={{ flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <form id="applyForm" className="sheet-body-content no-scrollbar">
        {/* Pitch Deck Presentation Upload Field (Top of Form) */}
        <div className="form-group" style={{ marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <label className="form-label" style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
              </svg>
              <span>Pitch Deck Presentation (PPT)</span>
            </label>
            <button type="button" onClick={(e) => callWin('openPitchDeckGuidelines', e)} style={{ background: 'none', border: 'none', padding: 0, fontSize: '11.5px', fontWeight: 700, color: '#7B1113', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              <span>Instructions</span>
            </button>
          </div>

          <input type="file" id="applyPitchDeckInput" name="pitch_deck" accept=".pptx,.ppt,.pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint,application/pdf" style={{ display: 'none' }} onChange={(e) => callWin('handleApplyPitchDeckFile', e.target)} />
          <input type="hidden" id="applyPitchDeckFileName" name="pitch_deck_file" defaultValue="" />

          <div id="pitchDeckDropzone" className="pitch-deck-dropzone" onClick={() => callWin('triggerPitchDeckUpload')} onDragOver={(e) => callWin('handlePitchDeckDragOver', e)} onDragLeave={(e) => callWin('handlePitchDeckDragLeave', e)} onDrop={(e) => callWin('handlePitchDeckDrop', e)} style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', border: '1.5px dashed #CBD5E1', borderRadius: '12px', background: '#F8FAFC', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="12" y1="18" x2="12" y2="12"></line>
                  <line x1="9" y1="15" x2="15" y2="15"></line>
                </svg>
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                  Upload Pitch Deck PPT / PDF
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                  Tap to browse (.pdf recommended, .pptx, .ppt) • Max 25 MB / 12 Slides
                </div>
              </div>
            </div>
            <div style={{ flexShrink: 0 }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#7B1113', background: '#FDF2F2', border: '1px solid #FECDD3', padding: '4px 10px', borderRadius: '7px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                Browse
              </span>
            </div>
          </div>

          <div id="pitchDeckUploadedState" className="pitch-deck-uploaded-box" style={{ display: 'none', padding: '9px 12px', border: '1.5px solid #E2E8F0', borderRadius: '12px', background: '#FFFFFF' }} onClick={(e) => callWin('openPitchDeckGuidelines', e)} title="Click to view slide deck instructions & 12-slide checklist">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0, flex: 1 }}>
                <div className="pitch-deck-file-tag" style={{ padding: '4px 8px', fontSize: '10.5px' }}>
                  PPTX
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div id="pitchDeckFileNameDisplay" style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Presentation.pptx
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', marginTop: '1px' }}>
                    <span id="pitchDeckFileSizeDisplay" style={{ color: '#64748B', fontWeight: 600 }}>3.8 MB</span>
                    <span style={{ color: '#CBD5E1' }}>•</span>
                    <span style={{ color: '#16A34A', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      ≤ 12 Slides Compliant
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                <button type="button" onClick={(e) => callWin('removeApplyPitchDeck', e)} className="pitch-deck-remove-btn" title="Remove presentation" style={{ width: '28px', height: '28px', fontSize: '16px' }}>&times;</button>
              </div>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="applyTitle">Startup Project Name *</label>
          <input type="text" id="applyTitle" name="title" className="form-input" placeholder="e.g. LayerFlow" required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="applyTagline">Short Tagline *</label>
          <input type="text" id="applyTagline" name="tagline" className="form-input" placeholder="e.g. AI workflow automation for teams" required />
        </div>

        {/* Hidden input for Project Lead name (auto-synced from Member 1) */}
        <input type="hidden" id="applyLeadName" name="lead_name" defaultValue="" />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="applyDepartment">Department *</label>
            <select id="applyDepartment" name="department" className="form-select" defaultValue="" onChange={(e) => callWin('syncApplyDeptToMembers', e.target.value)} required>
              <option value="" disabled>Select</option>
              <option value="Bachelor of Computer Applications (BCA)">Bachelor of Computer Applications (BCA)</option>
              <option value="B.Sc. Data Science">B.Sc. Data Science</option>
              <option value="Master of Computer Applications (MCA)">Master of Computer Applications (MCA)</option>
              <option value="M.Sc. Data Science">M.Sc. Data Science</option>
              <option value="B.Tech in CSE (Cyber Security)">B.Tech in CSE (Cyber Security)</option>
              <option value="B.Tech in Artificial Intelligence & Machine Learning">B.Tech in Artificial Intelligence &amp; Machine Learning</option>
              <option value="B.Tech in Robotics & Automation">B.Tech in Robotics &amp; Automation</option>
              <option value="B.Tech in Information Technology">B.Tech in Information Technology</option>
              <option value="B.Tech in Computer Engineering">B.Tech in Computer Engineering</option>
              <option value="B.Tech in Artificial Intelligence and Data Science">B.Tech in Artificial Intelligence and Data Science</option>
              <option value="B.Tech in Electronics & Telecommunications (EXTC)">B.Tech in Electronics &amp; Telecommunications (EXTC)</option>
              <option value="B.Tech in Electronics & Computer Science (E-CS)">B.Tech in Electronics &amp; Computer Science (E-CS)</option>
              <option value="B.Tech in Electrical Engineering">B.Tech in Electrical Engineering</option>
              <option value="DSY – Information Technology">DSY – Information Technology</option>
              <option value="DSY – Computer Science Engineering">DSY – Computer Science Engineering</option>
              <option value="DSY– Artificial Intelligence & Data Science">DSY– Artificial Intelligence &amp; Data Science</option>
              <option value="DSY– Artificial Intelligence & Machine Learning">DSY– Artificial Intelligence &amp; Machine Learning</option>
              <option value="DSY - CSE (Cyber Security)">DSY - CSE (Cyber Security)</option>
              <option value="M.Tech in Computer Engineering">M.Tech in Computer Engineering</option>
              <option value="M.Tech in Micro Electronics & VLSI Design">M.Tech in Micro Electronics &amp; VLSI Design</option>
              <option value="Ph.D Engineering & Technology">Ph.D Engineering &amp; Technology</option>
              <option value="B.E INFT">B.E INFT</option>
              <option value="B.E CMPN">B.E CMPN</option>
              <option value="B.E EXTC">B.E EXTC</option>
              <option value="B.E ECS">B.E ECS</option>
              <option value="B.E ELEC">B.E ELEC</option>
              <option value="other option">other option</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="applyTeamSize">Team Size *</label>
            <select id="applyTeamSize" name="team_size" className="form-select" defaultValue="" onChange={(e) => callWin('renderApplyTeamMembers', e.target.value)} required>
              <option value="" disabled>Select</option>
              <option value="1">1 (Solo Lead)</option>
              <option value="2">2 Members</option>
              <option value="3">3 Members</option>
              <option value="4">4 Members</option>
            </select>
          </div>
        </div>

        {/* Dynamic Team Members Details Section */}
        <div id="applyTeamMembersSection" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '12px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label className="form-label" style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <span>Team Members Details</span>
            </label>
            <span id="applyTeamMembersBadge" style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', background: '#F1F5F9', padding: '2px 8px', borderRadius: '9999px', border: '1px solid #E2E8F0' }}>
              Select Team Size
            </span>
          </div>
          <div id="applyTeamMembersList" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ textAlign: 'center', padding: '20px 14px', background: '#FFFFFF', border: '1.5px dashed #CBD5E1', borderRadius: '12px', color: '#64748B', fontSize: '12px' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '4px', display: 'inline-block' }}>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <div style={{ fontWeight: 700, color: '#334155', marginBottom: '2px' }}>Select Team Size</div>
              <div>Choose team size above to enter member details</div>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="applyMentor" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
              <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
            </svg>
            <span>Select Mentor</span>
          </label>
          <select id="applyMentor" name="mentor_name" className="form-select">
            <option value="">No Mentor Selected</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="applyClassTeacher">Select Class Teacher</label>
            <select id="applyClassTeacher" name="class_teacher" className="form-select">
              <option value="">No Class Teacher Selected</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="applyProjectFridayWeek">Project Friday Week</label>
            <input
              type="number"
              id="applyProjectFridayWeek"
              name="project_friday_week"
              className="form-input"
              min={1}
              max={53}
              placeholder="e.g. 50"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="applyCategory">Category / Project Type</label>
          <select id="applyCategory" name="category" className="form-select" onChange={(e) => callWin('toggleApplyOtherCategory', e.target.value)}>
            <option value="AI / Productivity">AI / Productivity</option>
            <option value="AI / Healthcare">AI / Healthcare</option>
            <option value="Campus Tech">Campus Tech</option>
            <option value="FinTech">FinTech</option>
            <option value="CleanTech / IoT">CleanTech / IoT</option>
            <option value="EdTech">EdTech</option>
            <option value="Software">Software</option>
            <option value="Hardware / Embedded">Hardware / Embedded</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group" id="applyOtherCategoryGroup" style={{ display: 'none', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '10px 12px', marginTop: '-6px', marginBottom: '12px' }}>
          <label className="form-label" htmlFor="applyOtherCategory" style={{ fontSize: '11px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Specify Other Project Type / Category *</label>
          <input type="text" id="applyOtherCategory" name="other_category" className="form-input" placeholder="e.g. Agritech, CyberSecurity, Robotics, Gaming, AR/VR" style={{ fontSize: '12px', borderColor: '#CBD5E1' }} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="applyDescription">Idea Overview &amp; Problem Statement</label>
          <textarea id="applyDescription" name="description" className="form-textarea" placeholder="Describe the problem, innovative solution, and target market..."></textarea>
        </div>

        {/* Optional Live Demo & GitHub Repository Links */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <label className="form-label" style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
              <span>Demo &amp; Repository Links</span>
            </label>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', background: '#F1F5F9', border: '1px solid #E2E8F0', padding: '2px 7px', borderRadius: '9999px' }}>Optional</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* GitHub Repository Input */}
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', color: '#475569', pointerEvents: 'none' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path>
                </svg>
              </div>
              <input type="url" id="applyGithubUrl" name="github_url" className="form-input" style={{ paddingLeft: '34px', fontSize: '12.5px' }} placeholder="GitHub link" />
            </div>

            {/* Live Demo / Vercel / Render Link Input */}
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', color: '#16A34A', pointerEvents: 'none' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
              </div>
              <input type="url" id="applyDemoUrl" name="demo_url" className="form-input" style={{ paddingLeft: '34px', fontSize: '12.5px' }} placeholder="Demo live URL - e.g Render/vercel" />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '10px', paddingBottom: '20px' }}>
          <button type="submit" className="btn-primary-large">
            Submit Application
          </button>
        </div>
      </form>
    </div>
  );
}
