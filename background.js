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

const DEFAULTS = {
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
  devOptions: { ...DEV_DEFAULTS },
  visitedDomains: [],
  bannedDomains: [],
  stats: {
    totalChecked: 0,
    totalFound: 0,
    totalJumps: 0,
    maxMissStreak: 0,
    currentMissStreak: 0
  }
};

const WORDS = (
  "web app tech blog news media data code dev cloud net hub lab studio works group " +
  "point base space box club zone link line node grid wire byte bit pixel craft build " +
  "tools docs wiki forum feed stream mail chat notes maps radio photo video music film " +
  "book paper page post card list desk room home house city town port bay park hill " +
  "rock stone river lake sea ocean sky sun moon star wind rain snow ice fire oak pine " +
  "leaf tree wood iron gold silver steel rust mint sage ruby jade amber coral pearl blue " +
  "green red black white gray dark light bright clear fast open free smart pure true real " +
  "prime core edge peak shift pulse wave echo drift loop sync ping trace route quest vault " +
  "forge tower bridge gate camp dock yard cafe fox wolf bear owl hawk crow swan lion " +
  "tiger panda koala otter whale eagle falcon raven north south east west urban local world " +
  "global daily retro solar lunar nova prism orbit atlas delta omega alpha apex plus next " +
  "kiosk market store guide scout trail path step leap flow spark glow frost storm mist " +
  "fog sand dune canyon valley meadow forest island coast shore reef harbor beacon lantern " +
  "compass anchor sail surf crew guild tribe frame canvas sketch glass mirror lens focus " +
  "scope radar signal clock bell horn drum tune tone chord story fable myth relic rune " +
  "token coin gem crown shield arrow bolt arc axis mesh cube sphere curve spiral matrix " +
  "script stack cache proxy relay panel board shelf crate chest cup mug toast berry plum " +
  "lime melon olive pepper spice honey sugar salt tea coffee cocoa cedar maple willow bamboo " +
  "cactus fern moss ivy clover daisy lily lotus rose tulip violet orchid poppy indigo cobalt " +
  "slate ash vapor steam ember flame dust clay brick chalk ink yarn silk velvet wool linen " +
  "thread knot ribbon stamp badge crest mark spot dot dash cross ring coil gear wheel pipe " +
  "mill barn loft cabin villa plaza alley lane ferry boat ship vessel plane jet glider rocket " +
  "comet meteor planet cosmos nebula galaxy void horizon vista view scene deck bench lamp " +
  "candle torch kettle tray bag"
).split(" ");

const ONSETS = (
  "b c d f g h j k l m n p r s t v w x y z " +
  "bl br ch cl cr dr fl fr gl gr ph pl pr qu sc " +
  "sh sk sl sm sn sp st sw th tr tw wh wr"
).split(" ");

const NUCLEI = "a e i o u y ai au ea ee ei ie oa oo ou".split(" ");

const CODAS = [
  "", "", "",
  ..."b c d f g k l m n p r s t v x z ch ck ct ft ld lk ll lm ln lp lt mp nd ng nk nt pt rb rd rf rk rl rm rn rp rs rt sh sk sp ss st th".split(" ")
];

const REGION_TLDS = {
  classic: "com org net info biz io dev app co".split(" "),
  europe: "de uk fr nl ch se fi no dk es pt pl cz at be ie gr hu ro bg it is".split(" "),
  cis: "ru su ua by kz uz am ge md az".split(" "),
  asia: "jp kr cn tw hk sg in id vn th my ph".split(" "),
  americas: "us ca mx br ar cl pe au nz".split(" "),
  exotic: "tv gg ai fm am to ly ws cc xyz club art me top site online pro live".split(" ")
};
REGION_TLDS.all = [...new Set(Object.values(REGION_TLDS).flat())];

const CLASSIC_MIX_TLDS = "com org net io co dev de uk fr jp info".split(" ");

const ipv4Int = (a, b, c, d) => ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;

const RESERVED_NETS = [
  "0.0.0.0/8",
  "10.0.0.0/8",
  "100.64.0.0/10",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "172.16.0.0/12",
  "192.0.0.0/24",
  "192.0.2.0/24",
  "192.88.99.0/24",
  "192.168.0.0/16",
  "198.18.0.0/15",
  "198.51.100.0/24",
  "203.0.113.0/24"
].map((cidr) => {
  const [ip, bits] = cidr.split("/");
  const [a, b, c, d] = ip.split(".").map(Number);
  const shift = 32 - Number(bits);
  const mask = shift === 32 ? 0 : (~0 << shift) >>> 0;
  return [(ipv4Int(a, b, c, d) & mask) >>> 0, mask];
});

const BLOCKED_REDIRECT_HOSTS = [
  "sedo.com", "afternic.com", "dan.com", "hugedomains.com", "godaddy.com",
  "namecheap.com", "bodis.com", "parkingcrew.net", "above.com", "dynadot.com",
  "squarespace.com/domain", "wix.com", "onamae.com", "muumuu-domain.com",
  "value-domain.com", "strato.de", "ionos.com", "ovhcloud.com", "gandi.net",
  "arsys.es", "reg.ru", "nic.ru"
];

const PARKED_PHRASES = [
  "domain is for sale", "domain for sale", "buy this domain",
  "this domain may be for sale", "is available for purchase",
  "parked free", "domain parking", "courtesy of godaddy",
  "future home of something", "welcome to nginx", "apache2 ubuntu default page",
  "coming soon", "under construction", "just a moment...",
  "este dominio está en venta", "dominio en venta", "comprar este dominio",
  "página en construcción", "sitio en construcción",
  "este domínio está à venda", "domínio à venda", "em construção",
  "ce domaine est à vendre", "nom de domaine à vendre", "site en construction",
  "diese domain steht zum verkauf", "domain zu verkaufen", "seite im aufbau",
  "hier entsteht eine neue internetpräsenz",
  "questo dominio è in vendita", "dominio in vendita", "sito in costruzione",
  "このドメインは販売中", "ドメインを購入", "ただいま準備中", "サイトは準備中",
  "此域名正在出售", "域名出售", "网站建设中", "正在建设中", "此網域正在出售", "網站建置中",
  "이 도메인은 판매 중", "도메인 구매", "홈페이지 준비중",
  "bu alan adı satılıktır", "satılık alan adı", "yapım aşamasında",
  "ta domena jest na sprzedaż", "domena na sprzedaż", "strona w budowie",
  "dit domein is te koop", "domein te koop",
  "домен продается", "домен продаётся", "купить домен", "сайт находится в разработке"
];

