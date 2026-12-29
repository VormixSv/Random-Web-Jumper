const $ = (id) => document.getElementById(id);

const MAX_LOG_ROWS = 300;
const activeProbes = new Map();

let strings = {};
let baseEnLocale = null;
let port = null;
let disconnected = false;
let currentState = { active: false };
let activeTimer = null;
let toastTimer = null;

function showToast(text, isError = false) {
  const bar = $("statusBar");
  bar.textContent = text;
  bar.classList.toggle("error", isError);
  bar.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => bar.classList.remove("show"), 1800);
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

async function loadTranslations() {
  const en = await getBaseEnglish();
  const { uiLang, customLocale } = await browser.storage.local.get({
    uiLang: "en",
    customLocale: null
  });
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

function fmt(key, fallback, vars = {}) {
  let text = strings[key] || fallback;
  for (const [k, v] of Object.entries(vars)) {
    text = text.replace(`{${k}}`, String(v ?? ""));
  }
  return text;
}

function applyTranslations() {
  document.title = strings.monitorPageTitle || "Random Web Jumper — Live Search Monitor";
  for (const node of document.querySelectorAll("[data-i18n]")) {
    const val = strings[node.dataset.i18n];
    if (val !== undefined) node.textContent = val;
  }
  renderState(currentState);
  renderActiveProbes();
}

function formatTime(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  const ms = String(d.getMilliseconds()).padStart(3, "0");
  return `${hh}:${mm}:${ss}.${ms}`;
}

function formatFileStamp(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_` +
    `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  );
}

function getVisibleLogRows() {
  const showAborted = $("showAborted").checked;
  return [...$("logBox").querySelectorAll(".log-row")].filter(
    (row) => showAborted || !row.classList.contains("log-aborted")
  );
}

