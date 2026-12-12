import { query, queryOne, execute, withTransaction } from '@/lib/db';
import { DEFAULT_EVALUATION_CRITERIA, STAGE_BADGE_COLORS } from '@/lib/config';
import { AuthUser, isFaculty, isStudent, isAdminOrSuperAdmin } from '@/lib/auth';

export interface ProjectAsset {
  id: string;
  name: string;
  type: 'hardware' | 'money';
  amount?: string;
  category?: string;
  tag_number: string;
  allotted_to?: string;
  allotted_date: string;
  returned_date?: string;
  status: string;
  specifications?: string;
  notes?: string;
}

export interface ProjectRecord {
  id: number;
  code: string;
  title: string;
  tagline: string;
  description: string;
  lead_user_id: number | null;
  lead_name: string;
  mentor_name: string | null;
  class_teacher: string | null;
  category: string;
  department: string;
  team_size: number;
  stage: string;
  stage_badge_color: string;
  applied_date: string;
  approved_date: string | null;
  started_date: string | null;
  review_decision: string;
  total_score: number;
  funding_amount: string;
  pitch_deck_file: string;
  pitch_deck_url?: string;
  pitch_deck_type?: string;
  pitch_deck_size?: number;
  evaluation_remarks: string;
  project_note: string;
  abstract: string | null;
  problem_statement: string | null;
  proposed_solution: string | null;
  objectives: string | null;
  innovation: string | null;
  project_type: string | null;
  development_stage: string | null;
  technologies: string | null;
  expected_outcomes: string | null;
  source: string;
  registration_reference: string | null;
  github_url: string | null;
  demo_url: string | null;
  presentation_url: string | null;
  other_link: string | null;
  mentor_required: boolean;
  preferred_mentor_expertise: string | null;
  mentorship_message: string | null;
  review_status: string;
  allotted_assets: ProjectAsset[];
  is_archived: number;
  documents?: Record<string, unknown>[];
  created_at: string;
}

export function getBranchPrefix(department?: string | null): string {
  const dept = String(department || '').trim().toUpperCase();
  if (!dept) return 'PR';
  if (dept.startsWith('B.E') || dept.startsWith('BE ') || dept === 'BE') return 'BE';
  if (dept.startsWith('B.TECH') || dept.startsWith('BTECH')) return 'BT';
  if (dept.includes('BCA') || dept.includes('BACHELOR OF COMPUTER')) return 'BC';
  if (dept.includes('MCA') || dept.includes('MASTER OF COMPUTER')) return 'MC';
  if (dept.startsWith('B.SC') || dept.startsWith('BSC')) return 'BS';
  if (dept.startsWith('M.SC') || dept.startsWith('MSC')) return 'MS';
  if (dept.startsWith('M.TECH') || dept.startsWith('MTECH')) return 'MT';
  if (dept.startsWith('DSY')) return 'DS';
  if (dept.startsWith('PH.D') || dept.startsWith('PHD')) return 'PH';
  const letters = dept.replace(/[^A-Z]/g, '');
  return (letters.slice(0, 2) || 'PR').padEnd(2, 'X');
}

export function formatProjectUniqueId(
  rawRef: string | null | undefined,
  _department?: string | null
): string | null {
  const ref = String(rawRef || '').trim();
  if (!ref) return null;
  const branchMatch = ref.match(/^[A-Z]{2}\s*([0-9]{6})$/);
  if (branchMatch) return branchMatch[1];
  if (/^[0-9]{1,6}$/.test(ref)) {
    return ref.padStart(6, '0');
  }
  return ref;
}

function formatProject(row: Record<string, unknown>): ProjectRecord {
  let assets: ProjectAsset[] = [];
  if (Array.isArray(row.allotted_assets)) {
    assets = row.allotted_assets as ProjectAsset[];
  } else if (typeof row.allotted_assets === 'string') {
    try {
      assets = JSON.parse(row.allotted_assets);
    } catch {
      assets = [];
    }
  }

  return {
    id: Number(row.id),
    code: String(row.code || 'PR'),
    title: String(row.title || ''),
    tagline: String(row.tagline || ''),
    description: String(row.description || ''),
    lead_user_id: row.lead_user_id ? Number(row.lead_user_id) : null,
    lead_name: String(row.lead_name || ''),
    mentor_name: row.mentor_name ? String(row.mentor_name) : null,
    class_teacher: row.class_teacher ? String(row.class_teacher) : null,
    category: String(row.category || 'AI / Productivity'),
    department: String(row.department || 'B.E. (IT)'),
    team_size: Number(row.team_size || 1),
    stage: String(row.stage || 'Applied'),
    stage_badge_color: String(row.stage_badge_color || 'sky'),
    applied_date: String(row.applied_date || '28 Oct'),
    approved_date: row.approved_date ? String(row.approved_date) : null,
    started_date: row.started_date ? String(row.started_date) : null,
    review_decision: String(row.review_decision || 'Recommended for Approval'),
    total_score: Number(row.total_score || 0),
    funding_amount: String(row.funding_amount && row.funding_amount !== '₹ 5,00,000' ? row.funding_amount : '₹ 0'),
    pitch_deck_file: String(row.pitch_deck_file || 'Pitch_Deck.pptx'),
    evaluation_remarks: String(row.evaluation_remarks || ''),
    project_note: String(row.project_note || ''),
    abstract: row.abstract ? String(row.abstract) : null,
    problem_statement: row.problem_statement ? String(row.problem_statement) : null,
    proposed_solution: row.proposed_solution ? String(row.proposed_solution) : null,
    objectives: row.objectives ? String(row.objectives) : null,
    innovation: row.innovation ? String(row.innovation) : null,
    project_type: row.project_type ? String(row.project_type) : null,
    development_stage: row.development_stage ? String(row.development_stage) : null,
    technologies: row.technologies ? String(row.technologies) : null,
    expected_outcomes: row.expected_outcomes ? String(row.expected_outcomes) : null,
    source: String(row.source || 'Direct / Manual'),
    registration_reference: row.registration_reference
      ? formatProjectUniqueId(
          String(row.registration_reference),
          row.department ? String(row.department) : null
        )
      : null,
    github_url: row.github_url ? String(row.github_url) : null,
    demo_url: row.demo_url ? String(row.demo_url) : null,
    presentation_url: row.presentation_url ? String(row.presentation_url) : null,
    other_link: row.other_link ? String(row.other_link) : null,
    mentor_required: Boolean(row.mentor_required),
    preferred_mentor_expertise: row.preferred_mentor_expertise ? String(row.preferred_mentor_expertise) : null,
    mentorship_message: row.mentorship_message ? String(row.mentorship_message) : null,
    review_status: String(row.review_status || 'Pending Review'),
    allotted_assets: assets,
    is_archived: row.is_archived ? 1 : 0,
    created_at: String(row.created_at || ''),
  };
}

