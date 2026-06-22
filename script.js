// script.js - سلة التسوق، المفضلات، والوضع الليلي

// ========== إدارة السلة ==========
let cart = JSON.parse(localStorage.getItem('pinkCart')) || [];
let wishlist = JSON.parse(localStorage.getItem('pinkWishlist')) || [];

// حفظ السلة في localStorage
function saveCart() {
    localStorage.setItem('pinkCart', JSON.stringify(cart));
    updateCartCount();
}

// حفظ المفضلات في localStorage
function saveWishlist() {
    localStorage.setItem('pinkWishlist', JSON.stringify(wishlist));
    updateWishlistCount();
}

// تحديث عدد المنتجات في السلة (أيقونة السلة)
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        if (totalItems > 0) {
            el.textContent = totalItems;
            el.style.display = 'flex';
        } else {
            el.style.display = 'none';
        }
    });
}

// تحديث عدد المفضلات
function updateWishlistCount() {
    const wishlistCountElements = document.querySelectorAll('.wishlist-count');
    wishlistCountElements.forEach(el => {
        if (wishlist.length > 0) {
            el.textContent = wishlist.length;
            el.style.display = 'flex';
        } else {
            el.style.display = 'none';
        }
    });
}

// إضافة منتج إلى السلة
function addToCart(productId, productName, productPrice, productImage, productCategory) {
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: parseFloat(productPrice),
            image: productImage,
            category: productCategory,
            quantity: 1
        });
    }
    
    saveCart();
    showNotification('✅ تم إضافة المنتج إلى السلة', '#4CAF50');
    updateCartSidebar();
}

// إزالة من السلة
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartSidebar();
    showNotification('🗑️ تم إزالة المنتج من السلة', '#f44336');
}

// تحديث كمية المنتج في السلة
function updateCartQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            saveCart();
            updateCartSidebar();
        }
    }
}

// حساب إجمالي السلة
function calculateCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// إضافة إلى المفضلات
function addToWishlist(productId, productName, productPrice, productImage, productCategory) {
    const exists = wishlist.some(item => item.id === productId);
    
    if (!exists) {
        wishlist.push({
            id: productId,
            name: productName,
            price: parseFloat(productPrice),
            image: productImage,
            category: productCategory,
            addedAt: new Date().toISOString()
        });
        saveWishlist();
        showNotification('💖 تم إضافة المنتج إلى المفضلات', '#f06292');
        updateWishlistSidebar();
        
        // تغيير لون القلب
        const heartBtn = document.querySelector(`.heart-btn[data-id="${productId}"]`);
        if (heartBtn) {
            heartBtn.classList.add('active');
            heartBtn.querySelector('svg').setAttribute('fill', '#f06292');
        }
    } else {
        showNotification('⚠️ المنتج موجود بالفعل في المفضلات', '#ff9800');
    }
}

// إزالة من المفضلات
function removeFromWishlist(productId) {
    wishlist = wishlist.filter(item => item.id !== productId);
    saveWishlist();
    updateWishlistSidebar();
    showNotification('💔 تم إزالة المنتج من المفضلات', '#f44336');
    
    // إعادة لون القلب
    const heartBtn = document.querySelector(`.heart-btn[data-id="${productId}"]`);
    if (heartBtn) {
        heartBtn.classList.remove('active');
        heartBtn.querySelector('svg').setAttribute('fill', 'none');
    }
}

// التحقق إذا كان المنتج في المفضلات
function isInWishlist(productId) {
    return wishlist.some(item => item.id === productId);
}

