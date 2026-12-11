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
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isAdminForScripts =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    roleLower === 'admin' ||
    roleLower === 'manager' ||
    user?.emp_id === 'IIBC_SUPERADMIN';

  useEffect(() => {
    let active = true;

    const loadScript = (src: string) => {
      const existing = document.querySelector(`script[data-iibc-src="${src}"]`);
      if (existing) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.setAttribute('data-iibc-src', src);
        script.onload = () => resolve();
        script.onerror = () => resolve();
        document.body.appendChild(script);
      });
    };

    async function ensureScriptsLoaded() {
      const win = window as unknown as {
        __iibcDomReadyDispatched?: boolean;
        DesktopApp?: { init?: () => void };
        SheetManager?: { init?: () => void };
        initMobileAppDom?: () => void;
      };

      const isDesktop = window.innerWidth >= 1024;
      const scriptsToLoad = [
        isDesktop ? '/assets/js/desktop.js' : '/assets/js/app.js',
        '/assets/js/bottom-sheet.js',
        ...(isAdminForScripts ? ['/assets/js/admin-chat.js'] : []),
      ];

      await Promise.all(scriptsToLoad.map(loadScript));
      if (!active) return;

      if (!win.__iibcDomReadyDispatched && document.readyState !== 'loading') {
        win.__iibcDomReadyDispatched = true;
        document.dispatchEvent(new Event('DOMContentLoaded'));
      }

      win.SheetManager?.init?.();
      if (window.innerWidth >= 1024) {
        win.DesktopApp?.init?.();
      } else {
        win.initMobileAppDom?.();
      }
    }

    ensureScriptsLoaded();

    const onResize = () => {
      const win = window as unknown as {
        DesktopApp?: { init?: () => void };
        initMobileAppDom?: () => void;
      };
      if (window.innerWidth >= 1024 && typeof win.DesktopApp?.init !== 'function') {
        loadScript('/assets/js/desktop.js').then(() => {
          if (active) win.DesktopApp?.init?.();
        });
      } else if (window.innerWidth < 1024 && typeof win.initMobileAppDom !== 'function') {
        loadScript('/assets/js/app.js').then(() => {
          if (active) win.initMobileAppDom?.();
        });
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      active = false;
      window.removeEventListener('resize', onResize);
    };
  }, [activePath, isAdminForScripts]);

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
