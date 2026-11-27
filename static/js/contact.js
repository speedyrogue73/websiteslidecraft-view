/**
 * SlideCraft Studio - Central Pricing Manager
 * Single Source of Truth (SSOT) for all plan pricing, names, and bulk thresholds.
 * 
 * Django-ready: In Django templates, window.SLIDECRAFT_PRICING_DATA can be 
 * directly injected via {{ pricing_json|safe }} or a JSON script tag.
 */
(function (global) {
  'use strict';

  // Default JSON pricing data (Single Source of Truth)
  var DEFAULT_PRICING = {
    pdf: {
      key: 'pdf',
      name: 'پی دی اف (PDF)',
      tag: 'ساده و کلاسی',
      price: 70000,
      unit: 'تومان / هر اسلاید',
      bulkThreshold: 20,
      bulkNote: 'تخفیف ویژه سفارش‌های بالای ۲۰ اسلاید در گفتگو'
    },
    presentation: {
      key: 'presentation',
      name: 'پرزنتیشن حرفه‌ای',
      tag: 'سازمانی و تجاری',
      price: 150000,
      unit: 'تومان / هر اسلاید',
      bulkThreshold: null
    },
    defense: {
      key: 'defense',
      name: 'دفاع پایان‌نامه',
      tag: 'ویژه ارشد و دکتری',
      price: 100000,
      unit: 'تومان / هر اسلاید',
      bulkThreshold: null
    }
  };

  // If server/Django already injected data, prioritize it; otherwise use defaults
  var pricingData = global.SLIDECRAFT_PRICING_DATA || DEFAULT_PRICING;

  function toPersianDigits(num) {
    var id = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(num).replace(/[0-9]/g, function (w) {
      return id[+w];
    });
  }

  function formatToman(amount, slashFormat) {
    var formatted = Number(amount).toLocaleString('en-US');
    if (slashFormat) {
      formatted = formatted.replace(/,/g, '/');
    }
    return toPersianDigits(formatted);
  }

  var PricingManager = {
    // Get all plans as JSON
    getAll: function () {
      return pricingData;
    },

    // Set/override data (e.g. from an API or Django)
    setData: function (data) {
      if (data && typeof data === 'object') {
        pricingData = data;
        this.syncDOM();
      }
    },

    // Get specific tier data
    get: function (tierKey) {
      if (!tierKey) return pricingData.presentation;
      var key = String(tierKey).toLowerCase();
      if (key === 'modern') key = 'presentation';
      if (key === 'professional') key = 'defense';
      return pricingData[key] || pricingData.presentation;
    },

    // Calculate total cost
    calculate: function (tierKey, slideCount) {
      var tier = this.get(tierKey);
      var count = parseInt(slideCount, 10) || 0;
      return tier.price * count;
    },

    // Format numbers to Persian currency
    format: function (amount) {
      return formatToman(amount, false);
    },

    formatSlash: function (amount) {
      return formatToman(amount, true);
    },

    // Check if bulk discount applies
    isBulkDiscount: function (tierKey, slideCount) {
      var tier = this.get(tierKey);
      var count = parseInt(slideCount, 10) || 0;
      return Boolean(tier && tier.bulkThreshold && count > tier.bulkThreshold);
    },

    // Sync any DOM elements across the site
    syncDOM: function () {
      if (typeof document === 'undefined') return;

      // 1. Slash format (e.g., ۷۰/۰۰۰) used in portfolio header prices
      document.querySelectorAll('[data-price-slash]').forEach(function (el) {
        var tierKey = el.getAttribute('data-price-slash');
        var tier = PricingManager.get(tierKey);
        if (tier) {
          el.textContent = PricingManager.formatSlash(tier.price);
        }
      });

      // 2. Comma format (e.g., ۷۰,۰۰۰) used in cards and text
      document.querySelectorAll('[data-price-of]').forEach(function (el) {
        var tierKey = el.getAttribute('data-price-of');
        var tier = PricingManager.get(tierKey);
        if (tier) {
          el.textContent = PricingManager.format(tier.price);
        }
      });

      // 3. Update input data-price attributes
      document.querySelectorAll('input[data-price-tier]').forEach(function (input) {
        var tierKey = input.getAttribute('data-price-tier');
        var tier = PricingManager.get(tierKey);
        if (tier) {
          input.setAttribute('data-price', tier.price);
        }
      });
    }
  };

  // Expose globally
  global.PricingManager = PricingManager;

  // Auto-sync DOM when ready
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        PricingManager.syncDOM();
      });
    } else {
      PricingManager.syncDOM();
    }
  }

})(typeof window !== 'undefined' ? window : this);


