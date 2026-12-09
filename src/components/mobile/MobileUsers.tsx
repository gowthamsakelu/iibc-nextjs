'use client';

import React, { useState, useEffect, useMemo } from 'react';
import type { UserRecord } from '@/lib/services/users';

type PermissionAction = 'view' | 'add' | 'edit' | 'delete' | 'download';
type PermissionMatrix = Record<string, Record<string, Record<PermissionAction, boolean>>>;

interface PermissionFeature {
  feat: string;
  label: string;
}

interface PermissionGroup {
  mod: string;
  title: string;
  icon: React.ReactNode;
  features: PermissionFeature[];
}

const PERMISSION_ACTIONS: PermissionAction[] = ['view', 'add', 'edit', 'delete', 'download'];

const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    mod: 'projects',
    title: 'Projects & Applications',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
        <path d="M3 21h18" />
        <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
        <path d="M9 9h1" />
        <path d="M9 13h1" />
        <path d="M9 17h1" />
        <path d="M14 9h1" />
        <path d="M14 13h1" />
        <path d="M14 17h1" />
      </svg>
    ),
    features: [
      { feat: 'project_applications', label: 'Project Applications' },
      { feat: 'project_details', label: 'Project Details' },
      { feat: 'stage_progression', label: 'Stage Progression' },
      { feat: 'team_management', label: 'Team Management' },
      { feat: 'timeline_updates', label: 'Timeline Updates' },
    ],
  },
  {
    mod: 'evaluation',
    title: 'Evaluation & Scoring',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    features: [
      { feat: 'evaluation_rubrics', label: 'Evaluation Rubrics' },
      { feat: 'award_marks', label: 'Award Marks & Scores' },
      { feat: 'review_decisions', label: 'Review Decisions & Remarks' },
      { feat: 'evaluation_reports', label: 'Evaluation Reports' },
    ],
  },
  {
    mod: 'funding',
    title: 'Seed Funding & Grants',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    features: [
      { feat: 'fund_requests', label: 'Fund Requests' },
      { feat: 'grant_approvals', label: 'Grant Approvals' },
      { feat: 'disbursement_tracking', label: 'Disbursement Tracking' },
    ],
  },
  {
    mod: 'mentorship',
    title: 'Mentorship & Review Meetings',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
    features: [
      { feat: 'mentor_allocation', label: 'Mentor Allocation' },
      { feat: 'presentation_schedules', label: 'Presentation Schedules' },
      { feat: 'committee_reviews', label: 'Committee Reviews' },
    ],
  },
  {
    mod: 'students',
    title: 'Student Academic Records',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    features: [
      { feat: 'student_profiles', label: 'Student Profiles' },
      { feat: 'academic_credentials', label: 'Academic Credentials' },
      { feat: 'scholar_badges', label: 'Scholar Badges' },
    ],
  },
  {
    mod: 'administration',
    title: 'ERP Administration',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
    features: [
      { feat: 'user_roles', label: 'User Roles & Access' },
      { feat: 'audit_notifications', label: 'Audit & Notifications' },
    ],
  },
];

