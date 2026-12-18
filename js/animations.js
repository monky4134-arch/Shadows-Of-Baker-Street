const ZilalAnimations = (function () {
    const hasGSAP = () => typeof window.gsap !== 'undefined';
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let archiveCtx = null, dossierCtx = null, mm = null;

    function init() {
        setupGaslampSpotlight();
        if (!hasGSAP()) return;
        if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
        mm = gsap.matchMedia();
        playArchiveEntrance();
        setupHeroParallax();
    }

    function setupGaslampSpotlight() {
        document.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' || reduced()) return;
            const target = e.target.closest('.gaslamp-surface');
            if (!target) return;
            const r = target.getBoundingClientRect();
            target.style.setProperty('--mx', `${e.clientX - r.left}px`);
            target.style.setProperty('--my', `${e.clientY - r.top}px`);
        }, { passive: true });
    }

    function playArchiveEntrance() {
        if (!hasGSAP() || !mm) return;
        if (archiveCtx) archiveCtx.revert();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            archiveCtx = gsap.context(() => {
                const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } });
                tl.from('#archiveCatalogView > section:first-of-type', {
                    y: 26, autoAlpha: 0, scale: 0.985, duration: 0.72,
                    clearProps: 'transform,opacity,visibility'
                })
                .from('#archiveCatalogView section:first-of-type h2, #archiveCatalogView section:first-of-type p, #heroStatsStrip > div', {
                    x: 20, autoAlpha: 0, stagger: 0.07,
                    clearProps: 'transform,opacity,visibility'
                }, '-=0.45')
                .from('#volumesGrid > div', {
                    y: 22, autoAlpha: 0, stagger: 0.065,
                    clearProps: 'transform,opacity,visibility'
                }, '-=0.38')
                .from('#volumesGrid .vol-progress-bar', {
                    scaleX: 0, transformOrigin: 'right center', duration: 0.7, stagger: 0.05, ease: 'power2.out',
                    clearProps: 'transform'
                }, '-=0.35');
            }, '#archiveCatalogView');
            return () => archiveCtx && archiveCtx.revert();
        });
    }

    function animateCaseCards() {
        if (!hasGSAP() || reduced()) return;
        const cards = document.querySelectorAll('#casesCardsGrid article');
        if (!cards.length) return;
        gsap.fromTo(
            cards,
            { y: 24, autoAlpha: 0, scale: 0.98 },
            {
                y: 0, autoAlpha: 1, scale: 1,
                duration: 0.48,
                stagger: { amount: 0.34, from: 'start' },
                ease: 'power3.out',
                clearProps: 'transform,opacity,visibility'
            }
        );
    }

    function playDossierCurtain(code, title, onMidpoint) {
        const curtain = document.getElementById('dossierCurtain');
        if (!hasGSAP() || reduced() || !curtain) {
            if (onMidpoint) onMidpoint();
            return;
        }
        const cCode = document.getElementById('curtainCaseCode');
        const cTitle = document.getElementById('curtainCaseTitle');
        if (cCode) cCode.textContent = code || '221B BAKER STREET';
        if (cTitle) cTitle.textContent = title || 'فتح الملف السري';

        const tl = gsap.timeline();
        tl.set(curtain, { autoAlpha: 0, yPercent: 100 })
          .to(curtain, { autoAlpha: 1, yPercent: 0, duration: 0.24, ease: 'power3.out' })
          .add(() => { if (onMidpoint) onMidpoint(); })
          .to(curtain, { yPercent: -100, autoAlpha: 0, duration: 0.28, delay: 0.08, ease: 'power3.in' })
          .set(curtain, { yPercent: 0 });
    }

    function animateDossierOpen() {
        if (!hasGSAP() || reduced()) return;
        if (dossierCtx) dossierCtx.revert();
        dossierCtx = gsap.context(() => {
            gsap.from('#caseDossierView > div:first-child', {
                y: 18, autoAlpha: 0, duration: 0.45, ease: 'power3.out',
                clearProps: 'transform,opacity,visibility'
            });
        }, '#caseDossierView');
    }

    function animateTabSwitch(panelEl, activeBtnEl) {
        updateTabIndicator(activeBtnEl);
        if (!hasGSAP() || !panelEl || reduced()) return;
        gsap.fromTo(
            panelEl,
            { x: -16, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }
        );
    }

    function updateTabIndicator(activeBtnEl) {
        const indicator = document.getElementById('dossierTabIndicator');
        if (!indicator || !activeBtnEl) return;
        indicator.style.width = `${activeBtnEl.offsetWidth}px`;
        indicator.style.transform = `translateX(${activeBtnEl.offsetLeft}px)`;
    }

    function animatePinInspection() {
        if (!hasGSAP() || reduced()) return;
        const box = document.getElementById('floorplanPinDetails');
        if (!box) return;
        gsap.fromTo(
            box,
            { x: 14, autoAlpha: 0.4 },
            { x: 0, autoAlpha: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
        );
    }

    function setupHeroParallax() {
        if (!hasGSAP() || !mm) return;
        mm.add('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
            const hero = document.querySelector('#archiveCatalogView > section:first-of-type');
            const emblem = hero && hero.querySelector('.hero-emblem-wrap');
            if (!hero || !emblem) return;
            const xTo = gsap.quickTo(emblem, 'x', { duration: 0.5, ease: 'power3.out' });
            const yTo = gsap.quickTo(emblem, 'y', { duration: 0.5, ease: 'power3.out' });
            const rTo = gsap.quickTo(emblem, 'rotation', { duration: 0.6, ease: 'power3.out' });
            const onMove = (e) => {
                const r = hero.getBoundingClientRect();
                const nx = (e.clientX - r.left) / r.width - 0.5;
                const ny = (e.clientY - r.top) / r.height - 0.5;
                xTo(nx * 18);
                yTo(ny * 12);
                rTo(nx * 2.5);
            };
            const onLeave = () => { xTo(0); yTo(0); rTo(0); };
            hero.addEventListener('mousemove', onMove);
            hero.addEventListener('mouseleave', onLeave);
            return () => {
                hero.removeEventListener('mousemove', onMove);
                hero.removeEventListener('mouseleave', onLeave);
            };
        });
    }

    window.addEventListener('resize', () => {
        const activeBtn = document.querySelector('.dossier-tab-btn.dossier-tab-active');
        if (activeBtn) updateTabIndicator(activeBtn);
    });

    return {
        init,
        playArchiveEntrance,
        animateCaseCards,
        playDossierCurtain,
        animateDossierOpen,
        animateTabSwitch,
        updateTabIndicator,
        animatePinInspection
    };
})();

window.ZilalAnimations = ZilalAnimations;
window.addEventListener('DOMContentLoaded', () => ZilalAnimations.init());
