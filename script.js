(function () {
  var borrao = document.createElement('div');
  borrao.id = 'borrao';
  var nevoa = document.createElement('div');
  nevoa.id = 'nevoa';
  document.body.appendChild(borrao);
  document.body.appendChild(nevoa);

  var DURACAO = 240;
  var inicio = Date.now();
  var raiz = document.documentElement.style;

  setInterval(function () {
    var p = Math.min((Date.now() - inicio) / 1000 / DURACAO, 1);
    raiz.setProperty('--raio', (100 - p * 62) + '%');
    raiz.setProperty('--blur', (p * 4) + 'px');
    raiz.setProperty('--branco', (p * 0.55).toFixed(3));
  }, 100);

  var alvo = document.getElementById('mordomo');
  var disparou = false;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function sangue() {
    var r = alvo.getBoundingClientRect();
    var b = document.body.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = document.body.offsetWidth, H = 1000, OY = 120;
    var cx = r.left - b.left + r.width / 2;
    var cy = OY;

    var c = document.createElement('canvas');
    c.width = W * dpr;
    c.height = H * dpr;
    c.style.cssText = 'position:absolute;left:0;pointer-events:none;z-index:5;width:' + W + 'px;height:' + H + 'px;top:' + (r.top - b.top + r.height / 2 - OY) + 'px';
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);

    var sp = document.createElement('canvas');
    sp.width = c.width;
    sp.height = c.height;
    var sx = sp.getContext('2d');
    sx.scale(dpr, dpr);

    var gotas = [];
    var i;
    for (i = 0; i < 80; i++) {
      var a = rnd(0, Math.PI * 2);
      var d = Math.pow(Math.random(), 1.6) * 120 + 8;
      gotas.push({
        x: cx + Math.cos(a) * d * 1.3,
        y: cy + Math.sin(a) * d * 0.8,
        r: Math.max(1, rnd(1, 5) * (1 - d / 160) + 0.8),
        a: a, d: d, streak: i < 18
      });
    }
    gotas.sort(function (m, n) { return m.d - n.d; });

    function desenharGota(g) {
      sx.fillStyle = '#6a0000';
      sx.strokeStyle = '#6a0000';
      if (g.streak) {
        sx.lineCap = 'round';
        sx.lineWidth = g.r * 1.1;
        sx.beginPath();
        sx.moveTo(cx + Math.cos(g.a) * 8, cy + Math.sin(g.a) * 6);
        sx.lineTo(g.x, g.y);
        sx.stroke();
      }
      sx.beginPath();
      sx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      sx.fill();
    }

    sx.fillStyle = '#5a0000';
    for (i = 0; i < 7; i++) {
      sx.beginPath();
      sx.arc(cx + rnd(-10, 10), cy + rnd(-8, 8), rnd(9, 16), 0, Math.PI * 2);
      sx.fill();
    }

    var passos = 14, f = 0, feitas = 0;
    var timer = setInterval(function () {
      f++;
      var limite = Math.round(gotas.length * f / passos);
      while (feitas < limite) { desenharGota(gotas[feitas]); feitas++; }
      if (f >= passos) clearInterval(timer);
    }, 30);

    var gotejos = [
      { x: cx - 2, w: 11, max: 700, v: 55, delay: 500 },
      { x: cx - 26, w: 7, max: 430, v: 42, delay: 1100 },
      { x: cx + 22, w: 8, max: 540, v: 48, delay: 1700 }
    ];
    gotejos.forEach(function (g) {
      g.y = cy + 10;
      g.t = rnd(0, 6);
      g.pts = [];
      g.fim = false;
    });

    var t0 = performance.now(), ultimo = t0;

    function quadro(agora) {
      var dt = Math.min((agora - ultimo) / 1000, 0.05);
      ultimo = agora;
      var vivos = false;

      gotejos.forEach(function (g) {
        if (g.fim) return;
        vivos = true;
        if (agora - t0 < g.delay) return;
        g.t += dt;
        var vel = g.v * (0.12 + 0.88 * Math.pow(Math.abs(Math.sin(g.t * 0.8)), 0.7));
        g.y += vel * dt;
        var prog = (g.y - cy) / g.max;
        g.pts.push({
          x: g.x + Math.sin(g.y * 0.025 + g.t) * 1.5,
          y: g.y,
          w: g.w * (1 - 0.45 * Math.min(prog, 1))
        });
        if (prog >= 1) g.fim = true;
      });

      ctx.clearRect(0, 0, W, H);
      ctx.shadowColor = 'rgba(0,0,0,.5)';
      ctx.shadowBlur = 3;
      ctx.drawImage(sp, 0, 0, W, H);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      gotejos.forEach(function (g) {
        var p = g.pts, k;
        if (p.length < 2) return;
        ctx.strokeStyle = '#6a0000';
        for (k = 1; k < p.length; k++) {
          ctx.lineWidth = p[k].w;
          ctx.beginPath();
          ctx.moveTo(p[k - 1].x, p[k - 1].y);
          ctx.lineTo(p[k].x, p[k].y);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(200,50,50,.32)';
        for (k = 1; k < p.length; k++) {
          ctx.lineWidth = p[k].w * 0.28;
          ctx.beginPath();
          ctx.moveTo(p[k - 1].x - p[k].w * 0.2, p[k - 1].y);
          ctx.lineTo(p[k].x - p[k].w * 0.2, p[k].y);
          ctx.stroke();
        }
        ctx.shadowBlur = 3;
        var h = p[p.length - 1];
        ctx.fillStyle = '#6a0000';
        ctx.beginPath();
        ctx.ellipse(h.x, h.y + h.w * 0.35, h.w * 0.85, h.w * 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(220,70,70,.35)';
        ctx.beginPath();
        ctx.ellipse(h.x - h.w * 0.3, h.y + h.w * 0.1, h.w * 0.22, h.w * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 3;
      });

      if (vivos) requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }

  function escorrer() {
    if (disparou || !alvo) return;
    var r = alvo.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.8 || r.bottom < 0) return;
    disparou = true;
    sangue();
  }

  window.addEventListener('scroll', escorrer);
  setInterval(escorrer, 500);
})();
