/**
 * IIBC Incubation CRM - Desktop Viewport Client Application
 * Strict Requirement: Isolated to desktop view (>= 1024px). Does not affect mobile.
 */

(function () {
    'use strict';

    window.DesktopApp = {
        activeProjectId: null,
        currentStage: 'New', // Default to New as per prompt
        currentDepartment: '',
        currentCategory: '',
        currentStaff: '',
        isArchived: false,
        isFacultyDirectoryMode: false,
        facultyDirectoryList: [],
        facultySearchQuery: '',
        searchQuery: '',
        selectedProjectIds: new Set(),
        activeProjectData: null,
        activeCriteria: [],
        activeUpdates: [],
        activeTeam: [],
        activeDetailTab: 'overview',
        activeUpdateFilter: 'All',
        activeMemberId: null,
        currentSlideIndex: 1,
        activeSlideCount: 5,
        activePdfDoc: null,

        init() {
            if (window.innerWidth < 1024) return; // Desktop only
            try { this.bindGlobalEvents(); } catch (e) { console.error('DesktopApp bindGlobalEvents error:', e); }
            try { this.initDesktopSelectDropdowns(); } catch (e) { console.error('DesktopApp select init error:', e); }
            setTimeout(() => {
                try { this.refreshMentorDropdowns(); } catch (e) { console.error('DesktopApp mentor refresh error:', e); }
            }, 500);
            // Default filter to New (unless ?project_id= is requested)
            const initSearchParams = new URLSearchParams(window.location.search);
            const requestedPid = initSearchParams.get('project_id');
            const requestedQ = initSearchParams.get('q') || '';
            if (requestedPid) {
                this._lastLookupProjectId = Number(requestedPid);
                this.setProjectIdSearchMode('cancel', requestedQ || requestedPid);
            }
            try { this.filterProjects(); } catch (e) { console.error('DesktopApp filterProjects error:', e); }
            let targetCard = requestedPid
                ? document.querySelector(`.desktop-project-card[data-id="${requestedPid}"]`)
                : null;
            if (targetCard && targetCard.style.display === 'none') {
                this.currentStage = 'All';
                try { this.filterProjects(); } catch (e) {}
            }
            // Initial load of requested or first visible project into Right Panel
            const firstVisible = (targetCard && targetCard.style.display !== 'none' ? targetCard : null)
                || Array.from(document.querySelectorAll('.desktop-project-card')).find(c => c.style.display !== 'none');
            if (firstVisible) {
                const pid = firstVisible.getAttribute('data-id');
                if (pid) {
                    document.querySelectorAll('.desktop-project-card').forEach(c => {
                        c.style.borderColor = '#E2E8F0';
                        c.style.background = '#FFFFFF';
                        c.classList.remove('active');
                    });
                    firstVisible.style.borderColor = '#7B1113';
                    firstVisible.style.background = '#FDF2F2';
                    firstVisible.classList.add('active');
                    this.activeProjectId = pid;
                    this.activeProjectData = {
                        id: pid,
                        title: firstVisible.getAttribute('data-title') || 'Startup Portfolio',
                        tagline: firstVisible.getAttribute('data-tagline') || 'Incubation Innovation',
                        lead_name: firstVisible.getAttribute('data-lead') || 'Founder Lead',
                        category: firstVisible.getAttribute('data-category') || 'Startup',
                        department: firstVisible.getAttribute('data-department') || 'BE',
                        stage: firstVisible.getAttribute('data-stage') || 'Applied',
                        team_size: Number(firstVisible.getAttribute('data-team-size') || 1),
                        pitch_deck_file: firstVisible.getAttribute('data-pitch-file') || '',
                        pitch_deck_url: firstVisible.getAttribute('data-pitch-url') || '',
                        pitch_deck_type: firstVisible.getAttribute('data-pitch-type') || '',
                        pitch_deck_size: Number(firstVisible.getAttribute('data-pitch-size') || 0),
                        allotted_assets: []
                    };
                    try {
                        this.renderStepper(this.activeProjectData.stage);
                        this.renderSlideDeck(this.activeProjectData);
                        this.loadProjectDetails(pid);
                    } catch (e) {
                        console.error('DesktopApp initial project load error:', e);
                    }
                }
            }
            // Initial render of popup team member fields (1 member by default)
            if (document.getElementById('popupApplyTeamMembersList')) {
                try { this.renderPopupTeamMembers(1); } catch (e) { console.error(e); }
            }
            const regUrlInput = document.getElementById('popupRegistrationUrlInput');
            if (regUrlInput) {
                regUrlInput.value = window.location.origin + '/register';
                setTimeout(() => {
                    try { this.loadCampaignSettings(); } catch (e) { console.error(e); }
                }, 600);
            }

            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.has('apply')) {
                const mode = urlParams.get('apply') || 'manual';
                setTimeout(() => this.openApplyPopup(mode), 300);
            }
            if (document.getElementById('desktopTeamWorkspaceSplit')) {
                try { this.initUsers(); } catch (e) { console.error('DesktopApp initUsers error:', e); }
            }
        },

        bindGlobalEvents() {
            // Header Omnibox Search
            const headerSearch = document.getElementById('desktopHeaderSearch');
            if (headerSearch && headerSearch.dataset.dtBound !== '1') {
                headerSearch.dataset.dtBound = '1';
                headerSearch.addEventListener('input', (e) => {
                    const val = e.target.value.trim();
                    const projectSearch = document.getElementById('desktopProjectSearchInput');
                    if (projectSearch) {
                        projectSearch.value = val;
                        this.handleSearch(val);
                    }
                    const userSearch = document.getElementById('desktopUserSearchInput');
                    if (userSearch) {
                        userSearch.value = val;
                        this.filterUsers(val);
                    }
                });
            }

            // Click outside to close filter dropdown, marks drawer & action menus (bind once)
            if (!this._docListenersBound) {
                this._docListenersBound = true;
                document.addEventListener('click', (e) => {
                    const container = document.getElementById('desktopCategoryFilterDropdownContainer');
                    if (container && !container.contains(e.target)) {
                        this.closeDualFilterDropdown();
                    }
                    const cardMenu = document.getElementById('desktopCardActionMenu');
                    if (cardMenu && !cardMenu.contains(e.target) && !e.target.closest('.btn-card-menu')) {
                        this.closeCardActionMenu();
                    }
                    const tmMenu = document.getElementById('dtTeamMemberActionMenu');
                    if (tmMenu && !tmMenu.contains(e.target) && !e.target.closest('.dt-btn-member-more')) {
                        this.closeTeamMemberActionMenu();
                    }
                    const usrMenu = document.getElementById('dtUserActionMenu');
                    if (usrMenu && !usrMenu.contains(e.target) && !e.target.closest('.dt-btn-user-more')) {
                        this.closeDtUserActionMenu();
                    }
                    const datePopup = document.getElementById('popupDatePickerDropdown');
                    const trigger = document.getElementById('popupCustomDeadlineTrigger');
                    if (datePopup && datePopup.style.display === 'block') {
                        if (!datePopup.contains(e.target) && !trigger?.contains(e.target)) {
                            this.closeDeadlinePicker();
                        }
                    }
                    const selContainer = document.getElementById('desktopSelectionDropdownContainer');
                    if (selContainer && !selContainer.contains(e.target)) {
                        this.closeSelectionPillMenu();
                    }
                    const assetCalPopup = document.getElementById('dtAssetDatePickerPopup');
                    const assetCalTrigger = document.getElementById('dtAssetDateTrigger');
                    if (assetCalPopup && assetCalPopup.style.display === 'block') {
                        if (!assetCalPopup.contains(e.target) && !assetCalTrigger?.contains(e.target)) {
                            this.closeAssetCalendar();
                        }
                    }
                    if (!e.target.closest('.rubric-table')) {
                        this.closeAllMarksDrawers();
                    }
                    if (!e.target.closest('.dt-custom-select-wrap') && !e.target.closest('.dt-custom-select-menu')) {
                        this.closeAllDesktopSelects();
                    }
                });
            }

            // Keyboard navigation for modals & live presentation (bind once)
            if (!this._keyListenersBound) {
                this._keyListenersBound = true;
                document.addEventListener('keydown', (e) => {
                    const presOv = document.getElementById('desktopPresentationStageOverlay');
                    const isPresenting = presOv && presOv.style.display === 'block';
                    if (isPresenting) {
                        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
                            e.preventDefault();
                            e.stopPropagation();
                            if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
                                document.activeElement.blur();
                            }
                            this.navigatePresentation(1);
                            return;
                        }
                        if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
                            e.preventDefault();
                            e.stopPropagation();
                            if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
                                document.activeElement.blur();
                            }
                            this.navigatePresentation(-1);
                            return;
                        }
                    }
                    if (e.key === 'Escape') {
                        this.exitPresentation();
                        this.closeApplyPopup();
                        this.closeCommentPopup();
                        this.closeAssignMentorPopup();
                        this.closeUpdateStagePopup();
                        this.closeArchivePopup();
                        this.closeScheduleMeetingPopup();
                        this.closeProjectSummaryPopup();
                        this.closeEditOverviewModal();
                        this.closeAddTeamModal();
                        this.closeEditTeamMemberModal();
                        this.closeChatModal();
                        this.closeAssetsModal();
                        this.closeSlideViewer();
                        this.closeCardActionMenu();
                        this.closeTeamMemberActionMenu();
                        this.closeDtUserActionMenu();
                        this.closeAddUserModal();
                        this.closeDualFilterDropdown();
                        this.closeAllDesktopSelects();
                        this.closeDeadlinePicker();
                        this.closeSelectionPillMenu();
                    }
                });

                document.addEventListener('fullscreenchange', () => {
                    const presOv = document.getElementById('desktopPresentationStageOverlay');
                    if (!document.fullscreenElement && presOv && presOv.style.display === 'block') {
                        this.exitPresentation();
                    }
                });
            }
        },

        clearSearchInputsOnly() {
            this.searchQuery = '';
            this.facultySearchQuery = '';
            const input = document.getElementById('desktopProjectSearchInput');
            if (input) input.value = '';
            const headerSearch = document.getElementById('desktopHeaderSearch');
            if (headerSearch) headerSearch.value = '';
            const clearBtn = document.getElementById('desktopSearchClearBtn');
            if (clearBtn) clearBtn.style.display = 'none';
        },

        updateSearchFilterContext() {
            const input = document.getElementById('desktopProjectSearchInput');
            const headerSearch = document.getElementById('desktopHeaderSearch');
            let placeholder = 'Search projects by title, code, lead...';

            if (this.isFacultyDirectoryMode) {
                placeholder = 'Search faculty by name, role, or dept...';
            } else if (this.currentStaff) {
                const shortName = this.currentStaff.replace(/^(Dr\.|Prof\.|Shri|Mr\.|Ms\.)\s*/i, '').trim();
                placeholder = `Search projects of ${shortName || this.currentStaff}...`;
            } else if (this.currentDepartment) {
                placeholder = `Search ${this.currentDepartment} projects...`;
            } else if (this.currentCategory) {
                placeholder = `Search ${this.currentCategory} projects...`;
            } else if (this.isArchived) {
                placeholder = 'Search archived projects...';
            }

            if (input) input.placeholder = placeholder;
            if (headerSearch && input) headerSearch.placeholder = placeholder;
        },

        toggleStageTabsVisibility(show) {
            const tabs = document.getElementById('desktopStageTabsGroup');
            if (tabs) tabs.style.display = show ? 'flex' : 'none';
        },

        handleSearch(query) {
            const q = (query || '').trim().toLowerCase();
            const clearBtn = document.getElementById('desktopSearchClearBtn');
            if (clearBtn) {
                clearBtn.style.display = q ? 'inline-block' : 'none';
            }
            if (this.isFacultyDirectoryMode) {
                this.facultySearchQuery = q;
                this.renderFacultyCards();
                return;
            }
            this.searchQuery = q;
            this.filterProjects();
        },

        clearSearch() {
            this.clearSearchInputsOnly();
            if (this.isFacultyDirectoryMode) {
                this.renderFacultyCards();
            } else {
                this.filterProjects();
            }
        },

        async openFacultyDirectory(e) {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            this.closeDualFilterDropdown();
            this.isFacultyDirectoryMode = true;
            this.currentStaff = '';
            this.currentDepartment = '';
            this.currentCategory = '';
            this.isArchived = false;
            this.clearSearchInputsOnly();

            this.toggleStageTabsVisibility(false);
            this.updateCategoryButtonLabel();
            this.updateCategoryDropdownState();
            this.updateSearchFilterContext();

            // Hide project cards and empty project notice while showing faculty cards
            document.querySelectorAll('.desktop-project-card').forEach((card) => {
                card.style.display = 'none';
            });
            const emptyNotice = document.getElementById('desktopProjectsEmptySearch');
            if (emptyNotice) emptyNotice.style.display = 'none';

            const container = document.getElementById('desktopFacultyCardsContainer');
            if (container) {
                container.style.display = 'block';
                container.innerHTML = `<div style="text-align: center; padding: 28px 16px; color: #64748B; font-size: 13px; font-weight: 600;">Loading faculty directory...</div>`;
            }

            await this.loadFacultyDirectoryData();
            if (this.isFacultyDirectoryMode) {
                this.renderFacultyCards();
            }
        },

        async loadFacultyDirectoryData(force = false) {
            if (!force && Array.isArray(this.facultyDirectoryList) && this.facultyDirectoryList.length > 0) {
                return this.facultyDirectoryList;
            }
            try {
                const [mentorRes, facRes] = await Promise.all([
                    fetch('/api/mentors').then((r) => r.json()).catch(() => null),
                    fetch('/api/faculty-registration').then((r) => r.json()).catch(() => null),
                ]);

                const allowedMentors = Array.isArray(mentorRes?.mentors) ? mentorRes.mentors : [];
                const regRows = Array.isArray(facRes?.data) ? facRes.data : [];

                const regByName = new Map();
                regRows.forEach((f) => {
                    const key = String(f.full_name || '').trim().toLowerCase();
                    if (key && !regByName.has(key)) regByName.set(key, f);
                });

                const merged = [];
                const seen = new Set();

                allowedMentors.forEach((m) => {
                    const name = String(m.name || '').trim();
                    if (!name) return;
                    const key = name.toLowerCase();
                    if (seen.has(key)) return;
                    seen.add(key);
                    const reg = regByName.get(key);
                    merged.push({
                        full_name: name,
                        designation: reg?.designation || m.designation || 'Faculty Mentor',
                        department: reg?.department || m.department || '',
                        specialization: reg?.specialization || m.specialization || '',
                        experience_aum: reg?.experience_aum || '',
                        photo_data: reg?.photo_data || '',
                    });
                });

                this.facultyDirectoryList = merged;
            } catch (err) {
                console.error('Failed to load faculty directory:', err);
                this.facultyDirectoryList = [];
            }
        },

        countProjectsForFaculty(facultyName) {
            const cleanTarget = String(facultyName || '').toLowerCase().replace(/^(dr\.|prof\.|shri|mr\.|ms\.)\s*/i, '').trim();
            if (!cleanTarget) return 0;
            let cnt = 0;
            document.querySelectorAll('.desktop-project-card').forEach((card) => {
                if (card.getAttribute('data-archived') === '1') return;
                const mentor = (card.getAttribute('data-staff') || card.getAttribute('data-mentor') || '').toLowerCase();
                if (mentor && (mentor.includes(cleanTarget) || mentor === String(facultyName).toLowerCase())) {
                    cnt += 1;
                }
            });
            return cnt;
        },

        renderFacultyCards() {
            const container = document.getElementById('desktopFacultyCardsContainer');
            if (!container) return;

            const q = (this.facultySearchQuery || '').trim().toLowerCase();
            const list = Array.isArray(this.facultyDirectoryList) ? this.facultyDirectoryList : [];
            const filtered = q
                ? list.filter((f) =>
                    String(f.full_name || '').toLowerCase().includes(q) ||
                    String(f.designation || '').toLowerCase().includes(q) ||
                    String(f.department || '').toLowerCase().includes(q) ||
                    String(f.specialization || '').toLowerCase().includes(q)
                )
                : list;

            const headerHtml = `
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; padding: 2px 2px 6px 2px; border-bottom: 1px solid #F1F5F9;">
                    <div>
                        <div style="font-size: 12px; font-weight: 800; color: #7B1113; text-transform: uppercase; letter-spacing: 0.04em;">
                            Faculty Members (${filtered.length})
                        </div>
                        <div style="font-size: 11px; color: #64748B;">
                            Click a faculty card to view assigned projects
                        </div>
                    </div>
                    <button type="button" onclick="DesktopApp.selectCategoryFilterOption('all', '')" style="background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 7px; padding: 4px 8px; font-size: 11px; font-weight: 700; color: #475569; cursor: pointer;">
                        All Projects
                    </button>
                </div>
            `;

            if (filtered.length === 0) {
                container.innerHTML = headerHtml + `
                    <div style="text-align: center; padding: 28px 14px; color: #64748B;">
                        <p style="font-weight: 700; font-size: 13.5px; color: #0F172A; margin: 0 0 4px 0;">No faculty found</p>
                        <p style="font-size: 12px; margin: 0;">Try searching a different faculty name or department.</p>
                    </div>
                `;
                return;
            }

            const cardsHtml = filtered.map((f) => {
                const name = String(f.full_name || '').trim();
                const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'FC';
                const projCount = this.countProjectsForFaculty(name);
                const roleLabel = f.designation || f.department || 'Faculty Mentor';
                const safeArg = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

                const smallAvatar = f.photo_data
                    ? `<img src="${this.escapeHtml(f.photo_data)}" alt="${this.escapeHtml(name)}" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; flex-shrink: 0; border: 1.5px solid #FECDD3;" />`
                    : `<div style="width: 36px; height: 36px; border-radius: 50%; background: #7B1113; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex-shrink: 0;">${this.escapeHtml(initials)}</div>`;

                return `
                    <div
                        class="desktop-faculty-card"
                        role="button"
                        tabindex="0"
                        title="${this.escapeHtml(name)} • ${this.escapeHtml(roleLabel)}"
                        onclick="DesktopApp.selectFacultyCard('${safeArg}')"
                        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();DesktopApp.selectFacultyCard('${safeArg}');}"
                        onmouseenter="this.style.borderColor='#7B1113';this.style.background='#FDF2F2';"
                        onmouseleave="this.style.borderColor='#E2E8F0';this.style.background='#FFFFFF';"
                        style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px; border: 1px solid #E2E8F0; background: #FFFFFF; cursor: pointer; transition: all 0.15s ease;"
                    >
                        <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
                            ${smallAvatar}
                            <div style="min-width: 0; flex: 1;">
                                <div style="font-size: 12.5px; font-weight: 700; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                    ${this.escapeHtml(name)}
                                </div>
                                <div style="font-size: 11px; color: #64748B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                    ${this.escapeHtml(roleLabel)}
                                </div>
                            </div>
                        </div>
                        <span style="background: ${projCount > 0 ? '#FDF2F2' : '#F1F5F9'}; color: ${projCount > 0 ? '#7B1113' : '#64748B'}; border: 1px solid ${projCount > 0 ? '#FECDD3' : '#E2E8F0'}; font-size: 10.5px; font-weight: 700; padding: 2px 8px; border-radius: 9999px; white-space: nowrap; flex-shrink: 0;">
                            ${projCount} ${projCount === 1 ? 'Proj' : 'Projs'}
                        </span>
                    </div>
                `;
            }).join('');

            container.innerHTML = headerHtml + `<div style="display: flex; flex-direction: column; gap: 8px;">${cardsHtml}</div>`;
        },

        selectFacultyCard(facultyName) {
            this.isFacultyDirectoryMode = false;
            this.currentStaff = (facultyName || '').trim();
            this.isArchived = false;
            this.clearSearchInputsOnly();

            const facContainer = document.getElementById('desktopFacultyCardsContainer');
            if (facContainer) facContainer.style.display = 'none';

            this.toggleStageTabsVisibility(true);
            this.updateCategoryButtonLabel();
            this.updateCategoryDropdownState();
            this.updateSearchFilterContext();

            // Switch to All tab so all stages under this faculty are immediately visible
            const allBtn = document.querySelector('.toolbar-tabs-group .desktop-tab-btn[data-stage="All"]');
            this.setStageTab('All', allBtn);

            // Auto-select first matching project card if visible
            const firstMatch = Array.from(document.querySelectorAll('.desktop-project-card')).find((c) => c.style.display !== 'none');
            if (firstMatch) {
                const pid = firstMatch.getAttribute('data-id');
                if (pid && pid != this.activeProjectId) {
                    this.selectProjectCard({
                        id: pid,
                        title: firstMatch.querySelector('h4')?.textContent?.trim() || 'Project',
                        code: (firstMatch.getAttribute('data-code') || 'PR').toUpperCase(),
                        category: firstMatch.getAttribute('data-category') || 'Startup',
                        department: firstMatch.getAttribute('data-department') || 'Incubation',
                        stage: firstMatch.getAttribute('data-stage') || 'Applied',
                        pitch_deck_file: firstMatch.getAttribute('data-pitch-file') || '',
                        pitch_deck_url: firstMatch.getAttribute('data-pitch-url') || '',
                        pitch_deck_type: firstMatch.getAttribute('data-pitch-type') || '',
                        pitch_deck_size: Number(firstMatch.getAttribute('data-pitch-size') || 0),
                    }, firstMatch);
                }
            }
        },

        // --- Filter Option Dropdown Methods (Imported from Mobile Version) ---
        toggleDualFilterDropdown(e) {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            const menu = document.getElementById('desktopDualFilterDropdownMenu');
            const btn = document.getElementById('desktopCategoryFilterDropdownBtn');
            if (!menu) return;

            const isOpen = window.getComputedStyle(menu).display !== 'none';
            if (isOpen) {
                this.closeDualFilterDropdown();
            } else {
                this.showCategoryView('main');
                this.updateCategoryDropdownState();
                menu.style.display = 'block';
                if (btn) {
                    btn.classList.add('is-open');
                    btn.setAttribute('aria-expanded', 'true');
                }
            }
        },

        closeDualFilterDropdown() {
            const menu = document.getElementById('desktopDualFilterDropdownMenu');
            const btn = document.getElementById('desktopCategoryFilterDropdownBtn');
            if (menu) menu.style.display = 'none';
            if (btn) {
                btn.classList.remove('is-open');
                btn.setAttribute('aria-expanded', 'false');
            }
        },

        showCategoryView(viewName) {
            const mainView = document.getElementById('desktopCategoryMenuViewMain');
            const deptView = document.getElementById('desktopCategoryMenuViewDept');
            const typeView = document.getElementById('desktopCategoryMenuViewType');
            const staffView = document.getElementById('desktopCategoryMenuViewStaff');

            if (mainView) mainView.style.display = (viewName === 'main') ? 'flex' : 'none';
            if (deptView) deptView.style.display = (viewName === 'dept') ? 'flex' : 'none';
            if (typeView) typeView.style.display = (viewName === 'type') ? 'flex' : 'none';
            if (staffView) staffView.style.display = (viewName === 'staff') ? 'flex' : 'none';
        },

        async openCategorySubmenu(type, e) {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            if (type === 'dept') {
                this.showCategoryView('dept');
            } else if (type === 'type') {
                this.showCategoryView('type');
            } else if (type === 'staff') {
                this.showCategoryView('staff');
                const searchEl = document.getElementById('desktopFacultySubmenuSearch');
                if (searchEl) {
                    searchEl.value = '';
                    setTimeout(() => searchEl.focus(), 20);
                }
                if (!Array.isArray(this.facultyDirectoryList) || this.facultyDirectoryList.length === 0) {
                    const listEl = document.getElementById('desktopCategoryStaffListContainer');
                    if (listEl) {
                        listEl.innerHTML = `<div style="padding: 14px 12px; font-size: 12px; color: #64748B; text-align: center;">Loading faculty...</div>`;
                    }
                    await this.loadFacultyDirectoryData();
                }
                this.renderFacultySubmenuItems('');
            }
            this.updateCategoryDropdownState();
        },

        filterFacultySubmenu(query) {
            this.renderFacultySubmenuItems(query || '');
        },

        renderFacultySubmenuItems(query = '') {
            const listEl = document.getElementById('desktopCategoryStaffListContainer');
            if (!listEl) return;

            const q = String(query || '').trim().toLowerCase();
            const list = Array.isArray(this.facultyDirectoryList) ? this.facultyDirectoryList : [];
            const filtered = q
                ? list.filter((f) =>
                    String(f.full_name || '').toLowerCase().includes(q) ||
                    String(f.designation || '').toLowerCase().includes(q) ||
                    String(f.department || '').toLowerCase().includes(q)
                )
                : list;

            let html = '';
            if (!q || 'all faculty'.includes(q)) {
                const isAllActive = !this.currentStaff;
                html += `
                    <button
                        type="button"
                        class="category-dropdown-item${isAllActive ? ' active' : ''}"
                        data-staff=""
                        onclick="DesktopApp.selectStaffOption('')"
                        style="display: flex; align-items: center; gap: 9px;"
                    >
                        <span style="width: 26px; height: 26px; min-width: 26px; border-radius: 50%; background: #F1F5F9; border: 1px solid #CBD5E1; color: #475569; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800;">All</span>
                        <span style="font-weight: 600;">All Faculty</span>
                    </button>
                `;
            }

            if (filtered.length === 0) {
                html += `<div style="padding: 12px 10px; font-size: 12px; color: #64748B; text-align: center;">No matching faculty found</div>`;
            } else {
                html += filtered.map((f) => {
                    const name = String(f.full_name || '').trim();
                    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'FC';
                    const isActive = this.currentStaff && this.currentStaff.toLowerCase() === name.toLowerCase();
                    const sub = f.department || f.designation || '';
                    const safeArg = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

                    const avatarHtml = f.photo_data
                        ? `<img src="${this.escapeHtml(f.photo_data)}" alt="${this.escapeHtml(name)}" style="width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block;" />`
                        : `<span>${this.escapeHtml(initials)}</span>`;

                    return `
                        <button
                            type="button"
                            class="category-dropdown-item${isActive ? ' active' : ''}"
                            data-staff="${this.escapeHtml(name)}"
                            onclick="DesktopApp.selectStaffOption('${safeArg}')"
                            style="display: flex; align-items: center; gap: 9px; padding: 6px 10px;"
                        >
                            <span style="width: 28px; height: 28px; min-width: 28px; border-radius: 50%; overflow: hidden; background: #FDF2F2; border: 1.5px solid #FECDD3; color: #7B1113; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 800; flex-shrink: 0;">
                                ${avatarHtml}
                            </span>
                            <span style="display: flex; flex-direction: column; min-width: 0; text-align: left; flex: 1;">
                                <span style="font-size: 12.5px; font-weight: 600; color: inherit; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.25;">${this.escapeHtml(name)}</span>
                                ${sub ? `<span style="font-size: 10.5px; color: #64748B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2;">${this.escapeHtml(sub)}</span>` : ''}
                            </span>
                        </button>
                    `;
                }).join('');
            }

            listEl.innerHTML = html;
        },

        backToCategoryMainMenu(e) {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            this.showCategoryView('main');
            this.updateCategoryDropdownState();
        },

        selectDepartmentOption(dept) {
            this.isFacultyDirectoryMode = false;
            const facContainer = document.getElementById('desktopFacultyCardsContainer');
            if (facContainer) facContainer.style.display = 'none';
            this.toggleStageTabsVisibility(true);
            const val = (dept || '').trim();
            if (!Array.isArray(this.selectedDepartments)) this.selectedDepartments = [];
            if (val) {
                const idx = this.selectedDepartments.indexOf(val);
                if (idx >= 0) this.selectedDepartments.splice(idx, 1);
                else this.selectedDepartments.push(val);
            }
            this.currentDepartment = this.selectedDepartments.join(', ');
            this.isArchived = false;
            this.updateCategoryButtonLabel();
            this.updateCategoryDropdownState();
            this.updateSearchFilterContext();
            this.filterProjects();
        },

        selectProjectTypeOption(type) {
            this.isFacultyDirectoryMode = false;
            const facContainer = document.getElementById('desktopFacultyCardsContainer');
            if (facContainer) facContainer.style.display = 'none';
            this.toggleStageTabsVisibility(true);
            const val = (type || '').trim();
            if (!Array.isArray(this.selectedCategories)) this.selectedCategories = [];
            if (val) {
                const idx = this.selectedCategories.indexOf(val);
                if (idx >= 0) this.selectedCategories.splice(idx, 1);
                else this.selectedCategories.push(val);
            }
            this.currentCategory = this.selectedCategories.join(', ');
            this.isArchived = false;
            this.updateCategoryButtonLabel();
            this.updateCategoryDropdownState();
            this.updateSearchFilterContext();
            this.filterProjects();
        },

        selectStaffOption(staff) {
            this.isFacultyDirectoryMode = false;
            const facContainer = document.getElementById('desktopFacultyCardsContainer');
            if (facContainer) facContainer.style.display = 'none';
            this.toggleStageTabsVisibility(true);
            const val = (staff || '').trim();
            if (!Array.isArray(this.selectedStaffList)) this.selectedStaffList = [];
            if (val) {
                const idx = this.selectedStaffList.indexOf(val);
                if (idx >= 0) this.selectedStaffList.splice(idx, 1);
                else this.selectedStaffList.push(val);
            }
            this.currentStaff = this.selectedStaffList.join(', ');
            this.isArchived = false;
            this.updateCategoryButtonLabel();
            this.updateCategoryDropdownState();
            this.updateSearchFilterContext();
            this.filterProjects();
        },

        selectCategoryFilterOption(type, val) {
            this.isFacultyDirectoryMode = false;
            const facContainer = document.getElementById('desktopFacultyCardsContainer');
            if (facContainer) facContainer.style.display = 'none';
            this.toggleStageTabsVisibility(true);

            if (type === 'all') {
                this.selectedDepartments = [];
                this.selectedCategories = [];
                this.selectedStaffList = [];
                this.currentDepartment = '';
                this.currentCategory = '';
                this.currentStaff = '';
                this.isArchived = false;
                this.clearSearchInputsOnly();
                this.updateCategoryButtonLabel();
                this.updateCategoryDropdownState();
                this.updateSearchFilterContext();
                this.closeDualFilterDropdown();
                this.filterProjects();
            } else if (type === 'archived') {
                this.selectedDepartments = [];
                this.selectedCategories = [];
                this.selectedStaffList = [];
                this.currentDepartment = '';
                this.currentCategory = '';
                this.currentStaff = '';
                this.isArchived = true;
                this.clearSearchInputsOnly();
                this.updateCategoryButtonLabel();
                this.updateCategoryDropdownState();
                this.updateSearchFilterContext();
                this.closeDualFilterDropdown();
                this.filterProjects();
            }
        },

        updateCategoryDropdownState() {
            const allBtn = document.querySelector('#desktopCategoryMenuViewMain [data-filter-type="all"]');
            const hasFilter = Boolean(this.currentDepartment || this.currentCategory || this.currentStaff || this.isArchived);
            if (allBtn) {
                allBtn.classList.toggle('active', !hasFilter);
            }

            const depts = Array.isArray(this.selectedDepartments) ? this.selectedDepartments : [];
            const cats = Array.isArray(this.selectedCategories) ? this.selectedCategories : [];
            const staffs = Array.isArray(this.selectedStaffList) ? this.selectedStaffList : [];

            document.querySelectorAll('#desktopCategoryMenuViewDept [data-dept]').forEach(btn => {
                const val = btn.getAttribute('data-dept');
                btn.classList.toggle('active', depts.includes(val) || val === this.currentDepartment);
            });

            document.querySelectorAll('#desktopCategoryMenuViewType [data-type]').forEach(btn => {
                const val = btn.getAttribute('data-type');
                btn.classList.toggle('active', cats.includes(val) || val === this.currentCategory);
            });

            document.querySelectorAll('#desktopCategoryMenuViewStaff [data-staff]').forEach(btn => {
                const val = btn.getAttribute('data-staff');
                btn.classList.toggle('active', staffs.includes(val) || val === this.currentStaff);
            });
        },

        updateCategoryButtonLabel() {
            const labelEl = document.getElementById('desktopCategoryFilterBtnLabel');
            const dotEl = document.getElementById('desktopFilterActiveDot');
            const deptBadge = document.getElementById('desktopCategoryDeptActiveBadge');
            const typeBadge = document.getElementById('desktopCategoryTypeActiveBadge');
            const staffBadge = document.getElementById('desktopCategoryStaffActiveBadge');

            const activeFilters = [];
            if (this.currentDepartment) activeFilters.push(this.currentDepartment);
            if (this.currentCategory) activeFilters.push(this.currentCategory);
            if (this.isFacultyDirectoryMode) {
                activeFilters.push('Faculty');
            } else if (this.currentStaff) {
                activeFilters.push(this.currentStaff.replace(/^(Dr\.|Prof\.|Shri|Mr\.|Ms\.)\s*/i, ''));
            }
            if (this.isArchived) activeFilters.push('Archived');

            const hasFilter = activeFilters.length > 0;
            const labelText = hasFilter ? activeFilters.join(' • ') : 'Filter';

            if (labelEl) labelEl.textContent = labelText;
            if (dotEl) dotEl.style.display = hasFilter ? 'inline-block' : 'none';

            if (deptBadge) {
                if (this.currentDepartment) {
                    deptBadge.textContent = this.currentDepartment;
                    deptBadge.style.display = 'inline-block';
                } else {
                    deptBadge.style.display = 'none';
                }
            }

            if (typeBadge) {
                if (this.currentCategory) {
                    typeBadge.textContent = this.currentCategory;
                    typeBadge.style.display = 'inline-block';
                } else {
                    typeBadge.style.display = 'none';
                }
            }

            if (staffBadge) {
                if (this.currentStaff) {
                    staffBadge.textContent = this.currentStaff.replace(/^(Dr\.|Prof\.|Shri|Mr\.|Ms\.)\s*/i, '');
                    staffBadge.style.display = 'inline-block';
                } else {
                    staffBadge.style.display = 'none';
                }
            }
        },

        setStageTab(stage, btnElement) {
            this.closeCardActionMenu();
            this.currentStage = stage;
            document.querySelectorAll('.toolbar-tabs-group .desktop-tab-btn').forEach(btn => {
                if (btn.getAttribute('data-stage') === stage) {
                    btn.classList.add('active');
                    btn.style.background = '#7B1113';
                    btn.style.color = '#FFFFFF';
                    btn.style.borderColor = '#7B1113';
                } else {
                    btn.classList.remove('active');
                    btn.style.background = '#FFFFFF';
                    btn.style.color = '#475569';
                    btn.style.borderColor = '#CBD5E1';
                }
            });
            this.filterProjects();
        },

        filterProjects() {
            if (this.isFacultyDirectoryMode) {
                this.renderFacultyCards();
                return;
            }
            const cards = document.querySelectorAll('.desktop-project-card');
            let visibleCount = 0;
            let cntNew = 0;
            let cntAppr = 0;
            let cntReassess = 0;
            let cntAll = 0;

            cards.forEach(card => {
                const stageGroup = card.getAttribute('data-stage-group') || '';
                const category = card.getAttribute('data-category') || '';
                const title = card.getAttribute('data-title') || '';
                const lead = card.getAttribute('data-lead') || '';
                const code = card.getAttribute('data-code') || '';
                const dept = card.getAttribute('data-dept') || card.getAttribute('data-department') || '';
                const staff = card.getAttribute('data-staff') || card.getAttribute('data-mentor') || '';
                const isCardArchived = card.getAttribute('data-archived') === '1';

                // Archived filter
                if (this.isArchived) {
                    if (!isCardArchived) {
                        card.style.display = 'none';
                        return;
                    }
                } else {
                    if (isCardArchived) {
                        card.style.display = 'none';
                        return;
                    }
                }

                // Department filter check (multi-select)
                let deptMatch = true;
                if (Array.isArray(this.selectedDepartments) && this.selectedDepartments.length > 0) {
                    deptMatch = this.selectedDepartments.some(d => dept.toLowerCase() === d.toLowerCase());
                } else if (this.currentDepartment) {
                    deptMatch = dept.toLowerCase() === this.currentDepartment.toLowerCase();
                }

                // Project Type / Category filter check (multi-select)
                let catMatch = true;
                if (Array.isArray(this.selectedCategories) && this.selectedCategories.length > 0) {
                    catMatch = this.selectedCategories.some(c => category.toLowerCase().includes(c.toLowerCase()));
                } else if (this.currentCategory) {
                    catMatch = category.toLowerCase().includes(this.currentCategory.toLowerCase());
                }

                // Faculty filter check (multi-select)
                let staffMatch = true;
                if (Array.isArray(this.selectedStaffList) && this.selectedStaffList.length > 0) {
                    staffMatch = this.selectedStaffList.some(s => {
                        const cleanStaff = s.toLowerCase().replace(/^(dr\.|prof\.|shri|mr\.|ms\.)\s*/i, '').trim();
                        return staff.includes(cleanStaff) || staff === s.toLowerCase();
                    });
                } else if (this.currentStaff) {
                    const cleanStaff = this.currentStaff.toLowerCase().replace(/^(dr\.|prof\.|shri|mr\.|ms\.)\s*/i, '').trim();
                    staffMatch = staff.includes(cleanStaff) || staff === this.currentStaff.toLowerCase();
                }

                // Search query check
                let searchMatch = false;
                if (!this.searchQuery) {
                    searchMatch = true;
                } else {
                    const q = this.searchQuery;
                    if (title.includes(q) || lead.includes(q) || code.includes(q) || dept.includes(q) || category.toLowerCase().includes(q) || staff.includes(q)) {
                        searchMatch = true;
                    }
                }

                // Accumulate stage tab counts matching active non-stage filters
                if (deptMatch && catMatch && staffMatch && searchMatch) {
                    cntAll++;
                    const sg = stageGroup.toLowerCase();
                    if (sg === 'approved') cntAppr++;
                    else if (sg === 're-assessment') cntReassess++;
                    else cntNew++;
                }

                // Stage filter check (New, Approved, Re-Assessment, All)
                let stageMatch = false;
                if (this.currentStage === 'All' || this.isArchived) {
                    stageMatch = true;
                } else if (stageGroup.toLowerCase() === this.currentStage.toLowerCase()) {
                    stageMatch = true;
                }

                if (stageMatch && deptMatch && catMatch && staffMatch && searchMatch) {
                    card.style.display = 'block';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });

            // Sync stage tab counts dynamically so filtered faculty views show exact stage counts
            const setTabLabel = (stageKey, label) => {
                const btn = document.querySelector(`.toolbar-tabs-group .desktop-tab-btn[data-stage="${stageKey}"]`);
                if (btn) btn.textContent = label;
            };
            setTabLabel('New', `New (${cntNew})`);
            setTabLabel('Approved', `Approved (${cntAppr})`);
            setTabLabel('Re-Assessment', `Re-Assessment (${cntReassess})`);
            setTabLabel('All', `All (${cntAll})`);

            const emptyNotice = document.getElementById('desktopProjectsEmptySearch');
            if (emptyNotice) {
                emptyNotice.style.display = visibleCount === 0 ? 'block' : 'none';
            }
        },

        selectProjectCard(project, cardElement) {
            this.closeCardActionMenu();
            if (!project || !project.id) return;
            this.activeProjectId = project.id;
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('iibc:active-project-changed', {
                    detail: { id: Number(project.id), title: project.title || '' }
                }));
            }
            document.querySelectorAll('.desktop-project-card').forEach(c => {
                if (!c.classList.contains('is-selected')) {
                    c.style.borderColor = '#E2E8F0';
                    c.style.background = '#FFFFFF';
                }
                c.classList.remove('active');
            });
            if (cardElement) {
                cardElement.style.borderColor = '#7B1113';
                cardElement.style.background = '#FDF2F2';
                cardElement.classList.add('active');
            }

            this.renderRightPanelHeader(project);
            this.loadProjectDetails(project.id);
        },

        renderRightPanelHeader(project) {
            const avatarEl = document.getElementById('dtProjAvatar');
            const titleEl = document.getElementById('dtProjTitle');
            const catBadge = document.getElementById('dtProjCategoryBadge');
            const tagEl = document.getElementById('dtProjTagline');
            const stageText = document.getElementById('dtProjStageText');
            const stageBadge = document.getElementById('dtProjStageBadge');
            const metaSize = document.getElementById('dtMetaTeamSize');
            const metaDept = document.getElementById('dtMetaDept');
            const metaDate = document.getElementById('dtMetaAppliedDate');

            const stageStr = project.stage || 'Applied';
            const stageCls = 'status-pill status-' + stageStr.toLowerCase().replace(/\s+/g, '-');

            if (avatarEl) avatarEl.textContent = (project.code || (project.title || 'PR').substring(0, 2)).toUpperCase();
            if (titleEl) titleEl.textContent = project.title || 'Project';
            if (catBadge) catBadge.textContent = (project.category || 'STARTUP').toUpperCase();
            if (tagEl) tagEl.textContent = project.tagline || 'Innovative Incubation Startup Portfolio';
            if (stageText) stageText.textContent = stageStr;
            if (stageBadge) stageBadge.className = stageCls;
            if (metaSize) metaSize.textContent = 'Team of ' + (project.team_size || 1);
            if (metaDept) metaDept.textContent = project.department || 'Incubation';
            if (metaDate) metaDate.textContent = 'Applied: ' + (project.applied_date || 'Recent');

            this.renderStepper(stageStr);
        },

        setProjectIdSearchMode(mode, projectIdText) {
            const input = document.getElementById('facultyProjectIdSearchInput');
            const btn = document.getElementById('facultyProjectIdActionBtn');
            if (input && typeof projectIdText === 'string') {
                input.value = projectIdText;
            }
            if (!btn) return;
            if (mode === 'cancel') {
                btn.setAttribute('data-mode', 'cancel');
                btn.textContent = '✕';
                btn.title = 'Clear Project ID & Reset';
                btn.style.background = '#F1F5F9';
                btn.style.color = '#475569';
                btn.style.border = '1px solid #CBD5E1';
            } else {
                btn.setAttribute('data-mode', 'find');
                btn.textContent = 'Find';
                btn.title = 'Find Project';
                btn.style.background = '#7B1113';
                btn.style.color = '#FFFFFF';
                btn.style.border = 'none';
            }
        },

        async lookupProjectById(rawId) {
            const q = String(rawId || '').trim();
            if (!q) return;
            try {
                const res = await fetch(`/api/projects/lookup?project_id=${encodeURIComponent(q)}`);
                const data = await res.json();
                if (!res.ok || !data?.success || !data?.project) {
                    this.showToast(data?.error || `No project found for "${q}"`, 'error');
                    return;
                }
                const proj = data.project;
                const pid = Number(proj.id);
                const displayRef = q || String(proj.registration_reference || pid);
                this._lastLookupProjectId = pid;
                this.setProjectIdSearchMode('cancel', displayRef);
                if (!this._projectDetailCache) this._projectDetailCache = new Map();
                this._projectDetailCache.set(pid, { data, fetchedAt: Date.now() });

                // If right panel DOM isn't mounted (e.g. 0 initial projects or on another page), navigate/reload with ?project_id=
                if (!document.getElementById('dtSheetHeader') || !document.getElementById('desktopProjectsList')) {
                    window.location.href = `/projects?project_id=${pid}&q=${encodeURIComponent(displayRef)}`;
                    return;
                }

                // Ensure card exists in the left Project Directory panel and highlight it
                const listEl = document.getElementById('desktopProjectsList');
                const emptySearch = document.getElementById('desktopProjectsEmptySearch');
                if (emptySearch) emptySearch.style.display = 'none';
                let card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
                if (!card && listEl) {
                    const emptyState = listEl.querySelector('.empty-state-box');
                    if (emptyState) emptyState.remove();
                    const esc = (s) => this.escapeHtml(String(s || ''));
                    const code = esc(proj.code || String(proj.title || 'PR').substring(0, 2).toUpperCase());
                    const stageStr = esc(proj.stage || 'Applied');
                    const cardHtml = `
                        <div class="desktop-project-card active" data-id="${pid}" data-title="${esc(proj.title)}" data-tagline="${esc(proj.tagline)}" data-lead="${esc(proj.lead_name)}" data-category="${esc(proj.category)}" data-department="${esc(proj.department)}" data-stage="${stageStr}" data-mentor="${esc(proj.mentor_name || '')}" data-team-size="${Number(proj.team_size || 1)}" data-archived="0" onclick="DesktopApp.selectProjectCard(this, ${pid})" style="border-color: #7B1113; background: #FDF2F2;">
                            <div class="desktop-card-left-col" style="display:flex;flex-direction:column;align-items:center;gap:6px;flex-shrink:0;">
                                <div class="dt-card-avatar">${code}</div>
                            </div>
                            <div class="dt-card-body">
                                <div class="dt-card-top-row">
                                    <h4>${esc(proj.title)}</h4>
                                    <span class="badge-pill badge-tour">${esc(proj.category || 'STARTUP')}</span>
                                </div>
                                <p class="dt-card-tagline">${esc(proj.tagline || '')}</p>
                                <div class="dt-card-bottom-row">
                                    <span class="dt-card-meta">${esc(proj.lead_name)} • Team of ${Number(proj.team_size || 1)}</span>
                                    <span class="dt-card-stage">${stageStr}</span>
                                </div>
                            </div>
                        </div>
                    `;
                    listEl.insertAdjacentHTML('afterbegin', cardHtml);
                    card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
                }

                if (card) {
                    if (card.style.display === 'none') {
                        this.currentStage = 'All';
                        try { this.filterProjects(); } catch (e) {}
                    }
                    document.querySelectorAll('.desktop-project-card').forEach(c => {
                        c.style.borderColor = '#E2E8F0';
                        c.style.background = '#FFFFFF';
                        c.classList.remove('active');
                    });
                    card.style.display = 'flex';
                    card.style.borderColor = '#7B1113';
                    card.style.background = '#FDF2F2';
                    card.classList.add('active');
                    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }

                this.activeProjectId = pid;
                this._applyProjectDetails(data);
                this.showToast(`Loaded project: ${proj.title}`);
            } catch (err) {
                console.error('Project ID lookup failed:', err);
                this.showToast('Unable to look up project right now.', 'error');
            }
        },

        async cancelProjectIdLookup() {
            const urlPid = new URLSearchParams(window.location.search).get('project_id');
            const pid = Number(this._lastLookupProjectId || urlPid || this.activeProjectId || 0);
            this.setProjectIdSearchMode('find', '');
            this._lastLookupProjectId = null;
            try {
                await fetch(`/api/projects/lookup${pid > 0 ? `?project_id=${pid}` : ''}`, { method: 'DELETE' });
            } catch (e) {}
            window.location.href = '/projects';
        },

        renderStepper(currentStage) {
            const stepperEl = document.getElementById('dtStageProgressStepper');
            if (!stepperEl) return;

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
            const fillPercent = Math.max(0, Math.min(100, (currentIdx / (steps.length - 1)) * 100));

            let html = `<div class="stepper-line"><div class="stepper-line-fill" style="width: ${fillPercent}%"></div></div>`;
            steps.forEach((step, idx) => {
                const stateClass = isHalfwayReEval
                    ? (idx === 0 ? 'completed' : 'future')
                    : (idx < currentIdx ? 'completed' : (idx === currentIdx ? 'active' : 'future'));
                html += `<div class="stepper-step ${stateClass}"><div class="stepper-circle"></div><span class="stepper-label">${step}</span></div>`;
            });
            stepperEl.innerHTML = html;
        },

        isLookupOnlyFaculty(project) {
            const u = window.LOGGED_USER;
            if (!u || !project) return false;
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
            return !matches(project.mentor_name) && !matches(project.class_teacher);
        },

        _applyProjectDetails(data) {
            this.activeProjectData = data.project;
            const isLookupOnly = Boolean(data?.is_lookup_only) || this.isLookupOnlyFaculty(this.activeProjectData);
            this.isLookupOnlyView = isLookupOnly;
            if (typeof window !== 'undefined' && this.activeProjectData) {
                window.dispatchEvent(new CustomEvent('iibc:active-project-changed', {
                    detail: { id: Number(this.activeProjectData.id), title: this.activeProjectData.title || '' }
                }));
            }
            this.activeCriteria = data.criteria || [];
            this.activeUpdates = data.updates || [];
            this.activeTeam = data.team || [];
            this.activeFacultyEvaluations = data.faculty_evaluations || [];
            this.activeMemberId = null;

            const updatesBtn = document.querySelector('#dtTabsNav [data-dt-tab="updates"]');
            const fundBtn = document.getElementById('dtTabBtnFundHandling');
            if (updatesBtn) updatesBtn.style.display = isLookupOnly ? 'none' : '';
            if (fundBtn) fundBtn.style.display = isLookupOnly ? 'none' : '';
            if (isLookupOnly && (this.activeDetailTab === 'updates' || this.activeDetailTab === 'fund-handling')) {
                this.switchDetailTab('overview');
            }

            const uRole = String(window.LOGGED_USER?.role || window.CURRENT_USER?.role || '').trim().toLowerCase();
            const isSuperAdminViewer = uRole === 'super admin' || uRole === 'super administrator' || window.LOGGED_USER?.emp_id === 'IIBC_SUPERADMIN';
            const hideEditControls = isLookupOnly || isSuperAdminViewer;
            document.querySelectorAll('#dtTab-overview .btn-edit-action, #dtTab-team .add-guest-pill-btn').forEach((el) => {
                el.style.display = hideEditControls ? 'none' : '';
            });
            const pptEditLbl = document.querySelector('#dtTab-overview label[for="dtUploadPitchDeckInput"]');
            if (pptEditLbl) pptEditLbl.style.display = hideEditControls ? 'none' : 'inline-flex';

            this.renderRightPanelHeader(this.activeProjectData);
            this.renderOverviewTab(this.activeProjectData, this.activeTeam);
            this.renderTeamTab(this.activeTeam);
            this.renderEvaluationTab(this.activeProjectData, this.activeCriteria, this.activeFacultyEvaluations);
            this.renderUpdatesTab(this.activeUpdates);
            this.renderFundingTab(this.activeProjectData);
        },

        async loadProjectDetails(projectId) {
            const pid = Number(projectId);
            if (!pid) return;
            if (!this._projectDetailCache) this._projectDetailCache = new Map();

            const cached = this._projectDetailCache.get(pid);
            const cachedData = cached && cached.data ? cached.data : cached;
            const isFreshCache = Boolean(cached && cached.fetchedAt && (Date.now() - cached.fetchedAt) < 30000);
            if (cachedData) {
                this._applyProjectDetails(cachedData);
                if (isFreshCache) return;
            }

            if (this._detailAbortCtrl) {
                try { this._detailAbortCtrl.abort(); } catch {}
            }
            const ctrl = new AbortController();
            this._detailAbortCtrl = ctrl;

            try {
                const res = await fetch(`/api/projects/${pid}`, { signal: ctrl.signal });
                const data = await res.json();
                if (!data.success || !data.project) return;
                this._projectDetailCache.set(pid, { data, fetchedAt: Date.now() });
                if (Number(this.activeProjectId) === pid || !cachedData) {
                    this._applyProjectDetails(data);
                }
            } catch (err) {
                if (err && err.name === 'AbortError') return;
                console.error('Failed to load desktop project details:', err);
            }
        },

        switchDetailTab(tabName) {
            this.activeDetailTab = tabName;
            document.querySelectorAll('#dtTabsNav .dt-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-dt-tab') === tabName);
            });
            document.querySelectorAll('#dtSheetBody .dt-tab-pane').forEach(pane => {
                const isTarget = pane.id === `dtTab-${tabName}`;
                pane.style.display = isTarget ? 'block' : 'none';
                pane.classList.toggle('active', isTarget);
            });
        },

        activeUpdatesSubTab: 'project',

        switchUpdatesSubTab(sub) {
            this.activeUpdatesSubTab = sub === 'funding' ? 'funding' : 'project';
            const btnP = document.getElementById('dtUpdatesSubBtnProject');
            const btnF = document.getElementById('dtUpdatesSubBtnFunding');
            if (btnP) btnP.classList.toggle('active', this.activeUpdatesSubTab === 'project');
            if (btnF) btnF.classList.toggle('active', this.activeUpdatesSubTab === 'funding');
            this.renderUpdatesTab(this.activeUpdates);
        },

        renderFundingTab(project) {
            const container = document.getElementById('dtFundingTimelineContainer');
            if (!container || !project) return;
            const grants = Array.isArray(project.funding_grants) ? project.funding_grants : [];
            const summary = project.funding_summary || {};
            const totalApproved = Number(summary.total_approved || project.funding_amount || 0);
            const totalDisbursed = Number(summary.total_disbursed || 0);
            const remaining = Math.max(0, totalApproved - totalDisbursed);

            const elAppr = document.getElementById('dtFundingSummaryApproved');
            const elDisb = document.getElementById('dtFundingSummaryDisbursed');
            const elRem = document.getElementById('dtFundingSummaryRemaining');
            if (elAppr) elAppr.textContent = `₹${totalApproved.toLocaleString('en-IN')}`;
            if (elDisb) elDisb.textContent = `₹${totalDisbursed.toLocaleString('en-IN')}`;
            if (elRem) elRem.textContent = `₹${remaining.toLocaleString('en-IN')}`;

            if (grants.length === 0) {
                container.innerHTML = '<div class="timeline-empty" style="text-align:center;padding:30px 16px;color:#64748B;font-size:13px;">No funding entries recorded yet. Click <strong>+ Add</strong> to log funding approvals or disbursements.</div>';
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
                        <div class="timeline-dot-col">
                            <div class="timeline-dot ${dotColors[st] || 'dot-blue'}"></div>
                            <div class="timeline-line"></div>
                        </div>
                        <div class="timeline-card">
                            <div class="timeline-card-header" style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                                <span class="timeline-title">${esc(title)}</span>
                                <span class="timeline-badge ${badgeColors[st] || 'badge-blue'}">${esc(st)}</span>
                            </div>
                            <div style="font-size:15px;font-weight:800;color:#0F172A;margin:4px 0;">₹${amt.toLocaleString('en-IN')}</div>
                            ${desc ? `<p class="timeline-desc" style="margin:0 0 6px;">${esc(desc)}</p>` : ''}
                            ${(g.vendor_name || g.transaction_id || g.purchase_url || invoiceHref) ? `
                                <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px 10px;margin-top:6px;font-size:12px;color:#334155;display:flex;flex-direction:column;gap:4px;">
                                    ${g.vendor_name ? `<div><strong>Vendor / Platform:</strong> ${esc(g.vendor_name)}</div>` : ''}
                                    ${g.transaction_id ? `<div><strong>Transaction ID:</strong> ${esc(g.transaction_id)}</div>` : ''}
                                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;">
                                        ${g.purchase_url ? `<a href="${esc(g.purchase_url)}" target="_blank" rel="noopener noreferrer" style="color:#7B1113;font-weight:700;text-decoration:underline;">View Purchase Link &nearr;</a>` : ''}
                                        ${invoiceHref ? `<a href="${invoiceHref}" download="${esc(g.invoice_name || 'invoice')}" style="color:#0369A1;font-weight:700;text-decoration:underline;">Download Invoice (${esc(g.invoice_name || 'Receipt')})</a>` : ''}
                                    </div>
                                </div>
                            ` : ''}
                            <div class="timeline-meta" style="margin-top:6px;">${esc(dateStr)}${g.created_by_name ? ' • ' + esc(g.created_by_name) : ''}</div>
                        </div>
                    </div>
                `;
            }).join('');
        },

        renderOverviewTab(project, team) {
            const leadEl = document.getElementById('dtOvLead');
            const mentorEl = document.getElementById('dtOvMentor');
            const classTeacherEl = document.getElementById('dtOvClassTeacher');
            const catEl = document.getElementById('dtOvCategory');
            const deptEl = document.getElementById('dtOvDepartment');
            const stagePill = document.getElementById('dtOvStagePill');
            const stageText = document.getElementById('dtOvStageText');
            const sizeEl = document.getElementById('dtOvTeamSize');
            const descEl = document.getElementById('dtOvDescription');

            if (leadEl) leadEl.textContent = project.lead_name || 'Founder Lead';
            if (classTeacherEl) classTeacherEl.textContent = (project.class_teacher || '').trim() || 'Not Assigned';

            // SuperAdmin Funding & Team Cross-Project Overview
            const saFundingEl = document.getElementById('dtSaFundingSummaryText');
            const saMembersEl = document.getElementById('dtSaMemberProjectsBox');
            if (saFundingEl) {
                const fs = project.funding_summary || {};
                const fundedAmt = Number(fs.total_approved || fs.total_disbursed || project.funding_amount || 0);
                const usedAmt = Number(fs.total_disbursed || 0);
                saFundingEl.innerHTML = fundedAmt > 0
                    ? `This project has been funded <strong>₹${fundedAmt.toLocaleString('en-IN')}</strong> and used <strong>₹${usedAmt.toLocaleString('en-IN')}</strong>.`
                    : `This project has not received any funding yet (Funded: <strong>₹0</strong>, Used: <strong>₹0</strong>).`;
                fetch(`/api/projects/${Number(project.id)}/fund-handling`)
                    .then((r) => r.json())
                    .then((fh) => {
                        if (!fh?.success || !fh?.summary) return;
                        const s = fh.summary;
                        const fAmt = Number(s.total_disbursed > 0 ? s.total_disbursed : (s.total_approved || fundedAmt || 0));
                        const uAmt = Number((s.verified_expenses || 0) + (s.pending_verification || 0));
                        if (document.getElementById('dtSaFundingSummaryText')) {
                            document.getElementById('dtSaFundingSummaryText').innerHTML = fAmt > 0
                                ? `This project has been funded <strong>₹${fAmt.toLocaleString('en-IN')}</strong> and used <strong>₹${uAmt.toLocaleString('en-IN')}</strong>.`
                                : `This project has not received any funding yet (Funded: <strong>₹0</strong>, Used: <strong>₹0</strong>).`;
                        }
                    })
                    .catch(() => {});
            }
            if (saMembersEl) {
                const members = Array.isArray(team) ? team : [];
                const crossMembers = members.filter((m) => Array.isArray(m.projects_list) && m.projects_list.some((p) => Number(p.id) !== Number(project.id)));
                if (crossMembers.length === 0) {
                    saMembersEl.innerHTML = `<span style="color:#64748B;">No team member is currently enrolled in another project.</span>`;
                } else {
                    saMembersEl.innerHTML = `<div style="font-weight:700;color:#0F172A;margin-bottom:4px;">Team Members Also in Another Project:</div>` +
                        crossMembers.map((m) => {
                            const otherProjs = (m.projects_list || []).filter((p) => Number(p.id) !== Number(project.id)).map((p) => this.escapeHtml(p.title || 'Project')).join(', ');
                            return `<div style="margin-top:3px;">• <a href="#" onclick="event.preventDefault(); DesktopApp.jumpToTeamMember('${String(m.id ?? '').replace(/'/g, "\\'")}')" style="color:#7B1113;font-weight:700;text-decoration:underline;">${this.escapeHtml(m.name || 'Student')}</a> — already in <strong>${otherProjs}</strong></div>`;
                        }).join('');
                }
            }
            let mentorName = project.mentor_name || '';
            if (!mentorName && team && team.length > 0) {
                const tm = team.find(m => (m.role || '').toLowerCase().includes('mentor'));
                if (tm) mentorName = tm.name;
            }
            if (mentorEl) {
                if (mentorName.trim()) {
                    mentorEl.textContent = mentorName;
                    mentorEl.style.color = '#0F172A';
                } else {
                    mentorEl.textContent = '+ Assign Mentor';
                    mentorEl.style.color = '#7B1113';
                }
            }
            if (catEl) catEl.textContent = project.category || 'Startup';
            if (deptEl) deptEl.textContent = project.department || 'Incubation';
            const st = project.stage || 'Applied';
            if (stageText) stageText.textContent = st;
            if (stagePill) stagePill.className = 'status-pill status-' + st.toLowerCase().replace(/\s+/g, '-');
            if (sizeEl) sizeEl.textContent = `${project.team_size || (team ? team.length : 1) || 1} Members`;
            if (descEl) descEl.textContent = project.description || project.tagline || 'Innovative incubation startup project.';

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

            // Registration Banner (Submitted Date + Project ID on right)
            const regBanner = document.getElementById('dtRegBanner');
            if (regBanner) {
                regBanner.style.display = 'flex';
                const refEl = document.getElementById('dtRegRefBadge');
                const dateEl = document.getElementById('dtRegDate');
                if (refEl) refEl.textContent = formattedProjectId;
                if (dateEl) dateEl.textContent = project.created_at ? new Date(project.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent';
            }

            // Repo & Demo Links
            const linksSec = document.getElementById('dtLinksSection');
            const ghLink = document.getElementById('dtGithubLink');
            const demoLink = document.getElementById('dtDemoLink');
            const cleanUrl = (u) => {
                if (!u) return '';
                const s = u.trim();
                if (!s || s === 'null' || s === 'undefined' || s === '#' || s === '-') return '';
                return /^https?:\/\//i.test(s) ? s : 'https://' + s;
            };
            const gh = cleanUrl(project.github_url);
            const demo = cleanUrl(project.demo_url);
            if (ghLink) { ghLink.href = gh || '#'; ghLink.style.display = gh ? 'inline-flex' : 'none'; }
            if (demoLink) { demoLink.href = demo || '#'; demoLink.style.display = demo ? 'inline-flex' : 'none'; }
            if (linksSec) linksSec.style.display = 'block';

            // Allotted Assets Preview
            this.renderAssetsPreview(project);

            // IIBC Project ID (if present) & Class Teacher
            const iibcIdEl = document.getElementById('dtOvIibcId');
            if (iibcIdEl) {
                iibcIdEl.textContent = formattedProjectId;
            }
            const ctEl = document.getElementById('dtOvClassTeacher');
            if (ctEl) {
                ctEl.textContent = project.class_teacher || 'Not Assigned';
            }

            // Stage, Approval Status & Total Score Summary (Visible to Students, Faculty, Admins)
            const ovScore = document.getElementById('dtOverviewTotalScoreBadge');
            if (ovScore) ovScore.textContent = `Total Marks: ${Number(project.total_score || 0)} / 50`;
            const ovStage = document.getElementById('dtOverviewCurrentStage');
            if (ovStage) ovStage.textContent = project.stage || 'Applied';
            const ovApproval = document.getElementById('dtOverviewApprovalStatus');
            if (ovApproval) ovApproval.textContent = project.review_decision || project.review_status || 'Pending Review';
            const ovNote = document.getElementById('dtOverviewProjectNoteText');
            if (ovNote) ovNote.textContent = project.project_note || project.evaluation_remarks || 'No review notes added yet.';

            // Presentation Slide Deck
            this.renderSlideDeck(project);
        },

        async uploadPitchDeckFile(file) {
            if (!file || !this.activeProjectId) return;
            const formData = new FormData();
            formData.append('pitch_deck', file);
            try {
                if (typeof this.showToast === 'function') {
                    this.showToast('Uploading presentation...');
                }
                const res = await fetch(`/api/projects/${this.activeProjectId}/pitch-deck`, {
                    method: 'POST',
                    body: formData
                });
                const data = await res.json();
                if (!res.ok || !data.success) {
                    alert(data.error || 'Failed to upload presentation.');
                    return;
                }
                if (typeof this.showToast === 'function') {
                    this.showToast('Presentation updated successfully!');
                }
                await this.loadProjectDetails(this.activeProjectId);
            } catch (err) {
                console.error('Upload pitch deck error:', err);
                alert('Network error while uploading presentation.');
            }
        },

        renderAssetsPreview(project) {
            const preview = document.getElementById('dtOvAssetsPreview');
            const badge = document.getElementById('dtOvAssetsBadge');
            if (!preview) return;
            const assets = Array.isArray(project.allotted_assets) ? project.allotted_assets : [];
            if (assets.length === 0) {
                preview.innerHTML = '<span style="font-size: 11.5px; color: #94A3B8; font-weight: 500;">No assets allotted yet • Click to allot hardware or seed grant</span>';
                if (badge) badge.textContent = '+ Allot Asset ↗';
                return;
            }
            if (badge) badge.textContent = `${assets.length} Allotted ↗`;
            let html = '';
            assets.slice(0, 3).forEach(a => {
                const isMoney = a.type === 'money' || Boolean(a.amount);
                if (isMoney) {
                    const amt = Number(a.amount) || 0;
                    html += `<span style="display: inline-flex; align-items: center; gap: 4px; background: #FFFFFF; border: 1px solid #E2E8F0; padding: 3px 8px; border-radius: 6px; font-size: 11.5px;"><strong style="color: #7B1113;">${amt > 0 ? '₹' + amt.toLocaleString('en-IN') : 'Grant'}</strong> <span style="color: #64748B;">(${a.name || 'Grant'})</span></span>`;
                } else {
                    html += `<span style="display: inline-flex; align-items: center; gap: 4px; background: #FFFFFF; border: 1px solid #E2E8F0; padding: 3px 8px; border-radius: 6px; font-size: 11.5px;"><strong style="color: #0F172A;">${a.name || 'Hardware'}</strong>${a.tag_number ? ` <span style="color:#64748B;">(${a.tag_number})</span>` : ''}</span>`;
                }
            });
            if (assets.length > 3) {
                html += `<span style="font-size: 11px; color: #7B1113; font-weight: 700; background: #FDF2F2; border: 1px solid #FECDD3; padding: 2px 7px; border-radius: 6px;">+${assets.length - 3} more</span>`;
            }
            preview.innerHTML = html;
        },

        _deckRenderSeq: 0,
        activePdfUrl: '',

        async ensurePdfJs() {
            if (!window.pdfjsLib) {
                for (let i = 0; i < 35; i++) {
                    await new Promise((r) => setTimeout(r, 100));
                    if (window.pdfjsLib) break;
                }
            }
            if (window.pdfjsLib && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js';
            }
            return window.pdfjsLib || null;
        },

        formatDeckSize(bytes) {
            const b = Number(bytes || 0);
            if (!b || b <= 0) return '';
            if (b >= 1024 * 1024) return `(${(b / (1024 * 1024)).toFixed(1)} MB)`;
            return `(${Math.max(1, Math.round(b / 1024))} KB)`;
        },

        resolveProjectDeckInfo(project) {
            const docs = Array.isArray(project?.documents) ? project.documents : [];
            const pitchDoc =
                docs.find((d) => String(d.document_type || '') === 'pitch_deck') ||
                docs.find((d) => String(d.original_name || '').toLowerCase().endsWith('.pdf')) ||
                docs[0] ||
                null;

            const fileName =
                project?.pitch_deck_file ||
                pitchDoc?.original_name ||
                `${(project?.title || 'Project').replace(/\s+/g, '_')}_Pitch_Deck.pptx`;

            let fileUrl = project?.pitch_deck_url || '';
            if (!fileUrl && pitchDoc?.stored_filename) {
                fileUrl = `/api/uploads/registrations/${pitchDoc.stored_filename}`;
            }
            if (fileUrl.startsWith('/storage/uploads/registrations/')) {
                fileUrl = fileUrl.replace('/storage/uploads/registrations/', '/api/uploads/registrations/');
            }

            const mime = String(pitchDoc?.mime_type || '').toLowerCase();
            const ext = (
                project?.pitch_deck_type ||
                fileName.split('.').pop() ||
                (fileUrl ? fileUrl.split('.').pop() : '') ||
                'pptx'
            ).toLowerCase();
            const isPdf =
                ext === 'pdf' ||
                fileName.toLowerCase().endsWith('.pdf') ||
                fileUrl.toLowerCase().endsWith('.pdf') ||
                mime.includes('pdf');
            const fileSize = Number(project?.pitch_deck_size || pitchDoc?.file_size || 0);

            return { fileName, fileUrl, ext, isPdf, fileSize };
        },

        async renderSlideDeck(project) {
            const seq = ++this._deckRenderSeq;
            this.currentSlideIndex = 1;
            this.activePdfDoc = null;
            this.activePdfUrl = '';

            const { fileName, fileUrl, ext, isPdf, fileSize } = this.resolveProjectDeckInfo(project);

            const nameEl = document.getElementById('dtPitchDeckFileName');
            const sizeEl = document.getElementById('dtPitchDeckFileSize');
            const badge = document.getElementById('dtPresBadge');
            const dlBtn = document.getElementById('dtBtnDownloadDeck');
            const carousel = document.getElementById('dtProjectSlideCarousel');
            const vp = document.getElementById('dtFeaturedSlideViewport');
            const cnt = document.getElementById('dtFeaturedSlideCounter');

            if (nameEl) nameEl.textContent = fileName;
            if (sizeEl) sizeEl.textContent = this.formatDeckSize(fileSize);
            if (dlBtn) {
                if (fileUrl) { dlBtn.href = fileUrl; dlBtn.download = fileName; dlBtn.style.display = 'inline-flex'; }
                else dlBtn.style.display = 'none';
            }

            if (isPdf && fileUrl) {
                if (badge) badge.textContent = 'PDF • Loading...';
                if (vp) {
                    vp.innerHTML = `
                        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #FFFFFF; font-size: 12px; font-weight: 600;">
                            <div class="spinner" style="width: 22px; height: 22px; border: 2.5px solid rgba(255,255,255,0.25); border-top-color: #EBA73C; border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
                            <span>Loading presentation slides...</span>
                        </div>
                    `;
                }

                try {
                    const pdfLib = await this.ensurePdfJs();
                    if (seq !== this._deckRenderSeq) return;

                    if (pdfLib) {
                        const doc = await pdfLib.getDocument({ url: fileUrl, withCredentials: true }).promise;
                        if (seq !== this._deckRenderSeq) return;

                        this.activePdfDoc = doc;
                        this.activePdfUrl = fileUrl;
                        this.activeSlideCount = doc.numPages;
                        if (badge) badge.textContent = `PDF • ${doc.numPages} Slides`;

                        await this.renderPdfSlideToTarget(1, 'dtFeaturedSlideViewport', 'dtFeaturedSlideCounter');
                        if (seq !== this._deckRenderSeq) return;

                        if (carousel) {
                            carousel.innerHTML = '';
                            const max = Math.min(doc.numPages, 12);
                            for (let i = 1; i <= max; i++) {
                                const thumb = document.createElement('div');
                                thumb.className = `dt-slide-thumb ${i === 1 ? 'active' : ''}`;
                                thumb.setAttribute('data-slide', String(i));
                                thumb.style.cssText = `width: 100%; aspect-ratio: 16 / 9; border-radius: 8px; overflow: hidden; border: ${i === 1 ? '2px solid #7B1113' : '1px solid #CBD5E1'}; background: #FFFFFF; cursor: pointer; position: relative; display: flex; align-items: center; justify-content: center; box-sizing: border-box;`;

                                const canvas = document.createElement('canvas');
                                canvas.style.cssText = 'width: 100%; height: 100%; object-fit: contain; display: block; background: #FFFFFF;';
                                thumb.appendChild(canvas);

                                const numPill = document.createElement('span');
                                numPill.textContent = String(i).padStart(2, '0');
                                numPill.style.cssText = 'position: absolute; top: 3px; right: 4px; background: rgba(15,23,42,0.82); color: #FFFFFF; font-size: 9px; font-weight: 800; padding: 1px 4px; border-radius: 4px;';
                                thumb.appendChild(numPill);

                                thumb.onclick = (e) => { e.stopPropagation(); this.goToSlide(i); };
                                carousel.appendChild(thumb);

                                try {
                                    const page = await doc.getPage(i);
                                    if (seq !== this._deckRenderSeq) return;
                                    const baseVp = page.getViewport({ scale: 1 });
                                    const scale = Math.max(160 / baseVp.width, 90 / baseVp.height);
                                    const scaledVp = page.getViewport({ scale });
                                    canvas.width = scaledVp.width;
                                    canvas.height = scaledVp.height;
                                    await page.render({ canvasContext: canvas.getContext('2d'), viewport: scaledVp }).promise;
                                } catch (thumbErr) {
                                    console.warn(`Thumbnail ${i} render error:`, thumbErr);
                                }
                            }
                        }
                        return;
                    }
                } catch (e) {
                    console.warn('PDF.js render fallback to iframe:', e);
                }

                if (seq !== this._deckRenderSeq) return;
                // Browser native PDF iframe fallback when PDF.js fails or is unavailable
                this.activePdfUrl = fileUrl;
                this.activeSlideCount = 1;
                if (badge) badge.textContent = 'PDF • Uploaded';
                if (cnt) cnt.textContent = 'PDF Document';
                if (vp) {
                    vp.innerHTML = `<iframe src="${this.escapeHtml(fileUrl)}#toolbar=1&navpanes=0" style="width: 100%; height: 100%; border: none; background: #FFFFFF;" title="Project Presentation PDF"></iframe>`;
                }
                if (carousel) {
                    carousel.innerHTML = `<div style="padding: 10px; font-size: 11px; color: #64748B; text-align: center;">Uploaded PDF loaded in preview.</div>`;
                }
                return;
            }

            // Non-PDF (.pptx / .ppt) or mock preview
            this.activeSlideCount = 5;
            if (badge) badge.textContent = fileUrl ? `${ext.toUpperCase()} • Uploaded` : `${ext.toUpperCase()} • 5 Slides`;
            this.renderSimulatedSlide(1, 'dtFeaturedSlideViewport', 'dtFeaturedSlideCounter');
            if (carousel) {
                const labels = ['Title Slide', 'Problem', 'Solution', 'Architecture', 'Traction & Ask'];
                carousel.innerHTML = labels.map((lbl, idx) => `
                    <div onclick="event.stopPropagation(); DesktopApp.goToSlide(${idx + 1})"
                         class="dt-slide-thumb ${idx === 0 ? 'active' : ''}"
                         data-slide="${idx + 1}"
                         style="width: 100%; aspect-ratio: 16 / 9; border-radius: 7px; border: ${idx === 0 ? '2px solid #7B1113' : '1px solid #CBD5E1'}; background: linear-gradient(135deg, #0F172A, #1E293B); color: #FFFFFF; padding: 5px 6px; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box; overflow: hidden;">
                        <span style="font-size: 8.5px; color: #EBA73C; font-weight: 800; line-height: 1.1;">SLIDE ${String(idx + 1).padStart(2, '0')}</span>
                        <span style="font-size: 9.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.15;">${lbl}</span>
                    </div>
                `).join('');
            }
        },

        async goToSlide(num) {
            this.currentSlideIndex = Math.max(1, Math.min(this.activeSlideCount, num));
            document.querySelectorAll('#dtProjectSlideCarousel .dt-slide-thumb').forEach(t => {
                const isAct = Number(t.getAttribute('data-slide')) === this.currentSlideIndex;
                t.style.border = isAct ? '2px solid #7B1113' : '1px solid #CBD5E1';
            });
            if (this.activePdfDoc) {
                await this.renderPdfSlideToTarget(this.currentSlideIndex, 'dtFeaturedSlideViewport', 'dtFeaturedSlideCounter');
            } else if (this.activePdfUrl) {
                const vp = document.getElementById('dtFeaturedSlideViewport');
                if (vp) {
                    vp.innerHTML = `<iframe src="${this.escapeHtml(this.activePdfUrl)}#toolbar=1&navpanes=0" style="width: 100%; height: 100%; border: none; background: #FFFFFF;" title="Project Presentation PDF"></iframe>`;
                }
            } else {
                this.renderSimulatedSlide(this.currentSlideIndex, 'dtFeaturedSlideViewport', 'dtFeaturedSlideCounter');
            }
        },

        navigateSlide(delta) {
            this.goToSlide(this.currentSlideIndex + delta);
        },

        _viewportSeq: {},
        _viewportTasks: {},

        async renderPdfSlideToTarget(pageNum, viewportId, counterId) {
            const vp = document.getElementById(viewportId);
            const cnt = document.getElementById(counterId);
            if (!vp || !this.activePdfDoc) return;

            const nextSeq = (this._viewportSeq[viewportId] || 0) + 1;
            this._viewportSeq[viewportId] = nextSeq;
            if (this._viewportTasks[viewportId]) {
                try { this._viewportTasks[viewportId].cancel(); } catch (_) { }
                this._viewportTasks[viewportId] = null;
            }

            if (cnt) cnt.textContent = `Slide ${pageNum} of ${this.activePdfDoc.numPages}`;
            const page = await this.activePdfDoc.getPage(pageNum);
            if (this._viewportSeq[viewportId] !== nextSeq) return;

            const baseViewport = page.getViewport({ scale: 1 });
            const isStage = viewportId === 'dtPresentationStageViewport';
            const isViewer = viewportId === 'dtSlideViewerViewport';
            const targetW = vp.clientWidth || (isStage ? 1100 : isViewer ? 860 : 520);
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const scale = Math.max(1.25, Math.min(2.8, (targetW / baseViewport.width) * dpr));
            const viewport = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            canvas.style.cssText = 'max-width: 100%; max-height: 100%; width: 100%; height: 100%; object-fit: contain; display: block; background: #FFFFFF;';
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            const renderTask = page.render({ canvasContext: ctx, viewport });
            this._viewportTasks[viewportId] = renderTask;
            try {
                await renderTask.promise;
            } catch (err) {
                if (err?.name === 'RenderingCancelledException') return;
                throw err;
            }
            if (this._viewportSeq[viewportId] !== nextSeq) return;
            vp.innerHTML = '';
            vp.appendChild(canvas);
        },

        renderSimulatedSlide(slideNum, viewportId, counterId) {
            const vp = document.getElementById(viewportId);
            const cnt = document.getElementById(counterId);
            if (!vp) return;
            const p = this.activeProjectData || { title: 'Startup Portfolio', tagline: 'Incubation Innovation', lead_name: 'Founder', department: 'Incubation', description: '' };
            if (cnt) cnt.textContent = `Slide ${slideNum} of 5`;

            const slides = [
                { badge: 'TITLE SLIDE', title: p.title, body: p.tagline || 'Innovative Incubation Startup Portfolio', foot: `Lead: ${p.lead_name || 'Student Founder'} • ${p.department || 'IIBC'}` },
                { badge: 'PROBLEM STATEMENT', title: 'Core Challenge & Market Gap', body: p.description || 'Addressing operational bottlenecks through intelligent automation and data-driven workflows.', foot: 'Problem Validation & Research' },
                { badge: 'OUR SOLUTION', title: `${p.title} Architecture`, body: 'Modular, scalable platform combining cloud telemetry, intuitive workflows, and real-time analytics.', foot: 'Product Innovation & IP' },
                { badge: 'EXECUTION & TECH', title: 'Technical Stack & Prototype', body: `Category: ${p.category || 'Technology'} • Team Size: ${p.team_size || 1} Members • Mentor: ${p.mentor_name || 'Assigned Committee'}`, foot: 'System Implementation' },
                { badge: 'TRACTION & ASK', title: 'Incubation Roadmap & Grant Request', body: `Requested Grant: ${p.funding_amount || '₹ 0'} • Current Milestone: ${p.stage || 'Applied'}`, foot: 'IIBC Incubation Proposal' }
            ];
            const s = slides[(slideNum - 1) % slides.length];
            const isStage = viewportId === 'dtPresentationStageViewport';
            const pad = isStage ? '64px 84px' : '26px 32px';
            const badgeSize = isStage ? '15px' : '10.5px';
            const titleSize = isStage ? '48px' : '20px';
            const bodySize = isStage ? '23px' : '13px';
            const footSize = isStage ? '15px' : '11px';

            vp.innerHTML = `
                <div style="width: 100%; height: 100%; padding: ${pad}; background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%); color: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box;">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <span style="font-size: ${badgeSize}; font-weight: 800; color: #EBA73C; letter-spacing: 0.08em;">${s.badge}</span>
                        <span style="font-size: ${badgeSize}; color: #94A3B8; font-weight: 600;">IIBC INCUBATION PITCH DECK</span>
                    </div>
                    <div style="margin: auto 0;">
                        <h3 style="margin: 0 0 12px 0; font-size: ${titleSize}; font-weight: 800; color: #FFFFFF; line-height: 1.2;">${s.title}</h3>
                        <p style="margin: 0; font-size: ${bodySize}; color: #CBD5E1; line-height: 1.6; max-width: 90%;">${s.body}</p>
                    </div>
                    <div style="font-size: ${footSize}; color: #94A3B8; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 10px;">${s.foot}</div>
                </div>
            `;
        },

        // Team Tab Rendering
        renderTeamTab(team, query = '') {
            const listEl = document.getElementById('dtTeamMembersList');
            const badge = document.getElementById('dtTeamCountBadge');
            const idCard = document.getElementById('dtStudentIdCard');
            const members = Array.isArray(team) ? team : [];
            if (badge) badge.textContent = members.length;
            if (!listEl) return;

            const q = (query || '').trim().toLowerCase();
            const filtered = q ? members.filter(m => (m.name || '').toLowerCase().includes(q) || (m.role || '').toLowerCase().includes(q) || (m.department || '').toLowerCase().includes(q)) : members;

            if (filtered.length === 0) {
                listEl.innerHTML = `<div style="text-align: center; padding: 28px; color: #94A3B8; font-size: 13px;">${members.length === 0 ? 'No team members registered yet.' : 'No matching team members found.'}</div>`;
                if (idCard) idCard.style.display = 'none';
                return;
            }

            listEl.innerHTML = filtered.map((m) => {
                const initials = (m.name || 'S').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
                const isActive = this.activeMemberId == m.id;
                const safeId = String(m.id ?? '').replace(/'/g, "\\'");
                const avatarHtml = m.avatar_img
                    ? `<img src="${this.escapeHtml(m.avatar_img)}" alt="${this.escapeHtml(m.name || 'Member')}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" style="width: 100%; height: 100%; object-fit: cover; object-position: center 20%; border-radius: inherit; display: block;" /><span style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center;">${this.escapeHtml(initials)}</span>`
                    : `<span>${this.escapeHtml(initials)}</span>`;
                return `
                    <div class="guest-item-card ${isActive ? 'is-active-member' : ''}" data-member-id="${this.escapeHtml(m.id)}" onclick="DesktopApp.selectTeamMember('${safeId}')">
                        <div class="guest-left-info">
                            <div class="guest-num-badge" style="overflow: hidden; padding: 0;">${avatarHtml}</div>
                            <div class="guest-name-col">
                                <h4>
                                    <span>${this.escapeHtml(m.name || 'Member')}</span>
                                    ${m.is_lead ? '<span style="font-size: 10px; font-weight: 700; background: #FDF2F2; color: #7B1113; border: 1px solid #FECDD3; padding: 1px 7px; border-radius: 9999px;">Lead</span>' : ''}
                                </h4>
                                <p>${this.escapeHtml(m.role || 'Team Member')} • ${this.escapeHtml(m.department || 'Incubation')}${m.roll_number ? ` • ${this.escapeHtml(m.roll_number)}` : ''}</p>
                            </div>
                        </div>
                        <div class="guest-right-actions" style="${this.isLookupOnlyView ? 'display:none;' : ''}">
                            <button type="button" class="circle-action-btn btn-more dt-btn-member-more" onclick="event.stopPropagation(); DesktopApp.openTeamMemberActionMenu('${safeId}', this, event)" title="Member Actions" aria-label="Member Actions">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                                    <circle cx="5" cy="12" r="2"/>
                                    <circle cx="12" cy="12" r="2"/>
                                    <circle cx="19" cy="12" r="2"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        },

        jumpToTeamMember(memberId) {
            this.switchDetailTab('team');
            setTimeout(() => this.selectTeamMember(memberId), 50);
        },

        filterTeamMembers(query) {
            this.renderTeamTab(this.activeTeam, query);
        },

        selectTeamMember(memberId) {
            const idCard = document.getElementById('dtStudentIdCard');
            if (!idCard) return;
            if (this.activeMemberId == memberId && idCard.style.display !== 'none') {
                this.activeMemberId = null;
                idCard.style.display = 'none';
                this.renderTeamTab(this.activeTeam, document.getElementById('dtTeamSearchInput')?.value || '');
                return;
            }
            const m = this.activeTeam.find(item => item.id == memberId);
            if (!m) return;
            this.activeMemberId = memberId;
            this.renderTeamTab(this.activeTeam, document.getElementById('dtTeamSearchInput')?.value || '');

            const initials = (m.name || 'ST').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
            const avatarEl = document.getElementById('dtIdCardAvatar');
            if (avatarEl) {
                avatarEl.innerHTML = m.avatar_img
                    ? `<img src="${m.avatar_img}" alt="${m.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" /><span style="display:none;">${initials}</span>`
                    : `<span>${initials}</span>`;
            }
            document.getElementById('dtIdCardName').textContent = m.name || 'Student';
            document.getElementById('dtIdCardRoleBadge').textContent = m.role || (m.is_lead ? 'Project Lead' : 'Member');
            document.getElementById('dtIdCardDeptBadge').textContent = m.department || 'Incubation';
            document.getElementById('dtIdCardClass').textContent = m.academic_year || 'Final Year';
            document.getElementById('dtIdCardRollNumber').textContent = m.roll_number || 'IIBC-REG';
            document.getElementById('dtIdCardDepartment').textContent = m.department || 'BE';
            document.getElementById('dtIdCardBatch').textContent = m.batch || '2022-2026';
            document.getElementById('dtIdCardYear').textContent = m.academic_year || 'Final Year • Sem 8';
            document.getElementById('dtIdCardBarcodeNum').textContent = `IIBC-STU-${String(m.id).padStart(4, '0')}-AUTH`;

            const ongoingTextEl = document.getElementById('dtIdCardOngoingProjectsText');
            const projList = Array.isArray(m.projects_list) && m.projects_list.length > 0
                ? m.projects_list
                : (this.activeProjectData ? [{ id: this.activeProjectData.id, title: this.activeProjectData.title }] : []);
            if (ongoingTextEl) {
                ongoingTextEl.textContent = projList.map((p) => p.title || 'Project').join(' → ') || '--';
            }

            const domList = document.getElementById('dtIdCardDomainsList');
            if (domList) {
                const doms = (m.area_of_interest || 'AI, Software').split(',').map(s => s.trim()).filter(Boolean);
                domList.innerHTML = doms.map(d => `<span class="id-domain-pill">${d}</span>`).join('');
            }
            const isStudentRole = (window.CURRENT_USER?.role || '').toLowerCase().trim() === 'student';
            const pBtn = document.getElementById('dtIdCardPhoneBtn');
            const wBtn = document.getElementById('dtIdCardWaBtn');
            const eBtn = document.getElementById('dtIdCardEmailBtn');
            if (pBtn) { pBtn.href = m.phone ? `tel:${m.phone}` : '#'; pBtn.style.display = isStudentRole ? 'none' : 'inline-flex'; }
            if (wBtn) { wBtn.href = m.phone ? `https://wa.me/${m.phone.replace(/\D/g, '')}` : '#'; wBtn.style.display = isStudentRole ? 'none' : 'inline-flex'; }
            if (eBtn) { eBtn.href = m.email ? `mailto:${m.email}` : '#'; eBtn.style.display = isStudentRole ? 'none' : 'inline-flex'; }

            idCard.style.display = 'block';
            idCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        },

        // Evaluation Tab Rendering
        renderEvaluationTab(project, criteria, facultyEvaluations) {
            const evalContainer = document.getElementById('dtFacultyEvaluationsBreakdown');
            if (evalContainer) {
                const evals = Array.isArray(facultyEvaluations) ? facultyEvaluations : [];
                if (evals.length === 0) {
                    evalContainer.innerHTML = `
                        <div class="details-section-card" style="margin-bottom: 12px; background: #F8FAFC;">
                            <div style="font-size: 13px; font-weight: 800; color: #0F172A; margin-bottom: 4px;">Faculty Evaluations Breakdown</div>
                            <div style="font-size: 12px; color: #64748B;">Next-stage progression requires approval from 2 faculty members or the Project Friday In-charge.</div>
                        </div>
                    `;
                } else {
                    const rowsHtml = evals.map(ev => {
                        const evalName = this.escapeHtml(ev.evaluator_name || 'Faculty');
                        const score = Number(ev.total_score || 0);
                        const dec = this.escapeHtml(ev.review_decision || 'Submitted');
                        const rem = ev.remarks ? `<div style="font-size: 11.5px; color: #475569; margin-top: 4px;">"${this.escapeHtml(ev.remarks)}"</div>` : '';
                        return `
                            <div style="padding: 10px 12px; border: 1px solid #E2E8F0; border-radius: 10px; background: #FFFFFF; margin-bottom: 8px;">
                                <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">
                                    <div>
                                        <span style="font-size: 13px; font-weight: 800; color: #0F172A;">${evalName}</span>
                                        <span style="font-size: 11px; color: #64748B; margin-left: 6px;">(${dec})</span>
                                    </div>
                                    <span style="font-size: 12.5px; font-weight: 800; color: #7B1113; background: #FDF2F2; border: 1px solid #FECDD3; padding: 2px 9px; border-radius: 999px;">${score} / 50</span>
                                </div>
                                ${rem}
                            </div>
                        `;
                    }).join('');
                    evalContainer.innerHTML = `
                        <div class="details-section-card" style="margin-bottom: 12px; background: #F8FAFC;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                                <div>
                                    <div style="font-size: 13.5px; font-weight: 800; color: #0F172A;">Faculty Evaluations (${evals.length})</div>
                                    <div style="font-size: 11.5px; color: #64748B;">Individual marks submitted by faculty evaluators</div>
                                </div>
                                <div style="font-size: 12.5px; font-weight: 800; color: #15803D; background: #F0FDF4; border: 1px solid #BBF7D0; padding: 4px 10px; border-radius: 999px;">
                                    Overall Avg: ${Number(project.total_score || 0)} / 50
                                </div>
                            </div>
                            ${rowsHtml}
                        </div>
                    `;
                }
            }

            const tbody = document.getElementById('dtEvaluationRubricBody');
            const list = Array.isArray(criteria) ? criteria : [];
            if (tbody) {
                if (list.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 20px; color: #94A3B8;">No evaluation rubric criteria configured yet.</td></tr>`;
                } else {
                    tbody.innerHTML = list.map((item, idx) => {
                        const max = item.max_marks || item.marks || 10;
                        const awarded = (item.marks_awarded !== undefined && item.marks_awarded !== null) ? Number(item.marks_awarded) : 0;
                        const name = item.criterion_name || item.name || item.title || `Criterion ${idx + 1}`;
                        let chips = '';
                        for (let m = 0; m <= max; m++) {
                            chips += `<button type="button" class="mark-chip ${m === awarded ? 'is-selected' : ''}" id="dtChip_${item.id}_${m}" data-mark="${m}" onclick="DesktopApp.selectCriterionMark(${item.id}, ${m}, ${max}, event)" aria-label="Award ${m} marks">${m}</button>`;
                        }
                        return `
                            <tr class="rubric-item-row" id="dtRubricRow_${item.id}">
                                <td class="col-sr">${idx + 1}</td>
                                <td class="col-criteria" onclick="DesktopApp.toggleMarksDrawer(${item.id}, event)" style="cursor: pointer;" title="Click to award marks for ${this.escapeHtml(name)}">${this.escapeHtml(name)}</td>
                                <td class="col-max">${max}</td>
                                <td class="col-awarded">
                                    <button type="button" class="marks-box-btn ${awarded > 0 ? 'is-scored' : ''}" id="dtMarksBoxBtn_${item.id}" onclick="DesktopApp.toggleMarksDrawer(${item.id}, event)" aria-expanded="false" title="Click to select marks (0 - ${max})">
                                        <span class="marks-box-val" id="dtMarksBoxVal_${item.id}">${awarded}</span>
                                        <svg class="marks-box-chevron" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                                    </button>
                                </td>
                            </tr>
                            <tr class="marks-drawer-tr" id="dtMarksDrawerTr_${item.id}">
                                <td colspan="4" class="marks-drawer-td">
                                    <div class="marks-drawer-animator" id="dtMarksDrawerAnim_${item.id}">
                                        <div class="marks-drawer-inner">
                                            <div class="marks-chips-row ${max <= 5 ? 'is-compact-count' : ''}">${chips}</div>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join('');
                }
            }
            this.recalculateRubricTotal();

            const fundEl = document.getElementById('dtEvaluationFundingInput');
            if (fundEl) {
                fundEl.value = (project.funding_amount && project.funding_amount !== '₹ 5,00,000')
                    ? project.funding_amount
                    : '₹ 0';
            }

            const noteEl = document.getElementById('dtProjectNoteInput');
            if (noteEl) noteEl.value = project.project_note || project.evaluation_remarks || '';

            const decision = (project.review_decision || '').trim();
            document.querySelectorAll('.dt-decision-option').forEach(el => {
                el.classList.toggle('selected', decision && el.getAttribute('data-decision') === decision);
            });
            const remEl = document.getElementById('dtReviewRemarkNoteInput');
            if (remEl) remEl.value = project.review_remarks || '';
        },

        closeAllMarksDrawers(exceptAnim = null) {
            document.querySelectorAll('[id^="dtMarksDrawerAnim_"].is-open').forEach(otherAnim => {
                if (otherAnim === exceptAnim) return;
                otherAnim.classList.remove('is-open');
                const otherId = otherAnim.id.replace('dtMarksDrawerAnim_', '');
                const otherBtn = document.getElementById(`dtMarksBoxBtn_${otherId}`);
                if (otherBtn) {
                    otherBtn.classList.remove('is-active');
                    otherBtn.setAttribute('aria-expanded', 'false');
                }
                const otherRow = document.getElementById(`dtRubricRow_${otherId}`);
                if (otherRow) otherRow.classList.remove('is-active-row');
                const otherTr = document.getElementById(`dtMarksDrawerTr_${otherId}`);
                if (otherTr) {
                    setTimeout(() => {
                        if (!otherAnim.classList.contains('is-open')) {
                            otherTr.classList.remove('is-open-tr');
                        }
                    }, 300);
                }
            });
        },

        toggleMarksDrawer(criterionId, e) {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            const anim = document.getElementById(`dtMarksDrawerAnim_${criterionId}`);
            const boxBtn = document.getElementById(`dtMarksBoxBtn_${criterionId}`);
            const rowEl = document.getElementById(`dtRubricRow_${criterionId}`);
            const trEl = document.getElementById(`dtMarksDrawerTr_${criterionId}`);
            if (!anim || !boxBtn) return;

            const shouldOpen = !anim.classList.contains('is-open');
            if (shouldOpen) {
                this.closeAllMarksDrawers(anim);
                if (trEl) trEl.classList.add('is-open-tr');
                boxBtn.classList.add('is-active');
                boxBtn.setAttribute('aria-expanded', 'true');
                if (rowEl) rowEl.classList.add('is-active-row');
                void anim.offsetHeight;
                anim.classList.add('is-open');
            } else {
                anim.classList.remove('is-open');
                boxBtn.classList.remove('is-active');
                boxBtn.setAttribute('aria-expanded', 'false');
                if (rowEl) rowEl.classList.remove('is-active-row');
                if (trEl) {
                    setTimeout(() => {
                        if (!anim.classList.contains('is-open')) {
                            trEl.classList.remove('is-open-tr');
                        }
                    }, 300);
                }
            }
        },

        async selectCriterionMark(criterionId, marks, max, e) {
            if (e) e.stopPropagation();
            const valEl = document.getElementById(`dtMarksBoxVal_${criterionId}`);
            const btnEl = document.getElementById(`dtMarksBoxBtn_${criterionId}`);
            if (valEl) valEl.textContent = marks;
            if (btnEl) btnEl.classList.toggle('is-scored', marks > 0);
            const item = this.activeCriteria.find(c => c.id == criterionId);
            if (item) item.marks_awarded = marks;
            this.recalculateRubricTotal();

            const anim = document.getElementById(`dtMarksDrawerAnim_${criterionId}`);
            if (anim) {
                anim.querySelectorAll('.mark-chip').forEach((chip) => {
                    const chipVal = parseInt(chip.getAttribute('data-mark'), 10);
                    chip.classList.toggle('is-selected', chipVal === marks);
                });
            }

            try {
                const res = await fetch('/api/evaluation/update-mark', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ criterion_id: criterionId, project_id: this.activeProjectId, marks_awarded: marks })
                });
                const data = await res.json().catch(() => ({}));
                if (Array.isArray(data?.updates)) {
                    this.activeUpdates = data.updates;
                    this.renderUpdatesTab(this.activeUpdates);
                }
                this.showToast(`Saved ${marks}/${max} marks!`);
            } catch (err) { console.error(err); }
        },

        recalculateRubricTotal() {
            const total = this.activeCriteria.reduce((s, c) => s + (Number(c.marks_awarded) || 0), 0);
            const max = this.activeCriteria.reduce((s, c) => s + (Number(c.max_marks || c.marks) || 10), 0) || 50;
            const badge = document.getElementById('dtEvalTotalScore');
            if (badge) badge.textContent = `Total: ${total} / ${max}`;
        },

        async saveFundingAmount(amount) {
            if (!this.activeProjectId) return;
            try {
                await fetch(`/api/projects/${this.activeProjectId}/funding`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount })
                });
                if (this.activeProjectData) this.activeProjectData.funding_amount = amount;
                this.showToast('Funding request updated!');
            } catch (err) { console.error(err); }
        },

        async saveProjectNote(val) {
            if (!this.activeProjectId) return;
            try {
                await fetch('/api/evaluation/remarks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ project_id: this.activeProjectId, project_note: val, remarks: val })
                });
                const badge = document.getElementById('dtProjectNoteSaveBadge');
                if (badge) { badge.style.display = 'inline-block'; setTimeout(() => badge.style.display = 'none', 2000); }
                this.showToast('Project note saved!');
            } catch (err) { console.error(err); }
        },

        async selectReviewDecision(decision) {
            if (!this.activeProjectId) return;
            document.querySelectorAll('.dt-decision-option').forEach(el => {
                el.classList.toggle('selected', el.getAttribute('data-decision') === decision);
            });
            try {
                const res = await fetch('/api/evaluation/decision', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ project_id: this.activeProjectId, decision })
                });
                const data = await res.json().catch(() => ({}));
                this._projectDetailCache?.delete(Number(this.activeProjectId));
                if (this.activeProjectData) {
                    this.activeProjectData.review_decision = decision;
                    if (data?.stage) {
                        this.activeProjectData.stage = data.stage;
                        this.renderRightPanelHeader(this.activeProjectData);
                    }
                }
                if (data?.stage) {
                    const card = document.querySelector(`.desktop-project-card[data-id="${this.activeProjectId}"]`);
                    if (card) {
                        card.setAttribute('data-stage', data.stage);
                        const stageSpan = card.querySelector('.card-stage-text, .dt-card-stage');
                        if (stageSpan) stageSpan.textContent = data.stage;
                    }
                }
                if (Array.isArray(data?.updates)) {
                    this.activeUpdates = data.updates;
                    this.renderUpdatesTab(this.activeUpdates);
                }
                this.showToast(`Stage updated: ${decision}`);
            } catch (err) { console.error(err); }
        },

        async saveReviewRemarks() {
            if (!this.activeProjectId) return;
            const remarks = document.getElementById('dtReviewRemarkNoteInput')?.value?.trim() || '';
            try {
                const res = await fetch('/api/evaluation/remarks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ project_id: this.activeProjectId, review_remarks: remarks })
                });
                const data = await res.json().catch(() => ({}));
                if (Array.isArray(data?.updates)) {
                    this.activeUpdates = data.updates;
                    this.renderUpdatesTab(this.activeUpdates);
                }
                this.showToast('Evaluator remarks saved!');
            } catch (err) { console.error(err); }
        },

        // Updates Tab Rendering (Imported 1:1 Design, Icons, Format & Components from Mobile app.js)
        timelineIcons: (() => {
            const icons = {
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
            icons.x = icons.cross;
            icons.rejected = icons.cross;
            icons.revision = icons.refresh;
            icons.tools = icons.refresh;
            icons.rework = icons.refresh;
            icons.cap = icons.mentor;
            icons.guide = icons.mentor;
            icons.arrow = icons.forward;
            icons.star = icons.award;
            icons.founder = icons.crown;
            return icons;
        })(),

        resolveTimelineNodeMeta(u) {
            const ICONS = this.timelineIcons;
            const title = (u.title || '').trim();
            const tLower = title.toLowerCase();
            const desc = (u.description || '').trim();
            const dLower = desc.toLowerCase();
            const rawIcon = (u.icon_type || '').toLowerCase();
            const rawColor = (u.color || '').toLowerCase();

            if (tLower.includes('review decision') || dLower.includes('review decision') || tLower.includes('decision:')) {
                if (dLower.includes('not approved') || tLower.includes('not approved') || dLower.includes('rejected')) {
                    return { icon: ICONS.cross, colorClass: 'red', badgeText: '', badgeColor: 'red' };
                }
                if (dLower.includes('needs revision') || tLower.includes('needs revision') || dLower.includes('revision') || dLower.includes('rework') || dLower.includes('feedback')) {
                    return { icon: ICONS.refresh, colorClass: 'amber', badgeText: '', badgeColor: 'amber' };
                }
                if (dLower.includes('recommended') || dLower.includes('approved') || tLower.includes('approved')) {
                    return { icon: ICONS.check, colorClass: 'green', badgeText: 'Approved', badgeColor: 'green' };
                }
            }
            if (tLower.includes('step 7') || tLower.includes('suitable for incubation') || dLower.includes('pre-incubation') || dLower.includes('post-incubation') || tLower.includes('referred to incubation') || dLower.includes('suitable for incubation') || rawIcon === 'rocket') {
                return { icon: ICONS.rocket, colorClass: 'green', badgeText: 'Step 7 • Incubation Track', badgeColor: 'green' };
            }
            if (tLower.includes('step 6') || tLower.includes('founder') || dLower.includes('founder') || tLower.includes('sunil rane') || rawIcon === 'crown') {
                return { icon: ICONS.crown, colorClass: 'indigo', badgeText: 'Step 6 • Founder Review', badgeColor: 'indigo' };
            }
            if (tLower.includes('step 5') || tLower.includes('improvement') || tLower.includes('correction') || tLower.includes('feedback and rework') || dLower.includes('rework') || dLower.includes('corrections') || rawIcon === 'refresh') {
                return { icon: ICONS.refresh, colorClass: 'amber', badgeText: 'Step 5 • Corrections', badgeColor: 'amber' };
            }
            if (tLower.includes('step 4') || tLower.includes('panel evaluate') || tLower.includes('marks awarded') || tLower.includes('evaluates and gives marks') || dLower.includes('panel evaluated') || rawIcon === 'award') {
                return { icon: ICONS.award, colorClass: 'blue', badgeText: 'Step 4 • Panel Evaluation', badgeColor: 'blue' };
            }
            if (tLower.includes('step 3') || tLower.includes('core pf') || tLower.includes('shifted to') || dLower.includes('shifted to core pf') || tLower.includes('presented to guide') || rawIcon === 'forward') {
                return { icon: ICONS.forward, colorClass: 'teal', badgeText: 'Step 3 • Core PF Team', badgeColor: 'teal' };
            }
            if (tLower.includes('step 2') || tLower.includes('choose guide') || tLower.includes('mentor') || dLower.includes('mentor assigned') || dLower.includes('faculty guide') || rawIcon === 'mentor' || rawIcon === 'cap') {
                return { icon: ICONS.mentor, colorClass: 'purple', badgeText: 'Step 2 • Guide Chosen', badgeColor: 'purple' };
            }
            if (tLower.includes('step 1') || tLower.includes('class teacher') || tLower.includes('forms groups') || tLower.includes('aishwarya') || tLower.includes('group') || tLower.includes('team formed') || tLower.includes('team member') || rawIcon === 'users') {
                return { icon: ICONS.users, colorClass: 'blue', badgeText: 'Step 1 • Groups Formed', badgeColor: 'blue' };
            }
            if (tLower.includes('stage changed to presentation') || rawIcon === 'screen') {
                return { icon: ICONS.screen, colorClass: 'purple', badgeText: 'Presentation Stage', badgeColor: 'purple' };
            }
            if (tLower.includes('stage changed to approved') || tLower.includes('stage changed to approval')) {
                return { icon: ICONS.check, colorClass: 'green', badgeText: 'Approved', badgeColor: 'green' };
            }
            if (tLower.includes('stage changed to development')) {
                return { icon: ICONS.document, colorClass: 'sky', badgeText: 'Development', badgeColor: 'blue' };
            }
            return {
                icon: ICONS[rawIcon] || ICONS.document,
                colorClass: rawColor || 'blue',
                badgeText: null,
                badgeColor: null
            };
        },

        resolvePhaseShiftMeta(u) {
            const title = (u.title || '').trim().toLowerCase();
            const desc = (u.description || '').trim().toLowerCase();

            if (title.includes('review decision') || desc.includes('review decision') || title.includes('decision:')) {
                if (desc.includes('needs revision') || title.includes('needs revision') || desc.includes('revision') || desc.includes('rework') || desc.includes('feedback')) {
                    return { phaseText: 'Shifted to Feedback & Rework (Guide Review)', colorClass: 'amber' };
                }
                if (desc.includes('not approved') || title.includes('not approved') || desc.includes('rejected')) {
                    return { phaseText: 'Shifted to Feedback & Rework (Topic Not Selected)', colorClass: 'red' };
                }
                if (desc.includes('recommended') || desc.includes('approved') || title.includes('approved')) {
                    return { phaseText: 'Shifted to Phase 5: Improvements and corrections', colorClass: 'green' };
                }
            }
            if (title.includes('presentation to founder') || desc.includes('presentation to founder') || title.includes('stage changed to presentation') || title.includes('pitch session') || desc.includes('founder sir') || title.includes('founder')) {
                if (desc.includes('suggestion') || desc.includes('rework') || desc.includes('not suitable')) {
                    return { phaseText: "Shifted to Phase 5: Improvements and corrections (Founder's suggestions)", colorClass: 'amber' };
                }
                return { phaseText: 'Shifted to Phase 6: Presentation to Founder Sir', colorClass: 'purple' };
            }
            if (title.includes('incubation') || desc.includes('incubation team') || title.includes('referred to incubation') || title.includes('stage changed to approved') || desc.includes('suitable for incubation') || desc.includes('pre-incubation') || desc.includes('post-incubation')) {
                return { phaseText: 'Shifted to Phase 7: Referred to Incubation team', colorClass: 'emerald' };
            }
            if (title.includes('improvements') || desc.includes('improvements and corrections') || title.includes('corrections') || title.includes('stage changed to development')) {
                return { phaseText: 'Shifted to Phase 5: Improvements and corrections', colorClass: 'green' };
            }
            if (title.includes('panel evaluate') || desc.includes('panel evaluate') || title.includes('marks awarded') || title.includes('stage changed to in review') || desc.includes('committee screening')) {
                return { phaseText: 'Shifted to Phase 4: Panel evaluates and gives marks', colorClass: 'sky' };
            }
            if (title.includes('presented to guide') || desc.includes('presented to guide') || title.includes('core pf') || desc.includes('shifted to core pf') || desc.includes('core pf team')) {
                return { phaseText: 'Shifted to Phase 3: Project presented to guide • Shifted to core PF team', colorClass: 'teal' };
            }
            if (title.includes('mentor') || desc.includes('mentor assigned') || desc.includes('choose guide') || title.includes('guide chosen') || desc.includes('faculty guide')) {
                return { phaseText: 'Shifted to Phase 2: Students choose their guide according to interest', colorClass: 'purple' };
            }
            if (title.includes('registration') || desc.includes('registration') || title.includes('application submitted') || desc.includes('application received') || title.includes('team member added') || title.includes('forms groups')) {
                return { phaseText: 'Phase 1: Class teacher forms groups • Proposal Registered', colorClass: 'blue' };
            }
            return null;
        },

        toggleTimelineMarksBreakdown(updateId) {
            const drawer = document.getElementById(`dtTimelineMarksDrawer_${updateId}`);
            const chevron = document.getElementById(`dtTimelineMarksChevron_${updateId}`);
            if (!drawer) return;
            const isHidden = (drawer.style.display === 'none' || !drawer.style.display);
            drawer.style.display = isHidden ? 'block' : 'none';
            if (chevron) chevron.classList.toggle('is-open', isHidden);
        },

        renderUpdatesTab(updates) {
            const container = document.getElementById('dtUpdatesTimelineContainer');
            const badge = document.getElementById('dtUpdatesCountBadge');
            let list = Array.isArray(updates) ? [...updates] : [];
            const p = this.activeProjectData;
            const criteria = Array.isArray(this.activeCriteria) ? this.activeCriteria : [];

            const hasEvalUpdate = list.some(u => (u.type === 'Evaluation') || (u.criteria_breakdown && u.criteria_breakdown.length > 0));
            if (!hasEvalUpdate && p && (
                criteria.some(c => Number(c.marks_awarded) > 0) ||
                (p.total_score && p.total_score > 0) ||
                p.review_decision ||
                p.project_note ||
                p.review_remarks
            )) {
                const totalMarks = criteria.reduce((sum, c) => sum + (Number(c.marks_awarded) || 0), 0);
                const maxMarks = criteria.reduce((sum, c) => sum + (Number(c.max_marks || c.marks) || 10), 0);
                list.unshift({
                    id: 'live_eval_' + p.id,
                    project_id: p.id,
                    title: 'Panel Evaluation & Marks Awarded',
                    description: `Total Evaluation Score: ${totalMarks}/${maxMarks} marks awarded.`,
                    author: p.evaluator_name || 'Review Evaluator',
                    type: 'Evaluation',
                    icon_type: 'award',
                    color: 'blue',
                    total_marks: totalMarks,
                    max_marks: maxMarks,
                    criteria_breakdown: criteria,
                    decision: p.review_decision || '',
                    project_note: p.project_note || p.evaluation_remarks || '',
                    review_remarks: p.review_remarks || '',
                    created_at_formatted: 'Evaluation Overview',
                    created_at: new Date().toISOString()
                });
            }

            if (badge) badge.textContent = list.length;
            if (!container) return;

            if (list.length === 0) {
                container.innerHTML = `<div style="text-align: center; padding: 24px; color: #94a3b8; font-size: 13px;">No updates registered yet.</div>`;
                return;
            }

            let html = '';
            let lastPhaseText = null;

            list.forEach(u => {
                const meta = this.resolveTimelineNodeMeta(u);
                const phaseShift = this.resolvePhaseShiftMeta(u);
                const badgeHtml = meta.badgeText ? `<span class="timeline-badge ${meta.badgeColor}">${this.escapeHtml(meta.badgeText)}</span>` : '';

                let phasePillHtml = '';
                if (phaseShift && phaseShift.phaseText && phaseShift.phaseText !== lastPhaseText) {
                    const colorCls = phaseShift.colorClass || 'gray';
                    phasePillHtml = `
                        <div class="timeline-phase-pill-container">
                            <div class="timeline-phase-pill ${colorCls}">
                                <span class="timeline-phase-dot"></span>
                                <span>${this.escapeHtml(phaseShift.phaseText)}</span>
                            </div>
                        </div>
                    `;
                    lastPhaseText = phaseShift.phaseText;
                }

                const isEvalNode = (u.type === 'Evaluation') ||
                    (u.criteria_breakdown && u.criteria_breakdown.length > 0) ||
                    (u.total_marks !== undefined && u.type !== 'Approvals');

                let cardContentHtml = '';
                if (isEvalNode) {
                    const criteriaList = (u.criteria_breakdown && u.criteria_breakdown.length > 0) ? u.criteria_breakdown : criteria;
                    const totalScore = (u.total_marks !== undefined) ? u.total_marks : criteriaList.reduce((sum, c) => sum + (Number(c.marks_awarded) || 0), 0);
                    const maxScore = (u.max_marks !== undefined) ? u.max_marks : criteriaList.reduce((sum, c) => sum + (Number(c.max_marks || c.marks) || 10), 0);
                    const decision = u.decision || (p ? p.review_decision : '');
                    const projectNote = u.project_note || (p ? (p.project_note || p.evaluation_remarks) : '');
                    const reviewRemarks = u.review_remarks || (p ? p.review_remarks : '');
                    const evaluator = u.author || 'Review Evaluator';
                    const safeUpdateId = String(u.id ?? '').replace(/'/g, "\\'");

                    let tagCls = 'timeline-eval-decision-tag';
                    const decLower = (decision || '').toLowerCase();
                    if (decLower.includes('not approved') || decLower.includes('rejected') || decLower.includes('reject')) {
                        tagCls += ' rejected';
                    } else if (decLower.includes('revision') || decLower.includes('rework') || decLower.includes('feedback')) {
                        tagCls += ' revision';
                    } else if (decLower.includes('approval') || decLower.includes('approved') || decLower.includes('recommend')) {
                        tagCls += ' approved';
                    }

                    const marksPillHtml = `
                        <div class="timeline-eval-marks-pill" onclick="DesktopApp.toggleTimelineMarksBreakdown('${safeUpdateId}')" title="Click to view rubric criteria breakdown">
                            <div class="timeline-eval-marks-left">
                                <span>Total Marks: <strong>${totalScore} / ${maxScore}</strong></span>
                            </div>
                            <div class="timeline-eval-marks-right">
                                <span class="timeline-eval-hint">Breakdown</span>
                                <svg id="dtTimelineMarksChevron_${this.escapeHtml(u.id)}" class="timeline-eval-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                            </div>
                        </div>
                    `;

                    let criteriaRowsHtml = '';
                    if (criteriaList.length > 0) {
                        criteriaRowsHtml = criteriaList.map((c, idx) => {
                            const cName = c.name || c.criterion_name || `Criterion ${idx + 1}`;
                            const cAwarded = Number(c.marks_awarded) || 0;
                            const cMax = Number(c.max_marks || c.marks) || 10;
                            return `
                                <div class="timeline-marks-item">
                                    <div class="timeline-marks-item-name">
                                        <span style="color: #94A3B8; font-weight: 600; margin-right: 4px;">${idx + 1}.</span>
                                        <span>${this.escapeHtml(cName)}</span>
                                    </div>
                                    <div class="timeline-marks-item-score ${cAwarded > 0 ? 'is-scored' : ''}">
                                        ${cAwarded} / ${cMax}
                                    </div>
                                </div>
                            `;
                        }).join('');
                    } else {
                        criteriaRowsHtml = `<div style="padding: 8px 10px; font-size: 11.5px; color: #94A3B8; text-align: center;">No criteria evaluated.</div>`;
                    }

                    const dropdownHtml = `
                        <div id="dtTimelineMarksDrawer_${this.escapeHtml(u.id)}" class="timeline-marks-dropdown" style="display: none;">
                            <div class="timeline-marks-dropdown-card">
                                <div class="timeline-marks-dropdown-header">
                                    <span>Rubric Criteria Breakdown</span>
                                    <span class="timeline-allotted-by">Allotted by <strong>${this.escapeHtml(evaluator)}</strong></span>
                                </div>
                                <div class="timeline-marks-dropdown-list">${criteriaRowsHtml}</div>
                                <div class="timeline-marks-total-row">
                                    <span>Total Evaluation Score</span>
                                    <span style="color: #2563EB;">${totalScore} / ${maxScore}</span>
                                </div>
                            </div>
                        </div>
                    `;

                    const detailsBoxHtml = `
                        <div class="timeline-eval-details-box">
                            <div class="timeline-eval-detail-row">
                                <span class="eval-detail-label">Review Decision:</span>
                                <span class="eval-detail-val">${decision ? `<span class="${tagCls}">${this.escapeHtml(decision)}</span>` : '<span class="eval-empty-text">Not decided yet</span>'}</span>
                            </div>
                            <div class="timeline-eval-note-item">
                                <span class="eval-note-label">Project Note:</span>
                                <div class="eval-note-text ${!projectNote ? 'eval-empty-text' : ''}">${projectNote ? this.escapeHtml(projectNote) : 'No project note entered'}</div>
                            </div>
                            <div class="timeline-eval-note-item">
                                <span class="eval-note-label">Remark Note:</span>
                                <div class="eval-note-text ${!reviewRemarks ? 'eval-empty-text' : ''}">${reviewRemarks ? this.escapeHtml(reviewRemarks) : 'No remark note entered'}</div>
                            </div>
                        </div>
                    `;

                    cardContentHtml = `
                        ${marksPillHtml}
                        ${dropdownHtml}
                        ${detailsBoxHtml}
                        <span class="timeline-author">By ${this.escapeHtml(evaluator)}</span>
                    `;
                } else {
                    cardContentHtml = `
                        <p class="timeline-desc">${this.escapeHtml(u.description || '')}</p>
                        <span class="timeline-author">By ${this.escapeHtml(u.author || 'Admin')}</span>
                    `;
                }

                html += `
                    ${phasePillHtml}
                    <div class="timeline-node-item">
                        <div class="timeline-node-icon ${meta.colorClass}" title="${this.escapeHtml(meta.badgeText || u.title)}">
                            ${meta.icon}
                        </div>
                        <div class="timeline-content-card">
                            <div class="timeline-card-top">
                                <h4 class="timeline-title">${this.escapeHtml(u.title)}${badgeHtml}</h4>
                                <span class="timeline-time">${this.escapeHtml(u.created_at_formatted || 'Recently')}</span>
                            </div>
                            ${cardContentHtml}
                        </div>
                    </div>
                `;
            });

            container.innerHTML = html;
        },

        // Sub-Modal Actions (Edit Overview, Team CRUD, Assets CRUD, Slide Viewer, Footer Call)
        callLead() {
            const p = this.activeProjectData || {};
            const leadMember = (this.activeTeam || []).find(m => m.is_lead) || (this.activeTeam || [])[0];
            const phone = p.lead_phone || (leadMember && leadMember.phone) || '+91 98234 56789';
            this.showToast(`Calling ${p.lead_name || 'Project Lead'} (${phone})...`, 'info');
        },

        async _populateEditOverviewDropdowns(p) {
            const ctSel = document.getElementById('dtEditClassTeacher');
            const mentorSel = document.getElementById('dtEditMentor');
            const deptSel = document.getElementById('dtEditDepartment');
            const catSel = document.getElementById('dtEditCategory');

            if (catSel) {
                const catVal = (p.category || '').trim();
                const existingCats = new Set(Array.from(catSel.options).map(o => o.value));
                document.querySelectorAll('.desktop-project-card[data-category]').forEach((card) => {
                    const c = (card.getAttribute('data-category') || '').trim();
                    if (c && !existingCats.has(c)) {
                        existingCats.add(c);
                        const opt = document.createElement('option');
                        opt.value = c;
                        opt.textContent = c;
                        catSel.insertBefore(opt, catSel.querySelector('option[value="Other"]') || null);
                    }
                });
                if (catVal && !existingCats.has(catVal)) {
                    const opt = document.createElement('option');
                    opt.value = catVal;
                    opt.textContent = catVal;
                    catSel.insertBefore(opt, catSel.querySelector('option[value="Other"]') || null);
                }
                if (catVal) catSel.value = catVal;
                this.syncDesktopSelectLabel?.(catSel);
            }

            const populateFacultySelect = (sel, emptyLabel, targetVal) => {
                if (!sel) return;
                const list = Array.isArray(this.facultyDirectoryList) ? this.facultyDirectoryList : [];
                sel.innerHTML = `<option value="">${emptyLabel}</option>`;
                list.forEach((f) => {
                    const name = String(f.full_name || '').trim();
                    if (!name) return;
                    const opt = document.createElement('option');
                    opt.value = name;
                    const sub = [f.designation, f.department].filter(Boolean).join(' • ');
                    opt.textContent = sub ? `${name} • ${sub}` : name;
                    opt.setAttribute('data-name', name);
                    opt.setAttribute('data-photo', f.photo_data || '');
                    opt.setAttribute('data-sub', sub);
                    sel.appendChild(opt);
                });
                const desired = (targetVal || '').trim();
                if (desired) {
                    const matched = Array.from(sel.options).find(o => o.value && o.value.toLowerCase() === desired.toLowerCase());
                    if (matched) {
                        sel.value = matched.value;
                    } else {
                        const opt = document.createElement('option');
                        opt.value = desired;
                        opt.textContent = desired;
                        sel.appendChild(opt);
                        sel.value = desired;
                    }
                }
                this.syncDesktopSelectLabel?.(sel);
            };

            const populateDeptSelect = (depts) => {
                if (!deptSel) return;
                const desired = (p.department || '').trim();
                if (Array.isArray(depts) && depts.length > 0) {
                    deptSel.innerHTML = '';
                    depts.forEach((d) => {
                        const opt = document.createElement('option');
                        opt.value = d;
                        opt.textContent = d;
                        deptSel.appendChild(opt);
                    });
                }
                if (desired && !Array.from(deptSel.options).some(o => o.value.toLowerCase() === desired.toLowerCase())) {
                    const opt = document.createElement('option');
                    opt.value = desired;
                    opt.textContent = desired;
                    deptSel.appendChild(opt);
                }
                const matched = desired ? Array.from(deptSel.options).find(o => o.value.toLowerCase() === desired.toLowerCase()) : null;
                if (matched) deptSel.value = matched.value;
                this.syncDesktopSelectLabel?.(deptSel);
            };

            populateFacultySelect(ctSel, '-- No Class Teacher --', p.class_teacher);
            populateFacultySelect(mentorSel, '-- No Mentor Assigned --', p.mentor_name);
            if (Array.isArray(this._cachedDepartments) && this._cachedDepartments.length > 0) {
                populateDeptSelect(this._cachedDepartments);
            } else {
                populateDeptSelect([]);
            }

            const tasks = [];
            if (!Array.isArray(this.facultyDirectoryList) || this.facultyDirectoryList.length === 0) {
                tasks.push(
                    this.loadFacultyDirectoryData().then(() => {
                        populateFacultySelect(ctSel, '-- No Class Teacher --', p.class_teacher);
                        populateFacultySelect(mentorSel, '-- No Mentor Assigned --', p.mentor_name);
                    })
                );
            }
            if (!Array.isArray(this._cachedDepartments) || this._cachedDepartments.length === 0) {
                tasks.push(
                    fetch('/api/departments')
                        .then((r) => r.json())
                        .then((dJson) => {
                            if (dJson?.success && Array.isArray(dJson.departments)) {
                                this._cachedDepartments = dJson.departments;
                                populateDeptSelect(this._cachedDepartments);
                            }
                        })
                        .catch(() => {})
                );
            }
            if (tasks.length > 0) Promise.all(tasks);
        },

        openEditOverviewModal() {
            const p = this.activeProjectData;
            if (!p) return;
            document.getElementById('dtEditTitle').value = p.title || '';
            document.getElementById('dtEditTagline').value = p.tagline || '';
            document.getElementById('dtEditLead').value = p.lead_name || '';

            const stageSelect = document.getElementById('dtEditStage');
            if (stageSelect) {
                stageSelect.value = p.stage || 'Applied';
            }

            document.getElementById('dtEditTeamSize').value = p.team_size || (this.activeTeam ? this.activeTeam.length : 1) || 1;
            document.getElementById('dtEditGithub').value = p.github_url || '';
            document.getElementById('dtEditDemo').value = p.demo_url || '';
            document.getElementById('dtEditDesc').value = p.description || '';
            this._populateEditOverviewDropdowns(p);
            const ov = document.getElementById('desktopEditOverviewModalOverlay');
            if (ov) { ov.style.display = 'flex'; setTimeout(() => ov.classList.add('open'), 10); }
        },

        closeEditOverviewModal() {
            const ov = document.getElementById('desktopEditOverviewModalOverlay');
            if (ov) { ov.classList.remove('open'); setTimeout(() => ov.style.display = 'none', 220); }
        },

        async submitEditOverview(e) {
            if (e) e.preventDefault();
            if (!this.activeProjectId) return;
            const payload = {
                title: document.getElementById('dtEditTitle').value.trim(),
                tagline: document.getElementById('dtEditTagline').value.trim(),
                class_teacher: document.getElementById('dtEditClassTeacher')?.value?.trim() || '',
                lead_name: document.getElementById('dtEditLead').value.trim(),
                mentor_name: document.getElementById('dtEditMentor').value.trim(),
                category: document.getElementById('dtEditCategory').value.trim(),
                department: document.getElementById('dtEditDepartment').value.trim(),
                stage: document.getElementById('dtEditStage').value.trim(),
                team_size: parseInt(document.getElementById('dtEditTeamSize').value, 10) || 1,
                github_url: document.getElementById('dtEditGithub').value.trim(),
                demo_url: document.getElementById('dtEditDemo').value.trim(),
                description: document.getElementById('dtEditDesc').value.trim()
            };
            try {
                const res = await fetch(`/api/projects/${this.activeProjectId}/update`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success) {
                    this._projectDetailCache?.delete(Number(this.activeProjectId));
                    this.closeEditOverviewModal();
                    await this.loadProjectDetails(this.activeProjectId);
                    const card = document.querySelector(`.desktop-project-card[data-id="${this.activeProjectId}"]`);
                    if (card) {
                        const h4 = card.querySelector('h4');
                        if (h4) h4.textContent = payload.title;
                        card.setAttribute('data-title', payload.title);
                        card.setAttribute('data-lead', payload.lead_name);
                        card.setAttribute('data-category', payload.category);
                        card.setAttribute('data-department', payload.department);
                        card.setAttribute('data-stage', payload.stage);
                        card.setAttribute('data-team-size', String(payload.team_size));
                    }
                    this.showToast('Project details updated!');
                } else {
                    alert(data.error || 'Failed to update project details');
                }
            } catch (err) { console.error(err); }
        },

        openAddTeamModal() {
            document.getElementById('desktopAddTeamForm')?.reset();
            const ov = document.getElementById('desktopAddTeamModalOverlay');
            if (ov) { ov.style.display = 'flex'; setTimeout(() => ov.classList.add('open'), 10); }
        },

        closeAddTeamModal() {
            const ov = document.getElementById('desktopAddTeamModalOverlay');
            if (ov) { ov.classList.remove('open'); setTimeout(() => ov.style.display = 'none', 220); }
        },

        async submitAddTeamMember(e) {
            if (e) e.preventDefault();
            if (!this.activeProjectId) return;
            const payload = {
                project_id: this.activeProjectId,
                name: document.getElementById('dtAddMemberName').value.trim(),
                role: document.getElementById('dtAddMemberRole').value.trim(),
                department: document.getElementById('dtAddMemberDept').value.trim(),
                roll_number: document.getElementById('dtAddMemberRoll').value.trim(),
                phone: document.getElementById('dtAddMemberPhone').value.trim()
            };
            try {
                const res = await fetch('/api/team', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success) {
                    this.closeAddTeamModal();
                    await this.loadProjectDetails(this.activeProjectId);
                    this.showToast(`Added ${payload.name} to team!`);
                }
            } catch (err) { console.error(err); }
        },

        async makeTeamLead(memberId) {
            if (!this.activeProjectId) return;
            try {
                await fetch(`/api/team/${memberId}/make-lead`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ project_id: this.activeProjectId })
                });
                await this.loadProjectDetails(this.activeProjectId);
                this.showToast('Updated Project Lead!');
            } catch (err) { console.error(err); }
        },

        async deleteTeamMember(memberId) {
            if (!this.activeProjectId || !confirm('Remove this member from the project team?')) return;
            try {
                await fetch(`/api/team/${memberId}/delete`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ project_id: this.activeProjectId })
                });
                await this.loadProjectDetails(this.activeProjectId);
                this.showToast('Team member removed.');
            } catch (err) { console.error(err); }
        },

        escapeHtml(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        },

        assetCalendarState: {
            currentYear: 2026,
            currentMonth: 10,
            selectedDate: '2026-11-26'
        },

        formatAssetDisplayDate(isoDateStr) {
            if (!isoDateStr) return '';
            const parts = isoDateStr.split('-');
            return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : isoDateStr;
        },

        toggleAssetCalendar(event) {
            if (event) event.stopPropagation();
            const popup = document.getElementById('dtAssetDatePickerPopup');
            const chevron = document.getElementById('dtAssetCalendarChevron');
            if (!popup) return;
            const isClosed = (popup.style.display === 'none' || !popup.style.display);
            if (isClosed) {
                popup.style.display = 'block';
                if (chevron) chevron.style.transform = 'rotate(180deg)';
                this.renderAssetCalendar();
            } else {
                this.closeAssetCalendar();
            }
        },

        closeAssetCalendar() {
            const popup = document.getElementById('dtAssetDatePickerPopup');
            const chevron = document.getElementById('dtAssetCalendarChevron');
            if (popup) popup.style.display = 'none';
            if (chevron) chevron.style.transform = 'rotate(0deg)';
        },

        renderAssetCalendar() {
            const grid = document.getElementById('dtAssetCalendarDaysGrid');
            const label = document.getElementById('dtAssetCalendarMonthLabel');
            if (!grid || !label) return;
            const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            label.textContent = `${months[this.assetCalendarState.currentMonth]} ${this.assetCalendarState.currentYear}`;

            const firstDayIndex = new Date(this.assetCalendarState.currentYear, this.assetCalendarState.currentMonth, 1).getDay();
            const totalDays = new Date(this.assetCalendarState.currentYear, this.assetCalendarState.currentMonth + 1, 0).getDate();

            let html = '';
            for (let i = 0; i < firstDayIndex; i++) html += '<div style="height: 28px;"></div>';
            for (let day = 1; day <= totalDays; day++) {
                const dStr = `${this.assetCalendarState.currentYear}-${String(this.assetCalendarState.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isSelected = dStr === this.assetCalendarState.selectedDate;
                const border = isSelected ? '1.5px solid #7B1113' : '1px solid transparent';
                const bg = isSelected ? '#FFFFFF' : 'transparent';
                const color = isSelected ? '#7B1113' : '#0F172A';
                const fw = isSelected ? '800' : '700';
                html += `<button type="button" onclick="DesktopApp.selectAssetCalendarDay('${dStr}')" style="height: 28px; border-radius: 7px; border: ${border}; background: ${bg}; color: ${color}; font-size: 12px; font-weight: ${fw}; cursor: pointer; display: flex; align-items: center; justify-content: center;">${day}</button>`;
            }
            grid.innerHTML = html;
        },

        selectAssetCalendarDay(dateStr) {
            this.assetCalendarState.selectedDate = dateStr;
            const hiddenInput = document.getElementById('dtNewAssetDate');
            const displaySpan = document.getElementById('dtAssetDateDisplay');
            if (hiddenInput) hiddenInput.value = dateStr;
            if (displaySpan) displaySpan.textContent = this.formatAssetDisplayDate(dateStr);
            this.renderAssetCalendar();
            this.closeAssetCalendar();
        },

        navigateAssetCalendarMonth(delta) {
            this.assetCalendarState.currentMonth += delta;
            if (this.assetCalendarState.currentMonth < 0) {
                this.assetCalendarState.currentMonth = 11;
                this.assetCalendarState.currentYear -= 1;
            } else if (this.assetCalendarState.currentMonth > 11) {
                this.assetCalendarState.currentMonth = 0;
                this.assetCalendarState.currentYear += 1;
            }
            this.renderAssetCalendar();
        },

        applyAssetPreset(days) {
            const d = new Date();
            if (days > 0) d.setDate(d.getDate() + days);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const dateStr = `${y}-${m}-${day}`;
            this.assetCalendarState.selectedDate = dateStr;
            this.assetCalendarState.currentYear = y;
            this.assetCalendarState.currentMonth = d.getMonth();
            const hiddenInput = document.getElementById('dtNewAssetDate');
            const displaySpan = document.getElementById('dtAssetDateDisplay');
            if (hiddenInput) hiddenInput.value = dateStr;
            if (displaySpan) displaySpan.textContent = this.formatAssetDisplayDate(dateStr);
            this.renderAssetCalendar();
            this.closeAssetCalendar();
        },

        toggleAssetType(type) {
            const hwContainer = document.getElementById('dtHardwareFieldsContainer');
            const moneyContainer = document.getElementById('dtMoneyFieldsContainer');
            const hwLabel = document.getElementById('dtAssetTypeHardwareLabel');
            const moneyLabel = document.getElementById('dtAssetTypeMoneyLabel');
            const tagLabel = document.getElementById('dtNewAssetTagLabel');
            const tagInput = document.getElementById('dtNewAssetTag');
            const specsLabel = document.getElementById('dtNewAssetSpecsLabel');
            const specsInput = document.getElementById('dtNewAssetSpecs');
            const submitText = document.getElementById('dtBtnSubmitAllotAssetText');
            const hwRadio = document.getElementById('dtAssetTypeHardware');
            const moneyRadio = document.getElementById('dtAssetTypeMoney');

            if (type === 'money') {
                if (moneyRadio) moneyRadio.checked = true;
                if (hwContainer) hwContainer.style.display = 'none';
                if (moneyContainer) moneyContainer.style.display = 'block';
                if (moneyLabel) { moneyLabel.style.borderColor = '#7B1113'; moneyLabel.style.background = '#FDF2F2'; moneyLabel.style.color = '#7B1113'; }
                if (hwLabel) { hwLabel.style.borderColor = '#E2E8F0'; hwLabel.style.background = '#FFFFFF'; hwLabel.style.color = '#475569'; }
                if (tagLabel) tagLabel.textContent = 'Sanction / Voucher Ref No.';
                if (tagInput) tagInput.placeholder = 'e.g. IIBC-GNT-2026-081';
                if (specsLabel) specsLabel.textContent = 'Grant Terms & Specifications';
                if (specsInput) specsInput.placeholder = 'e.g. Tranche 1 release against Milestone 2 prototype completion. Bank NEFT ref #...';
                if (submitText) submitText.textContent = 'Confirm & Disburse Grant';
            } else {
                if (hwRadio) hwRadio.checked = true;
                if (hwContainer) hwContainer.style.display = 'block';
                if (moneyContainer) moneyContainer.style.display = 'none';
                if (hwLabel) { hwLabel.style.borderColor = '#7B1113'; hwLabel.style.background = '#FDF2F2'; hwLabel.style.color = '#7B1113'; }
                if (moneyLabel) { moneyLabel.style.borderColor = '#E2E8F0'; moneyLabel.style.background = '#FFFFFF'; moneyLabel.style.color = '#475569'; }
                if (tagLabel) tagLabel.textContent = 'Asset Sr No.';
                if (tagInput) tagInput.placeholder = 'e.g. IIBC-LAP-2024-081';
                if (specsLabel) specsLabel.textContent = 'Specifications & Details';
                if (specsInput) specsInput.placeholder = 'e.g. 16GB RAM, Core i7, 512GB SSD, 65W charger & laptop bag included';
                if (submitText) submitText.textContent = 'Confirm & Allot Hardware';
            }
        },

        openAssetsModal() {
            const p = this.activeProjectData;
            if (!p) return;

            const now = new Date();
            const nowIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            this.assetCalendarState.selectedDate = nowIso;
            this.assetCalendarState.currentYear = now.getFullYear();
            this.assetCalendarState.currentMonth = now.getMonth();
            const hiddenInput = document.getElementById('dtNewAssetDate');
            const displaySpan = document.getElementById('dtAssetDateDisplay');
            if (hiddenInput) hiddenInput.value = nowIso;
            if (displaySpan) displaySpan.textContent = this.formatAssetDisplayDate(nowIso);
            this.closeAssetCalendar();

            this.toggleAssetType('hardware');

            const allotteeSelect = document.getElementById('dtNewAssetAllottee');
            if (allotteeSelect) {
                let opts = '';
                if (p.lead_name) {
                    opts += `<option value="${this.escapeHtml(p.lead_name)} (Project Lead)">${this.escapeHtml(p.lead_name)} (Project Lead)</option>`;
                }
                if (Array.isArray(this.activeTeam)) {
                    this.activeTeam.forEach(m => {
                        if (m.name && m.name !== p.lead_name) {
                            opts += `<option value="${this.escapeHtml(m.name)} (${this.escapeHtml(m.role || 'Member')})">${this.escapeHtml(m.name)} (${this.escapeHtml(m.role || 'Member')})</option>`;
                        }
                    });
                }
                opts += `<option value="Entire Team / Lab Space">Entire Team / Lab Space</option>`;
                opts += `<option value="Project Workspace">Project Workspace</option>`;
                allotteeSelect.innerHTML = opts;
            }

            this.renderAssetsModalList(p.allotted_assets || []);
            const ov = document.getElementById('desktopAssetsModalOverlay');
            if (ov) { ov.style.display = 'flex'; setTimeout(() => ov.classList.add('open'), 10); }
        },

        closeAssetsModal() {
            this.closeAssetCalendar();
            const ov = document.getElementById('desktopAssetsModalOverlay');
            if (ov) { ov.classList.remove('open'); setTimeout(() => ov.style.display = 'none', 220); }
        },

        renderAssetsModalList(assets) {
            const listEl = document.getElementById('dtAssetsModalList');
            const badge = document.getElementById('dtAssetsCountBadge');
            const p = this.activeProjectData || {};
            const list = Array.isArray(assets) ? assets : [];
            if (badge) badge.textContent = `${list.length} Asset${list.length === 1 ? '' : 's'} Allotted`;
            if (!listEl) return;

            if (list.length === 0) {
                listEl.innerHTML = `
                    <div style="text-align: center; padding: 16px 12px; background: #FFFFFF; border: 1px dashed #CBD5E1; border-radius: 10px; color: #64748B;">
                        <div style="font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 2px;">No Assets or Grants Allotted Yet</div>
                        <div style="font-size: 11.5px; color: #94A3B8; max-width: 340px; margin: 0 auto;">
                            Issue laptops, developer kits, or financial grants using the form below.
                        </div>
                    </div>
                `;
                return;
            }

            listEl.innerHTML = list.map(asset => {
                const isMoney = (asset.type === 'money') || Boolean(asset.amount) || (asset.category || '').toLowerCase().includes('grant');
                const name = this.escapeHtml(asset.name || (isMoney ? 'Financial Grant' : 'Hardware Asset'));
                const tag = this.escapeHtml(asset.tag_number || (isMoney ? 'Ref N/A' : 'Tag N/A'));
                const category = this.escapeHtml(asset.category || (isMoney ? 'Financial Grant' : 'Hardware'));
                const allottee = this.escapeHtml(asset.allotted_to || (p.lead_name || 'Project Lead'));
                const date = this.escapeHtml(asset.allotted_date || 'Recent');
                const status = this.escapeHtml(asset.status || 'Allotted');
                const isReturned = status.toLowerCase() === 'returned';
                const returnedDate = asset.returned_date ? this.escapeHtml(asset.returned_date) : '';
                const specs = asset.specifications || asset.notes || '';
                const amountNum = Number(asset.amount) || 0;
                const statusBg = isReturned ? '#F1F5F9' : '#ECFDF5';
                const statusColor = isReturned ? '#64748B' : '#15803D';
                const statusDot = isReturned ? '#94A3B8' : '#16A34A';
                const safeId = this.escapeHtml(asset.id);
                const safeNameAttr = name.replace(/&#39;/g, '');

                return `
                    <div class="asset-card-item" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; box-shadow: 0 1px 2px rgba(0,0,0,0.02);">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                            <div style="flex: 1; min-width: 0;">
                                <div style="font-size: 13.5px; font-weight: 800; color: #0F172A; line-height: 1.3;">${name}</div>
                                <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 4px;">
                                    ${isMoney && amountNum > 0 ? `<span style="font-size: 11.5px; font-weight: 800; color: #7B1113; background: #FDF2F2; padding: 1px 7px; border-radius: 5px; border: 1px solid #FECDD3;">₹ ${amountNum.toLocaleString('en-IN')}</span>` : ''}
                                    <span style="font-size: 10.5px; font-weight: 700; color: #334155; background: #F1F5F9; border: 1px solid #E2E8F0; padding: 1px 6px; border-radius: 5px;">${tag}</span>
                                    <span style="font-size: 10.5px; font-weight: 600; color: #64748B; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 1px 6px; border-radius: 5px;">${category}</span>
                                    <span style="font-size: 10.5px; font-weight: 700; color: ${statusColor}; background: ${statusBg}; padding: 1px 6px; border-radius: 5px; display: inline-flex; align-items: center; gap: 4px;">
                                        <span style="width: 5px; height: 5px; border-radius: 50%; background: ${statusDot};"></span>
                                        ${status}
                                    </span>
                                </div>
                            </div>
                            <div style="display: flex; align-items: center; gap: 5px; flex-shrink: 0;">
                                <button type="button" onclick="DesktopApp.askReturnAsset('${safeId}', '${safeNameAttr}')" title="${isReturned ? 'Click to re-allot asset' : 'Ask to return asset'}" style="background: #FFFFFF; border: 1px solid #CBD5E1; color: #334155; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;">
                                    ${isReturned
                        ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg><span>Re-allot</span>`
                        : `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg><span>Ask to Return</span>`
                    }
                                </button>
                                <button type="button" onclick="DesktopApp.deleteAsset('${safeId}', '${safeNameAttr}')" title="Delete asset record" aria-label="Delete" style="background: #FFFFFF; border: 1px solid #FECDD3; color: #DC2626; padding: 5px 7px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                </button>
                            </div>
                        </div>

                        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 7px; padding-top: 6px; border-top: 1px dashed #E2E8F0; font-size: 11px; color: #64748B;">
                            <span>Allotted to: <strong style="color: #1E293B;">${allottee}</strong></span>
                            <span>Issued: <strong style="color: #1E293B;">${date}</strong></span>
                        </div>

                        ${returnedDate ? `
                            <div style="display: flex; align-items: center; gap: 4px; font-size: 11px; color: #7B1113; margin-top: 4px; font-weight: 600;">
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                                <span>Returned back to IIBC inventory on: ${returnedDate}</span>
                            </div>
                        ` : ''}

                        ${specs ? `
                            <div style="font-size: 11px; color: #475569; background: #F8FAFC; border-radius: 6px; padding: 5px 8px; margin-top: 6px; line-height: 1.4; border: 1px solid #F1F5F9;">
                                <strong style="color: #334155;">${isMoney ? 'Grant Terms & Specifications' : 'Specifications & Accessories'}:</strong> ${this.escapeHtml(specs)}
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
        },

        async askReturnAsset(assetId, assetName = 'Asset') {
            if (!this.activeProjectId || !this.activeProjectData) return;
            const asset = (this.activeProjectData.allotted_assets || []).find(a => a.id == assetId);
            const isReturned = asset && (asset.status || '').toLowerCase() === 'returned';
            const msg = isReturned
                ? `Do you want to re-allot "${assetName}" to the startup?`
                : `Confirm Return: Has "${assetName}" been returned by ${asset ? asset.allotted_to : 'the startup'}?`;
            if (!confirm(msg)) return;

            try {
                const res = await fetch(`/api/projects/${this.activeProjectId}/assets/${assetId}/return`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ return_date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) })
                });
                const data = await res.json();
                if (data.success) {
                    this.activeProjectData.allotted_assets = data.assets || [];
                    this.renderAssetsModalList(this.activeProjectData.allotted_assets);
                    this.renderAssetsPreview(this.activeProjectData);
                    this.showToast(isReturned ? `Asset "${assetName}" re-allotted.` : `Asset "${assetName}" marked as returned.`);
                } else {
                    alert(data.error || 'Failed to update return status');
                }
            } catch (err) {
                console.error(err);
                alert('An error occurred while updating return status.');
            }
        },

        async submitAddAsset(e) {
            if (e) e.preventDefault();
            if (!this.activeProjectId || !this.activeProjectData) return;

            const typeChoice = document.querySelector('input[name="dt_asset_type_choice"]:checked')?.value || 'hardware';
            const hwNameInput = document.getElementById('dtNewAssetName');
            const hwCatInput = document.getElementById('dtNewAssetCategory');
            const moneyTitleInput = document.getElementById('dtNewMoneyTitle');
            const moneyAmountInput = document.getElementById('dtNewMoneyAmount');
            const moneyCatInput = document.getElementById('dtNewMoneyCategory');
            const tagInput = document.getElementById('dtNewAssetTag');
            const allotteeInput = document.getElementById('dtNewAssetAllottee');
            const dateInput = document.getElementById('dtNewAssetDate');
            const specsInput = document.getElementById('dtNewAssetSpecs');
            const submitBtn = document.getElementById('dtBtnSubmitAllotAsset');

            const payload = {
                type: typeChoice,
                tag_number: tagInput ? tagInput.value.trim() : '',
                allotted_to: allotteeInput ? allotteeInput.value : (this.activeProjectData.lead_name || 'Project Lead'),
                allotted_date: dateInput && dateInput.value ? new Date(dateInput.value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
                status: 'Allotted',
                specifications: specsInput ? specsInput.value.trim() : ''
            };

            if (typeChoice === 'money') {
                const title = moneyTitleInput ? moneyTitleInput.value.trim() : '';
                const amount = moneyAmountInput ? moneyAmountInput.value.trim() : '';
                if (!title) { alert('Please enter grant / allocation purpose.'); moneyTitleInput?.focus(); return; }
                if (!amount || Number(amount) <= 0) { alert('Please enter a valid grant amount.'); moneyAmountInput?.focus(); return; }
                payload.name = title;
                payload.amount = amount;
                payload.category = moneyCatInput ? moneyCatInput.value : 'Seed Capital';
            } else {
                const hwName = hwNameInput ? hwNameInput.value.trim() : '';
                if (!hwName) { alert('Please enter hardware device name.'); hwNameInput?.focus(); return; }
                payload.name = hwName;
                payload.category = hwCatInput ? hwCatInput.value : 'Laptop / Computer';
            }

            if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = '<span>Saving...</span>'; }
            try {
                const res = await fetch(`/api/projects/${this.activeProjectId}/assets`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success) {
                    this.activeProjectData.allotted_assets = data.assets || [];
                    this.renderAssetsModalList(this.activeProjectData.allotted_assets);
                    this.renderAssetsPreview(this.activeProjectData);
                    if (hwNameInput) hwNameInput.value = '';
                    if (moneyTitleInput) moneyTitleInput.value = '';
                    if (moneyAmountInput) moneyAmountInput.value = '';
                    if (tagInput) tagInput.value = '';
                    if (specsInput) specsInput.value = '';
                    this.showToast(typeChoice === 'money'
                        ? `Grant of ₹${Number(payload.amount).toLocaleString('en-IN')} disbursed!`
                        : `Hardware "${payload.name}" allotted!`);
                } else {
                    alert(data.error || 'Failed to allot asset');
                }
            } catch (err) {
                console.error(err);
                alert('An error occurred while saving allocation.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = `
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        <span id="dtBtnSubmitAllotAssetText">${typeChoice === 'money' ? 'Confirm & Disburse Grant' : 'Confirm & Allot Hardware'}</span>
                    `;
                }
            }
        },

        async deleteAsset(assetId, assetName = 'Asset') {
            if (!this.activeProjectId || !this.activeProjectData) return;
            if (!confirm(`Are you sure you want to permanently delete "${assetName}" from records?`)) return;
            try {
                const res = await fetch(`/api/projects/${this.activeProjectId}/assets/${assetId}/delete`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                const data = await res.json();
                if (data.success) {
                    this.activeProjectData.allotted_assets = data.assets || [];
                    this.renderAssetsModalList(this.activeProjectData.allotted_assets);
                    this.renderAssetsPreview(this.activeProjectData);
                    this.showToast(`Asset "${assetName}" deleted.`);
                } else {
                    alert(data.error || 'Failed to delete asset');
                }
            } catch (err) { console.error(err); }
        },

        openSlideViewer(startSlide = 1) {
            this.viewerSlideIdx = startSlide;
            const ov = document.getElementById('desktopSlideViewerModalOverlay');
            if (!ov) return;
            document.getElementById('dtSlideViewerTitle').textContent = (this.activeProjectData?.title || 'Project') + ' Presentation';
            this.renderViewerSlide();
            ov.style.display = 'flex';
            setTimeout(() => ov.classList.add('open'), 10);
        },

        closeSlideViewer() {
            const ov = document.getElementById('desktopSlideViewerModalOverlay');
            if (ov) { ov.classList.remove('open'); setTimeout(() => ov.style.display = 'none', 220); }
        },

        navigateViewerSlide(delta) {
            const next = Math.max(1, Math.min(this.activeSlideCount, (this.viewerSlideIdx || 1) + delta));
            this.viewerSlideIdx = next;
            this.renderViewerSlide();
        },

        async renderViewerSlide() {
            const idx = this.viewerSlideIdx || 1;
            const sub = document.getElementById('dtSlideViewerSub');
            if (sub) sub.textContent = `Slide ${idx} of ${this.activeSlideCount}`;
            if (this.activePdfDoc) {
                await this.renderPdfSlideToTarget(idx, 'dtSlideViewerViewport', 'dtSlideViewerCounter');
            } else if (this.activePdfUrl) {
                const vp = document.getElementById('dtSlideViewerViewport');
                const cnt = document.getElementById('dtSlideViewerCounter');
                if (cnt) cnt.textContent = 'PDF Document';
                if (vp) vp.innerHTML = `<iframe src="${this.escapeHtml(this.activePdfUrl)}#toolbar=1" style="width: 100%; height: 100%; border: none; background: #FFFFFF;" title="Project Presentation PDF"></iframe>`;
            } else {
                this.renderSimulatedSlide(idx, 'dtSlideViewerViewport', 'dtSlideViewerCounter');
            }
        },

        presentationSlideIdx: 1,
        presentationAutoTimer: null,

        startPresentation(startSlide = 1) {
            const ov = document.getElementById('desktopPresentationStageOverlay');
            if (!ov) return;
            this.presentationSlideIdx = Math.max(1, Math.min(this.activeSlideCount || 5, startSlide || 1));

            ov.style.display = 'block';
            this.renderPresentationStageSlide();
            if (ov.requestFullscreen) {
                ov.requestFullscreen().catch(() => { });
            }
        },

        exitPresentation() {
            if (this.presentationAutoTimer) {
                clearInterval(this.presentationAutoTimer);
                this.presentationAutoTimer = null;
                this.updateAutoplayBtnState(false);
            }
            const ov = document.getElementById('desktopPresentationStageOverlay');
            if (ov) ov.style.display = 'none';
            if (document.fullscreenElement && document.exitFullscreen) {
                document.exitFullscreen().catch(() => { });
            }
        },

        navigatePresentation(delta) {
            const total = this.activeSlideCount || 5;
            const next = ((this.presentationSlideIdx - 1 + delta + total) % total) + 1;
            this.goToPresentationSlide(next);
        },

        goToPresentationSlide(num) {
            const total = this.activeSlideCount || 5;
            this.presentationSlideIdx = Math.max(1, Math.min(total, num));
            this.renderPresentationStageSlide();
        },

        async renderPresentationStageSlide() {
            const idx = this.presentationSlideIdx || 1;
            const total = this.activeSlideCount || 5;
            const cnt = document.getElementById('dtPresentCounter');
            if (cnt) cnt.textContent = `Slide ${idx} of ${total}`;

            if (this.activePdfDoc) {
                await this.renderPdfSlideToTarget(idx, 'dtPresentationStageViewport', 'dtPresentCounter');
            } else if (this.activePdfUrl) {
                const vp = document.getElementById('dtPresentationStageViewport');
                if (vp) vp.innerHTML = `<iframe src="${this.escapeHtml(this.activePdfUrl)}#toolbar=1" style="width: 100%; height: 100%; border: none; background: #FFFFFF;" title="Project Presentation PDF"></iframe>`;
            } else {
                this.renderSimulatedSlide(idx, 'dtPresentationStageViewport', 'dtPresentCounter');
            }

            const dotsEl = document.getElementById('dtPresentSlideDots');
            if (dotsEl) {
                let html = '';
                for (let i = 1; i <= total; i++) {
                    const active = i === idx;
                    html += `<button type="button" onclick="DesktopApp.goToPresentationSlide(${i})" style="height: 28px; min-width: 34px; padding: 0 10px; border-radius: 9999px; border: 1px solid ${active ? '#EBA73C' : 'rgba(255,255,255,0.18)'}; background: ${active ? '#7B1113' : 'rgba(255,255,255,0.06)'}; color: #FFFFFF; font-size: 11.5px; font-weight: 700; cursor: pointer;">${i}</button>`;
                }
                dotsEl.innerHTML = html;
            }
        },

        togglePresentationAutoplay() {
            if (this.presentationAutoTimer) {
                clearInterval(this.presentationAutoTimer);
                this.presentationAutoTimer = null;
                this.updateAutoplayBtnState(false);
            } else {
                this.updateAutoplayBtnState(true);
                this.presentationAutoTimer = setInterval(() => this.navigatePresentation(1), 4000);
            }
        },

        updateAutoplayBtnState(isPlaying) {
            const btn = document.getElementById('dtPresentAutoBtn');
            if (!btn) return;
            if (isPlaying) {
                btn.style.background = '#7B1113';
                btn.style.borderColor = '#FECDD3';
                btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>Pause</span>`;
            } else {
                btn.style.background = 'rgba(255,255,255,0.08)';
                btn.style.borderColor = 'rgba(255,255,255,0.2)';
                btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>Auto-Play</span>`;
            }
        },

        downloadPresentationDeck() {
            const p = this.activeProjectData || {};
            const fileUrl = p.pitch_deck_url || '';
            const rawName = p.pitch_deck_file || `${(p.title || 'Presentation').replace(/\s+/g, '_')}_Pitch_Deck.pptx`;

            if (fileUrl) {
                const a = document.createElement('a');
                a.href = fileUrl;
                a.download = rawName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                this.showToast(`Downloading ${rawName}`);
                return;
            }

            // Generate downloadable HTML pitch deck handout when no uploaded file URL exists
            const safeSlug = (p.title || 'Project').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
            const htmlDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${this.escapeHtml(p.title || 'Pitch Deck')}</title><style>body{font-family:Arial,sans-serif;max-width:860px;margin:32px auto;color:#0F172A;line-height:1.6}h1{color:#7B1113}.slide{border:1px solid #E2E8F0;border-radius:12px;padding:20px 24px;margin-bottom:16px;background:#F8FAFC}.badge{font-size:11px;font-weight:700;color:#7B1113;letter-spacing:.06em}</style></head><body><h1>${this.escapeHtml(p.title || 'Startup Presentation')}</h1><p>${this.escapeHtml(p.tagline || '')}</p><div class="slide"><div class="badge">SLIDE 1 — TITLE</div><h2>${this.escapeHtml(p.title || '')}</h2><p>Lead: ${this.escapeHtml(p.lead_name || '')} • ${this.escapeHtml(p.department || 'IIBC')}</p></div><div class="slide"><div class="badge">SLIDE 2 — PROBLEM STATEMENT</div><p>${this.escapeHtml(p.description || '')}</p></div><div class="slide"><div class="badge">SLIDE 3 — SOLUTION ARCHITECTURE</div><p>Category: ${this.escapeHtml(p.category || '')} • Stage: ${this.escapeHtml(p.stage || 'Applied')}</p></div><div class="slide"><div class="badge">SLIDE 4 — EXECUTION & TEAM</div><p>Team Size: ${p.team_size || 1} Members • Mentor: ${this.escapeHtml(p.mentor_name || 'Assigned Committee')}</p></div><div class="slide"><div class="badge">SLIDE 5 — TRACTION & GRANT ASK</div><p>Requested Grant: ${this.escapeHtml(p.funding_amount || '₹ 0')}</p></div></body></html>`;
            const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${safeSlug || 'Project'}_Pitch_Deck.html`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            this.showToast(`Downloaded ${safeSlug || 'Project'}_Pitch_Deck.html`);
        },

        // --- 3-Dots Card Action Popover Menu (Imported from Mobile Version) ---
        currentCardActionProjectId: null,

        openCardActionMenu(projectId, triggerBtn, event) {
            if (event) {
                event.stopPropagation();
                event.preventDefault();
            }
            const menu = document.getElementById('desktopCardActionMenu');
            if (!menu) return;

            if (this.currentCardActionProjectId === projectId && menu.style.display !== 'none') {
                this.closeCardActionMenu();
                return;
            }

            this.currentCardActionProjectId = projectId;
            const titleEl = document.getElementById('desktopCardActionMenuTitle');
            const card = document.querySelector(`.desktop-project-card[data-id="${projectId}"]`);
            if (titleEl && card) {
                const title = card.querySelector('h4')?.textContent?.trim() || 'PROJECT';
                titleEl.textContent = title;
            }

            const rect = triggerBtn.getBoundingClientRect();
            menu.style.display = 'block';
            menu.style.top = `${rect.bottom + 4}px`;
            const leftPos = Math.max(10, Math.min(window.innerWidth - 220, rect.right - 190));
            menu.style.left = `${leftPos}px`;
        },

        closeCardActionMenu() {
            const menu = document.getElementById('desktopCardActionMenu');
            if (menu) menu.style.display = 'none';
            this.currentCardActionProjectId = null;
        },

        currentTeamActionMemberId: null,

        openTeamMemberActionMenu(memberId, triggerBtn, event) {
            if (event) {
                event.stopPropagation();
                event.preventDefault();
            }
            const menu = document.getElementById('dtTeamMemberActionMenu');
            if (!menu) return;

            if (String(this.currentTeamActionMemberId) === String(memberId) && menu.style.display !== 'none') {
                this.closeTeamMemberActionMenu();
                return;
            }

            const member = (this.activeTeam || []).find(m => String(m.id) === String(memberId));
            if (!member) return;
            this.currentTeamActionMemberId = member.id;

            const nameEl = document.getElementById('dtTeamMemberMenuName');
            const roleEl = document.getElementById('dtTeamMemberMenuRole');
            const setLeadBtn = document.getElementById('dtTeamMenuSetLeadBtn');
            const leadBadge = document.getElementById('dtTeamMenuCurrentLeadBadge');
            const emailLink = document.getElementById('dtTeamMenuEmailLink');
            const emailLabel = document.getElementById('dtTeamMenuEmailLabel');
            const phoneLink = document.getElementById('dtTeamMenuPhoneLink');
            const phoneLabel = document.getElementById('dtTeamMenuPhoneLabel');
            const removeBtn = document.getElementById('dtTeamMenuDeleteBtn');

            if (nameEl) nameEl.textContent = (member.name || 'TEAM MEMBER').toUpperCase();
            if (roleEl) roleEl.textContent = `${member.role || 'Team Member'} • ${member.department || 'BE'}`;
            if (setLeadBtn && leadBadge) {
                setLeadBtn.style.display = member.is_lead ? 'none' : 'flex';
                leadBadge.style.display = member.is_lead ? 'flex' : 'none';
            }
            if (removeBtn) {
                if (member.is_lead) {
                    removeBtn.style.opacity = '0.35';
                    removeBtn.style.pointerEvents = 'none';
                    removeBtn.title = 'Cannot remove primary project lead';
                } else {
                    removeBtn.style.opacity = '1';
                    removeBtn.style.pointerEvents = 'auto';
                    removeBtn.title = 'Remove member';
                }
            }
            if (emailLink && emailLabel) {
                if (member.email) {
                    emailLink.href = `mailto:${member.email}`;
                    emailLabel.textContent = `Email (${member.email.split('@')[0]})`;
                    emailLink.onclick = () => this.closeTeamMemberActionMenu();
                } else {
                    emailLink.href = '#';
                    emailLabel.textContent = 'Add Student Email';
                    emailLink.onclick = (ev) => {
                        ev.preventDefault();
                        const id = member.id;
                        this.closeTeamMemberActionMenu();
                        this.openEditTeamMemberModal(id);
                    };
                }
            }
            if (phoneLink && phoneLabel) {
                if (member.phone) {
                    phoneLink.href = `tel:${member.phone.replace(/[^0-9+]/g, '')}`;
                    phoneLabel.textContent = `Call (${member.phone})`;
                    phoneLink.onclick = () => this.closeTeamMemberActionMenu();
                } else {
                    phoneLink.href = '#';
                    phoneLabel.textContent = 'Add Phone Number';
                    phoneLink.onclick = (ev) => {
                        ev.preventDefault();
                        const id = member.id;
                        this.closeTeamMemberActionMenu();
                        this.openEditTeamMemberModal(id);
                    };
                }
            }

            const rect = triggerBtn.getBoundingClientRect();
            menu.style.display = 'block';
            const topPos = Math.max(10, Math.min(window.innerHeight - 265, rect.bottom + 4));
            const leftPos = Math.max(10, Math.min(window.innerWidth - 245, rect.right - 230));
            menu.style.top = `${topPos}px`;
            menu.style.left = `${leftPos}px`;
        },

        closeTeamMemberActionMenu() {
            const menu = document.getElementById('dtTeamMemberActionMenu');
            if (menu) menu.style.display = 'none';
            this.currentTeamActionMemberId = null;
        },

        handleTeamMemberAction(action) {
            const memberId = this.currentTeamActionMemberId;
            this.closeTeamMemberActionMenu();
            if (!memberId) return;

            if (action === 'setLead') {
                this.makeTeamLead(memberId);
            } else if (action === 'edit') {
                this.openEditTeamMemberModal(memberId);
            } else if (action === 'delete') {
                const member = (this.activeTeam || []).find(m => String(m.id) === String(memberId));
                if (member && member.is_lead) {
                    alert('Cannot remove the project lead. Please assign another member as lead first.');
                    return;
                }
                this.deleteTeamMember(memberId);
            }
        },

        openEditTeamMemberModal(memberId) {
            const m = (this.activeTeam || []).find(item => String(item.id) === String(memberId));
            if (!m) return;
            const ov = document.getElementById('desktopEditTeamMemberModalOverlay');
            if (!ov) return;

            document.getElementById('dtEditMemberId').value = m.id;
            document.getElementById('dtEditMemberName').value = m.name || '';
            document.getElementById('dtEditMemberRole').value = m.role || '';
            document.getElementById('dtEditMemberEmail').value = m.email || '';
            document.getElementById('dtEditMemberPhone').value = m.phone || '';
            document.getElementById('dtEditMemberDept').value = m.department || 'BE';
            document.getElementById('dtEditMemberClass').value = m.class || (m.department ? `Final Year ${m.department}` : 'Final Year B.E.');
            document.getElementById('dtEditMemberRoll').value = m.roll_number || '';

            const batchEl = document.getElementById('dtEditMemberBatch');
            if (batchEl) {
                if (m.batch) batchEl.value = m.batch;
                else {
                    const match = (m.roll_number || '').match(/^(\d{4})/);
                    const yr = match ? parseInt(match[1], 10) : 2021;
                    batchEl.value = `${yr}-${yr + 4}`;
                }
            }
            const yearEl = document.getElementById('dtEditMemberYear');
            if (yearEl) {
                let y = m.academic_year || 'Final Year • Sem 8';
                if (y.includes('(') && y.includes(')')) {
                    const mat = y.match(/\(([^)]+)\)/);
                    if (mat) y = mat[1];
                }
                yearEl.value = y;
            }

            ov.style.display = 'flex';
            setTimeout(() => ov.classList.add('open'), 10);
        },

        closeEditTeamMemberModal() {
            const ov = document.getElementById('desktopEditTeamMemberModalOverlay');
            if (ov) { ov.classList.remove('open'); setTimeout(() => ov.style.display = 'none', 220); }
        },

        openChatModal() {
            const ov = document.getElementById('desktopChatModalOverlay');
            const sheet = document.getElementById('adminChatSheet');
            if (!ov || !sheet) return;
            if (!this._chatOrigParent) {
                this._chatOrigParent = sheet.parentNode;
                this._chatOrigNext = sheet.nextSibling;
            }
            ov.appendChild(sheet);
            ov.style.display = 'flex';
            if (!ov._boundChatBackdropClick) {
                ov.addEventListener('click', (e) => {
                    if (e.target === ov) this.closeChatModal();
                });
                ov._boundChatBackdropClick = true;
            }
            setTimeout(() => ov.classList.add('open'), 10);

            if (!this._wrappedCloseAdminChat && typeof window.closeAdminChatSheet === 'function') {
                const origClose = window.closeAdminChatSheet;
                window.closeAdminChatSheet = () => {
                    origClose();
                    this._cleanupDesktopChatOverlay();
                };
                this._wrappedCloseAdminChat = true;
            }

            if (typeof window.openAdminChatSheet === 'function') {
                window.openAdminChatSheet(this.activeProjectId || undefined);
            }
        },

        closeChatModal() {
            if (typeof window.closeAdminChatSheet === 'function') {
                window.closeAdminChatSheet();
            } else {
                this._cleanupDesktopChatOverlay();
            }
        },

        _cleanupDesktopChatOverlay() {
            const ov = document.getElementById('desktopChatModalOverlay');
            const sheet = document.getElementById('adminChatSheet');
            if (ov) {
                ov.classList.remove('open');
                setTimeout(() => {
                    ov.style.display = 'none';
                    if (sheet && this._chatOrigParent && sheet.parentNode === ov) {
                        this._chatOrigParent.insertBefore(sheet, this._chatOrigNext);
                    }
                }, 200);
            }
        },

        async submitEditTeamMember(e) {
            if (e) e.preventDefault();
            if (!this.activeProjectId) return;
            const memberId = document.getElementById('dtEditMemberId').value;
            const payload = {
                project_id: this.activeProjectId,
                name: document.getElementById('dtEditMemberName').value.trim(),
                role: document.getElementById('dtEditMemberRole').value.trim(),
                email: document.getElementById('dtEditMemberEmail').value.trim(),
                phone: document.getElementById('dtEditMemberPhone').value.trim(),
                department: document.getElementById('dtEditMemberDept').value,
                class: document.getElementById('dtEditMemberClass').value.trim(),
                roll_number: document.getElementById('dtEditMemberRoll').value.trim(),
                batch: document.getElementById('dtEditMemberBatch').value.trim(),
                academic_year: document.getElementById('dtEditMemberYear').value
            };
            try {
                const res = await fetch(`/api/team/${memberId}/update`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success) {
                    this.closeEditTeamMemberModal();
                    await this.loadProjectDetails(this.activeProjectId);
                    this.showToast('Team member details updated');
                } else {
                    alert(data.error || 'Failed to update member');
                }
            } catch (err) { console.error(err); }
        },

        handleCardAction(action) {
            const pid = this.currentCardActionProjectId;
            this.closeCardActionMenu();
            if (!pid) return;

            if (action === 'assignMentor') {
                this.openAssignMentorPopup(pid);
            } else if (action === 'addComment') {
                this.openCommentPopup(pid);
            } else if (action === 'updateStage') {
                this.openUpdateStagePopup(pid);
            } else if (action === 'archive') {
                this.openArchivePopup(pid);
            } else if (action === 'downloadDetails') {
                this._cardDownloadDetails(pid);
            } else if (action === 'shareProject') {
                this._cardShareProject(pid);
            } else if (action === 'copyProjectId') {
                this._cardCopyProjectId(pid);
            } else if (action === 'callLead') {
                this._cardCallLead(pid);
            } else if (action === 'openEvaluation') {
                this._cardOpenEvaluation(pid);
            } else {
                console.log('Action triggered for project', pid, action);
            }
        },

        async _cardCallLead(pid) {
            const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
            if (card) card.click();
            await this.loadProjectDetails(pid);
            this.callLead();
        },

        async _cardOpenEvaluation(pid) {
            const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
            if (card) card.click();
            await this.loadProjectDetails(pid);
            this.switchDetailTab('evaluation');
        },

        async _getCardProjectRecord(pid) {
            const cached = this._projectDetailCache?.get(Number(pid));
            const cachedData = cached && cached.data ? cached.data : cached;
            if (cachedData && cachedData.project) return cachedData.project;
            try {
                const res = await fetch(`/api/projects/${pid}`);
                const json = await res.json();
                if (json?.success && json?.project) {
                    if (!this._projectDetailCache) this._projectDetailCache = new Map();
                    this._projectDetailCache.set(Number(pid), { data: json, fetchedAt: Date.now() });
                    return json.project;
                }
            } catch {}
            return null;
        },

        _extractSixDigitId(proj, fallbackPid) {
            const raw = String(proj?.registration_reference || '').trim();
            const m = raw.match(/(\d{4,})$/) || raw.match(/(\d+)/);
            if (m) return m[1].padStart(6, '0');
            return String(proj?.id || fallbackPid || 0).padStart(6, '0');
        },

        async _cardDownloadDetails(pid) {
            const info = this.getProjectInfo(pid);
            const proj = await this._getCardProjectRecord(pid);
            const digits = this._extractSixDigitId(proj, pid);
            const title = proj?.title || info?.title || `Project_${pid}`;
            const rows = [
                ['Project ID', 'Project Title', 'Category', 'Department', 'Stage', 'Lead Name', 'Mentor'],
                [
                    digits,
                    `"${String(title).replace(/"/g, '""')}"`,
                    `"${String(proj?.category || info?.category || '').replace(/"/g, '""')}"`,
                    `"${String(proj?.department || '').replace(/"/g, '""')}"`,
                    `"${String(proj?.stage || info?.stage || '').replace(/"/g, '""')}"`,
                    `"${String(proj?.lead_name || info?.lead || '').replace(/"/g, '""')}"`,
                    `"${String(proj?.mentor_name || info?.mentor || '').replace(/"/g, '""')}"`,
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
        },

        async _cardShareProject(pid) {
            const info = this.getProjectInfo(pid);
            const proj = await this._getCardProjectRecord(pid);
            const title = proj?.title || info?.title || 'IIBC Project';
            const text = `${title}${proj?.tagline ? ' — ' + proj.tagline : ''}\nProject ID: ${this._extractSixDigitId(proj, pid)}`;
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
        },

        async _cardCopyProjectId(pid) {
            const proj = await this._getCardProjectRecord(pid);
            const digits = this._extractSixDigitId(proj, pid);
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(digits);
            }
            if (typeof showToast === 'function') showToast(`Project ID copied: ${digits}`);
        },

        // --- Desktop 4 Action Popups (Comment, Mentor, Stage, Archive) ---
        getProjectInfo(pid) {
            const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
            if (!card) return null;
            const title = card.querySelector('h4')?.textContent?.trim() || 'Startup Project';
            const code = (card.getAttribute('data-code') || title.substring(0, 2)).toUpperCase();
            const category = card.getAttribute('data-category') || 'Startup';
            const stage = card.getAttribute('data-stage') || 'New';
            const mentor = card.getAttribute('data-mentor') || '';
            const lead = card.getAttribute('data-lead') || '';
            const isArchived = card.getAttribute('data-archived') === '1';
            return { id: pid, title, code, category, stage, mentor, lead, isArchived, card };
        },

        // 1. Post Comment Popup Modal
        openCommentPopup(pid) {
            const info = this.getProjectInfo(pid);
            if (!info) return;

            const overlay = document.getElementById('desktopCommentModalOverlay');
            if (!overlay) return;

            document.getElementById('desktopCommentProjectId').value = pid;
            const initialsEl = document.getElementById('desktopCommentProjectInitials');
            const titleEl = document.getElementById('desktopCommentProjectTitle');
            const catEl = document.getElementById('desktopCommentProjectCategory');
            if (initialsEl) initialsEl.textContent = info.code;
            if (titleEl) titleEl.textContent = info.title;
            if (catEl) catEl.textContent = info.category.toUpperCase();

            const titleInput = document.getElementById('desktopCommentTitle');
            const descInput = document.getElementById('desktopCommentDesc');
            const catSelect = document.getElementById('desktopCommentCategory');
            const iconSelect = document.getElementById('desktopCommentIcon');
            if (titleInput) titleInput.value = '';
            if (descInput) descInput.value = '';
            if (catSelect) catSelect.value = 'Comments';
            if (iconSelect) iconSelect.value = 'users|blue';

            overlay.style.display = 'flex';
            setTimeout(() => {
                overlay.classList.add('open');
                if (titleInput) titleInput.focus();
            }, 10);
        },

        closeCommentPopup() {
            const overlay = document.getElementById('desktopCommentModalOverlay');
            if (!overlay) return;
            overlay.classList.remove('open');
            setTimeout(() => { overlay.style.display = 'none'; }, 220);
        },

        setCommentPreset(text) {
            const descInput = document.getElementById('desktopCommentDesc');
            if (descInput) {
                descInput.value = text;
                descInput.focus();
            }
        },

        async submitComment(event) {
            if (event) event.preventDefault();
            const pid = document.getElementById('desktopCommentProjectId')?.value;
            const title = document.getElementById('desktopCommentTitle')?.value?.trim();
            const category = document.getElementById('desktopCommentCategory')?.value || 'Comments';
            const iconVal = document.getElementById('desktopCommentIcon')?.value || 'users|blue';
            const [iconType, iconColor] = iconVal.split('|');
            const desc = document.getElementById('desktopCommentDesc')?.value?.trim() || '';
            const submitBtn = document.getElementById('desktopBtnSubmitComment');

            if (!pid || !title) {
                alert('Please enter a comment or update title.');
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Posting...';
            }

            try {
                const res = await fetch('/api/updates', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        project_id: pid,
                        title: title,
                        description: desc,
                        type: category,
                        icon_type: iconType,
                        color: iconColor
                    })
                });
                const data = await res.json();
                if (data.success) {
                    this.closeCommentPopup();
                    if (this.activeProjectId == pid) {
                        this.loadProjectDetails(pid);
                    }
                    this.showToast('Comment posted successfully!');
                } else {
                    alert('Failed to post comment: ' + (data.error || 'Server error'));
                }
            } catch (err) {
                console.error('Error posting comment:', err);
                alert('Network error while posting comment.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Post Comment';
                }
            }
        },

        // 2. Assign Mentor Popup Modal (Multi-select with profile photos)
        async openAssignMentorPopup(pid) {
            const info = this.getProjectInfo(pid);
            if (!info) return;

            const overlay = document.getElementById('desktopAssignMentorModalOverlay');
            if (!overlay) return;

            document.getElementById('desktopAssignMentorProjectId').value = pid;
            const initialsEl = document.getElementById('desktopAssignMentorProjectInitials');
            const titleEl = document.getElementById('desktopAssignMentorProjectTitle');
            if (initialsEl) initialsEl.textContent = info.code;
            if (titleEl) titleEl.textContent = info.title;

            this.selectedMentorNames = (info.mentor || '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);

            const notesEl = document.getElementById('desktopMentorNotes');
            if (notesEl) notesEl.value = '';
            const menu = document.getElementById('desktopMentorDropdownMenu');
            if (menu) menu.style.display = 'none';

            overlay.style.display = 'flex';
            setTimeout(() => {
                overlay.classList.add('open');
            }, 10);

            await this.renderAssignMentorOptions();
        },

        async renderAssignMentorOptions() {
            const menu = document.getElementById('desktopMentorDropdownMenu');
            if (!menu) return;
            try {
                const res = await fetch('/api/mentors', { cache: 'no-store' });
                const data = await res.json();
                const mentors = Array.isArray(data.mentors) ? data.mentors : [];
                this._cachedMentorOptions = mentors;
                this.refreshAssignMentorDropdownUI();
            } catch (err) {
                console.error('Failed to load mentors:', err);
            }
        },

        toggleAssignMentorDropdown() {
            const menu = document.getElementById('desktopMentorDropdownMenu');
            if (!menu) return;
            menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
        },

        toggleMentorSelection(mentorName) {
            if (!Array.isArray(this.selectedMentorNames)) this.selectedMentorNames = [];
            const idx = this.selectedMentorNames.findIndex(n => n.toLowerCase() === mentorName.toLowerCase());
            if (idx >= 0) {
                this.selectedMentorNames.splice(idx, 1);
            } else {
                this.selectedMentorNames.push(mentorName);
            }
            this.refreshAssignMentorDropdownUI();
        },

        refreshAssignMentorDropdownUI() {
            const mentors = Array.isArray(this._cachedMentorOptions) ? this._cachedMentorOptions : [];
            const selected = Array.isArray(this.selectedMentorNames) ? this.selectedMentorNames : [];
            const hiddenInput = document.getElementById('desktopMentorSelect');
            if (hiddenInput) hiddenInput.value = selected.join(', ');

            const labelEl = document.getElementById('desktopMentorSelectedLabel');
            if (labelEl) {
                labelEl.textContent = selected.length > 0 ? selected.join(', ') : 'Select faculty mentor(s)...';
            }

            const pillsEl = document.getElementById('desktopMentorSelectedPills');
            if (pillsEl) {
                pillsEl.innerHTML = selected.map(name => {
                    const safe = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                    return `<span style="display:inline-flex;align-items:center;gap:5px;background:#FDF2F2;border:1px solid #FECDD3;color:#7B1113;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;">
                        ${this.escapeHtml(name)}
                        <button type="button" onclick="DesktopApp.toggleMentorSelection('${safe}')" style="border:none;background:none;color:#7B1113;font-weight:800;cursor:pointer;padding:0;line-height:1;">&times;</button>
                    </span>`;
                }).join('');
            }

            const menu = document.getElementById('desktopMentorDropdownMenu');
            if (menu) {
                if (mentors.length === 0) {
                    menu.innerHTML = '<div style="padding:10px;font-size:12px;color:#64748B;">No faculty mentors found.</div>';
                } else {
                    menu.innerHTML = mentors.map(m => {
                        const isChecked = selected.some(n => n.toLowerCase() === m.name.toLowerCase());
                        const initials = (m.name || 'F').split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('');
                        const avatar = m.photo_data
                            ? `<img src="${this.escapeHtml(m.photo_data)}" alt="${this.escapeHtml(m.name)}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;flex-shrink:0;border:1px solid #FECDD3;" />`
                            : `<div style="width:30px;height:30px;border-radius:50%;background:#7B1113;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex-shrink:0;">${this.escapeHtml(initials)}</div>`;
                        const safe = m.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                        return `
                            <div onclick="DesktopApp.toggleMentorSelection('${safe}')" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:8px;cursor:pointer;background:${isChecked ? '#FDF2F2' : 'transparent'};">
                                <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                                    ${avatar}
                                    <div style="min-width:0;flex:1;">
                                        <div style="font-size:12.5px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${this.escapeHtml(m.name)}</div>
                                        <div style="font-size:11px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${this.escapeHtml(m.designation || m.department || 'Faculty')}</div>
                                    </div>
                                </div>
                                <input type="checkbox" ${isChecked ? 'checked' : ''} style="pointer-events:none;accent-color:#7B1113;width:15px;height:15px;" />
                            </div>
                        `;
                    }).join('');
                }
            }
        },

        closeAssignMentorPopup() {
            const overlay = document.getElementById('desktopAssignMentorModalOverlay');
            if (!overlay) return;
            overlay.classList.remove('open');
            setTimeout(() => { overlay.style.display = 'none'; }, 220);
        },

        async submitAssignMentor(event) {
            if (event) event.preventDefault();
            const rawPids = document.getElementById('desktopAssignMentorProjectId')?.value || '';
            const pids = rawPids.split(',').map(s => s.trim()).filter(Boolean);
            const mentor = document.getElementById('desktopMentorSelect')?.value;
            const notes = document.getElementById('desktopMentorNotes')?.value?.trim();
            const submitBtn = document.getElementById('desktopBtnSubmitAssignMentor');

            if (pids.length === 0 || !mentor) {
                alert('Please select at least one faculty mentor.');
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Assigning...';
            }

            let successCount = 0;
            try {
                for (const pid of pids) {
                    const res = await fetch(`/api/projects/${pid}/update`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            mentor_name: mentor,
                            mentor_notes: notes
                        })
                    });
                    const data = await res.json();
                    if (data.success) {
                        successCount++;
                        const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
                        if (card) {
                            card.setAttribute('data-mentor', mentor.toLowerCase());
                            card.setAttribute('data-staff', mentor.toLowerCase());
                        }
                        const dtMentor = document.getElementById('dtProjMentor');
                        if (dtMentor && this.activeProjectId == pid) {
                            dtMentor.textContent = mentor;
                        }

                        fetch('/api/updates', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                project_id: pid,
                                title: `Faculty Mentor Assigned: ${mentor}`,
                                description: `Focus Domain: ${domain} • Cadence: ${cadence}` + (notes ? ` — ${notes}` : ''),
                                type: 'Approvals',
                                icon_type: 'mentor',
                                color: 'purple'
                            })
                        }).catch(() => { });
                    }
                }

                if (successCount > 0) {
                    this.closeAssignMentorPopup();
                    this.clearSelectedProjects();
                    if (this.activeProjectId && pids.includes(String(this.activeProjectId))) {
                        this.loadProjectDetails(this.activeProjectId);
                    }
                    this.showToast(`Mentor "${mentor}" assigned to ${successCount} project${successCount > 1 ? 's' : ''}!`);
                } else {
                    alert('Failed to assign mentor.');
                }
            } catch (err) {
                console.error('Error assigning mentor:', err);
                alert('Network error while assigning mentor.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Assign Mentor';
                }
            }
        },

        // 3. Update Incubation Stage Popup Modal
        openUpdateStagePopup(pid) {
            const info = this.getProjectInfo(pid);
            if (!info) return;

            const overlay = document.getElementById('desktopUpdateStageModalOverlay');
            if (!overlay) return;

            document.getElementById('desktopUpdateStageProjectId').value = pid;
            const initialsEl = document.getElementById('desktopUpdateStageProjectInitials');
            const titleEl = document.getElementById('desktopUpdateStageProjectTitle');
            const currentPill = document.getElementById('desktopUpdateStageCurrentPill');
            if (initialsEl) initialsEl.textContent = info.code;
            if (titleEl) titleEl.textContent = info.title;
            if (currentPill) {
                currentPill.textContent = info.stage;
                currentPill.className = 'status-pill status-' + (info.stage || 'new').toLowerCase().replace(/\s+/g, '-');
            }

            this.pickStageOption(info.stage || 'Approved');
            const remarkInput = document.getElementById('desktopStageRemarkInput');
            if (remarkInput) remarkInput.value = '';

            overlay.style.display = 'flex';
            setTimeout(() => {
                overlay.classList.add('open');
            }, 10);
        },

        closeUpdateStagePopup() {
            const overlay = document.getElementById('desktopUpdateStageModalOverlay');
            if (!overlay) return;
            overlay.classList.remove('open');
            setTimeout(() => { overlay.style.display = 'none'; }, 220);
        },

        pickStageOption(stage) {
            const hidden = document.getElementById('desktopUpdateStageSelectedValue');
            if (hidden) hidden.value = stage;

            document.querySelectorAll('.desktop-stage-option').forEach(btn => {
                const s = btn.getAttribute('data-stage');
                if (s && s.toLowerCase() === stage.toLowerCase()) {
                    btn.classList.add('active');
                    btn.style.borderColor = '#7B1113';
                    btn.style.background = '#FDF2F2';
                    const spanText = btn.querySelector('span:nth-child(2)');
                    if (spanText) spanText.style.color = '#7B1113';
                } else {
                    btn.classList.remove('active');
                    btn.style.borderColor = '#CBD5E1';
                    btn.style.background = '#FFFFFF';
                    const spanText = btn.querySelector('span:nth-child(2)');
                    if (spanText) spanText.style.color = '#1E293B';
                }
            });
        },

        async submitUpdateStage(event) {
            if (event) event.preventDefault();
            const pid = document.getElementById('desktopUpdateStageProjectId')?.value;
            const stage = document.getElementById('desktopUpdateStageSelectedValue')?.value || 'Approved';
            const remark = document.getElementById('desktopStageRemarkInput')?.value?.trim() || '';
            const submitBtn = document.getElementById('desktopBtnSubmitUpdateStage');

            if (!pid || !stage) {
                alert('Please select a project stage.');
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Updating...';
            }

            try {
                const res = await fetch(`/api/projects/${pid}/stage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        stage: stage,
                        remark: remark,
                        author: 'IIBC Incubation Admin'
                    })
                });
                const data = await res.json();
                if (data.success) {
                    const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
                    if (card) {
                        card.setAttribute('data-stage', stage);
                        const stageLower = stage.toLowerCase();
                        const isApproved = (stageLower === 'approved' || stageLower === 'development' || stageLower === 'incubation');
                        const isReassess = (stageLower.includes('re-assessment') || stageLower.includes('reassign') || stageLower.includes('re assessment'));
                        const computedGroup = isApproved ? 'Approved' : (isReassess ? 'Re-Assessment' : 'New');
                        card.setAttribute('data-stage-group', computedGroup);

                        const pill = card.querySelector('.card-status-row .status-pill');
                        if (pill) {
                            pill.className = 'status-pill status-' + stageLower.replace(/\s+/g, '-');
                            pill.innerHTML = `<span class="dot" style="width: 6px; height: 6px; border-radius: 50%; display: inline-block;"></span> ${stage}`;
                        }
                    }

                    if (this.activeProjectId == pid) {
                        this.loadProjectDetails(pid);
                    }

                    this.closeUpdateStagePopup();
                    this.showToast(`Stage updated to "${stage}"!`);
                    this.filterProjects();
                } else {
                    alert('Failed to update stage: ' + (data.error || data.message || 'Server error'));
                }
            } catch (err) {
                console.error('Error updating stage:', err);
                alert('Network error while updating stage.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Confirm Stage';
                }
            }
        },

        // 4. Archive Project Confirmation Modal
        openArchivePopup(pid) {
            const info = this.getProjectInfo(pid);
            if (!info) return;

            const overlay = document.getElementById('desktopArchiveModalOverlay');
            if (!overlay) return;

            document.getElementById('desktopArchiveProjectId').value = pid;
            document.getElementById('desktopArchiveIsArchived').value = info.isArchived ? '1' : '0';

            const initialsEl = document.getElementById('desktopArchiveProjectInitials');
            const titleEl = document.getElementById('desktopArchiveProjectTitle');
            const leadEl = document.getElementById('desktopArchiveProjectLead');
            if (initialsEl) initialsEl.textContent = info.code;
            if (titleEl) titleEl.textContent = info.title;
            if (leadEl) leadEl.textContent = `Lead: ${info.lead || 'Founder'}`;

            const modalTitle = document.getElementById('desktopArchiveModalTitle');
            const modalSub = document.getElementById('desktopArchiveModalSub');
            const confirmText = document.getElementById('desktopArchiveConfirmText');
            const confirmBtn = document.getElementById('desktopBtnConfirmArchive');

            if (info.isArchived) {
                if (modalTitle) modalTitle.textContent = 'Unarchive Project';
                if (modalSub) modalSub.textContent = 'Restore project back to active directory listings';
                if (confirmText) confirmText.textContent = 'Are you sure you want to restore this startup project back to the active directory?';
                if (confirmBtn) {
                    confirmBtn.textContent = 'Unarchive Project';
                    confirmBtn.style.background = '#059669';
                    confirmBtn.style.boxShadow = '0 2px 6px rgba(5, 150, 105, 0.25)';
                }
            } else {
                if (modalTitle) modalTitle.textContent = 'Archive Project';
                if (modalSub) modalSub.textContent = 'Remove project from active directory listings';
                if (confirmText) confirmText.textContent = 'Are you sure you want to archive this startup project? It will be moved to the Archived view and hidden from active lists.';
                if (confirmBtn) {
                    confirmBtn.textContent = 'Archive Project';
                    confirmBtn.style.background = '#DC2626';
                    confirmBtn.style.boxShadow = '0 2px 6px rgba(220, 38, 38, 0.25)';
                }
            }

            overlay.style.display = 'flex';
            setTimeout(() => {
                overlay.classList.add('open');
            }, 10);
        },

        closeArchivePopup() {
            const overlay = document.getElementById('desktopArchiveModalOverlay');
            if (!overlay) return;
            overlay.classList.remove('open');
            setTimeout(() => { overlay.style.display = 'none'; }, 220);
        },

        async confirmArchive() {
            const rawPids = document.getElementById('desktopArchiveProjectId')?.value || '';
            const pids = rawPids.split(',').map(s => s.trim()).filter(Boolean);
            const isArchived = document.getElementById('desktopArchiveIsArchived')?.value === '1';
            const confirmBtn = document.getElementById('desktopBtnConfirmArchive');

            if (pids.length === 0) return;

            if (confirmBtn) {
                confirmBtn.disabled = true;
                confirmBtn.textContent = 'Processing...';
            }

            let successCount = 0;
            try {
                for (const pid of pids) {
                    const endpoint = isArchived ? `/api/projects/${pid}/unarchive` : `/api/projects/${pid}/archive`;
                    const res = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' }
                    });
                    const data = await res.json();
                    if (data.success) {
                        successCount++;
                        const newArchivedVal = isArchived ? '0' : '1';
                        const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
                        if (card) {
                            card.setAttribute('data-archived', newArchivedVal);
                        }
                    }
                }
                if (successCount > 0) {
                    this.closeArchivePopup();
                    this.clearSelectedProjects();
                    this.filterProjects();
                    this.showToast(isArchived ? `${successCount} project(s) restored successfully!` : `${successCount} project(s) archived successfully!`);
                } else {
                    alert('Operation failed.');
                }
            } catch (err) {
                console.error('Error toggling archive:', err);
                alert('Network error while archiving project.');
            } finally {
                if (confirmBtn) {
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = isArchived ? 'Unarchive Project' : 'Archive Project';
                }
            }
        },

        showToast(message, type = 'success') {
            let toast = document.getElementById('desktopGlobalToast');
            if (!toast) {
                toast = document.createElement('div');
                toast.id = 'desktopGlobalToast';
                toast.style.cssText = 'position: fixed; bottom: 28px; right: 28px; z-index: 99999; display: flex; align-items: center; gap: 10px; padding: 12px 18px; border-radius: 10px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); font-size: 13px; font-weight: 600; transition: all 0.25s ease; opacity: 0; transform: translateY(12px); pointer-events: none;';
                document.body.appendChild(toast);
            }
            if (type === 'success') {
                toast.style.background = '#065F46';
                toast.style.color = '#FFFFFF';
                toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg><span>${message}</span>`;
            } else if (type === 'error') {
                toast.style.background = '#991B1B';
                toast.style.color = '#FFFFFF';
                toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg><span>${message}</span>`;
            } else {
                toast.style.background = '#1E293B';
                toast.style.color = '#FFFFFF';
                toast.innerHTML = `<span>${message}</span>`;
            }
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
            clearTimeout(this._toastTimeout);
            this._toastTimeout = setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(12px)';
            }, 3000);
        },

        // --- Desktop Checkbox Selection & Batch Action Bar (Imported from Mobile) ---
        toggleProjectSelect(projectId, isChecked, event = null) {
            if (event) event.stopPropagation();
            this.closeCardActionMenu();

            const pid = parseInt(projectId, 10);
            const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);

            if (isChecked) {
                this.selectedProjectIds.add(pid);
                if (card) card.classList.add('is-selected');
            } else {
                this.selectedProjectIds.delete(pid);
                if (card) card.classList.remove('is-selected');
            }

            document.querySelectorAll(`.desktop-project-card-checkbox[data-project-id="${pid}"]`).forEach(cb => {
                cb.checked = isChecked;
            });

            this.updateSelectionUI();
        },

        updateSelectionUI() {
            const count = this.selectedProjectIds.size;
            const bar = document.getElementById('desktopSelectionActionBar');
            const label = document.getElementById('desktopSelectionCountLabel');
            const pillBtn = document.getElementById('desktopBtnSelectionPill');
            const dropdownWrap = document.getElementById('desktopSelectionDropdownContainer');

            if (dropdownWrap) {
                dropdownWrap.style.display = count > 0 ? 'block' : 'none';
            }
            if (label) {
                label.textContent = `${count} selected`;
            }

            if (pillBtn) {
                if (count > 0) {
                    pillBtn.classList.add('has-selection');
                } else {
                    pillBtn.classList.remove('has-selection');
                }
            }

            if (bar) {
                if (count > 0) {
                    bar.style.display = 'flex';

                    const archBtn = document.getElementById('desktopBtnBatchArchive');
                    const archLabel = document.getElementById('desktopLabelBatchArchive');
                    if (archBtn && archLabel) {
                        if (this.isArchived) {
                            archLabel.textContent = 'Restore';
                            archBtn.title = 'Restore selected';
                        } else {
                            archLabel.textContent = 'Archive';
                            archBtn.title = 'Archive selected';
                        }
                    }
                } else {
                    bar.style.display = 'none';
                }
            }
        },

        toggleSelectionPillMenu(e) {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            const menu = document.getElementById('desktopSelectionPillMenu');
            const btn = document.getElementById('desktopBtnSelectionPill');
            if (!menu) return;

            const isOpen = window.getComputedStyle(menu).display !== 'none';
            if (isOpen) {
                this.closeSelectionPillMenu();
            } else {
                menu.style.display = 'flex';
                if (btn) {
                    btn.classList.add('is-open');
                    btn.setAttribute('aria-expanded', 'true');
                }
            }
        },

        closeSelectionPillMenu() {
            const menu = document.getElementById('desktopSelectionPillMenu');
            const btn = document.getElementById('desktopBtnSelectionPill');
            if (menu) menu.style.display = 'none';
            if (btn) {
                btn.classList.remove('is-open');
                btn.setAttribute('aria-expanded', 'false');
            }
        },

        selectAllVisibleProjects() {
            this.closeCardActionMenu();
            const visibleCards = Array.from(document.querySelectorAll('.desktop-project-card')).filter(c => c.style.display !== 'none');
            visibleCards.forEach(card => {
                const pid = parseInt(card.getAttribute('data-id'), 10);
                if (!isNaN(pid)) {
                    this.selectedProjectIds.add(pid);
                    card.classList.add('is-selected');
                    const cb = card.querySelector('.desktop-project-card-checkbox');
                    if (cb) cb.checked = true;
                }
            });
            this.closeSelectionPillMenu();
            this.updateSelectionUI();
        },

        clearSelectedProjects() {
            this.selectedProjectIds.clear();
            document.querySelectorAll('.desktop-project-card-checkbox').forEach(cb => cb.checked = false);
            document.querySelectorAll('.desktop-project-card.is-selected').forEach(c => c.classList.remove('is-selected'));
            this.closeSelectionPillMenu();
            this.updateSelectionUI();
        },

        // Batch 1: Assign Mentor
        batchAssignMentorSelected() {
            if (this.selectedProjectIds.size === 0) return;
            const pids = Array.from(this.selectedProjectIds);
            const count = pids.length;

            if (count === 1) {
                this.openAssignMentorPopup(pids[0]);
                return;
            }

            const overlay = document.getElementById('desktopAssignMentorModalOverlay');
            if (!overlay) return;

            document.getElementById('desktopAssignMentorProjectId').value = pids.join(',');
            const initialsEl = document.getElementById('desktopAssignMentorProjectInitials');
            const titleEl = document.getElementById('desktopAssignMentorProjectTitle');
            if (initialsEl) initialsEl.textContent = count;
            if (titleEl) titleEl.textContent = `${count} Projects Selected`;

            const notesEl = document.getElementById('desktopMentorNotes');
            if (notesEl) notesEl.value = '';

            overlay.style.display = 'flex';
            setTimeout(() => {
                overlay.classList.add('open');
                document.getElementById('desktopMentorSelect')?.focus();
            }, 10);
            this.refreshMentorDropdowns();
        },

        // Batch 2: Schedule Meeting
        batchScheduleMeetingSelected() {
            if (this.selectedProjectIds.size === 0) return;
            const pids = Array.from(this.selectedProjectIds);
            const count = pids.length;

            const overlay = document.getElementById('desktopScheduleMeetingModalOverlay');
            if (!overlay) return;

            document.getElementById('desktopScheduleMeetingProjectIds').value = pids.join(',');
            const nameEl = document.getElementById('desktopScheduleMeetingProjectName');
            if (nameEl) {
                if (count === 1) {
                    const info = this.getProjectInfo(pids[0]);
                    nameEl.textContent = info ? info.title : 'Startup Project';
                } else {
                    nameEl.textContent = `${count} Projects Selected`;
                }
            }

            const dateInput = document.getElementById('desktopScheduleMeetingDate');
            if (dateInput && !dateInput.value) {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                dateInput.value = tomorrow.toISOString().split('T')[0];
            }
            const notesEl = document.getElementById('desktopScheduleMeetingNotes');
            if (notesEl) notesEl.value = '';

            overlay.style.display = 'flex';
            setTimeout(() => {
                overlay.classList.add('open');
            }, 10);
        },

        closeScheduleMeetingPopup() {
            const overlay = document.getElementById('desktopScheduleMeetingModalOverlay');
            if (!overlay) return;
            overlay.classList.remove('open');
            setTimeout(() => { overlay.style.display = 'none'; }, 220);
        },

        async submitScheduleMeeting(event) {
            if (event) event.preventDefault();
            const rawPids = document.getElementById('desktopScheduleMeetingProjectIds')?.value || '';
            const pids = rawPids.split(',').map(s => s.trim()).filter(Boolean);
            const meetingType = document.getElementById('desktopScheduleMeetingType')?.value;
            const date = document.getElementById('desktopScheduleMeetingDate')?.value;
            const time = document.getElementById('desktopScheduleMeetingTime')?.value;
            const venue = document.getElementById('desktopScheduleMeetingVenue')?.value;
            const attendees = document.getElementById('desktopScheduleMeetingAttendees')?.value;
            const notes = document.getElementById('desktopScheduleMeetingNotes')?.value?.trim() || '';
            const submitBtn = document.getElementById('desktopBtnSubmitScheduleMeeting');

            if (pids.length === 0) return;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Scheduling...';
            }

            let successCount = 0;
            try {
                for (const pid of pids) {
                    const res = await fetch('/api/updates', {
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
                    const data = await res.json();
                    if (data.success) successCount++;
                }

                this.closeScheduleMeetingPopup();
                this.clearSelectedProjects();
                this.showToast(`Meeting scheduled for ${successCount} project${successCount > 1 ? 's' : ''}!`);
            } catch (err) {
                console.error('Error scheduling meeting:', err);
                alert('Network error while scheduling meeting.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Confirm Slot';
                }
            }
        },

        // Batch 3: Download Project Details (CSV + Summary Modal)
        async batchDownloadProjectDetails() {
            if (this.selectedProjectIds.size === 0) return;
            const pids = Array.from(this.selectedProjectIds);

            try {
                const rows = [
                    ['Project ID', 'Project Title', 'Category', 'Department', 'Stage', 'Lead Name', 'Mentor']
                ];

                for (const pid of pids) {
                    const card = document.querySelector(`.desktop-project-card[data-id="${pid}"]`);
                    const title = card?.querySelector('h4')?.textContent?.trim() || `Project #${pid}`;
                    const cat = card?.getAttribute('data-category') || '';
                    const dept = card?.getAttribute('data-department') || '';
                    const stage = card?.getAttribute('data-stage') || '';
                    const lead = card?.getAttribute('data-lead') || '';
                    const mentor = card?.getAttribute('data-mentor') || '';

                    rows.push([
                        pid,
                        `"${title.replace(/"/g, '""')}"`,
                        `"${cat}"`,
                        `"${dept}"`,
                        `"${stage}"`,
                        `"${lead}"`,
                        `"${mentor}"`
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

            // Open Summary Popup
            const overlay = document.getElementById('desktopProjectSummaryModalOverlay');
            const container = document.getElementById('desktopProjectSummaryContent');
            if (!overlay || !container) return;

            container.innerHTML = `<div style="text-align: center; padding: 30px; color: #64748B; font-size: 13px; font-weight: 600;">Loading selected project details...</div>`;
            overlay.style.display = 'flex';
            setTimeout(() => overlay.classList.add('open'), 10);

            try {
                const summaries = [];
                for (const pid of pids) {
                    const res = await fetch(`/api/projects/${pid}`);
                    const data = await res.json();
                    if (data.success && data.project) {
                        summaries.push({ project: data.project, team: data.team || [] });
                    }
                }

                if (summaries.length === 0) {
                    container.innerHTML = `<div style="text-align: center; padding: 20px; color: #EF4444;">Failed to load project summary.</div>`;
                    return;
                }

                let html = '';
                summaries.forEach(({ project, team }) => {
                    const lead = team.find(m => m.is_lead == 1) || { name: project.lead_name };
                    html += `
                        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 14px; margin-bottom: 12px;">
                            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 8px;">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <div style="width: 36px; height: 36px; border-radius: 8px; background: #F1F5F9; color: #475569; font-weight: 800; font-size: 12px; display: flex; align-items: center; justify-content: center; border: 1px solid #E2E8F0;">
                                        ${(project.code || project.title.substring(0, 2)).toUpperCase()}
                                    </div>
                                    <div>
                                        <h4 style="font-size: 14px; font-weight: 800; color: #0F172A; margin: 0 0 2px 0;">${project.title}</h4>
                                        <div style="font-size: 11.5px; color: #64748B;">${project.department || 'Incubation'} • Lead: <strong>${lead.name || 'Founder'}</strong></div>
                                    </div>
                                </div>
                                <span class="status-pill status-${(project.stage || 'new').toLowerCase().replace(/\s+/g, '-')}" style="font-size: 11px; padding: 2px 8px; border-radius: 6px; font-weight: 700;">
                                    ${project.stage || 'Applied'}
                                </span>
                            </div>
                            <p style="font-size: 12px; color: #475569; margin: 0 0 10px 0; line-height: 1.45;">
                                ${project.tagline || project.description || 'Innovative startup project.'}
                            </p>
                            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; background: #F8FAFC; border: 1px solid #F1F5F9; border-radius: 8px; padding: 8px; text-align: center; font-size: 11.5px;">
                                <div><span style="color: #64748B; display: block; font-size: 10px; font-weight: 700;">CATEGORY</span><strong>${project.category || 'Startup'}</strong></div>
                                <div><span style="color: #64748B; display: block; font-size: 10px; font-weight: 700;">TEAM SIZE</span><strong>${project.team_size || team.length || 1} Members</strong></div>
                                <div><span style="color: #64748B; display: block; font-size: 10px; font-weight: 700;">MENTOR</span><strong>${project.mentor_name || 'Not Assigned'}</strong></div>
                            </div>
                        </div>
                    `;
                });
                container.innerHTML = html;
                this.showToast(`Downloaded CSV for ${pids.length} project(s)!`);
            } catch (err) {
                console.error(err);
                container.innerHTML = `<div style="text-align: center; padding: 20px; color: #EF4444;">Error loading summary.</div>`;
            }
        },

        closeProjectSummaryPopup() {
            const overlay = document.getElementById('desktopProjectSummaryModalOverlay');
            if (!overlay) return;
            overlay.classList.remove('open');
            setTimeout(() => { overlay.style.display = 'none'; }, 220);
        },

        // Batch 4: Archive / Restore
        batchArchiveOrRestoreSelected() {
            if (this.selectedProjectIds.size === 0) return;
            const pids = Array.from(this.selectedProjectIds);
            const count = pids.length;

            if (count === 1) {
                this.openArchivePopup(pids[0]);
                return;
            }

            const overlay = document.getElementById('desktopArchiveModalOverlay');
            if (!overlay) return;

            document.getElementById('desktopArchiveProjectId').value = pids.join(',');
            document.getElementById('desktopArchiveIsArchived').value = this.isArchived ? '1' : '0';

            const initialsEl = document.getElementById('desktopArchiveProjectInitials');
            const titleEl = document.getElementById('desktopArchiveProjectTitle');
            const leadEl = document.getElementById('desktopArchiveProjectLead');
            if (initialsEl) initialsEl.textContent = count;
            if (titleEl) titleEl.textContent = `${count} Projects Selected`;
            if (leadEl) leadEl.textContent = `Batch action on ${count} startup portfolios`;

            const modalTitle = document.getElementById('desktopArchiveModalTitle');
            const modalSub = document.getElementById('desktopArchiveModalSub');
            const confirmText = document.getElementById('desktopArchiveConfirmText');
            const confirmBtn = document.getElementById('desktopBtnConfirmArchive');

            if (this.isArchived) {
                if (modalTitle) modalTitle.textContent = `Restore ${count} Projects`;
                if (modalSub) modalSub.textContent = 'Restore selected projects back to active directory';
                if (confirmText) confirmText.textContent = `Are you sure you want to restore all ${count} selected projects back to active listings?`;
                if (confirmBtn) {
                    confirmBtn.textContent = `Restore ${count} Projects`;
                    confirmBtn.style.background = '#059669';
                }
            } else {
                if (modalTitle) modalTitle.textContent = `Archive ${count} Projects`;
                if (modalSub) modalSub.textContent = 'Move selected projects out of active listings';
                if (confirmText) confirmText.textContent = `Are you sure you want to archive all ${count} selected projects? They will be hidden from active directory lists.`;
                if (confirmBtn) {
                    confirmBtn.textContent = `Archive ${count} Projects`;
                    confirmBtn.style.background = '#DC2626';
                }
            }

            overlay.style.display = 'flex';
            setTimeout(() => overlay.classList.add('open'), 10);
        },

        // --- Users Page Functions (Imported from Mobile Users + components/ team-desktop) ---
        usersStore: {},
        activeUserId: null,
        activeUserData: null,
        currentUserRoleFilter: 'All',
        currentUserSearch: '',
        isUserEditMode: false,
        isDtUserInfoExpanded: false,
        activeDtActionUserId: null,

        initUsers() {
            const jsonEl = document.getElementById('dtInitialUsersJson');
            let list = [];
            if (jsonEl) {
                try { list = JSON.parse(jsonEl.textContent || '[]'); } catch (e) { list = []; }
            }
            this.usersStore = {};
            list.forEach(u => {
                this.usersStore[Number(u.id)] = u;
            });
            this.ensureDesktopSuperAdminPinned();
            const firstCard = document.querySelector('#desktopUserRosterContainer .desktop-user-card-item');
            if (firstCard) {
                const firstId = Number(firstCard.getAttribute('data-id'));
                if (firstId) this.selectUserById(firstId);
            }
        },

        ensureDesktopSuperAdminPinned() {
            const list = document.getElementById('desktopUserRosterContainer');
            if (!list) return;
            const cards = Array.from(list.querySelectorAll('.desktop-user-card-item'));
            const superCard = cards.find(card => {
                const r = (card.getAttribute('data-role') || '').toLowerCase();
                const emp = (card.getAttribute('data-empid') || '').toLowerCase();
                return r.includes('super admin') || r === 'superadmin' || emp === 'iibc_superadmin';
            });
            if (superCard && list.firstElementChild !== superCard) {
                list.insertBefore(superCard, list.firstElementChild);
            }
        },

        filterUsers(query) {
            this.currentUserSearch = (query || '').trim().toLowerCase();
            const clearBtn = document.getElementById('dtUserSearchClearBtn');
            if (clearBtn) clearBtn.style.display = this.currentUserSearch ? 'inline-flex' : 'none';
            this.applyDesktopUserFilters();
        },

        clearUserSearch() {
            const input = document.getElementById('desktopUserSearchInput');
            if (input) input.value = '';
            this.filterUsers('');
        },

        filterUserRole(role, btnElement) {
            this.currentUserRoleFilter = role || 'All';
            document.querySelectorAll('#dtUserRolePills .user-role-pill-desktop').forEach(b => {
                b.classList.toggle('active', b === btnElement || b.getAttribute('data-role') === role);
            });
            this.applyDesktopUserFilters();
        },

        resetUserFilters() {
            this.clearUserSearch();
            const allBtn = document.querySelector('#dtUserRolePills .user-role-pill-desktop[data-role="All"]');
            this.filterUserRole('All', allBtn);
        },

        applyDesktopUserFilters() {
            this.ensureDesktopSuperAdminPinned();
            const cards = document.querySelectorAll('#desktopUserRosterContainer .desktop-user-card-item');
            let visibleCount = 0;

            cards.forEach(card => {
                const cardRole = (card.getAttribute('data-role') || '').toLowerCase();
                let roleMatches = (this.currentUserRoleFilter === 'All');
                if (!roleMatches) {
                    const activeLower = this.currentUserRoleFilter.toLowerCase();
                    if ((activeLower === 'admin' || activeLower === 'admins') && (cardRole.includes('admin') || cardRole.includes('super admin'))) roleMatches = true;
                    else if (activeLower === 'faculty' && (cardRole === 'faculty' || cardRole === 'mentor')) roleMatches = true;
                    else if (activeLower === 'student' && cardRole === 'student') roleMatches = true;
                    else if (activeLower === 'staff' && (cardRole === 'staff' || cardRole === 'manager')) roleMatches = true;
                }

                let searchMatches = true;
                if (this.currentUserSearch) {
                    const name = card.getAttribute('data-name') || '';
                    const email = card.getAttribute('data-email') || '';
                    const desig = card.getAttribute('data-designation') || '';
                    const dept = card.getAttribute('data-dept') || '';
                    const empid = card.getAttribute('data-empid') || '';
                    searchMatches = name.includes(this.currentUserSearch) ||
                        email.includes(this.currentUserSearch) ||
                        desig.includes(this.currentUserSearch) ||
                        dept.includes(this.currentUserSearch) ||
                        empid.includes(this.currentUserSearch) ||
                        cardRole.includes(this.currentUserSearch);
                }

                const show = roleMatches && searchMatches;
                card.style.display = show ? 'flex' : 'none';
                if (show) visibleCount++;
            });

            const emptyEl = document.getElementById('dtUserRosterEmptyState');
            if (emptyEl) emptyEl.style.display = (visibleCount === 0) ? 'flex' : 'none';
        },

        getDtRoleSlug(role) {
            const r = (role || 'student').toLowerCase().trim();
            if (r.includes('admin')) return 'admin';
            if (r === 'faculty' || r === 'mentor') return 'faculty';
            if (r === 'staff' || r === 'manager') return 'staff';
            return 'student';
        },

        selectUserById(userId) {
            const uid = Number(userId);
            const user = this.usersStore[uid];
            const cardEl = document.getElementById(`dtUserCard_${uid}`);
            if (user) {
                this.selectUserCard(user, cardEl);
            }
        },

        selectUserCard(user, cardElement) {
            if (!user) return;
            this.activeUserId = Number(user.id);
            this.activeUserData = JSON.parse(JSON.stringify(user));

            document.querySelectorAll('#desktopUserRosterContainer .desktop-user-card-item').forEach(c => {
                c.classList.remove('active');
            });
            if (cardElement) cardElement.classList.add('active');

            const initials = user.initials || (user.name || 'U').substring(0, 2).toUpperCase();
            const role = user.role || 'Student';
            const rSlug = this.getDtRoleSlug(role);
            const status = user.status || 'Active';
            const statusKey = status.toLowerCase() === 'pending' ? 'on-leave' : 'available';
            const cleanPhone = (user.phone || '').replace(/[^0-9]/g, '');

            // Header Avatar & Dots
            const avatarImg = document.getElementById('dtUserAvatarImg');
            const avatarInit = document.getElementById('dtUserAvatar');
            const statusDot = document.getElementById('dtUserStatusDot');
            if (avatarInit) {
                avatarInit.textContent = initials;
                avatarInit.className = `dt-profile-avatar-initials avatar-${user.avatar_color || 'blue'}`;
            }
            if (user.avatar_img && avatarImg) {
                avatarImg.src = user.avatar_img;
                avatarImg.style.display = 'block';
                if (avatarInit) avatarInit.style.display = 'none';
            } else {
                if (avatarImg) avatarImg.style.display = 'none';
                if (avatarInit) avatarInit.style.display = 'flex';
            }
            if (statusDot) statusDot.className = `team-avatar-dot ${statusKey}`;

            // Header Name, EmpId, Status, Chips
            const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            setTxt('dtUserName', user.name || 'User');
            setTxt('dtUserEmpId', user.emp_id || 'EMP-001');
            setTxt('dtUserDesignation', user.designation || role);
            setTxt('dtUserHeaderDept', user.department || 'Innovation & Incubation');
            setTxt('dtUserHeaderLoc', user.location || 'Mumbai Campus');
            setTxt('dtUserEmailChip', user.email || 'Not specified');
            setTxt('dtUserPhoneChip', user.phone || 'Not set');
            setTxt('dtUserJoinedChip', user.joined_date || 'Recent');

            const statusPill = document.getElementById('dtUserStatus');
            if (statusPill) {
                statusPill.className = `team-profile-status-pill ${statusKey}`;
                statusPill.innerHTML = `<span class="dot"></span> ${status}`;
            }

            // Header Quick Buttons
            const waHeaderBtn = document.getElementById('dtHeaderWaBtn');
            const callHeaderBtn = document.getElementById('dtHeaderCallBtn');
            if (waHeaderBtn) waHeaderBtn.href = cleanPhone ? `https://wa.me/${cleanPhone}` : '#';
            if (callHeaderBtn) callHeaderBtn.href = user.phone ? `tel:${user.phone}` : '#';

            // User Information Body
            setTxt('dtInfoFullName', user.name || '');
            setTxt('dtUserEmail', user.email || '');
            setTxt('dtUserPhone', user.phone || 'Not specified');
            setTxt('dtUserDept', user.department || 'Information Technology');
            setTxt('dtInfoManager', user.reporting_manager || 'Dr. Anand Barai (Director)');
            setTxt('dtInfoLoc', user.location || 'Mumbai Campus');
            setTxt('dtInfoShortDetails', user.short_details || 'Academic & incubation portal user.');

            const roleBadge = document.getElementById('dtUserRole');
            if (roleBadge) {
                roleBadge.textContent = role;
                roleBadge.className = `user-tag-role role-${rSlug}`;
            }
            const statusInfoBadge = document.getElementById('dtInfoStatusBadge');
            if (statusInfoBadge) {
                statusInfoBadge.innerHTML = `&bull; ${status}`;
                statusInfoBadge.className = `user-tag-status status-${status.toLowerCase()}`;
            }

            const emailBtn = document.getElementById('dtInfoEmailBtn');
            const callBtn = document.getElementById('dtInfoCallBtn');
            const waBtn = document.getElementById('dtInfoWaBtn');
            if (emailBtn) emailBtn.href = user.email ? `mailto:${user.email}` : '#';
            if (callBtn) callBtn.href = user.phone ? `tel:${user.phone}` : '#';
            if (waBtn) waBtn.href = cleanPhone ? `https://wa.me/${cleanPhone}` : '#';

            // Permissions Role Dropdown & Toggles
            const roleSelect = document.getElementById('dtPermRoleSelect');
            if (roleSelect) {
                const matchOpt = Array.from(roleSelect.options).find(o => o.value.toLowerCase() === role.toLowerCase());
                roleSelect.value = matchOpt ? matchOpt.value : (rSlug === 'admin' ? 'Admin' : 'Student');
            }
            this.populateDtPermissions(user.permissions);
            this.toggleDtUserEditMode(false);
            this.setDtUserInfoAccordion(false);
        },

        populateDtPermissions(permissions) {
            const inputs = document.querySelectorAll('#dtPermissionsMatrix input[type="checkbox"][data-mod]');
            inputs.forEach(input => {
                const mod = input.getAttribute('data-mod');
                const feat = input.getAttribute('data-feat');
                const act = input.getAttribute('data-act');
                let isChecked = false;
                if (permissions && permissions[mod] && permissions[mod][feat]) {
                    isChecked = !!permissions[mod][feat][act];
                } else {
                    const role = (this.activeUserData ? this.activeUserData.role : 'Student').toLowerCase();
                    if (role.includes('admin')) isChecked = true;
                    else if (role === 'faculty' || role === 'mentor') isChecked = (act !== 'delete');
                    else isChecked = (act === 'view');
                }
                input.checked = isChecked;
            });
        },

        gatherDtPermissions() {
            const perms = {};
            document.querySelectorAll('#dtPermissionsMatrix input[type="checkbox"][data-mod]').forEach(input => {
                const mod = input.getAttribute('data-mod');
                const feat = input.getAttribute('data-feat');
                const act = input.getAttribute('data-act');
                if (!perms[mod]) perms[mod] = {};
                if (!perms[mod][feat]) perms[mod][feat] = {};
                perms[mod][feat][act] = input.checked;
            });
            return perms;
        },

        handleDtRolePresetChange(role) {
            const roleLower = (role || 'Student').toLowerCase();
            document.querySelectorAll('#dtPermissionsMatrix input[type="checkbox"][data-mod]').forEach(input => {
                const mod = input.getAttribute('data-mod');
                const feat = input.getAttribute('data-feat');
                const act = input.getAttribute('data-act');

                if (roleLower === 'admin') {
                    input.checked = true;
                } else if (roleLower === 'faculty') {
                    if (act === 'view' || act === 'download') input.checked = true;
                    else if (act === 'add' || act === 'edit') input.checked = (mod === 'evaluation' || feat === 'timeline_updates' || feat === 'committee_reviews');
                    else input.checked = false;
                } else if (roleLower === 'staff') {
                    if (act === 'view' || act === 'download') input.checked = true;
                    else if (act === 'add' || act === 'edit') input.checked = (feat === 'project_applications' || feat === 'presentation_schedules' || feat === 'fund_requests');
                    else input.checked = false;
                } else {
                    if (act === 'view') input.checked = (feat === 'project_applications' || feat === 'project_details' || feat === 'evaluation_reports' || feat === 'presentation_schedules' || feat === 'student_profiles');
                    else if (act === 'add') input.checked = (feat === 'timeline_updates' || feat === 'fund_requests');
                    else input.checked = false;
                }
            });
        },

        toggleDtUserInfoAccordion() {
            this.setDtUserInfoAccordion(!this.isDtUserInfoExpanded);
        },

        setDtUserInfoAccordion(expand) {
            this.isDtUserInfoExpanded = expand;
            const wrap = document.getElementById('dtUserInfoDropdownWrap');
            const chevron = document.getElementById('dtUserInfoChevron');
            const toggleBtn = document.getElementById('dtUserInfoToggleBtn');
            if (wrap) wrap.classList.toggle('open', expand);
            if (chevron) chevron.classList.toggle('expanded', expand);
            if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(!!expand));
        },

        toggleDtUserEditMode(forceMode) {
            this.isUserEditMode = (typeof forceMode === 'boolean') ? forceMode : !this.isUserEditMode;
            const body = document.getElementById('dtUserInfoBody');
            const editForm = document.getElementById('dtUserQuickEditForm');
            const btnText = document.getElementById('dtEditInfoBtnText');
            const headerEditText = document.getElementById('dtHeaderEditBtnText');
            const saveBtn = document.getElementById('dtUserSaveBtn');

            if (this.isUserEditMode) {
                this.setDtUserInfoAccordion(true);
                if (btnText) btnText.textContent = 'Cancel';
                if (headerEditText) headerEditText.textContent = 'Cancel Edit';
                if (saveBtn) saveBtn.textContent = 'Save User Changes';
                if (body) body.style.display = 'none';
                if (editForm) editForm.style.display = 'block';

                if (this.activeUserData) {
                    const u = this.activeUserData;
                    document.getElementById('dtEditUserName').value = u.name || '';
                    document.getElementById('dtEditUserTitle').value = u.designation || '';
                    const roleSel = document.getElementById('dtEditUserRole');
                    if (roleSel) {
                        const opt = Array.from(roleSel.options).find(o => o.value.toLowerCase() === (u.role || '').toLowerCase());
                        roleSel.value = opt ? opt.value : 'Student';
                    }
                    document.getElementById('dtEditUserStatus').value = u.status || 'Active';
                    document.getElementById('dtEditUserDept').value = u.department || 'Information Technology';
                    document.getElementById('dtEditUserManager').value = u.reporting_manager || 'Dr. Anand Barai (Director)';
                    document.getElementById('dtEditUserEmail').value = u.email || '';
                    document.getElementById('dtEditUserPhone').value = u.phone || '';
                    document.getElementById('dtEditUserLoc').value = u.location || 'Mumbai Campus';
                    const unameEl = document.getElementById('dtEditUserUsername');
                    if (unameEl) unameEl.value = u.user_id || u.emp_id || '';
                    const pwdEl = document.getElementById('dtEditUserPassword');
                    if (pwdEl) pwdEl.value = '';
                    document.getElementById('dtEditUserShortDetails').value = u.short_details || '';

                    const prevImg = document.getElementById('dtEditAvatarPreviewImg');
                    const prevInit = document.getElementById('dtEditAvatarPreviewInitials');
                    const hiddenAv = document.getElementById('dtEditUserAvatarBase64');
                    const inits = u.initials || (u.name || 'US').substring(0, 2).toUpperCase();
                    if (hiddenAv) hiddenAv.value = u.avatar_img || '';
                    if (u.avatar_img && prevImg) {
                        prevImg.src = u.avatar_img;
                        prevImg.style.display = 'block';
                        if (prevInit) prevInit.style.display = 'none';
                    } else {
                        if (prevImg) prevImg.style.display = 'none';
                        if (prevInit) {
                            prevInit.style.display = 'flex';
                            prevInit.textContent = inits;
                        }
                    }
                }
            } else {
                if (btnText) btnText.textContent = 'Edit';
                if (headerEditText) headerEditText.textContent = 'Edit Info';
                if (saveBtn) saveBtn.textContent = 'Save Permissions';
                if (body) body.style.display = 'block';
                if (editForm) editForm.style.display = 'none';
            }
        },

        triggerDtPhotoUpload() {
            if (!this.isUserEditMode) this.toggleDtUserEditMode(true);
            setTimeout(() => {
                const fileInput = document.getElementById('dtEditUserFileInput');
                if (fileInput) fileInput.click();
            }, 120);
        },

        handleDtEditUserImageSelect(e) {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) {
                alert('Photo is too large. Please select an image under 5MB.');
                return;
            }
            const reader = new FileReader();
            reader.onload = (evt) => {
                const base64 = evt.target.result;
                const hidden = document.getElementById('dtEditUserAvatarBase64');
                if (hidden) hidden.value = base64;
                const prevImg = document.getElementById('dtEditAvatarPreviewImg');
                const prevInit = document.getElementById('dtEditAvatarPreviewInitials');
                if (prevImg) { prevImg.src = base64; prevImg.style.display = 'block'; }
                if (prevInit) prevInit.style.display = 'none';

                const hImg = document.getElementById('dtUserAvatarImg');
                const hInit = document.getElementById('dtUserAvatar');
                if (hImg) { hImg.src = base64; hImg.style.display = 'block'; }
                if (hInit) hInit.style.display = 'none';
            };
            reader.readAsDataURL(file);
        },

        handleDtBottomDiscard() {
            if (this.isUserEditMode) {
                this.toggleDtUserEditMode(false);
            } else if (this.activeUserData) {
                this.populateDtPermissions(this.activeUserData.permissions);
                const roleSel = document.getElementById('dtPermRoleSelect');
                if (roleSel) {
                    const opt = Array.from(roleSel.options).find(o => o.value.toLowerCase() === (this.activeUserData.role || '').toLowerCase());
                    roleSel.value = opt ? opt.value : 'Student';
                }
                this.showDtToast('Permissions reset to saved state');
            }
        },

        async handleDtBottomSave() {
            if (this.isUserEditMode) {
                const form = document.getElementById('dtUserQuickEditForm');
                if (form) form.requestSubmit();
            } else {
                await this.saveDtPermissions();
            }
        },

        async submitDtEditUser(e) {
            e.preventDefault();
            if (!this.activeUserId) return;
            const form = e.target;
            const payload = Object.fromEntries(new FormData(form).entries());

            try {
                const res = await fetch(`/api/users/${this.activeUserId}/update`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success && data.user) {
                    const u = data.user;
                    this.usersStore[Number(u.id)] = u;
                    this.updateDtUserCardDOM(u);
                    if (data.counts) this.updateDtCounts(data.counts);
                    this.selectUserCard(u, document.getElementById(`dtUserCard_${u.id}`));
                    this.showDtToast('User profile updated successfully!');
                } else {
                    alert(data.error || 'Failed to update user');
                }
            } catch (err) {
                console.error(err);
                alert('Error updating user details');
            }
        },

        async saveDtPermissions() {
            if (!this.activeUserId) return;
            const perms = this.gatherDtPermissions();
            const roleSel = document.getElementById('dtPermRoleSelect');
            const selectedRole = roleSel ? roleSel.value : 'Student';
            const saveBtn = document.getElementById('dtUserSaveBtn');
            const origText = saveBtn ? saveBtn.textContent : 'Save Permissions';
            if (saveBtn) { saveBtn.textContent = 'Saving...'; saveBtn.disabled = true; }

            try {
                const res = await fetch(`/api/users/${this.activeUserId}/permissions`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ permissions: perms, role: selectedRole })
                });
                const data = await res.json();
                if (data.success && data.user) {
                    const u = data.user;
                    this.usersStore[Number(u.id)] = u;
                    this.activeUserData = JSON.parse(JSON.stringify(u));
                    this.updateDtUserCardDOM(u);
                    this.showDtToast('ERP permissions saved successfully!');
                } else {
                    alert(data.error || 'Failed to save permissions');
                }
            } catch (err) {
                console.error(err);
                alert('Error saving permissions');
            } finally {
                if (saveBtn) { saveBtn.textContent = origText; saveBtn.disabled = false; }
            }
        },

        updateDtUserCardDOM(u) {
            const card = document.getElementById(`dtUserCard_${u.id}`);
            if (!card) return;
            card.setAttribute('data-role', u.role || '');
            card.setAttribute('data-name', (u.name || '').toLowerCase());
            card.setAttribute('data-email', (u.email || '').toLowerCase());
            card.setAttribute('data-designation', (u.designation || '').toLowerCase());
            card.setAttribute('data-dept', (u.department || '').toLowerCase());
            card.setAttribute('data-empid', (u.emp_id || '').toLowerCase());

            const nameEl = card.querySelector('.dt-card-name');
            if (nameEl) nameEl.textContent = u.name || 'User';
            const desigEl = card.querySelector('.dt-card-desig');
            if (desigEl) desigEl.textContent = u.designation || u.role || '';
            const roleEl = card.querySelector('.dt-card-role-tag');
            if (roleEl) {
                if ((u.role || '').toLowerCase().includes('super admin')) {
                    roleEl.style.display = 'none';
                } else {
                    roleEl.style.display = '';
                    roleEl.textContent = u.role;
                    roleEl.className = `user-tag-role dt-card-role-tag role-${this.getDtRoleSlug(u.role)}`;
                }
            }
            const statusEl = card.querySelector('.dt-card-status-tag');
            if (statusEl) {
                statusEl.innerHTML = `&bull; ${u.status || 'Active'}`;
                statusEl.className = `user-tag-status dt-card-status-tag status-${(u.status || 'Active').toLowerCase()}`;
            }
            if (u.avatar_img) {
                let img = card.querySelector('.dt-card-avatar-img');
                const init = card.querySelector('.dt-card-avatar-initials');
                if (!img && init) {
                    img = document.createElement('img');
                    img.className = 'team-avatar-img dt-card-avatar-img';
                    img.alt = u.name;
                    init.parentNode.insertBefore(img, init);
                }
                if (img) { img.src = u.avatar_img; img.style.display = 'block'; }
                if (init) init.style.display = 'none';
            }
        },

        updateDtCounts(counts) {
            const setC = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.textContent = v; };
            setC('dtCountAll', counts.All);
            setC('dtCountAdmin', counts.Admins);
            setC('dtCountFaculty', counts.Faculty);
            setC('dtCountStudent', counts.Students);
            setC('dtCountStaff', counts.Staff);
            const totalBadge = document.getElementById('dtUsersTotalBadge');
            if (totalBadge && counts.All !== undefined) totalBadge.textContent = `${counts.All} total`;
        },

        copyDtUserField(field) {
            if (!this.activeUserData) return;
            const val = this.activeUserData[field] || '';
            if (!val) return;
            navigator.clipboard?.writeText(val).then(() => {
                this.showDtToast(`Copied ${field}: ${val}`);
            }).catch(() => { });
        },

        openDtUserActionMenu(userId, event, triggerBtn) {
            if (event) event.stopPropagation();
            const menu = document.getElementById('dtUserActionMenu');
            if (!menu) return;
            const uid = Number(userId);
            if (menu.style.display === 'block' && this.activeDtActionUserId === uid) {
                this.closeDtUserActionMenu();
                return;
            }
            this.activeDtActionUserId = uid;
            const u = this.usersStore[uid];
            const titleEl = document.getElementById('dtUserActionMenuTitle');
            if (titleEl && u) titleEl.textContent = (u.name || 'USER OPTIONS').toUpperCase();

            if (triggerBtn) {
                const rect = triggerBtn.getBoundingClientRect();
                const menuH = 230;
                const menuW = 230;
                let topPos = rect.bottom + 6;
                if (topPos + menuH > window.innerHeight) topPos = Math.max(12, rect.top - menuH - 6);
                let leftPos = Math.max(12, Math.min(window.innerWidth - menuW - 12, rect.right - menuW));
                menu.style.top = `${topPos}px`;
                menu.style.left = `${leftPos}px`;
            }
            menu.style.display = 'block';
        },

        closeDtUserActionMenu() {
            const menu = document.getElementById('dtUserActionMenu');
            if (menu) menu.style.display = 'none';
            this.activeDtActionUserId = null;
        },

        handleDtUserAction(action) {
            const uid = this.activeDtActionUserId;
            this.closeDtUserActionMenu();
            if (!uid) return;
            const u = this.usersStore[uid];
            if (!u) return;

            if (action === 'view') {
                this.selectUserById(uid);
            } else if (action === 'edit') {
                this.selectUserById(uid);
                setTimeout(() => this.toggleDtUserEditMode(true), 80);
            } else if (action === 'whatsapp') {
                const clean = (u.phone || '').replace(/[^0-9]/g, '');
                if (clean) window.open(`https://wa.me/${clean}`, '_blank');
                else alert('No phone number registered for this user.');
            } else if (action === 'call') {
                if (u.phone) window.location.href = `tel:${u.phone}`;
                else alert('No phone number registered for this user.');
            } else if (action === 'delete') {
                this.deleteDtUser(uid);
            }
        },

        async deleteDtUser(targetId) {
            const uid = Number(targetId || this.activeUserId);
            const u = this.usersStore[uid];
            if (!u) return;
            if (!confirm(`Are you sure you want to delete user "${u.name}"?`)) return;

            try {
                const res = await fetch(`/api/users/${uid}/delete`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                const data = await res.json();
                if (data.success) {
                    delete this.usersStore[uid];
                    const card = document.getElementById(`dtUserCard_${uid}`);
                    if (card) card.remove();
                    this.showDtToast(`User "${u.name}" deleted`);
                    if (data.counts) this.updateDtCounts(data.counts);
                    const nextCard = document.querySelector('#desktopUserRosterContainer .desktop-user-card-item');
                    if (nextCard) {
                        this.selectUserById(nextCard.getAttribute('data-id'));
                    } else {
                        this.applyDesktopUserFilters();
                    }
                } else {
                    alert(data.error || 'Failed to delete user');
                }
            } catch (err) {
                console.error(err);
                alert('Error deleting user');
            }
        },

        openAddUserModal() {
            const overlay = document.getElementById('dtAddUserModalOverlay');
            if (!overlay) return;
            overlay.style.display = 'flex';
            const nameInput = document.getElementById('dtAddUserNameInput');
            if (nameInput) setTimeout(() => nameInput.focus(), 100);
        },

        closeAddUserModal() {
            const overlay = document.getElementById('dtAddUserModalOverlay');
            if (overlay) overlay.style.display = 'none';
            const form = document.getElementById('dtAddUserForm');
            if (form) form.reset();
            const prev = document.getElementById('dtAddUserImgPreview');
            const ph = document.getElementById('dtAddUserPlaceholderWrap');
            const hidden = document.getElementById('dtAddUserAvatarBase64');
            if (prev) { prev.src = ''; prev.style.display = 'none'; }
            if (ph) ph.style.display = 'flex';
            if (hidden) hidden.value = '';
        },

        handleAddUserImageSelect(e) {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (evt) => {
                const base64 = evt.target.result;
                const prev = document.getElementById('dtAddUserImgPreview');
                const ph = document.getElementById('dtAddUserPlaceholderWrap');
                const hidden = document.getElementById('dtAddUserAvatarBase64');
                if (prev && ph && hidden) {
                    prev.src = base64;
                    prev.style.display = 'block';
                    ph.style.display = 'none';
                    hidden.value = base64;
                }
            };
            reader.readAsDataURL(file);
        },

        toggleAddUserPassword() {
            const input = document.getElementById('dtAddUserPasswordInput');
            const openEye = document.getElementById('dtEyeOpen');
            const closedEye = document.getElementById('dtEyeClosed');
            if (!input) return;
            if (input.type === 'password') {
                input.type = 'text';
                if (openEye) openEye.style.display = 'none';
                if (closedEye) closedEye.style.display = 'block';
            } else {
                input.type = 'password';
                if (openEye) openEye.style.display = 'block';
                if (closedEye) closedEye.style.display = 'none';
            }
        },

        async submitAddUser(e) {
            e.preventDefault();
            const form = e.target;
            const payload = Object.fromEntries(new FormData(form).entries());
            const avatarInput = document.getElementById('dtAddUserAvatarBase64');
            if (avatarInput && avatarInput.value) payload.avatar_img = avatarInput.value;

            const btn = document.getElementById('dtAddUserSubmitBtn');
            const origText = btn ? btn.textContent : 'Save User';
            if (btn) { btn.textContent = 'Saving...'; btn.disabled = true; }

            try {
                const res = await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success && data.user) {
                    this.closeAddUserModal();
                    window.location.reload();
                } else {
                    alert(data.error || (data.errors ? Object.values(data.errors).join('\n') : 'Failed to create user'));
                }
            } catch (err) {
                console.error(err);
                alert('Error creating user');
            } finally {
                if (btn) { btn.textContent = origText; btn.disabled = false; }
            }
        },

        showDtToast(msg) {
            let toast = document.getElementById('dtActionToast');
            if (!toast) {
                toast = document.createElement('div');
                toast.id = 'dtActionToast';
                toast.style.cssText = 'position: fixed; bottom: 26px; right: 26px; background: #0F172A; color: #FFFFFF; padding: 10px 18px; border-radius: 12px; font-size: 13px; font-weight: 600; z-index: 2000; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25); display: flex; align-items: center; gap: 8px; transition: opacity 0.25s ease;';
                document.body.appendChild(toast);
            }
            toast.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>${msg}</span>`;
            toast.style.opacity = '1';
            clearTimeout(this._dtToastTimer);
            this._dtToastTimer = setTimeout(() => { toast.style.opacity = '0'; }, 2800);
        },

        // --- Desktop Apply Project Popup Modal Methods (Components Demo Template Design) ---
        popupApplyMode: 'manual',

        openApplyPopup(mode = 'manual') {
            const overlay = document.getElementById('desktopApplyModalOverlay');
            if (!overlay) {
                window.location.href = `/projects?apply=${mode}`;
                return;
            }

            overlay.style.display = 'flex';
            setTimeout(() => overlay.classList.add('open'), 10);
            this.switchPopupApplyMode(mode);

            // Initial render of popup team members if empty
            const list = document.getElementById('popupApplyTeamMembersList');
            if (list && (!list.children || list.children.length === 0)) {
                this.renderPopupTeamMembers(1);
            }

            const titleInput = document.getElementById('popupApplyTitle');
            if (titleInput && mode === 'manual') {
                setTimeout(() => titleInput.focus(), 250);
            }
            this.refreshMentorDropdowns();
        },

        closeApplyPopup() {
            const overlay = document.getElementById('desktopApplyModalOverlay');
            if (!overlay) return;
            overlay.classList.remove('open');
            setTimeout(() => { overlay.style.display = 'none'; }, 220);
        },

        switchPopupApplyMode(mode) {
            this.popupApplyMode = mode;
            const btnManual = document.getElementById('popupBtnModeManual');
            const btnLink = document.getElementById('popupBtnModeLink');
            const formSection = document.getElementById('popupApplyFormSection');
            const linkSection = document.getElementById('popupRegistrationLinkSection');
            const submitBtn = document.getElementById('popupBtnSubmitApply');
            const titleEl = document.getElementById('desktopApplyModalTitle');
            const subEl = document.getElementById('desktopApplyModalSubtitle');

            if (mode === 'manual') {
                if (btnManual) btnManual.classList.add('active');
                if (btnLink) btnLink.classList.remove('active');
                if (formSection) formSection.style.display = 'block';
                if (linkSection) linkSection.style.display = 'none';
                if (submitBtn) {
                    submitBtn.style.display = 'inline-flex';
                    submitBtn.style.alignItems = 'center';
                    submitBtn.style.justifyContent = 'center';
                }
                if (titleEl) titleEl.textContent = 'Submit Startup Proposal';
                if (subEl) subEl.textContent = 'Register a new student startup idea for incubation evaluation';
            } else {
                if (btnLink) btnLink.classList.add('active');
                if (btnManual) btnManual.classList.remove('active');
                if (formSection) formSection.style.display = 'none';
                if (linkSection) linkSection.style.display = 'block';
                if (submitBtn) submitBtn.style.display = 'none';
                if (titleEl) titleEl.textContent = 'Generate Registration Link & Share';
                if (subEl) subEl.textContent = 'Share public registration link or configure student application campaigns';
                this.loadCampaignSettings();
            }
        },

        renderPopupTeamMembers(totalSize) {
            const container = document.getElementById('popupApplyTeamMembersList');
            const badge = document.getElementById('popupApplyTeamMembersBadge');
            const currentDept = document.getElementById('popupApplyDepartment')?.value || '';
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
                    <div style="text-align: center; padding: 18px 14px; background: #FFFFFF; border: 1.5px dashed #CBD5E1; border-radius: 10px; color: #64748B; font-size: 12px;">
                        <div style="font-weight: 700; color: #334155; margin-bottom: 2px;">Select Team Size</div>
                        <div>Choose team size above to enter member details</div>
                    </div>
                `;
                return;
            }

            const actualCount = Math.min(4, Math.max(1, count));
            if (badge) {
                badge.textContent = actualCount === 1 ? '1 Member (Solo Lead)' : `${actualCount} Members`;
                badge.style.color = '#7B1113';
                badge.style.background = '#FDF2F2';
                badge.style.borderColor = '#FECDD3';
            }

            const existingData = [];
            document.querySelectorAll('#popupApplyTeamMembersList .popup-member-card').forEach(card => {
                existingData.push({
                    name: card.querySelector('.popup-member-name')?.value || '',
                    roll: card.querySelector('.popup-member-roll')?.value || '',
                    dept: card.querySelector('.popup-member-dept')?.value || currentDept,
                    year: card.querySelector('.popup-member-year')?.value || 'Final Year (Sem 8)'
                });
            });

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

            let html = '';
            for (let i = 1; i <= actualCount; i++) {
                const isLead = (i === 1);
                const prev = existingData[i - 1] || {};
                const memberName = prev.name || '';
                const memberRoll = prev.roll || '';
                const memberDept = prev.dept || currentDept;
                const memberYear = prev.year || 'Final Year (Sem 8)';

                const deptOptions = deptList.map(d => `<option value="${d}" ${d === memberDept ? 'selected' : ''}>${d}</option>`).join('');
                const yearOptions = academicYears.map(y => `<option value="${y}" ${y === memberYear ? 'selected' : ''}>${y}</option>`).join('');

                html += `
                <div class="popup-member-card" data-member-index="${i}" style="background: #FFFFFF; border: 1.5px solid ${isLead ? '#FECDD3' : '#E2E8F0'}; border-radius: 10px; padding: 10px 12px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);">
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                        <div style="display: flex; align-items: center; gap: 6px;">
                            <span style="width: 20px; height: 20px; border-radius: 50%; background: ${isLead ? '#7B1113' : '#F1F5F9'}; color: ${isLead ? '#FFFFFF' : '#475569'}; display: inline-flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; flex-shrink: 0;">
                                ${i}
                            </span>
                            <span style="font-size: 12px; font-weight: 700; color: #0F172A;">
                                ${isLead ? 'Member 1 (Project Lead & Founder)' : `Member ${i} (Contributor)`}
                            </span>
                        </div>
                        <span style="font-size: 10px; font-weight: 700; color: ${isLead ? '#7B1113' : '#64748B'}; background: ${isLead ? '#FDF2F2' : '#F1F5F9'}; padding: 2px 7px; border-radius: 9999px; border: 1px solid ${isLead ? '#FECDD3' : '#E2E8F0'};">
                            ${isLead ? '👑 Project Lead' : 'Contributor'}
                        </span>
                    </div>

                    <div style="display: flex; align-items: center; gap: 12px; padding: 8px 10px; border: 1px dashed #CBD5E1; border-radius: 10px; background: #F8FAFC; margin-bottom: 10px;">
                        <div class="popup-member-photo-preview" style="width: 42px; height: 42px; border-radius: 50%; background: #FFFFFF; border: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; color: #94A3B8;">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                        </div>
                        <div style="flex: 1; min-width: 0;">
                            <div style="font-size: 11.5px; font-weight: 700; color: #0F172A;">Student Profile Photo</div>
                            <div style="font-size: 10.5px; color: #64748B;">Upload a clear photograph with your face visible.</div>
                        </div>
                        <label style="padding: 5px 10px; border-radius: 8px; border: 1px solid #CBD5E1; background: #FFFFFF; font-size: 11px; font-weight: 700; color: #0F172A; cursor: pointer; white-space: nowrap;">
                            Upload Photo
                            <input type="file" accept="image/*" class="popup-member-photo-input" style="display: none;" onchange="DesktopApp.handlePopupMemberPhoto(this)" />
                        </label>
                        <input type="hidden" class="popup-member-avatar-data" value="" />
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label" style="font-size: 11px; margin-bottom: 2px;">Name *</label>
                            <input type="text" class="form-input popup-member-name" placeholder="e.g. Gautam Sakelu" value="${memberName}" required style="font-size: 12px; height: 34px; padding: 6px 8px;">
                        </div>
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label" style="font-size: 11px; margin-bottom: 2px;">Contact Number *</label>
                            <input type="tel" class="form-input popup-member-phone" placeholder="e.g. 9876543210" ${isLead ? 'required' : ''} style="font-size: 12px; height: 34px; padding: 6px 8px;">
                        </div>
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label" style="font-size: 11px; margin-bottom: 2px;">Roll No. *</label>
                            <input type="text" class="form-input popup-member-roll" placeholder="e.g. 2021-IT-00${i}" value="${memberRoll}" required style="font-size: 12px; height: 34px; padding: 6px 8px;">
                        </div>
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label" style="font-size: 11px; margin-bottom: 2px;">Department *</label>
                            <select class="form-select popup-member-dept" style="font-size: 12px; height: 34px; padding: 6px 8px;">
                                ${deptOptions}
                            </select>
                        </div>
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label" style="font-size: 11px; margin-bottom: 2px;">Email Id *</label>
                            <input type="email" class="form-input popup-member-email" placeholder="e.g. gautam@gmail.com" ${isLead ? 'required' : ''} style="font-size: 12px; height: 34px; padding: 6px 8px;">
                        </div>
                        <div class="form-group" style="margin: 0;">
                            <label class="form-label" style="font-size: 11px; margin-bottom: 2px;">Academic Year *</label>
                            <select class="form-select popup-member-year" style="font-size: 12px; height: 34px; padding: 6px 8px;">
                                ${yearOptions}
                            </select>
                        </div>
                    </div>
                </div>
                `;
            }
            container.innerHTML = html;
        },

        syncPopupDeptToMembers(dept) {
            document.querySelectorAll('#popupApplyTeamMembersList .popup-member-dept').forEach(select => {
                if (dept) select.value = dept;
            });
        },

        togglePopupOtherCategory(cat) {
            const group = document.getElementById('popupApplyOtherCategoryGroup');
            if (group) {
                group.style.display = (cat === 'Other') ? 'block' : 'none';
                if (cat === 'Other') {
                    const input = document.getElementById('popupApplyOtherCategory');
                    if (input) input.focus();
                }
            }
        },

        triggerPopupPitchDeckUpload() {
            const input = document.getElementById('popupApplyPitchDeckInput');
            if (input) input.click();
        },

        handlePopupPitchDeckFile(input) {
            const file = input.files && input.files[0];
            if (!file) return;

            const dropzone = document.getElementById('popupPitchDeckDropzone');
            const state = document.getElementById('popupPitchDeckUploadedState');
            const nameEl = document.getElementById('popupPitchDeckFileNameDisplay');
            const sizeEl = document.getElementById('popupPitchDeckFileSizeDisplay');
            const hidden = document.getElementById('popupApplyPitchDeckFileName');

            const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
            if (nameEl) nameEl.textContent = file.name;
            if (sizeEl) sizeEl.textContent = `${sizeMB} MB • ≤ 12 Slides`;
            if (hidden) hidden.value = file.name;

            if (dropzone) dropzone.style.display = 'none';
            if (state) state.style.display = 'block';
        },

        removePopupPitchDeck() {
            const input = document.getElementById('popupApplyPitchDeckInput');
            const dropzone = document.getElementById('popupPitchDeckDropzone');
            const state = document.getElementById('popupPitchDeckUploadedState');
            const hidden = document.getElementById('popupApplyPitchDeckFileName');

            if (input) input.value = '';
            if (hidden) hidden.value = '';
            if (dropzone) dropzone.style.display = 'flex';
            if (state) state.style.display = 'none';
        },

        handlePopupMemberPhoto(inputEl) {
            const file = inputEl?.files?.[0];
            const card = inputEl?.closest('.popup-member-card');
            const hidden = card?.querySelector('.popup-member-avatar-data');
            const preview = card?.querySelector('.popup-member-photo-preview');
            if (!file || !hidden) return;
            const reader = new FileReader();
            reader.onload = () => {
                const url = String(reader.result || '');
                hidden.value = url;
                if (preview && url) {
                    preview.innerHTML = `<img src="${url}" alt="Photo" style="width:100%;height:100%;object-fit:cover;" />`;
                }
            };
            reader.readAsDataURL(file);
        },

        async handlePopupApplySubmit(event) {
            event.preventDefault();

            const submitBtn = document.getElementById('popupBtnSubmitApply');
            const submitText = document.getElementById('popupBtnSubmitText');
            const notif = document.getElementById('desktopPopupNotificationBanner');

            const title = document.getElementById('popupApplyTitle')?.value?.trim();
            const tagline = document.getElementById('popupApplyTagline')?.value?.trim();
            const dept = document.getElementById('popupApplyDepartment')?.value;

            if (!title) {
                alert('Please enter Startup Project Name.');
                document.getElementById('popupApplyTitle')?.focus();
                return;
            }
            if (!dept) {
                alert('Please select a Department.');
                document.getElementById('popupApplyDepartment')?.focus();
                return;
            }

            // Collect team members
            const teamMembers = [];
            document.querySelectorAll('#popupApplyTeamMembersList .popup-member-card').forEach((card, idx) => {
                const name = card.querySelector('.popup-member-name')?.value?.trim();
                const roll = card.querySelector('.popup-member-roll')?.value?.trim();
                const mDept = card.querySelector('.popup-member-dept')?.value || dept;
                const year = card.querySelector('.popup-member-year')?.value || 'Final Year (Sem 8)';
                const email = card.querySelector('.popup-member-email')?.value?.trim() || '';
                const phone = card.querySelector('.popup-member-phone')?.value?.trim() || '';
                const cls = card.querySelector('.popup-member-class')?.value?.trim() || 'Final Year B.E.';
                const avatarImg = card.querySelector('.popup-member-avatar-data')?.value || '';
                const isLead = (idx === 0);

                if (name) {
                    teamMembers.push({
                        name: name,
                        class: cls,
                        roll_number: roll || `2021-IT-00${idx + 1}`,
                        department: mDept,
                        batch: '2021-2025',
                        academic_year: year,
                        email: email,
                        phone: phone,
                        avatar_img: avatarImg,
                        role: isLead ? 'Project Lead & System Architect' : 'Contributor',
                        is_lead: isLead ? 1 : 0
                    });
                }
            });

            if (teamMembers.length === 0) {
                alert('Please enter at least one team member name.');
                return;
            }

            const leadName = teamMembers[0].name;
            const mentorName = document.getElementById('popupApplyMentor')?.value || '';
            let category = document.getElementById('popupApplyCategory')?.value || 'Software';
            if (category === 'Other') {
                const otherCat = document.getElementById('popupApplyOtherCategory')?.value?.trim();
                category = otherCat || 'Other';
            }

            const pitchDeckFile = document.getElementById('popupApplyPitchDeckFileName')?.value?.trim() || `${title.replace(/\s+/g, '_')}_Pitch_Deck.pptx`;
            const githubUrl = document.getElementById('popupApplyGithubUrl')?.value?.trim() || '';
            const demoUrl = document.getElementById('popupApplyDemoUrl')?.value?.trim() || '';

            const payload = {
                title: title,
                tagline: tagline,
                lead_name: leadName,
                department: dept,
                team_size: teamMembers.length,
                mentor_name: mentorName,
                class_teacher: document.getElementById('popupApplyClassTeacher')?.value?.trim() || '',
                project_friday_week: document.getElementById('popupApplyProjectFridayWeek')?.value ? Number(document.getElementById('popupApplyProjectFridayWeek')?.value) : null,
                development_stage: document.getElementById('popupApplyDevStage')?.value || '',
                category: category,
                description: document.getElementById('popupApplyDescription')?.value || '',
                abstract: document.getElementById('popupApplyDescription')?.value || '',
                problem_statement: document.getElementById('popupApplyProblemStatement')?.value || '',
                proposed_solution: document.getElementById('popupApplyProposedSolution')?.value || '',
                objectives: document.getElementById('popupApplyObjectives')?.value || '',
                innovation: document.getElementById('popupApplyInnovation')?.value || '',
                technologies: document.getElementById('popupApplyTechnologies')?.value || '',
                expected_outcomes: document.getElementById('popupApplyExpectedOutcomes')?.value || '',
                github_url: githubUrl,
                demo_url: demoUrl,
                pitch_deck_file: pitchDeckFile,
                team_members: teamMembers
            };

            if (submitBtn) submitBtn.disabled = true;
            if (submitText) submitText.textContent = 'Submitting...';

            try {
                const res = await fetch('/api/projects', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (data.success && data.project) {
                    const newProj = data.project;
                    const pitchInput = document.getElementById('popupApplyPitchDeckInput');
                    const pitchFileObj = pitchInput?.files?.[0];
                    if (pitchFileObj) {
                        const fd = new FormData();
                        fd.append('pitch_deck', pitchFileObj);
                        await fetch(`/api/projects/${newProj.id}/pitch-deck`, {
                            method: 'POST',
                            body: fd
                        }).catch(() => {});
                    }

                    // Show success banner in modal
                    if (notif) {
                        notif.style.display = 'flex';
                        notif.style.background = '#ECFDF5';
                        notif.style.border = '1px solid #A7F3D0';
                        notif.style.color = '#065F46';
                        notif.innerHTML = `
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            <div>
                                <strong>Startup Proposal Registered!</strong>
                                <span style="font-weight: 500; margin-left: 6px;">"${newProj.title}" created with code ${newProj.code || 'ID #' + newProj.id}.</span>
                            </div>
                        `;
                    }

                    // Prepend card to left list
                    this.prependProjectCard(newProj);
                    this.incrementTabCounters();

                    // Switch to New tab and scroll left panel
                    const newTabBtn = document.querySelector('.toolbar-tabs-group [data-stage="New"]');
                    if (newTabBtn) {
                        this.setStageTab('New', newTabBtn);
                    }

                    // Select the newly created project in the right panel inspector
                    const firstCard = document.querySelector(`.desktop-project-card[data-id="${newProj.id}"]`);
                    if (firstCard) {
                        this.selectProjectCard(newProj, firstCard);
                    }

                    // Close modal after brief success presentation
                    setTimeout(() => {
                        this.closeApplyPopup();
                        document.getElementById('desktopPopupApplyForm')?.reset();
                        this.removePopupPitchDeck();
                        if (notif) notif.style.display = 'none';
                    }, 1200);
                } else {
                    alert('Submission error: ' + (data.message || 'Unknown server response'));
                }
            } catch (err) {
                console.error('Error submitting application:', err);
                alert('Network or server error while submitting application.');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (submitText) submitText.textContent = 'Submit Application';
            }
        },

        prependProjectCard(p) {
            const container = document.getElementById('desktopProjectsListContainer');
            if (!container) return;

            const codeInitials = (p.code || p.title.substring(0, 2)).toUpperCase();
            const badgeLabel = (p.category || 'STARTUP').toUpperCase();

            const cardHtml = `
            <div class="compact-project-card compact-booking-card desktop-project-card active"
                 data-id="${p.id}"
                 data-title="${(p.title || '').toLowerCase()}"
                 data-code="${(p.code || '').toLowerCase()}"
                 data-lead="${(p.lead_name || '').toLowerCase()}"
                 data-mentor="${(p.mentor_name || '').toLowerCase()}"
                 data-staff="${(p.mentor_name || '').toLowerCase()}"
                 data-category="${p.category || ''}"
                 data-cat="${(p.category || '').toLowerCase()}"
                 data-department="${(p.department || '').toLowerCase()}"
                 data-dept="${(p.department || '').toLowerCase()}"
                 data-stage="${p.stage || 'Applied'}"
                 data-stage-group="New"
                 data-archived="0"
                 onclick="DesktopApp.selectProjectCard(${JSON.stringify(p).replace(/"/g, '&quot;')}, this)"
                 style="cursor: pointer; padding: 12px 14px; border: 1px solid #7B1113; border-radius: 12px; margin-bottom: 10px; background: #FDF2F2; transition: all 0.15s ease;">
                <div style="display: flex; gap: 12px; align-items: stretch;">
                    <div class="desktop-row-lead-col" style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 6px; flex-shrink: 0; margin-top: 2px;">
                        <div style="width: 38px; height: 38px; border-radius: 8px; background: #F1F5F9; color: #475569; font-weight: 800; font-size: 12px; display: flex; align-items: center; justify-content: center; border: 1px solid #E2E8F0; flex-shrink: 0;">
                            ${codeInitials}
                        </div>
                        <label class="desktop-card-checkbox-wrapper" onclick="event.stopPropagation();" title="Select ${p.title}" style="display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; margin: 0;">
                            <input type="checkbox"
                                   class="desktop-project-card-checkbox custom-checkbox"
                                   data-project-id="${p.id}"
                                   onchange="event.stopPropagation(); DesktopApp.toggleProjectSelect(${p.id}, this.checked, event)">
                        </label>
                    </div>
                    <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between;">
                        <div>
                            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                                <h4 style="margin: 0; font-size: 13.5px; font-weight: 700; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3;">
                                    ${p.title}
                                </h4>
                                <span class="card-type-badge badge-tour" style="font-size: 9.5px; padding: 1.5px 5px; border-radius: 4px; flex-shrink: 0;">
                                    ${badgeLabel}
                                </span>
                            </div>
                            <p style="margin: 0; font-size: 11.5px; color: #64748B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                ${p.tagline || 'Innovative Incubation Startup Portfolio'}
                            </p>
                        </div>
                        <div style="display: flex; align-items: center; gap: 5px; margin-top: 6px; font-size: 11.5px; color: #64748B;">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                                <circle cx="9" cy="7" r="4"/>
                            </svg>
                            <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.lead_name} • Team of ${p.team_size || 1}</span>
                        </div>
                    </div>
                    <div class="card-right-col" style="display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between; flex-shrink: 0; margin-left: 6px; min-width: fit-content; gap: 8px;">
                        <button type="button"
                                class="card-circle-action-btn btn-action-more btn-card-menu"
                                data-project-id="${p.id}"
                                onclick="event.stopPropagation(); DesktopApp.openCardActionMenu(${p.id}, this, event)"
                                title="More options"
                                aria-label="More options for ${p.title}"
                                style="width: 28px; height: 28px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; background: #F8FAFC; border: 1px solid #E2E8F0; color: #64748B; cursor: pointer; padding: 0;">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="12" cy="12" r="2"></circle>
                                <circle cx="5" cy="12" r="2"></circle>
                                <circle cx="19" cy="12" r="2"></circle>
                            </svg>
                        </button>
                        <div class="card-status-row" style="margin-top: auto;">
                            <span class="status-pill status-new" style="font-size: 11px; padding: 2px 7px; display: inline-flex; align-items: center; gap: 4px; border-radius: 6px; font-weight: 600; white-space: nowrap;">
                                <span class="dot" style="width: 6px; height: 6px; border-radius: 50%; display: inline-block;"></span>
                                ${p.stage || 'Applied'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            `;
            container.insertAdjacentHTML('afterbegin', cardHtml);
            container.scrollTo({ top: 0, behavior: 'smooth' });
        },

        incrementTabCounters() {
            const newBtn = document.querySelector('.toolbar-tabs-group [data-stage="New"]');
            const allBtn = document.querySelector('.toolbar-tabs-group [data-stage="All"]');
            if (newBtn) {
                const count = (parseInt(newBtn.textContent.replace(/\D/g, ''), 10) || 0) + 1;
                newBtn.textContent = `New (${count})`;
            }
            if (allBtn) {
                const count = (parseInt(allBtn.textContent.replace(/\D/g, ''), 10) || 0) + 1;
                allBtn.textContent = `All (${count})`;
            }
        },

        // --- Popup Link & Campaign Settings Management Methods ---
        popupLinkActive: true,
        activeCampaign: null,

        pickerState: {
            currentYear: new Date().getFullYear(),
            currentMonth: new Date().getMonth(),
            selectedDate: null,
            selectedHour: '11',
            selectedMinute: '59',
            selectedAmPm: 'PM'
        },

        async loadCampaignSettings() {
            try {
                const res = await fetch('/api/registration-links');
                const data = await res.json();
                if (data.success && data.links && data.links.length > 0) {
                    const active = data.links.find(l => parseInt(l.is_active, 10) === 1) || data.links[0];
                    this.activeCampaign = active;
                    this.renderCampaignData(active);
                }
            } catch (err) {
                console.error('Failed to load campaign settings:', err);
            }
        },

        renderCampaignData(c) {
            if (!c) return;
            this.activeCampaign = c;

            const titleEl = document.getElementById('popupActiveCampaignTitle');
            if (titleEl) titleEl.textContent = c.title || 'IIBC Incubation Proposal Registration';

            const urlInput = document.getElementById('popupRegistrationUrlInput');
            const fullUrl = c.token
                ? `${window.location.origin}/register/${c.token}`
                : (c.public_url || `${window.location.origin}/register`);
            if (urlInput) urlInput.value = fullUrl;

            const previewBtn = document.getElementById('popupBtnPreviewForm');
            if (previewBtn) previewBtn.href = `/register/${c.token || ''}?preview=1`;

            const subCountLabel = document.getElementById('popupBtnSubmissionsCountLabel');
            if (subCountLabel) subCountLabel.textContent = `View Submissions (${c.submission_count || 0})`;

            const isActive = parseInt(c.is_active, 10) === 1;
            this.setPopupLinkStatus(isActive, false);

            // Populate settings card form
            const idInput = document.getElementById('popupConfigLinkId');
            if (idInput) idInput.value = c.id;

            const configTitle = document.getElementById('popupConfigTitle');
            if (configTitle) configTitle.value = c.title || '';

            const configInst = document.getElementById('popupConfigInstructions');
            if (configInst) configInst.value = c.instructions || '';

            const rawDeadline = c.deadline ? c.deadline.slice(0, 16) : '';
            this.updateDeadlineDisplay(rawDeadline);

            const configMax = document.getElementById('popupConfigMaxSub');
            if (configMax) configMax.value = c.maximum_submissions || c.max_submissions || '';
        },

        toggleNewCampaignForm() {
            const idInput = document.getElementById('popupConfigLinkId');
            const btn = document.getElementById('popupBtnToggleNewCampaign');
            if (!idInput) return;

            if (idInput.value) {
                // Clear inputs for new campaign
                idInput.value = '';
                const titleEl = document.getElementById('popupConfigTitle');
                if (titleEl) titleEl.value = '';
                const instEl = document.getElementById('popupConfigInstructions');
                if (instEl) instEl.value = '';
                this.updateDeadlineDisplay('');
                const maxEl = document.getElementById('popupConfigMaxSub');
                if (maxEl) maxEl.value = '';
                if (btn) btn.textContent = '← Cancel New';
                titleEl?.focus();
            } else {
                // Restore active campaign settings
                if (this.activeCampaign) {
                    this.renderCampaignData(this.activeCampaign);
                }
                if (btn) btn.textContent = '+ Create New Campaign';
            }
        },

        async handleSaveCampaignConfig(event) {
            event.preventDefault();
            const id = document.getElementById('popupConfigLinkId')?.value;
            const title = document.getElementById('popupConfigTitle')?.value?.trim();
            const instructions = document.getElementById('popupConfigInstructions')?.value?.trim();
            const deadline = document.getElementById('popupConfigDeadline')?.value;
            const maxSub = document.getElementById('popupConfigMaxSub')?.value;
            const status = this.popupLinkActive ? 1 : 0;

            if (!title) {
                alert('Please enter a Campaign / Form Title.');
                document.getElementById('popupConfigTitle')?.focus();
                return;
            }

            const payload = {
                title: title,
                instructions: instructions,
                deadline: deadline || null,
                max_submissions: maxSub ? parseInt(maxSub, 10) : null,
                maximum_submissions: maxSub ? parseInt(maxSub, 10) : null,
                is_active: status
            };

            const saveBtn = document.getElementById('popupBtnSaveCampaign');
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.textContent = 'Saving Settings...';
            }

            try {
                const url = id ? `/api/registration-links/${id}/update` : '/api/registration-links';
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (data.success) {
                    const notif = document.getElementById('desktopPopupNotificationBanner');
                    if (notif) {
                        notif.style.display = 'flex';
                        notif.style.background = '#ECFDF5';
                        notif.style.border = '1px solid #A7F3D0';
                        notif.style.color = '#065F46';
                        notif.innerHTML = `
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            <div>
                                <strong>Link Settings Saved!</strong>
                                <span style="font-weight: 500; margin-left: 6px;">Registration link settings have been updated.</span>
                            </div>
                        `;
                        setTimeout(() => { if (notif) notif.style.display = 'none'; }, 2500);
                    }
                    await this.loadCampaignSettings();
                    const toggleBtn = document.getElementById('popupBtnToggleNewCampaign');
                    if (toggleBtn) toggleBtn.textContent = '+ Create New Campaign';
                } else {
                    alert('Error saving settings: ' + (data.error || data.message || 'Unknown server response'));
                }
            } catch (err) {
                console.error('Error saving campaign config:', err);
                alert('Network or server error while saving link settings.');
            } finally {
                if (saveBtn) {
                    saveBtn.disabled = false;
                    saveBtn.textContent = 'Save Link Settings';
                }
            }
        },

        async setPopupLinkStatus(isActive, syncBackend = true) {
            this.popupLinkActive = isActive;
            const btnActive = document.getElementById('popupBtnStatusActive');
            const btnPause = document.getElementById('popupBtnStatusPause');
            const dot = document.getElementById('popupLinkStatusDot');

            if (isActive) {
                if (btnActive) {
                    btnActive.style.background = '#DCFCE7';
                    btnActive.style.color = '#15803D';
                    btnActive.style.border = '1px solid #86EFAC';
                }
                if (btnPause) {
                    btnPause.style.background = '#FFFFFF';
                    btnPause.style.color = '#64748B';
                    btnPause.style.border = '1px solid #CBD5E1';
                }
                if (dot) dot.style.background = '#10B981';
            } else {
                if (btnPause) {
                    btnPause.style.background = '#FEE2E2';
                    btnPause.style.color = '#B91C1C';
                    btnPause.style.border = '1px solid #FCA5A5';
                }
                if (btnActive) {
                    btnActive.style.background = '#FFFFFF';
                    btnActive.style.color = '#64748B';
                    btnActive.style.border = '1px solid #CBD5E1';
                }
                if (dot) dot.style.background = '#EF4444';
            }

            if (syncBackend && this.activeCampaign && this.activeCampaign.id) {
                try {
                    await fetch(`/api/registration-links/${this.activeCampaign.id}/toggle`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ is_active: isActive ? 1 : 0 })
                    });
                    this.activeCampaign.is_active = isActive ? 1 : 0;
                } catch (e) {
                    console.error('Failed to toggle campaign status', e);
                }
            }
        },

        formatDisplayDate(isoStr) {
            if (!isoStr) return 'No deadline set (Open)';
            try {
                const d = new Date(isoStr);
                if (isNaN(d.getTime())) return isoStr;
                return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) + ' • ' +
                    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
            } catch (e) {
                return isoStr;
            }
        },

        updateDeadlineDisplay(isoStr) {
            const hidden = document.getElementById('popupConfigDeadline');
            const textEl = document.getElementById('popupDeadlineDisplayText');
            const clearBtn = document.getElementById('popupBtnClearDeadline');
            if (hidden) hidden.value = isoStr || '';
            if (textEl) {
                textEl.textContent = this.formatDisplayDate(isoStr);
                textEl.style.color = isoStr ? '#0F172A' : '#64748B';
            }
            if (clearBtn) clearBtn.style.display = isoStr ? 'inline-block' : 'none';
        },

        initPickerFromIso(isoStr) {
            let d = new Date();
            if (isoStr) {
                const parsed = new Date(isoStr);
                if (!isNaN(parsed.getTime())) d = parsed;
            }
            this.pickerState.currentYear = d.getFullYear();
            this.pickerState.currentMonth = d.getMonth();

            if (isoStr) {
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                this.pickerState.selectedDate = `${y}-${m}-${day}`;

                let hours = d.getHours();
                const minutes = d.getMinutes();
                const ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                hours = hours ? hours : 12;
                this.pickerState.selectedHour = String(hours).padStart(2, '0');
                this.pickerState.selectedMinute = String(minutes).padStart(2, '0');
                this.pickerState.selectedAmPm = ampm;
            } else {
                this.pickerState.selectedDate = null;
                this.pickerState.selectedHour = '11';
                this.pickerState.selectedMinute = '59';
                this.pickerState.selectedAmPm = 'PM';
            }
            this.syncTimeInputs();
            this.renderCalendarGrid();
        },

        syncTimeInputs() {
            const hSel = document.getElementById('popupCalHourSelect');
            const mSel = document.getElementById('popupCalMinuteSelect');
            const amBtn = document.getElementById('popupCalAmBtn');
            const pmBtn = document.getElementById('popupCalPmBtn');
            if (hSel) hSel.value = this.pickerState.selectedHour;
            if (mSel) {
                let exists = false;
                for (let i = 0; i < mSel.options.length; i++) {
                    if (mSel.options[i].value === this.pickerState.selectedMinute) { exists = true; break; }
                }
                if (!exists) {
                    const opt = document.createElement('option');
                    opt.value = this.pickerState.selectedMinute;
                    opt.textContent = this.pickerState.selectedMinute;
                    mSel.appendChild(opt);
                }
                mSel.value = this.pickerState.selectedMinute;
            }
            if (amBtn && pmBtn) {
                if (this.pickerState.selectedAmPm === 'AM') {
                    amBtn.style.background = '#7B1113'; amBtn.style.color = '#FFFFFF';
                    pmBtn.style.background = '#FFFFFF'; pmBtn.style.color = '#64748B';
                } else {
                    pmBtn.style.background = '#7B1113'; pmBtn.style.color = '#FFFFFF';
                    amBtn.style.background = '#FFFFFF'; amBtn.style.color = '#64748B';
                }
            }
        },

        toggleDeadlinePicker(e) {
            if (e) e.stopPropagation();
            const popup = document.getElementById('popupDatePickerDropdown');
            const chevron = document.getElementById('popupDeadlineChevron');
            const scrollBody = document.getElementById('desktopPopupScrollBody');
            if (!popup) return;
            const isVisible = popup.style.display === 'block';
            if (isVisible) {
                this.closeDeadlinePicker();
            } else {
                const currentIso = document.getElementById('popupConfigDeadline')?.value;
                this.initPickerFromIso(currentIso);
                popup.style.display = 'block';
                if (chevron) chevron.style.transform = 'rotate(180deg)';
                setTimeout(() => {
                    if (scrollBody) {
                        scrollBody.scrollTo({ top: scrollBody.scrollHeight, behavior: 'smooth' });
                    }
                }, 50);
            }
        },

        closeDeadlinePicker() {
            const popup = document.getElementById('popupDatePickerDropdown');
            const chevron = document.getElementById('popupDeadlineChevron');
            if (popup) popup.style.display = 'none';
            if (chevron) chevron.style.transform = 'rotate(0deg)';
            this.commitPickerValue();
        },

        commitPickerValue() {
            if (!this.pickerState.selectedDate) {
                this.updateDeadlineDisplay('');
                return;
            }
            let h = parseInt(this.pickerState.selectedHour, 10);
            if (this.pickerState.selectedAmPm === 'PM' && h < 12) h += 12;
            if (this.pickerState.selectedAmPm === 'AM' && h === 12) h = 0;
            const hStr = String(h).padStart(2, '0');
            const mStr = String(this.pickerState.selectedMinute).padStart(2, '0');
            const isoVal = `${this.pickerState.selectedDate}T${hStr}:${mStr}`;
            this.updateDeadlineDisplay(isoVal);
        },

        renderCalendarGrid() {
            const grid = document.getElementById('popupCalendarDaysGrid');
            const label = document.getElementById('popupCalendarMonthLabel');
            if (!grid || !label) return;

            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            label.textContent = `${monthNames[this.pickerState.currentMonth]} ${this.pickerState.currentYear}`;

            const firstDayIndex = new Date(this.pickerState.currentYear, this.pickerState.currentMonth, 1).getDay();
            const daysInMonth = new Date(this.pickerState.currentYear, this.pickerState.currentMonth + 1, 0).getDate();
            const prevMonthDays = new Date(this.pickerState.currentYear, this.pickerState.currentMonth, 0).getDate();

            const today = new Date();
            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

            let html = '';

            for (let i = firstDayIndex - 1; i >= 0; i--) {
                const dNum = prevMonthDays - i;
                html += `<button type="button" disabled style="height: 28px; border: none; background: transparent; color: #CBD5E1; font-size: 11px; cursor: default;">${dNum}</button>`;
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const mStr = String(this.pickerState.currentMonth + 1).padStart(2, '0');
                const dStr = String(day).padStart(2, '0');
                const dateStr = `${this.pickerState.currentYear}-${mStr}-${dStr}`;
                const isSelected = (this.pickerState.selectedDate === dateStr);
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

                html += `<button type="button" onclick="DesktopApp.selectCalendarDay('${dateStr}')" style="height: 28px; border-radius: 7px; border: ${border}; background: ${bg}; color: ${color}; font-size: 11.5px; font-weight: ${fw}; cursor: pointer; transition: all 0.15s ease; display: flex; align-items: center; justify-content: center;">${day}</button>`;
            }

            grid.innerHTML = html;
        },

        selectCalendarDay(dateStr) {
            this.pickerState.selectedDate = dateStr;
            this.renderCalendarGrid();
            this.commitPickerValue();
        },

        navigateCalendarMonth(delta) {
            this.pickerState.currentMonth += delta;
            if (this.pickerState.currentMonth < 0) {
                this.pickerState.currentMonth = 11;
                this.pickerState.currentYear -= 1;
            } else if (this.pickerState.currentMonth > 11) {
                this.pickerState.currentMonth = 0;
                this.pickerState.currentYear += 1;
            }
            this.renderCalendarGrid();
        },

        handleTimeChange() {
            const hSel = document.getElementById('popupCalHourSelect');
            const mSel = document.getElementById('popupCalMinuteSelect');
            if (hSel) this.pickerState.selectedHour = hSel.value;
            if (mSel) this.pickerState.selectedMinute = mSel.value;
            this.commitPickerValue();
        },

        setAmPm(ampm) {
            this.pickerState.selectedAmPm = ampm;
            this.syncTimeInputs();
            this.commitPickerValue();
        },

        setQuickTime(h, m) {
            this.pickerState.selectedHour = String(h > 12 ? h - 12 : (h === 0 ? 12 : h)).padStart(2, '0');
            this.pickerState.selectedMinute = String(m).padStart(2, '0');
            this.pickerState.selectedAmPm = h >= 12 ? 'PM' : 'AM';
            this.syncTimeInputs();
            this.commitPickerValue();
        },

        applyDeadlinePreset(days) {
            const d = new Date();
            d.setDate(d.getDate() + days);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            this.pickerState.selectedDate = `${y}-${m}-${day}`;
            this.pickerState.currentYear = y;
            this.pickerState.currentMonth = d.getMonth();
            this.pickerState.selectedHour = '11';
            this.pickerState.selectedMinute = '59';
            this.pickerState.selectedAmPm = 'PM';
            this.syncTimeInputs();
            this.renderCalendarGrid();
            this.commitPickerValue();
            this.closeDeadlinePicker();
        },

        clearDeadline(e) {
            if (e) e.stopPropagation();
            this.pickerState.selectedDate = null;
            this.updateDeadlineDisplay('');
            this.renderCalendarGrid();
            const popup = document.getElementById('popupDatePickerDropdown');
            if (popup) popup.style.display = 'none';
            const chevron = document.getElementById('popupDeadlineChevron');
            if (chevron) chevron.style.transform = 'rotate(0deg)';
        },

        viewLinkSubmissions() {
            if (typeof window.openLinkSubmissionsSheet === 'function') {
                window.openLinkSubmissionsSheet();
            } else if (this.activeCampaign) {
                alert(`Campaign "${this.activeCampaign.title}" currently has ${this.activeCampaign.submission_count || 0} external submissions.`);
            }
        },

        copyPopupRegistrationLink() {
            const input = document.getElementById('popupRegistrationUrlInput');
            const btnText = document.getElementById('popupCopyBtnText');
            if (!input) return;

            const url = input.value || (window.location.origin + '/register');
            navigator.clipboard.writeText(url).then(() => {
                if (btnText) {
                    btnText.textContent = 'Copied! ✓';
                    setTimeout(() => { btnText.textContent = 'Copy Link'; }, 2000);
                }
            }).catch(() => {
                input.select();
                document.execCommand('copy');
                if (btnText) {
                    btnText.textContent = 'Copied! ✓';
                    setTimeout(() => { btnText.textContent = 'Copy Link'; }, 2000);
                }
            });
        },

        shareRegistration(channel) {
            const input = document.getElementById('popupRegistrationUrlInput');
            const url = input ? input.value : (window.location.origin + '/register');
            const text = encodeURIComponent(`Register your startup proposal at IIBC Incubation Center: ${url}`);

            if (channel === 'whatsapp') {
                window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
            } else if (channel === 'email') {
                window.open(`mailto:?subject=${encodeURIComponent('IIBC Incubation Proposal Registration')}&body=${text}`, '_blank');
            } else if (channel === 'native') {
                if (navigator.share) {
                    navigator.share({
                        title: this.activeCampaign?.title || 'IIBC Project Registration',
                        text: 'Submit your startup project to IIBC Incubation:',
                        url: url
                    }).catch(() => { });
                } else {
                    this.copyPopupRegistrationLink();
                }
            }
        },

        closeAllDesktopSelects(exceptMenu = null) {
            document.querySelectorAll('.dt-custom-select-menu.is-open').forEach((menu) => {
                if (menu === exceptMenu) return;
                menu.classList.remove('is-open');
                if (menu._dtTrigger) {
                    menu._dtTrigger.classList.remove('is-open');
                    menu._dtTrigger.setAttribute('aria-expanded', 'false');
                }
            });
        },

        syncDesktopSelectLabel(selectEl) {
            const trigger = selectEl?._dtTrigger;
            if (!trigger) return;
            const labelEl = trigger.querySelector('.dt-custom-select-label');
            const selectedOpt = selectEl.options[selectEl.selectedIndex];
            const nextText = selectedOpt ? selectedOpt.textContent.trim() : 'Select...';
            if (labelEl && labelEl.textContent !== nextText) {
                labelEl.textContent = nextText;
            }
        },

        enhanceDesktopSelect(selectEl) {
            if (!selectEl || selectEl.dataset.dtEnhanced === 'true' || selectEl.multiple) return;
            if (selectEl.closest('#desktopCategoryFilterDropdownContainer')) return; // Do not touch Filter option
            if (!selectEl.closest('#desktop-view-slot')) return; // Desktop only

            selectEl.dataset.dtEnhanced = 'true';
            const wasCompact = selectEl.classList.contains('user-role-dropdown');
            selectEl.classList.add('dt-native-select-hidden');

            const wrap = document.createElement('div');
            wrap.className = 'dt-custom-select-wrap';
            if (wasCompact) {
                wrap.style.flex = '0 0 auto';
                wrap.style.width = 'auto';
                wrap.style.minWidth = '128px';
            } else if (selectEl.style.flex) {
                wrap.style.flex = selectEl.style.flex;
                wrap.style.width = 'auto';
            }

            const trigger = document.createElement('button');
            trigger.type = 'button';
            trigger.className = 'dt-custom-select-trigger';
            trigger.setAttribute('aria-haspopup', 'listbox');
            trigger.setAttribute('aria-expanded', 'false');
            if (wasCompact) {
                trigger.style.minHeight = '32px';
                trigger.style.padding = '4px 10px';
                trigger.style.fontSize = '12.5px';
            }

            const labelSpan = document.createElement('span');
            labelSpan.className = 'dt-custom-select-label';
            const chevronSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            chevronSvg.setAttribute('class', 'dt-custom-select-chevron');
            chevronSvg.setAttribute('width', '13');
            chevronSvg.setAttribute('height', '13');
            chevronSvg.setAttribute('viewBox', '0 0 24 24');
            chevronSvg.setAttribute('fill', 'none');
            chevronSvg.setAttribute('stroke', 'currentColor');
            chevronSvg.setAttribute('stroke-width', '2.4');
            chevronSvg.setAttribute('stroke-linecap', 'round');
            chevronSvg.setAttribute('stroke-linejoin', 'round');
            chevronSvg.innerHTML = '<polyline points="6 9 12 15 18 9"/>';

            trigger.appendChild(labelSpan);
            trigger.appendChild(chevronSvg);
            wrap.appendChild(trigger);

            selectEl.parentNode.insertBefore(wrap, selectEl.nextSibling);

            const menu = document.createElement('div');
            menu.className = 'dt-custom-select-menu';
            menu.setAttribute('role', 'listbox');
            menu._dtTrigger = trigger;
            document.body.appendChild(menu);

            selectEl._dtTrigger = trigger;
            selectEl._dtMenu = menu;
            this.syncDesktopSelectLabel(selectEl);

            const isSearchable =
                selectEl.dataset.searchable === 'true' ||
                selectEl.id === 'desktopMentorSelect' ||
                selectEl.id === 'popupApplyMentor';

            const rebuildOptions = (filterQuery = '') => {
                menu.innerHTML = '';
                let searchInputEl = null;

                if (isSearchable) {
                    const searchWrap = document.createElement('div');
                    searchWrap.className = 'dt-custom-select-search-wrap';
                    searchWrap.addEventListener('click', (ev) => ev.stopPropagation());

                    searchInputEl = document.createElement('input');
                    searchInputEl.type = 'search';
                    searchInputEl.className = 'dt-custom-select-search-input';
                    searchInputEl.placeholder = 'Search mentor...';
                    searchInputEl.value = filterQuery;
                    searchInputEl.addEventListener('click', (ev) => ev.stopPropagation());
                    searchInputEl.addEventListener('input', (ev) => {
                        const q = String(ev.target.value || '').trim().toLowerCase();
                        let visibleCount = 0;
                        menu.querySelectorAll('.dt-custom-select-option').forEach((btn) => {
                            const txt = (btn.textContent || '').toLowerCase();
                            const show = !q || txt.includes(q);
                            btn.style.display = show ? 'flex' : 'none';
                            if (show) visibleCount += 1;
                        });
                        const emptyEl = menu.querySelector('.dt-custom-select-empty');
                        if (emptyEl) {
                            emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
                        }
                    });
                    searchWrap.appendChild(searchInputEl);
                    menu.appendChild(searchWrap);
                }

                const isMentorSelect =
                    selectEl.id === 'desktopMentorSelect' ||
                    selectEl.id === 'popupApplyMentor' ||
                    selectEl.id === 'popupApplyClassTeacher' ||
                    selectEl.id === 'dtEditMentor' ||
                    selectEl.id === 'dtEditClassTeacher';
                const facList = Array.isArray(this.facultyDirectoryList) ? this.facultyDirectoryList : [];

                Array.from(selectEl.options).forEach((opt) => {
                    const item = document.createElement('button');
                    item.type = 'button';
                    item.className = 'dt-custom-select-option' + (opt.value === selectEl.value ? ' is-selected' : '');
                    item.disabled = opt.disabled;

                    const rawVal = String(opt.value || '').trim();
                    const rawText = opt.textContent.trim();
                    const hasPhotoAttr = opt.hasAttribute('data-photo');
                    const showAvatar =
                        (isMentorSelect || hasPhotoAttr) &&
                        rawVal !== '' &&
                        rawVal !== '__custom__' &&
                        rawVal.toLowerCase() !== 'no mentor selected' &&
                        !rawText.toLowerCase().startsWith('select ');

                    if (showAvatar) {
                        const valLower = rawVal.toLowerCase();
                        const matchedFac = facList.find((f) => String(f.full_name || '').trim().toLowerCase() === valLower);
                        const photoSrc = opt.getAttribute('data-photo') || matchedFac?.photo_data || '';
                        const displayName = opt.getAttribute('data-name') || rawText.split('•')[0].trim() || rawVal;
                        const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'FC';

                        item.style.justifyContent = 'flex-start';
                        item.style.gap = '9px';

                        const avatarSpan = document.createElement('span');
                        avatarSpan.style.cssText = 'width:26px;height:26px;min-width:26px;border-radius:50%;overflow:hidden;background:#FDF2F2;border:1px solid #FECACA;color:#7B1113;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;flex-shrink:0;';
                        if (photoSrc) {
                            const img = document.createElement('img');
                            img.src = photoSrc;
                            img.alt = displayName;
                            img.style.cssText = 'width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block;';
                            avatarSpan.appendChild(img);
                        } else {
                            avatarSpan.textContent = initials;
                        }
                        item.appendChild(avatarSpan);

                        const textSpan = document.createElement('span');
                        textSpan.textContent = rawText;
                        textSpan.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
                        item.appendChild(textSpan);
                    } else {
                        item.textContent = rawText;
                    }

                    item.addEventListener('click', (ev) => {
                        ev.stopPropagation();
                        ev.preventDefault();
                        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
                        nativeSetter.call(selectEl, opt.value);
                        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
                        this.syncDesktopSelectLabel(selectEl);
                        setTimeout(() => this.syncDesktopSelectLabel(selectEl), 0);
                        this.closeAllDesktopSelects();
                    });
                    menu.appendChild(item);
                });

                if (isSearchable) {
                    const emptyEl = document.createElement('div');
                    emptyEl.className = 'dt-custom-select-empty';
                    emptyEl.textContent = 'No matching mentor found';
                    emptyEl.style.display = selectEl.options.length === 0 ? 'block' : 'none';
                    menu.appendChild(emptyEl);
                    setTimeout(() => searchInputEl?.focus(), 0);
                }
            };

            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                if (selectEl.disabled) return;
                const isOpen = menu.classList.contains('is-open');
                if (isOpen) {
                    this.closeAllDesktopSelects();
                    return;
                }
                this.closeAllDesktopSelects(menu);
                rebuildOptions();
                const rect = trigger.getBoundingClientRect();
                menu.style.minWidth = `${Math.max(rect.width, 140)}px`;
                menu.classList.add('is-open');
                trigger.classList.add('is-open');
                trigger.setAttribute('aria-expanded', 'true');

                const menuRect = menu.getBoundingClientRect();
                let topPos = rect.bottom + 4;
                if (topPos + menuRect.height > window.innerHeight - 12) {
                    topPos = Math.max(12, rect.top - menuRect.height - 4);
                }
                const leftPos = Math.max(12, Math.min(window.innerWidth - menuRect.width - 12, rect.left));
                menu.style.top = `${topPos}px`;
                menu.style.left = `${leftPos}px`;
            });

            const nativeValueDesc = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value');
            if (nativeValueDesc && nativeValueDesc.get && nativeValueDesc.set) {
                Object.defineProperty(selectEl, 'value', {
                    configurable: true,
                    get: () => nativeValueDesc.get.call(selectEl),
                    set: (v) => {
                        nativeValueDesc.set.call(selectEl, v);
                        this.syncDesktopSelectLabel(selectEl);
                    }
                });
            }

            selectEl.addEventListener('change', () => this.syncDesktopSelectLabel(selectEl));
        },

        initDesktopSelectDropdowns() {
            const slot = document.getElementById('desktop-view-slot');
            if (!slot) return;

            document.querySelectorAll('.dt-custom-select-menu').forEach((menu) => {
                if (!menu._dtTrigger || !menu._dtTrigger.isConnected) {
                    menu.remove();
                }
            });

            this._isEnhancingSelects = true;
            try {
                slot.querySelectorAll('select:not([data-dt-enhanced="true"])').forEach((sel) => this.enhanceDesktopSelect(sel));
            } finally {
                this._isEnhancingSelects = false;
            }

            if (this._selectObservedSlot !== slot) {
                if (this._selectObserver) {
                    this._selectObserver.disconnect();
                }
                this._selectObservedSlot = slot;
                this._selectObserver = new MutationObserver((mutations) => {
                    if (this._isEnhancingSelects) return;
                    let hasNewSelect = false;
                    for (const mut of mutations) {
                        for (const node of mut.addedNodes) {
                            if (
                                node.nodeType === 1 &&
                                (node.tagName === 'SELECT' ||
                                    (typeof node.querySelector === 'function' &&
                                        node.querySelector('select:not([data-dt-enhanced="true"])')))
                            ) {
                                hasNewSelect = true;
                                break;
                            }
                        }
                        if (hasNewSelect) break;
                    }
                    if (!hasNewSelect) return;

                    this._isEnhancingSelects = true;
                    try {
                        const currentSlot = document.getElementById('desktop-view-slot');
                        if (!currentSlot) return;
                        currentSlot.querySelectorAll('select:not([data-dt-enhanced="true"])').forEach((sel) => {
                            this.enhanceDesktopSelect(sel);
                        });
                    } finally {
                        this._isEnhancingSelects = false;
                    }
                });
                this._selectObserver.observe(slot, { childList: true, subtree: true });
            }
        },

        async refreshMentorDropdowns(preferredAssignMentor = '') {
            try {
                let mentors = [];
                if (this._cachedMentors && Array.isArray(this._cachedMentors.list) && (Date.now() - this._cachedMentors.fetchedAt) < 120000) {
                    mentors = this._cachedMentors.list;
                } else {
                    const res = await fetch('/api/mentors');
                    const data = await res.json();
                    if (!data?.success || !Array.isArray(data.mentors)) return;
                    mentors = data.mentors;
                    this._cachedMentors = { list: mentors, fetchedAt: Date.now() };
                }

                const appendMentorOpt = (sel, m) => {
                    const opt = document.createElement('option');
                    opt.value = m.name;
                    opt.textContent = m.label || m.name;
                    opt.setAttribute('data-name', m.name);
                    opt.setAttribute('data-photo', m.photo_data || '');
                    opt.setAttribute('data-sub', [m.designation, m.department || m.specialization].filter(Boolean).join(' • '));
                    sel.appendChild(opt);
                };

                const assignSel = document.getElementById('desktopMentorSelect');
                if (assignSel) {
                    const desired = preferredAssignMentor || assignSel.value || '';
                    assignSel.innerHTML = '';
                    const placeholderOpt = document.createElement('option');
                    placeholderOpt.value = '';
                    placeholderOpt.textContent = mentors.length === 0 ? 'No faculty registered yet' : 'Select a faculty mentor...';
                    assignSel.appendChild(placeholderOpt);
                    mentors.forEach((m) => appendMentorOpt(assignSel, m));
                    if (desired) {
                        const matched = Array.from(assignSel.options).find(
                            (o) => o.value && (o.value.toLowerCase() === desired.toLowerCase() || o.value.toLowerCase().includes(desired.toLowerCase()))
                        );
                        if (matched) {
                            assignSel.value = matched.value;
                        }
                    }
                    this.syncDesktopSelectLabel(assignSel);
                }

                const applySel = document.getElementById('popupApplyMentor');
                if (applySel) {
                    const currentVal = applySel.value || '';
                    applySel.innerHTML = '';
                    const noneOpt = document.createElement('option');
                    noneOpt.value = '';
                    noneOpt.textContent = 'No Mentor Selected';
                    applySel.appendChild(noneOpt);
                    mentors.forEach((m) => appendMentorOpt(applySel, m));
                    if (currentVal && Array.from(applySel.options).some((o) => o.value === currentVal)) {
                        applySel.value = currentVal;
                    }
                    this.syncDesktopSelectLabel(applySel);
                }

                const ctSel = document.getElementById('popupApplyClassTeacher');
                if (ctSel) {
                    const currentCt = ctSel.value || '';
                    ctSel.innerHTML = '';
                    const noneCt = document.createElement('option');
                    noneCt.value = '';
                    noneCt.textContent = 'No Class Teacher Selected';
                    ctSel.appendChild(noneCt);
                    mentors.forEach((m) => appendMentorOpt(ctSel, m));
                    if (currentCt && Array.from(ctSel.options).some((o) => o.value === currentCt)) {
                        ctSel.value = currentCt;
                    }
                    this.syncDesktopSelectLabel(ctSel);
                }
            } catch (err) {
                console.error('Failed to refresh desktop mentors:', err);
            }
        }
    };

    if (!window.__dtResizeBound) {
        window.__dtResizeBound = true;
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 1024 && !window.DesktopApp?._docListenersBound) {
                window.DesktopApp?.init();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => window.DesktopApp.init());
    } else {
        window.DesktopApp.init();
    }
})();

