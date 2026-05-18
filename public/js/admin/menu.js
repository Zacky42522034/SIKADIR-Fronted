let isMenuOpen = false;

export function initMenu() {
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const hamburgerIcon = document.getElementById('hamburgerIcon');

    function openMenu() {
        isMenuOpen = true;
        mobileMenu.classList.remove('hidden');
        mobileMenu.classList.add('flex');
        hamburgerIcon.classList.replace('fa-bars', 'fa-times');
        hamburgerBtn.setAttribute('aria-expanded', 'true');

        mobileMenu.style.animation = 'none';
        mobileMenu.offsetHeight;
        mobileMenu.style.animation = 'slideDown 0.3s ease-out';
    }

    function closeMenu() {
        isMenuOpen = false;
        mobileMenu.classList.add('hidden');
        mobileMenu.classList.remove('flex');
        hamburgerIcon.classList.replace('fa-times', 'fa-bars');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
    }

    function toggleMenu() {
        isMenuOpen ? closeMenu() : openMenu();
    }

    hamburgerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMenu();
    });

    document.addEventListener('click', (e) => {
        if (isMenuOpen && !hamburgerBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
            closeMenu();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isMenuOpen) {
            closeMenu();
            hamburgerBtn.focus();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth >= 768 && isMenuOpen) {
            closeMenu();
        }
    });
}