// عرض الإشعارات
function showNotification(message, color) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 100px;
        right: 20px;
        background: ${color};
        color: white;
        padding: 12px 24px;
        border-radius: 50px;
        font-weight: bold;
        z-index: 1001;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        font-family: 'Cairo', sans-serif;
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// ========== إنشاء واجهة السلة الجانبية ==========
function createCartSidebar() {
    const cartSidebarHTML = `
        <div id="cart-sidebar" class="cart-sidebar">
            <div class="cart-header">
                <h3>🛒 سلة التسوق</h3>
                <button class="close-cart">&times;</button>
            </div>
            <div class="cart-items"></div>
            <div class="cart-footer">
                <div class="cart-total">
                    <span>الإجمالي:</span>
                    <span class="total-amount">0 ر.س</span>
                </div>
                <button class="checkout-btn">إتمام الشراء</button>
            </div>
        </div>
        <div id="cart-overlay" class="cart-overlay"></div>
    `;
    document.body.insertAdjacentHTML('beforeend', cartSidebarHTML);
    
    // أحداث السلة
    const closeCartBtn = document.querySelector('.close-cart');
    const cartOverlay = document.getElementById('cart-overlay');
    
    closeCartBtn?.addEventListener('click', closeCartSidebar);
    cartOverlay?.addEventListener('click', closeCartSidebar);
    
    // إتمام الشراء
    document.querySelector('.checkout-btn')?.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('⚠️ السلة فارغة! أضف منتجات أولاً', '#ff9800');
        } else {
            showNotification('🎉 جاري التوجيه لصفحة الدفع...', '#4CAF50');
            setTimeout(() => {
                alert('شكراً لتسوقك مع PINK STORE! 💕\nسيتم توجيهك لصفحة الدفع قريباً.');
            }, 500);
        }
    });
}

function openCartSidebar() {
    document.getElementById('cart-sidebar')?.classList.add('active');
    document.getElementById('cart-overlay')?.classList.add('active');
    updateCartSidebar();
}

function closeCartSidebar() {
    document.getElementById('cart-sidebar')?.classList.remove('active');
    document.getElementById('cart-overlay')?.classList.remove('active');
}

function updateCartSidebar() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const totalAmountSpan = document.querySelector('.total-amount');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <span>🛍️</span>
                <p>سلة التسوق فارغة</p>
                <small>أضف منتجات لتظهر هنا</small>
            </div>
        `;
        if (totalAmountSpan) totalAmountSpan.textContent = '0 ر.س';
        return;
    }
    
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p class="cart-item-price">${item.price} ر.س</p>
                <div class="cart-item-quantity">
                    <button onclick="updateCartQuantity('${item.id}', ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartQuantity('${item.id}', ${item.quantity + 1})">+</button>
                </div>
            </div>
            <button class="cart-remove-btn" onclick="removeFromCart('${item.id}')">&times;</button>
        </div>
    `).join('');
    
    const total = calculateCartTotal();
    if (totalAmountSpan) totalAmountSpan.textContent = `${total} ر.س`;
}

// ========== إنشاء واجهة المفضلات الجانبية ==========
function createWishlistSidebar() {
    const wishlistSidebarHTML = `
        <div id="wishlist-sidebar" class="wishlist-sidebar">
            <div class="wishlist-header">
                <h3>💖 قائمة المفضلات</h3>
                <button class="close-wishlist">&times;</button>
            </div>
            <div class="wishlist-items"></div>
        </div>
        <div id="wishlist-overlay" class="wishlist-overlay"></div>
    `;
    document.body.insertAdjacentHTML('beforeend', wishlistSidebarHTML);
    
    const closeWishlistBtn = document.querySelector('.close-wishlist');
    const wishlistOverlay = document.getElementById('wishlist-overlay');
    
    closeWishlistBtn?.addEventListener('click', closeWishlistSidebar);
    wishlistOverlay?.addEventListener('click', closeWishlistSidebar);
}

function openWishlistSidebar() {
    document.getElementById('wishlist-sidebar')?.classList.add('active');
    document.getElementById('wishlist-overlay')?.classList.add('active');
    updateWishlistSidebar();
}

function closeWishlistSidebar() {
    document.getElementById('wishlist-sidebar')?.classList.remove('active');
    document.getElementById('wishlist-overlay')?.classList.remove('active');
}

