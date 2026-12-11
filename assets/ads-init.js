/* Digital Infohub ad starter.
   Ads load by default. Requests are non-personalized, and every slot is
   pushed once, including units that page scripts add after first paint.
   Nothing here hides an ad: anchor, auto-link and overlay units from Google
   are left alone, and a served unit is always visible. */
(function () {
  'use strict';
  if (window.__dihAdsInit) return;
  window.__dihAdsInit = true;
  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.requestNonPersonalizedAds = 1;

  function pushSlots() {
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = 1;
    var slots = document.querySelectorAll('ins.adsbygoogle');
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (slot.getAttribute('data-dih-pushed')) continue;
      if (slot.getAttribute('data-adsbygoogle-status')) continue;
      slot.setAttribute('data-dih-pushed', '1');
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        slot.removeAttribute('data-dih-pushed');
      }
    }
  }

  /* An unfilled slot has no ad in it. Collapsing that empty frame keeps the
     page tidy; a slot that receives a creative is never touched. */
  function tidyEmpty() {
    var boxes = document.querySelectorAll('.dih-ad-block');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var ins = box.querySelector('ins.adsbygoogle');
      if (!ins) continue;
      var status = ins.getAttribute('data-ad-status');
      var filled = status === 'filled' || status === 'done' || !!ins.querySelector('iframe');
      box.classList.toggle('is-ad-empty', !filled);
      var gap = box.previousElementSibling;
      if (gap && gap.classList.contains('dih-ad-gap')) gap.classList.toggle('is-ad-empty', !filled);
    }
  }

  function boot() {
    pushSlots();
    var tries = 0;
    var timer = setInterval(function () {
      pushSlots();
      if (++tries >= 8) {
        clearInterval(timer);
        setTimeout(tidyEmpty, 2000);
        setTimeout(tidyEmpty, 12000);
      }
    }, 800);
    if ('MutationObserver' in window) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () {
          pending = false;
          pushSlots();
        }, 120);
      }).observe(document.documentElement, { childList: true, subtree: true });
      new MutationObserver(tidyEmpty).observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeFilter: ['data-ad-status']
      });
    }
    window.addEventListener('load', pushSlots);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
