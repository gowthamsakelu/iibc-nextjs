'use client';

export default function EditTeamMemberSheet() {
  return (
    <div id="editTeamMemberSheet" className="sheet-modal" style={{ maxHeight: '84vh', zIndex: 1060 }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Edit Team Member</h3>
            <p className="sheet-meta-desc">Update contributor profile, role and contact details</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="editTeamMemberSheet">&times;</button>
        </div>
      </div>

      <form id="editTeamMemberForm" className="sheet-body-content no-scrollbar">
        <input type="hidden" id="editTeamMemberId" name="member_id" defaultValue="" />
        <input type="hidden" id="editTeamMemberProjectId" name="project_id" defaultValue="" />

        <div className="form-group">
          <label className="form-label" htmlFor="editTeamMemberName">Full Name *</label>
          <input type="text" id="editTeamMemberName" name="name" className="form-input" placeholder="e.g. Priya Sharma" required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="editTeamMemberRole">Role / Specialization *</label>
          <input type="text" id="editTeamMemberRole" name="role" className="form-input" placeholder="e.g. Frontend & UI/UX Designer" required list="teamRoleSuggestions" />
          <datalist id="teamRoleSuggestions">
            <option value="Project Lead & System Architect" />
            <option value="Frontend & UI/UX Designer" />
            <option value="Backend & Cloud Engineer" />
            <option value="Machine Learning Specialist" />
            <option value="AI / ML Specialist" />
            <option value="Hardware / Embedded Systems" />
            <option value="Product & Business Lead" />
            <option value="Faculty Mentor" />
          </datalist>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="editTeamMemberClass">Class *</label>
            <input type="text" id="editTeamMemberClass" name="class" className="form-input" placeholder="e.g. Final Year B.E." />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="editTeamMemberRoll">Roll No. *</label>
            <input type="text" id="editTeamMemberRoll" name="roll_number" className="form-input" placeholder="e.g. 2021-IT-017" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="editTeamMemberDept">Department *</label>
            <select id="editTeamMemberDept" name="department" className="form-select">
              <option value="BE">BE</option>
              <option value="Btech">Btech</option>
              <option value="BSc Data science">BSc Data science</option>
              <option value="Bca">Bca</option>
              <option value="Mca">Mca</option>
              <option value="Msc">Msc</option>
              <option value="Hotel Management">Hotel Management</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="editTeamMemberBatch">Batch *</label>
            <input type="text" id="editTeamMemberBatch" name="batch" className="form-input" placeholder="e.g. 2021-2025" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="editTeamMemberYear">Academic Year *</label>
            <select id="editTeamMemberYear" name="academic_year" className="form-select">
              <option value="Final Year • Sem 8">Final Year • Sem 8</option>
              <option value="Final Year • Sem 7">Final Year • Sem 7</option>
              <option value="Third Year • Sem 6">Third Year • Sem 6</option>
              <option value="Third Year • Sem 5">Third Year • Sem 5</option>
              <option value="Second Year • Sem 4">Second Year • Sem 4</option>
              <option value="Second Year • Sem 3">Second Year • Sem 3</option>
              <option value="First Year • Sem 2">First Year • Sem 2</option>
              <option value="First Year • Sem 1">First Year • Sem 1</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="editTeamMemberEmail">Student Email</label>
            <input type="email" id="editTeamMemberEmail" name="email" className="form-input" placeholder="student@iibc.ac.in" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="editTeamMemberPhone">Phone Number</label>
          <input type="tel" id="editTeamMemberPhone" name="phone" className="form-input" placeholder="+91 98765 43210" />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px', paddingBottom: '24px' }}>
          <button type="button" className="btn-action-secondary" data-close-sheet="editTeamMemberSheet" style={{ flex: 1, height: '44px' }}>
            Cancel
          </button>
          <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px' }}>
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