function updateWishlistSidebar() {
    const wishlistItemsContainer = document.querySelector('.wishlist-items');
    
    if (!wishlistItemsContainer) return;
    
    if (wishlist.length === 0) {
        wishlistItemsContainer.innerHTML = `
            <div class="empty-wishlist">
                <span>💔</span>
                <p>قائمة المفضلات فارغة</p>
                <small>اضغط على القلب ♡ لإضافة منتجاتك المفضلة</small>
            </div>
        `;
        return;
    }
    
    wishlistItemsContainer.innerHTML = wishlist.map(item => `
        <div class="wishlist-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}">
            <div class="wishlist-item-details">
                <h4>${item.name}</h4>
                <p class="wishlist-item-price">${item.price} ر.س</p>
                <p class="wishlist-item-category">${item.category}</p>
            </div>
            <div class="wishlist-item-actions">
                <button class="wishlist-move-to-cart" onclick="moveToCart('${item.id}')">🛒</button>
                <button class="wishlist-remove-btn" onclick="removeFromWishlist('${item.id}')">🗑️</button>
            </div>
        </div>
    `).join('');
}

function moveToCart(productId) {
    const item = wishlist.find(w => w.id === productId);
    if (item) {
        addToCart(item.id, item.name, item.price, item.image, item.category);
        removeFromWishlist(productId);
        showNotification('🎉 تم نقل المنتج إلى السلة', '#4CAF50');
    }
}

// ========== إنشاء شريط علوي مع أيقونات السلة والمفضلات ==========
function addHeaderIcons() {
    const header = document.querySelector('.main-header');
    if (!header) return;
    
    const iconsDiv = document.createElement('div');
    iconsDiv.className = 'header-icons';
    iconsDiv.style.cssText = `
        display: flex;
        gap: 20px;
        align-items: center;
        margin-right: auto;
    `;
    
    iconsDiv.innerHTML = `
        <div class="icon-btn wishlist-icon-btn" onclick="openWishlistSidebar()">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <span class="wishlist-count" style="display: none;">0</span>
        </div>
        <div class="icon-btn cart-icon-btn" onclick="openCartSidebar()">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span class="cart-count" style="display: none;">0</span>
        </div>
        <div class="icon-btn theme-toggle" id="theme-toggle">
            <svg class="sun-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
            <svg class="moon-icon" style="display:none;" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
        </div>
    `;
    
    // إضافة الأيقونات قبل القائمة أو بعدها حسب تنسيق الهيدر
    const menuIcon = header.querySelector('.menu-icon');
    if (menuIcon) {
        header.insertBefore(iconsDiv, menuIcon.nextSibling);
    } else {
        header.appendChild(iconsDiv);
    }
    
    updateCartCount();
    updateWishlistCount();
}

// ========== الوضع الليلي ==========
function initDarkMode() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    const isDark = localStorage.getItem('darkMode') === 'true';
    
    if (isDark) {
        document.body.classList.add('dark-mode');
        const sunIcon = themeToggle.querySelector('.sun-icon');
        const moonIcon = themeToggle.querySelector('.moon-icon');
        if (sunIcon) sunIcon.style.display = 'none';
        if (moonIcon) moonIcon.style.display = 'block';
    }
    
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDarkNow = document.body.classList.contains('dark-mode');
        localStorage.setItem('darkMode', isDarkNow);
        
        const sunIcon = themeToggle.querySelector('.sun-icon');
        const moonIcon = themeToggle.querySelector('.moon-icon');
        
        if (isDarkNow) {
            if (sunIcon) sunIcon.style.display = 'none';
            if (moonIcon) moonIcon.style.display = 'block';
            showNotification('🌙 تم تفعيل الوضع الليلي', '#7c4dff');
        } else {
            if (sunIcon) sunIcon.style.display = 'block';
            if (moonIcon) moonIcon.style.display = 'none';
            showNotification('☀️ تم تفعيل الوضع النهاري', '#ff9800');
        }
    });
}

