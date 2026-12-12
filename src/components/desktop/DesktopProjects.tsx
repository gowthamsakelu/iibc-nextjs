'use client';

import React from 'react';
import type { AuthUser } from '@/lib/auth';
import FundHandlingPanel from '../modals/FundHandlingPanel';
import EditProjectLinksModal from '../modals/EditProjectLinksModal';

export interface DesktopProjectsProps {
  projects?: any[];
  user?: AuthUser | null;
}

function getCategoryBadge(cat: string): { className: string; label: string } {
  const c = String(cat ?? '').toLowerCase();
  if (c.includes('productivity') || c.includes('saas'))
    return { className: 'badge-tour', label: 'AI / SAAS' };
  if (c.includes('travel'))
    return { className: 'badge-resort', label: 'TRAVEL' };
  if (c.includes('campus'))
    return { className: 'badge-villa', label: 'CAMPUS' };
  if (c.includes('health') || c.includes('med'))
    return { className: 'badge-activity', label: 'HEALTH' };
  if (c.includes('cleantech') || c.includes('iot') || c.includes('energy'))
    return { className: 'badge-transport', label: 'CLEANTECH' };
  if (c.includes('fintech'))
    return { className: 'badge-tour', label: 'FINTECH' };
  if (c.includes('edtech'))
    return { className: 'badge-villa', label: 'EDTECH' };
  return {
    className: 'badge-tour',
    label: String(cat || 'STARTUP').toUpperCase(),
  };
}

