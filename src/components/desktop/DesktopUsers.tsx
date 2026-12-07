'use client';

import React, { useEffect } from 'react';

export interface DesktopUsersProps {
  users?: any[];
  counts?: Record<string, number>;
  userCounts?: Record<string, number>;
}

const isSuperAdmin = (u: any): boolean => {
  const r = String(u?.role ?? '').toLowerCase();
  const e = String(u?.emp_id ?? '').toLowerCase();
  return r.includes('super admin') || r === 'superadmin' || e === 'iibc_superadmin';
};

const roleSlug = (role?: string): string => {
  const r = String(role ?? 'student').trim().toLowerCase();
  if (r.includes('admin')) return 'admin';
  if (r === 'faculty' || r === 'mentor') return 'faculty';
  if (r === 'staff' || r === 'manager') return 'staff';
  return 'student';
};

const PROJECTS_FEATURES: Record<string, string> = {
  project_applications: 'Project Applications',
  project_details: 'Project Details',
  stage_progression: 'Stage Progression',
  team_management: 'Team Management',
  timeline_updates: 'Timeline Updates',
};

const EVAL_FEATURES: Record<string, string> = {
  evaluation_rubrics: 'Evaluation Rubrics',
  award_marks: 'Award Marks & Scores',
  review_decisions: 'Review Decisions & Remarks',
  evaluation_reports: 'Evaluation Reports',
};

const FUND_FEATURES: Record<string, string> = {
  fund_requests: 'Fund Requests',
  grant_approvals: 'Grant Approvals',
  disbursement_tracking: 'Disbursement Tracking',
};

const MENTOR_FEATURES: Record<string, string> = {
  mentor_allocation: 'Mentor Allocation',
  presentation_schedules: 'Presentation Schedules',
  committee_reviews: 'Committee Reviews',
};

const STUDENT_FEATURES: Record<string, string> = {
  student_profiles: 'Student Profiles',
  academic_credentials: 'Academic Credentials',
  scholar_badges: 'Scholar Badges',
};

const ADMIN_FEATURES: Record<string, string> = {
  user_roles: 'User Roles & Access',
  audit_notifications: 'Audit & Notifications',
};

const ACTIONS = ['view', 'add', 'edit', 'delete', 'download'] as const;

