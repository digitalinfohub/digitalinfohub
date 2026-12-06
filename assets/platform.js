/* Digital Infohub — shared experience layer.
 *
 * Loaded once by assets/site.js on every page. It owns the things that should
 * feel the same everywhere instead of being copy-pasted into 177 pages:
 *
 *   1. Wormhole page transitions (respects reduced motion and a saved opt-out)
 *   2. "Read more" sections with a typewriter reveal and an instant Skip
 *   3. Related tool ↔ guide links from one curated map
 *   4. Reserved-size ad slots at natural content breaks
 *
 * Nothing here is required for a page to work: if a feature's hook is absent it
 * simply does nothing.
 */
(function () {
  'use strict';
  if (window.__dihPlatform) return;
  window.__dihPlatform = true;

  var ROOT = '';
  var MOTION_KEY = 'dih_motion_off';
  var reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function on(el, ev, fn, opts) { if (el) el.addEventListener(ev, fn, opts); }
  function store(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

  function injectStyle() {
    if (document.getElementById('dih-platform-css')) return;
    var css = document.createElement('style');
    css.id = 'dih-platform-css';
    css.textContent = [
      /* wormhole */
      '.dih-wormhole{position:fixed;inset:0;z-index:9999;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 42%,rgba(129,140,248,.30),rgba(5,6,12,.94) 62%,#05060c 100%);transition:opacity .22s ease,transform .28s cubic-bezier(.22,.61,.36,1);transform:scale(1.06);backdrop-filter:blur(2px)}',
      '.dih-wormhole.is-on{opacity:1;transform:scale(1)}',
      '.dih-wormhole::after{content:"";position:absolute;left:50%;top:50%;width:12vmin;height:12vmin;margin:-6vmin 0 0 -6vmin;border-radius:50%;border:1px solid rgba(255,255,255,.55);box-shadow:0 0 60px 20px rgba(129,140,248,.28);animation:dihWarp .42s ease-out forwards}',
      '@keyframes dihWarp{from{transform:scale(.4);opacity:.9}to{transform:scale(9);opacity:0}}',
      '@media (prefers-reduced-motion: reduce){.dih-wormhole,.dih-wormhole::after{display:none!important}}',
      /* read more */
      '.dih-readmore{margin:14px 0 4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.dih-readmore button{font-family:inherit;font-size:12px;font-weight:700;letter-spacing:.01em;padding:8px 14px;border-radius:999px;cursor:pointer;color:var(--dih-accent,#818cf8);border:1px solid rgba(129,140,248,.36);background:rgba(129,140,248,.08)}',
      '.dih-readmore button:hover{background:rgba(129,140,248,.16)}',
      '.dih-readmore .dih-skip{color:var(--dih-text-muted,#8b93a7);border-color:rgba(255,255,255,.14);background:transparent}',
      '.dih-readmore-note{font-size:10.5px;color:var(--dih-text-muted,#8b93a7)}',
      '.dih-typing{opacity:.92}',
      /* related */
      '.dih-related{margin:34px auto;max-width:1040px;padding:20px 22px;border:1px solid rgba(255,255,255,.10);border-radius:18px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,.015))}',
      'html[data-theme="light"] .dih-related{background:#fff;border-color:#e7e5e4}',
      '.dih-related-head{display:flex;justify-content:space-between;gap:14px;align-items:baseline;flex-wrap:wrap;margin-bottom:12px}',
      '.dih-related-kicker{font-family:var(--dih-mono,monospace);font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--dih-accent,#818cf8)}',
      '.dih-related h2{font-size:16px;margin:2px 0 0;letter-spacing:-.02em}',
      '.dih-related-all{font-size:11.5px;font-weight:700;color:var(--dih-text-sub,#b5bccb);text-decoration:none}',
      '.dih-related-all:hover{color:var(--dih-accent,#818cf8)}',
      '.dih-related-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}',
      '.dih-related-link{display:flex;flex-direction:column;gap:3px;padding:11px 13px;border-radius:11px;text-decoration:none;color:inherit;border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.02);transition:border-color .18s,transform .18s}',
      'html[data-theme="light"] .dih-related-link{background:#fafaf9;border-color:#e7e5e4}',
      '.dih-related-link:hover{border-color:rgba(129,140,248,.5);transform:translateY(-1px)}',
      '.dih-related-link b{font-size:12.5px;line-height:1.35}',
      '.dih-related-link span{font-size:10.5px;line-height:1.45;color:var(--dih-text-muted,#8b93a7)}',
      '.dih-related-link em{font-style:normal;font-size:9.5px;font-weight:700;color:var(--dih-accent,#818cf8);letter-spacing:.04em;text-transform:uppercase}',
      /* ad placeholders: reserved height prevents layout shift */
      '.dih-ad-reserve{margin:26px auto;max-width:970px;min-height:280px;padding:10px 10px 6px;border:1px solid rgba(255,255,255,.09);border-radius:14px;background:rgba(255,255,255,.028);text-align:center;overflow:hidden}',
      '@media (min-width:900px){.dih-ad-reserve{min-height:250px}}',
      '.dih-ad-reserve .dih-ad-label{display:block;font-size:9.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8b93a7;margin:0 0 6px}',
      '.dih-ad-reserve ins{display:block;min-height:220px}',
      '@media (max-width:640px){.dih-related{padding:16px;margin:24px 12px}.dih-ad-reserve{margin:18px 12px}}',
      /* full-viewport game stage */
      'body.dih-play{overflow:hidden;height:100dvh;overscroll-behavior:none}',
      'body.dih-play .dih-header,body.dih-play .dih-footer,body.dih-play .dih-ambient,body.dih-play .dih-gallery,body.dih-play .dih-explore,body.dih-play .dih-drawer,body.dih-play .dih-top,body.dih-play .dih-pulse,body.dih-play .dih-ask-launch,body.dih-play .dih-ask-overlay,body.dih-play .digi-overlay,body.dih-play .dih-cookie,body.dih-play #dih-lang-note,body.dih-play .fc-consent-root,body.dih-play .fc-dialog-container,body.dih-play .fc-choice-dialog,body.dih-play [id^="google-consent"],body.dih-play iframe[src*="fundingchoicesmessages"]{display:none!important}',
      'body.dih-play main.hub-app{height:100dvh;max-width:none;margin:0;padding:0;display:flex;flex-direction:column;flex:1 0 auto}',
      'body.dih-play .dih-stage-bar{display:flex;align-items:center;gap:10px;min-height:46px;padding:6px 10px calc(6px + env(safe-area-inset-top));border-bottom:1px solid rgba(255,255,255,.10);background:rgba(7,8,14,.86);backdrop-filter:blur(10px)}',
      'body.dih-play .dih-stage-bar a{color:var(--dih-text-sub,#b5bccb);text-decoration:none;font-size:12px;font-weight:700;padding:7px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.12)}',
      'body.dih-play .dih-stage-bar b{font-size:13px;letter-spacing:-.01em}',
      'body.dih-play .dih-stage-bar .dih-stage-help{margin-left:auto;font-family:inherit;font-size:11.5px;font-weight:700;padding:7px 11px;border-radius:9px;cursor:pointer;color:var(--dih-text-sub,#b5bccb);background:transparent;border:1px solid rgba(255,255,255,.14)}',
      'body.dih-play .hub-app>section.hub-card[aria-label$="game"]{flex:1;min-height:0;display:flex;flex-direction:column;margin:0;border:0;border-radius:0;background:transparent;padding:0}',
      'body.dih-play #game{flex:1;min-height:0;display:flex;width:100%}',
      'body.dih-play .arcade{flex:1;height:100%;min-height:0;padding:8px;gap:6px}',
      'body.dih-play .arcade-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}',
      'body.dih-play .arcade-canvas{max-width:100%;max-height:100%;width:auto;height:auto}',
      'body.dih-play .arcade-controls{flex:0 0 auto;padding-bottom:env(safe-area-inset-bottom)}',
      'body.dih-play .arcade-bar{flex:0 0 auto}',
      '.dih-stage-sheet{position:fixed;inset:0;z-index:8000;display:flex;align-items:flex-end;justify-content:center;padding:0;background:rgba(3,4,8,.66);backdrop-filter:blur(4px)}',
      '.dih-stage-sheet[hidden]{display:none}',
      '.dih-stage-sheet-inner{width:100%;max-width:760px;max-height:88dvh;overflow:auto;border-radius:20px 20px 0 0;padding:18px 18px calc(20px + env(safe-area-inset-bottom));background:var(--dih-surface,#0d0f18);border:1px solid rgba(255,255,255,.12)}',
      '.dih-stage-sheet-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}',
      '.dih-stage-sheet-head strong{font-size:15px}',
      '.dih-stage-sheet-close{width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit;font-size:13px;cursor:pointer}',
      '.dih-stage-sheet .hub-card{margin:0 0 10px}',
      /* full-viewport spectrogram */
      'body.dih-studio-full{overflow:hidden;height:100dvh;padding-top:env(safe-area-inset-top);box-sizing:border-box;overscroll-behavior:none;background:var(--dih-bg,#07080e)}',
      'body.dih-studio-full .shell{max-width:none!important;width:100%!important;margin:0!important;padding:0!important;min-height:0!important}',
      /* Every tool gets the viewport, not a card inside site chrome. */
      'body.dih-tool-full{overflow:hidden!important;height:100dvh;padding-top:calc(52px + env(safe-area-inset-top));box-sizing:border-box;overscroll-behavior:none}',
      'body.dih-tool-full .dih-header,body.dih-tool-full .dih-footer,body.dih-tool-full .dih-ambient,body.dih-tool-full .dih-drawer,body.dih-tool-full .dih-gallery,body.dih-tool-full .dih-explore,body.dih-tool-full #dih-lang-note,body.dih-tool-full .dih-ask-launch,body.dih-tool-full .dih-ask-overlay,body.dih-tool-full .dih-pulse,body.dih-tool-full .digi-overlay,body.dih-tool-full .dih-cookie,body.dih-tool-full .hub-ad,body.dih-tool-full .dih-ad-slot,body.dih-tool-full .dih-ad-reserve,body.dih-tool-full .adsbygoogle,body.dih-tool-full .google-auto-placed{display:none!important}',
      'body.dih-tool-full .shell{max-width:none!important;width:100%!important;margin:0!important;padding:0!important;min-height:0!important}',
      'body.dih-tool-full .shell>.topbar,body.dih-tool-full .shell>.nav-shell,body.dih-tool-full .shell>.page-head,body.dih-tool-full .shell>.tool-footer{display:none!important}',
      'body.dih-tool-full main{height:calc(100dvh - 52px)!important;overflow:auto!important;max-width:none!important;margin:0!important;padding:12px!important;box-sizing:border-box!important}',
      'body.dih-tool-full main.st{display:block!important}',
      'body.dih-tool-full main.st>.st-head{display:none!important}',
      'body.dih-tool-full main.st .st-panel{height:auto!important;min-height:0!important;margin:0 0 12px!important;max-height:none!important}',
      'body.dih-tool-full main.st .st-panel:first-of-type{min-height:calc(100dvh - 100px)!important}',
      'body.dih-tool-full .dih-tool-bar{position:fixed;top:0;left:0;right:0;height:calc(52px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 14px 0;z-index:9600;display:flex;align-items:center;gap:12px;background:var(--dih-surface,rgba(7,8,14,.94));color:var(--dih-text,#eef);backdrop-filter:blur(12px);border-bottom:1px solid var(--dih-border,rgba(255,255,255,.10));font:600 13px/1.2 Inter,system-ui,sans-serif}',
      'body.dih-tool-full .dih-tool-bar a{color:#9fb4ff;text-decoration:none;white-space:nowrap}',
      'body.dih-tool-full .dih-tool-bar b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      'body.dih-tool-full .dih-tool-bar span{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#8b93a7}',
      /* Monetisation prompts, vignettes and auto-placed units are added by
         Google after load. Keep the two reserved editorial slots, and keep
         every injected overlay from blocking a tool or a page. */
      'html body .google-auto-placed,html body #google_vignette,html body #google-anno-sa,html body .fc-message-root,html body .fc-monetization-dialog-container{display:none!important}',
      '.dih-ad-reserve,.dih-ad-slot,.hub-ad{height:250px!important;min-height:250px!important;max-height:250px!important;overflow:hidden!important}',
      '.dih-no-ads .dih-ad-reserve,.dih-no-ads .dih-ad-slot,.dih-no-ads .hub-ad,.dih-no-ads .adsbygoogle,.dih-no-ads [aria-label="Advertisement"]{display:none!important}',
      /* An unfilled Google slot should not leave a labelled 250px hole. */
      '.ad-box-inline:has(ins.adsbygoogle[data-ad-status="unfilled"]),.dih-ad-slot:has(ins.adsbygoogle[data-ad-status="unfilled"]),.dih-ad-reserve:has(ins.adsbygoogle[data-ad-status="unfilled"]),.hub-ad:has(ins.adsbygoogle[data-ad-status="unfilled"]),.comm-ad:has(ins.adsbygoogle[data-ad-status="unfilled"]),.is-ad-empty{display:none!important}',
      '.dih-stage-bar{z-index:9600!important}',
      'body.dih-play .dih-imnav{display:none!important}',
      'body.dih-studio-full .dih-header,body.dih-studio-full .dih-footer,body.dih-studio-full .dih-ambient,body.dih-studio-full .dih-gallery,body.dih-studio-full .dih-explore,body.dih-studio-full .st-head,body.dih-studio-full .st-cross,body.dih-studio-full .hub-ad,body.dih-studio-full .dih-ad-reserve,body.dih-studio-full .dih-ad-slot,body.dih-studio-full .dih-ad,body.dih-studio-full .ad-container,body.dih-studio-full .adsbygoogle,body.dih-studio-full .google-auto-placed,body.dih-studio-full [id^="google_ads_iframe"],body.dih-studio-full [id^="aswift"],body.dih-studio-full #dih-lang-note,body.dih-studio-full .dih-drawer,body.dih-studio-full .dih-top,body.dih-studio-full .dih-pulse,body.dih-studio-full .dih-ask-launch,body.dih-studio-full .dih-ask-overlay,body.dih-studio-full .digi-overlay,body.dih-studio-full .dih-cookie,body.dih-studio-full .fc-consent-root,body.dih-studio-full .fc-dialog-container,body.dih-studio-full .fc-choice-dialog,body.dih-studio-full [id^="google-consent"],body.dih-studio-full iframe[src*="fundingchoicesmessages"]{display:none!important}',
      'body.dih-studio-full main.st{max-width:none!important;width:100%!important;margin:0!important;padding:8px;height:calc(100dvh - env(safe-area-inset-top))!important;display:flex;flex-direction:column;gap:6px}',
      'body.dih-studio-full .st-panel{flex:1;min-height:0;margin:0;padding:8px;display:flex;flex-direction:column;overflow:auto}',
      'body.dih-studio-full .st-spectro{flex:1;min-height:0;display:flex;flex-direction:column}',
      'body.dih-studio-full #grid{flex:1;min-height:320px;height:auto;width:100%}',
      'body.dih-studio-full .st-panel:nth-of-type(2){display:none!important}',
      'body.dih-studio-full .st-panel:first-of-type{flex:1}',
      'body.dih-studio-full .st-live.on{max-height:22dvh;height:auto}',
      'body.dih-studio-full .st-bar{flex:0 0 auto}',
      '.dih-studio-bar{display:flex;align-items:center;gap:10px;flex:0 0 auto;padding:4px 2px 0}',
      '.dih-studio-bar a{color:var(--dih-text-sub,#b5bccb);text-decoration:none;font-size:12px;font-weight:700;padding:7px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.12)}',
      '.dih-studio-bar span{font-size:12px;color:var(--dih-text-muted,#8b93a7)}',
      '@media (max-width:640px){body.dih-play .arcade-stat span{font-size:8.5px}body.dih-play .arcade-controls{font-size:10px}}',
      /* Games with their own shell instead of #game[data-arcade]. */
      'body.dih-play--alt .dih-stage-bar{position:fixed;top:0;left:0;right:0;z-index:9000}',
      'body.dih-play--alt #app{max-width:none;width:100%;height:100dvh;padding-top:54px;box-sizing:border-box}',
      'body.dih-play--alt #app .arena-wrap{flex:1;min-height:0}',
      'body.dih-play--pour{display:block!important}',
      'body.dih-play--pour main#game-shell{width:100%;max-width:min(100%,520px);height:100dvh;max-height:none;margin:0 auto;padding-top:52px;box-sizing:border-box;border:0;border-radius:0;flex:0 0 auto}',
      'body.dih-play--pour main#game-shell .hud-header{padding-top:6px}',
      'body.dih-play--pour main#game-shell canvas#game-canvas{width:auto;height:calc(100dvh - 250px);aspect-ratio:3/4;max-width:100%;max-height:calc(100dvh - 250px);margin:0 auto}',
      'body.dih-play--bare .fixed.top-0.left-0.right-0.z-2{padding-top:46px}',
      'body.dih-play--bare #game-canvas{position:absolute;inset:0;width:100%;height:100%}',
      'body.dih-play [aria-label="Advertisement"],body.dih-play .dih-ad-slot,body.dih-play .dih-ad-reserve,body.dih-play .adsbygoogle,body.dih-play .ad-container,body.dih-play iframe[id^="aswift"],body.dih-play iframe[id^="google_ads_iframe"],body.dih-play [id^="google_ads_iframe"],body.dih-play #google-anno-sa,body.dih-play .google-auto-placed{display:none!important}'
    ].join('\n');
    document.head.appendChild(css);
  }

  /* ------------------------------------------------------- 1. wormhole */
  function motionEnabled() {
    if (reduced) return false;
    return store(MOTION_KEY) !== '1';
  }

  function wormhole(href) {
    var veil = document.createElement('div');
    veil.className = 'dih-wormhole';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);
    requestAnimationFrame(function () { veil.classList.add('is-on'); });
    setTimeout(function () { location.href = href; }, 190);
  }

  function wireTransitions() {
    if (!motionEnabled()) return;
    document.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var link = event.target.closest('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
      var url;
      try { url = new URL(href, location.href); } catch (e) { return; }
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      if (url.pathname.indexOf('/community/') === 0 && url.hash) return;
      event.preventDefault();
      wormhole(url.pathname + url.search + url.hash);
    });
  }

  function wireMotionToggle() {
    /* Settings is rendered by hub-prefs; expose a small switch there and on
       /settings without coupling the two scripts. */
    var form = q('[data-hub-page-form]');
    if (!form || form.querySelector('[data-dih-motion-toggle]')) return;
    if (!form.children.length) return;
    var box = document.createElement('div');
    box.className = 'hub-step';
    box.innerHTML = '<div class="hub-step-head"><span class="hub-step-num">08</span><h3>Page transitions</h3></div>' +
      '<p class="hub-step-note">A short zoom between pages. Turn it off for instant navigation; reduced-motion settings always win.</p>' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:12.5px"><input type="checkbox" data-dih-motion-toggle> Use wormhole transitions</label>';
    var actions = form.querySelector('.hub-settings-actions');
    /* The actions row lives inside .hub-settings-form, not directly under the
       page form; inserting against the wrong parent throws and loses the box. */
    var host = actions ? actions.parentElement : form;
    host.insertBefore(box, actions || null);
    var input = box.querySelector('input');
    input.checked = store(MOTION_KEY) !== '1';
    on(input, 'change', function () { save(MOTION_KEY, input.checked ? '0' : '1'); });
    document.addEventListener('dih:langchange', function () {
      if (document.getElementById('hubSettings')) setTimeout(wireMotionToggle, 30);
    });
    /* hub-prefs replaces the form's innerHTML after this module boots; watch it
       so the toggle survives the rebuild instead of being erased. */
    if (window.MutationObserver) {
      var seen = false;
      new MutationObserver(function () {
        if (seen) return;
        seen = true;
        setTimeout(function () { seen = false; wireMotionToggle(); }, 30);
      }).observe(form, { childList: true });
    }
    setTimeout(wireMotionToggle, 600);
  }

  /* ----------------------------------------------------- 2. read more */
  var TYPING_MS = 12;

  function typeNode(node, done) {
    if (node.getAttribute('data-dih-typing') === '1') { done(); return; }
    var html = node.innerHTML;
    node.setAttribute('data-dih-typing', '1');
    node.setAttribute('data-dih-html', html);
    var text = node.textContent;
    if (!text) { done(); return; }
    var i = 0;
    node.textContent = '';
    node.classList.add('dih-typing');
    var timer = setInterval(function () {
      if (node.getAttribute('data-dih-cancel') === '1') {
        clearInterval(timer);
        node.classList.remove('dih-typing');
        return;
      }
      i = Math.min(text.length, i + 3);
      node.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(timer);
        node.innerHTML = html;
        node.classList.remove('dih-typing');
        node.removeAttribute('data-dih-typing');
        done();
      }
    }, TYPING_MS);
  }

  function collapseSection(heading, paras) {
    var hidden = paras.slice(3);
    if (!hidden.length) return;
    var wrap = document.createElement('div');
    wrap.className = 'dih-readmore-hidden';
    wrap.hidden = true;
    hidden[0].parentNode.insertBefore(wrap, hidden[0]);
    hidden.forEach(function (p) { wrap.appendChild(p); });

    var bar = document.createElement('div');
    bar.className = 'dih-readmore';
    bar.innerHTML = '<button type="button" aria-expanded="false">Read more</button><span class="dih-readmore-note">' + hidden.length + ' more paragraphs</span>';
    wrap.parentNode.insertBefore(bar, wrap);

    var button = bar.querySelector('button');
    var note = bar.querySelector('.dih-readmore-note');
    var queue = [];
    var running = false;

    function reveal() {
      wrap.hidden = false;
      bar.remove();
    }

    function finishNow() {
      running = false;
      qa('[data-dih-typing="1"]', wrap).forEach(function (n) {
        n.setAttribute('data-dih-cancel', '1');
        n.classList.remove('dih-typing');
        var html = n.getAttribute('data-dih-html');
        if (html != null) n.innerHTML = html;
        n.removeAttribute('data-dih-typing');
        n.removeAttribute('data-dih-cancel');
      });
      reveal();
    }

    on(button, 'click', function () {
      if (running) { finishNow(); return; }
      /* A typewriter is decoration; visitors who ask for less motion get the
         full section at once. */
      if (reduced) { finishNow(); return; }
      running = true;
      button.setAttribute('aria-expanded', 'true');
      button.disabled = false;
      button.textContent = 'Skip';
      note.textContent = 'Showing all…';
      wrap.hidden = false;
      queue = hidden.slice();
      (function next() {
        if (!running) return;
        var node = queue.shift();
        if (!node) { finishNow(); return; }
        typeNode(node, function () { if (running) setTimeout(next, 40); });
      })();
    });
  }

  function wireReadMore() {
    if (!/\/post\//.test(location.pathname) && !document.querySelector('.article')) return;
    var host = document.querySelector('article') || document.querySelector('.article');
    if (!host || host.getAttribute('data-dih-readmore') === '1') return;
    host.setAttribute('data-dih-readmore', '1');
    qa('h2', host).forEach(function (h2) {
      if (h2.closest('.dih-related') || h2.closest('.dih-readmore')) return;
      /* Translated copies live in hidden .lang-content wrappers; do not add
         controls to a language the reader cannot see. */
      var langWrap = h2.closest('.lang-content');
      if (langWrap && langWrap.getAttribute('lang') !== 'en') return;
      var paras = [];
      var node = h2.nextElementSibling;
      while (node && node.tagName !== 'H2' && node.tagName !== 'SECTION' && node.tagName !== 'ASIDE') {
        if (node.tagName === 'P' && !node.classList.contains('dih-readmore')) paras.push(node);
        node = node.nextElementSibling;
      }
      var words = paras.reduce(function (n, p) { return n + p.textContent.split(/\s+/).length; }, 0);
      if (paras.length >= 4 && words > 90) collapseSection(h2, paras);
    });
  }

  /* -------------------------------------------------- 3. related links */
  /* One curated map. Guide slugs are root pages; tool slugs are /software/<slug>.
     `why` is the sentence a reader sees, so a link never appears without a
     reason to click it. */
  var GUIDES = {
    digitalidentity: ['Digital identity', 'Passkeys, verification and who holds proof of you.'],
    datacenters: ['Data centres', 'The buildings behind every cloud request.'],
    humanoidrobots: ['Humanoid robots', 'Why legs, hands and balance are still hard.'],
    autonomousvehicles: ['Autonomous vehicles', 'Sensors, edge cases and the path to no driver.'],
    artificialintelligence: ['AI, in plain English', 'How models learn, where they fail and what they change.'],
    machinelearning: ['Machine learning', 'The three approaches behind recommendations, fraud checks and forecasts.'],
    cybersecurity: ['Cybersecurity basics', 'The habits that stop most account takeovers.'],
    zerotrustsecurity: ['Zero trust', 'Why “inside the network” stopped meaning safe.'],
    cloudcomputing: ['Cloud computing', 'Where your files actually live and who can read them.'],
    serverlesscomputing: ['Serverless', 'Running code without owning a server.'],
    quantumcomputing: ['Quantum computing', 'Qubits, error correction and the encryption deadline.'],
    blockchain: ['Blockchain', 'What a ledger proves, and what it does not.'],
    web3: ['Web3', 'Wallets, tokens and the ownership pitch.'],
    bigdata: ['Big data', 'How raw volume becomes a decision.'],
    apis: ['APIs', 'How one app talks to another.'],
    devops: ['DevOps', 'Shipping without breaking things.'],
    opensource: ['Open source', 'Who maintains the software everything runs on.'],
    robotics: ['Robotics', 'Sense, plan, act — and where autonomy struggles.'],
    internetofthings: ['The Internet of Things', 'Cheap sensors, big conveniences, real privacy questions.'],
    edgecomputing: ['Edge computing', 'Why processing moves closer to the device.'],
    digitaltwins: ['Digital twins', 'A working copy of a physical thing.'],
    augmentedreality: ['Augmented reality', 'What AR is good for, beyond filters.'],
    virtualreality: ['Virtual reality', 'What a headset changes, and what it does not.'],
    semiconductors: ['Semiconductors', 'The chips inside everything and why they are scarce.'],
    '5gnetworks': ['5G networks', 'Latency, spectrum and what your phone can actually do.'],
    spacetechnology: ['Space technology', 'Cheap launches, satellites and the new orbit economy.'],
    drones: ['Drones', 'Flight, cameras, rules and the useful jobs.'],
    wearabletechnology: ['Wearables', 'Sensors on the body and what the data is worth.'],
    smartcities: ['Smart cities', 'Sensors, streets and who owns the data.'],
    greentechnology: ['Green technology', 'The engineering behind cleaner power.'],
    biotechnology: ['Biotechnology', 'Reading and editing the code of life.'],
    nanotechnology: ['Nanotechnology', 'Engineering at a scale where surfaces change behaviour.'],
    '3dprinting': ['3D printing', 'From a model to a physical part.'],
    neuromorphiccomputing: ['Neuromorphic computing', 'Chips that borrow the brain’s wiring.']
  };

  var TOOL_GUIDES = {
    'password': ['cybersecurity', 'zerotrustsecurity'], 'password-generator': ['cybersecurity', 'zerotrustsecurity'],
    'tool-password-generator': ['cybersecurity', 'zerotrustsecurity'],
    'layershop': ['augmentedreality', 'digitaltwins'], 'image-compressor': ['digitalidentity', 'cloudcomputing'],
    'image-converter': ['digitalidentity', 'cloudcomputing'], 'webp-to-png': ['digitalidentity', 'cloudcomputing'],
    'pixel-studio': ['virtualreality', 'augmentedreality'], 'animate-studio': ['virtualreality', 'digitaltwins'],
    'gradient-studio': ['augmentedreality', 'digitaltwins'], 'color-picker': ['augmentedreality', 'digitaltwins'],
    'palette-studio': ['augmentedreality', 'digitaltwins'], 'font-maker': ['opensource', 'augmentedreality'],
    'icon-forge': ['opensource', 'augmentedreality'], 'ascii-art': ['opensource', 'artificialintelligence'],
    'spectrogram-studio': ['artificialintelligence', 'virtualreality'], 'synth-lab': ['artificialintelligence', 'virtualreality'],
    'drum-machine': ['artificialintelligence', 'virtualreality'], 'midi-sequencer': ['artificialintelligence', 'virtualreality'],
    'chord-finder': ['artificialintelligence', 'machinelearning'], 'tuner': ['artificialintelligence', 'virtualreality'],
    'json': ['apis', 'devops'], 'tool-json-formatter': ['apis', 'devops'], 'markdown': ['opensource', 'apis'],
    'tool-markdown-editor': ['opensource', 'apis'], 'html-coder': ['apis', 'opensource'],
    'infohubgpt': ['artificialintelligence', 'machinelearning'], 'marketing-assistant': ['artificialintelligence', 'bigdata'],
    'writing-prompts': ['artificialintelligence', 'machinelearning'], 'word-counter': ['opensource', 'apis'],
    'invoice': ['cloudcomputing', 'digitaltwins'], 'seikyusho': ['cloudcomputing', 'digitaltwins'],
    'expense-tracker': ['bigdata', 'cloudcomputing'], 'tool-expense-tracker': ['bigdata', 'cloudcomputing'],
    'loan': ['bigdata', 'blockchain'], 'save-money-assistant': ['bigdata', 'blockchain'], 'savesmart': ['bigdata', 'blockchain'],
    'calculator': ['bigdata', 'quantumcomputing'], 'converter': ['bigdata', '5gnetworks'],
    'tool-unit-converter': ['bigdata', '5gnetworks'], 'qr-code-generator': ['5gnetworks', 'digitaltwins'],
    'tool-qr-generator': ['5gnetworks', 'digitaltwins'], 'screen-recorder': ['virtualreality', 'augmentedreality'],
    'scrapbook': ['digitaltwins', 'augmentedreality'], 'buildengine': ['digitaltwins', 'virtualreality'],
    'business-card': ['digitaltwins', 'augmentedreality'], 'resume': ['cloudcomputing', 'digitalidentity'],
    'rirekisho': ['cloudcomputing', 'digitalidentity'], 'kakutei': ['bigdata', 'cloudcomputing'],
    'furusato': ['bigdata', 'cloudcomputing'], 'tedori': ['bigdata', 'cloudcomputing'], 'tabikumi': ['5gnetworks', 'cloudcomputing'],
    'pdf-toolbox': ['cloudcomputing', 'opensource'], 'calendar': ['cloudcomputing', 'bigdata'],
    'tool-calendar': ['cloudcomputing', 'bigdata'], 'pomodoro': ['cloudcomputing', 'machinelearning'],
    'tool-pomodoro': ['cloudcomputing', 'machinelearning'], 'tool-task-manager': ['cloudcomputing', 'machinelearning'],
    'todo': ['cloudcomputing', 'machinelearning'], 'quick-notes': ['cloudcomputing', 'digitaltwins'],
    'tool-quick-notes': ['cloudcomputing', 'digitaltwins'], 'typing-test': ['machinelearning', 'artificialintelligence'],
    'travel-planner': ['5gnetworks', 'smartcities'], 'cookinstep': ['bigdata', 'internetofthings'],
    'graphic-design': ['augmentedreality', 'digitaltwins'], 'mockup': ['augmentedreality', 'digitaltwins'],
    'aspect-ratio': ['augmentedreality', 'virtualreality'],
    'marketlens': ['bigdata', 'blockchain'], 'seo-preview': ['apis', 'bigdata'],
    'task-timer': ['cloudcomputing', 'machinelearning'], 'taskygpt': ['artificialintelligence', 'machinelearning'],
    'text-to-speech': ['artificialintelligence', 'wearabletechnology'], 'timezone': ['5gnetworks', 'cloudcomputing'],
    'kayakmeocean': ['5gnetworks', 'spacetechnology']
  };

  /* Practical siblings: a converter should point at other file tools, not at a
     password generator. Keys are the tool slugs used by TOOL_GUIDES. */
  var TOOL_GROUPS = {
    image: ['layershop', 'image-compressor', 'image-converter', 'webp-to-png', 'pixel-studio', 'animate-studio', 'gradient-studio', 'color-picker', 'palette-studio', 'font-maker', 'icon-forge', 'ascii-art', 'mockup', 'aspect-ratio', 'graphic-design'],
    audio: ['spectrogram-studio', 'synth-lab', 'drum-machine', 'midi-sequencer', 'chord-finder', 'tuner', 'text-to-speech', 'screen-recorder'],
    words: ['infohubgpt', 'marketing-assistant', 'writing-prompts', 'word-counter', 'markdown', 'tool-markdown-editor', 'seo-preview', 'taskygpt'],
    money: ['invoice', 'seikyusho', 'expense-tracker', 'tool-expense-tracker', 'loan', 'save-money-assistant', 'savesmart', 'kakutei', 'furusato', 'tedori', 'marketlens'],
    time: ['calendar', 'tool-calendar', 'pomodoro', 'tool-pomodoro', 'task-timer', 'todo', 'tool-task-manager', 'timezone'],
    files: ['pdf-toolbox', 'json', 'tool-json-formatter', 'html-coder', 'qr-code-generator', 'tool-qr-generator', 'business-card', 'resume', 'rirekisho'],
    play: ['typing-test', 'scrapbook', 'buildengine', 'kayakmeocean']
  };
  Object.keys(TOOL_GROUPS).forEach(function (kind) {
    var slugs = TOOL_GROUPS[kind];
    slugs.forEach(function (slug) { TOOL_GROUPS[slug] = slugs; });
  });

  function titleFrom(slug) {
    var map = {
      'password': 'Password Generator', 'layershop': 'LayerShop photo editor', 'image-compressor': 'Image Compressor',
      'image-converter': 'Image Converter', 'palette-studio': 'Palette Studio', 'tuner': 'Instrument Tuner',
      'writing-prompts': 'Writing Prompts', 'marketing-assistant': 'Marketing Assistant', 'infohubgpt': 'InfoHub GPT',
      'spectrogram-studio': 'Spectrogram Studio', 'synth-lab': 'Synth Lab', 'drum-machine': 'Drum Machine',
      'midi-sequencer': 'MIDI Sequencer', 'chord-finder': 'Chord Finder', 'json': 'JSON Formatter',
      'markdown': 'Markdown Editor', 'html-coder': 'HTML Coder', 'qr-code-generator': 'QR Code Generator',
      'screen-recorder': 'Screen Recorder', 'scrapbook': 'Scrapbook', 'buildengine': 'Build Engine',
      'business-card': 'Business Card', 'resume': 'Résumé Builder', 'invoice': 'Invoice Maker',
      'expense-tracker': 'Expense Tracker', 'loan': 'Loan Calculator', 'calculator': 'Calculator',
      'converter': 'Unit Converter', 'pdf-toolbox': 'PDF Toolbox', 'calendar': 'Calendar',
      'pomodoro': 'Pomodoro Timer', 'todo': 'To-do List', 'typing-test': 'Typing Test',
      'travel-planner': 'Travel Planner', 'color-picker': 'Colour Picker', 'gradient-studio': 'Gradient Studio',
      'font-maker': 'Font Maker', 'icon-forge': 'Icon Forge', 'pixel-studio': 'Pixel Studio',
      'animate-studio': 'Animation Studio', 'word-counter': 'Word Counter', 'graphic-design': 'Graphic Design',
      'marketlens': 'Market Lens', 'seo-preview': 'SEO Preview', 'task-timer': 'Task Timer',
      'taskygpt': 'TaskyGPT', 'text-to-speech': 'Text to Speech', 'timezone': 'Timezone Converter',
      'kayakmeocean': 'Kayak Me Ocean'
    };
    if (map[slug]) return map[slug];
    return slug.replace(/^tool-/, '').replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function toolPath(slug) {
    return /^tool-/.test(slug) ? '/' + slug : '/software/' + slug;
  }

  function currentSlug() {
    var path = location.pathname.replace(/\/+$/, '').replace(/\.html$/, '');
    if (path.indexOf('/software/') === 0) return { kind: 'tool', slug: path.slice('/software/'.length) };
    if (/^\/tool-/.test(path)) return { kind: 'tool', slug: path.slice(1) };
    var root = path.slice(1);
    if (GUIDES[root]) return { kind: 'guide', slug: root };
    return null;
  }

  function relatedBlock(html, label) {
    var wrap = document.createElement('section');
    wrap.className = 'dih-related';
    wrap.setAttribute('data-dih-related', '1');
    wrap.setAttribute('aria-label', label);
    wrap.innerHTML = html;
    return wrap;
  }

  function renderRelated() {
    var here = currentSlug();
    if (!here) return;
    if (document.querySelector('[data-dih-related]')) return;
    var links = [];
    var heading = '';
    var kicker = '';

    if (here.kind === 'tool') {
      var guides = TOOL_GUIDES[here.slug] || ['artificialintelligence', 'cloudcomputing'];
      guides = guides.filter(function (s) { return GUIDES[s]; });
      if (!guides.length) guides = ['artificialintelligence', 'cloudcomputing'];
      heading = 'The thinking behind this tool';
      kicker = 'Tool → guide';
      links = guides.map(function (s) {
        return '<a class="dih-related-link" href="/' + s + '"><em>Guide</em><b>' + GUIDES[s][0] + '</b><span>' + GUIDES[s][1] + '</span></a>';
      });
      var group = TOOL_GROUPS[here.slug] || (TOOL_GROUPS[here.slug.replace(/^tool-/, '')] || null);
      var siblings = (group || []).filter(function (s) { return s !== here.slug && TOOL_GUIDES[s]; });
      if (siblings.length < 2) {
        Object.keys(TOOL_GUIDES).forEach(function (s) {
          if (siblings.indexOf(s) < 0 && s !== here.slug) siblings.push(s);
        });
      }
      siblings = siblings.slice(0, 2);
      siblings.forEach(function (s) {
        links.push('<a class="dih-related-link" href="' + toolPath(s) + '"><em>Tool</em><b>' + titleFrom(s) + '</b><span>Another free browser tool, no account needed.</span></a>');
      });
    } else {
      heading = 'Tools that put this guide to work';
      kicker = 'Guide → tool';
      var picks = Object.keys(TOOL_GUIDES).filter(function (s) {
        return TOOL_GUIDES[s].indexOf(here.slug) > -1;
      }).slice(0, 4);
      if (picks.length < 2) {
        picks = picks.concat(['calculator', 'invoice', 'image-compressor', 'quick-notes']).slice(0, 4);
      }
      links = picks.map(function (s) {
        return '<a class="dih-related-link" href="' + toolPath(s) + '"><em>Tool</em><b>' + titleFrom(s) + '</b><span>Open it in a tab — your files stay on this device.</span></a>';
      });
      var elsewhere = Object.keys(GUIDES).filter(function (s) { return s !== here.slug; }).slice(0, 2);
      elsewhere.forEach(function (s) {
        links.push('<a class="dih-related-link" href="/' + s + '"><em>Guide</em><b>' + GUIDES[s][0] + '</b><span>' + GUIDES[s][1] + '</span></a>');
      });
    }

    var seenLinks = {};
    links = links.filter(function (html) {
      var match = /href="([^"]+)"/.exec(html);
      var title = /<b>([\s\S]*?)<\/b>/.exec(html);
      var key = title ? title[1].replace(/<[^>]+>/g, '').toLowerCase() : (match ? match[1] : html);
      if (seenLinks[key]) return false;
      seenLinks[key] = true;
      return true;
    });
    var all = here.kind === 'tool'
      ? '<a class="dih-related-all" href="/software#tools">All free tools →</a>'
      : '<a class="dih-related-all" href="/techtopics">All 35 guides →</a>';
    var block = relatedBlock(
      '<div class="dih-related-head"><div><span class="dih-related-kicker">' + kicker + '</span><h2>' + heading + '</h2></div>' + all + '</div>' +
      '<div class="dih-related-grid">' + links.join('') + '</div>',
      heading
    );
    var footer = document.querySelector('footer.dih-footer') || document.querySelector('footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(block, footer);
    else document.body.appendChild(block);
  }

  /* ----------------------------------------------------------- 4. ads */
  function adUnit() {
    var box = document.createElement('aside');
    box.className = 'dih-ad-reserve';
    box.setAttribute('aria-label', 'Advertisement');
    box.innerHTML = '<span class="dih-ad-label">Advertisement</span>' +
      '<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-5443646750699471" data-ad-slot="8451723433" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    return box;
  }

  function pushAd(box) {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* blocked: reserved box stays quiet */ }
  }

  function wireAds() {
    if (!document.querySelector('script[src*="adsbygoogle.js"]')) return;
    if (document.body.getAttribute('data-page') === 'games') return;
    if (/\/(community|games|settings|terminal)(\/|$)/.test(location.pathname)) return;
    var article = document.querySelector('article');
    var isLong = article || /\/(post|software)\//.test(location.pathname) || document.body.getAttribute('data-page') === 'post';
    if (!isLong) return;
    var existing = qa('ins.adsbygoogle');
    if (existing.length >= 3) return;
    var host = article || document.querySelector('main') || document.body;
    var heads = qa('h2', host);
    if (heads.length >= 2 && !document.querySelector('.dih-ad-reserve')) {
      var mid = adUnit();
      var anchor = heads[1];
      if (anchor.parentNode) anchor.parentNode.insertBefore(mid, anchor);
      pushAd(mid);
    }
    if (qa('ins.adsbygoogle').length < 2) {
      var tail = adUnit();
      var footer = document.querySelector('footer.dih-footer') || document.querySelector('footer');
      if (footer && footer.parentNode) footer.parentNode.insertBefore(tail, footer);
      else document.body.appendChild(tail);
      pushAd(tail);
    }
  }

  /* ------------------------------------------ full-viewport games / studio */
  function wireGameStage() {
    if (document.body.getAttribute('data-page') !== 'games') return;
    var mount = document.getElementById('game');
    var main = document.querySelector('main.hub-app');
    if (!mount || !main || document.body.classList.contains('dih-play')) return;
    if (mount.closest('[data-arcade]') === null) return;

    document.body.classList.add('dih-play');
    var title = (main.querySelector('h1') || {}).textContent || 'Game';
    var bar = document.createElement('div');
    bar.className = 'dih-stage-bar';
    bar.innerHTML = '<a href="/games">← Arcade</a><b>' + title.trim() + '</b>' +
      '<button type="button" class="dih-stage-help">How to play</button>';

    var sheet = document.createElement('div');
    sheet.className = 'dih-stage-sheet';
    sheet.hidden = true;
    sheet.innerHTML = '<div class="dih-stage-sheet-inner" role="dialog" aria-modal="true" aria-label="How to play ' + title.trim() + '">' +
      '<div class="dih-stage-sheet-head"><strong>' + title.trim() + '</strong><button type="button" class="dih-stage-sheet-close" aria-label="Close">✕</button></div><div class="dih-stage-sheet-body"></div></div>';

    var body = sheet.querySelector('.dih-stage-sheet-body');
    [main.querySelector('.hub-app-head'), main.querySelector('.hub-grid'),
     main.querySelector('[aria-labelledby="faqTitle"]'), main.querySelector('.hub-note'),
     main.querySelector('.dih-ad-slot'), main.querySelector('.hub-ad')].forEach(function (node) {
      if (node) body.appendChild(node);
    });

    main.insertBefore(bar, main.firstChild);
    document.body.appendChild(sheet);
    function close() { sheet.hidden = true; }
    on(bar.querySelector('.dih-stage-help'), 'click', function () { sheet.hidden = false; });
    on(sheet.querySelector('.dih-stage-sheet-close'), 'click', close);
    on(sheet, 'click', function (e) { if (e.target === sheet) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) close(); });
  }

  /* Neon Horizon is a single full-screen canvas with its own HUD; it only
     needs the site header removed and a way back. */
  function wireBareGameStage() {
    if (document.body.getAttribute('data-page') !== 'games') return;
    if (document.body.classList.contains('dih-play')) return;
    if (!document.getElementById('game-canvas')) return;
    if (document.querySelector('main')) return;
    document.body.classList.add('dih-play', 'dih-play--bare');
    var bar = document.createElement('div');
    bar.className = 'dih-stage-bar';
    bar.innerHTML = '<a href="/games">← Arcade</a><b>Neon Horizon</b>';
    document.body.appendChild(bar);
  }

  /* Some cabinets (Block Defender, Perfect Pour) use their own full-height
     shell rather than the shared arcade mount. Give them the same exit bar and
     let their existing layout take the viewport. */
  function wireAltGameStage() {
    if (document.body.getAttribute('data-page') !== 'games') return;
    if (document.body.classList.contains('dih-play')) return;
    var app = document.getElementById('app');
    var shell = document.getElementById('game-shell');
    var root = app || shell;
    if (!root) return;
    document.body.classList.add('dih-play', 'dih-play--alt');
    if (shell) document.body.classList.add('dih-play--pour');
    var title = (document.querySelector('.title, .game-logo, .brand-badge span:last-child') || {}).textContent || document.title.split('—')[0];
    var bar = document.createElement('div');
    bar.className = 'dih-stage-bar';
    bar.innerHTML = '<a href="/games">← Arcade</a><b>' + title.trim() + '</b>' +
      '<button type="button" class="dih-stage-help" hidden>How to play</button>';
    document.body.appendChild(bar);
  }

  /* Every software page becomes an edge-to-edge workspace: its own header,
     footer, intro card and ads leave, a fixed exit bar arrives, and the tool
     content scrolls inside the remaining viewport. Spectrogram keeps its own
     richer stage. */
  function wireToolStage() {
    if (!/^\/software\//.test(location.pathname)) return;
    if (/\/software\/spectrogram-studio(?:\.html)?$/.test(location.pathname)) return;
    if (document.body.classList.contains('dih-tool-full')) return;
    var main = document.querySelector('main.st') || document.querySelector('.shell main') || document.querySelector('main');
    var titleEl = document.querySelector('.st-head h1, .tool-header h1, main h1, h1');
    var title = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : document.title.split('—')[0].trim();
    document.body.classList.add('dih-tool-full');
    /* Auto ads and page styles both stamp inline !important heights; take the
       viewport and the padding back on the elements themselves. */
    document.body.style.setProperty('padding-top', 'calc(52px + env(safe-area-inset-top))', 'important');
    document.body.style.setProperty('height', '100dvh', 'important');
    document.body.style.setProperty('overflow', 'hidden', 'important');
    if (main) {
      main.style.setProperty('height', 'calc(100dvh - 52px - env(safe-area-inset-top))', 'important');
      main.style.setProperty('overflow', 'auto', 'important');
      main.style.setProperty('width', '100%', 'important');
      main.style.setProperty('max-width', 'none', 'important');
      main.style.setProperty('margin', '0', 'important');
    }
    var bar = document.createElement('div');
    bar.className = 'dih-tool-bar';
    bar.innerHTML = '<a href="/software">← Software</a><b>' + title + '</b><span>Full page</span>';
    document.body.appendChild(bar);
    if (!main) return;
    var first = main.querySelector('.st-panel');
    if (first && !first.getAttribute('tabindex')) first.setAttribute('tabindex', '-1');
  }

  function wireStudio() {
    if (!/\/software\/spectrogram-studio(?:\.html)?$/.test(location.pathname)) return;
    if (document.body.classList.contains('dih-studio-full')) return;
    var main = document.querySelector('main.st');
    if (!main) return;
    document.body.classList.add('dih-studio-full');
    /* Auto ads can stamp height:auto !important on the main element; take the
       viewport back so the editor, not an ad, owns the first screen. */
    main.style.setProperty('height', 'calc(100dvh - env(safe-area-inset-top))', 'important');
    main.style.setProperty('overflow', 'hidden', 'important');
    main.style.setProperty('width', '100%', 'important');
    main.style.setProperty('max-width', 'none', 'important');
    main.style.setProperty('margin', '0', 'important');
    var bar = document.createElement('div');
    bar.className = 'dih-studio-bar';
    bar.innerHTML = '<a href="/software">← Software</a><span>Spectrogram Music Maker · full page</span>';
    main.insertBefore(bar, main.firstChild);
  }

  function boot() {
    injectStyle();
    if (/\/(settings|terminal)(\/|$)/.test(location.pathname)) document.body.classList.add('dih-no-ads');
    /* Google injects the offerwall/vignette after load; CSS alone can lose to
       their later !important rules, so take the nodes out of the document. */
    function clearMonetisationPrompts() {
      document.querySelectorAll('.fc-message-root,.fc-monetization-dialog-container,#google_vignette').forEach(function (n) { n.remove(); });
    }
    clearMonetisationPrompts();
    if (window.MutationObserver) new MutationObserver(clearMonetisationPrompts).observe(document.body, { childList: true, subtree: true });
    setTimeout(clearMonetisationPrompts, 1200);
    setTimeout(clearMonetisationPrompts, 4000);
    /* A blocked script never sets data-ad-status, so give real fills a few
       seconds and then collapse the labelled empty box. */
    setTimeout(function () {
      document.querySelectorAll('.ad-box-inline,.dih-ad-slot,.dih-ad-reserve,.hub-ad,.comm-ad').forEach(function (box) {
        var ins = box.querySelector('ins.adsbygoogle');
        if (!ins) return;
        if (!ins.getAttribute('data-ad-status') && !ins.querySelector('iframe')) box.classList.add('is-ad-empty');
      });
    }, 4000);
    wireTransitions();
    wireReadMore();
    renderRelated();
    wireAds();
    wireGameStage();
    wireAltGameStage();
    wireBareGameStage();
    wireStudio();
    wireToolStage();
    wireMotionToggle();
    /* hub-prefs renders the settings form asynchronously; retry briefly so the
       toggle is inserted after that render rather than before it. */
    var tries = 0;
    var motionTimer = setInterval(function () {
      if (document.querySelector('[data-dih-motion-toggle]') || ++tries > 12) {
        clearInterval(motionTimer);
        return;
      }
      wireMotionToggle();
    }, 300);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.DIH_PLATFORM = {
    related: renderRelated,
    motion: { on: motionEnabled, set: function (on) { save(MOTION_KEY, on ? '0' : '1'); }, key: MOTION_KEY }
  };
})();
