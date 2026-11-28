'use client';

export interface FilterSheetProps {
  filters?: {
    department?: string;
    category?: string;
    stage?: string;
    sort?: string;
  };
}

export default function FilterSheet({ filters }: FilterSheetProps) {
  return (
    <div id="filterSheet" className="sheet-modal" style={{ maxHeight: '80vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Filter &amp; Sort Projects</h3>
            <p className="sheet-meta-desc">Filter startups by department, category, or stage</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="filterSheet">&times;</button>
        </div>
      </div>

      <form id="filterForm" action="/projects" method="GET" className="sheet-body-content no-scrollbar">
        <div className="form-group">
          <label className="form-label" htmlFor="filterDepartment">Department</label>
          <select id="filterDepartment" name="department" className="form-select" defaultValue={filters?.department || ''}>
            <option value="">All Departments</option>
            <option value="B.E. (IT)">B.E. (IT)</option>
            <option value="B.E. (CS)">B.E. (CS)</option>
            <option value="BCA">BCA</option>
            <option value="B.E. (ECE)">B.E. (ECE)</option>
            <option value="B.E. (Mechanical)">B.E. (Mechanical)</option>
            <option value="MBA">MBA</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="filterCategory">Category</label>
          <select id="filterCategory" name="category" className="form-select" defaultValue={filters?.category || ''}>
            <option value="">All Categories</option>
            <option value="AI / Productivity">AI / Productivity</option>
            <option value="AI / Healthcare">AI / Healthcare</option>
            <option value="AI / Travel">AI / Travel</option>
            <option value="Campus Tech">Campus Tech</option>
            <option value="CleanTech / IoT">CleanTech / IoT</option>
            <option value="EdTech">EdTech</option>
            <option value="FinTech">FinTech</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="filterStage">Stage</label>
            <select id="filterStage" name="stage" className="form-select" defaultValue={filters?.stage || 'All'}>
              <option value="All">All Stages</option>
              <option value="Applied">Applied</option>
              <option value="In Review">In Review</option>
              <option value="Presentation">Presentation</option>
              <option value="Approved">Approved</option>
              <option value="Development">Development</option>
              <option value="Incubation">Incubation</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filterSort">Sort By</label>
            <select id="filterSort" name="sort" className="form-select" defaultValue={filters?.sort || 'newest'}>
              <option value="newest">Newest First</option>
              <option value="score">Highest Score</option>
              <option value="team">Team Size</option>
              <option value="name">Project Name (A-Z)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '8px', paddingBottom: '20px' }}>
          <a href="/projects" className="btn-action-secondary" style={{ flex: 1, height: '44px', textDecoration: 'none' }}>
            Reset
          </a>
          <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px' }}>
            Apply Filter
          </button>
        </div>
      </form>
    </div>
  );
}
