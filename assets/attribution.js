/* Delegateasy: keeps the tags from a LinkedIn DM link (utm_*, ref) for the whole visit
   and adds them, plus the page's topic, to every link to /book/ (and /ru/book/).
   Link format and placeholders: see README.md. */
(function () {
  'use strict';

  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'];
  var STORE_KEY = 'da_attr';
  var memory = null;

  function load() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return memory;
    }
  }

  function save(value) {
    memory = value;
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(value));
    } catch (e) { /* storage blocked: the tags still work on this page */ }
  }

  var fromUrl = {};
  var params = new URLSearchParams(location.search);
  KEYS.forEach(function (key) {
    var value = params.get(key);
    if (value) fromUrl[key] = value.slice(0, 100);
  });

  /* First touch wins: the first tagged link of the visit is the one we keep. */
  var tags = load();
  if (!tags && Object.keys(fromUrl).length) {
    tags = fromUrl;
    save(tags);
  }
  tags = tags || {};

  function withParams(href, topic) {
    var url = new URL(href, location.origin);
    KEYS.forEach(function (key) {
      if (tags[key]) url.searchParams.set(key, tags[key]);
    });
    if (topic) url.searchParams.set('topic', topic);
    return url.pathname + url.search + url.hash;
  }

  function referrerPath() {
    try {
      var referrer = new URL(document.referrer);
      return referrer.origin === location.origin ? referrer.pathname : '';
    } catch (e) {
      return '';
    }
  }

  function decorate() {
    document.querySelectorAll('a[href^="/book/"], a[href^="/ru/book/"]').forEach(function (link) {
      link.setAttribute('href', withParams(link.getAttribute('href'), link.getAttribute('data-topic')));
    });
    document.querySelectorAll('form[data-attr-fields]').forEach(function (form) {
      KEYS.forEach(function (key) {
        var field = form.elements[key];
        if (field && tags[key]) field.value = tags[key];
      });
      if (form.elements.page) form.elements.page.value = referrerPath();
    });
  }

  window.daAttr = {
    get: function () {
      var copy = {};
      KEYS.forEach(function (key) {
        if (tags[key]) copy[key] = tags[key];
      });
      return copy;
    },
    withParams: withParams
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', decorate);
  } else {
    decorate();
  }
})();
