'use client';

import React from 'react';
import type { ProjectRecord } from '@/lib/services/projects';
import type { AuthUser } from '@/lib/auth';

export interface MobileProjectsProps {
  user?: Partial<AuthUser> | null;
  projects?: ProjectRecord[];
  counts?: Record<string, number>;
  initialStage?: string;
  initialSearch?: string;
  initialCategory?: string;
  initialDepartment?: string;
  initialStaff?: string;
}

function getCategoryBadge(cat: string): { className: string; label: string } {
  const c = cat.toLowerCase();
  if (c.includes('productivity') || c.includes('saas')) {
    return { className: 'badge-tour', label: 'AI / SAAS' };
  }
  if (c.includes('travel')) {
    return { className: 'badge-resort', label: 'TRAVEL' };
  }
  if (c.includes('campus')) {
    return { className: 'badge-villa', label: 'CAMPUS' };
  }
  if (c.includes('health') || c.includes('med')) {
    return { className: 'badge-activity', label: 'HEALTH' };
  }
  if (c.includes('cleantech') || c.includes('iot') || c.includes('waste') || c.includes('energy')) {
    return { className: 'badge-transport', label: 'CLEANTECH' };
  }
  if (c.includes('fintech')) {
    return { className: 'badge-tour', label: 'FINTECH' };
  }
  if (c.includes('edtech')) {
    return { className: 'badge-villa', label: 'EDTECH' };
  }
  return { className: 'badge-tour', label: (cat || 'STARTUP').toUpperCase() };
}

