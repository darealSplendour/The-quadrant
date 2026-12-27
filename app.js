(() => {
  "use strict";

  const CONFIG_PATH = "./leagues.json";
  const CONTEXT_PATH = "./context.json";

  const STORAGE_SETTINGS_KEY = "theQuadrant_settings_v2";
  const STORAGE_LEGACY_SETTINGS_KEY = "theQuadrant_settings_v1";
  const STORAGE_SAVED_KEY = "theQuadrant_saved_v1";
  const STORAGE_BUBBLE_POS_KEY = "theQuadrant_bubble_pos_v1";
  const STORAGE_GUIDE_KEY = "quadrant_seen_guide";

  const DRAG_THRESHOLD_PX = 7;
  const BUBBLE_MARGIN_PX = 12;

  const STAT_MARKET_ORDER = ["corners", "goals", "shots", "fouls", "cards"];

  const STAT_MARKETS = {
    corners: {
      id: "corners",
      label: "Corners",
      unit: "corners",
      unitSingular: "corner",
      lines: {
        total: [6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5],
        home: [3.5, 4.5, 5.5, 6.5, 7.5, 8.5],
        away: [2.5, 3.5, 4.5, 5.5, 6.5, 7.5],
      },
      playableTotal: [7.5, 8.5, 9.5, 10.5, 11.5, 12.5],
      defaultLine: { total: 9.5, home: 5.5, away: 4.5 },
      minMaxT: { total: 30, home: 18, away: 18 },
      manualDefaults: {
        homeWon: 5.8,
        homeConc: 4.2,
        awayWon: 4.6,
        awayConc: 5.4,
        lgHome: 5.4,
        lgAway: 4.5,
      },
      defaultAlpha: 0.03,
      tempoHigh: 10.5,
      tempoLow: 8.5,
      leanDiffStrong: 1.8,
      leanDiffMild: 0.7,
      weatherEligible: true,
      colCandidates: {
        home: ["home_corners", "hc", "homecorners"],
        away: ["away_corners", "ac", "awaycorners"],
        h1h: ["home_1h_corners", "home_corners_1h", "h_1h_corners", "ht_home_corners", "home_ht_corners", "hc1h"],
        a1h: ["away_1h_corners", "away_corners_1h", "a_1h_corners", "ht_away_corners", "away_ht_corners", "ac1h"],
        h2h: ["home_2h_corners", "home_corners_2h", "h_2h_corners", "2h_home_corners", "hc2h"],
        a2h: ["away_2h_corners", "away_corners_2h", "a_2h_corners", "2h_away_corners", "ac2h"],
      },
      manualLabels: {
        homeWon: "Home Corners Won (avg)",
        homeConc: "Home Corners Conceded (avg)",
        awayWon: "Away Corners Won (avg)",
        awayConc: "Away Corners Conceded (avg)",
        lgHome: "League Avg Home Corners",
        lgAway: "League Avg Away Corners",
      },
    },
    goals: {
      id: "goals",
      label: "Goals",
      unit: "goals",
      unitSingular: "goal",
      lines: {
        total: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5],
        home: [0.5, 1.5, 2.5, 3.5],
        away: [0.5, 1.5, 2.5, 3.5],
      },
      playableTotal: [1.5, 2.5, 3.5, 4.5],
      defaultLine: { total: 2.5, home: 1.5, away: 1.5 },
      minMaxT: { total: 12, home: 9, away: 9 },
      manualDefaults: {
        homeWon: 1.6,
        homeConc: 1.2,
        awayWon: 1.3,
        awayConc: 1.5,
        lgHome: 1.5,
        lgAway: 1.2,
      },
      defaultAlpha: 0.0,
      tempoHigh: 3.1,
      tempoLow: 2.2,
      leanDiffStrong: 0.8,
      leanDiffMild: 0.3,
      weatherEligible: false,
      colCandidates: {
        home: ["ft_home", "home_goals", "fthg", "hg", "homegoals", "home_score"],
        away: ["ft_away", "away_goals", "ftag", "ag", "awaygoals", "away_score"],
        h1h: ["ht_home", "home_ht_goals", "hthg", "home_1h_goals", "ht_home_goals", "h_ht_goals"],
        a1h: ["ht_away", "away_ht_goals", "htag", "away_1h_goals", "ht_away_goals", "a_ht_goals"],
        h2h: ["home_2h_goals", "2h_home_goals"],
        a2h: ["away_2h_goals", "2h_away_goals"],
      },
      manualLabels: {
        homeWon: "Home Goals Scored (avg)",
        homeConc: "Home Goals Conceded (avg)",
        awayWon: "Away Goals Scored (avg)",
        awayConc: "Away Goals Conceded (avg)",
        lgHome: "League Avg Home Goals",
        lgAway: "League Avg Away Goals",
      },
    },
    shots: {
      id: "shots",
      label: "Shots",
      unit: "shots",
      unitSingular: "shot",
      lines: {
        total: [16.5, 18.5, 20.5, 22.5, 24.5, 26.5, 28.5, 30.5, 32.5],
        home: [8.5, 10.5, 12.5, 14.5, 16.5, 18.5],
        away: [6.5, 8.5, 10.5, 12.5, 14.5, 16.5],
      },
      playableTotal: [18.5, 20.5, 22.5, 24.5, 26.5, 28.5, 30.5],
      defaultLine: { total: 24.5, home: 12.5, away: 10.5 },
      minMaxT: { total: 48, home: 30, away: 30 },
      manualDefaults: {
        homeWon: 14.2,
        homeConc: 11.4,
        awayWon: 11.2,
        awayConc: 13.8,
        lgHome: 13.5,
        lgAway: 11.1,
      },
      defaultAlpha: 0.04,
      tempoHigh: 26.5,
      tempoLow: 21.5,
      leanDiffStrong: 4.0,
      leanDiffMild: 1.5,
      weatherEligible: false,
      colCandidates: {
        home: ["home_shots", "hs", "homeshots"],
        away: ["away_shots", "as", "awayshots"],
      },
      manualLabels: {
        homeWon: "Home Shots Taken (avg)",
        homeConc: "Home Shots Allowed (avg)",
        awayWon: "Away Shots Taken (avg)",
        awayConc: "Away Shots Allowed (avg)",
        lgHome: "League Avg Home Shots",
        lgAway: "League Avg Away Shots",
      },
    },
    fouls: {
      id: "fouls",
      label: "Fouls",
      unit: "fouls",
      unitSingular: "foul",
      lines: {
        total: [16.5, 18.5, 20.5, 22.5, 24.5, 26.5, 28.5, 30.5],
        home: [7.5, 9.5, 11.5, 13.5, 15.5],
        away: [7.5, 9.5, 11.5, 13.5, 15.5],
      },
      playableTotal: [18.5, 20.5, 22.5, 24.5, 26.5, 28.5],
      defaultLine: { total: 22.5, home: 11.5, away: 11.5 },
      minMaxT: { total: 46, home: 28, away: 28 },
      manualDefaults: {
        homeWon: 10.8,
        homeConc: 11.2,
        awayWon: 11.4,
        awayConc: 10.6,
        lgHome: 10.9,
        lgAway: 11.1,
      },
      defaultAlpha: 0.03,
      tempoHigh: 24.5,
      tempoLow: 19.5,
      leanDiffStrong: 2.8,
      leanDiffMild: 1.0,
      weatherEligible: false,
      colCandidates: {
        home: ["home_fouls", "hf", "homefouls"],
        away: ["away_fouls", "af", "awayfouls"],
      },
      manualLabels: {
        homeWon: "Home Fouls Committed (avg)",
        homeConc: "Home Fouls Drawn (avg)",
        awayWon: "Away Fouls Committed (avg)",
        awayConc: "Away Fouls Drawn (avg)",
        lgHome: "League Avg Home Fouls",
        lgAway: "League Avg Away Fouls",
      },
    },
    cards: {
      id: "cards",
      label: "Cards",
      unit: "cards",
      unitSingular: "card",
      lines: {
        total: [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5],
        home: [0.5, 1.5, 2.5, 3.5, 4.5],
        away: [0.5, 1.5, 2.5, 3.5, 4.5],
      },
      playableTotal: [2.5, 3.5, 4.5, 5.5],
      defaultLine: { total: 3.5, home: 1.5, away: 2.5 },
      minMaxT: { total: 18, home: 12, away: 12 },
      manualDefaults: {
        homeWon: 2.0,
        homeConc: 1.9,
        awayWon: 2.1,
        awayConc: 1.8,
        lgHome: 1.9,
        lgAway: 2.1,
      },
      defaultAlpha: 0.04,
      tempoHigh: 4.5,
      tempoLow: 3.2,
      leanDiffStrong: 0.9,
      leanDiffMild: 0.35,
      weatherEligible: false,
      colCandidates: {
        hy: ["home_yellow", "hy", "home_yellow_cards", "homeyellow"],
        ay: ["away_yellow", "ay", "away_yellow_cards", "awayyellow"],
        hr: ["home_red", "hr", "home_red_cards", "homered"],
        ar: ["away_red", "ar", "away_red_cards", "awayred"],
      },
      manualLabels: {
        homeWon: "Home Cards Received (avg)",
        homeConc: "Home Cards Drawn (avg)",
        awayWon: "Away Cards Received (avg)",
        awayConc: "Away Cards Drawn (avg)",
        lgHome: "League Avg Home Cards",
        lgAway: "League Avg Away Cards",
      },
    },
  };

  function buildDefaultAlphas() {
    const out = {};
    STAT_MARKET_ORDER.forEach((m) => {
      out[m] = { total: null, home: null, away: null };
    });
    return out;
  }

  function buildDefaultManualByMarket() {
    const out = {};
    STAT_MARKET_ORDER.forEach((m) => {
      out[m] = { ...STAT_MARKETS[m].manualDefaults };
    });
    return out;
  }

  function buildDefaultSelectedLines() {
    const out = {};
    STAT_MARKET_ORDER.forEach((m) => {
      out[m] = { ...STAT_MARKETS[m].defaultLine };
    });
    return out;
  }

  const DEFAULT_SETTINGS = {
    mode: "live",
    split: "venue",
    window: "all",
    estimateStyle: "adjusted",
    minEdgePct: 0,
    showFairOdds: false,
    showBookieOdds: false,
    showSimpleComparison: false,
    marketAlpha: buildDefaultAlphas(),
    manualNames: {
      homeName: "Home Side",
      awayName: "Away Side",
    },
    manualByMarket: buildDefaultManualByMarket(),
  };

  const state = {
    config: null,
    matchContext: {},
    activeStatMarket: "corners",
    activeScope: "total", // 'total' | 'home' | 'away'
    leagueId: null,
    cache: new Map(), // leagueId -> bundle
    verifiedMarketsByLeague: new Map(), // leagueId -> string[]
    homeTeam: "",
    awayTeam: "",
    selectedFixtureKey: "",
    selectedLine: buildDefaultSelectedLines(),
    showAllLines: false,
    settings: loadSettings(),
    savedMatches: loadSavedMatches(),
    sampleOddsCache: new Map(),
    bookieOddsUser: new Map(),
    clearConfirmPending: false,
    clearConfirmTimer: null,
    sheetClearConfirmPending: false,
    sheetClearConfirmTimer: null,
    copyFeedbackTimer: null,
    lastForecast: null,
    isLoading: false,
    bubblePos: loadBubblePos(),
  };

  // DOM References (mapped 1:1 with Batch 1 index.html)
  const els = {
    openGuideBtn: document.getElementById("open-guide-btn"),
    howItWorksLink: document.getElementById("how-it-works-link"),

    statMarketPills: document.getElementById("stat-market-pills"),
    leagueSelect: document.getElementById("league-select"),
    leagueFilterNote: document.getElementById("league-filter-note"),
    fixturePickerGroup: document.getElementById("fixture-picker-group"),
    fixtureSelect: document.getElementById("fixture-select"),

    customMatchupToggle: document.getElementById("custom-matchup-toggle"),
    customMatchupHint: document.getElementById("custom-matchup-hint"),
    customMatchupPanel: document.getElementById("custom-matchup-panel"),
    homeSelect: document.getElementById("home-select"),
    awaySelect: document.getElementById("away-select"),

    statusBanner: document.getElementById("status-banner"),
    statusMessage: document.getElementById("status-message"),
    retryBtn: document.getElementById("retry-btn"),

    heroCard: document.getElementById("hero-card"),
    heroLeagueKicker: document.getElementById("hero-league-kicker"),
    heroModePill: document.getElementById("hero-mode-pill"),
    matchupHeadline: document.getElementById("matchup-headline"),
    matchupSubline: document.getElementById("matchup-subline"),
    contextBadgeRow: document.getElementById("context-badge-row"),
    earlySampleBanner: document.getElementById("early-sample-banner"),

    heroTotalLabel: document.getElementById("hero-total-label"),
    heroTotalNumber: document.getElementById("hero-total-number"),
    heroTotalUnit: document.getElementById("hero-total-unit"),
    splitHomeBtn: document.getElementById("split-home-btn"),
    splitAwayBtn: document.getElementById("split-away-btn"),
    splitHomeName: document.getElementById("split-home-name"),
    splitHomeVal: document.getElementById("split-home-val"),
    splitAwayName: document.getElementById("split-away-name"),
    splitAwayVal: document.getElementById("split-away-val"),
    splitBarHome: document.getElementById("split-bar-home"),
    splitBarAway: document.getElementById("split-bar-away"),

    quadrantPickCard: document.getElementById("quadrant-pick-card"),
    quadrantPickLabel: document.getElementById("quadrant-pick-label"),
    quadrantPickLine: document.getElementById("quadrant-pick-line"),
    quadrantPickMeta: document.getElementById("quadrant-pick-meta"),
    saveMatchBtn: document.getElementById("save-match-btn"),
    saveMatchLabel: document.getElementById("save-match-label"),

    takeawaySentence: document.getElementById("takeaway-sentence"),

    byHalfCard: document.getElementById("by-half-card"),
    byHalfKicker: document.getElementById("by-half-kicker"),
    byHalfNote: document.getElementById("by-half-note"),
    half1hTotal: document.getElementById("half-1h-total"),
    half1hSplit: document.getElementById("half-1h-split"),
    half2hTotal: document.getElementById("half-2h-total"),
    half2hSplit: document.getElementById("half-2h-split"),

    tableMarketTitle: document.getElementById("table-market-title"),
    tableUnpredictabilityNote: document.getElementById("table-unpredictability-note"),
    tabTotal: document.getElementById("tab-total"),
    tabHome: document.getElementById("tab-home"),
    tabAway: document.getElementById("tab-away"),
    fairOddsToggle: document.getElementById("fair-odds-toggle"),
    bookieModeToggle: document.getElementById("bookie-mode-toggle"),
    linesTable: document.getElementById("lines-table"),
    linesTbody: document.getElementById("lines-tbody"),
    toggleAllLinesBtn: document.getElementById("toggle-all-lines-btn"),

    chartAccordion: document.getElementById("chart-accordion"),
    chartSummaryMeta: document.getElementById("chart-summary-meta"),
    chartMarketTitle: document.getElementById("chart-market-title"),
    linePills: document.getElementById("line-pills"),
    chartWrapper: document.getElementById("chart-wrapper"),
    chartSvg: document.getElementById("distribution-chart"),
    chartTooltip: document.getElementById("chart-tooltip"),
    legendLineUnder: document.getElementById("legend-line-under"),
    legendLineOver: document.getElementById("legend-line-over"),
    legendSimpleItem: document.getElementById("legend-simple-item"),

    fineTuneDrawer: document.getElementById("fine-tune-drawer"),
    drawerSummaryMeta: document.getElementById("drawer-summary-meta"),
    modeLiveBtn: document.getElementById("mode-live-btn"),
    modeManualBtn: document.getElementById("mode-manual-btn"),
    manualInputsPanel: document.getElementById("manual-inputs-panel"),
    manualModeHelp: document.getElementById("manual-mode-help"),
    manualHomeName: document.getElementById("manual-home-name"),
    manualAwayName: document.getElementById("manual-away-name"),
    manualHomeWon: document.getElementById("manual-home-won"),
    manualHomeConc: document.getElementById("manual-home-conc"),
    manualAwayWon: document.getElementById("manual-away-won"),
    manualAwayConc: document.getElementById("manual-away-conc"),
    manualLgHome: document.getElementById("manual-lg-home"),
    manualLgAway: document.getElementById("manual-lg-away"),
    labelManualHomeWon: document.getElementById("label-manual-home-won"),
    labelManualHomeConc: document.getElementById("label-manual-home-conc"),
    labelManualAwayWon: document.getElementById("label-manual-away-won"),
    labelManualAwayConc: document.getElementById("label-manual-away-conc"),
    labelManualLgHome: document.getElementById("label-manual-lg-home"),
    labelManualLgAway: document.getElementById("label-manual-lg-away"),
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

    leagueDataAccordion: document.getElementById("league-data-accordion"),
    leagueDataSummaryMeta: document.getElementById("league-data-summary-meta"),
    ldMatches: document.getElementById("ld-matches"),
    ldAverages: document.getElementById("ld-averages"),
    ldModelMode: document.getElementById("ld-model-mode"),
    ldWeatherStatus: document.getElementById("ld-weather-status"),
    ldMarketsBadges: document.getElementById("ld-markets-badges"),

    methodologySection: document.getElementById("methodology-section"),
    methodologyAccordion: document.getElementById("methodology-accordion"),
    techModelType: document.getElementById("tech-model-type"),
    techNRes: document.getElementById("tech-n-res"),
    techAlphas: document.getElementById("tech-alphas"),
    techActiveAlpha: document.getElementById("tech-active-alpha"),
    techFano: document.getElementById("tech-fano"),
    techVarSd: document.getElementById("tech-var-sd"),

    savedBubble: document.getElementById("saved-bubble"),
    savedBubbleBadge: document.getElementById("saved-bubble-badge"),
    savedSheetBackdrop: document.getElementById("saved-sheet-backdrop"),
    savedSheet: document.getElementById("saved-sheet"),
    savedSheetCount: document.getElementById("saved-sheet-count"),
    copyShortlistBtn: document.getElementById("copy-shortlist-btn"),
    sheetClearAllBtn: document.getElementById("sheet-clear-all-btn"),
    closeSavedSheetBtn: document.getElementById("close-saved-sheet-btn"),
    copyFeedback: document.getElementById("copy-feedback"),
    savedSheetList: document.getElementById("saved-sheet-list"),
    savedSheetEmpty: document.getElementById("saved-sheet-empty"),

    guideModal: document.getElementById("guide-modal"),
    closeGuideBtn: document.getElementById("close-guide-btn"),
    guideGotItBtn: document.getElementById("guide-got-it-btn"),
  };

  // -------------------------------------------------------
  // Safe Persistence Helpers
  // -------------------------------------------------------
  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadSettings() {
    const base = cloneObj(DEFAULT_SETTINGS);
    try {
      const rawV2 = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (rawV2) {
        const p = JSON.parse(rawV2);
        if (p && typeof p === "object") {
          if (p.mode === "live" || p.mode === "manual") base.mode = p.mode;
          if (p.split === "venue" || p.split === "all") base.split = p.split;
          if (p.window === "all" || p.window === "10" || p.window === "5") base.window = p.window;
          if (p.estimateStyle === "adjusted" || p.estimateStyle === "simple") base.estimateStyle = p.estimateStyle;
          if (typeof p.minEdgePct === "number" && Number.isFinite(p.minEdgePct) && p.minEdgePct >= 0) {
            base.minEdgePct = p.minEdgePct;
          }
          base.showFairOdds = Boolean(p.showFairOdds);
          base.showBookieOdds = Boolean(p.showBookieOdds);
          base.showSimpleComparison = Boolean(p.showSimpleComparison);

          if (p.manualNames && typeof p.manualNames === "object") {
            if (typeof p.manualNames.homeName === "string" && p.manualNames.homeName.trim()) {
              base.manualNames.homeName = p.manualNames.homeName.trim().slice(0, 40);
            }
            if (typeof p.manualNames.awayName === "string" && p.manualNames.awayName.trim()) {
              base.manualNames.awayName = p.manualNames.awayName.trim().slice(0, 40);
            }
          }

          if (p.marketAlpha && typeof p.marketAlpha === "object") {
            STAT_MARKET_ORDER.forEach((m) => {
              const obj = p.marketAlpha[m];
              if (obj && typeof obj === "object") {
                ["total", "home", "away"].forEach((sc) => {
                  const v = obj[sc];
                  if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 0.3) {
                    base.marketAlpha[m][sc] = v;
                  }
                });
              }
            });
          }

          if (p.manualByMarket && typeof p.manualByMarket === "object") {
            STAT_MARKET_ORDER.forEach((m) => {
              const obj = p.manualByMarket[m];
              if (obj && typeof obj === "object") {
                ["homeWon", "homeConc", "awayWon", "awayConc", "lgHome", "lgAway"].forEach((k) => {
                  const num = Number(obj[k]);
                  if (Number.isFinite(num) && num >= 0) base.manualByMarket[m][k] = num;
                });
              }
            });
          }
        }
        return base;
      }

      // Migrate legacy v1 settings (Corners only)
      const rawV1 = localStorage.getItem(STORAGE_LEGACY_SETTINGS_KEY);
      if (rawV1) {
        const old = JSON.parse(rawV1);
        if (old && typeof old === "object") {
          if (old.mode === "live" || old.mode === "manual") base.mode = old.mode;
          if (old.split === "venue" || old.split === "all") base.split = old.split;
          if (old.window === "all" || old.window === "10" || old.window === "5") base.window = old.window;
          if (old.estimateStyle === "adjusted" || old.estimateStyle === "simple") base.estimateStyle = old.estimateStyle;
          if (typeof old.minEdgePct === "number" && Number.isFinite(old.minEdgePct) && old.minEdgePct >= 0) {
            base.minEdgePct = old.minEdgePct;
          }
          base.showSimpleComparison = Boolean(old.showSimpleComparison);
          if (old.marketAlpha && typeof old.marketAlpha === "object") {
            ["total", "home", "away"].forEach((sc) => {
              const v = old.marketAlpha[sc];
              if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 0.3) {
                base.marketAlpha.corners[sc] = v;
              }
            });
          }
          if (old.manual && typeof old.manual === "object") {
            if (typeof old.manual.homeName === "string" && old.manual.homeName.trim()) {
              base.manualNames.homeName = old.manual.homeName.trim().slice(0, 40);
            }
            if (typeof old.manual.awayName === "string" && old.manual.awayName.trim()) {
              base.manualNames.awayName = old.manual.awayName.trim().slice(0, 40);
            }
            ["homeWon", "homeConc", "awayWon", "awayConc", "lgHome", "lgAway"].forEach((k) => {
              const num = Number(old.manual[k]);
              if (Number.isFinite(num) && num >= 0) base.manualByMarket.corners[k] = num;
            });
          }
        }
      }
    } catch (err) {
      console.warn("Could not load settings:", err);
    }
    return base;
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    } catch (err) {
      console.warn("Could not persist settings:", err);
    }
  }

  function loadSavedMatches() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Backward compatibility: older saved records default to Corners
      return parsed.map((item) => {
        if (!item || typeof item !== "object") return null;
        const statMarket = STAT_MARKETS[item.statMarket] ? item.statMarket : "corners";
        const scope = item.scope === "home" || item.scope === "away" ? item.scope : item.market === "home" || item.market === "away" ? item.market : "total";
        const marketCfg = STAT_MARKETS[statMarket];
        return {
          ...item,
          statMarket,
          statMarketLabel: item.statMarketLabel || marketCfg.label,
          scope,
          scopeLabel:
            item.scopeLabel ||
            (scope === "total" ? "Match Total" : scope === "home" ? item.homeName || "Home" : item.awayName || "Away"),
          pickText: item.pickText || (typeof item.expectedActive === "number" ? `Projected ${item.expectedActive.toFixed(1)} ${marketCfg.unit}` : ""),
          pickMeta: item.pickMeta || item.keyLineSummary || "",
        };
      }).filter(Boolean);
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

  function loadBubblePos() {
    try {
      const raw = localStorage.getItem(STORAGE_BUBBLE_POS_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (p && Number.isFinite(p.left) && Number.isFinite(p.top)) return p;
    } catch {}
    return null;
  }

  function saveBubblePos(pos) {
    state.bubblePos = pos;
    try {
      if (pos) localStorage.setItem(STORAGE_BUBBLE_POS_KEY, JSON.stringify(pos));
      else localStorage.removeItem(STORAGE_BUBBLE_POS_KEY);
    } catch {}
  }

  // -------------------------------------------------------
  // CSV & Date Parsing Helpers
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
    const records = [];
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h.toLowerCase()] = row[idx] !== undefined ? row[idx].trim() : "";
      });
      records.push(obj);
    }
    return { headers, records };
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

  function normalizeDateIso(dateStr) {
    if (!dateStr) return "";
    const s = dateStr.trim();
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    }
    const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
    if (ymd) {
      return `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
    }
    return s;
  }

  function parseDateTimestamp(dateStr, gwStr) {
    const iso = normalizeDateIso(dateStr);
    const parsed = iso ? Date.parse(`${iso}T12:00:00Z`) : NaN;
    return {
      ts: Number.isFinite(parsed) ? parsed : 0,
      gw: Number(gwStr) || 0,
      iso,
    };
  }

  function formatLocalKickoff(dateStr, timeStr) {
    if (!dateStr) return "";
    const isoDate = normalizeDateIso(dateStr);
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // -------------------------------------------------------
  // Context (Weather strictly for Corners + unmapped state)
  // -------------------------------------------------------
  async function loadMatchContext() {
    try {
      const res = await fetch(`${CONTEXT_PATH}?t=${Date.now()}`, { cache: "no-cache" });
      if (res.ok) state.matchContext = await res.json();
    } catch (err) {
      console.warn("Could not load context.json:", err);
    }
  }

  function getCornersContextInfo(dateIso, homeTeam, awayTeam, league) {
    if (!dateIso || !homeTeam || !awayTeam) {
      return {
        multiplier: 1,
        badges: [],
        weatherStatusText: league?.weatherSupported ? "No fixture selected" : "Not tracked for league",
      };
    }

    const key = `${dateIso}_${homeTeam}_vs_${awayTeam}`;
    const entry = state.matchContext[key];
    if (!entry) {
      return {
        multiplier: 1,
        badges: league?.weatherSupported
          ? [{ text: "Weather pending / unmapped", cls: "is-unmapped" }]
          : [],
        weatherStatusText: league?.weatherSupported ? "Fixture unmapped" : "Not tracked for league",
      };
    }

    let totalPct = 0;
    const badges = [];
    let weatherStatusText = "Unmapped";

    const w = entry.weather;
    if (w && typeof w === "object") {
      const status = w.status || (typeof w.temp_c === "number" ? "ok" : "unmapped");
      if (status === "unmapped") {
        badges.push({ text: "Venue unmapped · no weather adj.", cls: "is-unmapped" });
        weatherStatusText = "Venue unmapped (0% adj.)";
      } else if (status === "unavailable") {
        badges.push({ text: "Weather unavailable · no adj.", cls: "is-unmapped" });
        weatherStatusText = "Feed unavailable (0% adj.)";
      } else {
        const adj = typeof w.adj_pct === "number" ? w.adj_pct : 0;
        if (adj !== 0) {
          totalPct += adj;
          badges.push({ text: `${w.note || `Weather (${Math.round(adj * 100)}%)`}`, cls: "is-active-adj" });
        } else {
          const tempLabel = typeof w.temp_c === "number" ? ` · ${Math.round(w.temp_c)}°C` : "";
          badges.push({ text: `Weather: Clear / calm${tempLabel}`, cls: "" });
        }
        weatherStatusText = w.note || "Mapped & checked";
      }
    } else if (league?.weatherSupported) {
      badges.push({ text: "Venue unmapped · no weather adj.", cls: "is-unmapped" });
      weatherStatusText = "Venue unmapped (0% adj.)";
    }

    if (entry.team_news?.adj_pct) {
      totalPct += entry.team_news.adj_pct;
      badges.push({ text: `Team News: ${entry.team_news.note}`, cls: "is-active-adj" });
    }
    if (entry.game_script?.adj_pct) {
      totalPct += entry.game_script.adj_pct;
      badges.push({ text: `Game Script: ${entry.game_script.note}`, cls: "is-active-adj" });
    }

    return {
      multiplier: Math.max(0.5, 1 + totalPct),
      badges,
      weatherStatusText,
    };
  }

  // -------------------------------------------------------
  // Data Fetching & Multi-Market CSV Parsing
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

  function buildMarketDataset(records, headersLower, marketId, sortListMeta) {
    const cfg = STAT_MARKETS[marketId];
    const results = [];
    let definitionNote = "";

    if (marketId === "cards") {
      const colHY = findFirstColumnKey(headersLower, cfg.colCandidates.hy);
      const colAY = findFirstColumnKey(headersLower, cfg.colCandidates.ay);
      const colHR = findFirstColumnKey(headersLower, cfg.colCandidates.hr);
      const colAR = findFirstColumnKey(headersLower, cfg.colCandidates.ar);
      if (!colHY || !colAY) return null;

      // Verify if red-card columns actually carry numeric values (avoid breaking on all-blank columns)
      let hasRedData = false;
      if (colHR && colAR) {
        for (const rec of records) {
          if (parseNonNegativeNum(rec[colHR]) !== null || parseNonNegativeNum(rec[colAR]) !== null) {
            hasRedData = true;
            break;
          }
        }
      }

      definitionNote = hasRedData ? "Yellow + Red cards" : "Yellow cards only";

      records.forEach((rec, idx) => {
        const meta = sortListMeta[idx];
        if (!meta) return;
        const hy = parseNonNegativeNum(rec[colHY]);
        const ay = parseNonNegativeNum(rec[colAY]);
        if (hy === null || ay === null) return;

        let hVal = hy;
        let aVal = ay;
        if (hasRedData) {
          const hr = parseNonNegativeNum(rec[colHR]);
          const ar = parseNonNegativeNum(rec[colAR]);
          if (hr === null || ar === null) return; // Never substitute blank as 0
          hVal = hy + hr;
          aVal = ay + ar;
        }

        results.push({
          idx,
          gw: meta.gw,
          ts: meta.ts,
          date: meta.date,
          home: meta.home,
          away: meta.away,
          hVal,
          aVal,
          h1h: null,
          a1h: null,
          h2h: null,
          a2h: null,
        });
      });
    } else {
      const colH = findFirstColumnKey(headersLower, cfg.colCandidates.home);
      const colA = findFirstColumnKey(headersLower, cfg.colCandidates.away);
      if (!colH || !colA) return null;

      const colH1H = cfg.colCandidates.h1h ? findFirstColumnKey(headersLower, cfg.colCandidates.h1h) : null;
      const colA1H = cfg.colCandidates.a1h ? findFirstColumnKey(headersLower, cfg.colCandidates.a1h) : null;
      const colH2H = cfg.colCandidates.h2h ? findFirstColumnKey(headersLower, cfg.colCandidates.h2h) : null;
      const colA2H = cfg.colCandidates.a2h ? findFirstColumnKey(headersLower, cfg.colCandidates.a2h) : null;

      records.forEach((rec, idx) => {
        const meta = sortListMeta[idx];
        if (!meta) return;
        const hVal = parseNonNegativeNum(rec[colH]);
        const aVal = parseNonNegativeNum(rec[colA]);
        if (hVal === null || aVal === null) return;

        let h1h = colH1H ? parseNonNegativeNum(rec[colH1H]) : null;
        let a1h = colA1H ? parseNonNegativeNum(rec[colA1H]) : null;
        let h2h = colH2H ? parseNonNegativeNum(rec[colH2H]) : null;
        let a2h = colA2H ? parseNonNegativeNum(rec[colA2H]) : null;

        if (h1h !== null && h2h === null && hVal >= h1h) h2h = hVal - h1h;
        if (a1h !== null && a2h === null && aVal >= a1h) a2h = aVal - a1h;

        results.push({
          idx,
          gw: meta.gw,
          ts: meta.ts,
          date: meta.date,
          home: meta.home,
          away: meta.away,
          hVal,
          aVal,
          h1h,
          a1h,
          h2h,
          a2h,
        });
      });
    }

    if (results.length === 0) return null;

    results.sort((a, b) => {
      if (a.ts !== b.ts) return a.ts - b.ts;
      if (a.gw !== b.gw) return a.gw - b.gw;
      return a.idx - b.idx;
    });

    let sumH = 0;
    let sumA = 0;
    results.forEach((m) => {
      sumH += m.hVal;
      sumA += m.aVal;
    });

    return {
      results,
      leagueAvgH: sumH / results.length,
      leagueAvgA: sumA / results.length,
      definitionNote,
      dispersionCache: new Map(),
    };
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
        console.warn(`Optional fixtures unavailable for ${league.name}:`, err);
        return "";
      }),
    ]);

    const parsedRes = parseCSV(resultsText);
    const headersLower = parsedRes.headers.map((h) => h.toLowerCase());

    const colGw = findFirstColumnKey(headersLower, ["gw", "round", "matchday"]);
    const colDate = findFirstColumnKey(headersLower, ["date"]);
    const colHome = findFirstColumnKey(headersLower, ["home", "hometeam", "home_team"]);
    const colAway = findFirstColumnKey(headersLower, ["away", "awayteam", "away_team"]);

    if (!colHome || !colAway) {
      throw new Error("Unexpected CSV column format");
    }

    const teamSet = new Set();
    const rowMeta = parsedRes.records.map((rec) => {
      const home = rec[colHome];
      const away = rec[colAway];
      if (!home || !away) return null;
      teamSet.add(home);
      teamSet.add(away);
      const dateVal = colDate ? rec[colDate] : "";
      const gwVal = colGw ? rec[colGw] : "";
      const sortMeta = parseDateTimestamp(dateVal, gwVal);
      return { home, away, date: dateVal, gw: sortMeta.gw, ts: sortMeta.ts };
    });

    const marketData = {};
    const availableMarkets = [];
    STAT_MARKET_ORDER.forEach((mId) => {
      const built = buildMarketDataset(parsedRes.records, headersLower, mId, rowMeta);
      if (built) {
        marketData[mId] = built;
        availableMarkets.push(mId);
      }
    });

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
          fixtures.push({
            key: `${idx}|${home}|${away}`,
            gw: gwVal,
            date: dateVal,
            dateIso: normalizeDateIso(dateVal),
            time: timeVal,
            localLabel: formatLocalKickoff(dateVal, timeVal),
            home,
            away,
          });
        });
      }
    }

    const teams = Array.from(teamSet).sort((a, b) => a.localeCompare(b));
    const bundle = {
      league,
      marketData,
      availableMarkets,
      fixtures,
      teams,
    };

    state.cache.set(league.id, bundle);
    state.verifiedMarketsByLeague.set(league.id, availableMarkets);
    return bundle;
  }

  // -------------------------------------------------------
  // Statistical Engine (NB2 with clean Poisson α = 0 fallback)
  // -------------------------------------------------------
  function computeExpandingDispersion(results, estimateStyle) {
    const k = 5;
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

        const homeFor = (hTeam.hwSum + k * lgH) / (hTeam.hwN + k);
        const awayAgainst = (aTeam.acSum + k * lgH) / (aTeam.acN + k);
        const awayFor = (aTeam.awSum + k * lgA) / (aTeam.awN + k);
        const homeAgainst = (hTeam.hcSum + k * lgA) / (hTeam.hcN + k);

        let muH;
        let muA;
        if (estimateStyle === "adjusted") {
          muH = lgH > 0 ? (homeFor * awayAgainst) / lgH : (homeFor + awayAgainst) / 2;
          muA = lgA > 0 ? (awayFor * homeAgainst) / lgA : (awayFor + homeAgainst) / 2;
        } else {
          muH = (homeFor + awayAgainst) / 2;
          muA = (awayFor + homeAgainst) / 2;
        }
        const muT = muH + muA;

        const obsH = m.hVal;
        const obsA = m.aVal;
        const obsT = obsH + obsA;

        numT += (obsT - muT) * (obsT - muT) - muT;
        denT += muT * muT;
        numH += (obsH - muH) * (obsH - muH) - muH;
        denH += muH * muH;
        numA += (obsA - muA) * (obsA - muA) - muA;
        denA += muA * muA;
        nRes++;
      }

      priorCount++;
      priorSumH += m.hVal;
      priorSumA += m.aVal;

      hTeam.hwSum += m.hVal;
      hTeam.hwN += 1;
      hTeam.hcSum += m.aVal;
      hTeam.hcN += 1;

      aTeam.awSum += m.aVal;
      aTeam.awN += 1;
      aTeam.acSum += m.hVal;
      aTeam.acN += 1;
    }

    return {
      nRes,
      alphaT: denT > 0 ? Math.max(0, numT / denT) : 0,
      alphaH: denH > 0 ? Math.max(0, numH / denH) : 0,
      alphaA: denA > 0 ? Math.max(0, numA / denA) : 0,
    };
  }

  function getDispersionForMarket(mData, estimateStyle) {
    if (mData.dispersionCache.has(estimateStyle)) {
      return mData.dispersionCache.get(estimateStyle);
    }
    const diag = computeExpandingDispersion(mData.results, estimateStyle);
    mData.dispersionCache.set(estimateStyle, diag);
    return diag;
  }

  function computeTeamProfile(results, teamName, role, splitMode, windowSetting) {
    let matches = splitMode === "venue"
      ? results.filter((m) => (role === "home" ? m.home === teamName : m.away === teamName))
      : results.filter((m) => m.home === teamName || m.away === teamName);

    if (windowSetting === "10") matches = matches.slice(-10);
    else if (windowSetting === "5") matches = matches.slice(-5);

    let forSum = 0;
    let agSum = 0;
    let h1For = 0;
    let h1Ag = 0;
    let h2For = 0;
    let h2Ag = 0;
    let halfCount = 0;

    for (const m of matches) {
      const isHome = m.home === teamName;
      forSum += isHome ? m.hVal : m.aVal;
      agSum += isHome ? m.aVal : m.hVal;
      if (m.h1h !== null && m.a1h !== null && m.h2h !== null && m.a2h !== null) {
        h1For += isHome ? m.h1h : m.a1h;
        h1Ag += isHome ? m.a1h : m.h1h;
        h2For += isHome ? m.h2h : m.a2h;
        h2Ag += isHome ? m.a2h : m.h2h;
        halfCount++;
      }
    }

    const n = matches.length;
    return {
      n,
      forAvg: n > 0 ? forSum / n : null,
      agAvg: n > 0 ? agSum / n : null,
      halfCount,
      h1ForAvg: halfCount > 0 ? h1For / halfCount : null,
      h1AgAvg: halfCount > 0 ? h1Ag / halfCount : null,
      h2ForAvg: halfCount > 0 ? h2For / halfCount : null,
      h2AgAvg: halfCount > 0 ? h2Ag / halfCount : null,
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

  function calcExpectedPair(homeFor, homeAg, awayFor, awayAg, lgH, lgA, estimateStyle) {
    let muH;
    let muA;
    if (estimateStyle === "adjusted") {
      muH = lgH > 0 ? (homeFor * awayAg) / lgH : (homeFor + awayAg) / 2;
      muA = lgA > 0 ? (awayFor * homeAg) / lgA : (awayFor + homeAg) / 2;
    } else {
      muH = (homeFor + awayAg) / 2;
      muA = (awayFor + homeAg) / 2;
    }
    return {
      muH: Math.max(0, muH),
      muA: Math.max(0, muA),
      muT: Math.max(0, muH + muA),
    };
  }

  // Log-space NB2 PMF recurrence (collapses smoothly to Poisson when alpha === 0)
  function computeNB2PMF(mu, alpha, minMaxT) {
    if (mu <= 0) {
      const probs = new Array(minMaxT + 1).fill(0);
      probs[0] = 1;
      return { probs, maxT: minMaxT, variance: 0, sd: 0, sumP: 1, modelLabel: "Poisson (α = 0)" };
    }

    const a = alpha > 1e-6 ? alpha : 0;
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
    return {
      probs,
      maxT,
      variance,
      sd,
      sumP,
      modelLabel: a === 0 ? "Poisson fallback (α = 0)" : "NB2 (spread-aware)",
    };
  }

  function computeLineProbabilities(probs, line) {
    const floorLine = Math.floor(line);
    let pUnder = 0;
    for (let t = 0; t <= floorLine && t < probs.length; t++) {
      pUnder += probs[t];
    }
    pUnder = Math.max(0, Math.min(1, pUnder));
    return { pUnder, pOver: Math.max(0, Math.min(1, 1 - pUnder)) };
  }

  function deriveSampleBookieOdds(pOver, pUnder) {
    const vig = 1.055;
    const fmt = (p) => {
      if (p <= 0.015) return 50.0;
      if (p >= 0.985) return 1.01;
      return Number(Math.max(1.02, Math.min(50.0, 1 / (p * vig))).toFixed(2));
    };
    return { over: fmt(pOver), under: fmt(pUnder) };
  }

  function getOddsKey(forecast, scope) {
    return `${forecast.mode}|${forecast.statMarket}|${forecast.leagueId}|${forecast.homeName}|${forecast.awayName}|${scope}`;
  }

  function getOrInitMarketOdds(forecast, scope, pmfResult) {
    const key = getOddsKey(forecast, scope);
    const lines = STAT_MARKETS[forecast.statMarket].lines[scope];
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

  function buildTakeawaySentence(statMarket, muH, muA, muT, homeName, awayName) {
    const cfg = STAT_MARKETS[statMarket];
    const decimals = statMarket === "goals" || statMarket === "cards" ? 1 : 0;
    const rangeText = decimals === 1
      ? `around ${Math.max(0, muT - 0.5).toFixed(1)}–${(muT + 0.5).toFixed(1)}`
      : (() => {
          const low = Math.floor(muT);
          const high = Math.ceil(muT);
          return low === high ? `around ${low}` : `around ${low}–${high}`;
        })();

    let tempo = "a steady";
    if (muT >= cfg.tempoHigh) tempo = "a lively";
    else if (muT <= cfg.tempoLow) tempo = "a relatively quiet";

    const diff = muH - muA;
    let lean = `with both sides sharing the ${cfg.unit} count fairly evenly`;
    if (diff >= cfg.leanDiffStrong) lean = `with ${homeName} projected to generate most of the ${cfg.unit}`;
    else if (diff >= cfg.leanDiffMild) lean = `leaning slightly toward ${homeName}`;
    else if (diff <= -cfg.leanDiffStrong) lean = `with ${awayName} projected to generate most of the ${cfg.unit}`;
    else if (diff <= -cfg.leanDiffMild) lean = `leaning slightly toward ${awayName}`;

    return `Expect ${tempo} match ${rangeText} ${cfg.unit}, ${lean}.`;
  }

  // -------------------------------------------------------
  // League Filtering (Market-at-top rule)
  // -------------------------------------------------------
  function leagueSupportsMarket(league, marketId) {
    if (!league.enabled) return false;
    if (state.verifiedMarketsByLeague.has(league.id)) {
      return state.verifiedMarketsByLeague.get(league.id).includes(marketId);
    }
    if (Array.isArray(league.defaultMarkets)) {
      return league.defaultMarkets.includes(marketId);
    }
    return true;
  }

  function getCompatibleLeagues(marketId) {
    if (!state.config || !Array.isArray(state.config.leagues)) return [];
    return state.config.leagues.filter((l) => leagueSupportsMarket(l, marketId));
  }

  function populateLeagueDropdown() {
    if (!state.config) return;
    const allEnabled = state.config.leagues.filter((l) => l.enabled);
    const compatible = getCompatibleLeagues(state.activeStatMarket);
    const hiddenCount = allEnabled.length - compatible.length;

    els.leagueSelect.innerHTML = "";
    compatible.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.id;
      opt.textContent = l.name;
      els.leagueSelect.appendChild(opt);
    });

    if (hiddenCount > 0) {
      els.leagueFilterNote.hidden = false;
      els.leagueFilterNote.textContent = `${hiddenCount} league${hiddenCount === 1 ? "" : "s"} hidden (no ${STAT_MARKETS[state.activeStatMarket].label.toLowerCase()} data).`;
    } else {
      els.leagueFilterNote.hidden = true;
    }

    if (compatible.length > 0 && !compatible.some((l) => l.id === state.leagueId)) {
      state.leagueId = compatible[0].id;
    }
    if (state.leagueId) {
      els.leagueSelect.value = state.leagueId;
    }
  }

  // -------------------------------------------------------
  // Forecast Computation
  // -------------------------------------------------------
  function computeCurrentForecast() {
    const statMarket = state.activeStatMarket;
    const cfg = STAT_MARKETS[statMarket];
    const s = state.settings;
    const alphaOverrides = s.marketAlpha[statMarket] || { total: null, home: null, away: null };

    if (s.mode === "manual") {
      const m = s.manualByMarket[statMarket];
      const muPair = calcExpectedPair(
        m.homeWon,
        m.homeConc,
        m.awayWon,
        m.awayConc,
        m.lgHome,
        m.lgAway,
        s.estimateStyle
      );
      const seasonDefaults = {
        total: cfg.defaultAlpha,
        home: cfg.defaultAlpha,
        away: cfg.defaultAlpha,
      };
      const activeAlphas = {
        total: alphaOverrides.total !== null ? alphaOverrides.total : seasonDefaults.total,
        home: alphaOverrides.home !== null ? alphaOverrides.home : seasonDefaults.home,
        away: alphaOverrides.away !== null ? alphaOverrides.away : seasonDefaults.away,
      };

      return {
        mode: "manual",
        statMarket,
        leagueId: "manual",
        leagueName: "Custom Match",
        homeName: s.manualNames.homeName || "Home Side",
        awayName: s.manualNames.awayName || "Away Side",
        kickoffLabel: "",
        nH: null,
        nA: null,
        nRes: 0,
        completedMatchesCount: 0,
        leagueAvgH: m.lgHome,
        leagueAvgA: m.lgAway,
        definitionNote: statMarket === "cards" ? "Custom cards average" : "",
        muH: muPair.muH,
        muA: muPair.muA,
        muT: muPair.muT,
        seasonDefaults,
        activeAlphas,
        byHalf: null,
        contextBadges: [],
        weatherStatusText: statMarket === "corners" ? "Manual mode (no weather adj.)" : "Corners only",
        isEarlySample: false,
        availableMarkets: STAT_MARKET_ORDER.slice(),
      };
    }

    const bundle = state.cache.get(state.leagueId);
    if (!bundle) return null;
    const mData = bundle.marketData[statMarket];
    if (!mData || !state.homeTeam || !state.awayTeam) return null;

    const homeProfile = computeTeamProfile(mData.results, state.homeTeam, "home", s.split, s.window);
    const awayProfile = computeTeamProfile(mData.results, state.awayTeam, "away", s.split, s.window);

    const homeFor = homeProfile.forAvg !== null ? homeProfile.forAvg : mData.leagueAvgH;
    const homeAg = homeProfile.agAvg !== null ? homeProfile.agAvg : mData.leagueAvgA;
    const awayFor = awayProfile.forAvg !== null ? awayProfile.forAvg : mData.leagueAvgA;
    const awayAg = awayProfile.agAvg !== null ? awayProfile.agAvg : mData.leagueAvgH;

    const muPair = calcExpectedPair(
      homeFor,
      homeAg,
      awayFor,
      awayAg,
      mData.leagueAvgH,
      mData.leagueAvgA,
      s.estimateStyle
    );

    const disp = getDispersionForMarket(mData, s.estimateStyle);
    const seasonDefaults = {
      total: disp.alphaT,
      home: disp.alphaH,
      away: disp.alphaA,
    };
    const activeAlphas = {
      total: alphaOverrides.total !== null ? alphaOverrides.total : seasonDefaults.total,
      home: alphaOverrides.home !== null ? alphaOverrides.home : seasonDefaults.home,
      away: alphaOverrides.away !== null ? alphaOverrides.away : seasonDefaults.away,
    };

    let byHalf = null;
    if ((statMarket === "corners" || statMarket === "goals") && homeProfile.halfCount >= 1 && awayProfile.halfCount >= 1) {
      const lgHalf = computeLeagueHalfAverages(mData.results);
      if (lgHalf) {
        byHalf = {
          h1: calcExpectedPair(homeProfile.h1ForAvg, homeProfile.h1AgAvg, awayProfile.h1ForAvg, awayProfile.h1AgAvg, lgHalf.avg1hH, lgHalf.avg1hA, s.estimateStyle),
          h2: calcExpectedPair(homeProfile.h2ForAvg, homeProfile.h2AgAvg, awayProfile.h2ForAvg, awayProfile.h2AgAvg, lgHalf.avg2hH, lgHalf.avg2hA, s.estimateStyle),
        };
      }
    }

    let kickoffLabel = "";
    let fxDateIso = "";
    if (state.selectedFixtureKey) {
      const fx = bundle.fixtures.find((f) => f.key === state.selectedFixtureKey);
      if (fx && fx.home === state.homeTeam && fx.away === state.awayTeam) {
        kickoffLabel = fx.localLabel;
        fxDateIso = fx.dateIso;
      }
    }

    // Weather and match context apply strictly to Corners
    let multiplier = 1;
    let contextBadges = [];
    let weatherStatusText = "Corners only";
    if (cfg.weatherEligible) {
      const ctxInfo = getCornersContextInfo(fxDateIso, state.homeTeam, state.awayTeam, bundle.league);
      multiplier = ctxInfo.multiplier;
      contextBadges = ctxInfo.badges;
      weatherStatusText = ctxInfo.weatherStatusText;
    }

    return {
      mode: "live",
      statMarket,
      leagueId: bundle.league.id,
      leagueName: bundle.league.name,
      homeName: state.homeTeam,
      awayName: state.awayTeam,
      kickoffLabel,
      dateIso: fxDateIso,
      nH: homeProfile.n,
      nA: awayProfile.n,
      nRes: disp.nRes,
      completedMatchesCount: mData.results.length,
      leagueAvgH: mData.leagueAvgH,
      leagueAvgA: mData.leagueAvgA,
      definitionNote: mData.definitionNote,
      muH: muPair.muH * multiplier,
      muA: muPair.muA * multiplier,
      muT: muPair.muT * multiplier,
      seasonDefaults,
      activeAlphas,
      byHalf,
      contextBadges,
      weatherStatusText,
      isEarlySample: homeProfile.n < 5 || awayProfile.n < 5,
      availableMarkets: bundle.availableMarkets,
    };
  }

   function computeBestPlayablePick(forecast, scope = "total") {
    const cfg = STAT_MARKETS[forecast.statMarket];
    const mu = scope === "total" ? forecast.muT : scope === "home" ? forecast.muH : forecast.muA;
    const alpha = forecast.activeAlphas[scope];
    const pmf = computeNB2PMF(mu, alpha, cfg.minMaxT[scope]);
    const pool = scope === "total" ? cfg.playableTotal : cfg.lines[scope];

    const HIGH_COUNT_FULL_MATCH = new Set(["corners", "fouls", "shots"]);
    const labelLower = String(cfg.label || "").toLowerCase();
    const isHalfOrSot = /1st|half|\b1h\b|\bht\b|target|\bsot\b/.test(labelLower);
    const maxProb =
      scope === "total" &&
      HIGH_COUNT_FULL_MATCH.has(forecast.statMarket) &&
      !isHalfOrSot
        ? 0.8
        : 0.85;

    const buildCandidates = (lines) => {
      const out = [];
      (lines || []).forEach((line) => {
        const { pOver, pUnder } = computeLineProbabilities(pmf.probs, line);
        const marketName =
          scope === "total"
            ? cfg.label
            : `${scope === "home" ? forecast.homeName : forecast.awayName} ${cfg.label}`;
        out.push({
          label: `Over ${line} ${marketName}`,
          line,
          side: "Over",
          prob: pOver,
          fair: pOver > 0.001 ? 1 / pOver : null,
        });
        out.push({
          label: `Under ${line} ${marketName}`,
          line,
          side: "Under",
          prob: pUnder,
          fair: pUnder > 0.001 ? 1 / pUnder : null,
        });
      });
      return out.sort((a, b) => b.prob - a.prob);
    };

    const fallbackPool =
      scope === "total" && cfg.lines && Array.isArray(cfg.lines[scope])
        ? cfg.lines[scope]
        : pool;
    const poolCandidates = buildCandidates(pool);
    const allCandidates =
      fallbackPool === pool ? poolCandidates : buildCandidates(fallbackPool);

    const inBand = (list) => list.filter((c) => c.prob >= 0.7 && c.prob <= maxProb);
    const inLeanBand = (list) => list.filter((c) => c.prob >= 0.5 && c.prob <= maxProb);

    const top =
      inBand(poolCandidates)[0] ||
      inBand(allCandidates)[0] ||
      inLeanBand(poolCandidates)[0] ||
      inLeanBand(allCandidates)[0] ||
      poolCandidates[0] ||
      allCandidates[0] ||
      null;

    if (!top) return null;

    const isStrong = top.prob >= 0.7 && top.prob <= maxProb;
    return {
      ...top,
      isStrong,
            displayLine: isStrong ? top.label : `Best option: ${top.label}`,
      displayMeta: `${(top.prob * 100).toFixed(1)}% chance${top.fair ? ` · Fair ${top.fair.toFixed(2)}` : ""}`,
    };
  }

  function getActiveScopeMeta(forecast) {
    const scope = state.activeScope;
    const cfg = STAT_MARKETS[forecast.statMarket];
    const mu = scope === "total" ? forecast.muT : scope === "home" ? forecast.muH : forecast.muA;
    const alpha = forecast.activeAlphas[scope];
    const minMaxT = cfg.minMaxT[scope];
    const shortLabel = scope === "total" ? "Match Total" : scope === "home" ? forecast.homeName : forecast.awayName;
    const fullLabel = `${shortLabel} ${cfg.label}`;
    return { scope, cfg, mu, alpha, minMaxT, shortLabel, fullLabel };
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
      els.matchupSubline.textContent = "Loading current season match records…";
      els.heroTotalNumber.textContent = "—";
      els.splitHomeVal.textContent = "—";
      els.splitAwayVal.textContent = "—";
      els.takeawaySentence.textContent = "";
      els.contextBadgeRow.hidden = true;
      els.byHalfCard.hidden = true;
      els.quadrantPickCard.hidden = true;
      renderSavedUI();
      return;
    }

    renderHeroCard(forecast);
    renderMarketArea(forecast);
    renderLeagueDataPanel(forecast);
    renderTechnicalDiagnostics(forecast);
    renderSavedUI();
  }

  function renderHeroCard(forecast) {
    const cfg = STAT_MARKETS[forecast.statMarket];
    const defTag = forecast.definitionNote ? ` · ${forecast.definitionNote}` : "";
    els.heroLeagueKicker.textContent = forecast.mode === "manual"
      ? `MANUAL ${cfg.label.toUpperCase()} FORECAST`
      : `${forecast.leagueName.toUpperCase()} · ${cfg.label.toUpperCase()} OUTLOOK${defTag.toUpperCase()}`;
    els.heroModePill.hidden = forecast.mode !== "manual";

    els.matchupHeadline.textContent = `${forecast.homeName} vs. ${forecast.awayName}`;

    if (forecast.mode === "manual") {
      els.matchupSubline.textContent = `Custom team & league ${cfg.unit} averages`;
    } else {
      const isVenue = state.settings.split === "venue";
      const splitTxt = isVenue ? "home/away split" : "all games";
      const homeLbl = isVenue ? "home games" : "games";
      const awayLbl = isVenue ? "away games" : "games";
      const sampleTxt = `${forecast.homeName} (${forecast.nH} ${homeLbl}) · ${forecast.awayName} (${forecast.nA} ${awayLbl}) · ${splitTxt}`;
      els.matchupSubline.textContent = forecast.kickoffLabel ? `${forecast.kickoffLabel} · ${sampleTxt}` : sampleTxt;
    }

    if (forecast.contextBadges.length > 0) {
      els.contextBadgeRow.hidden = false;
      els.contextBadgeRow.innerHTML = forecast.contextBadges
        .map((b) => `<span class="context-badge ${b.cls}">${escapeHtml(b.text)}</span>`)
        .join("");
    } else {
      els.contextBadgeRow.hidden = true;
      els.contextBadgeRow.innerHTML = "";
    }

    els.earlySampleBanner.hidden = !forecast.isEarlySample;

    els.heroTotalNumber.textContent = forecast.muT.toFixed(1);
    els.heroTotalUnit.textContent = cfg.unit;
    els.splitHomeName.textContent = forecast.homeName;
    els.splitAwayName.textContent = forecast.awayName;
    els.splitHomeVal.textContent = forecast.muH.toFixed(1);
    els.splitAwayVal.textContent = forecast.muA.toFixed(1);

    const sum = forecast.muH + forecast.muA;
    const homePct = sum > 0 ? (forecast.muH / sum) * 100 : 50;
    els.splitBarHome.style.width = `${homePct.toFixed(1)}%`;
    els.splitBarAway.style.width = `${(100 - homePct).toFixed(1)}%`;

    els.takeawaySentence.textContent = buildTakeawaySentence(
      forecast.statMarket,
      forecast.muH,
      forecast.muA,
      forecast.muT,
      forecast.homeName,
      forecast.awayName
    );

    // Quadrant Pick + Save action always visible for valid forecast
    const pick = computeBestPlayablePick(forecast, state.activeScope);
    els.quadrantPickCard.hidden = false;
    if (pick) {
      els.quadrantPickLabel.textContent = state.activeScope === "total"
        ? `THE QUADRANT PICK · ${cfg.label.toUpperCase()}`
        : `TOP ${cfg.label.toUpperCase()} LEAN · ${state.activeScope === "home" ? forecast.homeName.toUpperCase() : forecast.awayName.toUpperCase()}`;
      els.quadrantPickLine.textContent = pick.displayLine;
      els.quadrantPickMeta.textContent = pick.displayMeta;
    } else {
      els.quadrantPickLine.textContent = "—";
      els.quadrantPickMeta.textContent = "";
    }

    const savedAlready = isCurrentMatchSaved(forecast);
    els.saveMatchBtn.classList.toggle("is-saved", savedAlready);
    els.saveMatchLabel.textContent = savedAlready ? "Saved" : "Save to Compare";

    if (forecast.byHalf) {
      els.byHalfCard.hidden = false;
      els.byHalfKicker.textContent = `BY HALF (${cfg.label.toUpperCase()})`;
      els.byHalfNote.textContent = `Expected 1st & 2nd half ${cfg.unit}`;
      els.half1hTotal.textContent = forecast.byHalf.h1.muT.toFixed(1);
      els.half1hSplit.textContent = `${forecast.homeName} ${forecast.byHalf.h1.muH.toFixed(1)} · ${forecast.awayName} ${forecast.byHalf.h1.muA.toFixed(1)}`;
      els.half2hTotal.textContent = forecast.byHalf.h2.muT.toFixed(1);
      els.half2hSplit.textContent = `${forecast.homeName} ${forecast.byHalf.h2.muH.toFixed(1)} · ${forecast.awayName} ${forecast.byHalf.h2.muA.toFixed(1)}`;
    } else {
      els.byHalfCard.hidden = true;
    }
  }

  function renderMarketArea(forecast) {
    const meta = getActiveScopeMeta(forecast);
    const pmfModel = computeNB2PMF(meta.mu, meta.alpha, meta.minMaxT);
    const pmfSimple = computeNB2PMF(meta.mu, 0, meta.minMaxT);

    // Update Scope Tabs
    els.tabTotal.textContent = "Match Total";
    els.tabHome.textContent = forecast.homeName || "Home";
    els.tabAway.textContent = forecast.awayName || "Away";
    [
      [els.tabTotal, "total"],
      [els.tabHome, "home"],
      [els.tabAway, "away"],
    ].forEach(([btn, sc]) => {
      const active = state.activeScope === sc;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    els.tableMarketTitle.textContent = `${meta.fullLabel} Lines`;
    els.chartMarketTitle.textContent = `${meta.fullLabel} (${meta.mu.toFixed(1)} projected)`;
    els.chartSummaryMeta.textContent = `${meta.mu.toFixed(1)} avg`;

    const clampedSlider = Math.min(0.3, Math.max(0, meta.alpha));
    els.unpredictabilitySlider.value = clampedSlider.toFixed(3);
    els.sliderMarketLabel.textContent = meta.fullLabel;

    const unpredLabel = meta.alpha < 1e-6 ? "Steady (Poisson)" : getUnpredictabilityLabel(meta.alpha);
    const isCustomAlpha = state.settings.marketAlpha[forecast.statMarket][meta.scope] !== null;
    els.unpredictabilityBadge.textContent = isCustomAlpha ? `${unpredLabel} (Custom)` : unpredLabel;
    els.tableUnpredictabilityNote.textContent = `Spread: ${unpredLabel}`;
    els.earlyLeagueUnpredictabilityNote.hidden = forecast.mode !== "live" || forecast.completedMatchesCount >= 30;

    // Ensure selected line exists in current market/scope
    const allLines = meta.cfg.lines[meta.scope];
    let activeLine = state.selectedLine[forecast.statMarket][meta.scope];
    if (!allLines.includes(activeLine)) {
      activeLine = meta.cfg.defaultLine[meta.scope];
      state.selectedLine[forecast.statMarket][meta.scope] = activeLine;
    }

    // Chart Line Pills
    els.linePills.innerHTML = "";
    allLines.forEach((line) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "line-pill" + (line === activeLine ? " is-active" : "");
      btn.textContent = String(line);
      btn.addEventListener("click", () => {
        state.selectedLine[forecast.statMarket][meta.scope] = line;
        renderMarketArea(forecast);
      });
      els.linePills.appendChild(btn);
    });

    els.legendLineUnder.textContent = String(activeLine);
    els.legendLineOver.textContent = String(activeLine);
    els.legendSimpleItem.hidden = !state.settings.showSimpleComparison;

    renderLinesTable(forecast, pmfModel, pmfSimple, activeLine, meta, allLines);
    renderChart(pmfModel, pmfSimple, activeLine, meta);
  }

  function evaluateOddsRow(prob, oddsStr, minEdgePct) {
    const trimmed = String(oddsStr || "").trim();
    if (trimmed === "") return { valid: false, isGood: false, badge: "—" };
    const odds = Number(trimmed);
    if (!Number.isFinite(odds) || odds <= 1.0) return { valid: false, isGood: false, badge: "—" };
    const edgePct = (prob * odds - 1) * 100;
    if (edgePct > minEdgePct && edgePct > 0) {
      return { valid: true, edgePct, isGood: true, badge: `+${edgePct.toFixed(1)}%` };
    }
    return { valid: true, edgePct, isGood: false, badge: "Pass" };
  }

  function getVisibleLines(allLines, mu, activeLine) {
    if (state.showAllLines || allLines.length <= 5) {
      return allLines;
    }
    // Keep 5 closest lines to projected mean (and always keep activeLine visible)
    const ranked = allLines
      .map((line) => ({ line, dist: Math.abs(line - mu) }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 5)
      .map((item) => item.line);
    if (!ranked.includes(activeLine)) {
      ranked.push(activeLine);
    }
    return allLines.filter((l) => ranked.includes(l));
  }

    let lastLinesTableArgs = null;

  function getDisplayLines(baseLines, marketId) {
    const mId = String(marketId || "").toLowerCase();
    const canStep = mId === "shots" || mId === "fouls";
    const stepWrap = document.getElementById("step-one-wrap");
    const stepToggle = document.getElementById("step-one-toggle");

    if (stepWrap) stepWrap.hidden = !canStep;

    if (stepToggle && !stepToggle.dataset.bound) {
      stepToggle.dataset.bound = "1";
      stepToggle.addEventListener("change", () => {
        if (lastLinesTableArgs) {
          renderLinesTable(...lastLinesTableArgs);
        }
      });
    }

    if (!canStep || !stepToggle || !stepToggle.checked || !baseLines || baseLines.length < 2) {
      return baseLines;
    }

    const first = Math.min(...baseLines.map(Number));
    const last = Math.max(...baseLines.map(Number));
    const out = [];
    for (let v = first; v <= last + 1e-9; v += 1) {
      out.push(Number(v.toFixed(1)));
    }
    return out;
  }

   function toggleCustomLinePick(forecast, meta, side, line, prob) {
    if (!forecast || !meta) return;

    const matchKey = buildSavedMatchKey(forecast);
    const id = buildCustomPickId(forecast, meta.scope, side, line);
    const existingIdx = state.savedMatches.findIndex((item) => item.id === id);

    if (existingIdx >= 0) {
      state.savedMatches.splice(existingIdx, 1);
      saveSavedMatches();
      renderAll();
      return;
    }

    const sideLabel = side === "over" ? "Over" : "Under";
    const pctText = `${(prob * 100).toFixed(1)}%`;
    const fairText = prob > 0.001 ? `Fair ${(1 / prob).toFixed(2)}` : "";
    const pickMeta = [`${pctText} chance`, fairText].filter(Boolean).join(" · ");

    const modelPick = computeBestPlayablePick(forecast, meta.scope);
    let modelLean = `Proj. ${meta.mu.toFixed(1)} ${meta.cfg.unit}`;
    if (modelPick && modelPick.displayLine) {
      const cleanModelLine = modelPick.displayLine.replace(/^Best option:\s*/i, "").trim();
      const escapedLine = String(line).replace(".", "\\.");
      const matchesModel = new RegExp(
        `^${sideLabel}\\s+${escapedLine}(?:\\s|$)`,
        "i"
      ).test(cleanModelLine);
      modelLean = matchesModel
        ? ""
        : `Model: ${cleanModelLine} · Proj. ${meta.mu.toFixed(1)}`;
    }

    const record = {
      id,
      matchKey,
      isCustomPick: true,
      side,
      line,
      statMarket: forecast.statMarket,
      statMarketLabel: meta.cfg.label,
      scope: meta.scope,
      scopeLabel: meta.shortLabel,
      leagueName: forecast.leagueName,
      homeName: forecast.homeName,
      awayName: forecast.awayName,
      kickoffLabel: forecast.kickoffLabel || "",
      expectedActive: Number(meta.mu.toFixed(1)),
      shortPick: `${sideLabel} ${line}`,
      pickText: `${sideLabel} ${line} ${meta.cfg.unit}`,
      pickMeta,
      modelLean,
      unpredictability:
        meta.alpha < 1e-6 ? "Steady (Poisson)" : getUnpredictabilityLabel(meta.alpha),
    };

    state.savedMatches.unshift(record);
    saveSavedMatches();
    renderAll();
  }

  function renderLinesTable(forecast, pmfModel, pmfSimple, activeLine, meta, allLines) {
    lastLinesTableArgs = [forecast, pmfModel, pmfSimple, activeLine, meta, allLines];

    const showFair = state.settings.showFairOdds;
    const showBookie = state.settings.showBookieOdds;
    const showSimple = state.settings.showSimpleComparison;

    els.linesTable.querySelectorAll(".col-fair").forEach((c) => { c.hidden = !showFair; });
    els.linesTable.querySelectorAll(".col-bookie").forEach((c) => { c.hidden = !showBookie; });
    els.linesTable.querySelectorAll(".col-simple").forEach((c) => { c.hidden = !showSimple; });

    const { key: oddsKey, merged: oddsMap } = getOrInitMarketOdds(forecast, meta.scope, pmfModel);
    const minEdge = state.settings.minEdgePct;
    const tableLines = getDisplayLines(allLines, forecast.statMarket);
    const visibleLines = getVisibleLines(tableLines, meta.mu, activeLine);

    let closestLine = null;
    let closestDist = Infinity;
    tableLines.forEach((l) => {
      const d = Math.abs(l - meta.mu);
      if (d < closestDist) {
        closestDist = d;
        closestLine = l;
      }
    });

    if (tableLines.length > 5) {
      els.toggleAllLinesBtn.hidden = false;
      els.toggleAllLinesBtn.textContent = state.showAllLines
        ? "Show closest 5 lines"
        : `Show all ${tableLines.length} lines`;
    } else {
      els.toggleAllLinesBtn.hidden = true;
    }

    els.linesTbody.innerHTML = "";

    visibleLines.forEach((line) => {
      const { pOver, pUnder } = computeLineProbabilities(pmfModel.probs, line);
      const { pOver: sOver } = computeLineProbabilities(pmfSimple.probs, line);

      const tr = document.createElement("tr");
      if (line === activeLine) tr.classList.add("is-line-selected");
      tr.style.setProperty("--over-pct", `${(pOver * 100).toFixed(1)}%`);

      // Line button + Closest badge
      const tdLine = document.createElement("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "row-line-btn";
      btn.textContent = String(line);
      btn.addEventListener("click", () => {
        state.selectedLine[forecast.statMarket][meta.scope] = line;
        renderMarketArea(forecast);
      });
      tdLine.appendChild(btn);
      if (line === closestLine) {
        const badge = document.createElement("span");
        badge.className = "closest-badge";
        badge.textContent = "Closest";
        tdLine.appendChild(badge);
      }
      tr.appendChild(tdLine);

      // Tappable Over % / Under % pick buttons
      const makeProbPickCell = (side, prob, tdClass) => {
        const td = document.createElement("td");
        td.className = tdClass;
        const sideLabel = side === "over" ? "Over" : "Under";
        const pctLabel = `${(prob * 100).toFixed(1)}%`;
        const isSaved = isCustomLineSaved(forecast, meta.scope, side, line);
        if (isSaved) td.classList.add("has-saved-pick");

        const pickBtn = document.createElement("button");
        pickBtn.type = "button";
        pickBtn.className = isSaved ? "prob-pick-btn is-pick-saved" : "prob-pick-btn";
        pickBtn.textContent = pctLabel;
        pickBtn.setAttribute("aria-pressed", String(isSaved));
        pickBtn.setAttribute(
          "aria-label",
          `${isSaved ? "Remove" : "Save"} ${meta.shortLabel} ${sideLabel} ${line} ${meta.cfg.unit} (${pctLabel})`
        );
        pickBtn.addEventListener("click", () => {
          toggleCustomLinePick(forecast, meta, side, line, prob);
          const nowSaved = isCustomLineSaved(forecast, meta.scope, side, line);
          td.classList.toggle("has-saved-pick", nowSaved);
          pickBtn.classList.toggle("is-pick-saved", nowSaved);
          pickBtn.setAttribute("aria-pressed", String(nowSaved));
          pickBtn.setAttribute(
            "aria-label",
            `${nowSaved ? "Remove" : "Save"} ${meta.shortLabel} ${sideLabel} ${line} ${meta.cfg.unit} (${pctLabel})`
          );
        });

        td.appendChild(pickBtn);
        return td;
      };

      // Over %
      tr.appendChild(makeProbPickCell("over", pOver, "prob-cell-over"));

      // Over Fair
      if (showFair) {
        const tdOFair = document.createElement("td");
        tdOFair.className = "fair-cell";
        tdOFair.textContent = pOver > 0.001 ? (1 / pOver).toFixed(2) : "—";
        tr.appendChild(tdOFair);
      }

      // Under %
      tr.appendChild(makeProbPickCell("under", pUnder, "prob-cell-under"));

      // Under Fair
      if (showFair) {
        const tdUFair = document.createElement("td");
        tdUFair.className = "fair-cell";
        tdUFair.textContent = pUnder > 0.001 ? (1 / pUnder).toFixed(2) : "—";
        tr.appendChild(tdUFair);
      }

      // vs Simple (Poisson baseline diff on Over side)
      if (showSimple) {
        const tdSimple = document.createElement("td");
        const diffPts = (pOver - sOver) * 100;
        const sign = diffPts >= 0 ? "+" : "";
        tdSimple.className = "fair-cell";
        tdSimple.textContent = `${sign}${diffPts.toFixed(1)} pts`;
        tr.appendChild(tdSimple);
      }

      // Bookie Odds & Edge (stacked O / U compact input pair)
      if (showBookie) {
        const tdBookie = document.createElement("td");
        const wrap = document.createElement("div");
        wrap.className = "bookie-pair-wrap";
        const userSetForKey = state.bookieOddsUser.get(oddsKey) || {};

        [
          { sideKey: "over", sideCode: "O", prob: pOver },
          { sideKey: "under", sideCode: "U", prob: pUnder },
        ].forEach(({ sideKey, sideCode, prob }) => {
          const row = document.createElement("div");
          row.className = "bookie-line-row";
          const lbl = document.createElement("span");
          lbl.className = "bookie-side-lbl";
          lbl.textContent = sideCode;

          const inp = document.createElement("input");
          inp.type = "number";
          inp.step = "0.01";
          inp.min = "1.01";
          inp.inputMode = "decimal";
          inp.className = "odds-input";
          inp.setAttribute("aria-label", `${meta.shortLabel} ${sideCode === "O" ? "Over" : "Under"} ${line} odds`);

          const savedVal = userSetForKey[line] && userSetForKey[line][sideKey];
          inp.value = savedVal !== undefined
            ? savedVal
            : (oddsMap[line] && oddsMap[line][sideKey] !== undefined ? oddsMap[line][sideKey] : "");

          const verdict = document.createElement("span");
          const paintVerdict = (val) => {
            const r = evaluateOddsRow(prob, val, minEdge);
            if (!r.valid) {
              verdict.className = "verdict-pass";
              verdict.textContent = "—";
            } else if (r.isGood) {
              verdict.className = "verdict-badge verdict-good";
              verdict.textContent = r.badge;
            } else {
              verdict.className = "verdict-pass";
              verdict.textContent = "Pass";
            }
          };
          paintVerdict(inp.value);

          inp.addEventListener("input", () => {
            const userSet = state.bookieOddsUser.get(oddsKey) || {};
            if (!userSet[line]) userSet[line] = {};
            userSet[line][sideKey] = inp.value;
            state.bookieOddsUser.set(oddsKey, userSet);
            paintVerdict(inp.value);
          });

          row.appendChild(lbl);
          row.appendChild(inp);
          row.appendChild(verdict);
          wrap.appendChild(row);
        });

        tdBookie.appendChild(wrap);
        tr.appendChild(tdBookie);
      }

      els.linesTbody.appendChild(tr);
    });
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

    const nBars = pmfModel.probs.length;
    let maxP = 0.05;
    for (let i = 0; i < nBars; i++) {
      if (pmfModel.probs[i] > maxP) maxP = pmfModel.probs[i];
      if (state.settings.showSimpleComparison && i < pmfSimple.probs.length && pmfSimple.probs[i] > maxP) {
        maxP = pmfSimple.probs[i];
      }
    }
    const yMax = Math.min(1, Math.ceil(maxP * 1.15 * 20) / 20);
    const svgNS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs) => {
      const node = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      return node;
    };

    for (let i = 0; i <= 4; i++) {
      const val = (yMax * i) / 4;
      const y = padT + plotH - (val / yMax) * plotH;
      svg.appendChild(el("line", {
        x1: padL,
        y1: y,
        x2: W - padR,
        y2: y,
        stroke: i === 0 ? "#171715" : "#E3DDD1",
        "stroke-width": i === 0 ? 1.2 : 1,
      }));
      const txt = el("text", {
        x: padL - 6,
        y: y + 4,
        "text-anchor": "end",
        "font-size": "11",
        fill: "#645F55",
      });
      txt.textContent = `${Math.round(val * 100)}%`;
      svg.appendChild(txt);
    }

    const barSlotW = plotW / nBars;
    const barW = Math.max(3, barSlotW * 0.72);
    const barGap = (barSlotW - barW) / 2;
    const floorLine = Math.floor(activeLine);
    const step = nBars > 36 ? 6 : nBars > 26 ? 5 : nBars > 16 ? 3 : 1;

    for (let t = 0; t < nBars; t++) {
      const p = pmfModel.probs[t];
      const barH = Math.max(0, (p / yMax) * plotH);
      const x = padL + t * barSlotW + barGap;
      const y = padT + plotH - barH;
      const isUnder = t <= floorLine;

      svg.appendChild(el("rect", {
        x: x.toFixed(2),
        y: y.toFixed(2),
        width: barW.toFixed(2),
        height: barH.toFixed(2),
        fill: isUnder ? "#B34735" : "#145B3E",
        "fill-opacity": isUnder ? "0.72" : "0.92",
      }));

      if (t % step === 0 || t === nBars - 1) {
        const xLbl = el("text", {
          x: (padL + (t + 0.5) * barSlotW).toFixed(2),
          y: H - 12,
          "text-anchor": "middle",
          "font-size": "11",
          fill: "#645F55",
        });
        xLbl.textContent = String(t);
        svg.appendChild(xLbl);
      }
    }

    if (state.settings.showSimpleComparison) {
      let pathD = "";
      for (let t = 0; t < nBars; t++) {
        const pS = t < pmfSimple.probs.length ? pmfSimple.probs[t] : 0;
        const cx = padL + (t + 0.5) * barSlotW;
        const cy = padT + plotH - (pS / yMax) * plotH;
        pathD += (t === 0 ? "M" : "L") + `${cx.toFixed(2)},${cy.toFixed(2)} `;
      }
      svg.appendChild(el("path", {
        d: pathD.trim(),
        fill: "none",
        stroke: "#645F55",
        "stroke-width": "1.6",
        "stroke-dasharray": "3 3",
      }));
    }

    if (activeLine >= 0 && activeLine <= nBars - 1) {
      const tx = padL + (activeLine + 0.5) * barSlotW;
      svg.appendChild(el("line", {
        x1: tx.toFixed(2),
        y1: padT - 4,
        x2: tx.toFixed(2),
        y2: padT + plotH,
        stroke: "#171715",
        "stroke-width": "1.6",
        "stroke-dasharray": "5 4",
      }));
      const bw = 64;
      const clampedX = Math.max(padL, Math.min(W - padR - bw, tx - bw / 2));
      svg.appendChild(el("rect", { x: clampedX.toFixed(2), y: 2, width: bw, height: 18, fill: "#171715", rx: 4 }));
      const badge = el("text", {
        x: (clampedX + bw / 2).toFixed(2),
        y: 14,
        "text-anchor": "middle",
        "font-size": "11",
        "font-weight": "700",
        fill: "#FFFFFF",
      });
      badge.textContent = `Line ${activeLine}`;
      svg.appendChild(badge);
    }

    const highlight = el("rect", {
      x: 0,
      y: padT,
      width: barSlotW.toFixed(2),
      height: plotH,
      fill: "#171715",
      "fill-opacity": "0.08",
      visibility: "hidden",
      "pointer-events": "none",
    });
    svg.appendChild(highlight);

    const showTip = (t) => {
      const p = pmfModel.probs[t];
      const isUnder = t <= floorLine;
      const sideLabel = isUnder ? `Under ${activeLine}` : `Over ${activeLine}`;
      const { pOver, pUnder } = computeLineProbabilities(pmfModel.probs, activeLine);
      const cumPct = ((isUnder ? pUnder : pOver) * 100).toFixed(1);

      let html = `<strong>${t} ${meta.cfg.unit}</strong><br>${sideLabel}: <strong>${cumPct}%</strong><br>Exact ${t}: ${(p * 100).toFixed(1)}%`;
      if (state.settings.showSimpleComparison) {
        const sProbs = computeLineProbabilities(pmfSimple.probs, activeLine);
        const sPct = ((isUnder ? sProbs.pUnder : sProbs.pOver) * 100).toFixed(1);
        html += `<br>Poisson ${sideLabel}: ${sPct}%`;
      }
      els.chartTooltip.innerHTML = html;
      els.chartTooltip.hidden = false;

      highlight.setAttribute("x", (padL + t * barSlotW).toFixed(2));
      highlight.setAttribute("visibility", "visible");

      const wrapW = els.chartWrapper.clientWidth || 320;
      const relX = ((t + 0.5) / nBars) * wrapW;
      const tipW = els.chartTooltip.offsetWidth || 150;
      els.chartTooltip.style.left = `${Math.max(6, Math.min(wrapW - tipW - 6, relX - tipW / 2))}px`;
    };

    for (let t = 0; t < nBars; t++) {
      const hit = el("rect", {
        x: (padL + t * barSlotW).toFixed(2),
        y: padT,
        width: barSlotW.toFixed(2),
        height: plotH,
        fill: "transparent",
        cursor: "pointer",
      });
      hit.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "touch") showTip(t);
      });
      hit.addEventListener("click", (e) => {
        e.stopPropagation();
        showTip(t);
      });
      svg.appendChild(hit);
    }

    svg.onpointerleave = (e) => {
      if (e.pointerType !== "touch") {
        els.chartTooltip.hidden = true;
        highlight.setAttribute("visibility", "hidden");
      }
    };
  }

  function renderLeagueDataPanel(forecast) {
    const meta = getActiveScopeMeta(forecast);
    const pmf = computeNB2PMF(meta.mu, meta.alpha, meta.minMaxT);

    els.leagueDataSummaryMeta.textContent = forecast.mode === "manual"
      ? "Manual mode"
      : `${forecast.completedMatchesCount} games`;
    els.ldMatches.textContent = forecast.mode === "manual" ? "Manual" : String(forecast.completedMatchesCount);
    els.ldAverages.textContent = `${forecast.leagueAvgH.toFixed(2)} / ${forecast.leagueAvgA.toFixed(2)}`;
    els.ldModelMode.textContent = pmf.modelLabel;
    els.ldWeatherStatus.textContent = forecast.weatherStatusText;

    els.ldMarketsBadges.innerHTML = STAT_MARKET_ORDER.map((mId) => {
      const supported = forecast.availableMarkets.includes(mId);
      return `<span class="market-check-pill${supported ? "" : " is-missing"}">${STAT_MARKETS[mId].label}</span>`;
    }).join("");
  }

  function renderTechnicalDiagnostics(forecast) {
    const meta = getActiveScopeMeta(forecast);
    const pmf = computeNB2PMF(meta.mu, meta.alpha, meta.minMaxT);
    const rText = meta.alpha < 1e-6 ? "∞" : (1 / meta.alpha).toFixed(2);
    const fanoT = 1 + forecast.activeAlphas.total * forecast.muT;
    const fanoH = 1 + forecast.activeAlphas.home * forecast.muH;
    const fanoA = 1 + forecast.activeAlphas.away * forecast.muA;

    els.techModelType.textContent = pmf.modelLabel;
    els.techNRes.textContent = forecast.mode === "live" ? String(forecast.nRes) : "Manual (N/A)";
    els.techAlphas.textContent = forecast.mode === "live"
      ? `${forecast.seasonDefaults.total.toFixed(4)} / ${forecast.seasonDefaults.home.toFixed(4)} / ${forecast.seasonDefaults.away.toFixed(4)}`
      : `Manual (${meta.cfg.defaultAlpha.toFixed(3)})`;
    els.techActiveAlpha.textContent = `α = ${meta.alpha.toFixed(4)} (r = ${rText})`;
    els.techFano.textContent = `${fanoT.toFixed(3)} / ${fanoH.toFixed(3)} / ${fanoA.toFixed(3)}`;
    els.techVarSd.textContent = `Var ${pmf.variance.toFixed(2)} · SD ${pmf.sd.toFixed(2)} · ΣP ${(pmf.sumP * 100).toFixed(2)}%`;
  }

  // -------------------------------------------------------
  // Saved Matchups Bubble (Draggable + Tap) & Bottom Sheet
  // -------------------------------------------------------
    function buildSavedMatchKey(forecast) {
    return `${forecast.leagueId}|${forecast.homeName}|${forecast.awayName}`;
  }

  function buildSavedRecordId(forecast, scope) {
    return `${buildSavedMatchKey(forecast)}|${forecast.statMarket}|${scope}`;
  }

  function buildCustomPickId(forecast, scope, side, line) {
    return `${buildSavedMatchKey(forecast)}|${forecast.statMarket}|${scope}|${side}|${line}`;
  }

  function isCustomLineSaved(forecast, scope, side, line) {
    if (!forecast) return false;
    const id = buildCustomPickId(forecast, scope, side, line);
    return state.savedMatches.some((item) => item.id === id);
  }

  function isCurrentMatchSaved(forecast) {
    if (!forecast) return false;
    const scope = state.activeScope;
    const id = buildSavedRecordId(forecast, scope);
    // Also check legacy Corners id format
    const legacyId = `${buildSavedMatchKey(forecast)}|${scope}`;
    return state.savedMatches.some(
      (item) =>
        item.id === id ||
        (forecast.statMarket === "corners" && item.id === legacyId)
    );
  }

  function toggleSaveCurrentMatch() {
    const forecast = state.lastForecast;
    if (!forecast) return;

    const scope = state.activeScope;
    const matchKey = buildSavedMatchKey(forecast);
    const id = buildSavedRecordId(forecast, scope);
    const legacyId = `${matchKey}|${scope}`;
    const existingIdx = state.savedMatches.findIndex(
      (item) =>
        item.id === id ||
        (forecast.statMarket === "corners" && item.id === legacyId)
    );

    if (existingIdx >= 0) {
      state.savedMatches.splice(existingIdx, 1);
      saveSavedMatches();
      renderAll();
      return;
    }

    const meta = getActiveScopeMeta(forecast);
    const pick = computeBestPlayablePick(forecast, scope);

    const record = {
      id,
      matchKey,
      isCustomPick: false,
      statMarket: forecast.statMarket,
      statMarketLabel: meta.cfg.label,
      scope,
      scopeLabel: meta.shortLabel,
      leagueName: forecast.leagueName,
      homeName: forecast.homeName,
      awayName: forecast.awayName,
      kickoffLabel: forecast.kickoffLabel || "",
      expectedActive: Number(meta.mu.toFixed(1)),
      pickText: pick ? pick.displayLine : `Projected ${meta.mu.toFixed(1)} ${meta.cfg.unit}`,
      pickMeta: pick ? pick.displayMeta : "",
      unpredictability: meta.alpha < 1e-6 ? "Steady (Poisson)" : getUnpredictabilityLabel(meta.alpha),
    };

    state.savedMatches.unshift(record);
    saveSavedMatches();
    renderAll();
  }


  function applyBubblePosition() {
    const b = els.savedBubble;
    if (!state.bubblePos || b.hidden) return;
    const rect = b.getBoundingClientRect();
    const bw = rect.width || 58;
    const bh = rect.height || 58;
    const maxL = Math.max(BUBBLE_MARGIN_PX, window.innerWidth - bw - BUBBLE_MARGIN_PX);
    const maxT = Math.max(BUBBLE_MARGIN_PX, window.innerHeight - bh - BUBBLE_MARGIN_PX);
    const left = Math.max(BUBBLE_MARGIN_PX, Math.min(maxL, state.bubblePos.left));
    const top = Math.max(BUBBLE_MARGIN_PX, Math.min(maxT, state.bubblePos.top));

    b.style.left = `${left}px`;
    b.style.top = `${top}px`;
    b.style.right = "auto";
    b.style.bottom = "auto";
  }

  function openSavedSheet() {
    els.savedSheetBackdrop.hidden = false;
    els.savedSheet.hidden = false;
    els.savedBubble.setAttribute("aria-expanded", "true");
    els.copyFeedback.hidden = true;
    renderSavedUI();
  }

  function closeSavedSheet() {
    els.savedSheetBackdrop.hidden = true;
    els.savedSheet.hidden = true;
    els.savedBubble.setAttribute("aria-expanded", "false");
    resetSheetClearConfirm();
  }

  function resetSheetClearConfirm() {
    clearTimeout(state.sheetClearConfirmTimer);
    state.sheetClearConfirmPending = false;
    els.sheetClearAllBtn.textContent = "Clear all";
    els.sheetClearAllBtn.classList.remove("is-confirming");
  }

        function getSlipId(items) {
    const signature = items
      .map((item) => {
        const league = String(item.leagueName || "").toLowerCase().trim();
        const home = String(item.homeName || "").toLowerCase().trim();
        const away = String(item.awayName || "").toLowerCase().trim();
        const market = item.scopeLabel
          ? `${item.statMarketLabel || ""}|${item.scopeLabel}`
          : item.statMarketLabel || "";
        const pick = item.shortPick || item.pickText || "";
        return `${league}|${home}|${away}::${market}::${pick}`;
      })
      .sort()
      .join("||");

    let hash = 5381;
    for (let i = 0; i < signature.length; i++) {
      hash = ((hash << 5) + hash + signature.charCodeAt(i)) >>> 0;
    }
    const code = hash.toString(36).toUpperCase().padStart(6, "0").slice(-6);
    return `QDR-${code}`;
  }

  function syncPrintSlipBtn(hasItems) {
    const btn = document.getElementById("print-slip-btn");
    if (!btn) return;
    btn.disabled = !hasItems;
    if (btn.dataset.printBound === "1") return;
    btn.dataset.printBound = "1";
    btn.addEventListener("click", () => {
      if (state.savedMatches.length === 0) return;
      const qrImg = document.getElementById("slip-qr-img");
      const openPrint = () => window.print();

      if (!qrImg || qrImg.complete) {
        openPrint();
        return;
      }

      let printed = false;
      const done = () => {
        if (printed) return;
        printed = true;
        openPrint();
      };
      qrImg.addEventListener("load", done, { once: true });
      qrImg.addEventListener("error", done, { once: true });
      setTimeout(done, 2500);
    });
  }

  function buildPrintSlip(_unusedGroups, totalPicks) {
    const slipEl = document.getElementById("print-slip");
    if (!slipEl) return;

    const saved = Array.isArray(state.savedMatches) ? state.savedMatches : [];
    if (!totalPicks || saved.length === 0) {
      slipEl.innerHTML = "";
      return;
    }

    const SLIP_SITE_URL = "https://thequadrant.pages.dev";
    const SLIP_QR_URL =
      "https://api.qrserver.com/v1/create-qr-code/?size=320x320&ecc=M&margin=0&data=" +
      encodeURIComponent(SLIP_SITE_URL);

    const normalize = (val) =>
      String(val || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

    const parseMeta = (meta) => {
      const str = String(meta || "");
      const chanceMatch = str.match(/(\d+(?:\.\d+)?)\s*%/);
      const oddsMatch = str.match(/Fair\s*[:\s]*(\d+(?:\.\d+)?)/i);
      return {
        chance: chanceMatch ? parseFloat(chanceMatch[1]) : null,
        fairOdds: oddsMatch ? parseFloat(oddsMatch[1]) : null,
      };
    };

    const plainLean = (raw) =>
      String(raw || "")
        .replace(/^\s*Model\s*:\s*/i, "Our forecast: ")
        .replace(/\bProj\.\s*/gi, "expected avg ")
        .replace(/\s*·\s*/g, " — ");

    // Always group by normalized league + home + away so different stats
    // (Corners, Shots, Goals, etc.) for the same match stay in ONE card.
    const groups = new Map();
    saved.forEach((item) => {
      const key = `${normalize(item.leagueName)}|${normalize(item.homeName)}|${normalize(item.awayName)}`;
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          homeName: item.homeName,
          awayName: item.awayName,
          leagueName: item.leagueName,
          kickoffLabel: item.kickoffLabel || "",
          items: [],
        });
      }
      const g = groups.get(key);
      if (!g.kickoffLabel && item.kickoffLabel) {
        g.kickoffLabel = item.kickoffLabel;
      }
      g.items.push(item);
    });

    const slipId = getSlipId(saved);
    const matchCount = groups.size;
    const allChances = [];
    const allOdds = [];
    const matchBestProbs = [];
    const matchRiskProbs = [];

    const printedAt = new Date().toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const cardsHtml = [];
    groups.forEach((group) => {
      const gChances = [];
      const gOdds = [];

      const rowsHtml = group.items
        .map((item) => {
          const parsed = parseMeta(item.pickMeta);
          if (parsed.chance !== null) {
            allChances.push(parsed.chance);
            gChances.push(parsed.chance);
          }
          if (parsed.fairOdds !== null) {
            allOdds.push(parsed.fairOdds);
            gOdds.push(parsed.fairOdds);
          }

          const marketBadge = item.scopeLabel
            ? `${item.statMarketLabel} · ${item.scopeLabel}`
            : item.statMarketLabel;
          const displayPick = item.shortPick || item.pickText;
          const chanceStr =
            parsed.chance !== null ? `${parsed.chance.toFixed(1)}%` : "—";
          const oddsStr =
            parsed.fairOdds !== null ? parsed.fairOdds.toFixed(2) : "—";
          const leanNote =
            item.isCustomPick && item.modelLean
              ? `<p class="slip-pick-note">${escapeHtml(plainLean(item.modelLean))}</p>`
              : "";

          return `
            <div class="slip-pick-row">
              <div class="slip-pick-main">
                <div class="slip-pick-headline">
                  <span class="slip-pick-text">${escapeHtml(displayPick)}</span>
                  <span class="slip-market-pill">${escapeHtml(marketBadge)}</span>
                </div>
                ${leanNote}
              </div>
              <div class="slip-num">${escapeHtml(chanceStr)}</div>
              <div class="slip-num">${escapeHtml(oddsStr)}</div>
              <div class="slip-check-cell">
                <span class="slip-check" aria-hidden="true"></span>
              </div>
            </div>
          `;
        })
        .join("");

      if (gChances.length > 0) {
        matchBestProbs.push(Math.max(...gChances) / 100);
        matchRiskProbs.push(Math.min(...gChances) / 100);
      }

      const kickoffLine = group.kickoffLabel
        ? `<p class="slip-match-kickoff">${escapeHtml(group.kickoffLabel)}</p>`
        : "";

      let subtotalHtml = "";
      if (group.items.length > 1) {
        const subAvg =
          gChances.length > 0
            ? `${(gChances.reduce((a, b) => a + b, 0) / gChances.length).toFixed(1)}%`
            : "—";
        const subOdds =
          gOdds.length > 0
            ? Math.min(...gOdds) === Math.max(...gOdds)
              ? Math.min(...gOdds).toFixed(2)
              : `${Math.min(...gOdds).toFixed(2)} – ${Math.max(...gOdds).toFixed(2)}`
            : "—";
        subtotalHtml = `
          <div class="slip-match-subtotal">
            <span>Subtotal: <strong>${group.items.length} picks</strong> in this match</span>
            <span>Avg chance <strong>${subAvg}</strong> · Fair odds <strong>${subOdds}</strong></span>
          </div>
        `;
      }

      cardsHtml.push(`
        <article class="slip-match-card">
          <div class="slip-match-head">
            <div class="slip-match-title-wrap">
              <h3 class="slip-match-title">${escapeHtml(group.homeName)} vs ${escapeHtml(group.awayName)}</h3>
              ${kickoffLine}
            </div>
            <span class="slip-league-pill">${escapeHtml(group.leagueName)}</span>
          </div>
          <div class="slip-picks">${rowsHtml}</div>
          ${subtotalHtml}
        </article>
      `);
    });

    const avgChanceStr =
      allChances.length > 0
        ? `${(allChances.reduce((a, b) => a + b, 0) / allChances.length).toFixed(1)}%`
        : "—";

    const oddsRangeStr =
      allOdds.length > 0
        ? Math.min(...allOdds) === Math.max(...allOdds)
          ? Math.min(...allOdds).toFixed(2)
          : `${Math.min(...allOdds).toFixed(2)} – ${Math.max(...allOdds).toFixed(2)}`
        : "—";

    // Plain-English multiples guide using ONLY 1 pick per match
    let multiplesText = "";
    if (matchBestProbs.length >= 2) {
      const highProb = matchBestProbs.reduce((acc, p) => acc * p, 1);
      const lowProb = matchRiskProbs.reduce((acc, p) => acc * p, 1);
      const minComboOdds = 1 / highProb;
      const maxComboOdds = 1 / lowProb;
      const isSingleRange = Math.abs(highProb - lowProb) < 0.002;

      multiplesText = isSingleRange
        ? `<strong>Multiples guide (${matchBestProbs.length}-match combo, 1 pick per match):</strong> Estimated chance <strong>${(highProb * 100).toFixed(1)}%</strong> · Fair odds <strong>~${minComboOdds.toFixed(2)}</strong>. Same-match picks stay grouped and aren't multiplied together, since one result can affect the other.`
        : `<strong>Multiples guide (${matchBestProbs.length}-match combo, 1 pick per match):</strong> Estimated chance <strong>${(lowProb * 100).toFixed(1)}% – ${(highProb * 100).toFixed(1)}%</strong> · Fair odds <strong>~${minComboOdds.toFixed(2)} – ${maxComboOdds.toFixed(2)}</strong>. Same-match picks stay grouped and aren't multiplied together, since one result can affect the other.`;
    } else {
      multiplesText =
        `<strong>Multiples guide:</strong> All picks here are from 1 match. Use each pick's fair odds on its own — picks from the same game aren't multiplied together.`;
    }

    slipEl.innerHTML = `
      <div class="slip-header">
        <div>
          <div class="slip-wordmark">
            The&nbsp;<svg class="slip-brand-q" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <line x1="50" y1="6" x2="50" y2="94" stroke="currentColor" stroke-width="3.2" />
              <line x1="6" y1="50" x2="94" y2="50" stroke="currentColor" stroke-width="3.2" />
              <path d="M 50 18 A 32 32 0 1 1 18 50" stroke="currentColor" stroke-width="8.4" stroke-linecap="butt" />
              <path d="M 34 50 A 16 16 0 0 1 66 50" stroke="currentColor" stroke-width="3.2" />
              <path d="M 50 66 A 16 16 0 0 0 61.31 61.31" stroke="currentColor" stroke-width="3.2" />
              <circle cx="50" cy="50" r="5.5" fill="currentColor" />
              <polygon points="52.69,47.31 47.31,52.69 80.62,86 91.38,86" fill="currentColor" />
            </svg>uadrant
          </div>
          <p class="slip-kicker">Saved Picks Slip · Printable Ticket</p>
        </div>
        <div class="slip-id-box">
          <p class="slip-id-value">SLIP ID: #${escapeHtml(slipId)}</p>
          <p class="slip-date">${escapeHtml(printedAt)}</p>
          <p class="slip-site">thequadrant.pages.dev</p>
        </div>
      </div>

      <div class="slip-content">
        <div class="slip-summary">
          <div class="slip-summary-cell">
            <span class="slip-stat-label">Total Picks</span>
            <span class="slip-stat-val">${matchCount} ${matchCount === 1 ? "Match" : "Matches"} · ${saved.length} ${saved.length === 1 ? "Pick" : "Picks"}</span>
          </div>
          <div class="slip-summary-cell">
            <span class="slip-stat-label">Average Chance</span>
            <span class="slip-stat-val">${avgChanceStr}</span>
          </div>
          <div class="slip-summary-cell">
            <span class="slip-stat-label">Fair Odds Range</span>
            <span class="slip-stat-val">${oddsRangeStr}</span>
          </div>
        </div>

        <div class="slip-grid-head">
          <span>Selection / Market</span>
          <span class="slip-col-center">Chance</span>
          <span class="slip-col-center">Fair Odds</span>
          <span class="slip-col-right">Mark [ ]</span>
        </div>

        <div class="slip-body">${cardsHtml.join("")}</div>

        <div class="slip-totals-box">
          <div class="slip-totals-top">
            <div class="slip-totals-left">
              <p class="slip-totals-title">Slip Totals &amp; Multiples Guide</p>
              <div class="slip-totals-grid">
                <div>Total Picks: <strong>${saved.length}</strong> (${matchCount} ${matchCount === 1 ? "match" : "matches"})</div>
                <div>Fair Odds Range: <strong>${oddsRangeStr}</strong></div>
                <div>Average Chance: <strong>${avgChanceStr}</strong></div>
                <div>Saved: <strong>${escapeHtml(printedAt)}</strong></div>
              </div>
            </div>
            <div class="slip-qr-wrap">
              <div class="slip-qr-frame">
                <img id="slip-qr-img" class="slip-qr-img" src="${SLIP_QR_URL}" alt="QR code for thequadrant.pages.dev" width="64" height="64" loading="eager" />
              </div>
              <span class="slip-qr-label">Scan to open</span>
            </div>
          </div>
          <p class="slip-multiples-note">${multiplesText}</p>
        </div>
      </div>
    `;

    const qrImg = document.getElementById("slip-qr-img");
    if (qrImg) {
      qrImg.addEventListener(
        "error",
        () => {
          const wrap = qrImg.closest(".slip-qr-wrap");
          if (wrap) wrap.style.display = "none";
        },
        { once: true }
      );
    }
  }


  function renderSavedUI() {
    const count = state.savedMatches.length;
    els.savedBubbleBadge.textContent = String(count);

    if (count === 0) {
      els.savedSheetCount.textContent = "0 saved";
      els.savedBubble.hidden = true;
      els.savedSheetList.innerHTML = "";
      els.savedSheetEmpty.hidden = false;
      els.copyShortlistBtn.disabled = true;
      els.sheetClearAllBtn.disabled = true;
      syncPrintSlipBtn(false);
      buildPrintSlip(null, 0);
      return;
    }

        const getGroupKey = (item) =>
      `${String(item.leagueName || "").toLowerCase().trim()}|${String(item.homeName || "").toLowerCase().trim()}|${String(item.awayName || "").toLowerCase().trim()}`;


    const groups = new Map();
    state.savedMatches.forEach((item) => {
      const key = getGroupKey(item);
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          homeName: item.homeName,
          awayName: item.awayName,
          leagueName: item.leagueName,
          kickoffLabel: item.kickoffLabel || "",
          items: [],
        });
      }
      const group = groups.get(key);
      if (!group.kickoffLabel && item.kickoffLabel) {
        group.kickoffLabel = item.kickoffLabel;
      }
      group.items.push(item);
    });

    const gameCount = groups.size;
    els.savedSheetCount.textContent = `${gameCount} ${gameCount === 1 ? "game" : "games"} · ${count} ${count === 1 ? "pick" : "picks"}`;

    els.savedBubble.hidden = false;
    if (state.bubblePos) {
      requestAnimationFrame(applyBubblePosition);
    }

    els.savedSheetEmpty.hidden = true;
    els.copyShortlistBtn.disabled = false;
    els.sheetClearAllBtn.disabled = false;
    syncPrintSlipBtn(true);
    els.savedSheetList.innerHTML = "";

    groups.forEach((group) => {
      const card = document.createElement("article");
      card.className = "saved-sheet-card saved-group-card";

      const header = document.createElement("div");
      header.className = "saved-group-header";

      const headerMain = document.createElement("div");
      headerMain.className = "saved-group-header-main";
      const kickoffPart = group.kickoffLabel ? ` · ${escapeHtml(group.kickoffLabel)}` : "";
      const pickCountBadge =
        group.items.length > 1
          ? `<span class="saved-group-count">${group.items.length} picks</span>`
          : "";
      headerMain.innerHTML = `
        <div class="saved-sheet-tags">
          <span class="saved-league-txt">${escapeHtml(group.leagueName)}${kickoffPart}</span>
          ${pickCountBadge}
        </div>
        <h3 class="saved-sheet-title">${escapeHtml(group.homeName)} vs. ${escapeHtml(group.awayName)}</h3>
      `;
      header.appendChild(headerMain);

      if (group.items.length > 1) {
        const clearMatchBtn = document.createElement("button");
        clearMatchBtn.type = "button";
        clearMatchBtn.className = "sheet-clear-match-btn";
        clearMatchBtn.textContent = "Clear";
        clearMatchBtn.setAttribute(
          "aria-label",
          `Clear all picks for ${group.homeName} vs ${group.awayName}`
        );
        clearMatchBtn.addEventListener("click", () => {
          state.savedMatches = state.savedMatches.filter(
            (m) => getGroupKey(m) !== group.key
          );
          saveSavedMatches();
          if (state.savedMatches.length === 0) closeSavedSheet();
          renderAll();
        });
        header.appendChild(clearMatchBtn);
      }

      card.appendChild(header);

      const picksWrap = document.createElement("div");
      picksWrap.className = "saved-pick-list";

      group.items.forEach((item) => {
        const row = document.createElement("div");
        row.className = "saved-pick-row";

        const marketBadge = item.scopeLabel
          ? `${item.statMarketLabel} · ${item.scopeLabel}`
          : item.statMarketLabel;
        const displayPick = item.shortPick || item.pickText;
        const metaLine = item.pickMeta
          ? `<div class="saved-sheet-meta">${escapeHtml(item.pickMeta)}</div>`
          : "";
        // Delete or comment out this line later if you prefer the sheet without it:
        const modelLeanLine =
          item.isCustomPick && item.modelLean
            ? `<div class="saved-model-lean">${escapeHtml(item.modelLean)}</div>`
            : "";

        const pickMain = document.createElement("div");
        pickMain.className = "saved-pick-main";
        pickMain.innerHTML = `
          <div class="saved-pick-headline">
            <span class="saved-market-badge">${escapeHtml(marketBadge)}</span>
            <span class="saved-sheet-pick">${escapeHtml(displayPick)}</span>
          </div>
          ${metaLine}
          ${modelLeanLine}
        `;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "sheet-remove-btn sheet-pick-remove-btn";
        removeBtn.setAttribute(
          "aria-label",
          `Remove ${marketBadge} ${displayPick} for ${group.homeName} vs ${group.awayName}`
        );
        removeBtn.innerHTML = "&times;";
        removeBtn.addEventListener("click", () => {
          state.savedMatches = state.savedMatches.filter((m) => m.id !== item.id);
          saveSavedMatches();
          if (state.savedMatches.length === 0) closeSavedSheet();
          renderAll();
        });

        row.appendChild(pickMain);
        row.appendChild(removeBtn);
        picksWrap.appendChild(row);
      });

      card.appendChild(picksWrap);
      els.savedSheetList.appendChild(card);
    });

    buildPrintSlip(groups, count);
  }

  
  function setupDraggableBubble() {
  const bubble = els.savedBubble;
  if (!bubble) return;

  let dragging = false;
  let moved = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let originLeft = 0;
  let originTop = 0;
  let snapTimer = null;

  const snapToClosestEdge = (animate = true) => {
    const rect = bubble.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const minL = BUBBLE_MARGIN_PX;
    const minT = BUBBLE_MARGIN_PX;
    const maxL = Math.max(minL, window.innerWidth - rect.width - BUBBLE_MARGIN_PX);
    const maxT = Math.max(minT, window.innerHeight - rect.height - BUBBLE_MARGIN_PX);

    const curL = Math.max(minL, Math.min(maxL, rect.left));
    const curT = Math.max(minT, Math.min(maxT, rect.top));

    const candidates = [
      { d: curL - minL, left: minL, top: curT },
      { d: maxL - curL, left: maxL, top: curT },
      { d: curT - minT, left: curL, top: minT },
      { d: maxT - curT, left: curL, top: maxT },
    ];
    candidates.sort((a, b) => a.d - b.d);

    const left = Math.round(candidates[0].left);
    const top = Math.round(candidates[0].top);

    if (animate) {
      bubble.classList.add("is-snapping");
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => bubble.classList.remove("is-snapping"), 260);
    } else {
      bubble.classList.remove("is-snapping");
    }

    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
    bubble.style.right = "auto";
    bubble.style.bottom = "auto";

    return { left, top };
  };

  bubble.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    clearTimeout(snapTimer);
    bubble.classList.remove("is-snapping");
    dragging = true;
    moved = false;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    const rect = bubble.getBoundingClientRect();
    originLeft = rect.left;
    originTop = rect.top;
  });

  bubble.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;

    if (!moved) {
      moved = true;
      bubble.classList.add("is-dragging");
      try {
        bubble.setPointerCapture(pointerId);
      } catch {}
    }

    const rect = bubble.getBoundingClientRect();
    const maxL = Math.max(BUBBLE_MARGIN_PX, window.innerWidth - rect.width - BUBBLE_MARGIN_PX);
    const maxT = Math.max(BUBBLE_MARGIN_PX, window.innerHeight - rect.height - BUBBLE_MARGIN_PX);
    const left = Math.max(BUBBLE_MARGIN_PX, Math.min(maxL, originLeft + dx));
    const top = Math.max(BUBBLE_MARGIN_PX, Math.min(maxT, originTop + dy));

    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
    bubble.style.right = "auto";
    bubble.style.bottom = "auto";
  });

  const endDrag = (e) => {
    if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return;
    dragging = false;
    bubble.classList.remove("is-dragging");
    try {
      if (pointerId !== null) bubble.releasePointerCapture(pointerId);
    } catch {}
    pointerId = null;

    if (moved) {
      const snapped = snapToClosestEdge(true);
      if (snapped) saveBubblePos(snapped);
    } else if (e.type !== "pointercancel") {
      openSavedSheet();
    }
  };

  bubble.addEventListener("pointerup", endDrag);
  bubble.addEventListener("pointercancel", endDrag);

  // Support keyboard activation (Enter / Space)
  bubble.addEventListener("click", (e) => {
    if (e.detail === 0) openSavedSheet();
  });

  window.addEventListener("resize", () => {
    if (state.bubblePos && !bubble.hidden) {
      applyBubblePosition();
      snapToClosestEdge(false);
    }
  });
}


  async function copyShortlistToClipboard() {
    if (state.savedMatches.length === 0) return;
        const groups = new Map();
    state.savedMatches.forEach((item) => {
      const key =
        item.matchKey ||
        `${item.leagueName}|${item.homeName}|${item.awayName}`;
      if (!groups.has(key)) {
        groups.set(key, {
          homeName: item.homeName,
          awayName: item.awayName,
          leagueName: item.leagueName,
          items: [],
        });
      }
      groups.get(key).items.push(item);
    });

    const lines = ["The Quadrant Shortlist", ""];
    let idx = 1;
    groups.forEach((group) => {
      if (idx > 1) lines.push("");
      lines.push(
        `${idx}. ${group.homeName} vs. ${group.awayName} (${group.leagueName})`
      );
      group.items.forEach((item) => {
        const market = item.scopeLabel
          ? `${item.statMarketLabel} (${item.scopeLabel})`
          : item.statMarketLabel;
        lines.push(
          `   - ${market}: ${item.pickText}${item.pickMeta ? ` · ${item.pickMeta}` : ""}`
        );
      });
      idx += 1;
    });

    const text = lines.join("\n");

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {}

    if (!copied) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand("copy");
      } catch {}
      document.body.removeChild(ta);
    }

    els.copyFeedback.textContent = copied ? "Shortlist copied to clipboard." : "Could not copy automatically.";
    els.copyFeedback.hidden = false;
    clearTimeout(state.copyFeedbackTimer);
    state.copyFeedbackTimer = setTimeout(() => {
      els.copyFeedback.hidden = true;
    }, 2800);
  }

  // -------------------------------------------------------
  // UI Sync & Selector Population
  // -------------------------------------------------------
  function syncControlUI() {
    const s = state.settings;
    const mCfg = STAT_MARKETS[state.activeStatMarket];
    const mVals = s.manualByMarket[state.activeStatMarket];
    const isManual = s.mode === "manual";

    // Top stat market pills
    els.statMarketPills.querySelectorAll(".stat-pill").forEach((btn) => {
      const active = btn.dataset.statMarket === state.activeStatMarket;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    els.modeLiveBtn.classList.toggle("is-active", !isManual);
    els.modeManualBtn.classList.toggle("is-active", isManual);
    els.manualInputsPanel.hidden = !isManual;
    els.liveControlsGroup.hidden = isManual;
    els.drawerSummaryMeta.textContent = isManual ? "Manual Mode" : "Live Data";

    els.splitVenueBtn.classList.toggle("is-active", s.split === "venue");
    els.splitAllBtn.classList.toggle("is-active", s.split === "all");
    els.windowAllBtn.classList.toggle("is-active", s.window === "all");
    els.window10Btn.classList.toggle("is-active", s.window === "10");
    els.window5Btn.classList.toggle("is-active", s.window === "5");
    els.estAdjustedBtn.classList.toggle("is-active", s.estimateStyle === "adjusted");
    els.estSimpleBtn.classList.toggle("is-active", s.estimateStyle === "simple");

    els.minEdgeInput.value = String(s.minEdgePct);
    els.fairOddsToggle.checked = s.showFairOdds;
    els.bookieModeToggle.checked = s.showBookieOdds;
    els.simpleComparisonToggle.checked = s.showSimpleComparison;

    els.manualModeHelp.textContent = `Enter your own team and league ${mCfg.unit} averages for cup ties or unlisted competitions.`;
    els.labelManualHomeWon.textContent = mCfg.manualLabels.homeWon;
    els.labelManualHomeConc.textContent = mCfg.manualLabels.homeConc;
    els.labelManualAwayWon.textContent = mCfg.manualLabels.awayWon;
    els.labelManualAwayConc.textContent = mCfg.manualLabels.awayConc;
    els.labelManualLgHome.textContent = mCfg.manualLabels.lgHome;
    els.labelManualLgAway.textContent = mCfg.manualLabels.lgAway;

    els.manualHomeName.value = s.manualNames.homeName;
    els.manualAwayName.value = s.manualNames.awayName;
    els.manualHomeWon.value = String(mVals.homeWon);
    els.manualHomeConc.value = String(mVals.homeConc);
    els.manualAwayWon.value = String(mVals.awayWon);
    els.manualAwayConc.value = String(mVals.awayConc);
    els.manualLgHome.value = String(mVals.lgHome);
    els.manualLgAway.value = String(mVals.lgAway);

    els.leagueSelect.disabled = isManual;
    els.fixtureSelect.disabled = isManual;
    els.homeSelect.disabled = isManual;
    els.awaySelect.disabled = isManual;
    els.customMatchupToggle.disabled = isManual;
  }

  function populateTeamsAndFixtures(bundle, preserveSelection = false) {
    const now = Date.now();
    const upcoming = bundle.fixtures.filter((fx) => {
      if (!fx.dateIso) return true;
      const tClean = (fx.time || "").trim();
      let dtMs;
      if (tClean && /^\d{1,2}:\d{2}(:\d{2})?$/.test(tClean)) {
        const parts = tClean.split(":");
        const hh = parts[0].padStart(2, "0");
        const mm = parts[1].padStart(2, "0");
        const ss = parts[2] ? parts[2].padStart(2, "0") : "00";
        dtMs = Date.parse(`${fx.dateIso}T${hh}:${mm}:${ss}+01:00`);
      } else {
        dtMs = Date.parse(`${fx.dateIso}T23:59:59+01:00`);
      }
      if (!Number.isFinite(dtMs)) return true;
      return dtMs >= now - 2 * 60 * 60 * 1000;
    });

    els.fixtureSelect.innerHTML = "";
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = upcoming.length > 0 ? "Pick an upcoming fixture…" : "No upcoming fixtures";
    els.fixtureSelect.appendChild(defOpt);

    upcoming.forEach((fx) => {
      const opt = document.createElement("option");
      opt.value = fx.key;
      opt.textContent = fx.localLabel
        ? `${fx.home} vs ${fx.away} (${fx.localLabel})`
        : `${fx.home} vs ${fx.away}`;
      els.fixtureSelect.appendChild(opt);
    });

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

    const stillValid = preserveSelection &&
      bundle.teams.includes(state.homeTeam) &&
      bundle.teams.includes(state.awayTeam) &&
      state.homeTeam !== state.awayTeam;

    if (stillValid) {
      els.fixtureSelect.value = upcoming.some((u) => u.key === state.selectedFixtureKey) ? state.selectedFixtureKey : "";
    } else if (upcoming.length > 0) {
      state.selectedFixtureKey = upcoming[0].key;
      state.homeTeam = upcoming[0].home;
      state.awayTeam = upcoming[0].away;
      els.fixtureSelect.value = upcoming[0].key;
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

  async function selectLeague(leagueId, preserveTeams = false) {
    state.leagueId = leagueId;
    const league = state.config.leagues.find((l) => l.id === leagueId);
    if (!league) return;

    state.isLoading = true;
    setStatus("Loading league matches…", false, false);

    try {
      const bundle = await loadLeagueData(league);
      populateLeagueDropdown();

      // Verify live CSV actually supports the selected market
      if (!bundle.availableMarkets.includes(state.activeStatMarket)) {
        const compatible = getCompatibleLeagues(state.activeStatMarket);
        if (compatible.length > 0) {
          setStatus(`${STAT_MARKETS[state.activeStatMarket].label} unavailable in ${league.name} — switched to ${compatible[0].name}.`, false, false);
          state.isLoading = false;
          await selectLeague(compatible[0].id, false);
          return;
        }
        setStatus(`No loaded league currently has ${STAT_MARKETS[state.activeStatMarket].label} data.`, true, false);
        return;
      }

      setStatus("");
      populateTeamsAndFixtures(bundle, preserveTeams);
      renderAll();
    } catch (err) {
      console.error(`Failed loading ${league.name}:`, err);
      setStatus("Couldn't load league matches right now. Please try again.", true, true);
    } finally {
      state.isLoading = false;
    }
  }

  // -------------------------------------------------------
  // Event Wiring
  // -------------------------------------------------------
  function setupEventListeners() {
    // Market-at-top pills
    els.statMarketPills.querySelectorAll(".stat-pill").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nextMarket = btn.dataset.statMarket;
        if (!STAT_MARKETS[nextMarket] || nextMarket === state.activeStatMarket) return;
        state.activeStatMarket = nextMarket;
        state.showAllLines = false;

        if (state.settings.mode === "manual") {
          renderAll();
          return;
        }

        const prevLeagueId = state.leagueId;
        populateLeagueDropdown();
        if (state.leagueId !== prevLeagueId) {
          await selectLeague(state.leagueId, false);
        } else {
          const bundle = state.cache.get(state.leagueId);
          if (bundle && !bundle.availableMarkets.includes(nextMarket)) {
            await selectLeague(state.leagueId, false);
          } else {
            renderAll();
          }
        }
      });
    });

    els.leagueSelect.addEventListener("change", () => {
      selectLeague(els.leagueSelect.value, false);
    });

    els.retryBtn.addEventListener("click", () => {
      state.cache.delete(state.leagueId);
      selectLeague(state.leagueId, false);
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

    els.customMatchupToggle.addEventListener("click", () => {
      const isHidden = els.customMatchupPanel.hidden;
      els.customMatchupPanel.hidden = !isHidden;
      els.customMatchupToggle.setAttribute("aria-expanded", isHidden ? "true" : "false");
      els.customMatchupToggle.textContent = isHidden ? "− Hide custom matchup" : "+ Custom matchup";
    });

    els.homeSelect.addEventListener("change", () => {
      state.homeTeam = els.homeSelect.value;
      if (state.homeTeam === state.awayTeam) {
        const bundle = state.cache.get(state.leagueId);
        const alt = bundle?.teams.find((t) => t !== state.homeTeam);
        if (alt) {
          state.awayTeam = alt;
          els.awaySelect.value = alt;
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
        const alt = bundle?.teams.find((t) => t !== state.awayTeam);
        if (alt) {
          state.homeTeam = alt;
          els.homeSelect.value = alt;
        }
      }
      state.selectedFixtureKey = "";
      els.fixtureSelect.value = "";
      renderAll();
    });

    els.splitHomeBtn.addEventListener("click", () => {
      state.activeScope = "home";
      state.showAllLines = false;
      renderAll();
      els.tableMarketTitle.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    els.splitAwayBtn.addEventListener("click", () => {
      state.activeScope = "away";
      state.showAllLines = false;
      renderAll();
      els.tableMarketTitle.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    [els.tabTotal, els.tabHome, els.tabAway].forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeScope = tab.dataset.scope;
        state.showAllLines = false;
        renderAll();
      });
    });

    els.fairOddsToggle.addEventListener("change", () => {
      state.settings.showFairOdds = els.fairOddsToggle.checked;
      saveSettings();
      if (state.lastForecast) renderMarketArea(state.lastForecast);
    });

    els.bookieModeToggle.addEventListener("change", () => {
      state.settings.showBookieOdds = els.bookieModeToggle.checked;
      saveSettings();
      if (state.lastForecast) renderMarketArea(state.lastForecast);
    });

    els.toggleAllLinesBtn.addEventListener("click", () => {
      state.showAllLines = !state.showAllLines;
      if (state.lastForecast) renderMarketArea(state.lastForecast);
    });

    els.saveMatchBtn.addEventListener("click", toggleSaveCurrentMatch);

    // Fine-tune Drawer Controls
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
      const valid = fields.every((f) => f.value.trim() !== "" && Number.isFinite(Number(f.value)) && Number(f.value) >= 0);
      els.manualValidationMsg.hidden = valid;
      if (!valid) return;

      state.settings.manualNames.homeName = els.manualHomeName.value.trim() || "Home Side";
      state.settings.manualNames.awayName = els.manualAwayName.value.trim() || "Away Side";
      state.settings.manualByMarket[state.activeStatMarket] = {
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
        if (state.lastForecast) renderMarketArea(state.lastForecast);
      }
    });

    els.unpredictabilitySlider.addEventListener("input", () => {
      const val = Number(els.unpredictabilitySlider.value);
      if (Number.isFinite(val) && val >= 0) {
        state.settings.marketAlpha[state.activeStatMarket][state.activeScope] = val;
        saveSettings();
        renderAll();
      }
    });

    els.seasonDefaultBtn.addEventListener("click", () => {
      state.settings.marketAlpha[state.activeStatMarket][state.activeScope] = null;
      saveSettings();
      renderAll();
    });

    els.simpleComparisonToggle.addEventListener("change", () => {
      state.settings.showSimpleComparison = els.simpleComparisonToggle.checked;
      saveSettings();
      if (state.lastForecast) renderMarketArea(state.lastForecast);
    });

    els.refreshOddsBtn.addEventListener("click", () => {
      if (state.lastForecast) {
        const key = getOddsKey(state.lastForecast, state.activeScope);
        state.sampleOddsCache.delete(key);
        state.bookieOddsUser.delete(key);
        renderMarketArea(state.lastForecast);
      }
    });

    els.resetSettingsBtn.addEventListener("click", () => {
      state.settings = cloneObj(DEFAULT_SETTINGS);
      saveSettings();
      saveBubblePos(null);
      els.savedBubble.style.left = "";
      els.savedBubble.style.top = "";
      els.savedBubble.style.right = "";
      els.savedBubble.style.bottom = "";
      renderAll();
    });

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

    // Bottom Sheet Events
    els.closeSavedSheetBtn.addEventListener("click", closeSavedSheet);
    els.savedSheetBackdrop.addEventListener("click", closeSavedSheet);
    els.copyShortlistBtn.addEventListener("click", copyShortlistToClipboard);
    els.sheetClearAllBtn.addEventListener("click", () => {
      if (!state.sheetClearConfirmPending) {
        state.sheetClearConfirmPending = true;
        els.sheetClearAllBtn.textContent = "Confirm?";
        els.sheetClearAllBtn.classList.add("is-confirming");
        clearTimeout(state.sheetClearConfirmTimer);
        state.sheetClearConfirmTimer = setTimeout(resetSheetClearConfirm, 4000);
        return;
      }
      resetSheetClearConfirm();
      state.savedMatches = [];
      saveSavedMatches();
      closeSavedSheet();
      renderAll();
    });

    // Methodology link
    els.howItWorksLink.addEventListener("click", (e) => {
      e.preventDefault();
      els.methodologyAccordion.open = true;
      els.methodologySection.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Dismiss tooltip on outside tap
    document.addEventListener("click", (e) => {
      if (els.chartWrapper && !els.chartWrapper.contains(e.target)) {
        els.chartTooltip.hidden = true;
      }
    });

    // Close sheet / modal with Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.savedSheet.hidden) closeSavedSheet();
        if (!els.guideModal.hidden) closeGuide();
      }
    });

    // Quick Guide Modal
    const openGuide = () => { els.guideModal.hidden = false; };
    const closeGuide = () => {
      els.guideModal.hidden = true;
      try { localStorage.setItem(STORAGE_GUIDE_KEY, "true"); } catch {}
    };
    if (els.openGuideBtn) els.openGuideBtn.addEventListener("click", openGuide);
    if (els.closeGuideBtn) els.closeGuideBtn.addEventListener("click", closeGuide);
    if (els.guideGotItBtn) els.guideGotItBtn.addEventListener("click", closeGuide);
    els.guideModal.addEventListener("click", (e) => {
      if (e.target === els.guideModal) closeGuide();
    });
    try {
      if (!localStorage.getItem(STORAGE_GUIDE_KEY)) openGuide();
    } catch {}

    setupDraggableBubble();
  }

  // -------------------------------------------------------
  // Bootstrap
  // -------------------------------------------------------
  async function init() {
    setupEventListeners();
    syncControlUI();
    renderSavedUI();
    await loadMatchContext();

    try {
      const res = await fetch(`${CONFIG_PATH}?t=${Date.now()}`, { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.config = await res.json();
      populateLeagueDropdown();
      if (state.leagueId) {
        await selectLeague(state.leagueId, false);
      }
    } catch (err) {
      console.error("Failed to load leagues.json:", err);
      setStatus("Couldn't load league configuration right now. Please try again.", true, false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
