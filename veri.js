/* Veri katmanı. Sayfalar veriye yalnızca buradan ulaşır.
   Şimdilik localStorage; Supabase'e geçerken yalnızca bu dosya değişir.
   Bu yüzden okuma ve yazma şimdiden Promise döndürür.

   kitap: { id, ad, yazar, toplam (sayfa sayısı ya da null), sayfa (kaldığı yer) }
   gün:   { sayfa, hedef, tamamlandi }  anahtarı İstanbul tarihi, hedef o günkü hedef.
          tamamlandi: hedefin tamamlandığı sayfa sayısı; sonradan hedefi büyütmek günü geri almaz */
var Veri = (function () {
  'use strict';

  var ON_EK = 'okuma-odasi:';
  var bellek = {}; // depo kapalıysa (gizli pencere) oturum boyunca burada kalır

  function oku(ad, bos) {
    try {
      var ham = localStorage.getItem(ON_EK + ad);
      if (ham !== null) return JSON.parse(ham);
    } catch (e) {}
    return ad in bellek ? JSON.parse(bellek[ad]) : bos;
  }
  function yaz(ad, deger) {
    bellek[ad] = JSON.stringify(deger);
    try { localStorage.setItem(ON_EK + ad, bellek[ad]); } catch (e) {}
  }
  function tamam(deger) { return Promise.resolve(deger); }
  function sade(ad) { return ad.trim().toLocaleLowerCase('tr'); }

  function isaretle(g) {
    if (g.tamamlandi && g.sayfa < g.tamamlandi) delete g.tamamlandi;
    if (!g.tamamlandi && g.hedef > 0 && g.sayfa > 0 && g.sayfa >= g.hedef) g.tamamlandi = g.hedef;
  }

  function sayfaDegistir(kitapId, gun, fark) {
    var kitaplar = oku('kitaplar', []);
    var kitap = kitaplar.filter(function (k) { return k.id === kitapId; })[0];
    var gunler = oku('gunler', {});
    var g = gunler[gun] || { sayfa: 0 };
    g.sayfa = Math.max(0, g.sayfa + fark);
    var hedef = oku('hedef', null);
    g.hedef = hedef === null ? 20 : hedef;
    isaretle(g);
    gunler[gun] = g;
    yaz('gunler', gunler);
    if (kitap) {
      kitap.sayfa = Math.max(0, kitap.sayfa + fark);
      yaz('kitaplar', kitaplar);
    }
    return tamam({ gun: g, kitap: kitap || null });
  }

  return {
    /* Aynı mekânda o an okuyan, giriş yapmış kişiler: [{ ad, kitap, sayfa, icecek, gorunum }]
       Üyelik bağlanana kadar kimse yok; uydurma kişi gösterilmez. */
    okurlariOku: function () { return tamam([]); },

    tercihleriOku: function () { return tamam(oku('tercihler', {})); },
    tercihYaz: function (alan, deger) {
      var t = oku('tercihler', {});
      t[alan] = deger;
      yaz('tercihler', t);
      return tamam();
    },

    kitaplariOku: function () { return tamam(oku('kitaplar', [])); },
    /* Aynı adda kitap varsa yenisini açmaz, onu döndürür. */
    kitapEkle: function (yeni) {
      var kitaplar = oku('kitaplar', []);
      var eski = kitaplar.filter(function (k) { return sade(k.ad) === sade(yeni.ad); })[0];
      if (eski) return tamam(eski);
      var kitap = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        ad: yeni.ad.trim(),
        yazar: (yeni.yazar || '').trim(),
        toplam: yeni.toplam || null,
        sayfa: yeni.sayfa || 0
      };
      kitaplar.unshift(kitap);
      yaz('kitaplar', kitaplar);
      return tamam(kitap);
    },
    kitapKaldir: function (id) {
      yaz('kitaplar', oku('kitaplar', []).filter(function (k) { return k.id !== id; }));
      return tamam();
    },

    /* Hiç seçilmediyse null, kullanıcı hedefi kaldırdıysa 0 */
    hedefOku: function () { return tamam(oku('hedef', null)); },
    hedefYaz: function (hedef, gun) {
      yaz('hedef', hedef);
      var gunler = oku('gunler', {});
      if (gunler[gun]) { gunler[gun].hedef = hedef; isaretle(gunler[gun]); yaz('gunler', gunler); }
      return tamam();
    },

    gunOku: function (gun) { return tamam(oku('gunler', {})[gun] || { sayfa: 0, hedef: null }); },
    /* Yalnızca o günün sayısını siler; kitaplarda kalınan sayfa değişmez */
    gunSifirla: function (gun) {
      var gunler = oku('gunler', {});
      delete gunler[gun];
      yaz('gunler', gunler);
      return tamam();
    },
    gunleriOku: function () { return tamam(oku('gunler', {})); },
    sayfaEkle: function (kitapId, gun) { return sayfaDegistir(kitapId, gun, 1); },
    sayfaGeriAl: function (kitapId, gun) { return sayfaDegistir(kitapId, gun, -1); }
  };
})();
