/* Okuma müziği. Parçalar yavaşça birbirine geçer, karakter masasından kalkmaz.
   Muzik.sec(ad), Muzik.ac(), Muzik.kapat(), Muzik.sesAyarla(0..1) */
var Muzik = (function () {
  'use strict';

  /* dongu: doğal bir sonu olmayan sesler; sonu başına bindirilerek çalınır. */
  var DOSYALAR = {
    piyano: { url: 'media/piyano.mp3' },
    caz: { url: 'media/caz.mp3' },
    lofi: { url: 'media/lofi.mp3' },
    gitar: { url: 'media/gitar.mp3' },
    ates: { url: 'media/ates.mp3', dongu: true },
    yagmur: { url: 'media/yagmur.mp3', dongu: true }
  };
  var LISTELER = {
    piyano: { piyano: 0.9, yagmur: 0.4 },
    caz: { caz: 0.9 },
    lofi: { lofi: 0.9 },
    gitar: { gitar: 0.9 },
    somine: { ates: 1 }
  };
  var GECIS = 2.5;    // saniye: parçadan parçaya
  var BINDIRME = 4;   // saniye: döngünün uçları
  var ARALIK = 0.1;

  // iPhone'da <audio> sesi koddan kısılamaz, sunucuda Web Audio bunu çözer.
  // Çift tıklayarak açılan dosyada tarayıcı buna izin vermez; o zaman <audio> sesi ayarlanır.
  var Baglam = /^https?:$/.test(location.protocol) && (window.AudioContext || window.webkitAudioContext);
  var ctx = null;
  var sesler = {};
  var secili = null;
  var acik = false;
  var genel = 0.7;
  var sayac = null;

  function calar(url, dongu) {
    var el = new Audio(url);
    el.loop = !dongu;
    var kazanc = null;
    if (ctx) {
      kazanc = ctx.createGain();
      kazanc.gain.value = 0;
      ctx.createMediaElementSource(el).connect(kazanc);
      kazanc.connect(ctx.destination);
    } else {
      el.volume = 0;
    }
    return {
      el: el,
      seviye: function (s) {
        s = Math.min(1, Math.max(0, s));
        if (kazanc) kazanc.gain.setTargetAtTime(s, ctx.currentTime, 0.05); else el.volume = s;
      }
    };
  }

  function sesAl(ad) {
    if (!sesler[ad]) {
      var d = DOSYALAR[ad];
      sesler[ad] = {
        calarlar: d.dongu ? [calar(d.url, true), calar(d.url, true)] : [calar(d.url, false)],
        aktif: 0,
        seviye: 0
      };
    }
    return sesler[ad];
  }

  function hedef(ad) { return acik && secili && LISTELER[secili][ad] || 0; }

  function adim() {
    var calisan = false;
    Object.keys(sesler).forEach(function (ad) {
      var s = sesler[ad];
      var h = hedef(ad);
      var fark = h - s.seviye;
      var pay = ARALIK / GECIS;
      s.seviye += Math.abs(fark) <= pay ? fark : (fark > 0 ? pay : -pay);
      if (s.seviye <= 0 && h === 0) {
        s.calarlar.forEach(function (c) { c.seviye(0); if (!c.el.paused) c.el.pause(); });
        return;
      }
      calisan = true;
      var a = s.calarlar[s.aktif];
      var ses = s.seviye * genel;
      if (s.calarlar.length === 1) { a.seviye(ses); return; }
      var b = s.calarlar[1 - s.aktif];
      var kalan = a.el.duration ? a.el.duration - a.el.currentTime : Infinity;
      if (kalan < BINDIRME && b.el.paused) { b.el.currentTime = 0; b.el.play().catch(function () {}); }
      var t = Math.min(1, Math.max(0, kalan / BINDIRME)) * Math.PI / 2;
      a.seviye(ses * Math.sin(t));
      b.seviye(ses * Math.cos(t));
      if (a.el.ended || kalan <= 0.05) { a.el.pause(); s.aktif = 1 - s.aktif; }
    });
    if (!calisan) { clearInterval(sayac); sayac = null; }
  }

  function baslat() {
    if (!acik || !secili) return Promise.resolve();
    if (Baglam && !ctx) ctx = new Baglam();
    var isler = ctx ? [ctx.resume()] : [];
    Object.keys(LISTELER[secili]).forEach(function (ad) {
      var s = sesAl(ad);
      var el = s.calarlar[s.aktif].el;
      if (el.paused) isler.push(el.play());
    });
    if (!sayac) sayac = setInterval(adim, ARALIK * 1000);
    return Promise.all(isler);
  }

  return {
    sec: function (ad) { secili = ad; return baslat(); },
    ac: function () { acik = true; return baslat(); },
    kapat: function () { acik = false; },
    acikMi: function () { return acik; },
    sesAyarla: function (s) { genel = s; }
  };
})();
