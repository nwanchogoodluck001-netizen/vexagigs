

    /**
     * Backend-ready Partnership records array.
     * Kept strictly EMPTY by default (zero demo records or fake balances).
     *
     * Expected record shape when loaded from Firebase / REST API:
     * {
     *   name: string,
     *   handle?: string,       // email or username
     *   initials?: string,
     *   dateJoined: string,    // e.g. '2026-12-30'
     *   status: 'Active' | 'Pending' | 'Inactive',
     *   activityLevel: string, // e.g. 'Onboarding', 'Verified'
     *   commission: number     // USD earned
     * }
     */
    let partnerRecords = [];

    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 1. DUAL THEME SYSTEM (persisted via vexagigs-theme)
      // =====================================================
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const sunIcon = document.getElementById('sunIcon');
      const moonIcon = document.getElementById('moonIcon');

      function applyTheme(theme) {
        const isDark = theme === 'dark';
        htmlEl.classList.toggle('dark', isDark);
        htmlEl.classList.toggle('light', !isDark);
        localStorage.setItem('vexagigs-theme', theme);
        sunIcon.classList.toggle('hidden', !isDark);
        moonIcon.classList.toggle('hidden', isDark);
        themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to Cream Light Mode' : 'Switch to Royal Purple Dark Mode');
      }

      applyTheme(localStorage.getItem('vexagigs-theme') || 'light');
      themeToggleBtn.addEventListener('click', () => {
        applyTheme(htmlEl.classList.contains('dark') ? 'light' : 'dark');
      });

      // Mobile Drawer & Header Dropdowns
      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      const closeDrawer = () => {
        drawer.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      };
      document.getElementById('openDrawerBtn').addEventListener('click', () => {
        drawer.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      });
      document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
      backdrop.addEventListener('click', closeDrawer);

      const notifBtn = document.getElementById('notifBtn');
      const notifDropdown = document.getElementById('notifDropdown');
      const avatarBtn = document.getElementById('avatarBtn');
      const avatarDropdown = document.getElementById('avatarDropdown');

      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        avatarDropdown.classList.add('hidden');
        avatarBtn.setAttribute('aria-expanded', 'false');
        const hidden = notifDropdown.classList.toggle('hidden');
        notifBtn.setAttribute('aria-expanded', String(!hidden));
      });
      avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
        const hidden = avatarDropdown.classList.toggle('hidden');
        avatarBtn.setAttribute('aria-expanded', String(!hidden));
      });
      document.addEventListener('click', () => {
        notifDropdown.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
        avatarDropdown.classList.add('hidden');
        avatarBtn.setAttribute('aria-expanded', 'false');
      });

      // =====================================================
      // 2. TOAST & CLIPBOARD HELPERS
      // =====================================================
      const toastContainer = document.getElementById('toastContainer');
      function showToast(message, tone = 'success') {
        const toast = document.createElement('div');
        const dotColor = tone === 'success' ? 'bg-[#10B981]' : tone === 'error' ? 'bg-rose-500' : 'bg-[#F7C927]';
        toast.className = 'toast-in flex items-center gap-2.5 rounded-2xl border border-[#240859]/12 bg-white px-4 py-3 text-xs font-bold text-[#1D0A45] shadow-xl dark:border-white/10 dark:bg-[#240859] dark:text-white';
        toast.innerHTML = `<span class="h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}"></span><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.25s ease';
          setTimeout(() => toast.remove(), 260);
        }, 3000);
      }

      function copyTextSafe(text) {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } catch (err) {
          copied = false;
        }
        document.body.removeChild(temp);
        return copied;
      }

      // =====================================================
      // 3. PARTNERSHIP LINK, SHARE & COPY ACTIONS
      // =====================================================
      const linkInput = document.getElementById('partnershipLinkInput');
      const codeText = document.getElementById('partnerCodeText');
      const copyLinkBtn = document.getElementById('copyLinkBtn');
      const copyLinkBtnText = document.getElementById('copyLinkBtnText');
      const shareWhatsAppBtn = document.getElementById('shareWhatsAppBtn');
      const shareTwitterBtn = document.getElementById('shareTwitterBtn');
      const nativeShareBtn = document.getElementById('nativeShareBtn');

      let activePartnerLink = '';
      let activePartnerCode = '';

      function updateShareUrls(url) {
        const shareText = `Join me on VexaGigs via my partnership link: ${url}`;
        shareWhatsAppBtn.href = url
          ? `https://wa.me/?text=${encodeURIComponent(shareText)}`
          : '#';
        shareTwitterBtn.href = url
          ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`
          : '#';
      }

      /**
       * Global Backend Hook: Sets the authenticated user's partnership link & code.
       * // TODO: Connect Firebase/API profile link fetch to invoke this on load.
       */
      function setPartnershipLink(url = '', code = '') {
        activePartnerLink = url || '';
        activePartnerCode = code || '';
        linkInput.value = activePartnerLink;
        codeText.textContent = activePartnerCode || 'Pending assignment';
        updateShareUrls(activePartnerLink);
      }

      copyLinkBtn.addEventListener('click', () => {
        const val = linkInput.value.trim();
        if (!val) {
          showToast('Your partnership link will appear once assigned.', 'info');
          return;
        }
        copyTextSafe(val);
        copyLinkBtnText.textContent = 'Copied \u2713';
        showToast('Partnership link copied to clipboard!');
        setTimeout(() => {
          copyLinkBtnText.textContent = 'Copy Link';
        }, 2000);
      });

      document.getElementById('copyCodeBtn').addEventListener('click', () => {
        if (!activePartnerCode) {
          showToast('Partner code is pending assignment.', 'info');
          return;
        }
        copyTextSafe(activePartnerCode);
        showToast('Partner code copied!');
      });

      [shareWhatsAppBtn, shareTwitterBtn].forEach(el => {
        el.addEventListener('click', (e) => {
          if (!activePartnerLink) {
            e.preventDefault();
            showToast('Your partnership link is pending assignment.', 'info');
          }
        });
      });

      nativeShareBtn.addEventListener('click', async () => {
        if (!activePartnerLink) {
          showToast('Your partnership link is pending assignment.', 'info');
          return;
        }
        if (navigator.share) {
          try {
            await navigator.share({
              title: 'VexaGigs Partnership',
              text: 'Join VexaGigs using my partnership link:',
              url: activePartnerLink
            });
            return;
          } catch (err) {
            // User cancelled or share unsupported — fall back silently to copy
          }
        }
        copyTextSafe(activePartnerLink);
        showToast('Partnership link copied to clipboard!');
      });

      // =====================================================
      // 4. BACKEND-READY GLOBAL HOOKS: KPIs & RECORDS TABLE
      // =====================================================
      let activeStatusTab = 'All';
      let searchQuery = '';

      /**
       * Global Backend Hook: Updates all 4 Partnership KPI cards.
       * // TODO: Connect Firebase/API stats sync listener here.
       */
      function updatePartnershipKPIs({
        totalPartners = 0,
        activePartners = 0,
        totalIncome = 0,
        pendingCommissions = 0
      } = {}) {
        document.getElementById('kpiTotalPartners').textContent = String(Number(totalPartners));
        document.getElementById('kpiActivePartners').textContent = String(Number(activePartners));
        document.getElementById('kpiPartnershipIncome').textContent = `$${Number(totalIncome).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`;
        document.getElementById('kpiPendingCommissions').textContent = `$${Number(pendingCommissions).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`;
      }

      /**
       * Global Backend Hook: Renders the Partnership Records table.
       * // TODO: Connect Firebase/API records pagination fetch here.
       */
      function renderPartnerRecords(records = partnerRecords) {
        if (records !== partnerRecords) partnerRecords = records;
        const tbody = document.getElementById('partnerRecordsBody');

        const filtered = partnerRecords.filter(r => {
          const matchesStatus = activeStatusTab === 'All' || r.status === activeStatusTab;
          const q = searchQuery.trim().toLowerCase();
          const matchesSearch = !q ||
            (r.name || '').toLowerCase().includes(q) ||
            (r.handle || '').toLowerCase().includes(q);
          return matchesStatus && matchesSearch;
        });

        if (!filtered.length) {
          tbody.innerHTML = `
            <tr>
              <td colspan="5" class="py-12 text-center text-sm text-[#3A2A66]/75 dark:text-[#EAE4FA]/65">
                No partnership records yet. Share your unique partnership link to start building your network.
              </td>
            </tr>
          `;
          return;
        }

        tbody.innerHTML = filtered.map(r => {
          const initials = r.initials || (r.name || 'PT').slice(0, 2).toUpperCase();
          let badgeClass = 'bg-[#240859]/10 text-[#3A2A66] dark:bg-white/10 dark:text-[#EAE4FA]/70';
          if (r.status === 'Active') badgeClass = 'bg-[#10B981]/15 text-[#10B981]';
          if (r.status === 'Pending') badgeClass = 'bg-[#F7C927]/25 text-[#1D0A45] dark:text-[#F7C927]';

          return `
            <tr>
              <td class="py-3.5 pr-4">
                <div class="flex items-center gap-2.5">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#240859] font-display text-[11px] font-extrabold text-[#F7C927] dark:bg-[#F7C927] dark:text-[#1D0A45]">${initials}</span>
                  <div class="min-w-0">
                    <span class="block truncate font-display font-bold text-[#1D0A45] dark:text-white">${r.name}</span>
                    ${r.handle ? `<span class="block truncate text-[11px] text-[#3A2A66]/70 dark:text-[#EAE4FA]/60">${r.handle}</span>` : ''}
                  </div>
                </div>
              </td>
              <td class="py-3.5 pr-4 tabular-nums text-[#3A2A66] dark:text-[#EAE4FA]/85">${r.dateJoined || '—'}</td>
              <td class="py-3.5 pr-4">
                <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeClass}">${r.status || 'Pending'}</span>
              </td>
              <td class="py-3.5 pr-4 font-medium text-[#3A2A66] dark:text-[#EAE4FA]/85">${r.activityLevel || '—'}</td>
              <td class="py-3.5 text-right font-display font-extrabold tabular-nums text-[#10B981]">
                $${Number(r.commission || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
            </tr>
          `;
        }).join('');
      }

      // Filter tabs & Search input
      document.querySelectorAll('.status-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          activeStatusTab = tab.dataset.statusTab;
          document.querySelectorAll('.status-tab').forEach(t => {
            const sel = t === tab;
            t.setAttribute('aria-selected', String(sel));
            t.className = sel
              ? 'status-tab whitespace-nowrap rounded-lg bg-[#240859] px-3.5 py-1.5 text-xs font-bold text-[#F7C927] transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'status-tab whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#3A2A66] transition-all dark:text-[#EAE4FA]/80';
          });
          renderPartnerRecords(partnerRecords);
        });
      });

      document.getElementById('partnerSearchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderPartnerRecords(partnerRecords);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeDrawer();
      });

      // Expose Global Backend-Ready Hooks
      window.setPartnershipLink = setPartnershipLink;
      window.updatePartnershipKPIs = updatePartnershipKPIs;
      window.renderPartnerRecords = renderPartnerRecords;

      // Initial clean empty-state render
      setPartnershipLink('', '');
      updatePartnershipKPIs({ totalPartners: 0, activePartners: 0, totalIncome: 0, pendingCommissions: 0 });
      renderPartnerRecords(partnerRecords);
    });