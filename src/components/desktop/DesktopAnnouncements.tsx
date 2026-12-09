'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { AuthUser } from '@/lib/auth';

export interface AnnouncementItem {
  id: number;
  title: string;
  message: string;
  is_important: boolean;
  is_confidential: boolean;
  status: string;
  target_group: string;
  category?: string;
  deadline?: string | null;
  created_by_role?: string;
  sender_name?: string;
  sender_department?: string;
  sender_avatar?: string;
  created_at?: string | null;
}

function formatDateTime(raw?: string | null): string {
  if (!raw) return 'Recently';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function DesktopAnnouncements({
  user: _user,
}: {
  user?: AuthUser | null;
}) {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePill, setActivePill] = useState<'All' | 'Important' | 'Updates' | 'Circulars'>('All');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/announcements', { cache: 'no-store' });
      const data = await res.json();
      if (data?.success) {
        const list = Array.isArray(data.announcements) ? (data.announcements as AnnouncementItem[]) : [];
        setAnnouncements(list);
        setSelectedId((prev) => (prev && list.some((a) => a.id === prev) ? prev : list[0]?.id ?? null));
      }
    } catch {
      // silent fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

  const counts = useMemo(() => {
    const all = announcements.length;
    const important = announcements.filter((a) => a.is_important).length;
    const updates = announcements.filter((a) => (a.category || 'Updates').toLowerCase() === 'updates').length;
    const circulars = announcements.filter((a) => (a.category || '').toLowerCase() === 'circulars').length;
    return { All: all, Important: important, Updates: updates, Circulars: circulars };
  }, [announcements]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return announcements.filter((a) => {
      if (activePill === 'Important' && !a.is_important) return false;
      if (activePill === 'Updates' && (a.category || 'Updates').toLowerCase() !== 'updates') return false;
      if (activePill === 'Circulars' && (a.category || '').toLowerCase() !== 'circulars') return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        (a.sender_name || '').toLowerCase().includes(q) ||
        (a.created_by_role || '').toLowerCase().includes(q) ||
        (a.sender_department || '').toLowerCase().includes(q)
      );
    });
  }, [announcements, activePill, searchQuery]);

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
      {/* LEFT PANEL: Announcements List (No All Announcements / Filter)*/}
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
      >
        {/* Top Toolbar Header */}
        <div
          style={{
            padding: '14px 16px 12px 16px',
            borderBottom: '1px solid #F1F5F9',
            background: '#FFFFFF',
          }}
        >
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
              Announcements
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748B' }}>
              Stay updated with the latest announcements.
            </p>
          </div>

          {/* Search Bar Only (No Filter Option) */}
          <div style={{ position: 'relative', marginBottom: '12px' }}>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                position: 'absolute',
                left: '11px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search announcements..."
              style={{
                width: '100%',
                height: '36px',
                padding: '0 30px 0 34px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                fontSize: '12.5px',
                color: '#0F172A',
                outline: 'none',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  color: '#64748B',
                  cursor: 'pointer',
                  fontSize: '15px',
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            )}
          </div>

          {/* Category Tabs: All, Important, Updates, Circulars */}
          <div className="no-scrollbar" style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto' }}>
            {(['All', 'Important', 'Updates', 'Circulars'] as const).map((pill) => {
              const isActive = activePill === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setActivePill(pill)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '5px 11px',
                    borderRadius: '999px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    border: isActive ? '1px solid #7B1113' : '1px solid #E2E8F0',
                    background: isActive ? '#7B1113' : '#FFFFFF',
                    color: isActive ? '#FFFFFF' : '#475569',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{pill}</span>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '0 5px',
                      borderRadius: '999px',
                      background: isActive ? 'rgba(255,255,255,0.22)' : '#F1F5F9',
                      color: isActive ? '#FFFFFF' : '#64748B',
                    }}
                  >
                    {counts[pill]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Announcement Cards */}
        <div
          className="no-scrollbar"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {loading ? (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: '#64748B', fontSize: '13px' }}>
              Loading announcements...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: '#64748B', fontSize: '13px' }}>
              No announcements found.
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedId(item.id);
                  }}
                  style={{
                    position: 'relative',
                    padding: '12px',
                    borderRadius: '12px',
                    border: isSelected ? '1px solid #FECDD3' : '1px solid #E2E8F0',
                    borderLeft: isSelected ? '3.5px solid #7B1113' : '1px solid #E2E8F0',
                    background: isSelected ? '#FDF2F2' : '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                  }}
                >
                  {/* Top Row: Publisher + Important + Three-dot menu */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
                      {item.sender_avatar ? (
                        <img
                          src={item.sender_avatar}
                          alt={item.sender_name || 'Publisher'}
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '1px solid #E2E8F0',
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '50%',
                            background: '#FDF2F2',
                            border: '1px solid #FECDD3',
                            color: '#7B1113',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                          </svg>
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '13px',
                            fontWeight: 700,
                            color: '#0F172A',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.sender_name || 'IIBC Administration'}
                        </div>
                        <div
                          style={{
                            fontSize: '11px',
                            color: '#2563EB',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.created_by_role || 'IIBC'}
                          {item.sender_department ? ` | ${item.sender_department}` : ''}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.is_important && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            color: '#DC2626',
                            background: '#FEE2E2',
                            border: '1px solid #FECACA',
                            padding: '2px 8px',
                            borderRadius: '999px',
                          }}
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="M12 17v5" />
                            <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                          </svg>
                          Important
                        </span>
                      )}

                      <div style={{ position: 'relative' }}>
                        <button
                          type="button"
                          aria-label="Announcement actions"
                          onClick={() => setOpenMenuId((prev) => (prev === item.id ? null : item.id))}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            border: 'none',
                            background: 'transparent',
                            color: '#64748B',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="5" cy="12" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="19" cy="12" r="2" />
                          </svg>
                        </button>

                        {openMenuId === item.id && (
                          <div
                            style={{
                              position: 'absolute',
                              right: 0,
                              top: '28px',
                              width: '150px',
                              background: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              borderRadius: '10px',
                              boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
                              padding: '5px',
                              zIndex: 50,
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (navigator.clipboard) {
                                  navigator.clipboard.writeText(`${item.title}\n\n${item.message}`);
                                }
                                setOpenMenuId(null);
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '7px 9px',
                                borderRadius: '6px',
                                border: 'none',
                                background: 'transparent',
                                fontSize: '12px',
                                fontWeight: 600,
                                color: '#0F172A',
                                cursor: 'pointer',
                              }}
                            >
                              Copy Text
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Title & 1-line preview */}
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A', marginBottom: '2px', lineHeight: 1.3 }}>
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#475569',
                        lineHeight: 1.4,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.message}
                    </div>
                  </div>

                  {/* Bottom Row: Deadline + Timestamp */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                    {item.deadline ? (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#DC2626',
                          background: isSelected ? '#FFFFFF' : '#FDF2F2',
                          border: '1px solid #FECDD3',
                          padding: '2px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        Deadline: {item.deadline}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', color: '#64748B' }}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      {formatDateTime(item.created_at)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ============================================================= */}
      {/* RIGHT PANEL: Empty (Ready for next step)                      */}
      {/* ============================================================= */}
      <aside
        className="desktop-projects-right-panel desktop-details-drawer open"
        id="desktopAnnouncementsRightPanel"
      />
    </div>
  );
}
