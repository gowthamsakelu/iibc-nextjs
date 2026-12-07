'use client';

import { useEffect, useState } from 'react';

const STATUS_OPTIONS = [
  'Funding Received',
  'Funding Approved',
  'Funding Disbursed',
  'Funding Rejected',
] as const;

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
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isDisbursed = status === 'Funding Disbursed';

  useEffect(() => {
    const win = window as unknown as {
      openFundingAddModal?: (pid: number) => void;
      closeFundingAddModal?: () => void;
    };

    win.openFundingAddModal = (pid: number) => {
      setProjectId(Number(pid || 0));
      setStatus('Funding Approved');
      setTitle('');
      setDescription('');
      setAmount('');
      setTransactionId('');
      setVendorName('');
      setPurchaseUrl('');
      setInvoiceFile(null);
      setError('');
      setOpen(true);
    };

    win.closeFundingAddModal = () => {
      setOpen(false);
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const numericAmount = Number(amount);

    if (!cleanTitle || !cleanDesc || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid Title, Description, and numeric Amount (> 0).');
      return;
    }

    if (isDisbursed) {
      if (!transactionId.trim() || !vendorName.trim() || !purchaseUrl.trim() || !invoiceFile) {
        setError(
          'For Funding Disbursed, Transaction ID, Vendor / Platform Name, Purchase Link, and Invoice / Receipt upload are all mandatory.'
        );
        return;
      }
    }

    if (!projectId) {
      setError('No active project selected.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('status', status);
      fd.append('title', cleanTitle);
      fd.append('description', cleanDesc);
      fd.append('amount', String(numericAmount));
      if (isDisbursed) {
        fd.append('transaction_id', transactionId.trim());
        fd.append('vendor_name', vendorName.trim());
        fd.append('purchase_url', purchaseUrl.trim());
        if (invoiceFile) {
          fd.append('invoice', invoiceFile);
        }
      }

      const res = await fetch(`/api/projects/${projectId}/funding`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save funding entry.');
        setSubmitting(false);
        return;
      }

      setOpen(false);
      setSubmitting(false);

      const win = window as unknown as {
        DesktopApp?: { loadProjectDetails?: (id: number) => Promise<void>; activeProjectId?: number };
        refreshActiveProjectFunding?: (id: number, data: unknown) => void;
      };
      if (typeof win.refreshActiveProjectFunding === 'function') {
        win.refreshActiveProjectFunding(projectId, data);
      }
      if (win.DesktopApp?.loadProjectDetails && win.DesktopApp.activeProjectId === projectId) {
        await win.DesktopApp.loadProjectDetails(projectId);
      }
    } catch {
      setError('Network error while saving funding entry.');
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div
      id="fundingAddModalOverlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.48)',
        backdropFilter: 'blur(3px)',
        zIndex: 13500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Funding Entry"
        style={{
          width: 'min(520px, 100%)',
          maxHeight: '90vh',
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.24)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
              Add Funding Log
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
              Record funding approvals, receipts, or expense disbursements
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              color: '#475569',
              fontSize: '18px',
              cursor: 'pointer',
            }}
          >
            &times;
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: '16px 20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {error && (
            <div
              style={{
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                padding: '9px 12px',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Funding Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              required
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                background: '#FFFFFF',
                color: '#0F172A',
              }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Hardware Prototype Components / Seed Tranche 1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Amount (INR) *
            </label>
            <input
              type="number"
              required
              min="1"
              step="any"
              inputMode="decimal"
              placeholder="e.g. 15000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Description *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Detailed breakdown of purpose or purchased items..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                fontFamily: 'inherit',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {isDisbursed && (
            <div
              style={{
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                borderRadius: '12px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#92400E' }}>
                Disbursement Proof &amp; Vendor Accountability (All Mandatory)
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Transaction ID *
                </label>
                <input
                  type="text"
                  required={isDisbursed}
                  placeholder="e.g. TXN98234123 / UTR..."
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    background: '#FFFFFF',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Vendor / Platform Name *
                </label>
                <input
                  type="text"
                  required={isDisbursed}
                  placeholder="e.g. Amazon India / Robu.in / Local Electronics Store"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    background: '#FFFFFF',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Purchase / Transaction Link *
                </label>
                <input
                  type="url"
                  required={isDisbursed}
                  placeholder="https://..."
                  value={purchaseUrl}
                  onChange={(e) => setPurchaseUrl(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    background: '#FFFFFF',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Invoice / Receipt Upload (PDF / JPG / PNG) *
                </label>
                <input
                  type="file"
                  required={isDisbursed}
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setInvoiceFile(e.target.files?.[0] || null)}
                  style={{
                    width: '100%',
                    fontSize: '12px',
                    color: '#334155',
                  }}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                height: '38px',
                padding: '0 16px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '9px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? 'Saving...' : 'Save Funding Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
