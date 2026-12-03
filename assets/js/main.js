document.addEventListener('DOMContentLoaded', () => {
    // 1. Marcar solo el botón de la página actual
    const navLinks = document.querySelectorAll('.main-nav a');
    let currentPage = decodeURIComponent(window.location.pathname.split('/').pop() || '');

    if (!currentPage) {
        currentPage = 'index.html';
    }

    const normalizedCurrentPage = currentPage.toLowerCase();

    navLinks.forEach((link) => {
        const hrefPage = (link.getAttribute('href') || '').toLowerCase();
        link.classList.remove('active');
        if (hrefPage === normalizedCurrentPage) {
            link.classList.add('active');
        }
    });

    // 2. Animación suave al aparecer elementos en pantalla
    const animatedElements = document.querySelectorAll('.info-card, .detail-card, .cta-buttons');

    animatedElements.forEach((el, index) => {
        el.classList.add('reveal-item');
        el.style.transitionDelay = `${index * 80}ms`;
    });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        animatedElements.forEach((el) => observer.observe(el));
    } else {
        animatedElements.forEach((el) => el.classList.add('is-visible'));
    }

    // 3. Animar encabezado al hacer scroll
    const siteHeader = document.querySelector('.site-header');

    const handleScrollHeader = () => {
        if (!siteHeader) return;
        if (window.scrollY > 40) {
            siteHeader.classList.add('scrolled');
        } else {
            siteHeader.classList.remove('scrolled');
        }
    };

    handleScrollHeader();
    window.addEventListener('scroll', handleScrollHeader, { passive: true });

    // 4. Menú desplegable en dispositivos móviles
    const navToggle = document.querySelector('.nav-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (navToggle && mainNav) {
        const setMenuState = (open) => {
            navToggle.classList.toggle('is-open', open);
            mainNav.classList.toggle('is-open', open);
            navToggle.setAttribute('aria-expanded', String(open));
            navToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
        };

        navToggle.addEventListener('click', () => {
            const isOpen = !mainNav.classList.contains('is-open');
            setMenuState(isOpen);
        });

        mainNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        document.addEventListener('click', (event) => {
            if (!event.target.closest('.site-header') && mainNav.classList.contains('is-open')) {
                setMenuState(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 850 && mainNav.classList.contains('is-open')) {
                setMenuState(false);
            }
        }, { passive: true });
    }

    // 5. Ajustar margen superior del contenido según la altura del menú fijo
    const syncHeaderOffset = () => {
        const mainContent = document.querySelector('.main-content');
        if (!siteHeader || !mainContent) return;
        const headerHeight = siteHeader.offsetHeight;
        mainContent.style.paddingTop = `${headerHeight + 28}px`;
    };

    syncHeaderOffset();
    window.addEventListener('resize', syncHeaderOffset, { passive: true });
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            setTimeout(syncHeaderOffset, 50);
            setTimeout(syncHeaderOffset, 380);
        });
    }

    // 6. Cuadro flotante de definiciones para palabras técnicas (.glossary-term)
    const glossaryTerms = document.querySelectorAll('.glossary-term');

    if (glossaryTerms.length > 0) {
        const popover = document.createElement('div');
        popover.className = 'glossary-popover';
        popover.setAttribute('role', 'dialog');
        popover.setAttribute('aria-live', 'polite');
        popover.innerHTML = `
            <div class="glossary-popover-header">
                <span class="glossary-popover-title"></span>
                <button type="button" class="glossary-popover-close" aria-label="Cerrar definición">&times;</button>
            </div>
            <p class="glossary-popover-body"></p>
        `;
        document.body.appendChild(popover);

        const titleEl = popover.querySelector('.glossary-popover-title');
        const bodyEl = popover.querySelector('.glossary-popover-body');
        const closeBtn = popover.querySelector('.glossary-popover-close');
        let activeTerm = null;

        const positionPopover = (trigger) => {
            const rect = trigger.getBoundingClientRect();
            const popWidth = popover.offsetWidth;
            const popHeight = popover.offsetHeight;
            const margin = 12;

            let left = rect.left + rect.width / 2 - popWidth / 2;
            left = Math.max(margin, Math.min(left, window.innerWidth - popWidth - margin));

            let top = rect.bottom + 8;
            if (top + popHeight > window.innerHeight - margin) {
                top = Math.max(margin, rect.top - popHeight - 8);
            }

            popover.style.left = `${left}px`;
            popover.style.top = `${top}px`;
        };

        const closePopover = () => {
            if (activeTerm) {
                activeTerm.setAttribute('aria-expanded', 'false');
                activeTerm = null;
            }
            popover.classList.remove('is-visible');
        };

        const openPopover = (trigger) => {
            if (activeTerm === trigger && popover.classList.contains('is-visible')) {
                closePopover();
                return;
            }

            if (activeTerm) {
                activeTerm.setAttribute('aria-expanded', 'false');
            }

            activeTerm = trigger;
            activeTerm.setAttribute('aria-expanded', 'true');
            titleEl.textContent = trigger.dataset.term || trigger.textContent.trim();
            bodyEl.textContent = trigger.dataset.definition || '';

            popover.classList.add('is-visible');
            positionPopover(trigger);
        };

        glossaryTerms.forEach((term) => {
            term.setAttribute('aria-expanded', 'false');
            term.addEventListener('click', (event) => {
                event.stopPropagation();
                openPopover(term);
            });
        });

        closeBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            closePopover();
        });

        document.addEventListener('click', (event) => {
            if (!popover.contains(event.target) && !event.target.closest('.glossary-term')) {
                closePopover();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closePopover();
            }
        });

        window.addEventListener('scroll', () => {
            if (activeTerm && popover.classList.contains('is-visible')) {
                positionPopover(activeTerm);
            }
        }, { passive: true });

        window.addEventListener('resize', () => {
            if (activeTerm && popover.classList.contains('is-visible')) {
                positionPopover(activeTerm);
            }
        }, { passive: true });
    }

    // 7. Botón manual de modo oscuro / claro con persistencia
    const themeToggleBtn = document.getElementById('theme-toggle');
    const STORAGE_KEY = 'utn-huertos-theme';

    const applyTheme = (theme) => {
        const isDark = theme === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

        if (themeToggleBtn) {
            themeToggleBtn.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
            themeToggleBtn.setAttribute('aria-pressed', String(isDark));
        }
    };

    const savedTheme = localStorage.getItem(STORAGE_KEY);
    applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
            localStorage.setItem(STORAGE_KEY, nextTheme);
            applyTheme(nextTheme);
        });
    }

    // 8. Función para actualizar automáticamente el año del copyright
    function actualizarAnioCopyright() {
        const anioActual = new Date().getFullYear();
        const elementosAnio = document.querySelectorAll('[data-copyright-year]');

        elementosAnio.forEach((el) => {
            el.textContent = anioActual;
        });
    }

    actualizarAnioCopyright();
});
