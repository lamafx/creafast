// Configuration
const CONFIG = {
    API_URL: "https://creafast.vercel.app/api/send-mail/",
    TESTIMONIAL_INTERVAL: 5000,
    SCROLL_DEBOUNCE: 16,
    AUTO_CLOSE_MODAL: 6000
};

// Utility functions
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Theme Management Class
class ThemeManager {
    constructor() {
        this.body = document.body;
        this.themeButtons = $$('.theme-btn');
        this.currentTheme = this.getSavedTheme();
        this.init();
    }

    init() {
        this.loadTheme();
        this.bindEvents();
        this.watchSystemTheme();
    }

    bindEvents() {
        this.themeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setTheme(e.target.getAttribute('data-theme'));
            });
        });
    }

    setTheme(theme) {
        this.themeButtons.forEach(btn => btn.classList.remove('active'));
        $(`[data-theme="${theme}"]`)?.classList.add('active');
        
        if (theme === 'dark') {
            this.body.setAttribute('data-theme', 'dark');
        } else {
            this.body.removeAttribute('data-theme');
        }
        
        localStorage.setItem('theme', theme);
        this.currentTheme = theme;
    }

    loadTheme() {
        if (this.currentTheme) {
            this.setTheme(this.currentTheme);
        } else {
            this.detectSystemTheme();
        }
    }

    getSavedTheme() {
        return localStorage.getItem('theme');
    }

    detectSystemTheme() {
        if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
            this.setTheme('dark');
        } else {
            this.setTheme('light');
        }
    }

    watchSystemTheme() {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addEventListener('change', (e) => {
                if (!this.getSavedTheme()) {
                    this.setTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
    }

    isDarkMode() {
        return this.body.hasAttribute('data-theme') && this.body.getAttribute('data-theme') === 'dark';
    }

    getThemeColors() {
        const isDark = this.isDarkMode();
        return {
            modalBg: isDark ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.9)',
            contentBg: isDark ? 'rgba(24, 24, 24, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            textPrimary: isDark ? '#ffffff' : '#1a1a1a',
            textSecondary: isDark ? '#a0a0a0' : '#666666',
            border: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
            spinnerBorder: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)'
        };
    }
}

// Modal Manager Class
class ModalManager {
    constructor(themeManager) {
        this.themeManager = themeManager;
    }

    createModal(content, autoClose = false) {
        const colors = this.themeManager.getThemeColors();
        const modal = document.createElement('div');
        
        modal.className = 'custom-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: ${colors.modalBg};
            backdrop-filter: blur(10px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;

        modal.innerHTML = `
            <div class="modal-content" style="
                background: ${colors.contentBg};
                backdrop-filter: blur(20px);
                border: 1px solid ${colors.border};
                padding: 2rem;
                border-radius: 20px;
                max-width: 500px;
                width: 90%;
                text-align: center;
                color: ${colors.textPrimary};
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                transform: translateY(20px);
                transition: transform 0.3s ease;
            ">
                ${content}
            </div>
        `;

        // Add close functionality
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal(modal);
            }
        });

        // Add escape key functionality
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                this.closeModal(modal);
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);

        document.body.appendChild(modal);

        // Animate in
        requestAnimationFrame(() => {
            modal.style.opacity = '1';
            modal.querySelector('.modal-content').style.transform = 'translateY(0)';
        });

        if (autoClose) {
            setTimeout(() => this.closeModal(modal), CONFIG.AUTO_CLOSE_MODAL);
        }

        return modal;
    }

    closeModal(modal) {
        modal.style.opacity = '0';
        modal.querySelector('.modal-content').style.transform = 'translateY(20px)';
        setTimeout(() => modal.remove(), 300);
    }

    showError(message, title = 'Erreur') {
        const content = `
            <div style="
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #ff6b6b, #ee5a24);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 1.5rem;
                font-size: 1.5rem;
                color: white;
            ">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <h3 style="font-size: 1.5rem; margin-bottom: 1rem; font-weight: 600;">${title}</h3>
            <p style="margin-bottom: 1.5rem; color: ${this.themeManager.getThemeColors().textSecondary};">${message}</p>
            <button onclick="this.closest('.custom-modal').dispatchEvent(new Event('click'))" style="
                padding: 0.8rem 1.5rem;
                background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
                color: white;
                border: none;
                border-radius: 50px;
                font-weight: 600;
                cursor: pointer;
            ">Compris</button>
        `;
        return this.createModal(content);
    }

    showSuccess(message, title = 'Succès') {
        const content = `
            <div style="
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 2rem;
                font-size: 2.5rem;
                color: white;
            ">
                <i class="fas fa-rocket"></i>
            </div>
            <h3 style="font-size: 2rem; margin-bottom: 1rem; font-weight: 700;">${title}</h3>
            <p style="margin-bottom: 2rem; color: ${this.themeManager.getThemeColors().textSecondary}; line-height: 1.6;">${message}</p>
            <button onclick="this.closest('.custom-modal').dispatchEvent(new Event('click'))" style="
                padding: 1rem 2rem;
                background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
                color: white;
                border: none;
                border-radius: 50px;
                font-weight: 600;
                cursor: pointer;
            ">Parfait !</button>
        `;
        return this.createModal(content, true);
    }

    showLoading(message = 'Envoi en cours...') {
        const colors = this.themeManager.getThemeColors();
        const content = `
            <div style="
                width: 60px;
                height: 60px;
                border: 4px solid ${colors.spinnerBorder};
                border-top: 4px solid var(--accent-primary);
                border-radius: 50%;
                margin: 0 auto 1.5rem;
                animation: spin 1s linear infinite;
            "></div>
            <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem; font-weight: 600;">${message}</h3>
            <p style="color: ${colors.textSecondary}; margin: 0;">Veuillez patienter</p>
            <style>
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            </style>
        `;
        return this.createModal(content);
    }
}

