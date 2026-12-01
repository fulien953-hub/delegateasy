/* Delegateasy: analytics events and small page behaviours.
   Events go to Umami and, once GA4_ID is filled in, to Google Analytics 4. Umami tracks
   the data-umami-event clicks in the HTML by itself; this file copies those clicks to GA4
   and sends the events that need logic (card views, pulse votes, FAQ opens, completed
   bookings, form sends). It also loads the Cal.com calendar on /book/.
   Nothing here is required to read the site: if this file fails, every page still works. */
(function () {
  'use strict';

  /* Analytics IDs. Empty means the tool stays off; fill them in when the accounts exist.
     Umami: the website ID from Umami Cloud. GA4: the Measurement ID ("G-..."). */
  var UMAMI_WEBSITE_ID = '';
  var GA4_ID = '';
  var SITE_HOSTS = ['delegateasy.com', 'www.delegateasy.com'];

  /* Russian pages live under /ru/ with <html lang="ru">; texts this file writes follow suit. */
  var LANG = /^ru\b/i.test(document.documentElement.lang || '') ? 'ru' : 'en';
  var PREFIX = LANG === 'ru' ? '/ru' : '';

  /* The Russian site is its own universal version with its own topics. */
  var TOPICS = LANG === 'ru' ? {
    chatbot: 'Чат-бот',
    calls: 'ИИ-ассистент для звонков',
    automation: 'Автоматизация под задачу',
    other: 'Другое'
  } : {
    approvals: 'Owner approvals',
    deadlines: 'Ohio deadlines',
    notice: '3-day notices',
    calls: 'AI call assistant',
    other: 'Something else'
  };

  var TEXT = LANG === 'ru' ? {
    subject: 'Сообщение с delegateasy.com: ',
    topic: 'Тема: ',
    opened: 'Должно открыться ваше почтовое приложение с заполненным письмом. Если не открылось, напишите на team@delegateasy.com.'
  } : {
    subject: 'Note from delegateasy.com: ',
    topic: 'Topic: ',
    opened: "Your email app should open with the note filled in. If it didn't, write to team@delegateasy.com."
  };

  function onThanksPage() {
    return location.pathname === PREFIX + '/thanks/';
  }

  /* Umami is cookie-free. It only counts on the live domain (data-domains). */
  function loadUmami() {
    if (!UMAMI_WEBSITE_ID) return;
    var script = document.createElement('script');
    script.defer = true;
    script.src = 'https://cloud.umami.is/script.js';
    script.setAttribute('data-website-id', UMAMI_WEBSITE_ID);
    script.setAttribute('data-domains', SITE_HOSTS.join(','));
    /* The query string of /thanks/ stays out of analytics. */
    if (onThanksPage()) script.setAttribute('data-exclude-search', 'true');
    document.head.appendChild(script);
  }

  /* Google Analytics 4 loads only on the live domain, only once GA4_ID is filled in, and
     never for visitors whose browser sends Do Not Track or Global Privacy Control. */

  function privacySignal() {
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    return dnt === '1' || dnt === 'yes' || navigator.globalPrivacyControl === true;
  }

  /* EU, EEA, UK and Switzerland, where analytics cookies need consent. Google Analytics
     keeps no cookies for visitors Google places there, and doesn't load at all on devices
     set to a European time zone. */
  var CONSENT_REGIONS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
    'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];

  function europeanTimeZone() {
    try {
      var zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return /^(Europe|Arctic)\//.test(zone) ||
        ['Atlantic/Reykjavik', 'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Faroe',
          'Africa/Ceuta', 'Asia/Nicosia', 'Asia/Famagusta'].indexOf(zone) !== -1;
    } catch (e) {
      return true; /* can't tell: stay on the safe side */
    }
  }

  /* The per-person ref code never goes to Google; on /thanks/ no query string at all. */
  function urlForGoogle(url, dropQuery) {
    try {
      var parsed = new URL(url);
      if (dropQuery) parsed.search = '';
      else parsed.searchParams.delete('ref');
      return parsed.toString();
    } catch (e) {
      return '';
    }
  }

  function loadGoogleAnalytics() {
    if (!GA4_ID) return;
    if (SITE_HOSTS.indexOf(location.hostname) === -1) return;
    if (privacySignal() || europeanTimeZone()) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    window.gtag('consent', 'default', { analytics_storage: 'denied', region: CONSENT_REGIONS });
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: urlForGoogle(location.href, onThanksPage()),
      page_referrer: urlForGoogle(document.referrer, false)
    });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
    document.head.appendChild(script);
  }

  function sendToGoogle(name, data) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, data || {});
    } catch (e) { /* analytics must never break the page */ }
  }

  /* Umami tracks data-umami-event clicks by itself; this sends the same clicks to GA4. */
  function mirrorClicksToGoogle() {
    document.addEventListener('click', function (event) {
      if (typeof window.gtag !== 'function' || !event.target.closest) return;
      var element = event.target.closest('[data-umami-event]');
      if (!element) return;
      var data = {};
      Array.prototype.forEach.call(element.attributes, function (attribute) {
        var match = attribute.name.match(/^data-umami-event-([\w-]+)$/);
        if (match) data[match[1].replace(/-/g, '_')] = attribute.value;
      });
      sendToGoogle(element.getAttribute('data-umami-event'), data);
    }, true);
  }

  /* Sends an event to Umami and GA4. umami.track returns a promise.
     Locally nothing is sent: Umami checks data-domains, GA4 doesn't load. */
  function track(name, data) {
    sendToGoogle(name, data);
    try {
      if (window.umami && typeof window.umami.track === 'function') {
        return Promise.resolve(window.umami.track(name, data)).catch(function () {});
      }
    } catch (e) { /* analytics must never break the page */ }
    return Promise.resolve();
  }

  /* Resolves when the promise settles or after ms milliseconds, whichever comes first. */
  function within(ms, promise) {
    return Promise.race([promise, new Promise(function (resolve) { setTimeout(resolve, ms); })]);
  }

  function tags() {
    return window.daAttr ? window.daAttr.get() : {};
  }

  function topicFromUrl() {
    var topic = new URLSearchParams(location.search).get('topic');
    return Object.prototype.hasOwnProperty.call(TOPICS, topic) ? topic : '';
  }

  /* Home: a card counts as seen once at least half of it stays on screen for one second. */
  function initCardViews() {
    var cards = document.querySelectorAll('[data-offer-grid] [data-offer]');
    if (!cards.length || !('IntersectionObserver' in window)) return;
    var timers = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var card = entry.target;
        var offer = card.getAttribute('data-offer');
        if (entry.intersectionRatio >= 0.5) {
          if (!timers[offer]) {
            timers[offer] = setTimeout(function () {
              observer.unobserve(card);
              track('offer_' + offer + '_view', { position: card.getAttribute('data-position') || '' });
            }, 1000);
          }
        } else if (timers[offer]) {
          clearTimeout(timers[offer]);
          delete timers[offer];
        }
      });
    }, { threshold: [0, 0.5] });
    cards.forEach(function (card) { observer.observe(card); });
  }

  /* Home: an anonymous poll. The visitor can switch to another answer; each answer is
     counted at most once per page load, so clicking back and forth doesn't inflate it. */
  function initPulse() {
    var pulse = document.querySelector('[data-pulse]');
    if (!pulse) return;
    pulse.hidden = false;
    var counted = {};
    pulse.addEventListener('click', function (event) {
      var button = event.target.closest('[data-vote]');
      if (!button) return;
      var vote = button.getAttribute('data-vote');
      if (!counted[vote]) {
        counted[vote] = true;
        track('vote_' + vote);
      }
      pulse.querySelectorAll('[data-vote]').forEach(function (other) {
        other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
      });
      var thanks = pulse.querySelector('[data-pulse-thanks]');
      if (!thanks) return;
      var link = thanks.querySelector('a[href^="' + PREFIX + '/book/"]');
      if (link) {
        var topic = vote !== 'none' && vote !== 'other' ? vote : '';
        if (topic) {
          link.setAttribute('data-topic', topic);
          link.setAttribute('data-umami-event-topic', topic);
        } else {
          link.removeAttribute('data-topic');
          link.removeAttribute('data-umami-event-topic');
        }
        link.setAttribute('href', window.daAttr ? window.daAttr.withParams(PREFIX + '/book/', topic) : PREFIX + '/book/');
      }
      if (thanks.hidden) {
        thanks.hidden = false;
        thanks.focus();
      }
    });
  }

  /* The phone menu is a <details>: close it after a tap on a link to a section of the same page. */
  function initMenu() {
    document.querySelectorAll('details.menu .menu__panel a').forEach(function (link) {
      link.addEventListener('click', function () {
        link.closest('details').open = false;
      });
    });
  }

  function initFaq() {
    document.querySelectorAll('details[data-faq]').forEach(function (details) {
      details.addEventListener('toggle', function () {
        if (details.open) track('faq_open', { q: details.getAttribute('data-faq') });
      });
    });
  }

  /* /book/: show the topic from the link and preselect it in the fallback form. */
  function initBookTopic() {
    var topic = topicFromUrl();
    if (!topic) return;
    var line = document.querySelector('[data-topic-line]');
    if (line && topic !== 'other') {
      line.querySelector('[data-topic-label]').textContent = TOPICS[topic];
      line.hidden = false;
    }
    var select = document.querySelector('form[data-fallback-form] select[name="topic"]');
    if (select) select.value = topic;
  }

  /* Counts a booking once, even if both the embed event and /thanks/ report it. */
  function bookingCompleted(uid, source, topic) {
    var key = 'da_booked_' + (uid || 'unknown');
    try {
      if (sessionStorage.getItem(key)) return Promise.resolve();
      sessionStorage.setItem(key, '1');
    } catch (e) { /* storage blocked: count it anyway */ }
    var t = tags();
    return within(1500, track('booking_completed', {
      topic: topic || 'none',
      utm_campaign: t.utm_campaign || '',
      utm_content: t.utm_content || '',
      source: source
    }));
  }

  /* Official Cal.com embed loader, as generated by the Embed dialog in Cal.com. */
  function loadCalLoader() {
    (function (C, A, L) { var p = function (a, ar) { a.q.push(ar); }; var d = C.document; C.Cal = C.Cal || function () { var cal = C.Cal; var ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; } if (ar[0] === L) { var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || []; if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');
  }

  /* /book/: inline calendar. Prefills the topic, passes the DM tags, and after a booking
     sends the visitor to /thanks/ (Cal.com's own redirect setting stays off). */
  function initCalendar() {
    var box = document.getElementById('cal-embed');
    if (!box) return;
    var calLink = box.getAttribute('data-cal-link') || '';
    if (!calLink) return; /* no Cal.com link: nothing to load */
    var namespace = box.getAttribute('data-cal-namespace') || 'intro-15';
    var topic = topicFromUrl();
    var t = tags();
    var config = { layout: 'month_view' };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (key) {
      if (t[key]) config[key] = t[key];
    });
    if (t.ref) config.ref = t.ref;
    if (t.utm_content) config.dm_variant = t.utm_content;
    if (topic) config.topic = TOPICS[topic];

    var placeholder = box.querySelector('[data-cal-placeholder]');
    if (placeholder) placeholder.remove();
    box.classList.add('is-live');

    loadCalLoader();
    window.Cal('init', namespace, { origin: 'https://cal.com' });
    window.Cal.ns[namespace]('inline', { elementOrSelector: '#cal-embed', calLink: calLink, config: config });
    window.Cal.ns[namespace]('on', {
      action: 'bookingSuccessfulV2',
      callback: function (event) {
        var data = (event && event.detail && event.detail.data) || {};
        bookingCompleted(data.uid, 'embed', topic).then(function () {
          location.assign(PREFIX + '/thanks/?booked=1' + (topic ? '&topic=' + encodeURIComponent(topic) : ''));
        });
      }
    });
  }

  /* /thanks/: pick the message for a booking or a note. */
  function initThanks() {
    var blocks = document.querySelectorAll('[data-thanks]');
    if (!blocks.length) return;
    var params = new URLSearchParams(location.search);
    var variant = 'default';
    if (params.get('via') === 'form') variant = 'form';
    else if (params.get('booked') === '1' || params.get('uid')) variant = 'booked';
    blocks.forEach(function (block) {
      block.hidden = block.getAttribute('data-thanks') !== variant;
    });
    /* Only if Cal.com's own redirect is ever switched on: it adds ?uid=… to the URL. */
    if (params.get('uid')) bookingCompleted(params.get('uid'), 'redirect', topicFromUrl());
  }

  /* /book/: the note form. While its action is a mailto: address, it opens the visitor's
     email app with the note filled in. With a webhook URL as the action (for example
     n8n), it sends form_submit and then posts the form there. */
  function initForm() {
    var form = document.querySelector('form[data-fallback-form]');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      var fields = form.elements;
      if (fields.website && fields.website.value) { /* honeypot filled: a bot */
        event.preventDefault();
        return;
      }
      var action = form.getAttribute('action') || '';
      var topic = (fields.topic && fields.topic.value) || 'other';
      if (action.indexOf('mailto:') === 0) {
        event.preventDefault();
        var company = fields.company ? fields.company.value.trim() : '';
        var body = [
          fields.message ? fields.message.value.trim() : '',
          '',
          fields.name.value.trim() + (company ? ', ' + company : ''),
          fields.email.value.trim(),
          '',
          TEXT.topic + (TOPICS[topic] || topic)
        ].join('\n');
        var subject = TEXT.subject + (TOPICS[topic] || TOPICS.other);
        track('form_submit', { topic: topic });
        location.href = action.split('?')[0] + '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);
        var status = form.querySelector('[data-form-status]');
        if (status) {
          status.textContent = TEXT.opened;
          status.hidden = false;
        }
        return;
      }
      if (form.getAttribute('data-sending')) return;
      event.preventDefault();
      form.setAttribute('data-sending', '1');
      within(800, track('form_submit', { topic: topic })).then(function () { form.submit(); });
    });
  }

  function init() {
    loadUmami();
    loadGoogleAnalytics();
    mirrorClicksToGoogle();
    initCardViews();
    initPulse();
    initMenu();
    initFaq();
    initBookTopic();
    initCalendar();
    initThanks();
    initForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
