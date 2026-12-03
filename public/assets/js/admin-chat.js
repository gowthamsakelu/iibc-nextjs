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

        if (typeof SheetManager !== 'undefined') {
            SheetManager.open('adminChatSheet');
        } else {
            const el = document.getElementById('adminChatSheet');
            if (el) el.classList.add('active');
        }

        await initAdminChat();
    };

    /**
     * Close the Admin Chat Sheet
     */
    window.closeAdminChatSheet = function () {
        if (typeof SheetManager !== 'undefined') {
            SheetManager.close('adminChatSheet');
        } else {
            const el = document.getElementById('adminChatSheet');
            if (el) el.classList.remove('active');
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

    function syncSuperAdminViewMode() {
        const announcePanel = document.getElementById('superAdminAnnouncementMode');
        const topicBanner = document.getElementById('adminChatTopicBanner');
        const msgContainer = document.getElementById('adminChatMessagesContainer');
        const composerBar = document.getElementById('adminChatComposerBar');
        const projCtrl = document.getElementById('adminChatProjectCtrlGroup');
        const backBtn = document.getElementById('saBackToAnnounceBtn');
        const mainTitle = document.getElementById('adminChatMainTitle');
        const subtitle = document.getElementById('adminChatHeaderSubtitle');
        const groupWrap = document.getElementById('superAdminGroupWrap');
        const peerGroupLabel = document.getElementById('adminChatPeerGroupLabel');
        const announceTitle = document.getElementById('saAnnounceModeTitle');
        const sheet = document.getElementById('adminChatSheet');

        if (!isSuperAdminMode) {
            if (sheet) sheet.classList.remove('sa-announcement-mode-active');
            if (mainTitle) mainTitle.textContent = 'Admin Discussion';
            if (groupWrap) groupWrap.style.display = 'none';
            if (announcePanel) announcePanel.style.display = 'none';
            if (backBtn) backBtn.style.display = 'none';
            if (topicBanner) topicBanner.style.display = 'flex';
            if (msgContainer) msgContainer.style.display = 'block';
            if (composerBar) composerBar.style.display = 'block';
            if (projCtrl) projCtrl.style.display = 'block';
            return;
        }

        if (groupWrap) groupWrap.style.display = 'flex';
        const groupLabel = GROUP_LABELS[selectedGroupKey] || 'Admin and Staff';
        if (peerGroupLabel) peerGroupLabel.textContent = groupLabel;
        if (announceTitle) announceTitle.textContent = `Announcement Mode — ${groupLabel}`;

        if (isAnnouncementMode) {
            if (sheet) sheet.classList.add('sa-announcement-mode-active');
            if (announcePanel) announcePanel.style.display = 'flex';
            if (topicBanner) topicBanner.style.display = 'none';
            if (msgContainer) msgContainer.style.display = 'none';
            if (composerBar) composerBar.style.display = 'none';
            if (projCtrl) projCtrl.style.display = 'none';
            if (backBtn) backBtn.style.display = 'none';
            if (mainTitle) mainTitle.textContent = "Announcement's";
            if (subtitle) subtitle.textContent = `Broadcasting to ${groupLabel} • Click any profile icon to start a personal chat`;
        } else {
            if (sheet) sheet.classList.remove('sa-announcement-mode-active');
            if (announcePanel) announcePanel.style.display = 'none';
            if (topicBanner) topicBanner.style.display = 'flex';
            if (msgContainer) msgContainer.style.display = 'block';
            if (composerBar) composerBar.style.display = 'block';
            if (projCtrl) projCtrl.style.display = 'block';
            if (backBtn) backBtn.style.display = 'inline-flex';
            if (mainTitle) mainTitle.textContent = 'Personal Chat';
            if (subtitle) subtitle.textContent = `Personal discussion with selected ${groupLabel} member`;
        }
    }

    async function loadSuperAdminAnnouncements() {
        const feed = document.getElementById('saAnnouncementFeed');
        if (!feed) return;
        feed.innerHTML = '<div style="text-align:center;padding:16px;color:#64748B;font-size:12.5px;">Loading announcements...</div>';
        try {
            const res = await fetch(`/api/announcements?target_group=${encodeURIComponent(selectedGroupKey)}`);
            const data = await res.json();
            const list = Array.isArray(data.announcements) ? data.announcements : [];
            if (list.length === 0) {
                feed.innerHTML = `<div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:22px;text-align:center;color:#64748B;font-size:12.5px;">No announcements yet for ${escapeHtml(GROUP_LABELS[selectedGroupKey] || 'this group')}.</div>`;
                return;
            }
            feed.innerHTML = list.map(item => {
                const timeStr = item.created_at ? new Date(item.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Recent';
                return `
                    <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:13px 15px;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
                            <strong style="font-size:13.5px;color:#0F172A;">${escapeHtml(item.title)}</strong>
                            ${item.is_important ? `<span style="display:inline-flex;align-items:center;gap:4px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:999px;padding:2px 8px;font-size:10.5px;font-weight:700;white-space:nowrap;"><span style="display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;border-radius:50%;background:#DC2626;color:#FFFFFF;font-size:9px;font-weight:800;">!</span>Important</span>` : ''}
                        </div>
                        <p style="margin:0;font-size:12.5px;line-height:1.5;color:#334155;white-space:pre-wrap;">${escapeHtml(item.message)}</p>
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid #F1F5F9;font-size:11px;color:#64748B;">
                            <span>${item.status === 'Pending Approval' ? '<span style="color:#B45309;background:#FFFBEB;border:1px solid #FDE68A;border-radius:6px;padding:1px 7px;font-weight:600;">Waiting for Admin Approval</span>' : ''}</span>
                            <span style="display:inline-flex;align-items:center;gap:6px;margin-left:auto;">
                                <span style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:600;">Confidential</span>
                                <span>${escapeHtml(timeStr)}</span>
                            </span>
                        </div>
                    </div>
                `;
            }).join('');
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

        select.innerHTML = html;
        updateTopicBanner();
    }

    /**
     * Handle project selection change
     */
    window.handleAdminChatProjectChange = async function (projId) {
        selectedProjectId = parseInt(projId, 10);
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
        if (p) {
            const titleEl = document.getElementById('adminChatTopicTitle');
            const stageEl = document.getElementById('adminChatTopicStage');
            if (titleEl) titleEl.textContent = p.title;
            if (stageEl) {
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