function cleanPersonName(name: string): string {
  return String(name || '')
    .trim()
    .replace(/^(dr\.|prof\.|shri|mr\.|ms\.|mrs\.)\s*/i, '')
    .trim()
    .toLowerCase();
}

function buildRoleScopeWhere(
  user?: AuthUser | null,
  includeLookupAllocations = false
): { sql: string; params: unknown[] } {
  if (!user || isAdminOrSuperAdmin(user)) {
    return { sql: '', params: [] };
  }

  if (isFaculty(user)) {
    const rawName = (user.name || '').trim().toLowerCase();
    const cleaned = cleanPersonName(user.name || '');
    const lookupFilter = includeLookupAllocations
      ? ''
      : `AND COALESCE(ma.meeting_topic, '') <> 'Project Lookup Allocation'`;
    return {
      sql: `is_archived = FALSE AND (
        LOWER(TRIM(COALESCE(mentor_name, ''))) = $1
        OR ($1 <> '' AND LOWER(COALESCE(mentor_name, '')) LIKE '%' || $1 || '%')
        OR ($2 <> '' AND LOWER(TRIM(REGEXP_REPLACE(COALESCE(mentor_name, ''), '^(dr\\.|prof\\.|shri|mr\\.|ms\\.|mrs\\.)\\s*', '', 'i'))) = $2)
        OR ($2 <> '' AND LOWER(COALESCE(mentor_name, '')) LIKE '%' || $2 || '%')
        OR LOWER(TRIM(COALESCE(class_teacher, ''))) = $1
        OR ($1 <> '' AND LOWER(COALESCE(class_teacher, '')) LIKE '%' || $1 || '%')
        OR ($2 <> '' AND LOWER(TRIM(REGEXP_REPLACE(COALESCE(class_teacher, ''), '^(dr\\.|prof\\.|shri|mr\\.|ms\\.|mrs\\.)\\s*', '', 'i'))) = $2)
        OR ($2 <> '' AND LOWER(COALESCE(class_teacher, '')) LIKE '%' || $2 || '%')
        OR EXISTS (SELECT 1 FROM mentor_allocations ma WHERE ma.project_id = projects.id AND ma.faculty_id = $3 ${lookupFilter})
      )`,
      params: [rawName, cleaned, user.id],
    };
  }

  if (isStudent(user)) {
    const email = (user.email || '').trim().toLowerCase();
    const empId = (user.emp_id || '').trim().toLowerCase();
    const userName = (user.name || '').trim().toLowerCase();
    return {
      sql: `is_archived = FALSE AND (
        lead_user_id = $1
        OR ($2 <> '' AND EXISTS (
          SELECT 1 FROM project_registrations pr
          WHERE pr.project_id = projects.id
            AND LOWER(TRIM(COALESCE(pr.leader_email, ''))) = $2
        ))
        OR EXISTS (
          SELECT 1 FROM team_members tm
          WHERE tm.project_id = projects.id
            AND (
              tm.user_id = $1
              OR ($2 <> '' AND LOWER(TRIM(COALESCE(tm.email, ''))) = $2)
              OR ($3 <> '' AND (LOWER(TRIM(COALESCE(tm.student_id, ''))) = $3 OR LOWER(TRIM(COALESCE(tm.roll_number, ''))) = $3))
              OR ($4 <> '' AND LOWER(TRIM(COALESCE(tm.name, ''))) = $4)
            )
        )
      )`,
      params: [user.id, email, empId, userName],
    };
  }

  return { sql: '', params: [] };
}

export async function userCanAccessProject(user: AuthUser, projectId: number): Promise<boolean> {
  if (isAdminOrSuperAdmin(user)) return true;
  const scope = buildRoleScopeWhere(user, true);
  if (!scope.sql) return true;
  const idx = scope.params.length + 1;
  const row = await queryOne<{ id: number }>(
    `SELECT id FROM projects WHERE id = $${idx} AND (${scope.sql}) LIMIT 1`,
    [...scope.params, projectId]
  );
  return Boolean(row);
}

