'use client';

import React from 'react';
import Link from 'next/link';
import type { ProjectRecord } from '@/lib/services/projects';
import type { AuthUser } from '@/lib/auth';

export interface MobileDashboardProps {
  user?: Partial<AuthUser> | null;
  projects?: ProjectRecord[];
  counts?: Record<string, number>;
  recentUpdates?: unknown[];
  deptCounts?: Record<string, number>;
  recentProjects?: ProjectRecord[];
}

export default function MobileDashboard({
  projects = [],
  counts = {},
  deptCounts,
  recentProjects,
}: MobileDashboardProps) {
  const computedDeptCounts: Record<string, number> =
    deptCounts ??
    projects.reduce<Record<string, number>>((acc, p) => {
      if (p.is_archived) return acc;
      const dept = p.department || 'Other';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {});

  const computedRecentProjects = recentProjects ?? projects.slice(0, 5);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = typeof window !== 'undefined' ? (window as any) : {};

  return (
    <>
      <section className="page-title-section">
        <h2 className="page-title">Incubation Dashboard</h2>
        <p className="page-subtitle">Student startup pipeline &amp; committee analytics</p>
      </section>

      <main className="content-page-container">
        {/* Top 4 KPI Metrics Grid - 2 cols on mobile, 4 cols on desktop */}
        <div className="dashboard-kpi-grid">
          <div
            className="sheet-info-card"
            style={{
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
              borderColor: '#BFDBFE',
            }}
          >
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#1E40AF',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
              }}
            >
              Total Ideas
            </span>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#1E3A8A',
                marginTop: '3px',
                lineHeight: 1.1,
              }}
            >
              {counts['All'] ?? 12}
            </div>
            <span style={{ fontSize: '11px', color: '#3B82F6', fontWeight: 600 }}>
              Active student startups
            </span>
          </div>

          <div
            className="sheet-info-card"
            style={{
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)',
              borderColor: '#FCD34D',
            }}
          >
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#92400E',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
              }}
            >
              Under Review
            </span>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#78350F',
                marginTop: '3px',
                lineHeight: 1.1,
              }}
            >
              {counts['In Review'] ?? 3}
            </div>
            <span style={{ fontSize: '11px', color: '#B45309', fontWeight: 600 }}>
              Committee screening
            </span>
          </div>

          <div
            className="sheet-info-card"
            style={{
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #F3E8FF 0%, #E9D5FF 100%)',
              borderColor: '#D8B4FE',
            }}
          >
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#6B21A8',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
              }}
            >
              Pitch Sessions
            </span>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#581C87',
                marginTop: '3px',
                lineHeight: 1.1,
              }}
            >
              {counts['Presentation'] ?? 3}
            </div>
            <span style={{ fontSize: '11px', color: '#7E22CE', fontWeight: 600 }}>
              Scheduled for rubric
            </span>
          </div>

          <div
            className="sheet-info-card"
            style={{
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #DCFCE7 0%, #BBF7D0 100%)',
              borderColor: '#86EFAC',
            }}
          >
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#166534',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
              }}
            >
              Incubated
            </span>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#14532D',
                marginTop: '3px',
                lineHeight: 1.1,
              }}
            >
              {(counts['Approved'] ?? 2) + (counts['Incubation'] ?? 1)}
            </div>
            <span style={{ fontSize: '11px', color: '#15803D', fontWeight: 600 }}>
              Chancellor cleared
            </span>
          </div>
        </div>

        {/* Quick Action Shortcut Pills */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto' }} className="no-scrollbar">
          <button
            type="button"
            className="filter-pill active"
            onClick={() => win.SheetManager?.open('applySheet')}
          >
            + New Proposal
          </button>
          <Link href="/calendar" className="filter-pill" style={{ textDecoration: 'none' }}>
            📅 Pitch Calendar
          </Link>
          <Link href="/applications" className="filter-pill" style={{ textDecoration: 'none' }}>
            📋 Pending Reviews
          </Link>
        </div>

        {/* Split Grid: Incubation Funnel & Department Engagement Side-by-Side on Desktop */}
        <div className="dashboard-split-grid">
          {/* Incubation Funnel Progress */}
          <div className="sheet-info-card">
            <div className="sheet-card-header">
              <div className="sheet-card-title">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                <span>Incubation Stage Funnel</span>
              </div>
              <Link href="/projects" className="btn-card-action">
                View All &rarr;
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    marginBottom: '3px',
                  }}
                >
                  <span style={{ color: '#0F172A' }}>1. Applied ({counts['Applied'] ?? 0})</span>
                  <span style={{ color: '#2563EB' }}>100%</span>
                </div>
                <div
                  style={{
                    height: '5px',
                    background: '#E2E8F0',
                    borderRadius: '9999px',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ width: '100%', height: '100%', background: '#3B82F6' }}></div>
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    marginBottom: '3px',
                  }}
                >
                  <span style={{ color: '#0F172A' }}>2. In Review ({counts['In Review'] ?? 0})</span>
                  <span style={{ color: '#D97706' }}>75%</span>
                </div>
                <div
                  style={{
                    height: '5px',
                    background: '#E2E8F0',
                    borderRadius: '9999px',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ width: '75%', height: '100%', background: '#F59E0B' }}></div>
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    marginBottom: '3px',
                  }}
                >
                  <span style={{ color: '#0F172A' }}>
                    3. Presentation ({counts['Presentation'] ?? 0})
                  </span>
                  <span style={{ color: '#7E22CE' }}>55%</span>
                </div>
                <div
                  style={{
                    height: '5px',
                    background: '#E2E8F0',
                    borderRadius: '9999px',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ width: '55%', height: '100%', background: '#8B5CF6' }}></div>
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    marginBottom: '3px',
                  }}
                >
                  <span style={{ color: '#0F172A' }}>
                    4. Approved &amp; Incubated ({(counts['Approved'] ?? 0) + (counts['Incubation'] ?? 0)})
                  </span>
                  <span style={{ color: '#16A34A' }}>35%</span>
                </div>
                <div
                  style={{
                    height: '5px',
                    background: '#E2E8F0',
                    borderRadius: '9999px',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ width: '35%', height: '100%', background: '#10B981' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Department Engagement Breakdown */}
          <div className="sheet-info-card">
            <div className="sheet-card-header">
              <div className="sheet-card-title">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
                  <line x1="9" y1="22" x2="9" y2="22"></line>
                  <line x1="15" y1="22" x2="15" y2="22"></line>
                </svg>
                <span>Department Representation</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {Object.entries(computedDeptCounts).map(([deptName, cnt]) => (
                <div
                  key={deptName}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 0',
                    borderBottom: '1px solid #F8FAFC',
                    fontSize: '12.5px',
                  }}
                >
                  <span style={{ color: '#0F172A', fontWeight: 600 }}>{deptName}</span>
                  <span
                    style={{
                      background: '#F1F5F9',
                      color: '#475569',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      fontSize: '11.5px',
                    }}
                  >
                    {cnt} Startups
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Startup Submissions */}
        <div className="sheet-info-card">
          <div className="sheet-card-header">
            <div className="sheet-card-title">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span>Recent Submissions</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {computedRecentProjects.map((rp) => (
              <div
                key={rp.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: '11px',
                  background: '#F8FAFC',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onClick={() => win.openProjectDetails?.(rp.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="project-code-avatar"
                    style={{ width: '34px', height: '34px', fontSize: '12.5px' }}
                  >
                    {rp.code}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#0F172A',
                        lineHeight: 1.2,
                      }}
                    >
                      {rp.title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '1px' }}>
                      {rp.lead_name} • {rp.department}
                    </div>
                  </div>
                </div>
                <span className={`stage-badge ${rp.stage_badge_color}`} style={{ fontSize: '10px' }}>
                  {rp.stage}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
