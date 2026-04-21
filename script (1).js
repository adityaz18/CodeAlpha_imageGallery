/* ══════════════════════════════════════════
   LUMINA Gallery — script.js
   Features:
   · Category filter (show/hide cards)
   · Lens FX (CSS filter classes on gallery)
   · Lightbox with next/prev navigation
   · Keyboard support (←→ Esc)
   · Touch/swipe support
   ══════════════════════════════════════════ */

/* ── Selectors ───────────────────────────────────────────── */
const gallery    = document.getElementById('gallery');
const emptyMsg   = document.getElementById('emptyMsg');
const allCards   = () => [...document.querySelectorAll('.card')];

const lightbox   = document.getElementById('lightbox');
const lbImg      = document.getElementById('lbImg');
const lbSpinner  = document.getElementById('lbSpinner');
const lbTitle    = document.getElementById('lbTitle');
const lbDesc     = document.getElementById('lbDesc');
const lbCat      = document.getElementById('lbCat');
const lbCounter  = document.getElementById('lbCounter');
const lbPrev     = document.getElementById('lbPrev');
const lbNext     = document.getElementById('lbNext');
const lbClose    = document.getElementById('lbClose');
const lbBackdrop = document.getElementById('lbBackdrop');

/* ── State ───────────────────────────────────────────────── */
let activeFilter  = 'all';
let activeFx      = 'none';
let lightboxIndex = 0;         // index within visibleCards()
let touchStartX   = 0;

/* ── Helpers ─────────────────────────────────────────────── */
function visibleCards() {
  return allCards().filter(c => !c.classList.contains('hidden'));
}

function cardData(card) {
  return {
    src:   card.querySelector('img').src,
    alt:   card.querySelector('img').alt,
    title: card.dataset.title,
    desc:  card.dataset.desc,
    cat:   card.dataset.category,
  };
}

/* ══════════════════════════════════════════
   CATEGORY FILTER
   ══════════════════════════════════════════ */
document.querySelector('.filter-bar').addEventListener('click', e => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;

  activeFilter = btn.dataset.filter;

  // Update active state
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  applyFilter();
});

function applyFilter() {
  const cards = allCards();
  let visible = 0;

  cards.forEach(card => {
    const match = activeFilter === 'all' || card.dataset.category === activeFilter;
    if (match) {
      card.classList.remove('hidden');
      // Re-trigger entry animation
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = '';
      visible++;
    } else {
      card.classList.add('hidden');
    }
  });

  emptyMsg.hidden = visible > 0;
}

/* ══════════════════════════════════════════
   LENS FX
   ══════════════════════════════════════════ */
document.querySelector('.fx-bar').addEventListener('click', e => {
  const btn = e.target.closest('.fx-btn');
  if (!btn) return;

  activeFx = btn.dataset.fx;

  document.querySelectorAll('.fx-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Remove all fx classes then apply new one
  gallery.classList.remove('fx-grayscale','fx-sepia','fx-warm','fx-cool','fx-dramatic');
  if (activeFx !== 'none') gallery.classList.add(`fx-${activeFx}`);
});

/* ══════════════════════════════════════════
   LIGHTBOX
   ══════════════════════════════════════════ */

/* Open on card click */
gallery.addEventListener('click', e => {
  const card = e.target.closest('.card');
  if (!card) return;

  const visible = visibleCards();
  lightboxIndex  = visible.indexOf(card);
  openLightbox(lightboxIndex);
});

function openLightbox(idx) {
  const visible = visibleCards();
  if (!visible.length) return;

  lightboxIndex = (idx + visible.length) % visible.length;
  const data    = cardData(visible[lightboxIndex]);

  // Show lightbox
  lightbox.hidden = false;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Populate & load image
  loadImage(data);
  updateMeta(data, lightboxIndex + 1, visible.length);
}

function loadImage(data) {
  lbImg.classList.add('loading');
  lbSpinner.classList.add('visible');

  const tmp   = new Image();
  tmp.onload  = () => {
    lbImg.src = tmp.src;
    lbImg.alt = data.alt;
    lbImg.classList.remove('loading');
    lbSpinner.classList.remove('visible');
  };
  tmp.onerror = () => {
    lbImg.src = data.src;   // fallback
    lbImg.classList.remove('loading');
    lbSpinner.classList.remove('visible');
  };
  // Load a larger version (replace dimensions in URL for picsum)
  tmp.src = data.src.replace(/\/\d+\/\d+$/, '/1200/900');
}

function updateMeta(data, pos, total) {
  lbTitle.textContent   = data.title;
  lbDesc.textContent    = data.desc;
  lbCat.textContent     = data.cat.charAt(0).toUpperCase() + data.cat.slice(1);
  lbCounter.textContent = `${pos} / ${total}`;
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.hidden     = true;
  document.body.style.overflow = '';
  lbImg.src = '';
}

function navigate(dir) {
  const visible = visibleCards();
  lightboxIndex = (lightboxIndex + dir + visible.length) % visible.length;
  const data    = cardData(visible[lightboxIndex]);
  loadImage(data);
  updateMeta(data, lightboxIndex + 1, visible.length);

  // Subtle slide hint
  lbImg.style.transform = `translateX(${dir * 14}px)`;
  requestAnimationFrame(() => {
    lbImg.style.transition = 'transform 0.22s ease';
    lbImg.style.transform  = 'translateX(0)';
    setTimeout(() => { lbImg.style.transition = ''; }, 250);
  });
}

lbPrev.addEventListener('click', () => navigate(-1));
lbNext.addEventListener('click', () => navigate(+1));
lbClose.addEventListener('click', closeLightbox);
lbBackdrop.addEventListener('click', closeLightbox);

/* ── Keyboard ────────────────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (lightbox.hidden) return;
  if (e.key === 'ArrowLeft')  { e.preventDefault(); navigate(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); navigate(+1); }
  if (e.key === 'Escape')     { e.preventDefault(); closeLightbox(); }
});

/* ── Touch / swipe ───────────────────────────────────────── */
lightbox.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });

lightbox.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) < 40) return;     // threshold
  navigate(dx < 0 ? +1 : -1);
}, { passive: true });

/* ── Init ────────────────────────────────────────────────── */
applyFilter();
