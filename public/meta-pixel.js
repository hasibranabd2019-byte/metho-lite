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
    window.__METHO_META_FBEVENTS_STATUS = 'loading';
    t.onload = function () {
      window.__METHO_META_FBEVENTS_STATUS = 'loaded';
      console.info('[METHO Meta Pixel] fbevents.js loaded:', {
        pixelId: PIXEL_ID,
        callMethodAvailable: typeof window.fbq.callMethod === 'function'
      });
    };
    t.onerror = function () {
      window.__METHO_META_FBEVENTS_STATUS = 'error';
      console.error('[METHO Meta Pixel] fbevents.js failed to load. Check browser content blockers, network, or CSP.');
    };
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', PIXEL_ID);

  function createEventId(eventName) {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') return 'metho-' + String(eventName || 'event').toLowerCase() + '-' + window.crypto.randomUUID();
    } catch (error) {}
    return 'metho-' + String(eventName || 'event').toLowerCase() + '-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  }

  function track(eventName, params, eventId) {
    var id = eventId ? String(eventId) : createEventId(eventName);
    var payload = params || {};
    var fbqAvailable = typeof window.fbq === 'function';
    if (fbqAvailable) {
      try {
        window.fbq('track', eventName, payload, { eventID: id });
        console.info('[METHO Meta Pixel] queued in browser:', eventName, {
          pixelId: PIXEL_ID, eventId: id, transport: 'browser-pixel'
        });
      } catch (error) {
        console.warn('[METHO Meta Pixel] queue call failed:', eventName, error);
      }
    }

    // Purchase is sent by the trusted order API; all other events are mirrored server-side.
    if (eventName !== 'Purchase') {
      try {
        fetch('/api/meta/events', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ event_name: eventName, event_id: id, custom_data: payload }),
          cache: 'no-store',
          keepalive: true,
          credentials: 'same-origin'
        }).then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (result) {
            if (!response.ok || result.server_sent !== true) {
              console.warn('[METHO Meta CAPI] server did not confirm event:', eventName, {
                status: response.status,
                reason: result.reason || result.error || 'unknown',
                eventId: id
              });
              return;
            }
            console.info('[METHO Meta CAPI] event accepted by Meta:', eventName, {
              eventId: id,
              serverSent: true
            });
          });
        }).catch(function (error) {
          console.warn('[METHO Meta CAPI] first-party transport failed:', eventName, {
            eventId: id,
            message: String(error && error.message || error)
          });
        });
      } catch (error) {
        console.warn('[METHO Meta CAPI] first-party transport unavailable:', eventName, error);
      }
    }
    return fbqAvailable;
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
