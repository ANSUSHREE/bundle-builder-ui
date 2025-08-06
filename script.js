// Simple product data (could be from API later)
const products = [
    { id: '1', name: 'Tie-Dye Lounge Set', price: 150.00, image: 'Photos/photo-1432149877166-f75d49000351.jpg' },
    { id: '2', name: 'Sunburst Tracksuit', price: 150.00, image: 'Photos/photo-1515886657613-9f3515b0c78f.jpg' },
    { id: '3', name: 'Retro Red Streetwear', price: 150.00, image: 'Photos/photo-1529139574466-a303027c1d8b.jpg' },
    { id: '4', name: 'Urban Sportwear Combo', price: 150.00, image: 'Photos/photo-1588117260148-b47818741c74.jpg' },
    { id: '5', name: 'Oversized KNit & Coat', price: 150.00, image: 'Photos/photo-1608748010899-18f300247112.jpg' },
    { id: '6', name: 'Chic Monoschromee Blazer', price: 150.00, image: 'Photos/photo-1632149877166-f75d49000351.jpg' }
];

// Manages selected bundle items
class BundleState {
    constructor() {
        this.items = new Map();
        this.discountThreshold = 3;
        this.discountPercentage = 0.3;
    }

    add(productId) {
        const current = this.items.get(productId) || 0;
        this.items.set(productId, current + 1);
        this.updateUI();
    }

    remove(productId) {
        this.items.delete(productId);
        this.updateUI();
    }

    setQuantity(productId, qty) {
        if (qty <= 0) this.remove(productId);
        else this.items.set(productId, qty);
        this.updateUI();
    }

    getSelected() {
        return Array.from(this.items.entries()).map(([id, qty]) => {
            const product = products.find(p => p.id === id);
            return { ...product, quantity: qty };
        });
    }

    getTotalQty() {
        return Array.from(this.items.values()).reduce((sum, qty) => sum + qty, 0);
    }

    getOriginalTotal() {
        return this.getSelected().reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    qualifiesForDiscount() {
        return this.getTotalQty() >= this.discountThreshold;
    }

    getDiscount() {
        return this.qualifiesForDiscount() ? this.getOriginalTotal() * this.discountPercentage : 0;
    }

    getSubtotal() {
        return this.getOriginalTotal() - this.getDiscount();
    }

    inBundle(productId) {
        return this.items.has(productId);
    }

    updateUI() {
        updateProgress();
        renderSelectedItems();
        renderSummary();
        refreshCTA();
        refreshProductButtons();
    }
}

const bundle = new BundleState();

// DOM references
const productsGrid = document.getElementById('productsGrid');
const progressFill = document.getElementById('progressFill');
const selectedProducts = document.getElementById('selectedProducts');
const subtotalAmount = document.getElementById('subtotalAmount');
const discountLine = document.getElementById('discountLine');
const discountAmount = document.getElementById('discountAmount');
const atcButton = document.getElementById('atcButton');

// Init on page load
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    bundle.updateUI();
});

// Renders all products to grid
function renderProducts() {
    productsGrid.innerHTML = products.map(p => `
        <div class="product-card" data-id="${p.id}">
            <img src="${p.image}" alt="${p.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${p.name}</h3>
                <p class="product-price">$${p.price.toFixed(2)}</p>
                <button class="toggle-button" data-id="${p.id}">
                    <span class="button-icon">+</span>
                    <span class="button-text">Add to Bundle</span>
                </button>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.toggle-button').forEach(btn => {
        btn.addEventListener('click', toggleProduct);
    });
}

// Add/remove product from bundle
function toggleProduct(e) {
    const id = e.currentTarget.dataset.id;
    if (bundle.inBundle(id)) {
        bundle.remove(id);
        toast('Removed from bundle', 'error');
    } else {
        bundle.add(id);
        toast('Added to bundle');
    }
}

// Updates top progress bar
function updateProgress() {
    const qty = bundle.getTotalQty();
    const percent = Math.min((qty / bundle.discountThreshold) * 100, 100);
    progressFill.style.width = `${percent}%`;
}

// Sidebar: selected products list
function renderSelectedItems() {
    const items = bundle.getSelected();

    if (!items.length) {
        selectedProducts.innerHTML = '<p class="empty-state">No items selected yet</p>';
        return;
    }

    selectedProducts.innerHTML = items.map(i => `
        <div class="selected-item" data-id="${i.id}">
            <img src="${i.image}" alt="${i.name}" class="selected-thumbnail">
            <div class="selected-info">
                <div class="selected-name">${i.name}</div>
                <div class="selected-price">$${i.price.toFixed(2)}</div>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn" data-action="decrease" data-id="${i.id}">-</button>
                <span class="quantity-number">${i.quantity}</span>
                <button class="quantity-btn" data-action="increase" data-id="${i.id}">+</button>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', changeQty);
    });
}

// Quantity buttons (+ / -)
function changeQty(e) {
    const id = e.currentTarget.dataset.id;
    const action = e.currentTarget.dataset.action;
    const current = bundle.items.get(id) || 0;
    bundle.setQuantity(id, action === 'increase' ? current + 1 : current - 1);
}

// Summary: subtotal, discount, etc.
function renderSummary() {
    const discount = bundle.getDiscount();
    const subtotal = bundle.getSubtotal();

    if (bundle.qualifiesForDiscount() && discount > 0) {
        discountLine.style.display = 'flex';
        discountAmount.textContent = `-$${discount.toFixed(2)} (30%)`;
    } else {
        discountLine.style.display = 'none';
    }

    subtotalAmount.textContent = `$${subtotal.toFixed(2)}`;
}

// Button text + enable/disable
function refreshCTA() {
    const canCheckout = bundle.qualifiesForDiscount();
    atcButton.disabled = !canCheckout;

    if (canCheckout) {
        atcButton.textContent = 'Add Bundle to Cart';
    } else {
        const needed = bundle.discountThreshold - bundle.getTotalQty();
        atcButton.textContent = `Add ${needed} more item${needed > 1 ? 's' : ''} to continue`;
    }
}

// Update buttons in product grid
function refreshProductButtons() {
    document.querySelectorAll('.toggle-button').forEach(btn => {
        const id = btn.dataset.id;
        const inBundle = bundle.inBundle(id);
        const icon = btn.querySelector('.button-icon');
        const text = btn.querySelector('.button-text');

        if (inBundle) {
            btn.classList.add('active');
            icon.textContent = '✓';
            text.textContent = 'Added to Bundle';
        } else {
            btn.classList.remove('active');
            icon.textContent = '+';
            text.textContent = 'Add to Bundle';
        }
    });
}

// checkout
atcButton.addEventListener('click', () => {
    if (!bundle.qualifiesForDiscount()) return;

    const data = {
        items: bundle.getSelected(),
        originalTotal: bundle.getOriginalTotal(),
        discount: bundle.getDiscount(),
        subtotal: bundle.getSubtotal(),
        timestamp: new Date().toISOString()
    };

    console.log('Bundle added:', data);
    toast('Bundle added to cart!');
});

// Toast message
function toast(msg, type = 'success') {
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    document.body.appendChild(t);

    setTimeout(() => {
        t.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => t.remove(), 300);
    }, 3000);
}
