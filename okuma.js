/* Kitap, günlük hedef, sayfa sayacı, seri, ödüller ve çıkış özeti. Sahneyi oda.js yönetir. */
var Okuma = (function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var VARSAYILAN_HEDEF = 20;

  var sahne;            // oda.js'in verdiği hareketler
  var kitap = null;
  var hedef = VARSAYILAN_HEDEF;
  var bugun = 0;
  var gun = Hesap.gunAnahtari(new Date());
  var gecmis = [];      // bu oturumda sayılanlar, geri almak için
  var baslangic = 0;
  var hazir = false;
  var mesgul = Promise.resolve();
  var seri = null;
  var tamamlanan = 0;
  var acikOduller = [];
  var gizliOduller = [];
  var gunler = {};

  function metin(id, t) { $(id).textContent = t; }

  function ciz() {
    var o = Hesap.ozet(bugun, hedef);
    metin('sayac-metin', bugun + (hedef ? ' / ' + hedef : '') + ' sayfa');
    $('sayac-cubuk').parentNode.hidden = !hedef;
    $('hedef-kaldir').hidden = !hedef;
    $('gun-sifirla').hidden = !bugun;
    $('hedef-alt').hidden = !hedef && !bugun;
    sifirlaSorma();
    metin('sayac-durum', o.tamam ? 'Hedefin tamam' : 'Bugün');
    $('sayac-cubuk').style.transform = 'scaleX(' + o.oran + ')';
    $('geri-al').hidden = !gecmis.length;
    metin('kitap-ad', kitap ? kitap.ad : 'Kitap seç');
    metin('kitap-yer', kitap ? (kitap.toplam ? kitap.sayfa + ' / ' + kitap.toplam : kitap.sayfa ? kitap.sayfa + '. sayfa' : '') : '');
    document.querySelectorAll('input[name="hedef"]').forEach(function (g) { g.checked = Number(g.value) === hedef; });
    metin('hedef-sayi', hedef ? hedef + ' sayfa' : 'Yok');
  }

  /* Seri ve ödülleri gün kayıtlarından yeniden hesapla. Yeni açılan ödülleri döndürür. */
  function seriyiYenile() {
    return Veri.gunleriOku().then(function (g) {
      gunler = g;
      seri = Seri.hesapla(g, gun);
      tamamlanan = sahne.onizle ? Infinity : Seri.tamamlananGun(g, gun);
      var onceki = acikOduller;
      var simdi = Seri.acilanlar(tamamlanan);
      acikOduller = simdi.map(function (o) { return o.id; });
      sahne.odulleriUygula(acikOduller, gizliOduller);
      metin('seri-sayi', seri.seri + ' gün');
      $('seri-dugme').setAttribute('aria-label', 'Serin ' + seri.seri + ' gün. Takvimi ve ödülleri aç');
      $('seri-dugme').classList.toggle('yandi', seri.bugunOkundu);
      return simdi.filter(function (o) { return onceki.indexOf(o.id) < 0; });
    });
  }

  function seriyiAc() {
    sirayla(gunuYenile).then(seriyiYenile).then(function () {
      metin('seri-baslik', seri.seri ? 'Serin ' + seri.seri + ' gün' : 'Serin bugün başlayabilir');
      var DURUM = { okundu: 'okundu', donduruldu: 'donduruldu', bos: 'okunmadı', bugun: 'bugün, henüz okunmadı', gelecek: 'henüz gelmedi' };
      $('hafta').textContent = '';
      Seri.hafta(gunler, gun, seri.donan).forEach(function (h) {
        var li = document.createElement('li');
        li.className = h.durum + (h.bugun ? ' simdi' : '');
        li.setAttribute('aria-label', h.ad + ', ' + DURUM[h.durum]);
        li.textContent = h.ad;
        $('hafta').append(li);
      });
      metin('seri-hak', seri.hak
        ? 'Dondurma hakkın hazır. Bir gün okuyamazsan serin bozulmaz.'
        : 'Dondurma hakkın kullanıldı. ' + seri.hakKalan + ' gün üst üste okuyunca yenilenir.');
      var sonraki = Seri.siradaki(tamamlanan);
      metin('odul-not', sonraki
        ? 'Günlük hedefini tamamladığın her gün seni bir sonrakine yaklaştırır. Seri bozulsa da ödüllerin kalır.'
        : 'Bütün ödülleri açtın.');
      odulleriCiz();
      if (!$('seri').open) $('seri').showModal();
    });
  }

  function odulleriCiz() {
    var ul = $('odul-liste');
    ul.textContent = '';
    Seri.ODULLER.forEach(function (o) {
      var acik = acikOduller.indexOf(o.id) >= 0;
      var li = document.createElement('li');
      li.className = acik ? 'acik' : '';
      var ad = document.createElement('span');
      ad.className = 'odul-ad';
      ad.textContent = o.ad;
      li.append(ad);
      if (acik && o.ayar) {
        var etiket = document.createElement('label');
        var kutu = document.createElement('input');
        kutu.type = 'checkbox';
        kutu.checked = gizliOduller.indexOf(o.id) < 0;
        kutu.setAttribute('aria-label', o.ad + ': ' + o.ayar);
        kutu.addEventListener('change', function () {
          gizliOduller = gizliOduller.filter(function (x) { return x !== o.id; });
          if (!kutu.checked) gizliOduller.push(o.id);
          Veri.tercihYaz('gizliOduller', gizliOduller);
          sahne.odulleriUygula(acikOduller, gizliOduller);
        });
        etiket.append(kutu, ' ' + o.ayar);
        li.append(etiket);
      } else {
        var durum = document.createElement('span');
        durum.className = 'odul-durum';
        durum.textContent = acik ? 'Açıldı' : (o.gun - tamamlanan) + ' hedef günü kaldı';
        li.append(durum);
      }
      ul.append(li);
    });
  }

  /* Gece yarısı geçtiyse yeni güne geç */
  function gunuYenile() {
    var simdi = Hesap.gunAnahtari(new Date());
    if (simdi === gun) return Promise.resolve();
    gun = simdi;
    return Veri.gunOku(gun).then(function (g) { bugun = g.sayfa; ciz(); return seriyiYenile(); });
  }

  var duyuruSayaci;
  function duyur(t) {
    clearTimeout(duyuruSayaci);
    metin('duyuru', '');
    setTimeout(function () { metin('duyuru', t); }, 50);
    duyuruSayaci = setTimeout(function () { metin('duyuru', ''); }, 8000);
  }

  /* Art arda basışlar sıraya girer, hiçbiri kaybolmaz */
  function sirayla(is) { mesgul = mesgul.then(is, is); return mesgul; }

  function sayfaSay() {
    if (!hazir) return;
    if (!kitap) { kitaplariAc('Saymaya başlamak için önce kitabını ekle.'); return; }
    sirayla(function () {
      if (kitap.toplam && kitap.sayfa >= kitap.toplam) {
        kitaplariAc('“' + kitap.ad + '” bitti. Sıradaki kitabını seç.');
        return;
      }
      return gunuYenile().then(function () { return Veri.sayfaEkle(kitap.id, gun); }).then(function (s) {
        var onceTamam = !hedef || bugun >= hedef;
        gecmis.push({ kitap: kitap.id, gun: gun });
        bugun = s.gun.sayfa;
        if (s.kitap) kitap = s.kitap;
        sahne.sayfaCevir();
        ciz();
        return seriyiYenile().then(function (yeni) {
          var haber = [];
          if (kitap.toplam && kitap.sayfa >= kitap.toplam) haber.push('“' + kitap.ad + '” bitti.');
          if (!onceTamam && bugun >= hedef) { haber.push('Günlük hedefin tamam, eline sağlık.'); sahne.kutla(); }
          yeni.forEach(function (o) { haber.push(o.haber); });
          if (haber.length) duyur(haber.join(' '));
        });
      });
    });
  }

  function geriAl() {
    sirayla(function () {
      var son = gecmis.pop();
      if (!son) return;
      return Veri.sayfaGeriAl(son.kitap, son.gun).then(function (s) {
        if (son.gun === gun) bugun = s.gun.sayfa;
        if (kitap && s.kitap && s.kitap.id === kitap.id) kitap = s.kitap;
        if (!gecmis.length) $('sayfa-say').focus();
        metin('duyuru', '');
        ciz();
        return seriyiYenile();
      });
    });
  }

  function hedefKoy(n) {
    n = Hesap.hedefDuzelt(n);
    if (!n) return;
    hedef = n;
    Veri.hedefYaz(hedef, gun).then(seriyiYenile);
    ciz();
  }

  function hedefKaldir() {
    hedef = 0;
    Veri.hedefYaz(0, gun).then(seriyiYenile);
    ciz();
    $('hedef-artir').focus();
  }

  /* Bugünü sıfırlamak geri alınamaz, bu yüzden ikinci basışta siler */
  function sifirlaSorma() {
    delete $('gun-sifirla').dataset.sor;
    metin('gun-sifirla', 'Bugünkü sayfaları sıfırla');
  }
  function gunSifirla() {
    if (!$('gun-sifirla').dataset.sor) {
      $('gun-sifirla').dataset.sor = '1';
      metin('gun-sifirla', bugun + ' sayfa silinsin mi?');
      return;
    }
    sirayla(function () {
      return Veri.gunSifirla(gun).then(function () {
        bugun = 0;
        gecmis = [];
        ciz();
        metin('duyuru', '');
        $('hedef-artir').focus();
        return seriyiYenile();
      });
    });
  }

  /* Kitaplar */
  function kitapSec(k) {
    kitap = k;
    Veri.tercihYaz('kitap', k ? k.id : null);
    ciz();
  }

  function kitaplariCiz() {
    return Veri.kitaplariOku().then(function (liste) {
      var ul = $('kitap-liste');
      ul.textContent = '';
      ul.hidden = !liste.length;
      liste.forEach(function (k) {
        var li = document.createElement('li');
        var sec = document.createElement('button');
        sec.type = 'button';
        sec.className = 'kitap-sec';
        if (kitap && kitap.id === k.id) sec.setAttribute('aria-current', 'true');
        var ad = document.createElement('span');
        ad.className = 'kitap-sec-ad';
        ad.textContent = k.ad;
        var alt = document.createElement('span');
        alt.className = 'kitap-sec-alt';
        var yer = k.toplam && k.sayfa >= k.toplam ? 'Bitti' : k.toplam ? k.sayfa + ' / ' + k.toplam + ' sayfa' : k.sayfa ? k.sayfa + '. sayfa' : 'Yeni başlıyor';
        alt.textContent = k.yazar ? k.yazar + ', ' + yer.toLocaleLowerCase('tr') : yer;
        sec.append(ad, alt);
        sec.addEventListener('click', function () { kitapSec(k); $('kitaplar').close(); });

        var kaldir = document.createElement('button');
        kaldir.type = 'button';
        kaldir.className = 'kitap-kaldir';
        kaldir.textContent = 'Kaldır';
        kaldir.setAttribute('aria-label', k.ad + ' kitabını kaldır');
        kaldir.addEventListener('click', function () {
          if (!kaldir.dataset.sor) {
            kaldir.dataset.sor = '1';
            kaldir.textContent = 'Emin misin?';
            kaldir.setAttribute('aria-label', k.ad + ' kaldırılsın mı? Onaylamak için tekrar bas');
            return;
          }
          Veri.kitapKaldir(k.id).then(function () {
            gecmis = gecmis.filter(function (g) { return g.kitap !== k.id; });
            if (kitap && kitap.id === k.id) kitapSec(null);
            ciz();
            return kitaplariCiz();
          }).then(function () { $('yeni-ad').focus(); });
        });
        li.append(sec, kaldir);
        ul.append(li);
      });
    });
  }

  function kitaplariAc(not) {
    metin('kitap-not', not || '');
    metin('kitap-hata', '');
    kitaplariCiz().then(function () { if (!$('kitaplar').open) $('kitaplar').showModal(); });
  }

  function kitapFormu(e) {
    e.preventDefault();
    var ad = $('yeni-ad').value.trim();
    var toplamHam = $('yeni-toplam').value.trim();
    var sayfaHam = $('yeni-sayfa').value.trim();
    var toplam = Hesap.sayiOku(toplamHam, 1, 20000);
    var sayfa = Hesap.sayiOku(sayfaHam, 0, 20000);
    function hata(t, id) { metin('kitap-hata', t); $(id).focus(); }
    if (!ad) return hata('Önce kitabının adını yaz.', 'yeni-ad');
    if (toplamHam && !toplam) return hata('Toplam sayfayı rakamla yaz, örneğin 160.', 'yeni-toplam');
    if (sayfaHam && sayfa === null) return hata('Kaldığın sayfayı rakamla yaz, örneğin 42.', 'yeni-sayfa');
    if (toplam && sayfa > toplam) return hata('Kaldığın sayfa, toplam sayfadan büyük olamaz.', 'yeni-sayfa');
    Veri.kitapEkle({ ad: ad, yazar: $('yeni-yazar').value, toplam: toplam, sayfa: sayfa }).then(function (k) {
      kitapSec(k);
      $('kitap-form').reset();
      $('kitaplar').close();
    });
  }

  /* Çıkış özeti */
  function ozetiAc() {
    sirayla(gunuYenile).then(function () {
      var o = Hesap.ozet(bugun, hedef);
      metin('ozet-baslik', o.baslik);
      metin('ozet-metin', o.metin);
      metin('ozet-oturum', Hesap.oturumMetni(gecmis.length, Date.now() - baslangic));
      metin('ozet-kitap', kitap && kitap.sayfa ? '“' + kitap.ad + '” kitabında ' + kitap.sayfa + '. sayfadasın.' : '');
      metin('ozet-seri', seri.bugunOkundu ? 'Serin ' + seri.seri + ' gün.' : seri.seri ? seri.seri + ' günlük serini sürdürmek için bugün 1 sayfa yeter.' : '');
      $('ozet-cubuk').parentNode.hidden = !hedef;
      $('ozet-cubuk').style.transform = 'scaleX(0)';
      $('ozet').showModal();
      requestAnimationFrame(function () { requestAnimationFrame(function () { $('ozet-cubuk').style.transform = 'scaleX(' + o.oran + ')'; }); });
    });
  }

  /* Karakter yerleşmeden önce: verileri yükle */
  function kur(kitapAdi, kitapId) {
    var kitapIsi = kitapAdi
      ? Veri.kitapEkle({ ad: kitapAdi })
      : Veri.kitaplariOku().then(function (l) { return l.filter(function (k) { return k.id === kitapId; })[0] || null; });
    return Promise.all([kitapIsi, Veri.hedefOku(), Veri.gunOku(gun)]).then(function (s) {
      kitapSec(s[0]);
      hedef = s[1] === null ? VARSAYILAN_HEDEF : s[1];
      bugun = s[2].sayfa;
      ciz();

      $('sayfa-say').addEventListener('click', sayfaSay);
      $('geri-al').addEventListener('click', geriAl);
      $('kitap-dugme').addEventListener('click', function () { kitaplariAc(); });
      $('kitap-form').addEventListener('submit', kitapFormu);
      $('cik').addEventListener('click', ozetiAc);
      $('seri-dugme').addEventListener('click', seriyiAc);
      document.querySelector('.marka').addEventListener('click', function (e) {
        if (hazir) { e.preventDefault(); ozetiAc(); }
      });
      document.querySelectorAll('input[name="hedef"]').forEach(function (g) {
        g.addEventListener('change', function () { hedefKoy(g.value); });
      });
      $('hedef-azalt').addEventListener('click', function () { hedefKoy((hedef || VARSAYILAN_HEDEF + 1) - 1); });
      $('hedef-artir').addEventListener('click', function () { hedefKoy((hedef || VARSAYILAN_HEDEF - 1) + 1); });
      $('hedef-kaldir').addEventListener('click', hedefKaldir);
      $('gun-sifirla').addEventListener('click', gunSifirla);
      document.querySelectorAll('[data-kapat]').forEach(function (d) {
        d.addEventListener('click', function () { d.closest('dialog').close(); });
      });
      document.addEventListener('keydown', function (e) {
        if (e.code !== 'Space' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        if (document.querySelector('dialog[open]') || e.target.closest('button, a, input, textarea, select')) return;
        e.preventDefault();
        sayfaSay();
      });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) sirayla(gunuYenile); });
      return { hedefSecilmemis: s[1] === null };
    });
  }

  return {
    /* Seçimler kurulmadan önce hangi ödüllerin açık olduğu bilinmeli */
    hazirla: function (s) {
      sahne = s;
      return Veri.tercihleriOku().then(function (t) {
        gizliOduller = Array.isArray(t.gizliOduller) ? t.gizliOduller : [];
        return seriyiYenile();
      });
    },
    kur: kur,
    basla: function (s) {
      sahne.sayfaCevir = s.sayfaCevir;
      sahne.kutla = s.kutla;
      hazir = true;
      baslangic = Date.now();
      if (!seri.bugunOkundu && seri.donan.indexOf(Seri.gunKaydir(gun, -1)) >= 0) {
        duyur('Dün okuyamadın, dondurma hakkın ' + seri.seri + ' günlük serini korudu.');
      }
    }
  };
})();
