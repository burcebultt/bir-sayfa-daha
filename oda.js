(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  var oda = document.querySelector('.oda');

  /* Mekân ve içecek */
  // Buharın çıktığı yer her bardakta farklı
  var BUHAR = { kahve: [0, 0], cay: [-2, -26], cikolata: [0, -22], bitki: [0, -8], salep: [-14, -30] };
  var mekanlar = Array.prototype.slice.call(document.querySelectorAll('.mekan'));
  var icecekler = Array.prototype.slice.call(document.querySelectorAll('.icecek'));

  function mekanSec(ad) {
    oda.dataset.mekan = ad;
    Okurlar.goster(ad);
    mekanlar.forEach(function (m) {
      var secili = m.dataset.mekan === ad;
      var v = m.querySelector('video');
      m.classList.toggle('acik', secili);
      if (!v) return; // çizilmiş mekân
      if (secili) {
        clearTimeout(m.durdurma);
        if (v.dataset.poster) v.poster = v.dataset.poster;
        if (azHareket.matches) { v.removeAttribute('autoplay'); v.pause(); return; }
        if (!v.getAttribute('src')) v.src = v.dataset.src;
        var soz = v.play();
        if (soz) soz.catch(function () {});
      } else {
        // Geçiş bitince arkada boşuna oynamasın
        m.durdurma = setTimeout(function () { v.pause(); }, 1900);
      }
    });
  }

  function icecekSec(ad) {
    icecekler.forEach(function (i) { i.classList.toggle('acik', i.dataset.icecek === ad); });
    $('buhar').style.transform = 'translate(' + BUHAR[ad][0] + 'px,' + BUHAR[ad][1] + 'px)';
  }

  /* Müzik arka planı değiştirmez. Her mekânın yakışan bir müziği var; kullanıcı müziği
     kendi seçtiyse, sonradan değiştirdiği mekân o müziğe dokunmaz. */
  var MEKAN_MUZIGI = { kafe: 'caz', kutuphane: 'piyano', somine: 'somine', tren: 'lofi', dag: 'gitar' };
  var CC = ' (<a href="https://creativecommons.org/licenses/by/4.0/deed.tr" target="_blank" rel="noopener">CC BY 4.0</a>)';
  var MACLEOD = ', <a href="https://incompetech.com" target="_blank" rel="noopener">Kevin MacLeod</a>' + CC;
  var KUNYE = {
    piyano: 'Gymnopedie No. 1' + MACLEOD,
    caz: 'Cool Vibes' + MACLEOD,
    lofi: 'Study And Relax' + MACLEOD,
    gitar: 'Midnight Tale' + MACLEOD,
    somine: 'Ateş çıtırtısı, bu site için üretildi'
  };
  var muzikElle = false;

  function muzikSec(ad) {
    $('kunye').innerHTML = KUNYE[ad];
    Muzik.sec(ad).catch(calinamadi);
  }
  function isaretle(tur, ad) { document.querySelector('input[name="' + tur + '"][value="' + ad + '"]').checked = true; }
  function muzikDugmesi() { $('muzik-dugme').textContent = Muzik.acikMi() ? 'Müziği kapat' : 'Müziği aç'; }
  function calinamadi() {
    Muzik.kapat();
    muzikDugmesi();
    $('kunye').textContent = 'Müzik açılamadı. Sayfayı yenileyip tekrar dene.';
  }

  $('muzik-dugme').addEventListener('click', function () {
    if (Muzik.acikMi()) Muzik.kapat(); else Muzik.ac().catch(calinamadi);
    muzikDugmesi();
  });
  $('ses-duzeyi').addEventListener('input', function () { Muzik.sesAyarla(this.value / 100); });
  $('ses-duzeyi').addEventListener('change', function () { Veri.tercihYaz('ses', Number(this.value)); });

  var SECICI = { mekan: mekanSec, icecek: icecekSec, muzik: muzikSec };
  // Kullanıcı bir seçim yapınca ona eşlik eden değişiklik
  var ESLIK = {
    mekan: function (ad) {
      if (muzikElle) return;
      isaretle('muzik', MEKAN_MUZIGI[ad]);
      muzikSec(MEKAN_MUZIGI[ad]);
    },
    muzik: function () {
      muzikElle = true;
      if (!Muzik.acikMi()) { Muzik.ac().catch(calinamadi); muzikDugmesi(); }
    }
  };
  function gecerli(tur, ad) { return !!document.querySelector('input[name="' + tur + '"][value="' + ad + '"]:not(:disabled)'); }

  function secimiKur(tur, ad) {
    document.querySelector('input[name="' + tur + '"][value="' + ad + '"]').checked = true;
    SECICI[tur](ad);
    document.querySelectorAll('input[name="' + tur + '"]').forEach(function (g) {
      g.addEventListener('change', function () {
        SECICI[tur](g.value);
        Veri.tercihYaz(tur, g.value);
        if (ESLIK[tur]) ESLIK[tur](g.value);
      });
    });
  }

  /* Ödüller: açılanlar seçeneklere eklenir, süsler masaya gelir. gizli: kullanıcının kaldırdıkları */
  function odulleriUygula(acik, gizli) {
    function var_(id) { return acik.indexOf(id) >= 0; }
    document.querySelectorAll('[data-kilit]').forEach(function (l) {
      var g = l.querySelector('input');
      l.hidden = g.disabled = !var_(l.dataset.kilit);
      if (g.disabled && g.checked) { // sayfa geri alınınca ödül kapanabilir
        var ilk = document.querySelector('input[name="' + g.name + '"]');
        ilk.checked = true;
        SECICI[g.name](ilk.value);
      }
    });
    document.querySelectorAll('.odul').forEach(function (o) {
      o.classList.toggle('acik', var_(o.dataset.odul) && gizli.indexOf(o.dataset.odul) < 0);
    });
    oda.classList.toggle('yesil-kazak', var_('kazak') && gizli.indexOf('kazak') < 0);
  }

  var panelDugmeleri = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));
  function panelAc(ad) {
    oda.classList.toggle('panel-acik', !!ad && ad !== 'hedef'); // hedef yukarıda açılır, sahneyi itmez
    oda.classList.toggle('panel-buyuk', ad === 'muzik');
    panelDugmeleri.forEach(function (d) {
      var ac = d.dataset.panel === ad;
      d.setAttribute('aria-expanded', String(ac));
      $('panel-' + d.dataset.panel).hidden = !ac;
    });
  }
  panelDugmeleri.forEach(function (d) {
    d.addEventListener('click', function () { panelAc(d.getAttribute('aria-expanded') === 'true' ? null : d.dataset.panel); });
  });
  document.addEventListener('keydown', function (e) {
    var acik = panelDugmeleri.filter(function (d) { return d.getAttribute('aria-expanded') === 'true'; })[0];
    if (e.key === 'Escape' && acik) { panelAc(null); acik.focus(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('#secim, #hedef-alan')) panelAc(null); });

  var YUMUSAK = 'cubic-bezier(.45, .05, .3, 1)';

  /* Karakter yürüyerek gelir, oturur, lamba yanar, kitap açılır.
     Her hareket kendi başlangıcından durağan hale oynar; bitince ya da atlanınca sahne hep doğru yerde kalır. */
  function girisiOynat(bitince) {
    var hareketler = [];
    function oyna(hedef, kareler, gecikme, sure, easing, ek) {
      var ayar = { delay: gecikme, duration: sure, easing: easing || YUMUSAK, fill: 'backwards' };
      for (var k in ek) ayar[k] = ek[k];
      var liste = typeof hedef === 'string' ? document.querySelectorAll(hedef) : [hedef];
      Array.prototype.forEach.call(liste, function (el) { hareketler.push(el.animate(kareler, ayar)); });
    }
    function kay(x, y) { return 'translate(' + x + 'px,' + (y || 0) + 'px)'; }

    // Görünen alan ekrana göre değişir; karakter tam kadrajın dışından başlar.
    var birim = 900 / document.querySelector('.cizim').getBoundingClientRect().height;
    var uzaklik = window.innerWidth * birim / 2 + 260;
    var ADIM = 520;
    var adimSayisi = Math.min(9, Math.max(4, Math.round(uzaklik / 155)));
    var yol = adimSayisi * ADIM;
    var don = yol - 150;
    var otur = yol + 450;
    var kitapGelir = otur + 900;
    var lamba = kitapGelir + 450;
    var ac = lamba + 650;

    // Yürüyüş
    oyna('#kisi', [{ transform: kay(uzaklik) }, { transform: kay(0) }], 0, yol, 'cubic-bezier(.3, .35, .6, 1)');
    oyna('#adim', [
      { transform: 'translateY(0) rotate(0deg)' },
      { transform: 'translateY(-10px) rotate(-1.1deg)', offset: .25 },
      { transform: 'translateY(0) rotate(0deg)', offset: .5 },
      { transform: 'translateY(-10px) rotate(.7deg)', offset: .75 },
      { transform: 'translateY(0) rotate(0deg)' }
    ], 0, ADIM * 2, 'ease-in-out', { iterations: adimSayisi / 2 });
    oyna('#sallanan', [
      { transform: 'rotate(-15deg)' }, { transform: 'rotate(17deg)', offset: .5 }, { transform: 'rotate(-15deg)' }
    ], 0, ADIM * 2, 'ease-in-out', { iterations: adimSayisi / 2 });

    // Kol, son adımda kaldığı açıdan yavaşça durulur
    oyna('#sallanan', [
      { transform: adimSayisi % 2 ? 'rotate(17deg)' : 'rotate(-15deg)' }, { transform: 'rotate(0deg)' }
    ], yol, 700, 'ease-out', { fill: 'none' });

    // Yürürken yüzü gittiği yöne dönük, masaya gelince bize döner
    oyna('.yuz', [{ transform: kay(-21) }, { transform: kay(0) }], don, 650);
    oyna('#kakul', [{ transform: kay(-9) }, { transform: kay(0) }], don, 650);
    oyna('#sac-arka', [{ transform: kay(13) }, { transform: kay(0) }], don, 650);
    oyna('#kulak-sol', [{ transform: kay(9) }, { transform: kay(0) }], don, 650);
    oyna('#kulak-sag', [{ transform: kay(-17) }, { transform: kay(0) }], don, 650);

    // Oturma
    oyna('#boy', [
      { transform: kay(0, -150) }, { transform: kay(0, 9), offset: .78 }, { transform: kay(0, 0) }
    ], otur, 1000);
    oyna('#govde', [{ transform: 'scaleX(.8)' }, { transform: 'scaleX(1)' }], otur, 1000);
    oyna('.yuruyus', [{ opacity: 1 }, { opacity: 0 }], kitapGelir, 380, 'ease');
    oyna('#okuma', [{ opacity: 0, transform: kay(-54, 14) }, { opacity: 1, transform: kay(-54) }], kitapGelir, 380, 'ease', { fill: 'both' });

    oyna('#golge-kisi', [{ opacity: 0 }, { opacity: 1 }], kitapGelir, 380, 'ease');

    // Lamba
    oyna('#alaca', [{ opacity: .5 }, { opacity: 0 }], lamba, 1300, 'ease-out');
    oyna('#isik', [{ opacity: 0 }, { opacity: 1 }], lamba, 900, 'ease-out');
    oyna('#abajur-sonuk', [{ opacity: 1 }, { opacity: 0 }], lamba, 420, 'ease-out');

    // Kitabı açma
    oyna('#okuma', [{ transform: kay(-54) }, { transform: kay(0) }], ac, 1100, YUMUSAK, { fill: 'none' });
    oyna('#kitap-sol, #kitap-sol-arka', [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], ac, 1100);
    oyna('#kol-sol, #el-sol', [{ transform: kay(106) }, { transform: kay(0) }], ac, 1100);

    var bitti = false;
    function bitir() {
      if (bitti) return;
      bitti = true;
      hareketler.forEach(function (h) { h.cancel(); });
      bitince();
    }
    hareketler[hareketler.length - 1].onfinish = bitir;
    return bitir;
  }

  /* Sayfa sayacı (okuma.js) her sayfada bunu çağırır. */
  function sayfaCevir() {
    if (azHareket.matches) return;
    $('yaprak').animate([
      { opacity: 1, transform: 'scaleX(1) skewY(0deg)' },
      { opacity: 1, transform: 'scaleX(.05) skewY(-14deg)', offset: .5 },
      { opacity: 1, transform: 'scaleX(-1) skewY(0deg)' }
    ], { duration: 1150, easing: 'ease-in-out' });
    $('el-sag').animate([
      { transform: 'translate(0,0)' }, { transform: 'translate(-9px,-12px)', offset: .3 }, { transform: 'translate(0,0)' }
    ], { duration: 1150, easing: 'ease-in-out' });
  }

  /* Günlük hedef tamamlanınca lamba bir an daha sıcak yanar */
  function kutla() {
    if (azHareket.matches) return;
    $('isik').animate([
      { transform: 'scale(1)' }, { transform: 'scale(1.35)', offset: .35 }, { transform: 'scale(1)' }
    ], { duration: 3200, easing: 'ease-in-out' });
  }

  var hedefSecilmemis = false;
  function okumayaBasla() {
    Okuma.basla({ sayfaCevir: sayfaCevir, kutla: kutla });
    $('kitap-dugme').hidden = false;
    $('cik').hidden = false;
    $('hedef-alan').hidden = false;
    // İlk gelişte günlük hedefini kendisi koysun
    if (hedefSecilmemis) panelAc('hedef');
    $('gec').hidden = true;
    $('secim').hidden = false;
    if (azHareket.matches) return;
    // Gözler satırları izler
    document.querySelectorAll('.bebek').forEach(function (b) {
      b.animate([
        { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)', offset: .85 }, { transform: 'translateX(-4px)' }
      ], { duration: 3800, iterations: Infinity, easing: 'ease-in-out' });
    });
  }

  /* Başlangıç: adres çubuğundaki seçim önce gelir, yoksa son tercih kullanılır */
  var adres = new URLSearchParams(location.search);
  // oda.html?onizle=oduller bütün ödülleri açık gösterir; kayıtlara dokunmaz
  Okuma.hazirla({ odulleriUygula: odulleriUygula, onizle: adres.get('onizle') === 'oduller' }).then(Veri.tercihleriOku).then(function (tercih) {
    var istenen = adres.get('mekan');
    if (istenen && gecerli('mekan', istenen)) {
      tercih.mekan = istenen;
      Veri.tercihYaz('mekan', istenen);
    }
    secimiKur('mekan', gecerli('mekan', tercih.mekan) ? tercih.mekan : 'kafe');
    secimiKur('icecek', gecerli('icecek', tercih.icecek) ? tercih.icecek : 'kahve');
    muzikElle = gecerli('muzik', tercih.muzik);
    secimiKur('muzik', muzikElle ? tercih.muzik : MEKAN_MUZIGI[oda.dataset.mekan]);
    if (typeof tercih.ses === 'number') $('ses-duzeyi').value = tercih.ses;
    Muzik.sesAyarla($('ses-duzeyi').value / 100);
    var kitapAdi = (adres.get('kitap') || '').trim().slice(0, 120);
    // Adresteki seçim bir kez kullanılır; yenileyince odada seçilenler geçerli olur
    if (location.search) history.replaceState(null, '', location.pathname);
    return Okuma.kur(kitapAdi, tercih.kitap);
  }).then(function (durum) {
    hedefSecilmemis = durum.hedefSecilmemis;
    if (azHareket.matches || !Element.prototype.animate) { okumayaBasla(); return; }
    var bitir = girisiOynat(okumayaBasla);
    $('gec').hidden = false;
    $('gec').addEventListener('click', function (e) {
      e.stopPropagation(); // açılacak hedef kutusunu "dışarı tıklandı" sayıp kapatmasın
      bitir();
    });
  });
})();