export default function MobileProjects({
  user,
  projects = [],
  counts = {},
  initialStage = 'All',
  initialSearch = '',
  initialCategory = '',
  initialDepartment = '',
  initialStaff = '',
}: MobileProjectsProps) {
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isStudentUser = roleLower === 'student';
  const isFacultyUser = roleLower === 'faculty' || roleLower === 'mentor' || roleLower === 'pf committee';
  const isAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    roleLower === 'admin' ||
    roleLower === 'manager' ||
    user?.emp_id === 'IIBC_SUPERADMIN';
  const currentStage = initialStage || 'All';
  const totalCount = counts['All'] ?? 63;
  const newCount = counts['New'] ?? 33;
  const apprCount = counts['Approved'] ?? 20;
  const reassignCount = counts['Re-Assessment'] ?? counts['Re assignment'] ?? 11;
  const archCount = counts['Archived'] ?? 0;

  const selectedStaff = initialStaff;
  const isStaffView = Boolean(selectedStaff);
  let staffMentoringCount = 0;
  let staffRejectedCount = 0;
  let staffCompletedCount = 0;
  let staffTotalCount = 0;

  if (isStaffView) {
    const cleanStaff = selectedStaff
      .trim()
      .replace(/^(dr\.|prof\.|shri|mr\.|ms\.)\s*/i, '')
      .toLowerCase();
    for (const p of projects) {
      if (p.is_archived) continue;
      const pStaff = (p.mentor_name ?? '').toLowerCase();
      const pLead = (p.lead_name ?? '').toLowerCase();
      if (!pStaff.includes(cleanStaff) && !pLead.includes(cleanStaff)) continue;

      staffTotalCount++;
      const stg = p.stage ?? '';
      const dec = (p.review_decision ?? '').toLowerCase();

      if (dec === 'not approved' || stg.toLowerCase() === 'rejected') {
        staffRejectedCount++;
      } else if (
        stg === 'Completed' ||
        stg === 'Incubation' ||
        stg.toLowerCase().includes('complet')
      ) {
        staffCompletedCount++;
      } else {
        staffMentoringCount++;
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = typeof window !== 'undefined' ? (window as any) : {};

  return (
    <>
      {/* Search and Filter Row (Exact Master Reference) */}
      <section className="mobile-search-row">
        <div className="search-input-wrapper">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="projectSearchInput"
            placeholder="Search projects..."
            defaultValue={initialSearch}
            aria-label="Search projects"
          />
        </div>

        {/* Category / Department Filter Dropdown Trigger with Dual Option Dropdowns (Admin & Super Admin only) */}
        {isAdminUser && (
        <div className="mobile-category-select-wrapper" id="categoryFilterDropdownContainer">
          <button
            type="button"
            id="categoryFilterDropdownBtn"
            className="mobile-select-filter-btn"
            onClick={(e) => (window as unknown as { toggleDualFilterDropdown?: (ev: Event) => void }).toggleDualFilterDropdown?.(e.nativeEvent)}
            aria-expanded="false"
            aria-haspopup="true"
          >
            <svg
              className="category-filter-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
            <span id="categoryFilterBtnLabel" className="filter-btn-text">
              {initialCategory || initialDepartment || 'Filter'}
            </span>
            <span
              id="filterActiveDot"
              className="filter-active-dot"
              style={{
                display: initialCategory || initialDepartment ? 'inline-block' : 'none',
              }}
            ></span>
            <svg
              className="category-filter-chevron"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>

          {/* Floating Category Dropdown Menu (Inspiration from Ruyi Travels Reference) */}
          <div id="dualFilterDropdownMenu" className="category-custom-dropdown" style={{ display: 'none' }}>
            {/* View 1: Main Menu (2 Options: Department & Project Type + All Categories) */}
            <div id="categoryMenuViewMain" className="category-dropdown-view">
              <button
                type="button"
                className="category-dropdown-item active"
                data-filter-type="all"
                onClick={() => (window as unknown as { selectCategoryFilterOption?: (t: string, v: string) => void }).selectCategoryFilterOption?.('all', '')}
              >
                <span>All Categories</span>
              </button>
              <button
                type="button"
                className="category-dropdown-item has-submenu"
                onClick={(e) => (window as unknown as { openCategorySubmenu?: (t: string, ev: Event) => void }).openCategorySubmenu?.('dept', e.nativeEvent)}
              >
                <span className="category-item-text">Department</span>
                <span
                  className="category-item-badge"
                  id="categoryDeptActiveBadge"
                  style={{ display: 'none' }}
                ></span>
                <svg
                  className="category-item-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
              <button
                type="button"
                className="category-dropdown-item has-submenu"
                onClick={(e) => (window as unknown as { openCategorySubmenu?: (t: string, ev: Event) => void }).openCategorySubmenu?.('type', e.nativeEvent)}
              >
                <span className="category-item-text">Project Type</span>
                <span
                  className="category-item-badge"
                  id="categoryTypeActiveBadge"
                  style={{ display: 'none' }}
                ></span>
                <svg
                  className="category-item-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
              <button
                type="button"
                className="category-dropdown-item has-submenu"
                onClick={(e) => (window as unknown as { openCategorySubmenu?: (t: string, ev: Event) => void }).openCategorySubmenu?.('staff', e.nativeEvent)}
              >
                <span className="category-item-text">Faculty</span>
                <span
                  className="category-item-badge"
                  id="categoryStaffActiveBadge"
                  style={{ display: 'none' }}
                ></span>
                <svg
                  className="category-item-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
              <button
                type="button"
                className="category-dropdown-item"
                data-filter-type="archived"
                onClick={() => win.selectCategoryFilterOption?.('archived', '')}
              >
                <span
                  className="category-item-text"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="21 8 21 21 3 21 3 8"></polyline>
                    <rect x="1" y="3" width="22" height="5"></rect>
                    <line x1="10" y1="12" x2="14" y2="12"></line>
                  </svg>
                  Archived Projects
                </span>
                <span
                  className="pill-badge"
                  id="categoryArchivedBadge"
                  style={{
                    marginLeft: 'auto',
                    background: '#F1F5F9',
                    color: '#64748B',
                    padding: '2px 7px',
                    borderRadius: '9999px',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  {archCount}
                </span>
              </button>
            </div>

            {/* View 2: Department Options Submenu */}
            <div id="categoryMenuViewDept" className="category-dropdown-view" style={{ display: 'none' }}>
              <div
                className="category-submenu-header"
                onClick={(e) => win.backToCategoryMainMenu?.(e.nativeEvent)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
                <span>Department</span>
              </div>
              <div className="category-dropdown-scroll no-scrollbar" id="categoryDeptListContainer">
                {[
                  { value: '', label: 'All Departments' },
                  { value: 'BE', label: 'BE' },
                  { value: 'Btech', label: 'Btech' },
                  { value: 'BSc Data science', label: 'BSc Data science' },
                  { value: 'Bca', label: 'Bca' },
                  { value: 'Mca', label: 'Mca' },
                  { value: 'Msc', label: 'Msc' },
                  { value: 'Hotel Management', label: 'Hotel Management' },
                ].map((dept) => (
                  <button
                    key={dept.label}
                    type="button"
                    className="category-dropdown-item"
                    data-dept={dept.value}
                    onClick={() => win.selectDepartmentOption?.(dept.value)}
                  >
                    <span>{dept.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* View 3: Project Type Options Submenu */}
            <div id="categoryMenuViewType" className="category-dropdown-view" style={{ display: 'none' }}>
              <div
                className="category-submenu-header"
                onClick={(e) => win.backToCategoryMainMenu?.(e.nativeEvent)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
                <span>Project Type</span>
              </div>
              <div className="category-dropdown-scroll no-scrollbar" id="categoryTypeListContainer">
                {[
                  { value: '', label: 'All Project Types' },
                  { value: 'Software', label: 'Software' },
                  { value: 'IoT', label: 'IoT' },
                  { value: 'Hardware', label: 'Hardware' },
                  { value: 'AI / SAAS', label: 'AI / SAAS' },
                  { value: 'CleanTech', label: 'CleanTech' },
                  { value: 'Healthcare', label: 'Healthcare' },
                  { value: 'FinTech', label: 'FinTech' },
                  { value: 'EdTech', label: 'EdTech' },
                  { value: 'Other', label: 'Other' },
                ].map((pt) => (
                  <button
                    key={pt.label}
                    type="button"
                    className="category-dropdown-item"
                    data-type={pt.value}
                    onClick={() => win.selectProjectTypeOption?.(pt.value)}
                  >
                    <span>{pt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* View 4: Staff Options Submenu (Live Faculty Directory with Photos) */}
            <div id="categoryMenuViewStaff" className="category-dropdown-view" style={{ display: 'none' }}>
              <div
                className="category-submenu-header"
                onClick={(e) => (window as unknown as { backToCategoryMainMenu?: (ev: Event) => void }).backToCategoryMainMenu?.(e.nativeEvent)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
                <span>Faculty</span>
              </div>
              <div style={{ padding: '6px 10px', borderBottom: '1px solid #F1F5F9' }} onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  id="mobileFacultySubmenuSearch"
                  placeholder="Search faculty name..."
                  onInput={(e) => (window as unknown as { filterMobileFacultySubmenu?: (q: string) => void }).filterMobileFacultySubmenu?.((e.target as HTMLInputElement).value)}
                  style={{ width: '100%', padding: '6px 9px', borderRadius: '7px', border: '1px solid #CBD5E1', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <div className="category-dropdown-scroll no-scrollbar" id="categoryStaffListContainer">
                {[
                  { value: '', label: 'All Faculty' },
                ].map((st) => (
                  <button
                    key={st.label}
                    type="button"
                    className="category-dropdown-item"
                    data-staff={st.value}
                    onClick={() => (window as unknown as { selectStaffOption?: (v: string) => void }).selectStaffOption?.(st.value)}
                  >
                    <span>{st.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}
      </section>

      {isFacultyUser && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const btn = document.getElementById('mobileFacultyProjectIdActionBtn');
            if (btn?.getAttribute('data-mode') === 'cancel') {
              win.cancelMobileProjectIdLookup?.();
              return;
            }
            const inp = document.getElementById('mobileFacultyProjectIdInput') as HTMLInputElement | null;
            const val = inp?.value?.trim() || '';
            if (val) win.lookupMobileProjectById?.(val);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            margin: '0 var(--gutter) 8px var(--gutter)',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            padding: '4px 6px 4px 10px',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="mobileFacultyProjectIdInput"
            type="text"
            placeholder="Paste Project ID to view..."
            onInput={() => {
              const btn = document.getElementById('mobileFacultyProjectIdActionBtn') as HTMLButtonElement | null;
              if (btn && btn.getAttribute('data-mode') === 'cancel') {
                btn.setAttribute('data-mode', 'find');
                btn.textContent = 'Find';
                btn.style.background = '#7B1113';
                btn.style.color = '#FFFFFF';
                btn.style.border = 'none';
              }
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData?.getData('text')?.trim();
              if (pasted) setTimeout(() => win.lookupMobileProjectById?.(pasted), 20);
            }}
            style={{
              flex: 1,
              minWidth: 0,
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '12.5px',
              color: '#0F172A',
              fontWeight: 500,
            }}
          />
          <button
            type="submit"
            id="mobileFacultyProjectIdActionBtn"
            data-mode="find"
            style={{
              border: 'none',
              background: '#7B1113',
              color: '#FFFFFF',
              borderRadius: '7px',
              padding: '5px 12px',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            Find
          </button>
        </form>
      )}

      {/* Filter Pills Row (Hidden on mobile for Student login) */}
      {!isStudentUser && (
      <section
        className="pills-scroll-container no-scrollbar"
        id="pillsScrollContainer"
        style={{
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          padding: '0 var(--gutter) 8px var(--gutter)',
        }}
      >
        <div className="stage-pills-row" id="stagePillsRow">
          {isStaffView ? (
            <>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${currentStage === 'Mentoring' ? 'active' : ''}`}
                data-stage="Mentoring"
                onClick={(e) => win.filterProjectsByStage?.('Mentoring', e.currentTarget)}
              >
                <span className="pill-text">Mentoring</span>{' '}
                <span className="pill-badge">{staffMentoringCount}</span>
              </button>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${currentStage === 'Rejected' ? 'active' : ''}`}
                data-stage="Rejected"
                onClick={(e) => win.filterProjectsByStage?.('Rejected', e.currentTarget)}
              >
                <span className="pill-text">Rejected</span>{' '}
                <span className="pill-badge">{staffRejectedCount}</span>
              </button>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${currentStage === 'Completed' ? 'active' : ''}`}
                data-stage="Completed"
                onClick={(e) => win.filterProjectsByStage?.('Completed', e.currentTarget)}
              >
                <span className="pill-text">Completed</span>{' '}
                <span className="pill-badge">{staffCompletedCount}</span>
              </button>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${currentStage === 'All' || !currentStage ? 'active' : ''}`}
                data-stage="All"
                onClick={(e) => win.filterProjectsByStage?.('All', e.currentTarget)}
              >
                <span className="pill-text">All</span>{' '}
                <span className="pill-badge">{staffTotalCount}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${currentStage === 'New' ? 'active' : ''}`}
                data-stage="New"
                onClick={(e) => win.filterProjectsByStage?.('New', e.currentTarget)}
              >
                <span className="pill-text">New</span> <span className="pill-badge">{newCount}</span>
              </button>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${currentStage === 'Approved' ? 'active' : ''}`}
                data-stage="Approved"
                onClick={(e) => win.filterProjectsByStage?.('Approved', e.currentTarget)}
              >
                <span className="pill-text">Approved</span>{' '}
                <span className="pill-badge">{apprCount}</span>
              </button>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${
                  ['Re-Assessment', 're-assessment', 'Reassessment', 'Re assignment', 're assignment'].includes(
                    currentStage
                  )
                    ? 'active'
                    : ''
                }`}
                data-stage="Re-Assessment"
                onClick={(e) => win.filterProjectsByStage?.('Re-Assessment', e.currentTarget)}
              >
                <span className="pill-text">Re-Assessment</span>{' '}
                <span className="pill-badge">{reassignCount}</span>
              </button>
              <button
                type="button"
                className={`tab-pill filter-pill stage-filter-pill ${currentStage === 'All' || !currentStage ? 'active' : ''}`}
                data-stage="All"
                onClick={(e) => win.filterProjectsByStage?.('All', e.currentTarget)}
              >
                <span className="pill-text">All</span> <span className="pill-badge">{totalCount}</span>
              </button>
            </>
          )}
        </div>
      </section>
      )}

      {/* Selection Action Bar (Inspired by Ruyi Travels Reference) */}
      <section id="selectionActionBar" className="selection-action-bar" style={{ display: 'none' }}>
        {/* Left: Selected Count Dropdown Pill */}
        <div className="selection-dropdown-wrapper" id="selectionDropdownContainer">
          <button
            type="button"
            id="btnSelectionPill"
            className="btn-selection-pill"
            onClick={(e) => win.toggleSelectionPillMenu?.(e.nativeEvent)}
            aria-expanded="false"
            aria-haspopup="true"
          >
            <span id="selectionCountLabel">1 selected</span>
            <svg
              className="selection-pill-chevron"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div id="selectionPillMenu" className="selection-pill-menu" style={{ display: 'none' }}>
            <button
              type="button"
              className="selection-menu-item"
              onClick={() => win.selectAllProjects?.()}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Select All ({totalCount})</span>
            </button>
            <button
              type="button"
              className="selection-menu-item"
              onClick={() => win.clearSelectedProjects?.()}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
              <span>Deselect All</span>
            </button>
          </div>
        </div>

        {/* Right: The 4 Action Buttons Requested by User */}
        <div className="selection-actions-scroll no-scrollbar">
          {/* 1. Assign mentor (Primary Solid Blue Button matching reference) */}
          <button
            type="button"
            className="btn-selection-action btn-sel-assign"
            onClick={() => win.batchAssignMentorSelected?.()}
            title="Assign mentor"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
            <span>Assign mentor</span>
          </button>

          {/* 2. Schedule meeting */}
          <button
            type="button"
            className="btn-selection-action btn-sel-schedule"
            onClick={() => win.batchScheduleMeetingSelected?.()}
            title="Schedule meeting"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>Schedule meeting</span>
          </button>

          {/* 3. Download project details */}
          <button
            type="button"
            className="btn-selection-action btn-sel-download"
            onClick={() => win.batchDownloadProjectDetails?.()}
            title="Download project details"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>Download project details</span>
          </button>

          {/* 4. Archive / Restore */}
          <button
            type="button"
            className="btn-selection-action btn-sel-archive"
            id="btnBatchArchive"
            onClick={() => win.batchArchiveOrRestoreSelected?.()}
            title="Archive"
          >
            <svg
              id="iconBatchArchive"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="21 8 21 21 3 21 3 8"></polyline>
              <rect x="1" y="3" width="22" height="5"></rect>
              <line x1="10" y1="12" x2="14" y2="12"></line>
            </svg>
            <span id="labelBatchArchive">Archive</span>
          </button>
        </div>
      </section>

      {/* Projects List Container (Screen 1 & Image Reference 3-Column Card Layout) */}
      <main className="projects-list-container" id="projectsListContainer">
        {projects.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '48px 20px',
              background: '#FFFFFF',
              borderRadius: '18px',
              border: '1px dashed #CBD5E1',
            }}
          >
            <p style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>
              No projects found
            </p>
            <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '16px' }}>
              Try adjusting your search query or stage filter.
            </p>
            {!isStudentUser && (
              <button
                type="button"
                className="btn-primary-large"
                onClick={() => win.SheetManager?.open('addProjectOptionsSheet')}
                style={{ maxWidth: '200px', margin: '0 auto', height: '40px', fontSize: '13.5px' }}
              >
                + Apply Project
              </button>
            )}
          </div>
        ) : (
          projects.map((project) => {
            const badgeInfo = getCategoryBadge(project.category ?? '');
            const isArchived = Boolean(project.is_archived);
            const stageClass = isArchived
              ? 'status-archived'
              : `status-${project.stage.toLowerCase().replace(/\s+/g, '-')}`;
            const stageText = isArchived ? 'Archived' : project.stage;
            let dateLabel = `Applied: ${project.applied_date || '28 Oct'}`;
            if (project.stage === 'Approved' && project.approved_date) {
              dateLabel = `Approved: ${project.approved_date}`;
            } else if (project.stage === 'Development' && project.started_date) {
              dateLabel = `Started: ${project.started_date}`;
            }

            const isHidden =
              (isArchived && currentStage !== 'Archived') ||
              (!isArchived && currentStage === 'Archived');

            return (
              <article
                key={project.id}
                className="project-card list-row-card booking-card"
                data-id={project.id}
                data-title={project.title.toLowerCase()}
                data-lead={project.lead_name.toLowerCase()}
                data-mentor={(project.mentor_name ?? '').toLowerCase()}
                data-staff={(project.mentor_name ?? '').toLowerCase()}
                data-dept={project.department.toLowerCase()}
                data-cat={project.category.toLowerCase()}
                data-stage={project.stage}
                data-review-decision={(project.review_decision ?? '').toLowerCase()}
                data-archived={isArchived ? '1' : '0'}
                onClick={() => (window as unknown as { openProjectDetails?: (id: number) => void }).openProjectDetails?.(project.id)}
                style={{ cursor: 'pointer', touchAction: 'manipulation', display: isHidden ? 'none' : undefined }}
              >
                {/* Left Column: Avatar + Checkbox below */}
                <div className="row-lead-col">
                  <div className="row-avatar" aria-hidden="true">
                    {project.code || project.title.slice(0, 2)}
                  </div>
                  {!isStudentUser && !isFacultyUser && (
                    <label
                      className="card-select-checkbox project-checkbox-wrapper"
                      onClick={(e) => e.stopPropagation()}
                      title={`Select ${project.title}`}
                    >
                      <input
                        type="checkbox"
                        className="project-card-checkbox custom-checkbox"
                        data-project-id={project.id}
                        onChange={(e) => {
                          e.stopPropagation();
                          win.toggleProjectSelect?.(project.id, e.target.checked, e.nativeEvent);
                        }}
                      />
                    </label>
                  )}
                </div>

                {/* Middle Column: Title + Category, Tagline, User meta, Calendar meta */}
                <div
                  className="card-info-col"
                  onClick={(e) => {
                    e.stopPropagation();
                    (window as unknown as { openProjectDetails?: (id: number) => void }).openProjectDetails?.(project.id);
                  }}
                >
                  <div className="row-name-line">
                    <h3 className="card-title project-title">{project.title}</h3>
                    <span className={`card-type-badge ${badgeInfo.className}`}>{badgeInfo.label}</span>
                  </div>
                  <p className="row-trip project-tagline">{project.tagline}</p>
                  <div className="card-meta-row">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                    </svg>
                    <span>
                      {project.lead_name} • Team of {Number(project.team_size)}
                    </span>
                  </div>
                  <div className="card-meta-row">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>
                      {project.department} • {dateLabel}
                    </span>
                  </div>
                </div>

                {/* Right Column: More Menu + Status Pill */}
                <div className="card-right-col">
                  <button
                    type="button"
                    className="card-circle-action-btn btn-action-more btn-card-menu"
                    data-project-id={project.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      win.openCardActionMenu?.(project.id, e.currentTarget);
                    }}
                    title="More options"
                    aria-label={`More options for ${project.title}`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="12" r="2"></circle>
                      <circle cx="5" cy="12" r="2"></circle>
                      <circle cx="19" cy="12" r="2"></circle>
                    </svg>
                  </button>

                  <div className="card-status-row">
                    <span className={`status-pill ${stageClass}`}>
                      <span className="dot"></span>
                      {stageText}
                    </span>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </main>

      {/* Floating Message / Discussion Button (Admin & Super Admin only) */}
      {isAdminUser && (
        <button
          type="button"
          className="fab-admin-chat-btn"
          onClick={() => win.openAdminChatSheet?.()}
          title="Admin Project Discussion"
          aria-label="Admin Project Discussion"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span className="chat-badge-pulse" id="adminChatPulseDot"></span>
        </button>
      )}

      {/* Floating Action Button (+ Add) (Screen 1 & Image Reference) */}
      <button
        type="button"
        className="fab-apply-btn"
        onClick={() => {
          const w = window as unknown as {
            selectAddProjectChoice?: (choice: string) => void;
            SheetManager?: { open: (id: string) => void };
          };
          if (isStudentUser) {
            if (w.selectAddProjectChoice) {
              w.selectAddProjectChoice('manual');
            } else {
              w.SheetManager?.open('applySheet');
            }
          } else {
            w.SheetManager?.open('addProjectOptionsSheet');
          }
        }}
        title="Add / Apply Project"
        style={{ touchAction: 'manipulation' }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <span>Add</span>
      </button>
    </>
  );
}
