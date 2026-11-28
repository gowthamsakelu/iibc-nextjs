'use client';

import React, { useState } from 'react';

export interface PublicRegistrationClosedProps {
  errorTitle?: string;
  errorMessage?: string;
}

export default function PublicRegistrationClosed({
  errorTitle = 'Registration Closed',
  errorMessage = 'This project registration campaign is not currently accepting submissions.',
}: PublicRegistrationClosedProps) {
  const [emblemError, setEmblemError] = useState(false);

  return (
    <>
      <style>{`
        html, body {
            background: #F8FAFC;
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            margin: 0;
            padding: 0;
            height: auto !important;
            min-height: 100vh !important;
            overflow-y: auto !important;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .closed-card {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 20px;
            padding: 36px 28px;
            max-width: 440px;
            width: 90%;
            text-align: center;
            box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
        }
        .closed-icon-badge {
            width: 64px;
            height: 64px;
            border-radius: 16px;
            background: #FEF2F2;
            color: #EF4444;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            margin-bottom: 20px;
            border: 1px solid #FEE2E2;
        }
        .closed-title {
            font-size: 20px;
            font-weight: 800;
            color: #0F172A;
            margin: 0 0 10px 0;
        }
        .closed-message {
            font-size: 13.5px;
            color: #64748B;
            line-height: 1.6;
            margin: 0 0 24px 0;
        }
        .portal-brand {
            font-size: 12px;
            font-weight: 700;
            color: #94A3B8;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
      `}</style>
      <div className="closed-card">
        {!emblemError ? (
          <div
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '14px',
              overflow: 'hidden',
              margin: '0 auto 16px auto',
              border: '1.5px solid #EBA73C',
              boxShadow: '0 4px 10px rgba(123, 17, 19, 0.15)',
            }}
          >
            <img
              src="/assets/images/iibc_emblem.jpg"
              alt="IIBC"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={() => setEmblemError(true)}
            />
          </div>
        ) : (
          <div className="closed-icon-badge">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
        )}
        <h2 className="closed-title">{errorTitle}</h2>
        <p className="closed-message">{errorMessage}</p>
        <div className="portal-brand" style={{ color: '#7B1113', fontWeight: 800 }}>
          IIBC Incubation Cell &bull; Venture Studio
        </div>
      </div>
    </>
  );
}
