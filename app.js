// Fit & Healthy App State and Logic
const app = {
    state: {
        currentUser: null,
        cart: [],
        currentCategory: null,
        orders: []
    },

    // Mock Data
    categories: [
        { id: 1, name: "Fresh Salads 🥗", image: "assets/food_salad.png" },
        { id: 2, name: "Detox Smoothies 🥤", image: "assets/food_smoothie.png" },
        { id: 3, name: "Keto Bowls 🍲", image: "assets/food_salad.png" },
        { id: 4, name: "Healthy Wraps 🌯", image: "assets/food_salad.png" }
    ],

    menuItems: {
        1: [ // Salads
            { id: 101, name: "Quinoa Avocado Salad 🥑", price: 250, desc: "Organic quinoa, fresh avocado, mixed greens, lemon vinaigrette", image: "assets/food_salad.png" },
            { id: 102, name: "Mediterranean Chickpea 🥙", price: 200, desc: "Chickpeas, cucumber, tomatoes, feta cheese, olives", image: "assets/food_salad.png" }
        ],
        2: [ // Smoothies
            { id: 201, name: "Green Machine 🥬", price: 150, desc: "Spinach, kale, apple, ginger, lemon", image: "assets/food_smoothie.png" },
            { id: 202, name: "Berry Blast 🍓", price: 180, desc: "Mixed berries, banana, almond milk, chia seeds", image: "assets/food_smoothie.png" }
        ],
        3: [ // Keto Bowls
            { id: 301, name: "Chicken Bacon Ranch Bowl 🥓", price: 300, desc: "Grilled chicken, bacon, cauliflower rice, keto ranch", image: "assets/food_salad.png" }
        ],
        4: [ // Wraps
            { id: 401, name: "Veggie Hummus Wrap 🌮", price: 190, desc: "Whole wheat wrap, hummus, spinach, bell peppers", image: "assets/food_salad.png" }
        ]
    },

    init() {
        this.renderCategories();
        this.initSplash();
        
        // Setup Auth form submission
        document.getElementById('auth-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAuthSubmit();
        });
    },

    initSplash() {
        const splash = document.getElementById('splash-screen');
        if (!splash) return;

        setTimeout(() => {
            splash.classList.add('fade-out');
            splash.addEventListener('transitionend', () => {
                splash.style.display = 'none';
            }, { once: true });
        }, 3000);
    },

    // --- View Navigation ---
    showView(viewId) {
        // Hide all views
        const views = ['hero-view', 'customer-dashboard', 'menu-view', 'checkout-view', 'track-order-view', 'order-history-view', 'profile-view', 'address-view'];
        views.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
        
        // Hide dropdown if open
        const dropdown = document.getElementById('dropdown-menu');
        if (dropdown) dropdown.classList.add('hidden');
        
        // Show target view
        document.getElementById(viewId).classList.remove('hidden');
        window.scrollTo(0, 0);
    },

    toggleMenu() {
        const dropdown = document.getElementById('dropdown-menu');
        if (dropdown) {
            dropdown.classList.toggle('hidden');
        }
    },

    // --- Authentication ---
    showAuthModal(type) {
        const modal = document.getElementById('auth-modal');
        const title = document.getElementById('modal-title');
        const nameGroup = document.getElementById('name-group');
        const switchText = document.getElementById('auth-switch-text');
        
        modal.classList.remove('hidden');
        
        if (type === 'signup') {
            title.innerText = 'Register';
            nameGroup.classList.remove('hidden');
            switchText.innerHTML = `Already have an account? <span class="link-text" onclick="app.showAuthModal('signin')">Log In</span>`;
        } else {
            title.innerText = 'Log In';
            nameGroup.classList.add('hidden');
            switchText.innerHTML = `Don't have an account? <span class="link-text" onclick="app.showAuthModal('signup')">Register</span>`;
        }
    },

    closeModal() {
        document.getElementById('auth-modal').classList.add('hidden');
    },

    closeDeliveryModal() {
        document.getElementById('delivery-modal').classList.add('hidden');
        this.showView('customer-dashboard');
    },

    handleAuthSubmit() {
        const nameInput = document.getElementById('name-input').value;
        const email = document.getElementById('email').value;
        
        this.state.currentUser = {
            name: nameInput || email.split('@')[0],
            email: email
        };
        
        this.updateAuthUI();
        this.closeModal();
        this.showView('customer-dashboard');
    },

    logout() {
        this.state.currentUser = null;
        this.updateAuthUI();
        this.showView('hero-view');
    },

    updateAuthUI() {
        const authButtons = document.getElementById('auth-buttons');
        const userProfile = document.getElementById('user-profile');
        const userName = document.getElementById('user-name');
        
        if (this.state.currentUser) {
            authButtons.classList.add('hidden');
            userProfile.classList.remove('hidden');
            userName.innerText = this.state.currentUser.name;
        } else {
            authButtons.classList.remove('hidden');
            userProfile.classList.add('hidden');
            const dropdown = document.getElementById('dropdown-menu');
            if (dropdown) dropdown.classList.add('hidden');
        }
    },
    
    showProfile() {
        if (!this.state.currentUser) return;
        document.getElementById('profile-name-display').innerText = this.state.currentUser.name;
        document.getElementById('profile-email-display').innerText = this.state.currentUser.email;
        document.getElementById('stat-orders').innerText = this.state.orders.length;
        this.showView('profile-view');
    },

    showAddressDetails() {
        if (!this.state.currentUser) return;
        this.showView('address-view');
    },

    // --- Main Actions ---
    startOrder() {
        if (!this.state.currentUser) {
            this.showAuthModal('signup');
        } else {
            this.showView('customer-dashboard');
        }
    },

    renderCategories() {
        const grid = document.getElementById('category-grid');
        grid.innerHTML = '';
        
        this.categories.forEach(cat => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.onclick = () => this.showCategoryMenu(cat.id, cat.name);
            
            card.innerHTML = `
                <img src="${cat.image}" alt="${cat.name}" class="category-img">
                <div class="category-info">
                    <h3>${cat.name}</h3>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    showCategoryMenu(categoryId, categoryName) {
        this.state.currentCategory = categoryId;
        document.getElementById('menu-category-name').innerText = categoryName;
        
        const container = document.getElementById('menu-items-container');
        container.innerHTML = '';
        
        const items = this.menuItems[categoryId] || [];
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'menu-item-card';
            
            card.innerHTML = `
                <div class="item-img-container">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="item-details">
                    <div class="item-name">${item.name}</div>
                    <div class="item-desc">${item.desc}</div>
                    <div class="item-price">₹${item.price.toFixed(2)}</div>
                    <button class="btn-secondary add-to-cart-btn" onclick="app.addToCart(${item.id})">
                        <span class="material-icons">add_shopping_cart</span> Add
                    </button>
                </div>
            `;
            container.appendChild(card);
        });
        
        this.showView('menu-view');
    },

    // --- Cart & Checkout ---
    addToCart(itemId) {
        // Find item in all categories
        let item = null;
        for (let catId in this.menuItems) {
            const found = this.menuItems[catId].find(i => i.id === itemId);
            if (found) item = found;
        }
        
        if (item) {
            this.state.cart.push(item);
            this.updateCartCount();
            
            // Visual feedback
            const cartBtn = document.querySelector('.cart-btn');
            cartBtn.style.transform = 'scale(1.2)';
            setTimeout(() => cartBtn.style.transform = 'scale(1)', 200);
        }
    },

    updateCartCount() {
        document.getElementById('cart-count').innerText = this.state.cart.length;
    },

    viewCart() {
        if (this.state.cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }
        
        const list = document.getElementById('cart-items-list');
        list.innerHTML = '';
        let total = 0;
        
        this.state.cart.forEach((item, index) => {
            total += item.price;
            const el = document.createElement('div');
            el.className = 'cart-item';
            el.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                </div>
                <div style="display:flex; align-items:center; gap: 1rem;">
                    <div class="cart-item-price">₹${item.price.toFixed(2)}</div>
                    <button class="btn-link" style="color: #ef4444;" onclick="app.removeFromCart(${index})">
                        <span class="material-icons">delete</span>
                    </button>
                </div>
            `;
            list.appendChild(el);
        });
        
        document.getElementById('cart-total-amount').innerText = `₹${total.toFixed(2)}`;
        
        // Pre-fill user data
        if (this.state.currentUser) {
            document.getElementById('checkout-name').value = this.state.currentUser.name;
        }
        
        this.showView('checkout-view');
    },
    
    removeFromCart(index) {
        this.state.cart.splice(index, 1);
        this.updateCartCount();
        if (this.state.cart.length === 0) {
            this.showView('menu-view');
        } else {
            this.viewCart(); // Re-render
        }
    },

    handleOrderSubmit(e) {
        e.preventDefault();
        
        if (this.state.cart.length === 0) return;
        
        const total = this.state.cart.reduce((sum, item) => sum + item.price, 0);
        
        const newOrder = {
            id: 'FH-' + Math.floor(1000 + Math.random() * 9000),
            date: new Date().toLocaleDateString(),
            items: [...this.state.cart],
            total: total,
            status: 'Preparing'
        };
        
        this.state.orders.unshift(newOrder); // Add to beginning
        this.state.cart = []; // Clear cart
        this.updateCartCount();
        
        // Show tracking
        document.getElementById('track-order-id').innerText = `Order #${newOrder.id}`;
        this.resetTracking();
        this.showView('track-order-view');
    },

    // --- Order Tracking ---
    resetTracking() {
        const steps = ['step-placed', 'step-preparing', 'step-delivery', 'step-arrived'];
        steps.forEach(id => {
            document.getElementById(id).classList.remove('active');
        });
        document.getElementById('step-placed').classList.add('active');
    },

    simulateTracking() {
        const steps = ['step-placed', 'step-preparing', 'step-delivery', 'step-arrived'];
        let currentIdx = steps.findIndex(id => !document.getElementById(id).classList.contains('active'));
        
        if (currentIdx === -1) {
            alert("Order already delivered!");
            return;
        }
        
        document.getElementById(steps[currentIdx]).classList.add('active');
        
        if (currentIdx === steps.length - 1) {
            document.getElementById('eta-time').innerText = "Delivered!";
            if (this.state.orders.length > 0) {
                this.state.orders[0].status = 'Delivered';
            }
            setTimeout(() => {
                document.getElementById('delivery-modal').classList.remove('hidden');
            }, 500);
        }
    },

    // --- Order History ---
    showOrderHistory() {
        if (!this.state.currentUser) return;
        
        const list = document.getElementById('order-history-list');
        list.innerHTML = '';
        
        if (this.state.orders.length === 0) {
            list.innerHTML = '<p class="text-muted">No orders yet. Fuel your body right today!</p>';
        } else {
            this.state.orders.forEach(order => {
                const itemNames = order.items.map(i => i.name).join(', ');
                const div = document.createElement('div');
                div.className = 'order-history-item';
                div.innerHTML = `
                    <div class="order-info">
                        <h4>Order #${order.id}</h4>
                        <div class="order-date">${order.date} • ${order.items.length} items</div>
                        <div style="font-size: 0.85rem; color: var(--text-muted); margin-top:0.25rem;">${itemNames}</div>
                        <div class="status-badge">${order.status}</div>
                    </div>
                    <div class="order-amount">
                        <span class="order-price">₹${order.total.toFixed(2)}</span>
                    </div>
                `;
                list.appendChild(div);
            });
        }
        
        this.showView('order-history-view');
    }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
