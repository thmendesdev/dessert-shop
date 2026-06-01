// Cart Management Class
class Cart {
    constructor() {
        this.items = [];
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.updateDisplay();
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                ...product,
                quantity: 1
            });
        }
        
        this.saveToStorage();
        this.updateDisplay();
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveToStorage();
        this.updateDisplay();
    }

    increaseQuantity(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity += 1;
            this.saveToStorage();
            this.updateDisplay();
        }
    }

    decreaseQuantity(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity -= 1;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.saveToStorage();
                this.updateDisplay();
            }
        }
    }

    clearCart() {
        this.items = [];
        this.saveToStorage();
        this.updateDisplay();
    }

    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    saveToStorage() {
        localStorage.setItem('dessert-shop-cart', JSON.stringify(this.items));
    }

    loadFromStorage() {
        const saved = localStorage.getItem('dessert-shop-cart');
        if (saved) {
            try {
                this.items = JSON.parse(saved);
                // Validate items have required properties
                this.items = this.items.filter(item => 
                    item && item.id && item.name && item.price && item.quantity > 0
                );
            } catch (error) {
                console.error('Error loading cart from storage:', error);
                this.items = [];
            }
        }
    }

    updateDisplay() {
        this.updateCartCount();
        this.updateCartContent();
        this.updateCartFooter();
    }

    updateCartCount() {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) {
            cartCount.textContent = this.getTotalItems();
        }
    }

    updateCartContent() {
        const cartContent = document.getElementById('cart-content');
        const cartEmpty = document.getElementById('cart-empty');

        if (!cartContent) return;

        if (this.items.length === 0) {
            // Create empty cart HTML
            const emptyCartHTML = `
                <div class="cart-empty" id="cart-empty">
                    <div class="cart-empty-icon">
                        <img src="assets/images/illustration-empty-cart.svg" alt="Empty cart" width="96" height="96">
                    </div>
                    <p>Your added items will appear here</p>
                </div>
            `;
            cartContent.innerHTML = emptyCartHTML;
        } else {
            cartContent.innerHTML = this.items.map(item => this.createCartItemHTML(item)).join('');
        }
    }

    updateCartFooter() {
        const cartFooter = document.getElementById('cart-footer');
        const totalPrice = document.getElementById('total-price');

        if (!cartFooter || !totalPrice) return;

        if (this.items.length > 0) {
            cartFooter.style.display = 'block';
            totalPrice.textContent = `$${this.getTotalPrice().toFixed(2)}`;
        } else {
            cartFooter.style.display = 'none';
        }
    }

    createCartItemHTML(item) {
        if (!item || !item.id || !item.name || !item.price) {
            return '';
        }

        return `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}" class="cart-item__image" onerror="this.src='assets/images/image-waffle-desktop.jpg'">
                <div class="cart-item__content">
                    <div class="cart-item__name">${item.name}</div>
                    <div class="cart-item__price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item__controls">
                    <button class="cart-item__quantity-btn" onclick="cart.decreaseQuantity(${item.id})" aria-label="Decrease quantity">
                        <img src="assets/images/icon-decrement-quantity.svg" alt="Decrease" width="16" height="16">
                    </button>
                    <span class="cart-item__quantity">${item.quantity}</span>
                    <button class="cart-item__quantity-btn" onclick="cart.increaseQuantity(${item.id})" aria-label="Increase quantity">
                        <img src="assets/images/icon-increment-quantity.svg" alt="Increase" width="16" height="16">
                    </button>
                </div>
                <div class="cart-item__subtotal">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="cart-item__remove" onclick="cart.removeItem(${item.id})" aria-label="Remove item">
                    <img src="assets/images/icon-remove-item.svg" alt="Remove" width="12" height="12">
                    Remove
                </button>
            </div>
        `;
    }
}

// Modal Management Class
class Modal {
    constructor() {
        this.modal = document.getElementById('modal');
        this.backdrop = document.getElementById('modal-backdrop');
        this.init();
    }

    init() {
        if (this.backdrop) {
            this.backdrop.addEventListener('click', () => this.close());
        }
        
        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) {
                this.close();
            }
        });
    }

    open() {
        if (!this.modal) return;
        
        this.modal.classList.add('show');
        this.modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        // Focus trap
        const focusableElements = this.modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        }
    }

    close() {
        if (!this.modal) return;
        
        this.modal.classList.remove('show');
        this.modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'unset';
    }

    isOpen() {
        return this.modal && this.modal.classList.contains('show');
    }
}

// Product Management Class
class ProductManager {
    constructor() {
        this.products = [];
        this.init();
    }

    async init() {
        await this.loadProducts();
        this.renderProducts();
    }

