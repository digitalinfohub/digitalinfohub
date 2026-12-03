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
  function hasProfile() {
    var p = read();
    if (!p) return false;
    return !!(p.skipped || p.name || (p.categories && p.categories.length) || (p.interests && p.interests.length) || p.color);
  }
  function notify(p) { listeners.forEach(function (fn) { try { fn(p); } catch (e) {} }); }
  function save(patch) {
    var current = get();
    var next = normalise(Object.assign({}, current, patch || {}));
    if (!current.created) next.created = Date.now();
    next.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {}
    applyTheme(next.color);
    notify(next);
    return next;
  }
  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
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
      '.dih-btn-primary:hover{filter:brightness(1.06)}'
    ].join('');
  }
  function applyTheme(hex) {
    var root = document.documentElement;
    if (validHex(hex)) {
      var h = toHex(hex);
      root.style.setProperty('--hub-accent', h);
      root.style.setProperty('--hub-accent-contrast', contrastFor(h));
      root.style.setProperty('--hub-accent-soft', rgba(h, 0.14));
      root.style.setProperty('--hub-accent-line', rgba(h, 0.42));
      root.setAttribute('data-hub-color', h);
    } else {
      ['--hub-accent', '--hub-accent-contrast', '--hub-accent-soft', '--hub-accent-line'].forEach(function (p) {
        root.style.removeProperty(p);
      });
      root.removeAttribute('data-hub-color');
    }
    accentStyle(validHex(hex) ? hex : '');
  }

  /* ------------------------------------------------------------------ builders */
  function optionCardHTML(box, on) {
    return '' +
      '<button type="button" class="hub-option" data-box="' + esc(box.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="hub-option-check" aria-hidden="true">✓</span>' +
        '<span class="hub-option-icon" aria-hidden="true">' + box.icon + '</span>' +
        '<b>' + esc(box.label) + '</b>' +
        '<small>' + esc(box.blurb) + '</small>' +
      '</button>';
  }
  function tagHTML(tag, on) {
    return '<button type="button" class="hub-tag" data-interest="' + esc(tag.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span aria-hidden="true">' + tag.icon + '</span> ' + esc(tag.label) + '</button>';
  }
  function swatchesHTML(color) {
    var list = DATA.accents.length ? DATA.accents : [{ hex: DEFAULT_ACCENT, label: 'Blue' }];
    var html = list.map(function (a) {
      return '<button type="button" class="hub-swatch" data-hex="' + a.hex + '" title="' + esc(a.label) + '" aria-label="' + esc(a.label) + '" aria-pressed="' + (toHex(color || DEFAULT_ACCENT) === toHex(a.hex) ? 'true' : 'false') + '" style="background:' + a.hex + '"></button>';
    }).join('');
    return html +
      '<label class="hub-custom">Custom <input type="color" data-hub-color-input value="' + toHex(color || DEFAULT_ACCENT) + '"></label>';
  }

  function formHTML(p, opts) {
    opts = opts || {};
    var boxes = DATA.boxes.map(function (b) { return optionCardHTML(b, p.categories.indexOf(b.id) > -1); }).join('');
    var tags = DATA.interests.map(function (t) { return tagHTML(t, p.interests.indexOf(t.id) > -1); }).join('');
    var mix = p.mix || 'balanced';
    return '' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">01</span><h3>What should we call you?</h3></div>' +
        '<input class="hub-input" type="text" maxlength="40" data-hub-name placeholder="What should we call you?" value="' + esc(p.name) + '" autocomplete="off">' +
        '<p class="hub-step-note">Leave it blank and we will call you Explorer.</p>' +
      '</div>' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">02</span><h3>What do you want on your hub?</h3></div>' +
        '<p class="hub-step-note">Pick as many as you like. Each one adds a whole shelf to your feed.</p>' +
        '<div class="hub-options">' + boxes + '</div>' +
      '</div>' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">03</span><h3>Your interests</h3></div>' +
        '<p class="hub-step-note">Subtler signals than the shelves above — they reorder cards instead of adding categories.</p>' +
        '<div class="hub-tags">' + tags + '</div>' +
      '</div>' +
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">04</span><h3>Favourite colour</h3></div>' +
        '<p class="hub-step-note">Used for buttons, pills and card highlights. Text contrast adjusts automatically.</p>' +
        '<div class="hub-swatches">' + swatchesHTML(p.color) + '</div>' +
        '<span class="hub-preview" data-hub-preview style="background:' + toHex(p.color || DEFAULT_ACCENT) + ';color:' + contrastFor(p.color || DEFAULT_ACCENT) + '">' +
          '<b data-hub-preview-name>' + esc(p.name || 'Explorer') + '</b><span>· your hub</span></span>' +
      '</div>' +
      (opts.withMix === false ? '' :
      '<div class="hub-step">' +
        '<div class="hub-step-head"><span class="hub-step-num">05</span><h3>Feed mix</h3></div>' +
        '<div class="hub-tags" data-hub-mix>' +
          '<button type="button" class="hub-tag" data-mix="tools" aria-pressed="' + (mix === 'tools') + '">More tools &amp; apps</button>' +
          '<button type="button" class="hub-tag" data-mix="balanced" aria-pressed="' + (mix === 'balanced') + '">Balanced mix</button>' +
          '<button type="button" class="hub-tag" data-mix="guides" aria-pressed="' + (mix === 'guides') + '">More guides &amp; news</button>' +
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
      if (nameEl) nameEl.textContent = draft.name.trim() || 'Explorer';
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
          '<span class="hub-privacy"><span aria-hidden="true">🔒</span> Stored locally in your browser — no login, no tracking, change anytime.</span>' +
          '<button type="button" class="hub-x" data-hub-close aria-label="Close personalization">✕</button>' +
        '</div>' +
        '<div class="hub-modal-body">' +
          '<div class="hub-onboard">' +
            '<div>' +
              '<div class="hub-kicker">Build your algorithm</div>' +
              '<h2 class="hub-title" id="hubModalTitle">Your feed, <em>your algorithm.</em></h2>' +
              '<p class="hub-lead">Ten seconds here and the homepage becomes a shelf built around you — the tools, guides, games and briefings you actually want, in a mix that never turns into a wall of news. Everything is saved on this device, and you can change it whenever you like.</p>' +
            '</div>' +
            '<div data-hub-form>' + formHTML(p) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="hub-modal-foot">' +
          '<button type="button" class="dih-btn dih-btn-primary" data-hub-launch>Launch my personalized hub</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-hub-skip>Skip for now (explore everything)</button>' +
          '<span class="hub-foot-note">No account, no email, no cookie banner.</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    var draft = bindForm(modal, p);
    $$('[data-hub-close]', modal).forEach(function (b) { b.addEventListener('click', close); });
    var launch = $('[data-hub-launch]', modal);
    if (launch) launch.addEventListener('click', function () {
      save({
        name: draft.name.trim(), categories: draft.categories, interests: draft.interests,
        color: draft.color, mix: draft.mix, skipped: false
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
  function openOnboarding() {
    var m = buildModal();
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add('hub-locked');
    document.documentElement.style.overflow = 'hidden';
    var first = $('[data-hub-name]', m);
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (modal) modal.hidden = true;
    if (drawer) drawer.hidden = true;
    document.body.classList.remove('hub-locked');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ------------------------------------------------------------------ settings */
  function settingsHTML(p) {
    return '' +
      '<div class="hub-settings-head">' +
        '<h2>Settings</h2>' +
        '<span class="hub-saved" data-hub-saved>Saved</span>' +
        '<button type="button" class="hub-x" data-hub-close aria-label="Close settings">✕</button>' +
      '</div>' +
      '<span class="hub-privacy"><span aria-hidden="true">🔒</span> Stored locally in your browser — no login, no tracking, change anytime.</span>' +
      '<div class="hub-settings-form" style="margin-top:18px">' +
        formHTML(p) +
        '<div class="hub-step">' +
          '<div class="hub-step-head"><span class="hub-step-num">06</span><h3>Move your setup</h3></div>' +
          '<p class="hub-step-note">Copy a setup code to bring your feed, pins and colour to another device — no account involved.</p>' +
          '<div class="hub-settings-row"><button type="button" class="dih-btn dih-btn-ghost" data-hub-export>Copy setup code</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-hub-import-toggle>Restore setup</button></div>' +
          '<textarea class="hub-code" data-hub-import placeholder="Paste a setup code here, then press Restore" hidden></textarea>' +
          '<div class="hub-settings-row"><button type="button" class="dih-btn dih-btn-ghost" data-hub-import-run hidden>Restore this setup</button></div>' +
        '</div>' +
        '<div class="hub-settings-actions">' +
          '<button type="button" class="dih-btn dih-btn-primary" data-hub-save>Save changes</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost" data-hub-reopen>Re-open welcome</button>' +
          '<button type="button" class="dih-btn dih-btn-ghost hub-danger" data-hub-reset>Reset algorithm</button>' +
        '</div>' +
      '</div>';
  }

  function wireSettings(root, rerender) {
    var p = get();
    var draft = bindForm(root, p);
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
    });
    var reopen = $('[data-hub-reopen]', root);
    if (reopen) reopen.addEventListener('click', function () { openOnboarding(); });
    var resetBtn = $('[data-hub-reset]', root);
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (!window.confirm('Reset your saved name, choices, colour and pins? This only affects this browser.')) return;
      reset();
      if (window.DIH_HUB_FEED) window.DIH_HUB_FEED.render();
      if (rerender) rerender();
      flash();
    });
    var exportBtn = $('[data-hub-export]', root);
    if (exportBtn) exportBtn.addEventListener('click', function () {
      var code = exportCode();
      var done = function () { exportBtn.textContent = 'Copied ✓'; setTimeout(function () { exportBtn.textContent = 'Copy setup code'; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done, function () { window.prompt('Copy your setup code:', code); });
      } else {
        window.prompt('Copy your setup code:', code);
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
        if (!ok) { window.alert('That setup code could not be read. Check you copied all of it.'); return; }
        if (window.DIH_HUB_FEED) window.DIH_HUB_FEED.render();
        if (rerender) rerender();
        flash();
      });
    }
    $$('[data-hub-close]', root).forEach(function (b) { b.addEventListener('click', close); });
  }

  function openSettings() {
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

    $$('[data-hub-open-onboarding]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openOnboarding(); });
    });
    $$('[data-hub-open-settings]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openSettings(); });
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

    /* Homepage: welcome the first-time visitor once. */
    if ($('#homeFeed') && !hasProfile()) {
      setTimeout(function () { if (!hasProfile()) openOnboarding(); }, 700);
    }
  }

  window.DIH_HUB_PREFS = {
    KEY: KEY,
    get: get,
    save: save,
    hasProfile: hasProfile,
    setAccent: function (hex) {
      if (!validHex(hex)) return false;
      return save({ color: toHex(hex) });
    },
    applyTheme: applyTheme,
    contrastFor: contrastFor,
    openOnboarding: openOnboarding,
    openSettings: openSettings,
    close: close,
    reset: reset,
    exportCode: exportCode,
    importCode: importCode,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
