import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { withTransaction } from '@/lib/db';
import { DEFAULT_EVALUATION_CRITERIA } from '@/lib/config';
import { sendFacultyAssignmentAlert, sendProjectMembersAlert } from '@/lib/mailer';
import { generateProjectEpisodeCode } from '@/lib/services/projects';

export const maxDuration = 60;

const VALID_FUNDING_STATUSES = new Set([
  'Funding Received',
  'Funding Approved',
  'Funding Disbursed',
  'Funding Rejected',
]);

function formatInr(amount: number): string {
  return `₹ ${Math.round(amount).toLocaleString('en-IN')}`;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { success: false, error: 'Invalid form submission.' },
      { status: 400 }
    );
  }

  const title = String(formData.get('title') || '').trim();
  const tagline = String(formData.get('tagline') || '').trim();
  const department = String(formData.get('department') || '').trim();
  const category = String(formData.get('category') || 'AI / Productivity').trim();
  const description = String(formData.get('description') || '').trim();
  const mentorName = String(formData.get('mentor_name') || '').trim();
  const classTeacher = String(formData.get('class_teacher') || '').trim();
  const projectFridayWeek = String(formData.get('project_friday_week') || '').trim();
  const githubUrl = String(formData.get('github_url') || '').trim();
  const demoUrl = String(formData.get('demo_url') || '').trim();
  const teamSizeRaw = Number(formData.get('team_size') || 1);
  const teamSize = Math.min(4, Math.max(1, Number.isFinite(teamSizeRaw) ? teamSizeRaw : 1));

  if (!title || !tagline || !department || !description) {
    return NextResponse.json(
      {
        success: false,
        error: 'Project name, tagline, department, and idea overview are required.',
      },
      { status: 422 }
    );
  }

  let members: Array<{
    name?: string;
    phone?: string;
    roll_number?: string;
    department?: string;
    email?: string;
    academic_year?: string;
    photo?: string;
  }> = [];

  try {
    const parsed = JSON.parse(String(formData.get('team_members_json') || '[]'));
    if (Array.isArray(parsed)) members = parsed;
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid team members payload.' },
      { status: 422 }
    );
  }

  if (members.length === 0) {
    return NextResponse.json(
      { success: false, error: 'Member 1 (Project Lead) details are required.' },
      { status: 422 }
    );
  }

  const lead = members[0];
  const leadName = String(lead.name || '').trim();
  const leadPhone = String(lead.phone || '').trim();
  const leadRoll = String(lead.roll_number || '').trim();
  const leadDept = String(lead.department || department).trim();
  const leadEmail = String(lead.email || '').trim();
  const leadYear = String(lead.academic_year || '').trim();

  if (!leadName || !leadPhone || !leadRoll || !leadEmail || !leadYear) {
    return NextResponse.json(
      {
        success: false,
        error: 'Please fill all required fields for Member 1 (Project Lead).',
      },
      { status: 422 }
    );
  }

  // Validate Funding Details
  const fundingStatus = String(formData.get('funding_status') || '').trim();
  const fundingTitle = String(formData.get('funding_title') || '').trim();
  const fundingDescription = String(formData.get('funding_description') || '').trim();
  const fundingAmountStr = String(formData.get('funding_amount') || '').trim();
  const fundingAmount = Number(fundingAmountStr);

  if (!VALID_FUNDING_STATUSES.has(fundingStatus)) {
    return NextResponse.json(
      { success: false, error: 'Please select a valid Funding Status.' },
      { status: 422 }
    );
  }
  if (!fundingTitle || !fundingDescription) {
    return NextResponse.json(
      { success: false, error: 'Funding Title and Description are required.' },
      { status: 422 }
    );
  }
  if (!fundingAmountStr || !Number.isFinite(fundingAmount) || fundingAmount <= 0) {
    return NextResponse.json(
      { success: false, error: 'Funding Amount must be a valid positive number.' },
      { status: 422 }
    );
  }

  const isDisbursed = fundingStatus === 'Funding Disbursed';
  const transactionId = String(formData.get('transaction_id') || '').trim();
  const vendorName = String(formData.get('vendor_name') || '').trim();
  const purchaseUrl = String(formData.get('purchase_url') || '').trim();
  const invoiceFile = formData.get('invoice');

  let invoiceName: string | null = null;
  let invoiceMime: string | null = null;
  let invoiceData: string | null = null;

  if (isDisbursed) {
    if (!transactionId || !vendorName || !purchaseUrl) {
      return NextResponse.json(
        {
          success: false,
          error:
            'For Funding Disbursed, Transaction ID, Vendor / Platform Name, and Purchase Link are mandatory.',
        },
        { status: 422 }
      );
    }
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
    if (!(invoiceFile instanceof File) || invoiceFile.size <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invoice / Receipt upload (PDF, JPG, or PNG) is mandatory for Funding Disbursed.',
        },
        { status: 422 }
      );
    }
    if (invoiceFile.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'Invoice / Receipt file exceeds 10 MB limit.' },
        { status: 422 }
      );
    }
    const invExt = (invoiceFile.name.split('.').pop() || '').toLowerCase();
    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(invExt)) {
      return NextResponse.json(
        { success: false, error: 'Invoice / Receipt must be a PDF, JPG, or PNG file.' },
        { status: 422 }
      );
    }
    invoiceName = invoiceFile.name.slice(0, 255);
    invoiceMime = (invoiceFile.type || (invExt === 'pdf' ? 'application/pdf' : 'image/jpeg')).slice(0, 100);
    invoiceData = Buffer.from(await invoiceFile.arrayBuffer()).toString('base64');
  }

  // Optional Pitch Deck file
  const pitchDeck = formData.get('pitch_deck');
  let pitchDeckMeta: {
    originalName: string;
    storedFilename: string;
    size: number;
    mimeType: string;
    base64: string;
  } | null = null;

  if (pitchDeck instanceof File && pitchDeck.size > 0) {
    if (pitchDeck.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'Pitch Deck exceeds 25 MB limit.' },
        { status: 422 }
      );
    }
    const ext = (pitchDeck.name.split('.').pop() || 'pdf').toLowerCase();
    if (!['pdf', 'ppt', 'pptx'].includes(ext)) {
      return NextResponse.json(
        { success: false, error: 'Pitch Deck must be PDF, PPT, or PPTX.' },
        { status: 422 }
      );
    }
    pitchDeckMeta = {
      originalName: pitchDeck.name.slice(0, 255),
      storedFilename: `reg_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`,
      size: pitchDeck.size,
      mimeType: (pitchDeck.type || (ext === 'pdf' ? 'application/pdf' : 'application/octet-stream')).slice(0, 100),
      base64: Buffer.from(await pitchDeck.arrayBuffer()).toString('base64'),
    };
  }

  const regRef = await generateProjectEpisodeCode(department);
  const code =
    title
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'PR';
  const appliedDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
  const nowFormatted = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const initialFundingLabel =
    fundingStatus === 'Funding Rejected' ? '₹ 0' : formatInr(fundingAmount);

  const result = await withTransaction(async (client) => {
    await client.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS class_teacher VARCHAR(255)`).catch(() => {});
    await client.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_friday_week VARCHAR(50)`).catch(() => {});
    const projRes = await client.query<{ id: number }>(
      `INSERT INTO projects (
        code, title, tagline, description, lead_name, mentor_name, class_teacher, project_friday_week,
        category, department, team_size, stage, stage_badge_color, approval_status, applied_date, funding_amount,
        pitch_deck_file, github_url, demo_url, source, registration_reference
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'Approval','emerald','Approved',$12,$13,$14,$15,$16,'Funded Project Form',$17)
      RETURNING id`,
      [
        code.slice(0, 10),
        title,
        tagline,
        description,
        leadName,
        mentorName || null,
        classTeacher || null,
        projectFridayWeek || null,
        category,
        department,
        Math.max(teamSize, members.length),
        appliedDate,
        initialFundingLabel,
        pitchDeckMeta?.originalName || 'Pitch_Deck.pdf',
        githubUrl || null,
        demoUrl || null,
        regRef,
      ]
    );
    const projectId = projRes.rows[0].id;

    for (const c of DEFAULT_EVALUATION_CRITERIA) {
      await client.query(
        `INSERT INTO project_evaluation_criteria (project_id, criterion_name, max_marks, marks_awarded, is_checked, sort_order)
         VALUES ($1, $2, $3, 0, TRUE, $4)`,
        [projectId, c.criterion_name, c.max_marks, c.sort_order]
      );
    }

    for (let idx = 0; idx < members.length; idx++) {
      const m = members[idx];
      const mName = String(m.name || '').trim();
      if (!mName) continue;
      const isLead = idx === 0;
      const colors = ['purple', 'blue', 'emerald', 'amber'];
      await client.query(
        `INSERT INTO team_members (
          project_id, name, role, email, phone, department, is_lead,
          avatar_img, avatar_color, roll_number, academic_year
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          projectId,
          mName,
          isLead ? 'Project Lead' : 'Team Member',
          String(m.email || '').trim() || null,
          String(m.phone || '').trim() || null,
          String(m.department || department).trim(),
          isLead,
          m.photo ? String(m.photo) : null,
          colors[idx % colors.length],
          String(m.roll_number || '').trim() || null,
          String(m.academic_year || '').trim() || null,
        ]
      );
    }

    if (pitchDeckMeta) {
      let linkRow = await client.query<{ id: number }>(
        `SELECT id FROM project_registration_links ORDER BY id ASC LIMIT 1`
      );
      let linkId = linkRow.rows[0]?.id;
      if (!linkId) {
        const createdLink = await client.query<{ id: number }>(
          `INSERT INTO project_registration_links (secure_token, title, is_active, created_by_name)
           VALUES ($1, 'Funded Project Form', TRUE, 'System') RETURNING id`,
          [`iibc-funded-${crypto.randomBytes(4).toString('hex')}`]
        );
        linkId = createdLink.rows[0].id;
      }

      const regInsert = await client.query<{ id: number }>(
        `INSERT INTO project_registrations (
          registration_link_id, project_id, registration_reference, submission_status, source,
          leader_name, leader_email, leader_phone, leader_student_id, leader_department
        ) VALUES ($1, $2, $3, 'Approved', 'Funded Project Form', $4, $5, $6, $7, $8)
        RETURNING id`,
        [linkId, projectId, regRef, leadName, leadEmail, leadPhone, leadRoll, leadDept]
      );

      await client.query(
        `INSERT INTO registration_documents (
          registration_id, project_id, original_name, stored_filename, file_path,
          file_size, mime_type, document_type, file_data
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'pitch_deck', $8)`,
        [
          regInsert.rows[0].id,
          projectId,
          pitchDeckMeta.originalName,
          pitchDeckMeta.storedFilename,
          `/storage/uploads/registrations/${pitchDeckMeta.storedFilename}`,
          pitchDeckMeta.size,
          pitchDeckMeta.mimeType,
          pitchDeckMeta.base64,
        ]
      );
    }

    await client.query(
      `INSERT INTO funding_grants (
        project_id, grant_name, title, description, amount, amount_numeric, status,
        transaction_id, vendor_name, purchase_url, invoice_name, invoice_mime, invoice_data,
        sanctioned_date, created_by_name
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        projectId,
        fundingTitle,
        fundingTitle,
        fundingDescription,
        formatInr(fundingAmount),
        fundingAmount,
        fundingStatus,
        isDisbursed ? transactionId : null,
        isDisbursed ? vendorName : null,
        isDisbursed ? purchaseUrl : null,
        invoiceName,
        invoiceMime,
        invoiceData,
        new Date().toISOString().slice(0, 10),
        leadName,
      ]
    );

    await client.query(
      `INSERT INTO project_updates (
        project_id, title, description, author, type, icon_type, color, created_at_formatted
      ) VALUES ($1, 'Funded Project Registered', $2, $3, 'Milestone', 'check', 'emerald', $4)`,
      [
        projectId,
        `Registered via Funded Project Form (${regRef}) with ${members.length} member(s).`,
        leadName,
        nowFormatted,
      ]
    );

    await client.query(
      `INSERT INTO project_updates (
        project_id, title, description, author, type, icon_type, color, created_at_formatted
      ) VALUES ($1, $2, $3, $4, 'Funding', 'document', $5, $6)`,
      [
        projectId,
        `${fundingStatus}: ${fundingTitle} (${formatInr(fundingAmount)})`,
        isDisbursed
          ? `${fundingDescription} • Vendor: ${vendorName} • Txn ID: ${transactionId}`
          : fundingDescription,
        leadName,
        fundingStatus === 'Funding Rejected'
          ? 'red'
          : isDisbursed
            ? 'amber'
            : 'emerald',
        nowFormatted,
      ]
    );

    await client.query(
      `CREATE TABLE IF NOT EXISTS funded_project_items (
        id SERIAL PRIMARY KEY,
        project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        item_number VARCHAR(50) NOT NULL,
        item_name VARCHAR(255) NOT NULL,
        item_use TEXT NOT NULL,
        price NUMERIC(14,2) NOT NULL DEFAULT 0,
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`
    );

    await client.query(
      `CREATE TABLE IF NOT EXISTS funded_project_item_files (
        id SERIAL PRIMARY KEY,
        item_id INT NOT NULL REFERENCES funded_project_items(id) ON DELETE CASCADE,
        project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        file_name VARCHAR(255) NOT NULL,
        mime_type VARCHAR(120),
        file_size BIGINT,
        file_data TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`
    );

    let fundedItems: Array<{
      item_number?: string;
      item_name?: string;
      item_use?: string;
      price?: number;
      note?: string;
    }> = [];
    try {
      const parsedItems = JSON.parse(String(formData.get('funded_items_json') || '[]'));
      if (Array.isArray(parsedItems)) fundedItems = parsedItems;
    } catch {
      fundedItems = [];
    }

    for (let idx = 0; idx < fundedItems.length; idx++) {
      const it = fundedItems[idx];
      const itemNumber = String(it?.item_number || idx + 1).trim();
      const itemName = String(it?.item_name || '').trim();
      const itemUse = String(it?.item_use || '').trim();
      const itemPrice = Number(it?.price || 0);
      const itemNote = String(it?.note || '').trim() || null;
      if (!itemName || !itemUse || !Number.isFinite(itemPrice) || itemPrice <= 0) continue;

      const insertedItem = await client.query<{ id: number }>(
        `INSERT INTO funded_project_items (project_id, item_number, item_name, item_use, price, note)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [projectId, itemNumber.slice(0, 50), itemName.slice(0, 255), itemUse, itemPrice, itemNote]
      );
      const itemId = insertedItem.rows[0].id;

      const uploadedFiles = formData.getAll(`item_${idx}_files`);
      for (const entry of uploadedFiles) {
        if (entry instanceof File && entry.size > 0) {
          const buf = Buffer.from(await entry.arrayBuffer());
          await client.query(
            `INSERT INTO funded_project_item_files (item_id, project_id, file_name, mime_type, file_size, file_data)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [
              itemId,
              projectId,
              entry.name.slice(0, 255),
              entry.type || 'application/octet-stream',
              entry.size,
              buf.toString('base64'),
            ]
          );
        }
      }
    }

    return { projectId, regRef };
  });

  void sendProjectMembersAlert(
    result.projectId,
    `AUM CRM — Funded Project Registered: ${title}`,
    'Funded Project Registration Confirmed',
    `<p>Your funded project <strong>${title}</strong> has been registered on <strong>AUM CRM (Powered By IIBC)</strong>.</p>
     <p><strong>Project ID:</strong> <code>${result.regRef}</code><br/><strong>Funding Status:</strong> ${fundingStatus} (${formatInr(fundingAmount)})</p>`,
    { includeStudents: true, includeFaculty: true, includeAdmins: true }
  );
  if (mentorName) {
    void sendFacultyAssignmentAlert({
      facultyNames: [mentorName],
      projectId: result.projectId,
      projectTitle: title,
      projectRef: result.regRef,
      roleLabel: 'Faculty Mentor',
      assignedBy: leadName,
    });
  }
  if (classTeacher) {
    void sendFacultyAssignmentAlert({
      facultyNames: [classTeacher],
      projectId: result.projectId,
      projectTitle: title,
      projectRef: result.regRef,
      roleLabel: 'Class Teacher',
      assignedBy: leadName,
    });
  }

  return NextResponse.json(
    {
      success: true,
      project_id: result.projectId,
      reference: result.regRef,
      title,
      lead_name: leadName,
      department,
      funding_status: fundingStatus,
      funding_amount: formatInr(fundingAmount),
    },
    { status: 201 }
  );
}
