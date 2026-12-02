'use client';

import React, { useState, useRef, useEffect } from 'react';
import type { RegistrationLinkRecord } from '@/lib/services/registration';
import type { MentorOption } from '@/lib/services/mentors';

interface TeamMemberDraft {
  name: string;
  phone: string;
  roll: string;
  dept: string;
  email: string;
  year: string;
  photo: string;
}

interface ConfirmationMember {
  name: string;
  phone: string;
  rollNumber: string;
  department: string;
  email: string;
  academicYear: string;
  photo: string;
  isLead: boolean;
}

interface ConfirmationData {
  reference: string;
  title: string;
  leadName: string;
  department: string;
  teamSize: number;
  mentorName: string;
  deptDetails: string;
  submissionTime: string;
  members: ConfirmationMember[];
}

const DEPARTMENTS = [
  'Bachelor of Computer Applications (BCA)',
  'B.Sc. Data Science',
  'Master of Computer Applications (MCA)',
  'M.Sc. Data Science',
  'B.Tech in CSE (Cyber Security)',
  'B.Tech in Artificial Intelligence & Machine Learning',
  'B.Tech in Robotics & Automation',
  'B.Tech in Information Technology',
  'B.Tech in Computer Engineering',
  'B.Tech in Artificial Intelligence and Data Science',
  'B.Tech in Electronics & Telecommunications (EXTC)',
  'B.Tech in Electronics & Computer Science (E-CS)',
  'B.Tech in Electrical Engineering',
  'DSY – Information Technology',
  'DSY – Computer Science Engineering',
  'DSY– Artificial Intelligence & Data Science',
  'DSY– Artificial Intelligence & Machine Learning',
  'DSY - CSE (Cyber Security)',
  'M.Tech in Computer Engineering',
  'M.Tech in Micro Electronics & VLSI Design',
  'Ph.D Engineering & Technology',
  'B.E INFT',
  'B.E CMPN',
  'B.E EXTC',
  'B.E ECS',
  'B.E ELEC',
  'other option',
];

const ACADEMIC_YEARS = [
  'Final Year (Sem 8)',
  'Final Year (Sem 7)',
  'Third Year (Sem 6)',
  'Third Year (Sem 5)',
  'Second Year (Sem 4)',
  'Second Year (Sem 3)',
  'First Year (Sem 2)',
  'First Year (Sem 1)',
];

const GUIDELINES_SLIDES = [
  { num: '01', title: 'Project Idea Presentation (Cover Slide)', sub: 'From Idea → Problem → Solution → Impact • Name, Programme/School, Division/Roll No. & Faculty Mentor' },
  { num: '02', title: '1. Project Snapshot', sub: 'Short meaningful Project Title, Team Members (Name, Roll No., Program, Division), School/Dept & Mentor' },
  { num: '03', title: '2. Problem Statement', sub: 'Core problem, why it needs solving, Target Users / Beneficiaries & supporting evidence / observation' },
  { num: '04', title: '3. Research Analysis', sub: 'Research objective, methods/sources (data, patents, field study), key findings & research gap / opportunity' },
  { num: '05', title: '4. Comparative Analysis', sub: 'Feature-by-feature comparison vs. existing solutions, Why It Matters & End-to-End solution advantage' },
  { num: '06', title: '5. Proposed Solution', sub: 'Solution overview, how it works, main features, differentiator, one-line pitch & key innovation' },
  { num: '07', title: '6. Technology & Resources', sub: 'Hardware (sensors/devices with quantities), Software / Platforms (apps, cloud, AI/ML, DB) & Skills / Support' },
  { num: '08', title: '7. Methodology / Workflow', sub: '5-step journey (01 Research → 02 Design → 03 Build → 04 Test → 05 Deploy) & Week / Month timeline' },
  { num: '09', title: '8. Expected Outcomes & Impact', sub: 'Concrete deliverables (prototype/app/device/model) & measurable social, educational, user & business impact' },
  { num: '10', title: '9. Budget & Funding Requirement', sub: 'Itemized estimate in ₹ (Hardware, Software, Materials, Travel/Testing, Total) & funding justification' },
  { num: '11', title: '10. Challenges, Risks & Mitigation', sub: 'Key risks (Technical, Financial, Time, Safety, Adoption), possible impact & practical mitigation plan' },
  { num: '12', title: 'Project in One Minute (Closing & Q&A)', sub: 'Problem → Solution → Innovation → Impact summary, why it should be supported & Questions / Discussion' },
];

function createEmptyMember(dept: string): TeamMemberDraft {
  return {
    name: '',
    phone: '',
    roll: '',
    dept,
    email: '',
    year: '',
    photo: '',
  };
}

function formatDeadline(deadline: string): string {
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return deadline;
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
}

export interface PublicRegistrationProps {
  link: Pick<RegistrationLinkRecord, 'secure_token' | 'title' | 'instructions' | 'deadline'>;
  mentors?: MentorOption[];
}

