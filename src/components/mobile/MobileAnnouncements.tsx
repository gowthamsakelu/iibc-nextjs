'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';

export interface MobileAnnouncementItem {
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

export default function MobileAnnouncements() {
  const [announcements, setAnnouncements] = useState<MobileAnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePill, setActivePill] = useState<'All' | 'Important' | 'Updates' | 'Circulars'>('All');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2000);
  };

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/announcements', { cache: 'no-store' });
      const data = await res.json();
      if (data?.success) {
        const list = Array.isArray(data.announcements)
          ? (data.announcements as MobileAnnouncementItem[])
          : [];
        setAnnouncements(list);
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

  const handleShare = async (item: MobileAnnouncementItem) => {
    const text = `${item.title}\n\n${item.message}`;
    setOpenMenuId(null);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: item.title, text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast('Copied announcement to share');
    }
  };

  const handleCopy = (item: MobileAnnouncementItem) => {
    setOpenMenuId(null);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${item.title}\n\n${item.message}`);
      showToast('Announcement details copied');
    }
  };

  return (
    <main
      className="main-content"
      style={{
        padding: '12px 14px 96px',
        maxWidth: '100%',
        overflowX: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '84px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1500,
            background: '#0F172A',
            color: '#FFFFFF',
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 700,
            boxShadow: '0 8px 20px rgba(15, 23, 42, 0.25)',
            whiteSpace: 'nowrap',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Clean Header Summary */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.01em' }}>
            Announcements
          </h1>
          <p style={{ margin: '1px 0 0', fontSize: '11.5px', color: '#64748B' }}>
            Stay updated with the latest campus notices
          </p>
        </div>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            color: '#7B1113',
            background: '#FDF2F2',
            border: '1px solid #FECDD3',
            padding: '3px 9px',
            borderRadius: '999px',
            flexShrink: 0,
          }}
        >
          {filtered.length} {filtered.length === 1 ? 'Notice' : 'Notices'}
        </span>
      </div>

      {/* Search Bar Only (No Filter Button) */}
      <div style={{ position: 'relative', marginBottom: '10px' }}>
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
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
            height: '40px',
            padding: '0 34px 0 36px',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            background: '#FFFFFF',
            fontSize: '13px',
            color: '#0F172A',
            outline: 'none',
            boxShadow: '0 1px 4px rgba(15, 23, 42, 0.04)',
            boxSizing: 'border-box',
          }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              border: 'none',
              background: 'transparent',
              color: '#64748B',
              cursor: 'pointer',
              fontSize: '16px',
              lineHeight: 1,
            }}
          >
            ×
          </button>
        )}
      </div>

      {/* Category Pills: All, Important, Updates, Circulars */}
      <div
        className="no-scrollbar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          overflowX: 'auto',
          paddingBottom: '2px',
          marginBottom: '12px',
          WebkitOverflowScrolling: 'touch',
        }}
      >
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
                padding: '6px 12px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                border: isActive ? '1px solid #7B1113' : '1px solid #E2E8F0',
                background: isActive ? '#7B1113' : '#FFFFFF',
                color: isActive ? '#FFFFFF' : '#475569',
                boxShadow: isActive ? '0 2px 8px rgba(123, 17, 19, 0.22)' : '0 1px 2px rgba(15, 23, 42, 0.03)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease',
              }}
            >
              <span>{pill}</span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  padding: '0 6px',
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

      {/* Announcements Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748B', fontSize: '13px', background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
            Loading announcements...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748B', fontSize: '13px', background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
            No announcements found.
          </div>
        ) : (
          filtered.map((item) => {
            const isExpanded = Boolean(expandedIds[item.id]);
            const isLong = item.message.length > 165;
            const displayText = isExpanded || !isLong ? item.message : `${item.message.slice(0, 165).trim()}...`;
            const bullets = Array.isArray(item.key_details) ? item.key_details.filter(Boolean) : [];
            const isLogoImg = Boolean(
              item.image_url &&
                (item.image_url.includes('atharva_university_logo') || item.image_url.includes('iibc_logo'))
            );

            return (
              <article
                key={item.id}
                style={{
                  background: item.is_important
                    ? 'linear-gradient(180deg, #FFFDFD 0%, #FFFFFF 100%)'
                    : '#FFFFFF',
                  border: item.is_important ? '1px solid #FECDD3' : '1px solid #E2E8F0',
                  borderLeft: item.is_important ? '3.5px solid #7B1113' : '1px solid #E2E8F0',
                  borderRadius: '16px',
                  padding: '14px',
                  boxShadow: item.is_important
                    ? '0 4px 14px rgba(123, 17, 19, 0.06)'
                    : '0 2px 10px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  minWidth: 0,
                  overflowWrap: 'anywhere',
                }}
              >
                {/* Top Header: Publisher Info + Important + Rounded-Square 3-Dot & Thumbs Up Below */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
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
                      {item.sender_avatar &&
                      !item.sender_avatar.includes('iibc_logo') &&
                      !item.sender_avatar.includes('atharva_university_logo') ? (
                        <img
                          src={item.sender_avatar}
                          alt={item.sender_name || 'Publisher'}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.sender_name && item.sender_name !== 'IIBC Administration'
                          ? item.sender_name
                          : 'Sudhakar Jadhav'}
                      </div>
                      <div style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '1px' }}>
                        <span style={{ color: '#2563EB', fontWeight: 700 }}>{item.created_by_role || 'TPO'}</span>
                        <span style={{ color: '#CBD5E1' }}>|</span>
                        <span style={{ color: '#64748B', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.sender_department || 'Industry'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Action Stack: Important + 3-Dot, with Thumbs Up directly below 3-Dot */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                            padding: '3px 8px',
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
                              onClick={() => handleShare(item)}
                              style={{ width: '100%', textAlign: 'left', padding: '7px 9px', borderRadius: '6px', border: 'none', background: 'transparent', fontSize: '12px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
                            >
                              Share
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(item)}
                              style={{ width: '100%', textAlign: 'left', padding: '7px 9px', borderRadius: '6px', border: 'none', background: 'transparent', fontSize: '12px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
                            >
                              Copy Details
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Small clickable Thumbs Up icon directly below 3-dot */}
                    <button
                      type="button"
                      aria-label="Thumbs up"
                      onClick={() => setLikedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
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
                </div>

                {/* Title & Description */}
                <div>
                  <h3 style={{ margin: '0 0 5px', fontSize: '15px', fontWeight: 800, color: '#0F172A', lineHeight: 1.32 }}>
                    {item.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                    {displayText}{' '}
                    {isLong && (
                      <button
                        type="button"
                        onClick={() => setExpandedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                        style={{ border: 'none', background: 'none', padding: 0, color: '#2563EB', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                      >
                        {isExpanded ? 'Show Less' : 'Read More'}
                      </button>
                    )}
                  </p>
                </div>

                {/* Expanded Key Details */}
                {isExpanded && bullets.length > 0 && (
                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>Key Details:</div>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12.5px', color: '#334155', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Attached Image (Clean Responsive Framing) */}
                {item.image_url && (
                  <div
                    style={{
                      borderRadius: '12px',
                      overflow: 'hidden',
                      border: '1px solid #E2E8F0',
                      background: isLogoImg ? '#F8FAFC' : '#0F172A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: isLogoImg ? '10px' : 0,
                    }}
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      style={{
                        width: '100%',
                        maxHeight: isLogoImg ? '120px' : '180px',
                        objectFit: isLogoImg ? 'contain' : 'cover',
                        display: 'block',
                      }}
                    />
                  </div>
                )}

                {/* Attachment Card */}
                {item.attachment_name && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: '#DC2626',
                          color: '#FFFFFF',
                          fontSize: '9.5px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {(item.attachment_name.split('.').pop() || 'PDF').toUpperCase().slice(0, 4)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.attachment_name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{item.attachment_size || 'Document'}</div>
                      </div>
                    </div>
                    {item.attachment_url && (
                      <a
                        href={item.attachment_url}
                        download={item.attachment_name}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Download attachment"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          border: '1px solid #E2E8F0',
                          background: '#FFFFFF',
                          color: '#334155',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          textDecoration: 'none',
                        }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                      </a>
                    )}
                  </div>
                )}

                {/* Bottom Row: Published Date/Time (Left) + Deadline (Right) */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', paddingTop: '6px', borderTop: '1px solid #F1F5F9' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {formatDateTime(item.created_at)}
                  </span>

                  {item.deadline && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#DC2626',
                        background: '#FDF2F2',
                        border: '1px solid #FECDD3',
                        padding: '3px 8px',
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
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </main>
  );
}