export async function getProjectCounts(user?: AuthUser | null) {
  const scope = buildRoleScopeWhere(user);
  const whereClause = scope.sql ? `WHERE ${scope.sql}` : '';
  const rows = await query<{ stage: string; is_archived: boolean; cnt: string }>(
    `SELECT stage, is_archived, COUNT(*)::text AS cnt FROM projects ${whereClause} GROUP BY stage, is_archived`,
    scope.params
  );
  const counts: Record<string, number> = {
    All: 0,
    New: 0,
    Approved: 0,
    'Re-Assessment': 0,
    'Re assignment': 0,
    Applied: 0,
    'In Review': 0,
    Presentation: 0,
    Development: 0,
    Incubation: 0,
    Archived: 0,
  };

  for (const r of rows) {
    const c = Number(r.cnt || 0);
    if (r.is_archived) {
      counts.Archived += c;
      continue;
    }
    counts.All += c;
    const s = (r.stage || '').toLowerCase();
    if (s === 'applied' || s === 'new') {
      counts.Applied += c;
      counts.New += c;
    } else if (s === 'in review' || s === 'review') {
      counts['In Review'] += c;
      counts['Re-Assessment'] += c;
      counts['Re assignment'] += c;
    } else if (s === 'presentation') {
      counts.Presentation += c;
      counts.New += c;
    } else if (s === 'approved' || s === 'approval') {
      counts.Approved += c;
    } else if (s === 'development') {
      counts.Development += c;
      counts.Approved += c;
    } else if (s === 'incubation') {
      counts.Incubation += c;
      counts.Approved += c;
    }
  }
  return counts;
}

function applyPitchDeckDoc(
  project: ProjectRecord,
  docs: Array<Record<string, unknown>>
) {
  if (docs.length > 0) {
    const pitchDoc =
      docs.find((d) => String(d.document_type || '') === 'pitch_deck') ||
      docs.find((d) => String(d.original_name || '').toLowerCase().endsWith('.pdf')) ||
      docs[0];
    if (pitchDoc) {
      const origName = String(pitchDoc.original_name || project.pitch_deck_file || 'Pitch_Deck.pdf');
      const storedName = String(pitchDoc.stored_filename || '').trim();
      const mime = String(pitchDoc.mime_type || '').toLowerCase();
      const extFromName = (origName.split('.').pop() || '').toLowerCase();
      const extFromStored = (storedName.split('.').pop() || '').toLowerCase();
      const resolvedExt =
        mime.includes('pdf') || extFromName === 'pdf' || extFromStored === 'pdf'
          ? 'pdf'
          : extFromName || extFromStored || 'pptx';

      project.pitch_deck_file = origName;
      if (storedName) {
        project.pitch_deck_url = `/api/uploads/registrations/${storedName}`;
      }
      project.pitch_deck_type = resolvedExt;
      project.pitch_deck_size = Number(pitchDoc.file_size || 0);
      return;
    }
  }

  if (project.pitch_deck_file.toLowerCase().endsWith('.pdf')) {
    project.pitch_deck_url = '/assets/samples/reg_sample_presentation.pdf';
    project.pitch_deck_type = 'pdf';
  }
}

export async function listProjects(
  filters: {
    stage?: string;
    search?: string;
    department?: string;
    category?: string;
    archived?: string;
  } = {},
  user?: AuthUser | null
): Promise<ProjectRecord[]> {
  const scope = buildRoleScopeWhere(user);
  const whereClause = scope.sql ? `WHERE ${scope.sql}` : '';
  const rows = await query(`SELECT * FROM projects ${whereClause} ORDER BY id DESC`, scope.params);
  let list = rows.map(formatProject);

  if (list.length > 0) {
    const projectIds = list.map((p) => p.id);
    const docRows = await query(
      `SELECT id, project_id, original_name, stored_filename, file_path, file_size, mime_type, document_type, created_at
       FROM registration_documents
       WHERE project_id = ANY($1::int[])
       ORDER BY id DESC`,
      [projectIds]
    );
    const docsByProject = new Map<number, Array<Record<string, unknown>>>();
    for (const d of docRows) {
      const pid = Number(d.project_id);
      if (!docsByProject.has(pid)) docsByProject.set(pid, []);
      docsByProject.get(pid)!.push(d);
    }
    for (const p of list) {
      applyPitchDeckDoc(p, docsByProject.get(p.id) || []);
    }
  }

  const showArchived = filters.archived === '1' || (filters.stage || '').toLowerCase() === 'archived';
  if (showArchived) {
    list = list.filter((p) => p.is_archived === 1);
  } else {
    list = list.filter((p) => p.is_archived === 0);
  }

  const stage = (filters.stage || 'All').trim();
  if (stage && stage !== 'All' && stage.toLowerCase() !== 'archived') {
    const sl = stage.toLowerCase();
    list = list.filter((p) => {
      const ps = p.stage.toLowerCase();
      if (sl === 'new') return ps === 'applied' || ps === 'presentation' || ps === 'new';
      if (sl === 'approved') return ps === 'approved' || ps === 'approval' || ps === 'incubation' || ps === 'development';
      if (sl === 're-assessment' || sl === 're assignment') return ps === 'in review' || ps === 'review';
      if (sl === 'mentoring') return Boolean(p.mentor_name);
      if (sl === 'rejected') return p.review_decision.toLowerCase().includes('not approved');
      if (sl === 'completed') return ps === 'completed' || ps === 'incubation';
      return ps === sl;
    });
  }

  if (filters.department && filters.department !== 'All') {
    const dl = filters.department.toLowerCase();
    list = list.filter((p) => p.department.toLowerCase() === dl);
  }

  if (filters.category && filters.category !== 'All') {
    const cl = filters.category.toLowerCase();
    list = list.filter((p) => p.category.toLowerCase() === cl);
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.lead_name.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.stage.toLowerCase().includes(q) ||
        (p.mentor_name || '').toLowerCase().includes(q)
    );
  }

  return list;
}