const NSFW_HOST_RE = /(porn|xxx|sex|hentai|xnxx|xvideos|xhamster|redtube|youporn|onlyfans|chaturbate|stripchat|camsoda|erotic|escort|casino|betting|gambling|sportsbook|bet365|betway|pokerstars|bovada|1xbet|vulkan|javhd|putaria|ficken)/i;

const NSFW_WORD_RE = /(?<!\p{L})(?:porn|porno|pornograf[ií]a|pornographie|xxx|hentai|nsfw|erotica|escort|chaturbate|onlyfans|online casino|gambling|sportsbook|apuestas deportivas|casino en l[ií]nea|juegos de azar|videos porno|sexo gratis|apostas esportivas|cassino online|paris sportifs|jeux d'argent|gl[uü]cksspiel|sportwetten|scommesse sportive|kasyno online|zak[lł]ady bukmacherskie|canl[iı] bahis|bahis sitesi|порно|казино онлайн|онлайн казино|ставки на спорт|افلام سكس|مواقع اباحية|كازينو اون لاين)(?!\p{L})/iu;

const NSFW_CJK_RE = /アダルトビデオ|エロ動画|無修正|オンラインカジノ|裏ビデオ|AV女優|風俗案内|成人视频|色情网站|在线赌场|网上赌博|博彩平台|성인사이트|야동|온라인카지노|스포츠토토|음란물/i;

const MENU_ITEMS = [
  ["translate-current", "menuTranslate"],
  ["ban-and-jump", "menuBan"],
  ["open-monitor", "menuMonitor"],
  ["open-settings", "menuSettings"]
];

const PRELOAD_RESET_KEYS = new Set([
  "sourceMode", "randomness", "region", "preloadEnabled",
  "noRepeats", "deepJump", "timeMachine", "uncensored", "bannedDomains",
  "devMode", "devOptions"
]);

const SAN_OID = [0x06, 0x03, 0x55, 0x1d, 0x11];

const ctLogCache = { urls: null, expiresAt: 0 };
const preload = { ready: null, pending: null, ctrl: null, gen: 0 };
let jumping = false;
let jumpCtrl = null;

const monitorPorts = new Set();
const monitorHistory = [];
let maxMonitorHistory = 250;
let monitorSeq = 0;
let searchSeq = 0;
const monitorState = {
  active: false,
  searchId: 0,
  kind: "jump",
  mode: null,
  region: null,
  randomness: 50,
  batch: 0,
  checked: 0,
  misses: 0,
  lastWinner: null
};

const clampNum = (val, min, max, fallback) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
};

function parseCustomTlds(raw) {
  if (!raw || typeof raw !== "string") return [];
  return [...new Set(
    raw.toLowerCase()
      .split(/[\s,;]+/)
      .map((s) => s.trim().replace(/^\.+/, ""))
      .filter((s) => /^[a-z0-9-]{2,24}$/.test(s))
  )];
}

function resolveRuntimeCfg(settings) {
  if (!settings?.devMode) {
    const rnd = settings?.randomness ?? 50;
    return {
      devActive: false,
      probeTimeoutMs: 3000,
      ipHttpsTimeoutMs: 1800,
      ipHttpTimeoutMs: 2000,
      deepTimeoutMs: 2200,
      cdxTimeoutMs: 4500,
      ctSthTimeoutMs: 2500,
      ctEntriesTimeoutMs: 3500,
      genBatchSize: rnd > 70 ? 14 : rnd > 30 ? 10 : 8,
      genMaxBatches: rnd > 70 ? 22 : rnd > 30 ? 14 : 8,
      genHttpFallback: false,
      ipBatchSize: 16,
      ipMaxBatches: 16,
      ipTryHttpFirst: false,
      ipHttpFallback: true,
      sslChunkSize: 10,
      sslRounds: 2,
      sslMaxLogs: settings?.region === "all" ? 4 : 7,
      sslTargetCount: settings?.region === "all" ? 15 : 8,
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
      customTlds: [],
      visitedHistoryLimit: 5000,
      preloadDelayMs: 300,
      monitorMaxHistory: 250
    };
  }
  const d = { ...DEV_DEFAULTS, ...(settings.devOptions || {}) };
  const yFrom = clampNum(d.archiveYearFrom, 1996, 2026, 1998);
  const yTo = clampNum(d.archiveYearTo, yFrom, 2026, Math.max(yFrom, 2015));
  return {
    devActive: true,
    probeTimeoutMs: clampNum(d.probeTimeoutMs, 300, 60000, 3000),
    ipHttpsTimeoutMs: clampNum(d.ipHttpsTimeoutMs, 300, 60000, 1800),
    ipHttpTimeoutMs: clampNum(d.ipHttpTimeoutMs, 300, 60000, 2000),
    deepTimeoutMs: clampNum(d.deepTimeoutMs, 300, 60000, 2200),
    cdxTimeoutMs: clampNum(d.cdxTimeoutMs, 500, 60000, 4500),
    ctSthTimeoutMs: clampNum(d.ctSthTimeoutMs, 500, 60000, 2500),
    ctEntriesTimeoutMs: clampNum(d.ctEntriesTimeoutMs, 500, 60000, 3500),
    genBatchSize: clampNum(d.genBatchSize, 1, 80, 10),
    genMaxBatches: clampNum(d.genMaxBatches, 1, 150, 14),
    genHttpFallback: Boolean(d.genHttpFallback),
    ipBatchSize: clampNum(d.ipBatchSize, 1, 80, 16),
    ipMaxBatches: clampNum(d.ipMaxBatches, 1, 150, 16),
    ipTryHttpFirst: Boolean(d.ipTryHttpFirst),
    ipHttpFallback: Boolean(d.ipHttpFallback),
    sslChunkSize: clampNum(d.sslChunkSize, 1, 60, 10),
    sslRounds: clampNum(d.sslRounds, 1, 30, 2),
    sslMaxLogs: clampNum(d.sslMaxLogs, 1, 30, 6),
    sslTargetCount: clampNum(d.sslTargetCount, 1, 200, 15),
    sslEntriesPerLog: clampNum(d.sslEntriesPerLog, 5, 256, 30),
    sslMaxOffset: clampNum(d.sslMaxOffset, 50, 5000000, 20000),
    minHtmlLength: clampNum(d.minHtmlLength, 0, 100000, 400),
    htmlReadLimit: clampNum(d.htmlReadLimit, 512, 524288, 16384),
    deepReadLimit: clampNum(d.deepReadLimit, 1024, 1048576, 49152),
    deepMaxCandidates: clampNum(d.deepMaxCandidates, 1, 500, 60),
    requireHtmlTag: d.requireHtmlTag !== false,
    skipParkedFilter: Boolean(d.skipParkedFilter),
    skipBlockedRedirects: Boolean(d.skipBlockedRedirects),
    archiveYearFrom: yFrom,
    archiveYearTo: yTo,
    archivePerBatch: clampNum(d.archivePerBatch, 0, 40, 2),
    customTlds: parseCustomTlds(d.customTlds),
    visitedHistoryLimit: clampNum(d.visitedHistoryLimit, 50, 50000, 5000),
    preloadDelayMs: clampNum(d.preloadDelayMs, 0, 15000, 300),
    monitorMaxHistory: clampNum(d.monitorMaxHistory, 50, 2000, 250)
  };
}

