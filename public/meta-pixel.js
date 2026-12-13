/* METHO Browser Pixel — isolated, browser-only integration. */
(function (window, document) {
  'use strict';
  var __methoDebugRequested = false;
  try { __methoDebugRequested = new URLSearchParams(window.location.search).get('pixeldebug') === '1'; } catch (e) {}
  if (__methoDebugRequested) {
    function __methoShowBootPanel() {
      if (!document.body) { document.addEventListener('DOMContentLoaded', __methoShowBootPanel, { once: true }); return; }
      if (document.getElementById('metho-pixel-debug-boot')) return;
      var boot = document.createElement('div'); boot.id = 'metho-pixel-debug-boot';
      boot.textContent = 'METHO PIXEL DIAGNOSTIC — script loaded';
      boot.style.cssText = 'position:fixed;z-index:2147483647;left:8px;right:8px;bottom:8px;padding:14px;background:#111827;color:#fff;border:3px solid #22c55e;border-radius:10px;font: bold 14px Arial,sans-serif;';
      document.body.appendChild(boot);
    }
    __methoShowBootPanel();
  }
  if (window.__METHO_META_PIXEL_INITIALIZED__) return;
  window.__METHO_META_PIXEL_INITIALIZED__ = true;

  var PIXEL_ID = '1189153513803874';
  var DEBUG = false;
  try { DEBUG = new URLSearchParams(window.location.search).get('pixeldebug') === '1'; } catch (error) {}

  function updateDebugPanel() {
    if (!DEBUG) return;
    var panel = document.getElementById('metho-pixel-debug-panel');
    if (!document.body) {
      if (!window.__METHO_PIXEL_DEBUG_WAITING__) {
        window.__METHO_PIXEL_DEBUG_WAITING__ = true;
        document.addEventListener('DOMContentLoaded', updateDebugPanel, { once: true });
      }
      return;
    }
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'metho-pixel-debug-panel';
      panel.style.cssText = 'position:fixed;z-index:2147483647;left:8px;right:8px;bottom:8px;padding:12px;background:#111827;color:#fff;border:2px solid #60a5fa;border-radius:10px;font:13px/1.5 Arial,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 4px 18px rgba(0,0,0,.35);';
      document.body.appendChild(panel);
    }
    var events = window.__METHO_META_PIXEL_DEBUG_EVENTS__ || [];
    var testResults = window.__METHO_META_CAPI_TEST_RESULTS__ || {};
    var testNames = ['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout'];
    var testSummary = testNames.map(function (name) {
      return name + ': ' + (testResults[name] || 'not tested');
    }).join('\\n');
    panel.textContent = 'METHO PIXEL DIAGNOSTIC (temporary)\\n' +
      'fbevents.js: ' + (window.__METHO_META_FBEVENTS_STATUS || 'not started') + '\\n' +
      'fbq function: ' + (typeof window.fbq === 'function' ? 'available' : 'unavailable') + '\\n' +
      'fbq callMethod: ' + (window.fbq && typeof window.fbq.callMethod === 'function' ? 'ready' : 'not ready') + '\\n' +
      'Browser events queued: ' + (events.length ? events.join(', ') : 'none') + '\\n' +
      'Meta network requests: ' + ((window.__METHO_META_PIXEL_NETWORK__ || []).slice(-5).join(', ') || 'none observed') + '\\n' +
      'Browser errors: ' + ((window.__METHO_META_PIXEL_ERRORS__ || []).slice(-2).join(' | ') || 'none observed') + '\\n' +
      'CAPI status: ' + (window.__METHO_META_CAPI_STATUS__ || 'not confirmed yet') + '\\n\\n' +
      'CAPI TEST RESULTS (server-only)\\n' + testSummary + '\\n' +
      'Purchase is intentionally excluded; no order will be created.';
    var testButton = document.createElement('button');
    testButton.type = 'button';
    testButton.textContent = window.__METHO_META_CAPI_TEST_RUNNING__ ? 'CAPI test running…' : 'Run CAPI Test (4 events)';
    testButton.disabled = !!window.__METHO_META_CAPI_TEST_RUNNING__;
    testButton.style.cssText = 'display:block;width:100%;margin-top:10px;padding:12px;border:0;border-radius:8px;background:#2563eb;color:#fff;font:bold 14px Arial,sans-serif;cursor:pointer;';
    testButton.addEventListener('click', async function () {
      if (window.__METHO_META_CAPI_TEST_RUNNING__) return;
      window.__METHO_META_CAPI_TEST_RUNNING__ = true;
      window.__METHO_META_CAPI_TEST_RESULTS__ = {};
      updateDebugPanel();
      var names = ['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout'];
      for (var i = 0; i < names.length; i++) {
        var name = names[i];
        var eventId = 'metho-audit-' + name.toLowerCase() + '-' +
          (window.crypto && typeof window.crypto.randomUUID === 'function'
            ? window.crypto.randomUUID()
            : Date.now() + '-' + Math.random().toString(36).slice(2));
        var customData = {};
        if (name === 'ViewContent' || name === 'AddToCart') {
          customData = { content_name: 'METHO Pixel diagnostic item', content_type: 'product',
            content_ids: ['pixel-audit-item'], currency: 'BDT', value: 1 };
        } else if (name === 'InitiateCheckout') {
          customData = { content_type: 'product', content_ids: ['pixel-audit-item'],
            num_items: 1, currency: 'BDT', value: 1 };
        }
        try {
          var response = await fetch('/api/meta/events', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ event_name: name, event_id: eventId, custom_data: customData }),
            cache: 'no-store',
            credentials: 'same-origin'
          });
          var result = await response.json().catch(function () { return {}; });
          window.__METHO_META_CAPI_TEST_RESULTS__[name] =
            response.ok && result.server_sent === true
              ? 'ACCEPTED by Meta'
              : 'FAILED (' + (result.reason || result.error || ('HTTP ' + response.status)) + ')';
        } catch (error) {
          window.__METHO_META_CAPI_TEST_RESULTS__[name] = 'FAILED (network error)';
        }
        updateDebugPanel();
      }
      window.__METHO_META_CAPI_TEST_RUNNING__ = false;
      updateDebugPanel();
    });
    panel.appendChild(testButton);
  }

  window.__METHO_META_PIXEL_NETWORK__ = window.__METHO_META_PIXEL_NETWORK__ || [];
  window.__METHO_META_PIXEL_ERRORS__ = window.__METHO_META_PIXEL_ERRORS__ || [];
  function recordPixelError(message) {
    window.__METHO_META_PIXEL_ERRORS__.push(String(message).slice(0, 180));
    updateDebugPanel();
  }
  window.addEventListener('error', function (event) {
    var target = event.target;
    if (target && target.src && /facebook|fbcdn/i.test(target.src)) recordPixelError('resource error: ' + target.src);
    else if (event.message) recordPixelError('JS: ' + event.message);
  }, true);
  window.addEventListener('unhandledrejection', function (event) {
    recordPixelError('promise: ' + String(event.reason && event.reason.message || event.reason || 'unknown'));
  });
  document.addEventListener('securitypolicyviolation', function (event) {
    recordPixelError('CSP blocked: ' + event.blockedURI + ' (' + event.violatedDirective + ')');
  });
  try {
    if (window.PerformanceObserver) {
      var pixelObserver = new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          if (/facebook\.com\/tr|connect\.facebook\.net|fbcdn\.net/i.test(entry.name)) {
            var label = /facebook\.com\/tr/i.test(entry.name) ? 'facebook.com/tr' : 'fbevents.js/CDN';
            if (window.__METHO_META_PIXEL_NETWORK__.indexOf(label) === -1) window.__METHO_META_PIXEL_NETWORK__.push(label);
            updateDebugPanel();
          }
        });
      });
      pixelObserver.observe({ type: 'resource', buffered: true });
    }
  } catch (observerError) { recordPixelError('network observer unavailable: ' + observerError.message); }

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
      updateDebugPanel();
    };
    t.onerror = function () {
      window.__METHO_META_FBEVENTS_STATUS = 'error';
      console.error('[METHO Meta Pixel] fbevents.js failed to load. Check browser content blockers, network, or CSP.');
      updateDebugPanel();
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
        window.fbq('trackSingle', PIXEL_ID, eventName, payload, { eventID: id });
        window.__METHO_META_PIXEL_DEBUG_EVENTS__ = window.__METHO_META_PIXEL_DEBUG_EVENTS__ || [];
        window.__METHO_META_PIXEL_DEBUG_EVENTS__.push(eventName);
        console.info('[METHO Meta Pixel] queued in browser:', eventName, {
          pixelId: PIXEL_ID, eventId: id, transport: 'browser-pixel'
        });
        updateDebugPanel();
      } catch (error) {
        console.warn('[METHO Meta Pixel] queue call failed:', eventName, error);
      }
    }

    // Purchase is sent by the trusted order API; all other events are mirrored server-side.
    if (eventName !== 'Purchase') {
      window.__METHO_META_CAPI_STATUS__ = 'pending';
      updateDebugPanel();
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
              window.__METHO_META_CAPI_STATUS__ = 'not confirmed (' + response.status + ': ' + (result.reason || result.error || 'unknown') + ')';
              updateDebugPanel();
              console.warn('[METHO Meta CAPI] server did not confirm event:', eventName, {
                status: response.status,
                reason: result.reason || result.error || 'unknown',
                eventId: id
              });
              return;
            }
            window.__METHO_META_CAPI_STATUS__ = 'accepted by Meta (' + eventName + ')';
            updateDebugPanel();
            console.info('[METHO Meta CAPI] event accepted by Meta:', eventName, {
              eventId: id,
              serverSent: true
            });
          });
        }).catch(function (error) {
          window.__METHO_META_CAPI_STATUS__ = 'transport failed';
          updateDebugPanel();
          console.warn('[METHO Meta CAPI] first-party transport failed:', eventName, {
            eventId: id,
            message: String(error && error.message || error)
          });
        });
      } catch (error) {
        window.__METHO_META_CAPI_STATUS__ = 'transport unavailable';
        updateDebugPanel();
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
  updateDebugPanel();
})(window, document);

// Production CAPI test-code isolation deployment refresh: 2026-12-14.
