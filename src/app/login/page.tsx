'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function LoginFormInner() {
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect') || '/projects';
  const loggedOut = searchParams.get('logged_out') === '1';

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    loggedOut ? 'You have been signed out securely.' : ''
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const resp = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          password,
          redirect: redirectParam,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setError(data.message || 'Invalid User ID / Email or Password.');
        setLoading(false);
        return;
      }
      setSuccess(data.message || 'Login successful. Redirecting...');
      window.location.href = data.redirect || '/projects';
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div
      className="login-body"
      style={{
        margin: 0,
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #FBF8F6 0%, #FFFFFF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: '#0F172A',
        boxSizing: 'border-box',
        padding: '20px 16px',
      }}
    >
      <style>{`
        .login-card { width: 100%; max-width: 420px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 24px; box-shadow: 0 20px 40px -15px rgba(123, 17, 19, 0.1), 0 4px 12px rgba(15, 23, 42, 0.03); padding: 32px 28px; box-sizing: border-box; position: relative; overflow: hidden; }
        .login-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #7B1113 0%, #A8181D 45%, #EBA73C 100%); }
        .login-brand { text-align: center; margin-bottom: 24px; }
        .login-brand-logo-box { max-width: 260px; margin: 0 auto 12px auto; }
        .login-title { font-size: 20px; font-weight: 800; color: #7B1113; margin: 4px 0 2px 0; letter-spacing: -0.02em; }
        .login-subtitle { font-size: 13px; color: #64748B; margin: 0; font-weight: 500; }
        .login-alert { padding: 12px 14px; border-radius: 12px; font-size: 13px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; line-height: 1.4; }
        .login-alert.error { background-color: #FEF2F2; border: 1px solid #FECACA; color: #B91C1C; }
        .login-alert.success { background-color: #F0FDF4; border: 1px solid #BBF7D0; color: #15803D; }
        .form-group-login { margin-bottom: 18px; }
        .form-group-login label { display: block; font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 7px; }
        .input-icon-wrapper { position: relative; display: flex; align-items: center; }
        .input-icon-left { position: absolute; left: 14px; color: #94A3B8; pointer-events: none; display: flex; align-items: center; justify-content: center; }
        .login-input { width: 100%; height: 48px; background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 14px; padding: 0 44px; font-size: 14px; font-family: inherit; color: #0F172A; font-weight: 500; transition: all 0.2s ease; box-sizing: border-box; }
        .login-input:focus { outline: none; background: #FFFFFF; border-color: #7B1113; box-shadow: 0 0 0 3px rgba(123, 17, 19, 0.12); }
        .btn-toggle-password { position: absolute; right: 12px; background: none; border: none; color: #94A3B8; cursor: pointer; padding: 6px; display: flex; align-items: center; justify-content: center; border-radius: 8px; }
        .btn-login-submit { width: 100%; height: 48px; background: linear-gradient(135deg, #7B1113 0%, #5A0005 100%); color: #FFFFFF; border: 1px solid #EBA73C; border-radius: 14px; font-size: 15px; font-weight: 700; font-family: inherit; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 14px rgba(123, 17, 19, 0.35); transition: all 0.2s ease; margin-top: 24px; }
        .btn-login-submit:hover { background: #5A0005; transform: translateY(-1px); }
        .btn-login-submit:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
        .login-footer-meta { text-align: center; margin-top: 24px; padding-top: 18px; border-top: 1px solid #F1F5F9; font-size: 11.5px; color: #94A3B8; font-weight: 500; }
      `}</style>

      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-logo-box">
            <img
              src="/assets/images/iibc_logo_transparent.png"
              alt="IIBC - International Incubation & Business Center"
              style={{ width: '100%', display: 'block' }}
            />
          </div>
          <h1 className="login-title">Incubation CRM Portal</h1>
          <p className="login-subtitle">Venture Studio • Venture Launchpad</p>
        </div>

        {error && (
          <div className="login-alert error" role="alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>{error}</div>
          </div>
        )}

        {success && (
          <div className="login-alert success" role="alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <div>{success}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} id="loginForm" autoComplete="on">
          <div className="form-group-login">
            <label htmlFor="loginUserId">
              User ID <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <div className="input-icon-wrapper">
              <div className="input-icon-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <input
                type="text"
                id="loginUserId"
                name="user_id"
                className="login-input"
                placeholder="Enter User ID"
                required
                autoFocus
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group-login">
            <label htmlFor="loginPassword">
              Password <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <div className="input-icon-wrapper">
              <div className="input-icon-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <input
                type={showPwd ? 'text' : 'password'}
                id="loginPassword"
                name="password"
                className="login-input"
                placeholder="Enter password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="btn-toggle-password"
                id="togglePasswordBtn"
                aria-label="Toggle password visibility"
                onClick={() => setShowPwd((v) => !v)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {showPwd ? (
                    <>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </>
                  ) : (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>

          <button type="submit" className="btn-login-submit" id="btnLoginSubmit" disabled={loading}>
            <span>{loading ? 'Verifying credentials...' : 'Sign In to Incubation CRM'}</span>
            {!loading && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            )}
          </button>
        </form>

        <div className="login-footer-meta">
          <div>IIBC Campus Incubation Center &bull; ERP Portal</div>
          <div style={{ marginTop: 4 }}>Authorized Personnel Access Only</div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#FBF8F6' }} />}>
      <LoginFormInner />
    </Suspense>
  );
}
