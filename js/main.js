/**
 * Portfolio — navigation, mobile menu, reveal-on-scroll, footer year.
 * Content is static HTML; this script only enhances interaction.
 */
(function () {
    'use strict';

    function initMobileMenu() {
        var btn = document.getElementById('mobile-menu-btn');
        var menu = document.getElementById('mobile-menu');
        if (!btn || !menu) return;

        function setOpen(open) {
            menu.hidden = !open;
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        btn.addEventListener('click', function () {
            setOpen(menu.hidden);
        });

        // Close the menu when any link inside it is tapped.
        menu.addEventListener('click', function (event) {
            if (event.target.closest('a')) setOpen(false);
        });

        // Close on Escape and return focus to the button.
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && !menu.hidden) {
                setOpen(false);
                btn.focus();
            }
        });
    }

    function initReveal() {
        var reduceMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || !('IntersectionObserver' in window)) return;

        var targets = document.querySelectorAll('.project, .skill-group, .bg-card, .archive-list li');
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });

        targets.forEach(function (el) {
            el.classList.add('reveal');
            observer.observe(el);
        });
    }

    function initYear() {
        var el = document.getElementById('current-year');
        if (el) el.textContent = String(new Date().getFullYear());
    }

    function init() {
        initMobileMenu();
        initReveal();
        initYear();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
