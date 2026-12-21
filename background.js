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
  ["open-settings", "menuSettings"]
];

const PRELOAD_RESET_KEYS = new Set([
  "sourceMode", "randomness", "region", "preloadEnabled",
  "noRepeats", "deepJump", "timeMachine", "uncensored", "bannedDomains"
]);

const SAN_OID = [0x06, 0x03, 0x55, 0x1d, 0x11];

const ctLogCache = { urls: null, expiresAt: 0 };
const preload = { ready: null, pending: null, ctrl: null, gen: 0 };
let jumping = false;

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

function generateDomain(settings) {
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

async function pickSubpage(baseUrl, html, parentSignal, settings, visited) {
  try {
    const base = new URL(baseUrl);
    const baseHost = normalizeHost(base.hostname);
    const re = /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    const candidates = new Set();

    let m;
    while ((m = re.exec(html)) !== null && candidates.size < 60) {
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
    const link = linkedAbort(parentSignal, 2200);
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

async function probeUrl(url, settings, banned, visited, batchSignal, timeoutMs = 3000) {
  const link = linkedAbort(batchSignal, timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      credentials: "omit",
      cache: "no-store",
      signal: link.signal
    });
    if (!res.ok) throw new Error();

    const finalLower = res.url.toLowerCase();
    if (BLOCKED_REDIRECT_HOSTS.some((h) => finalLower.includes(h))) throw new Error();

    const host = extractTargetHost(res.url);
    if (!isHostAllowed(host, settings, banned)) throw new Error();

    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("text/html")) throw new Error();

    const html = await readBodyHead(res, settings.deepJump ? 49152 : 16384);
    if (html.length < 400) throw new Error();

    const lower = html.toLowerCase();
    if (!lower.includes("<html") && !lower.includes("<!doctype")) throw new Error();
    if (PARKED_PHRASES.some((p) => lower.includes(p))) throw new Error();
    if (!settings.uncensored && isNsfwHtml(html)) throw new Error();

    const dest = settings.deepJump
      ? await pickSubpage(res.url, html, link.signal, settings, visited)
      : res.url;

    if (!isUrlUnseen(dest, settings, visited)) throw new Error();
    return { url: dest, host };
  } finally {
    link.dispose();
  }
}

async function probeArchive(domain, settings, banned, visited, batchSignal) {
  const host = normalizeHost(domain);
  if (!isHostAllowed(host, settings, banned)) throw new Error();

  const cdxUrl =
    `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(domain)}` +
    "&output=json&filter=statuscode:200&filter=mimetype:text/html" +
    "&fl=timestamp,original&limit=10&from=19980101&to=20151231";

  const rows = await getJson(cdxUrl, batchSignal, 4500);
  if (!Array.isArray(rows) || rows.length < 2) throw new Error();

  const unseen = rows.slice(1).filter((r) =>
    isUrlUnseen(`https://web.archive.org/web/${r[0]}/${r[1]}`, settings, visited)
  );
  if (!unseen.length) throw new Error();

  const row = pick(unseen);
  return { url: `https://web.archive.org/web/${row[0]}/${row[1]}`, host };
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

async function fetchCtDomains(settings, banned, visited, signal) {
  const logs = shuffle(await getCtLogs(signal));
  const allowedTlds = settings.region === "all" ? null : new Set(REGION_TLDS[settings.region]);
  const found = new Set();
  const maxLogs = settings.region === "all" ? 4 : 7;
  const targetCount = settings.region === "all" ? 15 : 8;

  for (let i = 0; i < logs.length && i < maxLogs && !signal.aborted; i++) {
    try {
      const sth = await getJson(`${logs[i]}/ct/v1/get-sth`, signal, 2500);
      const size = Number(sth?.tree_size || 0);
      if (size < 100) continue;

      const offset = Math.floor(Math.random() * Math.min(20000, size - 35));
      const end = size - 1 - offset;
      const start = Math.max(0, end - 29);
      const entries = await getJson(`${logs[i]}/ct/v1/get-entries?start=${start}&end=${end}`, signal, 3500);

      for (const entry of entries?.entries || []) {
        if (!entry.leaf_input) continue;
        for (let raw of parseSanOid(entry.leaf_input)) {
          raw = raw.toLowerCase().replace(/^\*\./, "").trim();
          if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(raw)) continue;
          if (allowedTlds && !allowedTlds.has(raw.split(".").pop())) continue;
          if (canTryHost(normalizeHost(raw), settings, banned, visited)) found.add(raw);
        }
      }
      if (found.size >= targetCount) break;
    } catch {}
  }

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

async function findSite(settings, outerSignal) {
  const banned = new Set(settings.bannedDomains.map(normalizeHost));
  const visited = new Set(settings.visitedDomains.map((v) => (v.includes("://") ? normalizeUrl(v) : v)));

  let checked = 0;
  let misses = 0;

  const race = async (count, buildTasks) => {
    const batch = linkedAbort(outerSignal);
    try {
      checked += count;
      const winner = await Promise.any(buildTasks(batch.signal));
      batch.abort();
      await saveSearchStats(checked, misses, true);
      return winner;
    } catch {
      misses += count;
      return null;
    } finally {
      batch.dispose();
    }
  };

  if (settings.sourceMode === "ssl") {
    for (let round = 0; round < 2 && !outerSignal.aborted; round++) {
      const pool = await fetchCtDomains(settings, banned, visited, outerSignal);
      for (let i = 0; i < pool.length && !outerSignal.aborted; i += 10) {
        const chunk = pool.slice(i, i + 10);
        const winner = await race(chunk.length, (sig) =>
          chunk.map((d) => probeUrl(`https://${d}/`, settings, banned, visited, sig, 3000))
        );
        if (winner) return winner;
      }
    }
    if (!outerSignal.aborted) await saveSearchStats(checked, misses, false);
    return null;
  }

  if (settings.sourceMode === "ip") {
    for (let i = 0; i < 16 && !outerSignal.aborted; i++) {
      const ips = [];
      while (ips.length < 16) {
        const ip = generatePublicIPv4();
        if (canTryHost(ip, settings, banned, visited)) ips.push(ip);
      }
      const winner = await race(ips.length, (sig) =>
        ips.map(async (ip) => {
          try {
            return await probeUrl(`https://${ip}/`, settings, banned, visited, sig, 1800);
          } catch {
            return await probeUrl(`http://${ip}/`, settings, banned, visited, sig, 2000);
          }
        })
      );
      if (winner) return winner;
    }
    if (!outerSignal.aborted) await saveSearchStats(checked, misses, false);
    return null;
  }

  const rnd = settings.randomness;
  const batchSize = rnd > 70 ? 14 : rnd > 30 ? 10 : 8;
  const maxBatches = rnd > 70 ? 22 : rnd > 30 ? 14 : 8;

  for (let i = 0; i < maxBatches && !outerSignal.aborted; i++) {
    const candidates = [];
    for (let guard = 0; candidates.length < batchSize && guard < 100; guard++) {
      const dom = generateDomain(settings);
      if (canTryHost(normalizeHost(dom), settings, banned, visited)) {
        candidates.push(dom);
      }
    }
    const winner = await race(candidates.length, (sig) => {
      const tasks = candidates.map((d) => probeUrl(`https://${d}/`, settings, banned, visited, sig, 3000));
      if (settings.timeMachine) {
        for (const d of candidates.slice(0, 2)) {
          tasks.push(probeArchive(d, settings, banned, visited, sig));
        }
      }
      return tasks;
    });
    if (winner) return winner;
  }

  if (!outerSignal.aborted) await saveSearchStats(checked, misses, false);
  return null;
}

function invalidatePreload() {
  preload.gen++;
  preload.ready = null;
  preload.ctrl?.abort();
  preload.ctrl = null;
  preload.pending = null;
}

function startPreload() {
  if (preload.pending || preload.ready) return;
  const gen = preload.gen;
  const ctrl = new AbortController();
  preload.ctrl = ctrl;

  preload.pending = (async () => {
    try {
      const settings = await browser.storage.local.get(DEFAULTS);
      if (!settings.preloadEnabled || gen !== preload.gen) return null;
      const hit = await findSite(settings, ctrl.signal);
      if (gen === preload.gen && hit) preload.ready = hit;
      return hit;
    } finally {
      if (gen === preload.gen) {
        preload.pending = null;
        preload.ctrl = null;
      }
    }
  })();
}

async function openAndRecord(result, tab, settings) {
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
      if (visitedDomains.length > 5000) visitedDomains.splice(0, 500);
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

  try {
    const settings = await browser.storage.local.get(DEFAULTS);

    if (settings.preloadEnabled && preload.ready) {
      const ready = preload.ready;
      preload.ready = null;
      await browser.browserAction.setBadgeText({ text: "" });
      await openAndRecord(ready, tab, settings);
      setTimeout(startPreload, 300);
      return;
    }

    await browser.browserAction.setBadgeBackgroundColor({ color: "#f59e0b" });
    await browser.browserAction.setBadgeText({ text: "..." });

    let result = null;
    if (settings.preloadEnabled && preload.pending) {
      result = await preload.pending;
      if (preload.ready) {
        result = preload.ready;
        preload.ready = null;
      }
    }

    if (!result) {
      result = await findSite(settings, new AbortController().signal);
    }

    if (result) {
      await browser.browserAction.setBadgeText({ text: "" });
      await openAndRecord(result, tab, settings);
      if (settings.preloadEnabled) setTimeout(startPreload, 300);
    } else {
      await browser.browserAction.setBadgeBackgroundColor({ color: "#ef4444" });
      await browser.browserAction.setBadgeText({ text: "!" });
      setTimeout(() => browser.browserAction.setBadgeText({ text: "" }), 2500);
    }
  } finally {
    jumping = false;
  }
}

browser.storage.onChanged.addListener((changes) => {
  const keys = Object.keys(changes);
  if (keys.some((k) => PRELOAD_RESET_KEYS.has(k))) invalidatePreload();
  if ("uiLang" in changes || "customLocale" in changes) syncMenus(false);
});

browser.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "open-settings") {
    browser.runtime.openOptionsPage();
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
        if (preload.ready?.host === host) invalidatePreload();
      }
    }
    performJump(tab);
  }
});

browser.browserAction.onClicked.addListener(performJump);

syncMenus(true);