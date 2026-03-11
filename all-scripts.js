/* ═══════════════════════════════════════
   pixabay.js – Media Loader
   يستخدم الصور والفيديو المحلية أولاً
   ويرجع لـ Pixabay كـ fallback
   ═══════════════════════════════════════ */

const PIXABAY_KEY = '49813523-1c5a73d0a6bdbe1d7b9a6b5e4';

const LOCAL_IMAGES = {
  facility: [
    '../Images/facility-grooming.svg',
    '../Images/facility-room.svg',
    '../Images/facility-transport.svg',
    '../Images/facility-park.svg',
    '../Images/facility-vet.svg',
    '../Images/facility-indoor-play.svg',
    '../Images/facility-forest.svg',
    '../Images/hero-hotel.svg'
  ],
  gallery: [
    '../Images/hero-hotel.svg',
    '../Images/facility-park.svg',
    '../Images/facility-grooming.svg',
    '../Images/facility-forest.svg',
    '../Images/facility-vet.svg',
    '../Images/facility-indoor-play.svg'
  ],
  about: '../Images/facility-park.svg',
  heroVideo: '../Videos/dogs-animated.svg'
};

/* ── جلب صور من Pixabay (fallback) ── */
async function pxImg(query, count = 3) {
  try {
    const url = `https://pixabay.com/api/?key=${PIXABAY_KEY}&q=${encodeURIComponent(query)}&per_page=${count}&safesearch=true&image_type=photo&order=popular&min_width=400&lang=en`;
    const res  = await fetch(url);
    const data = await res.json();
    return data.hits || [];
  } catch (err) { return []; }
}

async function pxVid(query) {
  try {
    const url  = `https://pixabay.com/api/videos/?key=${PIXABAY_KEY}&q=${encodeURIComponent(query)}&per_page=5&safesearch=true&order=popular&lang=en`;
    const res  = await fetch(url);
    const data = await res.json();
    return data.hits || [];
  } catch (err) { return []; }
}

/* ── تحميل الفيديو/الصورة المتحركة للهيرو ── */
async function loadHeroVideo() {
  const hv = document.getElementById('hv');
  // استخدام SVG المتحرك المحلي أولاً
  hv.style.display = 'none';
  const bg = document.getElementById('hero');
  const imgEl = document.getElementById('hero-local-img');
  if (imgEl) {
    imgEl.src = LOCAL_IMAGES.heroVideo;
    imgEl.style.display = 'block';
    return;
  }
  // fallback: Pixabay video
  const vids = await pxVid('dog playing happy');
  if (vids.length) {
    const v = vids[0].videos;
    const src = v.medium?.url || v.small?.url || v.tiny?.url;
    if (src) { hv.src = src; hv.style.display = 'block'; hv.load(); }
  }
}

/* ── تحميل صور المرافق ── */
async function loadFacilityImages() {
  const queries = [
    'dog grooming salon','dog cozy warm room','dog car transport',
    'dog park outdoor','dog veterinary care','dog indoor play',
    'dog forest walk','dog photo portrait'
  ];
  for (let i = 0; i < 8; i++) {
    const ph = document.getElementById(`fph${i}`);
    if (!ph) continue;
    // صورة محلية أولاً
    const img = document.createElement('img');
    img.className = 'fc-img';
    img.alt = '';
    img.loading = 'lazy';
    img.src = LOCAL_IMAGES.facility[i];
    // محاولة Pixabay كـ fallback
    img.onerror = async () => {
      const hits = await pxImg(queries[i], 1);
      if (hits.length) img.src = hits[0].webformatURL;
    };
    ph.replaceWith(img);
  }
}

/* ── تحميل صور بطاقات الحزم ── */
async function loadPackageImages() {
  const localPkg = [
    '../Images/facility-indoor-play.svg',
    '../Images/facility-park.svg',
    '../Images/facility-grooming.svg'
  ];
  const headers = document.querySelectorAll('.pc-hd');
  headers.forEach((hd, i) => {
    if (!localPkg[i]) return;
    const img = document.createElement('img');
    img.className = 'pc-hd-img';
    img.src = localPkg[i];
    img.alt = '';
    img.loading = 'lazy';
    hd.insertBefore(img, hd.firstChild);
  });
}

