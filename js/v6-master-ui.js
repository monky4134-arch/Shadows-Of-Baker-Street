(function () {
    const CORNER_SRC = 'assets/corner-ornament.webp';

    function addCorners(el, sizeClass) {
        if (!el || el.dataset.v6Corners === '1') return;
        el.dataset.v6Corners = '1';
        el.classList.add('bq-has-corners', sizeClass);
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

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[m]);
    }

    /* ================================================================
       SCREEN 1: SPLIT ARCHIVE + FEATURED FOGGY LONDON HERO PANEL
       ================================================================ */
    function upgradeArchiveScreen() {
        const grid = document.getElementById('casesCardsGrid');
        if (!grid) return;

        // Wrap #casesCardsGrid inside a 2-column split wrapper with Hero on the right
        let split = document.getElementById('v6ArchiveSplit');
        if (!split) {
            split = document.createElement('div');
            split.id = 'v6ArchiveSplit';
            split.className = 'v6-archive-split';
            grid.parentNode.insertBefore(split, grid);

            const heroPanel = document.createElement('aside');
            heroPanel.id = 'v6FeaturedHeroPanel';
            heroPanel.className = 'v6-hero-panel';
            split.appendChild(heroPanel);
            split.appendChild(grid);
            addCorners(heroPanel, 'bq-corners-lg');
        }

        // Decorate every case card with wax seal status badge
        const cards = Array.from(grid.querySelectorAll('article'));
        cards.forEach(card => {
            if (!card.querySelector('.v6-card-wax')) {
                const text = card.textContent || '';
                const isSolved = text.includes('تم الحل') || text.includes('مغلق') || text.includes('محلولة');
                const wax = document.createElement('div');
                wax.className = 'v6-card-wax' + (isSolved ? ' is-solved' : '');
                wax.innerHTML = isSolved ? 'تم<br>الحل' : 'قيد<br>التحقيق';
                card.appendChild(wax);
            }
        });

        // Populate Featured Hero from the first visible card
        const hero = document.getElementById('v6FeaturedHeroPanel');
        const firstCard = cards[0];
        if (hero && firstCard) {
            const titleEl = firstCard.querySelector('h3, h4');
            const codeEl = firstCard.querySelector('.font-mono');
            const descEl = firstCard.querySelector('p');
            const title = titleEl ? titleEl.textContent.trim() : 'لغز الغرف المغلقة في قصر بلاكوود';
            const code = codeEl ? codeEl.textContent.trim() : 'CASE-101';
            const desc = descEl ? descEl.textContent.trim() : 'مطلوب حضورك فوراً إلى مسرح الحادث. كل دقيقة تأخير تخدم القاتل.';

            if (hero.dataset.featuredCode !== code) {
                hero.dataset.featuredCode = code;
                hero.querySelectorAll(':scope > .v6-hero-inner').forEach(n => n.remove());
                const inner = document.createElement('div');
                inner.className = 'v6-hero-inner relative z-10';
                inner.innerHTML = `
                    <span class="v6-hero-badge">القضية الحالية • ملف مميز (${escapeHtml(code)})</span>
                    <h2 class="font-victorian text-2xl sm:text-3xl font-extrabold mt-3 leading-snug">${escapeHtml(title)}</h2>
                    <div class="v6-hero-quote">${escapeHtml(desc)}</div>
                    <div class="v6-hero-actions">
                        <button type="button" id="v6HeroStartBtn" class="bq-btn-crimson px-5 py-2.5 rounded-md font-bold text-sm cursor-pointer">بدء فحص المسرح</button>
                        <button type="button" id="v6HeroWitnessBtn" class="v6-btn-brass">مراجعة الأدلة والشهود</button>
                    </div>
                `;
                hero.appendChild(inner);

                inner.querySelector('#v6HeroStartBtn').addEventListener('click', () => {
                    const btn = firstCard.querySelector('button') || firstCard;
                    btn.click();
                });
                inner.querySelector('#v6HeroWitnessBtn').addEventListener('click', () => {
                    const btn = firstCard.querySelector('button') || firstCard;
                    btn.click();
                    setTimeout(() => clickDossierTabByKeyword('الشهود'), 320);
                });
            }
        }
    }

    function clickDossierTabByKeyword(keyword) {
        const tabs = document.querySelectorAll('#caseDossierView button[role="tab"], #caseDossierView .workbench-tabs-sticky button, #caseDossierView [data-tab]');
        for (const t of tabs) {
            if ((t.textContent || '').includes(keyword)) {
                t.click();
                t.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                return;
            }
        }
    }

    /* ================================================================
       SCREEN 2: OPEN CASEBOOK + CIRCULAR TOKENS + MIND PALACE WEB
       ================================================================ */
    function buildWorkbenchDeck() {
        const dossier = document.getElementById('caseDossierView');
        if (!dossier || dossier.classList.contains('hidden')) return;

        const title = (document.getElementById('dossierCaseTitle')?.textContent || '').trim();
        const code = (document.getElementById('dossierCaseCode')?.textContent || '').trim();
        const dateLoc = (document.getElementById('dossierDateLocation')?.textContent || '').trim();
        if (!title) return;

        // Collect witnesses & evidence dynamically from the active case DOM
        const witnesses = Array.from(document.querySelectorAll('#witnessesGrid article')).map(el => ({
            name: (el.querySelector('h3, h4')?.textContent || '').trim(),
            role: (el.querySelector('p')?.textContent || '').trim(),
        })).filter(w => w.name);

        const evidences = Array.from(document.querySelectorAll('#evidenceGrid > div')).map((el, i) => ({
            code: (el.querySelector('.font-mono')?.textContent || `EV-0${i + 1}`).trim(),
            name: (el.querySelector('h3, h4')?.textContent || '').trim(),
            desc: (el.querySelector('p:last-of-type')?.textContent || '').trim(),
        })).filter(e => e.name);

        const sig = `${code}|${title}|${witnesses.length}|${evidences.length}`;
        let deck = document.getElementById('v6WorkbenchDeck');
        if (deck && deck.dataset.sig === sig) return;

        if (!deck) {
            deck = document.createElement('section');
            deck.id = 'v6WorkbenchDeck';
            deck.className = 'v6-workbench-deck';
            const tabsBar = dossier.querySelector('.workbench-tabs-sticky');
            if (tabsBar && tabsBar.parentNode) {
                tabsBar.parentNode.insertBefore(deck, tabsBar.nextSibling);
            } else {
                dossier.prepend(deck);
            }
        }
        deck.dataset.sig = sig;

        // Witness Medallions HTML (up to 4)
        const medallionsHtml = witnesses.slice(0, 4).map((w, idx) => {
            const initials = w.name.split(/\s+/).slice(0, 2).map(s => s[0]).join('');
            const ribbon = idx === 0 ? 'مشتبه به' : (idx === 1 ? 'فجوة زمنية' : 'شاهد رئيسي');
            return `
                <button type="button" class="v6-witness-medallion" data-jump="الشهود" title="${escapeHtml(w.role)}">
                    <div class="v6-medallion-ring">${escapeHtml(initials)}</div>
                    <span class="v6-medallion-ribbon">${ribbon}</span>
                    <span class="v6-medallion-name">${escapeHtml(w.name)}</span>
                </button>
            `;
        }).join('');

        // Evidence Circular Tokens HTML (up to 4)
        const tokensHtml = evidences.slice(0, 4).map((ev, idx) => `
            <button type="button" class="v6-evidence-token" data-ev-idx="${idx}" title="${escapeHtml(ev.desc)}">
                <div class="v6-token-disc">${escapeHtml(ev.code)}</div>
                <span class="v6-token-label">${escapeHtml(ev.name)}</span>
            </button>
        `).join('');

        // Build Interactive Mind Palace SVG Nodes
        const mpNodes = [
            ...evidences.slice(0, 3).map((e, i) => ({
                label: e.name.slice(0, 22),
                detail: `${e.code} — ${e.name}: ${e.desc}`,
                kind: 'evidence',
                x: [140, 310, 465][i],
                y: [78, 52, 92][i],
            })),
            ...witnesses.slice(0, 2).map((w, i) => ({
                label: w.name.slice(0, 22),
                detail: `${w.name} (${w.role}) — انقر على تبويب الشهود لمراجعة الشهادة وحجة الغياب.`,
                kind: 'suspect',
                x: [195, 415][i],
                y: [208, 202][i],
            })),
        ];

        let linesSvg = '';
        if (mpNodes.length >= 4) {
            const pairs = [[0, 1, '#e7c87e'], [1, 2, '#e7c87e'], [0, 3, '#c9333e'], [1, 3, '#e7c87e'], [2, 4, '#c9333e'], [1, 4, '#e7c87e']];
            linesSvg = pairs.filter(([a, b]) => mpNodes[a] && mpNodes[b]).map(([a, b, col]) =>
                `<line x1="${mpNodes[a].x}" y1="${mpNodes[a].y}" x2="${mpNodes[b].x}" y2="${mpNodes[b].y}" stroke="${col}" stroke-width="1.6" stroke-opacity="0.72" stroke-dasharray="${col === '#c9333e' ? '5 3' : ''}"/>`
            ).join('');
        }

        const nodesSvg = mpNodes.map((n, i) => `
            <g class="v6-mp-node" data-mp-idx="${i}">
                <circle cx="${n.x}" cy="${n.y}" r="${n.kind === 'suspect' ? 14 : 11}" fill="${n.kind === 'suspect' ? '#6d1219' : '#2a2214'}" stroke="${n.kind === 'suspect' ? '#f1d48c' : '#e7c87e'}" stroke-width="2"/>
                <circle cx="${n.x}" cy="${n.y}" r="4" fill="#fff3c4"/>
                <text x="${n.x}" y="${n.y + 28}" text-anchor="middle" fill="#f3e9d2" font-size="11" font-weight="700">${escapeHtml(n.label)}</text>
            </g>
        `).join('');

        deck.innerHTML = `
            <!-- Right Page: Open Casebook Dossier -->
            <div class="v6-casebook-page">
                <div class="v6-secret-wax">سري<br>للغاية</div>
                <p class="text-xs text-brass-400 font-bold tracking-wide">ملف القضية المفتوح • ${escapeHtml(code)}</p>
                <h3 class="font-victorian text-xl sm:text-2xl font-extrabold text-ivory-100 mt-1 pe-16">${escapeHtml(title)}</h3>
                <div class="v6-casebook-parchment">
                    <p>التاريخ والموقع: ${escapeHtml(dateLoc || 'لندن الفيكتورية — أرشيف 221B')}</p>
                    <p>إحصاء الملف: ${witnesses.length} شهود ومشتبه بهم • ${evidences.length} أدلة مادية قابلة للفحص</p>
                </div>
                <div class="v6-medallions-row">${medallionsHtml}</div>
                <div class="v6-tokens-row">${tokensHtml}</div>
                <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button type="button" id="v6GoDeductionBtn" class="bq-btn-crimson px-5 py-2.5 rounded-md text-sm font-bold cursor-pointer">تقديم تقرير الاستنتاج النهائي</button>
                    <button type="button" id="v6OpenNotesBtn" class="v6-btn-brass text-xs sm:text-sm">مراجعة الملاحظات</button>
                </div>
            </div>

            <!-- Left Page: Mind Palace Deduction Web -->
            <div class="v6-mind-palace">
                <div>
                    <div class="v6-mp-header">
                        <span class="font-victorian text-lg font-bold text-brass-300">مصفوفة الاستنتاج: قصر العقل</span>
                        <span class="bq-brass-plate text-xs font-mono" dir="ltr">MIND PALACE</span>
                    </div>
                    <div class="v6-mp-svg-wrap">
                        <svg viewBox="0 0 600 265" class="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                            ${linesSvg}
                            ${nodesSvg}
                        </svg>
                    </div>
                </div>
                <div id="v6MpReadout" class="v6-mp-readout">
                    انقر على أي عقدة مضيئة في شبكة «قصر العقل» أو على أي أيقونة دليل دائرية لمعاينة الرابط الاستنتاجي فوراً.
                </div>
            </div>
        `;

        addCorners(deck.querySelector('.v6-casebook-page'), 'bq-corners-md');
        addCorners(deck.querySelector('.v6-mind-palace'), 'bq-corners-md');

        // Interactive bindings
        const readout = deck.querySelector('#v6MpReadout');
        deck.querySelectorAll('.v6-mp-node').forEach(g => {
            g.addEventListener('click', () => {
                const idx = Number(g.dataset.mpIdx);
                if (mpNodes[idx]) readout.textContent = mpNodes[idx].detail;
            });
        });
        deck.querySelectorAll('.v6-evidence-token').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.evIdx);
                if (evidences[idx]) readout.textContent = `${evidences[idx].code} — ${evidences[idx].name}: ${evidences[idx].desc}`;
            });
        });
        deck.querySelectorAll('.v6-witness-medallion').forEach(btn => {
            btn.addEventListener('click', () => clickDossierTabByKeyword('الشهود'));
        });
        deck.querySelector('#v6GoDeductionBtn')?.addEventListener('click', () => clickDossierTabByKeyword('الاستنتاج'));
        deck.querySelector('#v6OpenNotesBtn')?.addEventListener('click', () => {
            const padBtn = document.getElementById('scratchpadToggleBtn') || document.querySelector('[onclick*="Scratchpad"]');
            if (padBtn) padBtn.click();
        });

        // Bottom Hotkey Bar (once)
        if (!document.getElementById('v6HotkeyBar')) {
            const bar = document.createElement('div');
            bar.id = 'v6HotkeyBar';
            bar.className = 'v6-hotkey-bar';
            bar.innerHTML = `
                <span><span class="v6-kbd">Tab</span> مفكرة المحقق</span>
                <span><span class="v6-kbd">E</span> مخزن الأدلة</span>
                <span><span class="v6-kbd">M</span> مصفوفة الاستنتاج</span>
                <span><span class="v6-kbd">Esc</span> إغلاق النوافذ</span>
            `;
            dossier.appendChild(bar);
        }
    }

    // Keyboard shortcuts when inside a case
    document.addEventListener('keydown', e => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        const dossier = document.getElementById('caseDossierView');
        if (!dossier || dossier.classList.contains('hidden')) return;
        if (e.key === 'e' || e.key === 'E' || e.key === 'ث') {
            clickDossierTabByKeyword('الأدلة');
        } else if (e.key === 'm' || e.key === 'M' || e.key === 'ة') {
            clickDossierTabByKeyword('الاستنتاج');
        }
    });

    function runAll() {
        upgradeArchiveScreen();
        buildWorkbenchDeck();
    }

    document.addEventListener('DOMContentLoaded', () => {
        runAll();
        const obs = new MutationObserver(() => runAll());
        obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    });
})();
