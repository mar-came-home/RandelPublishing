// Page count calculator on formatting.html
(function () {
  const form = document.getElementById('pagecalc');
  if (!form) return;
  const pagesIn = form.elements.pages, sheetsIn = form.elements.sheets;
  const out = document.getElementById('pagecalc-out'), fits = document.getElementById('pagecalc-fits');
  const n = (x, word) => x.toLocaleString('en-US') + ' ' + word + (x === 1 ? '' : 's');
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1];
  const read = el => { const v = Number(el.value); return el.value.trim() && Number.isInteger(v) && v >= +el.min && v <= +el.max ? v : null; };

  function update() {
    const pages = read(pagesIn), sheets = read(sheetsIn);
    if (pages === null || sheets === null) {
      out.textContent = pages === null ? 'Enter a whole number of pages, from 1 to 5,000.' : 'Enter a whole number of sheets, from 1 to 20.';
      fits.textContent = '';
      return;
    }
    const per = sheets * 4, sections = Math.ceil(pages / per), total = sections * per, blank = total - pages;
    out.innerHTML = '<b>' + n(sections, 'section') + ' of ' + n(per, 'page') + '</b>' +
      (blank ? 'Add ' + n(blank, 'blank page') + ' to make ' + total.toLocaleString('en-US') + '.' : 'No blank pages needed.') +
      ' You will fold ' + n(sections * sheets, 'sheet') + ' of paper.';
    if (pages % 4) {
      fits.textContent = pages.toLocaleString('en-US') + " doesn't divide by four, so any section size needs blank pages.";
      return;
    }
    // Section sizes from 2 to 10 sheets that leave no blank pages
    const even = [];
    for (let s = 2; s <= 10; s++) if (pages % (s * 4) === 0) even.push(s);
    fits.textContent = n(pages, 'page') + (even.length
      ? ' divide evenly into sections of ' + list(even) + ' sheets.'
      : " won't divide evenly into sections of 2 to 10 sheets.");
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', e => { e.preventDefault(); update(); });
  form.hidden = false;
  update();
})();