// ========== تحديث أزرار المنتجات ==========
function initProductButtons() {
    // إضافة حدث لجميع أزرار إضافة للسلة
    document.querySelectorAll('.add-to-cart').forEach((btn, index) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productCard = btn.closest('.product-card');
            if (productCard) {
                const productId = `product_${Date.now()}_${index}_${Math.random()}`;
                const productName = productCard.querySelector('.product-title')?.innerText || 'منتج';
                const productPrice = productCard.querySelector('.product-price')?.innerText.replace('ر.س', '').trim() || '0';
                const productImg = productCard.querySelector('.product-image img')?.src || '';
                const productCategory = productCard.querySelector('.product-category')?.innerText || '';
                
                addToCart(productId, productName, productPrice, productImg, productCategory);
            }
        });
    });
    
    // إضافة حدث لأزرار القلب (المفضلات)
    document.querySelectorAll('.product-actions button').forEach((btn, index) => {
        const productCard = btn.closest('.product-card');
        if (productCard) {
            const productId = `wish_${Date.now()}_${index}_${Math.random()}`;
            btn.setAttribute('data-id', productId);
            btn.classList.add('heart-btn');
            
            // التحقق إذا كان المنتج موجود مسبقاً في المفضلات
            const productName = productCard.querySelector('.product-title')?.innerText || '';
            if (isInWishlistByTitle(productName)) {
                btn.classList.add('active');
                btn.querySelector('svg')?.setAttribute('fill', '#f06292');
            }
            
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const productName = productCard.querySelector('.product-title')?.innerText || '';
                const productPrice = productCard.querySelector('.product-price')?.innerText.replace('ر.س', '').trim() || '0';
                const productImg = productCard.querySelector('.product-image img')?.src || '';
                const productCategory = productCard.querySelector('.product-category')?.innerText || '';
                
                if (btn.classList.contains('active')) {
                    removeFromWishlistByTitle(productName);
                    btn.classList.remove('active');
                    btn.querySelector('svg')?.setAttribute('fill', 'none');
                } else {
                    addToWishlist(productId, productName, productPrice, productImg, productCategory);
                    btn.classList.add('active');
                    btn.querySelector('svg')?.setAttribute('fill', '#f06292');
                }
            });
        }
    });
}

function isInWishlistByTitle(title) {
    return wishlist.some(item => item.name === title);
}

function removeFromWishlistByTitle(title) {
    const item = wishlist.find(w => w.name === title);
    if (item) {
        removeFromWishlist(item.id);
    }
}

// ========== تهيئة الموقع ==========
document.addEventListener('DOMContentLoaded', () => {
    // إضافة الهيدر أيقونات
    addHeaderIcons();
    
    // إنشاء السلايدرز
    createCartSidebar();
    createWishlistSidebar();
    
    // تهيئة الوضع الليلي
    initDarkMode();
    
    // تهيئة أزرار المنتجات
    setTimeout(initProductButtons, 100);
    
    // تحديث العدادات
    updateCartCount();
    updateWishlistCount();
});

