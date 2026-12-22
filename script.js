const track = document.querySelector('.slides');
const slides = [...track.children];
const dotsContainer = document.querySelector('.dots');
const arrows = [...document.querySelectorAll('.arrow')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let current = Math.min(1, slides.length - 1);

const dots = slides.map((_, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'dot';
  dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
  dot.addEventListener('click', () => goTo(index));
  dotsContainer.append(dot);
  return dot;
});

function update(index) {
  current = index;
  dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
  slides.forEach((slide, i) => {
    slide.classList.toggle('is-before', i < index);
    slide.classList.toggle('is-after', i > index);
  });
  arrows.forEach((arrow) => {
    arrow.disabled = !slides[index + Number(arrow.dataset.step)];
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

arrows.forEach((arrow) => {
  arrow.addEventListener('click', () => goTo(current + Number(arrow.dataset.step)));
});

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