export function getIsoWeekNumber(date: Date = new Date()): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/**
 * Generates a 6-digit unique project ID (random numeric).
 * Example: 482193
 */
export async function generateProjectEpisodeCode(
  _department?: string | null,
  _date: Date = new Date(),
  _customWeek?: number | null
): Promise<string> {
  const existing = await query<{ registration_reference: string }>(
    `SELECT registration_reference FROM projects WHERE registration_reference IS NOT NULL
     UNION
     SELECT registration_reference FROM project_registrations WHERE registration_reference IS NOT NULL`
  ).catch(() => []);

  const used = new Set<string>();
  for (const row of existing) {
    const ref = String(row.registration_reference || '').trim();
    if (/^[0-9]{6}$/.test(ref)) used.add(ref);
  }

  for (let i = 0; i < 50; i++) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000));
    if (!used.has(candidate)) return candidate;
  }
  let n = 100000;
  while (used.has(String(n)) && n <= 999999) n++;
  return String(n);
}

/**
 * Finds an active (non-archived) project by Project ID, registration_reference,
 * formatted code (e.g. "BE - 482193"), or numeric ID.
 */
export async function findActiveProjectByProjectId(
  rawQuery: string
): Promise<Record<string, unknown> | null> {
  const q = String(rawQuery || '').trim();
  if (!q) return null;

  const digitsMatch = q.match(/(\d{4,})$/) || q.match(/^(\d+)$/);
  const digits = digitsMatch ? digitsMatch[1] : '';

  if (digits) {
    const padded = digits.padStart(6, '0');
    const stripped = digits.replace(/^0+/, '') || '0';
    const numericId = Number(digits);
    const byDigits = await queryOne(
      `SELECT * FROM projects
       WHERE is_archived = FALSE
         AND (
           LOWER(TRIM(COALESCE(registration_reference, ''))) = LOWER(TRIM($1))
           OR REGEXP_REPLACE(COALESCE(registration_reference, ''), '[^0-9]', '', 'g') = $2
           OR REGEXP_REPLACE(COALESCE(registration_reference, ''), '[^0-9]', '', 'g') = $3
           OR LTRIM(REGEXP_REPLACE(COALESCE(registration_reference, ''), '[^0-9]', '', 'g'), '0') = $4
           OR id = $5
         )
       ORDER BY id DESC
       LIMIT 1`,
      [q, digits, padded, stripped, Number.isSafeInteger(numericId) ? numericId : -1]
    );
    if (byDigits) return byDigits;
  }

  return queryOne(
    `SELECT * FROM projects
     WHERE is_archived = FALSE
       AND (
         LOWER(TRIM(COALESCE(registration_reference, ''))) = LOWER(TRIM($1))
         OR LOWER(TRIM(code || '-' || id::text)) = LOWER(TRIM($1))
         OR LOWER(TRIM(code)) = LOWER(TRIM($1))
       )
     ORDER BY id DESC
     LIMIT 1`,
    [q]
  );
}