function buildLogText() {
  const lines = [
    `Random Web Jumper v${browser.runtime.getManifest().version} — Live Search Log`,
    `Exported: ${new Date().toISOString()}`,
    `State: ${$("stateText").textContent} | Mode: ${$("modeVal").textContent} | Progress: ${$("progressVal").textContent} | Preload: ${$("preloadVal").textContent || "-"}`
  ];

  if (activeProbes.size > 0) {
    const now = Date.now();
    lines.push(`Active probes (${activeProbes.size}):`);
    for (const item of activeProbes.values()) {
      lines.push(`  - ${item.label} (${Math.max(0, now - item.startedAt)} ms)`);
    }
  }

  lines.push("");

  for (const row of getVisibleLogRows()) {
    const t = row.querySelector(".log-time")?.textContent || "";
    const tag = row.querySelector(".tag")?.textContent || "";
    const msg = row.querySelector(".log-msg")?.textContent || "";
    lines.push(`[${t}] [${tag}] ${msg}`);
  }

  return lines.join("\n");
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function renderState(state) {
  currentState = state || {};
  const isBusy = Boolean(currentState.active || currentState.jumping || currentState.preloadPending);
  const pill = $("statePill");
  const text = $("stateText");
  pill.classList.remove("searching", "disconnected");

  if (disconnected) {
    pill.classList.add("disconnected");
    text.textContent = strings.monitorStatusDisconnected || "Disconnected";
  } else if (isBusy) {
    pill.classList.add("searching");
    text.textContent = strings.monitorStatusSearching || "Searching...";
  } else {
    text.textContent = strings.monitorStatusIdle || "Idle";
  }

  $("stopBtn").disabled = disconnected || !isBusy;
  $("clearPreloadBtn").disabled = disconnected || (!currentState.preloadReady && !currentState.preloadPending);

  if (currentState.mode) {
    const extra = currentState.mode === "generator" ? ` (${currentState.randomness}%)` : "";
    const kw = currentState.keyword ? ` · "${currentState.keyword}"` : "";
    $("modeVal").textContent = `${currentState.mode.toUpperCase()} / ${currentState.region || "all"}${extra}${kw}`;
  } else {
    $("modeVal").textContent = "—";
  }

  $("progressVal").textContent = `${currentState.checked || 0} / ${currentState.misses || 0}`;

  const preloadBox = $("preloadVal");
  preloadBox.innerHTML = "";
  if (currentState.preloadReady && currentState.preloadUrl) {
    const a = document.createElement("a");
    a.href = currentState.preloadUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = `${strings.monitorPreloadReady || "Ready"}: ${currentState.preloadUrl}`;
    preloadBox.appendChild(a);
  } else if (currentState.preloadPending) {
    preloadBox.textContent = strings.monitorStatusSearching || "Searching...";
  } else {
    preloadBox.textContent = strings.monitorPreloadEmpty || "Empty";
  }
}

function ensureActiveTimer() {
  if (activeProbes.size > 0 && !activeTimer) {
    activeTimer = setInterval(renderActiveProbes, 150);
  } else if (activeProbes.size === 0 && activeTimer) {
    clearInterval(activeTimer);
    activeTimer = null;
  }
}

function renderActiveProbes() {
  const list = $("activeList");
  $("activeCount").textContent = String(activeProbes.size);
  list.innerHTML = "";

  if (!activeProbes.size) {
    const empty = document.createElement("span");
    empty.className = "muted";
    empty.textContent = strings.monitorActiveEmpty || "No active requests";
    list.appendChild(empty);
    ensureActiveTimer();
    return;
  }

  const now = Date.now();
  const frag = document.createDocumentFragment();
  for (const item of activeProbes.values()) {
    const row = document.createElement("div");
    row.className = "active-item";

    const urlSpan = document.createElement("span");
    urlSpan.className = "active-url";
    urlSpan.textContent = item.label;
    urlSpan.title = item.label;

    const msSpan = document.createElement("span");
    msSpan.className = "active-ms";
    msSpan.textContent = `${Math.max(0, now - item.startedAt)} ms`;

    row.append(urlSpan, msSpan);
    frag.appendChild(row);
  }
  list.appendChild(frag);
  ensureActiveTimer();
}

function describeReason(reason, detail) {
  switch (reason) {
    case "http": return fmt("monReasonHttp", "HTTP {detail}", { detail });
    case "blocked-redirect": return strings.monReasonBlockedRedirect || "Blocked redirect";
    case "host-filtered": return strings.monReasonHostFiltered || "Banned or 18+ domain";
    case "non-html": return fmt("monReasonNonHtml", "Not HTML ({detail})", { detail });
    case "too-short": return fmt("monReasonTooShort", "Too short ({detail} chars)", { detail });
    case "not-html": return strings.monReasonNotHtml || "Missing HTML tags";
    case "parked": return strings.monReasonParked || "Parked / for-sale page";
    case "redirect-stub": return strings.monReasonRedirectStub || "Redirect stub page";
    case "empty-page": return strings.monReasonEmptyPage || "Empty page";
    case "cloudflare": return strings.monReasonCloudflare || "Cloudflare captcha";
    case "nsfw": return strings.monReasonNsfw || "Filtered 18+ / casino content";
    case "visited": return strings.monReasonVisited || "Already visited";
    case "aborted": return strings.monReasonAborted || "Cancelled (winner found)";
    case "timeout": return strings.monReasonTimeout || "Timeout";
    case "cdx-empty": return strings.monReasonCdxEmpty || "No snapshots (1998–2015)";
    default: return strings.monReasonNetwork || "Unreachable / DNS / TLS error";
  }
}

function makeLink(url) {
  const a = document.createElement("a");
  a.href = /^https?:\/\//i.test(url) ? url : "#";
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = url;
  return a;
}

function buildLogEntry(ev) {
  let tag = "INFO";
  let tagClass = "tag-info";
  let extraClass = "";
  const msg = document.createElement("span");
  msg.className = "log-msg";

  switch (ev.type) {
    case "search-start": {
      tag = ev.kind === "preload" ? "PRELOAD" : "SEARCH";
      const flags = [
        ev.keyword ? `"${ev.keyword}"` : "",
        ev.deepJump ? "Deep" : "",
        ev.timeMachine ? "Wayback" : "",
        ev.uncensored ? "Uncensored" : "",
        ev.allowCloudflare ? "CF" : "",
        ev.devMode ? "Dev" : ""
      ].filter(Boolean).join(", ");
      const base = fmt("monEvSearchStart", "Search started");
      msg.textContent = `${base} [${ev.mode} / ${ev.region}${flags ? ` · ${flags}` : ""}]`;
      break;
    }
    case "search-retry":
      tag = "RETRY";
      tagClass = "tag-warn";
      msg.textContent = fmt("monEvSearchRetry", "No site found — retrying (attempt #{attempt})...", ev);
      break;
    case "batch-start":
      tag = "BATCH";
      msg.textContent = ev.waitMs
        ? fmt("monEvBatchStartWait", "Batch #{batch} ({count} targets, wait up to {waitMs} ms)", ev)
        : fmt("monEvBatchStart", "Batch #{batch} ({count} targets)", ev);
      break;
    case "batch-grace":
      tag = "WAIT";
      tagClass = "tag-info";
      msg.append(fmt("monEvBatchGrace", "1st site found — waiting {graceMs} ms for more: ", ev), makeLink(ev.firstUrl));
      break;
    case "batch-miss":
      tag = "MISS";
      tagClass = "tag-warn";
      msg.textContent = fmt("monEvBatchMiss", "Batch #{batch} finished with no live site", ev);
      break;
    case "search-win": {
      tag = "WIN";
      tagClass = "tag-ok";
      const label = ev.candidatesCount > 1
        ? fmt("monEvSearchWinPool", "Winner chosen (1 of {candidatesCount}, {checked} checked)", ev)
        : fmt("monEvSearchWin", "Winner found after {checked} checks", ev);
      const cfNote = ev.cfChallenge ? " [CF]" : "";
      msg.append(`${label}${cfNote}: `, makeLink(ev.url));
      break;
    }
    case "search-empty":
      tag = ev.aborted ? "ABORT" : "EMPTY";
      tagClass = ev.aborted ? "tag-muted" : "tag-err";
      msg.textContent = ev.aborted
        ? (strings.monEvSearchAborted || "Search cancelled")
        : fmt("monEvSearchEmpty", "Search finished: no site found ({checked} checked)", ev);
      break;
    case "search-stopped":
      tag = "STOP";
      tagClass = "tag-warn";
      msg.textContent = strings.monEvSearchStopped || "Search stopped by user";
      break;
    case "ssl-logs-start":
      tag = "SSL";
      msg.textContent = strings.monEvSslStart || "Fetching CT logs list...";
      break;
    case "ssl-log-query": {
      tag = "SSL";
      const kind = ev.logType === "tiled" ? "[TILE] " : ev.logType === "rfc6962" ? "[RFC] " : "";
      msg.textContent = `${strings.monEvSslQuery || "Querying CT log"}: ${kind}${ev.logUrl}`;
      break;
    }
    case "ssl-log-entries": {
      tag = "SSL";
      const kind = ev.logType === "tiled" ? "[TILE] " : ev.logType === "rfc6962" ? "[RFC] " : "";
      msg.textContent = `${kind}${ev.logUrl} — ${fmt("monEvSslEntries", "Got entries [{start}..{end}], pool: {poolSize}", ev)}`;
      break;
    }
    case "ssl-log-error": {
      tag = "SSL";
      tagClass = "tag-warn";
      const kind = ev.logType === "tiled" ? "[TILE] " : ev.logType === "rfc6962" ? "[RFC] " : "";
      msg.textContent = `${strings.monEvSslError || "CT log unavailable"}: ${kind}${ev.logUrl}`;
      break;
    }
    case "ssl-pool-ready":
      tag = "SSL";
      tagClass = ev.count ? "tag-ok" : "tag-warn";
      msg.textContent = fmt("monEvSslPool", "SSL domain pool ready: {count}", ev);
      break;
    case "ssl-pool-empty":
      tag = "SSL";
      tagClass = "tag-warn";
      msg.textContent = fmt("monEvSslPoolEmpty", "SSL pool empty in round {round}", ev);
      break;
    case "probe-start":
      return null;
    case "probe-redirect":
      tag = "REDIR";
      tagClass = "tag-info";
      msg.append(`${ev.fromUrl} → `, makeLink(ev.nextUrl));
      break;
    case "probe-ok":
      tag = ev.cfChallenge ? "CF" : "OK";
      tagClass = ev.cfChallenge ? "tag-warn" : "tag-ok";
      msg.append(
        makeLink(ev.destUrl || ev.url),
        ` — ${ev.cfChallenge
          ? fmt("monEvProbeCf", "Cloudflare captcha ({bytes} chars, {ms} ms)", ev)
          : fmt("monEvProbeOk", "Live HTML ({bytes} chars, {ms} ms)", ev)}`
      );
      break;
    case "probe-deep":
      tag = "DEEP";
      tagClass = "tag-info";
      msg.append(`${strings.monEvProbeDeep || "Deep Jump inner page"}: `, makeLink(ev.destUrl));
      break;
    case "probe-fail":
      if (ev.reason === "aborted") {
        tag = "ABORT";
        tagClass = "tag-muted";
        extraClass = "log-aborted";
      } else {
        tag = "FAIL";
        tagClass = "tag-err";
      }
      msg.textContent = `${ev.url} — ${describeReason(ev.reason, ev.detail)} (${ev.ms} ms)`;
      break;
    case "archive-start":
      return null;
    case "archive-ok":
      tag = "ARCHIVE";
      tagClass = "tag-ok";
      msg.append(makeLink(ev.url), ` — ${fmt("monEvArchiveOk", "Archive snapshot found ({ms} ms)", ev)}`);
      break;
    case "archive-fail":
      if (ev.reason === "aborted") {
        tag = "ABORT";
        tagClass = "tag-muted";
        extraClass = "log-aborted";
      } else {
        tag = "ARCHIVE";
        tagClass = "tag-warn";
      }
      msg.textContent = `${ev.domain} — ${describeReason(ev.reason, "")} (${ev.ms} ms)`;
      break;
    case "preload-start":
      tag = "PRELOAD";
      msg.textContent = strings.monEvPreloadStart || "Background preload started";
      break;
    case "preload-ready":
      tag = "PRELOAD";
      tagClass = "tag-ok";
      msg.append(`${strings.monEvPreloadReady || "Preload ready"}${ev.cfChallenge ? " [CF]" : ""}: `, makeLink(ev.url));
      break;
    case "preload-end":
      tag = "PRELOAD";
      tagClass = "tag-muted";
      msg.textContent = strings.monEvPreloadEnd || "Preload finished (no site)";
      break;
    case "preload-cleared":
      tag = "PRELOAD";
      tagClass = "tag-warn";
      msg.textContent = strings.monEvPreloadCleared || "Preload cache deleted";
      break;
    case "preload-invalidated":
      tag = "PRELOAD";
      tagClass = "tag-muted";
      msg.textContent = strings.monEvPreloadInvalidated || "Preload cache cleared (settings changed)";
      break;
    case "jump-preload-hit":
      tag = "JUMP";
      tagClass = "tag-ok";
      msg.append(`${strings.monEvJumpPreload || "Instant jump from preload cache"}: `, makeLink(ev.url));
      break;
    case "jump-wait-preload":
      tag = "JUMP";
      msg.textContent = strings.monEvJumpWait || "Waiting for active preload...";
      break;
    case "jump-opened":
      tag = "JUMP";
      tagClass = "tag-ok";
      msg.append(`${strings.monEvJumpOpened || "Opened site"}: `, makeLink(ev.url));
      break;
    case "jump-back":
      tag = "BACK";
      tagClass = "tag-info";
      msg.append(`${strings.monEvJumpBack || "Returned to previous site"}: `, makeLink(ev.url));
      break;
    case "jump-failed":
      tag = "JUMP";
      tagClass = "tag-err";
      msg.textContent = strings.monEvJumpFailed || "Jump failed to find a site";
      break;
    default:
      msg.textContent = ev.type;
  }

  const row = document.createElement("div");
  row.className = `log-row ${extraClass}`.trim();

  const time = document.createElement("span");
  time.className = "log-time";
  time.textContent = formatTime(ev.ts);

  const badge = document.createElement("span");
  badge.className = `tag ${tagClass}`;
  badge.textContent = tag;

  row.append(time, badge, msg);
  return row;
}

function updateActiveFromEvent(ev) {
  if (ev.type === "probe-start") {
    activeProbes.set(`${ev.searchId}:${ev.url}`, {
      label: ev.url,
      startedAt: ev.ts
    });
    return;
  }
  if (ev.type === "probe-ok" || ev.type === "probe-fail") {
    activeProbes.delete(`${ev.searchId}:${ev.url}`);
    return;
  }
  if (ev.type === "archive-start") {
    activeProbes.set(`archive:${ev.searchId}:${ev.domain}`, {
      label: `archive://${ev.domain}`,
      startedAt: ev.ts
    });
    return;
  }
  if (ev.type === "archive-ok" || ev.type === "archive-fail") {
    activeProbes.delete(`archive:${ev.searchId}:${ev.domain}`);
    return;
  }
  if (
    ev.type === "search-win" ||
    ev.type === "search-empty" ||
    ev.type === "search-start" ||
    ev.type === "search-stopped"
  ) {
    activeProbes.clear();
  }
}

function showEmptyPlaceholder() {
  const box = $("logBox");
  box.innerHTML = "";
  const empty = document.createElement("div");
  empty.className = "muted";
  empty.dataset.emptyPlaceholder = "1";
  empty.textContent = strings.monitorLogEmpty || "Waiting for search activity.";
  box.appendChild(empty);
}

function appendLogEvent(ev, live) {
  updateActiveFromEvent(ev);
  if (live) renderActiveProbes();

  const row = buildLogEntry(ev);
  if (!row) return;

  const box = $("logBox");
  const placeholder = box.querySelector("[data-empty-placeholder]");
  if (placeholder) placeholder.remove();

  box.appendChild(row);
  while (box.children.length > MAX_LOG_ROWS) {
    box.firstElementChild.remove();
  }

  if ($("autoScroll").checked) {
    box.scrollTop = box.scrollHeight;
  }
}

function connect() {
  disconnected = false;
  port = browser.runtime.connect({ name: "search-monitor" });

  port.onMessage.addListener((msg) => {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "snapshot") {
      activeProbes.clear();
      renderState(msg.state);
      $("logBox").innerHTML = "";
      const events = msg.events || [];
      if (!events.length) {
        showEmptyPlaceholder();
      } else {
        for (const ev of events) appendLogEvent(ev, false);
        if ($("autoScroll").checked) {
          $("logBox").scrollTop = $("logBox").scrollHeight;
        }
      }
      renderActiveProbes();
      return;
    }
    if (msg.type === "state") {
      renderState(msg.state);
      return;
    }
    if (msg.type === "event") {
      renderState(msg.state);
      appendLogEvent(msg.event, true);
      return;
    }
    if (msg.type === "cleared") {
      renderState(msg.state);
      showEmptyPlaceholder();
    }
  });

  port.onDisconnect.addListener(() => {
    disconnected = true;
    activeProbes.clear();
    renderActiveProbes();
    renderState(currentState);
    setTimeout(connect, 1500);
  });
}

