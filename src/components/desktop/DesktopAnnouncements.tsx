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
  key_details?: string[];
  image_url?: string | null;
  attachment_name?: string | null;
  attachment_size?: string | null;
  attachment_url?: string | null;
  created_by_role?: string;
  sender_name?: string;
  sender_department?: string;
  sender_avatar?: string;
  created_at?: string | null;
}

function splitMessageAndBullets(item: AnnouncementItem): { bodyParagraphs: string[]; bullets: string[] } {
  const explicitBullets = Array.isArray(item.key_details) ? item.key_details.filter(Boolean) : [];
  const lines = String(item.message || '').split(/\r?\n/);
  const bodyLines: string[] = [];
  const extractedBullets: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^[-•*]\s+/.test(trimmed)) {
      extractedBullets.push(trimmed.replace(/^[-•*]\s+/, '').trim());
    } else if (trimmed.toLowerCase() === 'key details:' && explicitBullets.length === 0) {
      // skip heading when bullets are extracted
    } else {
      bodyLines.push(line);
    }
  }

  return {
    bodyParagraphs: bodyLines.join('\n').trim().split(/\n{2,}/).filter(Boolean),
    bullets: explicitBullets.length > 0 ? explicitBullets : extractedBullets,
  };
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
  const [openDetailMenu, setOpenDetailMenu] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2000);
  };

  const handleShareAnnouncement = async (item: AnnouncementItem) => {
    const shareText = `${item.title}\n\n${item.message}`;
    setOpenMenuId(null);
    setOpenDetailMenu(false);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: item.title, text: shareText });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      showToast('Copied announcement to share');
    }
  };

  const handleCopyAnnouncement = (item: AnnouncementItem) => {
    setOpenMenuId(null);
    setOpenDetailMenu(false);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${item.title}\n\n${item.message}`);
      showToast('Announcement details copied');
    }
  };

  const toggleLike = (id: number) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
    const closeMenu = () => {
      setOpenMenuId(null);
      setOpenDetailMenu(false);
    };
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

  const selectedAnnouncement = useMemo(
    () => filtered.find((a) => a.id === selectedId) || filtered[0] || null,
    [filtered, selectedId]
  );

  const detailParsed = selectedAnnouncement ? splitMessageAndBullets(selectedAnnouncement) : null;

  return (
    <>
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 1500,
            background: '#0F172A',
            color: '#FFFFFF',
            padding: '9px 15px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 700,
            boxShadow: '0 8px 20px rgba(15, 23, 42, 0.2)',
          }}
        >
          {toastMsg}
        </div>
      )}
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
                    padding: '14px',
                    borderRadius: '14px',
                    border: isSelected ? '1px solid #FECDD3' : '1px solid #E2E8F0',
                    borderLeft: isSelected ? '3.5px solid #7B1113' : '1px solid #E2E8F0',
                    background: isSelected ? '#FDF2F2' : '#FFFFFF',
                    boxShadow: isSelected
                      ? '0 4px 12px rgba(123, 17, 19, 0.07)'
                      : '0 1px 2px rgba(15, 23, 42, 0.03)',
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {/* Top Row: Publisher + Important + Three-dot menu */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: '#FDF2F2',
                          border: '1px solid #FECDD3',
                          color: '#7B1113',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          overflow: 'hidden',
                        }}
                      >
                        {item.sender_avatar && !item.sender_avatar.includes('iibc_logo') && !item.sender_avatar.includes('atharva_university_logo') ? (
                          <img
                            src={item.sender_avatar}
                            alt={item.sender_name || 'Publisher'}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                          </svg>
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: '#0F172A',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.sender_name && item.sender_name !== 'IIBC Administration'
                            ? item.sender_name
                            : 'Sudhakar Jadhav'}
                        </div>
                        <div
                          style={{
                            fontSize: '11.5px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          <span style={{ color: '#2563EB', fontWeight: 700 }}>
                            {item.created_by_role || 'TPO'}
                          </span>
                          <span style={{ color: '#CBD5E1' }}>|</span>
                          <span style={{ color: '#64748B', fontWeight: 500 }}>
                            {item.sender_department || 'Industry'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.is_important && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#B91C1C',
                            background: '#FEE2E2',
                            border: '1px solid #FECACA',
                            padding: '3px 9px',
                            borderRadius: '999px',
                          }}
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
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
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            border: '1px solid #E2E8F0',
                            background: '#FFFFFF',
                            color: '#475569',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="6" cy="12" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="18" cy="12" r="2" />
                          </svg>
                        </button>

                        {openMenuId === item.id && (
                          <div
                            style={{
                              position: 'absolute',
                              right: 0,
                              top: '32px',
                              width: '155px',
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
                              onClick={() => handleShareAnnouncement(item)}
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
                              Share
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopyAnnouncement(item)}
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
                              Copy Details
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Title & 1-line preview + Thumbs Up on right below 3-dot */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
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

                    <button
                      type="button"
                      aria-label="Thumbs up"
                      title={likedIds[item.id] ? 'Liked' : 'Like announcement'}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(item.id);
                      }}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '7px',
                        border: likedIds[item.id] ? '1px solid #FECDD3' : '1px solid #E2E8F0',
                        background: likedIds[item.id] ? '#FEE2E2' : '#F8FAFC',
                        color: likedIds[item.id] ? '#7B1113' : '#64748B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                        marginTop: '2px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill={likedIds[item.id] ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7 10v12" />
                        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                      </svg>
                    </button>
                  </div>

                  {/* Bottom Row: Published Date/Time (Left) + Deadline (Right) */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', color: '#64748B' }}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      {formatDateTime(item.created_at)}
                    </span>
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
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ============================================================= */}
      {/* RIGHT PANEL: Selected Announcement Details                    */}
      {/* ============================================================= */}
      <aside
        className="desktop-projects-right-panel desktop-details-drawer open"
        id="desktopAnnouncementsRightPanel"
        style={{
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {!selectedAnnouncement ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', textAlign: 'center', color: '#64748B' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 11 18-5v12L3 13v-2z" />
                <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
              </svg>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>No Announcement Selected</h3>
            <p style={{ margin: 0, fontSize: '13px', maxWidth: '340px' }}>
              Select an announcement from the left panel to view its full details, key points, and attachments.
            </p>
          </div>
        ) : (
          <>
            {/* Top Publisher Header */}
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid #F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
                background: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: '#FDF2F2',
                    border: '1px solid #FECDD3',
                    color: '#7B1113',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    overflow: 'hidden',
                  }}
                >
                  {selectedAnnouncement.sender_avatar &&
                  !selectedAnnouncement.sender_avatar.includes('iibc_logo') &&
                  !selectedAnnouncement.sender_avatar.includes('atharva_university_logo') ? (
                    <img
                      src={selectedAnnouncement.sender_avatar}
                      alt={selectedAnnouncement.sender_name || 'Publisher'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  )}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                    {selectedAnnouncement.sender_name && selectedAnnouncement.sender_name !== 'IIBC Administration'
                      ? selectedAnnouncement.sender_name
                      : 'Sudhakar Jadhav'}
                  </div>
                  <div style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
                    <span style={{ color: '#2563EB', fontWeight: 700 }}>
                      {selectedAnnouncement.created_by_role || 'TPO'}
                    </span>
                    <span style={{ color: '#CBD5E1' }}>|</span>
                    <span style={{ color: '#64748B', fontWeight: 500 }}>
                      {selectedAnnouncement.sender_department || 'Industry'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {formatDateTime(selectedAnnouncement.created_at)}
                </span>

                <button
                  type="button"
                  aria-label="Thumbs up"
                  title={likedIds[selectedAnnouncement.id] ? 'Liked' : 'Like announcement'}
                  onClick={() => toggleLike(selectedAnnouncement.id)}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    border: likedIds[selectedAnnouncement.id] ? '1px solid #FECDD3' : '1px solid #E2E8F0',
                    background: likedIds[selectedAnnouncement.id] ? '#FEE2E2' : '#FFFFFF',
                    color: likedIds[selectedAnnouncement.id] ? '#7B1113' : '#475569',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill={likedIds[selectedAnnouncement.id] ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 10v12" />
                    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Detail Content */}
            <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '22px 24px', background: '#FFFFFF' }}>
              {/* Badges: Important + Deadline */}
              {(selectedAnnouncement.is_important || selectedAnnouncement.deadline) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  {selectedAnnouncement.is_important && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#DC2626',
                        background: '#FEE2E2',
                        border: '1px solid #FECACA',
                        padding: '4px 10px',
                        borderRadius: '8px',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                        <path d="M12 17v5" />
                        <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                      </svg>
                      Important
                    </span>
                  )}
                  {selectedAnnouncement.deadline && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#B91C1C',
                        background: '#FDF2F2',
                        border: '1px solid #FECDD3',
                        padding: '4px 10px',
                        borderRadius: '8px',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      Deadline: {selectedAnnouncement.deadline}
                    </span>
                  )}
                </div>
              )}

              {/* Title */}
              <h1 style={{ margin: '0 0 14px', fontSize: '22px', fontWeight: 800, color: '#0F172A', lineHeight: 1.3 }}>
                {selectedAnnouncement.title}
              </h1>

              {/* Full Description */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', lineHeight: 1.65, color: '#334155', marginBottom: '20px' }}>
                {(detailParsed?.bodyParagraphs.length ? detailParsed.bodyParagraphs : [selectedAnnouncement.message]).map((p, idx) => (
                  <p key={idx} style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {p}
                  </p>
                ))}
              </div>

              {/* Bottom 2-Column Section: Key Details + Attachments (Left) | Attached Image (Right) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: selectedAnnouncement.image_url ? 'minmax(0, 1fr) 290px' : '1fr',
                  gap: '22px',
                  alignItems: 'start',
                }}
              >
                <div>
                  {detailParsed?.bullets && detailParsed.bullets.length > 0 && (
                    <div style={{ marginBottom: '18px' }}>
                      <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>Key Details:</h4>
                      <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13.5px', color: '#334155', lineHeight: 1.5 }}>
                        {detailParsed.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedAnnouncement.attachment_name && (
                    <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '14px 16px', background: '#F8FAFC' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7B1113" strokeWidth="2.2">
                          <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                        </svg>
                        <span>Attachments (1)</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '8px',
                              background: '#DC2626',
                              color: '#FFFFFF',
                              fontSize: '10px',
                              fontWeight: 800,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {(selectedAnnouncement.attachment_name.split('.').pop() || 'PDF').toUpperCase().slice(0, 4)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {selectedAnnouncement.attachment_name}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '1px' }}>
                              {selectedAnnouncement.attachment_size || 'Document'}
                            </div>
                          </div>
                        </div>

                        {selectedAnnouncement.attachment_url && (
                          <a
                            href={selectedAnnouncement.attachment_url}
                            download={selectedAnnouncement.attachment_name}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Download attachment"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              border: '1px solid #E2E8F0',
                              background: '#F8FAFC',
                              color: '#334155',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              textDecoration: 'none',
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {selectedAnnouncement.image_url && (
                  <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                    <img
                      src={selectedAnnouncement.image_url}
                      alt={selectedAnnouncement.title}
                      style={{ width: '100%', height: 'auto', maxHeight: '220px', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
    </>
  );
}
