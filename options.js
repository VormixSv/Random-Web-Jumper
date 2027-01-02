const REGION_TLDS = {
  classic: "com org net info biz io dev app co".split(" "),
  europe: "de uk fr nl ch se fi no dk es pt pl cz at be ie gr hu ro bg it is".split(" "),
  cis: "ru su ua by kz uz am ge md az".split(" "),
  asia: "jp kr cn tw hk sg in id vn th my ph".split(" "),
  americas: "us ca mx br ar cl pe au nz".split(" "),
  exotic: "tv gg ai fm am to ly ws cc xyz club art me top site online pro live".split(" ")
};

const NSFW_HOST_RE = /(porn|xxx|sex|hentai|xnxx|xvideos|xhamster|redtube|youporn|onlyfans|chaturbate|stripchat|camsoda|erotic|escort|casino|betting|gambling|sportsbook|bet365|betway|pokerstars|bovada|1xbet|vulkan|javhd|putaria|ficken)/i;

const DEV_DEFAULTS = {
  probeTimeoutMs: 3000,
  ipHttpsTimeoutMs: 1800,
  ipHttpTimeoutMs: 2000,
  deepTimeoutMs: 2200,
  cdxTimeoutMs: 4500,
  ctSthTimeoutMs: 2500,
  ctEntriesTimeoutMs: 3500,
  jumpGraceMinMs: 400,
  jumpGraceMaxMs: 900,
  jumpMaxCandidates: 5,
  preloadTimeoutMinMs: 2500,
  preloadTimeoutMaxMs: 5500,
  genBatchSize: 10,
  genMaxBatches: 14,
  genHttpFallback: false,
  ipBatchSize: 16,
  ipMaxBatches: 16,
  ipTryHttpFirst: false,
  ipHttpFallback: true,
  sslChunkSize: 10,
  sslRounds: 2,
  sslMaxLogs: 6,
  sslTargetCount: 15,
  sslEntriesPerLog: 30,
  sslMaxOffset: 0,
  minHtmlLength: 400,
  htmlReadLimit: 16384,
  deepReadLimit: 49152,
  deepMaxCandidates: 60,
  requireHtmlTag: true,
  skipParkedFilter: false,
  skipBlockedRedirects: false,
  archiveYearFrom: 1998,
  archiveYearTo: 2015,
  archivePerBatch: 2,
  customTlds: "",
  visitedHistoryLimit: 5000,
  preloadDelayMs: 300,
  monitorMaxHistory: 250
};

const SETTING_DEFAULTS = {
  uiLang: "en",
  customLocale: null,
  sourceMode: "ssl",
  randomness: 50,
  region: "all",
  regionZones: {},
  openInCurrentTab: true,
  googleTranslate: false,
  translateLang: "en",
  preloadEnabled: true,
  noRepeats: true,
  deepJump: false,
  timeMachine: false,
  uncensored: false,
  allowCloudflare: true,
  filterRedirects: true,
  retryUntilFound: false,
  domainKeywordEnabled: false,
  domainKeyword: "",
  devMode: false,
  devOptions: { ...DEV_DEFAULTS }
};

const STATS_DEFAULTS = {
  totalChecked: 0,
  totalFound: 0,
  totalJumps: 0,
  maxMissStreak: 0,
  currentMissStreak: 0
};

const DEFAULTS = {
  ...SETTING_DEFAULTS,
  visitedDomains: [],
  bannedDomains: [],
  stats: STATS_DEFAULTS
};

const CHECKBOX_KEYS = [
  "openInCurrentTab",
  "googleTranslate",
  "preloadEnabled",
  "noRepeats",
  "deepJump",
  "timeMachine",
  "uncensored",
  "allowCloudflare",
  "filterRedirects",
  "retryUntilFound",
  "domainKeywordEnabled",
  "devMode"
];

