'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { AuthUser } from '@/lib/auth';

export interface BottomNavProps {
  activePath?: string;
  user?: Partial<AuthUser> | null;
}

export default function BottomNav({ activePath, user }: BottomNavProps) {
  const pathname = usePathname();
  const currentUri = activePath ?? pathname ?? '/';
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isAdminUser =
    Boolean(user) &&
    (roleLower === 'super admin' ||
      roleLower === 'super administrator' ||
      roleLower === 'admin' ||
      roleLower === 'manager' ||
      user?.emp_id === 'IIBC_SUPERADMIN');

  const isStudentUser = Boolean(user) && roleLower === 'student';
  const isFacultyUser =
    Boolean(user) &&
    (roleLower === 'faculty' || roleLower === 'mentor' || roleLower === 'pf committee');

  if (!isAdminUser && !isStudentUser && !isFacultyUser) {
    return null;
  }

  if (isStudentUser || isFacultyUser) {
    return (
      <nav className="bottom-nav-bar">
        <Link
          href="/projects"
          className={`nav-item ${currentUri === '/' || currentUri.startsWith('/projects') ? 'active' : ''}`}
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
            <path d="M3 21h18"></path>
            <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"></path>
            <path d="M9 9h1"></path>
            <path d="M9 13h1"></path>
            <path d="M9 17h1"></path>
            <path d="M14 9h1"></path>
            <path d="M14 13h1"></path>
            <path d="M14 17h1"></path>
          </svg>
          <span>Projects</span>
        </Link>

        <Link
          href="/announcements"
          className={`nav-item ${currentUri.startsWith('/announcements') ? 'active' : ''}`}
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
            <path d="m3 11 18-5v12L3 13v-2z"></path>
            <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>
          </svg>
          <span>Announcements</span>
        </Link>

        {isFacultyUser ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const win = window as unknown as {
                lookupMobileProjectById?: (v: string) => void;
                cancelMobileProjectIdLookup?: () => void;
              };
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
              gap: '4px',
              flex: '1.35',
              maxWidth: '175px',
              background: '#F8FAFC',
              border: '1px solid #CBD5E1',
              borderRadius: '9px',
              padding: '3px 4px 3px 7px',
              margin: '0 4px',
            }}
          >
            <input
              id="mobileFacultyProjectIdInput"
              type="text"
              placeholder="Project ID..."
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
                if (pasted) {
                  setTimeout(() => (window as unknown as { lookupMobileProjectById?: (v: string) => void }).lookupMobileProjectById?.(pasted), 20);
                }
              }}
              style={{
                flex: 1,
                minWidth: 0,
                width: '100%',
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '11.5px',
                color: '#0F172A',
                fontWeight: 600,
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
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '10.5px',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              Find
            </button>
          </form>
        ) : (
        <div
          className="nav-item"
          aria-disabled="true"
          style={{
            opacity: 0.65,
            cursor: 'not-allowed',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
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
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>Calendar</span>
          <span
            style={{
              fontSize: '8.5px',
              fontWeight: 800,
              color: '#7B1113',
              background: '#FEE2E2',
              border: '1px solid #FECACA',
              padding: '1px 5px',
              borderRadius: '999px',
              lineHeight: 1.15,
              marginTop: '1px',
            }}
          >
            Coming Soon
          </span>
        </div>
        )}
      </nav>
    );
  }

  return (
    <nav className="bottom-nav-bar">
      <Link href="/dashboard" className={`nav-item ${currentUri === '/dashboard' ? 'active' : ''}`}>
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
          <rect x="3" y="3" width="7" height="7"></rect>
          <rect x="14" y="3" width="7" height="7"></rect>
          <rect x="14" y="14" width="7" height="7"></rect>
          <rect x="3" y="14" width="7" height="7"></rect>
        </svg>
        <span>Dashboard</span>
      </Link>

      <Link
        href="/projects"
        className={`nav-item ${currentUri === '/' || currentUri === '/projects' ? 'active' : ''}`}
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
          <path d="M3 21h18"></path>
          <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"></path>
          <path d="M9 9h1"></path>
          <path d="M9 13h1"></path>
          <path d="M9 17h1"></path>
          <path d="M14 9h1"></path>
          <path d="M14 13h1"></path>
          <path d="M14 17h1"></path>
        </svg>
        <span>Projects</span>
      </Link>

      {isAdminUser && (
        <Link
          href="/users"
          className={`nav-item ${['/users', '/user', '/applications'].includes(currentUri) ? 'active' : ''}`}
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
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>User</span>
        </Link>
      )}

      <Link href="/calendar" className={`nav-item ${currentUri === '/calendar' ? 'active' : ''}`}>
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
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <span>Calendar</span>
      </Link>

      <Link href="/more" className={`nav-item ${currentUri === '/more' ? 'active' : ''}`}>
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
          <circle cx="12" cy="12" r="1.5"></circle>
          <circle cx="19" cy="12" r="1.5"></circle>
          <circle cx="5" cy="12" r="1.5"></circle>
          <circle cx="12" cy="5" r="1.5"></circle>
          <circle cx="12" cy="19" r="1.5"></circle>
        </svg>
        <span>More</span>
      </Link>
    </nav>
  );
}
