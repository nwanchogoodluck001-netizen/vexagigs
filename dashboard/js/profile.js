
    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 0. INITIALIZE ALL DOM REFERENCES FIRST (Zero TDZ Errors)
      // =====================================================
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const sunIcon = document.getElementById('sunIcon');
      const moonIcon = document.getElementById('moonIcon');
      const selectLightThemeBtn = document.getElementById('selectLightThemeBtn');
      const selectDarkThemeBtn = document.getElementById('selectDarkThemeBtn');
      const lightActiveBadge = document.getElementById('lightActiveBadge');
      const darkActiveBadge = document.getElementById('darkActiveBadge');

      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      const openDrawerBtn = document.getElementById('openDrawerBtn');
      const closeDrawerBtn = document.getElementById('closeDrawerBtn');

      const notifBtn = document.getElementById('notifBtn');
      const notifDropdown = document.getElementById('notifDropdown');
      const avatarBtn = document.getElementById('avatarBtn');
      const avatarDropdown = document.getElementById('avatarDropdown');
      const headerAvatarBadge = document.getElementById('headerAvatarBadge');
      const headerUserLabel = document.getElementById('headerUserLabel');

      // Personal Info DOM
      const personalInfoForm = document.getElementById('personalInfoForm');
      const avatarFileInput = document.getElementById('avatarFileInput');
      const avatarPreviewImg = document.getElementById('avatarPreviewImg');
      const avatarInitials = document.getElementById('avatarInitials');
      const removeAvatarBtn = document.getElementById('removeAvatarBtn');
      const fullNameInput = document.getElementById('fullNameInput');
      const usernameInput = document.getElementById('usernameInput');
      const emailInput = document.getElementById('emailInput');
      const emailStatusPill = document.getElementById('emailStatusPill');
      const phoneInput = document.getElementById('phoneInput');
      const countrySelect = document.getElementById('countrySelect');
      const bioInput = document.getElementById('bioInput');

      // Account Details DOM
      const accountDetailsForm = document.getElementById('accountDetailsForm');
      const payoutMethodSelect = document.getElementById('payoutMethodSelect');
      const bankNetworkInput = document.getElementById('bankNetworkInput');
      const accountHolderInput = document.getElementById('accountHolderInput');
      const accountNumberInput = document.getElementById('accountNumberInput');
      const swiftCodeInput = document.getElementById('swiftCodeInput');

      // Security DOM
      const securityForm = document.getElementById('securityForm');
      const currentPasswordInput = document.getElementById('currentPasswordInput');
      const newPasswordInput = document.getElementById('newPasswordInput');
      const confirmPasswordInput = document.getElementById('confirmPasswordInput');
      const pwStrengthBar = document.getElementById('pwStrengthBar');
      const pwStrengthLabel = document.getElementById('pwStrengthLabel');
      const twoFaToggleBtn = document.getElementById('twoFaToggleBtn');
      const twoFaStatusText = document.getElementById('twoFaStatusText');

      // Logout Modal DOM
      const logoutModal = document.getElementById('logoutModal');
      const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
      const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');
      const toastContainer = document.getElementById('toastContainer');

      // =====================================================
      // 1. TOAST HELPER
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
        }, 3000);
      }

      // =====================================================
      // 2. DUAL THEME SYSTEM (persisted via vexagigs-theme)
      // =====================================================
      function applyTheme(theme) {
        const isDark = theme === 'dark';
        htmlEl.classList.toggle('dark', isDark);
        htmlEl.classList.toggle('light', !isDark);
        localStorage.setItem('vexagigs-theme', theme);
        sunIcon.classList.toggle('hidden', !isDark);
        moonIcon.classList.toggle('hidden', isDark);
        themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to Cream Light Mode' : 'Switch to Royal Purple Dark Mode');

        // Sync Appearance selector cards
        lightActiveBadge.classList.toggle('hidden', isDark);
        darkActiveBadge.classList.toggle('hidden', !isDark);
        selectLightThemeBtn.classList.toggle('border-[#240859]', !isDark);
        selectLightThemeBtn.classList.toggle('border-[#240859]/15', isDark);
        selectDarkThemeBtn.classList.toggle('border-[#F7C927]', isDark);
        selectDarkThemeBtn.classList.toggle('border-[#240859]/15', !isDark);
      }

      applyTheme(localStorage.getItem('vexagigs-theme') || 'light');
      themeToggleBtn.addEventListener('click', () => applyTheme(htmlEl.classList.contains('dark') ? 'light' : 'dark'));
      selectLightThemeBtn.addEventListener('click', () => {
        applyTheme('light');
        showToast('Cream Light Mode activated');
      });
      selectDarkThemeBtn.addEventListener('click', () => {
        applyTheme('dark');
        showToast('Royal Purple Dark Mode activated');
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

      // =====================================================
      // 3. QUICK-JUMP SECTION PILL ACTIVE HIGHLIGHT
      // =====================================================
      document.querySelectorAll('.section-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('.section-pill').forEach(p => {
            if (p.dataset.sectionLink === 'session-logout') return;
            const isSel = p === pill;
            p.className = isSel
              ? 'section-pill shrink-0 whitespace-nowrap rounded-xl bg-[#240859] px-4 py-2.5 text-xs font-bold text-[#F7C927] shadow-sm transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'section-pill shrink-0 whitespace-nowrap rounded-xl border border-[#240859]/12 bg-[#FFF9DC] px-4 py-2.5 text-xs font-semibold text-[#3A2A66] transition-all hover:border-[#240859]/30 dark:border-white/10 dark:bg-[#240859] dark:text-[#EAE4FA]/85 dark:hover:border-white/25';
          });
        });
      });

      // =====================================================
      // 4. PERSONAL INFORMATION & AVATAR PREVIEW
      // =====================================================
      function updateInitialsDisplay(name) {
        const clean = (name || '').trim();
        const initials = clean
          ? clean.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase()
          : 'VX';
        avatarInitials.textContent = initials;
        headerAvatarBadge.textContent = initials;
        headerUserLabel.textContent = clean ? clean.split(/\s+/)[0] : 'Account';
      }

      fullNameInput.addEventListener('input', () => updateInitialsDisplay(fullNameInput.value));

      avatarFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const ext = file.name.split('.').pop().toLowerCase();
        if (!['png', 'jpg', 'jpeg'].includes(ext)) {
          showToast('Please select a PNG or JPG image.', 'error');
          return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
          avatarPreviewImg.src = ev.target.result;
          avatarPreviewImg.classList.remove('hidden');
          avatarInitials.classList.add('hidden');
          removeAvatarBtn.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
      });

      removeAvatarBtn.addEventListener('click', () => {
        avatarFileInput.value = '';
        avatarPreviewImg.src = '';
        avatarPreviewImg.classList.add('hidden');
        avatarInitials.classList.remove('hidden');
        removeAvatarBtn.classList.add('hidden');
      });

      personalInfoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!fullNameInput.value.trim()) {
          showToast('Please enter your full name.', 'error');
          fullNameInput.focus();
          return;
        }
        // TODO: Connect Firebase/API profile update endpoint here
        showToast('Personal information saved!');
      });

      // =====================================================
      // 5. ACCOUNT DETAILS FORM
      // =====================================================
      accountDetailsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!accountHolderInput.value.trim() || !accountNumberInput.value.trim()) {
          showToast('Enter account holder name and account/wallet number.', 'error');
          return;
        }
        // TODO: Connect Firebase/API default payout account update here
        showToast('Default payout account saved!');
      });

      // =====================================================
      // 6. SECURITY & PASSWORD (Show/Hide, Strength Meter, 2FA)
      // =====================================================
      document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
        btn.addEventListener('click', () => {
          const input = document.getElementById(btn.dataset.togglePw);
          if (!input) return;
          input.type = input.type === 'password' ? 'text' : 'password';
        });
      });

      newPasswordInput.addEventListener('input', () => {
        const val = newPasswordInput.value;
        let score = 0;
        if (val.length >= 6) score++;
        if (val.length >= 10) score++;
        if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        if (!val) {
          pwStrengthBar.style.width = '0%';
          pwStrengthLabel.textContent = '';
        } else if (score <= 1) {
          pwStrengthBar.style.width = '33%';
          pwStrengthBar.className = 'h-full rounded-full bg-[#F43F5E] transition-all duration-300';
          pwStrengthLabel.textContent = 'Weak';
          pwStrengthLabel.className = 'text-[10px] font-bold text-[#F43F5E]';
        } else if (score <= 2) {
          pwStrengthBar.style.width = '66%';
          pwStrengthBar.className = 'h-full rounded-full bg-[#F7C927] transition-all duration-300';
          pwStrengthLabel.textContent = 'Fair';
          pwStrengthLabel.className = 'text-[10px] font-bold text-amber-600 dark:text-[#F7C927]';
        } else {
          pwStrengthBar.style.width = '100%';
          pwStrengthBar.className = 'h-full rounded-full bg-[#10B981] transition-all duration-300';
          pwStrengthLabel.textContent = 'Strong';
          pwStrengthLabel.className = 'text-[10px] font-bold text-[#10B981]';
        }
      });

      // 2FA Switch Persistence
      function setToggleVisual(btn, enabled) {
        btn.setAttribute('aria-checked', String(enabled));
        const thumb = btn.querySelector('.toggle-thumb');
        btn.classList.toggle('bg-[#10B981]', enabled);
        btn.classList.toggle('bg-[#240859]/20', !enabled);
        btn.classList.toggle('dark:bg-white/15', !enabled);
        if (thumb) thumb.classList.toggle('translate-x-5', enabled);
      }

      let twoFaEnabled = localStorage.getItem('vexagigs_2fa_enabled') === 'true';
      function syncTwoFaUI() {
        setToggleVisual(twoFaToggleBtn, twoFaEnabled);
        twoFaStatusText.textContent = twoFaEnabled
          ? 'Enabled • Extra verification active (ready for backend sync)'
          : 'Disabled • Ready to connect to backend authenticator';
      }
      syncTwoFaUI();
      twoFaToggleBtn.addEventListener('click', () => {
        twoFaEnabled = !twoFaEnabled;
        localStorage.setItem('vexagigs_2fa_enabled', String(twoFaEnabled));
        syncTwoFaUI();
        showToast(twoFaEnabled ? '2FA preference enabled' : '2FA preference disabled', 'info');
      });

      securityForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!currentPasswordInput.value) {
          showToast('Please enter your current password.', 'error');
          currentPasswordInput.focus();
          return;
        }
        if (newPasswordInput.value.length < 6) {
          showToast('New password must be at least 6 characters.', 'error');
          newPasswordInput.focus();
          return;
        }
        if (newPasswordInput.value !== confirmPasswordInput.value) {
          showToast('New passwords do not match.', 'error');
          confirmPasswordInput.focus();
          return;
        }
        // TODO: Connect Firebase Auth updatePassword() here
        currentPasswordInput.value = '';
        newPasswordInput.value = '';
        confirmPasswordInput.value = '';
        pwStrengthBar.style.width = '0%';
        pwStrengthLabel.textContent = '';
        showToast('Password updated successfully!');
      });

      // =====================================================
      // 7. NOTIFICATIONS PREFERENCES (persisted via vexagigs_notif_prefs)
      // =====================================================
      const STORAGE_NOTIF = 'vexagigs_notif_prefs';
      let notifPrefs = JSON.parse(localStorage.getItem(STORAGE_NOTIF) || '{"gigs":true,"signals":true,"payouts":true,"marketing":false}');

      document.querySelectorAll('.notif-toggle').forEach(btn => {
        const key = btn.dataset.notifKey;
        setToggleVisual(btn, Boolean(notifPrefs[key]));
        btn.addEventListener('click', () => {
          notifPrefs[key] = !notifPrefs[key];
          localStorage.setItem(STORAGE_NOTIF, JSON.stringify(notifPrefs));
          setToggleVisual(btn, Boolean(notifPrefs[key]));
        });
      });

      // =====================================================
      // 8. LOGOUT CONFIRMATION MODAL
      // =====================================================
      function openLogoutModal() {
        closeDrawer();
        logoutModal.classList.remove('hidden');
        logoutModal.classList.add('flex');
      }
      function closeLogoutModal() {
        logoutModal.classList.add('hidden');
        logoutModal.classList.remove('flex');
      }

      document.querySelectorAll('[data-open-logout]').forEach(btn => btn.addEventListener('click', openLogoutModal));
      cancelLogoutBtn.addEventListener('click', closeLogoutModal);
      logoutModal.addEventListener('click', (e) => { if (e.target === logoutModal) closeLogoutModal(); });
      confirmLogoutBtn.addEventListener('click', () => {
        // TODO: Connect Firebase signOut() / clear auth tokens here
        closeLogoutModal();
        showToast('Signed out successfully', 'info');
        window.location.href = '../auth/login.html';
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeLogoutModal();
          closeDrawer();
        }
      });

      // =====================================================
      // 9. BACKEND-READY GLOBAL HOOKS
      // =====================================================
      /**
       * Populates Personal Information & Account Details fields from backend data.
       * // TODO: Call this after fetching the authenticated user profile from Firebase/API.
       */
      function populateSettingsProfile(profile = {}) {
        if (profile.fullName !== undefined) fullNameInput.value = profile.fullName;
        if (profile.username !== undefined) usernameInput.value = profile.username;
        if (profile.email !== undefined) emailInput.value = profile.email;
        if (profile.phone !== undefined) phoneInput.value = profile.phone;
        if (profile.country !== undefined) countrySelect.value = profile.country;
        if (profile.bio !== undefined) bioInput.value = profile.bio;
        if (profile.emailVerified) {
          emailStatusPill.textContent = 'Verified';
          emailStatusPill.className = 'rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-bold text-[#10B981]';
        }
        if (profile.accountDetails) {
          const ad = profile.accountDetails;
          if (ad.method) payoutMethodSelect.value = ad.method;
          if (ad.bankNetwork !== undefined) bankNetworkInput.value = ad.bankNetwork;
          if (ad.holderName !== undefined) accountHolderInput.value = ad.holderName;
          if (ad.accountNumber !== undefined) accountNumberInput.value = ad.accountNumber;
          if (ad.swiftCode !== undefined) swiftCodeInput.value = ad.swiftCode;
        }
        updateInitialsDisplay(fullNameInput.value);
      }

      /**
       * Returns structured JSON payload of all current settings fields.
       */
      function getSettingsPayload() {
        return {
          personalInfo: {
            fullName: fullNameInput.value.trim(),
            username: usernameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            country: countrySelect.value,
            bio: bioInput.value.trim()
          },
          accountDetails: {
            method: payoutMethodSelect.value,
            bankNetwork: bankNetworkInput.value.trim(),
            holderName: accountHolderInput.value.trim(),
            accountNumber: accountNumberInput.value.trim(),
            swiftCode: swiftCodeInput.value.trim()
          },
          security: { twoFaEnabled },
          preferences: {
            theme: localStorage.getItem('vexagigs-theme') || 'light',
            notifications: { ...notifPrefs }
          }
        };
      }

      window.populateSettingsProfile = populateSettingsProfile;
      window.getSettingsPayload = getSettingsPayload;
    });