function getMonitorSnapshotState() {
  return {
    ...monitorState,
    jumping,
    preloadReady: Boolean(preload.ready),
    preloadPending: Boolean(preload.pending),
    preloadUrl: preload.ready?.url || null
  };
}

function broadcastMonitorState() {
  const state = getMonitorSnapshotState();
  for (const port of monitorPorts) {
    try {
      port.postMessage({ type: "state", state });
    } catch {
      monitorPorts.delete(port);
    }
  }
}

function emitMonitor(type, data = {}) {
  const event = {
    id: ++monitorSeq,
    ts: Date.now(),
    type,
    ...data
  };
  monitorHistory.push(event);
  if (monitorHistory.length > maxMonitorHistory) {
    monitorHistory.splice(0, monitorHistory.length - maxMonitorHistory);
  }
  const state = getMonitorSnapshotState();
  for (const port of monitorPorts) {
    try {
      port.postMessage({ type: "event", event, state });
    } catch {
      monitorPorts.delete(port);
    }
  }
}

function openExtensionPage(page) {
  browser.tabs.create({ url: browser.runtime.getURL(page) }).catch(() => {});
}

browser.runtime.onConnect.addListener((port) => {
  if (port.name !== "search-monitor") return;
  monitorPorts.add(port);

  try {
    port.postMessage({
      type: "snapshot",
      events: monitorHistory,
      state: getMonitorSnapshotState()
    });
  } catch {
    monitorPorts.delete(port);
    return;
  }

  port.onMessage.addListener((msg) => {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "clear") {
      monitorHistory.length = 0;
      const state = getMonitorSnapshotState();
      for (const p of monitorPorts) {
        try {
          p.postMessage({ type: "cleared", state });
        } catch {
          monitorPorts.delete(p);
        }
      }
      return;
    }
    if (msg.type === "start-jump") {
      performJump(null);
      return;
    }
    if (msg.type === "stop-search") {
      stopSearch();
      return;
    }
    if (msg.type === "start-preload") {
      startPreload();
      return;
    }
    if (msg.type === "clear-preload") {
      invalidatePreload(true);
    }
  });

  port.onDisconnect.addListener(() => {
    monitorPorts.delete(port);
  });
});

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function shuffle(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function linkedAbort(parentSignal, ms) {
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  let timer = null;

  if (parentSignal?.aborted) {
    ctrl.abort();
  } else {
    parentSignal?.addEventListener("abort", onAbort, { once: true });
    if (ms) timer = setTimeout(onAbort, ms);
  }

  return {
    signal: ctrl.signal,
    abort: onAbort,
    dispose() {
      if (timer) clearTimeout(timer);
      parentSignal?.removeEventListener("abort", onAbort);
    }
  };
}

async function getJson(url, parentSignal, timeoutMs) {
  const link = linkedAbort(parentSignal, timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      signal: link.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    link.dispose();
  }
}

const normalizeHost = (host) => host.toLowerCase().replace(/^www\./, "");

function normalizeUrl(raw) {
  try {
    const u = new URL(raw);
    const path = u.pathname && u.pathname.length > 1 && u.pathname.endsWith("/")
      ? u.pathname.slice(0, -1)
      : u.pathname || "/";
    return `${u.protocol}//${normalizeHost(u.hostname)}${path}${u.search}`;
  } catch {
    return String(raw).toLowerCase();
  }
}

function extractTargetHost(raw) {
  try {
    const u = new URL(raw);
    if (u.hostname === "web.archive.org") {
      const m = u.pathname.match(/^\/web\/\d+\/https?:\/\/([^/]+)/i);
      if (m) return normalizeHost(m[1]);
    }
    if (u.hostname.startsWith("translate.google.")) {
      const orig = u.searchParams.get("u");
      if (orig) return extractTargetHost(orig);
    }
    if (u.hostname.endsWith(".translate.goog")) {
      const sub = u.hostname.slice(0, -".translate.goog".length);
      return normalizeHost(sub.replace(/--/g, "\0").replace(/-/g, ".").replace(/\0/g, "-"));
    }
    return normalizeHost(u.hostname);
  } catch {
    return "";
  }
}

function buildTranslateUrl(targetUrl, lang = "en") {
  try {
    const u = new URL(targetUrl);
    if (u.hostname.startsWith("translate.google.") || u.hostname.endsWith(".translate.goog")) {
      return targetUrl;
    }
  } catch {
    return targetUrl;
  }
  const q = new URLSearchParams({ sl: "auto", tl: lang, hl: lang, u: targetUrl });
  return `https://translate.google.com/translate?${q.toString()}`;
}

function isHostAllowed(host, settings, banned) {
  if (!host || banned.has(host)) return false;
  return settings.uncensored || !NSFW_HOST_RE.test(host);
}

function isUrlUnseen(url, settings, visited) {
  return !settings.noRepeats || !visited.has(normalizeUrl(url));
}

function canTryHost(host, settings, banned, visited) {
  if (!isHostAllowed(host, settings, banned)) return false;
  if (settings.noRepeats && !settings.deepJump && !settings.timeMachine) {
    return !visited.has(`https://${host}/`);
  }
  return true;
}

const isNsfwHtml = (html) => NSFW_WORD_RE.test(html) || NSFW_CJK_RE.test(html);

async function getStrings() {
  const fallback = {
    actionTooltip: "Jump to a random website (Right-click for settings)",
    menuTranslate: "Translate this site with Google",
    menuBan: "Ban this site and jump next",
    menuMonitor: "Live search monitor...",
    menuSettings: "Settings & stats..."
  };
  try {
    const { uiLang, customLocale } = await browser.storage.local.get({
      uiLang: "en",
      customLocale: null
    });
    const enRes = await fetch(browser.runtime.getURL("locales/en.json"));
    const en = enRes.ok ? await enRes.json() : fallback;

    if (uiLang === "custom" && customLocale && typeof customLocale === "object") {
      return { ...en, ...customLocale };
    }
    if (uiLang && uiLang !== "en") {
      try {
        const res = await fetch(browser.runtime.getURL(`locales/${uiLang}.json`));
        if (res.ok) return { ...en, ...(await res.json()) };
      } catch {}
    }
    return en;
  } catch {
    return fallback;
  }
}

async function syncMenus(rebuild) {
  const t = await getStrings();
  await browser.browserAction.setTitle({ title: t.actionTooltip });
  if (!browser.contextMenus) return;
  if (rebuild) await browser.contextMenus.removeAll();
  for (const [id, key] of MENU_ITEMS) {
    if (rebuild) {
      browser.contextMenus.create({ id, title: t[key], contexts: ["browser_action"] });
    } else {
      await browser.contextMenus.update(id, { title: t[key] });
    }
  }
}

function makeSyllableWord() {
  const syllables = Math.random() < 0.7 ? 2 : 3;
  let out = "";
  for (let i = 0; i < syllables; i++) {
    out += pick(ONSETS) + pick(NUCLEI);
    if (i === syllables - 1 || Math.random() < 0.5) out += pick(CODAS);
  }
  return out.slice(0, 11);
}

function makeChaosName(allowLong) {
  const lengths = allowLong ? [2, 3, 3, 4, 4, 4, 5, 5, 6, 7, 8, 9, 10] : [2, 3, 3, 4, 4, 5];
  const len = pick(lengths);
  const alphabet = Math.random() < 0.2 ? "abcdefghijklmnopqrstuvwxyz0123456789" : "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < len; i++) {
    if (i > 0 && i < len - 1 && len >= 5 && Math.random() < 0.06 && out[i - 1] !== "-") {
      out += "-";
    } else {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return out;
}

function makeWordCombo() {
  const r = Math.random();
  if (r < 0.65) return `${pick(WORDS)}${Math.random() < 0.25 ? "-" : ""}${pick(WORDS)}`;
  if (r < 0.85) return `${pick(WORDS)}${Math.floor(Math.random() * 999)}`;
  return pick(WORDS);
}

function pickNameByChaos(rnd) {
  const r = Math.random() * 100;
  if (rnd <= 25) return r < 80 ? makeWordCombo() : makeSyllableWord();
  if (rnd <= 60) return r < 35 ? makeWordCombo() : r < 82 ? makeSyllableWord() : makeChaosName(false);
  if (rnd <= 85) return r < 10 ? makeWordCombo() : r < 55 ? makeSyllableWord() : makeChaosName(true);
  return r < 15 ? makeSyllableWord() : makeChaosName(true);
}

function generateDomain(settings, cfg) {
  if (cfg.customTlds.length > 0) {
    return `${pickNameByChaos(settings.randomness)}.${pick(cfg.customTlds)}`;
  }
  const pool = REGION_TLDS[settings.region] || REGION_TLDS.all;
  const tld = settings.region === "all" && settings.randomness < 30 && Math.random() < 0.55
    ? pick(CLASSIC_MIX_TLDS)
    : pick(pool);
  return `${pickNameByChaos(settings.randomness)}.${tld}`;
}

function isReservedIPv4(a, b, c, d) {
  const ip = ipv4Int(a, b, c, d);
  for (const [net, mask] of RESERVED_NETS) {
    if (((ip & mask) >>> 0) === net) return true;
  }
  return false;
}

function generatePublicIPv4() {
  for (;;) {
    const a = 1 + Math.floor(Math.random() * 223);
    const b = Math.floor(Math.random() * 256);
    const c = Math.floor(Math.random() * 256);
    const d = 1 + Math.floor(Math.random() * 254);
    if (!isReservedIPv4(a, b, c, d)) return `${a}.${b}.${c}.${d}`;
  }
}

async function readBodyHead(res, limit) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  try {
    while (text.length < limit) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.cancel().catch(() => {});
  }
  return text;
}

async function pickSubpage(baseUrl, html, parentSignal, settings, visited, cfg) {
  try {
    const base = new URL(baseUrl);
    const baseHost = normalizeHost(base.hostname);
    const re = /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    const candidates = new Set();

    let m;
    while ((m = re.exec(html)) !== null && candidates.size < cfg.deepMaxCandidates) {
      const raw = (m[1] || m[2] || "").trim();
      if (!raw || raw.startsWith("#") || /^(mailto|javascript|tel):/i.test(raw)) continue;
      try {
        const u = new URL(raw, baseUrl);
        if (u.protocol !== "http:" && u.protocol !== "https:") continue;
        if (normalizeHost(u.hostname) !== baseHost) continue;
        if (u.pathname === "/" || u.pathname === base.pathname) continue;
        if (/\.(css|js|png|jpe?g|gif|svg|webp|ico|pdf|zip|rar|gz|mp3|mp4|avi|mov|woff2?|ttf|eot|xml|json)$/i.test(u.pathname)) continue;
        if (/\/(login|signin|signup|register|wp-login|cart|checkout|privacy|terms|cookie)/i.test(u.pathname)) continue;
        if (isUrlUnseen(u.href, settings, visited)) candidates.add(u.href);
      } catch {}
    }

    if (!candidates.size) return baseUrl;
    const link = linkedAbort(parentSignal, cfg.deepTimeoutMs);
    try {
      const res = await fetch(pick([...candidates]), {
        method: "GET",
        redirect: "follow",
        credentials: "omit",
        cache: "no-store",
        signal: link.signal
      });
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (res.ok && ct.includes("text/html") && isUrlUnseen(res.url, settings, visited)) {
        return res.url;
      }
    } finally {
      link.dispose();
    }
  } catch {}
  return baseUrl;
}

async function probeUrl(url, settings, banned, visited, batchSignal, timeoutMs, searchId, cfg) {
  const link = linkedAbort(batchSignal, timeoutMs);
  const startedAt = Date.now();
  let failReason = null;
  let failDetail = "";
  emitMonitor("probe-start", { searchId, url });
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      credentials: "omit",
      cache: "no-store",
      signal: link.signal
    });
    if (!res.ok) {
      failReason = "http";
      failDetail = String(res.status);
      throw new Error();
    }

    const finalLower = res.url.toLowerCase();
    if (!cfg.skipBlockedRedirects && BLOCKED_REDIRECT_HOSTS.some((h) => finalLower.includes(h))) {
      failReason = "blocked-redirect";
      failDetail = res.url;
      throw new Error();
    }

    const host = extractTargetHost(res.url);
    if (!isHostAllowed(host, settings, banned)) {
      failReason = "host-filtered";
      failDetail = host;
      throw new Error();
    }

    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("text/html")) {
      failReason = "non-html";
      failDetail = ct || "unknown";
      throw new Error();
    }

    const html = await readBodyHead(res, settings.deepJump ? cfg.deepReadLimit : cfg.htmlReadLimit);
    if (html.length < cfg.minHtmlLength) {
      failReason = "too-short";
      failDetail = String(html.length);
      throw new Error();
    }

    const lower = html.toLowerCase();
    if (cfg.requireHtmlTag && !lower.includes("<html") && !lower.includes("<!doctype")) {
      failReason = "not-html";
      throw new Error();
    }
    if (!cfg.skipParkedFilter && PARKED_PHRASES.some((p) => lower.includes(p))) {
      failReason = "parked";
      throw new Error();
    }
    if (!settings.uncensored && isNsfwHtml(html)) {
      failReason = "nsfw";
      throw new Error();
    }

    const dest = settings.deepJump
      ? await pickSubpage(res.url, html, link.signal, settings, visited, cfg)
      : res.url;

    if (!isUrlUnseen(dest, settings, visited)) {
      failReason = "visited";
      failDetail = dest;
      throw new Error();
    }
    if (settings.deepJump && dest !== res.url) {
      emitMonitor("probe-deep", { searchId, url, rootUrl: res.url, destUrl: dest });
    }
    emitMonitor("probe-ok", {
      searchId,
      url,
      destUrl: dest,
      host,
      ms: Date.now() - startedAt,
      bytes: html.length
    });
    return { url: dest, host };
  } catch (err) {
    if (!failReason) {
      if (batchSignal?.aborted) failReason = "aborted";
      else if (err?.name === "AbortError") failReason = "timeout";
      else failReason = "network";
    }
    emitMonitor("probe-fail", {
      searchId,
      url,
      reason: failReason,
      detail: failDetail,
      ms: Date.now() - startedAt
    });
    throw err;
  } finally {
    link.dispose();
  }
}

