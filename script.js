/* שיר גלילי - סקריפט קל לאתר (בלי ספריות) */
(function () {
  'use strict';

  var WHATSAPP = '972544572696';

  /* הקישור מהביו באינסטגרם מגיע כ-#about?utm_source=... - מנקים את הכתובת ונשארים בראש העמוד,
     כדי שהעמוד לא "יקפוץ" למטה מיד אחרי הטעינה */
  if (window.location.hash.indexOf('?') > -1) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  /* ניווט פנימי בלי לשנות את הכתובת - כך רענון תמיד חוזר לראש העמוד */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView();
    /* מעבירים פוקוס ליעד, למשתמשי מקלדת וקורא מסך */
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
  /* קישור ישיר לחלק מסוים (למשל ‎#contact) עדיין עובד בכניסה הראשונה, ואז הכתובת מתנקה */
  if (window.location.hash && document.getElementById(window.location.hash.slice(1))) {
    var deepTarget = document.getElementById(window.location.hash.slice(1));
    window.addEventListener('load', function () {
      deepTarget.scrollIntoView({ behavior: 'auto' });
      history.replaceState(null, '', window.location.pathname + window.location.search);
    });
  }

  /* כותרת עליונה - קו תחתון אחרי גלילה */
  var header = document.querySelector('.header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* תפריט מובייל */
  var menuBtn = document.querySelector('.menu-btn');
  var mobileNav = document.getElementById('mobile-nav');
  var setMenu = function (open) {
    mobileNav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'סגירת התפריט' : 'פתיחת התפריט');
  };
  menuBtn.addEventListener('click', function () {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });
  mobileNav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* סימון הפריט הפעיל בתפריט */
  var navLinks = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    navLinks.forEach(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) spy.observe(el);
    });
    spy.observe(document.getElementById('top')); /* בראש העמוד אף פריט לא מסומן */
  }

  /* רילסים - נטענים רק כשמתקרבים אליהם, כדי שהעמוד ייפתח מהר */
  var reels = document.querySelectorAll('.reel[data-reel]');
  var loadReel = function (card) {
    if (card.querySelector('iframe')) return;
    var frame = document.createElement('iframe');
    frame.src = 'https://www.instagram.com/reel/' + card.dataset.reel + '/embed/';
    frame.title = 'רילס ' + (Array.prototype.indexOf.call(reels, card) + 1) + ' של שיר גלילי באינסטגרם';
    frame.loading = 'lazy';
    frame.allowFullscreen = true;
    frame.setAttribute('scrolling', 'no');
    card.appendChild(frame);
  };
  if ('IntersectionObserver' in window) {
    var reelObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { loadReel(entry.target); reelObserver.unobserve(entry.target); }
      });
    }, { rootMargin: '300px 300px' });
    reels.forEach(function (card) { reelObserver.observe(card); });
  } else {
    reels.forEach(loadReel);
  }

  var track = document.querySelector('.reels__track');
  document.querySelectorAll('.reels__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      /* ב-RTL גלילה "קדימה" היא לכיוון שמאל, כלומר ערך שלילי */
      var step = btn.dataset.dir === 'next' ? -296 : 296;
      track.scrollBy({ left: step, behavior: 'smooth' });
    });
  });

  /* טופס - שולח את הפרטים לשיר כהודעת וואטסאפ מוכנה */
  var form = document.getElementById('lead-form');
  var note = document.getElementById('form-note');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var text = [
      'היי שיר, אשמח לתאם שיחת היכרות.',
      'שם: ' + String(data.get('name')).trim(),
      'טלפון: ' + String(data.get('phone')).trim(),
      'גיל הילד/ה: ' + String(data.get('age')).trim()
    ];
    var topic = String(data.get('topic') || '').trim();
    if (topic) text.push('מה מעסיק אותנו: ' + topic);
    text = text.join('\n');
    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
    var win = window.open(url, '_blank');
    if (!win) window.location.href = url;
    note.dataset.state = 'done';
    note.textContent = 'וואטסאפ נפתח עם ההודעה מוכנה - נשאר רק ללחוץ "שלח".';
  });

  /* רשימת תפוצה - שומר את הנרשמים דרך /api/subscribe יחד עם נוסח ההסכמה */
  var nlForm = document.getElementById('nl-form');
  if (nlForm) {
    var nlNote = document.getElementById('nl-note');
    var nlBtn = nlForm.querySelector('button[type="submit"]');
    var nlFail = function (msg, el) {
      nlNote.dataset.state = 'error';
      nlNote.textContent = msg;
      if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    };
    nlForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = nlForm.elements.name, email = nlForm.elements.email, consent = nlForm.elements.consent;
      [name, email, consent].forEach(function (el) { el.removeAttribute('aria-invalid'); });
      if (!name.value.trim()) return nlFail('נא לכתוב שם.', name);
      if (!email.validity.valid || !email.value.trim()) return nlFail('נא לכתוב כתובת מייל תקינה.', email);
      if (!consent.checked) return nlFail('כדי לקבל את החוברת צריך לסמן את תיבת ההסכמה.', consent);
      nlBtn.disabled = true;
      nlNote.dataset.state = '';
      nlNote.textContent = 'שולחת...';
      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.value, email: email.value, consent: true,
          consentVersion: 'v1-2026-12-14',
          source: 'ערכת SOS, עמוד הבית',
          website: nlForm.elements.website.value
        })
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok && d.ok, d: d }; }); })
        .then(function (res) {
          if (res.ok) {
            nlNote.dataset.state = 'done';
            nlNote.textContent = res.d.already ? 'את/ה כבר ברשימה, הנה החוברת:' : 'תודה! נרשמת לרשימת התפוצה. הנה החוברת:';
            var nlDl = document.getElementById('nl-dl');
            if (nlDl) { nlDl.classList.add('is-on'); document.getElementById('nl-dl-link').focus(); }
          } else {
            nlFail('משהו לא עבד. אפשר לנסות שוב או לכתוב לי בוואטסאפ.');
          }
        })
        .catch(function () { nlFail('אין חיבור כרגע. אפשר לנסות שוב בעוד רגע.'); })
        .then(function () { nlBtn.disabled = false; });
    });
  }

  /* כפתור וואטסאפ קבוע בתחתית המסך במובייל: מופיע אחרי שעוברים את פתיחת העמוד,
     ונעלם כשטופס יצירת הקשר כבר על המסך */
  var stickyCta = document.querySelector('.sticky-cta');
  if (stickyCta && 'IntersectionObserver' in window) {
    var heroIn = true, contactIn = false;
    var syncSticky = function () { stickyCta.classList.toggle('is-visible', !heroIn && !contactIn); };
    var watch = function (id, set) {
      var el = document.getElementById(id);
      if (el) new IntersectionObserver(function (entries) { set(entries[0].isIntersecting); syncSticky(); }).observe(el);
    };
    watch('top', function (v) { heroIn = v; });
    watch('contact', function (v) { contactIn = v; });
  }

  /* ── תנועה בגלילה (כבויה כשבמכשיר מוגדרת "הפחתת תנועה") ── */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('[data-reveal]');

  /* דירוג קל בין פריטים סמוכים (רשימות, בועות) */
  document.querySelectorAll('.focus-list, .chat').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (el, i) { el.style.setProperty('--d', (i * 110) + 'ms'); });
  });

  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); revealObserver.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ציטוט שנדלק מילה אחרי מילה תוך כדי גלילה */
  var quote = document.querySelector('[data-words]');
  var words = [];
  if (quote && !reduce) {
    var full = quote.textContent.trim();
    quote.setAttribute('aria-label', full);
    quote.innerHTML = full.split(/\s+/).map(function (w) {
      return '<span class="w" aria-hidden="true">' + w + '</span>';
    }).join(' ');
    words = quote.querySelectorAll('.w');
  }

  var clamp = function (n) { return Math.max(0, Math.min(1, n)); };
  /* 0 כשהאלמנט נכנס מלמטה, 1 כשהוא מגיע לגובה `end` של המסך */
  var progressOf = function (el, start, end) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    return clamp((vh * start - r.top) / (vh * (start - end)));
  };
  var bar = document.querySelector('.progress');
  var zooms = document.querySelectorAll('[data-zoom]');
  var art = document.querySelector('[data-progress]');
  var floaters = document.querySelectorAll('.float__item');
  var paused = false;
  var ticking = false;

  var update = function () {
    ticking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    bar.style.setProperty('--scroll', max > 0 ? clamp(window.scrollY / max) : 0);
    if (reduce) return;
    if (words.length) {
      var lit = Math.round(progressOf(quote, 0.85, 0.35) * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < lit);
    }
    zooms.forEach(function (frame) {
      var p = progressOf(frame, 1, 0.1);
      var zoom = frame.dataset.zoom === 'in' ? 1.18 - 0.18 * p : 1 + 0.1 * clamp(window.scrollY / window.innerHeight);
      frame.style.setProperty('--zoom', zoom.toFixed(3));
    });
    if (art) art.style.setProperty('--p', progressOf(art, 1, 0.45).toFixed(3));
    if (!paused) {
      floaters.forEach(function (item) {
        var r = item.parentNode.getBoundingClientRect();
        if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
        item.style.setProperty('--py', (r.top * -Number(item.dataset.speed)).toFixed(1) + 'px');
      });
    }
  };
  var requestUpdate = function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();

  /* כפתור עצירת אנימציות (נשמר לביקור הבא) */
  var toggle = document.querySelector('.motion-toggle');
  var pauseHooks = [];
  var toggleJourney = function (fn) { pauseHooks.push(fn); fn(paused); };
  var setPaused = function (value) {
    paused = value;
    pauseHooks.forEach(function (fn) { fn(value); });
    document.documentElement.classList.toggle('no-motion', value);
    toggle.setAttribute('aria-pressed', String(value));
    toggle.textContent = value ? 'הפעלת אנימציות' : 'עצירת אנימציות';
    try { localStorage.setItem('motion', value ? 'off' : 'on'); } catch (e) { /* אחסון חסום - לא נורא */ }
  };
  toggle.addEventListener('click', function () { setPaused(!paused); });
  try { if (localStorage.getItem('motion') === 'off') setPaused(true); } catch (e) { /* ממשיכים כרגיל */ }


  /* ── מסע הגלילה: זרע אפור שצומח לעץ צבעוני לאורך כל העמוד ──
     80 פריימים מסרטון שנוצר ב-Higgsfield, ארוזים בקובץ zip אחד (ללא דחיסה).
     בגלילה מציירים את הפריים המתאים על קנבס קבוע ברקע, עם מעבר רך בין פריימים. */
  var JOURNEY_SRC = 'https://d2ol7oe51mr4n9.cloudfront.net/user_3LTNv4xvOSgQ2E3U6UkW5YXIYzz/0eeeddc4-449c-48a8-83b6-37bd6a89e33d.zip';
  var journey = document.querySelector('.journey');
  var saveData = navigator.connection && navigator.connection.saveData;
  if (journey && !saveData && window.fetch && window.Blob && window.URL) {
    document.documentElement.classList.add('has-journey');
    var jc = journey.querySelector('canvas');
    var jx = jc.getContext('2d');
    var imgs = [];
    var target = 0, shown = -1, jPaused = false;

    var size = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      jc.width = Math.round(window.innerWidth * dpr);
      jc.height = Math.round(window.innerHeight * dpr);
      shown = -1;
    };
    var cover = function (img, alpha) {
      var cw = jc.width, ch = jc.height, s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      var w = img.naturalWidth * s, h = img.naturalHeight * s;
      jx.globalAlpha = alpha;
      /* במסך צר (נייד) מעגנים לתחתית כדי שהגבעה והעץ יישארו בתמונה */
      jx.drawImage(img, (cw - w) / 2, ch > cw ? ch - h : (ch - h) / 2, w, h);
    };
    var ok = function (i) { return imgs[i] && imgs[i].complete && imgs[i].naturalWidth; };
    var draw = function () {
      if (!imgs.length || Math.abs(target - shown) < 0.002) return;
      var a = Math.floor(target), frac = target - a;
      if (!ok(a)) return;
      cover(imgs[a], 1);
      if (frac > 0.01 && ok(a + 1)) cover(imgs[a + 1], frac);
      jx.globalAlpha = 1;
      shown = target;
      journey.classList.add('is-ready');
    };
    var progress = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? clamp(window.scrollY / max) : 0;
    };
    var tick = function () {
      if (imgs.length && !reduce && !jPaused) {
        var last = imgs.length - 1, goal = progress() * last;
        /* מעט אינרציה כדי שהצמיחה תרגיש רכה */
        target += (goal - target) * 0.16;
        if (Math.abs(goal - target) < 0.01) target = goal;
        /* ככל שהעולם נצבע, השכבה הלבנה מעל הציור מתבהרת */
        journey.style.setProperty('--veil', (0.6 - 0.2 * (target / last)).toFixed(3));
      }
      draw();
      window.requestAnimationFrame(tick);
    };
    /* פירוק zip לא דחוס: עוברים על כותרות הקבצים ושולפים כל תמונה */
    var unzip = function (buf) {
      var v = new DataView(buf), out = [], o = 0;
      while (o + 30 <= buf.byteLength && v.getUint32(o, true) === 0x04034b50) {
        var n = v.getUint16(o + 26, true), e = v.getUint16(o + 28, true), len = v.getUint32(o + 18, true);
        var at = o + 30 + n + e;
        out.push(new Blob([buf.slice(at, at + len)], { type: 'image/webp' }));
        o = at + len;
      }
      return out;
    };
    var start = function () {
      fetch(JOURNEY_SRC).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      }).then(function (buf) {
        imgs = unzip(buf).map(function (blob) {
          var im = new Image();
          im.decoding = 'async';
          im.onload = function () { shown = -1; };
          im.src = URL.createObjectURL(blob);
          return im;
        });
        /* במצב "הפחתת תנועה" מציגים רק את העץ הצבעוני, בלי תזוזה */
        target = reduce ? imgs.length - 1 : progress() * (imgs.length - 1);
      }).catch(function () {
        /* אם הטעינה נכשלה - האתר חוזר לרקעים הרגילים */
        document.documentElement.classList.remove('has-journey');
      });
    };
    size();
    window.addEventListener('resize', size);
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
    tick();
    toggleJourney(function (v) { jPaused = v; });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
