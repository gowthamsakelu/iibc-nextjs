import type { Pool } from '@neondatabase/serverless';

export const SCHEMA_SQL = `
-- 1. USERS & COLLEGE PERSONNEL
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(50),
  emp_id VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(50),
  role VARCHAR(50) NOT NULL DEFAULT 'Student',
  gender VARCHAR(20) DEFAULT 'Male',
  designation VARCHAR(150),
  department VARCHAR(150),
  reporting_manager VARCHAR(150),
  location VARCHAR(150),
  experience VARCHAR(50),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  avatar_img TEXT,
  avatar_color VARCHAR(30) DEFAULT 'blue',
  initials VARCHAR(10),
  password VARCHAR(255),
  linkedin VARCHAR(255),
  short_details TEXT,
  joined_date VARCHAR(50),
  permissions TEXT,
  failed_login_attempts INT DEFAULT 0,
  locked_until TIMESTAMP,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_dept ON users(department);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. ROLES, PERMISSIONS & SESSIONS
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
  id SERIAL PRIMARY KEY,
  module VARCHAR(50) NOT NULL,
  feature VARCHAR(80) NOT NULL,
  action VARCHAR(30) NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
  id SERIAL PRIMARY KEY,
  role_slug VARCHAR(50) NOT NULL,
  module VARCHAR(50) NOT NULL,
  feature VARCHAR(80) NOT NULL,
  can_view BOOLEAN DEFAULT FALSE,
  can_add BOOLEAN DEFAULT FALSE,
  can_edit BOOLEAN DEFAULT FALSE,
  can_delete BOOLEAN DEFAULT FALSE,
  can_download BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(128) NOT NULL UNIQUE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ip_address VARCHAR(64),
  user_agent TEXT,
  last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. PROJECTS & INCUBATION PROPOSALS
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  code VARCHAR(10) NOT NULL DEFAULT 'PR',
  title VARCHAR(255) NOT NULL,
  tagline VARCHAR(255) NOT NULL DEFAULT '',
  description TEXT,
  lead_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  lead_name VARCHAR(150) NOT NULL,
  mentor_name VARCHAR(150),
  category VARCHAR(100) NOT NULL DEFAULT 'AI / Productivity',
  department VARCHAR(100) NOT NULL DEFAULT 'B.E. (IT)',
  team_size INT DEFAULT 1,
  stage VARCHAR(50) NOT NULL DEFAULT 'Applied',
  stage_badge_color VARCHAR(30) DEFAULT 'sky',
  applied_date VARCHAR(50) DEFAULT '28 Oct',
  approved_date VARCHAR(50),
  started_date VARCHAR(50),
  review_decision VARCHAR(100) DEFAULT 'Recommended for Approval',
  total_score INT DEFAULT 0,
  funding_amount VARCHAR(50) DEFAULT '₹ 0',
  pitch_deck_file VARCHAR(255) DEFAULT 'Pitch_Deck.pptx',
  evaluation_remarks TEXT,
  project_note TEXT,
  abstract TEXT,
  problem_statement TEXT,
  proposed_solution TEXT,
  objectives TEXT,
  innovation TEXT,
  project_type VARCHAR(100),
  development_stage VARCHAR(100),
  technologies TEXT,
  expected_outcomes TEXT,
  source VARCHAR(100) DEFAULT 'Direct / Manual',
  registration_reference VARCHAR(50),
  github_url VARCHAR(255),
  demo_url VARCHAR(255),
  presentation_url VARCHAR(255),
  other_link VARCHAR(255),
  mentor_required BOOLEAN DEFAULT FALSE,
  preferred_mentor_expertise VARCHAR(255),
  mentorship_message TEXT,
  review_status VARCHAR(50) DEFAULT 'Pending Review',
  allotted_assets JSONB DEFAULT '[]'::jsonb,
  archived_at TIMESTAMP,
  archived_by INT,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_projects_stage ON projects(stage);
CREATE INDEX IF NOT EXISTS idx_projects_archived ON projects(is_archived);
CREATE INDEX IF NOT EXISTS idx_projects_cat ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_dept ON projects(department);

-- 4. TEAM MEMBERS
CREATE TABLE IF NOT EXISTS team_members (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(150) NOT NULL,
  role VARCHAR(100) NOT NULL DEFAULT 'Member',
  email VARCHAR(150),
  phone VARCHAR(50),
  department VARCHAR(100),
  is_lead BOOLEAN DEFAULT FALSE,
  avatar_img TEXT,
  avatar_color VARCHAR(30) DEFAULT 'blue',
  roll_number VARCHAR(50),
  student_id VARCHAR(50),
  academic_year VARCHAR(50),
  academic_rank VARCHAR(100),
  cgpa VARCHAR(20),
  area_of_interest TEXT,
  projects_done VARCHAR(100),
  skills TEXT,
  class VARCHAR(100),
  batch VARCHAR(50),
  course VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_team_project ON team_members(project_id);

-- 5. EVALUATION CRITERIA (GLOBAL TEMPLATE + PER-PROJECT RUBRIC SCORES)
CREATE TABLE IF NOT EXISTS evaluation_criteria (
  id SERIAL PRIMARY KEY,
  criterion_name VARCHAR(255) NOT NULL,
  max_marks INT NOT NULL DEFAULT 10,
  sort_order INT DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_evaluation_criteria (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  criterion_name VARCHAR(255) NOT NULL,
  max_marks INT NOT NULL DEFAULT 10,
  marks_awarded INT NOT NULL DEFAULT 0,
  is_checked BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_proj_eval_criteria ON project_evaluation_criteria(project_id, sort_order);

CREATE TABLE IF NOT EXISTS evaluations (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  evaluator_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  review_stage VARCHAR(50) NOT NULL DEFAULT 'Presentation',
  review_decision VARCHAR(100) NOT NULL DEFAULT 'Pending',
  total_score INT NOT NULL DEFAULT 0,
  remarks TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Submitted',
  evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (project_id, evaluator_id, review_stage)
);

CREATE TABLE IF NOT EXISTS evaluation_scores (
  id SERIAL PRIMARY KEY,
  evaluation_id INT NOT NULL REFERENCES evaluations(id) ON DELETE CASCADE,
  criterion_id INT NOT NULL REFERENCES evaluation_criteria(id) ON DELETE CASCADE,
  marks_awarded INT NOT NULL DEFAULT 0,
  is_checked BOOLEAN DEFAULT TRUE,
  comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (evaluation_id, criterion_id)
);

-- 6. PROJECT UPDATES & ACTIVITY TIMELINE
CREATE TABLE IF NOT EXISTS project_updates (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  author VARCHAR(150) NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'Changes',
  icon_type VARCHAR(50) DEFAULT 'document',
  color VARCHAR(30) DEFAULT 'blue',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at_formatted VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_updates_project_date ON project_updates(project_id, created_at DESC);

-- 7. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  project_id INT REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'alert',
  time_ago VARCHAR(50) DEFAULT 'Just now',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. CALENDAR EVENTS & MENTOR ALLOCATIONS & FUNDING GRANTS
CREATE TABLE IF NOT EXISTS calendar_events (
  id SERIAL PRIMARY KEY,
  project_id INT REFERENCES projects(id) ON DELETE CASCADE,
  created_by INT REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  event_type VARCHAR(50) NOT NULL DEFAULT 'Presentation',
  description TEXT,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  location VARCHAR(150) DEFAULT 'Innovation Hub • Room 402',
  meeting_link VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mentor_allocations (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  faculty_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  meeting_topic VARCHAR(255) NOT NULL,
  scheduled_date DATE NOT NULL,
  start_time TIME NOT NULL,
  meeting_status VARCHAR(30) NOT NULL DEFAULT 'Scheduled',
  feedback_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS funding_grants (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  approved_by INT REFERENCES users(id) ON DELETE SET NULL,
  grant_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  tranche_phase VARCHAR(100) NOT NULL,
  disbursement_status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  release_date DATE,
  remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. PUBLIC REGISTRATION LINKS, SUBMISSIONS & DOCUMENTS
CREATE TABLE IF NOT EXISTS project_registration_links (
  id SERIAL PRIMARY KEY,
  secure_token VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  instructions TEXT,
  deadline TIMESTAMP,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  maximum_submissions INT,
  submission_count INT NOT NULL DEFAULT 0,
  created_by INT,
  created_by_name VARCHAR(150) DEFAULT 'Admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_registrations (
  id SERIAL PRIMARY KEY,
  registration_link_id INT NOT NULL REFERENCES project_registration_links(id) ON DELETE CASCADE,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  registration_reference VARCHAR(50) NOT NULL UNIQUE,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  submission_status VARCHAR(50) NOT NULL DEFAULT 'Pending Review',
  source VARCHAR(100) NOT NULL DEFAULT 'Student Registration Link',
  ip_address VARCHAR(50),
  abstract TEXT,
  problem_statement TEXT,
  proposed_solution TEXT,
  objectives TEXT,
  innovation TEXT,
  technologies TEXT,
  development_stage VARCHAR(100),
  expected_outcomes TEXT,
  leader_name VARCHAR(150),
  leader_email VARCHAR(150),
  leader_phone VARCHAR(50),
  leader_student_id VARCHAR(50),
  leader_department VARCHAR(100),
  leader_course VARCHAR(100),
  leader_class VARCHAR(100),
  mentor_required BOOLEAN DEFAULT FALSE,
  preferred_mentor_expertise VARCHAR(255),
  mentorship_message TEXT,
  github_url VARCHAR(255),
  demo_url VARCHAR(255),
  presentation_url VARCHAR(255),
  other_link VARCHAR(255),
  documents_json JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS registration_documents (
  id SERIAL PRIMARY KEY,
  registration_id INT NOT NULL REFERENCES project_registrations(id) ON DELETE CASCADE,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  original_name VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL UNIQUE,
  file_path VARCHAR(255) NOT NULL,
  file_size INT DEFAULT 0,
  mime_type VARCHAR(100),
  document_type VARCHAR(50) DEFAULT 'pitch_deck',
  file_data TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. ADMIN-TO-ADMIN PROJECT DISCUSSION CHAT
CREATE TABLE IF NOT EXISTS admin_project_discussions (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL,
  sender_id INT NOT NULL,
  sender_name VARCHAR(150) NOT NULL,
  receiver_id INT NOT NULL,
  receiver_name VARCHAR(150) NOT NULL,
  message TEXT DEFAULT '',
  audio_url VARCHAR(255),
  audio_data TEXT,
  audio_mime VARCHAR(100) DEFAULT 'audio/webm',
  audio_duration INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_admin_chat_proj ON admin_project_discussions(project_id, created_at);

-- 10B. FUND HANDLING (STUDENT FUNDING LIFECYCLE)
CREATE TABLE IF NOT EXISTS funding_requests (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  requested_by INT REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  requested_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  approved_amount NUMERIC(12,2),
  purpose VARCHAR(255),
  justification TEXT,
  expected_outcomes TEXT,
  budget_breakdown TEXT,
  utilization_date DATE,
  remarks TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Submitted',
  reviewer_id INT REFERENCES users(id) ON DELETE SET NULL,
  reviewer_name VARCHAR(150),
  reviewer_remarks TEXT,
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_fund_req_project ON funding_requests(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS funding_request_documents (
  id SERIAL PRIMARY KEY,
  request_id INT NOT NULL REFERENCES funding_requests(id) ON DELETE CASCADE,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  original_name VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  file_path VARCHAR(500),
  file_size INT DEFAULT 0,
  mime_type VARCHAR(120),
  document_type VARCHAR(80) DEFAULT 'supporting_document',
  file_data TEXT,
  uploaded_by INT REFERENCES users(id) ON DELETE SET NULL,
  uploaded_by_name VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fund_disbursements (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  request_id INT REFERENCES funding_requests(id) ON DELETE SET NULL,
  approved_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  disbursed_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  transfer_date DATE,
  transaction_id VARCHAR(120),
  payment_method VARCHAR(80),
  recipient_details VARCHAR(255),
  remarks TEXT,
  proof_name VARCHAR(255),
  proof_data TEXT,
  proof_mime VARCHAR(120),
  recorded_by INT REFERENCES users(id) ON DELETE SET NULL,
  recorded_by_name VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_fund_disb_project ON fund_disbursements(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS fund_expenses (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  disbursement_id INT REFERENCES fund_disbursements(id) ON DELETE SET NULL,
  submitted_by INT REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(120),
  amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  purchase_date DATE,
  vendor_name VARCHAR(200),
  invoice_number VARCHAR(120),
  payment_method VARCHAR(80),
  transaction_id VARCHAR(120),
  description TEXT,
  budget_category VARCHAR(120),
  remarks TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Submitted',
  reviewer_id INT REFERENCES users(id) ON DELETE SET NULL,
  reviewer_name VARCHAR(150),
  reviewer_remarks TEXT,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_fund_exp_project ON fund_expenses(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS fund_expense_documents (
  id SERIAL PRIMARY KEY,
  expense_id INT NOT NULL REFERENCES fund_expenses(id) ON DELETE CASCADE,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  original_name VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  file_path VARCHAR(500),
  file_size INT DEFAULT 0,
  mime_type VARCHAR(120),
  document_type VARCHAR(80) DEFAULT 'invoice',
  file_data TEXT,
  uploaded_by INT REFERENCES users(id) ON DELETE SET NULL,
  uploaded_by_name VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fund_utilization_reports (
  id SERIAL PRIMARY KEY,
  project_id INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  submitted_by INT REFERENCES users(id) ON DELETE SET NULL,
  reporting_period VARCHAR(120),
  total_funds_received NUMERIC(12,2) DEFAULT 0.00,
  total_expenditure NUMERIC(12,2) DEFAULT 0.00,
  remaining_funds NUMERIC(12,2) DEFAULT 0.00,
  expense_summary TEXT,
  progress_update TEXT,
  challenges TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Submitted',
  reviewer_remarks TEXT,
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fund_audit_logs (
  id SERIAL PRIMARY KEY,
  project_id INT REFERENCES projects(id) ON DELETE CASCADE,
  entity_type VARCHAR(80) NOT NULL,
  entity_id INT,
  action VARCHAR(120) NOT NULL,
  details TEXT,
  actor_id INT REFERENCES users(id) ON DELETE SET NULL,
  actor_name VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_fund_audit_project ON fund_audit_logs(project_id, created_at DESC);


-- 11. FACULTY REGISTRATIONS (ATHARVA UNIVERSITY MUMBAI)
CREATE TABLE IF NOT EXISTS faculty_registrations (
  id SERIAL PRIMARY KEY,
  emp_id VARCHAR(50),
  full_name VARCHAR(150) NOT NULL,
  designation VARCHAR(150),
  department VARCHAR(150) NOT NULL,
  specialization VARCHAR(100),
  experience_aum VARCHAR(80) NOT NULL,
  email VARCHAR(150) NOT NULL,
  contact_no VARCHAR(50) NOT NULL,
  class_teacher_of VARCHAR(150),
  photo_data TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  ip_address VARCHAR(64),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_faculty_reg_email ON faculty_registrations(email);
CREATE INDEX IF NOT EXISTS idx_faculty_reg_dept ON faculty_registrations(department);
CREATE INDEX IF NOT EXISTS idx_faculty_reg_empid ON faculty_registrations(emp_id);

-- 12. ANNOUNCEMENTS (ROLE-GATED CREATION & ADMIN APPROVAL FLOW)
CREATE TABLE IF NOT EXISTS announcements (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  is_important BOOLEAN NOT NULL DEFAULT TRUE,
  is_confidential BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(40) NOT NULL DEFAULT 'Pending Approval',
  created_by_id INT,
  created_by_role VARCHAR(100),
  approved_by_id INT,
  approved_by_name VARCHAR(150),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_announcements_status ON announcements(status, created_at DESC);

-- 13. PASSWORD RESET TOKENS
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(128) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pwd_reset_token ON password_reset_tokens(token);
`;