async function probeArchive(domain, settings, banned, visited, batchSignal, searchId, cfg) {
  const host = normalizeHost(domain);
  const startedAt = Date.now();
  let failReason = null;
  emitMonitor("archive-start", { searchId, domain });
  try {
    if (!isHostAllowed(host, settings, banned)) {
      failReason = "host-filtered";
      throw new Error();
    }

    const cdxUrl =
      `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(domain)}` +
      "&output=json&filter=statuscode:200&filter=mimetype:text/html" +
      `&fl=timestamp,original&limit=10&from=${cfg.archiveYearFrom}0101&to=${cfg.archiveYearTo}1231`;

    const rows = await getJson(cdxUrl, batchSignal, cfg.cdxTimeoutMs);
    if (!Array.isArray(rows) || rows.length < 2) {
      failReason = "cdx-empty";
      throw new Error();
    }

    const unseen = rows.slice(1).filter((r) =>
      isUrlUnseen(`https://web.archive.org/web/${r[0]}/${r[1]}`, settings, visited)
    );
    if (!unseen.length) {
      failReason = "visited";
      throw new Error();
    }

    const row = pick(unseen);
    const dest = `https://web.archive.org/web/${row[0]}/${row[1]}`;
    emitMonitor("archive-ok", {
      searchId,
      domain,
      url: dest,
      host,
      ms: Date.now() - startedAt
    });
    return { url: dest, host };
  } catch (err) {
    if (!failReason) {
      if (batchSignal?.aborted) failReason = "aborted";
      else if (err?.name === "AbortError") failReason = "timeout";
      else failReason = "network";
    }
    emitMonitor("archive-fail", {
      searchId,
      domain,
      reason: failReason,
      ms: Date.now() - startedAt
    });
    throw err;
  }
}

