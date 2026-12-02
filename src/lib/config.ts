export const APP_CONFIG = {
  appName: process.env.APP_NAME || 'IIBC Incubation CRM',
  version: '2.0.0',
  officialDomain: process.env.OFFICIAL_DOMAIN || 'https://incubation.iibc.ac.in',
  publicDomain: process.env.PUBLIC_DOMAIN || process.env.NEXT_PUBLIC_APP_URL || 'https://incubation.iibc.ac.in',
  sessionLifetimeMinutes: Math.max(5, Number(process.env.SESSION_LIFETIME || 120)),
};

export const STAGES: Record<string, { color: string; step: number }> = {
  Applied: { color: 'blue', step: 1 },
  'In Review': { color: 'amber', step: 2 },
  Review: { color: 'amber', step: 2 },
  Presentation: { color: 'purple', step: 3 },
  Approved: { color: 'green', step: 4 },
  Approval: { color: 'green', step: 4 },
  Development: { color: 'sky', step: 5 },
  Incubation: { color: 'indigo', step: 5 },
  Completed: { color: 'green', step: 6 },
  Archived: { color: 'slate', step: 0 },
  'Re-Evaluation': { color: 'amber', step: 2 },
  'Project Friday Presentation': { color: 'purple', step: 3 },
  Rejected: { color: 'red', step: 0 },
};

export const STAGE_BADGE_COLORS: Record<string, string> = {
  Applied: 'sky',
  Review: 'amber',
  'In Review': 'amber',
  Presentation: 'purple',
  Approval: 'green',
  Approved: 'green',
  Incubation: 'blue',
  Development: 'sky',
  Completed: 'green',
  Archived: 'slate',
  'Re-Evaluation': 'amber',
  'Project Friday Presentation': 'purple',
  Rejected: 'red',
};

export const CATEGORIES = [
  'AI / Productivity',
  'AI / Healthcare',
  'Campus Tech',
  'EdTech',
  'FinTech',
  'CleanTech / IoT',
  'E-Commerce',
];

export const DEPARTMENTS = [
  'B.E. (IT)',
  'B.E. (CS)',
  'BCA',
  'B.E. (ECE)',
  'B.E. (Mechanical)',
  'MBA',
];

export const DEFAULT_EVALUATION_CRITERIA = [
  { criterion_name: 'Problem Clarity & Market Need', max_marks: 5, sort_order: 1 },
  { criterion_name: 'Innovation & Uniqueness of Solution', max_marks: 5, sort_order: 2 },
  { criterion_name: 'Technical Feasibility & Architecture', max_marks: 8, sort_order: 3 },
  { criterion_name: 'Prototype / MVP Progress & Demo', max_marks: 10, sort_order: 4 },
  { criterion_name: 'Business Model & Revenue Potential', max_marks: 7, sort_order: 5 },
  { criterion_name: 'Team Capability & Execution Readiness', max_marks: 5, sort_order: 6 },
  { criterion_name: 'Pitch Quality & Presentation Delivery', max_marks: 10, sort_order: 7 },
];

export type ActionKey = 'view' | 'add' | 'edit' | 'delete' | 'download';
export type FeaturePermissions = Record<ActionKey, boolean>;
export type PermissionsMatrix = Record<string, Record<string, FeaturePermissions>>;

const ALL_TRUE: FeaturePermissions = { view: true, add: true, edit: true, delete: true, download: true };
const ALL_FALSE: FeaturePermissions = { view: false, add: false, edit: false, delete: false, download: false };

