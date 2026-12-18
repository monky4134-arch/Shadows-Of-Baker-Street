function openRankModal() {
            const { rank, next } = currentRank();
            document.getElementById('rankModalTitle').textContent = rank.title;
            document.getElementById('rankModalPoints').textContent = immersion.rankPoints + ' نقطة استحقاق';
            document.getElementById('rankModalNext').textContent = next
                ? `الرتبة التالية: ${next.title} عند ${next.min} نقطة (تبقى ${next.min - immersion.rankPoints})`
                : 'بلغت أعلى رتب اسكتلاند يارد. اسمك يُهمس به في بيكر ستريت.';
            document.getElementById('rankLadder').innerHTML = YARD_RANKS.map(r => `
                <div class="flex items-center justify-between px-3 py-1.5 rounded ${immersion.rankPoints >= r.min ? 'bg-brass-500/15 text-brass-300' : 'text-slate-500'}">
                    <span>${immersion.rankPoints >= r.min ? '★' : '☆'} ${r.title}</span>
                    <span class="font-mono">${r.min}</span>
                </div>`).join('');
            document.getElementById('rankVisitorName').textContent = immersion.visitorName || '— اضغط لتسجيل اسمك —';
            document.getElementById('rankModal').classList.remove('hidden');
            document.getElementById('rankModal').classList.add('flex');
        }
        function closeRankModal() {
            document.getElementById('rankModal').classList.add('hidden');
            document.getElementById('rankModal').classList.remove('flex');
        }
        function renameVisitor() {
            document.getElementById('visitorNameInput').value = immersion.visitorName || '';
            closeRankModal();
            document.getElementById('visitorNameModal').classList.remove('hidden');
            document.getElementById('visitorNameModal').classList.add('flex');
        }

        // ---------- Visitor name (telegram summons gate) ----------
        function confirmVisitorName() {
            const v = document.getElementById('visitorNameInput').value.trim();
            if (!v) { document.getElementById('visitorNameInput').focus(); return; }
            immersion.visitorName = v;
            persistImmersion();
            document.getElementById('visitorNameModal').classList.add('hidden');
            document.getElementById('visitorNameModal').classList.remove('flex');
            renderTelegramBanner();
            refreshRankBadge();
            showToast(`أهلاً بك في 221B يا محقق ${v}. تم تسجيل اسمك في سجلات اسكتلاند يارد.`);
        }

        function maybeAskVisitorName() {
            if (!immersion.visitorName) {
                document.getElementById('visitorNameModal').classList.remove('hidden');
                document.getElementById('visitorNameModal').classList.add('flex');
            }
        }

        // ---------- Telegram typing animation (shared) ----------
        let telegramTimer = null;
        function typewriteInto(el, text, done) {
            clearInterval(telegramTimer);
            el.textContent = '';
            el.classList.add('type-caret');
            let i = 0;
            telegramTimer = setInterval(() => {
                el.textContent = text.slice(0, ++i);
                if (i % 3 === 0) playTypeClick();
                if (i >= text.length) {
                    clearInterval(telegramTimer);
                    el.classList.remove('type-caret');
                    if (done) done();
                }
            }, 34);
        }

        // ---------- Archive Dark Brass Dispatch Banner ----------
        function openRandomUnsolvedCase() {
            const pool = casesArchive.filter(c => !(immersion.solved && immersion.solved[c.id]));
            const list = pool.length ? pool : casesArchive;
            if (!list.length) return;
            const pick = list[Math.floor(Math.random() * list.length)];
            openCaseDossier(pick.id);
        }

        function dismissDispatchBanner() {
            sessionStorage.setItem('dispatch_dismissed', '1');
            const host = document.getElementById('telegramBannerHost');
            if (host) host.innerHTML = '';
        }

        function renderTelegramBanner() {
            const host = document.getElementById('telegramBannerHost');
            if (!host) return;
            if (!immersion.visitorName || sessionStorage.getItem('dispatch_dismissed') === '1') { host.innerHTML = ''; return; }
            const pending = casesArchive.filter(c => !(immersion.solved && immersion.solved[c.id])).length;
            host.innerHTML = `
                <div class="dispatch-banner gaslamp-surface rounded-xl px-6 py-4 sm:px-8 sm:py-5 flex flex-wrap items-center justify-between gap-4">
                    <svg class="vic-corner vic-c-tr" viewBox="0 0 42 42" fill="none" aria-hidden="true"><path d="M40 2H18C12 2 8 6 8 11C8 14 10.5 16 13 15C15 14 15 11 13 10.5M40 2V24C40 30 36 34 31 34C28 34 26 31.5 27 29C28 27 31 27 31.5 29M34 8C27 8 22 13 22 20M34 8L37 5M28 14C25 14 23 16 23 19" stroke="#c8a152" stroke-width="1.25" stroke-linecap="round"/><circle cx="35" cy="7" r="1.4" fill="#e7c87e"/></svg><svg class="vic-corner vic-c-tl" viewBox="0 0 42 42" fill="none" aria-hidden="true"><path d="M40 2H18C12 2 8 6 8 11C8 14 10.5 16 13 15C15 14 15 11 13 10.5M40 2V24C40 30 36 34 31 34C28 34 26 31.5 27 29C28 27 31 27 31.5 29M34 8C27 8 22 13 22 20M34 8L37 5M28 14C25 14 23 16 23 19" stroke="#c8a152" stroke-width="1.25" stroke-linecap="round"/><circle cx="35" cy="7" r="1.4" fill="#e7c87e"/></svg><svg class="vic-corner vic-c-br" viewBox="0 0 42 42" fill="none" aria-hidden="true"><path d="M40 2H18C12 2 8 6 8 11C8 14 10.5 16 13 15C15 14 15 11 13 10.5M40 2V24C40 30 36 34 31 34C28 34 26 31.5 27 29C28 27 31 27 31.5 29M34 8C27 8 22 13 22 20M34 8L37 5M28 14C25 14 23 16 23 19" stroke="#c8a152" stroke-width="1.25" stroke-linecap="round"/><circle cx="35" cy="7" r="1.4" fill="#e7c87e"/></svg><svg class="vic-corner vic-c-bl" viewBox="0 0 42 42" fill="none" aria-hidden="true"><path d="M40 2H18C12 2 8 6 8 11C8 14 10.5 16 13 15C15 14 15 11 13 10.5M40 2V24C40 30 36 34 31 34C28 34 26 31.5 27 29C28 27 31 27 31.5 29M34 8C27 8 22 13 22 20M34 8L37 5M28 14C25 14 23 16 23 19" stroke="#c8a152" stroke-width="1.25" stroke-linecap="round"/><circle cx="35" cy="7" r="1.4" fill="#e7c87e"/></svg>
                    <div class="relative z-10 flex items-center gap-4 flex-1 min-w-[240px]">
                        <img src="assets/wax-seal.webp" alt="ختم شمعي" class="dispatch-wax-img"
                             onerror="this.style.display='none';" />
                        <div class="space-y-1 min-w-0">
                            <div class="flex items-center gap-2 text-xs text-brass-400">
                                <span class="font-bold">برقية رسمية</span>
                                <span class="text-brass-500/60" aria-hidden="true">•</span>
                                <span dir="ltr" class="font-mono tracking-wider text-brass-300/95">221B BAKER ST</span>
                            </div>
                            <p class="font-victorian text-base sm:text-xl text-ivory-100 leading-relaxed">
                                إلى المحقق <strong class="text-brass-300">${immersion.visitorName}</strong> — في السجل <span class="font-mono font-bold text-brass-300">${pending}</span> ملفاً لم يُحسم بعد. الضباب لا يرحم، والأدلة لا تكذب.
                            </p>
                        </div>
                    </div>
                    <div class="relative z-10 flex items-center gap-3 shrink-0">
                        <button type="button" onclick="openRandomUnsolvedCase()" class="vic-btn-brass px-5 py-2.5 rounded-md text-xs sm:text-sm font-bold cursor-pointer">قضية عشوائية</button>
                        <button type="button" onclick="dismissDispatchBanner()" aria-label="إغلاق الشريط" title="إخفاء" class="p-2 rounded text-brass-400 hover:text-ivory-100 hover:bg-white/5 cursor-pointer text-base">✕</button>
                    </div>
                </div>`;
        }

        // ---------- Per-case Dark Victorian Briefing Modal ----------
        let _currentBriefingMsg = '';
        function finishTelegramTyping() {
            clearInterval(telegramTimer);
            const el = document.getElementById('telegramTypedText');
            if (el && _currentBriefingMsg) {
                el.textContent = _currentBriefingMsg;
                el.classList.remove('type-caret');
            }
        }

        function toggleMuteBriefings() {
            immersion.muteBriefings = !immersion.muteBriefings;
            persistImmersion();
            if (immersion.muteBriefings) {
                showToast('تم إيقاف برقيات الاستدعاء التلقائية عند فتح القضايا.');
                acceptTelegramSummons();
            } else {
                showToast('تم تفعيل برقيات الاستدعاء مجدداً.');
            }
        }

        function showCaseTelegram(c) {
            if (immersion.muteBriefings) return;
            const modal = document.getElementById('caseTelegramModal');
            const name = immersion.visitorName || 'أيها المحقق';
            const catEl = document.getElementById('telegramCategoryLabel');
            const codeEl = document.getElementById('telegramCaseCode');
            const greetEl = document.getElementById('telegramGreeting');
            const titleEl = document.getElementById('telegramCaseTitle');
            const dateEl = document.getElementById('telegramCaseDateLoc');

            if (catEl) catEl.textContent = c.category;
            if (codeEl) codeEl.textContent = `[ ${c.id} ]`;
            if (greetEl) greetEl.textContent = `إلى المحقق ${name}،`;
            if (titleEl) titleEl.textContent = `القضية: ${c.title}`;
            if (dateEl) dateEl.textContent = c.dateLocation;

            _currentBriefingMsg = 'مطلوب حضورك فوراً إلى مسرح الحادث. كل دقيقة تأخير تخدم القاتل.';
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            typewriteInto(document.getElementById('telegramTypedText'), _currentBriefingMsg);
        }

        function acceptTelegramSummons() {
            document.getElementById('caseTelegramModal').classList.add('hidden');
            document.getElementById('caseTelegramModal').classList.remove('flex');
            clearInterval(telegramTimer);
        }

        // ---------- Victorian atmosphere pack (audio OFF by default) ----------
        let audioCtx = null, rainNode = null, rainGain = null, thunderTimer = null;

        function ensureAudioCtx() {
            if (!audioCtx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return null;
                audioCtx = new AC();
            }
            if (audioCtx.state === 'suspended') audioCtx.resume();
            return audioCtx;
        }

        function startRainSound() {
            const ctx = ensureAudioCtx();
            if (!ctx) return;
            const len = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            rainNode = ctx.createBufferSource();
            rainNode.buffer = buffer;
            rainNode.loop = true;
            const lowpass = ctx.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.value = 1400;
            const highpass = ctx.createBiquadFilter();
            highpass.type = 'highpass';
            highpass.frequency.value = 250;
            rainGain = ctx.createGain();
            rainGain.gain.value = 0.045;
            rainNode.connect(highpass); highpass.connect(lowpass); lowpass.connect(rainGain); rainGain.connect(ctx.destination);
            rainNode.start();
            scheduleThunder();
        }

        function scheduleThunder() {
            clearTimeout(thunderTimer);
            thunderTimer = setTimeout(() => {
                if (immersion.rainOn) { playThunder(); scheduleThunder(); }
            }, 9000 + Math.random() * 22000);
        }

        function playThunder() {
            const ctx = audioCtx;
            if (!ctx) return;
            const dur = 2.2 + Math.random() * 1.4;
            const len = ctx.sampleRate * dur;
            const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let last = 0;
            for (let i = 0; i < len; i++) {
                const white = Math.random() * 2 - 1;
                last = (last + (0.02 * white)) / 1.02; // brown-ish rumble
                data[i] = last * 3.5 * Math.pow(1 - i / len, 1.6);
            }
            const src = ctx.createBufferSource();
            src.buffer = buffer;
            const g = ctx.createGain();
            g.gain.value = 0.5;
            src.connect(g); g.connect(ctx.destination);
            src.start();
            // lightning flash
            const flash = document.getElementById('thunderFlashOverlay');
            if (flash) {
                flash.style.opacity = '0.35';
                setTimeout(() => flash.style.opacity = '0', 130);
                setTimeout(() => { flash.style.opacity = '0.18'; }, 210);
                setTimeout(() => flash.style.opacity = '0', 330);
            }
        }

        function playTypeClick() {
            if (!immersion.rainOn || !audioCtx) return; // audio only after explicit opt-in
            const ctx = audioCtx;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'square';
            osc.frequency.value = 1900 + Math.random() * 900;
            g.gain.setValueAtTime(0.012, ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
            osc.connect(g); g.connect(ctx.destination);
            osc.start(); osc.stop(ctx.currentTime + 0.035);
        }

        function stopRainSound() {
            try { if (rainNode) rainNode.stop(); } catch (e) {}
            rainNode = null;
            clearTimeout(thunderTimer);
        }

        function toggleRain() {
            immersion.rainOn = !immersion.rainOn;
            persistImmersion();
            applyAtmosphereState();
            if (immersion.rainOn) showToast('أمطار لندن تهطل على نافذة 221B... (الصوت يعمل الآن — اضغط مجدداً للإيقاف)');
        }

        function toggleFog() {
            immersion.fogOn = !immersion.fogOn;
            persistImmersion();
            applyAtmosphereState();
        }

        function toggleAgedPaper() {
            immersion.paperOn = !immersion.paperOn;
            persistImmersion();
            applyAtmosphereState();
        }

        function applyAtmosphereState() {
            // rain overlay
            let rain = document.getElementById('rainOverlay');
            if (immersion.rainOn && !rain) {
                rain = document.createElement('div');
                rain.id = 'rainOverlay';
                rain.className = 'rain-overlay';
                document.body.appendChild(rain);
                let flash = document.getElementById('thunderFlashOverlay');
                if (!flash) {
                    flash = document.createElement('div');
                    flash.id = 'thunderFlashOverlay';
                    flash.className = 'flash-overlay';
                    document.body.appendChild(flash);
                }
                startRainSound();
            } else if (!immersion.rainOn && rain) {
                rain.remove();
                const flash = document.getElementById('thunderFlashOverlay');
                if (flash) flash.remove();
                stopRainSound();
            }
            // aged paper overlay
            let paper = document.getElementById('agedPaperOverlay');
            if (immersion.paperOn && !paper) {
                paper = document.createElement('div');
                paper.id = 'agedPaperOverlay';
                paper.className = 'aged-paper-overlay';
                document.body.appendChild(paper);
            } else if (!immersion.paperOn && paper) {
                paper.remove();
            }
            // london fog banks
            let fog = document.getElementById('fogOverlay');
            if (immersion.fogOn && !fog) {
                fog = document.createElement('div');
                fog.id = 'fogOverlay';
                fog.className = 'fog-overlay';
                fog.innerHTML = '<div class="fog-bank f1"></div><div class="fog-bank f2"></div><div class="fog-bank f3"></div>';
                document.body.appendChild(fog);
            } else if (!immersion.fogOn && fog) {
                fog.remove();
            }
            const rb = document.getElementById('rainToggleBtn');
            const pb = document.getElementById('paperToggleBtn');
            const fb = document.getElementById('fogToggleBtn');
            if (rb) { rb.classList.toggle('text-brass-300', immersion.rainOn); rb.setAttribute('aria-pressed', String(immersion.rainOn)); }
            if (pb) { pb.classList.toggle('text-brass-300', immersion.paperOn); pb.setAttribute('aria-pressed', String(immersion.paperOn)); }
            if (fb) { fb.classList.toggle('text-brass-300', immersion.fogOn !== false); fb.setAttribute('aria-pressed', String(immersion.fogOn !== false)); }
        }

        // ---------- Live interrogation (اختر سؤالاً، وواجه الكذابين) ----------
        const INTERROGATION_QUESTIONS = [
            { key: 'alibi',  label: 'أين كنت ليلة الجريمة؟' },
            { key: 'corroboration', label: 'ومن يشهد لك بذلك؟' },
            { key: 'relation', label: 'ما علاقتك بالضحية؟' },
            { key: 'motive', label: 'وماذا عن الدافع الذي يتهامس به الناس؟' }
        ];
        const NERVOUS_REACTIONS = [
            'يتلعثم الشاهد، وينزلق بصره نحو الباب قبل أن يجيب...',
            'يجفل الشاهد لحظة قراءة الدليل، ويمسح عرقاً تصبب على جبهته...',
            'يسكت الشاهد طويلاً، ثم يعيد ترتيب أوراقه بيدين مرتجفتين...'
        ];
        const CALM_REACTIONS = [
            'يجيب الشاهد بهدوء وثبات، ولا يرفّ له جفن.',
            'يتمسك الشاهد بروايته، ونبرته لا تتغير.'
        ];

        function enhanceWitnessesWithInterrogation() {
            const c = casesArchive.find(item => item.id === activeCaseId);
            const grid = document.getElementById('witnessesGrid');
            if (!c || !grid) return;
            Array.from(grid.children).forEach(card => {
                if (card.querySelector('.interrogation-panel')) return;
                const idSpan = card.querySelector('span.font-mono');
                if (!idSpan) return;
                const w = c.witnesses.find(x => x.id === idSpan.textContent.trim());
                if (!w) return;
                const panel = document.createElement('div');
                panel.className = 'interrogation-panel rounded-lg p-3 space-y-2 bg-midnight-950/50';
                panel.innerHTML = `
                    <div class="flex items-center gap-2 text-[11px] font-bold text-brass-300">
                        <span>🕯️ استجواب حي:</span>
                        <span class="text-slate-500 font-normal">اختر سؤالاً أو واجه الشاهد بدليل</span>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        ${INTERROGATION_QUESTIONS.map(q => `<button onclick="askWitnessQuestion('${w.id}','${q.key}',this)" class="px-2.5 py-1 rounded bg-midnight-800 hover:bg-midnight-700 border border-brass-500/30 text-[11px] text-ivory-200 cursor-pointer transition-colors">${q.label}</button>`).join('')}
                    </div>
                    <div class="flex flex-wrap gap-1.5 items-center">
                        <select id="confrontSelect_${w.id}" class="text-[11px] rounded px-2 py-1 bg-midnight-900 border border-brass-500/30 text-slate-300 cursor-pointer">
                            <option value="">— اختر دليلاً للمواجهة —</option>
                            ${c.evidence.map(ev => `<option value="${ev.code}">${ev.code}: ${ev.name}</option>`).join('')}
                        </select>
                        <button onclick="confrontWitness('${w.id}', this)" class="px-2.5 py-1 rounded bg-wax-crimson/25 hover:bg-wax-crimson/40 border border-wax-crimsonLight/50 text-[11px] font-bold text-red-200 cursor-pointer transition-colors">⚡ واجهه بالدليل</button>
                    </div>
                    <div id="interrogationAnswer_${w.id}" class="text-xs leading-relaxed text-ivory-200 bg-midnight-900/70 rounded p-2.5 hidden"></div>
                `;
                card.appendChild(panel);
            });
        }

        function showInterrogationAnswer(wid, html) {
            const box = document.getElementById('interrogationAnswer_' + wid);
            box.innerHTML = html;
            box.classList.remove('hidden');
        }

        function askWitnessQuestion(wid, qkey, btn) {
            const c = casesArchive.find(item => item.id === activeCaseId);
            const w = c.witnesses.find(x => x.id === wid);
            if (!w) return;
            let answer = '';
            if (qkey === 'alibi') answer = w.alibi;
            else if (qkey === 'corroboration') answer = w.corroboration;
            else if (qkey === 'relation') {
                const rels = (c.relationships || []).filter(r => r.partyA.includes(w.name) || r.partyB.includes(w.name) || w.name.includes(r.partyA) || w.name.includes(r.partyB));
                answer = rels.length
                    ? rels.map(r => `${r.partyA} ↔ ${r.partyB}: ${r.detail}`).join('<br>')
                    : 'لا علاقة معلنة تتجاوز ما ورد في صفته: ' + w.role;
            }
            else if (qkey === 'motive') answer = hideMotivesMode ? '(أخفيت الدوافع مؤقتاً — أظهرها من زر الدوافع أولاً)' : w.motive;
            const qLabel = INTERROGATION_QUESTIONS.find(q => q.key === qkey).label;
            showInterrogationAnswer(wid, `<span class="block text-brass-400 font-bold text-[11px] mb-1">${qLabel}</span>«${answer}»`);
            playTypeClick();
        }

        function confrontWitness(wid, btn) {
            const c = casesArchive.find(item => item.id === activeCaseId);
            const w = c.witnesses.find(x => x.id === wid);
            const sel = document.getElementById('confrontSelect_' + wid);
            if (!sel.value) { showToast('اختر دليلاً من القائمة أولاً يا محقق.'); return; }
            const ev = c.evidence.find(e => e.code === sel.value);
            const tag = witnessTags[`${c.id}_${wid}`] || 'untagged';
            const nervous = tag === 'contradiction';
            const reaction = nervous
                ? NERVOUS_REACTIONS[Math.floor(Math.random() * NERVOUS_REACTIONS.length)]
                : CALM_REACTIONS[Math.floor(Math.random() * CALM_REACTIONS.length)];
            const card = btn.closest('article');
            if (card && nervous) {
                card.classList.remove('witness-nervous');
                void card.offsetWidth;
                card.classList.add('witness-nervous');
            }
            showInterrogationAnswer(wid, `
                <span class="block text-wax-crimsonLight font-bold text-[11px] mb-1">⚡ مواجهة بـ ${ev.code}: ${ev.name}</span>
                <span class="block text-slate-400 text-[11px] mb-1">${ev.desc}</span>
                <span class="${nervous ? 'text-red-300 font-semibold' : 'text-ivory-200'}">${reaction}</span>
                ${nervous ? '<span class="block text-[11px] text-brass-400 mt-1">سُجّلت ملاحظة الارتباك في محضر الاستجواب — هذا الشاهد موسوم بالتناقض لديك.</span>' : ''}`);
            playTypeClick();
        }

        // ---------- Hidden magnifier evidence (أدلة خفية في المخطط) ----------
        let magnifierOn = false;

        function enhanceFloorplanWithMagnifier(c) {
            const container = document.getElementById('floorplanSvgContainer');
            if (!container) return;
            let bar = document.getElementById('magnifierToolbar');
            if (!bar) {
                bar = document.createElement('div');
                bar.id = 'magnifierToolbar';
                bar.className = 'flex items-center gap-2 mb-2';
                container.parentElement.insertBefore(bar, container);
            }
            const count = (c.floorplan && c.floorplan.hiddenClues) ? c.floorplan.hiddenClues.length : 0;
            bar.innerHTML = `
                <button onclick="toggleMagnifier()" class="px-3 py-1.5 rounded text-[11px] font-bold border cursor-pointer transition-colors ${magnifierOn ? 'bg-brass-500/25 border-brass-400 text-brass-200' : 'bg-midnight-900 border-brass-500/30 text-slate-300 hover:text-brass-300'}">🔍 عدسة المحقق المكبرة</button>
                <span class="text-[10px] text-slate-500">${count ? (magnifierOn ? `تومض ${count} نقاط خفية في المخطط...` : 'في هذا المخطط أدلة لا ترصدها الدبابيس. فعّل العدسة.') : 'لا أدلة خفية مسجلة في مخطط هذه القضية.'}</span>`;
            renderHiddenClues(c);
        }

        function toggleMagnifier() {
            magnifierOn = !magnifierOn;
            document.body.classList.toggle('magnifier-on', magnifierOn);
            const c = casesArchive.find(item => item.id === activeCaseId);
            if (c) enhanceFloorplanWithMagnifier(c);
        }

        function renderHiddenClues(c) {
            const container = document.getElementById('floorplanSvgContainer');
            const svg = container ? container.querySelector('svg') : null;
            if (!svg) return;
            svg.querySelectorAll('g.hidden-clue-group').forEach(g => g.remove());
            const clues = (c.floorplan && c.floorplan.hiddenClues) || [];
            if (!magnifierOn || !clues.length) return;
            const NS = 'http://www.w3.org/2000/svg';
            clues.forEach((cl, idx) => {
                const g = document.createElementNS(NS, 'g');
                g.setAttribute('class', 'hidden-clue-group');
                const ring = document.createElementNS(NS, 'circle');
                ring.setAttribute('cx', cl.x); ring.setAttribute('cy', cl.y); ring.setAttribute('r', '11');
                ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', '#e2bf72'); ring.setAttribute('stroke-width', '2');
                ring.setAttribute('class', 'hidden-clue-dot');
                const dot = document.createElementNS(NS, 'circle');
                dot.setAttribute('cx', cl.x); dot.setAttribute('cy', cl.y); dot.setAttribute('r', '3');
                dot.setAttribute('fill', '#e2bf72'); dot.setAttribute('class', 'hidden-clue-dot');
                g.appendChild(ring); g.appendChild(dot);
                g.addEventListener('click', () => inspectHiddenClue(cl));
                svg.appendChild(g);
            });
        }

        function inspectHiddenClue(cl) {
            document.getElementById('pinTitle').textContent = '🔍 دليل خفي: ' + cl.label;
            document.getElementById('pinCoords').textContent = 'رصده بالعدسة المكبرة';
            document.getElementById('pinDescription').textContent = cl.detail;
            playTypeClick();
        }

        // ---------- Sealed solution: grading, epilogue, envelope ----------
        function gradeReportFlow(e) {
            e.preventDefault();
            if (!activeCaseId) return;
            const c = casesArchive.find(item => item.id === activeCaseId);
            const sol = c && c.sealedSolution;
            if (!sol) { // graceful: cases without sealed solution behave exactly as before
                _saveDeductionReportOriginal.call(window, e);
                return;
            }
            const culprit = document.getElementById('reportCulpritInput').value;
            if (!culprit) { showToast('اختر المتهم الرئيسي أولاً يا محقق.'); return; }

            if (culprit === sol.culprit) {
                _saveDeductionReportOriginal.call(window, e);
                const already = immersion.solved[c.id];
                if (!already) {
                    const pts = DIFFICULTY_POINTS[c.difficulty] || 15;
                    const fails = (immersion.failedAccusations && immersion.failedAccusations[c.id]) || 0;
                    immersion.solved[c.id] = { attempts: fails + 1, solvedAt: new Date().toISOString(), points: pts };
                    immersion.rankPoints += pts;
                    persistImmersion();
                    refreshRankBadge();
                    openSealedEnvelope(c, sol, pts);
                } else {
                    openSealedEnvelope(c, sol, 0);
                }
            } else {
                immersion.failedAccusations = immersion.failedAccusations || {};
                immersion.failedAccusations[c.id] = (immersion.failedAccusations[c.id] || 0) + 1;
                persistImmersion();
                openEpilogueModal(c, sol, culprit);
            }
        }

        function openEpilogueModal(c, sol, accusedName) {
            const name = immersion.visitorName || 'أيها المحقق';
            const text = (sol.wrongEpilogue || 'اتضح أن الاتهام جانب الصواب، وبينما كانت الأضواء مسلطة على {accused}، أفلت المتهم الحقيقي في ضباب لندن.\n\nاسكتلاند يارد لا تقبل التقارير المتسرعة يا {name}. عد إلى المخطط، وقارن الشهادات، وفتش عن التناقض الذي يستطيع القاتل أن يخفي كل شيء إلا إياه.')
                .replaceAll('{accused}', accusedName)
                .replaceAll('{name}', name);
            document.getElementById('epilogueText').textContent = text;
            document.getElementById('epilogueCaseCode').textContent = c.id + ' · محاولة خاطئة';
            document.getElementById('epilogueModal').classList.remove('hidden');
            document.getElementById('epilogueModal').classList.add('flex');
        }
        function closeEpilogueModal() {
            document.getElementById('epilogueModal').classList.add('hidden');
            document.getElementById('epilogueModal').classList.remove('flex');
        }

        function openSealedEnvelope(c, sol, pts) {
            document.getElementById('solutionTitle').textContent = c.title;
            document.getElementById('solutionCulprit').textContent = sol.culprit;
            document.getElementById('solutionMotive').textContent = sol.motive;
            document.getElementById('solutionText').textContent = sol.text;
            document.getElementById('solutionKeyEvidence').innerHTML =
                '<span class="block font-bold text-[#6b4c13] mb-1">الأدلة الحاسمة:</span>' +
                (sol.keyEvidence || []).map(k => `<p>• ${k}</p>`).join('');
            document.getElementById('solutionRankGain').textContent = pts > 0
                ? `+${pts} نقطة استحقاق في سجل اسكتلاند يارد`
                : 'قضية محلولة سابقاً — لا نقاط جديدة';
            const card = document.getElementById('envelopeCard');
            card.classList.remove('envelope-open');
            document.getElementById('envelopeSealArea').classList.remove('hidden');
            document.getElementById('sealedEnvelopeModal').classList.remove('hidden');
            document.getElementById('sealedEnvelopeModal').classList.add('flex');
        }
        function breakWaxSeal() {
            document.getElementById('envelopeCard').classList.add('envelope-open');
            document.getElementById('envelopeSealArea').classList.add('hidden');
            playThunder && immersion.rainOn && playThunder();
            refreshRankBadge();
            renderTelegramBanner();
        }
        function closeSealedEnvelope() {
            document.getElementById('sealedEnvelopeModal').classList.add('hidden');
            document.getElementById('sealedEnvelopeModal').classList.remove('flex');
            renderTelegramBanner();
        }

        // ---------- Hook into the original engine (graceful wrappers) ----------
        const _saveDeductionReportOriginal = saveDeductionReport;
        saveDeductionReport = gradeReportFlow;

        const _openCaseDossierOriginal = openCaseDossier;
        openCaseDossier = function (caseId) {
            _openCaseDossierOriginal.apply(this, arguments);
            const c = casesArchive.find(item => item.id === caseId);
            if (c && !immersion.muteBriefings && !sessionStorage.getItem('telegram_seen_' + caseId)) {
                sessionStorage.setItem('telegram_seen_' + caseId, '1');
                setTimeout(() => showCaseTelegram(c), 420);
            }
        };

        const _renderWitnessesTabOriginal = renderWitnessesTab;
        renderWitnessesTab = function () {
            _renderWitnessesTabOriginal.apply(this, arguments);
            try { enhanceWitnessesWithInterrogation(); } catch (err) { console.warn(err); }
        };

        const _renderInteractiveFloorplanOriginal = renderInteractiveFloorplan;
        renderInteractiveFloorplan = function (c) {
            _renderInteractiveFloorplanOriginal.apply(this, arguments);
            try { enhanceFloorplanWithMagnifier(c); } catch (err) { console.warn(err); }
        };

        const _renderCasesCatalogOriginal = renderCasesCatalog;
        renderCasesCatalog = function () {
            _renderCasesCatalogOriginal.apply(this, arguments);
            try { decorateCatalogSeals(); } catch (err) { console.warn(err); }
        };

        // ---------- Wax-seal states on catalog cards (solved / failed accusation) ----------
        function decorateCatalogSeals() {
            const grid = document.getElementById('casesCardsGrid');
            if (!grid) return;
            grid.querySelectorAll('article').forEach(function (art) {
                const idEl = art.querySelector('span.font-mono');
                if (!idEl) return;
                const id = idEl.textContent.trim();
                const solved = immersion.solved && immersion.solved[id];
                const fails = (immersion.failedAccusations && immersion.failedAccusations[id]) || 0;
                const seal = art.querySelector('.wax-seal-emerald, .wax-seal-crimson');
                if (!seal) return;
                if (solved) {
                    seal.textContent = 'محلولة ★';
                    seal.title = 'أغلقتها باستحقاق بعد ' + solved.attempts + ' محاولة (+' + solved.points + ' نقطة في سجل اسكتلاند يارد)';
                } else if (fails > 0) {
                    seal.textContent = 'قيد التحقيق — اتهام خاطئ ×' + fails;
                    seal.title = 'سُجّل في هذا الملف اتهام خاطئ؛ المتهم الحقيقي لا يزال طليقاً';
                }
            });
        }

        // ---------- Immersion init (after the original init) ----------
        function initImmersionPack() {
            try {
                // merge freshly baked archive cases for returning visitors whose
                // saved archive predates them (their reports/tags stay untouched)
                // one-time content refresh for returning visitors: replace the text/clue
                // fields of cases whose baked version changed; their reports/tags/notes
                // live in separate stores and are untouched.
                try {
                    const CV = 'final-v1';
                    if (Array.isArray(INITIAL_VICTORIAN_CASES) && Array.isArray(casesArchive) && localStorage.getItem('zilal_content_ver') !== CV) {
                        INITIAL_VICTORIAN_CASES.forEach(function (baked) {
                            const i = casesArchive.findIndex(function (x) { return x.id === baked.id; });
                            if (i >= 0) casesArchive[i] = Object.assign({}, casesArchive[i], JSON.parse(JSON.stringify(baked)));
                        });
                        localStorage.setItem('zilal_content_ver', CV);
                        if (typeof persistAll === 'function') persistAll();
                    }
                } catch (e) { console.warn('content refresh failed', e); }
                if (Array.isArray(INITIAL_VICTORIAN_CASES) && Array.isArray(casesArchive)) {
                    let merged = false;
                    INITIAL_VICTORIAN_CASES.forEach(function (baked) {
                        if (!casesArchive.some(function (x) { return x.id === baked.id; })) {
                            casesArchive.push(baked);
                            merged = true;
                        }
                    });
                    if (merged && typeof persistAll === 'function') {
                        persistAll();
                        updateGlobalStats();
                        renderVolumesRoadmap();
                        renderCasesCatalog();
                    }
                }
                // sealed solutions for the original 5 (fresh + returning visitors)
                if (typeof applySealedSolutionsTo === 'function' && applySealedSolutionsTo(casesArchive)) {
                    if (typeof persistAll === 'function') persistAll();
                }
                refreshRankBadge();
                renderTelegramBanner();
                // rain overlay resumes visually; audio waits for the first user gesture
                if (immersion.rainOn) {
                    const wasOn = immersion.rainOn;
                    immersion.rainOn = false;
                    applyAtmosphereState();
                    immersion.rainOn = wasOn;
                    const resume = () => {
                        immersion.rainOn = true;
                        applyAtmosphereState();
                    };
                    document.addEventListener('click', resume, { once: true });
                }
                if (immersion.paperOn) applyAtmosphereState();
                if (immersion.fogOn) applyAtmosphereState();
                maybeAskVisitorName();
            } catch (err) { console.warn('immersion init failed', err); }
        }
        window.addEventListener('DOMContentLoaded', initImmersionPack);

        // =====================================================================
        // ORIGINAL_SEALED_SOLUTIONS — حلول مختومة لقضايا الأرشيف الأصلية (101-105)
        // =====================================================================
        const ORIGINAL_SEALED_SOLUTIONS = {
        "CASE-101": {
                "sealedSolution": {
                        "culprit": "الليدي فيكتوريا بلاكوود",
                        "motive": "الوصية الجديدة كانت ستنقل القصر والثروة إلى جمعية خيرية بدلاً منها، ورسائلها مع د. واتكنز على وشك الانكشاف بعدما ضبطها كبير الخدم تخرج من عيادة الطبيب.",
                        "text": "تسللت فيكتوريا إلى المكتبة قبل انتهاء العشاء واختبأت خلف الستارة المخملية (ظلها هو ما رآه البستاني في 10:55). كسرت أمبولة حمض الهيدروسيانيك عند المدفأة فقضى البخار على اللورد وهو يكتب وصيته، ثم غرست الخنجر الفضي في صدره بزاوية من الأعلى لتمويه التسمم بطعنة، ومسحت المقبض حتى من بصمات زوجها نفسه، وقلبت الساعة الرملية نحو 11:05 لتوهم أن اللورد بدأ توقيت مراسلاته للتو، وأحدثت صوت الارتطام المدوي بنفسها في 11:20 لتثبيت موعد وفاة زائف، ثم انزلقت من وراء الستارة في زحمة كسر الباب وظهرت «مستيقظة للتو من صداعها النصفي». تقرير د. واتكنز (نزيف قلبي بين 10:45 و11:25) كان الستار الأخير: هو من زوّدها بالأمبولة الطبية وكذب في سبب الوفاة، مقابل الهرب معها بالميراث.",
                        "keyEvidence": [
                                "EV-03 شظايا الأمبولة الخضراء برائحة اللوز المر: سبب الوفاة الحقيقي هو السم، لا الخنجر",
                                "EV-04 الساعة الرملية قُلبت نحو 11:05، أي بعد موت اللورد؛ من قلبها كان حياً داخل الغرفة المقفلة",
                                "EV-05 الخيط الحريري وعقدته المنزلقة خلف الستارة: مخبأ من بقي في الغرفة",
                                "EV-02 الخنجر ممسوح حتى من بصمات اللورد: مسرح مُعدّ، لا مشاجرة",
                                "شهادة البستاني: ظل خلف ستارة الطابق الثاني وصوت زجاج يتحطم في 10:55"
                        ],
                        "wrongEpilogue": "انصرف المحققون خلف {accused}، وفي صباح اليوم التالي أحرقت الليدي فيكتوريا رسائلها في موقد جناحها، وعبرت القناة إلى كاليه برفقة «طبيبها المخلص» وثروة بلاكوود كاملة.\n\nيا {name}، لغز الغرفة المقفلة لم يكن كيف دخل القاتل، بل كم بقي داخلها بعد موت اللورد."
                },
                "hiddenClues": [
                        {
                                "x": 640,
                                "y": 110,
                                "label": "بصمة كف صغيرة على إطار المرآة",
                                "detail": "بقايا بودرة وجه على الحافة السفلية لإطار المرآة بارتفاع كف امرأة واقفة خلف الستارة، لا خادمة تنظف."
                        },
                        {
                                "x": 150,
                                "y": 235,
                                "label": "زجاج منصهر على حجر الموقد",
                                "detail": "قطرات زجاج ذابت والتصقت بالحجر: الأمبولة كُسرت بحرارة الجمر بعد رميها، لا بسقوط عرضي من يد مرتجفة."
                        },
                        {
                                "x": 410,
                                "y": 215,
                                "label": "ذيل بقعة الحبر",
                                "detail": "ذيل البقعة يميل يساراً ويتدرج خفيفاً: القلم سقط من أصابع ارتخت فجأة، لا توقف كاتب حي عن الكتابة."
                        }
                ]
        },
        "CASE-102": {
                "sealedSolution": {
                        "culprit": "السير آرثر فينش",
                        "motive": "باع مسودة المعاهدة لوسيط أجنبي، وافتعل «سرقة» تمنحه غطاءً كاملاً: الحقيبة «سُرقت» وهو بريء يتناول حساءه أمام الشهود.",
                        "text": "قطع فينش السلسلة بنفسه داخل مقصورته قبل محطة ريدينغ — وهو الارتطام المعدني الذي سمعه الكولونيل موران قبل صفارة جسر مايدنهيد، أي قبل 11:40 — ثم أخرج الحقيبة من نافذة المقصورة إلى يد شريكه على الرصيف أثناء توقف الأربع دقائق في ريدينغ (11:46-11:50). بعدها زرع ساعة الجيب المكسورة المتوقفة عند 12:14 تحت مقعده ليصنع «لحظة سرقة» وهمية، وخرج إلى عربة المطعم في 12:20 بتوقيت غرينتش مدعياً أنها 12:10، واختلق عذر «الساعة المضبوطة على توقيت بريستول المحلي» بعدما فضحته ساعة النادل الرسمية. الحقيبة لم تغادر قطاراً متحركاً أصلاً؛ غادرت محطةً ساكنة وبيد صاحبها.",
                        "keyEvidence": [
                                "شهادة موران: صفارة جسر مايدنهيد تعني أن الارتطام المعدني وقع قبل ريدينغ، والسلسلة قُطعت والسير آرثر داخل مقصورته",
                                "EV-01 ساعة الجيب المزروعة: متوقفة 12:14، وهو وقت كان فيه فينش لا يزال داخل مقصورته بحساب غرينتش",
                                "EV-05 إيصال النادل: دخوله المطعم 12:20 لا 12:10 — نافذة الغياب مختلقة",
                                "EV-04 سجل التلغراف: لا برقية طوارئ من ريدينغ، فالتسليم كان هادئاً مرتباً مسبقاً"
                        ],
                        "wrongEpilogue": "بينما كانت الأضواء مسلطة على {accused}، عبرت مسودة المعاهدة القناة الإنجليزية في حقيبة دبلوماسية أخرى، وتقاضى السير آرثر ثمنها كاملاً من الوسيط الأجنبي، وخرج من التحقيق «ضحية» لا متهم.\n\nيا {name}، الساعة المكسورة كانت أبلغ من صاحبها: زُرعت ليتوقف الزمن عند اللحظة التي يريدها، فتوقفت عند اللحظة التي فضحته."
                },
                "hiddenClues": [
                        {
                                "x": 310,
                                "y": 60,
                                "label": "خدشان طازجان على إطار نافذة مقصورة 3",
                                "detail": "خدشان متوازيان بعرض السلسلة على الإطار الخارجي للنافذة: الحقيبة أُخرجت من النافذة إلى رصيف ريدينغ، لا من باب العربة."
                        },
                        {
                                "x": 180,
                                "y": 250,
                                "label": "غبار مقعد ممسوح",
                                "detail": "خط نظافة بعرض كف على غبار المقعد المقابل: شخص وقف هناك طويلاً ليتأكد أن الممر خالٍ قبل نقل الحقيبة."
                        },
                        {
                                "x": 560,
                                "y": 260,
                                "label": "قطرة زيت على العتبة من الداخل",
                                "detail": "قطرة زيت أخضر على عتبة مقصورة 3 من جهة الداخل: السائل نفسه الموجود على السلسلة، جاء من علبة صغيرة أُحضرت إلى المقصورة، لا من أداة عامل الفرامل."
                        }
                ]
        },
        "CASE-103": {
                "sealedSolution": {
                        "culprit": "سيباستيان كرو",
                        "motive": "أرقام المقال مصدرها دفاتره المحاسبية هو؛ نشره يعني سجنه بتهمة الاختلاس وانهيار خطوبته ومستقبله بالكامل.",
                        "text": "تسلل كرو من حانة «الأسد الأحمر» في فجوة العشرين دقيقة (9:10-9:30)، وصعد سلم الطوارئ الحديدي متجنباً بواب المدخل، وأشعل شمعة الشحم على حافة النافذة الخارجية لينير طريقه، ودخل مكتب هارغريف من النافذة مرتدياً حذاءً أكبر من مقاسه محشو المقدمة ليترك أثر «مقاس 10» الوهمي. أذاب الزرنيخ في فنجان القهوة ووضعه على يسار الأوراق، ثم بعثر طين هامبستيد هيث المخلوط بطباشير البلياردو الأزرق — طيناً التقطه من نعله هو في الحانة لا من منزل خطيبته — ورماد سيجار هندي رخيص ليورط اللورد فانس، ففضحه أن فانس لا يدخن سوى الكوبي الفاخر.",
                        "keyEvidence": [
                                "EV-01 الطين مخلوط بطباشير بلياردو أزرق: مصدره حانة الأسد الأحمر، لا منزل هامبستيد",
                                "EV-03 مقدمة الحذاء فارغة من الضغط: أثر مزيف بمقاس مكبّر محشو",
                                "EV-05 الشمعة على الحافة الخارجية: الدخول كان من النافذة لا الباب — ولهذا لم يره البواب",
                                "EV-04 الفنجان على يسار رجل أيمن: من وضعه ليس الضحية",
                                "EV-02 الرماد الهندي الرخيص يناقض سيجار فانس الكوبي المؤكد من البواب"
                        ],
                        "wrongEpilogue": "شُلّت الصحيفة وانشغلت بملاحقة {accused}، وبعد أسبوع احترقت دفاتر اتحاد الفحم في حريق «عرضي» بمخزن السجلات، وخرج كرو من القضية محاسباً شريفاً وخطيباً سعيداً.\n\nيا {name}، الجاني زرع ثلاثة أدلة تشير إلى ثلاثة أشخاص مختلفين؛ المسرح الصادق يكتفي بدليل واحد يشير إلى اتجاه واحد."
                },
                "hiddenClues": [
                        {
                                "x": 620,
                                "y": 180,
                                "label": "زهر شمعة قديم تحت الجديدة",
                                "detail": "بقايا زهر شمعة سابقة متجمدة تحت الشمعة الحالية: من صعد سلم الطوارئ تدرّب على الطريق قبل ليلة الجريمة."
                        },
                        {
                                "x": 120,
                                "y": 150,
                                "label": "حبيبات طباشير زرقاء على عتبة النافذة",
                                "detail": "الطباشير الزرقاء نفسها المخلوطة بالطين على السجادة، لكنها هنا على العتبة الخارجية: دخلت مع حذاء المتسلل من الخارج، لا من حذاء الضحية."
                        },
                        {
                                "x": 300,
                                "y": 300,
                                "label": "خط سحب خفيف نحو اليسار",
                                "detail": "خط سحب قصير في غبار السجادة من موضع الفنجان إلى يسار الأوراق: الفنجان نُقل بعد ملئه، ولم يضعه الضحية حيث وُجد."
                        }
                ]
        },
        "CASE-104": {
                "sealedSolution": {
                        "culprit": "جوليان كينت",
                        "motive": "هو رئيس مجلس إدارة «جمعية الإصلاح العقاري» التي تمنحها الوصية الثانية القصر و80,000 جنيه؛ كتب الوصية لنفسه بالمعنى الحرفي.",
                        "text": "كتب كينت الوصية الثانية بيده، وفي ليلة 14 يناير — بعد أن أعطى د. ميلز اللوردَ جرعة «منشط للقلب» جعلته في نعاس عميق — قاد يد مريض شبه غائب فوق التوقيع على ضوء شمعة واحدة، ثم أعاد صهر ختم شمعي قديم نزعه بسكين رفيعة من رسالة عائلية تعود لعام 1889 وختم به الوثيقة. شاهدا التوقيع مكشوفان: مارثا أُدخلت غرفة معتمة فرأت «يداً توقع» لا لورداً يوقع، ود. ميلز شبه الكفيف زعم أنه رأى التوقيع على ضوء «مصباح الغاز المعلق فوق السرير» — والغاز كان مقطوعاً عن الجناح الغربي كله من 8:00 حتى 10:30 مساءً؛ شهادة محفوظة دُفع ثمنها مسبقاً بتبرع الجمعية السخي لمستشفاه.",
                        "keyEvidence": [
                                "EV-04 تقرير شركة الغاز: لا مصباح غاز فوق السرير تلك الليلة — شهادة الطبيب مستحيلة",
                                "EV-02 فقاعات الهواء والتشققات في الختم: شمع قديم أعيد صهره، لا ختم جديد",
                                "EV-03 ملعقة الشمع المسودة في درج كينت نفسه",
                                "EV-05 رسالة 1889 المنزوعة الختم في سلة مهملات السكرتير",
                                "EV-01 الثنية الحادة فوق التوقيع: ثنية «توجيه اليد» المعروفة في التزوير، والسطور بخط كينت"
                        ],
                        "wrongEpilogue": "قُبض على {accused} وأُغلق التحقيق، فتصرف كينت بصك الجمعية بهدوء، وحوّل القصر إلى «مقر خيري» باعه بعد عامين بثمن بخس لشركة واجهة يملكها هو.\n\nيا {name}، الكفيف الذي «رأى» في العتمة هو أعلى صوت في هذه القضية؛ صدّق الغاز المقطوع، لا الشاهد المدفوع."
                },
                "hiddenClues": [
                        {
                                "x": 520,
                                "y": 210,
                                "label": "قشور شمع أمام الدرج",
                                "detail": "قشور شمع قرمزي دقيقة على السجادة أمام درج السكرتير: الختم القديم نُزع هنا، ولم تُنظف البقعة كاملة."
                        },
                        {
                                "x": 120,
                                "y": 120,
                                "label": "قطرات الدواء المتباعدة",
                                "detail": "قطرات «المنشط» تتباعد من طاولة السرير نحو الفراش بخط مستقيم: الجرعة سُكبت بسرعة من زجاجة ممسكة بيد أخرى، لا تناولها مريض بنفسه."
                        },
                        {
                                "x": 350,
                                "y": 300,
                                "label": "حبر ريشة على مقبض الدرج",
                                "detail": "بقعة حبر طازج على مقبض الدرج: آخر من فتحه كانت أصابعه تحمل حبر كتابة الوصية نفسه."
                        }
                ]
        },
        "CASE-105": {
                "sealedSolution": {
                        "culprit": "إدموند شو",
                        "motive": "أجرى الحسابات الأولية للمذنب وحُرم اسمه من الاكتشاف؛ سرقة سجل الرصد تمنحه الوسام والجائزة ومكانة زعيمه الذي حجبها عنه.",
                        "text": "في 12:55 صعد شو إلى القبة واشتبك مع البروفيسور في صمت (سقوط الكرونومتر وتوقفه عند 12:58)، وضربه بمفتاح الربط النحاسي الذي أخذه من ورشة تيرنر ليتجه الشك إلى المهندس — وخيوط ربطة عنق البروفيسور العالقة به من الاشتباك. ثم أنزل الجثة إلى الممر السفلي حيث كانت عربة المغسلة متوقفة أمام غرفة حساباته هو بالذات، وخبأها في سلال الكتان (زيادة الوزن 165 رطلاً في إيصال الاستلام)، فخرج البروفيسور من بوابة غرينتش المراقبة في 1:10 دون أن «يعبرها» أحد. وقبل صعوده الأخير لتمثيل الاكتشاف، محا اسم فينسنت من أعلى سجل الرصد وكتب مكانه بحبر لم يجف بعد، ورسم خريطة النجوم المشفرة بالحبر الأحمر (SHERLOCK DOME) طُعماً يشغل المحققين عن سلال الغسيل.",
                        "keyEvidence": [
                                "EV-02 وزن سلال المغسلة زاد 165 رطلاً عن المعتاد: البروفيسور خرج في الغسيل",
                                "EV-04 اسم البروفيسور ممحو من سجل الرصد وبحبر لم يجف لحظة «اكتشاف» شو للجريمة",
                                "شهادة شو نفسها: عربة الغسيل كانت متوقفة في ممره السفلي قبل خروجها 1:10",
                                "EV-03 مفتاح الورشة وعليه خيوط ربطة عنق البروفيسور: أداة ضرب مزروعة لتوريط تيرنر",
                                "EV-05 الكرونومتر 12:58 مع شهادة فاراداي السمعية 12:55: لحظة الاشتباك الحقيقية"
                        ],
                        "wrongEpilogue": "اعتُقل {accused} وأُغلق الملف، وفي تلك الأثناء كتب إدموند شو اسمه فوق حسابات سيده في سجلات الجمعية الملكية، ودُفن البروفيسور فينسنت في قبر بلا اسم خارج أسوار لم تُفتح له.\n\nيا {name}، كل الأبواب كانت مغلقة لأن البروفيسور لم يخرج إنساناً حياً؛ خرج بضاعةً في عربة غسيل."
                },
                "hiddenClues": [
                        {
                                "x": 130,
                                "y": 210,
                                "label": "خيط كتان على مفصلة الباب",
                                "detail": "خيط كتان أبيض سميك عالق بمفصلة باب القبة من الداخل: حبل سحب سلة الغسيل احتك بالباب أثناء إخراج «الحمولة»."
                        },
                        {
                                "x": 450,
                                "y": 230,
                                "label": "قطرات الزيت المتباعدة نحو السلم",
                                "detail": "قطرات زيت تشحيم تتباعد كل خطوتين باتجاه السلم السفلي: مفتاح الربط حُمل من الورشة إلى القبة، لا العكس."
                        },
                        {
                                "x": 600,
                                "y": 290,
                                "label": "ذرات حبر أحمر فوق الغبار",
                                "detail": "نقط حبر أحمر فوق طبقة الغبار المتراكمة على حافة المكتب: خريطة «الشفرة» رُسمت بعد اختفاء صاحب المكتب، لا قبله."
                        }
                ]
        }
};

        function applySealedSolutionsTo(list) {
            if (!Array.isArray(list)) return false;
            let changed = false;
            list.forEach(function (c) {
                const s = ORIGINAL_SEALED_SOLUTIONS[c.id];
                if (!s) return;
                if (!c.sealedSolution) { c.sealedSolution = s.sealedSolution; changed = true; }
                if (c.floorplan && !Array.isArray(c.floorplan.hiddenClues)) {
                    c.floorplan.hiddenClues = s.hiddenClues;
                    changed = true;
                }
            });
            return changed;
        }
        applySealedSolutionsTo(INITIAL_VICTORIAN_CASES);

        // =====================================================================
        // SOUND DESIGN PACK v2: fully synthesized (Web Audio), no audio files,
        // no samples, no third-party assets. Real rain bed + drops + thunder,
        // and contextual sound effects for evidence, clues and floorplan pins.
        // =====================================================================
        const ZSND = (function () {
            const rnd = (a, b) => a + Math.random() * (b - a);
            const cacheN = new WeakMap(), cacheM = new WeakMap();

            function noiseBuf(ctx, type) {
                let c = cacheN.get(ctx); if (!c) { c = {}; cacheN.set(ctx, c); }
                if (c[type]) return c[type];
                const sec = type === 'white' ? 1 : 4, n = Math.floor(ctx.sampleRate * sec);
                const b = ctx.createBuffer(2, n, ctx.sampleRate);
                for (let ch = 0; ch < 2; ch++) {
                    const d = b.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, last = 0;
                    for (let i = 0; i < n; i++) {
                        const w = Math.random() * 2 - 1;
                        if (type === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22; }
                        else if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
                        else d[i] = w;
                    }
                }
                c[type] = b; return b;
            }
            function impulse(ctx, sec, decay) {
                const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
                for (let ch = 0; ch < 2; ch++) {
                    const d = b.getChannelData(ch); let lp = 0;
                    for (let i = 0; i < n; i++) { lp += 0.3 * ((Math.random() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - i / n, decay); }
                }
                return b;
            }
            function M(ctx) {
                let m = cacheM.get(ctx); if (m) return m;
                const comp = ctx.createDynamicsCompressor();
                comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.25;
                const master = ctx.createGain(); master.gain.value = 0.9;
                comp.connect(master); master.connect(ctx.destination);
                const conv = ctx.createConvolver(); conv.buffer = impulse(ctx, 2.4, 2.4);
                const wet = ctx.createGain(); wet.gain.value = 0.8;
                conv.connect(wet); wet.connect(comp);
                m = { dry: comp, rev: conv }; cacheM.set(ctx, m); return m;
            }
            function mix(ctx, wet) {
                const g = ctx.createGain(); const m = M(ctx);
                g.connect(m.dry);
                if (wet > 0) { const s = ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect(m.rev); }
                return g;
            }
            function env(g, t, a, peak, dur) {
                g.gain.setValueAtTime(0.0001, t);
                g.gain.linearRampToValueAtTime(peak, t + a);
                g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.002));
            }
            function pan(ctx, node, p) {
                if (p == null || !ctx.createStereoPanner) return node;
                const pn = ctx.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, p)); node.connect(pn); return pn;
            }
            function burst(ctx, o, t, dur, p) {
                p = p || {};
                const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx, p.nt || 'white');
                const f = ctx.createBiquadFilter(); f.type = p.ft || 'bandpass';
                f.frequency.setValueAtTime(p.f || 2000, t);
                if (p.f2) f.frequency.exponentialRampToValueAtTime(p.f2, t + dur);
                f.Q.value = p.q || 1;
                const g = ctx.createGain(); env(g, t, p.a || 0.002, p.g || 0.2, dur);
                s.connect(f); f.connect(g); pan(ctx, g, p.pan).connect(o);
                s.start(t, rnd(0, 0.4), dur + 0.05);
            }
            function ping(ctx, o, t, f, dur, g, type) {
                const os = ctx.createOscillator(); os.type = type || 'sine'; os.frequency.value = f;
                const gn = ctx.createGain(); env(gn, t, 0.001, g, dur);
                os.connect(gn); gn.connect(o); os.start(t); os.stop(t + dur + 0.05);
            }
            function thump(ctx, o, t, f, dur, g) {
                const os = ctx.createOscillator(); os.type = 'sine';
                os.frequency.setValueAtTime(f, t); os.frequency.exponentialRampToValueAtTime(Math.max(20, f * 0.45), t + dur);
                const gn = ctx.createGain(); env(gn, t, 0.002, g, dur);
                os.connect(gn); gn.connect(o); os.start(t); os.stop(t + dur + 0.05);
            }

            // ---------------- RAIN ----------------
            function rainBed(ctx, o, t0, t1) {
                const stops = [];
                function layer(type, hp, lp, gain, gustDepth) {
                    const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx, type); s.loop = true;
                    const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp;
                    const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp;
                    const g = ctx.createGain(); g.gain.value = gain;
                    s.connect(h); h.connect(l); l.connect(g); g.connect(o);
                    if (gustDepth) {
                        const lfo = ctx.createOscillator(); lfo.frequency.value = rnd(0.08, 0.17);
                        const d = ctx.createGain(); d.gain.value = gain * gustDepth;
                        lfo.connect(d); d.connect(g.gain); lfo.start(t0); stops.push(lfo);
                    }
                    s.start(t0, rnd(0, 2)); stops.push(s);
                }
                layer('pink', 900, 7500, 0.085, 0.35);   // broad wash of falling rain
                layer('pink', 2500, 11000, 0.03, 0.5);   // fine sparkle
                layer('brown', 60, 260, 0.055, 0.25);    // distant low body
                if (t1 != null) stops.forEach(s => { try { s.stop(t1); } catch (e) { } });
                return stops;
            }
            function rainDrops(ctx, o, t0, t1, density) {
                const n = Math.floor((t1 - t0) * (density || 70));
                for (let i = 0; i < n; i++) {
                    const t = rnd(t0, t1), r = Math.random();
                    const p = rnd(-0.9, 0.9);
                    if (r < 0.70) burst(ctx, o, t, rnd(0.004, 0.012), { f: rnd(1800, 9000), q: rnd(1, 4), g: rnd(0.02, 0.1), pan: p, a: 0.0008 });
                    else if (r < 0.88) ping(ctx, o, t, rnd(1400, 3600), rnd(0.02, 0.05), rnd(0.006, 0.02));          // glass tick
                    else burst(ctx, o, t, rnd(0.02, 0.04), { ft: 'lowpass', f: rnd(250, 520), g: rnd(0.04, 0.1), pan: p, a: 0.003 });      // roof patter
                }
            }
            let live = null;
            function startRain(ctx) {
                stopRain();
                const o = mix(ctx, 0.12), now = ctx.currentTime;
                const bed = rainBed(ctx, o, now + 0.02, null);
                let next = now + 0.1;
                const timer = setInterval(() => {
                    const horizon = ctx.currentTime + 1.4;
                    if (next < horizon) { rainDrops(ctx, o, next, horizon, 75); next = horizon; }
                }, 300);
                live = { bed, timer, o };
            }
            function stopRain() {
                if (!live) return;
                clearInterval(live.timer);
                const l = live; live = null;
                try { l.bed.forEach(s => { try { s.stop(); } catch (e) { } }); } catch (e) { }
                try { l.o.disconnect(); } catch (e) { }
            }

            // ---------------- THUNDER ----------------
            function thunder(ctx, t, kind) {
                const close = kind !== 'far', o = mix(ctx, close ? 0.45 : 0.9), sc = close ? 1 : 0.5;
                if (close) {
                    burst(ctx, o, t, 0.22, { ft: 'highpass', f: 1200, g: 0.55, a: 0.001 });
                    burst(ctx, o, t + 0.05, 0.5, { ft: 'bandpass', f: 900, f2: 180, q: 0.8, g: 0.5, a: 0.004 });
                }
                const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx, 'brown'); s.loop = true;
                const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
                const dur = rnd(4.5, 7.5) * (close ? 1 : 1.2);
                lp.frequency.setValueAtTime(close ? 700 : 380, t + 0.05);
                lp.frequency.exponentialRampToValueAtTime(70, t + dur);
                const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
                let tt = 0.06; g.gain.linearRampToValueAtTime(0.9 * sc, t + tt);
                while (tt < dur * 0.85) {
                    tt += rnd(0.35, 0.9);
                    g.gain.linearRampToValueAtTime(rnd(0.25, 0.95) * sc * (1 - tt / dur), t + tt);
                }
                g.gain.linearRampToValueAtTime(0.0001, t + dur);
                s.connect(lp); lp.connect(g); g.connect(o); s.start(t, rnd(0, 2)); s.stop(t + dur + 0.1);
                return dur;
            }

            // ---------------- SOUND EFFECTS ----------------
            const SFX = {
                key(ctx, t) {
                    const o = mix(ctx, 0.2);
                    [[0, 1], [0.13, 0.55], [0.22, 0.3], [0.28, 0.14]].forEach(([dt, a], i) => {
                        const f0 = rnd(0.93, 1.07);
                        [[2350, 1], [3510, 0.6], [5120, 0.4], [7300, 0.25]].forEach(([f, gg]) => ping(ctx, o, t + dt, f * f0 * (1 + i * 0.025), 0.24, 0.1 * a * gg));
                        burst(ctx, o, t + dt, 0.015, { ft: 'highpass', f: 3500, g: 0.14 * a });
                    });
                },
                doorLock(ctx, t) {
                    const o = mix(ctx, 0.25);
                    thump(ctx, o, t, 95, 0.12, 0.7); burst(ctx, o, t, 0.05, { ft: 'lowpass', f: 500, g: 0.3 });
                    burst(ctx, o, t + 0.09, 0.012, { ft: 'highpass', f: 3000, g: 0.35 }); ping(ctx, o, t + 0.09, 2100, 0.08, 0.14);
                    burst(ctx, o, t + 0.2, 0.08, { f: 1300, f2: 600, q: 2, g: 0.22 });
                    thump(ctx, o, t + 0.28, 70, 0.12, 0.5); ping(ctx, o, t + 0.28, 1600, 0.06, 0.1);
                },
                doorCreak(ctx, t) {
                    const o = mix(ctx, 0.3), os = ctx.createOscillator(); os.type = 'sawtooth';
                    os.frequency.setValueAtTime(135, t); os.frequency.linearRampToValueAtTime(215, t + 0.9);
                    const v = ctx.createOscillator(); v.frequency.value = 7; const vg = ctx.createGain(); vg.gain.value = 9; v.connect(vg); vg.connect(os.frequency);
                    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 720; bp.Q.value = 6;
                    const g = ctx.createGain(); env(g, t, 0.15, 0.09, 1.0);
                    os.connect(bp); bp.connect(g); g.connect(o); os.start(t); v.start(t); os.stop(t + 1.1); v.stop(t + 1.1);
                    thump(ctx, o, t + 1.0, 80, 0.12, 0.25);
                },
                glass(ctx, t) {
                    const o = mix(ctx, 0.35);
                    burst(ctx, o, t, 0.07, { ft: 'highpass', f: 4000, g: 0.3 });
                    for (let i = 0; i < 16; i++) ping(ctx, o, t + rnd(0.02, 0.7), rnd(3000, 9500), rnd(0.08, 0.2), rnd(0.02, 0.06));
                },
                gun(ctx, t) {
                    const o = mix(ctx, 0.7);
                    burst(ctx, o, t, 0.3, { f: 2200, f2: 220, q: 0.7, g: 0.9, a: 0.001 }); thump(ctx, o, t, 70, 0.35, 0.9);
                    burst(ctx, o, t, 0.05, { ft: 'highpass', f: 1500, g: 0.5, a: 0.0005 });
                },
                paper(ctx, t) {
                    const o = mix(ctx, 0.08);
                    for (let i = 0; i < 4; i++) burst(ctx, o, t + i * rnd(0.06, 0.14), rnd(0.05, 0.12), { f: rnd(2400, 4200), q: 0.7, g: rnd(0.05, 0.1), pan: rnd(-0.3, 0.3) });
                },
                clock(ctx, t) {
                    const o = mix(ctx, 0.15);
                    for (let i = 0; i < 4; i++) {
                        burst(ctx, o, t + i * 0.5, 0.012, { f: 3500, q: 8, g: 0.3, a: 0.0005 });
                        ping(ctx, o, t + i * 0.5, i % 2 ? 900 : 1250, 0.04, 0.08);
                    }
                },
                candle(ctx, t) {
                    const o = mix(ctx, 0.1);
                    burst(ctx, o, t, 0.28, { f: 1600, f2: 700, q: 0.8, g: 0.12, a: 0.05 });
                    for (let i = 0; i < 10; i++) burst(ctx, o, t + rnd(0.1, 1.3), 0.008, { ft: 'highpass', f: 2000, g: rnd(0.05, 0.2), a: 0.0005 });
                    burst(ctx, o, t + 0.2, 1.1, { f: 600, q: 0.5, g: 0.025, a: 0.3 });
                },
                blade(ctx, t) {
                    const o = mix(ctx, 0.3);
                    burst(ctx, o, t, 0.1, { ft: 'highpass', f: 3000, g: 0.15 });
                    [4200, 6300, 8400].forEach((f, i) => ping(ctx, o, t + 0.06, f, 0.8, 0.05 / (i + 1)));
                },
                drip(ctx, t) {
                    const o = mix(ctx, 0.4);
                    [[0, 1], [0.6, 0.7], [1.3, 0.5]].forEach(([dt, a]) => {
                        const os = ctx.createOscillator(); os.frequency.setValueAtTime(1500, t + dt); os.frequency.exponentialRampToValueAtTime(520, t + dt + 0.07);
                        const g = ctx.createGain(); env(g, t + dt, 0.002, 0.16 * a, 0.09);
                        os.connect(g); g.connect(o); os.start(t + dt); os.stop(t + dt + 0.12);
                        ping(ctx, o, t + dt + 0.01, 2300, 0.12, 0.04 * a);
                    });
                },
                foot(ctx, t) {
                    const o = mix(ctx, 0.2);
                    for (let i = 0; i < 4; i++) {
                        const tt = t + i * 0.46, p = i % 2 ? 0.25 : -0.25;
                        thump(ctx, o, tt, 115, 0.09, 0.35); burst(ctx, o, tt, 0.07, { ft: 'lowpass', f: 750, g: 0.25, pan: p });
                        burst(ctx, o, tt + 0.03, 0.03, { f: 2500, q: 1, g: 0.05, pan: p });
                    }
                },
                ceramic(ctx, t) {
                    const o = mix(ctx, 0.25);
                    [[2600, 0.1], [3900, 0.06], [5300, 0.03]].forEach(([f, g]) => ping(ctx, o, t, f, 0.3, g));
                    burst(ctx, o, t, 0.01, { ft: 'highpass', f: 4000, g: 0.15 });
                    thump(ctx, o, t + 0.01, 300, 0.04, 0.15);
                },
                bell(ctx, t) {
                    const o = mix(ctx, 0.6);
                    [1, 2.76, 5.4, 8.9].forEach((m, i) => ping(ctx, o, t, 520 * m, 2.2 / (1 + i * 0.6), 0.12 / (i + 1)));
                },
                safe(ctx, t) {
                    const o = mix(ctx, 0.3);
                    for (let i = 0; i < 5; i++) { burst(ctx, o, t + i * 0.1, 0.012, { f: 3000 + i * 200, q: 6, g: 0.22, a: 0.0005 }); ping(ctx, o, t + i * 0.1, 1800 + i * 150, 0.04, 0.05); }
                    thump(ctx, o, t + 0.62, 60, 0.25, 0.8); burst(ctx, o, t + 0.62, 0.08, { ft: 'lowpass', f: 400, g: 0.3 });
                },
                drawer(ctx, t) {
                    const o = mix(ctx, 0.15);
                    burst(ctx, o, t, 0.35, { f: 400, f2: 950, q: 1.5, g: 0.22, a: 0.04 });
                    thump(ctx, o, t + 0.36, 100, 0.1, 0.35); burst(ctx, o, t + 0.36, 0.04, { ft: 'lowpass', f: 600, g: 0.2 });
                },
                violin(ctx, t) {
                    const o = mix(ctx, 0.5), os = ctx.createOscillator(); os.type = 'sawtooth'; os.frequency.value = 440;
                    const v = ctx.createOscillator(); v.frequency.value = 5.5; const vg = ctx.createGain(); vg.gain.value = 5; v.connect(vg); vg.connect(os.frequency);
                    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
                    const g = ctx.createGain(); env(g, t, 0.25, 0.07, 1.2);
                    os.connect(lp); lp.connect(g); g.connect(o); os.start(t); v.start(t); os.stop(t + 1.3); v.stop(t + 1.3);
                },
                train(ctx, t) {
                    const o = mix(ctx, 0.4);
                    for (let i = 0; i < 8; i++) { thump(ctx, o, t + i * 0.13, 70, 0.08, 0.25); burst(ctx, o, t + i * 0.13, 0.06, { ft: 'lowpass', f: 500, g: 0.12 }); }
                    const os = ctx.createOscillator(); os.type = 'triangle'; os.frequency.setValueAtTime(620, t + 1.1); os.frequency.linearRampToValueAtTime(760, t + 1.5);
                    const g = ctx.createGain(); env(g, t + 1.1, 0.08, 0.07, 0.8); os.connect(g); g.connect(o); os.start(t + 1.1); os.stop(t + 2);
                },
                morse(ctx, t) {
                    const o = mix(ctx, 0.1); let tt = t;
                    [1, 0, 1, 0, 0, 1, 1, 0, 1].forEach(d => { const L = d ? 0.2 : 0.07; ping(ctx, o, tt, 700, L, 0.07, 'square'); tt += L + 0.08; });
                },
                typewriter(ctx, t) {
                    const o = mix(ctx, 0.1);
                    for (let i = 0; i < 6; i++) { burst(ctx, o, t + i * 0.11, 0.015, { f: rnd(1800, 2600), q: 3, g: 0.22, a: 0.0005, pan: rnd(-0.2, 0.2) }); thump(ctx, o, t + i * 0.11, 160, 0.03, 0.2); }
                    ping(ctx, o, t + 0.8, 2400, 0.7, 0.1);
                },
                stamp(ctx, t) {
                    const o = mix(ctx, 0.15);
                    thump(ctx, o, t, 130, 0.1, 0.7); burst(ctx, o, t, 0.06, { ft: 'lowpass', f: 900, g: 0.3 }); burst(ctx, o, t + 0.04, 0.1, { f: 2800, q: 0.8, g: 0.08 });
                },
                mud(ctx, t) {
                    const o = mix(ctx, 0.15);
                    burst(ctx, o, t, 0.18, { f: 320, f2: 160, q: 1.2, g: 0.3, a: 0.02 }); burst(ctx, o, t + 0.12, 0.1, { f: 500, q: 1, g: 0.12 });
                }
            };

            const MAP = [
                [/طلق|رصاص|مسدس|بندق|إطلاق/, 'gun'],
                [/مفتاح|مفاتيح/, 'key'],
                [/قفل|مزلاج|سلسلة|موصد|مقفل|أوصد|أُوصد|مغلق/, 'doorLock'],
                [/باب|مصراع|عتبة/, 'doorCreak'],
                [/زجاج|نافذة|مهشم|شظاي/, 'glass'],
                [/خنجر|سكين|شفرة|مشرط|طعن/, 'blade'],
                [/آلة كاتبة|كاتبة|طابعة/, 'typewriter'],
                [/برقية|تليغراف|تلغراف|شيفرة|رمز|مشفر/, 'morse'],
                [/ساعة|عقارب|توقيت|تيك/, 'clock'],
                [/شمعة|شمع|فتيل|حريق|مدخنة|موقد|بارود/, 'candle'],
                [/دم|قطرة|ماء|غرق|مبلل|تسريب/, 'drip'],
                [/طين|وحل|رمل/, 'mud'],
                [/خطوة|خطوات|حذاء|أقدام|أثر قدم/, 'foot'],
                [/فنجان|كأس|شاي|كوب|إبريق|صحن|زجاجة|سم |عشاء/, 'ceramic'],
                [/جرس|ناقوس/, 'bell'],
                [/خزنة|صندوق|حقيبة|خزانة/, 'safe'],
                [/درج|رف |رف$|مجلد|فهرس|مكتبة|دفتر/, 'drawer'],
                [/كمان|لحن|عزف|نوتة|بيانو|موسيقى|فونوغراف|أسطوانة/, 'violin'],
                [/قطار|محطة|رصيف|سكة/, 'train'],
                [/ختم|طابع|توقيع/, 'stamp'],
                [/وصية|رسالة|ورقة|مخطوط|خط |حبر|وثيقة|ظرف|صحيفة|جريدة|عمود/, 'paper']
            ];
            function sfxForText(txt) {
                txt = String(txt || '').replace(/[\u064B-\u065F\u0670]/g, '');
                for (const [re, name] of MAP) if (re.test(txt)) return name;
                return 'paper';
            }
            function play(name, ctx, t) {
                const f = SFX[name] || SFX.paper;
                f(ctx, t == null ? ctx.currentTime + 0.02 : t);
            }
            return { rainBed, rainDrops, startRain, stopRain, thunder, SFX, MAP, sfxForText, play, mix };
        })();
        window.ZSND = ZSND;

        // ---------- glue to the site (guarded so the module can be tested standalone) ----------
        (function () {
            if (typeof immersion === 'undefined' || typeof ensureAudioCtx === 'undefined') return;
            let sfxOn = true;
            try { sfxOn = localStorage.getItem('zilal_sfx_v1') !== '0'; } catch (e) { }

            // Replace the old static-noise rain with the new engine
            startRainSound = function () {
                const ctx = ensureAudioCtx(); if (!ctx) return;
                ZSND.startRain(ctx); scheduleThunder();
            };
            stopRainSound = function () { ZSND.stopRain(); clearTimeout(thunderTimer); };
            playThunder = function () {
                const ctx = audioCtx; if (!ctx) return;
                const far = Math.random() < 0.4, delay = far ? rnd2(1.2, 2.6) : rnd2(0.15, 0.8);
                const flash = document.getElementById('thunderFlashOverlay');
                if (flash) {
                    flash.style.opacity = '0.35';
                    setTimeout(() => flash.style.opacity = '0', 120);
                    setTimeout(() => { flash.style.opacity = '0.2'; }, 200);
                    setTimeout(() => flash.style.opacity = '0', 330);
                }
                ZSND.thunder(ctx, ctx.currentTime + delay, far ? 'far' : 'near');
            };
            function rnd2(a, b) { return a + Math.random() * (b - a); }

            function sfxFromEl(el) {
                const bits = [];
                el.querySelectorAll('h4,p').forEach(n => bits.push(n.textContent));
                return bits.join(' ');
            }
            function fire(txt) {
                if (!sfxOn) return;
                const ctx = ensureAudioCtx(); if (!ctx) return;
                ZSND.play(ZSND.sfxForText(txt), ctx);
            }
            document.addEventListener('click', function (e) {
                const t = e.target; if (!t || !t.closest) return;
                if (t.closest('select,option')) return;
                if (t.closest('.floorplan-pin') || t.closest('g.hidden-clue-group')) {
                    setTimeout(function () {
                        const a = document.getElementById('pinTitle'), b = document.getElementById('pinDescription');
                        fire((a ? a.textContent : '') + ' ' + (b ? b.textContent : ''));
                    }, 40);
                    return;
                }
                const card = t.closest('#evidenceCardsGrid .parchment-card');
                if (card) fire(sfxFromEl(card));
            }, true);

            const ICON_SFX_ON = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H2v6h4l5 4V5zm4.54 3.46a5 5 0 010 7.07m2.83-9.9a9 9 0 010 12.73"/></svg>';
            const ICON_SFX_OFF = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H2v6h4l5 4V5zm12 4l-6 6m0-6l6 6"/></svg>';
            function bindSfxToggle() {
                const b = document.getElementById('sfxToggleBtn');
                if (!b) return;
                const paint = () => {
                    b.innerHTML = sfxOn ? ICON_SFX_ON : ICON_SFX_OFF;
                    b.setAttribute('aria-pressed', String(sfxOn));
                    b.classList.toggle('text-brass-300', sfxOn);
                    b.classList.toggle('text-slate-500', !sfxOn);
                };
                b.onclick = function () {
                    sfxOn = !sfxOn; try { localStorage.setItem('zilal_sfx_v1', sfxOn ? '1' : '0'); } catch (e) { }
                    paint(); if (sfxOn) fire('مفتاح');
                };
                paint();
            }
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindSfxToggle);
            else bindSfxToggle();
        })();

        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape') return;
            const closers = [
                ['importCaseModal', typeof closeImportModal === 'function' ? closeImportModal : null],
                ['rankModal', typeof closeRankModal === 'function' ? closeRankModal : null],
                ['epilogueModal', typeof closeEpilogueModal === 'function' ? closeEpilogueModal : null],
                ['sealedEnvelopeModal', typeof closeSealedEnvelope === 'function' ? closeSealedEnvelope : null],
                ['caseTelegramModal', typeof acceptTelegramSummons === 'function' ? acceptTelegramSummons : null]
            ];
            for (const [id, fn] of closers) {
                const el = document.getElementById(id);
                if (el && !el.classList.contains('hidden') && fn) { fn(); return; }
            }
            const pad = document.getElementById('detectiveScratchpad');
            if (pad && !pad.classList.contains('hidden') && typeof toggleScratchpad === 'function') toggleScratchpad();
        });
