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

const PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Card', 'Cash'];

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
  utilization_reports: [],
  timeline: [],
};

function CustomSelect({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select',
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const selectedLabel = options.find((o) => o.value === value)?.label || placeholder;

  return (
    <div style={{ position: 'relative' }}>
      <label style={labelSmallStyle}>{label}</label>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        style={{
          ...inputStyle,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#FFFFFF',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ color: value ? '#0F172A' : '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedLabel}
        </span>
        <span style={{ fontSize: '11px', color: '#64748B', marginLeft: '8px' }}>▾</span>
      </button>
      {open && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 'calc(100% + 4px)',
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '10px',
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
            maxHeight: '190px',
            overflowY: 'auto',
            zIndex: 50,
            padding: '4px',
          }}
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '7px 10px',
                borderRadius: '7px',
                border: 'none',
                background: opt.value === value ? '#FDF2F2' : 'transparent',
                color: opt.value === value ? '#7B1113' : '#0F172A',
                fontSize: '12px',
                fontWeight: opt.value === value ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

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
            padding: '9px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            border: '1.5px dashed #CBD5E1',
            borderRadius: '11px',
            background: '#F8FAFC',
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0, flex: 1 }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>Upload Document</div>
              <div style={{ fontSize: '10.5px', color: '#64748B' }}>{hint}</div>
            </div>
          </div>
          <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#7B1113', background: '#FDF2F2', border: '1px solid #FECDD3', padding: '4px 9px', borderRadius: '7px', flexShrink: 0 }}>
            Browse
          </span>
        </div>
      ) : (
        <div style={{ padding: '8px 11px', border: '1px solid #E2E8F0', borderRadius: '11px', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {file.name}
          </div>
          <button
            type="button"
            onClick={() => {
              onSelect(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
            style={{ width: '24px', height: '24px', borderRadius: '6px', background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECDD3', fontSize: '14px', cursor: 'pointer', flexShrink: 0 }}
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
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<
    null | 'request' | 'expense' | 'disbursement' | 'report'
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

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

  const [disbAmount, setDisbAmount] = useState('');
  const [disbTxnId, setDisbTxnId] = useState('');
  const [disbMethod, setDisbMethod] = useState('Bank Transfer');
  const [disbRecipient, setDisbRecipient] = useState('');
  const [disbRemarks, setDisbRemarks] = useState('');
  const [disbProof, setDisbProof] = useState<File | null>(null);

  const [repPeriod, setRepPeriod] = useState('');
  const [repSummary, setRepSummary] = useState('');
  const [repProgress, setRepProgress] = useState('');
  const [repChallenges, setRepChallenges] = useState('');

  const loadData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/fund-handling`, { cache: 'no-store' });
      const json = await res.json();
      if (json?.success) setData(json);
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
      const res = await fetch(`/api/projects/${projectId}/fund-handling`, { method: 'POST', body: fd });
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
      (data?.utilization_reports?.length || 0) > 0);
  const viewData = hasRealRecords && data ? data : DEMO_FUND_DATA;
  const summary = viewData.summary;

  const entries: Array<{
    key: string;
    summaryLine: string;
    details: React.ReactNode;
  }> = [
    ...viewData.disbursements.map((d) => ({
      key: `disb_${String(d.id)}`,
      summaryLine: `Disbursed ${fmtInr(d.disbursed_amount)} on ${String(d.transfer_date || '').slice(0, 10) || 'Recent'}`,
      details: (
        <div style={detailBodyStyle}>
          <div><strong>Method:</strong> {String(d.payment_method || 'Bank Transfer')}</div>
          <div><strong>UTR / Txn ID:</strong> {String(d.transaction_id || '—')}</div>
          <div><strong>Recorded by:</strong> {String(d.recorded_by_name || 'IIBC Finance')}</div>
          {d.remarks ? <div><strong>Remarks:</strong> {String(d.remarks)}</div> : null}
          {d.proof_name ? (
            <a href={`/api/projects/${projectId}/fund-handling/documents/${d.id}?source=disbursement`} target="_blank" rel="noopener noreferrer" style={{ color: '#7B1113', fontWeight: 700, textDecoration: 'underline' }}>
              View Payment Proof ({String(d.proof_name)})
            </a>
          ) : null}
        </div>
      ),
    })),
    ...viewData.requests.map((r) => ({
      key: `req_${String(r.id)}`,
      summaryLine: `${String(r.status || 'Submitted')} ${fmtInr(r.requested_amount)} — ${String(r.title || '')}`,
      details: (
        <div style={detailBodyStyle}>
          <div><strong>Purpose:</strong> {String(r.purpose || '—')}</div>
          {Number(r.approved_amount || 0) > 0 && <div><strong>Approved:</strong> {fmtInr(r.approved_amount)}</div>}
          {r.reviewer_remarks ? <div><strong>Remarks:</strong> {String(r.reviewer_remarks)}</div> : null}
          {hasRealRecords && isAdminUser && String(r.status || '') === 'Submitted' && (
            <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
              <button type="button" onClick={() => handleAdminReviewRequest(Number(r.id), 'Approved', Number(r.requested_amount || 0))} style={primaryBtnStyle}>Approve</button>
              <button type="button" onClick={() => handleAdminReviewRequest(Number(r.id), 'Rejected', 0)} style={secondaryBtnStyle}>Reject</button>
            </div>
          )}
        </div>
      ),
    })),
    ...viewData.expenses.map((e) => ({
      key: `exp_${String(e.id)}`,
      summaryLine: `Expense ${String(e.status || 'Submitted')}: ${fmtInr(e.amount)} — ${String(e.title || '')}`,
      details: (
        <div style={detailBodyStyle}>
          <div><strong>Category:</strong> {String(e.category || '—')}</div>
          <div><strong>Vendor:</strong> {String(e.vendor_name || '—')}</div>
          {e.description ? <div><strong>Notes:</strong> {String(e.description)}</div> : null}
          {hasRealRecords && isAdminUser && String(e.status || '') === 'Submitted' && (
            <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
              <button type="button" onClick={() => handleAdminVerifyExpense(Number(e.id), 'Verified')} style={primaryBtnStyle}>Verify</button>
              <button type="button" onClick={() => handleAdminVerifyExpense(Number(e.id), 'Rejected')} style={secondaryBtnStyle}>Reject</button>
            </div>
          )}
        </div>
      ),
    })),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Action Bar */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <button type="button" onClick={() => { setFormError(''); setModalMode('request'); }} style={primaryBtnStyle}>
          + Request Funding
        </button>
        <button type="button" onClick={() => { setFormError(''); setModalMode('expense'); }} style={secondaryBtnStyle}>
          + Add Expense
        </button>
        <button type="button" onClick={() => { setFormError(''); setModalMode('report'); }} style={secondaryBtnStyle}>
          + Utilization Report
        </button>
        {isAdminUser && (
          <button type="button" onClick={() => { setFormError(''); setModalMode('disbursement'); }} style={secondaryBtnStyle}>
            + Record Disbursement
          </button>
        )}
      </div>

      {loading && !data && (
        <div style={{ padding: '10px', textAlign: 'center', fontSize: '11.5px', color: '#64748B' }}>
          Loading funding records...
        </div>
      )}

      {/* Clean One-Line Summary List + Expand on Click */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {entries.map((entry) => {
          const isOpen = expandedKey === entry.key;
          return (
            <div key={entry.key} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden' }}>
              <button
                type="button"
                onClick={() => setExpandedKey(isOpen ? null : entry.key)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '9px 12px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0F172A',
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {entry.summaryLine}
                </span>
                <span style={{ fontSize: '11px', color: '#64748B', flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }}>
                  ▾
                </span>
              </button>
              {isOpen && (
                <div style={{ padding: '0 12px 10px', borderTop: '1px solid #F1F5F9', paddingTop: '8px' }}>
                  {entry.details}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Portaled Modal / Mobile Bottom-Sheet */}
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
              .fh-modal-overlay { align-items: flex-end; padding: 0; }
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
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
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
                <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', borderRadius: '8px', padding: '8px 10px', fontSize: '11.5px', fontWeight: 600, marginBottom: '10px' }}>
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
                  <div>
                    <label style={labelSmallStyle}>Funding Request Title <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="e.g. Seed Grant for Hardware Prototype" value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Requested Amount (INR) <span style={{ color: '#DC2626' }}>*</span></label>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: '9px', overflow: 'hidden', background: '#FFFFFF' }}>
                      <span style={{ padding: '7px 10px', background: '#F8FAFC', borderRight: '1px solid #E2E8F0', fontSize: '12px', fontWeight: 700, color: '#475569' }}>₹</span>
                      <input type="number" min={1} step="any" required placeholder="25000" value={reqAmount} onChange={(e) => setReqAmount(e.target.value)} style={{ ...inputStyle, border: 'none', borderRadius: 0 }} />
                    </div>
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Funding Purpose <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="e.g. Prototype components & cloud credits" value={reqPurpose} onChange={(e) => setReqPurpose(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Detailed Justification</label>
                    <textarea rows={2} placeholder="Why this funding is required..." value={reqJustification} onChange={(e) => setReqJustification(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Proposed Expense Breakdown</label>
                    <textarea rows={2} placeholder="Itemized cost breakdown..." value={reqBreakdown} onChange={(e) => setReqBreakdown(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Expected Outcomes</label>
                    <input type="text" placeholder="Deliverables / milestones expected" value={reqOutcomes} onChange={(e) => setReqOutcomes(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Expected Utilization Date</label>
                    <input type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Additional Remarks</label>
                    <input type="text" placeholder="Any optional remarks" value={reqRemarks} onChange={(e) => setReqRemarks(e.target.value)} style={inputStyle} />
                  </div>
                  <DropzoneUpload label="Official Funding Request Letter (PDF/JPG/PNG)" required file={reqLetter} onSelect={setReqLetter} />
                  <DropzoneUpload label="Vendor Quotation / Cost Estimate (Optional)" file={reqQuotation} onSelect={setReqQuotation} />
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
                  <div>
                    <label style={labelSmallStyle}>Expense Title <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="e.g. Cloud Hosting / Sensor Kit" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} style={inputStyle} />
                  </div>
                  <CustomSelect
                    label="Expense Category *"
                    value={expCategory}
                    options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))}
                    onChange={setExpCategory}
                  />
                  <div>
                    <label style={labelSmallStyle}>Amount (INR) <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="number" min={1} step="any" required placeholder="4200" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Purchase Date</label>
                    <input type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Vendor / Supplier Name <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="e.g. Robu.in / Vercel" value={expVendor} onChange={(e) => setExpVendor(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Invoice Number</label>
                    <input type="text" placeholder="e.g. INV-2026-041" value={expInvoiceNo} onChange={(e) => setExpInvoiceNo(e.target.value)} style={inputStyle} />
                  </div>
                  <CustomSelect
                    label="Payment Method"
                    value={expMethod}
                    options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                    onChange={setExpMethod}
                  />
                  <div>
                    <label style={labelSmallStyle}>Transaction ID / UTR</label>
                    <input type="text" placeholder="UPI Ref / UTR" value={expTxnId} onChange={(e) => setExpTxnId(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Description / Purpose</label>
                    <textarea rows={2} placeholder="What was purchased..." value={expDesc} onChange={(e) => setExpDesc(e.target.value)} style={inputStyle} />
                  </div>
                  {(data?.disbursements || []).length > 0 && (
                    <CustomSelect
                      label="Related Disbursement (Optional)"
                      value={expDisbId}
                      options={[
                        { value: '', label: 'None' },
                        ...(data?.disbursements || []).map((d) => ({
                          value: String(d.id),
                          label: `#${String(d.id)} — ${fmtInr(d.disbursed_amount)} (${String(d.transaction_id || '')})`,
                        })),
                      ]}
                      onChange={setExpDisbId}
                    />
                  )}
                  <DropzoneUpload label="Supporting Document (Invoice / Receipt / Proof)" required file={expDoc} onSelect={setExpDoc} />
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
                  <DropzoneUpload label="Bank Transfer Receipt / Proof" file={disbProof} onSelect={setDisbProof} />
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

const detailBodyStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  fontSize: '11.5px',
  color: '#475569',
};
