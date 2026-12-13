/* Günlük seri ve ödüller. Saf hesap: hepsi gün kayıtlarından yeniden çıkarılır,
   ayrıca saklanan bir "seri sayısı" yoktur. Testleri testler/seri.test.js içinde.
   gunler: { "2026-12-13": { sayfa, hedef, tamamlandi } }  bugun: "2026-12-13" (İstanbul) */
(function (kok, kur) {
  if (typeof module === 'object' && module.exports) module.exports = kur();
  else kok.Seri = kur();
})(this, function () {
  'use strict';

  /* ---- Kurallar: değiştirmek için yalnızca burayı düzenle ---- */
  var EN_AZ_SAYFA = 1;     // serinin sürmesi için günde okunacak sayfa
  var HAK_YENILEME = 7;    // dondurma hakkı, üst üste bu kadar gün okuyunca yenilenir
  var ODULLER = [          // gun: hedefin tamamlandığı toplam gün sayısı
    { id: 'bitki', gun: 1, ad: 'Masada küçük bir bitki', haber: 'Masana küçük bir bitki geldi.', ayar: 'Masada dursun' },
    { id: 'salep', gun: 3, ad: 'Salep', haber: 'İçeceklere salep eklendi.' },
    { id: 'kazak', gun: 7, ad: 'Orman yeşili kazak', haber: 'Yeni kazağın hazır.', ayar: 'Giysin' },
    { id: 'kedi', gun: 14, ad: 'Masada uyuyan kedi', haber: 'Masana bir kedi kıvrıldı, uyuyor.', ayar: 'Masada dursun' },
    { id: 'isiklar', gun: 30, ad: 'Işık zinciri', haber: 'Odana ışık zinciri asıldı.', ayar: 'Asılı dursun' }
  ];
  /* ------------------------------------------------------------ */

  var GUN_ADLARI = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  // Gün anahtarları saat taşımaz; UTC ile toplamak yaz saati gibi kaymalardan etkilenmez.
  function gunKaydir(gun, fark) {
    var p = gun.split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2] + fark)).toISOString().slice(0, 10);
  }

  function okundu(gunler, gun) { return !!gunler[gun] && gunler[gun].sayfa >= EN_AZ_SAYFA; }

  function hesapla(gunler, bugun) {
    var okunan = Object.keys(gunler).filter(function (g) { return g <= bugun && okundu(gunler, g); }).sort();
    var s = { seri: 0, hak: true, hakKalan: 0, donan: [], bugunOkundu: okundu(gunler, bugun) };
    if (!okunan.length) return s;
    var ustUste = 0;
    for (var g = okunan[0]; g <= bugun; g = gunKaydir(g, 1)) {
      if (okundu(gunler, g)) {
        s.seri++;
        if (!s.hak && ++ustUste >= HAK_YENILEME) s.hak = true;
      } else if (g === bugun) {
        break; // bugün henüz bitmedi, kaçırılmış sayılmaz
      } else {
        ustUste = 0;
        if (s.seri > 0 && s.hak) { s.hak = false; s.donan.push(g); }
        else s.seri = 0;
      }
    }
    s.hakKalan = s.hak ? 0 : HAK_YENILEME - ustUste;
    return s;
  }

  function tamamlananGun(gunler, bugun) {
    return Object.keys(gunler).filter(function (g) {
      var k = gunler[g];
      return g <= bugun && (k.tamamlandi || (k.hedef && k.sayfa >= k.hedef));
    }).length;
  }

  function acilanlar(tamamlanan) { return ODULLER.filter(function (o) { return o.gun <= tamamlanan; }); }
  function siradaki(tamamlanan) { return ODULLER.filter(function (o) { return o.gun > tamamlanan; })[0] || null; }

  /* Pazartesiden pazara bu hafta. durum: okundu | donduruldu | bos | bugun | gelecek */
  function hafta(gunler, bugun, donan) {
    var p = bugun.split('-').map(Number);
    var sira = (new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay() + 6) % 7;
    return GUN_ADLARI.map(function (ad, i) {
      var g = gunKaydir(bugun, i - sira);
      var durum = g > bugun ? 'gelecek' : okundu(gunler, g) ? 'okundu' : g === bugun ? 'bugun' : donan.indexOf(g) >= 0 ? 'donduruldu' : 'bos';
      return { gun: g, ad: ad, durum: durum, bugun: g === bugun };
    });
  }

  return {
    ODULLER: ODULLER, gunKaydir: gunKaydir, hesapla: hesapla, tamamlananGun: tamamlananGun,
    acilanlar: acilanlar, siradaki: siradaki, hafta: hafta
  };
});
