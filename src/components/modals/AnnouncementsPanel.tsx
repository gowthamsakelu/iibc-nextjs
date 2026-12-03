'use client';

import { useCallback, useEffect, useState } from 'react';

interface AnnouncementItem {
  id: number;
  title: string;
  message: string;
  is_important: boolean;
  is_confidential: boolean;
  status: string;
  sender_avatar?: string | null;
  is_super_sender?: boolean;
  approved_at: string | null;
  created_at: string | null;
}

function formatAnnouncementTime(raw: string | null): string {
  if (!raw) return 'Just now';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AnnouncementsPanel() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [canCreate, setCanCreate] = useState(false);
  const [canApprove, setCanApprove] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isImportant, setIsImportant] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [actionBusyId, setActionBusyId] = useState<number | null>(null);
  const [popupItem, setPopupItem] = useState<AnnouncementItem | null>(null);

  const checkForPopupAnnouncement = useCallback(async () => {
    try {
      const res = await fetch('/api/announcements');
      const data = await res.json();
      if (!data.success || !Array.isArray(data.announcements)) return;
      const approved = (data.announcements as AnnouncementItem[]).filter(
        (a) => a.status === 'Approved'
      );
      if (approved.length === 0) return;
      const latest = approved[0];
      const seenId = Number(window.localStorage.getItem('iibc_seen_announcement_id') || '0');
      if (latest.id > seenId) {
        setPopupItem(latest);
      }
    } catch {
      // silent fallback
    }
  }, []);

  useEffect(() => {
    void checkForPopupAnnouncement();
    const interval = window.setInterval(() => {
      void checkForPopupAnnouncement();
    }, 30000);
    return () => window.clearInterval(interval);
  }, [checkForPopupAnnouncement]);

  const dismissPopup = (id: number) => {
    window.localStorage.setItem('iibc_seen_announcement_id', String(id));
    setPopupItem(null);
  };

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/announcements');
      const data = await res.json();
      if (data.success) {
        setItems(Array.isArray(data.announcements) ? data.announcements : []);
        setCanCreate(Boolean(data.can_create));
        setCanApprove(Boolean(data.can_approve));
      }
    } catch {
      // silent fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const win = window as unknown as {
      openAnnouncementsPanel?: (compose?: boolean) => void;
      closeAnnouncementsPanel?: () => void;
    };

    win.openAnnouncementsPanel = (compose = false) => {
      setPopupItem(null);
      setOpen(true);
      setFeedback(null);
      setShowComposer(Boolean(compose));
      void loadAnnouncements();
    };

    win.closeAnnouncementsPanel = () => {
      setOpen(false);
      setShowComposer(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [loadAnnouncements, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          is_important: isImportant,
          is_confidential: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTitle('');
        setMessage('');
        setShowComposer(false);
        setFeedback({
          type: 'ok',
          text: 'Submitted. Status: Waiting for Admin Approval (Sudhakar Sir).',
        });
        await loadAnnouncements();
      } else {
        setFeedback({ type: 'err', text: data.error || 'Could not submit announcement.' });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error while submitting announcement.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproval = async (id: number, decision: 'approve' | 'reject') => {
    setActionBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/announcements/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({
          type: 'ok',
          text:
            decision === 'approve'
              ? 'Announcement approved and published live.'
              : 'Announcement rejected.',
        });
        await loadAnnouncements();
      } else {
        setFeedback({ type: 'err', text: data.error || 'Approval action failed.' });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error updating approval.' });
    } finally {
      setActionBusyId(null);
    }
  };

  if (!open) {
    if (!popupItem) return null;
    const popupAvatar = popupItem.sender_avatar || '/assets/images/iibc_logo.png';
    return (
      <div
        id="announcementPcPopup"
        role="alertdialog"
        aria-label="New Announcement"
        style={{
          position: 'fixed',
          top: '76px',
          right: '20px',
          width: 'min(410px, calc(100vw - 24px))',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '16px',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.18)',
          zIndex: 12500,
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
            <span
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '7px',
                background: '#FEF2F2',
                color: '#7A1C1C',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
            </span>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              New Announcement
            </span>
          </div>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => dismissPopup(popupItem.id)}
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '7px',
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              color: '#475569',
              fontSize: '16px',
              lineHeight: 1,
              cursor: 'pointer',
            }}
          >
            &times;
          </button>
        </div>

        {/* Instagram-style row */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              padding: popupItem.is_super_sender ? '2px' : '0',
              background: popupItem.is_super_sender
                ? 'linear-gradient(135deg, #D4AF37 0%, #FDE047 50%, #B8860B 100%)'
                : '#E2E8F0',
              flexShrink: 0,
            }}
          >
            <img
              src={popupAvatar}
              alt="Official sender"
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                objectFit: 'cover',
                display: 'block',
                background: '#FFFFFF',
                border: '1.5px solid #FFFFFF',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div
            style={{
              flex: 1,
              minWidth: 0,
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '14px 14px 14px 4px',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
              <strong style={{ fontSize: '13px', color: '#0F172A', wordBreak: 'break-word' }}>
                {popupItem.title}
              </strong>
              {popupItem.is_important && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: '#FEF2F2',
                    color: '#DC2626',
                    border: '1px solid #FECACA',
                    borderRadius: '999px',
                    padding: '1px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '11px',
                      height: '11px',
                      borderRadius: '50%',
                      background: '#DC2626',
                      color: '#FFFFFF',
                      fontSize: '8px',
                      fontWeight: 800,
                    }}
                  >
                    !
                  </span>
                  Important
                </span>
              )}
            </div>
            <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.45, color: '#334155', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {popupItem.message}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <span style={{ fontSize: '11px', color: '#64748B' }}>
            {formatAnnouncementTime(popupItem.created_at)}
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => dismissPopup(popupItem.id)}
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                color: '#475569',
                borderRadius: '7px',
                padding: '5px 10px',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem('iibc_seen_announcement_id', String(popupItem.id));
                setPopupItem(null);
                setOpen(true);
                void loadAnnouncements();
              }}
              style={{
                background: '#7A1C1C',
                border: 'none',
                color: '#FFFFFF',
                borderRadius: '7px',
                padding: '5px 11px',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              View All
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="announcementsPanelOverlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(3px)',
        zIndex: 13000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Announcements"
        style={{
          width: 'min(580px, 100%)',
          maxHeight: '88vh',
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.22)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            background: '#FFFFFF',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#7A1C1C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>
                Announcements
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
                Official IIBC notices &amp; confidential circulars
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {canCreate && (
              <button
                type="button"
                onClick={() => {
                  setShowComposer((v) => !v);
                  setFeedback(null);
                }}
                style={{
                  background: '#7A1C1C',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '9px',
                  padding: '8px 12px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {showComposer ? 'Close Composer' : '+ New Announcement'}
              </button>
            )}
            <button
              type="button"
              aria-label="Close Announcements"
              onClick={() => setOpen(false)}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                color: '#475569',
                fontSize: '18px',
                lineHeight: 1,
                cursor: 'pointer',
              }}
            >
              &times;
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            padding: '16px 20px',
            overflowY: 'auto',
            background: '#F8FAFC',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {feedback && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: 600,
                background: feedback.type === 'ok' ? '#ECFDF5' : '#FEF2F2',
                color: feedback.type === 'ok' ? '#047857' : '#B91C1C',
                border: `1px solid ${feedback.type === 'ok' ? '#A7F3D0' : '#FECACA'}`,
              }}
            >
              {feedback.text}
            </div>
          )}

          {/* Composer (GS & School/Project Heads only) */}
          {showComposer && canCreate && (
            <form
              onSubmit={handleSubmit}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Draft Official Announcement
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#B45309',
                    background: '#FEF3C7',
                    border: '1px solid #FDE68A',
                    padding: '2px 8px',
                    borderRadius: '999px',
                  }}
                >
                  Requires Admin Approval
                </span>
              </div>

              <input
                type="text"
                required
                maxLength={180}
                placeholder="Announcement subject / headline..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              <textarea
                required
                rows={3}
                placeholder="Write concise announcement message (sender identity remains anonymous)..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  resize: 'vertical',
                  outline: 'none',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isImportant}
                    onChange={(e) => setIsImportant(e.target.checked)}
                  />
                  Mark as <strong>Important</strong>
                </label>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowComposer(false)}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      color: '#475569',
                      borderRadius: '8px',
                      padding: '7px 12px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      background: '#7A1C1C',
                      border: 'none',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      padding: '7px 14px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: submitting ? 'not-allowed' : 'pointer',
                      opacity: submitting ? 0.7 : 1,
                    }}
                  >
                    {submitting ? 'Submitting...' : 'Submit for Approval'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* List */}
          {loading ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
              Loading announcements...
            </div>
          ) : items.length === 0 ? (
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '32px 20px',
                textAlign: 'center',
                color: '#64748B',
                fontSize: '13px',
              }}
            >
              No published announcements at the moment.
            </div>
          ) : (
            items.map((item) => {
              const isPending = item.status === 'Pending Approval';
              const avatarSrc = item.sender_avatar || '/assets/images/iibc_logo.png';
              return (
                <article
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '10px',
                    width: '100%',
                  }}
                >
                  {/* Left Side: Sender's Circular Photo (Instagram Chat Style) */}
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      padding: item.is_super_sender ? '2px' : '0',
                      background: item.is_super_sender
                        ? 'linear-gradient(135deg, #D4AF37 0%, #FDE047 50%, #B8860B 100%)'
                        : '#E2E8F0',
                      flexShrink: 0,
                      marginBottom: '20px',
                      boxShadow: item.is_super_sender
                        ? '0 2px 8px rgba(212, 175, 55, 0.3)'
                        : '0 1px 2px rgba(15, 23, 42, 0.08)',
                    }}
                  >
                    <img
                      src={avatarSrc}
                      alt="Official sender"
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        display: 'block',
                        background: '#FFFFFF',
                        border: '1.5px solid #FFFFFF',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  {/* Right Side: Instagram-style Message Bubble + Date/Timing Below */}
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '16px 16px 16px 4px',
                        padding: '12px 14px',
                        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      {/* Top Row inside Bubble: Headline + Small Important Component */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <h4
                          style={{
                            margin: 0,
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: '#0F172A',
                            lineHeight: 1.35,
                            wordBreak: 'break-word',
                          }}
                        >
                          {item.title}
                        </h4>

                        {item.is_important && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              background: '#FEF2F2',
                              color: '#DC2626',
                              border: '1px solid #FECACA',
                              borderRadius: '999px',
                              padding: '2px 8px',
                              fontSize: '10.5px',
                              fontWeight: 700,
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                            }}
                          >
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                background: '#DC2626',
                                color: '#FFFFFF',
                                fontSize: '8.5px',
                                fontWeight: 800,
                                lineHeight: 1,
                              }}
                            >
                              !
                            </span>
                            Important
                          </span>
                        )}
                      </div>

                      {/* Message Content */}
                      <p
                        style={{
                          margin: 0,
                          fontSize: '13px',
                          lineHeight: 1.5,
                          color: '#334155',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                        }}
                      >
                        {item.message}
                      </p>
                    </div>

                    {/* Below Bubble: Date & Timing + Confidential + Approval Actions */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        paddingLeft: '4px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                          {formatAnnouncementTime(item.created_at)}
                        </span>
                        {item.is_confidential && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 600,
                              color: '#64748B',
                              background: '#F1F5F9',
                              border: '1px solid #E2E8F0',
                              borderRadius: '4px',
                              padding: '1px 5px',
                            }}
                          >
                            Confidential
                          </span>
                        )}
                        {isPending && (
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 600,
                              color: '#B45309',
                              background: '#FFFBEB',
                              border: '1px solid #FDE68A',
                              borderRadius: '5px',
                              padding: '1px 7px',
                            }}
                          >
                            Waiting for Admin Approval
                          </span>
                        )}
                      </div>

                      {isPending && canApprove && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            disabled={actionBusyId === item.id}
                            onClick={() => handleApproval(item.id, 'approve')}
                            style={{
                              background: '#059669',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '6px',
                              padding: '3px 9px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={actionBusyId === item.id}
                            onClick={() => handleApproval(item.id, 'reject')}
                            style={{
                              background: '#FFFFFF',
                              color: '#B91C1C',
                              border: '1px solid #FECACA',
                              borderRadius: '6px',
                              padding: '3px 9px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
