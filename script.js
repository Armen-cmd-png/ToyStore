document.addEventListener("DOMContentLoaded", function () {
  // DOM Elements
  const modal = document.getElementById("cartModal");
  const cartBtn = document.querySelector(".cart");
  const closeBtn = document.querySelector(".close-modal");
  const continueBtn = document.querySelector(".btn-continue");
  const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");
  const cartCount = document.getElementById("cart-count");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const totalSpan = document.querySelector(".cart-total span");
  const checkoutBtn = document.querySelector(".btn-checkout");
  const catalogBtn = document.getElementById("catalog-btn");
  const shopNowBtns = document.querySelectorAll(".shop-now-btn");
  const subscribeForm = document.getElementById("subscribe-form");
  const subscribeSuccess = document.getElementById("subscribe-success");
  const subscribeEmail = document.getElementById("subscribe-email");

  // Cart Data
  let cart = JSON.parse(localStorage.getItem("toyStoreCart")) || [];

  // Update cart count badge
  function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) cartCount.textContent = totalItems;
  }

  // Show notification
  function showNotification(message, type = "success") {
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "fadeOut 0.3s ease forwards";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Add to cart function
  function addToCart(id, name, price, img) {
    const existingItem = cart.find((item) => item.id === id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ id, name, price: parseFloat(price), quantity: 1, img });
    }
    localStorage.setItem("toyStoreCart", JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
  }

  // Update quantity
  function updateQuantity(id, change) {
    const item = cart.find((item) => item.id === id);
    if (item) {
      item.quantity += change;
      if (item.quantity <= 0) {
        cart = cart.filter((item) => item.id !== id);
      }
      localStorage.setItem("toyStoreCart", JSON.stringify(cart));
      updateCartCount();
      updateCartDisplay();
    }
  }

  // Remove from cart
  function removeFromCart(id) {
    cart = cart.filter((item) => item.id !== id);
    localStorage.setItem("toyStoreCart", JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
    showNotification("Item removed from cart", "error");
  }

  // Update cart display in modal
  function updateCartDisplay() {
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
      if (cartEmpty) cartEmpty.style.display = "block";
      if (cartItemsContainer) cartItemsContainer.style.display = "none";
      if (cartTotal) cartTotal.style.display = "none";
      return;
    }

    if (cartEmpty) cartEmpty.style.display = "none";
    if (cartItemsContainer) cartItemsContainer.style.display = "block";
    if (cartTotal) cartTotal.style.display = "block";

    cartItemsContainer.innerHTML = "";
    let total = 0;

    cart.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;

      const cartItemElement = document.createElement("div");
      cartItemElement.className = "cart-item";
      cartItemElement.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <div class="cart-item-price">$${item.price.toFixed(2)} USD</div>
          <div class="quantity">
            <button class="btn-minus" data-id="${item.id}">-</button>
            <span class="item-quantity">${item.quantity}</span>
            <button class="btn-plus" data-id="${item.id}">+</button>
            <button class="btn-remove" data-id="${item.id}"><i class="fa-solid fa-trash"></i></button>
          </div>
          <div class="item-total">$${itemTotal.toFixed(2)} USD</div>
        </div>
      `;
      cartItemsContainer.appendChild(cartItemElement);
    });

    if (totalSpan) totalSpan.textContent = `$${total.toFixed(2)} USD`;

    // Add event listeners to quantity buttons
    document.querySelectorAll(".btn-minus").forEach((btn) => {
      btn.addEventListener("click", () => updateQuantity(btn.dataset.id, -1));
    });
    document.querySelectorAll(".btn-plus").forEach((btn) => {
      btn.addEventListener("click", () => updateQuantity(btn.dataset.id, 1));
    });
    document.querySelectorAll(".btn-remove").forEach((btn) => {
      btn.addEventListener("click", () => removeFromCart(btn.dataset.id));
    });
  }

  // Modal functions
  function openCartModal() {
    if (modal) {
      modal.style.display = "block";
      document.body.style.overflow = "hidden";
      updateCartDisplay();
    }
  }

  function closeCartModal() {
    if (modal) {
      modal.style.display = "none";
      document.body.style.overflow = "auto";
    }
  }

  // Scroll to catalog
  function scrollToCatalog() {
    const catalogSection = document.querySelector(".products-section");
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Event Listeners
  if (cartBtn) cartBtn.addEventListener("click", openCartModal);
  if (closeBtn) closeBtn.addEventListener("click", closeCartModal);
  if (continueBtn) continueBtn.addEventListener("click", closeCartModal);

  window.addEventListener("click", function (event) {
    if (event.target === modal) closeCartModal();
  });

  // Add to cart buttons
  addToCartBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      const name = this.getAttribute("data-name");
      const price = this.getAttribute("data-price");
      const img = this.getAttribute("data-img");

      const originalText = this.textContent;
      this.textContent = "✓ Added!";
      this.style.backgroundColor = "#4CAF50";
      this.disabled = true;

      setTimeout(() => {
        this.textContent = originalText;
        this.style.backgroundColor = "";
        this.disabled = false;
      }, 1500);

      addToCart(id, name, price, img);
      showNotification(`${name} added to cart!`);
    });
  });

  // Checkout
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
      if (cart.length === 0) {
        showNotification("Your cart is empty!", "error");
        return;
      }
      showNotification(
        "Order placed successfully! Thank you for shopping!",
        "success",
      );
      cart = [];
      localStorage.removeItem("toyStoreCart");
      updateCartCount();
      updateCartDisplay();
      closeCartModal();
    });
  }

  // Catalog button
  if (catalogBtn) catalogBtn.addEventListener("click", scrollToCatalog);

  // Shop now buttons
  shopNowBtns.forEach((btn) => {
    btn.addEventListener("click", scrollToCatalog);
  });

  // Subscribe form
  if (subscribeForm) {
    subscribeForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const email = subscribeEmail.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        showNotification("Please enter a valid email address", "error");
        return;
      }

      if (subscribeSuccess) {
        subscribeSuccess.style.display = "flex";
        subscribeForm.style.display = "none";
        showNotification(
          "Successfully subscribed! Check your email for 10% discount code!",
          "success",
        );
        subscribeEmail.value = "";

        setTimeout(() => {
          subscribeSuccess.style.display = "none";
          subscribeForm.style.display = "block";
        }, 5000);
      }
    });
  }

  // Initialize
  updateCartCount();
  updateCartDisplay();

  // Add fadeOut animation for notifications
  const style = document.createElement("style");
  style.textContent = `
    @keyframes fadeOut {
      to { opacity: 0; visibility: hidden; }
    }
  `;
  document.head.appendChild(style);
});

// Global function for inline onclick
window.scrollToCatalog = function () {
  const catalogSection = document.querySelector(".products-section");
  if (catalogSection) {
    catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};
