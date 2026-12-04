/* =========================================================
   Portfolio interactions
   ========================================================= */

/* ---------- 1. Theme (anti-flash, runs immediately) ---------- */
(function () {
  var THEME_KEY = 'imam-theme';
  var root = document.documentElement;

  function getStoredTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }

  var stored = getStoredTheme();
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var initial = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'light');
  root.setAttribute('data-theme', initial);
  root.style.colorScheme = initial;

  window.__applyTheme = function (theme, persist) {
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    var isDark = theme === 'dark';
    var label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', String(isDark));

    var icon = btn.querySelector('[data-theme-icon], .theme-icon, i');
    if (icon) {
      if (icon.tagName === 'I') {
        // Font-icon style (e.g. Font Awesome / Remix / Bootstrap Icons)
        icon.className = icon.className
          .replace(/\b(fa-)?(moon|sun)\b/g, '')
          .replace(/\b(ri|bi)-(moon|sun)[\w-]*/g, '')
          .trim();
        if (/\bri\b|ri-/.test(icon.className)) icon.classList.add(isDark ? 'ri-sun-line' : 'ri-moon-line');
        else if (/\bbi\b/.test(icon.className)) icon.classList.add(isDark ? 'bi-sun' : 'bi-moon');
        else icon.classList.add(isDark ? 'fa-sun' : 'fa-moon');
      } else {
        icon.textContent = isDark ? '☀️' : '🌙';
      }
    } else if (!btn.querySelector('svg')) {
      btn.textContent = isDark ? '☀️' : '🌙';
    }
  };
})();

