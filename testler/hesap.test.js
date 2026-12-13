// Çalıştırmak için: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hesap.js');

test('gün İstanbul gece yarısında değişir', () => {
  assert.equal(H.gunAnahtari(new Date('2026-12-13T20:59:59Z')), '2026-12-13');
  assert.equal(H.gunAnahtari(new Date('2026-12-13T21:00:00Z')), '2026-12-14');
});

test('yıl sonu geçişi', () => {
  assert.equal(H.gunAnahtari(new Date('2026-12-31T21:00:00Z')), '2027-01-01');
});

test('özet: hedefe kalan', () => {
  const o = H.ozet(23, 35);
  assert.equal(o.baslik, 'Bugün 23 sayfa okudun.');
  assert.equal(o.metin, 'Hedefine 12 sayfa kaldı.');
  assert.equal(o.tamam, false);
});

test('özet: hedef tam ve aşılmış', () => {
  assert.equal(H.ozet(20, 20).tamam, true);
  assert.equal(H.ozet(31, 20).kalan, 0);
  assert.equal(H.ozet(31, 20).oran, 1);
});

test('özet: hiç sayfa yok', () => {
  assert.equal(H.ozet(0, 20).baslik, 'Bugün henüz sayfa saymadın.');
  assert.equal(H.ozet(0, 20).metin, 'Hedefine 20 sayfa kaldı.');
});

test('hedef sınırlar içinde kalır', () => {
  assert.equal(H.hedefDuzelt(0), 1);
  assert.equal(H.hedefDuzelt(9999), 500);
  assert.equal(H.hedefDuzelt('35'), 35);
  assert.equal(H.hedefDuzelt('abc'), null);
});

test('oturum metni', () => {
  assert.equal(H.oturumMetni(0, 600000), '');
  assert.equal(H.oturumMetni(8, 25 * 60000), 'Bu oturumda 8 sayfa, 25 dakika.');
  assert.equal(H.oturumMetni(1, 5000), 'Bu oturumda 1 sayfa.');
});

test('sayı kutuları', () => {
  assert.equal(H.sayiOku('', 1, 100), null);
  assert.equal(H.sayiOku('12', 1, 100), 12);
  assert.equal(H.sayiOku('1.5', 1, 100), null);
  assert.equal(H.sayiOku('-3', 1, 100), null);
});

test('hedef kaldırılınca özet hedeften söz etmez', () => {
  const o = H.ozet(12, 0);
  assert.equal(o.baslik, 'Bugün 12 sayfa okudun.');
  assert.deepEqual([o.tamam, o.oran, o.metin], [false, 0, '']);
});
