// =====================================================================
        // 1. ARCHIVE VOLUMES DEFINITION (5 VOLUMES x 20 CASES = 100 CASES)
        // =====================================================================
        

        // =====================================================================
        // 2. FIVE DEEPLY WRITTEN OPEN VICTORIAN CASES (NO PRE-WRITTEN SOLUTIONS!)
        // =====================================================================
        

        

        // =====================================================================
        // 3. STATE MANAGEMENT & LOCAL STORAGE PERSISTENCE
        // =====================================================================
        const STORAGE_KEYS = {
            CASES: 'sherlock_221b_cases_v2',
            WITNESS_TAGS: 'sherlock_221b_wtags_v2',
            EVIDENCE_TAGS: 'sherlock_221b_etags_v2',
            TIMELINE_PINS: 'sherlock_221b_tpins_v2',
            REPORTS: 'sherlock_221b_reports_v2',
            SCRATCHPAD: 'sherlock_221b_notes_v2'
        };

        let casesArchive = [];
        let witnessTags = {};      // { "CASE-101_W1": "contradiction" }
        let evidenceTags = {};     // { "CASE-101_EV-01": "decisive" }
        let timelinePins = {};     // { "CASE-101_2": true }
        let savedReports = {};     // { "CASE-101": { culprit, accomplice, motive, contradiction, evidenceIds, explanation, updatedAt } }
        let scratchpadNotes = {};  // { "CASE-101": "..." }

        let activeCaseId = null;
        let hideMotivesMode = false;
        let onlyPinnedTimelineMode = false;

        function initSherlockApp() {
            try {
                const rawCases = localStorage.getItem(STORAGE_KEYS.CASES);
                casesArchive = rawCases ? JSON.parse(rawCases) : [...INITIAL_VICTORIAN_CASES];
                if (!rawCases) localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(casesArchive));

                witnessTags = JSON.parse(localStorage.getItem(STORAGE_KEYS.WITNESS_TAGS) || '{}');
                evidenceTags = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVIDENCE_TAGS) || '{}');
                timelinePins = JSON.parse(localStorage.getItem(STORAGE_KEYS.TIMELINE_PINS) || '{}');
                savedReports = JSON.parse(localStorage.getItem(STORAGE_KEYS.REPORTS) || '{}');
                scratchpadNotes = JSON.parse(localStorage.getItem(STORAGE_KEYS.SCRATCHPAD) || '{}');
            } catch (err) {
                console.warn("Storage fallback triggered:", err);
                casesArchive = [...INITIAL_VICTORIAN_CASES];
            }

            updateGlobalStats();
            renderVolumesRoadmap();
            renderCasesCatalog();
        }

        function persistAll() {
            try {
                localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(casesArchive));
                localStorage.setItem(STORAGE_KEYS.WITNESS_TAGS, JSON.stringify(witnessTags));
                localStorage.setItem(STORAGE_KEYS.EVIDENCE_TAGS, JSON.stringify(evidenceTags));
                localStorage.setItem(STORAGE_KEYS.TIMELINE_PINS, JSON.stringify(timelinePins));
                localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(savedReports));
                localStorage.setItem(STORAGE_KEYS.SCRATCHPAD, JSON.stringify(scratchpadNotes));
            } catch (e) {
                console.warn("Unable to save to localStorage", e);
            }
        }

        function updateGlobalStats() {
            const total = casesArchive.length;
            const submitted = Object.keys(savedReports).filter(id => casesArchive.some(c => c.id === id)).length;
            document.getElementById('reportsSubmittedCount').textContent = `${submitted} / ${total}`;
            document.getElementById('totalArchiveFilesCount').textContent = total;
            const stTotal = document.getElementById('heroStatTotal');
            const stSolved = document.getElementById('heroStatSolved');
            if (stTotal) stTotal.textContent = total;
            if (stSolved) {
                const solvedCount = (typeof immersion !== 'undefined' && immersion.solved)
                    ? Object.keys(immersion.solved).length : submitted;
                stSolved.textContent = solvedCount;
            }
        }

        function showToast(msg) {
            const box = document.getElementById('toastNotification');
            const text = document.getElementById('toastText');
            text.textContent = msg;
            box.classList.remove('hidden');
            clearTimeout(window._sherlockToastTimer);
            window._sherlockToastTimer = setTimeout(() => {
                box.classList.add('hidden');
            }, 4200);
        }

        // =====================================================================
        // 4. ARCHIVE CATALOG & VOLUMES ROADMAP RENDERING
        // =====================================================================
        function renderVolumesRoadmap() {
            const container = document.getElementById('volumesGrid');
            container.innerHTML = ARCHIVE_VOLUMES.map(v => {
                const countInArchive = casesArchive.filter(c => c.category === v.category).length;
                const pct = Math.min(100, Math.round((countInArchive / v.target) * 100));
                return `
                    <div onclick="filterByVolume('${v.category}')" class="bg-midnight-900/90 hover:bg-midnight-800 border border-brass-500/25 hover:border-brass-400/60 rounded-lg p-3.5 cursor-pointer transition-all space-y-2">
                        <div class="flex items-center justify-between text-[11px]">
                            <span class="font-bold text-brass-400">${v.vol}</span>
                            <span class="font-mono text-slate-400">${countInArchive} / ${v.target}</span>
                        </div>
                        <h4 class="font-victorian text-base font-bold text-ivory-100 leading-snug">${v.category}</h4>
                        <p class="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">${v.desc}</p>
                        <div class="w-full h-1.5 bg-midnight-950 rounded-full overflow-hidden">
                            <div class="vol-progress-bar h-full bg-gradient-to-l from-brass-300 to-brass-600 rounded-full" style="width: ${pct}%"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function filterByVolume(category) {
            document.getElementById('filterCategory').value = category;
            renderCasesCatalog();
            showToast(`تمت تصفية الأرشيف لعرض ملفات: ${category}`);
        }

        let _searchDebounceTimer = null;
        function debouncedRenderCatalog() {
            clearTimeout(_searchDebounceTimer);
            _searchDebounceTimer = setTimeout(renderCasesCatalog, 160);
        }

        function getDifficultyBadgeClass(diff) {
            switch (diff) {
                case 'سهل': return 'bg-wax-emerald/20 text-emerald-300 border-wax-emeraldLight/45';
                case 'متوسط': return 'bg-brass-500/15 text-brass-300 border-brass-500/40';
                case 'معقد': return 'bg-amber-600/20 text-amber-300 border-amber-500/45';
                case 'صعب': return 'bg-orange-600/20 text-orange-300 border-orange-500/50';
                case 'شديد التعقيد':
                default: return 'bg-wax-crimson/25 text-red-300 border-wax-crimsonLight/50';
            }
        }

        function renderCasesCatalog() {
            const grid = document.getElementById('casesCardsGrid');
            const query = document.getElementById('archiveSearchInput').value.trim().toLowerCase();
            const cat = document.getElementById('filterCategory').value;
            const diff = document.getElementById('filterDifficulty').value;
            const status = document.getElementById('filterStatus').value;

            const filtered = casesArchive.filter(c => {
                const hasReport = Boolean(savedReports[c.id]);
                const matchCat = cat === 'all' || c.category === cat;
                const matchDiff = diff === 'all' || c.difficulty === diff;
                const matchStatus = status === 'all' ||
                    (status === 'submitted' && hasReport) ||
                    (status === 'open' && !hasReport);

                const searchableBlob = [
                    c.id, c.title, c.subtitle, c.dateLocation, c.category,
                    c.searchKeywords || '',
                    ...(c.witnesses || []).map(w => `${w.name} ${w.role} ${w.testimony}`),
                    ...(c.evidence || []).map(e => `${e.name} ${e.location} ${e.desc}`)
                ].join(' ').toLowerCase();

                const matchQuery = !query || searchableBlob.includes(query);
                return matchCat && matchDiff && matchStatus && matchQuery;
            });

            if (filtered.length === 0) {
                grid.innerHTML = `
                    <div class="col-span-full parchment-card rounded-xl p-12 text-center space-y-3">
                        <p class="font-victorian text-2xl text-brass-400">لا توجد ملفات تطابق معايير البحث الحالية</p>
                        <p class="text-xs text-slate-400">جرّب مسح كلمات البحث أو إعادة ضبط مرشحات التصنيف.</p>
                        <button onclick="resetCatalogFilters()" class="px-4 py-2 rounded bg-brass-500/20 border border-brass-500/40 text-xs text-brass-300 cursor-pointer">
                            إظهار كافة ملفات الأرشيف
                        </button>
                    </div>
                `;
                return;
            }

            const isUnfiltered = !query && cat === 'all' && diff === 'all' && status === 'all';
            grid.innerHTML = filtered.map((c, idx) => {
                const hasReport = Boolean(savedReports[c.id]);
                const waxClass = hasReport ? 'wax-seal-emerald' : 'wax-seal-crimson';
                const waxLabel = hasReport ? 'تم تقديم التقرير' : 'قيد التحقيق';
                const diffClass = getDifficultyBadgeClass(c.difficulty);
                const featured = isUnfiltered && idx === 0;

                return `
                    <article onclick="openCaseDossier('${c.id}')" class="group parchment-card gaslamp-surface case-card-interactive brass-corner-accent ${featured ? 'case-card-featured md:col-span-2 lg:col-span-2' : ''} rounded-xl p-5 sm:p-6 flex flex-col justify-between cursor-pointer">
                        <div class="space-y-3.5">
                            <div class="flex items-center justify-between gap-2">
                                <div class="flex items-center gap-2">
                                    <span class="font-mono text-xs px-2.5 py-0.5 rounded bg-midnight-950/90 border border-brass-500/40 text-brass-400 font-bold tracking-wider">
                                        ${c.id}
                                    </span>
                                    ${featured ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-brass-500/20 text-brass-300 border border-brass-500/40">ملف مميز</span>' : ''}
                                </div>
                                <span class="text-[11px] px-3 py-0.5 rounded-full font-bold ${waxClass}">
                                    ${waxLabel}
                                </span>
                            </div>

                            <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span class="px-2.5 py-0.5 rounded bg-midnight-950/80 border border-brass-500/20 text-ivory-200">${c.category}</span>
                                <span class="px-2.5 py-0.5 rounded border font-semibold ${diffClass}">${c.difficulty}</span>
                            </div>

                            <div>
                                <p class="text-[11px] text-brass-400/90 mb-1">${c.dateLocation}</p>
                                <h3 class="font-victorian ${featured ? 'text-2xl sm:text-3xl' : 'text-2xl'} font-bold text-ivory-100 group-hover:text-brass-300 transition-colors leading-snug">
                                    ${c.title}
                                </h3>
                            </div>

                            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed ${featured ? 'line-clamp-3 max-w-2xl' : 'line-clamp-3'}">
                                ${c.subtitle}
                            </p>
                        </div>

                        <div class="pt-4 mt-5 border-t border-brass-500/20 flex items-center justify-between text-xs">
                            <div class="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
                                <span>الشهود: ${(c.witnesses && c.witnesses.length) || c.witnessCount || 0}</span>
                                <span>•</span>
                                <span>الأدلة: ${(c.evidence && c.evidence.length) || c.evidenceCount || 0}</span>
                            </div>
                            <span class="font-bold text-brass-400 group-hover:-translate-x-1 transition-transform flex items-center gap-1.5">
                                <span>فتح الملف</span>
                                <span>&larr;</span>
                            </span>
                        </div>
                    </article>
                `;
            }).join('');
            if (window.ZilalAnimations) window.ZilalAnimations.animateCaseCards();
        }

        function resetCatalogFilters() {
            document.getElementById('archiveSearchInput').value = '';
            document.getElementById('filterCategory').value = 'all';
            document.getElementById('filterDifficulty').value = 'all';
            document.getElementById('filterStatus').value = 'all';
            renderCasesCatalog();
        }

        // =====================================================================
        // 5. NAVIGATION & CASE DOSSIER VIEW INITIALIZATION
        // =====================================================================
        function navigateToArchive() {
            const doNav = () => {
                activeCaseId = null;
                document.getElementById('caseDossierView').classList.add('hidden');
                document.getElementById('detectiveScratchpad').classList.add('hidden');
                document.getElementById('archiveCatalogView').classList.remove('hidden');
                updateGlobalStats();
                renderVolumesRoadmap();
                renderCasesCatalog();
                window.scrollTo({ top: 0, behavior: 'auto' });
            };
            if (activeCaseId && window.ZilalAnimations) {
                window.ZilalAnimations.playDossierCurtain('221B ARCHIVE', 'العودة إلى ملفات لندن المنسية', doNav);
            } else {
                doNav();
            }
        }

        const _pendingCaseLoads = {};
        window.__registerCaseDetail = function (fullCase) {
            if (!fullCase || !fullCase.id) return;
            const target = casesArchive.find(item => item.id === fullCase.id);
            if (target) {
                Object.assign(target, fullCase, { _lazy: false, _loaded: true });
                if (typeof applySealedSolutionsTo === 'function') {
                    applySealedSolutionsTo([target]);
                }
            }
            if (_pendingCaseLoads[fullCase.id]) {
                _pendingCaseLoads[fullCase.id].resolve(target || fullCase);
                delete _pendingCaseLoads[fullCase.id];
            }
        };

        function loadCaseDetail(caseObj) {
            if (!caseObj || (caseObj.narrative && (!caseObj._lazy || caseObj._loaded))) {
                return Promise.resolve(caseObj);
            }
            if (_pendingCaseLoads[caseObj.id]) {
                return _pendingCaseLoads[caseObj.id].promise;
            }
            let resolveFn, rejectFn;
            const promise = new Promise((resolve, reject) => {
                resolveFn = resolve;
                rejectFn = reject;
            });
            _pendingCaseLoads[caseObj.id] = { promise, resolve: resolveFn, reject: rejectFn };

            const script = document.createElement('script');
            script.src = `js/data/cases/${encodeURIComponent(caseObj.id)}.js`;
            script.onerror = () => {
                delete _pendingCaseLoads[caseObj.id];
                rejectFn(new Error(`Failed to load case ${caseObj.id}`));
            };
            document.head.appendChild(script);
            return promise;
        }

        async function openCaseDossier(caseId) {
            const c = casesArchive.find(item => item.id === caseId);
            if (!c) return;

            try {
                await loadCaseDetail(c);
            } catch (err) {
                console.error(err);
                if (typeof showToast === 'function') {
                    showToast('تعذّر تحميل تفاصيل الملف المطلوب. تحقق من اتصالك ثم أعد المحاولة.');
                }
                return;
            }

            const reveal = () => {
                activeCaseId = c.id;
                document.getElementById('archiveCatalogView').classList.add('hidden');
                document.getElementById('caseDossierView').classList.remove('hidden');
                _populateCaseDossier(c);
                window.scrollTo({ top: 0, behavior: 'auto' });
            };

            if (window.ZilalAnimations) {
                window.ZilalAnimations.playDossierCurtain(`${c.id} // ${c.category}`, c.title, reveal);
            } else {
                reveal();
            }
        }

        function _populateCaseDossier(c) {

            // Populate Dossier Header
            document.getElementById('dossierCodeBadge').textContent = c.id;
            document.getElementById('dossierCategoryBadge').textContent = c.category;
            document.getElementById('dossierDateLocation').textContent = c.dateLocation;
            document.getElementById('dossierTitle').textContent = c.title;
            document.getElementById('dossierSubtitle').textContent = c.subtitle;

            const diffBadge = document.getElementById('dossierDifficultyBadge');
            diffBadge.textContent = c.difficulty;
            diffBadge.className = `text-xs px-2.5 py-1 rounded border font-semibold ${getDifficultyBadgeClass(c.difficulty)}`;

            updateDossierSealUI(c.id);

            // Populate Tab 1: Crime Scene & Interactive SVG Floorplan
            document.getElementById('sceneNarrative').textContent = c.narrative;
            document.getElementById('sceneWeather').textContent = c.weather;
            document.getElementById('sceneForensic').textContent = c.forensicNotes;
            renderInteractiveFloorplan(c);

            // Populate Tab 2: Witnesses
            renderWitnessesTab();

            // Populate Tab 3: Comparison Selectors
            setupComparisonSelectors(c);

            // Populate Tab 4: Timeline
            renderTimelineTab();

            // Populate Tab 5: Evidence Locker
            renderEvidenceTab();

            // Populate Tab 6: Relationship Matrix & Deduction Report Builder
            renderRelationshipsAndReportTab(c);

            // Load Scratchpad Note for this Case
            document.getElementById('scratchpadTextarea').value = scratchpadNotes[c.id] || '';

            // Default to Tab 1
            switchDossierTab('scene');
            if (window.ZilalAnimations) window.ZilalAnimations.animateDossierOpen();
        }

        function updateDossierSealUI(caseId) {
            const hasReport = Boolean(savedReports[caseId]);
            const topSeal = document.getElementById('dossierWaxSeal');
            const formSeal = document.getElementById('reportStatusIndicator');

            if (hasReport) {
                topSeal.textContent = 'تم تقديم التقرير';
                topSeal.className = 'text-xs px-3 py-1 rounded-full font-bold wax-seal-emerald';
                formSeal.textContent = `مُعتمد ومختوم (${savedReports[caseId].updatedAt})`;
                formSeal.className = 'text-xs px-3 py-1 rounded-full wax-seal-emerald font-bold';
            } else {
                topSeal.textContent = 'قيد التحقيق';
                topSeal.className = 'text-xs px-3 py-1 rounded-full font-bold wax-seal-crimson';
                formSeal.textContent = 'ملف مفتوح — بانتظار استنتاجك';
                formSeal.className = 'text-xs px-3 py-1 rounded-full wax-seal-crimson font-bold';
            }
        }

        function switchDossierTab(tabKey) {
            document.querySelectorAll('.dossier-panel').forEach(p => p.classList.add('hidden'));
            document.querySelectorAll('.dossier-tab-btn').forEach(b => {
                b.classList.remove('dossier-tab-active');
                b.classList.add('text-slate-400');
                b.setAttribute('aria-selected', 'false');
            });

            const panel = document.getElementById(`dpanel-${tabKey}`);
            const btn = document.getElementById(`dtab-${tabKey}`);
            if (panel) panel.classList.remove('hidden');
            if (btn) {
                btn.classList.add('dossier-tab-active');
                btn.classList.remove('text-slate-400');
                btn.setAttribute('aria-selected', 'true');
            }
            if (window.ZilalAnimations) window.ZilalAnimations.animateTabSwitch(panel, btn);
        }

        // =====================================================================
        // 6. TAB 1: INTERACTIVE SVG CRIME SCENE FLOORPLAN
        // =====================================================================
        function renderInteractiveFloorplan(c) {
            const container = document.getElementById('floorplanSvgContainer');
            const fp = c.floorplan;
            if (!fp || !fp.svgContent) {
                container.innerHTML = `<p class="text-xs text-slate-400 p-6 text-center">لا يتوفر مخطط هندسي مرفق لهذا الملف.</p>`;
                return;
            }

            // Inject base SVG and append interactive numbered pins dynamically inside the <svg>
            const parser = new DOMParser();
            const doc = parser.parseFromString(fp.svgContent, 'image/svg+xml');
            const svgEl = doc.querySelector('svg');

            if (svgEl && fp.pins) {
                fp.pins.forEach((pin, idx) => {
                    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                    g.setAttribute('class', `floorplan-pin ${idx === 0 ? 'floorplan-pin-active' : ''}`);
                    g.setAttribute('id', `fp-pin-${pin.id}`);
                    g.setAttribute('onclick', `selectFloorplanPin(${pin.id})`);

                    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                    circle.setAttribute('class', 'pin-ring');
                    circle.setAttribute('cx', pin.x);
                    circle.setAttribute('cy', pin.y);
                    circle.setAttribute('r', '14');
                    circle.setAttribute('fill', '#11151e');
                    circle.setAttribute('stroke', '#c8a152');
                    circle.setAttribute('stroke-width', '2');

                    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    text.setAttribute('x', pin.x);
                    text.setAttribute('y', pin.y + 4);
                    text.setAttribute('text-anchor', 'middle');
                    text.setAttribute('fill', '#f7f2e7');
                    text.setAttribute('font-size', '11');
                    text.setAttribute('font-weight', 'bold');
                    text.textContent = pin.id;

                    g.appendChild(circle);
                    g.appendChild(text);
                    svgEl.appendChild(g);
                });
                container.innerHTML = '';
                container.appendChild(svgEl);

                if (fp.pins.length > 0) {
                    selectFloorplanPin(fp.pins[0].id);
                }
            }
        }

        function selectFloorplanPin(pinId) {
            const c = casesArchive.find(item => item.id === activeCaseId);
            if (!c || !c.floorplan) return;
            const pin = c.floorplan.pins.find(p => p.id === pinId);
            if (!pin) return;

            document.querySelectorAll('.floorplan-pin').forEach(el => el.classList.remove('floorplan-pin-active'));
            document.querySelectorAll('.pin-radar-ring').forEach(el => el.remove());
            const activePinEl = document.getElementById(`fp-pin-${pinId}`);
            if (activePinEl) {
                activePinEl.classList.add('floorplan-pin-active');
                const radar = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                radar.setAttribute('class', 'pin-radar-ring');
                radar.setAttribute('cx', pin.x);
                radar.setAttribute('cy', pin.y);
                radar.setAttribute('r', '14');
                activePinEl.insertBefore(radar, activePinEl.firstChild);
            }

            document.getElementById('pinTitle').textContent = `نقطة المعاينة #${pin.id} — ${pin.label}`;
            document.getElementById('pinCoords').textContent = pin.sector;
            document.getElementById('pinDescription').textContent = pin.detail;
            if (window.ZilalAnimations) window.ZilalAnimations.animatePinInspection();
        }

        // =====================================================================
        // 7. TAB 2: WITNESSES & SUSPECTS WITH DETECTIVE TAGGING
        // =====================================================================
        const WITNESS_TAG_META = {
            untagged: { label: "غير مصنف", badge: "bg-midnight-900 text-slate-400 border-slate-700" },
            contradiction: { label: "تناقض مرصود", badge: "bg-wax-crimson/30 text-red-300 border-wax-crimsonLight" },
            suspicious: { label: "مشكوك فيه", badge: "bg-amber-600/25 text-amber-300 border-amber-500/50" },
            trusted: { label: "موثوق", badge: "bg-wax-emerald/30 text-emerald-300 border-wax-emeraldLight" },
            cleared: { label: "مستبعد", badge: "bg-slate-800 text-slate-500 border-slate-700 line-through" }
        };

        function toggleMotivesVisibility() {
            hideMotivesMode = !hideMotivesMode;
            const btn = document.getElementById('toggleMotivesBtn');
            btn.textContent = hideMotivesMode ? 'إظهار الدوافع الخفية' : 'إخفاء الدوافع الخفية (للقراءة المحايدة)';
            renderWitnessesTab();
        }

        function setWitnessTag(witnessId, tagValue) {
            const key = `${activeCaseId}_${witnessId}`;
            if (tagValue === 'untagged') {
                delete witnessTags[key];
            } else {
                witnessTags[key] = tagValue;
            }
            persistAll();
            renderWitnessesTab();
            renderWitnessComparison();
        }

        function renderWitnessesTab() {
            const c = casesArchive.find(item => item.id === activeCaseId);
            if (!c) return;

            const filterVal = document.getElementById('witnessTagFilter').value;
            const grid = document.getElementById('witnessesGrid');

            const filtered = c.witnesses.filter(w => {
                const currentTag = witnessTags[`${c.id}_${w.id}`] || 'untagged';
                return filterVal === 'all' || currentTag === filterVal;
            });

            if (filtered.length === 0) {
                grid.innerHTML = `<div class="col-span-full parchment-card rounded-xl p-8 text-center text-xs text-slate-400">لا يوجد شهود ضمن هذا التصنيف حالياً.</div>`;
                return;
            }

            const borderAccents = {
                untagged: 'border-s-4 border-s-brass-500/40',
                contradiction: 'border-s-4 border-s-wax-crimsonLight',
                suspicious: 'border-s-4 border-s-amber-400',
                trusted: 'border-s-4 border-s-wax-emeraldLight',
                cleared: 'border-s-4 border-s-slate-600'
            };
            grid.innerHTML = filtered.map(w => {
                const currentTag = witnessTags[`${c.id}_${w.id}`] || 'untagged';
                const meta = WITNESS_TAG_META[currentTag];
                const isCleared = currentTag === 'cleared';
                const initial = (w.name || '؟').replace(/^(السيد|السيدة|الآنسة|اللورد|الليدي|د\.|السير|الكولونيل|الكابتن|البروفيسور|العقيد|القس)\s+/,'').trim().charAt(0) || '؟';

                return `
                    <article class="parchment-card gaslamp-surface rounded-xl p-5 space-y-3.5 ${borderAccents[currentTag] || ''} ${isCleared ? 'opacity-65' : ''}">
                        <div class="flex flex-wrap items-start justify-between gap-2 border-b border-brass-500/20 pb-3">
                            <div class="flex items-center gap-3">
                                <span class="witness-monogram" aria-hidden="true">${initial}</span>
                                <div>
                                    <div class="flex items-center gap-2">
                                        <span class="font-mono text-xs text-brass-400 bg-midnight-950 px-2 py-0.5 rounded border border-brass-500/30">${w.id}</span>
                                        <h4 class="font-victorian text-xl font-bold text-ivory-100">${w.name}</h4>
                                    </div>
                                    <p class="text-xs text-brass-300/90 mt-0.5">${w.role}</p>
                                </div>
                            </div>

                            <!-- Detective Tag Selector -->
                            <select onchange="setWitnessTag('${w.id}', this.value)" class="text-xs rounded px-2.5 py-1 border font-semibold cursor-pointer focus:outline-none ${meta.badge}">
                                <option value="untagged" ${currentTag === 'untagged' ? 'selected' : ''}>وسم: غير مصنف</option>
                                <option value="contradiction" ${currentTag === 'contradiction' ? 'selected' : ''}>تناقض مرصود</option>
                                <option value="suspicious" ${currentTag === 'suspicious' ? 'selected' : ''}>مشكوك فيه</option>
                                <option value="trusted" ${currentTag === 'trusted' ? 'selected' : ''}>موثوق</option>
                                <option value="cleared" ${currentTag === 'cleared' ? 'selected' : ''}>مستبعد</option>
                            </select>
                        </div>

                        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
                            <div class="bg-midnight-900/90 border-r-2 border-r-brass-400 p-3 rounded-l">
                                <span class="block text-[11px] font-bold text-brass-400 mb-1">نص الإفادة الرسمية:</span>
                                <p class="text-ivory-200">«${w.testimony}»</p>
                            </div>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                                <div class="bg-midnight-900/60 border border-brass-500/15 rounded p-2.5">
                                    <span class="font-bold text-slate-300 block mb-0.5">حجة الغياب المعلنة:</span>
                                    <span class="text-slate-400">${w.alibi}</span>
                                </div>
                                <div class="bg-midnight-900/60 border border-brass-500/15 rounded p-2.5">
                                    <span class="font-bold text-slate-300 block mb-0.5">التحقق الميداني:</span>
                                    <span class="text-slate-400">${w.corroboration}</span>
                                </div>
                            </div>

                            <div class="bg-wax-crimson/10 border border-wax-crimson/30 rounded p-2.5 text-xs ${hideMotivesMode ? 'blur-sm select-none' : ''}">
                                <span class="font-bold text-red-300">الدافع الخفي المحتمل: </span>
                                <span class="text-ivory-200">${w.motive}</span>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');
        }

        // =====================================================================
        // 8. TAB 3: SIDE-BY-SIDE TESTIMONY COMPARISON (SPLIT-VIEW)
        // =====================================================================
        function setupComparisonSelectors(c) {
            const selA = document.getElementById('compareWitnessASelect');
            const selB = document.getElementById('compareWitnessBSelect');

            const optionsHtml = c.witnesses.map(w => `<option value="${w.id}">${w.name} — (${w.role})</option>`).join('');
            selA.innerHTML = optionsHtml;
            selB.innerHTML = optionsHtml;

            if (c.witnesses.length > 1) {
                selB.selectedIndex = 1;
            }
            renderWitnessComparison();
        }

        function renderWitnessComparison() {
            const c = casesArchive.find(item => item.id === activeCaseId);
            if (!c) return;

            const idA = document.getElementById('compareWitnessASelect').value;
            const idB = document.getElementById('compareWitnessBSelect').value;
            const wA = c.witnesses.find(w => w.id === idA) || c.witnesses[0];
            const wB = c.witnesses.find(w => w.id === idB) || c.witnesses[1] || c.witnesses[0];

            const container = document.getElementById('comparisonSplitContainer');
            container.innerHTML = [wA, wB].map((w, index) => {
                const tag = witnessTags[`${c.id}_${w.id}`] || 'untagged';
                const meta = WITNESS_TAG_META[tag];
                return `
                    <div class="parchment-card victorian-frame rounded-xl p-5 space-y-4">
                        <div class="flex items-center justify-between border-b border-brass-500/25 pb-3">
                            <div>
                                <span class="text-[11px] font-mono text-brass-400">الطرف ${index === 0 ? 'أ' : 'ب'} • ${w.id}</span>
                                <h4 class="font-victorian text-2xl font-bold text-ivory-100">${w.name}</h4>
                                <p class="text-xs text-slate-400">${w.role}</p>
                            </div>
                            <span class="text-xs px-2.5 py-1 rounded border font-semibold ${meta.badge}">${meta.label}</span>
                        </div>

                        <div class="space-y-3 text-xs sm:text-sm">
                            <div class="bg-midnight-900/90 p-3.5 rounded-lg border-r-2 border-r-brass-400">
                                <span class="font-bold text-brass-300 text-xs block mb-1">الإفادة التفصيلية:</span>
                                <p class="text-ivory-100 leading-relaxed">«${w.testimony}»</p>
                            </div>

                            <div class="bg-midnight-900/60 p-3 rounded-lg border border-brass-500/20">
                                <span class="font-bold text-brass-300 text-xs block mb-1">حجة الغياب والوقت:</span>
                                <p class="text-slate-300">${w.alibi}</p>
                            </div>

                            <div class="bg-midnight-900/60 p-3 rounded-lg border border-brass-500/20">
                                <span class="font-bold text-brass-300 text-xs block mb-1">التحقق والشواهد:</span>
                                <p class="text-slate-300">${w.corroboration}</p>
                            </div>

                            <div class="bg-wax-crimson/15 p-3 rounded-lg border border-wax-crimson/35">
                                <span class="font-bold text-red-300 text-xs block mb-1">الدافع الخفي:</span>
                                <p class="text-ivory-200">${w.motive}</p>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // =====================================================================
        // 9. TAB 4: CHRONOLOGICAL TIMELINE WITH SUSPICIOUS TIMESTAMP PINNING
        // =====================================================================
        function toggleTimelinePin(index) {
            const key = `${activeCaseId}_${index}`;
            if (timelinePins[key]) {
                delete timelinePins[key];
            } else {
                timelinePins[key] = true;
            }
            persistAll();
            renderTimelineTab();
        }

        function toggleTimelineHints() {
            onlyPinnedTimelineMode = !onlyPinnedTimelineMode;
            const btn = document.getElementById('highlightTimelineBtn');
            btn.textContent = onlyPinnedTimelineMode ? 'عرض جميع أحداث الخط الزمني' : 'إبراز التوقيتات المعلّمة من قبلك فقط';
            renderTimelineTab();
        }

        function renderTimelineTab() {
            const c = casesArchive.find(item => item.id === activeCaseId);
            if (!c) return;

            const tbody = document.getElementById('timelineTableBody');
            const rows = c.timeline.map((ev, idx) => ({ ...ev, idx })).filter(ev => {
                if (!onlyPinnedTimelineMode) return true;
                return Boolean(timelinePins[`${c.id}_${ev.idx}`]);
            });

            if (rows.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">لم تقم بتمييز أي توقيتات حرجة بعد. انقر على زر الدبوس بجانب أي حدث لتمييزه.</td></tr>`;
                return;
            }

            tbody.innerHTML = rows.map(ev => {
                const isPinned = Boolean(timelinePins[`${c.id}_${ev.idx}`]);
                return `
                    <tr class="${isPinned ? 'bg-wax-crimson/15' : 'hover:bg-midnight-800/60'} transition-colors">
                        <td class="py-3 px-4">
                            <button onclick="toggleTimelinePin(${ev.idx})" title="تمييز كتوقيت مشبوه" class="px-2.5 py-1 rounded text-xs font-bold border transition-colors cursor-pointer ${isPinned ? 'bg-wax-crimson text-ivory-100 border-wax-crimsonLight' : 'bg-midnight-900 text-slate-400 border-slate-700 hover:border-brass-400'}">
                                ${isPinned ? '★ مشبوه' : '☆ تمييز'}
                            </button>
                        </td>
                        <td class="py-3 px-4 font-mono text-xs font-bold text-brass-400 whitespace-nowrap">${ev.time}</td>
                        <td class="py-3 px-4 leading-relaxed text-ivory-100">${ev.event}</td>
                        <td class="py-3 px-4 text-xs text-slate-300">${ev.location}</td>
                        <td class="py-3 px-4 text-xs text-brass-300/90">${ev.involved}</td>
                    </tr>
                `;
            }).join('');
        }

        // =====================================================================
        // 10. TAB 5: EVIDENCE LOCKER WITH RED HERRING CLASSIFICATION
        // =====================================================================
        const EVIDENCE_TAG_META = {
            inspecting: { label: "قيد الفحص", badge: "bg-midnight-900 text-slate-300 border-slate-700" },
            decisive: { label: "دليل حاسم", badge: "bg-wax-emerald/30 text-emerald-300 border-wax-emeraldLight" },
            red_herring: { label: "مضلل / Red Herring", badge: "bg-wax-crimson/30 text-red-300 border-wax-crimsonLight" }
        };

        function setEvidenceTag(evCode, val) {
            const key = `${activeCaseId}_${evCode}`;
            if (val === 'inspecting') {
                delete evidenceTags[key];
            } else {
                evidenceTags[key] = val;
            }
            persistAll();
            renderEvidenceTab();
        }

        function renderEvidenceTab() {
            const c = casesArchive.find(item => item.id === activeCaseId);
            if (!c) return;

            const filter = document.getElementById('evidenceTagFilter').value;
            const grid = document.getElementById('evidenceCardsGrid');

            const filtered = c.evidence.filter(ev => {
                const tag = evidenceTags[`${c.id}_${ev.code}`] || 'inspecting';
                return filter === 'all' || tag === filter;
            });

            if (filtered.length === 0) {
                grid.innerHTML = `<div class="col-span-full parchment-card rounded-xl p-8 text-center text-xs text-slate-400">لا توجد أدلة ضمن هذا التصنيف.</div>`;
                return;
            }

            grid.innerHTML = filtered.map(ev => {
                const tag = evidenceTags[`${c.id}_${ev.code}`] || 'inspecting';
                const meta = EVIDENCE_TAG_META[tag];
                const isRedHerring = tag === 'red_herring';

                return `
                    <div class="parchment-card gaslamp-surface rounded-xl p-5 space-y-3 ${isRedHerring ? 'evidence-card-red-herring' : (tag === 'decisive' ? 'border-s-4 border-s-wax-emeraldLight' : '')}">
                        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-brass-500/20 pb-2.5">
                            <div class="flex items-center gap-2">
                                <span class="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-midnight-900 border border-brass-500/40 text-brass-400">${ev.code}</span>
                                <h4 class="font-victorian text-xl font-bold text-ivory-100">${ev.name}</h4>
                            </div>

                            <select onchange="setEvidenceTag('${ev.code}', this.value)" class="text-xs rounded px-2.5 py-1 border font-semibold cursor-pointer focus:outline-none ${meta.badge}">
                                <option value="inspecting" ${tag === 'inspecting' ? 'selected' : ''}>قيد الفحص</option>
                                <option value="decisive" ${tag === 'decisive' ? 'selected' : ''}>دليل حاسم</option>
                                <option value="red_herring" ${tag === 'red_herring' ? 'selected' : ''}>مضلل / Red Herring</option>
                            </select>
                        </div>

                        <p class="text-xs text-brass-300">
                            <span class="font-bold">موقع العثور:</span> ${ev.location}
                        </p>
                        <p class="text-xs sm:text-sm text-ivory-200 leading-relaxed">
                            ${ev.desc}
                        </p>
                    </div>
                `;
            }).join('');
        }

        // =====================================================================
        // 11. TAB 6: RELATIONSHIP MATRIX & FINAL DEDUCTION REPORT BUILDER
        // =====================================================================
        function renderRelationshipsAndReportTab(c) {
            // 1. Relationship Matrix Table
            const relBody = document.getElementById('relationshipsTableBody');
            if (!c.relationships || c.relationships.length === 0) {
                relBody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-xs text-slate-400">لا توجد علاقات سرية مسجلة في هذا الملف.</td></tr>`;
            } else {
                relBody.innerHTML = c.relationships.map(r => `
                    <tr class="hover:bg-midnight-800/50">
                        <td class="py-3 px-4 font-bold text-ivory-100">${r.partyA}</td>
                        <td class="py-3 px-4 font-bold text-ivory-100">${r.partyB}</td>
                        <td class="py-3 px-4 text-xs font-semibold text-brass-400">${r.type}</td>
                        <td class="py-3 px-4 text-xs sm:text-sm text-slate-300 leading-relaxed">${r.detail}</td>
                    </tr>
                `).join('');
            }

            // 2. Populate Culprit Dropdown
            const culpritSel = document.getElementById('reportCulpritInput');
            culpritSel.innerHTML = `<option value="">-- اختر المتهم الرئيسي --</option>` +
                c.witnesses.map(w => `<option value="${w.name}">${w.name} (${w.role})</option>`).join('') +
                `<option value="طرف خارجي غير مدرج">طرف خارجي غير مدرج في القائمة</option>`;

            // 3. Populate Evidence Checkboxes
            const evContainer = document.getElementById('reportEvidenceCheckboxes');
            const existingReport = savedReports[c.id] || {};
            const checkedIds = existingReport.evidenceIds || [];

            evContainer.innerHTML = c.evidence.map(ev => `
                <label class="flex items-center gap-2.5 p-2.5 rounded-lg bg-midnight-900/90 border border-brass-500/25 hover:border-brass-400/60 cursor-pointer text-xs">
                    <input type="checkbox" name="reportEvidenceBox" value="${ev.code}" ${checkedIds.includes(ev.code) ? 'checked' : ''} class="accent-brass-500">
                    <span class="font-mono font-bold text-brass-400">${ev.code}</span>
                    <span class="text-ivory-200 truncate">${ev.name}</span>
                </label>
            `).join('');

            // 4. Fill Saved Report Values if Any
            document.getElementById('reportCulpritInput').value = existingReport.culprit || '';
            document.getElementById('reportAccompliceInput').value = existingReport.accomplice || '';
            document.getElementById('reportMotiveInput').value = existingReport.motive || '';
            document.getElementById('reportContradictionInput').value = existingReport.contradiction || '';
            document.getElementById('reportExplanationInput').value = existingReport.explanation || '';
        }

        function saveDeductionReport(e) {
            e.preventDefault();
            if (!activeCaseId) return;

            const culprit = document.getElementById('reportCulpritInput').value;
            const accomplice = document.getElementById('reportAccompliceInput').value.trim();
            const motive = document.getElementById('reportMotiveInput').value.trim();
            const contradiction = document.getElementById('reportContradictionInput').value.trim();
            const explanation = document.getElementById('reportExplanationInput').value.trim();
            const evidenceIds = Array.from(document.querySelectorAll('input[name="reportEvidenceBox"]:checked')).map(cb => cb.value);

            const now = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });

            savedReports[activeCaseId] = {
                culprit,
                accomplice,
                motive,
                contradiction,
                evidenceIds,
                explanation,
                updatedAt: now
            };

            persistAll();
            updateGlobalStats();
            updateDossierSealUI(activeCaseId);
            showToast("تم ختم تقرير الاستنتاج بالشمع الأخضر وحفظه في أرشيف 221B!");
        }

        function clearCurrentReport() {
            if (!activeCaseId) return;
            delete savedReports[activeCaseId];
            persistAll();
            updateGlobalStats();
            updateDossierSealUI(activeCaseId);
            document.getElementById('deductionReportForm').reset();
            showToast("تم مسح مسودة التقرير وإعادة الملف إلى حالة 'قيد التحقيق'.");
        }

        function copyDeductionReport() {
            const c = casesArchive.find(item => item.id === activeCaseId);
            if (!c) return;

            const culprit = document.getElementById('reportCulpritInput').value || 'غير محدد';
            const accomplice = document.getElementById('reportAccompliceInput').value.trim() || 'لا يوجد';
            const motive = document.getElementById('reportMotiveInput').value.trim() || 'غير محدد';
            const contradiction = document.getElementById('reportContradictionInput').value.trim() || 'غير محدد';
            const explanation = document.getElementById('reportExplanationInput').value.trim() || 'لم يُكتب الشرح بعد.';
            const evidenceIds = Array.from(document.querySelectorAll('input[name="reportEvidenceBox"]:checked')).map(cb => cb.value).join('، ') || 'لا يوجد';

            const formattedText = [
                `=========================================`,
                `تقرير استنتاج جنائي — ظلال بيكر ستريت (221B)`,
                `القضية: [${c.id}] ${c.title}`,
                `التصنيف: ${c.category}`,
                `=========================================`,
                `• المتهم الرئيسي: ${culprit}`,
                `• الشريك / المتواطئ: ${accomplice}`,
                `• الدافع الحقيقي: ${motive}`,
                `• التناقض الحاسم: ${contradiction}`,
                `• الأدلة الداعمة: ${evidenceIds}`,
                `-----------------------------------------`,
                `شرح الاستنتاج وإعادة بناء الجريمة:`,
                `${explanation}`,
                `=========================================`
            ].join('\n');

            // Safe iFrame-compatible clipboard copy
            const tempArea = document.createElement('textarea');
            tempArea.value = formattedText;
            tempArea.style.position = 'fixed';
            tempArea.style.opacity = '0';
            document.body.appendChild(tempArea);
            tempArea.select();
            try {
                document.execCommand('copy');
                showToast("تم نسخ نص تقرير الاستنتاج بالكامل إلى الحافظة لمشاركته.");
            } catch (err) {
                showToast("تعذر النسخ التلقائي؛ يمكنك تحديد النص من النموذج مباشرة.");
            }
            document.body.removeChild(tempArea);
        }

        // =====================================================================
        // 12. DETECTIVE SCRATCHPAD (مفكرة المحقق)
        // =====================================================================
        function toggleScratchpad() {
            const pad = document.getElementById('detectiveScratchpad');
            pad.classList.toggle('hidden');
        }

        function saveScratchpadNote() {
            if (!activeCaseId) return;
            scratchpadNotes[activeCaseId] = document.getElementById('scratchpadTextarea').value;
            persistAll();
            const status = document.getElementById('scratchpadSavedStatus');
            status.textContent = 'جاري الحفظ...';
            clearTimeout(window._padSaveTimer);
            window._padSaveTimer = setTimeout(() => {
                status.textContent = 'محفوظ تلقائياً ✓';
            }, 500);
        }

        // =====================================================================
        // 13. EXPANDING ARCHIVE: ADD MANUAL CASE OR BULK IMPORT JSON (100 CASES)
        // =====================================================================
        function openImportModal() {
            document.getElementById('importCaseModal').classList.remove('hidden');
        }

        function closeImportModal() {
            document.getElementById('importCaseModal').classList.add('hidden');
        }

        function switchModalTab(mode) {
            const jsonPanel = document.getElementById('mpanel-json');
            const manualPanel = document.getElementById('manualAddCaseForm');
            const btnJson = document.getElementById('mtab-json');
            const btnManual = document.getElementById('mtab-manual');

            if (mode === 'json') {
                jsonPanel.classList.remove('hidden');
                manualPanel.classList.add('hidden');
                btnJson.className = 'px-3.5 py-1.5 rounded text-xs font-bold bg-brass-500/20 text-brass-300 border border-brass-500/40 cursor-pointer';
                btnManual.className = 'px-3.5 py-1.5 rounded text-xs font-semibold text-slate-400 hover:text-ivory-100 cursor-pointer';
            } else {
                manualPanel.classList.remove('hidden');
                jsonPanel.classList.add('hidden');
                btnManual.className = 'px-3.5 py-1.5 rounded text-xs font-bold bg-brass-500/20 text-brass-300 border border-brass-500/40 cursor-pointer';
                btnJson.className = 'px-3.5 py-1.5 rounded text-xs font-semibold text-slate-400 hover:text-ivory-100 cursor-pointer';
            }
        }

        function fillSampleJsonTemplate() {
            const sample = [
                {
                    id: `CASE-${101 + casesArchive.length}`,
                    title: "لغز جرس الكنيسة الصامت في ريف ديفون",
                    category: "التناقض الزمني",
                    difficulty: "معقد",
                    dateLocation: "4 نوفمبر 1890 — قرية دارتمور، ديفون",
                    subtitle: "اختفاء مخطوطة أبرشية نادرة أثناء قداس المساء، وشاهد يدعي سماعه دقات الجرس رغم كسر اللسان الحديدي للجرس قبلها بساعة.",
                    narrative: "أثناء هبوب الضباب الكثيف على قرية دارتمور، أبلغ القس توماس عن اختفاء المخطوطة اللاتينية من خزانة الكنيسة الخشبية...",
                    weather: "ضباب كثيف ورطوبة عالية دون أمطار.",
                    forensicNotes: "قفل الخزانة فُتح بمفتاح مطابق دون كسر.",
                    floorplan: {
                        title: "مخطط كنيسة دارتمور",
                        pins: [
                            { id: 1, x: 350, y: 175, label: "خزانة المخطوطات", sector: "الجناح الشرقي", detail: "وُجدت آثار شمع أزرق قرب القفل." }
                        ],
                        svgContent: `<svg viewBox="0 0 700 300" class="w-full h-auto" fill="none"><rect x="100" y="40" width="500" height="220" fill="#0d1118" stroke="#c8a152" stroke-width="2"/><text x="350" y="155" text-anchor="middle" fill="#ede5d2" font-size="12">صحن الكنيسة والخزانة</text></svg>`
                    },
                    witnesses: [
                        {
                            id: "W1",
                            name: "آرثر بيل",
                            role: "قارع الأجراس",
                            motive: "مدين لتاجر تحف في لندن.",
                            testimony: "كنت في برج الجرس حتى دقت الساعة الثامنة مساءً.",
                            alibi: "في برج الجرس.",
                            corroboration: "حبل الجرس وُجد مقطوعاً من الأعلى."
                        },
                        {
                            id: "W2",
                            name: "مارثا غراي",
                            role: "عازفة الأرغن",
                            motive: "تريد شراء المخطوطة لمتحف خاص.",
                            testimony: "سمعت الجرس يدق ثماني دقات واضحة في الثامنة.",
                            alibi: "في منزلها المجاور.",
                            corroboration: "لا يوجد شاهد."
                        }
                    ],
                    timeline: [
                        { time: "07:15 م", event: "انكسار لسان الجرس الحديدي وسقوطه على أرضية البرج.", location: "برج الجرس", involved: "مجهول" },
                        { time: "08:00 م", event: "توقيت الدقات المزعومة واكتشاف السرقة.", location: "الكنيسة", involved: "الجميع" }
                    ],
                    evidence: [
                        { code: "EV-01", name: "لسان الجرس المكسور", location: "أرضية البرج", desc: "مكسور نتيجة صدأ قديم، مما يجعل إصدار الجرس لأي صوت مستحيلاً." }
                    ],
                    relationships: [
                        { partyA: "آرثر بيل", partyB: "مارثا غراي", type: "قرابة", detail: "ابن عمها." }
                    ]
                }
            ];
            document.getElementById('bulkJsonTextarea').value = JSON.stringify(sample, null, 2);
        }

        function handleBulkJsonImport() {
            const raw = document.getElementById('bulkJsonTextarea').value.trim();
            if (!raw) {
                showToast("يرجى لصق بيانات JSON صالحة أولاً.");
                return;
            }
            try {
                const parsed = JSON.parse(raw);
                const list = Array.isArray(parsed) ? parsed : [parsed];
                let addedCount = 0;

                list.forEach((item, idx) => {
                    if (item && item.title && item.narrative) {
                        const safeId = item.id || `CASE-${101 + casesArchive.length + idx}`;
                        const normalized = {
                            id: safeId,
                            title: item.title,
                            category: item.category || "الغرف المغلقة",
                            difficulty: item.difficulty || "معقد",
                            dateLocation: item.dateLocation || "لندن — العصر الفيكتوري",
                            subtitle: item.subtitle || item.narrative.slice(0, 120) + "...",
                            narrative: item.narrative,
                            weather: item.weather || "ضباب لندني كثيف.",
                            forensicNotes: item.forensicNotes || "قيد الفحص الجنائي في 221B.",
                            floorplan: item.floorplan || {
                                title: "مخطط مسرح الحادث",
                                pins: [{ id: 1, x: 350, y: 160, label: "نقطة المعاينة الرئيسية", sector: "المركز", detail: "موقع العثور على الدليل الأول." }],
                                svgContent: `<svg viewBox="0 0 700 320" class="w-full h-auto" fill="none"><rect x="80" y="40" width="540" height="240" fill="#0d1118" stroke="#c8a152" stroke-width="2"/><text x="350" y="165" text-anchor="middle" fill="#ede5d2" font-size="12">مخطط مسرح الجريمة</text></svg>`
                            },
                            witnesses: Array.isArray(item.witnesses) && item.witnesses.length ? item.witnesses : [],
                            timeline: Array.isArray(item.timeline) ? item.timeline : [],
                            evidence: Array.isArray(item.evidence) ? item.evidence : [],
                            relationships: Array.isArray(item.relationships) ? item.relationships : [],
                            sealedSolution: item.sealedSolution || null
                        };
                        casesArchive.push(normalized);
                        addedCount++;
                    }
                });

                if (addedCount > 0) {
                    persistAll();
                    updateGlobalStats();
                    renderVolumesRoadmap();
                    renderCasesCatalog();
                    closeImportModal();
                    showToast(`تم استيراد وإيداع ${addedCount} قضية جديدة في أرشيف 221B بنجاح!`);
                } else {
                    showToast("تأكد من احتواء الملف على الحقول الأساسية (title, narrative).");
                }
            } catch (err) {
                showToast("خطأ في صيغة JSON؛ يرجى التحقق من الأقواس والفواصل.");
            }
        }

        function handleManualCaseCreate(e) {
            e.preventDefault();
            const title = document.getElementById('mCaseTitle').value.trim();
            const category = document.getElementById('mCaseCategory').value;
            const dateLocation = document.getElementById('mCaseDateLoc').value.trim();
            const difficulty = document.getElementById('mCaseDifficulty').value;
            const narrative = document.getElementById('mCaseNarrative').value.trim();

            const witnessLines = document.getElementById('mCaseWitnesses').value.trim().split('\n').filter(Boolean);
            const witnesses = witnessLines.map((line, i) => {
                const parts = line.split('|').map(p => p.trim());
                return {
                    id: `W${i + 1}`,
                    name: parts[0] || `شاهد ${i + 1}`,
                    role: parts[1] || "مشتبه به",
                    motive: "قيد التحري من قبل المحقق.",
                    testimony: parts[2] || line,
                    alibi: "مذكور في نص الإفادة.",
                    corroboration: "يحتاج لمطابقة زمنية."
                };
            });

            const evidenceLines = document.getElementById('mCaseEvidence').value.trim().split('\n').filter(Boolean);
            const evidence = evidenceLines.map((line, i) => {
                const parts = line.split('|').map(p => p.trim());
                return {
                    code: `EV-0${i + 1}`,
                    name: parts[0] || `دليل ${i + 1}`,
                    location: parts[1] || "مسرح الجريمة",
                    desc: parts[2] || line
                };
            });

            const newId = `CASE-${101 + casesArchive.length}`;
            const newCase = {
                id: newId,
                title,
                category,
                difficulty,
                dateLocation,
                subtitle: narrative.slice(0, 145) + (narrative.length > 145 ? '...' : ''),
                narrative,
                weather: "ليلة ضبابية في إنجلترا الفيكتورية.",
                forensicNotes: "تم توثيق المعاينة الأولية دون حل مرفق.",
                floorplan: {
                    title: `مخطط مسرح حادث: ${title}`,
                    pins: [
                        { id: 1, x: 350, y: 160, label: "نقطة المعاينة الرئيسية", sector: "مركز المسرح", detail: evidence[0] ? evidence[0].desc : "موقع الحادث الرئيسي." }
                    ],
                    svgContent: `<svg viewBox="0 0 700 320" class="w-full h-auto" fill="none"><rect x="80" y="40" width="540" height="240" rx="4" fill="#0d1118" stroke="#c8a152" stroke-width="2"/><text x="350" y="130" text-anchor="middle" fill="#e2bf72" font-size="12">${title}</text></svg>`
                },
                witnesses,
                timeline: [
                    { time: "10:00 م", event: "وقوع الحادثة المبلّغ عنها في مسرح الجريمة.", location: dateLocation, involved: "جميع الأطراف" }
                ],
                evidence,
                relationships: []
            };

            casesArchive.push(newCase);
            persistAll();
            updateGlobalStats();
            renderVolumesRoadmap();
            renderCasesCatalog();
            document.getElementById('manualAddCaseForm').reset();
            closeImportModal();
            showToast(`تم إيداع القضية الجديدة [${newId}] في الأرشيف!`);
            openCaseDossier(newId);
        }

        // =====================================================================
        // 14. EXPORT FULL ARCHIVE & RESET
        // =====================================================================
        function exportFullArchive() {
            const payload = {
                archiveName: "Sherlock 221B Baker Street Archive",
                exportedAt: new Date().toISOString(),
                totalCases: casesArchive.length,
                submittedReports: savedReports,
                scratchpadNotes,
                witnessTags,
                evidenceTags,
                cases: casesArchive
            };

            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sherlock_221b_archive_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast("تم تصدير نسخة كاملة من الأرشيف وتقارير الاستنتاج بصيغة JSON.");
        }

        function resetDemoState() {
            Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
            localStorage.removeItem(IMMERSION_KEY);
            localStorage.removeItem('zilal_content_ver');
            Object.keys(sessionStorage).filter(k => k.startsWith('telegram_seen_') || k === 'dispatch_dismissed').forEach(k => sessionStorage.removeItem(k));
            casesArchive = [...INITIAL_VICTORIAN_CASES];
            witnessTags = {}; evidenceTags = {}; timelinePins = {}; savedReports = {}; scratchpadNotes = {};
            if (typeof immersion !== 'undefined') {
                immersion.visitorName = ''; immersion.rankPoints = 0; immersion.solved = {}; immersion.failedAccusations = {};
                immersion.rainOn = false; immersion.paperOn = false; immersion.fogOn = true; immersion.muteBriefings = false;
                if (typeof persistImmersion === 'function') persistImmersion();
                if (typeof applyAtmosphereState === 'function') applyAtmosphereState();
                if (typeof refreshRankBadge === 'function') refreshRankBadge();
                if (typeof renderTelegramBanner === 'function') renderTelegramBanner();
            }
            persistAll();
            updateGlobalStats();
            navigateToArchive();
            showToast("تمت إعادة ضبط ملفات 221B وسجل الرتب إلى الحالة الافتراضية.");
        }

        // Initialize on Window Load
        window.addEventListener('DOMContentLoaded', initSherlockApp);
    

        // =====================================================================
        // IMMERSION_ENGINE_V1 — حزمة الغمر الفيكتورية (6 مزايا)
        // =====================================================================
        const IMMERSION_KEY = 'sherlock_221b_immersion_v1';
        let immersion = {
            visitorName: '',
            rankPoints: 0,
            solved: {},        // { caseId: { attempts, solvedAt, points } }
            rainOn: false,
            paperOn: false,
            fogOn: true
        };
        try {
            const rawImm = localStorage.getItem(IMMERSION_KEY);
            if (rawImm) immersion = Object.assign(immersion, JSON.parse(rawImm));
        } catch (e) { console.warn('immersion load failed', e); }

        function persistImmersion() {
            try { localStorage.setItem(IMMERSION_KEY, JSON.stringify(immersion)); } catch (e) {}
        }

        // ---------- Scotland Yard rank ladder ----------
        const YARD_RANKS = [
            { min: 0,   title: 'محقق متدرب' },
            { min: 30,  title: 'محقق معتمد' },
            { min: 70,  title: 'محقق أول' },
            { min: 130, title: 'مفتش تحقيق' },
            { min: 210, title: 'مفتش أول في اسكتلاند يارد' },
            { min: 320, title: 'أسطورة بيكر ستريت' }
        ];
        const DIFFICULTY_POINTS = { 'سهل': 5, 'صعب': 20, 'متوسط': 10, 'معقد': 20, 'شديد التعقيد': 30 };

        function currentRank() {
            let r = YARD_RANKS[0], next = null;
            for (let i = 0; i < YARD_RANKS.length; i++) {
                if (immersion.rankPoints >= YARD_RANKS[i].min) r = YARD_RANKS[i];
                else { next = YARD_RANKS[i]; break; }
            }
            return { rank: r, next };
        }

        function refreshRankBadge() {
            const el = document.getElementById('rankBadgeText');
            const { rank } = currentRank();
            if (el) {
                el.textContent = rank.title;
                document.getElementById('rankBadgePoints').textContent = immersion.rankPoints + ' نقطة';
            }
            const hr = document.getElementById('heroStatRank');
            const hs = document.getElementById('heroStatSolved');
            if (hr) hr.textContent = rank.title;
            if (hs && immersion && immersion.solved) hs.textContent = Object.keys(immersion.solved).length;
        }
