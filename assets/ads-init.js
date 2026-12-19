/* Digital Infohub ad starter.
   Ads load by default. Requests are non-personalized, and every slot is
   pushed once, including units that page scripts add or move after first
   paint. In-flow slots, bottom anchors and auto-link units stay visible.
   Only a fixed anchor that sits over the top of the viewport and would paint
   on top of the sticky header gets the dih-top-anchor-hidden class.

   Only a slot AdSense marks as filled (or one with a creative iframe) stays
   visible. Unfilled, unfill-optimized and done-but-empty slots collapse so
   the page never shows an empty advert box. This covers in-flow blocks, the
   VR menu ad card and Google's auto-placed fallbacks. A pending request is
   never hidden just because the fill is slow; a blocked script collapses
   after a grace period. */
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

  var AD_BOXES = '.dih-ad-block, [data-dih-ad-host], .google-auto-placed';

  function slotState(ins) {
    var status = ins.getAttribute('data-ad-status');
    if (status) return status === 'filled' ? 'filled' : 'empty';
    if (ins.querySelector('iframe')) return 'filled';
    if (ins.getAttribute('data-adsbygoogle-status') === 'done') return 'empty';
    return 'pending';
  }

  /* AdSense sets data-ad-status="filled", "unfilled" or "unfill-optimized"
     on each slot. Any status other than "filled" collapses the host box.
     A slot with no status but data-adsbygoogle-status="done" and no creative
     iframe is also empty. While a request is pending, the box keeps its height. */
  function tidyEmpty() {
    var boxes = document.querySelectorAll(AD_BOXES);
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var ins = box.querySelector('ins.adsbygoogle');
      if (!ins) continue;
      var state = slotState(ins);
      if (state !== 'pending') markEmpty(box, state === 'empty');
    }
  }

  /* A blocked script never sets a status or done flag, so collapse a slot
     that is still pending after a generous grace period. */
  function collapseStalled() {
    var boxes = document.querySelectorAll(AD_BOXES);
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var ins = box.querySelector('ins.adsbygoogle');
      if (ins && slotState(ins) === 'pending') markEmpty(box, true);
    }
  }

  function boot() {
    hideAnchors();
    pushSlots();
    tidyEmpty();
    var tries = 0;
    var timer = setInterval(function () {
      pushSlots();
      tidyEmpty();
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
          tidyEmpty();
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
        attributeFilter: ['data-ad-status', 'data-adsbygoogle-status']
      });
    }
    window.addEventListener('load', pushSlots);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
