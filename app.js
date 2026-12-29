    (function () {
      "use strict";

      /**
       * @param {WordTuple} tuple
       * @param {string} pack
       * @returns {Word}
       */
      function toWordObj(tuple, pack) {
        return {
          id: tuple[0],
          word: tuple[1],
          indo: tuple[2],
          stress: tuple[3],
          category: tuple[4],
          example: tuple[5],
          trap: tuple[6],
          target: tuple[7],
          contextTag: tuple[8] || tuple[4],
          pack: pack
        };
      }

      const STORAGE_KEY = "field_agent_tactical_state_v3";
      const CONTENT_KEY = "field_agent_word_content_v1";
      // Bump this when the built-in content in data.js changes so browsers re-seed.
      const CONTENT_VERSION = 2;
      const ENV_KEY = "field_agent_env_override_v1";
      const VISIT_KEY = "field_agent_visit_v1";

      const DEFAULT_STATE = {
        xp: 0,
        streak: 1,
        lastPlayed: null,
        wordStats: {},
        sprint2Unlocked: false,
        sprint3Unlocked: false,
        sprint4Unlocked: false,
        sprint5Unlocked: false,
        customWords: [],
        customScripts: []
      };

      let appState = readSavedState();
      /** @type {Word[]} */
      let builtinWords = loadBuiltinWords();
      let drill = null;
      let countdownId = null;

      let shadowState = {
        scenarioId: DEFAULT_SHADOW_SCENARIOS[0].id,
        turnIndex: 0,
        mode: "echo", // 'echo' | 'role'
        rate: 1.0,
        playingScene: false,
        sceneTimer: null
      };

      /* =====================================================================
         3. Helpers & State Persistence
         ===================================================================== */
      /**
       * @param {string} id
       * @returns {HTMLElement | null}
       */
      function el(id) {
        return document.getElementById(id);
      }

      /**
       * Typed lookup for form fields (input/select/textarea).
       * @param {string} id
       * @returns {HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null}
       */
      function fieldEl(id) {
        return /** @type {any} */ (document.getElementById(id));
      }

      /**
       * @param {string} id
       * @returns {HTMLInputElement | null}
       */
      function checkEl(id) {
        return /** @type {HTMLInputElement | null} */ (document.getElementById(id));
      }

      /**
       * @param {string} id
       * @returns {HTMLButtonElement | null}
       */
      function btnEl(id) {
        return /** @type {HTMLButtonElement | null} */ (document.getElementById(id));
      }

      function esc(str) {
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      /** @type {ReturnType<typeof setTimeout> | undefined} */
      let toastTimer;

      function toast(message) {
        const node = el("toast-notification");
        if (!node) return;
        node.textContent = message;
        node.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => node.classList.remove("is-visible"), 2600);
      }

      function isoDay() {
        return new Date().toISOString().slice(0, 10);
      }

      function readSavedState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return structuredClone(DEFAULT_STATE);
          const data = JSON.parse(raw);
          return {
            xp: Number.isFinite(data.xp) ? data.xp : 0,
            streak: Number.isFinite(data.streak) && data.streak > 0 ? data.streak : 1,
            lastPlayed: data.lastPlayed || null,
            wordStats: data.wordStats && typeof data.wordStats === "object" ? data.wordStats : {},
            sprint2Unlocked: Boolean(data.sprint2Unlocked),
            sprint3Unlocked: Boolean(data.sprint3Unlocked),
            sprint4Unlocked: Boolean(data.sprint4Unlocked),
            sprint5Unlocked: Boolean(data.sprint5Unlocked),
            customWords: Array.isArray(data.customWords) ? data.customWords : [],
            customScripts: Array.isArray(data.customScripts) ? data.customScripts : []
          };
        } catch (err) {
          return structuredClone(DEFAULT_STATE);
        }
      }

      function persistState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        } catch (err) {
          // Ignore storage errors
        }
      }

      /* =====================================================================
         3b. Config, Environment & Word Content Store
         ===================================================================== */
      /** @returns {AppConfig} */
      function cfg() {
        return (window.APP_CONFIG || /** @type {any} */ ({}));
      }

      /** @returns {string} */
      function envName() {
        let override = "";
        try {
          override = String(localStorage.getItem(ENV_KEY) || "").trim();
        } catch (err) {
          override = "";
        }
        return override || String(cfg().environmentName || "Workplace").trim() || "Workplace";
      }

      /** @returns {string} */
      function appDisplayName() {
        return `${cfg().appName || "Field Agent"}: ${envName()} ${cfg().subject || "English Trainer"}`;
      }

      function applyConfig() {
        document.title = appDisplayName();
        document.querySelectorAll("[data-env-text]").forEach(node => {
          const tpl = node.getAttribute("data-env-text") || "";
          node.textContent = tpl
            .replaceAll("{appName}", cfg().appName || "Field Agent")
            .replaceAll("{Env}", envName())
            .replaceAll("{env}", envName().toLowerCase())
            .replaceAll("{subject}", cfg().subject || "English Trainer");
        });
        const envInput = fieldEl("in-env-name");
        if (envInput) envInput.value = envName();
      }

      function saveEnvOverride() {
        const input = fieldEl("in-env-name");
        const statusNode = el("env-save-status");
        const value = input ? input.value.trim() : "";
        try {
          if (value) localStorage.setItem(ENV_KEY, value);
          else localStorage.removeItem(ENV_KEY);
        } catch (err) {
          // Ignore storage errors
        }
        applyConfig();
        applyI18n();
        if (statusNode) statusNode.textContent = t("msg.env.set", { env: envName() });
        toast(t("msg.env.toast", { env: envName() }));
      }

      /* =====================================================================
         3c. i18n — UI language (Bahasa Indonesia default, English companion)
         ===================================================================== */
      const LANG_KEY = "field_agent_lang_v1";

      /** @returns {string} */
      function currentLang() {
        try {
          const saved = String(localStorage.getItem(LANG_KEY) || "").trim();
          if (saved && window.I18N && window.I18N[saved]) return saved;
        } catch (err) {
          // Ignore storage errors
        }
        return String(cfg().defaultLang || "id");
      }

      /**
       * Translate a dictionary key, substituting {env}/{Env}/{appName}/{subject}
       * tokens plus any per-call {var}s.
       * @param {string} key
       * @param {Record<string, string | number>} [vars]
       * @returns {string}
       */
      function t(key, vars) {
        const dicts = window.I18N || /** @type {Record<string, Record<string, string>>} */ ({});
        const lang = currentLang();
        let str = String((dicts[lang] && dicts[lang][key]) ?? (dicts.en && dicts.en[key]) ?? key);
        str = str
          .replaceAll("{appName}", cfg().appName || "Field Agent")
          .replaceAll("{Env}", envName())
          .replaceAll("{env}", envName().toLowerCase())
          .replaceAll("{subject}", cfg().subject || "English Trainer");
        if (vars) {
          Object.keys(vars).forEach(k => {
            str = str.split(`{${k}}`).join(String(vars[k]));
          });
        }
        return str;
      }

      function applyI18n() {
        document.querySelectorAll("[data-i18n]").forEach(node => {
          node.innerHTML = t(node.getAttribute("data-i18n") || "");
        });
        document.querySelectorAll("[data-i18n-ph]").forEach(node => {
          node.setAttribute("placeholder", t(node.getAttribute("data-i18n-ph") || ""));
        });
        document.querySelectorAll("[data-i18n-title]").forEach(node => {
          node.setAttribute("title", t(node.getAttribute("data-i18n-title") || ""));
        });
      }

      function populateLangSelect() {
        const sel = fieldEl("in-lang-select");
        if (!sel || !window.I18N_NAMES) return;
        sel.innerHTML = Object.keys(window.I18N_NAMES)
          .map(code => `<option value="${esc(code)}">${esc(window.I18N_NAMES[code])}</option>`)
          .join("");
        sel.value = currentLang();
      }

      /** @param {string} code */
      function setLang(code) {
        try {
          localStorage.setItem(LANG_KEY, code);
        } catch (err) {
          // Ignore storage errors
        }
        applyI18n();
        refreshTelemetry();
        populateWordBank();
        if (el("shadowing-view") && !el("shadowing-view").classList.contains("hidden")) {
          renderActiveShadowScene();
        }
        if (drill && !drill.answered) drawPrompt();
      }

      /** @returns {Word[]} */
      function seedBuiltinWords() {
        return CORE_100_WORDS.map(t => toWordObj(t, "sprint1"));
      }

      /** @param {Word[]} list */
      function persistBuiltinWords(list) {
        try {
          const store = { version: CONTENT_VERSION, words: list };
          localStorage.setItem(CONTENT_KEY, JSON.stringify(store));
        } catch (err) {
          // Ignore storage errors
        }
      }

      /** @returns {Word[]} */
      function loadBuiltinWords() {
        try {
          const raw = localStorage.getItem(CONTENT_KEY);
          if (raw) {
            const store = JSON.parse(raw);
            if (store && store.version === CONTENT_VERSION && Array.isArray(store.words)) {
              return store.words;
            }
          }
        } catch (err) {
          // Fall through to seed
        }
        const seeded = seedBuiltinWords();
        persistBuiltinWords(seeded);
        return seeded;
      }

      function resetBuiltinWords() {
        builtinWords = seedBuiltinWords();
        persistBuiltinWords(builtinWords);
        refreshTelemetry();
        populateWordBank();
        syncFilterSelects();
        toast(t("msg.reset.ok"));
      }

      /**
       * Removes a word from the built-in store or the user's custom words.
       * @param {string | number} wordId
       */
      function deleteWordFromBank(wordId) {
        const key = String(wordId);
        const builtinNext = builtinWords.filter(w => String(w.id) !== key);
        const customNext = (appState.customWords || []).filter(w => String(w.id) !== key);
        if (builtinNext.length === builtinWords.length && customNext.length === (appState.customWords || []).length) {
          return;
        }
        builtinWords = builtinNext;
        appState.customWords = customNext;
        persistBuiltinWords(builtinWords);
        persistState();
        refreshTelemetry();
        populateWordBank();
        syncFilterSelects();
        toast(t("msg.del.ok"));
      }

      function exportWordPack() {
        try {
          const words = getActiveLexicon();
          const envelope = {
            app: appDisplayName(),
            packName: `${envName()} Export — ${words.length} words`,
            version: CONTENT_VERSION,
            exportedAt: new Date().toISOString(),
            customWords: words.map(w => ({
              id: w.id,
              word: w.word,
              category: w.category,
              idTranslation: w.indo,
              pronunciationHint: w.stress,
              contextTag: w.contextTag,
              goodSentence: w.example,
              trapSentence: w.trap,
              sourcePack: w.pack
            }))
          };
          const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `field-agent-wordpack-${envName().toLowerCase()}-${isoDay()}.json`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          toast(t("msg.pack.exported", { n: words.length }));
        } catch (err) {
          toast(t("msg.pack.fail"));
        }
      }

      function reportVisit() {
        const endpoint = cfg().analytics && cfg().analytics.endpoint;
        if (!endpoint) return;
        try {
          if (localStorage.getItem(VISIT_KEY)) return;
          const visitorId = (window.crypto && crypto.randomUUID)
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
          fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              visitorId: visitorId,
              environment: envName(),
              product: appDisplayName()
            })
          }).then(res => {
            if (res && res.ok) localStorage.setItem(VISIT_KEY, visitorId);
          }).catch(() => {});
        } catch (err) {
          // Analytics must never break the app
        }
      }

      function getActiveLexicon() {
        const unlocked = {
          sprint1: true,
          sprint2: appState.sprint2Unlocked,
          sprint3: appState.sprint3Unlocked,
          sprint4: appState.sprint4Unlocked,
          sprint5: appState.sprint5Unlocked
        };
        const list = builtinWords.filter(w => unlocked[w.pack] !== false);
        if (Array.isArray(appState.customWords)) {
          list.push(...appState.customWords.map(item => ({ ...item, pack: item.pack || "custom" })));
        }
        return list;
      }

      function getAllShadowScenarios() {
        const customList = Array.isArray(appState.customScripts) ? appState.customScripts : [];
        return [...DEFAULT_SHADOW_SCENARIOS, ...customList];
      }

      /** @type {Map<string, HTMLOptionElement[]>} */
      const filterOptionTemplates = new Map();

      /**
       * Rebuilds a <select> from its original option template, keeping only
       * options whose value passes `visible`.
       * @param {HTMLSelectElement | null} sel
       * @param {(value: string) => boolean} visible
       * @returns {Set<string>} every option value present in the template
       */
      function syncFilterSelect(sel, visible) {
        /** @type {Set<string>} */
        const known = new Set();
        if (!sel) return known;
        if (!filterOptionTemplates.has(sel.id)) {
          filterOptionTemplates.set(sel.id, [...sel.options].map(o => /** @type {HTMLOptionElement} */ (o.cloneNode(true))));
        }
        const prev = sel.value;
        sel.innerHTML = "";
        for (const tpl of filterOptionTemplates.get(sel.id) || []) {
          known.add(tpl.value);
          if (visible(tpl.value)) sel.appendChild(tpl.cloneNode(true));
        }
        sel.value = prev;
        if (sel.selectedIndex < 0) sel.value = "all";
        return known;
      }

      /**
       * Shows only pack/category filter options that have words behind them.
       * Locked sprints appear once a pack import unlocks them; categories
       * follow the active lexicon, including ones from imported packs.
       */
      function syncFilterSelects() {
        const lexicon = getActiveLexicon();
        const unlocked = {
          sprint2: appState.sprint2Unlocked,
          sprint3: appState.sprint3Unlocked,
          sprint4: appState.sprint4Unlocked,
          sprint5: appState.sprint5Unlocked
        };
        const packsInUse = new Set(lexicon.map(w => w.pack));
        for (const id of ["filter-pack", "wb-filter-pack"]) {
          const sel = /** @type {HTMLSelectElement | null} */ (el(id));
          syncFilterSelect(sel, v => !(v in unlocked) || unlocked[v] || packsInUse.has(v));
        }
        const catSel = /** @type {HTMLSelectElement | null} */ (el("filter-category"));
        const cats = new Set(lexicon.map(w => w.category));
        const known = syncFilterSelect(catSel, v => v === "all" || cats.has(v));
        if (catSel) {
          [...cats].filter(c => c && !known.has(c)).sort().forEach(c => {
            const opt = document.createElement("option");
            opt.value = c;
            opt.textContent = c;
            catSel.appendChild(opt);
          });
        }
      }

      function statusOf(wordId) {
        const stat = appState.wordStats[wordId];
        return stat && stat.status ? stat.status : "new";
      }

      function recordAttempt(wordId, passed, xpBonus = 0) {
        const prev = appState.wordStats[wordId] || { status: "new", hits: 0, misses: 0 };
        if (passed) {
          prev.hits += 1;
          prev.status = (prev.hits >= 2 && prev.misses === 0) || prev.hits >= 3 ? "mastered" : "learning";
          appState.xp += 15 + xpBonus;
        } else {
          prev.misses += 1;
          prev.status = "learning";
          appState.xp += 4;
        }

        const today = isoDay();
        if (appState.lastPlayed !== today) {
          appState.streak = appState.lastPlayed ? appState.streak + 1 : 1;
          appState.lastPlayed = today;
        }

        appState.wordStats[wordId] = prev;
        persistState();
        refreshTelemetry();
      }

      function refreshTelemetry() {
        const words = getActiveLexicon();
        const total = words.length;
        let mastered = 0;
        let learning = 0;

        for (const w of words) {
          const st = statusOf(w.id);
          if (st === "mastered") mastered += 1;
          else if (st === "learning") learning += 1;
        }
        const fresh = Math.max(0, total - mastered - learning);

        if (el("hud-streak")) el("hud-streak").textContent = t("tel.streak", { n: appState.streak });
        if (el("hud-xp")) el("hud-xp").textContent = t("tel.xp", { xp: appState.xp });
        if (el("hud-mastery")) el("hud-mastery").textContent = t("tel.mastery", { mastered, total });

        if (el("mastery-title")) el("mastery-title").textContent = t("tel.title", { total });
        if (el("mastery-breakdown")) el("mastery-breakdown").textContent = t("tel.breakdown", { mastered, learning, fresh });
        if (el("bar-mastered")) el("bar-mastered").style.width = `${total ? (mastered / total) * 100 : 0}%`;
        if (el("bar-learning")) el("bar-learning").style.width = `${total ? (learning / total) * 100 : 0}%`;
      }

      /* =====================================================================
         4. Speech Synthesis & Safe Speech Recognition
         ===================================================================== */
      function stopAllAudio() {
        shadowState.playingScene = false;
        clearTimeout(shadowState.sceneTimer);
        try {
          if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
          }
        } catch (err) {
          // Ignore speech cleanup errors
        }
      }

      function speakPhrase(phrase, rate = 1.0, onEnd = null) {
        try {
          if (!("speechSynthesis" in window)) {
            toast(t("msg.speech.none"));
            if (onEnd) onEnd();
            return;
          }
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(phrase);
          utterance.lang = "en-US";
          utterance.rate = Number(rate) || 1.0;
          if (onEnd) {
            utterance.onend = onEnd;
            utterance.onerror = onEnd;
          }
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          toast(t("msg.audio.fail"));
          if (onEnd) onEnd();
        }
      }

      function listenWithMic(onTranscript, onFallback) {
        const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognitionCtor) {
          if (onFallback) onFallback(t("msg.mic.none"));
          return null;
        }
        try {
          const recog = new SpeechRecognitionCtor();
          recog.lang = "en-US";
          recog.interimResults = false;
          recog.maxAlternatives = 1;
          recog.onresult = (event) => {
            const spoken = event.results && event.results[0] && event.results[0][0]
              ? event.results[0][0].transcript
              : "";
            onTranscript(spoken);
          };
          recog.onerror = (event) => {
            if (onFallback) onFallback(t("msg.mic.note", { e: event.error || "unavailable" }));
          };
          recog.start();
          return recog;
        } catch (err) {
          if (onFallback) onFallback(t("msg.mic.denied"));
          return null;
        }
      }

      /* =====================================================================
         5. Gameplay Modes: Sniper, Voice, Trap, 60s Rapid Mix & Articulation Lab
         ===================================================================== */
      function filteredPool() {
        const pack = el("filter-pack") ? fieldEl("filter-pack").value : "all";
        const cat = el("filter-category") ? fieldEl("filter-category").value : "all";
        let list = getActiveLexicon();
        if (pack !== "all") list = list.filter(w => w.pack === pack);
        if (cat !== "all") list = list.filter(w => w.category === cat);
        return list.length ? list : getActiveLexicon();
      }

      function beginDrill(mode) {
        stopAllAudio();
        const pool = [...filteredPool()].sort(() => Math.random() - 0.5);
        if (mode !== "articulation" && !pool.length) {
          toast(t("msg.pool.empty"));
          return;
        }
        const seconds = mode === "rapid" ? 60 : mode === "articulation" ? 30 : 15;
        const limit = mode === "rapid" ? 40 : mode === "articulation" ? ARTICULATION_DRILLS.length : 10;

        drill = {
          mode: mode,
          pool: pool,
          artPool: [...ARTICULATION_DRILLS].sort(() => Math.random() - 0.5),
          idx: 0,
          score: 0,
          streak: 0,
          totalAsked: 0,
          totalCorrect: 0,
          missed: [],
          seconds: seconds,
          remaining: seconds,
          limit: limit,
          answered: false,
          step321: 0
        };

        if (el("lobby-view")) el("lobby-view").classList.add("hidden");
        if (el("shadowing-view")) el("shadowing-view").classList.add("hidden");
        if (el("arena-view")) el("arena-view").classList.remove("hidden");
        if (el("active-question-card")) el("active-question-card").classList.remove("hidden");
        if (el("session-debrief-card")) el("session-debrief-card").classList.add("hidden");
        if (el("hard-mode-wrapper")) {
          el("hard-mode-wrapper").classList.toggle("hidden", mode !== "sniper");
        }

        drawPrompt();
        runCountdown();
      }

      function runCountdown() {
        clearInterval(countdownId);
        if (!drill) return;

        const paintTimer = () => {
          if (!drill) return;
          const pct = Math.max(0, (drill.remaining / drill.seconds) * 100);
          if (el("arena-timer-text")) el("arena-timer-text").textContent = `${drill.remaining}s`;
          if (el("arena-timer-bar")) {
            el("arena-timer-bar").style.width = `${pct}%`;
            el("arena-timer-bar").className = `h-full transition-all duration-200 ${pct < 28 ? "bg-rose-500" : "bg-emerald-400"}`;
          }
        };

        paintTimer();
        countdownId = setInterval(() => {
          if (!drill) {
            clearInterval(countdownId);
            return;
          }
          drill.remaining -= 1;
          paintTimer();

          if (drill.remaining <= 0) {
            if (drill.mode === "rapid") {
              endDrill();
            } else if (!drill.answered) {
              submitOutcome(false, "Time expired before completing this drill.");
            }
          }
        }, 1000);
      }

      function subModeForTurn() {
        if (!drill) return "sniper";
        if (drill.mode === "rapid") {
          return drill.idx % 2 === 0 ? "sniper" : "trap";
        }
        return drill.mode;
      }

      function activeWord() {
        if (!drill || !drill.pool.length) return null;
        return drill.pool[drill.idx % drill.pool.length];
      }

      function activeArticulation() {
        if (!drill || !drill.artPool.length) return null;
        return drill.artPool[drill.idx % drill.artPool.length];
      }

      function findMatchingLexiconWord(wordText) {
        const target = String(wordText || "").toLowerCase();
        return getActiveLexicon().find(w => w.word.toLowerCase() === target) || null;
      }

      function drawPrompt() {
        if (!drill) return;
        drill.answered = false;
        drill.step321 = 0;
        if (drill.mode !== "rapid") {
          drill.remaining = drill.seconds;
        }

        const modeLabels = {
          sniper: t("d.mode.sniper"),
          voice: t("d.mode.voice"),
          trap: t("d.mode.trap"),
          rapid: t("d.mode.rapid"),
          articulation: t("d.mode.articulation")
        };

        if (el("arena-mode-badge")) el("arena-mode-badge").textContent = modeLabels[drill.mode] || "Drill";
        if (el("arena-step-label")) {
          el("arena-step-label").textContent = drill.mode === "rapid"
            ? t("d.step.rapid", { n: drill.idx + 1 })
            : t("d.step.normal", { n: Math.min(drill.idx + 1, drill.limit), total: drill.limit });
        }
        if (el("arena-feedback")) el("arena-feedback").classList.add("hidden");
        if (el("btn-next-item")) el("btn-next-item").classList.add("hidden");

        const body = el("arena-question-body");
        if (!body) return;

        const turnMode = subModeForTurn();

        if (turnMode === "articulation") {
          const item = activeArticulation();
          if (!item) return;

          body.innerHTML = `
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <span class="rounded-full border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold text-cyan-200">
                ${t("d.art.stress")}: ${esc(item.stress)}
              </span>
              <span class="rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
                ${t("d.art.badge")}
              </span>
            </div>

            <div class="mt-2 rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
              <p class="text-xs font-semibold text-emerald-300">${t("d.art.focus")}</p>
              <p class="text-xs sm:text-sm text-slate-200">${esc(item.clusterNote)}</p>
              <p class="text-xs text-slate-400">${t("d.art.slow")} <span class="text-slate-200">${esc(item.slowLine)}</span></p>
              <p class="text-sm sm:text-base font-semibold text-slate-50 pt-1">${esc(item.naturalLine)}</p>
            </div>

            <div class="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5">
              <span class="text-[11px] font-bold uppercase tracking-wider text-rose-300">${t("d.art.curve")}</span>
              <p class="mt-1 text-xs sm:text-sm font-medium text-rose-100">${esc(item.curveball)}</p>
              <p class="mt-1 text-xs text-emerald-200"><strong>${t("d.art.rescue")}</strong> "${esc(item.rescueLine)}"</p>
            </div>

            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" id="btn-art-321" class="tactical-btn btn-slate px-3.5 py-2 text-xs font-semibold">
                ${t("d.art.b321")} (<span id="art-321-count">0/3</span>)
              </button>
              <button type="button" id="btn-art-slow" class="tactical-btn btn-slate px-3.5 py-2 text-xs font-semibold">
                ${t("d.art.slowbtn")}
              </button>
              <button type="button" id="btn-art-normal" class="tactical-btn btn-slate px-3.5 py-2 text-xs font-semibold">
                ${t("d.art.normbtn")}
              </button>
              <button type="button" id="btn-art-mic" class="tactical-btn btn-emerald px-4 py-2 text-xs font-bold">
                ${t("d.art.mic")}
              </button>
            </div>

            <p id="art-voice-status" class="mt-3 text-xs text-slate-400">
              ${t("d.art.hint")}
            </p>

            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" data-art-grade="clear-smooth" class="art-grade-btn tactical-btn btn-slate px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                ${t("d.art.g1")}
              </button>
              <button type="button" data-art-grade="clear-choppy" class="art-grade-btn tactical-btn btn-slate px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
                ${t("d.art.g2")}
              </button>
              <button type="button" data-art-grade="needs-drill" class="art-grade-btn tactical-btn btn-slate px-3.5 py-1.5 text-xs font-semibold text-amber-300">
                ${t("d.art.g3")}
              </button>
            </div>
          `;

          if (el("btn-art-321")) {
            el("btn-art-321").onclick = () => {
              drill.step321 = Math.min(3, drill.step321 + 1);
              if (el("art-321-count")) el("art-321-count").textContent = `${drill.step321}/3`;
              const labels = [
                t("d.art.step1"),
                t("d.art.step2"),
                t("d.art.step3"),
                t("d.art.step4")
              ];
              if (el("art-voice-status")) el("art-voice-status").textContent = labels[drill.step321] || labels[3];
            };
          }
          if (el("btn-art-slow")) el("btn-art-slow").onclick = () => speakPhrase(`${item.word}. ${item.naturalLine}`, 0.75);
          if (el("btn-art-normal")) el("btn-art-normal").onclick = () => speakPhrase(item.rescueLine, 1.0);
          if (el("btn-art-mic")) {
            el("btn-art-mic").onclick = () => {
              if (drill.answered) return;
              if (el("art-voice-status")) el("art-voice-status").textContent = t("msg.listening.rescue");
              listenWithMic(
                (transcript) => {
                  if (drill.answered) return;
                  if (el("art-voice-status")) el("art-voice-status").textContent = t("msg.heard", { t: transcript });
                  const matched = transcript.toLowerCase().includes(item.word.toLowerCase());
                  submitArticulationGrade(item, matched ? "clear-smooth" : "clear-choppy", matched ? null : t("msg.heard.emph", { t: transcript, s: item.stress }));
                },
                (note) => {
                  if (el("art-voice-status")) el("art-voice-status").textContent = note;
                }
              );
            };
          }

          body.querySelectorAll(".art-grade-btn").forEach(btn => {
            btn.addEventListener("click", () => {
              if (drill.answered) return;
              submitArticulationGrade(item, btn.getAttribute("data-art-grade"), null);
            });
          });
          return;
        }

        const word = activeWord();
        if (!word) return;

        if (turnMode === "sniper") {
          const safeWord = word.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const gapped = word.example.replace(new RegExp(`\\b${safeWord}\\b`, "gi"), "______");
          const distractors = drill.pool
            .filter(w => w.id !== word.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(w => w.word);
          const choices = [word.word, ...distractors].sort(() => Math.random() - 0.5);
          const typingEnabled = Boolean(el("chk-hard-type") && checkEl("chk-hard-type").checked);

          body.innerHTML = `
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <span class="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">${esc(word.category)}</span>
              <span class="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300">${esc(word.contextTag || word.pack)}</span>
              <span class="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">ID: ${esc(word.indo)}</span>
            </div>
            <p class="mt-2 text-base sm:text-lg font-semibold text-slate-50">${esc(gapped)}</p>
            <p class="mt-1 text-xs text-slate-400">${t("d.sniper.stress")} <strong class="text-slate-200">${esc(word.stress)}</strong></p>
            ${typingEnabled ? `
              <div class="mt-4 flex flex-wrap gap-2">
                <input type="text" id="hard-answer-input" placeholder="${t("d.sniper.ph")}" autocomplete="off" class="flex-1 min-w-[200px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none" />
                <button type="button" id="btn-check-hard" class="tactical-btn btn-emerald px-4 py-2.5 text-sm font-bold">${t("d.sniper.check")}</button>
              </div>
            ` : `
              <div class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                ${choices.map(opt => `<button type="button" data-option="${esc(opt)}" class="choice-card text-sm">${esc(opt)}</button>`).join("")}
              </div>
            `}
          `;

          body.querySelectorAll(".choice-card").forEach(btn => {
            btn.addEventListener("click", () => {
              if (drill.answered) return;
              const picked = btn.getAttribute("data-option");
              const ok = picked.toLowerCase() === word.word.toLowerCase();
              body.querySelectorAll(".choice-card").forEach(c => {
                if (c.getAttribute("data-option").toLowerCase() === word.word.toLowerCase()) {
                  c.classList.add("is-correct");
                } else if (c === btn && !ok) {
                  c.classList.add("is-wrong");
                }
              });
              submitOutcome(ok, ok ? null : t("msg.expected", { w: word.word, i: word.indo }));
            });
          });

          const hardBtn = el("btn-check-hard");
          const hardInput = /** @type {HTMLInputElement | null} */ (fieldEl("hard-answer-input"));
          if (hardBtn && hardInput) {
            const verifyTyped = () => {
              if (drill.answered) return;
              const typed = hardInput.value.trim().toLowerCase();
              const ok = typed === word.word.toLowerCase();
              submitOutcome(ok, ok ? null : t("msg.wrote", { x: hardInput.value.trim(), w: word.word, i: word.indo }));
            };
            hardBtn.addEventListener("click", verifyTyped);
            hardInput.addEventListener("keydown", (e) => {
              if (e.key === "Enter") verifyTyped();
            });
            hardInput.focus();
          }
        } else if (turnMode === "voice") {
          body.innerHTML = `
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <span class="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">${esc(word.category)}</span>
              <span class="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300">${esc(word.contextTag || word.pack)}</span>
              <span class="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">ID: ${esc(word.indo)}</span>
            </div>
            <p class="mt-2 text-base sm:text-lg font-semibold text-slate-50">${esc(word.example)}</p>
            <p class="mt-1 text-xs text-slate-400">
              Target: <strong class="text-emerald-300">${esc(word.word)}</strong> • Stress: <strong class="text-slate-200">${esc(word.stress)}</strong>
            </p>
            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" id="btn-say-normal" class="tactical-btn btn-slate px-3.5 py-2 text-xs font-semibold">${t("d.voice.listen")}</button>
              <button type="button" id="btn-say-slow" class="tactical-btn btn-slate px-3.5 py-2 text-xs font-semibold">${t("d.voice.slow")}</button>
              <button type="button" id="btn-mic-capture" class="tactical-btn btn-emerald px-4 py-2 text-xs font-bold">${t("d.voice.mic")}</button>
            </div>
            <p id="voice-status-line" class="mt-3 text-xs text-slate-400">
              ${t("d.voice.hint")}
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" id="btn-self-clear" class="tactical-btn btn-slate px-3.5 py-1.5 text-xs font-semibold text-emerald-300">${t("d.voice.g1")}</button>
              <button type="button" id="btn-self-practice" class="tactical-btn btn-slate px-3.5 py-1.5 text-xs font-semibold text-amber-300">${t("d.voice.g2")}</button>
            </div>
          `;

          if (el("btn-say-normal")) el("btn-say-normal").onclick = () => speakPhrase(word.example, 1.0);
          if (el("btn-say-slow")) el("btn-say-slow").onclick = () => speakPhrase(word.example, 0.75);
          if (el("btn-mic-capture")) {
            el("btn-mic-capture").onclick = () => {
              if (drill.answered) return;
              if (el("voice-status-line")) el("voice-status-line").textContent = t("msg.listening.speak");
              listenWithMic(
                (transcript) => {
                  if (drill.answered) return;
                  if (el("voice-status-line")) el("voice-status-line").textContent = t("msg.heard", { t: transcript });
                  const matched = transcript.toLowerCase().includes(word.target.toLowerCase());
                  submitOutcome(matched, matched ? null : t("msg.heard.stress", { t: transcript, s: word.stress }));
                },
                (note) => {
                  if (el("voice-status-line")) el("voice-status-line").textContent = note;
                }
              );
            };
          }
          if (el("btn-self-clear")) {
            el("btn-self-clear").onclick = () => {
              if (!drill.answered) submitOutcome(true, null);
            };
          }
          if (el("btn-self-practice")) {
            el("btn-self-practice").onclick = () => {
              if (!drill.answered) submitOutcome(false, t("msg.rehearse", { s: word.stress }));
            };
          }
        } else {
          const firstIsNatural = Math.random() < 0.5;
          const lineA = firstIsNatural ? word.example : word.trap;
          const lineB = firstIsNatural ? word.trap : word.example;

          body.innerHTML = `
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <span class="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">${esc(word.category)}</span>
              <span class="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300">${esc(word.contextTag || word.pack)}</span>
              <span class="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">Target: ${esc(word.word)} (${esc(word.indo)})</span>
            </div>
            <p class="mt-2 text-base sm:text-lg font-semibold text-slate-50">
              ${t("d.trap.q", { env: esc(envName().toLowerCase()) })}
            </p>
            <div class="mt-4 grid grid-cols-1 gap-3">
              <button type="button" data-natural="${firstIsNatural ? "yes" : "no"}" class="choice-card text-sm">${esc(lineA)}</button>
              <button type="button" data-natural="${firstIsNatural ? "no" : "yes"}" class="choice-card text-sm">${esc(lineB)}</button>
            </div>
          `;

          body.querySelectorAll(".choice-card").forEach(btn => {
            btn.addEventListener("click", () => {
              if (drill.answered) return;
              const isNatural = btn.getAttribute("data-natural") === "yes";
              body.querySelectorAll(".choice-card").forEach(c => {
                if (c.getAttribute("data-natural") === "yes") c.classList.add("is-correct");
                else if (c === btn && !isNatural) c.classList.add("is-wrong");
              });
              submitOutcome(isNatural, isNatural ? null : t("msg.natural", { ex: word.example }));
            });
          });
        }
      }

      function submitArticulationGrade(item, grade, extraNote) {
        if (!drill || drill.answered) return;
        drill.answered = true;
        const passed = grade === "clear-smooth" || grade === "clear-choppy";
        const bonus = grade === "clear-smooth" ? 5 : 0;

        drill.totalAsked += 1;
        if (passed) {
          drill.totalCorrect += 1;
          drill.streak += 1;
          drill.score += (grade === "clear-smooth" ? 20 : 12) + Math.min(15, drill.streak * 2);
        } else {
          drill.streak = 0;
          drill.missed.push({
            id: item.id,
            word: item.word,
            indo: item.stress
          });
        }

        const matchedLex = findMatchingLexiconWord(item.word);
        if (matchedLex) {
          recordAttempt(matchedLex.id, passed, bonus);
        } else {
          appState.xp += passed ? 12 + bonus : 4;
          persistState();
          refreshTelemetry();
        }

        if (el("arena-score-hud")) {
          el("arena-score-hud").textContent = t("arena.score", { score: drill.score, streak: drill.streak });
        }

        const fb = el("arena-feedback");
        if (fb) {
          fb.className = `mt-4 rounded-xl border p-4 text-sm ${passed ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-100" : "border-rose-500/45 bg-rose-500/10 text-rose-100"}`;
          const gradeSummary = grade === "clear-smooth"
            ? t("fb.art.g1")
            : grade === "clear-choppy"
              ? t("fb.art.g2")
              : t("fb.art.g3", { s: item.stress });
          fb.innerHTML = `
            <div class="font-bold">${passed ? t("fb.art.ok") : t("fb.art.flag")}</div>
            <p class="mt-1 text-xs sm:text-sm text-slate-200">${esc(gradeSummary)}</p>
            ${extraNote ? `<p class="mt-1 text-xs text-slate-300">${esc(extraNote)}</p>` : ""}
            <p class="mt-1 text-xs text-slate-400">${t("d.art.rescue")} "${esc(item.rescueLine)}"</p>
          `;
          fb.classList.remove("hidden");
        }

        if (el("btn-next-item")) el("btn-next-item").classList.remove("hidden");
      }

      function submitOutcome(passed, detailNote) {
        if (!drill || drill.answered) return;
        drill.answered = true;
        const word = activeWord();

        drill.totalAsked += 1;
        if (passed) {
          drill.totalCorrect += 1;
          drill.streak += 1;
          drill.score += 10 + Math.min(20, drill.streak * 2);
        } else {
          drill.streak = 0;
          if (word) drill.missed.push(word);
        }

        if (word) recordAttempt(word.id, passed);

        if (el("arena-score-hud")) {
          el("arena-score-hud").textContent = t("arena.score", { score: drill.score, streak: drill.streak });
        }

        const fb = el("arena-feedback");
        if (fb && word) {
          fb.className = `mt-4 rounded-xl border p-4 text-sm ${passed ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-100" : "border-rose-500/45 bg-rose-500/10 text-rose-100"}`;
          fb.innerHTML = `
            <div class="font-bold">${passed ? t("fb.ok") : t("fb.flag")}</div>
            <p class="mt-1 text-xs sm:text-sm text-slate-200">
              <strong>${esc(word.word)}</strong> (${esc(word.indo)}) • <span class="text-slate-300">${esc(word.stress)}</span>
            </p>
            ${detailNote ? `<p class="mt-1 text-xs text-slate-300">${esc(detailNote)}</p>` : ""}
            <p class="mt-1 text-xs text-slate-400">${t("fb.ex")}: ${esc(word.example)}</p>
          `;
          fb.classList.remove("hidden");
        }

        if (drill.mode === "rapid") {
          setTimeout(() => {
            if (drill && drill.remaining > 0) {
              drill.idx += 1;
              drawPrompt();
            }
          }, 650);
        } else if (el("btn-next-item")) {
          el("btn-next-item").classList.remove("hidden");
        }
      }

      function advanceTurn() {
        if (!drill) return;
        drill.idx += 1;
        if (drill.mode !== "rapid" && drill.idx >= drill.limit) {
          endDrill();
          return;
        }
        drawPrompt();
        runCountdown();
      }

      function endDrill() {
        clearInterval(countdownId);
        stopAllAudio();
        if (!drill) return;

        if (el("active-question-card")) el("active-question-card").classList.add("hidden");
        if (el("session-debrief-card")) el("session-debrief-card").classList.remove("hidden");

        if (el("debrief-summary-line")) {
          el("debrief-summary-line").textContent = t("deb.summary", { asked: drill.totalAsked, correct: drill.totalCorrect, score: drill.score, xp: appState.xp });
        }

        const missedBox = el("debrief-missed-list");
        if (missedBox) {
          if (drill.missed.length) {
            const unique = [...new Map(drill.missed.map(w => [w.id, w])).values()];
            missedBox.innerHTML = `<strong class="text-amber-300">${t("deb.flagged")}</strong> ${unique.map(w => `${esc(w.word)} (${esc(w.indo)})`).join(" • ")}`;
          } else {
            missedBox.innerHTML = `<strong class="text-emerald-300">${t("deb.perfect")}</strong>`;
          }
        }
      }

      function exitToLobby() {
        clearInterval(countdownId);
        stopAllAudio();
        drill = null;
        if (el("arena-view")) el("arena-view").classList.add("hidden");
        if (el("shadowing-view")) el("shadowing-view").classList.add("hidden");
        if (el("lobby-view")) el("lobby-view").classList.remove("hidden");
        refreshTelemetry();
      }

      /* =====================================================================
         6. Shadowing Conversation Mode, Connector Swaps & Custom Script Input
         ===================================================================== */
      function openShadowingView() {
        stopAllAudio();
        clearInterval(countdownId);
        if (el("lobby-view")) el("lobby-view").classList.add("hidden");
        if (el("arena-view")) el("arena-view").classList.add("hidden");
        if (el("shadowing-view")) el("shadowing-view").classList.remove("hidden");
        renderScenarioSelect();
        renderActiveShadowScene();
        renderConnectorSwapDrills();
      }

      function renderConnectorSwapDrills() {
        const box = el("connector-swap-drills");
        if (!box) return;
        box.innerHTML = CONNECTOR_SWAP_DRILLS.map((d, idx) => `
          <div class="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-emerald-300">${esc(d.label)}</span>
              <span class="text-[11px] text-amber-300">${esc(d.note)}</span>
            </div>
            <p class="text-xs text-slate-200"><strong>A:</strong> "${esc(d.original)}"</p>
            <p class="text-xs text-cyan-200"><strong>B:</strong> "${esc(d.swapped)}"</p>
            <div class="flex gap-2 pt-1">
              <button type="button" data-swap-speak="${idx}" data-variant="original" class="swap-speak-btn tactical-btn btn-slate px-2.5 py-1 text-[11px]">${t("sh.swap.a")}</button>
              <button type="button" data-swap-speak="${idx}" data-variant="swapped" class="swap-speak-btn tactical-btn btn-slate px-2.5 py-1 text-[11px]">${t("sh.swap.b")}</button>
            </div>
          </div>
        `).join("");

        box.querySelectorAll(".swap-speak-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const i = Number(btn.getAttribute("data-swap-speak")) || 0;
            const variant = btn.getAttribute("data-variant");
            const item = CONNECTOR_SWAP_DRILLS[i];
            if (!item) return;
            speakPhrase(variant === "swapped" ? item.swapped : item.original, shadowState.rate);
          });
        });
      }

      function renderScenarioSelect() {
        const sel = fieldEl("shadow-scenario-select");
        if (!sel) return;
        const scenes = getAllShadowScenarios();
        if (!scenes.some(s => s.id === shadowState.scenarioId)) {
          shadowState.scenarioId = scenes[0].id;
        }
        sel.innerHTML = scenes.map(s => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join("");
        sel.value = String(shadowState.scenarioId);
      }

      function currentShadowScene() {
        const scenes = getAllShadowScenarios();
        return scenes.find(s => s.id === shadowState.scenarioId) || scenes[0];
      }

      function highlightTargetsInText(text, targets) {
        let safe = esc(text);
        const list = Array.isArray(targets) ? [...targets].filter(Boolean).sort((a, b) => b.length - a.length) : [];
        for (const t of list) {
          const escapedTerm = esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          safe = safe.replace(new RegExp(`\\b(${escapedTerm})\\b`, "gi"), `<span class="vocab-highlight">$1</span>`);
        }
        return safe;
      }

      function renderActiveShadowScene() {
        const scene = currentShadowScene();
        if (!scene || !Array.isArray(scene.turns) || !scene.turns.length) return;

        if (shadowState.turnIndex >= scene.turns.length) shadowState.turnIndex = 0;
        const turn = scene.turns[shadowState.turnIndex];

        if (el("shadow-scene-title")) el("shadow-scene-title").textContent = scene.title;
        if (el("shadow-scene-context")) el("shadow-scene-context").textContent = scene.context || t("sh.fallbackctx");

        const container = el("shadow-turns-container");
        if (container) {
          container.innerHTML = scene.turns.map((trn, i) => {
            const isActive = i === shadowState.turnIndex;
            const isUser = trn.role === "user" || /^you$/i.test(trn.speaker.trim());
            const roleTag = isUser
              ? `<span class="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">${t("sh.yourturn.tag")}</span>`
              : `<span class="rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">${esc(trn.speaker)}</span>`;

            return `
              <div data-turn-index="${i}" class="turn-card cursor-pointer ${isActive ? "is-active-turn" : ""} ${isUser ? "is-user-turn" : ""}">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-mono text-slate-400">#${i + 1}</span>
                    <strong class="text-xs sm:text-sm text-slate-100">${esc(trn.speaker)}</strong>
                    ${roleTag}
                  </div>
                  <button type="button" data-play-turn="${i}" class="shadow-line-play tactical-btn btn-slate px-2.5 py-1 text-xs">
                    🔊 ${shadowState.rate}x
                  </button>
                </div>
                <p class="text-xs sm:text-sm text-slate-200">${highlightTargetsInText(trn.text, trn.targets)}</p>
              </div>
            `;
          }).join("");

          container.querySelectorAll(".turn-card").forEach(card => {
            card.addEventListener("click", (e) => {
              if (/** @type {HTMLElement} */ (e.target).closest(".shadow-line-play")) return;
              shadowState.turnIndex = Number(card.getAttribute("data-turn-index")) || 0;
              renderActiveShadowScene();
            });
          });

          container.querySelectorAll(".shadow-line-play").forEach(btn => {
            btn.addEventListener("click", (e) => {
              e.stopPropagation();
              const idx = Number(btn.getAttribute("data-play-turn")) || 0;
              shadowState.turnIndex = idx;
              renderActiveShadowScene();
              speakPhrase(scene.turns[idx].text, shadowState.rate);
            });
          });
        }

        if (el("shadow-active-turn-label")) {
          el("shadow-active-turn-label").textContent = t("sh.turn", { n: shadowState.turnIndex + 1, total: scene.turns.length, speaker: turn.speaker });
        }
        if (el("shadow-mode-hint")) {
          el("shadow-mode-hint").textContent = shadowState.mode === "role"
            ? t("sh.hint.role")
            : t("sh.hint.echo");
        }
        if (el("shadow-active-stress")) {
          el("shadow-active-stress").textContent = t("sh.stresscue", { x: turn.stress || turn.text });
        }
        if (el("shadow-active-indo")) {
          el("shadow-active-indo").textContent = turn.indo ? `ID: ${turn.indo}` : "";
        }
      }

      function playFullSceneSequentially() {
        const scene = currentShadowScene();
        if (!scene || !scene.turns.length) return;
        stopAllAudio();
        shadowState.playingScene = true;

        const speakAt = (index) => {
          if (!shadowState.playingScene || index >= scene.turns.length) {
            shadowState.playingScene = false;
            return;
          }
          shadowState.turnIndex = index;
          renderActiveShadowScene();

          const t = scene.turns[index];
          const isUser = t.role === "user" || /^you$/i.test(t.speaker.trim());

          if (shadowState.mode === "role" && isUser) {
            if (el("shadow-speech-feedback")) {
              el("shadow-speech-feedback").textContent = t("sh.yourturn", { speaker: t.speaker });
            }
            shadowState.playingScene = false;
            return;
          }

          speakPhrase(t.text, shadowState.rate, () => {
            if (!shadowState.playingScene) return;
            shadowState.sceneTimer = setTimeout(() => speakAt(index + 1), 450);
          });
        };

        speakAt(shadowState.turnIndex);
      }

      function saveCustomShadowScript() {
        const title = (el("in-custom-script-title") ? fieldEl("in-custom-script-title").value : "").trim();
        const context = (el("in-custom-script-context") ? fieldEl("in-custom-script-context").value : "").trim();
        const rawLines = (el("in-custom-script-lines") ? fieldEl("in-custom-script-lines").value : "").trim();
        const statusEl = el("custom-script-status");

        if (!title || !rawLines) {
          if (statusEl) statusEl.textContent = t("msg.script.need");
          return;
        }

        const lines = rawLines.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const turns = lines.map((line, idx) => {
          const match = line.match(/^([^:]{1,32}):\s*(.+)$/);
          const speaker = match ? match[1].trim() : (idx % 2 === 0 ? "Colleague" : "You");
          const text = match ? match[2].trim() : line;
          const isUser = /^(you|me|rian|agent)$/i.test(speaker);
          return {
            speaker: speaker,
            role: isUser ? "user" : "other",
            text: text,
            stress: text,
            indo: "",
            targets: []
          };
        });

        const newId = `custom-scene-${Date.now()}`;
        appState.customScripts.push({
          id: newId,
          title: `★ ${title}`,
          context: context || `Custom ${envName().toLowerCase()} shadowing script`,
          turns: turns
        });

        persistState();
        shadowState.scenarioId = newId;
        shadowState.turnIndex = 0;
        renderScenarioSelect();
        renderActiveShadowScene();

        if (el("in-custom-script-title")) fieldEl("in-custom-script-title").value = "";
        if (el("in-custom-script-context")) fieldEl("in-custom-script-context").value = "";
        if (el("in-custom-script-lines")) fieldEl("in-custom-script-lines").value = "";
        if (statusEl) statusEl.textContent = t("msg.script.saved", { title, n: turns.length });
        toast(t("msg.script.toast", { title }));
      }

      /* =====================================================================
         7. Word Bank, Expansion Packs (Sprints 2–5), Bulk Import & Backup
         ===================================================================== */
      function populateWordBank() {
        const tbody = el("wordbank-table-body");
        if (!tbody) return;

        const query = (el("wb-filter-search") ? fieldEl("wb-filter-search").value : "").trim().toLowerCase();
        const pack = el("wb-filter-pack") ? fieldEl("wb-filter-pack").value : "all";
        const status = el("wb-filter-status") ? fieldEl("wb-filter-status").value : "all";

        const filtered = getActiveLexicon().filter(w => {
          const st = statusOf(w.id);
          if (pack !== "all" && w.pack !== pack) return false;
          if (status !== "all" && st !== status) return false;
          if (!query) return true;
          return (
            w.word.toLowerCase().includes(query) ||
            w.indo.toLowerCase().includes(query) ||
            w.example.toLowerCase().includes(query) ||
            w.category.toLowerCase().includes(query) ||
            String(w.contextTag || "").toLowerCase().includes(query)
          );
        });

        if (!filtered.length) {
          tbody.innerHTML = `<tr><td colspan="8" class="px-4 py-6 text-center text-slate-400">${t("wb.empty")}</td></tr>`;
          return;
        }

        tbody.innerHTML = filtered.map(w => {
          const st = statusOf(w.id);
          const badgeStyle = st === "mastered"
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
            : st === "learning"
              ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
              : "border-cyan-500/40 bg-cyan-500/15 text-cyan-300";
          const stText = t(`wb.status.${st}`);
          return `
            <tr class="hover:bg-slate-900/50">
              <td class="px-3 py-2.5 text-slate-400 font-mono text-xs">${esc(w.id)}</td>
              <td class="px-3 py-2.5 font-bold text-slate-100">${esc(w.word)}</td>
              <td class="px-3 py-2.5 text-emerald-300 font-medium">${esc(w.indo)}</td>
              <td class="px-3 py-2.5 text-slate-300 text-xs">
                <div>${esc(w.stress)}</div>
                <div class="text-slate-500">${esc(w.contextTag || w.category)}</div>
              </td>
              <td class="px-3 py-2.5"><span class="rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeStyle}">${stText}</span></td>
              <td class="px-3 py-2.5 text-slate-300 text-xs">${esc(w.example)}</td>
              <td class="px-3 py-2.5"><button type="button" data-listen="${esc(w.example)}" class="wb-audio-btn tactical-btn btn-slate px-2.5 py-1 text-xs">🔊</button></td>
              <td class="px-3 py-2.5"><button type="button" data-del-word="${esc(w.id)}" class="wb-del-btn tactical-btn btn-rose px-2.5 py-1 text-xs" title="${t("wb.del.title")}">🗑</button></td>
            </tr>
          `;
        }).join("");

        tbody.querySelectorAll(".wb-audio-btn").forEach(btn => {
          btn.addEventListener("click", () => speakPhrase(btn.getAttribute("data-listen"), 1.0));
        });
        tbody.querySelectorAll(".wb-del-btn").forEach(btn => {
          btn.addEventListener("click", () => deleteWordFromBank(btn.getAttribute("data-del-word")));
        });
      }

      function saveCustomWord() {
        const wordVal = (el("in-custom-word") ? fieldEl("in-custom-word").value : "").trim();
        const indoVal = (el("in-custom-indo") ? fieldEl("in-custom-indo").value : "").trim();
        const catVal = el("in-custom-cat") ? fieldEl("in-custom-cat").value : "Execution";
        const stressVal = (el("in-custom-stress") ? fieldEl("in-custom-stress").value : "").trim() || wordVal;
        let exampleVal = (el("in-custom-example") ? fieldEl("in-custom-example").value : "").trim();

        const statusNode = el("custom-word-status");
        if (!wordVal || !indoVal) {
          if (statusNode) statusNode.textContent = t("msg.word.need");
          return;
        }

        if (!exampleVal) {
          exampleVal = `Let's ${wordVal} before our next sync.`;
        } else if (!exampleVal.toLowerCase().includes(wordVal.toLowerCase())) {
          exampleVal = `${exampleVal} (${wordVal})`;
        }

        const nextId = getActiveLexicon().reduce((max, item) => Math.max(max, Number(item.id) || 0), 500) + 1;
        appState.customWords.push({
          id: nextId,
          word: wordVal,
          indo: indoVal,
          stress: stressVal,
          category: catVal,
          contextTag: `Custom • ${catVal}`,
          example: exampleVal,
          trap: `Let's ${wordVal} the living room cushion into a pizza.`,
          target: wordVal.split(/\s+/)[0],
          pack: "custom"
        });

        persistState();
        refreshTelemetry();
        populateWordBank();
        syncFilterSelects();

        if (el("in-custom-word")) fieldEl("in-custom-word").value = "";
        if (el("in-custom-indo")) fieldEl("in-custom-indo").value = "";
        if (el("in-custom-stress")) fieldEl("in-custom-stress").value = "";
        if (el("in-custom-example")) fieldEl("in-custom-example").value = "";
        if (statusNode) statusNode.textContent = t("msg.word.saved", { w: wordVal });
        toast(t("msg.word.toast", { w: wordVal }));
      }

      function normalizeImportedWord(rawItem, idx, fallbackPack = "custom") {
        const word = String(rawItem.word || "").trim();
        if (!word) return null;
        const indo = String(rawItem.indo || rawItem.idTranslation || "").trim() || "makna kerja";
        const stress = String(rawItem.stress || rawItem.pronunciationHint || word).trim();
        const category = String(rawItem.category || "Execution").trim() || "Execution";
        const contextTag = String(rawItem.contextTag || category).trim();
        const example = String(rawItem.example || rawItem.goodSentence || `Let's use ${word} in today's sync.`).trim();
        const trap = String(rawItem.trap || rawItem.trapSentence || `Let's ${word} a sandwich for lunch.`).trim();
        const target = String(rawItem.target || word.split(/\s+/)[0]).trim();
        const srcPack = String(rawItem.sourcePack || rawItem.pack || fallbackPack).toLowerCase();
        const pack = srcPack.includes("sprint 1") || srcPack === "sprint1"
          ? "sprint1"
          : srcPack.includes("sprint 5") || srcPack === "sprint5"
          ? "sprint5"
          : srcPack.includes("sprint 4") || srcPack === "sprint4"
            ? "sprint4"
            : srcPack.includes("sprint 3") || srcPack === "sprint3"
              ? "sprint3"
              : srcPack.includes("sprint 2") || srcPack === "sprint2"
                ? "sprint2"
                : "custom";

        return {
          id: rawItem.id || `imp-${Date.now()}-${idx}`,
          word,
          indo,
          stress,
          category,
          contextTag,
          example,
          trap,
          target,
          pack
        };
      }

      function runBulkImport() {
        const raw = (el("in-bulk-words") ? fieldEl("in-bulk-words").value : "").trim();
        const statusNode = el("bulk-import-status");
        if (!raw) {
          if (statusNode) statusNode.textContent = t("msg.bulk.need");
          return;
        }

        const existingWords = new Set(getActiveLexicon().map(w => w.word.toLowerCase()));
        let added = 0;

        try {
          if (raw.startsWith("{") || raw.startsWith("[")) {
            const parsed = JSON.parse(raw);
            const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.customWords) ? parsed.customWords : []);
            arr.forEach((item, i) => {
              const norm = normalizeImportedWord(item, i, "custom");
              if (norm && !existingWords.has(norm.word.toLowerCase())) {
                appState.customWords.push(norm);
                existingWords.add(norm.word.toLowerCase());
                added += 1;
              }
            });
          } else {
            const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
            lines.forEach((line, i) => {
              const parts = line.split("|").map(p => p.trim());
              if (!parts[0] || !parts[1]) return;
              const norm = normalizeImportedWord({
                word: parts[0],
                indo: parts[1],
                category: parts[2] || "Execution",
                stress: parts[3] || parts[0],
                example: parts[4] || `Let's ${parts[0]} in today's sync.`
              }, i, "custom");
              if (norm && !existingWords.has(norm.word.toLowerCase())) {
                appState.customWords.push(norm);
                existingWords.add(norm.word.toLowerCase());
                added += 1;
              }
            });
          }

          persistState();
          refreshTelemetry();
          populateWordBank();
          syncFilterSelects();
          if (el("in-bulk-words")) fieldEl("in-bulk-words").value = "";
          if (statusNode) statusNode.textContent = t("msg.bulk.ok", { n: added });
          toast(t("msg.bulk.toast", { n: added }));
        } catch (err) {
          if (statusNode) statusNode.textContent = t("msg.bulk.fail");
        }
      }

      function exportSaveJson() {
        try {
          const envelope = {
            product: appDisplayName(),
            exportedAt: new Date().toISOString(),
            state: appState
          };
          const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `field-agent-save-${isoDay()}.json`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          toast(t("msg.save.exported"));
        } catch (err) {
          toast(t("msg.save.fail"));
        }
      }

      function openJsonPicker() {
        const picker = el("json-file-input");
        if (picker) picker.click();
      }

      /** @param {Event} ev */
      function onJsonFileSelected(ev) {
        const fileInput = /** @type {HTMLInputElement | null} */ (ev.target);
        const file = fileInput && fileInput.files && fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ""));

            // Case 1: Sprint 2–5 expansion pack JSON with customWords array
            if (parsed && Array.isArray(parsed.customWords) && !parsed.state) {
              const packTitle = String(parsed.packName || "").toLowerCase();
              if (packTitle.includes("sprint 2")) appState.sprint2Unlocked = true;
              if (packTitle.includes("sprint 3")) appState.sprint3Unlocked = true;
              if (packTitle.includes("sprint 4")) appState.sprint4Unlocked = true;
              if (packTitle.includes("sprint 5")) appState.sprint5Unlocked = true;

              const existingWords = new Set(getActiveLexicon().map(w => w.word.toLowerCase()));
              let addedCount = 0;
              parsed.customWords.forEach((raw, i) => {
                const norm = normalizeImportedWord(raw, i, "custom");
                if (norm && !existingWords.has(norm.word.toLowerCase())) {
                  appState.customWords.push(norm);
                  existingWords.add(norm.word.toLowerCase());
                  addedCount += 1;
                  if (norm.pack === "sprint2") appState.sprint2Unlocked = true;
                  if (norm.pack === "sprint3") appState.sprint3Unlocked = true;
                  if (norm.pack === "sprint4") appState.sprint4Unlocked = true;
                  if (norm.pack === "sprint5") appState.sprint5Unlocked = true;
                }
              });
              persistState();
              refreshTelemetry();
              populateWordBank();
              syncFilterSelects();
              toast(t("msg.pack.imported", { n: addedCount, pack: parsed.packName || "expansion pack" }));
              return;
            }

            // Case 2: Full state save export
            const src = parsed && parsed.state && typeof parsed.state === "object" ? parsed.state : parsed;
            if (!src || typeof src !== "object") throw new Error("Invalid save format");

            appState = {
              xp: Number.isFinite(src.xp) ? src.xp : 0,
              streak: Number.isFinite(src.streak) && src.streak > 0 ? src.streak : 1,
              lastPlayed: src.lastPlayed || null,
              wordStats: src.wordStats && typeof src.wordStats === "object" ? src.wordStats : {},
              sprint2Unlocked: Boolean(src.sprint2Unlocked),
              sprint3Unlocked: Boolean(src.sprint3Unlocked),
              sprint4Unlocked: Boolean(src.sprint4Unlocked),
              sprint5Unlocked: Boolean(src.sprint5Unlocked),
              customWords: Array.isArray(src.customWords) ? src.customWords : [],
              customScripts: Array.isArray(src.customScripts) ? src.customScripts : []
            };
            persistState();
            refreshTelemetry();
            populateWordBank();
            syncFilterSelects();
            renderScenarioSelect();
            renderActiveShadowScene();
            toast(t("msg.save.restored"));
          } catch (err) {
            toast(t("msg.save.invalid"));
          }
        };
        reader.readAsText(file);
        fileInput.value = "";
      }

      /* =====================================================================
         8. Modal Navigation & Event Listeners
         ===================================================================== */
      function setGuideTab(tabId) {
        document.querySelectorAll(".guide-tab").forEach(btn => {
          const active = btn.getAttribute("data-guide-tab") === tabId;
          btn.className = `guide-tab tactical-btn px-3 py-1.5 text-xs font-semibold ${active ? "btn-emerald" : "btn-slate"}`;
        });
        document.querySelectorAll(".guide-pane").forEach(pane => {
          pane.classList.toggle("hidden", pane.id !== tabId);
        });
      }

      function openGuideModal(initialTab = "pane-modes") {
        setGuideTab(initialTab);
        if (el("guide-modal")) el("guide-modal").classList.add("is-open");
      }

      function openSettingsModal() {
        if (el("settings-modal")) el("settings-modal").classList.add("is-open");
      }

      function closeSettingsModal() {
        if (el("settings-modal")) el("settings-modal").classList.remove("is-open");
      }

      function closeGuideModal() {
        if (el("guide-modal")) el("guide-modal").classList.remove("is-open");
      }

      function openWordbankModal() {
        populateWordBank();
        if (el("wordbank-modal")) el("wordbank-modal").classList.add("is-open");
      }

      function closeWordbankModal() {
        if (el("wordbank-modal")) el("wordbank-modal").classList.remove("is-open");
      }

      function bindEvents() {
        document.querySelectorAll("[data-start-mode]").forEach(btn => {
          btn.addEventListener("click", () => {
            beginDrill(btn.getAttribute("data-start-mode"));
          });
        });

        if (el("btn-open-shadowing")) el("btn-open-shadowing").addEventListener("click", openShadowingView);
        if (el("btn-shadow-back-lobby")) el("btn-shadow-back-lobby").addEventListener("click", exitToLobby);

        if (el("btn-toggle-custom-script")) {
          el("btn-toggle-custom-script").addEventListener("click", () => {
            const drawer = el("custom-script-drawer");
            if (drawer) drawer.classList.toggle("hidden");
          });
        }
        if (el("btn-save-custom-script")) el("btn-save-custom-script").addEventListener("click", saveCustomShadowScript);

        if (el("shadow-scenario-select")) {
          el("shadow-scenario-select").addEventListener("change", (e) => {
            stopAllAudio();
            shadowState.scenarioId = /** @type {HTMLSelectElement} */ (e.target).value;
            shadowState.turnIndex = 0;
            renderActiveShadowScene();
          });
        }

        if (el("btn-shadow-mode-echo")) {
          el("btn-shadow-mode-echo").addEventListener("click", () => {
            shadowState.mode = "echo";
            el("btn-shadow-mode-echo").className = "tactical-btn btn-active-pill flex-1 px-3 py-2 text-xs font-bold";
            el("btn-shadow-mode-role").className = "tactical-btn btn-slate flex-1 px-3 py-2 text-xs font-bold";
            renderActiveShadowScene();
          });
        }

        if (el("btn-shadow-mode-role")) {
          el("btn-shadow-mode-role").addEventListener("click", () => {
            shadowState.mode = "role";
            el("btn-shadow-mode-role").className = "tactical-btn btn-active-pill flex-1 px-3 py-2 text-xs font-bold";
            el("btn-shadow-mode-echo").className = "tactical-btn btn-slate flex-1 px-3 py-2 text-xs font-bold";
            renderActiveShadowScene();
          });
        }

        document.querySelectorAll(".shadow-rate-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const rate = Number(btn.getAttribute("data-shadow-rate")) || 1.0;
            shadowState.rate = rate;
            document.querySelectorAll(".shadow-rate-btn").forEach(b => {
              const selected = Number(b.getAttribute("data-shadow-rate")) === rate;
              b.className = `shadow-rate-btn tactical-btn flex-1 px-2.5 py-2 text-xs ${selected ? "btn-active-pill font-bold" : "btn-slate font-semibold"}`;
            });
            renderActiveShadowScene();
          });
        });

        if (el("btn-shadow-play-scene")) el("btn-shadow-play-scene").addEventListener("click", playFullSceneSequentially);
        if (el("btn-shadow-stop-audio")) {
          el("btn-shadow-stop-audio").addEventListener("click", () => {
            stopAllAudio();
            toast(t("msg.audio.stopped"));
          });
        }

        if (el("btn-shadow-listen-turn")) {
          el("btn-shadow-listen-turn").addEventListener("click", () => {
            const scene = currentShadowScene();
            const turn = scene && scene.turns[shadowState.turnIndex];
            if (turn) speakPhrase(turn.text, shadowState.rate);
          });
        }

        if (el("btn-shadow-mic")) {
          el("btn-shadow-mic").addEventListener("click", () => {
            const scene = currentShadowScene();
            const turn = scene && scene.turns[shadowState.turnIndex];
            if (!turn) return;
            if (el("shadow-speech-feedback")) el("shadow-speech-feedback").textContent = t("msg.listening.line");
            listenWithMic(
              (transcript) => {
                if (el("shadow-speech-feedback")) el("shadow-speech-feedback").textContent = t("msg.heard.shadow", { t: transcript });
                appState.xp += 12;
                persistState();
                refreshTelemetry();
              },
              (note) => {
                if (el("shadow-speech-feedback")) el("shadow-speech-feedback").textContent = note;
              }
            );
          });
        }

        if (el("btn-shadow-logged")) {
          el("btn-shadow-logged").addEventListener("click", () => {
            appState.xp += 10;
            persistState();
            refreshTelemetry();
            if (el("shadow-speech-feedback")) el("shadow-speech-feedback").textContent = t("msg.turn.logged");
            toast(t("msg.turn.toast"));
          });
        }

        if (el("btn-shadow-next-turn")) {
          el("btn-shadow-next-turn").addEventListener("click", () => {
            const scene = currentShadowScene();
            if (!scene || !scene.turns.length) return;
            shadowState.turnIndex = (shadowState.turnIndex + 1) % scene.turns.length;
            renderActiveShadowScene();
            const nextTurn = scene.turns[shadowState.turnIndex];
            const isUser = nextTurn.role === "user" || /^you$/i.test(nextTurn.speaker.trim());
            if (!(shadowState.mode === "role" && isUser)) {
              speakPhrase(nextTurn.text, shadowState.rate);
            }
          });
        }

        if (el("btn-quit-session")) el("btn-quit-session").addEventListener("click", exitToLobby);
        if (el("btn-next-item")) el("btn-next-item").addEventListener("click", advanceTurn);
        if (el("btn-replay-mode")) el("btn-replay-mode").addEventListener("click", () => drill && beginDrill(drill.mode));
        if (el("btn-return-lobby")) el("btn-return-lobby").addEventListener("click", exitToLobby);
        if (el("chk-hard-type")) el("chk-hard-type").addEventListener("change", () => drill && drawPrompt());

        if (el("btn-open-guide")) el("btn-open-guide").addEventListener("click", () => openGuideModal("pane-modes"));
        if (el("btn-open-settings")) el("btn-open-settings").addEventListener("click", openSettingsModal);
        if (el("btn-close-settings")) el("btn-close-settings").addEventListener("click", closeSettingsModal);
        if (el("btn-close-guide")) el("btn-close-guide").addEventListener("click", closeGuideModal);
        document.querySelectorAll(".guide-tab").forEach(btn => {
          btn.addEventListener("click", () => setGuideTab(btn.getAttribute("data-guide-tab")));
        });


        if (el("btn-save-custom-word")) el("btn-save-custom-word").addEventListener("click", saveCustomWord);
        if (el("btn-run-bulk-import")) el("btn-run-bulk-import").addEventListener("click", runBulkImport);

        if (el("btn-modal-export-json")) el("btn-modal-export-json").addEventListener("click", exportSaveJson);
        if (el("btn-modal-import-json")) el("btn-modal-import-json").addEventListener("click", openJsonPicker);
        if (el("json-file-input")) el("json-file-input").addEventListener("change", onJsonFileSelected);
        if (el("btn-save-env")) el("btn-save-env").addEventListener("click", saveEnvOverride);
        if (el("in-lang-select")) el("in-lang-select").addEventListener("change", (e) => setLang(/** @type {HTMLSelectElement} */ (e.target).value));
        if (el("btn-export-wordpack")) el("btn-export-wordpack").addEventListener("click", exportWordPack);
        if (el("btn-reset-defaults")) el("btn-reset-defaults").addEventListener("click", resetBuiltinWords);

        if (el("btn-open-wordbank")) el("btn-open-wordbank").addEventListener("click", openWordbankModal);
        if (el("btn-close-wordbank")) el("btn-close-wordbank").addEventListener("click", closeWordbankModal);
        if (el("wb-filter-search")) el("wb-filter-search").addEventListener("input", populateWordBank);
        if (el("wb-filter-pack")) el("wb-filter-pack").addEventListener("change", populateWordBank);
        if (el("wb-filter-status")) el("wb-filter-status").addEventListener("change", populateWordBank);

        if (el("guide-modal")) {
          el("guide-modal").addEventListener("click", (e) => {
            if (e.target === el("guide-modal")) closeGuideModal();
          });
        }
        if (el("wordbank-modal")) {
          el("wordbank-modal").addEventListener("click", (e) => {
            if (e.target === el("wordbank-modal")) closeWordbankModal();
          });
        }
        if (el("settings-modal")) {
          el("settings-modal").addEventListener("click", (e) => {
            if (e.target === el("settings-modal")) closeSettingsModal();
          });
        }
      }

      applyConfig();
      applyI18n();
      populateLangSelect();
      bindEvents();
      syncFilterSelects();
      refreshTelemetry();
      reportVisit();
    })();
