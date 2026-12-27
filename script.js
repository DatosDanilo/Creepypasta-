(function () {
  var nevoa = document.createElement('div');
  nevoa.id = 'nevoa';
  document.body.appendChild(nevoa);

  var alvo = document.getElementById('mordomo');
  if (!alvo) return;

  for (var i = 0; i < 3; i++) {
    alvo.appendChild(document.createElement('i'));
  }

  var obs = new IntersectionObserver(function (itens) {
    if (itens[0].isIntersecting) {
      alvo.classList.add('ativo');
      obs.disconnect();
    }
  }, { threshold: 0.6 });

  obs.observe(alvo);
})();