document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1b. Theme toggle ---------- */
  var themeToggle = document.getElementById('themeToggle');
  window.__applyTheme(root.getAttribute('data-theme') || 'light', false);
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      window.__applyTheme(next, true);
    });
  }

  /* ---------- 2. Language toggle ---------- */
  var LANG_KEY = 'imam-lang';
  var SUPPORTED_LANGS = ['en', 'id'];
  var currentLang = 'en';
  try {
    var savedLang = localStorage.getItem(LANG_KEY);
    if (SUPPORTED_LANGS.indexOf(savedLang) !== -1) currentLang = savedLang;
  } catch (e) {}

  var langButtons = document.querySelectorAll('[data-set-lang]');
  var i18nText = Array.prototype.map.call(document.querySelectorAll('[data-i18n]'), function (el) {
    return { el: el, key: el.getAttribute('data-i18n'), en: el.innerHTML };
  });
  var i18nAttrs = [];
  ['alt', 'aria-label', 'title', 'placeholder'].forEach(function (attr) {
    document.querySelectorAll('[data-i18n-' + attr + ']').forEach(function (el) {
      i18nAttrs.push({ el: el, attr: attr, key: el.getAttribute('data-i18n-' + attr), en: el.getAttribute(attr) || '' });
    });
  });
  var langListeners = [];

  function applyLang(lang, persist) {
    currentLang = lang;
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    if (persist) {
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    }

    // Dictionary translations (i18n.js). English is the HTML itself, captured at load.
    var dict = (window.I18N && window.I18N[lang]) || null;
    i18nText.forEach(function (item) {
      var v = dict && Object.prototype.hasOwnProperty.call(dict, item.key) ? dict[item.key] : null;
      item.el.innerHTML = v !== null ? v : item.en;
    });
    i18nAttrs.forEach(function (item) {
      var v = dict && Object.prototype.hasOwnProperty.call(dict, item.key) ? dict[item.key] : null;
      item.el.setAttribute(item.attr, v !== null ? v : item.en);
    });
    root.classList.add('i18n-ready');

    langButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-set-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    langListeners.forEach(function (fn) { fn(lang); });
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lang = btn.getAttribute('data-set-lang');
      if (SUPPORTED_LANGS.indexOf(lang) !== -1 && lang !== currentLang) applyLang(lang, true);
    });
  });

  /* ---------- 3. Typing animation ---------- */
  var roleTyped = document.getElementById('roleTyped');
  var ROLES = {
    en: [
      'Senior Backend Engineer',
      'Fullstack Developer',
      'AI Engineer',
      'Distributed Systems Architect'
    ],
    id: [
      'Senior Backend Engineer',
      'Fullstack Developer',
      'AI Engineer',
      'Arsitek Sistem Terdistribusi'
    ]
  };

  if (roleTyped) {
    var roleIndex = 0;
    var charIndex = 0;
    var deleting = false;
    var typingTimer = null;

    function roles() { return ROLES[currentLang] || ROLES.en; }

    function tick() {
      var list = roles();
      var word = list[roleIndex % list.length];

      if (!deleting) {
        charIndex++;
        roleTyped.textContent = word.slice(0, charIndex);
        if (charIndex >= word.length) {
          deleting = true;
          typingTimer = setTimeout(tick, 1600);
          return;
        }
        typingTimer = setTimeout(tick, 85);
      } else {
        charIndex--;
        roleTyped.textContent = word.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % list.length;
          typingTimer = setTimeout(tick, 350);
          return;
        }
        typingTimer = setTimeout(tick, 45);
      }
    }

    function restartTyping() {
      clearTimeout(typingTimer);
      roleIndex = 0;
      charIndex = 0;
      deleting = false;
      if (prefersReducedMotion) {
        roleTyped.textContent = roles()[0];
      } else {
        roleTyped.textContent = '';
        tick();
      }
    }

    langListeners.push(restartTyping);
  }

  // Apply language after typing listener is registered
  applyLang(currentLang, false);

  /* ---------- 4. Mobile menu ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');

  function setMenu(open) {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.toggle('open', open);
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  }

  if (menuToggle && navLinks) {
    menuToggle.setAttribute('aria-controls', 'navLinks');
    menuToggle.setAttribute('aria-expanded', 'false');

    menuToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!navLinks.classList.contains('open'));
    });

    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') &&
          !navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && navLinks.classList.contains('open')) setMenu(false);
    });
  }

  /* ---------- 5. Scroll progress + back to top ---------- */
  var scrollProgress = document.getElementById('scrollProgress');
  var backToTop = document.getElementById('backToTop');
  var scrollTicking = false;

  function onScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = pct + '%';
      scrollProgress.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    if (backToTop) backToTop.classList.toggle('visible', scrollTop > 400);
    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      window.requestAnimationFrame(onScroll);
      scrollTicking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 6. Gallery lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCaption = document.getElementById('lbCaption');
  var lbCounter = document.getElementById('lbCounter');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');

  var galleryItems = Array.prototype.slice.call(
    document.querySelectorAll('.gallery .shot-btn, .gallery .shot, .gallery-item, [data-lightbox], [data-lb-src]')
  ).filter(function (el, i, arr) {
    return !arr.some(function (other) { return other !== el && other.contains(el); });
  });

  var lbIndex = 0;
  var lastFocused = null;

  function itemData(el) {
    var shot = el.closest('.shot') || el;
    var img = el.tagName === 'IMG' ? el : el.querySelector('img');
    var src = el.getAttribute('data-lb-src') || el.getAttribute('data-full') ||
              (img ? (img.getAttribute('data-full') || img.currentSrc || img.src) : '');
    var figcap = shot.querySelector('figcaption');
    var caption = '';
    if (figcap) {
      var clone = figcap.cloneNode(true);
      var strongEl = clone.querySelector('strong');
      var titleText = strongEl ? strongEl.textContent.trim() : '';
      if (strongEl) strongEl.remove();
      var descText = clone.textContent.trim();
      caption = titleText ? (titleText + (descText ? ' — ' + descText : '')) : descText;
    } else {
      caption = img ? img.alt : '';
    }
    return { src: src, caption: caption, alt: img ? img.alt : caption };
  }

  function showItem(index) {
    if (!galleryItems.length || !lbImg) return;
    lbIndex = (index + galleryItems.length) % galleryItems.length;
    var data = itemData(galleryItems[lbIndex]);
    lbImg.classList.add('loading');
    lbImg.onload = function () { lbImg.classList.remove('loading'); };
    lbImg.src = data.src;
    lbImg.alt = data.alt || '';
    if (lbCaption) lbCaption.textContent = data.caption || '';
    if (lbCounter) lbCounter.textContent = (lbIndex + 1) + ' / ' + galleryItems.length;
    var single = galleryItems.length < 2;
    if (lbPrev) lbPrev.hidden = single;
    if (lbNext) lbNext.hidden = single;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    showItem(index);
    lightbox.hidden = false;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    document.body.style.overflow = 'hidden';
    var focusTarget = lightbox.querySelector('[data-lb-close]') || lightbox;
    if (focusTarget === lightbox && !lightbox.hasAttribute('tabindex')) lightbox.setAttribute('tabindex', '-1');
    focusTarget.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.hidden = true;
    document.body.classList.remove('lb-open');
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function isLightboxOpen() {
    return !!lightbox && lightbox.classList.contains('open');
  }

  if (lightbox && galleryItems.length) {
    galleryItems.forEach(function (el, i) {
      if (!el.matches('a, button') && !el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
      }
      el.addEventListener('click', function (e) {
        e.preventDefault();
        openLightbox(i);
      });
      el.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && !el.matches('a, button')) {
          e.preventDefault();
          openLightbox(i);
        }
      });
    });

    if (lbPrev) lbPrev.addEventListener('click', function (e) { e.stopPropagation(); showItem(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function (e) { e.stopPropagation(); showItem(lbIndex + 1); });

    lightbox.querySelectorAll('[data-lb-close]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); closeLightbox(); });
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('lb-backdrop')) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!isLightboxOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); showItem(lbIndex - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); showItem(lbIndex + 1); }
      else if (e.key === 'Tab') {
        var focusables = Array.prototype.filter.call(
          lightbox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])'),
          function (n) { return !n.hidden && n.offsetParent !== null; }
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Swipe gestures
    var touchStartX = 0;
    var touchStartY = 0;
    var touching = false;

    lightbox.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      touching = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    lightbox.addEventListener('touchend', function (e) {
      if (!touching) return;
      touching = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - touchStartX;
      var dy = t.clientY - touchStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        showItem(dx < 0 ? lbIndex + 1 : lbIndex - 1);
      } else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) {
        closeLightbox();
      }
    }, { passive: true });

    langListeners.push(function () { if (isLightboxOpen()) showItem(lbIndex); });
  }

  /* ---------- 6b. Reveal on Scroll Animation ---------- */
  var revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.08
    });
    revealElements.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealElements.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 6c. Project chapters: swap the sticky screenshot ---------- */
  var chaptersRoot = document.querySelector('[data-chapters]');
  if (chaptersRoot && 'IntersectionObserver' in window) {
    var chapterSteps = chaptersRoot.querySelectorAll('.chapter');
    var chapterShots = chaptersRoot.querySelectorAll('.chapters-shot');
    var setChapter = function (idx) {
      chapterSteps.forEach(function (el) { el.classList.toggle('is-on', el.getAttribute('data-chapter') === idx); });
      chapterShots.forEach(function (el) { el.classList.toggle('is-on', el.getAttribute('data-chapter') === idx); });
    };
    var chapterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setChapter(entry.target.getAttribute('data-chapter'));
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    chapterSteps.forEach(function (el) { chapterObserver.observe(el); });
  }

  /* ---------- 7. Separate Filters (Gallery & Skills) ---------- */
  // Gallery filter
  var galleryFilterBtns = document.querySelectorAll('.filter-bar [data-filter]');
  var galleryShots = document.querySelectorAll('.gallery .shot');
  if (galleryFilterBtns.length) {
    galleryFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-filter');
        galleryFilterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        galleryShots.forEach(function (shot) {
          var cat = shot.getAttribute('data-cat') || '';
          var match = (val === 'all' || cat === val);
          shot.hidden = !match;
          shot.style.display = match ? '' : 'none';
        });
      });
    });
  }

  // Skills filter
  var skillFilterBtns = document.querySelectorAll('.filter-bar [data-skill-filter]');
  var skillGroups = document.querySelectorAll('.skills-groups .skill-group');
  if (skillFilterBtns.length) {
    skillFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-skill-filter');
        skillFilterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        skillGroups.forEach(function (grp) {
          var grpCat = grp.getAttribute('data-group') || '';
          var match = (val === 'all' || grpCat === val);
          grp.hidden = !match;
          grp.style.display = match ? '' : 'none';
        });
      });
    });
  }

  /* ---------- 8. Current year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
