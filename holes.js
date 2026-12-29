// Hole punching calculator on hole-punch.html
// Everything sits on a 1/4 in grid: hole 1 is 1/4 in from the stop, hole 2 is 1/2 in, and so on.
(function () {
  const form = document.getElementById('holecalc');
  if (!form) return;
  const GUIDE_HOLES = 35;            // holes on the 1/4 in guide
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

  // Room for a title: the outer cords go as close to the kettles as they fit, the panels between
  // cords are equal, and the title panel gets what is left over. With four cords on an 8 1/2 in
  // fold this is the pattern the spine forming tool and drying rack are made for.
  const titlePanel = cords => Math.floor((cords - 2) / 2);
  function forTitle(length, cords) {
    const total = length - 9, panels = cords - 1; // first pair 4 and 5, last pair the mirror of it
    let gap = Math.floor(total / panels);
    if (panels > 1 && total % panels === 0) gap--;
    const pairs = [4];
    for (let i = 0; i < panels; i++) pairs.push(pairs[i] + (i === titlePanel(cords) ? total - gap * (panels - 1) : gap));
    return pairs;
  }

  function draw(length, pairs, title) {
    const x = h => +(350 - h * 340 / length).toFixed(2), last = length - 2;
    let s = '<rect x="10" y="34" width="340" height="26" fill="#f3f4f2" stroke="#56625e"/><rect x="350" y="26" width="6" height="42" fill="#123f33"/>';
    if (title !== null) {
      const a = x(pairs[title] + .5), b = x(pairs[title + 1] + .5);
      s += `<rect x="${b}" y="34" width="${(a - b).toFixed(2)}" height="26" fill="#123f33" opacity=".16"/>`;
      if (a - b > 40) s += `<text x="${(a + b) / 2}" y="51">Title</text>`;
    }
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
    const title = form.elements.layout.value === 'title' ? titlePanel(cords) : null;
    const pairs = title === null ? spread(length, cords) : forTitle(length, cords);
    const holes = [2].concat(...pairs.map(h => [h, h + 1]), last);
    const gaps = pairs.slice(1).map((h, i) => h - pairs[i]);
    const centered = pairs[0] + pairs[cords - 1] + 1 === length;

    el('holecalc-holes').textContent = holes.join(', ');
    el('holecalc-gap').textContent = title === null
      ? 'Cords are ' + frac(gaps[0]) + ' apart' + (cords > 2 ? ', all evenly spaced.' : '.') +
        (centered ? '' : ' They sit 1/8 in off center, so keep the same end of every section against the stop.')
      : 'The title panel is ' + frac(gaps[title]) + ', between cords ' + (title + 1) + ' and ' + (title + 2) + '.' +
        (cords > 2 ? ' The other cords are ' + frac(gaps[title ? 0 : 1]) + ' apart.' : '') +
        (centered && cords % 2 === 0 ? '' : ' It sits nearer the stop, so put the top of every section there.');
    el('holecalc-tools').hidden = !(title !== null && length === 34 && cords === 4);
    el('holecalc-guide').hidden = last <= GUIDE_HOLES;
    const svg = el('holecalc-svg');
    svg.innerHTML = draw(length, pairs, title);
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
