'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

const ALLOWED_EMAIL_DOMAIN_RE = /^[^\s@]+@[^\s@]+\.(org|edu\.in|in)$/i;

const SIGNUP_DEPARTMENTS = [
  'BTech',
  'Bachelor of Computer Applications (BCA)',
  'B.Sc. Data Science',
  'Master of Computer Applications (MCA)',
  'M.Sc. Data Science',
  'B.Tech in CSE (Cyber Security)',
  'B.Tech in Artificial Intelligence & Machine Learning',
  'B.Tech in Robotics & Automation',
  'B.Tech in Information Technology',
  'B.Tech in Computer Engineering',
  'B.Tech in Artificial Intelligence and Data Science',
  'B.Tech in Electronics & Telecommunications (EXTC)',
  'B.Tech in Electronics & Computer Science (E-CS)',
  'B.Tech in Electrical Engineering',
  'DSY – Information Technology',
  'DSY – Computer Science Engineering',
  'DSY– Artificial Intelligence & Data Science',
  'DSY– Artificial Intelligence & Machine Learning',
  'DSY - CSE (Cyber Security)',
  'M.Tech in Computer Engineering',
  'M.Tech in Micro Electronics & VLSI Design',
  'Ph.D Engineering & Technology',
  'B.E INFT',
  'B.E CMPN',
  'B.E EXTC',
  'B.E ECS',
  'B.E ELEC',
  'Other',
];

const FACULTY_DESIGNATIONS = [
  'Assistant Professor',
  'Associate Professor',
  'Professor',
  'Head of Department (HOD)',
  'Dean / Associate Dean',
  'Director',
  'Visiting / Adjunct Faculty',
  'Lecturer',
  'Lab / Technical Assistant',
  'Other Designation',
];

const FACULTY_SPECIALIZATIONS = [
  'Software',
  'Hardware',
  'IoT',
  'Hardware + Software',
  'Other',
];

