// ============================================================
// NIXEO SHOP - App principal
// ============================================================

// --- Datos de categorías con imágenes SVG ---
const categoryImages = {
  all: 'assets/images/categories/cat_all.svg',
  abarrotes: 'assets/images/categories/cat_fruits.svg',
  electronica: 'assets/images/categories/cat_tech.svg',
  computacion: 'assets/images/categories/cat_computer.svg',
  hogar: 'assets/images/categories/cat_cleaning.svg',
  electrodomesticos: 'assets/images/categories/cat_appliances.svg',
  ropa: 'assets/images/categories/cat_clothes.svg',
  belleza: 'assets/images/categories/cat_beauty.svg',
  deportes: 'assets/images/categories/cat_sports.svg',
  mascotas: 'assets/images/categories/cat_pet.svg',
  ofertas: 'assets/images/categories/cat_deal.svg',
};

const CATEGORIES = {
  all: 'Todos',
  abarrotes: 'Abarrotes',
  electronica: 'Electrónica',
  computacion: 'Computación',
  hogar: 'Hogar',
  electrodomesticos: 'Electrodomésticos',
  ropa: 'Ropa',
  belleza: 'Belleza',
  deportes: 'Deportes',
  mascotas: 'Mascotas',
  ofertas: 'Ofertas',
};

// --- Slides del carrusel ---
const bannerSlides = [
  {
    id: 1,
    title: 'Ofertas de Temporada',
    subtitle: 'Hasta 50% de descuento en toda la tienda',
    description: 'Descubre los mejores descuentos del año en tecnología, hogar y moda.',
    image: 'assets/images/banners/banner1.svg',
    category: 'ofertas',
  },
  {
    id: 2,
    title: 'Tecnología con Descuentos',
    subtitle: 'Productos tecnológicos rebajados hasta un 40%',
    description: 'Las mejores marcas con descuentos exclusivos para ti.',
    image: 'assets/images/banners/banner2.svg',
    category: 'electronica',
  },
  {
    id: 3,
    title: 'Productos para el Hogar',
    subtitle: 'Transforma tu espacio con descuentos especiales',
    description: 'Muebles, electrodomésticos y decoración con precios increíbles.',
    image: 'assets/images/banners/banner3.svg',
    category: 'hogar',
  },
  {
    id: 4,
    title: 'Promociones en Supermercado',
    subtitle: 'Hasta 30% de descuento en abarrotes y víveres',
    description: 'Artículos de primera necesidad a los mejores precios.',
    image: 'assets/images/banners/banner4.svg',
    category: 'abarrotes',
  },
  {
    id: 5,
    title: 'Descuentos Exclusivos',
    subtitle: 'Sólo por tiempo limitado',
    description: 'Beneficios exclusivos para clientes de NIXEO SHOP.',
    image: 'assets/images/banners/banner5.svg',
    category: 'ofertas',
  },
];

// --- Banners promocionales inferiores ---
const promotions = [
  {
    title: 'Promociones en Supermercado',
    description: 'Hasta 30% de descuento en abarrotes y víveres seleccionados.',
    image: 'assets/images/banners/banner4.svg',
    category: 'abarrotes',
  },
  {
    title: 'Descuentos Exclusivos',
    description: 'Sólo por tiempo limitado, beneficios para clientes registrados.',
    image: 'assets/images/banners/banner5.svg',
    category: 'ofertas',
  },
];

// ============================================================
// Utilidades globales
// ============================================================
function formatPrice(price) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function getDiscountedPrice(originalPrice, discountPercent) {
  return originalPrice - (originalPrice * discountPercent) / 100;
}