/**
 * SlideCraft Studio - Contact & Order JavaScript (contact.js)
 * Contact FAQs, Order Calculator Integration, and Inquiry Submission
 */

document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 3.4 UNIFIED DYNAMIC FAQ SHOWCASE SYSTEM (BY PAGE)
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
// ORDER FORM CALCULATOR LOGIC (Guarded)
// ==========================================
(function initOrderCalculator() {
  const slideRange = document.getElementById("slideRange");
  const slideCount = document.getElementById("slideCount");
  if (!slideRange || !slideCount) return;

  const steps = document.querySelectorAll(".step");
  const nextBtns = document.querySelectorAll(".next");
  const prevBtns = document.querySelectorAll(".prev");
  const progress = document.querySelector(".progress");

  let currentStep = 0;

  function showStep(i) {
    if (!steps || steps.length === 0 || !steps[i]) return;
    steps.forEach((s, sIndex) => {
      s.classList.remove("active");
      s.setAttribute("aria-hidden", sIndex === i ? "false" : "true");
    });
    steps[i].classList.add("active");
    if (progress) {
      const pct = Math.round(((i + 1) / steps.length) * 100);
      progress.style.width = pct + "%";
      const pBar = progress.closest('.progress-bar');
      if (pBar) pBar.setAttribute('aria-valuenow', pct);
    }
  }

  if (steps && steps.length > 0) {
    nextBtns.forEach(btn => {
      btn.onclick = () => {
        if (currentStep < steps.length - 1) {
          currentStep++;
          showStep(currentStep);
        }
      };
    });

    prevBtns.forEach(btn => {
      btn.onclick = () => {
        if (currentStep > 0) {
          currentStep--;
          showStep(currentStep);
        }
      };
    });

    showStep(currentStep);
  }

  const styleInputs = document.querySelectorAll('input[name="style"]');
  styleInputs.forEach(i => {
    i.onchange = calculate;
  });

  const extras = document.querySelectorAll(".extra input");
  extras.forEach(e => {
    e.onchange = calculate;
  });

  function calculate() {
    let style = document.querySelector('input[name="style"]:checked');
    if (!style) return;
    let pricePerSlide = parseInt(style.dataset.price || 0);
    let slides = parseInt(slideRange.value || 1);
    let base = pricePerSlide * slides;

    let extraTotal = 0;
    let extraNames = [];

    extras.forEach(e => {
      if (e.checked) {
        extraTotal += parseInt(e.dataset.price || 0);
        const labelText = e.closest('.extra')?.querySelector('span')?.textContent.trim() || e.value;
        extraNames.push(labelText);
      }
    });

    let total = base + extraTotal;

    const styleMap = {
      'Professional': 'دانشگاهی و دفاع پایان‌نامه',
      'Commercial': 'شرکتی، پچ‌دک و بیزنس',
      'Modern': 'خلاقانه، انیمیشن‌دار و VIP'
    };

    const displayStyleName = styleMap[style.value] || style.value;

    const sStyle = document.getElementById("summaryStyle");
    const sSlides = document.getElementById("summarySlides");
    const sExtras = document.getElementById("summaryExtras");
    const sPrice = document.getElementById("totalPrice");

    if (sStyle) sStyle.textContent = displayStyleName;
    if (sSlides) sSlides.textContent = slides.toLocaleString('fa-IR');
    if (sExtras) sExtras.textContent = extraNames.length ? extraNames.join(" ، ") : "بدون خدمات اضافه";
    if (sPrice) sPrice.textContent = total.toLocaleString('fa-IR');
  }

  slideRange.oninput = () => {
    slideRange.setAttribute('aria-valuenow', slideRange.value);
    if (slideCount) slideCount.textContent = parseInt(slideRange.value).toLocaleString('fa-IR');
    calculate();
  };

  calculate();
})();

