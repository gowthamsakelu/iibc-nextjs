'use client';

import React from 'react';

export interface DesktopDashboardProps {
  projects?: any[];
  user?: Record<string, any> | null;
}

export default function DesktopDashboard({
  projects = [],
  user,
}: DesktopDashboardProps) {
  const totalP = projects.length;
  let newP = 0;
  let apprP = 0;
  let reassessP = 0;

  for (const p of projects) {
    const stg = String(p?.stage ?? '').toLowerCase();
    if (stg === 'approved' || stg === 'development' || stg === 'incubation') {
      apprP++;
    } else if (
      stg.includes('re-assessment') ||
      stg.includes('reassign') ||
      stg.includes('re assessment')
    ) {
      reassessP++;
    } else {
      newP++;
    }
  }

  const userName = user?.name ?? 'Anand Barai';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        height: '100%',
        overflowY: 'auto',
      }}
      className="no-scrollbar"
    >
      {/* Top Welcome Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #7B1113 0%, #4A080A 100%)',
          borderRadius: '16px',
          padding: '24px 28px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 15px rgba(123, 17, 19, 0.2)',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '11.5px',
              fontWeight: 800,
              color: '#EBA73C',
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
            }}
          >
            Executive Management Console
          </span>
          <h2
            style={{
              margin: '4px 0 6px 0',
              fontSize: '22px',
              fontWeight: 800,
            }}
          >
            Welcome back, {userName}
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: '13.5px',
              color: '#F1F5F9',
              opacity: 0.9,
            }}
          >
            Overview of startup cohorts, review pipeline, and incubator allocation
            metrics.
          </p>
        </div>
        <a
          href="/projects"
          style={{
            background: '#EBA73C',
            color: '#7B1113',
            fontWeight: 800,
            padding: '10px 20px',
            borderRadius: '10px',
            textDecoration: 'none',
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          <span>View All Projects</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </a>
      </div>

      {/* Metrics Row (Matching Template Reference) */}
      <div
        className="metrics-row"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
        }}
      >
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '14px',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Total Projects
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#0F172A',
              margin: '4px 0',
            }}
          >
            {totalP}
          </div>
          <div style={{ fontSize: '12px', color: '#10B981', fontWeight: 600 }}>
            Active Cohort 2026
          </div>
        </div>

        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '14px',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            New Applications
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#2563EB',
              margin: '4px 0',
            }}
          >
            {newP}
          </div>
          <div style={{ fontSize: '12px', color: '#64748B' }}>
            Pending Screening
          </div>
        </div>

        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '14px',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Approved Startups
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#059669',
              margin: '4px 0',
            }}
          >
            {apprP}
          </div>
          <div style={{ fontSize: '12px', color: '#10B981', fontWeight: 600 }}>
            In Active Incubation
          </div>
        </div>

        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '14px',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Re-Assessment
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#D97706',
              margin: '4px 0',
            }}
          >
            {reassessP}
          </div>
          <div style={{ fontSize: '12px', color: '#64748B' }}>
            Awaiting Re-pitch
          </div>
        </div>
      </div>

      {/* Recent Projects Preview */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '16px',
          padding: '20px 24px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: 800,
              color: '#0F172A',
            }}
          >
            Recent Startup Applications
          </h3>
          <a
            href="/projects"
            style={{
              fontSize: '13px',
              fontWeight: 700,
              color: '#7B1113',
              textDecoration: 'none',
            }}
          >
            View Directory →
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {projects.slice(0, 5).map((rp, idx) => (
            <div
              key={rp.id ?? idx}
              style={{
                padding: '12px 14px',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
              onClick={() => {
                window.location.href = '/projects';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    background: '#EFF6FF',
                    color: '#1D4ED8',
                    fontWeight: 800,
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {rp.code || 'PR'}
                </div>
                <div>
                  <h4
                    style={{
                      margin: 0,
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    {rp.title}
                  </h4>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '11.5px',
                      color: '#64748B',
                    }}
                  >
                    {rp.lead_name} • {rp.department}
                  </p>
                </div>
              </div>
              <span
                className={`status-pill status-${String(rp.stage ?? 'new')
                  .toLowerCase()
                  .replace(/ /g, '-')}`}
                style={{ fontSize: '11px' }}
              >
                <span className="dot"></span>
                {rp.stage}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