export default function DesktopProjects({
  projects = [],
  user,
}: DesktopProjectsProps) {
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isSuperAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    user?.emp_id === 'IIBC_SUPERADMIN';
  const isAdminUser = isSuperAdminUser || roleLower === 'admin' || roleLower === 'manager';
  const isStudentUser = roleLower === 'student';
  const isPfCommitteeUser = roleLower === 'pf committee';
  const isFacultyUser = roleLower === 'faculty' || roleLower === 'mentor' || isPfCommitteeUser;
  const [showEditLinksModal, setShowEditLinksModal] = React.useState(false);
  const [editLinksTarget, setEditLinksTarget] = React.useState<{
    id: number;
    github_url: string;
    demo_url: string;
  }>({ id: 0, github_url: '', demo_url: '' });
  const totalP = projects.length;
  let newP = 0;
  let apprP = 0;
  let reassessP = 0;
  let archCount = 0;

  for (const p of projects) {
    if (p?.archived) {
      archCount++;
      continue;
    }
    const stg = String(p?.stage ?? '').toLowerCase();
    if (stg === 'approved' || stg === 'development' || stg === 'incubation') {
      apprP++;
    } else if (
      stg.includes('re-assessment') ||
      stg.includes('reassign') ||
      stg.includes('re assessment')
    ) {
      reassessP++;
    } else {
      newP++;
    }
  }

  let firstProj: any = projects.length > 0 ? projects[0] : null;
  for (const p of projects) {
    if (p?.archived) continue;
    const sLower = String(p?.stage ?? '').toLowerCase();
    if (
      sLower !== 'approved' &&
      sLower !== 'development' &&
      sLower !== 'incubation' &&
      !sLower.includes('re-assessment') &&
      !sLower.includes('reassign')
    ) {
      firstProj = p;
      break;
    }
  }

  const fBadge = firstProj ? getCategoryBadge(firstProj.category ?? '') : null;
  const fStageLower = firstProj
    ? String(firstProj.stage ?? 'applied').toLowerCase()
    : 'applied';
  const fStageClass = `status-${fStageLower.replace(/ /g, '-')}`;

  return (
    <>
      <div
        className="desktop-workspace-split"
        id="desktopProjectsSplit"
        style={{
          display: 'flex',
          gap: '8px',
          height: '100%',
          minHeight: 0,
          alignItems: 'stretch',
        }}
      >
        {/* ============================================================= */}
        {/* LEFT PANEL: Project List with Filter, Search, and Stage Tabs */}
        {/* ============================================================= */}
        <div
          className="desktop-projects-left-panel"
          style={{
            width: '440px',
            minWidth: '400px',
            flex: '0 0 440px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
          }}
        >
          {/* Top Toolbar Header */}
          <div
            style={{
              padding: '14px 16px 12px 16px',
              borderBottom: '1px solid #F1F5F9',
              background: '#FFFFFF',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#0F172A',
                  }}
                >
                  Project Directory
                </h3>
                <p
                  style={{
                    margin: '2px 0 0 0',
                    fontSize: '12px',
                    color: '#64748B',
                  }}
                >
                  Incubation &amp; startup portfolios
                </p>
              </div>
              {/* Add Project + Selected Count Dropdown Pill (Shifted to Project Directory Header) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <button
                  type="button"
                  id="desktopBtnAddProject"
                  onClick={() => (window as any).DesktopApp?.openApplyPopup('manual')}
                  title="Add / Apply New Project"
                  style={{
                    height: '32px',
                    padding: '0 11px',
                    fontSize: '12px',
                    borderRadius: '9px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    background: '#7B1113',
                    border: '1px solid #7B1113',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Add</span>
                </button>
                {!isStudentUser && !isFacultyUser && (
                  <div
                    className="selection-dropdown-wrapper"
                    id="desktopSelectionDropdownContainer"
                    style={{ position: 'relative', flexShrink: 0 }}
                  >
                <button
                  type="button"
                  id="desktopBtnSelectionPill"
                  className="btn-selection-pill"
                  onClick={(e) =>
                    (window as any).DesktopApp?.toggleSelectionPillMenu(e)
                  }
                  aria-expanded="false"
                  aria-haspopup="true"
                  style={{
                    height: '32px',
                    padding: '0 11px',
                    fontSize: '12px',
                    borderRadius: '9px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span id="desktopSelectionCountLabel">0 selected</span>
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
                <div
                  id="desktopSelectionPillMenu"
                  className="selection-pill-menu"
                  style={{
                    display: 'none',
                    position: 'absolute',
                    right: 0,
                    left: 'auto',
                    top: 'calc(100% + 4px)',
                    width: '170px',
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 24px -2px rgba(15, 23, 42, 0.14)',
                    padding: '4px',
                    zIndex: 600,
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  <button
                    type="button"
                    className="selection-menu-item"
                    onClick={() =>
                      (window as any).DesktopApp?.selectAllVisibleProjects()
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '7px 10px',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#1E293B',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Select All ({totalP})</span>
                  </button>
                  <button
                    type="button"
                    className="selection-menu-item"
                    onClick={() =>
                      (window as any).DesktopApp?.clearSelectedProjects()
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '7px 10px',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#1E293B',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                    <span>Deselect All</span>
                  </button>
                </div>
              </div>
                )}
              </div>
            </div>

            {/* Search Option & Filter Option Row (Matching Components Reference) */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              {/* Search Box */}
              <div
                className="table-toolbar-search-box"
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '0 12px',
                  height: '38px',
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  id="desktopProjectSearchInput"
                  placeholder="Search projects by title, code, lead..."
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    width: '100%',
                    fontSize: '13px',
                    color: '#0F172A',
                  }}
                  onInput={(e) =>
                    (window as any).DesktopApp?.handleSearch(
                      e.currentTarget.value
                    )
                  }
                />
                <button
                  type="button"
                  id="desktopSearchClearBtn"
                  onClick={() => (window as any).DesktopApp?.clearSearch()}
                  style={{
                    display: 'none',
                    border: 'none',
                    background: 'transparent',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    fontSize: '14px',
                    padding: 0,
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Filter Option Trigger & Floating Dropdown (Admin & Super Admin only) */}
              {isAdminUser && (
              <div
                className="mobile-category-select-wrapper"
                id="desktopCategoryFilterDropdownContainer"
                style={{ position: 'relative' }}
              >
                <button
                  type="button"
                  id="desktopCategoryFilterDropdownBtn"
                  className="mobile-select-filter-btn"
                  onClick={(e) =>
                    (window as any).DesktopApp?.toggleDualFilterDropdown(e)
                  }
                  aria-expanded="false"
                  aria-haspopup="true"
                >
                  <svg
                    className="category-filter-icon"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                  </svg>
                  <span
                    id="desktopCategoryFilterBtnLabel"
                    className="filter-btn-text"
                  >
                    Filter
                  </span>
                  <span
                    id="desktopFilterActiveDot"
                    className="filter-active-dot"
                    style={{ display: 'none' }}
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

                {/* Floating Category Dropdown Menu (Exact Mobile Dual-View Reference) */}
                <div
                  id="desktopDualFilterDropdownMenu"
                  className="category-custom-dropdown"
                  style={{ display: 'none' }}
                >
                  {/* View 1: Main Menu */}
                  <div
                    id="desktopCategoryMenuViewMain"
                    className="category-dropdown-view"
                  >
                    <button
                      type="button"
                      className="category-dropdown-item active"
                      data-filter-type="all"
                      onClick={() =>
                        (
                          window as any
                        ).DesktopApp?.selectCategoryFilterOption('all', '')
                      }
                    >
                      <span>All Categories</span>
                    </button>
                    <button
                      type="button"
                      className="category-dropdown-item has-submenu"
                      onClick={(e) =>
                        (window as any).DesktopApp?.openCategorySubmenu(
                          'dept',
                          e
                        )
                      }
                    >
                      <span className="category-item-text">Department</span>
                      <span
                        className="category-item-badge"
                        id="desktopCategoryDeptActiveBadge"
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
                      onClick={(e) =>
                        (window as any).DesktopApp?.openCategorySubmenu(
                          'type',
                          e
                        )
                      }
                    >
                      <span className="category-item-text">Project Type</span>
                      <span
                        className="category-item-badge"
                        id="desktopCategoryTypeActiveBadge"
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
                      onClick={(e) =>
                        (window as any).DesktopApp?.openCategorySubmenu(
                          'staff',
                          e
                        )
                      }
                    >
                      <span className="category-item-text">Faculty</span>
                      <span
                        className="category-item-badge"
                        id="desktopCategoryStaffActiveBadge"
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
                      onClick={() =>
                        (
                          window as any
                        ).DesktopApp?.selectCategoryFilterOption('archived', '')
                      }
                    >
                      <span
                        className="category-item-text"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '7px',
                        }}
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
                        id="desktopCategoryArchivedBadge"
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
                  <div
                    id="desktopCategoryMenuViewDept"
                    className="category-dropdown-view"
                    style={{ display: 'none' }}
                  >
                    <div
                      className="category-submenu-header"
                      onClick={(e) =>
                        (window as any).DesktopApp?.backToCategoryMainMenu(e)
                      }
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
                    <div className="category-dropdown-scroll no-scrollbar">
                      {[
                        { val: '', label: 'All Departments' },
                        { val: 'BE', label: 'BE' },
                        { val: 'Btech', label: 'Btech' },
                        { val: 'BSc Data science', label: 'BSc Data science' },
                        { val: 'Bca', label: 'Bca' },
                        { val: 'Mca', label: 'Mca' },
                        { val: 'Msc', label: 'Msc' },
                        { val: 'Hotel Management', label: 'Hotel Management' },
                      ].map((d) => (
                        <button
                          key={d.val || 'all'}
                          type="button"
                          className="category-dropdown-item"
                          data-dept={d.val}
                          onClick={() =>
                            (window as any).DesktopApp?.selectDepartmentOption(
                              d.val
                            )
                          }
                        >
                          <span>{d.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* View 3: Project Type Options Submenu */}
                  <div
                    id="desktopCategoryMenuViewType"
                    className="category-dropdown-view"
                    style={{ display: 'none' }}
                  >
                    <div
                      className="category-submenu-header"
                      onClick={(e) =>
                        (window as any).DesktopApp?.backToCategoryMainMenu(e)
                      }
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
                    <div className="category-dropdown-scroll no-scrollbar">
                      {[
                        { val: '', label: 'All Project Types' },
                        { val: 'Software', label: 'Software' },
                        { val: 'IoT', label: 'IoT' },
                        { val: 'Hardware', label: 'Hardware' },
                        { val: 'AI / SAAS', label: 'AI / SAAS' },
                        { val: 'CleanTech', label: 'CleanTech' },
                        { val: 'Healthcare', label: 'Healthcare' },
                        { val: 'FinTech', label: 'FinTech' },
                        { val: 'EdTech', label: 'EdTech' },
                        { val: 'Other', label: 'Other' },
                      ].map((t) => (
                        <button
                          key={t.val || 'all'}
                          type="button"
                          className="category-dropdown-item"
                          data-type={t.val}
                          onClick={() =>
                            (window as any).DesktopApp?.selectProjectTypeOption(
                              t.val
                            )
                          }
                        >
                          <span>{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* View 4: Faculty Options Submenu */}
                  <div
                    id="desktopCategoryMenuViewStaff"
                    className="category-dropdown-view"
                    style={{ display: 'none' }}
                  >
                    <div
                      className="category-submenu-header"
                      onClick={(e) =>
                        (window as any).DesktopApp?.backToCategoryMainMenu(e)
                      }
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
                    <div
                      style={{
                        padding: '6px 8px',
                        borderBottom: '1px solid #F1F5F9',
                        background: '#FFFDFB',
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="search"
                        id="desktopFacultySubmenuSearch"
                        placeholder="Search faculty..."
                        onInput={(e) =>
                          (window as any).DesktopApp?.filterFacultySubmenu(
                            e.currentTarget.value
                          )
                        }
                        style={{
                          width: '100%',
                          height: '30px',
                          padding: '0 9px',
                          border: '1px solid #E2E8F0',
                          borderRadius: '7px',
                          fontSize: '12px',
                          color: '#0F172A',
                          outline: 'none',
                          background: '#FFFFFF',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                    <div
                      className="category-dropdown-scroll no-scrollbar"
                      id="desktopCategoryStaffListContainer"
                    >
                      <button
                        type="button"
                        className="category-dropdown-item"
                        data-staff=""
                        onClick={() =>
                          (window as any).DesktopApp?.selectStaffOption('')
                        }
                      >
                        <span>All Faculty</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* Stage Options Tabs: New, Approved, Re-Assessment, All */}
            <div
              id="desktopStageTabsGroup"
              className="toolbar-tabs-group"
              style={{
                display: 'flex',
                gap: '5px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <button
                type="button"
                className="desktop-tab-btn active"
                data-stage="New"
                onClick={(e) =>
                  (window as any).DesktopApp?.setStageTab(
                    'New',
                    e.currentTarget
                  )
                }
                style={{
                  flex: 0.75,
                  minWidth: 0,
                  padding: '6px 4px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1px solid #7B1113',
                  background: '#7B1113',
                  color: '#FFFFFF',
                  textAlign: 'center',
                }}
              >
                New ({newP})
              </button>
              <button
                type="button"
                className="desktop-tab-btn"
                data-stage="Approved"
                onClick={(e) =>
                  (window as any).DesktopApp?.setStageTab(
                    'Approved',
                    e.currentTarget
                  )
                }
                style={{
                  flex: 1.05,
                  minWidth: 0,
                  padding: '6px 6px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  textAlign: 'center',
                }}
              >
                Approved ({apprP})
              </button>
              <button
                type="button"
                className="desktop-tab-btn"
                data-stage="Re-Assessment"
                onClick={(e) =>
                  (window as any).DesktopApp?.setStageTab(
                    'Re-Assessment',
                    e.currentTarget
                  )
                }
                style={{
                  flex: 1.65,
                  minWidth: 0,
                  padding: '6px 10px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  textAlign: 'center',
                }}
              >
                Re-Assessment ({reassessP})
              </button>
              <button
                type="button"
                className="desktop-tab-btn"
                data-stage="All"
                onClick={(e) =>
                  (window as any).DesktopApp?.setStageTab(
                    'All',
                    e.currentTarget
                  )
                }
                style={{
                  flex: 0.75,
                  minWidth: 0,
                  padding: '6px 4px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  textAlign: 'center',
                }}
              >
                All ({totalP})
              </button>
            </div>
          </div>

          {/* Desktop Selection Action Bar (Compact Single-Line, Balanced Widths) */}
          <div
            id="desktopSelectionActionBar"
            className="desktop-selection-action-bar"
            style={{
              display: 'none',
              padding: '8px 10px',
              background: '#F8FAFC',
              borderBottom: '1px solid #E2E8F0',
              flexDirection: 'column',
              gap: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '4px',
                flexWrap: 'nowrap',
                width: '100%',
              }}
            >
              {/* 1. Assign mentor (Admin & Super Admin only) */}
              {isAdminUser && (
              <button
                type="button"
                className="btn-selection-action btn-sel-assign"
                onClick={() =>
                  (window as any).DesktopApp?.batchAssignMentorSelected()
                }
                title="Assign mentor"
                style={{
                  flex: '1 1 auto',
                  height: '29px',
                  padding: '0 5px',
                  fontSize: '10px',
                  borderRadius: '7px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: '#7B1113',
                  color: '#FFFFFF',
                  border: '1px solid #7B1113',
                  whiteSpace: 'nowrap',
                }}
              >
                <svg
                  width="11"
                  height="11"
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
              )}

              {/* 2. Schedule meeting */}
              <button
                type="button"
                className="btn-selection-action btn-sel-schedule"
                onClick={() =>
                  (window as any).DesktopApp?.batchScheduleMeetingSelected()
                }
                title="Schedule meeting"
                style={{
                  flex: '1 1 auto',
                  height: '29px',
                  padding: '0 5px',
                  fontSize: '10px',
                  borderRadius: '7px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: '#F5F3FF',
                  color: '#7C3AED',
                  border: '1px solid #DDD6FE',
                  whiteSpace: 'nowrap',
                }}
              >
                <svg
                  width="11"
                  height="11"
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

              {/* 3. Download details */}
              <button
                type="button"
                className="btn-selection-action btn-sel-download"
                onClick={() =>
                  (window as any).DesktopApp?.batchDownloadProjectDetails()
                }
                title="Download details"
                style={{
                  flex: '1 1 auto',
                  height: '29px',
                  padding: '0 5px',
                  fontSize: '10px',
                  borderRadius: '7px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: '#ECFDF5',
                  color: '#059669',
                  border: '1px solid #A7F3D0',
                  whiteSpace: 'nowrap',
                }}
              >
                <svg
                  width="11"
                  height="11"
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
                <span>Download details</span>
              </button>

              {/* 4. Archive / Restore */}
              <button
                type="button"
                className="btn-selection-action btn-sel-archive"
                id="desktopBtnBatchArchive"
                onClick={() =>
                  (window as any).DesktopApp?.batchArchiveOrRestoreSelected()
                }
                title="Archive"
                style={{
                  flex: '0.9 1 auto',
                  height: '29px',
                  padding: '0 5px',
                  fontSize: '10px',
                  borderRadius: '7px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: '#FEF2F2',
                  color: '#DC2626',
                  border: '1px solid #FECACA',
                  whiteSpace: 'nowrap',
                }}
              >
                <svg
                  id="desktopIconBatchArchive"
                  width="11"
                  height="11"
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
                <span id="desktopLabelBatchArchive">Archive</span>
              </button>
            </div>
          </div>

          {/* Scrollable Project Cards List (Reusing Components from Demo Template) */}
          <div
            className="desktop-project-list-scroll no-scrollbar"
            id="desktopProjectsListContainer"
            style={{ flex: 1, overflowY: 'auto', padding: '12px' }}
          >
            {projects.map((p, idx) => {
              const badge = getCategoryBadge(p?.category ?? '');
              const stageLower = String(p?.stage ?? 'new').toLowerCase();
              const stageClass = `status-${stageLower.replace(/ /g, '-')}`;
              const isApprovedStage =
                stageLower === 'approved' ||
                stageLower === 'development' ||
                stageLower === 'incubation';
              const isReassessStage =
                stageLower.includes('re-assessment') ||
                stageLower.includes('reassign') ||
                stageLower.includes('re assessment');
              const computedStageGroup = isApprovedStage
                ? 'Approved'
                : isReassessStage
                  ? 'Re-Assessment'
                  : 'New';

              return (
                <div
                  key={p?.id ?? idx}
                  className={`compact-project-card compact-booking-card desktop-project-card ${
                    idx === 0 ? 'active' : ''
                  }`}
                  data-id={p?.id}
                  data-title={String(p?.title ?? '').toLowerCase()}
                  data-code={String(p?.code ?? '').toLowerCase()}
                  data-lead={String(p?.lead_name ?? '').toLowerCase()}
                  data-mentor={String(p?.mentor_name ?? '').toLowerCase()}
                  data-staff={String(p?.mentor_name ?? '').toLowerCase()}
                  data-category={p?.category ?? ''}
                  data-cat={String(p?.category ?? '').toLowerCase()}
                  data-department={String(p?.department ?? '').toLowerCase()}
                  data-dept={String(p?.department ?? '').toLowerCase()}
                  data-stage={p?.stage ?? ''}
                  data-stage-group={computedStageGroup}
                  data-archived={p?.archived ? '1' : '0'}
                  data-pitch-file={p?.pitch_deck_file ?? ''}
                  data-pitch-url={p?.pitch_deck_url ?? ''}
                  data-pitch-type={p?.pitch_deck_type ?? ''}
                  data-pitch-size={p?.pitch_deck_size ?? 0}
                  onClick={(e) =>
                    (window as any).DesktopApp?.selectProjectCard(
                      p,
                      e.currentTarget
                    )
                  }
                  style={{
                    cursor: 'pointer',
                    padding: '12px 14px',
                    border: `1px solid ${idx === 0 ? '#7B1113' : '#E2E8F0'}`,
                    borderRadius: '12px',
                    marginBottom: '10px',
                    background: idx === 0 ? '#FDF2F2' : '#FFFFFF',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'stretch',
                    }}
                  >
                    {/* Left Column: Avatar + Checkbox below (Imported from Mobile Version) */}
                    <div
                      className="desktop-row-lead-col"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        gap: '6px',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '8px',
                          background: '#F1F5F9',
                          color: '#475569',
                          fontWeight: 800,
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid #E2E8F0',
                          flexShrink: 0,
                        }}
                      >
                        {p?.code || String(p?.title ?? '').substring(0, 2)}
                      </div>
                      {!isStudentUser && !isFacultyUser && (
                        <label
                          className="desktop-card-checkbox-wrapper"
                          onClick={(e) => e.stopPropagation()}
                          title={`Select ${p?.title ?? ''}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            padding: 0,
                            margin: 0,
                          }}
                        >
                          <input
                            type="checkbox"
                            className="desktop-project-card-checkbox custom-checkbox"
                            data-project-id={p?.id}
                            onChange={(e) => {
                              e.stopPropagation();
                              (window as any).DesktopApp?.toggleProjectSelect(
                                p?.id,
                                e.currentTarget.checked,
                                e
                              );
                            }}
                          />
                        </label>
                      )}
                    </div>

                    {/* Title & Tagline & Meta Column */}
                    <div
                      style={{
                        flex: 1,
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            marginBottom: '2px',
                          }}
                        >
                          <h4
                            style={{
                              margin: 0,
                              fontSize: '13.5px',
                              fontWeight: 700,
                              color: '#0F172A',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              lineHeight: 1.3,
                            }}
                          >
                            {p?.title}
                          </h4>
                          <span
                            className={`card-type-badge ${badge.className}`}
                            style={{
                              fontSize: '9.5px',
                              padding: '1.5px 5px',
                              borderRadius: '4px',
                              flexShrink: 0,
                            }}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: '11.5px',
                            color: '#64748B',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {p?.tagline ||
                            'Innovative Incubation Startup Portfolio'}
                        </p>
                      </div>

                      {/* Meta: Lead & Team */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          marginTop: '6px',
                          fontSize: '11.5px',
                          color: '#64748B',
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                        <span
                          style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {p?.lead_name} • Team of {Number(p?.team_size ?? 0)}
                        </span>
                      </div>
                    </div>

                    {/* Right Column: 3 Dots Action Button Placed ABOVE the Status Text */}
                    <div
                      className="card-right-col"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        flexShrink: 0,
                        marginLeft: '6px',
                        minWidth: 'fit-content',
                        gap: '8px',
                      }}
                    >
                      {/* 3-Dots Action Button */}
                      <button
                        type="button"
                        className="card-circle-action-btn btn-action-more btn-card-menu"
                        data-project-id={p?.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          (window as any).DesktopApp?.openCardActionMenu(
                            p?.id,
                            e.currentTarget,
                            e
                          );
                        }}
                        title="More options"
                        aria-label={`More options for ${p?.title ?? ''}`}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          color: '#64748B',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <circle cx="12" cy="12" r="2"></circle>
                          <circle cx="5" cy="12" r="2"></circle>
                          <circle cx="19" cy="12" r="2"></circle>
                        </svg>
                      </button>

                      {/* Status / Approved Text Row: directly BELOW the 3-dots button */}
                      <div
                        className="card-status-row"
                        style={{ marginTop: 'auto' }}
                      >
                        <span
                          className={`status-pill ${stageClass}`}
                          style={{
                            fontSize: '11px',
                            padding: '2px 7px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            borderRadius: '6px',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span
                            className="dot"
                            style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              display: 'inline-block',
                            }}
                          ></span>
                          {p?.stage}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div
              id="desktopProjectsEmptySearch"
              style={{
                display: 'none',
                padding: '36px 16px',
                textAlign: 'center',
                color: '#64748B',
              }}
            >
              <p
                style={{
                  fontWeight: 700,
                  fontSize: '14px',
                  marginBottom: '4px',
                  color: '#0F172A',
                }}
              >
                No projects found
              </p>
              <p style={{ fontSize: '12.5px', margin: 0 }}>
                Try adjusting your search query or stage filter.
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================= */}
        {/* RIGHT PANEL: Imported components/ Design + Mobile Full Content */}
        {/* ============================================================= */}
        <aside
          className="desktop-projects-right-panel desktop-details-drawer open"
          id="desktopProjectsRightPanel"
        >
          {firstProj ? (
            <>
              {/* Unified Header Box (Title/Meta Left + Inline Stage Progress Stepper Middle + Stage Badge Right) */}
              <div className="desktop-drawer-header-box" id="dtSheetHeader">
                <div className="sheet-customer-header">
                  <div className="customer-avatar-badge" id="dtProjAvatar">
                    {firstProj.code ||
                      String(firstProj.title ?? '').substring(0, 2)}
                  </div>
                  <div className="customer-header-info">
                    <div className="customer-title-row">
                      <h2 className="customer-name-title" id="dtProjTitle">
                        {firstProj.title}
                      </h2>
                      <span
                        id="dtProjCategoryBadge"
                        className={`card-type-badge ${fBadge?.className ?? 'badge-tour'}`}
                        style={{
                          fontSize: '10px',
                          padding: '2px 7px',
                          borderRadius: '5px',
                        }}
                      >
                        {fBadge?.label ?? 'STARTUP'}
                      </span>
                    </div>
                    <p className="customer-trip-subtitle" id="dtProjTagline">
                      {firstProj.tagline ||
                        'Innovative Incubation Startup Portfolio'}
                    </p>
                    <div className="customer-meta-chips">
                      <span className="meta-chip">
                        <svg
                          width="13.5"
                          height="13.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                        <span id="dtMetaTeamSize">
                          Team of {Number(firstProj.team_size || 1)}
                        </span>
                      </span>
                      <span className="meta-dot">•</span>
                      <span className="meta-chip">
                        <svg
                          width="13.5"
                          height="13.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            x="4"
                            y="2"
                            width="16"
                            height="20"
                            rx="2"
                            ry="2"
                          />
                          <line x1="9" y1="22" x2="9" y2="22" />
                          <line x1="15" y1="22" x2="15" y2="22" />
                        </svg>
                        <span id="dtMetaDept">
                          {firstProj.department || 'Incubation'}
                        </span>
                      </span>
                      <span className="meta-dot">•</span>
                      <span className="meta-chip">
                        <svg
                          width="13.5"
                          height="13.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            width="18"
                            height="18"
                            x="3"
                            y="4"
                            rx="2"
                            ry="2"
                          />
                          <line x1="16" x2="16" y1="2" y2="6" />
                          <line x1="8" x2="8" y1="2" y2="6" />
                          <line x1="3" x2="21" y1="10" y2="10" />
                        </svg>
                        <span id="dtMetaAppliedDate">
                          Applied: {firstProj.applied_date || 'Recent'}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Inline Horizontal Stage Progress Stepper (Placed in header beside Title/Meta) */}
                  <div
                    id="dtStageProgressStepper"
                    className="stepper-container desktop-stepper-wrap"
                  >
                    {/* Populated dynamically by DesktopApp.renderStepper() */}
                  </div>

                  <span
                    id="dtProjStageBadge"
                    className={`status-pill ${fStageClass}`}
                    style={{
                      flexShrink: 0,
                      alignSelf: 'flex-start',
                      marginTop: '2px',
                    }}
                  >
                    <span className="dot"></span>
                    <span id="dtProjStageText">
                      {firstProj.stage || 'Applied'}
                    </span>
                  </span>
                </div>
              </div>

              {/* Underline Navigation Tabs (Isolated .dt-tab-btn to avoid mobile app.js switchTab collisions) */}
              <nav className="desktop-tabs-nav" id="dtTabsNav">
                <button
                  type="button"
                  className="dt-tab-btn active"
                  data-dt-tab="overview"
                  onClick={() =>
                    (window as any).DesktopApp?.switchDetailTab('overview')
                  }
                >
                  Overview
                </button>
                <button
                  type="button"
                  className="dt-tab-btn"
                  data-dt-tab="team"
                  onClick={() =>
                    (window as any).DesktopApp?.switchDetailTab('team')
                  }
                >
                  Team (
                  <span id="dtTeamCountBadge">
                    {Number(firstProj.team_size || 1)}
                  </span>
                  )
                </button>
                {!isStudentUser && (
                <button
                  type="button"
                  className="dt-tab-btn"
                  data-dt-tab="evaluation"
                  onClick={() =>
                    (window as any).DesktopApp?.switchDetailTab('evaluation')
                  }
                >
                  Evaluation
                </button>
                )}
                <button
                  type="button"
                  className="dt-tab-btn"
                  data-dt-tab="updates"
                  onClick={() =>
                    (window as any).DesktopApp?.switchDetailTab('updates')
                  }
                >
                  Updates (<span id="dtUpdatesCountBadge">0</span>)
                </button>
                {(isStudentUser || isFacultyUser || isAdminUser) && (
                <button
                  type="button"
                  id="dtTabBtnFundHandling"
                  className="dt-tab-btn"
                  data-dt-tab="fund-handling"
                  onClick={() =>
                    (window as any).DesktopApp?.switchDetailTab('fund-handling')
                  }
                >
                  Fund Handling
                </button>
                )}
                {isAdminUser && (
                <button
                  type="button"
                  id="dtTabBtnFunding"
                  className="dt-tab-btn"
                  data-dt-tab="funding"
                  onClick={() =>
                    (window as any).DesktopApp?.switchDetailTab('funding')
                  }
                >
                  Funding
                </button>
                )}
              </nav>

              {/* Scrollable Body Container (components/ sheet-body-scroll desktop-body-scroll) */}
              <div
                className="sheet-body-scroll desktop-body-scroll no-scrollbar"
                id="dtSheetBody"
                style={{ paddingBottom: '56px' }}
              >
                {/* ==================== 1. OVERVIEW TAB ==================== */}
                <div id="dtTab-overview" className="dt-tab-pane active">
                  {/* Registration Info Banner */}
                  <div
                    id="dtRegBanner"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      padding: '6px 12px',
                      marginBottom: '14px',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11.5px',
                        color: '#64748B',
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>
                        Submitted:{' '}
                        <strong id="dtRegDate" style={{ color: '#0F172A' }}>
                          --
                        </strong>
                      </span>
                    </span>
                  </div>

                  {/* Card 1: Project Information (components/ details-section-card + customer-info-grid) */}
                  <div className="details-section-card">
                    <div className="details-section-header">
                      <div className="section-header-left">
                        <div className="section-icon-circle blue-circle">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" x2="8" y1="13" y2="13" />
                            <line x1="16" x2="8" y1="17" y2="17" />
                          </svg>
                        </div>
                        <h3>Idea &amp; Project Information</h3>
                      </div>
                      {!isFacultyUser && (
                      <button
                        type="button"
                        className="btn-edit-action"
                        onClick={() =>
                          (window as any).DesktopApp?.openEditOverviewModal()
                        }
                        title="Edit Project Details"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        <span>Edit</span>
                      </button>
                      )}
                    </div>

                    <div className="customer-info-grid">
                      <div className="info-cell">
                        <span className="info-label">Project Lead</span>
                        <span className="info-value-bold" id="dtOvLead">
                          {firstProj.lead_name}
                        </span>
                      </div>

                      <div className="info-cell">
                        <span className="info-label">Department</span>
                        <span className="info-value-bold" id="dtOvDepartment">
                          {firstProj.department || 'Incubation'}
                        </span>
                      </div>

                      <div className="info-cell">
                        <span className="info-label">Project ID</span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                          <span
                            id="dtRegRefBadge"
                            style={{
                              fontFamily: 'monospace',
                              fontSize: '12px',
                              fontWeight: 800,
                              color: '#0F172A',
                              background: '#F8FAFC',
                              border: '1px solid #E2E8F0',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              letterSpacing: '0.02em',
                            }}
                          >
                            {(() => {
                              const rawDept = String(firstProj.department || '').trim().replace(/\./g, '').toUpperCase();
                              const deptCode = /^B\s*E(\b|\s|$)/.test(rawDept)
                                ? 'BE'
                                : /^B\s*TECH(\b|\s|$)/.test(rawDept)
                                  ? 'BT'
                                  : /^M\s*TECH(\b|\s|$)/.test(rawDept)
                                    ? 'MT'
                                    : (rawDept.split(/[\s\-_/]+/).filter(Boolean)[0] || 'IIBC').slice(0, 5);
                              const rawRef = String(firstProj.registration_reference || '').trim();
                              const m = rawRef.match(/(\d{4,})$/) || rawRef.match(/(\d+)/);
                              const numPart = m ? m[1].padStart(6, '0') : String(firstProj.id || 0).padStart(6, '0');
                              return `${deptCode} - ${numPart}`;
                            })()}
                          </span>
                          <button
                            type="button"
                            id="dtRegCopyIibcIdBtn"
                            title="Copy Project ID Number"
                            onClick={() => {
                              const val = document.getElementById('dtRegRefBadge')?.textContent?.trim() || '';
                              const numMatch = val.match(/(\d+)$/);
                              const copyVal = numMatch ? numMatch[1] : val;
                              if (copyVal && navigator.clipboard) {
                                navigator.clipboard.writeText(copyVal);
                                (window as any).DesktopApp?.showToast?.(`Copied ${copyVal}`);
                              }
                            }}
                            style={{
                              width: '22px',
                              height: '22px',
                              padding: 0,
                              borderRadius: '6px',
                              border: '1px solid #E2E8F0',
                              background: '#FFFFFF',
                              color: '#7B1113',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              flexShrink: 0,
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div
                        className="info-cell"
                        style={{ cursor: isStudentUser ? 'default' : 'pointer' }}
                        onClick={() => {
                          if (!isStudentUser) {
                            (window as any).DesktopApp?.openAssignMentorPopup(
                              (window as any).DesktopApp?.activeProjectId
                            );
                          }
                        }}
                        title={isStudentUser ? 'Faculty Mentor' : 'Click to assign or change mentor'}
                      >
                        <span className="info-label">Faculty Mentor</span>
                        <span className="info-value-bold" id="dtOvMentor">
                          {firstProj.mentor_name || 'Not Assigned'}
                        </span>
                      </div>

                      <div className="info-cell">
                        <span className="info-label">Class Teacher</span>
                        <span className="info-value-bold" id="dtOvClassTeacher">
                          {firstProj.class_teacher || 'Not Assigned'}
                        </span>
                      </div>

                      <div className="info-cell">
                        <span className="info-label">Category</span>
                        <span className="info-value-bold" id="dtOvCategory">
                          {firstProj.category || 'Startup'}
                        </span>
                      </div>
                    </div>

                    {/* Allotted Assets Bar (Super Admin only) */}
                    {isSuperAdminUser && (
                    <div
                      id="dtOvAssetsBox"
                      onClick={() =>
                        (window as any).DesktopApp?.openAssetsModal()
                      }
                      title="Click to view and manage allotted assets"
                      style={{
                        marginTop: '14px',
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        padding: '10px 12px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '5px',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            color: '#475569',
                          }}
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#7B1113"
                            strokeWidth="2.2"
                          >
                            <rect
                              x="2"
                              y="3"
                              width="20"
                              height="14"
                              rx="2"
                              ry="2"
                            />
                            <line x1="2" y1="20" x2="22" y2="20" />
                          </svg>
                          <span>Allotted Assets &amp; Grants</span>
                        </span>
                        <span
                          id="dtOvAssetsBadge"
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#7B1113',
                          }}
                        >
                          Manage ↗
                        </span>
                      </div>
                      <div
                        id="dtOvAssetsPreview"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span style={{ fontSize: '11.5px', color: '#94A3B8' }}>
                          Loading allotted assets...
                        </span>
                      </div>
                    </div>
                    )}

                    {/* Project Stage, Approval Status & Total Marks Summary */}
                    <div
                      id="dtStatusAndScoreCard"
                      style={{
                        marginTop: '14px',
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        padding: '12px 14px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>
                          Approval &amp; Total Evaluation Score
                        </span>
                        <span
                          id="dtOverviewTotalScoreBadge"
                          style={{
                            fontSize: '12px',
                            fontWeight: 800,
                            color: '#7B1113',
                            background: '#FDF2F2',
                            border: '1px solid #FECDD3',
                            padding: '3px 10px',
                            borderRadius: '999px',
                          }}
                        >
                          Total Marks: {Number(firstProj?.total_score || 0)} / 50
                        </span>
                      </div>
                      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 10px', fontSize: '12px' }}>
                        <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Approval Status</div>
                        <div id="dtOverviewApprovalStatus" style={{ fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
                          {firstProj?.review_decision || firstProj?.review_status || 'Pending Review'}
                        </div>
                      </div>
                      <div style={{ marginTop: '8px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 10px', fontSize: '12px' }}>
                        <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '2px' }}>
                          Mentor / Review Note
                        </div>
                        <div id="dtOverviewProjectNoteText" style={{ color: '#334155', lineHeight: 1.45 }}>
                          {firstProj?.project_note || firstProj?.evaluation_remarks || 'No review notes added yet.'}
                        </div>
                      </div>
                    </div>

                    {/* Short Details / Problem Statement Box (components/ short-details-card) */}
                    <div className="short-details-card">
                      <div className="short-details-header">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" x2="8" y1="13" y2="13" />
                          <line x1="16" x2="8" y1="17" y2="17" />
                          <line x1="10" x2="8" y1="9" y2="9" />
                        </svg>
                        <span>Idea Overview &amp; Problem Statement</span>
                      </div>
                      <p
                        className="short-details-text"
                        id="dtOvDescription"
                        style={{ whiteSpace: 'pre-line' }}
                      >
                        {firstProj.description ||
                          firstProj.tagline ||
                          'Innovative incubation startup project.'}
                      </p>
                    </div>
                  </div>

                  {/* Card 2: Repository & Demo Links */}
                  <div
                    id="dtLinksSection"
                    className="details-section-card"
                    style={{ display: 'none' }}
                  >
                    <div className="details-section-header">
                      <div className="section-header-left">
                        <div className="section-icon-circle blue-circle">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                          </svg>
                        </div>
                        <h3>Repository &amp; Demo Links</h3>
                      </div>
                      <button
                        type="button"
                        className="btn-edit-action"
                        onClick={() => {
                          const app = (window as any).DesktopApp;
                          const activeProj = app?.activeProjectData || firstProj;
                          setEditLinksTarget({
                            id: Number(app?.activeProjectId || activeProj?.id || 0),
                            github_url: String(activeProj?.github_url || ''),
                            demo_url: String(activeProj?.demo_url || ''),
                          });
                          setShowEditLinksModal(true);
                        }}
                        title="Edit Repository & Demo Links"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        <span>Edit</span>
                      </button>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <a
                        id="dtGithubLink"
                        href="#"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'none',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#7B1113',
                          textDecoration: 'none',
                          background: '#FDF2F2',
                          padding: '7px 14px',
                          borderRadius: '8px',
                          border: '1px solid #FECDD3',
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                          />
                        </svg>
                        <span>GitHub Repository ↗</span>
                      </a>
                      <a
                        id="dtDemoLink"
                        href="#"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'none',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#15803D',
                          textDecoration: 'none',
                          background: '#DCFCE7',
                          padding: '7px 14px',
                          borderRadius: '8px',
                          border: '1px solid #86EFAC',
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.3"
                        >
                          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                        </svg>
                        <span>Live Demo ↗</span>
                      </a>
                    </div>
                  </div>

                  {/* Card 3: Project Presentation (Left: Active Slide | Middle: Mini Slide Pages | Right: 3 Action Options) */}
                  <div
                    className="details-section-card"
                    style={{ marginBottom: 0 }}
                  >
                    <div
                      className="details-section-header"
                      style={{ marginBottom: '12px' }}
                    >
                      <div className="section-header-left">
                        <div className="section-icon-circle blue-circle">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <rect
                              x="2"
                              y="3"
                              width="20"
                              height="14"
                              rx="2"
                              ry="2"
                            />
                            <line x1="8" y1="21" x2="16" y2="21" />
                            <line x1="12" y1="17" x2="12" y2="21" />
                          </svg>
                        </div>
                        <h3>Project Presentation</h3>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '11.5px',
                            color: '#64748B',
                            minWidth: 0,
                          }}
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#7B1113"
                            strokeWidth="2"
                            style={{ flexShrink: 0 }}
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                          <span
                            id="dtPitchDeckFileName"
                            style={{
                              fontWeight: 600,
                              color: '#334155',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              maxWidth: '220px',
                            }}
                          >
                            {firstProj.pitch_deck_file || 'Presentation.pptx'}
                          </span>
                          <span
                            id="dtPitchDeckFileSize"
                            style={{
                              fontSize: '10.5px',
                              color: '#94A3B8',
                              flexShrink: 0,
                            }}
                          ></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <label
                            htmlFor="dtUploadPitchDeckInput"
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
                          <button
                            type="button"
                            onClick={() => (window as any).DesktopApp?.downloadPresentationDeck()}
                            title="Download original file"
                            aria-label="Download Presentation"
                            style={{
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
                              cursor: 'pointer',
                            }}
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          </button>
                        </div>
                        <input
                          id="dtUploadPitchDeckInput"
                          type="file"
                          accept=".pdf,.ppt,.pptx,.doc,.docx"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const f = e.currentTarget.files?.[0];
                            if (f) (window as any).DesktopApp?.uploadPitchDeckFile(f);
                            e.currentTarget.value = '';
                          }}
                        />
                      </div>
                    </div>

                    {/* 3-Column Horizontal Presentation Grid */}
                    <div className="dt-presentation-grid">
                      {/* 1. Left: Featured Active Slide (Exact 16:9 PPT Rectangular Proportion) */}
                      <div
                        id="dtFeaturedSlideContainer"
                        className="dt-featured-ppt-rect"
                        onClick={() =>
                          (window as any).DesktopApp?.openSlideViewer(
                            (window as any).DesktopApp?.currentSlideIndex || 1
                          )
                        }
                        title="Click to preview full presentation"
                        style={{
                          position: 'relative',
                          background: '#0F172A',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          border: '1px solid #E2E8F0',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          id="dtFeaturedSlideViewport"
                          style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            position: 'relative',
                          }}
                        >
                          {/* Dynamically rendered */}
                        </div>
                        <div
                          style={{
                            position: 'absolute',
                            bottom: '8px',
                            left: '10px',
                            right: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            pointerEvents: 'none',
                            zIndex: 5,
                          }}
                        >
                          <span
                            id="dtFeaturedSlideCounter"
                            style={{
                              background: 'rgba(15,23,42,0.85)',
                              color: '#FFFFFF',
                              fontSize: '10.5px',
                              fontWeight: 700,
                              padding: '2.5px 9px',
                              borderRadius: '9999px',
                              border: '1px solid rgba(255,255,255,0.2)',
                            }}
                          >
                            Slide 1 of 5
                          </span>
                          <div
                            style={{
                              display: 'flex',
                              gap: '5px',
                              pointerEvents: 'auto',
                            }}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                (window as any).DesktopApp?.navigateSlide(-1);
                              }}
                              style={{
                                width: '26px',
                                height: '26px',
                                borderRadius: '50%',
                                background: 'rgba(15,23,42,0.85)',
                                border: '1px solid rgba(255,255,255,0.25)',
                                color: '#FFFFFF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              >
                                <polyline points="15 18 9 12 15 6" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                (window as any).DesktopApp?.navigateSlide(1);
                              }}
                              style={{
                                width: '26px',
                                height: '26px',
                                borderRadius: '50%',
                                background: 'rgba(15,23,42,0.85)',
                                border: '1px solid rgba(255,255,255,0.25)',
                                color: '#FFFFFF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              >
                                <polyline points="9 18 15 12 9 6" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 2. Middle: Small Slide Thumbnails Grid */}
                      <div
                        id="dtProjectSlideCarousel"
                        className="dt-slide-thumbs-grid no-scrollbar"
                      ></div>

                      {/* 3. Right: 3 Action Options (1. Preview all, 2. Download, 3. Presentation) */}
                      <div className="dt-pres-actions-col">
                        <button
                          type="button"
                          id="dtBtnPreviewAll"
                          className="dt-pres-opt-btn is-preview"
                          onClick={() =>
                            (window as any).DesktopApp?.openSlideViewer(
                              (window as any).DesktopApp?.currentSlideIndex || 1
                            )
                          }
                          title="Preview all slides"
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
                            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          <span>Preview all ↗</span>
                        </button>
                        <button
                          type="button"
                          id="dtBtnDownloadDeckMiddle"
                          className="dt-pres-opt-btn is-download"
                          onClick={() =>
                            (window as any).DesktopApp?.downloadPresentationDeck()
                          }
                          title="Download presentation deck"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                          <span>Download</span>
                        </button>
                        <button
                          type="button"
                          id="dtBtnPresentDeck"
                          className="dt-pres-opt-btn is-present"
                          onClick={() =>
                            (window as any).DesktopApp?.startPresentation(
                              (window as any).DesktopApp?.currentSlideIndex || 1
                            )
                          }
                          title="Start fullscreen presentation"
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            stroke="none"
                          >
                            <polygon points="6 4 20 12 6 20 6 4" />
                          </svg>
                          <span>Presentation</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ==================== 2. TEAM TAB ==================== */}
                <div
                  id="dtTab-team"
                  className="dt-tab-pane"
                  style={{ display: 'none' }}
                >
                  {/* Sub Header (components/ guests-sub-header) */}
                  <div className="guests-sub-header">
                    <div className="guest-search-box">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      <input
                        type="text"
                        id="dtTeamSearchInput"
                        placeholder="Search team members by name or role..."
                        onInput={(e) =>
                          (window as any).DesktopApp?.filterTeamMembers(
                            e.currentTarget.value
                          )
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className="add-guest-pill-btn"
                      onClick={() =>
                        (window as any).DesktopApp?.openAddTeamModal()
                      }
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <line x1="12" x2="12" y1="5" y2="19" />
                        <line x1="5" x2="19" y1="12" y2="12" />
                      </svg>
                      <span>Add Member</span>
                    </button>
                  </div>

                  {/* Team Roster Cards (components/ guest-item-card style) */}
                  <div className="guests-cards-list" id="dtTeamMembersList">
                    {/* Populated dynamically */}
                  </div>

                  {/* Student Identity Card (Imported from Mobile detail_sheet.php) */}
                  <div
                    id="dtStudentIdCard"
                    className="student-id-card-container"
                    style={{ display: 'none', marginTop: '16px' }}
                  >
                    <div className="id-card-body">
                      <div className="id-card-main-layout">
                        <div className="id-card-photo-box">
                          <div
                            id="dtIdCardAvatar"
                            className="id-card-avatar team-avatar-blue"
                          >
                            <span>AD</span>
                          </div>
                        </div>
                        <div className="id-card-info-main">
                          <div id="dtIdCardName" className="id-card-student-name">
                            Student Name
                          </div>
                          <div className="id-card-role-line">
                            <span
                              id="dtIdCardRoleBadge"
                              className="id-card-role-pill lead"
                            >
                              Project Lead
                            </span>
                            <span
                              id="dtIdCardDeptBadge"
                              className="id-card-role-pill dept"
                            >
                              Department
                            </span>
                          </div>
                          <div className="id-card-grid">
                            <div className="id-card-field">
                              <span className="id-card-field-label">Class</span>
                              <span
                                id="dtIdCardClass"
                                className="id-card-field-value"
                              >
                                Final Year
                              </span>
                            </div>
                            <div className="id-card-field">
                              <span className="id-card-field-label">
                                Roll No.
                              </span>
                              <span
                                id="dtIdCardRollNumber"
                                className="id-card-field-value"
                              >
                                --
                              </span>
                            </div>
                            <div className="id-card-field">
                              <span className="id-card-field-label">
                                Department
                              </span>
                              <span
                                id="dtIdCardDepartment"
                                className="id-card-field-value"
                              >
                                --
                              </span>
                            </div>
                            <div className="id-card-field">
                              <span className="id-card-field-label">Batch</span>
                              <span
                                id="dtIdCardBatch"
                                className="id-card-field-value"
                              >
                                2021-2025
                              </span>
                            </div>
                            <div className="id-card-field">
                              <span className="id-card-field-label">
                                Academic Year
                              </span>
                              <span
                                id="dtIdCardYear"
                                className="id-card-field-value"
                              >
                                Final Year • Sem 8
                              </span>
                            </div>
                            <div className="id-card-field" style={{ position: 'relative' }}>
                              <span className="id-card-field-label">
                                Ongoing Projects
                              </span>
                              <button
                                type="button"
                                id="dtIdCardOngoingBtn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const dd = document.getElementById('dtIdCardOngoingDropdown');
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
                                <span id="dtIdCardOngoingCount">1</span>
                                <span id="dtIdCardOngoingChevron" style={{ fontSize: '9px', color: '#64748B' }}>▼</span>
                              </button>
                              <div
                                id="dtIdCardOngoingDropdown"
                                data-can-open="1"
                                style={{
                                  display: 'none',
                                  position: 'absolute',
                                  top: 'calc(100% + 4px)',
                                  left: 0,
                                  minWidth: '220px',
                                  maxWidth: '280px',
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
                      <div className="id-card-domains-row">
                        <span className="id-card-domains-label">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <rect
                              x="2"
                              y="3"
                              width="20"
                              height="14"
                              rx="2"
                              ry="2"
                            />
                            <line x1="8" y1="21" x2="16" y2="21" />
                            <line x1="12" y1="17" x2="12" y2="21" />
                          </svg>
                          <span>Domain:</span>
                        </span>
                        <div
                          id="dtIdCardDomainsList"
                          className="id-card-domains-list"
                        ></div>
                      </div>
                    </div>
                    <div className="id-card-footer">
                      <div className="id-card-barcode-strip">
                        <div className="id-barcode-lines"></div>
                        <span
                          id="dtIdCardBarcodeNum"
                          className="id-barcode-number"
                        >
                          IIBC-STU-AUTH
                        </span>
                      </div>
                      {!isStudentUser && (
                      <div className="id-card-quick-actions">
                        <a
                          id="dtIdCardPhoneBtn"
                          href="tel:"
                          className="id-action-icon-btn"
                          title="Call Student"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#16A34A"
                            strokeWidth="2.5"
                          >
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                          </svg>
                        </a>
                        <a
                          id="dtIdCardWaBtn"
                          href="https://wa.me/"
                          target="_blank"
                          className="id-action-icon-btn"
                          title="WhatsApp Student"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#16A34A"
                            strokeWidth="2.5"
                          >
                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                          </svg>
                        </a>
                        <a
                          id="dtIdCardEmailBtn"
                          href="mailto:"
                          className="id-action-icon-btn"
                          title="Email Student"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#7B1113"
                            strokeWidth="2.5"
                          >
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                            <polyline points="22,6 12,13 2,6" />
                          </svg>
                        </a>
                      </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* ==================== 3. EVALUATION TAB ==================== */}
                <div
                  id="dtTab-evaluation"
                  className="dt-tab-pane"
                  style={{ display: 'none' }}
                >
                  {/* Faculty Evaluators Breakdown (Populated dynamically by desktop.js) */}
                  <div id="dtFacultyEvaluationsBreakdown" style={{ marginBottom: '14px' }}></div>

                  {/* Card 1: Evaluation Rubric Table */}
                  <div className="details-section-card">
                    <div className="details-section-header">
                      <div className="section-header-left">
                        <div className="section-icon-circle blue-circle">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                          </svg>
                        </div>
                        <h3>Evaluation Criteria</h3>
                      </div>
                      <div
                        id="dtEvalTotalScore"
                        className="eval-header-score-badge"
                      >
                        Total: 0 / 50
                      </div>
                    </div>

                    <div className="rubric-table-responsive">
                      <table className="rubric-table">
                        <thead>
                          <tr>
                            <th className="col-sr">Sr.</th>
                            <th className="col-criteria">Evaluation Criteria</th>
                            <th className="col-max">Max Marks</th>
                            <th className="col-awarded">Marks Awarded</th>
                          </tr>
                        </thead>
                        <tbody id="dtEvaluationRubricBody">
                          {/* Populated dynamically */}
                        </tbody>
                      </table>
                    </div>

                    {isSuperAdminUser && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        marginTop: '8px',
                        padding: '6px 12px',
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '9px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 700,
                          color: '#0F172A',
                        }}
                      >
                        Requested Seed Grant / Funding
                      </span>
                      <input
                        type="text"
                        id="dtEvaluationFundingInput"
                        className="form-input"
                        placeholder="₹ 0"
                        defaultValue="₹ 0"
                        style={{
                          width: '150px',
                          height: '30px',
                          padding: '3px 10px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          textAlign: 'right',
                          borderRadius: '7px',
                        }}
                        onChange={(e) =>
                          (window as any).DesktopApp?.saveFundingAmount(
                            e.currentTarget.value
                          )
                        }
                      />
                    </div>
                    )}
                  </div>

                  {/* Card 2: Project Note */}
                  <div className="details-section-card">
                    <div className="details-section-header">
                      <div className="section-header-left">
                        <div className="section-icon-circle blue-circle">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </div>
                        <h3>Project Note</h3>
                      </div>
                      <span
                        id="dtProjectNoteSaveBadge"
                        className="remark-status-badge"
                        style={{ display: 'none' }}
                      >
                        Saved
                      </span>
                    </div>
                    <div
                      className="textarea-voice-wrapper voice-note-ctrl"
                      data-target="dtProjectNoteInput"
                    >
                      <textarea
                        id="dtProjectNoteInput"
                        className="form-textarea evaluation-remarks-textarea"
                        rows={2}
                        placeholder="Add internal project notes, background or incubation observations..."
                        style={{ fontSize: '12.5px', borderRadius: '9px' }}
                        onChange={(e) =>
                          (window as any).DesktopApp?.saveProjectNote(
                            e.currentTarget.value
                          )
                        }
                      ></textarea>
                      <button
                        type="button"
                        className="btn-voice-mic btn-voice-mic-inline"
                        title="Voice to text (dictate note)"
                        aria-label="Voice to text"
                      >
                        <svg
                          className="mic-icon-idle"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                          <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                          <line x1="12" y1="19" x2="12" y2="23"></line>
                          <line x1="8" y1="23" x2="16" y2="23"></line>
                        </svg>
                      </button>
                    </div>
                    <div
                      className="voice-status-feedback"
                      id="dtProjectNoteInput-voice-status"
                      style={{ display: 'none' }}
                    ></div>
                  </div>

                  {/* Card 3: Review Decision */}
                  <div className="details-section-card">
                    <div className="details-section-header">
                      <div className="section-header-left">
                        <div className="section-icon-circle blue-circle">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                            <rect
                              x="8"
                              y="2"
                              width="8"
                              height="4"
                              rx="1"
                              ry="1"
                            />
                          </svg>
                        </div>
                        <h3>Update Stage</h3>
                      </div>
                    </div>

                    <div className="decision-options-group" style={{ marginTop: '8px', marginBottom: '10px' }}>
                      {[
                        isPfCommitteeUser ? 'To Chancellor Sir' : 'PF Presentation',
                        'Re - Evaluation',
                        'Rejected',
                      ].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className="decision-option-label dt-decision-option"
                          data-decision={opt}
                          onClick={() =>
                            (window as any).DesktopApp?.selectReviewDecision(opt)
                          }
                          style={{ background: '#FFFFFF', textAlign: 'left' }}
                        >
                          <span className="custom-radio"></span>
                          <span>{opt}</span>
                        </button>
                      ))}
                    </div>

                    <div style={{ marginTop: '8px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: '#334155',
                          marginBottom: '4px',
                        }}
                      >
                        Evaluator Remarks
                      </label>
                      <div
                        className="textarea-voice-wrapper voice-note-ctrl"
                        data-target="dtReviewRemarkNoteInput"
                      >
                        <textarea
                          id="dtReviewRemarkNoteInput"
                          className="form-textarea evaluation-remarks-textarea"
                          rows={2}
                          placeholder="Add specific evaluator remarks and feedback for this decision..."
                          style={{ fontSize: '12.5px', borderRadius: '9px' }}
                        ></textarea>
                        <button
                          type="button"
                          className="btn-voice-mic btn-voice-mic-inline"
                          title="Voice to text (dictate remarks)"
                          aria-label="Voice to text"
                        >
                          <svg
                            className="mic-icon-idle"
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                            <line x1="12" y1="19" x2="12" y2="23"></line>
                            <line x1="8" y1="23" x2="16" y2="23"></line>
                          </svg>
                        </button>
                      </div>
                      <div
                        className="voice-status-feedback"
                        id="dtReviewRemarkNoteInput-voice-status"
                        style={{ display: 'none', marginTop: '4px' }}
                      ></div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          gap: '10px',
                          marginTop: '8px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.saveReviewRemarks()
                          }
                          style={{
                            height: '34px',
                            padding: '0 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#7B1113',
                            color: '#FFFFFF',
                            fontSize: '12.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                          }}
                        >
                          Save Remarks
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ==================== 4. UPDATES TAB (Imported from Mobile) ==================== */}
                <div
                  id="dtTab-updates"
                  className="dt-tab-pane"
                  style={{ display: 'none' }}
                >
                  {/* Vertical Timeline Stream */}
                  <div
                    id="dtUpdatesTimelineContainer"
                    className="timeline-stream-container"
                  >
                    {/* Injected dynamically matching mobile version */}
                  </div>
                </div>

                {/* ==================== 6. FUND HANDLING TAB ==================== */}
                {(isStudentUser || isFacultyUser || isAdminUser) && (
                <div
                  id="dtTab-fund-handling"
                  className="dt-tab-pane"
                  style={{ display: 'none' }}
                >
                  <FundHandlingPanel
                    projectId={Number((typeof window !== 'undefined' && (window as any).DesktopApp?.activeProjectId) || firstProj?.id || 0)}
                    projectTitle={firstProj?.title}
                    isAdminUser={isAdminUser}
                  />
                </div>
                )}

                {/* ==================== 5. FUNDING TAB ==================== */}
                <div
                  id="dtTab-funding"
                  className="dt-tab-pane"
                  style={{ display: 'none' }}
                >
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
                      padding: '12px 14px',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Approved</div>
                        <div id="dtFundingSummaryApproved" style={{ fontSize: '14.5px', fontWeight: 800, color: '#047857' }}>&#8377;0</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Disbursed</div>
                        <div id="dtFundingSummaryDisbursed" style={{ fontSize: '14.5px', fontWeight: 800, color: '#B45309' }}>&#8377;0</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Remaining</div>
                        <div id="dtFundingSummaryRemaining" style={{ fontSize: '14.5px', fontWeight: 800, color: '#0F172A' }}>&#8377;0</div>
                      </div>
                    </div>

                    {!isStudentUser && (
                      <button
                        type="button"
                        onClick={() => (window as any).openFundingAddModal?.((window as any).DesktopApp?.activeProjectId)}
                        style={{
                          background: '#7B1113',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '9px',
                          padding: '8px 14px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        + Add
                      </button>
                    )}
                  </div>

                  <div id="dtFundingTimelineContainer" className="timeline-stream-container">
                    {/* Populated dynamically */}
                  </div>
                </div>
              </div>

              {/* Sticky Bottom Footer (Hidden for Student & Faculty Login) */}
              {!isStudentUser && !isFacultyUser && (
              <div
                className="sheet-sticky-footer desktop-drawer-footer"
                id="dtDrawerFooter"
              >
                <button
                  type="button"
                  className="btn-confirm-booking"
                  id="dtBtnUpdateStagePrimary"
                  onClick={() =>
                    (window as any).DesktopApp?.openUpdateStagePopup(
                      (window as any).DesktopApp?.activeProjectId
                    )
                  }
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                  <span>Update Project Stage</span>
                </button>
                <div className="sheet-quick-actions-grid desktop-quick-actions-grid">
                  <button
                    type="button"
                    className="quick-action-col-btn btn-act-call"
                    id="dtActCall"
                    onClick={() => (window as any).DesktopApp?.callLead()}
                    title="Call Project Lead"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    <span>Call Lead</span>
                  </button>
                  <button
                    type="button"
                    className="quick-action-col-btn btn-act-msg"
                    id="dtActComment"
                    onClick={() =>
                      (window as any).DesktopApp?.openCommentPopup(
                        (window as any).DesktopApp?.activeProjectId
                      )
                    }
                    title="Post Comment"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    <span>Comment</span>
                  </button>
                  {(isStudentUser || isFacultyUser || isAdminUser) && (
                <button
                  type="button"
                  id="dtTabBtnFundHandling"
                  className="dt-tab-btn"
                  data-dt-tab="fund-handling"
                  onClick={() =>
                    (window as any).DesktopApp?.switchDetailTab('fund-handling')
                  }
                >
                  Fund Handling
                </button>
                )}
                {isAdminUser && (
                  <button
                    type="button"
                    className="quick-action-col-btn btn-act-fwd"
                    id="dtActMentor"
                    onClick={() =>
                      (window as any).DesktopApp?.openAssignMentorPopup(
                        (window as any).DesktopApp?.activeProjectId
                      )
                    }
                    title="Assign Mentor"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <line x1="19" x2="19" y1="8" y2="14" />
                      <line x1="22" x2="16" y1="11" y2="11" />
                    </svg>
                    <span>Mentor</span>
                  </button>
                  )}
                </div>
              </div>
              )}
            </>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                height: '100%',
                padding: '40px 24px',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: '#F8FAFC',
                  border: '1.5px dashed #CBD5E1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#94A3B8',
                  marginBottom: '16px',
                }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  <rect width="20" height="14" x="2" y="6" rx="2" />
                </svg>
              </div>
              <h3
                style={{
                  margin: '0 0 6px 0',
                  fontSize: '17px',
                  fontWeight: 800,
                  color: '#0F172A',
                }}
              >
                No Project Selected
              </h3>
              <p
                style={{
                  margin: '0 0 16px 0',
                  fontSize: '13.5px',
                  color: '#64748B',
                }}
              >
                Select a project from the left panel, or submit a new proposal.
              </p>
              <button
                type="button"
                onClick={() =>
                  (window as any).DesktopApp?.openApplyPopup('manual')
                }
                style={{
                  background: '#7B1113',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                + Add Project
              </button>
            </div>
          )}
        </aside>
      </div>
      {/* /#desktopProjectsSplit */}

      {/* ========================================================================== */}
      {/* DESKTOP APPLY PROJECT POPUP MODAL (Imported from components folder demo)   */}
      {/* Center-aligned modal on desktop with smooth backdrop and mobile functions   */}
      {/* ========================================================================== */}
      <div
        id="desktopApplyModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeApplyPopup();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="desktopApplyModalTitle"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header (From components fu-header) */}
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    border: '1px solid #FECDD3',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                </span>
                <h3 id="desktopApplyModalTitle">Submit Startup Proposal</h3>
              </div>
              <p className="fu-sub" id="desktopApplyModalSubtitle">
                Register a new student startup idea for incubation evaluation
              </p>
            </div>
          </header>

          {/* Mode Switcher (Admin only — hidden for Faculty and Students) */}
          {isAdminUser && (
          <div className="fu-toggle" style={{ margin: '14px 24px 6px' }}>
            <button
              type="button"
              id="popupBtnModeManual"
              className="active"
              onClick={() =>
                (window as any).DesktopApp?.switchPopupApplyMode('manual')
              }
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              <span>Manual Proposal Form</span>
            </button>
            <button
              type="button"
              id="popupBtnModeLink"
              onClick={() =>
                (window as any).DesktopApp?.switchPopupApplyMode('link')
              }
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
              <span>Generate Link &amp; Share</span>
            </button>
          </div>
          )}

          {/* Scrollable Body Container */}
          <div className="fu-body no-scrollbar" id="desktopPopupScrollBody">
            {/* Feedback Notification Alert */}
            <div
              id="desktopPopupNotificationBanner"
              style={{
                display: 'none',
                marginBottom: '14px',
                padding: '12px 14px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                alignItems: 'center',
                gap: '8px',
              }}
            ></div>

            {/* SECTION 1: Manual Proposal Form (Imported from mobile apply_sheet) */}
            <div id="popupApplyFormSection" style={{ display: 'block' }}>
              <form
                id="desktopPopupApplyForm"
                onSubmit={(e) =>
                  (window as any).DesktopApp?.handlePopupApplySubmit(e)
                }
              >
                <input
                  type="hidden"
                  id="popupApplyLeadName"
                  name="lead_name"
                  defaultValue=""
                />

                {/* Pitch Deck Upload Dropzone (Top of Form) */}
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label
                    className="form-label"
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#0F172A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Pitch Deck Presentation (PPT / PDF)</span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#64748B',
                      }}
                    >
                      Max 25 MB • Up to 12 Slides
                    </span>
                  </label>

                  <input
                    type="file"
                    id="popupApplyPitchDeckInput"
                    accept=".pptx,.ppt,.pdf"
                    style={{ display: 'none' }}
                    onChange={(e) =>
                      (window as any).DesktopApp?.handlePopupPitchDeckFile(
                        e.currentTarget
                      )
                    }
                  />
                  <input
                    type="hidden"
                    id="popupApplyPitchDeckFileName"
                    name="pitch_deck_file"
                    defaultValue=""
                  />

                  <div
                    id="popupPitchDeckDropzone"
                    onClick={() =>
                      (window as any).DesktopApp?.triggerPopupPitchDeckUpload()
                    }
                    style={{
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      border: '1.5px dashed #CBD5E1',
                      borderRadius: '10px',
                      background: '#F8FAFC',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '8px',
                          background: '#FDF2F2',
                          color: '#7B1113',
                          border: '1px solid #FECDD3',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                          <line x1="12" y1="18" x2="12" y2="12"></line>
                          <line x1="9" y1="15" x2="15" y2="15"></line>
                        </svg>
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: '12.5px',
                            fontWeight: 700,
                            color: '#0F172A',
                          }}
                        >
                          Upload Pitch Deck PPT / PDF
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          Click to browse presentation file
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#7B1113',
                        background: '#FDF2F2',
                        border: '1px solid #FECDD3',
                        padding: '4px 10px',
                        borderRadius: '6px',
                      }}
                    >
                      Browse
                    </span>
                  </div>

                  <div
                    id="popupPitchDeckUploadedState"
                    style={{
                      display: 'none',
                      padding: '8px 12px',
                      border: '1.5px solid #E2E8F0',
                      borderRadius: '10px',
                      background: '#FFFFFF',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span
                          style={{
                            padding: '2px 6px',
                            fontSize: '10.5px',
                            fontWeight: 800,
                            background: '#FDF2F2',
                            color: '#7B1113',
                            borderRadius: '4px',
                          }}
                        >
                          PPTX
                        </span>
                        <div>
                          <div
                            id="popupPitchDeckFileNameDisplay"
                            style={{
                              fontSize: '12.5px',
                              fontWeight: 700,
                              color: '#0F172A',
                            }}
                          >
                            Presentation.pptx
                          </div>
                          <div
                            id="popupPitchDeckFileSizeDisplay"
                            style={{ fontSize: '11px', color: '#64748B' }}
                          >
                            3.8 MB • ≤ 12 Slides
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          (window as any).DesktopApp?.removePopupPitchDeck()
                        }
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          background: '#FEE2E2',
                          color: '#DC2626',
                          border: '1px solid #FECDD3',
                          fontSize: '15px',
                          cursor: 'pointer',
                        }}
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                </div>

                {/* Row 1: Title & Tagline */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
                    marginBottom: '12px',
                  }}
                >
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyTitle"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Startup Project Name *
                    </label>
                    <input
                      type="text"
                      id="popupApplyTitle"
                      name="title"
                      className="form-input"
                      placeholder="e.g. LayerFlow"
                      required
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyTagline"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Short Tagline *
                    </label>
                    <input
                      type="text"
                      id="popupApplyTagline"
                      name="tagline"
                      className="form-input"
                      placeholder="e.g. AI workflow automation for teams"
                      required
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>
                </div>

                {/* Row 2: Department & Team Size */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
                    marginBottom: '12px',
                  }}
                >
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyDepartment"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Department *
                    </label>
                    <select
                      id="popupApplyDepartment"
                      name="department"
                      className="form-select"
                      defaultValue=""
                      onChange={(e) =>
                        (window as any).DesktopApp?.syncPopupDeptToMembers(
                          e.currentTarget.value
                        )
                      }
                      required
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    >
                      <option value="" disabled>
                        Select
                      </option>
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
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyTeamSize"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Team Size *
                    </label>
                    <select
                      id="popupApplyTeamSize"
                      name="team_size"
                      className="form-select"
                      defaultValue="1"
                      onChange={(e) =>
                        (window as any).DesktopApp?.renderPopupTeamMembers(
                          e.currentTarget.value
                        )
                      }
                      required
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    >
                      <option value="1">1 Member (Solo Lead)</option>
                      <option value="2">2 Members</option>
                      <option value="3">3 Members</option>
                      <option value="4">4 Members</option>
                    </select>
                  </div>
                </div>

                {/* Dynamic Team Members Details Section */}
                <div
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '14px',
                    marginBottom: '14px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                    }}
                  >
                    <label
                      className="form-label"
                      style={{
                        margin: 0,
                        fontSize: '12.5px',
                        fontWeight: 700,
                        color: '#0F172A',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#7B1113"
                        strokeWidth="2.2"
                      >
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                      </svg>
                      <span>Team Members Details</span>
                    </label>
                    <span
                      id="popupApplyTeamMembersBadge"
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#7B1113',
                        background: '#FDF2F2',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        border: '1px solid #FECDD3',
                      }}
                    >
                      1 Member (Solo Lead)
                    </span>
                  </div>
                  <div
                    id="popupApplyTeamMembersList"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    {/* Rendered dynamically */}
                  </div>
                </div>

                {/* Row 3: Mentor & Category */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
                    marginBottom: '12px',
                  }}
                >
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyMentor"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Faculty Mentor
                    </label>
                    <select
                      id="popupApplyMentor"
                      name="mentor_name"
                      className="form-select"
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    >
                      <option value="">No Mentor Selected</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyCategory"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Category / Project Type
                    </label>
                    <select
                      id="popupApplyCategory"
                      name="category"
                      className="form-select"
                      onChange={(e) =>
                        (window as any).DesktopApp?.togglePopupOtherCategory(
                          e.currentTarget.value
                        )
                      }
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    >
                      <option value="AI / Productivity">
                        AI / Productivity
                      </option>
                      <option value="AI / Healthcare">AI / Healthcare</option>
                      <option value="Campus Tech">Campus Tech</option>
                      <option value="FinTech">FinTech</option>
                      <option value="CleanTech / IoT">CleanTech / IoT</option>
                      <option value="EdTech">EdTech</option>
                      <option value="Software">Software</option>
                      <option value="Hardware / Embedded">
                        Hardware / Embedded
                      </option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Select Class Teacher & Project Friday Week */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
                    marginBottom: '12px',
                  }}
                >
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyClassTeacher"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Select Class Teacher
                    </label>
                    <select
                      id="popupApplyClassTeacher"
                      name="class_teacher"
                      className="form-select"
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    >
                      <option value="">No Class Teacher Selected</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="popupApplyProjectFridayWeek"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Project Friday Week
                    </label>
                    <input
                      type="number"
                      id="popupApplyProjectFridayWeek"
                      name="project_friday_week"
                      className="form-input"
                      min={1}
                      max={53}
                      placeholder="e.g. 50"
                      style={{
                        fontSize: '12.5px',
                        height: '38px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>
                </div>

                {/* Other Category */}
                <div
                  className="form-group"
                  id="popupApplyOtherCategoryGroup"
                  style={{
                    display: 'none',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    marginBottom: '12px',
                  }}
                >
                  <label
                    className="form-label"
                    htmlFor="popupApplyOtherCategory"
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#334155',
                    }}
                  >
                    Specify Category *
                  </label>
                  <input
                    type="text"
                    id="popupApplyOtherCategory"
                    name="other_category"
                    className="form-input"
                    placeholder="e.g. Agritech, CyberSecurity"
                    style={{ fontSize: '12px', height: '36px' }}
                  />
                </div>

                {/* Description */}
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label
                    className="form-label"
                    htmlFor="popupApplyDescription"
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    Idea Overview &amp; Problem Statement
                  </label>
                  <textarea
                    id="popupApplyDescription"
                    name="description"
                    className="form-textarea"
                    rows={3}
                    placeholder="Describe the problem, innovative solution, and target market..."
                    style={{ fontSize: '12.5px', borderRadius: '8px' }}
                  ></textarea>
                </div>

                {/* Links: GitHub & Live Demo */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      GitHub Link (Optional)
                    </label>
                    <input
                      type="url"
                      id="popupApplyGithubUrl"
                      name="github_url"
                      className="form-input"
                      placeholder="https://github.com/..."
                      style={{
                        fontSize: '12px',
                        height: '36px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label
                      className="form-label"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Live Demo URL (Optional)
                    </label>
                    <input
                      type="url"
                      id="popupApplyDemoUrl"
                      name="demo_url"
                      className="form-input"
                      placeholder="https://..."
                      style={{
                        fontSize: '12px',
                        height: '36px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* SECTION 2: Generate Link & Share (Imported from registration_link_sheet) */}
            <div id="popupRegistrationLinkSection" style={{ display: 'none' }}>
              <div
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '14px',
                  marginBottom: '14px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                    }}
                  >
                    <span
                      id="popupLinkStatusDot"
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#10B981',
                        display: 'inline-block',
                      }}
                    ></span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        color: '#475569',
                        textTransform: 'uppercase',
                      }}
                    >
                      Student Portal Link
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <button
                      type="button"
                      id="popupBtnStatusActive"
                      onClick={() =>
                        (window as any).DesktopApp?.setPopupLinkStatus(true)
                      }
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#15803D',
                        background: '#DCFCE7',
                        border: '1px solid #86EFAC',
                        padding: '2px 10px',
                        borderRadius: '9999px',
                        cursor: 'pointer',
                      }}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      id="popupBtnStatusPause"
                      onClick={() =>
                        (window as any).DesktopApp?.setPopupLinkStatus(false)
                      }
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#64748B',
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        padding: '2px 10px',
                        borderRadius: '9999px',
                        cursor: 'pointer',
                      }}
                    >
                      Pause
                    </button>
                  </div>
                </div>

                <div
                  id="popupActiveCampaignTitle"
                  style={{
                    fontSize: '14px',
                    fontWeight: 800,
                    color: '#0F172A',
                    marginBottom: '3px',
                  }}
                >
                  IIBC Incubation Cohort 2024-25 Registration
                </div>
                <div
                  id="popupActiveCampaignDesc"
                  style={{
                    fontSize: '11.5px',
                    color: '#64748B',
                    marginBottom: '10px',
                  }}
                >
                  Share this link directly with students to collect startup ideas
                </div>

                {/* URL Box */}
                <div
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '10px',
                  }}
                >
                  <input
                    type="text"
                    id="popupRegistrationUrlInput"
                    readOnly
                    defaultValue="http://localhost:8080/register"
                    style={{
                      flex: 1,
                      border: 'none',
                      background: 'transparent',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#1E293B',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    id="popupBtnCopyRegLink"
                    onClick={() =>
                      (window as any).DesktopApp?.copyPopupRegistrationLink()
                    }
                    style={{
                      background: '#7B1113',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '5px 12px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <span id="popupCopyBtnText">Copy Link</span>
                  </button>
                </div>

                {/* Share Buttons */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 10px',
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    marginBottom: '12px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#475569',
                    }}
                  >
                    Share link via:
                  </span>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        (window as any).DesktopApp?.shareRegistration(
                          'whatsapp'
                        )
                      }
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        background: '#25D366',
                        color: '#FFFFFF',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.043.073.043.419-.101.824z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        (window as any).DesktopApp?.shareRegistration('email')
                      }
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        background: '#7B1113',
                        color: '#FFFFFF',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                        <polyline points="22,6 12,13 2,6"></polyline>
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        (window as any).DesktopApp?.shareRegistration('native')
                      }
                      title="More Share Options"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        background: '#F1F5F9',
                        color: '#475569',
                        border: '1px solid #CBD5E1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="18" cy="5" r="3"></circle>
                        <circle cx="6" cy="12" r="3"></circle>
                        <circle cx="18" cy="19" r="3"></circle>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Action Buttons: Preview Form & View Submissions */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8px',
                  }}
                >
                  <a
                    id="popupBtnPreviewForm"
                    href="/register?preview=1"
                    target="_blank"
                    style={{
                      height: '38px',
                      fontSize: '12px',
                      fontWeight: 700,
                      justifyContent: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                      borderRadius: '8px',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      color: '#1E293B',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#7B1113"
                      strokeWidth="2"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                      <polyline points="15 3 21 3 21 9"></polyline>
                      <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                    <span>Preview Form ↗</span>
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      (window as any).DesktopApp?.viewLinkSubmissions()
                    }
                    id="popupBtnSubmissionsCount"
                    style={{
                      height: '38px',
                      fontSize: '12px',
                      fontWeight: 700,
                      justifyContent: 'center',
                      gap: '6px',
                      borderRadius: '8px',
                      background: '#7B1113',
                      color: '#FFFFFF',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                    <span id="popupBtnSubmissionsCountLabel">
                      View Submissions (0)
                    </span>
                  </button>
                </div>
              </div>

              {/* Header Row: Registration Link Settings & + Create New Campaign (Image Reference) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                }}
              >
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 800,
                    color: '#0F172A',
                  }}
                >
                  Registration Link Settings
                </span>
                <button
                  type="button"
                  onClick={() =>
                    (window as any).DesktopApp?.toggleNewCampaignForm()
                  }
                  id="popupBtnToggleNewCampaign"
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#7B1113',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  + Create New Campaign
                </button>
              </div>

              {/* Registration Link Settings Card (Matching User's Uploaded Screenshot Exactly) */}
              <form
                id="desktopCampaignConfigForm"
                onSubmit={(e) =>
                  (window as any).DesktopApp?.handleSaveCampaignConfig(e)
                }
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  padding: '16px',
                }}
              >
                <input type="hidden" id="popupConfigLinkId" defaultValue="" />

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label
                    className="form-label"
                    htmlFor="popupConfigTitle"
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    Campaign / Form Title *
                  </label>
                  <input
                    type="text"
                    id="popupConfigTitle"
                    className="form-input"
                    placeholder="e.g. Winter Innovation Grant 2026 (Updated)"
                    required
                    style={{
                      fontSize: '12.5px',
                      height: '38px',
                      borderRadius: '8px',
                    }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label
                    className="form-label"
                    htmlFor="popupConfigInstructions"
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    Instructions for Students
                  </label>
                  <textarea
                    id="popupConfigInstructions"
                    className="form-textarea"
                    rows={2}
                    placeholder="Updated instructions: PPT required."
                    style={{ fontSize: '12.5px', borderRadius: '8px' }}
                  ></textarea>
                </div>

                {/* Submission Deadline with Custom Calendar & Time Picker */}
                <div
                  className="form-group"
                  style={{ position: 'relative', marginBottom: '12px' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '5px',
                    }}
                  >
                    <label
                      className="form-label"
                      style={{
                        margin: 0,
                        fontSize: '12.5px',
                        fontWeight: 700,
                        color: '#0F172A',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#64748B"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect
                          x="3"
                          y="4"
                          width="18"
                          height="18"
                          rx="2"
                          ry="2"
                        ></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                      <span>Submission Deadline</span>
                    </label>
                    <button
                      type="button"
                      onClick={(e) =>
                        (window as any).DesktopApp?.clearDeadline(e)
                      }
                      id="popupBtnClearDeadline"
                      style={{
                        display: 'none',
                        background: 'none',
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#EF4444',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      Clear (Open)
                    </button>
                  </div>

                  {/* Custom Trigger Display Box */}
                  <div
                    id="popupCustomDeadlineTrigger"
                    onClick={(e) =>
                      (window as any).DesktopApp?.toggleDeadlinePicker(e)
                    }
                    style={{
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      userSelect: 'none',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        minWidth: 0,
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#64748B"
                        strokeWidth="2"
                        style={{ flexShrink: 0 }}
                      >
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                      </svg>
                      <span
                        id="popupDeadlineDisplayText"
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#1E293B',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        No deadline set (Open)
                      </span>
                    </div>
                    <svg
                      id="popupDeadlineChevron"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2.5"
                      style={{ transition: 'transform 0.2s' }}
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </div>

                  {/* Hidden input storing ISO datetime string */}
                  <input
                    type="hidden"
                    id="popupConfigDeadline"
                    defaultValue=""
                  />

                  {/* Custom Popover Calendar & Time Picker Dropdown */}
                  <div
                    id="popupDatePickerDropdown"
                    style={{
                      display: 'none',
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: 'calc(100% + 6px)',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '14px',
                      padding: '14px',
                      boxShadow:
                        '0 10px 25px -5px rgba(15, 23, 42, 0.15), 0 8px 10px -6px rgba(15, 23, 42, 0.05)',
                      zIndex: 1060,
                    }}
                  >
                    {/* Quick Presets */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '4px',
                        marginBottom: '12px',
                        paddingBottom: '10px',
                        borderBottom: '1px solid #F1F5F9',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#64748B',
                          textTransform: 'uppercase',
                        }}
                      >
                        Presets:
                      </span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.applyDeadlinePreset(7)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #CBD5E1',
                            color: '#475569',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2.5px 7px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          +7 Days
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.applyDeadlinePreset(15)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #CBD5E1',
                            color: '#475569',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2.5px 7px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          +15 Days
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.applyDeadlinePreset(30)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #CBD5E1',
                            color: '#475569',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2.5px 7px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          +30 Days
                        </button>
                        <button
                          type="button"
                          onClick={(e) =>
                            (window as any).DesktopApp?.clearDeadline(e)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #E2E8F0',
                            color: '#64748B',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2.5px 7px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          Open
                        </button>
                      </div>
                    </div>

                    {/* Month Navigation Header */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '10px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          (window as any).DesktopApp?.navigateCalendarMonth(-1)
                        }
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '7px',
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          color: '#1E293B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                      </button>
                      <span
                        id="popupCalendarMonthLabel"
                        style={{
                          fontSize: '13px',
                          fontWeight: 800,
                          color: '#0F172A',
                        }}
                      >
                        January 2027
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          (window as any).DesktopApp?.navigateCalendarMonth(1)
                        }
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '7px',
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          color: '#1E293B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                      </button>
                    </div>

                    {/* Weekdays Header */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        textAlign: 'center',
                        marginBottom: '6px',
                      }}
                    >
                      {['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].map((d) => (
                        <span
                          key={d}
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            color: '#94A3B8',
                          }}
                        >
                          {d}
                        </span>
                      ))}
                    </div>

                    {/* Days Grid (Rendered dynamically) */}
                    <div
                      id="popupCalendarDaysGrid"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        gap: '3px',
                        marginBottom: '12px',
                      }}
                    ></div>

                    {/* Time Selector Row */}
                    <div
                      style={{
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        padding: '10px',
                        marginBottom: '10px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '6px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#475569',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#7B1113"
                            strokeWidth="2"
                          >
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          <span>Time of Deadline:</span>
                        </span>
                        <div style={{ display: 'flex', gap: '3px' }}>
                          <button
                            type="button"
                            onClick={() =>
                              (window as any).DesktopApp?.setQuickTime(23, 59)
                            }
                            style={{
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              color: '#475569',
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: '5px',
                              cursor: 'pointer',
                            }}
                          >
                            11:59 PM
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              (window as any).DesktopApp?.setQuickTime(17, 0)
                            }
                            style={{
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              color: '#475569',
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: '5px',
                              cursor: 'pointer',
                            }}
                          >
                            05:00 PM
                          </button>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                      >
                        <select
                          id="popupCalHourSelect"
                          onChange={() =>
                            (window as any).DesktopApp?.handleTimeChange()
                          }
                          style={{
                            padding: '5px 8px',
                            borderRadius: '7px',
                            border: '1px solid #CBD5E1',
                            fontSize: '13px',
                            fontWeight: 700,
                            background: '#FFFFFF',
                            color: '#0F172A',
                            outline: 'none',
                          }}
                        >
                          {[
                            '01',
                            '02',
                            '03',
                            '04',
                            '05',
                            '06',
                            '07',
                            '08',
                            '09',
                            '10',
                            '11',
                            '12',
                          ].map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                        <span style={{ fontWeight: 800, color: '#64748B' }}>
                          :
                        </span>
                        <select
                          id="popupCalMinuteSelect"
                          onChange={() =>
                            (window as any).DesktopApp?.handleTimeChange()
                          }
                          style={{
                            padding: '5px 8px',
                            borderRadius: '7px',
                            border: '1px solid #CBD5E1',
                            fontSize: '13px',
                            fontWeight: 700,
                            background: '#FFFFFF',
                            color: '#0F172A',
                            outline: 'none',
                          }}
                        >
                          {['00', '15', '30', '45', '49', '59'].map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        <div
                          style={{
                            display: 'flex',
                            border: '1px solid #CBD5E1',
                            borderRadius: '7px',
                            overflow: 'hidden',
                            background: '#FFFFFF',
                          }}
                        >
                          <button
                            type="button"
                            id="popupCalAmBtn"
                            onClick={() =>
                              (window as any).DesktopApp?.setAmPm('AM')
                            }
                            style={{
                              padding: '5px 8px',
                              border: 'none',
                              fontSize: '11px',
                              fontWeight: 800,
                              cursor: 'pointer',
                              background: '#7B1113',
                              color: '#FFFFFF',
                            }}
                          >
                            AM
                          </button>
                          <button
                            type="button"
                            id="popupCalPmBtn"
                            onClick={() =>
                              (window as any).DesktopApp?.setAmPm('PM')
                            }
                            style={{
                              padding: '5px 8px',
                              border: 'none',
                              fontSize: '11px',
                              fontWeight: 800,
                              cursor: 'pointer',
                              background: '#FFFFFF',
                              color: '#64748B',
                            }}
                          >
                            PM
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Popover Actions */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() =>
                          (window as any).DesktopApp?.closeDeadlinePicker()
                        }
                        style={{
                          flex: 1,
                          height: '34px',
                          borderRadius: '8px',
                          background: '#7B1113',
                          color: '#FFFFFF',
                          border: 'none',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                        }}
                      >
                        <span>Set Deadline ✓</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label
                    className="form-label"
                    htmlFor="popupConfigMaxSub"
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    Max Submissions
                  </label>
                  <input
                    type="number"
                    id="popupConfigMaxSub"
                    className="form-input"
                    placeholder="Optional (e.g. 50)"
                    min="1"
                    style={{
                      fontSize: '12.5px',
                      height: '38px',
                      borderRadius: '8px',
                    }}
                  />
                </div>

                <input type="hidden" id="popupConfigStatus" defaultValue="1" />

                <button
                  type="submit"
                  id="popupBtnSaveCampaign"
                  className="btn-action-primary"
                  style={{
                    width: '100%',
                    height: '42px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    background: '#7B1113',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(123, 17, 19, 0.25)',
                  }}
                >
                  Save Link Settings
                </button>
              </form>
            </div>
          </div>

          {/* Modal Footer (From components fu-footer) */}
          <footer
            className="fu-footer"
            id="desktopPopupFooter"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() => (window as any).DesktopApp?.closeApplyPopup()}
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
                boxSizing: 'border-box',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopPopupApplyForm"
              id="popupBtnSubmitApply"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(123, 17, 19, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
                boxSizing: 'border-box',
              }}
            >
              <span
                id="popupBtnSubmitText"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                Submit Application
              </span>
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 1. DESKTOP ADD COMMENT POPUP MODAL                                         */}
      {/* ========================================================================== */}
      <div
        id="desktopCommentModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeCommentPopup();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '520px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    border: '1px solid #FECDD3',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                </span>
                <h3>Post Project Comment</h3>
              </div>
              <p className="fu-sub">
                Log review remarks, committee observations, or milestone updates
              </p>
            </div>
          </header>

          <form
            id="desktopCommentForm"
            onSubmit={(e) => (window as any).DesktopApp?.submitComment(e)}
            className="fu-body no-scrollbar"
            style={{ padding: '18px 24px' }}
          >
            <input
              type="hidden"
              id="desktopCommentProjectId"
              defaultValue=""
            />

            {/* Project Badge */}
            <div
              id="desktopCommentProjectBadge"
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: 0,
                }}
              >
                <span
                  id="desktopCommentProjectInitials"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    background: '#7B1113',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  PA
                </span>
                <span
                  id="desktopCommentProjectTitle"
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  Project Title
                </span>
              </div>
              <span
                id="desktopCommentProjectCategory"
                className="card-type-badge badge-tour"
                style={{
                  fontSize: '9.5px',
                  padding: '2px 6px',
                  borderRadius: '4px',
                }}
              >
                STARTUP
              </span>
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label
                className="form-label"
                htmlFor="desktopCommentTitle"
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0F172A',
                }}
              >
                Comment / Update Title *
              </label>
              <input
                type="text"
                id="desktopCommentTitle"
                className="form-input"
                placeholder="e.g. Committee Pitch Review Feedback"
                required
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="desktopCommentCategory"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  Category
                </label>
                <select
                  id="desktopCommentCategory"
                  className="form-select"
                  defaultValue="Comments"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="Comments">Comments</option>
                  <option value="Approvals">Approvals</option>
                  <option value="Changes">Changes</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="desktopCommentIcon"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  Icon &amp; Color
                </label>
                <select
                  id="desktopCommentIcon"
                  className="form-select"
                  defaultValue="users|blue"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="check|green">Checkmark (Approved)</option>
                  <option value="users|blue">Team / Review (Blue)</option>
                  <option value="mentor|purple">Faculty Mentor (Purple)</option>
                  <option value="refresh|amber">Corrections (Amber)</option>
                  <option value="crown|indigo">Founder Review (Indigo)</option>
                </select>
              </div>
            </div>

            {/* Quick Presets */}
            <div style={{ marginBottom: '12px' }}>
              <label
                className="form-label"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#64748B',
                  textTransform: 'uppercase',
                }}
              >
                Quick Presets:
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() =>
                    (window as any).DesktopApp?.setCommentPreset(
                      'Reviewed & Cleared for Pitch Presentation'
                    )
                  }
                  style={{
                    background: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    color: '#334155',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Cleared for Pitch
                </button>
                <button
                  type="button"
                  onClick={() =>
                    (window as any).DesktopApp?.setCommentPreset(
                      'Pitch Deck Presentation Compliant (≤12 slides)'
                    )
                  }
                  style={{
                    background: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    color: '#334155',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Deck Compliant
                </button>
                <button
                  type="button"
                  onClick={() =>
                    (window as any).DesktopApp?.setCommentPreset(
                      'Needs Revision in Business Model & GTM Strategy'
                    )
                  }
                  style={{
                    background: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    color: '#334155',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Needs Revision
                </button>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '8px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '4px',
                }}
              >
                <label
                  className="form-label"
                  htmlFor="desktopCommentDesc"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                    marginBottom: 0,
                  }}
                >
                  Remarks &amp; Evaluation Notes
                </label>
                <div
                  className="voice-note-ctrl"
                  data-target="desktopCommentDesc"
                >
                  <select
                    className="voice-lang-select"
                    title="Voice Language"
                    aria-label="Voice Language"
                  >
                    <option value="en">EN</option>
                    <option value="hi">HI</option>
                  </select>
                  <button
                    type="button"
                    className="btn-voice-mic"
                    title="Voice to text"
                    aria-label="Voice to text"
                  >
                    <svg
                      className="mic-icon-idle"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                      <line x1="12" y1="19" x2="12" y2="23"></line>
                      <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                    <span className="voice-btn-label">Voice</span>
                  </button>
                </div>
              </div>
              <textarea
                id="desktopCommentDesc"
                className="form-textarea"
                rows={3}
                placeholder="Provide context, committee observations, or next action items..."
                style={{ fontSize: '12.5px', borderRadius: '8px' }}
              ></textarea>
              <div
                className="voice-status-feedback"
                id="desktopCommentDesc-voice-status"
                style={{ display: 'none' }}
              ></div>
            </div>
          </form>

          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() => (window as any).DesktopApp?.closeCommentPopup()}
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopCommentForm"
              id="desktopBtnSubmitComment"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(123, 17, 19, 0.25)',
              }}
            >
              Post Comment
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 2. DESKTOP ASSIGN MENTOR POPUP MODAL                                       */}
      {/* ========================================================================== */}
      <div
        id="desktopAssignMentorModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeAssignMentorPopup();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '520px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    border: '1px solid #FECDD3',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="8.5" cy="7" r="4"></circle>
                    <polyline points="17 11 19 13 23 9"></polyline>
                  </svg>
                </span>
                <h3>Assign Project Mentor</h3>
              </div>
              <p className="fu-sub">
                Connect startup project with faculty or industry specialist
              </p>
            </div>
          </header>

          <form
            id="desktopAssignMentorForm"
            onSubmit={(e) => (window as any).DesktopApp?.submitAssignMentor(e)}
            className="fu-body no-scrollbar"
            style={{ padding: '18px 24px' }}
          >
            <input
              type="hidden"
              id="desktopAssignMentorProjectId"
              defaultValue=""
            />

            {/* Project Badge */}
            <div
              style={{
                background: '#FDF2F2',
                border: '1px solid #FECDD3',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: 0,
                }}
              >
                <span
                  id="desktopAssignMentorProjectInitials"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    background: '#7B1113',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  EA
                </span>
                <div>
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      color: '#7B1113',
                      textTransform: 'uppercase',
                    }}
                  >
                    Assigning Mentor To
                  </div>
                  <div
                    id="desktopAssignMentorProjectTitle"
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    EcoCharge AI
                  </div>
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '12px', position: 'relative' }}>
              <label
                className="form-label"
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0F172A',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Choose Mentor(s) *
              </label>
              <input type="hidden" id="desktopMentorSelect" defaultValue="" />
              <button
                type="button"
                id="desktopMentorDropdownBtn"
                onClick={() => (window as any).DesktopApp?.toggleAssignMentorDropdown()}
                style={{
                  width: '100%',
                  minHeight: '42px',
                  padding: '6px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span id="desktopMentorSelectedLabel" style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Select faculty mentor(s)...
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.5"><polyline points="6 9 12 15 18 9" /></svg>
              </button>
              <div
                id="desktopMentorDropdownMenu"
                style={{
                  display: 'none',
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 'calc(100% + 4px)',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '12px',
                  boxShadow: '0 14px 30px rgba(15, 23, 42, 0.16)',
                  zIndex: 1200,
                  padding: '6px',
                }}
              >
                {/* Populated dynamically with profile photos + checkboxes */}
              </div>
              <div id="desktopMentorSelectedPills" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}></div>
            </div>

            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label
                className="form-label"
                htmlFor="desktopMentorNotes"
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0F172A',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Mentorship Objectives &amp; Brief
              </label>
              <textarea
                id="desktopMentorNotes"
                className="form-textarea"
                rows={3}
                placeholder="Specific deliverables, milestones, or targets for the mentor(s)..."
                style={{ fontSize: '12.5px', borderRadius: '8px' }}
              ></textarea>
            </div>
          </form>

          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() =>
                (window as any).DesktopApp?.closeAssignMentorPopup()
              }
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopAssignMentorForm"
              id="desktopBtnSubmitAssignMentor"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(123, 17, 19, 0.25)',
              }}
            >
              Assign Mentor
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 3. DESKTOP UPDATE STAGE POPUP MODAL                                        */}
      {/* ========================================================================== */}
      <div
        id="desktopUpdateStageModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeUpdateStagePopup();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '520px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    border: '1px solid #FECDD3',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                  </svg>
                </span>
                <h3>Update Incubation Stage</h3>
              </div>
              <p className="fu-sub">
                Move project across incubation milestones and evaluation phases
              </p>
            </div>
          </header>

          <form
            id="desktopUpdateStageForm"
            onSubmit={(e) => (window as any).DesktopApp?.submitUpdateStage(e)}
            className="fu-body no-scrollbar"
            style={{ padding: '18px 24px' }}
          >
            <input
              type="hidden"
              id="desktopUpdateStageProjectId"
              defaultValue=""
            />
            <input
              type="hidden"
              id="desktopUpdateStageSelectedValue"
              defaultValue="Approved"
            />

            {/* Project Current Stage Banner */}
            <div
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: 0,
                }}
              >
                <span
                  id="desktopUpdateStageProjectInitials"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    background: '#7B1113',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  EA
                </span>
                <span
                  id="desktopUpdateStageProjectTitle"
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  EcoCharge AI
                </span>
              </div>
              <div>
                <span style={{ fontSize: '10.5px', color: '#64748B' }}>
                  Current:
                </span>
                <span
                  id="desktopUpdateStageCurrentPill"
                  className="status-pill status-approved"
                  style={{
                    fontSize: '11px',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    fontWeight: 700,
                    marginLeft: '4px',
                  }}
                >
                  Approved
                </span>
              </div>
            </div>

            {/* Select Target Stage Grid */}
            <div style={{ marginBottom: '14px' }}>
              <label
                className="form-label"
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0F172A',
                  marginBottom: '6px',
                }}
              >
                Select New Stage *
              </label>
              <div
                id="desktopStageOptionsGrid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                }}
              >
                {[
                  {
                    stage: 'Re-Evaluation',
                    color: '#F59E0B',
                    label: 'Re-Evaluation',
                    active: true,
                  },
                  {
                    stage: 'Project Friday Presentation',
                    color: '#8B5CF6',
                    label: 'Project Friday Presentation',
                    active: false,
                  },
                  {
                    stage: 'Rejected',
                    color: '#EF4444',
                    label: 'Rejected',
                    active: false,
                  },
                ].map((opt) => (
                  <button
                    key={opt.stage}
                    type="button"
                    className={`desktop-stage-option ${
                      opt.active ? 'active' : ''
                    }`}
                    data-stage={opt.stage}
                    onClick={() =>
                      (window as any).DesktopApp?.pickStageOption(opt.stage)
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: opt.active
                        ? '1.5px solid #7B1113'
                        : '1.5px solid #CBD5E1',
                      background: opt.active ? '#FDF2F2' : '#FFFFFF',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: opt.color,
                      }}
                    ></span>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: opt.active ? '#7B1113' : '#1E293B',
                      }}
                    >
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '8px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '4px',
                }}
              >
                <label
                  className="form-label"
                  htmlFor="desktopStageRemarkInput"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                    marginBottom: 0,
                  }}
                >
                  Decision Remark / Milestone Note
                </label>
                <div
                  className="voice-note-ctrl"
                  data-target="desktopStageRemarkInput"
                >
                  <select
                    className="voice-lang-select"
                    title="Voice Language"
                    aria-label="Voice Language"
                  >
                    <option value="en">EN</option>
                    <option value="hi">HI</option>
                  </select>
                  <button
                    type="button"
                    className="btn-voice-mic"
                    title="Voice to text"
                    aria-label="Voice to text"
                  >
                    <svg
                      className="mic-icon-idle"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                      <line x1="12" y1="19" x2="12" y2="23"></line>
                      <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                    <span className="voice-btn-label">Voice</span>
                  </button>
                </div>
              </div>
              <input
                type="text"
                id="desktopStageRemarkInput"
                className="form-input"
                placeholder="e.g. Cleared by Committee & Director for Lab Prototyping"
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
              <div
                className="voice-status-feedback"
                id="desktopStageRemarkInput-voice-status"
                style={{ display: 'none' }}
              ></div>
            </div>
          </form>

          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() =>
                (window as any).DesktopApp?.closeUpdateStagePopup()
              }
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopUpdateStageForm"
              id="desktopBtnSubmitUpdateStage"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(123, 17, 19, 0.25)',
              }}
            >
              Confirm Stage
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 4. DESKTOP ARCHIVE PROJECT CONFIRMATION MODAL                              */}
      {/* ========================================================================== */}
      <div
        id="desktopArchiveModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeArchivePopup();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '460px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FEE2E2',
                    color: '#DC2626',
                    border: '1px solid #FECDD3',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="21 8 21 21 3 21 3 8"></polyline>
                    <rect x="1" y="3" width="22" height="5"></rect>
                    <line x1="10" y1="12" x2="14" y2="12"></line>
                  </svg>
                </span>
                <h3 id="desktopArchiveModalTitle">Archive Project</h3>
              </div>
              <p className="fu-sub" id="desktopArchiveModalSub">
                Remove project from active directory listings
              </p>
            </div>
          </header>

          <div
            className="fu-body no-scrollbar"
            style={{ padding: '18px 24px' }}
          >
            <input
              type="hidden"
              id="desktopArchiveProjectId"
              defaultValue=""
            />
            <input
              type="hidden"
              id="desktopArchiveIsArchived"
              defaultValue="0"
            />

            <div
              style={{
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '14px',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
              }}
            >
              <span style={{ fontSize: '16px', lineHeight: 1 }}>⚠️</span>
              <div
                style={{
                  fontSize: '12.5px',
                  color: '#92400E',
                  lineHeight: 1.45,
                }}
              >
                <span id="desktopArchiveConfirmText">
                  Are you sure you want to archive this startup project? It will
                  be moved to the Archived view and hidden from active lists.
                </span>
              </div>
            </div>

            <div
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <span
                id="desktopArchiveProjectInitials"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#F1F5F9',
                  color: '#475569',
                  fontWeight: 800,
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #E2E8F0',
                  flexShrink: 0,
                }}
              >
                EA
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  id="desktopArchiveProjectTitle"
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  EcoCharge AI
                </div>
                <div
                  id="desktopArchiveProjectLead"
                  style={{ fontSize: '11.5px', color: '#64748B' }}
                >
                  Lead: Aditya Kashyap
                </div>
              </div>
            </div>
          </div>

          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() => (window as any).DesktopApp?.closeArchivePopup()}
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              id="desktopBtnConfirmArchive"
              onClick={() => (window as any).DesktopApp?.confirmArchive()}
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#DC2626',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(220, 38, 38, 0.25)',
              }}
            >
              Archive Project
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 5. DESKTOP SCHEDULE MEETING POPUP MODAL (Batch / Single)                   */}
      {/* ========================================================================== */}
      <div
        id="desktopScheduleMeetingModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeScheduleMeetingPopup();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '520px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    border: '1px solid #FECDD3',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <rect
                      x="3"
                      y="4"
                      width="18"
                      height="18"
                      rx="2"
                      ry="2"
                    ></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                </span>
                <h3>Schedule Meeting</h3>
              </div>
              <p className="fu-sub">
                Assign pitch review, mentorship session, or progress check-in
              </p>
            </div>
          </header>

          <form
            id="desktopScheduleMeetingForm"
            onSubmit={(e) =>
              (window as any).DesktopApp?.submitScheduleMeeting(e)
            }
            className="fu-body no-scrollbar"
            style={{ padding: '18px 24px' }}
          >
            <input
              type="hidden"
              id="desktopScheduleMeetingProjectIds"
              defaultValue=""
            />

            <div
              style={{
                background: '#FDF2F2',
                border: '1px solid #FECDD3',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  background: '#7B1113',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '13px',
                  flexShrink: 0,
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
              </div>
              <div>
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    color: '#7B1113',
                    textTransform: 'uppercase',
                  }}
                >
                  Selected Project(s)
                </div>
                <div
                  id="desktopScheduleMeetingProjectName"
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  Startup Project
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label
                className="form-label"
                htmlFor="desktopScheduleMeetingType"
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0F172A',
                }}
              >
                Meeting Type *
              </label>
              <select
                id="desktopScheduleMeetingType"
                className="form-select"
                required
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              >
                <option value="Pitch Session & Committee Review">
                  Pitch Session &amp; Committee Review
                </option>
                <option value="Mentorship & Guidance Session">
                  Mentorship &amp; Guidance Session
                </option>
                <option value="Technical Architecture Review">
                  Technical Architecture Review
                </option>
                <option value="Quarterly Incubation Milestone Review">
                  Quarterly Incubation Milestone Review
                </option>
                <option value="Grant & Seed Funding Evaluation">
                  Grant &amp; Seed Funding Evaluation
                </option>
              </select>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="desktopScheduleMeetingDate"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  Date *
                </label>
                <input
                  type="date"
                  id="desktopScheduleMeetingDate"
                  className="form-input"
                  required
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="desktopScheduleMeetingTime"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  Time *
                </label>
                <input
                  type="time"
                  id="desktopScheduleMeetingTime"
                  className="form-input"
                  defaultValue="11:00"
                  required
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="desktopScheduleMeetingVenue"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  Venue / Mode *
                </label>
                <select
                  id="desktopScheduleMeetingVenue"
                  className="form-select"
                  required
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="Incubation Boardroom A (Main Campus)">
                    Incubation Boardroom A
                  </option>
                  <option value="Innovation Hub Demo Hall (B-Wing)">
                    Innovation Hub Demo Hall
                  </option>
                  <option value="Faculty Advisory Lounge">
                    Faculty Advisory Lounge
                  </option>
                  <option value="Virtual Google Meet / Zoom">
                    Virtual Google Meet / Zoom
                  </option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="desktopScheduleMeetingAttendees"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  Reviewers &amp; Attendees
                </label>
                <select
                  id="desktopScheduleMeetingAttendees"
                  className="form-select"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="IIBC Review Committee & Head">
                    IIBC Review Committee
                  </option>
                  <option value="Faculty Mentorship Board">
                    Faculty Mentorship Board
                  </option>
                  <option value="Industry Advisory Panel">
                    Industry Advisory Panel
                  </option>
                  <option value="Student Core Team & Mentors">
                    Student Core Team &amp; Mentors
                  </option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '8px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '4px',
                }}
              >
                <label
                  className="form-label"
                  htmlFor="desktopScheduleMeetingNotes"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                    marginBottom: 0,
                  }}
                >
                  Agenda / Notes
                </label>
                <div
                  className="voice-note-ctrl"
                  data-target="desktopScheduleMeetingNotes"
                >
                  <select
                    className="voice-lang-select"
                    title="Voice Language"
                    aria-label="Voice Language"
                  >
                    <option value="en">EN</option>
                    <option value="hi">HI</option>
                  </select>
                  <button
                    type="button"
                    className="btn-voice-mic"
                    title="Voice to text"
                    aria-label="Voice to text"
                  >
                    <svg
                      className="mic-icon-idle"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                      <line x1="12" y1="19" x2="12" y2="23"></line>
                      <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                    <span className="voice-btn-label">Voice</span>
                  </button>
                </div>
              </div>
              <textarea
                id="desktopScheduleMeetingNotes"
                className="form-textarea"
                rows={2}
                placeholder="Key agenda items, rubric evaluation focus, or prototype demo notes..."
                style={{ fontSize: '12.5px', borderRadius: '8px' }}
              ></textarea>
              <div
                className="voice-status-feedback"
                id="desktopScheduleMeetingNotes-voice-status"
                style={{ display: 'none' }}
              ></div>
            </div>
          </form>

          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() =>
                (window as any).DesktopApp?.closeScheduleMeetingPopup()
              }
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopScheduleMeetingForm"
              id="desktopBtnSubmitScheduleMeeting"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(123, 17, 19, 0.25)',
              }}
            >
              Confirm Slot
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 6. DESKTOP PROJECT SUMMARY / DOWNLOAD DETAILS POPUP MODAL                  */}
      {/* ========================================================================== */}
      <div
        id="desktopProjectSummaryModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeProjectSummaryPopup();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '600px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    border: '1px solid #FECDD3',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                </span>
                <h3>Project Details Summary</h3>
              </div>
              <p className="fu-sub">
                Exported CSV &amp; full overview of selected startup portfolios
              </p>
            </div>
          </header>

          <div
            id="desktopProjectSummaryContent"
            className="fu-body no-scrollbar"
            style={{
              padding: '18px 24px',
              maxHeight: '60vh',
              overflowY: 'auto',
            }}
          >
            {/* Populated dynamically */}
          </div>

          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() =>
                (window as any).DesktopApp?.closeProjectSummaryPopup()
              }
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Done
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 7. DESKTOP EDIT OVERVIEW POPUP MODAL                                       */}
      {/* ========================================================================== */}
      <div
        id="desktopEditOverviewModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeEditOverviewModal();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '580px', width: '94%', borderRadius: '18px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header
            className="asg-header fu-header"
            style={{
              padding: '16px 24px',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3>Edit Project Information</h3>
              <p className="fu-sub">
                Update lead, mentor, category, department, stage, team size,
                summary, or links
              </p>
            </div>
          </header>
          <form
            id="desktopEditOverviewForm"
            onSubmit={(e) =>
              (window as any).DesktopApp?.submitEditOverview(e)
            }
            className="fu-body no-scrollbar"
            style={{
              padding: '16px 24px',
              maxHeight: '68vh',
              overflowY: 'auto',
            }}
          >
            <div className="form-group" style={{ marginBottom: '10px', display: isStudentUser ? 'none' : undefined }}>
              <label
                className="form-label"
                style={{ fontSize: '12px', fontWeight: 700 }}
              >
                Project Title *
              </label>
              <input
                type="text"
                id="dtEditTitle"
                className="form-input"
                required={!isStudentUser}
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: '10px', display: isStudentUser ? 'none' : undefined }}>
              <label
                className="form-label"
                style={{ fontSize: '12px', fontWeight: 700 }}
              >
                Short Tagline
              </label>
              <input
                type="text"
                id="dtEditTagline"
                className="form-input"
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Class Teacher
                </label>
                <select
                  id="dtEditClassTeacher"
                  className="form-select"
                  data-searchable="true"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="">-- No Class Teacher --</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Project Lead *
                </label>
                <input
                  type="text"
                  id="dtEditLead"
                  className="form-input"
                  required
                  placeholder="e.g. Gautam Sakelu"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Faculty Mentor
                </label>
                <select
                  id="dtEditMentor"
                  className="form-select"
                  data-searchable="true"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="">-- No Mentor Assigned --</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Category *
                </label>
                <select
                  id="dtEditCategory"
                  className="form-select"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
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
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isStudentUser ? '1fr' : '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Department *
                </label>
                <select
                  id="dtEditDepartment"
                  className="form-select"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="BE">BE</option>
                  <option value="Btech">Btech</option>
                  <option value="BSc Data science">BSc Data science</option>
                  <option value="Bca">Bca</option>
                  <option value="Mca">Mca</option>
                  <option value="Msc">Msc</option>
                  <option value="Hotel Management">Hotel Management</option>
                  <option value="Incubation">Incubation</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0, display: isStudentUser ? 'none' : undefined }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Team Size *
                </label>
                <input
                  type="number"
                  id="dtEditTeamSize"
                  className="form-input"
                  min="1"
                  max="50"
                  required={!isStudentUser}
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: isStudentUser ? 'none' : 'grid',
                gridTemplateColumns: '1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Current Stage *
                </label>
                <select
                  id="dtEditStage"
                  className="form-select"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="Applied">Applied</option>
                  <option value="In Review">In Review</option>
                  <option value="Presentation">Presentation</option>
                  <option value="Approved">Approved</option>
                  <option value="Incubation">Incubation</option>
                </select>
              </div>
            </div>
            <div
              style={{
                display: isStudentUser ? 'none' : 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  GitHub URL
                </label>
                <input
                  type="url"
                  id="dtEditGithub"
                  className="form-input"
                  placeholder="https://github.com/..."
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Live Demo URL
                </label>
                <input
                  type="url"
                  id="dtEditDemo"
                  className="form-input"
                  placeholder="https://..."
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: '4px' }}>
              <label
                className="form-label"
                style={{ fontSize: '12px', fontWeight: 700 }}
              >
                Idea &amp; Overview
              </label>
              <textarea
                id="dtEditDesc"
                className="form-textarea"
                rows={3}
                style={{ fontSize: '12.5px', borderRadius: '8px' }}
              ></textarea>
            </div>
          </form>
          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
            }}
          >
            <button
              type="button"
              onClick={() =>
                (window as any).DesktopApp?.closeEditOverviewModal()
              }
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopEditOverviewForm"
              id="dtBtnSaveOverview"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Save Changes
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 8. DESKTOP ADD TEAM MEMBER POPUP MODAL                                     */}
      {/* ========================================================================== */}
      <div
        id="desktopAddTeamModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeAddTeamModal();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '500px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="asg-header fu-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3>Add Team Member</h3>
              <p className="fu-sub">
                Register a student co-founder or developer to this team
              </p>
            </div>
          </header>
          <form
            id="desktopAddTeamForm"
            onSubmit={(e) =>
              (window as any).DesktopApp?.submitAddTeamMember(e)
            }
            className="fu-body no-scrollbar"
            style={{ padding: '18px 24px' }}
          >
            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label
                className="form-label"
                style={{ fontSize: '12px', fontWeight: 700 }}
              >
                Student Full Name *
              </label>
              <input
                type="text"
                id="dtAddMemberName"
                className="form-input"
                placeholder="e.g. Rohan Kulkarni"
                required
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Role *
                </label>
                <input
                  type="text"
                  id="dtAddMemberRole"
                  className="form-input"
                  placeholder="e.g. Co-Founder / ML Dev"
                  required
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Department
                </label>
                <input
                  type="text"
                  id="dtAddMemberDept"
                  className="form-input"
                  placeholder="e.g. BE (IT)"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Roll No. / URN
                </label>
                <input
                  type="text"
                  id="dtAddMemberRoll"
                  className="form-input"
                  placeholder="e.g. 2022-IT-045"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Phone
                </label>
                <input
                  type="text"
                  id="dtAddMemberPhone"
                  className="form-input"
                  placeholder="+91 ..."
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
          </form>
          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
            }}
          >
            <button
              type="button"
              onClick={() => (window as any).DesktopApp?.closeAddTeamModal()}
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopAddTeamForm"
              id="dtBtnSubmitTeamMember"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Add Member
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 8B. DESKTOP EDIT TEAM MEMBER POPUP MODAL (Imported from Mobile)            */}
      {/* ========================================================================== */}
      <div
        id="desktopEditTeamMemberModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeEditTeamMemberModal();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '540px', width: '94%', borderRadius: '18px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header
            className="asg-header fu-header"
            style={{
              padding: '16px 24px',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3
                style={{
                  fontSize: '16px',
                  fontWeight: 800,
                  color: '#0F172A',
                  margin: 0,
                }}
              >
                Edit Team Member
              </h3>
              <p
                className="fu-sub"
                style={{
                  fontSize: '12px',
                  color: '#64748B',
                  margin: '2px 0 0',
                }}
              >
                Update contributor profile, role and contact details
              </p>
            </div>
          </header>
          <form
            id="desktopEditTeamMemberForm"
            onSubmit={(e) =>
              (window as any).DesktopApp?.submitEditTeamMember(e)
            }
            className="fu-body no-scrollbar"
            style={{
              padding: '16px 24px',
              maxHeight: '68vh',
              overflowY: 'auto',
            }}
          >
            <input type="hidden" id="dtEditMemberId" defaultValue="" />
            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label
                className="form-label"
                htmlFor="dtEditMemberName"
                style={{ fontSize: '12px', fontWeight: 700 }}
              >
                Full Name *
              </label>
              <input
                type="text"
                id="dtEditMemberName"
                className="form-input"
                placeholder="e.g. Priya Sharma"
                required
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label
                className="form-label"
                htmlFor="dtEditMemberRole"
                style={{ fontSize: '12px', fontWeight: 700 }}
              >
                Role / Specialization *
              </label>
              <input
                type="text"
                id="dtEditMemberRole"
                className="form-input"
                placeholder="e.g. Frontend & UI/UX Designer"
                required
                list="dtTeamRoleSuggestions"
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
              <datalist id="dtTeamRoleSuggestions">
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
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="dtEditMemberClass"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Class *
                </label>
                <input
                  type="text"
                  id="dtEditMemberClass"
                  className="form-input"
                  placeholder="e.g. Final Year B.E."
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="dtEditMemberRoll"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Roll No. *
                </label>
                <input
                  type="text"
                  id="dtEditMemberRoll"
                  className="form-input"
                  placeholder="e.g. 2021-IT-017"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="dtEditMemberDept"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Department *
                </label>
                <select
                  id="dtEditMemberDept"
                  className="form-select"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="BE">BE</option>
                  <option value="Btech">Btech</option>
                  <option value="BSc Data science">BSc Data science</option>
                  <option value="Bca">Bca</option>
                  <option value="Mca">Mca</option>
                  <option value="Msc">Msc</option>
                  <option value="Hotel Management">Hotel Management</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="dtEditMemberBatch"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Batch *
                </label>
                <input
                  type="text"
                  id="dtEditMemberBatch"
                  className="form-input"
                  placeholder="e.g. 2021-2025"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="dtEditMemberYear"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Academic Year *
                </label>
                <select
                  id="dtEditMemberYear"
                  className="form-select"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                >
                  <option value="Final Year • Sem 8">Final Year • Sem 8</option>
                  <option value="Final Year • Sem 7">Final Year • Sem 7</option>
                  <option value="Third Year • Sem 6">Third Year • Sem 6</option>
                  <option value="Third Year • Sem 5">Third Year • Sem 5</option>
                  <option value="Second Year • Sem 4">
                    Second Year • Sem 4
                  </option>
                  <option value="Second Year • Sem 3">
                    Second Year • Sem 3
                  </option>
                  <option value="First Year • Sem 2">First Year • Sem 2</option>
                  <option value="First Year • Sem 1">First Year • Sem 1</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label
                  className="form-label"
                  htmlFor="dtEditMemberEmail"
                  style={{ fontSize: '12px', fontWeight: 700 }}
                >
                  Student Email
                </label>
                <input
                  type="email"
                  id="dtEditMemberEmail"
                  className="form-input"
                  placeholder="student@iibc.ac.in"
                  style={{
                    fontSize: '12.5px',
                    height: '38px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: '4px' }}>
              <label
                className="form-label"
                htmlFor="dtEditMemberPhone"
                style={{ fontSize: '12px', fontWeight: 700 }}
              >
                Phone Number
              </label>
              <input
                type="tel"
                id="dtEditMemberPhone"
                className="form-input"
                placeholder="+91 98765 43210"
                style={{
                  fontSize: '12.5px',
                  height: '38px',
                  borderRadius: '8px',
                }}
              />
            </div>
          </form>
          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
            }}
          >
            <button
              type="button"
              onClick={() =>
                (window as any).DesktopApp?.closeEditTeamMemberModal()
              }
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="desktopEditTeamMemberForm"
              id="dtBtnSaveEditMember"
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Save Changes
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 9. DESKTOP ALLOTTED ASSETS POPUP MODAL (Imported from Mobile Design)       */}
      {/* ========================================================================== */}
      <div
        id="desktopAssetsModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeAssetsModal();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '620px', width: '94%', borderRadius: '18px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header
            className="asg-header fu-header"
            style={{
              padding: '14px 20px',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3
                style={{
                  fontSize: '16px',
                  fontWeight: 800,
                  color: '#0F172A',
                  margin: 0,
                }}
              >
                Allotted Assets
              </h3>
              <p
                className="fu-sub"
                style={{
                  fontSize: '12px',
                  color: '#64748B',
                  margin: '2px 0 0',
                }}
              >
                Hardware, devices, equipment and financial grants issued to this
                startup
              </p>
            </div>
          </header>

          <div
            className="fu-body no-scrollbar"
            style={{
              padding: '14px 20px 20px',
              maxHeight: '76vh',
              overflowY: 'auto',
            }}
          >
            {/* Section Title: Issued Inventory & Allocation */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                margin: '0 0 8px',
              }}
            >
              <h4
                style={{
                  fontSize: '11.5px',
                  fontWeight: 800,
                  color: '#475569',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  margin: 0,
                }}
              >
                Issued Inventory &amp; Allocation
              </h4>
              <span
                id="dtAssetsCountBadge"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7B1113',
                  background: '#FDF2F2',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  border: '1px solid #FECDD3',
                }}
              >
                0 Assets Allotted
              </span>
            </div>

            {/* Allotted Assets List Container */}
            <div id="dtAssetsModalList" style={{ marginBottom: '12px' }}></div>

            {/* Allot New Asset to Startup Form Card */}
            <div
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '14px 16px',
                marginTop: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                }}
              >
                <h4
                  style={{
                    fontSize: '12px',
                    fontWeight: 800,
                    color: '#0F172A',
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                  }}
                >
                  Allot New Asset to Startup
                </h4>
              </div>

              <form
                id="desktopAddAssetForm"
                onSubmit={(e) =>
                  (window as any).DesktopApp?.submitAddAsset(e)
                }
              >
                {/* 1. Asset Type Selector */}
                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label
                    className="form-label"
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#475569',
                      marginBottom: '5px',
                      display: 'block',
                    }}
                  >
                    Select Asset Type *
                  </label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '8px',
                    }}
                  >
                    <label
                      id="dtAssetTypeHardwareLabel"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        padding: '7px 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #7B1113',
                        background: '#FDF2F2',
                        color: '#7B1113',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <input
                        type="radio"
                        name="dt_asset_type_choice"
                        id="dtAssetTypeHardware"
                        value="hardware"
                        defaultChecked
                        onChange={(e) =>
                          (window as any).DesktopApp?.toggleAssetType(
                            e.currentTarget.value
                          )
                        }
                        style={{ margin: 0, accentColor: '#7B1113' }}
                      />
                      <span>Hardware Device</span>
                    </label>
                    <label
                      id="dtAssetTypeMoneyLabel"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        padding: '7px 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #E2E8F0',
                        background: '#FFFFFF',
                        color: '#475569',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <input
                        type="radio"
                        name="dt_asset_type_choice"
                        id="dtAssetTypeMoney"
                        value="money"
                        onChange={(e) =>
                          (window as any).DesktopApp?.toggleAssetType(
                            e.currentTarget.value
                          )
                        }
                        style={{ margin: 0, accentColor: '#7B1113' }}
                      />
                      <span>Money / Grant</span>
                    </label>
                  </div>
                </div>

                {/* 2A. Hardware Device Fields */}
                <div id="dtHardwareFieldsContainer">
                  <div className="form-group" style={{ marginBottom: '9px' }}>
                    <label
                      className="form-label"
                      htmlFor="dtNewAssetName"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#475569',
                        marginBottom: '4px',
                        display: 'block',
                      }}
                    >
                      Hardware Device Name *
                    </label>
                    <input
                      type="text"
                      id="dtNewAssetName"
                      className="form-input"
                      placeholder="e.g. Dell Latitude 5430 (Laptop), ESP32 IoT Kit"
                      style={{
                        fontSize: '12.5px',
                        padding: '7px 10px',
                        height: '36px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '9px' }}>
                    <label
                      className="form-label"
                      htmlFor="dtNewAssetCategory"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#475569',
                        marginBottom: '4px',
                        display: 'block',
                      }}
                    >
                      Hardware Category *
                    </label>
                    <select
                      id="dtNewAssetCategory"
                      className="form-select"
                      style={{
                        fontSize: '12.5px',
                        padding: '7px 10px',
                        height: '36px',
                        borderRadius: '8px',
                      }}
                    >
                      <option value="Laptop / Computer">
                        Laptop / Computer
                      </option>
                      <option value="IoT & Hardware Kit">
                        IoT &amp; Hardware Kit
                      </option>
                      <option value="Lab Equipment / Tools">
                        Lab Equipment / Tools
                      </option>
                      <option value="Mobile / Tablet Device">
                        Mobile / Tablet Device
                      </option>
                      <option value="Workstation / Server">
                        Workstation / Server
                      </option>
                      <option value="Office / Desk Space">
                        Office / Desk Space
                      </option>
                      <option value="Other Hardware">Other Hardware</option>
                    </select>
                  </div>
                </div>

                {/* 2B. Money / Grant Fields */}
                <div id="dtMoneyFieldsContainer" style={{ display: 'none' }}>
                  <div className="form-group" style={{ marginBottom: '9px' }}>
                    <label
                      className="form-label"
                      htmlFor="dtNewMoneyTitle"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#475569',
                        marginBottom: '4px',
                        display: 'block',
                      }}
                    >
                      Grant / Allocation Purpose *
                    </label>
                    <input
                      type="text"
                      id="dtNewMoneyTitle"
                      className="form-input"
                      placeholder="e.g. Prototype Development Grant, Seed Capital Tranche 1"
                      style={{
                        fontSize: '12.5px',
                        padding: '7px 10px',
                        height: '36px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px',
                      marginBottom: '9px',
                    }}
                  >
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label
                        className="form-label"
                        htmlFor="dtNewMoneyAmount"
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: '#475569',
                          marginBottom: '4px',
                          display: 'block',
                        }}
                      >
                        Grant Amount (₹) *
                      </label>
                      <div style={{ position: 'relative' }}>
                        <span
                          style={{
                            position: 'absolute',
                            left: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            fontWeight: 700,
                            color: '#7B1113',
                            fontSize: '12.5px',
                          }}
                        >
                          ₹
                        </span>
                        <input
                          type="number"
                          id="dtNewMoneyAmount"
                          className="form-input"
                          placeholder="e.g. 250000"
                          min="0"
                          step="1000"
                          style={{
                            fontSize: '12.5px',
                            padding: '7px 10px 7px 24px',
                            height: '36px',
                            fontWeight: 700,
                            color: '#0F172A',
                            borderRadius: '8px',
                          }}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label
                        className="form-label"
                        htmlFor="dtNewMoneyCategory"
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: '#475569',
                          marginBottom: '4px',
                          display: 'block',
                        }}
                      >
                        Grant Scheme
                      </label>
                      <select
                        id="dtNewMoneyCategory"
                        className="form-select"
                        style={{
                          fontSize: '12.5px',
                          padding: '7px 10px',
                          height: '36px',
                          borderRadius: '8px',
                        }}
                      >
                        <option value="Seed Capital">Seed Capital</option>
                        <option value="Prototyping Grant">
                          Prototyping Grant
                        </option>
                        <option value="Hardware & Cloud Fund">
                          Hardware &amp; Cloud Fund
                        </option>
                        <option value="Travel / Conference Grant">
                          Travel / Conference Grant
                        </option>
                        <option value="Competition Prize Grant">
                          Competition Prize Grant
                        </option>
                        <option value="Direct Incubation Fund">
                          Direct Incubation Fund
                        </option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. Allotted Person & Asset Sr No / Ref No */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    marginBottom: '9px',
                  }}
                >
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="dtNewAssetAllottee"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#475569',
                        marginBottom: '4px',
                        display: 'block',
                      }}
                    >
                      Allotted Person *
                    </label>
                    <select
                      id="dtNewAssetAllottee"
                      className="form-select"
                      required
                      style={{
                        fontSize: '12.5px',
                        padding: '7px 10px',
                        height: '36px',
                        borderRadius: '8px',
                      }}
                    ></select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label
                      className="form-label"
                      htmlFor="dtNewAssetTag"
                      id="dtNewAssetTagLabel"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#475569',
                        marginBottom: '4px',
                        display: 'block',
                      }}
                    >
                      Asset Sr No.
                    </label>
                    <input
                      type="text"
                      id="dtNewAssetTag"
                      className="form-input"
                      placeholder="e.g. IIBC-LAP-2024-081"
                      style={{
                        fontSize: '12.5px',
                        padding: '7px 10px',
                        height: '36px',
                        borderRadius: '8px',
                      }}
                    />
                  </div>
                </div>

                {/* 4. Custom Interactive Issue / Allotment Date Calendar */}
                <div
                  className="form-group"
                  style={{ marginBottom: '9px', position: 'relative' }}
                >
                  <label
                    className="form-label"
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#475569',
                      marginBottom: '4px',
                      display: 'block',
                    }}
                  >
                    Issue / Allotment Date *
                  </label>
                  <div
                    id="dtAssetDateTrigger"
                    onClick={(e) =>
                      (window as any).DesktopApp?.toggleAssetCalendar(e)
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      padding: '7px 12px',
                      height: '36px',
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    <span
                      id="dtAssetDateDisplay"
                      style={{
                        fontSize: '12.5px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      26-11-2026
                    </span>
                    <svg
                      id="dtAssetCalendarChevron"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2.5"
                      style={{ transition: 'transform 0.2s' }}
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </div>
                  <input
                    type="hidden"
                    id="dtNewAssetDate"
                    defaultValue="2026-11-26"
                  />

                  <div
                    id="dtAssetDatePickerPopup"
                    style={{
                      display: 'none',
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 'calc(100% + 6px)',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '12px',
                      padding: '12px',
                      boxShadow:
                        '0 10px 25px -5px rgba(15, 23, 42, 0.18), 0 8px 10px -6px rgba(15, 23, 42, 0.08)',
                      zIndex: 1250,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '4px',
                        marginBottom: '10px',
                        paddingBottom: '8px',
                        borderBottom: '1px solid #F1F5F9',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          color: '#64748B',
                          textTransform: 'uppercase',
                        }}
                      >
                        PRESETS:
                      </span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.applyAssetPreset(7)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #CBD5E1',
                            color: '#475569',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                          }}
                        >
                          +7 Days
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.applyAssetPreset(15)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #CBD5E1',
                            color: '#475569',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                          }}
                        >
                          +15 Days
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.applyAssetPreset(30)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #CBD5E1',
                            color: '#475569',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                          }}
                        >
                          +30 Days
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            (window as any).DesktopApp?.applyAssetPreset(0)
                          }
                          style={{
                            background: '#F1F5F9',
                            border: '1px solid #E2E8F0',
                            color: '#64748B',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                          }}
                        >
                          Today
                        </button>
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '8px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          (
                            window as any
                          ).DesktopApp?.navigateAssetCalendarMonth(-1)
                        }
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          color: '#1E293B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                      </button>
                      <span
                        id="dtAssetCalendarMonthLabel"
                        style={{
                          fontSize: '13px',
                          fontWeight: 800,
                          color: '#0F172A',
                        }}
                      >
                        November 2026
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          (
                            window as any
                          ).DesktopApp?.navigateAssetCalendarMonth(1)
                        }
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          color: '#1E293B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                      </button>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        textAlign: 'center',
                        marginBottom: '5px',
                      }}
                    >
                      {['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].map((d) => (
                        <span
                          key={d}
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            color: '#94A3B8',
                          }}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                    <div
                      id="dtAssetCalendarDaysGrid"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        gap: '2px',
                      }}
                    ></div>
                  </div>
                </div>

                {/* 5. Specifications & Details */}
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label
                    className="form-label"
                    htmlFor="dtNewAssetSpecs"
                    id="dtNewAssetSpecsLabel"
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#475569',
                      marginBottom: '4px',
                      display: 'block',
                    }}
                  >
                    Specifications &amp; Details
                  </label>
                  <textarea
                    id="dtNewAssetSpecs"
                    className="form-input"
                    rows={2}
                    placeholder="e.g. 16GB RAM, Core i7, 512GB SSD, 65W charger & laptop bag included"
                    style={{
                      fontSize: '12.5px',
                      padding: '7px 10px',
                      resize: 'vertical',
                      minHeight: '46px',
                      borderRadius: '8px',
                    }}
                  ></textarea>
                </div>

                {/* Submit Button */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '8px',
                  }}
                >
                  <button
                    type="submit"
                    id="dtBtnSubmitAllotAsset"
                    className="btn-primary"
                    style={{
                      background: '#7B1113',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      padding: '9px 18px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(123, 17, 19, 0.25)',
                    }}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span id="dtBtnSubmitAllotAssetText">
                      Confirm &amp; Allot Hardware
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 10. DESKTOP SLIDE DECK FULL VIEWER MODAL                                   */}
      {/* ========================================================================== */}
      <div
        id="desktopSlideViewerModalOverlay"
        className="asg-overlay sheet-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeSlideViewer();
          }
        }}
      >
        <div
          className="asg-sheet fu-card"
          style={{ maxWidth: '780px' }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <header
            className="asg-header fu-header"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3 id="dtSlideViewerTitle">Pitch Presentation Viewer</h3>
              <p className="fu-sub" id="dtSlideViewerSub">
                Slide 1
              </p>
            </div>
            <button
              type="button"
              id="dtBtnViewerPresent"
              onClick={() => {
                const startSlide = (window as any).DesktopApp?.viewerSlideIdx || 1;
                (window as any).DesktopApp?.closeSlideViewer();
                setTimeout(() => {
                  (window as any).DesktopApp?.startPresentation(startSlide);
                }, 40);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #7B1113 0%, #5A0005 100%)',
                color: '#FFFFFF',
                border: '1px solid #EBA73C',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(123, 17, 19, 0.22)',
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <span>Present</span>
            </button>
          </header>
          <div className="fu-body no-scrollbar" style={{ padding: '18px 24px' }}>
            <div
              id="dtSlideViewerViewport"
              style={{
                width: '100%',
                aspectRatio: '16 / 9',
                background: '#0F172A',
                borderRadius: '12px',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #E2E8F0',
              }}
            ></div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '14px',
              }}
            >
              <button
                type="button"
                onClick={() =>
                  (window as any).DesktopApp?.navigateViewerSlide(-1)
                }
                style={{
                  height: '36px',
                  padding: '0 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#1E293B',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                ← Previous
              </button>
              <span
                id="dtSlideViewerCounter"
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#475569',
                }}
              >
                Slide 1
              </span>
              <button
                type="button"
                onClick={() =>
                  (window as any).DesktopApp?.navigateViewerSlide(1)
                }
                style={{
                  height: '36px',
                  padding: '0 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#1E293B',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Next →
              </button>
            </div>
          </div>
          <footer
            className="fu-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              padding: '14px 24px',
              borderTop: '1px solid #F1F5F9',
              background: '#FFFFFF',
            }}
          >
            <button
              type="button"
              onClick={() => (window as any).DesktopApp?.closeSlideViewer()}
              style={{
                height: '38px',
                padding: '0 22px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </footer>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 11. DESKTOP FULL-SCREEN PRESENTATION STAGE (KEYBOARD NAVIGATION)           */}
      {/* ========================================================================== */}
      <div
        id="desktopPresentationStageOverlay"
        style={{
          display: 'none',
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 2500,
          background: '#0F172A',
          color: '#FFFFFF',
        }}
        role="dialog"
        aria-modal="true"
      >
        <div
          id="dtPresentationStageViewport"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        ></div>

        {/* Subtle Floating Keyboard Hint & Exit Control (Bottom-Right Overlay) */}
        <div
          style={{
            position: 'fixed',
            bottom: '18px',
            right: '24px',
            zIndex: 2510,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(15,23,42,0.78)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.16)',
            padding: '6px 12px',
            borderRadius: '9999px',
            fontSize: '12px',
            color: '#E2E8F0',
          }}
        >
          <span
            id="dtPresentCounter"
            style={{ fontWeight: 700, color: '#FFFFFF' }}
          >
            Slide 1 of 5
          </span>
          <span style={{ color: 'rgba(255,255,255,0.35)' }}>•</span>
          <span style={{ color: '#94A3B8', fontWeight: 600 }}>
            Use ← → keys
          </span>
          <button
            type="button"
            onClick={() => (window as any).DesktopApp?.exitPresentation()}
            style={{
              marginLeft: '4px',
              padding: '3px 10px',
              borderRadius: '9999px',
              border: '1px solid rgba(255,255,255,0.22)',
              background: 'rgba(220,38,38,0.9)',
              color: '#FFFFFF',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Exit (Esc)
          </button>
        </div>
      </div>

      {/* Desktop 3-Dots Action Popover Menu (Imported from Mobile card_action_sheet) */}
      <div
        id="desktopCardActionMenu"
        className="category-custom-dropdown"
        style={{
          display: 'none',
          position: 'fixed',
          width: '200px',
          zIndex: 1200,
          boxShadow:
            '0 10px 25px -4px rgba(15, 23, 42, 0.15), 0 4px 6px -2px rgba(15, 23, 42, 0.05)',
          borderRadius: '12px',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '6px',
        }}
      >
        <div
          id="desktopCardActionMenuTitle"
          style={{
            padding: '6px 10px',
            fontSize: '11px',
            fontWeight: 800,
            color: '#64748B',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            borderBottom: '1px solid #F1F5F9',
            marginBottom: '4px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          PROJECT
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {isFacultyUser ? (
            <>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('callLead')
                }
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Call Lead</span>
              </button>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('openEvaluation')
                }
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 11l3 3L22 4"></path>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Evaluation</span>
              </button>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('downloadDetails')
                }
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Download Overview</span>
              </button>
            </>
          ) : isStudentUser ? (
            <>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('downloadDetails')
                }
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Download details</span>
              </button>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('shareProject')
                }
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3"></circle>
                  <circle cx="6" cy="12" r="3"></circle>
                  <circle cx="18" cy="19" r="3"></circle>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Share</span>
              </button>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('copyProjectId')
                }
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Copy Project ID</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('assignMentor')
                }
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <line x1="19" y1="8" x2="19" y2="14"></line>
                  <line x1="22" y1="11" x2="16" y2="11"></line>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Assign mentor</span>
              </button>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('addComment')
                }
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Add comment</span>
              </button>
              <button
                type="button"
                className="category-dropdown-item"
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('updateStage')
                }
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>
                  Update project stage
                </span>
              </button>
              <hr
                style={{
                  border: 'none',
                  borderTop: '1px solid #F1F5F9',
                  margin: '4px 0',
                }}
              />
              <button
                type="button"
                className="category-dropdown-item"
                style={{ color: '#DC2626' }}
                onClick={() =>
                  (window as any).DesktopApp?.handleCardAction('archive')
                }
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="21 8 21 21 3 21 3 8"></polyline>
                  <rect x="1" y="3" width="22" height="5"></rect>
                  <line x1="10" y1="12" x2="14" y2="12"></line>
                </svg>
                <span style={{ marginLeft: '8px', flex: 1 }}>Archive project</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Desktop Team Member 3-Dots Action Popover Menu (Imported from Mobile team_member_action_sheet) */}
      <div
        id="dtTeamMemberActionMenu"
        className="category-custom-dropdown"
        style={{
          display: 'none',
          position: 'fixed',
          width: '235px',
          zIndex: 1210,
          boxShadow:
            '0 10px 25px -4px rgba(15, 23, 42, 0.16), 0 4px 6px -2px rgba(15, 23, 42, 0.06)',
          borderRadius: '12px',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '6px',
        }}
      >
        <div
          style={{
            padding: '4px 10px 8px',
            borderBottom: '1px solid #F1F5F9',
            marginBottom: '4px',
          }}
        >
          <div
            id="dtTeamMemberMenuName"
            style={{
              fontSize: '11px',
              fontWeight: 800,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            TEAM MEMBER
          </div>
          <div
            id="dtTeamMemberMenuRole"
            style={{
              fontSize: '11.5px',
              color: '#64748B',
              fontWeight: 500,
              marginTop: '2px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Role
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {/* 1. Assign as Project Lead */}
          <button
            type="button"
            id="dtTeamMenuSetLeadBtn"
            className="category-dropdown-item"
            onClick={() =>
              (window as any).DesktopApp?.handleTeamMemberAction('setLead')
            }
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64748B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            <span style={{ marginLeft: '8px', flex: 1 }}>
              Assign as Project Lead
            </span>
          </button>
          {/* Current Lead Indicator */}
          <div
            id="dtTeamMenuCurrentLeadBadge"
            className="category-dropdown-item"
            style={{
              display: 'none',
              color: '#7B1113',
              background: '#FDF2F2',
              cursor: 'default',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#7B1113"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span style={{ marginLeft: '8px', flex: 1, fontWeight: 700 }}>
              Current Project Lead
            </span>
          </div>
          {/* 2. Edit Member Details */}
          <button
            type="button"
            id="dtTeamMenuEditBtn"
            className="category-dropdown-item"
            onClick={() =>
              (window as any).DesktopApp?.handleTeamMemberAction('edit')
            }
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64748B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            <span style={{ marginLeft: '8px', flex: 1 }}>
              Edit Member Details
            </span>
          </button>
          {!isStudentUser && (
            <>
              {/* 3. Send Email */}
              <a
                id="dtTeamMenuEmailLink"
                href="#"
                className="category-dropdown-item"
                style={{ textDecoration: 'none' }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flexShrink: 0 }}
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <span
                  id="dtTeamMenuEmailLabel"
                  style={{
                    marginLeft: '8px',
                    flex: 1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  Send Email
                </span>
              </a>
              {/* 4. Call Member */}
              <a
                id="dtTeamMenuPhoneLink"
                href="#"
                className="category-dropdown-item"
                style={{ textDecoration: 'none' }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flexShrink: 0 }}
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                <span
                  id="dtTeamMenuPhoneLabel"
                  style={{
                    marginLeft: '8px',
                    flex: 1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  Call Member
                </span>
              </a>
            </>
          )}
          <hr
            style={{
              border: 'none',
              borderTop: '1px solid #F1F5F9',
              margin: '3px 0',
            }}
          />
          {/* 5. Remove from Team */}
          <button
            type="button"
            id="dtTeamMenuDeleteBtn"
            className="category-dropdown-item"
            style={{ color: '#EF4444' }}
            onClick={() =>
              (window as any).DesktopApp?.handleTeamMemberAction('delete')
            }
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#EF4444"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
            <span style={{ marginLeft: '8px', flex: 1 }}>
              Remove from Team
            </span>
          </button>
        </div>
      </div>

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
