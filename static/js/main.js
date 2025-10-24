// all.js - Complete JavaScript file with proper error handling

// ===== STATE MANAGEMENT =====
let state = {
    isMobileMenuOpen: false,
    isCartOpen: false,
    isUserDropdownOpen: false,
    openDropdowns: {},
    openMobileAccordions: {}
};

// ===== DOM CONTENT LOADED =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Initialize all components
    initializeMobileMenu();
    initializeDesktopDropdowns();
    initializeHeroCarousel();
    initializeCategoryCarousel();
    initializeContactForm();
    initializeScrollEffects();
    initializeObserver();
    initializeClientsCarousel();
    initializeCart();
    initializeUserDropdown();
    lazyLoadImages();
    
    console.log('All components initialized');
});

// ===== MOBILE NAVIGATION =====

// Mobile menu toggle function
function toggleMobileMenu() {
    state.isMobileMenuOpen = !state.isMobileMenuOpen;
    const mobileMenu = document.getElementById('mobileMenu');
    const menuIcon = document.getElementById('menuIcon');
    const closeIcon = document.getElementById('closeIcon');
    
    if (mobileMenu && menuIcon && closeIcon) {
        if (state.isMobileMenuOpen) {
            mobileMenu.classList.remove('hidden');
            menuIcon.classList.add('hidden');
            closeIcon.classList.remove('hidden');
        } else {
            mobileMenu.classList.add('hidden');
            menuIcon.classList.remove('hidden');
            closeIcon.classList.add('hidden');
        }
    }
}

// Mobile accordion toggle function
function toggleMobileAccordion(key) {
    state.openMobileAccordions[key] = !state.openMobileAccordions[key];
    const content = document.getElementById('mobile' + key.charAt(0).toUpperCase() + key.slice(1) + 'Content');
    const chevron = document.getElementById('mobile' + key.charAt(0).toUpperCase() + key.slice(1) + 'Chevron');
    
    if (content && chevron) {
        if (state.openMobileAccordions[key]) {
            content.classList.remove('hidden');
            chevron.style.transform = 'rotate(180deg)';
            chevron.style.transition = 'transform 0.3s ease';
        } else {
            content.classList.add('hidden');
            chevron.style.transform = 'rotate(0deg)';
        }
    }
}

// Initialize mobile menu
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');
    const closeIcon = document.getElementById('close-icon');

    if (mobileMenuBtn && mobileMenu && menuIcon && closeIcon) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('show');
            menuIcon.classList.toggle('hidden');
            closeIcon.classList.toggle('hidden');
        });
    }
}

// ===== DESKTOP NAVIGATION =====

// Desktop dropdown toggle
function toggleDropdown(key) {
    Object.keys(state.openDropdowns).forEach(dropdownKey => {
        if (dropdownKey !== key) {
            state.openDropdowns[dropdownKey] = false;
            const dropdown = document.getElementById(dropdownKey + 'Dropdown');
            const chevron = document.getElementById(dropdownKey + 'Chevron');
            if (dropdown) dropdown.classList.remove('show');
            if (chevron) chevron.classList.remove('rotated');
        }
    });

    state.openDropdowns[key] = !state.openDropdowns[key];
    const dropdown = document.getElementById(key + 'Dropdown');
    const chevron = document.getElementById(key + 'Chevron');
    
    if (dropdown && chevron) {
        if (state.openDropdowns[key]) {
            dropdown.classList.add('show');
            chevron.classList.add('rotated');
        } else {
            dropdown.classList.remove('show');
            chevron.classList.remove('rotated');
        }
    }
}

// Initialize desktop dropdowns
function initializeDesktopDropdowns() {
    const dropdownButtons = document.querySelectorAll('.nav-dropdown');
    let activeDropdown = null;

    dropdownButtons.forEach(button => {
        const dropdownName = button.getAttribute('data-dropdown');
        const dropdown = document.getElementById(dropdownName + '-dropdown');

        if (dropdown) {
            button.addEventListener('mouseenter', function() {
                if (activeDropdown && activeDropdown !== dropdown) {
                    activeDropdown.classList.remove('show');
                }
                dropdown.classList.add('show');
                activeDropdown = dropdown;
            });

            button.addEventListener('mouseleave', function() {
                setTimeout(() => {
                    if (!dropdown.matches(':hover') && !button.matches(':hover')) {
                        dropdown.classList.remove('show');
                        activeDropdown = null;
                    }
                }, 100);
            });

            dropdown.addEventListener('mouseenter', function() {
                dropdown.classList.add('show');
            });

            dropdown.addEventListener('mouseleave', function() {
                dropdown.classList.remove('show');
                activeDropdown = null;
            });
        }
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (activeDropdown && !e.target.closest('.relative')) {
            activeDropdown.classList.remove('show');
            activeDropdown = null;
        }
    });
}