function readDerLen(bytes, pos) {
  if (pos >= bytes.length) return null;
  const first = bytes[pos];
  if ((first & 0x80) === 0) return { len: first, next: pos + 1 };
  const n = first & 0x7f;
  if (n === 0 || n > 3 || pos + 1 + n > bytes.length) return null;
  let len = 0;
  for (let i = 0; i < n; i++) len = (len << 8) | bytes[pos + 1 + i];
  return { len, next: pos + 1 + n };
}

function oidMatch(haystack, needle, from = 0) {
  outer: for (let i = from; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

function parseSanOid(b64Leaf) {
  try {
    const bytes = Uint8Array.from(atob(b64Leaf), (c) => c.charCodeAt(0));
    let idx = 0;
    while ((idx = oidMatch(bytes, SAN_OID, idx)) !== -1 && idx <= bytes.length - 12) {
      let p = idx + 5;
      idx++;
      if (bytes[p] === 0x01 && bytes[p + 1] === 0x01) p += 3;
      if (bytes[p] !== 0x04) continue;
      const oct = readDerLen(bytes, p + 1);
      if (!oct) continue;
      p = oct.next;
      const endOct = Math.min(bytes.length, p + oct.len);
      if (p >= endOct || bytes[p] !== 0x30) continue;
      const seq = readDerLen(bytes, p + 1);
      if (!seq) continue;
      p = seq.next;
      const endSeq = Math.min(endOct, p + seq.len);

      const domains = [];
      while (p < endSeq) {
        const tag = bytes[p++];
        const item = readDerLen(bytes, p);
        if (!item) break;
        p = item.next;
        if (p + item.len > endSeq) break;
        if (tag === 0x82 && item.len > 2 && item.len <= 253) {
          domains.push(String.fromCharCode(...bytes.subarray(p, p + item.len)));
        }
        p += item.len;
      }
      if (domains.length) return domains;
    }
  } catch {}
  return [];
}

async function getCtLogs(signal) {
  const now = Date.now();
  if (ctLogCache.urls && now < ctLogCache.expiresAt) return ctLogCache.urls;

  const fallback = [
    "https://ct.googleapis.com/logs/us1/argon2026h2",
    "https://ct.googleapis.com/logs/eu1/xenon2026h2",
    "https://oak.ct.letsencrypt.org/2026h2"
  ];

  try {
    const json = await getJson("https://www.gstatic.com/ct/log_list/v3/log_list.json", signal, 3500);
    const urls = [];
    for (const op of json.operators || []) {
      for (const log of op.logs || []) {
        if (log.log_type !== "test" && log.url && log.state?.usable) {
          urls.push(log.url.replace(/\/+$/, ""));
        }
      }
    }
    if (urls.length) {
      ctLogCache.urls = urls;
      ctLogCache.expiresAt = now + 3600000;
      return urls;
    }
  } catch {}
  return fallback;
}

async function fetchCtDomains(settings, banned, visited, signal, searchId, cfg) {
  emitMonitor("ssl-logs-start", { searchId, region: settings.region });
  const logs = shuffle(await getCtLogs(signal));
  const allowedTlds = cfg.customTlds.length > 0
    ? new Set(cfg.customTlds)
    : settings.region === "all" ? null : new Set(REGION_TLDS[settings.region]);
  const found = new Set();
  const maxLogs = cfg.sslMaxLogs;
  const targetCount = cfg.sslTargetCount;

  for (let i = 0; i < logs.length && i < maxLogs && !signal.aborted; i++) {
    try {
      emitMonitor("ssl-log-query", { searchId, logUrl: logs[i] });
      const sth = await getJson(`${logs[i]}/ct/v1/get-sth`, signal, cfg.ctSthTimeoutMs);
      const size = Number(sth?.tree_size || 0);
      if (size < cfg.sslEntriesPerLog + 10) continue;

      const maxRange = Math.max(1, size - cfg.sslEntriesPerLog - 5);
      const offset = Math.floor(Math.random() * Math.min(cfg.sslMaxOffset, maxRange));
      const end = size - 1 - offset;
      const start = Math.max(0, end - (cfg.sslEntriesPerLog - 1));
      const entries = await getJson(
        `${logs[i]}/ct/v1/get-entries?start=${start}&end=${end}`,
        signal,
        cfg.ctEntriesTimeoutMs
      );

      for (const entry of entries?.entries || []) {
        if (!entry.leaf_input) continue;
        for (let raw of parseSanOid(entry.leaf_input)) {
          raw = raw.toLowerCase().replace(/^\*\./, "").trim();
          if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(raw)) continue;
          if (allowedTlds && !allowedTlds.has(raw.split(".").pop())) continue;
          if (canTryHost(normalizeHost(raw), settings, banned, visited)) found.add(raw);
        }
      }
      emitMonitor("ssl-log-entries", {
        searchId,
        logUrl: logs[i],
        treeSize: size,
        start,
        end,
        poolSize: found.size
      });
      if (found.size >= targetCount) break;
    } catch {
      emitMonitor("ssl-log-error", { searchId, logUrl: logs[i] });
    }
  }

  emitMonitor("ssl-pool-ready", { searchId, count: found.size });
  return shuffle([...found]);
}

async function saveSearchStats(checked, misses, found) {
  const { stats: prev } = await browser.storage.local.get({ stats: DEFAULTS.stats });
  const s = { ...DEFAULTS.stats, ...prev };
  s.totalChecked += checked;
  s.currentMissStreak += misses;
  if (s.currentMissStreak > s.maxMissStreak) s.maxMissStreak = s.currentMissStreak;
  if (found) {
    s.totalFound += 1;
    s.currentMissStreak = 0;
  }
  await browser.storage.local.set({ stats: s });
}

async function findSite(settings, outerSignal, kind = "jump", cfg = resolveRuntimeCfg(settings)) {
  maxMonitorHistory = cfg.monitorMaxHistory;
  const banned = new Set(settings.bannedDomains.map(normalizeHost));
  const visited = new Set(settings.visitedDomains.map((v) => (v.includes("://") ? normalizeUrl(v) : v)));

  const sid = ++searchSeq;
  let checked = 0;
  let misses = 0;
  let batchNum = 0;

  monitorState.active = true;
  monitorState.searchId = sid;
  monitorState.kind = kind;
  monitorState.mode = settings.sourceMode;
  monitorState.region = cfg.customTlds.length ? cfg.customTlds.join(",") : settings.region;
  monitorState.randomness = settings.randomness;
  monitorState.batch = 0;
  monitorState.checked = 0;
  monitorState.misses = 0;

  emitMonitor("search-start", {
    searchId: sid,
    kind,
    mode: settings.sourceMode,
    region: monitorState.region,
    randomness: settings.randomness,
    deepJump: settings.deepJump,
    timeMachine: settings.timeMachine,
    uncensored: settings.uncensored,
    noRepeats: settings.noRepeats,
    devMode: cfg.devActive
  });

  const race = async (count, buildTasks) => {
    const batch = linkedAbort(outerSignal);
    batchNum++;
    monitorState.batch = batchNum;
    emitMonitor("batch-start", { searchId: sid, batch: batchNum, count });
    try {
      checked += count;
      const winner = await Promise.any(buildTasks(batch.signal));
      batch.abort();
      monitorState.active = false;
      monitorState.checked = checked;
      monitorState.misses = misses;
      monitorState.lastWinner = winner.url;
      emitMonitor("search-win", {
        searchId: sid,
        batch: batchNum,
        url: winner.url,
        host: winner.host,
        checked,
        misses
      });
      await saveSearchStats(checked, misses, true);
      return winner;
    } catch {
      misses += count;
      monitorState.checked = checked;
      monitorState.misses = misses;
      emitMonitor("batch-miss", { searchId: sid, batch: batchNum, checked, misses });
      return null;
    } finally {
      batch.dispose();
    }
  };

  try {
    if (settings.sourceMode === "ssl") {
      for (let round = 0; round < cfg.sslRounds && !outerSignal.aborted; round++) {
        const pool = await fetchCtDomains(settings, banned, visited, outerSignal, sid, cfg);
        if (!pool.length) {
          emitMonitor("ssl-pool-empty", { searchId: sid, round: round + 1 });
        }
        for (let i = 0; i < pool.length && !outerSignal.aborted; i += cfg.sslChunkSize) {
          const chunk = pool.slice(i, i + cfg.sslChunkSize);
          const winner = await race(chunk.length, (sig) =>
            chunk.map((d) => probeUrl(`https://${d}/`, settings, banned, visited, sig, cfg.probeTimeoutMs, sid, cfg))
          );
          if (winner) return winner;
        }
      }
      if (!outerSignal.aborted) await saveSearchStats(checked, misses, false);
      monitorState.active = false;
      emitMonitor("search-empty", { searchId: sid, checked, misses, aborted: outerSignal.aborted });
      return null;
    }

    if (settings.sourceMode === "ip") {
      for (let i = 0; i < cfg.ipMaxBatches && !outerSignal.aborted; i++) {
        const ips = [];
        while (ips.length < cfg.ipBatchSize) {
          const ip = generatePublicIPv4();
          if (canTryHost(ip, settings, banned, visited)) ips.push(ip);
        }
        const winner = await race(ips.length, (sig) =>
          ips.map(async (ip) => {
            if (cfg.ipTryHttpFirst) {
              try {
                return await probeUrl(`http://${ip}/`, settings, banned, visited, sig, cfg.ipHttpTimeoutMs, sid, cfg);
              } catch (err) {
                if (sig.aborted) throw err;
                return await probeUrl(`https://${ip}/`, settings, banned, visited, sig, cfg.ipHttpsTimeoutMs, sid, cfg);
              }
            }
            try {
              return await probeUrl(`https://${ip}/`, settings, banned, visited, sig, cfg.ipHttpsTimeoutMs, sid, cfg);
            } catch (err) {
              if (!cfg.ipHttpFallback || sig.aborted) throw err;
              return await probeUrl(`http://${ip}/`, settings, banned, visited, sig, cfg.ipHttpTimeoutMs, sid, cfg);
            }
          })
        );
        if (winner) return winner;
      }
      if (!outerSignal.aborted) await saveSearchStats(checked, misses, false);
      monitorState.active = false;
      emitMonitor("search-empty", { searchId: sid, checked, misses, aborted: outerSignal.aborted });
      return null;
    }

    for (let i = 0; i < cfg.genMaxBatches && !outerSignal.aborted; i++) {
      const candidates = [];
      for (let guard = 0; candidates.length < cfg.genBatchSize && guard < cfg.genBatchSize * 12; guard++) {
        const dom = generateDomain(settings, cfg);
        if (canTryHost(normalizeHost(dom), settings, banned, visited)) {
          candidates.push(dom);
        }
      }
      const winner = await race(candidates.length, (sig) => {
        const tasks = candidates.map(async (d) => {
          try {
            return await probeUrl(`https://${d}/`, settings, banned, visited, sig, cfg.probeTimeoutMs, sid, cfg);
          } catch (err) {
            if (!cfg.genHttpFallback || sig.aborted) throw err;
            return await probeUrl(`http://${d}/`, settings, banned, visited, sig, cfg.probeTimeoutMs, sid, cfg);
          }
        });
        if (settings.timeMachine && cfg.archivePerBatch > 0) {
          for (const d of candidates.slice(0, cfg.archivePerBatch)) {
            tasks.push(probeArchive(d, settings, banned, visited, sig, sid, cfg));
          }
        }
        return tasks;
      });
      if (winner) return winner;
    }

    if (!outerSignal.aborted) await saveSearchStats(checked, misses, false);
    monitorState.active = false;
    emitMonitor("search-empty", { searchId: sid, checked, misses, aborted: outerSignal.aborted });
    return null;
  } finally {
    if (monitorState.searchId === sid) monitorState.active = false;
    broadcastMonitorState();
  }
}

function invalidatePreload(manual = false) {
  const hadPreload = Boolean(preload.ready || preload.pending);
  preload.gen++;
  preload.ready = null;
  preload.ctrl?.abort();
  preload.ctrl = null;
  preload.pending = null;
  if (hadPreload) {
    emitMonitor(manual ? "preload-cleared" : "preload-invalidated", {});
  }
  broadcastMonitorState();
}

function stopSearch() {
  let stopped = false;
  if (jumpCtrl) {
    jumpCtrl.abort();
    stopped = true;
  }
  if (preload.ctrl) {
    preload.gen++;
    preload.ctrl.abort();
    preload.pending = null;
    preload.ctrl = null;
    stopped = true;
  }
  if (stopped) {
    emitMonitor("search-stopped", {});
    broadcastMonitorState();
  }
}

function startPreload() {
  if (preload.pending || preload.ready) return;
  const gen = preload.gen;
  const ctrl = new AbortController();
  preload.ctrl = ctrl;

  preload.pending = (async () => {
    let hit = null;
    try {
      const settings = await browser.storage.local.get(DEFAULTS);
      if (!settings.preloadEnabled || gen !== preload.gen) return null;
      const cfg = resolveRuntimeCfg(settings);
      emitMonitor("preload-start", {});
      hit = await findSite(settings, ctrl.signal, "preload", cfg);
      if (gen === preload.gen && hit) {
        preload.ready = hit;
        emitMonitor("preload-ready", { url: hit.url, host: hit.host });
      }
      return hit;
    } finally {
      if (gen === preload.gen) {
        preload.pending = null;
        preload.ctrl = null;
        if (!hit && !ctrl.signal.aborted) emitMonitor("preload-end", { found: false });
      }
      broadcastMonitorState();
    }
  })();
  broadcastMonitorState();
}

async function openAndRecord(result, tab, settings, cfg) {
  const { visitedDomains, stats: prevStats } = await browser.storage.local.get({
    visitedDomains: [],
    stats: DEFAULTS.stats
  });

  const patch = {
    stats: { ...DEFAULTS.stats, ...prevStats, totalJumps: (prevStats.totalJumps || 0) + 1 }
  };

  if (settings.noRepeats && result.url) {
    const norm = normalizeUrl(result.url);
    if (!visitedDomains.includes(norm)) {
      visitedDomains.push(norm);
      if (visitedDomains.length > cfg.visitedHistoryLimit) {
        visitedDomains.splice(0, visitedDomains.length - cfg.visitedHistoryLimit);
      }
      patch.visitedDomains = visitedDomains;
    }
  }

  await browser.storage.local.set(patch);

  const url = settings.googleTranslate
    ? buildTranslateUrl(result.url, settings.translateLang)
    : result.url;

  if (settings.openInCurrentTab && tab?.id) {
    try {
      await browser.tabs.update(tab.id, { url });
      return;
    } catch {}
  }
  await browser.tabs.create({ url });
}

async function performJump(tab) {
  if (jumping) return;
  jumping = true;
  const ctrl = new AbortController();
  jumpCtrl = ctrl;

  try {
    const settings = await browser.storage.local.get(DEFAULTS);
    const cfg = resolveRuntimeCfg(settings);
    maxMonitorHistory = cfg.monitorMaxHistory;

    if (settings.preloadEnabled && preload.ready) {
      const ready = preload.ready;
      preload.ready = null;
      await browser.browserAction.setBadgeText({ text: "" });
      emitMonitor("jump-preload-hit", { url: ready.url, host: ready.host });
      await openAndRecord(ready, tab, settings, cfg);
      setTimeout(startPreload, cfg.preloadDelayMs);
      return;
    }

    await browser.browserAction.setBadgeBackgroundColor({ color: "#f59e0b" });
    await browser.browserAction.setBadgeText({ text: "..." });
    broadcastMonitorState();

    let result = null;
    if (settings.preloadEnabled && preload.pending) {
      emitMonitor("jump-wait-preload", {});
      result = await preload.pending;
      if (preload.ready) {
        result = preload.ready;
        preload.ready = null;
      }
    }

    if (!result && !ctrl.signal.aborted) {
      result = await findSite(settings, ctrl.signal, "jump", cfg);
    }

    if (ctrl.signal.aborted) {
      await browser.browserAction.setBadgeText({ text: "" });
      return;
    }

    if (result) {
      await browser.browserAction.setBadgeText({ text: "" });
      emitMonitor("jump-opened", {
        url: result.url,
        host: result.host,
        translated: settings.googleTranslate
      });
      await openAndRecord(result, tab, settings, cfg);
      if (settings.preloadEnabled) setTimeout(startPreload, cfg.preloadDelayMs);
    } else {
      emitMonitor("jump-failed", {});
      await browser.browserAction.setBadgeBackgroundColor({ color: "#ef4444" });
      await browser.browserAction.setBadgeText({ text: "!" });
      setTimeout(() => browser.browserAction.setBadgeText({ text: "" }), 2500);
    }
  } finally {
    if (jumpCtrl === ctrl) jumpCtrl = null;
    jumping = false;
    broadcastMonitorState();
  }
}

browser.storage.onChanged.addListener((changes) => {
  const keys = Object.keys(changes);
  if (keys.some((k) => PRELOAD_RESET_KEYS.has(k))) invalidatePreload(false);
  if ("uiLang" in changes || "customLocale" in changes) syncMenus(false);
});

if (browser.contextMenus) {
  browser.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === "open-settings") {
      browser.runtime.openOptionsPage();
      return;
    }

    if (info.menuItemId === "open-monitor") {
      openExtensionPage("monitor.html");
      return;
    }

    if (info.menuItemId === "translate-current") {
      if (tab?.id && tab.url && /^https?:\/\//i.test(tab.url)) {
        const { translateLang } = await browser.storage.local.get({ translateLang: "en" });
        await browser.tabs.update(tab.id, { url: buildTranslateUrl(tab.url, translateLang) });
      }
      return;
    }

    if (info.menuItemId === "ban-and-jump") {
      if (tab?.url && /^https?:\/\//i.test(tab.url)) {
        const host = extractTargetHost(tab.url);
        if (host) {
          const { bannedDomains } = await browser.storage.local.get({ bannedDomains: [] });
          if (!bannedDomains.includes(host)) {
            bannedDomains.unshift(host);
            await browser.storage.local.set({ bannedDomains });
          }
          if (preload.ready?.host === host) invalidatePreload(false);
        }
      }
      performJump(tab);
    }
  });
}

browser.browserAction.onClicked.addListener(performJump);

syncMenus(true);