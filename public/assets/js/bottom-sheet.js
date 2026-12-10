/**
 * Centralized Bottom-to-Top Animation & Modal Stacking Engine
 * Guarantees Zero Overlap, Automatic Stacking, Elevation, and Smooth Mobile Dismissal.
 */

const SheetManager = {
    activeSheets: [],
    backdrop: null,
    baseZIndex: 1000,

    init() {
        this.backdrop = document.getElementById('sheetBackdrop');
        if (!this.backdrop) {
            this.backdrop = document.createElement('div');
            this.backdrop.id = 'sheetBackdrop';
            this.backdrop.className = 'sheet-backdrop';
            document.body.appendChild(this.backdrop);
        }

        if (!this._docBound) {
            this._docBound = true;
            this.backdrop.addEventListener('click', () => {
                this.closeTopSheet();
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.closeTopSheet();
                }
            });

            // Delegate close buttons
            document.addEventListener('click', (e) => {
                const closeBtn = e.target.closest('[data-close-sheet]');
                if (closeBtn) {
                    const targetId = closeBtn.getAttribute('data-close-sheet');
                    if (targetId) {
                        this.close(targetId);
                    } else {
                        const sheet = closeBtn.closest('.sheet-modal, .action-dialog-modal, .bottom-popup-menu');
                        if (sheet) this.close(sheet.id);
                    }
                }
            });

            // Prevent background scrolling on touch / wheel when any sheet or modal is open
            const preventBgScroll = (e) => {
                if (this.activeSheets.length > 0 || document.body.classList.contains('card-action-menu-open')) {
                    const scrollable = e.target.closest('.sheet-body-content, .scrollable, .popup-menu-list, .detail-sheet-body, .user-sheet-scroll, #addUserForm, .permission-matrix-wrap, .sheet-modal');
                    if (!scrollable) {
                        if (e.cancelable) {
                            e.preventDefault();
                        }
                    }
                }
            };

            document.addEventListener('touchmove', preventBgScroll, { passive: false });
            document.addEventListener('wheel', preventBgScroll, { passive: false });
        }

        // Initialize drag gestures on all currently mounted bottom sheets
        document.querySelectorAll('.sheet-modal, .action-dialog-modal, .bottom-popup-menu').forEach(sheet => {
            this.initDragToDismiss(sheet);
        });
    },

    lockScroll() {
        if (!document.documentElement.classList.contains('sheet-open')) {
            this.savedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
            document.documentElement.classList.add('sheet-open');
            document.body.classList.add('sheet-open');
            document.documentElement.style.overflow = 'hidden';
            document.body.style.overflow = 'hidden';
        }
    },

    unlockScroll() {
        if (this.activeSheets.length === 0 && !document.body.classList.contains('card-action-menu-open')) {
            document.documentElement.classList.remove('sheet-open');
            document.body.classList.remove('sheet-open');
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
            if (this.savedScrollY !== undefined) {
                window.scrollTo(0, this.savedScrollY);
            }
        }
    },

    open(sheetId) {
        const sheet = document.getElementById(sheetId);
        if (!sheet) {
            console.warn(`Sheet #${sheetId} not found`);
            return;
        }

        // Floating menu mutual exclusivity guarantee (prevent any double popup)
        if (sheetId === 'teamMemberActionSheet') {
            this.close('cardActionSheet');
        } else if (sheetId === 'cardActionSheet') {
            this.close('teamMemberActionSheet');
        }

        // Prevent opening the same sheet twice
        if (this.activeSheets.includes(sheetId)) {
            // Already top or in stack
            return;
        }

        // Mark previously active sheet as underlying so it doesn't collide
        // (Floating context menus should not scale down their parent sheet)
        if (this.activeSheets.length > 0 && sheetId !== 'cardActionSheet' && sheetId !== 'teamMemberActionSheet') {
            const prevId = this.activeSheets[this.activeSheets.length - 1];
            const prevSheet = document.getElementById(prevId);
            if (prevSheet) {
                prevSheet.classList.add('sheet-underlying');
            }
        }

        this.activeSheets.push(sheetId);

        // Ensure all selects inside this sheet have down arrow buttons initialized
        if (typeof initCustomSelectArrows === 'function') {
            initCustomSelectArrows();
        }

        // Calculate dynamic z-index to guarantee top stacking
        const currentZ = this.baseZIndex + (this.activeSheets.length * 10);
        sheet.style.zIndex = currentZ;

        // Ensure main backdrop always sits behind the base bottom sheet so the page background stays blurred
        if (sheetId === 'teamMemberActionSheet' && this.activeSheets.includes('projectDetailSheet')) {
            const baseSheet = document.getElementById('projectDetailSheet');
            const baseZ = parseInt(baseSheet?.style.zIndex || '1010', 10);
            this.backdrop.style.zIndex = baseZ - 2;
        } else {
            this.backdrop.style.zIndex = currentZ - 2;
        }

        this.backdrop.classList.add('active');
        sheet.classList.remove('closing', 'sheet-underlying');

        sheet.style.visibility = 'visible';
        void sheet.offsetWidth; // Force reflow

        sheet.classList.add('active');
        this.lockScroll();

        sheet.dispatchEvent(new CustomEvent('sheet:opened', { detail: { id: sheetId } }));
    },

    close(sheetId) {
        const sheet = document.getElementById(sheetId);
        if (!sheet || !sheet.classList.contains('active')) return;

        sheet.classList.remove('active');
        sheet.classList.add('closing');

        // Remove from active stack
        this.activeSheets = this.activeSheets.filter(id => id !== sheetId);

        if (this.activeSheets.length > 0) {
            // Restore underlying sheet
            const topId = this.activeSheets[this.activeSheets.length - 1];
            const topSheet = document.getElementById(topId);
            if (topSheet) {
                topSheet.classList.remove('sheet-underlying');
                const topZ = this.baseZIndex + (this.activeSheets.length * 10);
                topSheet.style.zIndex = topZ;
                this.backdrop.style.zIndex = topZ - 2;
            }
        } else {
            // No sheets remaining, dismiss backdrop
            this.backdrop.classList.remove('active');
            this.unlockScroll();
        }

        setTimeout(() => {
            sheet.classList.remove('closing', 'sheet-underlying');
            sheet.style.visibility = 'hidden';
            sheet.dispatchEvent(new CustomEvent('sheet:closed', { detail: { id: sheetId } }));
        }, 270);
    },

    closeTopSheet() {
        if (this.activeSheets.length > 0) {
            const topId = this.activeSheets[this.activeSheets.length - 1];
            this.close(topId);
        }
    },

    closeAll() {
        [...this.activeSheets].forEach(id => this.close(id));
    },

    initDragToDismiss(sheet) {
        if (!sheet || sheet.dataset.dragBound === '1') return;
        sheet.dataset.dragBound = '1';
        let startY = 0;
        let currentY = 0;
        let isDragging = false;
        const handle = sheet.querySelector('.sheet-handle-bar') || sheet.querySelector('.sheet-header') || sheet;

        handle.addEventListener('touchstart', (e) => {
            // Only trigger if not touching a button or input inside header
            if (e.target.closest('button, input, select, textarea, a')) return;
            startY = e.touches[0].clientY;
            currentY = startY;
            isDragging = true;
            sheet.style.transition = 'none';
        }, { passive: true });

        handle.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            currentY = e.touches[0].clientY;
            const diff = currentY - startY;
            if (diff > 0) {
                const isDesktop = window.innerWidth > 640;
                sheet.style.transform = isDesktop
                    ? `translate(-50%, ${diff}px)`
                    : `translateY(${diff}px)`;
            }
        }, { passive: true });

        handle.addEventListener('touchend', () => {
            if (!isDragging) return;
            isDragging = false;
            sheet.style.transition = '';
            const diff = currentY - startY;
            const isDesktop = window.innerWidth > 640;

            if (diff > 80) {
                this.close(sheet.id);
            } else {
                sheet.style.transform = isDesktop ? 'translate(-50%, 0)' : 'translateY(0)';
            }
        });
    }
};

        document.addEventListener('DOMContentLoaded', () => {
    SheetManager.init();
    MobileSelectPicker.init();
});

