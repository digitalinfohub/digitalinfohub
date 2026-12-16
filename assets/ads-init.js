/* Digital Infohub ad starter.
   Ads load by default. Requests are non-personalized, and every slot is
   pushed once, including units that page scripts add or move after first
   paint. In-flow slots, bottom anchors and auto-link units stay visible.
   Only a fixed anchor that sits over the top of the viewport and would paint
   on top of the sticky header gets the dih-top-anchor-hidden class.

   Empty slots are collapsed only after AdSense reports them as unfilled, or
   after a long grace period when the slot has no status and no creative. A
   pending request is never hidden just because the fill is slow. */
(function () {
  'use strict';
  if (window.__dihAdsInit) return;
  window.__dihAdsInit = true;
  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.requestNonPersonalizedAds = 1;

  /* Hide only a fixed ad anchored to the top edge of the viewport where it
     can cover the sticky header. Bottom anchors, auto-link chips and all
     in-flow slots are left untouched. */
  function hideAnchors() {
    var header = document.querySelector('.dih-header');
    var headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 72;
    var nodes = document.querySelectorAll(
      'ins.adsbygoogle, .adsbygoogle-noablate, [data-anchor-status], [data-anchor-shown="true"]'
    );
    for (var i = 0; i < nodes.length; i++) {
      var fixed = null;
      for (var el = nodes[i]; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
        if (getComputedStyle(el).position === 'fixed') { fixed = el; break; }
      }
      if (!fixed) continue;
      var box = fixed.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) continue;
      var topAnchored = box.top <= 8 && box.top < headerBottom && box.height <= window.innerHeight * 0.5;
      if (topAnchored) fixed.classList.add('dih-top-anchor-hidden');
      else fixed.classList.remove('dih-top-anchor-hidden');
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

  function markEmpty(box, empty) {
    if (!box) return;
    box.classList.toggle('is-ad-empty', empty);
    var gap = box.previousElementSibling;
    if (gap && gap.classList.contains('dih-ad-gap')) gap.classList.toggle('is-ad-empty', empty);
  }

  /* AdSense sets data-ad-status="filled" or "unfilled" on each slot. Only a
     terminal "unfilled" status collapses the reserved box. While a request is
     still pending there is no status, so the box keeps its reserved height. */
  function tidyEmpty() {
    var boxes = document.querySelectorAll('.dih-ad-block');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var ins = box.querySelector('ins.adsbygoogle');
      if (!ins) continue;
      var status = ins.getAttribute('data-ad-status');
      var filled = status === 'filled' || !!ins.querySelector('iframe');
      if (filled) markEmpty(box, false);
      else if (status === 'unfilled') markEmpty(box, true);
    }
  }

  /* A blocked script never sets a status, so collapse a slot that still has
     no creative after a generous grace period. */
  function collapseStalled() {
    var boxes = document.querySelectorAll('.dih-ad-block');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var ins = box.querySelector('ins.adsbygoogle');
      if (!ins) continue;
      if (!ins.getAttribute('data-ad-status') && !ins.querySelector('iframe')) markEmpty(box, true);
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
        setTimeout(collapseStalled, 15000);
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
      }).observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeFilter: ['data-anchor-status', 'data-anchor-shown', 'style']
      });
      new MutationObserver(function () {
        tidyEmpty();
      }).observe(document.documentElement, {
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
