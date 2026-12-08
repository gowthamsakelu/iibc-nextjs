'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

const ALLOWED_EMAIL_DOMAIN = /\.(org|edu\.in|in)$/i;

export default function MobileUserCreate() {
  const [avatarBase64, setAvatarBase64] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [departments, setDepartments] = useState<string[]>([]);
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    let mounted = true;
    fetch('/api/departments')
      .then((r) => r.json())
      .then((d) => {
        if (!mounted) return;
        const list = Array.isArray(d?.departments) ? d.departments : [];
        setDepartments(list.filter((x: unknown) => typeof x === 'string' && x.trim()));
      })
      .catch(() => {
        if (mounted) setDepartments([]);
      });
    return () => { mounted = false; };
  }, []);

  function handlePageImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64 = String(evt.target?.result || '');
      setAvatarBase64(base64);
    };
    reader.readAsDataURL(file);
  }

  function validateEmailDomain(email: string) {
    const value = String(email || '').trim().toLowerCase();
    if (!value) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.';
    if (!ALLOWED_EMAIL_DOMAIN.test(value)) return 'Only official emails are allowed (.org, .edu.in, .in). Personal emails are not accepted.';
    return '';
  }

  async function handleCreateUserStandalone(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries()) as Record<string, unknown>;

    const emailErr = validateEmailDomain(String(payload.email || ''));
    setEmailError(emailErr);
    if (emailErr) return;

    // Default role (role dropdown removed as requested)
    if (!payload.role) payload.role = 'Student';

    if (avatarBase64) {
      payload.avatar_img = avatarBase64;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.user) {
        window.location.href = '/users';
      } else {
        alert(data.error || (data.errors ? Object.values(data.errors).join('\n') : 'Failed to create user'));
      }
    } catch (err) {
      console.error(err);
      alert('Error creating user');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="user-page-container"
      style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: '16px 20px 80px 20px',
        background: '#FFFFFF',
        minHeight: '100vh',
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '14px',
          borderBottom: '1px solid #E2E8F0',
          marginBottom: '20px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#1E293B', margin: 0 }}>
          Add User
        </h2>
        <Link
          href="/users"
          style={{
            textDecoration: 'none',
            color: '#64748B',
            fontSize: '13.5px',
            fontWeight: 500,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          &larr; Back to Users
        </Link>
      </div>

      <form id="addUserStandaloneForm" onSubmit={handleCreateUserStandalone}>
        {/* Hidden avatar Base64 */}
        <input type="hidden" name="avatar_img" id="pageUserAvatarBase64" value={avatarBase64} />
        <input type="hidden" name="role" value="Student" />

        {/* Prfile Image* Section */}
        <div className="add-user-image-section">
          <span className="add-user-section-label">Prfile Image*</span>
          <div className="add-user-img-card">
            <div
              className="add-user-img-box"
              id="pageUserImgBox"
              onClick={() => document.getElementById('pageUserFileInput')?.click()}
              title="Click to upload image"
            >
              <div
                id="pageUserPlaceholderWrap"
                className="add-user-placeholder-wrap"
                style={{ display: avatarBase64 ? 'none' : 'flex' }}
              >
                <svg
                  width="72"
                  height="72"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="add-user-placeholder-text">Product Image</span>
              </div>
              <img
                id="pageUserImgPreview"
                src={avatarBase64}
                alt="Preview"
                className="add-user-img-preview"
                style={{ display: avatarBase64 ? 'block' : 'none' }}
              />
            </div>

            <div className="add-user-preferred-size">
              Prefered Size: <strong>(1200x630).</strong>
            </div>

            <input
              type="file"
              id="pageUserFileInput"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePageImageSelect}
            />
            <button
              type="button"
              className="btn-upload-new-img"
              onClick={() => document.getElementById('pageUserFileInput')?.click()}
            >
              Upload new Image
            </button>
          </div>
        </div>

        {/* Name Row */}
        <div className="add-user-row">
          <div className="add-user-row-label">Name</div>
          <div className="add-user-row-control">
            <input
              type="text"
              name="name"
              className="add-user-input"
              placeholder="User Full Name"
              required
            />
          </div>
        </div>

        {/* Gender Row */}
        <div className="add-user-row">
          <div className="add-user-row-label">Gender</div>
          <div className="add-user-row-control">
            <div className="add-user-radio-group">
              <label className="add-user-radio-item">
                <input type="radio" name="gender" value="Male" defaultChecked />
                <span>Male</span>
              </label>
              <label className="add-user-radio-item">
                <input type="radio" name="gender" value="Female" />
                <span>Female</span>
              </label>
            </div>
          </div>
        </div>

        {/* Title Row */}
        <div className="add-user-row">
          <div className="add-user-row-label">Title</div>
          <div className="add-user-row-control">
            <input
              type="text"
              name="job_title"
              className="add-user-input"
              placeholder="Job Title"
            />
          </div>
        </div>

        {/* Department Row (fetched from database) */}
        <div className="add-user-row">
          <div className="add-user-row-label">Department</div>
          <div className="add-user-row-control">
            <select name="department" className="add-user-input add-user-select" defaultValue="" required>
              <option value="" disabled>Select Department</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Row */}
        <div className="add-user-row">
          <div className="add-user-row-label">Mobile</div>
          <div className="add-user-row-control">
            <input
              type="tel"
              name="phone"
              className="add-user-input"
              placeholder="+91 7466508509"
            />
          </div>
        </div>

        {/* Email Row */}
        <div className="add-user-row">
          <div className="add-user-row-label">Email</div>
          <div className="add-user-row-control">
            <input
              type="email"
              name="email"
              className="add-user-input"
              placeholder="name@college.edu.in"
              required
              onChange={(e) => {
                const msg = validateEmailDomain(e.target.value);
                setEmailError(msg);
                e.currentTarget.setCustomValidity(msg);
              }}
              onBlur={(e) => {
                const msg = validateEmailDomain(e.target.value);
                setEmailError(msg);
                e.currentTarget.setCustomValidity(msg);
              }}
            />
            <div style={{ marginTop: '6px', fontSize: '11px', color: emailError ? '#DC2626' : '#64748B', lineHeight: 1.4 }}>
              {emailError || 'Only official emails allowed: .org, .edu.in, .in (personal emails not accepted).'}
            </div>
          </div>
        </div>

        {/* Password Row (Prominently Placed Below Email) */}
        <div className="add-user-row">
          <div className="add-user-row-label">Password</div>
          <div className="add-user-row-control" style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              id="pageUserPasswordInput"
              name="password"
              className="add-user-input"
              placeholder="Create user password (min. 6 characters)"
              style={{ paddingRight: '42px' }}
              required
            />
            <button
              type="button"
              className="btn-toggle-password"
              onClick={() => setShowPassword((v) => !v)}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#64748B',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Show/Hide Password"
              aria-label="Toggle Password Visibility"
            >
              <svg
                id="pageEyeIconOpen"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: showPassword ? 'none' : 'block' }}
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg
                id="pageEyeIconClosed"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: showPassword ? 'block' : 'none' }}
              >
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            </button>
          </div>
        </div>

        {/* LinkedIn Link Row (Replaces Biography) */}
        <div className="add-user-row" style={{ borderBottom: '1px dashed #E2E8F0' }}>
          <div className="add-user-row-label">LinkedIn Link</div>
          <div className="add-user-row-control">
            <input
              type="url"
              name="linkedin"
              className="add-user-input"
              placeholder="e.g. https://linkedin.com/in/username"
            />
          </div>
        </div>

        {/* Generous Bottom Space above Save & Discard */}
        <div style={{ height: '28px' }} />

        {/* Action Buttons: Discard or Save (Consistent with Application Components & Theme) */}
        <div
          className="add-user-actions-row"
          style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #E2E8F0' }}
        >
          <Link href="/users" className="btn-action-discard" style={{ textDecoration: 'none' }}>
            Discard
          </Link>
          <button type="submit" className="btn-action-save" disabled={isSaving}>
            {isSaving ? <span>Saving...</span> : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