// ===== USER DROPDOWN =====

// User dropdown toggle
function toggleUserDropdown() {
    state.isUserDropdownOpen = !state.isUserDropdownOpen;
    const dropdown = document.getElementById('userDropdown');
    
    if (dropdown) {
        if (state.isUserDropdownOpen) {
            dropdown.classList.add('show');
        } else {
            dropdown.classList.remove('show');
        }
    }
}

// Initialize user dropdown
function initializeUserDropdown() {
    const userBtn = document.getElementById('userDropdownButton');
    const dropdown = document.getElementById('userDropdownMenu');

    if (userBtn && dropdown) {
        userBtn.addEventListener('click', () => {
            dropdown.classList.toggle('hidden');
        });

        window.addEventListener('click', (e) => {
            if (!userBtn.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.add('hidden');
            }
        });
    }
}

// ===== CLICK OUTSIDE HANDLER =====

// Close dropdowns when clicking outside
document.addEventListener('click', function(event) {
    const navLinks = document.getElementById('navLinks');
    const userDropdown = document.getElementById('userDropdown');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuBtn = event.target.closest('button[onclick*="toggleMobileMenu"]');
    
    if (navLinks && !navLinks.contains(event.target)) {
        Object.keys(state.openDropdowns).forEach(key => {
            state.openDropdowns[key] = false;
            const dropdown = document.getElementById(key + 'Dropdown');
            const chevron = document.getElementById(key + 'Chevron');
            if (dropdown) dropdown.classList.remove('show');
            if (chevron) chevron.classList.remove('rotated');
        });
    }

    if (userDropdown && !userDropdown.contains(event.target) && !event.target.closest('.user-dropdown')) {
        state.isUserDropdownOpen = false;
        userDropdown.classList.remove('show');
    }

    if (mobileMenu && !mobileMenu.contains(event.target) && !mobileMenuBtn && state.isMobileMenuOpen) {
        const accordionButton = event.target.closest('button[onclick*="toggleMobileAccordion"]');
        if (!accordionButton) {
            // Don't close if clicking accordion buttons
        }
    }
});

// Prevent dropdown from closing when clicking inside
document.querySelectorAll('.large-dropdown, .small-dropdown').forEach(dropdown => {
    dropdown.addEventListener('click', function(event) {
        event.stopPropagation();
    });
});

// ===== HERO CAROUSEL =====

function initializeHeroCarousel() {
    const slides = document.querySelectorAll('.hero-slide');
    const indicators = document.querySelectorAll('.hero-indicator');
    
    if (slides.length === 0 || indicators.length === 0) return;

    let currentHeroSlide = 0;
    const heroSlides = slides.length;

    function updateHeroSlide() {
        slides.forEach((slide, index) => {
            if (index === currentHeroSlide) {
                slide.style.opacity = '1';
            } else {
                slide.style.opacity = '0';
            }
        });

        indicators.forEach((indicator, index) => {
            if (index === currentHeroSlide) {
                indicator.classList.remove('bg-opacity-50');
                indicator.classList.add('active');
            } else {
                indicator.classList.add('bg-opacity-50');
                indicator.classList.remove('active');
            }
        });
    }

    function nextHeroSlide() {
        currentHeroSlide = (currentHeroSlide + 1) % heroSlides;
        updateHeroSlide();
    }

    setInterval(nextHeroSlide, 5000);

    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', function() {
            currentHeroSlide = index;
            updateHeroSlide();
        });
    });

    updateHeroSlide();
}

// ===== CATEGORY CAROUSEL =====

