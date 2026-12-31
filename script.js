const MENU = [
  { id: 'atom-blast-burger', name: 'Atom Blast Burger', category: 'burger', emoji: '🍔', price: 249, weight: 420, tag: 'Bestseller', desc: 'Double smashed patty, molten cheese, Atom sauce and crunchy slaw.' },
  { id: 'coastal-vegan-burger', name: 'Coastal Vegan Burger', category: 'burger', emoji: '🌱', price: 199, weight: 360, tag: 'Vegan', desc: 'Crispy plant patty, mint mayo, pickled onion and beach-day freshness.' },
  { id: 'metro-cheese-burger', name: 'Metro Cheese Burger', category: 'burger', emoji: '🧀', price: 179, weight: 330, tag: 'Cheesy', desc: 'Cheese pull, toasted bun, tangy sauce and a proper city bite.' },
  { id: 'coastal-pizza', name: 'Coastal Pizza', category: 'pizza', emoji: '🍕', price: 399, weight: 720, tag: '34 cm', desc: 'Wood-fired style crust, rich tomato, mozzarella and herb oil.' },
  { id: 'hot-wheel-pizza', name: 'Hot Wheel Pizza', category: 'pizza', emoji: '🔥', price: 449, weight: 760, tag: 'Spicy', desc: 'Chilli crunch, smoky peppers, cheese lava and a fiery finish.' },
  { id: 'garden-spin-pizza', name: 'Garden Spin Pizza', category: 'pizza', emoji: '🥦', price: 349, weight: 680, tag: 'Veg', desc: 'Garden vegetables, basil, sweet corn and creamy cheese.' },
  { id: 'atom-bucket', name: 'Atom Bucket', category: 'bucket', emoji: '🍗', price: 549, weight: 1250, tag: 'Family', desc: 'Crispy bucket pieces with Atom spice dust and two dips.' },
  { id: 'mini-bucket', name: 'Mini Bucket', category: 'bucket', emoji: '🪣', price: 299, weight: 650, tag: 'Sharing', desc: 'A smaller bucket for two hungry humans and zero regrets.' },
  { id: 'fryday-fries', name: 'Fryday Fries', category: 'fries', emoji: '🍟', price: 129, weight: 240, tag: 'Crispy', desc: 'Golden fries, peri-peri dust and Atom dip.' },
  { id: 'loaded-wedges', name: 'Loaded Wedges', category: 'fries', emoji: '🥔', price: 179, weight: 320, tag: 'Loaded', desc: 'Potato wedges, cheese sauce, herbs and crunchy bits.' },
  { id: 'atom-cola', name: 'Atom Cola', category: 'drink', emoji: '🥤', price: 79, weight: 330, tag: 'Chilled', desc: 'Ice-cold cola with a citrus spark.' },
  { id: 'lime-blast', name: 'Lime Blast', category: 'drink', emoji: '🍋', price: 89, weight: 330, tag: 'Fresh', desc: 'Lime, mint and soda fizz for spicy food rescue.' },
];

const CATEGORY_IMAGES = {
  burger: 'assets/burger.jpg',
  pizza: 'assets/pizza.jpg',
  bucket: 'assets/bucket.jpg',
  fries: 'assets/fries-cola.jpg',
  drink: 'assets/fries-cola.jpg',
};

const COMBO = { id: 'bucket-combo', name: 'Bucket List Combo', category: 'bucket', emoji: '🎉', price: 549, weight: 2100, tag: 'Combo', desc: 'Family bucket, fries and two drinks.' };
const ALL_ITEMS = [...MENU, COMBO];
const byId = new Map(ALL_ITEMS.map(item => [item.id, item]));
JSON.parse(localStorage.getItem('atomFoodsCustomItems') || '[]').forEach(item => byId.set(item.id, item));
const tray = new Map(JSON.parse(localStorage.getItem('atomFoodsTray') || '[]'));
let activeFilter = 'all';

const menuGrid = document.querySelector('#menuGrid');
const trayItems = document.querySelector('#trayItems');
const money = value => `₹${value.toLocaleString('en-IN')}`;

function saveTray() {
  localStorage.setItem('atomFoodsTray', JSON.stringify([...tray.entries()]));
  const customItems = [...byId.values()].filter(item => item.id.startsWith('custom-'));
  localStorage.setItem('atomFoodsCustomItems', JSON.stringify(customItems));
}

