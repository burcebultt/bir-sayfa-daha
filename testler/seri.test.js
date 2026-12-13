// Çalıştırmak için: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../seri.js');
const H = require('../hesap.js');

const BAS = '2026-12-01';
// "x" okundu, "." okunmadı. İlk harf BAS günüdür, son harf bugündür.
function kur(desen) {
  const gunler = {};
  [...desen].forEach((h, i) => { if (h === 'x') gunler[S.gunKaydir(BAS, i)] = { sayfa: 1, hedef: 20 }; });
  return S.hesapla(gunler, S.gunKaydir(BAS, desen.length - 1));
}

test('hiç kayıt yoksa seri 0, hak hazır', () => {
  const s = S.hesapla({}, BAS);
  assert.equal(s.seri, 0); assert.equal(s.hak, true); assert.equal(s.bugunOkundu, false);
});

test('üst üste günler sayılır, 1 sayfa yeter', () => {
  assert.equal(kur('x').seri, 1);
  assert.equal(kur('xxxxx').seri, 5);
});

test('bugün henüz okunmadıysa seri bozulmaz, hak harcanmaz', () => {
  const s = kur('xxx.');
  assert.equal(s.seri, 3); assert.equal(s.hak, true); assert.equal(s.bugunOkundu, false);
});

test('bir gün kaçınca dondurma hakkı seriyi korur', () => {
  const s = kur('xxx.x');
  assert.equal(s.seri, 4); assert.equal(s.hak, false);
  assert.deepEqual(s.donan, ['2026-12-04']);
});

test('dondurulan gün seriyi artırmaz', () => {
  assert.equal(kur('xxx..').seri, 3);
});

test('üst üste iki gün kaçınca seri sıfırlanır', () => {
  assert.equal(kur('xxx...').seri, 0);
  assert.equal(kur('xxx..x').seri, 1);
});

test('hak yenilenmeden ikinci kez kaçınca seri sıfırlanır', () => {
  assert.equal(kur('xx.xxxxxx.x').seri, 1); // arada yalnızca 6 gün
});

test('7 gün üst üste okuyunca hak yenilenir ve yeniden korur', () => {
  const s = kur('xx.xxxxxxx');
  assert.equal(s.hak, true); assert.equal(s.seri, 9);
  const t = kur('xx.xxxxxxx.x');
  assert.equal(t.seri, 10); assert.equal(t.hak, false); assert.equal(t.donan.length, 2);
});

test('hakkın yenilenmesine kalan gün', () => {
  assert.equal(kur('xx.x').hakKalan, 6);
  assert.equal(kur('xx.xxxxxxx').hakKalan, 0);
});

test('geri alınıp 0 sayfaya inen gün okunmuş sayılmaz', () => {
  assert.equal(S.hesapla({ [BAS]: { sayfa: 0, hedef: 20 } }, BAS).seri, 0);
});

test('gelecekteki kayıtlar yok sayılır', () => {
  const s = S.hesapla({ '2026-12-01': { sayfa: 3 }, '2026-12-09': { sayfa: 3 } }, '2026-12-01');
  assert.equal(s.seri, 1);
});

test('ay, yıl ve artık yıl geçişleri', () => {
  assert.equal(S.gunKaydir('2026-12-31', 1), '2027-01-01');
  assert.equal(S.gunKaydir('2028-02-28', 1), '2028-02-29');
  const g = { '2026-12-30': { sayfa: 1 }, '2026-12-31': { sayfa: 1 }, '2027-01-01': { sayfa: 1 } };
  assert.equal(S.hesapla(g, '2027-01-01').seri, 3);
});

test('İstanbul gece yarısının iki yanındaki okuma iki ayrı gündür', () => {
  const g = {};
  for (const an of ['2026-12-13T20:59:00Z', '2026-12-13T21:01:00Z']) g[H.gunAnahtari(new Date(an))] = { sayfa: 1 };
  assert.equal(S.hesapla(g, '2026-12-14').seri, 2);
});

test('hedefin tamamlandığı günler ve ödüller', () => {
  const g = {
    '2026-12-01': { sayfa: 20, hedef: 20 },
    '2026-12-02': { sayfa: 5, hedef: 20 },
    '2026-12-03': { sayfa: 10, hedef: 50, tamamlandi: 10 } // tamamladıktan sonra hedefini büyüttü
  };
  assert.equal(S.tamamlananGun(g, '2026-12-03'), 2);
  assert.deepEqual(S.acilanlar(2).map(o => o.id), ['bitki']);
  assert.deepEqual(S.acilanlar(30).map(o => o.id), ['bitki', 'salep', 'kazak', 'kedi', 'isiklar']);
  assert.equal(S.siradaki(2).id, 'salep');
  assert.equal(S.siradaki(30), null);
});

test('haftalık takvim pazartesiden başlar', () => {
  // 2026-12-16 çarşamba
  const g = { '2026-12-14': { sayfa: 2 } };
  const h = S.hafta(g, '2026-12-16', ['2026-12-15']);
  assert.deepEqual(h.map(x => x.durum), ['okundu', 'donduruldu', 'bugun', 'gelecek', 'gelecek', 'gelecek', 'gelecek']);
  assert.equal(h[0].gun, '2026-12-14');
  // pazar günü hâlâ aynı haftadadır
  assert.equal(S.hafta({}, '2026-12-20', [])[0].gun, '2026-12-14');
});