function initializeCategoryCarousel() {
    const carousel = document.getElementById('category-carousel');
    const nextBtn = document.getElementById('category-next');
    const prevBtn = document.getElementById('category-prev');

    if (!carousel) return;

    let currentCategorySlide = 0;
    const categorySlides = 7;
    const maxCategorySlide = Math.max(0, categorySlides - 5);

    function updateCategoryCarousel() {
        const translateX = currentCategorySlide * 20;
        carousel.style.transform = `translateX(-${translateX}%)`;
    }

    function nextCategorySlide() {
        if (currentCategorySlide < maxCategorySlide) {
            currentCategorySlide++;
            updateCategoryCarousel();
        }
    }

    function prevCategorySlide() {
        if (currentCategorySlide > 0) {
            currentCategorySlide--;
            updateCategoryCarousel();
        }
    }

    setInterval(function() {
        currentCategorySlide = (currentCategorySlide + 1) % (maxCategorySlide + 1);
        updateCategoryCarousel();
    }, 3000);

    if (nextBtn) nextBtn.addEventListener('click', nextCategorySlide);
    if (prevBtn) prevBtn.addEventListener('click', prevCategorySlide);

    updateCategoryCarousel();
}

// ===== CLIENTS CAROUSEL =====

function initializeClientsCarousel() {
    const carousel = document.querySelector('.clients-carousel');
    
    if (carousel) {
        let offset = 0;
        const speed = 2;
        const resetAt = carousel.scrollWidth / 2;

        function animateClientsCarousel() {
            offset += speed;
            if (offset >= resetAt) {
                offset = 0;
            }
            carousel.style.transform = `translateX(-${offset}px)`;
            requestAnimationFrame(animateClientsCarousel);
        }

        animateClientsCarousel();
    }
}

// ===== CONTACT FORM =====

function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);
            
            alert('Thank you for your message! We will get back to you soon.');
            
            contactForm.reset();
        });
    }
}

// ===== SCROLL EFFECTS =====

function initializeScrollEffects() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    const navbar = document.querySelector('nav');
    if (navbar) {
        let lastScrollTop = 0;

        window.addEventListener('scroll', function() {
            let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
            
            lastScrollTop = scrollTop;
        });
    }
}

// ===== INTERSECTION OBSERVER =====

function initializeObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });
}

// ===== CART FUNCTIONALITY =====

let cartOpen = false;

function initializeCart() {
    loadInitialCartData();

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && cartOpen) {
            closeCart();
        }
    });
}

function toggleCart() {
    if (cartOpen) {
        closeCart();
    } else {
        openCart();
    }
}

function openCart() {
    const cartOverlay = document.getElementById('cartOverlay');
    const cartBackdrop = document.getElementById('cartBackdrop');
    
    if (cartOverlay && cartBackdrop) {
        cartOpen = true;
        cartOverlay.classList.add('show');
        cartBackdrop.classList.add('show');
        loadCartItems();
    }
}

function closeCart() {
    const cartOverlay = document.getElementById('cartOverlay');
    const cartBackdrop = document.getElementById('cartBackdrop');
    
    if (cartOverlay && cartBackdrop) {
        cartOpen = false;
        cartOverlay.classList.remove('show');
        cartBackdrop.classList.remove('show');
    }
}

function increaseQuantity() {
    const quantityInput = document.getElementById('quantity');
    if (quantityInput) {
        quantityInput.value = parseInt(quantityInput.value) + 1;
    }
}

function decreaseQuantity() {
    const quantityInput = document.getElementById('quantity');
    if (quantityInput && parseInt(quantityInput.value) > 1) {
        quantityInput.value = parseInt(quantityInput.value) - 1;
    }
}