    async loadProducts() {
        try {
            const response = await fetch('data/products.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            this.products = await response.json();
            
            console.log('Products loaded:', this.products.length);
            
            // Validate products
            this.products = this.products.filter(product => 
                product && product.id && product.name && product.price && product.image
            );
            
            console.log('Valid products:', this.products.length);
            
        } catch (error) {
            console.error('Error loading products:', error);
            // Use exactly 10 products as fallback
            this.products = [
                {
                    id: 1,
                    image: "assets/images/image-waffle-desktop.jpg",
                    name: "Waffle with Berries",
                    category: "Waffle",
                    price: 6.50,
                    description: "Delicious waffles topped with fresh berries and maple syrup"
                },
                {
                    id: 2,
                    image: "assets/images/image-creme-brulee-desktop.jpg",
                    name: "Vanilla Bean Crème Brûlée",
                    category: "Crème Brûlée",
                    price: 7.00,
                    description: "Classic French dessert with vanilla bean custard and caramelized sugar"
                },
                {
                    id: 3,
                    image: "assets/images/image-macaron-desktop.jpg",
                    name: "Macaron Mix of Five",
                    category: "Macaron",
                    price: 8.00,
                    description: "Assorted French macarons in five different flavors"
                },
                {
                    id: 4,
                    image: "assets/images/image-tiramisu-desktop.jpg",
                    name: "Classic Tiramisu",
                    category: "Tiramisu",
                    price: 5.50,
                    description: "Italian dessert with coffee-soaked ladyfingers and mascarpone cream"
                },
                {
                    id: 5,
                    image: "assets/images/image-baklava-desktop.jpg",
                    name: "Pistachio Baklava",
                    category: "Baklava",
                    price: 4.00,
                    description: "Traditional Turkish pastry with layers of phyllo dough and pistachios"
                },
                {
                    id: 6,
                    image: "assets/images/image-meringue-desktop.jpg",
                    name: "Lemon Meringue Pie",
                    category: "Pie",
                    price: 5.00,
                    description: "Tangy lemon filling topped with fluffy meringue"
                },
                {
                    id: 7,
                    image: "assets/images/image-cake-desktop.jpg",
                    name: "Red Velvet Cake",
                    category: "Cake",
                    price: 4.50,
                    description: "Classic red velvet cake with cream cheese frosting"
                },
                {
                    id: 8,
                    image: "assets/images/image-brownie-desktop.jpg",
                    name: "Salted Caramel Brownie",
                    category: "Brownie",
                    price: 4.50,
                    description: "Rich chocolate brownie with salted caramel drizzle"
                },
                {
                    id: 9,
                    image: "assets/images/image-panna-cotta-desktop.jpg",
                    name: "Vanilla Panna Cotta",
                    category: "Panna Cotta",
                    price: 6.50,
                    description: "Silky Italian dessert with vanilla bean and berry compote"
                },
                {
                    id: 10,
                    image: "assets/images/image-waffle-desktop.jpg",
                    name: "Chocolate Waffle",
                    category: "Waffle",
                    price: 7.50,
                    description: "Rich chocolate waffles with chocolate chips and whipped cream"
                }
            ];
        }
    }

    renderProducts() {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;
        
        console.log('Rendering products:', this.products.length);
        productsGrid.innerHTML = this.products.map(product => this.createProductHTML(product)).join('');
    }

    createProductHTML(product) {
        if (!product || !product.id || !product.name || !product.price) {
            return '';
        }

        return `
            <div class="product-card" data-id="${product.id}">
                <img src="${product.image}" alt="${product.name}" class="product-card__image" loading="lazy" onerror="this.src='assets/images/image-waffle-desktop.jpg'">
                <div class="product-card__category">${product.category}</div>
                <div class="product-card__name">${product.name}</div>
                <div class="product-card__price">$${product.price.toFixed(2)}</div>
                <button class="product-card__button" onclick="productManager.addToCart(${product.id})" aria-label="Add ${product.name} to cart">
                    <img src="assets/images/icon-add-to-cart.svg" alt="Add to cart" width="20" height="20">
                    Add to Cart
                </button>
            </div>
        `;
    }

    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (product && cart) {
            cart.addItem(product);
        }
    }
}

// Initialize the application
let cart, modal, productManager;

document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    cart = new Cart();
    modal = new Modal();
    productManager = new ProductManager();

    // Event listeners
    const confirmOrderBtn = document.getElementById('confirm-order');
    const startNewOrderBtn = document.getElementById('start-new-order');
    const closeModalBtn = document.getElementById('close-modal');

    if (confirmOrderBtn) {
        confirmOrderBtn.addEventListener('click', () => {
            modal.open();
        });
    }

    if (startNewOrderBtn) {
        startNewOrderBtn.addEventListener('click', () => {
            cart.clearCart();
        });
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            modal.close();
            cart.clearCart();
        });
    }

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            // Ensure focus is visible
            document.body.classList.add('keyboard-navigation');
        }
    });

    document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-navigation');
    });
});

// Add keyboard navigation styles
const style = document.createElement('style');
style.textContent = `
    .keyboard-navigation *:focus {
        outline: 2px solid var(--color-red);
        outline-offset: 2px;
    }
`;
document.head.appendChild(style); 