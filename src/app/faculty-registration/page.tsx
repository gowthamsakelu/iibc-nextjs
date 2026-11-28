'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function FacultyRegistrationPage() {
  const [fullName, setFullName] = useState('');
  const [empId, setEmpId] = useState('');
  const [designation, setDesignation] = useState('Assistant Professor');
  const [customDesignation, setCustomDesignation] = useState('');
  const [department, setDepartment] = useState('Computer Engineering (B.E. CS)');
  const [specialization, setSpecialization] = useState('Software');
  const [customSpecialization, setCustomSpecialization] = useState('');
  const [experienceAum, setExperienceAum] = useState('');
  const [email, setEmail] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [classTeacherOf, setClassTeacherOf] = useState('');

  const [copiedLink, setCopiedLink] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedData, setSubmittedData] = useState<{
    fullName: string;
    empId: string;
    designation: string;
    department: string;
    specialization: string;
    experienceAum: string;
    email: string;
    contactNo: string;
    classTeacherOf: string;
    submittedAt: string;
  } | null>(null);

  const designationsList = [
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

  const specializationOptions = [
    { id: 'Software', label: 'Software', icon: '💻', desc: 'Software Dev, Web, App, AI/ML' },
    { id: 'Hardware', label: 'Hardware', icon: '⚡', desc: 'VLSI, Embedded Systems, Circuitry' },
    { id: 'IoT', label: 'IoT', icon: '📡', desc: 'Internet of Things & Connected Devices' },
    { id: 'Hardware + Software', label: 'Hardware + Software', icon: '🔌', desc: 'Full-stack Systems, Embedded + Cloud' },
    { id: 'Other', label: 'Other', icon: '⚙️', desc: 'Custom Specialization' },
  ];

  const departmentsList = [
    'Computer Engineering (B.E. CS)',
    'Information Technology (B.E. IT)',
    'Electronics & Computer Science (ECS)',
    'Electronics & Telecommunication (EXTC)',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Applied Sciences & Humanities',
    'MCA / BCA (Computer Applications)',
    'MBA / MMS (Management Studies)',
    'Design & Creative Arts',
    'Other Department',
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your Full Name.');
      return;
    }
    const finalDesignation = designation === 'Other Designation' ? customDesignation.trim() : designation;
    if (!finalDesignation) {
      setErrorMessage('Please select or specify your Designation.');
      return;
    }
    if (!department.trim()) {
      setErrorMessage('Please select your Department.');
      return;
    }
    const finalSpecialization = specialization === 'Other' ? customSpecialization.trim() : specialization;
    if (!finalSpecialization) {
      setErrorMessage('Please choose or enter your Specialization.');
      return;
    }
    if (!experienceAum.trim()) {
      setErrorMessage('Please enter your Year of Experience in AUM.');
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Please enter your Email ID.');
      return;
    }
    if (!contactNo.trim()) {
      setErrorMessage('Please enter your Contact Number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const resp = await fetch('/api/faculty-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          emp_id: empId.trim(),
          designation: finalDesignation,
          department: department.trim(),
          specialization: finalSpecialization,
          experience_aum: experienceAum.trim(),
          email: email.trim(),
          contact_no: contactNo.trim(),
          class_teacher_of: classTeacherOf.trim(),
        }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setErrorMessage(data.error || 'Failed to submit registration. Please try again.');
        setIsSubmitting(false);
        return;
      }

      setSubmittedData(data.faculty);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMessage('Network error occurred. Please check your connection and submit again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setSubmittedData(null);
    setFullName('');
    setEmpId('');
    setDesignation('Assistant Professor');
    setCustomDesignation('');
    setDepartment(departmentsList[0]);
    setSpecialization('Software');
    setCustomSpecialization('');
    setExperienceAum('');
    setEmail('');
    setContactNo('');
    setClassTeacherOf('');
    setErrorMessage('');
  }

  function getShareUrl() {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/faculty-registration`;
    }
    return 'https://incubation.iibc.ac.in/faculty-registration';
  }

  function handleCopyShareLink() {
    const url = getShareUrl();
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  }

  function handleShareWhatsApp() {
    const url = getShareUrl();
    const text = encodeURIComponent(
      `*Atharva University Mumbai — Faculty Information & Registration*\n\nDear Professors & Faculty Members, please fill out your official registration details at Atharva University Mumbai using the secure link below:\n\n${url}\n\nRequired details: Full Name, Emp ID, Designation, Department, Specialization (Hardware / Software / IoT / Both), Experience in AUM, Email ID, Contact No.`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #F9F5F3 0%, #FFFFFF 100%)',
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: '#0F172A',
        padding: '30px 16px 60px 16px',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}
    >
      <style>{`
        .faculty-card {
          width: 100%;
          max-width: 600px;
          margin: 0 auto;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          box-shadow: 0 16px 36px -10px rgba(123, 17, 19, 0.12), 0 4px 12px rgba(15, 23, 42, 0.04);
          overflow: hidden;
          position: relative;
        }
        .faculty-card-header {
          text-align: center;
          padding: 30px 24px 20px 24px;
          border-bottom: 1px solid #F1F5F9;
          background: #FFFFFF;
        }
        .faculty-brand-title {
          font-size: 21px;
          font-weight: 800;
          color: #7B1113;
          margin: 12px 0 3px 0;
          letter-spacing: -0.01em;
          text-transform: uppercase;
        }
        .faculty-brand-subtitle {
          font-size: 13px;
          font-weight: 600;
          color: #D97706;
          margin: 0 0 4px 0;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .faculty-form-title {
          font-size: 15px;
          font-weight: 700;
          color: #334155;
          margin: 8px 0 0 0;
        }
        .form-group-fac {
          margin-bottom: 18px;
        }
        .form-label-fac {
          display: block;
          font-size: 13px;
          font-weight: 700;
          color: #1E293B;
          margin-bottom: 6px;
        }
        .form-input-fac, .form-select-fac {
          width: 100%;
          height: 44px;
          background: #F8FAFC;
          border: 1.5px solid #E2E8F0;
          border-radius: 12px;
          padding: 0 14px;
          font-size: 14px;
          font-family: inherit;
          color: #0F172A;
          font-weight: 500;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }
        .form-input-fac:focus, .form-select-fac:focus {
          outline: none;
          background: #FFFFFF;
          border-color: #7B1113;
          box-shadow: 0 0 0 3px rgba(123, 17, 19, 0.12);
        }
        .btn-submit-fac {
          width: 100%;
          height: 50px;
          background: linear-gradient(135deg, #7B1113 0%, #5A0005 100%);
          color: #FFFFFF;
          border: 1px solid #EBA73C;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 6px 18px rgba(123, 17, 19, 0.25);
          transition: all 0.2s ease;
          margin-top: 26px;
        }
        .btn-submit-fac:hover {
          background: #5A0005;
          transform: translateY(-1px);
        }
        .btn-submit-fac:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }
        .badge-opt {
          font-size: 10.5px;
          font-weight: 600;
          background: #F1F5F9;
          color: #64748B;
          padding: 2px 7px;
          border-radius: 6px;
          margin-left: 6px;
        }
        .spec-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 6px;
        }
        @media (max-width: 480px) {
          .spec-grid {
            grid-template-columns: 1fr;
          }
        }
        .spec-card {
          border: 1.5px solid #E2E8F0;
          border-radius: 12px;
          padding: 10px 12px;
          cursor: pointer;
          background: #F8FAFC;
          transition: all 0.2s ease;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          text-align: left;
        }
        .spec-card:hover {
          border-color: #CBD5E1;
          background: #FFFFFF;
        }
        .spec-card.active {
          border-color: #7B1113;
          background: #FFF7F7;
          box-shadow: 0 0 0 2px rgba(123, 17, 19, 0.15);
        }
      `}</style>

      <div className="faculty-card">
        {/* Top Header with Atharva University Mumbai branding */}
        <div className="faculty-card-header">
          <div style={{ maxWidth: '140px', margin: '0 auto 8px auto' }}>
            <img
              src="/assets/images/atharva_university_logo.jpg"
              alt="Atharva University Mumbai"
              style={{ width: '100%', height: 'auto', display: 'block', margin: '0 auto' }}
            />
          </div>
          <h1 className="faculty-brand-title">Atharva University Mumbai</h1>
          <div className="faculty-brand-subtitle">AUM Academic Administration</div>
          <h2 className="faculty-form-title">Faculty Information &amp; Registration Portal</h2>

          {/* Quick Share on WhatsApp Bar */}
          <div
            style={{
              marginTop: '16px',
              padding: '12px 14px',
              background: '#F0FDF4',
              border: '1px solid #BBF7D0',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ textAlign: 'left', minWidth: '180px' }}>
              <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#166534', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z"/>
                </svg>
                <span>Share Form via WhatsApp</span>
              </div>
              <div style={{ fontSize: '11px', color: '#15803D', marginTop: '2px' }}>
                Send this link directly to teachers &amp; professors
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={handleCopyShareLink}
                style={{
                  background: '#FFFFFF',
                  color: '#166534',
                  border: '1px solid #86EFAC',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                {copiedLink ? '✓ Copied!' : 'Copy Link'}
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                style={{
                  background: '#25D366',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  boxShadow: '0 2px 6px rgba(37, 211, 102, 0.3)',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z"/>
                </svg>
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        </div>

        {/* Success Confirmation View */}
        {submittedData ? (
          <div style={{ padding: '32px 24px', textAlign: 'center' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#ECFDF5',
                color: '#059669',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                border: '2px solid #A7F3D0',
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0' }}>
              Registration Submitted!
            </h3>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 24px 0', lineHeight: 1.5 }}>
              Thank you, <strong>{submittedData.fullName}</strong>. Your faculty details have been securely recorded in Atharva University Mumbai database and updated across the administration directory.
            </p>

            {/* Details Summary Box */}
            <div
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '14px',
                padding: '18px',
                textAlign: 'left',
                fontSize: '13px',
                marginBottom: '24px',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '135px 1fr', gap: '8px 12px', wordBreak: 'break-word' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Full Name:</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>{submittedData.fullName}</span>

                <span style={{ color: '#64748B', fontWeight: 600 }}>Emp ID:</span>
                <span style={{ color: '#7B1113', fontWeight: 700 }}>{submittedData.empId}</span>

                <span style={{ color: '#64748B', fontWeight: 600 }}>Designation:</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>{submittedData.designation}</span>

                <span style={{ color: '#64748B', fontWeight: 600 }}>Department:</span>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>{submittedData.department}</span>

                <span style={{ color: '#64748B', fontWeight: 600 }}>Specialization:</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>
                  <span
                    style={{
                      background: '#FEF3C7',
                      color: '#92400E',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  >
                    {submittedData.specialization}
                  </span>
                </span>

                <span style={{ color: '#64748B', fontWeight: 600 }}>Experience in AUM:</span>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>{submittedData.experienceAum}</span>

                <span style={{ color: '#64748B', fontWeight: 600 }}>Email ID:</span>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>{submittedData.email}</span>

                <span style={{ color: '#64748B', fontWeight: 600 }}>Contact No.:</span>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>{submittedData.contactNo}</span>

                {submittedData.classTeacherOf && (
                  <>
                    <span style={{ color: '#64748B', fontWeight: 600 }}>Class Teacher Of:</span>
                    <span style={{ color: '#0F172A', fontWeight: 600 }}>{submittedData.classTeacherOf}</span>
                  </>
                )}

                <span style={{ color: '#64748B', fontWeight: 600 }}>Submitted At:</span>
                <span style={{ color: '#64748B' }}>{submittedData.submittedAt}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              style={{
                background: '#7B1113',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 24px',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Submit Another Faculty Registration
            </button>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
            {errorMessage && (
              <div
                style={{
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#B91C1C',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  marginBottom: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 1. Full Name */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyName">
                Full Name <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="text"
                id="facultyName"
                className="form-input-fac"
                placeholder="e.g. Dr. Rajesh Sen / Prof. Aishwarya Shinde"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            {/* 2. Employee ID (EmpID) */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyEmpId">
                Employee ID (EmpID) <span className="badge-opt">Optional / Auto-assigned if blank</span>
              </label>
              <input
                type="text"
                id="facultyEmpId"
                className="form-input-fac"
                placeholder="e.g. AUM-FAC-1024 or leave empty for auto-generated ID"
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
              />
            </div>

            {/* 3. Designation Box */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyDesignation">
                Designation <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <select
                id="facultyDesignation"
                className="form-select-fac"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                required
              >
                {designationsList.map((desig) => (
                  <option key={desig} value={desig}>
                    {desig}
                  </option>
                ))}
              </select>

              {designation === 'Other Designation' && (
                <div style={{ marginTop: '8px' }}>
                  <input
                    type="text"
                    className="form-input-fac"
                    placeholder="Enter your exact Designation (e.g. Research Guide, Principal Investigator)"
                    value={customDesignation}
                    onChange={(e) => setCustomDesignation(e.target.value)}
                    required
                  />
                </div>
              )}
            </div>

            {/* 4. Department */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyDepartment">
                Department <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <select
                id="facultyDepartment"
                className="form-select-fac"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              >
                {departmentsList.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Specialization Box with different options */}
            <div className="form-group-fac">
              <label className="form-label-fac">
                Specialization <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div className="spec-grid">
                {specializationOptions.map((opt) => {
                  const isSelected = specialization === opt.id;
                  return (
                    <div
                      key={opt.id}
                      className={`spec-card ${isSelected ? 'active' : ''}`}
                      onClick={() => setSpecialization(opt.id)}
                    >
                      <input
                        type="radio"
                        name="specializationRadio"
                        checked={isSelected}
                        onChange={() => setSpecialization(opt.id)}
                        style={{ marginTop: '3px', accentColor: '#7B1113' }}
                      />
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: isSelected ? '#7B1113' : '#1E293B', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px', lineHeight: 1.3 }}>
                          {opt.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {specialization === 'Other' && (
                <div style={{ marginTop: '10px' }}>
                  <input
                    type="text"
                    className="form-input-fac"
                    placeholder="Specify specialization (e.g. Cloud Computing, Cyber Security, Blockchain)"
                    value={customSpecialization}
                    onChange={(e) => setCustomSpecialization(e.target.value)}
                    required
                  />
                </div>
              )}
            </div>

            {/* 6. Year of Experience in AUM */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyExperience">
                Year of Experience in AUM <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="text"
                id="facultyExperience"
                className="form-input-fac"
                placeholder="e.g. 5 Years / 3.5 Years / Joined this semester"
                value={experienceAum}
                onChange={(e) => setExperienceAum(e.target.value)}
                required
              />
            </div>

            {/* 7. Email ID */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyEmail">
                Email ID <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="email"
                id="facultyEmail"
                className="form-input-fac"
                placeholder="e.g. faculty.name@atharva.edu.in / personal email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* 8. Contact No. */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyContact">
                Contact No. <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="tel"
                id="facultyContact"
                className="form-input-fac"
                placeholder="e.g. +91 98765 43210"
                value={contactNo}
                onChange={(e) => setContactNo(e.target.value)}
                required
              />
            </div>

            {/* 9. Class Teacher of (Optional) */}
            <div className="form-group-fac">
              <label className="form-label-fac" htmlFor="facultyClassTeacher">
                Class Teacher of <span className="badge-opt">Optional</span>
              </label>
              <input
                type="text"
                id="facultyClassTeacher"
                className="form-input-fac"
                placeholder="e.g. BE IT Division A (Semester VII) / SE CS B / None"
                value={classTeacherOf}
                onChange={(e) => setClassTeacherOf(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-submit-fac" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Recording Faculty Information...' : 'Submit Faculty Registration'}</span>
              {!isSubmitting && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              )}
            </button>
          </form>
        )}

        {/* Footer info */}
        <div
          style={{
            background: '#F8FAFC',
            padding: '14px 20px',
            borderTop: '1px solid #F1F5F9',
            textAlign: 'center',
            fontSize: '11.5px',
            color: '#94A3B8',
          }}
        >
          <div>Atharva University Mumbai &bull; Faculty &amp; Academic Administration</div>
          <div style={{ marginTop: '3px' }}>
            Looking for Incubation Portal? <Link href="/login" style={{ color: '#7B1113', fontWeight: 700, textDecoration: 'none' }}>Admin Sign In &rarr;</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