function addToCart() {
    const quantityInput = document.getElementById('quantity');
    if (!quantityInput) return;

    const quantity = quantityInput.value;
    const tileId = getTileIdFromPage();
    
    if (!tileId) {
        showMessage('Error: Tile ID not found', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('quantity', quantity);
    
    const csrfToken = getCsrfToken();
    if (csrfToken) {
        formData.append('csrfmiddlewaretoken', csrfToken);
    }

    fetch(`/cart/add/${tileId}/`, {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            updateCartCount(data.cart_count);
            showMessage(data.message, 'success');
        } else {
            showMessage('Error adding item to cart', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showMessage('Error adding item to cart', 'error');
    });
}

function loadCartItems() {
    const container = document.getElementById('cart-items-container');
    if (!container) {
        console.error('Cart items container not found');
        return;
    }

    fetch('/cart/data/')
    .then(response => response.json())
    .then(data => {
        container.innerHTML = '';

        if (data.cart_items.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">Your cart is empty</p>';
        } else {
            data.cart_items.forEach(item => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'border border-gray-200 p-3 mb-3';
                itemDiv.innerHTML = `
                    <div class="flex items-start space-x-3">
                        ${item.tile_image ? `<img src="${item.tile_image}" alt="${item.tile_name}" class="w-16 h-16 object-cover">` : '<div class="w-16 h-16 bg-gray-200 flex items-center justify-center"><i data-lucide="image" class="w-6 h-6 text-gray-400"></i></div>'}
                        <div class="flex-1">
                            <h4 class="font-medium text-sm">${item.tile_name}</h4>
                            <div class="flex items-center space-x-2 mt-2">
                                <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})" class="w-6 h-6 border border-gray-300 flex items-center justify-center text-xs hover:bg-gray-100">-</button>
                                <span class="text-sm">${item.quantity}</span>
                                <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})" class="w-6 h-6 border border-gray-300 flex items-center justify-center text-xs hover:bg-gray-100">+</button>
                                <button onclick="removeFromCart(${item.id})" class="ml-2 text-red-500 hover:text-red-700">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                container.appendChild(itemDiv);
            });
        }

        const cartTotal = document.getElementById('cart-total');
        if (cartTotal) {
            cartTotal.textContent = `₹${data.cart_total.toFixed(2)}`;
        }
        
        updateCartCount(data.cart_count);
        
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    })
    .catch(error => {
        console.error('Error loading cart:', error);
        container.innerHTML = '<p class="text-red-500 text-center py-4">Error loading cart items</p>';
    });
}

function updateCartQuantity(itemId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(itemId);
        return;
    }

    const formData = new FormData();
    formData.append('quantity', newQuantity);
    
    const csrfToken = getCsrfToken();
    if (csrfToken) {
        formData.append('csrfmiddlewaretoken', csrfToken);
    }

    fetch(`/cart/update/${itemId}/`, {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadCartItems();
            showMessage(data.message, 'success');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showMessage('Error updating cart', 'error');
    });
}

function removeFromCart(itemId) {
    const formData = new FormData();
    
    const csrfToken = getCsrfToken();
    if (csrfToken) {
        formData.append('csrfmiddlewaretoken', csrfToken);
    }

    fetch(`/cart/remove/${itemId}/`, {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadCartItems();
            showMessage(data.message, 'success');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showMessage('Error removing item', 'error');
    });
}

function updateCartCount(count) {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        if (count > 0) {
            cartCount.textContent = count;
            cartCount.style.display = 'flex';
        } else {
            cartCount.style.display = 'none';
        }
    }
}

function showMessage(message, type) {
    const toast = document.createElement('div');
    toast.className = `fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function loadInitialCartData() {
    fetch('/cart/data/')
    .then(response => response.json())
    .then(data => {
        updateCartCount(data.cart_count);
    })
    .catch(error => {
        console.error('Error loading initial cart data:', error);
    });
}

// ===== HELPER FUNCTIONS =====

function getCsrfToken() {
    const csrfCookie = document.cookie.split(';').find(cookie => cookie.trim().startsWith('csrftoken='));
    if (csrfCookie) {
        return csrfCookie.split('=')[1];
    }
    
    const csrfMeta = document.querySelector('meta[name="csrf-token"]');
    if (csrfMeta) {
        return csrfMeta.getAttribute('content');
    }
    
    const csrfInput = document.querySelector('input[name="csrfmiddlewaretoken"]');
    if (csrfInput) {
        return csrfInput.value;
    }
    
    return null;
}

function getTileIdFromPage() {
    const tileElement = document.querySelector('[data-tile-id]');
    if (tileElement) {
        return tileElement.getAttribute('data-tile-id');
    }
    
    const urlParts = window.location.pathname.split('/');
    const tileIndex = urlParts.indexOf('tile');
    if (tileIndex !== -1 && urlParts[tileIndex + 1]) {
        return urlParts[tileIndex + 1];
    }
    
    return null;
}

// ===== GENERAL CAROUSEL =====

let slideIndex = 1;
showSlide(slideIndex);

setInterval(function () {
    slideIndex++;
    if (slideIndex > 3) {
        slideIndex = 1;
    }
    showSlide(slideIndex);
}, 5000);

function changeSlide(n) {
    slideIndex += n;
    if (slideIndex > 3) {
        slideIndex = 1;
    }
    if (slideIndex < 1) {
        slideIndex = 3;
    }
    showSlide(slideIndex);
}

function currentSlide(n) {
    slideIndex = n;
    showSlide(slideIndex);
}

function showSlide(n) {
    let slides = document.querySelectorAll('.carousel-slide');
    let dots = document.querySelectorAll('.dot');

    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    if (slides[n - 1]) {
        slides[n - 1].classList.add('active');
    }
    if (dots[n - 1]) {
        dots[n - 1].classList.add('active');
    }
}

// ===== SCROLL ANIMATIONS =====

function animateOnScroll() {
    const tileBoxes = document.querySelectorAll('.tile-box');
    const windowHeight = window.innerHeight;

    tileBoxes.forEach(box => {
        const boxTop = box.getBoundingClientRect().top;

        if (boxTop < windowHeight * 0.8) {
            box.style.opacity = '1';
            box.style.transform = 'translateY(0)';
        }
    });
}

document.addEventListener('DOMContentLoaded', function () {
    const tileBoxes = document.querySelectorAll('.tile-box');

    tileBoxes.forEach(box => {
        box.style.opacity = '0';
        box.style.transform = 'translateY(20px)';
        box.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });

    animateOnScroll();
    window.addEventListener('scroll', animateOnScroll);
});

// ===== LAZY LOADING =====

function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// ===== CAROUSEL OPTIMIZATION =====

let isCarouselTransitioning = false;

function optimizedChangeSlide(n) {
    if (isCarouselTransitioning) return;

    isCarouselTransitioning = true;
    changeSlide(n);

    setTimeout(() => {
        isCarouselTransitioning = false;
    }, 500);
}

const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');

if (prevBtn) {
    prevBtn.onclick = () => optimizedChangeSlide(-1);
}
if (nextBtn) {
    nextBtn.onclick = () => optimizedChangeSlide(1);
}

// ===== TOUCH/SWIPE SUPPORT =====

let startX, startY, endX, endY;
const carouselContainer = document.querySelector('.carousel-container');

if (carouselContainer) {
    carouselContainer.addEventListener('touchstart', function (e) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    });

    carouselContainer.addEventListener('touchend', function (e) {
        endX = e.changedTouches[0].clientX;
        endY = e.changedTouches[0].clientY;

        const deltaX = startX - endX;
        const deltaY = startY - endY;

        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
            if (deltaX > 0) {
                optimizedChangeSlide(1);
            } else {
                optimizedChangeSlide(-1);
            }
        }
    });
}

// ===== KEYBOARD NAVIGATION =====

document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
        optimizedChangeSlide(-1);
    } else if (e.key === 'ArrowRight') {
        optimizedChangeSlide(1);
    }
});

// ===== ANIMATED NUMBER COUNTER =====

document.addEventListener("DOMContentLoaded", function () {
    const counters = document.querySelectorAll(".count");
    let animated = false;

    const animateNumbers = () => {
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute("data-count"));
            let current = 0;
            const speed = 90;
            const increment = Math.ceil(target / speed);

            const update = () => {
                current += increment;
                if (current >= target) {
                    counter.textContent = target + "+";
                } else {
                    counter.textContent = current + "+";
                    requestAnimationFrame(update);
                }
            };

            update();
        });
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animateNumbers();
                animated = true;
            }
        });
    }, {
        threshold: 0.5
    });

    counters.forEach(counter => observer.observe(counter));
});