export default function PublicRegistration({ link, mentors = [] }: PublicRegistrationProps) {
  const token = link.secure_token;
  const [mentorOptions, setMentorOptions] = useState<MentorOption[]>(mentors);

  useEffect(() => {
    let active = true;
    fetch('/api/mentors', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.mentors)) {
          setMentorOptions(data.mentors);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [department, setDepartment] = useState('');
  const [teamSize, setTeamSize] = useState(1);
  const [members, setMembers] = useState<TeamMemberDraft[]>(() => [createEmptyMember('')]);
  const [mentorName, setMentorName] = useState('');
  const [mentorDropdownOpen, setMentorDropdownOpen] = useState(false);
  const [mentorSearchQuery, setMentorSearchQuery] = useState('');
  const mentorDropdownRef = useRef<HTMLDivElement | null>(null);
  const mentorSearchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (mentorDropdownRef.current && !mentorDropdownRef.current.contains(e.target as Node)) {
        setMentorDropdownOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setMentorDropdownOpen(false);
    }
    if (mentorDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleEscape);
      setTimeout(() => mentorSearchInputRef.current?.focus(), 0);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [mentorDropdownOpen]);

  const selectedMentorOption = mentorOptions.find((m) => m.name === mentorName);
  const filteredMentorOptions = mentorOptions.filter((m) => {
    const q = mentorSearchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      (m.label || '').toLowerCase().includes(q) ||
      (m.department || '').toLowerCase().includes(q) ||
      (m.designation || '').toLowerCase().includes(q)
    );
  });
  const [category, setCategory] = useState('AI / Productivity');
  const [otherCategory, setOtherCategory] = useState('');
  const [description, setDescription] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');

  // Pitch deck file state
  const pitchDeckInputRef = useRef<HTMLInputElement | null>(null);
  const [pitchDeckFile, setPitchDeckFile] = useState<File | null>(null);
  const [pitchDeckName, setPitchDeckName] = useState('');
  const [pitchDeckSizeLabel, setPitchDeckSizeLabel] = useState('');
  const [isDragActive, setIsDragActive] = useState(false);

  // Modal & submission state
  const [showGuidelinesModal, setShowGuidelinesModal] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null);

  const visibleMembers = members.slice(0, teamSize);
  const leadName = visibleMembers[0]?.name || '';

  function handleDepartmentChange(nextDept: string) {
    setDepartment(nextDept);
    setMembers((prev) => prev.map((m) => ({ ...m, dept: nextDept })));
  }

  function handleTeamSizeChange(nextSize: number) {
    const clamped = Math.min(4, Math.max(1, nextSize || 1));
    setTeamSize(clamped);
    setMembers((prev) => {
      if (prev.length >= clamped) return prev;
      return [
        ...prev,
        ...Array.from({ length: clamped - prev.length }, () => createEmptyMember(department)),
      ];
    });
  }

  function handleAddMember() {
    if (teamSize >= 4) return;
    handleTeamSizeChange(teamSize + 1);
  }

  function handleRemoveMember(idx: number) {
    if (idx === 0 || teamSize <= 1) return;
    setMembers((prev) => prev.filter((_, i) => i !== idx));
    setTeamSize((prev) => Math.max(1, prev - 1));
  }

  function updateMemberField(idx: number, field: keyof TeamMemberDraft, value: string) {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  }

  function handleApplyMemberPhoto(idx: number, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const rawDataUrl = String(evt.target?.result || '');
      if (!rawDataUrl || !file.type.startsWith('image/')) {
        updateMemberField(idx, 'photo', rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 420;
          let targetW = img.width || maxDim;
          let targetH = img.height || maxDim;
          if (targetW > maxDim || targetH > maxDim) {
            if (targetW >= targetH) {
              targetH = Math.max(1, Math.round((targetH * maxDim) / targetW));
              targetW = maxDim;
            } else {
              targetW = Math.max(1, Math.round((targetW * maxDim) / targetH));
              targetH = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            updateMemberField(idx, 'photo', rawDataUrl);
            return;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const compressed = canvas.toDataURL('image/jpeg', 0.8);
          updateMemberField(idx, 'photo', compressed || rawDataUrl);
        } catch {
          updateMemberField(idx, 'photo', rawDataUrl);
        }
      };
      img.onerror = () => updateMemberField(idx, 'photo', rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  }

  function removeApplyMemberPhoto(idx: number) {
    const input = document.getElementById(`applyPhotoInput_${idx + 1}`) as HTMLInputElement | null;
    if (input) input.value = '';
    updateMemberField(idx, 'photo', '');
  }

  function processPitchDeckFile(file: File) {
    const maxBytes = 25 * 1024 * 1024;
    if (file.size > maxBytes) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      alert(
        `Presentation File Exceeds 25 MB (${sizeMb} MB)!\n\nPlease compress media to ensure your deck is strictly under 25 MB and 12 slides max for IIBC evaluation.`
      );
      if (pitchDeckInputRef.current) pitchDeckInputRef.current.value = '';
      setShowGuidelinesModal(true);
      return;
    }

    const formattedSize =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    setPitchDeckFile(file);
    setPitchDeckName(file.name);
    setPitchDeckSizeLabel(formattedSize);
  }

  function handleApplyPitchDeckFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processPitchDeckFile(file);
  }

  function removeApplyPitchDeck(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (pitchDeckInputRef.current) pitchDeckInputRef.current.value = '';
    setPitchDeckFile(null);
    setPitchDeckName('');
    setPitchDeckSizeLabel('');
  }

  function handlePitchDeckDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      if (pitchDeckInputRef.current) {
        const dt = new DataTransfer();
        dt.items.add(file);
        pitchDeckInputRef.current.files = dt.files;
      }
      processPitchDeckFile(file);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError('');

    const trimmedTitle = title.trim();
    const trimmedTagline = tagline.trim();

    if (!trimmedTitle) {
      alert('Please enter a Startup Project Name.');
      document.getElementById('applyTitle')?.focus();
      return;
    }

    if (!trimmedTagline) {
      alert('Please enter a Short Tagline.');
      document.getElementById('applyTagline')?.focus();
      return;
    }

    const teamMembers: Array<{
      name: string;
      phone: string;
      email: string;
      student_id: string;
      roll_number: string;
      department: string;
      academic_year: string;
      avatar_img: string;
      role: string;
      is_lead: number;
    }> = [];
    let hasEmptyRequired = false;
    let missingPhotoMember: number | null = null;

    visibleMembers.forEach((m, idx) => {
      const mName = m.name.trim();
      const mPhone = m.phone.trim();
      const mRoll = m.roll.trim();
      const mDept = m.dept || department;
      const mEmail = m.email.trim();
      const mYear = m.year.trim();
      const isLead = idx === 0;

      if (!m.photo && missingPhotoMember === null) {
        missingPhotoMember = idx + 1;
      }

      if (isLead && (!mName || !mPhone || !mRoll || !mDept || !mEmail || !mYear)) {
        hasEmptyRequired = true;
      }

      if (mName) {
        teamMembers.push({
          name: mName,
          phone: mPhone,
          email: mEmail,
          student_id: mRoll || `2021-IT-00${idx + 1}`,
          roll_number: mRoll || `2021-IT-00${idx + 1}`,
          department: mDept,
          academic_year: mYear,
          avatar_img: m.photo || '',
          role: isLead ? 'Project Lead & System Architect' : 'Contributor',
          is_lead: isLead ? 1 : 0,
        });
      }
    });

    if (missingPhotoMember !== null) {
      alert(
        `Please upload a clear, recent photograph with your full face clearly visible for Member ${missingPhotoMember}.`
      );
      document
        .getElementById(`applyAvatarBox_${missingPhotoMember}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!department) {
      alert('Please select a Department.');
      document.getElementById('applyDepartment')?.focus();
      return;
    }

    if (hasEmptyRequired || teamMembers.length === 0) {
      alert('Please complete all required Project Lead details (Name, Contact Number, Roll No., Department, Email Id, and Academic Year).');
      return;
    }

    const resolvedLead = teamMembers[0];
    const resolvedCategory =
      category === 'Other' ? otherCategory.trim() || 'Other' : category;

    const formData = new FormData();
    formData.append('title', trimmedTitle);
    formData.append('tagline', trimmedTagline);
    formData.append('lead_name', resolvedLead.name);
    formData.append('lead_phone', resolvedLead.phone);
    formData.append('lead_email', resolvedLead.email);
    formData.append('lead_roll_number', resolvedLead.roll_number);
    formData.append('lead_student_id', resolvedLead.roll_number);
    formData.append('lead_department', resolvedLead.department);
    formData.append('lead_academic_year', resolvedLead.academic_year);
    formData.append('department', resolvedLead.department);
    formData.append('team_size', String(teamSize));
    formData.append('mentor_name', mentorName);
    formData.append('category', resolvedCategory);
    formData.append('description', description.trim());
    formData.append('problem_statement', description.trim());
    formData.append('github_url', githubUrl.trim());
    formData.append('demo_url', demoUrl.trim());
    formData.append('declaration', '1');

    const contributors = teamMembers.slice(1);
    formData.append('lead_avatar_img', resolvedLead.avatar_img || '');
    formData.append('team_members', JSON.stringify(contributors));

    const LARGE_FILE_THRESHOLD = 2.5 * 1024 * 1024;
    const CHUNK_BYTES = 1800000; // exact multiple of 3 for safe base64 concatenation
    const useChunkedPitchDeck = Boolean(pitchDeckFile && pitchDeckFile.size > LARGE_FILE_THRESHOLD);

    if (pitchDeckFile && !useChunkedPitchDeck) {
      formData.append('pitch_deck', pitchDeckFile);
    } else if (pitchDeckFile && useChunkedPitchDeck) {
      formData.append('pitch_deck_pending', '1');
      formData.append('pitch_deck_name', pitchDeckFile.name);
      formData.append('pitch_deck_size', String(pitchDeckFile.size));
      formData.append('pitch_deck_type', pitchDeckFile.type || 'application/pdf');
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/register/${token}/submit`, {
        method: 'POST',
        body: formData,
      });

      const rawText = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data?.success) {
        let errMsg =
          (data && typeof data.error === 'string' && data.error) ||
          (res.status === 413
            ? 'Uploaded file or photos exceed server payload limit. Please use a smaller file.'
            : '');
        if (!errMsg) {
          errMsg =
            rawText && rawText.length < 220 && !rawText.trim().startsWith('<')
              ? rawText.trim()
              : `Server error (${res.status || 'network'}). Failed to submit application.`;
        }
        setSubmitError(errMsg);
        setTimeout(() => {
          document
            .getElementById('submitErrorBanner')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
        return;
      }

      if (
        useChunkedPitchDeck &&
        pitchDeckFile &&
        data.registration_id &&
        typeof data.pending_pitch_stored_filename === 'string' &&
        data.pending_pitch_stored_filename
      ) {
        const regId = String(data.registration_id);
        const storedFilename = data.pending_pitch_stored_filename;
        for (let offset = 0; offset < pitchDeckFile.size; offset += CHUNK_BYTES) {
          const chunkBlob = pitchDeckFile.slice(offset, offset + CHUNK_BYTES);
          const chunkFd = new FormData();
          chunkFd.append('registration_id', regId);
          chunkFd.append('stored_filename', storedFilename);
          chunkFd.append('chunk', chunkBlob, 'chunk.bin');
          const chunkRes = await fetch(`/register/${token}/upload-chunk`, {
            method: 'POST',
            body: chunkFd,
          });
          if (!chunkRes.ok) {
            const chunkErrText = await chunkRes.text().catch(() => '');
            throw new Error(chunkErrText || `Failed uploading presentation chunk (${chunkRes.status})`);
          }
        }
      }

      setConfirmation({
        reference: String(data.reference || 'REG-2024-0000'),
        title: String(data.title || trimmedTitle),
        leadName: String(data.lead_name || resolvedLead.name),
        department: resolvedLead.department,
        teamSize,
        mentorName,
        deptDetails: `Department: ${resolvedLead.department} • Team Size: ${teamSize} Member${teamSize > 1 ? 's' : ''}${mentorName ? ' • Mentor: ' + mentorName : ''}`,
        submissionTime: String(data.submission_time || new Date().toLocaleString()),
        members: teamMembers.map((tm) => ({
          name: tm.name,
          phone: tm.phone,
          rollNumber: tm.roll_number,
          department: tm.department,
          email: tm.email,
          academicYear: tm.academic_year,
          photo: tm.avatar_img,
          isLead: tm.is_lead === 1,
        })),
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      const errMsg =
        err instanceof Error && err.message && !err.message.includes('JSON')
          ? `Submission error: ${err.message}`
          : 'A connection or server error occurred. Please check network and try again.';
      setSubmitError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <style>{`
        :root {
            --app-bg: #F1F5F9;
            --sheet-bg: #FFFFFF;
            --primary-blue: #7B1113;
            --secondary-gold: #EBA73C;
            --text-dark: #0F172A;
            --text-muted: #64748B;
            --border-color: #E2E8F0;
        }

        html, body {
            background-color: var(--app-bg);
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 0;
            color: var(--text-dark);
            -webkit-font-smoothing: antialiased;
            height: auto !important;
            min-height: 100vh !important;
            overflow-x: hidden !important;
            overflow-y: auto !important;
            position: static !important;
            -webkit-overflow-scrolling: touch;
        }

        .portal-container {
            max-width: 480px;
            margin: 0 auto;
            background: var(--sheet-bg);
            min-height: 100vh;
            box-shadow: 0 4px 30px rgba(15, 23, 42, 0.08);
            position: relative;
            display: flex;
            flex-direction: column;
        }

        /* Top Header Strip */
        .sheet-top-strip {
            padding: 4px 18px 0 18px;
            text-align: center;
        }

        .sheet-handle-pill {
            width: 38px;
            height: 4.5px;
            background: #CBD5E1;
            border-radius: 9999px;
            margin: 0 auto 12px auto;
        }

        .sheet-branding-row {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            margin-bottom: 8px;
            padding: 0 0 10px 0;
            border-bottom: 1px solid #F1F5F9;
        }

        .sheet-brand-badge {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
            background: transparent;
            padding: 0;
            border-radius: 0;
            border: none;
            text-align: center;
        }

        .sheet-brand-logo-box {
            max-width: 132px;
            width: 132px;
            margin: 0 auto;
            display: block;
            overflow: hidden;
        }

        .sheet-brand-logo-box img {
            width: 100%;
            height: auto;
            display: block;
            margin: 0 auto;
        }

        .sheet-brand-title {
            font-size: 20px;
            font-weight: 800;
            color: #7B1113;
            margin: -10px 0 0 0;
            letter-spacing: -0.01em;
            text-transform: uppercase;
            line-height: 1.2;
        }

        .reg-desktop-status-pill {
            display: none;
        }

        .reg-desktop-deadline-box {
            display: none;
        }

        .reg-desktop-grid {
            display: flex;
            flex-direction: column;
        }

        .reg-col-left,
        .reg-col-right {
            display: contents;
        }

        .reg-card-box {
            display: block;
        }

        .reg-order-1 { order: 1; }
        .reg-order-2 { order: 2; }
        .reg-order-3 { order: 3; }
        .reg-order-4 { order: 4; }
        .reg-order-5 { order: 5; }
        .reg-order-6 { order: 6; }

        .reg-card-heading {
            display: none;
        }

        @media (min-width: 768px) {
            body {
                background: linear-gradient(180deg, #F9F5F3 0%, #F1F5F9 100%);
                padding: 28px 24px 48px 24px;
            }

            .portal-container {
                max-width: 920px;
                min-height: auto;
                background: #FFFFFF;
                border-radius: 20px;
                border: 1px solid #E2E8F0;
                box-shadow: 0 20px 50px -12px rgba(15, 23, 42, 0.10);
                overflow: hidden;
            }

            .sheet-handle-pill {
                display: none;
            }

            .sheet-top-strip {
                padding: 12px 32px 0 32px;
            }

            .sheet-brand-title {
                font-size: 21px;
            }

            .sheet-page-header {
                padding: 4px 32px 16px 32px;
            }

            .sheet-main-title {
                font-size: 21px;
            }

            .sheet-page-content {
                padding: 20px 32px 36px 32px;
            }

            .desktop-form-row-2col {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 14px;
            }
        }

        .sheet-status-pill {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 11px;
            font-weight: 700;
            color: #15803D;
            background: #DCFCE7;
            border: 1px solid #86EFAC;
            padding: 3px 8px;
            border-radius: 9999px;
        }

        .sheet-page-header {
            padding: 0 18px 14px 18px;
            border-bottom: 1px solid #F1F5F9;
        }

        .sheet-main-title {
            font-size: 18.5px;
            font-weight: 800;
            color: #0F172A;
            margin: 0 0 3px 0;
            line-height: 1.25;
            letter-spacing: -0.01em;
        }

        .sheet-main-desc {
            font-size: 12.5px;
            color: #64748B;
            margin: 0;
            line-height: 1.4;
        }

        .sheet-page-content {
            padding: 16px 18px 36px 18px;
            flex: 1;
        }

        /* Form Controls */
        .form-group {
            margin-bottom: 13px;
        }

        .form-label {
            display: block;
            font-size: 12px;
            font-weight: 700;
            color: #334155;
            margin-bottom: 5px;
        }

        .form-input, .form-select, .form-textarea {
            width: 100%;
            border: 1.5px solid #CBD5E1;
            border-radius: 11px;
            padding: 9px 12px;
            font-size: 13px;
            color: #0F172A;
            background: #FFFFFF;
            box-sizing: border-box;
            font-family: inherit;
            transition: all 0.15s;
        }

        .form-input:focus, .form-select:focus, .form-textarea:focus {
            outline: none;
            border-color: #7B1113;
            box-shadow: 0 0 0 3px rgba(123, 17, 19, 0.12);
        }

        .form-textarea {
            min-height: 84px;
            resize: vertical;
            line-height: 1.45;
        }

        /* Dynamic Member Card */
        .apply-member-card {
            background: #FFFFFF;
            border-radius: 12px;
            padding: 12px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.03);
            transition: all 0.15s;
        }

        .btn-submit-apply {
            width: 100%;
            height: 48px;
            background: linear-gradient(135deg, #7B1113 0%, #5A0005 100%);
            color: #FFFFFF;
            border: 1px solid rgba(235, 167, 60, 0.4);
            border-radius: 12px;
            font-size: 15px;
            font-weight: 800;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(123, 17, 19, 0.35);
            transition: all 0.15s;
        }

        .btn-submit-apply:hover {
            background: linear-gradient(135deg, #8F1517 0%, #6A0006 100%);
            transform: translateY(-1px);
        }

        .btn-submit-apply:disabled {
            background: #94A3B8;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }

        /* Confirmation / Success Card */
        .confirmation-box {
            display: none;
            padding: 26px 18px 32px 18px;
            text-align: center;
        }

        .success-circle-icon {
            width: 62px;
            height: 62px;
            border-radius: 50%;
            background: linear-gradient(135deg, #FEF2F2 0%, #FFFBEB 100%);
            color: #7B1113;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 14px;
            border: 2px solid #EBA73C;
            box-shadow: 0 6px 18px rgba(123, 17, 19, 0.12);
        }

        .reg-number-pill {
            display: inline-block;
            background: #FEF2F2;
            border: 1.5px solid #FECACA;
            color: #7B1113;
            font-family: monospace;
            font-size: 16.5px;
            font-weight: 800;
            padding: 8px 16px;
            border-radius: 10px;
            margin: 8px 0 18px 0;
            letter-spacing: 0.05em;
        }

        .conf-summary-card {
            background: #FFFDFB;
            border: 1.5px solid #F1D5D5;
            border-top: 3px solid #7B1113;
            border-radius: 14px;
            padding: 14px 16px;
            text-align: left;
            margin-bottom: 14px;
        }

        .conf-team-card {
            background: #FFFFFF;
            border: 1.5px solid #F1D5D5;
            border-radius: 14px;
            padding: 14px 16px;
            text-align: left;
            margin-bottom: 18px;
        }

        .conf-team-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 10px;
        }

        .conf-member-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 12px;
            border-radius: 11px;
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            min-width: 0;
        }

        .conf-member-item.is-lead {
            background: #FFF9F8;
            border-color: #FECACA;
        }

        .conf-member-avatar {
            width: 52px;
            height: 52px;
            min-width: 52px;
            border-radius: 11px;
            overflow: hidden;
            border: 2px solid #EBA73C;
            background: #FEF2F2;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 17px;
            font-weight: 800;
            color: #7B1113;
        }

        .conf-member-item.is-lead .conf-member-avatar {
            border-color: #7B1113;
        }

        .conf-member-avatar img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }

        .btn-print-small {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 8px 18px;
            font-size: 12.5px;
            font-weight: 700;
            color: #FFFFFF;
            background: linear-gradient(135deg, #7B1113 0%, #5A0005 100%);
            border: 1px solid rgba(235, 167, 60, 0.55);
            border-radius: 9px;
            cursor: pointer;
            box-shadow: 0 2px 8px rgba(123, 17, 19, 0.22);
            transition: all 0.15s;
        }

        .btn-print-small:hover {
            background: linear-gradient(135deg, #8F1517 0%, #6A0006 100%);
            transform: translateY(-1px);
        }

        .conf-powered-footer {
            margin-top: 18px;
            padding-top: 14px;
            border-top: 1px solid #F1E4E4;
            font-size: 12px;
            font-weight: 700;
            color: #64748B;
            letter-spacing: 0.02em;
        }

        @media (min-width: 768px) {
            .confirmation-box {
                padding: 28px 32px 36px 32px;
                max-width: 760px;
                margin: 0 auto;
            }

            .conf-team-grid.conf-team-grid-multi {
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 12px;
            }
        }

        @media print {
            body {
                background: #FFFFFF !important;
                padding: 0 !important;
            }
            .portal-container {
                box-shadow: none !important;
                border: none !important;
                max-width: 100% !important;
            }
            .no-print {
                display: none !important;
            }
            .confirmation-box {
                padding: 12px 0 !important;
                max-width: 100% !important;
            }
        }

        /* Modal Overlay for Pitch Deck Guidelines */
        .guidelines-backdrop {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(15, 23, 42, 0.6);
            backdrop-filter: blur(4px);
            z-index: 9999;
            align-items: flex-end;
            justify-content: center;
        }

        .guidelines-sheet-panel {
            background: #FFFFFF;
            width: 100%;
            max-width: 480px;
            border-radius: 20px 20px 0 0;
            max-height: 86vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            animation: slideUpModal 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideUpModal {
            from { transform: translateY(100%); }
            to { transform: translateY(0); }
        }

        .guidelines-body-scroll {
            padding: 16px 18px 24px 18px;
            overflow-y: auto;
            flex: 1;
        }
      `}</style>

      <div className="portal-container">
        <div className="reg-top-header-bar">
        {/* Top Branding Strip */}
        <div className="sheet-top-strip">
          <div className="sheet-branding-row">
            <div className="sheet-brand-badge">
              <div className="sheet-brand-logo-box">
                <img
                  src="/assets/images/atharva_university_logo.jpg"
                  alt="Atharva University Mumbai"
                />
              </div>
              <h2 className="sheet-brand-title">Atharva University Mumbai</h2>
            </div>
          </div>
        </div>

        {/* Header (Dynamic Campaign Title & Instructions) */}
        <div className="sheet-page-header">
          <span className="reg-desktop-status-pill">Active</span>
          <h1 className="sheet-main-title">
            {link.title ? link.title : 'Submit Startup Proposal'}
          </h1>
          <p className="sheet-main-desc">
            {link.instructions
              ? link.instructions
              : 'Register a new student startup idea for incubation evaluation'}
          </p>
          {link.deadline && (
            <div
              className="reg-mobile-deadline"
              style={{
                marginTop: '6px',
                fontSize: '11.5px',
                color: '#7B1113',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>Submission Deadline: {formatDeadline(link.deadline)}</span>
            </div>
          )}
        </div>

        {link.deadline && (
          <div className="reg-desktop-deadline-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.3">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#B45309', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Submission Deadline
              </div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>
                {formatDeadline(link.deadline)}
              </div>
            </div>
          </div>
        )}
        </div>

        {/* Success Confirmation Container (Shown after submission) */}
        <div
          id="confirmationView"
          className="confirmation-box"
          style={{ display: confirmation ? 'block' : 'none' }}
        >
          <div className="success-circle-icon">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 800,
              color: '#7B1113',
              margin: '0 0 14px 0',
              letterSpacing: '-0.01em',
            }}
          >
            Proposal Submitted Successfully!
          </h2>

          <div
            style={{
              fontSize: '10.5px',
              fontWeight: 800,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Registration Reference Number
          </div>
          <div id="confRegReference" className="reg-number-pill">
            {confirmation?.reference || 'REG-2024-0000'}
          </div>

          <div className="conf-summary-card">
            <div
              style={{
                fontSize: '15px',
                fontWeight: 800,
                color: '#0F172A',
                marginBottom: '6px',
                lineHeight: 1.3,
              }}
              id="confProjectTitle"
            >
              {confirmation?.title || 'Project Title'}
            </div>
            <div
              style={{ fontSize: '12.5px', color: '#334155', marginBottom: '3px', lineHeight: 1.45 }}
              id="confLeadDetails"
            >
              {confirmation ? (
                <>
                  <span style={{ color: '#64748B', fontWeight: 600 }}>Project Lead:</span>{' '}
                  <strong style={{ color: '#0F172A' }}>{confirmation.leadName}</strong>
                </>
              ) : (
                'Lead: Student Full Name'
              )}
            </div>
            <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.45 }} id="confDeptDetails">
              {confirmation?.deptDetails || 'Department: BE • 4 Members'}
            </div>
            <div
              style={{
                fontSize: '11.5px',
                color: '#64748B',
                marginTop: '9px',
                borderTop: '1px dashed #F1D5D5',
                paddingTop: '8px',
              }}
            >
              Submitted on:{' '}
              <span id="confSubmitTime" style={{ fontWeight: 600, color: '#475569' }}>
                {confirmation?.submissionTime || 'Today'}
              </span>
            </div>
          </div>

          {confirmation && confirmation.members.length > 0 && (
            <div className="conf-team-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #F8E8E8',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '13.5px',
                    fontWeight: 800,
                    color: '#7B1113',
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>Team Members</span>
                </div>
                <span
                  style={{
                    background: '#FEF2F2',
                    color: '#7B1113',
                    border: '1px solid #FECACA',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 9px',
                    borderRadius: '9999px',
                  }}
                >
                  {confirmation.members.length} Member{confirmation.members.length > 1 ? 's' : ''}
                </span>
              </div>

              <div
                className={`conf-team-grid${
                  confirmation.members.length > 1 ? ' conf-team-grid-multi' : ''
                }`}
              >
                {confirmation.members.map((member, idx) => {
                  const metaLine = [member.rollNumber, member.phone, member.email]
                    .filter(Boolean)
                    .join(' • ');
                  const academicLine = [member.department, member.academicYear]
                    .filter(Boolean)
                    .join(' • ');

                  return (
                    <div
                      key={`${member.rollNumber || member.name}-${idx}`}
                      className={`conf-member-item${member.isLead ? ' is-lead' : ''}`}
                    >
                      <div className="conf-member-avatar">
                        {member.photo ? (
                          <img src={member.photo} alt={member.name} />
                        ) : (
                          <span>{(member.name || 'S').trim().charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '3px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '6px',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '13.5px',
                              fontWeight: 700,
                              color: '#0F172A',
                              lineHeight: 1.25,
                              wordBreak: 'break-word',
                            }}
                          >
                            {member.name}
                          </span>
                          <span
                            style={{
                              background: member.isLead ? '#7B1113' : '#FEF2F2',
                              color: member.isLead ? '#FFFFFF' : '#7B1113',
                              border: member.isLead ? 'none' : '1px solid #FECACA',
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: '9999px',
                              lineHeight: 1.2,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {member.isLead ? 'Project Lead' : `Member ${idx + 1}`}
                          </span>
                        </div>
                        {metaLine && (
                          <div
                            style={{
                              fontSize: '11.5px',
                              fontWeight: 600,
                              color: '#475569',
                              lineHeight: 1.35,
                              wordBreak: 'break-word',
                            }}
                          >
                            {metaLine}
                          </div>
                        )}
                        {academicLine && (
                          <div
                            style={{
                              fontSize: '11px',
                              color: '#64748B',
                              lineHeight: 1.35,
                              wordBreak: 'break-word',
                            }}
                          >
                            {academicLine}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="no-print" style={{ display: 'flex', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-print-small"
              onClick={() => window.print()}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              <span>Print Details</span>
            </button>
          </div>

          <div className="conf-powered-footer">
            Powered by <span style={{ color: '#7B1113' }}>IIBC</span>
          </div>
        </div>

        {/* Main Registration Form (Exact Replica of apply_sheet.php) */}
        <div
          id="formContainer"
          className="sheet-page-content"
          style={{ display: confirmation ? 'none' : 'block' }}
        >
          <form id="applyForm" noValidate onSubmit={handleSubmit}>
            <input type="hidden" name="token" id="campaignToken" value={token} />

            <div className="reg-desktop-grid">
            <div className="reg-col-left">
            <div className="reg-card-box reg-order-1">
            {/* Pitch Deck Presentation Upload Field (First Field Above Project Name) */}
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                }}
              >
                <label
                  className="form-label"
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#E11D48"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                    <line x1="8" y1="21" x2="16" y2="21" />
                    <line x1="12" y1="17" x2="12" y2="21" />
                  </svg>
                  <span>Pitch Deck Presentation (PPT)</span>
                </label>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowGuidelinesModal(true);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#2563EB',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <span>Instructions</span>
                </button>
              </div>

              {/* Hidden File Input */}
              <input
                ref={pitchDeckInputRef}
                type="file"
                id="applyPitchDeckInput"
                name="pitch_deck"
                accept=".pptx,.ppt,.pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint,application/pdf"
                style={{ display: 'none' }}
                onChange={handleApplyPitchDeckFile}
              />
              <input type="hidden" id="applyPitchDeckFileName" name="pitch_deck_file" value={pitchDeckName} />

              {/* State 1: Dropzone Box (Empty State - Compact Row) */}
              <div
                id="pitchDeckDropzone"
                className={`pitch-deck-dropzone${isDragActive ? ' drag-active' : ''}`}
                onClick={() => pitchDeckInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragActive(false);
                }}
                onDrop={handlePitchDeckDrop}
                style={{
                  padding: '10px 14px',
                  display: pitchDeckFile ? 'none' : 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  border: '1.5px dashed #CBD5E1',
                  borderRadius: '12px',
                  background: '#F8FAFC',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '9px',
                      background: '#FFF1F2',
                      border: '1px solid #FECDD3',
                      color: '#E11D48',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="12" y1="18" x2="12" y2="12" />
                      <line x1="9" y1="15" x2="15" y2="15" />
                    </svg>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                      Upload Pitch Deck PPT / PDF
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                      Tap to browse (.pdf recommended, .pptx, .ppt) • Max 25 MB / 12 Slides
                    </div>
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#E11D48',
                      background: '#FFF1F2',
                      border: '1px solid #FECDD3',
                      padding: '4px 10px',
                      borderRadius: '7px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    Browse
                  </span>
                </div>
              </div>

              {/* State 2: Uploaded File Box (Active State - Compact) */}
              <div
                id="pitchDeckUploadedState"
                className="pitch-deck-uploaded-box"
                style={{
                  display: pitchDeckFile ? 'block' : 'none',
                  padding: '9px 12px',
                  border: '1.5px solid #E2E8F0',
                  borderRadius: '12px',
                  background: '#FFFFFF',
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowGuidelinesModal(true);
                }}
                title="Click to view slide deck instructions & 12-slide checklist"
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0, flex: 1 }}>
                    <div className="pitch-deck-file-tag" style={{ padding: '4px 8px', fontSize: '10.5px' }}>
                      PPTX
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        id="pitchDeckFileNameDisplay"
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 700,
                          color: '#0F172A',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {pitchDeckName || 'Presentation.pptx'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', marginTop: '1px' }}>
                        <span id="pitchDeckFileSizeDisplay" style={{ color: '#64748B', fontWeight: 600 }}>
                          {pitchDeckSizeLabel || '3.8 MB'}
                        </span>
                        <span style={{ color: '#CBD5E1' }}>•</span>
                        <span
                          style={{
                            color: '#16A34A',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px',
                          }}
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          ≤ 12 Slides Compliant
                        </span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={removeApplyPitchDeck}
                      className="pitch-deck-remove-btn"
                      title="Remove presentation"
                      style={{ width: '28px', height: '28px', fontSize: '16px' }}
                    >
                      &times;
                    </button>
                  </div>
                </div>
              </div>
            </div>

            </div>

            <div className="reg-card-box reg-order-2">
            <h3 className="reg-card-heading">Startup Overview &amp; Basic Details</h3>
            <div className="desktop-form-row-2col">
            {/* Field 1: Startup Project Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="applyTitle">
                Startup Project Name *
              </label>
              <input
                type="text"
                id="applyTitle"
                name="title"
                className="form-input"
                placeholder="e.g. LayerFlow"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Field 2: Short Tagline */}
            <div className="form-group">
              <label className="form-label" htmlFor="applyTagline">
                Short Tagline *
              </label>
              <input
                type="text"
                id="applyTagline"
                name="tagline"
                className="form-input"
                placeholder="e.g. AI workflow automation for teams"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                required
              />
            </div>
            </div>

            {/* Hidden input for Project Lead name (auto-synced from Member 1) */}
            <input type="hidden" id="applyLeadName" name="lead_name" value={leadName} />

            {/* Field 3 & 4: Department and Team Size (2 Columns) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="applyDepartment">
                  Department *
                </label>
                <select
                  id="applyDepartment"
                  name="department"
                  className="form-select"
                  value={department}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  required
                >
                  <option value="">Select</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="applyTeamSize">
                  Team Size *
                </label>
                <select
                  id="applyTeamSize"
                  name="team_size"
                  className="form-select"
                  value={teamSize}
                  onChange={(e) => handleTeamSizeChange(parseInt(e.target.value, 10))}
                >
                  <option value={1}>1 (Solo Lead)</option>
                  <option value={2}>2 Members</option>
                  <option value={3}>3 Members</option>
                  <option value={4}>4 Members</option>
                </select>
              </div>
            </div>

            </div>

            <div className="reg-card-box reg-order-4">
            <h3 className="reg-card-heading">Mentorship &amp; Project Scope</h3>
            {/* Field 5: Select Mentor */}
            <div className="form-group">
              <label
                className="form-label"
                htmlFor="applyMentorTrigger"
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
                <span>Select Mentor</span>
              </label>
              <div ref={mentorDropdownRef} style={{ position: 'relative' }}>
                <input type="hidden" id="applyMentor" name="mentor_name" value={mentorName} />
                <button
                  type="button"
                  id="applyMentorTrigger"
                  className="form-select"
                  aria-haspopup="listbox"
                  aria-expanded={mentorDropdownOpen}
                  onClick={() => setMentorDropdownOpen((open) => !open)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: mentorDropdownOpen ? '#7B1113' : undefined,
                    boxShadow: mentorDropdownOpen ? '0 0 0 3px rgba(123, 17, 19, 0.12)' : undefined,
                  }}
                >
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: mentorName ? '#0F172A' : '#475569',
                      fontWeight: mentorName ? 600 : 500,
                    }}
                  >
                    {selectedMentorOption?.label || mentorName || 'No Mentor Selected'}
                  </span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      flexShrink: 0,
                      transform: mentorDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.15s ease',
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {mentorDropdownOpen && (
                  <div
                    role="listbox"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 5px)',
                      left: 0,
                      right: 0,
                      zIndex: 60,
                      background: '#FFFFFF',
                      border: '1.5px solid #E2E8F0',
                      borderRadius: '12px',
                      boxShadow: '0 14px 32px -6px rgba(15, 23, 42, 0.18)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        padding: '8px',
                        borderBottom: '1px solid #F1F5F9',
                        background: '#FFFDFB',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '7px',
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#7B1113"
                        strokeWidth="2.2"
                        style={{ flexShrink: 0 }}
                      >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                      <input
                        ref={mentorSearchInputRef}
                        type="search"
                        value={mentorSearchQuery}
                        onChange={(e) => setMentorSearchQuery(e.target.value)}
                        placeholder="Search faculty mentor by name or dept..."
                        style={{
                          width: '100%',
                          border: '1px solid #E2E8F0',
                          borderRadius: '8px',
                          padding: '6px 9px',
                          fontSize: '12.5px',
                          color: '#0F172A',
                          outline: 'none',
                          background: '#FFFFFF',
                          fontFamily: 'inherit',
                        }}
                      />
                    </div>
                    <div style={{ maxHeight: '210px', overflowY: 'auto', padding: '5px' }}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={mentorName === ''}
                        onClick={() => {
                          setMentorName('');
                          setMentorDropdownOpen(false);
                          setMentorSearchQuery('');
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '8px 10px',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: mentorName === '' ? 700 : 500,
                          color: mentorName === '' ? '#7B1113' : '#475569',
                          background: mentorName === '' ? '#FEF2F2' : 'transparent',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        No Mentor Selected
                      </button>

                      {filteredMentorOptions.length === 0 ? (
                        <div
                          style={{
                            padding: '12px 10px',
                            fontSize: '12px',
                            color: '#64748B',
                            textAlign: 'center',
                          }}
                        >
                          No matching faculty mentor found
                        </div>
                      ) : (
                        filteredMentorOptions.map((m) => {
                          const isSelected = mentorName === m.name;
                          return (
                            <button
                              key={m.name}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setMentorName(m.name);
                                setMentorDropdownOpen(false);
                                setMentorSearchQuery('');
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '8px 10px',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '12.5px',
                                fontWeight: isSelected ? 700 : 500,
                                color: isSelected ? '#7B1113' : '#0F172A',
                                background: isSelected ? '#FEF2F2' : 'transparent',
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                                lineHeight: 1.35,
                              }}
                            >
                              {m.label}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Field 6: Category / Project Type */}
            <div className="form-group">
              <label className="form-label" htmlFor="applyCategory">
                Category / Project Type
              </label>
              <select
                id="applyCategory"
                name="category"
                className="form-select"
                value={category}
                onChange={(e) => {
                  const val = e.target.value;
                  setCategory(val);
                  if (val === 'Other') {
                    setTimeout(() => document.getElementById('applyOtherCategory')?.focus(), 50);
                  }
                }}
              >
                <option value="AI / Productivity">AI / Productivity</option>
                <option value="AI / Healthcare">AI / Healthcare</option>
                <option value="Campus Tech">Campus Tech</option>
                <option value="FinTech">FinTech</option>
                <option value="CleanTech / IoT">CleanTech / IoT</option>
                <option value="EdTech">EdTech</option>
                <option value="Software">Software</option>
                <option value="Hardware / Embedded">Hardware / Embedded</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Custom Other Category Box */}
            <div
              className="form-group"
              id="applyOtherCategoryGroup"
              style={{
                display: category === 'Other' ? 'block' : 'none',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '10px 12px',
                marginTop: '-4px',
                marginBottom: '12px',
              }}
            >
              <label
                className="form-label"
                htmlFor="applyOtherCategory"
                style={{ fontSize: '11px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}
              >
                Specify Other Project Type / Category *
              </label>
              <input
                type="text"
                id="applyOtherCategory"
                name="other_category"
                className="form-input"
                placeholder="e.g. Agritech, CyberSecurity, Robotics, Gaming, AR/VR"
                style={{ fontSize: '12px', borderColor: '#CBD5E1' }}
                value={otherCategory}
                onChange={(e) => setOtherCategory(e.target.value)}
              />
            </div>
            {/* Field 7: Idea Overview & Problem Statement */}
            <div className="form-group">
              <label className="form-label" htmlFor="applyDescription">
                Idea Overview &amp; Problem Statement
              </label>
              <textarea
                id="applyDescription"
                name="description"
                className="form-textarea"
                placeholder="Describe the problem, innovative solution, and target market..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            </div>
            </div>

            <div className="reg-col-right">
            <div className="reg-card-box reg-order-3">
            {/* Dynamic Team Members Details Section */}
            <div
              id="applyTeamMembersSection"
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '14px',
                padding: '12px',
                marginBottom: '14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                }}
              >
                <label
                  className="form-label"
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#7B1113"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>Team Members Details</span>
                </label>
                <span
                  id="applyTeamMembersBadge"
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#7B1113',
                    background: '#FDF2F2',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    border: '1px solid #FECDD3',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {teamSize} Member{teamSize > 1 ? 's' : ''}
                </span>
              </div>

              {/* Member Cards List Container */}
              <div
                id="applyTeamMembersList"
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                {visibleMembers.map((m, idx) => {
                  const i = idx + 1;
                  const isLead = i === 1;
                  return (
                    <div
                      key={i}
                      className="apply-member-card"
                      data-member-index={i}
                      style={{
                        background: '#FFFFFF',
                        border: `1.5px solid ${isLead ? '#FECDD3' : '#E2E8F0'}`,
                        borderRadius: '12px',
                        padding: '10px 12px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                      }}
                    >
                      {/* Header: Title and Role Badge */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '7px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              background: isLead ? '#7B1113' : '#F1F5F9',
                              color: isLead ? '#FFFFFF' : '#475569',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '10.5px',
                              fontWeight: 800,
                              flexShrink: 0,
                            }}
                          >
                            {i}
                          </span>
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 700,
                              color: '#0F172A',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {isLead ? 'Member 1 (Project Lead)' : `Member ${i} (Contributor)`}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              whiteSpace: 'nowrap',
                              color: isLead ? '#7B1113' : '#64748B',
                              background: isLead ? '#FDF2F2' : '#F1F5F9',
                              padding: '2px 7px',
                              borderRadius: '9999px',
                              border: `1px solid ${isLead ? '#FECDD3' : '#E2E8F0'}`,
                              lineHeight: 1.2,
                            }}
                          >
                            {isLead ? 'Project Lead' : 'Contributor'}
                          </span>
                          {!isLead && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMember(idx)}
                              style={{
                                background: '#FFF1F2',
                                border: '1px solid #FECDD3',
                                color: '#E11D48',
                                borderRadius: '9999px',
                                padding: '2px 7px',
                                fontSize: '10px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Photo Upload Row */}
                      <div
                        className="member-photo-upload-row"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          marginBottom: '8px',
                          padding: '5px 8px',
                          background: '#F8FAFC',
                          border: '1px dashed #CBD5E1',
                          borderRadius: '8px',
                        }}
                      >
                        <div
                          className="member-avatar-box"
                          id={`applyAvatarBox_${i}`}
                          onClick={() => document.getElementById(`applyPhotoInput_${i}`)?.click()}
                          title="Click to upload student photo"
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: '#FDF2F2',
                            border: '1.5px solid #FECDD3',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            cursor: 'pointer',
                            overflow: 'hidden',
                            position: 'relative',
                          }}
                        >
                          <svg
                            id={`applyAvatarIcon_${i}`}
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#7B1113"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={m.photo ? { display: 'none' } : undefined}
                          >
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                          <img
                            id={`applyAvatarImg_${i}`}
                            src={m.photo}
                            alt="Student photo"
                            style={{
                              display: m.photo ? 'block' : 'none',
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                            <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#334155' }}>
                              Student Profile Photo <span style={{ color: '#DC2626' }}>*</span>
                            </span>
                          </div>
                          <div style={{ fontSize: '10px', color: '#64748B', lineHeight: 1.35, marginTop: '2px', marginBottom: '4px' }}>
                            Please upload a clear, recent photograph with your full face clearly visible.
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                            <button
                              type="button"
                              onClick={() => document.getElementById(`applyPhotoInput_${i}`)?.click()}
                              style={{
                                background: '#FFFFFF',
                                border: '1px solid #CBD5E1',
                                borderRadius: '5px',
                                padding: '2px 7px',
                                fontSize: '10px',
                                fontWeight: 700,
                                color: '#7B1113',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                              }}
                            >
                              <svg
                                width="10"
                                height="10"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              >
                                <polyline points="16 16 12 12 8 16" />
                                <line x1="12" y1="12" x2="12" y2="21" />
                                <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                              </svg>
                              <span id={`applyPhotoBtnText_${i}`}>
                                {m.photo ? 'Change Photo' : 'Upload Photo *'}
                              </span>
                            </button>
                            <button
                              type="button"
                              id={`applyPhotoRemoveBtn_${i}`}
                              onClick={() => removeApplyMemberPhoto(idx)}
                              style={{
                                display: m.photo ? 'inline-block' : 'none',
                                background: '#FFF1F2',
                                border: '1px solid #FECDD3',
                                borderRadius: '5px',
                                padding: '2px 6px',
                                fontSize: '10px',
                                fontWeight: 700,
                                color: '#E11D48',
                                cursor: 'pointer',
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <input
                          type="file"
                          id={`applyPhotoInput_${i}`}
                          className="apply-member-photo-file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => handleApplyMemberPhoto(idx, e)}
                        />
                        <input
                          type="hidden"
                          className="apply-member-photo-data"
                          id={`applyPhotoData_${i}`}
                          value={m.photo}
                        />
                      </div>

                      {/* Row 1: Name and Class */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '6px',
                        }}
                      >
                        <div>
                          <label
                            className="form-label"
                            style={{ fontSize: '10.5px', marginBottom: '2px', fontWeight: 700, color: '#334155' }}
                          >
                            Name *
                          </label>
                          <input
                            type="text"
                            className="form-input apply-member-name"
                            placeholder="e.g. Gautam Sakelu"
                            value={m.name}
                            onChange={(e) => updateMemberField(idx, 'name', e.target.value)}
                            required
                            style={{
                              padding: '5px 8px',
                              fontSize: '11.5px',
                              height: '32px',
                              borderRadius: '8px',
                            }}
                          />
                        </div>
                        <div>
                          <label
                            className="form-label"
                            style={{ fontSize: '10.5px', marginBottom: '2px', fontWeight: 700, color: '#334155' }}
                          >
                            Contact Number *
                          </label>
                          <input
                            type="tel"
                            inputMode="tel"
                            className="form-input apply-member-phone"
                            placeholder="e.g. 9876543210"
                            value={m.phone}
                            onChange={(e) => updateMemberField(idx, 'phone', e.target.value)}
                            required
                            style={{
                              padding: '5px 8px',
                              fontSize: '11.5px',
                              height: '32px',
                              borderRadius: '8px',
                            }}
                          />
                        </div>
                      </div>

                      {/* Row 2: Roll No. and Department */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '6px',
                        }}
                      >
                        <div>
                          <label
                            className="form-label"
                            style={{ fontSize: '10.5px', marginBottom: '2px', fontWeight: 700, color: '#334155' }}
                          >
                            Roll No. *
                          </label>
                          <input
                            type="text"
                            className="form-input apply-member-roll"
                            placeholder="e.g. 2021-IT-017"
                            value={m.roll}
                            onChange={(e) => updateMemberField(idx, 'roll', e.target.value)}
                            required
                            style={{
                              padding: '5px 8px',
                              fontSize: '11.5px',
                              height: '32px',
                              borderRadius: '8px',
                            }}
                          />
                        </div>
                        <div>
                          <label
                            className="form-label"
                            style={{ fontSize: '10.5px', marginBottom: '2px', fontWeight: 700, color: '#334155' }}
                          >
                            Department *
                          </label>
                          <select
                            className="form-select apply-member-dept"
                            value={m.dept}
                            onChange={(e) => updateMemberField(idx, 'dept', e.target.value)}
                            required
                            style={{
                              padding: '5px 8px',
                              fontSize: '11.5px',
                              height: '32px',
                              borderRadius: '8px',
                            }}
                          >
                            <option value="">Select</option>
                            {DEPARTMENTS.map((dept) => (
                              <option key={dept} value={dept}>
                                {dept}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Row 3: Email Id and Academic Year */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                          <label
                            className="form-label"
                            style={{ fontSize: '10.5px', marginBottom: '2px', fontWeight: 700, color: '#334155' }}
                          >
                            Email Id *
                          </label>
                          <input
                            type="email"
                            className="form-input apply-member-email"
                            placeholder="e.g. gautam@gmail.com"
                            value={m.email}
                            onChange={(e) => updateMemberField(idx, 'email', e.target.value)}
                            required
                            style={{
                              padding: '5px 8px',
                              fontSize: '11.5px',
                              height: '32px',
                              borderRadius: '8px',
                            }}
                          />
                        </div>
                        <div>
                          <label
                            className="form-label"
                            style={{ fontSize: '10.5px', marginBottom: '2px', fontWeight: 700, color: '#334155' }}
                          >
                            Academic Year *
                          </label>
                          <select
                            className="form-select apply-member-year"
                            value={m.year}
                            onChange={(e) => updateMemberField(idx, 'year', e.target.value)}
                            required
                            style={{
                              padding: '5px 8px',
                              fontSize: '11.5px',
                              height: '32px',
                              borderRadius: '8px',
                            }}
                          >
                            <option value="">Select</option>
                            {ACADEMIC_YEARS.map((yr) => (
                              <option key={yr} value={yr}>
                                {yr}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {teamSize < 4 && (
              <div style={{ marginTop: '-6px', marginBottom: '16px' }}>
                <button
                  type="button"
                  onClick={handleAddMember}
                  style={{
                    width: '100%',
                    height: '38px',
                    borderRadius: '10px',
                    border: '1.5px dashed #CBD5E1',
                    background: '#F8FAFC',
                    color: '#7B1113',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <span>+ Add Team Member ({teamSize}/4)</span>
                </button>
              </div>
            )}

            </div>
            <div className="reg-card-box reg-order-5">
            {/* Field 7b: Optional Live Demo & GitHub Repository Links */}
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                }}
              >
                <label
                  className="form-label"
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                  <span>Demo &amp; Repository Links</span>
                </label>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#64748B',
                    background: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    padding: '2px 7px',
                    borderRadius: '9999px',
                  }}
                >
                  Optional
                </span>
              </div>

              <div className="reg-links-row-desktop" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {/* GitHub Repository Input */}
                <div style={{ position: 'relative' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '11px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'flex',
                      alignItems: 'center',
                      color: '#475569',
                      pointerEvents: 'none',
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                      />
                    </svg>
                  </div>
                  <input
                    type="url"
                    id="applyGithubUrl"
                    name="github_url"
                    className="form-input"
                    style={{ paddingLeft: '34px', fontSize: '12.5px' }}
                    placeholder="GitHub repository link (e.g. https://github.com/username/project)"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                  />
                </div>

                {/* Live Demo / Vercel / Render Link Input */}
                <div style={{ position: 'relative' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '11px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'flex',
                      alignItems: 'center',
                      color: '#16A34A',
                      pointerEvents: 'none',
                    }}
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                  </div>
                  <input
                    type="url"
                    id="applyDemoUrl"
                    name="demo_url"
                    className="form-input"
                    style={{ paddingLeft: '34px', fontSize: '12.5px' }}
                    placeholder="Live Demo link (Vercel, Render, Netlify, e.g. https://myproject.vercel.app)"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                  />
                </div>
              </div>
            </div>

            </div>
            <div className="reg-order-6">
            {/* Error Banner */}
            <div
              id="submitErrorBanner"
              style={{
                display: submitError ? 'block' : 'none',
                background: '#FEF2F2',
                border: '1.5px solid #FCA5A5',
                color: '#B91C1C',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: 600,
                marginBottom: '14px',
              }}
            >
              {submitError}
            </div>

            {/* Submit Button (Exact Replica of Submit Application) */}
            <div style={{ marginTop: '10px' }}>
              <button
                type="submit"
                id="btnSubmitApply"
                className="btn-submit-apply"
                disabled={isSubmitting}
              >
                <span id="submitBtnText">
                  {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
                </span>
              </button>
            </div>
            </div>
            </div>
            </div>
          </form>
        </div>
      </div>

      {/* Pitch Deck Instructions & 12-Slide Guidelines Sheet Modal (Exact Replica) */}
      <div
        id="guidelinesModal"
        className="guidelines-backdrop"
        style={{ display: showGuidelinesModal ? 'flex' : 'none' }}
        onClick={() => setShowGuidelinesModal(false)}
      >
        <div className="guidelines-sheet-panel" onClick={(e) => e.stopPropagation()}>
          {/* Grab Handle */}
          <div style={{ paddingTop: '10px', textAlign: 'center' }}>
            <div className="sheet-handle-pill" style={{ marginBottom: '8px' }} />
          </div>

          {/* Sheet Header */}
          <div
            style={{
              padding: '4px 18px 12px 18px',
              borderBottom: '1px solid #F1F5F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    color: '#7B1113',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid #FECDD3',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                    <line x1="8" y1="21" x2="16" y2="21" />
                    <line x1="12" y1="17" x2="12" y2="21" />
                  </svg>
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Pitch Deck Presentation Rules
                </h3>
              </div>
              <p style={{ margin: '3px 0 0 0', fontSize: '11.5px', color: '#64748B' }}>
                Atharva University Mumbai • Student Project / Project Friday 12-Slide Format
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGuidelinesModal(false)}
              style={{
                background: '#F1F5F9',
                border: 'none',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                fontSize: '16px',
                color: '#64748B',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              &times;
            </button>
          </div>

          {/* Sheet Body */}
          <div className="guidelines-body-scroll no-scrollbar">
            {/* Highlights: 12 Slides Max & 25 MB Max */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
              <div
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '9px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    background: '#FDF2F2',
                    border: '1px solid #FECDD3',
                    color: '#7B1113',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '13px',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  12
                </div>
                <div style={{ minWidth: 0, lineHeight: 1.25 }}>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>
                    Max 12 Slides
                  </div>
                  <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 500 }}>
                    University PPT standard
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '9px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    background: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    color: '#B45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  25M
                </div>
                <div style={{ minWidth: 0, lineHeight: 1.25 }}>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>
                    Max 25 MB
                  </div>
                  <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 500 }}>
                    .pdf (recommended) • .pptx • .ppt
                  </div>
                </div>
              </div>
            </div>

            {/* Mandatory 12-Slide Structure (Numbered 01 to 12) */}
            <div
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#7B1113',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              Mandatory 12-Slide College Format
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {GUIDELINES_SLIDES.map((s) => (
                <div key={s.num} className="pitch-guideline-slide-row">
                  <span className="pitch-slide-num">{s.num}</span>
                  <div className="pitch-slide-info">
                    <div className="pitch-slide-title">{s.title}</div>
                    <div className="pitch-slide-sub">{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
