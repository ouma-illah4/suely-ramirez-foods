const home = document.getElementById('home');
const back = document.getElementById('back');
const toBack = document.getElementById('toBack');
const toHome = document.getElementById('toHome');
const logoBg = document.querySelector('.background-logo');

function showPage(pageToShow) {
  if (pageToShow === 'back') {
    home.classList.remove('active');
    home.classList.add('slide-left');
    back.classList.add('active');
    back.classList.remove('slide-left');
    moveLogo(-40);
  } else {
    back.classList.remove('active');
    back.classList.add('slide-left');
    home.classList.add('active');
    home.classList.remove('slide-left');
    moveLogo(0);
  }
}

toBack.addEventListener('click', () => showPage('back'));
toHome.addEventListener('click', () => showPage('home'));

// Swipe gestures
let startX = 0;
let endX = 0;
document.addEventListener('touchstart', (e) => startX = e.touches[0].clientX);
document.addEventListener('touchmove', (e) => {
  endX = e.touches[0].clientX;
  const diff = endX - startX;
  if (Math.abs(diff) > 10) {
    moveLogo(Math.max(Math.min(diff / 5, 40), -40));
  }
});
document.addEventListener('touchend', () => {
  const diff = endX - startX;
  if (diff < -50 && home.classList.contains('active')) showPage('back');
  else if (diff > 50 && back.classList.contains('active')) showPage('home');
  else moveLogo(home.classList.contains('active') ? 0 : -40);
  startX = 0; endX = 0;
});

function moveLogo(x) {
  logoBg.style.transform = `translateX(${x}px)`;
  logoBg.style.opacity = 0.07 + Math.abs(x) / 800;
}

// ======= DYNAMIC MENU & OFFERS =======
const menuGrid = document.getElementById('menuGrid');
const orderList = document.getElementById('order-list');
const orderTotal = document.getElementById('order-total');
let cart = [];

document.addEventListener('DOMContentLoaded', () => {
  
  menuGrid.innerHTML = `
    <div class="skeleton"></div>
    <div class="skeleton"></div>
    <div class="skeleton"></div>
    <div class="skeleton"></div>
    <div class="skeleton"></div>
  `;

  fetch('posts.json')
    .then(res => res.json())
    .then(data => {
      menuGrid.innerHTML = '';
      data.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.category = item.category.toLowerCase();
        card.innerHTML = `
          <img src="${item.image}" alt="${item.name}">
          <h3>${item.name}</h3>
          <p>${item.description}</p>
          <p class="price">Ksh ${item.price}</p>
        `;
        menuGrid.appendChild(card);
      });

      highlightOffers(data);
    })
    .catch(err => console.error('Error loading menu:', err));

    document.querySelectorAll('.btn').forEach(btn => {
     btn.addEventListener('touchstart', () => btn.classList.add('pressed'));
     btn.addEventListener('touchend', () => btn.classList.remove('pressed'));

     btn.addEventListener('touchstart', () => btn.classList.add('pressed'));
     btn.addEventListener('touched', () => btn.classList.add('pressed'));
    });

});

// Highlight random offers
function highlightOffers(data) {
  const banner = document.getElementById('offersBanner');
  const offers = data.sort(() => 0.5 - Math.random()).slice(0, 2);
  const cards = document.querySelectorAll('.card');
  let offersFound = 0;

  offers.forEach(offer => {
    cards.forEach(card => {
      if (card.querySelector('h3').textContent === offer.name) {
        const priceTag = card.querySelector('.price');
        const oldPrice = offer.price;
        const newPrice = oldPrice - Math.floor(Math.random() * 50 + 20);
        priceTag.innerHTML = `<span class="offer-old">Ksh ${oldPrice}</span> <span class="offer-new">🔥 Ksh ${newPrice}</span>`;
        card.classList.add('offer-card');
        offersFound++;
      }
    });
  });

  banner.style.display = offersFound > 0 ? 'inline-block' : 'none';
}

// ======= FILTER SYSTEM =======
const filterButtons = document.querySelectorAll('.filter-btn');
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.filter-btn.active')?.classList.remove('active');
    btn.classList.add('active');
    filterMenu(btn.dataset.category);
  });
});

function filterMenu(category) {
  const cards = menuGrid.querySelectorAll('.card');
  cards.forEach(card => {
    const itemCategory = card.dataset.category;
    card.style.display = (category === 'all' || category === itemCategory) ? 'block' : 'none';
  });
}

// ======= ORDER SYSTEM =======
// Event delegation for dynamically created cards
menuGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  let priceText = card.querySelector('.price').textContent || '';
  priceText = priceText.replace(/Ksh|🔥|\d+/g, '').trim(); // fallback to parse price
  const priceMatch = card.querySelector('.offer-new') 
                     ? parseInt(card.querySelector('.offer-new').textContent.replace(/[^0-9]/g,'')) 
                     : parseInt(card.querySelector('.price').textContent.replace(/[^0-9]/g,''));
  const menuItem = {
    name: card.querySelector('h3').textContent,
    price: priceMatch
  };
  addToCart(menuItem);
});

function addToCart(item) {
  cart.push(item);
  renderCart();
}

function renderCart() {
  orderList.innerHTML = '';
  let total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    const li = document.createElement('li');
    li.innerHTML = `${item.name} - Ksh ${item.price} <button onclick="removeItem(${index})">❌</button>`;
    orderList.appendChild(li);
  });
  orderTotal.textContent = `Total: Ksh ${total}`;
}

function removeItem(index) {
  cart.splice(index, 1);
  renderCart();
}





