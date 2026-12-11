'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

interface MentorOption {
  id: number;
  name: string;
  designation?: string;
  department?: string;
  photo_data?: string | null;
}

interface TeamMemberDraft {
  name: string;
  phone: string;
  roll_number: string;
  department: string;
  email: string;
  academic_year: string;
  photo: string;
}

interface SubmissionReceipt {
  reference: string;
  title: string;
  lead_name: string;
  department: string;
  funding_status: string;
  funding_amount: string;
}

const DEPARTMENTS = [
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

const ACADEMIC_YEARS = [
  'Final Year (Sem 8)',
  'Final Year (Sem 7)',
  'Third Year (Sem 6)',
  'Third Year (Sem 5)',
  'Second Year (Sem 4)',
  'Second Year (Sem 3)',
  'First Year (Sem 2)',
  'First Year (Sem 1)',
];

const CATEGORIES = [
  'AI / Productivity',
  'EdTech',
  'FinTech',
  'HealthTech',
  'IoT / Hardware',
  'Robotics & Automation',
  'Sustainability / GreenTech',
  'E-Commerce / SaaS',
  'Other',
];

const FUNDING_STATUSES = [
  'Funding Received',
  'Funding Approved',
  'Funding Disbursed',
  'Funding Rejected',
];

function createEmptyMember(defaultDept: string): TeamMemberDraft {
  return {
    name: '',
    phone: '',
    roll_number: '',
    department: defaultDept,
    email: '',
    academic_year: '',
    photo: '',
  };
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'M';
}

export default function FundedProjectRegistrationPage() {
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [department, setDepartment] = useState('');
  const [teamSize, setTeamSize] = useState(1);
  const [members, setMembers] = useState<TeamMemberDraft[]>([createEmptyMember('')]);
  const [mentorName, setMentorName] = useState('');
  const [classTeacher, setClassTeacher] = useState('');
  const [projectFridayWeek, setProjectFridayWeek] = useState('');
  const [category, setCategory] = useState('AI / Productivity');
  const [description, setDescription] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [pitchDeckFile, setPitchDeckFile] = useState<File | null>(null);

  // Funding details
  const [fundingStatus, setFundingStatus] = useState('Funding Approved');
  const [fundingTitle, setFundingTitle] = useState('');
  const [fundingDescription, setFundingDescription] = useState('');
  const [fundingAmount, setFundingAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [purchaseUrl, setPurchaseUrl] = useState('');
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);

  // Itemized funding usage table + Add Item popup
  const [fundedItems, setFundedItems] = useState<
    Array<{
      id: string;
      item_number: string;
      item_name: string;
      item_use: string;
      price: string;
      note: string;
      files: File[];
    }>
  >([]);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [itemNumber, setItemNumber] = useState('1');
  const [itemName, setItemName] = useState('');
  const [itemUse, setItemUse] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemNote, setItemNote] = useState('');
  const [itemFiles, setItemFiles] = useState<File[]>([]);
  const [itemModalError, setItemModalError] = useState('');

  // Mentors popup state
  const [mentors, setMentors] = useState<MentorOption[]>([]);
  const [mentorModalOpen, setMentorModalOpen] = useState(false);
  const [mentorSearch, setMentorSearch] = useState('');

  // UI state
  const [copiedLink, setCopiedLink] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const pitchInputRef = useRef<HTMLInputElement | null>(null);
  const invoiceInputRef = useRef<HTMLInputElement | null>(null);
  const itemFilesInputRef = useRef<HTMLInputElement | null>(null);

  const openAddItemModal = () => {
    setItemNumber(String(fundedItems.length + 1));
    setItemName('');
    setItemUse('');
    setItemPrice('');
    setItemNote('');
    setItemFiles([]);
    setItemModalError('');
    setItemModalOpen(true);
  };

  const handleSaveItemToTable = () => {
    setItemModalError('');
    const num = itemNumber.trim();
    const nm = itemName.trim();
    const useTxt = itemUse.trim();
    const priceNum = Number(itemPrice);
    if (!num || !nm || !useTxt || !Number.isFinite(priceNum) || priceNum <= 0) {
      setItemModalError('Please enter Item Number, Name, Use, and a valid Price.');
      return;
    }
    setFundedItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        item_number: num,
        item_name: nm,
        item_use: useTxt,
        price: String(priceNum),
        note: itemNote.trim(),
        files: itemFiles,
      },
    ]);
    setItemModalOpen(false);
  };

  const isDisbursed = fundingStatus === 'Funding Disbursed';

  useEffect(() => {
    fetch('/api/mentors')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.mentors)) {
          setMentors(data.mentors);
        }
      })
      .catch(() => {});
  }, []);

  const filteredMentors = useMemo(() => {
    const q = mentorSearch.trim().toLowerCase();
    if (!q) return mentors;
    return mentors.filter((m) =>
      `${m.name || ''} ${m.designation || ''} ${m.department || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [mentors, mentorSearch]);

  const selectedMentorObj = useMemo(
    () => mentors.find((m) => m.name === mentorName) || null,
    [mentors, mentorName]
  );

  const handleTeamSizeChange = (nextSize: number) => {
    const clamped = Math.min(4, Math.max(1, nextSize));
    setTeamSize(clamped);
    setMembers((prev) => {
      const copy = [...prev];
      while (copy.length < clamped) {
        copy.push(createEmptyMember(department));
      }
      return copy.slice(0, clamped);
    });
  };

  const updateMember = (idx: number, patch: Partial<TeamMemberDraft>) => {
    setMembers((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, ...patch } : m))
    );
  };

  const handleMemberPhoto = (idx: number, file: File | null) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Student photo must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateMember(idx, { photo: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyShareLink = async () => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/funded-project-registration`
        : '/funded-project-registration';
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !tagline.trim() || !department || !description.trim()) {
      setError('Please fill in Project Name, Tagline, Department, and Idea Overview.');
      return;
    }

    const lead = members[0];
    if (
      !lead ||
      !lead.name.trim() ||
      !lead.phone.trim() ||
      !lead.roll_number.trim() ||
      !lead.email.trim() ||
      !lead.academic_year
    ) {
      setError('Please complete all required fields for Member 1 (Project Lead).');
      return;
    }

    const cleanAmount = Number(fundingAmount);
    if (!fundingTitle.trim() || !fundingDescription.trim() || !Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      setError('Please enter Funding Title, Description, and a valid positive Amount.');
      return;
    }

    if (isDisbursed) {
      if (!transactionId.trim() || !vendorName.trim() || !purchaseUrl.trim() || !invoiceFile) {
        setError(
          'For Funding Disbursed, Transaction ID, Vendor / Platform Name, Purchase Link, and Invoice / Receipt are mandatory.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('tagline', tagline.trim());
      fd.append('department', department);
      fd.append('team_size', String(teamSize));
      fd.append('mentor_name', mentorName.trim());
      fd.append('class_teacher', classTeacher.trim());
      fd.append('project_friday_week', projectFridayWeek.trim());
      fd.append('category', category);
      fd.append('description', description.trim());
      fd.append('github_url', githubUrl.trim());
      fd.append('demo_url', demoUrl.trim());
      fd.append('team_members_json', JSON.stringify(members));

      if (pitchDeckFile) {
        fd.append('pitch_deck', pitchDeckFile);
      }

      fd.append('funding_status', fundingStatus);
      fd.append('funding_title', fundingTitle.trim());
      fd.append('funding_description', fundingDescription.trim());
      fd.append('funding_amount', String(cleanAmount));
      if (isDisbursed) {
        fd.append('transaction_id', transactionId.trim());
        fd.append('vendor_name', vendorName.trim());
        fd.append('purchase_url', purchaseUrl.trim());
        if (invoiceFile) fd.append('invoice', invoiceFile);
      }

      fd.append(
        'funded_items_json',
        JSON.stringify(
          fundedItems.map((it) => ({
            item_number: it.item_number,
            item_name: it.item_name,
            item_use: it.item_use,
            price: Number(it.price || 0),
            note: it.note,
          }))
        )
      );
      fundedItems.forEach((it, idx) => {
        it.files.forEach((file) => {
          fd.append(`item_${idx}_files`, file);
        });
      });

      const res = await fetch('/api/funded-project-registration', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setError(data?.error || 'Failed to submit funded project registration.');
        setSubmitting(false);
        return;
      }

      setReceipt({
        reference: data.reference,
        title: data.title,
        lead_name: data.lead_name,
        department: data.department,
        funding_status: data.funding_status,
        funding_amount: data.funding_amount,
      });
    } catch {
      setError('Network error while submitting form. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#F8FAFC',
          padding: '32px 16px',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: '640px',
            margin: '0 auto',
            background: '#FFFFFF',
            borderRadius: '18px',
            border: '1px solid #E2E8F0',
            padding: '28px 24px',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
            textAlign: 'center',
          }}
        >
          <img
            src="/assets/images/atharva_university_logo.jpg"
            alt="Atharva University Mumbai"
            style={{ width: '64px', height: '64px', objectFit: 'contain', margin: '0 auto 10px' }}
          />
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: '#ECFDF5',
              color: '#047857',
              border: '1px solid #A7F3D0',
              borderRadius: '999px',
              padding: '4px 12px',
              fontSize: '12px',
              fontWeight: 700,
              marginBottom: '12px',
            }}
          >
            Funded Project Registered
          </div>
          <h1 style={{ fontSize: '21px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px' }}>
            {receipt.title}
          </h1>
          <p style={{ fontSize: '13.5px', color: '#475569', margin: '0 0 20px' }}>
            Your funded startup project has been added to the AUM CRM (Powered By IIBC).
          </p>

          <div
            style={{
              background: '#FDF2F2',
              border: '1px solid #FECDD3',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '18px',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#7B1113', textTransform: 'uppercase' }}>
              Project Reference Code
            </div>
            <div style={{ fontSize: '26px', fontWeight: 900, color: '#7B1113', letterSpacing: '0.08em' }}>
              {receipt.reference}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              textAlign: 'left',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '20px',
              fontSize: '12.5px',
            }}
          >
            <div>
              <div style={{ color: '#64748B', fontWeight: 600 }}>Project Lead</div>
              <div style={{ color: '#0F172A', fontWeight: 700 }}>{receipt.lead_name}</div>
            </div>
            <div>
              <div style={{ color: '#64748B', fontWeight: 600 }}>Department</div>
              <div style={{ color: '#0F172A', fontWeight: 700 }}>{receipt.department}</div>
            </div>
            <div>
              <div style={{ color: '#64748B', fontWeight: 600 }}>Funding Status</div>
              <div style={{ color: '#047857', fontWeight: 700 }}>{receipt.funding_status}</div>
            </div>
            <div>
              <div style={{ color: '#64748B', fontWeight: 600 }}>Logged Amount</div>
              <div style={{ color: '#0F172A', fontWeight: 800 }}>{receipt.funding_amount}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: '#7B1113',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Register Another Funded Project
            </button>
            <Link
              href="/"
              style={{
                background: '#F1F5F9',
                color: '#0F172A',
                border: '1px solid #CBD5E1',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Back to CRM
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: '100vh',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        background: '#F8FAFC',
        padding: '24px 14px 64px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: '1120px',
          margin: '0 auto',
          background: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E2E8F0',
          padding: '28px 32px 34px',
          boxShadow: '0 8px 28px rgba(15, 23, 42, 0.05)',
        }}
      >
        {/* Top Utility Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '12px',
          }}
        >
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#7B1113',
              background: '#FDF2F2',
              border: '1px solid #FECDD3',
              padding: '4px 10px',
              borderRadius: '999px',
            }}
          >
            Already Funded Project Intake
          </span>
          <button
            type="button"
            onClick={handleCopyShareLink}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '5px 11px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#334155',
              cursor: 'pointer',
            }}
          >
            {copiedLink ? 'Link Copied!' : 'Copy Form Link'}
          </button>
        </div>

        {/* Atharva University Header */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <img
            src="/assets/images/atharva_university_logo.jpg"
            alt="Atharva University Mumbai"
            style={{ width: '74px', height: '74px', objectFit: 'contain', margin: '0 auto 8px' }}
          />
          <div
            style={{
              fontSize: '19px',
              fontWeight: 900,
              color: '#7B1113',
              letterSpacing: '0.02em',
            }}
          >
            ATHARVA UNIVERSITY MUMBAI
          </div>
          <h1
            style={{
              fontSize: '20px',
              fontWeight: 800,
              color: '#0F172A',
              margin: '12px 0 4px',
              textAlign: 'left',
            }}
          >
            Funded Project Registration
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0, textAlign: 'left' }}>
            Register an already funded startup project along with its initial funding status and proof.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 600,
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Pitch Deck Presentation */}
          <div style={{ marginBottom: '18px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
              Pitch Deck Presentation (PPT / PDF)
            </div>
            <div
              onClick={() => pitchInputRef.current?.click()}
              style={{
                border: '1.5px dashed #CBD5E1',
                borderRadius: '12px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                background: '#F8FAFC',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  {pitchDeckFile ? pitchDeckFile.name : 'Upload Pitch Deck PPT / PDF'}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                  Tap to browse (.pdf recommended, .pptx, .ppt) • Max 25 MB
                </div>
              </div>
              <span
                style={{
                  background: '#FDF2F2',
                  color: '#7B1113',
                  border: '1px solid #FECDD3',
                  borderRadius: '8px',
                  padding: '5px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                Browse
              </span>
              <input
                ref={pitchInputRef}
                type="file"
                accept=".pdf,.ppt,.pptx"
                style={{ display: 'none' }}
                onChange={(e) => setPitchDeckFile(e.target.files?.[0] || null)}
              />
            </div>
          </div>

          {/* Core Project Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <div>
              <label style={labelStyle}>Startup Project Name *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. LayerFlow"
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Short Tagline *</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. AI workflow automation for teams"
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Department *</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
                style={inputStyle}
              >
                <option value="">Select</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Team Size *</label>
              <select
                value={teamSize}
                onChange={(e) => handleTeamSizeChange(Number(e.target.value))}
                style={inputStyle}
              >
                <option value={1}>1 (Solo Lead)</option>
                <option value={2}>2 Members</option>
                <option value={3}>3 Members</option>
                <option value={4}>4 Members</option>
              </select>
            </div>
          </div>

          {/* Team Members Details */}
          <div
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '14px',
              marginBottom: '18px',
              background: '#FFFFFF',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                Team Members Details
              </span>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: '#7B1113',
                  background: '#FDF2F2',
                  border: '1px solid #FECDD3',
                  padding: '2px 9px',
                  borderRadius: '999px',
                }}
              >
                {members.length} {members.length === 1 ? 'Member' : 'Members'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {members.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '12px',
                    background: '#F8FAFC',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>
                      {idx === 0 ? '1. Member 1 (Project Lead)' : `${idx + 1}. Member ${idx + 1}`}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: idx === 0 ? '#7B1113' : '#475569',
                        background: idx === 0 ? '#FDF2F2' : '#E2E8F0',
                        padding: '2px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      {idx === 0 ? 'Project Lead' : 'Team Member'}
                    </span>
                  </div>

                  {/* Photo Upload */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '8px 10px',
                      border: '1px dashed #CBD5E1',
                      borderRadius: '10px',
                      background: '#FFFFFF',
                      marginBottom: '10px',
                    }}
                  >
                    {m.photo ? (
                      <img
                        src={m.photo}
                        alt="Student"
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '999px',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '999px',
                          background: '#FDF2F2',
                          color: '#7B1113',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '13px',
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(m.name || `M${idx + 1}`)}
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                        Student Profile Photo
                      </div>
                      <label
                        style={{
                          display: 'inline-block',
                          marginTop: '4px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: '#7B1113',
                          cursor: 'pointer',
                          textDecoration: 'underline',
                        }}
                      >
                        {m.photo ? 'Change Photo' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          style={{ display: 'none' }}
                          onChange={(e) =>
                            handleMemberPhoto(idx, e.target.files?.[0] || null)
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Name *</label>
                      <input
                        type="text"
                        value={m.name}
                        onChange={(e) => updateMember(idx, { name: e.target.value })}
                        placeholder="e.g. Gautam Sakelu"
                        required={idx === 0}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Contact Number *</label>
                      <input
                        type="tel"
                        value={m.phone}
                        onChange={(e) => updateMember(idx, { phone: e.target.value })}
                        placeholder="e.g. 9876543210"
                        required={idx === 0}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Roll No. *</label>
                      <input
                        type="text"
                        value={m.roll_number}
                        onChange={(e) => updateMember(idx, { roll_number: e.target.value })}
                        placeholder="e.g. 2021-IT-017"
                        required={idx === 0}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Department *</label>
                      <select
                        value={m.department}
                        onChange={(e) => updateMember(idx, { department: e.target.value })}
                        required={idx === 0}
                        style={inputStyle}
                      >
                        <option value="">Select</option>
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Email Id *</label>
                      <input
                        type="email"
                        value={m.email}
                        onChange={(e) => updateMember(idx, { email: e.target.value })}
                        placeholder="e.g. student@gmail.com"
                        required={idx === 0}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Academic Year *</label>
                      <select
                        value={m.academic_year}
                        onChange={(e) => updateMember(idx, { academic_year: e.target.value })}
                        required={idx === 0}
                        style={inputStyle}
                      >
                        <option value="">Select</option>
                        {ACADEMIC_YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {members.length < 4 && (
              <button
                type="button"
                onClick={() => handleTeamSizeChange(members.length + 1)}
                style={{
                  marginTop: '10px',
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1.5px dashed #CBD5E1',
                  background: '#FFFFFF',
                  color: '#7B1113',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                + Add Team Member ({members.length}/4)
              </button>
            )}
          </div>

          {/* Select Mentor (Popup Selector with Photo & Search) */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Select Mentor</label>
            <button
              type="button"
              onClick={() => setMentorModalOpen(true)}
              style={{
                ...inputStyle,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'left',
                cursor: 'pointer',
                background: '#FFFFFF',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {selectedMentorObj?.photo_data ? (
                  <img
                    src={selectedMentorObj.photo_data}
                    alt={selectedMentorObj.name}
                    style={{ width: '24px', height: '24px', borderRadius: '999px', objectFit: 'cover' }}
                  />
                ) : selectedMentorObj ? (
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '999px',
                      background: '#FDF2F2',
                      color: '#7B1113',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      fontWeight: 800,
                    }}
                  >
                    {getInitials(selectedMentorObj.name)}
                  </span>
                ) : null}
                <span style={{ color: mentorName ? '#0F172A' : '#64748B', fontWeight: mentorName ? 600 : 400 }}>
                  {mentorName || 'No Mentor Selected (Tap to search & choose)'}
                </span>
              </span>
              <span style={{ color: '#64748B', fontSize: '12px' }}>▾</span>
            </button>
          </div>

          {/* Class Teacher & Project Friday Week (Desktop 2-Column, Responsive) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div>
              <label style={labelStyle}>Select Class Teacher</label>
              <select
                value={classTeacher}
                onChange={(e) => setClassTeacher(e.target.value)}
                style={inputStyle}
              >
                <option value="">-- Select Class Teacher --</option>
                {mentors.map((m) => (
                  <option key={`ct-${m.id}`} value={m.name}>
                    {m.name}{m.department ? ` (${m.department})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Project Friday Week</label>
              <input
                type="number"
                min={1}
                max={53}
                value={projectFridayWeek}
                onChange={(e) => setProjectFridayWeek(e.target.value)}
                placeholder="e.g. 51"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Category */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Category / Project Type *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={inputStyle}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Overview */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Idea Overview &amp; Problem Statement *</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, innovative solution, and target market..."
              required
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          {/* Demo & Repository Links */}
          <div style={{ marginBottom: '20px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '6px',
              }}
            >
              <label style={{ ...labelStyle, marginBottom: 0 }}>Demo &amp; Repository Links</label>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Optional</span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '10px',
              }}
            >
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="GitHub repository link (e.g. https://github.com/username/project)"
                style={inputStyle}
              />
              <input
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="Live Demo link (Vercel, Render, Netlify, e.g. https://myproject.vercel.app)"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Already Funded Project Details */}
          <div
            style={{
              border: '1.5px solid #FECDD3',
              background: '#FFFDFD',
              borderRadius: '14px',
              padding: '16px',
              marginBottom: '20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#7B1113' }}>
                  Already Funded Project Details
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Log the existing grant/funding status and disbursement records for this project
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div>
                <label style={labelStyle}>Funding Status *</label>
                <select
                  value={fundingStatus}
                  onChange={(e) => setFundingStatus(e.target.value)}
                  required
                  style={inputStyle}
                >
                  {FUNDING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Amount (INR) *</label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={fundingAmount}
                  onChange={(e) => setFundingAmount(e.target.value)}
                  placeholder="e.g. 25000"
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Funding Title *</label>
              <input
                type="text"
                value={fundingTitle}
                onChange={(e) => setFundingTitle(e.target.value)}
                placeholder="e.g. Seed Grant Approval / Prototype Hardware Purchase"
                required
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: isDisbursed ? '12px' : 0 }}>
              <label style={labelStyle}>Funding Description *</label>
              <textarea
                rows={3}
                value={fundingDescription}
                onChange={(e) => setFundingDescription(e.target.value)}
                placeholder="Detailed breakdown of funding purpose or items..."
                required
                style={{ ...inputStyle, resize: 'vertical' }}
              />
            </div>

            {isDisbursed && (
              <div
                style={{
                  borderTop: '1px solid #FECDD3',
                  paddingTop: '12px',
                  marginTop: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#B45309' }}>
                  Disbursement Accountability Details (Mandatory)
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '10px',
                  }}
                >
                  <div>
                    <label style={labelStyle}>Transaction ID *</label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. TXN98234120"
                      required
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Vendor / Platform Name *</label>
                    <input
                      type="text"
                      value={vendorName}
                      onChange={(e) => setVendorName(e.target.value)}
                      placeholder="e.g. Robu.in / Amazon"
                      required
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Purchase / Transaction Link *</label>
                  <input
                    type="url"
                    value={purchaseUrl}
                    onChange={(e) => setPurchaseUrl(e.target.value)}
                    placeholder="https://..."
                    required
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Invoice / Receipt Upload (PDF, JPG, PNG) *</label>
                  <div
                    onClick={() => invoiceInputRef.current?.click()}
                    style={{
                      border: '1.5px dashed #CBD5E1',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      background: '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '12.5px',
                    }}
                  >
                    <span style={{ color: invoiceFile ? '#0F172A' : '#64748B', fontWeight: 600 }}>
                      {invoiceFile ? invoiceFile.name : 'Click to attach invoice or receipt'}
                    </span>
                    <span style={{ color: '#7B1113', fontWeight: 700 }}>Browse</span>
                    <input
                      ref={invoiceInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: 'none' }}
                      onChange={(e) => setInvoiceFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Itemized Expenses / Purchases Table + Add Button */}
            <div style={{ borderTop: '1px solid #FECDD3', paddingTop: '14px', marginTop: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    Itemized Funding Usage &amp; Invoices
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                    Add items purchased using the grant along with multiple PDF invoices or images
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openAddItemModal}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#7B1113',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '9px',
                    padding: '7px 14px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Add</span>
                </button>
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: '10px', background: '#FFFFFF' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left', minWidth: '580px' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontWeight: 700 }}>
                      <th style={{ padding: '9px 10px' }}>Item No.</th>
                      <th style={{ padding: '9px 10px' }}>Name</th>
                      <th style={{ padding: '9px 10px' }}>Use</th>
                      <th style={{ padding: '9px 10px' }}>Price (₹)</th>
                      <th style={{ padding: '9px 10px' }}>PDF / Images</th>
                      <th style={{ padding: '9px 10px' }}>Note</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fundedItems.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: '18px 12px', textAlign: 'center', color: '#94A3B8' }}>
                          No items added yet. Click <strong>+ Add</strong> to add an item and upload PDF invoices/images.
                        </td>
                      </tr>
                    ) : (
                      fundedItems.map((it) => (
                        <tr key={it.id} style={{ borderBottom: '1px solid #F1F5F9', color: '#0F172A' }}>
                          <td style={{ padding: '9px 10px', fontWeight: 700 }}>{it.item_number}</td>
                          <td style={{ padding: '9px 10px', fontWeight: 700 }}>{it.item_name}</td>
                          <td style={{ padding: '9px 10px', color: '#475569' }}>{it.item_use}</td>
                          <td style={{ padding: '9px 10px', fontWeight: 700 }}>₹{Number(it.price).toLocaleString('en-IN')}</td>
                          <td style={{ padding: '9px 10px' }}>
                            {it.files.length === 0 ? (
                              <span style={{ color: '#94A3B8' }}>—</span>
                            ) : (
                              <span style={{ display: 'inline-block', background: '#FDF2F2', color: '#7B1113', border: '1px solid #FECDD3', borderRadius: '6px', padding: '2px 7px', fontSize: '11px', fontWeight: 700 }}>
                                {it.files.length} {it.files.length === 1 ? 'file' : 'files'}
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '9px 10px', color: '#475569', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {it.note || '—'}
                          </td>
                          <td style={{ padding: '9px 10px', textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() => setFundedItems((prev) => prev.filter((x) => x.id !== it.id))}
                              style={{ border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {fundedItems.length > 0 && (
                    <tfoot>
                      <tr style={{ background: '#F8FAFC', borderTop: '1px solid #E2E8F0', fontWeight: 800, color: '#0F172A' }}>
                        <td colSpan={3} style={{ padding: '9px 10px' }}>Total Itemized Spend</td>
                        <td colSpan={4} style={{ padding: '9px 10px', color: '#7B1113' }}>
                          ₹{fundedItems.reduce((sum, x) => sum + Number(x.price || 0), 0).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              background: '#7B1113',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '12px',
              padding: '13px 18px',
              fontSize: '14.5px',
              fontWeight: 800,
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Submitting Funded Project...' : 'Submit Funded Project'}
          </button>
        </form>
      </div>

      {/* Mentor Searchable Popup Modal */}
      {mentorModalOpen && (
        <div
          onClick={() => setMentorModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '460px',
              maxHeight: '80vh',
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
            }}
          >
            <div
              style={{
                padding: '14px 16px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                Select Faculty Mentor
              </div>
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '8px',
                  width: '28px',
                  height: '28px',
                  cursor: 'pointer',
                  fontWeight: 800,
                  color: '#475569',
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9' }}>
              <input
                type="text"
                value={mentorSearch}
                onChange={(e) => setMentorSearch(e.target.value)}
                placeholder="Search faculty name or department..."
                autoFocus
                style={inputStyle}
              />
            </div>

            <div style={{ overflowY: 'auto', padding: '8px 10px', flex: 1 }}>
              <button
                type="button"
                onClick={() => {
                  setMentorName('');
                  setMentorModalOpen(false);
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '9px 10px',
                  borderRadius: '10px',
                  border: 'none',
                  background: !mentorName ? '#FDF2F2' : 'transparent',
                  color: '#64748B',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  marginBottom: '4px',
                }}
              >
                No Mentor Selected
              </button>

              {filteredMentors.map((m) => {
                const active = mentorName === m.name;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMentorName(m.name);
                      setMentorModalOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: active ? '1px solid #FECDD3' : '1px solid transparent',
                      background: active ? '#FDF2F2' : '#FFFFFF',
                      cursor: 'pointer',
                      marginBottom: '4px',
                    }}
                  >
                    {m.photo_data ? (
                      <img
                        src={m.photo_data}
                        alt={m.name}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '999px',
                          objectFit: 'cover',
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '999px',
                          background: '#FDF2F2',
                          color: '#7B1113',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(m.name)}
                      </div>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#0F172A',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {m.name}
                      </div>
                      <div
                        style={{
                          fontSize: '11.5px',
                          color: '#64748B',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {[m.designation, m.department].filter(Boolean).join(' • ') || 'Faculty Mentor'}
                      </div>
                    </div>
                  </button>
                );
              })}

              {filteredMentors.length === 0 && (
                <div style={{ textAlign: 'center', padding: '18px', fontSize: '12.5px', color: '#94A3B8' }}>
                  No matching faculty mentor found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Small Popup Modal: Add Funded Item */}
      {itemModalOpen && (
        <div
          onClick={() => setItemModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1400,
            background: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
              maxHeight: '90vh',
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#0F172A' }}>Add Purchased Item</h3>
                <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: '#64748B' }}>Enter item details and upload multiple PDF invoices or images</p>
              </div>
              <button
                type="button"
                onClick={() => setItemModalOpen(false)}
                style={{ width: '28px', height: '28px', borderRadius: '50%', border: 'none', background: '#F1F5F9', color: '#475569', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: '16px 18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '11px' }}>
              {itemModalError && (
                <div style={{ padding: '8px 11px', borderRadius: '8px', background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: '12px', fontWeight: 600 }}>
                  {itemModalError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Item Number *</label>
                  <input
                    type="text"
                    value={itemNumber}
                    onChange={(e) => setItemNumber(e.target.value)}
                    placeholder="e.g. 1"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Item Name *</label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="e.g. Raspberry Pi 5 / Sensors"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Use / Purpose *</label>
                  <input
                    type="text"
                    value={itemUse}
                    onChange={(e) => setItemUse(e.target.value)}
                    placeholder="e.g. Edge AI prototype controller"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Price (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    step="any"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    placeholder="e.g. 6500"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>PDF Invoice / Images (Multiple Allowed)</label>
                <div
                  onClick={() => itemFilesInputRef.current?.click()}
                  style={{
                    border: '1.5px dashed #CBD5E1',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    background: '#F8FAFC',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#475569', fontWeight: 600 }}>
                    Tap to select multiple PDFs or images
                  </span>
                  <span style={{ color: '#7B1113', fontWeight: 700 }}>+ Browse</span>
                  <input
                    ref={itemFilesInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const picked = Array.from(e.target.files || []);
                      if (picked.length > 0) {
                        setItemFiles((prev) => [...prev, ...picked]);
                      }
                      e.target.value = '';
                    }}
                  />
                </div>

                {itemFiles.length > 0 && (
                  <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    {itemFiles.map((f, fIdx) => (
                      <div
                        key={`${f.name}-${fIdx}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          background: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '8px',
                          padding: '6px 10px',
                          fontSize: '11.5px',
                        }}
                      >
                        <span style={{ color: '#0F172A', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {f.name} ({(f.size / 1024).toFixed(0)} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() => setItemFiles((prev) => prev.filter((_, i) => i !== fIdx))}
                          style={{ border: 'none', background: 'transparent', color: '#DC2626', fontWeight: 800, cursor: 'pointer', fontSize: '14px', lineHeight: 1 }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label style={labelStyle}>Note (Optional)</label>
                <textarea
                  rows={2}
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="Any remarks, bill reference, or warranty note..."
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveItemToTable}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#7B1113', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Add Item
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12.5px',
  fontWeight: 700,
  color: '#0F172A',
  marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  border: '1px solid #CBD5E1',
  borderRadius: '10px',
  padding: '9px 12px',
  fontSize: '13px',
  color: '#0F172A',
  background: '#FFFFFF',
  outline: 'none',
};
