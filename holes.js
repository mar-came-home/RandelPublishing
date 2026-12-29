// Hole punching calculator on hole-punch.html
// Everything sits on a 1/4 in grid: hole 1 is 1/4 in from the stop, hole 2 is 1/2 in, and so on.
(function () {
  const form = document.getElementById('holecalc');
  if (!form) return;
  const GUIDE_HOLES = 35;            // holes on the 1/4 in guide
  const OWN_PATTERN = [4, 12, 21, 29]; // Mark's four cords, to match the spine forming tool and drying rack
  const el = id => document.getElementById(id);
  const inches = q => (q / 4).toFixed(2);
  const frac = q => { const w = Math.floor(q / 4), r = ['', '1/4', '1/2', '3/4'][q % 4]; return [w || '', r].filter(Boolean).join(' ') + ' in'; };

  // First hole of each cord's pair. Cords are always the same distance apart, and that distance
  // is kept as close as it can be to the space left above the first cord and below the last.
  function spread(length, cords) {
    let best = null;
    for (let gap = length; gap >= 3; gap--) {
      for (let first = 4; first + gap * (cords - 1) + 1 <= length - 4; first++) {
        const head = first + .5, tail = length - (first + gap * (cords - 1) + .5);
        if (Math.abs(head - tail) > 1) continue; // centered, or 1/8 in off when the grid won't allow it
        const cost = Math.abs(head - gap) + Math.abs(tail - gap);
        if (!best || cost < best.cost) best = { cost, gap, first };
      }
    }
    return Array.from({ length: cords }, (_, i) => best.first + i * best.gap);
  }

  function draw(length, pairs) {
    const x = h => +(350 - h * 340 / length).toFixed(2), last = length - 2;
    let s = '<rect x="10" y="34" width="340" height="26" fill="#f3f4f2" stroke="#56625e"/><rect x="350" y="26" width="6" height="42" fill="#123f33"/>';
    pairs.forEach((h, i) => {
      s += `<rect x="${x(h + .5) - 2}" y="20" width="4" height="54" fill="#9c4f27" opacity=".45"/><text x="${x(h + .5)}" y="14">${i + 1}</text>`;
      s += `<text x="${x(h)}" y="88">${h}</text><text x="${x(h + 1)}" y="101">${h + 1}</text>`;
    });
    [2, last].forEach(h => { s += `<text x="${x(h)}" y="88">${h}</text>`; });
    [2, last].concat(...pairs.map(h => [h, h + 1])).forEach(h => { s += `<circle cx="${x(h)}" cy="47" r="2.1"/>`; });
    return s;
  }

  function update() {
    const length = +form.elements.spine.value, cords = +form.elements.cords.value, last = length - 2;
    const canMatch = length === 34 && cords === 4;
    el('holecalc-match').hidden = !canMatch;
    const own = canMatch && form.elements.match.checked;
    const pairs = own ? OWN_PATTERN : spread(length, cords);
    const holes = [2].concat(...pairs.map(h => [h, h + 1]), last);
    const gaps = pairs.slice(1).map((h, i) => h - pairs[i]);
    const centered = pairs[0] + pairs[cords - 1] + 1 === length;

    el('holecalc-holes').textContent = holes.join(', ');
    el('holecalc-gap').textContent = (own ? 'Cords are 2 in apart, with 2 1/4 in between the middle two.' : 'Cords are ' + frac(gaps[0]) + ' apart' + (cords > 2 ? ', all evenly spaced.' : '.')) +
      (centered ? '' : ' They sit 1/8 in off center, so keep the same end of every section against the stop.');
    el('holecalc-guide').hidden = last <= GUIDE_HOLES;
    const svg = el('holecalc-svg');
    svg.innerHTML = draw(length, pairs);
    svg.setAttribute('aria-label', 'Fold with the stop on the right. Holes ' + holes.join(', ') + '.');
    el('holecalc-rows').innerHTML = [['2', inches(2) + ' in', 'Kettle stitch']]
      .concat(pairs.map((h, i) => [h + ' and ' + (h + 1), inches(h) + ' and ' + inches(h + 1) + ' in', 'Cord ' + (i + 1)]), [[last, inches(last) + ' in', 'Kettle stitch']])
      .map(r => '<tr><td>' + r.join('</td><td>') + '</td></tr>').join('');
  }
  form.addEventListener('change', update);
  form.addEventListener('submit', e => e.preventDefault());
  el('hole-calculator').hidden = false;
  update();
})();
