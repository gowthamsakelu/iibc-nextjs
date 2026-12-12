'use client';

import React, { useState } from 'react';
import type { AuthUser } from '@/lib/auth';
import type { ProjectRecord } from '@/lib/services/projects';

export interface MobileProjectLookupProps {
  user?: Partial<AuthUser> | null;
}

export default function MobileProjectLookup({ user }: MobileProjectLookupProps) {
  const [queryText, setQueryText] = useState('');
  const [activeMode, setActiveMode] = useState<'find' | 'cancel'>('find');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [foundProject, setFoundProject] = useState<ProjectRecord | null>(null);

  const win = typeof window !== 'undefined' ? (window as unknown as Record<string, any>) : {};

  async function handleLookup(rawInput?: string) {
    const q = String(rawInput ?? queryText).trim();
    if (!q) return;
    setQueryText(q);
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/projects/lookup?project_id=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.project) {
        setErrorMsg(data?.error || `No active project found matching ID "${q}".`);
        setFoundProject(null);
        setActiveMode('find');
        return;
      }
      const proj = data.project as ProjectRecord;
      setFoundProject(proj);
      setActiveMode('cancel');
      if (typeof win.openProjectDetails === 'function') {
        setTimeout(() => win.openProjectDetails(Number(proj.id)), 50);
      }
    } catch {
      setErrorMsg('Unable to look up project right now.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    const pid = Number(foundProject?.id || 0);
    setQueryText('');
    setActiveMode('find');
    setErrorMsg('');
    setFoundProject(null);
    try {
      await fetch(`/api/projects/lookup${pid > 0 ? `?project_id=${pid}` : ''}`, { method: 'DELETE' });
    } catch {
      // ignore
    }
  }

  const getCategoryBadge = (cat: string | null) => {
    const c = (cat || '').toLowerCase();
    if (c.includes('productivity') || c.includes('saas')) return { cls: 'badge-tour', label: cat || 'AI / SAAS' };
    if (c.includes('travel')) return { cls: 'badge-resort', label: 'TRAVEL' };
    if (c.includes('campus')) return { cls: 'badge-villa', label: 'CAMPUS' };
    if (c.includes('health') || c.includes('med')) return { cls: 'badge-activity', label: 'HEALTH' };
    if (c.includes('cleantech') || c.includes('iot')) return { cls: 'badge-transport', label: 'CLEANTECH' };
    if (c.includes('fintech')) return { cls: 'badge-tour', label: 'FINTECH' };
    if (c.includes('edtech')) return { cls: 'badge-villa', label: 'EDTECH' };
    return { cls: 'badge-tour', label: (cat || 'STARTUP').toUpperCase() };
  };

  return (
    <>
      {/* Search With Project ID Row (Below Header) */}
      <section className="mobile-search-row" style={{ paddingBottom: '8px' }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (activeMode === 'cancel') {
              void handleCancel();
            } else {
              void handleLookup();
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '5px 6px 5px 12px',
            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#64748B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="mobileLookupPageInput"
            value={queryText}
            onChange={(e) => {
              setQueryText(e.target.value);
              if (activeMode === 'cancel') setActiveMode('find');
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData?.getData('text')?.trim();
              if (pasted) {
                setQueryText(pasted);
                setTimeout(() => void handleLookup(pasted), 20);
              }
            }}
            placeholder="Search with Project ID..."
            aria-label="Search with Project ID"
            style={{
              flex: 1,
              minWidth: 0,
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '13.5px',
              color: '#0F172A',
              fontWeight: 500,
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              border: activeMode === 'cancel' ? '1px solid #CBD5E1' : 'none',
              background: activeMode === 'cancel' ? '#F1F5F9' : '#7B1113',
              color: activeMode === 'cancel' ? '#475569' : '#FFFFFF',
              borderRadius: '8px',
              padding: activeMode === 'cancel' ? '6px 10px' : '6px 14px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {loading ? '...' : activeMode === 'cancel' ? '✕' : 'Find'}
          </button>
        </form>
      </section>

      {/* Project Card Container (Matches MobileProjects Layout) */}
      <section className="projects-list-container" id="projectsContainer">
        {errorMsg && (
          <div
            style={{
              margin: '6px 0 10px',
              padding: '10px 12px',
              borderRadius: '10px',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              fontSize: '12.5px',
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </div>
        )}

        {foundProject ? (
          (() => {
            const cat = getCategoryBadge(foundProject.category);
            const code =
              foundProject.code ||
              (foundProject.title ? foundProject.title.substring(0, 2).toUpperCase() : 'PR');
            return (
              <div
                className="project-card"
                data-id={foundProject.id}
                onClick={() => win.openProjectDetails?.(Number(foundProject.id))}
                style={{ cursor: 'pointer', borderColor: '#7B1113', background: '#FDF2F2' }}
              >
                <div className="card-left-col" style={{ gap: '8px' }}>
                  <div className="project-avatar">{code}</div>
                </div>
                <div className="card-info-col">
                  <div className="card-title-row">
                    <h3 className="project-title">{foundProject.title}</h3>
                    <span className={`badge-pill ${cat.cls}`}>{cat.label}</span>
                  </div>
                  <p className="project-tagline">{foundProject.tagline || ''}</p>
                  <div className="card-meta-row">
                    <span className="meta-item">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      {foundProject.lead_name} • Team of {foundProject.team_size || 1}
                    </span>
                    <span className="meta-item">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                      {foundProject.department || 'B.E. (IT)'} • Applied: {foundProject.applied_date || 'Recent'}
                    </span>
                  </div>
                </div>
                <div className="card-right-col">
                  <span className="stage-text-simple">{foundProject.stage || 'Applied'}</span>
                </div>
              </div>
            );
          })()
        ) : (
          <div style={{ textAlign: 'center', padding: '52px 20px', color: '#64748B' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: '#FDF2F2',
                border: '1px solid #FECDD3',
                color: '#7B1113',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '12px',
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <p style={{ fontWeight: 700, fontSize: '14.5px', color: '#0F172A', margin: '0 0 4px' }}>
              Search by Project ID
            </p>
            <p style={{ fontSize: '12.5px', margin: 0, lineHeight: 1.4 }}>
              Paste a 6-digit Project ID above to view its Overview, Team, and Evaluation{user?.role ? ` (${user.role})` : ''}.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
