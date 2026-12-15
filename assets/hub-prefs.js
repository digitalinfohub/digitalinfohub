/* Digital Infohub — personalization layer.
   One local profile powers the homepage feed, the accent theme, Digi and
   Terminal Mode. Nothing leaves the browser: it all lives under
   localStorage['dih_hub_profile'].

   Public API (used by hub-feed.js, digi.js, terminal.html, /settings):
     DIH_HUB_PREFS.get()                  -> profile object
     DIH_HUB_PREFS.save(patch)            -> merged profile
     DIH_HUB_PREFS.setAccent(hex)         -> apply + persist an accent
     DIH_HUB_PREFS.applyTheme(hex)        -> apply only ('' restores default)
     DIH_HUB_PREFS.openOnboarding()       -> full-viewport welcome
     DIH_HUB_PREFS.openSettings()         -> settings drawer (or page form)
     DIH_HUB_PREFS.close()
     DIH_HUB_PREFS.onChange(fn)           -> subscribe to profile changes
     DIH_HUB_PREFS.reset()                -> forget everything local
     DIH_HUB_PREFS.exportCode()           -> portable setup string
     DIH_HUB_PREFS.importCode(str)        -> restore from that string
*/
(function () {
  'use strict';

  var KEY = 'dih_hub_profile';
  var DEFAULT_ACCENT = '#4c8dff';
  var DATA = window.DIH_HUB_DATA || { boxes: [], interests: [], accents: [], categories: {} };
  var listeners = [];
  var modal = null;
  var drawer = null;
  var algoModal = null;
  var algoDraft = null;
  var algoLastFocus = null;

  /* ------------------------------------------------------------------ helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function defaults() {
    return {
      v: 1, name: '', categories: [], interests: [], color: '', mix: 'balanced',
      pins: [], feedback: {}, skipped: false, created: 0, updated: 0
    };
  }
  function normalise(p) {
    var d = defaults();
    if (!p || typeof p !== 'object') return d;
    d.name = typeof p.name === 'string' ? p.name.slice(0, 40) : '';
    d.categories = Array.isArray(p.categories) ? p.categories.filter(function (id) {
      return DATA.boxes.some(function (b) { return b.id === id; });
    }) : [];
    d.interests = Array.isArray(p.interests) ? p.interests.filter(function (id) {
      return DATA.interests.some(function (i) { return i.id === id; });
    }) : [];
    d.color = typeof p.color === 'string' && validHex(p.color) ? p.color.toLowerCase() : '';
    d.mix = p.mix === 'tools' || p.mix === 'guides' ? p.mix : 'balanced';
    d.pins = Array.isArray(p.pins) ? p.pins.filter(function (x) { return x && x.url; }).slice(0, 6) : [];
    d.feedback = p.feedback && typeof p.feedback === 'object' ? p.feedback : {};
    d.skipped = !!p.skipped;
    d.created = p.created || 0;
    d.updated = p.updated || 0;
    return d;
  }

  /* -------------------------------------------------------------------- store */
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function get() { return normalise(read()); }
  function notify(p) { listeners.forEach(function (fn) { try { fn(p); } catch (e) {} }); }
  function save(patch) {
    var current = get();
    var next = normalise(Object.assign({}, current, patch || {}));
    if (!current.created) next.created = Date.now();
    next.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {}
    /* Mirrored key read by the head-level initializer on every page. */
    try { localStorage.setItem('hub_accent_color', next.color || ''); } catch (e) {}
    applyTheme(next.color);
    notify(next);
    return next;
  }
  function reset() {
    try { localStorage.removeItem(KEY); localStorage.removeItem('hub_accent_color'); } catch (e) {}
    applyTheme('');
    notify(get());
  }

  /* ------------------------------------------------------------------- colour */
  function validHex(hex) {
    if (typeof hex !== 'string') return false;
    return /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim());
  }
  function toHex(hex) {
    var h = String(hex).trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    return '#' + h.toLowerCase();
  }
  function channels(hex) {
    var h = toHex(hex).slice(1);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  /* WCAG relative luminance, so text on any accent stays legible. */
  function luminance(hex) {
    var rgb = channels(hex).map(function (v) {
      var c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function contrastFor(hex) { return luminance(hex) > 0.42 ? '#12161f' : '#ffffff'; }
  function rgba(hex, alpha) {
    var c = channels(hex);
    return 'rgba(' + c[0] + ', ' + c[1] + ', ' + c[2] + ', ' + alpha + ')';
  }
  /* Hover state: dark accents lighten, light accents darken. */
  function hoverFor(hex) {
    var c = channels(hex);
    var target = luminance(hex) < 0.2 ? 255 : 0;
    var out = c.map(function (v) { return Math.round(v + (target - v) * 0.16); });
    return 'rgb(' + out.join(',') + ')';
  }
  function accentStyle(hex) {
    var style = document.getElementById('dih-hub-accent');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dih-hub-accent';
      document.head.appendChild(style);
    }
    if (!validHex(hex)) { style.textContent = ''; return; }
    var h = toHex(hex);
    var ink = contrastFor(h);
    style.textContent = [
      ':root{',
      '--hub-accent:' + h + ';',
      '--hub-accent-contrast:' + ink + ';',
      '--hub-accent-soft:' + rgba(h, 0.14) + ';',
      '--hub-accent-line:' + rgba(h, 0.42) + ';',
      '}',
      '.dih-btn-primary{background:linear-gradient(135deg,' + h + ',color-mix(in srgb,' + h + ' 74%,#000))!important;',
      'color:' + ink + '!important;border-color:transparent!important}',
      '.dih-btn-primary:hover{filter:brightness(1.06)}',
      '.dih-progress{background:var(--hub-accent)!important}'
    ].join('');
  }
  function applyTheme(hex) {
    var root = document.documentElement;
    if (validHex(hex)) {
      var h = toHex(hex);
      root.style.setProperty('--hub-accent', h);
      root.style.setProperty('--hub-accent-hover', hoverFor(h));
      root.style.setProperty('--hub-accent-contrast', contrastFor(h));
      root.style.setProperty('--hub-accent-soft', rgba(h, 0.14));
      root.style.setProperty('--hub-accent-line', rgba(h, 0.42));
      /* Site-wide tokens the tool pages already use. */
      root.style.setProperty('--dih-accent', h);
      root.style.setProperty('--dih-accent-soft', rgba(h, 0.13));
      root.style.setProperty('--dih-accent-glow', rgba(h, 0.3));
      root.setAttribute('data-hub-color', h);
    } else {
      ['--hub-accent', '--hub-accent-hover', '--hub-accent-contrast', '--hub-accent-soft', '--hub-accent-line', '--dih-accent', '--dih-accent-soft', '--dih-accent-glow'].forEach(function (p) {
        root.style.removeProperty(p);
      });
      root.removeAttribute('data-hub-color');
    }
    accentStyle(validHex(hex) ? hex : '');
  }

  /* ------------------------------------------------------------------ builders */
  var L = window.DIH_HUB_LANG;
  function T(key, vars) { return L ? L.t(key, vars) : key; }
  function Llabel(kind, id, fallback) { return L && L.label ? L.label(kind, id, fallback) : fallback; }
  function Lblurb(kind, id, fallback) { return L && L.blurb ? L.blurb(kind, id, fallback) : fallback; }

  function optionCardHTML(box, on) {
    return '' +
      '<button type="button" class="hub-option" data-box="' + esc(box.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="hub-option-check" aria-hidden="true">✓</span>' +
        '<span class="hub-option-icon" aria-hidden="true">' + box.icon + '</span>' +
        '<b>' + esc(Llabel('boxes', box.id, box.label)) + '</b>' +
        '<small>' + esc(Lblurb('boxes', box.id, box.blurb)) + '</small>' +
      '</button>';
  }
  function tagHTML(tag, on) {
    return '<button type="button" class="hub-tag" data-interest="' + esc(tag.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span aria-hidden="true">' + tag.icon + '</span> ' + esc(Llabel('interests', tag.id, tag.label)) + '</button>';
  }
  function swatchesHTML(color) {
    var list = DATA.accents.length ? DATA.accents : [{ hex: DEFAULT_ACCENT, label: 'Blue' }];
    var html = list.map(function (a) {
      return '<button type="button" class="hub-swatch" data-hex="' + a.hex + '" title="' + esc(a.label) + '" aria-label="' + esc(a.label) + '" aria-pressed="' + (toHex(color || DEFAULT_ACCENT) === toHex(a.hex) ? 'true' : 'false') + '" style="background:' + a.hex + '"></button>';
    }).join('');
    return html +
      '<label class="hub-custom">' + T('custom') + ' <input type="color" data-hub-color-input value="' + toHex(color || DEFAULT_ACCENT) + '"></label>' +
      '<button type="button" class="hub-tag hub-default-colour" data-hub-default-colour>' + T('defaultColour') + '</button>';
  }

  function handle() {
    var h = '';
    try { h = localStorage.getItem('hub_handle') || ''; } catch (e) {}
    return h || get().name || T('explorer');
  }

  /* -------------------------------------------------------- algorithm dialog */
  /* The three mixes are discrete choices, not a continuous dial. A segmented
     control keeps every option named and one tap away, which is clearer than a
     slider that would imply a precision the ranking does not have. */
  function mixLabel(mix) {
    return mix === 'tools' ? T('mixTools') : mix === 'guides' ? T('mixGuides') : T('mixBalanced');
  }
  function hasAlgorithm(p) {
    return !!p && !!((p.categories && p.categories.length) || (p.interests && p.interests.length) || (p.mix && p.mix !== 'balanced'));
  }
  function algoStateText(p) {
    var text = mixLabel((p && p.mix) || 'balanced');
    var topics = ((p && p.interests) || []).length;
    var shelves = ((p && p.categories) || []).length;
    if (topics) text += ' · ' + T(topics === 1 ? 'algoOneTopic' : 'algoNTopic', { n: topics });
    else if (shelves) text += ' · ' + T(shelves === 1 ? 'algoOneShelf' : 'algoNShelf', { n: shelves });
    return text;
  }
  /* A bottom AdSense anchor unit is position:fixed with a z-index near the
     integer limit, so it paints over dialogs and a tap meant for a control can
     land on the ad. Measure it on <html> and let every overlay keep its own
     controls in the space it leaves. Top anchors that would cover the sticky
     header are flagged by ads-init.js and skipped here. */
  var anchorTimer = null;
  function anchorInsets() {
    var top = 0, bottom = 0;
    $$('ins.adsbygoogle').forEach(function (ins) {
      var style = getComputedStyle(ins);
      if (style.position !== 'fixed' || style.display === 'none' || style.visibility === 'hidden') return;
      var box = ins.getBoundingClientRect();
      if (box.width < 24 || box.height < 24) return;
      if (box.top <= 1) top = Math.max(top, Math.round(box.bottom));
      else if (box.bottom >= window.innerHeight - 1) bottom = Math.max(bottom, Math.round(window.innerHeight - box.top));
    });
    document.documentElement.style.setProperty('--dih-anchor-top', top + 'px');
    document.documentElement.style.setProperty('--dih-anchor-bottom', bottom + 'px');
  }
  function stopAnchorGuard() {
    if (anchorTimer) { clearInterval(anchorTimer); anchorTimer = null; }
    window.removeEventListener('resize', anchorInsets);
  }
  function startAnchorGuard() {
    stopAnchorGuard();
    anchorInsets();
    /* The anchor can fill, resize or close while an overlay is open. */
    anchorTimer = setInterval(anchorInsets, 800);
    window.addEventListener('resize', anchorInsets);
  }
  function syncAlgoMounts() {
    var p = get();
    var state = algoStateText(p);
    var action = hasAlgorithm(p) ? T('algoAdjust') : T('algoSetup');
    $$('[data-hub-algo-state]').forEach(function (el) { el.textContent = state; });
    $$('[data-hub-algo-action]').forEach(function (el) {
      el.textContent = action;
    });
  }
  function sameList(a, b) {
    a = (a || []).slice().sort();
    b = (b || []).slice().sort();
    return a.length === b.length && a.every(function (v, i) { return v === b[i]; });
  }
  function algoIsDirty(draft) {
    if (!draft) return false;
    var p = get();
    return (draft.mix || 'balanced') !== p.mix ||
      !sameList(draft.interests, p.interests) ||
      !sameList(draft.categories, p.categories);
  }
  function syncAlgoDirty(root) {
    var dirty = algoIsDirty(algoDraft);
    /* The save button lives in the dialog footer, outside the scrollable form
       body passed in as root; scope the lookup to the whole dialog. */
    var scope = algoModal || root;
    var save = $('[data-algo-save]', scope);
    if (save) save.disabled = !dirty;
    var badge = $('[data-algo-dirty]', scope);
    if (badge) badge.hidden = !dirty;
  }
  function algoChipsHTML(kind, attr, selected) {
    selected = selected || [];
    return (DATA[kind] || []).map(function (item) {
      var on = selected.indexOf(item.id) > -1;
      return '<button type="button" class="hub-tag" data-algo-' + attr + '="' + esc(item.id) + '" aria-pressed="' + on + '">' +
        '<span aria-hidden="true">' + item.icon + '</span> ' + esc(Llabel(kind, item.id, item.label)) + '</button>';
    }).join('');
  }
  function algoMixOptionHTML(value, icon, label, desc, mix) {
    return '<label class="algo-mix-option">' +
      '<input type="radio" name="dih-algo-mix" value="' + value + '"' + (mix === value ? ' checked' : '') + '>' +
      '<span class="algo-mix-face"><span class="algo-mix-ico" aria-hidden="true">' + icon + '</span>' +
        '<b>' + esc(label) + '</b><small>' + esc(desc) + '</small></span>' +
    '</label>';
  }
  function algoFormHTML(p) {
    var mix = (p && p.mix) || 'balanced';
    return '' +
      '<h2 class="algo-title" id="hubAlgoTitle" tabindex="-1">' + esc(T('algoTitle')) + '</h2>' +
      '<p class="hub-lead algo-lead" id="hubAlgoLead">' + esc(T('algoLead')) + '</p>' +
      '<div class="algo-summary"><span data-algo-summary aria-live="polite">' + esc(algoStateText(p)) + '</span>' +
        '<span class="algo-dirty" data-algo-dirty role="status" hidden>' + esc(T('algoDirty')) + '</span></div>' +
      '<fieldset class="algo-step">' +
        '<legend>' + esc(T('algoMix')) + '</legend>' +
        '<p class="algo-hint">' + esc(T('algoMixHint')) + '</p>' +
        '<div class="algo-mix">' +
          algoMixOptionHTML('tools', '🧰', T('mixTools'), T('algoToolsDesc'), mix) +
          algoMixOptionHTML('balanced', '⚖️', T('mixBalanced'), T('algoBalancedDesc'), mix) +
          algoMixOptionHTML('guides', '📚', T('mixGuides'), T('algoGuidesDesc'), mix) +
        '</div>' +
      '</fieldset>' +
      '<div class="algo-step">' +
        '<div class="algo-step-head"><h3>' + esc(T('algoTopics')) + '</h3></div>' +
        '<p class="algo-hint">' + esc(T('algoTopicsHint')) + '</p>' +
        '<div class="hub-tags algo-chips" data-algo-topics>' + algoChipsHTML('interests', 'topic', p && p.interests) + '</div>' +
      '</div>' +
      '<div class="algo-step">' +
        '<div class="algo-step-head"><h3>' + esc(T('algoShelves')) + '</h3></div>' +
        '<p class="algo-hint">' + esc(T('algoShelvesHint')) + '</p>' +
        '<div class="hub-tags algo-chips" data-algo-shelves>' + algoChipsHTML('boxes', 'shelf', p && p.categories) + '</div>' +
      '</div>' +
      '<p class="algo-privacy"><span aria-hidden="true">🔒</span> ' + esc(T('privacy')) + '</p>';
  }
  function algoHTML(p) {
    return '' +
      '<div class="hub-algo-scrim" data-algo-close></div>' +
      '<div class="hub-algo-card" role="document">' +
        '<div class="hub-algo-head">' +
          '<span class="hub-kicker">' + esc(T('algoOpen')) + '</span>' +
          '<button type="button" class="algo-full-head" data-algo-full aria-label="' + esc(T('algoFullSetup')) + '">' + esc(T('algoFullSetupShort')) + '</button>' +
          '<button type="button" class="hub-x" data-algo-close aria-label="' + esc(T('close')) + '">✕</button>' +
        '</div>' +
        '<div class="hub-algo-body" data-algo-form>' + algoFormHTML(p) + '</div>' +
        '<div class="hub-algo-foot">' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-algo-reset>' + esc(T('algoReset')) + '</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-algo-all>' + esc(T('algoAll')) + '</button>' +
          '<button type="button" class="dih-btn dih-btn-primary algo-save" data-algo-save>' + esc(T('algoSave')) + '</button>' +
        '</div>' +
      '</div>';
  }
  function updateAlgoSummary(root, draft) {
    var el = $('[data-algo-summary]', root);
    if (el) el.textContent = algoStateText(draft);
    syncAlgoDirty(root);
  }
  function bindAlgoForm(root, draft) {
    if (!draft) return;
    $$('input[name="dih-algo-mix"]', root).forEach(function (input) {
      input.addEventListener('change', function () {
        if (!input.checked) return;
        draft.mix = input.value;
        updateAlgoSummary(root, draft);
      });
    });
    $$('[data-algo-topic]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-algo-topic');
        var at = draft.interests.indexOf(id);
        if (at > -1) draft.interests.splice(at, 1); else draft.interests.push(id);
        btn.setAttribute('aria-pressed', at > -1 ? 'false' : 'true');
        updateAlgoSummary(root, draft);
      });
    });
    $$('[data-algo-shelf]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-algo-shelf');
        var at = draft.categories.indexOf(id);
        if (at > -1) draft.categories.splice(at, 1); else draft.categories.push(id);
        btn.setAttribute('aria-pressed', at > -1 ? 'false' : 'true');
        updateAlgoSummary(root, draft);
      });
    });
    updateAlgoSummary(root, draft);
  }
  function renderAlgoBody() {
    if (!algoModal) return;
    var draft = algoDraft || get();
    algoModal.innerHTML = algoHTML(draft);
    var form = $('[data-algo-form]', algoModal);
    if (form) bindAlgoForm(form, draft);
    /* Re-rendering the body (language switch, reset) removes the focused
       control. Put focus back on the title so Escape and Tab stay inside the
       dialog rather than falling through to the page behind it. */
    if (!algoModal.hidden) {
      setTimeout(function () {
        var title = $('#hubAlgoTitle', algoModal);
        if (title) title.focus({ preventScroll: true });
      }, 0);
    }
  }
  function buildAlgoModal() {
    if (algoModal) return algoModal;
    algoModal = document.createElement('div');
    algoModal.className = 'hub-algo';
    algoModal.id = 'hubAlgorithm';
    algoModal.setAttribute('role', 'dialog');
    algoModal.setAttribute('aria-modal', 'true');
    algoModal.setAttribute('aria-labelledby', 'hubAlgoTitle');
    algoModal.setAttribute('aria-describedby', 'hubAlgoLead');
    algoModal.hidden = true;
    document.body.appendChild(algoModal);
    algoModal.addEventListener('click', function (e) {
      if (e.target.closest('[data-algo-close]')) { e.preventDefault(); closeAlgorithm(); return; }
      if (e.target.closest('[data-algo-full]')) {
        e.preventDefault();
        if (!closeAlgorithm()) return;
        openOnboarding();
        return;
      }
      if (e.target.closest('[data-algo-reset]')) {
        e.preventDefault();
        algoDraft = { mix: 'balanced', interests: [], categories: [] };
        renderAlgoBody();
        var title = $('#hubAlgoTitle', algoModal);
        if (title) title.focus({ preventScroll: true });
        return;
      }
      if (e.target.closest('[data-algo-all]')) {
        e.preventDefault();
        if (!closeAlgorithm()) return;
        openSettings();
        return;
      }
      if (e.target.closest('[data-algo-save]')) {
        e.preventDefault();
        if (!algoDraft) return;
        save({ mix: algoDraft.mix, interests: algoDraft.interests.slice(), categories: algoDraft.categories.slice(), skipped: false });
        showAlgoSaved();
        return;
      }
      if (e.target.closest('[data-algo-see-feed]')) {
        e.preventDefault();
        goToFeed();
        return;
      }
      if (e.target.closest('[data-algo-keep]')) {
        e.preventDefault();
        closeAlgorithm(true);
        return;
      }
    });
    algoModal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeAlgorithm(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])', algoModal).filter(function (el) {
        return el.offsetParent !== null;
      });
      /* The title is focused on open with tabindex=-1. Include it in the ring
         so Tab moves to the first control after it instead of jumping to the
         header's Full setup button. */
      var title = $('#hubAlgoTitle', algoModal);
      if (title && f.indexOf(title) === -1) f.push(title);
      f.sort(function (a, b) {
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (f.indexOf(document.activeElement) === -1) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });
    return algoModal;
  }
  function openAlgorithm() {
    if (algoModal && !algoModal.hidden) return;
    var m = buildAlgoModal();
    var p = get();
    algoLastFocus = document.activeElement;
    algoDraft = { mix: p.mix || 'balanced', interests: (p.interests || []).slice(), categories: (p.categories || []).slice() };
    renderAlgoBody();
    startAnchorGuard();
    m.hidden = false;
    document.body.classList.add('hub-locked');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () {
      var title = $('#hubAlgoTitle', m);
      if (title) title.focus({ preventScroll: true });
    }, 50);
  }
  function closeAlgorithm(force) {
    if (!force && algoIsDirty(algoDraft)) {
      if (!window.confirm(T('algoDiscard'))) return false;
    }
    stopAnchorGuard();
    if (algoModal) algoModal.hidden = true;
    document.body.classList.remove('hub-locked');
    document.documentElement.style.overflow = '';
    if (algoLastFocus && algoLastFocus.focus) {
      try { algoLastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    return true;
  }
  function algoSavedHTML() {
    return '<div class="algo-saved" role="status" aria-live="polite">' +
      '<span class="algo-saved-check" aria-hidden="true">✓</span>' +
      '<h2 class="algo-title" id="hubAlgoTitle" tabindex="-1">' + esc(T('algoSavedTitle')) + '</h2>' +
      '<p class="hub-lead algo-lead">' + esc(T('algoSavedBody')) + '</p>' +
      '<div class="algo-saved-actions">' +
        '<button type="button" class="dih-btn dih-btn-primary" data-algo-see-feed>' + esc(T('algoSeeFeed')) + ' <span aria-hidden="true">→</span></button>' +
        '<button type="button" class="dih-btn dih-btn-ghost" data-algo-keep>' + esc(T('algoKeepBrowsing')) + '</button>' +
      '</div>' +
    '</div>';
  }
  /* Keep the dialog open after Save: the immediate next action is seeing the
     re-ranked feed, not dismissing a form. The anchor guard stays active until
     the dialog closes. */
  function showAlgoSaved() {
    if (!algoModal) return;
    var body = $('[data-algo-form]', algoModal);
    if (body) body.innerHTML = algoSavedHTML();
    var foot = $('.hub-algo-foot', algoModal);
    if (foot) foot.hidden = true;
    var full = $('[data-algo-full]', algoModal);
    if (full) full.hidden = true;
    var cta = $('[data-algo-see-feed]', algoModal);
    if (cta) setTimeout(function () { try { cta.focus({ preventScroll: true }); } catch (e) {} }, 50);
  }
  function goToFeed() {
    closeAlgorithm(true);
    var feed = document.getElementById('homeFeed');
    if (!feed) {
      location.href = '/#homeFeed';
      return;
    }
    var header = document.querySelector('.dih-header');
    var ticker = document.querySelector('.dih-ticker');
    var offset = (header ? header.offsetHeight : 0) + (ticker ? ticker.offsetHeight : 0) + 12;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function align(smooth) {
      var top = feed.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - offset;
      try {
        window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduced ? 'smooth' : 'auto' });
      } catch (e) {
        window.scrollTo(0, Math.max(0, top));
      }
    }
    align(true);
    /* Live headlines and the stream can finish laying out while the smooth
       scroll is running, which moves the feed a little. Correct the landing
       for a moment, but never fight a reader who starts scrolling. */
    var settle = 0;
    var cancelled = false;
    function cancelSettle() { cancelled = true; }
    window.addEventListener('wheel', cancelSettle, { passive: true, once: true });
    window.addEventListener('touchstart', cancelSettle, { passive: true, once: true });
    window.addEventListener('keydown', cancelSettle, { once: true });
    function settleFeed() {
      if (cancelled || settle++ > 5) return;
      var drift = feed.getBoundingClientRect().top - offset;
      if (Math.abs(drift) > 6) {
        try { window.scrollBy({ top: drift, behavior: 'auto' }); } catch (e) { window.scrollBy(0, drift); }
      }
      setTimeout(settleFeed, 320);
    }
    setTimeout(settleFeed, 700);
    var title = document.getElementById('feedTitle');
    if (title) {
      title.setAttribute('tabindex', '-1');
      setTimeout(function () {
        try { title.focus({ preventScroll: true }); } catch (e) {}
      }, reduced ? 40 : 980);
    }
  }

  function formHTML(p, opts) {
    opts = opts || {};
    var boxes = DATA.boxes.map(function (b) { return optionCardHTML(b, p.categories.indexOf(b.id) > -1); }).join('');
    var tags = DATA.interests.map(function (tag) { return tagHTML(tag, p.interests.indexOf(tag.id) > -1); }).join('');
    var mix = p.mix || 'balanced';
    return '' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">01</span><h3>' + T('step1') + '</h3></div>' +
        '<input class="hub-input" type="text" maxlength="40" data-hub-name placeholder="' + T('nameph') + '" value="' + esc(p.name) + '" autocomplete="off">' +
        '<p class="hub-step-note">' + T('step1hint') + '</p>' +
      '</div>' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">02</span><h3>' + T('step2') + '</h3></div>' +
        '<p class="hub-step-note">' + T('step2hint') + '</p>' +
        '<div class="hub-options">' + boxes + '</div>' +
      '</div>' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">03</span><h3>' + T('step3') + '</h3></div>' +
        '<p class="hub-step-note">' + T('step3hint') + '</p>' +
        '<div class="hub-tags">' + tags + '</div>' +
      '</div>' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">04</span><h3>' + T('step4') + '</h3></div>' +
        '<p class="hub-step-note">' + T('step4hint') + '</p>' +
        '<div class="hub-swatches">' + swatchesHTML(p.color) + '</div>' +
        '<span class="hub-preview" data-hub-preview style="background:' + toHex(p.color || DEFAULT_ACCENT) + ';color:' + contrastFor(p.color || DEFAULT_ACCENT) + '">' +
          '<b data-hub-preview-name>' + esc(p.name || T('explorer')) + '</b><span>' + T('yourHub') + '</span></span>' +
      '</div>' +
      (opts.withMix === false ? '' :
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">05</span><h3>' + T('step5') + '</h3></div>' +
        '<div class="hub-tags" data-hub-mix>' +
          '<button type="button" class="hub-tag" data-mix="tools" aria-pressed="' + (mix === 'tools') + '">' + T('mixTools') + '</button>' +
          '<button type="button" class="hub-tag" data-mix="balanced" aria-pressed="' + (mix === 'balanced') + '">' + T('mixBalanced') + '</button>' +
          '<button type="button" class="hub-tag" data-mix="guides" aria-pressed="' + (mix === 'guides') + '">' + T('mixGuides') + '</button>' +
        '</div>' +
      '</div>');
  }

  /* ----------------------------------------------------------- field binding */
  function bindForm(root, initial, onDirty) {
    var draft = {
      name: initial.name || '',
      categories: (initial.categories || []).slice(),
      interests: (initial.interests || []).slice(),
      color: initial.color || '',
      mix: initial.mix || 'balanced'
    };
    function preview() {
      var badge = $('[data-hub-preview]', root);
      if (!badge) return;
      var hex = draft.color || DEFAULT_ACCENT;
      badge.style.background = hex;
      badge.style.color = contrastFor(hex);
      var nameEl = $('[data-hub-preview-name]', root);
      if (nameEl) nameEl.textContent = draft.name.trim() || T('explorer');
    }
    var nameInput = $('[data-hub-name]', root);
    if (nameInput) {
      nameInput.addEventListener('input', function () { draft.name = nameInput.value; preview(); if (onDirty) onDirty(draft); });
    }
    $$('[data-box]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-box');
        var i = draft.categories.indexOf(id);
        if (i > -1) draft.categories.splice(i, 1); else draft.categories.push(id);
        btn.setAttribute('aria-pressed', i > -1 ? 'false' : 'true');
        if (onDirty) onDirty(draft);
      });
    });
    $$('[data-interest]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-interest');
        var i = draft.interests.indexOf(id);
        if (i > -1) draft.interests.splice(i, 1); else draft.interests.push(id);
        btn.setAttribute('aria-pressed', i > -1 ? 'false' : 'true');
        if (onDirty) onDirty(draft);
      });
    });
    $$('[data-hex]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        draft.color = btn.getAttribute('data-hex');
        $$('[data-hex]', root).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        var input = $('[data-hub-color-input]', root);
        if (input) input.value = draft.color;
        preview();
        if (onDirty) onDirty(draft);
      });
    });
    var resetColour = $('[data-hub-default-colour]', root);
    if (resetColour) resetColour.addEventListener('click', function () {
      draft.color = '';
      $$('[data-hex]', root).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      var input = $('[data-hub-color-input]', root);
      if (input) input.value = DEFAULT_ACCENT;
      preview();
      if (onDirty) onDirty(draft);
    });
    var colorInput = $('[data-hub-color-input]', root);
    if (colorInput) {
      colorInput.addEventListener('input', function () {
        draft.color = colorInput.value;
        $$('[data-hex]', root).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        preview();
        if (onDirty) onDirty(draft);
      });
    }
    $$('[data-mix]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        draft.mix = btn.getAttribute('data-mix');
        $$('[data-mix]', root).forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        if (onDirty) onDirty(draft);
      });
    });
    preview();
    return draft;
  }

  /* ---------------------------------------------------------------- onboarding */
  function buildModal() {
    if (modal) return modal;
    var p = get();
    modal = document.createElement('div');
    modal.className = 'hub-modal';
    modal.id = 'hubModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'hubModalTitle');
    modal.hidden = true;
    modal.innerHTML = '' +
      '<div class="hub-modal-scrim" data-hub-close></div>' +
      '<div class="hub-modal-card">' +
        '<div class="hub-modal-head">' +
          (L ? L.switcherHTML() : '') +
          '<span class="hub-privacy" data-hub-i18n="privacy"><span aria-hidden="true">🔒</span> ' + T('privacy') + '</span>' +
          '<button type="button" class="hub-x" data-hub-close aria-label="' + T('close') + '">✕</button>' +
        '</div>' +
        '<div class="hub-modal-body">' +
          '<div class="hub-onboard">' +
            '<div>' +
              '<div class="hub-kicker" data-hub-i18n="kicker">' + T('kicker') + '</div>' +
              '<h2 class="hub-title" id="hubModalTitle" data-hub-i18n="title" data-hub-i18n-html="1">' + T('title') + '</h2>' +
              '<p class="hub-lead" data-hub-i18n="lead">' + T('lead') + '</p>' +
            '</div>' +
            '<div data-hub-form>' + formHTML(p) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="hub-modal-foot">' +
          '<button type="button" class="dih-btn dih-btn-primary" data-hub-launch data-hub-i18n="launch">' + T('launch') + '</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-hub-skip data-hub-i18n="skip">' + T('skip') + '</button>' +
          '<span class="hub-foot-note" data-hub-i18n="foot">' + T('foot') + '</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    modalDraft = bindForm(modal, p);
    $$('[data-hub-close]', modal).forEach(function (b) { b.addEventListener('click', close); });
    var launch = $('[data-hub-launch]', modal);
    if (launch) launch.addEventListener('click', function () {
      save({
        name: modalDraft.name.trim(), categories: modalDraft.categories, interests: modalDraft.interests,
        color: modalDraft.color, mix: modalDraft.mix, skipped: false
      });
      close();
      if (window.DIH_HUB_FEED) window.DIH_HUB_FEED.render();
    });
    var skip = $('[data-hub-skip]', modal);
    if (skip) skip.addEventListener('click', function () {
      save({ skipped: true });
      close();
      if (window.DIH_HUB_FEED) window.DIH_HUB_FEED.render();
    });
    modal.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return modal;
  }

  var lastFocus = null;
  var modalDraft = null;
  function openOnboarding() {
    if (algoModal && !algoModal.hidden && !closeAlgorithm()) return;
    var m = buildModal();
    lastFocus = document.activeElement;
    startAnchorGuard();
    m.hidden = false;
    if (L) { L.apply(m); L.bindSwitchers(m); L.mark(m); }
    document.body.classList.add('hub-locked');
    document.documentElement.style.overflow = 'hidden';
    var first = $('[data-hub-name]', m);
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    stopAnchorGuard();
    if (modal) modal.hidden = true;
    if (drawer) drawer.hidden = true;
    if (algoModal) algoModal.hidden = true;
    document.body.classList.remove('hub-locked');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ------------------------------------------------------------------ settings */
  function settingsHTML(p) {
    return '' +
      '<div class="hub-settings-head">' +
        '<h2 data-hub-i18n="settings">' + T('settings') + '</h2>' +
        '<span class="hub-saved" data-hub-saved data-hub-i18n="saved">' + T('saved') + '</span>' +
        '<button type="button" class="hub-x" data-hub-close aria-label="' + T('close') + '">✕</button>' +
      '</div>' +
      '<span class="hub-privacy" data-hub-i18n="privacy"><span aria-hidden="true">🔒</span> ' + T('privacy') + '</span>' +
      '<div class="hub-settings-lang">' + (L ? L.switcherHTML() : '') + '</div>' +
      '<div class="hub-settings-form" style="margin-top:18px">' +
        formHTML(p) +
        '<div class="hub-step">' +
          '<div class="hub-step-head"><span class="hub-step-num">06</span><h3 data-hub-i18n="cHandle">' + T('cHandle') + '</h3></div>' +
          '<input class="hub-input" type="text" maxlength="24" data-hub-handle value="' + esc(handle()) + '" placeholder="' + T('cHandle') + '" autocomplete="off">' +
          '<p class="hub-step-note" data-hub-i18n="cSignupNote">' + T('cSignupNote') + '</p>' +
        '</div>' +
        '<div class="hub-step">' +
          '<div class="hub-step-head"><span class="hub-step-num">07</span><h3 data-hub-i18n="move">' + T('move') + '</h3></div>' +
          '<p class="hub-step-note" data-hub-i18n="moveHint">' + T('moveHint') + '</p>' +
          '<div class="hub-settings-row"><button type="button" class="dih-btn dih-btn-ghost" data-hub-export>' + T('export') + '</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-hub-import-toggle>' + T('restore') + '</button></div>' +
          '<textarea class="hub-code" data-hub-import placeholder="' + T('restorePh') + '" hidden></textarea>' +
          '<div class="hub-settings-row"><button type="button" class="dih-btn dih-btn-ghost" data-hub-import-run hidden>' + T('restoreRun') + '</button></div>' +
        '</div>' +
        '<div class="hub-settings-actions">' +
          '<button type="button" class="dih-btn dih-btn-primary" data-hub-save data-hub-i18n="save">' + T('save') + '</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-hub-reopen data-hub-i18n="reopen">' + T('reopen') + '</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost hub-danger" data-hub-reset data-hub-i18n="reset">' + T('reset') + '</button>' +
        '</div>' +
        '<div class="hub-settings-next" data-hub-settings-next hidden>' +
          '<p data-hub-i18n="algoSavedBody">' + T('algoSavedBody') + '</p>' +
          '<a class="dih-btn dih-btn-primary" href="/#homeFeed" data-hub-settings-feed data-hub-i18n="algoSeeFeed">' + T('algoSeeFeed') + '</a>' +
        '</div>' +
      '</div>';
  }

  function wireSettings(root, rerender) {
    var p = get();
    var draft = bindForm(root, p);
    if (L) { L.bindSwitchers(root); L.mark(root); }
    var handleInput = $('[data-hub-handle]', root);
    if (handleInput) handleInput.addEventListener('input', function () {
      try { localStorage.setItem('hub_handle', handleInput.value.trim().slice(0, 24)); } catch (e) {}
      document.dispatchEvent(new CustomEvent('dih:handle', { detail: { handle: handleInput.value.trim() } }));
    });
    var saved = $('[data-hub-saved]', root);
    function flash() {
      if (!saved) return;
      saved.classList.add('on');
      setTimeout(function () { saved.classList.remove('on'); }, 1600);
    }
    var saveBtn = $('[data-hub-save]', root);
    if (saveBtn) saveBtn.addEventListener('click', function () {
      save({
        name: draft.name.trim(), categories: draft.categories, interests: draft.interests,
        color: draft.color, mix: draft.mix, skipped: false
      });
      flash();
      if (window.DIH_HUB_FEED) window.DIH_HUB_FEED.render();
      /* Make the next step explicit instead of ending on a "saved" badge. */
      var next = $('[data-hub-settings-next]', root);
      if (next) {
        next.hidden = false;
        var onPage = root.closest && root.closest('[data-hub-settings-page]');
        if (onPage) {
          try { next.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
        }
        var cta = $('[data-hub-settings-feed]', next);
        if (cta) setTimeout(function () { try { cta.focus({ preventScroll: true }); } catch (e) {} }, onPage ? 320 : 40);
      }
    });
    var reopen = $('[data-hub-reopen]', root);
    if (reopen) reopen.addEventListener('click', function () { openOnboarding(); });
    var resetBtn = $('[data-hub-reset]', root);
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (!window.confirm(T('resetConfirm'))) return;
      reset();
      if (window.DIH_HUB_FEED) window.DIH_HUB_FEED.render();
      if (rerender) rerender();
      flash();
    });
    var exportBtn = $('[data-hub-export]', root);
    if (exportBtn) exportBtn.addEventListener('click', function () {
      var code = exportCode();
      var done = function () { exportBtn.textContent = T('copied'); setTimeout(function () { exportBtn.textContent = T('export'); }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done, function () { window.prompt(T('copyHint'), code); });
      } else {
        window.prompt(T('copyHint'), code);
      }
    });
    var importToggle = $('[data-hub-import-toggle]', root);
    var importArea = $('[data-hub-import]', root);
    var importRun = $('[data-hub-import-run]', root);
    if (importToggle && importArea && importRun) {
      importToggle.addEventListener('click', function () {
        var open = importArea.hidden;
        importArea.hidden = !open;
        importRun.hidden = !open;
        if (open) importArea.focus();
      });
      importRun.addEventListener('click', function () {
        var ok = importCode(importArea.value);
        if (!ok) { window.alert(T('badCode')); return; }
        if (window.DIH_HUB_FEED) window.DIH_HUB_FEED.render();
        if (rerender) rerender();
        flash();
      });
    }
    $$('[data-hub-close]', root).forEach(function (b) { b.addEventListener('click', close); });
  }

  function openSettings() {
    if (algoModal && !algoModal.hidden && !closeAlgorithm()) return;
    var pageMount = $('[data-hub-settings-page]');
    if (pageMount) {
      var form = $('[data-hub-page-form]');
      if (form) {
        form.innerHTML = settingsHTML(get());
        wireSettings(form, function () { if (form) { form.innerHTML = settingsHTML(get()); wireSettings(form); } });
        form.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
      return;
    }
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.className = 'hub-settings';
      drawer.id = 'hubSettings';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', 'Settings');
      drawer.hidden = true;
      document.body.appendChild(drawer);
      drawer.addEventListener('click', function (e) {
        if (e.target === drawer || e.target.classList.contains('hub-settings-scrim')) close();
      });
      drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    }
    drawer.innerHTML = '<div class="hub-settings-scrim" data-hub-close></div><div class="hub-settings-panel">' + settingsHTML(get()) + '</div>';
    startAnchorGuard();
    drawer.hidden = false;
    lastFocus = document.activeElement;
    wireSettings(drawer, function () {
      drawer.innerHTML = '<div class="hub-settings-scrim" data-hub-close></div><div class="hub-settings-panel">' + settingsHTML(get()) + '</div>';
      wireSettings(drawer);
    });
    var first = $('[data-hub-name]', drawer);
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
  }

  /* ------------------------------------------------------------- export/import */
  function b64encode(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64decode(str) {
    var s = String(str).trim().replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return decodeURIComponent(escape(atob(s)));
  }
  function exportCode() {
    var p = get();
    var payload = {
      v: 1, name: p.name, categories: p.categories, interests: p.interests,
      color: p.color, mix: p.mix, pins: p.pins
    };
    return 'DIH1:' + b64encode(JSON.stringify(payload));
  }
  function importCode(code) {
    try {
      var raw = String(code).trim();
      if (raw.indexOf('DIH1:') === 0) raw = raw.slice(5);
      var data = JSON.parse(b64decode(raw));
      if (!data || typeof data !== 'object') return false;
      save({
        name: typeof data.name === 'string' ? data.name : '',
        categories: Array.isArray(data.categories) ? data.categories : [],
        interests: Array.isArray(data.interests) ? data.interests : [],
        color: validHex(data.color) ? toHex(data.color) : '',
        mix: data.mix,
        pins: Array.isArray(data.pins) ? data.pins : [],
        skipped: false
      });
      applyTheme(get().color);
      return true;
    } catch (e) { return false; }
  }

  /* --------------------------------------------------------------------- boot */
  function init() {
    var p = get();
    applyTheme(p.color);

    /* Language switch re-renders the dynamic parts in place. Static labels
       carry data-hub-i18n and are handled by hub-lang's apply(). */
    if (L && L.on) L.on(function () {
      syncAlgoMounts();
      if (algoModal && !algoModal.hidden) renderAlgoBody();
      if (modal && !modal.hidden) {
        var f = $('[data-hub-form]', modal);
        if (f) { var base = modalDraft || get(); f.innerHTML = formHTML(base); modalDraft = bindForm(f, base); }
      }
      var pf = $('[data-hub-page-form]');
      if (pf) { pf.innerHTML = settingsHTML(get()); wireSettings(pf, function () { pf.innerHTML = settingsHTML(get()); wireSettings(pf); }); }
      if (drawer && !drawer.hidden) {
        drawer.innerHTML = '<div class="hub-settings-scrim" data-hub-close></div><div class="hub-settings-panel">' + settingsHTML(get()) + '</div>';
        wireSettings(drawer, function () {
          drawer.innerHTML = '<div class="hub-settings-scrim" data-hub-close></div><div class="hub-settings-panel">' + settingsHTML(get()) + '</div>';
          wireSettings(drawer);
        });
      }
    });

    /* One delegated trigger covers the static hero control, the feed header
       button and the filter pill rendered later by hub-feed.js. */
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-hub-open-algorithm]');
      if (!trigger) return;
      e.preventDefault();
      openAlgorithm();
    });
    /* Safety net for a focus loss inside the dialog: Escape closes it even if
       a re-render has moved focus back to the document. */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !algoModal || algoModal.hidden) return;
      if (algoModal.contains(document.activeElement)) return;
      e.preventDefault();
      closeAlgorithm();
    });
    $$('[data-hub-open-onboarding]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openOnboarding(); });
    });


    /* Settings page: render the form inline. */
    var pageForm = $('[data-hub-page-form]');
    if (pageForm) {
      pageForm.innerHTML = settingsHTML(get());
      wireSettings(pageForm, function () {
        pageForm.innerHTML = settingsHTML(get());
        wireSettings(pageForm);
      });
    }

    /* Keep the visible algorithm strip in step with saves made elsewhere:
       the full settings drawer, an import, or a reset. */
    listeners.push(syncAlgoMounts);
    syncAlgoMounts();
  }

  window.DIH_HUB_PREFS = {
    KEY: KEY,
    get: get,
    save: save,
    setAccent: function (hex) {
      if (!validHex(hex)) return false;
      return save({ color: toHex(hex) });
    },
    applyTheme: applyTheme,
    contrastFor: contrastFor,
    openOnboarding: openOnboarding,
    openSettings: openSettings,
    openAlgorithm: openAlgorithm,
    close: close,
    reset: reset,
    exportCode: exportCode,
    importCode: importCode,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
