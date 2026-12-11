'use client';

import React from 'react';
import type { AuthUser } from '@/lib/auth';

export interface MobileMoreProps {
  user?: Partial<AuthUser> | null;
  counts?: Record<string, number>;
}

export default function MobileMore({}: MobileMoreProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = typeof window !== 'undefined' ? (window as any) : {};

  return (
    <>
      <section className="page-title-section">
        <h2 className="page-title">Settings &amp; System</h2>
        <p className="page-subtitle">Center configuration &amp; incubation parameters</p>
      </section>

      <main className="content-page-container">
        <div className="dashboard-split-grid">
          {/* Left Column: Incubation Center Info & API Architecture */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Incubation Center Info Card */}
            <div className="sheet-info-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                <div className="brand-icon-box" style={{ width: '44px', height: '44px' }}>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path>
                    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-2.05 11a22.35 22.35 0 0 1-4 2z"></path>
                    <path d="M9 12H4s.55-3.03 2-4.5c1.26-1.26 3.5-1.5 3.5-1.5"></path>
                    <path d="M15 15v5s3.03-.55 4.5-2c1.26-1.26 1.5-3.5 1.5-3.5"></path>
                  </svg>
                </div>
                <div>
                  <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#0F172A' }}>
                    AUM CRM • Powered By IIBC
                  </h3>
                  <p style={{ fontSize: '12px', color: '#64748B' }}>
                    Innovation &amp; Incubation Board Center
                  </p>
                  <span
                    className="stage-badge green"
                    style={{ marginTop: '3px', fontSize: '10px' }}
                  >
                    Mobile Full-Stack Active
                  </span>
                </div>
              </div>

              <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.45 }}>
                Campus startup management CRM built on a modular PHP architecture with decoupled REST API endpoints, ready for seamless production database or API hookups.
              </p>
            </div>

            {/* API & Data Link Information */}
            <div
              className="sheet-info-card"
              style={{ background: '#F8FAFC', border: '1.5px dashed #CBD5E1' }}
            >
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>
                REST API Decoupled Architecture
              </h4>
              <p
                style={{
                  fontSize: '12px',
                  color: '#64748B',
                  lineHeight: 1.45,
                  marginBottom: '10px',
                }}
              >
                All mobile views trigger clean REST endpoints (`/api/projects`, `/api/evaluation/*`, `/api/updates`, `/api/team`). When production database credentials or remote endpoints are provided, data switches instantaneously.
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <a
                  href="/api/projects/1"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-action-secondary"
                  style={{
                    fontSize: '11.5px',
                    textDecoration: 'none',
                    padding: '6px 10px',
                    height: '32px',
                  }}
                >
                  Inspect /api/projects/1
                </a>
                <a
                  href="/api/notifications"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-action-secondary"
                  style={{
                    fontSize: '11.5px',
                    textDecoration: 'none',
                    padding: '6px 10px',
                    height: '32px',
                  }}
                >
                  Inspect /api/notifications
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Navigation Options List */}
          <div
            className="sheet-info-card"
            style={{
              padding: '4px 12px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              className="more-nav-link"
              onClick={() => win.SheetManager?.open('userProfileSheet')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>Officer Account Profile</span>
              </div>
              <span style={{ color: '#94A3B8', fontSize: '18px' }}>&rsaquo;</span>
            </button>

            <button
              type="button"
              className="more-nav-link"
              onClick={() => win.SheetManager?.open('filterSheet')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#7E22CE"
                  strokeWidth="2"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                <span>Department &amp; Category Filters</span>
              </div>
              <span style={{ color: '#94A3B8', fontSize: '18px' }}>&rsaquo;</span>
            </button>

            <button
              type="button"
              className="more-nav-link"
              onClick={() => {
                const w = win as unknown as { openAnnouncementsPanel?: (compose?: boolean) => void };
                if (typeof w.openAnnouncementsPanel === 'function') {
                  w.openAnnouncementsPanel(false);
                } else {
                  win.SheetManager?.open('notificationsSheet');
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span>Committee Notifications &amp; Alerts</span>
              </div>
              <span style={{ color: '#94A3B8', fontSize: '18px' }}>&rsaquo;</span>
            </button>

            <button
              type="button"
              className="more-nav-link"
              onClick={() => win.SheetManager?.open('rubricGuideSheet')}
              style={{ borderBottom: 'none' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="2"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                </svg>
                <span>Evaluation Rubric Criteria Guidelines</span>
              </div>
              <span style={{ color: '#94A3B8', fontSize: '18px' }}>&rsaquo;</span>
            </button>
          </div>
        </div>
      </main>

      {/* Rubric Guide Bottom Sheet */}
      <div id="rubricGuideSheet" className="sheet-modal" style={{ maxHeight: '75vh' }}>
        <div className="sheet-handle-bar"></div>

        <div className="sheet-header">
          <div className="sheet-header-top">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                100-Mark Rubric Guide
              </h3>
              <p className="sheet-meta-desc">Incubation syndicate evaluation criteria</p>
            </div>
            <button
              type="button"
              className="sheet-close-btn"
              data-close-sheet="rubricGuideSheet"
              onClick={() => win.SheetManager?.close('rubricGuideSheet')}
            >
              &times;
            </button>
          </div>
        </div>

        <div className="sheet-body-content no-scrollbar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#475569' }}>
            <div style={{ padding: '10px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F172A' }}>
                <span>Problem &amp; Need Validation</span>
                <span>15 Marks</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Validation of target customer pain points and market survey.
              </div>
            </div>

            <div style={{ padding: '10px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F172A' }}>
                <span>Solution &amp; Innovation</span>
                <span>20 Marks</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Novelty, IP defensibility, and technological differentiation.
              </div>
            </div>

            <div style={{ padding: '10px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F172A' }}>
                <span>Technical Feasibility</span>
                <span>15 Marks</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Architecture viability, prototype maturity, and engineering roadmap.
              </div>
            </div>

            <div style={{ padding: '10px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F172A' }}>
                <span>Market Opportunity</span>
                <span>15 Marks</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Total addressable market (TAM), go-to-market plan, revenue model.
              </div>
            </div>

            <div style={{ padding: '10px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F172A' }}>
                <span>Team Capability</span>
                <span>10 Marks</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Complementary skills, commitment, and faculty mentor guidance.
              </div>
            </div>

            <div style={{ padding: '10px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F172A' }}>
                <span>Presentation &amp; Pitch</span>
                <span>15 Marks</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Quality of pitch deck, communication clarity, and Q&amp;A defense.
              </div>
            </div>

            <div style={{ padding: '10px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F172A' }}>
                <span>Impact &amp; Scalability</span>
                <span>10 Marks</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Societal impact, sustainability, and regional employment creation.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
