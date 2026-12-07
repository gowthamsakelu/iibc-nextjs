/**
 * Admin-to-Admin Project Discussion Chat & Voice Notes System
 * Allows administrators to collaborate directly on specific incubation projects.
 */

(function () {
    'use strict';

    let chatMeta = null;
    let selectedPeerId = null;
    let selectedProjectId = 81;
    let currentUserId = null;
    let isSuperAdminMode = false;
    let selectedGroupKey = 'admin_staff';
    let isAnnouncementMode = false;
    let peerSearchQuery = '';
    let pollInterval = null;
    let mediaRecorder = null;
    let audioChunks = [];
    let recordStartTime = null;
    let recordTimerInterval = null;
    let currentPlayingAudio = null;
    let currentPlayingBtn = null;

    /**
     * Open the Admin Chat Sheet
     */
    window.openAdminChatSheet = async function (preselectedProjId) {
        if (preselectedProjId) {
            selectedProjectId = parseInt(preselectedProjId, 10);
        }

        const el = document.getElementById('adminChatSheet');
        const inDesktopOverlay = Boolean(el && el.closest('#desktopChatModalOverlay'));
        if (inDesktopOverlay) {
            if (el) {
                el.style.transform = '';
                el.classList.add('active');
            }
        } else if (typeof SheetManager !== 'undefined') {
            SheetManager.open('adminChatSheet');
        } else if (el) {
            el.classList.add('active');
        }

        await initAdminChat();
    };

    /**
     * Close the Admin Chat Sheet
     */
    window.closeAdminChatSheet = function () {
        const el = document.getElementById('adminChatSheet');
        const inDesktopOverlay = Boolean(el && el.closest('#desktopChatModalOverlay'));
        if (inDesktopOverlay) {
            if (el) el.classList.remove('active');
        } else if (typeof SheetManager !== 'undefined') {
            SheetManager.close('adminChatSheet');
        } else if (el) {
            el.classList.remove('active');
        }
        cancelAdminChatVoiceRecording();
        stopCurrentAudioPlayback();
    };

    const GROUP_LABELS = {
        admin_staff: 'Admin and Staff',
        faculty: 'Faculty',
        council: 'Council',
        students: 'Students',
    };

    const CHANNEL_META = [
        { key: 'admin_staff', title: 'Admin and Staff — Announcements', sub: 'Broadcast to Admin, Staff & Core Cells' },
        { key: 'faculty', title: 'Faculty — Announcements', sub: 'Broadcast to Faculty & Mentors' },
        { key: 'council', title: 'Council — Announcements', sub: 'Broadcast to Council & Student Heads' },
        { key: 'students', title: 'Students — Announcements', sub: 'Broadcast to All Students' },
    ];

    let saActiveMainTab = 'announcement'; // 'announcement' | 'chat'

    function ensureChatNodesInHost(inSplitChat) {
        const sheet = document.getElementById('adminChatSheet');
        const host = document.getElementById('saChatRightHost');
        const topicBanner = document.getElementById('adminChatTopicBanner');
        const msgContainer = document.getElementById('adminChatMessagesContainer');
        const composerBar = document.getElementById('adminChatComposerBar');
        if (!sheet || !host || !topicBanner || !msgContainer || !composerBar) return;

        if (inSplitChat) {
            if (topicBanner.parentNode !== host) {
                host.appendChild(topicBanner);
                host.appendChild(msgContainer);
                host.appendChild(composerBar);
            }
        } else if (topicBanner.parentNode !== sheet) {
            sheet.appendChild(topicBanner);
            sheet.appendChild(msgContainer);
            sheet.appendChild(composerBar);
        }
    }

    function syncSuperAdminViewMode() {
        const sheet = document.getElementById('adminChatSheet');
        const topHeader = document.getElementById('saTopModeHeader');
        const splitWs = document.getElementById('saSplitWorkspace');
        const stdHeader = document.getElementById('standardAdminChatHeader');
        const tabBtnChat = document.getElementById('saTabBtnChat');
        const tabBtnAnn = document.getElementById('saTabBtnAnnouncement');
        const annRight = document.getElementById('saAnnouncementRightView');
        const chatHost = document.getElementById('saChatRightHost');
        const chatEmpty = document.getElementById('saChatEmptyPrompt');
        const chatFilters = document.getElementById('saSidebarChatFilters');
        const sidebarHeading = document.getElementById('saSidebarHeading');
        const topicBanner = document.getElementById('adminChatTopicBanner');
        const msgContainer = document.getElementById('adminChatMessagesContainer');
        const composerBar = document.getElementById('adminChatComposerBar');

        if (!isSuperAdminMode) {
            ensureChatNodesInHost(false);
            if (sheet) sheet.classList.remove('sa-split-active', 'sa-in-announcement', 'sa-chat-no-peer', 'sa-announcement-mode-active');
            const bannerProjSel = document.getElementById('saBannerProjectSelect');
            if (bannerProjSel) bannerProjSel.style.display = 'none';
            if (topHeader) topHeader.style.display = 'none';
            if (splitWs) splitWs.style.display = 'none';
            if (stdHeader) stdHeader.style.display = 'block';
            if (topicBanner) topicBanner.style.display = 'flex';
            if (msgContainer) msgContainer.style.display = 'block';
            if (composerBar) composerBar.style.display = 'block';
            return;
        }

        if (sheet) {
            sheet.classList.add('sa-split-active');
            sheet.classList.remove('sa-announcement-mode-active');
        }
        if (topHeader) topHeader.style.display = 'flex';
        if (splitWs) splitWs.style.display = 'flex';
        if (stdHeader) stdHeader.style.display = 'none';

        if (tabBtnChat) tabBtnChat.classList.toggle('is-active', saActiveMainTab === 'chat');
        if (tabBtnAnn) tabBtnAnn.classList.toggle('is-active', saActiveMainTab === 'announcement');

        if (saActiveMainTab === 'announcement') {
            ensureChatNodesInHost(false);
            if (sheet) {
                sheet.classList.add('sa-in-announcement');
                sheet.classList.remove('sa-chat-no-peer');
            }
            if (annRight) annRight.style.display = 'flex';
            if (chatHost) chatHost.style.display = 'none';
            if (chatFilters) chatFilters.style.display = 'none';
            if (topicBanner) topicBanner.style.display = 'none';
            if (msgContainer) msgContainer.style.display = 'none';
            if (composerBar) composerBar.style.display = 'none';
            if (sidebarHeading) {
                sidebarHeading.innerHTML = `
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7A1C1C" stroke-width="2.1">
                        <path d="M3 11l18-5v12L3 14v-3z"></path>
                        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>
                    </svg>
                    <span>Announcement Channels (${CHANNEL_META.length})</span>
                `;
            }
            const ch = CHANNEL_META.find(c => c.key === selectedGroupKey) || CHANNEL_META[0];
            const peers = (chatMeta && chatMeta.groups && chatMeta.groups[ch.key]) ? chatMeta.groups[ch.key] : [];
            const titleEl = document.getElementById('saChannelHeaderTitle');
            const subEl = document.getElementById('saChannelHeaderSub');
            const badgeEl = document.getElementById('saChannelMemberBadge');
            if (titleEl) titleEl.textContent = ch.title;
            if (subEl) subEl.textContent = ch.sub;
            if (badgeEl) badgeEl.textContent = `${peers.length} Members`;
            renderSaSidebarChannels();
        } else {
            ensureChatNodesInHost(true);
            if (sheet) sheet.classList.remove('sa-in-announcement');
            if (annRight) annRight.style.display = 'none';
            if (chatHost) chatHost.style.display = 'flex';
            if (chatFilters) chatFilters.style.display = 'none';
            const chatPeers = (chatMeta && chatMeta.groups && chatMeta.groups.admin_staff) ? chatMeta.groups.admin_staff : (chatMeta?.admins || []);
            if (sidebarHeading) {
                sidebarHeading.innerHTML = `
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7A1C1C" stroke-width="2.1">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span>Direct Chats (${chatPeers.length})</span>
                `;
            }
            const hasPeer = selectedPeerId !== null && !Number.isNaN(Number(selectedPeerId));
            if (sheet) sheet.classList.toggle('sa-chat-no-peer', !hasPeer);
            if (chatEmpty) chatEmpty.style.display = hasPeer ? 'none' : 'flex';
            if (topicBanner) topicBanner.style.display = hasPeer ? 'flex' : 'none';
            if (msgContainer) msgContainer.style.display = hasPeer ? 'block' : 'none';
            if (composerBar) composerBar.style.display = hasPeer ? 'block' : 'none';
            const bannerProjSel = document.getElementById('saBannerProjectSelect');
            if (bannerProjSel) bannerProjSel.style.display = hasPeer ? 'inline-block' : 'none';
            renderAdminPeers(chatPeers, currentUserId);
            updateTopicBanner();
        }
    }

    function renderSaSidebarChannels() {
        const listEl = document.getElementById('saSidebarList');
        if (!listEl) return;
        listEl.innerHTML = CHANNEL_META.map(ch => {
            const active = ch.key === selectedGroupKey;
            return `
                <button type="button" class="sa-sidebar-item ${active ? 'is-active' : ''}" onclick="selectSuperAdminChannel('${ch.key}')">
                    <span class="sa-item-icon">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                    </span>
                    <span class="sa-item-label">${escapeHtml(ch.title)}</span>
                    <span class="sa-item-chevron">&rsaquo;</span>
                </button>
            `;
        }).join('');
    }

    window.switchSuperAdminMainTab = async function (tabName) {
        saActiveMainTab = tabName === 'chat' ? 'chat' : 'announcement';
        isAnnouncementMode = saActiveMainTab === 'announcement';
        stopCurrentAudioPlayback();
        syncSuperAdminViewMode();
        if (saActiveMainTab === 'announcement') {
            await loadSuperAdminAnnouncements();
        } else if (selectedPeerId !== null) {
            await loadAdminChatMessages();
        }
    };

    window.selectSuperAdminChannel = async function (groupKey) {
        selectedGroupKey = groupKey || 'admin_staff';
        const groupSelect = document.getElementById('adminChatGroupSelect');
        if (groupSelect) groupSelect.value = selectedGroupKey;
        syncSuperAdminViewMode();
        await loadSuperAdminAnnouncements();
    };

    async function loadSuperAdminAnnouncements() {
        const feed = document.getElementById('saAnnouncementFeed');
        if (!feed) return;
        feed.innerHTML = '<div style="text-align:center;padding:24px;color:#64748B;font-size:12.5px;">Loading announcements...</div>';
        try {
            const res = await fetch(`/api/announcements?target_group=${encodeURIComponent(selectedGroupKey)}`);
            const data = await res.json();
            const list = Array.isArray(data.announcements) ? data.announcements : [];
            if (list.length === 0) {
                feed.innerHTML = `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:24px;text-align:center;color:#64748B;font-size:12.5px;">No announcements yet for ${escapeHtml(GROUP_LABELS[selectedGroupKey] || 'this group')}.</div>`;
                return;
            }
            const todayLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            let html = `<div style="display:flex;justify-content:center;margin:2px 0 6px;"><span style="background:#F1F5F9;color:#475569;font-size:11px;font-weight:600;padding:3px 11px;border-radius:999px;">Today, ${escapeHtml(todayLabel)}</span></div>`;
            html += list.map((item, idx) => {
                const timeStr = item.created_at ? new Date(item.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Just now';
                const cardBg = idx % 2 === 0 ? '#FDF8F4' : '#FDF2F2';
                return `
                    <div style="background:${cardBg};border:1px solid #F3E8E2;border-radius:12px;padding:12px 14px;display:flex;align-items:flex-start;gap:11px;">
                        <span style="width:32px;height:32px;border-radius:9px;background:#FFFFFF;border:1px solid #FECACA;color:#7A1C1C;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
                                <path d="M3 11l18-5v12L3 14v-3z"></path>
                                <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>
                            </svg>
                        </span>
                        <div style="flex:1;min-width:0;">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px;">
                                <strong style="font-size:13.5px;color:#7A1C1C;">${escapeHtml(item.title)}</strong>
                                ${item.is_important ? `<span style="display:inline-flex;align-items:center;gap:4px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:999px;padding:1px 7px;font-size:10px;font-weight:700;white-space:nowrap;">! Important</span>` : ''}
                            </div>
                            <p style="margin:0;font-size:12.5px;line-height:1.5;color:#1E293B;white-space:pre-wrap;">${escapeHtml(item.message)}</p>
                        </div>
                        <span style="font-size:11px;color:#64748B;white-space:nowrap;align-self:flex-end;">${escapeHtml(timeStr)}</span>
                    </div>
                `;
            }).join('');
            feed.innerHTML = html;
        } catch {
            feed.innerHTML = '<div style="text-align:center;padding:16px;color:#B91C1C;font-size:12.5px;">Could not load announcements.</div>';
        }
    }

    window.handleSuperAdminPeerSearch = function (queryStr) {
        peerSearchQuery = String(queryStr || '').trim().toLowerCase();
        const peers = (chatMeta && chatMeta.groups && chatMeta.groups[selectedGroupKey]) ? chatMeta.groups[selectedGroupKey] : (chatMeta?.admins || []);
        renderAdminPeers(peers, currentUserId);
    };

    window.handleSuperAdminGroupChange = async function (groupKey) {
        selectedGroupKey = groupKey || 'admin_staff';
        selectedPeerId = null;
        isAnnouncementMode = true;
        peerSearchQuery = '';
        const searchInp = document.getElementById('saPeerSearchInput');
        if (searchInp) searchInp.value = '';
        stopCurrentAudioPlayback();
        const peers = (chatMeta && chatMeta.groups && chatMeta.groups[selectedGroupKey]) ? chatMeta.groups[selectedGroupKey] : [];
        renderAdminPeers(peers, currentUserId);
        syncSuperAdminViewMode();
        await loadSuperAdminAnnouncements();
    };

    window.exitSuperAdminPersonalChat = async function () {
        selectedPeerId = null;
        isAnnouncementMode = true;
        stopCurrentAudioPlayback();
        document.querySelectorAll('.admin-peer-pill').forEach(pill => pill.classList.remove('is-active'));
        syncSuperAdminViewMode();
        await loadSuperAdminAnnouncements();
    };

    window.submitSuperAdminAnnouncement = async function () {
        const titleEl = document.getElementById('saAnnounceTitleInput');
        const bodyEl = document.getElementById('saAnnounceBodyInput');
        const impEl = document.getElementById('saAnnounceImportantCheck');
        const fbEl = document.getElementById('saAnnounceFeedback');
        const btnEl = document.getElementById('saAnnounceSubmitBtn');

        const title = titleEl ? titleEl.value.trim() : '';
        const message = bodyEl ? bodyEl.value.trim() : '';
        const isImportant = impEl ? Boolean(impEl.checked) : true;
        if (!title || !message) {
            if (fbEl) {
                fbEl.style.display = 'block';
                fbEl.style.background = '#FEF2F2';
                fbEl.style.color = '#B91C1C';
                fbEl.textContent = 'Please enter both headline and announcement message.';
            }
            return;
        }
        if (btnEl) btnEl.disabled = true;
        try {
            const res = await fetch('/api/announcements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    message,
                    is_important: isImportant,
                    is_confidential: true,
                    target_group: selectedGroupKey,
                    publish_now: true,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                if (titleEl) titleEl.value = '';
                if (bodyEl) bodyEl.value = '';
                if (fbEl) {
                    fbEl.style.display = 'block';
                    fbEl.style.background = '#ECFDF5';
                    fbEl.style.color = '#047857';
                    fbEl.textContent = `Announcement published to ${GROUP_LABELS[selectedGroupKey] || 'group'}.`;
                }
                await loadSuperAdminAnnouncements();
            } else if (fbEl) {
                fbEl.style.display = 'block';
                fbEl.style.background = '#FEF2F2';
                fbEl.style.color = '#B91C1C';
                fbEl.textContent = data.error || 'Failed to publish announcement.';
            }
        } catch {
            if (fbEl) {
                fbEl.style.display = 'block';
                fbEl.style.background = '#FEF2F2';
                fbEl.style.color = '#B91C1C';
                fbEl.textContent = 'Network error publishing announcement.';
            }
        } finally {
            if (btnEl) btnEl.disabled = false;
        }
    };

    /**
     * Initialize chat metadata & load thread
     */
    async function initAdminChat() {
        try {
            const res = await fetch('/api/admin-chat/meta');
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                chatMeta = data;
                currentUserId = data.current_user ? data.current_user.id : 23;
                isSuperAdminMode = Boolean(data.is_super_admin);

                if (isSuperAdminMode) {
                    selectedGroupKey = 'admin_staff';
                    selectedPeerId = null;
                    isAnnouncementMode = true;
                    const groupSelect = document.getElementById('adminChatGroupSelect');
                    if (groupSelect) groupSelect.value = selectedGroupKey;
                    const peers = (data.groups && data.groups[selectedGroupKey]) ? data.groups[selectedGroupKey] : data.admins;
                    renderAdminPeers(peers, currentUserId);
                    renderProjectsDropdown(data.projects, selectedProjectId);
                    syncSuperAdminViewMode();
                    await loadSuperAdminAnnouncements();
                } else {
                    isAnnouncementMode = false;
                    // 1. Render Admin Colleague selection pills
                    renderAdminPeers(data.admins, currentUserId);

                    // 2. Render Project dropdown options
                    renderProjectsDropdown(data.projects, selectedProjectId);
                    syncSuperAdminViewMode();

                    // 3. Load initial discussion messages
                    await loadAdminChatMessages();
                }
            }
        } catch (err) {
            console.error('Failed to load admin chat meta:', err);
        }
    }

    /**
     * Render Admin peer pills (colleagues you can chat with)
     */
    function renderAdminPeers(admins, myId) {
        const container = document.getElementById('adminPeerPillsContainer');
        if (!container) return;

        // Keep restricted leadership & core department directory intact
        let peerAdmins = Array.isArray(admins) ? admins : [];
        if (peerSearchQuery) {
            peerAdmins = peerAdmins.filter(a => {
                const hay = `${a.name || ''} ${a.role || ''} ${a.designation || ''}`.toLowerCase();
                return hay.includes(peerSearchQuery);
            });
        }

        // In Super Admin default Announcement Mode, no peer is pre-selected until clicked
        if (!isSuperAdminMode) {
            if (!selectedPeerId || !peerAdmins.some(a => parseInt(a.id, 10) === parseInt(selectedPeerId, 10))) {
                selectedPeerId = peerAdmins[0] ? peerAdmins[0].id : -101;
            }
        }

        // In Super Admin Chat tab, render vertical sidebar list inside #saSidebarList
        if (isSuperAdminMode && saActiveMainTab === 'chat') {
            const listEl = document.getElementById('saSidebarList');
            if (!listEl) return;
            if (peerAdmins.length === 0) {
                listEl.innerHTML = '<div style="font-size:12px;color:#64748B;padding:12px;text-align:center;">No members found.</div>';
                return;
            }
            listEl.innerHTML = peerAdmins.map(admin => {
                const isSelected = selectedPeerId !== null && parseInt(admin.id, 10) === parseInt(selectedPeerId, 10);
                const initials = admin.initials || (admin.name ? admin.name.substring(0, 2).toUpperCase() : 'AD');
                const isSuper = Boolean(admin.is_super_admin || admin.ring_color === 'gold' || String(admin.name || '').toLowerCase().includes('sunil rane'));
                return `
                    <button type="button" class="sa-sidebar-item sa-member-card ${isSelected ? 'is-active' : ''}" data-peer-id="${admin.id}" onclick="selectAdminPeer(${admin.id})">
                        <span class="peer-avatar-wrap ${isSuper ? 'is-super-admin-gold' : ''}" style="width:36px;height:36px;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;">
                            ${admin.avatar_img
                                ? `<img src="${admin.avatar_img}" alt="${escapeHtml(admin.name)}" class="peer-avatar-img">`
                                : `<div class="peer-avatar-initials avatar-${admin.avatar_color || 'blue'}" style="display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#FFFFFF;">${initials}</div>`}
                        </span>
                        <span style="flex:1;min-width:0;text-align:left;">
                            <span style="display:block;font-size:13px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(admin.name)}</span>
                            <span style="display:block;font-size:11px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(admin.designation || admin.role || '')}</span>
                        </span>
                        <span class="sa-item-chevron">&rsaquo;</span>
                    </button>
                `;
            }).join('');
            return;
        }

        if (peerAdmins.length === 0) {
            container.innerHTML = '<div style="font-size:12px;color:#64748B;padding:6px 4px;">No profiles found in this group.</div>';
            return;
        }

        let html = '';
        peerAdmins.forEach(admin => {
            const isSelected = selectedPeerId !== null && parseInt(admin.id, 10) === parseInt(selectedPeerId, 10);
            const initials = admin.initials || (admin.name ? admin.name.substring(0, 2).toUpperCase() : 'AD');
            const isSuper = Boolean(admin.is_super_admin || admin.ring_color === 'gold' || String(admin.name || '').toLowerCase().includes('sunil rane'));

            html += `
                <div class="admin-peer-pill admin-peer-item ${isSelected ? 'is-active' : ''} ${isSuper ? 'is-super-admin-item' : ''}" 
                     data-peer-id="${admin.id}" 
                     onclick="selectAdminPeer(${admin.id})"
                     title="${escapeHtml(admin.name)}${admin.designation ? ' • ' + escapeHtml(admin.designation) : ''}">
                    <div class="peer-avatar-wrap ${isSuper ? 'is-super-admin-gold' : ''}">
                        ${admin.avatar_img 
                            ? `<img src="${admin.avatar_img}" alt="${escapeHtml(admin.name)}" class="peer-avatar-img">` 
                            : `<div class="peer-avatar-initials avatar-${admin.avatar_color || 'blue'}">${initials}</div>`}
                        <span class="peer-status-dot"></span>
                    </div>
                    <span class="peer-name">${escapeHtml(admin.name)}</span>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    /**
     * Switch selected admin peer (opens Personal Chat in Super Admin mode)
     */
    window.selectAdminPeer = async function (peerId) {
        selectedPeerId = parseInt(peerId, 10);

        if (isSuperAdminMode) {
            isAnnouncementMode = false;
            syncSuperAdminViewMode();
        }

        // Update pill active classes
        document.querySelectorAll('.admin-peer-pill').forEach(pill => {
            const id = parseInt(pill.getAttribute('data-peer-id'), 10);
            pill.classList.toggle('is-active', id === selectedPeerId);
        });

        stopCurrentAudioPlayback();
        await loadAdminChatMessages();
    };

    /**
     * Render projects in the select dropdown
     */
    function renderProjectsDropdown(projects, currentProjId) {
        const select = document.getElementById('adminChatProjectSelect');
        if (!select) return;

        // Check if currentProjId exists in list, else default to first
        const exists = projects.some(p => parseInt(p.id, 10) === parseInt(currentProjId, 10));
        if (!exists && projects.length > 0) {
            selectedProjectId = projects[0].id;
        }

        let html = '';
        projects.forEach(p => {
            const isSel = parseInt(p.id, 10) === parseInt(selectedProjectId, 10);
            const dept = p.department ? ` • ${p.department}` : '';
            html += `<option value="${p.id}" ${isSel ? 'selected' : ''}>${escapeHtml(p.title)}${dept} (${p.stage})</option>`;
        });

        if (select) select.innerHTML = html;
        const bannerProjSel = document.getElementById('saBannerProjectSelect');
        if (bannerProjSel) bannerProjSel.innerHTML = html;
        updateTopicBanner();
    }

    /**
     * Handle project selection change
     */
    window.handleAdminChatProjectChange = async function (projId) {
        selectedProjectId = parseInt(projId, 10);
        const select = document.getElementById('adminChatProjectSelect');
        const bannerProjSel = document.getElementById('saBannerProjectSelect');
        if (select) select.value = String(selectedProjectId);
        if (bannerProjSel) bannerProjSel.value = String(selectedProjectId);
        updateTopicBanner();
        stopCurrentAudioPlayback();
        await loadAdminChatMessages();
    };

    /**
     * Update topic banner at top of chat
     */
    function updateTopicBanner() {
        if (!chatMeta || !chatMeta.projects) return;
        const p = chatMeta.projects.find(x => parseInt(x.id, 10) === parseInt(selectedProjectId, 10));
        const titleEl = document.getElementById('adminChatTopicTitle');
        const prefixEl = document.getElementById('adminChatTopicPrefix');
        const dotEl = document.getElementById('adminChatTopicDot');
        const avatarWrap = document.getElementById('saChatHeaderAvatarWrap');
        const avatarInner = document.getElementById('saChatHeaderAvatarInner');
        const onlineText = document.getElementById('saChatHeaderOnlineText');
        const stageEl = document.getElementById('adminChatTopicStage');

        if (isSuperAdminMode && saActiveMainTab === 'chat') {
            const allPeers = (chatMeta.groups && chatMeta.groups.admin_staff) ? chatMeta.groups.admin_staff : (chatMeta.admins || []);
            const peer = allPeers.find(a => parseInt(a.id, 10) === parseInt(selectedPeerId, 10));
            if (prefixEl) prefixEl.style.display = 'none';
            if (dotEl) dotEl.style.display = 'none';
            if (onlineText) onlineText.style.display = peer ? 'block' : 'none';
            if (avatarWrap) avatarWrap.style.display = peer ? 'block' : 'none';
            if (peer && avatarInner) {
                const isSuper = Boolean(peer.is_super_admin || peer.ring_color === 'gold' || String(peer.name || '').toLowerCase().includes('sunil rane'));
                avatarInner.style.border = isSuper ? '2px solid #D4AF37' : 'none';
                if (peer.avatar_img) {
                    avatarInner.innerHTML = `<img src="${peer.avatar_img}" alt="${escapeHtml(peer.name)}" style="width:100%;height:100%;object-fit:cover;display:block;">`;
                } else {
                    const initials = peer.initials || (peer.name ? peer.name.substring(0, 2).toUpperCase() : 'AD');
                    avatarInner.textContent = initials;
                }
            }
            if (titleEl) {
                titleEl.textContent = peer ? peer.name : (p ? p.title : 'Select Member');
            }
        } else {
            if (prefixEl) { prefixEl.style.display = 'inline'; prefixEl.textContent = 'PROJECT:'; }
            if (dotEl) dotEl.style.display = 'inline-block';
            if (onlineText) onlineText.style.display = 'none';
            if (avatarWrap) avatarWrap.style.display = 'none';
            if (titleEl && p) titleEl.textContent = p.title;
        }

        if (p && stageEl) {
            if (isSuperAdminMode && saActiveMainTab === 'chat') {
                stageEl.style.display = 'none';
            } else {
                stageEl.style.display = 'inline-flex';
                stageEl.textContent = p.stage;
                stageEl.className = `topic-stage-pill stage-${(p.stage || '').toLowerCase().replace(/[\s-]/g, '')}`;
            }
        }
    }

    /**
     * Load messages for selected (project, peer)
     */
    async function loadAdminChatMessages() {
        const loading = document.getElementById('adminChatLoadingState');
        const body = document.getElementById('adminChatThreadBody');
        const container = document.getElementById('adminChatMessagesContainer');

        if (loading && (!body.children || body.children.length === 0)) {
            loading.style.display = 'block';
        }

        try {
            const url = `/api/admin-chat/messages?project_id=${selectedProjectId}&peer_id=${selectedPeerId}`;
            const res = await fetch(url);
            const data = await res.json();

            if (loading) loading.style.display = 'none';

            if (data.success) {
                renderMessages(data.messages);
                // Scroll to latest message
                if (container) {
                    setTimeout(() => {
                        container.scrollTop = container.scrollHeight;
                    }, 50);
                }
            }
        } catch (err) {
            console.error('Error fetching chat messages:', err);
            if (loading) loading.style.display = 'none';
        }
    }

    /**
     * Render message bubbles into the thread body
     */
    function renderMessages(messages) {
        const body = document.getElementById('adminChatThreadBody');
        if (!body) return;

        if (!messages || messages.length === 0) {
            const peer = chatMeta && chatMeta.admins ? chatMeta.admins.find(a => parseInt(a.id, 10) === parseInt(selectedPeerId, 10)) : null;
            const peerName = peer ? peer.name : 'Colleague';
            body.innerHTML = `
                <div class="chat-empty-thread">
                    <div class="empty-icon-wrap">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7B1113" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    </div>
                    <h4>No messages yet on this project</h4>
                    <p>Start discussion with <strong>${escapeHtml(peerName)}</strong> regarding this startup. You can send text or record an audio note below.</p>
                </div>
            `;
            return;
        }

        let html = '';
        messages.forEach(m => {
            const isMine = !!m.is_mine;
            const timeStr = m.time_str || 'Now';

            html += `
                <div class="chat-message-row ${isMine ? 'is-outgoing' : 'is-incoming'}">
                    ${!isMine ? `
                        <div class="chat-msg-avatar" title="${escapeHtml(m.sender_name)}">
                            ${escapeHtml((m.sender_name || 'AD').substring(0, 2).toUpperCase())}
                        </div>
                    ` : ''}

                    <div class="chat-bubble ${isMine ? 'bubble-outgoing' : 'bubble-incoming'}">
                        ${!isMine ? `<div class="chat-sender-label">${escapeHtml(m.sender_name)}</div>` : ''}

                        ${m.audio_url ? renderAudioPlayer(m) : ''}

                        ${m.message ? `<div class="chat-msg-text">${escapeHtml(m.message)}</div>` : ''}

                        <div class="chat-msg-meta">
                            <span class="chat-msg-time">${timeStr}</span>
                            ${isMine ? `
                                <span class="chat-check-icon">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                </span>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        });

        body.innerHTML = html;
    }

    /**
     * Render inline audio player badge inside bubble
     */
    function renderAudioPlayer(msg) {
        const durSec = msg.audio_duration || 0;
        const durStr = durSec > 0 ? `0:${durSec < 10 ? '0' : ''}${durSec}` : 'Voice Note';

        return `
            <div class="chat-audio-player" data-audio-src="${escapeHtml(msg.audio_url)}">
                <button type="button" class="btn-audio-play" onclick="togglePlayVoiceNote('${escapeHtml(msg.audio_url)}', this)" title="Play voice note">
                    <svg class="icon-play" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    <svg class="icon-pause" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" style="display: none;"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                </button>
                <div class="audio-waveform-bars">
                    <span class="bar bar-1"></span>
                    <span class="bar bar-2"></span>
                    <span class="bar bar-3"></span>
                    <span class="bar bar-4"></span>
                    <span class="bar bar-5"></span>
                    <span class="bar bar-6"></span>
                    <span class="bar bar-7"></span>
                    <span class="bar bar-8"></span>
                </div>
                <span class="audio-dur-label">${durStr}</span>
            </div>
        `;
    }

    /**
     * Play / Pause Voice Note Audio
     */
    window.togglePlayVoiceNote = function (url, btn) {
        if (!url) return;

        if (currentPlayingAudio && currentPlayingBtn === btn) {
            // Toggle pause
            if (!currentPlayingAudio.paused) {
                currentPlayingAudio.pause();
                setPlayBtnIcon(btn, false);
                return;
            } else {
                currentPlayingAudio.play();
                setPlayBtnIcon(btn, true);
                return;
            }
        }

        stopCurrentAudioPlayback();

        const audio = new Audio(url);
        currentPlayingAudio = audio;
        currentPlayingBtn = btn;
        setPlayBtnIcon(btn, true);

        const playerCard = btn.closest('.chat-audio-player');
        if (playerCard) playerCard.classList.add('is-playing');

        audio.onended = function () {
            setPlayBtnIcon(btn, false);
            if (playerCard) playerCard.classList.remove('is-playing');
            currentPlayingAudio = null;
            currentPlayingBtn = null;
        };

        audio.onerror = function () {
            console.error('Audio playback error:', url);
            setPlayBtnIcon(btn, false);
            if (playerCard) playerCard.classList.remove('is-playing');
            currentPlayingAudio = null;
            currentPlayingBtn = null;
        };

        audio.play().catch(e => {
            console.warn('Playback blocked or unsupported:', e);
            setPlayBtnIcon(btn, false);
            if (playerCard) playerCard.classList.remove('is-playing');
        });
    };

    function setPlayBtnIcon(btn, isPlaying) {
        if (!btn) return;
        const iconPlay = btn.querySelector('.icon-play');
        const iconPause = btn.querySelector('.icon-pause');
        if (iconPlay) iconPlay.style.display = isPlaying ? 'none' : 'block';
        if (iconPause) iconPause.style.display = isPlaying ? 'block' : 'none';
    }

    function stopCurrentAudioPlayback() {
        if (currentPlayingAudio) {
            try { currentPlayingAudio.pause(); } catch (e) { }
            currentPlayingAudio = null;
        }
        if (currentPlayingBtn) {
            setPlayBtnIcon(currentPlayingBtn, false);
            const card = currentPlayingBtn.closest('.chat-audio-player');
            if (card) card.classList.remove('is-playing');
            currentPlayingBtn = null;
        }
    }

    /**
     * Send Text Message
     */
    window.sendAdminChatMessage = async function () {
        const input = document.getElementById('adminChatMessageInput');
        if (!input) return;

        const text = (input.value || '').trim();
        if (!text) return;

        input.value = '';
        input.disabled = true;

        try {
            const payload = {
                project_id: selectedProjectId,
                receiver_id: selectedPeerId,
                message: text
            };

            const res = await fetch('/api/admin-chat/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            input.disabled = false;
            input.focus();

            if (data.success) {
                await loadAdminChatMessages();
            } else {
                alert(data.error || 'Failed to send message');
            }
        } catch (err) {
            console.error('Send error:', err);
            input.disabled = false;
            alert('Error sending message');
        }
    };

    window.handleAdminChatInputKeydown = function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendAdminChatMessage();
        }
    };

    /**
     * Voice Recording: Audio Option
     */
    window.startAdminChatVoiceRecording = async function () {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioChunks = [];
            mediaRecorder = new MediaRecorder(stream);

            mediaRecorder.ondataavailable = function (e) {
                if (e.data && e.data.size > 0) {
                    audioChunks.push(e.data);
                }
            };

            mediaRecorder.start(250);
            recordStartTime = Date.now();

            // Toggle recording banner
            const recBanner = document.getElementById('adminChatRecordingBanner');
            const normRow = document.getElementById('adminChatNormalRow');
            if (recBanner) recBanner.style.display = 'flex';
            if (normRow) normRow.style.display = 'none';

            // Timer
            const timerEl = document.getElementById('adminChatRecordTimer');
            clearInterval(recordTimerInterval);
            recordTimerInterval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - recordStartTime) / 1000);
                const m = Math.floor(elapsed / 60);
                const s = elapsed % 60;
                if (timerEl) timerEl.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
            }, 500);

        } catch (err) {
            console.warn('Microphone access unavailable, prompting speech input:', err);
            // Prompt fallback for environments without microphone hardware
            const mockText = prompt('Speak or enter voice note for this project:');
            if (mockText && mockText.trim()) {
                const input = document.getElementById('adminChatMessageInput');
                if (input) {
                    input.value = (input.value ? input.value + ' ' : '') + mockText.trim();
                    input.focus();
                }
            }
        }
    };

    window.cancelAdminChatVoiceRecording = function () {
        clearInterval(recordTimerInterval);
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            try {
                mediaRecorder.stream.getTracks().forEach(t => t.stop());
                mediaRecorder.stop();
            } catch (e) { }
        }
        audioChunks = [];
        resetRecordingUI();
    };

    window.stopAndSendAdminChatVoiceRecording = async function () {
        clearInterval(recordTimerInterval);
        if (!mediaRecorder) return;

        const durationSec = Math.max(1, Math.round((Date.now() - recordStartTime) / 1000));

        mediaRecorder.onstop = async function () {
            mediaRecorder.stream.getTracks().forEach(t => t.stop());
            const mimeType = mediaRecorder.mimeType || 'audio/webm';
            const audioBlob = new Blob(audioChunks, { type: mimeType });

            // 1. Transcribe speech using Whisper microservice
            let transcript = '';
            try {
                const fd = new FormData();
                fd.append('audio', audioBlob, 'recording.webm');
                fd.append('language', 'en');
                const transRes = await fetch('/api/notes/transcribe', {
                    method: 'POST',
                    headers: { 'X-Requested-With': 'XMLHttpRequest' },
                    body: fd
                });
                const transData = await transRes.json();
                if (transData.success && transData.text) {
                    transcript = transData.text.trim();
                }
            } catch (e) {
                console.warn('Transcription service skipped, uploading raw audio note:', e);
            }

            // 2. Convert Blob to base64 for message payload
            const reader = new FileReader();
            reader.onloadend = async function () {
                const base64Audio = reader.result;

                try {
                    const payload = {
                        project_id: selectedProjectId,
                        receiver_id: selectedPeerId,
                        message: transcript,
                        audio_base64: base64Audio,
                        audio_duration: durationSec
                    };

                    const res = await fetch('/api/admin-chat/send', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    const data = await res.json();
                    if (data.success) {
                        await loadAdminChatMessages();
                    }
                } catch (e) {
                    console.error('Error sending audio note:', e);
                }
            };
            reader.readAsDataURL(audioBlob);

            resetRecordingUI();
        };

        if (mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
        }
    };

    function resetRecordingUI() {
        const recBanner = document.getElementById('adminChatRecordingBanner');
        const normRow = document.getElementById('adminChatNormalRow');
        const timerEl = document.getElementById('adminChatRecordTimer');
        if (recBanner) recBanner.style.display = 'none';
        if (normRow) normRow.style.display = 'flex';
        if (timerEl) timerEl.textContent = '0:00';
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

})();