const DEV_NUMBER_KEYS = [
  "probeTimeoutMs",
  "ipHttpsTimeoutMs",
  "ipHttpTimeoutMs",
  "deepTimeoutMs",
  "cdxTimeoutMs",
  "ctSthTimeoutMs",
  "ctEntriesTimeoutMs",
  "jumpGraceMinMs",
  "jumpGraceMaxMs",
  "jumpMaxCandidates",
  "preloadTimeoutMinMs",
  "preloadTimeoutMaxMs",
  "genBatchSize",
  "genMaxBatches",
  "ipBatchSize",
  "ipMaxBatches",
  "sslChunkSize",
  "sslRounds",
  "sslMaxLogs",
  "sslTargetCount",
  "sslEntriesPerLog",
  "sslMaxOffset",
  "minHtmlLength",
  "htmlReadLimit",
  "deepReadLimit",
  "deepMaxCandidates",
  "archiveYearFrom",
  "archiveYearTo",
  "archivePerBatch",
  "visitedHistoryLimit",
  "preloadDelayMs",
  "monitorMaxHistory"
];

const DEV_CHECKBOX_KEYS = [
  "requireHtmlTag",
  "skipParkedFilter",
  "skipBlockedRedirects",
  "genHttpFallback",
  "ipTryHttpFirst",
  "ipHttpFallback"
];

const DEV_TEXT_KEYS = ["customTlds"];

const NEKO_STORAGE_KEY = "rwj_neko_easter_egg";
const NEKO_STAT_IDS = ["statChecked", "statFound", "statJumps", "statStreak"];
const NEKO_THEMES = {
  original: { dir: "assets/neko/original", ext: "gif" },
  kyun: { dir: "assets/neko/kyun", ext: "gif" }
};

const $ = (id) => document.getElementById(id);

let strings = {};
let languages = { en: "English" };
let baseEnLocale = null;
let toastTimer = null;
let keywordSaveTimer = null;
let regionZonesState = {};

const nekoState = {
  unlocked: false,
  miniUnlocked: false,
  active: false,
  mode: "original"
};
let nekoRawStats = {
  statChecked: 0,
  statFound: 0,
  statJumps: 0,
  statStreak: 0
};
const nekoLastDigits = new Map();
let nekoUiBuilt = false;
let nekoStatsCard = null;
let nekoStatPairs = [];
let nekoCtrlGroup = null;
let nekoToggleBtn = null;
let nekoModeBtn = null;
let nekoRemoveBtn = null;
let nekoMirror = null;
let nekoTildeBtn = null;

function showToast(text, isError = false) {
  const bar = $("statusBar");
  bar.textContent = text;
  bar.classList.toggle("error", isError);
  bar.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => bar.classList.remove("show"), 1600);
}

async function fetchJson(path) {
  const res = await fetch(browser.runtime.getURL(path));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

async function getBaseEnglish() {
  if (!baseEnLocale) baseEnLocale = await fetchJson("locales/en.json");
  return baseEnLocale;
}

async function loadTranslations(uiLang, customLocale) {
  const en = await getBaseEnglish();
  if (uiLang === "custom" && customLocale && typeof customLocale === "object") {
    strings = { ...en, ...customLocale };
    return;
  }
  if (uiLang && uiLang !== "en") {
    try {
      strings = { ...en, ...(await fetchJson(`locales/${uiLang}.json`)) };
      return;
    } catch {}
  }
  strings = en;
}

function updateSliderDesc(val) {
  $("valText").textContent = `${val}%`;
  const key = val <= 25 ? "descLow" : val <= 60 ? "descMid" : val <= 85 ? "descHigh" : "descChaos";
  $("descText").textContent = strings[key] || "";
}

function applyTranslations() {
  document.title = strings.pageTitle || "Random Web Jumper — Settings";

  for (const node of document.querySelectorAll("[data-i18n]")) {
    const val = strings[node.dataset.i18n];
    if (val !== undefined) node.textContent = val;
  }

  for (const node of document.querySelectorAll("[data-i18n-placeholder]")) {
    const val = strings[node.dataset.i18nPlaceholder];
    if (val !== undefined) node.placeholder = val;
  }

  updateSliderDesc(Number($("slider").value));
}

function renderLangControls(uiLang, hasCustom) {
  const select = $("uiLangSelect");
  select.innerHTML = "";

  for (const [code, label] of Object.entries(languages)) {
    select.add(new Option(label, code));
  }
  if (hasCustom) {
    select.add(new Option(strings.customLangOption || "Custom (.json)", "custom"));
  }

  select.value = hasCustom && uiLang === "custom"
    ? "custom"
    : languages[uiLang] ? uiLang : "en";

  $("removeCustomLangBtn").classList.toggle("hidden", !hasCustom);
}

function normalizeKeywordInput(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9.-]/g, "")
    .replace(/^[.-]+|[.-]+$/g, "");
}