export async function ensureSchema(pool: Pool): Promise<void> {
  const statements = SCHEMA_SQL.split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  for (const stmt of statements) {
    await pool.query(stmt);
  }

  const alterStatements = [
    'ALTER TABLE team_members ADD COLUMN IF NOT EXISTS phone VARCHAR(50)',
    'ALTER TABLE team_members ADD COLUMN IF NOT EXISTS academic_year VARCHAR(50)',
    'ALTER TABLE team_members ADD COLUMN IF NOT EXISTS batch VARCHAR(50)',
    'ALTER TABLE team_members ADD COLUMN IF NOT EXISTS roll_number VARCHAR(50)',
    'ALTER TABLE team_members ADD COLUMN IF NOT EXISTS student_id VARCHAR(50)',
    'ALTER TABLE team_members ADD COLUMN IF NOT EXISTS class VARCHAR(100)',
    'ALTER TABLE team_members ADD COLUMN IF NOT EXISTS course VARCHAR(100)',
    'ALTER TABLE registration_documents ADD COLUMN IF NOT EXISTS file_data TEXT',
    'ALTER TABLE evaluations ADD COLUMN IF NOT EXISTS evaluator_name VARCHAR(150)',
    "ALTER TABLE evaluations ADD COLUMN IF NOT EXISTS scores_json JSONB DEFAULT '[]'::jsonb",
    'ALTER TABLE projects ADD COLUMN IF NOT EXISTS class_teacher VARCHAR(150)',
    "ALTER TABLE announcements ADD COLUMN IF NOT EXISTS target_group VARCHAR(50) DEFAULT 'all'",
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
  for (const stmt of alterStatements) {
    await pool.query(stmt).catch(() => {});
  }

  await pool.query(`
    DO $$ BEGIN
      ALTER TABLE project_registrations ALTER COLUMN ip_address TYPE VARCHAR(255);
    EXCEPTION WHEN others THEN NULL;
    END $$;
  `).catch(() => {});
}
