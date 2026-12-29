// Opens a book picture in full detail. Without this script, the links simply open the large picture.
const box = document.createElement('dialog');
box.className = 'viewer';
box.setAttribute('aria-label', 'Picture in full detail');
box.innerHTML = '<div class="bar"><p></p><button type="button" class="size">Actual size</button><button type="button" class="close">Close</button></div><div class="stage"><img alt=""></div>';
document.body.append(box);
const big = box.querySelector('img'), stage = box.querySelector('.stage'), size = box.querySelector('.size');

function setActual(on, x = 0.5, y = 0.5) {
  box.classList.toggle('actual', on);
  size.textContent = on ? 'Fit to screen' : 'Actual size';
  if (on) stage.scrollTo(big.offsetWidth * x - stage.clientWidth / 2, big.offsetHeight * y - stage.clientHeight / 2);
}

document.querySelectorAll('a.zoom').forEach(link => link.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const small = link.querySelector('img'), caption = link.parentElement.querySelector('figcaption');
  setActual(false);
  big.removeAttribute('src');
  big.src = link.href;
  big.alt = small.alt;
  box.querySelector('p').textContent = caption ? caption.textContent : '';
  document.documentElement.style.overflow = 'hidden';
  box.showModal();
}));

big.addEventListener('click', e => {
  const r = big.getBoundingClientRect();
  setActual(!box.classList.contains('actual'), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
});
size.addEventListener('click', () => setActual(!box.classList.contains('actual')));
box.querySelector('.close').addEventListener('click', () => box.close());
stage.addEventListener('click', e => { if (e.target === stage) box.close(); });
box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
