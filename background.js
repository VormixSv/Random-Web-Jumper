const DEV_DEFAULTS = {
  probeTimeoutMs: 3000,
  ipHttpsTimeoutMs: 1800,
  ipHttpTimeoutMs: 2000,
  deepTimeoutMs: 2200,
  cdxTimeoutMs: 4500,
  ctListTimeoutMs: 3500,
  ctSthTimeoutMs: 2500,
  ctEntriesTimeoutMs: 3500,
  jumpGraceMinMs: 400,
  jumpGraceMaxMs: 900,
  jumpMaxCandidates: 5,
  preloadTimeoutMinMs: 2500,
  preloadTimeoutMaxMs: 5500,
  retryDelayMs: 400,
  retryMaxAttempts: 0,
  genBatchSize: 10,
  genMaxBatches: 14,
  genMinLength: 2,
  genMaxLength: 10,
  genAllowDigits: true,
  genAllowHyphens: true,
  genHttpFallback: false,
  customWords: "",
  customWordsReplace: false,
  ipBatchSize: 16,
  ipMaxBatches: 16,
  ipTryHttpFirst: false,
  ipHttpFallback: true,
  sslChunkSize: 10,
  sslRounds: 2,
  sslMaxLogs: 6,
  sslLogConcurrency: 0,
  sslLogType: "all",
  sslTargetCount: 15,
  sslEntriesPerLog: 30,
  sslMaxOffset: 0,
  sslMaxSubdomainDots: 0,
  sslFilterInfraSubdomains: false,
  sslUseApexDomain: false,
  ctLogCacheMinutes: 60,
  minHtmlLength: 400,
  minVisibleTextLength: 0,
  htmlReadLimit: 16384,
  maxClientRedirects: 2,
  deepReadLimit: 49152,
  deepMaxCandidates: 60,
  deepMaxTries: 1,
  deepSkipRootFallback: false,
  requireHtmlTag: true,
  skipParkedFilter: false,
  skipEmptyPageFilter: false,
  skipBlockedRedirects: false,
  customStopWords: "",
  customParkedPhrases: "",
  archiveYearFrom: 1998,
  archiveYearTo: 2015,
  archivePerBatch: 2,
  archiveForSsl: false,
  customTlds: "",
  visitedHistoryLimit: 5000,
  jumpHistoryLimit: 100,
  preloadDelayMs: 300,
  preloadOnSettingsChange: false,
  monitorMaxHistory: 250
};

