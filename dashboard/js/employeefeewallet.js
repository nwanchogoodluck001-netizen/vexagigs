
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

      const walletStatusPill = document.getElementById('walletStatusPill');
      const walletStatusDot = document.getElementById('walletStatusDot');
      const walletStatusPillText = document.getElementById('walletStatusPillText');

      const dollarWalletBalance = document.getElementById('dollarWalletBalance');
      const walletNairaPaid = document.getElementById('walletNairaPaid');
      const walletExchangeRate = document.getElementById('walletExchangeRate');
      const walletConversionStatus = document.getElementById('walletConversionStatus');

      const submitEmploymentBtn = document.getElementById('submitEmploymentBtn');
      const submitEmploymentBtnText = document.getElementById('submitEmploymentBtnText');
      const toastContainer = document.getElementById('toastContainer');

      const STORAGE_KEY_SUBMITTED = 'vexagigs_employment_submitted';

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
      // 2. TOAST HELPER
      // =====================================================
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
      // 3. BACKEND-READY GLOBAL HOOK: setEmployeeDollarWallet
      // =====================================================
      /**
       * Populates the USD balance, Naira paid amount, applied exchange rate, and conversion status.
       * // TODO: Connect Firebase/API wallet fetch endpoint to call this on load.
       */
      function setEmployeeDollarWallet({
        usdBalance = 0,
        nairaPaid = 0,
        exchangeRate = '',
        status = 'Awaiting sync'
      } = {}) {
        const usdNum = Number(usdBalance || 0);
        const ngnNum = Number(nairaPaid || 0);

        dollarWalletBalance.textContent = `$${usdNum.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`;
        walletNairaPaid.textContent = `\u20A6${ngnNum.toLocaleString('en-NG', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`;
        walletExchangeRate.textContent = exchangeRate ? String(exchangeRate) : '\u2014';
        walletConversionStatus.textContent = status || 'Awaiting sync';
      }

      // =====================================================
      // 4. BACKEND-READY GLOBAL HOOK: setEmploymentStatus
      // =====================================================
      /**
       * Switches visual states between 'ready', 'submitting', 'submitted', and 'employed'.
       * // TODO: Connect Firebase/API employment status listener here.
       */
      function setEmploymentStatus(status = 'ready') {
        const normalized = ['ready', 'submitting', 'submitted', 'employed'].includes(status) ? status : 'ready';

        if (normalized === 'ready') {
          walletStatusPill.className = 'inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#10B981]/30 bg-white px-4 py-2 text-xs font-bold text-[#1D0A45] shadow-sm dark:border-[#10B981]/30 dark:bg-[#240859] dark:text-white';
          walletStatusDot.className = 'status-dot-pulse h-2 w-2 rounded-full bg-[#10B981]';
          walletStatusPillText.textContent = 'USD Wallet Ready';
          submitEmploymentBtn.disabled = false;
          submitEmploymentBtn.innerHTML = `<span id="submitEmploymentBtnText">Submit to get employed at VexaGigs</span>`;
        } else if (normalized === 'submitting') {
          walletStatusPillText.textContent = 'Submitting Request...';
          walletStatusDot.className = 'status-dot-pulse h-2 w-2 rounded-full bg-[#F7C927]';
          submitEmploymentBtn.disabled = true;
          submitEmploymentBtn.innerHTML = `<span class="spinner h-4 w-4 rounded-full border-2 border-current border-t-transparent"></span><span>Submitting...</span>`;
        } else if (normalized === 'submitted') {
          localStorage.setItem(STORAGE_KEY_SUBMITTED, 'submitted');
          walletStatusPill.className = 'inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#F7C927]/40 bg-white px-4 py-2 text-xs font-bold text-[#1D0A45] shadow-sm dark:border-[#F7C927]/40 dark:bg-[#240859] dark:text-[#F7C927]';
          walletStatusDot.className = 'h-2 w-2 rounded-full bg-[#F7C927]';
          walletStatusPillText.textContent = 'Submitted for Employment';
          submitEmploymentBtn.disabled = true;
          submitEmploymentBtn.innerHTML = `<span id="submitEmploymentBtnText">Employment Request Submitted &#10003;</span>`;
        } else if (normalized === 'employed') {
          localStorage.setItem(STORAGE_KEY_SUBMITTED, 'employed');
          walletStatusPill.className = 'inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-4 py-2 text-xs font-bold text-[#047857] shadow-sm dark:text-[#6EE7B7]';
          walletStatusDot.className = 'h-2 w-2 rounded-full bg-[#10B981]';
          walletStatusPillText.textContent = 'Employed at VexaGigs';
          submitEmploymentBtn.disabled = true;
          submitEmploymentBtn.innerHTML = `<span id="submitEmploymentBtnText">Employed &#10003; Workspace Unlocked</span>`;
        }
      }

      // =====================================================
      // 5. SUBMIT TO GET EMPLOYED ACTION
      // =====================================================
      submitEmploymentBtn.addEventListener('click', () => {
        if (submitEmploymentBtn.disabled) return;
        setEmploymentStatus('submitting');

        // TODO: Connect Firebase/API employment submission endpoint here.
        setTimeout(() => {
          setEmploymentStatus('submitted');
          showToast('Employment request submitted! Our team will finalize your onboarding.');
        }, 700);
      });

      // Expose Global Backend-Ready Hooks
      window.setEmployeeDollarWallet = setEmployeeDollarWallet;
      window.setEmploymentStatus = setEmploymentStatus;

      // Initial clean empty-state render & restore saved status
      setEmployeeDollarWallet({ usdBalance: 0, nairaPaid: 0, exchangeRate: '', status: 'Awaiting sync' });
      const savedEmploymentState = localStorage.getItem(STORAGE_KEY_SUBMITTED);
      if (savedEmploymentState === 'submitted' || savedEmploymentState === 'employed') {
        setEmploymentStatus(savedEmploymentState);
      } else {
        setEmploymentStatus('ready');
      }
    });
