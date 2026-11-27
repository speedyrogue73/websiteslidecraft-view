/**
 * SlideCraft Studio - Global JavaScript (global.js)
 * Core site-wide interactivity: Navigation toggle, smooth scroll back-to-top, scroll animations
 */
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 1. NAVIGATION TOGGLE (Mobile Drawer)
  // ==========================================
  const toggleBtn = document.querySelector('.site-header > .header-inner > .header-right > .nav-toggle');
  const nav = document.getElementById('primary-nav');

  if (toggleBtn && nav) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ==========================================
  // BACK TO TOP (FOOTER LINK SMOOTH SCROLL)
  // ==========================================
  const existingFloatBtn = document.getElementById('floating-back-to-top');
  if (existingFloatBtn) {
    existingFloatBtn.remove();
  }

  document.addEventListener('click', (e) => {
    const topTrigger = e.target.closest('.back-to-top, a[href="#top"], a[href="#primary-nav"], a[href="#hero-title"]');
    if (topTrigger) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  });

  // ==========================================
  // SCROLL ANIMATIONS (IntersectionObserver)
  // ==========================================
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll("[data-animate]").forEach((el) => observer.observe(el));

  // Auto-dismiss & close Django flash messages
  document.querySelectorAll('.django-messages .alert').forEach((alertEl) => {
    const closeBtn = alertEl.querySelector('.alert-close');
    const dismiss = () => {
      alertEl.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      alertEl.style.opacity = '0';
      alertEl.style.transform = 'translateY(-8px)';
      setTimeout(() => alertEl.remove(), 260);
    };
    if (closeBtn) closeBtn.addEventListener('click', dismiss);
    setTimeout(dismiss, 5000);
  });
});