export async function getProjectDetail(id: number, viewer?: AuthUser | null) {
  const row = await queryOne(`SELECT * FROM projects WHERE id = $1 LIMIT 1`, [id]);
  if (!row) return null;

  const project = formatProject(row);

  const studentViewer = isStudent(viewer);

  let [criteria, updates, fundingGrants, team, docs, facultyEvaluations] = await Promise.all([
    query(
      `SELECT * FROM project_evaluation_criteria WHERE project_id = $1 ORDER BY sort_order ASC, id ASC`,
      [id]
    ),
    query(
      `SELECT * FROM project_updates WHERE project_id = $1 ORDER BY id DESC`,
      [id]
    ),
    studentViewer
      ? Promise.resolve([])
      : query(
          `SELECT id, project_id, grant_amount, tranche_phase, disbursement_status,
                  title, description, transaction_id, vendor_name, purchase_url,
                  invoice_name, invoice_mime, invoice_data, created_by_name, remarks, created_at
           FROM funding_grants
           WHERE project_id = $1
           ORDER BY id DESC`,
          [id]
        ).catch(() => []),
    query(
      `SELECT * FROM team_members WHERE project_id = $1 ORDER BY is_lead DESC, id ASC`,
      [id]
    ),
    query(
      `SELECT id, original_name, stored_filename, file_path, file_size, mime_type, document_type, created_at
       FROM registration_documents
       WHERE project_id = $1
          OR registration_id IN (SELECT id FROM project_registrations WHERE project_id = $1)
       ORDER BY id DESC`,
      [id]
    ),
    studentViewer
      ? Promise.resolve([])
      : query(
          `SELECT e.id, e.project_id, e.evaluator_id,
                  COALESCE(e.evaluator_name, u.name, 'Faculty Evaluator') AS evaluator_name,
                  u.designation AS evaluator_designation,
                  u.department AS evaluator_department,
                  e.review_stage, e.review_decision, e.total_score, e.remarks, e.scores_json, e.evaluated_at
           FROM evaluations e
           LEFT JOIN users u ON u.id = e.evaluator_id
           WHERE e.project_id = $1
           ORDER BY e.evaluated_at DESC, e.id DESC`,
          [id]
        ).catch(() => []),
  ]);

  // If project has no criteria rows yet, batch-initialize from template in one query
  if (criteria.length === 0 && DEFAULT_EVALUATION_CRITERIA.length > 0) {
    const placeholders: string[] = [];
    const params: unknown[] = [id];
    DEFAULT_EVALUATION_CRITERIA.forEach((c, idx) => {
      const base = idx * 3 + 2;
      placeholders.push(`($1, $${base}, $${base + 1}, 0, TRUE, $${base + 2})`);
      params.push(c.criterion_name, c.max_marks, c.sort_order);
    });
    await execute(
      `INSERT INTO project_evaluation_criteria (project_id, criterion_name, max_marks, marks_awarded, is_checked, sort_order)
       VALUES ${placeholders.join(', ')}`,
      params
    );
    criteria = await query(
      `SELECT * FROM project_evaluation_criteria WHERE project_id = $1 ORDER BY sort_order ASC, id ASC`,
      [id]
    );
  } else {
    // Normalize legacy 100-mark criteria to the 50-mark scale
    const currentSum = criteria.reduce((sum, c) => sum + Number(c.max_marks || 0), 0);
    if (currentSum === 100) {
      await Promise.all(
        criteria.map((c) => {
          const def = DEFAULT_EVALUATION_CRITERIA.find(
            (d) => d.sort_order === Number(c.sort_order) || d.criterion_name === c.criterion_name
          );
          const newMax = def ? def.max_marks : Math.max(1, Math.round(Number(c.max_marks || 10) / 2));
          const clampedAwarded = Math.min(Number(c.marks_awarded || 0), newMax);
          c.max_marks = newMax;
          c.marks_awarded = clampedAwarded;
          return execute(
            `UPDATE project_evaluation_criteria SET max_marks = $1, marks_awarded = $2 WHERE id = $3`,
            [newMax, clampedAwarded, c.id]
          );
        })
      );
    }
  }

  const hasMonetaryAsset =
    Array.isArray(project.allotted_assets) &&
    project.allotted_assets.some((a) => {
      const rec = a as unknown as Record<string, unknown>;
      const amt = Number(rec?.amount || 0);
      const label = String(rec?.type || rec?.category || rec?.name || rec?.title || '');
      return amt > 0 || /fund|grant|seed|money|capital/i.test(label);
    });
  const totalApproved = fundingGrants
    .filter((g) => ['Funding Approved', 'Funding Received', 'Approved'].includes(String(g.disbursement_status || '')))
    .reduce((sum, g) => sum + Number(g.grant_amount || 0), 0);
  const totalDisbursed = fundingGrants
    .filter((g) => ['Funding Disbursed', 'Disbursed'].includes(String(g.disbursement_status || '')))
    .reduce((sum, g) => sum + Number(g.grant_amount || 0), 0);
  const effectiveApproved = totalApproved > 0 ? totalApproved : Number(project.funding_amount || 0);
  const fundingSummary = {
    total_approved: effectiveApproved,
    total_disbursed: totalDisbursed,
    remaining_balance: Math.max(0, effectiveApproved - totalDisbursed),
  };
  const fundingAllocated =
    fundingGrants.length > 0 || Number(project.funding_amount || 0) > 0 || hasMonetaryAsset;

  const projectWithFunding = {
    ...project,
    funding_grants: fundingGrants,
    funding_allocated: fundingAllocated,
    funding_summary: fundingSummary,
  };

  if (!projectWithFunding.class_teacher) {
    const leadClass = String((team.find((m) => m.is_lead) || team[0])?.class || projectWithFunding.department || '').trim();
    if (leadClass) {
      const ctRow = await queryOne<{ full_name: string }>(
        `SELECT full_name FROM faculty_registrations
         WHERE COALESCE(status, 'Active') = 'Active'
           AND COALESCE(class_teacher_of, '') <> ''
           AND (LOWER(TRIM(class_teacher_of)) = LOWER(TRIM($1)) OR LOWER(TRIM(department)) = LOWER(TRIM($2)))
         ORDER BY id DESC LIMIT 1`,
        [leadClass, projectWithFunding.department || '']
      ).catch(() => null);
      if (ctRow?.full_name) {
        projectWithFunding.class_teacher = ctRow.full_name;
      }
    }
  }

  if (docs.length > 0) {
    projectWithFunding.documents = docs;
  }
  applyPitchDeckDoc(projectWithFunding, docs);

  const safeUpdates = studentViewer
    ? updates.map((u) => {
        const titleStr = String(u.title || '');
        const typeStr = String(u.type || '');
        if (typeStr === 'Evaluation' || titleStr.toLowerCase().includes('evaluation')) {
          return { ...u, author: 'Evaluation Committee' };
        }
        return u;
      })
    : updates;

  let isLookupOnly = false;
  if (viewer && isFaculty(viewer)) {
    const rawUser = (viewer.name || '').trim().toLowerCase();
    const cleanUser = cleanPersonName(viewer.name || '');
    const rawMentor = String(projectWithFunding.mentor_name || '').trim().toLowerCase();
    const cleanMentor = cleanPersonName(String(projectWithFunding.mentor_name || ''));
    const rawTeacher = String(projectWithFunding.class_teacher || '').trim().toLowerCase();
    const cleanTeacher = cleanPersonName(String(projectWithFunding.class_teacher || ''));

    const matchesMentor = Boolean(
      rawMentor &&
        ((rawUser && (rawMentor === rawUser || rawMentor.includes(rawUser) || rawUser.includes(rawMentor))) ||
          (cleanUser && cleanMentor && (cleanMentor === cleanUser || cleanMentor.includes(cleanUser))))
    );
    const matchesTeacher = Boolean(
      rawTeacher &&
        ((rawUser && (rawTeacher === rawUser || rawTeacher.includes(rawUser) || rawUser.includes(rawTeacher))) ||
          (cleanUser && cleanTeacher && (cleanTeacher === cleanUser || cleanTeacher.includes(cleanUser))))
    );
    isLookupOnly = !matchesMentor && !matchesTeacher;
  }

  const enrichedTeam = await attachMemberProjectCounts(team);

  return {
    project: projectWithFunding,
    criteria,
    updates: safeUpdates,
    team: enrichedTeam,
    faculty_evaluations: facultyEvaluations,
    funding_grants: fundingGrants,
    is_lookup_only: isLookupOnly,
  };
}

