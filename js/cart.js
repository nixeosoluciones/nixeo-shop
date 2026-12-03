// ============================================================
// NIXEO SHOP - Carrito de compras y favoritos
// ============================================================
const cartModule = {
  cart: [],
  wishlist: [],
  cartPanelOpen: false,
  initialized: false,

  init() {
    if (this.initialized) return;
    this.loadCart();
    this.loadWishlist();
    this.setupEventListeners();
    this.renderCart();
    this.updateCartCount();
    this.updateWishlistCount();
    this.initialized = true;
  },

  // --- Persistencia ---
  loadCart() {
    this.cart = this.load('nixeo_cart', []);
  },

  loadWishlist() {
    this.wishlist = this.load('nixeo_wishlist', []);
  },

  load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.error('Error loading', key, e);
      return fallback;
    }
  },

  saveCart() {
    localStorage.setItem('nixeo_cart', JSON.stringify(this.cart));
    this.updateCartCount();
  },

  saveWishlist() {
    localStorage.setItem('nixeo_wishlist', JSON.stringify(this.wishlist));
    this.updateWishlistCount();
  },

  // --- Eventos ---
  setupEventListeners() {
    const cartBtn = document.getElementById('cartBtn');
    const closeCart = document.getElementById('closeCart');
    const cartOverlay = document.getElementById('cartOverlay');

    if (cartBtn) cartBtn.addEventListener('click', () => this.toggleCartPanel());
    if (closeCart) closeCart.addEventListener('click', () => this.closeCartPanel());
    if (cartOverlay) cartOverlay.addEventListener('click', () => this.closeCartPanel());

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (this.cartPanelOpen) this.closeCartPanel();
      const modal = document.getElementById('quickViewModal');
      if (modal && modal.classList.contains('show')) this.closeQuickView();
    });

    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) clearCartBtn.addEventListener('click', () => this.clearCart());

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
      this.showToast('Pago no disponible — esta es una demostración', 'info');
    });

    // Delegación global: agregar al carrito
    document.addEventListener('click', e => {
      const addBtn = e.target.closest('.add-to-cart-btn');
      if (addBtn && addBtn.dataset.productId) {
        this.addToCart(addBtn.dataset.productId);
        this.bumpCart();
      }
    });

    // Delegación global: favoritos
    document.addEventListener('click', e => {
      const wishBtn = e.target.closest('.wishlist-btn[data-product-id]');
      if (wishBtn) this.toggleWishlist(wishBtn.dataset.productId);
    });

    // Delegación global: vista rápida
    document.addEventListener('click', e => {
      const qvBtn = e.target.closest('.quick-view-btn[data-product-id]');
      if (qvBtn) this.openQuickView(qvBtn.dataset.productId);
    });

    // Cerrar modal
    const closeModal = document.getElementById('closeModal');
    if (closeModal) closeModal.addEventListener('click', () => this.closeQuickView());

    const modal = document.getElementById('quickViewModal');
    if (modal) modal.addEventListener('click', e => {
      if (e.target === modal) this.closeQuickView();
    });
  },

  bumpCart() {
    const badge = document.getElementById('cartCount');
    if (!badge) return;
    badge.style.animation = 'none';
    void badge.offsetWidth;
    badge.style.animation = '';
  },

  // --- Panel del carrito ---
  toggleCartPanel() {
    this.cartPanelOpen ? this.closeCartPanel() : this.openCartPanel();
  },

  openCartPanel() {
    document.getElementById('cartPanel').classList.add('open');
    document.getElementById('cartOverlay').classList.add('open');
    this.cartPanelOpen = true;
    document.body.style.overflow = 'hidden';
  },

  closeCartPanel() {
    document.getElementById('cartPanel').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('open');
    this.cartPanelOpen = false;
    document.body.style.overflow = '';
  },

  // --- Operaciones del carrito ---
  addToCart(productId, quantity = 1) {
    const product = window.ShopProducts.find(p => p.id === productId);
    if (!product) return;

    const existing = this.cart.find(i => i.id === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        originalPrice: product.originalPrice,
        discount: product.discount,
        image: product.image,
        quantity,
      });
    }

    this.saveCart();
    this.renderCart();
    this.showToast(`${product.name} agregado al carrito`, 'success');
  },

  removeFromCart(productId) {
    this.cart = this.cart.filter(i => i.id !== productId);
    this.saveCart();
    this.renderCart();
    this.showToast('Producto eliminado del carrito', 'info');
  },

  updateCartQuantity(productId, newQuantity) {
    const item = this.cart.find(i => i.id === productId);
    if (!item) return;
    if (newQuantity <= 0) return this.removeFromCart(productId);
    item.quantity = newQuantity;
    this.saveCart();
    this.renderCart();
  },

  clearCart() {
    if (!this.cart.length) return;
    if (!confirm('¿Vaciar el carrito?')) return;
    this.cart = [];
    this.saveCart();
    this.renderCart();
    this.showToast('Carrito vaciado', 'info');
  },

  // --- Favoritos ---
  toggleWishlist(productId) {
    const product = window.ShopProducts.find(p => p.id === productId);
    if (!product) return;

    const idx = this.wishlist.findIndex(i => i.id === productId);
    if (idx > -1) {
      this.wishlist.splice(idx, 1);
      this.showToast(`${product.name} eliminado de favoritos`, 'info');
    } else {
      this.wishlist.push({
        id: product.id, name: product.name, brand: product.brand,
        price: product.price, image: product.image,
      });
      this.showToast(`${product.name} agregado a favoritos`, 'success');
    }

    this.saveWishlist();

    // Actualizar todos los botones visibles de este producto
    document.querySelectorAll(`.wishlist-btn[data-product-id="${productId}"]`).forEach(btn => {
      btn.classList.toggle('active', this.isInWishlist(productId));
    });
  },

  isInWishlist(productId) {
    return this.wishlist.some(i => i.id === productId);
  },

  // --- Vista rápida ---
  openQuickView(productId) {
    const product = window.ShopProducts.find(p => p.id === productId);
    if (!product) return;

    const body = document.getElementById('modalBody');
    const inWish = this.isInWishlist(product.id);

    body.innerHTML = `
      <div class="quick-view-content">
        <div class="quick-view-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </div>
        <div class="quick-view-info">
          <div class="quick-view-brand">${product.brand}</div>
          <h3>${product.name}</h3>
          <div class="quick-view-rating">
            ${window.ShopApp.generateStarRating(product.rating)}
            <span>(${product.reviews} reseñas)</span>
          </div>
          <div class="quick-view-price">
            ${product.originalPrice ? `<span class="original-price">${window.ShopApp.formatPrice(product.originalPrice)}</span>` : ''}
            <span class="current-price">${window.ShopApp.formatPrice(product.price)}</span>
            ${product.discount ? `<span class="discount-badge">-${product.discount}%</span>` : ''}
          </div>
          <div class="quick-view-description"><p>${product.description}</p></div>
          <div class="quick-view-actions">
            <button class="btn btn-primary" id="qvAddCart">Agregar al carrito</button>
            <button class="btn btn-secondary" id="qvWish">${inWish ? '✓ En favoritos' : 'Agregar a favoritos'}</button>
          </div>
        </div>
      </div>
    `;

    // Listeners internos del modal
    body.querySelector('#qvAddCart').addEventListener('click', () => {
      this.addToCart(product.id);
      this.closeQuickView();
    });
    body.querySelector('#qvWish').addEventListener('click', () => {
      this.toggleWishlist(product.id);
      const nowIn = this.isInWishlist(product.id);
      body.querySelector('#qvWish').textContent = nowIn ? '✓ En favoritos' : 'Agregar a favoritos';
    });

    const modal = document.getElementById('quickViewModal');
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  },

  closeQuickView() {
    document.getElementById('quickViewModal').classList.remove('show');
    document.body.style.overflow = '';
  },

  // --- Render del carrito ---
  renderCart() {
    const itemsEl = document.getElementById('cartItems');
    const emptyEl = document.getElementById('cartEmpty');
    const footerEl = document.getElementById('cartFooter');
    if (!itemsEl) return;

    if (this.cart.length === 0) {
      emptyEl.style.display = 'flex';
      footerEl.style.display = 'none';
      itemsEl.innerHTML = '';
      return;
    }

    emptyEl.style.display = 'none';
    footerEl.style.display = 'block';

    itemsEl.innerHTML = this.cart.map(item => `
      <li class="cart-item" data-id="${item.id}">
        <div class="cart-item-image"><img src="${item.image}" alt="${item.name}" loading="lazy"></div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-brand">${item.brand}</div>
          <div class="cart-item-price">
            ${item.originalPrice ? `<span class="original-price">${window.ShopApp.formatPrice(item.originalPrice)}</span>` : ''}
            <span class="current-price">${window.ShopApp.formatPrice(item.price)}</span>
          </div>
        </div>
        <div class="cart-item-actions">
          <div class="quantity-control">
            <button class="quantity-btn" data-action="dec" data-id="${item.id}" ${item.quantity <= 1 ? 'disabled' : ''}>−</button>
            <span class="quantity-display">${item.quantity}</span>
            <button class="quantity-btn" data-action="inc" data-id="${item.id}">+</button>
          </div>
          <button class="remove-btn" data-action="remove" data-id="${item.id}" aria-label="Eliminar producto">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5-4v12m-4-4v4m8-4v4M5 7h14"/></svg>
          </button>
        </div>
      </li>
    `).join('');

    // Delegación de eventos del carrito
    itemsEl.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const { action, id } = btn.dataset;
        const item = this.cart.find(i => i.id === id);
        if (!item) return;
        if (action === 'inc') this.updateCartQuantity(id, item.quantity + 1);
        if (action === 'dec') this.updateCartQuantity(id, item.quantity - 1);
        if (action === 'remove') this.removeFromCart(id);
      });
    });

    // Totales
    const subtotal = this.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shipping = subtotal >= 499 ? 0 : 50;
    document.getElementById('cartSubtotal').textContent = window.ShopApp.formatPrice(subtotal);
    document.getElementById('cartShipping').textContent = shipping === 0 ? 'Gratis' : window.ShopApp.formatPrice(shipping);
    document.getElementById('cartTotal').textContent = window.ShopApp.formatPrice(subtotal + shipping);
  },

  updateCartCount() {
    const el = document.getElementById('cartCount');
    if (!el) return;
    const total = this.cart.reduce((sum, i) => sum + i.quantity, 0);
    el.textContent = total;
  },

  updateWishlistCount() {
    const el = document.getElementById('wishlistCount');
    if (el) el.textContent = this.wishlist.length;
  },

  showToast(message, type = 'info') {
    if (window.ShopApp && window.ShopApp.showToast) {
      window.ShopApp.showToast(message, type);
    }
  },
};

window.ShopCart = cartModule;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => cartModule.init());
} else {
  cartModule.init();
}
