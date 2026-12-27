/* Meta Pixel and Google Analytics. Nothing is loaded from either until the visitor clicks Accept. */
(function () {
  'use strict';
  var PIXEL_ID = '1206027721826525'; /* Marco Sager Consulting Pixel */
  var GA_ID = 'G-WV6P56BVDC'; /* GA4 property Marco Sager Consulting */
  var KEY = 'ms-consent';

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function gtag() { window.dataLayer.push(arguments); }

  function loadGoogle() {
    window['ga-disable-' + GA_ID] = false;
    /* Local test runs stay out of the reports. */
    if (window.dataLayer || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    window.dataLayer = [];
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  function loadAll() { loadPixel(); loadGoogle(); }

  function loadPixel() {
    if (window.fbq) { window.fbq('consent', 'grant'); return; }
    var n = window.fbq = window._fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  /* Button clicks. A booking click is not a confirmed booking. */
  function track(name) { if (window.dataLayer) gtag('event', name); }
  function meta(type, name) { if (window.fbq) window.fbq(type, name); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || read() !== 'yes') return;
    if (a.hostname === 'calendly.com') { meta('trackCustom', 'BookingClick'); track('booking_click'); }
    else if (a.hostname === 'wa.me') { meta('track', 'Contact'); track('whatsapp_click'); }
    else if (a.protocol === 'mailto:') track('email_click');
    else if (a.hostname === 'book.marcosager.com' || a.hostname === 'bookth.marcosager.com') track('book_click');
    else {
      var social = /(^|\.)(facebook|instagram|tiktok|youtube|linkedin)\.com$/.exec(a.hostname);
      if (social) track(social[2] + '_click');
    }
  });

  var box;
  function close() { if (box) { box.remove(); box = null; } }

  function show() {
    if (box) return;
    var de = document.documentElement.lang === 'de';
    box = document.createElement('div');
    box.className = 'consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookies');
    var p = document.createElement('p');
    p.textContent = de
      ? 'Dürfen wir Cookies von Meta (Facebook) und Google nutzen, um Besuche und unsere Werbung zu messen?'
      : 'May we use Meta (Facebook) and Google cookies to measure visits and our advertising?';
    box.appendChild(p);
    [['no', de ? 'Ablehnen' : 'Decline'], ['yes', de ? 'Akzeptieren' : 'Accept']].forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.consent = c[0];
      b.textContent = c[1];
      b.addEventListener('click', function () {
        save(c[0]);
        if (c[0] === 'yes') loadAll();
        else {
          window['ga-disable-' + GA_ID] = true;
          if (window.fbq) window.fbq('consent', 'revoke');
        }
        close();
      });
      box.appendChild(b);
    });
    document.body.appendChild(box);
  }

  function label() { return document.documentElement.lang === 'de' ? 'Cookie-Einstellungen' : 'Cookie settings'; }

  /* "Cookie settings" button in the footer lets the visitor change the choice. */
  var footer = document.querySelector('.footer-bottom');
  var link;
  if (footer) {
    link = document.createElement('button');
    link.type = 'button';
    link.className = 'consent-reopen';
    link.textContent = label();
    link.addEventListener('click', show);
    footer.appendChild(link);
  }

  /* Relabel the button and redraw the open banner when the language is switched. */
  new MutationObserver(function () {
    if (link) link.textContent = label();
    if (box) { close(); show(); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  if (read() === 'yes') loadAll();
  else if (read() !== 'no') show();
})();
