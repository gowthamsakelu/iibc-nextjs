/**
 * IIBC Incubation CRM - Main Application Script
 */

let currentProject = null;
let currentProjectCriteria = [];
let currentProjectUpdates = [];
let currentProjectTeam = [];
let activeUpdateFilter = 'All';

function getJsCategoryBadge(cat) {
    const c = (cat || '').toLowerCase();
    if (c.includes('productivity') || c.includes('saas')) return { cls: 'badge-tour', label: 'AI / SAAS' };
    if (c.includes('travel')) return { cls: 'badge-resort', label: 'TRAVEL' };
    if (c.includes('campus')) return { cls: 'badge-villa', label: 'CAMPUS' };
    if (c.includes('health') || c.includes('med')) return { cls: 'badge-activity', label: 'HEALTH' };
    if (c.includes('cleantech') || c.includes('iot') || c.includes('waste') || c.includes('energy')) return { cls: 'badge-transport', label: 'CLEANTECH' };
    if (c.includes('fintech')) return { cls: 'badge-tour', label: 'FINTECH' };
    if (c.includes('edtech')) return { cls: 'badge-villa', label: 'EDTECH' };
    return { cls: 'badge-tour', label: (cat || 'STARTUP').toUpperCase() };
}

function formatJsFunding(amt, stage) {
    const cleaned = String(amt || '').replace(/[₹\s,]/g, '').trim();
    if (cleaned !== '' && !isNaN(cleaned)) {
        return '₹' + Number(cleaned).toLocaleString('en-IN');
    }
    if (['Approved', 'Development', 'Incubation'].includes(stage)) {
        return '₹5,00,000';
    }
    return '₹50,000';
}

function handleCallLead(leadName, phone, projectId) {
    if (phone && phone.trim() !== '') {
        const clean = phone.replace(/[^0-9+]/g, '');
        window.location.href = `tel:${clean}`;
    } else {
        showToastNotification(`Contacting ${leadName || 'project lead'}...`);
    }
}

function handleWhatsAppLead(leadName, phone, projectId) {
    if (phone && phone.trim() !== '') {
        const clean = phone.replace(/[^0-9]/g, '');
        const msg = encodeURIComponent(`Hi ${leadName || ''}, regarding your startup application at IIBC Incubation.`);
        window.open(`https://wa.me/${clean}?text=${msg}`, '_blank');
    } else {
        showToastNotification(`Opening WhatsApp for ${leadName || 'lead'}...`);
    }
}

function addslashesJs(str) {
    return (str + '').replace(/[\\"']/g, '\\$&').replace(/\u0000/g, '\\0');
}

function createProjectCardElement(project) {
    const badge = getJsCategoryBadge(project.category);
    const funding = formatJsFunding(project.funding_amount, project.stage);
    const stageClass = 'status-' + (project.stage || 'applied').toLowerCase().replace(/\s+/g, '-');
    const isSelected = selectedProjectIds.has(parseInt(project.id, 10));
    const code = project.code || (project.title ? project.title.substring(0, 2).toUpperCase() : 'PR');
    const leadPhone = project.lead_phone || '';

    let dateLabel = `Applied: ${project.applied_date || 'Just now'}`;
    if (project.stage === 'Approved' && project.approved_date) {
        dateLabel = `Approved: ${project.approved_date}`;
    } else if (project.stage === 'Development' && project.started_date) {
        dateLabel = `Started: ${project.started_date}`;
    }

    return `
        <article class="project-card list-row-card booking-card ${isSelected ? 'is-selected' : ''}"
                 data-id="${project.id}"
                 data-title="${(project.title || '').toLowerCase()}"
                 data-lead="${(project.lead_name || '').toLowerCase()}"
                 data-mentor="${(project.mentor_name || '').toLowerCase()}"
                 data-staff="${(project.mentor_name || '').toLowerCase()}"
                 data-dept="${(project.department || '').toLowerCase()}"
                 data-cat="${(project.category || '').toLowerCase()}"
                 data-stage="${project.stage}"
                 onclick="openProjectDetails(${project.id})"
                 style="cursor: pointer;">
            
            <!-- Left Column: Avatar + Checkbox below -->
            <div class="row-lead-col">
                <div class="row-avatar" aria-hidden="true">${escapeHtml(code)}</div>
                <label class="card-select-checkbox project-checkbox-wrapper" onclick="event.stopPropagation();" title="Select ${escapeHtml(project.title)}">
                    <input type="checkbox"
                           class="project-card-checkbox custom-checkbox"
                           data-project-id="${project.id}"
                           ${isSelected ? 'checked' : ''}
                           onchange="event.stopPropagation(); toggleProjectSelect(${project.id}, this.checked, event)">
                </label>
            </div>

            <!-- Middle Column: Title + Category, Tagline, User meta, Calendar meta -->
            <div class="card-info-col" onclick="openProjectDetails(${project.id})">
                <div class="row-name-line">
                    <h3 class="card-title project-title">${escapeHtml(project.title)}</h3>
                    <span class="card-type-badge ${badge.cls}">${escapeHtml(badge.label)}</span>
                </div>
                <p class="row-trip project-tagline">${escapeHtml(project.tagline || '')}</p>
                <div class="card-meta-row">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                    </svg>
                    <span>${escapeHtml(project.lead_name || 'Team Lead')} • Team of ${project.team_size || 1}</span>
                </div>
                <div class="card-meta-row">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>${escapeHtml(project.department || 'B.E.')} • ${escapeHtml(dateLabel)}</span>
                </div>
            </div>

            <!-- Right Column: More Menu + Status Pill -->
            <div class="card-right-col">
                <button type="button"
                        class="card-circle-action-btn btn-action-more btn-card-menu"
                        data-project-id="${project.id}"
                        onclick="event.stopPropagation(); openCardActionMenu(${project.id}, this)"
                        title="More options"
                        aria-label="More options for ${escapeHtml(project.title)}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="12" r="2"></circle>
                        <circle cx="5" cy="12" r="2"></circle>
                        <circle cx="19" cy="12" r="2"></circle>
                    </svg>
                </button>
                <div class="card-status-row">
                    <span class="status-pill ${stageClass}">
                        <span class="dot"></span>
                        ${escapeHtml(project.stage)}
                    </span>
                </div>
            </div>
        </article>
    `;
}

// Stage Progression Map
const STAGES_ORDER = ['Applied', 'In Review', 'Presentation', 'Approved', 'Incubation'];

// Icon SVGs Helper with full 7-step incubation flow and decision support
const ICONS = {
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    cross: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    refresh: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.19"></path></svg>`,
    users: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    mentor: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>`,
    forward: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,
    award: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>`,
    crown: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"></path></svg>`,
    rocket: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path></svg>`,
    screen: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`,
    document: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
    building: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="22" x2="9" y2="22"></line><line x1="15" y1="22" x2="15" y2="22"></line><line x1="8" y1="6" x2="8.01" y2="6"></line><line x1="16" y1="6" x2="16.01" y2="6"></line></svg>`
};
// Aliases for compatibility
ICONS.x = ICONS.cross;
ICONS.rejected = ICONS.cross;
ICONS.revision = ICONS.refresh;
ICONS.tools = ICONS.refresh;
ICONS.rework = ICONS.refresh;
ICONS.cap = ICONS.mentor;
ICONS.guide = ICONS.mentor;
ICONS.arrow = ICONS.forward;
ICONS.star = ICONS.award;
ICONS.founder = ICONS.crown;

function initMobileAppDom() {
    if (window.innerWidth >= 1024) return;
    initSearchAndFilter();
    initPillsSwipeCarousel();
    initProjectCardClicks();
    initModalTabs();
    initForms();
    if (!window.__iibcMentorsLoadedOnce) {
        window.__iibcMentorsLoadedOnce = true;
        setTimeout(() => {
            refreshMobileMentorDropdowns();
        }, 500);
    }
}
window.initMobileAppDom = initMobileAppDom;

function setMobileProjectIdSearchMode(mode, projectIdText) {
    const inp = document.getElementById('mobileFacultyProjectIdInput');
    const btn = document.getElementById('mobileFacultyProjectIdActionBtn');
    if (inp && typeof projectIdText === 'string') {
        inp.value = projectIdText;
    }
    if (!btn) return;
    if (mode === 'cancel') {
        btn.setAttribute('data-mode', 'cancel');
        btn.textContent = '✕';
        btn.style.background = '#F1F5F9';
        btn.style.color = '#475569';
        btn.style.border = '1px solid #CBD5E1';
    } else {
        btn.setAttribute('data-mode', 'find');
        btn.textContent = 'Find';
        btn.style.background = '#7B1113';
        btn.style.color = '#FFFFFF';
        btn.style.border = 'none';
    }
}

async function lookupMobileProjectById(rawId) {
    const q = String(rawId || '').trim();
    if (!q) return;
    try {
        const res = await fetch(`/api/projects/lookup?project_id=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (!res.ok || !data?.success || !data?.project) {
            if (typeof showToast === 'function') showToast(data?.error || `No project found for "${q}"`, 'error');
            return;
        }
        const pid = Number(data.project.id);
        const displayRef = q || String(data.project.registration_reference || pid);
        window._mobileLastLookupProjectId = pid;
        setMobileProjectIdSearchMode('cancel', displayRef);
        const existingCard = document.querySelector(`.project-card[data-id="${pid}"]`);
        if (existingCard && typeof openProjectDetails === 'function') {
            await openProjectDetails(pid);
        } else {
            window.location.href = `/projects?project_id=${pid}&q=${encodeURIComponent(displayRef)}`;
        }
    } catch (err) {
        console.error('Mobile project lookup error:', err);
        if (typeof showToast === 'function') showToast('Unable to look up project right now.', 'error');
    }
}
window.lookupMobileProjectById = lookupMobileProjectById;

async function cancelMobileProjectIdLookup() {
    const urlPid = new URLSearchParams(window.location.search).get('project_id');
    const pid = Number(window._mobileLastLookupProjectId || urlPid || window.currentProject?.id || 0);
    setMobileProjectIdSearchMode('find', '');
    window._mobileLastLookupProjectId = null;
    try {
        await fetch(`/api/projects/lookup${pid > 0 ? `?project_id=${pid}` : ''}`, { method: 'DELETE' });
    } catch (e) {}
    window.location.href = '/projects';
}
window.cancelMobileProjectIdLookup = cancelMobileProjectIdLookup;

document.addEventListener('DOMContentLoaded', () => {
    initMobileAppDom();
    if (window.innerWidth < 1024) {
        const params = new URLSearchParams(window.location.search);
        const requestedPid = params.get('project_id');
        const requestedQ = params.get('q') || '';
        if (requestedPid && typeof openProjectDetails === 'function') {
            window._mobileLastLookupProjectId = Number(requestedPid);
            setMobileProjectIdSearchMode('cancel', requestedQ || requestedPid);
            setTimeout(() => openProjectDetails(Number(requestedPid)), 150);
        }
    }
});

async function refreshMobileMentorDropdowns(preferredAssignMentor = null, preferredEditMentor = null, preferredEditClassTeacher = null) {
    try {
        let mentors = [];
        const cached = window._mobileMentorsCache;
        if (cached && Array.isArray(cached.mentors) && (Date.now() - cached.fetchedAt) < 120000) {
            mentors = cached.mentors;
        } else {
            const [mentorRes, facultyRes] = await Promise.all([
                fetch('/api/mentors'),
                fetch('/api/faculty-registration').catch(() => null),
            ]);
            const data = await mentorRes.json();
            const facultyJson = facultyRes ? await facultyRes.json().catch(() => null) : null;
            const facultyPhotoMap = new Map();
            const facultyRows = Array.isArray(facultyJson?.data)
                ? facultyJson.data
                : (Array.isArray(facultyJson?.faculty) ? facultyJson.faculty : []);
            if (facultyJson?.success && facultyRows.length > 0) {
                mobileFacultyDirectoryList = facultyRows.filter(f => (f.status || 'Active') === 'Active');
                facultyRows.forEach(f => {
                    if (f.full_name && f.photo_data) {
                        facultyPhotoMap.set(String(f.full_name).trim().toLowerCase(), f.photo_data);
                    }
                });
            }
            if (!data?.success || !Array.isArray(data.mentors)) return;
            mentors = data.mentors.map(m => ({
                ...m,
                photo: m.avatar_img || facultyPhotoMap.get(String(m.name || '').trim().toLowerCase()) || null,
            }));
            window._mobileMentorsCache = { mentors, fetchedAt: Date.now() };
        }

        const assignSel = document.getElementById('assignMentorSelect');
        const photoListEl = document.getElementById('assignMentorPhotoList');
        if (assignSel) {
            const desired = preferredAssignMentor !== null ? preferredAssignMentor : (assignSel.value || '');
            assignSel.innerHTML = '';
            mentors.forEach((m) => {
                const opt = document.createElement('option');
                opt.value = m.name;
                opt.textContent = m.label || m.name;
                opt.setAttribute('data-name', m.name);
                opt.setAttribute('data-photo', m.photo || '');
                opt.setAttribute('data-sub', [m.designation, m.department || m.specialization].filter(Boolean).join(' • '));
                if (m.designation) opt.setAttribute('data-role', m.designation);
                if (m.department || m.specialization) opt.setAttribute('data-domain', m.department || m.specialization);
                assignSel.appendChild(opt);
            });
            const customOpt = document.createElement('option');
            customOpt.value = '__custom__';
            customOpt.textContent = '+ Add Custom Mentor...';
            assignSel.appendChild(customOpt);

            if (desired && desired !== '__custom__') {
                const match = Array.from(assignSel.options).find((o) => o.value === desired);
                if (match) {
                    assignSel.value = match.value;
                } else {
                    assignSel.value = '__custom__';
                    const customContainer = document.getElementById('customMentorContainer');
                    if (customContainer) customContainer.style.display = 'block';
                    const customNameInput = document.getElementById('customMentorName');
                    if (customNameInput) customNameInput.value = desired;
                }
            } else if (assignSel.options.length > 0) {
                assignSel.selectedIndex = 0;
            }

            if (photoListEl) {
                const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
                const activeVal = (assignSel.value || '').toLowerCase();
                photoListEl.innerHTML = mentors.map(m => {
                    const name = String(m.name || '').trim();
                    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'MN';
                    const isSel = activeVal === name.toLowerCase();
                    const safeArg = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                    return `
                        <button type="button" onclick="(function(){var s=document.getElementById('assignMentorSelect');if(s){s.value='${safeArg}';if(typeof toggleCustomMentorFields==='function')toggleCustomMentorFields('${safeArg}');}if(typeof refreshMobileMentorDropdowns==='function')refreshMobileMentorDropdowns('${safeArg}',null);})()" style="display:flex;flex-direction:column;align-items:center;gap:4px;min-width:66px;max-width:74px;padding:6px 4px;border-radius:10px;border:1.5px solid ${isSel ? '#7B1113' : '#E2E8F0'};background:${isSel ? '#FDF2F2' : '#FFFFFF'};cursor:pointer;flex-shrink:0;">
                            <span style="width:34px;height:34px;border-radius:50%;overflow:hidden;background:#FEF2F2;border:1px solid #FECACA;color:#7B1113;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;">
                                ${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(name)}" style="width:100%;height:100%;object-fit:cover;object-position:center 20%;" />` : esc(initials)}
                            </span>
                            <span style="font-size:10.5px;font-weight:600;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:64px;">${esc(name)}</span>
                        </button>
                    `;
                }).join('');
            }
        }

        const applyMentorSel = document.querySelector('#applySheet #applyMentor');
        if (applyMentorSel) {
            const prev = applyMentorSel.value || '';
            applyMentorSel.innerHTML = '<option value="">No Mentor Selected</option>';
            mentors.forEach((m) => {
                const opt = document.createElement('option');
                opt.value = m.name;
                opt.textContent = m.label || m.name;
                opt.setAttribute('data-name', m.name);
                opt.setAttribute('data-photo', m.photo || '');
                opt.setAttribute('data-sub', [m.designation, m.department || m.specialization].filter(Boolean).join(' • '));
                applyMentorSel.appendChild(opt);
            });
            if (prev) applyMentorSel.value = prev;
        }

        const applyClassTeacherSel = document.querySelector('#applySheet #applyClassTeacher');
        if (applyClassTeacherSel) {
            const prevCt = applyClassTeacherSel.value || '';
            applyClassTeacherSel.innerHTML = '<option value="">No Class Teacher Selected</option>';
            mentors.forEach((m) => {
                const opt = document.createElement('option');
                opt.value = m.name;
                opt.textContent = m.label || m.name;
                opt.setAttribute('data-name', m.name);
                opt.setAttribute('data-photo', m.photo || '');
                opt.setAttribute('data-sub', [m.designation, m.department || m.specialization].filter(Boolean).join(' • '));
                applyClassTeacherSel.appendChild(opt);
            });
            if (prevCt) applyClassTeacherSel.value = prevCt;
        }

        const editMentorSel = document.getElementById('editOverviewMentor');
        if (editMentorSel) {
            const desiredEdit = preferredEditMentor !== null ? preferredEditMentor : (editMentorSel.value || '');
            editMentorSel.innerHTML = '<option value="">-- No Mentor Assigned --</option>';
            mentors.forEach((m) => {
                const opt = document.createElement('option');
                opt.value = m.name;
                opt.textContent = m.label || m.name;
                opt.setAttribute('data-name', m.name);
                opt.setAttribute('data-photo', m.photo || '');
                opt.setAttribute('data-sub', [m.designation, m.department || m.specialization].filter(Boolean).join(' • '));
                editMentorSel.appendChild(opt);
            });
            if (desiredEdit) {
                const matchedEdit = Array.from(editMentorSel.options).find(
                    (o) => o.value && o.value.toLowerCase() === desiredEdit.toLowerCase()
                );
                if (matchedEdit) {
                    editMentorSel.value = matchedEdit.value;
                }
            }
        }

        const editClassTeacherSel = document.getElementById('editOverviewClassTeacher');
        if (editClassTeacherSel) {
            const desiredCt = preferredEditClassTeacher !== null ? preferredEditClassTeacher : (editClassTeacherSel.value || '');
            editClassTeacherSel.innerHTML = '<option value="">-- No Class Teacher --</option>';
            mentors.forEach((m) => {
                const opt = document.createElement('option');
                opt.value = m.name;
                opt.textContent = m.label || m.name;
                opt.setAttribute('data-name', m.name);
                opt.setAttribute('data-photo', m.photo || '');
                opt.setAttribute('data-sub', [m.designation, m.department || m.specialization].filter(Boolean).join(' • '));
                editClassTeacherSel.appendChild(opt);
            });
            if (desiredCt) {
                const matchedCt = Array.from(editClassTeacherSel.options).find(
                    (o) => o.value && o.value.toLowerCase() === desiredCt.toLowerCase()
                );
                if (matchedCt) {
                    editClassTeacherSel.value = matchedCt.value;
                }
            }
        }
    } catch (err) {
        console.error('Failed to refresh mobile mentors:', err);
    }
}
window.refreshMobileMentorDropdowns = refreshMobileMentorDropdowns;

let currentSearchQuery = '';
let currentActiveStage = 'All';
let currentActiveCategory = '';
let currentActiveDepartment = '';
let currentActiveStaff = '';

function toggleDualFilterDropdown(e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    const menu = document.getElementById('dualFilterDropdownMenu');
    const btn = document.getElementById('categoryFilterDropdownBtn');
    if (!menu) return;

    const isOpen = menu.style.display !== 'none';
    if (isOpen) {
        closeDualFilterDropdown();
    } else {
        // Open to main view and update active highlights
        showCategoryView('main');
        updateCategoryDropdownState();
        menu.style.display = 'block';
        if (btn) {
            btn.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
        }
    }
}

function closeDualFilterDropdown() {
    const menu = document.getElementById('dualFilterDropdownMenu');
    const btn = document.getElementById('categoryFilterDropdownBtn');
    if (menu) menu.style.display = 'none';
    if (btn) {
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
    }
}

function showCategoryView(viewName) {
    const mainView = document.getElementById('categoryMenuViewMain');
    const deptView = document.getElementById('categoryMenuViewDept');
    const typeView = document.getElementById('categoryMenuViewType');
    const staffView = document.getElementById('categoryMenuViewStaff');

    if (mainView) mainView.style.display = (viewName === 'main') ? 'flex' : 'none';
    if (deptView) deptView.style.display = (viewName === 'dept') ? 'flex' : 'none';
    if (typeView) typeView.style.display = (viewName === 'type') ? 'flex' : 'none';
    if (staffView) staffView.style.display = (viewName === 'staff') ? 'flex' : 'none';
}

let mobileFacultyDirectoryList = [];

async function loadMobileFacultyDirectoryData() {
    try {
        const res = await fetch('/api/faculty-registration', { cache: 'no-store' });
        const data = await res.json();
        const rows = Array.isArray(data?.data) ? data.data : (Array.isArray(data?.faculty) ? data.faculty : []);
        if (data && data.success && rows.length > 0) {
            mobileFacultyDirectoryList = rows.filter(f => (f.status || 'Active') === 'Active');
            return;
        }
    } catch {
        // fallback below
    }
    try {
        const res = await fetch('/api/mentors', { cache: 'no-store' });
        const data = await res.json();
        if (data && data.success && Array.isArray(data.mentors)) {
            mobileFacultyDirectoryList = data.mentors.map(m => ({
                full_name: m.name,
                designation: m.designation || m.role || 'Faculty',
                department: m.department || '',
                photo_data: m.avatar_img || null,
            }));
        }
    } catch {
        mobileFacultyDirectoryList = [];
    }
}

function renderMobileFacultySubmenuItems(query = '') {
    const listEl = document.getElementById('categoryStaffListContainer');
    if (!listEl) return;

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const q = String(query || '').trim().toLowerCase();
    const list = Array.isArray(mobileFacultyDirectoryList) ? mobileFacultyDirectoryList : [];
    const filtered = q
        ? list.filter((f) =>
            String(f.full_name || '').toLowerCase().includes(q) ||
            String(f.designation || '').toLowerCase().includes(q) ||
            String(f.department || '').toLowerCase().includes(q)
        )
        : list;

    let html = '';
    if (!q || 'all faculty'.includes(q)) {
        const isAllActive = !currentActiveStaff;
        html += `
            <button type="button" class="category-dropdown-item${isAllActive ? ' active' : ''}" data-staff="" onclick="selectStaffOption('')" style="display:flex;align-items:center;gap:9px;">
                <span style="width:26px;height:26px;min-width:26px;border-radius:50%;background:#F1F5F9;border:1px solid #CBD5E1;color:#475569;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;">All</span>
                <span style="font-weight:600;">All Faculty</span>
            </button>
        `;
    }

    if (filtered.length === 0) {
        html += `<div style="padding:12px 10px;font-size:12px;color:#64748B;text-align:center;">No matching faculty found</div>`;
    } else {
        html += filtered.map((f) => {
            const name = String(f.full_name || '').trim();
            const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'FC';
            const isActive = currentActiveStaff && currentActiveStaff.toLowerCase() === name.toLowerCase();
            const sub = f.department || f.designation || '';
            const safeArg = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const avatarHtml = f.photo_data
                ? `<img src="${esc(f.photo_data)}" alt="${esc(name)}" style="width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block;" />`
                : `<span>${esc(initials)}</span>`;
            return `
                <button type="button" class="category-dropdown-item${isActive ? ' active' : ''}" data-staff="${esc(name)}" onclick="selectStaffOption('${safeArg}')" style="display:flex;align-items:center;gap:9px;">
                    <span style="width:26px;height:26px;min-width:26px;border-radius:50%;overflow:hidden;background:#FEF2F2;border:1px solid #FECACA;color:#7B1113;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;">${avatarHtml}</span>
                    <span style="flex:1;min-width:0;text-align:left;">
                        <span style="display:block;font-size:12.5px;font-weight:600;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(name)}</span>
                        ${sub ? `<span style="display:block;font-size:10.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sub)}</span>` : ''}
                    </span>
                </button>
            `;
        }).join('');
    }
    listEl.innerHTML = html;
}

function filterMobileFacultySubmenu(query) {
    renderMobileFacultySubmenuItems(query || '');
}
window.filterMobileFacultySubmenu = filterMobileFacultySubmenu;

function renderDynamicDepartmentFilterList() {
    const container = document.getElementById('categoryDeptListContainer');
    if (!container) return;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const deptSet = new Set();
    document.querySelectorAll('#projectsFeedList .project-card').forEach((card) => {
        const raw = (card.getAttribute('data-dept') || '').trim();
        if (raw) {
            // Preserve display casing from card text if available, else title-case
            const metaText = Array.from(card.querySelectorAll('.card-meta-row span')).map(s => s.textContent || '').join(' ');
            const part = metaText.split('•')[0]?.trim();
            deptSet.add(part && part.toLowerCase() === raw.toLowerCase() ? part : raw.toUpperCase());
        }
    });
    if (Array.isArray(mobileFacultyDirectoryList)) {
        mobileFacultyDirectoryList.forEach(f => {
            if (f.department && String(f.department).trim()) deptSet.add(String(f.department).trim());
        });
    }
    const depts = Array.from(deptSet).sort((a, b) => a.localeCompare(b));
    let html = `<button type="button" class="category-dropdown-item${!currentActiveDepartment ? ' active' : ''}" data-dept="" onclick="selectDepartmentOption('')"><span>All Departments</span></button>`;
    depts.forEach((d) => {
        const active = currentActiveDepartment && currentActiveDepartment.toLowerCase() === d.toLowerCase();
        const safeArg = d.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        html += `<button type="button" class="category-dropdown-item${active ? ' active' : ''}" data-dept="${esc(d.toLowerCase())}" onclick="selectDepartmentOption('${safeArg}')"><span>${esc(d)}</span></button>`;
    });
    container.innerHTML = html;
}

function renderDynamicCategoryFilterList() {
    const container = document.getElementById('categoryTypeListContainer');
    if (!container) return;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const catSet = new Set();
    document.querySelectorAll('#projectsFeedList .project-card').forEach((card) => {
        const badge = card.querySelector('.card-type-badge')?.textContent?.trim();
        const raw = (card.getAttribute('data-cat') || '').trim();
        if (raw) catSet.add(badge && badge.toLowerCase() === raw.toLowerCase() ? badge : raw.toUpperCase());
    });
    const cats = Array.from(catSet).sort((a, b) => a.localeCompare(b));
    let html = `<button type="button" class="category-dropdown-item${!currentActiveCategory ? ' active' : ''}" data-type="" onclick="selectProjectTypeOption('')"><span>All Types</span></button>`;
    cats.forEach((c) => {
        const active = currentActiveCategory && currentActiveCategory.toLowerCase() === c.toLowerCase();
        const safeArg = c.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        html += `<button type="button" class="category-dropdown-item${active ? ' active' : ''}" data-type="${esc(c.toLowerCase())}" onclick="selectProjectTypeOption('${safeArg}')"><span>${esc(c)}</span></button>`;
    });
    container.innerHTML = html;
}

async function openCategorySubmenu(type, e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    if (type === 'dept') {
        if (!Array.isArray(mobileFacultyDirectoryList) || mobileFacultyDirectoryList.length === 0) {
            await loadMobileFacultyDirectoryData();
        }
        renderDynamicDepartmentFilterList();
        showCategoryView('dept');
    } else if (type === 'type') {
        renderDynamicCategoryFilterList();
        showCategoryView('type');
    } else if (type === 'staff') {
        showCategoryView('staff');
        const searchEl = document.getElementById('mobileFacultySubmenuSearch');
        if (searchEl) searchEl.value = '';
        if (!Array.isArray(mobileFacultyDirectoryList) || mobileFacultyDirectoryList.length === 0) {
            const listEl = document.getElementById('categoryStaffListContainer');
            if (listEl) listEl.innerHTML = `<div style="padding:14px 12px;font-size:12px;color:#64748B;text-align:center;">Loading faculty...</div>`;
            await loadMobileFacultyDirectoryData();
        }
        renderMobileFacultySubmenuItems('');
    }
    updateCategoryDropdownState();
}
window.openCategorySubmenu = openCategorySubmenu;
window.toggleDualFilterDropdown = toggleDualFilterDropdown;
window.backToCategoryMainMenu = backToCategoryMainMenu;
window.selectDepartmentOption = selectDepartmentOption;
window.selectProjectTypeOption = selectProjectTypeOption;
window.selectStaffOption = selectStaffOption;
window.selectCategoryFilterOption = selectCategoryFilterOption;

function backToCategoryMainMenu(e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    showCategoryView('main');
    updateCategoryDropdownState();
}

function selectDepartmentOption(dept) {
    currentActiveDepartment = (dept || '').trim();
    updateCategoryButtonLabel();
    updateCategoryDropdownState();
    updateStagePills();
    closeDualFilterDropdown();
    applySearchAndFilter();
}

function selectProjectTypeOption(type) {
    currentActiveCategory = (type || '').trim();
    updateCategoryButtonLabel();
    updateCategoryDropdownState();
    updateStagePills();
    closeDualFilterDropdown();
    applySearchAndFilter();
}

function selectStaffOption(staff) {
    currentActiveStaff = (staff || '').trim();
    currentActiveStage = 'All';
    updateCategoryButtonLabel();
    updateCategoryDropdownState();
    updateStagePills();
    closeDualFilterDropdown();
    updateStagePills();
    applySearchAndFilter();
}

function selectCategoryFilterOption(type, val) {
    if (type === 'all') {
        currentActiveDepartment = '';
        currentActiveCategory = '';
        currentActiveStaff = '';
        currentActiveStage = 'All';
        updateCategoryButtonLabel();
        updateCategoryDropdownState();
        closeDualFilterDropdown();
        updateStagePills();
        filterProjectsByStage('All');
    } else if (type === 'archived') {
        closeDualFilterDropdown();
        filterProjectsByStage('Archived');
    }
}

function updateStagePills() {
    const pillsRow = document.getElementById('stagePillsRow');
    if (!pillsRow) return;

    if (currentActiveStaff) {
        // Compute faculty project counts: Mentoring, Rejected, Completed, All
        const cleanFilter = currentActiveStaff.toLowerCase().replace(/^(dr\.|prof\.|shri|mr\.|ms\.)\s*/i, '').trim();
        const cards = document.querySelectorAll('.project-card');
        let mentoringCount = 0;
        let rejectedCount = 0;
        let completedCount = 0;
        let totalFacultyCount = 0;

        cards.forEach(card => {
            const isArchived = card.getAttribute('data-archived') === '1';
            if (isArchived) return;

            const cardStaff = (card.getAttribute('data-staff') || '').toLowerCase();
            const cardMentor = (card.getAttribute('data-mentor') || '').toLowerCase();
            const cardLead = (card.getAttribute('data-lead') || '').toLowerCase();
            const matches = cardStaff.includes(cleanFilter) || cardMentor.includes(cleanFilter) || cardLead.includes(cleanFilter);
            if (!matches) return;

            totalFacultyCount++;
            const cardStage = card.getAttribute('data-stage') || '';
            const cardRevDec = (card.getAttribute('data-review-decision') || '').toLowerCase();

            if (cardRevDec === 'not approved' || cardStage.toLowerCase() === 'rejected') {
                rejectedCount++;
            } else if (cardStage === 'Completed' || cardStage === 'Incubation' || cardStage.toLowerCase().includes('complet')) {
                completedCount++;
            } else {
                mentoringCount++;
            }
        });

        if (!['Mentoring', 'Rejected', 'Completed', 'All'].includes(currentActiveStage)) {
            currentActiveStage = 'All';
        }

        pillsRow.innerHTML = `
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${currentActiveStage === 'Mentoring' ? 'active' : ''}" data-stage="Mentoring" onclick="filterProjectsByStage('Mentoring', this)">
                <span class="pill-text">Mentoring</span> <span class="pill-badge">${mentoringCount}</span>
            </button>
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${currentActiveStage === 'Rejected' ? 'active' : ''}" data-stage="Rejected" onclick="filterProjectsByStage('Rejected', this)">
                <span class="pill-text">Rejected</span> <span class="pill-badge">${rejectedCount}</span>
            </button>
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${currentActiveStage === 'Completed' ? 'active' : ''}" data-stage="Completed" onclick="filterProjectsByStage('Completed', this)">
                <span class="pill-text">Completed</span> <span class="pill-badge">${completedCount}</span>
            </button>
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${currentActiveStage === 'All' ? 'active' : ''}" data-stage="All" onclick="filterProjectsByStage('All', this)">
                <span class="pill-text">All</span> <span class="pill-badge">${totalFacultyCount}</span>
            </button>
        `;
    } else {
        // Restore default stage pills: New, Approved, Re-Assessment, All
        const cards = document.querySelectorAll('.project-card');
        let newCount = 0;
        let apprCount = 0;
        let reassignCount = 0;
        let totalCount = 0;

        cards.forEach(card => {
            const isArchived = card.getAttribute('data-archived') === '1';
            if (isArchived) return;
            totalCount++;
            const cardStage = card.getAttribute('data-stage') || '';
            const cardRevDec = (card.getAttribute('data-review-decision') || '').toLowerCase();

            if (cardStage === 'Applied' || cardStage === 'New') {
                newCount++;
            } else if (cardStage === 'Approved' || cardStage === 'Development' || cardStage === 'Incubation') {
                apprCount++;
            }
            if (cardStage === 'In Review' || cardStage === 'Presentation' || cardStage === 'Re assignment' || cardStage === 'Re-Assessment' || cardRevDec === 'needs revision') {
                reassignCount++;
            }
        });

        if (!['New', 'Approved', 'Re-Assessment', 'All', 'Archived'].includes(currentActiveStage)) {
            currentActiveStage = 'All';
        }

        pillsRow.innerHTML = `
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${currentActiveStage === 'New' ? 'active' : ''}" data-stage="New" onclick="filterProjectsByStage('New', this)">
                <span class="pill-text">New</span> <span class="pill-badge">${newCount}</span>
            </button>
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${currentActiveStage === 'Approved' ? 'active' : ''}" data-stage="Approved" onclick="filterProjectsByStage('Approved', this)">
                <span class="pill-text">Approved</span> <span class="pill-badge">${apprCount}</span>
            </button>
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${['Re-Assessment', 're-assessment', 'Reassessment'].includes(currentActiveStage) ? 'active' : ''}" data-stage="Re-Assessment" onclick="filterProjectsByStage('Re-Assessment', this)">
                <span class="pill-text">Re-Assessment</span> <span class="pill-badge">${reassignCount}</span>
            </button>
            <button type="button" class="tab-pill filter-pill stage-filter-pill ${(currentActiveStage === 'All' || !currentActiveStage) ? 'active' : ''}" data-stage="All" onclick="filterProjectsByStage('All', this)">
                <span class="pill-text">All</span> <span class="pill-badge">${totalCount}</span>
            </button>
        `;
    }
}
window.updateStagePills = updateStagePills;

function updateCategoryDropdownState() {
    // 1. Main menu item active highlights
    const allBtn = document.querySelector('#categoryMenuViewMain [data-filter-type="all"]');
    const hasFilter = Boolean(currentActiveDepartment || currentActiveCategory || currentActiveStaff);
    if (allBtn) {
        allBtn.classList.toggle('active', !hasFilter);
    }

    // 2. Department items active highlight
    document.querySelectorAll('#categoryMenuViewDept [data-dept]').forEach(btn => {
        const val = btn.getAttribute('data-dept');
        btn.classList.toggle('active', val === currentActiveDepartment);
    });

    // 3. Project type items active highlight
    document.querySelectorAll('#categoryMenuViewType [data-type]').forEach(btn => {
        const val = btn.getAttribute('data-type');
        btn.classList.toggle('active', val === currentActiveCategory);
    });

    // 4. Staff items active highlight
    document.querySelectorAll('#categoryMenuViewStaff [data-staff]').forEach(btn => {
        const val = btn.getAttribute('data-staff');
        btn.classList.toggle('active', val === currentActiveStaff);
    });
}

function updateCategoryButtonLabel() {
    const labelEl = document.getElementById('categoryFilterBtnLabel');
    const dotEl = document.getElementById('filterActiveDot');
    const deptBadge = document.getElementById('categoryDeptActiveBadge');
    const typeBadge = document.getElementById('categoryTypeActiveBadge');
    const staffBadge = document.getElementById('categoryStaffActiveBadge');

    const activeFilters = [];
    if (currentActiveDepartment) activeFilters.push(currentActiveDepartment.replace('B.E. (', '').replace(')', ''));
    if (currentActiveCategory) activeFilters.push(currentActiveCategory);
    if (currentActiveStaff) {
        activeFilters.push(currentActiveStaff.replace(/^(Dr\.|Prof\.|Shri|Mr\.|Ms\.)\s*/i, ''));
    }

    const hasFilter = activeFilters.length > 0;
    const labelText = hasFilter ? activeFilters.join(' • ') : 'Filter';

    if (labelEl) labelEl.textContent = labelText;
    if (dotEl) dotEl.style.display = hasFilter ? 'inline-block' : 'none';

    if (deptBadge) {
        if (currentActiveDepartment) {
            deptBadge.textContent = currentActiveDepartment.replace('B.E. (', '').replace(')', '');
            deptBadge.style.display = 'inline-block';
        } else {
            deptBadge.style.display = 'none';
        }
    }

    if (typeBadge) {
        if (currentActiveCategory) {
            typeBadge.textContent = currentActiveCategory;
            typeBadge.style.display = 'inline-block';
        } else {
            typeBadge.style.display = 'none';
        }
    }

    if (staffBadge) {
        if (currentActiveStaff) {
            staffBadge.textContent = currentActiveStaff.replace(/^(Dr\.|Prof\.|Shri|Mr\.|Ms\.)\s*/i, '');
            staffBadge.style.display = 'inline-block';
        } else {
            staffBadge.style.display = 'none';
        }
    }
}

function resetDualFilters(e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    selectCategoryFilterOption('all', '');
}

// Global click listener to close dual filter dropdown and marks drawer when clicking outside
document.addEventListener('click', (e) => {
    const container = document.getElementById('categoryFilterDropdownContainer');
    if (container && !container.contains(e.target)) {
        closeDualFilterDropdown();
    }

    if (!e.target.closest('.rubric-table')) {
        document.querySelectorAll('.marks-drawer-animator.is-open').forEach(anim => {
            anim.classList.remove('is-open');
            const otherId = anim.id.replace('marksDrawerAnim_', '');
            const otherBtn = document.getElementById(`marksBoxBtn_${otherId}`);
            if (otherBtn) {
                otherBtn.classList.remove('is-active');
                otherBtn.setAttribute('aria-expanded', 'false');
            }
            const otherRow = document.getElementById(`rubricRow_${otherId}`);
            if (otherRow) otherRow.classList.remove('is-active-row');
            const otherTr = document.getElementById(`marksDrawerTr_${otherId}`);
            if (otherTr) otherTr.classList.remove('is-open-tr');
        });
    }
});

function filterByCategory(cat) {
    currentActiveCategory = (cat || '').toLowerCase().trim();
    const select = document.getElementById('projectCategoryFilter');
    if (select && select.value !== cat) {
        select.value = cat;
    }
    applySearchAndFilter();
}

/**
 * Universal Search & Filter Engine (Synchronized for Mobile Cards & Desktop Table Rows)
 */
function applySearchAndFilter(query = null, stage = null) {
    if (query !== null) currentSearchQuery = query.toLowerCase().trim();
    if (stage !== null) currentActiveStage = stage;

    let visibleCardsCount = 0;

    // Filter Mobile Cards
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        const title = card.getAttribute('data-title') || '';
        const lead = card.getAttribute('data-lead') || '';
        const dept = card.getAttribute('data-dept') || '';
        const cat = card.getAttribute('data-cat') || '';
        const cardStage = card.getAttribute('data-stage') || '';
        const cardRevDec = (card.getAttribute('data-review-decision') || '').toLowerCase();
        const isArchived = card.getAttribute('data-archived') === '1';

        const matchesQuery = !currentSearchQuery ||
            title.includes(currentSearchQuery) ||
            lead.includes(currentSearchQuery) ||
            dept.includes(currentSearchQuery) ||
            cat.includes(currentSearchQuery) ||
            cardStage.toLowerCase().includes(currentSearchQuery);

        let matchesStage = false;
        if (currentActiveStage === 'Archived') {
            matchesStage = isArchived;
        } else if (isArchived) {
            matchesStage = false;
        } else if (currentActiveStage === 'All' || !currentActiveStage) {
            matchesStage = true;
        } else if (currentActiveStaff && currentActiveStage === 'Mentoring') {
            matchesStage = (cardRevDec !== 'not approved' && cardStage.toLowerCase() !== 'rejected' && cardStage !== 'Completed' && cardStage !== 'Incubation');
        } else if (currentActiveStaff && currentActiveStage === 'Rejected') {
            matchesStage = (cardRevDec === 'not approved' || cardStage.toLowerCase() === 'rejected');
        } else if (currentActiveStaff && currentActiveStage === 'Completed') {
            matchesStage = (cardStage === 'Completed' || cardStage === 'Incubation' || cardStage.toLowerCase().includes('complet'));
        } else if (currentActiveStage === 'New' || currentActiveStage === 'Applied') {
            matchesStage = (cardStage === 'Applied' || cardStage === 'New');
        } else if (currentActiveStage === 'Approved') {
            matchesStage = (cardStage === 'Approved' || cardStage === 'Development' || cardStage === 'Incubation');
        } else if (['Re-Assessment', 're-assessment', 'Reassessment', 'Re assignment', 're assignment', 'Reassignment', 'In Review'].includes(currentActiveStage)) {
            matchesStage = (cardStage === 'In Review' || cardStage === 'Presentation' || cardStage === 'Re assignment' || cardStage === 'Re-Assessment' || cardRevDec === 'needs revision');
        } else {
            matchesStage = (cardStage === currentActiveStage);
        }

        // Department Match
        let matchesDept = true;
        if (currentActiveDepartment) {
            const cleanDeptFilter = currentActiveDepartment.toLowerCase().replace(/[^a-z0-9]/g, '');
            const cleanCardDept = dept.replace(/[^a-z0-9]/g, '');
            matchesDept = cleanCardDept.includes(cleanDeptFilter) || dept.includes(currentActiveDepartment.toLowerCase());
        }

        // Category / Type Match (IoT, Hardware, Software, CleanTech, Healthcare, FinTech, EdTech)
        let matchesCategory = true;
        if (currentActiveCategory) {
            const filterTypeLower = currentActiveCategory.toLowerCase();
            if (filterTypeLower === 'iot' || filterTypeLower === 'hardware') {
                matchesCategory = cat.includes('iot') || cat.includes('cleantech') || title.includes('drone') || title.includes('bin') || title.includes('sensor') || dept.includes('mech') || dept.includes('ece');
            } else if (filterTypeLower === 'software' || filterTypeLower === 'saas') {
                matchesCategory = cat.includes('productivity') || cat.includes('saas') || cat.includes('travel') || cat.includes('ai') || cat.includes('fintech');
            } else if (filterTypeLower === 'cleantech') {
                matchesCategory = cat.includes('cleantech') || cat.includes('iot') || cat.includes('energy') || cat.includes('waste');
            } else if (filterTypeLower === 'healthcare') {
                matchesCategory = cat.includes('health') || cat.includes('med');
            } else if (filterTypeLower === 'fintech') {
                matchesCategory = cat.includes('fintech');
            } else if (filterTypeLower === 'edtech') {
                matchesCategory = cat.includes('edtech') || cat.includes('campus');
            } else if (filterTypeLower === 'other') {
                const standard = ['productivity', 'saas', 'iot', 'hardware', 'cleantech', 'energy', 'waste', 'health', 'med', 'fintech', 'edtech', 'campus', 'software', 'travel'];
                matchesCategory = !standard.some(s => cat.includes(s)) || cat.includes('other');
            } else {
                matchesCategory = cat.includes(filterTypeLower);
            }
        }

        // Staff / Mentor Match
        let matchesStaff = true;
        if (currentActiveStaff) {
            const cleanFilter = currentActiveStaff.toLowerCase().replace(/^(dr\.|prof\.|shri|mr\.|ms\.)\s*/i, '').trim();
            const cardStaff = (card.getAttribute('data-staff') || '').toLowerCase();
            const cardMentor = (card.getAttribute('data-mentor') || '').toLowerCase();
            const cardLead = (card.getAttribute('data-lead') || '').toLowerCase();
            matchesStaff = cardStaff.includes(cleanFilter) || cardMentor.includes(cleanFilter) || cardLead.includes(cleanFilter);
        }

        const isVisible = (matchesQuery && matchesStage && matchesDept && matchesCategory && matchesStaff);
        if (isVisible) {
            card.style.removeProperty('display');
            card.classList.remove('is-hidden');
            card.removeAttribute('data-hidden-card');
            visibleCardsCount++;
        } else {
            card.style.setProperty('display', 'none', 'important');
            card.classList.add('is-hidden');
            card.setAttribute('data-hidden-card', 'true');
        }
    });

    let emptyNotice = document.getElementById('filterEmptyNotice');
    const container = document.getElementById('projectsListContainer');
    if (visibleCardsCount === 0 && container) {
        if (!emptyNotice) {
            emptyNotice = document.createElement('div');
            emptyNotice.id = 'filterEmptyNotice';
            emptyNotice.style.cssText = 'text-align: center; padding: 48px 20px; background: #FFFFFF; border-radius: 18px; border: 1px dashed #CBD5E1; margin: 12px 0;';
            container.appendChild(emptyNotice);
        }
        emptyNotice.innerHTML = `
            <p style="font-size: 15px; font-weight: 700; color: #0F172A; margin-bottom: 4px;">No ${currentActiveStage === 'Archived' ? 'archived projects' : 'projects'} found</p>
            <p style="font-size: 13px; color: #64748B; margin-bottom: 0;">${currentActiveStage === 'Archived' ? 'Archived projects will appear here when archived.' : 'Try adjusting your search query or stage filter.'}</p>
        `;
        emptyNotice.style.display = '';
    } else if (emptyNotice) {
        emptyNotice.style.display = 'none';
    }

    // Filter Desktop Table Rows
    const rows = document.querySelectorAll('.project-table-row');
    rows.forEach(row => {
        const title = row.getAttribute('data-title') || '';
        const lead = row.getAttribute('data-lead') || '';
        const dept = row.getAttribute('data-dept') || '';
        const cat = row.getAttribute('data-cat') || '';
        const rowStage = row.getAttribute('data-stage') || '';
        const rowRevDec = (row.getAttribute('data-review-decision') || '').toLowerCase();
        const isArchived = row.getAttribute('data-archived') === '1';

        const matchesQuery = !currentSearchQuery ||
            title.includes(currentSearchQuery) ||
            lead.includes(currentSearchQuery) ||
            dept.includes(currentSearchQuery) ||
            cat.includes(currentSearchQuery) ||
            rowStage.toLowerCase().includes(currentSearchQuery);

        let matchesStage = false;
        if (currentActiveStage === 'Archived') {
            matchesStage = isArchived;
        } else if (isArchived) {
            matchesStage = false;
        } else if (currentActiveStage === 'All' || !currentActiveStage) {
            matchesStage = true;
        } else if (currentActiveStaff && currentActiveStage === 'Mentoring') {
            matchesStage = (rowRevDec !== 'not approved' && rowStage.toLowerCase() !== 'rejected' && rowStage !== 'Completed' && rowStage !== 'Incubation');
        } else if (currentActiveStaff && currentActiveStage === 'Rejected') {
            matchesStage = (rowRevDec === 'not approved' || rowStage.toLowerCase() === 'rejected');
        } else if (currentActiveStaff && currentActiveStage === 'Completed') {
            matchesStage = (rowStage === 'Completed' || rowStage === 'Incubation' || rowStage.toLowerCase().includes('complet'));
        } else if (currentActiveStage === 'New' || currentActiveStage === 'Applied') {
            matchesStage = (rowStage === 'Applied' || rowStage === 'New');
        } else if (currentActiveStage === 'Approved') {
            matchesStage = (rowStage === 'Approved' || rowStage === 'Development' || rowStage === 'Incubation');
        } else if (['Re assignment', 're assignment', 'Reassignment', 'In Review'].includes(currentActiveStage)) {
            matchesStage = (rowStage === 'In Review' || rowStage === 'Presentation' || rowStage === 'Re assignment' || rowRevDec === 'needs revision');
        } else {
            matchesStage = (rowStage === currentActiveStage);
        }

        // Department Match
        let matchesDept = true;
        if (currentActiveDepartment) {
            const cleanDeptFilter = currentActiveDepartment.toLowerCase().replace(/[^a-z0-9]/g, '');
            const cleanRowDept = dept.replace(/[^a-z0-9]/g, '');
            matchesDept = cleanRowDept.includes(cleanDeptFilter) || dept.includes(currentActiveDepartment.toLowerCase());
        }

        // Category / Type Match
        let matchesCategory = true;
        if (currentActiveCategory) {
            const filterTypeLower = currentActiveCategory.toLowerCase();
            if (filterTypeLower === 'iot' || filterTypeLower === 'hardware') {
                matchesCategory = cat.includes('iot') || cat.includes('cleantech') || title.includes('drone') || title.includes('bin') || title.includes('sensor') || dept.includes('mech') || dept.includes('ece');
            } else if (filterTypeLower === 'software' || filterTypeLower === 'saas') {
                matchesCategory = cat.includes('productivity') || cat.includes('saas') || cat.includes('travel') || cat.includes('ai') || cat.includes('fintech');
            } else if (filterTypeLower === 'cleantech') {
                matchesCategory = cat.includes('cleantech') || cat.includes('iot') || cat.includes('energy') || cat.includes('waste');
            } else if (filterTypeLower === 'healthcare') {
                matchesCategory = cat.includes('health') || cat.includes('med');
            } else if (filterTypeLower === 'fintech') {
                matchesCategory = cat.includes('fintech');
            } else if (filterTypeLower === 'edtech') {
                matchesCategory = cat.includes('edtech') || cat.includes('campus');
            } else if (filterTypeLower === 'other') {
                const standard = ['productivity', 'saas', 'iot', 'hardware', 'cleantech', 'energy', 'waste', 'health', 'med', 'fintech', 'edtech', 'campus', 'software', 'travel'];
                matchesCategory = !standard.some(s => cat.includes(s)) || cat.includes('other');
            } else {
                matchesCategory = cat.includes(filterTypeLower);
            }
        }

        // Staff / Mentor Match
        let matchesStaff = true;
        if (currentActiveStaff) {
            const cleanFilter = currentActiveStaff.toLowerCase().replace(/^(dr\.|prof\.|shri|mr\.|ms\.)\s*/i, '').trim();
            const rowStaff = (row.getAttribute('data-staff') || '').toLowerCase();
            const rowMentor = (row.getAttribute('data-mentor') || '').toLowerCase();
            const rowLead = (row.getAttribute('data-lead') || '').toLowerCase();
            matchesStaff = rowStaff.includes(cleanFilter) || rowMentor.includes(cleanFilter) || rowLead.includes(cleanFilter);
        }

        row.style.display = (matchesQuery && matchesStage && matchesDept && matchesCategory && matchesStaff) ? '' : 'none';
    });
}

function syncDesktopSearch(query) {
    const mobileSearch = document.getElementById('projectSearchInput');
    const desktopSearch = document.getElementById('desktopGlobalSearchInput');
    const tableSearch = document.getElementById('desktopTableSearchInput');

    if (mobileSearch && mobileSearch.value !== query) mobileSearch.value = query;
    if (desktopSearch && desktopSearch.value !== query) desktopSearch.value = query;
    if (tableSearch && tableSearch.value !== query) tableSearch.value = query;

    applySearchAndFilter(query, null);
}

function filterProjectsByStage(stage, clickedEl = null) {
    currentActiveStage = stage;
    // Normalize aliases for matching
    const isReassessment = ['Re-Assessment', 're-assessment', 'Reassessment', 'Re assignment', 're assignment'].includes(stage);

    // Sync mobile pills
    document.querySelectorAll('.filter-pill').forEach(pill => {
        const pStage = pill.getAttribute('data-stage');
        const match = (pStage === stage) || (isReassessment && ['Re-Assessment', 're-assessment', 'Reassessment', 'Re assignment', 're assignment'].includes(pStage));
        pill.classList.toggle('active', match);
    });
    // Sync desktop tab buttons
    document.querySelectorAll('.desktop-tab-btn').forEach(btn => {
        const bStage = btn.getAttribute('data-stage');
        const match = (bStage === stage) || (isReassessment && ['Re-Assessment', 're-assessment', 'Reassessment', 'Re assignment', 're assignment'].includes(bStage));
        btn.classList.toggle('active', match);
    });

    // Auto-scroll pills carousel to active pill if needed
    const container = document.getElementById('pillsScrollContainer');
    if (container && clickedEl) {
        clickedEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }

    if (typeof updateSelectionActionBarState === 'function') {
        updateSelectionActionBarState();
    }
    applySearchAndFilter(null, stage);
}
window.filterProjectsByStage = filterProjectsByStage;
window.applySearchAndFilter = applySearchAndFilter;

function initSearchAndFilter() {
    const searchInput = document.getElementById('projectSearchInput');
    if (searchInput && searchInput.dataset.bound !== '1') {
        searchInput.dataset.bound = '1';
        searchInput.addEventListener('input', (e) => {
            syncDesktopSearch(e.target.value);
        });
    }

    const pills = document.querySelectorAll('.filter-pill');
    pills.forEach(pill => {
        if (pill.dataset.bound === '1') return;
        pill.dataset.bound = '1';
        pill.addEventListener('click', (e) => {
            e.preventDefault();
            filterProjectsByStage(pill.getAttribute('data-stage'), pill);
        });
    });

    // Check URL parameters for department, category & stage on load
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('department')) {
        currentActiveDepartment = urlParams.get('department').trim();
    }
    if (urlParams.has('category')) {
        currentActiveCategory = urlParams.get('category').trim();
    }
    if (urlParams.has('search')) {
        currentSearchQuery = urlParams.get('search').trim().toLowerCase();
    }
    if (urlParams.has('stage')) {
        currentActiveStage = urlParams.get('stage').trim();
    }
    if (urlParams.has('staff') || urlParams.has('mentor')) {
        currentActiveStaff = (urlParams.get('staff') || urlParams.get('mentor')).trim();
    }
    if (urlParams.has('project')) {
        const pId = parseInt(urlParams.get('project'), 10);
        const tab = urlParams.get('tab') === 'team' ? 'tab-team' : 'tab-overview';
        if (pId) {
            setTimeout(async () => {
                await openProjectDetails(pId, tab);
                const idCard = document.getElementById('teamTabStudentIdCard');
                const sheetBody = document.querySelector('#detailSheet .sheet-body-content');
                if (idCard && sheetBody) {
                    sheetBody.scrollTop = idCard.offsetTop - 40;
                }
            }, 300);
        }
    }
    if (urlParams.has('rules')) {
        setTimeout(() => {
            if (typeof openPitchDeckGuidelines === 'function') {
                openPitchDeckGuidelines();
                const rulesBody = document.querySelector('#pitchDeckGuidelineSheet .sheet-body-content');
                if (rulesBody) rulesBody.scrollTop = rulesBody.scrollHeight;
            }
        }, 300);
    }
    updateCategoryButtonLabel();
    updateCategoryDropdownState();
    updateStagePills();
    if (typeof updateSelectionActionBarState === 'function') {
        updateSelectionActionBarState();
    }
    const pillsContainer = document.getElementById('pillsScrollContainer');
    if (pillsContainer && ['Approved', 'Development', 'Incubation', 'Archived'].includes(currentActiveStage)) {
        setTimeout(() => {
            pillsContainer.scrollTo({ left: pillsContainer.clientWidth, behavior: 'auto' });
        }, 50);
    }
}

/**
 * Two-Page Swipeable Pills Carousel Controller
 * Group 1: All, Applied, In Review, Present (shown on initial open)
 * Group 2: Approved, Development, Incubation (shown on left swipe)
 */
function initPillsSwipeCarousel() {
    const container = document.getElementById('pillsScrollContainer');
    const dotsContainer = document.getElementById('pillsPaginationDots');
    if (!container) return;

    const dots = dotsContainer ? dotsContainer.querySelectorAll('.pills-dot') : [];

    function updateActiveDot(pageIndex) {
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === pageIndex);
        });
    }

    // Scroll listener for real-time swipe/snap page detection
    container.addEventListener('scroll', () => {
        const threshold = container.clientWidth * 0.45;
        const page = container.scrollLeft >= threshold ? 1 : 0;
        updateActiveDot(page);
    }, { passive: true });

    // Click dot to navigate pages smoothly
    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const page = parseInt(dot.getAttribute('data-page') || '0', 10);
            const targetLeft = page === 1 ? container.clientWidth : 0;
            container.scrollTo({ left: targetLeft, behavior: 'smooth' });
        });
    });

    // Mouse drag support for desktop & DevTools
    let isMouseDown = false;
    let isDragging = false;
    let startX = 0;
    let scrollStart = 0;

    container.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isMouseDown = true;
        isDragging = false;
        startX = e.pageX;
        scrollStart = container.scrollLeft;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isMouseDown) return;
        const deltaX = e.pageX - startX;
        if (Math.abs(deltaX) > 6) {
            isDragging = true;
            container.classList.add('is-dragging');
            container.scrollLeft = scrollStart - deltaX;
        }
    });

    window.addEventListener('mouseup', (e) => {
        if (!isMouseDown) return;
        isMouseDown = false;
        if (isDragging) {
            container.classList.remove('is-dragging');
            const deltaX = e.pageX - startX;
            const pageWidth = container.clientWidth;
            // Snap to target page based on swipe gesture
            if (deltaX < -35) {
                // Swiped left -> Group 2
                container.scrollTo({ left: pageWidth, behavior: 'smooth' });
            } else if (deltaX > 35) {
                // Swiped right -> Group 1
                container.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                // Snap to closest
                const target = container.scrollLeft >= (pageWidth / 2) ? pageWidth : 0;
                container.scrollTo({ left: target, behavior: 'smooth' });
            }
            setTimeout(() => { isDragging = false; }, 60);
        }
    });

    // Suppress click on pills if user was dragging
    container.addEventListener('click', (e) => {
        if (isDragging) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);

    // Initial check: if an active pill is in group 2 on load, show group 2
    const activePill = container.querySelector('.filter-pill.active');
    if (activePill && activePill.closest('.pills-group-2')) {
        setTimeout(() => {
            container.scrollTo({ left: container.clientWidth, behavior: 'instant' });
            updateActiveDot(1);
        }, 30);
    } else {
        container.scrollLeft = 0;
        updateActiveDot(0);
    }
}

/**
 * Project Card Click to Open Details Bottom Sheet
 */
function initProjectCardClicks() {
    if (window.__iibcCardClicksBound) return;
    window.__iibcCardClicksBound = true;
    document.addEventListener('click', (e) => {
        // Close context menus when clicking outside
        const teamMenu = document.getElementById('teamMemberActionSheet');
        if (teamMenu && teamMenu.classList.contains('active')) {
            if (!e.target.closest('#teamMemberActionSheet') && !e.target.closest('.btn-member-action')) {
                SheetManager.close('teamMemberActionSheet');
            }
        }

        const cardMenu = document.getElementById('cardActionSheet');
        if (cardMenu && cardMenu.classList.contains('active')) {
            if (!e.target.closest('#cardActionSheet') && !e.target.closest('.btn-card-menu')) {
                closeCardActionMenu();
            }
        }

        // Handle "•••" Context Menu on Project Cards ONLY (Prevents double pop on sub-modals)
        const menuBtn = e.target.closest('.project-card .btn-card-menu');
        if (menuBtn) {
            e.stopPropagation();
            const projectId = menuBtn.getAttribute('data-project-id');
            if (projectId) {
                openCardActionMenu(projectId, menuBtn);
            }
            return;
        }

        // Handle Project Card click (ignore if button, link, checkbox or menu clicked)
        const card = e.target.closest('.project-card');
        if (card && !e.target.closest('button, a, input, select, label, .project-card-actions, .card-action-btns-row, .card-select-checkbox, .project-checkbox-wrapper')) {
            const projectId = card.getAttribute('data-id');
            if (projectId) {
                openProjectDetails(projectId);
            }
        }
    });
}

/**
 * Fetch and Open Project Details Bottom Sheet
 */
const mobileProjectDetailCache = new Map();
let mobileProjectDetailAbortCtrl = null;

async function applyMobileProjectDetail(data, initialTab) {
    currentProject = data.project;
    window.currentProject = currentProject;
    const isLookupOnly = (() => {
        if (data?.is_lookup_only) return true;
        const u = window.LOGGED_USER;
        if (!u || !currentProject) return false;
        const role = String(u.role || '').trim().toLowerCase();
        if (role !== 'faculty' && role !== 'mentor' && role !== 'pf committee') return false;
        const clean = (s) => String(s || '').trim().replace(/^(dr\.|prof\.|shri|mr\.|ms\.|mrs\.)\s*/i, '').trim().toLowerCase();
        const rawU = String(u.name || '').trim().toLowerCase();
        const cleanU = clean(u.name || '');
        const matches = (field) => {
            const rawF = String(field || '').trim().toLowerCase();
            const cleanF = clean(field || '');
            if (!rawF) return false;
            if (rawU && (rawF === rawU || rawF.includes(rawU) || rawU.includes(rawF))) return true;
            if (cleanU && cleanF && (cleanF === cleanU || cleanF.includes(cleanU))) return true;
            return false;
        };
        return !matches(currentProject.mentor_name) && !matches(currentProject.class_teacher);
    })();
    window._mobileIsLookupOnlyView = isLookupOnly;

    const mobUpdatesTab = document.querySelector('#projectDetailSheet .sheet-tab-btn[data-tab="tab-updates"]');
    const mobFundHandlingTab = document.querySelector('#projectDetailSheet .sheet-tab-btn[data-tab="tab-fund-handling"]');
    const mobFundTab = document.querySelector('#projectDetailSheet .sheet-tab-btn[data-tab="tab-funding"]');
    if (mobUpdatesTab) mobUpdatesTab.style.display = isLookupOnly ? 'none' : '';
    if (mobFundHandlingTab) mobFundHandlingTab.style.display = isLookupOnly ? 'none' : '';
    if (mobFundTab) mobFundTab.style.display = isLookupOnly ? 'none' : '';
    if (isLookupOnly && (initialTab === 'tab-updates' || initialTab === 'tab-fund-handling' || initialTab === 'tab-funding')) {
        initialTab = 'tab-overview';
    }
    const uRole = String(window.LOGGED_USER?.role || '').trim().toLowerCase();
    const isSuperAdminViewer = uRole === 'super admin' || uRole === 'super administrator' || window.LOGGED_USER?.emp_id === 'IIBC_SUPERADMIN';
    const hideEditControls = isLookupOnly || isSuperAdminViewer;
    document.querySelectorAll('#projectDetailSheet #tab-overview .btn-card-action, #projectDetailSheet #tab-team .btn-primary-large').forEach((el) => {
        if (el.id === 'btnMobilePresentSlides') return;
        el.style.display = hideEditControls ? 'none' : '';
    });
    const mobPptEdit = document.querySelector('#projectDetailSheet [aria-label="Edit Project Presentation"]');
    if (mobPptEdit) mobPptEdit.style.display = hideEditControls ? 'none' : 'inline-flex';

    if (typeof window !== 'undefined' && currentProject) {
        window.dispatchEvent(new CustomEvent('iibc:active-project-changed', {
            detail: { id: Number(currentProject.id), title: currentProject.title || '' }
        }));
    }
    currentProjectCriteria = data.criteria || [];
    currentProjectUpdates = data.updates || [];
    currentProjectTeam = data.team || [];
    activeSelectedMemberId = null;

    renderProjectHeader(currentProject);
    renderOverviewTab(currentProject);
    renderEvaluationTab(currentProject, currentProjectCriteria);
    renderUpdatesTab(currentProjectUpdates);
    renderMobileFundingTab(currentProject);
    renderTeamTab(currentProjectTeam);

    const mobSaFundingEl = document.getElementById('mobileSaFundingSummaryText');
    const mobSaMembersEl = document.getElementById('mobileSaMemberProjectsBox');
    if (mobSaFundingEl && currentProject) {
        const fs = currentProject.funding_summary || {};
        const fundedAmt = Number(fs.total_approved || fs.total_disbursed || currentProject.funding_amount || 0);
        const usedAmt = Number(fs.total_disbursed || 0);
        mobSaFundingEl.innerHTML = fundedAmt > 0
            ? `This project has been funded <strong>₹${fundedAmt.toLocaleString('en-IN')}</strong> and used <strong>₹${usedAmt.toLocaleString('en-IN')}</strong>.`
            : `This project has not received any funding yet (Funded: <strong>₹0</strong>, Used: <strong>₹0</strong>).`;
        fetch(`/api/projects/${Number(currentProject.id)}/fund-handling`)
            .then((r) => r.json())
            .then((fh) => {
                if (!fh?.success || !fh?.summary) return;
                const s = fh.summary;
                const fAmt = Number(s.total_disbursed > 0 ? s.total_disbursed : (s.total_approved || fundedAmt || 0));
                const uAmt = Number((s.verified_expenses || 0) + (s.pending_verification || 0));
                const el = document.getElementById('mobileSaFundingSummaryText');
                if (el) {
                    el.innerHTML = fAmt > 0
                        ? `This project has been funded <strong>₹${fAmt.toLocaleString('en-IN')}</strong> and used <strong>₹${uAmt.toLocaleString('en-IN')}</strong>.`
                        : `This project has not received any funding yet (Funded: <strong>₹0</strong>, Used: <strong>₹0</strong>).`;
                }
            })
            .catch(() => {});
    }
    if (mobSaMembersEl && currentProject) {
        const members = Array.isArray(currentProjectTeam) ? currentProjectTeam : [];
        const crossMembers = members.filter((m) => Array.isArray(m.projects_list) && m.projects_list.some((p) => Number(p.id) !== Number(currentProject.id)));
        if (crossMembers.length === 0) {
            mobSaMembersEl.innerHTML = `<span style="color:#64748B;">No team member is currently enrolled in another project.</span>`;
        } else {
            mobSaMembersEl.innerHTML = `<div style="font-weight:700;color:#0F172A;margin-bottom:4px;">Team Members Also in Another Project:</div>` +
                crossMembers.map((m) => {
                    const otherProjs = (m.projects_list || []).filter((p) => Number(p.id) !== Number(currentProject.id)).map((p) => escapeHtml(p.title || 'Project')).join(', ');
                    return `<div style="margin-top:3px;">• <a href="#" onclick="event.preventDefault(); jumpToMobileTeamMember(${Number(m.id)})" style="color:#7B1113;font-weight:700;text-decoration:underline;">${escapeHtml(m.name || 'Student')}</a> — already in <strong>${otherProjs}</strong></div>`;
                }).join('');
        }
    }

    switchTab(initialTab);
}

async function openProjectDetails(projectId, initialTab = 'tab-overview') {
    const pid = Number(projectId);
    if (!pid) return;
    try {
        const cardEl = document.querySelector(`.project-card[data-id="${pid}"]`);
        const previewTitle = cardEl?.querySelector('.project-title')?.textContent?.trim();
        const headerTitleEl = document.getElementById('detailProjectTitle');
        if (previewTitle && headerTitleEl) {
            headerTitleEl.textContent = previewTitle;
        }
        if (typeof SheetManager !== 'undefined') {
            SheetManager.open('projectDetailSheet');
        }

        const cached = mobileProjectDetailCache.get(pid);
        const cachedData = cached && cached.data ? cached.data : cached;
        const isFreshCache = Boolean(cached && cached.fetchedAt && (Date.now() - cached.fetchedAt) < 30000);
        if (cachedData) {
            await applyMobileProjectDetail(cachedData, initialTab);
            if (isFreshCache) return;
        }

        if (mobileProjectDetailAbortCtrl) {
            try { mobileProjectDetailAbortCtrl.abort(); } catch {}
        }
        const ctrl = new AbortController();
        mobileProjectDetailAbortCtrl = ctrl;

        const res = await fetch(`/api/projects/${pid}`, { signal: ctrl.signal });
        const data = await res.json();

        if (!data.success) {
            if (!cachedData) alert('Failed to load project details');
            return;
        }
        mobileProjectDetailCache.set(pid, { data, fetchedAt: Date.now() });
        await applyMobileProjectDetail(data, initialTab);
    } catch (err) {
        if (err && err.name === 'AbortError') return;
        console.error('Error fetching project:', err);
    }
}
window.openProjectDetails = openProjectDetails;

/**
 * Helper to get status pill CSS class for any project stage
 */
function getStageClass(stage) {
    if (!stage) return 'status-applied';
    const s = stage.toLowerCase().trim();
    if (s === 'present' || s === 'presentation') return 'status-presentation';
    if (s === 'review' || s === 'in review') return 'status-in-review';
    if (s === 'approval' || s === 'approved') return 'status-approved';
    if (s === 'dev' || s === 'development') return 'status-development';
    if (s === 'incubation') return 'status-incubation';
    if (s === 'applied') return 'status-applied';
    return 'status-' + s.replace(/\s+/g, '-');
}

/**
 * Render Project Header in Bottom Sheet
 */
function renderProjectHeader(project) {
    document.getElementById('modalAvatarCode').textContent = project.code;
    document.getElementById('modalProjectTitle').textContent = project.title;

    const badge = document.getElementById('modalStageBadge');
    if (badge) {
        const stage = project.stage || 'Applied';
        const stageClass = getStageClass(stage);
        badge.className = `status-pill ${stageClass}`;
        const stageText = document.getElementById('modalStageText');
        if (stageText) {
            stageText.textContent = stage;
        } else {
            badge.innerHTML = `<span class="dot"></span><span id="modalStageText">${escapeHtml(stage)}</span>`;
        }
    }

    document.getElementById('modalTagline').textContent = project.tagline;

    const metaLine = `Team of ${project.team_size || 1} • ${project.department} • Applied: ${project.applied_date || 'N/A'}`;
    document.getElementById('modalMetaLine').textContent = metaLine;
}

/**
 * Render Overview Tab
 */
async function renderOverviewTab(project) {
    document.getElementById('overviewDescription').textContent = project.description || project.tagline;
    document.getElementById('overviewLead').textContent = project.lead_name;
    document.getElementById('overviewCategory').textContent = project.category;
    document.getElementById('overviewDepartment').textContent = project.department;

    const getDeptShortCode = (dept) => {
        const raw = String(dept || '').trim();
        if (!raw) return 'IIBC';
        const compact = raw.replace(/\./g, '').toUpperCase();
        if (/^B\s*E(\b|\s|$)/.test(compact)) return 'BE';
        if (/^B\s*TECH(\b|\s|$)/.test(compact)) return 'BT';
        if (/^M\s*TECH(\b|\s|$)/.test(compact)) return 'MT';
        const firstToken = compact.split(/[\s\-_/]+/).filter(Boolean)[0] || '';
        if (firstToken.length >= 2 && firstToken.length <= 5) return firstToken;
        return compact.split(/[\s\-_/]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 4) || 'IIBC';
    };
    const extractProjDigits = (ref, fallbackId) => {
        const raw = String(ref || '').trim();
        const m = raw.match(/(\d{4,})$/) || raw.match(/(\d+)/);
        if (m) return m[1].padStart(6, '0');
        return String(fallbackId || 0).padStart(6, '0');
    };
    const formattedProjectId = `${getDeptShortCode(project.department)} - ${extractProjDigits(project.registration_reference, project.id)}`;

    const uidEl = document.getElementById('mobileOvUniqueId');
    if (uidEl) uidEl.textContent = formattedProjectId;
    const ctEl = document.getElementById('mobileOvClassTeacher');
    if (ctEl) ctEl.textContent = (project.class_teacher || '').trim() || 'Not Assigned';
    const tsEl = document.getElementById('overviewTeamSize');
    if (tsEl) tsEl.textContent = `${Number(project.team_size || 1)} Members`;

    const scoreBadgeEl = document.getElementById('mobileOverviewTotalScoreBadge');
    const approvalEl = document.getElementById('mobileOverviewApprovalDecision');
    const noteEl = document.getElementById('mobileOverviewNoteText');
    const criteria = Array.isArray(currentProjectCriteria) ? currentProjectCriteria : [];
    const totalMarks = criteria.length > 0
        ? criteria.reduce((sum, c) => sum + Number(c.marks_awarded || 0), 0)
        : Number(project.total_score || 0);
    const maxMarks = criteria.length > 0
        ? criteria.reduce((sum, c) => sum + Number(c.max_marks || 0), 0)
        : 50;
    if (scoreBadgeEl) scoreBadgeEl.textContent = `Total Marks: ${totalMarks} / ${maxMarks || 50}`;
    if (approvalEl) approvalEl.textContent = (project.review_decision || project.review_status || 'Pending Review').trim();
    if (noteEl) noteEl.textContent = (project.review_remarks || project.project_note || project.evaluation_remarks || 'No review notes added yet.').trim();

    // Registration Info Bar (Project ID & Submitted Date Only, Zero Extra Spacing)
    const banner = document.getElementById('projectRegistrationBanner');
    if (banner) {
        banner.style.display = 'flex';
        const refBadge = document.getElementById('detailRegRefBadge');
        if (refBadge) refBadge.textContent = formattedProjectId;
        const dateEl = document.getElementById('detailRegDate');
        if (dateEl) dateEl.textContent = project.created_at ? new Date(project.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent';
    }

    // Helper to ensure valid external URL scheme
    const ensureHttpUrl = (url) => {
        if (!url) return '';
        url = url.trim();
        return /^https?:\/\//i.test(url) ? url : 'https://' + url;
    };

    // Repository & Demo Links Card (GitHub & Live Prototype Demo)
    // Displayed strictly only when the student uploaded/provided links at registration
    const linksSec = document.getElementById('dossierLinksSection');
    const ghLink = document.getElementById('detailGithubLink');
    const demoLink = document.getElementById('detailDemoLink');
    if (linksSec) {
        const rawGh = (project.github_url || '').trim();
        const rawDemo = (project.demo_url || '').trim();
        const hasGh = Boolean(rawGh && rawGh !== 'null' && rawGh !== 'undefined' && rawGh !== '#' && rawGh !== '-');
        const hasDemo = Boolean(rawDemo && rawDemo !== 'null' && rawDemo !== 'undefined' && rawDemo !== '#' && rawDemo !== '-');

        if (ghLink) {
            if (hasGh) {
                ghLink.href = ensureHttpUrl(rawGh);
                ghLink.style.display = 'inline-flex';
            } else {
                ghLink.style.display = 'none';
            }
        }
        if (demoLink) {
            if (hasDemo) {
                demoLink.href = ensureHttpUrl(rawDemo);
                demoLink.style.display = 'inline-flex';
            } else {
                demoLink.style.display = 'none';
            }
        }
        linksSec.style.display = 'block';
    }

    // Mentor
    const mentorEl = document.getElementById('overviewMentor');
    const mentorBadge = document.getElementById('overviewMentorBadge');
    if (mentorEl) {
        let mentorName = project.mentor_name;
        if (!mentorName && currentProjectTeam && currentProjectTeam.length > 0) {
            const teamMentor = currentProjectTeam.find(m => (m.role || '').toLowerCase().includes('mentor'));
            if (teamMentor && teamMentor.name) {
                mentorName = teamMentor.name;
            }
        }

        if (mentorName && mentorName.trim()) {
            const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
            const mLower = mentorName.trim().toLowerCase();
            const matchedFaculty = Array.isArray(mobileFacultyDirectoryList)
                ? mobileFacultyDirectoryList.find(f => String(f.full_name || '').trim().toLowerCase() === mLower)
                : null;
            const photoSrc = matchedFaculty?.photo_data || project.mentor_photo || '';
            const initials = mentorName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'MN';
            const avatarHtml = photoSrc
                ? `<img src="${esc(photoSrc)}" alt="${esc(mentorName)}" style="width:22px;height:22px;border-radius:50%;object-fit:cover;object-position:center 20%;border:1px solid #FECACA;flex-shrink:0;" />`
                : `<span style="width:22px;height:22px;border-radius:50%;background:#FEF2F2;border:1px solid #FECACA;color:#7B1113;display:inline-flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;flex-shrink:0;">${esc(initials)}</span>`;
            mentorEl.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${avatarHtml}<span>${esc(mentorName)}</span></span>`;
            mentorEl.style.color = '#1E293B';
            mentorEl.style.fontWeight = '600';
            if (mentorBadge) mentorBadge.textContent = 'Change ↗';
        } else {
            mentorEl.innerHTML = '<span style="color: #7B1113; font-size: 12px; font-weight: 600;">+ Assign Mentor</span>';
            if (mentorBadge) mentorBadge.textContent = 'Assign ↗';
        }
    }

    // Team Size
    const teamSizeEl = document.getElementById('overviewTeamSize');
    if (teamSizeEl) {
        const teamCount = project.team_size || (currentProjectTeam && currentProjectTeam.length) || 4;
        teamSizeEl.textContent = `${teamCount} Members`;
    }

    // Render Allotted Assets Preview in Idea Overview Card
    renderOverviewAssetsPreview(project);

    // Dynamic Presentation Deck & Slide Carousel (PDF or PPTX) - load asynchronously so UI renders immediately
    renderProjectSlideDeck(project);

    const stageBadge = document.getElementById('overviewCurrentStageBadge');
    if (stageBadge) {
        stageBadge.textContent = project.stage;
    }

    // Render Stepper
    renderStepper(project.stage);
}

/**
 * Open Assign Mentor Modal for Current Project
 */
function openAssignMentorModalForCurrentProject() {
    if (!currentProject) return;
    const input = document.getElementById('assignMentorProjectIds');
    if (input) input.value = currentProject.id;
    const nameEl = document.getElementById('assignMentorProjectName');
    if (nameEl) nameEl.textContent = currentProject.title;
    const banner = document.getElementById('assignMentorProjectBanner');
    if (banner) banner.style.display = 'flex';

    const customContainer = document.getElementById('customMentorContainer');
    if (customContainer) customContainer.style.display = 'none';

    const select = document.getElementById('assignMentorSelect');
    if (select) {
        let currentMentor = currentProject.mentor_name;
        if (!currentMentor && currentProjectTeam) {
            const tm = currentProjectTeam.find(m => (m.role || '').toLowerCase().includes('mentor'));
            if (tm) currentMentor = tm.name;
        }

        if (currentMentor) {
            let found = false;
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value === currentMentor) {
                    select.selectedIndex = i;
                    found = true;
                    break;
                }
            }
            if (!found) {
                select.value = '__custom__';
                if (customContainer) customContainer.style.display = 'block';
                const customNameInput = document.getElementById('customMentorName');
                if (customNameInput) customNameInput.value = currentMentor;
            }
        } else {
            select.selectedIndex = 0;
        }
    }
    SheetManager.open('assignMentorSheet');
    refreshMobileMentorDropdowns(
        currentProject?.mentor_name ||
        (currentProjectTeam?.find(m => (m.role || '').toLowerCase().includes('mentor'))?.name || '')
    );
}
window.openAssignMentorModalForCurrentProject = openAssignMentorModalForCurrentProject;

/**
 * Category icon SVG helper for Allotted Assets (Hardware & Money/Grants)
 */
function getAssetCategoryIcon(category, type = 'hardware') {
    const cat = (category || '').toLowerCase();
    if (type === 'money' || cat.includes('grant') || cat.includes('seed') || cat.includes('fund') || cat.includes('money') || cat.includes('capital')) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>';
    }
    if (cat.includes('laptop') || cat.includes('computer') || cat.includes('pc') || cat.includes('macbook')) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="2" y1="20" x2="22" y2="20"></line></svg>';
    }
    if (cat.includes('iot') || cat.includes('hardware') || cat.includes('embedded') || cat.includes('kit') || cat.includes('electronic') || cat.includes('esp')) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>';
    }
    if (cat.includes('lab') || cat.includes('sensor') || cat.includes('tool') || cat.includes('equipment')) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10 2v7.31L4.35 19.38A2 2 0 0 0 6.09 22h11.82a2 2 0 0 0 1.74-2.62L14 9.31V2"></path><line x1="8.5" y1="2" x2="15.5" y2="2"></line><line x1="6.8" y1="15" x2="17.2" y2="15"></line></svg>';
    }
    if (cat.includes('mobile') || cat.includes('phone') || cat.includes('tablet')) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>';
    }
    if (cat.includes('server') || cat.includes('workstation')) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>';
    }
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>';
}

/**
 * Toggle Asset Type in Modal (Hardware vs Money / Grant)
 */
function toggleAssetType(type) {
    const hwContainer = document.getElementById('hardwareFieldsContainer');
    const moneyContainer = document.getElementById('moneyFieldsContainer');
    const hwLabel = document.getElementById('assetTypeHardwareLabel');
    const moneyLabel = document.getElementById('assetTypeMoneyLabel');
    const tagLabel = document.getElementById('newAssetTagLabel');
    const tagInput = document.getElementById('newAssetTag');
    const specsLabel = document.getElementById('newAssetSpecsLabel');
    const specsInput = document.getElementById('newAssetSpecs');
    const submitText = document.getElementById('btnSubmitAllotAssetText');

    const hwRadio = document.getElementById('assetTypeHardware');
    const moneyRadio = document.getElementById('assetTypeMoney');

    if (type === 'money') {
        if (moneyRadio) moneyRadio.checked = true;
        if (hwContainer) hwContainer.style.display = 'none';
        if (moneyContainer) moneyContainer.style.display = 'block';

        if (moneyLabel) {
            moneyLabel.style.borderColor = '#7B1113';
            moneyLabel.style.background = '#FDF2F2';
            moneyLabel.style.color = '#7B1113';
        }
        if (hwLabel) {
            hwLabel.style.borderColor = '#E2E8F0';
            hwLabel.style.background = '#FFFFFF';
            hwLabel.style.color = '#475569';
        }

        if (tagLabel) tagLabel.textContent = 'Sanction / Voucher Ref No.';
        if (tagInput) tagInput.placeholder = 'e.g. IIBC-GNT-2026-081';
        if (specsLabel) specsLabel.textContent = 'Grant Terms & Specifications';
        if (specsInput) specsInput.placeholder = 'e.g. Tranche 1 release against Milestone 2 prototype completion. Bank NEFT ref #...';
        if (submitText) submitText.textContent = 'Confirm & Disburse Grant';
    } else {
        if (hwRadio) hwRadio.checked = true;
        if (hwContainer) hwContainer.style.display = 'block';
        if (moneyContainer) moneyContainer.style.display = 'none';

        if (hwLabel) {
            hwLabel.style.borderColor = '#7B1113';
            hwLabel.style.background = '#FDF2F2';
            hwLabel.style.color = '#7B1113';
        }
        if (moneyLabel) {
            moneyLabel.style.borderColor = '#E2E8F0';
            moneyLabel.style.background = '#FFFFFF';
            moneyLabel.style.color = '#475569';
        }

        if (tagLabel) tagLabel.textContent = 'Asset Sr No.';
        if (tagInput) tagInput.placeholder = 'e.g. IIBC-LAP-2024-081';
        if (specsLabel) specsLabel.textContent = 'Specifications & Details';
        if (specsInput) specsInput.placeholder = 'e.g. 16GB RAM, Core i7, 512GB SSD, 65W charger & laptop bag included';
        if (submitText) submitText.textContent = 'Confirm & Allot Hardware';
    }
}
window.toggleAssetType = toggleAssetType;

/**
 * Render Allotted Assets Preview in Idea Overview Box (Clean Theme, No Emojis)
 */
function renderOverviewAssetsPreview(project) {
    const listPreview = document.getElementById('overviewAssetsListPreview');
    const badge = document.getElementById('overviewAssetsBadge');
    if (!listPreview) return;

    const assets = Array.isArray(project.allotted_assets) ? project.allotted_assets : [];

    if (assets.length === 0) {
        listPreview.innerHTML = '<span style="font-size: 11px; color: #94A3B8; font-weight: 500;">No assets allotted yet • Tap to view / allot</span>';
        if (badge) badge.textContent = '+ Allot Asset ↗';
        return;
    }

    if (badge) {
        badge.textContent = `${assets.length} Allotted ↗`;
    }

    let pillsHtml = '';
    const maxShow = 2;
    const toShow = assets.slice(0, maxShow);
    toShow.forEach(asset => {
        const isMoney = (asset.type === 'money') || Boolean(asset.amount) || (asset.category || '').toLowerCase().includes('grant');
        if (isMoney) {
            const amountNum = Number(asset.amount) || 0;
            const amountFormatted = amountNum > 0 ? `₹${amountNum.toLocaleString('en-IN')}` : 'Grant';
            const title = escapeHtml(asset.name || 'Financial Grant');
            pillsHtml += `<span class="asset-preview-pill" style="display: inline-flex; align-items: center; gap: 4px; background: #F8FAFC; border: 1px solid #E2E8F0; color: #1E293B; padding: 2.5px 8px; border-radius: 6px; font-size: 11px;">
                <span style="font-weight: 800; color: #7B1113;">${amountFormatted}</span>
                <span style="color: #64748B; font-size: 10px;">(${title})</span>
            </span>`;
        } else {
            const name = escapeHtml(asset.name || 'Equipment');
            const tag = asset.tag_number ? ` <span style="color: #64748B; font-size: 10px;">(${escapeHtml(asset.tag_number)})</span>` : '';
            pillsHtml += `<span class="asset-preview-pill" style="display: inline-flex; align-items: center; gap: 4px; background: #F8FAFC; border: 1px solid #E2E8F0; color: #1E293B; padding: 2.5px 8px; border-radius: 6px; font-size: 11px;">
                <span style="font-weight: 700; color: #0F172A;">${name}</span>${tag}
            </span>`;
        }
    });

    if (assets.length > maxShow) {
        const remaining = assets.length - maxShow;
        pillsHtml += `<span style="font-size: 10.5px; color: #7B1113; font-weight: 700; background: #FDF2F2; border: 1px solid #FECDD3; padding: 2px 6px; border-radius: 5px;">+${remaining} more</span>`;
    }

    listPreview.innerHTML = pillsHtml;
}

/**
 * Custom Interactive Calendar State for Allotted Assets (Matching Image 3)
 */
const assetCalendarState = {
    currentYear: 2026,
    currentMonth: 10, // 0 = Jan, 10 = Nov
    selectedDate: '2026-11-24'
};

function formatAssetDisplayDate(isoDateStr) {
    if (!isoDateStr) return '';
    const parts = isoDateStr.split('-');
    if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`; // DD-MM-YYYY format matching Image 2
    }
    return isoDateStr;
}

function toggleAssetCalendar(event) {
    if (event) event.stopPropagation();
    const popup = document.getElementById('assetDatePickerPopup');
    const chevron = document.getElementById('assetCalendarChevron');
    if (!popup) return;

    const isClosed = (popup.style.display === 'none' || !popup.style.display);
    if (isClosed) {
        popup.style.display = 'block';
        if (chevron) chevron.style.transform = 'rotate(180deg)';
        renderAssetCalendar();
    } else {
        closeAssetCalendar();
    }
}
window.toggleAssetCalendar = toggleAssetCalendar;

function closeAssetCalendar() {
    const popup = document.getElementById('assetDatePickerPopup');
    const chevron = document.getElementById('assetCalendarChevron');
    if (popup) popup.style.display = 'none';
    if (chevron) chevron.style.transform = 'rotate(0deg)';
}
window.closeAssetCalendar = closeAssetCalendar;

function renderAssetCalendar() {
    const grid = document.getElementById('assetCalendarDaysGrid');
    const label = document.getElementById('assetCalendarMonthLabel');
    if (!grid || !label) return;

    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    label.textContent = `${months[assetCalendarState.currentMonth]} ${assetCalendarState.currentYear}`;

    const firstDayIndex = new Date(assetCalendarState.currentYear, assetCalendarState.currentMonth, 1).getDay();
    const totalDays = new Date(assetCalendarState.currentYear, assetCalendarState.currentMonth + 1, 0).getDate();

    let html = '';
    for (let i = 0; i < firstDayIndex; i++) {
        html += '<div style="height: 28px;"></div>';
    }

    for (let day = 1; day <= totalDays; day++) {
        const dStr = `${assetCalendarState.currentYear}-${String(assetCalendarState.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isSelected = (dStr === assetCalendarState.selectedDate);

        let border = '1px solid transparent';
        let bg = 'transparent';
        let color = '#0F172A';
        let fw = '700';

        if (isSelected) {
            border = '1.5px solid #7B1113';
            bg = '#FFFFFF';
            color = '#7B1113';
            fw = '800';
        }

        html += `<button type="button" onclick="selectAssetCalendarDay('${dStr}')" style="height: 28px; border-radius: 7px; border: ${border}; background: ${bg}; color: ${color}; font-size: 12px; font-weight: ${fw}; cursor: pointer; transition: all 0.15s ease; display: flex; align-items: center; justify-content: center;">${day}</button>`;
    }

    grid.innerHTML = html;
}
window.renderAssetCalendar = renderAssetCalendar;

function selectAssetCalendarDay(dateStr) {
    assetCalendarState.selectedDate = dateStr;
    const hiddenInput = document.getElementById('newAssetDate');
    const displaySpan = document.getElementById('assetDateDisplay');
    if (hiddenInput) hiddenInput.value = dateStr;
    if (displaySpan) displaySpan.textContent = formatAssetDisplayDate(dateStr);
    renderAssetCalendar();
    closeAssetCalendar();
}
window.selectAssetCalendarDay = selectAssetCalendarDay;

function navigateAssetCalendarMonth(delta) {
    assetCalendarState.currentMonth += delta;
    if (assetCalendarState.currentMonth < 0) {
        assetCalendarState.currentMonth = 11;
        assetCalendarState.currentYear -= 1;
    } else if (assetCalendarState.currentMonth > 11) {
        assetCalendarState.currentMonth = 0;
        assetCalendarState.currentYear += 1;
    }
    renderAssetCalendar();
}
window.navigateAssetCalendarMonth = navigateAssetCalendarMonth;

function applyAssetPreset(days) {
    const d = new Date();
    if (days > 0) {
        d.setDate(d.getDate() + days);
    }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${day}`;

    assetCalendarState.selectedDate = dateStr;
    assetCalendarState.currentYear = y;
    assetCalendarState.currentMonth = d.getMonth();

    const hiddenInput = document.getElementById('newAssetDate');
    const displaySpan = document.getElementById('assetDateDisplay');
    if (hiddenInput) hiddenInput.value = dateStr;
    if (displaySpan) displaySpan.textContent = formatAssetDisplayDate(dateStr);

    renderAssetCalendar();
    closeAssetCalendar();
}
window.applyAssetPreset = applyAssetPreset;

// Close asset calendar on outside click
document.addEventListener('click', (e) => {
    const popup = document.getElementById('assetDatePickerPopup');
    const trigger = document.getElementById('assetDateTrigger');
    if (popup && popup.style.display === 'block') {
        if (!popup.contains(e.target) && !trigger?.contains(e.target)) {
            closeAssetCalendar();
        }
    }
});

/**
 * Open Dedicated Allotted Assets Modal Sheet
 */
function openProjectAssetsModal(projectId = null) {
    const project = currentProject;
    if (!project) return;

    const nameEl = document.getElementById('assetsProjectName');
    if (nameEl) nameEl.textContent = project.title || 'Startup Project';

    const pIdInput = document.getElementById('allotAssetProjectId');
    if (pIdInput) pIdInput.value = project.id;

    // Reset date picker to today
    const now = new Date();
    const nowIso = now.toISOString().split('T')[0];
    assetCalendarState.selectedDate = nowIso;
    assetCalendarState.currentYear = now.getFullYear();
    assetCalendarState.currentMonth = now.getMonth();

    const hiddenInput = document.getElementById('newAssetDate');
    const displaySpan = document.getElementById('assetDateDisplay');
    if (hiddenInput) hiddenInput.value = nowIso;
    if (displaySpan) displaySpan.textContent = formatAssetDisplayDate(nowIso);

    closeAssetCalendar();

    // Reset to hardware default
    toggleAssetType('hardware');

    // Populate Allottee dropdown with team members & lead
    const allotteeSelect = document.getElementById('newAssetAllottee');
    if (allotteeSelect) {
        let opts = '';
        if (project.lead_name) {
            opts += `<option value="${escapeHtml(project.lead_name)} (Project Lead)">${escapeHtml(project.lead_name)} (Project Lead)</option>`;
        }
        if (Array.isArray(currentProjectTeam)) {
            currentProjectTeam.forEach(m => {
                if (m.name && m.name !== project.lead_name) {
                    opts += `<option value="${escapeHtml(m.name)} (${escapeHtml(m.role || 'Member')})">${escapeHtml(m.name)} (${escapeHtml(m.role || 'Member')})</option>`;
                }
            });
        }
        opts += `<option value="Entire Team / Lab Space">Entire Team / Lab Space</option>`;
        opts += `<option value="Project Workspace">Project Workspace</option>`;
        allotteeSelect.innerHTML = opts;
    }

    renderAllottedAssetsModalList(project);
    SheetManager.open('allottedAssetsSheet');
}
window.openProjectAssetsModal = openProjectAssetsModal;

/**
 * Render items inside the Allotted Assets Modal with separate Delete & Return buttons
 */
function renderAllottedAssetsModalList(project) {
    const container = document.getElementById('allottedAssetsListContainer');
    const badge = document.getElementById('assetsCountBadge');
    if (!container) return;

    const assets = Array.isArray(project.allotted_assets) ? project.allotted_assets : [];

    if (badge) {
        badge.textContent = `${assets.length} Asset${assets.length === 1 ? '' : 's'} Allotted`;
    }

    if (assets.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 14px 10px; background: #FFFFFF; border: 1px dashed #CBD5E1; border-radius: 9px; color: #64748B;">
                <div style="font-size: 12.5px; font-weight: 700; color: #1E293B; margin-bottom: 2px;">No Assets or Grants Allotted Yet</div>
                <div style="font-size: 11px; color: #94A3B8; max-width: 320px; margin: 0 auto;">
                    Issue laptops, developer kits, or financial grants using the form below.
                </div>
            </div>
        `;
        return;
    }

    let html = '';
    assets.forEach(asset => {
        const isMoney = (asset.type === 'money') || Boolean(asset.amount) || (asset.category || '').toLowerCase().includes('grant');
        const name = escapeHtml(asset.name || (isMoney ? 'Financial Grant' : 'Hardware Asset'));
        const tag = escapeHtml(asset.tag_number || (isMoney ? 'Ref N/A' : 'Tag N/A'));
        const category = escapeHtml(asset.category || (isMoney ? 'Financial Grant' : 'Hardware'));
        const allottee = escapeHtml(asset.allotted_to || (project.lead_name || 'Project Lead'));
        const date = escapeHtml(asset.allotted_date || 'Recent');
        const status = escapeHtml(asset.status || 'Allotted');
        const isReturned = (status.toLowerCase() === 'returned');
        const returnedDate = asset.returned_date ? escapeHtml(asset.returned_date) : '';
        const specs = asset.specifications || asset.notes || '';
        const amountNum = Number(asset.amount) || 0;

        const statusBg = isReturned ? '#F1F5F9' : '#ECFDF5';
        const statusColor = isReturned ? '#64748B' : '#15803D';
        const statusDot = isReturned ? '#94A3B8' : '#16A34A';

        html += `
            <div class="asset-card-item" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 9px; padding: 8px 11px; margin-bottom: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.02);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
                    <div style="flex: 1; min-width: 0;">
                        <div style="font-size: 13px; font-weight: 800; color: #0F172A; line-height: 1.25;">
                            ${name}
                        </div>
                        ${isMoney ? `
                            <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 3px;">
                                ${amountNum > 0 ? `
                                    <span style="font-size: 11.5px; font-weight: 800; color: #7B1113; background: #FDF2F2; padding: 1px 6px; border-radius: 4px; border: 1px solid #FECDD3;">
                                        ₹ ${amountNum.toLocaleString('en-IN')}
                                    </span>
                                ` : ''}
                                <span style="font-size: 10px; font-weight: 700; color: #334155; background: #F1F5F9; border: 1px solid #E2E8F0; padding: 1px 5px; border-radius: 4px;">
                                    ${tag}
                                </span>
                            </div>
                            <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 3px;">
                                <span style="font-size: 10px; font-weight: 600; color: #64748B; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 1px 5px; border-radius: 4px;">
                                    ${category}
                                </span>
                                <span style="font-size: 10px; font-weight: 700; color: ${statusColor}; background: ${statusBg}; padding: 1px 5px; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px;">
                                    <span style="width: 5px; height: 5px; border-radius: 50%; background: ${statusDot};"></span>
                                    ${status}
                                </span>
                            </div>
                        ` : `
                            <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 3px;">
                                <span style="font-size: 10px; font-weight: 700; color: #334155; background: #F1F5F9; border: 1px solid #E2E8F0; padding: 1px 5px; border-radius: 4px;">
                                    ${tag}
                                </span>
                                <span style="font-size: 10px; font-weight: 600; color: #64748B; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 1px 5px; border-radius: 4px;">
                                    ${category}
                                </span>
                                <span style="font-size: 10px; font-weight: 700; color: ${statusColor}; background: ${statusBg}; padding: 1px 5px; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px;">
                                    <span style="width: 5px; height: 5px; border-radius: 50%; background: ${statusDot};"></span>
                                    ${status}
                                </span>
                            </div>
                        `}
                    </div>

                    <!-- TWO Separate Buttons: Return & Delete (Compact, App Theme) -->
                    <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
                        ${isReturned ? `
                            <button type="button" onclick="askReturnProjectAsset(${asset.id}, '${escapeHtml(name)}')" title="Click to re-allot asset" style="background: #FFFFFF; border: 1px solid #CBD5E1; color: #475569; font-size: 10.5px; font-weight: 700; padding: 3px 7px; border-radius: 5px; cursor: pointer; display: inline-flex; align-items: center; gap: 3px; transition: all 0.15s ease;">
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
                                <span>Re-allot</span>
                            </button>
                        ` : `
                            <button type="button" onclick="askReturnProjectAsset(${asset.id}, '${escapeHtml(name)}')" title="Ask to return asset" style="background: #FFFFFF; border: 1px solid #CBD5E1; color: #334155; font-size: 10.5px; font-weight: 700; padding: 3px 7px; border-radius: 5px; cursor: pointer; display: inline-flex; align-items: center; gap: 3px; transition: all 0.15s ease;">
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 14 4 9 9 4"></polyline><path d="M20 20v-7a4 4 0 0 0-4-4H4"></path></svg>
                                <span>Ask to Return</span>
                            </button>
                        `}

                        <button type="button" onclick="deleteProjectAsset(${asset.id}, '${escapeHtml(name)}')" title="Delete asset record" aria-label="Delete" style="background: #FFFFFF; border: 1px solid #FECDD3; color: #DC2626; padding: 4px 6px; border-radius: 5px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.15s ease;">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; padding-top: 5px; border-top: 1px dashed #E2E8F0; font-size: 10.5px; color: #64748B;">
                    <div style="display: flex; align-items: center; gap: 4px;">
                        <span>Allotted to: <strong style="color: #1E293B;">${allottee}</strong></span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 4px;">
                        <span>Issued: <strong style="color: #1E293B;">${date}</strong></span>
                    </div>
                </div>

                ${returnedDate ? `
                    <div style="display: flex; align-items: center; gap: 4px; font-size: 10.5px; color: #7B1113; margin-top: 4px; font-weight: 600;">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        <span>Returned back to IIBC inventory on: ${returnedDate}</span>
                    </div>
                ` : ''}

                ${specs ? `
                    <div style="font-size: 10.5px; color: #475569; background: #F8FAFC; border-radius: 5px; padding: 4px 7px; margin-top: 5px; line-height: 1.35; border: 1px solid #F1F5F9;">
                        <strong style="color: #334155;">${isMoney ? 'Grant Terms & Specifications' : 'Specifications & Accessories'}:</strong> ${escapeHtml(specs)}
                    </div>
                ` : ''}
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Ask to Return / Re-allot an Asset
 */
async function askReturnProjectAsset(assetId, assetName = 'Asset') {
    if (!currentProject) return;
    const asset = (currentProject.allotted_assets || []).find(a => (a.id === assetId || a.id == assetId));
    const isReturned = (asset && (asset.status || '').toLowerCase() === 'returned');

    const promptMsg = isReturned
        ? `Do you want to re-allot "${assetName}" to the startup?`
        : `Confirm Return: Has "${assetName}" been returned by ${asset ? asset.allotted_to : 'the startup'}?`;

    if (!confirm(promptMsg)) {
        return;
    }

    try {
        const res = await fetch(`/api/projects/${currentProject.id}/assets/${assetId}/return`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ return_date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) })
        });
        const data = await res.json();

        if (data.success) {
            currentProject.allotted_assets = data.assets || [];
            renderAllottedAssetsModalList(currentProject);
            renderOverviewAssetsPreview(currentProject);

            const toastMsg = isReturned
                ? `Asset "${assetName}" re-allotted to startup.`
                : `Asset "${assetName}" marked as returned successfully.`;

            if (typeof showToastNotification === 'function') {
                showToastNotification(toastMsg);
            }
        } else {
            alert(data.error || 'Failed to update return status');
        }
    } catch (err) {
        console.error('Error updating return status:', err);
        alert('An error occurred while updating return status.');
    }
}
window.askReturnProjectAsset = askReturnProjectAsset;

/**
 * Handle Allot New Asset Form Submission (Handles both Hardware and Money)
 */
async function handleAllotAssetSubmit(event) {
    if (event) event.preventDefault();
    if (!currentProject) return;

    const typeChoice = document.querySelector('input[name="asset_type_choice"]:checked')?.value || 'hardware';
    const hwNameInput = document.getElementById('newAssetName');
    const hwCategoryInput = document.getElementById('newAssetCategory');
    const moneyTitleInput = document.getElementById('newMoneyTitle');
    const moneyAmountInput = document.getElementById('newMoneyAmount');
    const moneyCategoryInput = document.getElementById('newMoneyCategory');

    const tagInput = document.getElementById('newAssetTag');
    const allotteeInput = document.getElementById('newAssetAllottee');
    const dateInput = document.getElementById('newAssetDate');
    const specsInput = document.getElementById('newAssetSpecs');
    const submitBtn = document.getElementById('btnSubmitAllotAsset');

    let payload = {
        type: typeChoice,
        tag_number: tagInput ? tagInput.value.trim() : '',
        allotted_to: allotteeInput ? allotteeInput.value : (currentProject.lead_name || 'Project Lead'),
        allotted_date: dateInput && dateInput.value ? new Date(dateInput.value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
        status: 'Allotted',
        specifications: specsInput ? specsInput.value.trim() : ''
    };

    if (typeChoice === 'money') {
        const title = moneyTitleInput ? moneyTitleInput.value.trim() : '';
        const amount = moneyAmountInput ? moneyAmountInput.value.trim() : '';

        if (!title) {
            alert('Please enter grant / allocation purpose.');
            if (moneyTitleInput) moneyTitleInput.focus();
            return;
        }
        if (!amount || Number(amount) <= 0) {
            alert('Please enter a valid grant amount.');
            if (moneyAmountInput) moneyAmountInput.focus();
            return;
        }

        payload.name = title;
        payload.amount = amount;
        payload.category = moneyCategoryInput ? moneyCategoryInput.value : 'Seed Capital';
    } else {
        const hwName = hwNameInput ? hwNameInput.value.trim() : '';
        if (!hwName) {
            alert('Please enter hardware device name.');
            if (hwNameInput) hwNameInput.focus();
            return;
        }

        payload.name = hwName;
        payload.category = hwCategoryInput ? hwCategoryInput.value : 'Laptop / Computer';
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Saving...</span>';
    }

    try {
        const res = await fetch(`/api/projects/${currentProject.id}/assets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.success) {
            currentProject.allotted_assets = data.assets || [];
            renderAllottedAssetsModalList(currentProject);
            renderOverviewAssetsPreview(currentProject);

            if (hwNameInput) hwNameInput.value = '';
            if (moneyTitleInput) moneyTitleInput.value = '';
            if (moneyAmountInput) moneyAmountInput.value = '';
            if (tagInput) tagInput.value = '';
            if (specsInput) specsInput.value = '';

            const successMsg = typeChoice === 'money'
                ? `Grant of ₹${Number(payload.amount).toLocaleString('en-IN')} disbursed successfully!`
                : `Hardware "${payload.name}" allotted successfully!`;

            if (typeof showToastNotification === 'function') {
                showToastNotification(successMsg);
            }
        } else {
            alert(data.error || 'Failed to allot asset');
        }
    } catch (err) {
        console.error('Error allotting asset:', err);
        alert('An error occurred while saving allocation.');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                <span id="btnSubmitAllotAssetText">${typeChoice === 'money' ? 'Confirm & Disburse Grant' : 'Confirm & Allot Hardware'}</span>
            `;
        }
    }
}
window.handleAllotAssetSubmit = handleAllotAssetSubmit;

/**
 * Permanently Delete an Allotted Asset
 */
async function deleteProjectAsset(assetId, assetName = 'Asset') {
    if (!currentProject) return;
    if (!confirm(`Are you sure you want to permanently delete "${assetName}" from records?`)) {
        return;
    }

    try {
        const res = await fetch(`/api/projects/${currentProject.id}/assets/${assetId}/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        const data = await res.json();

        if (data.success) {
            currentProject.allotted_assets = data.assets || [];
            renderAllottedAssetsModalList(currentProject);
            renderOverviewAssetsPreview(currentProject);

            if (typeof showToastNotification === 'function') {
                showToastNotification(`Asset "${assetName}" deleted successfully.`);
            }
        } else {
            alert(data.error || 'Failed to remove asset');
        }
    } catch (err) {
        console.error('Error removing asset:', err);
        alert('An error occurred while removing asset.');
    }
}
window.deleteProjectAsset = deleteProjectAsset;

/**
 * Render Stage Progress Stepper (Minimalist Node Design matching Reference Image 2)
 */
function renderStepper(currentStage, targetId = 'stageProgressStepper') {
    const steps = ['Applied', 'PF Presentation', 'PFC (Preview)', 'Chancellor Sir', 'Pre - Incubation', 'Incubation'];
    const stageMap = {
        'applied': 0, 'new': 0, 'rejected': 0, 'not approved': 0,
        'pf presentation': 1, 'project friday presentation': 1, 'approval for project friday presentation': 1, 'recommended for approval': 1,
        'pfc (preview)': 2, 'pfc': 2, 'presentation': 2, 'present': 2,
        'chancellor sir': 3, 'approved': 3, 'approval': 3,
        'preincubation': 4, 'pre-incubation': 4, 'development': 4,
        'incubation': 5
    };
    const normalized = (currentStage || '').toLowerCase().trim();
    const isHalfwayReEval =
        normalized === 're-evaluation' ||
        normalized === 're - evaluation' ||
        normalized === 'needs revision' ||
        normalized === 'in review' ||
        normalized === 'review';
    const currentIdx = isHalfwayReEval ? 0.5 : (stageMap[normalized] !== undefined ? stageMap[normalized] : 0);

    const stepperEl = document.getElementById(targetId);
    if (!stepperEl) return;

    const fillPercent = Math.max(0, Math.min(100, (currentIdx / (steps.length - 1)) * 100));

    let html = `
        <div class="stepper-line">
            <div class="stepper-line-fill" style="width: ${fillPercent}%"></div>
        </div>
    `;

    steps.forEach((step, idx) => {
        let stateClass = '';

        if (isHalfwayReEval) {
            stateClass = idx === 0 ? 'completed' : 'future';
        } else if (idx < currentIdx) {
            stateClass = 'completed';
        } else if (idx === currentIdx) {
            stateClass = 'active';
        } else {
            stateClass = 'future';
        }

        html += `
            <div class="stepper-step ${stateClass}">
                <div class="stepper-circle"></div>
                <span class="stepper-label">${step}</span>
            </div>
        `;
    });

    stepperEl.innerHTML = html;
}

/**
 * Render Evaluation Tab (Rubric Table & Remarks)
 */
function renderEvaluationTab(project, criteria) {
    const tbody = document.getElementById('evaluationRubricBody');
    if (tbody) {
        let html = '';
        criteria.forEach((item, idx) => {
            const max = item.max_marks || item.marks || 10;
            const awarded = (item.marks_awarded !== undefined && item.marks_awarded !== null) ? Number(item.marks_awarded) : 0;
            const criterionName = item.criterion_name || item.name || item.title || ('Criterion ' + (idx + 1));

            let chipsHtml = '';
            for (let m = 0; m <= max; m++) {
                const isSelected = (m === awarded) ? 'is-selected' : '';
                chipsHtml += `
                    <button type="button" 
                            class="mark-chip ${isSelected}" 
                            id="chip_${item.id}_${m}"
                            data-mark="${m}"
                            onclick="selectMarkChip(${item.id}, ${m}, ${max})"
                            aria-label="Award ${m} marks">
                        ${m}
                    </button>
                `;
            }

            html += `
                <tr class="rubric-item-row" id="rubricRow_${item.id}">
                    <td class="col-sr">${idx + 1}</td>
                    <td class="col-criteria" onclick="toggleMarksDrawer(${item.id})" style="cursor: pointer;" title="Click to award marks for ${escapeHtml(criterionName)}">
                        <span class="criteria-name-text">${escapeHtml(criterionName)}</span>
                    </td>
                    <td class="col-max">${max}</td>
                    <td class="col-awarded">
                        <button type="button" 
                                class="marks-box-btn ${awarded > 0 ? 'is-scored' : ''}" 
                                id="marksBoxBtn_${item.id}"
                                onclick="toggleMarksDrawer(${item.id})"
                                aria-expanded="false"
                                title="Click to select marks (0 - ${max})">
                            <span class="marks-box-val" id="marksBoxVal_${item.id}">${awarded}</span>
                            <svg class="marks-box-chevron" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="6 9 12 15 18 9"></polyline>
                            </svg>
                        </button>
                    </td>
                </tr>
                <tr class="marks-drawer-tr" id="marksDrawerTr_${item.id}">
                    <td colspan="4" class="marks-drawer-td">
                        <div class="marks-drawer-animator" id="marksDrawerAnim_${item.id}">
                            <div class="marks-drawer-inner">
                                <div class="marks-chips-row ${max <= 5 ? 'is-compact-count' : ''}">
                                    ${chipsHtml}
                                </div>
                            </div>
                        </div>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    }

    // Recalculate and display total score
    recalculateRubricTotal();

    // Recommended Funding (Default: ₹ 0)
    const fundingEl = document.getElementById('evaluationFundingInput');
    if (fundingEl) {
        fundingEl.value = (project.funding_amount && project.funding_amount !== '₹ 5,00,000') ? project.funding_amount : '₹ 0';
    }

    // Project Note (formerly Remark Note)
    const projectNoteEl = document.getElementById('projectNoteInput') || document.getElementById('evaluationRemarksInput');
    if (projectNoteEl) {
        projectNoteEl.value = project.project_note || project.evaluation_remarks || '';
    }

    // Review Decision Radios - Default with NO selected decision if not set by admin
    const currentDecision = (project.review_decision && typeof project.review_decision === 'string' && project.review_decision.trim() !== '') ? project.review_decision.trim() : '';
    document.querySelectorAll('.decision-option-label').forEach(label => {
        const val = label.getAttribute('data-decision');
        if (currentDecision && val === currentDecision) {
            label.classList.add('selected');
        } else {
            label.classList.remove('selected');
        }
    });

    // Dropdown Remark Note initialization
    const dropdownSection = document.getElementById('reviewRemarkDropdownSection');
    const reviewRemarkEl = document.getElementById('reviewRemarkNoteInput');
    if (reviewRemarkEl) {
        reviewRemarkEl.value = project.review_remarks || '';
    }

    if (currentDecision) {
        if (dropdownSection) {
            dropdownSection.classList.add('is-visible');
        }
        if (typeof updateDecisionBadgeUI === 'function') {
            updateDecisionBadgeUI(currentDecision);
        }
        if (typeof populateReviewRemarkTemplates === 'function') {
            populateReviewRemarkTemplates(currentDecision);
        }
    } else {
        if (dropdownSection) {
            dropdownSection.classList.remove('is-visible');
        }
        if (typeof updateDecisionBadgeUI === 'function') {
            updateDecisionBadgeUI('');
        }
    }
}

/**
 * Toggle Expandable Marks Selection Drawer below Criteria Row
 */
function toggleMarksDrawer(criterionId, forceState) {
    const animEl = document.getElementById(`marksDrawerAnim_${criterionId}`);
    const boxBtn = document.getElementById(`marksBoxBtn_${criterionId}`);
    const rowEl = document.getElementById(`rubricRow_${criterionId}`);
    const trEl = document.getElementById(`marksDrawerTr_${criterionId}`);
    if (!animEl || !boxBtn) return;

    const isOpen = (forceState !== undefined) ? forceState : !animEl.classList.contains('is-open');

    // Smooth Accordion: Close other open drawers smoothly
    if (isOpen) {
        document.querySelectorAll('.marks-drawer-animator.is-open').forEach(otherAnim => {
            if (otherAnim !== animEl) {
                otherAnim.classList.remove('is-open');
                const otherId = otherAnim.id.replace('marksDrawerAnim_', '');
                const otherBtn = document.getElementById(`marksBoxBtn_${otherId}`);
                if (otherBtn) {
                    otherBtn.classList.remove('is-active');
                    otherBtn.setAttribute('aria-expanded', 'false');
                }
                const otherRow = document.getElementById(`rubricRow_${otherId}`);
                if (otherRow) otherRow.classList.remove('is-active-row');
                const otherTr = document.getElementById(`marksDrawerTr_${otherId}`);
                if (otherTr) {
                    setTimeout(() => {
                        if (!otherAnim.classList.contains('is-open')) {
                            otherTr.classList.remove('is-open-tr');
                        }
                    }, 300);
                }
            }
        });

        // 1. Reveal table row
        if (trEl) trEl.classList.add('is-open-tr');
        boxBtn.classList.add('is-active');
        boxBtn.setAttribute('aria-expanded', 'true');
        if (rowEl) rowEl.classList.add('is-active-row');

        // 2. Force reflow to establish starting 0px state, then smoothly animate down
        void animEl.offsetHeight;
        animEl.classList.add('is-open');
    } else {
        // 1. Trigger smooth slide-up animation
        animEl.classList.remove('is-open');
        boxBtn.classList.remove('is-active');
        boxBtn.setAttribute('aria-expanded', 'false');
        if (rowEl) rowEl.classList.remove('is-active-row');

        // 2. Hide row after transition completes (eliminates all extra spacing!)
        setTimeout(() => {
            if (!animEl.classList.contains('is-open')) {
                if (trEl) trEl.classList.remove('is-open-tr');
            }
        }, 300);
    }
}

/**
 * Select Mark from Chip Drawer & Persist to API
 */
async function selectMarkChip(criterionId, markVal, maxMarks) {
    let num = parseInt(markVal, 10);
    if (isNaN(num)) num = 0;
    if (num < 0) num = 0;
    if (num > maxMarks) num = maxMarks;

    // 1. Highlight selected chip in drawer immediately
    const drawerTr = document.getElementById(`marksDrawerTr_${criterionId}`);
    if (drawerTr) {
        drawerTr.querySelectorAll('.mark-chip').forEach(btn => {
            const m = parseInt(btn.getAttribute('data-mark'), 10);
            btn.classList.toggle('is-selected', m === num);
        });
    }

    // 2. Update value in marks box button
    const valEl = document.getElementById(`marksBoxVal_${criterionId}`);
    if (valEl) valEl.textContent = num;

    const boxBtn = document.getElementById(`marksBoxBtn_${criterionId}`);
    if (boxBtn) boxBtn.classList.toggle('is-scored', num > 0);

    // 3. Update currentProjectCriteria & recalculate total
    const item = currentProjectCriteria.find(c => c.id === criterionId);
    if (item) item.marks_awarded = num;
    recalculateRubricTotal();

    // 4. Smooth auto-close: after brief 140ms visual feedback, smoothly slide up and close
    setTimeout(() => {
        toggleMarksDrawer(criterionId, false);
    }, 140);

    // 5. Persist to API
    if (!currentProject) return;
    try {
        const res = await fetch('/api/evaluation/update-mark', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                criterion_id: criterionId,
                project_id: currentProject.id,
                marks_awarded: num
            })
        });
        const data = await res.json();
        if (data.success) {
            mobileProjectDetailCache.delete(Number(currentProject.id));
            if (Array.isArray(data.updates)) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            if (data.stage) {
                currentProject.stage = data.stage;
                renderProjectHeader(currentProject);
                renderStepper(data.stage);
            }
            currentProject.total_score = data.total_score;
            if (data.updates) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            recalculateRubricTotal();
        }
    } catch (err) {
        console.error('Error saving mark:', err);
    }
}

/**
 * Backward compatibility helpers
 */
function onMarkSelectChange(criterionId, val, maxMarks) {
    selectMarkChip(criterionId, val, maxMarks);
}

function stepMark(criterionId, delta, maxMarks) {
    const valEl = document.getElementById(`marksBoxVal_${criterionId}`);
    let currentVal = valEl ? (parseInt(valEl.textContent, 10) || 0) : 0;
    let newVal = currentVal + delta;
    if (newVal < 0) newVal = 0;
    if (newVal > maxMarks) newVal = maxMarks;
    selectMarkChip(criterionId, newVal, maxMarks);
}

function onMarkInputLive(criterionId, val, maxMarks) {
    selectMarkChip(criterionId, val, maxMarks);
}

function onMarkInputCommit(criterionId, val, maxMarks) {
    selectMarkChip(criterionId, val, maxMarks);
}

/**
 * Recalculate Rubric Total and update UI
 */
function recalculateRubricTotal() {
    const totalAwarded = currentProjectCriteria.reduce((sum, c) => sum + (Number(c.marks_awarded) || 0), 0);

    const tableTotalEl = document.getElementById('evalTableTotalAwarded');
    if (tableTotalEl) tableTotalEl.textContent = totalAwarded;

    const totalScoreEl = document.getElementById('evaluationTotalScore');
    if (totalScoreEl) totalScoreEl.textContent = `Total: ${totalAwarded} / 50`;

    if (currentProject) {
        currentProject.total_score = totalAwarded;
    }
}

/**
 * Remark Note Handlers with Debounced Auto-Save
 */
let remarkDebounceTimer = null;
let projectNoteDebounceTimer = null;
let reviewRemarkDebounceTimer = null;

const REVIEW_REMARK_TEMPLATES = {
    'PF Presentation': [
        "Meets all incubation criteria with strong market feasibility.",
        "Approved for Project Friday Presentation.",
        "Solid technical implementation, highly innovative and scalable.",
        "Excellent team coordination and clear product roadmap."
    ],
    'Approval For Project Friday Presentation': [
        "Meets all incubation criteria with strong market feasibility.",
        "Approved for Project Friday Presentation.",
        "Solid technical implementation, highly innovative and scalable.",
        "Excellent team coordination and clear product roadmap."
    ],
    'Re - Evaluation': [
        "Methodology and system design require further clarification.",
        "Budget and milestone breakdown need justification before approval.",
        "Literature survey and market gap analysis must be expanded.",
        "Refine technical architecture and re-submit for committee review."
    ],
    'Rejected': [
        "Proposal does not align with university incubation domain criteria.",
        "Insufficient technical depth and unclear feasibility.",
        "High risk profile without adequate mitigation plan.",
        "Application rejected after committee evaluation."
    ],
    'Recommended for Approval': [
        "Meets all incubation criteria with strong market feasibility."
    ],
    'Needs Revision': [
        "Refine technical architecture and re-submit for committee review."
    ],
    'Not Approved': [
        "Application rejected after committee evaluation."
    ]
};

function populateReviewRemarkTemplates(decision) {
    const select = document.getElementById('reviewRemarkTemplateSelect');
    if (!select) return;

    select.innerHTML = '<option value="" disabled selected>⚡ Select quick remark template...</option>';
    const templates = REVIEW_REMARK_TEMPLATES[decision] || REVIEW_REMARK_TEMPLATES['Approval For Project Friday Presentation'];
    templates.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        select.appendChild(opt);
    });
}

function updateDecisionBadgeUI(decision) {
    const tag = document.getElementById('selectedDecisionTag');
    if (!tag) return;
    if (!decision) {
        tag.textContent = '';
        tag.style.display = 'none';
        tag.className = 'selected-decision-tag';
        return;
    }
    tag.style.display = 'inline-block';
    tag.textContent = decision;
    tag.className = 'selected-decision-tag';
    if (decision === 'PF Presentation' || decision === 'Approval For Project Friday Presentation' || decision === 'Recommended for Approval') {
        tag.classList.add('tag-approved');
    } else if (decision === 'Re - Evaluation' || decision === 'Needs Revision') {
        tag.classList.add('tag-revision');
    } else if (decision === 'Rejected' || decision === 'Not Approved') {
        tag.classList.add('tag-rejected');
    }
}

function toggleReviewRemarkDropdown(forceState) {
    const bar = document.getElementById('reviewRemarkToggleBar');
    const content = document.getElementById('reviewRemarkDropdownContent');
    if (!bar || !content) return;

    const isOpen = (forceState !== undefined) ? forceState : !content.classList.contains('is-open');
    bar.classList.toggle('is-open', isOpen);
    content.classList.toggle('is-open', isOpen);
}

function openReviewRemarkDropdown(state = true) {
    toggleReviewRemarkDropdown(state);
}

function applyReviewRemarkTemplate(val) {
    if (!val) return;
    const input = document.getElementById('reviewRemarkNoteInput');
    if (input) {
        input.value = val;
        saveReviewRemarks(val);
    }
}

function saveProjectNoteDebounced(val) {
    clearTimeout(projectNoteDebounceTimer);
    projectNoteDebounceTimer = setTimeout(() => {
        saveProjectNote(val);
    }, 400);
}

async function saveProjectNote(val) {
    if (!currentProject) return;
    currentProject.project_note = val;
    currentProject.evaluation_remarks = val;

    try {
        const res = await fetch('/api/evaluation/remarks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                project_id: currentProject.id,
                remarks: val,
                project_note: val
            })
        });
        const data = await res.json();
        if (data.success) {
            mobileProjectDetailCache.delete(Number(currentProject.id));
            if (Array.isArray(data.updates)) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            if (data.stage) {
                currentProject.stage = data.stage;
                renderProjectHeader(currentProject);
                renderStepper(data.stage);
            }
            if (data.updates) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            const badge = document.getElementById('projectNoteSaveBadge') || document.getElementById('remarkSaveBadge');
            if (badge) {
                badge.style.display = 'inline-block';
                setTimeout(() => {
                    badge.style.display = 'none';
                }, 2000);
            }
        }
    } catch (err) {
        console.error('Error saving project note:', err);
    }
}

function saveReviewRemarksDebounced(val) {
    clearTimeout(reviewRemarkDebounceTimer);
    reviewRemarkDebounceTimer = setTimeout(() => {
        saveReviewRemarks(val);
    }, 400);
}

async function saveReviewRemarks(val) {
    if (!currentProject) return;
    currentProject.review_remarks = val;

    try {
        const res = await fetch('/api/evaluation/decision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                project_id: currentProject.id,
                decision: currentProject.review_decision || 'Recommended for Approval',
                remarks: val,
                review_remarks: val
            })
        });
        const data = await res.json();
        if (data.success) {
            mobileProjectDetailCache.delete(Number(currentProject.id));
            if (Array.isArray(data.updates)) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            if (data.stage) {
                currentProject.stage = data.stage;
                renderProjectHeader(currentProject);
                renderStepper(data.stage);
            }
            if (data.updates) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
        }
    } catch (err) {
        console.error('Error saving review remarks:', err);
    }
}

async function handleManualSaveReviewRemarks() {
    const input = document.getElementById('reviewRemarkNoteInput');
    const val = input ? input.value : '';
    const btn = document.getElementById('saveReviewRemarkBtn');
    const notice = document.getElementById('reviewRemarkSaveNotice');

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span style="display: inline-flex; align-items: center; gap: 6px;">Saving...</span>`;
    }

    await saveReviewRemarks(val);

    if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Saved</span>`;
        setTimeout(() => {
            btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Save</span>`;
        }, 2000);
    }

    if (notice) {
        notice.style.display = 'inline-block';
        setTimeout(() => {
            notice.style.display = 'none';
        }, 2500);
    }
}

// Backward compatibility aliases
function saveEvaluationRemarksDebounced(val) { saveProjectNoteDebounced(val); }
async function saveEvaluationRemarks(val) { return saveProjectNote(val); }

/**
 * Toggle Evaluation Criterion Checkbox (Fallback)
 */
async function toggleCriterion(criterionId, projectId) {
    try {
        const res = await fetch('/api/evaluation/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ criterion_id: criterionId, project_id: projectId })
        });
        const data = await res.json();

        if (data.success) {
            const item = currentProjectCriteria.find(c => c.id === criterionId);
            if (item) item.is_checked = data.is_checked;

            if (currentProject) {
                currentProject.total_score = data.total_score;
            }

            renderEvaluationTab(currentProject, currentProjectCriteria);
        }
    } catch (err) {
        console.error('Error toggling criterion:', err);
    }
}

/**
 * Select Review Decision (Drops down Remark Note automatically)
 */
async function selectReviewDecision(decision) {
    if (!currentProject) return;

    currentProject.review_decision = decision;

    // Highlight selected option
    document.querySelectorAll('.decision-option-label').forEach(label => {
        if (label.getAttribute('data-decision') === decision) {
            label.classList.add('selected');
        } else {
            label.classList.remove('selected');
        }
    });

    // Reveal Dropdown Remark Note Section with smooth expansion
    const dropdownSection = document.getElementById('reviewRemarkDropdownSection');
    if (dropdownSection) {
        dropdownSection.classList.add('is-visible');
    }

    // Update Decision Tag & Badge
    updateDecisionBadgeUI(decision);

    // Populate Decision-Specific Remark Note Templates
    populateReviewRemarkTemplates(decision);

    // Ensure template select down arrow is initialized
    if (typeof initCustomSelectArrows === 'function') {
        initCustomSelectArrows();
    }

    // Dropdown Remark Note: Expand smoothly upon review selection
    openReviewRemarkDropdown(true);

    const currentRemarks = document.getElementById('reviewRemarkNoteInput') ? document.getElementById('reviewRemarkNoteInput').value : (currentProject.review_remarks || '');

    try {
        const res = await fetch('/api/evaluation/decision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                project_id: currentProject.id,
                decision: decision,
                remarks: currentRemarks,
                review_remarks: currentRemarks
            })
        });
        const data = await res.json();
        if (data.success) {
            mobileProjectDetailCache.delete(Number(currentProject.id));
            if (Array.isArray(data.updates)) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            if (data.stage) {
                currentProject.stage = data.stage;
                renderProjectHeader(currentProject);
                renderStepper(data.stage);
            }
            currentProject.review_decision = decision;
            if (data.updates) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            const badge = document.getElementById('reviewRemarkSaveBadge');
            if (badge) {
                badge.style.display = 'inline-block';
                setTimeout(() => {
                    badge.style.display = 'none';
                }, 2000);
            }
        }
    } catch (err) {
        console.error('Error setting decision:', err);
    }
}

/**
 * Smart Resolver for Timeline Node Icons and Colors based on the 7-Step Incubation Flow
 * 1. Class teacher forms groups (Users, Blue)
 * 2. Students choose their guide (Mentor/Cap, Purple)
 * 3. Project presented to guide / Shifted to core PF team (Forward/Screen, Teal)
 * 4. Panel evaluates and gives marks (Award/Star, Blue / Review Decision: Green check / Amber rework / Red cross)
 * 5. Improvements and corrections / Feedback and rework (Refresh/Tools, Amber)
 * 6. Presentation to Founder Sir / Suggestions (Crown/Star, Indigo)
 * 7. Suitable for incubation / Referred to Incubation team (Rocket, Green)
 */
function resolveTimelineNodeMeta(u) {
    const title = (u.title || '').trim();
    const tLower = title.toLowerCase();
    const desc = (u.description || '').trim();
    const dLower = desc.toLowerCase();
    const rawIcon = (u.icon_type || '').toLowerCase();
    const rawColor = (u.color || '').toLowerCase();

    // 1. Review Decision logic: Always color-code & icon-code decisions accurately
    if (tLower.includes('review decision') || dLower.includes('review decision') || tLower.includes('decision:')) {
        // Check "Not Approved" first because "not approved" contains the string "approved"
        if (dLower.includes('not approved') || tLower.includes('not approved') || dLower.includes('rejected')) {
            return {
                icon: ICONS.cross,
                colorClass: 'red',
                badgeText: '',
                badgeColor: 'red'
            };
        }
        if (dLower.includes('needs revision') || tLower.includes('needs revision') || dLower.includes('revision') || dLower.includes('rework') || dLower.includes('feedback')) {
            return {
                icon: ICONS.refresh,
                colorClass: 'amber',
                badgeText: '',
                badgeColor: 'amber'
            };
        }
        if (dLower.includes('recommended') || dLower.includes('approved') || tLower.includes('approved')) {
            return {
                icon: ICONS.check,
                colorClass: 'green',
                badgeText: 'Approved',
                badgeColor: 'green'
            };
        }
    }

    // 2. Step 7: Suitable for incubation / Pre-incubation / Post-incubation
    if (tLower.includes('step 7') || tLower.includes('suitable for incubation') || dLower.includes('pre-incubation') || dLower.includes('post-incubation') || tLower.includes('referred to incubation') || dLower.includes('suitable for incubation') || rawIcon === 'rocket') {
        return {
            icon: ICONS.rocket,
            colorClass: 'green',
            badgeText: 'Step 7 • Incubation Track',
            badgeColor: 'green'
        };
    }

    // 3. Step 6: Presentation to Founder Sir Shri Sunil Rane Sir
    if (tLower.includes('step 6') || tLower.includes('founder') || dLower.includes('founder') || tLower.includes('sunil rane') || rawIcon === 'crown') {
        return {
            icon: ICONS.crown,
            colorClass: 'indigo',
            badgeText: 'Step 6 • Founder Review',
            badgeColor: 'indigo'
        };
    }

    // 4. Step 5: Improvements and corrections / Feedback and rework
    if (tLower.includes('step 5') || tLower.includes('improvement') || tLower.includes('correction') || tLower.includes('feedback and rework') || dLower.includes('rework') || dLower.includes('corrections') || rawIcon === 'refresh') {
        return {
            icon: ICONS.refresh,
            colorClass: 'amber',
            badgeText: 'Step 5 • Corrections',
            badgeColor: 'amber'
        };
    }

    // 5. Step 4: Panel evaluates and gives marks
    if (tLower.includes('step 4') || tLower.includes('panel evaluate') || tLower.includes('marks awarded') || tLower.includes('evaluates and gives marks') || dLower.includes('panel evaluated') || rawIcon === 'award') {
        return {
            icon: ICONS.award,
            colorClass: 'blue',
            badgeText: 'Step 4 • Panel Evaluation',
            badgeColor: 'blue'
        };
    }

    // 6. Step 3: Project presented to guide / Shifted to core PF team (Check before Step 2)
    if (tLower.includes('step 3') || tLower.includes('core pf') || tLower.includes('shifted to') || dLower.includes('shifted to core pf') || tLower.includes('presented to guide') || rawIcon === 'forward') {
        return {
            icon: ICONS.forward,
            colorClass: 'teal',
            badgeText: 'Step 3 • Core PF Team',
            badgeColor: 'teal'
        };
    }

    // 7. Step 2: Students choose guide / Mentor assigned
    if (tLower.includes('step 2') || tLower.includes('choose guide') || tLower.includes('mentor') || dLower.includes('mentor assigned') || dLower.includes('faculty guide') || rawIcon === 'mentor' || rawIcon === 'cap') {
        return {
            icon: ICONS.mentor,
            colorClass: 'purple',
            badgeText: 'Step 2 • Guide Chosen',
            badgeColor: 'purple'
        };
    }

    // 8. Step 1: Class teacher forms groups (Prof. Aishwarya Shinde)
    if (tLower.includes('step 1') || tLower.includes('class teacher') || tLower.includes('forms groups') || tLower.includes('aishwarya') || tLower.includes('group') || tLower.includes('team formed') || tLower.includes('team member') || rawIcon === 'users') {
        return {
            icon: ICONS.users,
            colorClass: 'blue',
            badgeText: 'Step 1 • Groups Formed',
            badgeColor: 'blue'
        };
    }

    // 9. Stage progressions
    if (tLower.includes('stage changed to presentation') || rawIcon === 'screen') {
        return {
            icon: ICONS.screen,
            colorClass: 'purple',
            badgeText: 'Presentation Stage',
            badgeColor: 'purple'
        };
    }
    if (tLower.includes('stage changed to approved') || tLower.includes('stage changed to approval')) {
        return {
            icon: ICONS.check,
            colorClass: 'green',
            badgeText: 'Approved',
            badgeColor: 'green'
        };
    }
    if (tLower.includes('stage changed to development')) {
        return {
            icon: ICONS.document,
            colorClass: 'sky',
            badgeText: 'Development',
            badgeColor: 'blue'
        };
    }

    // 10. Direct icon / color fallback
    let iconSvg = ICONS[rawIcon] || ICONS.document;
    let colorClass = rawColor || 'blue';
    return {
        icon: iconSvg,
        colorClass: colorClass,
        badgeText: null,
        badgeColor: null
    };
}

/**
 * Maps an update or review decision to the institutional incubation flowchart (Image 4)
 * Flowchart steps:
 * 1. Class teacher forms groups
 * 2. Students choose their guide according to interest
 * 3. Project presented to guide • Shifted to core PF team
 * 4. Panel evaluates and gives marks -> Topic selected?
 *    - Yes -> Phase 5: Improvements and corrections
 *    - No  -> Feedback and rework (back to Phase 3)
 * 5. Improvements and corrections
 * 6. Presentation to Founder Sir -> Suitable for incubation?
 *    - No  -> Founder's suggestions (back to Phase 5)
 *    - Yes -> Phase 7: Referred to Incubation team
 * 7. Referred to Incubation team (Pre-incubation -> Post-incubation)
 */
function resolvePhaseShiftMeta(u) {
    const title = (u.title || '').trim().toLowerCase();
    const desc = (u.description || '').trim().toLowerCase();

    // 1. Panel Evaluation & Topic Selection Decision (Box 4 in Image 4)
    if (title.includes('review decision') || desc.includes('review decision') || title.includes('decision:')) {
        // Topic selected? -> No (Needs Revision / Feedback & rework)
        if (desc.includes('needs revision') || title.includes('needs revision') || desc.includes('revision') || desc.includes('rework') || desc.includes('feedback')) {
            return {
                phaseText: 'Shifted to Feedback & Rework (Guide Review)',
                colorClass: 'amber'
            };
        }
        // Topic selected? -> No (Not Approved / Rejected)
        if (desc.includes('not approved') || title.includes('not approved') || desc.includes('rejected')) {
            return {
                phaseText: 'Shifted to Feedback & Rework (Topic Not Selected)',
                colorClass: 'red'
            };
        }
        // Topic selected? -> Yes (Recommended for Approval / Approved) -> Shifted to Phase 5: Improvements and corrections
        if (desc.includes('recommended') || desc.includes('approved') || title.includes('approved')) {
            return {
                phaseText: 'Shifted to Phase 5: Improvements and corrections',
                colorClass: 'green'
            };
        }
    }

    // 2. Step 6: Presentation to Founder Sir (Shri Sunil Rane Sir)
    if (title.includes('presentation to founder') || desc.includes('presentation to founder') || title.includes('stage changed to presentation') || title.includes('pitch session') || desc.includes('founder sir') || title.includes('founder')) {
        if (desc.includes('suggestion') || desc.includes('rework') || desc.includes('not suitable')) {
            return {
                phaseText: "Shifted to Phase 5: Improvements and corrections (Founder's suggestions)",
                colorClass: 'amber'
            };
        }
        return {
            phaseText: 'Shifted to Phase 6: Presentation to Founder Sir',
            colorClass: 'purple'
        };
    }

    // 3. Step 7: Suitable for incubation -> Referred to Incubation team
    if (title.includes('incubation') || desc.includes('incubation team') || title.includes('referred to incubation') || title.includes('stage changed to approved') || desc.includes('suitable for incubation') || desc.includes('pre-incubation') || desc.includes('post-incubation')) {
        return {
            phaseText: 'Shifted to Phase 7: Referred to Incubation team',
            colorClass: 'emerald'
        };
    }

    // 4. Step 5: Improvements and corrections
    if (title.includes('improvements') || desc.includes('improvements and corrections') || title.includes('corrections') || title.includes('stage changed to development')) {
        return {
            phaseText: 'Shifted to Phase 5: Improvements and corrections',
            colorClass: 'green'
        };
    }

    // 5. Step 4: Panel evaluates and gives marks
    if (title.includes('panel evaluate') || desc.includes('panel evaluate') || title.includes('marks awarded') || title.includes('stage changed to in review') || desc.includes('committee screening')) {
        return {
            phaseText: 'Shifted to Phase 4: Panel evaluates and gives marks',
            colorClass: 'sky'
        };
    }

    // 6. Step 3: Project presented to guide -> Shifted to core PF team
    if (title.includes('presented to guide') || desc.includes('presented to guide') || title.includes('core pf') || desc.includes('shifted to core pf') || desc.includes('core pf team')) {
        return {
            phaseText: 'Shifted to Phase 3: Project presented to guide • Shifted to core PF team',
            colorClass: 'teal'
        };
    }

    // 7. Step 2: Students choose their guide according to interest
    if (title.includes('mentor') || desc.includes('mentor assigned') || desc.includes('choose guide') || title.includes('guide chosen') || desc.includes('faculty guide')) {
        return {
            phaseText: 'Shifted to Phase 2: Students choose their guide according to interest',
            colorClass: 'purple'
        };
    }

    // 8. Step 1: Class teacher forms groups / Proposal registered
    if (title.includes('registration') || desc.includes('registration') || title.includes('application submitted') || desc.includes('application received') || title.includes('team member added') || title.includes('forms groups')) {
        return {
            phaseText: 'Phase 1: Class teacher forms groups • Proposal Registered',
            colorClass: 'blue'
        };
    }

    return null;
}

/**
 * Toggle Timeline Marks Breakdown Dropdown Drawer
 */
function toggleTimelineMarksBreakdown(updateId) {
    const drawer = document.getElementById(`timelineMarksDrawer_${updateId}`);
    const chevron = document.getElementById(`timelineMarksChevron_${updateId}`);
    if (!drawer) return;
    const isHidden = (drawer.style.display === 'none' || !drawer.style.display);
    drawer.style.display = isHidden ? 'block' : 'none';
    if (chevron) {
        chevron.classList.toggle('is-open', isHidden);
    }
}

/**
 * Render Updates Tab
 */
let mobileUpdatesSubTab = 'project';

window.switchMobileUpdatesSubTab = function (sub) {
    mobileUpdatesSubTab = sub === 'funding' ? 'funding' : 'project';
    const btnP = document.getElementById('mobileUpdatesSubBtnProject');
    const btnF = document.getElementById('mobileUpdatesSubBtnFunding');
    if (btnP) btnP.classList.toggle('active', mobileUpdatesSubTab === 'project');
    if (btnF) btnF.classList.toggle('active', mobileUpdatesSubTab === 'funding');
    renderUpdatesTab(currentProjectUpdates);
};

window.refreshActiveProjectFunding = async function (projectId) {
    if (currentProject && Number(currentProject.id) === Number(projectId)) {
        await openProjectDetails(projectId, 'tab-funding');
    }
};

function renderMobileFundingTab(project) {
    const container = document.getElementById('mobileFundingTimelineContainer');
    if (!container || !project) return;
    const grants = Array.isArray(project.funding_grants) ? project.funding_grants : [];
    const summary = project.funding_summary || {};
    const totalApproved = Number(summary.total_approved || project.funding_amount || 0);
    const totalDisbursed = Number(summary.total_disbursed || 0);
    const remaining = Math.max(0, totalApproved - totalDisbursed);

    const elAppr = document.getElementById('mobileFundingSummaryApproved');
    const elDisb = document.getElementById('mobileFundingSummaryDisbursed');
    const elRem = document.getElementById('mobileFundingSummaryRemaining');
    if (elAppr) elAppr.textContent = `₹${totalApproved.toLocaleString('en-IN')}`;
    if (elDisb) elDisb.textContent = `₹${totalDisbursed.toLocaleString('en-IN')}`;
    if (elRem) elRem.textContent = `₹${remaining.toLocaleString('en-IN')}`;

    if (grants.length === 0) {
        container.innerHTML = '<div class="timeline-empty" style="text-align:center;padding:28px 14px;color:#64748B;font-size:13px;">No funding entries recorded yet. Tap <strong>+ Add</strong> to log funding.</div>';
        return;
    }

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const badgeColors = {
        'Funding Received': 'badge-blue',
        'Funding Approved': 'badge-emerald',
        'Funding Disbursed': 'badge-amber',
        'Funding Rejected': 'badge-rose',
    };
    const dotColors = {
        'Funding Received': 'dot-blue',
        'Funding Approved': 'dot-emerald',
        'Funding Disbursed': 'dot-amber',
        'Funding Rejected': 'dot-rose',
    };

    container.innerHTML = grants.map(g => {
        const st = g.disbursement_status || 'Funding Approved';
        const amt = Number(g.grant_amount || 0);
        const title = g.title || g.tranche_phase || 'Funding Log';
        const desc = g.description || g.remarks || '';
        const dateStr = g.created_at ? new Date(g.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent';
        const invoiceHref = g.invoice_data ? `data:${g.invoice_mime || 'application/octet-stream'};base64,${g.invoice_data}` : '';

        return `
            <div class="timeline-item">
                <div class="timeline-dot-col"><div class="timeline-dot ${dotColors[st] || 'dot-blue'}"></div><div class="timeline-line"></div></div>
                <div class="timeline-card">
                    <div class="timeline-card-header" style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <span class="timeline-title">${esc(title)}</span>
                        <span class="timeline-badge ${badgeColors[st] || 'badge-blue'}">${esc(st)}</span>
                    </div>
                    <div style="font-size:14.5px;font-weight:800;color:#0F172A;margin:4px 0;">₹${amt.toLocaleString('en-IN')}</div>
                    ${desc ? `<p class="timeline-desc" style="margin:0 0 6px;">${esc(desc)}</p>` : ''}
                    ${(g.vendor_name || g.transaction_id || g.purchase_url || invoiceHref) ? `
                        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px 10px;margin-top:6px;font-size:12px;color:#334155;display:flex;flex-direction:column;gap:4px;">
                            ${g.vendor_name ? `<div><strong>Vendor / Platform:</strong> ${esc(g.vendor_name)}</div>` : ''}
                            ${g.transaction_id ? `<div><strong>Transaction ID:</strong> ${esc(g.transaction_id)}</div>` : ''}
                            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;">
                                ${g.purchase_url ? `<a href="${esc(g.purchase_url)}" target="_blank" rel="noopener noreferrer" style="color:#7B1113;font-weight:700;text-decoration:underline;">View Purchase Link &nearr;</a>` : ''}
                                ${invoiceHref ? `<a href="${invoiceHref}" download="${esc(g.invoice_name || 'invoice')}" style="color:#0369A1;font-weight:700;text-decoration:underline;">Download Invoice</a>` : ''}
                            </div>
                        </div>
                    ` : ''}
                    <div class="timeline-meta" style="margin-top:6px;">${esc(dateStr)}</div>
                </div>
            </div>
        `;
    }).join('');
}

function renderUpdatesTab(updates) {
    const container = document.getElementById('updatesTimelineContainer');
    if (!container) return;

    let list = Array.isArray(updates) ? [...updates] : [];

    // Synthesize live evaluation card if current project has scored criteria or evaluation decision/note but no update yet
    const hasEvalUpdate = list.some(u => (u.type === 'Evaluation') || (u.criteria_breakdown && u.criteria_breakdown.length > 0));
    if (!hasEvalUpdate && currentProject && (
        (currentProjectCriteria && currentProjectCriteria.some(c => Number(c.marks_awarded) > 0)) ||
        (currentProject.total_score && currentProject.total_score > 0) ||
        currentProject.review_decision ||
        currentProject.project_note ||
        currentProject.review_remarks
    )) {
        const totalMarks = currentProjectCriteria.reduce((sum, c) => sum + (Number(c.marks_awarded) || 0), 0);
        const maxMarks = currentProjectCriteria.reduce((sum, c) => sum + (Number(c.max_marks || c.marks) || 10), 0);
        list.unshift({
            id: 'live_eval_' + currentProject.id,
            project_id: currentProject.id,
            title: 'Panel Evaluation & Marks Awarded',
            description: `Total Evaluation Score: ${totalMarks}/${maxMarks} marks awarded.`,
            author: currentProject.evaluator_name || 'Review Evaluator',
            type: 'Evaluation',
            icon_type: 'award',
            color: 'blue',
            total_marks: totalMarks,
            max_marks: maxMarks,
            criteria_breakdown: currentProjectCriteria,
            decision: currentProject.review_decision || '',
            project_note: currentProject.project_note || currentProject.evaluation_remarks || '',
            review_remarks: currentProject.review_remarks || '',
            created_at_formatted: 'Evaluation Overview',
            created_at: new Date().toISOString()
        });
    }

    let filtered = list;
    if (activeUpdateFilter && activeUpdateFilter !== 'All') {
        filtered = filtered.filter(u => {
            if ((u.type || '') === activeUpdateFilter) return true;
            if (activeUpdateFilter === 'Approvals' && (u.type === 'Evaluation' || (u.title || '').toLowerCase().includes('evaluation'))) return true;
            return false;
        });
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 24px; color: #94a3b8; font-size: 13px;">
                No updates registered yet.
            </div>
        `;
        return;
    }

    let html = '';
    let lastPhaseText = null;

    filtered.forEach(u => {
        const meta = resolveTimelineNodeMeta(u);
        const phaseShift = resolvePhaseShiftMeta(u);
        const badgeHtml = meta.badgeText ? `<span class="timeline-badge ${meta.badgeColor}">${escapeHtml(meta.badgeText)}</span>` : '';

        // WhatsApp-style: Compact phase transition pill matching existing app color combinations
        let phasePillHtml = '';
        if (phaseShift && phaseShift.phaseText && phaseShift.phaseText !== lastPhaseText) {
            const colorCls = phaseShift.colorClass || 'gray';
            phasePillHtml = `
                <div class="timeline-phase-pill-container">
                    <div class="timeline-phase-pill ${colorCls}">
                        <span class="timeline-phase-dot"></span>
                        <span>${escapeHtml(phaseShift.phaseText)}</span>
                    </div>
                </div>
            `;
            lastPhaseText = phaseShift.phaseText;
        }

        // Check if this update has evaluation marks
        const isEvalNode = (u.type === 'Evaluation') ||
                           (u.criteria_breakdown && u.criteria_breakdown.length > 0) ||
                           (u.total_marks !== undefined && u.type !== 'Approvals');

        let cardContentHtml = '';

        if (isEvalNode) {
            const criteriaList = (u.criteria_breakdown && u.criteria_breakdown.length > 0) 
                ? u.criteria_breakdown 
                : (currentProjectCriteria && currentProjectCriteria.length ? currentProjectCriteria : []);

            const totalScore = (u.total_marks !== undefined) 
                ? u.total_marks 
                : criteriaList.reduce((sum, c) => sum + (Number(c.marks_awarded) || 0), 0);

            const maxScore = (u.max_marks !== undefined) 
                ? u.max_marks 
                : criteriaList.reduce((sum, c) => sum + (Number(c.max_marks || c.marks) || 10), 0);

            const decision = u.decision || (currentProject ? currentProject.review_decision : '');
            const projectNote = u.project_note || (currentProject ? (currentProject.project_note || currentProject.evaluation_remarks) : '');
            const reviewRemarks = u.review_remarks || (currentProject ? currentProject.review_remarks : '');
            const evaluator = u.author || 'Review Evaluator';

            // Decision Tag Styling
            let tagCls = 'timeline-eval-decision-tag';
            const decLower = (decision || '').toLowerCase();
            if (decLower.includes('not approved') || decLower.includes('rejected') || decLower.includes('reject')) {
                tagCls += ' rejected';
            } else if (decLower.includes('revision') || decLower.includes('rework') || decLower.includes('feedback')) {
                tagCls += ' revision';
            } else if (decLower.includes('approval') || decLower.includes('approved') || decLower.includes('recommend')) {
                tagCls += ' approved';
            }

            // Clickable Total Marks Pill with Dropdown Trigger (Ribbon icon removed as requested)
            const marksPillHtml = `
                <div class="timeline-eval-marks-pill" onclick="toggleTimelineMarksBreakdown('${u.id}')" title="Click to view rubric criteria breakdown">
                    <div class="timeline-eval-marks-left">
                        <span>Total Marks: <strong>${totalScore} / ${maxScore}</strong></span>
                    </div>
                    <div class="timeline-eval-marks-right">
                        <span class="timeline-eval-hint">Breakdown</span>
                        <svg id="timelineMarksChevron_${u.id}" class="timeline-eval-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </div>
                </div>
            `;

            // Expandable Criteria Dropdown
            let criteriaRowsHtml = '';
            if (criteriaList && criteriaList.length > 0) {
                criteriaList.forEach((c, idx) => {
                    const cName = c.name || c.criterion_name || `Criterion ${idx + 1}`;
                    const cAwarded = Number(c.marks_awarded) || 0;
                    const cMax = Number(c.max_marks || c.marks) || 10;
                    criteriaRowsHtml += `
                        <div class="timeline-marks-item">
                            <div class="timeline-marks-item-name">
                                <span style="color: #94A3B8; font-weight: 600; margin-right: 4px;">${idx + 1}.</span>
                                <span>${escapeHtml(cName)}</span>
                            </div>
                            <div class="timeline-marks-item-score ${cAwarded > 0 ? 'is-scored' : ''}">
                                ${cAwarded} / ${cMax}
                            </div>
                        </div>
                    `;
                });
            } else {
                criteriaRowsHtml = `<div style="padding: 8px 10px; font-size: 11.5px; color: #94A3B8; text-align: center;">No criteria evaluated.</div>`;
            }

            const dropdownHtml = `
                <div id="timelineMarksDrawer_${u.id}" class="timeline-marks-dropdown" style="display: none;">
                    <div class="timeline-marks-dropdown-card">
                        <div class="timeline-marks-dropdown-header">
                            <span>Rubric Criteria Breakdown</span>
                            <span class="timeline-allotted-by">Allotted by <strong>${escapeHtml(evaluator)}</strong></span>
                        </div>
                        <div class="timeline-marks-dropdown-list">
                            ${criteriaRowsHtml}
                        </div>
                        <div class="timeline-marks-total-row">
                            <span>Total Evaluation Score</span>
                            <span style="color: #2563EB;">${totalScore} / ${maxScore}</span>
                        </div>
                    </div>
                </div>
            `;

            // Structured Evaluation Details Box: Project Note, Review Decision, Remark Note
            const detailsBoxHtml = `
                <div class="timeline-eval-details-box">
                    <div class="timeline-eval-detail-row">
                        <span class="eval-detail-label">Review Decision:</span>
                        <span class="eval-detail-val">${decision ? `<span class="${tagCls}">${escapeHtml(decision)}</span>` : '<span class="eval-empty-text">Not decided yet</span>'}</span>
                    </div>
                    <div class="timeline-eval-note-item">
                        <span class="eval-note-label">Project Note:</span>
                        <div class="eval-note-text ${!projectNote ? 'eval-empty-text' : ''}">${projectNote ? escapeHtml(projectNote) : 'No project note entered'}</div>
                    </div>
                    <div class="timeline-eval-note-item">
                        <span class="eval-note-label">Remark Note:</span>
                        <div class="eval-note-text ${!reviewRemarks ? 'eval-empty-text' : ''}">${reviewRemarks ? escapeHtml(reviewRemarks) : 'No remark note entered'}</div>
                    </div>
                </div>
            `;

            cardContentHtml = `
                ${marksPillHtml}
                ${dropdownHtml}
                ${detailsBoxHtml}
                <span class="timeline-author">By ${escapeHtml(evaluator)}</span>
            `;
        } else {
            cardContentHtml = `
                <p class="timeline-desc">${escapeHtml(u.description || '')}</p>
                <span class="timeline-author">By ${escapeHtml(u.author || 'Admin')}</span>
            `;
        }

        html += `
            ${phasePillHtml}
            <div class="timeline-node-item">
                <div class="timeline-node-icon ${meta.colorClass}" title="${escapeHtml(meta.badgeText || u.title)}">
                    ${meta.icon}
                </div>
                <div class="timeline-content-card">
                    <div class="timeline-card-top">
                        <h4 class="timeline-title">${escapeHtml(u.title)}${badgeHtml}</h4>
                        <span class="timeline-time">${escapeHtml(u.created_at_formatted || 'Recently')}</span>
                    </div>
                    ${cardContentHtml}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Filter Updates by Type (All, Approvals, Comments, Changes)
 */
function filterUpdates(type, btn) {
    activeUpdateFilter = type;
    document.querySelectorAll('.update-sub-pill').forEach(p => p.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderUpdatesTab(currentProjectUpdates);
}

/**
 * Render Team Tab
 */
let activeSelectedMemberId = null;

function renderTeamTab(team) {
    const listEl = document.getElementById('teamMembersList');
    if (!listEl) return;

    const idCard = document.getElementById('teamTabStudentIdCard');

    if (!team || team.length === 0) {
        listEl.innerHTML = `<div style="text-align: center; padding: 24px; color: #94a3b8; font-size: 13px;">No team members registered yet.</div>`;
        if (idCard) idCard.style.display = 'none';
        activeSelectedMemberId = null;
        return;
    }

    // Hide ID card by default until admin clicks on a student name ("hide this first")
    if (!activeSelectedMemberId || !team.some(m => m.id == activeSelectedMemberId)) {
        activeSelectedMemberId = null;
        if (idCard) idCard.style.display = 'none';
    }

    let html = '';
    team.forEach(m => {
        const initials = m.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
        const colClass = m.avatar_color ? `team-avatar-${m.avatar_color}` : 'team-avatar-blue';
        const isActive = (activeSelectedMemberId && m.id == activeSelectedMemberId);

        let avatarHtml = '';
        if (m.avatar_img) {
            avatarHtml = `<img src="${escapeHtml(m.avatar_img)}" alt="${escapeHtml(m.name)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" /><span style="display:none;" class="team-avatar-fallback">${initials}</span>`;
        } else {
            avatarHtml = `<span>${initials}</span>`;
        }

        html += `
            <div class="team-member-card ${isActive ? 'is-active-member' : ''}" 
                 data-member-id="${m.id}" 
                 onclick="selectTeamMemberForIdCard(${m.id})" 
                 style="cursor: pointer;" 
                 title="Click ${escapeHtml(m.name)} to view ID Card">
                <div class="team-member-info">
                    <div class="team-avatar ${colClass}">${avatarHtml}</div>
                    <div>
                        <div class="team-name">
                            ${escapeHtml(m.name)} 
                            ${m.is_lead ? '<span style="font-size:10px; font-weight:700; background:#FDF2F2; color:#7B1113; padding:2px 7px; border-radius:9999px; margin-left:5px; border:1px solid #FECDD3;">Lead</span>' : ''}
                        </div>
                        <div class="team-role">${escapeHtml(m.role)} • ${escapeHtml(m.department || '')}</div>
                    </div>
                </div>
                ${window._mobileIsLookupOnlyView ? '' : `<button type="button" class="btn-member-action" onclick="event.stopPropagation(); openTeamMemberActionMenu(${m.id}, this, event)" title="Member Options" aria-label="Member Options">•••</button>`}
            </div>
        `;
    });

    listEl.innerHTML = html;

    // Only populate and show if a member was explicitly selected by the admin, otherwise keep hidden
    if (activeSelectedMemberId) {
        selectTeamMemberForIdCard(activeSelectedMemberId, false);
    } else {
        if (idCard) idCard.style.display = 'none';
    }
}

/**
 * Select Team Member and Populate the Student ID Card in the Team Tab
 * Shown only when admin clicks on a student name
 */
function jumpToMobileTeamMember(memberId) {
    if (typeof switchTab === 'function') switchTab('tab-team');
    setTimeout(() => {
        if (typeof selectTeamMemberForIdCard === 'function') selectTeamMemberForIdCard(memberId, true);
    }, 60);
}
window.jumpToMobileTeamMember = jumpToMobileTeamMember;

function selectTeamMemberForIdCard(memberId, shouldScroll = true) {
    const idCard = document.getElementById('teamTabStudentIdCard');
    if (!idCard) return;

    // If clicking the already selected member while ID card is open, toggle collapse it
    if (activeSelectedMemberId == memberId && idCard.style.display !== 'none' && shouldScroll) {
        idCard.style.display = 'none';
        activeSelectedMemberId = null;
        document.querySelectorAll('.team-member-card').forEach(card => {
            card.classList.remove('is-active-member');
        });
        return;
    }

    activeSelectedMemberId = memberId;
    idCard.style.display = 'block';

    // Update active highlight on roster cards
    document.querySelectorAll('.team-member-card').forEach(card => {
        const id = card.getAttribute('data-member-id');
        card.classList.toggle('is-active-member', id == memberId);
    });

    let m = null;
    if (currentProjectTeam && currentProjectTeam.length > 0) {
        m = currentProjectTeam.find(item => item.id == memberId);
    }

    if (!m) {
        const name = currentProject ? currentProject.lead_name : 'Aarav Deshmukh';
        const dept = currentProject ? currentProject.department : 'B.E. (IT)';
        m = {
            id: memberId || 1,
            name: name,
            role: 'Project Lead',
            department: dept,
            is_lead: 1,
            avatar_img: '/assets/images/students/student-1.jpg',
            avatar_color: 'blue',
            roll_number: '2021-IT-017',
            student_id: 'STU-2024-8123',
            academic_year: '4th Year (Sem 8)',
            academic_rank: 'Rank #2 (Top 5%)',
            cgpa: '9.26 / 10.0',
            area_of_interest: 'IoT, Software',
            projects_done: '5 Incubation Projects',
            phone: '+91 98234 56789',
            email: 'student@iibc.ac.in'
        };
    }

    // Populate ID Card in Team Tab
    const avatarEl = document.getElementById('idCardAvatar');
    if (avatarEl) {
        const initials = m.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
        if (m.avatar_img) {
            avatarEl.innerHTML = `<img src="${escapeHtml(m.avatar_img)}" alt="${escapeHtml(m.name)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" /><span style="display:none;">${initials}</span>`;
            avatarEl.className = `id-card-avatar team-avatar-${m.avatar_color || 'blue'}`;
        } else {
            avatarEl.innerHTML = `<span>${initials}</span>`;
            avatarEl.className = `id-card-avatar team-avatar-${m.avatar_color || 'blue'}`;
        }
    }

    const nameEl = document.getElementById('idCardName');
    if (nameEl) nameEl.textContent = m.name;

    const roleBadge = document.getElementById('idCardRoleBadge');
    if (roleBadge) {
        roleBadge.textContent = m.is_lead ? 'Project Lead' : (m.role || 'Member');
        roleBadge.className = `id-card-role-pill ${m.is_lead ? 'lead' : 'member'}`;
    }

    const deptBadge = document.getElementById('idCardDeptBadge');
    if (deptBadge) {
        deptBadge.textContent = m.department || 'B.E. (IT)';
        deptBadge.className = 'id-card-role-pill dept';
    }

    const classEl = document.getElementById('idCardClass');
    if (classEl) classEl.textContent = m.class || (m.department ? `Final Year ${m.department}` : 'Final Year B.E.');

    const rollEl = document.getElementById('idCardRollNumber');
    if (rollEl) rollEl.textContent = m.roll_number || '2021-IT-017';

    const deptEl = document.getElementById('idCardDepartment');
    if (deptEl) deptEl.textContent = m.department || 'B.E. (IT)';

    const batchEl = document.getElementById('idCardBatch');
    if (batchEl) {
        if (m.batch) {
            batchEl.textContent = m.batch;
        } else {
            const rollMatch = (m.roll_number || '').match(/^(\d{4})/);
            const startYear = rollMatch ? parseInt(rollMatch[1], 10) : 2021;
            batchEl.textContent = `${startYear}-${startYear + 4}`;
        }
    }

    const yearEl = document.getElementById('idCardYear');
    if (yearEl) {
        let y = m.academic_year || '4th Year • Sem 8';
        yearEl.textContent = y;
    }

    const ongoingTextEl = document.getElementById('idCardOngoingProjectsText');
    const projList = Array.isArray(m.projects_list) && m.projects_list.length > 0
        ? m.projects_list
        : (currentProject ? [{ id: currentProject.id, title: currentProject.title }] : []);
    if (ongoingTextEl) {
        ongoingTextEl.textContent = projList.map((p) => p.title || 'Project').join(' → ') || '--';
    }

    const rankEl = document.getElementById('idCardRanking');
    if (rankEl) {
        let rankStr = m.academic_rank || 'Rank #2 (Top 5%)';
        if (rankStr.includes('Department')) {
            rankStr = rankStr.replace('in Department ', '');
        }
        rankEl.textContent = rankStr;
    }

    const cgpaEl = document.getElementById('idCardCgpa');
    if (cgpaEl) cgpaEl.textContent = m.cgpa || '9.26 / 10.0';

    const projEl = document.getElementById('idCardProjectsDone');
    if (projEl) {
        let p = m.projects_done || '4 Incubation Projects';
        p = p.replace('& Research ', '')
            .replace('Enterprise & ', '')
            .replace('Backend & Cloud ', '')
            .replace('Production UI Design ', '')
            .replace('Software Architecture, ', '')
            .replace('Deployments', 'Projects');
        projEl.textContent = p;
    }

    // Parse and render 1 or 2 Domains (IoT, Software etc)
    const domainsContainer = document.getElementById('idCardDomainsList');
    if (domainsContainer) {
        const rawDomains = m.area_of_interest || 'IoT, Software';
        const domainItems = rawDomains.split(',').map(d => d.trim()).filter(Boolean);
        domainsContainer.innerHTML = domainItems.map(d => {
            const dLower = d.toLowerCase();
            let cls = 'id-domain-pill';
            if (dLower.includes('iot')) cls += ' iot';
            else if (dLower.includes('hardware') || dLower.includes('robot')) cls += ' hardware';
            return `<span class="${cls}">${escapeHtml(d)}</span>`;
        }).join('');
    }

    const barcodeNum = document.getElementById('idCardBarcodeNum');
    if (barcodeNum) {
        barcodeNum.textContent = `IIBC-${m.student_id || 'STU-8123'}-AUTH`;
    }

    // Quick Action Links
    const cleanPhone = (m.phone || '').replace(/[^0-9+]/g, '') || '+919823456789';
    const cleanWa = cleanPhone.replace(/[^0-9]/g, '');

    const isStudentRole = (window.CURRENT_USER?.role || '').toLowerCase().trim() === 'student';

    const phoneBtn = document.getElementById('idCardPhoneBtn');
    if (phoneBtn) { phoneBtn.href = `tel:${cleanPhone}`; phoneBtn.style.display = isStudentRole ? 'none' : 'inline-flex'; }

    const waBtn = document.getElementById('idCardWaBtn');
    if (waBtn) { waBtn.href = `https://wa.me/${cleanWa}?text=${encodeURIComponent('Hi ' + m.name + ', regarding your incubation project ' + (currentProject ? currentProject.title : ''))}`; waBtn.style.display = isStudentRole ? 'none' : 'inline-flex'; }

    const emailBtn = document.getElementById('idCardEmailBtn');
    if (emailBtn) { emailBtn.href = `mailto:${m.email || 'student@iibc.ac.in'}?subject=${encodeURIComponent('IIBC Incubation - ' + (currentProject ? currentProject.title : ''))}`; emailBtn.style.display = isStudentRole ? 'none' : 'inline-flex'; }

    // ID Card in Team Tab - No border pulse animation
    if (idCard) {
        idCard.classList.remove('is-highlighted');

        if (shouldScroll) {
            idCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
}

/**
 * View Team Lead in Team Tab
 */
function openLeadStudentCard() {
    if (currentProjectTeam && currentProjectTeam.length > 0) {
        const lead = currentProjectTeam.find(m => m.is_lead) || currentProjectTeam[0];
        if (lead) {
            selectTeamMemberForIdCard(lead.id);
        }
    }
    const teamTabBtn = document.querySelector('.sheet-tab-btn[data-tab="tab-team"]');
    if (teamTabBtn) {
        teamTabBtn.click();
    }
}

function openStudentProfileCard(memberId, fallbackName = null) {
    if (memberId) {
        selectTeamMemberForIdCard(memberId);
    }
    const teamTabBtn = document.querySelector('.sheet-tab-btn[data-tab="tab-team"]');
    if (teamTabBtn) {
        teamTabBtn.click();
    }
}

/**
 * Switch Tab in Project Detail Sheet
 */
function initModalTabs() {
    const tabBtns = document.querySelectorAll('.sheet-tab-btn');
    tabBtns.forEach(btn => {
        if (btn.dataset.bound === '1') return;
        btn.dataset.bound = '1';
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-tab');
            switchTab(targetId);
        });
    });
}

function switchTab(tabId) {
    document.querySelectorAll('.sheet-tab-btn').forEach(b => {
        const isActive = b.getAttribute('data-tab') === tabId;
        b.classList.toggle('active', isActive);
        if (!isActive) {
            b.style.borderBottomColor = 'transparent';
        } else {
            b.style.borderBottomColor = '';
        }
        b.blur();
    });

    document.querySelectorAll('.tab-pane').forEach(p => {
        p.classList.toggle('active', p.id === tabId);
    });
}

// HTML Escape Helper
function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Project Checkbox Selection & Batch Action State (5 Action Buttons)
 */
const selectedProjectIds = new Set();

function toggleProjectSelect(projectId, isChecked, event = null) {
    if (event) {
        event.stopPropagation();
    }
    // Mutual exclusivity: Close 3-dot action menu so only select project is in action
    closeCardActionMenu();

    projectId = parseInt(projectId, 10);
    const card = document.querySelector(`.project-card[data-id="${projectId}"]`);
    const row = document.querySelector(`.project-table-row[data-id="${projectId}"]`);

    if (isChecked) {
        selectedProjectIds.add(projectId);
        if (card) card.classList.add('is-selected');
        if (row) row.classList.add('row-checked');
    } else {
        selectedProjectIds.delete(projectId);
        if (card) card.classList.remove('is-selected');
        if (row) row.classList.remove('row-checked');
    }

    // Sync both mobile and desktop checkboxes
    document.querySelectorAll(`.project-card-checkbox[data-project-id="${projectId}"]`).forEach(cb => {
        cb.checked = isChecked;
    });

    updateSelectionUI();
}

function toggleSelectAllProjects(isChecked) {
    // Mutual exclusivity: Close 3-dot action menu so only select project is in action
    closeCardActionMenu();

    const visibleCards = Array.from(document.querySelectorAll('.project-card')).filter(c => c.style.display !== 'none');
    const visibleRows = Array.from(document.querySelectorAll('.project-table-row')).filter(r => r.style.display !== 'none');

    const idsToToggle = new Set();
    visibleCards.forEach(c => idsToToggle.add(parseInt(c.dataset.id, 10)));
    visibleRows.forEach(r => idsToToggle.add(parseInt(r.dataset.id, 10)));

    idsToToggle.forEach(pid => {
        if (isChecked) {
            selectedProjectIds.add(pid);
        } else {
            selectedProjectIds.delete(pid);
        }
    });

    // Sync DOM checkboxes and styles
    document.querySelectorAll('.project-card-checkbox').forEach(cb => {
        const pid = parseInt(cb.dataset.projectId, 10);
        cb.checked = selectedProjectIds.has(pid);
    });

    document.querySelectorAll('.project-card').forEach(card => {
        const pid = parseInt(card.dataset.id, 10);
        card.classList.toggle('is-selected', selectedProjectIds.has(pid));
    });

    document.querySelectorAll('.project-table-row').forEach(row => {
        const pid = parseInt(row.dataset.id, 10);
        row.classList.toggle('row-checked', selectedProjectIds.has(pid));
    });

    updateSelectionUI();
}

function updateSelectionUI() {
    const count = selectedProjectIds.size;
    const listContainer = document.getElementById('projectsListContainer');

    // Mutual Exclusivity: toggle selection-active state on body and list container
    if (count > 0) {
        document.body.classList.add('selection-active');
        if (listContainer) listContainer.classList.add('selection-active');
    } else {
        document.body.classList.remove('selection-active');
        if (listContainer) listContainer.classList.remove('selection-active');
    }

    // 1. Update Top Inline Selection Action Bar (Ruyi Travels Master Reference)
    const topBar = document.getElementById('selectionActionBar');
    const countLabel = document.getElementById('selectionCountLabel');

    if (topBar) {
        if (count > 0) {
            topBar.style.display = 'flex';
            if (countLabel) {
                countLabel.textContent = `${count} selected`;
            }
            if (typeof updateSelectionActionBarState === 'function') {
                updateSelectionActionBarState();
            }
        } else {
            topBar.style.display = 'none';
            closeSelectionPillMenu();
        }
    }

    // 2. Update Desktop Selection Bar (if present)
    const desktopBar = document.getElementById('desktopProjectBatchBar');
    const desktopCount = document.getElementById('desktopBatchCount');
    const desktopHeaderAll = document.getElementById('desktopSelectAllHeader');

    if (desktopBar) {
        if (count > 0) {
            desktopBar.style.display = 'flex';
            if (desktopCount) {
                desktopCount.textContent = `${count} project${count > 1 ? 's' : ''} selected`;
            }
        } else {
            desktopBar.style.display = 'none';
        }
    }

    if (desktopHeaderAll) {
        const visibleRows = Array.from(document.querySelectorAll('.project-table-row')).filter(r => r.style.display !== 'none');
        desktopHeaderAll.checked = visibleRows.length > 0 && visibleRows.every(r => selectedProjectIds.has(parseInt(r.dataset.id, 10)));
    }
}

/**
 * Toggle & Manage the "X selected v" Pill Dropdown
 */
function toggleSelectionPillMenu(e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    const menu = document.getElementById('selectionPillMenu');
    const btn = document.getElementById('btnSelectionPill');
    if (!menu) return;

    const isOpen = menu.style.display !== 'none';
    if (isOpen) {
        closeSelectionPillMenu();
    } else {
        menu.style.display = 'flex';
        if (btn) {
            btn.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
        }
    }
}

function closeSelectionPillMenu() {
    const menu = document.getElementById('selectionPillMenu');
    const btn = document.getElementById('btnSelectionPill');
    if (menu) menu.style.display = 'none';
    if (btn) {
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
    }
}

function selectAllProjects() {
    toggleSelectAllProjects(true);
    closeSelectionPillMenu();
}

function clearSelectedProjects() {
    selectedProjectIds.clear();
    document.querySelectorAll('.project-card-checkbox').forEach(cb => cb.checked = false);
    document.querySelectorAll('.project-card.is-selected').forEach(c => c.classList.remove('is-selected'));
    document.querySelectorAll('.project-table-row.row-checked').forEach(r => r.classList.remove('row-checked'));
    const desktopHeaderAll = document.getElementById('desktopSelectAllHeader');
    if (desktopHeaderAll) desktopHeaderAll.checked = false;
    const desktopBar = document.getElementById('desktopProjectBatchBar');
    if (desktopBar) desktopBar.style.display = 'none';

    const topBar = document.getElementById('selectionActionBar');
    if (topBar) topBar.style.display = 'none';
    closeSelectionPillMenu();

    // Mutual Exclusivity: remove selection-active state so 3-dot buttons re-emerge
    document.body.classList.remove('selection-active');
    const listContainer = document.getElementById('projectsListContainer');
    if (listContainer) listContainer.classList.remove('selection-active');
}

// Global click listener to close selection pill menu when clicking outside
document.addEventListener('click', (e) => {
    const container = document.getElementById('selectionDropdownContainer');
    if (container && !container.contains(e.target)) {
        closeSelectionPillMenu();
    }
});

/**
 * Batch Action 1: Download Project Details (Generates CSV and opens Visual Summary)
 */
async function batchDownloadProjectDetails() {
    if (selectedProjectIds.size === 0) return;
    const pids = Array.from(selectedProjectIds);

    try {
        const rows = [
            ['Project ID', 'Project Title', 'Category', 'Department', 'Stage', 'Lead Name', 'Phone', 'Applied Date', 'Score', 'Recommended Funding']
        ];

        for (const pid of pids) {
            const card = document.querySelector(`.project-card[data-id="${pid}"]`);
            const title = card?.querySelector('.project-title')?.textContent?.trim() || `Project #${pid}`;
            const cat = card?.dataset?.cat || '';
            const dept = card?.dataset?.dept || '';
            const stage = card?.dataset?.stage || '';
            const lead = card?.dataset?.lead || '';
            const phone = card?.querySelector('.btn-action-call')?.getAttribute('href')?.replace('tel:', '') || '';
            const funding = card?.querySelector('.card-price')?.textContent?.trim() || '';

            rows.push([
                pid,
                `"${title.replace(/"/g, '""')}"`,
                `"${cat}"`,
                `"${dept}"`,
                `"${stage}"`,
                `"${lead}"`,
                `"${phone}"`,
                '2026-11-14',
                '90/100',
                `"${funding}"`
            ]);
        }

        const csvContent = rows.map(r => r.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `IIBC_Project_Details_${pids.length}_projects.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (err) {
        console.error('Error generating CSV download:', err);
    }

    // Also display the visual project summary sheet modal
    batchSummarySelected();
}

/**
 * Batch Action 1: View Project Summary Modal
 */
async function batchSummarySelected() {
    if (selectedProjectIds.size === 0) return;
    const pids = Array.from(selectedProjectIds);
    const container = document.getElementById('projectSummaryContent');
    if (!container) return;

    container.innerHTML = `
        <div style="text-align: center; padding: 30px; color: #94A3B8;">
            <div style="font-size: 13px; font-weight: 600;">Loading summary...</div>
        </div>
    `;
    SheetManager.open('projectSummarySheet');

    try {
        const summaries = [];
        for (const pid of pids) {
            const res = await fetch(`/api/projects/${pid}`);
            const data = await res.json();
            if (data.success && data.project) {
                summaries.push({
                    project: data.project,
                    criteria: data.criteria || [],
                    team: data.team || []
                });
            }
        }

        if (summaries.length === 0) {
            container.innerHTML = `<div style="text-align:center; padding: 20px; color: #EF4444;">Failed to load project summary.</div>`;
            return;
        }

        let html = '';
        summaries.forEach(({ project, criteria, team }) => {
            const lead = team.find(m => m.is_lead == 1) || { name: project.lead_name };
            const mentor = team.find(m => (m.role || '').toLowerCase().includes('mentor')) || null;
            html += `
                <div class="summary-project-card" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 14px; margin-bottom: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
                    <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 8px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div class="project-code-avatar" style="width: 38px; height: 38px; font-size: 13px; flex-shrink: 0;">
                                ${escapeHtml(project.code)}
                            </div>
                            <div>
                                <h4 style="font-size: 15px; font-weight: 800; color: #0F172A; margin: 0 0 2px 0;">
                                    ${escapeHtml(project.title)}
                                </h4>
                                <div style="font-size: 11.5px; color: #64748B;">
                                    ${escapeHtml(project.department)} • Lead: <strong>${escapeHtml(lead.name)}</strong>
                                </div>
                            </div>
                        </div>
                        <span class="stage-badge ${escapeHtml(project.stage_badge_color || 'purple')}">
                            ${escapeHtml(project.stage)}
                        </span>
                    </div>

                    <p style="font-size: 12.5px; color: #334155; line-height: 1.4; margin: 0 0 10px 0;">
                        ${escapeHtml(project.tagline || project.description || '')}
                    </p>

                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: #F8FAFC; border: 1px solid #F1F5F9; border-radius: 10px; padding: 8px; margin-bottom: 10px; text-align: center;">
                        <div>
                            <div style="font-size: 10.5px; color: #94A3B8; text-transform: uppercase; font-weight: 700;">Score</div>
                            <div style="font-size: 13px; font-weight: 800; color: #7B1113;">${project.total_score || 90}/100</div>
                        </div>
                        <div>
                            <div style="font-size: 10.5px; color: #94A3B8; text-transform: uppercase; font-weight: 700;">Team</div>
                            <div style="font-size: 13px; font-weight: 800; color: #0F172A;">${project.team_size || team.length || 1} members</div>
                        </div>
                        <div>
                            <div style="font-size: 10.5px; color: #94A3B8; text-transform: uppercase; font-weight: 700;">Decision</div>
                            <div style="font-size: 11px; font-weight: 700; color: #10B981; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                ${escapeHtml(project.review_decision || 'Recommended')}
                            </div>
                        </div>
                    </div>

                    <div style="font-size: 11.5px; color: #64748B; display: flex; flex-direction: column; gap: 4px; margin-bottom: 10px;">
                        <div><strong>Category:</strong> ${escapeHtml(project.category)}</div>
                        ${mentor ? `<div><strong>Mentor:</strong> ${escapeHtml(mentor.name)} (${escapeHtml(mentor.role)})</div>` : `<div style="color: #94A3B8;"><em>No mentor assigned yet</em></div>`}
                        ${project.funding_amount ? `<div><strong>Grant / Funding:</strong> ${escapeHtml(project.funding_amount)}</div>` : ''}
                    </div>

                    <button type="button" class="btn-action-secondary" style="width: 100%; height: 36px; font-size: 12px; font-weight: 700;" onclick="SheetManager.close('projectSummarySheet'); openProjectDetails(${project.id});">
                        Open Full Project Details →
                    </button>
                </div>
            `;
        });

        container.innerHTML = html;
    } catch (e) {
        console.error(e);
        container.innerHTML = `<div style="text-align:center; padding: 20px; color: #EF4444;">Error loading summary.</div>`;
    }
}

/**
 * Batch Action 2: Delete Selected Projects Modal
 */
function batchDeleteSelected() {
    if (selectedProjectIds.size === 0) return;
    const pids = Array.from(selectedProjectIds);
    const count = pids.length;

    const input = document.getElementById('deleteProjectIdInput');
    if (input) input.value = pids.join(',');

    const titleEl = document.querySelector('#deleteConfirmSheet h3');
    const descEl = document.querySelector('#deleteConfirmSheet p');

    if (count === 1) {
        const card = document.querySelector(`.project-card[data-id="${pids[0]}"]`);
        const title = card?.querySelector('.project-title')?.textContent?.trim() || 'this startup project';
        if (titleEl) titleEl.textContent = `Delete "${title}"?`;
        if (descEl) descEl.textContent = `Are you sure you want to remove this project? This will permanently erase its evaluation criteria, scores, and timeline records.`;
    } else {
        if (titleEl) titleEl.textContent = `Delete ${count} Projects?`;
        if (descEl) descEl.textContent = `Are you sure you want to delete ${count} selected startup projects? This will permanently erase all their criteria, scores, and timeline records.`;
    }

    SheetManager.open('deleteConfirmSheet');
}

/**
 * Batch Action 3: Schedule Meeting Modal
 */
function batchScheduleMeetingSelected() {
    if (selectedProjectIds.size === 0) return;
    const pids = Array.from(selectedProjectIds);
    const count = pids.length;

    const input = document.getElementById('scheduleMeetingProjectIds');
    if (input) input.value = pids.join(',');

    const nameEl = document.getElementById('scheduleMeetingProjectName');
    if (nameEl) {
        if (count === 1) {
            const card = document.querySelector(`.project-card[data-id="${pids[0]}"]`);
            const title = card?.querySelector('.project-title')?.textContent?.trim() || 'Startup Project';
            nameEl.textContent = title;
        } else {
            nameEl.textContent = `${count} Projects Selected`;
        }
    }

    const dateInput = document.getElementById('scheduleMeetingDate');
    if (dateInput && !dateInput.value) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = tomorrow.toISOString().split('T')[0];
    }

    SheetManager.open('scheduleMeetingSheet');
}

/**
 * Batch Action 4: Assign Mentor Modal
 */
function batchAssignMentorSelected() {
    if (selectedProjectIds.size === 0) return;
    const pids = Array.from(selectedProjectIds);
    const count = pids.length;

    const input = document.getElementById('assignMentorProjectIds');
    if (input) input.value = pids.join(',');

    const nameEl = document.getElementById('assignMentorProjectName');
    if (nameEl) {
        if (count === 1) {
            const card = document.querySelector(`.project-card[data-id="${pids[0]}"]`);
            const title = card?.querySelector('.project-title')?.textContent?.trim() || 'Startup Project';
            nameEl.textContent = title;
        } else {
            nameEl.textContent = `${count} Projects Selected`;
        }
    }

    const customContainer = document.getElementById('customMentorContainer');
    if (customContainer) customContainer.style.display = 'none';

    const select = document.getElementById('assignMentorSelect');
    if (select) select.selectedIndex = 0;

    SheetManager.open('assignMentorSheet');
    refreshMobileMentorDropdowns(
        currentProject?.mentor_name ||
        (currentProjectTeam?.find(m => (m.role || '').toLowerCase().includes('mentor'))?.name || '')
    );
}

function toggleCustomMentorFields(val) {
    const container = document.getElementById('customMentorContainer');
    if (container) {
        container.style.display = val === '__custom__' ? 'block' : 'none';
    }
}

function updateSelectionActionBarState() {
    const isArchivedView = (currentActiveStage === 'Archived');
    const label = document.getElementById('labelBatchArchive');
    const btn = document.getElementById('btnBatchArchive');
    const icon = document.getElementById('iconBatchArchive');
    if (label && btn) {
        if (isArchivedView) {
            label.textContent = 'Restore';
            btn.title = 'Restore selected';
            btn.classList.add('btn-sel-restore');
            btn.classList.remove('btn-sel-archive');
            if (icon) {
                icon.innerHTML = `<polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>`;
            }
        } else {
            label.textContent = 'Archive';
            btn.title = 'Archive';
            btn.classList.add('btn-sel-archive');
            btn.classList.remove('btn-sel-restore');
            if (icon) {
                icon.innerHTML = `<polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line>`;
            }
        }
    }
}

function updateArchiveCounters(delta) {
    // 1. Update Archived pill badge
    const archPillBadge = document.querySelector('.filter-pill[data-stage="Archived"] .pill-badge');
    if (archPillBadge) {
        let val = Math.max(0, parseInt(archPillBadge.textContent.trim() || '0', 10) + delta);
        archPillBadge.textContent = val;
    }
    // 2. Update category dropdown archived badge
    const dropArchBadge = document.getElementById('categoryArchivedBadge');
    if (dropArchBadge) {
        let val = Math.max(0, parseInt(dropArchBadge.textContent.trim() || '0', 10) + delta);
        dropArchBadge.textContent = val;
    }
    // 3. Update All pill badge (active projects count)
    const allPillBadge = document.querySelector('.filter-pill[data-stage="All"] .pill-badge');
    if (allPillBadge) {
        let val = Math.max(0, parseInt(allPillBadge.textContent.trim() || '0', 10) - delta);
        allPillBadge.textContent = val;
    }
    // 4. Update header total if present
    const headerTotal = document.querySelector('.mobile-header-title p, .header-title p');
    if (headerTotal && headerTotal.textContent.includes('Projects •')) {
        const allVal = document.querySelector('.filter-pill[data-stage="All"] .pill-badge')?.textContent || '';
        if (allVal) {
            headerTotal.textContent = `Projects • ${allVal} Total`;
        }
    }
}

async function batchArchiveOrRestoreSelected() {
    if (currentActiveStage === 'Archived') {
        await batchRestoreSelected();
    } else {
        await batchArchiveSelected();
    }
}

/**
 * Batch Action 5: Archive Selected Projects
 */
async function batchArchiveSelected() {
    if (selectedProjectIds.size === 0) return;
    const pids = Array.from(selectedProjectIds);
    const count = pids.length;

    const confirmMsg = count === 1
        ? 'Archive this project? It will be moved to Archived.'
        : `Archive ${count} selected project(s)? They will be moved to Archived.`;

    if (!confirm(confirmMsg)) return;

    let archivedCount = 0;
    for (const pid of pids) {
        try {
            const res = await fetch(`/api/projects/${pid}/archive`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                archivedCount++;
                const card = document.querySelector(`.project-card[data-id="${pid}"]`);
                if (card) {
                    card.setAttribute('data-archived', '1');
                    const statusRow = card.querySelector('.card-status-row');
                    if (statusRow) {
                        statusRow.innerHTML = `<span class="status-pill status-archived"><span class="dot"></span>Archived</span>`;
                    }
                    card.style.transition = 'all 0.3s ease';
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                        card.style.opacity = '1';
                        card.style.transform = 'none';
                    }, 300);
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    clearSelectedProjects();
    updateArchiveCounters(archivedCount);
    showToastNotification(`${archivedCount} project(s) archived successfully`);
    setTimeout(() => applySearchAndFilter(), 320);
}

/**
 * Batch Action 6: Restore Selected Projects
 */
async function batchRestoreSelected() {
    if (selectedProjectIds.size === 0) return;
    const pids = Array.from(selectedProjectIds);
    const count = pids.length;

    const confirmMsg = count === 1
        ? 'Restore this project to active listings?'
        : `Restore ${count} selected project(s)? They will be returned to active listings.`;

    if (!confirm(confirmMsg)) return;

    let restoredCount = 0;
    for (const pid of pids) {
        try {
            const res = await fetch(`/api/projects/${pid}/unarchive`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                restoredCount++;
                const card = document.querySelector(`.project-card[data-id="${pid}"]`);
                if (card) {
                    card.setAttribute('data-archived', '0');
                    const originalStage = card.getAttribute('data-stage') || 'Applied';
                    const stageClass = 'status-' + originalStage.toLowerCase().replace(/ /g, '-');
                    const statusRow = card.querySelector('.card-status-row');
                    if (statusRow) {
                        statusRow.innerHTML = `<span class="status-pill ${stageClass}"><span class="dot"></span>${escapeHtml(originalStage)}</span>`;
                    }
                    card.style.transition = 'all 0.3s ease';
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                        card.style.opacity = '1';
                        card.style.transform = 'none';
                    }, 300);
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    clearSelectedProjects();
    updateArchiveCounters(-restoredCount);
    showToastNotification(`${restoredCount} project(s) restored successfully`);
    setTimeout(() => applySearchAndFilter(), 320);
}

/**
 * Three Dots Context Action Popover Menu (Matching Reference Image 1 & 2)
 */
let menuSelectedProjectId = null;

function openCardActionMenu(projectId, triggerBtn = null) {
    if (typeof closeTeamMemberActionMenu === 'function') {
        closeTeamMemberActionMenu();
    } else {
        SheetManager.close('teamMemberActionSheet');
    }

    // Mutual Exclusivity: Clear any active project selection so 3-dot and selection are never active together
    if (selectedProjectIds.size > 0) {
        clearSelectedProjects();
    }

    const sheet = document.getElementById('cardActionSheet');
    if (!sheet) return;

    // Toggle behavior: if already open for this project, close it
    if (sheet.classList.contains('active') && menuSelectedProjectId == projectId) {
        closeCardActionMenu();
        return;
    }

    // Clear previous active states on buttons
    document.querySelectorAll('.btn-card-menu.is-active').forEach(b => b.classList.remove('is-active'));

    menuSelectedProjectId = projectId;
    const card = document.querySelector(`.project-card[data-id="${projectId}"]`);
    if (card) {
        const title = card.querySelector('.project-title')?.textContent?.trim() || 'PROJECT';
        const titleEl = document.getElementById('cardActionMenuProjectTitle');
        if (titleEl) titleEl.textContent = title.toUpperCase();
        if (!triggerBtn) {
            triggerBtn = card.querySelector('.btn-card-menu');
        }
    }

    if (triggerBtn) {
        triggerBtn.classList.add('is-active');
        const rect = triggerBtn.getBoundingClientRect();
        const sheetWidth = 215;
        const sheetHeight = 185;

        // Position horizontally: align right edge with trigger button
        let rightPos = Math.max(12, window.innerWidth - rect.right);

        // Position vertically: directly under the 3-dot button
        let topPos = rect.bottom + 6;
        if (topPos + sheetHeight > window.innerHeight) {
            topPos = Math.max(10, rect.top - sheetHeight - 6);
        }

        sheet.style.position = 'fixed';
        sheet.style.top = `${topPos}px`;
        sheet.style.right = `${rightPos}px`;
        sheet.style.left = 'auto';
        sheet.style.bottom = 'auto';
        sheet.style.zIndex = '950';
    }

    // Adapt menu Archive / Restore button text and style
    const isArchived = card && card.getAttribute('data-archived') === '1';
    const archiveBtn = document.getElementById('cardActionBtnArchive');
    const archiveText = document.getElementById('cardActionBtnArchiveText');
    const archiveIcon = document.getElementById('cardActionBtnArchiveIcon');
    if (archiveBtn && archiveText) {
        if (isArchived) {
            archiveText.textContent = 'Restore project';
            archiveBtn.classList.remove('danger');
            archiveBtn.style.color = '#15803D';
            if (archiveIcon) {
                archiveIcon.innerHTML = `<polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>`;
            }
        } else {
            archiveText.textContent = 'Archive project';
            archiveBtn.classList.add('danger');
            archiveBtn.style.color = '';
            if (archiveIcon) {
                archiveIcon.innerHTML = `<polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line>`;
            }
        }
    }

    sheet.style.display = 'block';
    sheet.classList.add('active');
    document.body.classList.add('card-action-menu-open');
    if (typeof SheetManager !== 'undefined' && SheetManager.lockScroll) {
        SheetManager.lockScroll();
    }
}

function closeCardActionMenu() {
    const sheet = document.getElementById('cardActionSheet');
    if (sheet) {
        sheet.classList.remove('active');
        sheet.style.display = 'none';
    }
    document.querySelectorAll('.btn-card-menu.is-active').forEach(b => b.classList.remove('is-active'));
    document.body.classList.remove('card-action-menu-open');
    if (typeof SheetManager !== 'undefined' && SheetManager.unlockScroll) {
        SheetManager.unlockScroll();
    }
    menuSelectedProjectId = null;
}

function actionMenuAssignMentor() {
    const pid = menuSelectedProjectId;
    const card = document.querySelector(`.project-card[data-id="${pid}"]`);
    const title = card ? (card.querySelector('.project-title')?.textContent?.trim() || '') : '';
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => {
            const input = document.getElementById('assignMentorProjectIds');
            if (input) input.value = pid;
            const nameEl = document.getElementById('assignMentorProjectName');
            if (nameEl) nameEl.textContent = title || ('Project #' + pid);
            const banner = document.getElementById('assignMentorProjectBanner');
            if (banner) banner.style.display = 'flex';

            const customContainer = document.getElementById('customMentorContainer');
            if (customContainer) customContainer.style.display = 'none';

            const select = document.getElementById('assignMentorSelect');
            if (select) select.selectedIndex = 0;

            SheetManager.open('assignMentorSheet');
        }, 120);
    }
}
window.actionMenuAssignMentor = actionMenuAssignMentor;

async function _getCardProjectRecord(pid) {
    const cached = mobileProjectDetailCache.get(Number(pid));
    const cachedData = cached && cached.data ? cached.data : cached;
    if (cachedData && cachedData.project) return cachedData.project;
    try {
        const res = await fetch(`/api/projects/${pid}`);
        const json = await res.json();
        if (json?.success && json?.project) {
            mobileProjectDetailCache.set(Number(pid), { data: json, fetchedAt: Date.now() });
            return json.project;
        }
    } catch {}
    return null;
}

function _extractSixDigitId(proj, fallbackPid) {
    const raw = String(proj?.registration_reference || '').trim();
    const m = raw.match(/(\d{4,})$/) || raw.match(/(\d+)/);
    if (m) return m[1].padStart(6, '0');
    return String(proj?.id || fallbackPid || 0).padStart(6, '0');
}

async function actionMenuDownloadDetails() {
    const pid = menuSelectedProjectId;
    const card = document.querySelector(`.project-card[data-id="${pid}"]`);
    const cardTitle = card ? (card.querySelector('.project-title')?.textContent?.trim() || `Project_${pid}`) : `Project_${pid}`;
    closeCardActionMenu();
    if (!pid) return;
    const proj = await _getCardProjectRecord(pid);
    const digits = _extractSixDigitId(proj, pid);
    const title = proj?.title || cardTitle;
    const rows = [
        ['Project ID', 'Project Title', 'Category', 'Department', 'Stage', 'Lead Name', 'Mentor'],
        [
            digits,
            `"${String(title).replace(/"/g, '""')}"`,
            `"${String(proj?.category || '').replace(/"/g, '""')}"`,
            `"${String(proj?.department || '').replace(/"/g, '""')}"`,
            `"${String(proj?.stage || '').replace(/"/g, '""')}"`,
            `"${String(proj?.lead_name || '').replace(/"/g, '""')}"`,
            `"${String(proj?.mentor_name || '').replace(/"/g, '""')}"`,
        ],
    ];
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${String(title).replace(/[^a-z0-9_-]/gi, '_')}_details.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
window.actionMenuDownloadDetails = actionMenuDownloadDetails;

async function actionMenuShareProject() {
    const pid = menuSelectedProjectId;
    const card = document.querySelector(`.project-card[data-id="${pid}"]`);
    const cardTitle = card ? (card.querySelector('.project-title')?.textContent?.trim() || 'IIBC Project') : 'IIBC Project';
    closeCardActionMenu();
    if (!pid) return;
    const proj = await _getCardProjectRecord(pid);
    const title = proj?.title || cardTitle;
    const text = `${title}${proj?.tagline ? ' — ' + proj.tagline : ''}\nProject ID: ${_extractSixDigitId(proj, pid)}`;
    if (navigator.share) {
        try {
            await navigator.share({ title, text, url: window.location.href });
            return;
        } catch {}
    }
    if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        if (typeof showToast === 'function') showToast('Project details copied to share');
    }
}
window.actionMenuShareProject = actionMenuShareProject;

async function actionMenuCopyProjectId() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (!pid) return;
    const proj = await _getCardProjectRecord(pid);
    const digits = _extractSixDigitId(proj, pid);
    if (navigator.clipboard) {
        await navigator.clipboard.writeText(digits);
    }
    if (typeof showToast === 'function') showToast(`Project ID copied: ${digits}`);
}
window.actionMenuCopyProjectId = actionMenuCopyProjectId;

async function actionMenuCallLead() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (!pid) return;
    let data = mobileProjectDetailCache.get(Number(pid));
    data = data && data.data ? data.data : data;
    if (!data) {
        try {
            const res = await fetch(`/api/projects/${pid}`);
            data = await res.json();
            if (data?.success) {
                mobileProjectDetailCache.set(Number(pid), { data, fetchedAt: Date.now() });
            }
        } catch {}
    }
    const team = data?.team || [];
    const lead = team.find(m => m.is_lead || (m.role || '').toLowerCase().includes('lead')) || team[0];
    const phone = lead?.phone || data?.project?.lead_phone || '';
    if (phone) {
        window.location.href = `tel:${String(phone).replace(/[^0-9+]/g, '')}`;
    } else if (typeof showToast === 'function') {
        showToast('Lead phone number not available');
    }
}
window.actionMenuCallLead = actionMenuCallLead;

function actionMenuOpenEvaluation() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => openProjectDetails(pid, 'tab-evaluation'), 100);
    }
}
window.actionMenuOpenEvaluation = actionMenuOpenEvaluation;

function actionMenuViewDetails() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => openProjectDetails(pid, 'tab-overview'), 120);
    }
}

function actionMenuViewTeam() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => openProjectDetails(pid, 'tab-team'), 120);
    }
}

function actionMenuViewApplication() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => openProjectDetails(pid, 'tab-overview'), 120);
    }
}

function actionMenuUpdateStage() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => openStageUpdateSheet(pid), 120);
    }
}

function actionMenuEvaluation() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => openProjectDetails(pid, 'tab-evaluation'), 120);
    }
}

function actionMenuAddNote() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        setTimeout(() => openAddUpdateSheet(pid), 120);
    }
}

function actionMenuDelete() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (pid) {
        document.getElementById('deleteProjectIdInput').value = pid;
        setTimeout(() => SheetManager.open('deleteConfirmSheet'), 120);
    }
}

async function actionMenuArchive() {
    const pid = menuSelectedProjectId;
    closeCardActionMenu();
    if (!pid) return;

    const card = document.querySelector(`.project-card[data-id="${pid}"]`);
    const isArchived = card && card.getAttribute('data-archived') === '1';

    if (isArchived) {
        if (!confirm('Restore this project to active listings?')) return;
        try {
            const res = await fetch(`/api/projects/${pid}/unarchive`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                if (card) {
                    card.setAttribute('data-archived', '0');
                    const originalStage = card.getAttribute('data-stage') || 'Applied';
                    const stageClass = 'status-' + originalStage.toLowerCase().replace(/ /g, '-');
                    const statusRow = card.querySelector('.card-status-row');
                    if (statusRow) {
                        statusRow.innerHTML = `<span class="status-pill ${stageClass}"><span class="dot"></span>${escapeHtml(originalStage)}</span>`;
                    }
                    card.style.transition = 'all 0.3s ease';
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                        card.style.opacity = '1';
                        card.style.transform = 'none';
                    }, 300);
                }
                updateArchiveCounters(-1);
                showToastNotification('Project restored successfully');
                setTimeout(() => applySearchAndFilter(), 320);
            }
        } catch (err) {
            console.error(err);
        }
    } else {
        if (!confirm('Archive this project? It will be moved to Archived.')) return;
        try {
            const res = await fetch(`/api/projects/${pid}/archive`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                if (card) {
                    card.setAttribute('data-archived', '1');
                    const statusRow = card.querySelector('.card-status-row');
                    if (statusRow) {
                        statusRow.innerHTML = `<span class="status-pill status-archived"><span class="dot"></span>Archived</span>`;
                    }
                    card.style.transition = 'all 0.3s ease';
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                        card.style.opacity = '1';
                        card.style.transform = 'none';
                    }, 300);
                }
                updateArchiveCounters(1);
                showToastNotification('Project archived successfully');
                setTimeout(() => applySearchAndFilter(), 320);
            }
        } catch (err) {
            console.error(err);
        }
    }
}

/**
 * Team Member Context Action Menu and Sub-Actions
 */
let menuSelectedMemberId = null;

function openTeamMemberActionMenu(memberId, triggerBtn = null, event = null) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    // Prevent double popup: ensure cardActionSheet is closed
    SheetManager.close('cardActionSheet');

    menuSelectedMemberId = memberId;
    const member = (currentProjectTeam || []).find(m => m.id == memberId);
    if (!member) return;

    // Populate Title & Subtitle
    const titleEl = document.getElementById('teamMemberActionTitle');
    const subEl = document.getElementById('teamMemberActionSubtitle');
    if (titleEl) titleEl.textContent = member.name.toUpperCase();
    if (subEl) subEl.textContent = `${member.role} • ${member.department || 'B.E. (IT)'}`;

    // Lead handling
    const makeLeadBtn = document.getElementById('btnTeamActionMakeLead');
    const currentLeadBadge = document.getElementById('teamActionCurrentLeadBadge');
    const removeBtn = document.getElementById('btnTeamActionRemove');

    if (member.is_lead) {
        if (makeLeadBtn) makeLeadBtn.style.display = 'none';
        if (currentLeadBadge) currentLeadBadge.style.display = 'flex';
        if (removeBtn) {
            removeBtn.style.opacity = '0.35';
            removeBtn.style.pointerEvents = 'none';
            removeBtn.title = 'Cannot remove primary project lead';
        }
    } else {
        if (makeLeadBtn) makeLeadBtn.style.display = 'flex';
        if (currentLeadBadge) currentLeadBadge.style.display = 'none';
        if (removeBtn) {
            removeBtn.style.opacity = '1';
            removeBtn.style.pointerEvents = 'auto';
            removeBtn.title = 'Remove member';
        }
    }

    // Contact Sub-actions (Email & Phone)
    const emailLink = document.getElementById('btnTeamActionEmail');
    const emailText = document.getElementById('teamActionEmailText');
    if (emailLink && emailText) {
        if (member.email) {
            emailLink.href = `mailto:${member.email}`;
            emailText.textContent = `Email (${member.email.split('@')[0]})`;
            emailLink.onclick = null;
        } else {
            emailLink.href = '#';
            emailText.textContent = 'Add Student Email';
            emailLink.onclick = (e) => {
                e.preventDefault();
                actionTeamOpenEdit();
            };
        }
    }

    const phoneLink = document.getElementById('btnTeamActionPhone');
    const phoneText = document.getElementById('teamActionPhoneText');
    if (phoneLink && phoneText) {
        if (member.phone) {
            phoneLink.href = `tel:${member.phone.replace(/[^0-9+]/g, '')}`;
            phoneText.textContent = `Call (${member.phone})`;
            phoneLink.onclick = null;
        } else {
            phoneLink.href = '#';
            phoneText.textContent = 'Add Phone Number';
            phoneLink.onclick = (e) => {
                e.preventDefault();
                actionTeamOpenEdit();
            };
        }
    }

    // Anchored positioning
    const sheet = document.getElementById('teamMemberActionSheet');
    if (sheet && triggerBtn) {
        const rect = triggerBtn.getBoundingClientRect();
        let topPos = rect.bottom + 6;
        let rightPos = Math.max(14, window.innerWidth - rect.right);

        // Prevent overflow below screen
        if (topPos + 240 > window.innerHeight) {
            topPos = Math.max(10, rect.top - 240);
        }

        sheet.style.top = `${topPos}px`;
        sheet.style.right = `${rightPos}px`;
        sheet.style.left = 'auto';
        sheet.style.bottom = 'auto';
    }

    SheetManager.open('teamMemberActionSheet');
}

/**
 * Sub-Action 1: Assign as Project Lead
 */
async function actionTeamMakeLead() {
    if (!menuSelectedMemberId || !currentProject) return;
    const member = (currentProjectTeam || []).find(m => m.id == menuSelectedMemberId);
    if (!member) return;

    try {
        const res = await fetch(`/api/team/${menuSelectedMemberId}/make-lead`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project_id: currentProject.id })
        });
        const data = await res.json();

        if (data.success) {
            SheetManager.close('teamMemberActionSheet');
            currentProjectTeam = data.team;
            renderTeamTab(currentProjectTeam);

            if (data.project) {
                currentProject = data.project;
                renderProjectHeader(currentProject);
                renderOverviewTab(currentProject);
            }

            // Sync project updates if timeline is open
            try {
                const upRes = await fetch(`/api/projects/${currentProject.id}`);
                const upData = await upRes.json();
                if (upData.success && upData.updates) {
                    currentProjectUpdates = upData.updates;
                    renderUpdatesTab(currentProjectUpdates);
                }
            } catch (e) { }

            showToastNotification(`⭐ ${member.name} assigned as Project Lead`);
        } else {
            alert(data.error || 'Failed to update project lead');
        }
    } catch (err) {
        console.error('Error making lead:', err);
    }
}

/**
 * Sub-Action 0: Open Student Profile Card
 */
function actionTeamOpenProfile() {
    if (!menuSelectedMemberId) return;
    SheetManager.close('teamMemberActionSheet');
    selectTeamMemberForIdCard(menuSelectedMemberId);
}

/**
 * Sub-Action 2: Edit Member Details
 */
function actionTeamOpenEdit() {
    if (!menuSelectedMemberId) return;
    const member = (currentProjectTeam || []).find(m => m.id == menuSelectedMemberId);
    if (!member) return;

    SheetManager.close('teamMemberActionSheet');

    document.getElementById('editTeamMemberId').value = member.id;
    document.getElementById('editTeamMemberProjectId').value = currentProject ? currentProject.id : '';
    document.getElementById('editTeamMemberName').value = member.name || '';
    document.getElementById('editTeamMemberRole').value = member.role || '';
    document.getElementById('editTeamMemberEmail').value = member.email || '';
    document.getElementById('editTeamMemberPhone').value = member.phone || '';
    document.getElementById('editTeamMemberDept').value = member.department || 'BE';

    const classEl = document.getElementById('editTeamMemberClass');
    if (classEl) classEl.value = member.class || (member.department ? `Final Year ${member.department}` : 'Final Year B.E.');
    const rollEl = document.getElementById('editTeamMemberRoll');
    if (rollEl) rollEl.value = member.roll_number || '';
    const batchEl = document.getElementById('editTeamMemberBatch');
    if (batchEl) {
        if (member.batch) {
            batchEl.value = member.batch;
        } else {
            const rollMatch = (member.roll_number || '').match(/^(\d{4})/);
            const startYear = rollMatch ? parseInt(rollMatch[1], 10) : 2021;
            batchEl.value = `${startYear}-${startYear + 4}`;
        }
    }
    const yearEl = document.getElementById('editTeamMemberYear');
    if (yearEl) {
        let y = member.academic_year || 'Final Year • Sem 8';
        if (y.includes('(') && y.includes(')')) {
            const match = y.match(/\(([^)]+)\)/);
            if (match) y = match[1];
        }
        yearEl.value = y;
    }

    SheetManager.open('editTeamMemberSheet');
}

/**
 * Sub-Action 3: Remove Member from Team
 */
async function actionTeamRemove() {
    if (!menuSelectedMemberId || !currentProject) return;
    const member = (currentProjectTeam || []).find(m => m.id == menuSelectedMemberId);
    if (!member) return;

    if (member.is_lead) {
        alert('Cannot remove the project lead. Please assign another member as lead first.');
        return;
    }

    if (!confirm(`Are you sure you want to remove ${member.name} from the team roster?`)) {
        return;
    }

    SheetManager.close('teamMemberActionSheet');

    try {
        const res = await fetch(`/api/team/${menuSelectedMemberId}/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project_id: currentProject.id })
        });
        const data = await res.json();

        if (data.success) {
            currentProjectTeam = data.team;
            renderTeamTab(currentProjectTeam);

            if (data.project) {
                currentProject = data.project;
                renderProjectHeader(currentProject);
                // Also update card in main project list
                const card = document.querySelector(`.project-card[data-id="${currentProject.id}"]`);
                if (card) {
                    const metaEl = card.querySelector('.project-meta span');
                    if (metaEl) {
                        metaEl.textContent = `Team of ${currentProject.team_size || currentProjectTeam.length} • ${currentProject.department}`;
                    }
                }
            }

            showToastNotification(`${member.name} removed from team`);
        } else {
            alert(data.error || 'Failed to remove member');
        }
    } catch (err) {
        console.error('Error removing team member:', err);
    }
}

/**
 * Modern upward sliding toast notification
 */
function showToastNotification(message) {
    let toast = document.getElementById('appNotificationToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'appNotificationToast';
        toast.style.cssText = `
            position: fixed;
            bottom: 70px;
            left: 50%;
            transform: translateX(-50%) translateY(20px);
            background: #0F172A;
            color: #FFFFFF;
            padding: 9px 16px;
            border-radius: 9999px;
            font-size: 13px;
            font-weight: 600;
            box-shadow: 0 10px 25px rgba(0,0,0,0.25);
            z-index: 2000;
            opacity: 0;
            transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
            pointer-events: none;
            white-space: nowrap;
        `;
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, 2800);
}

/**
 * Pitch Deck Presentation Upload & Guideline Controls
 */
function triggerPitchDeckUpload() {
    const input = document.getElementById('applyPitchDeckInput');
    if (input) input.click();
}

function handlePitchDeckDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    const dropzone = document.getElementById('pitchDeckDropzone');
    if (dropzone) dropzone.classList.add('drag-active');
}

function handlePitchDeckDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    const dropzone = document.getElementById('pitchDeckDropzone');
    if (dropzone) dropzone.classList.remove('drag-active');
}

function handlePitchDeckDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    const dropzone = document.getElementById('pitchDeckDropzone');
    if (dropzone) dropzone.classList.remove('drag-active');

    const dt = e.dataTransfer;
    if (dt && dt.files && dt.files.length > 0) {
        const input = document.getElementById('applyPitchDeckInput');
        if (input) {
            input.files = dt.files;
            handleApplyPitchDeckFile(input);
        }
    }
}

function handleApplyPitchDeckFile(input) {
    if (!input || !input.files || !input.files[0]) return;
    const file = input.files[0];

    // Max 25 MB Limit
    const maxSizeBytes = 25 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        alert(`Presentation File Exceeds 25 MB (${sizeMb} MB)!\n\nPlease compress media or reduce slide elements to ensure your deck is strictly under 25 MB and 12 slides max for IIBC evaluation.`);
        input.value = '';
        openPitchDeckGuidelines();
        return;
    }

    // Format file size
    let formattedSize = '';
    if (file.size > 1024 * 1024) {
        formattedSize = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
    } else {
        formattedSize = Math.max(1, Math.round(file.size / 1024)) + ' KB';
    }

    // Update Display
    const nameEl = document.getElementById('pitchDeckFileNameDisplay');
    if (nameEl) nameEl.textContent = file.name;

    const sizeEl = document.getElementById('pitchDeckFileSizeDisplay');
    if (sizeEl) sizeEl.textContent = formattedSize;

    const hiddenNameInput = document.getElementById('applyPitchDeckFileName');
    if (hiddenNameInput) hiddenNameInput.value = file.name;

    // Toggle Box Views
    const dropzone = document.getElementById('pitchDeckDropzone');
    const uploadedState = document.getElementById('pitchDeckUploadedState');
    if (dropzone) dropzone.style.display = 'none';
    if (uploadedState) {
        uploadedState.style.display = 'block';
    }
}

function removeApplyPitchDeck(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    const input = document.getElementById('applyPitchDeckInput');
    if (input) input.value = '';

    const hiddenNameInput = document.getElementById('applyPitchDeckFileName');
    if (hiddenNameInput) hiddenNameInput.value = '';

    const dropzone = document.getElementById('pitchDeckDropzone');
    const uploadedState = document.getElementById('pitchDeckUploadedState');
    if (dropzone) dropzone.style.display = 'block';
    if (uploadedState) uploadedState.style.display = 'none';
}

function resetApplyPitchDeck() {
    removeApplyPitchDeck();
}

function openPitchDeckGuidelines(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    SheetManager.open('pitchDeckGuidelineSheet');
}

function openSlidePreviewModal() {
    openProjectSlideViewer(1);
}

async function saveFundingAmount(amount) {
    if (!currentProject) return;
    try {
        await fetch(`/api/projects/${currentProject.id}/funding`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount })
        });
        currentProject.funding_amount = amount;
    } catch (err) {
        console.error('Error saving funding:', err);
    }
}

/**
 * Stage Picker Item Click Handler
 */
function selectStagePickerItem(stage) {
    const input = document.getElementById('stageSelectInput');
    if (input) input.value = stage;

    document.querySelectorAll('.stage-picker-item').forEach(item => {
        if (item.getAttribute('data-stage') === stage) {
            item.classList.add('selected');
        } else {
            item.classList.remove('selected');
        }
    });
}

/**
 * Open Stage Update Sheet
 */
function openStageUpdateSheet(projectId = null) {
    const pid = projectId || (currentProject ? currentProject.id : null);
    if (!pid) return;

    document.getElementById('stageUpdateProjectId').value = pid;
    const currentStage = (currentProject && currentProject.id == pid) ? currentProject.stage : 'Presentation';
    selectStagePickerItem(currentStage);

    document.getElementById('stageRemarkInput').value = '';
    SheetManager.open('updateStageSheet');
}

/**
 * Open Edit Overview Sheet
 */
function openEditOverviewSheet() {
    if (!currentProject) return;

    document.getElementById('editOverviewProjectId').value = currentProject.id;
    document.getElementById('editOverviewTitle').value = currentProject.title;
    document.getElementById('editOverviewTagline').value = currentProject.tagline;
    document.getElementById('editOverviewDesc').value = currentProject.description || currentProject.tagline;
    const ctInput = document.getElementById('editOverviewClassTeacher');
    if (ctInput) ctInput.value = currentProject.class_teacher || '';
    document.getElementById('editOverviewLead').value = currentProject.lead_name;

    const catSel = document.getElementById('editOverviewCategory');
    const otherGroup = document.getElementById('editOverviewOtherCategoryGroup');
    const otherInput = document.getElementById('editOverviewOtherCategory');
    if (catSel) {
        const existingCats = new Set(Array.from(catSel.options).map(o => o.value));
        document.querySelectorAll('.project-card[data-category]').forEach((card) => {
            const c = (card.getAttribute('data-category') || '').trim();
            if (c && !existingCats.has(c)) {
                existingCats.add(c);
                const opt = document.createElement('option');
                opt.value = c;
                opt.textContent = c;
                catSel.insertBefore(opt, catSel.querySelector('option[value="Other"]') || null);
            }
        });
        let isKnown = false;
        for (let i = 0; i < catSel.options.length; i++) {
            if (catSel.options[i].value === currentProject.category && catSel.options[i].value !== 'Other') {
                isKnown = true;
                break;
            }
        }
        if (isKnown) {
            catSel.value = currentProject.category;
            if (otherGroup) otherGroup.style.display = 'none';
        } else {
            catSel.value = 'Other';
            if (otherGroup) {
                otherGroup.style.display = 'block';
                if (otherInput) otherInput.value = currentProject.category || '';
            }
        }
    }

    const deptSel = document.getElementById('editOverviewDepartment');
    const applyDeptVal = (depts) => {
        if (!deptSel) return;
        const desiredDept = (currentProject.department || '').trim();
        if (Array.isArray(depts) && depts.length > 0) {
            deptSel.innerHTML = '';
            depts.forEach((d) => {
                const opt = document.createElement('option');
                opt.value = d;
                opt.textContent = d;
                deptSel.appendChild(opt);
            });
        }
        if (desiredDept && !Array.from(deptSel.options).some(o => o.value.toLowerCase() === desiredDept.toLowerCase())) {
            const opt = document.createElement('option');
            opt.value = desiredDept;
            opt.textContent = desiredDept;
            deptSel.appendChild(opt);
        }
        const matched = desiredDept ? Array.from(deptSel.options).find(o => o.value.toLowerCase() === desiredDept.toLowerCase()) : null;
        if (matched) deptSel.value = matched.value;
    };
    const cachedDepts = window._mobileDeptsCache;
    if (cachedDepts && Array.isArray(cachedDepts.departments) && (Date.now() - cachedDepts.fetchedAt) < 120000) {
        applyDeptVal(cachedDepts.departments);
    } else {
        applyDeptVal([]);
        fetch('/api/departments')
            .then((r) => r.json())
            .then((dJson) => {
                if (dJson?.success && Array.isArray(dJson.departments)) {
                    window._mobileDeptsCache = { departments: dJson.departments, fetchedAt: Date.now() };
                    applyDeptVal(dJson.departments);
                }
            })
            .catch(() => {});
    }

    const mentorSel = document.getElementById('editOverviewMentor');
    if (mentorSel) {
        let currentMentor = currentProject.mentor_name || '';
        if (!currentMentor && currentProjectTeam) {
            const tm = currentProjectTeam.find(m => (m.role || '').toLowerCase().includes('mentor'));
            if (tm) currentMentor = tm.name;
        }
        mentorSel.value = currentMentor;
    }

    const ghInput = document.getElementById('editOverviewGithubUrl');
    if (ghInput) ghInput.value = currentProject.github_url || '';
    const demoInput = document.getElementById('editOverviewDemoUrl');
    if (demoInput) demoInput.value = currentProject.demo_url || '';

    SheetManager.open('editOverviewSheet');
    refreshMobileMentorDropdowns(
        null,
        currentProject.mentor_name ||
        (currentProjectTeam?.find(m => (m.role || '').toLowerCase().includes('mentor'))?.name || ''),
        currentProject.class_teacher || ''
    );
}

/**
 * Open Add Update Sheet
 */
function openAddUpdateSheet(projectId = null) {
    const pid = projectId || (currentProject ? currentProject.id : null);
    if (!pid) return;

    document.getElementById('addUpdateProjectId').value = pid;
    document.getElementById('addUpdateTitle').value = '';
    document.getElementById('addUpdateDesc').value = '';
    SheetManager.open('addUpdateSheet');
}

/**
 * Open Add Team Member Sheet
 */
function openAddTeamSheet() {
    if (!currentProject) return;
    document.getElementById('addTeamProjectId').value = currentProject.id;
    SheetManager.open('addTeamSheet');
}

/**
 * Form Handlers
 */
function initForms() {
    // Filter Form Submit (Live Instant Filtering)
    const filterForm = document.getElementById('filterForm');
    if (filterForm && filterForm.dataset.bound !== '1') {
        filterForm.dataset.bound = '1';
        filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const dept = (document.getElementById('filterDepartment').value || '').toLowerCase();
            const cat = (document.getElementById('filterCategory').value || '').toLowerCase();
            const stage = document.getElementById('filterStage').value;
            const sort = document.getElementById('filterSort').value;

            const cards = Array.from(document.querySelectorAll('.project-card'));
            cards.forEach(card => {
                const cardDept = (card.getAttribute('data-dept') || '').toLowerCase();
                const cardCat = (card.getAttribute('data-cat') || '').toLowerCase();
                const cardStage = card.getAttribute('data-stage') || '';

                const matchesDept = !dept || cardDept.includes(dept);
                const matchesCat = !cat || cardCat.includes(cat);
                const matchesStage = !stage || stage === 'All' || cardStage === stage;

                card.style.display = (matchesDept && matchesCat && matchesStage) ? 'block' : 'none';
            });

            const trigger = document.querySelector('.btn-filter-trigger');
            if (trigger) {
                trigger.classList.toggle('has-filter', Boolean(dept || cat || (stage && stage !== 'All')));
            }

            SheetManager.close('filterSheet');
        });
    }

    function renderApplyTeamMembers(totalSize) {
        const container = document.getElementById('applyTeamMembersList');
        const badge = document.getElementById('applyTeamMembersBadge');
        const currentDept = document.getElementById('applyDepartment')?.value || '';
        if (!container) return;

        const count = parseInt(totalSize, 10);
        if (!count || isNaN(count) || count < 1) {
            if (badge) {
                badge.textContent = 'Select Team Size';
                badge.style.color = '#64748B';
                badge.style.background = '#F1F5F9';
                badge.style.borderColor = '#E2E8F0';
            }
            container.innerHTML = `
                <div style="text-align: center; padding: 20px 14px; background: #FFFFFF; border: 1.5px dashed #CBD5E1; border-radius: 12px; color: #64748B; font-size: 12px;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 4px; display: inline-block;">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                    <div style="font-weight: 700; color: #334155; margin-bottom: 2px;">Select Team Size</div>
                    <div>Choose team size above to enter member details</div>
                </div>
            `;
            return;
        }

        // Constrain team size to 1..4 (Max team size is 4)
        const actualCount = Math.min(4, Math.max(1, count));

        if (badge) {
            badge.textContent = actualCount === 1 ? '1 Member (Solo Lead)' : `${actualCount} Members`;
            badge.style.color = '#7B1113';
            badge.style.background = '#FDF2F2';
            badge.style.borderColor = '#FECDD3';
        }

        // Capture currently entered values from existing cards so switching team sizes does not wipe student details
        const existingData = [];
        document.querySelectorAll('#applyTeamMembersList .apply-member-card').forEach(card => {
            existingData.push({
                name: card.querySelector('.apply-member-name')?.value || '',
                phone: card.querySelector('.apply-member-phone')?.value || '',
                roll: card.querySelector('.apply-member-roll')?.value || '',
                dept: card.querySelector('.apply-member-dept')?.value || currentDept,
                email: card.querySelector('.apply-member-email')?.value || '',
                year: card.querySelector('.apply-member-year')?.value || '',
                photo: card.querySelector('.apply-member-photo-data')?.value || ''
            });
        });

        const leadNameInput = document.getElementById('applyLeadName');
        const currentLeadName = leadNameInput ? leadNameInput.value.trim() : '';

        let html = '';
        const deptList = [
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
            'other option'
        ];
        const academicYears = [
            'Final Year (Sem 8)',
            'Final Year (Sem 7)',
            'Third Year (Sem 6)',
            'Third Year (Sem 5)',
            'Second Year (Sem 4)',
            'Second Year (Sem 3)',
            'First Year (Sem 2)',
            'First Year (Sem 1)'
        ];

        for (let i = 1; i <= actualCount; i++) {
            const isLead = (i === 1);
            const prev = existingData[i - 1] || {};
            const memberName = prev.name !== undefined && prev.name !== '' ? prev.name : (isLead ? currentLeadName : '');
            const memberPhone = prev.phone !== undefined ? prev.phone : '';
            const memberRoll = prev.roll !== undefined && prev.roll !== '' ? prev.roll : '';
            const memberDept = prev.dept || currentDept;
            const memberEmail = prev.email !== undefined ? prev.email : '';
            const memberYear = prev.year || '';
            const prevPhoto = prev.photo || '';

            const deptOptions = `<option value="" disabled ${!memberDept ? 'selected' : ''}>Select</option>` + deptList.map(d => `<option value="${escapeHtml(d)}" ${d === memberDept ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('');
            const yearOptions = `<option value="" disabled ${!memberYear ? 'selected' : ''}>Select</option>` + academicYears.map(y => `<option value="${escapeHtml(y)}" ${y === memberYear ? 'selected' : ''}>${escapeHtml(y)}</option>`).join('');

            html += `
            <div class="apply-member-card" data-member-index="${i}" style="background: #FFFFFF; border: 1.5px solid ${isLead ? '#FECDD3' : '#E2E8F0'}; border-radius: 12px; padding: 10px 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                <!-- Header: Title and Role Badge -->
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 7px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                        <span style="width: 20px; height: 20px; border-radius: 50%; background: ${isLead ? '#7B1113' : '#F1F5F9'}; color: ${isLead ? '#FFFFFF' : '#475569'}; display: inline-flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; flex-shrink: 0;">
                            ${i}
                        </span>
                        <span style="font-size: 12px; font-weight: 700; color: #0F172A; white-space: nowrap;">
                            ${isLead ? 'Member 1 (Project Lead)' : `Member ${i} (Contributor)`}
                        </span>
                    </div>
                    <span style="font-size: 10px; font-weight: 700; white-space: nowrap; color: ${isLead ? '#7B1113' : '#64748B'}; background: ${isLead ? '#FDF2F2' : '#F1F5F9'}; padding: 2px 7px; border-radius: 9999px; border: 1px solid ${isLead ? '#FECDD3' : '#E2E8F0'}; line-height: 1.2;">
                        ${isLead ? 'Project Lead' : 'Contributor'}
                    </span>
                </div>

                <!-- Photo Upload Row -->
                <div class="member-photo-upload-row" style="display: flex; align-items: center; gap: 9px; margin-bottom: 8px; padding: 7px 9px; background: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 8px;">
                    <div class="member-avatar-box" id="applyAvatarBox_${i}" onclick="document.getElementById('applyPhotoInput_${i}').click()" title="Click to upload student photo" style="width: 40px; height: 40px; border-radius: 50%; background: #FDF2F2; border: 1.5px solid #FECDD3; display: flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer; overflow: hidden; position: relative;">
                        <svg id="applyAvatarIcon_${i}" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#7B1113" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="${prevPhoto ? 'display: none;' : ''}">
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                            <circle cx="12" cy="13" r="4"></circle>
                        </svg>
                        <img id="applyAvatarImg_${i}" src="${escapeHtml(prevPhoto)}" alt="Student photo" style="${prevPhoto ? 'display: block;' : 'display: none;'} width: 100%; height: 100%; object-fit: cover;">
                    </div>
                    <div style="flex: 1; min-width: 0;">
                        <div style="font-size: 11px; font-weight: 700; color: #0F172A;">Student Profile Photo <span style="color:#DC2626;">*</span></div>
                        <div style="font-size: 9.5px; color: #64748B; margin-top: 1px;">Please upload a clear, recent photograph with your full face clearly visible.</div>
                        <div style="display: flex; align-items: center; gap: 6px; margin-top: 4px;">
                            <button type="button" onclick="document.getElementById('applyPhotoInput_${i}').click()" style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 2px 8px; font-size: 10px; font-weight: 700; color: #7B1113; cursor: pointer; display: inline-flex; align-items: center; gap: 3px;">
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="16 16 12 12 8 16"></polyline><line x1="12" y1="12" x2="12" y2="21"></line><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"></path></svg>
                                <span id="applyPhotoBtnText_${i}">${prevPhoto ? 'Change Photo' : 'Upload Photo *'}</span>
                            </button>
                            <button type="button" id="applyPhotoRemoveBtn_${i}" onclick="removeApplyMemberPhoto(${i})" style="${prevPhoto ? 'display: inline-block;' : 'display: none;'} background: #FFF1F2; border: 1px solid #FECDD3; border-radius: 5px; padding: 2px 6px; font-size: 10px; font-weight: 700; color: #E11D48; cursor: pointer;">
                                Remove
                            </button>
                        </div>
                    </div>
                    <input type="file" id="applyPhotoInput_${i}" class="apply-member-photo-file" accept="image/*" style="display: none;" onchange="handleApplyMemberPhoto(${i}, this)">
                    <input type="hidden" class="apply-member-photo-data" id="applyPhotoData_${i}" value="${escapeHtml(prevPhoto)}">
                </div>

                <!-- Row 1: Name and Contact Number -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 6px;">
                    <div>
                        <label class="form-label" style="font-size: 10.5px; margin-bottom: 2px; font-weight: 700; color: #334155;">Name *</label>
                        <input type="text" class="form-input apply-member-name" placeholder="e.g. Gautam Sakelu" value="${escapeHtml(memberName)}" ${isLead ? 'oninput="syncMember1ToLead(this.value)"' : ''} required style="padding: 5px 8px; font-size: 11.5px; height: 32px; border-radius: 8px;">
                    </div>
                    <div>
                        <label class="form-label" style="font-size: 10.5px; margin-bottom: 2px; font-weight: 700; color: #334155;">Contact Number *</label>
                        <input type="tel" class="form-input apply-member-phone" placeholder="e.g. 9876543210" value="${escapeHtml(memberPhone)}" ${isLead ? 'required' : ''} style="padding: 5px 8px; font-size: 11.5px; height: 32px; border-radius: 8px;">
                    </div>
                </div>

                <!-- Row 2: Roll No. and Department -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 6px;">
                    <div>
                        <label class="form-label" style="font-size: 10.5px; margin-bottom: 2px; font-weight: 700; color: #334155;">Roll No. *</label>
                        <input type="text" class="form-input apply-member-roll" placeholder="e.g. 2021-IT-017" value="${escapeHtml(memberRoll)}" required style="padding: 5px 8px; font-size: 11.5px; height: 32px; border-radius: 8px;">
                    </div>
                    <div>
                        <label class="form-label" style="font-size: 10.5px; margin-bottom: 2px; font-weight: 700; color: #334155;">Department *</label>
                        <select class="form-select apply-member-dept" style="padding: 5px 8px; font-size: 11.5px; height: 32px; border-radius: 8px;" required>
                            ${deptOptions}
                        </select>
                    </div>
                </div>

                <!-- Row 3: Email Id and Academic Year -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <div>
                        <label class="form-label" style="font-size: 10.5px; margin-bottom: 2px; font-weight: 700; color: #334155;">Email Id *</label>
                        <input type="email" class="form-input apply-member-email" placeholder="e.g. gautam@gmail.com" value="${escapeHtml(memberEmail)}" ${isLead ? 'required' : ''} style="padding: 5px 8px; font-size: 11.5px; height: 32px; border-radius: 8px;">
                    </div>
                    <div>
                        <label class="form-label" style="font-size: 10.5px; margin-bottom: 2px; font-weight: 700; color: #334155;">Academic Year *</label>
                        <select class="form-select apply-member-year" style="padding: 5px 8px; font-size: 11.5px; height: 32px; border-radius: 8px;" required>
                            ${yearOptions}
                        </select>
                    </div>
                </div>
            </div>
        `;
        }

        container.innerHTML = html;
    }

    function syncLeadToMember1(leadVal) {
        const member1Name = document.querySelector('#applyTeamMembersList .apply-member-card[data-member-index="1"] .apply-member-name');
        if (member1Name && member1Name.value !== leadVal) {
            member1Name.value = leadVal;
        }
    }

    function syncMember1ToLead(member1Val) {
        const leadInput = document.getElementById('applyLeadName');
        if (leadInput && leadInput.value !== member1Val) {
            leadInput.value = member1Val;
        }
    }

    function syncApplyDeptToMembers(newDept) {
        document.querySelectorAll('.apply-member-dept').forEach(select => {
            select.value = newDept;
        });
    }

    function toggleApplyOtherCategory(val) {
        const group = document.getElementById('applyOtherCategoryGroup');
        const input = document.getElementById('applyOtherCategory');
        if (!group) return;
        if (val === 'Other') {
            group.style.display = 'block';
            if (input) input.focus();
        } else {
            group.style.display = 'none';
        }
    }

    function toggleEditOtherCategory(val) {
        const group = document.getElementById('editOverviewOtherCategoryGroup');
        const input = document.getElementById('editOverviewOtherCategory');
        if (!group) return;
        if (val === 'Other') {
            group.style.display = 'block';
            if (input) input.focus();
        } else {
            group.style.display = 'none';
        }
    }

    function handleApplyMemberPhoto(index, input) {
        if (!input.files || !input.files[0]) return;
        const file = input.files[0];
        const reader = new FileReader();
        reader.onload = function (e) {
            const dataUrl = e.target.result;
            const img = document.getElementById(`applyAvatarImg_${index}`);
            const icon = document.getElementById(`applyAvatarIcon_${index}`);
            const hiddenData = document.getElementById(`applyPhotoData_${index}`);
            const btnText = document.getElementById(`applyPhotoBtnText_${index}`);
            const removeBtn = document.getElementById(`applyPhotoRemoveBtn_${index}`);

            if (img) {
                img.src = dataUrl;
                img.style.display = 'block';
            }
            if (icon) icon.style.display = 'none';
            if (hiddenData) hiddenData.value = dataUrl;
            if (btnText) btnText.textContent = 'Change Photo';
            if (removeBtn) removeBtn.style.display = 'inline-block';
        };
        reader.readAsDataURL(file);
    }

    function removeApplyMemberPhoto(index) {
        const input = document.getElementById(`applyPhotoInput_${index}`);
        const img = document.getElementById(`applyAvatarImg_${index}`);
        const icon = document.getElementById(`applyAvatarIcon_${index}`);
        const hiddenData = document.getElementById(`applyPhotoData_${index}`);
        const btnText = document.getElementById(`applyPhotoBtnText_${index}`);
        const removeBtn = document.getElementById(`applyPhotoRemoveBtn_${index}`);

        if (input) input.value = '';
        if (img) {
            img.src = '';
            img.style.display = 'none';
        }
        if (icon) icon.style.display = 'block';
        if (hiddenData) hiddenData.value = '';
        if (btnText) btnText.textContent = 'Upload Photo';
        if (removeBtn) removeBtn.style.display = 'none';
    }

    window.renderApplyTeamMembers = renderApplyTeamMembers;
    window.syncLeadToMember1 = syncLeadToMember1;
    window.syncMember1ToLead = syncMember1ToLead;
    window.syncApplyDeptToMembers = syncApplyDeptToMembers;
    window.toggleApplyOtherCategory = toggleApplyOtherCategory;
    window.handleApplyMemberPhoto = handleApplyMemberPhoto;
    window.removeApplyMemberPhoto = removeApplyMemberPhoto;

    // Apply Form Submit (AJAX Create Project)
    const applyForm = document.getElementById('applyForm');
    if (applyForm) {
        // Initial populate of team member fields (prompt state until team size is selected)
        renderApplyTeamMembers(0);

        const teamSizeSelectEl = document.getElementById('applyTeamSize');
        if (teamSizeSelectEl) {
            teamSizeSelectEl.addEventListener('change', (e) => {
                renderApplyTeamMembers(e.target.value);
            });
        }

        const deptSelectEl = document.getElementById('applyDepartment');
        if (deptSelectEl) {
            deptSelectEl.addEventListener('change', (e) => {
                syncApplyDeptToMembers(e.target.value);
            });
        }

        applyForm.addEventListener('reset', () => {
            resetApplyPitchDeck();
            const gh = document.getElementById('applyGithubUrl');
            if (gh) gh.value = '';
            const dm = document.getElementById('applyDemoUrl');
            if (dm) dm.value = '';
            renderApplyTeamMembers(0);
        });

        applyForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const deptVal = document.getElementById('applyDepartment')?.value;
            if (!deptVal) {
                alert('Please select a Department.');
                document.getElementById('applyDepartment')?.focus();
                return;
            }

            const teamSizeSelect = document.getElementById('applyTeamSize');
            const parsedSize = parseInt(teamSizeSelect?.value, 10);
            if (!parsedSize || isNaN(parsedSize) || parsedSize < 1) {
                alert('Please select Team Size.');
                teamSizeSelect?.focus();
                return;
            }

            // Collect team members
            const teamMembers = [];
            document.querySelectorAll('#applyTeamMembersList .apply-member-card').forEach((card, idx) => {
                const name = card.querySelector('.apply-member-name')?.value?.trim();
                const phone = card.querySelector('.apply-member-phone')?.value?.trim();
                const roll = card.querySelector('.apply-member-roll')?.value?.trim();
                const dept = card.querySelector('.apply-member-dept')?.value;
                const email = card.querySelector('.apply-member-email')?.value?.trim();
                const year = card.querySelector('.apply-member-year')?.value?.trim();
                const photo = card.querySelector('.apply-member-photo-data')?.value || '';
                const isLead = (idx === 0);

                if (name) {
                    teamMembers.push({
                        name: name,
                        phone: phone || '',
                        email: email || '',
                        roll_number: roll || `2021-IT-00${idx + 1}`,
                        department: dept || deptVal,
                        academic_year: year || 'Final Year (Sem 8)',
                        avatar_img: photo,
                        role: isLead ? 'Project Lead & System Architect' : 'Contributor',
                        is_lead: isLead ? 1 : 0
                    });
                }
            });

            const teamSize = Math.min(4, Math.max(1, parsedSize));
            const mentorName = document.getElementById('applyMentor')?.value || '';
            const classTeacher = document.getElementById('applyClassTeacher')?.value || '';
            const projectFridayWeek = document.getElementById('applyProjectFridayWeek')?.value || '';
            const leadName = (teamMembers[0] && teamMembers[0].name) ? teamMembers[0].name : (document.getElementById('applyLeadName').value.trim() || 'Project Lead');
            const leadDept = (teamMembers[0] && teamMembers[0].department) ? teamMembers[0].department : deptVal;

            let category = document.getElementById('applyCategory').value;
            if (category === 'Other') {
                const customCat = document.getElementById('applyOtherCategory')?.value?.trim();
                category = customCat || 'Other';
            }

            const pitchDeckFile = document.getElementById('applyPitchDeckFileName')?.value?.trim();
            const projectTitle = document.getElementById('applyTitle').value.trim();
            const defaultPitchDeckName = projectTitle ? `${projectTitle.replace(/\s+/g, '_')}_Pitch_Deck.pptx` : 'Pitch_Deck.pptx';
            const githubUrl = document.getElementById('applyGithubUrl')?.value?.trim() || '';
            const demoUrl = document.getElementById('applyDemoUrl')?.value?.trim() || '';

            const payload = {
                title: projectTitle,
                tagline: document.getElementById('applyTagline').value,
                lead_name: leadName,
                department: leadDept,
                team_size: teamSize,
                mentor_name: mentorName,
                class_teacher: classTeacher,
                project_friday_week: projectFridayWeek ? Number(projectFridayWeek) : null,
                category: category,
                description: document.getElementById('applyDescription').value,
                github_url: githubUrl,
                demo_url: demoUrl,
                pitch_deck_file: pitchDeckFile || defaultPitchDeckName,
                team_members: teamMembers
            };

            try {
                const res = await fetch('/api/projects', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (data.success) {
                    SheetManager.close('applySheet');
                    applyForm.reset();
                    resetApplyPitchDeck();
                    renderApplyTeamMembers(0);
                    // Append new project card to container
                    const container = document.querySelector('.projects-list-container');
                    if (container) {
                        const newCard = createProjectCardElement(data.project);
                        container.insertAdjacentHTML('afterbegin', newCard);
                    }
                    // Update All count
                    const allPill = document.querySelector('.filter-pill[data-stage="All"]');
                    if (allPill) {
                        const currentNum = parseInt(allPill.textContent.replace(/\D/g, '')) || 0;
                        allPill.textContent = `All ${currentNum + 1}`;
                    }
                    setTimeout(() => openProjectDetails(data.project.id), 300);
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    // Stage Update Form Submit
    const stageForm = document.getElementById('stageUpdateForm');
    if (stageForm) {
        stageForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pid = document.getElementById('stageUpdateProjectId').value;
            const stage = document.getElementById('stageSelectInput').value;
            const remark = document.getElementById('stageRemarkInput').value;

            try {
                const res = await fetch(`/api/projects/${pid}/stage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ stage, remark })
                });
                const data = await res.json();

                if (data.success) {
                    SheetManager.close('updateStageSheet');
                    if (currentProject && currentProject.id == pid) {
                        currentProject = data.project;
                        currentProjectUpdates = data.updates;
                        renderProjectHeader(currentProject);
                        renderOverviewTab(currentProject);
                        renderUpdatesTab(currentProjectUpdates);
                    }
                    // Directly update the card in the list
                    const card = document.querySelector(`.project-card[data-id="${pid}"]`);
                    if (card) {
                        card.setAttribute('data-stage', stage);
                        const pill = card.querySelector('.status-pill');
                        if (pill) {
                            const stageClass = 'status-' + stage.toLowerCase().replace(/\s+/g, '-');
                            pill.className = `status-pill ${stageClass}`;
                            pill.innerHTML = `<span class="dot"></span>${escapeHtml(stage)}`;
                        }
                        const badge = card.querySelector('.stage-badge');
                        if (badge) {
                            badge.textContent = stage;
                            badge.className = `stage-badge ${data.project.stage_badge_color}`;
                        }
                    }
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    // Edit Overview Form Submit
    const editForm = document.getElementById('editOverviewForm');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pid = document.getElementById('editOverviewProjectId').value;
            const mentorInput = document.getElementById('editOverviewMentor');
            let catVal = document.getElementById('editOverviewCategory').value;
            if (catVal === 'Other') {
                const customCat = document.getElementById('editOverviewOtherCategory')?.value?.trim();
                catVal = customCat || 'Other';
            }

            const payload = {
                title: document.getElementById('editOverviewTitle').value,
                tagline: document.getElementById('editOverviewTagline').value,
                description: document.getElementById('editOverviewDesc').value,
                class_teacher: document.getElementById('editOverviewClassTeacher')?.value?.trim() || '',
                lead_name: document.getElementById('editOverviewLead').value,
                category: catVal,
                department: document.getElementById('editOverviewDepartment').value,
                mentor_name: mentorInput ? mentorInput.value : undefined,
                github_url: document.getElementById('editOverviewGithubUrl')?.value?.trim() || '',
                demo_url: document.getElementById('editOverviewDemoUrl')?.value?.trim() || ''
            };

            try {
                const res = await fetch(`/api/projects/${pid}/update`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (data.success) {
                    mobileProjectDetailCache.delete(Number(pid));
                    SheetManager.close('editOverviewSheet');
                    if (currentProject && currentProject.id == pid) {
                        currentProject = data.project;
                        renderProjectHeader(currentProject);
                        renderOverviewTab(currentProject);
                    }
                    const card = document.querySelector(`.project-card[data-id="${pid}"]`);
                    if (card) {
                        const titleEl = card.querySelector('.project-title');
                        if (titleEl) titleEl.textContent = payload.title;
                        const taglineEl = card.querySelector('.project-tagline');
                        if (taglineEl) taglineEl.textContent = payload.tagline;
                    }
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    // Add Update Form Submit
    const addUpdateForm = document.getElementById('addUpdateForm');
    if (addUpdateForm) {
        addUpdateForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pid = document.getElementById('addUpdateProjectId').value;
            const payload = {
                project_id: pid,
                title: document.getElementById('addUpdateTitle').value,
                description: document.getElementById('addUpdateDesc').value,
                type: document.getElementById('addUpdateType').value,
                icon_type: document.getElementById('addUpdateIcon').value,
                color: document.getElementById('addUpdateColor').value,
                author: 'Anand Barai (IIBC)'
            };

            try {
                const res = await fetch('/api/updates', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (data.success) {
                    SheetManager.close('addUpdateSheet');
                    currentProjectUpdates = data.updates;
                    renderUpdatesTab(currentProjectUpdates);
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    // Add Team Member Form Submit
    const addTeamForm = document.getElementById('addTeamForm');
    if (addTeamForm) {
        addTeamForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pid = document.getElementById('addTeamProjectId').value;
            const payload = {
                project_id: pid,
                name: document.getElementById('teamMemberName').value,
                role: document.getElementById('teamMemberRole').value,
                email: document.getElementById('teamMemberEmail').value,
                phone: (document.getElementById('teamMemberPhone') ? document.getElementById('teamMemberPhone').value : '') || '',
                department: document.getElementById('teamMemberDept').value,
                class: (document.getElementById('teamMemberClass') ? document.getElementById('teamMemberClass').value : '') || '',
                roll_number: (document.getElementById('teamMemberRoll') ? document.getElementById('teamMemberRoll').value : '') || '',
                batch: (document.getElementById('teamMemberBatch') ? document.getElementById('teamMemberBatch').value : '') || '',
                academic_year: (document.getElementById('teamMemberYear') ? document.getElementById('teamMemberYear').value : '') || ''
            };

            try {
                const res = await fetch('/api/team', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (data.success) {
                    SheetManager.close('addTeamSheet');
                    addTeamForm.reset();
                    currentProjectTeam = data.team;
                    renderTeamTab(currentProjectTeam);

                    if (data.project) {
                        currentProject = data.project;
                        renderProjectHeader(currentProject);
                        const card = document.querySelector(`.project-card[data-id="${currentProject.id}"]`);
                        if (card) {
                            const metaEl = card.querySelector('.project-meta span');
                            if (metaEl) metaEl.textContent = `Team of ${currentProject.team_size || currentProjectTeam.length} • ${currentProject.department}`;
                        }
                    }
                    showToastNotification('Team member added');
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    // Edit Team Member Form Submit
    const editTeamForm = document.getElementById('editTeamMemberForm');
    if (editTeamForm) {
        editTeamForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const memberId = document.getElementById('editTeamMemberId').value;
            const pid = document.getElementById('editTeamMemberProjectId').value;
            const payload = {
                project_id: pid,
                name: document.getElementById('editTeamMemberName').value,
                role: document.getElementById('editTeamMemberRole').value,
                email: document.getElementById('editTeamMemberEmail').value,
                phone: document.getElementById('editTeamMemberPhone').value,
                department: document.getElementById('editTeamMemberDept').value,
                class: (document.getElementById('editTeamMemberClass') ? document.getElementById('editTeamMemberClass').value : '') || '',
                roll_number: (document.getElementById('editTeamMemberRoll') ? document.getElementById('editTeamMemberRoll').value : '') || '',
                batch: (document.getElementById('editTeamMemberBatch') ? document.getElementById('editTeamMemberBatch').value : '') || '',
                academic_year: (document.getElementById('editTeamMemberYear') ? document.getElementById('editTeamMemberYear').value : '') || ''
            };

            try {
                const res = await fetch(`/api/team/${memberId}/update`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (data.success) {
                    SheetManager.close('editTeamMemberSheet');
                    currentProjectTeam = data.team;
                    renderTeamTab(currentProjectTeam);

                    if (data.project) {
                        currentProject = data.project;
                        renderProjectHeader(currentProject);
                        renderOverviewTab(currentProject);
                    }

                    showToastNotification('Team member details updated');
                } else {
                    alert(data.error || 'Failed to update member');
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    // Delete Project Form Submit (Single or Batch)
    const deleteForm = document.getElementById('deleteConfirmForm');
    if (deleteForm) {
        deleteForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rawPid = document.getElementById('deleteProjectIdInput').value;
            const pids = rawPid.split(',').map(s => s.trim()).filter(Boolean);
            let deletedCount = 0;

            for (const pid of pids) {
                try {
                    const res = await fetch(`/api/projects/${pid}/delete`, {
                        method: 'POST'
                    });
                    const data = await res.json();

                    if (data.success) {
                        deletedCount++;
                        const card = document.querySelector(`.project-card[data-id="${pid}"]`);
                        if (card) {
                            card.style.transition = 'all 0.3s ease';
                            card.style.opacity = '0';
                            card.style.transform = 'scale(0.9)';
                            setTimeout(() => card.remove(), 300);
                        }
                        if (currentProject && currentProject.id == pid) {
                            SheetManager.close('projectDetailSheet');
                        }
                    }
                } catch (err) {
                    console.error(err);
                }
            }

            SheetManager.close('deleteConfirmSheet');
            clearSelectedProjects();
            showToastNotification(`${deletedCount} project(s) deleted successfully`);
        });
    }

    // Schedule Meeting Form Submit
    const scheduleForm = document.getElementById('scheduleMeetingForm');
    if (scheduleForm) {
        scheduleForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rawPids = document.getElementById('scheduleMeetingProjectIds').value;
            const pids = rawPids.split(',').map(s => s.trim()).filter(Boolean);
            const meetingType = document.getElementById('scheduleMeetingType').value;
            const date = document.getElementById('scheduleMeetingDate').value;
            const time = document.getElementById('scheduleMeetingTime').value;
            const venue = document.getElementById('scheduleMeetingVenue').value;
            const attendees = document.getElementById('scheduleMeetingAttendees').value;
            const notes = document.getElementById('scheduleMeetingNotes').value.trim();

            for (const pid of pids) {
                try {
                    await fetch('/api/updates', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            project_id: pid,
                            title: `Meeting: ${meetingType}`,
                            description: `Scheduled on ${date} at ${time} (${venue}) with ${attendees}.${notes ? ' Agenda: ' + notes : ''}`,
                            type: 'Approvals',
                            icon_type: 'screen',
                            color: 'blue',
                            author: 'Anand Barai (IIBC)'
                        })
                    });
                } catch (err) {
                    console.error(err);
                }
            }

            SheetManager.close('scheduleMeetingSheet');
            clearSelectedProjects();
            showToastNotification(`Meeting scheduled for ${pids.length} project(s)`);
        });
    }

    // Assign Mentor Form Submit
    const assignMentorForm = document.getElementById('assignMentorForm');
    if (assignMentorForm) {
        assignMentorForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rawPids = document.getElementById('assignMentorProjectIds').value;
            const pids = rawPids.split(',').map(s => s.trim()).filter(Boolean);
            const select = document.getElementById('assignMentorSelect');
            const selectedOpt = select.options[select.selectedIndex];

            let mentorName = selectedOpt.value;
            let mentorRole = selectedOpt.getAttribute('data-role') || 'Faculty Mentor';
            let mentorEmail = selectedOpt.getAttribute('data-email') || '';
            const domain = document.getElementById('assignMentorDomain').value;
            const cadence = document.getElementById('assignMentorCadence').value;
            const notes = document.getElementById('assignMentorNotes').value.trim();

            if (mentorName === '__custom__') {
                mentorName = document.getElementById('customMentorName').value.trim() || 'Assigned Mentor';
                mentorRole = document.getElementById('customMentorRole').value.trim() || 'Faculty Mentor';
                mentorEmail = document.getElementById('customMentorEmail').value.trim() || '';
            }

            for (const pid of pids) {
                try {
                    // Update project record with mentor_name
                    await fetch(`/api/projects/${pid}/update`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ mentor_name: mentorName })
                    });

                    // Add mentor as team member
                    await fetch('/api/team', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            project_id: pid,
                            name: mentorName,
                            role: mentorRole,
                            email: mentorEmail,
                            department: domain,
                            is_lead: 0,
                            avatar_color: 'purple'
                        })
                    });

                    // Add to updates timeline
                    await fetch('/api/updates', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            project_id: pid,
                            title: `Mentor Assigned: ${mentorName}`,
                            description: `${mentorName} assigned as ${mentorRole} for ${domain} (${cadence}).${notes ? ' Instructions: ' + notes : ''}`,
                            type: 'Comments',
                            icon_type: 'users',
                            color: 'purple',
                            author: 'Anand Barai (IIBC)'
                        })
                    });
                } catch (err) {
                    console.error(err);
                }
            }

            if (currentProject && (pids.includes(String(currentProject.id)) || rawPids == currentProject.id)) {
                currentProject.mentor_name = mentorName;
                renderOverviewTab(currentProject);
                if (currentProjectTeam) {
                    currentProjectTeam.push({
                        id: Date.now(),
                        project_id: currentProject.id,
                        name: mentorName,
                        role: mentorRole,
                        email: mentorEmail,
                        department: domain,
                        is_lead: 0,
                        avatar_color: 'purple'
                    });
                    renderTeamTab(currentProjectTeam);
                }
            }

            SheetManager.close('assignMentorSheet');
            clearSelectedProjects();
            showToastNotification(`Mentor ${mentorName} assigned to ${pids.length} project(s)`);
        });
    }
}

/**
 * Remove Team Member
 */
async function deleteTeamMember(memberId) {
    if (!currentProject || !confirm('Remove this team member?')) return;

    try {
        const res = await fetch(`/api/team/${memberId}/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project_id: currentProject.id })
        });
        const data = await res.json();

        if (data.success) {
            currentProjectTeam = data.team;
            renderTeamTab(currentProjectTeam);
        }
    } catch (err) {
        console.error(err);
    }
}

/* ==========================================================================
   STUDENT PROJECT REGISTRATION LINK & CAMPAIGN MANAGEMENT
   ========================================================================== */

let activeRegistrationCampaign = null;
let currentLinkFormat = 'live'; // 'live', 'public', 'lan'
const LIVE_TUNNEL_URL = 'https://chips-heroes-minimize-scsi.trycloudflare.com';
const OFFICIAL_DOMAIN = 'https://incubation.iibc.ac.in';
const LAN_IP = '10.87.238.129:8080';

// Retrieve saved custom domain or fallback to live tunnel URL
let customAdjustedDomain = localStorage.getItem('iibc_custom_domain') || LIVE_TUNNEL_URL;

function getFormattedUrl(token, format = currentLinkFormat) {
    if (!token) return '';
    const origin = window.location.origin;
    return `${origin}/register/${token}`;
}

function switchLinkFormat(format) {
    currentLinkFormat = format;
    ['tabFormatLive', 'tabFormatPublic', 'tabFormatLan'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.style.background = 'transparent';
            btn.style.color = '#6D28D9';
        }
    });

    const activeBtn = document.getElementById(format === 'live' ? 'tabFormatLive' : (format === 'public' ? 'tabFormatPublic' : 'tabFormatLan'));
    if (activeBtn) {
        activeBtn.style.background = '#7C3AED';
        activeBtn.style.color = '#FFFFFF';
    }

    if (activeRegistrationCampaign) {
        const url = getFormattedUrl(activeRegistrationCampaign.token, format);
        const urlInput = document.getElementById('activeLinkUrlInput');
        if (urlInput) urlInput.value = url;
    }
}

function toggleCustomDomainBox() {
    const box = document.getElementById('customDomainBox');
    const input = document.getElementById('adjustableDomainInput');
    if (!box) return;
    const isHidden = box.style.display === 'none' || !box.style.display;
    box.style.display = isHidden ? 'block' : 'none';
    if (isHidden && input) {
        input.value = customAdjustedDomain || LIVE_TUNNEL_URL;
        input.focus();
    }
}

function handleAdjustableDomainChange(val) {
    val = (val || '').trim().replace(/\/+$/, '');
    if (val) {
        customAdjustedDomain = val;
        localStorage.setItem('iibc_custom_domain', val);
        if (activeRegistrationCampaign && currentLinkFormat === 'live') {
            const url = getFormattedUrl(activeRegistrationCampaign.token, 'live');
            const urlInput = document.getElementById('activeLinkUrlInput');
            if (urlInput) urlInput.value = url;
        }
    }
}

function saveAdjustedDomain() {
    const input = document.getElementById('adjustableDomainInput');
    const val = (input?.value || '').trim().replace(/\/+$/, '');
    if (val) {
        customAdjustedDomain = val;
        localStorage.setItem('iibc_custom_domain', val);
        switchLinkFormat('live');
        showToastNotification('Target link domain updated: ' + val);
    }
}

function shareOnWhatsApp() {
    if (!activeRegistrationCampaign) return;
    const url = document.getElementById('activeLinkUrlInput')?.value || getFormattedUrl(activeRegistrationCampaign.token, currentLinkFormat);
    const title = activeRegistrationCampaign.title || 'IIBC College Incubation Program';

    const message = `🎓 *${title}*\n*Student Startup Project Registration*\n\nDear Students,\nSubmit your innovative project or startup proposal for incubation evaluation, lab resources, and seed funding support.\n\n🔗 *Click here to register your project:* \n${url}\n\n📌 *Details:*\n• Team Size: Up to 4 members\n• Presentation: Pitch Deck (.pptx / .pdf, max 12 slides)\n• Evaluation: Shri Sunil Rane Sir and IIBC Incubation Committee\n\n— *IIBC Incubation Cell*`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(waUrl, '_blank');
}

function shareOnEmail() {
    if (!activeRegistrationCampaign) return;
    const url = document.getElementById('activeLinkUrlInput')?.value || getFormattedUrl(activeRegistrationCampaign.token, currentLinkFormat);
    const title = activeRegistrationCampaign.title || 'IIBC College Incubation Program';

    const subject = encodeURIComponent(`Student Startup Project Registration: ${title}`);
    const body = encodeURIComponent(
        `Dear Students,\n\n` +
        `You are invited to submit your innovative startup project proposal for pre-incubation review, faculty mentorship, lab access, and seed grant funding.\n\n` +
        `Registration Link:\n${url}\n\n` +
        `Guidelines:\n` +
        `• Team Size: Up to 4 members\n` +
        `• Pitch Deck: PPTX or PDF format\n\n` +
        `Best regards,\nIIBC Incubation Cell & Center for Innovation`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
}

function selectAddProjectChoice(choice) {
    SheetManager.close('addProjectOptionsSheet');
    setTimeout(() => {
        if (choice === 'manual') {
            SheetManager.open('applySheet');
            refreshMobileMentorDropdowns();
        } else if (choice === 'link') {
            openRegistrationLinkSheet();
        }
    }, 200);
}

async function openRegistrationLinkSheet() {
    SheetManager.open('registrationLinkSheet');
    await loadRegistrationLinks();
}

async function loadRegistrationLinks() {
    try {
        const res = await fetch('/api/registration-links');
        const data = await res.json();
        if (data.success && data.links && data.links.length > 0) {
            // Pick the first active link, or first link
            const active = data.links.find(l => parseInt(l.is_active, 10) === 1) || data.links[0];
            activeRegistrationCampaign = active;
            renderRegistrationCampaign(active);
        } else {
            document.getElementById('activeLinkTitle').textContent = 'No Registration Links Active';
            document.getElementById('activeLinkUrlInput').value = '';
        }
    } catch (err) {
        console.error('Failed to load registration links:', err);
    }
}

function renderRegistrationCampaign(campaign) {
    if (!campaign) return;
    activeRegistrationCampaign = campaign;

    const fullUrl = campaign.token
        ? `${window.location.origin}/register/${campaign.token}`
        : (campaign.public_url || getFormattedUrl(campaign.token, currentLinkFormat));

    const titleEl = document.getElementById('activeLinkTitle');
    if (titleEl) titleEl.textContent = campaign.title;

    const urlInput = document.getElementById('activeLinkUrlInput');
    if (urlInput) urlInput.value = fullUrl;

    const previewLink = document.getElementById('btnPreviewPublicForm');
    if (previewLink) previewLink.href = `/register/${campaign.token}?preview=1`;

    const subCountBtn = document.getElementById('btnSubmissionsCountLabel');
    if (subCountBtn) subCountBtn.textContent = `View Submissions (${campaign.submission_count || 0})`;

    const isActive = parseInt(campaign.is_active, 10) === 1;
    updateCampaignStatusUI(isActive);

    const deadlineEl = document.getElementById('activeLinkDeadline');
    if (deadlineEl) {
        if (campaign.deadline) {
            const d = new Date(campaign.deadline);
            deadlineEl.textContent = `Deadline: ${d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
        } else {
            deadlineEl.textContent = 'Deadline: Open (No deadline set)';
        }
    }

    // Populate form fields for editing
    const idInput = document.getElementById('configLinkId');
    if (idInput) idInput.value = campaign.id;
    const formTitle = document.getElementById('configTitle');
    if (formTitle) formTitle.value = campaign.title;
    const formInst = document.getElementById('configInstructions');
    if (formInst) formInst.value = campaign.instructions || '';

    // Update custom deadline display
    const rawDeadline = campaign.deadline ? campaign.deadline.slice(0, 16) : '';
    const formDeadline = document.getElementById('configDeadline');
    if (formDeadline) formDeadline.value = rawDeadline;
    updateCustomDeadlineDisplay(rawDeadline);

    const formMax = document.getElementById('configMaxSub');
    if (formMax) formMax.value = campaign.maximum_submissions || campaign.max_submissions || '';
    const formStatus = document.getElementById('configStatus');
    if (formStatus) formStatus.value = campaign.is_active;
}

// -------------------------------------------------------------
// Custom Interactive Calendar & Time Picker Controller (Image 3 Fix)
// -------------------------------------------------------------
let customPickerState = {
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth(),
    selectedDate: null,
    selectedHour: '11',
    selectedMinute: '59',
    selectedAmPm: 'PM'
};

function formatDisplayDate(isoStr) {
    if (!isoStr) return 'No deadline set (Open)';
    try {
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return isoStr;
        return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) + ' • ' +
            d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch (e) {
        return isoStr;
    }
}

function updateCustomDeadlineDisplay(isoStr) {
    const hidden = document.getElementById('configDeadline');
    const textEl = document.getElementById('customDeadlineDisplayText');
    const clearBtn = document.getElementById('btnClearDeadline');
    if (hidden) hidden.value = isoStr || '';
    if (textEl) {
        textEl.textContent = formatDisplayDate(isoStr);
        textEl.style.color = isoStr ? '#0F172A' : '#64748B';
    }
    if (clearBtn) clearBtn.style.display = isoStr ? 'inline-block' : 'none';
}

function initCustomPickerFromIso(isoStr) {
    let d = new Date();
    if (isoStr) {
        const parsed = new Date(isoStr);
        if (!isNaN(parsed.getTime())) d = parsed;
    }
    customPickerState.currentYear = d.getFullYear();
    customPickerState.currentMonth = d.getMonth();

    if (isoStr) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        customPickerState.selectedDate = `${y}-${m}-${day}`;

        let hours = d.getHours();
        const minutes = d.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        customPickerState.selectedHour = String(hours).padStart(2, '0');
        customPickerState.selectedMinute = String(minutes).padStart(2, '0');
        customPickerState.selectedAmPm = ampm;
    } else {
        customPickerState.selectedDate = null;
        customPickerState.selectedHour = '11';
        customPickerState.selectedMinute = '59';
        customPickerState.selectedAmPm = 'PM';
    }
    syncTimeInputs();
    renderCustomCalendar();
}

function syncTimeInputs() {
    const hSel = document.getElementById('calHourSelect');
    const mSel = document.getElementById('calMinuteSelect');
    const amBtn = document.getElementById('calAmBtn');
    const pmBtn = document.getElementById('calPmBtn');
    if (hSel) hSel.value = customPickerState.selectedHour;
    if (mSel) {
        let exists = false;
        for (let i = 0; i < mSel.options.length; i++) {
            if (mSel.options[i].value === customPickerState.selectedMinute) { exists = true; break; }
        }
        if (!exists) {
            const opt = document.createElement('option');
            opt.value = customPickerState.selectedMinute;
            opt.textContent = customPickerState.selectedMinute;
            mSel.appendChild(opt);
        }
        mSel.value = customPickerState.selectedMinute;
    }
    if (amBtn && pmBtn) {
        if (customPickerState.selectedAmPm === 'AM') {
            amBtn.style.background = '#7B1113'; amBtn.style.color = '#FFFFFF';
            pmBtn.style.background = '#FFFFFF'; pmBtn.style.color = '#64748B';
        } else {
            pmBtn.style.background = '#7B1113'; pmBtn.style.color = '#FFFFFF';
            amBtn.style.background = '#FFFFFF'; amBtn.style.color = '#64748B';
        }
    }
}

function toggleCustomDatePicker(e) {
    if (e) e.stopPropagation();
    const popup = document.getElementById('customDatePickerPopup');
    const chevron = document.getElementById('customDeadlineChevron');
    if (!popup) return;
    const isVisible = popup.style.display === 'block';
    if (isVisible) {
        closeCustomDatePicker();
    } else {
        const currentIso = document.getElementById('configDeadline')?.value;
        initCustomPickerFromIso(currentIso);
        popup.style.display = 'block';
        if (chevron) chevron.style.transform = 'rotate(180deg)';
    }
}

function closeCustomDatePicker() {
    const popup = document.getElementById('customDatePickerPopup');
    const chevron = document.getElementById('customDeadlineChevron');
    if (popup) popup.style.display = 'none';
    if (chevron) chevron.style.transform = 'rotate(0deg)';
    commitPickerValue();
}

function commitPickerValue() {
    if (!customPickerState.selectedDate) {
        updateCustomDeadlineDisplay('');
        return;
    }
    let h = parseInt(customPickerState.selectedHour, 10);
    if (customPickerState.selectedAmPm === 'PM' && h < 12) h += 12;
    if (customPickerState.selectedAmPm === 'AM' && h === 12) h = 0;
    const hStr = String(h).padStart(2, '0');
    const mStr = String(customPickerState.selectedMinute).padStart(2, '0');
    const isoVal = `${customPickerState.selectedDate}T${hStr}:${mStr}`;
    updateCustomDeadlineDisplay(isoVal);
}

function renderCustomCalendar() {
    const grid = document.getElementById('calendarDaysGrid');
    const label = document.getElementById('calendarCurrentMonthLabel');
    if (!grid || !label) return;

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    label.textContent = `${monthNames[customPickerState.currentMonth]} ${customPickerState.currentYear}`;

    const firstDayIndex = new Date(customPickerState.currentYear, customPickerState.currentMonth, 1).getDay();
    const daysInMonth = new Date(customPickerState.currentYear, customPickerState.currentMonth + 1, 0).getDate();
    const prevMonthDays = new Date(customPickerState.currentYear, customPickerState.currentMonth, 0).getDate();

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let html = '';

    for (let i = firstDayIndex - 1; i >= 0; i--) {
        const dNum = prevMonthDays - i;
        html += `<button type="button" disabled style="height: 28px; border: none; background: transparent; color: #CBD5E1; font-size: 11px; cursor: default;">${dNum}</button>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const mStr = String(customPickerState.currentMonth + 1).padStart(2, '0');
        const dStr = String(day).padStart(2, '0');
        const dateStr = `${customPickerState.currentYear}-${mStr}-${dStr}`;
        const isSelected = (customPickerState.selectedDate === dateStr);
        const isToday = (todayStr === dateStr);

        let bg = 'transparent';
        let color = '#0F172A';
        let border = '1px solid transparent';
        let fw = '600';

        if (isSelected) {
            bg = '#7B1113';
            color = '#FFFFFF';
            fw = '700';
        } else if (isToday) {
            border = '1px solid #7B1113';
            color = '#7B1113';
            fw = '700';
        }

        html += `<button type="button" onclick="selectCalendarDay('${dateStr}')" style="height: 28px; border-radius: 7px; border: ${border}; background: ${bg}; color: ${color}; font-size: 11.5px; font-weight: ${fw}; cursor: pointer; transition: all 0.15s ease; display: flex; align-items: center; justify-content: center;">${day}</button>`;
    }

    grid.innerHTML = html;
}

function selectCalendarDay(dateStr) {
    customPickerState.selectedDate = dateStr;
    renderCustomCalendar();
    commitPickerValue();
}

function navigateCustomCalendarMonth(delta) {
    customPickerState.currentMonth += delta;
    if (customPickerState.currentMonth < 0) {
        customPickerState.currentMonth = 11;
        customPickerState.currentYear -= 1;
    } else if (customPickerState.currentMonth > 11) {
        customPickerState.currentMonth = 0;
        customPickerState.currentYear += 1;
    }
    renderCustomCalendar();
}

function handleTimeChange() {
    const hSel = document.getElementById('calHourSelect');
    const mSel = document.getElementById('calMinuteSelect');
    if (hSel) customPickerState.selectedHour = hSel.value;
    if (mSel) customPickerState.selectedMinute = mSel.value;
    commitPickerValue();
}

function setAmPm(ampm) {
    customPickerState.selectedAmPm = ampm;
    syncTimeInputs();
    commitPickerValue();
}

function setQuickTime(hours, minutes) {
    const ampm = hours >= 12 ? 'PM' : 'AM';
    let h = hours % 12;
    h = h ? h : 12;
    customPickerState.selectedHour = String(h).padStart(2, '0');
    customPickerState.selectedMinute = String(minutes).padStart(2, '0');
    customPickerState.selectedAmPm = ampm;
    syncTimeInputs();
    commitPickerValue();
}

function applyDeadlinePreset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(23, 59, 0, 0);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    customPickerState.selectedDate = `${y}-${m}-${day}`;
    customPickerState.currentYear = y;
    customPickerState.currentMonth = d.getMonth();
    customPickerState.selectedHour = '11';
    customPickerState.selectedMinute = '59';
    customPickerState.selectedAmPm = 'PM';
    syncTimeInputs();
    renderCustomCalendar();
    commitPickerValue();
    closeCustomDatePicker();
}

function clearCustomDeadline(e) {
    if (e) e.stopPropagation();
    customPickerState.selectedDate = null;
    updateCustomDeadlineDisplay('');
    renderCustomCalendar();
    const popup = document.getElementById('customDatePickerPopup');
    if (popup) popup.style.display = 'none';
    const chevron = document.getElementById('customDeadlineChevron');
    if (chevron) chevron.style.transform = 'rotate(0deg)';
}

// Close datepicker on outside click
document.addEventListener('click', (e) => {
    const popup = document.getElementById('customDatePickerPopup');
    const trigger = document.getElementById('customDeadlineTrigger');
    if (popup && popup.style.display === 'block') {
        if (!popup.contains(e.target) && !trigger?.contains(e.target)) {
            closeCustomDatePicker();
        }
    }
});

function copyRegistrationLinkToClipboard() {
    const input = document.getElementById('activeLinkUrlInput');
    if (!input || !input.value) return;
    input.select();
    navigator.clipboard.writeText(input.value).then(() => {
        showToastNotification('Public registration link copied to clipboard!');
    }).catch(() => {
        document.execCommand('copy');
        showToastNotification('Public registration link copied!');
    });
}

function shareRegistrationLink() {
    const input = document.getElementById('activeLinkUrlInput');
    const url = input ? input.value : '';
    const title = activeRegistrationCampaign?.title || 'IIBC Project Registration';

    if (navigator.share) {
        navigator.share({
            title: title,
            text: 'Submit your startup project to IIBC Incubation:',
            url: url
        }).catch(() => { });
    } else {
        copyRegistrationLinkToClipboard();
    }
}

function updateCampaignStatusUI(isActive) {
    const dot = document.getElementById('activeLinkStatusDot');
    const btnActive = document.getElementById('btnLinkStatusActive');
    const btnPause = document.getElementById('btnLinkStatusPause');

    if (dot) {
        dot.style.background = isActive ? '#10B981' : '#94A3B8';
    }

    if (btnActive) {
        if (isActive) {
            btnActive.style.color = '#15803D';
            btnActive.style.background = '#DCFCE7';
            btnActive.style.borderColor = '#86EFAC';
            btnActive.style.fontWeight = '700';
        } else {
            btnActive.style.color = '#64748B';
            btnActive.style.background = '#FFFFFF';
            btnActive.style.borderColor = '#CBD5E1';
            btnActive.style.fontWeight = '600';
        }
    }

    if (btnPause) {
        if (!isActive) {
            btnPause.style.color = '#15803D';
            btnPause.style.background = '#DCFCE7';
            btnPause.style.borderColor = '#86EFAC';
            btnPause.style.fontWeight = '700';
        } else {
            btnPause.style.color = '#64748B';
            btnPause.style.background = '#FFFFFF';
            btnPause.style.borderColor = '#CBD5E1';
            btnPause.style.fontWeight = '600';
        }
    }

    // Support legacy elements if present
    const statusPill = document.getElementById('activeLinkStatusPill');
    const toggleBtn = document.getElementById('btnToggleLinkActive');
    if (statusPill) {
        statusPill.textContent = isActive ? 'Active' : 'Paused';
        statusPill.style.color = isActive ? '#15803D' : '#64748B';
        statusPill.style.background = isActive ? '#DCFCE7' : '#F1F5F9';
        statusPill.style.borderColor = isActive ? '#86EFAC' : '#E2E8F0';
    }
    if (toggleBtn) {
        toggleBtn.textContent = isActive ? 'Pause' : 'Activate';
        toggleBtn.style.color = isActive ? '#475569' : '#15803D';
    }
}

async function setCampaignActiveStatus(targetActive) {
    if (!activeRegistrationCampaign) return;
    const currentActive = parseInt(activeRegistrationCampaign.is_active, 10) === 1;

    // Immediately reflect state change in UI
    updateCampaignStatusUI(targetActive);

    const formStatus = document.getElementById('configStatus');
    if (formStatus) formStatus.value = targetActive ? '1' : '0';

    if (currentActive === targetActive) {
        return;
    }

    try {
        const res = await fetch(`/api/registration-links/${activeRegistrationCampaign.id}/toggle`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_active: targetActive ? 1 : 0 })
        });
        const data = await res.json();
        if (data.success) {
            mobileProjectDetailCache.delete(Number(currentProject.id));
            if (Array.isArray(data.updates)) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            if (data.stage) {
                currentProject.stage = data.stage;
                renderProjectHeader(currentProject);
                renderStepper(data.stage);
            }
            activeRegistrationCampaign.is_active = targetActive ? 1 : 0;
            showToastNotification(`Campaign is now ${targetActive ? 'Active' : 'Paused'}`);
            await loadRegistrationLinks();
        } else {
            updateCampaignStatusUI(currentActive);
        }
    } catch (err) {
        console.error(err);
        updateCampaignStatusUI(currentActive);
    }
}

async function toggleCurrentLinkActiveState() {
    if (!activeRegistrationCampaign) return;
    const isActive = parseInt(activeRegistrationCampaign.is_active, 10) === 1;
    await setCampaignActiveStatus(!isActive);
}

window.updateCampaignStatusUI = updateCampaignStatusUI;
window.setCampaignActiveStatus = setCampaignActiveStatus;
window.toggleCurrentLinkActiveState = toggleCurrentLinkActiveState;

function toggleNewCampaignForm() {
    const form = document.getElementById('campaignConfigForm');
    const btn = document.getElementById('btnToggleNewCampaign');
    const idInput = document.getElementById('configLinkId');
    if (!form) return;

    if (idInput && idInput.value) {
        // Clear for new
        idInput.value = '';
        document.getElementById('configTitle').value = '';
        document.getElementById('configInstructions').value = '';
        document.getElementById('configDeadline').value = '';
        updateCustomDeadlineDisplay('');
        document.getElementById('configMaxSub').value = '';
        document.getElementById('configStatus').value = '1';
        if (btn) btn.textContent = '← Cancel New';
    } else {
        // Restore active
        if (activeRegistrationCampaign) {
            renderRegistrationCampaign(activeRegistrationCampaign);
        }
        if (btn) btn.textContent = '+ Create New Campaign';
    }
}

async function openLinkSubmissionsSheet() {
    if (!activeRegistrationCampaign) return;
    SheetManager.open('registrationSubmissionsSheet');

    const container = document.getElementById('linkSubmissionsListContainer');
    const desc = document.getElementById('regSubmissionsMetaDesc');
    if (desc) desc.textContent = `External submissions for: ${activeRegistrationCampaign.title}`;
    if (container) container.innerHTML = '<div style="text-align: center; padding: 20px; color: #64748B;">Loading submissions...</div>';

    try {
        const res = await fetch(`/api/registration-links/${activeRegistrationCampaign.id}/submissions`);
        const data = await res.json();

        if (!data.success || !data.submissions || data.submissions.length === 0) {
            if (container) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 36px 16px; color: #94A3B8;">
                        <div style="font-size: 32px; margin-bottom: 8px;">📭</div>
                        <div style="font-size: 14px; font-weight: 700; color: #475569;">No Submissions Yet</div>
                        <p style="font-size: 12px; margin: 4px 0 0 0;">Share the registration link with students to receive project ideas here.</p>
                    </div>
                `;
            }
            return;
        }

        let html = '';
        data.submissions.forEach(sub => {
            const rawDate = sub.submission_date || sub.submitted_at || sub.created_at;
            const d = rawDate ? new Date(rawDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
            const status = sub.submission_status || sub.status || 'Pending Review';
            const studentName = sub.student_name || sub.leader_name || 'Student Lead';
            const studentEmail = sub.student_email || sub.leader_email || '';
            const studentContact = sub.student_contact || sub.leader_phone || '';
            const projectTitle = sub.project_title || sub.title || 'Untitled Project';
            const dept = sub.department || sub.leader_department || 'General';

            let statusBg = '#FEF3C7';
            let statusColor = '#B45309';
            let statusBorder = '#FDE68A';
            if (status === 'Approved') {
                statusBg = '#DCFCE7';
                statusColor = '#15803D';
                statusBorder = '#86EFAC';
            } else if (status === 'Rejected') {
                statusBg = '#FEE2E2';
                statusColor = '#B91C1C';
                statusBorder = '#FECACA';
            }

            html += `
                <div style="background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 14px; padding: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
                        <span style="font-size: 11px; font-weight: 800; color: #7B1113; font-family: monospace; background: #FDF2F2; border: 1px solid #FECDD3; padding: 2.5px 8px; border-radius: 6px;">
                            ${sub.reference_number || sub.registration_reference || 'REG'}
                        </span>
                        <span style="font-size: 11px; font-weight: 700; color: ${statusColor}; background: ${statusBg}; border: 1px solid ${statusBorder}; padding: 2.5px 8px; border-radius: 9999px;">
                            ${status}
                        </span>
                    </div>

                    <div style="font-size: 14.5px; font-weight: 800; color: #0F172A; margin-bottom: 4px; line-height: 1.3;">
                        ${projectTitle}
                    </div>

                    <div style="font-size: 12px; color: #475569; margin-bottom: 8px; line-height: 1.45;">
                        <div>Student: <strong style="color: #0F172A;">${studentName}</strong> ${studentEmail ? `(${studentEmail})` : ''}</div>
                        ${studentContact ? `<div>Contact: <span style="color: #64748B;">${studentContact}</span></div>` : ''}
                        <div>Dept: <span style="font-weight: 600; color: #334155;">${dept}</span> • Team: <span style="font-weight: 600; color: #334155;">${sub.team_size || 1} Members</span></div>
                    </div>

                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; border-top: 1px solid #F1F5F9; padding-top: 10px; font-size: 11px; color: #94A3B8;">
                        <span>Received ${d}</span>
                        <div style="display: flex; align-items: center; gap: 6px;">
                            ${status !== 'Approved' ? `
                                <button type="button" onclick="handleAdminSubmissionStatus(${sub.id}, 'Approved')" style="background: #15803D; color: #FFFFFF; border: none; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 3px;">
                                    ✓ Approve
                                </button>
                            ` : ''}
                            ${status !== 'Rejected' ? `
                                <button type="button" onclick="handleAdminSubmissionStatus(${sub.id}, 'Rejected')" style="background: #DC2626; color: #FFFFFF; border: none; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 3px;">
                                    ✕ Reject
                                </button>
                            ` : ''}
                            ${sub.project_id ? `
                                <button type="button" onclick="SheetManager.close('registrationSubmissionsSheet'); openProjectDetails(${sub.project_id});" style="background: #F8FAFC; border: 1px solid #CBD5E1; color: #7B1113; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer;">
                                    Open in CRM ↗
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        });
        if (container) container.innerHTML = html;
    } catch (err) {
        console.error(err);
        if (container) container.innerHTML = '<div style="color: #EF4444; padding: 16px;">Failed to load submissions</div>';
    }
}

async function handleAdminSubmissionStatus(submissionId, targetStatus) {
    try {
        const res = await fetch(`/api/registration-submissions/${submissionId}/status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: targetStatus })
        });
        const data = await res.json();
        if (data.success) {
            mobileProjectDetailCache.delete(Number(currentProject.id));
            if (Array.isArray(data.updates)) {
                currentProjectUpdates = data.updates;
                renderUpdatesTab(currentProjectUpdates);
            }
            if (data.stage) {
                currentProject.stage = data.stage;
                renderProjectHeader(currentProject);
                renderStepper(data.stage);
            }
            showToastNotification(`Submission marked as ${targetStatus}`);
            await openLinkSubmissionsSheet();
            if (typeof loadProjects === 'function') {
                loadProjects();
            }
        } else {
            alert(data.error || 'Failed to update submission status');
        }
    } catch (err) {
        console.error(err);
    }
}
window.handleAdminSubmissionStatus = handleAdminSubmissionStatus;

// Campaign Form submission listener
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('campaignConfigForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('configLinkId')?.value;
            const title = document.getElementById('configTitle')?.value?.trim();
            const instructions = document.getElementById('configInstructions')?.value?.trim();
            const deadline = document.getElementById('configDeadline')?.value;
            const maxSub = document.getElementById('configMaxSub')?.value;
            const status = document.getElementById('configStatus')?.value || (activeRegistrationCampaign ? activeRegistrationCampaign.is_active : 1);

            const payload = {
                title: title,
                instructions: instructions,
                deadline: deadline || null,
                max_submissions: maxSub ? parseInt(maxSub, 10) : null,
                maximum_submissions: maxSub ? parseInt(maxSub, 10) : null,
                is_active: parseInt(status || 1, 10)
            };

            try {
                let url = '/api/registration-links';
                if (id) {
                    url = `/api/registration-links/${id}/update`;
                }

                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success) {
                    showToastNotification(id ? 'Campaign settings updated!' : 'New campaign link created!');
                    await loadRegistrationLinks();
                } else {
                    alert(data.error || 'Failed to save campaign settings');
                }
            } catch (err) {
                console.error(err);
            }
        });
    }
});

/**
 * ============================================================================
 * SLIDE PRESENTATION & PDF PREVIEW ENGINE (AUM CRM)
 * ============================================================================
 */

let activePdfPresentation = null;
let activeSlidePresentationData = null;

function formatFileSize(bytes) {
    if (!bytes || isNaN(bytes) || bytes <= 0) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `(${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${sizes[i]})`;
}

let currentFeaturedSlideIndex = 1;

/**
 * Render Project Slide Deck (Overview Tab Presentation Card)
 */
async function renderProjectSlideDeck(project) {
    if (!project) return;

    currentFeaturedSlideIndex = 1;
    activePdfPresentation = null;
    activeSlidePresentationData = null;

    const carousel = document.getElementById('projectSlideCarousel');
    const badge = document.getElementById('projectPresentationBadge');
    const fileNameEl = document.getElementById('modalPitchDeckFileName');
    const fileSizeEl = document.getElementById('modalPitchDeckFileSize');
    const iconEl = document.getElementById('modalPitchDeckIcon');
    const downloadBtn = document.getElementById('btnDownloadPitchDeck');
    const featuredViewport = document.getElementById('featuredSlideViewport');
    const counterEl = document.getElementById('featuredSlideCounter');

    // Extract file info
    const docs = Array.isArray(project.documents) ? project.documents : [];
    const pitchDoc = docs.find((d) => String(d.document_type || '') === 'pitch_deck')
        || docs.find((d) => String(d.original_name || '').toLowerCase().endsWith('.pdf'))
        || docs[0]
        || null;
    const fileName = project.pitch_deck_file || pitchDoc?.original_name || (project.title ? `${project.title.replace(/\s+/g, '_')}_Pitch_Deck.pptx` : 'Pitch_Deck.pptx');
    let fileUrl = project.pitch_deck_url || (pitchDoc?.stored_filename ? `/api/uploads/registrations/${pitchDoc.stored_filename}` : '');
    if (fileUrl.startsWith('/storage/uploads/registrations/')) {
        fileUrl = fileUrl.replace('/storage/uploads/registrations/', '/api/uploads/registrations/');
    }
    const fileExt = (project.pitch_deck_type || fileName.split('.').pop() || (fileUrl ? fileUrl.split('.').pop() : '') || 'pptx').toLowerCase();
    const fileSize = project.pitch_deck_size || pitchDoc?.file_size || 0;
    const isPdf = fileExt === 'pdf' || fileName.toLowerCase().endsWith('.pdf') || fileUrl.toLowerCase().endsWith('.pdf') || String(pitchDoc?.mime_type || '').toLowerCase().includes('pdf');

    if (fileNameEl) fileNameEl.textContent = fileName;
    if (fileSizeEl) fileSizeEl.textContent = formatFileSize(fileSize);

    // Update Download Button
    if (downloadBtn) {
        if (fileUrl) {
            downloadBtn.href = fileUrl;
            downloadBtn.download = fileName;
            downloadBtn.style.display = 'inline-flex';
        } else {
            downloadBtn.href = '#';
            downloadBtn.removeAttribute('download');
            downloadBtn.style.display = 'none';
        }
    }

    // Set file type icon
    if (iconEl) {
        if (fileExt === 'pdf') {
            iconEl.innerHTML = `
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="9" y1="13" x2="15" y2="13"></line>
                    <line x1="9" y1="17" x2="12" y2="17"></line>
                </svg>
            `;
        } else {
            iconEl.innerHTML = `
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7B1113" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
            `;
        }
    }

    // If PDF file exists and PDF.js is available:
    if (isPdf && fileUrl) {
        if (!window.pdfjsLib) {
            for (let w = 0; w < 30; w++) {
                await new Promise((r) => setTimeout(r, 100));
                if (window.pdfjsLib) break;
            }
        }
    }
    if (isPdf && fileUrl && window.pdfjsLib) {
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js';
        }
        if (badge) {
            badge.textContent = 'PDF • Loading...';
            badge.style.background = '#FEF2F2';
            badge.style.color = '#7B1113';
            badge.style.border = '1px solid #FECDD3';
            badge.style.fontWeight = '700';
        }

        if (featuredViewport) {
            featuredViewport.innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #FFFFFF; font-size: 12px; font-weight: 600;">
                    <div class="spinner" style="width: 22px; height: 22px; border: 2.5px solid rgba(255,255,255,0.25); border-top-color: #EBA73C; border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
                    <span>Loading presentation slide 1...</span>
                </div>
            `;
        }

        try {
            const loadingTask = pdfjsLib.getDocument(fileUrl);
            const pdfDoc = await loadingTask.promise;

            activePdfPresentation = {
                doc: pdfDoc,
                numPages: pdfDoc.numPages,
                url: fileUrl,
                fileName: fileName,
                project: project,
                currentPage: 1
            };

            if (badge) {
                badge.textContent = `PDF • ${pdfDoc.numPages} Slides`;
                badge.style.background = '#FEF3C7';
                badge.style.color = '#92400E';
                badge.style.border = '1px solid #FDE68A';
            }

            if (counterEl) {
                counterEl.textContent = `Slide 1 of ${pdfDoc.numPages}`;
            }

            // Render Featured Slide 1
            await renderFeaturedPdfSlide(1);

            // Render compact thumbnail strip below
            if (carousel) {
                carousel.innerHTML = '';
                const maxThumbnails = Math.min(pdfDoc.numPages, 12);

                for (let pageNum = 1; pageNum <= maxThumbnails; pageNum++) {
                    const card = document.createElement('div');
                    card.className = `slide-thumb-card thumb-page-${pageNum} ${pageNum === 1 ? 'active' : ''}`;
                    card.style.cssText = 'flex: 0 0 92px !important; width: 92px !important; min-width: 92px !important; max-width: 92px !important; height: 52px !important; min-height: 52px !important; max-height: 52px !important; background: #0F172A !important; border: ' + (pageNum === 1 ? '2px solid #EBA73C' : '1.5px solid #334155') + ' !important; border-radius: 8px !important; overflow: hidden !important; position: relative !important; box-shadow: 0 1px 3px rgba(0,0,0,0.08) !important; cursor: pointer !important; flex-shrink: 0 !important; box-sizing: border-box !important;';
                    card.title = `Switch to Slide ${pageNum}`;
                    card.onclick = (e) => {
                        e.stopPropagation();
                        switchFeaturedSlide(pageNum);
                    };

                    const canvas = document.createElement('canvas');
                    canvas.id = `carousel-slide-canvas-${pageNum}`;
                    canvas.style.cssText = 'display: block; width: 100%; height: 100%; object-fit: cover;';
                    card.appendChild(canvas);

                    const numPill = document.createElement('span');
                    numPill.textContent = String(pageNum).padStart(2, '0');
                    numPill.style.cssText = 'position: absolute; top: 2px; right: 2px; background: rgba(15,23,42,0.88); color: #FFFFFF; font-size: 8px; font-weight: 700; padding: 1px 3px; border-radius: 3px; backdrop-filter: blur(2px);';
                    card.appendChild(numPill);

                    carousel.appendChild(card);

                    try {
                        const page = await pdfDoc.getPage(pageNum);
                        const viewport = page.getViewport({ scale: 1 });
                        const thumbWidth = 76;
                        const thumbHeight = 48;
                        const scale = Math.max((thumbWidth * 1.5) / viewport.width, (thumbHeight * 1.5) / viewport.height);
                        const scaledViewport = page.getViewport({ scale: scale });

                        canvas.width = scaledViewport.width;
                        canvas.height = scaledViewport.height;
                        const ctx = canvas.getContext('2d');
                        await page.render({
                            canvasContext: ctx,
                            viewport: scaledViewport
                        }).promise;
                    } catch (e) {
                        console.warn(`Slide ${pageNum} preview error:`, e);
                    }
                }
            }
            return;
        } catch (pdfErr) {
            console.error('Failed to parse PDF document:', pdfErr);
        }
    }

    // Fallback Presentation Deck (Non-PDF or PPTX or default)
    renderFallbackSlideDeck(project, fileExt);
}

/**
 * Render Featured PDF Slide into Large Viewport Canvas
 */
async function renderFeaturedPdfSlide(pageNum = 1) {
    const featuredViewport = document.getElementById('featuredSlideViewport');
    if (!featuredViewport || !activePdfPresentation || !activePdfPresentation.doc) return;

    featuredViewport.innerHTML = `
        <canvas id="featuredSlideCanvas" style="width: 100%; height: 100%; display: block; object-fit: contain;"></canvas>
        <div id="featuredSlideLoader" style="position: absolute; inset: 0; background: rgba(15,23,42,0.6); display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-size: 11.5px; font-weight: 600; gap: 6px;">
            <div class="spinner" style="width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.25); border-top-color: #EBA73C; border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
            <span>Rendering slide ${pageNum}...</span>
        </div>
    `;

    try {
        const page = await activePdfPresentation.doc.getPage(pageNum);
        const canvas = document.getElementById('featuredSlideCanvas');
        const loader = document.getElementById('featuredSlideLoader');
        if (!canvas) return;

        const defaultViewport = page.getViewport({ scale: 1 });
        const containerWidth = featuredViewport.clientWidth || 360;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const scale = (Math.max(containerWidth, 400) / defaultViewport.width) * dpr;
        const renderViewport = page.getViewport({ scale: scale });

        canvas.width = renderViewport.width;
        canvas.height = renderViewport.height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        await page.render({
            canvasContext: ctx,
            viewport: renderViewport
        }).promise;

        if (loader) loader.style.display = 'none';
    } catch (err) {
        console.warn(`Error rendering featured slide ${pageNum}:`, err);
    }
}

/**
 * Fallback Slide Deck Rendering (Large Featured Card + Compact Thumbnails)
 */
function renderFallbackSlideDeck(project, fileExt = 'pptx') {
    const carousel = document.getElementById('projectSlideCarousel');
    const badge = document.getElementById('projectPresentationBadge');
    const counterEl = document.getElementById('featuredSlideCounter');

    if (badge) {
        badge.textContent = `${fileExt.toUpperCase()} • 5 Slides`;
        badge.style.background = '#FEF3C7';
        badge.style.color = '#92400E';
        badge.style.border = '1px solid #FDE68A';
        badge.style.fontWeight = '700';
    }

    if (counterEl) {
        counterEl.textContent = 'Slide 1 of 5';
    }

    const slidesData = [
        {
            num: '01',
            category: 'EXECUTIVE SUMMARY',
            title: 'Executive Summary',
            projectTitle: project.title || 'Startup Title',
            subtitle: (project.tagline || 'AI Workflow Automation Platform').toUpperCase(),
            color: '#7B1113',
            points: [
                project.tagline || 'End-to-end autonomous incubation proposition',
                `Target Sector: ${project.category || 'AI / SAAS'} • Department: ${project.department || 'B.E.'}`,
                `Project Leadership: ${project.lead_name || 'Student Founder'} (Team of ${project.team_size || 4})`
            ]
        },
        {
            num: '02',
            category: 'MARKET PROBLEM',
            title: 'The Core Problem',
            subtitle: 'CUSTOMER PAIN POINTS & FRICTION',
            color: '#D97706',
            points: [
                project.problem_statement || 'Teams lose 18+ hours weekly switching between fragmented legacy tools.',
                'Severe lack of unified real-time workflow synchronization across operational silos.',
                'High overhead costs and customer churn from manual tracking errors.'
            ]
        },
        {
            num: '03',
            category: 'PROPOSED SOLUTION',
            title: 'Proprietary Innovation',
            subtitle: 'ENTERPRISE-GRADE ARCHITECTURE',
            color: '#059669',
            points: [
                project.proposed_solution || 'Autonomous intelligence pipeline streamlining end-to-end execution.',
                'Real-time automated sync with zero friction and low-latency client API integrations.',
                'Validated prototype delivering 4x efficiency gains during pilot trials.'
            ]
        },
        {
            num: '04',
            category: 'TECHNOLOGY STACK',
            title: 'Technical Implementation',
            subtitle: 'FULL-STACK INFRASTRUCTURE',
            color: '#7C3AED',
            points: [
                project.technologies || 'Modern reactive frontend + high-throughput cloud microservices.',
                'Secure institutional database with role-based audit logs and encryption.',
                'Modular APIs engineered for plug-and-play third-party workflow integrations.'
            ]
        },
        {
            num: '05',
            category: 'IMPACT & MILESTONES',
            title: 'Milestones & Market Impact',
            subtitle: 'INCUBATION GOALS & TRACTION',
            color: '#EA580C',
            points: [
                project.expected_outcomes || 'Targeted onboarding of initial pilot cohort within 90 days.',
                'Phase milestones aligned with IIBC incubation evaluation guidelines.',
                'Readiness for demo day, investor pitch, and commercial beta release.'
            ]
        }
    ];

    activeSlidePresentationData = {
        project: project,
        fileExt: fileExt,
        slides: slidesData,
        currentPage: 1
    };

    // Render Featured Slide 1
    renderFeaturedFallbackSlide(project, 1);

    // Render compact filmstrip thumbnails
    if (carousel) {
        carousel.innerHTML = slidesData.map((s, idx) => `
            <div class="slide-thumb-card thumb-page-${idx + 1} ${idx === 0 ? 'active' : ''}" style="flex: 0 0 92px !important; width: 92px !important; min-width: 92px !important; max-width: 92px !important; height: 52px !important; min-height: 52px !important; max-height: 52px !important; background: #0F172A !important; border: ${idx === 0 ? '2px solid #EBA73C' : '1.5px solid #334155'} !important; border-radius: 8px !important; padding: 6px 7px !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; position: relative !important; box-shadow: 0 1px 3px rgba(0,0,0,0.08) !important; cursor: pointer !important; flex-shrink: 0 !important; box-sizing: border-box !important; overflow: hidden !important;" onclick="event.stopPropagation(); switchFeaturedSlide(${idx + 1})">
                <div class="slide-thumb-header" style="display: flex !important; justify-content: space-between !important; align-items: center !important; width: 100% !important; min-width: 0 !important;">
                    <span class="slide-thumb-num" style="font-size: 8px !important; font-weight: 800 !important; color: #EBA73C !important; letter-spacing: 0.04em !important;">${s.num}</span>
                    <span class="slide-thumb-dot" style="width: 6px !important; height: 6px !important; border-radius: 50% !important; flex-shrink: 0 !important; background: ${s.color};"></span>
                </div>
                <div class="slide-thumb-title" style="font-size: 8px !important; font-weight: 700 !important; color: #FFFFFF !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; line-height: 1.15 !important; width: 100% !important; min-width: 0 !important; display: block !important;">
                    ${escapeHtml(s.title)}
                </div>
            </div>
        `).join('');
    }
}

/**
 * Render Large High-Contrast Fallback Slide inside Featured Viewport
 */
function renderFeaturedFallbackSlide(project, slideIndex = 1) {
    const featuredViewport = document.getElementById('featuredSlideViewport');
    if (!featuredViewport) return;

    const slides = (activeSlidePresentationData && activeSlidePresentationData.slides) ? activeSlidePresentationData.slides : [];
    const s = slides[slideIndex - 1] || slides[0] || {
        num: '01',
        category: 'PITCH DECK',
        title: project.title || 'Startup Proposition',
        subtitle: (project.tagline || 'AI Workflow Innovation').toUpperCase(),
        color: '#7B1113',
        points: ['Autonomous incubation project presentation', 'Detailed student startup proposal']
    };

    featuredViewport.innerHTML = `
        <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%); padding: 12px 14px 34px 14px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; position: relative;">
            <!-- Slide Top Meta Row -->
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 5px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="font-size: 9px; font-weight: 800; background: #EBA73C; color: #5A0005; padding: 1.5px 6px; border-radius: 4px; letter-spacing: 0.04em;">
                        SLIDE ${s.num}
                    </span>
                    <span style="font-size: 9px; font-weight: 700; color: #EBA73C; letter-spacing: 0.05em; text-transform: uppercase;">
                        ${escapeHtml(s.category)}
                    </span>
                </div>
                <span style="font-size: 9px; color: #94A3B8; font-weight: 600; letter-spacing: 0.03em;">
                    IIBC INCUBATION • VENTURE STUDIO
                </span>
            </div>

            <!-- Slide Main Content (Large, Legible Typography) -->
            <div style="margin: 4px 0 10px 0;">
                <h3 style="font-size: 15px; font-weight: 800; color: #FFFFFF; margin: 0 0 3px 0; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${escapeHtml(s.projectTitle || s.title)}
                </h3>
                <div style="font-size: 9.5px; font-weight: 700; color: #F59E0B; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px;">
                    ${escapeHtml(s.subtitle)}
                </div>

                <!-- Structured Bullet Points -->
                <div style="display: flex; flex-direction: column; gap: 4px;">
                    ${s.points.map(pt => `
                        <div style="display: flex; align-items: flex-start; gap: 6px; font-size: 11px; color: #E2E8F0; line-height: 1.35; font-weight: 500;">
                            <span style="color: #EBA73C; font-weight: 800; font-size: 11px; flex-shrink: 0; margin-top: -1px;">▸</span>
                            <span style="overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${escapeHtml(pt)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

/**
 * Switch Featured Slide
 */
function switchFeaturedSlide(slideIndex) {
    currentFeaturedSlideIndex = slideIndex;
    const total = (activePdfPresentation && activePdfPresentation.numPages) || 5;

    const counterEl = document.getElementById('featuredSlideCounter');
    if (counterEl) {
        counterEl.textContent = `Slide ${slideIndex} of ${total}`;
    }

    if (activePdfPresentation && activePdfPresentation.doc) {
        renderFeaturedPdfSlide(slideIndex);
    } else if (activeSlidePresentationData) {
        renderFeaturedFallbackSlide(activeSlidePresentationData.project, slideIndex);
    }

    // Update thumbnail highlights
    document.querySelectorAll('#projectSlideCarousel .slide-thumb-card').forEach((el, idx) => {
        if (idx + 1 === slideIndex) {
            el.classList.add('active');
            el.style.border = '2px solid #EBA73C';
            el.style.transform = 'translateY(-1px)';
            el.style.boxShadow = '0 2px 6px rgba(235,167,60,0.35)';
        } else {
            el.classList.remove('active');
            el.style.border = '1.5px solid #334155';
            el.style.transform = 'none';
            el.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
        }
    });
}

/**
 * Navigate Featured Slide (Prev / Next)
 */
function navigateFeaturedSlide(delta) {
    const total = (activePdfPresentation && activePdfPresentation.numPages) || 5;
    let nextIdx = (currentFeaturedSlideIndex || 1) + delta;
    if (nextIdx < 1) nextIdx = total;
    if (nextIdx > total) nextIdx = 1;
    switchFeaturedSlide(nextIdx);
}

/**
 * Render Slide Viewer Header (Unified Project Name & Pitch Deck Meta)
 */
function renderSlideViewerHeader(project) {
    const titleEl = document.getElementById('slideViewerProjectTitle');
    if (titleEl) titleEl.textContent = project.title || 'Project Presentation';

    const metaEl = document.getElementById('slideViewerDocMeta');
    const fileName = project.pitch_deck_file || `${(project.title || 'Presentation').replace(/\s+/g, '_')}_Pitch_Deck.pptx`;
    if (metaEl) metaEl.textContent = `${fileName} • Pitch Deck Presentation`;
}

/**
 * Open Presentation Slides Vertical Viewer Modal
 */
async function openProjectSlideViewer(initialSlide = 1) {
    if (!currentProject) return;

    SheetManager.open('slideViewerSheet');

    const project = currentProject;
    renderSlideViewerHeader(project);

    const loadingBox = document.getElementById('slideViewerLoadingBox');
    const verticalList = document.getElementById('slideViewerVerticalList');

    const docs = Array.isArray(project.documents) ? project.documents : [];
    const pitchDoc = docs.find((d) => String(d.document_type || '') === 'pitch_deck')
        || docs.find((d) => String(d.original_name || '').toLowerCase().endsWith('.pdf'))
        || docs[0]
        || null;
    let fileUrl = project.pitch_deck_url || (pitchDoc?.stored_filename ? `/api/uploads/registrations/${pitchDoc.stored_filename}` : '');
    if (fileUrl.startsWith('/storage/uploads/registrations/')) {
        fileUrl = fileUrl.replace('/storage/uploads/registrations/', '/api/uploads/registrations/');
    }
    const fileName = project.pitch_deck_file || pitchDoc?.original_name || `${(project.title || 'Presentation').replace(/\s+/g, '_')}_Pitch_Deck.pptx`;

    const isPdf = (project.pitch_deck_type === 'pdf') || (fileUrl && fileUrl.toLowerCase().endsWith('.pdf')) || (fileName && fileName.toLowerCase().endsWith('.pdf')) || String(pitchDoc?.mime_type || '').toLowerCase().includes('pdf');

    if (isPdf && fileUrl && !window.pdfjsLib) {
        for (let w = 0; w < 30; w++) {
            await new Promise((r) => setTimeout(r, 100));
            if (window.pdfjsLib) break;
        }
    }

    if (isPdf && fileUrl && window.pdfjsLib) {
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js';
        }

        if (loadingBox) loadingBox.style.display = 'block';

        try {
            let pdfDoc = (activePdfPresentation && activePdfPresentation.doc && activePdfPresentation.url === fileUrl)
                ? activePdfPresentation.doc
                : await pdfjsLib.getDocument(fileUrl).promise;

            activePdfPresentation = {
                doc: pdfDoc,
                numPages: pdfDoc.numPages,
                url: fileUrl,
                fileName: fileName,
                project: project,
                currentPage: initialSlide || 1
            };

            await renderVerticalPdfSlides(pdfDoc, project, initialSlide);
        } catch (err) {
            console.error('PDF Load Error:', err);
            if (loadingBox) loadingBox.style.display = 'none';
            renderVerticalFallbackSlides(project, initialSlide);
        }
    } else {
        renderVerticalFallbackSlides(project, initialSlide);
    }
}

/**
 * Render All PDF Slides One Below One in Vertical Stack
 */
async function renderVerticalPdfSlides(pdfDoc, project, initialSlide = 1) {
    const verticalList = document.getElementById('slideViewerVerticalList');
    const loadingBox = document.getElementById('slideViewerLoadingBox');

    if (loadingBox) loadingBox.style.display = 'none';
    if (!verticalList || !pdfDoc) return;

    const totalPages = pdfDoc.numPages;

    const metaEl = document.getElementById('slideViewerDocMeta');
    if (metaEl) {
        const fileName = project.pitch_deck_file || 'Pitch_Deck.pdf';
        metaEl.textContent = `${fileName} • ${totalPages} Slides Total`;
    }

    verticalList.innerHTML = '';

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const card = document.createElement('div');
        card.className = 'slide-vertical-card';
        card.id = `slideCard-${pageNum}`;
        card.style.cssText = 'background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 10px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); display: flex; flex-direction: column; gap: 8px;';

        card.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px;">
                <span style="font-size: 11.5px; font-weight: 700; color: #7B1113; background: #FDF2F2; border: 1px solid #FECDD3; padding: 2px 9px; border-radius: 6px;">
                    Slide ${pageNum} of ${totalPages}
                </span>
                <span style="font-size: 10.5px; color: #94A3B8; font-weight: 600;">
                    16:9 Slide
                </span>
            </div>
            <div style="aspect-ratio: 16 / 9; width: 100%; border-radius: 8px; overflow: hidden; background: #FFFFFF; border: 1.5px solid #E2E8F0; position: relative; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(15,23,42,0.03);">
                <canvas id="vertical-slide-canvas-${pageNum}" style="width: 100%; height: 100%; display: block; object-fit: contain;"></canvas>
                <div id="vertical-slide-loader-${pageNum}" style="position: absolute; inset: 0; background: #F8FAFC; display: flex; align-items: center; justify-content: center; color: #64748B; font-size: 11px; font-weight: 600; gap: 6px;">
                    <div class="spinner" style="width: 16px; height: 16px; border: 2px solid #CBD5E1; border-top-color: #7B1113; border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
                    <span>Rendering slide ${pageNum}...</span>
                </div>
            </div>
        `;

        verticalList.appendChild(card);
    }

    if (initialSlide && initialSlide > 1) {
        setTimeout(() => {
            const target = document.getElementById(`slideCard-${initialSlide}`);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 250);
    }

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        try {
            const page = await pdfDoc.getPage(pageNum);
            const canvas = document.getElementById(`vertical-slide-canvas-${pageNum}`);
            const loader = document.getElementById(`vertical-slide-loader-${pageNum}`);
            if (!canvas) continue;

            const defaultViewport = page.getViewport({ scale: 1 });
            const containerWidth = canvas.parentElement.clientWidth || 380;
            const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
            const scale = (Math.max(containerWidth, 420) / defaultViewport.width) * dpr;
            const renderViewport = page.getViewport({ scale: scale });

            canvas.width = renderViewport.width;
            canvas.height = renderViewport.height;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            await page.render({
                canvasContext: ctx,
                viewport: renderViewport
            }).promise;

            if (loader) loader.style.display = 'none';
        } catch (err) {
            console.warn(`Error rendering vertical slide ${pageNum}:`, err);
            const loader = document.getElementById(`vertical-slide-loader-${pageNum}`);
            if (loader) loader.textContent = `Slide ${pageNum} preview unavailable`;
        }
    }
}

/**
 * Render Fallback Slides One Below One in Vertical Stack
 */
function renderVerticalFallbackSlides(project, initialSlide = 1) {
    const verticalList = document.getElementById('slideViewerVerticalList');
    const loadingBox = document.getElementById('slideViewerLoadingBox');

    if (loadingBox) loadingBox.style.display = 'none';
    if (!verticalList) return;

    const fileExt = (project.pitch_deck_type || 'pptx').toUpperCase();
    const slides = (activeSlidePresentationData && activeSlidePresentationData.slides) ? activeSlidePresentationData.slides : [
        {
            num: '01',
            category: 'EXECUTIVE SUMMARY',
            title: project.title || 'Startup Title',
            subtitle: (project.tagline || 'AI Workflow Automation Platform').toUpperCase(),
            color: '#7B1113',
            points: [
                project.tagline || 'End-to-end autonomous incubation proposition',
                `Target Sector: ${project.category || 'AI / SAAS'} • Department: ${project.department || 'B.E.'}`,
                `Project Leadership: ${project.lead_name || 'Student Founder'} (Team of ${project.team_size || 4})`
            ]
        },
        {
            num: '02',
            category: 'MARKET PROBLEM',
            title: 'The Core Problem',
            subtitle: 'CUSTOMER PAIN POINTS & FRICTION',
            color: '#D97706',
            points: [
                project.problem_statement || 'Teams lose 18+ hours weekly switching between fragmented legacy tools.',
                'Severe lack of unified real-time workflow synchronization across operational silos.',
                'High overhead costs and customer churn from manual tracking errors.'
            ]
        },
        {
            num: '03',
            category: 'PROPOSED SOLUTION',
            title: 'Proprietary Innovation',
            subtitle: 'ENTERPRISE-GRADE ARCHITECTURE',
            color: '#059669',
            points: [
                project.proposed_solution || 'Autonomous intelligence pipeline streamlining end-to-end execution.',
                'Real-time automated sync with zero friction and low-latency client API integrations.',
                'Validated prototype delivering 4x efficiency gains during pilot trials.'
            ]
        },
        {
            num: '04',
            category: 'TECHNOLOGY STACK',
            title: 'Technical Implementation',
            subtitle: 'FULL-STACK INFRASTRUCTURE',
            color: '#7C3AED',
            points: [
                project.technologies || 'Modern reactive frontend + high-throughput cloud microservices.',
                'Secure institutional database with role-based audit logs and encryption.',
                'Modular APIs engineered for plug-and-play third-party workflow integrations.'
            ]
        },
        {
            num: '05',
            category: 'IMPACT & MILESTONES',
            title: 'Milestones & Market Impact',
            subtitle: 'INCUBATION GOALS & TRACTION',
            color: '#EA580C',
            points: [
                project.expected_outcomes || 'Targeted onboarding of initial pilot cohort within 90 days.',
                'Phase milestones aligned with IIBC incubation evaluation guidelines.',
                'Readiness for demo day, investor pitch, and commercial beta release.'
            ]
        }
    ];

    const metaEl = document.getElementById('slideViewerDocMeta');
    if (metaEl) {
        const fileName = project.pitch_deck_file || `${(project.title || 'Presentation').replace(/\s+/g, '_')}_Pitch_Deck.pptx`;
        metaEl.textContent = `${fileName} • ${slides.length} Slides Total`;
    }

    verticalList.innerHTML = slides.map((s, idx) => `
        <div class="slide-vertical-card" id="slideCard-${idx + 1}" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px;">
                <span style="font-size: 11.5px; font-weight: 700; color: #7B1113; background: #FDF2F2; border: 1px solid #FECDD3; padding: 2px 9px; border-radius: 6px;">
                    Slide ${idx + 1} of ${slides.length}
                </span>
                <span style="font-size: 10.5px; color: #EBA73C; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;">
                    ${escapeHtml(s.category)}
                </span>
            </div>
            <div style="aspect-ratio: 16 / 9; width: 100%; border-radius: 8px; overflow: hidden; background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%); padding: 14px 16px; display: flex; flex-direction: column; justify-content: space-between; color: #FFFFFF; box-shadow: 0 2px 6px rgba(15,23,42,0.06); box-sizing: border-box;">
                <div>
                    <div style="font-size: 10px; font-weight: 800; color: #EBA73C; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 2px;">
                        ${escapeHtml(project.title || 'Startup Innovation')}
                    </div>
                    <h3 style="font-size: 16px; font-weight: 800; color: #FFFFFF; margin: 0 0 3px 0; line-height: 1.25;">
                        ${escapeHtml(s.title)}
                    </h3>
                    <div style="font-size: 10px; color: #F59E0B; text-transform: uppercase; letter-spacing: 0.03em; font-weight: 700; margin-bottom: 8px;">
                        ${escapeHtml(s.subtitle || s.desc)}
                    </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; margin: 4px 0;">
                    ${(s.points || [s.body]).map(pt => `
                        <div style="display: flex; align-items: flex-start; gap: 6px; font-size: 11.5px; color: #E2E8F0; line-height: 1.35; font-weight: 500;">
                            <span style="color: #EBA73C; font-weight: 800; font-size: 11px; flex-shrink: 0; margin-top: -1px;">▸</span>
                            <span>${escapeHtml(pt)}</span>
                        </div>
                    `).join('')}
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 6px; font-size: 9.5px; color: #94A3B8;">
                    <span>IIBC Incubation Pitch Deck</span>
                    <span style="color: #EBA73C; font-weight: 700;">Slide ${idx + 1} of ${slides.length}</span>
                </div>
            </div>
        </div>
    `).join('');

    if (initialSlide && initialSlide > 1) {
        setTimeout(() => {
            const target = document.getElementById(`slideCard-${initialSlide}`);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 250);
    }
}

/**
 * Mobile Full-Screen 9:16 Presentation Mode
 */
let mobilePresentSlideIdx = 1;
let mobilePresentTotalSlides = 5;
let mobilePresentAutoTimer = null;
let mobilePresentEnteredFullscreen = false;

function startMobilePresentation(startSlide = 1) {
    if (!currentProject) return;
    const ov = document.getElementById('mobilePresentationStageOverlay');
    if (!ov) return;
    if (ov.parentElement !== document.body) {
        document.body.appendChild(ov);
    }

    mobilePresentTotalSlides = (activePdfPresentation && activePdfPresentation.numPages) ||
        (activeSlidePresentationData && activeSlidePresentationData.slides ? activeSlidePresentationData.slides.length : 5) || 5;
    mobilePresentSlideIdx = Math.max(1, Math.min(mobilePresentTotalSlides, startSlide || 1));

    const titleEl = document.getElementById('mobilePresentTitle');
    if (titleEl) titleEl.textContent = currentProject.title || 'Project Presentation';

    ov.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    renderMobilePresentationSlide();

    mobilePresentEnteredFullscreen = false;
    const reqFs = ov.requestFullscreen || ov.webkitRequestFullscreen;
    if (reqFs) {
        Promise.resolve(reqFs.call(ov)).then(() => {
            mobilePresentEnteredFullscreen = true;
        }).catch(() => { });
    }
}

function exitMobilePresentation() {
    if (mobilePresentAutoTimer) {
        clearInterval(mobilePresentAutoTimer);
        mobilePresentAutoTimer = null;
        updateMobileAutoBtnState(false);
    }
    const ov = document.getElementById('mobilePresentationStageOverlay');
    if (ov) ov.style.display = 'none';
    document.body.style.overflow = '';

    if (mobilePresentEnteredFullscreen && (document.fullscreenElement || document.webkitFullscreenElement)) {
        const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
        if (exitFs) Promise.resolve(exitFs.call(document)).catch(() => { });
    }
    mobilePresentEnteredFullscreen = false;
}

function navigateMobilePresentation(delta) {
    const total = mobilePresentTotalSlides || 5;
    mobilePresentSlideIdx = ((mobilePresentSlideIdx - 1 + delta + total) % total) + 1;
    renderMobilePresentationSlide();
}

function goToMobilePresentationSlide(num) {
    const total = mobilePresentTotalSlides || 5;
    mobilePresentSlideIdx = Math.max(1, Math.min(total, num));
    renderMobilePresentationSlide();
}

function toggleMobilePresentationAutoplay() {
    if (mobilePresentAutoTimer) {
        clearInterval(mobilePresentAutoTimer);
        mobilePresentAutoTimer = null;
        updateMobileAutoBtnState(false);
    } else {
        updateMobileAutoBtnState(true);
        mobilePresentAutoTimer = setInterval(() => navigateMobilePresentation(1), 4000);
    }
}

function updateMobileAutoBtnState(isPlaying) {
    const btn = document.getElementById('mobilePresentAutoBtn');
    if (!btn) return;
    if (isPlaying) {
        btn.style.background = '#7B1113';
        btn.style.borderColor = '#FECDD3';
        btn.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>Pause</span>`;
    } else {
        btn.style.background = 'rgba(255, 255, 255, 0.14)';
        btn.style.borderColor = 'rgba(255, 255, 255, 0.22)';
        btn.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>Auto</span>`;
    }
}

async function renderMobilePresentationSlide() {
    const idx = mobilePresentSlideIdx || 1;
    const total = mobilePresentTotalSlides || 5;
    const cnt = document.getElementById('mobilePresentCounter');
    if (cnt) cnt.textContent = `Slide ${idx} / ${total}`;

    const dotsEl = document.getElementById('mobilePresentSlideDots');
    if (dotsEl) {
        let dotsHtml = '';
        for (let i = 1; i <= total; i++) {
            const act = i === idx;
            dotsHtml += `<button type="button" onclick="goToMobilePresentationSlide(${i})" style="min-width: 26px; height: 26px; padding: 0 7px; border-radius: 9999px; border: 1px solid ${act ? '#EBA73C' : 'rgba(255,255,255,0.2)'}; background: ${act ? '#7B1113' : 'rgba(255,255,255,0.08)'}; color: #FFFFFF; font-size: 11px; font-weight: 700; cursor: pointer;">${i}</button>`;
        }
        dotsEl.innerHTML = dotsHtml;
    }

    const viewport = document.getElementById('mobilePresentationViewport');
    if (!viewport) return;

    if (activePdfPresentation && activePdfPresentation.doc) {
        viewport.innerHTML = `<canvas id="mobilePresentPdfCanvas" style="width: 100%; height: 100%; object-fit: contain; border-radius: 10px; background: #0B1120;"></canvas>`;
        try {
            const page = await activePdfPresentation.doc.getPage(idx);
            const canvas = document.getElementById('mobilePresentPdfCanvas');
            if (!canvas) return;
            const vp = page.getViewport({ scale: 1 });
            const scale = Math.min((viewport.clientWidth * 2) / vp.width, (viewport.clientHeight * 2) / vp.height);
            const scaled = page.getViewport({ scale: Math.max(1.4, scale) });
            canvas.width = scaled.width;
            canvas.height = scaled.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: scaled }).promise;
        } catch (err) {
            viewport.innerHTML = `<div style="color: #E2E8F0; text-align: center; font-size: 13px;">Slide ${idx} preview unavailable</div>`;
        }
        return;
    }

    const project = currentProject || {};
    const slides = (activeSlidePresentationData && activeSlidePresentationData.slides) ? activeSlidePresentationData.slides : [];
    const s = slides[idx - 1] || slides[0] || {
        num: String(idx).padStart(2, '0'),
        category: 'PITCH DECK',
        title: project.title || 'Project Presentation',
        subtitle: (project.tagline || 'INCUBATION INNOVATION').toUpperCase(),
        points: [project.description || 'Incubation presentation overview.']
    };

    viewport.innerHTML = `
        <div style="width: 100%; height: 100%; border-radius: 16px; border: 1px solid rgba(255,255,255,0.12); background: linear-gradient(155deg, #111827 0%, #1E293B 55%, #0F172A 100%); padding: 20px 18px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 12px 32px rgba(0,0,0,0.4);">
            <div>
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.12); margin-bottom: 16px;">
                    <span style="font-size: 11px; font-weight: 800; background: #EBA73C; color: #5A0005; padding: 3px 9px; border-radius: 6px; letter-spacing: 0.05em;">SLIDE ${escapeHtml(s.num || String(idx).padStart(2, '0'))}</span>
                    <span style="font-size: 10.5px; font-weight: 700; color: #EBA73C; letter-spacing: 0.05em; text-transform: uppercase;">${escapeHtml(s.category || 'PRESENTATION')}</span>
                </div>
                <div style="font-size: 11px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
                    ${escapeHtml(project.title || 'Startup Innovation')}
                </div>
                <h2 style="font-size: 22px; font-weight: 800; color: #FFFFFF; margin: 0 0 8px 0; line-height: 1.25;">
                    ${escapeHtml(s.projectTitle || s.title || 'Slide Overview')}
                </h2>
                <div style="font-size: 11.5px; font-weight: 700; color: #F59E0B; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 18px;">
                    ${escapeHtml(s.subtitle || '')}
                </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 12px; margin: auto 0;">
                ${(s.points || []).map(pt => `
                    <div style="display: flex; align-items: flex-start; gap: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 12px 13px; font-size: 13.5px; color: #F1F5F9; line-height: 1.45; font-weight: 500;">
                        <span style="color: #EBA73C; font-weight: 900; font-size: 13px; flex-shrink: 0;">▸</span>
                        <span>${escapeHtml(pt)}</span>
                    </div>
                `).join('')}
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 12px; margin-top: 16px; font-size: 10.5px; color: #94A3B8; font-weight: 600;">
                <span>IIBC INCUBATION • 9:16 FULLSCREEN</span>
                <span style="color: #EBA73C; font-weight: 800;">${idx} / ${total}</span>
            </div>
        </div>
    `;
}

(function bindMobilePresentationGestures() {
    let touchStartX = 0;
    document.addEventListener('touchstart', (e) => {
        const ov = document.getElementById('mobilePresentationStageOverlay');
        if (!ov || ov.style.display === 'none') return;
        touchStartX = e.changedTouches?.[0]?.clientX || 0;
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
        const ov = document.getElementById('mobilePresentationStageOverlay');
        if (!ov || ov.style.display === 'none' || !touchStartX) return;
        const dx = (e.changedTouches?.[0]?.clientX || 0) - touchStartX;
        if (Math.abs(dx) > 45) {
            navigateMobilePresentation(dx < 0 ? 1 : -1);
        }
        touchStartX = 0;
    }, { passive: true });
    document.addEventListener('fullscreenchange', () => {
        const ov = document.getElementById('mobilePresentationStageOverlay');
        if (mobilePresentEnteredFullscreen && !document.fullscreenElement && ov && ov.style.display !== 'none') {
            exitMobilePresentation();
        }
    });
    document.addEventListener('keydown', (e) => {
        const ov = document.getElementById('mobilePresentationStageOverlay');
        if (!ov || ov.style.display === 'none') return;
        if (e.key === 'Escape') exitMobilePresentation();
        else if (e.key === 'ArrowRight') navigateMobilePresentation(1);
        else if (e.key === 'ArrowLeft') navigateMobilePresentation(-1);
    });
})();
