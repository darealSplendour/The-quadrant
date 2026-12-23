(() => {
  "use strict";

  const CONFIG_PATH = "./leagues.json";
    const CONTEXT_PATH = "./context.json";
  let matchContext = {};

  async function loadMatchContext() {
    try {
      const res = await fetch(`${CONTEXT_PATH}?t=${Date.now()}`, { cache: "no-cache" });
      if (res.ok) matchContext = await res.json();
    } catch (err) {
      console.warn("Could not load context.json:", err);
    }
  }

  function getMatchContextAdjustment(dateStr, homeTeam, awayTeam) {
    const key = `${dateStr}_${homeTeam}_vs_${awayTeam}`;
    const entry = matchContext[key];
    if (!entry) {
      return { multiplier: 1, note: "Adjusted for: Opponent strength · Recency" };
    }

    let totalPct = 0;
    const badges = [];
    if (entry.weather?.adj_pct) {
      totalPct += entry.weather.adj_pct;
      badges.push(`Weather (${entry.weather.note})`);
    }
    if (entry.team_news?.adj_pct) {
      totalPct += entry.team_news.adj_pct;
      badges.push(`Team News (${entry.team_news.note})`);
    }
    if (entry.game_script?.adj_pct) {
      totalPct += entry.game_script.adj_pct;
      badges.push(`Game Script (${entry.game_script.note})`);
    }

    const note = badges.length
      ? `Adjusted for: ${badges.join(" · ")}`
      : "Adjusted for: Weather (Clear) · Opponent strength";

    return { multiplier: 1 + totalPct, note };
  }
  const STORAGE_SETTINGS_KEY = "theQuadrant_settings_v1";
  const STORAGE_SAVED_KEY = "theQuadrant_saved_v1";

  const MARKET_LINES = {
        total: [6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5],
    home: [3.5, 4.5, 5.5, 6.5, 7.5],
    away: [2.5, 3.5, 4.5, 5.5, 6.5],
  };

  const DEFAULT_LINE = {
    total: 9.5,
    home: 5.5,
    away: 4.5,
  };

  const DEFAULT_SETTINGS = {
    mode: "live", // 'live' | 'manual'
    split: "venue", // 'venue' | 'all'
    window: "all", // 'all' | '10' | '5'
    estimateStyle: "adjusted", // 'adjusted' | 'simple'
    minEdgePct: 0,
    showSimpleComparison: false,
    marketAlpha: {
      total: null,
      home: null,
      away: null,
    },
    manual: {
      homeName: "Home Side",
      awayName: "Away Side",
      homeWon: 5.8,
      homeConc: 4.2,
      awayWon: 4.6,
      awayConc: 5.4,
      lgHome: 5.4,
      lgAway: 4.5,
    },
  };

  const state = {
    config: null,
    leagueId: null,
    cache: new Map(), // leagueId -> { results, fixtures, teams, hasHalfData, leagueAvgH, leagueAvgA }
    homeTeam: "",
    awayTeam: "",
    selectedFixtureKey: "",
    activeMarket: "total", // 'total' | 'home' | 'away'
    selectedLine: { ...DEFAULT_LINE },
    settings: loadSettings(),
    savedMatches: loadSavedMatches(),
    sampleOddsCache: new Map(), // key -> { [line]: { over, under } }
    bookieOddsUser: new Map(), // key -> { [line]: { over, under } }
    clearConfirmPending: false,
    clearConfirmTimer: null,
    lastForecast: null,
    isLoading: false,
  };

  // DOM References
  const els = {
    leagueSelect: document.getElementById("league-select"),
    fixtureSelect: document.getElementById("fixture-select"),
    fixturePickerGroup: document.getElementById("fixture-picker-group"),
    homeSelect: document.getElementById("home-select"),
    awaySelect: document.getElementById("away-select"),
    statusBanner: document.getElementById("status-banner"),
    statusMessage: document.getElementById("status-message"),
    retryBtn: document.getElementById("retry-btn"),

    heroLeagueKicker: document.getElementById("hero-league-kicker"),
    heroModePill: document.getElementById("hero-mode-pill"),
    matchupHeadline: document.getElementById("matchup-headline"),
    matchupSubline: document.getElementById("matchup-subline"),
    saveMatchBtn: document.getElementById("save-match-btn"),
    saveMatchLabel: document.getElementById("save-match-label"),
    earlySampleBanner: document.getElementById("early-sample-banner"),
    heroTotalNumber: document.getElementById("hero-total-number"),
    splitHomeBtn: document.getElementById("split-home-btn"),
    splitAwayBtn: document.getElementById("split-away-btn"),
    splitHomeName: document.getElementById("split-home-name"),
    splitHomeVal: document.getElementById("split-home-val"),
    splitAwayName: document.getElementById("split-away-name"),
    splitAwayVal: document.getElementById("split-away-val"),
    splitBarHome: document.getElementById("split-bar-home"),
    splitBarAway: document.getElementById("split-bar-away"),
    takeawaySentence: document.getElementById("takeaway-sentence"),

    byHalfCard: document.getElementById("by-half-card"),
    half1hTotal: document.getElementById("half-1h-total"),
    half1hSplit: document.getElementById("half-1h-split"),
    half2hTotal: document.getElementById("half-2h-total"),
    half2hSplit: document.getElementById("half-2h-split"),

    chartMarketTitle: document.getElementById("chart-market-title"),
    tabTotal: document.getElementById("tab-total"),
    tabHome: document.getElementById("tab-home"),
    tabAway: document.getElementById("tab-away"),
    linePills: document.getElementById("line-pills"),
    chartWrapper: document.getElementById("chart-wrapper"),
    chartSvg: document.getElementById("distribution-chart"),
    chartTooltip: document.getElementById("chart-tooltip"),
    legendLineUnder: document.getElementById("legend-line-under"),
    legendLineOver: document.getElementById("legend-line-over"),
    legendSimpleItem: document.getElementById("legend-simple-item"),

    tableMarketTitle: document.getElementById("table-market-title"),
    tableUnpredictabilityNote: document.getElementById("table-unpredictability-note"),
    linesTable: document.getElementById("lines-table"),
    linesTbody: document.getElementById("lines-tbody"),

    fineTuneDrawer: document.getElementById("fine-tune-drawer"),
    drawerSummaryMeta: document.getElementById("drawer-summary-meta"),
    modeLiveBtn: document.getElementById("mode-live-btn"),
    modeManualBtn: document.getElementById("mode-manual-btn"),
    manualInputsPanel: document.getElementById("manual-inputs-panel"),
    manualHomeName: document.getElementById("manual-home-name"),
    manualAwayName: document.getElementById("manual-away-name"),
    manualHomeWon: document.getElementById("manual-home-won"),
    manualHomeConc: document.getElementById("manual-home-conc"),
    manualAwayWon: document.getElementById("manual-away-won"),
    manualAwayConc: document.getElementById("manual-away-conc"),
    manualLgHome: document.getElementById("manual-lg-home"),
    manualLgAway: document.getElementById("manual-lg-away"),
    manualValidationMsg: document.getElementById("manual-validation-msg"),

    liveControlsGroup: document.getElementById("live-controls-group"),
    splitVenueBtn: document.getElementById("split-venue-btn"),
    splitAllBtn: document.getElementById("split-all-btn"),
    windowAllBtn: document.getElementById("window-all-btn"),
    window10Btn: document.getElementById("window-10-btn"),
    window5Btn: document.getElementById("window-5-btn"),
    estAdjustedBtn: document.getElementById("est-adjusted-btn"),
    estSimpleBtn: document.getElementById("est-simple-btn"),
    minEdgeInput: document.getElementById("min-edge-input"),

    sliderMarketLabel: document.getElementById("slider-market-label"),
    unpredictabilityBadge: document.getElementById("unpredictability-badge"),
    seasonDefaultBtn: document.getElementById("season-default-btn"),
    unpredictabilitySlider: document.getElementById("unpredictability-slider"),
    earlyLeagueUnpredictabilityNote: document.getElementById("early-league-unpredictability-note"),

    simpleComparisonToggle: document.getElementById("simple-comparison-toggle"),
    refreshOddsBtn: document.getElementById("refresh-odds-btn"),
    resetSettingsBtn: document.getElementById("reset-settings-btn"),
    clearSavedBtn: document.getElementById("clear-saved-btn"),

    savedSection: document.getElementById("saved-section"),
    savedCountLabel: document.getElementById("saved-count-label"),
    savedGrid: document.getElementById("saved-grid"),

    howItWorksLink: document.getElementById("how-it-works-link"),
    tableHowLink: document.getElementById("table-how-link"),
    methodologySection: document.getElementById("methodology-section"),
    methodologyAccordion: document.getElementById("methodology-accordion"),

    techNRes: document.getElementById("tech-n-res"),
    techAlphas: document.getElementById("tech-alphas"),
    techActiveAlpha: document.getElementById("tech-active-alpha"),
    techFano: document.getElementById("tech-fano"),
    techVarSd: document.getElementById("tech-var-sd"),
    techSumP: document.getElementById("tech-sum-p"),
  };

  // -------------------------------------------------------
  // Persistence Helpers (safe localStorage)
  // -------------------------------------------------------
  function loadSettings() {
    const base = structuredCloneCompat(DEFAULT_SETTINGS);
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.mode === "live" || parsed.mode === "manual") base.mode = parsed.mode;
        if (parsed.split === "venue" || parsed.split === "all") base.split = parsed.split;
        if (parsed.window === "all" || parsed.window === "10" || parsed.window === "5") base.window = parsed.window;
        if (parsed.estimateStyle === "adjusted" || parsed.estimateStyle === "simple") base.estimateStyle = parsed.estimateStyle;
        if (typeof parsed.minEdgePct === "number" && Number.isFinite(parsed.minEdgePct) && parsed.minEdgePct >= 0) {
          base.minEdgePct = parsed.minEdgePct;
        }
        base.showSimpleComparison = Boolean(parsed.showSimpleComparison);
        if (parsed.marketAlpha && typeof parsed.marketAlpha === "object") {
          for (const k of ["total", "home", "away"]) {
            const v = parsed.marketAlpha[k];
            if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 0.3) {
              base.marketAlpha[k] = v;
            }
          }
        }
        if (parsed.manual && typeof parsed.manual === "object") {
          for (const k of Object.keys(base.manual)) {
            if (k === "homeName" || k === "awayName") {
              if (typeof parsed.manual[k] === "string" && parsed.manual[k].trim()) {
                base.manual[k] = parsed.manual[k].trim().slice(0, 40);
              }
            } else {
              const num = Number(parsed.manual[k]);
              if (Number.isFinite(num) && num >= 0) base.manual[k] = num;
            }
          }
        }
      }
    } catch (err) {
      console.warn("Could not read saved settings:", err);
    }
    return base;
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    } catch (err) {
      console.warn("Could not save settings:", err);
    }
  }

  function loadSavedMatches() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn("Could not read saved matches:", err);
      return [];
    }
  }

  function saveSavedMatches() {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(state.savedMatches));
    } catch (err) {
      console.warn("Could not persist saved matches:", err);
    }
  }

  function structuredCloneCompat(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // -------------------------------------------------------
  // CSV Parser (RFC-4180 quote-safe)
  // -------------------------------------------------------
  function parseCSV(text) {
    const rows = [];
    let currentRow = [];
    let field = "";
    let inQuotes = false;

    const clean = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"') {
          if (clean[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(field.trim());
        field = "";
      } else if (ch === "\r") {
        if (clean[i + 1] === "\n") i++;
        currentRow.push(field.trim());
        if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
        currentRow = [];
        field = "";
      } else if (ch === "\n") {
        currentRow.push(field.trim());
        if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
        currentRow = [];
        field = "";
      } else {
        field += ch;
      }
    }
    if (field !== "" || currentRow.length > 0) {
      currentRow.push(field.trim());
      if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
    }

    if (rows.length === 0) return { headers: [], records: [] };
    const headers = rows[0].map((h) => h.trim());
    const headerIndex = new Map();
    headers.forEach((h, idx) => {
      headerIndex.set(h.toLowerCase(), idx);
    });

    const records = [];
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h.toLowerCase()] = row[idx] !== undefined ? row[idx].trim() : "";
      });
      records.push(obj);
    }
    return { headers, headerIndex, records };
  }

  function parseNonNegativeNum(val) {
    if (val === undefined || val === null) return null;
    const str = String(val).trim();
    if (str === "") return null;
    const num = Number(str);
    if (!Number.isFinite(num) || num < 0) return null;
    return num;
  }

  function findFirstColumnKey(headersLower, candidates) {
    for (const cand of candidates) {
      if (headersLower.includes(cand)) return cand;
    }
    return null;
  }

  function parseDateTimestamp(dateStr, gwStr) {
    if (!dateStr) return { ts: 0, gw: Number(gwStr) || 0 };
    const s = dateStr.trim();
    let iso = s;
    // Handle DD/MM/YYYY or DD-MM-YYYY
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      iso = `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    } else {
      const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
      if (ymd) {
        iso = `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
      }
    }
    const parsed = Date.parse(iso + "T12:00:00Z");
    return {
      ts: Number.isFinite(parsed) ? parsed : 0,
      gw: Number(gwStr) || 0,
    };
  }

  // Convert feed CET-1 (+01:00) kickoff to visitor local timezone
  function formatLocalKickoff(dateStr, timeStr) {
    if (!dateStr) return "";
    let isoDate = dateStr.trim();
    const dmy = isoDate.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      isoDate = `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    } else {
      const ymd = isoDate.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
      if (ymd) {
        isoDate = `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
      }
    }

    const tClean = (timeStr || "").trim();
    if (tClean && /^\d{1,2}:\d{2}(:\d{2})?$/.test(tClean)) {
      const parts = tClean.split(":");
      const hh = parts[0].padStart(2, "0");
      const mm = parts[1].padStart(2, "0");
      const ss = parts[2] ? parts[2].padStart(2, "0") : "00";
      const dt = new Date(`${isoDate}T${hh}:${mm}:${ss}+01:00`);
      if (!Number.isNaN(dt.getTime())) {
        try {
          return new Intl.DateTimeFormat(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          }).format(dt);
        } catch {
          return dt.toLocaleString();
        }
      }
    }

    const fallbackDt = new Date(`${isoDate}T12:00:00Z`);
    if (!Number.isNaN(fallbackDt.getTime())) {
      try {
        return new Intl.DateTimeFormat(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
        }).format(fallbackDt);
      } catch {
        return isoDate;
      }
    }
    return dateStr;
  }

  // -------------------------------------------------------
  // Data Fetching with Fallback
  // -------------------------------------------------------
  async function fetchTextWithFallback(primaryUrl, fallbackUrl) {
    try {
      const res = await fetch(primaryUrl, { cache: "no-cache" });
      if (!res.ok) throw new Error(`Primary HTTP ${res.status}`);
      return await res.text();
    } catch (primaryErr) {
      console.warn(`Primary fetch failed (${primaryUrl}):`, primaryErr);
      const resFallback = await fetch(fallbackUrl, { cache: "no-cache" });
      if (!resFallback.ok) throw new Error(`Fallback HTTP ${resFallback.status}`);
      return await resFallback.text();
    }
  }

  async function loadLeagueData(league) {
    if (state.cache.has(league.id)) {
      return state.cache.get(league.id);
    }

    const resultsFile = league.resultsFile || state.config.resultsFile || "results_2627.csv";
    const fixturesFile = league.fixturesFile || state.config.fixturesFile || "fixtures_2627.csv";

    const primaryResults = `${state.config.primaryBaseUrl}/${league.folder}/${resultsFile}`;
    const fallbackResults = `${state.config.fallbackBaseUrl}/${league.folder}/${resultsFile}`;
    const primaryFixtures = `${state.config.primaryBaseUrl}/${league.folder}/${fixturesFile}`;
    const fallbackFixtures = `${state.config.fallbackBaseUrl}/${league.folder}/${fixturesFile}`;

    const [resultsText, fixturesText] = await Promise.all([
      fetchTextWithFallback(primaryResults, fallbackResults),
      fetchTextWithFallback(primaryFixtures, fallbackFixtures).catch((err) => {
        console.warn(`Optional fixtures file unavailable for ${league.name}:`, err);
        return "";
      }),
    ]);

    const parsedRes = parseCSV(resultsText);
    const headersLower = parsedRes.headers.map((h) => h.toLowerCase());

    const colGw = findFirstColumnKey(headersLower, ["gw", "round", "matchday"]);
    const colDate = findFirstColumnKey(headersLower, ["date"]);
    const colHome = findFirstColumnKey(headersLower, ["home", "hometeam", "home_team"]);
    const colAway = findFirstColumnKey(headersLower, ["away", "awayteam", "away_team"]);
    const colHC = findFirstColumnKey(headersLower, ["home_corners", "hc", "homecorners"]);
    const colAC = findFirstColumnKey(headersLower, ["away_corners", "ac", "awaycorners"]);

    if (!colHome || !colAway || !colHC || !colAC) {
      console.error("Missing required corner/team columns in CSV headers:", parsedRes.headers);
      throw new Error("Unexpected CSV column format");
    }

    // Optional 1H/2H corner columns
    const colH1H = findFirstColumnKey(headersLower, ["home_1h_corners", "home_corners_1h", "h_1h_corners", "ht_home_corners", "home_ht_corners", "hc1h"]);
    const colA1H = findFirstColumnKey(headersLower, ["away_1h_corners", "away_corners_1h", "a_1h_corners", "ht_away_corners", "away_ht_corners", "ac1h"]);
    const colH2H = findFirstColumnKey(headersLower, ["home_2h_corners", "home_corners_2h", "h_2h_corners", "2h_home_corners", "hc2h"]);
    const colA2H = findFirstColumnKey(headersLower, ["away_2h_corners", "away_corners_2h", "a_2h_corners", "2h_away_corners", "ac2h"]);

    const validResults = [];
    const teamSet = new Set();

    parsedRes.records.forEach((rec, idx) => {
      const home = rec[colHome];
      const away = rec[colAway];
      if (!home || !away) return;
      teamSet.add(home);
      teamSet.add(away);

      const hc = parseNonNegativeNum(rec[colHC]);
      const ac = parseNonNegativeNum(rec[colAC]);
      if (hc === null || ac === null) return; // CRITICAL: blank/missing means unavailable, never 0

      let h1h = colH1H ? parseNonNegativeNum(rec[colH1H]) : null;
      let a1h = colA1H ? parseNonNegativeNum(rec[colA1H]) : null;
      let h2h = colH2H ? parseNonNegativeNum(rec[colH2H]) : null;
      let a2h = colA2H ? parseNonNegativeNum(rec[colA2H]) : null;

      if (h1h !== null && h2h === null && hc >= h1h) h2h = hc - h1h;
      if (a1h !== null && a2h === null && ac >= a1h) a2h = ac - a1h;

      const dateVal = colDate ? rec[colDate] : "";
      const gwVal = colGw ? rec[colGw] : "";
      const sortMeta = parseDateTimestamp(dateVal, gwVal);

      validResults.push({
        idx,
        gw: sortMeta.gw,
        ts: sortMeta.ts,
        date: dateVal,
        home,
        away,
        hc,
        ac,
        h1h,
        a1h,
        h2h,
        a2h,
      });
    });

    validResults.sort((a, b) => {
      if (a.ts !== b.ts) return a.ts - b.ts;
      if (a.gw !== b.gw) return a.gw - b.gw;
      return a.idx - b.idx;
    });

    // Fixtures parsing
    const fixtures = [];
    if (fixturesText) {
      const parsedFix = parseCSV(fixturesText);
      const fHeaders = parsedFix.headers.map((h) => h.toLowerCase());
      const fGw = findFirstColumnKey(fHeaders, ["gw", "round", "matchday"]);
      const fDate = findFirstColumnKey(fHeaders, ["date"]);
      const fTime = findFirstColumnKey(fHeaders, ["time", "kickoff"]);
      const fHome = findFirstColumnKey(fHeaders, ["home", "hometeam", "home_team"]);
      const fAway = findFirstColumnKey(fHeaders, ["away", "awayteam", "away_team"]);

      if (fHome && fAway) {
        parsedFix.records.forEach((rec, idx) => {
          const home = rec[fHome];
          const away = rec[fAway];
          if (!home || !away) return;
          teamSet.add(home);
          teamSet.add(away);
          const dateVal = fDate ? rec[fDate] : "";
          const timeVal = fTime ? rec[fTime] : "";
          const gwVal = fGw ? rec[fGw] : "";
          const localLabel = formatLocalKickoff(dateVal, timeVal);
          fixtures.push({
            key: `${idx}|${home}|${away}`,
            gw: gwVal,
            date: dateVal,
            time: timeVal,
            localLabel,
            home,
            away,
          });
        });
      } else {
        console.warn("Fixtures CSV missing home/away columns:", parsedFix.headers);
      }
    }

    let sumH = 0;
    let sumA = 0;
    validResults.forEach((m) => {
      sumH += m.hc;
      sumA += m.ac;
    });
    const leagueAvgH = validResults.length > 0 ? sumH / validResults.length : 5.2;
    const leagueAvgA = validResults.length > 0 ? sumA / validResults.length : 4.4;

    const teams = Array.from(teamSet).sort((a, b) => a.localeCompare(b));
    const bundle = {
      league,
      results: validResults,
      fixtures,
      teams,
      leagueAvgH,
      leagueAvgA,
      dispersionCache: new Map(), // estimateStyle -> { nRes, alphaT, alphaH, alphaA }
    };

    state.cache.set(league.id, bundle);
    return bundle;
  }

  // -------------------------------------------------------
  // Statistical Engine
  // -------------------------------------------------------
  function computeExpandingDispersion(results, estimateStyle) {
    const k = 5; // Empirical Bayes shrinkage virtual league matches
    let priorCount = 0;
    let priorSumH = 0;
    let priorSumA = 0;

    const teamStats = new Map();
    function getTeam(name) {
      let t = teamStats.get(name);
      if (!t) {
        t = { hwSum: 0, hwN: 0, hcSum: 0, hcN: 0, awSum: 0, awN: 0, acSum: 0, acN: 0 };
        teamStats.set(name, t);
      }
      return t;
    }

    let nRes = 0;
    let numT = 0;
    let denT = 0;
    let numH = 0;
    let denH = 0;
    let numA = 0;
    let denA = 0;

    for (const m of results) {
      const hTeam = getTeam(m.home);
      const aTeam = getTeam(m.away);

      if (priorCount >= 10) {
        const lgH = priorSumH / priorCount;
        const lgA = priorSumA / priorCount;

        const homeWonPrior = (hTeam.hwSum + k * lgH) / (hTeam.hwN + k);
        const awayConcPrior = (aTeam.acSum + k * lgH) / (aTeam.acN + k);
        const awayWonPrior = (aTeam.awSum + k * lgA) / (aTeam.awN + k);
        const homeConcPrior = (hTeam.hcSum + k * lgA) / (hTeam.hcN + k);

        let muH;
        let muA;
        if (estimateStyle === "adjusted") {
          muH = lgH > 0 ? (homeWonPrior * awayConcPrior) / lgH : (homeWonPrior + awayConcPrior) / 2;
          muA = lgA > 0 ? (awayWonPrior * homeConcPrior) / lgA : (awayWonPrior + homeConcPrior) / 2;
        } else {
          muH = (homeWonPrior + awayConcPrior) / 2;
          muA = (awayWonPrior + homeConcPrior) / 2;
        }
        const muT = muH + muA;

        const obsH = m.hc;
        const obsA = m.ac;
        const obsT = obsH + obsA;

        numT += (obsT - muT) * (obsT - muT) - muT;
        denT += muT * muT;

        numH += (obsH - muH) * (obsH - muH) - muH;
        denH += muH * muH;

        numA += (obsA - muA) * (obsA - muA) - muA;
        denA += muA * muA;

        nRes++;
      }

      // Update strictly AFTER prediction step
      priorCount++;
      priorSumH += m.hc;
      priorSumA += m.ac;

      hTeam.hwSum += m.hc;
      hTeam.hwN += 1;
      hTeam.hcSum += m.ac;
      hTeam.hcN += 1;

      aTeam.awSum += m.ac;
      aTeam.awN += 1;
      aTeam.acSum += m.hc;
      aTeam.acN += 1;
    }

    const alphaT = denT > 0 ? Math.max(0, numT / denT) : 0;
    const alphaH = denH > 0 ? Math.max(0, numH / denH) : 0;
    const alphaA = denA > 0 ? Math.max(0, numA / denA) : 0;

    return { nRes, alphaT, alphaH, alphaA };
  }

  function getDispersionForBundle(bundle, estimateStyle) {
    if (bundle.dispersionCache.has(estimateStyle)) {
      return bundle.dispersionCache.get(estimateStyle);
    }
    const diag = computeExpandingDispersion(bundle.results, estimateStyle);
    bundle.dispersionCache.set(estimateStyle, diag);
    return diag;
  }

  function computeTeamCornerProfile(results, teamName, role, splitMode, windowSetting) {
    let matches = [];
    if (splitMode === "venue") {
      matches = results.filter((m) => (role === "home" ? m.home === teamName : m.away === teamName));
    } else {
      matches = results.filter((m) => m.home === teamName || m.away === teamName);
    }

    if (windowSetting === "10") {
      matches = matches.slice(-10);
    } else if (windowSetting === "5") {
      matches = matches.slice(-5);
    }

    let wonSum = 0;
    let concSum = 0;
    let h1WonSum = 0;
    let h1ConcSum = 0;
    let h2WonSum = 0;
    let h2ConcSum = 0;
    let halfCount = 0;

    for (const m of matches) {
      const isHome = m.home === teamName;
      const won = isHome ? m.hc : m.ac;
      const conc = isHome ? m.ac : m.hc;
      wonSum += won;
      concSum += conc;

      if (m.h1h !== null && m.a1h !== null && m.h2h !== null && m.a2h !== null) {
        h1WonSum += isHome ? m.h1h : m.a1h;
        h1ConcSum += isHome ? m.a1h : m.h1h;
        h2WonSum += isHome ? m.h2h : m.a2h;
        h2ConcSum += isHome ? m.a2h : m.h2h;
        halfCount++;
      }
    }

    const n = matches.length;
    return {
      n,
      wonAvg: n > 0 ? wonSum / n : null,
      concAvg: n > 0 ? concSum / n : null,
      halfCount,
      h1WonAvg: halfCount > 0 ? h1WonSum / halfCount : null,
      h1ConcAvg: halfCount > 0 ? h1ConcSum / halfCount : null,
      h2WonAvg: halfCount > 0 ? h2WonSum / halfCount : null,
      h2ConcAvg: halfCount > 0 ? h2ConcSum / halfCount : null,
    };
  }

  function computeLeagueHalfAverages(results) {
    let count = 0;
    let h1H = 0;
    let h1A = 0;
    let h2H = 0;
    let h2A = 0;
    for (const m of results) {
      if (m.h1h !== null && m.a1h !== null && m.h2h !== null && m.a2h !== null) {
        h1H += m.h1h;
        h1A += m.a1h;
        h2H += m.h2h;
        h2A += m.a2h;
        count++;
      }
    }
    if (count === 0) return null;
    return {
      count,
      avg1hH: h1H / count,
      avg1hA: h1A / count,
      avg2hH: h2H / count,
      avg2hA: h2A / count,
    };
  }

  function calcExpectedPair(homeWon, homeConc, awayWon, awayConc, lgH, lgA, estimateStyle) {
    let muH;
    let muA;
    if (estimateStyle === "adjusted") {
      muH = lgH > 0 ? (homeWon * awayConc) / lgH : (homeWon + awayConc) / 2;
      muA = lgA > 0 ? (awayWon * homeConc) / lgA : (awayWon + homeConc) / 2;
    } else {
      muH = (homeWon + awayConc) / 2;
      muA = (awayWon + homeConc) / 2;
    }
    return {
      muH: Math.max(0, muH),
      muA: Math.max(0, muA),
      muT: Math.max(0, muH + muA),
    };
  }

  // Numerically stable log-space NB2 PMF via recurrence (alpha = 0 => Poisson)
  function computeNB2PMF(mu, alpha, minMaxT) {
    if (mu <= 0) {
      const probs = new Array(minMaxT + 1).fill(0);
      probs[0] = 1;
      return { probs, maxT: minMaxT, variance: 0, sd: 0, sumP: 1 };
    }

    const a = Math.max(0, alpha);
    const variance = mu + a * mu * mu;
    const sd = Math.sqrt(variance);
    const maxT = Math.max(minMaxT, Math.ceil(mu + 6 * sd));
    const probs = new Array(maxT + 1);

    const logP0 = a === 0 ? -mu : -Math.log1p(a * mu) / a;
    let logP = logP0;
    probs[0] = Math.exp(logP);

    const logMu = Math.log(mu);
    const log1pAMu = Math.log1p(a * mu);

    for (let t = 1; t <= maxT; t++) {
      logP = logP + logMu - Math.log(t) + Math.log1p(a * (t - 1)) - log1pAMu;
      probs[t] = Math.exp(logP);
    }

    let sumP = 0;
    for (let t = 0; t <= maxT; t++) sumP += probs[t];
    return { probs, maxT, variance, sd, sumP };
  }

  function computeLineProbabilities(probs, line) {
    const floorLine = Math.floor(line);
    let pUnder = 0;
    for (let t = 0; t <= floorLine && t < probs.length; t++) {
      pUnder += probs[t];
    }
    pUnder = Math.max(0, Math.min(1, pUnder));
    const pOver = Math.max(0, Math.min(1, 1 - pUnder));
    return { pUnder, pOver };
  }

  // -------------------------------------------------------
  // Sample Odds & Labeling Helpers
  // -------------------------------------------------------
  function deriveSampleBookieOdds(pOver, pUnder) {
    const vig = 1.055; // realistic ~5.5% bookmaker margin
    const formatOdd = (p) => {
      if (p <= 0.015) return 50.0;
      if (p >= 0.985) return 1.01;
      const raw = 1 / (p * vig);
      const clamped = Math.max(1.02, Math.min(50.0, raw));
      return Number(clamped.toFixed(2));
    };
    return {
      over: formatOdd(pOver),
      under: formatOdd(pUnder),
    };
  }

  function getOddsKey(forecast) {
    return `${forecast.mode}|${forecast.leagueId}|${forecast.homeName}|${forecast.awayName}|${state.activeMarket}`;
  }

  function getOrInitMarketOdds(forecast, pmfResult) {
    const key = getOddsKey(forecast);
    const lines = MARKET_LINES[state.activeMarket];
    if (!state.sampleOddsCache.has(key)) {
      const generated = {};
      lines.forEach((line) => {
        const { pOver, pUnder } = computeLineProbabilities(pmfResult.probs, line);
        generated[line] = deriveSampleBookieOdds(pOver, pUnder);
      });
      state.sampleOddsCache.set(key, generated);
    }
    const sampleSet = state.sampleOddsCache.get(key);
    const userSet = state.bookieOddsUser.get(key) || {};
    const merged = {};
    lines.forEach((line) => {
      const u = userSet[line] || {};
      const s = sampleSet[line];
      merged[line] = {
        over: u.over !== undefined ? u.over : String(s.over.toFixed(2)),
        under: u.under !== undefined ? u.under : String(s.under.toFixed(2)),
      };
    });
    return { key, merged };
  }

  function getUnpredictabilityLabel(alpha) {
    if (alpha < 0.025) return "Steady";
    if (alpha <= 0.085) return "Normal";
    return "Wild";
  }

  function buildTakeawaySentence(muH, muA, muT, homeName, awayName) {
    const low = Math.floor(muT);
    const high = Math.ceil(muT);
    const rangeText = low === high ? `around ${low}` : `around ${low}–${high}`;

    let tempo = "a steady";
    if (muT >= 10.5) tempo = "a lively";
    else if (muT <= 8.5) tempo = "a relatively quiet";

    const diff = muH - muA;
    let lean = "with both sides sharing the corner count fairly evenly";
    if (diff >= 1.8) lean = `with ${homeName} expected to carry most of the corner pressure`;
    else if (diff >= 0.7) lean = `leaning slightly toward ${homeName}`;
    else if (diff <= -1.8) lean = `with ${awayName} expected to carry most of the corner pressure`;
    else if (diff <= -0.7) lean = `leaning slightly toward ${awayName}`;

    return `Expect ${tempo} match ${rangeText} corners, ${lean}.`;
  }

  // -------------------------------------------------------
  // Forecast Computation
  // -------------------------------------------------------
  function computeCurrentForecast() {
    const { settings } = state;

    if (settings.mode === "manual") {
      const m = settings.manual;
      const muPair = calcExpectedPair(
        m.homeWon,
        m.homeConc,
        m.awayWon,
        m.awayConc,
        m.lgHome,
        m.lgAway,
        settings.estimateStyle
      );

      const seasonDefaults = { total: 0.03, home: 0.03, away: 0.03 };
      const activeAlphas = {
        total: settings.marketAlpha.total !== null ? settings.marketAlpha.total : seasonDefaults.total,
        home: settings.marketAlpha.home !== null ? settings.marketAlpha.home : seasonDefaults.home,
        away: settings.marketAlpha.away !== null ? settings.marketAlpha.away : seasonDefaults.away,
      };

      return {
        mode: "manual",
        leagueId: "manual",
        leagueName: "Custom Match",
        homeName: m.homeName || "Home Side",
        awayName: m.awayName || "Away Side",
        kickoffLabel: "",
        nH: null,
        nA: null,
        nRes: 0,
        muH: muPair.muH,
        muA: muPair.muA,
        muT: muPair.muT,
        seasonDefaults,
        activeAlphas,
        byHalf: null,
        isEarlySample: false,
      };
    }

    const bundle = state.cache.get(state.leagueId);
    if (!bundle || !state.homeTeam || !state.awayTeam) return null;

    const homeProfile = computeTeamCornerProfile(
      bundle.results,
      state.homeTeam,
      "home",
      settings.split,
      settings.window
    );
    const awayProfile = computeTeamCornerProfile(
      bundle.results,
      state.awayTeam,
      "away",
      settings.split,
      settings.window
    );

    const homeWon = homeProfile.wonAvg !== null ? homeProfile.wonAvg : bundle.leagueAvgH;
    const homeConc = homeProfile.concAvg !== null ? homeProfile.concAvg : bundle.leagueAvgA;
    const awayWon = awayProfile.wonAvg !== null ? awayProfile.wonAvg : bundle.leagueAvgA;
    const awayConc = awayProfile.concAvg !== null ? awayProfile.concAvg : bundle.leagueAvgH;

    const muPair = calcExpectedPair(
      homeWon,
      homeConc,
      awayWon,
      awayConc,
      bundle.leagueAvgH,
      bundle.leagueAvgA,
      settings.estimateStyle
    );

    const disp = getDispersionForBundle(bundle, settings.estimateStyle);
    const seasonDefaults = {
      total: disp.alphaT,
      home: disp.alphaH,
      away: disp.alphaA,
    };

    const activeAlphas = {
      total: settings.marketAlpha.total !== null ? settings.marketAlpha.total : seasonDefaults.total,
      home: settings.marketAlpha.home !== null ? settings.marketAlpha.home : seasonDefaults.home,
      away: settings.marketAlpha.away !== null ? settings.marketAlpha.away : seasonDefaults.away,
    };

    // Optional By Half calculation
    let byHalf = null;
    if (homeProfile.halfCount >= 1 && awayProfile.halfCount >= 1) {
      const lgHalf = computeLeagueHalfAverages(bundle.results);
      if (lgHalf) {
        const h1Pair = calcExpectedPair(
          homeProfile.h1WonAvg,
          homeProfile.h1ConcAvg,
          awayProfile.h1WonAvg,
          awayProfile.h1ConcAvg,
          lgHalf.avg1hH,
          lgHalf.avg1hA,
          settings.estimateStyle
        );
        const h2Pair = calcExpectedPair(
          homeProfile.h2WonAvg,
          homeProfile.h2ConcAvg,
          awayProfile.h2WonAvg,
          awayProfile.h2ConcAvg,
          lgHalf.avg2hH,
          lgHalf.avg2hA,
          settings.estimateStyle
        );
        byHalf = { h1: h1Pair, h2: h2Pair };
      }
    }

    let kickoffLabel = "";
    let fx = null;
    if (state.selectedFixtureKey) {
      fx = bundle.fixtures.find((f) => f.key === state.selectedFixtureKey);
      if (fx && fx.home === state.homeTeam && fx.away === state.awayTeam) {
        kickoffLabel = fx.localLabel;
      }
    }
    const fxDate = fx ? (fx.date || "") : "";
    const ctx = getMatchContextAdjustment(fxDate, state.homeTeam, state.awayTeam);
    const adjMuH = muPair.muH * ctx.multiplier;
    const adjMuA = muPair.muA * ctx.multiplier;
    const adjMuT = muPair.muT * ctx.multiplier;
    return {
      mode: "live",
      leagueId: bundle.league.id,
      leagueName: bundle.league.name,
      homeName: state.homeTeam,
      awayName: state.awayTeam,
      kickoffLabel,
      nH: homeProfile.n,
      nA: awayProfile.n,
      nRes: disp.nRes,
      completedMatchesCount: bundle.results.length,
      muH: adjMuH,
      muA: adjMuA,
      muT: adjMuT,
contextNote: ctx.note,
      seasonDefaults,
      activeAlphas,
      byHalf,
      isEarlySample: homeProfile.n < 5 || awayProfile.n < 5,
    };
  }

  // -------------------------------------------------------
  // Rendering
  // -------------------------------------------------------
  function renderAll() {
    syncControlUI();
    const forecast = computeCurrentForecast();
    state.lastForecast = forecast;

    if (!forecast) {
      els.matchupHeadline.textContent = "Select two teams";
      els.matchupSubline.textContent = "Waiting for league data…";
      els.heroTotalNumber.textContent = "—";
      els.splitHomeVal.textContent = "—";
      els.splitAwayVal.textContent = "—";
      els.takeawaySentence.textContent = "";
      els.byHalfCard.hidden = true; 
      const qpCard = document.getElementById('quadrant-pick-card');
      if (qpCard) qpCard.hidden = true;

      renderSavedMatchups();
      return;
    }

    renderHeroCard(forecast);
    renderMarketArea(forecast);
    renderSavedMatchups();
    renderTechnicalDiagnostics(forecast);
  }

  function renderHeroCard(forecast) {
    els.heroLeagueKicker.textContent =
      forecast.mode === "manual" ? "MANUAL FORECAST" : `${forecast.leagueName.toUpperCase()} · CORNER OUTLOOK`;
    els.heroModePill.hidden = forecast.mode !== "manual";

    els.matchupHeadline.textContent = `${forecast.homeName} vs. ${forecast.awayName}`;

    if (forecast.mode === "manual") {
  els.matchupSubline.textContent = "Custom team & league averages";
} else {
  const isVenue = state.settings.split === "venue";
  const splitTxt = isVenue ? "home/away split" : "all games";
  const homeLabel = isVenue ? "home games" : "games";
  const awayLabel = isVenue ? "away games" : "games";
  const sampleTxt = `${forecast.homeName} (${forecast.nH} ${homeLabel}) · ${forecast.awayName} (${forecast.nA} ${awayLabel}) · ${splitTxt}`;
  els.matchupSubline.textContent = forecast.kickoffLabel
    ? `${forecast.kickoffLabel} · ${sampleTxt}`
    : sampleTxt;
       if (forecast.contextNote) {
        els.matchupSubline.textContent += ` · ${forecast.contextNote}`;
      }
}

    els.earlySampleBanner.hidden = !forecast.isEarlySample;

    els.heroTotalNumber.textContent = forecast.muT.toFixed(1);
    els.splitHomeName.textContent = forecast.homeName;
    els.splitAwayName.textContent = forecast.awayName;
    els.splitHomeVal.textContent = forecast.muH.toFixed(1);
    els.splitAwayVal.textContent = forecast.muA.toFixed(1);

    const totalPos = forecast.muH + forecast.muA;
    const homePct = totalPos > 0 ? (forecast.muH / totalPos) * 100 : 50;
    els.splitBarHome.style.width = `${homePct.toFixed(1)}%`;
    els.splitBarAway.style.width = `${(100 - homePct).toFixed(1)}%`;

    els.takeawaySentence.textContent = buildTakeawaySentence(
      forecast.muH,
      forecast.muA,
      forecast.muT,
      forecast.homeName,
      forecast.awayName
    );

    if (forecast.byHalf) {
      els.byHalfCard.hidden = false;
      els.half1hTotal.textContent = forecast.byHalf.h1.muT.toFixed(1);
      els.half1hSplit.textContent = `${forecast.homeName} ${forecast.byHalf.h1.muH.toFixed(1)} · ${forecast.awayName} ${forecast.byHalf.h1.muA.toFixed(1)}`;
      els.half2hTotal.textContent = forecast.byHalf.h2.muT.toFixed(1);
      els.half2hSplit.textContent = `${forecast.homeName} ${forecast.byHalf.h2.muH.toFixed(1)} · ${forecast.awayName} ${forecast.byHalf.h2.muA.toFixed(1)}`;
    } else {
      els.byHalfCard.hidden = true;
    }

    // Update Save button status
    const savedAlready = isCurrentMatchSaved(forecast);
    els.saveMatchBtn.classList.toggle("is-saved", savedAlready);
    els.saveMatchLabel.textContent = savedAlready ? "Saved" : "Save to Compare";
  }

  function getActiveMarketMeta(forecast) {
    const market = state.activeMarket;
    const mu = market === "total" ? forecast.muT : market === "home" ? forecast.muH : forecast.muA;
    const alpha = forecast.activeAlphas[market];
    const seasonDefaultAlpha = forecast.seasonDefaults[market];
    const minMaxT = market === "total" ? 30 : 18;
    const label =
      market === "total"
        ? "Match Total Corners"
        : market === "home"
        ? `${forecast.homeName} Corners`
        : `${forecast.awayName} Corners`;
    const shortLabel =
      market === "total" ? "Match Total" : market === "home" ? forecast.homeName : forecast.awayName;

    return { market, mu, alpha, seasonDefaultAlpha, minMaxT, label, shortLabel };
  }

  function renderMarketArea(forecast) {
    const meta = getActiveMarketMeta(forecast);
    const pmfModel = computeNB2PMF(meta.mu, meta.alpha, meta.minMaxT);
    const pmfSimple = computeNB2PMF(meta.mu, 0, meta.minMaxT);

    // Update Tabs
    els.tabTotal.textContent = "Match Total";
    els.tabHome.textContent = forecast.homeName || "Home Team";
    els.tabAway.textContent = forecast.awayName || "Away Team";

    [
      [els.tabTotal, "total"],
      [els.tabHome, "home"],
      [els.tabAway, "away"],
    ].forEach(([btn, key]) => {
      const active = state.activeMarket === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    els.chartMarketTitle.textContent = `${meta.label} (${meta.mu.toFixed(1)} expected)`;
    els.tableMarketTitle.textContent = `${meta.shortLabel} Lines`;

    // Slider UI sync
    const clampedSlider = Math.min(0.3, Math.max(0, meta.alpha));
    els.unpredictabilitySlider.value = clampedSlider.toFixed(3);
    els.sliderMarketLabel.textContent = meta.shortLabel;

    const unpredLabel = getUnpredictabilityLabel(meta.alpha);
    const isCustomAlpha = state.settings.marketAlpha[meta.market] !== null;
    els.unpredictabilityBadge.textContent = isCustomAlpha ? `${unpredLabel} (Custom)` : unpredLabel;
    els.tableUnpredictabilityNote.textContent = `Unpredictability: ${unpredLabel}`;

    els.earlyLeagueUnpredictabilityNote.hidden =
      forecast.mode !== "live" || forecast.completedMatchesCount >= 30;

    // Render Line Pills
    const lines = MARKET_LINES[meta.market];
    const activeLine = state.selectedLine[meta.market];
    els.linePills.innerHTML = "";
    lines.forEach((line) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "line-pill" + (line === activeLine ? " is-active" : "");
      btn.textContent = String(line);
      btn.addEventListener("click", () => {
        state.selectedLine[meta.market] = line;
        renderMarketArea(forecast);
      });
      els.linePills.appendChild(btn);
    });

    els.legendLineUnder.textContent = String(activeLine);
    els.legendLineOver.textContent = String(activeLine);
    els.legendSimpleItem.hidden = !state.settings.showSimpleComparison;
  if (meta.market === "total" && pmfModel && Array.isArray(pmfModel.probs)) {
    const linesArray = [7.5, 8.5, 9.5, 10.5, 11.5, 12.5].map((line) => {
      let pUnder = 0;
      for (let k = 0; k <= Math.floor(line) && k < pmfModel.probs.length; k++) {
        pUnder += pmfModel.probs[k];
      }
      pUnder = Math.max(0, Math.min(1, pUnder));
      return { line, pUnder, pOver: 1 - pUnder };
    });
    updateQuadrantPick(linesArray);
  }

    renderChart(pmfModel, pmfSimple, activeLine, meta);
    renderLinesTable(forecast, pmfModel, pmfSimple, activeLine, meta);
  }

  function renderChart(pmfModel, pmfSimple, activeLine, meta) {
    const svg = els.chartSvg;
    svg.innerHTML = "";
    els.chartTooltip.hidden = true;

    const W = 680;
    const H = 270;
    const padL = 42;
    const padR = 16;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const nBars = pmfModel.probs.length; // 0 .. maxT
    let maxP = 0.05;
    for (let i = 0; i < nBars; i++) {
      if (pmfModel.probs[i] > maxP) maxP = pmfModel.probs[i];
      if (state.settings.showSimpleComparison && i < pmfSimple.probs.length && pmfSimple.probs[i] > maxP) {
        maxP = pmfSimple.probs[i];
      }
    }
    const yMax = Math.min(1, Math.ceil((maxP * 1.15) * 20) / 20);

    const svgNS = "http://www.w3.org/2000/svg";
    const createEl = (tag, attrs) => {
      const el = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      return el;
    };

    // Horizontal gridlines
    const yTicks = 4;
    for (let i = 0; i <= yTicks; i++) {
      const val = (yMax * i) / yTicks;
      const y = padT + plotH - (val / yMax) * plotH;
      svg.appendChild(
        createEl("line", {
          x1: padL,
          y1: y,
          x2: W - padR,
          y2: y,
          stroke: i === 0 ? "#171715" : "#E3DDD1",
          "stroke-width": i === 0 ? 1.2 : 1,
        })
      );
      const label = createEl("text", {
        x: padL - 6,
        y: y + 4,
        "text-anchor": "end",
        "font-size": "11",
        fill: "#645F55",
        "font-family": "-apple-system, BlinkMacSystemFont, sans-serif",
      });
      label.textContent = `${Math.round(val * 100)}%`;
      svg.appendChild(label);
    }

    const barSlotW = plotW / nBars;
    const barW = Math.max(3, barSlotW * 0.72);
    const barGap = (barSlotW - barW) / 2;

    // Bars
    const floorLine = Math.floor(activeLine);
    for (let t = 0; t < nBars; t++) {
      const p = pmfModel.probs[t];
      const barH = Math.max(0, (p / yMax) * plotH);
      const x = padL + t * barSlotW + barGap;
      const y = padT + plotH - barH;
      const isUnder = t <= floorLine;

      const rect = createEl("rect", {
        x: x.toFixed(2),
        y: y.toFixed(2),
        width: barW.toFixed(2),
        height: barH.toFixed(2),
        fill: isUnder ? "#B34735" : "#1D5B3E",
        "fill-opacity": isUnder ? "0.72" : "0.92",
      });
      svg.appendChild(rect);

      // X-axis tick labels (adaptive step so labels never collide)
      const step = nBars > 28 ? 5 : nBars > 20 ? 3 : 2;
      if (t % step === 0 || t === nBars - 1) {
        const xLabel = createEl("text", {
          x: (padL + (t + 0.5) * barSlotW).toFixed(2),
          y: H - 12,
          "text-anchor": "middle",
          "font-size": "11",
          fill: "#645F55",
          "font-family": "-apple-system, BlinkMacSystemFont, sans-serif",
        });
        xLabel.textContent = String(t);
        svg.appendChild(xLabel);
      }
    }

    // Optional Simple Baseline overlay (dashed line + small markers)
    if (state.settings.showSimpleComparison) {
      let pathD = "";
      for (let t = 0; t < nBars; t++) {
        const pS = t < pmfSimple.probs.length ? pmfSimple.probs[t] : 0;
        const cx = padL + (t + 0.5) * barSlotW;
        const cy = padT + plotH - (pS / yMax) * plotH;
        pathD += (t === 0 ? "M" : "L") + `${cx.toFixed(2)},${cy.toFixed(2)} `;
      }
      svg.appendChild(
        createEl("path", {
          d: pathD.trim(),
          fill: "none",
          stroke: "#645F55",
          "stroke-width": "1.6",
          "stroke-dasharray": "3 3",
        })
      );
      for (let t = 0; t < nBars; t++) {
        const pS = t < pmfSimple.probs.length ? pmfSimple.probs[t] : 0;
        const cx = padL + (t + 0.5) * barSlotW;
        const cy = padT + plotH - (pS / yMax) * plotH;
        svg.appendChild(
          createEl("circle", {
            cx: cx.toFixed(2),
            cy: cy.toFixed(2),
            r: "2.1",
            fill: "#FDFBF7",
            stroke: "#645F55",
            "stroke-width": "1.2",
          })
        );
      }
    }

    // Threshold vertical dashed line at activeLine
    if (activeLine >= 0 && activeLine <= nBars - 1) {
      const thresholdX = padL + (activeLine + 0.5) * barSlotW;
      svg.appendChild(
        createEl("line", {
          x1: thresholdX.toFixed(2),
          y1: padT - 4,
          x2: thresholdX.toFixed(2),
          y2: padT + plotH,
          stroke: "#171715",
          "stroke-width": "1.6",
          "stroke-dasharray": "5 4",
        })
      );
      const badgeW = 64;
      const clampedX = Math.max(padL, Math.min(W - padR - badgeW, thresholdX - badgeW / 2));
      svg.appendChild(
        createEl("rect", {
          x: clampedX.toFixed(2),
          y: 2,
          width: badgeW,
          height: 18,
          fill: "#171715",
          rx: 2,
        })
      );
      const lineText = createEl("text", {
        x: (clampedX + badgeW / 2).toFixed(2),
        y: 14,
        "text-anchor": "middle",
        "font-size": "11",
        "font-weight": "700",
        fill: "#FDFBF7",
        "font-family": "-apple-system, BlinkMacSystemFont, sans-serif",
      });
      lineText.textContent = `Line ${activeLine}`;
      svg.appendChild(lineText);
    }

    // Interactive invisible hit zones per bar (supports mouse hover & mobile tap)
    const highlightRect = createEl("rect", {
      x: 0,
      y: padT,
      width: barSlotW.toFixed(2),
      height: plotH,
      fill: "#171715",
      "fill-opacity": "0.08",
      visibility: "hidden",
      "pointer-events": "none",
    });
    svg.appendChild(highlightRect);

        const showTipForBar = (t) => {
      const p = pmfModel.probs[t];
      const pSimple = t < pmfSimple.probs.length ? pmfSimple.probs[t] : 0;
      const isUnder = t <= floorLine;
      const sideLabel = isUnder ? `Under ${activeLine}` : `Over ${activeLine}`;

      let cumProb = 0;
      for (let i = 0; i < pmfModel.probs.length; i++) {
        if (isUnder ? i <= floorLine : i > floorLine) {
          cumProb += pmfModel.probs[i];
        }
      }

      let html = `<strong>${t} corners</strong> (${sideLabel})<br>${sideLabel}: <strong>${(cumProb * 100).toFixed(1)}%</strong><br>Exact ${t}: ${(p * 100).toFixed(1)}%`;
      if (state.settings.showSimpleComparison) {
        let cumSimple = 0;
        for (let i = 0; i < pmfSimple.probs.length; i++) {
          if (isUnder ? i <= floorLine : i > floorLine) {
            cumSimple += pmfSimple.probs[i];
          }
        }
        html += `<br>Simple ${sideLabel}: ${(cumSimple * 100).toFixed(1)}%`;
      }
      els.chartTooltip.innerHTML = html;
      els.chartTooltip.hidden = false;

      const xPos = padL + t * barSlotW;
      highlightRect.setAttribute("x", xPos.toFixed(2));
      highlightRect.setAttribute("visibility", "visible");

      // Position tooltip cleanly inside wrapper bounds
      const wrapWidth = els.chartWrapper.clientWidth || 320;
      const relX = ((t + 0.5) / nBars) * wrapWidth;
      const tipW = els.chartTooltip.offsetWidth || 160;
      const leftPx = Math.max(6, Math.min(wrapWidth - tipW - 6, relX - tipW / 2));
      els.chartTooltip.style.left = `${leftPx}px`;
    };

    for (let t = 0; t < nBars; t++) {
      const hit = createEl("rect", {
        x: (padL + t * barSlotW).toFixed(2),
        y: padT,
        width: barSlotW.toFixed(2),
        height: plotH,
        fill: "transparent",
        cursor: "pointer",
      });
      hit.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "touch") showTipForBar(t);
      });
      hit.addEventListener("click", (e) => {
        e.stopPropagation();
        showTipForBar(t);
      });
      svg.appendChild(hit);
    }

    svg.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "touch") {
        els.chartTooltip.hidden = true;
        highlightRect.setAttribute("visibility", "hidden");
      }
    });
  }

  function evaluateOddsRow(prob, oddsStr, minEdgePct) {
    const trimmed = String(oddsStr || "").trim();
    if (trimmed === "") return { valid: false, verdictText: "—", isGood: false };
    const odds = Number(trimmed);
    if (!Number.isFinite(odds) || odds <= 1.0) {
      return { valid: false, verdictText: "—", isGood: false };
    }
    const edgePct = (prob * odds - 1) * 100;
    if (edgePct > minEdgePct && edgePct > 0) {
      return {
        valid: true,
        edgePct,
        isGood: true,
        verdictText: `Good value (+${edgePct.toFixed(1)}% edge)`,
      };
    }
    return {
      valid: true,
      edgePct,
      isGood: false,
      verdictText: "Pass",
    };
  }

  function renderLinesTable(forecast, pmfModel, pmfSimple, activeLine, meta) {
    const showSimple = state.settings.showSimpleComparison;
    const simpleCols = els.linesTable.querySelectorAll(".col-simple");
    simpleCols.forEach((col) => {
      col.hidden = !showSimple;
    });

    const { key: oddsKey, merged: oddsMap } = getOrInitMarketOdds(forecast, pmfModel);
    const lines = MARKET_LINES[meta.market];
    const minEdge = state.settings.minEdgePct;

    els.linesTbody.innerHTML = "";

    lines.forEach((line, lineIdx) => {
      const { pOver, pUnder } = computeLineProbabilities(pmfModel.probs, line);
      const { pOver: sOver, pUnder: sUnder } = computeLineProbabilities(pmfSimple.probs, line);

      const sides = [
        { sideKey: "over", sideLabel: "Over", prob: pOver, simpleProb: sOver },
        { sideKey: "under", sideLabel: "Under", prob: pUnder, simpleProb: sUnder },
      ];

      sides.forEach((s, sideIdx) => {
        const tr = document.createElement("tr");
        if (line === activeLine) tr.classList.add("is-line-selected");
        if (lineIdx > 0 && sideIdx === 0) tr.classList.add("is-line-divider");

        // Line cell (on first row of pair, clickable to sync chart)
        const tdLine = document.createElement("td");
        if (sideIdx === 0) {
          const lineBtn = document.createElement("button");
          lineBtn.type = "button";
          lineBtn.className = "row-line-btn";
          lineBtn.textContent = String(line);
          lineBtn.title = `Show line ${line} on chart`;
          lineBtn.addEventListener("click", () => {
            state.selectedLine[meta.market] = line;
            renderMarketArea(forecast);
          });
          tdLine.appendChild(lineBtn);
        } else {
          tdLine.textContent = String(line);
          tdLine.style.color = "var(--muted)";
        }
        tr.appendChild(tdLine);

        // Side cell
        const tdSide = document.createElement("td");
        const sideSpan = document.createElement("span");
        sideSpan.className = `side-tag ${s.sideKey === "over" ? "side-over" : "side-under"}`;
        sideSpan.textContent = s.sideLabel;
        tdSide.appendChild(sideSpan);
        tr.appendChild(tdSide);

        // Our Chance (%)
        const tdChance = document.createElement("td");
        tdChance.textContent = `${(s.prob * 100).toFixed(1)}%`;
        tr.appendChild(tdChance);

        // Optional vs. Simple column
        if (showSimple) {
          const tdSimple = document.createElement("td");
          const diffPts = (s.prob - s.simpleProb) * 100;
          const sign = diffPts >= 0 ? "+" : "";
          tdSimple.innerHTML = `<span class="simple-diff">${sign}${diffPts.toFixed(1)} pts</span>`;
          tr.appendChild(tdSimple);
        }

        // Fair Price
        const tdFair = document.createElement("td");
        tdFair.textContent = s.prob > 0.001 ? (1 / s.prob).toFixed(2) : "—";
        tr.appendChild(tdFair);

        // Bookie Odds (editable input)
        const tdOdds = document.createElement("td");
        const input = document.createElement("input");
        input.type = "number";
        input.step = "0.01";
        input.min = "1.01";
        input.inputMode = "decimal";
        input.className = "odds-input";
        input.setAttribute("aria-label", `${meta.shortLabel} ${s.sideLabel} ${line} bookmaker odds`);
        input.value = oddsMap[line][s.sideKey];

        const tdVerdict = document.createElement("td");
        const updateVerdictCell = (valStr) => {
          const res = evaluateOddsRow(s.prob, valStr, minEdge);
          if (!res.valid) {
            tdVerdict.innerHTML = `<span class="verdict-invalid">—</span>`;
          } else if (res.isGood) {
            tdVerdict.innerHTML = `<span class="verdict-badge verdict-good">${res.verdictText}</span>`;
          } else {
            tdVerdict.innerHTML = `<span class="verdict-badge verdict-pass">Pass</span>`;
          }
        };
        updateVerdictCell(input.value);

        input.addEventListener("input", () => {
          const userSet = state.bookieOddsUser.get(oddsKey) || {};
          if (!userSet[line]) userSet[line] = {};
          userSet[line][s.sideKey] = input.value;
          state.bookieOddsUser.set(oddsKey, userSet);
          updateVerdictCell(input.value);
        });

        tdOdds.appendChild(input);
        tr.appendChild(tdOdds);
        tr.appendChild(tdVerdict);

        els.linesTbody.appendChild(tr);
      });
    });
  }

  function renderTechnicalDiagnostics(forecast) {
    const meta = getActiveMarketMeta(forecast);
    const pmf = computeNB2PMF(meta.mu, meta.alpha, meta.minMaxT);

    els.techNRes.textContent = forecast.mode === "live" ? String(forecast.nRes) : "Manual (N/A)";
    els.techAlphas.textContent =
      forecast.mode === "live"
        ? `${forecast.seasonDefaults.total.toFixed(4)} / ${forecast.seasonDefaults.home.toFixed(4)} / ${forecast.seasonDefaults.away.toFixed(4)}`
        : "Manual (0.0300 default)";

    const rText = meta.alpha === 0 ? "∞" : (1 / meta.alpha).toFixed(2);
    els.techActiveAlpha.textContent = `α = ${meta.alpha.toFixed(4)} (r = ${rText})`;

    const fanoT = 1 + forecast.activeAlphas.total * forecast.muT;
    const fanoH = 1 + forecast.activeAlphas.home * forecast.muH;
    const fanoA = 1 + forecast.activeAlphas.away * forecast.muA;
    els.techFano.textContent = `${fanoT.toFixed(3)} / ${fanoH.toFixed(3)} / ${fanoA.toFixed(3)}`;

    els.techVarSd.textContent = `Var = ${pmf.variance.toFixed(2)} · SD = ${pmf.sd.toFixed(2)}`;
    els.techSumP.textContent = `${(pmf.sumP * 100).toFixed(3)}% (0..${pmf.maxT})`;
  }

  // -------------------------------------------------------
  // Saved Matchups Comparison
  // -------------------------------------------------------
  function buildSavedRecordId(forecast) {
    return `${forecast.leagueId}|${forecast.homeName}|${forecast.awayName}|${state.activeMarket}`;
  }

  function isCurrentMatchSaved(forecast) {
    const id = buildSavedRecordId(forecast);
    return state.savedMatches.some((item) => item.id === id);
  }

  function toggleSaveCurrentMatch() {
    const forecast = state.lastForecast;
    if (!forecast) return;

    const id = buildSavedRecordId(forecast);
    const existingIdx = state.savedMatches.findIndex((item) => item.id === id);
    if (existingIdx >= 0) {
      state.savedMatches.splice(existingIdx, 1);
      saveSavedMatches();
      renderAll();
      return;
    }

    const meta = getActiveMarketMeta(forecast);
    const pmf = computeNB2PMF(meta.mu, meta.alpha, meta.minMaxT);
    const { merged: oddsMap } = getOrInitMarketOdds(forecast, pmf);
    const lines = MARKET_LINES[meta.market];
    const minEdge = state.settings.minEdgePct;

    const flaggedValueLines = [];
    const keyChances = [];

    lines.forEach((line) => {
      const { pOver, pUnder } = computeLineProbabilities(pmf.probs, line);
      if (line === state.selectedLine[meta.market]) {
        keyChances.push(`O ${line}: ${(pOver * 100).toFixed(0)}% / U ${line}: ${(pUnder * 100).toFixed(0)}%`);
      }
      const overEval = evaluateOddsRow(pOver, oddsMap[line].over, minEdge);
      const underEval = evaluateOddsRow(pUnder, oddsMap[line].under, minEdge);
      if (overEval.isGood) flaggedValueLines.push(`Over ${line} (+${overEval.edgePct.toFixed(1)}%)`);
      if (underEval.isGood) flaggedValueLines.push(`Under ${line} (+${underEval.edgePct.toFixed(1)}%)`);
    });

    const record = {
      id,
      leagueName: forecast.leagueName,
      homeName: forecast.homeName,
      awayName: forecast.awayName,
      market: meta.market,
      marketLabel: meta.market === "total" ? "Match Total" : meta.shortLabel,
      expectedActive: Number(meta.mu.toFixed(1)),
      expectedHome: Number(forecast.muH.toFixed(1)),
      expectedAway: Number(forecast.muA.toFixed(1)),
      expectedTotal: Number(forecast.muT.toFixed(1)),
      unpredictability: getUnpredictabilityLabel(meta.alpha),
      keyLineSummary: keyChances[0] || "",
      flaggedValueLines,
    };

    state.savedMatches.unshift(record);
    saveSavedMatches();
    renderAll();
  }

  function renderSavedMatchups() {
    if (state.savedMatches.length === 0) {
      els.savedSection.hidden = true;
      return;
    }

    els.savedSection.hidden = false;
    els.savedCountLabel.textContent = `${state.savedMatches.length} saved`;
    els.savedGrid.innerHTML = "";

    state.savedMatches.forEach((item) => {
      const card = document.createElement("article");
      card.className = "saved-card";

      const top = document.createElement("div");
      top.className = "saved-card-top";
      top.innerHTML = `
        <div>
          <span class="kicker">${escapeHtml(item.leagueName)}</span>
          <h4 class="saved-card-title">${escapeHtml(item.homeName)} vs. ${escapeHtml(item.awayName)}</h4>
          <div class="saved-card-market">Market: <strong>${escapeHtml(item.marketLabel)}</strong></div>
        </div>
      `;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-secondary btn-sm";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        state.savedMatches = state.savedMatches.filter((m) => m.id !== item.id);
        saveSavedMatches();
        renderAll();
      });
      top.appendChild(removeBtn);
      card.appendChild(top);

      const stats = document.createElement("div");
      stats.className = "saved-card-stats";
      stats.innerHTML = `
        <div class="saved-card-metric">
          <span>${item.market === "total" ? "Expected Total" : "Market Expected"}</span>
          <strong>${item.expectedActive.toFixed(1)}</strong>
        </div>
        <div class="saved-card-metric">
          <span>Home / Away</span>
          <strong>${item.expectedHome.toFixed(1)} / ${item.expectedAway.toFixed(1)}</strong>
        </div>
        <div class="saved-card-metric">
          <span>Unpredictability</span>
          <strong>${escapeHtml(item.unpredictability)}</strong>
        </div>
      `;
      card.appendChild(stats);

      const linesBlock = document.createElement("div");
      linesBlock.className = "saved-card-lines";
      if (item.keyLineSummary) {
        const keyP = document.createElement("div");
        keyP.textContent = item.keyLineSummary;
        linesBlock.appendChild(keyP);
      }

      const valueWrap = document.createElement("div");
      valueWrap.className = "saved-value-list";
      if (item.flaggedValueLines && item.flaggedValueLines.length > 0) {
        item.flaggedValueLines.forEach((lbl) => {
          const badge = document.createElement("span");
          badge.className = "verdict-badge verdict-good";
          badge.textContent = lbl;
          valueWrap.appendChild(badge);
        });
      } else {
        const none = document.createElement("span");
        none.className = "verdict-pass";
        none.textContent = "No Good value flags at sample odds";
        valueWrap.appendChild(none);
      }
      linesBlock.appendChild(valueWrap);
      card.appendChild(linesBlock);

      els.savedGrid.appendChild(card);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // -------------------------------------------------------
  // UI Sync & Selector Population
  // -------------------------------------------------------
  function syncControlUI() {
    const s = state.settings;
    const isManual = s.mode === "manual";

    els.modeLiveBtn.classList.toggle("is-active", !isManual);
    els.modeManualBtn.classList.toggle("is-active", isManual);
    els.manualInputsPanel.hidden = !isManual;
    els.liveControlsGroup.hidden = isManual;

    els.drawerSummaryMeta.textContent = isManual ? "Manual Mode" : "Live League Data";

    els.splitVenueBtn.classList.toggle("is-active", s.split === "venue");
    els.splitAllBtn.classList.toggle("is-active", s.split === "all");

    els.windowAllBtn.classList.toggle("is-active", s.window === "all");
    els.window10Btn.classList.toggle("is-active", s.window === "10");
    els.window5Btn.classList.toggle("is-active", s.window === "5");

    els.estAdjustedBtn.classList.toggle("is-active", s.estimateStyle === "adjusted");
    els.estSimpleBtn.classList.toggle("is-active", s.estimateStyle === "simple");

    els.minEdgeInput.value = String(s.minEdgePct);
    els.simpleComparisonToggle.checked = s.showSimpleComparison;

    els.manualHomeName.value = s.manual.homeName;
    els.manualAwayName.value = s.manual.awayName;
    els.manualHomeWon.value = String(s.manual.homeWon);
    els.manualHomeConc.value = String(s.manual.homeConc);
    els.manualAwayWon.value = String(s.manual.awayWon);
    els.manualAwayConc.value = String(s.manual.awayConc);
    els.manualLgHome.value = String(s.manual.lgHome);
    els.manualLgAway.value = String(s.manual.lgAway);

    // Disable league/team pickers visually when in Manual Mode
    els.leagueSelect.disabled = isManual;
    els.fixtureSelect.disabled = isManual;
    els.homeSelect.disabled = isManual;
    els.awaySelect.disabled = isManual;
  }

  function populateLeagueDropdown() {
    const enabledLeagues = state.config.leagues.filter((l) => l.enabled);
    els.leagueSelect.innerHTML = "";
    enabledLeagues.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.id;
      opt.textContent = l.name;
      els.leagueSelect.appendChild(opt);
    });
    if (!state.leagueId && enabledLeagues.length > 0) {
      state.leagueId = enabledLeagues[0].id;
    }
    els.leagueSelect.value = state.leagueId;
  }

  function populateTeamsAndFixtures(bundle) {
  // Upcoming fixtures dropdown (hide games that already kicked off >2h ago)
    const now = Date.now();
  const upcoming = bundle.fixtures.filter((fx) => {
    if (!fx.date) return true;
    let isoDate = fx.date.trim();
    const dmy = isoDate.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      isoDate = `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    } else {
      const ymd = isoDate.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
      if (ymd) {
        isoDate = `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
      }
    }
    const tClean = (fx.time || "").trim();
    let dtMs;
    if (tClean && /^\d{1,2}:\d{2}(:\d{2})?$/.test(tClean)) {
      const parts = tClean.split(":");
      const hh = parts[0].padStart(2, "0");
      const mm = parts[1].padStart(2, "0");
      const ss = parts[2] ? parts[2].padStart(2, "0") : "00";
      dtMs = Date.parse(`${isoDate}T${hh}:${mm}:${ss}+01:00`);
    } else {
      dtMs = Date.parse(`${isoDate}T23:59:59+01:00`);
    }
    if (!Number.isFinite(dtMs)) return true;
    return dtMs >= now - 2 * 60 * 60 * 1000;
  });

  els.fixtureSelect.innerHTML = "";
  const defaultOpt = document.createElement("option");
  defaultOpt.value = "";
  defaultOpt.textContent =
    upcoming.length > 0 ? "Pick an upcoming fixture..." : "No upcoming fixtures";
  els.fixtureSelect.appendChild(defaultOpt);

  upcoming.forEach((fx) => {
    const opt = document.createElement("option");
    opt.value = fx.key;
    opt.textContent = fx.localLabel
      ? `${fx.home} vs ${fx.away} (${fx.localLabel})`
      : `${fx.home} vs ${fx.away}`;
    els.fixtureSelect.appendChild(opt);
  });

    // Home & Away team dropdowns
    els.homeSelect.innerHTML = "";
    els.awaySelect.innerHTML = "";
    bundle.teams.forEach((team) => {
      const o1 = document.createElement("option");
      o1.value = team;
      o1.textContent = team;
      els.homeSelect.appendChild(o1);

      const o2 = document.createElement("option");
      o2.value = team;
      o2.textContent = team;
      els.awaySelect.appendChild(o2);
    });

    // Smart initial pairing: first upcoming fixture if available, otherwise top two distinct teams
    if (upcoming.length > 0) {
  const first = upcoming[0];
      state.selectedFixtureKey = first.key;
      state.homeTeam = first.home;
      state.awayTeam = first.away;
      els.fixtureSelect.value = first.key;
    } else if (bundle.teams.length >= 2) {
      state.selectedFixtureKey = "";
      state.homeTeam = bundle.teams[0];
      state.awayTeam = bundle.teams[1];
    }

    els.homeSelect.value = state.homeTeam;
    els.awaySelect.value = state.awayTeam;
  }

  function setStatus(msg, isError = false, showRetry = false) {
    if (!msg) {
      els.statusBanner.hidden = true;
      return;
    }
    els.statusBanner.hidden = false;
    els.statusBanner.classList.toggle("is-error", isError);
    els.statusMessage.textContent = msg;
    els.retryBtn.hidden = !showRetry;
  }

  async function selectLeague(leagueId) {
    state.leagueId = leagueId;
    const league = state.config.leagues.find((l) => l.id === leagueId);
    if (!league) return;

    state.isLoading = true;
    setStatus("Loading league matches…", false, false);

    try {
      const bundle = await loadLeagueData(league);
      setStatus("");
      populateTeamsAndFixtures(bundle);
      renderAll();
    } catch (err) {
      console.error(`Failed loading league ${league.name}:`, err);
      setStatus("Couldn't load league matches right now. Please try again.", true, true);
    } finally {
      state.isLoading = false;
    }
  }

  // -------------------------------------------------------
  // Event Wiring
  // -------------------------------------------------------
  function setupEventListeners() {
    els.leagueSelect.addEventListener("change", () => {
      selectLeague(els.leagueSelect.value);
    });

    els.retryBtn.addEventListener("click", () => {
      state.cache.delete(state.leagueId);
      selectLeague(state.leagueId);
    });

    els.fixtureSelect.addEventListener("change", () => {
      const key = els.fixtureSelect.value;
      state.selectedFixtureKey = key;
      const bundle = state.cache.get(state.leagueId);
      if (bundle && key) {
        const fx = bundle.fixtures.find((f) => f.key === key);
        if (fx) {
          state.homeTeam = fx.home;
          state.awayTeam = fx.away;
          els.homeSelect.value = fx.home;
          els.awaySelect.value = fx.away;
        }
      }
      renderAll();
    });

    els.homeSelect.addEventListener("change", () => {
      state.homeTeam = els.homeSelect.value;
      if (state.homeTeam === state.awayTeam) {
        const bundle = state.cache.get(state.leagueId);
        if (bundle) {
          const alt = bundle.teams.find((t) => t !== state.homeTeam);
          if (alt) {
            state.awayTeam = alt;
            els.awaySelect.value = alt;
          }
        }
      }
      state.selectedFixtureKey = "";
      els.fixtureSelect.value = "";
      renderAll();
    });

    els.awaySelect.addEventListener("change", () => {
      state.awayTeam = els.awaySelect.value;
      if (state.awayTeam === state.homeTeam) {
        const bundle = state.cache.get(state.leagueId);
        if (bundle) {
          const alt = bundle.teams.find((t) => t !== state.awayTeam);
          if (alt) {
            state.homeTeam = alt;
            els.homeSelect.value = alt;
          }
        }
      }
      state.selectedFixtureKey = "";
      els.fixtureSelect.value = "";
      renderAll();
    });

    // Clickable split bar labels switch directly to team tabs
    els.splitHomeBtn.addEventListener("click", () => {
      state.activeMarket = "home";
      renderAll();
      els.chartMarketTitle.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    els.splitAwayBtn.addEventListener("click", () => {
      state.activeMarket = "away";
      renderAll();
      els.chartMarketTitle.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    // Market Tabs
    [els.tabTotal, els.tabHome, els.tabAway].forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeMarket = tab.dataset.market;
        renderAll();
      });
    });

    els.saveMatchBtn.addEventListener("click", toggleSaveCurrentMatch);

    // Drawer Controls
    els.modeLiveBtn.addEventListener("click", () => {
      state.settings.mode = "live";
      saveSettings();
      renderAll();
    });

    els.modeManualBtn.addEventListener("click", () => {
      state.settings.mode = "manual";
      saveSettings();
      renderAll();
    });

    const handleManualChange = () => {
      const fields = [
        els.manualHomeWon,
        els.manualHomeConc,
        els.manualAwayWon,
        els.manualAwayConc,
        els.manualLgHome,
        els.manualLgAway,
      ];
      let valid = true;
      for (const f of fields) {
        const v = Number(f.value);
        if (f.value.trim() === "" || !Number.isFinite(v) || v < 0) {
          valid = false;
        }
      }
      els.manualValidationMsg.hidden = valid;
      if (!valid) return;

      state.settings.manual = {
        homeName: els.manualHomeName.value.trim() || "Home Side",
        awayName: els.manualAwayName.value.trim() || "Away Side",
        homeWon: Number(els.manualHomeWon.value),
        homeConc: Number(els.manualHomeConc.value),
        awayWon: Number(els.manualAwayWon.value),
        awayConc: Number(els.manualAwayConc.value),
        lgHome: Number(els.manualLgHome.value),
        lgAway: Number(els.manualLgAway.value),
      };
      saveSettings();
      renderAll();
    };

    [
      els.manualHomeName,
      els.manualAwayName,
      els.manualHomeWon,
      els.manualHomeConc,
      els.manualAwayWon,
      els.manualAwayConc,
      els.manualLgHome,
      els.manualLgAway,
    ].forEach((inp) => inp.addEventListener("input", handleManualChange));

    [els.splitVenueBtn, els.splitAllBtn].forEach((btn) => {
      btn.addEventListener("click", () => {
        state.settings.split = btn.dataset.split;
        saveSettings();
        renderAll();
      });
    });

    [els.windowAllBtn, els.window10Btn, els.window5Btn].forEach((btn) => {
      btn.addEventListener("click", () => {
        state.settings.window = btn.dataset.window;
        saveSettings();
        renderAll();
      });
    });

    [els.estAdjustedBtn, els.estSimpleBtn].forEach((btn) => {
      btn.addEventListener("click", () => {
        state.settings.estimateStyle = btn.dataset.estimate;
        saveSettings();
        renderAll();
      });
    });

    els.minEdgeInput.addEventListener("input", () => {
      const val = Number(els.minEdgeInput.value);
      if (Number.isFinite(val) && val >= 0) {
        state.settings.minEdgePct = val;
        saveSettings();
        renderAll();
      }
    });

    els.unpredictabilitySlider.addEventListener("input", () => {
      const val = Number(els.unpredictabilitySlider.value);
      if (Number.isFinite(val) && val >= 0) {
        state.settings.marketAlpha[state.activeMarket] = val;
        saveSettings();
        renderAll();
      }
    });

    els.seasonDefaultBtn.addEventListener("click", () => {
      state.settings.marketAlpha[state.activeMarket] = null;
      saveSettings();
      renderAll();
    });

    els.simpleComparisonToggle.addEventListener("change", () => {
      state.settings.showSimpleComparison = els.simpleComparisonToggle.checked;
      saveSettings();
      renderAll();
    });

    els.refreshOddsBtn.addEventListener("click", () => {
      if (state.lastForecast) {
        const key = getOddsKey(state.lastForecast);
        state.sampleOddsCache.delete(key);
        state.bookieOddsUser.delete(key);
        renderAll();
      }
    });

    els.resetSettingsBtn.addEventListener("click", () => {
      state.settings = structuredCloneCompat(DEFAULT_SETTINGS);
      saveSettings();
      renderAll();
    });

    // Two-tap safe confirmation for Clear Saved Matches
    els.clearSavedBtn.addEventListener("click", () => {
      if (!state.clearConfirmPending) {
        state.clearConfirmPending = true;
        els.clearSavedBtn.textContent = "Tap again to confirm";
        els.clearSavedBtn.classList.add("is-confirming");
        clearTimeout(state.clearConfirmTimer);
        state.clearConfirmTimer = setTimeout(() => {
          state.clearConfirmPending = false;
          els.clearSavedBtn.textContent = "Clear Saved Matches";
          els.clearSavedBtn.classList.remove("is-confirming");
        }, 4000);
        return;
      }

      clearTimeout(state.clearConfirmTimer);
      state.clearConfirmPending = false;
      els.clearSavedBtn.textContent = "Clear Saved Matches";
      els.clearSavedBtn.classList.remove("is-confirming");
      state.savedMatches = [];
      saveSavedMatches();
      renderAll();
    });

    // Smooth scroll + expand Methodology links
    const openMethodology = (e) => {
      e.preventDefault();
      els.methodologyAccordion.open = true;
      els.methodologySection.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    els.howItWorksLink.addEventListener("click", openMethodology);
    els.tableHowLink.addEventListener("click", openMethodology);

    // Dismiss touch tooltip when tapping outside chart
    document.addEventListener("click", (e) => {
      if (!els.chartWrapper.contains(e.target)) {
        els.chartTooltip.hidden = true;
      }
    });
  }

  // -------------------------------------------------------
  // Bootstrap
  // -------------------------------------------------------
  async function init() {
    setupEventListeners();
    syncControlUI();
    await loadMatchContext();

    try {
      const res = await fetch(CONFIG_PATH, { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.config = await res.json();
      populateLeagueDropdown();

      if (state.leagueId) {
        await selectLeague(state.leagueId);
      }
    } catch (err) {
      console.error("Failed to initialize leagues.json:", err);
      setStatus("Couldn't load league configuration right now. Please try again.", true, false);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();

// === Quick Guide Modal ===
(function initGuideModal() {
  const modal = document.getElementById('guide-modal');
  const openBtn = document.getElementById('open-guide-btn');
  const closeBtn = document.getElementById('close-guide-btn');
  const gotItBtn = document.getElementById('guide-got-it-btn');
  const STORAGE_KEY = 'quadrant_seen_guide';

  if (!modal) return;

  function openGuide() {
    modal.hidden = false;
  }

  function closeGuide() {
    modal.hidden = true;
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch (e) {}
  }

  if (openBtn) openBtn.addEventListener('click', openGuide);
  if (closeBtn) closeBtn.addEventListener('click', closeGuide);
  if (gotItBtn) gotItBtn.addEventListener('click', closeGuide);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeGuide();
  });

  // Show once automatically for first-time visitors
  try {
    if (!localStorage.getItem(STORAGE_KEY)) {
      openGuide();
    }
  } catch (e) {}
})();

// === The Quadrant Pick (7.5–12.5 playable lines, 70%+ confidence) ===
function updateQuadrantPick(lines) {
  const card = document.getElementById('quadrant-pick-card');
  const lineEl = document.getElementById('quadrant-pick-line');
  const metaEl = document.getElementById('quadrant-pick-meta');
  if (!card || !lineEl || !metaEl || !Array.isArray(lines) || !lines.length) {
    if (card) card.hidden = true;
    return;
  }

  // Keep only playable lines between 7.5 and 12.5
  const playable = lines.filter((row) => row.line >= 7.5 && row.line <= 12.5);
  if (!playable.length) {
    card.hidden = true;
    return;
  }

  // Build candidate list (both Over and Under for each line)
  const candidates = [];
  playable.forEach((row) => {
    if (typeof row.pOver === 'number') {
      candidates.push({
        label: `Over ${row.line} Corners`,
        prob: row.pOver,
        fair: row.pOver > 0 ? 1 / row.pOver : null,
      });
    }
    if (typeof row.pUnder === 'number') {
      candidates.push({
        label: `Under ${row.line} Corners`,
        prob: row.pUnder,
        fair: row.pUnder > 0 ? 1 / row.pUnder : null,
      });
    }
  });

  // Sort highest probability first
  candidates.sort((a, b) => b.prob - a.prob);
  const top = candidates[0];
  if (!top) {
    card.hidden = true;
    return;
  }

  const isStrong = top.prob >= 0.7;
  const pct = (top.prob * 100).toFixed(1);
  const fairText = top.fair ? ` · Fair Price ${top.fair.toFixed(2)}` : '';

  lineEl.textContent = isStrong ? top.label : `Lean: ${top.label}`;
  metaEl.textContent = `${pct}% chance${fairText}`;
  card.hidden = false;
}
