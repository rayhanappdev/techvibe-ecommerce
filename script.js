/* ============================================================
   PRODUCT DATA & INITIAL STATE
============================================================ */
// সার্ভার থেকে ডাটা না আসা পর্যন্ত এগুলো ডিফল্ট হিসেবে থাকবে
const products = [
  { id: 0, name: "Nexus Pro Watch Series X", brand: "Nexus", category: "Smart Watches", price: 4500, oldPrice: 5500, rating: 4.9, reviews: 312, badge: "Best Seller", badgeType: "badge-blue" },
  { id: 1, name: "AuraSound Pro Max", brand: "Aura", category: "Headphones", price: 3200, oldPrice: 4000, rating: 4.8, reviews: 218, badge: "New", badgeType: "badge-green" },
  { id: 2, name: "Volt Tracker Lite", brand: "Volt", category: "Smart Watches", price: 1800, oldPrice: 2500, rating: 4.6, reviews: 504, badge: "Sale", badgeType: "badge-red" }
];

let cart = JSON.parse(localStorage.getItem('techvibe_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('techvibe_wishlist') || '[]');
let filteredProducts = [...products];
let discountApplied = false;

const API_URL = "http://localhost:5000/api/products";

/* ============================================================
   CORE FUNCTIONS (UI & RENDER)
============================================================ */

function saveCart() { localStorage.setItem('techvibe_cart', JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem('techvibe_wishlist', JSON.stringify(wishlist)); }

function getProductIcon(cat) {
  const icons = {
    "Smart Watches": `<svg width="80" height="80" viewBox="0 0 200 240" fill="none"><rect x="30" y="40" width="140" height="160" rx="32" fill="#0d0d0d" stroke="#3b82f6" stroke-width="1.5"/><text x="100" y="125" text-anchor="middle" fill="white" font-size="24" font-weight="800">10:42</text></svg>`,
    "Headphones": `<svg width="80" height="80" viewBox="0 0 100 100" fill="none"><path d="M20 55v-8a30 30 0 0 1 60 0v8" stroke="#3b82f6" stroke-width="4"/><rect x="10" y="52" width="18" height="30" rx="9" fill="#1a1b22" stroke="#3b82f6"/></svg>`,
    "Bluetooth": `<svg width="80" height="80" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="40" fill="#111217" stroke="#3b82f6" stroke-width="2"/></svg>`,
    "Gadgets": `<svg width="80" height="80" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="30" stroke="#3b82f6" stroke-width="2"/></svg>`
  };
  return icons[cat] || icons["Gadgets"];
}

function renderProductCard(p) {
  const inWish = wishlist.some(w => w.id === p.id || w._id === p._id);
  const inCart = cart.some(c => c.id === p.id || c._id === p._id);
  const pid = p._id || p.id;

  return `
    <div class="product-card" id="pcard-${pid}">
      <div class="product-img-wrap">
        ${p.badge ? `<div class="product-badge"><span class="badge ${p.badgeType || 'badge-blue'}">${p.badge}</span></div>` : ''}
        <button class="product-wishlist ${inWish?'active':''}" onclick="toggleWishlist('${pid}', event)">
          <svg viewBox="0 0 24 24" fill="${inWish?'#ef4444':'none'}" stroke="${inWish?'#ef4444':'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
        <div class="product-img">${getProductIcon(p.category)}</div>
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand || 'TechVibe'}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price-row">
          <span class="product-price">৳${p.price}</span>
          ${p.oldPrice ? `<span class="product-price-old">৳${p.oldPrice}</span>` : ''}
        </div>
        <div class="product-actions">
          <button class="btn btn-primary btn-sm" style="flex:1" onclick="addToCartById('${pid}')">
            ${inCart ? 'In Cart ✓' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>`;
}

/* ============================================================
   PAGE NAVIGATION
============================================================ */

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const targetPage = document.getElementById('page-' + name);
  if(targetPage) targetPage.classList.add('active');
  
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const navEl = document.getElementById('nav-' + name);
  if (navEl) navEl.classList.add('active');

  window.scrollTo({top:0, behavior:'smooth'});

  if (name === 'cart') renderCart();
  if (name === 'admin') renderAdminProducts();
  if (name === 'listing') loadProductsForListing();
}

/* ============================================================
   ADMIN & BACKEND LOGIC
============================================================ */

async function renderAdminProducts() {
    const listEl = document.getElementById('adminProductList');
    if (!listEl) return;

    try {
        const response = await fetch(API_URL);
        const productsFromServer = await response.json();

        if (productsFromServer.length === 0) {
            listEl.innerHTML = `<div style="padding:40px; text-align:center; color:var(--white-40);">Inventory is empty. Add your first product!</div>`;
            return;
        }

        listEl.innerHTML = productsFromServer.map(p => `
            <div class="cart-item-row" style="grid-template-columns: 2.5fr 1fr 1fr 80px; padding:20px 24px; border-top:1px solid var(--border);">
                <div style="font-weight:600; color:var(--white);">${p.name}</div>
                <div style="color:var(--white-40); font-size:14px;">${p.category}</div>
                <div style="font-weight:700; color:var(--blue-bright);">৳${p.price}</div>
                <div style="display:flex; justify-content:center;">
                    <button class="cart-remove" onclick="deleteProduct('${p._id}')" style="background:rgba(239,68,68,0.1); padding:8px; border-radius:6px; color:var(--red);">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                    </button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.log("Error loading products:", err);
    }
}

async function handleAdminSubmit(e) {
    e.preventDefault();
    const productData = {
        name: document.getElementById('pName').value,
        price: parseInt(document.getElementById('pPrice').value),
        category: document.getElementById('pCat').value
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(productData)
        });

        if (response.ok) {
            showToast("Product Added Successfully! ✅");
            e.target.reset();
            renderAdminProducts();
            init(); 
        }
    } catch (err) {
        showToast("Error adding product!");
    }
}

async function deleteProduct(id) {
    if(confirm("Confirm to delete this product?")) {
        try {
            const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            if (response.ok) {
                showToast("Product Removed!");
                renderAdminProducts();
                init();
            }
        } catch (err) {
            showToast("Delete failed!");
        }
    }
}

/* ============================================================
   CART & SHOPPING LOGIC
============================================================ */

async function addToCartById(id) {
    try {
        const response = await fetch(API_URL);
        const allItems = await response.json();
        const item = allItems.find(p => p._id === id || p.id == id);
        
        if (item) {
            const existing = cart.find(c => c._id === id || c.id == id);
            if (existing) existing.qty += 1; 
            else cart.push({...item, qty: 1});
            
            saveCart();
            updateCartCount();
            showToast(`${item.name} added to cart!`);
            renderCart();
        }
    } catch (err) { console.log(err); }
}

function updateCartCount() {
    const total = cart.reduce((s,c) => s + (c.qty || 1), 0);
    const countEl = document.getElementById('cartCount');
    if(countEl) countEl.textContent = total;
}

function renderCart() {
    const el = document.getElementById('cartItems');
    if (!el) return;
    if (cart.length === 0) {
        el.innerHTML = `<div style="padding:40px; text-align:center; color:var(--white-40);">Your cart is empty.</div>`;
        document.getElementById('cartSubtotal').textContent = '৳0.00';
        document.getElementById('cartTotal').textContent = '৳0.00';
        return;
    }

    el.innerHTML = cart.map(item => `
        <div class="cart-item-row" style="display:flex; justify-content:space-between; padding:15px; border-bottom:1px solid var(--border);">
            <div>
                <div style="font-weight:600;">${item.name}</div>
                <div style="font-size:12px; color:var(--white-40);">Qty: ${item.qty}</div>
            </div>
            <div style="font-weight:700;">৳${(item.price * item.qty).toFixed(2)}</div>
        </div>`).join('');

    const total = cart.reduce((s,c) => s + c.price * c.qty, 0);
    document.getElementById('cartSubtotal').textContent = '৳' + total.toFixed(2);
    document.getElementById('cartTotal').textContent = '৳' + total.toFixed(2);
}

/* ============================================================
   INITIALIZATION
============================================================ */

async function init() {
    try {
        const response = await fetch(API_URL);
        const productsFromServer = await response.json();
        
        const fp = document.getElementById('featuredProducts');
        if (fp) {
            fp.innerHTML = productsFromServer.length > 0 
                ? productsFromServer.slice(0, 6).map(p => renderProductCard(p)).join('')
                : `<p style="grid-column: 1/-1; text-align:center; color:var(--white-40);">No products found in database.</p>`;
        }

        updateCartCount();
        if(typeof buildMarquee === 'function') buildMarquee();
        if(typeof updateCountdown === 'function') updateCountdown();
    } catch (err) {
        console.log("Backend not connected, using local data.");
        const fp = document.getElementById('featuredProducts');
        if(fp) fp.innerHTML = products.map(p => renderProductCard(p)).join('');
    }
}

async function loadProductsForListing() {
    const lg = document.getElementById('listingGrid');
    if (!lg) return;
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        lg.innerHTML = data.map(p => renderProductCard(p)).join('');
    } catch (err) { console.log(err); }
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    if(toast && msgEl) {
        msgEl.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
}

// মোবাইল মেনু এবং অন্যান্য ইভেন্ট
function toggleMobile() {
    document.getElementById('mobileMenu').classList.toggle('open');
    document.getElementById('hamburger').classList.toggle('open');
}

window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if(nav) nav.classList.toggle('scrolled', window.scrollY > 20);
});

// মেইন কল
init();
window.onload = function() {
    // আলাদা ফাইলে সরাসরি পিন ভেরিফিকেশন বা ডাটা লোড করা
    renderAdminProducts(); 
};