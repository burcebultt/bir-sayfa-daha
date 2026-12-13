/* Saf hesaplar: ekrana ve depoya dokunmaz, testleri testler/hesap.test.js içinde. */
(function (kok, kur) {
  if (typeof module === 'object' && module.exports) module.exports = kur();
  else kok.Hesap = kur();
})(this, function () {
  'use strict';

  var HEDEF_EN_AZ = 1;
  var HEDEF_EN_COK = 500;
  var bicim = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  /* Kullanıcı nerede olursa olsun gün İstanbul'a göre değişir: "2026-12-13" */
  function gunAnahtari(tarih) {
    var p = {};
    bicim.formatToParts(tarih).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day;
  }

  function hedefDuzelt(n) {
    n = Math.round(Number(n));
    if (!isFinite(n)) return null;
    return Math.min(HEDEF_EN_COK, Math.max(HEDEF_EN_AZ, n));
  }

  function ozet(sayfa, hedef) {
    var baslik = sayfa ? 'Bugün ' + sayfa + ' sayfa okudun.' : 'Bugün henüz sayfa saymadın.';
    if (!hedef) return { tamam: false, kalan: 0, oran: 0, baslik: baslik, metin: '' }; // hedefsiz okuyor
    var kalan = Math.max(0, hedef - sayfa);
    return {
      tamam: kalan === 0,
      kalan: kalan,
      oran: Math.min(1, sayfa / hedef),
      baslik: baslik,
      metin: kalan ? 'Hedefine ' + kalan + ' sayfa kaldı.' : 'Günlük hedefin tamam, eline sağlık.'
    };
  }

  function oturumMetni(sayfa, ms) {
    if (!sayfa) return '';
    var dk = Math.round(ms / 60000);
    return 'Bu oturumda ' + sayfa + ' sayfa' + (dk ? ', ' + dk + ' dakika.' : '.');
  }

  /* Boş bırakılabilen sayı kutuları için: geçersizse null */
  function sayiOku(metin, enAz, enCok) {
    if (!/^\d+$/.test(String(metin).trim())) return null;
    var n = Number(metin);
    return n >= enAz && n <= enCok ? n : null;
  }

  return { gunAnahtari: gunAnahtari, hedefDuzelt: hedefDuzelt, ozet: ozet, oturumMetni: oturumMetni, sayiOku: sayiOku };
});