/* ── تحميل صورة "عن الشركة" ── */
async function loadAboutImage() {
  const ph = document.getElementById('ab-ph');
  if (!ph) return;
  const img = document.createElement('img');
  img.className = 'ab-img';
  img.src = LOCAL_IMAGES.about;
  img.alt = 'كلاب في لوفينغ هومز';
  img.loading = 'lazy';
  ph.replaceWith(img);
}
/* ═══════════════════════════════════════
   cursor.js – Custom Cursor Logic
   ═══════════════════════════════════════ */

(function initCursor() {
  const dot  = document.getElementById('cur');
  const ring = document.getElementById('cur-r');
  let mx = 0, my = 0, rx = 0, ry = 0;

  // Track mouse position
  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  // Animate cursor with lag on ring
  (function animateCursor() {
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
    rx += (mx - rx) * 0.1;
    ry += (my - ry) * 0.1;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateCursor);
  })();

  // Hover effect on interactive elements
  const interactives = 'a, button, .fc, .pc, .gi, input, select, textarea';
  document.querySelectorAll(interactives).forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('hov'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('hov'));
  });

  // Hide/show cursor when leaving/entering viewport
  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  });
})();
/* ═══════════════════════════════════════
   particles.js – Hero Particle System
   ═══════════════════════════════════════ */

