import type { Pool } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';
import { DEFAULT_EVALUATION_CRITERIA, getDefaultPermissions } from '@/lib/config';

export async function seedDatabaseIfEmpty(pool: Pool): Promise<void> {
  const userCountRes = await pool.query<{ cnt: string }>('SELECT COUNT(*)::text AS cnt FROM users');
  const userCount = Number(userCountRes.rows[0]?.cnt || 0);

  if (userCount === 0) {
    const hash = (pw: string) => bcrypt.hashSync(pw, 10);

    const users = [
      {
        user_id: 'IIBC_superadmin',
        emp_id: 'IIBC_SUPERADMIN',
        name: 'Shri Sunil Rane (Super Admin)',
        email: 'superadmin@iibc.ac.in',
        phone: '+91 98200 11000',
        role: 'Super Admin',
        gender: 'Male',
        designation: 'Executive Director & Super Admin',
        department: 'IIBC Executive Board',
        reporting_manager: 'Board of Governors',
        location: 'Mumbai Campus • HQ',
        experience: '18 Years',
        status: 'Active',
        avatar_color: 'maroon',
        initials: 'SR',
        password: hash('AUM@123'),
        short_details: 'Super Administrator with full unrestricted ERP access.',
        joined_date: 'Jan 2020',
      },
      {
        user_id: 'IIBC_admin',
        emp_id: 'IIBC_ADMIN',
        name: 'Dr. Anand Barai',
        email: 'admin@iibc.ac.in',
        phone: '+91 98201 22334',
        role: 'Admin',
        gender: 'Male',
        designation: 'Director of Incubation',
        department: 'IIBC Center',
        reporting_manager: 'Executive Director',
        location: 'Innovation Hub • Room 401',
        experience: '14 Years',
        status: 'Active',
        avatar_color: 'blue',
        initials: 'AB',
        password: hash('AUM@123'),
        short_details: 'Head of IIBC Incubation Operations & Startup Evaluations.',
        joined_date: 'Mar 2021',
      },
      {
        user_id: 'ADM-001',
        emp_id: 'ADM-001',
        name: 'Gautam Sakelu',
        email: 'sa08gautam23@gmail.com',
        phone: '+91 98765 43210',
        role: 'Admin',
        gender: 'Male',
        designation: 'Incubation Operations Manager',
        department: 'IIBC Center',
        reporting_manager: 'Dr. Anand Barai',
        location: 'Innovation Hub • Room 402',
        experience: '6 Years',
        status: 'Active',
        avatar_color: 'purple',
        initials: 'GS',
        password: hash('AUM@123'),
        short_details: 'Manages cohort pipelines, evaluations, and startup mentors.',
        joined_date: 'Aug 2023',
      },
      {
        user_id: 'FAC-007',
        emp_id: 'FAC-007',
        name: 'Prof. Aishwarya Shinde',
        email: 'aishwarya.shinde@iibc.edu',
        phone: '+91 98111 44556',
        role: 'Faculty',
        gender: 'Female',
        designation: 'Associate Professor & Jury Lead',
        department: 'B.E. (IT)',
        reporting_manager: 'Dr. Anand Barai',
        location: 'IT Block • 3rd Floor',
        experience: '10 Years',
        status: 'Active',
        avatar_color: 'green',
        initials: 'AS',
        password: hash('Faculty@123'),
        short_details: 'AI & Cloud Systems mentor and committee jury reviewer.',
        joined_date: 'Jul 2022',
      },
      {
        user_id: 'FAC-012',
        emp_id: 'FAC-012',
        name: 'Dr. R. K. Sen',
        email: 'rk.sen@iibc.edu',
        phone: '+91 98222 55667',
        role: 'Faculty',
        gender: 'Male',
        designation: 'Professor & Startup Mentor',
        department: 'B.E. (CS)',
        reporting_manager: 'Dr. Anand Barai',
        location: 'CS Block • Room 204',
        experience: '15 Years',
        status: 'Active',
        avatar_color: 'amber',
        initials: 'RS',
        password: hash('Mentor@123'),
        short_details: 'Deep-tech architecture advisor and seed grant reviewer.',
        joined_date: 'Feb 2021',
      },
      {
        user_id: 'STU-2024-015',
        emp_id: 'STU-2024-015',
        name: 'Aarav Deshmukh',
        email: 'aarav.deshmukh@student.ac.in',
        phone: '+91 97654 32101',
        role: 'Student',
        gender: 'Male',
        designation: 'Founder & Project Lead',
        department: 'B.E. (IT)',
        reporting_manager: 'Dr. R. K. Sen',
        location: 'Mumbai Campus',
        experience: 'Final Year',
        status: 'Active',
        avatar_img: '/assets/images/students/student-1.jpg',
        avatar_color: 'purple',
        initials: 'AD',
        password: hash('Student@123'),
        short_details: 'Building LayerFlow AI workflow orchestration.',
        joined_date: 'Oct 2024',
      },
      {
        user_id: 'STU-2024-022',
        emp_id: 'STU-2024-022',
        name: 'Tanvi Verma',
        email: 'tanvi.verma@student.ac.in',
        phone: '+91 97654 32102',
        role: 'Student',
        gender: 'Female',
        designation: 'Co-Founder & AI Lead',
        department: 'B.E. (CS)',
        reporting_manager: 'Prof. Aishwarya Shinde',
        location: 'Mumbai Campus',
        experience: 'Third Year',
        status: 'Active',
        avatar_img: '/assets/images/students/student-2.jpg',
        avatar_color: 'blue',
        initials: 'TV',
        password: hash('Student@123'),
        short_details: 'Building TravelMate AI smart itinerary engine.',
        joined_date: 'Oct 2024',
      },
      {
        user_id: 'STF-001',
        emp_id: 'STF-001',
        name: 'Meera Joshi',
        email: 'meera.joshi@iibc.edu',
        phone: '+91 98333 66778',
        role: 'Staff',
        gender: 'Female',
        designation: 'Incubation Coordinator',
        department: 'IIBC Operations',
        reporting_manager: 'Dr. Anand Barai',
        location: 'Innovation Hub • Desk 2',
        experience: '4 Years',
        status: 'Active',
        avatar_color: 'sky',
        initials: 'MJ',
        password: hash('Staff@123'),
        short_details: 'Coordinates pitch sessions, lab assets, and student onboarding.',
        joined_date: 'Jan 2024',
      },
    ];

    for (const u of users) {
      await pool.query(
        `INSERT INTO users (
          user_id, emp_id, name, email, phone, role, gender, designation, department,
          reporting_manager, location, experience, status, avatar_img, avatar_color,
          initials, password, short_details, joined_date, permissions
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
        ON CONFLICT (email) DO NOTHING`,
        [
          u.user_id, u.emp_id, u.name, u.email, u.phone, u.role, u.gender,
          u.designation, u.department, u.reporting_manager, u.location,
          u.experience, u.status, u.avatar_img || null, u.avatar_color,
          u.initials, u.password, u.short_details, u.joined_date,
          JSON.stringify(getDefaultPermissions(u.role)),
        ]
      );
    }

    // Seed global roles
    const rolesList = [
      { slug: 'super_admin', name: 'Super Admin', description: 'Unrestricted executive access' },
      { slug: 'admin', name: 'Admin', description: 'Incubation center administrator' },
      { slug: 'faculty', name: 'Faculty', description: 'Faculty mentor and committee reviewer' },
      { slug: 'staff', name: 'Staff', description: 'Operations and logistics coordinator' },
      { slug: 'student', name: 'Student', description: 'Student founder and applicant' },
    ];
    for (const r of rolesList) {
      await pool.query(
        `INSERT INTO roles (slug, name, description) VALUES ($1, $2, $3) ON CONFLICT (slug) DO NOTHING`,
        [r.slug, r.name, r.description]
      );
    }
  }

  // Seed Evaluation Criteria template
  const critCountRes = await pool.query<{ cnt: string }>('SELECT COUNT(*)::text AS cnt FROM evaluation_criteria');
  if (Number(critCountRes.rows[0]?.cnt || 0) === 0) {
    for (const c of DEFAULT_EVALUATION_CRITERIA) {
      await pool.query(
        `INSERT INTO evaluation_criteria (criterion_name, max_marks, sort_order, is_active) VALUES ($1, $2, $3, TRUE)`,
        [c.criterion_name, c.max_marks, c.sort_order]
      );
    }
  }

  // Seed Projects & related records if empty
  const projCountRes = await pool.query<{ cnt: string }>('SELECT COUNT(*)::text AS cnt FROM projects');
  if (Number(projCountRes.rows[0]?.cnt || 0) === 0) {
    const aaravRes = await pool.query<{ id: number }>(`SELECT id FROM users WHERE emp_id = 'STU-2024-015' LIMIT 1`);
    const tanviRes = await pool.query<{ id: number }>(`SELECT id FROM users WHERE emp_id = 'STU-2024-022' LIMIT 1`);
    const drSenRes = await pool.query<{ id: number }>(`SELECT id FROM users WHERE emp_id = 'FAC-012' LIMIT 1`);
    const drBaraiRes = await pool.query<{ id: number }>(`SELECT id FROM users WHERE emp_id = 'IIBC_ADMIN' LIMIT 1`);
    const sunilRes = await pool.query<{ id: number }>(`SELECT id FROM users WHERE emp_id = 'IIBC_SUPERADMIN' LIMIT 1`);

    const aaravId = aaravRes.rows[0]?.id ?? null;
    const tanviId = tanviRes.rows[0]?.id ?? null;
    const drSenId = drSenRes.rows[0]?.id ?? null;
    const drBaraiId = drBaraiRes.rows[0]?.id ?? 1;
    const sunilId = sunilRes.rows[0]?.id ?? 1;

    const sampleProjects = [
      {
        code: 'LF',
        title: 'LayerFlow',
        tagline: 'AI-powered no-code workflow automation for campus operations & SaaS teams.',
        description:
          'LayerFlow empowers college departments and early-stage student startups to automate repetitive approvals, document parsing, and webhook integrations using natural language prompts.',
        lead_user_id: aaravId,
        lead_name: 'Aarav Deshmukh',
        mentor_name: 'Dr. R. K. Sen',
        category: 'AI / Productivity',
        department: 'B.E. (IT)',
        team_size: 4,
        stage: 'Presentation',
        stage_badge_color: 'purple',
        applied_date: '28 Oct',
        approved_date: '04 Nov',
        review_decision: 'Recommended for Approval',
        total_score: 89,
        funding_amount: '₹ 5,60,000',
        pitch_deck_file: 'LayerFlow_Pitch_Deck.pdf',
        evaluation_remarks: 'Strong MVP traction with 3 campus departments piloting the automation engine.',
        project_note: 'Verify cloud hosting budget breakdown before Phase 2 tranche release.',
        github_url: 'https://github.com/iibc-startups/layerflow',
        demo_url: 'https://layerflow-demo.vercel.app',
        technologies: 'Next.js, Python, FastAPI, PostgreSQL, OpenAI',
        allotted_assets: [
          {
            id: 'AST-1001',
            name: 'MacBook Pro M3 Workstation',
            type: 'hardware',
            category: 'Computing',
            tag_number: 'IIBC-AST-2026-001',
            allotted_to: 'Aarav Deshmukh',
            allotted_date: '05 Nov 2026',
            status: 'Allotted',
            specifications: '16GB RAM, 512GB SSD • Lab Bay 2',
          },
          {
            id: 'GNT-1001',
            name: 'Phase 1 Seed Prototyping Grant',
            type: 'money',
            amount: '₹ 2,50,000',
            category: 'Seed Grant',
            tag_number: 'IIBC-GNT-2026-001',
            allotted_to: 'LayerFlow',
            allotted_date: '10 Nov 2026',
            status: 'Allotted',
            specifications: 'Cloud credits & GPU inference allocation',
          },
        ],
      },
      {
        code: 'TV',
        title: 'TravelMate AI',
        tagline: 'Hyper-local student travel & transit itinerary optimizer with real-time fare alerts.',
        description:
          'TravelMate AI combines multi-modal transit APIs with budget-aware LLM planning tailored for university students and academic field trips.',
        lead_user_id: tanviId,
        lead_name: 'Tanvi Verma',
        mentor_name: 'Prof. Aishwarya Shinde',
        category: 'AI / Productivity',
        department: 'B.E. (CS)',
        team_size: 3,
        stage: 'In Review',
        stage_badge_color: 'amber',
        applied_date: '02 Nov',
        review_decision: 'Needs Revision',
        total_score: 74,
        funding_amount: '₹ 3,50,000',
        pitch_deck_file: 'TravelMate_Deck.pdf',
        evaluation_remarks: 'Promising UI/UX. Needs clearer unit economics on B2C vs campus licensing.',
        project_note: 'Schedule architecture mentorship before jury presentation.',
        github_url: 'https://github.com/iibc-startups/travelmate-ai',
        demo_url: 'https://travelmate-ai.vercel.app',
        technologies: 'React Native, Node.js, Neon Postgres, Gemini API',
        allotted_assets: [],
      },
      {
        code: 'CN',
        title: 'CampusNet',
        tagline: 'Unified peer-to-peer skill exchange, lab booking, and hackathon discovery network.',
        description:
          'CampusNet connects engineering and MBA students across departments to form balanced startup teams, reserve innovation lab equipment, and track project milestones.',
        lead_user_id: null,
        lead_name: 'Chirag Nair',
        mentor_name: 'Dr. Anand Barai',
        category: 'Campus Tech',
        department: 'B.E. (ECE)',
        team_size: 3,
        stage: 'Approved',
        stage_badge_color: 'green',
        applied_date: '19 Oct',
        approved_date: '01 Nov',
        review_decision: 'Recommended for Approval',
        total_score: 92,
        funding_amount: '₹ 4,00,000',
        pitch_deck_file: 'CampusNet_Pitch.pdf',
        evaluation_remarks: 'High adoption potential across all 6 academic departments.',
        project_note: 'Ready for incubation onboarding.',
        github_url: 'https://github.com/iibc-startups/campusnet',
        demo_url: 'https://campusnet.iibc.ac.in',
        technologies: 'Next.js, TypeScript, Tailwind, PostgreSQL',
        allotted_assets: [],
      },
      {
        code: 'MS',
        title: 'MediScan AI',
        tagline: 'Edge-AI retinal & dermatology pre-screening kiosk for rural campus health camps.',
        description:
          'MediScan AI uses quantized vision models on low-cost edge hardware to assist campus medical officers in rapid preliminary screening with offline-first sync.',
        lead_user_id: null,
        lead_name: 'Kavita Patel',
        mentor_name: 'Dr. R. K. Sen',
        category: 'AI / Healthcare',
        department: 'B.E. (CS)',
        team_size: 4,
        stage: 'Incubation',
        stage_badge_color: 'blue',
        applied_date: '05 Oct',
        approved_date: '18 Oct',
        started_date: '25 Oct',
        review_decision: 'Recommended for Approval',
        total_score: 95,
        funding_amount: '₹ 10,00,000',
        pitch_deck_file: 'MediScan_AI_Deck.pdf',
        evaluation_remarks: 'Exceptional clinical validation results with partner hospital.',
        project_note: 'Patent filing in progress with IIBC IP Cell.',
        github_url: 'https://github.com/iibc-startups/mediscan-ai',
        demo_url: 'https://mediscan-ai.vercel.app',
        technologies: 'PyTorch, ONNX, Next.js, Edge TPU',
        allotted_assets: [],
      },
    ];

    const projectIds: number[] = [];
    for (const p of sampleProjects) {
      const res = await pool.query<{ id: number }>(
        `INSERT INTO projects (
          code, title, tagline, description, lead_user_id, lead_name, mentor_name,
          category, department, team_size, stage, stage_badge_color, applied_date,
          approved_date, started_date, review_decision, total_score, funding_amount,
          pitch_deck_file, evaluation_remarks, project_note, github_url, demo_url,
          technologies, allotted_assets
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25)
        RETURNING id`,
        [
          p.code, p.title, p.tagline, p.description, p.lead_user_id, p.lead_name,
          p.mentor_name, p.category, p.department, p.team_size, p.stage,
          p.stage_badge_color, p.applied_date, p.approved_date || null,
          p.started_date || null, p.review_decision, p.total_score, p.funding_amount,
          p.pitch_deck_file, p.evaluation_remarks, p.project_note, p.github_url,
          p.demo_url, p.technologies, JSON.stringify(p.allotted_assets),
        ]
      );
      const pid = res.rows[0].id;
      projectIds.push(pid);

      // Seed per-project evaluation criteria
      const defaultScores =
        p.total_score === 89 ? [9, 9, 13, 18, 13, 9, 18] :
        p.total_score === 74 ? [8, 7, 11, 14, 11, 8, 15] :
        p.total_score === 92 ? [9, 9, 14, 19, 14, 9, 18] :
        [10, 10, 14, 19, 14, 9, 19];

      for (let i = 0; i < DEFAULT_EVALUATION_CRITERIA.length; i++) {
        const c = DEFAULT_EVALUATION_CRITERIA[i];
        await pool.query(
          `INSERT INTO project_evaluation_criteria (project_id, criterion_name, max_marks, marks_awarded, is_checked, sort_order)
           VALUES ($1, $2, $3, $4, TRUE, $5)`,
          [pid, c.criterion_name, c.max_marks, defaultScores[i] ?? 0, c.sort_order]
        );
      }
    }

    const [lfId, tvId, cnId, msId] = projectIds;

    // Seed Team Members
    const teamRows = [
      { project_id: lfId, user_id: aaravId, name: 'Aarav Deshmukh', role: 'Founder & Full-Stack Lead', email: 'aarav.deshmukh@student.ac.in', phone: '+91 97654 32101', department: 'B.E. (IT)', is_lead: true, avatar_img: '/assets/images/students/student-1.jpg', avatar_color: 'purple', roll_number: 'IT-2024-015', student_id: 'STU-2024-015', academic_year: 'Final Year', cgpa: '9.2', class: 'BE-IT-A', batch: '2026' },
      { project_id: lfId, user_id: null, name: 'Priya Sharma', role: 'AI & Backend Architect', email: 'priya.sharma@student.ac.in', phone: '+91 97654 32103', department: 'B.E. (IT)', is_lead: false, avatar_img: '/assets/images/students/student-3.jpg', avatar_color: 'blue', roll_number: 'IT-2024-024', student_id: 'STU-2024-024', academic_year: 'Final Year', cgpa: '9.4', class: 'BE-IT-A', batch: '2026' },
      { project_id: lfId, user_id: null, name: 'Rohan Mehta', role: 'Product Designer', email: 'rohan.mehta@student.ac.in', phone: '+91 97654 32104', department: 'B.E. (CS)', is_lead: false, avatar_img: '/assets/images/students/student-4.jpg', avatar_color: 'green', roll_number: 'CS-2024-041', student_id: 'STU-2024-041', academic_year: 'Final Year', cgpa: '8.8', class: 'BE-CS-B', batch: '2026' },
      { project_id: lfId, user_id: null, name: 'Sneha Patil', role: 'Growth & Operations', email: 'sneha.patil@student.ac.in', phone: '+91 97654 32105', department: 'MBA', is_lead: false, avatar_img: '/assets/images/students/student-5.jpg', avatar_color: 'amber', roll_number: 'MBA-2025-011', student_id: 'STU-2025-011', academic_year: 'Second Year', cgpa: '9.0', class: 'MBA-Tech', batch: '2026' },
      { project_id: tvId, user_id: tanviId, name: 'Tanvi Verma', role: 'Co-Founder & AI Lead', email: 'tanvi.verma@student.ac.in', phone: '+91 97654 32102', department: 'B.E. (CS)', is_lead: true, avatar_img: '/assets/images/students/student-2.jpg', avatar_color: 'blue', roll_number: 'CS-2024-022', student_id: 'STU-2024-022', academic_year: 'Third Year', cgpa: '9.1', class: 'TE-CS-A', batch: '2027' },
      { project_id: cnId, user_id: null, name: 'Chirag Nair', role: 'Founder & Lead', email: 'chirag.nair@student.ac.in', phone: '+91 97654 32106', department: 'B.E. (ECE)', is_lead: true, avatar_img: '/assets/images/students/student-6.jpg', avatar_color: 'green', roll_number: 'ECE-2024-008', student_id: 'STU-2024-008', academic_year: 'Final Year', cgpa: '8.9', class: 'BE-ECE-A', batch: '2026' },
      { project_id: msId, user_id: null, name: 'Kavita Patel', role: 'Founder & ML Researcher', email: 'kavita.patel@student.ac.in', phone: '+91 97654 32107', department: 'B.E. (CS)', is_lead: true, avatar_img: '/assets/images/students/student-7.jpg', avatar_color: 'maroon', roll_number: 'CS-2024-003', student_id: 'STU-2024-003', academic_year: 'Final Year', cgpa: '9.6', class: 'BE-CS-A', batch: '2026' },
    ];
    for (const m of teamRows) {
      await pool.query(
        `INSERT INTO team_members (project_id, user_id, name, role, email, phone, department, is_lead, avatar_img, avatar_color, roll_number, student_id, academic_year, cgpa, class, batch)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
        [m.project_id, m.user_id, m.name, m.role, m.email, m.phone, m.department, m.is_lead, m.avatar_img, m.avatar_color, m.roll_number, m.student_id, m.academic_year, m.cgpa, m.class, m.batch]
      );
    }

    // Seed Project Updates
    const updates = [
      { project_id: lfId, title: 'Proposal Submitted', description: 'Initial startup proposal and problem statement submitted for IIBC cohort review.', author: 'Aarav Deshmukh', type: 'Approvals', icon_type: 'check', color: 'blue', created_at_formatted: '28 Oct, 10:15 AM' },
      { project_id: lfId, title: 'Moved to In Review', description: 'Assigned to Faculty Screening Committee for technical feasibility check.', author: 'Dr. Anand Barai', type: 'Stage Change', icon_type: 'arrow', color: 'amber', created_at_formatted: '31 Oct, 02:30 PM' },
      { project_id: lfId, title: 'Mentor Assigned: Dr. R. K. Sen', description: 'Weekly architecture and product roadmap mentoring scheduled.', author: 'Dr. Anand Barai', type: 'Changes', icon_type: 'user', color: 'purple', created_at_formatted: '02 Nov, 11:00 AM' },
      { project_id: lfId, title: 'Moved to Presentation', description: 'Shortlisted for IIBC Pitch Jury Presentation in Innovation Hub.', author: 'Prof. Aishwarya Shinde', type: 'Approvals', icon_type: 'check', color: 'purple', created_at_formatted: '04 Nov, 04:45 PM' },
      { project_id: tvId, title: 'Proposal Submitted', description: 'Submitted TravelMate AI proposal with initial Figma prototype.', author: 'Tanvi Verma', type: 'Approvals', icon_type: 'check', color: 'blue', created_at_formatted: '02 Nov, 09:30 AM' },
    ];
    for (const u of updates) {
      await pool.query(
        `INSERT INTO project_updates (project_id, title, description, author, type, icon_type, color, created_at_formatted)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [u.project_id, u.title, u.description, u.author, u.type, u.icon_type, u.color, u.created_at_formatted]
      );
    }

    // Seed Notifications
    await pool.query(
      `INSERT INTO notifications (user_id, project_id, title, message, type, time_ago, is_read) VALUES
       ($1, $2, 'Pitch Session Scheduled', 'LayerFlow AI Pitch is scheduled for Innovation Hub • Room 402.', 'alert', '10m ago', FALSE),
       ($1, $3, 'New Evaluation Pending', 'TravelMate AI is awaiting your committee rubric review.', 'review', '2h ago', FALSE),
       ($1, $4, 'CampusNet Approved', 'CampusNet passed jury evaluation with 92/100 score.', 'success', '1d ago', TRUE)`,
      [drBaraiId, lfId, tvId, cnId]
    );

    // Seed Calendar Events
    await pool.query(
      `INSERT INTO calendar_events (project_id, created_by, title, event_type, description, event_date, start_time, end_time, location, status) VALUES
       ($1, $2, 'LayerFlow AI Pitch', 'Presentation', 'Jury pitch deck evaluation and live MVP demo.', CURRENT_DATE + INTERVAL '2 days', '10:30:00', '11:30:00', 'Innovation Hub • Room 402', 'Scheduled'),
       ($3, $2, 'TravelMate AI Technical Review', 'Committee Review', 'Architecture & unit economics review.', CURRENT_DATE + INTERVAL '3 days', '14:00:00', '15:00:00', 'Conference Room B', 'Scheduled'),
       ($1, $2, 'Architecture Mentoring Session', 'Mentorship Meeting', 'Scale testing & Neon DB optimization.', CURRENT_DATE + INTERVAL '5 days', '16:00:00', '17:00:00', 'Online • Google Meet', 'Scheduled')`,
      [lfId, drBaraiId, tvId]
    );

    // Seed Mentor Allocation & Funding Grants
    if (drSenId) {
      await pool.query(
        `INSERT INTO mentor_allocations (project_id, faculty_id, meeting_topic, scheduled_date, start_time, meeting_status)
         VALUES ($1, $2, 'AI Workflow Scaling & Security', CURRENT_DATE + INTERVAL '5 days', '16:00:00', 'Scheduled')`,
        [lfId, drSenId]
      );
    }

    await pool.query(
      `INSERT INTO funding_grants (project_id, approved_by, grant_amount, tranche_phase, disbursement_status, remarks) VALUES
       ($1, $2, 250000.00, 'Phase 1 - Prototype Validation', 'Approved', 'Initial cloud & hardware allocation'),
       ($1, $2, 310000.00, 'Phase 2 - Campus Pilot Launch', 'Pending', 'Subject to pilot metrics')`,
      [lfId, drBaraiId]
    );

    // Seed Public Registration Link
    await pool.query(
      `INSERT INTO project_registration_links (secure_token, title, instructions, deadline, is_active, maximum_submissions, submission_count, created_by, created_by_name)
       VALUES ('iibc-cohort-2026', 'IIBC Winter Cohort 2026 — Startup Proposal Registration', 'Submit your innovative startup idea, team roster (up to 4 members), and pitch deck (PDF/PPTX, max 25 MB).', CURRENT_TIMESTAMP + INTERVAL '60 days', TRUE, 50, 0, $1, 'Dr. Anand Barai')
       ON CONFLICT (secure_token) DO NOTHING`,
      [drBaraiId]
    );

    // Seed Admin Chat Messages
    await pool.query(
      `INSERT INTO admin_project_discussions (project_id, sender_id, sender_name, receiver_id, receiver_name, message) VALUES
       ($1, $2, 'Dr. Anand Barai', $3, 'Shri Sunil Rane (Super Admin)', 'LayerFlow team has completed the campus pilot. Ready for final grant sign-off?'),
       ($1, $3, 'Shri Sunil Rane (Super Admin)', $2, 'Dr. Anand Barai', 'Yes, reviewed their 89/100 rubric score. Please proceed with Phase 1 release.')`,
      [lfId, drBaraiId, sunilId]
    );
  }
}
