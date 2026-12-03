// ============================================================
// NIXEO SHOP - Módulo de filtros y renderizado de productos
// ============================================================
const filtersModule = {
  activeCategory: 'all',
  activeFilters: { brand: null, minPrice: 0, maxPrice: 50000, rating: 0, onlyOffers: false },
  activeSort: 'destacados',

  init() {
    this.setupEventListeners();
    this.renderAllSections();
  },

  setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => this.setCategory(item.dataset.category));
    });

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', e => {
        this.activeSort = e.target.value;
        this.filterAndRender();
      });
    }
  },

  setCategory(category) {
    this.activeCategory = category;

    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.category === category);
    });

    this.filterAndRender();
  },

  applyExternalSearch(results, query) {
    this.renderProducts(results, `Resultados para: "${query}"`);
  },

  filterAndRender() {
    let filtered = window.ShopProducts.slice();

    if (this.activeCategory !== 'all') {
      if (this.activeCategory === 'ofertas') {
        filtered = filtered.filter(p => p.discount > 0);
      } else {
        filtered = filtered.filter(p => p.category === this.activeCategory);
      }
    }

    if (this.activeFilters.onlyOffers) {
      filtered = filtered.filter(p => p.discount > 0);
    }

    filtered = this.sortProducts(filtered, this.activeSort);

    const title = this.activeCategory === 'all'
      ? 'Todos los productos'
      : (window.ShopApp && window.ShopApp.categories[this.activeCategory]) || 'Productos';

    this.renderProducts(filtered, title);
  },

  sortProducts(list, sortType) {
    const sorted = list.slice();
    switch (sortType) {
      case 'price-asc': return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc': return sorted.sort((a, b) => b.price - a.price);
      case 'rating': return sorted.sort((a, b) => b.rating - a.rating);
      case 'discount': return sorted.sort((a, b) => b.discount - a.discount);
      default: return sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
  },

  renderProducts(list, title) {
    const grid = document.getElementById('featuredGrid');
    if (!grid) return;

    const titleEl = document.getElementById('featuredTitle');
    if (titleEl) titleEl.textContent = title;

    if (list.length === 0) {
      grid.innerHTML = '<p class="no-results">No se encontraron productos con ese criterio. Intenta con otra búsqueda.</p>';
      return;
    }

    grid.innerHTML = list.map(p => this.createProductCard(p)).join('');
    this.refreshWishlistStates(grid);
  },

  createProductCard(product) {
    const inWishlist = window.ShopCart && window.ShopCart.isInWishlist(product.id);
    return `
      <article class="product-card" role="listitem">
        ${product.discount > 0 ? `<span class="badge-discount">-${product.discount}%</span>` : ''}
        <button class="wishlist-btn${inWishlist ? ' active' : ''}" data-product-id="${product.id}" aria-label="Agregar a favoritos">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          <button class="quick-view-btn" data-product-id="${product.id}">Vista rápida</button>
        </div>
        <div class="product-info">
          <span class="product-brand">${product.brand}</span>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-rating">${window.ShopApp.generateStarRating(product.rating)}</div>
          <div class="product-price">
            ${product.originalPrice ? `<span class="original-price">${window.ShopApp.formatPrice(product.originalPrice)}</span>` : ''}
            <span class="current-price">${window.ShopApp.formatPrice(product.price)}</span>
          </div>
          <button class="add-to-cart-btn" data-product-id="${product.id}">Agregar al carrito</button>
        </div>
      </article>
    `;
  },

  refreshWishlistStates(scope) {
    if (!window.ShopCart) return;
    scope.querySelectorAll('.wishlist-btn').forEach(btn => {
      btn.classList.toggle('active', window.ShopCart.isInWishlist(btn.dataset.productId));
    });
  },

  renderGrid(elementId, list, limit) {
    const grid = document.getElementById(elementId);
    if (!grid) return;
    const items = limit ? list.slice(0, limit) : list;
    grid.innerHTML = items.map(p => this.createProductCard(p)).join('');
    this.refreshWishlistStates(grid);
  },

  renderAllSections() {
    const P = window.ShopProducts;
    this.renderGrid('featuredGrid', this.sortProducts(P.filter(p => p.featured), 'destacados'));
    this.renderGrid('dealsGrid', P.filter(p => p.dailyDeal || p.discount >= 25), 8);
    this.renderGrid('bestsellersGrid', P.filter(p => p.bestSeller), 8);
    this.renderGrid('techGrid', P.filter(p => p.category === 'electronica' || p.category === 'computacion'), 8);
    this.renderGrid('groceryGrid', P.filter(p => p.category === 'abarrotes'), 8);
    this.renderGrid('homeGrid', P.filter(p => p.category === 'hogar' || p.category === 'electrodomesticos'), 8);
    this.renderGrid('recommendedGrid', P.filter(p => p.rating >= 4.4), 8);
  },
};

window.ShopFilters = filtersModule;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => filtersModule.init());
} else {
  filtersModule.init();
}
