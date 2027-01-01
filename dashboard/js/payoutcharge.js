  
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

      const chargeBankName = document.getElementById('chargeBankName');
      const chargeAccountName = document.getElementById('chargeAccountName');
      const chargeAccountNumber = document.getElementById('chargeAccountNumber');
      const chargeAmountDisplay = document.getElementById('chargeAmountDisplay');
      const copyChargeAccountBtn = document.getElementById('copyChargeAccountBtn');
      const copyChargeAccountBtnText = document.getElementById('copyChargeAccountBtnText');

      const chargeStatusDot = document.getElementById('chargeStatusDot');
      const chargeStatusPillText = document.getElementById('chargeStatusPillText');
      const chargeStatusBanner = document.getElementById('chargeStatusBanner');
      const chargeStatusIcon = document.getElementById('chargeStatusIcon');
      const chargeStatusTitle = document.getElementById('chargeStatusTitle');
      const chargeStatusMessage = document.getElementById('chargeStatusMessage');

      const payoutChargeForm = document.getElementById('payoutChargeForm');
      const receiptDropzone = document.getElementById('receiptDropzone');
      const receiptFileInput = document.getElementById('receiptFileInput');
      const receiptPreviewPill = document.getElementById('receiptPreviewPill');
      const receiptThumbImg = document.getElementById('receiptThumbImg');
      const receiptPdfIcon = document.getElementById('receiptPdfIcon');
      const receiptFileName = document.getElementById('receiptFileName');
      const receiptFileSize = document.getElementById('receiptFileSize');
      const removeReceiptBtn = document.getElementById('removeReceiptBtn');
      const senderRefInput = document.getElementById('senderRefInput');
      const submitChargeBtn = document.getElementById('submitChargeBtn');
      const toastContainer = document.getElementById('toastContainer');

      // Internal state
      const STORAGE_KEY_STATUS = 'vexagigs_payout_charge_status';
      let currentAccountNumber = '';
      let attachedFile = null;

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
      // 2. TOAST & CLIPBOARD HELPERS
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

      function copyTextSafe(text) {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (err) {
          ok = false;
        }
        document.body.removeChild(temp);
        return ok;
      }

      // =====================================================
      // 3. BANK ACCOUNT DETAILS & COPY BUTTON
      // =====================================================
      /**
       * Global Backend Hook: Populates tax & bank charge account details.
       * // TODO: Connect Firebase/API bank details fetch endpoint here.
       */
      function setPayoutChargeBankDetails({ bankName = '', accountName = '', accountNumber = '', amount = null } = {}) {
        chargeBankName.textContent = bankName || 'Assigned by backend';
        chargeAccountName.textContent = accountName || 'Assigned by backend';
        currentAccountNumber = accountNumber || '';
        chargeAccountNumber.textContent = currentAccountNumber || '—';

        if (amount !== null && amount !== undefined && amount !== '') {
          chargeAmountDisplay.textContent = String(amount);
        } else {
          chargeAmountDisplay.textContent = '—';
        }
      }

      copyChargeAccountBtn.addEventListener('click', () => {
        if (!currentAccountNumber) {
          showToast('Account number will appear once assigned.', 'info');
          return;
        }
        copyTextSafe(currentAccountNumber);
        copyChargeAccountBtnText.textContent = 'Copied \u2713';
        showToast('Account number copied!');
        setTimeout(() => {
          copyChargeAccountBtnText.textContent = 'Copy';
        }, 2000);
      });

      // =====================================================
      // 4. STATUS VISUAL STATES ('unpaid' | 'pending_review' | 'approved' | 'rejected')
      // =====================================================
      /**
       * Global Backend Hook: Updates visual clearance status.
       * // TODO: Connect Firebase/API verification status listener here.
       */
      function setPayoutChargeStatus(status = 'unpaid') {
        const normalized = ['unpaid', 'pending_review', 'approved', 'rejected'].includes(status) ? status : 'unpaid';
        localStorage.setItem(STORAGE_KEY_STATUS, normalized);

        if (normalized === 'unpaid') {
          chargeStatusDot.className = 'h-2 w-2 rounded-full bg-[#F7C927]';
          chargeStatusPillText.textContent = 'Payout Clearance';
          chargeStatusBanner.classList.add('hidden');
          submitChargeBtn.disabled = false;
          submitChargeBtn.innerHTML = `<span id="submitChargeBtnText">Submit payment</span>`;
          return;
        }

        chargeStatusBanner.classList.remove('hidden');

        if (normalized === 'pending_review') {
          chargeStatusDot.className = 'h-2 w-2 rounded-full bg-[#F59E0B]';
          chargeStatusPillText.textContent = 'Pending Review';
          chargeStatusBanner.className = 'rounded-2xl border border-[#F59E0B]/35 bg-[#F59E0B]/12 px-5 py-4 shadow-sm text-[#78350F] dark:text-[#FDE68A]';
          chargeStatusIcon.className = 'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/20 text-[#D97706] dark:text-[#FBBF24]';
          chargeStatusIcon.innerHTML = `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
          chargeStatusTitle.textContent = 'Payment receipt submitted — Pending Review';
          chargeStatusMessage.textContent = 'Our team is reviewing your tax and bank charge receipt. Once cleared, your payout will proceed automatically.';
          submitChargeBtn.disabled = true;
          submitChargeBtn.innerHTML = `<span id="submitChargeBtnText">Pending Review</span>`;
        } else if (normalized === 'approved') {
          chargeStatusDot.className = 'h-2 w-2 rounded-full bg-[#10B981]';
          chargeStatusPillText.textContent = 'Cleared';
          chargeStatusBanner.className = 'rounded-2xl border border-[#10B981]/35 bg-[#10B981]/12 px-5 py-4 shadow-sm text-[#065F46] dark:text-[#A7F3D0]';
          chargeStatusIcon.className = 'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/20 text-[#10B981]';
          chargeStatusIcon.innerHTML = `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
          chargeStatusTitle.textContent = 'Tax & Bank Charges Cleared';
          chargeStatusMessage.textContent = 'Your payment has been verified. Your payout is now cleared to proceed.';
          submitChargeBtn.disabled = true;
          submitChargeBtn.innerHTML = `<span id="submitChargeBtnText">Cleared &#10003; Payout Proceeding</span>`;
        } else if (normalized === 'rejected') {
          chargeStatusDot.className = 'h-2 w-2 rounded-full bg-[#F43F5E]';
          chargeStatusPillText.textContent = 'Action Required';
          chargeStatusBanner.className = 'rounded-2xl border border-[#F43F5E]/35 bg-[#F43F5E]/12 px-5 py-4 shadow-sm text-[#881337] dark:text-[#FECDD3]';
          chargeStatusIcon.className = 'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F43F5E]/20 text-[#F43F5E]';
          chargeStatusIcon.innerHTML = `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
          chargeStatusTitle.textContent = 'Receipt Verification Rejected';
          chargeStatusMessage.textContent = 'We could not confirm this transfer receipt. Please upload a clearer receipt from a standard Nigerian bank app and resubmit.';
          submitChargeBtn.disabled = false;
          submitChargeBtn.innerHTML = `<span id="submitChargeBtnText">Resubmit payment</span>`;
        }
      }

      // =====================================================
      // 5. RECEIPT DRAG & DROP UPLOADER
      // =====================================================
      function clearReceipt() {
        attachedFile = null;
        receiptFileInput.value = '';
        receiptPreviewPill.classList.add('hidden');
        receiptPreviewPill.classList.remove('flex');
        receiptThumbImg.src = '';
        receiptThumbImg.classList.add('hidden');
        receiptPdfIcon.classList.add('hidden');
        receiptPdfIcon.classList.remove('flex');
      }

      function handleReceiptFile(file) {
        if (!file) return;
        const allowedTypes = ['image/png', 'image/jpeg', 'application/pdf'];
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        if (!allowedTypes.includes(file.type) && !['png', 'jpg', 'jpeg', 'pdf'].includes(ext)) {
          showToast('Please upload a PNG, JPG, or PDF receipt.', 'error');
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          showToast('Receipt file must be 10MB or smaller.', 'error');
          return;
        }

        attachedFile = file;
        receiptFileName.textContent = file.name;
        receiptFileSize.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;

        if (file.type === 'application/pdf' || ext === 'pdf') {
          receiptThumbImg.classList.add('hidden');
          receiptPdfIcon.classList.remove('hidden');
          receiptPdfIcon.classList.add('flex');
        } else {
          receiptPdfIcon.classList.add('hidden');
          receiptPdfIcon.classList.remove('flex');
          const reader = new FileReader();
          reader.onload = (ev) => {
            receiptThumbImg.src = ev.target.result;
            receiptThumbImg.classList.remove('hidden');
          };
          reader.readAsDataURL(file);
        }

        receiptPreviewPill.classList.remove('hidden');
        receiptPreviewPill.classList.add('flex');
      }

      receiptDropzone.addEventListener('click', () => receiptFileInput.click());
      receiptDropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          receiptFileInput.click();
        }
      });
      receiptFileInput.addEventListener('change', (e) => handleReceiptFile(e.target.files[0]));
      ['dragenter', 'dragover'].forEach(ev => {
        receiptDropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          receiptDropzone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'drop'].forEach(ev => {
        receiptDropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          receiptDropzone.classList.remove('is-dragover');
        });
      });
      receiptDropzone.addEventListener('drop', (e) => {
        handleReceiptFile(e.dataTransfer.files[0]);
      });
      removeReceiptBtn.addEventListener('click', clearReceipt);

      // =====================================================
      // 6. FORM SUBMISSION ("Submit payment")
      // =====================================================
      payoutChargeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!attachedFile) {
          showToast('Please upload your payment receipt first.', 'error');
          receiptDropzone.focus();
          return;
        }

        submitChargeBtn.disabled = true;
        submitChargeBtn.innerHTML = `<span class="spinner h-4 w-4 rounded-full border-2 border-current border-t-transparent"></span><span>Submitting...</span>`;

        // TODO: Connect Firebase/API receipt upload to storage & submission record creation here.
        // Payload available: { file: attachedFile, senderReference: senderRefInput.value.trim() }
        setTimeout(() => {
          setPayoutChargeStatus('pending_review');
          showToast('Payment receipt submitted! Awaiting review.');
        }, 700);
      });

      // Expose Backend-Ready Global Hooks
      window.setPayoutChargeBankDetails = setPayoutChargeBankDetails;
      window.setPayoutChargeStatus = setPayoutChargeStatus;

      // Initial render (clean backend-ready defaults + persisted status)
      setPayoutChargeBankDetails({ bankName: '', accountName: '', accountNumber: '', amount: null });
      const savedStatus = localStorage.getItem(STORAGE_KEY_STATUS) || 'unpaid';
      setPayoutChargeStatus(savedStatus);
    });
