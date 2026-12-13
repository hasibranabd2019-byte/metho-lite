/* METHO Browser Pixel — isolated, browser-only integration. */
(function (window, document) {
  'use strict';
  if (window.__METHO_META_PIXEL_INITIALIZED__) return;
  window.__METHO_META_PIXEL_INITIALIZED__ = true;

  var PIXEL_ID = '1189153513803874';
  (function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', PIXEL_ID);

  function track(eventName, params, eventId) {
    var fbqAvailable = typeof window.fbq === 'function';
    if (!fbqAvailable) {
      console.warn('[METHO Meta Pixel] unavailable; event not queued:', eventName);
      return false;
    }
    try {
      var options = eventId ? { eventID: String(eventId) } : undefined;
      if (options) window.fbq('track', eventName, params || {}, options);
      else window.fbq('track', eventName, params || {});
      console.info('[METHO Meta Pixel] queued in browser:', eventName, {
        pixelId: PIXEL_ID,
        eventId: eventId ? String(eventId) : null,
        transport: 'browser-pixel-only'
      });
      return true;
    } catch (error) {
      console.warn('[METHO Meta Pixel] queue call failed:', eventName, error);
      return false;
    }
  }

  window.MethoMetaPixel = Object.freeze({
    pixelId: PIXEL_ID,
    track: track,
    isAvailable: function () { return typeof window.fbq === 'function'; }
  });

  if (!window.__methoMetaPageViewSent) {
    window.__methoMetaPageViewSent = true;
    track('PageView');
  }
})(window, document);
