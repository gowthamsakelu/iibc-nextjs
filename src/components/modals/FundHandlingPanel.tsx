'use client';

import React, { useCallback, useEffect, useState } from 'react';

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
  const [section, setSection] = useState<
    'overview' | 'requests' | 'disbursements' | 'expenses' | 'documents' | 'reports' | 'timeline'
  >('overview');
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

  const summary: FundSummary = data?.summary || {
    total_requested: 0,
    total_approved: 0,
    total_disbursed: 0,
    verified_expenses: 0,
    pending_verification: 0,
    remaining_unspent_balance: 0,
    utilization_percent: 0,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Sub-navigation pills */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {[
          { key: 'overview', label: 'Funding Overview' },
          { key: 'requests', label: `My Funding Requests (${data?.requests?.length || 0})` },
          { key: 'disbursements', label: `My Disbursements (${data?.disbursements?.length || 0})` },
          { key: 'expenses', label: `My Expenses (${data?.expenses?.length || 0})` },
          { key: 'documents', label: `My Documents (${data?.documents?.length || 0})` },
          { key: 'reports', label: `Utilization Reports (${data?.utilization_reports?.length || 0})` },
          { key: 'timeline', label: 'Activity Timeline' },
        ].map((tab) => {
          const active = section === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSection(tab.key as typeof section)}
              style={{
                padding: '6px 11px',
                borderRadius: '999px',
                border: active ? '1px solid #7B1113' : '1px solid #E2E8F0',
                background: active ? '#7B1113' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#475569',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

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
        <div style={{ padding: '20px', textAlign: 'center', fontSize: '12.5px', color: '#64748B' }}>
          Loading funding records...
        </div>
      )}

      {/* 1. OVERVIEW */}
      {section === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '8px' }}>
            {[
              { label: 'Total Funding Requested', val: fmtInr(summary.total_requested), color: '#0F172A' },
              { label: 'Total Funding Approved', val: fmtInr(summary.total_approved), color: '#047857' },
              { label: 'Total Funding Received', val: fmtInr(summary.total_disbursed), color: '#1D4ED8' },
              { label: 'Total Verified Expenses', val: fmtInr(summary.verified_expenses), color: '#15803D' },
              { label: 'Expenses Awaiting Verification', val: fmtInr(summary.pending_verification), color: '#B45309' },
              { label: 'Remaining Balance', val: fmtInr(summary.remaining_unspent_balance), color: '#7B1113' },
            ].map((item) => (
              <div key={item.label} style={cardBoxStyle}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: item.color, marginTop: '3px' }}>
                  {item.val}
                </div>
              </div>
            ))}
          </div>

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
        </div>
      )}

      {/* 2. REQUESTS */}
      {section === 'requests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(data?.requests || []).length === 0 ? (
            <div style={emptyStyle}>No funding requests submitted yet.</div>
          ) : (
            (data?.requests || []).map((r) => (
              <div key={String(r.id)} style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>{String(r.title || '')}</div>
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
                {isAdminUser && String(r.status || '') === 'Submitted' && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleAdminReviewRequest(Number(r.id), 'Approved', Number(r.requested_amount || 0))}
                      style={{ ...primaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdminReviewRequest(Number(r.id), 'Rejected', 0)}
                      style={{ ...secondaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* 3. DISBURSEMENTS */}
      {section === 'disbursements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(data?.disbursements || []).length === 0 ? (
            <div style={emptyStyle}>No official disbursements recorded yet.</div>
          ) : (
            (data?.disbursements || []).map((d) => (
              <div key={String(d.id)} style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#1D4ED8' }}>
                    {fmtInr(d.disbursed_amount)}
                  </div>
                  <span style={badgeStyle}>{String(d.payment_method || 'Bank Transfer')}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                  UTR / Txn ID: <strong>{String(d.transaction_id || '—')}</strong> • Date:{' '}
                  {String(d.transfer_date || '').slice(0, 10) || '—'}
                </div>
                {d.proof_name ? (
                  <div style={{ marginTop: '6px' }}>
                    <a
                      href={`/api/projects/${projectId}/fund-handling/documents/${d.id}?source=disbursement`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: '11.5px', fontWeight: 700, color: '#7B1113', textDecoration: 'underline' }}
                    >
                      View Payment Proof ({String(d.proof_name)})
                    </a>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      )}

      {/* 4. EXPENSES */}
      {section === 'expenses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(data?.expenses || []).length === 0 ? (
            <div style={emptyStyle}>No expenses logged yet.</div>
          ) : (
            (data?.expenses || []).map((e) => (
              <div key={String(e.id)} style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>{String(e.title || '')}</div>
                  <span style={badgeStyle}>{String(e.status || 'Submitted')}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                  {String(e.category || '')} • Vendor: {String(e.vendor_name || '')} •{' '}
                  <strong>{fmtInr(e.amount)}</strong>
                </div>
                {isAdminUser && String(e.status || '') === 'Submitted' && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleAdminVerifyExpense(Number(e.id), 'Verified')}
                      style={{ ...primaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdminVerifyExpense(Number(e.id), 'Rejected')}
                      style={{ ...secondaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* 5. DOCUMENTS */}
      {section === 'documents' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(data?.documents || []).length === 0 ? (
            <div style={emptyStyle}>No funding documents uploaded yet.</div>
          ) : (
            (data?.documents || []).map((doc, idx) => (
              <div key={`${doc.source}_${doc.id}_${idx}`} style={{ ...cardBoxStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {String(doc.original_name || 'Document')}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>
                    {String(doc.document_type || '')} • {String(doc.related_label || '')}
                  </div>
                </div>
                <a
                  href={String(doc.download_url || '#')}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ ...secondaryBtnStyle, textDecoration: 'none', padding: '5px 10px', fontSize: '11px' }}
                >
                  View
                </a>
              </div>
            ))
          )}
        </div>
      )}

      {/* 6. UTILIZATION REPORTS */}
      {section === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(data?.utilization_reports || []).length === 0 ? (
            <div style={emptyStyle}>No utilization reports submitted yet.</div>
          ) : (
            (data?.utilization_reports || []).map((rep) => (
              <div key={String(rep.id)} style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    {String(rep.reporting_period || 'Utilization Report')}
                  </div>
                  <span style={badgeStyle}>{String(rep.status || 'Submitted')}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                  {String(rep.expense_summary || '')}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
                  Received: {fmtInr(rep.total_funds_received)} • Spent: {fmtInr(rep.total_expenditure)} • Remaining: {fmtInr(rep.remaining_funds)}
                </div>
                {rep.reviewer_remarks ? (
                  <div style={{ fontSize: '11.5px', color: '#7B1113', marginTop: '4px' }}>
                    Reviewer Feedback: {String(rep.reviewer_remarks)}
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      )}

      {/* 7. TIMELINE */}
      {section === 'timeline' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(data?.timeline || []).length === 0 ? (
            <div style={emptyStyle}>No funding activity recorded yet.</div>
          ) : (
            (data?.timeline || []).map((t) => (
              <div key={String(t.id)} style={cardBoxStyle}>
                <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>{String(t.action || '')}</div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{String(t.details || '')}</div>
                <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>
                  By {String(t.actor_name || 'System')}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal / Bottom-Sheet for Actions */}
      {modalMode && (
        <div
          onClick={() => setModalMode(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            zIndex: 14000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
              maxHeight: '88vh',
              overflowY: 'auto',
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '18px',
            }}
          >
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
                <div>
                  <label style={labelSmallStyle}>Official Funding Request Letter (PDF/JPG/PNG) *</label>
                  <input type="file" required accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setReqLetter(e.target.files?.[0] || null)} />
                </div>
                <div>
                  <label style={labelSmallStyle}>Vendor Quotation / Cost Estimate (Optional)</label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setReqQuotation(e.target.files?.[0] || null)} />
                </div>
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
                <div>
                  <label style={labelSmallStyle}>Supporting Document (Invoice / Receipt / Proof) *</label>
                  <input type="file" required accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setExpDoc(e.target.files?.[0] || null)} />
                </div>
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
                <div>
                  <label style={labelSmallStyle}>Bank Transfer Receipt / Proof</label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setDisbProof(e.target.files?.[0] || null)} />
                </div>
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
      )}
    </div>
  );
}

const primaryBtnStyle: React.CSSProperties = {
  background: '#7B1113',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '9px',
  padding: '7px 13px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  background: '#FFFFFF',
  color: '#0F172A',
  border: '1px solid #CBD5E1',
  borderRadius: '9px',
  padding: '7px 13px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
};

const cardBoxStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '12px',
  padding: '10px 12px',
};

const badgeStyle: React.CSSProperties = {
  fontSize: '10.5px',
  fontWeight: 700,
  color: '#7B1113',
  background: '#FDF2F2',
  border: '1px solid #FECDD3',
  padding: '2px 8px',
  borderRadius: '999px',
};

const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '22px',
  color: '#94A3B8',
  fontSize: '12.5px',
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '12px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  border: '1px solid #CBD5E1',
  borderRadius: '9px',
  padding: '8px 10px',
  fontSize: '12.5px',
  color: '#0F172A',
};

const labelSmallStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11.5px',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '4px',
};