export async function findActiveProjectForStudent(
  identifiers: {
    userId?: number | null;
    email?: string | null;
    studentId?: string | null;
    rollNumber?: string | null;
    name?: string | null;
  },
  excludeProjectId?: number
): Promise<{ project_id: number; title: string } | null> {
  const uid = Number(identifiers.userId || 0);
  const email = String(identifiers.email || '').trim().toLowerCase();
  const sid = String(identifiers.studentId || '').trim().toLowerCase();
  const roll = String(identifiers.rollNumber || '').trim().toLowerCase();
  const name = String(identifiers.name || '').trim().toLowerCase();

  if (!uid && !email && !sid && !roll && !name) return null;

  const row = await queryOne<{ id: number; title: string }>(
    `SELECT p.id, p.title
     FROM projects p
     WHERE p.is_archived = FALSE
       AND LOWER(TRIM(COALESCE(p.stage, ''))) NOT IN ('completed', 'incubation', 'rejected', 'not approved')
       AND p.id <> $6
       AND (
         ($1 > 0 AND p.lead_user_id = $1)
         OR ($2 <> '' AND EXISTS (
           SELECT 1 FROM project_registrations pr
           WHERE pr.project_id = p.id AND LOWER(TRIM(COALESCE(pr.leader_email, ''))) = $2
         ))
         OR EXISTS (
           SELECT 1 FROM team_members tm
           WHERE tm.project_id = p.id
             AND (
               ($1 > 0 AND tm.user_id = $1)
               OR ($2 <> '' AND LOWER(TRIM(COALESCE(tm.email, ''))) = $2)
               OR ($3 <> '' AND LOWER(TRIM(COALESCE(tm.student_id, ''))) = $3)
               OR ($4 <> '' AND LOWER(TRIM(COALESCE(tm.roll_number, ''))) = $4)
               OR ($5 <> '' AND LOWER(TRIM(COALESCE(tm.name, ''))) = $5)
             )
         )
       )
     ORDER BY p.id DESC
     LIMIT 1`,
    [uid > 0 ? uid : 0, email, sid, roll, name, Number(excludeProjectId || -1)]
  ).catch(() => null);

  return row ? { project_id: Number(row.id), title: String(row.title || 'Project') } : null;
}

async function attachMemberProjectCounts(
  team: Record<string, unknown>[]
): Promise<Record<string, unknown>[]> {
  if (!Array.isArray(team) || team.length === 0) return team;
  try {
    const allMemberRows = await query<{
      project_id: number;
      title: string;
      stage: string;
      registration_reference: string | null;
      user_id: number | null;
      email: string | null;
      student_id: string | null;
      roll_number: string | null;
      name: string | null;
    }>(
      `SELECT DISTINCT tm.project_id, p.title, p.stage, p.registration_reference,
              tm.user_id, LOWER(TRIM(COALESCE(tm.email, ''))) AS email,
              LOWER(TRIM(COALESCE(tm.student_id, ''))) AS student_id,
              LOWER(TRIM(COALESCE(tm.roll_number, ''))) AS roll_number,
              LOWER(TRIM(COALESCE(tm.name, ''))) AS name
       FROM team_members tm
       JOIN projects p ON p.id = tm.project_id
       WHERE p.is_archived = FALSE
       ORDER BY tm.project_id ASC`
    );

    const completedStages = new Set(['completed', 'incubation', 'rejected', 'not approved']);

    return team.map((m) => {
      const uid = Number(m.user_id || 0);
      const email = String(m.email || '').trim().toLowerCase();
      const sid = String(m.student_id || '').trim().toLowerCase();
      const roll = String(m.roll_number || '').trim().toLowerCase();
      const name = String(m.name || '').trim().toLowerCase();

      const matchedProjects = new Map<number, { id: number; title: string; stage: string; registration_reference: string | null }>();
      for (const r of allMemberRows) {
        if (
          (uid > 0 && Number(r.user_id || 0) === uid) ||
          (email && r.email === email) ||
          (sid && r.student_id === sid) ||
          (roll && r.roll_number === roll) ||
          (name && r.name === name)
        ) {
          const pid = Number(r.project_id);
          if (!matchedProjects.has(pid)) {
            matchedProjects.set(pid, {
              id: pid,
              title: String(r.title || 'Project'),
              stage: String(r.stage || 'Applied'),
              registration_reference: r.registration_reference ? String(r.registration_reference) : null,
            });
          }
        }
      }
      const list = Array.from(matchedProjects.values());
      const ongoingList = list.filter((p) => !completedStages.has(p.stage.toLowerCase().trim()));
      const ongoingCount = Math.max(1, ongoingList.length || list.length);
      return {
        ...m,
        ongoing_project_count: ongoingCount,
        projects_list: ongoingList.length > 0 ? ongoingList : list,
      };
    });
  } catch {
    return team;
  }
}

