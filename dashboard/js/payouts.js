
    /**
     * Backend-ready User Payout History array.
     * Strictly EMPTY by default (zero hardcoded user withdrawal rows).
     * // TODO: Connect Firebase/API history sync listener here.
     */
    let payoutHistory = [];

    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 0. INITIALIZE ALL DOM REFERENCES FIRST (Zero TDZ Errors)
      // =====================================================
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const sunIcon = document.getElementById('sunIcon');
      const moonIcon = document.getElementById('moonIcon');

      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      const openDrawerBtn = document.getElementById('openDrawerBtn');
      const closeDrawerBtn = document.getElementById('closeDrawerBtn');

      const notifBtn = document.getElementById('notifBtn');
      const notifDropdown = document.getElementById('notifDropdown');
      const avatarBtn = document.getElementById('avatarBtn');
      const avatarDropdown = document.getElementById('avatarDropdown');

      const kpiTotalIncome = document.getElementById('kpiTotalIncome');
      const kpiPartnershipIncome = document.getElementById('kpiPartnershipIncome');
      const kpiTotalWithdrawn = document.getElementById('kpiTotalWithdrawn');
      const kpiPendingPayouts = document.getElementById('kpiPendingPayouts');
      const availIncomePill = document.getElementById('availIncomePill');
      const availPartnershipPill = document.getElementById('availPartnershipPill');

      const incomePayoutForm = document.getElementById('incomePayoutForm');
      const submitIncomePayoutBtn = document.getElementById('submitIncomePayoutBtn');
      const partnershipPayoutForm = document.getElementById('partnershipPayoutForm');
      const submitPartnerPayoutBtn = document.getElementById('submitPartnerPayoutBtn');

      const livePayoutsFeed = document.getElementById('livePayoutsFeed');
      const payoutHistoryBody = document.getElementById('payoutHistoryBody');
      const toastContainer = document.getElementById('toastContainer');

      // Internal state
      let availableIncomeBalance = 0;
      let availablePartnershipBalance = 0;
      let totalWithdrawnAmount = 0;
      let pendingPayoutsAmount = 0;
      let activeHistoryFilter = 'All';

      // =====================================================
      // 1. DUAL THEME SYSTEM (persisted via vexagigs-theme)
      // =====================================================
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
      const closeDrawer = () => {
        drawer.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      };
      openDrawerBtn.addEventListener('click', () => {
        drawer.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      });
      closeDrawerBtn.addEventListener('click', closeDrawer);
      backdrop.addEventListener('click', closeDrawer);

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
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeDrawer();
      });

      // =====================================================
      // 2. HELPERS: TOAST, CURRENCY FORMAT, MASKING
      // =====================================================
      function formatUSD(amount) {
        return `$${Number(amount || 0).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`;
      }

      function maskDestination(val) {
        const clean = (val || '').trim();
        if (clean.length <= 6) return clean;
        return `${clean.slice(0, 3)}••••${clean.slice(-4)}`;
      }

      function showToast(message, tone = 'success') {
        const toast = document.createElement('div');
        const dotColor = tone === 'success' ? 'bg-[#10B981]' : tone === 'error' ? 'bg-[#F43F5E]' : 'bg-[#F7C927]';
        toast.className = 'toast-in flex items-center gap-2.5 rounded-2xl border border-[#240859]/12 bg-white px-4 py-3 text-xs font-bold text-[#1D0A45] shadow-xl dark:border-white/10 dark:bg-[#240859] dark:text-white';
        toast.innerHTML = `<span class="h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}"></span><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.25s ease';
          setTimeout(() => toast.remove(), 260);
        }, 3200);
      }

      // =====================================================
      // 3. BACKEND-READY GLOBAL HOOK: updatePayoutKPIs
      // =====================================================
      // TODO: Connect Firebase/API balance fetch to invoke this on load.
      function updatePayoutKPIs({
        totalIncome = 0,
        partnershipIncome = 0,
        totalWithdrawn = 0,
        pendingPayouts = 0
      } = {}) {
        availableIncomeBalance = Number(totalIncome || 0);
        availablePartnershipBalance = Number(partnershipIncome || 0);
        totalWithdrawnAmount = Number(totalWithdrawn || 0);
        pendingPayoutsAmount = Number(pendingPayouts || 0);

        kpiTotalIncome.textContent = formatUSD(availableIncomeBalance);
        kpiPartnershipIncome.textContent = formatUSD(availablePartnershipBalance);
        kpiTotalWithdrawn.textContent = formatUSD(totalWithdrawnAmount);
        kpiPendingPayouts.textContent = formatUSD(pendingPayoutsAmount);

        availIncomePill.textContent = formatUSD(availableIncomeBalance);
        availPartnershipPill.textContent = formatUSD(availablePartnershipBalance);
      }

      // =====================================================
      // 4. BACKEND-READY GLOBAL HOOK: renderPayoutHistory
      // =====================================================
      function renderPayoutHistory(records = payoutHistory) {
        if (records !== payoutHistory) payoutHistory = records;

        const filtered = payoutHistory.filter(item => {
          if (activeHistoryFilter === 'All') return true;
          if (activeHistoryFilter === 'Company Income' || activeHistoryFilter === 'Partnership') {
            return item.source === activeHistoryFilter;
          }
          return item.status === activeHistoryFilter;
        });

        if (!filtered.length) {
          payoutHistoryBody.innerHTML = `
            <tr>
              <td colspan="6" class="py-12 text-center text-sm text-[#3A2A66]/75 dark:text-[#EAE4FA]/65">
                No payout requests yet. Submit an income or partnership withdrawal above to track your status here.
              </td>
            </tr>
          `;
          return;
        }

        payoutHistoryBody.innerHTML = filtered.map(r => {
          const isPartner = r.source === 'Partnership';
          const sourceBadge = isPartner
            ? 'bg-[#9E7CF4]/20 text-[#240859] dark:text-[#C4B5FD]'
            : 'bg-[#F7C927]/25 text-[#1D0A45] dark:text-[#F7C927]';

          let statusBadge = 'bg-[#F7C927]/25 text-[#1D0A45] dark:text-[#F7C927]';
          if (r.status === 'Paid') statusBadge = 'bg-[#10B981]/15 text-[#10B981]';
          if (r.status === 'Processing') statusBadge = 'bg-[#9E7CF4]/20 text-[#9E7CF4]';
          if (r.status === 'Rejected') statusBadge = 'bg-[#F43F5E]/15 text-[#F43F5E]';

          return `
            <tr>
              <td class="py-3.5 pr-4 font-mono text-xs font-bold tabular-nums text-[#1D0A45] dark:text-white">${r.refId}</td>
              <td class="py-3.5 pr-4">
                <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold ${sourceBadge}">${r.source}</span>
              </td>
              <td class="py-3.5 pr-4 text-[#3A2A66] dark:text-[#EAE4FA]/85">
                <span class="font-semibold text-[#1D0A45] dark:text-white">${r.method}</span>
                <span class="block text-[11px] opacity-75">${maskDestination(r.destination)}</span>
              </td>
              <td class="py-3.5 pr-4 font-display font-extrabold tabular-nums text-[#1D0A45] dark:text-white">${formatUSD(r.amount)}</td>
              <td class="py-3.5 pr-4 tabular-nums text-[#3A2A66] dark:text-[#EAE4FA]/75">${r.date}</td>
              <td class="py-3.5 text-right">
                <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusBadge}">${r.status}</span>
              </td>
            </tr>
          `;
        }).join('');
      }

      // Filter pills for Payout History
      document.querySelectorAll('.history-filter').forEach(btn => {
        btn.addEventListener('click', () => {
          activeHistoryFilter = btn.dataset.historyFilter;
          document.querySelectorAll('.history-filter').forEach(b => {
            const sel = b === btn;
            b.setAttribute('aria-selected', String(sel));
            b.className = sel
              ? 'history-filter whitespace-nowrap rounded-lg bg-[#240859] px-3.5 py-1.5 text-xs font-bold text-[#F7C927] transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'history-filter whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#3A2A66] transition-all dark:text-[#EAE4FA]/80';
          });
          renderPayoutHistory(payoutHistory);
        });
      });

      // =====================================================
      // 5. DUAL PAYOUT FORM SUBMISSIONS
      // =====================================================
      function handlePayoutSubmit({ source, amountInput, methodInput, holderInput, destInput, submitBtn, defaultLabel }) {
        const amt = Number(amountInput.value);
        const holder = holderInput.value.trim();
        const dest = destInput.value.trim();
        const method = methodInput.value;

        if (!amt || amt <= 0) {
          showToast('Please enter a valid withdrawal amount.', 'error');
          amountInput.focus();
          return;
        }
        if (!holder || !dest) {
          showToast('Please fill in your account name and destination.', 'error');
          return;
        }

        const avail = source === 'Partnership' ? availablePartnershipBalance : availableIncomeBalance;
        if (avail <= 0 || amt > avail) {
          showToast(`Insufficient ${source.toLowerCase()} balance (${formatUSD(avail)} available).`, 'error');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner h-4 w-4 rounded-full border-2 border-current border-t-transparent"></span><span>Submitting...</span>`;

        // TODO: Connect Firebase/API withdrawal submission endpoint here.
        setTimeout(() => {
          const refId = `VX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
          payoutHistory.unshift({
            refId,
            source,
            method,
            holder,
            destination: dest,
            amount: amt,
            date: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
            status: 'Pending'
          });

          if (source === 'Partnership') {
            availablePartnershipBalance = Math.max(0, availablePartnershipBalance - amt);
          } else {
            availableIncomeBalance = Math.max(0, availableIncomeBalance - amt);
          }
          pendingPayoutsAmount += amt;

          updatePayoutKPIs({
            totalIncome: availableIncomeBalance,
            partnershipIncome: availablePartnershipBalance,
            totalWithdrawn: totalWithdrawnAmount,
            pendingPayouts: pendingPayoutsAmount
          });
          renderPayoutHistory(payoutHistory);

          amountInput.value = '';
          holderInput.value = '';
          destInput.value = '';
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>${defaultLabel}</span>`;
          showToast(`${source} payout request (${refId}) submitted!`);
        }, 700);
      }

      incomePayoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handlePayoutSubmit({
          source: 'Company Income',
          amountInput: document.getElementById('incomeAmount'),
          methodInput: document.getElementById('incomeMethod'),
          holderInput: document.getElementById('incomeHolder'),
          destInput: document.getElementById('incomeDestination'),
          submitBtn: submitIncomePayoutBtn,
          defaultLabel: 'Request Income Payout &rarr;'
        });
      });

      partnershipPayoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handlePayoutSubmit({
          source: 'Partnership',
          amountInput: document.getElementById('partnerAmount'),
          methodInput: document.getElementById('partnerMethod'),
          holderInput: document.getElementById('partnerHolder'),
          destInput: document.getElementById('partnerDestination'),
          submitBtn: submitPartnerPayoutBtn,
          defaultLabel: 'Request Partnership Payout &rarr;'
        });
      });

      // =====================================================
      // 6. LIVE PAYOUTS ACTIVITY FEED (JS Rotation + Global Hook)
      //    TODO: Replace simulated rotation array with live WebSocket / Firebase stream.
      // =====================================================
      const livePool = [
        { name: 'Chinedu Okafor', country: 'Nigeria', flag: '🇳🇬', amount: 145.00, color: '#240859' },
        { name: 'Hannah Brooks', country: 'United States', flag: '🇺🇸', amount: 320.50, color: '#047857' },
        { name: 'Oliver Grant', country: 'United Kingdom', flag: '🇬🇧', amount: 210.00, color: '#6D28D9' },
        { name: 'Kwame Mensah', country: 'Ghana', flag: '🇬🇭', amount: 95.00, color: '#B45309' },
        { name: 'Wanjiku Mwangi', country: 'Kenya', flag: '🇰🇪', amount: 180.00, color: '#1D4ED8' },
        { name: 'Thabo Mokoena', country: 'South Africa', flag: '🇿🇦', amount: 265.00, color: '#0F766E' },
        { name: 'Maya Patel', country: 'Canada', flag: '🇨🇦', amount: 410.25, color: '#7E22CE' },
        { name: 'Jerome Santos', country: 'Philippines', flag: '🇵🇭', amount: 128.00, color: '#0369A1' },
        { name: 'Aarav Sharma', country: 'India', flag: '🇮🇳', amount: 192.75, color: '#9D174D' },
        { name: 'Camila Silva', country: 'Brazil', flag: '🇧🇷', amount: 240.00, color: '#15803D' }
      ];

      let liveEntries = [
        { ...livePool[0], timestampMs: Date.now() - 120000 },
        { ...livePool[1], timestampMs: Date.now() - 300000 },
        { ...livePool[2], timestampMs: Date.now() - 480000 },
        { ...livePool[3], timestampMs: Date.now() - 660000 },
        { ...livePool[4], timestampMs: Date.now() - 900000 }
      ];
      let poolCursor = 5;

      function formatRelativeTime(ts) {
        const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
        if (diffSec < 15) return 'Just now';
        if (diffSec < 60) return `${diffSec}s ago`;
        const mins = Math.floor(diffSec / 60);
        if (mins < 60) return `${mins}m ago`;
        return `${Math.floor(mins / 60)}h ago`;
      }

      function getInitials(name) {
        return (name || 'VX')
          .split(' ')
          .map(p => p[0])
          .slice(0, 2)
          .join('')
          .toUpperCase();
      }

      function renderLiveFeed(animateFirst = false) {
        livePayoutsFeed.innerHTML = liveEntries.map((item, idx) => {
          const initials = getInitials(item.name);
          const animClass = animateFirst && idx === 0 ? 'feed-item-in' : '';
          return `
            <div class="${animClass} flex items-center justify-between gap-3 rounded-2xl border border-[#240859]/10 bg-white p-3 dark:border-white/10 dark:bg-[#1B0544]">
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-[11px] font-extrabold text-[#F7C927]"
                  style="background-color: ${item.color || '#240859'};"
                >
                  ${initials}
                </span>
                <div class="min-w-0">
                  <p class="truncate font-display text-xs font-bold text-[#1D0A45] dark:text-white">${item.name}</p>
                  <p class="truncate text-[11px] text-[#3A2A66]/75 dark:text-[#EAE4FA]/65">
                    <span aria-hidden="true">${item.flag || ''}</span> ${item.country}
                  </p>
                </div>
              </div>
              <div class="shrink-0 text-right">
                <span class="block font-display text-xs font-extrabold tabular-nums text-[#10B981]">+${formatUSD(item.amount)}</span>
                <span class="block text-[10px] font-medium tabular-nums text-[#3A2A66]/65 dark:text-[#EAE4FA]/55">${formatRelativeTime(item.timestampMs)}</span>
              </div>
            </div>
          `;
        }).join('');
      }

      /**
       * Global Backend Hook: Prepends a live payout entry to the activity feed.
       * @param {{ name: string, country: string, flag?: string, amount: number, color?: string }} entry
       */
      function pushLivePayout(entry) {
        if (!entry || !entry.name) return;
        liveEntries.unshift({
          name: entry.name,
          country: entry.country || 'Global',
          flag: entry.flag || '',
          amount: Number(entry.amount || 0),
          color: entry.color || '#240859',
          timestampMs: Date.now()
        });
        if (liveEntries.length > 8) liveEntries = liveEntries.slice(0, 8);
        renderLiveFeed(true);
      }

      // Smoothly rotate simulated global payouts every 6 seconds
      setInterval(() => {
        const next = livePool[poolCursor % livePool.length];
        poolCursor += 1;
        pushLivePayout(next);
      }, 6000);

      // Expose Global Backend-Ready Hooks
      window.updatePayoutKPIs = updatePayoutKPIs;
      window.renderPayoutHistory = renderPayoutHistory;
      window.pushLivePayout = pushLivePayout;

      // Initial clean empty-state render
      updatePayoutKPIs({ totalIncome: 0, partnershipIncome: 0, totalWithdrawn: 0, pendingPayouts: 0 });
      renderPayoutHistory(payoutHistory);
      renderLiveFeed(false);
    });
 