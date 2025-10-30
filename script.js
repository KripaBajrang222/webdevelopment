// ---- CART UTIL ----
const CART_KEY = 'cart';

function getCart(){
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
function addToCart(item){
  const cart = getCart();
  const idx = cart.findIndex(x => x.id === item.id);
  if (idx > -1){ cart[idx].qty += item.qty; }
  else { cart.push(item); }
  saveCart(cart);
  alert(`${item.name} added to cart!`);
  updateCartCount();
}
function removeFromCart(id){
  const cart = getCart().filter(x => x.id !== id);
  saveCart(cart);
  renderCart();
  updateCartCount();
}
function updateQty(id, qty){
  const cart = getCart().map(x => x.id === id ? {...x, qty: Math.max(1, qty)} : x);
  saveCart(cart);
  renderCart();
  updateCartCount();
}
function cartTotals(){
  const cart = getCart();
  const subtotal = cart.reduce((s,i)=> s + i.price * i.qty, 0);
  const vat = subtotal * 0.2;
  const total = subtotal + vat;
  return {subtotal, vat, total};
}
function formatGBP(n){ return `£${n.toFixed(2)}`; }

function updateCartCount(){
  const el = document.querySelector('[data-cart-count]');
  if (!el) return;
  const count = getCart().reduce((s,i)=> s + i.qty, 0);
  el.textContent = count;
}

// ---- RENDER CART (cart.html) ----
function renderCart(){
  const tbody = document.querySelector('#cart-body');
  if(!tbody) return;
  const cart = getCart();
  tbody.innerHTML = '';
  if(cart.length === 0){
    tbody.innerHTML = `<tr><td colspan="5" class="text-center py-5">Your cart is empty.</td></tr>`;
  } else {
    cart.forEach(item=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${item.name}</td>
        <td>${formatGBP(item.price)}</td>
        <td>
          <input type="number" min="1" class="form-control form-control-sm qty-input" value="${item.qty}" aria-label="Quantity for ${item.name}">
        </td>
        <td>${formatGBP(item.price * item.qty)}</td>
        <td>
          <button class="btn btn-sm btn-outline-danger" aria-label="Remove ${item.name}">Remove</button>
        </td>
      `;
      // wiring
      tr.querySelector('.qty-input').addEventListener('change', e=>{
        const val = parseInt(e.target.value || '1',10);
        updateQty(item.id, val);
      });
      tr.querySelector('.btn-outline-danger').addEventListener('click', ()=>{
        removeFromCart(item.id);
      });
      tbody.appendChild(tr);
    });
  }
  const {subtotal, vat, total} = cartTotals();
  const els = {
    subtotal: document.getElementById('subtotal'),
    vat: document.getElementById('vat'),
    total: document.getElementById('total')
  };
  if(els.subtotal) els.subtotal.textContent = formatGBP(subtotal);
  if(els.vat) els.vat.textContent = formatGBP(vat);
  if(els.total) els.total.textContent = formatGBP(total);
}

// ---- CHECKOUT PREFILL ----
function renderCheckoutSummary(){
  const list = document.getElementById('checkout-items');
  if(!list) return;
  const cart = getCart();
  list.innerHTML = '';
  if(cart.length === 0){
    list.innerHTML = `<li class="list-group-item">No items. Please add food from the Menu.</li>`;
  } else {
    cart.forEach(i=>{
      const li = document.createElement('li');
      li.className = 'list-group-item d-flex justify-content-between align-items-center';
      li.innerHTML = `<span>${i.name} × ${i.qty}</span><strong>${formatGBP(i.price * i.qty)}</strong>`;
      list.appendChild(li);
    });
  }
  const {subtotal, vat, total} = cartTotals();
  const map = id => document.getElementById(id);
  if(map('co-subtotal')) map('co-subtotal').textContent = formatGBP(subtotal);
  if(map('co-vat')) map('co-vat').textContent = formatGBP(vat);
  if(map('co-total')) map('co-total').textContent = formatGBP(total);
}

// ---- CONTACT FORM VALIDATION (10% JS) ----
function wireBootstrapValidation(){
  // Bootstrap form validation pattern
  const forms = document.querySelectorAll('.needs-validation');
  Array.from(forms).forEach(form=>{
    form.addEventListener('submit', event=>{
      if (!form.checkValidity()){
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add('was-validated');
    }, false);
  });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', ()=>{
  updateCartCount();
  renderCart();
  renderCheckoutSummary();
  wireBootstrapValidation();

 // Wire "Add to cart" buttons on menu page
document.querySelectorAll('[data-add]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const item = {
      id: btn.dataset.id,
      name: btn.dataset.name,
      price: parseFloat(btn.dataset.price || '0'),
      qty: 1
    };
    if (!item.id || !item.name || Number.isNaN(item.price)) {
      console.error('Missing data-* on Add to Cart button', item);
      return;
    }
    addToCart(item);
  });
});


  // Clear cart after successful (fake) checkout
  // Clear cart after successful checkout and go to Thank You page
const orderForm = document.getElementById('checkout-form');
if (orderForm) {
  orderForm.addEventListener('submit', (e) => {
    if (!orderForm.checkValidity()) {
      e.preventDefault();
      e.stopPropagation();
      orderForm.classList.add('was-validated');
      return;
    }

    // keep it as a JS redirect (simplest)
    e.preventDefault();                         // stop default submit
    try { localStorage.removeItem(CART_KEY); } catch (e) {}
    updateCartCount();

    // optional: store a simple order id for the thankyou page to read
    const orderId = 'SS-' + Math.random().toString(36).slice(2,8).toUpperCase();
    sessionStorage.setItem('lastOrderId', orderId);

       // go to your full Thank You page
    window.location.href = 'thankyou.html';
  });
}
}); // <--- closes DOMContentLoaded
