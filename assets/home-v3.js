/* Digital Infohub — homepage motion + the daily-three card.
   Small, dependency-free, and silent on pages that are not the homepage. */
(function () {
  'use strict';
  var content = document.querySelector('.home-content');
  if (!content) return;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ scroll zoom */
  if (!reduced && 'IntersectionObserver' in window) {
    var sections = content.querySelectorAll(':scope > section, :scope > .hub-split');
    if (sections.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });

      Array.prototype.forEach.call(sections, function (section) {
        /* Never hide a section that is still empty (the daily insight fills in later). */
        if (!section.offsetHeight) return;
        section.classList.add('zoom');
        io.observe(section);
      });
    }
  }

  /* -------------------------------------------------------- today's three */
  var PICKS = {
    tool: [
      ['/software/invoice', '💵', 'Invoice generator', 'A clean invoice and PDF in a minute'],
      ['/software/tedori', '🇯🇵', '手取り計算', 'Take-home pay from your salary'],
      ['/software/loan', '🏦', 'Loan calculator', 'Monthly payment and the full schedule'],
      ['/software/timezone', '🌍', 'Meeting planner', 'Find an hour that works everywhere'],
      ['/software/password', '🔑', 'Password generator', 'Strong passwords, made locally'],
      ['/software/converter', '⚖️', 'Unit converter', 'Length, weight, temperature — one screen']
    ],
    guide: [
      ['/artificialintelligence', '🤖', 'Artificial intelligence', 'What models learn, and where people still check'],
      ['/cybersecurity', '🛡️', 'Cybersecurity', 'The real account-takeover path'],
      ['/quantumcomputing', '⚛️', 'Quantum computing', 'Qubits and honest timelines'],
      ['/cloudcomputing', '☁️', 'Cloud computing', 'Rent compute, own the data'],
      ['/semiconductors', '🔌', 'Semiconductors', 'Why capacity became strategic'],
      ['/digitalidentity', '🪪', 'Digital identity', 'Proof without a password']
    ],
    play: [
      ['/games/block-defender', '🧱', 'Block Defender', 'Five sectors of neon blocks'],
      ['/games/neon-horizon', '🏎️', 'Neon Horizon', 'A synthwave highway racer'],
      ['/games/perfect-pour', '☕', 'Perfect Pour', 'Stop inside the green band'],
      ['/games/2048', '🔢', '2048', 'Merge tiles, chase the number'],
      ['/games/reaction', '⚡', 'Reaction test', 'Measure your best five'],
      ['/vrexperiences/artify-space', '🖼️', 'Artify Space', 'A walk-in gallery of fourteen works']
    ]
  };

  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function buildCard() {
    var now = new Date();
    var day = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    var rows = [
      PICKS.tool[day % PICKS.tool.length],
      PICKS.guide[(day + 2) % PICKS.guide.length],
      PICKS.play[(day + 4) % PICKS.play.length]
    ];
    var dateLabel = '';
    try {
      dateLabel = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(now);
    } catch (e) {
      dateLabel = now.toDateString().slice(4, 10);
    }

    var card = document.createElement('aside');
    card.className = 'hd-pick';
    card.id = 'hdPick';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', "Today's three");
    card.innerHTML =
      '<button type="button" class="hd-pick-x" aria-label="Close">✕</button>' +
      '<p class="hd-pick-kicker">Today’s three · ' + esc(dateLabel) + '</p>' +
      '<h3>One tool, one guide, one game.</h3>' +
      '<p class="hd-pick-sub">Picked fresh each day. Ten seconds, no signup.</p>' +
      '<div class="hd-pick-list">' + rows.map(function (row) {
        return '<a href="' + esc(row[0]) + '"><i aria-hidden="true">' + row[1] + '</i>' +
          '<span><strong>' + esc(row[2]) + '</strong><small>' + esc(row[3]) + '</small></span></a>';
      }).join('') + '</div>' +
      '<a class="hd-pick-mail" href="/subscribe">Get this by email →</a>';
    return card;
  }

  function maybeShow() {
    if (window.innerWidth < 721) return true;
    if (document.body.classList.contains('chatting')) return true;
    try {
      if (sessionStorage.getItem('dih_pick_seen') === '1') return true;
      sessionStorage.setItem('dih_pick_seen', '1');
    } catch (e) {}

    var card = buildCard();
    document.body.appendChild(card);
    requestAnimationFrame(function () { card.classList.add('is-in'); });

    function close() {
      card.classList.remove('is-in');
      setTimeout(function () { card.remove(); }, 450);
    }
    card.querySelector('.hd-pick-x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    return true;
  }

  var shown = false;
  function showOnce() {
    if (shown) return;
    shown = maybeShow();
  }
  setTimeout(showOnce, 12000);
  window.addEventListener('scroll', function () {
    if (shown) return;
    var depth = (window.scrollY + window.innerHeight) / document.body.scrollHeight;
    if (depth > 0.42) showOnce();
  }, { passive: true });
})();