function computeInitialsFromName(name: string): string {
  const parts = (name || 'US').trim().split(/\s+/);
  if (parts.length > 1) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

function buildPermissionMatrix(
  rawPermissions: Record<string, unknown> | null | undefined,
  role: string
): PermissionMatrix {
  const matrix: PermissionMatrix = {};
  const roleLower = (role || 'Student').toLowerCase();

  for (const group of PERMISSION_GROUPS) {
    matrix[group.mod] = {};
    const rawMod = rawPermissions?.[group.mod] as Record<string, Record<string, boolean>> | undefined;

    for (const { feat } of group.features) {
      matrix[group.mod][feat] = {
        view: false,
        add: false,
        edit: false,
        delete: false,
        download: false,
      };
      const rawFeat = rawMod?.[feat];

      for (const act of PERMISSION_ACTIONS) {
        if (rawFeat && typeof rawFeat[act] !== 'undefined') {
          matrix[group.mod][feat][act] = !!rawFeat[act];
        } else if (roleLower === 'admin') {
          matrix[group.mod][feat][act] = true;
        } else if (roleLower === 'faculty') {
          matrix[group.mod][feat][act] = act !== 'delete';
        } else {
          matrix[group.mod][feat][act] = act === 'view';
        }
      }
    }
  }
  return matrix;
}

function buildPresetMatrix(role: string): PermissionMatrix {
  const roleLower = role.toLowerCase();
  const matrix: PermissionMatrix = {};

  for (const group of PERMISSION_GROUPS) {
    matrix[group.mod] = {};
    for (const { feat } of group.features) {
      matrix[group.mod][feat] = {
        view: false,
        add: false,
        edit: false,
        delete: false,
        download: false,
      };
      for (const act of PERMISSION_ACTIONS) {
        let checked = false;
        if (roleLower === 'admin') {
          checked = true;
        } else if (roleLower === 'faculty') {
          if (act === 'view' || act === 'download') checked = true;
          else if (act === 'add' || act === 'edit') {
            checked =
              group.mod === 'evaluation' ||
              feat === 'timeline_updates' ||
              feat === 'committee_reviews';
          }
        } else if (roleLower === 'staff') {
          if (act === 'view' || act === 'download') checked = true;
          else if (act === 'add' || act === 'edit') {
            checked =
              feat === 'project_applications' ||
              feat === 'presentation_schedules' ||
              feat === 'fund_requests';
          }
        } else {
          if (act === 'view') {
            checked =
              feat === 'project_applications' ||
              feat === 'project_details' ||
              feat === 'evaluation_reports' ||
              feat === 'presentation_schedules' ||
              feat === 'student_profiles';
          } else if (act === 'add') {
            checked = feat === 'timeline_updates' || feat === 'fund_requests';
          }
        }
        matrix[group.mod][feat][act] = checked;
      }
    }
  }
  return matrix;
}

function sortWithSuperAdminFirst(list: UserRecord[]): UserRecord[] {
  const copy = [...list];
  const idx = copy.findIndex((u) => {
    const role = (u.role || '').toLowerCase();
    const empid = (u.emp_id || '').toLowerCase();
    return role.includes('super admin') || role === 'superadmin' || empid === 'iibc_superadmin';
  });
  if (idx > 0) {
    const [superAdmin] = copy.splice(idx, 1);
    copy.unshift(superAdmin);
  }
  return copy;
}

export interface MobileUsersProps {
  initialUsers: UserRecord[];
  counts?: Record<string, number>;
}

export default function MobileUsers({ initialUsers, counts }: MobileUsersProps) {
  const [users, setUsers] = useState<UserRecord[]>(() => sortWithSuperAdminFirst(initialUsers));
  const [currentActiveRole, setCurrentActiveRole] = useState<string>('All');
  const [currentSearchVal, setCurrentSearchVal] = useState<string>('');
  const [failedAvatars, setFailedAvatars] = useState<Record<number, boolean>>({});

  // Context action menu state
  const [activeActionUserId, setActiveActionUserId] = useState<number | null>(null);
  const [actionMenuStyle, setActionMenuStyle] = useState<React.CSSProperties>({ display: 'none' });

  // Add user sheet state
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [addAvatarBase64, setAddAvatarBase64] = useState('');
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [departments, setDepartments] = useState<string[]>([]);

  useEffect(() => {
    let mounted = true;
    fetch('/api/departments')
      .then((res) => res.json())
      .then((d) => {
        if (!mounted) return;
        const list = Array.isArray(d?.departments) ? d.departments : [];
        setDepartments(list.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0));
      })
      .catch(() => {
        if (mounted) setDepartments([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // User details & permissions sheet state
  const [isDetailsSheetOpen, setIsDetailsSheetOpen] = useState(false);
  const [activeUserId, setActiveUserId] = useState<number | null>(null);
  const [activeUserData, setActiveUserData] = useState<UserRecord | null>(null);
  const [isUserInfoExpanded, setIsUserInfoExpanded] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSavingPerms, setIsSavingPerms] = useState(false);

  // Quick edit form fields
  const [editAvatarBase64, setEditAvatarBase64] = useState('');
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editRole, setEditRole] = useState('Student');
  const [editStatus, setEditStatus] = useState('Active');
  const [editDept, setEditDept] = useState('Information Technology');
  const [editManager, setEditManager] = useState('Dr. Anand Barai (Director)');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLoc, setEditLoc] = useState('Mumbai Campus');
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editShortDetails, setEditShortDetails] = useState('');

  // Permissions state
  const [permRole, setPermRole] = useState('Student');
  const [permissions, setPermissions] = useState<PermissionMatrix>(() => buildPermissionMatrix(null, 'Student'));

  // Toast state
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const computedCounts = useMemo(() => {
    if (counts) return counts;
    const c = { All: users.length, Admins: 0, Faculty: 0, Students: 0, Staff: 0 };
    for (const u of users) {
      const r = (u.role || '').toLowerCase();
      if (r.includes('admin')) c.Admins++;
      else if (r === 'faculty' || r === 'mentor') c.Faculty++;
      else if (r === 'student') c.Students++;
      else if (r === 'staff' || r === 'manager') c.Staff++;
    }
    return c;
  }, [counts, users]);

  const filteredUsers = useMemo(() => {
    const search = currentSearchVal.toLowerCase().trim();
    const activeLower = currentActiveRole.toLowerCase();

    return users.filter((u) => {
      const cardRole = (u.role || '').toLowerCase();
      let roleMatches = currentActiveRole === 'All';
      if (!roleMatches) {
        if ((activeLower === 'admin' || activeLower === 'admins') && (cardRole.includes('admin') || cardRole.includes('super admin'))) {
          roleMatches = true;
        } else if (activeLower === 'faculty' && (cardRole === 'faculty' || cardRole === 'mentor')) {
          roleMatches = true;
        } else if (activeLower === 'student' && cardRole === 'student') {
          roleMatches = true;
        } else if (activeLower === 'staff' && (cardRole === 'staff' || cardRole === 'manager')) {
          roleMatches = true;
        }
      }

      let searchMatches = true;
      if (search) {
        const name = (u.name || '').toLowerCase();
        const email = (u.email || '').toLowerCase();
        const designation = (u.designation || '').toLowerCase();
        const department = (u.department || '').toLowerCase();
        const empid = (u.emp_id || '').toLowerCase();
        searchMatches =
          name.includes(search) ||
          email.includes(search) ||
          designation.includes(search) ||
          department.includes(search) ||
          empid.includes(search) ||
          cardRole.includes(search);
      }

      return roleMatches && searchMatches;
    });
  }, [users, currentActiveRole, currentSearchVal]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('#userActionSheet') && !target.closest('.btn-menu')) {
        setActiveActionUserId(null);
      }
    }
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  function showUserToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }

  function clearUserSearch() {
    setCurrentSearchVal('');
  }

  function openUserActionMenu(userId: number, e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (activeActionUserId === userId) {
      setActiveActionUserId(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const sheetHeight = 240;
    const rightPos = Math.max(12, window.innerWidth - rect.right);
    let topPos = rect.bottom + 6;
    if (topPos + sheetHeight > window.innerHeight) {
      topPos = Math.max(10, rect.top - sheetHeight - 6);
    }

    setActionMenuStyle({
      position: 'fixed',
      top: `${topPos}px`,
      right: `${rightPos}px`,
      left: 'auto',
      bottom: 'auto',
      zIndex: 950,
    });
    setActiveActionUserId(userId);
  }

  function openAddUserSheet() {
    setIsAddSheetOpen(true);
  }

  function resetAddUserForm() {
    const form = document.getElementById('addUserForm') as HTMLFormElement | null;
    if (form) form.reset();
    setAddAvatarBase64('');
    setShowAddPassword(false);
    setIsAddSheetOpen(false);
  }

  function handleUserImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64 = String(evt.target?.result || '');
      setAddAvatarBase64(base64);
    };
    reader.readAsDataURL(file);
  }

  async function handleCreateUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    const emailVal = String(payload.email ?? '').trim();
    if (!/\.(org|edu\.in|in)$/i.test(emailVal)) {
      alert('Only official emails are allowed (.org, .edu.in, .in). Personal emails are not accepted.');
      return;
    }
    if (addAvatarBase64) {
      payload.avatar_img = addAvatarBase64;
    }

    setIsCreatingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.user) {
        resetAddUserForm();
        window.location.reload();
      } else {
        alert(data.error || (data.errors ? Object.values(data.errors).join('\n') : 'Failed to create user'));
      }
    } catch (err) {
      console.error(err);
      alert('Error creating user');
    } finally {
      setIsCreatingUser(false);
    }
  }

  async function openUserDetailsSheet(userId: number) {
    const u = users.find((item) => item.id === userId);
    if (u) {
      const cloned = JSON.parse(JSON.stringify(u)) as UserRecord;
      setActiveUserId(userId);
      setActiveUserData(cloned);
      setPermRole(cloned.role || 'Student');
      setPermissions(buildPermissionMatrix(cloned.permissions, cloned.role || 'Student'));
      syncEditFieldsFromUser(cloned);
    }
    setIsEditMode(false);
    setIsUserInfoExpanded(false);
    setIsDetailsSheetOpen(true);
    (window as unknown as { SheetManager?: { open: (id: string) => void } }).SheetManager?.open('userDetailsSheet');

    try {
      const res = await fetch(`/api/users/${userId}`, { cache: 'no-store' });
      const data = await res.json();
      if (data?.success && data.user) {
        const fresh = data.user as UserRecord;
        setActiveUserId(fresh.id);
        setActiveUserData(JSON.parse(JSON.stringify(fresh)));
        setPermRole(fresh.role || 'Student');
        setPermissions(buildPermissionMatrix(fresh.permissions, fresh.role || 'Student'));
        syncEditFieldsFromUser(fresh);
        setUsers((prev) =>
          sortWithSuperAdminFirst(prev.map((item) => (item.id === fresh.id ? fresh : item)))
        );
      }
    } catch {
      // keep local fallback
    }
  }

  function syncEditFieldsFromUser(u: UserRecord) {
    setEditName(u.name || '');
    setEditTitle(u.designation || '');
    setEditRole(u.role || 'Student');
    setEditStatus(u.status || 'Active');
    setEditDept(u.department || 'Information Technology');
    setEditManager(u.reporting_manager || 'Dr. Anand Barai (Director)');
    setEditEmail(u.email || '');
    setEditPhone(u.phone || '');
    setEditLoc(u.location || 'Mumbai Campus');
    setEditUsername(u.user_id || u.emp_id || '');
    setEditPassword('');
    setEditShortDetails(u.short_details || '');
    setEditAvatarBase64(u.avatar_img || '');
  }

  function toggleEditUserInfo(forceMode?: boolean) {
    const nextMode = typeof forceMode === 'boolean' ? forceMode : !isEditMode;
    setIsEditMode(nextMode);
    if (nextMode && activeUserData) {
      setIsUserInfoExpanded(true);
      syncEditFieldsFromUser(activeUserData);
    }
  }

  function actionUserViewDetails() {
    const id = activeActionUserId;
    setActiveActionUserId(null);
    if (id) openUserDetailsSheet(id);
  }

  function actionUserEditInfo() {
    const id = activeActionUserId;
    setActiveActionUserId(null);
    if (id) {
      const u = users.find((item) => item.id === id);
      openUserDetailsSheet(id);
      setTimeout(() => {
        setIsUserInfoExpanded(true);
        setIsEditMode(true);
        if (u) syncEditFieldsFromUser(u);
      }, 250);
    }
  }

  function actionUserWhatsApp() {
    const id = activeActionUserId;
    setActiveActionUserId(null);
    const u = users.find((item) => item.id === id);
    if (u && u.phone) {
      const clean = u.phone.replace(/[^0-9]/g, '');
      if (clean) window.open(`https://wa.me/${clean}`, '_blank');
      else alert('No valid phone number for WhatsApp.');
    } else {
      alert('No phone number registered for this user.');
    }
  }

  function actionUserCall() {
    const id = activeActionUserId;
    setActiveActionUserId(null);
    const u = users.find((item) => item.id === id);
    if (u && u.phone) {
      window.location.href = `tel:${u.phone}`;
    } else {
      alert('No phone number registered for this user.');
    }
  }

  async function actionUserDelete() {
    const id = activeActionUserId;
    setActiveActionUserId(null);
    const u = users.find((item) => item.id === id);
    if (!u || !id) return;

    if (!confirm(`Are you sure you want to delete user "${u.name}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${id}/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) => prev.filter((item) => item.id !== id));
        showUserToast(`User ${u.name} deleted successfully`);
        setTimeout(() => window.location.reload(), 600);
      } else {
        alert(data.error || 'Failed to delete user');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting user');
    }
  }

  function handleEditUserImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Photo is too large. Please select an image under 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64 = String(evt.target?.result || '');
      setEditAvatarBase64(base64);
      setActiveUserData((prev) => (prev ? { ...prev, avatar_img: base64 } : prev));
    };
    reader.readAsDataURL(file);
  }

  function triggerEditUserPhotoUpload() {
    if (!isEditMode) {
      toggleEditUserInfo(true);
    }
    setTimeout(() => {
      const fileInput = document.getElementById('editUserFileInput');
      if (fileInput) fileInput.click();
    }, 150);
  }

  function handleBottomDiscard() {
    if (isEditMode) {
      toggleEditUserInfo(false);
    } else if (activeUserData) {
      setPermissions(buildPermissionMatrix(activeUserData.permissions, activeUserData.role || 'Student'));
      setPermRole(activeUserData.role || 'Student');
      showUserToast('Permissions reset to saved state');
    }
  }

  async function handleBottomSave() {
    if (isEditMode) {
      const form = document.getElementById('userQuickEditForm') as HTMLFormElement | null;
      if (form) form.requestSubmit();
    } else {
      await handleSavePermissions();
    }
  }

  async function handleSaveUserQuickEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeUserId) return;

    const payload: Record<string, unknown> = {
      name: editName,
      designation: editTitle,
      role: editRole,
      status: editStatus,
      department: editDept,
      reporting_manager: editManager,
      email: editEmail,
      phone: editPhone,
      location: editLoc,
      user_id: editUsername.trim(),
      short_details: editShortDetails,
      avatar_img: editAvatarBase64,
    };
    if (editPassword.trim()) {
      payload.password = editPassword.trim();
    }

    try {
      const res = await fetch(`/api/users/${activeUserId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.user) {
        const updatedUser = data.user as UserRecord;
        setUsers((prev) =>
          sortWithSuperAdminFirst(prev.map((item) => (item.id === activeUserId ? updatedUser : item)))
        );
        setActiveUserData(JSON.parse(JSON.stringify(updatedUser)));
        setPermRole(updatedUser.role || 'Student');
        setPermissions(buildPermissionMatrix(updatedUser.permissions, updatedUser.role || 'Student'));
        setIsEditMode(false);
        setIsUserInfoExpanded(false);
        showUserToast('User details and photo updated successfully!');
      } else {
        alert(data.error || 'Failed to update user');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving user changes');
    }
  }

  async function handleSavePermissions() {
    if (!activeUserId) return;
    setIsSavingPerms(true);
    try {
      const res = await fetch(`/api/users/${activeUserId}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions, role: permRole }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        const updatedUser = data.user as UserRecord;
        setUsers((prev) =>
          sortWithSuperAdminFirst(prev.map((item) => (item.id === activeUserId ? updatedUser : item)))
        );
        setActiveUserData(JSON.parse(JSON.stringify(updatedUser)));
        showUserToast('ERP permissions saved successfully!');
      } else {
        alert(data.error || 'Failed to save permissions');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving permissions');
    } finally {
      setIsSavingPerms(false);
    }
  }

  const actionMenuUser = users.find((u) => u.id === activeActionUserId) || null;
  const udStatusLower = (activeUserData?.status || 'Active').toLowerCase();
  const udCleanPhone = (activeUserData?.phone || '').replace(/[^0-9]/g, '');
  const udInitials =
    activeUserData?.initials || computeInitialsFromName(activeUserData?.name || 'US');

  return (
    <>
      {/* Search Bar */}
      <div className="user-page-container">
        <div className="user-search-wrapper">
          <div className="user-search-box">
            <svg
              className="user-search-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              id="userSearchInput"
              className="user-search-input"
              placeholder="Search by name, email, department or role..."
              autoComplete="off"
              value={currentSearchVal}
              onChange={(e) => setCurrentSearchVal(e.target.value)}
            />
            <button
              type="button"
              id="userSearchClear"
              className="user-search-clear"
              onClick={clearUserSearch}
              style={{ display: currentSearchVal.trim() ? 'block' : 'none' }}
              aria-label="Clear search"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Filter Pills (College ERP Roles: All, Admins, Faculty, Students, Staff) */}
        <div className="user-pills-bar">
          <button
            type="button"
            className={`user-role-pill${currentActiveRole === 'All' ? ' active' : ''}`}
            data-role="All"
            onClick={() => setCurrentActiveRole('All')}
          >
            <span>All</span>
            <span className="user-pill-count" id="countAll">
              {computedCounts.All ?? 0}
            </span>
          </button>
          <button
            type="button"
            className={`user-role-pill${currentActiveRole === 'Admin' ? ' active' : ''}`}
            data-role="Admin"
            onClick={() => setCurrentActiveRole('Admin')}
          >
            <span>Admins</span>
            <span className="user-pill-count" id="countAdmin">
              {computedCounts.Admins ?? 0}
            </span>
          </button>
          <button
            type="button"
            className={`user-role-pill${currentActiveRole === 'Faculty' ? ' active' : ''}`}
            data-role="Faculty"
            onClick={() => setCurrentActiveRole('Faculty')}
          >
            <span>Faculty</span>
            <span className="user-pill-count" id="countFaculty">
              {computedCounts.Faculty ?? 0}
            </span>
          </button>
          <button
            type="button"
            className={`user-role-pill${currentActiveRole === 'Student' ? ' active' : ''}`}
            data-role="Student"
            onClick={() => setCurrentActiveRole('Student')}
          >
            <span>Students</span>
            <span className="user-pill-count" id="countStudent">
              {computedCounts.Students ?? 0}
            </span>
          </button>
          <button
            type="button"
            className={`user-role-pill${currentActiveRole === 'Staff' ? ' active' : ''}`}
            data-role="Staff"
            onClick={() => setCurrentActiveRole('Staff')}
          >
            <span>Staff</span>
            <span className="user-pill-count" id="countStaff">
              {computedCounts.Staff ?? 0}
            </span>
          </button>
        </div>

        {/* User Cards List */}
        <div className="user-cards-list" id="userCardsList">
          {filteredUsers.map((u) => {
            const cleanPhone = (u.phone || '').replace(/[^0-9]/g, '');
            const roleLower = (u.role || 'student').toLowerCase();
            const statusLower = (u.status || 'active').toLowerCase();
            const showAvatarImg = Boolean(u.avatar_img) && !failedAvatars[u.id];

            return (
              <div
                key={u.id}
                className="user-card"
                id={`userCard_${u.id}`}
                data-id={u.id}
                data-role={u.role}
                data-name={(u.name || '').toLowerCase()}
                data-email={(u.email || '').toLowerCase()}
                data-designation={(u.designation || '').toLowerCase()}
                data-department={(u.department || '').toLowerCase()}
                data-empid={(u.emp_id || '').toLowerCase()}
                onClick={() => openUserDetailsSheet(u.id)}
              >
                {/* Left: Avatar with Online Dot */}
                <div className="user-avatar-wrap">
                  {u.avatar_img ? (
                    <>
                      <img
                        src={u.avatar_img}
                        alt={u.name}
                        className="user-avatar-img"
                        style={showAvatarImg ? undefined : { display: 'none' }}
                        onError={() =>
                          setFailedAvatars((prev) => ({ ...prev, [u.id]: true }))
                        }
                      />
                      <div
                        className={`user-avatar-initials avatar-${u.avatar_color || 'blue'}`}
                        style={{ display: showAvatarImg ? 'none' : 'flex' }}
                      >
                        {u.name.substring(0, 2)}
                      </div>
                    </>
                  ) : (
                    <div className={`user-avatar-initials avatar-${u.avatar_color || 'blue'}`}>
                      {u.initials || u.name.substring(0, 2)}
                    </div>
                  )}
                  <span className={`user-status-dot dot-${statusLower}`}></span>
                </div>

                {/* Center: Info */}
                <div className="user-info-wrap">
                  <div className="user-name-line">
                    <h4 className="user-name">{u.name}</h4>
                    <span className="user-emp-badge">{u.emp_id}</span>
                  </div>

                  <div className="user-designation-line">{u.designation}</div>

                  <div className="user-badges-line">
                    {roleLower !== 'super admin' && roleLower !== 'superadmin' && (
                      <span className={`user-tag-role role-${roleLower}`}>{u.role}</span>
                    )}
                    <span className={`user-tag-status status-${statusLower}`}>
                      &bull; {u.status}
                    </span>
                  </div>

                  <div className="user-meta-line">
                    {u.location} &bull; {u.experience}
                  </div>
                </div>

                {/* Right: Action Buttons */}
                <div className="user-actions-wrap" onClick={(e) => e.stopPropagation()}>
                  {u.phone && (
                    <>
                      <a
                        href={`tel:${u.phone}`}
                        className="btn-user-action btn-call"
                        title={`Call ${u.name}`}
                        aria-label="Call"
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
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                      </a>

                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-user-action btn-wa"
                        title={`WhatsApp ${u.name}`}
                        aria-label="WhatsApp"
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
                          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                        </svg>
                      </a>
                    </>
                  )}

                  <button
                    type="button"
                    className="btn-user-action btn-menu"
                    onClick={(e) => openUserActionMenu(u.id, e)}
                    title="User Options"
                    aria-label="Options"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="1.5" />
                      <circle cx="19" cy="12" r="1.5" />
                      <circle cx="5" cy="12" r="1.5" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* User Card Context Action Popover Menu (3-Dots Functions) */}
        <div
          id="userActionSheet"
          className={`bottom-popup-menu${activeActionUserId !== null ? ' active' : ''}`}
          style={activeActionUserId !== null ? actionMenuStyle : { display: 'none' }}
        >
          <div id="userActionMenuTitle" className="popup-menu-title">
            {(actionMenuUser?.name || 'USER OPTIONS').toUpperCase()}
          </div>

          <div className="popup-menu-list">
            {/* 1. View details & access permissions */}
            <button type="button" className="popup-menu-item" onClick={actionUserViewDetails}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>View Details &amp; Permissions</span>
            </button>

            {/* 2. Edit User Info */}
            <button type="button" className="popup-menu-item" onClick={actionUserEditInfo}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <span>Edit User Info</span>
            </button>

            {/* 3. WhatsApp Message */}
            <button
              type="button"
              className="popup-menu-item"
              id="userActionWaBtn"
              onClick={actionUserWhatsApp}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#16A34A"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>WhatsApp Message</span>
            </button>

            {/* 4. Direct Call */}
            <button
              type="button"
              className="popup-menu-item"
              id="userActionCallBtn"
              onClick={actionUserCall}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>Call Member</span>
            </button>

            <hr style={{ border: 'none', borderTop: '1px solid #F1F5F9', margin: '4px 0' }} />

            {/* 5. Delete User */}
            <button
              type="button"
              className="popup-menu-item danger"
              onClick={actionUserDelete}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
              <span>Delete User</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        <div
          id="userEmptyState"
          className="user-empty-state"
          style={{ display: filteredUsers.length === 0 ? 'flex' : 'none' }}
        >
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.7">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <h4>No users in the list</h4>
          <p>The list is currently empty. Click below to add a new user.</p>
          <button
            type="button"
            className="btn-action-primary"
            onClick={openAddUserSheet}
            style={{ marginTop: '12px', height: '38px', padding: '0 16px', borderRadius: '8px' }}
          >
            + Add New User
          </button>
        </div>
      </div>

      {/* Floating Action Button (+ Add) */}
      <button
        type="button"
        className="user-fab-add"
        onClick={openAddUserSheet}
        title="Add New User"
        aria-label="Add New User"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <span>Add</span>
      </button>

      {/* Sheet Backdrop */}
      {(isAddSheetOpen || isDetailsSheetOpen) && (
        <div
          className="sheet-backdrop active"
          onClick={() => {
            if (isAddSheetOpen) resetAddUserForm();
            if (isDetailsSheetOpen) setIsDetailsSheetOpen(false);
          }}
        />
      )}

      {/* Bottom Sheet Modal: Add User (Exact Design Specification) */}
      <div
        id="addUserSheet"
        className={`sheet-modal${isAddSheetOpen ? ' active' : ''}`}
        style={{
          height: '90vh',
          maxHeight: '94vh',
          borderRadius: '16px 16px 0 0',
          background: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div className="sheet-handle-bar" style={{ flexShrink: 0 }} />
        <div className="add-user-header" style={{ flexShrink: 0 }}>
          <h3 className="add-user-title">Add User</h3>
          <button
            type="button"
            className="sheet-close-btn"
            data-close-sheet="addUserSheet"
            onClick={resetAddUserForm}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: '#F1F5F9',
              color: '#475569',
              border: 'none',
              fontSize: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            &times;
          </button>
        </div>

        <form
          id="addUserForm"
          className="sheet-body-content scrollable"
          onSubmit={handleCreateUser}
          style={{
            padding: '16px 20px 48px 20px',
            overflowY: 'auto',
            flex: '1 1 0',
            minHeight: 0,
            WebkitOverflowScrolling: 'touch',
            overscrollBehavior: 'contain',
            touchAction: 'pan-y',
          }}
        >
          {/* Hidden base64 avatar data */}
          <input type="hidden" name="avatar_img" id="addUserAvatarBase64" value={addAvatarBase64} />

          {/* Prfile Image* Section */}
          <div className="add-user-image-section">
            <span className="add-user-section-label">Prfile Image*</span>
            <div className="add-user-img-card">
              <div
                className="add-user-img-box"
                id="addUserImgBox"
                onClick={() => document.getElementById('addUserFileInput')?.click()}
                title="Click to upload image"
              >
                <div
                  id="addUserPlaceholderWrap"
                  className="add-user-placeholder-wrap"
                  style={{ display: addAvatarBase64 ? 'none' : 'flex' }}
                >
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span className="add-user-placeholder-text">Product Image</span>
                </div>
                <img
                  id="addUserImgPreview"
                  src={addAvatarBase64}
                  alt="Preview"
                  className="add-user-img-preview"
                  style={{ display: addAvatarBase64 ? 'block' : 'none' }}
                />
              </div>

              <div className="add-user-preferred-size">
                Prefered Size: <strong>(1200x630).</strong>
              </div>

              <input
                type="file"
                id="addUserFileInput"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleUserImageSelect}
              />
              <button
                type="button"
                className="btn-upload-new-img"
                onClick={() => document.getElementById('addUserFileInput')?.click()}
              >
                Upload new Image
              </button>
            </div>
          </div>

          {/* Name Row */}
          <div className="add-user-row">
            <div className="add-user-row-label">Name</div>
            <div className="add-user-row-control">
              <input
                type="text"
                name="name"
                className="add-user-input"
                placeholder="User Full Name"
                required
              />
            </div>
          </div>

          {/* Gender Row */}
          <div className="add-user-row">
            <div className="add-user-row-label">Gender</div>
            <div className="add-user-row-control">
              <div className="add-user-radio-group">
                <label className="add-user-radio-item">
                  <input type="radio" name="gender" value="Male" defaultChecked />
                  <span>Male</span>
                </label>
                <label className="add-user-radio-item">
                  <input type="radio" name="gender" value="Female" />
                  <span>Female</span>
                </label>
              </div>
            </div>
          </div>

          {/* Title Row */}
          <div className="add-user-row">
            <div className="add-user-row-label">Title</div>
            <div className="add-user-row-control">
              <input
                type="text"
                name="job_title"
                className="add-user-input"
                placeholder="Job Title"
              />
            </div>
          </div>

          {/* Department Row */}
          <div className="add-user-row">
            <div className="add-user-row-label">Department</div>
            <div className="add-user-row-control">
              <select
                name="department"
                className="add-user-input add-user-select"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select Department
                </option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <input type="hidden" name="role" value="Student" />
            </div>
          </div>

          {/* Mobile Row */}
          <div className="add-user-row">
            <div className="add-user-row-label">Mobile</div>
            <div className="add-user-row-control">
              <input
                type="tel"
                name="phone"
                className="add-user-input"
                placeholder="+91 7466508509"
              />
            </div>
          </div>

          {/* Email Row */}
          <div className="add-user-row">
            <div className="add-user-row-label">Email</div>
            <div className="add-user-row-control">
              <input
                type="email"
                id="addUserEmailInput"
                name="email"
                className="add-user-input"
                placeholder="name@college.edu.in"
                onFocus={() => {
                  setTimeout(() => {
                    document
                      .getElementById('addUserPasswordRow')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 100);
                }}
                required
              />
            </div>
          </div>

          {/* Password Row (Prominently Placed Below Email) */}
          <div className="add-user-row" id="addUserPasswordRow">
            <div className="add-user-row-label">Password</div>
            <div className="add-user-row-control" style={{ position: 'relative' }}>
              <input
                type={showAddPassword ? 'text' : 'password'}
                id="addUserPasswordInput"
                name="password"
                className="add-user-input"
                placeholder="Create user password (min. 6 characters)"
                style={{ paddingRight: '42px' }}
                required
              />
              <button
                type="button"
                className="btn-toggle-password"
                onClick={() => setShowAddPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748B',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Show/Hide Password"
                aria-label="Toggle Password Visibility"
              >
                <svg
                  id="eyeIconOpen"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ display: showAddPassword ? 'none' : 'block' }}
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <svg
                  id="eyeIconClosed"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ display: showAddPassword ? 'block' : 'none' }}
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              </button>
            </div>
          </div>

          {/* LinkedIn Link Row (Replaces Biography) */}
          <div className="add-user-row" style={{ borderBottom: '1px dashed #E2E8F0' }}>
            <div className="add-user-row-label">LinkedIn Link</div>
            <div className="add-user-row-control">
              <input
                type="url"
                name="linkedin"
                className="add-user-input"
                placeholder="e.g. https://linkedin.com/in/username"
              />
            </div>
          </div>

          {/* Generous Bottom Breathing Space above Save & Discard buttons */}
          <div className="add-user-bottom-spacer" style={{ height: '36px' }} />
        </form>

        {/* Sticky Bottom Actions: Save and Discard (Always Visible) */}
        <div className="add-user-actions-sticky" style={{ flexShrink: 0 }}>
          <button
            type="button"
            className="btn-action-discard"
            data-close-sheet="addUserSheet"
            onClick={resetAddUserForm}
          >
            Discard
          </button>
          <button
            type="submit"
            form="addUserForm"
            className="btn-action-save"
            disabled={isCreatingUser}
          >
            {isCreatingUser ? <span>Saving...</span> : 'Save'}
          </button>
        </div>
      </div>

      {/* Bottom Sheet Modal: User Details & Access Permissions (College CRM ERP) */}
      <div
        id="userDetailsSheet"
        className={`sheet-modal${isDetailsSheetOpen ? ' active' : ''}`}
        style={{
          height: '90vh',
          maxHeight: '94vh',
          borderRadius: '20px 20px 0 0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div className="sheet-handle-bar" style={{ flexShrink: 0 }} />

        {/* Header Profile Banner */}
        <div className="user-detail-profile-banner" style={{ flexShrink: 0 }}>
          <div
            className="user-detail-avatar-wrap"
            onClick={triggerEditUserPhotoUpload}
            title="Click to upload profile photo"
            style={{ cursor: 'pointer', position: 'relative' }}
          >
            <img
              id="udAvatarImg"
              src={activeUserData?.avatar_img || undefined}
              alt=""
              className="user-detail-avatar-img"
              style={{ display: activeUserData?.avatar_img ? 'block' : 'none' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const initEl = document.getElementById('udAvatarInitials');
                if (initEl) initEl.style.display = 'flex';
              }}
            />
            <div
              id="udAvatarInitials"
              className={`user-detail-avatar-initials avatar-${activeUserData?.avatar_color || 'blue'}`}
              style={{ display: activeUserData?.avatar_img ? 'none' : 'flex' }}
            >
              {udInitials}
            </div>
            <span
              id="udStatusDot"
              className={`user-detail-status-dot dot-${udStatusLower}`}
            />
            <span className="avatar-camera-badge" title="Upload photo">
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </span>
          </div>

          <div className="user-detail-header-info">
            <div className="user-detail-name-row">
              <h3 id="udName" className="user-detail-name">
                {activeUserData?.name || 'Dr. Anand Barai'}
              </h3>
              <span
                id="udStatusBadge"
                className={`user-tag-status status-${udStatusLower}`}
              >
                &bull; {activeUserData?.status || 'Active'}
              </span>
            </div>
            <div id="udTitle" className="user-detail-title">
              {activeUserData?.designation || 'Incubation Member'}
            </div>
            <div className="user-detail-meta-row">
              <span className="user-detail-meta-item">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span id="udEmpId">{activeUserData?.emp_id || 'ID-000'}</span>
              </span>
              <span>&bull;</span>
              <span className="user-detail-meta-item">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span id="udPhone">{activeUserData?.phone || '+91 98765 00000'}</span>
              </span>
              <span>&bull;</span>
              <span className="user-detail-meta-item">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span id="udJoined">{activeUserData?.joined_date || '01 Jan 2024'}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            className="sheet-close-btn"
            data-close-sheet="userDetailsSheet"
            onClick={() => {
              setIsDetailsSheetOpen(false);
              (window as unknown as { SheetManager?: { close: (id: string) => void } }).SheetManager?.close('userDetailsSheet');
            }}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#F1F5F9',
              color: '#475569',
              border: 'none',
              fontSize: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            &times;
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div
          className="user-sheet-scroll scrollable"
          style={{
            display: 'block',
            flex: '1 1 0',
            minHeight: 0,
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            overscrollBehavior: 'contain',
            touchAction: 'pan-y',
          }}
        >
          {/* Accordion: User Information (COLLAPSED BY DEFAULT; DROPDOWN ON ARROW CLICK) */}
          <div className="user-info-accordion-card">
            <div
              className="user-info-accordion-header"
              onClick={() => setIsUserInfoExpanded((v) => !v)}
            >
              <div className="user-info-accordion-title">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>User Information</span>
                <svg
                  id="userInfoChevron"
                  className={`user-info-chevron${isUserInfoExpanded ? ' expanded' : ''}`}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              <button
                type="button"
                className="btn-edit-user-info"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleEditUserInfo();
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                <span id="editInfoBtnText">{isEditMode ? 'Cancel' : 'Edit'}</span>
              </button>
            </div>

            {/* Dropdown Container (Slides down when arrow is clicked) */}
            <div
              id="userInfoDropdownWrap"
              className={`user-info-dropdown-wrap${isUserInfoExpanded ? ' open' : ''}`}
            >
              {/* View Mode Body */}
              <div
                id="userInfoBody"
                className="user-info-accordion-body"
                style={{ display: isEditMode ? 'none' : 'flex' }}
              >
                <div className="user-detail-field">
                  <span className="user-detail-label">Full Name</span>
                  <span id="udInfoFullName" className="user-detail-val">
                    {activeUserData?.name || 'Dr. Anand Barai'}
                  </span>
                </div>

                <div className="user-detail-field">
                  <span className="user-detail-label">Official College Email</span>
                  <div className="user-detail-val">
                    <span id="udInfoEmail">{activeUserData?.email || 'user@iibc.edu'}</span>
                    <a
                      id="udInfoEmailBtn"
                      href={activeUserData?.email ? `mailto:${activeUserData.email}` : '#'}
                      className="icon-btn-contact"
                      title="Send Email"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16A34A"
                        strokeWidth="2"
                      >
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </a>
                  </div>
                </div>

                <div className="user-detail-field">
                  <span className="user-detail-label">Primary Contact</span>
                  <div className="user-detail-val">
                    <span id="udInfoPhone">{activeUserData?.phone || '+91 98765 00000'}</span>
                    <a
                      id="udInfoCallBtn"
                      href={activeUserData?.phone ? `tel:${activeUserData.phone}` : '#'}
                      className="icon-btn-contact"
                      title="Call"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16A34A"
                        strokeWidth="2"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </a>
                    <a
                      id="udInfoWaBtn"
                      href={udCleanPhone ? `https://wa.me/${udCleanPhone}` : '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-btn-contact"
                      title="WhatsApp"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16A34A"
                        strokeWidth="2"
                      >
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                    </a>
                  </div>
                </div>

                <div className="user-detail-field">
                  <span className="user-detail-label">Assigned Role</span>
                  <div>
                    <span
                      id="udInfoRoleBadge"
                      className={`user-tag-role role-${(activeUserData?.role || 'Student').toLowerCase()}`}
                    >
                      {activeUserData?.role || 'Admin'}
                    </span>
                  </div>
                </div>

                <div className="user-detail-field">
                  <span className="user-detail-label">Academic Department</span>
                  <span id="udInfoDept" className="user-detail-val">
                    {activeUserData?.department || 'Information Technology'}
                  </span>
                </div>

                <div className="user-detail-field">
                  <span className="user-detail-label">Reporting Authority</span>
                  <span id="udInfoManager" className="user-detail-val">
                    {activeUserData?.reporting_manager || 'Dr. Anand Barai (Director)'}
                  </span>
                </div>

                <div className="user-detail-field">
                  <span className="user-detail-label">Campus / Lab Location</span>
                  <span id="udInfoLoc" className="user-detail-val">
                    {activeUserData?.location || 'Mumbai Campus'}
                  </span>
                </div>

                <div className="user-detail-field">
                  <span className="user-detail-label">ERP Account Status</span>
                  <div>
                    <span
                      id="udInfoStatusBadge"
                      className={`user-tag-status status-${udStatusLower}`}
                    >
                      &bull; {activeUserData?.status || 'Active'}
                    </span>
                  </div>
                </div>

                {/* Academic Credentials / Incubation Profile Details */}
                <div className="user-short-details-card">
                  <div className="user-short-details-header">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="2"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    <span>Academic &amp; Incubation Profile</span>
                  </div>
                  <p id="udInfoShortDetails" className="user-short-details-body">
                    {activeUserData?.short_details ||
                      'College ERP user and incubation platform member.'}
                  </p>
                </div>
              </div>

              {/* Quick Edit Mode Form */}
              <form
                id="userQuickEditForm"
                onSubmit={handleSaveUserQuickEdit}
                className="user-info-accordion-body"
                style={{ display: isEditMode ? 'flex' : 'none' }}
              >
                {/* Option to Upload Photo */}
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label
                    className="form-label"
                    style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                  >
                    Profile Photo
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px',
                      background: '#F8FAFC',
                      border: '1.5px dashed #CBD5E1',
                      borderRadius: '12px',
                    }}
                  >
                    <div
                      id="editUserAvatarPreviewWrap"
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        background: '#7B1113',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '18px',
                        border: '2px solid #E2E8F0',
                        flexShrink: 0,
                        position: 'relative',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                      }}
                      onClick={() => document.getElementById('editUserFileInput')?.click()}
                      title="Click to choose new photo"
                    >
                      <img
                        id="editUserAvatarPreviewImg"
                        src={editAvatarBase64}
                        alt="Avatar"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: editAvatarBase64 ? 'block' : 'none',
                        }}
                      />
                      <span
                        id="editUserAvatarPreviewInitials"
                        style={{ display: editAvatarBase64 ? 'none' : 'flex' }}
                      >
                        {udInitials}
                      </span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <input
                        type="file"
                        id="editUserFileInput"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleEditUserImageSelect}
                      />
                      <input
                        type="hidden"
                        name="avatar_img"
                        id="editUserAvatarBase64"
                        value={editAvatarBase64}
                      />
                      <button
                        type="button"
                        className="btn-action-secondary"
                        style={{
                          height: '32px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '0 12px',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: '#334155',
                          cursor: 'pointer',
                        }}
                        onClick={() => document.getElementById('editUserFileInput')?.click()}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                        <span>Upload Photo</span>
                      </button>
                      <div style={{ fontSize: '10px', color: '#94A3B8', marginTop: '3px' }}>
                        JPG, PNG, WebP or GIF (Max 5MB)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label
                    className="form-label"
                    style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="editUserName"
                    name="name"
                    className="form-input"
                    style={{ height: '38px', fontSize: '13px' }}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label
                    className="form-label"
                    style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                  >
                    Designation / Title
                  </label>
                  <input
                    type="text"
                    id="editUserTitle"
                    name="designation"
                    className="form-input"
                    style={{ height: '38px', fontSize: '13px' }}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Assigned Role
                    </label>
                    <select
                      id="editUserRole"
                      name="role"
                      className="form-input form-select-chevron"
                      style={{ height: '38px', fontSize: '13px' }}
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Faculty">Faculty / Mentor</option>
                      <option value="Student">Student / Scholar</option>
                      <option value="Staff">Staff</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Status
                    </label>
                    <select
                      id="editUserStatus"
                      name="status"
                      className="form-input form-select-chevron"
                      style={{ height: '38px', fontSize: '13px' }}
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Department
                    </label>
                    <input
                      type="text"
                      id="editUserDept"
                      name="department"
                      className="form-input"
                      style={{ height: '38px', fontSize: '13px' }}
                      value={editDept}
                      onChange={(e) => setEditDept(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Reporting Authority
                    </label>
                    <input
                      type="text"
                      id="editUserManager"
                      name="reporting_manager"
                      className="form-input"
                      style={{ height: '38px', fontSize: '13px' }}
                      value={editManager}
                      onChange={(e) => setEditManager(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="editUserEmail"
                      name="email"
                      className="form-input"
                      style={{ height: '38px', fontSize: '13px' }}
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Phone
                    </label>
                    <input
                      type="text"
                      id="editUserPhone"
                      name="phone"
                      className="form-input"
                      style={{ height: '38px', fontSize: '13px' }}
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label
                    className="form-label"
                    style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                  >
                    Campus / Room Location
                  </label>
                  <input
                    type="text"
                    id="editUserLoc"
                    name="location"
                    className="form-input"
                    style={{ height: '38px', fontSize: '13px' }}
                    value={editLoc}
                    onChange={(e) => setEditLoc(e.target.value)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Login Username / User ID
                    </label>
                    <input
                      type="text"
                      id="editUserUsername"
                      name="user_id"
                      className="form-input"
                      style={{ height: '38px', fontSize: '13px' }}
                      placeholder="Set login username"
                      autoComplete="off"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label
                      className="form-label"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                    >
                      Set New Password
                    </label>
                    <input
                      type="password"
                      id="editUserPassword"
                      name="password"
                      className="form-input"
                      style={{ height: '38px', fontSize: '13px' }}
                      placeholder="Leave blank to keep"
                      autoComplete="new-password"
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label
                    className="form-label"
                    style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}
                  >
                    Incubation &amp; Academic Details
                  </label>
                  <textarea
                    id="editUserShortDetails"
                    name="short_details"
                    className="form-input"
                    rows={2}
                    style={{ fontSize: '12px' }}
                    value={editShortDetails}
                    onChange={(e) => setEditShortDetails(e.target.value)}
                  />
                </div>
              </form>
            </div>
          </div>

          {/* Access Permissions Section (College CRM ERP Toggles) */}
          <div className="user-permissions-section">
            <div className="user-permissions-header-row">
              <div className="user-permissions-title">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span>ERP Access Permissions</span>
              </div>
              <div className="user-permissions-role-selector">
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Role</span>
                <select
                  id="permRoleSelect"
                  className="user-role-dropdown form-select-chevron"
                  value={permRole}
                  onChange={(e) => {
                    const nextRole = e.target.value;
                    setPermRole(nextRole);
                    setPermissions(buildPresetMatrix(nextRole));
                  }}
                >
                  <option value="Admin">Admin</option>
                  <option value="Faculty">Faculty</option>
                  <option value="Student">Student</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>

            <p className="user-permissions-subtitle">
              Manage what this college user can access and evaluate within the ERP system.
            </p>

            {/* Permissions Matrix Table (College CRM ERP Modules) */}
            <div className="permission-matrix-wrap">
              {/* Header */}
              <div className="permission-grid-header">
                <div>MODULE / FEATURE</div>
                <div>VIEW</div>
                <div>ADD</div>
                <div>EDIT</div>
                <div>DELETE</div>
                <div>DOWNLOAD</div>
              </div>

              {PERMISSION_GROUPS.map((group) => (
                <React.Fragment key={group.mod}>
                  <div className="permission-module-header">
                    {group.icon}
                    <span>{group.title}</span>
                  </div>
                  {group.features.map((f) => (
                    <div key={f.feat} className="permission-feature-row">
                      <div className="permission-feature-name">{f.label}</div>
                      {PERMISSION_ACTIONS.map((act) => (
                        <div key={act} className="permission-toggle-cell">
                          <label className="switch-toggle" style={{ touchAction: 'manipulation', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              data-mod={group.mod}
                              data-feat={f.feat}
                              data-act={act}
                              checked={!!permissions[group.mod]?.[f.feat]?.[act]}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setPermissions((prev) => ({
                                  ...prev,
                                  [group.mod]: {
                                    ...prev[group.mod],
                                    [f.feat]: {
                                      ...prev[group.mod]?.[f.feat],
                                      [act]: checked,
                                    },
                                  },
                                }));
                              }}
                            />
                            <span className="switch-slider" />
                          </label>
                        </div>
                      ))}
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
          <div style={{ height: '36px', flexShrink: 0 }} />
        </div>

        {/* Sticky Bottom Actions: Save and Discard */}
        <div className="permission-actions-sticky" style={{ flexShrink: 0 }}>
          <button type="button" className="btn-perm-reset" onClick={handleBottomDiscard}>
            Discard
          </button>
          <button
            type="button"
            className="btn-perm-save"
            onClick={handleBottomSave}
            disabled={isSavingPerms}
          >
            {isSavingPerms ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          id="userActionToast"
          style={{
            position: 'fixed',
            bottom: '84px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#0F172A',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: 600,
            zIndex: 1000,
            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'opacity 0.3s',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#22C55E"
            strokeWidth="2.5"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{toastMsg}</span>
        </div>
      )}
    </>
  );
}
