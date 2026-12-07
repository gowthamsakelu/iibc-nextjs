'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface DesktopHeaderProps {
  user?: Record<string, any> | null;
  counts?: Record<string, number>;
  totalCount?: number;
  activePath?: string;
  children?: React.ReactNode;
}

export default function DesktopHeader({
  user,
  counts,
  totalCount,
  activePath = '/',
  children,
}: DesktopHeaderProps) {
  const currentUri = activePath || '/';
  const isProjectsActive =
    currentUri === '/' ||
    currentUri.startsWith('/projects') ||
    currentUri.startsWith('/index.php');
  const isUsersActive = currentUri.startsWith('/users');

  const totalProjectsCount = counts?.All ?? totalCount ?? 86;

  const loggedUser = user ?? {};
  const hdrUserName = String(loggedUser.name ?? 'Admin').trim();
  const hdrUserRole = String(loggedUser.role ?? 'Admin').trim();
  const hdrUserDesignation = String(loggedUser.designation ?? '').trim();
  const hdrUserEmail = String(loggedUser.email ?? loggedUser.emp_id ?? '').trim();
  const hdrUserAvatar = String(loggedUser.avatar_img ?? '').trim();
  let hdrUserInitials = String(loggedUser.avatar_initials ?? '').trim();
  if (hdrUserInitials === '' && hdrUserName !== '') {
    const parts = hdrUserName.split(/\s+/);
    hdrUserInitials = (
      (parts[0]?.[0] ?? 'A') + (parts[1]?.[0] ?? '')
    ).toUpperCase();
  }
  if (hdrUserInitials === '') hdrUserInitials = 'AD';
  const hdrRoleDisplay =
    hdrUserDesignation !== ''
      ? `${hdrUserRole} • ${hdrUserDesignation}`
      : hdrUserRole;

  const roleLower = hdrUserRole.toLowerCase();
  const isSuperAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    String(loggedUser.emp_id || '') === 'IIBC_SUPERADMIN';
  const isAdminUser = isSuperAdminUser || roleLower === 'admin' || roleLower === 'manager';
  const isFacultyUser = roleLower === 'faculty' || roleLower === 'mentor';
  const isStudentUser = roleLower === 'student';

  const [profileOpen, setProfileOpen] = useState(false);
  const profileWrapRef = useRef<HTMLDivElement | null>(null);

  // Navbar Project Unique ID Lookup for Faculty/Admin Evaluation
  const [navSearchQuery, setNavSearchQuery] = useState('');
  const [navLookupResult, setNavLookupResult] = useState<any>(null);
  const [navLookupOpen, setNavLookupOpen] = useState(false);
  const [navLookupLoading, setNavLookupLoading] = useState(false);
  const navSearchWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!(isFacultyUser || isAdminUser)) return;
    const q = navSearchQuery.trim();
    if (!q || q.length < 2) {
      setNavLookupResult(null);
      setNavLookupOpen(false);
      return;
    }
    const timer = setTimeout(async () => {
      setNavLookupLoading(true);
      try {
        const res = await fetch(`/api/evaluation/lookup?project_id=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (res.ok && data.success && data.project) {
          setNavLookupResult(data);
          setNavLookupOpen(true);
        } else {
          setNavLookupResult(null);
          setNavLookupOpen(false);
        }
      } catch {
        setNavLookupResult(null);
        setNavLookupOpen(false);
      } finally {
        setNavLookupLoading(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [navSearchQuery, isFacultyUser, isAdminUser]);

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (
        profileWrapRef.current &&
        !profileWrapRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
      if (
        navSearchWrapRef.current &&
        !navSearchWrapRef.current.contains(e.target as Node)
      ) {
        setNavLookupOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setNavLookupOpen(false);
      }
    };
    document.addEventListener('mousedown', handleDocClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleDocClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div id="desktop-view-slot" className="view-slot-desktop">
      <div className="desktop-layout">
        {/* Main Desktop Area (Full Width without Left Sidebar) */}
        <main className="desktop-main" style={{ width: '100%' }}>
          {/* Top Header with Brand, Quick Nav, Omnibox Search, Users, Message, Bell & Add CTA */}
          <header className="desktop-top-header">
            <div
              className="desktop-header-left"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                minWidth: 0,
                flex: 1,
              }}
            >
              {/* Brand */}
              <a
                href="/projects"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textDecoration: 'none',
                  flexShrink: 0,
                }}
              >
                <div
                  className="brand-icon-box"
                  style={{
                    padding: '2px',
                    overflow: 'hidden',
                    background: '#FFFFFF',
                    border: '1.5px solid rgba(235, 167, 60, 0.45)',
                    boxShadow: '0 2px 8px rgba(123, 17, 19, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                  }}
                >
                  <img
                    src="/assets/images/atharva_university_logo.jpg"
                    alt="Atharva University Mumbai"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>
                <div className="brand-text-col">
                  <h2
                    style={{
                      fontSize: '15px',
                      fontWeight: 800,
                      color: '#0F172A',
                      margin: 0,
                      lineHeight: 1.15,
                    }}
                  >
                    Atharva University Mumbai
                  </h2>
                  <p
                    style={{
                      fontSize: '11px',
                      color: '#64748B',
                      margin: 0,
                      fontWeight: 600,
                    }}
                  >
                    IIBC
                  </p>
                </div>
              </a>

              {/* Primary Top Navigation Links (Users & Project) */}
              <nav
                className="desktop-top-nav"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  paddingLeft: '12px',
                  borderLeft: '1px solid #E2E8F0',
                  flexShrink: 0,
                }}
              >
                {isAdminUser && (
                  <a
                    href="/users"
                    id="desktopTopUsersNav"
                    className={`dt-top-nav-pill ${isUsersActive ? 'active' : ''}`}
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
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <span>Users</span>
                  </a>
                )}
                <a
                  href="/projects"
                  id="desktopTopProjectNav"
                  className={`dt-top-nav-pill ${isProjectsActive ? 'active' : ''}`}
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
                    <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                    <rect width="20" height="14" x="2" y="6" rx="2" />
                  </svg>
                  <span>Project</span>
                  {!isUsersActive && (
                    <span className="dt-top-nav-badge">{totalProjectsCount}</span>
                  )}
                </a>
              </nav>

              {/* Omnibox Search (also supports IIBC Unique ID evaluation lookup for Faculty) */}
              <div
                ref={navSearchWrapRef}
                className="desktop-search-wrapper"
                style={{ maxWidth: '380px', width: '100%', minWidth: '180px', position: 'relative' }}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  id="desktopHeaderSearch"
                  value={navSearchQuery}
                  onChange={(e) => setNavSearchQuery(e.target.value)}
                  onFocus={() => { if (navLookupResult) setNavLookupOpen(true); }}
                  placeholder={isFacultyUser || isAdminUser ? 'Search project or enter IIBC Unique ID to evaluate...' : 'Search by project title, code, or lead...'}
                />
                {navLookupOpen && navLookupResult?.project && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      left: 0,
                      right: 0,
                      background: '#FFFFFF',
                      border: '1.5px solid #FECDD3',
                      borderRadius: '12px',
                      boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16)',
                      zIndex: 1600,
                      padding: '10px 12px',
                    }}
                  >
                    <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#7B1113', textTransform: 'uppercase', marginBottom: '4px' }}>
                      {navLookupLoading ? 'Looking up...' : 'Project Found • Click to Evaluate'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = navLookupResult;
                        setNavLookupOpen(false);
                        window.dispatchEvent(
                          new CustomEvent('iibc:open-faculty-eval', {
                            detail: {
                              projectId: res.project.registration_reference || String(res.project.id),
                              lookupData: res,
                            },
                          })
                        );
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: '#FDF2F2',
                        border: '1px solid #FECDD3',
                        borderRadius: '10px',
                        padding: '10px 12px',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                          {navLookupResult.project.title}
                        </span>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: '#7B1113', background: '#FFFFFF', padding: '2px 7px', borderRadius: '6px', border: '1px solid #FECDD3', fontFamily: 'monospace' }}>
                          {navLookupResult.project.registration_reference || `IIBC-${navLookupResult.project.id}`}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '3px' }}>
                        Lead: <strong>{navLookupResult.project.lead_name}</strong> • Mentor: <strong>{navLookupResult.project.mentor_name || 'Unassigned'}</strong>
                      </div>
                      <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#7B1113', marginTop: '5px' }}>
                        Open Project &amp; Evaluate Marks →
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div
              className="desktop-header-actions"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flexShrink: 0,
              }}
            >
              {/* 1. Message / Admin Chat Trigger (Admin & Super Admin only) */}
              {isAdminUser && (
                <div className="desktop-chat-wrapper" style={{ position: 'relative' }}>
                <button
                  type="button"
                  id="desktopHeaderChatBtn"
                  className="icon-chat-header-btn"
                  title="Admin Project Discussion"
                  aria-label="Admin Project Discussion"
                  onClick={() => (window as any).DesktopApp?.openChatModal()}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                    color: '#7B1113',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                  <span
                    className="chat-badge-pulse"
                    id="desktopAdminChatPulseDot"
                    style={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#10B981',
                      border: '1.5px solid #FFFFFF',
                    }}
                  ></span>
                </button>
              </div>
              )}

              {/* 2. Bell Notification Icon */}
              <div
                className="desktop-notification-wrapper"
                style={{ position: 'relative' }}
              >
                <button
                  type="button"
                  id="desktopHeaderBellBtn"
                  className="icon-bell-btn"
                  title="Announcements"
                  aria-label="Announcements"
                  onClick={() =>
                    (window as unknown as { openAnnouncementsPanel?: (compose?: boolean) => void }).openAnnouncementsPanel?.(false)
                  }
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                    color: '#475569',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  <span
                    className="bell-dot"
                    style={{
                      position: 'absolute',
                      top: '7px',
                      right: '7px',
                      width: '8px',
                      height: '8px',
                      background: '#EF4444',
                      borderRadius: '50%',
                      border: '2px solid #FFFFFF',
                    }}
                  ></span>
                </button>
              </div>

              {/* Share Faculty Registration Link Button (Admin & Super Admin only) */}
              {isAdminUser && (
                <div style={{ position: 'relative' }}>
                  <a
                    href="/faculty-registration"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Share Faculty Registration Form (Atharva University Mumbai)"
                    style={{
                      background: '#F0FDF4',
                      color: '#166534',
                      border: '1.5px solid #BBF7D0',
                      height: '38px',
                      padding: '0 13px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      boxShadow: '0 2px 4px rgba(22, 101, 52, 0.08)',
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                    <span>Share Faculty Form</span>
                  </a>
                </div>
              )}

              {/* Share Already Funded Project Form Button (Admin & Super Admin only) */}
              {isAdminUser && (
                <div style={{ position: 'relative' }}>
                  <a
                    href="/funded-project-registration"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Share Already Funded Project Registration Form"
                    style={{
                      background: '#FFFBEB',
                      color: '#92400E',
                      border: '1.5px solid #FDE68A',
                      height: '38px',
                      padding: '0 13px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      boxShadow: '0 2px 4px rgba(146, 64, 14, 0.08)',
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="1" x2="12" y2="23" />
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                    <span>Share Funded Form</span>
                  </a>
                </div>
              )}

              {/* 3. Add Button (Add User on /users for Admins, Add Project elsewhere for all roles) */}
              {isUsersActive && isAdminUser ? (
                <button
                  type="button"
                  className="btn-apply-desktop"
                  id="desktopHeaderAddUserBtn"
                  onClick={() => (window as any).DesktopApp?.openAddUserModal()}
                  style={{
                    background: '#7B1113',
                    color: '#FFFFFF',
                    border: 'none',
                    height: '38px',
                    padding: '0 16px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: '0 2px 5px rgba(123, 17, 19, 0.2)',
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
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Add User</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-apply-desktop"
                  id="desktopHeaderApplyBtn"
                  onClick={() =>
                    (window as any).DesktopApp?.openApplyPopup('manual')
                  }
                  style={{
                    background: '#7B1113',
                    color: '#FFFFFF',
                    border: 'none',
                    height: '38px',
                    padding: '0 16px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: '0 2px 5px rgba(123, 17, 19, 0.2)',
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
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Add Project</span>
                </button>
              )}

              {/* 4. Logged-In Account Profile Photo & Dropdown (Name, Role, Logout) */}
              <div
                ref={profileWrapRef}
                id="desktopHeaderProfileWrap"
                style={{ position: 'relative', flexShrink: 0 }}
              >
                <button
                  type="button"
                  id="desktopHeaderProfileBtn"
                  title={`${hdrUserName} (${hdrUserRole})`}
                  aria-label="Account profile"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    border: profileOpen ? '2px solid #7B1113' : '2px solid #FECDD3',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    padding: 0,
                    overflow: 'hidden',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 800,
                    boxShadow: profileOpen ? '0 0 0 3px rgba(123, 17, 19, 0.14)' : 'none',
                    transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
                  }}
                >
                  {hdrUserAvatar !== '' ? (
                    <img
                      src={hdrUserAvatar}
                      alt={hdrUserName}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <span>{hdrUserInitials}</span>
                  )}
                </button>

                <div
                  id="desktopProfileDropdown"
                  role="menu"
                  style={{
                    display: profileOpen ? 'block' : 'none',
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: '240px',
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    boxShadow: '0 12px 32px rgba(15, 23, 42, 0.14)',
                    zIndex: 1500,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      padding: '12px 14px',
                      background: '#FDF2F2',
                      borderBottom: '1px solid #FECDD3',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1.5px solid #FECDD3',
                        background: '#FFFFFF',
                        color: '#7B1113',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12.5px',
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {hdrUserAvatar !== '' ? (
                        <img
                          src={hdrUserAvatar}
                          alt={hdrUserName}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                          }}
                        />
                      ) : (
                        <span>{hdrUserInitials}</span>
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        id="desktopProfileHolderName"
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 800,
                          color: '#0F172A',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {hdrUserName}
                      </div>
                      <div
                        id="desktopProfileHolderRole"
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#7B1113',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {hdrRoleDisplay}
                      </div>
                      {hdrUserEmail !== '' && (
                        <div
                          style={{
                            fontSize: '10.5px',
                            color: '#64748B',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            marginTop: '1px',
                          }}
                        >
                          {hdrUserEmail}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ padding: '6px' }}>
                    <a
                      href="/logout"
                      id="desktopProfileSignoutBtn"
                      role="menuitem"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '9px 10px',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        color: '#7B1113',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        transition: 'background 0.15s ease',
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.background = '#FDF2F2';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      <span>Logout</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Scrollable Body Slot */}
          <div
            className="desktop-body"
            style={{
              flex: 1,
              padding: '20px 24px',
              overflow: 'hidden',
              height: 'calc(100vh - 64px)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
