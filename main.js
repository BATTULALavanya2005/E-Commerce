// ShopEase E-commerce Application
import './style.css'

class ShopEaseStore {
  constructor() {
    this.cart = [];
    this.currentProduct = {
      id: 'cbd-oil-1000mg',
      name: 'ShopEase Premium CBD Oil 1000mg',
      price: 32.00,
      originalPrice: 42.00,
      image: 'https://images.pexels.com/photos/7019001/pexels-photo-7019001.jpeg?auto=compress&cs=tinysrgb&w=400',
      size: '50ml',
      inStock: 150
    };
    
    this.deliveryFee = 12.00;
    this.freeShippingThreshold = 49.00;
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.updateCartDisplay();
    this.initImageGallery();
  }

  bindEvents() {
    // Quantity controls
    $('#increase-qty').on('click', () => this.increaseQuantity());
    $('#decrease-qty').on('click', () => this.decreaseQuantity());
    $('#quantity-input').on('change', (e) => this.setQuantity(parseInt(e.target.value)));

    // Size selector
    $('#size-selector').on('change', (e) => this.updateSize(e.target.value));

    // Add to cart
    $('#add-to-cart').on('click', () => this.addToCart());

    // Cart toggle
    $('#cart-toggle').on('click', () => this.toggleCart());

    // Related product add to cart
    $('.product-card .btn').on('click', (e) => this.addRelatedProduct(e));
  }

  initImageGallery() {
    $('.thumbnail-image').on('click', (e) => {
      const $clicked = $(e.target);
      const newMainImage = $clicked.data('main');
      
      // Update main image
      $('#main-image').attr('src', newMainImage);
      
      // Update active thumbnail
      $('.thumbnail-image').removeClass('active');
      $clicked.addClass('active');
    });
  }

  increaseQuantity() {
    const currentQty = parseInt($('#quantity-input').val());
    const maxQty = this.currentProduct.inStock;
    
    if (currentQty < maxQty) {
      $('#quantity-input').val(currentQty + 1);
      this.animateQuantityChange();
    }
  }

  decreaseQuantity() {
    const currentQty = parseInt($('#quantity-input').val());
    
    if (currentQty > 1) {
      $('#quantity-input').val(currentQty - 1);
      this.animateQuantityChange();
    }
  }

  setQuantity(quantity) {
    const maxQty = this.currentProduct.inStock;
    
    if (quantity < 1) quantity = 1;
    if (quantity > maxQty) quantity = maxQty;
    
    $('#quantity-input').val(quantity);
  }

  animateQuantityChange() {
    $('#quantity-input').addClass('success-animation');
    setTimeout(() => {
      $('#quantity-input').removeClass('success-animation');
    }, 600);
  }

  updateSize(size) {
    this.currentProduct.size = size;
    
    // Update price based on size (example logic)
    const basePrices = {
      '30ml': { price: 28.00, original: 36.00 },
      '50ml': { price: 32.00, original: 42.00 },
      '100ml': { price: 58.00, original: 68.00 }
    };
    
    if (basePrices[size]) {
      this.currentProduct.price = basePrices[size].price;
      this.currentProduct.originalPrice = basePrices[size].original;
      
      $('.current-price').text(`$${this.currentProduct.price.toFixed(2)}`);
      $('.original-price').text(`$${this.currentProduct.originalPrice.toFixed(2)}`);
    }
  }

  addToCart() {
    const quantity = parseInt($('#quantity-input').val());
    const size = $('#size-selector').val();
    
    const cartItem = {
      id: `${this.currentProduct.id}-${size}`,
      name: this.currentProduct.name,
      price: this.currentProduct.price,
      image: this.currentProduct.image,
      size: size,
      quantity: quantity,
      subtotal: this.currentProduct.price * quantity
    };

    // Check if item already exists in cart
    const existingItemIndex = this.cart.findIndex(item => item.id === cartItem.id);
    
    if (existingItemIndex !== -1) {
      this.cart[existingItemIndex].quantity += quantity;
      this.cart[existingItemIndex].subtotal = this.cart[existingItemIndex].quantity * this.cart[existingItemIndex].price;
    } else {
      this.cart.push(cartItem);
    }

    this.updateCartDisplay();
    this.showAddToCartSuccess();
    this.showCart();
  }

  addRelatedProduct(e) {
    e.preventDefault();
    
    const $card = $(e.target).closest('.product-card');
    const productName = $card.find('.card-title').text();
    const priceText = $card.find('.current-price').text();
    const price = parseFloat(priceText.replace('$', ''));
    const image = $card.find('.card-img-top').attr('src');
    
    const relatedItem = {
      id: `related-${Date.now()}`,
      name: productName,
      price: price,
      image: image,
      size: 'Standard',
      quantity: 1,
      subtotal: price
    };

    this.cart.push(relatedItem);
    this.updateCartDisplay();
    this.showAddToCartSuccess();
    this.showCart();
  }

  showAddToCartSuccess() {
    const $button = $('#add-to-cart');
    const originalText = $button.html();
    
    $button.html('<i class="fas fa-check me-2"></i>Added!')
           .removeClass('btn-outline-primary')
           .addClass('btn-success');
    
    setTimeout(() => {
      $button.html(originalText)
             .removeClass('btn-success')
             .addClass('btn-outline-primary');
    }, 2000);
  }

  removeFromCart(itemId) {
    this.cart = this.cart.filter(item => item.id !== itemId);
    this.updateCartDisplay();
    
    if (this.cart.length === 0) {
      this.hideCart();
    }
  }

