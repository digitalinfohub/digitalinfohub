/* Digital Infohub ad starter.
   Ads load by default. Requests are non-personalized, and every slot is
   pushed once, including units that page scripts add after first paint.
   In-flow slots stay visible. Google's fixed anchor and overlay units are
   hidden because they paint above the sticky header and cover the top nav. */
(function () {
  'use strict';
  if (window.__dihAdsInit) return;
  window.__dihAdsInit = true;
  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.requestNonPersonalizedAds = 1;

  function hideAnchors() {
    var nodes = document.querySelectorAll(
      'ins.adsbygoogle[data-anchor-status],ins.adsbygoogle[data-anchor-shown="true"],' +
      'ins.adsbygoogle.adsbygoogle-noablate[style*="position:fixed"],' +
      'ins.adsbygoogle.adsbygoogle-noablate[style*="position: fixed"],#google-anno-sa'
    );
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].style.setProperty('display', 'none', 'important');
    }
  }

  function pushSlots() {
    hideAnchors();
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
    hideAnchors();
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
      new MutationObserver(function () {
        hideAnchors();
        tidyEmpty();
      }).observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeFilter: ['data-ad-status', 'data-anchor-status', 'data-anchor-shown']
      });
    }
    window.addEventListener('load', pushSlots);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