function updateKeywordUI() {
  const enabled = $("domainKeywordEnabled").checked;
  $("domainKeywordBox").classList.toggle("hidden", !enabled);

  const raw = $("domainKeyword").value.trim();
  const clean = normalizeKeywordInput(raw);
  const badAscii = enabled && raw.length > 0 && !clean;
  const blockedNsfw = enabled && Boolean(clean) && !$("uncensored").checked && NSFW_HOST_RE.test(clean);

  $("domainKeywordAsciiWarn").classList.toggle("hidden", !badAscii);
  $("domainKeywordNsfwWarn").classList.toggle("hidden", !blockedNsfw);
}

function renderSubregions(region) {
  const box = $("subregionBox");
  const grid = $("subregionGrid");
  const warn = $("subregionWarn");
  const zones = REGION_TLDS[region];

  if (!zones) {
    box.classList.add("hidden");
    grid.innerHTML = "";
    warn.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden");
  grid.innerHTML = "";

  const saved = regionZonesState[region];
  const selected = Array.isArray(saved) ? new Set(saved) : new Set(zones);
  const frag = document.createDocumentFragment();

  for (const zone of zones) {
    const label = document.createElement("label");
    label.className = "zone-chip";

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.value = zone;
    cb.checked = selected.has(zone);

    label.append(cb, `.${zone}`);
    frag.appendChild(label);
  }

  grid.appendChild(frag);
  warn.classList.toggle("hidden", selected.size > 0);
}

function renderDevOptions(devOptions) {
  const d = { ...DEV_DEFAULTS, ...(devOptions || {}) };
  for (const key of DEV_NUMBER_KEYS) {
    $(`dev_${key}`).value = d[key];
  }
  for (const key of DEV_CHECKBOX_KEYS) {
    $(`dev_${key}`).checked = Boolean(d[key]);
  }
  for (const key of DEV_TEXT_KEYS) {
    $(`dev_${key}`).value = d[key] || "";
  }
}

function collectDevOptions() {
  const out = {};
  for (const key of DEV_NUMBER_KEYS) {
    const el = $(`dev_${key}`);
    const min = Number(el.min);
    const max = Number(el.max);
    let n = Math.round(Number(el.value));
    if (!Number.isFinite(n)) n = DEV_DEFAULTS[key];
    if (Number.isFinite(min)) n = Math.max(min, n);
    if (Number.isFinite(max)) n = Math.min(max, n);
    el.value = n;
    out[key] = n;
  }
  if (out.archiveYearTo < out.archiveYearFrom) {
    out.archiveYearTo = out.archiveYearFrom;
    $("dev_archiveYearTo").value = out.archiveYearTo;
  }
  if (out.jumpGraceMaxMs < out.jumpGraceMinMs) {
    out.jumpGraceMaxMs = out.jumpGraceMinMs;
    $("dev_jumpGraceMaxMs").value = out.jumpGraceMaxMs;
  }
  if (out.preloadTimeoutMaxMs < out.preloadTimeoutMinMs) {
    out.preloadTimeoutMaxMs = out.preloadTimeoutMinMs;
    $("dev_preloadTimeoutMaxMs").value = out.preloadTimeoutMaxMs;
  }
  for (const key of DEV_CHECKBOX_KEYS) {
    out[key] = $(`dev_${key}`).checked;
  }
  for (const key of DEV_TEXT_KEYS) {
    out[key] = $(`dev_${key}`).value.trim();
  }
  return out;
}

function renderBanList(domains) {
  const list = $("banList");
  list.innerHTML = "";

  if (!domains.length) {
    const empty = document.createElement("span");
    empty.className = "muted";
    empty.textContent = strings.banEmpty || "List is empty.";
    list.appendChild(empty);
    return;
  }

  const removeTitle = strings.banRemoveTitle || "Unban";
  const frag = document.createDocumentFragment();

  for (const domain of domains) {
    const chip = document.createElement("div");
    chip.className = "ban-chip";
    chip.textContent = `${domain} `;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "×";
    btn.title = removeTitle;
    btn.dataset.unban = domain;

    chip.appendChild(btn);
    frag.appendChild(chip);
  }

  list.appendChild(frag);
}

async function loadNekoState() {
  try {
    const res = await browser.storage.local.get(NEKO_STORAGE_KEY);
    const saved = res && res[NEKO_STORAGE_KEY];
    if (saved && typeof saved === "object") {
      nekoState.unlocked = Boolean(saved.unlocked);
      nekoState.miniUnlocked = Boolean(saved.miniUnlocked);
      nekoState.active = nekoState.unlocked && Boolean(saved.active);
      nekoState.mode = saved.mode === "kyun" && nekoState.miniUnlocked ? "kyun" : "original";
    }
  } catch {}
}

async function saveNekoState() {
  try {
    await browser.storage.local.set({
      [NEKO_STORAGE_KEY]: {
        unlocked: nekoState.unlocked,
        miniUnlocked: nekoState.miniUnlocked,
        active: nekoState.active,
        mode: nekoState.mode
      }
    });
  } catch {}
}

function triggerNekoHop(img) {
  img.classList.remove("neko-hop");
  void img.offsetWidth;
  img.classList.add("neko-hop");
}

function renderNekoStat(pair, forceAnimate) {
  if (!nekoState.active) return;

  const digits = String(nekoRawStats[pair.id] ?? 0);
  const prevKey = `${nekoState.mode}:${digits}`;
  if (!forceAnimate && nekoLastDigits.get(pair.id) === prevKey) return;
  nekoLastDigits.set(pair.id, prevKey);

  const theme = NEKO_THEMES[nekoState.mode] || NEKO_THEMES.original;
  const frag = document.createDocumentFragment();

  for (let i = 0; i < digits.length; i++) {
    const ch = digits[i];
    const wrap = document.createElement("span");
    wrap.className = "neko-digit-wrap neko-enter";
    wrap.style.animationDelay = `${Math.min(i * 45, 360)}ms`;

    const img = document.createElement("img");
    img.className = "neko-digit-img";
    img.src = `${theme.dir}/${ch}.${theme.ext}`;
    img.alt = ch;
    img.draggable = false;

    img.addEventListener("click", () => triggerNekoHop(img));
    img.addEventListener("animationend", (e) => {
      if (e.animationName === "nekoHop") {
        img.classList.remove("neko-hop");
      }
    });

    wrap.appendChild(img);
    frag.appendChild(wrap);
  }

  pair.holder.textContent = "";
  pair.holder.appendChild(frag);
}

function renderAllNekoStats(forceAnimate) {
  if (!nekoUiBuilt || !nekoState.unlocked || !nekoState.active) return;
  for (const pair of nekoStatPairs) {
    renderNekoStat(pair, forceAnimate);
  }
}

function updateNekoControlsUI() {
  if (!nekoUiBuilt) return;
  nekoCtrlGroup.classList.toggle("hidden", !nekoState.unlocked);
  if (!nekoState.unlocked) return;

  nekoToggleBtn.textContent = nekoState.active ? "🐾 On" : "🐾 Off";
  nekoToggleBtn.classList.toggle("is-on", nekoState.active);
  nekoToggleBtn.title = "Show / hide";

  nekoModeBtn.classList.toggle("hidden", !nekoState.miniUnlocked);
  if (nekoState.miniUnlocked) {
    nekoModeBtn.textContent = nekoState.mode === "kyun" ? "Mini" : "Original";
    nekoModeBtn.title = "Switch mode (Original / Mini)";
  }

  nekoRemoveBtn.title = "Disable completely";
}

function applyNekoMode(forceAnimate = false) {
  if (!nekoUiBuilt) return;
  const isActive = nekoState.unlocked && nekoState.active;
  const isOriginal = isActive && nekoState.mode === "original";
  const isMini = isActive && nekoState.mode === "kyun";

  nekoStatsCard.classList.toggle("neko-mode-original", isOriginal);
  nekoStatsCard.classList.toggle("neko-mode-kyun", isMini);

  for (const pair of nekoStatPairs) {
    pair.box.classList.toggle("neko-stat-box-active", isActive);
    pair.holder.classList.toggle("hidden", !isActive);
  }

  if (isActive) {
    renderAllNekoStats(forceAnimate);
  } else {
    nekoLastDigits.clear();
  }
  updateNekoControlsUI();
}

function getNekoSecretMatch() {
  if (!$("uncensored").checked) return null;
  const val = $("banInput").value.toLowerCase();
  if (val === "neko" || val === "nya" || val === "nyan") return "original";
  if (nekoState.unlocked && val === "mini-chan") return "kyun";
  return null;
}

function positionNekoTilde() {
  const banInput = $("banInput");
  const cs = getComputedStyle(banInput);
  nekoMirror.style.fontFamily = cs.fontFamily;
  nekoMirror.style.fontSize = cs.fontSize;
  nekoMirror.style.fontWeight = cs.fontWeight;
  nekoMirror.style.fontStyle = cs.fontStyle;
  nekoMirror.style.letterSpacing = cs.letterSpacing;
  nekoMirror.style.textTransform = cs.textTransform;
  nekoMirror.textContent = banInput.value;

  nekoTildeBtn.style.fontFamily = cs.fontFamily;
  nekoTildeBtn.style.fontSize = cs.fontSize;

  const borderLeft = parseFloat(cs.borderLeftWidth) || 0;
  const paddingLeft = parseFloat(cs.paddingLeft) || 0;
  const textWidth = nekoMirror.getBoundingClientRect().width;
  const rawLeft = borderLeft + paddingLeft + textWidth - banInput.scrollLeft;
  const maxLeft = borderLeft + banInput.clientWidth - 16;

  nekoTildeBtn.style.left = `${Math.max(borderLeft + paddingLeft, Math.min(rawLeft, maxLeft))}px`;
}

function updateNekoTilde() {
  if (!nekoUiBuilt) return;
  const match = getNekoSecretMatch();
  if (!match) {
    nekoTildeBtn.classList.add("hidden");
    return;
  }
  nekoTildeBtn.classList.remove("hidden");
  positionNekoTilde();
}

function setupNekoUI() {
  if (nekoUiBuilt) return;
  nekoUiBuilt = true;

  nekoStatsCard = $("statChecked").closest(".card");
  const resetStatsBtn = $("resetStatsBtn");

  const actionsRow = document.createElement("div");
  actionsRow.className = "neko-stats-actions";
  resetStatsBtn.parentNode.insertBefore(actionsRow, resetStatsBtn);
  actionsRow.appendChild(resetStatsBtn);

  nekoCtrlGroup = document.createElement("div");
  nekoCtrlGroup.className = "neko-ctrl-group hidden";

  nekoToggleBtn = document.createElement("button");
  nekoToggleBtn.type = "button";
  nekoToggleBtn.className = "neko-btn";

  nekoModeBtn = document.createElement("button");
  nekoModeBtn.type = "button";
  nekoModeBtn.className = "neko-btn hidden";

  nekoRemoveBtn = document.createElement("button");
  nekoRemoveBtn.type = "button";
  nekoRemoveBtn.className = "danger neko-btn-remove";
  nekoRemoveBtn.textContent = "×";

  nekoCtrlGroup.append(nekoToggleBtn, nekoModeBtn, nekoRemoveBtn);
  actionsRow.appendChild(nekoCtrlGroup);

  nekoStatPairs = NEKO_STAT_IDS.map((id) => {
    const numEl = $(id);
    const box = numEl.closest(".stat-box");
    const holder = document.createElement("div");
    holder.className = "neko-digits hidden";
    holder.setAttribute("aria-hidden", "true");
    numEl.parentNode.insertBefore(holder, numEl.nextSibling);
    return { id, numEl, box, holder };
  });

  nekoToggleBtn.addEventListener("click", () => {
    nekoState.active = !nekoState.active;
    saveNekoState();
    applyNekoMode(true);
  });

  nekoModeBtn.addEventListener("click", () => {
    if (!nekoState.miniUnlocked) return;
    nekoState.mode = nekoState.mode === "kyun" ? "original" : "kyun";
    nekoState.active = true;
    saveNekoState();
    applyNekoMode(true);
  });

  nekoRemoveBtn.addEventListener("click", () => {
    nekoState.unlocked = false;
    nekoState.miniUnlocked = false;
    nekoState.active = false;
    nekoState.mode = "original";
    nekoLastDigits.clear();
    saveNekoState();
    applyNekoMode(false);
    updateNekoTilde();
  });

  const banInput = $("banInput");
  const banWrap = document.createElement("div");
  banWrap.className = "neko-ban-wrap";
  banInput.parentNode.insertBefore(banWrap, banInput);
  banWrap.appendChild(banInput);

  nekoMirror = document.createElement("span");
  nekoMirror.className = "neko-ban-mirror";
  nekoMirror.setAttribute("aria-hidden", "true");

  nekoTildeBtn = document.createElement("button");
  nekoTildeBtn.type = "button";
  nekoTildeBtn.className = "neko-tilde hidden";
  nekoTildeBtn.textContent = "~";
  nekoTildeBtn.tabIndex = -1;

  banWrap.append(nekoMirror, nekoTildeBtn);

  nekoTildeBtn.addEventListener("mousedown", (e) => {
    e.preventDefault();
  });

  nekoTildeBtn.addEventListener("click", () => {
    const match = getNekoSecretMatch();
    if (!match) {
      nekoTildeBtn.classList.add("hidden");
      return;
    }

    if (match === "original") {
      nekoState.unlocked = true;
      nekoState.active = true;
      nekoState.mode = "original";
      showToast("Nya~");
    } else if (match === "kyun") {
      nekoState.miniUnlocked = true;
      nekoState.active = true;
      nekoState.mode = "kyun";
      showToast("Mini-chan~");
    }

    banInput.value = "";
    nekoTildeBtn.classList.add("hidden");
    saveNekoState();
    applyNekoMode(true);
  });

  banInput.addEventListener("input", updateNekoTilde);
  banInput.addEventListener("scroll", () => {
    if (!nekoTildeBtn.classList.contains("hidden")) positionNekoTilde();
  });
  window.addEventListener("resize", () => {
    if (!nekoTildeBtn.classList.contains("hidden")) positionNekoTilde();
  });
}

function renderStats(stats, visitedDomains) {
  const s = { ...STATS_DEFAULTS, ...stats };
  $("statChecked").textContent = s.totalChecked.toLocaleString();
  $("statFound").textContent = s.totalFound.toLocaleString();
  $("statJumps").textContent = s.totalJumps.toLocaleString();
  $("statStreak").textContent = s.maxMissStreak.toLocaleString();
  $("visitedCount").textContent = (visitedDomains || []).length.toLocaleString();

  nekoRawStats = {
    statChecked: Math.max(0, Math.floor(Number(s.totalChecked) || 0)),
    statFound: Math.max(0, Math.floor(Number(s.totalFound) || 0)),
    statJumps: Math.max(0, Math.floor(Number(s.totalJumps) || 0)),
    statStreak: Math.max(0, Math.floor(Number(s.maxMissStreak) || 0))
  };
  renderAllNekoStats(false);
}

async function refreshLocaleUI(uiLang, customLocale) {
  await loadTranslations(uiLang, customLocale);
  renderLangControls(uiLang, Boolean(customLocale));
  applyTranslations();
  const { bannedDomains } = await browser.storage.local.get({ bannedDomains: [] });
  renderBanList(bannedDomains);
}

async function init() {
  $("versionBadge").textContent = `v${browser.runtime.getManifest().version}`;

  try {
    languages = await fetchJson("locales/languages.json");
  } catch {
    languages = { en: "English" };
  }

  setupNekoUI();
  await loadNekoState();

  const data = await browser.storage.local.get(DEFAULTS);
  await loadTranslations(data.uiLang, data.customLocale);

  for (const radio of document.querySelectorAll('input[name="sourceMode"]')) {
    radio.checked = radio.value === data.sourceMode;
  }
  $("slider").value = data.randomness;
  $("regionSelect").value = data.region;
  $("translateLang").value = data.translateLang;
  $("domainKeyword").value = data.domainKeyword || "";
  regionZonesState = data.regionZones && typeof data.regionZones === "object"
    ? { ...data.regionZones }
    : {};

  for (const key of CHECKBOX_KEYS) {
    $(key).checked = Boolean(data[key]);
  }

  $("devCard").classList.toggle("hidden", !data.devMode);
  renderDevOptions(data.devOptions);
  renderSubregions(data.region);
  updateKeywordUI();

  renderLangControls(data.uiLang, Boolean(data.customLocale));
  applyTranslations();
  renderStats(data.stats, data.visitedDomains);
  applyNekoMode(true);
  updateNekoTilde();
  renderBanList(data.bannedDomains);
}

async function saveSettings() {
  const randomness = Number($("slider").value);
  updateSliderDesc(randomness);

  const mode = document.querySelector('input[name="sourceMode"]:checked')?.value || "ssl";
  const payload = {
    sourceMode: mode,
    randomness,
    region: $("regionSelect").value,
    regionZones: { ...regionZonesState },
    translateLang: $("translateLang").value,
    domainKeyword: $("domainKeyword").value.trim(),
    devOptions: collectDevOptions()
  };

  for (const key of CHECKBOX_KEYS) {
    payload[key] = $(key).checked;
  }

  $("devCard").classList.toggle("hidden", !payload.devMode);
  updateKeywordUI();
  updateNekoTilde();

  await browser.storage.local.set(payload);
  showToast(strings.msgSaved || "Saved");
}

async function addManualBan() {
  const raw = $("banInput").value.trim().toLowerCase();
  const host = raw.replace(/^https?:\/\//, "").split("/")[0].replace(/^www\./, "");
  if (!host) return;

  const { bannedDomains } = await browser.storage.local.get({ bannedDomains: [] });
  if (!bannedDomains.includes(host)) {
    bannedDomains.unshift(host);
    await browser.storage.local.set({ bannedDomains });
  }
  $("banInput").value = "";
  updateNekoTilde();
  showToast(`${strings.msgBanned || "Banned:"} ${host}`);
}

$("openMonitorBtn").addEventListener("click", () => {
  browser.tabs.create({ url: browser.runtime.getURL("monitor.html") });
});

$("uiLangSelect").addEventListener("change", async () => {
  const uiLang = $("uiLangSelect").value;
  await browser.storage.local.set({ uiLang });
  const { customLocale } = await browser.storage.local.get({ customLocale: null });
  await refreshLocaleUI(uiLang, customLocale);
  showToast(strings.msgSaved || "Saved");
});

$("downloadTemplateBtn").addEventListener("click", async () => {
  const en = await getBaseEnglish();
  const url = URL.createObjectURL(new Blob([JSON.stringify(en, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "custom-locale.json";
  a.click();
  URL.revokeObjectURL(url);
});

$("importLangBtn").addEventListener("click", () => $("importLangInput").click());

$("importLangInput").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;

  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    await browser.storage.local.set({ customLocale: parsed, uiLang: "custom" });
    await refreshLocaleUI("custom", parsed);
    showToast(strings.msgLangLoaded || "Custom language loaded");
  } catch {
    showToast(strings.msgLangError || "Invalid JSON file", true);
  }
});

$("removeCustomLangBtn").addEventListener("click", async () => {
  await browser.storage.local.set({ customLocale: null, uiLang: "en" });
  await refreshLocaleUI("en", null);
  showToast(strings.msgLangRemoved || "Custom language removed");
});

for (const radio of document.querySelectorAll('input[name="sourceMode"]')) {
  radio.addEventListener("change", saveSettings);
}
$("slider").addEventListener("input", saveSettings);

$("regionSelect").addEventListener("change", () => {
  renderSubregions($("regionSelect").value);
  saveSettings();
});

$("subregionGrid").addEventListener("change", () => {
  const region = $("regionSelect").value;
  const zones = REGION_TLDS[region];
  if (!zones) return;
  const checked = [...$("subregionGrid").querySelectorAll("input:checked")].map((i) => i.value);
  if (checked.length === zones.length) {
    delete regionZonesState[region];
  } else {
    regionZonesState[region] = checked;
  }
  $("subregionWarn").classList.toggle("hidden", checked.length > 0);
  saveSettings();
});

$("subregionAllBtn").addEventListener("click", () => {
  const region = $("regionSelect").value;
  if (!REGION_TLDS[region]) return;
  delete regionZonesState[region];
  for (const cb of $("subregionGrid").querySelectorAll("input")) cb.checked = true;
  $("subregionWarn").classList.add("hidden");
  saveSettings();
});

$("subregionNoneBtn").addEventListener("click", () => {
  const region = $("regionSelect").value;
  if (!REGION_TLDS[region]) return;
  regionZonesState[region] = [];
  for (const cb of $("subregionGrid").querySelectorAll("input")) cb.checked = false;
  $("subregionWarn").classList.remove("hidden");
  saveSettings();
});

$("domainKeyword").addEventListener("input", () => {
  updateKeywordUI();
  clearTimeout(keywordSaveTimer);
  keywordSaveTimer = setTimeout(saveSettings, 220);
});

$("domainKeyword").addEventListener("change", () => {
  clearTimeout(keywordSaveTimer);
  saveSettings();
});

for (const id of ["translateLang", ...CHECKBOX_KEYS]) {
  $(id).addEventListener("change", saveSettings);
}
for (const key of [...DEV_NUMBER_KEYS, ...DEV_CHECKBOX_KEYS, ...DEV_TEXT_KEYS]) {
  $(`dev_${key}`).addEventListener("change", saveSettings);
}

$("resetDevBtn").addEventListener("click", async () => {
  renderDevOptions(DEV_DEFAULTS);
  await browser.storage.local.set({ devOptions: { ...DEV_DEFAULTS } });
  showToast(strings.msgDevReset || "Developer settings reset to default");
});

$("resetVisitedBtn").addEventListener("click", async () => {
  await browser.storage.local.set({ visitedDomains: [] });
  showToast(strings.msgVisitedCleared || "Cleared");
});

$("resetAllBtn").addEventListener("click", async () => {
  if (!confirm(strings.confirmResetAll || "Reset all settings to default?")) return;
  regionZonesState = {};
  await browser.storage.local.set({
    ...SETTING_DEFAULTS,
    regionZones: {},
    devOptions: { ...DEV_DEFAULTS }
  });
  await init();
  showToast(strings.msgAllReset || "All settings reset to default");
});

$("resetStatsBtn").addEventListener("click", async () => {
  await browser.storage.local.set({ stats: { ...STATS_DEFAULTS } });
  showToast(strings.msgStatsCleared || "Reset");
});

$("addBanBtn").addEventListener("click", addManualBan);
$("banInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") addManualBan();
});

$("clearBanBtn").addEventListener("click", async () => {
  await browser.storage.local.set({ bannedDomains: [] });
  showToast(strings.msgBanCleared || "Cleared");
});

$("banList").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-unban]");
  if (!btn) return;
  const domain = btn.dataset.unban;
  const { bannedDomains } = await browser.storage.local.get({ bannedDomains: [] });
  await browser.storage.local.set({
    bannedDomains: bannedDomains.filter((d) => d !== domain)
  });
  showToast(strings.msgUnbanned || "Removed");
});

browser.storage.onChanged.addListener((changes) => {
  if (changes.stats || changes.visitedDomains) {
    browser.storage.local.get({ stats: STATS_DEFAULTS, visitedDomains: [] }).then((d) => {
      renderStats(d.stats, d.visitedDomains);
    });
  }
  if (changes.bannedDomains) {
    renderBanList(changes.bannedDomains.newValue || []);
  }
});

init();