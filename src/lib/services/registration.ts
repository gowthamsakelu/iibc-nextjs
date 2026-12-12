import crypto from 'crypto';
import { query, queryOne, execute, withTransaction } from '@/lib/db';
import { sendFacultyAssignmentAlert, sendProjectMembersAlert } from '@/lib/mailer';
import { findActiveProjectForStudent, generateProjectEpisodeCode } from '@/lib/services/projects';
import { APP_CONFIG, DEFAULT_EVALUATION_CRITERIA } from '@/lib/config';

export interface RegistrationLinkRecord {
  id: number;
  secure_token: string;
  token: string;
  title: string;
  instructions: string | null;
  deadline: string | null;
  is_active: number;
  maximum_submissions: number | null;
  max_submissions: number | null;
  submission_count: number;
  actual_submissions: number;
  created_by: number | null;
  created_by_name: string;
  public_url: string;
  is_expired: boolean;
  is_full: boolean;
  created_at: string;
}

function formatLink(row: Record<string, unknown>, origin?: string): RegistrationLinkRecord {
  const token = String(row.secure_token || '');
  const deadline =
    row.deadline instanceof Date
      ? row.deadline.toISOString()
      : row.deadline
        ? String(row.deadline)
        : null;
  const maxSub = row.maximum_submissions ? Number(row.maximum_submissions) : null;
  const subCount = Number(row.submission_count || 0);
  const actualSub = Number(row.actual_submissions ?? subCount);
  const parsedDeadline = deadline ? new Date(deadline).getTime() : NaN;
  const isExpired = !Number.isNaN(parsedDeadline) ? parsedDeadline < Date.now() : false;
  const isFull = maxSub !== null && maxSub > 0 ? actualSub >= maxSub : false;
  const baseUrl = origin || APP_CONFIG.publicDomain;
  const createdAt =
    row.created_at instanceof Date
      ? row.created_at.toISOString()
      : String(row.created_at || '');

  return {
    id: Number(row.id),
    secure_token: token,
    token,
    title: String(row.title || ''),
    instructions: row.instructions ? String(row.instructions) : null,
    deadline,
    is_active: row.is_active ? 1 : 0,
    maximum_submissions: maxSub,
    max_submissions: maxSub,
    submission_count: subCount,
    actual_submissions: actualSub,
    created_by: row.created_by ? Number(row.created_by) : null,
    created_by_name: String(row.created_by_name || 'Admin'),
    public_url: `${baseUrl.replace(/\/$/, '')}/register/${token}`,
    is_expired: isExpired,
    is_full: isFull,
    created_at: createdAt,
  };
}

export async function listRegistrationLinks(origin?: string): Promise<RegistrationLinkRecord[]> {
  const rows = await query(
    `SELECT l.*,
       (SELECT COUNT(*) FROM project_registrations r WHERE r.registration_link_id = l.id) AS actual_submissions
     FROM project_registration_links l
     ORDER BY l.id DESC`
  );
  return rows.map((r) => formatLink(r, origin));
}

export async function getRegistrationLinkByTokenOrId(tokenOrId: string, origin?: string): Promise<RegistrationLinkRecord | null> {
  const isNum = /^\d+$/.test(tokenOrId);
  const row = await queryOne(
    `SELECT l.*,
       (SELECT COUNT(*) FROM project_registrations r WHERE r.registration_link_id = l.id) AS actual_submissions
     FROM project_registration_links l
     WHERE ${isNum ? 'l.id = $1' : 'l.secure_token = $1'}
     LIMIT 1`,
    [isNum ? Number(tokenOrId) : tokenOrId]
  );
  return row ? formatLink(row, origin) : null;
}

