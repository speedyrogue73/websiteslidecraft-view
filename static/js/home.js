/**
 * SlideCraft Studio - Portfolio Page JavaScript (portfolio.js)
 * 3D Showcase, Swiper, Canvas Particles, Timeline, Comments, Lightbox
 */

// ==========================================

/**
 * SlideCraft Studio - Home Page JavaScript (home.js)
 * Interactive FAQ Accordion and Split Showcase
 */
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // UNIFIED DYNAMIC FAQ SHOWCASE SYSTEM (BY PAGE)
  // ==========================================
  const toFaDigits = (n) => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

  const defaultPageFaqs = {
    home: [
      { id: 1, page: 'home', question: 'چرا سفارش پاورپوینت بدهیم؟', answer: 'پاورپوینت حرفه‌ای باعث انتقال واضح‌تر مفاهیم، افزایش تمرکز مخاطب و ارتقای کیفیت ارائه در دانشگاه و جلسات می‌شود. با یک ساختار استاندارد و طراحی چشم‌نواز، شانس موفقیت ارائه شما چند برابر خواهد شد.' },
      { id: 2, page: 'home', question: 'قیمت انجام پاورپوینت چگونه محاسبه می‌شود؟', answer: 'قیمت نهایی بر اساس تعداد اسلاید، سطح طراحی (اقتصادی، نقره‌ای، VIP)، زبان ارائه و مهلت تحویل محاسبه می‌شود. در صفحه تماس با ما می‌توانید از ماشین حساب آنلاین استفاده کنید.' },
      { id: 3, page: 'home', question: 'چگونه در انجام سفارش پاورپوینت اعتماد کنیم؟', answer: 'اسلایدکرفت بیش از ۵۰۰ نمونه‌کار موفق ثبت‌شده دارد. شما می‌توانید پیش‌نمایش پروژه‌ها را به همراه ویدیو بررسی کرده و قبل از تسویه نهایی، نمونه فایل طراحی شده را تایید فرمایید.' },
      { id: 4, page: 'home', question: 'سفارش ساختن پاورپوینت چگونه انجام می‌شود؟', answer: 'کافیست فایل متنی، مقاله یا سناریوی خود را از طریق فرم سفارش یا تلگرام برای ما ارسال کنید. پس از تعیین جزئیات و تایید شما، طراحی بلافاصله آغاز می‌شود.' },
      { id: 5, page: 'home', question: 'زمان تحویل چگونه است؟ آیا تحویل فوری دارید؟', answer: 'زمان تحویل معمولی بین ۲ الی ۴ روز کاری است. برای پروژه‌های اضطراری و دفاع پایان‌نامه، امکان تحویل فوری زیر ۲۴ ساعت با هماهنگی مستقیم با تیم پشتیبانی میسر است.' },
      { id: 6, page: 'home', question: 'هزینه سفارش پاورپوینت چقدر است؟', answer: 'هزینه پایه برای هر اسلاید از بسته‌های اقتصادی شروع شده و برای بسته‌های VIP دفاع پایان‌نامه و دک شرکتی متناسب با امکانات انتخابی محاسبه می‌شود. تمام قیمت‌ها شفاف در بخش سفارش درج شده است.' },
      { id: 7, page: 'home', question: 'طراحی توسط طراحان واقعی انجام می‌شود یا هوش مصنوعی؟', answer: '۱۰۰٪ پروژه‌های اسلایدکرفت توسط طراحان و گرافیست‌های ارشد و با تسلط کامل بر اصول ارائه و سناریونویسی انجام می‌شود؛ از قالب‌های تکراری یا هوش مصنوعی غیرقابل‌ویرایش استفاده نمی‌شود.' }
    ],
    portfolio: [
      { id: 8, page: 'portfolio', question: 'آیا نمونه کارهای نمایش داده شده پروژه‌های واقعی هستند؟', answer: 'بله، تمامی اسلایدهای نمایش داده شده در این بخش از پروژه‌های تحویل شده به دانشجویان، اساتید و شرکت‌های معتبر هستند و با حفظ محرمانگی اطلاعات درج شده‌اند.' },
      { id: 9, page: 'portfolio', question: 'آیا امکان سفارشی‌سازی سبک نمونه‌کارها برای رشته یا حوزه کاری ما وجود دارد؟', answer: 'بله، هر پروژه متناسب با هویت سازمانی، موضوع رشته دانشگاهی یا استانداردهای رویداد شما شخصی‌سازی شده و از پالت رنگی و عناصر گرافیکی اختصاصی بهره می‌برد.' },
      { id: 10, page: 'portfolio', question: 'فایل نهایی در چه قالبی ارائه می‌شود و آیا قابل ویرایش است؟', answer: 'فایل نهایی به صورت نسخه کاملاً لایه‌باز PPTX همراه با فایل PDF و تمام فونت‌های استفاده‌شده تحویل داده می‌شود تا امکان هرگونه ویرایش بعدی برای شما فراهم باشد.' },
      { id: 11, page: 'portfolio', question: 'تفاوت بین پلن‌های پی دی اف (pdf)، پرزنتیشن و دفاع چیست؟', answer: 'پلن دفاع مناسب اسلایدهای آکادمیک و پایان‌نامه با چارت و دیاگرام است؛ پلن پرزنتیشن با طراحی اختصاصی و اسمارت‌آرت مناسب ارائه‌های کاری است؛ و پلن پی دی اف شامل انیمیشن و سبک پرزی پیشرفته است.' }
    ],
    contact: [
      { id: 12, page: 'contact', question: 'نحوه تحویل فایل‌ها و امکان ویرایش چگونه است؟', answer: 'فایل‌های نهایی به صورت فایل لایه‌باز PPTX (پاورپوینت قابل ویرایش) به همراه نسخه PDF تحویل داده می‌شوند تا بتوانید متون یا فونت‌ها را به راحتی ادیت کنید.' },
      { id: 13, page: 'contact', question: 'آیا امکان تحویل سفارش اضطراری زیر ۲۴ ساعت وجود دارد؟', answer: 'بله، برای سفارش‌های اضطراری و دفاع فوری می‌توانید از طریق تلگرام یا فرم تماس با کارشناسان ما هماهنگ کنید تا در اولویت فوق‌العاده طراحی قرار گیرد.' },
      { id: 14, page: 'contact', question: 'آیا اطلاعات پایان‌نامه و پروژه‌های شرکتی محرمانه می‌ماند؟', answer: '۱۰۰٪. اسلایدکرفت حفظ کامل محرمانگی تمام فایل‌های علمی، پروپوزال‌ها و اطلاعات تجاری مشتریان را به عنوان اصلی‌ترین تعهد کاری خود تضمین می‌نماید.' }
    ]
  };

  function getPageScope() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('portfolio')) return 'portfolio';
    if (path.includes('contact')) return 'contact';
    if (path.includes('shop')) return 'shop';
    if (path.includes('about')) return 'about';
    return 'home';
  }

  async function initUnifiedFaqSystem() {
    const faqContainers = document.querySelectorAll('.faq-split-container');
    if (faqContainers.length === 0) return;

    const pageScope = getPageScope();
    let remoteFaqs = null;

    try {
      const res = await fetch('/api/faqs/');
      if (res.ok) {
        const allFaqs = await res.json();
        if (Array.isArray(allFaqs) && allFaqs.length > 0) {
          localStorage.setItem('slidecraft_cached_faqs', JSON.stringify(allFaqs));
          remoteFaqs = allFaqs.filter(f => f.page === pageScope || f.page === 'all' || !f.page);
        }
      }
    } catch (e) { }

    if (!remoteFaqs || remoteFaqs.length === 0) {
      try {
        const cached = localStorage.getItem('slidecraft_cached_faqs');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            remoteFaqs = parsed.filter(f => f.page === pageScope || f.page === 'all' || !f.page);
          }
        }
      } catch (e) { }
    }

    if (!remoteFaqs || remoteFaqs.length === 0) {
      remoteFaqs = defaultPageFaqs[pageScope] || defaultPageFaqs.home;
    }

    faqContainers.forEach(container => {
      if (remoteFaqs && remoteFaqs.length > 0) {
        container.innerHTML = `
          <div class="faq-nav-list" role="tablist" aria-label="لیست سوالات متداول">
            ${remoteFaqs.map((f, i) => `
              <button type="button" class="faq-nav-item ${i === 0 ? 'active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-index="${i}">
                <div class="faq-item-row">
                  <span class="faq-item-num">${toFaDigits(i < 9 ? '0' + (i + 1) : (i + 1))}</span>
                  <span class="q">${f.question}</span>
                  <span class="faq-item-arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                  </span>
                </div>
                <div class="faq-inline-answer">${f.answer}</div>
              </button>
            `).join('')}
          </div>

          <div class="faq-display-card" role="tabpanel">
            <div class="faq-card-top">
              <span class="faq-topic-tag">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                پاسخ اختصاصی اسلایدکرفت
              </span>
              <span class="faq-counter-badge">سوال ۱ از ${toFaDigits(remoteFaqs.length)}</span>
            </div>
            
            <div class="faq-answer-body">
              <h3 class="faq-active-title">${remoteFaqs[0].question}</h3>
              <p class="faq-active-desc">${remoteFaqs[0].answer}</p>
            </div>
          </div>
        `;
      }

      // Bind Accordion and Split UI click listeners
      const navButtons = container.querySelectorAll('.faq-nav-item');
      const titleEl = container.querySelector('.faq-active-title');
      const descEl = container.querySelector('.faq-active-desc');
      const badgeEl = container.querySelector('.faq-counter-badge');
      const answerBody = container.querySelector('.faq-answer-body');

      navButtons.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          const isAlreadyActive = btn.classList.contains('active');
          if (window.innerWidth <= 960 && isAlreadyActive) {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
            return;
          }

          navButtons.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');

          const qText = btn.querySelector('.q') ? btn.querySelector('.q').textContent : (btn.getAttribute('data-question') || '');
          const aText = btn.querySelector('.faq-inline-answer') ? btn.querySelector('.faq-inline-answer').textContent : (btn.getAttribute('data-answer') || '');

          if (badgeEl) badgeEl.textContent = `سوال ${toFaDigits(idx + 1)} از ${toFaDigits(navButtons.length)}`;
          if (titleEl && qText) titleEl.textContent = qText;
          if (descEl && aText) descEl.textContent = aText;

          if (answerBody) {
            answerBody.classList.remove('faq-anim-in');
            void answerBody.offsetWidth; // trigger reflow
            answerBody.classList.add('faq-anim-in');
          }
        });
      });
    });
  }

  initUnifiedFaqSystem();

});

// ==========================================
// Articles on home page are rendered directly by Django (home.Post).

