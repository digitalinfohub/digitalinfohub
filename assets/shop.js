/* Digital Infohub — shop hub controller (/shop).
 *
 * All filtering happens in the browser on the static cards already in the
 * HTML, so the catalogue works without a backend and without a framework.
 *   - category tabs (aria-pressed) + live counts
 *   - instant keyword search that combines with the active category
 *   - FLIP-style position animation when a category tab changes
 *   - sliding active-pill indicator inside the tab row
 *   - one-time scroll reveals + a subtle shadow on the sticky filter bar
 * Everything respects prefers-reduced-motion and fails open if JS is off.
 */
(function () {
  'use strict';

  var grid = document.querySelector('[data-shop-grid]');
  if (!grid) return;

  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-shop-item]'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-shop-filter]'));
  var tabsWrap = document.querySelector('.shop-tabs');
  var ink = document.querySelector('.shop-tab-ink');
  var search = document.getElementById('shopSearch');
  var clearBtn = document.querySelector('[data-shop-clear]');
  var statusEl = document.querySelector('[data-shop-status]');
  var emptyEl = document.querySelector('[data-shop-empty]');
  var resetBtn = document.querySelector('[data-shop-reset]');
  var techCta = document.querySelector('[data-shop-tech-cta]');
  var filterbar = document.querySelector('.shop-filterbar');
  var jumps = Array.prototype.slice.call(document.querySelectorAll('[data-shop-jump]'));
  var state = { filter: 'all', query: '' };
  var animating = false;
  var reflowTimer = null;
  var reflowFrame = null;
  var searchTimer = null;

  function catList(card) {
    return (card.getAttribute('data-cats') || '').split(/\s+/);
  }
  function haystack(card) {
    var extra = card.getAttribute('data-search') || '';
    return (card.textContent + ' ' + extra).toLowerCase();
  }
  function matches(card, filter, words) {
    if (filter !== 'all' && catList(card).indexOf(filter) === -1) return false;
    if (!words.length) return true;
    var text = haystack(card);
    for (var i = 0; i < words.length; i++) {
      if (text.indexOf(words[i]) === -1) return false;
    }
    return true;
  }

  /* -------------------------------------------------------- live counts */
  function updateCounts() {
    tabs.forEach(function (tab) {
      var f = tab.getAttribute('data-shop-filter');
      var n = f === 'all' ? cards.length : cards.filter(function (c) { return catList(c).indexOf(f) !== -1; }).length;
      var badge = tab.querySelector('.shop-count');
      if (badge) badge.textContent = n;
    });
  }

  /* ---------------------------------------------------- active tab pill */
  function moveInk() {
    if (!ink || !tabsWrap) return;
    var active = tabs.filter(function (t) { return t.getAttribute('aria-pressed') === 'true'; })[0];
    if (!active) return;
    tabsWrap.classList.add('is-ready');
    ink.style.transform = 'translateX(' + active.offsetLeft + 'px) scaleX(' + active.offsetWidth + ')';
  }

  function setPressed(filter) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-shop-filter') === filter;
      tab.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------- status text */
  function describe(shown, filterLabel) {
    var total = cards.length;
    var text = 'Showing ' + shown + ' of ' + total + ' items';
    if (filterLabel && filterLabel !== 'All') text += ' in ' + filterLabel;
    var q = state.query.trim();
    if (q) text += ' for "' + q + '"';
    return text + '.';
  }

  function finishControls(shown, nextVisible) {
    var activeTab = tabs.filter(function (t) { return t.getAttribute('data-shop-filter') === state.filter; })[0];
    var label = activeTab ? (activeTab.getAttribute('data-shop-label') || activeTab.textContent || '').replace(/\d+\s*$/, '').trim() : 'All';
    if (statusEl) statusEl.textContent = describe(shown, label);
    if (emptyEl) emptyEl.hidden = shown !== 0;
    grid.hidden = shown === 0;
    if (techCta) {
      var showTech = state.filter === 'all' || state.filter === 'techproducts';
      techCta.hidden = !showTech || !!state.query.trim();
    }
    cards.forEach(function (card, i) {
      if (nextVisible[i]) {
        card.classList.add('is-in');
        card.classList.remove('shop-reveal');
        if (revealObserver) revealObserver.unobserve(card);
      }
    });
    moveInk();
  }

  /* ------------------------------------------------------ apply filters */
  function apply(animate) {
    var words = state.query.toLowerCase().split(/\s+/).filter(Boolean);
    var next = cards.map(function (c) { return matches(c, state.filter, words); });
    var shown = next.filter(Boolean).length;
    var changed = next.some(function (v, i) { return v === cards[i].hidden; });

    /* Always settle any in-flight transition first; otherwise a pending
       reflow from the previous tab could fire after this click and hide cards
       that belong to the new filter. */
    if (animating) {
      if (reflowTimer) { window.clearTimeout(reflowTimer); reflowTimer = null; }
      if (reflowFrame) { window.cancelAnimationFrame(reflowFrame); reflowFrame = null; }
      cards.forEach(function (c) {
        if (!c.hidden) c.classList.remove('is-leaving', 'is-shifting');
        c.classList.remove('is-entering');
        c.style.transform = '';
      });
      animating = false;
    }
    if (!changed) {
      finishControls(shown, next);
      return;
    }
    if (!animate || reduced) {
      cards.forEach(function (c, i) {
        c.hidden = !next[i];
        c.classList.remove('is-leaving', 'is-entering', 'is-shifting');
        c.style.transform = '';
      });
      finishControls(shown, next);
      return;
    }

    /* FLIP: keep the cards that stay put in view while the grid reflows. */
    var first = cards.map(function (c) { return c.hidden ? null : c.getBoundingClientRect(); });
    var leaving = [], entering = [];
    cards.forEach(function (c, i) {
      if (!c.hidden && !next[i]) leaving.push(i);
      else if (c.hidden && next[i]) entering.push(i);
    });
    leaving.forEach(function (i) { cards[i].classList.add('is-leaving'); });
    animating = true;

    function reflow() {
      cards.forEach(function (c, i) {
        if (!next[i]) {
          c.hidden = true;
          c.classList.remove('is-leaving', 'is-shifting');
          c.style.transform = '';
        } else if (c.hidden) {
          c.hidden = false;
          c.classList.add('is-in', 'is-entering');
          if (revealObserver) revealObserver.unobserve(c);
        }
      });
      var last = cards.map(function (c) { return c.hidden ? null : c.getBoundingClientRect(); });
      cards.forEach(function (c, i) {
        if (!next[i] || !first[i] || !last[i]) return;
        var dx = first[i].left - last[i].left;
        var dy = first[i].top - last[i].top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        c.classList.add('is-shifting');
        c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      });
      reflowFrame = requestAnimationFrame(function () {
        reflowFrame = null;
        cards.forEach(function (c, i) {
          /* Entering cards have no "first" rect, so clear their start state
             before the shared guard; otherwise they stay faded on later filters. */
          if (entering.indexOf(i) !== -1) c.classList.remove('is-entering');
          if (!next[i] || !first[i] || !last[i]) return;
          c.classList.remove('is-shifting');
          c.style.transform = '';
        });
        animating = false;
        finishControls(shown, next);
      });
    }

    if (leaving.length) {
      reflowTimer = window.setTimeout(function () { reflowTimer = null; reflow(); }, 145);
    } else {
      reflow();
    }
  }

  function chooseFilter(filter) {
    if (filter === state.filter) return;
    state.filter = filter;
    setPressed(filter);
    apply(true);
  }

  /* -------------------------------------------------------- event wiring */
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      chooseFilter(tab.getAttribute('data-shop-filter'));
    });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var i = tabs.indexOf(tab);
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      chooseFilter(next.getAttribute('data-shop-filter'));
    });
  });

  jumps.forEach(function (jump) {
    jump.addEventListener('click', function (e) {
      var f = jump.getAttribute('data-shop-jump');
      if (!f) return;
      e.preventDefault();
      state.query = '';
      state.filter = f;
      if (search) search.value = '';
      if (clearBtn) clearBtn.hidden = true;
      setPressed(f);
      apply(true);
      var target = document.getElementById('catalogue');
      if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  if (search) {
    search.addEventListener('input', function () {
      if (clearBtn) clearBtn.hidden = !search.value;
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () {
        state.query = search.value;
        apply(false);
      }, 55);
    });
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && search.value) {
        e.preventDefault();
        search.value = '';
        state.query = '';
        if (clearBtn) clearBtn.hidden = true;
        apply(false);
      }
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!search) return;
      search.value = '';
      state.query = '';
      clearBtn.hidden = true;
      apply(false);
      search.focus();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state.filter = 'all';
      state.query = '';
      if (search) search.value = '';
      if (clearBtn) clearBtn.hidden = true;
      setPressed('all');
      apply(false);
      var firstTab = tabs[0];
      if (firstTab) firstTab.focus();
    });
  }

  /* ---------------------------------------- sticky filterbar shadow */
  if (filterbar) {
    var onScroll = function () {
      var barTop = filterbar.getBoundingClientRect().top;
      var header = document.querySelector('.dih-header');
      var headerBottom = header ? header.getBoundingClientRect().bottom : 65;
      var threshold = Math.max(66, Math.round(headerBottom));
      filterbar.classList.toggle('is-stuck', barTop <= threshold + 1 && window.scrollY > 80 && window.getComputedStyle(filterbar).position === 'sticky');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* --------------------------------------------------- scroll reveals */
  var revealObserver = null;
  /* After the one-time reveal finishes, drop .shop-reveal so the card's own
     shorter hover transition takes over (no reveal delay on hover). */
  function settleReveal(el) {
    if (!el.classList.contains('shop-reveal')) return;
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      el.classList.remove('shop-reveal');
    }
    el.addEventListener('transitionend', function onEnd(e) {
      if (e.target !== el) return;
      el.removeEventListener('transitionend', onEnd);
      finish();
    });
    window.setTimeout(finish, 720);
  }

  function initReveal() {
    if (reduced || !('IntersectionObserver' in window)) return;
    var targets = [];
    document.querySelectorAll('.shop-highlights, .shop-highlights-grid .shop-highlight, .shop-card, .shop-services-grid > *, .shop-cta').forEach(function (el) {
      if (el.closest('.dih-header, .dih-footer, .dih-promo')) return;
      if (targets.indexOf(el) === -1) targets.push(el);
    });
    if (!targets.length) return;
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        settleReveal(en.target);
        revealObserver.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    targets.forEach(function (el, i) {
      if (el.classList.contains('shop-reveal')) return;
      el.classList.add('shop-reveal');
      el.style.setProperty('--shop-delay', (i % 3) * 50 + 'ms');
      revealObserver.observe(el);
    });
    /* In case a card is already on screen or a section is taller than the
       viewport, IO still fires; this also settles anything left above. */
    window.setTimeout(function () {
      targets.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.classList.add('is-in');
          settleReveal(el);
          revealObserver.unobserve(el);
        }
      });
      moveInk();
    }, 120);
  }

  updateCounts();
  setPressed(state.filter);
  finishControls(cards.filter(function (c) { return !c.hidden; }).length, cards.map(function (c) { return !c.hidden; }));
  initReveal();
  requestAnimationFrame(moveInk);
  window.addEventListener('load', moveInk);
  window.addEventListener('resize', moveInk);
})();