export async function createRegistrationLink(data: Record<string, unknown>, userId: number, userName: string, origin?: string) {
  const title = String(data.title || '').trim();
  if (!title) {
    return { ok: false as const, error: 'Campaign title is required' };
  }

  const token = `iibc-${crypto.randomBytes(5).toString('hex')}`;
  const maxSubRaw = data.max_submissions ?? data.maximum_submissions ?? null;
  const maxSub = maxSubRaw ? Number(maxSubRaw) : null;
  const deadline = data.deadline ? String(data.deadline).trim() || null : null;
  const isActive = data.is_active !== undefined ? Boolean(Number(data.is_active)) : true;

  const row = await queryOne(
    `INSERT INTO project_registration_links (
      secure_token, title, instructions, deadline, is_active, maximum_submissions, created_by, created_by_name
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      token,
      title,
      data.instructions ? String(data.instructions) : null,
      deadline,
      isActive,
      maxSub,
      userId,
      userName,
    ]
  );

  return { ok: true as const, link: formatLink(row!, origin), token };
}

export async function updateRegistrationLink(id: number, data: Record<string, unknown>, origin?: string) {
  const current = await queryOne(`SELECT * FROM project_registration_links WHERE id = $1 LIMIT 1`, [id]);
  if (!current) return null;

  const title = data.title !== undefined ? String(data.title).trim() : String(current.title);
  const instructions = data.instructions !== undefined ? (data.instructions ? String(data.instructions) : null) : current.instructions;
  const deadline = data.deadline !== undefined ? (data.deadline ? String(data.deadline) : null) : current.deadline;
  const maxSubRaw = data.max_submissions ?? data.maximum_submissions;
  const maxSub = maxSubRaw !== undefined ? (maxSubRaw ? Number(maxSubRaw) : null) : current.maximum_submissions;
  const isActive = data.is_active !== undefined ? Boolean(Number(data.is_active)) : Boolean(current.is_active);

  const row = await queryOne(
    `UPDATE project_registration_links
     SET title = $1, instructions = $2, deadline = $3, maximum_submissions = $4, is_active = $5, updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING *`,
    [title, instructions, deadline, maxSub, isActive, id]
  );
  return row ? formatLink(row, origin) : null;
}

export async function toggleRegistrationLinkStatus(id: number, explicitActive?: boolean, origin?: string) {
  const current = await queryOne<{ is_active: boolean }>(`SELECT is_active FROM project_registration_links WHERE id = $1`, [id]);
  if (!current) return null;
  const nextActive = explicitActive !== undefined ? explicitActive : !current.is_active;
  const row = await queryOne(
    `UPDATE project_registration_links SET is_active = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
    [nextActive, id]
  );
  return row ? formatLink(row, origin) : null;
}

export async function getLinkSubmissions(linkId: number) {
  return query(
    `SELECT r.*, p.title AS project_title, p.stage AS project_stage, p.department, p.category, p.team_size
     FROM project_registrations r
     JOIN projects p ON p.id = r.project_id
     WHERE r.registration_link_id = $1
     ORDER BY r.id DESC`,
    [linkId]
  );
}