const urlParams = new URLSearchParams(window.location.search);
const chosenStyle = urlParams.get('style');
if (chosenStyle) {
  const input = document.querySelector(`input[name="style"][value="${chosenStyle}"]`);
  if (input) {
    input.checked = true;
  }
}

// ORDER BUTTON INTEGRATION WITH JSON SERVER & TELEGRAM
const orderBtn = document.querySelector('.order-btn');
if (orderBtn) {
  orderBtn.addEventListener('click', async function (e) {
    e.preventDefault();

    // AntiSpam honeypot check
    const hpField = document.getElementById('contact-calc-hp');
    if (hpField && hpField.value.trim() !== '') {
      console.warn('Bot submission blocked via Honeypot trap.');
      return;
    }

    const styleVal = document.getElementById('summaryStyle') ? document.getElementById('summaryStyle').textContent : 'دانشگاهی و دفاع';
    const slidesVal = document.getElementById('summarySlides') ? document.getElementById('summarySlides').textContent : '۱۰';
    const extrasVal = document.getElementById('summaryExtras') ? document.getElementById('summaryExtras').textContent : 'بدون خدمات اضافه';
    const totalVal = document.getElementById('totalPrice') ? document.getElementById('totalPrice').textContent : '۳۰۰,۰۰۰';

    const customerName = prompt('لطفاً نام و نام خانوادگی خود را وارد کنید:');
    if (!customerName) return;

    const customerPhone = prompt('لطفاً شماره تماس (موبایل) خود را وارد کنید:');
    if (!customerPhone) return;

    const newInquiry = {
      name: customerName,
      phone: customerPhone,
      projectType: `طراحی پاورپوینت ${styleVal}`,
      slidesCount: parseInt(slidesVal) || 10,
      description: `امکانات اضافه: ${extrasVal} | قیمت کل برآوردی: ${totalVal} تومان`,
      status: 'در حال بررسی',
      createdAt: new Date().toISOString()
    };

    try {
      const csrftoken = (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '';
      await fetch('/api/inquiries/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrftoken },
        body: JSON.stringify(newInquiry)
      });
    } catch (err) { }

    const telegramMsg = encodeURIComponent(`سلام اسلایدکرفت، قصد ثبت سفارش دارم:\n👤 نام: ${customerName}\n📞 تماس: ${customerPhone}\n🎨 سبک: ${styleVal}\n📊 تعداد اسلاید: ${slidesVal}\n✨ خدمات تکمیلی: ${extrasVal}\n💰 قیمت برآوردی: ${totalVal} تومان`);

    alert('سفارش شما با موفقیت ثبت شد. جهت تسریع در بررسی، اکنون به تلگرام منتقل می‌شوید.');
    window.open(`https://t.me/slidecraft?text=${telegramMsg}`, '_blank');
  });
}



/**
 * SlideCraft - Smart PowerPoint Order Calculator (Multi-Step Wizard)
 * Features 4 guided steps, progress bar, real-time price estimation,
 * order message generation, clipboard copy, and direct links to Telegram and Bale.
 */