// إضافة CSS للأنميشن
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100px); opacity: 0; }
    }
    
    .cart-sidebar, .wishlist-sidebar {
        position: fixed;
        top: 0;
        left: -400px;
        width: 400px;
        height: 100%;
        background: white;
        z-index: 1002;
        transition: 0.3s ease;
        box-shadow: -5px 0 30px rgba(0,0,0,0.1);
        display: flex;
        flex-direction: column;
    }
    
    .cart-sidebar.active, .wishlist-sidebar.active {
        left: 0;
    }
    
    .cart-overlay, .wishlist-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        z-index: 1001;
        display: none;
    }
    
    .cart-overlay.active, .wishlist-overlay.active {
        display: block;
    }
    
    .cart-header, .wishlist-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 2px solid #f0c0d0;
        background: linear-gradient(135deg, #f06292, #f04c83);
        color: white;
    }
    
    .cart-header h3, .wishlist-header h3 {
        margin: 0;
    }
    
    .close-cart, .close-wishlist {
        background: none;
        border: none;
        font-size: 28px;
        cursor: pointer;
        color: white;
    }
    
    .cart-items, .wishlist-items {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
    }
    
    .cart-item, .wishlist-item {
        display: flex;
        gap: 15px;
        padding: 15px;
        border-bottom: 1px solid #eee;
        position: relative;
    }
    
    .cart-item img, .wishlist-item img {
        width: 80px;
        height: 80px;
        object-fit: cover;
        border-radius: 10px;
    }
    
    .cart-item-details, .wishlist-item-details {
        flex: 1;
    }
    
    .cart-item-details h4, .wishlist-item-details h4 {
        font-size: 14px;
        margin-bottom: 5px;
    }
    
    .cart-item-price, .wishlist-item-price {
        color: #f06292;
        font-weight: bold;
    }
    
    .cart-item-quantity {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 10px;
    }
    
    .cart-item-quantity button {
        width: 25px;
        height: 25px;
        border-radius: 50%;
        border: 1px solid #ddd;
        background: white;
        cursor: pointer;
    }
    
    .cart-remove-btn, .wishlist-remove-btn {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        color: #999;
    }
    
    .cart-footer {
        padding: 20px;
        border-top: 2px solid #eee;
    }
    
    .cart-total {
        display: flex;
        justify-content: space-between;
        font-size: 18px;
        font-weight: bold;
        margin-bottom: 15px;
    }
    
    .checkout-btn {
        width: 100%;
        padding: 15px;
        background: linear-gradient(135deg, #f06292, #f04c83);
        color: white;
        border: none;
        border-radius: 10px;
        font-weight: bold;
        cursor: pointer;
    }
    
    .empty-cart, .empty-wishlist {
        text-align: center;
        padding: 50px 20px;
    }
    
    .empty-cart span, .empty-wishlist span {
        font-size: 64px;
        display: block;
        margin-bottom: 20px;
    }
    
    .icon-btn {
        position: relative;
        cursor: pointer;
        padding: 8px;
        border-radius: 50%;
        transition: 0.3s;
    }
    
    .icon-btn:hover {
        background: rgba(240, 98, 146, 0.1);
    }
    
    .cart-count, .wishlist-count {
        position: absolute;
        top: -5px;
        right: -5px;
        background: #f04c83;
        color: white;
        font-size: 11px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .wishlist-move-to-cart {
        background: #4CAF50;
        color: white;
        border: none;
        width: 35px;
        height: 35px;
        border-radius: 50%;
        cursor: pointer;
        margin-right: 5px;
    }
    
    .wishlist-item-actions {
        display: flex;
        gap: 5px;
        align-items: center;
    }
    
    /* الوضع الليلي */
    body.dark-mode {
        background-color: #1a1a2e;
    }
    
    body.dark-mode .products-grid {
        background-color: #1a1a2e;
    }
    
    body.dark-mode .product-card {
        background: #16213e;
        border-color: #0f3460;
    }
    
    body.dark-mode .product-title,
    body.dark-mode .product-price {
        color: #e94560;
    }
    
    body.dark-mode .product-info {
        background-color: #0f3460;
    }
    
    body.dark-mode .cart-sidebar,
    body.dark-mode .wishlist-sidebar {
        background: #16213e;
    }
    
    body.dark-mode .cart-item,
    body.dark-mode .wishlist-item {
        border-bottom-color: #0f3460;
    }
    
    body.dark-mode .cart-item-details h4,
    body.dark-mode .wishlist-item-details h4 {
        color: #fff;
    }
    
    .heart-btn.active svg {
        fill: #f06292;
    }
`;

document.head.appendChild(style);