export async function updateSubmissionStatus(submissionId: number, status: string, remarks?: string, authorName = 'Admin') {
  const sub = await queryOne<{ id: number; project_id: number; registration_reference: string }>(
    `SELECT id, project_id, registration_reference FROM project_registrations WHERE id = $1 LIMIT 1`,
    [submissionId]
  );
  if (!sub) return null;

  await execute(
    `UPDATE project_registrations SET submission_status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [status, submissionId]
  );

  if (status === 'Approved') {
    await execute(
      `UPDATE projects SET stage = 'Approved', stage_badge_color = 'green', review_status = 'Approved', approved_date = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), sub.project_id]
    );
  } else if (status === 'Rejected') {
    await execute(
      `UPDATE projects SET review_status = 'Rejected', review_decision = 'Not Approved', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [sub.project_id]
    );
  }

  await execute(
    `INSERT INTO project_updates (project_id, title, description, author, type, icon_type, color, created_at_formatted)
     VALUES ($1, $2, $3, $4, 'Approvals', 'check', $5, $6)`,
    [
      sub.project_id,
      `Registration ${status}`,
      remarks || `Submission ${sub.registration_reference} marked as ${status}.`,
      authorName,
      status === 'Approved' ? 'green' : status === 'Rejected' ? 'red' : 'amber',
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    ]
  );

  void sendProjectMembersAlert(
    sub.project_id,
    `AUM CRM — Application Status Updated: ${status}`,
    `Application ${status}`,
    `<p>Your application (Project ID: <code>${sub.registration_reference}</code>) has been marked as <strong>${status}</strong> by <strong>${authorName}</strong>.</p>
     ${remarks ? `<p><strong>Remarks:</strong> ${remarks}</p>` : ''}`,
    { includeStudents: true, includeFaculty: true }
  );

  return { submission_id: submissionId, status, project_id: sub.project_id };
}

export async function submitPublicRegistration(
  token: string,
  fields: Record<string, unknown>,
  files: { pitch_deck?: File | null; proposal_file?: File | null },
  ipAddress = ''
) {
  const link = await getRegistrationLinkByTokenOrId(token);
  if (!link) {
    return { ok: false as const, error: 'Invalid registration link.' };
  }
  if (!link.is_active) {
    return { ok: false as const, error: 'This registration campaign is currently paused.', status: 'inactive' };
  }
  if (link.is_expired) {
    return { ok: false as const, error: 'The registration deadline has passed.', status: 'expired' };
  }
  if (link.is_full) {
    return { ok: false as const, error: 'Maximum submissions reached for this campaign.', status: 'full' };
  }

  const title = String(fields.title || '').trim().slice(0, 255);
  if (title.length < 3) {
    return { ok: false as const, error: 'Project title must be at least 3 characters.' };
  }

  let teamMembers: Array<Record<string, unknown>> = [];
  if (Array.isArray(fields.team_members)) {
    teamMembers = fields.team_members as Array<Record<string, unknown>>;
  } else if (typeof fields.team_members === 'string' && fields.team_members.trim()) {
    try {
      const parsed = JSON.parse(fields.team_members);
      if (Array.isArray(parsed)) teamMembers = parsed;
    } catch {
      teamMembers = [];
    }
  }

  const leadName = (String(fields.lead_name || teamMembers[0]?.name || '').trim() || 'Student Lead').slice(0, 150);
  const leadEmail = (
    String(fields.lead_email || teamMembers[0]?.email || '').trim().toLowerCase() ||
    `lead.${Date.now()}@student.iibc.ac.in`
  ).slice(0, 150);
  const leadPhone = String(fields.lead_phone || teamMembers[0]?.phone || '').trim().slice(0, 50);
  const leadStudentId = String(fields.lead_student_id || fields.lead_roll_number || '').trim().slice(0, 50);
  const department = (String(fields.lead_department || fields.department || 'B.E. (IT)').trim() || 'B.E. (IT)').slice(0, 100);
  const cleanIp = String(ipAddress || '').split(',')[0].trim().slice(0, 50);

  // Duplicate check
  const dup = await queryOne(
    `SELECT id FROM project_registrations
     WHERE registration_link_id = $1 AND (LOWER(leader_email) = LOWER($2) OR ($3 <> '' AND leader_student_id = $3))
     LIMIT 1`,
    [link.id, leadEmail, leadStudentId]
  );
  if (dup) {
    return { ok: false as const, error: 'A registration with this student email or ID already exists for this campaign.' };
  }

  // Enforce single active project per student until current project is completed
  const leadActive = await findActiveProjectForStudent({
    email: leadEmail,
    studentId: leadStudentId,
    name: leadName,
  });
  if (leadActive) {
    return {
      ok: false as const,
      error: `${leadName} is already enrolled in an active project ("${leadActive.title}"). Students can enroll in another project once their current project is completed.`,
    };
  }
  for (const mem of teamMembers) {
    const mName = String(mem?.name || '').trim();
    const mEmail = String(mem?.email || '').trim().toLowerCase();
    const mSid = String(mem?.student_id || mem?.roll_number || '').trim();
    if (!mName && !mEmail && !mSid) continue;
    const memActive = await findActiveProjectForStudent({
      email: mEmail,
      studentId: mSid,
      name: mName,
    });
    if (memActive) {
      return {
        ok: false as const,
        error: `${mName || mEmail} is already enrolled in an active project ("${memActive.title}"). Students can enroll in another project once their current project is completed.`,
      };
    }
  }

  const category = (
    String(fields.category || '') === 'Other' && fields.other_category
      ? String(fields.other_category).trim()
      : String(fields.category || 'AI / Productivity').trim()
  ).slice(0, 100);

  const ref = await generateProjectEpisodeCode(department);
  const code = title.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || 'PR';

  // Process uploaded files
  const uploadedDocs: Array<{
    original_name: string;
    stored_filename: string;
    file_size: number;
    mime_type: string;
    document_type: string;
    file_data: string;
  }> = [];

  for (const [docType, file] of [
    ['pitch_deck', files.pitch_deck],
    ['proposal_file', files.proposal_file],
  ] as const) {
    if (file && file.size > 0) {
      if (file.size > 25 * 1024 * 1024) {
        return { ok: false as const, error: `${file.name} exceeds 25 MB limit.` };
      }
      const ext = (file.name.split('.').pop() || 'pdf').toLowerCase();
      const allowed = new Set(['pptx', 'ppt', 'pdf', 'docx', 'doc', 'png', 'jpg', 'jpeg', 'zip']);
      if (!allowed.has(ext)) {
        return { ok: false as const, error: `Unsupported file type: .${ext}` };
      }
      const buf = Buffer.from(await file.arrayBuffer());
      const storedFilename = `reg_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
      uploadedDocs.push({
        original_name: file.name.slice(0, 255),
        stored_filename: storedFilename,
        file_size: file.size,
        mime_type: (file.type || 'application/octet-stream').slice(0, 100),
        document_type: docType,
        file_data: buf.toString('base64'),
      });
    }
  }

  // Support two-step chunked upload initialization for large files (> 3 MB)
  let pendingPitchStoredFilename = '';
  if (
    uploadedDocs.length === 0 &&
    String(fields.pitch_deck_pending || '') === '1' &&
    String(fields.pitch_deck_name || '').trim()
  ) {
    const origName = String(fields.pitch_deck_name).trim().slice(0, 255);
    const pendingSize = Number(fields.pitch_deck_size || 0);
    if (pendingSize > 25 * 1024 * 1024) {
      return { ok: false as const, error: `${origName} exceeds 25 MB limit.` };
    }
    const ext = (origName.split('.').pop() || 'pdf').toLowerCase();
    const allowed = new Set(['pptx', 'ppt', 'pdf', 'docx', 'doc', 'png', 'jpg', 'jpeg', 'zip']);
    if (!allowed.has(ext)) {
      return { ok: false as const, error: `Unsupported file type: .${ext}` };
    }
    pendingPitchStoredFilename = `reg_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    uploadedDocs.push({
      original_name: origName,
      stored_filename: pendingPitchStoredFilename,
      file_size: Math.max(0, pendingSize),
      mime_type: String(fields.pitch_deck_type || (ext === 'pdf' ? 'application/pdf' : 'application/octet-stream')).slice(0, 100),
      document_type: 'pitch_deck',
      file_data: '',
    });
  }

  const pitchFileName = (
    uploadedDocs.find((d) => d.document_type === 'pitch_deck')?.original_name ||
    String(fields.pitch_deck_file || '').trim() ||
    'Pitch_Deck.pdf'
  ).slice(0, 255);

  const result = await withTransaction(async (client) => {
    const projRes = await client.query<{ id: number }>(
      `INSERT INTO projects (
        code, title, tagline, description, lead_name, mentor_name, category, department,
        team_size, stage, stage_badge_color, applied_date, pitch_deck_file,
        abstract, problem_statement, proposed_solution, objectives, innovation,
        project_type, development_stage, technologies, expected_outcomes,
        source, registration_reference, github_url, demo_url, presentation_url, other_link,
        mentor_required, preferred_mentor_expertise, mentorship_message
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'Applied','sky',$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,'Student Registration Link',$21,$22,$23,$24,$25,$26,$27,$28)
      RETURNING id`,
      [
        code.slice(0, 10),
        title,
        String(fields.tagline || '').trim().slice(0, 255),
        String(fields.abstract || fields.description || '').trim(),
        leadName,
        fields.mentor_name ? String(fields.mentor_name).trim().slice(0, 150) : null,
        category,
        department,
        Math.min(4, Math.max(1, Number(fields.team_size || teamMembers.length + 1 || 1))),
        new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        pitchFileName,
        fields.abstract ? String(fields.abstract) : null,
        fields.problem_statement ? String(fields.problem_statement) : null,
        fields.proposed_solution ? String(fields.proposed_solution) : null,
        fields.objectives ? String(fields.objectives) : null,
        fields.innovation ? String(fields.innovation) : null,
        fields.project_type ? String(fields.project_type).slice(0, 100) : null,
        fields.development_stage ? String(fields.development_stage).slice(0, 100) : null,
        fields.technologies ? String(fields.technologies) : null,
        fields.expected_outcomes ? String(fields.expected_outcomes) : null,
        ref,
        fields.github_url ? String(fields.github_url).trim().slice(0, 255) : null,
        fields.demo_url ? String(fields.demo_url).trim().slice(0, 255) : null,
        fields.presentation_url ? String(fields.presentation_url).trim().slice(0, 255) : null,
        fields.other_link ? String(fields.other_link).trim().slice(0, 255) : null,
        Boolean(fields.mentor_required),
        fields.preferred_mentor_expertise ? String(fields.preferred_mentor_expertise).slice(0, 255) : null,
        fields.mentorship_message ? String(fields.mentorship_message) : null,
      ]
    );
    const projectId = projRes.rows[0].id;

    // Seed criteria
    for (const c of DEFAULT_EVALUATION_CRITERIA) {
      await client.query(
        `INSERT INTO project_evaluation_criteria (project_id, criterion_name, max_marks, marks_awarded, is_checked, sort_order)
         VALUES ($1, $2, $3, 0, TRUE, $4)`,
        [projectId, c.criterion_name, c.max_marks, c.sort_order]
      );
    }

    // Lead + Team members
    await client.query(
      `INSERT INTO team_members (project_id, name, role, email, phone, department, is_lead, avatar_img, avatar_color, student_id, roll_number, course, class, academic_year)
       VALUES ($1, $2, 'Project Lead', $3, $4, $5, TRUE, $6, 'purple', $7, $7, $8, $9, $10)`,
      [
        projectId,
        leadName,
        leadEmail,
        leadPhone || null,
        department,
        fields.lead_avatar_img ? String(fields.lead_avatar_img) : null,
        leadStudentId || null,
        fields.lead_course ? String(fields.lead_course).slice(0, 100) : null,
        fields.lead_class ? String(fields.lead_class).slice(0, 100) : null,
        fields.lead_academic_year ? String(fields.lead_academic_year).slice(0, 50) : null,
      ]
    );

    for (const mem of teamMembers.slice(0, 3)) {
      if (mem && String(mem.name || '').trim()) {
        await client.query(
          `INSERT INTO team_members (project_id, name, role, email, phone, department, is_lead, avatar_img, avatar_color, student_id, roll_number, class, batch, academic_year)
           VALUES ($1, $2, $3, $4, $5, $6, FALSE, $7, 'blue', $8, $9, $10, $11, $12)`,
          [
            projectId,
            String(mem.name).trim().slice(0, 150),
            String(mem.role || 'Team Member').slice(0, 100),
            mem.email ? String(mem.email).trim().slice(0, 150) : null,
            mem.phone ? String(mem.phone).trim().slice(0, 50) : null,
            String(mem.department || department).slice(0, 100),
            mem.avatar_img ? String(mem.avatar_img) : null,
            mem.student_id ? String(mem.student_id).slice(0, 50) : null,
            mem.roll_number ? String(mem.roll_number).slice(0, 50) : null,
            mem.class ? String(mem.class).slice(0, 100) : null,
            mem.batch ? String(mem.batch).slice(0, 50) : null,
            mem.academic_year ? String(mem.academic_year).slice(0, 50) : null,
          ]
        );
      }
    }

    const regRes = await client.query<{ id: number }>(
      `INSERT INTO project_registrations (
        registration_link_id, project_id, registration_reference, ip_address,
        abstract, problem_statement, proposed_solution, objectives, innovation,
        technologies, development_stage, expected_outcomes,
        leader_name, leader_email, leader_phone, leader_student_id, leader_department,
        leader_course, leader_class, github_url, demo_url, presentation_url, other_link,
        documents_json
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
      RETURNING id`,
      [
        link.id,
        projectId,
        ref,
        cleanIp,
        fields.abstract ? String(fields.abstract) : null,
        fields.problem_statement ? String(fields.problem_statement) : null,
        fields.proposed_solution ? String(fields.proposed_solution) : null,
        fields.objectives ? String(fields.objectives) : null,
        fields.innovation ? String(fields.innovation) : null,
        fields.technologies ? String(fields.technologies) : null,
        fields.development_stage ? String(fields.development_stage).slice(0, 100) : null,
        fields.expected_outcomes ? String(fields.expected_outcomes) : null,
        leadName,
        leadEmail,
        leadPhone || null,
        leadStudentId || null,
        department,
        fields.lead_course ? String(fields.lead_course).slice(0, 100) : null,
        fields.lead_class ? String(fields.lead_class).slice(0, 100) : null,
        fields.github_url ? String(fields.github_url).trim().slice(0, 255) : null,
        fields.demo_url ? String(fields.demo_url).trim().slice(0, 255) : null,
        fields.presentation_url ? String(fields.presentation_url).trim().slice(0, 255) : null,
        fields.other_link ? String(fields.other_link).trim().slice(0, 255) : null,
        JSON.stringify(uploadedDocs.map((d) => ({ original_name: d.original_name, stored_filename: d.stored_filename, document_type: d.document_type }))),
      ]
    );
    const registrationId = regRes.rows[0].id;

    for (const d of uploadedDocs) {
      await client.query(
        `INSERT INTO registration_documents (
          registration_id, project_id, original_name, stored_filename, file_path,
          file_size, mime_type, document_type, file_data
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          registrationId,
          projectId,
          d.original_name,
          d.stored_filename,
          `/storage/uploads/registrations/${d.stored_filename}`,
          d.file_size,
          d.mime_type,
          d.document_type,
          d.file_data,
        ]
      );
    }

    await client.query(
      `UPDATE project_registration_links SET submission_count = submission_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [link.id]
    );

    await client.query(
      `INSERT INTO project_updates (project_id, title, description, author, type, icon_type, color, created_at_formatted)
       VALUES ($1, 'Student Portal Registration', $2, $3, 'Approvals', 'check', 'blue', $4)`,
      [
        projectId,
        `Submitted via campaign "${link.title}" (Ref: ${ref}).`,
        leadName,
        new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      ]
    );

    await client.query(
      `INSERT INTO notifications (project_id, title, message, type, time_ago, is_read)
       VALUES ($1, $2, $3, 'alert', 'Just now', FALSE)`,
      [
        projectId,
        `New Application: ${title}`.slice(0, 255),
        `${leadName} (${department}) submitted via public registration link (${ref}).`,
      ]
    );

    return { projectId, registrationId };
  });

  void sendProjectMembersAlert(
    result.projectId,
    `AUM CRM — Application Registered: ${title}`,
    'Application Registration Confirmed',
    `<p>Thank you for registering <strong>${title}</strong> on <strong>AUM CRM (Powered By IIBC)</strong>.</p>
     <p><strong>Project ID:</strong> <code>${ref}</code><br/><strong>Lead:</strong> ${leadName} (${department})</p>
     <p>You will receive email updates as your application progresses through review and incubation stages.</p>`,
    { includeStudents: true, includeFaculty: true, includeAdmins: true }
  );
  if (fields.mentor_name) {
    void sendFacultyAssignmentAlert({
      facultyNames: [String(fields.mentor_name)],
      projectId: result.projectId,
      projectTitle: title,
      projectRef: ref,
      roleLabel: 'Faculty Mentor',
      assignedBy: leadName,
    });
  }

  return {
    ok: true as const,
    reference: ref,
    reference_number: ref,
    project_id: result.projectId,
    registration_id: result.registrationId,
    pending_pitch_stored_filename: pendingPitchStoredFilename || undefined,
    title,
    lead_name: leadName,
    lead_email: leadEmail,
    submission_time: new Date().toLocaleString(),
  };
}
