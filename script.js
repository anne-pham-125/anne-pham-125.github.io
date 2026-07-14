/* ============================================================
   ATTENTION MAP CANVAS
   Grid of blue rounded cells whose opacity follows a Gaussian
   envelope × sine-wave modulation — a direct visual reference
   to the sine-Gordon lattice energy localization research.
   Mouse proximity adds a local brightness boost.
   Respects prefers-reduced-motion: one static frame only.
   ============================================================ */
(function () {
  var canvas = document.getElementById('attention-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CELL = 20, GAP = 4, STRIDE = 24, RADIUS = 4;
  var dpr = window.devicePixelRatio || 1;
  var cols, rows, weights;
  var mouseX = -9999, mouseY = -9999;
  var animId;

  function resize() {
    var hero = document.getElementById('hero');
    var w = hero.offsetWidth;
    var h = hero.offsetHeight;
    canvas.width  = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width  = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / STRIDE) + 2;
    rows = Math.ceil(h / STRIDE) + 2;
    buildWeights();
  }

  function buildWeights() {
    /* Localization center sits to the right of mid-screen so it doesn't
       compete with the left-aligned hero text. */
    var cCol = cols * 0.70;
    var cRow = rows * 0.44;
    weights = [];
    for (var r = 0; r < rows; r++) {
      weights[r] = [];
      for (var c = 0; c < cols; c++) {
        var dr = (r - cRow) / rows;
        var dc = (c - cCol) / cols;
        var d2 = dr * dr + dc * dc;
        /* Gaussian localization (the "energy localization" pattern) */
        var gauss = Math.exp(-d2 * 8.5);
        /* Sine × cosine modulation references the sine-Gordon lattice */
        var wave  = 0.5 + 0.5 * Math.sin(r * 0.58) * Math.cos(c * 0.46);
        weights[r][c] = gauss * 0.74 + wave * 0.07 + 0.025;
      }
    }
  }

  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y,     x + w, y + r,     r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x,     y + h, x,     y + h - r, r);
    ctx.lineTo(x,     y + r);
    ctx.arcTo(x,     y,     x + r, y,          r);
    ctx.closePath();
  }

  function draw() {
    var hero = document.getElementById('hero');
    var W = hero.offsetWidth;
    var H = hero.offsetHeight;
    ctx.clearRect(0, 0, W, H);

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var w = weights[r][c];

        if (!reduced) {
          /* Mouse influence: cells within ~25% of viewport width light up */
          var cx = c * STRIDE + CELL / 2;
          var cy = r * STRIDE + CELL / 2;
          var dx = (cx - mouseX) / (W * 0.22);
          var dy = (cy - mouseY) / (H * 0.22);
          w = Math.min(1, w + 0.42 * Math.exp(-(dx * dx + dy * dy) * 4.5));
        }

        var alpha = Math.pow(Math.max(0, Math.min(1, w)), 1.35) * 0.88;
        ctx.fillStyle = 'rgba(59,143,217,' + alpha.toFixed(3) + ')';
        rrect(c * STRIDE, r * STRIDE, CELL, CELL, RADIUS);
        ctx.fill();
      }
    }

    if (!reduced) {
      animId = requestAnimationFrame(draw);
    }
  }

  function start() {
    cancelAnimationFrame(animId);
    resize();
    /* draw() schedules its own next frame when !reduced */
    animId = requestAnimationFrame(draw);
  }

  var hero = document.getElementById('hero');
  if (hero && !reduced) {
    hero.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });
    hero.addEventListener('mouseleave', function () {
      mouseX = -9999; mouseY = -9999;
    });
    hero.addEventListener('touchmove', function (e) {
      var rect = canvas.getBoundingClientRect();
      mouseX = e.touches[0].clientX - rect.left;
      mouseY = e.touches[0].clientY - rect.top;
    }, { passive: true });
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(start, 150);
  });

  start();
})();


/* ============================================================
   NAVIGATION — scroll state + mobile toggle
   ============================================================ */
(function () {
  var nav    = document.getElementById('nav');
  var toggle = document.getElementById('nav-toggle');
  var links  = document.getElementById('nav-links');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }, { passive: true });

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    /* Close on outside click */
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target)) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();


/* ============================================================
   EXPERIENCE TABS
   ============================================================ */
(function () {
  var tabs   = Array.from(document.querySelectorAll('.exp-tab'));
  var panels = Array.from(document.querySelectorAll('.exp-panel'));

  function activate(tab) {
    tabs.forEach(function (t) {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    panels.forEach(function (p) { p.classList.remove('active'); });

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    var panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (panel) panel.classList.add('active');
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { activate(tab); });

    tab.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(tab);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        var next = tabs[(i + 1) % tabs.length];
        next.focus(); activate(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        var prev = tabs[(i - 1 + tabs.length) % tabs.length];
        prev.focus(); activate(prev);
      } else if (e.key === 'Home') {
        e.preventDefault();
        tabs[0].focus(); activate(tabs[0]);
      } else if (e.key === 'End') {
        e.preventDefault();
        tabs[tabs.length - 1].focus(); activate(tabs[tabs.length - 1]);
      }
    });
  });
})();


/* ============================================================
   SCROLL FADE-IN
   Skipped entirely when prefers-reduced-motion is set.
   ============================================================ */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.IntersectionObserver) return;

  var targets = document.querySelectorAll(
    '.research-card, .pub-item, .exp-item, .award-item, ' +
    '.about-text, .about-meta'
  );

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

  targets.forEach(function (el) {
    el.classList.add('fade-up');
    io.observe(el);
  });
})();