// Navigation Manager Class
class NavigationManager {
    constructor() {
        this.burger = $('#burger');
        this.navMenu = $('#nav-menu');
        this.navLinks = $$('.nav-link');
        this.header = $('#header');
        this.sections = $$('section[id]');
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupScrollEffects();
        this.setupSmoothScrolling();
    }

    bindEvents() {
        // Mobile menu toggle
        this.burger?.addEventListener('click', () => {
            this.toggleMobileMenu();
        });

        // Close mobile menu on link click
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.closeMobileMenu();
            });
        });
    }

    toggleMobileMenu() {
        this.navMenu?.classList.toggle('active');
        this.burger?.classList.toggle('active');
    }

    closeMobileMenu() {
        this.navMenu?.classList.remove('active');
        this.burger?.classList.remove('active');
    }

    setupScrollEffects() {
        const handleScroll = debounce(() => {
            this.updateHeaderBackground();
            this.updateActiveNavigation();
        }, CONFIG.SCROLL_DEBOUNCE);

        window.addEventListener('scroll', handleScroll, { passive: true });
    }

    updateHeaderBackground() {
        if (window.scrollY > 50) {
            this.header?.classList.add('scrolled');
        } else {
            this.header?.classList.remove('scrolled');
        }
    }

    updateActiveNavigation() {
        let current = '';
        this.sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (window.scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        this.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === current) {
                link.classList.add('active');
            }
        });
    }

    setupSmoothScrolling() {
        $$('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = $(anchor.getAttribute('href'));
                if (target) {
                    const headerHeight = this.header?.offsetHeight || 0;
                    const targetPosition = target.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// Animation Manager Class
class AnimationManager {
    constructor() {
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        this.init();
    }

    init() {
        this.setupScrollAnimations();
    }

    setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, this.observerOptions);

        $$('.fade-in').forEach(el => {
            observer.observe(el);
        });
    }
}

// Portfolio Manager Class
class PortfolioManager {
    constructor() {
        this.tabBtns = $$('.tab-btn');
        this.portfolioItems = $$('.portfolio-item');
        this.init();
    }

    init() {
        this.bindEvents();
    }

    bindEvents() {
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterPortfolio(btn.getAttribute('data-filter'), btn);
            });
        });
    }

    filterPortfolio(filter, activeBtn) {
        // Update active button
        this.tabBtns.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');

        // Filter items
        this.portfolioItems.forEach(item => {
            const category = item.getAttribute('data-category');
            
            if (filter === 'all' || category === filter) {
                this.showItem(item);
            } else {
                this.hideItem(item);
            }
        });
    }

    showItem(item) {
        item.style.display = 'block';
        setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, 100);
    }

    hideItem(item) {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        setTimeout(() => {
            item.style.display = 'none';
        }, 300);
    }
}

// Testimonials Manager Class
class TestimonialsManager {
    constructor() {
        this.currentTestimonial = 0;
        this.testimonialTrack = $('#testimonial-track');
        this.dots = $$('.control-dot');
        this.testimonialSlides = $$('.testimonial-slide');
        this.intervalId = null;
        this.init();
    }

