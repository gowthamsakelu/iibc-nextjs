'use client';

import { callWin } from './modalUtils';

export default function EditOverviewSheet() {
  return (
    <div id="editOverviewSheet" className="sheet-modal" style={{ height: '85vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Edit Project Overview</h3>
            <p className="sheet-meta-desc">Modify startup core details and lead info</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="editOverviewSheet">&times;</button>
        </div>
      </div>

      <form id="editOverviewForm" className="sheet-body-content no-scrollbar">
        <input type="hidden" id="editOverviewProjectId" name="project_id" defaultValue="" />

        <div className="form-group">
          <label className="form-label" htmlFor="editOverviewTitle">Project Name</label>
          <input type="text" id="editOverviewTitle" name="title" className="form-input" required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="editOverviewTagline">Tagline</label>
          <input type="text" id="editOverviewTagline" name="tagline" className="form-input" required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="editOverviewLead">Project Lead</label>
          <input type="text" id="editOverviewLead" name="lead_name" className="form-input" required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="editOverviewMentor">Assigned Mentor</label>
          <select id="editOverviewMentor" name="mentor_name" className="form-select">
            <option value="">-- No Mentor Assigned --</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="editOverviewCategory">Category / Project Type</label>
            <select id="editOverviewCategory" name="category" className="form-select" onChange={(e) => callWin('toggleEditOtherCategory', e.target.value)}>
              <option value="AI / Productivity">AI / Productivity</option>
              <option value="AI / Travel">AI / Travel</option>
              <option value="AI / Healthcare">AI / Healthcare</option>
              <option value="Campus Tech">Campus Tech</option>
              <option value="CleanTech / IoT">CleanTech / IoT</option>
              <option value="EdTech">EdTech</option>
              <option value="FinTech">FinTech</option>
              <option value="Software">Software</option>
              <option value="Hardware / Embedded">Hardware / Embedded</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="editOverviewDepartment">Department</label>
            <select id="editOverviewDepartment" name="department" className="form-select">
              <option value="BE">BE</option>
              <option value="Btech">Btech</option>
              <option value="BSc Data science">BSc Data science</option>
              <option value="Bca">Bca</option>
              <option value="Mca">Mca</option>
              <option value="Msc">Msc</option>
              <option value="Hotel Management">Hotel Management</option>
            </select>
          </div>
        </div>

        <div className="form-group" id="editOverviewOtherCategoryGroup" style={{ display: 'none', background: '#FAF5FF', border: '1px solid #E9D5FF', borderRadius: '12px', padding: '10px 12px', marginBottom: '12px' }}>
          <label className="form-label" htmlFor="editOverviewOtherCategory" style={{ fontSize: '11.5px', fontWeight: 700, color: '#7E22CE', marginBottom: '4px' }}>Specify Other Project Type / Category *</label>
          <input type="text" id="editOverviewOtherCategory" name="other_category" className="form-input" placeholder="e.g. Agritech, CyberSecurity, Robotics, Gaming" />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="editOverviewDesc">Idea Overview</label>
          <textarea id="editOverviewDesc" name="description" className="form-textarea" rows={3}></textarea>
        </div>

        <div className="form-group" style={{ marginBottom: '12px' }}>
          <label className="form-label" htmlFor="editOverviewGithubUrl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path>
              </svg>
              <span>GitHub Repository URL</span>
            </span>
            <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#64748B' }}>Optional</span>
          </label>
          <input type="url" id="editOverviewGithubUrl" name="github_url" className="form-input" placeholder="https://github.com/username/project" />
        </div>

        <div className="form-group" style={{ marginBottom: '14px' }}>
          <label className="form-label" htmlFor="editOverviewDemoUrl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#16A34A' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
              <span>Live Demo / Deployment URL (Vercel, Render)</span>
            </span>
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#16A34A', background: '#DCFCE7', padding: '1px 6px', borderRadius: '4px' }}>Go Live</span>
          </label>
          <input type="url" id="editOverviewDemoUrl" name="demo_url" className="form-input" placeholder="https://myproject.vercel.app" />
        </div>

        
        <div className="form-group" style={{ marginBottom: '14px' }}>
          <label className="form-label" htmlFor="editOverviewPitchDeck" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
              <span>Project Presentation (PPT / PDF)</span>
            </span>
            <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#64748B' }}>Optional</span>
          </label>
          <input
            type="file"
            id="editOverviewPitchDeck"
            name="pitch_deck"
            accept=".ppt,.pptx,.pdf,.doc,.docx"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              const nameEl = document.getElementById('editOverviewPitchDeckSelectedName');
              if (nameEl) {
                nameEl.textContent = f ? f.name : 'Upload Pitch Deck PPT / PDF';
              }
            }}
          />
          <div
            onClick={() => document.getElementById('editOverviewPitchDeck')?.click()}
            style={{
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              border: '1.5px dashed #CBD5E1',
              borderRadius: '12px',
              background: '#F8FAFC',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="12" y1="18" x2="12" y2="12"></line>
                  <line x1="9" y1="15" x2="15" y2="15"></line>
                </svg>
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div id="editOverviewPitchDeckSelectedName" style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Upload Pitch Deck PPT / PDF
                </div>
                <div id="editOverviewPitchDeckHint" style={{ fontSize: '11px', color: '#64748B', marginTop: '1px' }}>
                  Tap to browse (.pdf, .pptx, .ppt) • Max 25 MB
                </div>
              </div>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#7B1113', background: '#FDF2F2', border: '1px solid #FECDD3', padding: '4px 10px', borderRadius: '7px', flexShrink: 0 }}>
              Browse
            </span>
          </div>
        </div>
<div style={{ marginTop: '10px', paddingBottom: '20px' }}>
          <button type="submit" className="btn-primary-large">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
