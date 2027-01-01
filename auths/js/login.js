 document.addEventListener('DOMContentLoaded', () => {
      // Safe AOS initialization
      if (window.AOS) {
        AOS.init({ once: true, duration: 600, easing: 'ease-out-cubic' });
      }

      const form = document.getElementById('loginForm');
      const emailInput = document.getElementById('loginEmail');
      const passwordInput = document.getElementById('loginPassword');
      const emailValidIcon = document.getElementById('emailValidIcon');
      const emailError = document.getElementById('emailError');
      const passwordError = document.getElementById('passwordError');
      const authErrorBanner = document.getElementById('authErrorBanner');
      const authErrorText = document.getElementById('authErrorText');
      const togglePasswordBtn = document.getElementById('togglePassword');
      const eyeIcon = document.getElementById('eyeIcon');

      const authOverlay = document.getElementById('authOverlay');
      const authLoaderState = document.getElementById('authLoaderState');
      const authSuccessState = document.getElementById('authSuccessState');
      const authStatusText = document.getElementById('authStatusText');
      const authStatusSub = document.getElementById('authStatusSub');
      const authProgressBar = document.getElementById('authProgressBar');
      const authProgressPct = document.getElementById('authProgressPct');
      const backToLoginBtn = document.getElementById('backToLoginBtn');

      const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

      function showBannerError(message) {
        authErrorText.textContent = message;
        authErrorBanner.classList.remove('hidden');
        authErrorBanner.classList.add('flex');
      }

      function hideBannerError() {
        authErrorBanner.classList.add('hidden');
        authErrorBanner.classList.remove('flex');
      }

      // Real-time email validation
      emailInput.addEventListener('input', () => {
        hideBannerError();
        const val = emailInput.value.trim();
        const valid = isValidEmail(val);
        emailValidIcon.classList.toggle('hidden', !valid);
        emailInput.classList.toggle('border-emerald-500', valid);
        emailInput.classList.toggle('border-rose-400', val.length > 0 && !valid);
        if (valid || val.length === 0) {
          emailError.classList.add('hidden');
          emailError.textContent = '';
        }
      });

      passwordInput.addEventListener('input', () => {
        hideBannerError();
        if (passwordInput.value.length > 0) {
          passwordInput.classList.remove('border-rose-400');
          passwordError.classList.add('hidden');
          passwordError.textContent = '';
        }
      });

      // Accessible password show/hide toggle
      togglePasswordBtn.addEventListener('click', () => {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        togglePasswordBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
        togglePasswordBtn.setAttribute('aria-pressed', String(isPassword));
        eyeIcon.innerHTML = isPassword
          ? '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>'
          : '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
      });

      // Form submission handler (Ready for backend API / Firebase auth integration in js/auth.js)
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        hideBannerError();

        const emailVal = emailInput.value.trim();
        const passwordVal = passwordInput.value;
        let hasError = false;

        if (!emailVal || !isValidEmail(emailVal)) {
          emailError.textContent = 'Please enter a valid registered email address.';
          emailError.classList.remove('hidden');
          emailInput.classList.add('border-rose-400');
          hasError = true;
        }

        if (!passwordVal) {
          passwordError.textContent = 'Please enter your account password.';
          passwordError.classList.remove('hidden');
          passwordInput.classList.add('border-rose-400');
          hasError = true;
        }

        if (hasError) {
          showBannerError('Please check the highlighted fields before continuing.');
          return;
        }

        // Launch frosted cream/purple multi-stage authentication loader (~2.8s)
        authOverlay.classList.remove('hidden');
        authOverlay.classList.add('flex');
        authLoaderState.classList.remove('hidden');
        authSuccessState.classList.add('hidden');
        authProgressBar.style.width = '0%';
        authProgressPct.textContent = '0%';

        const stages = [
          { at: 0, text: 'Verifying your credentials...', sub: 'Checking account access' },
          { at: 40, text: 'Connecting to VexaGigs US Branch...', sub: 'Establishing encrypted session' },
          { at: 78, text: 'Opening your talent dashboard...', sub: 'Preparing your workspace' }
        ];

        let progress = 0;
        const interval = setInterval(() => {
          progress = Math.min(100, progress + 4);
          authProgressBar.style.width = `${progress}%`;
          authProgressPct.textContent = `${progress}%`;

          const activeStage = stages.filter(s => progress >= s.at).pop();
          if (activeStage) {
            authStatusText.textContent = activeStage.text;
            authStatusSub.textContent = activeStage.sub;
          }

          if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              authLoaderState.classList.add('hidden');
              authSuccessState.classList.remove('hidden');
            }, 300);
          }
        }, 110);
      });

      backToLoginBtn.addEventListener('click', () => {
        authOverlay.classList.add('hidden');
        authOverlay.classList.remove('flex');
      });
    });