(function initParticles() {
  const canvas = document.getElementById('pcvs');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }

    reset() {
      this.x     = Math.random() * W;
      this.y     = Math.random() * H;
      this.r     = Math.random() * 1.8 + 0.4;
      this.vx    = (Math.random() - 0.5) * 0.35;
      this.vy    = -Math.random() * 0.55 - 0.15;
      this.alpha = Math.random() * 0.45 + 0.1;
      this.life  = 0;
      this.maxLife = Math.random() * 220 + 100;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life > this.maxLife || this.y < -8) this.reset();
    }

    draw() {
      const fade = 1 - this.life / this.maxLife;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 171, 80, ${this.alpha * fade})`;
      ctx.fill();
    }
  }

  // Create initial particles
  for (let i = 0; i < 90; i++) {
    const p = new Particle();
    p.life = Math.random() * p.maxLife; // stagger start
    particles.push(p);
  }

  // Animation loop
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(draw);
  })();
})();
/* ═══════════════════════════════════════
   animations.js – Scroll & UI Animations
   ═══════════════════════════════════════ */

// ── SCROLL REVEAL ──
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('on'), i * 70);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.rv, .rvl, .rvr').forEach(el => revealObserver.observe(el));

// ── COUNT-UP ANIMATION ──
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.st-n[data-c]').forEach(el => {
        const target  = parseInt(el.dataset.c);
        let current   = 0;
        const step    = Math.ceil(target / 40);
        const timer   = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = current;
          if (current >= target) clearInterval(timer);
        }, 55);
      });
      countObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const statsEl = document.getElementById('stats');
if (statsEl) countObserver.observe(statsEl);

// ── 3D TILT ON CARDS ──
document.querySelectorAll('.pc, .fc').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ── PARALLAX SHAPES ON SCROLL ──
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const sh1 = document.querySelector('.sh1');
  const sh2 = document.querySelector('.sh2');
  if (sh1) sh1.style.transform = `rotate(${y * 0.04}deg) translateY(${y * 0.14}px)`;
  if (sh2) sh2.style.transform = `rotate(${-y * 0.03}deg) translateY(${y * 0.09}px)`;
});
/* ═══════════════════════════════════════
   nav.js – Navigation Logic
   ═══════════════════════════════════════ */

// ── STICKY NAV ON SCROLL ──
window.addEventListener('scroll', () => {
  const nav  = document.getElementById('nav');
  const btop = document.getElementById('bt');
  if (nav)  nav.classList.toggle('sc', window.scrollY > 55);
  if (btop) btop.classList.toggle('on', window.scrollY > 380);
});

// ── HAMBURGER MENU ──
const hamBtn   = document.querySelector('.ham');
const mobileNav = document.getElementById('mob-nav');

if (hamBtn && mobileNav) {
  hamBtn.addEventListener('click', () => {
    const isOpen = hamBtn.getAttribute('aria-expanded') === 'true';
    hamBtn.setAttribute('aria-expanded', !isOpen);
    mobileNav.classList.toggle('open', !isOpen);
  });

  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamBtn.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
    });
  });
}

// ── SMOOTH SCROLL ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── BACK TO TOP ──
const backBtn = document.getElementById('bt');
if (backBtn) {
  backBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
/* ═══════════════════════════════════════
   gallery.js – Photo Gallery & Lightbox
   ═══════════════════════════════════════ */

const GALLERY_IMGS = [
  { src: '../Images/hero-hotel.svg',         alt: 'فندق لوفينغ هومز الفاخر' },
  { src: '../Images/facility-park.svg',      alt: 'مرعى كلاب خارجي' },
  { src: '../Images/facility-grooming.svg',  alt: 'صالة الحلاقة' },
  { src: '../Images/facility-forest.svg',    alt: 'تمشية في الغابة' },
  { src: '../Images/facility-vet.svg',       alt: 'رعاية بيطرية' },
  { src: '../Images/facility-indoor-play.svg', alt: 'حظيرة اللعب الداخلية' }
];

/* ── Lightbox ── */
function openLightbox(src, alt) {
  document.getElementById('lb-img').src = src;
  document.getElementById('lb-img').alt = alt;
  document.getElementById('lb').classList.add('on');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  document.getElementById('lb').classList.remove('on');
  document.body.style.overflow = '';
}
document.getElementById('lb-x').addEventListener('click', closeLightbox);
document.getElementById('lb').addEventListener('click', e => { if (e.target === e.currentTarget) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

/* ── بناء المعرض ── */
async function loadGallery() {
  const grid = document.getElementById('gal-g');
  grid.innerHTML = '';
  GALLERY_IMGS.forEach((data, i) => {
    const item = document.createElement('div');
    item.className = 'gi rv';
    if (i === 0) { item.style.gridColumn = 'span 2'; item.style.gridRow = 'span 2'; }
    const h = i === 0 ? '310px' : '148px';
    item.innerHTML = `
      <img src="${data.src}" alt="${data.alt}" loading="lazy"
           style="width:100%;height:${h};object-fit:cover;display:block"/>
      <div class="gi-ov">
        <div class="gi-z">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>
      </div>`;
    item.querySelector('img').addEventListener('click', () => openLightbox(data.src, data.alt));
    grid.appendChild(item);
  });
  document.querySelectorAll('#gal-g .rv').forEach(el => revealObserver.observe(el));
}
/* ═══════════════════════════════════════
   form.js – Contact Form Handling
   ═══════════════════════════════════════ */

const contactForm = document.getElementById('cform');
const successBox  = document.getElementById('sbox');

if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name  = document.getElementById('fn').value.trim();
    const phone = document.getElementById('fp').value.trim();

    // Validation
    if (!name || !phone) {
      showError('يرجى ملء الحقول المطلوبة (الاسم ورقم الهاتف).');
      return;
    }
    if (phone.length < 8) {
      showError('يرجى إدخال رقم هاتف صحيح.');
      return;
    }

    // Success
    if (successBox) {
      successBox.style.display = 'block';
      contactForm.reset();
      setTimeout(() => { successBox.style.display = 'none'; }, 6000);
    }
  });
}

/**
 * Show inline error message
 * @param {string} message
 */
function showError(message) {
  alert(message);
}

// Input focus enhancement
document.querySelectorAll('input, select, textarea').forEach(field => {
  field.addEventListener('focus', () => {
    field.closest('.fg2')?.classList.add('focused');
  });
  field.addEventListener('blur', () => {
    field.closest('.fg2')?.classList.remove('focused');
  });
});
/* ═══════════════════════════════════════
   accessibility.js
   Dark Mode + Font Size Controls
   ═══════════════════════════════════════ */

(function () {

  const SIZES  = [0.85, 1, 1.15, 1.3];
  const LABELS = ['صغير', 'عادي', 'كبير', 'كبير جداً'];

  // load saved prefs
  const saved  = JSON.parse(localStorage.getItem('lh-prefs') || '{}');
  let dark     = saved.dark ?? false;
  let fsIdx    = saved.fsIdx ?? 1;  // index into SIZES

  // apply before paint to avoid flash
  if (dark) document.documentElement.classList.add('dark');
  document.documentElement.style.fontSize = (SIZES[fsIdx] * 100) + '%';

  document.addEventListener('DOMContentLoaded', () => {

    // ── inject widget HTML ──
    const widget = document.createElement('div');
    widget.id = 'a11y-w';
    widget.innerHTML = `
      <button id="a11y-btn" aria-label="إعدادات العرض" title="إعدادات العرض">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>
        </svg>
      </button>
      <div id="a11y-p" role="dialog" aria-label="إعدادات العرض" hidden>
        <div class="a11y-sec">
          <span class="a11y-lbl">حجم الخط</span>
          <div class="a11y-fs">
            <button id="fs-m" aria-label="تصغير الخط">A−</button>
            <span id="fs-v">${LABELS[fsIdx]}</span>
            <button id="fs-p" aria-label="تكبير الخط">A+</button>
          </div>
          <div class="a11y-dots">
            ${SIZES.map((_,i) => `<button class="fsd${i===fsIdx?' on':''}" data-i="${i}" aria-label="${LABELS[i]}"></button>`).join('')}
          </div>
        </div>
        <div class="a11y-div"></div>
        <div class="a11y-sec">
          <span class="a11y-lbl">وضع العرض</span>
          <button id="a11y-dk" class="${dark?'dk-on':''}">
            <span class="dk-ic">${dark?'☀️':'🌙'}</span>
            <span>${dark?'وضع النهار':'الوضع الليلي'}</span>
          </button>
        </div>
        <button id="a11y-rst">↺ إعادة الضبط</button>
      </div>
    `;
    document.body.appendChild(widget);

    // ── inject CSS ──
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.appendChild(s);

    // ── refs ──
    const btn   = document.getElementById('a11y-btn');
    const panel = document.getElementById('a11y-p');
    const fsM   = document.getElementById('fs-m');
    const fsP   = document.getElementById('fs-p');
    const fsV   = document.getElementById('fs-v');
    const dkBtn = document.getElementById('a11y-dk');
    const rst   = document.getElementById('a11y-rst');

    // ── toggle panel ──
    btn.addEventListener('click', e => {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
    });
    document.addEventListener('click', e => {
      if (!widget.contains(e.target)) panel.hidden = true;
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') panel.hidden = true;
    });

    // ── font size ──
    fsM.addEventListener('click', () => { if (fsIdx > 0) setFs(fsIdx - 1); });
    fsP.addEventListener('click', () => { if (fsIdx < SIZES.length-1) setFs(fsIdx + 1); });
    widget.querySelectorAll('.fsd').forEach(d2 => {
      d2.addEventListener('click', () => setFs(+d2.dataset.i));
    });

    function setFs(i) {
      fsIdx = i;
      document.documentElement.style.fontSize = (SIZES[i] * 100) + '%';
      fsV.textContent = LABELS[i];
      widget.querySelectorAll('.fsd').forEach((d2,j) => d2.classList.toggle('on', j===i));
      fsM.disabled = i === 0;
      fsP.disabled = i === SIZES.length - 1;
      save();
    }

    // ── dark mode ──
    dkBtn.addEventListener('click', () => {
      dark = !dark;
      document.documentElement.classList.toggle('dark', dark);
      dkBtn.classList.toggle('dk-on', dark);
      dkBtn.querySelector('.dk-ic').textContent = dark ? '☀️' : '🌙';
      dkBtn.querySelector('span:last-child').textContent = dark ? 'وضع النهار' : 'الوضع الليلي';
      save();
    });

    // ── reset ──
    rst.addEventListener('click', () => {
      dark = false; fsIdx = 1;
      document.documentElement.classList.remove('dark');
      document.documentElement.style.fontSize = '100%';
      dkBtn.classList.remove('dk-on');
      dkBtn.querySelector('.dk-ic').textContent = '🌙';
      dkBtn.querySelector('span:last-child').textContent = 'الوضع الليلي';
      setFs(1);
      save();
    });

    function save() {
      localStorage.setItem('lh-prefs', JSON.stringify({ dark, fsIdx }));
    }

    // init disabled states
    fsM.disabled = fsIdx === 0;
    fsP.disabled = fsIdx === SIZES.length - 1;
  });

  // ── Widget CSS ──
  const CSS = `
    #a11y-w {
      position: fixed;
      bottom: 88px;
      left: 22px;
      z-index: 9000;
      font-family: 'Tajawal', sans-serif;
      direction: rtl;
    }
    #a11y-btn {
      width: 46px; height: 46px;
      border-radius: 50%;
      background: var(--gold, #C8882A);
      border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 18px rgba(200,136,42,.4);
      transition: transform .2s, background .2s;
      color: #fff;
    }
    #a11y-btn:hover { transform: scale(1.08); background: var(--brown, #6B3A1F); }
    #a11y-btn svg { width: 20px; height: 20px; }

    #a11y-p {
      position: absolute;
      bottom: 56px; left: 0;
      width: 210px;
      background: var(--cream, #FAF5EC);
      border: 1px solid var(--sand, #E8D5B0);
      border-radius: 14px;
      padding: 16px 14px 12px;
      box-shadow: 0 8px 36px rgba(0,0,0,.15);
      animation: a11y-in .15s ease;
    }
    @keyframes a11y-in {
      from { opacity:0; transform:translateY(8px); }
      to   { opacity:1; transform:translateY(0); }
    }
    html.dark #a11y-p {
      background: #241408;
      border-color: #3A2010;
    }

    .a11y-sec { margin-bottom: 12px; }
    .a11y-lbl {
      display: block;
      font-size: .7rem; font-weight: 700;
      color: var(--muted, #8A6A50);
      letter-spacing: .07em; text-transform: uppercase;
      margin-bottom: 8px;
    }
    html.dark .a11y-lbl { color: #B09070; }

    .a11y-fs {
      display: flex; align-items: center;
      gap: 6px; margin-bottom: 8px;
    }
    .a11y-fs button {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--sand, #E8D5B0);
      border: 1px solid transparent;
      font-weight: 800; font-size: .8rem;
      cursor: pointer; transition: all .18s;
      color: var(--brown-dark, #3D1E0A);
      font-family: monospace;
      flex-shrink: 0;
    }
    .a11y-fs button:hover:not(:disabled) {
      background: var(--gold, #C8882A); color: #fff;
    }
    .a11y-fs button:disabled { opacity: .3; cursor: default; }
    html.dark .a11y-fs button { background: #3A2010; color: #E8C890; }

    #fs-v {
      flex: 1; text-align: center;
      font-size: .85rem; font-weight: 600;
      color: var(--text, #2A1810);
    }
    html.dark #fs-v { color: #E8C890; }

    .a11y-dots {
      display: flex; gap: 6px; justify-content: center;
    }
    .fsd {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--sand, #E8D5B0);
      border: none; cursor: pointer;
      padding: 0; transition: all .18s;
    }
    .fsd.on { background: var(--gold, #C8882A); transform: scale(1.35); }
    html.dark .fsd { background: #4A2A10; }
    html.dark .fsd.on { background: var(--gold, #C8882A); }

    .a11y-div {
      height: 1px; background: var(--sand, #E8D5B0);
      margin: 0 0 12px;
    }
    html.dark .a11y-div { background: #3A2010; }

    #a11y-dk {
      width: 100%; padding: 9px 12px;
      border-radius: 10px;
      border: 1.5px solid var(--sand, #E8D5B0);
      background: transparent;
      cursor: pointer; font-size: .88rem;
      display: flex; align-items: center; gap: 9px;
      font-family: 'Tajawal', sans-serif;
      color: var(--text, #2A1810);
      transition: all .2s; font-weight: 600;
    }
    #a11y-dk:hover { border-color: var(--gold, #C8882A); }
    #a11y-dk.dk-on {
      background: #120B04;
      border-color: var(--gold, #C8882A);
      color: #E8C890;
    }
    html.dark #a11y-dk { color: #E8C890; border-color: #3A2010; }
    html.dark #a11y-dk.dk-on { background: #0C0804; }
    .dk-ic { font-size: 1rem; }

    #a11y-rst {
      width: 100%; margin-top: 8px;
      padding: 7px; border-radius: 8px;
      border: 1px solid var(--sand, #E8D5B0);
      background: transparent; cursor: pointer;
      font-size: .78rem; color: var(--muted, #8A6A50);
      font-family: 'Tajawal', sans-serif;
      transition: all .18s;
    }
    #a11y-rst:hover {
      background: var(--sand, #E8D5B0);
      color: var(--text, #2A1810);
    }
    html.dark #a11y-rst { color: #8A6A50; border-color: #3A2010; }
    html.dark #a11y-rst:hover { background: #3A2010; color: #E8C890; }
  `;

})();
/* ═══════════════════════════════════════
   main.js – App Initialiser
   ═══════════════════════════════════════ */

// ── مؤقت الشاشة التحميلية ──
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('ldr');
    if (loader) loader.classList.add('hide');
  }, 2200);
});

// ── تحميل كل الوسائط من Pixabay ──
// يعمل مباشرة من المتصفح بدون خادم
(async function initMedia() {
  console.log('[Loving Homes] بدء تحميل الوسائط من Pixabay...');

  // فيديو الخلفية أولاً
  await loadHeroVideo();

  // تحميل باقي الصور بالتوازي
  await Promise.allSettled([
    loadFacilityImages(),
    loadPackageImages(),
    loadAboutImage(),
    loadGallery()
  ]);

  console.log('[Loving Homes] اكتمل تحميل جميع الوسائط');
})();
