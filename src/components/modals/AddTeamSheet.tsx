'use client';

export default function AddTeamSheet() {
  return (
    <div id="addTeamSheet" className="sheet-modal" style={{ maxHeight: '80vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Add Team Member</h3>
            <p className="sheet-meta-desc">Register student co-founder or technical contributor</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="addTeamSheet">&times;</button>
        </div>
      </div>

      <form id="addTeamForm" className="sheet-body-content no-scrollbar">
        <input type="hidden" id="addTeamProjectId" name="project_id" defaultValue="" />

        <div className="form-group">
          <label className="form-label" htmlFor="teamMemberName">Full Name *</label>
          <input type="text" id="teamMemberName" name="name" className="form-input" placeholder="e.g. Neha Roy" required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="teamMemberRole">Role / Specialization *</label>
          <select id="teamMemberRole" name="role" className="form-select">
            <option value="Frontend & UI/UX">Frontend &amp; UI/UX</option>
            <option value="Backend & Cloud">Backend &amp; Cloud</option>
            <option value="AI / ML Specialist">AI / ML Specialist</option>
            <option value="Hardware / Embedded Systems">Hardware / Embedded Systems</option>
            <option value="Product & Business Lead">Product &amp; Business Lead</option>
            <option value="Faculty Mentor">Faculty Mentor</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="teamMemberClass">Class *</label>
            <input type="text" id="teamMemberClass" name="class" className="form-input" placeholder="e.g. Final Year B.E." defaultValue="Final Year B.E." />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="teamMemberRoll">Roll No. *</label>
            <input type="text" id="teamMemberRoll" name="roll_number" className="form-input" placeholder="e.g. 2021-IT-017" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="teamMemberDept">Department *</label>
            <select id="teamMemberDept" name="department" className="form-select" defaultValue="BE">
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
            <label className="form-label" htmlFor="teamMemberBatch">Batch *</label>
            <input type="text" id="teamMemberBatch" name="batch" className="form-input" placeholder="e.g. 2021-2025" defaultValue="2021-2025" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="teamMemberYear">Academic Year *</label>
            <select id="teamMemberYear" name="academic_year" className="form-select" defaultValue="Final Year • Sem 8">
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
            <label className="form-label" htmlFor="teamMemberEmail">Student Email</label>
            <input type="email" id="teamMemberEmail" name="email" className="form-input" placeholder="student@iibc.ac.in" />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '8px', paddingBottom: '20px' }}>
          <button type="button" className="btn-action-secondary" data-close-sheet="addTeamSheet" style={{ flex: 1, height: '44px' }}>
            Cancel
          </button>
          <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px' }}>
            Save Member
          </button>
        </div>
      </form>
    </div>
  );
}