function renderMenu() {
  const items = MENU.filter(item => activeFilter === 'all' || item.category === activeFilter);
  menuGrid.innerHTML = items.map(item => `
    <article class="menu-card">
      <span class="tag">${item.tag}</span>
      <img class="menu-photo" src="${CATEGORY_IMAGES[item.category]}" alt="${item.name}" loading="lazy" />
      <h3>${item.name}</h3>
      <p>${item.desc}</p>
      <div class="menu-meta">
        <span class="price">${money(item.price)}</span>
        <span class="weight">${item.weight} g</span>
      </div>
      <button class="add-btn" type="button" data-detail="${item.id}">Open customize page →</button>
      <button class="add-btn" type="button" data-add="${item.id}">Quick add +</button>
    </article>
  `).join('');
}

function trayTotals() {
  let count = 0;
  let weight = 0;
  let subtotal = 0;
  for (const [id, qty] of tray.entries()) {
    const item = byId.get(id);
    if (!item) continue;
    count += qty;
    weight += item.weight * qty;
    subtotal += item.price * qty;
  }
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 49;
  return { count, weight, subtotal, deliveryFee, total: subtotal + deliveryFee };
}

function renderTray() {
  const totals = trayTotals();
  document.querySelector('#cartCount').textContent = totals.count;
  document.querySelector('#trayWeight').textContent = totals.weight >= 1000
    ? `${(totals.weight / 1000).toFixed(2)} kg`
    : `${totals.weight} g`;
  document.querySelector('#subtotal').textContent = money(totals.subtotal);
  document.querySelector('#deliveryFee').textContent = totals.deliveryFee ? money(totals.deliveryFee) : 'FREE';
  document.querySelector('#grandTotal').textContent = money(totals.total);

  const needleAngle = Math.min(65, -55 + totals.weight / 35);
  document.querySelector('#dialNeedle').style.transform = `rotate(${needleAngle}deg)`;
  const firstItem = [...tray.keys()].map(id => byId.get(id)).find(Boolean);
  document.querySelector('#scaleEmoji').textContent = firstItem ? firstItem.emoji : '🍽️';

  if (!tray.size) {
    trayItems.innerHTML = '<div class="empty">Your tray is empty bro. Add something tasty from the menu.</div>';
    return;
  }

  trayItems.innerHTML = [...tray.entries()].map(([id, qty]) => {
    const item = byId.get(id);
    return `
      <div class="tray-row">
        <div><strong>${item.emoji} ${item.name}</strong><small>${item.weight} g each</small></div>
        <div class="qty" aria-label="Quantity for ${item.name}">
          <button type="button" data-dec="${id}">−</button><strong>${qty}</strong><button type="button" data-inc="${id}">+</button>
        </div>
        <strong class="line-total">${money(item.price * qty)}</strong>
      </div>
    `;
  }).join('');
}

function addToTray(id) {
  tray.set(id, (tray.get(id) || 0) + 1);
  saveTray();
  renderTray();
}

function changeQty(id, delta) {
  const next = (tray.get(id) || 0) + delta;
  if (next <= 0) tray.delete(id);
  else tray.set(id, next);
  saveTray();
  renderTray();
}

function setFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll('.filter').forEach(button => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });
  renderMenu();
}

let currentPage = 'home';
let selectedItem = MENU[0];
let detailQty = 1;
let selectedSize = 'Regular';
let selectedSizeExtra = 0;
let selectedSpice = 'Medium';
let selectedSlices = 6;
let pizzaCutDone = false;
let lastOrder = null;

