const track = document.querySelector('.slides');
const slides = [...track.children];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const initial = 2;
let current = Math.min(initial, slides.length - 1);

function update(index) {
  current = index;
  slides.forEach((slide, i) => {
    slide.classList.toggle('is-before', i < index);
    slide.classList.toggle('is-after', i > index);
  });
}

function goTo(index, behavior = reducedMotion.matches ? 'instant' : 'smooth') {
  const target = Math.max(0, Math.min(index, slides.length - 1));
  // Distance between slides is constant, so the offset is a multiple of it.
  track.scrollTo({ left: target * slideStep(), behavior });
}

function slideStep() {
  return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
}

slides.forEach((slide, index) => {
  slide.addEventListener('click', () => goTo(index));
});

track.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  goTo(current + step);
});

track.addEventListener('scroll', () => {
  const index = Math.round(track.scrollLeft / slideStep());
  if (index !== current && slides[index]) update(index);
}, { passive: true });

// Start on the second slide so there is one visible on each side.
update(current);
goTo(current, 'instant');

// Title: types and erases the last word, one word every 4 seconds.
const typedText = document.querySelector('.typed-text');
const words = ['Software', 'Web', 'Apps', 'VR', 'AI'];
const TYPE_MS = 500;
const ERASE_MS = 500;
const PAUSE_MS = 500;
const HOLD_MS = 2500;

// Each step is timed from the previous step's due time, so that timer delays
// don't add up. After a long gap (e.g. a background tab) it starts afresh.
let dueTime;

function wait(ms) {
  const now = performance.now();
  if (now - dueTime > 1000) dueTime = now;
  dueTime += ms;
  return new Promise((resolve) => setTimeout(resolve, dueTime - now));
}

async function typeWord(word) {
  typedText.classList.add('is-typing');
  for (let length = 1; length <= word.length; length++) {
    await wait(TYPE_MS / word.length);
    typedText.textContent = word.slice(0, length);
  }
  typedText.classList.remove('is-typing');
}

async function eraseWord(word) {
  typedText.classList.add('is-typing');
  for (let length = word.length - 1; length >= 0; length--) {
    await wait(ERASE_MS / word.length);
    typedText.textContent = word.slice(0, length);
  }
  typedText.classList.remove('is-typing');
}

async function animateTitle() {
  dueTime = performance.now();
  await wait(1000);
  typedText.classList.add('has-cursor');

  for (let i = 0; ; i = (i + 1) % words.length) {
    await wait(HOLD_MS);
    await eraseWord(words[i]);
    await wait(PAUSE_MS);
    await typeWord(words[(i + 1) % words.length]);
  }
}

if (!reducedMotion.matches) {
  window.addEventListener('load', animateTitle);
}