// ===== PRODUCT DETAIL CAROUSEL MODULE =====

const ProductCarousel = (function() {
    let pdCurrentSlide = 0;
    let pdAutoAdvanceInterval = null;
    let pdTouchStartX = 0;
    let pdTouchEndX = 0;
    
    let pdCarouselTrack = null;
    let pdSlides = null;
    let pdThumbnails = null;
    let pdTotalSlides = 0;
    let pdCarouselContainer = null;
    let pdIndicatorContainer = null;
    let pdLightbox = null;
    let pdLightboxImg = null;
    let pdLightboxClose = null;

    function pdInitCarousel() {
        pdCarouselTrack = document.querySelector('.carousel-track');
        pdSlides = document.querySelectorAll('.carousel-slide');
        pdThumbnails = document.querySelectorAll('.thumbnail-item');
        pdCarouselContainer = document.querySelector('.carousel-container');
        pdIndicatorContainer = document.querySelector('.carousel-container .absolute.bottom-4');
        
        if (!pdCarouselTrack || !pdSlides.length) {
            console.warn('Carousel elements not found');
            return;
        }
        
        pdTotalSlides = pdSlides.length;
        
        pdUpdateSlidePosition();
        pdUpdateThumbnails();
        pdCreateIndicators();
        pdSetupEventListeners();
        pdStartAutoAdvance();
        pdCreateLightbox();
    }

    function pdCreateLightbox() {
        pdLightbox = document.createElement('div');
        pdLightbox.id = 'pdImageLightbox';
        pdLightbox.className = 'fixed inset-0 bg-black bg-opacity-95 z-[9999] hidden items-center justify-center';
        pdLightbox.style.backdropFilter = 'blur(10px)';
        
        const lightboxContent = document.createElement('div');
        lightboxContent.className = 'relative w-full h-full flex items-center justify-center p-4';
        
        pdLightboxClose = document.createElement('button');
        pdLightboxClose.className = 'absolute top-4 right-4 z-10 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white';
        pdLightboxClose.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
        pdLightboxClose.onclick = pdCloseLightbox;
        
        const prevBtn = document.createElement('button');
        prevBtn.className = 'absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-4 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white z-10';
        prevBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>';
        prevBtn.onclick = (e) => {
            e.stopPropagation();
            pdPreviousSlide();
            pdUpdateLightboxImage();
        };
        
        const nextBtn = document.createElement('button');
        nextBtn.className = 'absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-4 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white z-10';
        nextBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';
        nextBtn.onclick = (e) => {
            e.stopPropagation();
            pdNextSlide();
            pdUpdateLightboxImage();
        };
        
        const imgContainer = document.createElement('div');
        imgContainer.className = 'relative max-w-7xl max-h-full flex items-center justify-center';
        
        pdLightboxImg = document.createElement('img');
        pdLightboxImg.className = 'max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl';
        pdLightboxImg.style.animation = 'pdFadeIn 0.3s ease-out';
        
        const counter = document.createElement('div');
        counter.id = 'pdLightboxCounter';
        counter.className = 'absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-20 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm';
        
        imgContainer.appendChild(pdLightboxImg);
        lightboxContent.appendChild(pdLightboxClose);
        lightboxContent.appendChild(prevBtn);
        lightboxContent.appendChild(nextBtn);
        lightboxContent.appendChild(imgContainer);
        lightboxContent.appendChild(counter);
        pdLightbox.appendChild(lightboxContent);
        
        pdLightbox.onclick = (e) => {
            if (e.target === pdLightbox || e.target === lightboxContent) {
                pdCloseLightbox();
            }
        };
        
        document.body.appendChild(pdLightbox);
        
        if (!document.getElementById('pdLightboxStyles')) {
            const style = document.createElement('style');
            style.id = 'pdLightboxStyles';
            style.textContent = `
                @keyframes pdFadeIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                #pdImageLightbox.show {
                    display: flex !important;
                    animation: pdFadeIn 0.3s ease-out;
                }
            `;
            document.head.appendChild(style);
        }
    }

    function pdOpenLightbox() {
        if (!pdLightbox) return;
        
        pdUpdateLightboxImage();
        pdLightbox.classList.add('show');
        pdLightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        pdStopAutoAdvance();
    }

    function pdCloseLightbox() {
        if (!pdLightbox) return;
        
        pdLightbox.classList.remove('show');
        pdLightbox.classList.add('hidden');
        document.body.style.overflow = '';
        
        pdStartAutoAdvance();
    }

    function pdUpdateLightboxImage() {
        if (!pdLightboxImg || !pdSlides[pdCurrentSlide]) return;
        
        const currentImg = pdSlides[pdCurrentSlide].querySelector('img');
        if (currentImg) {
            pdLightboxImg.src = currentImg.src;
            pdLightboxImg.alt = currentImg.alt;
            
            const counter = document.getElementById('pdLightboxCounter');
            if (counter) {
                counter.textContent = `${pdCurrentSlide + 1} / ${pdTotalSlides}`;
            }
        }
    }

    function pdGoToSlide(index) {
        if (index < 0 || index >= pdTotalSlides) return;
        pdCurrentSlide = index;
        pdUpdateSlidePosition();
        pdUpdateThumbnails();
        pdUpdateIndicators();
    }

    function pdPreviousSlide() {
        pdCurrentSlide = (pdCurrentSlide - 1 + pdTotalSlides) % pdTotalSlides;
        pdUpdateSlidePosition();
        pdUpdateThumbnails();
        pdUpdateIndicators();
    }

    function pdNextSlide() {
        pdCurrentSlide = (pdCurrentSlide + 1) % pdTotalSlides;
        pdUpdateSlidePosition();
        pdUpdateThumbnails();
        pdUpdateIndicators();
    }

    function pdUpdateSlidePosition() {
        if (!pdCarouselTrack) return;
        const offset = -pdCurrentSlide * 100;
        pdCarouselTrack.style.transform = `translateX(${offset}%)`;
    }

    function pdUpdateThumbnails() {
        if (!pdThumbnails) return;
        pdThumbnails.forEach((thumbnail, index) => {
            if (index === pdCurrentSlide) {
                thumbnail.classList.remove('border-transparent');
                thumbnail.classList.add('border-blue-500');
            } else {
                thumbnail.classList.remove('border-blue-500');
                thumbnail.classList.add('border-transparent');
            }
        });
    }

    function pdCreateIndicators() {
        if (!pdIndicatorContainer) return;
        pdIndicatorContainer.innerHTML = '';
        
        for (let i = 0; i < pdTotalSlides; i++) {
            const indicator = document.createElement('button');
            indicator.className = `w-2 h-2 rounded-full transition-all duration-300 ${i === 0 ? 'bg-white w-6' : 'bg-white bg-opacity-50'}`;
            indicator.onclick = () => pdGoToSlide(i);
            indicator.setAttribute('aria-label', `Go to slide ${i + 1}`);
            pdIndicatorContainer.appendChild(indicator);
        }
    }

    function pdUpdateIndicators() {
        if (!pdIndicatorContainer) return;
        const indicators = pdIndicatorContainer.querySelectorAll('button');
        indicators.forEach((indicator, index) => {
            if (index === pdCurrentSlide) {
                indicator.classList.remove('bg-opacity-50', 'w-2');
                indicator.classList.add('w-6');
            } else {
                indicator.classList.add('bg-opacity-50', 'w-2');
                indicator.classList.remove('w-6');
            }
        });
    }

    function pdHandleSwipe() {
        if (pdTouchEndX < pdTouchStartX - 50) pdNextSlide();
        if (pdTouchEndX > pdTouchStartX + 50) pdPreviousSlide();
    }

    function pdStartAutoAdvance() {
        pdStopAutoAdvance();
        pdAutoAdvanceInterval = setInterval(() => {
            pdNextSlide();
        }, 5000);
    }

    function pdStopAutoAdvance() {
        if (pdAutoAdvanceInterval) {
            clearInterval(pdAutoAdvanceInterval);
            pdAutoAdvanceInterval = null;
        }
    }

    function pdSetupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (!pdLightbox || pdLightbox.classList.contains('hidden')) {
                if (e.key === 'ArrowLeft') pdPreviousSlide();
                if (e.key === 'ArrowRight') pdNextSlide();
            } else {
                if (e.key === 'ArrowLeft') {
                    pdPreviousSlide();
                    pdUpdateLightboxImage();
                }
                if (e.key === 'ArrowRight') {
                    pdNextSlide();
                    pdUpdateLightboxImage();
                }
                if (e.key === 'Escape') pdCloseLightbox();
            }
        });

        if (pdCarouselContainer) {
            pdCarouselContainer.addEventListener('mouseenter', pdStopAutoAdvance);
            pdCarouselContainer.addEventListener('mouseleave', () => {
                if (!pdLightbox || pdLightbox.classList.contains('hidden')) {
                    pdStartAutoAdvance();
                }
            });

            pdCarouselContainer.addEventListener('touchstart', (e) => {
                pdTouchStartX = e.changedTouches[0].screenX;
            });

            pdCarouselContainer.addEventListener('touchend', (e) => {
                pdTouchEndX = e.changedTouches[0].screenX;
                pdHandleSwipe();
            });
        }

        if (pdSlides) {
            pdSlides.forEach((slide, index) => {
                slide.style.cursor = 'pointer';
                slide.addEventListener('click', (e) => {
                    if (!e.target.closest('.carousel-button')) {
                        pdOpenLightbox();
                    }
                });
            });
        }
    }

    return {
        init: pdInitCarousel,
        goToSlide: pdGoToSlide,
        next: pdNextSlide,
        previous: pdPreviousSlide,
        openLightbox: pdOpenLightbox,
        closeLightbox: pdCloseLightbox
    };
})();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ProductCarousel.init);
} else {
    ProductCarousel.init();
}

window.goToSlide = ProductCarousel.goToSlide;
window.nextSlide = ProductCarousel.next;
window.previousSlide = ProductCarousel.previous;