$("jumpBtn").addEventListener("click", () => {
  port?.postMessage({ type: "start-jump" });
});

$("stopBtn").addEventListener("click", () => {
  port?.postMessage({ type: "stop-search" });
});

$("preloadBtn").addEventListener("click", () => {
  port?.postMessage({ type: "start-preload" });
});

$("clearPreloadBtn").addEventListener("click", () => {
  port?.postMessage({ type: "clear-preload" });
});

$("clearBtn").addEventListener("click", () => {
  port?.postMessage({ type: "clear" });
});

$("settingsBtn").addEventListener("click", () => {
  browser.runtime.openOptionsPage().catch(() => {
    browser.tabs.create({ url: browser.runtime.getURL("options.html") });
  });
});

$("showAborted").addEventListener("change", (e) => {
  $("logBox").classList.toggle("hide-aborted", !e.target.checked);
});

$("copyLogBtn").addEventListener("click", async () => {
  if (!getVisibleLogRows().length && !activeProbes.size) {
    showToast(strings.msgLogEmptyExport || "Log is empty", true);
    return;
  }
  const ok = await copyText(buildLogText());
  showToast(
    ok ? (strings.msgLogCopied || "Log copied ✓") : (strings.msgLogCopyError || "Failed to copy log"),
    !ok
  );
});

$("downloadLogBtn").addEventListener("click", () => {
  if (!getVisibleLogRows().length && !activeProbes.size) {
    showToast(strings.msgLogEmptyExport || "Log is empty", true);
    return;
  }
  const blob = new Blob([buildLogText()], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `random-web-jumper-${formatFileStamp(new Date())}.log`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(strings.msgLogDownloaded || "Log file downloaded ✓");
});

browser.storage.onChanged.addListener(async (changes) => {
  if ("uiLang" in changes || "customLocale" in changes) {
    await loadTranslations();
    applyTranslations();
  }
});

async function init() {
  $("logBox").classList.toggle("hide-aborted", !$("showAborted").checked);
  await loadTranslations();
  applyTranslations();
  showEmptyPlaceholder();
  renderActiveProbes();
  connect();
}

init();