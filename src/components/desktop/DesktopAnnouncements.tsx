'use client';

import React from 'react';
import type { AuthUser } from '@/lib/auth';

export default function DesktopAnnouncements({
  user: _user,
}: {
  user?: AuthUser | null;
}) {
  return (
    <div
      className="desktop-workspace-split"
      id="desktopAnnouncementsSplit"
      style={{
        display: 'flex',
        gap: '8px',
        height: '100%',
        minHeight: 0,
        alignItems: 'stretch',
      }}
    >
      {/* ============================================================= */}
      {/* LEFT PANEL: Imported from Project Page (Empty)                */}
      {/* ============================================================= */}
      <div
        className="desktop-projects-left-panel"
        id="desktopAnnouncementsLeftPanel"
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
      />

      {/* ============================================================= */}
      {/* RIGHT PANEL: Imported from Project Page (Empty)               */}
      {/* ============================================================= */}
      <aside
        className="desktop-projects-right-panel desktop-details-drawer open"
        id="desktopAnnouncementsRightPanel"
      />
    </div>
  );
}
