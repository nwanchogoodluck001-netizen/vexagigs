
    document.addEventListener('DOMContentLoaded', () => {
      if (window.AOS) {
        AOS.init({ once: true, duration: 600, easing: 'ease-out-cubic' });
      }

      let currentStep = 1;
      const stepLabels = {
        1: 'Step 1 of 3 — Identity & Contact',
        2: 'Step 2 of 3 — Location & Account Credentials',
        3: 'Step 3 of 3 — Talent Verification & Submission'
      };
      const errorBox = document.getElementById('form-error');
      const topProgressBar = document.getElementById('top-progress-bar');
      const stepLabelEl = document.getElementById('step-label');
      const stepPctEl = document.getElementById('step-pct');

      const fullName = document.getElementById('fullName');
      const nickname = document.getElementById('nickname');
      const email = document.getElementById('email');
      const dob = document.getElementById('dob');
      const password = document.getElementById('password');
      const countryValue = document.getElementById('countryValue');

      function showError(msg) {
        errorBox.textContent = msg;
        errorBox.classList.remove('hidden');
      }
      function clearError() {
        errorBox.textContent = '';
        errorBox.classList.add('hidden');
      }

      function goToStep(step) {
        clearError();
        currentStep = step;

        [1, 2, 3].forEach(n => {
          const panel = document.getElementById(`panel-step-${n}`);
          const rail = document.getElementById(`rail-step-${n}`);
          const badge = rail.querySelector('.rail-badge');

          panel.classList.toggle('is-active', n === step);

          if (n < step) {
            rail.classList.remove('opacity-60');
            badge.className = 'rail-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#240859] bg-[#240859] font-display text-sm font-extrabold text-[#F7C927]';
            badge.innerHTML = '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
          } else if (n === step) {
            rail.classList.remove('opacity-60');
            badge.className = 'rail-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#F7C927] bg-[#F7C927]/25 font-display text-sm font-extrabold text-[#1D0A45]';
            badge.textContent = String(n);
          } else {
            rail.classList.add('opacity-60');
            badge.className = 'rail-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#240859]/25 bg-white/60 font-display text-sm font-extrabold text-[#3A2A66]';
            badge.textContent = String(n);
          }
        });

        const pct = step === 1 ? 33 : step === 2 ? 66 : 100;
        topProgressBar.style.width = `${pct}%`;
        stepLabelEl.textContent = stepLabels[step];
        stepPctEl.textContent = `${pct}%`;
      }

      function isEmailValid(val) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
      }
      fullName.addEventListener('input', () => {
        document.getElementById('check-fullName').classList.toggle('hidden', fullName.value.trim().length < 2);
      });
      nickname.addEventListener('input', () => {
        document.getElementById('check-nickname').classList.toggle('hidden', nickname.value.trim().length < 2);
      });
      email.addEventListener('input', () => {
        const valid = isEmailValid(email.value);
        document.getElementById('check-email').classList.toggle('hidden', !valid);
        email.classList.toggle('border-emerald-600/60', valid);
      });

      function validateStep1() {
        if (fullName.value.trim().length < 2) { showError('Please enter your Full Legal Name.'); fullName.focus(); return false; }
        if (nickname.value.trim().length < 2) { showError('Please enter a Nickname or Display Name.'); nickname.focus(); return false; }
        if (!isEmailValid(email.value)) { showError('Please enter a valid working email address.'); email.focus(); return false; }
        return true;
      }

      function validateStep2() {
        if (!countryValue.value) { showError('Please select your country.'); document.getElementById('countryTrigger').focus(); return false; }
        if (!dob.value) { showError('Please select your date of birth.'); dob.focus(); return false; }
        if (password.value.length < 8) { showError('Please create a password with at least 8 characters.'); password.focus(); return false; }
        return true;
      }

      document.getElementById('next-to-2').addEventListener('click', () => { if (validateStep1()) goToStep(2); });
      document.getElementById('back-to-1').addEventListener('click', () => goToStep(1));
      document.getElementById('next-to-3').addEventListener('click', () => { if (validateStep2()) goToStep(3); });
      document.getElementById('back-to-2').addEventListener('click', () => goToStep(2));

      document.getElementById('apply-form').addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.id !== 'countrySearch') {
          if (currentStep === 1) { e.preventDefault(); if (validateStep1()) goToStep(2); }
          else if (currentStep === 2) { e.preventDefault(); if (validateStep2()) goToStep(3); }
        }
      });

      // Custom Searchable Country Dropdown
      const countries = [
        { name: 'Nigeria', flag: '🇳🇬' },
        { name: 'Kenya', flag: '🇰🇪' },
        { name: 'Ghana', flag: '🇬🇭' },
        { name: 'South Africa', flag: '🇿🇦' },
        { name: 'Rwanda', flag: '🇷🇼' },
        { name: 'Egypt', flag: '🇪🇬' },
        { name: 'Uganda', flag: '🇺🇬' },
        { name: 'Tanzania', flag: '🇹🇿' },
        { name: 'Cameroon', flag: '🇨🇲' },
        { name: 'Ethiopia', flag: '🇪🇹' },
        { name: 'Morocco', flag: '🇲🇦' },
        { name: 'Senegal', flag: '🇸🇳' },
        { name: 'United States', flag: '🇺🇸' },
        { name: 'United Kingdom', flag: '🇬🇧' },
        { name: 'Canada', flag: '🇨🇦' }
      ];
      const countryTrigger = document.getElementById('countryTrigger');
      const countryDropdown = document.getElementById('countryDropdown');
      const countrySearch = document.getElementById('countrySearch');
      const countryList = document.getElementById('countryList');
      const countrySelectedText = document.getElementById('countrySelectedText');

      function renderCountries(filter = '') {
        const q = filter.trim().toLowerCase();
        const matches = countries.filter(c => c.name.toLowerCase().includes(q));
        if (!matches.length) {
          countryList.innerHTML = '<li class="px-3 py-2 text-xs text-[#3A2A66]/60">No country found</li>';
          return;
        }
        countryList.innerHTML = matches.map(c => `
          <li role="option" data-country="${c.name}" data-flag="${c.flag}" class="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[#1D0A45] transition-colors hover:bg-[#240859] hover:text-[#F7C927]">
            <span class="text-base">${c.flag}</span>
            <span>${c.name}</span>
          </li>
        `).join('');
        countryList.querySelectorAll('[data-country]').forEach(item => {
          item.addEventListener('click', () => {
            countryValue.value = item.dataset.country;
            countrySelectedText.textContent = `${item.dataset.flag}  ${item.dataset.country}`;
            countrySelectedText.classList.remove('text-[#3A2A66]/55');
            countrySelectedText.classList.add('text-[#1D0A45]', 'font-semibold');
            countryDropdown.classList.add('hidden');
            countryTrigger.setAttribute('aria-expanded', 'false');
            clearError();
          });
        });
      }
      renderCountries();

      countryTrigger.addEventListener('click', () => {
        const willOpen = countryDropdown.classList.contains('hidden');
        countryDropdown.classList.toggle('hidden', !willOpen);
        countryTrigger.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) { countrySearch.value = ''; renderCountries(); countrySearch.focus(); }
      });
      countrySearch.addEventListener('input', () => renderCountries(countrySearch.value));
      document.addEventListener('click', e => {
        if (!countryTrigger.contains(e.target) && !countryDropdown.contains(e.target)) {
          countryDropdown.classList.add('hidden');
          countryTrigger.setAttribute('aria-expanded', 'false');
        }
      });

      // Password Visibility Toggle & 4-Bar Strength Meter
      const togglePassword = document.getElementById('togglePassword');
      const eyeIcon = document.getElementById('eyeIcon');
      togglePassword.addEventListener('click', () => {
        const isPwd = password.type === 'password';
        password.type = isPwd ? 'text' : 'password';
        eyeIcon.innerHTML = isPwd
          ? '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>'
          : '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
      });

      const strBars = [1, 2, 3, 4].map(n => document.getElementById(`str-${n}`));
      const strLabel = document.getElementById('str-label');
      password.addEventListener('input', () => {
        const v = password.value;
        let score = 0;
        if (v.length >= 8) score++;
        if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
        if (/\d/.test(v)) score++;
        if (/[^A-Za-z0-9]/.test(v)) score++;

        const styles = [
          { label: '—', color: 'bg-[#240859]/10', text: 'text-[#3A2A66]/60' },
          { label: 'Weak', color: 'bg-red-500', text: 'text-red-600' },
          { label: 'Fair', color: 'bg-amber-500', text: 'text-amber-700' },
          { label: 'Good', color: 'bg-[#240859]', text: 'text-[#240859]' },
          { label: 'Strong', color: 'bg-emerald-600', text: 'text-emerald-700' }
        ];
        const cfg = v.length === 0 ? styles[0] : styles[Math.max(1, score)];
        strBars.forEach((bar, idx) => {
          bar.className = `h-1.5 rounded-full transition-colors ${idx < (v.length ? Math.max(1, score) : 0) ? cfg.color : 'bg-[#240859]/10'}`;
        });
        strLabel.textContent = cfg.label;
        strLabel.className = `w-14 text-right text-[11px] font-bold ${cfg.text}`;
      });

      // Drag & Drop CV Upload
      const dropzone = document.getElementById('dropzone');
      const cvInput = document.getElementById('cvInput');
      const filePreview = document.getElementById('filePreview');
      const fileNameEl = document.getElementById('fileName');
      const fileSizeEl = document.getElementById('fileSize');
      const removeFileBtn = document.getElementById('removeFile');
      let uploadedFile = null;

      function formatBytes(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
      }

      function handleFile(file) {
        clearError();
        if (!file) return;
        const allowed = ['application/pdf', 'image/png', 'image/jpeg'];
        if (!allowed.includes(file.type)) { showError('Invalid file format. Please upload a PDF, PNG, or JPG file.'); return; }
        if (file.size > 10 * 1024 * 1024) { showError('File exceeds the 10MB limit. Please choose a smaller file.'); return; }
        uploadedFile = file;
        fileNameEl.textContent = file.name;
        fileSizeEl.textContent = formatBytes(file.size);
        filePreview.classList.remove('hidden');
        filePreview.classList.add('flex');
      }

      dropzone.addEventListener('click', () => cvInput.click());
      dropzone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cvInput.click(); } });
      cvInput.addEventListener('change', () => handleFile(cvInput.files[0]));

      ['dragenter', 'dragover'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.add('is-dragover'); }));
      ['dragleave', 'drop'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.remove('is-dragover'); }));
      dropzone.addEventListener('drop', e => handleFile(e.dataTransfer.files[0]));

      removeFileBtn.addEventListener('click', () => {
        uploadedFile = null;
        cvInput.value = '';
        filePreview.classList.add('hidden');
        filePreview.classList.remove('flex');
      });

      // Form Submission & Frosted Cream Loader Overlay
      const overlay = document.getElementById('submission-overlay');
      const loaderContent = document.getElementById('loader-content');
      const completionCard = document.getElementById('completion-card');
      const loaderStatus = document.getElementById('loader-status');
      const loaderSub = document.getElementById('loader-sub');
      const loaderBar = document.getElementById('loader-bar');
      const loaderPct = document.getElementById('loader-pct');

      document.getElementById('apply-form').addEventListener('submit', e => {
        e.preventDefault();
        if (!uploadedFile) {
          showError('Please upload your CV or resume (PDF, PNG, or JPG up to 10MB) before submitting.');
          return;
        }
        clearError();

        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        loaderContent.classList.remove('hidden');
        completionCard.classList.add('hidden');

        const stages = [
          { at: 10, text: 'Validating your application & CV...', sub: 'Checking document format & profile details' },
          { at: 40, text: 'Connecting to VexaGigs US Branch...', sub: 'Routing securely to talent onboarding' },
          { at: 75, text: 'Finalizing your talent profile...', sub: 'Assigning General Talent Pool cohort' },
          { at: 100, text: 'Application received — ready to continue!', sub: 'Direct review scheduled within 7 hours' }
        ];

        let p = 0;
        const timer = setInterval(() => {
          p = Math.min(100, p + 4);
          loaderBar.style.width = `${p}%`;
          loaderPct.textContent = `${p}%`;
          const stage = stages.filter(s => p >= s.at).pop();
          if (stage) {
            loaderStatus.textContent = stage.text;
            loaderSub.textContent = stage.sub;
          }
          if (p >= 100) {
            clearInterval(timer);
            setTimeout(() => {
              document.getElementById('summary-name').textContent = fullName.value.trim();
              loaderContent.classList.add('hidden');
              completionCard.classList.remove('hidden');
            }, 450);
          }
        }, 115);
      });
    });