if (typeof window !== 'undefined') {
    window.SheetManager = SheetManager;
    if (typeof MobileSelectPicker !== 'undefined') {
        window.MobileSelectPicker = MobileSelectPicker;
    }
    if (document.readyState !== 'loading') {
        SheetManager.init();
        MobileSelectPicker.init();
    }
}

/**
 * Wraps select elements across the entire page with dedicated down-arrow buttons
 */
function initCustomSelectArrows() {
    document.querySelectorAll('select.form-select, select').forEach(select => {
        // Skip hidden selects, picker modals, or already wrapped elements
        if (select.closest('#customPickerSheet') || select.style.display === 'none') return;
        if (select.parentElement && select.parentElement.classList.contains('select-with-arrow-wrapper')) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'select-with-arrow-wrapper';
        select.parentNode.insertBefore(wrapper, select);
        wrapper.appendChild(select);

        const arrowBtn = document.createElement('button');
        arrowBtn.type = 'button';
        arrowBtn.className = 'select-down-arrow-btn';
        arrowBtn.setAttribute('tabindex', '-1');
        arrowBtn.setAttribute('aria-label', 'Open dropdown list');
        arrowBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
        `;

        wrapper.appendChild(arrowBtn);
    });
}

/**
 * Universal Mobile Option Picker
 * Displays the dropdown checklist ONLY when the user clicks on the down arrow
 */
const MobileSelectPicker = {
    activeSelect: null,
    activeWrapper: null,

    init() {
        if (this._initialized) return;
        this._initialized = true;
        initCustomSelectArrows();

        const shouldInterceptSelect = (select) =>
            Boolean(select) && (Boolean(select.closest('.sheet-modal')) || window.innerWidth < 1024);

        const blockNativeSelect = (e) => {
            const select = e.target.closest('select.form-select, select');
            if (shouldInterceptSelect(select)) {
                e.preventDefault();
            }
        };
        document.addEventListener('pointerdown', blockNativeSelect, { capture: true, passive: false });
        document.addEventListener('mousedown', blockNativeSelect, { capture: true, passive: false });

        document.addEventListener('click', (e) => {
            const arrowBtn = e.target.closest('.select-down-arrow-btn');
            if (arrowBtn) {
                e.preventDefault();
                e.stopPropagation();
                const wrapper = arrowBtn.closest('.select-with-arrow-wrapper');
                const select = wrapper ? wrapper.querySelector('select') : null;
                if (select) {
                    this.open(select, wrapper);
                }
                return;
            }

            const select = e.target.closest('select.form-select, select');
            if (shouldInterceptSelect(select)) {
                e.preventDefault();
                e.stopPropagation();
                select.blur();

                const wrapper = select.closest('.select-with-arrow-wrapper');
                this.open(select, wrapper);
            }
        }, { capture: true, passive: false });

        document.addEventListener('touchend', (e) => {
            const arrowBtn = e.target.closest('.select-down-arrow-btn');
            if (arrowBtn) {
                e.preventDefault();
                e.stopPropagation();
                const wrapper = arrowBtn.closest('.select-with-arrow-wrapper');
                const select = wrapper ? wrapper.querySelector('select') : null;
                if (select) {
                    this.open(select, wrapper);
                }
                return;
            }

            const select = e.target.closest('select.form-select, select');
            if (shouldInterceptSelect(select)) {
                e.preventDefault();
                e.stopPropagation();
                select.blur();

                const wrapper = select.closest('.select-with-arrow-wrapper');
                this.open(select, wrapper);
            }
        }, { capture: true, passive: false });
    },

    open(selectEl, wrapperEl) {
        this.activeSelect = selectEl;
        this.activeWrapper = wrapperEl || selectEl.closest('.select-with-arrow-wrapper');
        if (this.activeWrapper) {
            this.activeWrapper.classList.add('is-open');
        }

        // Extract human-friendly label
        const formGroup = selectEl.closest('.form-group') || selectEl.parentElement;
        let labelText = 'Select Option';
        if (formGroup) {
            const labelEl = formGroup.querySelector('.form-label, label');
            if (labelEl) {
                labelText = 'Select ' + labelEl.textContent.replace('*', '').trim();
            }
        }

        const titleEl = document.getElementById('customPickerTitle');
        if (titleEl) titleEl.textContent = labelText;

        // Reset and configure search bar
        const searchInput = document.getElementById('customPickerSearchInput');
        const searchClear = document.getElementById('customPickerSearchClear');
        const searchWrap = document.getElementById('customPickerSearchWrap');
        if (searchInput) {
            searchInput.value = '';
            const searchSubject = labelText.replace(/select/i, '').replace(/\*/g, '').trim();
            if (selectEl.id === 'adminChatProjectSelect' || labelText.toLowerCase().includes('project')) {
                searchInput.placeholder = 'Search projects by name, stage or dept...';
            } else if (searchSubject) {
                searchInput.placeholder = `Search ${searchSubject.toLowerCase()}...`;
            } else {
                searchInput.placeholder = 'Search options...';
            }
        }
        if (searchClear) {
            searchClear.style.display = 'none';
        }

        const optionsContainer = document.getElementById('customPickerOptionsList');
        if (!optionsContainer) return;

        let html = '';
        const options = Array.from(selectEl.options);
        const currentValue = selectEl.value;
        const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

        options.forEach(opt => {
            // Filter out placeholder and empty values so they don't appear in the picker list
            if (opt.disabled || !opt.value || opt.value.trim() === '') return;

            const isSelected = opt.value === currentValue;
            const escapedVal = opt.value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const textLower = opt.text.toLowerCase().replace(/"/g, '&quot;');
            const hasPhotoAttr = opt.hasAttribute('data-photo');
            const photoUrl = opt.getAttribute('data-photo') || '';
            const subText = opt.getAttribute('data-sub') || '';

            if (hasPhotoAttr && opt.value !== '__custom__') {
                const displayName = opt.getAttribute('data-name') || opt.text.split('•')[0].trim();
                const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'FC';
                const avatarHtml = photoUrl
                    ? `<img src="${esc(photoUrl)}" alt="${esc(displayName)}" style="width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block;" />`
                    : `<span>${esc(initials)}</span>`;
                html += `
                    <div class="picker-option-row ${isSelected ? 'selected' : ''}" 
                         data-val="${esc(opt.value)}" 
                         data-text="${textLower}"
                         onclick="MobileSelectPicker.select('${escapedVal}')"
                         style="display:flex;align-items:center;gap:10px;">
                        <span style="width:30px;height:30px;min-width:30px;border-radius:50%;overflow:hidden;background:#FEF2F2;border:1px solid #FECACA;color:#7B1113;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;">${avatarHtml}</span>
                        <span style="flex:1;min-width:0;">
                            <span style="display:block;font-size:13.5px;font-weight:600;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(displayName)}</span>
                            ${subText ? `<span style="display:block;font-size:11px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(subText)}</span>` : ''}
                        </span>
                    </div>
                `;
            } else {
                html += `
                    <div class="picker-option-row ${isSelected ? 'selected' : ''}" 
                         data-val="${esc(opt.value)}" 
                         data-text="${textLower}"
                         onclick="MobileSelectPicker.select('${escapedVal}')">
                        <span>${esc(opt.text)}</span>
                    </div>
                `;
            }
        });

        optionsContainer.innerHTML = html;
        SheetManager.open('customPickerSheet');
    },

    filterOptions(query) {
        const q = (query || '').trim().toLowerCase();
        const searchClear = document.getElementById('customPickerSearchClear');
        if (searchClear) {
            searchClear.style.display = q ? 'flex' : 'none';
        }

        const container = document.getElementById('customPickerOptionsList');
        if (!container) return;

        const rows = container.querySelectorAll('.picker-option-row');
        let matchCount = 0;

        rows.forEach(row => {
            const text = row.getAttribute('data-text') || row.innerText.toLowerCase();
            const matches = !q || text.includes(q);
            row.style.display = matches ? 'flex' : 'none';
            if (matches) matchCount++;
        });

        let emptyMsg = container.querySelector('.picker-empty-state');
        if (matchCount === 0) {
            if (!emptyMsg) {
                emptyMsg = document.createElement('div');
                emptyMsg.className = 'picker-empty-state';
                emptyMsg.style.cssText = 'text-align: center; padding: 36px 16px; color: #64748B; width: 100%;';
                emptyMsg.innerHTML = `
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" style="margin: 0 auto 10px auto; display: block;">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <div style="font-weight: 700; font-size: 14px; color: #1E293B;">No matching options found</div>
                    <div style="font-size: 12.5px; margin-top: 4px; color: #94A3B8;">Try searching with another keyword</div>
                `;
                container.appendChild(emptyMsg);
            }
            emptyMsg.style.display = 'block';
        } else if (emptyMsg) {
            emptyMsg.style.display = 'none';
        }
    },

    clearSearch() {
        const searchInput = document.getElementById('customPickerSearchInput');
        if (searchInput) {
            searchInput.value = '';
            this.filterOptions('');
            searchInput.focus();
        }
    },

    close() {
        if (this.activeWrapper) {
            this.activeWrapper.classList.remove('is-open');
            this.activeWrapper = null;
        }
        SheetManager.close('customPickerSheet');
        this.activeSelect = null;
    },

    select(val) {
        if (!this.activeSelect) return;

        this.activeSelect.value = val;
        this.activeSelect.dispatchEvent(new Event('change', { bubbles: true }));

        this.close();
    }
};