export function getDefaultPermissions(role: string): PermissionsMatrix {
  const r = (role || 'Student').toLowerCase().trim();
  const isSuper = r === 'super admin' || r === 'super administrator' || r === 'superadmin';
  const isAdmin = isSuper || r === 'admin' || r === 'manager';
  const isFaculty = r === 'faculty' || r === 'mentor';
  const isStaff = r === 'staff';

  const make = (v = false, a = false, e = false, d = false, dl = false): FeaturePermissions => ({
    view: v,
    add: a,
    edit: e,
    delete: d,
    download: dl,
  });

  if (isAdmin) {
    return {
      projects: {
        project_applications: { ...ALL_TRUE },
        project_details: { ...ALL_TRUE },
        stage_progression: { ...ALL_TRUE },
        team_management: { ...ALL_TRUE },
        timeline_updates: { ...ALL_TRUE },
      },
      evaluation: {
        evaluation_rubrics: { ...ALL_TRUE },
        award_marks: { ...ALL_TRUE },
        review_decisions: { ...ALL_TRUE },
        evaluation_reports: { ...ALL_TRUE },
      },
      funding: {
        fund_requests: { ...ALL_TRUE },
        grant_approvals: { ...ALL_TRUE },
        disbursement_tracking: { ...ALL_TRUE },
      },
      mentorship: {
        mentor_allocation: { ...ALL_TRUE },
        presentation_schedules: { ...ALL_TRUE },
        committee_reviews: { ...ALL_TRUE },
      },
      students: {
        student_profiles: { ...ALL_TRUE },
        academic_credentials: { ...ALL_TRUE },
        scholar_badges: { ...ALL_TRUE },
      },
      administration: {
        user_roles: { ...ALL_TRUE },
        audit_notifications: { ...ALL_TRUE },
      },
    };
  }

  if (isFaculty) {
    return {
      projects: {
        project_applications: make(true, false, false, false, true),
        project_details: make(true, false, true, false, true),
        stage_progression: make(true, false, true, false, false),
        team_management: make(true, false, false, false, false),
        timeline_updates: make(true, true, true, false, true),
      },
      evaluation: {
        evaluation_rubrics: make(true, false, true, false, true),
        award_marks: make(true, true, true, false, true),
        review_decisions: make(true, true, true, false, false),
        evaluation_reports: make(true, false, false, false, true),
      },
      funding: {
        fund_requests: make(true, false, false, false, true),
        grant_approvals: make(true, false, false, false, false),
        disbursement_tracking: make(true, false, false, false, true),
      },
      mentorship: {
        mentor_allocation: make(true, true, true, false, true),
        presentation_schedules: make(true, true, true, false, true),
        committee_reviews: make(true, true, true, false, true),
      },
      students: {
        student_profiles: make(true, false, false, false, true),
        academic_credentials: make(true, false, false, false, false),
        scholar_badges: make(true, true, false, false, false),
      },
      administration: {
        user_roles: { ...ALL_FALSE },
        audit_notifications: make(true, false, false, false, false),
      },
    };
  }

  if (isStaff) {
    return {
      projects: {
        project_applications: make(true, true, true, false, true),
        project_details: make(true, false, true, false, true),
        stage_progression: make(true, false, false, false, false),
        team_management: make(true, true, true, false, false),
        timeline_updates: make(true, true, false, false, true),
      },
      evaluation: {
        evaluation_rubrics: make(true, false, false, false, true),
        award_marks: { ...ALL_FALSE },
        review_decisions: make(true, false, false, false, false),
        evaluation_reports: make(true, false, false, false, true),
      },
      funding: {
        fund_requests: make(true, false, false, false, true),
        grant_approvals: { ...ALL_FALSE },
        disbursement_tracking: make(true, false, true, false, true),
      },
      mentorship: {
        mentor_allocation: make(true, false, false, false, false),
        presentation_schedules: make(true, true, true, false, true),
        committee_reviews: make(true, false, false, false, false),
      },
      students: {
        student_profiles: make(true, true, true, false, true),
        academic_credentials: make(true, false, false, false, true),
        scholar_badges: make(true, false, false, false, false),
      },
      administration: {
        user_roles: make(true, false, false, false, false),
        audit_notifications: make(true, false, false, false, false),
      },
    };
  }

  // Student default
  return {
    projects: {
      project_applications: make(true, true, true, false, true),
      project_details: make(true, false, true, false, true),
      stage_progression: make(true, false, false, false, false),
      team_management: make(true, true, true, false, false),
      timeline_updates: make(true, true, false, false, false),
    },
    evaluation: {
      evaluation_rubrics: make(true, false, false, false, false),
      award_marks: { ...ALL_FALSE },
      review_decisions: make(true, false, false, false, false),
      evaluation_reports: make(true, false, false, false, true),
    },
    funding: {
      fund_requests: make(true, true, false, false, false),
      grant_approvals: { ...ALL_FALSE },
      disbursement_tracking: make(true, false, false, false, false),
    },
    mentorship: {
      mentor_allocation: make(true, false, false, false, false),
      presentation_schedules: make(true, false, false, false, false),
      committee_reviews: make(true, false, false, false, false),
    },
    students: {
      student_profiles: make(true, false, true, false, false),
      academic_credentials: make(true, false, true, false, false),
      scholar_badges: make(true, false, false, false, false),
    },
    administration: {
      user_roles: { ...ALL_FALSE },
      audit_notifications: { ...ALL_FALSE },
    },
  };
}