(function () {
  'use strict';

  function toPersianDigits(num) {
    var id = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(num).replace(/[0-9]/g, function (w) {
      return id[+w];
    });
  }

  function formatToman(amount) {
    var formatted = Number(amount).toLocaleString('en-US');
    return toPersianDigits(formatted);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('order-calculator-form');
    if (!form) return;

    var totalSteps = 4;
    var currentStep = 1;

    // Steps & Navigation Elements
    var steps = form.querySelectorAll('.calc-step');
    var progressBar = document.getElementById('calcProgressBar');
    var stepTabs = form.querySelectorAll('.calc-step-tab');
    var nextBtns = form.querySelectorAll('.btn-step-next');
    var prevBtns = form.querySelectorAll('.btn-step-prev');

    // Input Elements
    var tierInputs = form.querySelectorAll('input[name="order_tier"]');
    var slideInput = document.getElementById('calcSlideInput');
    var slideRange = document.getElementById('calcSlideRange');
    var slideDecBtn = document.getElementById('slideDecBtn');
    var slideIncBtn = document.getElementById('slideIncBtn');
    var quickChips = form.querySelectorAll('.calc-chip');
    var step2LiveTotal = document.getElementById('step2LiveTotal');
    var subjectInput = document.getElementById('order_subject');
    var colorInput = document.getElementById('order_color');
    var messageInput = document.getElementById('order_message');

    // Output & Summary Elements (Step 4)
    var summaryTierBadge = document.getElementById('summaryTierBadge');
    var summarySlideCount = document.getElementById('summarySlideCount');
    var summaryUnitPrice = document.getElementById('summaryUnitPrice');
    var calcTotalPrice = document.getElementById('calcTotalPrice');
    var calcGeneratedText = document.getElementById('calcGeneratedText');
    var copyOrderBtn = document.getElementById('copyOrderBtn');
    var copyBtnText = document.getElementById('copyBtnText');
    var sendTelegramBtn = document.getElementById('sendTelegramBtn');
    var sendBaleBtn = document.getElementById('sendBaleBtn');
    var bulkDiscountNotice = document.getElementById('bulkDiscountNotice');
    var summaryBulkPill = document.getElementById('summaryBulkPill');

    // Go to specific step
    function goToStep(step) {
      if (step < 1) step = 1;
      if (step > totalSteps) step = totalSteps;
      currentStep = step;

      // Update step visibility
      steps.forEach(function (st) {
        var sNum = parseInt(st.getAttribute('data-step'), 10);
        if (sNum === currentStep) {
          st.classList.add('active');
        } else {
          st.classList.remove('active');
        }
      });

      // Update progress bar
      if (progressBar) {
        var pct = (currentStep / totalSteps) * 100;
        progressBar.style.width = pct + '%';
      }

      // Update step tabs
      stepTabs.forEach(function (tab) {
        var tNum = parseInt(tab.getAttribute('data-step'), 10);
        if (tNum === currentStep) {
          tab.classList.add('active');
          tab.classList.remove('completed');
        } else if (tNum < currentStep) {
          tab.classList.remove('active');
          tab.classList.add('completed');
        } else {
          tab.classList.remove('active');
          tab.classList.remove('completed');
        }
      });

      updateCalculator();

      // Scroll smoothly to calculator header
      var container = document.getElementById('pricing-calculator');
      if (container) {
        var topPos = container.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: topPos, behavior: 'smooth' });
      }
    }

    // Parse URL parameter for pre-selecting tier
    function applyUrlParams() {
      var params = new URLSearchParams(window.location.search);
      var style = params.get('style');
      if (!style) return;

      var targetValue = null;
      var styleLower = style.toLowerCase();
      if (styleLower === 'pdf') {
        targetValue = 'pdf';
      } else if (styleLower === 'modern' || styleLower === 'presentation') {
        targetValue = 'presentation';
      } else if (styleLower === 'professional' || styleLower === 'defense') {
        targetValue = 'defense';
      }

      if (targetValue) {
        tierInputs.forEach(function (radio) {
          if (radio.value === targetValue) {
            radio.checked = true;
          }
        });

        // Jump straight to step 2 (slides count) if arriving from tier selection
        goToStep(2);
      }
    }

    function getSelectedTier() {
      var selected = form.querySelector('input[name="order_tier"]:checked');
      if (!selected) {
        selected = tierInputs[0];
      }
      var val = selected.value;
      if (typeof window.PricingManager !== 'undefined') {
        var pData = window.PricingManager.get(val);
        return {
          value: val,
          name: pData.name,
          price: pData.price,
          bulkThreshold: pData.bulkThreshold
        };
      }
      return {
        value: val,
        name: selected.getAttribute('data-name') || 'پرزنتیشن حرفه‌ای',
        price: parseInt(selected.getAttribute('data-price'), 10) || 150000,
        bulkThreshold: (val === 'pdf' ? 20 : null)
      };
    }

    function getSlideCount() {
      var count = parseInt(slideInput.value, 10);
      if (isNaN(count) || count < 5) count = 5;
      if (count > 150) count = 150;
      return count;
    }

    function setSlideCount(newCount) {
      if (newCount < 5) newCount = 5;
      if (newCount > 150) newCount = 150;

      slideInput.value = newCount;
      if (newCount <= 100) {
        slideRange.value = newCount;
      }

      // Update chips active state
      quickChips.forEach(function (chip) {
        var chipSlides = parseInt(chip.getAttribute('data-slides'), 10);
        if (chipSlides === newCount) {
          chip.classList.add('active');
        } else {
          chip.classList.remove('active');
        }
      });

      updateCalculator();
    }

    function updateCalculator() {
      var tier = getSelectedTier();
      var slides = getSlideCount();
      var subject = (subjectInput.value || '').trim();
      var color = (colorInput.value || '').trim();
      var message = (messageInput.value || '').trim();

      var total = (typeof window.PricingManager !== 'undefined')
        ? window.PricingManager.calculate(tier.value, slides)
        : (tier.price * slides);

      var isPdfBulk = (typeof window.PricingManager !== 'undefined')
        ? window.PricingManager.isBulkDiscount(tier.value, slides)
        : (tier.value === 'pdf' && slides > 20);

      // Toggle bulk discount notices
      if (bulkDiscountNotice) {
        bulkDiscountNotice.style.display = isPdfBulk ? 'flex' : 'none';
      }
      if (summaryBulkPill) {
        summaryBulkPill.style.display = isPdfBulk ? 'inline-block' : 'none';
      }

      // Update Step 2 live estimate banner
      if (step2LiveTotal) {
        step2LiveTotal.textContent = formatToman(total) + ' تومان (' + tier.name + ')';
      }

      // Update Step 4 summary breakdown
      if (summaryTierBadge) {
        summaryTierBadge.textContent = 'پلن ' + tier.name;
      }
      if (summarySlideCount) {
        summarySlideCount.textContent = toPersianDigits(slides);
      }
      if (summaryUnitPrice) {
        summaryUnitPrice.textContent = formatToman(tier.price);
      }
      if (calcTotalPrice) {
        calcTotalPrice.textContent = formatToman(total);
      }

      // Generate structured message
      var lines = [
        'سلام، وقت بخیر',
        'درخواست سفارش طراحی پاورپوینت از اسلایدکرفت:',
        '',
        '▫️ پلن انتخابی: ' + tier.name + ' (' + formatToman(tier.price) + ' تومان / هر اسلاید)',
        '▫️ تعداد اسلایدها: ' + toPersianDigits(slides) + ' اسلاید',
        '▫️ برآورد هزینه کل: ' + formatToman(total) + ' تومان' + (isPdfBulk ? ' (شامل تخفیف ویژه سفارش پرحجم)' : '')
      ];

      if (isPdfBulk) {
        lines.push('▫️ وضعیت تخفیف: سفارش پرحجم PDF (تخفیف ویژه به صورت توافقی در گفتگو اعمال می‌شود)');
      }

      lines.push('▫️ موضوع ارائه: ' + (subject ? subject : 'مشخص نشده (هماهنگی در چت)'));
      lines.push('▫️ تم رنگی: ' + (color ? color : 'انتخاب بر عهده طراح متناسب با موضوع'));
      lines.push('▫️ توضیحات تکمیلی: ' + (message ? message : 'ندارد'));
      lines.push('');
      lines.push('لطفاً جهت بررسی فایل و هماهنگی زمان‌بندی راهنمایی بفرمایید.');

      var fullMessage = lines.join('\n');
      if (calcGeneratedText) {
        calcGeneratedText.value = fullMessage;
      }

      // Update cards active border styling
      tierInputs.forEach(function (radio) {
        var card = radio.closest('.calc-tier-card');
        if (card) {
          if (radio.checked) {
            card.classList.add('is-selected');
          } else {
            card.classList.remove('is-selected');
          }
        }
      });
    }

    // Copy to clipboard helper
    function copyTextToClipboard(text, onSuccess) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
          fallbackCopy(text, onSuccess);
        });
      } else {
        fallbackCopy(text, onSuccess);
      }
    }

    function fallbackCopy(text, onSuccess) {
      var textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.top = '-9999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        if (onSuccess) onSuccess();
      } catch (err) {
        console.error('Copy failed', err);
      }
      document.body.removeChild(textArea);
    }

    // Step Navigation Handlers
    nextBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        goToStep(currentStep + 1);
      });
    });

    prevBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        goToStep(currentStep - 1);
      });
    });

    stepTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var targetStep = parseInt(tab.getAttribute('data-step'), 10);
        goToStep(targetStep);
      });
    });

    // Tier Selection
    tierInputs.forEach(function (radio) {
      radio.addEventListener('change', updateCalculator);
    });

    // Slide Controls
    slideRange.addEventListener('input', function () {
      var val = parseInt(slideRange.value, 10);
      slideInput.value = val;
      setSlideCount(val);
    });

    slideInput.addEventListener('input', function () {
      var val = parseInt(slideInput.value, 10);
      if (!isNaN(val)) {
        if (val <= 100) slideRange.value = val;
        updateCalculator();
      }
    });

    slideDecBtn.addEventListener('click', function () {
      var current = getSlideCount();
      setSlideCount(current - 1);
    });

    slideIncBtn.addEventListener('click', function () {
      var current = getSlideCount();
      setSlideCount(current + 1);
    });

    quickChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var slides = parseInt(chip.getAttribute('data-slides'), 10);
        setSlideCount(slides);
      });
    });

    function autoResizeTextarea(el) {
      if (!el) return;
      el.style.height = 'auto';
      var newHeight = Math.min(Math.max(el.scrollHeight, 95), 220);
      el.style.height = newHeight + 'px';
    }

    // Inputs
    subjectInput.addEventListener('input', updateCalculator);
    colorInput.addEventListener('input', updateCalculator);
    messageInput.addEventListener('input', function () {
      autoResizeTextarea(messageInput);
      updateCalculator();
    });

    // Copy Button Click
    copyOrderBtn.addEventListener('click', function () {
      var textToCopy = calcGeneratedText.value;
      copyTextToClipboard(textToCopy, function () {
        copyOrderBtn.classList.add('copied');
        copyBtnText.textContent = 'متن سفارش کپی شد!';
        setTimeout(function () {
          copyOrderBtn.classList.remove('copied');
          copyBtnText.textContent = 'کپی متن سفارش';
        }, 2500);
      });
    });

    // Telegram and Bale auto-copy and action
    if (sendTelegramBtn) {
      sendTelegramBtn.addEventListener('click', function () {
        var textToCopy = calcGeneratedText.value;
        copyTextToClipboard(textToCopy);
      });
    }

    if (sendBaleBtn) {
      sendBaleBtn.addEventListener('click', function () {
        var textToCopy = calcGeneratedText.value;
        copyTextToClipboard(textToCopy);
      });
    }

    // Initialize
    applyUrlParams();
    updateCalculator();
  });
})();

