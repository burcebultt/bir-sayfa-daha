/* Ana ekran */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Videolar yalnızca ekrandayken oynar */
  var videolar = Array.prototype.slice.call(document.querySelectorAll('video'));
  function oynat(v) {
    if (azHareket.matches) return;
    if (!v.getAttribute('src')) v.src = v.dataset.src;
    var s = v.play();
    if (s) s.catch(function () {}); // pil tasarrufunda ilk kare görünür kalır
  }
  if (azHareket.matches) videolar.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
  var izle = new IntersectionObserver(function (g) {
    g.forEach(function (x) { if (x.isIntersecting) oynat(x.target); else x.target.pause(); });
  }, { rootMargin: '15% 0px' });
  videolar.forEach(function (v) {
    // Video yüklenirken boş kutu görünmesin, ilk kare arkada dursun
    v.style.background = 'url("' + v.getAttribute('poster') + '") center / cover';
    izle.observe(v);
  });

  /* Sayaç denemesi: hiçbir şey kaydetmez */
  var sayfa = 17;
  $('dene').addEventListener('click', function () {
    sayfa = sayfa >= 20 ? 1 : sayfa + 1;
    $('dene-sayi').textContent = sayfa;
    $('dene-cubuk').style.transform = 'scaleX(' + sayfa / 20 + ')';
    $('dene-not').textContent = sayfa === 20 ? 'Günlük hedefin tamam, eline sağlık.' : '';
  });

  /* Yağmur sesi
     Sunucuda Web Audio kullanılır: iPhone'da ses yalnızca böyle yavaşça açılır.
     Dosya çift tıklanarak açıldıysa tarayıcı buna izin vermez, iki <audio> sırayla çalar. */
  var SES = 'media/yagmur.mp3';
  var SEVIYE = 0.6;
  var ACILMA = 3;   // saniye
  var KAPANMA = 2;
  var BINDIRME = 2; // döngünün ucunda sonu başa karıştırma süresi

  function webSesi() {
    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    var kazanc = ctx.createGain();
    var durdurma;
    kazanc.gain.value = 0;
    kazanc.connect(ctx.destination);

    function dongu(ham) {
      var f = Math.floor(BINDIRME * ham.sampleRate);
      var n = ham.length - f;
      var cikis = ctx.createBuffer(ham.numberOfChannels, n, ham.sampleRate);
      for (var k = 0; k < ham.numberOfChannels; k++) {
        var a = ham.getChannelData(k);
        var b = cikis.getChannelData(k);
        b.set(a.subarray(0, n));
        for (var i = 0; i < f; i++) {
          var t = (i / f) * Math.PI / 2;
          b[i] = a[i] * Math.sin(t) + a[n + i] * Math.cos(t);
        }
      }
      return cikis;
    }

    function rampa(hedef, sure) {
      var g = kazanc.gain;
      var simdi = ctx.currentTime;
      var deger = g.value;
      g.cancelScheduledValues(simdi);
      g.setValueAtTime(deger, simdi);
      g.linearRampToValueAtTime(hedef, simdi + sure);
    }

    var hazir = fetch(SES)
      .then(function (r) { if (!r.ok) throw new Error('Ses dosyası yok'); return r.arrayBuffer(); })
      .then(function (veri) { return new Promise(function (ok, hata) { ctx.decodeAudioData(veri, ok, hata); }); })
      .then(function (ham) {
        var kaynak = ctx.createBufferSource();
        kaynak.buffer = dongu(ham);
        kaynak.loop = true;
        kaynak.connect(kazanc);
        kaynak.start();
      });

    return {
      ac: function () {
        clearTimeout(durdurma);
        var devam = ctx.resume();
        return Promise.all([hazir, devam]).then(function () { if (caliyor) rampa(SEVIYE, ACILMA); });
      },
      kapat: function () {
        rampa(0, KAPANMA);
        durdurma = setTimeout(function () { ctx.suspend(); }, KAPANMA * 1000 + 200);
      }
    };
  }

  function dosyaSesi() {
    var calarlar = [new Audio(SES), new Audio(SES)];
    var aktif = 0;
    var genel = 0;
    var hedef = 0;
    var sayac;

    function adim() {
      var a = calarlar[aktif];
      var b = calarlar[1 - aktif];
      genel += hedef > genel ? Math.min(hedef - genel, SEVIYE * 0.05 / ACILMA) : -Math.min(genel - hedef, SEVIYE * 0.05 / KAPANMA);
      var kalan = a.duration ? a.duration - a.currentTime : Infinity;
      if (kalan < BINDIRME && b.paused) { b.currentTime = 0; b.play().catch(function () {}); }
      var t = Math.min(1, Math.max(0, kalan / BINDIRME)) * Math.PI / 2;
      a.volume = genel * Math.sin(t);
      b.volume = genel * Math.cos(t);
      if (a.ended || kalan <= 0.05) { a.pause(); aktif = 1 - aktif; }
      if (hedef === 0 && genel <= 0.001) {
        clearInterval(sayac);
        calarlar.forEach(function (c) { c.pause(); });
      }
    }

    return {
      ac: function () {
        hedef = SEVIYE;
        calarlar[aktif].volume = genel;
        return calarlar[aktif].play().then(function () { clearInterval(sayac); sayac = setInterval(adim, 50); });
      },
      kapat: function () { hedef = 0; }
    };
  }

  var ses = null;
  var caliyor = false;
  var sesDugmesi = $('ses');

  function sesDurumu(acikMi) {
    caliyor = acikMi;
    sesDugmesi.textContent = acikMi ? 'Yağmur sesini kapat' : 'Yağmur sesini aç';
    sesDugmesi.setAttribute('aria-pressed', String(acikMi));
  }

  sesDugmesi.addEventListener('click', function () {
    if (caliyor) { sesDurumu(false); ses.kapat(); return; }
    if (!ses) {
      var webOlur = /^https?:$/.test(location.protocol) && (window.AudioContext || window.webkitAudioContext);
      ses = webOlur ? webSesi() : dosyaSesi();
    }
    sesDurumu(true);
    ses.ac().catch(function () {
      ses = null;
      sesDurumu(false);
      sesDugmesi.textContent = 'Ses açılamadı, tekrar dene';
    });
  });

  /* Odaya giriş: kitap yazılmadan girilmez */
  var kitap = $('kitap');

  function odayaGir(yer) {
    location.href = 'oda.html?mekan=' + encodeURIComponent(yer) + '&kitap=' + encodeURIComponent(kitap.value.trim());
  }
  function kitapIste(not) {
    $('kitap-uyari').textContent = not;
    kitap.scrollIntoView({ block: 'center' });
    kitap.focus({ preventScroll: true });
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!kitap.value.trim()) { kitapIste('Odaya girmeden önce kitabının adını yaz.'); return; }
    odayaGir(document.querySelector('input[name="yer"]:checked').value);
  });
  kitap.addEventListener('input', function () { $('kitap-uyari').textContent = ''; });

  /* Mekân resimleri: kitap belliyse odaya girer, değilse yeri seçip kitabı sorar */
  Array.prototype.forEach.call(document.querySelectorAll('.yer'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var yer = new URL(a.href).searchParams.get('mekan');
      document.querySelector('input[name="yer"][value="' + yer + '"]').checked = true;
      if (kitap.value.trim()) { odayaGir(yer); return; }
      kitapIste(a.querySelector('.yer-ad').textContent.trim() + ' seçildi. Şimdi kitabının adını yaz.');
    });
  });

  /* Daha önce geldiyse son kitabı ve yeri hazır dursun */
  Promise.all([Veri.tercihleriOku(), Veri.kitaplariOku()]).then(function (s) {
    var yer = document.querySelector('input[name="yer"][value="' + (s[0].mekan || 'kafe') + '"]');
    var k = s[1].filter(function (x) { return x.id === s[0].kitap; })[0];
    if (yer) yer.checked = true;
    if (k && !kitap.value) kitap.value = k.ad;
  });
})();
