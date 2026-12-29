// The photos page viewer: click a photo to see it large; arrow keys, buttons or swipe to move; Escape to close.
const tiles = Array.from(document.querySelectorAll('.tile'));
const viewer = document.getElementById('viewer');
const stage = document.getElementById('viewer-stage');
const caption = document.getElementById('viewer-caption');
let current = 0;
const preloaded = new Map();

// Fetches and decodes a photo ahead of time, so that moving to it shows it at once.
function preload(index) {
  const href = tiles[(index + tiles.length) % tiles.length].href;
  if (preloaded.has(href)) return;
  const image = new Image();
  image.src = href;
  image.decode().catch(() => {});
  preloaded.set(href, image);
}

function show(index) {
  current = (index + tiles.length) % tiles.length;
  const tile = tiles[current];
  const image = document.createElement('img');
  image.alt = tile.dataset.caption;
  image.src = tile.href;
  stage.replaceChildren(image);
  caption.textContent = tile.dataset.caption + ' (' + (current + 1) + ' of ' + tiles.length + ')';
  viewer.hidden = false;
  document.body.classList.add('viewing');
  preload(current + 1);
  preload(current - 1);
  preload(current + 2);
}

function close() {
  viewer.hidden = true;
  stage.replaceChildren();
  document.body.classList.remove('viewing');
}

tiles.forEach((tile, index) => tile.addEventListener('click', event => {
  event.preventDefault();
  show(index);
}));
document.getElementById('viewer-next').addEventListener('click', () => show(current + 1));
document.getElementById('viewer-previous').addEventListener('click', () => show(current - 1));
document.getElementById('viewer-close').addEventListener('click', close);
document.addEventListener('keydown', event => {
  if (viewer.hidden) return;
  if (event.key === 'ArrowRight') show(current + 1);
  else if (event.key === 'ArrowLeft') show(current - 1);
  else if (event.key === 'Escape') close();
});
viewer.addEventListener('click', event => {
  if (event.target === viewer || event.target === stage) close();
});
let touchStart = null;
viewer.addEventListener('touchstart', event => { touchStart = event.changedTouches[0].clientX; }, {passive: true});
viewer.addEventListener('touchend', event => {
  if (touchStart === null) return;
  const distance = event.changedTouches[0].clientX - touchStart;
  touchStart = null;
  if (Math.abs(distance) > 50) show(current + (distance < 0 ? 1 : -1));
});