function generateStarRating(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5 ? 1 : 0;
  const emptyStars = 5 - fullStars - halfStar;
  const starPath = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-5-4.87 8.18-0.01z';

  let html = '';
  for (let i = 0; i < fullStars; i++) {
    html += `<svg class="star-icon" viewBox="0 0 24 24"><path d="${starPath}"/></svg>`;
  }
  if (halfStar) {
    html += `<svg class="star-icon" viewBox="0 0 24 24" style="clip-path:inset(0 50% 0 0)"><path d="${starPath}"/><path d="${starPath}" fill="#DEE1E6" transform="translate(0.01,0)"/></svg>`;
  }
  for (let i = 0; i < emptyStars; i++) {
    html += `<svg class="star-icon empty" viewBox="0 0 24 24"><path d="${starPath}"/></svg>`;
  }
  return html;
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-message">${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

function saveToLocalStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.error(e); }
}

function loadFromLocalStorage(key, defaultValue) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

// ============================================================
// Contador regresivo ofertas del día
// ============================================================
function updateCountdown() {
  const el = document.getElementById('timerDisplay');
  if (!el) return;
  const now = new Date();
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  let diff = end - now;
  if (diff <= 0) diff = 0;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  el.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ============================================================
// Carrusel de banners
// ============================================================
const carousel = {
  current: 0,
  timer: null,
  interval: 5500,

  init() {
    const track = document.getElementById('carouselTrack');
    const indicators = document.getElementById('carouselIndicators');
    if (!track || !indicators) return;

    // Renderizar slides
    track.innerHTML = bannerSlides.map(slide => `
      <div class="carousel-slide" style="background-image:url('${slide.image}')">
        <div class="carousel-content">
          <div class="carousel-text">
            <h2>${slide.title}</h2>
            <p class="carousel-subtitle">${slide.subtitle}</p>
            <p>${slide.description}</p>
            <button class="carousel-btn" data-category="${slide.category}">
              Ver ofertas
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:18px;height:18px"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>
      </div>
    `).join('');

    // Indicadores
    indicators.innerHTML = bannerSlides.map((_, i) => `
      <button class="carousel-indicator${i === 0 ? ' active' : ''}" data-index="${i}" aria-label="Ir al banner ${i + 1}"></button>
    `).join('');

    // Listeners
    document.getElementById('carouselPrev').addEventListener('click', () => this.prev());
    document.getElementById('carouselNext').addEventListener('click', () => this.next());

    indicators.querySelectorAll('.carousel-indicator').forEach(btn => {
      btn.addEventListener('click', () => this.goTo(parseInt(btn.dataset.index)));
    });

    // Botones de categoría dentro de los slides
    track.querySelectorAll('.carousel-btn[data-category]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.ShopFilters) window.ShopFilters.setCategory(btn.dataset.category);
        document.querySelector('.featured-section').scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Auto-play + pausa al pasar el mouse
    this.start();
    const container = document.querySelector('.carousel-container');
    container.addEventListener('mouseenter', () => this.stop());
    container.addEventListener('mouseleave', () => this.start());

    // Swipe en móvil
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? this.next() : this.prev();
    }, { passive: true });

    this.update();
  },

  start() { this.stop(); this.timer = setInterval(() => this.next(), this.interval); },
  stop() { if (this.timer) clearInterval(this.timer); },

  next() { this.goTo((this.current + 1) % bannerSlides.length); },
  prev() { this.goTo((this.current - 1 + bannerSlides.length) % bannerSlides.length); },

  goTo(index) {
    this.current = index;
    this.update();
    this.start();
  },

  update() {
    const track = document.getElementById('carouselTrack');
    track.style.transform = `translateX(-${this.current * 100}%)`;
    document.querySelectorAll('.carousel-indicator').forEach((el, i) => {
      el.classList.toggle('active', i === this.current);
    });
  },
};

// ============================================================
// Renderizado de secciones estáticas
// ============================================================
function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid || !window.ShopCategories) return;

  const counts = {};
  window.ShopProducts.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });

  grid.innerHTML = window.ShopCategories
    .filter(c => c.id !== 'all' && c.id !== 'ofertas' && (counts[c.id] || 0) > 0)
    .map(c => `
      <div class="category-card" data-category="${c.id}" role="listitem" tabindex="0">
        <img src="${categoryImages[c.id]}" alt="${c.name}" class="category-image" loading="lazy">
        <h3 class="category-name">${c.name}</h3>
        <span class="category-count">${counts[c.id] || 0} productos</span>
      </div>
    `).join('');

  grid.querySelectorAll('.category-card').forEach(card => {
    const go = () => {
      if (window.ShopFilters) window.ShopFilters.setCategory(card.dataset.category);
      document.querySelector('.featured-section').scrollIntoView({ behavior: 'smooth' });
    };
    card.addEventListener('click', go);
    card.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  });
}