export async function createProject(data: Record<string, unknown>, authorName = 'Admin', creator?: AuthUser | null) {
  const title = String(data.title || '').trim();
  const leadName = String(data.lead_name || '').trim();
  const errors: Record<string, string> = {};
  if (!title) errors.title = 'Project title is required.';
  if (!leadName) errors.lead_name = 'Lead student name is required.';
  if (Object.keys(errors).length > 0) return { ok: false as const, errors };

  if (creator && isStudent(creator)) {
    const activeProj = await findActiveProjectForStudent({
      userId: creator.id,
      email: creator.email,
      studentId: creator.emp_id,
      name: leadName || creator.name,
    });
    if (activeProj) {
      return {
        ok: false as const,
        errors: {
          lead_name: `You are already enrolled in an active project ("${activeProj.title}"). You can enroll in another project once your current project is completed.`,
        },
      };
    }
  }

  const stage = String(data.stage || 'Applied').trim();
  const badgeColor = String(data.stage_badge_color || STAGE_BADGE_COLORS[stage] || 'sky');
  const code =
    String(data.code || '').trim() ||
    title
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') ||
    'PR';
  const appliedDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  const teamSize = Math.min(4, Math.max(1, Number(data.team_size || 1)));
  const deptValue = String(data.department || 'B.E. (IT)').trim();
  const customWeekNum = data.project_friday_week ? Number(data.project_friday_week) : null;
  const regRef = await generateProjectEpisodeCode(deptValue, new Date(), customWeekNum);

  const projectId = await withTransaction(async (client) => {
    const res = await client.query<{ id: number }>(
      `INSERT INTO projects (
        code, title, tagline, description, lead_user_id, lead_name, mentor_name, class_teacher, category, department,
        team_size, stage, stage_badge_color, applied_date, funding_amount, pitch_deck_file,
        abstract, problem_statement, proposed_solution, objectives, innovation,
        development_stage, technologies, expected_outcomes,
        github_url, demo_url, source, registration_reference
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)
      RETURNING id`,
      [
        code.slice(0, 10),
        title,
        String(data.tagline || '').trim(),
        String(data.description || '').trim(),
        creator && isStudent(creator) ? creator.id : null,
        leadName,
        data.mentor_name ? String(data.mentor_name).trim() : null,
        data.class_teacher ? String(data.class_teacher).trim() : null,
        String(data.category || 'AI / Productivity').trim(),
        String(data.department || 'B.E. (IT)').trim(),
        teamSize,
        stage,
        badgeColor,
        appliedDate,
        String(data.funding_amount || '₹ 0'),
        String(data.pitch_deck_file || 'Pitch_Deck.pptx'),
        data.abstract ? String(data.abstract).trim() : null,
        data.problem_statement ? String(data.problem_statement).trim() : null,
        data.proposed_solution ? String(data.proposed_solution).trim() : null,
        data.objectives ? String(data.objectives).trim() : null,
        data.innovation ? String(data.innovation).trim() : null,
        data.development_stage ? String(data.development_stage).trim() : null,
        data.technologies ? String(data.technologies).trim() : null,
        data.expected_outcomes ? String(data.expected_outcomes).trim() : null,
        data.github_url ? String(data.github_url).trim() : null,
        data.demo_url ? String(data.demo_url).trim() : null,
        creator && isStudent(creator) ? 'Student Portal' : 'Direct / Manual',
        regRef,
      ]
    );
    const pid = res.rows[0].id;

    // Seed criteria
    for (const c of DEFAULT_EVALUATION_CRITERIA) {
      await client.query(
        `INSERT INTO project_evaluation_criteria (project_id, criterion_name, max_marks, marks_awarded, is_checked, sort_order)
         VALUES ($1, $2, $3, 0, TRUE, $4)`,
        [pid, c.criterion_name, c.max_marks, c.sort_order]
      );
    }

    const leadMem = Array.isArray(data.team_members) && data.team_members[0] && typeof data.team_members[0] === 'object'
      ? (data.team_members[0] as Record<string, unknown>)
      : null;

    // Seed lead team member + any extra team_members
    await client.query(
      `INSERT INTO team_members (project_id, user_id, name, role, email, phone, department, is_lead, avatar_img, avatar_color, roll_number, class, academic_year)
       VALUES ($1, $2, $3, 'Project Lead', $4, $5, $6, TRUE, $7, 'purple', $8, $9, $10)`,
      [
        pid,
        creator && isStudent(creator) ? creator.id : null,
        leadName,
        (leadMem?.email ? String(leadMem.email).trim() : null) || (creator && isStudent(creator) ? creator.email : null),
        leadMem?.phone ? String(leadMem.phone).trim() : null,
        String(leadMem?.department || data.department || 'B.E. (IT)'),
        leadMem?.avatar_img ? String(leadMem.avatar_img) : null,
        leadMem?.roll_number ? String(leadMem.roll_number).trim() : null,
        leadMem?.class ? String(leadMem.class).trim() : null,
        leadMem?.academic_year ? String(leadMem.academic_year).trim() : null,
      ]
    );

    if (Array.isArray(data.team_members)) {
      const startIndex = leadMem ? 1 : 0;
      for (const m of data.team_members.slice(startIndex)) {
        if (m && typeof m === 'object' && 'name' in m && String((m as Record<string, unknown>).name).trim()) {
          const mem = m as Record<string, unknown>;
          await client.query(
            `INSERT INTO team_members (project_id, name, role, email, phone, department, is_lead, avatar_img, avatar_color, roll_number, class, academic_year)
             VALUES ($1, $2, $3, $4, $5, $6, FALSE, $7, 'blue', $8, $9, $10)`,
            [
              pid,
              String(mem.name).trim(),
              String(mem.role || 'Team Member'),
              mem.email ? String(mem.email).trim() : null,
              mem.phone ? String(mem.phone).trim() : null,
              String(mem.department || data.department || 'B.E. (IT)'),
              mem.avatar_img ? String(mem.avatar_img) : null,
              mem.roll_number ? String(mem.roll_number).trim() : null,
              mem.class ? String(mem.class).trim() : null,
              mem.academic_year ? String(mem.academic_year).trim() : null,
            ]
          );
        }
      }
    }

    await client.query(
      `INSERT INTO project_updates (project_id, title, description, author, type, icon_type, color, created_at_formatted)
       VALUES ($1, 'Proposal Created', $2, $3, 'Approvals', 'check', 'blue', $4)`,
      [
        pid,
        `Project "${title}" registered in ${stage} stage.`,
        authorName,
        new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      ]
    );

    return pid;
  });

  const detail = await getProjectDetail(projectId);
  return { ok: true as const, id: projectId, project: detail!.project };
}

