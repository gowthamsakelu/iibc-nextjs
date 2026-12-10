'use client';

import React, { useEffect } from 'react';
import DesktopHeader from '@/components/desktop/DesktopHeader';
import DesktopFooter from '@/components/desktop/DesktopFooter';
import DesktopProjects from '@/components/desktop/DesktopProjects';
import DesktopDashboard from '@/components/desktop/DesktopDashboard';
import DesktopUsers from '@/components/desktop/DesktopUsers';
import DesktopAnnouncements from '@/components/desktop/DesktopAnnouncements';
import MobileHeader from '@/components/mobile/MobileHeader';
import BottomNav from '@/components/mobile/BottomNav';
import AllModals from '@/components/modals/AllModals';
import type { AuthUser } from '@/lib/auth';
import type { ProjectRecord } from '@/lib/services/projects';
import type { UserRecord } from '@/lib/services/users';

export interface AppShellProps {
  user: AuthUser;
  activePath: string;
  pageTitle?: string;
  pageSubtitle?: string;
  projects?: ProjectRecord[];
  counts?: Record<string, number>;
  users?: UserRecord[];
  userCounts?: Record<string, number>;
  notifications?: Record<string, unknown>[];
  mobileContent: React.ReactNode;
}

const CLIENT_SCRIPTS = [
  '/assets/js/desktop.js',
  '/assets/js/bottom-sheet.js',
  '/assets/js/app.js',
  '/assets/js/admin-chat.js',
];

export default function AppShell({
  user,
  activePath,
  pageTitle = 'IIBC Incubation',
  pageSubtitle,
  projects = [],
  counts = {},
  users = [],
  userCounts = {},
  notifications = [],
  mobileContent,
}: AppShellProps) {
  useEffect(() => {
    let active = true;

    async function ensureScriptsLoaded() {
      const win = window as unknown as {
        __iibcScriptsPromise?: Promise<void>;
        __iibcDomReadyDispatched?: boolean;
        DesktopApp?: { init?: () => void };
        SheetManager?: { init?: () => void };
        initMobileAppDom?: () => void;
      };

      if (!win.__iibcScriptsPromise) {
        win.__iibcScriptsPromise = (async () => {
          for (const src of CLIENT_SCRIPTS) {
            const existing = document.querySelector(`script[data-iibc-src="${src}"]`);
            if (existing) continue;

            await new Promise<void>((resolve) => {
              const script = document.createElement('script');
              script.src = src;
              script.async = false;
              script.setAttribute('data-iibc-src', src);
              script.onload = () => resolve();
              script.onerror = () => resolve();
              document.body.appendChild(script);
            });
          }
        })();
      }

      await win.__iibcScriptsPromise;
      if (!active) return;

      if (!win.__iibcDomReadyDispatched && document.readyState !== 'loading') {
        win.__iibcDomReadyDispatched = true;
        document.dispatchEvent(new Event('DOMContentLoaded'));
      }

      win.SheetManager?.init?.();
      win.initMobileAppDom?.();
      if (typeof win.DesktopApp?.init === 'function') {
        win.DesktopApp.init();
      }
    }

    ensureScriptsLoaded();
    return () => {
      active = false;
    };
  }, [activePath]);

  const renderDesktopBody = () => {
    if (activePath.startsWith('/announcements')) {
      return <DesktopAnnouncements user={user} />;
    }
    if (activePath.startsWith('/dashboard')) {
      return <DesktopDashboard projects={projects} user={user} />;
    }
    if (activePath.startsWith('/users') || activePath === '/user' || activePath === '/applications') {
      return <DesktopUsers users={users} counts={userCounts} userCounts={userCounts} />;
    }
    return <DesktopProjects projects={projects} user={user} />;
  };

  const formattedNotifications = notifications.map((n) => ({
    id: Number(n.id),
    title: String(n.title || ''),
    message: String(n.message || ''),
    type: String(n.type || 'alert'),
    time_ago: String(n.time_ago || 'Just now'),
    is_read: Boolean(n.is_read),
  }));

  return (
    <>
      <DesktopHeader user={user} counts={counts} totalCount={counts.All ?? projects.length} activePath={activePath}>
        {renderDesktopBody()}
      </DesktopHeader>
      <DesktopFooter />

      <div id="mobile-view-slot" className="view-slot-mobile">
        <div className="app-container">
          <MobileHeader
            user={user}
            pageTitle={pageTitle}
            pageSubtitle={pageSubtitle}
            totalCount={counts.All ?? projects.length}
          />
          {mobileContent}
          <AllModals
            user={user}
            counts={counts}
            notifications={formattedNotifications}
            projects={projects}
          />
          <BottomNav activePath={activePath} user={user} />
        </div>
      </div>
    </>
  );
}