function showPage(page) {
  currentPage = page;
  document.querySelectorAll('.page').forEach(section => {
    section.classList.toggle('active', section.id === `page-${page}`);
  });
  document.querySelectorAll('[data-step]').forEach(step => {
    step.classList.toggle('active', step.dataset.step === page);
  });
  if (page === 'checkout') renderCheckoutSummary();
  if (page === 'admin') renderAdmin();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function detailUnitPrice() {
  let price = selectedItem.price + selectedSizeExtra;
  if (document.querySelector('#extraCheese').checked) price += 49;
  if (document.querySelector('#extraSauce').checked) price += 29;
  if (document.querySelector('#extraDip').checked) price += 39;
  return price;
}

function renderDetail() {
  document.querySelector('#detailImage').src = CATEGORY_IMAGES[selectedItem.category];
  document.querySelector('#detailImage').alt = selectedItem.name;
  document.querySelector('#detailName').textContent = selectedItem.name;
  document.querySelector('#detailDesc').textContent = selectedItem.desc;
  document.querySelector('#detailQty').textContent = detailQty;
  document.querySelector('#detailPrice').textContent = money(detailUnitPrice() * detailQty);
  document.querySelector('#addCustomized').textContent = `Add ${detailQty} to tray • ${money(detailUnitPrice() * detailQty)}`;
  document.querySelector('#pizzaStudio').hidden = selectedItem.category !== 'pizza';
}

function openDetail(id) {
  selectedItem = byId.get(id) || MENU[0];
  detailQty = 1;
  selectedSize = 'Regular';
  selectedSizeExtra = 0;
  selectedSpice = 'Medium';
  pizzaCutDone = false;
  document.querySelectorAll('#sizeOptions .chip').forEach(chip => chip.classList.toggle('active', chip.dataset.size === 'Regular'));
  document.querySelectorAll('#spiceOptions .chip').forEach(chip => chip.classList.toggle('active', chip.dataset.spice === 'Medium'));
  document.querySelector('#extraCheese').checked = false;
  document.querySelector('#extraSauce').checked = false;
  document.querySelector('#extraDip').checked = false;
  document.querySelector('#detailMessage').textContent = '';
  document.querySelector('#cutMessage').textContent = '';
  drawCutLines(false);
  renderDetail();
  showPage('detail');
}

function drawCutLines(show = true) {
  const svg = document.querySelector('#cutLines');
  if (!show) {
    svg.innerHTML = '';
    return;
  }
  const lines = [];
  const cuts = selectedSlices / 2;
  for (let i = 0; i < cuts; i += 1) {
    const angle = (Math.PI * i) / cuts;
    const x1 = 50 + Math.cos(angle) * 48;
    const y1 = 50 + Math.sin(angle) * 48;
    const x2 = 50 - Math.cos(angle) * 48;
    const y2 = 50 - Math.sin(angle) * 48;
    lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`);
  }
  svg.innerHTML = lines.join('');
}

function cutPizza() {
  pizzaCutDone = true;
  drawCutLines(true);
  const cutter = document.querySelector('#pizzaCutter');
  cutter.classList.remove('cutting');
  void cutter.offsetWidth;
  cutter.classList.add('cutting');
  document.querySelector('#cutMessage').textContent = `Super bro! Pizza ${selectedSlices} pieces-a cut panniyachu.`;
}

function renderCheckoutSummary() {
  const totals = trayTotals();
  const lines = [...tray.entries()].map(([id, qty]) => {
    const item = byId.get(id);
    return `${item.emoji} ${item.name} × ${qty} — ${money(item.price * qty)}`;
  });
  document.querySelector('#checkoutSummary').innerHTML = lines.length
    ? `<strong>Your order</strong><br>${lines.join('<br>')}<br><strong>Total: ${money(totals.total)}</strong>`
    : 'Your tray is empty bro. Go back and add food first.';
}

document.addEventListener('click', event => {
  const add = event.target.closest('[data-add]');
  const detail = event.target.closest('[data-detail]');
  const inc = event.target.closest('[data-inc]');
  const dec = event.target.closest('[data-dec]');
  const filter = event.target.closest('[data-filter]');
  const category = event.target.closest('[data-category]');
  const go = event.target.closest('[data-go]');

  if (go) showPage(go.dataset.go);
  if (category) {
    setFilter(category.dataset.category);
    document.querySelector('#menuTitle').textContent = `${category.dataset.category[0].toUpperCase()}${category.dataset.category.slice(1)} page`;
    showPage('menu');
  }
  if (detail) openDetail(detail.dataset.detail);
  if (add) {
    addToTray(add.dataset.add);
    showPage('tray');
  }
  if (inc) changeQty(inc.dataset.inc, 1);
  if (dec) changeQty(dec.dataset.dec, -1);
  if (filter) {
    setFilter(filter.dataset.filter);
    document.querySelector('#menuTitle').textContent = filter.dataset.filter === 'all' ? 'Pick your blast.' : `${filter.textContent} page`;
  }
});

document.querySelector('#sizeOptions').addEventListener('click', event => {
  const chip = event.target.closest('[data-size]');
  if (!chip) return;
  selectedSize = chip.dataset.size;
  selectedSizeExtra = Number(chip.dataset.extra);
  document.querySelectorAll('#sizeOptions .chip').forEach(item => item.classList.toggle('active', item === chip));
  renderDetail();
});

document.querySelector('#spiceOptions').addEventListener('click', event => {
  const chip = event.target.closest('[data-spice]');
  if (!chip) return;
  selectedSpice = chip.dataset.spice;
  document.querySelectorAll('#spiceOptions .chip').forEach(item => item.classList.toggle('active', item === chip));
});

document.querySelector('#sliceOptions').addEventListener('click', event => {
  const chip = event.target.closest('[data-slices]');
  if (!chip) return;
  selectedSlices = Number(chip.dataset.slices);
  document.querySelectorAll('#sliceOptions .chip').forEach(item => item.classList.toggle('active', item === chip));
  if (pizzaCutDone) drawCutLines(true);
});

['extraCheese', 'extraSauce', 'extraDip'].forEach(id => {
  document.querySelector(`#${id}`).addEventListener('change', renderDetail);
});

document.querySelector('#detailInc').addEventListener('click', () => { detailQty += 1; renderDetail(); });
document.querySelector('#detailDec').addEventListener('click', () => { detailQty = Math.max(1, detailQty - 1); renderDetail(); });
document.querySelector('#cutPizzaBtn').addEventListener('click', cutPizza);

const pizzaCutter = document.querySelector('#pizzaCutter');
let draggingKnife = false;
function moveKnife(event) {
  const rect = pizzaCutter.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;
  const knife = document.querySelector('#knife');
  knife.style.left = `${Math.max(4, Math.min(96, x))}%`;
  knife.style.top = `${Math.max(4, Math.min(96, y))}%`;
}
pizzaCutter.addEventListener('pointerdown', event => { draggingKnife = true; moveKnife(event); });
pizzaCutter.addEventListener('pointermove', event => { if (draggingKnife) moveKnife(event); });
pizzaCutter.addEventListener('pointerup', () => { draggingKnife = false; cutPizza(); });
pizzaCutter.addEventListener('pointerleave', () => { draggingKnife = false; });

document.querySelector('#addCustomized').addEventListener('click', () => {
  const extras = [];
  if (document.querySelector('#extraCheese').checked) extras.push('extra cheese');
  if (document.querySelector('#extraSauce').checked) extras.push('extra sauce');
  if (document.querySelector('#extraDip').checked) extras.push('extra dip');
  const cutNote = selectedItem.category === 'pizza'
    ? `, ${selectedSlices} pieces${pizzaCutDone ? ' cut' : ''}`
    : '';
  const customId = `custom-${Date.now()}`;
  const customItem = {
    ...selectedItem,
    id: customId,
    name: `${selectedItem.name} (${selectedSize}, ${selectedSpice}${extras.length ? `, ${extras.join(', ')}` : ''}${cutNote})`,
    price: detailUnitPrice(),
  };
  byId.set(customId, customItem);
  tray.set(customId, detailQty);
  saveTray();
  renderTray();
  showPage('tray');
});

document.querySelector('#addCombo').addEventListener('click', () => {
  addToTray(COMBO.id);
  showPage('tray');
});

document.querySelector('#clearTray').addEventListener('click', () => {
  tray.clear();
  saveTray();
  renderTray();
});

document.querySelector('#openTrayTop').addEventListener('click', () => showPage('tray'));
document.querySelector('#goCheckout').addEventListener('click', () => {
  if (!trayTotals().count) {
    showPage('menu');
    return;
  }
  showPage('checkout');
});

function getOrders() {
  return JSON.parse(localStorage.getItem('atomFoodsOrders') || '[]');
}

function saveOrders(orders) {
  localStorage.setItem('atomFoodsOrders', JSON.stringify(orders));
}

function renderAdmin() {
  const orders = getOrders();
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const items = orders.reduce((sum, order) => sum + order.count, 0);
  document.querySelector('#statOrders').textContent = orders.length;
  document.querySelector('#statRevenue').textContent = money(revenue);
  document.querySelector('#statItems').textContent = items;

  document.querySelector('#ordersList').innerHTML = orders.length
    ? orders.slice().reverse().map(order => `
      <article class="order-card">
        <h3>${order.id} • ${order.name} • ${money(order.total)}</h3>
        <p>${order.items}</p>
        <p>${order.phone} • ${order.address} • ${order.payment}</p>
        <p>${new Date(order.createdAt).toLocaleString('en-IN')}</p>
      </article>
    `).join('')
    : '<div class="empty">No demo orders yet.</div>';
}

document.querySelector('#checkoutForm').addEventListener('submit', event => {
  event.preventDefault();
  const totals = trayTotals();
  const message = document.querySelector('#checkoutMessage');

  if (!totals.count) {
    message.textContent = 'First add something to your tray bro.';
    message.style.color = '#b42318';
    return;
  }

  const form = new FormData(event.currentTarget);
  const order = {
    id: `AF-${Date.now().toString().slice(-6)}`,
    name: form.get('name'),
    phone: form.get('phone'),
    address: form.get('address'),
    payment: form.get('payment'),
    items: [...tray.entries()].map(([id, qty]) => `${byId.get(id).name} × ${qty}`).join(', '),
    count: totals.count,
    total: totals.total,
    createdAt: new Date().toISOString(),
  };

  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);
  lastOrder = order;
  tray.clear();
  saveTray();
  renderTray();
  renderAdmin();
  event.currentTarget.reset();
  message.textContent = '';
  startPacking(order);
});

