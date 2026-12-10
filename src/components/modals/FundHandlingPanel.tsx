'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const fundHandlingCache = new Map<number, FundHandlingData>();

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

function formatFriendlyStatus(raw: unknown): { label: string; color: string; bg: string; border: string } {
  const s = String(raw || 'Pending').trim();
  const low = s.toLowerCase();
  if (low === 'approved' || low === 'verified' || low === 'received') {
    return { label: s, color: '#047857', bg: '#ECFDF5', border: '#A7F3D0' };
  }
  if (low === 'rejected' || low === 'cancelled') {
    return { label: s, color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' };
  }
  if (low === 'submitted' || low === 'under review' || low === 'under verification') {
    return { label: 'Pending', color: '#B45309', bg: '#FFFBEB', border: '#FDE68A' };
  }
  return { label: s, color: '#B45309', bg: '#FFFBEB', border: '#FDE68A' };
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
      title: 'Prototype Hardware & Cloud Credits',
      purpose: 'GPU compute credits and IoT sensor modules',
      requested_amount: 50000,
      approved_amount: 50000,
      status: 'Approved',
      reviewer_remarks: 'Approved for Phase 1.',
    },
  ],
  disbursements: [
    {
      id: 1,
      disbursed_amount: 25000,
      transfer_date: '2026-12-01',
      transaction_id: 'UTR482910384712',
      payment_method: 'NEFT',
      recorded_by_name: 'IIBC Finance',
    },
  ],
  expenses: [
    {
      id: 1,
      title: 'NVIDIA Jetson Orin Nano Kit',
      category: 'Equipment & Hardware',
      vendor_name: 'Robu.in',
      purchase_date: '2026-12-03',
      amount: 12500,
      status: 'Verified',
    },
    {
      id: 2,
      title: 'Cloud API & DB Hosting',
      category: 'Software & Subscriptions',
      vendor_name: 'Vercel / Neon',
      purchase_date: '2026-12-05',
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
  hint = 'PDF, JPG, or PNG • Max 10 MB',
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
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#FDF2F2', border: '1px solid #FECDD3', color: '#7B1113', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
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
  const [activeProjectId, setActiveProjectId] = useState<number>(projectId || 0);
  const [activeProjectTitle, setActiveProjectTitle] = useState<string | undefined>(projectTitle);

  useEffect(() => {
    if (projectId) {
      setActiveProjectId(projectId);
    }
    if (projectTitle) {
      setActiveProjectTitle(projectTitle);
    }
  }, [projectId, projectTitle]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as { currentProject?: { id?: number; title?: string } };
    if (!projectId && win.currentProject?.id) {
      setActiveProjectId(Number(win.currentProject.id));
      if (win.currentProject.title) setActiveProjectTitle(win.currentProject.title);
    }
    const onActiveProjectChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id?: number; title?: string }>).detail;
      if (detail?.id) {
        setActiveProjectId(Number(detail.id));
        setActiveProjectTitle(detail.title || '');
        setExpandedKey(null);
      }
    };
    window.addEventListener('iibc:active-project-changed', onActiveProjectChanged);
    return () => {
      window.removeEventListener('iibc:active-project-changed', onActiveProjectChanged);
    };
  }, [projectId]);

  const [data, setData] = useState<FundHandlingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<
    null | 'request' | 'expense' | 'disbursement'
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Request Funds Form
  const [reqTitle, setReqTitle] = useState('');
  const [reqAmount, setReqAmount] = useState('');
  const [reqPurpose, setReqPurpose] = useState('');
  const [reqJustification, setReqJustification] = useState('');
  const [reqDate, setReqDate] = useState('');
  const [reqLetter, setReqLetter] = useState<File | null>(null);
  const [reqQuotation, setReqQuotation] = useState<File | null>(null);

  // Add Expense Form
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState('');
  const [expVendor, setExpVendor] = useState('');
  const [expInvoiceNo, setExpInvoiceNo] = useState('');
  const [expMethod, setExpMethod] = useState('UPI');
  const [expTxnId, setExpTxnId] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expDoc, setExpDoc] = useState<File | null>(null);

  // Disbursement Form (Admin only)
  const [disbAmount, setDisbAmount] = useState('');
  const [disbTxnId, setDisbTxnId] = useState('');
  const [disbMethod, setDisbMethod] = useState('Bank Transfer');
  const [disbRemarks, setDisbRemarks] = useState('');
  const [disbProof, setDisbProof] = useState<File | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [isTabActive, setIsTabActive] = useState(false);

  useEffect(() => {
    const pane = rootRef.current?.closest('.tab-pane, .dt-tab-pane');
    if (!pane) {
      setIsTabActive(true);
      return;
    }
    const syncActive = () => {
      setIsTabActive(pane.classList.contains('active'));
    };
    syncActive();
    const obs = new MutationObserver(syncActive);
    obs.observe(pane, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => obs.disconnect();
  }, []);

  const loadData = useCallback(
    async (force = false) => {
      if (!activeProjectId || !isTabActive) return;
      const cached = fundHandlingCache.get(activeProjectId);
      if (cached && !force) {
        setData(cached);
        return;
      }
      setLoading(!cached);
      try {
        const res = await fetch(`/api/projects/${activeProjectId}/fund-handling`, { cache: 'no-store' });
        const json = await res.json();
        if (json?.success) {
          fundHandlingCache.set(activeProjectId, json);
          setData(json);
        }
      } catch {
        // silent fallback
      } finally {
        setLoading(false);
      }
    },
    [activeProjectId, isTabActive]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function submitAction(fd: FormData) {
    setFormError('');
    setSubmitting(true);
    try {
      const res = await fetch(`/api/projects/${activeProjectId}/fund-handling`, { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFormError(json.error || 'Could not save entry. Please check your inputs.');
        setSubmitting(false);
        return;
      }
      setModalMode(null);
      setSubmitting(false);
      fundHandlingCache.delete(activeProjectId);
      loadData(true);
      await loadData();
    } catch {
      setFormError('Network error. Please try again.');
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
      (data?.expenses?.length || 0) > 0);
  const activeData = hasRealRecords && data ? data : DEMO_FUND_DATA;

  const summary: FundSummary = activeData.summary;

  const allocatedAmount = summary.total_disbursed > 0 ? summary.total_disbursed : summary.total_approved;
  const spentAmount = summary.verified_expenses + summary.pending_verification;
  const remainingAmount = summary.remaining_unspent_balance;

  const requests = activeData.requests || [];
  const disbursements = activeData.disbursements || [];
  const expenses = activeData.expenses || [];

  // Unified chronological transaction history (Disbursements + Expenses)
  const transactions = [
    ...disbursements.map((d) => ({
      key: `tx_in_${String(d.id)}`,
      isCredit: true,
      date: String(d.transfer_date || d.created_at || '').slice(0, 10) || 'Recent',
      title: 'Funds Received',
      subtitle: `${String(d.payment_method || 'Bank Transfer')} • UTR: ${String(d.transaction_id || '—')}`,
      amount: Number(d.disbursed_amount || 0),
      status: 'Received',
      proofUrl: d.proof_name ? `/api/projects/${activeProjectId}/fund-handling/documents/${d.id}?source=disbursement` : null,
      proofName: d.proof_name ? String(d.proof_name) : null,
      remarks: d.remarks ? String(d.remarks) : null,
      rawId: Number(d.id),
      kind: 'disbursement' as const,
    })),
    ...expenses.map((e) => ({
      key: `tx_out_${String(e.id)}`,
      isCredit: false,
      date: String(e.purchase_date || e.created_at || '').slice(0, 10) || 'Recent',
      title: String(e.title || 'Expense'),
      subtitle: `${String(e.category || 'Expense')} • ${String(e.vendor_name || 'Vendor')}`,
      amount: Number(e.amount || 0),
      status: String(e.status || 'Submitted'),
      proofUrl: null as string | null,
      proofName: null as string | null,
      remarks: e.reviewer_remarks ? String(e.reviewer_remarks) : e.description ? String(e.description) : null,
      rawId: Number(e.id),
      kind: 'expense' as const,
    })),
  ];

  // Attach expense document link if available
  const docs = data?.documents || [];
  for (const tx of transactions) {
    if (tx.kind === 'expense') {
      const match = docs.find((d) => d.source === 'expense' && Number(d.expense_id) === tx.rawId);
      if (match) {
        tx.proofUrl = String(match.download_url || '');
        tx.proofName = String(match.original_name || 'Receipt');
      }
    }
  }

  return (
    <div ref={rootRef} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* 1. Compact 3-Metric Balance Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '8px',
        }}
      >
        <div style={statCardStyle}>
          <div style={statLabelStyle}>Allocated Funds</div>
          <div style={{ ...statValueStyle, color: '#0F172A' }}>{fmtInr(allocatedAmount)}</div>
        </div>
        <div style={statCardStyle}>
          <div style={statLabelStyle}>Amount Spent</div>
          <div style={{ ...statValueStyle, color: '#B45309' }}>{fmtInr(spentAmount)}</div>
        </div>
        <div style={statCardStyle}>
          <div style={statLabelStyle}>Remaining Balance</div>
          <div style={{ ...statValueStyle, color: '#047857' }}>{fmtInr(remainingAmount)}</div>
        </div>
      </div>

      {/* 2. Quick Primary Actions */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            setFormError('');
            setModalMode('request');
          }}
          style={primaryBtnStyle}
        >
          + Request Funds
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
        {isAdminUser && (
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setModalMode('disbursement');
            }}
            style={secondaryBtnStyle}
          >
            + Record Transfer
          </button>
        )}
      </div>

      {loading && !data && (
        <div style={{ padding: '14px', textAlign: 'center', fontSize: '12px', color: '#64748B' }}>
          Loading funding details...
        </div>
      )}

      {/* 2b. Student Funding Tracking Status (Desktop & Mobile, Student Login Only) */}
      {!isAdminUser && (() => {
        const fmtStepTime = (raw: unknown) => {
          if (!raw) return '';
          const d = new Date(String(raw));
          if (Number.isNaN(d.getTime())) return String(raw);
          return d.toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          });
        };

        const latestReq = requests[0] as Record<string, unknown> | undefined;
        const approvedReq = requests.find((r) =>
          ['approved', 'partially approved'].includes(String(r.status || '').toLowerCase())
        ) as Record<string, unknown> | undefined;
        const latestDisb = disbursements[0] as Record<string, unknown> | undefined;
        const latestExp = expenses[0] as Record<string, unknown> | undefined;
        const verifiedExps = expenses.filter(
          (e) => String(e.status || '').toLowerCase() === 'verified'
        );
        const latestVerified = verifiedExps[0] as Record<string, unknown> | undefined;

        const hasReq = requests.length > 0;
        const hasApproval = Boolean(approvedReq) || disbursements.length > 0;
        const hasDisbursed = disbursements.length > 0;
        const hasExpense = expenses.length > 0;
        const hasVerified = verifiedExps.length > 0;

        const trackingSteps = [
          {
            title: 'Fund Request Submitted',
            desc: hasReq
              ? `${String(latestReq?.title || 'Funding Request')} (${fmtInr(latestReq?.requested_amount)})`
              : 'Submit a fund request to initiate your grant',
            time: hasReq ? fmtStepTime(latestReq?.created_at) : '',
            done: hasReq,
          },
          {
            title: 'Committee Approval',
            desc: hasApproval
              ? `Approved ${fmtInr(approvedReq?.approved_amount || allocatedAmount)} by IIBC`
              : hasReq
                ? 'Your funding request is under review'
                : 'Awaiting fund request submission',
            time: hasApproval
              ? fmtStepTime(approvedReq?.reviewed_at || approvedReq?.created_at || latestDisb?.created_at)
              : '',
            done: hasApproval,
          },
          {
            title: 'Funds Disbursed',
            desc: hasDisbursed
              ? `${fmtInr(allocatedAmount)} transferred via ${String(latestDisb?.payment_method || 'Bank Transfer')}`
              : 'Funds will be transferred after approval',
            time: hasDisbursed ? fmtStepTime(latestDisb?.transfer_date || latestDisb?.created_at) : '',
            done: hasDisbursed,
          },
          {
            title: 'Expenses & Bills Submitted',
            desc: hasExpense
              ? `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'} (${fmtInr(spentAmount)}) recorded`
              : 'Add expenses and upload invoices as you spend',
            time: hasExpense ? fmtStepTime(latestExp?.created_at || latestExp?.purchase_date) : '',
            done: hasExpense,
          },
          {
            title: 'Utilization Verified',
            desc: hasVerified
              ? `${verifiedExps.length} ${verifiedExps.length === 1 ? 'bill' : 'bills'} verified by IIBC Finance`
              : 'Finance verification of submitted bills',
            time: hasVerified
              ? fmtStepTime(latestVerified?.verified_at || latestVerified?.created_at)
              : '',
            done: hasVerified,
          },
        ];

        return (
          <div style={sectionBoxStyle}>
            <div style={sectionHeaderStyle}>
              <span>Tracking Status</span>
              <span style={countPillStyle}>
                {trackingSteps.filter((s) => s.done).length}/{trackingSteps.length}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {trackingSteps.map((step, idx) => {
                const isLast = idx === trackingSteps.length - 1;
                return (
                  <div
                    key={step.title}
                    style={{
                      display: 'flex',
                      alignItems: 'stretch',
                      gap: '12px',
                    }}
                  >
                    {/* Left Vertical Stepper Indicator */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        width: '22px',
                        flexShrink: 0,
                      }}
                    >
                      {step.done ? (
                        <div
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: '#16A34A',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      ) : (
                        <div
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: '#FFFFFF',
                            border: '1.8px solid #CBD5E1',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      {!isLast && (
                        <div
                          style={{
                            width: '0px',
                            flex: 1,
                            minHeight: '22px',
                            borderLeft: `1.8px dashed ${step.done ? '#86EFAC' : '#CBD5E1'}`,
                            margin: '3px 0',
                          }}
                        />
                      )}
                    </div>

                    {/* Right Step Copy */}
                    <div style={{ flex: 1, minWidth: 0, paddingBottom: isLast ? '2px' : '14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', lineHeight: 1.25 }}>
                        {step.title}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', lineHeight: 1.35 }}>
                        {step.desc}
                      </div>
                      {step.time && (
                        <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '2px', fontWeight: 500 }}>
                          {step.time}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* 3. Fund Requests */}
      <div style={sectionBoxStyle}>
        <div style={sectionHeaderStyle}>
          <span>Fund Requests</span>
          <span style={countPillStyle}>{requests.length}</span>
        </div>

        {requests.length === 0 ? (
          <div style={emptyTextStyle}>No fund requests yet. Tap &ldquo;+ Request Funds&rdquo; to apply.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {requests.map((r) => {
              const key = `req_${String(r.id)}`;
              const isOpen = expandedKey === key;
              const st = formatFriendlyStatus(r.status);
              const reqDoc = docs.find((d) => d.source === 'request' && Number(d.request_id) === Number(r.id));
              return (
                <div key={key} style={rowCardStyle}>
                  <button
                    type="button"
                    onClick={() => setExpandedKey(isOpen ? null : key)}
                    style={rowBtnStyle}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {String(r.title || 'Funding Request')}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        Requested {fmtInr(r.requested_amount)}
                        {Number(r.approved_amount || 0) > 0 && ` • Approved ${fmtInr(r.approved_amount)}`}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <span style={{ ...pillStyle, color: st.color, background: st.bg, borderColor: st.border }}>
                        {st.label}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94A3B8' }}>{isOpen ? '▴' : '▾'}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div style={expandedBoxStyle}>
                      <div><strong>Purpose:</strong> {String(r.purpose || '—')}</div>
                      {r.justification ? <div><strong>Details:</strong> {String(r.justification)}</div> : null}
                      {r.reviewer_remarks ? <div><strong>Reviewer Note:</strong> {String(r.reviewer_remarks)}</div> : null}
                      {reqDoc ? (
                        <div>
                          <a href={String(reqDoc.download_url || '#')} target="_blank" rel="noopener noreferrer" style={linkStyle}>
                            View Supporting Document ({String(reqDoc.original_name || 'Document')})
                          </a>
                        </div>
                      ) : null}
                      {isAdminUser && String(r.status || '') === 'Submitted' && (
                        <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                          <button type="button" onClick={() => handleAdminReviewRequest(Number(r.id), 'Approved', Number(r.requested_amount || 0))} style={{ ...primaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>
                            Approve
                          </button>
                          <button type="button" onClick={() => handleAdminReviewRequest(Number(r.id), 'Rejected', 0)} style={{ ...secondaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Transaction History */}
      <div style={sectionBoxStyle}>
        <div style={sectionHeaderStyle}>
          <span>Transaction History</span>
          <span style={countPillStyle}>{transactions.length}</span>
        </div>

        {transactions.length === 0 ? (
          <div style={emptyTextStyle}>No transactions recorded yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {transactions.map((tx) => {
              const isOpen = expandedKey === tx.key;
              const st = formatFriendlyStatus(tx.status);
              return (
                <div key={tx.key} style={rowCardStyle}>
                  <button
                    type="button"
                    onClick={() => setExpandedKey(isOpen ? null : tx.key)}
                    style={rowBtnStyle}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {tx.title}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: tx.isCredit ? '#047857' : '#0F172A' }}>
                        {tx.isCredit ? '+' : '-'}{fmtInr(tx.amount)}
                      </span>
                      <span style={{ ...pillStyle, color: st.color, background: st.bg, borderColor: st.border }}>
                        {st.label}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94A3B8' }}>{isOpen ? '▴' : '▾'}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div style={expandedBoxStyle}>
                      <div><strong>Date:</strong> {tx.date}</div>
                      <div><strong>Details:</strong> {tx.subtitle}</div>
                      {tx.remarks ? <div><strong>Note:</strong> {tx.remarks}</div> : null}
                      {tx.proofUrl ? (
                        <div>
                          <a href={tx.proofUrl} target="_blank" rel="noopener noreferrer" style={linkStyle}>
                            View Receipt / Proof ({tx.proofName || 'Document'})
                          </a>
                        </div>
                      ) : null}
                      {isAdminUser && tx.kind === 'expense' && tx.status === 'Submitted' && (
                        <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                          <button type="button" onClick={() => handleAdminVerifyExpense(tx.rawId, 'Verified')} style={{ ...primaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>
                            Verify
                          </button>
                          <button type="button" onClick={() => handleAdminVerifyExpense(tx.rawId, 'Rejected')} style={{ ...secondaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}>
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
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
              max-width: 460px;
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
                    ? `Request Funds${activeProjectTitle ? ` — ${activeProjectTitle}` : ''}`
                    : modalMode === 'expense'
                      ? 'Add Expense'
                      : 'Record Fund Transfer'}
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
                    fd.append('expected_utilization_date', reqDate);
                    if (reqLetter) fd.append('request_letter', reqLetter);
                    if (reqQuotation) fd.append('quotation_doc', reqQuotation);
                    submitAction(fd);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                >
                  <div>
                    <label style={labelSmallStyle}>Request Title <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="e.g. Hardware Prototype Grant" value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Amount Needed (₹) <span style={{ color: '#DC2626' }}>*</span></label>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: '9px', overflow: 'hidden', background: '#FFFFFF' }}>
                      <span style={{ padding: '7px 10px', background: '#F8FAFC', borderRight: '1px solid #E2E8F0', fontSize: '12px', fontWeight: 700, color: '#475569' }}>₹</span>
                      <input type="number" min={1} step="any" required placeholder="25000" value={reqAmount} onChange={(e) => setReqAmount(e.target.value)} style={{ ...inputStyle, border: 'none', borderRadius: 0 }} />
                    </div>
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Purpose <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="What will these funds be used for?" value={reqPurpose} onChange={(e) => setReqPurpose(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Justification &amp; Breakdown</label>
                    <textarea rows={2} placeholder="Brief item breakdown..." value={reqJustification} onChange={(e) => setReqJustification(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Expected Date</label>
                    <input type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} style={inputStyle} />
                  </div>
                  <DropzoneUpload label="Funding Request Letter" required file={reqLetter} onSelect={setReqLetter} />
                  <DropzoneUpload label="Quotation / Estimate (Optional)" file={reqQuotation} onSelect={setReqQuotation} />
                  <button type="submit" disabled={submitting} style={{ ...primaryBtnStyle, padding: '9px 14px', fontSize: '12.5px' }}>
                    {submitting ? 'Submitting...' : 'Submit Fund Request'}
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
                    if (expDoc) fd.append('expense_doc', expDoc);
                    submitAction(fd);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                >
                  <div>
                    <label style={labelSmallStyle}>Expense Title <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="e.g. Sensor Kit / Cloud Hosting" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} style={inputStyle} />
                  </div>
                  <CustomSelect
                    label="Category *"
                    value={expCategory}
                    options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))}
                    onChange={setExpCategory}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={labelSmallStyle}>Amount (₹) <span style={{ color: '#DC2626' }}>*</span></label>
                      <input type="number" min={1} step="any" required placeholder="4200" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelSmallStyle}>Date</label>
                      <input type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} style={inputStyle} />
                    </div>
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Vendor / Shop Name <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="e.g. Robu.in / Amazon" value={expVendor} onChange={(e) => setExpVendor(e.target.value)} style={inputStyle} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <CustomSelect
                      label="Payment Method"
                      value={expMethod}
                      options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                      onChange={setExpMethod}
                    />
                    <div>
                      <label style={labelSmallStyle}>Invoice / Txn ID</label>
                      <input type="text" placeholder="Ref / UTR" value={expTxnId || expInvoiceNo} onChange={(e) => { setExpTxnId(e.target.value); setExpInvoiceNo(e.target.value); }} style={inputStyle} />
                    </div>
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Notes</label>
                    <textarea rows={2} placeholder="Brief description of what was purchased..." value={expDesc} onChange={(e) => setExpDesc(e.target.value)} style={inputStyle} />
                  </div>
                  <DropzoneUpload label="Invoice / Receipt" required file={expDoc} onSelect={setExpDoc} />
                  <button type="submit" disabled={submitting} style={{ ...primaryBtnStyle, padding: '9px 14px', fontSize: '12.5px' }}>
                    {submitting ? 'Saving...' : 'Save Expense'}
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
                    fd.append('remarks', disbRemarks);
                    if (disbProof) fd.append('proof_doc', disbProof);
                    submitAction(fd);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                >
                  <div>
                    <label style={labelSmallStyle}>Transfer Amount (₹) <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="number" min={1} step="any" required placeholder="25000" value={disbAmount} onChange={(e) => setDisbAmount(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelSmallStyle}>Transaction ID / UTR <span style={{ color: '#DC2626' }}>*</span></label>
                    <input type="text" required placeholder="Bank UTR / Reference ID" value={disbTxnId} onChange={(e) => setDisbTxnId(e.target.value)} style={inputStyle} />
                  </div>
                  <CustomSelect
                    label="Payment Method"
                    value={disbMethod}
                    options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                    onChange={setDisbMethod}
                  />
                  <div>
                    <label style={labelSmallStyle}>Remarks</label>
                    <input type="text" placeholder="Optional note" value={disbRemarks} onChange={(e) => setDisbRemarks(e.target.value)} style={inputStyle} />
                  </div>
                  <DropzoneUpload label="Transfer Proof (Optional)" file={disbProof} onSelect={setDisbProof} />
                  <button type="submit" disabled={submitting} style={{ ...primaryBtnStyle, padding: '9px 14px', fontSize: '12.5px' }}>
                    {submitting ? 'Saving...' : 'Record Transfer'}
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

const statCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '11px',
  padding: '9px 10px',
};

const statLabelStyle: React.CSSProperties = {
  fontSize: '10px',
  fontWeight: 700,
  color: '#64748B',
  textTransform: 'uppercase',
  letterSpacing: '0.02em',
};

const statValueStyle: React.CSSProperties = {
  fontSize: '14.5px',
  fontWeight: 800,
  marginTop: '3px',
};

const primaryBtnStyle: React.CSSProperties = {
  background: '#7B1113',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '9px',
  padding: '7px 12px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  background: '#FFFFFF',
  color: '#0F172A',
  border: '1px solid #CBD5E1',
  borderRadius: '9px',
  padding: '7px 12px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
};

const sectionBoxStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '12px',
  padding: '10px 12px',
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  fontSize: '12px',
  fontWeight: 800,
  color: '#0F172A',
  marginBottom: '8px',
};

const countPillStyle: React.CSSProperties = {
  fontSize: '10.5px',
  fontWeight: 700,
  color: '#64748B',
  background: '#F1F5F9',
  border: '1px solid #E2E8F0',
  borderRadius: '999px',
  padding: '1px 7px',
};

const emptyTextStyle: React.CSSProperties = {
  fontSize: '11.5px',
  color: '#94A3B8',
  textAlign: 'center',
  padding: '12px 6px',
};

const rowCardStyle: React.CSSProperties = {
  background: '#F8FAFC',
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  overflow: 'hidden',
};

const rowBtnStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '10px',
  padding: '8px 10px',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  textAlign: 'left',
};

const pillStyle: React.CSSProperties = {
  fontSize: '10px',
  fontWeight: 700,
  border: '1px solid',
  borderRadius: '999px',
  padding: '1px 7px',
  whiteSpace: 'nowrap',
};

const expandedBoxStyle: React.CSSProperties = {
  padding: '8px 10px 10px',
  borderTop: '1px solid #E2E8F0',
  background: '#FFFFFF',
  fontSize: '11.5px',
  color: '#475569',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
};

const linkStyle: React.CSSProperties = {
  color: '#7B1113',
  fontWeight: 700,
  textDecoration: 'underline',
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
