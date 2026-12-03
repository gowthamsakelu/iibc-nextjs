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
  const resolvedTitle = pageTitle ?? 'IIBC Incubation';
  const resolvedSubtitle = pageSubtitle ?? `Projects • ${resolvedTotal} Total`;
  const resolvedInitials = user?.avatar_initials ?? headerUserInitials ?? 'AB';
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    roleLower === 'admin' ||
    roleLower === 'manager' ||
    user?.emp_id === 'IIBC_SUPERADMIN';

  const openSheet = (sheetId: string) => {
    (window as unknown as { SheetManager?: { open: (id: string) => void } }).SheetManager?.open(sheetId);
  };

  return (
    <header className="app-header">
      <div className="brand-wrapper">
        <div
          className="brand-icon-box"
          style={{
            padding: 0,
            overflow: 'hidden',
            background: '#7B1113',
            border: '1.5px solid rgba(235, 167, 60, 0.45)',
            boxShadow: '0 3px 8px rgba(123, 17, 19, 0.3)',
          }}
        >
          <img
            src="/assets/images/iibc_emblem.jpg"
            alt="IIBC"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div className="brand-text">
          <h1>{resolvedTitle}</h1>
          <p>{resolvedSubtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        {/* Share Faculty Form Button (Admin & Super Admin only) */}
        {isAdminUser && (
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

        {/* Notification Bell Icon with Red Dot (Matching Reference Image) */}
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
