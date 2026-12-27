(function () {
  var borrao = document.createElement('div');
  borrao.id = 'borrao';
  var nevoa = document.createElement('div');
  nevoa.id = 'nevoa';
  document.body.appendChild(borrao);
  document.body.appendChild(nevoa);

  var DURACAO = 59;
  var inicio = Date.now();
  var raiz = document.documentElement.style;

  var relogio = setInterval(function () {
    var p = Math.min((Date.now() - inicio) / 1000 / DURACAO, 1);
    raiz.setProperty('--raio', (100 - p * 62) + '%');
    raiz.setProperty('--blur', (p * 4) + 'px');
    raiz.setProperty('--branco', (p * 0.55).toFixed(3));
    if (p >= 1) clearInterval(relogio);
  }, 250);

  var alvo = document.getElementById('mordomo');
  var disparou = false;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function sangue() {
    var r = alvo.getBoundingClientRect();
    var b = document.body.getBoundingClientRect();
    var W = document.body.offsetWidth, H = 900, OY = 120;
    var cx = r.left - b.left + r.width / 2;
    var cy = OY;
    var topo = r.top - b.top + r.height / 2 - OY;

    function criar(z) {
      var c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      c.style.cssText = 'position:absolute;left:0;pointer-events:none;z-index:' + z + ';width:' + W + 'px;height:' + H + 'px;top:' + topo + 'px';
      document.body.appendChild(c);
      return c.getContext('2d');
    }
    var tr = criar(5);
    var cab = criar(6);

    var gotas = [];
    var i;
    for (i = 0; i < 60; i++) {
      var a = rnd(0, Math.PI * 2);
      var d = Math.pow(Math.random(), 1.6) * 120 + 8;
      gotas.push({
        x: cx + Math.cos(a) * d * 1.3,
        y: cy + Math.sin(a) * d * 0.8,
        r: Math.max(1, rnd(1, 5) * (1 - d / 160) + 0.8),
        a: a, d: d, streak: i < 14
      });
    }
    gotas.sort(function (m, n) { return m.d - n.d; });

    function desenharGota(g) {
      tr.fillStyle = '#6a0000';
      tr.strokeStyle = '#6a0000';
      if (g.streak) {
        tr.lineCap = 'round';
        tr.lineWidth = g.r * 1.1;
        tr.beginPath();
        tr.moveTo(cx + Math.cos(g.a) * 8, cy + Math.sin(g.a) * 6);
        tr.lineTo(g.x, g.y);
        tr.stroke();
      }
      tr.beginPath();
      tr.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      tr.fill();
    }

    tr.fillStyle = '#5a0000';
    for (i = 0; i < 7; i++) {
      tr.beginPath();
      tr.arc(cx + rnd(-10, 10), cy + rnd(-8, 8), rnd(9, 16), 0, Math.PI * 2);
      tr.fill();
    }

    var passos = 12, f = 0, feitas = 0;
    var timer = setInterval(function () {
      f++;
      var limite = Math.round(gotas.length * f / passos);
      while (feitas < limite) { desenharGota(gotas[feitas]); feitas++; }
      if (f >= passos) clearInterval(timer);
    }, 40);

    var gotejos = [
      { x: cx - 2, w: 11, max: 700, v: 55, delay: 500 },
      { x: cx - 26, w: 7, max: 430, v: 42, delay: 1100 },
      { x: cx + 22, w: 8, max: 540, v: 48, delay: 1700 }
    ];
    gotejos.forEach(function (g) {
      g.y = cy + 10;
      g.px = g.x;
      g.py = g.y;
      g.pw = g.w;
      g.t = rnd(0, 6);
      g.fim = false;
    });

    function desenharCabeca(ctx, g) {
      ctx.fillStyle = '#6a0000';
      ctx.beginPath();
      ctx.ellipse(g.px, g.py + g.pw * 0.35, g.pw * 0.85, g.pw * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(220,70,70,.35)';
      ctx.beginPath();
      ctx.ellipse(g.px - g.pw * 0.3, g.py + g.pw * 0.1, g.pw * 0.22, g.pw * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    var t0 = performance.now();
    var ultimo = t0;

    function quadro(agora) {
      if (agora - ultimo < 33) { requestAnimationFrame(quadro); return; }
      var dt = Math.min((agora - ultimo) / 1000, 0.1);
      ultimo = agora;
      var vivos = false;
      cab.clearRect(0, 0, W, H);

      gotejos.forEach(function (g) {
        if (g.fim) return;
        vivos = true;
        if (agora - t0 < g.delay) return;

        g.t += dt;
        var vel = g.v * (0.12 + 0.88 * Math.pow(Math.abs(Math.sin(g.t * 0.8)), 0.7));
        var ny = g.y + vel * dt;
        var prog = Math.min((ny - cy) / g.max, 1);
        var nx = g.x + Math.sin(ny * 0.025 + g.t) * 1.5;
        var w = g.w * (1 - 0.45 * prog);

        tr.lineCap = 'round';
        tr.strokeStyle = '#6a0000';
        tr.lineWidth = w;
        tr.beginPath();
        tr.moveTo(g.px, g.py);
        tr.lineTo(nx, ny);
        tr.stroke();

        tr.strokeStyle = 'rgba(200,50,50,.3)';
        tr.lineWidth = w * 0.28;
        tr.beginPath();
        tr.moveTo(g.px - w * 0.2, g.py);
        tr.lineTo(nx - w * 0.2, ny);
        tr.stroke();

        g.px = nx;
        g.py = ny;
        g.pw = w;
        g.y = ny;

        if (prog >= 1) {
          g.fim = true;
          desenharCabeca(tr, g);
        } else {
          desenharCabeca(cab, g);
        }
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
    window.removeEventListener('scroll', escorrer);
    clearInterval(vigia);
    sangue();
  }

  window.addEventListener('scroll', escorrer);
  var vigia = setInterval(escorrer, 500);
})();