  updateCartItemQuantity(itemId, newQuantity) {
    const item = this.cart.find(item => item.id === itemId);
    if (item) {
      item.quantity = Math.max(1, newQuantity);
      item.subtotal = item.quantity * item.price;
      this.updateCartDisplay();
    }
  }

  calculateTotals() {
    const subtotal = this.cart.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = subtotal > 50 ? subtotal * 0.1 : 0; // 10% discount for orders over $50
    const deliveryFee = subtotal >= this.freeShippingThreshold ? 0 : this.deliveryFee;
    const total = subtotal - discount + deliveryFee;

    return { subtotal, discount, deliveryFee, total };
  }

  updateCartDisplay() {
    const itemCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    const { subtotal, discount, deliveryFee, total } = this.calculateTotals();

    // Update cart badge
    $('#cart-count').text(itemCount);
    $('#cart-total').text(`$${total.toFixed(2)}`);
    $('#cart-items-count').text(itemCount);

    // Update cart items
    const $cartItems = $('#cart-items');
    $cartItems.empty();

    this.cart.forEach(item => {
      const cartItemHtml = `
        <div class="cart-item p-3" data-item-id="${item.id}">
          <div class="row align-items-center">
            <div class="col-md-2">
              <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            </div>
            <div class="col-md-4">
              <div class="cart-item-title">${item.name}</div>
              <div class="text-muted small">${item.size}</div>
              <div class="cart-item-price">$${item.price.toFixed(2)} / item</div>
            </div>
            <div class="col-md-2">
              <div class="d-flex align-items-center">
                <button class="btn btn-sm btn-outline-secondary me-2 decrease-cart-qty" data-item-id="${item.id}">
                  <i class="fas fa-minus"></i>
                </button>
                <input type="number" class="form-control cart-item-quantity" 
                       value="${item.quantity}" min="1" 
                       data-item-id="${item.id}">
                <button class="btn btn-sm btn-outline-secondary ms-2 increase-cart-qty" data-item-id="${item.id}">
                  <i class="fas fa-plus"></i>
                </button>
              </div>
            </div>
            <div class="col-md-3">
              <div class="fw-bold text-primary">$${item.subtotal.toFixed(2)}</div>
            </div>
            <div class="col-md-1">
              <button class="btn btn-sm btn-outline-danger remove-cart-item" data-item-id="${item.id}">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      $cartItems.append(cartItemHtml);
    });

    // Update payment summary
    $('#subtotal').text(`$${subtotal.toFixed(2)}`);
    $('#discount').text(`-$${discount.toFixed(2)}`);
    $('#delivery-fee').text(deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`);
    $('#final-total').text(`$${total.toFixed(2)}`);

    // Bind cart item events
    this.bindCartItemEvents();
  }

  bindCartItemEvents() {
    $('.remove-cart-item').on('click', (e) => {
      const itemId = $(e.target).closest('.remove-cart-item').data('item-id');
      this.removeFromCart(itemId);
    });

    $('.increase-cart-qty').on('click', (e) => {
      const itemId = $(e.target).closest('.increase-cart-qty').data('item-id');
      const $input = $(`.cart-item-quantity[data-item-id="${itemId}"]`);
      const newQuantity = parseInt($input.val()) + 1;
      $input.val(newQuantity);
      this.updateCartItemQuantity(itemId, newQuantity);
    });

    $('.decrease-cart-qty').on('click', (e) => {
      const itemId = $(e.target).closest('.decrease-cart-qty').data('item-id');
      const $input = $(`.cart-item-quantity[data-item-id="${itemId}"]`);
      const currentQuantity = parseInt($input.val());
      if (currentQuantity > 1) {
        const newQuantity = currentQuantity - 1;
        $input.val(newQuantity);
        this.updateCartItemQuantity(itemId, newQuantity);
      }
    });

    $('.cart-item-quantity').on('change', (e) => {
      const itemId = $(e.target).data('item-id');
      const newQuantity = parseInt($(e.target).val());
      this.updateCartItemQuantity(itemId, newQuantity);
    });
  }

  toggleCart() {
    if (this.cart.length === 0) {
      alert('Your cart is empty. Add some products first!');
      return;
    }
    
    $('#cart-summary').toggle();
    
    // Scroll to cart if showing
    if ($('#cart-summary').is(':visible')) {
      $('html, body').animate({
        scrollTop: $('#cart-summary').offset().top - 100
      }, 500);
    }
  }

  showCart() {
    $('#cart-summary').show();
    $('html, body').animate({
      scrollTop: $('#cart-summary').offset().top - 100
    }, 500);
  }

  hideCart() {
    $('#cart-summary').hide();
  }
}

// Initialize the application when DOM is ready
$(document).ready(() => {
  window.shopEaseStore = new ShopEaseStore();
});

// Add some additional interactive features
$(document).ready(() => {
  // Smooth scrolling for navigation links
  $('.nav-link').on('click', function(e) {
    const href = $(this).attr('href');
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = $(href);
      if (target.length) {
        $('html, body').animate({
          scrollTop: target.offset().top - 100
        }, 500);
      }
    }
  });

  // Add loading effect to buttons
  $('.btn').on('click', function() {
    const $this = $(this);
    if (!$this.hasClass('loading')) {
      $this.addClass('loading');
      setTimeout(() => {
        $this.removeClass('loading');
      }, 500);
    }
  });

  // Product card hover effects
  $('.product-card').hover(
    function() {
      $(this).find('.card-img-top').css('transform', 'scale(1.05)');
    },
    function() {
      $(this).find('.card-img-top').css('transform', 'scale(1)');
    }
  );
});