    init() {
        if (this.testimonialSlides.length > 0) {
            this.bindEvents();
            this.startAutoSlide();
        }
    }

    bindEvents() {
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                this.showTestimonial(index);
                this.resetAutoSlide();
            });
        });
    }

    showTestimonial(index) {
        if (!this.testimonialTrack) return;
        
        const translateX = -index * 100;
        this.testimonialTrack.style.transform = `translateX(${translateX}%)`;
        
        this.dots.forEach(dot => dot.classList.remove('active'));
        this.dots[index]?.classList.add('active');
        
        this.currentTestimonial = index;
    }

    startAutoSlide() {
        this.intervalId = setInterval(() => {
            this.currentTestimonial = (this.currentTestimonial + 1) % this.testimonialSlides.length;
            this.showTestimonial(this.currentTestimonial);
        }, CONFIG.TESTIMONIAL_INTERVAL);
    }

    resetAutoSlide() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.startAutoSlide();
        }
    }
}

// Form Manager Class
// Form Manager Class amélioré
class FormManager {
    constructor(modalManager, themeManager) {
        this.modalManager = modalManager;
        this.themeManager = themeManager;
        this.form = $('#contact-form');
        this.phoneInput = $('#phone');
        this.iti = null;
        this.init();
    }

    init() {
        this.setupPhoneInput();
        this.bindEvents();
        this.injectPhoneInputStyles();
        this.observeThemeChanges();
    }

    setupPhoneInput() {
        if (this.phoneInput && window.intlTelInput) {
            this.iti = window.intlTelInput(this.phoneInput, {
                initialCountry: "ci",
                preferredCountries: ["ci", "fr", "us"],
                nationalMode: true,
            });
            
            // Appliquer les styles après l'initialisation
            setTimeout(() => {
                this.updatePhoneInputTheme();
            }, 100);
        }
    }

