(() => {
  const vw = window.innerWidth;
  const rect = (el) => el.getBoundingClientRect();
  const vis = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
  };
  const ov = (a, b) => {
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return x > 2 && y > 2 ? x * y : 0;
  };
  const out = { overflow: 0, offenders: [], overlaps: [], nav: {}, hud: [], header: null };

  out.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (out.overflow > 1) {
    for (const el of document.querySelectorAll('body *')) {
      if (out.offenders.length > 4) break;
      if (!vis(el) || el.closest('.dih-imnav-panel')) continue;
      const r = rect(el);
      if (r.right > vw + 1 && r.left < vw) {
        out.offenders.push(el.tagName.toLowerCase() + '.' + String(el.className).slice(0, 34));
      }
    }
  }

  const header = document.querySelector('.dih-header, .dih-imnav, .dg-top');
  if (!header) {
    out.nav.missing = true;
    return out;
  }
  const hr = rect(header);
  out.header = { cls: header.className, top: Math.round(hr.top), bottom: Math.round(hr.bottom), h: Math.round(hr.height) };

  const items = [];
  const add = (sel, name) => { const el = header.querySelector(sel); if (el && vis(el)) items.push([name, el]); };
  add('.dih-brand, .dih-imnav-brand, .dg-brand', 'brand');
  add('.dih-nav, .dih-imnav-links', 'nav');
  add('.dih-actions, .dih-imnav-actions, .dg-tools', 'actions');
  add('.dg-clock', 'clock');
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (ov(rect(items[i][1]), rect(items[j][1])) > 24) out.overlaps.push(items[i][0] + '×' + items[j][0]);
    }
  }

  const nav = header.querySelector('.dih-nav, .dih-imnav-links');
  const burger = header.querySelector('.dih-burger, .dih-imnav-burger');
  const trig = header.querySelector('[data-imnav-open]');
  const navShown = nav && vis(nav);
  out.nav = {
    links: nav ? nav.querySelectorAll('a').length : 0,
    navShown: !!navShown,
    burger: !!(burger && vis(burger)),
    trigger: !!(trig && vis(trig)),
    clipped: nav && navShown ? nav.scrollWidth - nav.clientWidth : 0
  };
  if (!navShown && !out.nav.burger && !out.nav.trigger) out.nav.noWayIn = true;
  const brand = header.querySelector('.dih-brand, .dih-imnav-brand, .dg-brand');
  if (brand && vis(brand)) {
    const br = rect(brand);
    if (br.right > hr.right + 1 || br.left < hr.left - 1) out.nav.brandClip = true;
  }
  const act = header.querySelector('.dih-actions, .dih-imnav-actions, .dg-tools');
  if (act && vis(act) && rect(act).right > hr.right + 1) out.nav.actClip = true;
  if (act && vis(act) && rect(act).right > vw + 1) out.nav.actOffscreen = true;

  const imnav = document.querySelector('.dih-imnav');
  if (imnav) {
    const nr = rect(imnav);
    const huds = document.querySelectorAll('.hud-top, #hud-container, #hud-root > :first-child, #ui-root > :first-child, header.fixed, .hud-header');
    for (const h of huds) {
      if (!vis(h) || h.closest('.dih-imnav')) continue;
      const r = rect(h);
      if (r.top > nr.top && r.top < nr.bottom - 1) out.hud.push('tucked:' + String(h.id || h.className).slice(0, 24) + '@' + Math.round(r.top));
      else if (ov(r, nr) > 24) out.hud.push('overlap:' + String(h.id || h.className).slice(0, 24));
    }
  }
  return out;
})()
