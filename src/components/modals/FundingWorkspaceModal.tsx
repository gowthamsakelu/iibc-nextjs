'use client';

import React, { useEffect, useRef, useState } from 'react';

const STATUS_OPTIONS = [
  'Funding Received',
  'Funding Approved',
  'Funding Disbursed',
  'Funding Rejected',
] as const;

type FieldErrors = Partial<
  Record<
    | 'status'
    | 'title'
    | 'description'
    | 'amount'
    | 'transactionId'
    | 'vendorName'
    | 'purchaseUrl'
    | 'invoice',
    string
  >
>;

const MAX_INVOICE_BYTES = 5 * 1024 * 1024;
const ALLOWED_INVOICE_EXTS = new Set(['pdf', 'jpg', 'jpeg', 'png']);

export default function FundingWorkspaceModal() {
  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState<number>(0);

  const [status, setStatus] = useState<string>('Funding Approved');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const [transactionId, setTransactionId] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [purchaseUrl, setPurchaseUrl] = useState('');
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDisbursed = status === 'Funding Disbursed';

  function resetForm(pid = 0) {
    setProjectId(pid);
    setStatus('Funding Approved');
    setTitle('');
    setDescription('');
    setAmount('');
    setTransactionId('');
    setVendorName('');
    setPurchaseUrl('');
    setInvoiceFile(null);
    setDragActive(false);
    setFieldErrors({});
    setServerError('');
  }

  useEffect(() => {
    const win = window as unknown as {
      openFundingAddModal?: (pid: number) => void;
      closeFundingAddModal?: () => void;
    };

    win.openFundingAddModal = (pid: number) => {
      resetForm(Number(pid || 0));
      setOpen(true);
    };

    win.closeFundingAddModal = () => {
      resetForm(0);
      setOpen(false);
    };
  }, []);

  function handleInvoiceSelection(file: File | null) {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!ALLOWED_INVOICE_EXTS.has(ext)) {
      setFieldErrors((prev) => ({
        ...prev,
        invoice: 'Only PDF, JPG, JPEG, or PNG files are allowed.',
      }));
      return;
    }
    if (file.size > MAX_INVOICE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        invoice: 'File size must not exceed 5 MB.',
      }));
      return;
    }
    setInvoiceFile(file);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.invoice;
      delete next.purchaseUrl;
      return next;
    });
  }

  function validateForm(): boolean {
    const errors: FieldErrors = {};
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const numericAmount = Number(amount);

    if (!STATUS_OPTIONS.includes(status as (typeof STATUS_OPTIONS)[number])) {
      errors.status = 'Please select a valid funding status.';
    }
    if (!cleanTitle) {
      errors.title = 'Title is required.';
    }
    if (!cleanDesc) {
      errors.description = 'Description is required.';
    }
    if (!amount.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      errors.amount = 'Enter a valid numeric amount greater than 0.';
    }

    if (isDisbursed) {
      if (!transactionId.trim()) {
        errors.transactionId = 'Transaction ID is required for disbursed funds.';
      }
      if (!vendorName.trim()) {
        errors.vendorName = 'Vendor / Shop / Platform Name is required.';
      }

      const trimmedUrl = purchaseUrl.trim();
      if (trimmedUrl) {
        try {
          const parsed = new URL(trimmedUrl);
          if (!['http:', 'https:'].includes(parsed.protocol)) {
            errors.purchaseUrl = 'URL must start with http:// or https://.';
          }
        } catch {
          errors.purchaseUrl = 'Please enter a valid URL (e.g., https://...).';
        }
      }

      if (!trimmedUrl && !invoiceFile) {
        errors.purchaseUrl =
          'Provide a Purchase / Transaction Link or upload an Invoice / Receipt.';
        errors.invoice =
          'Upload an Invoice / Receipt or provide a Purchase / Transaction Link.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    if (!projectId) {
      setServerError('No active project selected.');
      return;
    }

    const numericAmount = Number(amount);

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('status', status);
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('amount', String(numericAmount));

      if (isDisbursed) {
        fd.append('transaction_id', transactionId.trim());
        fd.append('vendor_name', vendorName.trim());
        if (purchaseUrl.trim()) {
          fd.append('purchase_url', purchaseUrl.trim());
        }
        if (invoiceFile) {
          fd.append('invoice', invoiceFile);
        }
      }

      const res = await fetch(`/api/projects/${projectId}/funding`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setServerError(data.error || 'Failed to save funding entry.');
        setSubmitting(false);
        return;
      }

      const targetProjectId = projectId;
      resetForm(0);
      setOpen(false);
      setSubmitting(false);

      const win = window as unknown as {
        DesktopApp?: {
          loadProjectDetails?: (id: number) => Promise<void>;
          activeProjectId?: number;
        };
        refreshActiveProjectFunding?: (id: number, data: unknown) => void;
      };
      if (typeof win.refreshActiveProjectFunding === 'function') {
        win.refreshActiveProjectFunding(targetProjectId, data);
      }
      if (
        win.DesktopApp?.loadProjectDetails &&
        win.DesktopApp.activeProjectId === targetProjectId
      ) {
        await win.DesktopApp.loadProjectDetails(targetProjectId);
      }
    } catch {
      setServerError('Network error while saving funding entry.');
      setSubmitting(false);
    }
  }

  function handleClose() {
    resetForm(0);
    setOpen(false);
  }

  if (!open) return null;

  return (
    <>
      <style>{`
        .funding-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.5);
          backdrop-filter: blur(4px);
          z-index: 13500;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          animation: fundingFadeIn 0.16s ease-out;
        }
        .funding-modal-card {
          width: 100%;
          max-width: 540px;
          max-height: 90vh;
          background: #FFFFFF;
          border-radius: 16px;
          border: 1px solid #E2E8F0;
          box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          animation: fundingScaleIn 0.18s ease-out;
        }
        @media (max-width: 640px) {
          .funding-modal-overlay {
            align-items: flex-end;
            padding: 0;
          }
          .funding-modal-card {
            max-width: 100%;
            max-height: 92vh;
            border-bottom-left-radius: 0;
            border-bottom-right-radius: 0;
            border-top-left-radius: 20px;
            border-top-right-radius: 20px;
            animation: fundingSlideUp 0.22s ease-out;
          }
        }
        @keyframes fundingFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fundingScaleIn {
          from { opacity: 0; transform: scale(0.97) translateY(6px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes fundingSlideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>

      <div
        id="fundingAddModalOverlay"
        className="funding-modal-overlay"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fundingModalTitle"
          className="funding-modal-card"
        >
          {/* Header */}
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#FFFFFF',
            }}
          >
            <div>
              <h2
                id="fundingModalTitle"
                style={{
                  margin: 0,
                  fontSize: '16.5px',
                  fontWeight: 700,
                  color: '#0F172A',
                  letterSpacing: '-0.01em',
                }}
              >
                Add Funding Entry
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
                Log allocations, approvals, or itemized expense disbursements
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                color: '#475569',
                fontSize: '18px',
                lineHeight: 1,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ×
            </button>
          </div>

          {/* Body */}
          <form
            id="fundingWorkspaceForm"
            onSubmit={handleSubmit}
            noValidate
            style={{
              padding: '18px 20px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            {serverError && (
              <div
                style={{
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#DC2626',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                }}
              >
                {serverError}
              </div>
            )}

            {/* 1. Funding Status */}
            <div>
              <label style={labelStyle}>
                Funding Status <span style={reqStarStyle}>*</span>
              </label>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.status;
                    delete next.transactionId;
                    delete next.vendorName;
                    delete next.purchaseUrl;
                    delete next.invoice;
                    return next;
                  });
                }}
                style={{
                  ...inputStyle,
                  borderColor: fieldErrors.status ? '#DC2626' : '#CBD5E1',
                }}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {fieldErrors.status && <div style={errorTextStyle}>{fieldErrors.status}</div>}
            </div>

            {/* 2. Title */}
            <div>
              <label style={labelStyle}>
                Title <span style={reqStarStyle}>*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (fieldErrors.title) {
                    setFieldErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                placeholder="e.g., Initial Grant Allocation or Hardware Purchase"
                style={{
                  ...inputStyle,
                  borderColor: fieldErrors.title ? '#DC2626' : '#CBD5E1',
                }}
              />
              {fieldErrors.title && <div style={errorTextStyle}>{fieldErrors.title}</div>}
            </div>

            {/* 3. Description */}
            <div>
              <label style={labelStyle}>
                Description <span style={reqStarStyle}>*</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) {
                    setFieldErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                placeholder="Provide a clear breakdown of the funding purpose or items purchased..."
                style={{
                  ...inputStyle,
                  resize: 'vertical',
                  minHeight: '80px',
                  borderColor: fieldErrors.description ? '#DC2626' : '#CBD5E1',
                }}
              />
              {fieldErrors.description && (
                <div style={errorTextStyle}>{fieldErrors.description}</div>
              )}
            </div>

            {/* 4. Amount */}
            <div>
              <label style={labelStyle}>
                Amount <span style={reqStarStyle}>*</span>
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  border: `1px solid ${fieldErrors.amount ? '#DC2626' : '#CBD5E1'}`,
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  overflow: 'hidden',
                }}
              >
                <span
                  style={{
                    padding: '9px 12px',
                    background: '#F8FAFC',
                    borderRight: '1px solid #E2E8F0',
                    color: '#475569',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    userSelect: 'none',
                  }}
                >
                  ₹
                </span>
                <input
                  type="number"
                  min={1}
                  step="any"
                  inputMode="decimal"
                  value={amount}
                  onKeyDown={(e) => {
                    if (['e', 'E', '+', '-'].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (fieldErrors.amount) {
                      setFieldErrors((prev) => ({ ...prev, amount: undefined }));
                    }
                  }}
                  placeholder="0.00"
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    padding: '9px 12px',
                    fontSize: '13.5px',
                    color: '#0F172A',
                    background: 'transparent',
                  }}
                />
              </div>
              {fieldErrors.amount && <div style={errorTextStyle}>{fieldErrors.amount}</div>}
            </div>

            {/* Conditional Section: Expense & Disbursement Proof */}
            {isDisbursed && (
              <div
                style={{
                  border: '1px solid #BFDBFE',
                  background: '#F8FAFC',
                  borderRadius: '12px',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  transition: 'all 0.2s ease',
                }}
              >
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 800,
                    color: '#1E40AF',
                    letterSpacing: '0.01em',
                  }}
                >
                  Expense &amp; Disbursement Proof
                </div>

                {/* 5. Transaction ID */}
                <div>
                  <label style={labelStyle}>
                    Transaction ID <span style={reqStarStyle}>*</span>
                  </label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => {
                      setTransactionId(e.target.value);
                      if (fieldErrors.transactionId) {
                        setFieldErrors((prev) => ({ ...prev, transactionId: undefined }));
                      }
                    }}
                    placeholder="Enter UPI Ref / Bank Transaction / Order ID"
                    style={{
                      ...inputStyle,
                      borderColor: fieldErrors.transactionId ? '#DC2626' : '#CBD5E1',
                    }}
                  />
                  {fieldErrors.transactionId && (
                    <div style={errorTextStyle}>{fieldErrors.transactionId}</div>
                  )}
                </div>

                {/* 6. Vendor / Shop / Platform Name */}
                <div>
                  <label style={labelStyle}>
                    Vendor / Shop / Platform Name <span style={reqStarStyle}>*</span>
                  </label>
                  <input
                    type="text"
                    value={vendorName}
                    onChange={(e) => {
                      setVendorName(e.target.value);
                      if (fieldErrors.vendorName) {
                        setFieldErrors((prev) => ({ ...prev, vendorName: undefined }));
                      }
                    }}
                    placeholder="e.g., Amazon, Local Print Shop, Razorpay"
                    style={{
                      ...inputStyle,
                      borderColor: fieldErrors.vendorName ? '#DC2626' : '#CBD5E1',
                    }}
                  />
                  {fieldErrors.vendorName && (
                    <div style={errorTextStyle}>{fieldErrors.vendorName}</div>
                  )}
                </div>

                {/* 7. Purchase / Transaction Link */}
                <div>
                  <label style={labelStyle}>Purchase / Transaction Link</label>
                  <input
                    type="url"
                    value={purchaseUrl}
                    onChange={(e) => {
                      setPurchaseUrl(e.target.value);
                      if (fieldErrors.purchaseUrl) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          purchaseUrl: undefined,
                          invoice: undefined,
                        }));
                      }
                    }}
                    placeholder="https://..."
                    style={{
                      ...inputStyle,
                      borderColor: fieldErrors.purchaseUrl ? '#DC2626' : '#CBD5E1',
                    }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                    Provide the product/payment link for online purchases
                  </div>
                  {fieldErrors.purchaseUrl && (
                    <div style={errorTextStyle}>{fieldErrors.purchaseUrl}</div>
                  )}
                </div>

                {/* 8. Invoice / Receipt Upload (Drag-and-Drop) */}
                <div>
                  <label style={labelStyle}>Invoice / Receipt Upload</label>
                  {!invoiceFile ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        const dropped = e.dataTransfer.files?.[0] || null;
                        handleInvoiceSelection(dropped);
                      }}
                      style={{
                        border: `1.5px dashed ${
                          fieldErrors.invoice
                            ? '#DC2626'
                            : dragActive
                              ? '#2563EB'
                              : '#CBD5E1'
                        }`,
                        background: dragActive ? '#EFF6FF' : '#FFFFFF',
                        borderRadius: '10px',
                        padding: '14px 12px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E293B' }}>
                        Drag &amp; drop invoice here, or{' '}
                        <span style={{ color: '#2563EB', textDecoration: 'underline' }}>
                          browse
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '3px' }}>
                        Mandatory for offline purchases / receipts • .pdf, .jpg, .jpeg, .png (Max 5MB)
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '9px 12px',
                        borderRadius: '10px',
                        border: '1px solid #BFDBFE',
                        background: '#EFF6FF',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '12.5px',
                            fontWeight: 700,
                            color: '#1E3A8A',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {invoiceFile.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#3B82F6' }}>
                          {(invoiceFile.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove file"
                        onClick={() => {
                          setInvoiceFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          border: '1px solid #93C5FD',
                          background: '#FFFFFF',
                          color: '#1E40AF',
                          fontSize: '15px',
                          fontWeight: 700,
                          lineHeight: 1,
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    onChange={(e) => handleInvoiceSelection(e.target.files?.[0] || null)}
                  />
                  {fieldErrors.invoice && (
                    <div style={errorTextStyle}>{fieldErrors.invoice}</div>
                  )}
                </div>
              </div>
            )}
          </form>

          {/* Footer Actions */}
          <div
            style={{
              padding: '14px 20px',
              borderTop: '1px solid #E2E8F0',
              background: '#F8FAFC',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
            }}
          >
            <button
              type="button"
              onClick={handleClose}
              style={{
                padding: '9px 16px',
                borderRadius: '10px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#334155',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="fundingWorkspaceForm"
              disabled={submitting}
              style={{
                padding: '9px 18px',
                borderRadius: '10px',
                border: 'none',
                background: '#2563EB',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
              }}
            >
              {submitting ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12.5px',
  fontWeight: 600,
  color: '#0F172A',
  marginBottom: '5px',
};

const reqStarStyle: React.CSSProperties = {
  color: '#DC2626',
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
  transition: 'border-color 0.15s ease',
};

const errorTextStyle: React.CSSProperties = {
  marginTop: '4px',
  fontSize: '11.5px',
  fontWeight: 600,
  color: '#DC2626',
};
