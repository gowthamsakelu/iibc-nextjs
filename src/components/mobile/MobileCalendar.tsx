'use client';

import React, { useState } from 'react';
import type { ProjectRecord } from '@/lib/services/projects';
import type { AuthUser } from '@/lib/auth';

export interface MobileCalendarProps {
  user?: Partial<AuthUser> | null;
  projects?: ProjectRecord[];
  calendarEvents?: unknown[];
  pitchProjects?: ProjectRecord[];
}

const CALENDAR_DAYS = [
  'Wed 28 Oct',
  'Thu 29 Oct',
  'Today (Fri 30 Oct)',
  'Mon 2 Nov',
  'Tue 3 Nov',
];

export default function MobileCalendar({
  projects = [],
  pitchProjects,
}: MobileCalendarProps) {
  const [selectedDay, setSelectedDay] = useState<string>('Today (Fri 30 Oct)');

  const resolvedPitchProjects =
    pitchProjects ?? projects.filter((p) => p.stage === 'Presentation' && !p.is_archived);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = typeof window !== 'undefined' ? (window as any) : {};

  return (
    <>
      <section className="page-title-section">
        <h2 className="page-title">Presentation Calendar</h2>
        <p className="page-subtitle">Scheduled pitch sessions &amp; committee reviews</p>
      </section>

      {/* Week Date Switcher */}
      <section className="pills-scroll-container no-scrollbar" style={{ marginBottom: '4px' }}>
        {CALENDAR_DAYS.map((day) => (
          <button
            key={day}
            type="button"
            className={`filter-pill ${selectedDay === day ? 'active' : ''}`}
            onClick={(e) => {
              setSelectedDay(day);
              win.selectCalendarDay?.(e.currentTarget);
            }}
          >
            {day}
          </button>
        ))}
      </section>

      <main className="content-page-container">
        <div className="dashboard-split-grid">
          {/* Active Presentation Featured Card */}
          <div
            className="sheet-info-card"
            style={{
              borderLeft: '4px solid #7E22CE',
              background: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '6px',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#7E22CE',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Today&apos;s Featured Session
                </span>
                <span className="stage-badge purple" style={{ fontSize: '11px' }}>
                  03:00 PM
                </span>
              </div>

              <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', lineHeight: 1.25 }}>
                LayerFlow AI Pitch
              </h3>
              <p style={{ fontSize: '12.5px', color: '#475569', margin: '4px 0 10px 0', lineHeight: 1.45 }}>
                Formal pitch presentation before IIBC Review Board and Chancellor delegates on LLM automation feasibility.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  fontSize: '11.5px',
                  color: '#64748B',
                  marginBottom: '14px',
                }}
              >
                <div>
                  📍 <strong>Venue:</strong> Incubation Boardroom A (Innovation Tower)
                </div>
                <div>
                  👥 <strong>Lead:</strong> Aarav Deshmukh (Team of 4 • B.E. IT)
                </div>
                <div>
                  📋 <strong>Rubric Target:</strong> 100 Marks (Problem, Tech, Market, Team)
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
              <button
                type="button"
                className="btn-action-primary"
                style={{ flex: 2, height: '38px' }}
                onClick={() => win.openProjectDetails?.(1, 'tab-evaluation')}
              >
                Open Evaluation Sheet
              </button>
              <button
                type="button"
                className="btn-action-secondary"
                style={{ flex: 1, height: '38px' }}
                onClick={() => win.openProjectDetails?.(1, 'tab-overview')}
              >
                Details
              </button>
            </div>
          </div>

          {/* Scheduled Pitch Pipeline */}
          <div className="sheet-info-card" style={{ display: 'flex', flexDirection: 'column' }}>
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
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>Upcoming Pitch Schedule</span>
              </div>
              <button
                type="button"
                className="btn-card-action"
                onClick={() => win.SheetManager?.open('schedulePitchSheet')}
              >
                + Schedule
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {resolvedPitchProjects.map((pp) => (
                <div
                  key={pp.id}
                  style={{
                    padding: '10px 12px',
                    background: '#F8FAFC',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                  onClick={() => win.openProjectDetails?.(pp.id, 'tab-evaluation')}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '3px',
                    }}
                  >
                    <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>{pp.title}</h4>
                    <span className="stage-badge purple" style={{ fontSize: '10px' }}>
                      Pitch Scheduled
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#64748B', marginBottom: '5px', lineHeight: 1.35 }}>
                    {pp.tagline}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '11px',
                      color: '#94A3B8',
                    }}
                  >
                    <span>
                      Lead: {pp.lead_name} ({pp.department})
                    </span>
                    <span style={{ color: '#2563EB', fontWeight: 600 }}>
                      Score: {pp.total_score}/100 &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Schedule Pitch Bottom Sheet Modal */}
      <div id="schedulePitchSheet" className="sheet-modal" style={{ maxHeight: '80vh' }}>
        <div className="sheet-handle-bar"></div>

        <div className="sheet-header">
          <div className="sheet-header-top">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                Schedule Pitch Session
              </h3>
              <p className="sheet-meta-desc">Assign presentation slot and review committee</p>
            </div>
            <button
              type="button"
              className="sheet-close-btn"
              data-close-sheet="schedulePitchSheet"
              onClick={() => win.SheetManager?.close('schedulePitchSheet')}
            >
              &times;
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            win.SheetManager?.close('schedulePitchSheet');
            alert('Pitch slot reserved successfully!');
          }}
          className="sheet-body-content no-scrollbar"
        >
          <div className="form-group">
            <label className="form-label" htmlFor="scheduleProjectSelect">
              Select Startup Project *
            </label>
            <select id="scheduleProjectSelect" className="form-select" required>
              {projects.map((ap) => (
                <option key={ap.id} value={ap.id}>
                  {ap.title} ({ap.lead_name} - {ap.stage})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" className="form-input" defaultValue="2026-11-02" />
            </div>
            <div className="form-group">
              <label className="form-label">Time</label>
              <input type="time" className="form-input" defaultValue="14:00" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Venue / Room</label>
            <select className="form-select">
              <option value="boardroom-a">Incubation Boardroom A</option>
              <option value="boardroom-b">Innovation Lab Demo Hall</option>
              <option value="virtual">Virtual Google Meet / Zoom</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px', paddingBottom: '24px' }}>
            <button
              type="button"
              className="btn-action-secondary"
              data-close-sheet="schedulePitchSheet"
              onClick={() => win.SheetManager?.close('schedulePitchSheet')}
              style={{ flex: 1, height: '44px' }}
            >
              Cancel
            </button>
            <button type="submit" className="btn-action-primary" style={{ flex: 2, height: '44px' }}>
              Confirm Slot
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