export async function updateProjectFields(id: number, data: Record<string, unknown>) {
  const current = await queryOne(`SELECT * FROM projects WHERE id = $1 LIMIT 1`, [id]);
  if (!current) return null;

  const allowed = [
    'title', 'tagline', 'description', 'lead_name', 'mentor_name', 'class_teacher', 'category',
    'department', 'team_size', 'review_decision', 'total_score', 'funding_amount',
    'pitch_deck_file', 'evaluation_remarks', 'project_note', 'github_url', 'demo_url',
  ];

  const sets: string[] = [];
  const params: unknown[] = [];

  for (const field of allowed) {
    if (data[field] !== undefined) {
      params.push(data[field]);
      sets.push(`${field} = $${params.length}`);
    }
  }

  if (data.allotted_assets !== undefined) {
    params.push(JSON.stringify(data.allotted_assets));
    sets.push(`allotted_assets = $${params.length}::jsonb`);
  }

  if (sets.length > 0) {
    params.push(id);
    await execute(
      `UPDATE projects SET ${sets.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${params.length}`,
      params
    );
  }

  const updated = await queryOne(`SELECT * FROM projects WHERE id = $1 LIMIT 1`, [id]);
  return updated ? formatProject(updated) : null;
}

export async function updateProjectStage(id: number, stage: string, author = 'Dr. Anand Barai (IIBC)') {
  const current = await queryOne(`SELECT * FROM projects WHERE id = $1 LIMIT 1`, [id]);
  if (!current) return null;

  const badgeColor = STAGE_BADGE_COLORS[stage] || 'blue';
  await execute(
    `UPDATE projects SET stage = $1, stage_badge_color = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
    [stage, badgeColor, id]
  );

  await execute(
    `INSERT INTO project_updates (project_id, title, description, author, type, icon_type, color, created_at_formatted)
     VALUES ($1, $2, $3, $4, 'Approvals', 'check', $5, $6)`,
    [
      id,
      `Moved to ${stage}`,
      `Project stage updated from ${current.stage} to ${stage}.`,
      author,
      badgeColor,
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    ]
  );

  const detail = await getProjectDetail(id);
  return { project: detail!.project, updates: detail!.updates };
}

export async function syncEvaluationTimeline(projectId: number, author = 'Evaluation Committee') {
  const detail = await getProjectDetail(projectId);
  if (!detail) return [];

  const { project, criteria } = detail;
  const maxMarks = criteria.reduce((sum, c) => sum + Number(c.max_marks || 0), 0) || 50;
  const totalMarks = criteria.reduce(
    (sum, c) => sum + (c.is_checked ? Number(c.marks_awarded || 0) : 0),
    0
  );

  await execute(`UPDATE projects SET total_score = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`, [
    totalMarks,
    projectId,
  ]);

  const decision = project.review_decision || 'PF Presentation';
  const decLower = decision.toLowerCase();
  const color =
    decLower.includes('pf presentation') || decLower.includes('approval') || decLower.includes('recommend')
      ? 'green'
      : decLower.includes('re') || decLower.includes('revision')
      ? 'amber'
      : 'red';

  const metadata = {
    is_evaluation: true,
    total_marks: totalMarks,
    max_marks: maxMarks,
    decision,
    project_note: project.project_note || '',
    review_remarks: project.evaluation_remarks || '',
    criteria_breakdown: criteria.map((c) => ({
      name: c.criterion_name,
      awarded: Number(c.marks_awarded || 0),
      max: Number(c.max_marks || 0),
      checked: Boolean(c.is_checked),
    })),
  };

  const existingEvalUpdate = await queryOne<{ id: number }>(
    `SELECT id FROM project_updates WHERE project_id = $1 AND title = 'Committee Evaluation Updated' LIMIT 1`,
    [projectId]
  );

  const formattedTime = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  const desc = `Score: ${totalMarks}/${maxMarks} • Decision: ${decision}${
    project.evaluation_remarks ? ` — ${project.evaluation_remarks}` : ''
  }`;

  if (existingEvalUpdate) {
    await execute(
      `UPDATE project_updates SET description = $1, author = $2, color = $3, metadata = $4::jsonb, created_at_formatted = $5, created_at = CURRENT_TIMESTAMP WHERE id = $6`,
      [desc, author, color, JSON.stringify(metadata), formattedTime, existingEvalUpdate.id]
    );
  } else {
    await execute(
      `INSERT INTO project_updates (project_id, title, description, author, type, icon_type, color, metadata, created_at_formatted)
       VALUES ($1, 'Committee Evaluation Updated', $2, $3, 'Approvals', 'star', $4, $5::jsonb, $6)`,
      [projectId, desc, author, color, JSON.stringify(metadata), formattedTime]
    );
  }

  return query(`SELECT * FROM project_updates WHERE project_id = $1 ORDER BY id DESC`, [projectId]);
}
