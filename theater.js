// The Village Toy Theater (backlog B23). Reads the Archive's playbill (every li.scene inside
// .playbill in index.html, newest first) and builds a paper toy theater above it: proscenium,
// curtains that sweep between scenes, a painted backdrop per scene (picked by the scene's
// data-backdrop), the scene's photo on a stick, a marquee title, the stage direction typing out,
// a ticket-stub reel (oldest at the left, newest at the right, so Rewind and the left arrow key
// both move left along it), Rewind/Forward, arrow keys and swipes.
// Toys: drums on the stage lip (Web Audio, synthesized; silent until a drum is first tapped),
// one toy per backdrop (the moon and its witches, the menorah, the golden mask, ...), a ticket
// shower at the curtain call and a stagehand who sometimes peeks out of the wings.
// The playbill stays the content: adding a scene is plain HTML. Without this file, the playbill
// shows as it is. Under prefers-reduced-motion: reduce, scenes swap instantly, nothing types,
// sweeps or showers.
(function () {
  'use strict';
  var archive = document.querySelector('.archive');
  var playbill = archive && archive.querySelector('.playbill');
  if (!playbill || !window.matchMedia || !document.body.closest) return;
  var items = [].slice.call(playbill.querySelectorAll('li.scene'));
  if (!items.length) return;

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return calm.matches; }
  var timers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearLater() { timers.forEach(clearTimeout); timers = []; }
  function txt(node) { return node ? node.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function q(sel, root) { return (root || theater).querySelector(sel); }

  // ── the scenes, read from the playbill ──
  var total = items.length;
  var scenes = items.map(function (li, i) {
    var body = li.querySelector('.scene-body');
    var act = li.closest('.act');
    var stub = li.querySelector('.stub');
    var when = stub ? [].map.call(stub.querySelectorAll('.stub-in > span'), txt).join(' ') : '';
    return {
      n: total - i,   // the playbill is newest first, so its first scene is the last in time
      backdrop: li.getAttribute('data-backdrop') || 'bare',
      title: txt(body.querySelector('.scene-title')),
      act: txt(act && act.querySelector('.act-label')),
      when: when,
      body: body,
      stub: stub
    };
  });
  var call = archive.querySelector('.curtain-call');

  // ── painted backdrops (viewBox 800 x 450, anchored at the bottom; keep the middle 600 busy) ──
  var SKY = '<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" focusable="false">';
  function dots(n, seed, fill, maxY) {
    var s = '', x = seed;
    for (var i = 0; i < n; i++) {
      x = (x * 9301 + 49297) % 233280;
      var px = (x / 233280) * 800;
      x = (x * 9301 + 49297) % 233280;
      var py = (x / 233280) * maxY;
      s += '<circle class="tw" style="--d:' + (i % 7) * 0.4 + 's" cx="' + px.toFixed(0) + '" cy="' + py.toFixed(0) + '" r="' + (1 + (i % 3) * 0.6) + '" fill="' + fill + '"/>';
    }
    return s;
  }
  function bulbs(y, sag, colors) {
    var s = '<path d="M-10 ' + y + ' Q200 ' + (y + sag) + ' 400 ' + y + ' T810 ' + y + '" stroke="#3a2a1a" stroke-width="2" fill="none"/>';
    for (var i = 0; i <= 20; i++) {
      // on a quadratic curve the wire sits at y + 2t(1 - t) * control offset; the second half mirrors the first
      var x = i * 40, t = (x % 400) / 400, yy = y + 2 * t * (1 - t) * sag * (x < 400 ? 1 : -1);
      s += '<circle class="tw" style="--d:' + (i % 5) * 0.3 + 's" cx="' + x + '" cy="' + (yy + 6).toFixed(0) + '" r="5" fill="' + colors[i % colors.length] + '"/>';
    }
    return s;
  }
  var BACKDROPS = {
    schoolyard: SKY +
      '<rect width="800" height="450" fill="#bfe6ee"/>' +
      '<g class="th-sun"><circle cx="660" cy="80" r="44" fill="#ffd25a"/><path d="M660 14v-22M660 146v22M594 80h-22M726 80h22M613 33l-15-15M707 127l15 15M707 33l15-15M613 127l-15 15" stroke="#f0a030" stroke-width="6" stroke-linecap="round"/></g>' +
      '<g fill="#5d9a5f"><circle cx="70" cy="230" r="60"/><circle cx="150" cy="215" r="70"/><circle cx="240" cy="235" r="55"/><circle cx="560" cy="228" r="62"/><circle cx="650" cy="236" r="55"/><circle cx="745" cy="220" r="70"/></g>' +
      '<rect y="246" width="800" height="54" fill="#4f8452"/>' +
      '<g stroke="#8b9698" stroke-width="2" opacity=".8"><path d="M0 262H800M0 300H800"/><path d="M0 262l38 38M38 262l-38 38M76 262l38 38M114 262l-38 38M152 262l38 38M190 262l-38 38M228 262l38 38M266 262l-38 38M304 262l38 38M342 262l-38 38M380 262l38 38M418 262l-38 38M456 262l38 38M494 262l-38 38M532 262l38 38M570 262l-38 38M608 262l38 38M646 262l-38 38M684 262l38 38M722 262l-38 38M760 262l38 38M798 262l-38 38"/></g>' +
      '<rect y="300" width="800" height="150" fill="#9a9894"/>' +
      '<path d="M90 450L200 300M710 450L600 300M0 395H800" stroke="#e9c544" stroke-width="7"/>' +
      '</svg>',
    menorah: SKY +
      '<rect width="800" height="450" fill="#f6dfb0"/>' +
      '<path d="M0 0H800V60H0Z" fill="#e7c88c"/><path d="M60 0l60 60M180 0l60 60M300 0l60 60M420 0l60 60M540 0l60 60M660 0l60 60" stroke="#d8b675" stroke-width="4"/>' +
      '<g fill="#e9b96a" stroke="#c98f3e" stroke-width="4"><path d="M30 300V150a70 70 0 0 1 140 0V300Z"/><path d="M630 300V150a70 70 0 0 1 140 0V300Z"/></g>' +
      '<g fill="#fff3d6"><path d="M48 300V158a52 52 0 0 1 104 0V300Z"/><path d="M648 300V158a52 52 0 0 1 104 0V300Z"/></g>' +
      '<path d="M0 104Q200 140 400 104T800 104" stroke="#2e7d4f" stroke-width="7" fill="none"/>' +
      '<rect y="300" width="800" height="150" fill="#e2c28a"/>' +
      '<path d="M0 340H800M0 385H800M0 430H800M100 300l-40 150M240 300l-20 150M400 300v150M560 300l20 150M700 300l40 150" stroke="#cfa868" stroke-width="3"/>' +
      '</svg>',
    moonyard: SKY +
      '<defs><linearGradient id="thNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2445"/><stop offset="1" stop-color="#433a6b"/></linearGradient></defs>' +
      '<rect width="800" height="450" fill="url(#thNight)"/>' + dots(46, 7, '#fff6e8', 230) +
      '<path d="M40 330C40 250 20 210 60 170C30 150 50 110 90 120C110 80 170 90 170 130C210 130 220 180 190 200C200 240 150 250 120 240V330Z" fill="#141a30"/>' +
      bulbs(70, 40, ['#ffd25a', '#e8721a', '#3ecfc3', '#f06292']) +
      '<rect y="300" width="800" height="150" fill="#2a2140"/>' +
      '<g fill="#5c3317"><path d="M0 250H800V310H0Z"/></g><path d="M40 250v60M100 250v60M160 250v60M220 250v60M280 250v60M340 250v60M400 250v60M460 250v60M520 250v60M580 250v60M640 250v60M700 250v60M760 250v60" stroke="#3a1f08" stroke-width="3"/>' +
      '</svg>',
    casa: SKY +
      '<defs><linearGradient id="thFold" x1="0" x2="1"><stop offset="0" stop-color="#7d1513"/><stop offset=".5" stop-color="#b3261e"/><stop offset="1" stop-color="#7d1513"/></linearGradient><pattern id="thFolds" width="60" height="450" patternUnits="userSpaceOnUse"><rect width="60" height="450" fill="url(#thFold)"/></pattern></defs>' +
      '<rect width="800" height="450" fill="url(#thFolds)"/>' +
      '<ellipse cx="420" cy="380" rx="300" ry="60" fill="#ffd25a" opacity=".35"/>' +
      '<rect y="360" width="800" height="90" fill="#6b3a17"/><path d="M0 372H800" stroke="#c98f3e" stroke-width="5"/>' +
      '</svg>',
    candles: SKY +
      '<rect width="800" height="450" fill="#f2c27a"/>' +
      '<rect x="90" y="50" width="200" height="160" fill="#f7a85a" stroke="#8a5a2b" stroke-width="10"/><path d="M190 50v160M90 130h200" stroke="#8a5a2b" stroke-width="7"/><circle cx="240" cy="170" r="26" fill="#ffd25a"/>' +
      '<path d="M0 0H800V30H0Z" fill="#e8a75c"/>' +
      '<rect y="320" width="800" height="130" fill="#7a4520"/><path d="M0 320H800" stroke="#5c3317" stroke-width="8"/>' +
      '<g><ellipse cx="120" cy="322" rx="34" ry="26" fill="#e8721a"/><path d="M120 296v-12" stroke="#4f8452" stroke-width="6"/><ellipse cx="180" cy="326" rx="22" ry="17" fill="#f0a030"/><path d="M180 309v-9" stroke="#4f8452" stroke-width="5"/></g>' +
      '<g transform="rotate(-6 680 320)"><rect x="620" y="300" width="120" height="26" fill="#fff6e8" stroke="#5c3317" stroke-width="3"/><path d="M632 309h90M632 317h70" stroke="#2eada3" stroke-width="3"/></g><path d="M600 330l70-24" stroke="#3a1f08" stroke-width="5" stroke-linecap="round"/>' +
      '</svg>',
    csun: SKY +
      '<rect width="800" height="450" fill="#2f3f63"/>' +
      '<path d="M0 0H800V40Q600 70 400 40T0 40Z" fill="#24314f"/>' +
      '<g stroke="#26355a" stroke-width="6"><path d="M80 40V300M200 40V300M320 40V300M440 40V300M560 40V300M680 40V300"/></g>' +
      '<rect y="300" width="800" height="150" fill="#a8743f"/><path d="M0 300H800" stroke="#6b3a17" stroke-width="8"/><path d="M0 340H800M0 385H800M0 430H800" stroke="#946233" stroke-width="3"/>' +
      '<g fill="#1d2338"><path d="M500 300v-60h44v60M500 270h44M510 300v40M538 300v40"/><path d="M600 300v-60h44v60M600 270h44M610 300v40M638 300v40"/><path d="M700 300v-60h44v60M700 270h44M710 300v40M738 300v40"/></g>' +
      '<g fill="#c2342a"><ellipse cx="522" cy="292" rx="16" ry="6"/><ellipse cx="622" cy="292" rx="16" ry="6"/><ellipse cx="722" cy="292" rx="16" ry="6"/></g>' +
      '</svg>',
    camp: SKY +
      '<rect width="800" height="450" fill="#cfeaf0"/>' +
      '<circle cx="120" cy="80" r="40" fill="#ffd25a"/>' +
      '<path d="M0 260Q200 170 420 240T800 220V320H0Z" fill="#7fb36f"/><path d="M0 300Q260 240 520 290T800 280V450H0Z" fill="#5d9a5f"/>' +
      '<g><path d="M80 330L150 220L220 330Z" fill="#e8721a"/><path d="M150 220L150 330" stroke="#8a3d0c" stroke-width="4"/><path d="M130 330L150 290L170 330Z" fill="#7a2f08"/></g>' +
      '<path d="M0 120Q200 175 400 120T800 120" stroke="#5c3317" stroke-width="2" fill="none"/>' +
      '<g><path d="M30 130l14 30 14-30Z" fill="#c2342a"/><path d="M110 148l14 30 14-30Z" fill="#2eada3"/><path d="M190 158l14 30 14-30Z" fill="#ffd25a"/><path d="M270 152l14 30 14-30Z" fill="#e8721a"/><path d="M350 132l14 30 14-30Z" fill="#c2342a"/><path d="M430 122l14 30 14-30Z" fill="#2eada3"/><path d="M510 140l14 30 14-30Z" fill="#ffd25a"/><path d="M590 158l14 30 14-30Z" fill="#e8721a"/><path d="M670 150l14 30 14-30Z" fill="#c2342a"/><path d="M750 128l14 30 14-30Z" fill="#2eada3"/></g>' +
      '</svg>',
    lacma: SKY +
      '<defs><linearGradient id="thDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0dc"/><stop offset="1" stop-color="#f7d9a8"/></linearGradient></defs>' +
      '<rect width="800" height="450" fill="url(#thDusk)"/>' +
      '<path d="M0 260V200H40V150H70V210H110V120H150V180H190V90H230V170H260V140H300V200H340V160H380V230H420V110H460V190H500V150H540V200H580V130H620V210H660V170H700V140H740V200H800V260Z" fill="#8b8fa3"/>' +
      '<g stroke="#5a6b5a" stroke-width="5" fill="none"><path d="M60 260V120M560 260V100"/></g><g fill="#4f8452"><circle cx="60" cy="116" r="22"/><circle cx="560" cy="96" r="24"/></g>' +
      '<rect y="260" width="800" height="190" fill="#ddd2c0"/><path d="M0 300H800M0 350H800M0 410H800" stroke="#cbbfa9" stroke-width="3"/>' +
      '</svg>',
    stars: SKY +
      '<defs><linearGradient id="thDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121c38"/><stop offset="1" stop-color="#2a3b6a"/></linearGradient></defs>' +
      '<rect width="800" height="450" fill="url(#thDeep)"/>' + dots(70, 3, '#fff6e8', 300) +
      '<path d="M0 360Q400 330 800 360V450H0Z" fill="#0e1428"/>' +
      '<path d="M250 450V360C250 330 262 318 270 300C276 292 270 284 276 278C282 270 278 262 286 258L296 264C300 252 296 240 300 232C292 222 296 206 312 200C330 194 344 206 344 226C344 260 330 300 340 330V450Z" fill="#0b0f1e"/>' +
      '<path d="M550 450V360C550 330 538 318 530 300C524 292 530 284 524 278C518 270 522 262 514 258L504 264C500 252 504 240 500 232C508 222 504 206 488 200C470 194 456 206 456 226C456 260 470 300 460 330V450Z" fill="#0b0f1e"/>' +
      '</svg>',
    founding: SKY +
      '<rect width="800" height="450" fill="#f6c48f"/>' +
      bulbs(50, 30, ['#ffd25a', '#fff6e8']) +
      '<g><rect x="200" y="90" width="400" height="200" fill="#e9d6b2"/>' +
      (function () {
        var s = '', c = ['#2eada3', '#e8721a', '#f0a030', '#176f67', '#c2342a', '#3ecfc3'];
        for (var r = 0; r < 8; r++) for (var k = 0; k < 16; k++) s += '<rect x="' + (204 + k * 24.6) + '" y="' + (94 + r * 24.4) + '" width="20" height="20" fill="' + c[(r * 5 + k * 3) % 6] + '" opacity=".85"/>';
        return s;
      })() + '</g>' +
      '<rect y="290" width="800" height="160" fill="#7fae66"/>' +
      '<path d="M120 330H680L700 372H100Z" fill="#a8743f"/><path d="M100 372H700V392H100Z" fill="#6b3a17"/>' +
      '</svg>',
    bare: SKY +
      '<rect width="800" height="450" fill="#3a2414"/><rect y="320" width="800" height="130" fill="#a8743f"/>' +
      '</svg>'
  };

  // ── toys, one per backdrop; each is built fresh when its scene goes up ──
  var note; // the prompter's note on the stage lip, which toys write into
  function say(s) { note.textContent = s; }
  var witches = 0;
  var TOYS = {
    moonyard: function (box) {
      var moon = el('button', 'th-toy th-moon',
        '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="46" fill="#fff3c4"/><circle cx="34" cy="38" r="9" fill="#efdd9f"/><circle cx="62" cy="64" r="12" fill="#efdd9f"/><circle cx="66" cy="32" r="5" fill="#efdd9f"/><path class="th-moon-eye" d="M30 56q6 5 12 0M58 44q6 5 12 0" stroke="#8a6d2b" stroke-width="3" fill="none" stroke-linecap="round"/></svg>');
      moon.type = 'button';
      moon.setAttribute('aria-label', 'The full moon. Press it to send a witch across the sky.');
      box.appendChild(moon);
      later(function () { moon.classList.add('up'); }, still() ? 0 : 350);
      moon.addEventListener('click', function () {
        witches = witches >= 50 ? 1 : witches + 1;
        say(witches === 50 ? '[All fifty witches are airborne. The Village glows.]' : '[Witch ' + witches + ' of 50 takes off.]');
        whoosh();
        if (still()) return;
        var w = el('span', 'th-witch',
          '<svg viewBox="0 0 120 60" aria-hidden="true" focusable="false"><path d="M8 44L104 36" stroke="#3a1f08" stroke-width="4" stroke-linecap="round"/><path d="M96 30l22 4-22 10z" fill="#c98f3e"/><path d="M44 42q6-20 22-18q10 2 8 18z" fill="#1b1030"/><circle cx="60" cy="18" r="7" fill="#1b1030"/><path d="M50 14l12-14 6 16z" fill="#1b1030"/><path d="M46 14h28" stroke="#1b1030" stroke-width="4"/></svg>');
        w.style.setProperty('--y', (10 + Math.random() * 30).toFixed(0) + '%');
        box.appendChild(w);
        setTimeout(function () { w.remove(); }, 3200);
      });
    },
    menorah: function (box) {
      var arms = '';
      var xs = [10, 20, 30, 40, 60, 70, 80, 90];
      xs.forEach(function (x, i) {
        arms += '<path d="M' + x + ' 52Q' + x + ' 76 50 78" stroke="#c98f3e" stroke-width="3" fill="none"/>' +
          '<rect x="' + (x - 2) + '" y="38" width="4" height="14" fill="#fff6e8"/>' +
          '<path class="fl" style="--i:' + i + '" d="M' + x + ' 37c-3-4-1-8 0-11c1 3 3 7 0 11z" fill="#ffb02e"/>';
      });
      var m = el('button', 'th-toy th-menorah',
        '<svg viewBox="0 0 100 110" aria-hidden="true" focusable="false">' + arms +
        '<path d="M50 30V96M36 100h28" stroke="#c98f3e" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="47" y="18" width="6" height="14" fill="#fff6e8"/><path class="fl sh" d="M50 17c-4-5-1-10 0-13c1 3 4 8 0 13z" fill="#ffb02e"/></svg>');
      m.type = 'button';
      m.setAttribute('aria-label', 'The grand menorah. Press it to light the candles again.');
      box.appendChild(m);
      var mine = [];
      function light() {
        mine.forEach(clearTimeout);
        mine = [];
        var fl = m.querySelectorAll('.fl');
        [].forEach.call(fl, function (f) { f.classList.remove('on'); });
        if (still()) {
          [].forEach.call(fl, function (f) { f.classList.add('on'); });
          say('[The shamash lights all eight candles.]');
          return;
        }
        m.querySelector('.sh').classList.add('on');
        say('[The shamash is lit.]');
        [].forEach.call(m.querySelectorAll('.fl:not(.sh)'), function (f, i) {
          mine.push(later(function () {
            f.classList.add('on');
            chime(i);
            say(i === 7 ? '[All eight candles burn. Enter the drums.]' : '[Candle ' + (i + 1) + ' of 8.]');
          }, 700 + i * 420));
        });
      }
      later(light, still() ? 0 : 600);
      m.addEventListener('click', light);
    },
    casa: function (box) {
      var b = el('button', 'th-toy th-mask',
        '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="th-face"><circle cx="50" cy="52" r="30" fill="#e0a77a"/><circle cx="40" cy="48" r="3" fill="#3a1f08"/><circle cx="60" cy="48" r="3" fill="#3a1f08"/><path d="M38 62q12 10 24 0" stroke="#3a1f08" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
        '<g class="th-gold"><path d="M18 40Q50 20 82 40Q84 70 50 84Q16 70 18 40Z" fill="#e9b93a" stroke="#a8741a" stroke-width="3"/><path d="M30 46q8-6 16 0q-8 6-16 0zM54 46q8-6 16 0q-8 6-16 0z" fill="#5c3317"/><path d="M40 68q10-6 20 0" stroke="#a8741a" stroke-width="3" fill="none"/></g></svg>');
      b.type = 'button';
      b.setAttribute('aria-label', 'The golden mask. Press it to lift the mask.');
      b.setAttribute('aria-pressed', 'false');
      box.appendChild(b);
      b.addEventListener('click', function () {
        var up = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(up));
        say(up ? '[The mask lifts. Underneath, a real face, smiling.]' : '[The mask goes back on. Places, please.]');
      });
    },
    stars: function (box) {
      var pts = [[18, 30], [30, 18], [44, 26], [50, 12], [58, 26], [72, 18], [84, 32]];
      var lines = '', st = '';
      pts.forEach(function (p, i) {
        st += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#ffd25a"/>';
        if (i) lines += '<path class="seg" d="M' + pts[i - 1][0] + ' ' + pts[i - 1][1] + 'L' + p[0] + ' ' + p[1] + '" stroke="#ffd25a" stroke-width=".7"/>';
      });
      var b = el('button', 'th-toy th-stars', '<svg viewBox="0 0 100 44" aria-hidden="true" focusable="false">' + lines + st + '</svg>');
      b.type = 'button';
      b.setAttribute('aria-label', 'A sky full of stars. Press it to connect the next star.');
      box.appendChild(b);
      var done = 0;
      b.addEventListener('click', function () {
        var segs = b.querySelectorAll('.seg');
        if (done >= segs.length) { [].forEach.call(segs, function (s) { s.classList.remove('on'); }); done = 0; say('[The sky goes back to stars.]'); return; }
        segs[done].classList.add('on');
        done += 1;
        chime(done);
        say(done === segs.length ? '[A constellation: two people, one sky.]' : '[Star ' + (done + 1) + ' of ' + (segs.length + 1) + ' connected.]');
      });
    },
    candles: function (box) {
      var c = '';
      [[14, 40], [34, 28], [54, 46], [74, 34]].forEach(function (p, i) {
        c += '<rect x="' + (p[0] - 4) + '" y="' + p[1] + '" width="8" height="' + (70 - p[1]) + '" fill="#fff6e8" stroke="#e8c79a"/>' +
          '<path class="fl on" style="--i:' + i + '" d="M' + p[0] + ' ' + (p[1] - 1) + 'c-4-5-1-10 0-13c1 3 4 8 0 13z" fill="#ffb02e"/>' +
          '<path class="smoke" d="M' + p[0] + ' ' + (p[1] - 4) + 'q-4-6 0-12q4-6 0-12" stroke="#8b8fa3" stroke-width="1.6" fill="none"/>';
      });
      var b = el('button', 'th-toy th-candles', '<svg viewBox="0 0 90 72" aria-hidden="true" focusable="false">' + c + '</svg>');
      b.type = 'button';
      b.setAttribute('aria-label', 'Candles on the studio table. Press them to blow them out.');
      b.setAttribute('aria-pressed', 'false');
      box.appendChild(b);
      b.addEventListener('click', function () {
        var out = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(out));
        b.setAttribute('aria-label', out ? 'Candles on the studio table, blown out. Press them to light them again.' : 'Candles on the studio table. Press them to blow them out.');
        say(out ? '[Make a wish. Write it down.]' : '[Candles lit again. Pens out.]');
      });
    },
    founding: function (box) {
      var stage = q('.th-stage');
      stage.classList.add('dim');
      var b = el('button', 'th-toy th-cord', '<span aria-hidden="true"></span>');
      b.type = 'button';
      b.setAttribute('aria-label', 'A pull cord for the lights');
      b.setAttribute('aria-pressed', 'false');
      box.appendChild(b);
      function lights(on) {
        stage.classList.toggle('dim', !on);
        b.setAttribute('aria-pressed', String(on));
        say(on ? '[Lights up.]' : '[Lights down. Somebody find the switch.]');
      }
      later(function () { lights(true); }, still() ? 0 : 900);
      b.addEventListener('click', function () {
        b.classList.remove('pull'); void b.offsetWidth; b.classList.add('pull');
        lights(stage.classList.contains('dim'));
      });
    },
    schoolyard: function (box) {
      var d = '';
      for (var i = 0; i < 5; i++) d += '<g class="dr" style="--i:' + i + '"><rect x="' + (4 + i * 20) + '" y="12" width="14" height="34" rx="3" fill="#c2342a"/><circle cx="' + (8 + i * 20) + '" cy="24" r="1.6" fill="#3a1f08"/><circle cx="' + (14 + i * 20) + '" cy="24" r="1.6" fill="#3a1f08"/><path d="M' + (7 + i * 20) + ' 30q4 5 8 0" stroke="#3a1f08" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="' + (11 + i * 20) + '" cy="12" rx="7" ry="2.5" fill="#e9d6b2"/></g>';
      var b = el('button', 'th-toy th-row', '<svg viewBox="0 0 104 48" aria-hidden="true" focusable="false">' + d + '</svg>');
      b.type = 'button';
      b.setAttribute('aria-label', 'A row of five red drums. Press it so everyone gets a turn.');
      box.appendChild(b);
      b.addEventListener('click', function () {
        var g = b.querySelectorAll('.dr');
        say('[Everyone gets a turn.]');
        [].forEach.call(g, function (x, i) {
          later(function () {
            x.classList.remove('go'); void x.getBoundingClientRect(); x.classList.add('go');
            if (ac) hit(i % 2 ? 1 : 0, 0.5);
          }, still() ? 0 : i * 170);
        });
      });
    },
    csun: function (box) {
      var b = el('button', 'th-toy th-spot', '<span aria-hidden="true"></span>');
      b.type = 'button';
      b.setAttribute('aria-label', 'The stage spotlight. Press it to move it to the next teacher.');
      box.appendChild(b);
      var at = 0;
      b.addEventListener('click', function () {
        at = (at + 1) % 3;
        b.style.setProperty('--at', at);
        say('[Spotlight on teacher ' + (at + 1) + ' of 3. Each one is handed a drum.]');
      });
    },
    camp: function (box) {
      var b = el('button', 'th-toy th-flag', '<svg viewBox="0 0 40 120" aria-hidden="true" focusable="false"><path d="M6 4V118" stroke="#5c3317" stroke-width="4"/><path class="fly" d="M8 92h28l-8 9 8 9H8z" fill="#c2342a"/></svg>');
      b.type = 'button';
      b.setAttribute('aria-label', 'The camp flagpole. Press it to run the flag up.');
      b.setAttribute('aria-pressed', 'false');
      box.appendChild(b);
      b.addEventListener('click', function () {
        var up = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(up));
        say(up ? '[The flag goes up. Special Camp joins the Village.]' : '[The flag comes down for the night.]');
      });
    },
    lacma: function (box) {
      var l = '';
      for (var i = 0; i < 9; i++) l += '<g class="lamp" style="--i:' + i + '"><path d="M' + (6 + i * 11) + ' 70V18" stroke="#6f7480" stroke-width="2.4"/><circle cx="' + (6 + i * 11) + '" cy="14" r="4.4" fill="#fff6e8"/></g>';
      var b = el('button', 'th-toy th-lamps', '<svg viewBox="0 0 100 72" aria-hidden="true" focusable="false">' + l + '</svg>');
      b.type = 'button';
      b.setAttribute('aria-label', 'Rows of old street lamps on the museum plaza. Press them to light them.');
      b.setAttribute('aria-pressed', 'false');
      box.appendChild(b);
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on));
        say(on ? '[The lamps come on, one by one. Four hundred strangers gather.]' : '[Lamps off. The skyline takes the stage.]');
      });
    }
  };

  // ── sound: synthesized, and silent until a drum is first tapped ──
  var ac = null;
  function audio(start) {
    if (!ac && start) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { ac = new AC(); } catch (e) { ac = null; } }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function hit(kind, vol) {
    var a = audio(false);
    if (!a) return;
    var t = a.currentTime + 0.005, v = vol || 1;
    var f0 = [150, 330, 520][kind], f1 = [50, 190, 330][kind], dur = [0.6, 0.32, 0.14][kind];
    var o = a.createOscillator(), g = a.createGain();
    o.type = kind === 0 ? 'sine' : 'triangle';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.8 * v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
    if (kind > 0) noise(kind === 2 ? 2200 : 900, kind === 2 ? 0.5 * v : 0.2 * v, 0.09);
  }
  function noise(freq, vol, dur, sweep) {
    var a = audio(false);
    if (!a) return;
    var t = a.currentTime + 0.005, len = Math.floor(a.sampleRate * dur);
    var buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    var src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf;
    bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(freq, t);
    if (sweep) bp.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    g.gain.value = vol;
    src.connect(bp); bp.connect(g); g.connect(a.destination);
    src.start(t);
  }
  function whoosh() { noise(400, 0.25, 0.7, 2400); }
  function chime(i) {
    var a = audio(false);
    if (!a) return;
    var t = a.currentTime + 0.005, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine';
    o.frequency.value = [523, 587, 659, 698, 784, 880, 988, 1047][i % 8];
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + 1);
  }

  // ── build the theater ──
  var DRUMS = [
    ['Play the big drum', 'Boom!', '#c2342a'],
    ['Play the middle drum', 'Tum!', '#e8721a'],
    ['Play the little drum', 'Tak!', '#2eada3']
  ];
  var drumHtml = DRUMS.map(function (d, i) {
    return '<button type="button" class="th-drum th-drum-' + i + '" data-drum="' + i + '" aria-label="' + d[0] + '">' +
      '<svg viewBox="0 0 60 64" aria-hidden="true" focusable="false"><ellipse cx="30" cy="12" rx="24" ry="8" fill="#e9d6b2" stroke="#5c3317" stroke-width="2.5"/>' +
      '<path d="M6 12v6q4 22 14 30v10h20V48q10-8 14-30v-6" fill="' + d[2] + '" stroke="#5c3317" stroke-width="2.5"/>' +
      '<path d="M10 20l10 22M20 20l10 22M30 20l10 22M40 20l10 22" stroke="#5c3317" stroke-width="1.5" opacity=".55"/></svg>' +
      '<span class="th-pop" aria-hidden="true">' + d[1] + '</span></button>';
  }).join('');

  var theater = el('div', 'theater');
  theater.setAttribute('role', 'region');
  theater.setAttribute('aria-label', 'The Village Toy Theater: Season One, newest scene first');
  theater.innerHTML =
    '<div class="th-frame">' +
      '<p class="th-arch" aria-hidden="true"><span>Takes a Village &middot; Season One</span></p>' +
      '<div class="th-marquee"><div class="th-board"><p class="th-act"></p><h3 class="th-title"></h3></div></div>' +
      '<div class="th-stage">' +
        '<div class="th-backdrop" aria-hidden="true"></div>' +
        '<div class="th-cutout"></div>' +
        '<div class="th-toys"></div>' +
        '<div class="th-shower" aria-hidden="true"></div>' +
        '<div class="th-curtain th-curtain-l" aria-hidden="true"></div><div class="th-curtain th-curtain-r" aria-hidden="true"></div>' +
        '<div class="th-bow" aria-hidden="true"><p class="th-bow-title"></p><p class="th-bow-text"></p></div>' +
        '<div class="th-valance" aria-hidden="true"></div>' +
        '<span class="th-stagehand" aria-hidden="true"><svg viewBox="0 0 60 90" focusable="false"><circle cx="30" cy="26" r="18" fill="#e0a77a"/><path d="M10 20q20-24 40 0z" fill="#2a2140"/><circle cx="24" cy="28" r="2.6" fill="#3a1f08"/><circle cx="37" cy="28" r="2.6" fill="#3a1f08"/><path d="M24 37q6 4 12 0" stroke="#3a1f08" stroke-width="2.4" fill="none"/><path d="M8 90V60q22-14 44 0v30z" fill="#2a2140"/><path d="M48 62l10-18" stroke="#e0a77a" stroke-width="7" stroke-linecap="round"/></svg><span class="th-psst">Psst!</span></span>' +
      '</div>' +
      '<div class="th-lip"><div class="th-drums">' + drumHtml + '</div><p class="th-note" aria-live="polite">[Tap the drums.]</p></div>' +
    '</div>' +
    '<div class="th-controls">' +
      '<button type="button" class="th-lever th-rew"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 6L3 12l8 6zM21 6l-8 6 8 6z" fill="currentColor"/></svg><span>Rewind</span></button>' +
      '<p class="th-count"></p>' +
      '<button type="button" class="th-lever th-fwd"><span>Forward</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13 6l8 6-8 6zM3 6l8 6-8 6z" fill="currentColor"/></svg></button>' +
    '</div>' +
    '<p class="th-reel-cue">[Every ticket from the season, first to latest. Pick one to see its scene.]</p>' +
    '<ol class="th-reel"></ol>' +
    '<div class="th-program"></div>' +
    '<p class="th-sr" aria-live="polite"></p>';

  var masthead = archive.querySelector('.archive-masthead');
  masthead.parentNode.insertBefore(theater, masthead.nextSibling);
  archive.classList.add('has-theater');
  note = q('.th-note');

  // the full playbill folds away behind a toggle; it stays one press away
  var toggle = el('button', 'th-playbill-toggle', 'Read the whole playbill');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'playbill');
  playbill.hidden = true;
  playbill.parentNode.insertBefore(toggle, playbill);
  toggle.addEventListener('click', function () {
    var open = playbill.hidden;
    playbill.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fold the playbill away' : 'Read the whole playbill';
  });

  var stage = q('.th-stage'), reel = q('.th-reel'), program = q('.th-program');
  var rew = q('.th-rew'), fwd = q('.th-fwd'), live = q('.th-sr');

  var tickets = []; // in scene order (0 is the newest), the reverse of their order in the reel
  scenes.forEach(function (s, i) {
    var li = el('li');
    var b = el('button', 'th-ticket');
    b.type = 'button';
    b.setAttribute('aria-label', 'Scene ' + s.n + ' of ' + total + ': ' + s.title + ', ' + s.when);
    b.title = s.title;
    if (s.stub) {
      var stub = s.stub.cloneNode(true);
      stub.setAttribute('aria-hidden', 'true');
      b.appendChild(stub);
    }
    b.addEventListener('click', function () { go(i); });
    li.appendChild(b);
    reel.insertBefore(li, reel.firstChild);
    tickets.push(b);
  });

  // ── moving between scenes ──
  var pos = null; // 0 is the newest scene, total - 1 the oldest, -1 the curtain call
  function go(p, first) {
    if (p < -1 || p > total - 1 || p === pos) return;
    pos = p;
    clearLater();
    var s = scenes[p];
    q('.th-count').textContent = p < 0 ? 'Curtain call' : 'Scene ' + s.n + ' of ' + total;
    rew.setAttribute('aria-disabled', String(p === total - 1));
    fwd.setAttribute('aria-disabled', String(p === -1));
    q('span', fwd).textContent = p === 0 ? 'Curtain call' : 'Forward';
    [].forEach.call(tickets, function (t, i) {
      if (i === p) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    var cur = tickets[p];
    if (cur && reel.scrollWidth > reel.clientWidth) {
      reel.scrollTo({ left: cur.parentNode.offsetLeft - (reel.clientWidth - cur.parentNode.offsetWidth) / 2, behavior: still() || first ? 'auto' : 'smooth' });
    }
    if (!first) {
      live.textContent = p < 0
        ? 'Curtain call: ' + txt(call && call.querySelector('.cc-title'))
        : 'Scene ' + s.n + ' of ' + total + ': ' + s.title + '. ' + s.act + ', ' + s.when + '.';
    }
    if (first || still()) { paint(); return; }
    stage.classList.add('shut');
    later(function () {
      paint(); // paint resets the stage's classes, which opens the curtains again (the call keeps them shut)
    }, 460);
  }

  function paint() {
    var calling = pos < 0;
    var s = calling ? null : scenes[pos];
    stage.className = 'th-stage' + (calling ? ' shut call' : '') + (s ? ' bd-' + s.backdrop : '');
    q('.th-backdrop').innerHTML = BACKDROPS[s ? s.backdrop : 'bare'] || BACKDROPS.bare;
    var toys = q('.th-toys');
    toys.innerHTML = '';
    q('.th-shower').innerHTML = '';
    if (!calling) say('[Tap the drums.]'); // first, so no scene keeps the last one's note
    if (s && TOYS[s.backdrop]) TOYS[s.backdrop](toys);

    // the photo, cut out and on its stick
    var cut = q('.th-cutout');
    cut.innerHTML = '';
    var fig = s && s.body.querySelector('.scene-poster');
    var pic = fig && (fig.querySelector('.poster-open') || fig.querySelector('img'));
    if (pic) {
      var c = pic.cloneNode(true);
      var img = c.tagName === 'IMG' ? c : c.querySelector('img');
      img.removeAttribute('loading');
      cut.appendChild(c);
      cut.classList.remove('enter');
      if (!still()) { void cut.offsetWidth; cut.classList.add('enter'); }
    }
    stage.classList.toggle('no-cutout', !pic);

    // the marquee
    var board = q('.th-board');
    q('.th-act').textContent = calling ? 'Season One' : s.act;
    q('.th-title').textContent = calling ? txt(call.querySelector('.cc-title')) : s.title;
    board.classList.remove('flick');
    if (!still()) { void board.offsetWidth; board.classList.add('flick'); }

    // the program: the scene's own words, cloned from the playbill
    program.innerHTML = '';
    var src = calling ? call : s.body;
    [].forEach.call(src.children, function (child) {
      if (child.matches('.scene-poster')) return;
      if (calling && child.matches('.cc-top')) return;
      if (child.matches('.scene-title')) {
        // the card is far below the marquee, so it names its scene too (a line, not a heading)
        var name = el('p', 'th-prog-title');
        name.textContent = txt(child);
        program.appendChild(name);
        return;
      }
      var c = child.cloneNode(true);
      if (c.matches('.cc-title')) c.className = 'th-cc-title';
      if (c.matches('.scene-dir')) typeOut(c, txt(child));
      program.appendChild(c);
    });
    if (s) {
      var tag = el('p', 'th-when', '');
      tag.textContent = s.when;
      program.insertBefore(tag, program.firstChild);
      // the photo's credit, when the playbill gives one, goes on the card under the cutout's scene
      var credit = fig && fig.querySelector('figcaption');
      if (credit) program.appendChild(el('p', 'th-credit', '')).textContent = txt(credit);
    }

    if (calling) {
      q('.th-bow-title').textContent = txt(call.querySelector('.cc-title'));
      q('.th-bow-text').textContent = still() ? '[Bows. Applause.]' : '[Bows. Applause. Tickets everywhere.]';
      say('[Exeunt, pursued by a drum circle.]');
      shower();
      if (ac) { for (var k = 0; k < 6; k++) later(function () { noise(1500 + Math.random() * 1500, 0.12, 0.06); }, k * 90); }
      if (still()) return;
      var encore = el('button', 'th-toy th-encore', 'Encore! Throw more tickets');
      encore.type = 'button';
      toys.appendChild(encore);
      encore.addEventListener('click', shower);
    }
    if (!calling && !still() && Math.random() < 0.34) peek();
  }

  // the stage direction types itself out; a hidden copy is what screen readers get
  function typeOut(p, full) {
    p.textContent = '';
    var sr = el('span', 'th-sr'); sr.textContent = full;
    var shown = el('span', 'th-typed'), ghost = el('span', 'th-ghost');
    var wrap = el('span'); wrap.setAttribute('aria-hidden', 'true');
    wrap.appendChild(shown); wrap.appendChild(ghost);
    p.appendChild(sr); p.appendChild(wrap);
    if (still()) { shown.textContent = full; shown.classList.add('done'); return; }
    var i = 0;
    ghost.textContent = full;
    (function step() {
      i += 1;
      shown.textContent = full.slice(0, i);
      ghost.textContent = full.slice(i);
      if (i < full.length) later(step, full.charAt(i - 1) === ' ' ? 20 : 38);
      else shown.classList.add('done');
    })();
  }

  function shower() {
    if (still()) { say('[Bows. Applause. Season Two is still being written.]'); return; }
    var box = q('.th-shower'), colors = ['#f0a030', '#3ecfc3', '#fff6e8', '#e8721a'];
    for (var i = 0; i < 34; i++) {
      var t = el('span', 'th-tix');
      t.style.left = (Math.random() * 96).toFixed(1) + '%';
      t.style.background = colors[i % colors.length];
      t.style.setProperty('--r', ((Math.random() * 2 - 1) * 540).toFixed(0) + 'deg');
      t.style.animationDelay = (Math.random() * 1.4).toFixed(2) + 's';
      t.style.animationDuration = (2 + Math.random() * 1.6).toFixed(2) + 's';
      box.appendChild(t);
    }
    later(function () { box.innerHTML = ''; }, 4400);
  }

  // a stagehand peeks out of the wings, now and then; tap them and they duck back
  var hand = q('.th-stagehand');
  function peek() {
    later(function () {
      hand.classList.add('peek');
      later(function () { hand.classList.remove('peek'); }, 2600);
    }, 1400);
  }
  hand.addEventListener('click', function () {
    hand.classList.remove('peek');
    say('[A stagehand, caught in the light. Exits, embarrassed.]');
  });

  // ── controls: levers, arrow keys, swipes, drums ──
  rew.addEventListener('click', function () { go(pos + 1); });
  fwd.addEventListener('click', function () { go(pos - 1); });
  theater.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /^(VIDEO|INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    var to = e.key === 'ArrowLeft' ? pos + 1 : e.key === 'ArrowRight' ? pos - 1 : null;
    if (to === null || to < -1 || to > total - 1) return;
    e.preventDefault();
    go(to);
    // in the reel, focus follows the scene
    if (e.target.classList.contains('th-ticket') && tickets[pos]) tickets[pos].focus();
  });
  var x0 = null, y0 = null;
  stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? pos + 1 : pos - 1);
  }, { passive: true });

  var beats = 0;
  [].forEach.call(theater.querySelectorAll('.th-drum'), function (d) {
    d.addEventListener('click', function () {
      audio(true);
      var k = +d.getAttribute('data-drum');
      hit(k);
      d.classList.remove('bonk');
      void d.offsetWidth;
      d.classList.add('bonk');
      beats += 1;
      if (beats === 1) say('[Drums! The house is listening.]');
      else if (beats % 16 === 0) { say('[The audience claps along. ' + beats + ' beats and counting.]'); if (!still()) { hand.classList.add('peek'); later(function () { hand.classList.remove('peek'); }, 2000); } }
    });
  });

  go(0, true);
})();
