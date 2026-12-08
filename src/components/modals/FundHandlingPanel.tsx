'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface FundSummary {
  total_requested: number;
  total_approved: number;
  total_disbursed: number;
  verified_expenses: number;
  pending_verification: number;
  remaining_unspent_balance: number;
  utilization_percent: number;
}

interface FundHandlingData {
  summary: FundSummary;
  requests: Array<Record<string, unknown>>;
  disbursements: Array<Record<string, unknown>>;
  expenses: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;
  utilization_reports: Array<Record<string, unknown>>;
  timeline: Array<Record<string, unknown>>;
}

const EXPENSE_CATEGORIES = [
  'Equipment & Hardware',
  'Software & Subscriptions',
  'Product Development',
  'Research & Development',
  'Marketing & Branding',
  'Travel & Transportation',
  'Manufacturing & Prototyping',
  'Professional Services',
  'Other',
];

function fmtInr(val: unknown): string {
  const num = Number(val || 0);
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

const DEMO_FUND_DATA: FundHandlingData = {
  summary: {
    total_requested: 50000,
    total_approved: 50000,
    total_disbursed: 25000,
    verified_expenses: 12500,
    pending_verification: 4200,
    remaining_unspent_balance: 8300,
    utilization_percent: 50,
  },
  requests: [
    {
      id: 1,
      title: 'Seed Grant — Prototype Hardware & Cloud Credits',
      purpose: 'GPU compute credits and IoT sensor modules for MVP testing',
      requested_amount: 50000,
      approved_amount: 50000,
      status: 'Approved',
      reviewer_remarks: 'Approved for Phase 1 prototype development.',
    },
  ],
  disbursements: [
    {
      id: 1,
      disbursed_amount: 25000,
      transfer_date: '2026-12-01',
      transaction_id: 'UTR482910384712',
      payment_method: 'Bank Transfer (NEFT)',
      recorded_by_name: 'IIBC Finance',
    },
  ],
  expenses: [
    {
      id: 1,
      title: 'NVIDIA Jetson Orin Nano Dev Kit',
      category: 'Equipment & Hardware',
      vendor_name: 'Robu.in',
      amount: 12500,
      status: 'Verified',
    },
    {
      id: 2,
      title: 'Cloud API & Vector DB Hosting (Dec)',
      category: 'Software & Subscriptions',
      vendor_name: 'Vercel / Neon',
      amount: 4200,
      status: 'Submitted',
    },
  ],
  documents: [],
  utilization_reports: [
    {
      id: 1,
      reporting_period: 'Phase 1 — Dec 2026',
      expense_summary: 'Hardware procurement and initial cloud deployment completed.',
      total_funds_received: 25000,
      total_expenditure: 12500,
      remaining_funds: 12500,
      status: 'Submitted',
    },
  ],
  timeline: [
    {
      id: 1,
      action: 'Expense Verified',
      details: 'NVIDIA Jetson Orin Nano Dev Kit • ₹12,500',
      actor_name: 'IIBC Finance',
    },
    {
      id: 2,
      action: 'Funds Disbursed',
      details: '₹25,000 • UTR: UTR482910384712',
      actor_name: 'IIBC Finance',
    },
    {
      id: 3,
      action: 'Funding Request Approved',
      details: 'Seed Grant — Prototype Hardware & Cloud Credits (₹50,000)',
      actor_name: 'IIBC Committee',
    },
  ],
};

function DropzoneUpload({
  label,
  required,
  file,
  onSelect,
  accept = '.pdf,.jpg,.jpeg,.png',
  hint = 'Tap to browse (.pdf, .jpg, .png) • Max 10 MB',
}: {
  label: string;
  required?: boolean;
  file: File | null;
  onSelect: (file: File | null) => void;
  accept?: string;
  hint?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  return (
    <div>
      <label style={labelSmallStyle}>
        {label} {required && <span style={{ color: '#DC2626' }}>*</span>}
      </label>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => onSelect(e.target.files?.[0] || null)}
      />
      {!file ? (
        <div
          onClick={() => inputRef.current?.click()}
          style={{
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            border: '1.5px dashed #CBD5E1',
            borderRadius: '12px',
            background: '#F8FAFC',
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '9px',
                background: '#FDF2F2',
                border: '1px solid #FECDD3',
                color: '#7B1113',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                Upload Document
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '1px' }}>
                {hint}
              </div>
            </div>
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#7B1113',
              background: '#FDF2F2',
              border: '1px solid #FECDD3',
              padding: '4px 10px',
              borderRadius: '7px',
              flexShrink: 0,
            }}
          >
            Browse
          </span>
        </div>
      ) : (
        <div
          style={{
            padding: '9px 12px',
            border: '1.5px solid #E2E8F0',
            borderRadius: '12px',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
            <span
              style={{
                padding: '3px 7px',
                fontSize: '10px',
                fontWeight: 800,
                background: '#FDF2F2',
                color: '#7B1113',
                borderRadius: '5px',
                textTransform: 'uppercase',
                flexShrink: 0,
              }}
            >
              {(file.name.split('.').pop() || 'FILE').toUpperCase()}
            </span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {file.name}
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                {(file.size / 1024).toFixed(1)} KB
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelect(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
            title="Remove file"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '6px',
              background: '#FEE2E2',
              color: '#DC2626',
              border: '1px solid #FECDD3',
              fontSize: '15px',
              lineHeight: 1,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default function FundHandlingPanel({
  projectId,
  projectTitle,
  isAdminUser = false,
}: {
  projectId: number;
  projectTitle?: string;
  isAdminUser?: boolean;
}) {
  const [data, setData] = useState<FundHandlingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalMode, setModalMode] = useState<
    null | 'request' | 'expense' | 'disbursement' | 'report'
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Request form state
  const [reqTitle, setReqTitle] = useState('');
  const [reqAmount, setReqAmount] = useState('');
  const [reqPurpose, setReqPurpose] = useState('');
  const [reqJustification, setReqJustification] = useState('');
  const [reqOutcomes, setReqOutcomes] = useState('');
  const [reqBreakdown, setReqBreakdown] = useState('');
  const [reqDate, setReqDate] = useState('');
  const [reqRemarks, setReqRemarks] = useState('');
  const [reqLetter, setReqLetter] = useState<File | null>(null);
  const [reqQuotation, setReqQuotation] = useState<File | null>(null);

  // Expense form state
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState('');
  const [expVendor, setExpVendor] = useState('');
  const [expInvoiceNo, setExpInvoiceNo] = useState('');
  const [expMethod, setExpMethod] = useState('UPI');
  const [expTxnId, setExpTxnId] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expDisbId, setExpDisbId] = useState('');
  const [expDoc, setExpDoc] = useState<File | null>(null);

  // Disbursement form state (Admin)
  const [disbAmount, setDisbAmount] = useState('');
  const [disbTxnId, setDisbTxnId] = useState('');
  const [disbMethod, setDisbMethod] = useState('Bank Transfer');
  const [disbRecipient, setDisbRecipient] = useState('');
  const [disbRemarks, setDisbRemarks] = useState('');
  const [disbProof, setDisbProof] = useState<File | null>(null);

  // Report form state
  const [repPeriod, setRepPeriod] = useState('');
  const [repSummary, setRepSummary] = useState('');
  const [repProgress, setRepProgress] = useState('');
  const [repChallenges, setRepChallenges] = useState('');

  const loadData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/fund-handling`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (json?.success) {
        setData(json);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function submitAction(fd: FormData) {
    setFormError('');
    setSubmitting(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/fund-handling`, {
        method: 'POST',
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFormError(json.error || 'Action failed.');
        setSubmitting(false);
        return;
      }
      setModalMode(null);
      setSubmitting(false);
      await loadData();
    } catch {
      setFormError('Network error.');
      setSubmitting(false);
    }
  }

  async function handleAdminReviewRequest(reqId: number, status: string, amount: number) {
    const fd = new FormData();
    fd.append('action', 'review_request');
    fd.append('request_id', String(reqId));
    fd.append('status', status);
    fd.append('approved_amount', String(amount));
    await submitAction(fd);
  }

  async function handleAdminVerifyExpense(expId: number, status: string) {
    const fd = new FormData();
    fd.append('action', 'verify_expense');
    fd.append('expense_id', String(expId));
    fd.append('status', status);
    await submitAction(fd);
  }

  const hasRealRecords =
    Boolean(data) &&
    ((data?.requests?.length || 0) > 0 ||
      (data?.disbursements?.length || 0) > 0 ||
      (data?.expenses?.length || 0) > 0 ||
      (data?.utilization_reports?.length || 0) > 0 ||
      (data?.timeline?.length || 0) > 0);
  const viewData = hasRealRecords && data ? data : DEMO_FUND_DATA;
  const summary: FundSummary = viewData.summary;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Action Bar */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            setFormError('');
            setModalMode('request');
          }}
          style={primaryBtnStyle}
        >
          + Request Funding
        </button>
        <button
          type="button"
          onClick={() => {
            setFormError('');
            setModalMode('expense');
          }}
          style={secondaryBtnStyle}
        >
          + Add Expense
        </button>
        <button
          type="button"
          onClick={() => {
            setFormError('');
            setModalMode('report');
          }}
          style={secondaryBtnStyle}
        >
          + Utilization Report
        </button>
        {isAdminUser && (
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setModalMode('disbursement');
            }}
            style={secondaryBtnStyle}
          >
            + Record Disbursement
          </button>
        )}
      </div>

      {loading && !data && (
        <div style={{ padding: '12px', textAlign: 'center', fontSize: '12.5px', color: '#64748B' }}>
          Loading funding records...
        </div>
      )}

      {/* Utilization Progress */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
          <span>Funding Utilization Progress</span>
          <span>{summary.utilization_percent}% Verified</span>
        </div>
        <div style={{ height: '8px', borderRadius: '999px', background: '#E2E8F0', overflow: 'hidden' }}>
          <div
            style={{
              width: `${summary.utilization_percent}%`,
              height: '100%',
              background: '#7B1113',
              borderRadius: '999px',
              transition: 'width 0.25s ease',
            }}
          />
        </div>
      </div>

      {/* Separate Bifurcation Cards (Matching CRM .sheet-info-card / .details-section-card) */}
      {/* 1. Funding Requests Card */}
      <div style={sectionCardStyle}>
        <div style={sectionHeaderStyle}>
          <span style={sectionTitleStyle}>Funding Requests</span>
          <span style={countPillStyle}>{viewData.requests.length}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {viewData.requests.map((r) => (
            <div key={`req_${String(r.id)}`} style={itemSubCardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{String(r.title || '')}</div>
                <span style={badgeStyle}>{String(r.status || 'Submitted')}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>{String(r.purpose || '')}</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#7B1113', marginTop: '6px' }}>
                Requested: {fmtInr(r.requested_amount)}
                {Number(r.approved_amount || 0) > 0 && ` • Approved: ${fmtInr(r.approved_amount)}`}
              </div>
              {r.reviewer_remarks ? (
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
                  Remarks: {String(r.reviewer_remarks)}
                </div>
              ) : null}
              {hasRealRecords && isAdminUser && String(r.status || '') === 'Submitted' && (
                <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                  <button type="button" onClick={() => handleAdminReviewRequest(Number(r.id), 'Approved', Number(r.requested_amount || 0))} style={{ ...primaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>Approve</button>
                  <button type="button" onClick={() => handleAdminReviewRequest(Number(r.id), 'Rejected', 0)} style={{ ...secondaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Disbursements Card */}
      <div style={sectionCardStyle}>
        <div style={sectionHeaderStyle}>
          <span style={sectionTitleStyle}>Disbursements</span>
          <span style={countPillStyle}>{viewData.disbursements.length}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {viewData.disbursements.map((d) => (
            <div key={`disb_${String(d.id)}`} style={itemSubCardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1D4ED8' }}>{fmtInr(d.disbursed_amount)}</div>
                <span style={{ ...badgeStyle, color: '#1D4ED8', background: '#EFF6FF', borderColor: '#BFDBFE' }}>{String(d.payment_method || 'Bank Transfer')}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                UTR / Txn ID: <strong>{String(d.transaction_id || '—')}</strong> • {String(d.transfer_date || '').slice(0, 10) || 'Recent'}
              </div>
              {d.proof_name ? (
                <div style={{ marginTop: '6px' }}>
                  <a href={`/api/projects/${projectId}/fund-handling/documents/${d.id}?source=disbursement`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '11.5px', fontWeight: 700, color: '#7B1113', textDecoration: 'underline' }}>
                    View Payment Proof ({String(d.proof_name)})
                  </a>
                </div>
              ) : null}
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Recorded by {String(d.recorded_by_name || 'IIBC Finance')}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Expenses & Utilization Card */}
      <div style={sectionCardStyle}>
        <div style={sectionHeaderStyle}>
          <span style={sectionTitleStyle}>Expenses &amp; Utilization</span>
          <span style={countPillStyle}>{viewData.expenses.length}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {viewData.expenses.map((e) => {
            const isVer = String(e.status || '') === 'Verified';
            const isRej = String(e.status || '') === 'Rejected';
            return (
              <div key={`exp_${String(e.id)}`} style={itemSubCardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{String(e.title || '')}</div>
                  <span style={{
                    ...badgeStyle,
                    color: isVer ? '#047857' : isRej ? '#DC2626' : '#B45309',
                    background: isVer ? '#ECFDF5' : isRej ? '#FEF2F2' : '#FFFBEB',
                    borderColor: isVer ? '#A7F3D0' : isRej ? '#FECACA' : '#FDE68A',
                  }}>{String(e.status || 'Submitted')}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                  {String(e.category || '')} • Vendor: {String(e.vendor_name || '')} • <strong>{fmtInr(e.amount)}</strong>
                </div>
                {hasRealRecords && isAdminUser && String(e.status || '') === 'Submitted' && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <button type="button" onClick={() => handleAdminVerifyExpense(Number(e.id), 'Verified')} style={{ ...primaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>Verify</button>
                    <button type="button" onClick={() => handleAdminVerifyExpense(Number(e.id), 'Rejected')} style={{ ...secondaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>Reject</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Activity Timeline Card */}
      <div style={sectionCardStyle}>
        <div style={sectionHeaderStyle}>
          <span style={sectionTitleStyle}>Activity Timeline</span>
          <span style={countPillStyle}>{viewData.timeline.length}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {viewData.timeline.map((t) => (
            <div key={`log_${String(t.id)}`} style={itemSubCardStyle}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{String(t.action || '')}</div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{String(t.details || '')}</div>
              <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>By {String(t.actor_name || 'System')}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal / Bottom-Sheet for Actions (Portaled to document.body) */}
      {modalMode && typeof document !== 'undefined' && createPortal(
        <>
          <style>{`
            .fh-modal-overlay {
              position: fixed;
              inset: 0;
              background: rgba(15, 23, 42, 0.52);
              backdrop-filter: blur(3px);
              z-index: 20000;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 14px;
            }
            .fh-modal-sheet {
              width: 100%;
              max-width: 480px;
              max-height: 88vh;
              overflow-y: auto;
              background: #FFFFFF;
              border-radius: 16px;
              border: 1px solid #E2E8F0;
              padding: 16px;
              box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
            }
            .fh-drag-handle { display: none; }
            @media (max-width: 640px) {
              .fh-modal-overlay {
                align-items: flex-end;
                padding: 0;
              }
              .fh-modal-sheet {
                max-width: 100%;
                max-height: 90vh;
                border-bottom-left-radius: 0;
                border-bottom-right-radius: 0;
                border-top-left-radius: 20px;
                border-top-right-radius: 20px;
                padding: 10px 16px 22px;
              }
              .fh-drag-handle {
                display: block;
                width: 38px;
                height: 4px;
                border-radius: 999px;
                background: #CBD5E1;
                margin: 0 auto 10px;
              }
            }
          `}</style>
          <div className="fh-modal-overlay" onClick={() => setModalMode(null)}>
            <div className="fh-modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="fh-drag-handle"></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#0F172A' }}>
                {modalMode === 'request'
                  ? `Request Funding${projectTitle ? ` — ${projectTitle}` : ''}`
                  : modalMode === 'expense'
                    ? 'Add Expense'
                    : modalMode === 'disbursement'
                      ? 'Record Disbursement'
                      : 'Submit Utilization Report'}
              </h3>
              <button type="button" onClick={() => setModalMode(null)} style={{ border: 'none', background: '#F1F5F9', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', fontWeight: 800 }}>
                ×
              </button>
            </div>

            {formError && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', borderRadius: '8px', padding: '8px 10px', fontSize: '12px', fontWeight: 600, marginBottom: '10px' }}>
                {formError}
              </div>
            )}

            {modalMode === 'request' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData();
                  fd.append('action', 'create_request');
                  fd.append('title', reqTitle);
                  fd.append('requested_amount', reqAmount);
                  fd.append('purpose', reqPurpose);
                  fd.append('justification', reqJustification);
                  fd.append('expected_outcomes', reqOutcomes);
                  fd.append('expense_breakdown', reqBreakdown);
                  fd.append('expected_utilization_date', reqDate);
                  fd.append('remarks', reqRemarks);
                  if (reqLetter) fd.append('request_letter', reqLetter);
                  if (reqQuotation) fd.append('quotation_doc', reqQuotation);
                  submitAction(fd);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <input type="text" required placeholder="Funding Request Title *" value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} style={inputStyle} />
                <input type="number" min={1} step="any" required placeholder="Requested Amount (INR) *" value={reqAmount} onChange={(e) => setReqAmount(e.target.value)} style={inputStyle} />
                <input type="text" required placeholder="Funding Purpose *" value={reqPurpose} onChange={(e) => setReqPurpose(e.target.value)} style={inputStyle} />
                <textarea rows={2} placeholder="Detailed Justification" value={reqJustification} onChange={(e) => setReqJustification(e.target.value)} style={inputStyle} />
                <textarea rows={2} placeholder="Proposed Expense Breakdown" value={reqBreakdown} onChange={(e) => setReqBreakdown(e.target.value)} style={inputStyle} />
                <input type="text" placeholder="Expected Outcomes" value={reqOutcomes} onChange={(e) => setReqOutcomes(e.target.value)} style={inputStyle} />
                <input type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} style={inputStyle} />
                <input type="text" placeholder="Additional Remarks" value={reqRemarks} onChange={(e) => setReqRemarks(e.target.value)} style={inputStyle} />
                <DropzoneUpload
                  label="Official Funding Request Letter (PDF/JPG/PNG)"
                  required
                  file={reqLetter}
                  onSelect={setReqLetter}
                />
                <DropzoneUpload
                  label="Vendor Quotation / Cost Estimate (Optional)"
                  file={reqQuotation}
                  onSelect={setReqQuotation}
                />
                <button type="submit" disabled={submitting} style={primaryBtnStyle}>
                  {submitting ? 'Submitting...' : 'Submit Funding Request'}
                </button>
              </form>
            )}

            {modalMode === 'expense' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData();
                  fd.append('action', 'create_expense');
                  fd.append('title', expTitle);
                  fd.append('category', expCategory);
                  fd.append('amount', expAmount);
                  fd.append('purchase_date', expDate);
                  fd.append('vendor_name', expVendor);
                  fd.append('invoice_number', expInvoiceNo);
                  fd.append('payment_method', expMethod);
                  fd.append('transaction_id', expTxnId);
                  fd.append('description', expDesc);
                  if (expDisbId) fd.append('disbursement_id', expDisbId);
                  if (expDoc) fd.append('expense_doc', expDoc);
                  submitAction(fd);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <input type="text" required placeholder="Expense Title *" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} style={inputStyle} />
                <select value={expCategory} onChange={(e) => setExpCategory(e.target.value)} style={inputStyle}>
                  {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" min={1} step="any" required placeholder="Amount (INR) *" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} style={inputStyle} />
                <input type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} style={inputStyle} />
                <input type="text" required placeholder="Vendor / Supplier Name *" value={expVendor} onChange={(e) => setExpVendor(e.target.value)} style={inputStyle} />
                <input type="text" placeholder="Invoice Number" value={expInvoiceNo} onChange={(e) => setExpInvoiceNo(e.target.value)} style={inputStyle} />
                <select value={expMethod} onChange={(e) => setExpMethod(e.target.value)} style={inputStyle}>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                </select>
                <input type="text" placeholder="Transaction ID / UTR" value={expTxnId} onChange={(e) => setExpTxnId(e.target.value)} style={inputStyle} />
                <textarea rows={2} placeholder="Description / Purpose" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} style={inputStyle} />
                {(data?.disbursements || []).length > 0 && (
                  <select value={expDisbId} onChange={(e) => setExpDisbId(e.target.value)} style={inputStyle}>
                    <option value="">Related Disbursement (Optional)</option>
                    {(data?.disbursements || []).map((d) => (
                      <option key={String(d.id)} value={String(d.id)}>
                        #{String(d.id)} — {fmtInr(d.disbursed_amount)} ({String(d.transaction_id || '')})
                      </option>
                    ))}
                  </select>
                )}
                <DropzoneUpload
                  label="Supporting Document (Invoice / Receipt / Proof)"
                  required
                  file={expDoc}
                  onSelect={setExpDoc}
                />
                <button type="submit" disabled={submitting} style={primaryBtnStyle}>
                  {submitting ? 'Submitting...' : 'Submit Expense'}
                </button>
              </form>
            )}

            {modalMode === 'disbursement' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData();
                  fd.append('action', 'record_disbursement');
                  fd.append('disbursed_amount', disbAmount);
                  fd.append('transaction_id', disbTxnId);
                  fd.append('payment_method', disbMethod);
                  fd.append('recipient_details', disbRecipient);
                  fd.append('remarks', disbRemarks);
                  if (disbProof) fd.append('proof_doc', disbProof);
                  submitAction(fd);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <input type="number" min={1} step="any" required placeholder="Disbursed Amount (INR) *" value={disbAmount} onChange={(e) => setDisbAmount(e.target.value)} style={inputStyle} />
                <input type="text" required placeholder="Transaction ID / UTR *" value={disbTxnId} onChange={(e) => setDisbTxnId(e.target.value)} style={inputStyle} />
                <input type="text" placeholder="Payment Method (Bank Transfer / UPI)" value={disbMethod} onChange={(e) => setDisbMethod(e.target.value)} style={inputStyle} />
                <input type="text" placeholder="Recipient Details" value={disbRecipient} onChange={(e) => setDisbRecipient(e.target.value)} style={inputStyle} />
                <input type="text" placeholder="Remarks" value={disbRemarks} onChange={(e) => setDisbRemarks(e.target.value)} style={inputStyle} />
                <DropzoneUpload
                  label="Bank Transfer Receipt / Proof"
                  file={disbProof}
                  onSelect={setDisbProof}
                />
                <button type="submit" disabled={submitting} style={primaryBtnStyle}>
                  {submitting ? 'Saving...' : 'Record Disbursement'}
                </button>
              </form>
            )}

            {modalMode === 'report' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData();
                  fd.append('action', 'create_report');
                  fd.append('reporting_period', repPeriod);
                  fd.append('expense_summary', repSummary);
                  fd.append('progress_update', repProgress);
                  fd.append('challenges', repChallenges);
                  fd.append('total_funds_received', String(summary.total_disbursed));
                  fd.append('total_expenditure', String(summary.verified_expenses));
                  fd.append('remaining_funds', String(summary.remaining_unspent_balance));
                  submitAction(fd);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <input type="text" required placeholder="Reporting Period (e.g. Q4 2026) *" value={repPeriod} onChange={(e) => setRepPeriod(e.target.value)} style={inputStyle} />
                <textarea rows={3} required placeholder="Expense Summary *" value={repSummary} onChange={(e) => setRepSummary(e.target.value)} style={inputStyle} />
                <textarea rows={2} placeholder="Project Progress Update" value={repProgress} onChange={(e) => setRepProgress(e.target.value)} style={inputStyle} />
                <textarea rows={2} placeholder="Challenges / Remarks" value={repChallenges} onChange={(e) => setRepChallenges(e.target.value)} style={inputStyle} />
                <button type="submit" disabled={submitting} style={primaryBtnStyle}>
                  {submitting ? 'Submitting...' : 'Submit Utilization Report'}
                </button>
              </form>
            )}
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

const primaryBtnStyle: React.CSSProperties = {
  background: '#7B1113',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '8px',
  padding: '6px 10px',
  fontSize: '11px',
  fontWeight: 700,
  cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  background: '#FFFFFF',
  color: '#0F172A',
  border: '1px solid #CBD5E1',
  borderRadius: '8px',
  padding: '6px 10px',
  fontSize: '11px',
  fontWeight: 700,
  cursor: 'pointer',
};

const cardBoxStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '11px',
  padding: '9px 11px',
};

const badgeStyle: React.CSSProperties = {
  fontSize: '9.5px',
  fontWeight: 700,
  color: '#7B1113',
  background: '#FDF2F2',
  border: '1px solid #FECDD3',
  padding: '2px 7px',
  borderRadius: '999px',
  whiteSpace: 'nowrap',
};

const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '16px',
  color: '#94A3B8',
  fontSize: '11.5px',
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '11px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  border: '1px solid #CBD5E1',
  borderRadius: '9px',
  padding: '7px 10px',
  fontSize: '12px',
  color: '#0F172A',
};

const labelSmallStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '4px',
};

const sectionCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '12px',
  padding: '10px 12px',
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '8px',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '11.5px',
  fontWeight: 800,
  color: '#0F172A',
};

const countPillStyle: React.CSSProperties = {
  fontSize: '10px',
  fontWeight: 700,
  color: '#64748B',
  background: '#F1F5F9',
  border: '1px solid #E2E8F0',
  borderRadius: '999px',
  padding: '1px 7px',
};

const itemSubCardStyle: React.CSSProperties = {
  background: '#F8FAFC',
  border: '1px solid #E2E8F0',
  borderRadius: '9px',
  padding: '8px 10px',
  fontSize: '11px',
};
