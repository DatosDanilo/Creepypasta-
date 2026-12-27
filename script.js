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

  function escorrer() {
    if (disparou || !alvo) return;
    var r = alvo.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.8 || r.bottom < 0) return;
    disparou = true;
    var rastro = document.createElement('div');
    rastro.className = 'sangue';
    rastro.style.top = (r.top + window.scrollY) + 'px';
    rastro.style.left = (r.left + window.scrollX + r.width / 2) + 'px';
    rastro.style.transition = 'height 40s cubic-bezier(.3,.1,.5,1)';
    document.body.appendChild(rastro);
    void rastro.offsetHeight;
    rastro.style.height = '560px';
  }

  window.addEventListener('scroll', escorrer);
  setInterval(escorrer, 500);
})();
