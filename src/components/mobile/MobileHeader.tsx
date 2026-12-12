'use client';

import React from 'react';
import type { AuthUser } from '@/lib/auth';

export interface MobileHeaderProps {
  user?: Partial<AuthUser> | null;
  counts?: Record<string, number>;
  totalCount?: number;
  pageTitle?: string;
  pageSubtitle?: string;
  headerUserInitials?: string;
}

export default function MobileHeader({
  user,
  counts,
  totalCount,
  pageTitle,
  pageSubtitle,
  headerUserInitials,
}: MobileHeaderProps) {
  const resolvedTotal = counts?.All ?? totalCount ?? 36;
  const resolvedTitle = 'Atharva University Mumbai';
  const resolvedSubtitle = 'Powered By IIBC';
  const resolvedInitials = user?.avatar_initials ?? headerUserInitials ?? 'AB';
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isSuperAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    user?.emp_id === 'IIBC_SUPERADMIN';
  const isAdminUser =
    isSuperAdminUser ||
    roleLower === 'admin' ||
    roleLower === 'manager';
  const isStudentUser = roleLower === 'student';

  const openSheet = (sheetId: string) => {
    (window as unknown as { SheetManager?: { open: (id: string) => void } }).SheetManager?.open(sheetId);
  };

  return (
    <header className="app-header">
      <div className="brand-wrapper">
        <div
          className="brand-icon-box"
          style={{
            padding: '2px',
            overflow: 'hidden',
            background: '#FFFFFF',
            border: '1.5px solid rgba(212, 175, 55, 0.55)',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.12)',
          }}
        >
          <img
            src="/assets/images/aum_header_logo.jpg"
            alt="Atharva University Mumbai"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
        <div className="brand-text">
          <h1>{resolvedTitle}</h1>
          <p style={{ fontSize: '10.5px' }}>{resolvedSubtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        {/* Share Faculty Form Button (Admin only, hidden for Super Admin) */}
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
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </a>
        )}

        {/* Share Already Funded Project Form Button (Admin only, hidden for Super Admin) */}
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

        {/* Notification Bell Icon with Red Dot (Admin & Super Admin only) */}
        {isAdminUser && (
          <button
            type="button"
            className="btn-icon-header"
            onClick={() =>
              (window as unknown as { openAnnouncementsPanel?: (compose?: boolean) => void }).openAnnouncementsPanel?.(false)
            }
            title="Announcements"
            aria-label="Announcements"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span className="header-notification-dot"></span>
          </button>
        )}

        {/* User Avatar Circle */}
        <div
          className="user-avatar-circle"
          onClick={() => openSheet('userProfileSheet')}
          title="User Profile"
        >
          {resolvedInitials}
        </div>
      </div>
    </header>
  );
}
