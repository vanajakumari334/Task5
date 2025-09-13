// Util to save unique IDs in localStorage arrays (wishlist, favorites)
function saveToStorage(key, id) {
  let items = JSON.parse(localStorage.getItem(key)) || [];
  if (!items.includes(id)) {
    items.push(id);
    localStorage.setItem(key, JSON.stringify(items));
    alert`(Added to ${key})`;
  } else {
    alert`(Already in ${key})`;
  }
}

// Save to cart with qty management
function addToCart(id) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const found = cart.find(item => item.id === id);
  if (found) {
    alert('Already in cart');
  } else {
    cart.push({ id, qty: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Added to cart');
  }
}

// Load books and render on Books page
function loadBooks() {
  fetch('data/books.json')
    .then(res => res.json())
    .then(books => {
      const container = document.getElementById('books-container');
      if (!container) return;

      books.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';

        card.innerHTML = `
          <img src="${book.image}" alt="${book.title}" />
          <h3>${book.title}</h3>
          <p><em>By ${book.author}</em></p>
          <p><strong>$${book.price.toFixed(2)}</strong></p>
          <div class="buttons">
            <button class="btn-wishlist" data-id="${book.id}">Add to Wishlist</button>
            <button class="btn-favorites" data-id="${book.id}">Add to Favorites</button>
            <button class="btn-cart" data-id="${book.id}">Add to Cart</button>
          </div>
        `;

        container.appendChild(card);
      });

      // Add event listeners for add buttons
      container.addEventListener('click', e => {
        if (e.target.classList.contains('btn-wishlist')) {
          saveToStorage('wishlist', e.target.dataset.id);
        }
        if (e.target.classList.contains('btn-favorites')) {
          saveToStorage('favorites', e.target.dataset.id);
        }
        if (e.target.classList.contains('btn-cart')) {
          addToCart(e.target.dataset.id);
        }
      });
    });
}

// Load saved books for Wishlist or Favorites
function loadSavedBooks(key, containerId) {
  fetch('data/books.json')
    .then(res => res.json())
    .then(books => {
      const container = document.getElementById(containerId);
      if (!container) return;

      const savedIds = JSON.parse(localStorage.getItem(key)) || [];
      const savedBooks = books.filter(book => savedIds.includes(book.id));

      container.innerHTML = '';

      if (savedBooks.length === 0) {
        container.innerHTML = <p>No books in your ${key}.</p>;
        return;
      }

      savedBooks.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';

        card.innerHTML = `
          <img src="${book.image}" alt="${book.title}" />
          <h3>${book.title}</h3>
          <p><em>By ${book.author}</em></p>
          <p><strong>$${book.price.toFixed(2)}</strong></p>
          <button class="btn-remove" data-id="${book.id}">Remove from ${key.charAt(0).toUpperCase() + key.slice(1)}</button>
        `;

        container.appendChild(card);
      });

      container.addEventListener('click', e => {
        if (e.target.classList.contains('btn-remove')) {
          const id = e.target.dataset.id;
          let saved = JSON.parse(localStorage.getItem(key)) || [];
          saved = saved.filter(bookId => bookId !== id);
          localStorage.setItem(key, JSON.stringify(saved));
          e.target.closest('.book-card').remove();

          if (saved.length === 0) {
            container.innerHTML = <p>No books in your ${key}.</p>;
          }
        }
      });
    });
}

// Load Cart items with quantity controls and remove
function loadCart() {
  fetch('data/books.json')
    .then(res => res.json())
    .then(books => {
      const container = document.getElementById('cart-container');
      const totalDisplay = document.getElementById('cart-total');
      if (!container || !totalDisplay) return;

      let cart = JSON.parse(localStorage.getItem('cart')) || [];
      if (cart.length === 0) {
        container.innerHTML = <p>Your cart is empty.</p>;
        totalDisplay.textContent = '';
        return;
      }

      container.innerHTML = '';

      let totalPrice = 0;

      cart.forEach(item => {
        const book = books.find(b => b.id === item.id);
        if (!book) return;

        totalPrice += book.price * item.qty;

        const card = document.createElement('div');
        card.className = 'book-card';

        card.innerHTML = `
          <img src="${book.image}" alt="${book.title}" />
          <h3>${book.title}</h3>
          <p><em>By ${book.author}</em></p>
          <p>Price: $${book.price.toFixed(2)}</p>
          <p>Quantity: 
            <button class="qty-minus" data-id="${book.id}">-</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-plus" data-id="${book.id}">+</button>
          </p>
          <button class="btn-remove" data-id="${book.id}">Remove from Cart</button>
        `;

        container.appendChild(card);
      });

      totalDisplay.textContent = `Total Price: $${totalPrice.toFixed(2)}`;

      container.addEventListener('click', e => {
        if (e.target.classList.contains('btn-remove')) {
          const id = e.target.dataset.id;
          cart = cart.filter(item => item.id !== id);
          localStorage.setItem('cart', JSON.stringify(cart));
          e.target.closest('.book-card').remove();
          updateCartTotal(books, cart, totalDisplay);

          if (cart.length === 0) {
            container.innerHTML = <p>Your cart is empty.</p>;
            totalDisplay.textContent = '';
          }
        }

        if (e.target.classList.contains('qty-plus')) {
          const id = e.target.dataset.id;
          const item = cart.find(i => i.id === id);
          if (item) {
            item.qty++;
            localStorage.setItem('cart', JSON.stringify(cart));
            e.target.previousElementSibling.textContent = item.qty;
            updateCartTotal(books, cart, totalDisplay);
          }
        }

        if (e.target.classList.contains('qty-minus')) {
          const id = e.target.dataset.id;
          const item = cart.find(i => i.id === id);
          if (item && item.qty > 1) {
            item.qty--;
            localStorage.setItem('cart', JSON.stringify(cart));
            e.target.nextElementSibling.textContent = item.qty;
            updateCartTotal(books, cart, totalDisplay);
          }
        }
      });
    });
}

function updateCartTotal(books, cart, totalDisplay) {
  let total = 0;
  cart.forEach(item => {
    const book = books.find(b => b.id === item.id);
    if (book) total += book.price * item.qty;
  });
  totalDisplay.textContent = `Total Price: $${total.toFixed(2)}`;
}

// Detect page and load relevant data
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('books-container')) {
    loadBooks();
  }

  if (document.getElementById('wishlist-container')) {
    loadSavedBooks('wishlist', 'wishlist-container');
  }

  if (document.getElementById('favorites-container')) {
    loadSavedBooks('favorites', 'favorites-container');
  }

  if (document.getElementById('cart-container')) {
    loadCart();
  }
});