    injectPhoneInputStyles() {
        // Créer et injecter les styles CSS pour le thème
        const styleId = 'phone-input-theme-styles';
        
        // Supprimer les anciens styles s'ils existent
        const existingStyles = document.getElementById(styleId);
        if (existingStyles) {
            existingStyles.remove();
        }

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            /* Styles pour le mode clair */
            .iti {
                width: 100% !important;
            }
            
            .iti__country-list {
                background-color: var(--bg-primary, #ffffff) !important;
                border: 1px solid var(--border-color, #e5e7eb) !important;
                border-radius: 12px !important;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1) !important;
                max-height: 200px !important;
                z-index: 9999 !important;
            }
            
            .iti__country {
                padding: 8px 12px !important;
                border-bottom: 1px solid var(--border-color, #f3f4f6) !important;
                color: var(--text-primary, #1f2937) !important;
                transition: all 0.2s ease !important;
            }
            
            .iti__country:hover {
                background-color: var(--bg-hover, #f9fafb) !important;
            }
            
            .iti__country.iti__highlight {
                background-color: var(--accent-primary, #5D5CDE) !important;
                color: white !important;
            }
            
            .iti__selected-flag {
                background-color: transparent !important;
                border: none !important;
                padding: 0 8px !important;
            }
            
            .iti__selected-flag:hover,
            .iti__selected-flag:focus {
                background-color: var(--bg-hover, #f9fafb) !important;
                border-radius: 8px !important;
            }
            
            .iti__arrow {
                border-top-color: var(--text-secondary, #6b7280) !important;
            }
            
            .iti__search-input {
                background-color: var(--bg-secondary, #f9fafb) !important;
                border: 1px solid var(--border-color, #e5e7eb) !important;
                border-radius: 8px !important;
                color: var(--text-primary, #1f2937) !important;
                padding: 8px 12px !important;
                margin: 8px !important;
                width: calc(100% - 16px) !important;
            }
            
            .iti__search-input:focus {
                border-color: var(--accent-primary, #5D5CDE) !important;
                outline: none !important;
                box-shadow: 0 0 0 3px rgba(93, 92, 222, 0.1) !important;
            }
            
            .iti__search-input::placeholder {
                color: var(--text-placeholder, #9ca3af) !important;
            }
            
            /* Styles pour le mode sombre */
            [data-theme="dark"] .iti__country-list {
                background-color: #1f2937 !important;
                border-color: #374151 !important;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
            }
            
            [data-theme="dark"] .iti__country {
                color: #f9fafb !important;
                border-bottom-color: #374151 !important;
            }
            
            [data-theme="dark"] .iti__country:hover {
                background-color: #374151 !important;
            }
            
            [data-theme="dark"] .iti__selected-flag:hover,
            [data-theme="dark"] .iti__selected-flag:focus {
                background-color: #374151 !important;
            }
            
            [data-theme="dark"] .iti__arrow {
                border-top-color: #9ca3af !important;
            }
            
            [data-theme="dark"] .iti__search-input {
                background-color: #374151 !important;
                border-color: #4b5563 !important;
                color: #f9fafb !important;
            }
            
            [data-theme="dark"] .iti__search-input:focus {
                border-color: #5D5CDE !important;
                box-shadow: 0 0 0 3px rgba(93, 92, 222, 0.2) !important;
            }
            
            [data-theme="dark"] .iti__search-input::placeholder {
                color: #6b7280 !important;
            }
            
            /* Style pour l'input téléphone lui-même */
            .iti__tel-input {
                background-color: transparent !important;
                border: none !important;
                color: inherit !important;
                padding-left: 60px !important;
                width: 100% !important;
            }
            
            .iti__tel-input:focus {
                outline: none !important;
                box-shadow: none !important;
            }
            
            /* Responsive */
            @media (max-width: 768px) {
                .iti__country-list {
                    max-height: 150px !important;
                }
                
                .iti__search-input {
                    font-size: 16px !important; /* Évite le zoom sur mobile */
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    updatePhoneInputTheme() {
        if (!this.iti) return;
        
        // Forcer la mise à jour des styles en réappliquant les classes
        const phoneContainer = this.phoneInput?.closest('.iti');
        if (phoneContainer) {
            // Déclencher un repaint
            phoneContainer.style.display = 'none';
            phoneContainer.offsetHeight; // Force reflow
            phoneContainer.style.display = '';
        }
    }

    observeThemeChanges() {
        // Observer les changements de thème
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && 
                    mutation.attributeName === 'data-theme') {
                    this.updatePhoneInputTheme();
                }
            });
        });

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    }

    bindEvents() {
        this.form?.addEventListener('submit', (e) => {
            this.handleSubmit(e);
        });
    }

    async handleSubmit(e) {
        e.preventDefault();

        const formData = this.getFormData();
        
        if (!this.validateForm(formData)) {
            this.modalManager.showError('Tous les champs sont requis !', 'Champs requis');
            return;
        }

        const loadingModal = this.modalManager.showLoading();

        try {
            const response = await this.submitForm(formData);
            loadingModal.remove();

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.modalManager.showSuccess(
                        'Merci pour votre confiance ! Je vous réponds sous 24h avec une première analyse de votre projet. Pour une réponse immédiate, contactez-moi sur WhatsApp.',
                        'Message envoyé !'
                    );
                    this.form.reset();
                    if (this.iti) {
                        this.iti.setNumber('');
                    }
                } else {
                    this.modalManager.showError(data.error || "Erreur lors de l'envoi du message.");
                }
            } else {
                this.modalManager.showError("Erreur serveur. Veuillez réessayer.");
            }
        } catch (error) {
            console.error("Erreur fetch:", error);
            loadingModal.remove();
            this.modalManager.showError(
                "Impossible d'envoyer le message. Vérifiez votre connexion internet.",
                'Connexion impossible'
            );
        }
    }

    getFormData() {
        const prenom = $('#prenom')?.value.trim() || '';
        const nom = $('#nom')?.value.trim() || '';
        const email = $('#email')?.value.trim() || '';
        const phone = this.iti ? this.iti.getNumber() : $('#phone')?.value.trim() || '';
        const message = $('#message')?.value.trim() || '';

        return { prenom, nom, email, phone, message };
    }

    validateForm(formData) {
        return formData.prenom && formData.nom && formData.email && formData.message;
    }

    async submitForm(formData) {
        return fetch(CONFIG.API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: `${formData.prenom} ${formData.nom}`,
                email: formData.email,
                phone: formData.phone,
                message: formData.message
            })
        });
    }
}

// Mise à jour de la classe App pour passer le themeManager
class App {
    constructor() {
        this.themeManager = new ThemeManager();
        this.modalManager = new ModalManager(this.themeManager);
        this.navigationManager = new NavigationManager();
        this.animationManager = new AnimationManager();
        this.portfolioManager = new PortfolioManager();
        this.testimonialsManager = new TestimonialsManager();
        this.formManager = new FormManager(this.modalManager, this.themeManager);
    }
}
// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new App();
});