const DEFAULTS = {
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
  devOptions: { ...DEV_DEFAULTS },
  visitedDomains: [],
  bannedDomains: [],
  jumpHistory: [],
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

const SECOND_LEVEL_TLDS = new Set([
  "co", "com", "org", "net", "edu", "gov", "ac", "ne", "or", "go",
  "in", "id", "firm", "gen", "ind", "ltd", "plc", "sch", "mil"
]);

const INFRA_SUBDOMAINS = new Set([
  "mail", "webmail", "cpanel", "whm", "autodiscover", "autoconfig", "ftp", "sftp",
  "smtp", "imap", "pop", "pop3", "mx", "ns", "ns1", "ns2", "ns3", "ns4", "dns",
  "vpn", "remote", "citrix", "owa", "exchange", "localhost", "intranet", "internal",
  "staging", "api", "cdn", "static", "assets", "status", "monitor", "metrics",
  "grafana", "kibana", "jenkins", "gitlab", "admin", "panel", "plesk",
  "directadmin", "phpmyadmin", "sso", "auth", "oauth", "cpcontacts", "cpcalendars"
]);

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

const REDIRECT_TITLE_RE = /^(?:redirect(?:ing)?|forwarding|please\s+wait|one\s+moment|just\s+a\s+moment|переадресация|перенаправление)[\s.…!]*$/i;
const REDIRECT_BODY_RE = /\b(?:redirecting|you are being redirected|you will be redirected|please wait while we redirect|click here if(?: you are)? not redirected)\b/i;
const META_REFRESH_RE = /<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/i;
const JS_REDIRECT_RE = /(?:window\.|self\.|top\.|document\.)?location(?:\.href|\.replace|\.assign)?\s*[=(]/i;
const META_REFRESH_URL_RE = /<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*content\s*=\s*["'][^"']*?\burl\s*=\s*(?:"([^"]+)"|'([^']+)'|([^"'\s;>]+))/i;
const META_REFRESH_URL_REV_RE = /<meta\b[^>]*content\s*=\s*["'][^"']*?\burl\s*=\s*(?:"([^"]+)"|'([^']+)'|([^"'\s;>]+))[^>]*http-equiv\s*=\s*["']?refresh["']?/i;
const JS_REDIRECT_URL_RE = /(?:window\.|self\.|top\.|document\.)?location(?:\.href|\.replace|\.assign)?\s*(?:=|\()\s*(["'])([^"'\s<>]+)\1/i;

const CF_CHALLENGE_HTML_RE = /\/cdn-cgi\/challenge-platform\/|_cf_chl_opt\b|cf-browser-verification|id=["']challenge-running["']|id=["']challenge-form["']/i;
const CF_HARD_BLOCK_RE = /sorry,\s*you have been blocked|cf-error-details|error\s*10(?:15|20)|unable to access/i;

const NSFW_HOST_RE = /(porn|xxx|sex|hentai|xnxx|xvideos|xhamster|redtube|youporn|onlyfans|chaturbate|stripchat|camsoda|erotic|escort|casino|betting|gambling|sportsbook|bet365|betway|pokerstars|bovada|1xbet|vulkan|javhd|putaria|ficken)/i;

const NSFW_WORD_RE = /(?<!\p{L})(?:porn|porno|pornograf[ií]a|pornographie|xxx|hentai|nsfw|erotica|escort|chaturbate|onlyfans|online casino|gambling|sportsbook|apuestas deportivas|casino en l[ií]nea|juegos de azar|videos porno|sexo gratis|apostas esportivas|cassino online|paris sportifs|jeux d'argent|gl[uü]cksspiel|sportwetten|scommesse sportive|kasyno online|zak[lł]ady bukmacherskie|canl[iı] bahis|bahis sitesi|порно|казино онлайн|онлайн казино|ставки на спорт|افلام سكس|مواقع اباحية|كازينو اون لاين)(?!\p{L})/iu;

const NSFW_CJK_RE = /アダルトビデオ|エロ動画|無修正|オンラインカジノ|裏ビデオ|AV女優|風俗案内|成人视频|色情网站|在线赌场|网上赌博|博彩平台|성인사이트|야동|온라인카지노|스포츠토토|음란물/i;

const MENU_ITEMS = [
  ["jump-back", "menuBack"],
  ["translate-current", "menuTranslate"],
  ["ban-and-jump", "menuBan"],
  ["open-monitor", "menuMonitor"],
  ["open-settings", "menuSettings"]
];

const PRELOAD_RESET_KEYS = new Set([
  "sourceMode", "randomness", "region", "regionZones", "preloadEnabled",
  "noRepeats", "deepJump", "timeMachine", "uncensored", "allowCloudflare",
  "filterRedirects", "domainKeywordEnabled", "domainKeyword",
  "bannedDomains", "devMode", "devOptions"
]);

const SAN_OID = [0x06, 0x03, 0x55, 0x1d, 0x11];

const ctLogCache = { logs: null, fetchedAt: 0 };
const preload = { ready: null, pending: null, ctrl: null, gen: 0 };
const activeTestCtrls = new Set();
let preloadTimer = null;
let jumping = false;
let jumpCtrl = null;
let cachedRetryUntilFound = false;
let activeJumpRetry = false;
let activePreloadFlush = null;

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
  keyword: "",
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

const randInt = (min, max) => {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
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

function parseCustomWords(raw) {
  if (!raw || typeof raw !== "string") return [];
  return [...new Set(
    raw.toLowerCase()
      .split(/[,;\n]+/)
      .map((s) => s.trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, ""))
      .filter((s) => s.length >= 1 && s.length <= 40)
  )];
}

function parseCommaList(raw) {
  if (!raw || typeof raw !== "string") return [];
  return [...new Set(
    raw.toLowerCase()
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
  )];
}

function normalizeDomainKeyword(raw) {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9.-]/g, "")
    .replace(/^[.-]+|[.-]+$/g, "");
}

function getActiveDomainKeywords(settings) {
  if (!settings?.domainKeywordEnabled || typeof settings.domainKeyword !== "string") return [];
  const groups = [];
  for (const orPart of settings.domainKeyword.split(/(?:,|(?<=^|\s)OR(?=$|\s))/)) {
    const orTrimmed = orPart.trim();
    if (!orTrimmed || orTrimmed === "OR") continue;

    const terms = [];
    const seen = new Set();
    for (const andPart of orTrimmed.split(/(?<=^|\s)AND(?=$|\s)/)) {
      const trimmed = andPart.trim();
      if (!trimmed || trimmed === "AND") continue;
      const clean = normalizeDomainKeyword(trimmed);
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        terms.push(clean);
      }
    }
    if (terms.length) groups.push(terms);
  }
  return groups;
}

function matchesSingleKeyword(clean, body, kw) {
  return kw.includes(".") ? clean.includes(kw) : body.includes(kw);
}

function matchesDomainKeyword(host, keywordGroups) {
  if (!keywordGroups || !keywordGroups.length) return true;
  const clean = normalizeHost(host);
  const lastDot = clean.lastIndexOf(".");
  const body = lastDot > 0 ? clean.slice(0, lastDot) : clean;
  return keywordGroups.some((terms) =>
    terms.every((kw) => matchesSingleKeyword(clean, body, kw))
  );
}

function getRegionTlds(settings) {
  const full = REGION_TLDS[settings.region] || REGION_TLDS.all;
  if (settings.region === "all") return full;
  const saved = settings.regionZones?.[settings.region];
  if (!Array.isArray(saved) || !saved.length) return full;
  const fullSet = new Set(full);
  const valid = saved.filter((z) => fullSet.has(z));
  return valid.length ? valid : full;
}

function hasCustomRegionZones(settings) {
  if (settings.region === "all") return false;
  const full = REGION_TLDS[settings.region];
  if (!full) return false;
  const active = getRegionTlds(settings);
  return active.length < full.length;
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
      ctListTimeoutMs: 3500,
      ctSthTimeoutMs: 2500,
      ctEntriesTimeoutMs: 3500,
      jumpGraceMinMs: 400,
      jumpGraceMaxMs: 900,
      jumpMaxCandidates: 5,
      preloadTimeoutMinMs: 2500,
      preloadTimeoutMaxMs: 5500,
      retryDelayMs: 400,
      retryMaxAttempts: 0,
      genBatchSize: rnd > 70 ? 14 : rnd > 30 ? 10 : 8,
      genMaxBatches: rnd > 70 ? 22 : rnd > 30 ? 14 : 8,
      genMinLength: 2,
      genMaxLength: 10,
      genAllowDigits: true,
      genAllowHyphens: true,
      genHttpFallback: false,
      customWords: [],
      customWordsReplace: false,
      ipBatchSize: 16,
      ipMaxBatches: 16,
      ipTryHttpFirst: false,
      ipHttpFallback: true,
      sslChunkSize: 10,
      sslRounds: 2,
      sslMaxLogs: settings?.region === "all" ? 4 : 7,
      sslLogConcurrency: 0,
      sslLogType: "all",
      sslTargetCount: settings?.region === "all" ? 15 : 8,
      sslEntriesPerLog: 30,
      sslMaxOffset: 0,
      sslMaxSubdomainDots: 0,
      sslFilterInfraSubdomains: false,
      sslUseApexDomain: false,
      ctLogCacheMinutes: 60,
      minHtmlLength: 400,
      minVisibleTextLength: 0,
      htmlReadLimit: 16384,
      maxClientRedirects: 2,
      deepReadLimit: 49152,
      deepMaxCandidates: 60,
      deepMaxTries: 1,
      deepSkipRootFallback: false,
      requireHtmlTag: true,
      skipParkedFilter: false,
      skipEmptyPageFilter: false,
      skipBlockedRedirects: false,
      customStopWords: [],
      customParkedPhrases: [],
      archiveYearFrom: 1998,
      archiveYearTo: 2015,
      archivePerBatch: 2,
      archiveForSsl: false,
      customTlds: [],
      visitedHistoryLimit: 5000,
      jumpHistoryLimit: 100,
      preloadDelayMs: 300,
      preloadOnSettingsChange: false,
      monitorMaxHistory: 250
    };
  }
  const d = { ...DEV_DEFAULTS, ...(settings.devOptions || {}) };
  const yFrom = clampNum(d.archiveYearFrom, 1996, 2026, 1998);
  const yTo = clampNum(d.archiveYearTo, yFrom, 2026, Math.max(yFrom, 2015));
  const jMin = clampNum(d.jumpGraceMinMs, 0, 15000, 400);
  const jMax = clampNum(d.jumpGraceMaxMs, jMin, 15000, Math.max(jMin, 900));
  const pMin = clampNum(d.preloadTimeoutMinMs, 500, 30000, 2500);
  const pMax = clampNum(d.preloadTimeoutMaxMs, pMin, 30000, Math.max(pMin, 5500));
  const gMin = clampNum(d.genMinLength, 1, 30, 2);
  const gMax = clampNum(d.genMaxLength, gMin, 63, Math.max(gMin, 10));
  return {
    devActive: true,
    probeTimeoutMs: clampNum(d.probeTimeoutMs, 300, 60000, 3000),
    ipHttpsTimeoutMs: clampNum(d.ipHttpsTimeoutMs, 300, 60000, 1800),
    ipHttpTimeoutMs: clampNum(d.ipHttpTimeoutMs, 300, 60000, 2000),
    deepTimeoutMs: clampNum(d.deepTimeoutMs, 300, 60000, 2200),
    cdxTimeoutMs: clampNum(d.cdxTimeoutMs, 500, 60000, 4500),
    ctListTimeoutMs: clampNum(d.ctListTimeoutMs, 500, 60000, 3500),
    ctSthTimeoutMs: clampNum(d.ctSthTimeoutMs, 500, 60000, 2500),
    ctEntriesTimeoutMs: clampNum(d.ctEntriesTimeoutMs, 500, 60000, 3500),
    jumpGraceMinMs: jMin,
    jumpGraceMaxMs: jMax,
    jumpMaxCandidates: clampNum(d.jumpMaxCandidates, 1, 60, 5),
    preloadTimeoutMinMs: pMin,
    preloadTimeoutMaxMs: pMax,
    retryDelayMs: clampNum(d.retryDelayMs, 0, 30000, 400),
    retryMaxAttempts: clampNum(d.retryMaxAttempts, 0, 500, 0),
    genBatchSize: clampNum(d.genBatchSize, 1, 80, 10),
    genMaxBatches: clampNum(d.genMaxBatches, 1, 150, 14),
    genMinLength: gMin,
    genMaxLength: gMax,
    genAllowDigits: d.genAllowDigits !== false,
    genAllowHyphens: d.genAllowHyphens !== false,
    genHttpFallback: Boolean(d.genHttpFallback),
    customWords: parseCustomWords(d.customWords),
    customWordsReplace: Boolean(d.customWordsReplace),
    ipBatchSize: clampNum(d.ipBatchSize, 1, 80, 16),
    ipMaxBatches: clampNum(d.ipMaxBatches, 1, 150, 16),
    ipTryHttpFirst: Boolean(d.ipTryHttpFirst),
    ipHttpFallback: d.ipHttpFallback !== false,
    sslChunkSize: clampNum(d.sslChunkSize, 1, 60, 10),
    sslRounds: clampNum(d.sslRounds, 1, 30, 2),
    sslMaxLogs: clampNum(d.sslMaxLogs, 1, 30, 6),
    sslLogConcurrency: clampNum(d.sslLogConcurrency, 0, 16, 0),
    sslLogType: d.sslLogType === "rfc6962" || d.sslLogType === "tiled" ? d.sslLogType : "all",
    sslTargetCount: clampNum(d.sslTargetCount, 1, 200, 15),
    sslEntriesPerLog: clampNum(d.sslEntriesPerLog, 5, 256, 30),
    sslMaxOffset: clampNum(d.sslMaxOffset, 0, 50000000, 0),
    sslMaxSubdomainDots: clampNum(d.sslMaxSubdomainDots, 0, 10, 0),
    sslFilterInfraSubdomains: Boolean(d.sslFilterInfraSubdomains),
    sslUseApexDomain: Boolean(d.sslUseApexDomain),
    ctLogCacheMinutes: clampNum(d.ctLogCacheMinutes, 0, 1440, 60),
    minHtmlLength: clampNum(d.minHtmlLength, 0, 100000, 400),
    minVisibleTextLength: clampNum(d.minVisibleTextLength, 0, 50000, 0),
    htmlReadLimit: clampNum(d.htmlReadLimit, 512, 524288, 16384),
    maxClientRedirects: clampNum(d.maxClientRedirects, 0, 10, 2),
    deepReadLimit: clampNum(d.deepReadLimit, 1024, 1048576, 49152),
    deepMaxCandidates: clampNum(d.deepMaxCandidates, 1, 500, 60),
    deepMaxTries: clampNum(d.deepMaxTries, 1, 10, 1),
    deepSkipRootFallback: Boolean(d.deepSkipRootFallback),
    requireHtmlTag: d.requireHtmlTag !== false,
    skipParkedFilter: Boolean(d.skipParkedFilter),
    skipEmptyPageFilter: Boolean(d.skipEmptyPageFilter),
    skipBlockedRedirects: Boolean(d.skipBlockedRedirects),
    customStopWords: parseCommaList(d.customStopWords),
    customParkedPhrases: parseCommaList(d.customParkedPhrases),
    archiveYearFrom: yFrom,
    archiveYearTo: yTo,
    archivePerBatch: clampNum(d.archivePerBatch, 0, 40, 2),
    archiveForSsl: Boolean(d.archiveForSsl),
    customTlds: parseCustomTlds(d.customTlds),
    visitedHistoryLimit: clampNum(d.visitedHistoryLimit, 50, 50000, 5000),
    jumpHistoryLimit: clampNum(d.jumpHistoryLimit, 10, 2000, 100),
    preloadDelayMs: clampNum(d.preloadDelayMs, 0, 15000, 300),
    preloadOnSettingsChange: Boolean(d.preloadOnSettingsChange),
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

function waitAbortable(signal, ms) {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve(false);
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(true);
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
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

async function getText(url, parentSignal, timeoutMs) {
  const link = linkedAbort(parentSignal, timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      signal: link.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    link.dispose();
  }
}

async function fetchTileBytes(url, parentSignal, timeoutMs) {
  const link = linkedAbort(parentSignal, timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      signal: link.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b && typeof DecompressionStream === "function") {
      const ds = new DecompressionStream("gzip");
      const stream = new Blob([buf]).stream().pipeThrough(ds);
      buf = new Uint8Array(await new Response(stream).arrayBuffer());
    }
    return buf;
  } finally {
    link.dispose();
  }
}

const normalizeHost = (host) => host.toLowerCase().replace(/^www\./, "");

function toApexDomain(host) {
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return host;
  const tld = parts[parts.length - 1];
  const sld = parts[parts.length - 2];
  if (tld.length === 2 && SECOND_LEVEL_TLDS.has(sld) && parts.length >= 4) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}

function hasInfraSubdomain(host) {
  const parts = host.split(".");
  if (parts.length <= 2) return false;
  for (let i = 0; i < parts.length - 2; i++) {
    if (INFRA_SUBDOMAINS.has(parts[i])) return true;
  }
  return false;
}

function countDots(host) {
  let c = 0;
  for (let i = 0; i < host.length; i++) {
    if (host.charCodeAt(i) === 46) c++;
  }
  return c;
}

function findMatchedStopWord(text, cfg) {
  if (!cfg?.customStopWords?.length || !text) return "";
  const lower = text.toLowerCase();
  for (const w of cfg.customStopWords) {
    if (lower.includes(w)) return w;
  }
  return "";
}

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

function canTryHost(host, settings, banned, visited, activeKeywordGroups = [], cfg = null) {
  if (!isHostAllowed(host, settings, banned)) return false;
  if (findMatchedStopWord(host, cfg)) return false;
  if (activeKeywordGroups.length && settings.sourceMode !== "ip" && !matchesDomainKeyword(host, activeKeywordGroups)) {
    return false;
  }
  if (settings.noRepeats && !settings.deepJump && !settings.timeMachine) {
    return !visited.has(`https://${host}/`);
  }
  return true;
}

const isNsfwHtml = (html) => NSFW_WORD_RE.test(html) || NSFW_CJK_RE.test(html);

function isCloudflareChallenge(res, html) {
  const mitigated = (res.headers.get("cf-mitigated") || "").toLowerCase();
  const server = (res.headers.get("server") || "").toLowerCase();
  const hasCfSignal = mitigated === "challenge" || server.includes("cloudflare");
  if (!hasCfSignal && !CF_CHALLENGE_HTML_RE.test(html)) {
    return false;
  }
  if (CF_CHALLENGE_HTML_RE.test(html)) {
    return !CF_HARD_BLOCK_RE.test(html);
  }
  if (mitigated === "challenge") {
    return !CF_HARD_BLOCK_RE.test(html);
  }
  return false;
}

function extractVisibleText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(?:script|style|noscript|svg)\b[\s\S]*$/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isParkingLander(resUrl, html) {
  let path = "";
  try {
    path = new URL(resUrl).pathname.toLowerCase().replace(/\/+$/, "");
  } catch {
    return false;
  }
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*)/i);
  const targetHtml = bodyMatch ? bodyMatch[1] : html;
  const visibleLen = extractVisibleText(targetHtml).length;

  if (path === "/lander") {
    return visibleLen < 200 || /godaddy|afternic|parking|secureserver|wsimg|sedoparking|bodis/i.test(html);
  }
  if (visibleLen < 120 && /['"`]\/lander(?:[?/#]|['"`])/i.test(html) && JS_REDIRECT_RE.test(html)) {
    return true;
  }
  return false;
}

function extractClientRedirect(html, baseUrl) {
  let raw = "";
  const metaMatch = html.match(META_REFRESH_URL_RE) || html.match(META_REFRESH_URL_REV_RE);
  if (metaMatch) {
    raw = metaMatch[1] || metaMatch[2] || metaMatch[3] || "";
  } else {
    const jsMatch = html.match(JS_REDIRECT_URL_RE);
    if (jsMatch) raw = jsMatch[2] || "";
  }
  raw = raw.trim();
  if (!raw || /^(?:javascript|data|mailto|about):/i.test(raw)) return null;
  try {
    const resolved = new URL(raw.replace(/&amp;/gi, "&"), baseUrl);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return null;
    return resolved.href;
  } catch {
    return null;
  }
}

function detectStubPage(html, readLimit, bodyMatch, targetHtml, visible, cfg) {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? titleMatch[1].replace(/&hellip;|&#8230;/gi, "...").replace(/\s+/g, " ").trim()
    : "";
  if (title && REDIRECT_TITLE_RE.test(title)) {
    return "redirect-stub";
  }

  if (!bodyMatch && html.length >= readLimit - 200) {
    if (META_REFRESH_RE.test(html)) {
      return "redirect-stub";
    }
    return null;
  }

  if (visible.length < 250 && META_REFRESH_RE.test(html)) {
    return "redirect-stub";
  }
  if (visible.length < 180 && REDIRECT_BODY_RE.test(visible)) {
    return "redirect-stub";
  }
  if (visible.length < 120 && JS_REDIRECT_RE.test(html)) {
    return "redirect-stub";
  }

  const completeBody = html.length < readLimit - 200 || /<\/body>/i.test(targetHtml);
  if (
    !cfg.skipEmptyPageFilter &&
    completeBody &&
    visible.length === 0 &&
    !/<(?:img|video|audio|canvas|iframe|embed|object)\b/i.test(targetHtml) &&
    !/<script\b[^>]*\bsrc\s*=/i.test(html)
  ) {
    return "empty-page";
  }
  return null;
}

async function getStrings() {
  const fallback = {
    actionTooltip: "Jump to a random website (Right-click for settings)",
    menuBack: "Back to previous site",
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

async function syncBackMenu(hasHistory) {
  if (!browser.contextMenus) return;
  try {
    await browser.contextMenus.update("jump-back", { enabled: Boolean(hasHistory) });
  } catch {}
}

async function syncMenus(rebuild) {
  const t = await getStrings();
  await browser.browserAction.setTitle({ title: t.actionTooltip });
  if (!browser.contextMenus) return;
  const { jumpHistory } = await browser.storage.local.get({ jumpHistory: [] });
  const hasHistory = Array.isArray(jumpHistory) && jumpHistory.length > 0;
  if (rebuild) await browser.contextMenus.removeAll();
  for (const [id, key] of MENU_ITEMS) {
    const props = { title: t[key] };
    if (id === "jump-back") props.enabled = hasHistory;
    if (rebuild) {
      browser.contextMenus.create({ id, contexts: ["browser_action"], ...props });
    } else {
      await browser.contextMenus.update(id, props);
    }
  }
}

function getWordPool(cfg) {
  if (cfg.customWords.length) {
    return cfg.customWordsReplace ? cfg.customWords : [...WORDS, ...cfg.customWords];
  }
  return WORDS;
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

function makeChaosName(allowLong, cfg) {
  let len;
  if (cfg.genMinLength === 2 && cfg.genMaxLength === 10) {
    const lengths = allowLong ? [2, 3, 3, 4, 4, 4, 5, 5, 6, 7, 8, 9, 10] : [2, 3, 3, 4, 4, 5];
    len = pick(lengths);
  } else {
    len = randInt(cfg.genMinLength, cfg.genMaxLength);
  }
  const alphabet = cfg.genAllowDigits && Math.random() < 0.2
    ? "abcdefghijklmnopqrstuvwxyz0123456789"
    : "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < len; i++) {
    if (cfg.genAllowHyphens && i > 0 && i < len - 1 && len >= 5 && Math.random() < 0.06 && out[i - 1] !== "-") {
      out += "-";
    } else {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return out;
}

function makeWordCombo(wordPool, cfg) {
  const r = Math.random();
  const hyph = cfg.genAllowHyphens && Math.random() < 0.25 ? "-" : "";
  if (r < 0.65) return `${pick(wordPool)}${hyph}${pick(wordPool)}`;
  if (r < 0.85 && cfg.genAllowDigits) return `${pick(wordPool)}${Math.floor(Math.random() * 999)}`;
  return pick(wordPool);
}

function pickNameByChaos(rnd, wordPool, cfg) {
  const r = Math.random() * 100;
  if (rnd <= 25) return r < 80 ? makeWordCombo(wordPool, cfg) : makeSyllableWord();
  if (rnd <= 60) return r < 35 ? makeWordCombo(wordPool, cfg) : r < 82 ? makeSyllableWord() : makeChaosName(false, cfg);
  if (rnd <= 85) return r < 10 ? makeWordCombo(wordPool, cfg) : r < 55 ? makeSyllableWord() : makeChaosName(true, cfg);
  return r < 15 ? makeSyllableWord() : makeChaosName(true, cfg);
}

function makeNameWithKeyword(kw, rnd, wordPool, cfg) {
  const labelKw = kw.replace(/\./g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  if (!labelKw) return pickNameByChaos(rnd, wordPool, cfg);

  const pickPart = () => {
    const r = Math.random() * 100;
    if (rnd <= 25) return r < 82 ? pick(wordPool) : makeSyllableWord();
    if (rnd <= 60) return r < 40 ? pick(wordPool) : r < 82 ? makeSyllableWord() : makeChaosName(false, cfg);
    if (rnd <= 85) return r < 15 ? pick(wordPool) : r < 55 ? makeSyllableWord() : makeChaosName(true, cfg);
    return r < 20 ? makeSyllableWord() : makeChaosName(true, cfg);
  };

  const hyph = (prob) => (cfg.genAllowHyphens && Math.random() < prob ? "-" : "");
  const roll = Math.random();
  let out;
  if (roll < 0.06) {
    out = labelKw;
  } else if (roll < 0.38) {
    out = `${labelKw}${hyph(0.25)}${pickPart()}`;
  } else if (roll < 0.70) {
    out = `${pickPart()}${hyph(0.25)}${labelKw}`;
  } else if (roll < 0.86 && cfg.genAllowDigits) {
    const num = Math.floor(Math.random() * (rnd > 60 ? 9999 : 999));
    out = Math.random() < 0.7 ? `${labelKw}${num}` : `${num}${labelKw}`;
  } else {
    out = `${pickPart()}${hyph(0.2)}${labelKw}${hyph(0.2)}${pickPart()}`;
  }

  out = out.replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  if (out.length > 63) out = labelKw;
  return out || labelKw;
}

function makeNameWithKeywordGroup(terms, rnd, wordPool, cfg) {
  if (terms.length === 1) {
    return makeNameWithKeyword(terms[0], rnd, wordPool, cfg);
  }

  const cleanTerms = terms
    .map((kw) => kw.replace(/\./g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30))
    .filter(Boolean);
  if (!cleanTerms.length) return pickNameByChaos(rnd, wordPool, cfg);
  if (cleanTerms.length === 1) return makeNameWithKeyword(cleanTerms[0], rnd, wordPool, cfg);

  const pickPart = () => {
    const r = Math.random() * 100;
    if (rnd <= 25) return r < 82 ? pick(wordPool) : makeSyllableWord();
    if (rnd <= 60) return r < 40 ? pick(wordPool) : r < 82 ? makeSyllableWord() : makeChaosName(false, cfg);
    if (rnd <= 85) return r < 15 ? pick(wordPool) : r < 55 ? makeSyllableWord() : makeChaosName(true, cfg);
    return r < 20 ? makeSyllableWord() : makeChaosName(true, cfg);
  };

  const hyph = (prob) => (cfg.genAllowHyphens && Math.random() < prob ? "-" : "");
  const ordered = shuffle(cleanTerms);
  let base = ordered[0];
  for (let i = 1; i < ordered.length; i++) {
    base += `${hyph(0.35)}${ordered[i]}`;
  }

  const roll = Math.random();
  let out = base;
  if (roll < 0.30) {
    out = base;
  } else if (roll < 0.58) {
    out = `${base}${hyph(0.25)}${pickPart()}`;
  } else if (roll < 0.82) {
    out = `${pickPart()}${hyph(0.25)}${base}`;
  } else if (cfg.genAllowDigits) {
    const num = Math.floor(Math.random() * (rnd > 60 ? 9999 : 999));
    out = Math.random() < 0.7 ? `${base}${num}` : `${num}${base}`;
  } else {
    out = `${ordered[0]}${hyph(0.25)}${pickPart()}${hyph(0.25)}${ordered.slice(1).join(hyph(0.25))}`;
  }

  out = out.replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  if (out.length > 63) {
    out = ordered.join("").replace(/-+/g, "-").replace(/^-+|-+$/g, "").slice(0, 63);
  }
  return out || cleanTerms[0];
}

function generateDomain(settings, cfg, activeKeywordGroups = []) {
  const wordPool = getWordPool(cfg);
  let name;
  if (activeKeywordGroups.length) {
    const poolGroups = settings.uncensored
      ? activeKeywordGroups
      : activeKeywordGroups.filter((group) => group.every((kw) => !NSFW_HOST_RE.test(kw)));
    const chosenGroup = poolGroups.length ? pick(poolGroups) : pick(activeKeywordGroups);
    name = makeNameWithKeywordGroup(chosenGroup, settings.randomness, wordPool, cfg);
  } else {
    name = pickNameByChaos(settings.randomness, wordPool, cfg);
  }

  if (cfg.customTlds.length > 0) {
    return `${name}.${pick(cfg.customTlds)}`;
  }
  const pool = getRegionTlds(settings);
  const tld = settings.region === "all" && settings.randomness < 30 && Math.random() < 0.55
    ? pick(CLASSIC_MIX_TLDS)
    : pick(pool);
  return `${name}.${tld}`;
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

    if (!candidates.size) return cfg.deepSkipRootFallback ? null : baseUrl;
    const toTry = shuffle([...candidates]).slice(0, cfg.deepMaxTries);
    for (const candidateUrl of toTry) {
      if (parentSignal?.aborted) break;
      const link = linkedAbort(parentSignal, cfg.deepTimeoutMs);
      try {
        const res = await fetch(candidateUrl, {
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
      } catch {} finally {
        link.dispose();
      }
    }
  } catch {}
  return cfg.deepSkipRootFallback ? null : baseUrl;
}

async function probeUrl(url, settings, banned, visited, batchSignal, timeoutMs, searchId, cfg) {
  const link = linkedAbort(batchSignal, timeoutMs);
  const startedAt = Date.now();
  let failReason = null;
  let failDetail = "";
  let currentUrl = url;
  let lastFinalUrl = url;
  let lastHtmlBytes = 0;
  let lastVisibleChars = 0;
  const seenChain = new Set([normalizeUrl(url)]);
  emitMonitor("probe-start", { searchId, url });
  try {
    const initHost = extractTargetHost(currentUrl);
    if (!isHostAllowed(initHost, settings, banned)) {
      failReason = "host-filtered";
      failDetail = initHost;
      throw new Error();
    }
    const initStop = findMatchedStopWord(initHost, cfg);
    if (initStop) {
      failReason = "stop-word";
      failDetail = initStop;
      throw new Error();
    }

    for (let hop = 0; hop <= cfg.maxClientRedirects; hop++) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "follow",
        credentials: "omit",
        cache: "no-store",
        signal: link.signal
      });
      lastFinalUrl = res.url || currentUrl;

      const ct = (res.headers.get("content-type") || "").toLowerCase();
      const mitigated = (res.headers.get("cf-mitigated") || "").toLowerCase();
      const server = (res.headers.get("server") || "").toLowerCase();
      const maybeCf =
        settings.allowCloudflare &&
        (res.status === 403 || res.status === 503 || res.status === 429) &&
        ct.includes("text/html") &&
        (mitigated === "challenge" || server.includes("cloudflare"));

      if (!res.ok && !maybeCf) {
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
      const hostStop = findMatchedStopWord(host, cfg);
      if (hostStop) {
        failReason = "stop-word";
        failDetail = hostStop;
        throw new Error();
      }

      if (!ct.includes("text/html")) {
        failReason = "non-html";
        failDetail = ct || "unknown";
        throw new Error();
      }

      const readLimit = settings.deepJump ? cfg.deepReadLimit : cfg.htmlReadLimit;
      const html = await readBodyHead(res, readLimit);
      lastHtmlBytes = html.length;
      const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*)/i);
      const targetHtml = bodyMatch ? bodyMatch[1] : html;
      const visible = extractVisibleText(targetHtml);
      lastVisibleChars = (!bodyMatch && html.length >= readLimit - 200) ? 0 : visible.length;

      const cfChallenge = isCloudflareChallenge(res, html);

      if (!res.ok && !cfChallenge) {
        failReason = "http";
        failDetail = String(res.status);
        throw new Error();
      }

      if (cfChallenge) {
        if (!settings.allowCloudflare) {
          failReason = "cloudflare";
          throw new Error();
        }
        if (!isUrlUnseen(res.url, settings, visited)) {
          failReason = "visited";
          failDetail = res.url;
          throw new Error();
        }
        const elapsed = Date.now() - startedAt;
        emitMonitor("probe-ok", {
          searchId,
          url,
          destUrl: res.url,
          host,
          ms: elapsed,
          bytes: html.length,
          cfChallenge: true
        });
        return {
          url: res.url,
          host,
          cfChallenge: true,
          ms: elapsed,
          bytes: html.length,
          visibleChars: lastVisibleChars
        };
      }

      const stubReason = detectStubPage(html, readLimit, bodyMatch, targetHtml, visible, cfg);
      const nextUrl = hop < cfg.maxClientRedirects ? extractClientRedirect(html, res.url) : null;

      if (nextUrl && (html.length < cfg.minHtmlLength || stubReason === "redirect-stub")) {
        const nextNorm = normalizeUrl(nextUrl);
        if (seenChain.has(nextNorm)) {
          if (settings.filterRedirects) {
            failReason = "redirect-stub";
            throw new Error();
          }
        } else {
          const nextHost = extractTargetHost(nextUrl);
          if (!isHostAllowed(nextHost, settings, banned)) {
            failReason = "host-filtered";
            failDetail = nextHost;
            throw new Error();
          }
          const nextStop = findMatchedStopWord(nextHost, cfg);
          if (nextStop) {
            failReason = "stop-word";
            failDetail = nextStop;
            throw new Error();
          }
          if (!cfg.skipBlockedRedirects && BLOCKED_REDIRECT_HOSTS.some((h) => nextUrl.toLowerCase().includes(h))) {
            failReason = "blocked-redirect";
            failDetail = nextUrl;
            throw new Error();
          }
          seenChain.add(nextNorm);
          emitMonitor("probe-redirect", { searchId, url, fromUrl: res.url, nextUrl });
          currentUrl = nextUrl;
          continue;
        }
      }

      const allowUnresolvedRedirect = !settings.filterRedirects && stubReason === "redirect-stub";

      if (!allowUnresolvedRedirect && html.length < cfg.minHtmlLength) {
        failReason = "too-short";
        failDetail = String(html.length);
        throw new Error();
      }
      if (!allowUnresolvedRedirect && cfg.minVisibleTextLength > 0 && lastVisibleChars < cfg.minVisibleTextLength) {
        failReason = "low-text";
        failDetail = String(lastVisibleChars);
        throw new Error();
      }

      const lower = html.toLowerCase();
      if (!allowUnresolvedRedirect && cfg.requireHtmlTag && !lower.includes("<html") && !lower.includes("<!doctype")) {
        failReason = "not-html";
        throw new Error();
      }
      if (
        !cfg.skipParkedFilter &&
        (PARKED_PHRASES.some((p) => lower.includes(p)) ||
          cfg.customParkedPhrases.some((p) => lower.includes(p)))
      ) {
        failReason = "parked";
        throw new Error();
      }
      if (!cfg.skipParkedFilter && isParkingLander(res.url, html)) {
        failReason = "parked";
        throw new Error();
      }
      if (stubReason && !allowUnresolvedRedirect) {
        failReason = stubReason;
        throw new Error();
      }
      if (!settings.uncensored && isNsfwHtml(html)) {
        failReason = "nsfw";
        throw new Error();
      }
      const htmlStop = findMatchedStopWord(lower, cfg);
      if (htmlStop) {
        failReason = "stop-word";
        failDetail = htmlStop;
        throw new Error();
      }

      let dest = res.url;
      if (settings.deepJump && !allowUnresolvedRedirect) {
        dest = await pickSubpage(res.url, html, link.signal, settings, visited, cfg);
        if (!dest) {
          failReason = "deep-miss";
          throw new Error();
        }
      }

      if (!isUrlUnseen(dest, settings, visited)) {
        failReason = "visited";
        failDetail = dest;
        throw new Error();
      }
      if (settings.deepJump && dest !== res.url) {
        emitMonitor("probe-deep", { searchId, url, rootUrl: res.url, destUrl: dest });
      }
      const elapsed = Date.now() - startedAt;
      emitMonitor("probe-ok", {
        searchId,
        url,
        destUrl: dest,
        host,
        ms: elapsed,
        bytes: html.length,
        cfChallenge: false
      });
      return {
        url: dest,
        host,
        cfChallenge: false,
        ms: elapsed,
        bytes: html.length,
        visibleChars: lastVisibleChars
      };
    }
    failReason = "redirect-stub";
    throw new Error();
  } catch (err) {
    if (!failReason) {
      if (batchSignal?.aborted) failReason = "aborted";
      else if (err?.name === "AbortError") failReason = "timeout";
      else failReason = "network";
    }
    const elapsed = Date.now() - startedAt;
    emitMonitor("probe-fail", {
      searchId,
      url,
      reason: failReason,
      detail: failDetail,
      ms: elapsed
    });
    const outErr = err instanceof Error ? err : new Error();
    outErr.probeMeta = {
      reason: failReason,
      detail: failDetail,
      finalUrl: lastFinalUrl,
      ms: elapsed,
      bytes: lastHtmlBytes,
      visibleChars: lastVisibleChars
    };
    throw outErr;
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
    if (findMatchedStopWord(host, cfg)) {
      failReason = "stop-word";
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
    return { url: dest, host, cfChallenge: false };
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

function extractSanFromBytes(bytes) {
  try {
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

function parseSanOid(b64Leaf) {
  try {
    const bytes = Uint8Array.from(atob(b64Leaf), (c) => c.charCodeAt(0));
    return extractSanFromBytes(bytes);
  } catch {
    return [];
  }
}

function formatTilePath(n) {
  const parts = [];
  let v = Math.floor(n);
  do {
    parts.unshift(String(v % 1000).padStart(3, "0"));
    v = Math.floor(v / 1000);
  } while (v > 0);
  for (let i = 0; i < parts.length - 1; i++) {
    parts[i] = `x${parts[i]}`;
  }
  return parts.join("/");
}

function parseTileSanDomains(buf) {
  const domains = [];
  let p = 0;
  const len = buf.length;

  const u16 = () => {
    if (p + 2 > len) return -1;
    const v = (buf[p] << 8) | buf[p + 1];
    p += 2;
    return v;
  };

  const u24 = () => {
    if (p + 3 > len) return -1;
    const v = (buf[p] << 16) | (buf[p + 1] << 8) | buf[p + 2];
    p += 3;
    return v;
  };

  while (p + 10 <= len) {
    p += 8;
    const entryType = u16();
    if (entryType !== 0 && entryType !== 1) break;

    if (entryType === 1) {
      if (p + 32 > len) break;
      p += 32;
    }

    const certLen = u24();
    if (certLen < 0 || p + certLen > len) break;
    const certSlice = buf.subarray(p, p + certLen);
    p += certLen;

    const extLen = u16();
    if (extLen < 0 || p + extLen > len) break;
    p += extLen;

    if (entryType === 1) {
      const preLen = u24();
      if (preLen < 0 || p + preLen > len) break;
      p += preLen;
    }

    const fpLen = u16();
    if (fpLen < 0 || p + fpLen > len) break;
    p += fpLen;

    for (const d of extractSanFromBytes(certSlice)) {
      domains.push(d);
    }
  }

  return domains;
}

async function getCtLogs(signal, cfg) {
  const now = Date.now();
  const cacheMs = cfg.ctLogCacheMinutes * 60000;
  if (cacheMs > 0 && ctLogCache.logs && now - ctLogCache.fetchedAt < cacheMs) {
    return ctLogCache.logs;
  }

  const fallback = [
    { type: "rfc6962", url: "https://ct.googleapis.com/logs/us1/argon2026h2" },
    { type: "rfc6962", url: "https://ct.googleapis.com/logs/eu1/xenon2026h2" }
  ];

  try {
    const json = await getJson("https://www.gstatic.com/ct/log_list/v3/log_list.json", signal, cfg.ctListTimeoutMs);
    const list = [];
    for (const op of json.operators || []) {
      for (const log of op.logs || []) {
        if (log.log_type !== "test" && log.url && log.state?.usable) {
          list.push({ type: "rfc6962", url: log.url.replace(/\/+$/, "") });
        }
      }
      for (const log of op.tiled_logs || []) {
        const baseUrl = log.monitoring_url || log.url || log.submission_url;
        if (log.log_type !== "test" && baseUrl && log.state?.usable) {
          list.push({ type: "tiled", url: baseUrl.replace(/\/+$/, "") });
        }
      }
    }
    if (list.length) {
      if (cacheMs > 0) {
        ctLogCache.logs = list;
        ctLogCache.fetchedAt = now;
      } else {
        ctLogCache.logs = null;
        ctLogCache.fetchedAt = 0;
      }
      return list;
    }
  } catch {}
  return fallback;
}

async function fetchCtDomains(settings, banned, visited, signal, searchId, cfg, activeKeywordGroups = []) {
  emitMonitor("ssl-logs-start", { searchId, region: settings.region });
  let logs = shuffle(await getCtLogs(signal, cfg));
  if (cfg.sslLogType !== "all") {
    const filtered = logs.filter((l) => l.type === cfg.sslLogType);
    if (filtered.length) logs = filtered;
  }

  const allowedTlds = cfg.customTlds.length > 0
    ? new Set(cfg.customTlds)
    : settings.region === "all" && !hasCustomRegionZones(settings)
      ? null
      : new Set(getRegionTlds(settings));
  const found = new Set();
  const hasKw = activeKeywordGroups.length > 0;
  const maxLogs = hasKw && !cfg.devActive ? Math.max(cfg.sslMaxLogs, 16) : cfg.sslMaxLogs;
  const entriesPerLog = hasKw && !cfg.devActive ? Math.max(cfg.sslEntriesPerLog, 64) : cfg.sslEntriesPerLog;
  const targetCount = cfg.sslTargetCount;

  const tryAddDomain = (raw) => {
    let clean = raw.toLowerCase().replace(/^\*\./, "").trim();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) return false;
    if (cfg.sslUseApexDomain) clean = toApexDomain(clean);
    if (cfg.sslFilterInfraSubdomains && hasInfraSubdomain(clean)) return false;
    if (cfg.sslMaxSubdomainDots > 0 && countDots(clean) > cfg.sslMaxSubdomainDots) return false;
    if (allowedTlds && !allowedTlds.has(clean.split(".").pop())) return false;
    if (!canTryHost(normalizeHost(clean), settings, banned, visited, activeKeywordGroups, cfg)) return false;
    if (found.has(clean)) return false;
    found.add(clean);
    return true;
  };

  const queryOneLog = async (log) => {
    if (signal.aborted || found.size >= targetCount) return;
    try {
      emitMonitor("ssl-log-query", { searchId, logUrl: log.url, logType: log.type });

      if (log.type === "tiled") {
        const cpText = await getText(`${log.url}/checkpoint`, signal, cfg.ctSthTimeoutMs);
        const lines = cpText.split(/\r?\n/);
        const size = Number(lines[1]?.trim() || 0);
        if (!Number.isFinite(size) || size < 1) return;

        const fullTiles = Math.floor(size / 256);
        let tilePath;
        let start;
        let end;

        if (fullTiles > 0) {
          let minTile = 0;
          if (cfg.sslMaxOffset > 0) {
            minTile = Math.max(0, fullTiles - Math.ceil(cfg.sslMaxOffset / 256));
          }
          const tileIdx = minTile + Math.floor(Math.random() * (fullTiles - minTile));
          tilePath = `tile/data/${formatTilePath(tileIdx)}`;
          start = tileIdx * 256;
          end = start + 255;
        } else {
          tilePath = `tile/data/${formatTilePath(0)}.p/${size}`;
          start = 0;
          end = size - 1;
        }

        const tileBytes = await fetchTileBytes(`${log.url}/${tilePath}`, signal, cfg.ctEntriesTimeoutMs);
        const tileDomains = shuffle(parseTileSanDomains(tileBytes));
        const perTileCap = (allowedTlds || hasKw) ? Infinity : Math.max(5, Math.ceil(targetCount / 3));
        let added = 0;

        for (const raw of tileDomains) {
          if (tryAddDomain(raw)) {
            added++;
            if (added >= perTileCap) break;
          }
        }

        emitMonitor("ssl-log-entries", {
          searchId,
          logUrl: log.url,
          logType: log.type,
          treeSize: size,
          start,
          end,
          poolSize: found.size
        });
      } else {
        const sth = await getJson(`${log.url}/ct/v1/get-sth`, signal, cfg.ctSthTimeoutMs);
        const size = Number(sth?.tree_size || 0);
        if (size < entriesPerLog + 10) return;

        const maxRange = Math.max(1, size - entriesPerLog - 5);
        const offsetRange = cfg.sslMaxOffset > 0 ? Math.min(cfg.sslMaxOffset, maxRange) : maxRange;
        const offset = Math.floor(Math.random() * offsetRange);
        const end = size - 1 - offset;
        const start = Math.max(0, end - (entriesPerLog - 1));
        const entries = await getJson(
          `${log.url}/ct/v1/get-entries?start=${start}&end=${end}`,
          signal,
          cfg.ctEntriesTimeoutMs
        );

        for (const entry of entries?.entries || []) {
          if (!entry.leaf_input) continue;
          for (const raw of parseSanOid(entry.leaf_input)) {
            tryAddDomain(raw);
          }
        }

        emitMonitor("ssl-log-entries", {
          searchId,
          logUrl: log.url,
          logType: log.type,
          treeSize: size,
          start,
          end,
          poolSize: found.size
        });
      }
    } catch {
      emitMonitor("ssl-log-error", { searchId, logUrl: log.url, logType: log.type });
    }
  };

  const limit = Math.min(logs.length, maxLogs);
  const concurrency = cfg.sslLogConcurrency > 0 ? cfg.sslLogConcurrency : (hasKw ? 4 : 1);
  if (concurrency > 1) {
    for (let i = 0; i < limit && !signal.aborted && found.size < targetCount; i += concurrency) {
      const batchLogs = logs.slice(i, Math.min(limit, i + concurrency));
      await Promise.all(batchLogs.map(queryOneLog));
    }
  } else {
    for (let i = 0; i < limit && !signal.aborted && found.size < targetCount; i++) {
      await queryOneLog(logs[i]);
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
  const activeKeywordGroups = getActiveDomainKeywords(settings);

  const sid = ++searchSeq;
  let checked = 0;
  let misses = 0;
  let batchNum = 0;

  let regionLabel = settings.region;
  if (cfg.customTlds.length) {
    regionLabel = cfg.customTlds.join(",");
  } else if (hasCustomRegionZones(settings)) {
    const active = getRegionTlds(settings);
    regionLabel = active.length <= 4
      ? `${settings.region} (${active.join(", ")})`
      : `${settings.region} (${active.length})`;
  }

  monitorState.active = true;
  monitorState.searchId = sid;
  monitorState.kind = kind;
  monitorState.mode = settings.sourceMode;
  monitorState.region = regionLabel;
  monitorState.keyword = settings.sourceMode === "ip"
    ? ""
    : activeKeywordGroups.map((g) => g.join(" AND ")).join(", ");
  monitorState.randomness = settings.randomness;
  monitorState.batch = 0;
  monitorState.checked = 0;
  monitorState.misses = 0;

  emitMonitor("search-start", {
    searchId: sid,
    kind,
    mode: settings.sourceMode,
    region: regionLabel,
    keyword: monitorState.keyword,
    randomness: settings.randomness,
    deepJump: settings.deepJump,
    timeMachine: settings.timeMachine,
    uncensored: settings.uncensored,
    allowCloudflare: settings.allowCloudflare,
    noRepeats: settings.noRepeats,
    devMode: cfg.devActive
  });

  const raceBatch = async (itemCount, buildTasks) => {
    if (itemCount <= 0 || outerSignal.aborted) return null;
    const isPreload = kind === "preload";
    const batchWaitMs = isPreload ? randInt(cfg.preloadTimeoutMinMs, cfg.preloadTimeoutMaxMs) : 0;
    const batch = linkedAbort(outerSignal);
    batchNum++;
    monitorState.batch = batchNum;

    emitMonitor("batch-start", {
      searchId: sid,
      batch: batchNum,
      count: itemCount,
      waitMs: batchWaitMs
    });

    const outcome = await new Promise((resolve) => {
      const winners = [];
      let settled = 0;
      let finished = false;
      let graceTimer = null;
      let limitTimer = null;
      let graceUsedMs = 0;
      let activeMode = kind;

      const tasks = buildTasks(batch.signal, batchWaitMs);
      checked += tasks.length;

      const cleanup = () => {
        if (graceTimer) clearTimeout(graceTimer);
        if (limitTimer) clearTimeout(limitTimer);
        outerSignal.removeEventListener("abort", onOuterAbort);
        if (activePreloadFlush === onFlush) activePreloadFlush = null;
      };

      const finish = () => {
        if (finished) return;
        finished = true;
        cleanup();
        batch.abort();
        batch.dispose();
        resolve({ winners, windowMs: graceUsedMs, waitMs: batchWaitMs });
      };

      const onOuterAbort = () => finish();

      const onFlush = () => {
        if (finished || activeMode !== "preload") return;
        activeMode = "jump";
        if (winners.length > 0) {
          finish();
          return;
        }
        if (limitTimer) {
          clearTimeout(limitTimer);
          limitTimer = setTimeout(finish, cfg.probeTimeoutMs);
        }
      };

      if (!tasks.length || outerSignal.aborted) {
        finish();
        return;
      }

      if (isPreload) {
        activePreloadFlush = onFlush;
        if (batchWaitMs > 0) {
          limitTimer = setTimeout(finish, batchWaitMs + 120);
        }
      }

      outerSignal.addEventListener("abort", onOuterAbort, { once: true });

      for (const p of tasks) {
        Promise.resolve(p).then(
          (hit) => {
            settled++;
            if (finished || outerSignal.aborted) return;
            if (hit && hit.url) winners.push(hit);

            if (activeMode === "preload") {
              if (settled >= tasks.length) finish();
              return;
            }

            if (winners.length >= cfg.jumpMaxCandidates || settled >= tasks.length) {
              finish();
              return;
            }
            if (winners.length === 1 && !graceTimer) {
              const graceMs = randInt(cfg.jumpGraceMinMs, cfg.jumpGraceMaxMs);
              graceUsedMs = graceMs;
              if (graceMs <= 0) {
                finish();
                return;
              }
              emitMonitor("batch-grace", {
                searchId: sid,
                batch: batchNum,
                graceMs,
                firstUrl: hit.url
              });
              graceTimer = setTimeout(finish, graceMs);
            }
          },
          () => {
            settled++;
            if (!finished && settled >= tasks.length) finish();
          }
        );
      }
    });

    if (outerSignal.aborted) return null;

    if (outcome.winners.length > 0) {
      const winner = pick(outcome.winners);
      monitorState.active = false;
      monitorState.checked = checked;
      monitorState.misses = misses;
      monitorState.lastWinner = winner.url;
      emitMonitor("search-win", {
        searchId: sid,
        batch: batchNum,
        url: winner.url,
        host: winner.host,
        cfChallenge: Boolean(winner.cfChallenge),
        candidatesCount: outcome.winners.length,
        windowMs: outcome.windowMs,
        waitMs: outcome.waitMs,
        checked,
        misses
      });
      await saveSearchStats(checked, misses, true);
      return winner;
    }

    misses += itemCount;
    monitorState.checked = checked;
    monitorState.misses = misses;
    emitMonitor("batch-miss", { searchId: sid, batch: batchNum, checked, misses });
    return null;
  };

  try {
    if (settings.sourceMode === "ssl") {
      const sslRounds = activeKeywordGroups.length && !cfg.devActive ? Math.max(cfg.sslRounds, 4) : cfg.sslRounds;
      for (let round = 0; round < sslRounds && !outerSignal.aborted; round++) {
        const pool = await fetchCtDomains(settings, banned, visited, outerSignal, sid, cfg, activeKeywordGroups);
        if (!pool.length) {
          emitMonitor("ssl-pool-empty", { searchId: sid, round: round + 1 });
        }
        for (let i = 0; i < pool.length && !outerSignal.aborted; i += cfg.sslChunkSize) {
          const chunk = pool.slice(i, i + cfg.sslChunkSize);
          const winner = await raceBatch(chunk.length, (sig, batchWaitMs) => {
            const tMs = kind === "preload" ? batchWaitMs : cfg.probeTimeoutMs;
            const tasks = chunk.map((d) => probeUrl(`https://${d}/`, settings, banned, visited, sig, tMs, sid, cfg));
            if (cfg.archiveForSsl && settings.timeMachine && cfg.archivePerBatch > 0) {
              const archCfg = kind === "preload" ? { ...cfg, cdxTimeoutMs: batchWaitMs } : cfg;
              for (const d of chunk.slice(0, cfg.archivePerBatch)) {
                tasks.push(probeArchive(d, settings, banned, visited, sig, sid, archCfg));
              }
            }
            return tasks;
          });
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
          if (canTryHost(ip, settings, banned, visited, [], cfg)) ips.push(ip);
        }
        const winner = await raceBatch(ips.length, (sig, batchWaitMs) => {
          const httpsMs = kind === "preload"
            ? Math.max(500, Math.floor(batchWaitMs * 0.5))
            : cfg.ipHttpsTimeoutMs;
          const httpMs = kind === "preload"
            ? Math.max(500, Math.floor(batchWaitMs * 0.55))
            : cfg.ipHttpTimeoutMs;
          return ips.map(async (ip) => {
            if (cfg.ipTryHttpFirst) {
              try {
                return await probeUrl(`http://${ip}/`, settings, banned, visited, sig, httpMs, sid, cfg);
              } catch (err) {
                if (sig.aborted) throw err;
                return await probeUrl(`https://${ip}/`, settings, banned, visited, sig, httpsMs, sid, cfg);
              }
            }
            try {
              return await probeUrl(`https://${ip}/`, settings, banned, visited, sig, httpsMs, sid, cfg);
            } catch (err) {
              if (!cfg.ipHttpFallback || sig.aborted) throw err;
              return await probeUrl(`http://${ip}/`, settings, banned, visited, sig, httpMs, sid, cfg);
            }
          });
        });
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
        const dom = generateDomain(settings, cfg, activeKeywordGroups);
        if (canTryHost(normalizeHost(dom), settings, banned, visited, activeKeywordGroups, cfg)) {
          candidates.push(dom);
        }
      }
      const winner = await raceBatch(candidates.length, (sig, batchWaitMs) => {
        const tMs = kind === "preload" ? batchWaitMs : cfg.probeTimeoutMs;
        const tasks = candidates.map(async (d) => {
          try {
            return await probeUrl(`https://${d}/`, settings, banned, visited, sig, tMs, sid, cfg);
          } catch (err) {
            if (!cfg.genHttpFallback || sig.aborted) throw err;
            return await probeUrl(`http://${d}/`, settings, banned, visited, sig, tMs, sid, cfg);
          }
        });
        if (settings.timeMachine && cfg.archivePerBatch > 0) {
          const archCfg = kind === "preload" ? { ...cfg, cdxTimeoutMs: batchWaitMs } : cfg;
          for (const d of candidates.slice(0, cfg.archivePerBatch)) {
            tasks.push(probeArchive(d, settings, banned, visited, sig, sid, archCfg));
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
    activePreloadFlush = null;
    if (monitorState.searchId === sid) monitorState.active = false;
    broadcastMonitorState();
  }
}

function clearPreloadTimer() {
  if (preloadTimer) {
    clearTimeout(preloadTimer);
    preloadTimer = null;
  }
}

function schedulePreload(delayMs) {
  clearPreloadTimer();
  preloadTimer = setTimeout(() => {
    preloadTimer = null;
    if (!jumping) startPreload();
  }, delayMs);
}

function invalidatePreload(manual = false) {
  clearPreloadTimer();
  const hadPreload = Boolean(preload.ready || preload.pending);
  preload.gen++;
  preload.ready = null;
  preload.ctrl?.abort();
  preload.ctrl = null;
  preload.pending = null;
  activePreloadFlush = null;
  if (hadPreload) {
    emitMonitor(manual ? "preload-cleared" : "preload-invalidated", {});
  }
  broadcastMonitorState();
}

function stopSearch() {
  clearPreloadTimer();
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
    activePreloadFlush = null;
    stopped = true;
  }
  for (const tc of activeTestCtrls) {
    tc.abort();
    stopped = true;
  }
  if (stopped) {
    emitMonitor("search-stopped", {});
    broadcastMonitorState();
  }
}

function startPreload() {
  clearPreloadTimer();
  if (jumping || preload.pending || preload.ready) return;
  const gen = preload.gen;
  const ctrl = new AbortController();
  preload.ctrl = ctrl;

  preload.pending = (async () => {
    let hit = null;
    try {
      let settings = await browser.storage.local.get(DEFAULTS);
      if (!settings.preloadEnabled || gen !== preload.gen) return null;
      cachedRetryUntilFound = Boolean(settings.retryUntilFound);
      let cfg = resolveRuntimeCfg(settings);
      maxMonitorHistory = cfg.monitorMaxHistory;
      emitMonitor("preload-start", {});

      let attempt = 0;
      while (!hit && !ctrl.signal.aborted && gen === preload.gen) {
        if (attempt > 0) {
          if (cfg.retryMaxAttempts > 0 && attempt >= cfg.retryMaxAttempts) break;
          emitMonitor("search-retry", { attempt: attempt + 1 });
          if (cfg.retryDelayMs > 0) {
            const ok = await waitAbortable(ctrl.signal, cfg.retryDelayMs);
            if (!ok || gen !== preload.gen) break;
          }
          settings = await browser.storage.local.get(DEFAULTS);
          cachedRetryUntilFound = Boolean(settings.retryUntilFound);
          if (!settings.preloadEnabled || !settings.retryUntilFound || jumping || gen !== preload.gen) break;
          cfg = resolveRuntimeCfg(settings);
          maxMonitorHistory = cfg.monitorMaxHistory;
        }
        attempt++;
        hit = await findSite(settings, ctrl.signal, "preload", cfg);
        if (!hit && (!settings.retryUntilFound || !cachedRetryUntilFound || jumping)) break;
        if (!hit && cfg.retryMaxAttempts > 0 && attempt >= cfg.retryMaxAttempts) break;
      }

      if (gen === preload.gen && hit) {
        preload.ready = hit;
        emitMonitor("preload-ready", { url: hit.url, host: hit.host, cfChallenge: Boolean(hit.cfChallenge) });
      }
      return hit;
    } finally {
      if (gen === preload.gen) {
        preload.pending = null;
        preload.ctrl = null;
        activePreloadFlush = null;
        if (!hit && !ctrl.signal.aborted) emitMonitor("preload-end", { found: false });
      }
      broadcastMonitorState();
    }
  })();
  broadcastMonitorState();
}

async function openAndRecord(result, tab, settings, cfg) {
  const { visitedDomains, jumpHistory, stats: prevStats } = await browser.storage.local.get({
    visitedDomains: [],
    jumpHistory: [],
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

  const url = settings.googleTranslate
    ? buildTranslateUrl(result.url, settings.translateLang)
    : result.url;

  let targetTabId = null;
  let opened = false;
  if (settings.openInCurrentTab && tab?.id) {
    try {
      const updated = await browser.tabs.update(tab.id, { url });
      targetTabId = updated?.id ?? tab.id;
      opened = true;
    } catch {}
  }
  if (!opened) {
    const created = await browser.tabs.create({ url });
    targetTabId = created?.id ?? null;
  }

  const nextHistory = Array.isArray(jumpHistory) ? jumpHistory.slice() : [];
  nextHistory.push({
    url,
    host: result.host || extractTargetHost(url),
    tabId: targetTabId
  });
  if (nextHistory.length > cfg.jumpHistoryLimit) {
    nextHistory.splice(0, nextHistory.length - cfg.jumpHistoryLimit);
  }
  patch.jumpHistory = nextHistory;

  await browser.storage.local.set(patch);
  await syncBackMenu(nextHistory.length > 0);
}

async function jumpBack(tab) {
  const { jumpHistory, bannedDomains } = await browser.storage.local.get({
    jumpHistory: [],
    bannedDomains: []
  });
  if (!Array.isArray(jumpHistory) || !jumpHistory.length) return;

  const banned = new Set(bannedDomains.map(normalizeHost));
  const tabNorm = tab?.url && /^https?:\/\//i.test(tab.url) ? normalizeUrl(tab.url) : "";
  const tabHost = tab?.url && /^https?:\/\//i.test(tab.url) ? extractTargetHost(tab.url) : "";

  const entries = jumpHistory
    .map((item) => {
      if (typeof item === "string") {
        return { url: item, host: extractTargetHost(item), tabId: null };
      }
      if (item && typeof item.url === "string") {
        return {
          url: item.url,
          host: item.host || extractTargetHost(item.url),
          tabId: item.tabId ?? null
        };
      }
      return null;
    })
    .filter(Boolean);

  if (!entries.length) return;

  let currentIdx = -1;
  if (tabNorm || tabHost) {
    for (let i = entries.length - 1; i >= 0; i--) {
      if ((tabNorm && normalizeUrl(entries[i].url) === tabNorm) || (tabHost && entries[i].host === tabHost)) {
        currentIdx = i;
        break;
      }
    }
  }
  if (currentIdx === -1 && tab?.id != null) {
    for (let i = entries.length - 1; i >= 0; i--) {
      if (entries[i].tabId === tab.id) {
        currentIdx = i;
        break;
      }
    }
  }

  const candidateStack = currentIdx !== -1 ? entries.slice(0, currentIdx) : entries.slice();
  while (candidateStack.length) {
    const top = candidateStack[candidateStack.length - 1];
    if (top.host && banned.has(top.host)) {
      candidateStack.pop();
      continue;
    }
    break;
  }

  if (!candidateStack.length) return;

  const target = candidateStack[candidateStack.length - 1];
  let targetTabId = tab?.id ?? null;

  if (tab?.id) {
    try {
      const updated = await browser.tabs.update(tab.id, { url: target.url });
      targetTabId = updated?.id ?? tab.id;
    } catch {
      const created = await browser.tabs.create({ url: target.url });
      targetTabId = created?.id ?? null;
    }
  } else {
    const created = await browser.tabs.create({ url: target.url });
    targetTabId = created?.id ?? null;
  }

  candidateStack[candidateStack.length - 1] = {
    url: target.url,
    host: target.host || extractTargetHost(target.url),
    tabId: targetTabId
  };

  await browser.storage.local.set({ jumpHistory: candidateStack });
  await syncBackMenu(candidateStack.length > 0);
  emitMonitor("jump-back", { url: target.url });
}

async function performJump(tab) {
  if (jumping) return;
  clearPreloadTimer();
  jumping = true;
  activeJumpRetry = cachedRetryUntilFound;
  const ctrl = new AbortController();
  jumpCtrl = ctrl;

  try {
    let settings = await browser.storage.local.get(DEFAULTS);
    activeJumpRetry = Boolean(settings.retryUntilFound);
    cachedRetryUntilFound = activeJumpRetry;
    let cfg = resolveRuntimeCfg(settings);
    maxMonitorHistory = cfg.monitorMaxHistory;

    if (settings.preloadEnabled && preload.ready) {
      const ready = preload.ready;
      preload.ready = null;
      await browser.browserAction.setBadgeText({ text: "" });
      emitMonitor("jump-preload-hit", { url: ready.url, host: ready.host });
      await openAndRecord(ready, tab, settings, cfg);
      schedulePreload(cfg.preloadDelayMs);
      return;
    }

    await browser.browserAction.setBadgeBackgroundColor({ color: "#f59e0b" });
    await browser.browserAction.setBadgeText({ text: "..." });
    broadcastMonitorState();

    let result = null;
    if (settings.preloadEnabled && preload.pending) {
      emitMonitor("jump-wait-preload", {});
      activePreloadFlush?.();
      result = await preload.pending;
      if (preload.ready) {
        result = preload.ready;
        preload.ready = null;
      }
    }

    let attempt = 0;
    while (!result && !ctrl.signal.aborted) {
      if (attempt > 0) {
        if (cfg.retryMaxAttempts > 0 && attempt >= cfg.retryMaxAttempts) break;
        emitMonitor("search-retry", { attempt: attempt + 1 });
        if (cfg.retryDelayMs > 0) {
          const ok = await waitAbortable(ctrl.signal, cfg.retryDelayMs);
          if (!ok) break;
        }
        settings = await browser.storage.local.get(DEFAULTS);
        activeJumpRetry = Boolean(settings.retryUntilFound);
        cachedRetryUntilFound = activeJumpRetry;
        if (!activeJumpRetry) break;
        cfg = resolveRuntimeCfg(settings);
        maxMonitorHistory = cfg.monitorMaxHistory;
      }
      attempt++;
      result = await findSite(settings, ctrl.signal, "jump", cfg);
      if (!result && !settings.retryUntilFound) break;
      if (!result && cfg.retryMaxAttempts > 0 && attempt >= cfg.retryMaxAttempts) break;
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
      if (settings.preloadEnabled) schedulePreload(cfg.preloadDelayMs);
    } else {
      emitMonitor("jump-failed", {});
      await browser.browserAction.setBadgeBackgroundColor({ color: "#ef4444" });
      await browser.browserAction.setBadgeText({ text: "!" });
      setTimeout(() => browser.browserAction.setBadgeText({ text: "" }), 2500);
    }
  } finally {
    if (jumpCtrl === ctrl) jumpCtrl = null;
    jumping = false;
    activeJumpRetry = false;
    broadcastMonitorState();
  }
}

browser.runtime.onMessage.addListener((msg) => {
  if (!msg || typeof msg !== "object") return;
  if (msg.type === "dev-clear-ct-cache") {
    ctLogCache.logs = null;
    ctLogCache.fetchedAt = 0;
    return Promise.resolve({ ok: true });
  }
  if (msg.type === "dev-test-probe") {
    return (async () => {
      let target = String(msg.url || "").trim();
      if (!target) return { ok: false, reason: "invalid-url", detail: "", ms: 0, bytes: 0, visibleChars: 0 };
      if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
      try {
        const u = new URL(target);
        if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error();
        target = u.href;
      } catch {
        return { ok: false, reason: "invalid-url", detail: "", ms: 0, bytes: 0, visibleChars: 0 };
      }

      const settings = await browser.storage.local.get(DEFAULTS);
      if (msg.devOptions && typeof msg.devOptions === "object") {
        settings.devOptions = msg.devOptions;
      }
      const cfg = resolveRuntimeCfg(settings);
      maxMonitorHistory = cfg.monitorMaxHistory;
      const banned = new Set(settings.bannedDomains.map(normalizeHost));
      const ctrl = new AbortController();
      activeTestCtrls.add(ctrl);
      const sid = ++searchSeq;
      const ownsMonitorState = !monitorState.active && !jumping && !preload.pending;
      if (ownsMonitorState) {
        monitorState.active = true;
        monitorState.searchId = sid;
        monitorState.kind = "test";
      }
      emitMonitor("test-start", { searchId: sid, url: target });
      const startedAt = Date.now();
      try {
        const hit = await probeUrl(
          target,
          settings,
          banned,
          new Set(),
          ctrl.signal,
          cfg.probeTimeoutMs,
          sid,
          cfg
        );
        return {
          ok: true,
          finalUrl: hit.url,
          host: hit.host,
          cfChallenge: Boolean(hit.cfChallenge),
          ms: hit.ms ?? (Date.now() - startedAt),
          bytes: hit.bytes ?? 0,
          visibleChars: hit.visibleChars ?? 0
        };
      } catch (err) {
        const meta = err?.probeMeta || {};
        return {
          ok: false,
          finalUrl: meta.finalUrl || target,
          reason: meta.reason || "network",
          detail: meta.detail || "",
          ms: meta.ms ?? (Date.now() - startedAt),
          bytes: meta.bytes ?? 0,
          visibleChars: meta.visibleChars ?? 0
        };
      } finally {
        activeTestCtrls.delete(ctrl);
        if (ownsMonitorState && monitorState.searchId === sid) {
          monitorState.active = false;
        }
        broadcastMonitorState();
      }
    })();
  }
});

browser.storage.local.get({ retryUntilFound: false }).then((d) => {
  cachedRetryUntilFound = Boolean(d.retryUntilFound);
});

browser.storage.onChanged.addListener((changes) => {
  const keys = Object.keys(changes);
  if (keys.some((k) => PRELOAD_RESET_KEYS.has(k))) {
    invalidatePreload(false);
    browser.storage.local.get(DEFAULTS).then((settings) => {
      if (!settings.devMode || !settings.preloadEnabled || jumping) return;
      const cfg = resolveRuntimeCfg(settings);
      if (cfg.preloadOnSettingsChange) {
        schedulePreload(cfg.preloadDelayMs);
      }
    }).catch(() => {});
  }
  if ("uiLang" in changes || "customLocale" in changes) syncMenus(false);
  if ("retryUntilFound" in changes) {
    cachedRetryUntilFound = Boolean(changes.retryUntilFound.newValue);
  }
  if ("jumpHistory" in changes) {
    const next = changes.jumpHistory.newValue;
    syncBackMenu(Array.isArray(next) && next.length > 0);
  }
});

if (browser.contextMenus) {
  browser.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === "jump-back") {
      await jumpBack(tab);
      return;
    }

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

browser.browserAction.onClicked.addListener((tab) => {
  if (jumping && (activeJumpRetry || cachedRetryUntilFound)) {
    stopSearch();
    return;
  }
  performJump(tab);
});

syncMenus(true);