function startPacking(order) {
  showPage('packing');
  document.querySelector('#packingOrderText').textContent = `${order.id} • ${order.name} • ${money(order.total)} • ${order.items}`;
  document.querySelector('#bagStatus').textContent = 'Packing…';
  document.querySelector('#atomBag').classList.remove('packed');
  const goDelivery = document.querySelector('#goDelivery');
  goDelivery.disabled = true;

  const itemNames = order.items.split(', ').filter(Boolean);
  const container = document.querySelector('#packingItems');
  container.innerHTML = itemNames.map((name, index) => {
    const left = 38 + (index % 3) * 12;
    return `<span class="packing-item" style="left:${left}%">${name}</span>`;
  }).join('');

  const progress = document.querySelector('#packingProgress');
  progress.style.width = '0%';
  const chips = [...container.querySelectorAll('.packing-item')];
  chips.forEach((chip, index) => {
    setTimeout(() => {
      chip.classList.add('drop');
      progress.style.width = `${Math.round(((index + 1) / Math.max(1, chips.length)) * 100)}%`;
    }, 450 + index * 750);
  });

  setTimeout(() => {
    document.querySelector('#bagStatus').textContent = 'Packed ✓';
    document.querySelector('#atomBag').classList.add('packed');
    progress.style.width = '100%';
    goDelivery.disabled = false;
  }, 900 + chips.length * 750);
}

document.querySelector('#goDelivery').addEventListener('click', () => {
  showPage('delivery');
  if (lastOrder) {
    document.querySelector('#deliveryOrderText').textContent = `${lastOrder.id} • Atom bag packed • Deliver to ${lastOrder.name}, ${lastOrder.address}`;
  }
  document.querySelector('#rider').classList.remove('delivered');
  document.querySelector('#statusRiding').classList.add('active');
  document.querySelector('#statusDelivered').classList.remove('done');
  document.querySelector('#etaText').textContent = '12 min';
});

document.querySelector('#simulateDelivery').addEventListener('click', () => {
  document.querySelector('#rider').classList.add('delivered');
  document.querySelector('#etaText').textContent = 'Arriving…';
  setTimeout(() => {
    document.querySelector('#etaText').textContent = 'Delivered 🎉';
    document.querySelector('#statusRiding').classList.remove('active');
    document.querySelector('#statusRiding').classList.add('done');
    document.querySelector('#statusDelivered').classList.add('done');
  }, 2700);
});

document.querySelector('#clearOrders').addEventListener('click', () => {
  saveOrders([]);
  renderAdmin();
});

renderMenu();
renderTray();
renderAdmin();
renderDetail();
showPage('home');
