import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth } from '@/lib/auth';
import { execute, query, queryOne } from '@/lib/db';
import { sendProjectMembersAlert } from '@/lib/mailer';

const ALLOWED_STATUSES = new Set([
  'Funding Received',
  'Funding Approved',
  'Funding Disbursed',
  'Funding Rejected',
]);

let fundingColsReady = false;
async function ensureFundingColumns() {
  if (fundingColsReady) return;
  const alters = [
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS title VARCHAR(200)',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS description TEXT',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(120)',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS vendor_name VARCHAR(200)',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS purchase_url TEXT',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS invoice_name VARCHAR(255)',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS invoice_mime VARCHAR(100)',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS invoice_data TEXT',
    'ALTER TABLE funding_grants ADD COLUMN IF NOT EXISTS created_by_name VARCHAR(150)',
  ];
  for (const sql of alters) {
    await execute(sql).catch(() => {});
  }
  fundingColsReady = true;
}

async function getProjectFundingSummary(projectId: number) {
  const grants = await query(
    `SELECT id, project_id, grant_amount, tranche_phase, disbursement_status,
            title, description, transaction_id, vendor_name, purchase_url,
            invoice_name, invoice_mime, invoice_data, created_by_name, remarks, created_at
     FROM funding_grants
     WHERE project_id = $1
     ORDER BY id DESC`,
    [projectId]
  );

  const proj = await queryOne<{ funding_amount: string | null }>(
    `SELECT funding_amount FROM projects WHERE id = $1 LIMIT 1`,
    [projectId]
  );

  const totalApproved = grants
    .filter((g) => ['Funding Approved', 'Funding Received', 'Approved'].includes(String(g.disbursement_status || '')))
    .reduce((sum, g) => sum + Number(g.grant_amount || 0), 0);
  const totalDisbursed = grants
    .filter((g) => ['Funding Disbursed', 'Disbursed'].includes(String(g.disbursement_status || '')))
    .reduce((sum, g) => sum + Number(g.grant_amount || 0), 0);

  const effectiveApproved = totalApproved > 0 ? totalApproved : Number(proj?.funding_amount || 0);
  return {
    funding_grants: grants,
    funding_summary: {
      total_approved: effectiveApproved,
      total_disbursed: totalDisbursed,
      remaining_balance: Math.max(0, effectiveApproved - totalDisbursed),
    },
  };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const projectId = Number(id || 0);
  if (projectId <= 0) {
    return NextResponse.json({ success: false, error: 'Invalid project ID' }, { status: 400 });
  }

  await ensureFundingColumns();
  const data = await getProjectFundingSummary(projectId);
  return NextResponse.json({ success: true, ...data });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json(
      { success: false, error: 'Funding management is restricted to Admin and Super Admin.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const projectId = Number(id || 0);
  if (projectId <= 0) {
    return NextResponse.json({ success: false, error: 'Invalid project ID' }, { status: 400 });
  }

  try {
    await ensureFundingColumns();

    const ct = (req.headers.get('content-type') || '').toLowerCase();
    let status = '';
    let title = '';
    let description = '';
    let amount = 0;
    let transactionId = '';
    let vendorName = '';
    let purchaseUrl = '';
    let invoiceName = '';
    let invoiceMime = '';
    let invoiceData = '';

    if (ct.includes('multipart/form-data')) {
      const form = await req.formData();
      status = String(form.get('status') || '').trim();
      title = String(form.get('title') || '').trim();
      description = String(form.get('description') || '').trim();
      amount = Number(form.get('amount') || 0);
      transactionId = String(form.get('transaction_id') || '').trim();
      vendorName = String(form.get('vendor_name') || '').trim();
      purchaseUrl = String(form.get('purchase_url') || '').trim();

      const file = form.get('invoice');
      if (file instanceof File && file.size > 0) {
        if (file.size > 5 * 1024 * 1024) {
          return NextResponse.json(
            { success: false, error: 'Invoice file exceeds 5 MB limit.' },
            { status: 422 }
          );
        }
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) {
          return NextResponse.json(
            { success: false, error: 'Invoice must be PDF, JPG, or PNG.' },
            { status: 422 }
          );
        }
        const buf = Buffer.from(await file.arrayBuffer());
        invoiceName = file.name.slice(0, 255);
        invoiceMime = (file.type || (ext === 'pdf' ? 'application/pdf' : 'image/png')).slice(0, 100);
        invoiceData = buf.toString('base64');
      }
    } else {
      const body = await req.json().catch(() => ({}));
      status = String(body.status || '').trim();
      title = String(body.title || '').trim();
      description = String(body.description || '').trim();
      amount = Number(body.amount || 0);
      transactionId = String(body.transaction_id || '').trim();
      vendorName = String(body.vendor_name || '').trim();
      purchaseUrl = String(body.purchase_url || '').trim();
      invoiceName = String(body.invoice_name || '').trim();
      invoiceMime = String(body.invoice_mime || '').trim();
      invoiceData = String(body.invoice_data || '').trim();

      // Support legacy quick funding amount update if only amount is sent
      if (!status && !title && Number.isFinite(amount) && amount >= 0) {
        await execute(
          `UPDATE projects SET funding_amount = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
          [String(amount), projectId]
        );
        return NextResponse.json({ success: true, funding_amount: String(amount) });
      }
    }

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ success: false, error: 'Please select a valid Funding Status.' }, { status: 422 });
    }
    if (!title || !description || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Title, description, and a valid numeric amount (> 0) are required.' },
        { status: 422 }
      );
    }

    if (status === 'Funding Disbursed') {
      if (!transactionId || !vendorName || (!purchaseUrl && !invoiceData)) {
        return NextResponse.json(
          {
            success: false,
            error:
              'For Funding Disbursed, Transaction ID, Vendor / Platform Name, and supporting proof (Purchase Link and/or Invoice Upload) are required.',
          },
          { status: 422 }
        );
      }
      if (purchaseUrl) {
        try {
          const parsedUrl = new URL(purchaseUrl);
          if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            throw new Error('Invalid protocol');
          }
        } catch {
          return NextResponse.json(
            {
              success: false,
              error: 'Purchase / Transaction Link must be a valid http:// or https:// URL.',
            },
            { status: 422 }
          );
        }
      }
    }

    const inserted = await queryOne(
      `INSERT INTO funding_grants (
        project_id, approved_by, grant_amount, tranche_phase, disbursement_status,
        title, description, transaction_id, vendor_name, purchase_url,
        invoice_name, invoice_mime, invoice_data, created_by_name, remarks
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      RETURNING id, project_id, grant_amount, tranche_phase, disbursement_status,
                title, description, transaction_id, vendor_name, purchase_url,
                invoice_name, invoice_mime, invoice_data, created_by_name, created_at`,
      [
        projectId,
        auth.user.id,
        amount,
        title.slice(0, 100),
        status,
        title.slice(0, 200),
        description,
        transactionId || null,
        vendorName || null,
        purchaseUrl || null,
        invoiceName || null,
        invoiceMime || null,
        invoiceData || null,
        auth.user.name,
        description,
      ]
    );

    // Log into project_updates as type 'Funding' so Updates -> Funding Updates stays synced
    const colorMap: Record<string, string> = {
      'Funding Received': 'blue',
      'Funding Approved': 'emerald',
      'Funding Disbursed': 'amber',
      'Funding Rejected': 'rose',
    };
    const updateDesc =
      status === 'Funding Disbursed'
        ? `₹${amount.toLocaleString('en-IN')} disbursed to ${vendorName} (Txn: ${transactionId}). ${description}`
        : `₹${amount.toLocaleString('en-IN')} (${status}). ${description}`;

    await execute(
      `INSERT INTO project_updates (
        project_id, title, description, author, type, icon_type, color, created_at_formatted
      ) VALUES ($1, $2, $3, $4, 'Funding', 'award', $5, $6)`,
      [
        projectId,
        `${status}: ${title}`.slice(0, 200),
        updateDesc,
        auth.user.name,
        colorMap[status] || 'blue',
        new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      ]
    );

    const summaryData = await getProjectFundingSummary(projectId);
    await execute(
      `UPDATE projects SET funding_amount = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [String(summaryData.funding_summary.total_approved), projectId]
    );

    void sendProjectMembersAlert(
      projectId,
      `AUM CRM — ${status}: ${title}`,
      `${status}`,
      `<p><strong>${title}</strong> — <strong>₹${amount.toLocaleString('en-IN')}</strong> (${status}) recorded by <strong>${auth.user.name}</strong>.</p>
       ${description ? `<p>${description}</p>` : ''}
       ${transactionId ? `<p><strong>Transaction ID:</strong> <code>${transactionId}</code></p>` : ''}`,
      { includeStudents: true, includeFaculty: true }
    );

    return NextResponse.json({
      success: true,
      entry: inserted,
      ...summaryData,
    });
  } catch (err) {
    console.error('POST /api/projects/[id]/funding error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to save funding entry.' },
      { status: 500 }
    );
  }
}
