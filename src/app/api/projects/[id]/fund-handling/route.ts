import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isStudent, requireAuth } from '@/lib/auth';
import { query, queryOne, withTransaction } from '@/lib/db';
import { sendProjectMembersAlert } from '@/lib/mailer';
import { userCanAccessProject } from '@/lib/services/projects';

export const maxDuration = 60;

const ALLOWED_DOC_EXTS = new Set(['pdf', 'jpg', 'jpeg', 'png']);
const MAX_DOC_BYTES = 10 * 1024 * 1024;

async function parseDocFile(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size <= 0) return null;
  if (file.size > MAX_DOC_BYTES) {
    throw new Error(`${file.name} exceeds 10 MB limit.`);
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_DOC_EXTS.has(ext)) {
    throw new Error(`Unsupported file type: .${ext}. Allowed: PDF, JPG, JPEG, PNG.`);
  }
  const buf = Buffer.from(await file.arrayBuffer());
  return {
    original_name: file.name.slice(0, 255),
    stored_filename: `fund_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`,
    file_size: file.size,
    mime_type: (file.type || (ext === 'pdf' ? 'application/pdf' : 'image/jpeg')).slice(0, 120),
    file_data: buf.toString('base64'),
  };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const projectId = Number(id);
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Invalid project ID' }, { status: 400 });
  }

  const canAccess = await userCanAccessProject(auth.user, projectId);
  if (!canAccess) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }

  const isLite = _req.nextUrl.searchParams.get('lite') === '1';

  const [requests, reqDocs, disbursements, expenses, expDocs, reports, auditLogs] =
    await Promise.all([
      query(`SELECT * FROM fund_requests WHERE project_id = $1 ORDER BY id DESC`, [projectId]).catch(() => []),
      isLite
        ? Promise.resolve([])
        : query(
            `SELECT id, request_id, project_id, original_name, file_size, mime_type, document_type, uploaded_by_name, created_at
             FROM fund_request_documents WHERE project_id = $1 ORDER BY id DESC`,
            [projectId]
          ).catch(() => []),
      query(`SELECT * FROM fund_disbursements WHERE project_id = $1 ORDER BY id DESC`, [projectId]).catch(() => []),
      query(`SELECT * FROM fund_expenses WHERE project_id = $1 ORDER BY id DESC`, [projectId]).catch(() => []),
      isLite
        ? Promise.resolve([])
        : query(
            `SELECT id, expense_id, project_id, original_name, file_size, mime_type, document_type, uploaded_by_name, created_at
             FROM fund_expense_documents WHERE project_id = $1 ORDER BY id DESC`,
            [projectId]
          ).catch(() => []),
      isLite
        ? Promise.resolve([])
        : query(`SELECT * FROM fund_utilization_reports WHERE project_id = $1 ORDER BY id DESC`, [projectId]).catch(() => []),
      isLite
        ? Promise.resolve([])
        : query(`SELECT * FROM fund_audit_logs WHERE project_id = $1 ORDER BY id DESC LIMIT 100`, [projectId]).catch(() => []),
    ]);

  const totalRequested = requests.reduce(
    (s, r) => s + (String(r.status || '') !== 'Cancelled' ? Number(r.requested_amount || 0) : 0),
    0
  );
  const totalApproved = requests.reduce((s, r) => {
    const st = String(r.status || '');
    if (st === 'Approved' || st === 'Partially Approved') {
      return s + Number(r.approved_amount || r.requested_amount || 0);
    }
    return s;
  }, 0);
  const totalDisbursed = disbursements.reduce((s, d) => s + Number(d.disbursed_amount || 0), 0);
  const verifiedExpenses = expenses.reduce(
    (s, e) => s + (String(e.status || '') === 'Verified' ? Number(e.amount || 0) : 0),
    0
  );
  const pendingVerification = expenses.reduce((s, e) => {
    const st = String(e.status || '');
    return s + (st === 'Submitted' || st === 'Under Verification' || st === 'More Information Required' ? Number(e.amount || 0) : 0);
  }, 0);
  const totalReported = expenses.reduce(
    (s, e) => s + (String(e.status || '') !== 'Rejected' ? Number(e.amount || 0) : 0),
    0
  );
  const remainingBalance = Math.max(0, totalDisbursed - totalReported);
  const utilizationPercent =
    totalDisbursed > 0 ? Math.min(100, Math.round((verifiedExpenses / totalDisbursed) * 100)) : 0;

  const documents = [
    ...reqDocs.map((d) => ({
      ...d,
      source: 'request',
      related_label: `Request #${d.request_id}`,
      download_url: `/api/projects/${projectId}/fund-handling/documents/${d.id}?source=request`,
    })),
    ...expDocs.map((d) => ({
      ...d,
      source: 'expense',
      related_label: `Expense #${d.expense_id}`,
      download_url: `/api/projects/${projectId}/fund-handling/documents/${d.id}?source=expense`,
    })),
    ...disbursements
      .filter((d) => d.proof_name)
      .map((d) => ({
        id: d.id,
        project_id: projectId,
        original_name: d.proof_name,
        mime_type: d.proof_mime || 'application/pdf',
        document_type: 'Disbursement Proof',
        uploaded_by_name: d.recorded_by_name || 'IIBC Finance',
        created_at: d.created_at,
        source: 'disbursement',
        related_label: `Disbursement #${d.id}`,
        download_url: `/api/projects/${projectId}/fund-handling/documents/${d.id}?source=disbursement`,
      })),
  ];

  return NextResponse.json({
    success: true,
    summary: {
      total_requested: totalRequested,
      total_approved: totalApproved,
      total_disbursed: totalDisbursed,
      verified_expenses: verifiedExpenses,
      pending_verification: pendingVerification,
      remaining_unspent_balance: remainingBalance,
      utilization_percent: utilizationPercent,
    },
    requests,
    disbursements,
    expenses,
    documents,
    utilization_reports: reports,
    timeline: auditLogs,
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const projectId = Number(id);
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Invalid project ID' }, { status: 400 });
  }

  const canAccess = await userCanAccessProject(auth.user, projectId);
  if (!canAccess) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ success: false, error: 'Invalid multipart form data.' }, { status: 400 });
  }

  const action = String(form.get('action') || '').trim();
  const isAdmin = isAdminOrSuperAdmin(auth.user);
  const studentUser = isStudent(auth.user);

  try {
    const result = await withTransaction(async (client) => {
      if (action === 'create_request') {
        const title = String(form.get('title') || '').trim();
        const amount = Number(form.get('requested_amount') || 0);
        const purpose = String(form.get('purpose') || '').trim();
        const justification = String(form.get('justification') || '').trim();
        const expectedOutcomes = String(form.get('expected_outcomes') || '').trim();
        const expenseBreakdown = String(form.get('expense_breakdown') || '').trim();
        const expectedDate = String(form.get('expected_utilization_date') || '').trim() || null;
        const remarks = String(form.get('remarks') || '').trim();

        if (!title || !Number.isFinite(amount) || amount <= 0 || !purpose) {
          throw new Error('Request title, positive amount, and purpose are required.');
        }

        const requestLetter = await parseDocFile(form.get('request_letter'));
        if (!requestLetter) {
          throw new Error('Official funding request letter (PDF/JPG/PNG) is mandatory.');
        }
        const quotation = await parseDocFile(form.get('quotation_doc'));
        const supporting = await parseDocFile(form.get('supporting_doc'));

        const ins = await client.query<{ id: number }>(
          `INSERT INTO fund_requests (
            project_id, requested_by, title, requested_amount, purpose, justification,
            expected_outcomes, expense_breakdown, expected_utilization_date, remarks, status
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'Submitted') RETURNING id`,
          [
            projectId,
            auth.user.id,
            title,
            amount,
            purpose,
            justification || null,
            expectedOutcomes || null,
            expenseBreakdown || null,
            expectedDate,
            remarks || null,
          ]
        );
        const reqId = ins.rows[0].id;

        for (const [docType, doc] of [
          ['Funding Request Letter', requestLetter],
          ['Vendor Quotation', quotation],
          ['Supporting Document', supporting],
        ] as const) {
          if (doc) {
            await client.query(
              `INSERT INTO fund_request_documents (
                request_id, project_id, original_name, stored_filename, file_path,
                file_size, mime_type, document_type, file_data, uploaded_by, uploaded_by_name
              ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
              [
                reqId,
                projectId,
                doc.original_name,
                doc.stored_filename,
                `/api/projects/${projectId}/fund-handling/documents/${reqId}`,
                doc.file_size,
                doc.mime_type,
                docType,
                doc.file_data,
                auth.user.id,
                auth.user.name,
              ]
            );
          }
        }

        await client.query(
          `INSERT INTO fund_audit_logs (project_id, entity_type, entity_id, action, details, actor_id, actor_name)
           VALUES ($1, 'fund_request', $2, 'Funding Request Submitted', $3, $4, $5)`,
          [projectId, reqId, `${title} — ₹${amount.toLocaleString('en-IN')}`, auth.user.id, auth.user.name]
        );
        return { request_id: reqId };
      }

      if (action === 'review_request') {
        if (!isAdmin || studentUser) {
          throw new Error('FORBIDDEN: Only authorized IIBC Admin/Finance can review funding requests.');
        }
        const requestId = Number(form.get('request_id') || 0);
        const status = String(form.get('status') || '').trim();
        const approvedAmount = Number(form.get('approved_amount') || 0);
        const reviewerRemarks = String(form.get('reviewer_remarks') || '').trim();
        if (!requestId || !status) throw new Error('Request ID and status are required.');

        await client.query(
          `UPDATE fund_requests
           SET status = $1, approved_amount = $2, reviewer_id = $3, reviewer_name = $4,
               reviewer_remarks = $5, reviewed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
           WHERE id = $6 AND project_id = $7`,
          [status, approvedAmount, auth.user.id, auth.user.name, reviewerRemarks || null, requestId, projectId]
        );
        await client.query(
          `INSERT INTO fund_audit_logs (project_id, entity_type, entity_id, action, details, actor_id, actor_name)
           VALUES ($1, 'fund_request', $2, $3, $4, $5, $6)`,
          [projectId, requestId, `Request ${status}`, reviewerRemarks || `Approved: ₹${approvedAmount}`, auth.user.id, auth.user.name]
        );
        return { request_id: requestId, status };
      }

      if (action === 'record_disbursement') {
        if (!isAdmin || studentUser) {
          throw new Error('FORBIDDEN: Only authorized IIBC Admin/Finance can record disbursements.');
        }
        const requestId = Number(form.get('request_id') || 0) || null;
        const disbursedAmount = Number(form.get('disbursed_amount') || 0);
        const transferDate = String(form.get('transfer_date') || '').trim() || new Date().toISOString().slice(0, 10);
        const transactionId = String(form.get('transaction_id') || '').trim();
        const paymentMethod = String(form.get('payment_method') || 'Bank Transfer').trim();
        const recipientDetails = String(form.get('recipient_details') || '').trim();
        const remarks = String(form.get('remarks') || '').trim();
        if (!Number.isFinite(disbursedAmount) || disbursedAmount <= 0 || !transactionId) {
          throw new Error('Disbursed amount (> 0) and Transaction ID / UTR are required.');
        }
        const proof = await parseDocFile(form.get('proof_doc'));
        const ins = await client.query<{ id: number }>(
          `INSERT INTO fund_disbursements (
            project_id, request_id, approved_amount, disbursed_amount, transfer_date,
            transaction_id, payment_method, recipient_details, remarks,
            proof_name, proof_data, proof_mime, recorded_by, recorded_by_name
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
          [
            projectId,
            requestId,
            disbursedAmount,
            disbursedAmount,
            transferDate,
            transactionId,
            paymentMethod,
            recipientDetails || null,
            remarks || null,
            proof?.original_name || null,
            proof?.file_data || null,
            proof?.mime_type || null,
            auth.user.id,
            auth.user.name,
          ]
        );
        await client.query(
          `INSERT INTO fund_audit_logs (project_id, entity_type, entity_id, action, details, actor_id, actor_name)
           VALUES ($1, 'fund_disbursement', $2, 'Funds Disbursed', $3, $4, $5)`,
          [projectId, ins.rows[0].id, `₹${disbursedAmount.toLocaleString('en-IN')} • UTR: ${transactionId}`, auth.user.id, auth.user.name]
        );
        return { disbursement_id: ins.rows[0].id };
      }

      if (action === 'create_expense' || action === 'resubmit_expense') {
        const title = String(form.get('title') || '').trim();
        const category = String(form.get('category') || 'Other').trim();
        const amount = Number(form.get('amount') || 0);
        const purchaseDate = String(form.get('purchase_date') || '').trim() || null;
        const vendorName = String(form.get('vendor_name') || '').trim();
        const invoiceNumber = String(form.get('invoice_number') || '').trim();
        const paymentMethod = String(form.get('payment_method') || 'UPI').trim();
        const transactionId = String(form.get('transaction_id') || '').trim();
        const description = String(form.get('description') || '').trim();
        const disbursementId = Number(form.get('disbursement_id') || 0) || null;
        const budgetCategory = String(form.get('budget_category') || category).trim();
        const remarks = String(form.get('remarks') || '').trim();

        if (!title || !Number.isFinite(amount) || amount <= 0 || !vendorName) {
          throw new Error('Expense title, positive amount, and vendor/supplier name are required.');
        }

        const proofDoc = await parseDocFile(form.get('expense_doc'));
        if (action === 'create_expense' && !proofDoc) {
          throw new Error('At least one supporting document (invoice, receipt, or payment proof) is mandatory.');
        }

        let expenseId = Number(form.get('expense_id') || 0);
        if (action === 'resubmit_expense' && expenseId) {
          const existing = await queryOne<{ status: string }>(
            `SELECT status FROM fund_expenses WHERE id = $1 AND project_id = $2`,
            [expenseId, projectId]
          );
          if (!existing) throw new Error('Expense record not found.');
          if (existing.status === 'Verified') {
            throw new Error('FORBIDDEN: Verified expenses cannot be modified.');
          }
          await client.query(
            `UPDATE fund_expenses
             SET title=$1, category=$2, amount=$3, purchase_date=$4, vendor_name=$5, invoice_number=$6,
                 payment_method=$7, transaction_id=$8, description=$9, disbursement_id=$10,
                 budget_category=$11, remarks=$12, status='Submitted', updated_at=CURRENT_TIMESTAMP
             WHERE id=$13 AND project_id=$14`,
            [
              title, category, amount, purchaseDate, vendorName, invoiceNumber || null,
              paymentMethod, transactionId || null, description || null, disbursementId,
              budgetCategory, remarks || null, expenseId, projectId,
            ]
          );
        } else {
          const ins = await client.query<{ id: number }>(
            `INSERT INTO fund_expenses (
              project_id, disbursement_id, submitted_by, title, category, amount, purchase_date,
              vendor_name, invoice_number, payment_method, transaction_id, description,
              budget_category, remarks, status
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'Submitted') RETURNING id`,
            [
              projectId, disbursementId, auth.user.id, title, category, amount, purchaseDate,
              vendorName, invoiceNumber || null, paymentMethod, transactionId || null,
              description || null, budgetCategory, remarks || null,
            ]
          );
          expenseId = ins.rows[0].id;
        }

        if (proofDoc) {
          await client.query(
            `INSERT INTO fund_expense_documents (
              expense_id, project_id, original_name, stored_filename, file_path,
              file_size, mime_type, document_type, file_data, uploaded_by, uploaded_by_name
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,'Expense Invoice',$8,$9,$10)`,
            [
              expenseId, projectId, proofDoc.original_name, proofDoc.stored_filename,
              `/api/projects/${projectId}/fund-handling/documents/${expenseId}`,
              proofDoc.file_size, proofDoc.mime_type, proofDoc.file_data, auth.user.id, auth.user.name,
            ]
          );
        }

        await client.query(
          `INSERT INTO fund_audit_logs (project_id, entity_type, entity_id, action, details, actor_id, actor_name)
           VALUES ($1, 'fund_expense', $2, $3, $4, $5, $6)`,
          [
            projectId,
            expenseId,
            action === 'resubmit_expense' ? 'Expense Resubmitted' : 'Expense Submitted',
            `${title} • ₹${amount.toLocaleString('en-IN')} (${vendorName})`,
            auth.user.id,
            auth.user.name,
          ]
        );
        return { expense_id: expenseId };
      }

      if (action === 'verify_expense') {
        if (!isAdmin || studentUser) {
          throw new Error('FORBIDDEN: Only authorized IIBC Admin/Finance can verify expenses.');
        }
        const expenseId = Number(form.get('expense_id') || 0);
        const status = String(form.get('status') || '').trim();
        const reviewerRemarks = String(form.get('reviewer_remarks') || '').trim();
        if (!expenseId || !status) throw new Error('Expense ID and status are required.');

        await client.query(
          `UPDATE fund_expenses
           SET status = $1, reviewer_id = $2, reviewer_name = $3, reviewer_remarks = $4,
               verified_at = CASE WHEN $1 = 'Verified' THEN CURRENT_TIMESTAMP ELSE verified_at END,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $5 AND project_id = $6`,
          [status, auth.user.id, auth.user.name, reviewerRemarks || null, expenseId, projectId]
        );
        await client.query(
          `INSERT INTO fund_audit_logs (project_id, entity_type, entity_id, action, details, actor_id, actor_name)
           VALUES ($1, 'fund_expense', $2, $3, $4, $5, $6)`,
          [projectId, expenseId, `Expense ${status}`, reviewerRemarks || status, auth.user.id, auth.user.name]
        );
        return { expense_id: expenseId, status };
      }

      if (action === 'create_report') {
        const period = String(form.get('reporting_period') || '').trim();
        const expenseSummary = String(form.get('expense_summary') || '').trim();
        const progressUpdate = String(form.get('progress_update') || '').trim();
        const challenges = String(form.get('challenges') || '').trim();
        const totalReceived = Number(form.get('total_funds_received') || 0);
        const totalExp = Number(form.get('total_expenditure') || 0);
        const remaining = Number(form.get('remaining_funds') || 0);
        if (!period || !expenseSummary) {
          throw new Error('Reporting period and expense summary are required.');
        }
        const ins = await client.query<{ id: number }>(
          `INSERT INTO fund_utilization_reports (
            project_id, submitted_by, reporting_period, total_funds_received,
            total_expenditure, remaining_funds, expense_summary, progress_update, challenges, status
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'Submitted') RETURNING id`,
          [projectId, auth.user.id, period, totalReceived, totalExp, remaining, expenseSummary, progressUpdate || null, challenges || null]
        );
        await client.query(
          `INSERT INTO fund_audit_logs (project_id, entity_type, entity_id, action, details, actor_id, actor_name)
           VALUES ($1, 'fund_report', $2, 'Utilization Report Submitted', $3, $4, $5)`,
          [projectId, ins.rows[0].id, period, auth.user.id, auth.user.name]
        );
        return { report_id: ins.rows[0].id };
      }

      throw new Error(`Unsupported action: ${action}`);
    });

    if (action === 'create_request') {
      const reqTitle = String(form.get('title') || '').trim();
      const reqAmount = Number(form.get('requested_amount') || 0);
      void sendProjectMembersAlert(
        projectId,
        `AUM CRM — Fund Request Submitted: ${reqTitle}`,
        'Fund Request Submitted',
        `<p>A funding request for <strong>${reqTitle}</strong> (<strong>₹${reqAmount.toLocaleString('en-IN')}</strong>) has been submitted by <strong>${auth.user.name}</strong>.</p>`,
        { includeStudents: true, includeFaculty: true, includeAdmins: true }
      );
    } else if (action === 'review_request') {
      const reqStatus = String(form.get('status') || '').trim();
      const approvedAmt = Number(form.get('approved_amount') || 0);
      const revRemarks = String(form.get('reviewer_remarks') || '').trim();
      void sendProjectMembersAlert(
        projectId,
        `AUM CRM — Fund Request ${reqStatus}`,
        `Fund Request ${reqStatus}`,
        `<p>Your fund request has been marked as <strong>${reqStatus}</strong> by <strong>${auth.user.name}</strong>.</p>
         ${approvedAmt > 0 ? `<p><strong>Approved Amount:</strong> ₹${approvedAmt.toLocaleString('en-IN')}</p>` : ''}
         ${revRemarks ? `<p><strong>Remarks:</strong> ${revRemarks}</p>` : ''}`,
        { includeStudents: true, includeFaculty: true }
      );
    } else if (action === 'record_disbursement') {
      const disbAmt = Number(form.get('disbursed_amount') || 0);
      const transferDate = String(form.get('transfer_date') || '').trim() || new Date().toISOString().slice(0, 10);
      const txnId = String(form.get('transaction_id') || '').trim();
      void sendProjectMembersAlert(
        projectId,
        `AUM CRM — Fund Disbursement Recorded (₹${disbAmt.toLocaleString('en-IN')})`,
        'Fund Disbursement Update',
        `<p>A disbursement of <strong>₹${disbAmt.toLocaleString('en-IN')}</strong> has been recorded on <strong>${transferDate}</strong>.</p>
         <p><strong>Transaction / UTR ID:</strong> <code>${txnId}</code><br/><strong>Recorded By:</strong> ${auth.user.name}</p>`,
        { includeStudents: true, includeFaculty: true }
      );
    } else if (action === 'verify_expense') {
      const expStatus = String(form.get('status') || '').trim();
      const expRemarks = String(form.get('reviewer_remarks') || '').trim();
      void sendProjectMembersAlert(
        projectId,
        `AUM CRM — Expense ${expStatus}`,
        `Expense ${expStatus}`,
        `<p>Your submitted expense has been marked as <strong>${expStatus}</strong> by <strong>${auth.user.name}</strong>.</p>
         ${expRemarks ? `<p><strong>Remarks:</strong> ${expRemarks}</p>` : ''}`,
        { includeStudents: true, includeFaculty: false }
      );
    }

    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to process funding action.';
    const status = msg.startsWith('FORBIDDEN:') ? 403 : 422;
    return NextResponse.json({ success: false, error: msg.replace(/^FORBIDDEN:\s*/, '') }, { status });
  }
}