export default function DesktopUsers({
  users = [],
  counts,
  userCounts: userCountsProp,
}: DesktopUsersProps) {
  const rawUsers = [...users];
  const resolvedCounts = counts ??
    userCountsProp ?? {
      All: rawUsers.length,
      Admins: 0,
      Faculty: 0,
      Students: 0,
      Staff: 0,
    };

  // Pin Super Admin first on initial SSR render to match mobile ensureSuperAdminPinned()
  rawUsers.sort((a, b) => {
    const aSuper = isSuperAdmin(a);
    const bSuper = isSuperAdmin(b);
    if (aSuper && !bSuper) return -1;
    if (!aSuper && bSuper) return 1;
    return 0;
  });

  const userList = rawUsers;
  const activeUser = userList[0] ?? null;

  useEffect(() => {
    (window as any).__DT_USERS_COUNTS__ = resolvedCounts;
  }, [resolvedCounts]);

  const aInit = activeUser
    ? String(
        activeUser.initials ||
          String(activeUser.name ?? 'U')
            .substring(0, 2)
            .toUpperCase()
      )
    : '';
  const aStatus = activeUser?.status ?? 'Active';
  const aStatusKey =
    String(aStatus).toLowerCase() === 'pending' ? 'on-leave' : 'available';
  const aRole = activeUser?.role ?? 'Admin';
  const aRoleSlug = roleSlug(aRole);
  const aCleanPhone = String(activeUser?.phone ?? '').replace(/[^0-9]/g, '');

  return (
    <>
      <div
        className="desktop-workspace-split team-mode has-open-detail"
        id="desktopTeamWorkspaceSplit"
        style={{ height: '100%', display: 'flex', gap: '8px' }}
      >
        {/* Left Column: User Roster List (Imported from components/ team-desktop + mobile Users) */}
        <div className="desktop-team-col" id="desktop-team-col">
          <div className="team-roster-header dt-users-header">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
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
                <span className="dt-header-icon-badge" aria-hidden="true">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
                <h3
                  style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    color: '#0F172A',
                    margin: 0,
                  }}
                >
                  User &amp; Permissions
                </h3>
              </div>
              <span className="dt-users-total-pill" id="dtUsersTotalBadge">
                {Number(resolvedCounts.All ?? userList.length)} total
              </span>
            </div>

            {/* Full-Width Search Row */}
            <div className="team-search-row">
              <div
                className="table-toolbar-search-box dt-users-search-box"
                style={{ width: '100%', boxSizing: 'border-box' }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flexShrink: 0 }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  id="desktopUserSearchInput"
                  placeholder="Search by name, email, department or role..."
                  autoComplete="off"
                  onInput={(e) =>
                    (window as any).DesktopApp?.filterUsers(e.currentTarget.value)
                  }
                />
                <button
                  type="button"
                  id="dtUserSearchClearBtn"
                  className="dt-search-clear-btn"
                  onClick={() => (window as any).DesktopApp?.clearUserSearch()}
                  style={{ display: 'none' }}
                  aria-label="Clear search"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* 5 Role Filter Pills (All, Admins, Faculty, Students, Staff) */}
            <div className="dt-user-pills-bar no-scrollbar" id="dtUserRolePills">
              <button
                type="button"
                className="user-role-pill-desktop active"
                data-role="All"
                onClick={(e) =>
                  (window as any).DesktopApp?.filterUserRole('All', e.currentTarget)
                }
              >
                <span>All</span>
                <span className="dt-pill-count" id="dtCountAll">
                  {Number(resolvedCounts.All ?? userList.length)}
                </span>
              </button>
              <button
                type="button"
                className="user-role-pill-desktop"
                data-role="Admin"
                onClick={(e) =>
                  (window as any).DesktopApp?.filterUserRole('Admin', e.currentTarget)
                }
              >
                <span>Admins</span>
                <span className="dt-pill-count" id="dtCountAdmin">
                  {Number(resolvedCounts.Admins ?? 0)}
                </span>
              </button>
              <button
                type="button"
                className="user-role-pill-desktop"
                data-role="Faculty"
                onClick={(e) =>
                  (window as any).DesktopApp?.filterUserRole(
                    'Faculty',
                    e.currentTarget
                  )
                }
              >
                <span>Faculty</span>
                <span className="dt-pill-count" id="dtCountFaculty">
                  {Number(resolvedCounts.Faculty ?? 0)}
                </span>
              </button>
              <button
                type="button"
                className="user-role-pill-desktop"
                data-role="Student"
                onClick={(e) =>
                  (window as any).DesktopApp?.filterUserRole(
                    'Student',
                    e.currentTarget
                  )
                }
              >
                <span>Students</span>
                <span className="dt-pill-count" id="dtCountStudent">
                  {Number(resolvedCounts.Students ?? 0)}
                </span>
              </button>
              <button
                type="button"
                className="user-role-pill-desktop"
                data-role="Staff"
                onClick={(e) =>
                  (window as any).DesktopApp?.filterUserRole('Staff', e.currentTarget)
                }
              >
                <span>Staff</span>
                <span className="dt-pill-count" id="dtCountStaff">
                  {Number(resolvedCounts.Staff ?? 0)}
                </span>
              </button>
            </div>
          </div>

          {/* Scrollable Users Roster List */}
          <div
            className="team-roster-list no-scrollbar"
            id="desktopUserRosterContainer"
          >
            {userList.map((u, idx) => {
              const uid = Number(u?.id ?? 0);
              const initials = String(
                u?.initials ||
                  String(u?.name ?? 'U')
                    .substring(0, 2)
                    .toUpperCase()
              );
              const role = u?.role ?? 'Student';
              const status = u?.status ?? 'Active';
              const statusLower =
                String(status).toLowerCase() === 'pending'
                  ? 'on-leave'
                  : 'available';
              const avatarColor = u?.avatar_color ?? 'blue';
              const cleanPhone = String(u?.phone ?? '').replace(/[^0-9]/g, '');
              const rSlug = roleSlug(role);
              const hideRoleTag = isSuperAdmin(u);

              return (
                <div
                  key={uid || idx}
                  className={`desktop-user-card-item team-roster-card ${
                    idx === 0 ? 'active' : ''
                  }`}
                  id={`dtUserCard_${uid}`}
                  data-id={uid}
                  data-name={String(u?.name ?? '').toLowerCase()}
                  data-role={role}
                  data-email={String(u?.email ?? '').toLowerCase()}
                  data-dept={String(u?.department ?? '').toLowerCase()}
                  data-phone={u?.phone ?? ''}
                  data-designation={String(u?.designation ?? '').toLowerCase()}
                  data-empid={String(u?.emp_id ?? '').toLowerCase()}
                  onClick={() => (window as any).DesktopApp?.selectUserById(uid)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="team-card-left">
                    <div className="team-avatar-container">
                      {u?.avatar_img ? (
                        <>
                          <img
                            src={u.avatar_img}
                            alt={u?.name ?? ''}
                            className="team-avatar-img dt-card-avatar-img"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const next = e.currentTarget
                                .nextElementSibling as HTMLElement | null;
                              if (next) next.style.display = 'flex';
                            }}
                          />
                          <div
                            className={`team-avatar-initials dt-card-avatar-initials avatar-${avatarColor}`}
                            style={{ display: 'none' }}
                          >
                            {initials}
                          </div>
                        </>
                      ) : (
                        <div
                          className={`team-avatar-initials dt-card-avatar-initials avatar-${avatarColor}`}
                        >
                          {initials}
                        </div>
                      )}
                      <span className={`team-avatar-dot ${statusLower}`}></span>
                    </div>

                    <div className="team-card-info">
                      <div className="team-card-title-line">
                        <span className="team-card-name dt-card-name">
                          {u?.name ?? 'User'}
                        </span>
                        {u?.emp_id && (
                          <span className="team-emp-tag">{u.emp_id}</span>
                        )}
                      </div>
                      <p className="team-card-role dt-card-desig">
                        {u?.designation ?? role}
                      </p>
                      <div className="team-card-meta-line">
                        {!hideRoleTag && (
                          <>
                            <span
                              className={`user-tag-role dt-card-role-tag role-${rSlug}`}
                            >
                              {role}
                            </span>
                            <span className="team-meta-dot">&bull;</span>
                          </>
                        )}
                        <span
                          className={`user-tag-status dt-card-status-tag status-${String(
                            status
                          ).toLowerCase()}`}
                        >
                          &bull; {status}
                        </span>
                        {u?.location && (
                          <>
                            <span className="team-meta-dot">&bull;</span>
                            <span className="team-meta-loc" title={u.location}>
                              {u.location}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Call, WhatsApp & 3-Dots Context Menu */}
                  <div
                    className="team-card-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {u?.phone && (
                      <>
                        <a
                          href={`tel:${u.phone}`}
                          className="circle-action-btn dt-btn-call"
                          title={`Call ${u?.name ?? ''}`}
                          aria-label="Call"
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
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                          </svg>
                        </a>
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          className="circle-action-btn dt-btn-wa"
                          title={`WhatsApp ${u?.name ?? ''}`}
                          aria-label="WhatsApp"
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
                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                          </svg>
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      className="circle-action-btn dt-btn-user-more"
                      onClick={(e) =>
                        (window as any).DesktopApp?.openDtUserActionMenu(
                          uid,
                          e,
                          e.currentTarget
                        )
                      }
                      title="User Options"
                      aria-label="User Options"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="1.5" />
                        <circle cx="19" cy="12" r="1.5" />
                        <circle cx="5" cy="12" r="1.5" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}

            <div
              id="dtUserRosterEmptyState"
              style={{
                display: userList.length === 0 ? 'flex' : 'none',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '48px 16px',
              }}
            >
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.6"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <p
                style={{
                  fontSize: '13.5px',
                  color: '#64748B',
                  margin: '10px 0 12px 0',
                }}
              >
                No users match the selected filter.
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary-desktop"
                  onClick={() => (window as any).DesktopApp?.resetUserFilters()}
                  style={{ height: '34px', fontSize: '12.5px' }}
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  className="dt-users-add-btn"
                  onClick={() => (window as any).DesktopApp?.openAddUserModal()}
                  style={{ height: '34px', fontSize: '12.5px' }}
                >
                  + Add User
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: User Profile + Information/Quick Edit + ERP Access Permissions Matrix */}
        <div className="desktop-team-detail" id="desktopTeamDetailPane">
          {activeUser ? (
            <>
              <div
                className="team-details-scroll-container"
                id="dtTeamDetailsScroll"
              >
                {/* Section A: Profile Header Card (Components team-desktop structure) */}
                <div className="team-profile-header-card">
                  <div className="team-profile-top-row">
                    <div className="team-profile-left">
                      <div
                        className="team-profile-avatar-box"
                        onClick={() =>
                          (window as any).DesktopApp?.triggerDtPhotoUpload()
                        }
                        title="Click to change profile photo"
                        style={{ cursor: 'pointer' }}
                      >
                        {activeUser.avatar_img ? (
                          <>
                            <img
                              id="dtUserAvatarImg"
                              src={activeUser.avatar_img}
                              alt={activeUser.name}
                              className="team-profile-avatar-img"
                              style={{ display: 'block' }}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const av = document.getElementById('dtUserAvatar');
                                if (av) av.style.display = 'flex';
                              }}
                            />
                            <div
                              id="dtUserAvatar"
                              className={`dt-profile-avatar-initials avatar-${
                                activeUser.avatar_color ?? 'blue'
                              }`}
                              style={{ display: 'none' }}
                            >
                              {aInit}
                            </div>
                          </>
                        ) : (
                          <>
                            <img
                              id="dtUserAvatarImg"
                              src=""
                              alt=""
                              className="team-profile-avatar-img"
                              style={{ display: 'none' }}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const av = document.getElementById('dtUserAvatar');
                                if (av) av.style.display = 'flex';
                              }}
                            />
                            <div
                              id="dtUserAvatar"
                              className={`dt-profile-avatar-initials avatar-${
                                activeUser.avatar_color ?? 'blue'
                              }`}
                            >
                              {aInit}
                            </div>
                          </>
                        )}
                        <span
                          id="dtUserStatusDot"
                          className={`team-avatar-dot ${aStatusKey}`}
                        ></span>
                        <span className="dt-avatar-camera-badge" aria-hidden="true">
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                        </span>
                      </div>

                      <div className="team-profile-info">
                        <div className="team-profile-name-row">
                          <h2 className="team-profile-name" id="dtUserName">
                            {activeUser.name ?? 'User'}
                          </h2>
                          <span
                            className="team-profile-emp-pill"
                            id="dtUserEmpId"
                          >
                            {activeUser.emp_id ?? 'EMP-001'}
                          </span>
                          <span
                            className={`team-profile-status-pill ${aStatusKey}`}
                            id="dtUserStatus"
                          >
                            <span className="dot"></span>
                            {aStatus}
                          </span>
                        </div>

                        <div className="team-profile-sub-line">
                          <span
                            className="team-profile-role"
                            id="dtUserDesignation"
                          >
                            {activeUser.designation ?? aRole}
                          </span>
                          <span className="team-profile-bullet">&bull;</span>
                          <span id="dtUserHeaderDept">
                            {activeUser.department ?? 'Innovation & Incubation'}
                          </span>
                          <span className="team-profile-bullet">&bull;</span>
                          <span className="team-profile-loc">
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#64748B"
                              strokeWidth="2"
                            >
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span id="dtUserHeaderLoc">
                              {activeUser.location ?? 'Mumbai Campus'}
                            </span>
                          </span>
                        </div>

                        <div
                          className="team-profile-chips-row"
                          style={{ marginTop: '4px' }}
                        >
                          <div className="team-info-chip">
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#64748B"
                              strokeWidth="2"
                            >
                              <rect width="20" height="16" x="2" y="4" rx="2" />
                              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                            <span>
                              Email:{' '}
                              <strong id="dtUserEmailChip">
                                {activeUser.email ?? ''}
                              </strong>
                            </span>
                            <button
                              type="button"
                              className="chip-copy-btn"
                              onClick={() =>
                                (window as any).DesktopApp?.copyDtUserField(
                                  'email'
                                )
                              }
                              title="Copy email"
                            >
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <rect
                                  x="9"
                                  y="9"
                                  width="13"
                                  height="13"
                                  rx="2"
                                  ry="2"
                                />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                              </svg>
                            </button>
                          </div>
                          <div className="team-info-chip">
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#64748B"
                              strokeWidth="2"
                            >
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                            <span>
                              Phone:{' '}
                              <strong id="dtUserPhoneChip">
                                {activeUser.phone ?? 'Not set'}
                              </strong>
                            </span>
                            <button
                              type="button"
                              className="chip-copy-btn"
                              onClick={() =>
                                (window as any).DesktopApp?.copyDtUserField(
                                  'phone'
                                )
                              }
                              title="Copy phone"
                            >
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <rect
                                  x="9"
                                  y="9"
                                  width="13"
                                  height="13"
                                  rx="2"
                                  ry="2"
                                />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                              </svg>
                            </button>
                          </div>
                          <div className="team-info-chip">
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#64748B"
                              strokeWidth="2"
                            >
                              <rect
                                x="3"
                                y="4"
                                width="18"
                                height="18"
                                rx="2"
                                ry="2"
                              />
                              <line x1="16" y1="2" x2="16" y2="6" />
                              <line x1="8" y1="2" x2="8" y2="6" />
                              <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                            <span>
                              Joined:{' '}
                              <strong id="dtUserJoinedChip">
                                {activeUser.joined_date ?? 'Recent'}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Top Action Buttons */}
                    <div className="team-profile-actions">
                      <button
                        type="button"
                        className="team-action-btn dt-btn-edit-primary"
                        onClick={() =>
                          (window as any).DesktopApp?.toggleDtUserEditMode()
                        }
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                          <path d="m15 5 4 4" />
                        </svg>
                        <span id="dtHeaderEditBtnText">Edit Info</span>
                      </button>
                      <button
                        type="button"
                        className="team-action-btn dt-btn-delete-outline"
                        onClick={() => (window as any).DesktopApp?.deleteDtUser()}
                        title="Delete User"
                        aria-label="Delete User"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section B: User Information Card (Accordion + Quick Edit Form imported from Mobile) */}
                <div className="dt-user-section-card">
                  <div
                    className="dt-user-section-header"
                    onClick={() =>
                      (window as any).DesktopApp?.toggleDtUserInfoAccordion()
                    }
                  >
                    <div className="dt-user-section-title-group">
                      <div className="dt-section-icon-box dt-icon-user">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="dt-user-section-title">
                          User Information
                        </h3>
                        <p className="dt-user-section-subtitle">
                          Academic department, credentials &amp; ERP contact
                          directory
                        </p>
                      </div>
                      <button
                        type="button"
                        id="dtUserInfoToggleBtn"
                        className="dt-accordion-arrow-btn"
                        aria-expanded="false"
                        aria-controls="dtUserInfoDropdownWrap"
                        aria-label="Toggle User Information"
                        title="Expand / collapse user information"
                        onClick={(e) => {
                          e.stopPropagation();
                          (
                            window as any
                          ).DesktopApp?.toggleDtUserInfoAccordion();
                        }}
                      >
                        <svg
                          id="dtUserInfoChevron"
                          className="dt-accordion-chevron"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn-edit-user-info dt-inline-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        (window as any).DesktopApp?.toggleDtUserEditMode();
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                      >
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                      </svg>
                      <span id="dtEditInfoBtnText">Edit</span>
                    </button>
                  </div>

                  <div
                    id="dtUserInfoDropdownWrap"
                    className="dt-user-info-collapse"
                  >
                    <div className="dt-user-info-collapse-inner">
                    {/* View Mode Body (2-Column Grid) */}
                    <div id="dtUserInfoBody" className="dt-user-info-body">
                      <div className="dt-user-info-grid">
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">Full Name</span>
                          <span id="dtInfoFullName" className="user-detail-val">
                            {activeUser.name ?? ''}
                          </span>
                        </div>
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">Assigned Role</span>
                          <div>
                            <span
                              id="dtUserRole"
                              className={`user-tag-role role-${aRoleSlug}`}
                            >
                              {aRole}
                            </span>
                          </div>
                        </div>
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">
                            Official College Email
                          </span>
                          <div className="user-detail-val">
                            <span id="dtUserEmail">
                              {activeUser.email ?? ''}
                            </span>
                            <a
                              id="dtInfoEmailBtn"
                              href={`mailto:${activeUser.email ?? ''}`}
                              className="icon-btn-contact"
                              title="Send Email"
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#16A34A"
                                strokeWidth="2"
                              >
                                <rect
                                  width="20"
                                  height="16"
                                  x="2"
                                  y="4"
                                  rx="2"
                                />
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                              </svg>
                            </a>
                          </div>
                        </div>
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">
                            Primary Contact
                          </span>
                          <div className="user-detail-val">
                            <span id="dtUserPhone">
                              {activeUser.phone ?? 'Not specified'}
                            </span>
                            <a
                              id="dtInfoCallBtn"
                              href={`tel:${activeUser.phone ?? ''}`}
                              className="icon-btn-contact"
                              title="Call"
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#16A34A"
                                strokeWidth="2"
                              >
                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                              </svg>
                            </a>
                            <a
                              id="dtInfoWaBtn"
                              href={`https://wa.me/${aCleanPhone}`}
                              target="_blank"
                              className="icon-btn-contact"
                              title="WhatsApp"
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#16A34A"
                                strokeWidth="2"
                              >
                                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                              </svg>
                            </a>
                          </div>
                        </div>
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">
                            Academic Department
                          </span>
                          <span id="dtUserDept" className="user-detail-val">
                            {activeUser.department ?? 'Innovation & Incubation'}
                          </span>
                        </div>
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">
                            Reporting Authority
                          </span>
                          <span id="dtInfoManager" className="user-detail-val">
                            {activeUser.reporting_manager ??
                              'Board of Governors'}
                          </span>
                        </div>
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">
                            Campus / Lab Location
                          </span>
                          <span id="dtInfoLoc" className="user-detail-val">
                            {activeUser.location ?? 'Mumbai Campus'}
                          </span>
                        </div>
                        <div className="dt-user-detail-field">
                          <span className="user-detail-label">
                            ERP Account Status
                          </span>
                          <div>
                            <span
                              id="dtInfoStatusBadge"
                              className={`user-tag-status status-${String(
                                aStatus
                              ).toLowerCase()}`}
                            >
                              &bull; {aStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        className="user-short-details-card"
                        style={{ marginTop: '12px' }}
                      >
                        <div className="user-short-details-header">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#2563EB"
                            strokeWidth="2"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" x2="8" y1="13" y2="13" />
                            <line x1="16" x2="8" y1="17" y2="17" />
                          </svg>
                          <span>Academic &amp; Incubation Profile</span>
                        </div>
                        <p
                          id="dtInfoShortDetails"
                          className="user-short-details-body"
                          style={{ margin: '4px 0 0 0' }}
                        >
                          {activeUser.short_details ??
                            'Incubation ERP member contributing to innovation initiatives and academic coordination.'}
                        </p>
                      </div>
                    </div>

                    {/* Quick Edit Form Mode */}
                    <form
                      id="dtUserQuickEditForm"
                      onSubmit={(e) =>
                        (window as any).DesktopApp?.submitDtEditUser(e)
                      }
                      className="dt-user-edit-form"
                      style={{ display: 'none' }}
                    >
                      <div className="dt-edit-photo-row">
                        <div
                          id="dtEditAvatarPreviewWrap"
                          className="dt-edit-avatar-preview"
                          onClick={() =>
                            document
                              .getElementById('dtEditUserFileInput')
                              ?.click()
                          }
                          title="Click to choose new photo"
                        >
                          <img
                            id="dtEditAvatarPreviewImg"
                            src=""
                            alt="Avatar"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: 'none',
                            }}
                          />
                          <span id="dtEditAvatarPreviewInitials">{aInit}</span>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <input
                            type="file"
                            id="dtEditUserFileInput"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) =>
                              (
                                window as any
                              ).DesktopApp?.handleDtEditUserImageSelect(e)
                            }
                          />
                          <input
                            type="hidden"
                            name="avatar_img"
                            id="dtEditUserAvatarBase64"
                            defaultValue=""
                          />
                          <button
                            type="button"
                            className="btn-secondary-desktop"
                            style={{
                              height: '32px',
                              fontSize: '12px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                            onClick={() =>
                              document
                                .getElementById('dtEditUserFileInput')
                                ?.click()
                            }
                          >
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                            >
                              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                              <circle cx="12" cy="13" r="3" />
                            </svg>
                            <span>Upload Photo</span>
                          </button>
                          <div
                            style={{
                              fontSize: '11px',
                              color: '#94A3B8',
                              marginTop: '3px',
                            }}
                          >
                            JPG, PNG, WebP or GIF (Max 5MB)
                          </div>
                        </div>
                      </div>

                      <div className="dt-edit-form-grid">
                        <div className="dt-form-group">
                          <label>Full Name *</label>
                          <input
                            type="text"
                            id="dtEditUserName"
                            name="name"
                            className="dt-form-input"
                            required
                          />
                        </div>
                        <div className="dt-form-group">
                          <label>Designation / Title</label>
                          <input
                            type="text"
                            id="dtEditUserTitle"
                            name="designation"
                            className="dt-form-input"
                          />
                        </div>
                        <div className="dt-form-group">
                          <label>Assigned Role</label>
                          <select
                            id="dtEditUserRole"
                            name="role"
                            className="dt-form-input"
                          >
                            <option value="Admin">Admin</option>
                            <option value="Faculty">Faculty / Mentor</option>
                            <option value="Student">Student / Scholar</option>
                            <option value="Staff">Staff</option>
                          </select>
                        </div>
                        <div className="dt-form-group">
                          <label>Status</label>
                          <select
                            id="dtEditUserStatus"
                            name="status"
                            className="dt-form-input"
                          >
                            <option value="Active">Active</option>
                            <option value="Pending">Pending</option>
                          </select>
                        </div>
                        <div className="dt-form-group">
                          <label>Department</label>
                          <input
                            type="text"
                            id="dtEditUserDept"
                            name="department"
                            className="dt-form-input"
                          />
                        </div>
                        <div className="dt-form-group">
                          <label>Reporting Authority</label>
                          <input
                            type="text"
                            id="dtEditUserManager"
                            name="reporting_manager"
                            className="dt-form-input"
                          />
                        </div>
                        <div className="dt-form-group">
                          <label>Email</label>
                          <input
                            type="email"
                            id="dtEditUserEmail"
                            name="email"
                            className="dt-form-input"
                          />
                        </div>
                        <div className="dt-form-group">
                          <label>Phone</label>
                          <input
                            type="text"
                            id="dtEditUserPhone"
                            name="phone"
                            className="dt-form-input"
                          />
                        </div>
                      </div>

                      <div className="dt-form-group" style={{ marginTop: '10px' }}>
                        <label>Campus / Room Location</label>
                        <input
                          type="text"
                          id="dtEditUserLoc"
                          name="location"
                          className="dt-form-input"
                        />
                      </div>

                      <div className="dt-form-grid-2" style={{ marginTop: '10px' }}>
                        <div className="dt-form-group">
                          <label>Login Username / User ID</label>
                          <input
                            type="text"
                            id="dtEditUserUsername"
                            name="user_id"
                            className="dt-form-input"
                            placeholder="Set login username"
                            autoComplete="off"
                          />
                        </div>
                        <div className="dt-form-group">
                          <label>Set New Password</label>
                          <input
                            type="password"
                            id="dtEditUserPassword"
                            name="password"
                            className="dt-form-input"
                            placeholder="Leave blank to keep current"
                            autoComplete="new-password"
                          />
                        </div>
                      </div>

                      <div className="dt-form-group" style={{ marginTop: '10px' }}>
                        <label>Incubation &amp; Academic Details</label>
                        <textarea
                          id="dtEditUserShortDetails"
                          name="short_details"
                          className="dt-form-input"
                          rows={2}
                        ></textarea>
                      </div>
                    </form>
                    </div>
                  </div>
                </div>

                {/* Section C: ERP Access Permissions Matrix (Imported from Mobile + Components Icons) */}
                <div className="dt-user-section-card">
                  <div
                    className="dt-user-section-header"
                    style={{ cursor: 'default', marginBottom: '10px' }}
                  >
                    <div className="dt-user-section-title-group">
                      <div className="dt-section-icon-box dt-icon-perm">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="dt-user-section-title">
                          ERP Access Permissions
                        </h3>
                        <p className="dt-user-section-subtitle">
                          Manage what this college user can access and evaluate
                          within the ERP system.
                        </p>
                      </div>
                    </div>

                    <div
                      className="user-permissions-role-selector"
                      style={{ flexShrink: 0 }}
                    >
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#475569',
                        }}
                      >
                        Role Preset
                      </span>
                      <select
                        id="dtPermRoleSelect"
                        className="user-role-dropdown form-select-chevron"
                        onChange={(e) =>
                          (
                            window as any
                          ).DesktopApp?.handleDtRolePresetChange(
                            e.currentTarget.value
                          )
                        }
                      >
                        <option value="Admin">Admin</option>
                        <option value="Faculty">Faculty</option>
                        <option value="Student">Student</option>
                        <option value="Staff">Staff</option>
                      </select>
                    </div>
                  </div>

                  {/* Permissions Matrix Table */}
                  <div
                    className="permission-matrix-wrap"
                    id="dtPermissionsMatrix"
                  >
                    <div className="permission-grid-header dt-perm-grid-header">
                      <div>MODULE / FEATURE</div>
                      <div>VIEW</div>
                      <div>ADD</div>
                      <div>EDIT</div>
                      <div>DELETE</div>
                      <div>DOWNLOAD</div>
                    </div>

                    {/* Group 1: Projects & Applications */}
                    <div className="permission-module-header">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2"
                      >
                        <path d="M3 21h18" />
                        <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
                        <path d="M9 9h1" />
                        <path d="M9 13h1" />
                        <path d="M9 17h1" />
                        <path d="M14 9h1" />
                        <path d="M14 13h1" />
                        <path d="M14 17h1" />
                      </svg>
                      <span>Projects &amp; Applications</span>
                    </div>
                    {Object.entries(PROJECTS_FEATURES).map(
                      ([featKey, featLabel]) => (
                        <div
                          key={`projects_${featKey}`}
                          className="permission-feature-row dt-perm-feature-row"
                        >
                          <div className="permission-feature-name">
                            {featLabel}
                          </div>
                          {ACTIONS.map((act) => (
                            <div key={act} className="permission-toggle-cell">
                              <label className="switch-toggle">
                                <input
                                  type="checkbox"
                                  data-mod="projects"
                                  data-feat={featKey}
                                  data-act={act}
                                />
                                <span className="switch-slider"></span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* Group 2: Evaluation & Scoring */}
                    <div className="permission-module-header">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2"
                      >
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      <span>Evaluation &amp; Scoring</span>
                    </div>
                    {Object.entries(EVAL_FEATURES).map(
                      ([featKey, featLabel]) => (
                        <div
                          key={`evaluation_${featKey}`}
                          className="permission-feature-row dt-perm-feature-row"
                        >
                          <div className="permission-feature-name">
                            {featLabel}
                          </div>
                          {ACTIONS.map((act) => (
                            <div key={act} className="permission-toggle-cell">
                              <label className="switch-toggle">
                                <input
                                  type="checkbox"
                                  data-mod="evaluation"
                                  data-feat={featKey}
                                  data-act={act}
                                />
                                <span className="switch-slider"></span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* Group 3: Seed Funding & Grants */}
                    <div className="permission-module-header">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2"
                      >
                        <line x1="12" y1="1" x2="12" y2="23" />
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                      </svg>
                      <span>Seed Funding &amp; Grants</span>
                    </div>
                    {Object.entries(FUND_FEATURES).map(
                      ([featKey, featLabel]) => (
                        <div
                          key={`funding_${featKey}`}
                          className="permission-feature-row dt-perm-feature-row"
                        >
                          <div className="permission-feature-name">
                            {featLabel}
                          </div>
                          {ACTIONS.map((act) => (
                            <div key={act} className="permission-toggle-cell">
                              <label className="switch-toggle">
                                <input
                                  type="checkbox"
                                  data-mod="funding"
                                  data-feat={featKey}
                                  data-act={act}
                                />
                                <span className="switch-slider"></span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* Group 4: Mentorship & Review Meetings */}
                    <div className="permission-module-header">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2"
                      >
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                      <span>Mentorship &amp; Review Meetings</span>
                    </div>
                    {Object.entries(MENTOR_FEATURES).map(
                      ([featKey, featLabel]) => (
                        <div
                          key={`mentorship_${featKey}`}
                          className="permission-feature-row dt-perm-feature-row"
                        >
                          <div className="permission-feature-name">
                            {featLabel}
                          </div>
                          {ACTIONS.map((act) => (
                            <div key={act} className="permission-toggle-cell">
                              <label className="switch-toggle">
                                <input
                                  type="checkbox"
                                  data-mod="mentorship"
                                  data-feat={featKey}
                                  data-act={act}
                                />
                                <span className="switch-slider"></span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* Group 5: Student Academic Records */}
                    <div className="permission-module-header">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2"
                      >
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                      <span>Student Academic Records</span>
                    </div>
                    {Object.entries(STUDENT_FEATURES).map(
                      ([featKey, featLabel]) => (
                        <div
                          key={`students_${featKey}`}
                          className="permission-feature-row dt-perm-feature-row"
                        >
                          <div className="permission-feature-name">
                            {featLabel}
                          </div>
                          {ACTIONS.map((act) => (
                            <div key={act} className="permission-toggle-cell">
                              <label className="switch-toggle">
                                <input
                                  type="checkbox"
                                  data-mod="students"
                                  data-feat={featKey}
                                  data-act={act}
                                />
                                <span className="switch-slider"></span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* Group 6: ERP Administration */}
                    <div className="permission-module-header">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                      <span>ERP Administration</span>
                    </div>
                    {Object.entries(ADMIN_FEATURES).map(
                      ([featKey, featLabel]) => (
                        <div
                          key={`administration_${featKey}`}
                          className="permission-feature-row dt-perm-feature-row"
                        >
                          <div className="permission-feature-name">
                            {featLabel}
                          </div>
                          {ACTIONS.map((act) => (
                            <div key={act} className="permission-toggle-cell">
                              <label className="switch-toggle">
                                <input
                                  type="checkbox"
                                  data-mod="administration"
                                  data-feat={featKey}
                                  data-act={act}
                                />
                                <span className="switch-slider"></span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Sticky Bottom Actions Footer (Discard / Save Permissions or Profile Changes) */}
              <div className="dt-user-permissions-footer">
                <button
                  type="button"
                  className="btn-perm-reset"
                  onClick={() =>
                    (window as any).DesktopApp?.handleDtBottomDiscard()
                  }
                >
                  Discard Changes
                </button>
                <button
                  type="button"
                  id="dtUserSaveBtn"
                  className="btn-perm-save"
                  onClick={() =>
                    (window as any).DesktopApp?.handleDtBottomSave()
                  }
                >
                  Save Permissions
                </button>
              </div>
            </>
          ) : (
            <div
              style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748B',
              }}
            >
              <p>No ERP users found.</p>
              <button
                type="button"
                className="dt-users-add-btn"
                onClick={() => (window as any).DesktopApp?.openAddUserModal()}
              >
                + Add User
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Desktop 3-Dots Context Action Popover Menu (Imported from Mobile #userActionSheet) */}
      <div
        id="dtUserActionMenu"
        className="dt-user-action-popover"
        style={{ display: 'none' }}
      >
        <div id="dtUserActionMenuTitle" className="popup-menu-title">
          USER OPTIONS
        </div>
        <div className="popup-menu-list">
          <button
            type="button"
            className="popup-menu-item"
            onClick={() =>
              (window as any).DesktopApp?.handleDtUserAction('view')
            }
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>View Details &amp; Permissions</span>
          </button>
          <button
            type="button"
            className="popup-menu-item"
            onClick={() =>
              (window as any).DesktopApp?.handleDtUserAction('edit')
            }
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>Edit User Info</span>
          </button>
          <button
            type="button"
            className="popup-menu-item"
            onClick={() =>
              (window as any).DesktopApp?.handleDtUserAction('whatsapp')
            }
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#16A34A"
              strokeWidth="2.1"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <span>WhatsApp Message</span>
          </button>
          <button
            type="button"
            className="popup-menu-item"
            onClick={() =>
              (window as any).DesktopApp?.handleDtUserAction('call')
            }
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.1"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <span>Call Member</span>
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
            className="popup-menu-item danger"
            onClick={() =>
              (window as any).DesktopApp?.handleDtUserAction('delete')
            }
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span>Delete User</span>
          </button>
        </div>
      </div>

      {/* Desktop Modal: Add New User (Imported from Mobile #addUserSheet + Components .team-modal) */}
      <div
        id="dtAddUserModalOverlay"
        className="desktop-modal-overlay"
        style={{ display: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (window as any).DesktopApp?.closeAddUserModal();
          }
        }}
      >
        <div className="desktop-modal-card dt-add-user-modal-card">
          <div className="dt-modal-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: '#FDF2F2',
                  color: '#7B1113',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" x2="19" y1="8" y2="14" />
                  <line x1="22" x2="16" y1="11" y2="11" />
                </svg>
              </div>
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#0F172A',
                  }}
                >
                  Add New User
                </h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                  Create an ERP account and assign role access
                </p>
              </div>
            </div>
            <button
              type="button"
              className="dt-modal-close-btn"
              onClick={() => (window as any).DesktopApp?.closeAddUserModal()}
              aria-label="Close modal"
            >
              &times;
            </button>
          </div>

          <form
            id="dtAddUserForm"
            onSubmit={(e) => (window as any).DesktopApp?.submitAddUser(e)}
          >
            <input
              type="hidden"
              name="avatar_img"
              id="dtAddUserAvatarBase64"
              defaultValue=""
            />
            <div className="dt-modal-body no-scrollbar">
              {/* Profile Image Upload Card */}
              <div className="dt-add-user-image-section">
                <div
                  className="dt-add-user-img-preview-box"
                  onClick={() =>
                    document.getElementById('dtAddUserFileInput')?.click()
                  }
                  title="Click to upload profile photo"
                >
                  <div
                    id="dtAddUserPlaceholderWrap"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      color: '#94A3B8',
                    }}
                  >
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="1.6"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                    <span style={{ fontSize: '11px', fontWeight: 600 }}>
                      Profile Image
                    </span>
                  </div>
                  <img
                    id="dtAddUserImgPreview"
                    src=""
                    alt="Preview"
                    style={{
                      display: 'none',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    Profile Photo
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                    Preferred Size: <strong>1200x630</strong> (JPG, PNG, WebP)
                  </div>
                  <input
                    type="file"
                    id="dtAddUserFileInput"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) =>
                      (window as any).DesktopApp?.handleAddUserImageSelect(e)
                    }
                  />
                  <div>
                    <button
                      type="button"
                      className="btn-secondary-desktop"
                      style={{ height: '32px', fontSize: '12px' }}
                      onClick={() =>
                        document.getElementById('dtAddUserFileInput')?.click()
                      }
                    >
                      Upload new Image
                    </button>
                  </div>
                </div>
              </div>

              <div
                className="dt-edit-form-grid"
                style={{ marginTop: '12px' }}
              >
                <div className="dt-form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    id="dtAddUserNameInput"
                    className="dt-form-input"
                    placeholder="User Full Name"
                    required
                  />
                </div>
                <div className="dt-form-group">
                  <label>Gender</label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      height: '38px',
                    }}
                  >
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        color: '#334155',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value="Male"
                        defaultChecked
                      />{' '}
                      Male
                    </label>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        color: '#334155',
                        cursor: 'pointer',
                      }}
                    >
                      <input type="radio" name="gender" value="Female" /> Female
                    </label>
                  </div>
                </div>
                <div className="dt-form-group">
                  <label>Title / Designation</label>
                  <input
                    type="text"
                    name="job_title"
                    className="dt-form-input"
                    placeholder="Job Title"
                  />
                </div>
                <div className="dt-form-group">
                  <label>Access Role *</label>
                  <select
                    name="role"
                    className="dt-form-input"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Select Role
                    </option>
                    <option value="Admin">Admin</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Student">Student</option>
                    <option value="Staff">Staff</option>
                  </select>
                </div>
                <div className="dt-form-group">
                  <label>Mobile</label>
                  <input
                    type="tel"
                    name="phone"
                    className="dt-form-input"
                    placeholder="Mobile Number"
                  />
                </div>
                <div className="dt-form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    className="dt-form-input"
                    placeholder="name@iibc.edu"
                    required
                  />
                </div>
                <div className="dt-form-group">
                  <label>Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="password"
                      id="dtAddUserPasswordInput"
                      name="password"
                      className="dt-form-input"
                      placeholder="Min. 6 characters"
                      style={{ paddingRight: '38px' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        (window as any).DesktopApp?.toggleAddUserPassword()
                      }
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#64748B',
                        display: 'flex',
                      }}
                      aria-label="Toggle Password Visibility"
                    >
                      <svg
                        id="dtEyeOpen"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <svg
                        id="dtEyeClosed"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        style={{ display: 'none' }}
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="dt-form-group">
                  <label>LinkedIn Link</label>
                  <input
                    type="url"
                    name="linkedin"
                    className="dt-form-input"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </div>
            </div>

            <div className="dt-modal-footer">
              <button
                type="button"
                className="btn-secondary-desktop"
                onClick={() => (window as any).DesktopApp?.closeAddUserModal()}
              >
                Discard
              </button>
              <button
                type="submit"
                id="dtAddUserSubmitBtn"
                className="btn-primary-desktop"
                style={{ background: '#7B1113', borderColor: '#7B1113' }}
              >
                Save User
              </button>
            </div>
          </form>
        </div>
      </div>

      <script
        id="dtInitialUsersJson"
        type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(userList) }}
      />
    </>
  );
}
