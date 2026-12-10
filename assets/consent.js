/* Digital Infohub consent gate.
   Ads and the partner script stay inert until the visitor accepts.
   The choice is stored locally and can be changed from the footer. */
(function () {
  'use strict';
  if (window.__dihConsentLoaded) return;
  window.__dihConsentLoaded = true;
  var KEY = 'dih_consent_v1';
  var choice = null;

  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var saved = JSON.parse(raw);
      if (saved && (saved.choice === 'accepted' || saved.choice === 'rejected')) choice = saved.choice;
    }
  } catch (e) {}

  window.dihAdsAllowed = choice === 'accepted';

  function pushAds() {
    if (!window.dihAdsAllowed) return;
    // The site uses its own consent banner, not a Google-certified CMP. Ask
    // for non-personalized ads so EEA, UK and Swiss serving stays policy-safe.
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = 1;
    var slots = document.querySelectorAll('ins.adsbygoogle');
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].getAttribute('data-adsbygoogle-status')) continue;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    }
  }

  function activate() {
    if (!window.dihAdsAllowed) return;
    var gated = document.querySelectorAll('script[data-dih-consent="ads"]');
    for (var i = 0; i < gated.length; i++) {
      var old = gated[i];
      if (old.dataset.dihActive) continue;
      old.dataset.dihActive = '1';
      var s = document.createElement('script');
      for (var j = 0; j < old.attributes.length; j++) {
        var a = old.attributes[j];
        if (a.name === 'type' || a.name === 'data-dih-consent') continue;
        s.setAttribute(a.name, a.value);
      }
      s.async = true;
      if (s.src && s.src.indexOf('adsbygoogle') !== -1) s.onload = pushAds;
      old.parentNode.insertBefore(s, old.nextSibling);
    }
    setTimeout(pushAds, 1500);
  }

  function save(value) {
    var wasAllowed = window.dihAdsAllowed;
    choice = value;
    window.dihAdsAllowed = value === 'accepted';
    try { localStorage.setItem(KEY, JSON.stringify({ choice: value, ts: Date.now() })); } catch (e) {}
    hide();
    if (window.dihAdsAllowed) activate();
    document.dispatchEvent(new CustomEvent('dih:consent', { detail: { choice: value } }));
    // Ads cannot be unloaded in place, so a change from accept to reject
    // reloads once with the gate closed.
    if (value === 'rejected' && wasAllowed) location.reload();
  }

  var banner = null;

  function build() {
    if (banner) return banner;
    banner = document.createElement('div');
    banner.className = 'dih-consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'dihConsentTitle');
    banner.innerHTML =
      '<div class="dih-consent-card">' +
        '<p class="dih-consent-eyebrow">Your choice</p>' +
        '<h2 id="dihConsentTitle">Cookies and advertising</h2>' +
        '<p>Essential storage keeps tools and preferences working. With your permission, we also load advertising scripts. You can change this choice at any time.</p>' +
        '<div class="dih-consent-actions">' +
          '<button type="button" class="dih-consent-accept" data-consent="accepted">Accept all</button>' +
          '<button type="button" class="dih-consent-reject" data-consent="rejected">Reject non-essential</button>' +
          '<a href="/privacy-policy#cookies">Read the policy</a>' +
        '</div>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]');
      if (btn) save(btn.getAttribute('data-consent'));
    });
    document.body.appendChild(banner);
    return banner;
  }

  function show() {
    build().classList.add('is-open');
  }

  function hide() {
    if (banner) banner.classList.remove('is-open');
  }

  function boot() {
    if (!choice) show();
    else if (window.dihAdsAllowed) activate();

    document.addEventListener('click', function (e) {
      var open = e.target.closest('[data-dih-consent-open]');
      if (open) { e.preventDefault(); show(); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
