'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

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
  const isAnnouncementsActive = currentUri.startsWith('/announcements');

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
      ? `${hdrUserRole}  ${hdrUserDesignation}`
      : hdrUserRole;

  const roleLower = hdrUserRole.toLowerCase();
  const isSuperAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    String(loggedUser.emp_id || '') === 'IIBC_SUPERADMIN';
  const isAdminUser = isSuperAdminUser || roleLower === 'admin' || roleLower === 'manager';
  const isFacultyUser = roleLower === 'faculty' || roleLower === 'mentor' || roleLower === 'pf committee';
  const isStudentUser = roleLower === 'student';

  const [profileOpen, setProfileOpen] = useState(false);
  const profileWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (
        profileWrapRef.current &&
        !profileWrapRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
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
                    Powered By IIBC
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
                {isAdminUser && !isSuperAdminUser && (
                  <Link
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
                  </Link>
                )}
                <Link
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
                  {!isUsersActive && !isAnnouncementsActive && (
                    <span className="dt-top-nav-badge">{totalProjectsCount}</span>
                  )}
                </Link>
                {(isStudentUser || isFacultyUser || isAdminUser) && (
                  <Link
                    href="/announcements"
                    id="desktopTopAnnouncementsNav"
                    className={`dt-top-nav-pill ${isAnnouncementsActive ? 'active' : ''}`}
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
                      <path d="m3 11 18-5v12L3 13v-2z" />
                      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                    </svg>
                    <span>Announcements</span>
                  </Link>
                )}
              </nav>

              {(isFacultyUser || isSuperAdminUser) && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const btn = document.getElementById('facultyProjectIdActionBtn');
                    if (btn?.getAttribute('data-mode') === 'cancel') {
                      (window as any).DesktopApp?.cancelProjectIdLookup?.();
                      return;
                    }
                    const input = document.getElementById('facultyProjectIdSearchInput') as HTMLInputElement | null;
                    const val = input?.value?.trim() || '';
                    if (val) {
                      (window as any).DesktopApp?.lookupProjectById(val);
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginLeft: '10px',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '3px 6px 3px 10px',
                    height: '34px',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    id="facultyProjectIdSearchInput"
                    type="text"
                    placeholder="Paste Project ID..."
                    onInput={() => {
                      const btn = document.getElementById('facultyProjectIdActionBtn') as HTMLButtonElement | null;
                      if (btn && btn.getAttribute('data-mode') === 'cancel') {
                        btn.setAttribute('data-mode', 'find');
                        btn.textContent = 'Find';
                        btn.title = 'Find Project';
                        btn.style.background = '#7B1113';
                        btn.style.color = '#FFFFFF';
                        btn.style.border = 'none';
                      }
                    }}
                    onPaste={(e) => {
                      const pasted = e.clipboardData?.getData('text')?.trim();
                      if (pasted) {
                        setTimeout(() => (window as any).DesktopApp?.lookupProjectById(pasted), 20);
                      }
                    }}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      outline: 'none',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      width: '150px',
                      fontWeight: 500,
                    }}
                  />
                  <button
                    type="submit"
                    id="facultyProjectIdActionBtn"
                    data-mode="find"
                    title="Find Project"
                    style={{
                      border: 'none',
                      background: '#7B1113',
                      color: '#FFFFFF',
                      borderRadius: '7px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Find
                  </button>
                </form>
              )}

            </div>

            {/* Right Actions */}
            <div
              className="desktop-header-actions"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexShrink: 0,
              }}
            >
              {isAdminUser && !isSuperAdminUser && (
                <a
                  href="/faculty-registration"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-icon-header"
                  title="Faculty Registration Form"
                  aria-label="Share Faculty Form"
                  style={{
                    background: '#F0FDF4',
                    color: '#166534',
                    border: '1px solid #BBF7D0',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                </a>
              )}

              {isAdminUser && !isSuperAdminUser && (
                <a
                  href="/funded-project-registration"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-icon-header"
                  title="Share Funded Project Form"
                  aria-label="Share Funded Project Form"
                  style={{
                    background: '#FFFBEB',
                    color: '#92400E',
                    border: '1px solid #FDE68A',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </a>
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
