'use client';

import React from 'react';

export default function DesktopFooter() {
  return (
    /* Desktop Admin Discussion Modal Host (Reuses mobile adminChatSheet 1:1 without modifying mobile) */
    <div
      id="desktopChatModalOverlay"
      className="asg-overlay sheet-overlay"
      style={{ display: 'none', zIndex: 1600 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          (window as any).DesktopApp?.closeChatModal();
        }
      }}
    ></div>
  );
}
