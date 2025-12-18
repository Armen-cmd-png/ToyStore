document.addEventListener("DOMContentLoaded", function () {
  const modal = document.getElementById("cartModal");
  const cartBtn = document.querySelector(".cart");
  const closeBtn = document.querySelector(".close-modal");
  const continueBtn = document.querySelector(".btn-continue");
  const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");
  const cartCount = document.getElementById("cart-count");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const cartItemsContainer = document.querySelector("#cartItems");
  const totalSpan = document.querySelector(".cart-total span");
  const checkoutBtn = document.querySelector(".btn-checkout");
  const catalogBtn = document.getElementById("catalog-btn");
  const shopNowBtns = document.querySelectorAll(".shop-now-btn");

  let cart = JSON.parse(localStorage.getItem("toyStoreCart")) || [];

  updateCartCount();
  updateCartDisplay();

  cartBtn.addEventListener("click", openCartModal);

  function openCartModal() {
    modal.style.display = "block";
    document.body.style.overflow = "hidden";
    updateCartDisplay();
  }

  function closeCartModal() {
    modal.style.display = "none";
    document.body.style.overflow = "auto";
  }

  closeBtn.addEventListener("click", closeCartModal);
  continueBtn.addEventListener("click", closeCartModal);

  window.addEventListener("click", function (event) {
    if (event.target === modal) {
      closeCartModal();
    }
  });

  addToCartBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = btn.getAttribute("data-id");
      const name = btn.getAttribute("data-name");
      const price = parseFloat(btn.getAttribute("data-price"));
      const productCard = btn.closest(".product-card");
      const img = productCard.querySelector("img").getAttribute("src");

      const originalText = btn.textContent;
      const originalBg = btn.style.backgroundColor;

      btn.textContent = "✓ Added!";
      btn.style.backgroundColor = "#4CAF50";
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = originalBg;
        btn.disabled = false;
      }, 1500);

      addToCart(id, name, price, img);
      showNotification(`${name} added to cart!`);
    });
  });

  function addToCart(id, name, price, img) {
    const existingItem = cart.find((item) => item.id === id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      const newItem = {
        id: id,
        price: price,
        name: name,
        quantity: 1,
        img: img,
      };
      cart.push(newItem);
    }
    localStorage.setItem("toyStoreCart", JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
  }

  function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => {
      return sum + item.quantity;
    }, 0);
    cartCount.textContent = totalItems;
  }

  function updateCartDisplay() {
    if (cart.length === 0) {
      cartEmpty.style.display = "block";
      cartItems.style.display = "none";
      cartTotal.style.display = "none";
      return;
    }

    cartEmpty.style.display = "none";
    cartItems.style.display = "block";
    cartTotal.style.display = "block";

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
            <button class="btn-remove" data-id="${
              item.id
            }"><i class="fa-solid fa-trash"></i></button>
          </div>
          <div class="item-total">$${itemTotal.toFixed(2)} USD</div>
        </div>
      `;
      cartItemsContainer.appendChild(cartItemElement);
    });

    totalSpan.textContent = `$${total.toFixed(2)} USD`;

    document.querySelectorAll(".btn-minus").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        updateQuantity(id, -1);
      });
    });

    document.querySelectorAll(".btn-plus").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        updateQuantity(id, 1);
      });
    });

    document.querySelectorAll(".btn-remove").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        removeFromCart(id);
      });
    });
  }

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

  function removeFromCart(id) {
    cart = cart.filter((item) => item.id !== id);
    localStorage.setItem("toyStoreCart", JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
    showNotification("Item removed from cart", "error");
  }

  function showNotification(message, type = "success") {
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add("hiding");
      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 3000);
  }

  checkoutBtn.addEventListener("click", function () {
    if (cart.length === 0) {
      showNotification("Your cart is empty!", "error");
      return;
    }
    showNotification("Order placed successfully!", "success");
    cart = [];
    localStorage.removeItem("toyStoreCart");
    updateCartCount();
    updateCartDisplay();
    closeCartModal();
  });

  catalogBtn.addEventListener("click", function () {
    scrollToCatalog();
  });

  shopNowBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      scrollToCatalog();
    });
  });

  function scrollToCatalog() {
    const catalogSection = document.querySelector(".products-section");
    if (catalogSection) {
      catalogSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  window.scrollToCatalog = scrollToCatalog;

  const subscribeForm = document.getElementById("subscribe-form");
  const subscribeSuccess = document.getElementById("subscribe-success");
  const subscribeEmail = document.getElementById("subscribe-email");

  if (subscribeForm) {
    subscribeForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const email = subscribeEmail.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        showNotification("Please enter a valid email address", "error");
        return;
      }
      setTimeout(() => {
        subscribeSuccess.style.display = "flex";
        subscribeForm.style.display = "none";
        showNotification(
          "Successfully subscribed! Check your email for 10% discount code,",
          "success"
        );
        subscribeEmail.value = "";

        setTimeout(() => {
          subscribeSuccess.style.display = "none";
          subscribeForm.style.display = "block";
        }, 5000);
      }, 1000);
    });
  }
});
