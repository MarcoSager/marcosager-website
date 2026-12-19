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
    if (window.dataLayer) return;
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
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || read() !== 'yes' || !window.fbq) return;
    if (a.href.indexOf('/widget/booking/') > -1) { window.fbq('trackCustom', 'BookingClick'); gtag('event', 'booking_click'); }
    else if (a.href.indexOf('https://wa.me/') === 0) { window.fbq('track', 'Contact'); gtag('event', 'whatsapp_click'); }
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

  /* "Cookies" button in the footer lets the visitor change the choice. */
  var footer = document.querySelector('.footer-bottom');
  if (footer) {
    var link = document.createElement('button');
    link.type = 'button';
    link.className = 'consent-reopen';
    link.textContent = 'Cookies';
    link.addEventListener('click', show);
    footer.appendChild(link);
  }

  /* Redraw the open banner when the language is switched. */
  new MutationObserver(function () {
    if (box) { close(); show(); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  if (read() === 'yes') loadAll();
  else if (read() !== 'no') show();
})();
