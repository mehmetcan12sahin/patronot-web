(() => {
  const kok = document.documentElement, sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const video = document.querySelector('.gece'), dar = matchMedia('(max-aspect-ratio: 3/4)');
  const ekle = s => kok.classList.add(s);

  /* giriş */
  function duragan() {
    video.removeAttribute('src'); video.load();
    ekle('duragan');
  }
  if (sakin) duragan();
  else {
    let basladi = false;
    const an = () => {
      const t = video.currentTime;
      if (t > .85) ekle('soz-geldi');
      if (t > 3.1) ekle('not-geldi');
      if (t > 3.75) return ekle('yandi');
      requestAnimationFrame(an);
    };
    video.addEventListener('playing', () => { if (!basladi) { basladi = true; an(); } });
    video.addEventListener('ended', () => ekle('keskin'));
    const kaynak = () => 'gorsel/gece-' + (dar.matches ? 'dar' : 'genis') + '.mp4';
    video.src = kaynak();
    video.play().catch(e => { if (e.name !== 'AbortError') duragan(); });
    setTimeout(() => { if (!basladi) duragan(); }, 5000);
    dar.addEventListener('change', () => {
      const son = kok.classList.contains('yandi');
      video.src = kaynak();
      if (son) video.addEventListener('loadedmetadata', () => { video.currentTime = video.duration - .05; }, { once: true });
      else video.play().catch(duragan);
    });
  }

  /* cümle: [metin, yer] ; yer 0 kimde, 1 ne, 2 ne zaman; yersiz parçalar uçar */
  const CUMLELER = [
    [['Kerem', 0], [', '], ['fırın bakım kaydı', 1], [' '], ['cuma', 2], ['ya kadar bitsin.']],
    [['Selin', 0], [', '], ['yeni kalıp teklifi', 1], ['ni '], ['salı', 2], [' günü masamda istiyorum.']],
    [['Depo sayımı', 1], ['nı '], ['Murat', 0], [' '], ['ay sonu', 2], ['na kadar kapatsın.']],
  ];
  const cumle = document.getElementById('cumle'), kalan = document.getElementById('kalanlar');
  const yerler = [...kalan.querySelectorAll('dd')], cizgi = [...kalan.querySelectorAll('dt')];
  let sira = 0, saat;

  function yaz(parcalar) {
    cumle.textContent = '';
    cumle.style.visibility = '';
    cumle.setAttribute('role', 'text');
    cumle.setAttribute('aria-label', parcalar.map(p => p[0]).join(''));
    let grup = null;
    const yeni = () => { grup = document.createElement('i'); cumle.append(grup); };
    yeni();
    for (const [metin, yer] of parcalar) {
      if (yer !== undefined) {
        const b = document.createElement('b'); b.textContent = metin; b.dataset.yer = yer; grup.append(b);
        yerler[yer].textContent = metin;
      } else for (const h of metin) {
        if (h === ' ') { cumle.append(' '); yeni(); continue; }
        const u = document.createElement('u'); u.textContent = h; grup.append(u);
      }
    }
  }

  function ucur() {
    kalan.classList.add('acik');
    if (sakin) { cumle.style.visibility = 'hidden'; return; }
    cumle.querySelectorAll('u').forEach((u, i) => {
      const x = 60 + Math.random() * 260, y = -(180 + Math.random() * 320), d = (Math.random() - .4) * 300;
      u.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${x * .25}px,${y * .2}px) rotate(${d * .25}deg)`, opacity: 1, offset: .35 },
        { transform: `translate(${x}px,${y}px) rotate(${d}deg) scale(.45)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 500, delay: i * 16, easing: 'cubic-bezier(.45,.05,.6,1)', fill: 'both' });
    });
    cizgi.forEach((c, i) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 750 + i * 90, fill: 'both' }));
    cumle.querySelectorAll('b').forEach(b => {
      const dd = yerler[b.dataset.yer], a = b.getBoundingClientRect();
      const aralik = document.createRange(); aralik.selectNodeContents(dd);
      const z = aralik.getBoundingClientRect(), o = parseFloat(getComputedStyle(b).fontSize) / parseFloat(getComputedStyle(dd).fontSize);
      b.style.visibility = 'hidden';
      dd.animate([
        { transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${o})` },
        { transform: 'none' },
      ], { duration: 850, delay: 420 + b.dataset.yer * 90, easing: 'cubic-bezier(.3,1.25,.4,1)', fill: 'both' });
    });
  }

  function goster(i) {
    clearTimeout(saat);
    kalan.classList.remove('acik');
    [...yerler, ...cizgi].forEach(e => e.getAnimations().forEach(a => a.cancel()));
    yaz(CUMLELER[i]);
    if (!sakin) cumle.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
    saat = setTimeout(ucur, 1900);
  }
  yaz(CUMLELER[0]);
  document.getElementById('baska').addEventListener('click', () => goster(sira = (sira + 1) % CUMLELER.length));

  /* sabah: ikinci bölüm ekranın yarısına gelince */
  let ilk = true;
  new IntersectionObserver(([g]) => {
    const gun = g.isIntersecting || g.boundingClientRect.top < 0;
    kok.classList.toggle('gunduz-oldu', gun);
    if (gun && ilk) { ilk = false; clearTimeout(saat); saat = setTimeout(ucur, 2300); }
  }, { rootMargin: '0px 0px -45% 0px' }).observe(document.querySelector('.kalan'));
})();
