/* Digby: a drawn, fully movable character. digby(pose) → SVG markup in a 1000 × 1400 space. */
(function (root) {
  const C = { line: '#2a1a2e', fur: '#9a909f', furDark: '#7d7385', furLight: '#beb4bf', mask: '#41324a', maskDark: '#31243a', cream: '#fff4e4', creamShade: '#ecd8c6',
    ear: '#eaa197', iris: '#e8992f', irisDark: '#b8641a', jacket: '#e9a92f', jacketDark: '#c98316', tee: '#fff0d6', teal: '#17a398', tealDark: '#0e7a73', orange: '#ef5b34', tongue: '#ee7466', mouth: '#5a1a2c' };
  const L = 9, S = `stroke="${C.line}" stroke-width="${L}" stroke-linejoin="round" stroke-linecap="round"`;
  const mir = s => `${s}<g transform="translate(1000 0) scale(-1 1)">${s}</g>`;
  let uid = 0;

  const POSE = { mouth: 'smile', open: 0.6, lid: 0.12, lidLow: 0, brow: 0, browTilt: 0, lookX: 0, lookY: 0, eye: 'open', tilt: 0, headX: 0, headY: 0, bodyY: 0, squash: 0, tail: 0, ear: 0, blush: 0,
    armL: 'rest', armR: 'rest', hold: null, crate: true, spin: 0, wave: 0 };

  // [elbow x,y, hand x,y, hand angle, paw]. For the character's arm on the left of the picture; the other side is mirrored.
  const ARM = {
    rest: [185, 905, 300, 985, 200, 'rest'], down: [190, 940, 215, 1090, 180, 'rest'], wave: [60, 880, 72, 640, -12, 'open'], up: [60, 850, 92, 560, -6, 'open'],
    point: [110, 880, 70, 690, -30, 'point'], side: [120, 930, 10, 830, -70, 'open'], shrug: [130, 960, 48, 850, -55, 'open'], chin: [205, 960, 372, 742, 30, 'fist'],
    hold: [165, 965, 268, 905, 20, 'rest'], dig: [230, 960, 345, 1075, 175, 'rest'], thumb: [120, 930, 205, 760, 0, 'thumb'], cup: [95, 760, 178, 505, 20, 'rest'], chest: [170, 930, 400, 880, 70, 'rest'] };
  const lerp = (a, b, t) => a + (b - a) * t;
  function armOf(a) {                                  // name, or [from, to, 0…1]
    if (typeof a === 'string') return ARM[a];
    const [f, t, k] = a, A = ARM[f], B = ARM[t];
    return A.map((v, i) => (i < 5 ? lerp(v, B[i], k) : k < 0.5 ? A[5] : B[5]));
  }

  function paw(x, y, ang, kind) {
    const f = (cx, cy, r, rot = 0, len = 1.45) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * len}" transform="rotate(${rot} ${cx} ${cy})" fill="${C.mask}" ${S}/>`;
    const palm = `<ellipse cx="0" cy="0" rx="50" ry="48" fill="${C.mask}" ${S}/>`, shine = `<path d="M-26 -10 Q-22 -30 -4 -32" fill="none" stroke="#6d5a78" stroke-width="8" stroke-linecap="round"/>`;
    const pads = `<ellipse cx="0" cy="10" rx="25" ry="19" fill="#8d6d85"/>`;
    const sets = {
      open: f(-44, -34, 16, -42) + f(-18, -58, 17, -14) + f(16, -60, 17, 10) + f(46, -38, 16, 38) + palm + pads + [[-44, -40], [-18, -66], [16, -68], [46, -44]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="8" fill="#8d6d85"/>`).join(''),
      point: f(0, -66, 18, 0, 2) + palm + f(-30, -20, 16, 60, 1.2) + f(24, -26, 17, 0, 1.15) + f(38, -4, 16, 20, 1.1) + shine,
      fist: palm + f(-26, -24, 17, 0, 1.15) + f(2, -32, 18, 0, 1.15) + f(28, -22, 17, 0, 1.15),
      thumb: f(-12, -58, 20, -6, 1.9) + palm + [[24, -22], [30, 2], [24, 24]].map(([a, b]) => f(a, b, 15, 90, 1.7)).join('') + shine,
      rest: f(-32, -30, 17, -20, 1.25) + f(-2, -42, 18, 0, 1.25) + f(28, -32, 17, 20, 1.25) + palm + shine };
    return `<g transform="translate(${x} ${y}) rotate(${ang})">${sets[kind]}</g>`;
  }
  function arm(a, flip, wave) {
    let [ex, ey, hx, hy, ang, kind] = armOf(a); hx += wave * 26; ang += wave * 16;
    const sx = 300, sy = 772, d = `M${sx} ${sy} Q${ex} ${ey} ${hx} ${hy}`, dx = hx - ex, dy = hy - ey, n = Math.hypot(dx, dy) || 1, cx = hx - dx / n * 34, cy = hy - dy / n * 34;
    const px = -dy / n, py = dx / n, w = 45;
    const s = `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="122" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.jacketDark}" stroke-width="104" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${C.jacket}" stroke-width="80" stroke-linecap="round" transform="translate(7 -7)"/>
`, hand = `${paw(hx + dx / n * 26, hy + dy / n * 26, ang, kind)}
      <path d="M${cx + px * w} ${cy + py * w} L${cx - px * w} ${cy - py * w}" stroke="${C.line}" stroke-width="54" stroke-linecap="round"/><path d="M${cx + px * w} ${cy + py * w} L${cx - px * w} ${cy - py * w}" stroke="${C.orange}" stroke-width="36" stroke-linecap="round"/>`;
    const f = x => (flip ? `<g transform="translate(1000 0) scale(-1 1)">${x}</g>` : x);
    return [f(s), f(hand)];
  }
  /** Joins a front arm to the jacket, so the shoulder has no ring around it */
  const seam = flip => { const s = `<path d="M338 716 C366 740 372 790 350 826 L300 790 L290 742Z" fill="${C.jacket}" stroke="${C.jacket}" stroke-width="26" stroke-linejoin="round"/>`; return flip ? `<g transform="translate(1000 0) scale(-1 1)">${s}</g>` : s; };

  function vinyl(cx, cy, r, spin, label = C.orange) {
    return `<g transform="translate(${cx} ${cy}) rotate(${spin})"><circle r="${r}" fill="#1c1520" ${S}/>${[.88, .77, .66, .55].map(k => `<circle r="${r * k}" fill="none" stroke="#3b2f41" stroke-width="3"/>`).join('')}
      <path d="M0 0 L${r * .5} ${-r * .84} A${r * .98} ${r * .98} 0 0 1 ${r * .8} ${-r * .56} Z M0 0 L${-r * .5} ${r * .84} A${r * .98} ${r * .98} 0 0 1 ${-r * .8} ${r * .56} Z" fill="#fff" opacity=".13"/>
      <circle r="${r * .36}" fill="${label}" stroke="${C.line}" stroke-width="5"/><path d="M${-r * .22} ${-r * .1} H${r * .22}" stroke="${C.cream}" stroke-width="7" stroke-linecap="round"/><circle r="${r * .055}" fill="${C.cream}" stroke="${C.line}" stroke-width="4"/></g>`;
  }
  /** Made-up covers only, never real album art */
  function sleeve(x, y, s, art = 0, spin = 0) {
    const bg = ['#17a398', '#ef5b34', '#3d4c9e', '#f2bd4b'][art % 4], id = 'sl' + (++uid);
    const pic = [`<circle cx="${s / 2}" cy="${s * .56}" r="${s * .3}" fill="#f2bd4b"/><path d="M0 ${s * .66} Q${s * .25} ${s * .52} ${s * .5} ${s * .66} T${s} ${s * .66} V${s} H0Z" fill="#0e5f66"/><path d="M0 ${s * .8} Q${s * .25} ${s * .68} ${s * .5} ${s * .8} T${s} ${s * .8} V${s} H0Z" fill="#083f49"/>`,
      [.46, .36, .26, .16].map((k, i) => `<circle cx="${s / 2}" cy="${s}" r="${s * k * 2}" fill="${['#f2bd4b', '#fff0d6', '#17a398', '#41324a'][i]}"/>`).join(''),
      `<path d="M${s * .5} ${s * .12} L${s * .62} ${s * .42} L${s * .94} ${s * .44} L${s * .68} ${s * .63} L${s * .78} ${s * .94} L${s * .5} ${s * .75} L${s * .22} ${s * .94} L${s * .32} ${s * .63} L${s * .06} ${s * .44} L${s * .38} ${s * .42}Z" fill="#ff9f7a"/>`,
      [0, 1, 2, 3].map(i => `<path d="M${-s * .1 + i * s * .3} ${s} L${s * .2 + i * s * .3} 0" stroke="${['#ef5b34', '#41324a'][i % 2]}" stroke-width="${s * .12}"/>`).join('')][art % 4];
    return `${spin === null ? '' : vinyl(x + s * .5, y + s * .2, s * .46, spin, bg)}<clipPath id="${id}"><rect width="${s}" height="${s}" rx="10"/></clipPath><g transform="translate(${x} ${y})"><g clip-path="url(#${id})"><rect width="${s}" height="${s}" fill="${bg}"/>${pic}<path d="M0 0 H${s * .16} L0 ${s * .9}Z" fill="#fff" opacity=".16"/></g><rect width="${s}" height="${s}" rx="10" fill="none" ${S}/></g>`;
  }

  /** A real cover in his hands, with a price sticker (deals page) */
  function realCover(h) {
    const s = h.size, id = 'rc' + (++uid), t = h.sticker;
    return (h.img ? `<clipPath id="${id}"><rect width="${s}" height="${s}" rx="10"/></clipPath><g clip-path="url(#${id})"><rect width="${s}" height="${s}" fill="#fff"/><image href="${h.img}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid slice"/></g><rect width="${s}" height="${s}" rx="10" fill="none" ${S}/>` : sleeve(0, 0, s, h.art || 0, null))
      + (t ? `<g transform="translate(${s - 14} 40) rotate(10)"><circle r="98" fill="#f2bd4b" ${S}/><circle r="83" fill="none" stroke="${C.line}" stroke-width="4" stroke-dasharray="10 8" opacity=".5"/><text y="15" text-anchor="middle" font-family="Cooper Black" font-size="${Math.min(54, 275 / t.length)}" fill="${C.line}">${t}</text></g>` : '');
  }
  function mouth(p) {
    const o = p.open, x = 500, y = 592;
    const line = d => `<path d="${d}" fill="none" ${S}/>`, id = 'm' + (++uid);
    const hole = (d, ty) => `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.mouth}"/><g clip-path="url(#${id})"><ellipse cx="${x}" cy="${ty}" rx="58" ry="34" fill="${C.tongue}"/></g><path d="${d}" fill="none" ${S}/>`;
    const teeth = (w, yy) => `<path d="M${x - w} ${yy} h${w * 2} v13 q${-w} 9 ${-w * 2} 0Z" fill="${C.cream}"/>`;
    const nose = line(`M500 556 V${y - 12}`);
    const top = line(`M418 574 Q440 606 ${x} ${y - 12} Q560 606 582 574`);
    switch (p.mouth) {
      case 'flat': return nose + line(`M446 ${y} Q500 ${y - 10} 554 ${y}`);
      case 'smirk': return nose + line(`M430 ${y - 8} Q500 ${y + 6} 578 ${y - 30} q10 -4 12 -12`);
      case 'sad': return nose + line(`M440 ${y + 18} Q500 ${y - 26} 560 ${y + 18}`);
      case 'o': { const r = 20 + o * 24; return nose + hole(`M500 ${y - 12} C${500 + r * 1.35} ${y - 12} ${500 + r * 1.35} ${y + r * 2} 500 ${y + r * 2} C${500 - r * 1.35} ${y + r * 2} ${500 - r * 1.35} ${y - 12} 500 ${y - 12}Z`, y + r * 2 + 6); }
      case 'open': { const h = 22 + o * 74; return nose + hole(`M424 578 Q446 604 500 ${y - 12} Q554 604 576 578 C574 ${y + h * .72} 540 ${y + h} 500 ${y + h} C460 ${y + h} 426 ${y + h * .72} 424 578Z`, y + h) + top; }
      case 'ee': return nose + hole(`M430 580 Q500 612 570 580 Q566 ${y + 34} 500 ${y + 36} Q434 ${y + 34} 430 580Z`, y + 60) + `<path d="M446 594 Q500 612 554 594 L548 611 Q500 624 452 611Z" fill="${C.cream}"/>` + line('M430 580 Q500 612 570 580');
      default: return nose + top + line('M410 568 q4 8 10 10') + line('M590 568 q-4 8 -10 10');
    }
  }

  function eye(p, side) {
    const cx = side < 0 ? 398 : 602, cy = 432, rx = 65, ry = 75, id = 'e' + (++uid), px = cx + p.lookX * 20 - side * 7, py = cy + p.lookY * 20 + 3;
    if (p.eye === 'happy') return `<path d="M${cx - 52} ${cy + 18} Q${cx} ${cy - 62} ${cx + 52} ${cy + 18}" fill="none" stroke="${C.cream}" stroke-width="19" stroke-linecap="round"/>`;
    const big = p.eye === 'wide' ? 1.13 : 1, r = p.eye === 'wide' ? 0.74 : 1, lid = Math.min(1, p.lid), top = cy - ry * big, h = ry * 2 * big;
    const edge = top + h * lid, low = cy + ry * big - h * p.lidLow;
    return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx * big}" ry="${ry * big}"/></clipPath><g clip-path="url(#${id})"><rect x="${cx - 80}" y="${cy - 90}" width="160" height="180" fill="#fffdf8"/><path d="M${cx - 80} ${cy - 90} h160 v52 q-80 26 -160 0Z" fill="#d9cfe0" opacity=".7"/>
      <g class="iris"><circle cx="${px}" cy="${py}" r="${44 * r}" fill="${C.irisDark}"/><circle cx="${px}" cy="${py + 4}" r="${38 * r}" fill="${C.iris}"/><circle cx="${px}" cy="${py}" r="${28 * r}" fill="#1c1018"/><circle cx="${px - 12}" cy="${py - 15}" r="${11.5}" fill="#fff"/><circle cx="${px + 13}" cy="${py + 14}" r="5.5" fill="#fff" opacity=".85"/></g>
      ${lid > .02 ? `<path d="M${cx - 90} ${cy - 110} h180 V${edge + side * p.browTilt * 14} Q${cx} ${edge + 15 * (1 - lid)} ${cx - 90} ${edge - side * p.browTilt * 14}Z" fill="#5d4a68" ${S}/>` : ''}${p.lidLow > .02 ? `<path d="M${cx - 90} ${cy + 110} h180 V${low + 6} Q${cx} ${low - 14} ${cx - 90} ${low + 6}Z" fill="#5d4a68" ${S}/>` : ''}</g><ellipse cx="${cx}" cy="${cy}" rx="${rx * big}" ry="${ry * big}" fill="none" ${S}/>`;
  }

  function head(p) {
    const face = 'M500 208 C590 204 672 238 716 314 C738 354 752 420 772 470 C790 512 822 540 850 556 C826 562 806 564 786 566 C800 584 808 600 810 622 C780 606 756 602 732 604 C690 646 600 672 500 672 C400 672 310 646 268 604 C244 602 220 606 190 622 C192 600 200 584 214 566 C194 564 174 562 150 556 C178 540 210 512 228 470 C248 420 262 354 284 314 C328 238 410 204 500 208Z';
    const id = 'f' + (++uid), b = side => { const cx = side < 0 ? 392 : 608, t = p.browTilt * 20 * side, y = 330 - p.brow * 26; return `<path d="M${cx - 58} ${y + 12 + t} Q${cx} ${y - 24} ${cx + 58} ${y + 12 - t}" fill="none" stroke="${C.line}" stroke-width="20" stroke-linecap="round"/>`; };
    const ear = `<g transform="rotate(${-p.ear * 10} 330 290)"><path d="M250 350 C196 250 186 130 226 92 C282 66 392 140 436 240Z" fill="${C.fur}" ${S}/><path d="M268 290 C236 220 230 156 248 134 C290 122 356 176 388 236Z" fill="${C.ear}"/><path d="M268 290 C248 240 242 200 244 170 C282 180 316 214 336 262Z" fill="#cf7f7c"/></g>`;
    const cup = `<rect x="158" y="352" width="92" height="190" rx="44" fill="${C.teal}" ${S}/><path d="M178 380 q-6 60 0 128" stroke="#5fd0c4" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="226" y="366" width="42" height="162" rx="21" fill="${C.maskDark}" ${S}/><circle cx="202" cy="447" r="25" fill="${C.orange}" stroke="${C.line}" stroke-width="6"/><circle cx="202" cy="447" r="7" fill="${C.cream}"/>`;
    return `<g class="head" transform="translate(${p.headX} ${p.headY}) rotate(${p.tilt} 500 640)">
      <clipPath id="${id}e"><path d="M-300 -400 H1300 V380 H790 C778 112 222 112 210 380 H-300Z"/></clipPath><g clip-path="url(#${id}e)">${mir(ear)}</g>
      <path d="${face}" fill="${C.fur}" ${S}/><clipPath id="${id}"><path d="${face}"/></clipPath><g clip-path="url(#${id})">
        <path d="M500 190 C620 190 700 240 730 320 L700 330 C640 262 580 250 500 250 C420 250 360 262 300 330 L270 320 C300 240 380 190 500 190Z" fill="${C.furLight}" opacity=".75"/>
        ${mir(`<path d="M500 372 C470 300 372 282 306 330 C262 372 262 420 226 462 C196 494 158 508 120 524 C190 548 262 566 330 548 C410 526 470 480 500 420Z" fill="${C.cream}"/>`)}
        ${mir(`<path d="M492 462 C486 392 440 350 384 354 C322 358 296 404 272 446 C246 488 200 512 156 524 C214 552 300 560 360 540 C420 522 478 512 492 462Z" fill="${C.mask}"/><path d="M272 446 C246 488 200 512 156 524 C214 552 300 560 360 540 C312 530 280 500 272 446Z" fill="${C.maskDark}"/>`)}
        <path d="M500 214 C532 214 540 262 532 320 C526 372 536 430 556 474 C530 500 470 500 444 474 C464 430 474 372 468 320 C460 262 468 214 500 214Z" fill="${C.furDark}"/>
        <path d="M130 600 C300 680 700 680 870 600 V720 H130Z" fill="${C.furDark}" opacity=".5"/>
        <path d="M500 462 C588 462 664 508 664 574 C664 640 590 690 500 690 C410 690 336 640 336 574 C336 508 412 462 500 462Z" fill="${C.cream}"/><path d="M336 596 C360 640 440 654 500 654 C560 654 640 640 664 596 C664 660 600 700 500 700 C400 700 336 660 336 596Z" fill="${C.creamShade}"/>
        ${p.blush ? mir(`<ellipse cx="330" cy="556" rx="44" ry="22" fill="#ef7f74" opacity="${p.blush * .6}"/>`) : ''}
      </g><path d="${face}" fill="none" ${S}/>
      ${eye(p, -1)}${eye(p, 1)}${b(-1)}${b(1)}
      ${mouth(p)}
      <path d="M500 560 C478 560 438 532 438 506 C438 484 468 476 500 476 C532 476 562 484 562 506 C562 532 522 560 500 560Z" fill="${C.line}"/><path d="M466 500 q14 -12 36 -10" stroke="#8b7892" stroke-width="10" fill="none" stroke-linecap="round"/>
      ${mir(`<path d="M392 566 h1 M372 586 h1 M400 600 h1" stroke="${C.line}" stroke-width="8" stroke-linecap="round" opacity=".55"/>`)}
      <path d="M210 380 C222 112 778 112 790 380" fill="none" stroke="${C.line}" stroke-width="50" stroke-linecap="round"/><path d="M210 380 C222 112 778 112 790 380" fill="none" stroke="${C.teal}" stroke-width="32" stroke-linecap="round"/><path d="M262 268 C318 176 430 166 520 168" fill="none" stroke="#5fd0c4" stroke-width="9" stroke-linecap="round"/>
      ${mir(cup)}${p.wear || ''}</g>`;
  }

  function body(p) {
    const id = 'b' + (++uid), jk = 'M398 640 C330 672 262 706 236 790 C206 890 208 1040 214 1330 H786 C792 1040 794 890 764 790 C738 706 670 672 602 640Z';
    return `<path d="${jk}" fill="${C.jacket}" ${S}/><clipPath id="${id}"><path d="${jk}"/></clipPath><g clip-path="url(#${id})">
      ${Array.from({ length: 22 }, (_, i) => `<path d="M${212 + i * 28} 640 V1330" stroke="${C.jacketDark}" stroke-width="5" opacity=".38"/>`).join('')}
      <path d="M200 1000 Q300 880 236 740 L190 760 V1330 H270Z M800 1000 Q700 880 764 740 L810 760 V1330 H730Z" fill="${C.jacketDark}" opacity=".6"/>
      <path d="M392 630 L440 1340 H560 L608 630Z" fill="${C.tee}" ${S}/><path d="M392 640 Q500 780 608 640 V600 H392Z" fill="${C.creamShade}"/>
      ${vinyl(500, 884, 46, p.spin, C.teal)}
    </g><path d="M398 640 L352 700 L396 800 L446 720Z M602 640 L648 700 L604 800 L554 720Z" fill="${C.jacket}" ${S}/><path d="${jk}" fill="none" ${S}/>`;
  }
  function tail(p) {
    const k = p.tail * 34, d = `M720 1240 C930 1240 ${1000 + k} 1070 ${925 + k} 900 C${895 + k} 826 ${900 + k} 770 ${950 + k * 1.3} 716`;
    const s = (c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
    return s(C.line, 148, 'stroke-linecap="round"') + s(C.fur, 130, 'stroke-linecap="round"') + s(C.furLight, 26, 'opacity=".35" transform="translate(-34 -6)"') + s(C.mask, 130, 'pathLength="100" stroke-dasharray="8.5 8.6"') + s(C.mask, 130, 'pathLength="100" stroke-dasharray="0 86 14 100"') + `<circle cx="${950 + k * 1.3}" cy="716" r="65" fill="${C.mask}"/>`;
  }
  function crateBack() {
    const cols = ['#ef5b34', '#f2bd4b', '#3d4c9e', '#17a398', '#fff0d6', '#8a3b5c', '#ef5b34', '#6b9e4f', '#f2bd4b', '#17a398', '#3d4c9e', '#fff0d6', '#ef5b34', '#8a3b5c'];
    return `<path d="M92 1040 H908 V1140 H92Z" fill="#5b2c22" ${S}/>` + cols.map((c, i) => `<rect x="${112 + i * 56}" y="${1012 - [18, 0, 34, 8, 22, 0, 40, 12, 26, 4, 34, 10, 20, 0][i]}" width="52" height="200" rx="5" fill="${c}" ${S} stroke-width="7"/>`).join('');
  }
  function crateFront() {
    const slat = (y, h) => `<rect x="70" y="${y}" width="860" height="${h}" rx="10" fill="#c97a43" ${S}/><path d="M92 ${y + 16} H900" stroke="#e5a066" stroke-width="9" stroke-linecap="round" opacity=".8"/><path d="M180 ${y + h - 26} q120 -12 240 0 M560 ${y + h - 30} q110 10 220 0" stroke="#9c5529" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;
    return `<rect x="84" y="1100" width="832" height="280" fill="#4a231d"/>${slat(1080, 136)}${slat(1236, 136)}${[70, 868].map(x => `<rect x="${x}" y="1066" width="62" height="320" rx="8" fill="#a9602f" ${S}/><circle cx="${x + 31}" cy="1110" r="8" fill="${C.line}"/><circle cx="${x + 31}" cy="1340" r="8" fill="${C.line}"/>`).join('')}
      <text x="500" y="1181" text-anchor="middle" font-family="Cooper Black" font-size="92" letter-spacing="5" fill="${C.cream}" stroke="${C.line}" stroke-width="12" paint-order="stroke" stroke-linejoin="round">DIGBY’S</text><text x="500" y="1332" text-anchor="middle" font-family="Cooper Black" font-size="80" letter-spacing="8" fill="${C.line}" opacity=".82">CRATES</text>`;
  }

  function digby(pose = {}) {
    const p = { ...POSE, ...pose }, h = p.hold;
    const dig = a => /dig|down/.test(typeof a === 'string' ? a : a[1]);
    const front = a => /rest|down|chin|hold|dig|chest|thumb|point|cup/.test(typeof a === 'string' ? a : a[2] < .5 ? a[0] : a[1]);
    const A = [[p.armL, false, p.wave], [p.armR, true, p.wave * !!p.waveR]].map(([a, flip, w]) => { const [s, h2] = arm(a, flip, w), f = front(a); return { f, dig: dig(a), s: s + (f ? seam(flip) : ''), h: h2 }; });
    const put = (k, test) => A.filter(test).map(a => a[k]).join('');
    return `<g class="digby">${p.armsOnly ? '' : tail(p)}<g transform="translate(0 ${p.bodyY}) translate(500 1330) scale(${1 + p.squash * .5} ${1 - p.squash}) translate(-500 -1330)">
      ${put('s', a => !a.f)}${put('h', a => !a.f)}${p.armsOnly ? '<g class="head"></g>' : body(p) + (p.wearBody || '') + head(p)}${put('s', a => a.f)}
      ${h ? `<g class="held"><g transform="translate(${h.x ?? 330} ${h.y ?? 716}) rotate(${h.rot ?? -4} 170 170)">${h.real ? realCover(h) : h.disc ? vinyl(170, 196, 176, p.spin) : sleeve(0, 0, h.size ?? 340, h.art ?? 0, p.spin)}</g></g>` : ''}
      ${put('h', a => a.f && a.dig)}</g>${p.crate ? crateBack() + crateFront() : ''}
      <g transform="translate(0 ${p.bodyY})">${put('h', a => a.f && !a.dig)}</g></g>`;
  }
  root.Digby = { draw: digby, head: q => head({ ...POSE, ...q }), sleeve, vinyl, colors: C, ARM, POSE };
})(typeof window === 'undefined' ? globalThis : window);
