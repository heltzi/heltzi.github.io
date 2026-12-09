/*
 * Privacy helpers for this site
 *
 * 1. Google Analytics is loaded ONLY after the visitor clicks "Accept" in the
 *    banner (§ 25 TDDDG / GDPR). The choice is stored in localStorage and can
 *    be changed at any time via any link with the attribute data-cookie-settings.
 * 2. YouTube videos are shown as placeholders and loaded (from
 *    youtube-nocookie.com) only when the visitor clicks to play.
 */
(function () {
  'use strict';

  var GA_ID = 'G-TBMQBG3TC5';
  var STORAGE_KEY = 'analytics-consent'; // 'granted' | 'denied'
  var memoryChoice = null; // fallback if localStorage is blocked

  function getChoice() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return memoryChoice; }
  }

  function setChoice(value) {
    memoryChoice = value;
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* ignore */ }
  }

  /* ---------- Google Analytics ---------- */

  function loadAnalytics() {
    window['ga-disable-' + GA_ID] = false;
    if (window.__gaLoaded) return;
    window.__gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function stopAnalytics() {
    // Official opt-out flag: stops gtag.js from sending anything on this page.
    window['ga-disable-' + GA_ID] = true;
    // Remove Google Analytics cookies that may have been set earlier.
    var host = window.location.hostname;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid' || name === '_gat') {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  /* ---------- Consent banner ---------- */

  var banner = null;

  function privacyUrl() {
    var el = document.querySelector('a[href$="privacy.html"]');
    return el ? el.getAttribute('href') : 'privacy.html';
  }

  function hideBanner() {
    if (banner) { banner.parentNode.removeChild(banner); banner = null; }
  }

  function choose(value) {
    setChoice(value);
    hideBanner();
    if (value === 'granted') { loadAnalytics(); } else { stopAnalytics(); }
  }

  function showBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.id = 'consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML =
      '<p>I use Google Analytics to see how many people visit this site. ' +
      'It only runs if you agree: it then sets cookies and sends usage data to Google. ' +
      'You can change your choice at any time via “Cookie settings” in the menu. ' +
      'Details: <a href="' + privacyUrl() + '">privacy policy</a>.</p>' +
      '<div class="consent-buttons">' +
      '<button type="button" data-consent="denied">Decline</button>' +
      '<button type="button" data-consent="granted">Accept</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute('data-consent');
      if (v) choose(v);
    });
    document.body.appendChild(banner);
  }

  window.openCookieSettings = function () { showBanner(); return false; };

  /* ---------- YouTube click-to-load ---------- */

  function initVideos() {
    var nodes = document.querySelectorAll('.yt-placeholder[data-video-id]');
    Array.prototype.forEach.call(nodes, function (node) {
      var id = node.getAttribute('data-video-id');
      var btn = node.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
        iframe.title = node.getAttribute('data-title') || 'YouTube video player';
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        node.innerHTML = '';
        node.appendChild(iframe);
        node.classList.add('yt-loaded');
      });
    });
  }

  /* ---------- Start ---------- */

  function init() {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('[data-cookie-settings]');
      if (a) { e.preventDefault(); showBanner(); }
    });
    var choice = getChoice();
    if (choice === 'granted') { loadAnalytics(); }
    else if (choice !== 'denied') { showBanner(); }
    initVideos();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
