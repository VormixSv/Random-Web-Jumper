const DEV_DEFAULTS = {
  probeTimeoutMs: 3000,
  ipHttpsTimeoutMs: 1800,
  ipHttpTimeoutMs: 2000,
  deepTimeoutMs: 2200,
  cdxTimeoutMs: 4500,
  ctSthTimeoutMs: 2500,
  ctEntriesTimeoutMs: 3500,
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
  sslMaxOffset: 20000,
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
  openInCurrentTab: true,
  googleTranslate: false,
  translateLang: "en",
  preloadEnabled: true,
  noRepeats: true,
  deepJump: false,
  timeMachine: false,
  uncensored: false,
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

const $ = (id) => document.getElementById(id);

let strings = {};
let languages = { en: "English" };
let baseEnLocale = null;
let toastTimer = null;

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

function renderStats(stats, visitedDomains) {
  const s = { ...STATS_DEFAULTS, ...stats };
  $("statChecked").textContent = s.totalChecked.toLocaleString();
  $("statFound").textContent = s.totalFound.toLocaleString();
  $("statJumps").textContent = s.totalJumps.toLocaleString();
  $("statStreak").textContent = s.maxMissStreak.toLocaleString();
  $("visitedCount").textContent = (visitedDomains || []).length.toLocaleString();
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

  const data = await browser.storage.local.get(DEFAULTS);
  await loadTranslations(data.uiLang, data.customLocale);

  for (const radio of document.querySelectorAll('input[name="sourceMode"]')) {
    radio.checked = radio.value === data.sourceMode;
  }
  $("slider").value = data.randomness;
  $("regionSelect").value = data.region;
  $("translateLang").value = data.translateLang;

  for (const key of CHECKBOX_KEYS) {
    $(key).checked = Boolean(data[key]);
  }

  $("devCard").classList.toggle("hidden", !data.devMode);
  renderDevOptions(data.devOptions);

  renderLangControls(data.uiLang, Boolean(data.customLocale));
  applyTranslations();
  renderStats(data.stats, data.visitedDomains);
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
    translateLang: $("translateLang").value,
    devOptions: collectDevOptions()
  };

  for (const key of CHECKBOX_KEYS) {
    payload[key] = $(key).checked;
  }

  $("devCard").classList.toggle("hidden", !payload.devMode);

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
for (const id of ["regionSelect", "translateLang", ...CHECKBOX_KEYS]) {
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
  await browser.storage.local.set({
    ...SETTING_DEFAULTS,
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