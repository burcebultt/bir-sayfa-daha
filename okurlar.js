/* Diğer okurlar: aynı mekânda, arka masalarda oturan kişiler.
   Kim olduklarını veri.js söyler; burada yalnızca çizilir, sayfa çevirir ve adlarını gösterirler.
   Çizim 240 x 250 birimlik kutuda, ışık sağdan gelir. Sağdaki masalar CSS'te aynalanır ki ışık hep lambadan gelsin. */
var Okurlar = (function () {
  'use strict';

  var TEN = { acik: ['#f0c09a', '#b97a62'], bugday: ['#dca479', '#9c6348'], esmer: ['#a96f4c', '#6d432f'] };
  var YUZ = 'M86 98C84 58 156 58 154 98C155 124 144 138 130 144C123 147 117 147 110 144C96 138 85 124 86 98Z';
  var KISA_ARKA = '<path d="M120 46C90 46 78 72 83 108H157C162 72 150 46 120 46Z"/>';
  var KAKUL = '<path d="M84 100C80 60 102 48 122 48C146 48 160 64 156 100C144 94 134 84 128 70C118 86 102 96 84 100Z"/>';

  // [başın arkasında kalan, yüzün üstüne gelen]
  var SAC = {
    uzun: ['<path d="M120 42C78 42 68 84 73 120C76 146 62 162 78 170H162C178 162 164 146 167 120C172 84 162 42 120 42Z"/>', KAKUL],
    kisa: [KISA_ARKA, '<path d="M84 98C78 58 98 45 122 45C150 45 162 62 156 98C151 88 150 78 145 73C126 82 106 80 94 72C89 79 89 88 84 98Z"/>'],
    topuz: ['<circle cx="122" cy="35" r="18"/>' + KISA_ARKA, '<path d="M85 100C80 60 100 47 120 47C142 47 160 60 155 100C150 80 138 68 120 64C102 68 90 80 85 100Z"/>'],
    kivircik: ['<circle cx="82" cy="92" r="18"/><circle cx="78" cy="118" r="17"/><circle cx="158" cy="92" r="18"/><circle cx="162" cy="118" r="17"/><circle cx="84" cy="140" r="13"/><circle cx="156" cy="140" r="13"/><circle cx="120" cy="62" r="30"/>',
      '<circle cx="94" cy="68" r="17"/><circle cx="113" cy="59" r="18"/><circle cx="134" cy="60" r="18"/><circle cx="149" cy="73" r="14"/>'],
    ortu: ['<path d="M120 40C76 40 70 88 75 120C78 148 58 170 72 182C96 194 144 194 168 182C182 170 162 148 165 120C170 88 164 40 120 40Z"/>',
      '<path d="M120 40C76 40 70 90 78 124C84 152 104 160 120 160C136 160 156 152 162 124C170 90 164 40 120 40ZM120 62C146 62 154 82 152 102C150 126 138 144 120 144C102 144 90 126 88 102C86 82 94 62 120 62Z" fill-rule="evenodd"/>'],
    bere: [KISA_ARKA, '']
  };
  var BARDAK = {
    kahve: '<path d="M186 226H218C218 240 212 248 202 248C192 248 186 240 186 226Z" fill="#f0dfc6"/><path d="M218 230C228 229 227 242 214 241" fill="none" stroke="#f0dfc6" stroke-width="4"/>',
    cay: '<path d="M192 220C192 231 197 232 197 237C197 242 193 244 194 248H212C213 244 209 242 209 237C209 232 214 231 214 220Z" fill="#b8431f"/><path d="M192 220H214" stroke="#f0dfc6" stroke-opacity=".7" stroke-width="3"/>',
    kupa: '<rect x="188" y="220" width="27" height="28" rx="4" fill="#7b9b83"/><path d="M215 226C226 225 226 241 215 240" fill="none" stroke="#7b9b83" stroke-width="5"/>'
  };

  function ciz(o) {
    var g = o.gorunum;
    var ten = TEN[g.ten];
    var sac = SAC[g.sac];
    var renk = g.sacRenk;
    return '<svg viewBox="0 0 240 250" aria-hidden="true">' +
      '<path d="M54 156H186C194 156 198 162 198 170V330H42V170C42 162 46 156 54 156Z" fill="#33211b"/>' +
      '<g class="okur-nefes">' +
        '<path d="M104 160C70 164 44 176 38 210L32 262H208L202 210C196 176 170 164 136 160Z" fill="' + g.ust + '"/>' +
        '<path d="M104 160C70 164 44 176 38 210L32 262H112C92 232 92 190 104 160Z" fill="#1c0f10" opacity=".28"/>' +
        '<g class="okur-bas">' +
          '<g fill="' + renk + '">' + sac[0] + '</g>' +
          (g.sac === 'ortu' ? '' : '<path d="M107 132H133V162C126 170 114 170 107 162Z" fill="' + ten[1] + '"/>') +
          '<path d="' + YUZ + '" fill="' + ten[0] + '"/>' +
          '<path d="M86 98C84 72 104 64 118 66C100 84 98 120 112 145C96 138 85 124 86 98Z" fill="' + ten[1] + '" opacity=".5"/>' +
          (g.sakal ? '<path d="M86 104C90 116 98 122 108 121C114 118 126 118 132 121C142 122 150 116 154 104C155 128 144 142 130 147C123 150 117 150 110 147C96 142 85 128 86 104Z" fill="' + renk + '"/>' : '') +
          '<path d="M97 106C102 110 109 110 113 106M127 106C131 110 138 110 143 106" fill="none" stroke="#2a1a16" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M97 95C102 92 109 92 113 94M127 94C131 92 138 92 143 95" fill="none" stroke="' + (g.sac === 'ortu' ? '#4a3026' : renk) + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M120 112C123 116 123 119 119 120" fill="none" stroke="' + ten[1] + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M113 131C117 134 123 134 127 131" fill="none" stroke="#7d3c33" stroke-width="3" stroke-linecap="round"/>' +
          (g.gozluk ? '<g fill="none" stroke="#c9a063" stroke-width="2.6"><circle cx="105" cy="106" r="11.5"/><circle cx="135" cy="106" r="11.5"/><path d="M116.5 105H123.500"/></g>' : '') +
          '<g fill="' + renk + '">' + sac[1] + '</g>' +
          (g.sac === 'bere' ? '<path d="M83 82C80 46 102 34 120 34C138 34 160 46 157 82Z" fill="' + g.bere + '"/><rect x="80" y="74" width="80" height="17" rx="8" fill="' + g.bere + '"/><rect x="80" y="74" width="80" height="17" rx="8" fill="#1c0f10" opacity=".22"/>' : '') +
        '</g>' +
        '<path d="M50 196C42 232 52 244 80 226M190 196C198 232 188 244 160 226" fill="none" stroke="' + g.ust + '" stroke-width="27" stroke-linecap="round"/>' +
        '<path d="M50 196C42 232 52 244 80 226" fill="none" stroke="#1c0f10" stroke-opacity=".2" stroke-width="27" stroke-linecap="round"/>' +
        '<path d="M72 178C90 170 110 174 120 184C130 174 150 170 168 178V190L120 198L72 190Z" fill="#f4e4c8"/>' +
        '<path class="okur-yaprak" d="M120 186C130 175 150 171 166 178V190L120 198Z" fill="#fff3dc"/>' +
        '<path d="M70 182L119 192V243L72 233Z" fill="' + g.kapak + '"/><path d="M170 182L121 192V243L168 233Z" fill="' + g.kapak + '"/>' +
        '<path d="M70 182L119 192V243L72 233Z" fill="#1c0f10" opacity=".25"/><path d="M120 190V243" stroke="#1c0f10" stroke-opacity=".5" stroke-width="3"/>' +
        '<g fill="' + ten[0] + '"><rect x="66" y="207" width="24" height="10" rx="5"/><rect x="64" y="218" width="25" height="10" rx="5"/><rect x="150" y="207" width="24" height="10" rx="5"/><rect x="151" y="218" width="25" height="10" rx="5"/></g>' +
      '</g>' +
      '<path d="M108 258H132V480H108Z" fill="#2b1a15"/>' +
      '<rect x="-10" y="247" width="260" height="15" rx="5" fill="#4b2d20"/><rect x="-10" y="247" width="260" height="5" rx="2.5" fill="#8a5a3a"/>' +
      BARDAK[o.icecek] +
    '</svg>';
  }

  var azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  var kap = document.getElementById('okurlar');
  var etiket = document.getElementById('okur-etiket');
  var not = document.getElementById('okur-not');
  var oda = document.querySelector('.oda');
  var sira = 0;          // mekân hızlı değişirse eski cevap gelince yok sayılır
  var sayaclar = [];
  var secili = null;

  function yazEtiket() {
    etiket.querySelector('strong').textContent = secili.okur.ad;
    etiket.querySelector('span').textContent = secili.okur.kitap + ', ' + secili.okur.sayfa + '. sayfa';
    var r = secili.getBoundingClientRect();
    var cerceve = oda.getBoundingClientRect();
    var yari = etiket.offsetWidth / 2 + 12;
    etiket.style.left = Math.min(cerceve.width - yari, Math.max(yari, r.left + r.width / 2 - cerceve.left)) + 'px';
    etiket.style.top = r.top + r.height * .1 - cerceve.top + 'px';
  }
  function ac(dugme) {
    secili = dugme;
    etiket.hidden = false;
    yazEtiket();
  }
  function kapat() {
    secili = null;
    etiket.hidden = true;
  }
  function adla(d) {
    d.setAttribute('aria-label', d.okur.ad + (d.okur.ornek ? ', örnek okur' : '') + '. ' + d.okur.kitap + ', ' + d.okur.sayfa + '. sayfa');
  }

  function cevir(d) {
    if (!document.hidden) {
      d.okur.sayfa += 1;
      adla(d);
      if (d === secili) yazEtiket();
      if (!azHareket.matches && d.animate) {
        d.querySelector('.okur-yaprak').animate([
          { transform: 'scale(1, 1)' }, { transform: 'scale(.06, 2.1)', offset: .5 }, { transform: 'scale(-1, 1)' }
        ], { duration: 1500, easing: 'ease-in-out' });
      }
    }
    sirala(d, 28000 + Math.random() * 45000);
  }
  function sirala(d, sure) { d.sayac = setTimeout(function () { cevir(d); }, sure); }

  function yerlestir(liste) {
    sayaclar.forEach(function (d) { clearTimeout(d.sayac); });
    kapat();
    kap.textContent = '';
    sayaclar = liste.map(function (o, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'okur yer-' + (i + 1);
      d.okur = o;
      d.innerHTML = ciz(o); // yalnızca buradaki sabit çizimler ve veri.js'teki renkler; ad ve kitap textContent ile yazılır
      d.style.setProperty('--gecikme', -i * 1.3 + 's');
      adla(d);
      // Fare üstüne gelince, klavyeyle odaklanınca ya da dokununca adı görünür
      d.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') ac(d); });
      d.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') kapat(); });
      d.addEventListener('focus', function () { if (d.matches(':focus-visible')) ac(d); });
      d.addEventListener('blur', kapat);
      d.addEventListener('click', function () { ac(d); });
      kap.append(d);
      sirala(d, 6000 + i * 9000 + Math.random() * 6000);
      return d;
    });
    not.hidden = !liste.some(function (o) { return o.ornek; });
  }

  document.addEventListener('click', function (e) { if (secili && !e.target.closest('.okur')) kapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
  window.addEventListener('resize', kapat);

  function goster(mekan) {
    var bu = ++sira;
    var ilk = !kap.firstChild;
    kap.classList.add('gizli');
    kapat();
    return Veri.okurlariOku(mekan).then(function (liste) {
      setTimeout(function () {
        if (bu !== sira) return;
        yerlestir(liste);
        kap.classList.remove('gizli');
      }, ilk || azHareket.matches ? 0 : 900); // eski mekânın okurları kaybolunca
    });
  }

  return { goster: goster };
})();