function renderPromos() {
  const container = document.getElementById('promoBanners');
  if (!container) return;

  container.innerHTML = promotions.map(p => `
    <div class="promo-banner" data-category="${p.category}">
      <img src="${p.image}" alt="${p.title}" class="promo-image" loading="lazy">
      <div class="promo-content">
        <h3 class="promo-title">${p.title}</h3>
        <p class="promo-description">${p.description}</p>
        <a href="#" class="promo-link">
          Ver más
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:15px;height:15px"><polyline points="9 18 15 12 9 6"/></svg>
        </a>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.promo-banner').forEach(b => {
    b.querySelector('.promo-link').addEventListener('click', e => {
      e.preventDefault();
      if (window.ShopFilters) window.ShopFilters.setCategory(b.dataset.category);
      document.querySelector('.featured-section').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderMobileMenu() {
  const list = document.getElementById('mobileMenuList');
  if (!list || !window.ShopCategories) return;

  const icons = {
    all: '🏠', abarrotes: '🛒', electronica: '📱', computacion: '💻', hogar: '🏠',
    electrodomesticos: '❄️', ropa: '👕', belleza: '💄', deportes: '⚽', mascotas: '🐾', ofertas: '🔥',
  };

  const counts = {};
  window.ShopProducts.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });

  list.innerHTML = window.ShopCategories
    .filter(c => c.id === 'all' || c.id === 'ofertas' || (counts[c.id] || 0) > 0)
    .map(c => `
    <li>
      <a href="#" class="mobile-menu-item" data-category="${c.id}">
        <span>${icons[c.id] || '📦'}</span> ${c.name}
      </a>
    </li>
  `).join('');

  list.querySelectorAll('.mobile-menu-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      if (window.ShopFilters) window.ShopFilters.setCategory(item.dataset.category);
      document.getElementById('mobileMenuOverlay').classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ============================================================
// Scroll reveal (animación al hacer scroll)
// ============================================================
function initScrollReveal() {
  const targets = document.querySelectorAll('.section, .product-card, .category-card, .promo-banner');
  targets.forEach(t => t.classList.add('scroll-reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(t => observer.observe(t));
}

// ============================================================
// Inicialización
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Módulos
  if (window.ShopFilters) window.ShopFilters.init();
  if (window.ShopCart) window.ShopCart.init();
  if (window.ShopSearch) window.ShopSearch.init();

  // Secciones
  renderCategories();
  renderPromos();
  renderMobileMenu();
  carousel.init();

  // Contador
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Navegación por categorías
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.ShopFilters) window.ShopFilters.setCategory(item.dataset.category);
    });
  });

  // Ordenamiento
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      if (window.ShopFilters) window.ShopFilters.filterAndRender();
    });
  }

  // Menú móvil
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeMobileMenu = document.getElementById('closeMobileMenu');
  const overlay = document.getElementById('mobileMenuOverlay');
  if (mobileMenuBtn && overlay) {
    mobileMenuBtn.addEventListener('click', () => {
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }
  if (closeMobileMenu && overlay) {
    closeMobileMenu.addEventListener('click', () => {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    });
  }

  // Botones placeholder
  ['signInBtn', 'locationBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => showToast('Función disponible próximamente (demo)'));
  });

  // Scroll reveal
  initScrollReveal();
});

// Exportar utilidades
window.ShopApp = {
  state: {},
  categories: CATEGORIES,
  categoryImages,
  bannerSlides,
  promotions,
  formatPrice,
  getDiscountedPrice,
  generateStarRating,
  debounce,
  updateCountdown,
  showToast,
  saveToLocalStorage,
  loadFromLocalStorage,
};