function LoginFormInner() {
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect') || '/projects';

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [forgotIdentifier, setForgotIdentifier] = useState('');

  const [signupRole] = useState<'Student'>('Student');
  const [departmentList, setDepartmentList] = useState<string[]>(SIGNUP_DEPARTMENTS);
  const [phonePlaceholder, setPhonePlaceholder] = useState('e.g. +91 9823415678');
  const [emailDomainError, setEmailDomainError] = useState('');
  const [signupPhoto, setSignupPhoto] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupRollNo, setSignupRollNo] = useState('');
  const [signupDept, setSignupDept] = useState('');
  const [signupCustomDept, setSignupCustomDept] = useState('');
  const [signupAcademicYear, setSignupAcademicYear] = useState('');
  const [signupPhone, setSignupPhone] = useState('+91 ');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupEmpId, setSignupEmpId] = useState('');
  const [signupDesignation, setSignupDesignation] = useState('Assistant Professor');
  const [signupCustomDesignation, setSignupCustomDesignation] = useState('');
  const [signupSpecialization, setSignupSpecialization] = useState('Software');
  const [signupCustomSpec, setSignupCustomSpec] = useState('');
  const [signupExperience, setSignupExperience] = useState('');
  const [signupClassTeacherOf, setSignupClassTeacherOf] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');

  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const suffix = Math.floor(100000000 + Math.random() * 899999999);
    setPhonePlaceholder(`e.g. +91 9${suffix}`);
    fetch('/api/departments')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.departments) && data.departments.length > 0) {
          setDepartmentList([...data.departments, 'Other']);
        }
      })
      .catch(() => {});
  }, []);

  function handleSignupPhotoChange(file: File | null) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Profile photo must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSignupPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSignupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const finalDept = signupDept === 'Other' ? signupCustomDept.trim() : signupDept.trim();
    const finalDesignation =
      signupDesignation === 'Other Designation'
        ? signupCustomDesignation.trim()
        : signupDesignation.trim();
    const finalSpec =
      signupSpecialization === 'Other'
        ? signupCustomSpec.trim()
        : signupSpecialization.trim();

    if (signupRole === 'Student' && !signupPhoto) {
      setError('Please upload your profile photo.');
      return;
    }
    if (signupRole === 'Faculty' && !signupPhoto) {
      setError('Please upload your faculty profile photo.');
      return;
    }
    if (!finalDept) {
      setError('Please select or enter your department.');
      return;
    }
    if (!ALLOWED_EMAIL_DOMAIN_RE.test(signupEmail.trim())) {
      const msg = 'Only institutional emails ending in .org, .edu.in, or .in are accepted.';
      setEmailDomainError(msg);
      setError(msg);
      return;
    }
    if (signupPassword !== signupConfirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const resp = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: signupRole,
          name: signupName,
          email: signupEmail,
          phone: signupPhone,
          department: finalDept,
          academic_year: signupAcademicYear,
          roll_number: signupRollNo,
          photo_data: signupPhoto,
          emp_id: signupEmpId,
          designation: finalDesignation,
          specialization: finalSpec,
          experience_aum: signupExperience,
          class_teacher_of: signupClassTeacherOf,
          password: signupPassword,
          confirm_password: signupConfirm,
          redirect: redirectParam,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setError(data.message || `Unable to create ${signupRole} account.`);
        setLoading(false);
        return;
      }
      setSuccess(data.message || 'Account created! Signing you in...');
      setTimeout(() => {
        window.location.href = data.redirect || '/projects';
      }, 450);
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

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
      setSuccess(data.message || 'Login details matched! Signing you in...');
      setTimeout(() => {
        window.location.href = data.redirect || '/projects';
      }, 450);
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  async function handleForgotSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const resp = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: forgotIdentifier }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setError(data.message || 'Unable to send reset link.');
      } else {
        setSuccess(data.message || 'Password reset link sent to your registered email.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="login-body"
      style={{
        margin: 0,
        minHeight: '100vh',
        background: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: '#0F172A',
        boxSizing: 'border-box',
        padding: '24px 16px',
      }}
    >
      <style>{`
        .login-card {
          width: 100%;
          max-width: 420px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 24px;
          box-shadow: 0 20px 45px -15px rgba(123, 17, 19, 0.14), 0 4px 14px rgba(15, 23, 42, 0.04);
          padding: 32px 28px;
          box-sizing: border-box;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .login-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #7B1113 0%, #A8181D 45%, #EBA73C 100%);
          z-index: 2;
        }
        .login-desktop-hero { display: none; }
        .login-form-header { display: none; }
        .login-form-pane { width: 100%; box-sizing: border-box; }
        .login-brand { text-align: center; margin-bottom: 24px; }
        .login-brand-logo-box { max-width: 150px; margin: 0 auto 8px auto; }
        .login-title { font-size: 20px; font-weight: 800; color: #7B1113; margin: 0 0 4px 0; letter-spacing: -0.02em; }
        .login-subtitle { font-size: 12.5px; color: #64748B; margin: 0; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
        .login-alert { padding: 12px 14px; border-radius: 12px; font-size: 13px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; line-height: 1.4; font-weight: 600; }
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
        .login-footer-meta { text-align: center; margin-top: 24px; padding-top: 18px; border-top: 1px solid #F1F5F9; font-size: 11.5px; color: #94A3B8; font-weight: 600; }
        .signup-grid-2 { display: grid; grid-template-columns: 1fr; gap: 0; }
        #signupForm .form-group-login { margin-bottom: 10px !important; }
        #signupForm .form-group-login label { font-size: 12px; margin-bottom: 4px; }
        #signupForm .login-input { height: 40px; border-radius: 10px; font-size: 13px; padding: 0 12px !important; }
        @media (min-width: 540px) {
          .signup-grid-2 { grid-template-columns: 1fr 1fr; gap: 10px; }
        }
        @media (max-width: 539px) {
          .login-card { padding: 22px 16px; border-radius: 18px; }
          .login-brand { margin-bottom: 16px; }
          .login-brand-logo-box { max-width: 110px; }
          .login-title { font-size: 18px; }
        }

        @media (min-width: 860px) {
          .login-body {
            padding: 36px 24px !important;
          }
          .login-card {
            max-width: 960px;
            flex-direction: row;
            padding: 0;
            min-height: 540px;
            max-height: 92vh;
            border-radius: 26px;
            box-shadow: 0 28px 60px -18px rgba(123, 17, 19, 0.2), 0 8px 20px rgba(15, 23, 42, 0.05);
          }
          .login-desktop-hero {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            width: 45%;
            background: linear-gradient(145deg, #7B1113 0%, #58090B 55%, #3B0406 100%);
            color: #FFFFFF;
            padding: 44px 36px;
            position: relative;
            overflow: hidden;
            box-sizing: border-box;
          }
          .login-desktop-hero::after {
            content: '';
            position: absolute;
            width: 280px;
            height: 280px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(235, 167, 60, 0.2) 0%, rgba(235, 167, 60, 0) 70%);
            bottom: -90px;
            right: -70px;
            pointer-events: none;
          }
          .login-hero-logo-card {
            width: 148px;
            background: #FFFFFF;
            border-radius: 20px;
            padding: 12px 14px;
            box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
            border: 1.5px solid rgba(235, 167, 60, 0.55);
            margin-bottom: 22px;
          }
          .login-hero-pill {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: rgba(235, 167, 60, 0.16);
            border: 1px solid rgba(235, 167, 60, 0.45);
            color: #FDE68A;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            padding: 5px 12px;
            border-radius: 9999px;
            margin-bottom: 14px;
          }
          .login-hero-title {
            font-size: 25px;
            font-weight: 800;
            color: #FFFFFF;
            margin: 0 0 8px 0;
            line-height: 1.2;
            letter-spacing: -0.02em;
          }
          .login-hero-desc {
            font-size: 13.5px;
            color: rgba(255, 255, 255, 0.8);
            margin: 0;
            line-height: 1.55;
          }
          .login-hero-points {
            margin-top: 24px;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .login-hero-point {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 12.5px;
            font-weight: 600;
            color: rgba(255, 255, 255, 0.9);
          }
          .login-hero-dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #EBA73C;
            flex-shrink: 0;
          }
          .login-hero-footer {
            font-size: 12px;
            font-weight: 700;
            color: rgba(253, 230, 138, 0.9);
            letter-spacing: 0.03em;
            padding-top: 18px;
            border-top: 1px solid rgba(255, 255, 255, 0.14);
          }
          .login-form-pane {
            width: 55%;
            padding: 32px 36px;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            overflow-y: auto;
            max-height: 92vh;
          }
          .login-brand {
            display: none;
          }
          .login-form-header {
            display: block;
            margin-bottom: 26px;
          }
          .login-form-header h2 {
            font-size: 22px;
            font-weight: 800;
            color: #0F172A;
            margin: 0 0 6px 0;
            letter-spacing: -0.02em;
          }
          .login-form-header p {
            font-size: 13.5px;
            color: #64748B;
            margin: 0;
            font-weight: 500;
          }
          .login-footer-meta {
            display: none;
          }
        }
      `}</style>

      <div className="login-card">
        {/* Desktop Left Brand Panel */}
        <div className="login-desktop-hero">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="login-hero-logo-card">
              <img
                src="/assets/images/atharva_university_logo.jpg"
                alt="Atharva University Mumbai"
                style={{ width: '100%', display: 'block', margin: '0 auto' }}
              />
            </div>
            <div className="login-hero-pill">CRM PANEL</div>
            <h1 className="login-hero-title">Atharva University Mumbai</h1>
            <p className="login-hero-desc">
              Centralized incubation workspace for student venture portfolios, faculty mentorship, and proposal reviews.
            </p>
            <div className="login-hero-points">
              <div className="login-hero-point">
                <span className="login-hero-dot" />
                <span>Startup Pipeline &amp; Stage Evaluation</span>
              </div>
              <div className="login-hero-point">
                <span className="login-hero-dot" />
                <span>Live Faculty Mentor Directory</span>
              </div>
              <div className="login-hero-point">
                <span className="login-hero-dot" />
                <span>Pitch Decks, Seed Grants &amp; Assets</span>
              </div>
            </div>
          </div>
          <div className="login-hero-footer" style={{ position: 'relative', zIndex: 1 }}>
            Powered by IIBC
          </div>
        </div>

        {/* Right / Mobile Form Pane */}
        <div className="login-form-pane">
          <div className="login-brand">
            <div className="login-brand-logo-box">
              <img
                src="/assets/images/atharva_university_logo.jpg"
                alt="Atharva University Mumbai"
                style={{ width: '100%', display: 'block', margin: '0 auto' }}
              />
            </div>
            <h1 className="login-title">Atharva University Mumbai</h1>
            <p className="login-subtitle">CRM PANEL</p>
          </div>

          <div className="login-form-header">
            <h2>
              {mode === 'login'
                ? 'Sign In'
                : mode === 'forgot'
                  ? 'Reset Password'
                  : `Create ${signupRole} Account`}
            </h2>
            <p>
              {mode === 'login'
                ? 'Enter your User ID or Email and password to access the portal.'
                : mode === 'forgot'
                  ? 'Enter your registered Email or User ID to receive a password reset link.'
                  : 'Select your role and complete all required details to register.'}
            </p>
          </div>

          {/* Mode Switcher: Sign In vs Create Account */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              background: '#F1F5F9',
              padding: '4px',
              borderRadius: '12px',
              marginBottom: '20px',
            }}
          >
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              style={{
                height: '38px',
                borderRadius: '9px',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: mode === 'login' ? '#FFFFFF' : 'transparent',
                color: mode === 'login' ? '#7B1113' : '#64748B',
                boxShadow: mode === 'login' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}
              style={{
                height: '38px',
                borderRadius: '9px',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: mode === 'signup' ? '#FFFFFF' : 'transparent',
                color: mode === 'signup' ? '#7B1113' : '#64748B',
                boxShadow: mode === 'signup' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              Create Account
            </button>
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

        {mode === 'login' ? (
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

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-10px', marginBottom: '16px' }}>
            <button
              type="button"
              onClick={() => {
                setMode('forgot');
                setForgotIdentifier(userId);
                setError('');
                setSuccess('');
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#7B1113',
                cursor: 'pointer',
              }}
            >
              Forgot Password?
            </button>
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
        ) : mode === 'forgot' ? (
        <form onSubmit={handleForgotSubmit} id="forgotPasswordForm">
          <div className="form-group-login">
            <label htmlFor="forgotIdentifier">
              Registered Email or User ID <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <div className="input-icon-wrapper">
              <div className="input-icon-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
              <input
                type="text"
                id="forgotIdentifier"
                className="login-input"
                placeholder="Enter your email or User ID"
                required
                value={forgotIdentifier}
                onChange={(e) => setForgotIdentifier(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-login-submit" disabled={loading}>
            <span>{loading ? 'Sending Reset Link...' : 'Send Password Reset Link'}</span>
          </button>

          <div style={{ textAlign: 'center', marginTop: '14px' }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              style={{
                background: 'none',
                border: 'none',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              &larr; Back to Sign In
            </button>
          </div>
        </form>
        ) : (
        <form onSubmit={handleSignupSubmit} id="signupForm" autoComplete="on">
          {/* Upload Photo */}
          <div className="form-group-login" style={{ marginBottom: '12px' }}>
            <label>
              Upload Photo <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '40px', padding: '0 10px', border: '1px dashed #CBD5E1', borderRadius: '10px', background: '#F8FAFC', boxSizing: 'border-box' }}>
              {signupPhoto ? (
                <img src={signupPhoto} alt="Profile" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #FECDD3' }} />
              ) : (
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#FDF2F2', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '10px', flexShrink: 0 }}>
                  Pic
                </div>
              )}
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#7B1113', cursor: 'pointer', textDecoration: 'underline', margin: 0 }}>
                {signupPhoto ? 'Change Photo' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => handleSignupPhotoChange(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          {/* Full Name */}
          <div className="form-group-login" style={{ marginBottom: '12px' }}>
            <label htmlFor="signupName">
              Full Name <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <input
              type="text"
              id="signupName"
              className="login-input"
              style={{ paddingLeft: '14px' }}
              placeholder="e.g. Gautam Sakelu"
              required
              value={signupName}
              onChange={(e) => setSignupName(e.target.value)}
            />
          </div>

          {signupRole === 'Student' && (
            <>
              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupRollNo">
                  Roll No. <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="text"
                  id="signupRollNo"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. 2021-IT-017"
                  required
                  value={signupRollNo}
                  onChange={(e) => setSignupRollNo(e.target.value)}
                />
              </div>

              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupDept">
                  Department <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <select
                  id="signupDept"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  required
                  value={signupDept}
                  onChange={(e) => setSignupDept(e.target.value)}
                >
                  <option value="">Select (e.g. BTech)</option>
                  {departmentList.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {signupDept === 'Other' && (
                <div className="form-group-login" style={{ marginBottom: '12px' }}>
                  <label htmlFor="signupCustomDept">
                    Specify Department <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="signupCustomDept"
                    className="login-input"
                    style={{ paddingLeft: '14px' }}
                    placeholder="Enter department name"
                    required
                    value={signupCustomDept}
                    onChange={(e) => setSignupCustomDept(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupAcademicYear">
                  Academic Year <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="text"
                  id="signupAcademicYear"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. 2025-2029"
                  required
                  value={signupAcademicYear}
                  onChange={(e) => setSignupAcademicYear(e.target.value)}
                />
              </div>
            </>
          )}

          {signupRole === 'Faculty' && (
            <>
              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupEmpId">
                  Employee ID <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="text"
                  id="signupEmpId"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. AUM-FAC-104"
                  required
                  value={signupEmpId}
                  onChange={(e) => setSignupEmpId(e.target.value)}
                />
              </div>

              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupDesignation">
                  Designation <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <select
                  id="signupDesignation"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  required
                  value={signupDesignation}
                  onChange={(e) => setSignupDesignation(e.target.value)}
                >
                  {FACULTY_DESIGNATIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {signupDesignation === 'Other Designation' && (
                <div className="form-group-login" style={{ marginBottom: '12px' }}>
                  <label htmlFor="signupCustomDesignation">
                    Specify Designation <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="signupCustomDesignation"
                    className="login-input"
                    style={{ paddingLeft: '14px' }}
                    required
                    value={signupCustomDesignation}
                    onChange={(e) => setSignupCustomDesignation(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupDeptFaculty">
                  Department <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <select
                  id="signupDeptFaculty"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  required
                  value={signupDept}
                  onChange={(e) => setSignupDept(e.target.value)}
                >
                  <option value="">Select Department</option>
                  {SIGNUP_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {signupDept === 'Other' && (
                <div className="form-group-login" style={{ marginBottom: '12px' }}>
                  <label htmlFor="signupCustomDeptFaculty">
                    Specify Department <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="signupCustomDeptFaculty"
                    className="login-input"
                    style={{ paddingLeft: '14px' }}
                    required
                    value={signupCustomDept}
                    onChange={(e) => setSignupCustomDept(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupSpecialization">
                  Specialization <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <select
                  id="signupSpecialization"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  required
                  value={signupSpecialization}
                  onChange={(e) => setSignupSpecialization(e.target.value)}
                >
                  {FACULTY_SPECIALIZATIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {signupSpecialization === 'Other' && (
                <div className="form-group-login" style={{ marginBottom: '12px' }}>
                  <label htmlFor="signupCustomSpec">
                    Specify Specialization <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="signupCustomSpec"
                    className="login-input"
                    style={{ paddingLeft: '14px' }}
                    required
                    value={signupCustomSpec}
                    onChange={(e) => setSignupCustomSpec(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupExperience">
                  Experience at AUM (Years) <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="text"
                  id="signupExperience"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. 5 Years"
                  required
                  value={signupExperience}
                  onChange={(e) => setSignupExperience(e.target.value)}
                />
              </div>

              <div className="form-group-login" style={{ marginBottom: '12px' }}>
                <label htmlFor="signupClassTeacherOf">Class Teacher Of</label>
                <input
                  type="text"
                  id="signupClassTeacherOf"
                  className="login-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. TE Computer Engineering (Div A)"
                  value={signupClassTeacherOf}
                  onChange={(e) => setSignupClassTeacherOf(e.target.value)}
                />
              </div>
            </>
          )}

          {signupRole === 'Committee' && (
            <div className="form-group-login" style={{ marginBottom: '12px' }}>
              <label htmlFor="signupDeptCommittee">
                Department <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <select
                id="signupDeptCommittee"
                className="login-input"
                style={{ paddingLeft: '14px' }}
                required
                value={signupDept}
                onChange={(e) => setSignupDept(e.target.value)}
              >
                <option value="">Select Department</option>
                {SIGNUP_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          )}

          {/* Contact Number & Email Id */}
          <div className="signup-grid-2">
            <div className="form-group-login" style={{ marginBottom: '12px' }}>
              <label htmlFor="signupPhone">
                Contact Number <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="tel"
                id="signupPhone"
                className="login-input"
                style={{ paddingLeft: '14px' }}
                placeholder={phonePlaceholder}
                required
                value={signupPhone}
                onChange={(e) => setSignupPhone(e.target.value)}
              />
            </div>

            <div className="form-group-login" style={{ marginBottom: '12px' }}>
              <label htmlFor="signupEmail">
                Email Id (.org, .edu.in, .in) <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="email"
                id="signupEmail"
                className="login-input"
                style={{ paddingLeft: '14px', borderColor: emailDomainError ? '#DC2626' : undefined }}
                placeholder="e.g. name@atharvauniversity.edu.in"
                required
                autoComplete="email"
                value={signupEmail}
                onChange={(e) => {
                  const val = e.target.value;
                  setSignupEmail(val);
                  if (val.trim() && val.includes('@') && !ALLOWED_EMAIL_DOMAIN_RE.test(val.trim())) {
                    setEmailDomainError('Only .org, .edu.in, or .in emails are accepted.');
                  } else {
                    setEmailDomainError('');
                  }
                }}
              />
              {emailDomainError && (
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#DC2626', marginTop: '3px' }}>
                  {emailDomainError}
                </div>
              )}
            </div>
          </div>

          {/* Create Password & Confirm Password */}
          <div className="signup-grid-2">
            <div className="form-group-login" style={{ marginBottom: '12px' }}>
              <label htmlFor="signupPassword">
                Create Password <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type={showPwd ? 'text' : 'password'}
                id="signupPassword"
                className="login-input"
                style={{ paddingLeft: '14px' }}
                placeholder="Create password (min 6 chars)"
                required
                minLength={6}
                autoComplete="new-password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
              />
            </div>

            <div className="form-group-login" style={{ marginBottom: '14px' }}>
              <label htmlFor="signupConfirm">
                Confirm Password <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type={showPwd ? 'text' : 'password'}
                id="signupConfirm"
                className="login-input"
                style={{ paddingLeft: '14px' }}
                placeholder="Re-enter password"
                required
                minLength={6}
                autoComplete="new-password"
                value={signupConfirm}
                onChange={(e) => setSignupConfirm(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-login-submit" id="btnSignupSubmit" disabled={loading} style={{ marginTop: '12px' }}>
            <span>{loading ? 'Creating account...' : `Create ${signupRole} Account`}</span>
            {!loading && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            )}
          </button>
        </form>
        )}

          <div className="login-footer-meta">
            <div>Powered by IIBC</div>
          </div>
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
