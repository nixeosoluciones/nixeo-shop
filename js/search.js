// ============================================================
// NIXEO SHOP - Búsqueda con autocompletado
// ============================================================
const searchModule = {
  input: null,
  btn: null,
  suggestions: null,

  init() {
    this.input = document.getElementById('searchInput');
    this.btn = document.getElementById('searchBtn');
    this.suggestions = document.getElementById('searchSuggestions');
    if (!this.input) return;

    const onInput = window.ShopApp.debounce(() => this.handleInput(), 250);
    this.input.addEventListener('input', onInput);
    this.input.addEventListener('focus', () => this.handleInput());
    this.input.addEventListener('keydown', e => this.handleKeyDown(e));

    if (this.btn) this.btn.addEventListener('click', () => this.performSearch());

    document.addEventListener('click', e => {
      if (this.suggestions && !e.target.closest('.search-wrapper')) this.hide();
    });
  },

  handleInput() {
    const query = this.input.value.trim().toLowerCase();
    if (query.length < 2) return this.hide();
    this.render(this.search(query), query);
  },

  handleKeyDown(e) {
    if (e.key === 'Enter') { e.preventDefault(); this.performSearch(); }
    if (e.key === 'Escape') this.hide();
  },

  search(query) {
    return window.ShopProducts.filter(p => {
      const q = query.toLowerCase();
      return p.name.toLowerCase().includes(q) ||
             p.brand.toLowerCase().includes(q) ||
             p.category.toLowerCase().includes(q) ||
             (p.tags && p.tags.some(t => t.toLowerCase().includes(q)));
    }).slice(0, 6);
  },

  render(results, query) {
    if (!this.suggestions) return;

    if (results.length === 0) {
      this.suggestions.innerHTML = `<div class="no-suggestions">Sin resultados para "${query}"</div>`;
      this.suggestions.style.display = 'block';
      return;
    }

    this.suggestions.innerHTML = results.map(p => `
      <div class="suggestion-item" data-id="${p.id}">
        <img src="${p.image}" alt="${p.name}" class="suggestion-image" loading="lazy">
        <div class="suggestion-info">
          <div class="suggestion-title">${this.highlight(p.name, query)}</div>
          <div class="suggestion-category">${p.brand} · ${window.ShopApp.categories[p.category] || p.category}</div>
          <div class="suggestion-price">${window.ShopApp.formatPrice(p.price)}</div>
        </div>
      </div>
    `).join('');

    this.suggestions.querySelectorAll('.suggestion-item').forEach(item => {
      item.addEventListener('click', () => {
        this.hide();
        window.ShopCart.openQuickView(item.dataset.id);
      });
    });

    this.suggestions.style.display = 'block';
  },

  highlight(text, query) {
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return `${text.slice(0, idx)}<strong>${text.slice(idx, idx + query.length)}</strong>${text.slice(idx + query.length)}`;
  },

  hide() {
    if (this.suggestions) this.suggestions.style.display = 'none';
  },

  performSearch() {
    const query = this.input.value.trim();
    if (!query) return;
    this.hide();

    const q = query.toLowerCase();
    const results = window.ShopProducts.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.tags && p.tags.some(t => t.toLowerCase().includes(q)))
    );

    if (window.ShopFilters) {
      window.ShopFilters.applyExternalSearch(results, query);
      document.querySelector('.featured-section').scrollIntoView({ behavior: 'smooth' });
    }
  },
};

window.ShopSearch = searchModule;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => searchModule.init());
} else {
  searchModule.init();
}
