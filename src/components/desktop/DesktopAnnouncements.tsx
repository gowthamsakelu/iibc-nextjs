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
  approved_by_name?: string | null;
  sender_name?: string;
  sender_department?: string;
  sender_avatar?: string;
  is_super_sender?: boolean;
  approved_at?: string | null;
  created_at?: string | null;
}

const TARGET_LABELS: Record<string, string> = {
  all: 'All Members',
  students: 'Students Only',
  faculty: 'Faculty & Mentors',
  council: 'Student Council',
  admin_staff: 'Admin & Staff',
};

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

function getInitials(name?: string): string {
  const parts = String(name || 'IIBC').trim().split(/\s+/);
  return ((parts[0]?.[0] || 'I') + (parts[1]?.[0] || '')).toUpperCase();
}

export default function DesktopAnnouncements({ user }: { user?: AuthUser | null }) {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [canCreate, setCanCreate] = useState(false);
  const [canApprove, setCanApprove] = useState(false);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePill, setActivePill] = useState<'All' | 'Important' | 'Updates' | 'Circulars'>('All');

  // Create Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formCategory, setFormCategory] = useState('Updates');
  const [formTarget, setFormTarget] = useState('all');
  const [formDeadline, setFormDeadline] = useState('');
  const [formImportant, setFormImportant] = useState(true);
  const [formPublishNow, setFormPublishNow] = useState(true);
  const [formError, setFormError] = useState('');
  const [actionBusyId, setActionBusyId] = useState<number | null>(null);

  const roleLower = String(user?.role || '').toLowerCase();
  const isSuperAdmin =
    roleLower.includes('super admin') ||
    roleLower === 'superadmin' ||
    String(user?.emp_id || '') === 'IIBC_SUPERADMIN';

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/announcements', { cache: 'no-store' });
      const data = await res.json();
      if (data?.success) {
        const list = Array.isArray(data.announcements) ? (data.announcements as AnnouncementItem[]) : [];
        setAnnouncements(list);
        setCanCreate(Boolean(data.can_create));
        setCanApprove(Boolean(data.can_approve));
        setSelectedId((prev) => {
          if (prev && list.some((a) => a.id === prev)) return prev;
          return list[0]?.id ?? null;
        });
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
        (a.created_by_role || '').toLowerCase().includes(q)
      );
    });
  }, [announcements, activePill, searchQuery]);

  const selectedAnnouncement = useMemo(
    () => filtered.find((a) => a.id === selectedId) || filtered[0] || null,
    [filtered, selectedId]
  );

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!formTitle.trim() || !formMessage.trim()) {
      setFormError('Title and message are required.');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle.trim(),
          message: formMessage.trim(),
          category: formCategory,
          target_group: formTarget,
          deadline: formDeadline.trim() || null,
          is_important: formImportant,
          publish_now: isSuperAdmin ? formPublishNow : false,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setFormError(data?.error || 'Could not post announcement.');
        return;
      }
      setShowCreateModal(false);
      setFormTitle('');
      setFormMessage('');
      setFormDeadline('');
      setFormCategory('Updates');
      setFormTarget('all');
      await loadAnnouncements();
      if (data.announcement?.id) {
        setSelectedId(Number(data.announcement.id));
      }
    } catch {
      setFormError('Network error while saving announcement.');
    } finally {
      setCreating(false);
    }
  }

  async function handleApprovalDecision(id: number, decision: 'approve' | 'reject') {
    setActionBusyId(id);
    try {
      const res = await fetch(`/api/announcements/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        await loadAnnouncements();
      }
    } finally {
      setActionBusyId(null);
    }
  }

  return (
    <section className="desktop-workspace-body" style={{ paddingTop: '14px' }}>
      <div className="desktop-projects-split" id="desktopAnnouncementsSplit">
        {/* LEFT PANEL: Announcements Directory (No Filter Dropdown, No All Announcements Dropdown) */}
        <div
          className="desktop-projects-left-panel"
          style={{
            width: '440px',
            minWidth: '380px',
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
          {/* Header */}
          <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid #F1F5F9', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Announcements</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
                  Stay updated with the latest announcements.
                </p>
              </div>
              {canCreate && (
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  style={{
                    height: '32px',
                    padding: '0 12px',
                    fontSize: '12px',
                    borderRadius: '9px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    background: '#7B1113',
                    border: '1px solid #7B1113',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>New</span>
                </button>
              )}
            </div>

            {/* Search Input */}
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
                style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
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
                  padding: '0 32px 0 34px',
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

            {/* Category Pills */}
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
                        background: isActive ? 'rgba(255,255,255,0.2)' : '#F1F5F9',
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

          {/* Left List */}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
                const isSelected = selectedAnnouncement?.id === item.id;
                const isPending = item.status === 'Pending Approval';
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
                      padding: '12px',
                      borderRadius: '12px',
                      border: isSelected ? '1.5px solid #7B1113' : '1px solid #E2E8F0',
                      background: isSelected ? '#FDF2F2' : '#FFFFFF',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        {item.sender_avatar ? (
                          <img
                            src={item.sender_avatar}
                            alt={item.sender_name || 'Publisher'}
                            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #E2E8F0', flexShrink: 0 }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: '#FDF2F2',
                              border: '1px solid #FECDD3',
                              color: '#7B1113',
                              fontSize: '11px',
                              fontWeight: 800,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {getInitials(item.sender_name)}
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.sender_name || 'IIBC Administration'}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.created_by_role || 'IIBC'}
                            {item.sender_department ? ` • ${item.sender_department}` : ''}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                        {item.is_important && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              fontSize: '10px',
                              fontWeight: 700,
                              color: '#7B1113',
                              background: '#FEE2E2',
                              border: '1px solid #FECACA',
                              padding: '2px 7px',
                              borderRadius: '999px',
                            }}
                          >
                            Important
                          </span>
                        )}
                        {isPending && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              color: '#B45309',
                              background: '#FEF3C7',
                              border: '1px solid #FDE68A',
                              padding: '2px 7px',
                              borderRadius: '999px',
                            }}
                          >
                            Pending
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A', marginBottom: '3px', lineHeight: 1.3 }}>
                        {item.title}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#475569',
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {item.message}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      {item.deadline ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            color: '#7B1113',
                            background: '#FFFFFF',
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
                        <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#64748B' }}>
                          {TARGET_LABELS[item.target_group] || 'All Members'}
                        </span>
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

        {/* RIGHT PANEL: Announcement Reader & Actions */}
        <aside
          className="desktop-projects-right-panel"
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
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
                Select an announcement from the left list to read its full details, target audience, and deadlines.
              </p>
            </div>
          ) : (
            <>
              {/* Top Publisher Bar */}
              <div style={{ padding: '18px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  {selectedAnnouncement.sender_avatar ? (
                    <img
                      src={selectedAnnouncement.sender_avatar}
                      alt={selectedAnnouncement.sender_name || 'Publisher'}
                      style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #E2E8F0', flexShrink: 0 }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        background: '#FDF2F2',
                        border: '1.5px solid #FECDD3',
                        color: '#7B1113',
                        fontSize: '14px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(selectedAnnouncement.sender_name)}
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                      {selectedAnnouncement.sender_name || 'IIBC Administration'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                      {selectedAnnouncement.created_by_role || 'IIBC'}
                      {selectedAnnouncement.sender_department ? ` • ${selectedAnnouncement.sender_department}` : ''}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {formatDateTime(selectedAnnouncement.created_at)}
                  </span>
                  {canApprove && selectedAnnouncement.status === 'Pending Approval' && (
                    <>
                      <button
                        type="button"
                        disabled={actionBusyId === selectedAnnouncement.id}
                        onClick={() => handleApprovalDecision(selectedAnnouncement.id, 'approve')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: '1px solid #16A34A',
                          background: '#16A34A',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Approve &amp; Publish
                      </button>
                      <button
                        type="button"
                        disabled={actionBusyId === selectedAnnouncement.id}
                        onClick={() => handleApprovalDecision(selectedAnnouncement.id, 'reject')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: '1px solid #FECACA',
                          background: '#FEF2F2',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                  {selectedAnnouncement.is_important && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#7B1113',
                        background: '#FDF2F2',
                        border: '1px solid #FECDD3',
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
                        color: '#B45309',
                        background: '#FEF3C7',
                        border: '1px solid #FDE68A',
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
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#334155',
                      background: '#F1F5F9',
                      border: '1px solid #E2E8F0',
                      padding: '4px 10px',
                      borderRadius: '8px',
                    }}
                  >
                    {selectedAnnouncement.category || 'Updates'}
                  </span>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#475569',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      padding: '4px 10px',
                      borderRadius: '8px',
                    }}
                  >
                    Audience: {TARGET_LABELS[selectedAnnouncement.target_group] || 'All Members'}
                  </span>
                  {selectedAnnouncement.status === 'Pending Approval' && (
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#B45309',
                        background: '#FFFBEB',
                        border: '1px solid #FDE68A',
                        padding: '4px 10px',
                        borderRadius: '8px',
                      }}
                    >
                      Pending Approval
                    </span>
                  )}
                </div>

                <h1 style={{ margin: '0 0 16px', fontSize: '22px', fontWeight: 800, color: '#0F172A', lineHeight: 1.3 }}>
                  {selectedAnnouncement.title}
                </h1>

                <div
                  style={{
                    fontSize: '14px',
                    lineHeight: 1.7,
                    color: '#334155',
                    whiteSpace: 'pre-wrap',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '14px',
                    padding: '18px 20px',
                  }}
                >
                  {selectedAnnouncement.message}
                </div>

                {selectedAnnouncement.approved_by_name && (
                  <div style={{ marginTop: '16px', fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>
                      Approved by <strong style={{ color: '#0F172A' }}>{selectedAnnouncement.approved_by_name}</strong>
                      {selectedAnnouncement.approved_at ? ` on ${formatDateTime(selectedAnnouncement.approved_at)}` : ''}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Create Announcement Modal (Admin / Super Admin) */}
      {showCreateModal && (
        <div
          onClick={() => setShowCreateModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1400,
            background: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.22)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>New Announcement</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>Publish notices, circulars, and important deadlines</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                style={{ width: '28px', height: '28px', borderRadius: '50%', border: 'none', background: '#F1F5F9', color: '#475569', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {formError && (
                <div style={{ padding: '8px 12px', borderRadius: '8px', background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: '12px', fontWeight: 600 }}>
                  {formError}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>Title *</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g., Project Friday Pitch Schedule"
                  className="dt-form-input"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>Category</label>
                  <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="dt-form-input">
                    <option value="Updates">Updates</option>
                    <option value="Circulars">Circulars</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>Target Audience</label>
                  <select value={formTarget} onChange={(e) => setFormTarget(e.target.value)} className="dt-form-input">
                    <option value="all">All Members</option>
                    <option value="students">Students Only</option>
                    <option value="faculty">Faculty &amp; Mentors</option>
                    <option value="council">Student Council</option>
                    <option value="admin_staff">Admin &amp; Staff</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>Deadline (Optional)</label>
                <input
                  type="text"
                  value={formDeadline}
                  onChange={(e) => setFormDeadline(e.target.value)}
                  placeholder="e.g., 20 Jan 2026"
                  className="dt-form-input"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>Message *</label>
                <textarea
                  rows={4}
                  value={formMessage}
                  onChange={(e) => setFormMessage(e.target.value)}
                  placeholder="Write full announcement details..."
                  className="dt-form-input"
                  style={{ resize: 'vertical', minHeight: '96px' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formImportant} onChange={(e) => setFormImportant(e.target.checked)} />
                  <span>Mark as Important</span>
                </label>
                {isSuperAdmin && (
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                    <input type="checkbox" checked={formPublishNow} onChange={(e) => setFormPublishNow(e.target.checked)} />
                    <span>Publish Immediately</span>
                  </label>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#7B1113', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                >
                  {creating ? 'Saving...' : 'Post Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
