(function () {
    function applyHeroLondonBackground() {
        const hero = document.querySelector('#archiveCatalogView > section:first-of-type');
        if (!hero) return;

        if (!hero.querySelector('.v6-hero-gaslamp-glow')) {
            const glow = document.createElement('div');
            glow.className = 'v6-hero-gaslamp-glow';
            glow.setAttribute('aria-hidden', 'true');
            hero.prepend(glow);
        }

        hero.querySelectorAll('svg').forEach(svg => {
            if (svg.closest('button, a, #heroStatsStrip')) return;
            if (svg.classList.contains('v5-corner') || svg.classList.contains('vic-corner')) return;

            const rect = svg.getBoundingClientRect();
            const vb = (svg.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
            const vbMax = vb.length === 4 ? Math.max(vb[2], vb[3]) : 0;
            const cls = svg.getAttribute('class') || '';
            const isLarge = rect.width >= 90 || rect.height >= 90 || vbMax >= 100 || /w-(36|40|44|48|52|56|60|64|72|80)|h-(36|40|44|48|52|56|60|64|72|80)/.test(cls);

            if (isLarge) {
                svg.classList.add('v6-hide-sherlock-svg');
                const parent = svg.parentElement;
                if (parent && parent !== hero && !parent.querySelector('h1, h2, p, button, #heroStatsStrip')) {
                    parent.classList.add('v6-hero-art-spacer');
                }
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyHeroLondonBackground);
    } else {
        applyHeroLondonBackground();
    }
})();
