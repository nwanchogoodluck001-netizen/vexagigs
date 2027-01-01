document.addEventListener('DOMContentLoaded', () => {
      if (window.AOS) {
        AOS.init({ once: true, duration: 600, easing: 'ease-out-cubic' });
      }

      const stateRequest = document.getElementById('stateRequest');
      const stateConfirmation = document.getElementById('stateConfirmation');
      const resetForm = document.getElementById('resetForm');
      const resetEmail = document.getElementById('resetEmail');
      const emailValidIcon = document.getElementById('emailValidIcon');
      const emailError = document.getElementById('emailError');
      const errorBanner = document.getElementById('errorBanner');
      const errorBannerText = document.getElementById('errorBannerText');

      const sentEmailDisplay = document.getElementById('sentEmailDisplay');
      const resendBtn = document.getElementById('resendBtn');
      const differentEmailBtn = document.getElementById('differentEmailBtn');

      const processingOverlay = document.getElementById('processingOverlay');
      const loaderStatusText = document.getElementById('loaderStatusText');
      const loaderStatusSub = document.getElementById('loaderStatusSub');
      const loaderProgressBar = document.getElementById('loaderProgressBar');
      const loaderProgressPct = document.getElementById('loaderProgressPct');

      let countdownTimer = null;
      let lastSubmittedEmail = '';

      const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

      function showBanner(msg) {
        errorBannerText.textContent = msg;
        errorBanner.classList.remove('hidden');
        errorBanner.classList.add('flex');
      }

      function hideBanner() {
        errorBanner.classList.add('hidden');
        errorBanner.classList.remove('flex');
      }

      function startResendCountdown(seconds = 60) {
        if (countdownTimer) clearInterval(countdownTimer);
        let remaining = seconds;
        resendBtn.disabled = true;
        resendBtn.textContent = `Resend Email (${remaining}s)`;

        countdownTimer = setInterval(() => {
          remaining -= 1;
          if (remaining <= 0) {
            clearInterval(countdownTimer);
            countdownTimer = null;
            resendBtn.disabled = false;
            resendBtn.textContent = 'Resend Email';
          } else {
            resendBtn.textContent = `Resend Email (${remaining}s)`;
          }
        }, 1000);
      }

      function runResetProcessing(emailAddress) {
        processingOverlay.classList.remove('hidden');
        processingOverlay.classList.add('flex');
        loaderProgressBar.style.width = '0%';
        loaderProgressPct.textContent = '0%';

        const stages = [
          { at: 0, text: 'Locating your talent account...', sub: 'Verifying email record' },
          { at: 40, text: 'Generating secure reset link...', sub: 'Encrypting recovery token' },
          { at: 78, text: 'Dispatching recovery email...', sub: 'Delivering to your inbox' }
        ];

        let progress = 0;
        const interval = setInterval(() => {
          progress = Math.min(100, progress + 5);
          loaderProgressBar.style.width = `${progress}%`;
          loaderProgressPct.textContent = `${progress}%`;

          const activeStage = stages.filter(s => progress >= s.at).pop();
          if (activeStage) {
            loaderStatusText.textContent = activeStage.text;
            loaderStatusSub.textContent = activeStage.sub;
          }

          if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              processingOverlay.classList.add('hidden');
              processingOverlay.classList.remove('flex');

              sentEmailDisplay.textContent = emailAddress;
              stateRequest.classList.add('hidden');
              stateConfirmation.classList.remove('hidden');
              startResendCountdown(60);
            }, 250);
          }
        }, 90);
      }

      // Real-time email format validation
      resetEmail.addEventListener('input', () => {
        hideBanner();
        const val = resetEmail.value.trim();
        const valid = isValidEmail(val);
        emailValidIcon.classList.toggle('hidden', !valid);
        resetEmail.classList.toggle('border-emerald-500', valid);
        resetEmail.classList.toggle('border-rose-400', val.length > 0 && !valid);
        if (valid || val.length === 0) {
          emailError.classList.add('hidden');
          emailError.textContent = '';
        }
      });

      // Form submission (Connect backend API / Firebase sendPasswordResetEmail() in js/auth.js)
      resetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        hideBanner();

        const emailVal = resetEmail.value.trim();
        if (!emailVal || !isValidEmail(emailVal)) {
          emailError.textContent = 'Please enter a valid working email address.';
          emailError.classList.remove('hidden');
          resetEmail.classList.add('border-rose-400');
          showBanner('Please enter a valid email address before requesting a reset link.');
          resetEmail.focus();
          return;
        }

        lastSubmittedEmail = emailVal;
        runResetProcessing(emailVal);
      });

      // Resend email trigger
      resendBtn.addEventListener('click', () => {
        if (!lastSubmittedEmail) return;
        runResetProcessing(lastSubmittedEmail);
      });

      // Switch back to State A ("Use a different email")
      differentEmailBtn.addEventListener('click', () => {
        if (countdownTimer) {
          clearInterval(countdownTimer);
          countdownTimer = null;
        }
        stateConfirmation.classList.add('hidden');
        stateRequest.classList.remove('hidden');
        resetEmail.focus();
      });
    });
