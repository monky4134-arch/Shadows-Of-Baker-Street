(function () {
    const CORNER_SRC = 'assets/corner-ornament.webp';
    const DIVIDER_SRC = 'assets/divider-magnifier.webp';

    function decorateCorners(el, sizeClass) {
        if (!el || el.dataset.bqDecorated === '1') return;
        el.dataset.bqDecorated = '1';
        el.classList.add('bq-has-corners', sizeClass);
        el.querySelectorAll(':scope > .v5-corner, :scope > .vic-corner').forEach(s => s.remove());

        ['tr', 'tl', 'br', 'bl'].forEach(pos => {
            const img = document.createElement('img');
            img.src = CORNER_SRC;
            img.alt = '';
            img.setAttribute('aria-hidden', 'true');
            img.className = `bq-corner-img bq-corner-${pos}`;
            img.onerror = function () { this.style.display = 'none'; };
            el.appendChild(img);
        });
    }

    function injectDivider(targetEl, position) {
        if (!targetEl || targetEl.dataset.bqDivider === '1') return;
        targetEl.dataset.bqDivider = '1';
        const wrap = document.createElement('div');
        wrap.className = 'bq-divider-wrap';
        wrap.setAttribute('aria-hidden', 'true');
        const img = document.createElement('img');
        img.src = DIVIDER_SRC;
        img.alt = '';
        img.className = 'bq-divider-img';
        img.onerror = function () { wrap.style.display = 'none'; };
        wrap.appendChild(img);
        targetEl.insertAdjacentElement(position, wrap);
    }

    function applyBaroqueSiteWide() {
        // 1) Hero Section & All Modals -> Large 3D Brass Corners
        document.querySelectorAll(
            '#archiveCatalogView > section:first-of-type, ' +
            '#caseTelegramModal > div, #visitorNameModal > div, #rankModal > div, ' +
            '#epilogueModal > div, #sealedEnvelopeModal > div, #importCaseModal > div'
        ).forEach(el => decorateCorners(el, 'bq-corners-lg'));

        // 2) Dispatch Banner & Dossier Header -> Medium 3D Brass Corners
        document.querySelectorAll(
            '.dispatch-banner, #caseDossierView > div:first-child'
        ).forEach(el => decorateCorners(el, 'bq-corners-md'));

        // 3) Case Cards, Volume Cards, Witness & Evidence Cards -> Small 3D Brass Corners
        document.querySelectorAll(
            '#casesCardsGrid article, #volumesGrid > div, #witnessesGrid article, #evidenceGrid > div'
        ).forEach(el => decorateCorners(el, 'bq-corners-sm'));

        // 4) Upgrade Case Code Badges to Riveted Brass Plates
        document.querySelectorAll('#casesCardsGrid article .font-mono.text-brass-400').forEach(badge => {
            badge.classList.add('bq-brass-plate');
        });

        // 5) Replace Briefing Modal Divider with Real 3D Magnifier PNG Divider
        const modal = document.getElementById('caseTelegramModal');
        if (modal && modal.dataset.bqDivReplaced !== '1') {
            modal.dataset.bqDivReplaced = '1';
            const oldDiv = modal.querySelector('svg[viewBox="0 0 360 36"], svg[viewBox="0 0 220 28"]');
            if (oldDiv && oldDiv.parentElement) {
                oldDiv.parentElement.innerHTML = `<img src="${DIVIDER_SRC}" alt="" aria-hidden="true" class="bq-divider-img" onerror="this.style.display='none'">`;
            }
        }

        // 6) Add 3D Magnifier Divider below Hero Section
        const hero = document.querySelector('#archiveCatalogView > section:first-of-type');
        if (hero) injectDivider(hero, 'afterend');
    }

    document.addEventListener('DOMContentLoaded', () => {
        applyBaroqueSiteWide();
        const obs = new MutationObserver(() => applyBaroqueSiteWide());
        obs.observe(document.body, { childList: true, subtree: true });
    });
})();
