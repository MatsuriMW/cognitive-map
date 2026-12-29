var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.js
var main_exports = {};
__export(main_exports, {
  default: () => CardWalk
});
module.exports = __toCommonJS(main_exports);
var obsidian = __toESM(require("obsidian"), 1);
var import_obsidian32 = require("obsidian");

// src/core/constants.js
var VIEW = "card-walk";
var SB_ID = "second-brain-local";
var MAP_WIKI_URL = "https://github.com/MatsuriMW/cognitive-map/wiki";
var WALK_RANGES = [
  ["7d", "r7", 7],
  ["30d", "r30", 30],
  ["all", "rAll", 0]
];
var RELAY_KEYS = {
  hb: "cw:hb",
  snap: "cw:snap",
  snapv: "cw:snapv",
  ans: "cw:ans",
  goal: "cw:goal"
};
var ANKI_LIVE = "-is:suspended -is:buried";
var CARD_MAX_MS = 60 * 1e3;
var PHONE_ACTIVE_MS = 3 * 60 * 1e3;
var ONLINE_MS = 150 * 1e3;
var POOL_TTL_MS = 10 * 60 * 1e3;
var DUE_TTL_MS = 2 * 60 * 1e3;
var PACING_TTL_MS = 10 * 60 * 1e3;
var FSRS_SAVE_DEBOUNCE_MS = 1500;
var FSRS_REVLOG_CAP = 5e4;
var FSRS_STATE_FILE = "fsrs-state.json";
var FSRS_REVLOG_FILE = "fsrs-revlog.csv";
var INBOX_STALE_DAYS = 14;
var INBOX_BADGE_CAP = 10;
var REVIEW_DAYS_TTL_MS = 5 * 60 * 1e3;
var SESSION_IDLE_MS = 3 * 60 * 1e3;
var SESSION_MERGE_MS = 10 * 60 * 1e3;
var SYNC_DEBOUNCE_MS = 3 * 60 * 1e3;
var CLAIM_STALE_MS = 5 * 60 * 1e3;
var ANSWER_TTL_MS = 7 * 864e5;
var MINE_TTL_MS = 3 * 864e5;
var RECENT_HALF_LIFE_MS = 90 * 864e5;
var SNAP_SOON_MS = 2e3;
var ANKI_TIMEOUT_MS = 4e3;
var ANKI_PROBE_TIMEOUT_MS = 1200;
var ANKI_SYNC_TIMEOUT_MS = 120 * 1e3;
var RELAY_TIMEOUT_MS = 12e3;
var TUTOR_TIMEOUT_MS = 45e3;
var GOAL_FX_SUPPRESS_MS = 1500;
var VETERAN_MIN_DAYS = 90;
var BURN_MIN_DAYS = 180;
var DAY_PLAY_DAYS = 7;
var LEECH_IDS_CAP = 100;
var REST_PASS_EVERY = 5;
var REST_PASS_MAX = 2;
var MATURE_SCENARIO_MIN_DAYS = 14;
var MERGE_BASKET_MAX = 5;
var GLIDE_MS = 260;
var GLIDE_EASE = "cubic-bezier(.2,.8,.2,1)";
var LIVE_SEL = ".cw-walk:not(.is-leaving):not(.is-exiting)";
var DEFAULTS = {
  journalFolder: "",
  excludeFolders: "",
  privateLinks: "",
  reviewCount: 5,
  reviewGoal: 20,
  recentBoost: 1,
  dueBoost: 1,
  subjectBoost: {},
  boostLinks: "",
  linkBoost: 3,
  subjects: "",
  sovereignZones: {},
  langPattern: "",
  langExcept: "",
  langGuess: false,
  knowledgeFolders: "",
  ankiReview: true,
  ankiUrl: "http://127.0.0.1:8765",
  durationCheck: false,
  ankiAutoSync: false,
  reviewLog: false,
  reviewLogTemplate: "",
  fxSound: true,
  fxAnim: true,
  fxVolume: 25,
  uiTheme: "default",
  autoOpen: false,
  relayUrl: "",
  relayToken: "",
  cardTypes: "",
  typeBoost: {},
  inboxFolder: "",
  inboxPromoteTarget: "",
  inboxInsertBefore: "",
  inboxWeeklyBudget: 7,
  deltaCustomTriggers: "",
  deltaCustomIgnore: "",
  leechThreshold: 4,
  pausedSubjects: [],
  schedulerMode: "local",
  ankiPrompt: "",
  fsrsRetention: 0.9,
  fsrsMaxInterval: 36500,
  fsrsLearnSteps: "1m, 10m",
  fsrsRelearnSteps: "10m",
  fsrsWeights: "",
  fsrsSubjectWeights: "",
  fsrsEasyDays: "",
  fsrsBurySiblings: false,
  fsrsFuzz: true,
  gamifyEnabled: true,
  fxPack: "marimba",
  simpleRating: false,
  gamifyRestPass: true,
  swipeGesture: "off",
  gamepadEnabled: false,
  interludeFolder: "",
  interludeEvery: 10,
  tutorEngine: "auto",
  tutorProvider: "openai",
  tutorBaseUrl: "",
  tutorModel: "",
  tutorApiKey: ""
};

// src/core/utils.js
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var withTimeout = (promise, ms, msg = "timeout") => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(msg)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};
function fnv(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
var split = (v) => String(v || "").split(/[,，\n]/).map((x) => x.trim()).filter(Boolean);
var splitLines = (s) => String(s ?? "").split(/\r?\n/);
var detectEol = (s) => {
  const text = String(s ?? "");
  let crlf = 0, lf = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\n") {
      if (i > 0 && text[i - 1] === "\r") crlf++;
      else lf++;
    }
  }
  return crlf > lf ? "\r\n" : "\n";
};
var escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function buildPrivateRe(privateLinks) {
  const names = split(privateLinks);
  return names.length ? new RegExp(`\\[\\[(?:[^\\]|]*/)?(?:${names.map(escapeRe).join("|")})(?:[|#\\]])`) : null;
}
var trimSlash = (s) => String(s || "").replace(/\/+$/, "");
var trimSlashes = (s) => String(s || "").replace(/^\/+|\/+$/g, "");
var withTrailingSlash = (s) => String(s || "").replace(/\/?$/, "/");
var posNum = (v, min = 1, fallback = min) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= min ? n : fallback;
};
var shortErr = (e, max = 80) => String(e?.message || e || "").slice(0, max);
var omitId = ({ id: _id, ...rest }) => rest;
var isTerminalAnswer = (x) => x?.state === "applied" || x?.state === "rejected";
function parseHash(arr) {
  const o = {};
  for (let i = 0; arr && i + 1 < arr.length; i += 2) {
    try {
      o[arr[i]] = JSON.parse(arr[i + 1]);
    } catch {
    }
  }
  return o;
}
function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = h << 13 | h >>> 19;
  }
  return () => {
    h = Math.imul(h ^ h >>> 16, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
function weightedShuffle(arr, rand, weight) {
  return arr.map((x) => [Math.pow(rand(), 1 / Math.max(weight(x), 1e-6)), x]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

// src/core/card-meta.js
var CT_TAG_STRIP_RE = /[ \t]*#ct\/[a-z0-9-]+(?![\w-])/gi;
var CW_COMMENT_STRIP_RE = /[ \t]*<!--\s*cw:[\s\S]*?-->/gi;
var CW_ALLOWED_KEYS = /* @__PURE__ */ new Set(["src", "cool", "seen", "reason", "key"]);
var CT_TAG_FIND_RE = /(?:^|[\s(（「"'\x5b])(#ct\/[a-z0-9-]+)(?![\w-])/gi;
var CW_COMMENT_FIND_RE = /<!--\s*cw:([\s\S]*?)-->/g;
var FENCE_RE = /^\s*(`{3,}|~{3,})/;
var HAS_FENCE_RE = /```|~~~/;
var _ctRaw = null;
var _ctVal = null;
function splitFenceSegments(text) {
  const lines = splitLines(text);
  const segs = [];
  let buf = [], inFence = false, fenceChar = "", fenceLen = 0;
  const flush = (fenced) => {
    if (buf.length) {
      segs.push({ fenced, lines: buf });
      buf = [];
    }
  };
  for (const line of lines) {
    const m = line.match(FENCE_RE);
    if (!inFence && m) {
      flush(false);
      inFence = true;
      fenceChar = m[1][0];
      fenceLen = m[1].length;
      buf.push(line);
    } else if (inFence && m && m[1][0] === fenceChar && m[1].length >= fenceLen && /^\s*$/.test(line.slice(m[0].length))) {
      buf.push(line);
      flush(true);
      inFence = false;
    } else {
      buf.push(line);
    }
  }
  flush(inFence);
  return segs;
}
function mapNonFenced(text, fn) {
  if (!HAS_FENCE_RE.test(text)) return fn(text);
  return splitFenceSegments(text).map((seg) => seg.fenced ? seg.lines.join("\n") : fn(seg.lines.join("\n"))).join("\n");
}
function parseCardTypes(raw) {
  const key = String(raw || "");
  if (_ctRaw === key && _ctVal) return _ctVal;
  const out = [];
  for (const row of key.split(/\r?\n/)) {
    const line = row.trim();
    if (!line) continue;
    const m = line.match(/^([^:：]+)[:：]\s*(.+)$/);
    if (!m) continue;
    const name = m[1].trim();
    let tag = m[2].trim().toLowerCase();
    if (tag.startsWith("ct/")) tag = "#" + tag;
    if (!name || !/^#ct\/[a-z0-9-]+$/.test(tag)) continue;
    out.push({ name, tag });
  }
  _ctRaw = key;
  _ctVal = out;
  return out;
}
function detectCardType(lines, chainLines, rules) {
  if (!rules?.length || !chainLines?.length) return null;
  for (const idx of chainLines) {
    const text = lines[idx];
    if (!text || !/#ct\//i.test(text)) continue;
    const tags = /* @__PURE__ */ new Set();
    for (const m of text.matchAll(CT_TAG_FIND_RE)) tags.add(m[1].toLowerCase());
    if (!tags.size) continue;
    const hit = rules.find((r) => tags.has(r.tag));
    if (hit) return hit;
  }
  return null;
}
function parseCwMeta(text) {
  const s = String(text ?? "");
  if (!s.includes("<!--")) return {};
  const meta = {};
  const nonFenced = HAS_FENCE_RE.test(s) ? splitFenceSegments(s).filter((x) => !x.fenced).map((x) => x.lines.join("\n")).join("\n") : s;
  for (const m of nonFenced.matchAll(CW_COMMENT_FIND_RE)) {
    for (const part of m[1].split(";")) {
      const eq = part.indexOf("=");
      if (eq <= 0) continue;
      const k = part.slice(0, eq).trim();
      if (!CW_ALLOWED_KEYS.has(k) || k in meta) continue;
      meta[k] = part.slice(eq + 1).trim().replace(/%3B/gi, ";");
    }
  }
  return meta;
}
var tidyStrippedLines = (s) => s.replace(/[ \t]+$/gm, "");
function stripCwMeta(text) {
  const s = String(text ?? "");
  return s.includes("<!--") ? mapNonFenced(s, (chunk) => tidyStrippedLines(chunk.replace(CW_COMMENT_STRIP_RE, ""))) : s;
}
function stripCtTags(text) {
  const s = String(text ?? "");
  return /#ct\//i.test(s) ? mapNonFenced(s, (chunk) => tidyStrippedLines(chunk.replace(CT_TAG_STRIP_RE, ""))) : s;
}
function stripCognitiveMarks(text) {
  const s = String(text ?? "");
  const hasCw = s.includes("<!--"), hasCt = /#ct\//i.test(s);
  if (!hasCw && !hasCt) return s;
  if (hasCw && hasCt) {
    return mapNonFenced(s, (chunk) => tidyStrippedLines(chunk.replace(CW_COMMENT_STRIP_RE, "").replace(CT_TAG_STRIP_RE, "")));
  }
  return hasCw ? stripCwMeta(s) : stripCtTags(s);
}
var isTutorQueueLine = (line) => /^\s*-\s+\[\s\]\s+.*(?:^|\s)#ct\/tutor(?![\w-])/i.test(String(line || ""));
var SESSION_SRC_RE = /^(agy|antigravity|claude|codex|dsh|workbuddy|opencode|qoder|hermes|minimax|qwenwork|teleagent|cursor|trae|grokbot|t3code|cindy|orca|muse|kimicode|doubaowork|gemini|chatcut):([^#]+)(?:#(.+))?$/i;
function parseSrcRef(src) {
  const s = String(src || "").trim();
  if (!s) return null;
  const sm = s.match(SESSION_SRC_RE);
  if (sm) {
    return { kind: "session", client: sm[1].toLowerCase(), sid: sm[2], loc: sm[3] || "", raw: s };
  }
  const blockMatch = s.match(/^(.+?)#\^([\w-]+)$/);
  if (blockMatch) {
    return { kind: "vault", path: blockMatch[1].trim(), blockId: blockMatch[2], line: null, raw: s };
  }
  const lineMatch = s.match(/^(.+?)#L(\d+)$/i);
  if (lineMatch) {
    return { kind: "vault", path: lineMatch[1].trim(), blockId: null, line: Math.max(0, Number(lineMatch[2]) - 1), raw: s };
  }
  return { kind: "vault", path: s, blockId: null, line: null, raw: s };
}
function parseIsoUtc(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return NaN;
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(ms);
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return NaN;
  return ms;
}
function shiftIsoDay(iso, deltaDays) {
  const ms = parseIsoUtc(iso);
  if (!Number.isFinite(ms)) return "";
  const d = new Date(ms + Number(deltaDays || 0) * 864e5);
  return [
    String(d.getUTCFullYear()).padStart(4, "0"),
    String(d.getUTCMonth() + 1).padStart(2, "0"),
    String(d.getUTCDate()).padStart(2, "0")
  ].join("-");
}
function diffIsoDays(fromIso, toIso) {
  const a = parseIsoUtc(fromIso), b = parseIsoUtc(toIso);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 864e5);
}
function setCwCool(line, nextIso) {
  const s = String(line || "");
  if (/<!--\s*cw:[\s\S]*?-->/.test(s)) {
    return s.replace(/<!--\s*cw:([\s\S]*?)-->/, (_, body) => {
      const parts = body.split(";").map((x) => x.trim()).filter(Boolean);
      const idx = parts.findIndex((x) => x.slice(0, x.indexOf("=")).trim() === "cool");
      if (idx >= 0) parts[idx] = `cool=${nextIso}`;
      else parts.push(`cool=${nextIso}`);
      return `<!-- cw:${parts.join(";")} -->`;
    });
  }
  const idMatch = s.match(/(\s+\^[\w-]+\s*)$/);
  if (idMatch) {
    return s.slice(0, idMatch.index) + ` <!-- cw:cool=${nextIso} -->` + idMatch[1];
  }
  return s.replace(/[ \t]+$/, "") + ` <!-- cw:cool=${nextIso} -->`;
}
function formatTutorPrompt(template, { typeOrTutor, contextOrSrc, text, reason }) {
  const map = {
    typeOrTutor: String(typeOrTutor || "").trim() || "-",
    contextOrSrc: String(contextOrSrc || "").trim() || "-",
    text: String(text || "").trim() || "-",
    reason: String(reason || "").trim() || "-"
  };
  return String(template || "").replace(/\{(typeOrTutor|contextOrSrc|text|reason)\}/g, (_, k) => map[k]);
}

// src/core/item-ref.js
var WIKILINK_RE = /\[\[([^\]|#\r\n]+)(?:[|#][^\]]*)?\]\]/g;
var INLINE_CODE_RE = /(`+)[\s\S]*?\1/g;
var OBSIDIAN_COMMENT_RE = /%%[\s\S]*?%%/g;
var HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
function stripCodeAndComments(text) {
  const raw = String(text || "");
  const nonFenced = raw.includes("```") || raw.includes("~~~") ? splitFenceSegments(raw).filter((seg) => !seg.fenced).map((seg) => seg.lines.join("\n")).join("\n") : raw;
  return nonFenced.replace(INLINE_CODE_RE, " ").replace(OBSIDIAN_COMMENT_RE, " ").replace(HTML_COMMENT_RE, " ");
}
function extractWikiLinks(text, { basename = false, lower = false, stripMarks = false, excludeCode = false } = {}) {
  let src = stripMarks ? stripCognitiveMarks(text) : String(text || "");
  if (excludeCode) src = stripCodeAndComments(src);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of src.matchAll(WIKILINK_RE)) {
    let name = m[1];
    if (basename) name = name.split("/").pop();
    name = name.trim();
    if (lower) name = name.toLowerCase();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push(name);
  }
  return out;
}
function firstWikiLink(text, opts = {}) {
  return extractWikiLinks(text, opts)[0] || "";
}
var itemUid = (it) => it?.file?.path ? `${it.file.path}#${it.line ?? 0}` : "";
var itemSrcRef = (it) => it?.file?.path ? `${it.file.path}#L${(it.line ?? 0) + 1}` : "";
var getInboxDir = (plugin) => trimSlashes(plugin?.settings?.inboxFolder || "");
function partitionInboxDrafts(drafts, todayIso, staleDays = INBOX_STALE_DAYS) {
  const ready = [], cooling = [], stale = [];
  for (const d of drafts || []) {
    const cool = d.meta?.cool || "", age = diffIsoDays(d.dateIso, todayIso);
    if (cool && cool > todayIso) cooling.push(d);
    else if (age > staleDays) stale.push(d);
    else ready.push(d);
  }
  return { ready, cooling, stale };
}

// src/i18n/i18n-en.js
var EN = {
  mapTitle: "Cognitive Map",
  mapOpen: "Open Cognitive Map",
  mapCount: "{n} cards",
  mapScan: "Reading cards…",
  mapRefresh: "Rescan card library",
  mapHelp: "Drag rotate · Right/Shift-drag pan · Scroll zoom · Shift/⌘-click multi-select",
  mapTouch: "1-finger rotate · 2-finger zoom & pan · Tap subject",
  mapReset: "Reset view",
  mapCenter: "Center and pivot on this card",
  mapActive: "Reviewing",
  mapReady: "Unreviewed",
  mapUnlinked: "Cards without links",
  mapTodo: "Possible tasks or notes",
  mapShell: "Missing answer",
  mapShort: "Too brief",
  mapLong: "Long or duplicate ID",
  mapLegacy: "Legacy Anki cards",
  mapOther: "Ungrouped topics",
  mapLoose: "Loose journal cards",
  mapRate: "Reviewed",
  mapMissing: "Unlinked",
  mapEmpty: "Empty topics",
  mapUnsorted: "No subject",
  mapDuplicates: "Duplicate IDs",
  mapDup: "Duplicate ID · {n} uses",
  mapTypes: "All statuses",
  mapAreas: "All subjects",
  mapFind: "Search cards, topics or notes",
  mapClear: "Clear filters",
  mapHeight: "Height = memory strength (days)",
  mapDays: "Strength {n} d",
  mapLocal: "Heights reflect local reviews only",
  mapWalkHere: "Review in sidebar",
  mapWalkScope: "Review filtered",
  mapScopeBanner: "🗺 {label} ({n})",
  mapScopeClear: "Exit filter",
  mapShowFull: "Show answer",
  mapHideFull: "Hide answer",
  mapTrailCount: "Seen {n}",
  mapRecall: "Est. recall {n}%",
  mapBurned: "Graduated",
  mapAssignSubj: "Assign subject…",
  mapAssignedSubj: "Added [[{link}]] to “{subject}”",
  mapFixDup: "Fix duplicate ID",
  mapFixedDup: "Reassigned to ^{id}",
  mapImportAnki: "Import Anki progress",
  mapImportedAnki: "Imported {n} Anki card states",
  mapImportingAnki: "Importing Anki history…",
  mapClose: "Close",
  mapQueueTutor: "Add to Tutor queue",
  mapFail: "Action failed. Try again · {e}",
  mapDraft: "{n} drafts",
  mapZoomIn: "Zoom in",
  mapZoomOut: "Zoom out",
  mapDue: "Due",
  mapDraftCat: "Pending draft",
  mapDraftDetail: "View draft",
  mapXray: "Show Tutor depth",
  mapTutorDepth: "Tutored {n} rounds",
  mapAlphaView: "Highlight useful cards",
  mapRenewed: "Cleaned {n}",
  mapCurated: "Configured subjects only",
  mapAlphaShort: "Utility",
  mapXrayShort: "Tutored",
  mapFollow: "Follow active card",
  mapFollowShort: "Follow",
  mapXrayEmpty: "Tutor view on: no Tutor sessions yet — click Probe in a card to start",
  mapEmptySlot: "Empty topic",
  mapAssetsHelped: "Used ★{n}",
  mapAssetsTutored: "Tutored {n}",
  mapInspMoreBtn: "More practice & cleanup ({n})",
  mapGuide: "Guide",
  mapGuideTitle: "Cognitive Map · 30s Guide",
  mapGuideBlocksH: "Reading the pillars",
  mapGuideBlocksB: "Taller pillars mean stronger memory (strength in days). Colors show status: translucent light blue is fresh, deep blue is solid, a silver cap is graduated, dashed top marks fading recall, and X-bracing marks hard cards. Lower depth bars count Tutor rounds; ★ marks cards used in real work; dashed frames are pending drafts.",
  mapGuideUseH: "Basic controls",
  mapGuideUseB: "Drag to rotate, scroll to zoom, Shift-drag to pan. Click a subject label to focus it, or click any pillar to read, review, probe, or clean up on the right. Bottom toggles switch Utility, Checks, Tutored, Follow, Timeline (past history or future forgetting), and AI Scope (check which subjects lack review checks).",
  mapGuideAlgoH: "Memory algorithm",
  mapGuideAlgoB: "Runs the open-source FSRS-6 spaced-repetition model (aligned with Anki) to estimate each card's strength in days and likely recall. Multi-cloze cards use median strength and flag the weakest blank. Works offline locally or imports Anki history.",
  mapGuidePalaceH: "Subject layout",
  mapGuidePalaceB: "Configured subjects keep fixed positions so the layout stays familiar as cards grow. Reviewed, tutored, and real-world-used knowledge grows taller while stale or duplicate cards can be merged or pruned—making weak spots easy to spot.",
  mapGuideRefsH: "Shortcuts",
  mapGuideRefsB: "/ Search · ←/→ Prev/next match · Enter Open selected · 0 Reset angle · +/- Zoom · Q/E Rotate · L Legend · T Timeline · Esc Close panel.",
  mapGuideWiki: "Read full documentation ↗",
  viewTitle: "Cognitive Walk",
  open: "Open Cognitive Walk sidebar",
  syncNow: "Sync now",
  head: "🗺 Cognitive Walk · {date}",
  focusTip: "Focus on one card (F or ⌥⌘→ in, F / Esc out)",
  againTip: "Draw again",
  noFocus: "No card to focus",
  backTip: "Look back at answered cards, one by one (or ↑ on the top card)",
  noPrev: "No earlier answered cards",
  prevTag: " · ↶ {n} back",
  crumbTip: "Click or press C to expand to this level, ⌘-click to open the note",
  fold: "Collapse",
  ctxStale: "The note has changed and can't be expanded: press ↻ to draw again",
  pauseTip: "Pause the timer: log this session now, start a new one when you're back",
  resumeTip: "Resume the timer",
  goal: "Today {done} / {goal}",
  goalMet: "✓ Today {done} / {goal}",
  dayTip: "{d} · {n} cards",
  streak: "{n}-day streak",
  streak0: "Start your streak today",
  left: "{n} left in this batch",
  finishMet: "Today's {goal} cards are done",
  finish: "This batch is done",
  finishMetHint: "You can stop here. Cards marked Again will come back later.",
  finishHint: "No more cards in this range. Try another range or category.",
  more10: "10 more",
  walk: "🎲 Random walk",
  counts: "Cards {c} · Clozes {z}",
  dueN: " · {n} due today",
  tabMain: "Knowledge",
  tabLang: "Language",
  tabInbox: "Inbox",
  tabTutor: "Tutor",
  all: "All",
  other: "Other",
  r7: "7 days",
  r30: "1 month",
  rAll: "All",
  emptyDue: "Nothing due or new in this range today. Try another range.",
  emptyAll: "No cards or clozes to draw",
  emptyRange: "No cards or clozes added in the last {n} days",
  emptyLang: "No language cards or clozes",
  emptySubj: "No cards or clozes in “{s}”",
  emptyType: "No cards or clozes for this card type",
  kCard: "🃏 Card",
  kCloze: "✂️ Cloze",
  again: " · 🔁 One more time",
  reveal: "👁 Reveal",
  uncardCard: "Stop using as a card (remove #card)",
  uncardCloze: "Stop using as a card (remove cloze marks)",
  uncardShort: "Drop card",
  openSrc: "Open source note",
  leechMsg: "{n} lapses",
  copyTutor: "Copy for Tutor",
  dispatchTutor: "Send to Tutor",
  suspendOne: "Suspend card",
  suspendedOne: "Suspended this card ",
  buryCard: "Bury until tomorrow",
  buriedOne: "Buried until tomorrow ",
  localModeStatus: "Plugin mode · Built-in FSRS",
  localSaved: "Saved local FSRS progress",
  ankiOfferLive: "Detected Anki running on this computer. Sync with Anki?",
  ankiOfferVault: "Detected Anki flashcards setup in this vault. Connect to Anki?",
  ankiOfferYes: "Sync with Anki",
  ankiOfferNo: "No thanks, stay here",
  tutorDispatched: "Dispatched to Agent Deck",
  tutorDispatchFallback: "Dispatch failed, copied to clipboard instead: {e}",
  tutorCopied: "Copied for socratic-tutor",
  tutorCopyFail: "Copy failed: {e}",
  tutorManual: "Manual review check",
  tutorLabel: "Tutor check",
  tutorPrompt: "Run a targeted 2-3 turn socratic-tutor check below. Do NOT lecture or reveal cloze answers upfront:\n- Topic/Type: {typeOrTutor}\n- Context: {contextOrSrc}\n- Content:\n{text}\n- Trigger: {reason}\nAsk me to explain the mechanism or boundary first. Only on a real gap, propose 1 sharper rewrite draft or suggest dropping the card.",
  pacingHint: "{c} notes added in 14d; at {g}/day your queue will fill soon",
  inboxEmpty: "Inbox is empty",
  draftStats: "{c} cards · {b} clozes",
  noLinkTag: "Unlinked",
  promote: "Promote",
  dismiss: "Dismiss",
  toTutor: "To Tutor",
  defer1d: "Defer 1d",
  keepPlain: "Keep plain text",
  promotedTo: "Promoted to “{p}” ",
  noTarget: "Target note “{p}” not found (not created)",
  dupTarget: "Target note “{p}” already has this block",
  dismissedMsg: "Dismissed draft ",
  dismissedManyMsg: "Dismissed {n} stale drafts ",
  movedTutorMsg: "Moved to Tutor queue ",
  keptPlainMsg: "Kept plain text ",
  deferredTo: "Deferred until {d}",
  coolingH: "Cooling ({n})",
  coolUntil: "Until {d}",
  staleH: "Stale ({n})",
  dismissAllStale: "Dismiss all",
  srcCopied: "Copied session source: {s}",
  srcMissing: "Source note not found: {s}",
  srcFallback: "Block ID not found; opened note",
  tutorEmpty: "Tutor queue is empty",
  tutorDone: "Done",
  tutorDoneMsg: "Marked done ",
  notInAnki: "Not in Anki yet",
  noAnkiCard: "Not found in Anki",
  ankiDown: "Anki is not running ",
  retry: "Retry",
  suspended: "Suspended",
  buried: "Buried",
  isNew: "New",
  dueToday: "Due today",
  learning: "Learning",
  inDays: "Due in {n} days",
  interval: "Interval {n} days",
  noSnap: "No Anki progress from a computer yet",
  noRelay: "Sync is off: you can read cards here but not answer them",
  answeredHere: "✓ Answered on this device",
  answeredOn: "Already answered on {dev}",
  queuedPhone: "Answered on {dev}, waiting to go into Anki",
  notDue: "Not due yet",
  changedElsewhere: "Progress just updated: already answered elsewhere",
  ease1: "Again",
  ease2: "Hard",
  ease3: "Good",
  ease4: "Easy",
  nextDays: "✓ Next in {n} days",
  soon: "✓ Back soon",
  savedUp: "✓ Uploaded · your computer will add it to Anki",
  savedLocal: "✓ Saved here · will upload when online",
  durWarn: " · ⚠️ Review time not recorded in Anki",
  notRecorded: "Not recorded in Anki: {e}",
  rejected: "Anki did not accept the answer",
  goalDone: "Today's {goal} cards are done 🎉",
  noMark: "No #card or cloze marks in this block",
  changed: "The note has changed since it was loaded. Refresh and try again.",
  uncarded: "This block in “{f}” is no longer a card ",
  undo: "Undo",
  undone: "Undone",
  cantUndo: "The note changed again, can't undo",
  logFail: "Couldn't log the review session: {e}",
  logTpl: "DONE {start}-{end} Reviewed {n} cards ({detail})",
  logAns: "answered {n}",
  logAgain: "again {n}",
  logLook: "viewed {n}",
  ankiSyncFail: "Anki sync failed: {e}. Your reviews are saved in Anki and will go up with the next sync.",
  justNow: "just now",
  sAgo: "{n}s ago",
  mAgo: "{n} min ago",
  hAgo: "{n} h ago",
  dAgo: "{n} d ago",
  offD: "Phone sync is off · add an Upstash database in settings to review on your phone",
  offM: "Sync is off · enter the same Upstash URL and token as on your computer to answer cards",
  err: "Can't reach the sync server: {e}",
  errLocal: " · {n} answers saved here, they'll upload when online",
  connecting: "Connecting…",
  dPhone: "📱 {dev} active {ago}",
  dFromPhone: "{n} phone answers added to Anki today",
  dIdle: "Sync OK · progress checked {ago}",
  dNoPhone: " · phone seen {ago}",
  dAnkiDown: "Anki isn't running · phone answers will be added when it starts",
  dWaiting: " · {n} waiting",
  mLive: "Computer online · Anki running · progress synced {ago}",
  mNoAnki: "Computer online, Anki not running · answers are queued",
  mOffline: "Computer offline since {ago} · using its last progress",
  mNever: "No computer has connected yet",
  mToday: "Answered here today: {n} · in Anki {a} · waiting {w}",
  mLocal: " · not uploaded {n}",
  mRejected: " · rejected {n}",
  hintOffline: "Nobody changes Anki while the computer is off, so this progress is still current. Answers here wait until it's back.",
  hintNoAnki: "Queued answers go into Anki as soon as it starts.",
  devices: "Devices",
  recent: "Recent answers",
  none: "None today",
  stSaved: "Saved",
  stUp: "Uploaded",
  stAnki: "Anki",
  thisDev: " (this one)",
  rejectedAs: "Rejected by Anki: {e}",
  ivl: "in {n} d",
  ivl0: "back soon",
  ankiOn: "Anki running",
  ankiOff: "Anki not running",
  cardDeleted: "Anki did not accept it (card deleted?)",
  sJournal: "Journal folder",
  sJournalD: "Leave empty to follow the core Daily notes folder and date format. Cards in journals are dated by the journal date, others by file creation time.",
  sExclude: "Excluded folders / files",
  sExcludeD: "Comma separated",
  sPrivate: "Private links",
  sPrivateD: "Blocks containing these links are never drawn (comma separated)",
  sCount: "Cards shown at once",
  sGoal: "Daily goal (cards)",
  sAutoOpen: "Open a Cognitive Map tab every day",
  sAutoOpenD: "The first time you open Obsidian each day, add a tab to the right sidebar without taking focus",
  sWeight: "Weighting",
  sRecent: "Favor newer cards",
  sRecentD: "The newest cards are this many times more likely to be drawn than very old ones, fading with age (halves about every 3 months); 1 = no preference",
  sDue: "Among due cards, favor the most overdue",
  sDueD: "Due cards always come first; this only sets their order. Each step overdue (more than 1 / 7 / 30 days) multiplies the weight by this number; 1 = no preference",
  sSubjB: "Weight by subject",
  sSubjBD: "Multiply how likely this subject's cards are to be drawn; 1 = no preference. All weights multiply together",
  sSubjPauseTip: "Pause subject (skip in All deck while keeping its chip browsable)",
  sBoost: "Favor cards linking to",
  sBoostD: "Cards whose block or parent blocks link to these pages (comma separated, case-insensitive) get the multiplier below",
  sBoostN: "Multiplier for those links",
  sBoostND: "1 = no preference",
  sSubjects: "Subjects",
  sSubjectsD: "One per line: “Name: link, link | folder, folder”. A card belongs to the first subject whose links appear in it or its parent blocks, or whose folders contain it; others go to “Other”.",
  sSubjectsSemanticD: "Semantic embedding plugin detected: unmatched cards are automatically assigned to the closest subject.",
  sSuggest: "Suggest subjects from your cards",
  sSuggestD: "Looks at the pages your cards and their parent blocks link to and the folders they're in, and picks the few that split your cards best (cards already in a subject don't count). They're added above; rename, merge or delete them as you like.",
  sSuggestB: "Suggest",
  suggestNone: "No links or folders are shared by enough cards",
  suggestAdded: "Added {n} subjects; rename, merge or delete them in settings",
  sLang: "Language cards",
  sLangP: "Language link pattern (regex)",
  sLangPD: "Cards linking (in the block or its parents/children) to a page whose name matches go to a separate “Language” tab. Leave empty to turn this off.",
  sLangE: "Pages that don't count",
  sLangED: "Comma separated",
  sLangG: "Guess foreign-word clozes",
  sLangGD: "Clozes that hide only English or Japanese words, or whole English sentences, count as language cards even without links",
  sKnow: "Concept folders",
  sKnowD: "Clozes linking to pages in these folders are never guessed as language cards (comma separated)",
  sAnki: "Anki",
  sAnkiR: "Answer into Anki",
  sAnkiRD: "After revealing, answer Again / Hard / Good / Easy and the review goes straight into Anki (on a computer, Anki must be running with AnkiConnect). Only cards that are due or new are drawn. Each review records the real time spent, from the previous action to this one, excluding pauses, at most 60 seconds per card (newer AnkiConnect takes it directly; older versions ignore it unless patched).",
  sSched: "Scheduler",
  sSchedMode: "Mode",
  sSchedModeD: "Review inside the plugin by default (built-in FSRS-6, saved to fsrs-state.json). Switch to Anki only if you want AnkiConnect sync.",
  sSchedAnki: "Connect to Anki (AnkiConnect)",
  sSchedLocal: "Review in plugin only (default, no Anki)",
  sFsrsRet: "Desired retention",
  sFsrsRetD: "Recommended 0.85–0.92 (default 0.90); higher means shorter intervals",
  sFsrsMax: "Maximum interval (days)",
  sFsrsLearn: "Learning steps",
  sFsrsLearnD: "Comma-separated s/m/h/d; empty = graduate on first pass",
  sFsrsRelearn: "Relearning steps",
  sFsrsFuzz: "Interval fuzz (load-balanced)",
  sFsrsFuzzD: "Spread intervals toward lighter days so cards don't pile up on one date",
  sFsrsBury: "Bury sibling cards on answer",
  sFsrsBuryD: "After answering one cloze/reversed card of a note, defer its siblings until tomorrow",
  sFsrsEasyDays: "Easy days",
  sFsrsEasyDaysD: "Weekdays to lighten review load (e.g. Sat, Sun or 周六, 周日; comma-separated)",
  sFsrsWeights: "FSRS weights (optional: 19 for FSRS-5 or 21 for FSRS-6)",
  sFsrsWeightsD: "Leave empty for defaults, or paste comma-separated weights from the Anki FSRS optimizer",
  sFsrsWeightsBad: "Invalid weights: leave empty or provide 19 or 21 numbers",
  sFsrsSubjWeights: "Per-subject FSRS weights (optional)",
  sFsrsSubjWeightsD: "One per line: “Subject: 19 or 21 comma-separated weights”. Unlisted subjects use global weights.",
  sFsrsSubjWeightsBad: "Invalid subject weights: each line must be “Subject: 19 or 21 numbers”",
  sExportRevlog: "Export revlog CSV",
  sExportRevlogD: "Export standard fsrs-optimizer CSV (also saved as fsrs-revlog.csv in the plugin folder)",
  sExportRevlogB: "Export CSV",
  exportRevlogOk: "Exported {count} review rows to {path}",
  exportRevlogEmpty: "No local review logs to export yet",
  exportRevlogFail: "Export failed: {e}",
  sImportAnki: "Import progress from Anki",
  sImportAnkiD: "One-time migration of stability, difficulty, interval, and reps from local Anki into built-in FSRS",
  sImportAnkiB: "Import now",
  importAnkiOk: "Imported {imported} cards (skipped {skipped})",
  importAnkiFail: "Anki import failed: {e}",
  sAnkiUrl: "AnkiConnect URL",
  sDurChk: "Check the review time",
  sDurChkD: "After answering, check that the review time reached Anki and warn on the card if it didn't. Newer AnkiConnect (with the /api/v1 interface) takes the time directly; older versions need a patch (card.timer_started -= duration in answerCards), which updates remove",
  sAutoSync: "Sync AnkiWeb after answering",
  sAutoSyncD: "Ask Anki to sync 3 minutes after the last answer (or when the panel is closed). Requires an AnkiWeb login in Anki.",
  sLog: "Log review sessions in the journal",
  sLogD: "Each session (ends 3 minutes after the last action or when the panel closes) adds a line after today's properties; reviewing again within 10 minutes extends it. The time is the real time spent on each card, added up. Stepping away? Press ⏸ at the top of the panel: the timer stops, the session is logged now and a new line starts when you're back.",
  sLogTpl: "Log line format",
  sLogTplD: "Use {start} {end} {n} {detail} {recap}. Empty = “{tpl}”",
  sSync: "Phone sync (Upstash)",
  sSyncD: "Answers made on your phone go through an Upstash Redis database and reach Anki on your computer within seconds. Use the same database on every device. Only card IDs, ratings, times, device names and an Anki progress snapshot (card IDs) are uploaded, never card content.",
  sRelayUrl: "REST URL",
  sRelayUrlD: "The REST API URL from the Upstash console (https://…upstash.io)",
  sRelayTok: "REST token",
  sRelayTokD: "The token from the same section (not the read-only one)",
  sDevName: "This device's name",
  sDevNameD: "Shown in the sync status; stored on this device only",
  sTest: "Test connection",
  sTestOk: "Connected ({ms} ms)",
  sTestFail: "Failed: {e}",
  sSound: "Sounds",
  sSoundD: "A rising chime for Good / Easy, a falling one for Again / Hard, plus small sounds for reveal and remove. Synthesized with Web Audio.",
  sAnim: "Sparks",
  sAnimD: "A small burst at the answer button: up for right, down for wrong",
  sVol: "Volume",
  sVolD: "0 = mute",
  sTry: "Preview",
  sCardTypes: "Card types",
  sCardTypesD: "One per line: “Name: #ct/tag”. Matches on the card line or its parent chain.",
  sTypeBoost: "Weight by card type",
  sTypeBoostD: "Multiplier for each card type (min 0.1, 1 = neutral)",
  sInbox: "Inbox folder",
  sInboxD: "Folder for daily card drafts (leave empty to hide Inbox & Tutor tabs)",
  sPromoteTarget: "Promote target note",
  sPromoteTargetD: "Leave empty for today's business-day journal",
  sInsertBefore: "Insert before matching line (regex)",
  sInsertBeforeD: "Insert before the first line matching this regex; leave empty to append",
  sLeech: "Leech threshold (lapses)",
  sLeechD: "Prompt Socratic Tutor help once Anki lapses reach this number; 0 = off",
  togglePlayMode: "Toggle Classic / Play mode",
  playModeDisabled: "Enable Play mode in Settings first",
  playTipOn: "Play mode active — click to switch back to Classic",
  playTipOff: "Classic mode — click to switch to Play mode",
  sGamify: "Enable Play mode toggle",
  sGamifyD: "Shows a ✦ toggle in the header to switch losslessly between Classic and Play; scheduling and notes stay untouched",
  sFxPack: "Play sound pack",
  sFxPackD: "Synthesized live with Web Audio; no audio files bundled",
  fxPackMarimba: "Warm Marimba",
  fxPackPaper: "Paper & Tactile",
  fxPackChime: "Glass Chime",
  sSimpleRating: "Two-button rating (Forgot / Good)",
  sSimpleRatingD: "Show only “Forgot (1)” and “Good (3)” to reduce decision fatigue in either mode",
  simpleAgain: "Forgot",
  simpleGood: "Good",
  sSwipe: "Focus-mode swipe gestures",
  sSwipeD: "Active only in Focus mode ◎: swipe left Again, right Good; short cards also support up Easy / down Hard",
  swipeOff: "Off",
  swipeMobile: "Mobile only",
  swipeAlways: "Desktop & mobile",
  sGamepad: "Bluetooth gamepad",
  sGamepadD: "Review with a controller: A reveal/Good · B Again · X Hard · Y Easy · D-pad navigate (polls only while connected)",
  sInterludeFolder: "Local gallery / quotes folder (optional)",
  sInterludeFolderD: "Vault folder or note path (e.g. Extras/Cheer) for Play-mode interludes; respects excluded folders and privacy rules",
  sInterludeEvery: "Interlude interval (cards)",
  sInterludeEveryD: "Show a local image or quote after every N answers",
  ghostTip: "Ghost recovery: recall {lit}/{total} times in a row",
  ghostClearedFloat: "Ghost cleared ✓",
  hillHead: "Next 7 days due ({n} cards)",
  hillToday: "Today",
  interludeTag: "🌿 Breather",
  interludeNext: "Keep walking",
  sRestPass: "Rest Pass (gentle streak buffer)",
  sRestPassD: "Earn 1 Rest Pass every 5 full goal days (max 2); auto-spent if a day is missed",
  dayRestTip: "{d} · Streak kept by Rest Pass",
  restPassTip: "{n} Rest Pass(es) ({left} more goal days for +1)",
  restPassFullTip: "Rest Passes full ({n} max)",
  questsTip: "Daily light quests (click to toggle)",
  questsHead: "Today's light quests",
  questDoneFloat: "Quest done ✦",
  qWarmup: "Warm up with {target} cards",
  qFocus5: "Answer {target} cards in Focus mode ◎",
  qRescue: "Rescue {target} Again card",
  qPrune: "Prune or triage {target} item (Inbox / Graduate / Drop)",
  qReunion: "Revisit {target} long-seen card",
  qWander: "Walk across {target} subjects (2+ cards each)",
  walkStyleTip: "Switch opening draw style",
  wsStandard: "Standard",
  wsWarmup: "Low-friction",
  wsArchaeology: "Archaeology",
  wsMinefield: "Minefield",
  wsWarmup5: "5-card warmup",
  leechPlayMsg: "Stubborn card · encounter #{n}",
  leechClearedFloat: "Stubborn card tamed ✓",
  recapLeeches: "Tamed {n}",
  recapQuests: "Quests {d}/{total}",
  stage0: "New",
  stage1: "Sprout",
  stage2: "Rooted",
  stage3: "Steady",
  stage4: "Evergreen",
  rescuedFloat: "Rescued ✓",
  flowUp: "Flow · {n}",
  burnFloat: "Graduated ✦",
  againTuck: "✓ Tucked · back in {n}",
  flowTip: "Honest flow · {n} cards (Again never resets)",
  flowLv1: "Warmed",
  flowLv2: "Rhythm",
  flowLv3: "In flow",
  goalLastOne: "Last card — light the lantern!",
  burnBtn: "Graduate",
  burnTip: "Graduate card: suspend in scheduler while keeping note marks intact (undoable)",
  burnedOne: "Graduated and suspended (note kept) ",
  wrapUp: "Wrap up",
  wrapUpTip: "Wrap up gracefully: finish Again cards plus at most 2 regular cards",
  leftWrap: "Wrapping up · {n} left",
  finishWrap: "Wrapped up cleanly",
  finishWrapHint: "Remaining cards will wait for next time",
  resumeGoal: "Resume daily goal",
  more5: "5 more",
  recapStats: "{n} cards · ~{m} min",
  recapStepsOnly: "{n} cards",
  recapRescued: "Rescued {n}",
  recapMilestones: "Leveled {n}",
  recapBurned: "Graduated {n}",
  recapOldestDays: "Longest reunion · {d}d",
  recapOldestLate: "Long time no see",
  recapCopy: "Copy summary",
  recapCopied: "Summary copied",
  tutorBtn: "Tutor",
  tutorBtnDeckTip: "Dive deeper in Agent Deck with Socratic Tutor (T)",
  tutorBtnChatTip: "Open inline Socratic Tutor drawer (T)",
  tutorBeforeReveal: "Stuck before reveal: guide without spoilers",
  tutorAfterReveal: "Dive deeper after reveal: probe mechanism & edge cases",
  tutorKickoff: "I am stuck on this card. Start your first Socratic Tutor question.",
  tutorThinking: "Thinking of a question…",
  tutorPlaceholder: "Explain in your own words or ask (Enter to send, Shift+Enter newline)",
  tutorSend: "Send",
  tutorJustTell: "Just tell me",
  tutorJustTellPrompt: "Just tell me clearly, then test me with one follow-up.",
  tutorResetTip: "Restart this tutor chat",
  tutorCloseTip: "Collapse drawer (keeps history)",
  tutorToDeck: "Agent Deck",
  tutorCopyShort: "Copy",
  tutorNoKey: "Built-in Tutor needs an API key (OpenAI-compatible / Claude / Gemini, or a local Ollama URL).",
  tutorOpenSettings: "Open settings",
  tutorErr: "Tutor request failed: {e}",
  sTutorEngine: "Tutor mode",
  sTutorEngineD: "Agent Deck is installed: Auto dispatches to it for full Socratic Tutor sessions, or switch to the built-in inline chat",
  sTutorNoDeckD: "Click Tutor (T) on any card to open the built-in Socratic Tutor chat below the card (supports OpenAI-compatible, Claude, Gemini, or local Ollama).",
  tutorEngAuto: "Auto (prefer Agent Deck)",
  tutorEngDeck: "Agent Deck (external agent)",
  tutorEngBuiltin: "Built-in inline chat (BYOK)",
  sTutorProvider: "API format",
  sTutorProvOpenai: "OpenAI-compatible (OpenAI / DeepSeek / Ollama)",
  sTutorProvAnthropic: "Anthropic Claude",
  sTutorProvGemini: "Google Gemini",
  sTutorBaseUrl: "Base URL (optional)",
  sTutorBaseUrlD: "Leave empty for provider default; local URLs (e.g. http://127.0.0.1:11434/v1) work without a key",
  sTutorModel: "Model (optional)",
  sTutorModelD: "Leave empty for the provider's default model",
  sTutorApiKey: "API key",
  sTutorApiKeyD: "Stored locally in plugin data.json; sent only to the endpoint you configure",
  harvestCmd: "Harvest recent questions to drafts",
  harvestTitle: "Cognitive Delta Harvest",
  harvestScan: "Scan questions",
  harvestScanning: "Scanning…",
  harvestEmpty: "No new high-signal questions in this window",
  harvestStats: "{n} candidates ({b} /btw · {src})",
  harvestSrcDeck: "Agent Deck + Journal",
  harvestSrcFeed: "Journal + /btw feed",
  harvestSrcLocal: "Journal + Local memory",
  harvestDraft: "Draft",
  harvestSave: "Save to Inbox",
  harvestSaved: "Saved draft to “{p}” ",
  harvestDupKey: "Draft with this key is already in Inbox",
  harvestAiGen: "AI Draft",
  harvestAiBusy: "Drafting…",
  harvestStyleQa: "Q&A",
  harvestStyleCloze: "Cloze",
  harvestCoolNow: "Ready now",
  harvestCool1d: "Cool 1d",
  harvestConfirmReset: "Edits kept; click again to reset draft to template",
  harvestHide: "Hide",
  harvestExpand: "Show harvest",
  harvestHasCard: "Re-asked card: {r}",
  harvestPrevQ: "Prev: {q}",
  harvestParentTask: "Parent: {t}",
  harvestNoBtwAns: "Client history stored question only (no answer recorded)",
  harvestAnsPreview: "View answer snippet",
  harvestBatchPrompt: "Copy Batch Prompt",
  harvestBatchDelegate: "Delegate Batch",
  harvestDismissed: "Dismissed & recorded ",
  inboxSetupMsg: "Card Inbox is not enabled yet. Enabling creates drafts in `Card Inbox/` so you review before promoting to active cards.",
  inboxSetupBtn: "Enable Card Inbox",
  inboxSetupDone: "Card Inbox enabled",
  tutorChat: "Chat",
  tutorSaveDraft: "Save draft",
  reasonBtw: "/btw",
  reasonConcept: "Concept",
  reasonConfuse: "Confused",
  reasonContrast: "Contrast",
  reasonHypothesis: "Check",
  reasonBelief: "Belief update",
  reasonTaste: "Taste / rule",
  reasonCustom: "Custom rule",
  reasonDigest: "Yesterday",
  reasonTermFix: "Term fix",
  reasonVerify: "Verify",
  reasonQMark: "❓",
  reasonUserAns: "✍️",
  reasonRefuted: "Refuted",
  reasonDream: "Dream",
  harvestPromoteNow: "Promote now",
  editDraftBtn: "Edit",
  saveDraftBtn: "Save",
  saveAndPromote: "Save & promote",
  draftUpdated: "Draft updated ",
  replaceCardBtn: "Replace card",
  cardReplaced: "Card replaced ",
  queueTutor: "Add to Tutor queue",
  queueTutorShort: "Queue Tutor",
  queuedTutorMsg: "Added to Tutor queue ",
  tutorAddPlaceholder: "Type a concept or question, Enter to tutor…",
  tutorAddBtn: "Add",
  tutorManualAdd: "Manual",
  manualCapture: "Captured",
  cmdSendTutor: "Send line / selection to Socratic Tutor",
  cmdSendInbox: "Save line / selection to Inbox draft",
  cmdEmptyLine: "Current line and selection are empty",
  sGrpCore: "Core Review & Scheduler",
  sGrpDelta: "Cognitive Delta Workflow",
  sGrpTutor: "Socratic Tutor",
  sGrpPlay: "Audio, Visuals & Play Mode",
  sGrpAdv: "Weights, Language, Advanced & Sync",
  sCogPreset: "One-click Cognitive Delta setup",
  sCogPresetD: "Fill default `Card Inbox` folder and 4 `#ct/*` card types without touching existing notes",
  sCogPresetBtn: "Enable preset",
  sWeeklyBudget: "Weekly promote budget",
  sWeeklyBudgetD: "Gentle weekly cap in Inbox to protect attention bandwidth (0 = off)",
  sDeltaTriggers: "Custom triggers / regex",
  sDeltaTriggersD: "Extra words or `/regex/iu` to harvest from notes & chats (line or comma-separated; supports `#ct/check: word`)",
  sDeltaIgnore: "Custom ignore rules / regex",
  sDeltaIgnoreD: "Skip lines matching these words or `/regex/iu` (overrides triggers & /btw)",
  sDeltaRuleBad: "Ignored invalid or oversized regex in rules: {r}",
  harvestRevisitTutor: "Revisit in Tutor",
  wildLapseReason: "Re-asked in real work",
  nudgeDueBtn: "Review sooner",
  nudgedDueMsg: "Moved card back to today's queue ",
  nudgeAlreadyDue: "Already due in today's queue",
  wildLapseKickoff: "I already had this card, yet asked it again in real work. Contrast my prior mental model with the new context and find why transfer failed.",
  lapseCardMissing: "Original card block not found; opened Tutor chat to draft a fresh insight instead",
  scenarioBtn: "Test transfer",
  scenarioTip: "Test this mature card with an unseen scenario or subtle failure case",
  scenarioKickoff: "Test my transfer on this card using 1 unseen practical scenario or subtle failure case.",
  tutorScenarioReason: "Mature card transfer check",
  retireObsolete: "Obsolete / AI handles now (Drop card)",
  retiredObsoleteMsg: "Retired as obsolete ",
  markHelped: "Helped in real work ★",
  markedHelpedMsg: "Logged 1 real-world hit ★ ",
  helpedBadgeTip: "Marked useful in real work {n} time(s)",
  inboxAddPlaceholder: "Quick note to Inbox (supports `thought X -> actually Y`, Enter)",
  inboxBeliefToggle: "Flip",
  inboxBeliefBefore: "Thought…",
  inboxBeliefAfter: "Actually…",
  budgetLabel: "Promoted {n} / {max} this 7d",
  budgetFull: "· Near cap — prioritize decision-changing cards or consolidate old ones",
  pasteChatBtn: "Paste AI chat",
  pasteChatPh: "Paste a ChatGPT / Claude / Gemini conversation or key excerpt…",
  pasteDeepAiBtn: "AI deep extract (1–3)",
  pasteLocalBtn: "Local rule extract",
  pasteCopyPromptBtn: "Copy deep prompt",
  pasteEmpty: "Paste some conversation text first",
  pasteNoHits: "No rule matches — try “AI deep extract”",
  pasteFound: "Extracted {n} candidate(s) from pasted chat",
  pasteAiSaved: "AI mined {n} high-Alpha draft(s):",
  pasteSaveAll: "Save all to Inbox",
  mergeToggleBtn: "Consolidate",
  mergeCancelBtn: "Cancel merge",
  mergeAddCard: "Add to merge basket",
  mergeAddedMsg: "Added card to Inbox merge basket",
  mergeBasketFull: "Merge basket holds at most 5 cards",
  mergeBasketDup: "Card is already in merge basket",
  mergeNeedTwo: "Select at least 2 Inbox drafts, or use “Add to merge basket” on walk cards",
  mergeAiBtn: "AI condense to 1 card",
  mergeTplBtn: "Template merge",
  mergeCopyBtn: "Copy merge prompt",
  mergeClearSrc: "Remove selected drafts after merge",
  mergeRetireCards: "Uncard selected walk cards as merged",
  mergeDoneMsg: "Consolidated into 1 principle card ",
  mergeBasketLabel: "{n} walk card(s) in basket",
  mergeClearBasket: "Clear basket",
  reasonAlpha: "★ High-Alpha",
  harvestQuickInbox: "⚡ Quick Inbox",
  starShortTip: "Helped in real work ★ (S)",
  starFloat: "★ Real-world hit!",
  recapHelped: "Real-world ★ {n}",
  easyFloat: "Breezy ✦",
  halfwayFloat: "Halfway there ✦",
  lastOneFloat: "Last card!",
  promoteFloat: "Promoted ✓",
  draftFloat: "Queued ✓",
  inboxKeysHint: "↑↓ select · ␣/⏎ act · P promote · X dismiss · D defer · E edit · ⌘Z/Z undo",
  tutorKeysHint: "↑↓ select · ␣/⏎ chat · X done · ⌘Z/Z undo",
  alphaHitChip: "★ {n} hits",
  tutorPromoteDone: "Promote & done",
  finishDeltaPulse: "✦ Harvest {n} new question(s) from today →",
  finishInboxBridge: "Triage {n} Inbox draft(s) →",
  wsSpatial: "Spatial tour",
  mapShallowTower: "Solid but untested",
  mapDeepSeed: "Tutored, still building",
  mapHub: "Cross-subject cards",
  mapShallowTag: "Not tutored / untested",
  mapDeepSeedTag: "Tutored · building",
  mapHubTag: "Links {n} subjects",
  mapBridgeWalk: "Review linked cards",
  mapBridgeWalkLabel: "Linked · {topic}",
  mapTimeTip: "Timeline (past history / future forgetting)",
  mapTimeShort: "Timeline",
  mapTimeToday: "Today",
  mapTimeApprox: "{n} missing history, estimated",
  mapTimeAnkiOnly: "Anki mode: future preview only",
  mapTimeSimBanner: "Preview: {d} (click for Today)",
  mapTimeReinforce: "Review fading ({n})",
  mapSimTag: "Preview {d}",
  mapApproxTag: "Estimated",
  mapTimeReinforceScope: "Review fading · {d}",
  mapDraftPreviewTip: "Target: {loc} ({count} existing · {bridges} linked)",
  mapDraftDenseHint: "Busy topic — consider merging or skipping",
  redTeamTitle: "Error-hunt drill ({n} cards)",
  redTeamPh: "Point out which card rule this snippet violates first…",
  redTeamSettleHint: "Record your result per card:",
  redTeamDigTip: "Add 1 round of Tutor probing",
  redTeamCommitBridge: "Mark link mastered",
  redTeamBridgeSaved: "Saved mastered link for these cards ",
  redTeamKickoff: "Generate a plausible snippet that subtly violates one of these cards, and ask me to spot the flaw.",
  mapCrystallizedBadge: "Merged from {n} cards",
  redTeamBtn: "Error hunt ({n})",
  mapCrystallizeBtn: "Merge these {n} cards",
  mapCrystallizeHint: "{n} small cards in this topic can be merged into 1 core card",
  mapSpotlightActive: "Focus collecting (7d)",
  mapEmptySlotSub: "This priority topic has no formal cards yet:",
  mapSpotlightOn: "Collect for 7 days",
  mapSpotlightOff: "Stop collecting",
  mapSpotlightSet: "Enabled 7-day focus collection for “{topic}”",
  mapSpotlightCleared: "Disabled focus collection for “{topic}”",
  mapExploreSeed: "Why does it matter? Key boundaries & common mistakes?",
  mapCopyExplore: "Copy question outline",
  mapExplorePrompt: "I'm filling in the topic “{topic}”. Ask me 3 key questions to build intuition and check criteria:",
  reasonSpotlight: "Focus",
  reasonFrontier: "New topic",
  reasonDebt: "Add check",
  reasonSaturated: "Crowded",
  harvestSaturatedHint: "Crowded topic · merge or skip",
  budgetFlowNew: "New {n}",
  budgetFlowReinforce: "Review {n}",
  budgetFlowCryst: "Merged {n}",
  mergeCrystallizeCards: "Retire these source cards after merge",
  mapSilentMasteryTag: "Used often without lapses — safe to graduate",
  mapCliffDesc: "{ai} AI tasks in 30d with only {wt} check card(s) (#ct/check) — easy to accept AI output blindly.",
  mapBuildWatchtower: "Draft 1 check card",
  mapWatchtowerSeed: "Which hidden edge case or failure mode must be verified when checking AI output here?",
  mapWatchtowerAns: "List concrete checks and counterexamples (refine from recent tasks).",
  mapCliffLabel: "Add check criteria",
  mapWatchtowerDraftSaved: "Drafted a check card & set 7d reminder in “{p}” ",
  mapCliffBarHead: "⚠ Missing checks ({n}):",
  mapBoundaryTip: "Check AI delegation vs human review coverage per subject",
  mapBoundaryShort: "AI scope",
  wildHitHead: "★ {n} likely real-world hit(s) on existing cards",
  wildHitConfirm: "Confirm ★",
  wildHitIgnore: "Ignore",
  wildHitIgnored: "Ignored this real-world hit ",
  wildHitPreviewTip: "Click to expand or collapse matched card",
  mapCrystallize: "Mergeable topics",
  redTeamExternalHint: "Error-hunt prompt dispatched/copied. Record your outcome per card below or mark links mastered:",
  redTeamMenu: "Error-hunt drill",
  mapBoundarySummary: "Core {s} · Checked {w} · Gaps {c}",
  mapEmptySlotsBar: "Click a topic to enable 7d focus collection or copy questions:",
  undoAnswerBtn: "Undo rating",
  undoAnswerTip: "Undo this rating and re-rate (⌘Z / Z)",
  answerUndone: "Last rating undone",
  undoTriageBtn: "↶ Undo",
  undoTriageCount: "↶ Undo ({n})",
  undoTriageTip: "Undo last triage action (⌘Z / Z)",
  editCardTip: "Edit this card inline (E)",
  moreActionsTip: "More actions",
  cancel: "Cancel",
  walkKeysHint: "␣/⏎ Reveal/Good · 1-4 Rate · J/K Nav · F Focus · C Context · E Edit · T Tutor · M Mute · ⌘Z/Z Undo",
  emptyShowAllRange: "Show all dates",
  emptyShowAllSubj: "Show all subjects",
  emptyClearType: "Clear type filter",
  emptyAllGuide: 'Write "- Question #card" (indented answer) or ==cloze== in any note to start reviewing.',
  mapPrevMatch: "Previous matched card (←)",
  mapNextMatch: "Next matched card (→)",
  mapLegendBtn: "Legend",
  mapLegendTip: "Toggle legend (hover to highlight / click to filter)",
  mapLegendHint: "Hover swatch to highlight cards · click to lock filter",
  mapLegendSolid: "Solid",
  mapLegendShort: "Fresh",
  mapLegendWeather: "Fading",
  mapLegendBraced: "Hard",
  mapLegendBurned: "Graduated",
  mapLegendPilings: "Tutored",
  mapLegendHelped: "Used ★",
  mapLegendReady: "Unreviewed",
  mapPeekWeather: "Est. recall {n}%",
  mapPeekBridges: "{n} linked",
  mapPeekContrast: "Contrast",
  mapPeekCorrection: "Correction",
  mapPeekCheck: "Check",
  mapCompassReset: "Reset view angle (0)",
  mapCompassTurn: "Rotate clockwise 90°",
  mapOverview: "Overview",
  mapBridgesHead: "Cross-subject links ({n})",
  mapBridgesMore: "+{n} more",
  mapBridgeFlyTip: "Hover to highlight link · click to jump to card",
  mapTimePlay: "Play history",
  mapTimePause: "Pause playback",
  mapTimeDeltaPast: "{a} reviewed vs {b} today · {v} shown",
  mapTimeDeltaFuture: "{n} fading soon",
  mapHealthTip: "Checks view (Green: OK · Amber: long/dup · Red: missing answer/link)",
  mapHealthShort: "Checks",
  mapTerrCourts: "{n} cards · {c} topics",
  mapTerrClickHint: "Click label to focus subject",
  mapTerrWarn: "Needs cleanup {n}",
  mapRulerDormant: "Height: unreviewed (0d)",
  mapRulerBand: "Height: strength ≥ {d}d",
  mapCtxFocus: "Zoom to card",
  mapCtxPivot: "Set rotation pivot here",
  mapCtxFocusDist: "Focus subject",
  mapCtxWalkDist: "Review subject ({n})",
  mapExportPng: "Export Cognitive Map PNG",
  mapExportedPng: "Exported Cognitive Map PNG",
  mapCurveLabel: "Est. forgetting curve (strength {s} d)",
  mapCurveHorizon: "Next {d} d",
  mapSibPrev: "Previous card in topic",
  mapSibNext: "Next card in topic",
  mapMinimapLabel: "Minimap",
  mapPackEmpty: "No rule cards to export in this scope",
  mapPackCopied: "Copied {n} rule(s) from “{topic}” for AI",
  mapPolicyRedline: "Mark as Core (keep hands-on)",
  mapPolicyDelegate: "Mark as AI-delegable (keep checks)",
  mapPolicyAuto: "Reset to auto",
  mapPolicySaved: "Updated AI scope for “{name}”",
  mapPolicyRedlineShort: "⚑ Core",
  mapPolicyDelegateShort: "AI-delegable",
  mapNoviceRedlineDesc: "Marked “{name}” as Core, yet only {act} card(s) are reviewed vs {ai} AI tasks in 30d — consider probing a few yourself first.",
  mapNoviceProbeBtn: "Probe 1 card now",
  mapBoundaryAttr: "Matched {a}/{tot} AI tasks",
  mapTerrDepth: "Mix: Recall {r}% · Analyze {a}% · Check {e}%",
  mapCtxFocusCourt: "Focus topic",
  mapCtxCopyPack: "Copy topic rules for AI",
  mapCtxCopyScopePack: "Copy filtered rules for AI",
  tutorProbeBtn: "Probe",
  tutorProbeTip: "Ask follow-up questions without giving the answer away",
  tutorProbeMenu: "Probe without answers",
  tutorProbeKickoff: "Start probing mode: don't give answers or edits; ask me to summarize in one line, then keep questioning my weakest point until we find a gap.",
  transferModeBtn: "Switch to blind pick",
  transferShortBtn: "Blind pick",
  transferTitle: "Blind principle pick ({n} cards)",
  transferMenu: "Blind principle pick",
  transferExternalHint: "Blind-pick prompt dispatched/copied. Record your outcome per card below or mark links mastered:",
  transferPh: "Which principle fits this new scenario, and why not the others?",
  transferKickoff: "Create 1 unfamiliar scenario matching ONE of these cards, hiding titles and links so I have to identify the principle.",
  mapMissionCliff: "⚠ {name} needs checks ({ai} AI)",
  mapMissionNoviceCliff: "⚑ {name} needs basics",
  mapMissionWeather: "Review fading ({n})",
  mapMissionWeatherScope: "Fading cards",
  mapMissionShallow: "Probe untested ({n})",
  mapMissionCrystallize: "Merge “{court}” ({n})",
  mapMissionHub: "Quiz “{court}”",
  mapMissionFrontier: "Add topic “{topic}”",
  mapMissionsHead: "Suggested",
  mapLapsePreviewTip: "Card location: {loc} (strength {s} d · {bridges} linked)",
  mapBridgeVerifiedPulse: "Link mastered ◆",
  mapDepthRemember: "Recall {p}%",
  mapDepthAnalyze: "Analyze {p}%",
  mapDepthEvaluate: "Eval {p}%",
  qDeepen: "Deepen {target} card via AI Tutor / Audit",
  recapTutor: "Deepened ↓ {n}",
  recapBridges: "Bridges ◆ {n}",
  tutorModeSocratic: "Socratic",
  tutorDistillBtn: "✦ AI Distill Card",
  sTutorTest: "Test built-in API",
  sTutorOllamaBtn: "Use local Ollama",
  sTutorOllamaSet: "Filled local Ollama URL — make sure Ollama & model are running",
  toggleSound: "Toggle sound effects (mute/unmute)",
  soundTipOn: "Sounds on ({v}%) — click to mute, right-click for presets & pack",
  soundTipOff: "Sounds muted — click to unmute, right-click for presets & pack",
  soundOnNotice: "Sounds on ({v}%)",
  soundOffNotice: "Sounds muted",
  soundMuteAction: "Mute sounds",
  soundUnmuteAction: "Unmute sounds",
  soundPreset15: "Whisper 15%",
  soundPreset25: "Soft 25% (default)",
  soundPreset45: "Medium 45%",
  soundPreset70: "Clear 70%",
  soundOpenSettings: "More sound settings…",
  cmdCreateStarter: "Create starter sample card note",
  starterCreateBtn: "Create sample cards",
  starterCreated: "Created sample note “{p}”",
  starterExists: "Opened sample note “{p}”",
  starterSyntaxDemo: "- What is spaced repetition? #card\n  - Recalling right before forgetting strengthens memory\n- Wrap keywords in ==double equals== for a cloze card",
  walkGuideTip: "Quick guide & shortcuts (?)",
  walkGuideTitle: "Cognitive Walk · Quick Guide",
  walkGuideSyntaxH: "Writing cards",
  walkGuideSyntaxB: "Add #card to any list item (indent the answer underneath) or wrap keywords in ==double equals== for clozes. Cards are picked up automatically.",
  walkGuideKeysH: "Useful shortcuts",
  walkGuideKeysB: "Space / Enter reveal or rate Good · 1–4 rate · J/K navigate · F focus · C context · E edit · T Tutor · M mute · Z undo. Right-click the header speaker icon for volume presets & sound packs.",
  walkGuideModesH: "Modes & settings",
  walkGuideModesB: "Runs FSRS-6 locally offline by default — no Anki required. Toggle Play/Classic with ✦, open the 2.5D Cognitive Map via the map icon, or customize everything in Settings.",
  walkGuideSettingsBtn: "Open settings",
  sQuickActions: "Quick actions",
  sUiTheme: "Color theme",
  sUiThemeD: "Switch colors for the review sidebar, particle sparks, and 2.5D Cognitive Map together",
  themeDefault: "Architectural Slate (Default)",
  themeCyber: "Void Matrix (Sci-Fi)",
  toggleTheme: "Switch color theme",
  themeTip: "Theme: {name} — click to switch",
  themeChanged: "Theme switched: {name}",
  mapThemeTip: "Switch Cognitive Map color theme",
  cmdReviewToday: "Review cards created today",
  cmdReviewWeek: "Review cards created this week",
  auditScopeToday: "Today's new cards",
  auditScopeWeek: "This week's new cards",
  auditScope7d: "Last 7 days' new cards",
  quickToday: "Today",
  quickWeek: "This week",
  quickTodayTip: "One-click audit of cards created today (includes inspect-only cards without changing FSRS)",
  quickWeekTip: "One-click audit of cards created this week (Mon–today; includes inspect-only cards)",
  auditBanner: "📅 {label} ({n})",
  auditBannerSplit: "📅 {label} ({n} · {rev} to rate / {chk} inspect)",
  auditExit: "Exit audit",
  auditDraftHint: "{n} matching inbox drafts waiting for triage →",
  auditDoneTitle: "{label} complete",
  auditDoneHint: "Finished {n} cards (inspect-only passes kept FSRS intervals intact)",
  auditReplay: "Review again",
  auditEmptyToday: "No cards created today yet",
  auditEmptyWeek: "No cards created this week (Mon–today) yet",
  auditEmpty7d: "No cards created in the last 7 days",
  auditEmptyFiltered: "No cards match the current filter. Try adjusting your filters.",
  auditTryWeek: "Review this week instead",
  auditTry7d: "Review last 7 days instead",
  auditPassBtn: "✓ Pass",
  auditPassedStatus: "✓ Inspected (schedule unchanged)",
  mapCreatedToday: "Made today",
  mapCreatedWeek: "Made this week",
  mapSelectNeedMore: "1/4 selected · Shift/⌘-click 1–3 more pillars",
  mapSelectNoDraft: "Multi-select works on formal cards only; click a draft to inspect it",
  mapSelectMax: "Select at most {max} pillars at once",
  mapSelectClear: "Clear selection (Esc)",
  mapSelectSwap: "Swap #1 / #2 order",
  mapSelectRemoveTip: "Remove from selection: {name}",
  mapSelectWalkBtn: "Walk in order ({n})",
  mapSelectWalkLabel: "Map pick · {first} ({n})",
  mapSelectContrastBtn: "Contrast draft",
  mapSelectTutorBtn: "Contrast Tutor",
  mapSelectBridgeBtn: "Skybridge",
  mapSelectTwoOnly: "Requires exactly 2 selected pillars",
  mapSelectCtxAdd: "Add to multi-select",
  mapSelectCtxRemove: "Remove from multi-select",
  mapContrastTitle: "Draft #ct/contrast Card",
  mapContrastSub: "Saves to Card Inbox without touching source notes; promotes into a twin-tower pillar.",
  mapContrastNoInbox: "Card Inbox is not enabled yet. Enable it to save drafts, or copy / launch Contrast Tutor.",
  mapContrastSaveBtn: "Save to Card Inbox",
  mapContrastAiBtn: "AI polish",
  mapContrastCopyBtn: "Copy draft",
  mapBridgeTitle: "Build [[Wikilink]] Skybridge (Preview)",
  mapBridgeAlready: "Already bridged via {links}",
  mapBridgeMarkVerified: "Mark bridge verified (no note edit)",
  mapBridgeSameCourt: "Both cards share the same topic court (no cross-court skybridge arc). Consider a contrast draft instead.",
  mapBridgeTryContrast: "Draft #ct/contrast instead",
  mapBridgeInputLabel: "Shared concept link (creates bridge via shared link intersection)",
  mapBridgeInputPh: "Enter or pick a concept, e.g. Redis",
  mapBridgeMegaWarn: "[[{link}]] appears on {n} cards (over bridge limit {max}) and will be filtered out. Pick a more specific concept.",
  mapBridgeInvalidLink: "Concept name cannot contain [ ] | # or line breaks",
  mapBridgeJournalLock: "Journal guard: defaults to editing only the non-journal card.",
  mapBridgeJournalTag: "Journal note",
  mapBridgeBothJournalWarn: "Both cards live in journal notes. Prefer a zero-edit option below, or confirm before editing journal notes.",
  mapBridgeOneJournalWarn: "This edit touches a journal note. Review the diff below and confirm before applying.",
  mapBridgeJournalConfirm: "I reviewed the preview and confirm editing journal note(s) (10s / Z undo)",
  mapBridgeAltContrast: "Draft contrast in Card Inbox",
  mapBridgeAltVerify: "Verify bridge locally only",
  mapBridgeDupWarn: "Note: selected card has a duplicate ^block-id (kept intact here; reassign it in single-card inspector).",
  mapBridgePreviewHead: "Will update {n} card header line(s) (10s / Z undo):",
  mapBridgeApplyBtn: "Apply & build bridge",
  mapBridgeApplied: "Added [[{link}]] to {n} card(s) and built skybridge "
};

// src/i18n/i18n-zh.js
var ZH = {
  mapTitle: "认知地图",
  mapOpen: "打开认知地图",
  mapCount: "{n} 张卡",
  mapScan: "正在读取卡片…",
  mapRefresh: "重新扫描卡片库",
  mapHelp: "拖动旋转 · 右键/Shift 平移 · 滚轮缩放 · Shift/⌘+点击多选",
  mapTouch: "单指旋转 · 双指缩放平移 · 轻点学科聚焦",
  mapReset: "恢复全景",
  mapCenter: "定位到当前卡并设为旋转轴",
  mapActive: "复习中",
  mapReady: "未复习",
  mapUnlinked: "无双链卡片",
  mapTodo: "疑似待办或随想",
  mapShell: "缺少答案",
  mapShort: "题干过短",
  mapLong: "过长或编号重复",
  mapLegacy: "旧版 Anki 卡",
  mapOther: "未归类主题",
  mapLoose: "日记散落",
  mapRate: "已复习",
  mapMissing: "无双链",
  mapEmpty: "待建主题",
  mapUnsorted: "未归学科",
  mapDuplicates: "编号重复",
  mapDup: "编号重复 · {n} 处",
  mapTypes: "全部状态",
  mapAreas: "全部学科",
  mapFind: "搜索卡片、主题或笔记",
  mapClear: "清空筛选",
  mapHeight: "柱高 = 记忆牢固度（天）",
  mapDays: "牢固度 {n} 天",
  mapLocal: "柱高仅显示本地复习记录",
  mapWalkHere: "去侧栏复习",
  mapWalkScope: "复习当前筛选",
  mapScopeBanner: "🗺 {label}（{n} 张）",
  mapScopeClear: "退出筛选",
  mapShowFull: "显示答案",
  mapHideFull: "收起答案",
  mapTrailCount: "已看 {n}",
  mapRecall: "预计记住 {n}%",
  mapBurned: "已毕业",
  mapAssignSubj: "归入学科…",
  mapAssignedSubj: "已将 [[{link}]] 归入「{subject}」",
  mapFixDup: "重排编号",
  mapFixedDup: "已重排为 ^{id}",
  mapImportAnki: "导入 Anki 进度",
  mapImportedAnki: "已导入 {n} 条 Anki 本地进度",
  mapImportingAnki: "正在导入 Anki 历史进度…",
  mapClose: "关闭",
  mapQueueTutor: "加入追问队列",
  mapFail: "操作失败，请重试 · {e}",
  mapDraft: "待审 {n}",
  mapZoomIn: "放大",
  mapZoomOut: "缩小",
  mapDue: "待复习",
  mapDraftCat: "待审草稿",
  mapDraftDetail: "查看草稿",
  mapXray: "查看追问深度",
  mapTutorDepth: "追问 {n} 轮",
  mapAlphaView: "按实用度高亮",
  mapRenewed: "已精简 {n}",
  mapCurated: "仅看已设学科",
  mapAlphaShort: "实用度",
  mapXrayShort: "追问",
  mapFollow: "跟随当前复习卡",
  mapFollowShort: "跟随",
  mapXrayEmpty: "已开启追问视图：暂时还没有追问记录，点卡片里的「反问抽查」即可开始",
  mapEmptySlot: "待建主题",
  mapAssetsHelped: "实用 ★{n}",
  mapAssetsTutored: "追问 {n}",
  mapInspMoreBtn: "更多练习与整理 ({n})",
  mapGuide: "使用说明",
  mapGuideTitle: "认知地图 · 30 秒上手",
  mapGuideBlocksH: "怎么看柱子",
  mapGuideBlocksB: "柱子越高，代表这张卡记越牢（按记忆牢固度天数计算）。颜色直接对应状态：刚背过是半透浅蓝、已记牢是深蓝、已毕业带银冠、快忘了会提示虚框、容易忘有斜撑底座。底下的深浅柱记录你做过几轮追问；★ 表示这张卡在真实场景里用上过；虚线框是待审草稿。",
  mapGuideUseH: "基本操作",
  mapGuideUseB: "拖动旋转、滚轮缩放、Shift + 拖动平移；点击学科名牌聚焦查看该学科，点击任意柱子在右侧看内容、去复习、反问抽查或整理合并。底部工具栏可切换「实用度」「质检」「追问」「跟随」「时间轴」（回看过去或预览未来遗忘）和「AI 分工」（检查各学科是否缺验收卡）。",
  mapGuideAlgoH: "记忆算法",
  mapGuideAlgoB: "内置与 Anki 一致的 FSRS-6 间隔重复算法，根据你的复习结果自动估算每张卡的牢固度（天）与预计记住比例。多挖空卡片按中位牢固度定高、按最薄弱的一空提醒复习。纯本地离线可用，也可一键导入 Anki 进度。",
  mapGuidePalaceH: "学科布局",
  mapGuidePalaceB: "已配置的学科按固定方位排列，不会因为卡片增减而乱跑。经常复习、做过追问、实际用上的知识会长高并扎根，过时或重复的卡片可以精简或合并，方便你一眼看出哪块稳、哪块薄、哪块需要补。",
  mapGuideRefsH: "快捷键",
  mapGuideRefsB: "/ 搜索 · ←/→ 切换匹配卡 · Enter 打开选中卡 · 0 回正视角 · +/- 缩放 · Q/E 旋转 · L 图例 · T 时间轴 · Esc 关闭面板。",
  mapGuideWiki: "查看完整使用文档 ↗",
  viewTitle: "认知漫步",
  open: "打开认知漫步侧栏",
  syncNow: "立刻同步",
  head: "🗺 认知漫步 · {date}",
  focusTip: "聚焦：只看一张（F 或 ⌥⌘→ 进，F / Esc 出）",
  againTip: "重新抽",
  noFocus: "没有可以聚焦的卡片",
  backTip: "往回看答过的卡，可以一直往回（在最上面一张按 ↑ 也行）",
  noPrev: "没有更早答过的卡了",
  prevTag: " · ↶ 倒数第 {n} 张",
  crumbTip: "点一下或按 C 展开到这一层，⌘ 点打开原文",
  fold: "收起",
  ctxStale: "原文改过了，展开不了：点 ↻ 重新抽",
  pauseTip: "暂停计时：这一轮先记进日记，回来另起一行",
  resumeTip: "继续计时",
  goal: "今天 {done} / {goal} 张",
  goalMet: "✓ 今天 {done} / {goal} 张",
  dayTip: "{d} · {n} 张",
  streak: "连续 {n} 天",
  streak0: "今天开个头",
  left: "这一批还剩 {n} 张",
  finishMet: "今天的 {goal} 张刷完了",
  finish: "这一批刷完了",
  finishMetHint: "可以收工了。点「重来」的卡之后会再排给你",
  finishHint: "符合当前范围的卡抽完了，换个范围或类别试试",
  more10: "再来 10 张",
  walk: "🎲 随机漫步",
  counts: "卡片 {c} · 挖空 {z}",
  dueN: " · 今天到期 {n}",
  tabMain: "知识",
  tabLang: "语言",
  tabInbox: "待审",
  tabTutor: "Tutor",
  all: "全部",
  other: "其他",
  r7: "7 天",
  r30: "1 个月",
  rAll: "全部",
  emptyDue: "这个范围里今天没有到期的卡或新卡了，换个范围试试",
  emptyAll: "没有可抽的卡片或挖空",
  emptyRange: "最近 {n} 天没有新增的卡片或挖空",
  emptyLang: "没有语言类的卡片或挖空",
  emptySubj: "「{s}」下没有卡片或挖空",
  emptyType: "这个卡型下没有卡片或挖空",
  kCard: "🃏 卡片",
  kCloze: "✂️ 挖空",
  again: " · 🔁 再想一次",
  reveal: "👁 揭开",
  uncardCard: "不再作为卡片（去掉 #card）",
  uncardCloze: "不再作为卡片（去掉挖空）",
  uncardShort: "不再制卡",
  openSrc: "打开原文",
  leechMsg: "已忘 {n} 次",
  copyTutor: "复制给 Tutor",
  dispatchTutor: "派发 Tutor",
  suspendOne: "先暂停",
  suspendedOne: "已暂停这张卡 ",
  buryCard: "今天先搁置",
  buriedOne: "今天已搁置 ",
  localModeStatus: "本地模式 · 直接在插件内刷卡",
  localSaved: "已保存本地 FSRS 进度",
  ankiOfferLive: "检测到本机已启动 Anki，是否同步 Anki？",
  ankiOfferVault: "检测到库里有 Anki 闪卡配置，是否连接 Anki 同步？",
  ankiOfferYes: "同步 Anki",
  ankiOfferNo: "不用，就在这里刷",
  tutorDispatched: "已派发到 Agent Deck",
  tutorDispatchFallback: "派发失败，已改复制到剪贴板：{e}",
  tutorCopied: "已复制给 socratic-tutor",
  tutorCopyFail: "复制失败：{e}",
  tutorManual: "手动触发复核",
  tutorLabel: "Tutor 追问",
  tutorPrompt: "请用 socratic-tutor 模式对我做 2～3 轮针对性追问，不要直接讲解或剧透挖空答案：\n- 主题/卡型：{typeOrTutor}\n- 路径：{contextOrSrc}\n- 内容：\n{text}\n- 触发：{reason}\n先让我用自己的话解释机制或边界；只在暴露答错或卡壳断点时给 1 张改写草稿或建议删卡。",
  pacingHint: "近 14 天新增 {c} 张，按当前日目标 {g} 张预计很快排满",
  inboxEmpty: "候诊室是空的",
  draftStats: "含 {c} 张卡 · {b} 个空",
  noLinkTag: "无双链关联",
  promote: "收进",
  dismiss: "放过",
  toTutor: "转 Tutor",
  defer1d: "延后 1 天",
  keepPlain: "保留纯文字",
  promotedTo: "已收进「{p}」 ",
  noTarget: "找不到目标笔记「{p}」（未自动新建）",
  dupTarget: "目标笔记「{p}」里已有相同内容",
  dismissedMsg: "已放过这条草稿 ",
  dismissedManyMsg: "已放过 {n} 条过期草稿 ",
  movedTutorMsg: "已移到 Tutor 队列 ",
  keptPlainMsg: "已保留纯文字 ",
  deferredTo: "已延后到 {d}",
  coolingH: "冷静中 ({n})",
  coolUntil: "冷静至 {d}",
  staleH: "放凉了 ({n})",
  dismissAllStale: "全部放过",
  srcCopied: "已复制会话出处：{s}",
  srcMissing: "找不到出处笔记：{s}",
  srcFallback: "没找到原文块号，已打开笔记",
  tutorEmpty: "Tutor 队列是空的",
  tutorDone: "完成",
  tutorDoneMsg: "已标记完成 ",
  notInAnki: "没同步到 Anki",
  noAnkiCard: "Anki 里没这张卡",
  ankiDown: "Anki 没开 ",
  retry: "重试",
  suspended: "已暂停",
  buried: "已搁置",
  isNew: "新卡",
  dueToday: "今天到期",
  learning: "学习中",
  inDays: "{n} 天后",
  interval: "间隔 {n} 天",
  noSnap: "还没收到电脑上的 Anki 进度",
  noRelay: "没开同步，手机上只能看，不能作答",
  answeredHere: "✓ 这台设备上答过了",
  answeredOn: "已在 {dev} 上答过",
  queuedPhone: "{dev} 上答过了，等着补进 Anki",
  notDue: "还没到期",
  changedElsewhere: "进度刚更新：已经在别处答过",
  ease1: "重来",
  ease2: "困难",
  ease3: "良好",
  ease4: "简单",
  nextDays: "✓ {n} 天后",
  soon: "✓ 一会儿再来",
  savedUp: "✓ 已到中转站 · 电脑会写进 Anki",
  savedLocal: "✓ 存在本机 · 联网后上传",
  durWarn: " · ⚠️ 用时没记进 Anki",
  notRecorded: "没记进 Anki：{e}",
  rejected: "Anki 没接受这次作答",
  goalDone: "今天的 {goal} 张刷完了 🎉",
  noMark: "这一块里没找到 #card 或挖空标记",
  changed: "原文已经改过了，没动。刷新一下再试",
  uncarded: "「{f}」这一块已不再是卡片 ",
  undo: "撤销",
  undone: "已撤销",
  cantUndo: "原文又改过了，没法撤销",
  logFail: "复习计时没记进日记：{e}",
  logTpl: "DONE {start}-{end} 复习卡片 {n} 张（{detail}）",
  logAns: "作答 {n}",
  logAgain: "重来 {n}",
  logLook: "只看 {n}",
  ankiSyncFail: "Anki 同步没成功：{e}。复习记录已经在本机 Anki 里了，下次同步会带上",
  justNow: "刚刚",
  sAgo: "{n} 秒前",
  mAgo: "{n} 分钟前",
  hAgo: "{n} 小时前",
  dAgo: "{n} 天前",
  offD: "手机同步没开 · 设置里填上 Upstash 就能在手机上刷",
  offM: "没开同步 · 在设置里填上和电脑一样的 Upstash 地址和 token 才能作答",
  err: "连不上中转站：{e}",
  errLocal: " · {n} 张存在本机，联网后自动传",
  connecting: "正在连中转站…",
  dPhone: "📱 {dev} {ago}在刷",
  dFromPhone: "今天从手机补进 Anki {n} 张",
  dIdle: "中转站正常 · 进度 {ago}核对过",
  dNoPhone: " · 手机 {ago}来过",
  dAnkiDown: "Anki 没开 · 手机上的作答等 Anki 开了再补",
  dWaiting: " · {n} 张等着补",
  mLive: "电脑在线 · Anki 开着 · 进度 {ago}对齐",
  mNoAnki: "电脑在线，但 Anki 没开 · 作答先排队",
  mOffline: "电脑 {ago}下线 · 用的是那时的进度",
  mNever: "还没有电脑连上中转站",
  mToday: "今天在这台设备上答 {n} 张：已进 Anki {a} · 等电脑 {w}",
  mLocal: " · 没上传 {n}",
  mRejected: " · Anki 不收 {n}",
  hintOffline: "电脑关着就没人改 Anki，进度仍然准；这里答的先排队，电脑上线后补进去",
  hintNoAnki: "Anki 一开，排队的作答会自动补进去",
  devices: "设备",
  recent: "最近的作答",
  none: "今天还没有",
  stSaved: "已记",
  stUp: "中转",
  stAnki: "Anki",
  thisDev: "（这台）",
  rejectedAs: "Anki 不收：{e}",
  ivl: "{n} 天后",
  ivl0: "一会儿再来",
  ankiOn: "Anki 开着",
  ankiOff: "Anki 没开",
  cardDeleted: "Anki 没接受（卡可能删了）",
  sJournal: "日记文件夹",
  sJournalD: "留空 = 跟着核心插件「日记」的文件夹和日期格式。日记里的卡按日记日期算新增时间，别的笔记按文件建立时间",
  sExclude: "不参与的文件夹 / 文件",
  sExcludeD: "逗号分隔",
  sPrivate: "私密链接",
  sPrivateD: "带这些双链的块不抽（逗号分隔）",
  sCount: "同时摆几张",
  sGoal: "每天的目标（张）",
  sAutoOpen: "每天自动放一个认知地图标签",
  sAutoOpenD: "每天第一次打开 Obsidian 时在右侧栏加一个标签（不抢焦点）",
  sWeight: "抽卡权重",
  sRecent: "越新的卡越容易抽到",
  sRecentD: "最新的卡被抽到的权重是很久以前那些的几倍，中间按时间慢慢降，约 3 个月减半；1 = 不偏向",
  sDue: "到期的卡里，逾期越久越靠前",
  sDueD: "到期的卡总排在最前，这一项只决定它们之间的先后：逾期超过 1 / 7 / 30 天，每多一档权重再乘一次这个数；1 = 不偏向",
  sSubjB: "按学科调权重",
  sSubjBD: "这门的卡被抽到的权重乘几；1 = 不偏向。几项权重相乘",
  sSubjPauseTip: "休眠该学科（在「全部」抽卡队列中暂不出现，仍可点芯片单独看）",
  sBoost: "这些双链的卡更容易抽到",
  sBoostD: "卡片本身或上层母块链到这些页（逗号分隔，不分大小写），权重乘下面的倍数",
  sBoostN: "上面这些双链的倍数",
  sBoostND: "1 = 不偏向",
  sSubjects: "学科",
  sSubjectsD: "一行一门：「名称：双链, 双链 | 文件夹, 文件夹」。卡片本身或上层母块链到这些页、或在这些文件夹里，就归这门（从上往下第一个对上的），其余归「其他」。",
  sSubjectsSemanticD: "检测到语义检索插件，未命中规则的卡片会按语义自动归到最像的学科。",
  sSuggest: "从卡片里推荐学科",
  sSuggestD: "看卡片本身和母块里链到的页、卡片所在的文件夹，挑出能把卡分得最开的几个，加到上面的学科里（已经归了类的卡不再算）。加完可以改名、合并或删掉",
  sSuggestB: "推荐",
  suggestNone: "没找到够多卡片共用的双链或文件夹",
  suggestAdded: "加了 {n} 门学科，在设置里可以改名、合并或删掉",
  sLang: "语言类",
  sLangP: "语言类双链（正则）",
  sLangPD: "卡片本身、上层或下层链到名字符合它的页就算语言类，单独一个「语言」分类。留空 = 不分语言类。例：^.{1,4}[语文](记录|表达)$",
  sLangE: "不算语言类的页",
  sLangED: "逗号分隔",
  sLangG: "没挂双链的外文挖空也算语言类",
  sLangGD: "挖掉的全是英文生词 / 日文、或整句是英文句子的挖空",
  sKnow: "知识概念文件夹",
  sKnowD: "链到这些文件夹里的页的挖空，不按外文猜成语言类（逗号分隔）",
  sAnki: "Anki",
  sAnkiR: "作答写进 Anki",
  sAnkiRD: "揭开后可以按「重来 / 困难 / 良好 / 简单」作答，直接写进 Anki 的复习记录（电脑上要 Anki 开着、装了 AnkiConnect）。只抽今天到期的卡和新卡，没到期的不抽。每张的用时按真实时间记：从上一次操作算到这次，暂停的不算，一张最多 60 秒（新版 AnkiConnect 直接认；老版不认，要打补丁）",
  sSched: "排程引擎",
  sSchedMode: "使用模式",
  sSchedModeD: "默认直接在插件内刷卡（内置 FSRS-6，状态存插件目录 fsrs-state.json）；如需联动桌面 Anki，可切换为连接 Anki。",
  sSchedAnki: "连接 Anki（调用 AnkiConnect）",
  sSchedLocal: "仅在插件内刷卡（默认，不调用 Anki）",
  sFsrsRet: "目标记忆保留率",
  sFsrsRetD: "建议 0.85–0.92，默认 0.90；越高复习越密",
  sFsrsMax: "最大复习间隔（天）",
  sFsrsLearn: "新卡学习步长",
  sFsrsLearnD: "支持 s/m/h/d，逗号分隔；留空 = 首轮直接毕业",
  sFsrsRelearn: "遗忘重学步长",
  sFsrsFuzz: "间隔加随机扰动（Fuzz）",
  sFsrsFuzzD: "避免同一天批量制卡总在同一天到期扎堆；开启后会自动向较空闲的日子分散",
  sFsrsBury: "自动掩埋同笔记兄弟卡",
  sFsrsBuryD: "答完同一条笔记里的某张卡（如 {{c1}}）后，其余挖空或正反卡顺延到明天（模拟 Anki 兄弟卡掩埋）",
  sFsrsEasyDays: "轻松日（Easy Days）",
  sFsrsEasyDaysD: "少排复习的星期（如：周六, 周日 或 Sat, Sun；逗号分隔）",
  sFsrsWeights: "FSRS 权重（可选，19 个 FSRS-5 或 21 个 FSRS-6）",
  sFsrsWeightsD: "留空用默认参数；可直接粘贴 Anki 优化器算出的逗号分隔权重",
  sFsrsWeightsBad: "权重格式不对：需留空或填满 19 / 21 个有效数字",
  sFsrsSubjWeights: "按学科单独指定 FSRS 权重（可选）",
  sFsrsSubjWeightsD: "一行一门：「学科名：19 或 21 个逗号分隔权重」，未列出的学科回落到全局权重",
  sFsrsSubjWeightsBad: "学科权重格式不对：每行需为「学科名：19 或 21 个数字」",
  sExportRevlog: "导出复习记录（revlog.csv）",
  sExportRevlogD: "生成符合 fsrs-optimizer 标准的 CSV（同时写入插件目录 fsrs-revlog.csv），用于训练个性化 21 权重",
  sExportRevlogB: "导出 CSV",
  exportRevlogOk: "已导出 {count} 条记录到 {path}",
  exportRevlogEmpty: "还没有可导出的本地复习记录",
  exportRevlogFail: "导出 CSV 失败：{e}",
  sImportAnki: "从 Anki 迁移现有进度",
  sImportAnkiD: "一次性读取当前本机 Anki 卡片的稳定性、难度、间隔与复习次数到内置 FSRS",
  sImportAnkiB: "立刻导入",
  importAnkiOk: "已导入 {imported} 张卡片进度（跳过 {skipped} 张）",
  importAnkiFail: "从 Anki 导入失败：{e}",
  sAnkiUrl: "AnkiConnect 地址",
  sDurChk: "核对用时有没有记上",
  sDurChkD: "作答后查一下这次的用时进没进 Anki，没进就在卡片上提示。新版 AnkiConnect（有 /api/v1 接口）直接认用时；老版要打补丁（answerCards 里 card.timer_started -= duration），自动更新后补丁会丢",
  sAutoSync: "答完同步 AnkiWeb",
  sAutoSyncD: "最后一次作答 3 分钟后（或关掉刷卡面板时）让 Anki 同步一次。要在 Anki 里登录过 AnkiWeb",
  sLog: "复习计时记进日记",
  sLogD: "一轮复习（最后一次操作 3 分钟后，或关掉面板时算结束）在今天日记属性区后面插一行；10 分钟内接着复习就延长那一行。用时是这一轮每张卡的真实用时加起来。中途要走开就点面板顶上的 ⏸：表停，这一轮当场记一行，回来另起一行",
  sLogTpl: "那一行的格式",
  sLogTplD: "可用 {start} {end} {n} {detail} {recap}。留空 = 「{tpl}」",
  sSync: "手机同步（Upstash）",
  sSyncD: "手机上答的卡经 Upstash Redis 中转，电脑几秒内写进 Anki。每台设备都填同一个库。上传的只有卡号、作答等级、时间、设备名和 Anki 进度快照（卡号列表），不传卡片内容。",
  sRelayUrl: "REST 地址",
  sRelayUrlD: "Upstash 控制台里 REST API 一栏的 URL（https://…upstash.io）",
  sRelayTok: "REST token",
  sRelayTokD: "同一栏的 token（不是只读的那个）",
  sDevName: "这台设备的名字",
  sDevNameD: "同步状态里显示，只存在这台设备上",
  sTest: "测试连接",
  sTestOk: "连上了（{ms} 毫秒）",
  sTestFail: "连不上：{e}",
  sSound: "提示音",
  sSoundD: "答对一小段往上走的音，答错往下走；揭开、去掉卡片也各有一声。Web Audio 现场合成",
  sAnim: "小烟花",
  sAnimD: "在作答按钮那儿炸一小簇：答对往上散，答错往下落",
  sVol: "音量",
  sVolD: "0 = 静音",
  sTry: "试听",
  sCardTypes: "卡片类型",
  sCardTypesD: "一行一类：「显示名：#ct/标签」。卡片本身或上层母块带该标签时归这一类",
  sTypeBoost: "按卡型调权重",
  sTypeBoostD: "这类卡被抽到的权重乘几（最低 0.1，1 = 不偏向）",
  sInbox: "候诊室文件夹",
  sInboxD: "放每日草稿的目录（留空 = 关闭「待审」和「Tutor」标签页）",
  sPromoteTarget: "「收进」目标笔记",
  sPromoteTargetD: "留空 = 今天业务日日记（按日界）",
  sInsertBefore: "插入到目标行之前（正则）",
  sInsertBeforeD: "在目标笔记里匹配第一行并插在它前面；留空 = 追加到末尾",
  sLeech: "水蛭卡提醒阈值（遗忘次数）",
  sLeechD: "卡片遗忘次数达到这个数时提示复制给 Socratic Tutor；0 = 关闭",
  togglePlayMode: "切换正常/游戏刷卡模式",
  playModeDisabled: "请先在设置 → 游戏模式（Play）中开启",
  playTipOn: "当前为游戏模式（Play），点一下切回正常模式",
  playTipOff: "当前为正常模式（Classic），点一下切到游戏模式",
  sGamify: "启用游戏模式开关",
  sGamifyD: "开启后顶栏显示 ✦ 切换键，随时在正常刷卡与游戏手感间无损切换；不影响排程与笔记",
  sFxPack: "游戏模式音色包",
  sFxPackD: "均由 Web Audio 现场合成，不带音频文件",
  fxPackMarimba: "温润木琴（Marimba）",
  fxPackPaper: "翻纸机械轴（Paper）",
  fxPackChime: "玻璃风铃（Chime）",
  sSimpleRating: "二键极简评分（忘了 / 记得）",
  sSimpleRatingD: "作答区只保留「忘了 (1)」与「记得 (3)」，降低疲惫时的决策负担（双模式通用）",
  simpleAgain: "忘了",
  simpleGood: "记得",
  sSwipe: "聚焦模式滑卡手势",
  sSwipeD: "仅在聚焦模式 ◎ 生效：左滑重来、右滑良好，短卡还可上滑简单 / 下滑困难（双模式通用）",
  swipeOff: "关闭",
  swipeMobile: "仅手机端",
  swipeAlways: "桌面与手机均开启",
  sGamepad: "蓝牙手柄（Gamepad）",
  sGamepadD: "用小手柄 / 游戏手柄刷卡：A 揭开/良好 · B 重来 · X 困难 · Y 简单 · 方向键切卡（仅连上手柄时轮询）",
  sInterludeFolder: "图库 / 语录夹页目录（可选）",
  sInterludeFolderD: "填入库内文件夹或笔记路径（如 Extras/Cheer），Play 模式下每刷几张穿插本地图片或语录；遵守排除目录与私密约束",
  sInterludeEvery: "夹页触发间隔（张）",
  sInterludeEveryD: "每答完多少张卡出现一次本地图库或语录夹页",
  ghostTip: "幽灵复健进度：连续记得 {lit}/{total} 次即可消去红点",
  ghostClearedFloat: "幽灵驱散 ✓",
  hillHead: "未来 7 天到期预测（共 {n} 张）",
  hillToday: "今",
  interludeTag: "🌿 歇一口气",
  interludeNext: "继续走",
  sRestPass: "休整券（温和连签缓冲）",
  sRestPassD: "每满 5 个完整达标日自动攒 1 张休整券（上限 2 张）；漏刷一天时自动消耗 1 张续上连签",
  dayRestTip: "{d} · 使用休整券保留连签",
  restPassTip: "休整券 {n} 张（再达标 {left} 天再攒 1 张）",
  restPassFullTip: "休整券已满 {n} 张（漏刷一天时自动顶上）",
  questsTip: "今日轻委托（点一下展开或收起）",
  questsHead: "今日轻委托",
  questDoneFloat: "轻委托完成 ✦",
  qWarmup: "先热身 {target} 张卡",
  qFocus5: "在聚焦模式 ◎ 答完 {target} 张",
  qRescue: "拾回 {target} 张曾点「重来」的卡",
  qPrune: "整理或修剪 {target} 张卡（候诊室 / 毕业 / 退卡）",
  qReunion: "重温 {target} 张久别重逢的旧卡",
  qWander: "今天走过 {target} 门学科（每门至少 2 张）",
  walkStyleTip: "切换起手抽卡节奏",
  wsStandard: "标准",
  wsWarmup: "低阻热身",
  wsArchaeology: "老卡考古",
  wsMinefield: "排雷挑刺",
  wsWarmup5: "来 5 张热身",
  leechPlayMsg: "顽固记忆 · 第 {n} 次交手",
  leechClearedFloat: "化解顽固卡 ✓",
  recapLeeches: "化解顽固 {n}",
  recapQuests: "轻委托 {d}/{total}",
  stage0: "初见",
  stage1: "发芽",
  stage2: "扎根",
  stage3: "笃定",
  stage4: "常青",
  rescuedFloat: "拾回 ✓",
  flowUp: "心流 · {n}",
  burnFloat: "已毕业 ✦",
  againTuck: "✓ 记下了 · {n} 张后再见",
  flowTip: "诚实心流 · 连答 {n} 张（点「重来」不清零）",
  flowLv1: "入流",
  flowLv2: "顺手",
  flowLv3: "心流",
  goalLastOne: "最后 1 张，点亮露营灯！",
  burnBtn: "毕业",
  burnTip: "光荣毕业：在排程中永久暂停（笔记里的卡片标记原样保留，可撤销）",
  burnedOne: "已毕业封存（原文保留） ",
  wrapUp: "收尾",
  wrapUpTip: "优雅收尾：只保留待拾回的卡与最多 2 张普通卡，答完即刻结算",
  leftWrap: "收尾中 · 还剩 {n} 张",
  finishWrap: "这一轮体面收尾了",
  finishWrapHint: "剩下的卡下次接着走",
  resumeGoal: "继续今日目标",
  more5: "再来 5 张",
  recapStats: "{n} 张 · 约 {m} 分钟",
  recapStepsOnly: "{n} 张",
  recapRescued: "拾回 {n}",
  recapMilestones: "跨阶 {n}",
  recapBurned: "毕业 {n}",
  recapOldestDays: "最久重逢 · {d} 天前",
  recapOldestLate: "久违重逢",
  recapCopy: "复制今日小结",
  recapCopied: "已复制今日小结",
  tutorBtn: "追问",
  tutorBtnDeckTip: "交给 Agent Deck 启动 Socratic Tutor 深入追问 (T)",
  tutorBtnChatTip: "原地打开 Socratic Tutor 深入追问 (T)",
  tutorBeforeReveal: "揭开前卡壳：需要引导式提示",
  tutorAfterReveal: "揭开后深挖：请带我吃透机制与边界",
  tutorKickoff: "我卡在这张卡片上了，请用 Socratic Tutor 模式开始第一问。",
  tutorThinking: "正在组织追问…",
  tutorPlaceholder: "用自己的话回答，或输入疑问（Enter 发送，Shift+Enter 换行）",
  tutorSend: "发送",
  tutorJustTell: "直接告诉我",
  tutorJustTellPrompt: "直接告诉我（请先简要讲清，再出 1 题反问检验）",
  tutorResetTip: "重新开始这段追问",
  tutorCloseTip: "收起追问（保留记录）",
  tutorToDeck: "转 Agent Deck",
  tutorCopyShort: "复制",
  tutorNoKey: "还没配置内置 AI 接口密钥（支持 OpenAI 兼容 / Claude / Gemini，或本机 Ollama）。",
  tutorOpenSettings: "去设置填写",
  tutorErr: "追问请求失败：{e}",
  sTutorEngine: "追问方式",
  sTutorEngineD: "检测到已安装 Agent Deck：默认优先派发给它完整运行 Socratic Tutor；也可切为面板内直连大模型追问",
  sTutorNoDeckD: "点击卡片上的「追问 (T)」即可在当前卡片下方开启内置 Socratic Tutor 对话（支持 OpenAI 兼容、Claude、Gemini 或本机 Ollama）",
  tutorEngAuto: "自动（优先 Agent Deck）",
  tutorEngDeck: "Agent Deck（外部 Agent）",
  tutorEngBuiltin: "内置原地追问（BYOK）",
  sTutorProvider: "模型接口格式",
  sTutorProvOpenai: "OpenAI 兼容（OpenAI / DeepSeek / Ollama 等）",
  sTutorProvAnthropic: "Anthropic Claude",
  sTutorProvGemini: "Google Gemini",
  sTutorBaseUrl: "接口地址（可选）",
  sTutorBaseUrlD: "留空使用官方默认地址；填本机地址（如 http://127.0.0.1:11434/v1）时可不填密钥",
  sTutorModel: "模型名称（可选）",
  sTutorModelD: "留空使用所选接口的默认推荐模型",
  sTutorApiKey: "API 密钥",
  sTutorApiKeyD: "仅保存在本库插件配置 data.json 中，直连你填的模型接口",
  harvestCmd: "扫描近期提问并制卡",
  harvestTitle: "认知增量扫描",
  harvestScan: "扫描提问",
  harvestScanning: "扫描中…",
  harvestEmpty: "这个时间窗口内没有新的高信号提问",
  harvestStats: "发现 {n} 条候选（含 {b} 条 /btw · {src}）",
  harvestSrcDeck: "Agent Deck + 日记",
  harvestSrcFeed: "日记 + /btw 同步",
  harvestSrcLocal: "日记 + 本地记忆",
  harvestDraft: "制卡",
  harvestSave: "存入候诊室",
  harvestSaved: "已存草稿到「{p}」 ",
  harvestDupKey: "候诊室里已有这条草稿",
  harvestAiGen: "AI 生成",
  harvestAiBusy: "生成中…",
  harvestStyleQa: "问答卡",
  harvestStyleCloze: "挖空卡",
  harvestCoolNow: "立即待审",
  harvestCool1d: "冷静 1 天",
  harvestConfirmReset: "已保留你的修改；再点一次切换模板会覆盖当前内容",
  harvestHide: "收起",
  harvestExpand: "展开扫描",
  harvestHasCard: "旧卡复发：{r}",
  harvestPrevQ: "前问：{q}",
  harvestParentTask: "主任务：{t}",
  harvestNoBtwAns: "该客户端历史仅记录了提问，未落盘回答",
  harvestAnsPreview: "查看回答参考",
  harvestBatchPrompt: "复制批量 Prompt",
  harvestBatchDelegate: "派发 AI 整理",
  harvestDismissed: "已放过并记录去重 ",
  inboxSetupMsg: "候诊室（Card Inbox）还没开启。启用后会把扫描到的草稿放进 `Card Inbox/`，经你点「收进」后才进入正式笔记与刷卡。",
  inboxSetupBtn: "启用候诊室（Card Inbox）",
  inboxSetupDone: "已启用候诊室（Card Inbox）",
  tutorChat: "追问",
  tutorSaveDraft: "存草稿",
  reasonBtw: "/btw 旁问",
  reasonConcept: "概念",
  reasonConfuse: "困惑",
  reasonContrast: "辨析",
  reasonHypothesis: "校验",
  reasonBelief: "信念更新",
  reasonTaste: "品味红线",
  reasonCustom: "自定义规则",
  reasonDigest: "昨天的问题",
  reasonTermFix: "术语更正",
  reasonVerify: "验收",
  reasonQMark: "❓",
  reasonUserAns: "✍️",
  reasonRefuted: "被推翻",
  reasonDream: "Dream",
  harvestPromoteNow: "直接收进",
  editDraftBtn: "编辑",
  saveDraftBtn: "保存",
  saveAndPromote: "保存并收进",
  draftUpdated: "已更新草稿 ",
  replaceCardBtn: "替换原卡",
  cardReplaced: "已替换原卡 ",
  queueTutor: "加入 Tutor 队列",
  queueTutorShort: "稍后追问",
  queuedTutorMsg: "已加入 Tutor 队列 ",
  tutorAddPlaceholder: "输入想弄懂的概念或问题，回车开始追问…",
  tutorAddBtn: "加入",
  tutorManualAdd: "手动加入",
  manualCapture: "随手捕获",
  cmdSendTutor: "将当前行 / 选中内容加入 Tutor 追问",
  cmdSendInbox: "将当前行 / 选中内容存为候诊室草稿",
  cmdEmptyLine: "当前行和选区都是空的",
  sGrpCore: "核心刷卡与排程模式",
  sGrpDelta: "Cognitive Delta 认知增量工作流",
  sGrpTutor: "Socratic Tutor（刷卡追问）",
  sGrpPlay: "声音、动效与 Play 体验",
  sGrpAdv: "权重、语言卡、进阶排程与同步",
  sCogPreset: "一键开启 Cognitive Delta 工作流",
  sCogPresetD: "自动配置 `Card Inbox` 目录与 4 类 `#ct/*` 标签（不改动现有卡片或笔记）",
  sCogPresetBtn: "一键配置预设",
  sWeeklyBudget: "每周收进上限提醒",
  sWeeklyBudgetD: "用于保护消化带宽的柔和周预算（0 = 关闭提醒）",
  sDeltaTriggers: "自定义触发词 / 正则",
  sDeltaTriggersD: "扫描日记与对话时额外抓取（每行一条或逗号分隔；支持 `#ct/check: 词` 与 `/正则/iu`）",
  sDeltaIgnore: "自定义忽略词 / 正则",
  sDeltaIgnoreD: "命中这些词或 `/正则/iu` 的条目一律跳过（优先级高于触发词与 /btw）",
  sDeltaRuleBad: "规则中有无效或过长的正则（已忽略）：{r}",
  harvestRevisitTutor: "回炉追问",
  wildLapseReason: "现实复发（已有旧卡）",
  nudgeDueBtn: "提前复习",
  nudgedDueMsg: "已将该卡调回今日待复习 ",
  nudgeAlreadyDue: "这张卡今天已在待复习队列里",
  wildLapseKickoff: "我有这张旧卡，但在真实场景里又问了一遍这个问题。请先对比我之前的盲区，帮我诊断为什么没迁移出来。",
  lapseCardMissing: "暂未定位到原卡块，已改为在对话中梳理断点（可存新草稿）",
  scenarioBtn: "场景考我",
  scenarioTip: "针对成熟卡出 1 个没见过的新场景或反例，检验迁移判断力",
  scenarioKickoff: "请针对这张卡出 1 个我没见过的新场景或带隐蔽坑的变体，考考我能不能迁移判断。",
  tutorScenarioReason: "成熟卡场景迁移校验",
  retireObsolete: "已过时 / AI 可代劳（退卡）",
  retiredObsoleteMsg: "已归档为过时退卡 ",
  markHelped: "现实用上了 ★",
  markedHelpedMsg: "已记录 1 次现实派上用场 ★ ",
  helpedBadgeTip: "已在真实工作/决策中派上用场 {n} 次",
  inboxAddPlaceholder: "随手记一条疑问/结论入待审（支持 `原以为 → 实际是`，回车保存）",
  inboxBeliefToggle: "反转",
  inboxBeliefBefore: "原以为…",
  inboxBeliefAfter: "实际是…",
  budgetLabel: "本周已收 {n} / {max} 张",
  budgetFull: "· 接近饱和，优先选能改变判断的卡，或合并淘汰旧卡",
  pasteChatBtn: "粘贴 AI 对话",
  pasteChatPh: "粘贴与 ChatGPT / Claude / Gemini 等工具的对话或关键段落…",
  pasteDeepAiBtn: "AI 深度挖掘（1–3 条）",
  pasteLocalBtn: "本地规则提取",
  pasteCopyPromptBtn: "复制深挖 Prompt",
  pasteEmpty: "请先粘贴一段对话内容",
  pasteNoHits: "未命中触发规则，可改用「AI 深度挖掘」",
  pasteFound: "从粘贴对话里提取了 {n} 条候选",
  pasteAiSaved: "AI 深挖得到 {n} 条高 Alpha 草稿：",
  pasteSaveAll: "全部存入候诊室",
  mergeToggleBtn: "合并多卡",
  mergeCancelBtn: "退出合并",
  mergeAddCard: "加入合并篮",
  mergeAddedMsg: "已加入 Inbox「合并篮」",
  mergeBasketFull: "合并篮最多放 5 张卡片",
  mergeBasketDup: "这张卡已在合并篮里",
  mergeNeedTwo: "请至少勾选 2 条待审草稿，或在刷卡右键选「加入合并篮」",
  mergeAiBtn: "AI 压成 1 张原则卡",
  mergeTplBtn: "模板合并",
  mergeCopyBtn: "复制合并 Prompt",
  mergeClearSrc: "合并后移除所选待审草稿",
  mergeRetireCards: "合并后退掉所选旧卡（记为已合并）",
  mergeDoneMsg: "已合并并生成 1 张原则卡 ",
  mergeBasketLabel: "来自刷卡篮子 {n} 张",
  mergeClearBasket: "清空篮子",
  reasonAlpha: "★ 高效用域",
  harvestQuickInbox: "⚡ 入候诊",
  starShortTip: "现实用上了 ★ (S)",
  starFloat: "★ 现实命中！",
  recapHelped: "现实命中 ★ {n}",
  easyFloat: "轻松 ✦",
  halfwayFloat: "半程达成 ✦",
  lastOneFloat: "最后 1 张！",
  promoteFloat: "收进 ✓",
  draftFloat: "入候诊 ✓",
  inboxKeysHint: "↑↓ 选卡 · ␣/⏎ 确认 · P 直进 · X 放过 · D 延后 · E 编辑 · ⌘Z/Z 撤回",
  tutorKeysHint: "↑↓ 选 · ␣/⏎ 追问 · X 完成 · ⌘Z/Z 撤回",
  alphaHitChip: "★ 累计命中 {n}",
  tutorPromoteDone: "收进并完成",
  finishDeltaPulse: "✦ 顺手收割今日 {n} 条新提问 →",
  finishInboxBridge: "前往候诊室分诊 ({n}) →",
  wsSpatial: "街坊巡游",
  mapShallowTower: "记牢但未深挖",
  mapDeepSeed: "追问过待巩固",
  mapHub: "跨学科关联卡",
  mapShallowTag: "未追问 / 未实测",
  mapDeepSeedTag: "已追问 · 待巩固",
  mapHubTag: "关联 {n} 个学科",
  mapBridgeWalk: "连刷关联卡",
  mapBridgeWalkLabel: "关联卡 · {topic}",
  mapTimeTip: "时间轴（回看历史 / 预览未来遗忘）",
  mapTimeShort: "时间轴",
  mapTimeToday: "今天",
  mapTimeApprox: "{n} 张缺记录，按当前值估算",
  mapTimeAnkiOnly: "Anki 模式仅支持预览未来",
  mapTimeSimBanner: "预览日期：{d}（点击回到今天）",
  mapTimeReinforce: "复习将遗忘卡 ({n})",
  mapSimTag: "预览 {d}",
  mapApproxTag: "估算值",
  mapTimeReinforceScope: "防遗忘复习 · {d}",
  mapDraftPreviewTip: "预计归入：{loc}（已有 {count} 张 · 关联 {bridges} 张）",
  mapDraftDenseHint: "该主题卡片较多，建议合并或跳过",
  redTeamTitle: "跨卡找错演练（{n} 张）",
  redTeamPh: "指出这段方案/代码最先违背的卡片要点…",
  redTeamSettleHint: "按卡片记录本次演练表现：",
  redTeamDigTip: "给这张卡补 1 轮追问",
  redTeamCommitBridge: "标记关联已掌握",
  redTeamBridgeSaved: "已记录这组卡片的关联掌握 ",
  redTeamKickoff: "请生成一段看似合理、但暗含违背所给卡片要点的问题样本，先考我找错。",
  mapCrystallizedBadge: "由 {n} 张旧卡合并",
  redTeamBtn: "找错演练 ({n})",
  mapCrystallizeBtn: "合并这 {n} 张卡",
  mapCrystallizeHint: "当前主题已积累 {n} 张碎片卡，可合并为 1 张核心卡",
  mapSpotlightActive: "重点收集期（7 天）",
  mapEmptySlotSub: "这个重点主题还没有正式卡片：",
  mapSpotlightOn: "开启 7 天重点收集",
  mapSpotlightOff: "关闭重点收集",
  mapSpotlightSet: "已为「{topic}」开启 7 天重点收集",
  mapSpotlightCleared: "已关闭「{topic}」重点收集",
  mapExploreSeed: "为什么值得学？核心边界与常见误区是什么？",
  mapCopyExplore: "复制提问提纲",
  mapExplorePrompt: "我正在补全主题「{topic}」，请用反问给我 3 个最值得先弄懂的核心问题与验收标准：",
  reasonSpotlight: "重点收集",
  reasonFrontier: "新主题",
  reasonDebt: "补验收卡",
  reasonSaturated: "卡片较密",
  harvestSaturatedHint: "该主题较密 · 建议合并或跳过",
  budgetFlowNew: "新增 {n}",
  budgetFlowReinforce: "巩固 {n}",
  budgetFlowCryst: "合并 {n}",
  mergeCrystallizeCards: "合并后停用这些旧碎片卡",
  mapSilentMasteryTag: "近期常用且未忘，可毕业",
  mapCliffDesc: "近 30 天该学科 AI 协助 {ai} 次，但只有 {wt} 张验收卡（#ct/check），容易盲目采信 AI 输出。",
  mapBuildWatchtower: "新建 1 张验收卡草稿",
  mapWatchtowerSeed: "验收 AI 产出时，必须核查哪条容易忽略的边界或出错情况？",
  mapWatchtowerAns: "写明具体的检查项与反例（可结合最近任务补全）。",
  mapCliffLabel: "补充验收标准",
  mapWatchtowerDraftSaved: "已为该学科新建验收卡草稿并开启 7 天提醒「{p}」 ",
  mapCliffBarHead: "⚠ 缺验收学科 ({n})：",
  mapBoundaryTip: "查看各学科 AI 代劳与人工验收的覆盖情况",
  mapBoundaryShort: "AI 分工",
  wildHitHead: "★ 近期产出疑似命中 {n} 张已有卡片",
  wildHitConfirm: "确认 ★",
  wildHitIgnore: "忽略",
  wildHitIgnored: "已忽略这条命中提醒 ",
  wildHitPreviewTip: "点击展开或收起命中的完整旧卡",
  mapCrystallize: "可合并碎片主题",
  redTeamExternalHint: "已派发/复制找错演练题；完成后在下方逐张记录表现，或标记关联已掌握：",
  redTeamMenu: "跨卡找错演练",
  mapBoundarySummary: "核心自研 {s} · 有验收 {w} · 缺验收 {c}",
  mapEmptySlotsBar: "点击主题可开启 7 天重点收集，或复制提问提纲：",
  undoAnswerBtn: "撤销重评",
  undoAnswerTip: "撤销这次作答并重新评分 (⌘Z / Z)",
  answerUndone: "已撤销上次作答",
  undoTriageBtn: "↶ 撤回",
  undoTriageCount: "↶ 撤回 ({n})",
  undoTriageTip: "撤回上一步筛选操作 (⌘Z / Z)",
  editCardTip: "原地编辑这张卡片 (E)",
  moreActionsTip: "更多操作",
  cancel: "取消",
  walkKeysHint: "␣/⏎ 揭开/良好 · 1-4 评分 · J/K 切卡 · F 聚焦 · C 语境 · E 编辑 · T 追问 · M 静音 · ⌘Z/Z 撤销",
  emptyShowAllRange: "查看全部时间",
  emptyShowAllSubj: "查看全部学科",
  emptyClearType: "清除卡型筛选",
  emptyAllGuide: "在任意笔记里写「- 问题 #card」（缩进写答案）或用 ==挖空== 标记，即可开始刷卡。",
  mapPrevMatch: "上一张匹配卡 (←)",
  mapNextMatch: "下一张匹配卡 (→)",
  mapLegendBtn: "图例",
  mapLegendTip: "展开图例（悬停高亮 / 点击筛选）",
  mapLegendHint: "悬停色块高亮对应卡片 · 点击锁定筛选",
  mapLegendSolid: "已记牢",
  mapLegendShort: "刚背过",
  mapLegendWeather: "快忘了",
  mapLegendBraced: "容易忘",
  mapLegendBurned: "已毕业",
  mapLegendPilings: "追问过",
  mapLegendHelped: "现实用过 ★",
  mapLegendReady: "未复习",
  mapPeekWeather: "预计记住 {n}%",
  mapPeekBridges: "关联 {n} 张",
  mapPeekContrast: "对比卡",
  mapPeekCorrection: "纠错卡",
  mapPeekCheck: "验收卡",
  mapCompassReset: "回正默认视角 (0)",
  mapCompassTurn: "顺时针旋转 90°",
  mapOverview: "全景",
  mapBridgesHead: "跨学科关联卡 ({n})",
  mapBridgesMore: "+{n} 更多",
  mapBridgeFlyTip: "悬停高亮连线 · 点击飞过去查看",
  mapTimePlay: "播放历史变化",
  mapTimePause: "暂停播放",
  mapTimeDeltaPast: "当时已复习 {a} / 今天 {b} · 可见 {v} 张",
  mapTimeDeltaFuture: "预计 {n} 张快忘了",
  mapHealthTip: "质检视图（绿：正常 · 黄：过长或重复 · 红：缺答案或无双链）",
  mapHealthShort: "质检",
  mapTerrCourts: "{n} 张 · {c} 个主题",
  mapTerrClickHint: "点击名称聚焦该学科",
  mapTerrWarn: "待整理 {n}",
  mapRulerDormant: "高度：未复习（0 天）",
  mapRulerBand: "高度：牢固度 ≥ {d} 天",
  mapCtxFocus: "放大查看此卡",
  mapCtxPivot: "以此为旋转中心",
  mapCtxFocusDist: "聚焦此学科",
  mapCtxWalkDist: "只复习此学科 ({n} 张)",
  mapExportPng: "导出认知地图 PNG",
  mapExportedPng: "已导出认知地图 PNG",
  mapCurveLabel: "预计遗忘曲线（牢固度 {s} 天）",
  mapCurveHorizon: "未来 {d} 天",
  mapSibPrev: "同主题上一张",
  mapSibNext: "同主题下一张",
  mapMinimapLabel: "小地图",
  mapPackEmpty: "当前范围没有可导出的规则卡片",
  mapPackCopied: "已复制「{topic}」的 {n} 条规则给 AI",
  mapPolicyRedline: "设为「核心自研」（尽量自己掌握）",
  mapPolicyDelegate: "设为「可交 AI」（保留验收标准即可）",
  mapPolicyAuto: "恢复自动判断",
  mapPolicySaved: "已更新「{name}」的 AI 分工设置",
  mapPolicyRedlineShort: "⚑ 核心自研",
  mapPolicyDelegateShort: "可交 AI",
  mapNoviceRedlineDesc: "你将「{name}」设为核心自研，但目前仅复习了 {act} 张卡，近 30 天 AI 协助却有 {ai} 次——建议先自己做几轮抽查巩固基础。",
  mapNoviceProbeBtn: "抽 1 张反问抽查",
  mapBoundaryAttr: "已识别 {a}/{tot} 次 AI 任务",
  mapTerrDepth: "题型占比：记忆 {r}% · 辨析 {a}% · 验收 {e}%",
  mapCtxFocusCourt: "聚焦此主题",
  mapCtxCopyPack: "复制本区规则给 AI",
  mapCtxCopyScopePack: "复制当前筛选规则给 AI",
  tutorProbeBtn: "反问抽查",
  tutorProbeTip: "不直接给答案，通过连续反问帮你查漏补缺",
  tutorProbeMenu: "反问抽查（不给答案）",
  tutorProbeKickoff: "请开启反问抽查：不要直接给答案或修改建议，先让我用一句话解释，再针对我最薄弱的地方持续反问，直到找出卡壳点。",
  transferModeBtn: "切换盲选原则",
  transferShortBtn: "盲选原则",
  transferTitle: "盲选原则练习（{n} 张）",
  transferMenu: "发起盲选原则练习",
  transferExternalHint: "已派发/复制盲选原则练习题；完成后在下方逐张记录表现，或标记关联已掌握：",
  transferPh: "这个新场景应该用哪条原则？为什么不是另外几条？",
  transferKickoff: "请构造一个陌生的新场景，让它正好对应其中 1 张卡的原则，但隐藏标题和链接考我判断。",
  mapMissionCliff: "⚠ {name} 缺验收卡 ({ai} 次 AI)",
  mapMissionNoviceCliff: "⚑ {name} 基础待巩固",
  mapMissionWeather: "复习快忘卡 ({n} 张)",
  mapMissionWeatherScope: "快忘卡片",
  mapMissionShallow: "抽查未深挖卡 ({n} 张)",
  mapMissionCrystallize: "合并「{court}」碎片 ({n} 张)",
  mapMissionHub: "综合自测「{court}」",
  mapMissionFrontier: "补充主题「{topic}」",
  mapMissionsHead: "建议行动",
  mapLapsePreviewTip: "旧卡位置：{loc}（牢固度 {s} 天 · 关联 {bridges} 张）",
  mapBridgeVerifiedPulse: "关联已掌握 ◆",
  mapDepthRemember: "记忆 {p}%",
  mapDepthAnalyze: "辨析 {p}%",
  mapDepthEvaluate: "验收 {p}%",
  qDeepen: "用 AI 追问 / 盲审深化 {target} 张卡",
  recapTutor: "深挖 ↓ {n}",
  recapBridges: "飞桥 ◆ {n}",
  tutorModeSocratic: "追问",
  tutorDistillBtn: "✦ AI 提炼改写卡",
  sTutorTest: "测试内置接口",
  sTutorOllamaBtn: "填本机 Ollama",
  sTutorOllamaSet: "已填入本机 Ollama 地址，请确认本机服务与模型名",
  toggleSound: "切换提示音（静音/开启）",
  soundTipOn: "提示音已开启（音量 {v}%）· 点击静音，右键调音量与音色",
  soundTipOff: "提示音已静音 · 点击恢复，右键调音量与音色",
  soundOnNotice: "已开启提示音（{v}%）",
  soundOffNotice: "已静音提示音",
  soundMuteAction: "静音提示音",
  soundUnmuteAction: "开启提示音",
  soundPreset15: "轻柔 15%",
  soundPreset25: "柔和 25%（默认）",
  soundPreset45: "适中 45%",
  soundPreset70: "清晰 70%",
  soundOpenSettings: "更多声音设置…",
  cmdCreateStarter: "创建上手示例卡片笔记",
  starterCreateBtn: "创建示例卡片",
  starterCreated: "已创建示例笔记「{p}」",
  starterExists: "已打开示例笔记「{p}」",
  starterSyntaxDemo: "- 什么是间隔重复？ #card\n  - 在快忘记时回忆一次，记忆更牢固\n- 用 ==双等号== 包住关键词就能做挖空卡",
  walkGuideTip: "快速上手与快捷键（？）",
  walkGuideTitle: "认知漫步 · 快速上手",
  walkGuideSyntaxH: "如何写卡片",
  walkGuideSyntaxB: "在任意笔记里写列表项加 #card（下一层缩进写答案），或用 ==双等号== 标记挖空，插件会自动识别并安排复习。",
  walkGuideKeysH: "常用快捷键",
  walkGuideKeysB: "Space / Enter 揭开或评「良好」· 1–4 评分 · J/K 切卡 · F 聚焦 · C 展开上文 · E 编辑 · T 追问 · M 一键静音 · Z 撤销。右键顶栏喇叭图标可快速调音量和音色。",
  walkGuideModesH: "功能与设置",
  walkGuideModesB: "默认内置 FSRS-6 离线排程，无需安装 Anki。点 ✦ 切换游戏手感 / 正常模式，点地图图标打开 2.5D 认知地图，需要更多进阶选项可打开设置。",
  walkGuideSettingsBtn: "打开设置",
  sQuickActions: "快捷入口",
  sUiTheme: "配色主题",
  sUiThemeD: "同时切换侧栏刷卡界面、粒子动效与 2.5D 认知地图配色",
  themeDefault: "建筑冷蓝（默认）",
  themeCyber: "星渊霓影（科幻神秘）",
  toggleTheme: "切换界面配色主题",
  themeTip: "当前主题：{name} · 点击切换配色",
  themeChanged: "已切换主题：{name}",
  mapThemeTip: "切换认知地图配色主题",
  cmdReviewToday: "审阅今天制作的卡片",
  cmdReviewWeek: "审阅本周制作的卡片",
  auditScopeToday: "今日新卡审阅",
  auditScopeWeek: "本周新卡审阅",
  auditScope7d: "近 7 天新卡审阅",
  quickToday: "今日新卡",
  quickWeek: "本周新卡",
  quickTodayTip: "一键审阅今天制作的卡片（含已答复查，不扰 FSRS 排程）",
  quickWeekTip: "一键审阅本周（周一至今）制作的卡片（含已答复查，不扰 FSRS 排程）",
  auditBanner: "📅 {label}（{n} 张）",
  auditBannerSplit: "📅 {label}（{n} 张 · {rev} 待答 / {chk} 复查）",
  auditExit: "退出审阅",
  auditDraftHint: "另有 {n} 条同期候诊室草稿待分诊 →",
  auditDoneTitle: "{label}已全部过完",
  auditDoneHint: "本次共过完 {n} 张卡片（复查不扰乱 FSRS 间隔）",
  auditReplay: "再过一遍",
  auditEmptyToday: "今天还没有新制作的卡片",
  auditEmptyWeek: "本周（周一至今）还没有新制作的卡片",
  auditEmpty7d: "近 7 天还没有新制作的卡片",
  auditEmptyFiltered: "当前筛选下没有匹配的卡片，换个筛选条件试试",
  auditTryWeek: "改看本周新卡",
  auditTry7d: "改看近 7 天",
  auditPassBtn: "✓ 过了",
  auditPassedStatus: "✓ 已复查（未改动排程）",
  mapCreatedToday: "今日新造",
  mapCreatedWeek: "本周新造",
  mapSelectNeedMore: "已选 1/4 · Shift / ⌘ + 点击再选 1–3 根柱子",
  mapSelectNoDraft: "多选仅支持正式卡片，待审草稿请单点查看",
  mapSelectMax: "最多同时选择 {max} 根柱子",
  mapSelectClear: "清空已选柱子 (Esc)",
  mapSelectSwap: "互换 ① / ② 顺序",
  mapSelectRemoveTip: "移出已选：{name}",
  mapSelectWalkBtn: "按序漫步 ({n})",
  mapSelectWalkLabel: "地图选区 · {first}（{n} 张）",
  mapSelectContrastBtn: "对比草稿",
  mapSelectTutorBtn: "对比追问",
  mapSelectBridgeBtn: "搭天桥",
  mapSelectTwoOnly: "该动作需要恰好选中 2 根柱子",
  mapSelectCtxAdd: "加入多选对比",
  mapSelectCtxRemove: "移出多选对比",
  mapContrastTitle: "生成 #ct/contrast 对比草稿",
  mapContrastSub: "仅写入 Card Inbox，不改动源笔记；转正后自动呈现双子塔几何。",
  mapContrastNoInbox: "尚未开启 Card Inbox。启用后可存入待审草稿，或直接复制 / 启动对比追问。",
  mapContrastSaveBtn: "存入 Card Inbox",
  mapContrastAiBtn: "AI 润色辨析",
  mapContrastCopyBtn: "复制草稿",
  mapBridgeTitle: "搭建 [[双链]] 天桥（预览）",
  mapBridgeAlready: "两张卡已通过 {links} 连通天桥",
  mapBridgeMarkVerified: "标记为已验证飞桥（不改笔记）",
  mapBridgeSameCourt: "两张卡已在同一主题街坊内，不会拉出跨区天桥弧；建议改为生成对比草稿。",
  mapBridgeTryContrast: "改做 #ct/contrast 对比草稿",
  mapBridgeInputLabel: "共享概念双链（写入后将形成双卡交集天桥）",
  mapBridgeInputPh: "输入或选择概念名，例如 Redis",
  mapBridgeMegaWarn: "[[{link}]] 已关联 {n} 张卡（超过天桥上限 {max}），会被天桥图过滤，请换更具体的概念。",
  mapBridgeInvalidLink: "概念名不能包含 [ ] | # 或换行",
  mapBridgeJournalLock: "单边日记保护：默认只改非日记卡，不触碰日记原文。",
  mapBridgeJournalTag: "日记原文",
  mapBridgeBothJournalWarn: "两张卡均位于日记原文。建议优先用下方零改源笔记方案，或勾选确认后再写盘。",
  mapBridgeOneJournalWarn: "当前方案会改写日记原文，请确认下方预览后再执行。",
  mapBridgeJournalConfirm: "我已核对预览，确认改写日记原文（支持 10s / Z 撤销）",
  mapBridgeAltContrast: "改在 Card Inbox 建对比草稿",
  mapBridgeAltVerify: "仅本地记为已验证飞桥",
  mapBridgeDupWarn: "提示：选中卡含重复 ^block-id，本次保留原编号不动，建议稍后在单卡体检中重排。",
  mapBridgePreviewHead: "将修改 {n} 处卡片首行（支持 10s / Z 撤销）：",
  mapBridgeApplyBtn: "确认写入并建桥",
  mapBridgeApplied: "已为 {n} 张卡写入 [[{link}]] 并建立天桥 "
};

// src/i18n/i18n.js
var STR = { zh: ZH, en: EN };
var getLang = () => "en";
function initI18n(langFn) {
  getLang = typeof langFn === "function" ? langFn : () => "en";
}
var lang = () => String(getLang() || "en").startsWith("zh") ? "zh" : "en";
var t = (k, vars) => {
  const s = STR[lang()][k] ?? STR.en[k] ?? k;
  return vars ? s.replace(/\{(\w+)\}/g, (m, n) => vars[n] ?? m) : s;
};
function ago(ts) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1e3));
  if (s < 5) return t("justNow");
  if (s < 60) return t("sAgo", { n: s });
  if (s < 3600) return t("mAgo", { n: Math.round(s / 60) });
  if (s < 86400) return t("hAgo", { n: Math.round(s / 3600) });
  return t("dAgo", { n: Math.round(s / 86400) });
}

// src/core/card-text.js
var BLOCK_ID_LINE_RE = /^\s*\^[\w-]+\s*$/;
var BLOCK_ID_END_RE = /(?:^|\s+)\^[\w-]+\s*$/;
var BLOCK_ID_CAPTURE_RE = /(?:^|\s)\^([\w-]+)\s*$/;
var CARD_TAG_DETECT_RE = /#(card|flashcard|reversed)\b/i;
var CARD_TAG_FULL_RE = /#(card|flashcard|reversed)(-reminder|-reverse|\/reverse)?(?![\w-])/i;
var REVERSED_CARD_RE = /#(reversed|(?:card|flashcard)(?:-reverse|\/reverse))(?![\w-])/i;
var CARD_TAG_STRIP_RE = /\s*#(card|flashcard|reversed)(-reminder|-reverse|\/reverse)?(?![\w-])/gi;
var isReversedCard = (text) => REVERSED_CARD_RE.test(String(text || ""));
var CLOZE_DETECT_RE = /==[^=\s][^=\n]*==|\{\{c\d+::/;
var CLOZE_SPAN_RE = /\{\{c(\d+)::((?:(?!::|\}\})[\s\S])*?)(?:::[^}]*)?\}\}|\{(\d+):([^{}\n]*?)\}|==([^=\n]+)==/g;
var LIST_PREFIX_RE = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[.\]\s+)?/;
var LINE_PREFIX_RE = /^\s*(?:>\s*)*(?:(?:[-*+]|\d+[.)])\s+)?(?:\[.\]\s+)?(?:#{1,6}\s+)?/;
var SELF_MARK = "";
var isBlockIdLine = (l) => BLOCK_ID_LINE_RE.test(l);
var stripBlockId = (l) => String(l).replace(BLOCK_ID_END_RE, "");
var extractBlockId = (l) => String(l).match(BLOCK_ID_CAPTURE_RE)?.[1] || null;
var BLOCK_LINE_CACHE = /* @__PURE__ */ new WeakMap();
function blockLineIndex(blocks) {
  let map = BLOCK_LINE_CACHE.get(blocks);
  if (map) return map;
  map = /* @__PURE__ */ new Map();
  for (const [id, b] of Object.entries(blocks)) {
    const line = b?.position?.start?.line;
    if (line == null) continue;
    let list = map.get(line);
    if (!list) map.set(line, list = []);
    list.push(id);
  }
  BLOCK_LINE_CACHE.set(blocks, map);
  return map;
}
function rankedBlockIds(it, fileCache = null) {
  const end = it.end ?? it.line, cand = [];
  splitLines(it.text).forEach((l, i) => {
    const id = extractBlockId(l);
    if (id) cand.push({ id, line: it.line + i });
  });
  if (fileCache?.blocks) {
    const byLine = blockLineIndex(fileCache.blocks);
    for (let ln = it.line; ln <= end + 1; ln++) {
      const ids = byLine.get(ln);
      if (ids) for (const id of ids) cand.push({ id, line: ln });
    }
  }
  const rank = (x) => x.line === it.line ? 0 : x.line === end + 1 ? 1 : 2;
  cand.sort((a, b) => rank(a) - rank(b) || a.line - b.line);
  return cand;
}
var cardText = (s) => stripCognitiveMarks(String(s).replace(CARD_TAG_STRIP_RE, ""));
function plain(s) {
  return stripCognitiveMarks(s).replace(/^\s*(?:[-*+]|\d+[.)])\s+/gm, "").replace(/\s\^[\w-]+\s*$/gm, "").replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, "$2").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/==|\*\*|__/g, "").replace(/\s+/g, " ").trim();
}
function clozeMask(text, target) {
  let auto = 0;
  return String(text).replace(CLOZE_SPAN_RE, (m, n1, b1, n2, b2, b3) => {
    const num = n1 ? +n1 : n2 ? +n2 : ++auto;
    const body = b1 ?? b2 ?? b3;
    return target === null || num === target ? "［⋯］" : body;
  });
}
var clozeReveal = (s) => String(s).replace(CLOZE_SPAN_RE, (m, n1, b1, n2, b2, b3) => `==${b1 ?? b2 ?? b3}==`);
var unCloze = (s) => String(s).replace(CLOZE_SPAN_RE, (m, n1, b1, n2, b2, b3) => b1 ?? b2 ?? b3);
var extractClozeBlanks = (text) => [...String(text).matchAll(CLOZE_SPAN_RE)].map((m) => (m[2] ?? m[4] ?? m[5] ?? "").trim());
function clozeNumbers(text) {
  let auto = 0;
  const nums = /* @__PURE__ */ new Set();
  for (const m of String(text).matchAll(CLOZE_SPAN_RE)) {
    nums.add(m[1] ? +m[1] : m[3] ? +m[3] : ++auto);
  }
  return [...nums].sort((a, b) => a - b);
}
function isForeignText(text, hasLinks) {
  const blanks = extractClozeBlanks(text);
  const foreign = (x) => /^[A-Za-z぀-ヿ][A-Za-z぀-ヿ\s'’.,!?-]*$/.test(x) || /[぀-ヿ]/.test(x) && /^[぀-ヿ一-鿿\s]+$/.test(x);
  if (!blanks.length || !blanks.every(foreign)) return false;
  const first = plain(splitLines(text)[0]);
  const latin = (first.match(/[A-Za-z]/g) || []).length;
  const cjk = (first.match(/[一-鿿]/g) || []).length;
  const sentence = (first.match(/[A-Za-z]+ +[A-Za-z]+/g) || []).length >= 2;
  return !hasLinks || latin > cjk && sentence;
}
function cardMd(text) {
  const L = splitLines(cardText(text)).filter((l) => !isBlockIdLine(l)).map(stripBlockId);
  let ind = Infinity;
  const norm = L.map((l) => {
    const t2 = l.includes("    ") ? l.replace(/ {4}/g, "	") : l;
    if (t2.trim()) {
      let k = 0;
      while (k < t2.length && (t2[k] === "	" || t2[k] === " ")) k++;
      if (k < ind) ind = k;
    }
    return t2;
  });
  if (!ind || !Number.isFinite(ind)) return norm.join("\n").trim();
  const re = new RegExp(`^\\t{0,${ind}}`);
  return norm.map((l) => l.replace(re, "")).join("\n").trim();
}
function listEnds(items) {
  const endOf = /* @__PURE__ */ new Map();
  for (const it of items) {
    const s = it.position.start.line;
    endOf.set(s, Math.max(endOf.get(s) ?? -1, it.position.end.line));
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i], p = it.parent;
    if (p >= 0 && endOf.has(p)) endOf.set(p, Math.max(endOf.get(p), endOf.get(it.position.start.line)));
  }
  return endOf;
}
function ctxMd(L, s, e, it, own) {
  const indent = (l) => (l.match(/^[\t ]*/) || [""])[0];
  const base = indent(L[s]), out = [];
  for (let k = s; k <= e; k++) {
    if (k === it.line) {
      const ind = indent(L[k]).slice(base.length);
      splitLines(own).forEach((l2, i) => out.push(l2 && ind + l2 + (i ? "" : SELF_MARK)));
      k = it.end;
      continue;
    }
    if (isBlockIdLine(L[k])) continue;
    const l = L[k].startsWith(base) ? L[k].slice(base.length) : L[k].trimStart();
    out.push(stripBlockId(clozeReveal(cardText(l))));
  }
  return out.join("\n");
}
function stripCardMarks(text, kind) {
  const L = splitLines(text);
  if (kind === "card") {
    const k = L.findIndex((l) => CARD_TAG_FULL_RE.test(l));
    if (k < 0) return null;
    L[k] = L[k].replace(CARD_TAG_STRIP_RE, "");
    return stripCognitiveMarks(unCloze(L.join("\n")));
  }
  const out = unCloze(text);
  return out === text ? null : stripCognitiveMarks(out);
}

// src/core/fsrs.js
var DAY_MS = 864e5;
var MIN_S = 1e-3;
var MAX_S = 36500;
var FSRS6_DEFAULTS = [
  0.212,
  1.2931,
  2.3065,
  8.2956,
  6.4133,
  0.8334,
  3.0194,
  1e-3,
  1.8722,
  0.1666,
  0.796,
  1.4835,
  0.0614,
  0.2629,
  1.6483,
  0.6014,
  1.8729,
  0.5425,
  0.0912,
  0.0658,
  0.1542
];
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function parseNumList(raw) {
  if (Array.isArray(raw)) return raw.map(Number).filter(Number.isFinite);
  const s = String(raw ?? "").trim();
  return s ? s.split(/[,，\s]+/).map(Number).filter(Number.isFinite) : [];
}
function normalizeWeights(raw) {
  const nums = parseNumList(raw);
  if (nums.length === 21) return [...nums];
  if (nums.length === 19) return [...nums, 0, 0.5];
  return [...FSRS6_DEFAULTS];
}
function resolveReviewWeights(w) {
  if (Array.isArray(w) && w.length === 21 && typeof w[0] === "number" && Number.isFinite(w[20])) return w;
  return normalizeWeights(w);
}
function isValidWeightsInput(raw) {
  if (Array.isArray(raw)) return (raw.length === 19 || raw.length === 21) && raw.every(Number.isFinite);
  const s = String(raw ?? "").trim();
  if (!s) return true;
  const parts = s.split(/[,，\s]+/).filter(Boolean);
  const nums = parts.map(Number);
  if (nums.length !== 19 && nums.length !== 21 || nums.some((n) => !Number.isFinite(n))) return false;
  return nums.length === 19 || nums[20] > 0;
}
function parseSteps(raw, fallback = [6e4, 6e5]) {
  if (raw == null) return [...fallback];
  const s = String(raw).trim();
  if (!s) return [];
  const mul = { s: 1e3, m: 6e4, h: 36e5, d: DAY_MS };
  return s.split(/[,，\s]+/).map((p) => {
    const m = p.match(/^(\d+(?:\.\d+)?)([smhd])?$/i);
    return m ? Math.max(1e3, Math.round(Number(m[1]) * mul[(m[2] || "m").toLowerCase()])) : 0;
  }).filter((x) => x > 0);
}
function decayFactor(w) {
  const decay = Math.max(0.01, Number(w?.[20]) || 0.5);
  return { decay, factor: Math.pow(0.9, -1 / decay) - 1 };
}
function forgettingCurve(elapsedDays, stability, w = FSRS6_DEFAULTS) {
  if (stability <= 0) return 0;
  const { decay, factor } = decayFactor(w);
  return Math.pow(1 + factor * Math.max(0, elapsedDays) / stability, -decay);
}
var initStability = (g, w = FSRS6_DEFAULTS) => clamp(w[clamp(g, 1, 4) - 1], MIN_S, MAX_S);
var rawInitDifficulty = (g, w = FSRS6_DEFAULTS) => w[4] - Math.exp(w[5] * (clamp(g, 1, 4) - 1)) + 1;
var initDifficulty = (g, w = FSRS6_DEFAULTS) => clamp(rawInitDifficulty(g, w), 1, 10);
function nextDifficulty(d, g, w = FSRS6_DEFAULTS) {
  const delta = -w[6] * (g - 3);
  const damped = d + delta * (10 - d) / 9;
  return clamp(w[7] * (rawInitDifficulty(4, w) - damped) + damped, 1, 10);
}
function shortTermStability(s, g, w = FSRS6_DEFAULTS) {
  let inc = Math.exp(w[17] * (g - 3 + w[18])) * Math.pow(Math.max(MIN_S, s), -w[19]);
  if (g >= 2) inc = Math.max(1, inc);
  return clamp(s * inc, MIN_S, MAX_S);
}
function nextRecallStability(d, s, r, g, w = FSRS6_DEFAULTS) {
  const hardPen = g === 2 ? w[15] : 1, easyBon = g === 4 ? w[16] : 1;
  return clamp(s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1) * hardPen * easyBon), MIN_S, MAX_S);
}
function nextForgetStability(d, s, r, w = FSRS6_DEFAULTS) {
  const sf = w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r));
  const sMin = s / Math.exp(w[17] * w[18]);
  return clamp(Math.min(sf, sMin), MIN_S, MAX_S);
}
function applyFuzz(ivl, minIvl, maxIvl, fuzzRand, dayCost = null) {
  if (!fuzzRand || ivl < 2.5) return clamp(Math.round(ivl), minIvl, maxIvl);
  const d = 1 + 0.15 * Math.max(0, Math.min(ivl, 7) - 2.5) + 0.1 * Math.max(0, Math.min(ivl, 20) - 7) + 0.05 * Math.max(0, ivl - 20);
  let lo = Math.max(minIvl, Math.round(ivl - d));
  const hi = Math.min(maxIvl, Math.round(ivl + d));
  if (ivl > minIvl && lo <= minIvl) lo = Math.min(hi, minIvl + 1);
  if (dayCost) {
    let bestCost = Infinity, bestDays = [];
    for (let day = lo; day <= hi; day++) {
      const cost = dayCost(day);
      if (cost < bestCost - 1e-9) {
        bestCost = cost;
        bestDays = [day];
      } else if (Math.abs(cost - bestCost) <= 1e-9) bestDays.push(day);
    }
    return bestDays[Math.floor(clamp(fuzzRand(), 0, 0.999999) * bestDays.length)];
  }
  return lo + Math.floor(clamp(fuzzRand(), 0, 0.999999) * (hi - lo + 1));
}
function nextInterval(s, retention = 0.9, w = FSRS6_DEFAULTS, maxInterval = 36500, fuzzRand = null, minIvl = 1, dayCost = null) {
  const r = clamp(Number(retention) || 0.9, 0.7, 0.97);
  const maxI = Math.max(1, Math.round(Number(maxInterval) || 36500));
  const { decay, factor } = decayFactor(w);
  const raw = Math.max(MIN_S, s) / factor * (Math.pow(r, -1 / decay) - 1);
  return applyFuzz(raw, Math.min(minIvl, maxI), maxI, fuzzRand, dayCost);
}
function createNewCard(nowMs2 = Date.now(), addedDay = "") {
  return { s: 0, d: 0, q: 0, due: nowMs2, ivl: 0, step: 0, reps: 0, lapses: 0, last: 0, added: addedDay };
}
var hardDelay = (steps, step) => {
  if (!steps.length) return 0;
  if (step === 0) return steps.length >= 2 ? Math.round((steps[0] + steps[1]) / 2) : Math.round(steps[0] * 1.5);
  return steps[Math.min(step, steps.length - 1)];
};
function reviewCard(card, rating, nowMs2, opts = {}) {
  const g = clamp(Number(rating) || 3, 1, 4);
  const w = resolveReviewWeights(opts.w);
  const ret = clamp(Number(opts.retention) || 0.9, 0.7, 0.97);
  const maxI = Math.max(1, Math.round(Number(opts.maxInterval) || 36500));
  const learn = opts.learnSteps ?? [6e4, 6e5];
  const relearn = opts.relearnSteps ?? [6e5];
  const fuzz = opts.fuzzRand || null;
  const dayCost = fuzz ? opts.dayCost || null : null;
  const dueFor = opts.nextDayDueMs || ((d2) => nowMs2 + d2 * DAY_MS);
  const q = card.q ?? 0, lapsed = q === 2 && g === 1 ? 1 : 0;
  const toRev = (s, d2, ivl) => ({
    card: { ...card, s, d: d2, q: 2, step: 0, ivl, due: dueFor(ivl), reps: (card.reps || 0) + 1, lapses: (card.lapses || 0) + lapsed, last: nowMs2 },
    stepMs: 0,
    ivlDays: ivl,
    isReview: true
  });
  const toStep = (s, d2, nq, step, stepMs) => ({
    card: { ...card, s, d: d2, q: nq, step, ivl: 0, due: nowMs2 + stepMs, reps: (card.reps || 0) + 1, lapses: (card.lapses || 0) + lapsed, last: nowMs2 },
    stepMs,
    ivlDays: 0,
    isReview: false
  });
  if (q === 0) {
    const s = initStability(g, w), d2 = initDifficulty(g, w);
    if (!learn.length) {
      const againI = nextInterval(initStability(1, w), ret, w, maxI, g === 1 ? fuzz : null, 1, g === 1 ? dayCost : null);
      const hardI2 = nextInterval(initStability(2, w), ret, w, maxI, g === 2 ? fuzz : null, againI, g === 2 ? dayCost : null);
      const goodI2 = nextInterval(initStability(3, w), ret, w, maxI, g === 3 ? fuzz : null, hardI2, g === 3 ? dayCost : null);
      const easyI2 = nextInterval(initStability(4, w), ret, w, maxI, g === 4 ? fuzz : null, Math.min(maxI, goodI2 + 1), g === 4 ? dayCost : null);
      return toRev(s, d2, g === 1 ? againI : g === 2 ? hardI2 : g === 3 ? goodI2 : easyI2);
    }
    if (g === 4) {
      const goodI2 = nextInterval(initStability(3, w), ret, w, maxI, null, 1);
      return toRev(s, d2, nextInterval(s, ret, w, maxI, fuzz, Math.min(maxI, goodI2 + 1), dayCost));
    }
    if (g === 1) return toStep(s, d2, 1, 0, learn[0]);
    if (g === 2) return toStep(s, d2, 1, 0, hardDelay(learn, 0));
    if (learn.length === 1) return toRev(s, d2, nextInterval(s, ret, w, maxI, fuzz, 1, dayCost));
    return toStep(s, d2, 1, 1, learn[1]);
  }
  const elapsed = card.last ? opts.dayDiff ? Math.max(0, Math.round(opts.dayDiff(card.last, nowMs2))) : Math.max(0, Math.floor((nowMs2 - card.last) / DAY_MS)) : Math.max(0, Math.round(card.ivl || 0));
  const sCur = clamp(card.s || MIN_S, MIN_S, MAX_S), dCur = clamp(card.d || initDifficulty(3, w), 1, 10);
  if (q === 1 || q === 3) {
    const steps = q === 3 ? relearn : learn;
    const r2 = forgettingCurve(elapsed, sCur, w);
    const upd = (x) => elapsed === 0 ? shortTermStability(sCur, x, w) : x === 1 ? nextForgetStability(dCur, sCur, r2, w) : nextRecallStability(dCur, sCur, r2, x, w);
    const s = upd(g), d2 = nextDifficulty(dCur, g, w);
    if (!steps.length || g === 4) {
      const goodI2 = nextInterval(upd(3), ret, w, maxI, null, 1);
      const minI = g === 4 ? Math.min(maxI, goodI2 + 1) : 1;
      return toRev(s, d2, nextInterval(s, ret, w, maxI, fuzz, minI, dayCost));
    }
    const curStep = card.step || 0;
    if (g === 1) return toStep(s, d2, q, 0, steps[0]);
    if (g === 2) return toStep(s, d2, q, curStep, hardDelay(steps, curStep));
    const nextStep = curStep + 1;
    return nextStep >= steps.length ? toRev(s, d2, nextInterval(s, ret, w, maxI, fuzz, 1, dayCost)) : toStep(s, d2, q, nextStep, steps[nextStep]);
  }
  const r = forgettingCurve(elapsed, sCur, w), d = nextDifficulty(dCur, g, w);
  if (g === 1) {
    const s = elapsed === 0 ? shortTermStability(sCur, 1, w) : nextForgetStability(dCur, sCur, r, w);
    return !relearn.length ? toRev(s, d, nextInterval(s, ret, w, maxI, fuzz, 1, dayCost)) : toStep(s, d, 3, 0, relearn[0]);
  }
  const updRev = (x) => elapsed === 0 ? shortTermStability(sCur, x, w) : nextRecallStability(dCur, sCur, r, x, w);
  const hardS = updRev(2), goodS = updRev(3), easyS = updRev(4);
  const hardI = nextInterval(hardS, ret, w, maxI, g === 2 ? fuzz : null, 1, g === 2 ? dayCost : null);
  const goodI = nextInterval(goodS, ret, w, maxI, g === 3 ? fuzz : null, hardI, g === 3 ? dayCost : null);
  const easyI = nextInterval(easyS, ret, w, maxI, g === 4 ? fuzz : null, Math.min(maxI, goodI + 1), g === 4 ? dayCost : null);
  return toRev(g === 2 ? hardS : g === 3 ? goodS : easyS, d, g === 2 ? hardI : g === 3 ? goodI : easyI);
}
function formatShortDuration(res, isZh) {
  if (res.isReview) {
    const d = res.ivlDays;
    if (d >= 365) return `${(d / 365).toFixed(1)}${isZh ? "年" : "y"}`;
    if (d >= 30) return `${(d / 30).toFixed(1)}${isZh ? "月" : "mo"}`;
    return `${d}${isZh ? "天" : "d"}`;
  }
  const s = Math.max(1, Math.round((res.stepMs || 6e4) / 1e3));
  if (s < 60) return `${s}s`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m}m` : `${Math.round(m / 60)}h`;
}
function previewRatings(card, nowMs2, opts, isZh) {
  const out = {}, noFuzz = { ...opts, fuzzRand: null };
  for (const g of [1, 2, 3, 4]) out[g] = formatShortDuration(reviewCard(card, g, nowMs2, noFuzz), isZh);
  return out;
}
function isoDayNum(iso) {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  return y ? Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / DAY_MS) : 0;
}
function memoryStateFromSm2(easeFactor, interval, sm2Retention = 0.9, w = FSRS6_DEFAULTS) {
  const weights = normalizeWeights(w);
  const { decay, factor } = decayFactor(weights);
  const ret = clamp(Number(sm2Retention) || 0.9, 0.7, 0.97);
  const ivl = Math.max(MIN_S, Number(interval) || MIN_S);
  const s = clamp(ivl * factor / (Math.pow(ret, -1 / decay) - 1), MIN_S, MAX_S);
  const ef = Math.max(1.3, Number(easeFactor) || 2.5);
  const denom = Math.exp(weights[8]) * Math.pow(s, -weights[9]) * Math.expm1((1 - ret) * weights[10]);
  const rawD = denom > 0 ? 11 - (ef - 1) / denom : NaN;
  const d = Number.isFinite(rawD) ? clamp(rawD, 1, 10) : clamp(10 - (ef * 1e3 - 1300) / 150, 1, 10);
  return { s, d };
}
function parseSubjectWeights(raw) {
  const map = /* @__PURE__ */ new Map();
  for (const line of splitLines(raw)) {
    const s = line.trim();
    if (!s || s.startsWith("#")) continue;
    const idx = s.search(/[:：]/);
    if (idx <= 0) continue;
    const name = s.slice(0, idx).trim(), rest = s.slice(idx + 1).trim();
    if (name && rest && isValidWeightsInput(rest)) map.set(name, normalizeWeights(rest));
  }
  return map;
}
function isValidSubjectWeightsInput(raw) {
  const lines = splitLines(raw).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  return lines.every((line) => {
    const idx = line.search(/[:：]/);
    return idx > 0 && !!line.slice(0, idx).trim() && !!line.slice(idx + 1).trim() && isValidWeightsInput(line.slice(idx + 1));
  });
}
var DAY_ALIASES = {
  "0": 0,
  "7": 0,
  sun: 0,
  sunday: 0,
  "周日": 0,
  "周天": 0,
  "星期日": 0,
  "星期天": 0,
  "日": 0,
  "天": 0,
  "1": 1,
  mon: 1,
  monday: 1,
  "周一": 1,
  "星期一": 1,
  "一": 1,
  "2": 2,
  tue: 2,
  tues: 2,
  tuesday: 2,
  "周二": 2,
  "星期二": 2,
  "二": 2,
  "3": 3,
  wed: 3,
  wednesday: 3,
  "周三": 3,
  "星期三": 3,
  "三": 3,
  "4": 4,
  thu: 4,
  thur: 4,
  thursday: 4,
  "周四": 4,
  "星期四": 4,
  "四": 4,
  "5": 5,
  fri: 5,
  friday: 5,
  "周五": 5,
  "星期五": 5,
  "五": 5,
  "6": 6,
  sat: 6,
  saturday: 6,
  "周六": 6,
  "星期六": 6,
  "六": 6
};
function parseEasyDays(raw) {
  const out = /* @__PURE__ */ new Set();
  for (const tok of String(raw ?? "").trim().toLowerCase().split(/[,，、\s]+/).filter(Boolean)) {
    if (tok in DAY_ALIASES) out.add(DAY_ALIASES[tok]);
  }
  return out;
}
var csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
function formatRevlogCsv(revlog) {
  const rows = [...revlog || []].filter((r) => Array.isArray(r) && r.length >= 4).sort((a, b) => a[0] - b[0]);
  const seen = /* @__PURE__ */ new Set(), lines = ["card_id,review_time,review_rating,review_state,review_duration"];
  for (const r of rows) {
    const cid = String(r[1]), hasState = r.length >= 6 && r[5] != null;
    const st = hasState ? clamp(Number(r[5]) || 1, 1, 3) : seen.has(cid) ? 2 : 1;
    seen.add(cid);
    lines.push(`${csvCell(cid)},${Math.round(Number(r[0]) || 0)},${clamp(Number(r[2]) || 3, 1, 4)},${st},${Math.max(0, Math.round(Number(r[3]) || 0))}`);
  }
  return lines.join("\n") + "\n";
}

// src/core/gamify.js
var FX_PACKS = ["marimba", "paper", "chime"];
var normalizeFxPack = (v) => FX_PACKS.includes(v) ? v : "marimba";
var WALK_STYLES = ["standard", "warmup", "archaeology", "minefield", "spatial"];
var normalizeWalkStyle = (v) => WALK_STYLES.includes(v) ? v : "standard";
var SWIPE_MODES = ["off", "mobile", "always"];
var normalizeSwipeMode = (v) => SWIPE_MODES.includes(v) ? v : "off";
var isSwipeEnabled = (mode, isMobile) => mode === "always" || mode === "mobile" && !!isMobile;
var resolvePlayMode = (enabled, localVal) => !!(enabled && localVal !== false);
var STAGES = [
  { id: 0, minDays: 0 },
  { id: 1, minDays: 3 },
  { id: 2, minDays: 14 },
  { id: 3, minDays: 60 },
  { id: 4, minDays: 180 }
];
function stageOf(ivlDays, queue = 2) {
  if (queue === 0 || queue === 1 || queue === 3) return STAGES[0];
  const d = Math.max(0, Number(ivlDays) || 0);
  let hit = STAGES[0];
  for (const s of STAGES) if (d >= s.minDays) hit = s;
  return hit;
}
function crossedStage(prevIvl, nextIvl, ease, prevQueue = 2) {
  if (ease < 3 || prevIvl == null || nextIvl == null) return null;
  const from = stageOf(prevIvl, prevQueue), to = stageOf(nextIvl, 2);
  return to.id > from.id ? { from, to, major: to.id >= 2 } : null;
}
var flowTier = (count) => count >= 13 ? 3 : count >= 7 ? 2 : count >= 3 ? 1 : 0;
function advanceFlow(state, nowMs2, { paused = false, idleMs = 18e4 } = {}) {
  let count = Math.max(0, Number(state?.count) || 0);
  if (!paused && state?.lastAt && nowMs2 - state.lastAt > idleMs) count = Math.floor(count / 2);
  const prevTier = flowTier(count);
  count += 1;
  const tier = flowTier(count);
  return { count, lastAt: nowMs2, tier, tieredUp: tier > prevTier };
}
var PENTATONIC = [0, 2, 4, 7, 9, 12];
var flowPitchStep = (count) => PENTATONIC[Math.min(PENTATONIC.length - 1, Math.floor(Math.max(0, (Number(count) || 1) - 1) / 2))];
function goalMilestone(done, goal) {
  const d = Math.max(0, Number(done) || 0), g = Math.max(1, Number(goal) || 1);
  if (g >= 4 && d === g - 1) return "lastOne";
  if (g >= 6 && d === Math.ceil(g / 2) && d < g - 1) return "halfway";
  return "";
}
function pickAnswerFx({ goalRecent, stageHit, rescued, ghostCleared = false, tieredUp = false, ease }) {
  const kind = stageHit?.major ? "milestone" : rescued || ghostCleared ? "rescue" : tieredUp ? "flowUp" : ease === 4 ? "easy" : ease === 3 ? "up" : ease === 2 ? "hard" : "down";
  return { sound: goalRecent ? "none" : kind, kind };
}
var ALL_FRAME_CLASSES = [
  "is-frame-leech",
  "is-frame-again",
  "is-frame-veteran",
  "is-frame-ct-correction",
  "is-frame-ct-check",
  "is-frame-ct-contrast"
];
function cardFrameClasses({ again, typeTag, interval, lapses, lateTier, leechThreshold, veteranDays = 90 }) {
  const out = [];
  if (leechThreshold > 0 && Number(lapses) >= leechThreshold) out.push("is-frame-leech");
  else if (again) out.push("is-frame-again");
  else if (interval != null && Number(interval) >= veteranDays || interval == null && Number(lateTier) >= 3) {
    out.push("is-frame-veteran");
  }
  const tag = String(typeTag || "").toLowerCase();
  if (tag === "#ct/correction") out.push("is-frame-ct-correction");
  else if (tag === "#ct/check") out.push("is-frame-ct-check");
  else if (tag === "#ct/contrast") out.push("is-frame-ct-contrast");
  return out;
}
var canBurnCard = ({ revealed, answered, canSuspendCard, cardId, interval, minDays = 180 }) => !!(revealed && !answered && canSuspendCard && cardId && Number(interval) >= minDays);
function planWrapUp(visibleCards, queuedItems, maxNormal = 2) {
  const vis = Array.isArray(visibleCards) ? visibleCards : [], queue = Array.isArray(queuedItems) ? queuedItems : [];
  const keepVis = /* @__PURE__ */ new Set();
  let keptNormal = 0;
  for (const c of vis) {
    if (c.again || c.revealed) {
      keepVis.add(c.id);
      if (!c.again) keptNormal++;
    }
  }
  let budget = Math.max(0, maxNormal - keptNormal);
  for (const c of vis) if (!keepVis.has(c.id) && c.priority && budget > 0) {
    keepVis.add(c.id);
    budget--;
  }
  for (const c of vis) if (!keepVis.has(c.id) && budget > 0) {
    keepVis.add(c.id);
    budget--;
  }
  const dropVisibleIds = new Set(vis.filter((c) => !keepVis.has(c.id)).map((c) => c.id));
  const keepQueueIds = /* @__PURE__ */ new Set();
  for (const q of queue) {
    if (q.again) keepQueueIds.add(q.id);
    else if (budget > 0) {
      keepQueueIds.add(q.id);
      budget--;
    }
  }
  return { dropVisibleIds, keepQueueIds, remainingCount: keepVis.size + keepQueueIds.size };
}
var createSessionRecap = () => ({ answered: 0, ms: 0, rescued: 0, milestones: 0, burned: 0, helped: 0, leeches: 0, tutor: 0, bridges: 0, subjects: {}, oldest: null });
function isOlderReunion(cand, cur) {
  if (!cur) return true;
  const cIvl = cand.prevIvl != null ? Number(cand.prevIvl) : -1, oIvl = cur.prevIvl != null ? Number(cur.prevIvl) : -1;
  if (cIvl !== oIvl) return cIvl > oIvl;
  const cLate = Number(cand.lateTier) || 0, oLate = Number(cur.lateTier) || 0;
  if (cLate !== oLate) return cLate > oLate;
  if (cand.at > 0 && cur.at > 0 && cand.at !== cur.at) return cand.at < cur.at;
  return cand.at > 0 && !cur.at;
}
function recordSessionAnswer(recap, { ms = 0, rescued = false, majorMilestone = false, subject = "", prevIvl = null, at = 0, lateTier = 0, title = "", path = "", line = 0 }) {
  if (!recap) return;
  recap.answered = (recap.answered || 0) + 1;
  recap.ms = (recap.ms || 0) + Math.max(0, Number(ms) || 0);
  if (rescued) recap.rescued = (recap.rescued || 0) + 1;
  if (majorMilestone) recap.milestones = (recap.milestones || 0) + 1;
  if (subject) recap.subjects[subject] = (recap.subjects[subject] || 0) + 1;
  if (path && (prevIvl != null && Number(prevIvl) >= 14 || Number(lateTier) >= 2)) {
    const cand = { prevIvl: prevIvl != null ? Number(prevIvl) : null, at: Number(at) || 0, lateTier: Number(lateTier) || 0, title, path, line };
    if (isOlderReunion(cand, recap.oldest)) recap.oldest = cand;
  }
}
function revertSessionAnswer(recap, { ms = 0, rescued = false, majorMilestone = false, subject = "" } = {}) {
  if (!recap) return;
  recap.answered = Math.max(0, (recap.answered || 0) - 1);
  recap.ms = Math.max(0, (recap.ms || 0) - Math.max(0, Number(ms) || 0));
  if (rescued) recap.rescued = Math.max(0, (recap.rescued || 0) - 1);
  if (majorMilestone) recap.milestones = Math.max(0, (recap.milestones || 0) - 1);
  if (subject && recap.subjects?.[subject] != null) {
    const next = Math.max(0, (Number(recap.subjects[subject]) || 0) - 1);
    if (next > 0) recap.subjects[subject] = next;
    else delete recap.subjects[subject];
  }
}
function recordSessionBurn(recap, delta = 1) {
  if (recap) recap.burned = Math.max(0, (recap.burned || 0) + delta);
}
function recordSessionHelped(recap, delta = 1) {
  if (recap) recap.helped = Math.max(0, (recap.helped || 0) + delta);
}
function recordSessionLeech(recap, delta = 1) {
  if (recap) recap.leeches = Math.max(0, (recap.leeches || 0) + delta);
}
function recordSessionTutor(recap, delta = 1) {
  if (recap) recap.tutor = Math.max(0, (recap.tutor || 0) + delta);
}
function recordSessionBridge(recap, delta = 1) {
  if (recap) recap.bridges = Math.max(0, (recap.bridges || 0) + delta);
}
function formatRecapCopy({ header, stats, highlights = [], oldest = "" }) {
  return [header, stats, highlights.filter(Boolean).join(" · "), oldest].filter(Boolean).join("\n");
}
function computeStreak(dayCounts, goal, todayBiz, { restPass = true, windowDays = 60, passEvery = 5, maxPasses = 2 } = {}) {
  const g = Math.max(1, Number(goal) || 1);
  if (!shiftIsoDay(todayBiz, 0)) return { streak: 0, passes: 0, restDays: /* @__PURE__ */ new Set(), nextPassIn: restPass ? passEvery : 0 };
  const getCount = typeof dayCounts === "function" ? dayCounts : (d) => Number(dayCounts?.[d]) || 0;
  const restDays = /* @__PURE__ */ new Set();
  let streak = 0, passes = 0, metSincePass = 0;
  for (let i = windowDays - 1; i >= 0; i--) {
    const d = shiftIsoDay(todayBiz, -i), count = Math.max(0, Number(getCount(d)) || 0);
    if (count >= g) {
      streak++;
      if (restPass && passes < maxPasses && ++metSincePass >= passEvery) {
        passes++;
        metSincePass = 0;
      }
    } else if (count > 0) {
      streak++;
    } else if (d !== todayBiz) {
      if (streak > 0 && restPass && passes > 0) {
        passes--;
        streak++;
        restDays.add(d);
      } else {
        streak = 0;
        passes = 0;
        metSincePass = 0;
      }
    }
  }
  return { streak, passes, restDays, nextPassIn: restPass && passes < maxPasses ? passEvery - metSincePass : 0 };
}
var emptyDayPlay = () => ({
  rescued: 0,
  milestones: 0,
  burned: 0,
  pruned: 0,
  helped: 0,
  leechIds: [],
  ctxExpanded: 0,
  inboxActed: 0,
  tutorActed: 0,
  bridgesVerified: 0,
  focusAnswered: 0,
  reunionHit: 0,
  subjects: {},
  oldest: null
});
function ensureDayPlay(map, todayBiz, keepDays = 7) {
  const cutoff = shiftIsoDay(todayBiz, -(Math.max(1, keepDays) - 1));
  if (cutoff) {
    for (const k of Object.keys(map)) if (k < cutoff) delete map[k];
  }
  const cur = map[todayBiz], base = emptyDayPlay();
  if (!cur || typeof cur !== "object") return map[todayBiz] = base;
  for (const f of ["rescued", "milestones", "burned", "pruned", "helped", "ctxExpanded", "inboxActed", "tutorActed", "bridgesVerified", "focusAnswered", "reunionHit"]) {
    base[f] = Math.max(0, Number(cur[f]) || 0);
  }
  base.leechIds = Array.isArray(cur.leechIds) ? cur.leechIds.map(String).filter(Boolean) : [];
  if (Array.isArray(cur.subjects)) {
    for (const s of cur.subjects) if (s) base.subjects[s] = (base.subjects[s] || 0) + 1;
  } else if (cur.subjects && typeof cur.subjects === "object") {
    for (const [k, v] of Object.entries(cur.subjects)) {
      const n = Math.max(0, Number(v) || 0);
      if (k && n > 0) base.subjects[k] = n;
    }
  }
  base.oldest = cur.oldest && typeof cur.oldest === "object" && cur.oldest.path ? cur.oldest : null;
  return map[todayBiz] = base;
}
function recordDayAnswer(entry, { rescued = false, majorMilestone = false, focused = false, reunion = false, subject = "", prevIvl = null, at = 0, lateTier = 0, title = "", path = "", line = 0 }) {
  if (!entry) return;
  if (rescued) entry.rescued = (entry.rescued || 0) + 1;
  if (majorMilestone) entry.milestones = (entry.milestones || 0) + 1;
  if (focused) entry.focusAnswered = (entry.focusAnswered || 0) + 1;
  if (reunion) entry.reunionHit = (entry.reunionHit || 0) + 1;
  if (subject) {
    entry.subjects || (entry.subjects = {});
    entry.subjects[subject] = (entry.subjects[subject] || 0) + 1;
  }
  if (path && (prevIvl != null && Number(prevIvl) >= 14 || Number(lateTier) >= 2)) {
    const cand = { prevIvl: prevIvl != null ? Number(prevIvl) : null, at: Number(at) || 0, lateTier: Number(lateTier) || 0, title, path, line };
    if (isOlderReunion(cand, entry.oldest)) entry.oldest = cand;
  }
}
function revertDayAnswer(entry, { rescued = false, majorMilestone = false, focused = false, reunion = false, subject = "" } = {}) {
  if (!entry) return;
  if (rescued) entry.rescued = Math.max(0, (Number(entry.rescued) || 0) - 1);
  if (majorMilestone) entry.milestones = Math.max(0, (Number(entry.milestones) || 0) - 1);
  if (focused) entry.focusAnswered = Math.max(0, (Number(entry.focusAnswered) || 0) - 1);
  if (reunion) entry.reunionHit = Math.max(0, (Number(entry.reunionHit) || 0) - 1);
  if (subject && entry.subjects?.[subject] != null) {
    const next = Math.max(0, (Number(entry.subjects[subject]) || 0) - 1);
    if (next > 0) entry.subjects[subject] = next;
    else delete entry.subjects[subject];
  }
}
function recordDayCount(entry, field, delta = 1) {
  if (!entry || !field) return;
  entry[field] = Math.max(0, (Number(entry[field]) || 0) + delta);
}
function recordDayLeech(entry, id, cap = 100) {
  const k = String(id || "").trim();
  if (!entry || !k) return false;
  entry.leechIds || (entry.leechIds = []);
  if (entry.leechIds.includes(k)) return false;
  entry.leechIds.push(k);
  if (entry.leechIds.length > cap) entry.leechIds = entry.leechIds.slice(-cap);
  return true;
}
function dayPlayToRecap(entry) {
  if (!entry) return null;
  const leeches = entry.leechIds?.length || 0, hasSubj = Object.keys(entry.subjects || {}).length > 0;
  if (!entry.rescued && !entry.milestones && !entry.burned && !entry.helped && !entry.tutorActed && !entry.bridgesVerified && !leeches && !hasSubj && !entry.oldest) return null;
  return {
    answered: 0,
    ms: 0,
    rescued: entry.rescued || 0,
    milestones: entry.milestones || 0,
    burned: entry.burned || 0,
    helped: entry.helped || 0,
    leeches,
    tutor: entry.tutorActed || 0,
    bridges: entry.bridgesVerified || 0,
    subjects: { ...entry.subjects },
    oldest: entry.oldest || null
  };
}
function dailyQuests(todayBiz, dayPlay, caps = {}) {
  const dp = dayPlay || emptyDayPlay();
  const goal = Math.max(1, Number(caps.goal) || 20), goalDone = Math.max(0, Number(caps.goalDone) || 0);
  const eligible = [];
  if (caps.canAnswer !== false) eligible.push({ id: "rescue", target: 1, progress: dp.rescued || 0 });
  if (caps.hasInboxOrTutor) {
    eligible.push({ id: "prune", target: 1, progress: (dp.inboxActed || 0) + (dp.tutorActed || 0) + (dp.pruned || 0) + (dp.burned || 0) + (dp.helped || 0) });
  }
  if (caps.hasAiTutor) {
    eligible.push({ id: "deepen", target: 1, progress: (dp.tutorActed || 0) + (dp.bridgesVerified || 0) });
  }
  if (caps.hasReunion !== false) eligible.push({ id: "reunion", target: 1, progress: dp.reunionHit || 0 });
  if (Number(caps.subjectCount) >= 2) {
    eligible.push({ id: "wander", target: 2, progress: Object.values(dp.subjects || {}).filter((n) => n >= 2).length });
  }
  eligible.push({ id: "focus5", target: Math.min(5, goal), progress: dp.focusAnswered || 0 });
  const rand = rng(`${todayBiz}#quests`), shuffled = [...eligible];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked = shuffled.slice(0, 3);
  if (picked.length < 3) picked.push({ id: "warmup", target: Math.min(5, goal), progress: goalDone });
  const items = picked.map((q) => {
    const progress = Math.min(q.target, Math.max(0, Number(q.progress) || 0));
    return { id: q.id, target: q.target, progress, done: progress >= q.target };
  });
  return { items, done: items.filter((q) => q.done).length, total: items.length };
}
function sortByWalkStyle(items, style, getMeta) {
  const list = Array.isArray(items) ? items : [], norm = normalizeWalkStyle(style);
  if (norm === "standard" || list.length <= 1) return [...list];
  const wrapped = list.map((it, idx) => ({ it, idx, m: getMeta && getMeta(it) || {} }));
  if (norm === "warmup") {
    const easy = wrapped.filter(({ m }) => (Number(m.len) || 0) <= 120 && !m.isLeech && (Number(m.lateTier) || 0) <= 1).sort((a, b) => (Number(a.m.len) || 0) - (Number(b.m.len) || 0) || a.idx - b.idx).slice(0, 3);
    const used = new Set(easy.map((x) => x.idx));
    return [...easy, ...wrapped.filter((x) => !used.has(x.idx))].map((x) => x.it);
  }
  if (norm === "archaeology") {
    wrapped.sort((a, b) => (b.m.isDue ? 1 : 0) - (a.m.isDue ? 1 : 0) || (Number(b.m.lateTier) || 0) - (Number(a.m.lateTier) || 0) || (Number(a.m.at) || 0) - (Number(b.m.at) || 0) || a.idx - b.idx);
    return wrapped.map((x) => x.it);
  }
  const mineScore = (m) => {
    const tag = String(m.typeTag || "").toLowerCase();
    return (m.isLeech ? 4 : 0) + (tag === "#ct/correction" || tag === "#ct/check" ? 2 : 0) + ((Number(m.lateTier) || 0) >= 2 ? Number(m.lateTier) : 0);
  };
  wrapped.sort((a, b) => mineScore(b.m) - mineScore(a.m) || (b.m.isDue ? 1 : 0) - (a.m.isDue ? 1 : 0) || (Number(b.m.lateTier) || 0) - (Number(a.m.lateTier) || 0) || a.idx - b.idx);
  return wrapped.map((x) => x.it);
}
function stepGhostMap(map, cardId, ease, maxDots = 3) {
  if (!map || !cardId) return;
  const e = Number(ease);
  if (e === 1) {
    map.set(cardId, 0);
  } else if (e >= 3) {
    const cur = map.get(cardId);
    if (cur != null) {
      if (cur + 1 >= maxDots) map.delete(cardId);
      else map.set(cardId, cur + 1);
    }
  }
}
function buildGhostMap(revlog, maxDots = 3) {
  const map = /* @__PURE__ */ new Map();
  if (!Array.isArray(revlog)) return map;
  for (let i = 0; i < revlog.length; i++) {
    const row = revlog[i];
    if (row?.[1]) stepGhostMap(map, row[1], row[2], maxDots);
  }
  return map;
}
function computeUpcomingDue(cards, day0Ms, todayBiz, days = 7) {
  const buckets = Array.from({ length: days }, (_, i) => ({ day: shiftIsoDay(todayBiz, i), offset: i, count: 0 }));
  if (!cards || !shiftIsoDay(todayBiz, 0)) return buckets;
  const DAY = 864e5;
  for (const rec of Object.values(cards)) {
    if (!rec || rec.q === -1 || rec.q === 0) continue;
    let off = rec.q === 2 ? Math.round((rec.due - day0Ms) / DAY) : Math.floor((rec.due - day0Ms) / DAY);
    if (!Number.isFinite(off)) continue;
    if (rec.buriedDay === todayBiz && off <= 0) off = 1;
    else if (off < 0) off = 0;
    if (off >= 0 && off < days) buckets[off].count++;
  }
  return buckets;
}
function parseInterludeQuotes(raw, privateRe = null) {
  const src = String(raw || "").split(/\r?\n/);
  let bodyStart = 0;
  if (src[0]?.trim() === "---") {
    const end = src.indexOf("---", 1);
    if (end > 0) bodyStart = end + 1;
  }
  const out = [];
  let lineIdx = 0;
  for (const seg of splitFenceSegments(raw)) {
    if (seg.fenced) {
      lineIdx += seg.lines.length;
      continue;
    }
    for (const line of seg.lines) {
      const cur = lineIdx++;
      if (cur < bodyStart || privateRe && privateRe.test(line) || /!\[[^\]]*\]\(https?:\/\//i.test(line)) continue;
      const tr = line.trim();
      if (!tr || /^#+\s/.test(tr) || /^[-*_]{3,}$/.test(tr) || /^\|?[\s:|-]+\|?$/.test(tr) || /^<!--[\s\S]*-->$/.test(tr)) continue;
      const text = tr.replace(/<!--[\s\S]*?-->/g, "").replace(/^(?:>\s*)+/, "").replace(/^(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, "").replace(/\s+\^[\w-]+$/, "").trim();
      if (text.length >= 4) out.push({ text, line: cur });
    }
  }
  return out;
}
function mapInboxKey(key) {
  if (key === "ArrowDown" || key === "j" || key === "J") return { type: "nav", dir: 1 };
  if (key === "ArrowUp" || key === "k" || key === "K") return { type: "nav", dir: -1 };
  if (key === "Enter" || key === " ") return { type: "promote" };
  if (key === "p" || key === "P") return { type: "promoteNow" };
  if (key === "Backspace" || key === "x" || key === "X") return { type: "dismiss" };
  if (key === "d" || key === "D") return { type: "defer" };
  if (key === "t" || key === "T") return { type: "tutor" };
  if (key === "e" || key === "E") return { type: "edit" };
  return null;
}
function mapTutorKey(key) {
  if (key === "ArrowDown" || key === "j" || key === "J") return { type: "nav", dir: 1 };
  if (key === "ArrowUp" || key === "k" || key === "K") return { type: "nav", dir: -1 };
  if (key === "Enter" || key === " " || key === "t" || key === "T") return { type: "chat" };
  if (key === "Backspace" || key === "x" || key === "X" || key === "d" || key === "D") return { type: "done" };
  return null;
}
function mapGamepadAction(btnIdx, { revealed = false, simpleRating = false } = {}) {
  if (btnIdx === 12 || btnIdx === 4) return { type: "nav", dir: -1 };
  if (btnIdx === 13) return { type: "nav", dir: 1 };
  if (btnIdx === 8) return { type: "back" };
  if (btnIdx === 9) return { type: "focus" };
  if (!revealed) return [0, 1, 2, 3, 5].includes(btnIdx) ? { type: "reveal" } : null;
  if (btnIdx === 5) return { type: "nav", dir: 1 };
  if (btnIdx === 1) return { type: "ease", ease: 1 };
  if (btnIdx === 2) return { type: "ease", ease: simpleRating ? 3 : 2 };
  if (btnIdx === 0) return { type: "ease", ease: 3 };
  if (btnIdx === 3) return { type: "ease", ease: simpleRating ? 3 : 4 };
  return null;
}

// src/core/pool-audit.js
var PILLAR_BASE_HEIGHT = 3.4;
var categories = {
  active_fsrs: "mapActive",
  outline_ready: "mapReady",
  inbox_draft: "mapDraftCat",
  unanchored_knowledge: "mapUnlinked",
  fleeting_pseudo: "mapTodo",
  empty_shell: "mapShell",
  elliptical_stem: "mapShort",
  overgrown_or_dupid: "mapLong",
  anki_legacy: "mapLegacy"
};
function mapFace(it, info, revealed) {
  const md = cardMd(it.text).replace(/<!--\s*nid:.*?-->/gi, "");
  if (revealed) return clozeReveal(md);
  if (it.kind === "cloze") return clozeMask(md, info.targetCloze ?? null);
  const [head, ...rest] = splitLines(md);
  if (info.reverse && rest.length) return cardMd(rest.join("\n"));
  return clozeMask(head, null);
}
function pillarHeight(rec) {
  if (!(rec?.s > 0 && rec.reps > 0)) return PILLAR_BASE_HEIGHT;
  return Math.min(74, 6 + 66 * Math.log2(1 + rec.s) / Math.log2(366));
}
function median(nums) {
  if (!nums.length) return 0;
  const s = nums.slice().sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function aggregateSubRecords(records, now = Date.now(), weights = void 0) {
  const active = (records || []).filter((r) => r?.reps > 0 && r?.s > 0);
  if (!active.length) return null;
  const recallOf = (r) => r.last && r.due <= now && r.s > 0 ? forgettingCurve((now - r.last) / DAY_MS, r.s, weights) : 1;
  if (active.length === 1) return { ...active[0], recall: recallOf(active[0]), subCount: 1 };
  return {
    s: median(active.map((r) => r.s)),
    ivl: median(active.map((r) => r.ivl || r.s)),
    reps: Math.max(...active.map((r) => r.reps || 0)),
    d: Math.max(...active.map((r) => r.d || 0)),
    lapses: active.reduce((acc, r) => acc + (r.lapses || 0), 0),
    q: active.every((r) => r.q === -1) ? -1 : 2,
    last: Math.max(...active.map((r) => r.last || 0)),
    due: Math.min(...active.map((r) => r.due || Infinity)),
    recall: Math.min(...active.map(recallOf)),
    subCount: active.length
  };
}
function tutorFoundationDepth(count) {
  const n = Math.max(0, Number(count) || 0);
  return n ? Math.min(46, 5 + 11 * Math.log2(1 + n)) : 0;
}
function classify(c) {
  if (c.draft) return "inbox_draft";
  if (c.height > PILLAR_BASE_HEIGHT) return "active_fsrs";
  const md = cardMd(c.it.text), stem = splitLines(md)[0];
  const multi = md.includes("\n"), cloze = /==.+?==|\{(?:\{c)?\d+:/.test(md);
  if (c.duplicate || !cloze && plain(md).length > 240) return "overgrown_or_dupid";
  if (c.legacy || /<!--\s*nid:\s*\d+/i.test(md)) return "anki_legacy";
  if (c.links.length && !multi && !cloze && plain(stem.replace(/\[\[.*?\]\]/g, "")).length < 4) return "empty_shell";
  if (multi && !stem.includes("[[") && plain(stem).length < 7 && c.links.length) return "elliptical_stem";
  if (c.links.length) return "outline_ready";
  const task = /\[ \]|\b(?:todo|remember to|need to)\b|待办|记得|明早|明天要|下周一定|一定要|加油|感慨/i.test(md);
  return task && !multi && !cloze && !/[?？]|::/.test(md) ? "fleeting_pseudo" : "unanchored_knowledge";
}
function group(items, key) {
  const groups = /* @__PURE__ */ new Map();
  for (const item of items) {
    const k = key(item);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(item);
  }
  return groups;
}
function treemap(cards, key, box, comparator = null) {
  const groups = [...group(cards, key)].map(([name, members]) => ({
    name,
    cards: members,
    count: members.length,
    area: box.w * box.h * members.length / cards.length
  })).sort(comparator || ((a, b) => b.count - a.count || a.name.localeCompare(b.name)));
  let { x, y, w, h } = box;
  for (let i = 0; i < groups.length; ) {
    const vertical = w >= h, side = Math.min(w, h);
    let area = 0, worst = Infinity, minA = Infinity, maxA = 0, j = i;
    for (; j < groups.length; j++) {
      const a = groups[j].area;
      const next = area + a, width2 = next / side;
      const lo = Math.min(minA, a), hi = Math.max(maxA, a);
      const ratio = Math.max(hi / (width2 * width2), width2 * width2 / lo);
      if (ratio > worst) break;
      worst = ratio;
      area = next;
      minA = lo;
      maxA = hi;
    }
    const width = area / side;
    let offset = 0;
    for (; i < j; i++) {
      const g = groups[i], length = g.area / width;
      Object.assign(g, vertical ? { x, y: y + offset, w: width, h: length } : { x: x + offset, y, w: length, h: width });
      offset += length;
    }
    if (vertical) {
      x += width;
      w -= width;
    } else {
      y += width;
      h -= width;
    }
  }
  return groups;
}
function inset({ x, y, w, h }, gap) {
  const g = Math.min(gap, w / 10, h / 10);
  return { x: x + g, y: y + g, w: w - 2 * g, h: h - 2 * g };
}
function districtSort(subjectOrder = []) {
  const orderMap = new Map(subjectOrder.map((s, i) => [s, i]));
  const otherName = t("mapOther"), looseName = t("mapLoose");
  const rank = (name) => orderMap.has(name) ? [0, orderMap.get(name)] : name === otherName ? [2, 0] : name === looseName ? [3, 0] : [1, 0];
  return (a, b) => {
    const ra = rank(a.name), rb = rank(b.name);
    return ra[0] - rb[0] || ra[1] - rb[1] || a.name.localeCompare(b.name);
  };
}
function applyCardMetrics(c, rawRecords, now = Date.now()) {
  const active = (rawRecords || []).filter((r) => r?.reps > 0 && r?.s > 0);
  c.records = active;
  const rec = aggregateSubRecords(active, now, c.weights);
  c.record = rec;
  c.height = pillarHeight(rec);
  c.burned = Boolean(rec?.q === -1 && (rec.ivl >= BURN_MIN_DAYS || rec.s >= BURN_MIN_DAYS));
  c.shortTerm = c.height > PILLAR_BASE_HEIGHT && !c.burned && ((rec?.s || 0) < 7 || (rec?.reps || 0) <= 2);
  c.stage = c.burned ? 4 : rec?.reps > 0 && rec.s > 0 ? stageOf(rec.ivl || rec.s, rec.q ?? 2).id : 0;
  c.recall = rec ? rec.recall : 1;
  c.solid = c.recall < 0.9 ? c.height * c.recall : c.height;
  c.braced = rec?.lapses >= 1 || rec?.d >= 7.1;
  c.category = classify(c);
  return c;
}
function recomputeMapStats(map) {
  if (!map) return map;
  const alphaTopics = /* @__PURE__ */ new Set();
  let active = 0, legacyCount = 0, draftCount = 0, helpedTotal = 0, tutoredCount = 0;
  for (const c of map.cards) {
    if (c.draft) {
      draftCount++;
      continue;
    }
    if (c.height > PILLAR_BASE_HEIGHT) active++;
    if (c.category === "anki_legacy") legacyCount++;
    if (c.helped > 0) {
      helpedTotal += c.helped;
      for (const k of c.links) alphaTopics.add(k);
    }
    if (c.tutorCount > 0) tutoredCount++;
  }
  for (const c of map.cards) if (c.draft) c.alphaBoost = c.links.some((k) => alphaTopics.has(k));
  Object.assign(map, { active, legacyCount, draftCount, helpedTotal, tutoredCount });
  for (const d of map.districts || []) {
    d.active = 0;
    d.mature = 0;
    d.helped = 0;
    d.helpedHits = 0;
    d.tutored = 0;
    d.drafts = 0;
    d.landmark = null;
    for (const c of d.cards) {
      c.districtObj = d;
      if (c.draft) {
        d.drafts++;
        continue;
      }
      if (c.height > PILLAR_BASE_HEIGHT) {
        d.active++;
        if (!d.landmark || c.height > d.landmark.height || c.height === d.landmark.height && (c.record?.s || 0) > (d.landmark.record?.s || 0)) {
          d.landmark = c;
        }
      }
      if (c.stage >= 2) d.mature++;
      if (c.helped > 0) {
        d.helped++;
        d.helpedHits += c.helped;
      }
      if (c.tutorCount > 0) d.tutored++;
    }
    for (const court of d.courts || []) {
      let alphaHits = 0, courtActive = 0;
      for (const c of court.cards) {
        c.courtObj = court;
        alphaHits += c.helped || 0;
        if (!c.draft && (c.height > PILLAR_BASE_HEIGHT || c.tutorCount > 0)) courtActive++;
      }
      court.alphaHits = alphaHits;
      court.active = courtActive;
    }
  }
  return map;
}
function layout(cards, subjectOrder = []) {
  const w = Math.min(700, Math.max(160, Math.sqrt(cards.length * 1.45) * 32)), h = w / 1.45;
  const districts = treemap(cards, (c) => c.district, { x: -w / 2, y: -h / 2, w, h }, districtSort(subjectOrder));
  for (const d of districts) {
    d.courts = treemap(d.cards, (c) => c.court, inset(d, 4));
    for (const court of d.courts) {
      const r = inset(court, 1.7), n = court.count;
      const cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * r.w / r.h))));
      const rows = Math.ceil(n / cols), dx = r.w / cols, dy = r.h / rows;
      court.cards.forEach((c, i) => {
        c.x = r.x + (i % cols + 0.5) * dx;
        c.y = r.y + (Math.floor(i / cols) + 0.5) * dy;
        c.size = Math.min(dx, dy, 30) * 0.76;
      });
    }
  }
  return { w, h, districts };
}
function appendLinkToSubjectRules(subjectsText, subjectName, linkName) {
  const cleanLink = String(linkName || "").trim(), target = String(subjectName || "").trim();
  if (!cleanLink || !target) return { text: String(subjectsText || ""), changed: false };
  const eol = detectEol(subjectsText);
  const lines = splitLines(subjectsText);
  let changed = false;
  const out = lines.map((line) => {
    const m = line.match(/^(\s*)([^：:]+)([：:])(.*)$/);
    if (!m || m[2].trim() !== target) return line;
    const [linksPart = "", foldersPart] = m[4].split("|");
    const existing = linksPart.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    if (existing.some((s) => s.toLowerCase() === cleanLink.toLowerCase())) return line;
    existing.push(cleanLink);
    changed = true;
    const left = existing.join(", ");
    return `${m[1]}${m[2]}${m[3]} ${foldersPart != null ? `${left} | ${foldersPart.trim()}` : left}`;
  });
  return { text: out.join(eol), changed };
}
function generateUniqueBlockId(existingIds, rand = Math.random) {
  const used = existingIds instanceof Set ? existingIds : new Set([...existingIds || []].map((s) => String(s).toLowerCase()));
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  for (let attempt = 0; attempt < 1e3; attempt++) {
    let s = "q-";
    for (let i = 0; i < 4; i++) s += chars[Math.floor(rand() * chars.length)];
    if (!used.has(s)) {
      used.add(s);
      return s;
    }
  }
  return "q-" + Date.now().toString(36).slice(-4);
}
function auditPool(entries, boosts = [], now = Date.now(), subjectOrder = []) {
  const links = /* @__PURE__ */ new Map(), names = /* @__PURE__ */ new Map(), linkIndex = /* @__PURE__ */ new Map();
  const cards = entries.map((entry) => {
    const { it, blockId } = entry;
    const id = blockId || (it.text.includes("^") ? splitLines(it.text).map(extractBlockId).find(Boolean) : null);
    if (it.text.includes("[[")) {
      for (const name of extractWikiLinks(it.text, { basename: true })) names.set(name.toLowerCase(), name);
    }
    const keys = [...new Set((it.links || []).filter(Boolean).map((l) => l.toLowerCase()))];
    for (const k of keys) links.set(k, (links.get(k) || 0) + 1);
    return { ...entry, uid: itemUid(it), noteKey: entry.noteKey || "", id: id?.toLowerCase(), links: keys };
  });
  const duplicates = [...group(cards.filter((c) => !c.draft && c.id), (c) => c.id).values()].filter((g) => g.length > 1);
  for (const g of duplicates) for (const c of g) c.duplicate = g.length;
  let missing = 0, uncategorized = 0;
  for (const c of cards) {
    for (const k of c.links) {
      if (!linkIndex.has(k)) linkIndex.set(k, []);
      linkIndex.get(k).push(c);
    }
    const { it, journal, subject } = c;
    const path = it.file.path.replace(/\.md$/i, "").split("/");
    const key = c.links.reduce((a, b) => (links.get(a) || 0) >= links.get(b) ? a : b, "");
    const topic = names.get(key) || key;
    c.district = subject || (journal ? key ? t("mapOther") : t("mapLoose") : path[0]);
    c.court = topic || (journal ? t("mapLoose") : path.at(-1));
    if (c.draft) {
      c.height = 11;
      c.solid = 0;
      c.burned = false;
      c.shortTerm = false;
      c.stage = 0;
      c.recall = 1;
      c.helped = 0;
      c.braced = false;
      c.tutorCount = 0;
      c.depth = 0;
      c.category = "inbox_draft";
      continue;
    }
    applyCardMetrics(c, c.records?.length ? c.records : c.record ? [c.record] : [], now);
    c.helped = Math.max(0, Number(c.helped) || 0);
    c.tutorCount = Math.max(0, Number(c.tutorCount) || 0);
    c.depth = tutorFoundationDepth(c.tutorCount);
    if (!key) missing++;
    else if (!subject) uncategorized++;
  }
  const empty = /* @__PURE__ */ new Map();
  for (const name of boosts) {
    const k = name.toLowerCase();
    if (!links.has(k) && !empty.has(k)) empty.set(k, name);
  }
  const map = { cards, missing, uncategorized, empty: [...empty.values()], duplicates, linkIndex, linkNames: names, ...layout(cards, subjectOrder) };
  return recomputeMapStats(map);
}

// src/core/pool-topology.js
var CT_LADDER_RANK = Object.freeze({
  "#ct/term": 0,
  "": 1,
  "#ct/contrast": 2,
  "#ct/correction": 3,
  "#ct/check": 4
});
function annotateMapTopology(map) {
  if (!map?.cards) return map;
  const linkIndex = map.linkIndex || /* @__PURE__ */ new Map();
  const megaLinkLimit = Math.max(35, Math.round(map.cards.length * 0.025));
  let shallowCount = 0, deepSeedCount = 0, hubCount = 0;
  for (const c of map.cards) {
    if (c.draft) {
      c.topology = { shallowTower: 0, deepSeed: false, isHub: false, hubDistricts: 0, crossNeighbors: 0, bridgeUids: [] };
      continue;
    }
    const s = Number(c.record?.s) || 0;
    const tutorCount = Number(c.tutorCount) || 0;
    const helped = Number(c.helped) || 0;
    const shallowTower = !c.burned && s >= 30 && tutorCount === 0 && helped === 0 ? s >= 60 ? 2 : 1 : 0;
    const deepSeed = !c.burned && tutorCount >= 2 && (Boolean(c.shortTerm) || s < 14);
    const neighbors = /* @__PURE__ */ new Map();
    const crossLinks = /* @__PURE__ */ new Set();
    for (const k of c.links || []) {
      const group2 = linkIndex.get(k) || [];
      if (group2.length > megaLinkLimit) continue;
      for (const n of group2) {
        if (n === c || n.draft) continue;
        if (n.district && n.district !== c.district) crossLinks.add(k);
        if (!neighbors.has(n.uid)) neighbors.set(n.uid, n);
      }
    }
    const hubDistricts = new Set(c.district ? [c.district] : []);
    let crossNeighbors = 0;
    const bridges = [];
    for (const n of neighbors.values()) {
      const crossDistrict = n.district && n.district !== c.district;
      if (crossDistrict) {
        hubDistricts.add(n.district);
        crossNeighbors++;
        bridges.push(n);
      } else if (n.court !== c.court) {
        bridges.push(n);
      }
    }
    bridges.sort((a, b) => (b.district !== c.district ? 1 : 0) - (a.district !== c.district ? 1 : 0) || (b.record?.s || 0) - (a.record?.s || 0) || String(a.uid).localeCompare(String(b.uid)));
    const bridgeUids = bridges.slice(0, 12).map((n) => n.uid);
    const isHub = !c.it?.lang && c.category !== "empty_shell" && c.category !== "fleeting_pseudo" && hubDistricts.size >= 3 && crossNeighbors >= 2 && crossLinks.size >= 2;
    if (shallowTower > 0) shallowCount++;
    if (deepSeed) deepSeedCount++;
    if (isHub) hubCount++;
    c.topology = { shallowTower, deepSeed, isHub, hubDistricts: hubDistricts.size, crossNeighbors, bridgeUids };
  }
  map.shallowCount = shallowCount;
  map.deepSeedCount = deepSeedCount;
  map.hubCount = hubCount;
  return map;
}
function updateCardTopology(map, c) {
  if (!map || !c) return map;
  if (!c.topology) return annotateMapTopology(map);
  if (c.draft) return map;
  const s = Number(c.record?.s) || 0;
  const tutorCount = Number(c.tutorCount) || 0;
  const helped = Number(c.helped) || 0;
  const nextShallow = !c.burned && s >= 30 && tutorCount === 0 && helped === 0 ? s >= 60 ? 2 : 1 : 0;
  const nextDeep = !c.burned && tutorCount >= 2 && (Boolean(c.shortTerm) || s < 14);
  const prevShallow = c.topology.shallowTower || 0;
  const prevDeep = !!c.topology.deepSeed;
  if (prevShallow > 0 !== nextShallow > 0) {
    map.shallowCount = Math.max(0, (map.shallowCount || 0) + (nextShallow > 0 ? 1 : -1));
  }
  if (prevDeep !== nextDeep) {
    map.deepSeedCount = Math.max(0, (map.deepSeedCount || 0) + (nextDeep ? 1 : -1));
  }
  c.topology.shallowTower = nextShallow;
  c.topology.deepSeed = nextDeep;
  return map;
}
function sortSpatialGroup(wrapped, subjectOrder) {
  if (wrapped.length <= 1) return wrapped;
  const orderMap = new Map((subjectOrder || []).map((s, i) => [s, i]));
  const otherName = t("other");
  const subjRank = (name) => {
    if (!name || name === otherName) return [2, 0, ""];
    if (orderMap.has(name)) return [0, orderMap.get(name), name];
    return [1, 0, name];
  };
  const bySubj = /* @__PURE__ */ new Map();
  for (const w of wrapped) {
    const key = w.meta.subject || "";
    if (!bySubj.has(key)) bySubj.set(key, []);
    bySubj.get(key).push(w);
  }
  const subjKeys = [...bySubj.keys()].sort((a, b) => {
    const ra = subjRank(a), rb = subjRank(b);
    return ra[0] - rb[0] || ra[1] - rb[1] || ra[2].localeCompare(rb[2]);
  });
  const out = [];
  for (const sk of subjKeys) {
    const group2 = bySubj.get(sk);
    const byCourt = /* @__PURE__ */ new Map();
    for (const w of group2) {
      const court = w.meta.court || w.it.links?.[0] || w.it.file?.basename || "";
      if (!byCourt.has(court)) byCourt.set(court, { name: court, items: [], links: /* @__PURE__ */ new Set() });
      const c = byCourt.get(court);
      c.items.push(w);
      for (const l of w.it.links || []) c.links.add(String(l).toLowerCase());
    }
    const courts = [...byCourt.values()].sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name));
    const byLink = /* @__PURE__ */ new Map();
    for (let i = 0; i < courts.length; i++) {
      for (const lk of courts[i].links) {
        let list = byLink.get(lk);
        if (!list) byLink.set(lk, list = []);
        list.push(i);
      }
    }
    const orderedCourts = [];
    const used = new Uint8Array(courts.length);
    let firstUnused = 0;
    while (orderedCourts.length < courts.length) {
      const prev = orderedCourts.at(-1);
      while (firstUnused < courts.length && used[firstUnused]) firstUnused++;
      let bestIdx = firstUnused, bestOverlap = 0;
      if (prev?.links.size) {
        const counts = /* @__PURE__ */ new Map();
        for (const lk of prev.links) {
          const list = byLink.get(lk);
          if (!list) continue;
          for (let j = 0; j < list.length; j++) {
            const idx = list[j];
            if (!used[idx]) counts.set(idx, (counts.get(idx) || 0) + 1);
          }
        }
        for (const [idx, ov] of counts) {
          if (ov > bestOverlap || ov === bestOverlap && idx < bestIdx) {
            bestOverlap = ov;
            bestIdx = idx;
          }
        }
      }
      used[bestIdx] = 1;
      orderedCourts.push(courts[bestIdx]);
    }
    for (const c of orderedCourts) {
      c.items.sort((a, b) => {
        const ra = CT_LADDER_RANK[String(a.meta.typeTag || "").toLowerCase()] ?? 1;
        const rb = CT_LADDER_RANK[String(b.meta.typeTag || "").toLowerCase()] ?? 1;
        return ra - rb || a.idx - b.idx;
      });
      out.push(...c.items);
    }
  }
  return out;
}
function buildSpatialWalkOrder(items, getMeta, subjectOrder = []) {
  const list = Array.isArray(items) ? items : [];
  if (list.length <= 1) return [...list];
  const wrapped = list.map((it, idx) => ({ it, idx, meta: getMeta && getMeta(it) || {} }));
  const due = wrapped.filter((w) => w.meta.isDue);
  const rest = wrapped.filter((w) => !w.meta.isDue);
  return [...sortSpatialGroup(due, subjectOrder), ...sortSpatialGroup(rest, subjectOrder)].map((w) => w.it);
}
var RULE_MATCHER_CACHE = /* @__PURE__ */ new WeakMap();
function getRuleMatchers(subjectRules) {
  let matchers = RULE_MATCHER_CACHE.get(subjectRules);
  if (matchers) return matchers;
  matchers = subjectRules.map((r) => {
    const terms = [], seen = /* @__PURE__ */ new Set();
    for (const rawKw of [r.name, ...r.links || []]) {
      const kw = String(rawKw || "").trim().toLowerCase();
      if (kw.length < 2 || seen.has(kw)) continue;
      seen.add(kw);
      const re = /^[a-z0-9 ._+-]+$/i.test(kw) ? new RegExp(`(?:^|[^a-z0-9])${escapeRe(kw)}(?:$|[^a-z0-9])`, "i") : null;
      terms.push({ kw, re });
    }
    return { name: r.name, terms };
  });
  RULE_MATCHER_CACHE.set(subjectRules, matchers);
  return matchers;
}
function matchSubjectRuleText(text, subjectRules = []) {
  if (!text || !subjectRules?.length) return "";
  const lower = String(text).toLowerCase();
  for (const r of getRuleMatchers(subjectRules)) {
    for (const { kw, re } of r.terms) {
      if (re ? re.test(lower) : lower.includes(kw)) return r.name;
    }
  }
  return "";
}
function buildExactPlacement(mode, exact, linkIndex, extra) {
  const courtCount = (exact.courtObj?.cards || []).filter((x) => !x.draft).length;
  const crossDistrict = /* @__PURE__ */ new Set(), otherNeighbor = /* @__PURE__ */ new Set();
  for (const k of exact.links || []) {
    for (const n of linkIndex.get(k) || []) {
      if (n === exact || n.draft) continue;
      if (n.district !== exact.district) crossDistrict.add(n.uid);
      else if (n.court !== exact.court) otherNeighbor.add(n.uid);
    }
  }
  return {
    mode,
    card: exact,
    district: exact.district,
    court: exact.court,
    x: exact.x,
    y: exact.y,
    size: exact.size,
    height: exact.height,
    links: exact.links || [],
    courtCount,
    bridgeCount: crossDistrict.size || otherNeighbor.size,
    ...extra
  };
}
function resolveDraftPlacement(preview, map, subjectRules = []) {
  if (!preview || !map) return null;
  const linkIndex = map.linkIndex || /* @__PURE__ */ new Map();
  if (preview.uid) {
    const exact = map.byUid?.get(preview.uid) || map.cards.find((c) => c.uid === preview.uid);
    if (exact) {
      const courtCount2 = (exact.courtObj?.cards || []).filter((x2) => !x2.draft).length;
      return buildExactPlacement("draft", exact, linkIndex, { denseWarning: courtCount2 >= 6 && (exact.courtObj?.alphaHits ?? 0) === 0 });
    }
  }
  if (preview.existingCardRef) {
    const m = /^(.+?)#L(\d+)$/i.exec(String(preview.existingCardRef).trim());
    const lapseUid = m ? `${m[1]}#${Math.max(0, Number(m[2]) - 1)}` : "";
    const exact = lapseUid ? map.byUid?.get(lapseUid) || map.cards?.find((c) => c.uid === lapseUid) || null : null;
    if (exact) return buildExactPlacement("lapse", exact, linkIndex, { stabilityDays: Math.round(exact.record?.s || 0), denseWarning: false });
  }
  const links = [...new Set((preview.links || []).map((l) => String(l || "").trim().toLowerCase()).filter(Boolean))];
  const matchedRuleName = (subjectRules || []).find((r) => links.some((l) => r.links?.has(l)) || (preview.projects || []).some((p) => {
    const pl = String(p || "").trim().toLowerCase();
    return pl && (r.name.toLowerCase() === pl || r.links?.has(pl));
  }))?.name || matchSubjectRuleText(preview.text, subjectRules);
  const districtName = matchedRuleName || (links.length ? t("mapOther") : t("mapLoose"));
  const primaryKey = links.reduce((best, k) => !best || (linkIndex.get(k)?.length || 0) > (linkIndex.get(best)?.length || 0) ? k : best, "");
  const districtObj = (map.districts || []).find((d) => d.name === districtName) || (map.districts || []).find((d) => d.name === t("mapLoose")) || map.districts?.[0];
  const courtObj = primaryKey ? (districtObj?.courts || []).find((r) => r.name.toLowerCase() === primaryKey || r.cards?.some((c) => c.links?.includes(primaryKey))) : null;
  const targetBox = courtObj || districtObj;
  if (!targetBox) return null;
  const hashSeed = links.join(",") || String(preview.key || preview.text || "");
  let h = 2166136261;
  for (let i = 0; i < hashSeed.length; i++) {
    h ^= hashSeed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rx = (h >>> 0) % 100 / 100 - 0.5;
  const ry = (h >>> 8 & 255) / 255 - 0.5;
  const x = targetBox.x + targetBox.w * (0.5 + rx * 0.45);
  const y = targetBox.y + targetBox.h * (0.5 + ry * 0.45);
  const size = Math.max(4, Math.min(12, Math.min(targetBox.w, targetBox.h) * 0.25));
  const bridgeTargets = [];
  const seen = /* @__PURE__ */ new Set();
  for (const k of links) {
    for (const n of linkIndex.get(k) || []) {
      if (n.draft || seen.has(n.uid) || n.district === districtName) continue;
      seen.add(n.uid);
      bridgeTargets.push(n);
    }
  }
  const courtCount = courtObj ? courtObj.count ?? 0 : (districtObj.cards || []).filter((x2) => !x2.draft).length;
  const alphaHits = courtObj?.alphaHits ?? 0;
  return {
    mode: "ghost",
    card: null,
    district: districtName,
    court: courtObj?.name || primaryKey || (matchedRuleName ? "" : t("mapLoose")),
    x,
    y,
    size,
    height: 11,
    links,
    bridgeTargets: bridgeTargets.slice(0, 12),
    courtCount,
    bridgeCount: bridgeTargets.length,
    denseWarning: Boolean(courtObj && courtCount >= 6 && alphaHits === 0)
  };
}
function canonicalBridgeId(k1, k2) {
  const a = String(k1 || "").trim(), b = String(k2 || "").trim();
  if (!a || !b || a === b) return "";
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}
function detectCrystallizeCourts(map, maxSuggestions = 3) {
  if (!map?.districts) return [];
  const looseName = t("mapLoose");
  const out = [];
  for (const d of map.districts) {
    for (const court of d.courts || []) {
      court.crystallizeSuggest = null;
      if (court.name === looseName) continue;
      const live = (court.cards || []).filter((c) => !c.draft && !c.burned && !c.it?.lang);
      if (live.length < 3) continue;
      const checks = live.filter((c) => String(c.it?.typeTag || "").toLowerCase() === "#ct/check");
      const lowTier = live.filter((c) => {
        const tag = String(c.it?.typeTag || "").toLowerCase();
        return !tag || tag === "#ct/term";
      });
      const lowActive = lowTier.filter((c) => (c.record?.reps || 0) >= 1 || c.legacy);
      const corrections = live.filter((c) => String(c.it?.typeTag || "").toLowerCase() === "#ct/correction" || c.braced);
      const condA = (lowTier.length >= 4 && lowActive.length >= 2 || lowTier.length >= 8) && checks.length === 0;
      const condB = corrections.length >= 3;
      if (!condA && !condB) continue;
      const picked = (condB ? corrections : lowTier).slice().sort((a, b) => (b.record?.lapses || 0) - (a.record?.lapses || 0) || (b.record?.reps || 0) - (a.record?.reps || 0) || (b.it?.at || 0) - (a.it?.at || 0)).slice(0, 5);
      const lapses = picked.reduce((sum, c) => sum + (c.record?.lapses || 0), 0);
      const otherBonus = d.name !== t("mapOther") ? 50 : 0;
      out.push({
        court,
        sug: {
          district: d.name,
          court: court.name,
          reason: condB ? "correction" : "fragments",
          count: picked.length,
          score: otherBonus + (condB ? corrections.length : lowTier.length) * 2 + picked.length * 5 + lapses * 3,
          cards: picked
        }
      });
    }
  }
  out.sort((a, b) => b.sug.score - a.sug.score || a.sug.court.localeCompare(b.sug.court));
  const top = out.slice(0, maxSuggestions);
  for (const { court, sug } of top) court.crystallizeSuggest = sug;
  return top.map((x) => x.sug);
}
function pickRedTeamBundle(target, map, maxCards = 3) {
  if (!target || target.draft || !map?.cards) return [];
  const linkIndex = map.linkIndex || /* @__PURE__ */ new Map();
  const megaLinkLimit = Math.max(35, Math.round(map.cards.length * 0.025));
  const candidates = /* @__PURE__ */ new Map();
  for (const k of target.links || []) {
    const group2 = linkIndex.get(k) || [];
    if (group2.length > megaLinkLimit) continue;
    for (const n of group2) {
      if (n !== target && !n.draft && n.category !== "empty_shell" && n.category !== "fleeting_pseudo") {
        candidates.set(n.uid, n);
      }
    }
  }
  for (const n of target.courtObj?.cards || []) {
    if (n !== target && !n.draft && n.category !== "empty_shell" && n.category !== "fleeting_pseudo") {
      candidates.set(n.uid, n);
    }
  }
  const score = (c) => {
    const tag = String(c.it?.typeTag || "").toLowerCase();
    const cross = c.district !== target.district ? 30 : 0;
    const mature = (c.stage || 0) >= 2 ? 25 : 0;
    const typeScore = tag === "#ct/check" ? 40 : tag === "#ct/correction" ? 34 : tag === "#ct/contrast" ? 22 : 5;
    const shallow = (c.topology?.shallowTower || 0) * 15;
    return cross + mature + typeScore + shallow + Math.min(20, Math.round(c.record?.s || 0) / 5);
  };
  const scored = [...candidates.values()].map((c) => [c, score(c)]);
  scored.sort((a, b) => b[1] - a[1] || String(a[0].uid).localeCompare(String(b[0].uid)));
  const picked = [target, ...scored.slice(0, Math.max(1, maxCards - 1)).map((x) => x[0])];
  return picked.length >= 2 ? picked : [];
}
function activeSpotlights(spotlightsObj, todayIso, ttlDays = 7) {
  const out = /* @__PURE__ */ new Set();
  if (!spotlightsObj || typeof spotlightsObj !== "object") return out;
  const minDay = todayIso ? shiftIsoDay(todayIso, -(ttlDays - 1)) : "";
  for (const [topic, day] of Object.entries(spotlightsObj)) {
    const clean = String(topic || "").trim().toLowerCase();
    if (!clean || !day) continue;
    if (!minDay || String(day) >= minDay) out.add(clean);
  }
  return out;
}
var normTopoTopic = (s) => String(s || "").trim().split("/").pop().toLowerCase();
function buildMapTopologyProfile(map, {
  boostLinks = [],
  tutorTopics = [],
  spotlights = {},
  aiDebtTopics = [],
  todayIso = ""
} = {}) {
  const spotlightTopics = activeSpotlights(spotlights, todayIso, 7);
  const frontierTopics = /* @__PURE__ */ new Set();
  const debtTopics = new Set((aiDebtTopics || []).map(normTopoTopic).filter((x) => x.length >= 2));
  const saturatedTopics = /* @__PURE__ */ new Set();
  const shallowTopics = /* @__PURE__ */ new Set();
  const existingLinks = /* @__PURE__ */ new Set();
  for (const c of map?.cards || []) {
    if (c.draft) continue;
    for (const k of c.links || []) existingLinks.add(normTopoTopic(k));
    if (c.topology?.shallowTower > 0) {
      for (const k of c.links || []) shallowTopics.add(normTopoTopic(k));
    }
  }
  for (const b of boostLinks || []) {
    const k = normTopoTopic(b);
    if (k.length >= 2 && (!existingLinks.has(k) || map?.empty?.some((e) => normTopoTopic(e) === k))) frontierTopics.add(k);
  }
  for (const tt of tutorTopics || []) {
    const k = normTopoTopic(tt);
    if (k.length >= 2) frontierTopics.add(k);
  }
  for (const d of map?.districts || []) {
    for (const court of d.courts || []) {
      const live = (court.cards || []).filter((c) => !c.draft);
      const mature = live.filter((c) => (c.stage || 0) >= 2).length;
      if (live.length >= 6 && mature >= 3 && (court.alphaHits || 0) === 0 && !court.crystallizeSuggest) {
        const k = normTopoTopic(court.name);
        if (k.length >= 2) saturatedTopics.add(k);
      }
    }
  }
  return { spotlightTopics, frontierTopics, debtTopics, saturatedTopics, shallowTopics };
}
function scoreTopologySignal(cand, profile) {
  if (!cand || !profile) return { bonus: 0, reason: "" };
  const probes = /* @__PURE__ */ new Set();
  for (const p of cand.projects || []) {
    const k = normTopoTopic(p);
    if (k.length >= 2) probes.add(k);
  }
  for (const l of extractWikiLinks(cand.text || "")) {
    const k = normTopoTopic(l);
    if (k.length >= 2) probes.add(k);
  }
  const qk = normTopoTopic(cand.query);
  if (qk.length >= 2) probes.add(qk);
  for (const k of probes) if (profile.spotlightTopics?.has(k)) return { bonus: 16, reason: "spotlight" };
  for (const k of probes) if (profile.debtTopics?.has(k)) return { bonus: 10, reason: "debt" };
  for (const k of probes) if (profile.frontierTopics?.has(k)) return { bonus: 10, reason: "frontier" };
  if (cand.tier !== "P0" && !cand.isBtw && !(cand.alphaHits > 0)) {
    for (const k of probes) if (profile.saturatedTopics?.has(k)) return { bonus: -6, reason: "saturated" };
  }
  return { bonus: 0, reason: "" };
}
function classifyBoundaryZones(map, aiBoundary = null) {
  if (!map?.districts) return map;
  const byDistrict = aiBoundary?.byDistrict || /* @__PURE__ */ new Map();
  const cliffDistricts = [];
  const debtTopics = /* @__PURE__ */ new Set();
  for (const d of map.districts) {
    const stats = byDistrict.get(d.name) || { ai: 0, dream: 0 };
    let watchtowers = 0, strongWatchtowers = 0, solidWatchtowers = 0;
    for (const c of d.cards || []) {
      if (c.draft || c.height <= PILLAR_BASE_HEIGHT) continue;
      if (String(c.it?.typeTag || "").toLowerCase() === "#ct/check") {
        watchtowers++;
        if ((c.stage || 0) >= 2 || (c.tutorCount || 0) >= 1) strongWatchtowers++;
        if (!c.shortTerm) solidWatchtowers++;
      }
    }
    d.watchtowers = watchtowers;
    d.strongWatchtowers = strongWatchtowers;
    d.aiDensity = stats.ai || 0;
    d.dreamCount = stats.dream || 0;
    if (d.aiDensity >= 5 && (watchtowers === 0 || strongWatchtowers === 0 && solidWatchtowers === 0)) {
      d.boundaryZone = "cliff";
      cliffDistricts.push(d);
      const dn = normTopoTopic(d.name);
      if (dn.length >= 2) debtTopics.add(dn);
      for (const court of d.courts || []) {
        const cn = normTopoTopic(court.name);
        if (cn.length >= 2) debtTopics.add(cn);
      }
    } else if (d.aiDensity >= 5 && watchtowers >= 2 && strongWatchtowers >= 1) {
      d.boundaryZone = "watchtower";
    } else if ((d.active || 0) >= 3 && ((d.helpedHits || 0) > 0 || (d.tutored || 0) >= 2)) {
      d.boundaryZone = "sovereign";
    } else {
      d.boundaryZone = "neutral";
    }
  }
  map.aiTotal = Number(aiBoundary?.totalAi) || 0;
  map.cliffDistricts = cliffDistricts;
  map.aiDebtTopics = [...debtTopics];
  return map;
}
function detectSilentMastery(map, activeTopicHits = null, lapseTopics = /* @__PURE__ */ new Set()) {
  if (!map?.cards || !activeTopicHits?.size) return 0;
  let count = 0;
  for (const c of map.cards) {
    if (!c.topology) continue;
    c.topology.silentMastery = false;
    if (c.draft || c.burned) continue;
    if ((c.record?.lapses || 0) < 2 || (c.stage || 0) < 3) continue;
    const hit = (c.links || []).some((k) => (activeTopicHits.get(k) || 0) >= 5 && !lapseTopics.has(k));
    if (hit) {
      c.topology.silentMastery = true;
      count++;
    }
  }
  map.silentMasteryCount = count;
  return count;
}

// src/core/delta-rules.js
var SECRET_PATTERNS = [
  /(Bearer\s+)[A-Za-z0-9._~+/-]{8,}=*/gi,
  /\bsk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{12,}\b/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /((?:ANTHROPIC|OPENAI|DEEPSEEK|DASHSCOPE|OPENROUTER|GEMINI)_(?:API_KEY|AUTH_TOKEN)\s*[:=]\s*["']?)[^\s"'`]+/gi,
  /((?:password|passwd|secret|token|api_?key)\s*[:=]\s*["']?)[A-Za-z0-9._~+/=-]{16,}/gi
];
function redactText(text, maxLen = 800) {
  let out = String(text ?? "");
  for (const re of SECRET_PATTERNS) out = out.replace(re, (m, p) => p ? `${p}[REDACTED]` : "[REDACTED]");
  out = out.trim();
  return out.length > maxLen ? `${out.slice(0, maxLen - 3)}...` : out;
}
function deltaKey(seed) {
  const s = String(seed || "");
  const h32 = (init) => {
    let h = init;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  };
  return (h32(2166136261) + h32(2654435761)).slice(0, 12);
}
var BELIEF_UPDATE_RE = /(?:原来是|原来如此|原来不是|我还以为|我原以为|原以为|误以为|搞反了|弄反了|记反了|记混了|踩(?:了个?)?坑|差点(?:被|以为|掉)|不是.{1,16}而是|才发现(?:原来)?|\bturns?\s+out\b|\bused\s+to\s+think\b|\bi\s+was\s+wrong\b|\bgotcha\b|\btil\s*[:： ])/i;
var TASTE_CHECK_RE = /(?:不要用.{1,20}(?:要用|改用|换成)|以后(?:一律|都要|不要用|别用|记住)|切记|千万(?:别|不要)|验收红线|必须先.{1,16}再|优先用.{1,16}而不是|\binstead\s+of\b|\bnever\s+use\b|\balways\s+(?:check|verify)\b|\brule\s+of\s+thumb\b)/i;
var STOP_WORDS = /* @__PURE__ */ new Set(["the", "and", "for", "with", "that", "this", "what", "why", "how", "does", "are", "was", "from", "into", "is", "it", "to", "of", "in", "on", "or", "an", "as", "by", "be"]);
var GENERIC_CJK_QUERY = /* @__PURE__ */ new Set(["什么", "为什么", "怎么", "如何", "区别", "原理", "问题", "方法", "东西", "意思", "概念", "作用", "原因", "情况", "功能"]);
var REGEX_LIT_RE = /^\/(.+)\/([a-z]*)$/;
var TAG_PREFIX_RE = /^(#ct\/[a-z0-9-]+)\s*[:：]\s*(.+)$/i;
var SAFE_FLAGS = /* @__PURE__ */ new Set(["i", "u"]);
var PASTE_USER_RE = /^\s*(?:[-*+]|\d+[.)])?\s*(?:user|me|you|human|q|用户|我|提问)\s*[:：]\s*(.*)$/i;
var PASTE_ASST_RE = /^\s*(?:[-*+]|\d+[.)])?\s*(?:assistant|ai|claude|chatgpt|gpt|gemini|bot|a|助手|回答|答)\s*[:：]\s*(.*)$/i;
function tokenize(text) {
  const out = /* @__PURE__ */ new Set(), s = String(text || "").toLowerCase();
  for (const m of s.matchAll(/\b[a-z0-9_+-]{2,24}\b/g)) if (!STOP_WORDS.has(m[0]) && !/^\d+$/.test(m[0])) out.add(m[0]);
  for (const m of s.matchAll(/[\u4e00-\u9fff]{2,}/g)) {
    const run = m[0];
    for (let i = 0; i + 1 < run.length; i++) out.add(run.slice(i, i + 2));
  }
  return out;
}
function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  const [sm, lg] = a.size <= b.size ? [a, b] : [b, a];
  let inter = 0;
  for (const x of sm) if (lg.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}
function parseCustomRules(raw, { allowTag = false } = {}) {
  const rules = [], invalid = [];
  for (const rawLine of String(raw || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("//") || /^#\s/.test(line)) continue;
    let lineTag = "", body = line;
    if (allowTag) {
      const tm = TAG_PREFIX_RE.exec(line);
      if (tm) {
        lineTag = tm[1].toLowerCase();
        body = tm[2].trim();
      }
    }
    const rm = REGEX_LIT_RE.exec(body);
    const parts = rm ? [body] : body.split(/[,，]/).map((x) => x.trim()).filter(Boolean);
    for (const part of parts) {
      let item = part, typeTag = lineTag;
      if (allowTag && !typeTag) {
        const pm = TAG_PREFIX_RE.exec(item);
        if (pm) {
          typeTag = pm[1].toLowerCase();
          item = pm[2].trim();
        }
      }
      if (!item) continue;
      const m = REGEX_LIT_RE.exec(item);
      if (m) {
        if (m[1].length > 200) {
          invalid.push(item);
          continue;
        }
        const flags = [...new Set([...m[2]].filter((f) => SAFE_FLAGS.has(f)))].join("");
        try {
          rules.push({ raw: item, re: new RegExp(m[1], flags), typeTag });
        } catch {
          invalid.push(item);
        }
        continue;
      }
      if (item.length < 2 && [...item].every((ch) => ch.charCodeAt(0) <= 127)) continue;
      rules.push({ raw: item, lit: item.toLowerCase(), typeTag });
    }
  }
  return { rules, invalid };
}
function buildCustomRuleSet(triggersRaw = "", ignoreRaw = "") {
  const t2 = parseCustomRules(triggersRaw, { allowTag: true });
  const g = parseCustomRules(ignoreRaw, { allowTag: false });
  return { triggers: t2.rules, ignore: g.rules, invalidTriggers: t2.invalid, invalidIgnore: g.invalid };
}
function matchCustomRule(text, rules) {
  if (!rules?.length || !text) return null;
  const low = String(text).toLowerCase();
  for (const r of rules) {
    if (r.re ? r.re.test(text) : low.includes(r.lit)) return { raw: r.raw, typeTag: r.typeTag || "" };
  }
  return null;
}
var INDEX_META = /* @__PURE__ */ new WeakMap();
function getCardIndexMeta(indexed) {
  let meta = INDEX_META.get(indexed);
  if (meta) return meta;
  const byTok = /* @__PURE__ */ new Map(), byLink = /* @__PURE__ */ new Map();
  for (let i = 0; i < indexed.length; i++) {
    const entry = indexed[i];
    for (const tk of entry.tok) {
      let list = byTok.get(tk);
      if (!list) byTok.set(tk, list = []);
      list.push(i);
    }
    for (const lk of entry.linkSet) {
      let list = byLink.get(lk);
      if (!list) byLink.set(lk, list = []);
      list.push(i);
    }
  }
  meta = { byTok, byLink };
  INDEX_META.set(indexed, meta);
  return meta;
}
function indexExistingCards(existingCards) {
  return (existingCards || []).map((card) => {
    const clean = cardText(stripBlockId(String(card.text || ""))).trim();
    const stem = splitLines(clean)[0] || clean;
    const rawLinks = Array.isArray(card.links) ? stem.includes("[[") ? [...card.links, ...extractWikiLinks(stem)] : card.links : [...extractWikiLinks(clean), ...extractWikiLinks(stem)];
    const linkSet = /* @__PURE__ */ new Set();
    for (const l of rawLinks) {
      const norm = String(l || "").toLowerCase();
      if (norm) linkSet.add(norm);
    }
    return { card, clean, stemLow: stem.toLowerCase(), linkSet, tok: tokenize(clean) };
  });
}
function findExistingCardMatch(cand, candTokens, indexed) {
  if (!indexed?.length) return null;
  const toks = candTokens || tokenize(cand?.text || "");
  const qLow = String(cand?.query || "").trim().toLowerCase();
  if (qLow) {
    const isAscii = /^[a-z0-9_+-]+$/.test(qLow);
    const needExtra = !cand?.conceptHint && toks.size >= 5;
    const hasExtra = (x) => {
      if (!needExtra) return true;
      for (const tk of toks) if (tk !== qLow && x.tok.has(tk)) return true;
      return false;
    };
    if (isAscii && qLow.length >= 3) {
      const wordRe = new RegExp(`(^|[^a-z0-9_])${escapeRe(qLow)}($|[^a-z0-9_])`);
      const hit = indexed.find((x) => (x.linkSet.has(qLow) || wordRe.test(x.stemLow)) && hasExtra(x));
      if (hit) return { card: hit.card, ref: itemSrcRef(hit.card), matchKind: "query" };
    } else if (!isAscii && qLow.length >= 2 && !GENERIC_CJK_QUERY.has(qLow)) {
      const hit = indexed.find((x) => (x.linkSet.has(qLow) || x.stemLow.includes(qLow)) && hasExtra(x));
      if (hit) return { card: hit.card, ref: itemSrcRef(hit.card), matchKind: "query" };
    }
  }
  if (toks.size < 3) return null;
  const { byTok } = getCardIndexMeta(indexed);
  const counts = /* @__PURE__ */ new Map();
  for (const tk of toks) {
    const list = byTok.get(tk);
    if (!list) continue;
    for (let i = 0; i < list.length; i++) {
      const idx = list[i];
      counts.set(idx, (counts.get(idx) || 0) + 1);
    }
  }
  let best = null, bestScore = 0, bestIdx = Infinity;
  for (const [idx, inter] of counts) {
    if (inter < 3) continue;
    const x = indexed[idx];
    if (x.tok.size < 2) continue;
    const jac = inter / (toks.size + x.tok.size - inter);
    const cov = inter / Math.min(toks.size, x.tok.size);
    if (jac >= 0.28 || cov >= 0.5) {
      const score = jac + cov * 0.5;
      if (score > bestScore || score === bestScore && idx < bestIdx) {
        bestScore = score;
        bestIdx = idx;
        best = x.card;
      }
    }
  }
  return best ? { card: best, ref: itemSrcRef(best), matchKind: "overlap" } : null;
}
var ALPHA_TOPIC_BONUS = 12;
var OBSOLETE_TOPIC_PENALTY = 10;
var PRIVATE_LOG_HEADER = "---\nprivate: true\n---\n\n";
function formatDeltaLogLine({ day, key, tag = "", topic = "", src = "" }) {
  const cleanTopic = String(topic || "").trim();
  const cleanSrc = String(src || "").replace(/[\r\n]+/g, " ").trim();
  return `- ${day} \`${key}\`` + (tag ? ` [${tag}]` : "") + (cleanTopic ? ` [[${cleanTopic}]]` : "") + (cleanSrc ? ` · ${cleanSrc}` : "");
}
function parseBtwFeed(raw, { startDate = "", endDate = "" } = {}) {
  const m = /```json\r?\n([\s\S]*?)\r?\n```(?:\s*$)/m.exec(String(raw || ""));
  if (!m) return [];
  let rows;
  try {
    rows = JSON.parse(m[1]);
  } catch {
    return [];
  }
  if (!Array.isArray(rows)) return [];
  return rows.filter((r) => {
    if (!r || typeof r !== "object" || !String(r.ask || "").trim()) return false;
    const d = String(r.date || "");
    return !d || (!startDate || d >= startDate) && (!endDate || d <= endDate);
  });
}
function parseDeltaLogEntries(raw) {
  const out = [];
  for (const line of String(raw || "").split(/\r?\n/)) {
    const m = /^\s*-\s+(\d{4}-\d{2}-\d{2})\s+`([A-Za-z0-9_-]+)`(.*)$/.exec(line);
    if (!m) continue;
    const tail = m[3] || "";
    const tm = /^\s*\[([a-z0-9_-]+)\]/i.exec(tail);
    const topic = firstWikiLink(tail);
    const sm = /\s·\s([^\r\n]+)$/.exec(tail);
    out.push({ date: m[1], key: m[2], tag: tm ? tm[1].toLowerCase() : "", topic, src: sm ? sm[1].trim() : "" });
  }
  return out;
}
var normTopic = (s) => String(s || "").trim().split("/").pop().toLowerCase();
var EXEMPT_RETIRE_TAGS = /* @__PURE__ */ new Set(["merged", "crystallized"]);
function buildAlphaProfile(helpedInput = "", retiredInput = "") {
  const helpedTopics = /* @__PURE__ */ new Map(), helpedKeys = /* @__PURE__ */ new Set(), obsoleteKeys = /* @__PURE__ */ new Set(), obsoleteTopics = /* @__PURE__ */ new Set();
  const helpedList = Array.isArray(helpedInput) ? helpedInput : parseDeltaLogEntries(helpedInput);
  const retiredList = Array.isArray(retiredInput) ? retiredInput : parseDeltaLogEntries(retiredInput);
  for (const e of helpedList) {
    if (e.key) helpedKeys.add(e.key);
    const tp = normTopic(e.topic);
    if (tp.length >= 2) helpedTopics.set(tp, (helpedTopics.get(tp) || 0) + 1);
  }
  for (const e of retiredList) {
    if (!EXEMPT_RETIRE_TAGS.has(e.tag) && e.key && !helpedKeys.has(e.key)) obsoleteKeys.add(e.key);
    const tp = normTopic(e.topic);
    if (e.tag === "obsolete" && tp.length >= 2 && !helpedTopics.has(tp)) obsoleteTopics.add(tp);
  }
  return { helpedTopics, helpedKeys, obsoleteKeys, obsoleteTopics };
}
function scoreAlphaSignal(cand, alphaProfile) {
  if (!cand || !alphaProfile) return { bonus: 0, helpedHits: 0, obsolete: false };
  const probes = /* @__PURE__ */ new Set();
  for (const p of cand.projects || []) {
    const k = normTopic(p);
    if (k.length >= 2) probes.add(k);
  }
  for (const link of extractWikiLinks(cand.text)) {
    const k = normTopic(link);
    if (k.length >= 2) probes.add(k);
  }
  const qk = normTopic(cand.query);
  if (qk.length >= 2) probes.add(qk);
  let helpedHits = 0, hitObsolete = false;
  for (const k of probes) {
    if (alphaProfile.helpedTopics?.has(k)) helpedHits += alphaProfile.helpedTopics.get(k);
    else if (alphaProfile.obsoleteTopics?.has(k)) hitObsolete = true;
  }
  if (helpedHits > 0) return { bonus: ALPHA_TOPIC_BONUS + Math.min(6, (helpedHits - 1) * 3), helpedHits, obsolete: false };
  if (hitObsolete && cand.tier !== "P0" && !cand.isBtw) return { bonus: -OBSOLETE_TOPIC_PENALTY, helpedHits: 0, obsolete: true };
  return { bonus: 0, helpedHits: 0, obsolete: false };
}
function countRecentEntries(raw, startIso, endIso) {
  let n = 0;
  for (const e of parseDeltaLogEntries(raw)) {
    if ((!startIso || e.date >= startIso) && (!endIso || e.date <= endIso)) n++;
  }
  return n;
}
function extractPastedChatCandidates(raw, { todayIso = "", classifyFn, deltaKeyFn, redactFn, customRules = null } = {}) {
  const lines = splitLines(raw);
  const turns = [];
  let cur = null;
  const flush = () => {
    if (cur && cur.buf.join("\n").trim()) turns.push({ role: cur.role, text: cur.buf.join("\n").trim() });
    cur = null;
  };
  for (const l of lines) {
    const um = PASTE_USER_RE.exec(l), am = !um ? PASTE_ASST_RE.exec(l) : null;
    if (um) {
      flush();
      cur = { role: "user", buf: [um[1]] };
    } else if (am) {
      flush();
      cur = { role: "assistant", buf: [am[1]] };
    } else if (cur) cur.buf.push(l);
  }
  flush();
  const blocks = turns.length ? turns : String(raw || "").replace(/\r\n/g, "\n").split(/\n{2,}/).map((s) => ({ role: "user", text: s.trim() })).filter((x) => x.text);
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].role !== "user") continue;
    const cls = classifyFn(blocks[i].text, { mode: "transcript", customRules });
    if (!cls) continue;
    const nextAns = blocks[i + 1]?.role === "assistant" ? blocks[i + 1].text : "";
    out.push({
      key: deltaKeyFn(`paste
${i + 1}
${cls.text}`),
      tier: cls.tier,
      baseScore: cls.baseScore,
      score: cls.score,
      isBtw: cls.isBtw,
      source: "paste",
      reasons: cls.reasons,
      projects: [],
      seen: 1,
      src: `paste#T${out.length + 1}`,
      date: todayIso,
      conceptHint: cls.conceptHint,
      query: cls.queryHint,
      text: redactFn(cls.text, 600),
      answer: redactFn(nextAns, 400),
      prevAsk: "",
      suggestedType: cls.suggestedType
    });
  }
  return out;
}

// src/core/delta-draft.js
var sanitizeCwVal = (s) => String(s || "").replace(/-->/g, "->").replace(/[\r\n]+/g, " ").trim().replace(/;/g, "%3B");
function buildCwComment({ src = "", cool = "", seen = 1, reason = "", key = "" } = {}) {
  const parts = [src && `src=${sanitizeCwVal(src)}`, seen > 1 && `seen=${seen}`, cool && `cool=${sanitizeCwVal(cool)}`, reason && `reason=${sanitizeCwVal(reason)}`, key && `key=${sanitizeCwVal(key)}`].filter(Boolean);
  return parts.length ? `<!-- cw:${parts.join(";")} -->` : "";
}
var QUESTION_CLAUSE_LEAD_RE = /^(?:为什么|为啥|为何|怎么|如何|原以为|我以为|误以为|是不是|能不能|要不要|有没有|\bwhy\b|\bhow\b|\bwhat\b)/i;
function buildTemplateDraft(cand, { coolIso = "", style = "card", typeTag = "", reasonLabel = "" } = {}) {
  const tag = /^#ct\/[a-z0-9-]+$/i.test(typeTag) ? typeTag.toLowerCase() : cand.suggestedType || "#ct/term";
  const cw = buildCwComment({ src: cand.src, cool: coolIso, seen: cand.seen, reason: reasonLabel || (cand.isBtw ? "/btw" : ""), key: cand.key });
  const q = String(cand.text || "").replace(/\s+/g, " ").trim(), ans = String(cand.answer || "").replace(/\r\n/g, "\n").trim();
  const hasWiki = /\[\[[^\]\n]+\]\]/.test(q);
  const proj = String(cand.projects?.[0] || "").replace(/[[\]]/g, "").trim();
  const hint = String(cand.conceptHint || "").replace(/[[\]]/g, "").replace(/\s+/g, " ").trim();
  const qHint = String(cand.query || "").replace(/[[\]]/g, "").replace(/\s+/g, " ").trim();
  const qStem = q.replace(/[？?。！!]+$/g, "").trim();
  const cleanQuery = qHint && qHint.length <= 20 && qHint !== qStem && !/[？?。！!；;：:，,]/.test(qHint) && !QUESTION_CLAUSE_LEAD_RE.test(qHint) ? qHint : "";
  const topic = proj || (hint.length <= 24 ? hint : "") || cleanQuery;
  const linkPrefix = !hasWiki && topic ? `[[${topic}]] ` : "";
  if (style === "cloze") {
    const ansOne = (splitLines(ans)[0] || topic || "核心要点").replace(/==/g, "").slice(0, 120);
    return `- ${linkPrefix}${q}：==${ansOne}== ${tag}${cw ? " " + cw : ""}`;
  }
  const bodyLine = ans ? splitLines(ans).map((l) => l.trim()).filter(Boolean).slice(0, 3).join(" ") : "（待补充核心答案）";
  return `- ${linkPrefix}${q} ${tag} #card${cw ? " " + cw : ""}
  - ${bodyLine}`;
}
function buildTutorQueueLine(cand, { todayIso = "", reasonLabel = "" } = {}) {
  const cw = buildCwComment({ src: cand.src, cool: todayIso, seen: cand.seen, reason: reasonLabel || (cand.isBtw ? "/btw" : ""), key: cand.key });
  const summary = String(cand.text || "").replace(/\s+/g, " ").trim().slice(0, 110);
  return `- [ ] ${cand.projects?.[0] ? `[[${cand.projects[0]}]] ` : ""}${summary} #ct/tutor${cw ? " " + cw : ""}`;
}
function buildDeltaCardPrompt(cand, { langCode = "zh", coolIso = "" } = {}) {
  const cw = buildCwComment({ src: cand.src, cool: coolIso, seen: cand.seen, reason: cand.isBtw ? "/btw" : "", key: cand.key });
  const zh = langCode === "zh";
  return [
    zh ? "请把下面的提问与回答改写成 1 张原子化 Obsidian 闪卡（纯 Markdown 列表，不要代码块包裹）：" : "Rewrite the Q&A below into 1 atomic Obsidian flashcard (plain Markdown list, no code fence):",
    zh ? "- 问答卡格式：`- 题目 #ct/term #card` 换行 `  - 答案`（`#ct/*` 必须在 `#card` 之前，可选 `#ct/term | #ct/contrast | #ct/correction | #ct/check`）" : "- Q&A: `- Question #ct/term #card` then `  - Answer` (`#ct/*` MUST precede `#card`)",
    zh ? "- 或挖空卡格式：`- 命题里挖出 1-2 个 ==关键概念== #ct/term`" : "- Or cloze: `- Statement with ==key concept== #ct/term`",
    zh ? `- 保留真实概念双链 \`[[概念]]\`，并在第一行末尾附上：\`${cw}\`` : `- Keep relevant \`[[Concept]]\` wikilinks and append on line 1: \`${cw}\``,
    `${zh ? "提问" : "Question"}：${cand.text}`,
    cand.prevAsk ? `${zh ? "前文追问" : "Prior turn"}：${cand.prevAsk}` : "",
    cand.answer ? `${zh ? "参考回答" : "Answer context"}：${cand.answer}` : ""
  ].filter(Boolean).join("\n");
}
function buildBatchDeltaPrompt(cands, { langCode = "zh", todayIso = "", coolIso = "", inboxFolder = "Card Inbox" } = {}) {
  const list = (cands || []).slice(0, 8).map((c, idx) => `${idx + 1}. [${c.isBtw ? "/btw · " : ""}${c.tier}] (${c.src}) ${c.text}${c.answer ? `
   Ans: ${c.answer.slice(0, 180)}` : ""}`).join("\n");
  return langCode === "zh" ? `请按 Cognitive Delta 4 桶规则分流以下近期提问（重点关注 \`/btw\` 旁问），严格控制在 1-2 张 SRS 草稿并写入 \`${inboxFolder}/${todayIso}.md\`（#ct/* 在 #card 前，附 \`<!-- cw:src=...;cool=${coolIso};key=... -->\`），概念心智模型写入 \`${inboxFolder}/Tutor Queue.md\`：
${list}` : `Triage the recent questions below into Cognitive Delta buckets (prioritizing \`/btw\` side-questions). Keep SRS drafts to 1-2 cards in \`${inboxFolder}/${todayIso}.md\` (#ct/* before #card, with \`<!-- cw:src=...;cool=${coolIso};key=... -->\`) and route mental models to \`${inboxFolder}/Tutor Queue.md\`:
${list}`;
}
function normalizeLlmDraft(rawReply, cand, { coolIso = "", reasonLabel = "" } = {}) {
  const text = String(rawReply || "").trim().replace(/^```(?:markdown|md)?\s*\r?\n/i, "").replace(/\r?\n```\s*$/, "").trim();
  if (!text) return buildTemplateDraft(cand, { coolIso, reasonLabel });
  const lines = text.split(/\r?\n/);
  if (!/^\s*(?:[-*+]|\d+[.)])\s+/.test(lines[0])) lines[0] = `- ${lines[0].trimStart()}`;
  lines[0] = lines[0].replace(/(#(?:card|flashcard|reversed)(?:-\w+)?)\s+(#ct\/[a-z0-9-]+)/i, "$2 $1");
  if (!/<!--\s*cw:/.test(lines[0])) {
    const cw = buildCwComment({ src: cand.src, cool: coolIso, seen: cand.seen, reason: reasonLabel || (cand.isBtw ? "/btw" : ""), key: cand.key });
    if (cw) {
      const bid = lines[0].match(/(\s+\^[\w-]+\s*)$/);
      lines[0] = bid ? `${lines[0].slice(0, bid.index)} ${cw}${bid[1]}` : `${lines[0].replace(/[ \t]+$/, "")} ${cw}`;
    }
  }
  return lines.join("\n");
}
function splitBeliefArrow(raw) {
  const m = /^([\s\S]+?)\s*(?:->|→)\s*([\s\S]+)$/.exec(String(raw || "").trim());
  if (!m) return null;
  const before = m[1].trim(), after = m[2].trim();
  return before && after ? { before, after } : null;
}
function buildBeliefTemplate(before, after, { coolIso = "", src = "", key = "", reasonLabel = "", langCode = "zh" } = {}) {
  const b = String(before || "").trim(), a = String(after || "").trim();
  if (!b || !a) return "";
  const cw = buildCwComment({ src, cool: coolIso, seen: 1, reason: reasonLabel, key });
  const stem = langCode === "zh" ? `原以为${b.replace(/^原以为\s*/, "")}，实际是？` : `I thought ${b} — what actually happens?`;
  const ans = langCode === "zh" ? `实际：${a.replace(/^实际[：:]?\s*/, "")}` : `Turns out: ${a}`;
  return `- ${stem} #ct/correction #card${cw ? " " + cw : ""}
  - ${ans}`;
}
function buildDeepDeltaPrompt(transcriptText, { langCode = "zh", coolIso = "", inboxFolder = "Card Inbox" } = {}) {
  const zh = langCode === "zh";
  const body = String(transcriptText || "").trim().slice(0, 12e3);
  return zh ? `请从下面这段人机对话中**仅提炼 1–3 条高 Alpha 的非显性认知增量**（只留：1. 信念反转「原以为 X，实际 Y」；2. 你或用户在方案权衡/审稿时体现的品味与取舍边界；3. 隐蔽坑点与验收红线；**严禁收录**随手可查的 API 语法或一次性调试噪音）。直接输出纯 Markdown 列表卡片（不要代码块，\`#ct/correction\` / \`#ct/check\` / \`#ct/contrast\` 放在 \`#card\` 之前，第一行末尾带 \`<!-- cw:src=paste;cool=${coolIso};reason=深度挖掘 -->\`；写入目标：\`${inboxFolder}\`）：

${body}` : `Extract ONLY 1–3 high-Alpha implicit Cognitive Deltas from the human–AI dialogue below (focus purely on: 1. belief reversals "thought X, actually Y"; 2. taste/tradeoff rules from rejected options; 3. subtle edge cases & review redlines; SKIP trivial syntax lookups and one-off debug noise). Output ONLY plain Markdown list cards (no code fences, put \`#ct/correction\` / \`#ct/check\` / \`#ct/contrast\` before \`#card\`, append \`<!-- cw:src=paste;cool=${coolIso};reason=DeepMine -->\` on line 1; target: \`${inboxFolder}\`):

${body}`;
}
function parseMultiDraftReply(rawReply, { src = "paste", coolIso = "", reasonLabel = "AI" } = {}) {
  const stripped = String(rawReply || "").trim().replace(/^```(?:markdown|md)?\s*\r?\n/i, "").replace(/\r?\n```\s*$/, "").trim();
  if (!stripped) return [];
  const blocks = [];
  let buf = [];
  for (const line of stripped.split(/\r?\n/)) {
    if (/^(?:[-*+]|\d+[.)])\s+/.test(line) && buf.length) {
      blocks.push(buf.join("\n"));
      buf = [line];
    } else if (buf.length || line.trim()) {
      buf.push(line);
    }
  }
  if (buf.length) blocks.push(buf.join("\n"));
  return blocks.map((b) => b.trim()).filter((b) => b && (/#(?:card|flashcard|reversed)\b/i.test(b) || /==[^=\n]+==/.test(b) || /#ct\//i.test(b))).slice(0, 5).map((b) => normalizeLlmDraft(b, { src, seen: 1, key: deltaKey(`paste-ai
${b}`) }, { coolIso, reasonLabel }));
}
function buildConsolidatePrompt(blocks, { langCode = "zh", coolIso = "" } = {}) {
  const zh = langCode === "zh";
  const list = (blocks || []).slice(0, 5).map((b, i) => `### ${i + 1}
${String(b || "").trim()}`).join("\n\n");
  return zh ? `请将下面 ${Math.min(5, (blocks || []).length)} 张零散认知卡压缩合并为 **1 张**更高层的心智模型、对比辨析或验收清单卡（纯 Markdown 列表，不要代码块；保留核心 \`[[双链]]\`，\`#ct/check\` / \`#ct/contrast\` / \`#ct/correction\` 写在 \`#card\` 之前，第一行末尾保留或附上 \`<!-- cw:cool=${coolIso};reason=多卡合并 -->\`）：

${list}` : `Consolidate the ${Math.min(5, (blocks || []).length)} granular cards below into **1** higher-level mental model, contrast, or check card (plain Markdown list, no code fence; preserve key \`[[wikilinks]]\`, put \`#ct/check\` / \`#ct/contrast\` / \`#ct/correction\` before \`#card\`, and keep \`<!-- cw:cool=${coolIso};reason=Consolidated -->\` on line 1):

${list}`;
}
function buildConsolidateTemplate(blocks, { coolIso = "", langCode = "zh" } = {}) {
  const zh = langCode === "zh";
  const items = (blocks || []).slice(0, 5).map((b) => String(b || "").split(/\r?\n/)[0]?.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").replace(/\s*<!--\s*cw:[\s\S]*?-->/g, "").trim()).filter(Boolean);
  if (!items.length) return "";
  const cw = buildCwComment({ cool: coolIso, reason: zh ? "多卡合并" : "Consolidated", key: deltaKey(`merge
${items.join("\n")}`) });
  const head = zh ? `- [[认知合并]] 以下 ${items.length} 条经验背后的共同验收原则是什么？ #ct/check #card` : `- [[Consolidated]] What shared check principle unifies these ${items.length} notes? #ct/check #card`;
  return `${head}${cw ? " " + cw : ""}
${items.map((x) => `  - ${x}`).join("\n")}`;
}

// src/core/delta.js
var BTW_WEIGHT_BONUS = 15;
var SYSTEM_PREFIX_RE = /^(?:\[E2E-TEST-TMP\]|<SYSTEM_MESSAGE>|\[plan review\]|<task-notification>|<command-|<local-command|<system-reminder|# AGENTS\.md\b|<environment_context>|<INSTRUCTIONS>|<permissions|<user_instructions>)/i;
var DSH_BTW_ZH_RE = /^你是专注解答旁问的独立专家。[\s\S]*?不要在回答中重复无关的主会话内容。\s*([\s\S]*)$/;
var DSH_BTW_EN_RE = /^You are a focused side-question expert\.[\s\S]*?Do not include unrelated main-session content\.\s*([\s\S]*)$/;
var CLAUDE_CMD_BTW_RE = /<command-name>\s*\/?btw\s*<\/command-name>/i;
var CLAUDE_CMD_ARGS_RE = /<command-args>([\s\S]*?)<\/command-args>/i;
var LITERAL_BTW_RE = /^\s*\/btw(?=$|[\s:：])(?:[:：\s]+([\s\S]*))?$/i;
var CONCEPT_Q_RE = /(?:是什么(?:意思|东西|概念|原理|机制|作用)?|什么是|啥意思|什么叫|什么意思|帮我解释|解释一下|科普一下|讲讲|介绍一下|怎么理解|如何理解|\bwhat\s+(?:is|are|does)\b|\bexplain\b|\bhow\s+does\b)/i;
var CONCEPT_HINT_RE = /(?:^|[\n，。！？：:；;「」"'])([^\n，。！？：:；;「」"']{1,40}?)\s*(?:是什么(?:意思|东西|概念|原理|机制|作用)?|啥意思|什么意思)/;
var CONCEPT_LEAD_HINT_RE = /(?:什么是|什么叫(?:做|作)?|帮我解释(?:一下)?|解释一下|科普一下|讲讲|介绍一下)\s*[「“『"'`]?([^\n，。！？?：:；;「」“”『』"'`]{2,36})/;
var QUOTED_CONCEPT_RE = /[「“『"']([^「」“”『』"'\n]{2,32})[」”』"']\s*(?:是什么(?:意思|东西|概念|原理|机制|作用)?|啥意思|什么意思)/;
var CONFUSE_Q_RE = /(?:没看懂|看不懂|不太懂|不懂|没理解|没明白|不太明白|不清楚|不知道它?(?:到底)?(?:干了|做了|是|怎么)|换个说法|举个例子|通俗(?:点|一点)|展开说说|能具体说)/i;
var CONTRAST_Q_RE = /(?:为什么|为啥|为何|有什么(?:区别|不同|差异|变化|优缺点|好处|坏处|坑|关系|影响)|改之前和改之后|前后有什么变化|和.{1,20}的区别|\bvs\.?\b|底层(?:原理|机制)|trade-?off|\bwhy\s+(?:is|are|does|do|did|not)\b|\bdifference\s+between\b)/i;
var HYPOTHESIS_Q_RE = /(?:还有人用吗|应该不用了|是不是意味着|原以为|我以为|原来不是|不是.{1,16}而是|误以为|难道不是|是这样吗|对不对|对吧|是吧|算是.{1,12}(?:吗|[?？])|\bright\s*\?|\bcorrect\s*\?)/i;
var WORK_STATUS_RE = /(?:装好了(?:吧|吗)|已经安装了|好了吗|好了没|做完了没|完事了吗|快点做完|跑完了吗|弄了吗|有改动吗|发吧|提交发版|推上去|要不要|有没有必要|怎么改呢|怎么修|现在进度|在哪(?:里|儿)?|还有什么(?:需要|可以|没有)?(?:优化|改进|问题|改动|要改|要修|去掉|增加|bug|残留)|(?:刷新|重载|重启|切换)(?:之后|后)?(?:会|就)?(?:重新|自动))/i;
var TRIVIAL_ACK_RE = /^(?:ok|okay|yes|no|thx|thanks|got it|continue|go|done|好的|好吧|行|行吧|可以|谢谢|收到|继续|发吧|提交|\d+)$/i;
var QUOTE_STRIP_RE = /“[^”]{0,800}”|「[^」]{0,800}」|『[^』]{0,800}』|"[^"\n]{0,400}"/g;
var JOURNAL_META_RE = /(?:^(?:\d+[.)]\s*)?(?:我今天问出了|card walk[，,]|推翻你原本假设|录制视频|做视频|自动进阶版)|我来跟你讲一讲|我们来聊一聊|不如我们从.{0,12}来说一下|做口播视频|（\*\*.*\*\*）)/i;
var JOURNAL_END_Q_RE = /(?:是什么(?:意思)?|啥意思|什么意思|怎么理解|如何理解)$/;
var DOC_WRAPPER_RE = /(?:(?:看下|看看|读一下|评估一下|审视一下|审查一下|分析一下|改一下|润色一下|总结一下|翻译一下).{0,16}(?:以下|下面|这篇|这段|这个)?(?:文章|稿子|文稿|口播稿|视频稿|文案|脚本|对话|内容|截图|代码|PR|diff)|这篇文章写的怎么样|我又写了一篇稿子|帮我改稿|做口播视频的话|用来发在.{0,16}(?:稿子|文章|文案)|给出(?:你的)?(?:看法|评价|反馈)|给个评价|我来跟你讲一讲|审视一下.*(?:有没有|还有什么).*优化)/i;
var TASK_CLAUSE_RE = /^(?:\/[a-z][\w-]*|帮我(?:把.{1,24}[改删移换加调]|改|写|修|删|查|审|评估|总结|翻译|润色|重排|整理|跑|提交|发版|部署|新建|创建|生成|重构|优化|实现|检查)|把.{1,40}(?:删了|删掉|改了|改掉|改成|移到|替换|去掉|合并|拆开|提交|推上去)|(?:请|麻烦)?(?:给出|给个)(?:你的)?(?:看法|评价|建议|反馈)|(?:继续|直接)?(?:往下做|按照?.*来改|部署上线|提交发版|审查一下|优化一下|改一下|修一下|重构一下|跑一下测试|走\s*[\w-]*skill))|(?:优化一下|审查一下|改一下|修一下|删了|删掉|部署上线|提交发版|来改|给出(?:你的)?看法|给个评价|走\s*[\w-]*skill)[。！!吧啊呀]*$/i;
var META_PAREN_RE = /[（(][^）)\n]{0,60}(?:触发|生效|调用|命中|有没有走|走了|skill|hook|tool|plugin|debug)[^）)\n]{0,40}[）)]/gi;
var LEAD_FILLER_RE = /^(?:(?:(?:另外|顺便|对了|还有|此外|顺带|不过|那么|那|顺手)(?:问一下|问下|请教一下|请教下)?[，,、:\s]*)|(?:(?:also|btw|by the way|side question)[,:\s]+))+/i;
var POLITE_LEAD_RE = /^(?:请问|帮我问下|教我(?:一下)?|教教我)\s*(?=(?:什么|为啥|为什么|为何|怎么|如何|啥))/;
var RHETORICAL_LEAD_RE = /^(?:比如|例如|举例来说|譬如)[，,\s:：]?/;
var BARE_Q_RE = /^(?:什么|啥|为什么|为啥|为何|怎么|如何|是)?(?:意思|概念|原理|东西|呢|呀|啊|吗)?[?？]*$/;
var ENG_CODE_RE = /(?:\b[\w.-]+\.(?:m?js|cjs|tsx?|jsx?|py|go|rs|java|swift|kt|rb|php|css|scss|html?|jsonc?|ya?ml|toml|lock|mdx?|sh|zsh|bash|sql|plist|xml|ini|cfg|conf|env|log|csv|txt|png|jpe?g|webp|gif|svg|pdf|mp4|mov)\b|https?\\?:\/\/|(?:^|[\s「（("'`])(?:~\/|\/(?:Users|home|etc|var|tmp|opt)\/|(?:src|test|scripts|docs|dist|build)\/[\w.-]+)|(?:^|\s)--[a-z][a-z0-9-]+|\b[a-z]{2,}[A-Z][a-z][A-Za-z0-9]*\b|\b[A-Z][A-Z0-9]*_[A-Z0-9_]{2,}\b|\b[a-z][a-z0-9]*_[a-z0-9_]{2,}\b|\b[A-Za-z_]\w*\([^)\n\u4e00-\u9fff]{0,40}\)|(?:^|[^\w-])(?:[\w-]+-(?:lint|arch|check|test|sync|build|deploy|hook|cli|mcp|skill|script|config|plugin|guard|modal|panel)|(?:lint|check|build|deploy|test|sync)-[a-z0-9-]+)\b)/;
var ENG_OPS_RE = /(?:hook\s*误报|被拦截|报错|崩溃|不生效|没生效|不触发|触发.{1,28}了吗|仍未开启|未开启|尚未实现|还没做到|支不支持|不支持吗|兼容吗|在哪(?:里|儿)?同步|什么功能[，,]?在哪里|哪个文件|哪一行|什么项目提供|哪个插件|我(?:的)?电脑[上里]|本地(?:环境|配置|仓库|路径)|(?:改动|修改|重构|审查|提交|升级|合并).{0,12}(?:之后|后|完).{0,16}(?:变得怎么样|怎么样了|有什么变化|干了些什么)|不知道它?(?:到底)?(?:干了|做了)些?什么|结合现在(?:的)?实现|哪些已经能用|最少还要补什么|具体要怎么交接|怎么(?:配置|安装|部署|启动|排查|修|改)|如何修复|verification\s+phrase|canary\s+(?:check|token|test)|smoke\s+test|sanity\s+check|(?:UI|界面|页面|侧边栏|地图|面板|缓存|状态).{0,12}(?:闪烁|丢失|清空|重置|不更新|没同步|不刷新|卡住|错位)|(?:改了|修改|更新|修完|修好|部署|打包|构建|同步)(?:后|之后|完).{0,12}(?:还是|依然|仍|怎么还是|会不会))/i;
var CONTEXT_Q_RE = /(?:^(?:这人|这个人|他|她|对方|楼主|评论区|上面这(?:句|段)).{0,16}(?:想要|说|指|问|表达|意思)|这(?:个|张|条|段|幅)?(?:表情包|梗图|截图|图片|照片|视频|音频|报错|日志|警告|链接|帖子|评论|消息|邮件|报错信息)是什么(?:意思)?)/;
var DREAM_AI_CODE_RE = /(?:\b[\w-]+\.(?:js|mjs|ts|py|json|md|css|sh)\b|主包|体积红线|计时漏判|仅约\s*\d+\s*KB|插件配置|环境变量|硬编码路径|发版前|检查清单|版本号|双目标构建|脱敏校验|不可共享|绕法|快捷键|Windows\s*runner|POSIX\s*路径|path\.resolve|默认展开|折叠的空栏|点击.{0,8}按钮|设置\s*[→>])/i;
var TERM_FIX_RE = /^(?:术语更正|術語更正)[：:]\s*([^=＝]{1,72})[=＝]\s*(.{2,320})$/;
var VERIFY_OK_RE = /^(?:验收通过|驗收通過|验证通过|驗證通過|已实测|已實測)[：:]\s*(.{4,450})$/;
var PIN_MARK_RE = /^(?:Pin[：:\s]|📌\s*)(.{4,450})$/i;
var DIGEST_HEAD_RE = /^\s*-\s+昨天的问题[｜|](.*)$/;
var DISMISSED_RE = /^\s*-\s+(\d{4}-\d{2}-\d{2})\s+`([A-Za-z0-9_-]+)`/;
var INTERNAL_ID_RE = /^(?:ad|agy|claude|codex|dsh|cursor|trae|mem)-/i;
var AI_HEAD_RE = /^\s*(?:[-*+]|\d+[.)])\s+(?:(?:\[[ xX]\]|TODO|DOING|DONE|PAUSED|TOREVIEW|FAILED|CANCELLED|CANCELED|SUSPENDED)\s+)*(?:\*{0,2}\d{1,2}[:：]\d{2}(?:\s*[-–~～到至]\s*\d{1,2}[:：]\d{2})?\*{0,2}\s+)?🤖(?:\s|$)/i;
var AI_ROUND_RE = /^\s*(?:[-*+]|\d+[.)])\s+第\d+轮[：:]\s*\*\*任务\*\*[：:]\s*([\s\S]*?)(?:[；;]\s*\*\*结论\*\*[：:]\s*([\s\S]*?))?(?:\s*<!--[\s\S]*?-->)?\s*$/;
var BTW_LOG_RE = /^\s*(?:[-*+]|\d+[.)])\s+💡\s*(?:旁问|Side Q)[：:]/;
var EXPLICIT_CHILD_RE = /^\s*(?:[-*+]|\d+[.)])\s+(?:❓(?:\s|$)|📌\s*|(?:Pin|术语更正|術語更正|验收通过|驗收通過|验证通过|驗證通過|已实测|已實測)[：:\s])/i;
var CARD_OR_CLOZE_RE = /==[^=\s][^=\n]*==|\{\{c\d+::|#(card|flashcard|reversed)(-reminder|-reverse|\/reverse)?(?![\w-])/i;
function unwrapPromptWrappers(raw) {
  const s = String(raw || ""), m = s.match(/<(?:user_message|user_query|USER_REQUEST)>\s*([\s\S]*?)\s*<\/(?:user_message|user_query|USER_REQUEST)>/i);
  return (m && m[1].trim() ? m[1] : s).replace(/<system-reminder\b[^>]*>[\s\S]*?<\/system-reminder>/gi, "").replace(/<(?:ADDITIONAL_METADATA|USER_SETTINGS_CHANGE|CONTEXT_SUMMARY|environment_context|user_instructions)\b[^>]*>[\s\S]*?<\/(?:ADDITIONAL_METADATA|USER_SETTINGS_CHANGE|CONTEXT_SUMMARY|environment_context|user_instructions)>/gi, "").trim();
}
function parseBtwInput(raw) {
  const s = String(raw || "");
  if (CLAUDE_CMD_BTW_RE.test(s)) {
    const am = CLAUDE_CMD_ARGS_RE.exec(s);
    const body = am ? am[1] : s.replace(/<command-(?:name|message|args)>[\s\S]*?<\/command-(?:name|message|args)>/gi, "");
    return { isBtw: true, text: unwrapPromptWrappers(body), origin: "slash-btw" };
  }
  const cleaned = unwrapPromptWrappers(s), dm = DSH_BTW_ZH_RE.exec(cleaned) || DSH_BTW_EN_RE.exec(cleaned);
  if (dm) return { isBtw: true, text: dm[1].trim(), origin: "dsh-btw" };
  const lm = LITERAL_BTW_RE.exec(cleaned);
  return lm ? { isBtw: true, text: String(lm[1] || "").trim(), origin: "slash-btw" } : { isBtw: false, text: cleaned, origin: "" };
}
function stripPrefixes(line) {
  return String(line || "").split(/\r?\n/, 1)[0].trim().replace(/^(?:[-*+]\s+)?(?:\d+[.)]\s+)?/, "").replace(/^(?:\[[ xX]\]\s+)?(?:(?:TODO|DOING|DONE|PAUSED|TOREVIEW|FAILED|CANCELLED|CANCELED|SUSPENDED)\s+)?/i, "").replace(/^(?:🤖\s*)?(?:\*{0,2}\d{1,2}[:：]\d{2}(?:\s*[-–~～到至]\s*\d{1,2}[:：]\d{2})?\*{0,2}\s+)?(?:🤖\s*|❓\s*|✍️\s*答[：:]\s*)?/, "").replace(/\s+\^[\w-]+$/, "").trim();
}
function extractConceptHint(text, probe, unquoted) {
  const hm = CONCEPT_HINT_RE.exec(probe) || CONCEPT_HINT_RE.exec(unquoted);
  const qm = !hm ? QUOTED_CONCEPT_RE.exec(text) : null;
  const lm = !hm && !qm ? CONCEPT_LEAD_HINT_RE.exec(text) || CONCEPT_LEAD_HINT_RE.exec(probe) || CONCEPT_LEAD_HINT_RE.exec(unquoted) : null;
  const m = hm || qm || lm;
  if (!m) return "";
  let q = m[1].trim().replace(/^[-*+\s「"'`]+/, "").replace(lm ? /^(?:这个|那个|所谓|关于)\s*/i : /^(?:请问|另外|所以|那|这个|那个|帮我看看|关于|你(?:刚才|刚刚)?说的(?:这个|那个)?)\s*/i, "").replace(/[`"'」]+$/g, "").trim();
  if (lm) q = q.replace(/(?:的?(?:概念|原理|机制|作用)|[呢呀啊吗])+$/, "").trim();
  return q.length >= 2 && q.length <= 36 ? q : "";
}
function pickQueryHint(text, hasConcept, probe, unquoted) {
  if (hasConcept) {
    const q = extractConceptHint(text, probe, unquoted);
    if (q) return q;
  }
  const link = firstWikiLink(text);
  if (link && !/^\d{4}[-_]\d{2}[-_]\d{2}$/.test(link)) return link.split("/").pop();
  const tokM = /\b[A-Za-z][A-Za-z0-9_+-]{2,28}\b/.exec(text);
  if (tokM && !STOP_WORDS.has(tokM[0].toLowerCase())) return tokM[0];
  const head = text.split(/[；;。！？?\n]/)[0].trim();
  return head.length > 24 ? head.slice(0, 24) : head;
}
var OPEN_TO_CLOSE = { "「": "」", "『": "』", "“": "”", "（": "）", "(": ")", "[": "]" };
var CLOSE_CHARS = new Set(Object.values(OPEN_TO_CLOSE));
var stripQuotes = (s) => String(s || "").replace(QUOTE_STRIP_RE, " ").replace(/[「“『][^」”』\n]{24,}$/g, " ").replace(/\s+/g, " ").trim();
var cleanClause = (s) => String(s || "").replace(META_PAREN_RE, "").trim().replace(LEAD_FILLER_RE, "").replace(POLITE_LEAD_RE, "").trim();
var isEngDetail = (s) => ENG_CODE_RE.test(s) || ENG_OPS_RE.test(s) || CONTEXT_Q_RE.test(s);
var CLAUSE_LEAD_RE = /\s*(?:另外|顺便|对了|顺带)/y;
var hasClauseLead = (s, idx) => {
  CLAUSE_LEAD_RE.lastIndex = idx;
  return CLAUSE_LEAD_RE.test(s);
};
function splitTopClauses(text) {
  const out = [], stack = [];
  let buf = "", inTick = false;
  const flush = (extra = "") => {
    if (extra) buf += extra;
    if (buf.trim()) out.push(buf.trim());
    buf = "";
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1] || "";
    if (ch === "`") {
      inTick = !inTick;
      buf += ch;
      continue;
    }
    if (!inTick) {
      if (OPEN_TO_CLOSE[ch]) {
        stack.push(OPEN_TO_CLOSE[ch]);
        buf += ch;
        continue;
      }
      if (CLOSE_CHARS.has(ch) && stack[stack.length - 1] === ch) {
        stack.pop();
        buf += ch;
        continue;
      }
      if (!stack.length) {
        if (ch === "\n" || (ch === "," || ch === "，") && hasClauseLead(text, i + 1)) {
          flush();
          continue;
        }
        if ("。！!？?；;".includes(ch) || ch === "." && /\s/.test(next) && !/(?:\bvs|\d)$/i.test(buf)) {
          flush(ch);
          continue;
        }
      }
    }
    buf += ch;
  }
  flush();
  return out;
}
function classifyQuestion(rawText, { mode = "transcript", isBtw = false, isSideQuestion = false, customRules = null } = {}) {
  const parsed = parseBtwInput(rawText), effBtw = Boolean(isBtw || isSideQuestion || parsed.isBtw);
  const text = parsed.text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const ig = customRules?.ignore || [], tr = customRules?.triggers || [];
  if (text.replace(/\s+/g, "").length < 4 || SYSTEM_PREFIX_RE.test(text) || effBtw && TRIVIAL_ACK_RE.test(text)) return null;
  if (ig.length && matchCustomRule(text, ig)) return null;
  const wholeCustom = tr.length ? matchCustomRule(text, tr) : null;
  const jLimit = wholeCustom ? 240 : BELIEF_UPDATE_RE.test(text) || TASTE_CHECK_RE.test(text) ? 140 : 80;
  if (!effBtw && mode === "journal" && (text.length > jLimit || JOURNAL_META_RE.test(text))) return null;
  const clauses = splitTopClauses(text);
  if (!effBtw && mode !== "journal") {
    const firstClean = cleanClause(clauses[0] || ""), firstUnq = stripQuotes(firstClean);
    const firstIsQ = (CONCEPT_Q_RE.test(firstUnq) || CONFUSE_Q_RE.test(firstUnq)) && !isEngDetail(firstClean) && !DOC_WRAPPER_RE.test(firstClean);
    const bullets = (text.match(/(?:^|\s)-\s+|\n\s*(?:\*|\+|\d+[.)])\s+/g) || []).length;
    if (!firstIsQ && !wholeCustom && (text.length > 36 && DOC_WRAPPER_RE.test(text.slice(0, 140)) || text.length > 1200 || /^[「“]/.test(text) && text.length > 120 || bullets >= 2 && text.length > 160)) return null;
  }
  const qClauses = [], plainBtwClauses = [];
  let customTag = "", hasCustom = false;
  for (const rawC of clauses) {
    if (!effBtw && clauses.length >= 4 && text.length > 260 && (/^[「“>#]/.test(rawC) || /\s-\s+/.test(rawC))) break;
    const c = cleanClause(rawC), unq = stripQuotes(c);
    if (ig.length && matchCustomRule(c, ig)) continue;
    const cCustom = tr.length ? matchCustomRule(c, tr) : null;
    if (cCustom && c.replace(/\s+/g, "").length >= 2) {
      hasCustom = true;
      if (!customTag && cCustom.typeTag) customTag = cCustom.typeTag;
      qClauses.push(c);
      continue;
    }
    if (c.replace(/\s+/g, "").length < 4 || TRIVIAL_ACK_RE.test(c) || BARE_Q_RE.test(c)) continue;
    if (/^[「“『]/.test(c) && unq.replace(/[?？。！!，,\s]/g, "").length < 2) continue;
    const cBelief = BELIEF_UPDATE_RE.test(unq), cTaste = TASTE_CHECK_RE.test(unq);
    const hardEng = ENG_OPS_RE.test(c) || CONTEXT_Q_RE.test(c) || /https?\\?:\/\/|(?:^|[\s「（("'`])(?:~\/|\/(?:Users|home|etc|var|tmp|opt)\/)/.test(c);
    if (!effBtw && (clauses.length >= 3 || text.length > 140) && RHETORICAL_LEAD_RE.test(c) || (cBelief || cTaste ? hardEng : isEngDetail(c))) continue;
    const cConcept = CONCEPT_Q_RE.test(unq), cConfuse = CONFUSE_Q_RE.test(unq), cContrast = CONTRAST_Q_RE.test(unq), cHypo = HYPOTHESIS_Q_RE.test(unq);
    if (TASK_CLAUSE_RE.test(unq) && !cConcept && !cConfuse) continue;
    if (WORK_STATUS_RE.test(unq) && !cConcept && !cConfuse && !/改之前和改之后|还有人用吗|有什么(?:区别|变化)/.test(unq)) continue;
    if (cConcept || cConfuse || cContrast || cHypo || cBelief || cTaste) qClauses.push(c);
    else if (effBtw && !TASK_CLAUSE_RE.test(unq)) plainBtwClauses.push(c);
  }
  const kept = qClauses.length ? qClauses : effBtw ? plainBtwClauses : [];
  if (!kept.length) return null;
  const finalText = kept.reduce((acc, cur) => acc ? /[。！？；：]$/.test(acc) ? `${acc}${cur}` : `${acc} ${cur}` : cur, "");
  const unquoted = stripQuotes(finalText), probe = unquoted.slice(0, 600);
  const hasConcept = CONCEPT_Q_RE.test(unquoted), hasConfuse = CONFUSE_Q_RE.test(unquoted), hasContrast = CONTRAST_Q_RE.test(unquoted), hasHypo = HYPOTHESIS_Q_RE.test(unquoted);
  const hasBelief = BELIEF_UPDATE_RE.test(unquoted), hasTaste = TASTE_CHECK_RE.test(unquoted);
  if (!effBtw && mode === "journal" && /[；;。)）]$/.test(finalText) && !/[?？]/.test(finalText) && !JOURNAL_END_Q_RE.test(unquoted) && !hasBelief && !hasTaste && !hasCustom && !/^(?:为什么|为啥|为何|没看懂|看不懂|不太懂|解释一下|讲讲|介绍一下)/.test(unquoted)) return null;
  const reasons = [effBtw && "btw", hasCustom && "custom", hasConcept && "concept", hasConfuse && "confuse", hasBelief && "belief", hasTaste && "taste", hasContrast && "contrast", hasHypo && "hypothesis"].filter(Boolean);
  const isP0 = hasConcept || hasConfuse || hasBelief || hasCustom;
  const baseScore = hasCustom ? 85 : hasConcept || hasConfuse ? 80 : hasBelief ? 75 : hasTaste ? 70 : hasContrast || hasHypo ? 60 : 45;
  const suggestedType = customTag || (hasBelief || /(?:原以为|误以为|原来不是|不是.{1,16}而是)/.test(probe) ? "#ct/correction" : hasTaste ? "#ct/check" : hasContrast ? "#ct/contrast" : "#ct/term");
  const conceptHint = hasConcept ? extractConceptHint(finalText, probe, unquoted) : "";
  return { tier: isP0 ? "P0" : "P1", baseScore, score: baseScore + (effBtw ? BTW_WEIGHT_BONUS : 0), isBtw: effBtw, reasons, conceptHint, queryHint: pickQueryHint(finalText, hasConcept, probe, unquoted), suggestedType, text: finalText };
}
function safeLineSrc(relPath, lineStr, lineNo) {
  const bm = /\s\^([\w-]+)\s*$/.exec(lineStr || "");
  return bm && !INTERNAL_ID_RE.test(bm[1]) ? `${relPath}#^${bm[1]}` : `${relPath}#L${lineNo}`;
}
function extractJournalCandidates(relPath, raw, fileDate, { startDate = "", endDate = "", includeAiRounds = false, markerOnly = false, privateRe = null, customRules = null } = {}) {
  const content = String(raw || "");
  if (content.startsWith("---\n") || content.startsWith("---\r\n")) {
    const fmEnd = content.search(/\r?\n---(?:\r?\n|$)/);
    if (fmEnd > 0 && /\bprivate\s*:\s*true\b/.test(content.slice(0, fmEnd))) return [];
  }
  const lines = content.split(/\r?\n/), out = [], ig = customRules?.ignore || [];
  const outOfRange = (d) => startDate && d < startDate || endDate && d > endDate;
  let fence = null, inLayout = false, aiIndent = -1, privIndent = -1, cardIndent = -1, digestMode = false, digestIndent = -1, digestOrigin = "", curDate = fileDate;
  const indentOf2 = (l) => (l.match(/^\s*/)?.[0] || "").replace(/\t/g, "    ").length;
  const collectAnswer = (startIdx, baseIndent, { stopOnMarkers = false } = {}) => {
    const ans = [];
    let k = startIdx + 1, subFence = null, hasPriv = false;
    while (k < lines.length) {
      const nl = lines[k], nfm = /^\s*(`{3,}|~{3,})/.exec(nl);
      if (nfm) {
        subFence = subFence === null ? nfm[1][0] : subFence === nfm[1][0] ? null : subFence;
        k++;
        continue;
      }
      if (!nl.trim()) {
        k++;
        continue;
      }
      if (subFence === null && indentOf2(nl) <= baseIndent) break;
      if (subFence === null && (AI_HEAD_RE.test(nl) || stopOnMarkers && (EXPLICIT_CHILD_RE.test(nl) || CARD_OR_CLOZE_RE.test(nl)))) break;
      if (privateRe && privateRe.test(nl)) hasPriv = true;
      if (subFence === null && BTW_LOG_RE.test(nl)) {
        k++;
        continue;
      }
      ans.push(subFence === null ? nl.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").replace(/\s+\^[\w-]+$/, "").trim() : nl.trimEnd());
      k++;
    }
    return { answer: ans.filter(Boolean).join("\n"), hasPriv, endIdx: k - 1 };
  };
  const push = (seed, line, ln, d, obj) => out.push({
    key: deltaKey(seed),
    projects: [],
    seen: 1,
    src: safeLineSrc(relPath, line, ln),
    date: d,
    answer: "",
    prevAsk: "",
    ...obj
  });
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], fm = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fm) {
      fence = fence === null ? fm[1][0] : fence === fm[1][0] ? null : fence;
      continue;
    }
    if (fence !== null) continue;
    if (markerOnly) {
      const hdm = /^#{1,4}\s*(?:\[\[)?(\d{4})[-_](\d{2})[-_](\d{2})/.exec(line);
      if (hdm) {
        curDate = `${hdm[1]}-${hdm[2]}-${hdm[3]}`;
        cardIndent = -1;
        continue;
      }
    }
    if (/<!--\s*agent-deck:layout:start\s*-->/i.test(line)) {
      inLayout = true;
      continue;
    }
    if (/<!--\s*agent-deck:layout:end\s*-->/i.test(line)) {
      inLayout = false;
      aiIndent = -1;
      privIndent = -1;
      cardIndent = -1;
      continue;
    }
    if (inLayout && !includeAiRounds && !markerOnly) continue;
    const isList = /^\s*(?:[-*+]|\d+[.)])\s+/.test(line), w = indentOf2(line);
    if (privIndent >= 0) {
      if (!line.trim() || w > privIndent) continue;
      privIndent = -1;
    }
    if (privateRe && isList && privateRe.test(line)) {
      privIndent = w;
      continue;
    }
    if (cardIndent >= 0) {
      if (!line.trim() || w > cardIndent) continue;
      cardIndent = -1;
    }
    if (!markerOnly && aiIndent >= 0) {
      if (isList && w > aiIndent) {
        if (includeAiRounds && !outOfRange(curDate)) {
          const rm = AI_ROUND_RE.exec(line), cls2 = rm && classifyQuestion(rm[1], { mode: "transcript", customRules });
          if (cls2) push(`ai
${relPath}
${cls2.text}`, line, i + 1, curDate, {
            tier: cls2.tier,
            baseScore: cls2.baseScore,
            score: cls2.score,
            isBtw: cls2.isBtw,
            source: "journal:ai-round",
            reasons: cls2.reasons,
            conceptHint: cls2.conceptHint,
            query: cls2.queryHint,
            text: redactText(cls2.text, 600),
            answer: redactText(rm[2] || "", 400),
            suggestedType: cls2.suggestedType
          });
        }
        continue;
      }
      if (!isList && line.trim() && w > 0) continue;
      aiIndent = -1;
    }
    if (!markerOnly && inLayout) {
      if (!outOfRange(curDate) && isList && AI_HEAD_RE.test(line)) aiIndent = w;
      continue;
    }
    if (!markerOnly) {
      if (digestMode && (isList && w <= digestIndent || !isList && /^\S/.test(line))) digestMode = false;
      const dh = DIGEST_HEAD_RE.exec(line);
      if (dh) {
        digestMode = true;
        digestIndent = w;
        const om = /\[\[(\d{4})_(\d{2})_(\d{2})\]\]/.exec(dh[1]);
        digestOrigin = om ? `${om[1]}-${om[2]}-${om[3]}` : "";
        continue;
      }
      if (digestMode && isList && w > digestIndent) {
        const wantDate = digestOrigin || curDate;
        if (!outOfRange(wantDate)) {
          const qText = line.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").replace(/\s+\^[\w-]+$/, "").trim();
          const sub = collectAnswer(i, w);
          if (!sub.hasPriv && qText.length >= 4 && !(ig.length && matchCustomRule(qText, ig))) push(`digest
${relPath}
${qText}`, line, i + 1, wantDate, {
            tier: "P0",
            baseScore: 90,
            score: 90,
            isBtw: false,
            source: "journal:digest",
            reasons: ["digest"],
            query: pickQueryHint(qText, false, qText, qText),
            text: redactText(qText, 600),
            answer: redactText(sub.answer, 400),
            suggestedType: "#ct/term"
          });
          i = sub.endIdx;
        }
        continue;
      }
    }
    if (outOfRange(curDate) || !isList) continue;
    if (AI_HEAD_RE.test(line)) {
      if (markerOnly) {
        const dm = /(\d{4})[-_](\d{2})[-_](\d{2})/.exec(line);
        if (dm) curDate = `${dm[1]}-${dm[2]}-${dm[3]}`;
      } else aiIndent = w;
      continue;
    }
    if (CARD_OR_CLOZE_RE.test(line)) {
      cardIndent = w;
      continue;
    }
    if (BTW_LOG_RE.test(line)) continue;
    const body = stripPrefixes(line), termM = TERM_FIX_RE.exec(body), verifyM = VERIFY_OK_RE.exec(body), pinM = PIN_MARK_RE.exec(body);
    const isQMark = /^\s*(?:[-*+]|\d+[.)])\s+❓(?:\s|$)/.test(line), isAns = /^\s*(?:[-*+]|\d+[.)])\s+✍️\s*答[：:]/.test(line);
    if (termM || verifyM || pinM || isQMark || isAns) {
      if (ig.length && matchCustomRule(body, ig)) continue;
      const baseScore = isAns ? 65 : 100, cleanBody = pinM ? pinM[1].trim() : body;
      const sub = collectAnswer(i, w, { stopOnMarkers: true });
      if (!sub.hasPriv) push(`marker
${relPath}
${cleanBody}`, line, i + 1, curDate, {
        tier: isAns ? "P1" : "P0",
        baseScore,
        score: baseScore,
        isBtw: false,
        source: markerOnly ? "deck:done" : "journal:marker",
        reasons: [termM ? "termFix" : verifyM || pinM ? "verify" : isQMark ? "qMark" : "userAns"],
        query: termM ? termM[1].trim() : pickQueryHint(cleanBody, false, cleanBody, cleanBody),
        text: redactText(cleanBody, 600),
        answer: redactText(sub.answer, 400),
        suggestedType: termM ? "#ct/correction" : verifyM || pinM ? "#ct/check" : "#ct/term"
      });
      i = sub.endIdx;
      continue;
    }
    if (markerOnly) continue;
    const cls = classifyQuestion(body, { mode: "journal", customRules });
    if (cls) {
      const sub = collectAnswer(i, w, { stopOnMarkers: true });
      if (!sub.hasPriv) push(`jq
${relPath}
${cls.text}`, line, i + 1, curDate, {
        tier: cls.tier,
        baseScore: cls.baseScore,
        score: cls.score,
        isBtw: cls.isBtw,
        source: "journal:question",
        reasons: cls.reasons,
        conceptHint: cls.conceptHint,
        query: cls.queryHint,
        text: redactText(cls.text, 600),
        answer: redactText(sub.answer, 400),
        suggestedType: cls.suggestedType
      });
      i = sub.endIdx;
    }
  }
  return out;
}
function parseDreamMemoryCandidate(relPath, raw, { memoryStart = "", endDate = "", privateRe = null } = {}) {
  const fmM = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(String(raw || ""));
  if (!fmM) return null;
  const fm = fmM[1], body = fmM[2].trim();
  if (!body || /^\s*private\s*:\s*true\b/m.test(fm) || privateRe && privateRe.test(raw)) return null;
  const status = /^\s*status\s*:\s*([^\r\n]+)/m.exec(fm)?.[1]?.trim().toLowerCase() || "";
  if (status === "rejected" || status === "superseded") return null;
  const verdict = /^\s*verdict\s*:\s*([^\r\n]+)/m.exec(fm)?.[1]?.trim().toLowerCase() || "";
  const kind = /^\s*kind\s*:\s*([^\r\n]+)/m.exec(fm)?.[1]?.trim().toLowerCase() || "", isRefuted = verdict === "refuted";
  if (!isRefuted && kind !== "lesson" && kind !== "pattern") return null;
  const d = /^\s*(?:statusAt|updatedAt|createdAt|date)\s*:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(fm)?.[1] || "";
  if (d && (memoryStart && d < memoryStart || endDate && d > endDate)) return null;
  const proj = /^\s*project\s*:\s*["']?([^"'\r\n]+)["']?/m.exec(fm)?.[1]?.trim() || "";
  const id = /^\s*id\s*:\s*["']?([^"'\r\n]+)["']?/m.exec(fm)?.[1]?.trim() || deltaKey(`dream
${relPath}`);
  const bodyLines = body.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  const firstLine = (bodyLines[0] || body).replace(/^(?:[-*+]|\d+[.)])\s+/, "").trim();
  if (!isRefuted && DREAM_AI_CODE_RE.test(firstLine)) return null;
  const restAns = bodyLines.slice(1).map((l) => l.replace(/^(?:[-*+]|\d+[.)])\s+/, "").trim()).filter(Boolean).join("\n");
  const baseScore = isRefuted ? 100 : 35;
  return {
    key: id,
    tier: isRefuted ? "P0" : "P2",
    baseScore,
    score: baseScore,
    isBtw: false,
    source: "dream",
    reasons: [isRefuted ? "refuted" : "dream"],
    projects: proj ? [proj] : [],
    seen: 1,
    src: `${relPath}#L1`,
    date: d || endDate,
    query: pickQueryHint(firstLine, false, firstLine, firstLine),
    text: redactText(firstLine, 600),
    answer: redactText(restAns, 400),
    prevAsk: "",
    suggestedType: isRefuted ? "#ct/correction" : "#ct/check"
  };
}
function parseDismissedKeys(raw) {
  const out = /* @__PURE__ */ new Set();
  for (const line of String(raw || "").split(/\r?\n/)) {
    const m = DISMISSED_RE.exec(line);
    if (m) out.add(m[2]);
  }
  return out;
}
function normalizeDeltaText(raw) {
  return String(raw || "").split(/\r?\n/)[0].replace(/<!--[\s\S]*?-->/g, " ").replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, "").replace(/^\s*(?:\[\[[^\]\n]+\]\]\s+)+(?=\S)/, "").replace(/\[\[(?:[^\]|\n]+\|)?([^\]]+)\]\]/g, "$1").replace(/\s*#(?:ct\/[a-z0-9-]+|card|flashcard|reversed)(?:-[\w-]+|\/reverse)?(?![\w-])/gi, " ").replace(/\s*\^[\w-]+\s*$/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
}
function parsePendingNorms(raw) {
  const out = /* @__PURE__ */ new Set();
  for (const seg of splitFenceSegments(raw)) {
    if (seg.fenced) continue;
    for (const line of seg.lines) {
      if (!/^\s*(?:[-*+]|\d+[.)])\s+/.test(line)) continue;
      const norm = normalizeDeltaText(line);
      if (norm.length >= 6) out.add(norm);
    }
  }
  return out;
}
function parsePendingKeys(raw) {
  const out = /* @__PURE__ */ new Set();
  for (const seg of splitFenceSegments(raw)) {
    if (seg.fenced) continue;
    for (const line of seg.lines) {
      if (!line.includes("<!--")) continue;
      const k = parseCwMeta(line).key;
      if (k) out.add(k);
    }
  }
  return out;
}
function rankAndDedupeCandidates(rawItems, { dismissedKeys = /* @__PURE__ */ new Set(), pendingKeys = /* @__PURE__ */ new Set(), pendingNorms = null, promotedKeys = /* @__PURE__ */ new Set(), alphaProfile = null, topologyProfile = null, existingCards = [], maxCandidates = 20, dreamQuota = 3 } = {}) {
  let skippedDismissed = 0, skippedPromoted = 0, skippedPending = 0, skippedRetired = 0;
  const filtered = [];
  for (const it of rawItems || []) {
    if (!it?.key) continue;
    if (dismissedKeys.has(it.key)) {
      skippedDismissed++;
      continue;
    }
    if (promotedKeys.has(it.key)) {
      skippedPromoted++;
      continue;
    }
    if (pendingKeys.has(it.key) || pendingNorms && pendingNorms.has(normalizeDeltaText(it.text))) {
      skippedPending++;
      continue;
    }
    if (alphaProfile?.obsoleteKeys?.has(it.key)) {
      skippedRetired++;
      continue;
    }
    filtered.push({ ...it, _tok: tokenize(it.text), _dates: new Set(it.date ? [it.date] : []) });
  }
  const cmp = (a, b) => b.score - a.score || (b.isBtw ? 1 : 0) - (a.isBtw ? 1 : 0) || String(b.date || "").localeCompare(String(a.date || "")) || String(a.key).localeCompare(String(b.key));
  filtered.sort(cmp);
  const deduped = [], byKey = /* @__PURE__ */ new Map(), byTok = /* @__PURE__ */ new Map();
  for (const it of filtered) {
    let dupIdx = byKey.has(it.key) ? byKey.get(it.key) : Infinity;
    if (it._tok.size >= 2) {
      const candHits = /* @__PURE__ */ new Set();
      for (const tk of it._tok) {
        const list = byTok.get(tk);
        if (!list) continue;
        for (let j = 0; j < list.length; j++) {
          const idx = list[j];
          if (idx < dupIdx) candHits.add(idx);
        }
      }
      for (const idx of candHits) {
        if (idx >= dupIdx) continue;
        const ex = deduped[idx];
        if (Math.min(it._tok.size, ex._tok.size) * 100 < Math.max(it._tok.size, ex._tok.size) * 65) continue;
        if (jaccard(it._tok, ex._tok) >= 0.65) dupIdx = idx;
      }
    }
    const dup = dupIdx < deduped.length ? deduped[dupIdx] : null;
    if (!dup) {
      const idx = deduped.length;
      deduped.push(it);
      if (!byKey.has(it.key)) byKey.set(it.key, idx);
      for (const tk of it._tok) {
        let list = byTok.get(tk);
        if (!list) byTok.set(tk, list = []);
        list.push(idx);
      }
      continue;
    }
    dup.isBtw = Boolean(dup.isBtw || it.isBtw);
    for (const r of it.reasons || []) if (!dup.reasons.includes(r)) dup.reasons.push(r);
    for (const pr of it.projects || []) if (!dup.projects.includes(pr)) dup.projects.push(pr);
    if (it.date) dup._dates.add(it.date);
    dup.seen = Math.max(dup.seen || 1, dup._dates.size);
    dup.baseScore = Math.max(dup.baseScore || 0, it.baseScore || 0);
    dup.score = Math.min(130, dup.baseScore + (dup.isBtw ? BTW_WEIGHT_BONUS : 0) + Math.min(3, Math.max(0, dup.seen - 1)) * 10);
    if (!dup.answer && it.answer) dup.answer = it.answer;
    if (!dup.prevAsk && it.prevAsk) dup.prevAsk = it.prevAsk;
    if (!dup.parentTitle && it.parentTitle) {
      dup.parentTitle = it.parentTitle;
      dup.parentSid = it.parentSid || dup.parentSid || "";
    }
    if (dup.tier !== "P0" && it.tier === "P0") dup.tier = "P0";
  }
  if (alphaProfile) {
    for (const c of deduped) {
      const sig = scoreAlphaSignal(c, alphaProfile);
      if (sig.bonus > 0) {
        if (!c.reasons.includes("alpha")) c.reasons.push("alpha");
        c.alphaHits = sig.helpedHits;
        c.score = Math.min(145, c.score + sig.bonus);
      } else if (sig.bonus < 0) {
        c.score = Math.max(5, c.score + sig.bonus);
      }
    }
  }
  if (topologyProfile) {
    for (const c of deduped) {
      const sig = scoreTopologySignal(c, topologyProfile);
      if (sig.bonus > 0) {
        if (sig.reason && !c.reasons.includes(sig.reason)) c.reasons.push(sig.reason);
        c.score = Math.min(155, c.score + sig.bonus);
      } else if (sig.bonus < 0) {
        if (sig.reason && !c.reasons.includes(sig.reason)) c.reasons.push(sig.reason);
        c.saturated = true;
        c.score = Math.max(5, c.score + sig.bonus);
      }
    }
  }
  deduped.sort(cmp);
  const p2 = deduped.filter((c) => c.tier === "P2"), primary = deduped.filter((c) => c.tier !== "P2");
  const dreamSlots = Math.min(dreamQuota, p2.length, maxCandidates);
  const picked = [...primary.slice(0, Math.max(0, maxCandidates - dreamSlots)), ...p2.slice(0, dreamSlots)];
  const indexed = picked.length && existingCards.length ? indexExistingCards(existingCards) : [];
  const clean = picked.map(({ _tok, _dates, ...c }) => {
    const hit = indexed.length ? findExistingCardMatch(c, _tok, indexed) : null;
    return { ...c, hasCard: !!hit, existingCardRef: hit ? hit.ref : "", existingCardText: hit ? hit.card.text : "", existingCardMatch: hit ? hit.matchKind : "" };
  });
  return { candidates: clean, stats: { totalRaw: (rawItems || []).length, skippedDismissed, skippedPromoted, skippedPending, skippedRetired } };
}

// src/host/anki.js
var import_obsidian = require("obsidian");
var ANKI_PLUGIN_IDS = ["flashcards-obsidian", "obsidian-to-anki"];
function shouldProbeAnki({ mobile, schedulerMode, ankiPrompt } = {}) {
  return !mobile && schedulerMode !== "anki" && !ankiPrompt;
}
function hasAnkiVaultHint({ manifests, files, getCache, relayUrl } = {}) {
  if (String(relayUrl || "").trim()) return true;
  for (const id of ANKI_PLUGIN_IDS) {
    if (manifests && id in manifests) return true;
  }
  if (files && getCache) {
    for (const f of files) {
      const fc = getCache(f)?.frontmatter?.flashcards;
      if (fc && typeof fc === "object") return true;
    }
  }
  return false;
}
var AnkiClient = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.rpcOn = void 0;
    this.dueCache = null;
    this.reviewDaysCache = null;
    this.reviewDaysLoading = false;
    this.pacingCache = null;
    this.pacingLoading = false;
    this.leechCache = null;
    this._nidCache = /* @__PURE__ */ new WeakMap();
    this.syncTimer = null;
  }
  invalidateDue() {
    this.dueCache = null;
    this.leechCache = null;
    this._openNotesFailAt = 0;
  }
  invalidateReviewDays() {
    this.reviewDaysCache = null;
  }
  flushPending() {
    if (this.syncTimer) this.sync();
  }
  scheduleSync() {
    const p = this.plugin;
    if (p.mobile || !p.settings.ankiAutoSync) return;
    clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => this.sync(), SYNC_DEBOUNCE_MS);
  }
  async sync() {
    clearTimeout(this.syncTimer);
    this.syncTimer = null;
    try {
      const r = await withTimeout(
        (0, import_obsidian.requestUrl)({
          url: this.plugin.settings.ankiUrl,
          method: "POST",
          contentType: "application/json",
          body: JSON.stringify({ action: "sync", version: 6 })
        }),
        ANKI_SYNC_TIMEOUT_MS,
        "timeout"
      );
      if (r.json?.error) throw new Error(r.json.error);
    } catch (e) {
      if (!this.plugin?._unloaded) new import_obsidian.Notice(t("ankiSyncFail", { e: e.message || e }), 8e3);
    }
  }
  // 作答写进 Anki，带上用时（秒）；false = Anki 里没这张卡。新版 AnkiConnect（有 /api/v1）的老接口 answerCards 不转用时，
  // 所以先走新接口（scheduling.predict 拿状态令牌，scheduling.answer 带 elapsedMs）；没有新接口的老版用 answerCards 的 duration（要打补丁才认）
  async answerCard(cid, ease, dur) {
    if (this.rpcOn !== false) {
      try {
        const { stateToken } = await this.rpc("scheduling.predict", { cardId: String(cid) });
        await this.rpc("scheduling.answer", {
          cardId: String(cid),
          rating: ["again", "hard", "good", "easy"][ease - 1],
          stateToken,
          elapsedMs: Math.round(dur * 1e3)
        });
        this.rpcOn = true;
        return true;
      } catch (e) {
        if (e.type === "notFound") return false;
        if (!e.noRpc) throw e;
        this.rpcOn = false;
      }
    }
    const ok = await this.anki("answerCards", { answers: [{ cardId: cid, ease, duration: dur }] });
    return !!ok?.[0];
  }
  async rpc(method, params) {
    const r = await withTimeout(
      (0, import_obsidian.requestUrl)({
        url: trimSlash(this.plugin.settings.ankiUrl) + "/api/v1",
        method: "POST",
        contentType: "application/json",
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        throw: false
      }),
      ANKI_TIMEOUT_MS,
      "Anki timeout"
    );
    let j = null;
    try {
      j = r.json;
    } catch {
    }
    if (j?.jsonrpc !== "2.0") throw Object.assign(new Error("AnkiConnect has no /api/v1"), { noRpc: true });
    if (j.error) throw Object.assign(new Error(j.error.message), { type: j.error.data?.type });
    return j.result;
  }
  async anki(action, params = {}) {
    if (this.plugin.mobile) throw new Error("AnkiConnect is desktop only");
    const r = await withTimeout(
      (0, import_obsidian.requestUrl)({
        url: this.plugin.settings.ankiUrl,
        method: "POST",
        contentType: "application/json",
        body: JSON.stringify({ action, version: 6, params })
      }),
      ANKI_TIMEOUT_MS,
      "Anki timeout"
    );
    if (r.json?.error) throw new Error(r.json.error);
    return r.json?.result;
  }
  async probeVersion(timeoutMs = ANKI_PROBE_TIMEOUT_MS) {
    if (this.plugin.mobile) return false;
    const url = String(this.plugin.settings.ankiUrl || "").trim();
    if (!url) return false;
    try {
      const r = await withTimeout(
        (0, import_obsidian.requestUrl)({
          url,
          method: "POST",
          contentType: "application/json",
          body: JSON.stringify({ action: "version", version: 6 })
        }),
        timeoutMs,
        "Anki probe timeout"
      );
      const j = r?.json;
      return !j?.error && typeof j?.result === "number";
    } catch {
      return false;
    }
  }
  // 块对应的 Anki 笔记：Flashcards 把「块 id → nid」记在笔记属性 flashcards 里；块 id 在块首行末尾，或紧跟在块后面单独一行（^q-xxxx）
  nidOf(it) {
    const c = this.plugin.app.metadataCache.getFileCache(it.file) || null;
    const hit = this._nidCache.get(it);
    if (hit && hit.c === c) return hit.nid;
    const fc = c?.frontmatter?.flashcards;
    let nid = null;
    if (fc && typeof fc === "object") {
      for (const x of rankedBlockIds(it, c)) {
        const e = fc[x.id] || fc[x.id.toLowerCase()];
        if (e?.nid) {
          nid = Number(e.nid);
          break;
        }
      }
    }
    this._nidCache.set(it, { c, nid });
    return nid;
  }
  // 逾期分档：到期超过 1 / 7 / 30 天的笔记记 1 / 2 / 3 档（AnkiConnect 不直接给逾期天数）
  async lateNotes() {
    const late = /* @__PURE__ */ new Map();
    const sets = await Promise.all([1, 7, 30].map((d) => this.anki("findNotes", { query: `is:due ${ANKI_LIVE} prop:due<=-${d}` })));
    sets.forEach((ids, i) => ids.forEach((x) => late.set(x, i + 1)));
    return late;
  }
  // 现在能答的卡所属的笔记：due 今天到期的，open 到期的加新卡，late 逾期分档（两分钟内复用）；手机上按快照，去掉快照之后已经在哪台设备上答过的，没有快照返回 null
  async openNotes() {
    const p = this.plugin;
    if (p.mobile) {
      const snap = p.sync.snap;
      if (!snap) return null;
      const due = /* @__PURE__ */ new Set(), open = /* @__PURE__ */ new Set();
      for (const [nid, cids] of Object.entries(snap.notes)) {
        if (p.sync.answeredSince(cids)) continue;
        if (cids.some((c) => snap.due.has(c))) due.add(Number(nid));
        if (cids.some((c) => snap.due.has(c) || snap.new.has(c))) open.add(Number(nid));
      }
      return { due, open, late: new Map(Object.entries(snap.late || {}).map(([nid, x]) => [Number(nid), x])) };
    }
    if (this.dueCache && Date.now() - this.dueCache.at < DUE_TTL_MS) return this.dueCache.notes;
    if (this._openNotesFailAt && Date.now() - this._openNotesFailAt < 15e3) return this.dueCache?.notes || null;
    if (this._openNotesPromise) return this._openNotesPromise;
    this._openNotesPromise = (async () => {
      try {
        const [due, nw, late] = await Promise.all([
          this.anki("findNotes", { query: `is:due ${ANKI_LIVE}` }),
          this.anki("findNotes", { query: `is:new ${ANKI_LIVE}` }),
          this.lateNotes()
        ]);
        this._openNotesFailAt = 0;
        this.dueCache = { at: Date.now(), notes: { due: new Set(due), open: /* @__PURE__ */ new Set([...due, ...nw]), late } };
        return this.dueCache.notes;
      } catch (e) {
        this._openNotesFailAt = Date.now();
        throw e;
      } finally {
        this._openNotesPromise = null;
      }
    })();
    return this._openNotesPromise;
  }
  async leechNoteKeys(lt, allowRpc = false) {
    if (!lt || lt <= 0) return /* @__PURE__ */ new Set();
    if (this.plugin.mobile) {
      const snap = this.plugin.sync.snap;
      if (!snap?.lapses || !snap?.notes) return /* @__PURE__ */ new Set();
      const leechCids = /* @__PURE__ */ new Set();
      for (const [cid, n] of Object.entries(snap.lapses)) {
        if (Number(n) >= lt) leechCids.add(Number(cid));
      }
      const out = /* @__PURE__ */ new Set();
      if (!leechCids.size) return out;
      for (const [nid, cids] of Object.entries(snap.notes)) {
        if (Array.isArray(cids) && cids.some((c) => leechCids.has(Number(c)))) out.add(Number(nid));
      }
      return out;
    }
    if (this.leechCache && this.leechCache.lt === lt && Date.now() - this.leechCache.at < DUE_TTL_MS) return this.leechCache.set;
    if (!allowRpc) return /* @__PURE__ */ new Set();
    try {
      const ids = await this.anki("findNotes", { query: `prop:lapses>=${lt} ${ANKI_LIVE}` });
      const set = new Set((ids || []).map(Number));
      this.leechCache = { at: Date.now(), lt, set };
      return set;
    } catch {
      return /* @__PURE__ */ new Set();
    }
  }
  // 卡片状态的说法；复习卡的「还有几天」用 Anki 搜索 prop:due<=k 二分出来（AnkiConnect 不直接给日期）
  async cardState(card) {
    if (card.queue === -1) return t("suspended");
    if (card.queue < -1) return t("buried");
    if (card.queue === 0) return t("isNew");
    if (card._due) return card.queue === 2 ? t("dueToday") : t("learning");
    if (card.queue !== 2) return t("learning");
    let lo = 1, hi = Math.max(2, card.interval * 2 + 30), left = null;
    try {
      if ((await this.anki("findCards", { query: `cid:${card.cardId} prop:due<=${hi}` })).length) {
        while (lo < hi) {
          const mid = lo + hi >> 1;
          if ((await this.anki("findCards", { query: `cid:${card.cardId} prop:due<=${mid}` })).length) hi = mid;
          else lo = mid + 1;
        }
        left = lo;
      }
    } catch {
    }
    return left != null ? t("inDays", { n: left }) : t("interval", { n: card.interval });
  }
  // 最近 14 天每天在 Anki 里复习了几张（5 分钟内复用）：电脑上问 Anki，手机上看快照
  async reviewDays() {
    const c = this.reviewDaysCache;
    if (c && Date.now() - c.at < REVIEW_DAYS_TTL_MS) return !!c.map;
    if (this.reviewDaysLoading) return false;
    this.reviewDaysLoading = true;
    try {
      if (this.plugin.mobile) {
        this.reviewDaysCache = { at: Date.now(), map: this.plugin.sync.snap?.byDay || null };
        return !!this.plugin.sync.snap;
      }
      this.reviewDaysCache = { at: Date.now(), map: Object.fromEntries(await this.anki("getNumCardsReviewedByDay")) };
      return true;
    } catch {
      this.reviewDaysCache = { at: Date.now() - (REVIEW_DAYS_TTL_MS - 30 * 1e3), map: null };
      return false;
    } finally {
      this.reviewDaysLoading = false;
    }
  }
  async suspendNote(nid) {
    const ids = await this.anki("findCards", { query: `nid:${nid}` });
    if (!ids?.length) return { suspendedIds: [], undo: async () => true };
    const info = await this.anki("cardsInfo", { cards: ids });
    const activeIds = (info || []).filter((x) => x.queue !== -1).map((x) => x.cardId);
    if (activeIds.length) {
      await this.anki("suspend", { cards: activeIds });
      this.invalidateDue();
    }
    return {
      suspendedIds: activeIds,
      undo: async () => {
        if (activeIds.length) {
          await this.anki("unsuspend", { cards: activeIds });
          this.invalidateDue();
        }
        return true;
      }
    };
  }
  async suspendCard(cardId) {
    await this.anki("suspend", { cards: [cardId] });
    this.invalidateDue();
    return {
      undo: async () => {
        await this.anki("unsuspend", { cards: [cardId] });
        this.invalidateDue();
        return true;
      }
    };
  }
  hasFreshPacingCache() {
    return !!(this.pacingCache && Date.now() - this.pacingCache.at < PACING_TTL_MS);
  }
  async recentAddedCount(vaultNids) {
    if (this.plugin.mobile) return null;
    if (this.hasFreshPacingCache()) return this.pacingCache.count;
    const c = this.pacingCache;
    if (this.pacingLoading) return c?.count ?? null;
    this.pacingLoading = true;
    try {
      const ids = await this.anki("findCards", { query: "added:14" });
      if (!ids?.length) {
        this.pacingCache = { at: Date.now(), count: 0 };
        return 0;
      }
      const info = await this.anki("cardsInfo", { cards: ids });
      const nids = /* @__PURE__ */ new Set();
      for (const card of info || []) {
        const nid = Number(card.note);
        if (nid && (!vaultNids || vaultNids.has(nid))) nids.add(nid);
      }
      this.pacingCache = { at: Date.now(), count: nids.size };
      return nids.size;
    } catch {
      this.pacingCache = { at: Date.now() - (PACING_TTL_MS - 60 * 1e3), count: null };
      return null;
    } finally {
      this.pacingLoading = false;
    }
  }
};

// src/host/bridges.js
function getAgentDeckPlugin(plugin) {
  return !plugin?.mobile && plugin?.app?.plugins?.plugins?.["agent-deck"] || null;
}
function getAgentDeckQuestionsApi(plugin) {
  const ad = getAgentDeckPlugin(plugin);
  return typeof ad?.api?.getRecentQuestions === "function" ? ad.api.getRecentQuestions : null;
}
function getTutorDelegator(plugin) {
  const ad = getAgentDeckPlugin(plugin);
  return typeof ad?.api?.delegate === "function" ? ad.api.delegate : null;
}
async function openAgentDeckSession(app, client, sid) {
  const ad = app?.plugins?.plugins?.["agent-deck"];
  if (typeof ad?.api?.openSession !== "function" || !sid || sid === "history" || sid === "side") return false;
  const agent = client === "agy" ? "antigravity" : client;
  try {
    await ad.api.openSession(agent, sid);
    return true;
  } catch {
    return false;
  }
}
function getAgentDeckFolders(plugin) {
  const ad = getAgentDeckPlugin(plugin);
  const cfgDream = trimSlashes(ad?.settings?.dream?.dir || ad?.settings?.dream?.memoryDir || ad?.settings?.memoryDir || "");
  const cfgDone = trimSlashes(ad?.settings?.doneDir || ad?.settings?.archiveDir || "");
  const doneFileDir = String(ad?.settings?.doneFile || "").includes("/") ? trimSlashes(String(ad.settings.doneFile).split("/").slice(0, -1).join("/")) : "";
  return {
    dream: [...new Set([cfgDream, "Agent Deck/记忆", "Agent Deck/memories"].filter(Boolean))],
    done: [...new Set([cfgDone, doneFileDir, "Agent Deck/done"].filter(Boolean))]
  };
}
function getSpiralPlugin(plugin) {
  return plugin?.app?.plugins?.plugins?.["nautilus-spiral"] || null;
}
function getSemanticEmbedder(plugin) {
  if (plugin?.mobile) return null;
  const plugins = plugin?.app?.plugins?.plugins;
  if (!plugins) return null;
  const hit = plugins[SB_ID] || Object.values(plugins).find((x) => typeof x?.embedCached === "function");
  return typeof hit?.embedCached === "function" ? hit : null;
}

// src/host/subjects.js
function parseSubjects(text) {
  return splitLines(text).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^([^：:]+)[：:](.*)$/);
    if (!m) return null;
    const [links, folders] = m[2].split("|");
    return {
      name: m[1].trim(),
      links: new Set(split(links).map((x) => x.toLowerCase())),
      folders: split(folders).map(trimSlash)
    };
  }).filter(Boolean);
}
var SubjectIndex = class {
  constructor(plugin) {
    this.plugin = plugin;
    this._subsText = null;
    this._subsSig = "";
    this._subs = [];
    this._subjMap = null;
    this._subjMapSig = "";
    this._subjMapLoaded = false;
    this._classifying = false;
    this._lastClassifyRev = "";
    this._cache = /* @__PURE__ */ new WeakMap();
  }
  list() {
    const raw = this.plugin.settings.subjects;
    if (this._subsText !== raw) {
      this._subsText = raw;
      this._subsSig = fnv(raw);
      this._subs = parseSubjects(raw);
    }
    return this._subs;
  }
  sig() {
    this.list();
    return this._subsSig;
  }
  ruleSubject(it) {
    for (const x of this.list()) {
      if (it.links?.some((n) => x.links.has(n))) return x.name;
      if (x.folders.some((d) => it.file.path.startsWith(d + "/"))) return x.name;
    }
    return null;
  }
  subjectKey(it) {
    return fnv(cardText(it.text));
  }
  of(it) {
    const p = this.plugin;
    const sig = this.sig();
    const snap = p.sync.snap;
    const hit = this._cache.get(it);
    if (hit && hit.sig === sig && hit.snap === snap) return hit.val;
    let s = this.ruleSubject(it);
    if (!s) {
      let saved;
      if (p.mobile) {
        saved = snap?.subjSig === sig ? snap.subj : null;
      } else {
        if (!this._subjMapLoaded || this._subjMapSig !== sig) {
          this._subjMap = p.lsGet("subj");
          this._subjMapSig = sig;
          this._subjMapLoaded = true;
        }
        saved = this._subjMap?.sig === sig ? this._subjMap.map : null;
      }
      s = saved?.[this.subjectKey(it)] || null;
    }
    const val = s || t("other");
    this._cache.set(it, { sig, snap, val });
    return val;
  }
  // 从卡片里推荐学科：候选是卡片本身或母块链到的页、卡片所在的顶层文件夹；每轮挑覆盖「还没归类」的卡最多的那个，覆盖太少就停，最多 8 门
  async suggest() {
    const p = this.plugin, mc = p.app.metadataCache, used = this.list();
    const items = (await p.poolService.allKnowledge()).filter((it) => !it.lang);
    const covered = new Set(items.filter((it) => this.ruleSubject(it)));
    const daily = p.poolService.dailyCfg().folder.split("/")[0];
    const caseOf = /* @__PURE__ */ new Map();
    for (const m of Object.values(mc.unresolvedLinks || {})) {
      for (const k of Object.keys(m)) {
        const n = k.split("/").pop();
        caseOf.set(n.toLowerCase(), n);
      }
    }
    const cand = /* @__PURE__ */ new Map();
    const add = (key, name, line, it) => {
      if (/[:：|,，]/.test(name)) return;
      let c = cand.get(key);
      if (!c) cand.set(key, c = { line, cards: /* @__PURE__ */ new Set() });
      c.cards.add(it);
    };
    for (const it of items) {
      for (const l of it.links || []) {
        if (used.some((x) => x.links.has(l))) continue;
        const f = mc.getFirstLinkpathDest(l, it.file.path);
        if (f && p.poolService.journalDate(f)) continue;
        const name = f?.basename || caseOf.get(l) || l;
        add("l:" + l, name, `${name}：${name}`, it);
      }
      const top = it.file.path.includes("/") ? it.file.path.split("/")[0] : "";
      if (top && top !== daily && !used.some((x) => x.folders.includes(top))) {
        add("f:" + top, top, `${top}：| ${top}`, it);
      }
    }
    const out = [], min = Math.max(3, Math.ceil(items.length * 0.02));
    while (out.length < 8) {
      let best = null, gain = 0;
      for (const [k, c2] of cand) {
        let g = 0;
        for (const it of c2.cards) if (!covered.has(it)) g++;
        if (g > gain) {
          gain = g;
          best = k;
        }
      }
      if (!best || gain < min) break;
      const c = cand.get(best);
      out.push(c.line);
      for (const it of c.cards) covered.add(it);
      cand.delete(best);
    }
    return out;
  }
  // 没挂上学科双链、也不在学科文件夹里的卡：找 7 张最像的已归类的卡投票，最像的那张不够像（余弦 < 0.62）就算「其他」
  // 向量借第二大脑的（任何提供 embedCached(texts) 的插件都行）；没装就只按规则归
  async classify({ scheduled = false } = {}) {
    const p = this.plugin;
    if (p.mobile || !this.list().length || this._classifying) return;
    const sb = getSemanticEmbedder(p);
    if (!sb) return;
    const sig = this.sig();
    const schedRev = `${sig}|${p.poolService?.cache?.at || 0}|${p._vaultEditRev || 0}`;
    if (scheduled && this._lastClassifyRev === schedRev) return;
    this._classifying = true;
    try {
      let saved = p.lsGet("subj");
      if (!saved || saved.sig !== sig) saved = { sig, map: {} };
      const items = (await p.poolService.allKnowledge()).filter((it) => !it.lang);
      const labeled = [], lab = [], todo = [], todoKeys = [], validUnlabeled = /* @__PURE__ */ new Set();
      for (const it of items) {
        const rule = this.ruleSubject(it);
        if (rule) {
          labeled.push(it);
          lab.push(rule);
        } else {
          const key = this.subjectKey(it);
          validUnlabeled.add(key);
          if (!(key in saved.map)) {
            todo.push(it);
            todoKeys.push(key);
          }
        }
      }
      let pruned = false;
      for (const k of Object.keys(saved.map)) {
        if (!validUnlabeled.has(k)) {
          delete saved.map[k];
          pruned = true;
        }
      }
      if (!todo.length || !labeled.length) {
        if (pruned) {
          p.lsSet("subj", saved);
          this._subjMap = saved;
          this._subjMapSig = sig;
          this._subjMapLoaded = true;
        }
        this._lastClassifyRev = `${sig}|${p.poolService?.cache?.at || 0}|${p._vaultEditRev || 0}`;
        return;
      }
      const textOf = (it) => (it.ctx.map((c) => c.text).join(" › ") + "\n" + plain(cardText(it.text))).slice(0, 1200);
      const L = await sb.embedCached(labeled.map(textOf)), U = await sb.embedCached(todo.map(textOf));
      if (!L || !U) return;
      for (let i = 0; i < U.length; i++) {
        if (i > 0 && i % 32 === 0) await sleep(0);
        const u = U[i], key = todoKeys[i];
        if (!u) continue;
        const top = [];
        for (let j = 0; j < L.length; j++) {
          const v = L[j];
          if (!v) continue;
          let d = 0;
          for (let k = 0; k < u.length; k++) d += u[k] * v[k];
          if (top.length < 7 || d > top[top.length - 1][0]) {
            let pos = top.length;
            while (pos > 0 && d > top[pos - 1][0]) pos--;
            top.splice(pos, 0, [d, lab[j]]);
            if (top.length > 7) top.pop();
          }
        }
        if (!top.length || top[0][0] < 0.62) {
          saved.map[key] = "";
          continue;
        }
        const vote = {};
        for (const [d, name] of top) vote[name] = (vote[name] || 0) + d;
        let bestName = "", bestScore = -1;
        for (const [name, score] of Object.entries(vote)) {
          if (score > bestScore) {
            bestScore = score;
            bestName = name;
          }
        }
        saved.map[key] = bestName;
      }
      p.lsSet("subj", saved);
      this._subjMap = saved;
      this._subjMapSig = sig;
      this._subjMapLoaded = true;
      this._lastClassifyRev = `${sig}|${p.poolService?.cache?.at || 0}|${p._vaultEditRev || 0}`;
      p.sync.snapSoon();
    } finally {
      this._classifying = false;
    }
  }
};

// src/host/pool.js
var import_obsidian2 = require("obsidian");

// src/host/vault-edit.js
function markInternalWrite(plugin) {
  if (plugin) plugin._internalWriteAt = Date.now();
}
function invalidateVaultCaches(plugin, { pool = true, pulse = false } = {}) {
  if (!plugin) return;
  if (pool && plugin.poolService) plugin.poolService.cache = null;
  if (pulse) plugin._deltaPulse = null;
}
function locateBlockLine(L, hintLine, expectedText) {
  const normL = L.map((l) => String(l).replace(/\r$/, ""));
  const expLines = splitLines(expectedText), n = expLines.length, first = expLines[0], expJoined = expLines.join("\n");
  if (hintLine >= 0 && hintLine + n <= normL.length && normL[hintLine] === first && normL.slice(hintLine, hintLine + n).join("\n") === expJoined) {
    return hintLine;
  }
  let found = -1;
  for (let i = 0; i + n <= normL.length; i++) {
    if (normL[i] === first && normL.slice(i, i + n).join("\n") === expJoined) {
      if (found >= 0) return -1;
      found = i;
    }
  }
  return found;
}
function removeExactBlockText(data, line, expectedText) {
  const eol = detectEol(data);
  const L = splitLines(data), n = splitLines(expectedText).length;
  const at = locateBlockLine(L, line, expectedText);
  if (at < 0) return null;
  let delCount = n;
  if (at + n < L.length && L[at + n].trim() === "") delCount++;
  else if (at > 0 && L[at - 1].trim() === "" && at + n === L.length) {
    L.splice(at - 1, n + 1);
    return L.join(eol);
  }
  L.splice(at, delCount);
  return L.join(eol);
}
async function swapExactBlock(vault, file, line, fromText, toText) {
  let before = "", after = "", ok = false;
  await vault.process(file, (data) => {
    before = data;
    const eol = detectEol(data);
    const L = splitLines(data), n = splitLines(fromText).length;
    const at = locateBlockLine(L, line, fromText);
    if (at < 0) return data;
    L.splice(at, n, ...splitLines(toText));
    ok = true;
    after = L.join(eol);
    return after;
  });
  return { ok, before, after };
}
async function removeExactBlock(vault, file, line, expectedText) {
  let before = "", after = "", ok = false;
  await vault.process(file, (data) => {
    before = data;
    const next = removeExactBlockText(data, line, expectedText);
    if (next == null) return data;
    ok = true;
    after = next;
    return next;
  });
  return { ok, before, after };
}
async function restoreExact(vault, file, expectedCurrent, original) {
  let ok = false;
  await vault.process(file, (data) => {
    if (data !== expectedCurrent) return data;
    ok = true;
    return original;
  });
  return ok;
}
async function ensureFolder(vault, folder) {
  const clean = trimSlashes(folder);
  if (!clean || vault.getAbstractFileByPath(clean)) return;
  try {
    await vault.createFolder(clean);
  } catch {
  }
}
async function appendLine(vault, filePath, headerIfCreate, line, emptyOnUndo = "") {
  let f = vault.getAbstractFileByPath(filePath), created = false, before = "", after = "";
  if (!f) {
    const dir = filePath.split("/").slice(0, -1).join("/");
    if (dir) await ensureFolder(vault, dir);
    after = (headerIfCreate || "") + line + "\n";
    f = await vault.create(filePath, after);
    created = true;
  } else {
    await vault.process(f, (data) => {
      before = data;
      const eol = detectEol(data);
      const trimmed = data.replace(/(?:\r?\n)+$/, "");
      after = (trimmed ? trimmed + eol : "") + line + eol;
      return after;
    });
  }
  return {
    file: f,
    created,
    before,
    after,
    undo: async () => {
      if (!created) return restoreExact(vault, f, after, before);
      if (!vault.getAbstractFileByPath(filePath)) return false;
      if (emptyOnUndo === "" && typeof vault.trash === "function") {
        try {
          const cur = await vault.cachedRead(f);
          if (cur !== after) return false;
          await vault.trash(f, true);
          return true;
        } catch {
          return false;
        }
      }
      return restoreExact(vault, f, after, emptyOnUndo);
    }
  };
}

// src/host/pool.js
var nowMs = () => typeof performance !== "undefined" ? performance.now() : Date.now();
var allCards = (pool) => [...pool?.card || [], ...pool?.cloze || []];
var CardPool = class {
  constructor(plugin) {
    this.plugin = plugin;
    this._cache = null;
    this._walkPromise = null;
    this._walkGen = 0;
    this._fileCache = /* @__PURE__ */ new Map();
    this._fileCacheSig = "";
  }
  get cache() {
    return this._cache;
  }
  set cache(v) {
    this._cache = v;
    if (!v) {
      this._walkGen++;
      this._walkPromise = null;
    }
  }
  excludeList() {
    return split(this.plugin.settings.excludeFolders);
  }
  privateRe() {
    return buildPrivateRe(this.plugin.settings.privateLinks);
  }
  langOn() {
    return !!(String(this.plugin.settings.langPattern).trim() || this.plugin.settings.langGuess);
  }
  // 日记：文件夹和日期格式跟核心「日记」插件（设置里填了文件夹就用填的）
  dailyCfg() {
    const o = this.plugin.app.internalPlugins?.getPluginById?.("daily-notes")?.instance?.options || {};
    return {
      folder: trimSlashes(this.plugin.settings.journalFolder || o.folder || ""),
      format: o.format || "YYYY-MM-DD"
    };
  }
  journalDate(file, cfg = null) {
    const { folder, format } = cfg || this.dailyCfg();
    if (folder && !file.path.startsWith(folder + "/")) return null;
    if (format === "YYYY-MM-DD" && !/^\d{4}-\d{2}-\d{2}$/.test(file.basename)) return null;
    const d = (0, import_obsidian2.moment)(file.basename, format, true);
    return d.isValid() ? d : null;
  }
  async allKnowledge() {
    return allCards(await this.walk());
  }
  // 卡池：#card 卡片、==挖空== 所在的列表项（连同子项）。全库扫一遍要读文件，结果留 10 分钟
  walk() {
    if (this._cache && Date.now() - this._cache.at < POOL_TTL_MS) return Promise.resolve(this._cache);
    if (this._walkPromise) return this._walkPromise;
    const gen = this._walkGen;
    const run = this._walkImpl(gen).then((pool) => {
      if (gen === this._walkGen) this._cache = pool;
      return pool;
    }).finally(() => {
      if (this._walkPromise === run) this._walkPromise = null;
    });
    this._walkPromise = run;
    return run;
  }
  async _walkImpl(gen = this._walkGen) {
    const p = this.plugin, s = p.settings, mc = p.app.metadataCache;
    const ex = this.excludeList(), exPrefixes = ex.map(withTrailingSlash), priv = this.privateRe();
    const inboxDir = getInboxDir(p);
    const dc = this.dailyCfg();
    const isInbox = (fp) => !!inboxDir && (fp === inboxDir || fp.startsWith(inboxDir + "/"));
    const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
    const typeRules = parseCardTypes(s.cardTypes);
    const settingsSig = [
      inboxDir,
      s.excludeFolders,
      s.privateLinks,
      s.cardTypes,
      s.langPattern,
      s.langExcept,
      !!s.langGuess,
      s.knowledgeFolders,
      dc.folder,
      dc.format
    ].join("\0");
    if (this._fileCacheSig !== settingsSig) {
      this._fileCache.clear();
      this._fileCacheSig = settingsSig;
    }
    const pool = { card: [], cloze: [], inbox: [], tutor: [], at: Date.now() };
    let langRe = null;
    try {
      langRe = String(s.langPattern).trim() ? new RegExp(s.langPattern) : null;
    } catch (e) {
      console.warn("[card-walk] 语言类规则写错了", e);
    }
    const langExcept = new Set(split(s.langExcept));
    const langName = (n) => !!langRe && langRe.test(n) && !langExcept.has(n);
    const knowledge = split(s.knowledgeFolders).map(withTrailingSlash);
    const parseFile = (f, raw, inInbox, fc) => {
      const out = { card: [], cloze: [], inbox: [], tutor: [] };
      if (!CARD_TAG_DETECT_RE.test(raw) && !CLOZE_DETECT_RE.test(raw) && !(inInbox && /#ct\/tutor(?![\w-])/i.test(raw))) return out;
      const L = splitLines(raw);
      const c = fc || {};
      const items = c.listItems || [];
      const jd = this.journalDate(f, dc), born = jd ? jd.valueOf() : f.stat.ctime;
      const dIso = inInbox ? (0, import_obsidian2.moment)(f.basename, "YYYY-MM-DD", true) : null;
      const draftDateIso = inInbox ? dIso.isValid() ? f.basename : (0, import_obsidian2.moment)(f.stat.ctime).format("YYYY-MM-DD") : "";
      const draftAt = inInbox ? dIso.isValid() ? dIso.valueOf() : f.stat.ctime : born;
      const skip = /* @__PURE__ */ new Set();
      const owner = Array.from({ length: L.length }, () => null), endOf = listEnds(items);
      for (const sec of c.sections || []) {
        const s0 = sec.position.start.line, e0 = sec.position.end.line;
        const secBox = { s: s0, e: e0 };
        if (sec.type === "code" || sec.type === "yaml") {
          for (let i = s0; i <= e0; i++) skip.add(i);
        }
        for (let i = s0; i <= e0 && i < L.length; i++) owner[i] = secBox;
      }
      for (const it of items) {
        const st = it.position.start.line;
        for (let i = st; i <= it.position.end.line && i < L.length; i++) owner[i] = st;
      }
      const blockAt = (k) => {
        const o = owner[k];
        if (o == null) return { s: k, e: k };
        return typeof o === "number" ? { s: o, e: endOf.get(o) } : o;
      };
      const linksAt = /* @__PURE__ */ new Map();
      for (const l of c.links || []) {
        const k = l.position.start.line;
        if (!linksAt.has(k)) linksAt.set(k, []);
        linksAt.get(k).push(l.link.split("|")[0].split("#")[0].trim());
      }
      const lineItem = new Map(items.map((x) => [x.position.start.line, x]));
      const chain = (s0) => {
        const ch = [s0];
        let x = lineItem.get(s0), d = 0;
        while (x && x.parent >= 0 && x.parent !== x.position.start.line && d++ < 30) {
          ch.push(x.parent);
          x = lineItem.get(x.parent);
        }
        return ch;
      };
      const collectBlockLinks = (s0, e0, ch) => {
        const res = [];
        for (const k2 of ch) {
          const list = linksAt.get(k2);
          if (list) for (const item of list) res.push(item);
        }
        for (let k2 = s0 + 1; k2 <= e0; k2++) {
          const list = linksAt.get(k2);
          if (list) for (const item of list) res.push(item);
        }
        return res;
      };
      const isLang = (kind, names, text) => {
        if (names.some(langName)) return true;
        if (!s.langGuess || kind !== "cloze") return false;
        if (knowledge.length && names.some((x) => {
          const dest = mc.getFirstLinkpathDest(x, f.path)?.path;
          return dest && knowledge.some((k) => dest.startsWith(k));
        })) return false;
        return isForeignText(text, names.length > 0);
      };
      const ctxOf = (ch) => ch.slice(1).reverse().map((k) => ({
        line: k,
        text: stripBlockId(cardText(L[k] || "").replace(LIST_PREFIX_RE, "")).trim()
      })).filter((x) => x.text);
      const seen = /* @__PURE__ */ new Set(), covered = new Uint8Array(L.length), inboxCards = [];
      const targetBucket = (kind) => inInbox ? inboxCards : out[kind];
      const add = (kind, k) => {
        const b = blockAt(k);
        if (seen.has(b.s) || covered[b.s]) return;
        seen.add(b.s);
        for (let i = b.s + 1; i <= b.e && i < L.length; i++) covered[i] = 1;
        const text = L.slice(b.s, b.e + 1).join("\n");
        if (plain(text).length < 6 || priv && priv.test(text)) return;
        const ch = chain(b.s);
        const fcLinks = collectBlockLinks(b.s, b.e, ch);
        const textLinks = extractWikiLinks(text, { basename: true, stripMarks: true, excludeCode: true });
        const rawLinks = [...fcLinks, ...textLinks];
        const links = [...new Set(rawLinks.map((x) => x.split("/").pop().toLowerCase()))];
        const ct = detectCardType(L, ch, typeRules);
        targetBucket(kind).push({
          kind,
          file: f,
          line: b.s,
          end: b.e,
          text,
          lang: isLang(kind, rawLinks, text),
          ctx: ctxOf(ch),
          at: inInbox ? draftAt : born,
          links,
          type: ct?.name || null,
          typeTag: ct?.tag || null
        });
      };
      if (inInbox) {
        for (let k = 0; k < L.length; k++) {
          const line = L[k];
          if (skip.has(k) || !isTutorQueueLine(line)) continue;
          out.tutor.push({
            file: f,
            line: k,
            text: line,
            summary: plain(line.replace(/^\s*-\s+\[\s\]\s+/, "")),
            meta: parseCwMeta(line),
            at: draftAt
          });
        }
      }
      for (let k = 0; k < L.length; k++) {
        if (!skip.has(k) && !(inInbox && isTutorQueueLine(L[k])) && CARD_TAG_DETECT_RE.test(L[k])) add("card", k);
      }
      for (let k = 0; k < L.length; k++) {
        if (!skip.has(k) && !(inInbox && isTutorQueueLine(L[k])) && CLOZE_DETECT_RE.test(L[k]) && !CARD_TAG_DETECT_RE.test(L[k])) add("cloze", k);
      }
      if (inInbox && inboxCards.length) {
        const groups = /* @__PURE__ */ new Map();
        for (const card of inboxCards) {
          const root = chain(card.line).at(-1);
          if (!groups.has(root)) groups.set(root, []);
          groups.get(root).push(card);
        }
        for (const [rootLine, cards] of groups) {
          const o = owner[rootLine];
          const baseEnd = typeof o === "number" ? endOf.get(rootLine) : o ? o.e : rootLine;
          const rootEnd = Math.max(baseEnd, ...cards.map((g) => g.end));
          const rootText = L.slice(rootLine, rootEnd + 1).join("\n");
          const blankCount = cards.reduce((sum, g) => sum + (g.kind === "cloze" ? extractClozeBlanks(g.text).length : 0), 0);
          const hasLink = collectBlockLinks(rootLine, rootEnd, chain(rootLine)).length > 0 || extractWikiLinks(rootText, { stripMarks: true, excludeCode: true }).length > 0;
          const type = cards.find((g) => g.type)?.type || detectCardType(L, [rootLine], typeRules)?.name || null;
          out.inbox.push({
            file: f,
            line: rootLine,
            end: rootEnd,
            text: rootText,
            meta: parseCwMeta(rootText),
            cardCount: cards.length,
            blankCount,
            hasLink,
            type,
            cards,
            at: draftAt,
            dateIso: draftDateIso
          });
        }
      }
      return out;
    };
    const entries = [], misses = [], seenPaths = /* @__PURE__ */ new Set();
    for (const f of p.app.vault.getMarkdownFiles()) {
      const inInbox = isInbox(f.path);
      if (!inInbox && isEx(f.path)) continue;
      if (inInbox && f.basename.startsWith("_")) continue;
      seenPaths.add(f.path);
      const fc = mc.getFileCache(f) || null;
      const mtime = f.stat?.mtime, size = f.stat?.size;
      const canCache = typeof mtime === "number" && typeof size === "number";
      const hit = canCache ? this._fileCache.get(f.path) : null;
      if (hit && hit.mtime === mtime && hit.size === size && hit.fc === fc && hit.file === f && hit.inInbox === inInbox) {
        entries.push(hit.out);
      } else {
        const slot = { out: null };
        entries.push(slot);
        misses.push({ f, inInbox, fc, mtime, size, canCache, slot });
      }
    }
    for (const path of this._fileCache.keys()) {
      if (!seenPaths.has(path)) this._fileCache.delete(path);
    }
    const BATCH = 16;
    let lastYield = nowMs();
    for (let i = 0; i < misses.length; i += BATCH) {
      if (gen !== this._walkGen) return pool;
      const chunk = misses.slice(i, i + BATCH);
      const raws = await Promise.all(chunk.map((m) => p.app.vault.cachedRead(m.f)));
      if (gen !== this._walkGen) return pool;
      for (let j = 0; j < chunk.length; j++) {
        const m = chunk[j];
        const out = parseFile(m.f, raws[j], m.inInbox, m.fc);
        m.slot.out = out;
        if (m.canCache) {
          this._fileCache.set(m.f.path, { mtime: m.mtime, size: m.size, fc: m.fc, file: m.f, inInbox: m.inInbox, out });
        }
      }
      if (nowMs() - lastYield >= 16 && i + BATCH < misses.length) {
        await sleep(0);
        lastYield = nowMs();
      }
    }
    for (const item of entries) {
      const out = item.out || item;
      if (out.card.length) pool.card.push(...out.card);
      if (out.cloze.length) pool.cloze.push(...out.cloze);
      if (out.inbox.length) pool.inbox.push(...out.inbox);
      if (out.tutor.length) pool.tutor.push(...out.tutor);
    }
    return pool;
  }
  // 抽卡权重：几项相乘，全是 1 就是纯随机
  drawWeigher(notes) {
    const p = this.plugin, s = p.settings;
    const recent = posNum(s.recentBoost), link = posNum(s.linkBoost), late = posNum(s.dueBoost), now = Date.now();
    const hot = new Set(split(s.boostLinks).map((x) => x.toLowerCase()));
    const keyOf = (it) => p.scheduler ? p.scheduler.noteKey(it) : p.ankiClient.nidOf(it);
    return (it) => (1 + (recent - 1) * Math.pow(0.5, Math.max(0, now - it.at) / RECENT_HALF_LIFE_MS)) * (it.links?.some((x) => hot.has(x)) ? link : 1) * posNum(s.subjectBoost?.[p.subjects.of(it)]) * (it.type ? posNum(s.typeBoost?.[it.type], 0.1, 1) : 1) * (late > 1 ? Math.pow(late, notes?.late.get(keyOf(it)) || 0) : 1);
  }
  // 把一张卡变回普通文字：改之前核对原文没变；返回撤销回调交由视图展示通知
  async uncard(it) {
    const next = stripCardMarks(it.text, it.kind);
    if (next == null) return { ok: false, reason: "noMark" };
    const vault = this.plugin.app.vault;
    markInternalWrite(this.plugin);
    const res = await swapExactBlock(vault, it.file, it.line, it.text, next);
    if (!res.ok) return { ok: false, reason: "changed" };
    this.cache = null;
    let schedRes = null;
    if (this.plugin.scheduler) {
      try {
        schedRes = await this.plugin.scheduler.suspendNote(it);
      } catch {
      }
    } else {
      const canSuspend = !this.plugin.mobile && this.plugin.settings.ankiReview && typeof this.plugin.ankiClient?.suspendNote === "function";
      const nid = canSuspend ? this.plugin.ankiClient.nidOf(it) : null;
      if (nid) {
        try {
          schedRes = await this.plugin.ankiClient.suspendNote(nid);
        } catch {
        }
      }
    }
    return {
      ok: true,
      undo: async () => {
        markInternalWrite(this.plugin);
        if (!await restoreExact(vault, it.file, res.after, res.before)) return false;
        if (schedRes?.undo) {
          try {
            await schedRes.undo();
          } catch {
          }
        }
        this.cache = null;
        return true;
      }
    };
  }
};

// src/host/tracker.js
var import_obsidian3 = require("obsidian");
var todayKey = () => (0, import_obsidian3.moment)().format("YYYY-MM-DD");
var dayStartMs = () => (0, import_obsidian3.moment)().startOf("day").valueOf();
var ReviewTracker = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.paused = false;
    this.mark = Date.now();
    this.reviewSession = null;
    this.reviewTimer = null;
    this.lastReview = null;
  }
  goalTarget() {
    return Math.max(1, Number(this.plugin.settings.reviewGoal) || 20);
  }
  // 某天刷了几张：这台设备的 + 中转站上别的设备的
  dayCount(d) {
    const p = this.plugin;
    let n = p.local.goalHist?.[d] || 0;
    for (const [dev, h] of Object.entries(p.sync.goalAll || {})) {
      if (dev !== p.local.dev) n += h?.[d] || 0;
    }
    return n;
  }
  goalDone(ts = Date.now()) {
    return this.dayCount(this.businessDay(ts));
  }
  goalTick(ts = Date.now()) {
    var _a;
    const p = this.plugin, day = this.businessDay(ts), goal = this.goalTarget(), before = this.goalDone(ts);
    const h = (_a = p.local).goalHist || (_a.goalHist = {});
    h[day] = (h[day] || 0) + 1;
    const cut = this.businessMoment(ts).subtract(60, "days").format("YYYY-MM-DD");
    for (const d of Object.keys(h)) if (d < cut) delete h[d];
    p.saveLocal();
    const views = p.views();
    for (const v of views) {
      v.updateGoal();
      v.bumpGoal();
    }
    if (before < goal && before + 1 >= goal) {
      p.onGoalMet(goal, views);
    }
  }
  // 这张卡又花了多少时间：从上一次操作（或继续计时、打开面板）算到现在，暂停的不算；一张最多 60 秒
  spend(st) {
    if (this.paused) this.setPaused(false);
    const now = Date.now();
    st.ms = (st.ms || 0) + Math.max(0, Math.min(now - this.mark, CARD_MAX_MS - (st.ms || 0)));
    this.mark = now;
  }
  tick(st, kind, ease) {
    if (!st.goal) {
      st.goal = true;
      st._goalDay = this.businessDay();
      this.goalTick();
    }
    if (kind === "answer") st._lastEase = ease;
    if (!this.plugin.settings.reviewLog) return;
    const s = this.reviewSession || (this.reviewSession = { start: Date.now(), end: Date.now(), answer: 0, again: 0, look: 0, ms: 0 });
    s.ms += (st.ms || 0) - (st.logged || 0);
    st.logged = st.ms;
    if (kind === "look" && !st.counted) {
      s.look++;
      st.counted = "look";
    }
    if (kind === "answer" && st.counted !== "answer") {
      if (st.counted === "look") s.look--;
      s.answer++;
      if (ease === 1) s.again++;
      st.counted = "answer";
    }
    s.end = Date.now();
    clearTimeout(this.reviewTimer);
    this.reviewTimer = setTimeout(() => this.flush(), SESSION_IDLE_MS);
  }
  untick(st) {
    if (!st) return;
    if (st._goalDay) {
      const h = this.plugin.local?.goalHist;
      if (h && Object.prototype.hasOwnProperty.call(h, st._goalDay)) {
        const next = Math.max(0, (Number(h[st._goalDay]) || 0) - 1);
        if (next > 0) h[st._goalDay] = next;
        else delete h[st._goalDay];
        this.plugin.saveLocal?.();
      }
      st._goalDay = "";
      st.goal = false;
      for (const v of this.plugin.views?.() || []) v.updateGoal?.();
    }
    if (this.reviewSession && st.counted === "answer") {
      this.reviewSession.answer = Math.max(0, (this.reviewSession.answer || 0) - 1);
      if (st._lastEase === 1) this.reviewSession.again = Math.max(0, (this.reviewSession.again || 0) - 1);
      this.reviewSession.ms = Math.max(0, (this.reviewSession.ms || 0) - (st.logged || 0));
      st.counted = null;
      st.logged = 0;
      st._lastEase = null;
    }
  }
  // 暂停：这一轮当场记进日记，回来另起一行（不和暂停前那行合并）
  async setPaused(on) {
    this.paused = on;
    if (!on) this.mark = Date.now();
    for (const v of this.plugin.views()) v.updatePause();
    if (on) {
      await this.flush();
      this.lastReview = null;
    }
  }
  // 日记路径和「今天」：装了螺旋日程（nautilus-spiral）就跟它一致（凌晨分界前算前一天），否则按核心「日记」插件的设置
  businessMoment(ts = Date.now()) {
    const ns = getSpiralPlugin(this.plugin);
    const m = (0, import_obsidian3.moment)(ts);
    if (ns?.settings?.dayCutoff != null || ns?.today && ns?.journalPath) {
      const cut = ns.settings?.dayCutoff ?? 0;
      if (m.hours() * 60 + m.minutes() < cut * 60) m.subtract(1, "day");
    }
    return m.startOf("day");
  }
  businessDay(ts = Date.now()) {
    return this.businessMoment(ts).format("YYYY-MM-DD");
  }
  journalPath(ts) {
    const ns = getSpiralPlugin(this.plugin);
    const m = this.businessMoment(ts);
    if (ns?.today && ns?.journalPath) return ns.journalPath(m);
    const { folder, format } = this.plugin.poolService.dailyCfg();
    return (folder ? folder + "/" : "") + m.format(format) + ".md";
  }
  async flush() {
    clearTimeout(this.reviewTimer);
    this.reviewTimer = null;
    const s = this.reviewSession;
    this.reviewSession = null;
    if (!s || !(s.answer + s.look)) return;
    const path = this.journalPath(s.start);
    const last = this.lastReview;
    const merge = last && last.path === path && s.start - last.end < SESSION_MERGE_MS;
    const hm = (ts) => (0, import_obsidian3.moment)(ts).format("HH:mm");
    const tpl = String(this.plugin.settings.reviewLogTemplate || "").trim() || t("logTpl");
    const lineOf = (x) => {
      const mins = Math.max(1, Math.round((x.ms || 0) / 6e4));
      const parts = [
        x.answer ? t("logAns", { n: x.answer }) : "",
        x.again ? t("logAgain", { n: x.again }) : "",
        x.look ? t("logLook", { n: x.look }) : ""
      ].filter(Boolean);
      const dp = this.plugin.settings.gamifyEnabled ? this.plugin.local?.dayPlay?.[this.businessDay(x.start)] : null;
      const recapParts = dp ? [
        dp.rescued ? t("recapRescued", { n: dp.rescued }) : "",
        dp.milestones ? t("recapMilestones", { n: dp.milestones }) : "",
        dp.burned ? t("recapBurned", { n: dp.burned }) : "",
        dp.leechIds?.length ? t("recapLeeches", { n: dp.leechIds.length }) : ""
      ].filter(Boolean) : [];
      return "- " + tpl.replace(/\{start\}/g, hm(x.end - mins * 60 * 1e3)).replace(/\{end\}/g, hm(x.end)).replace(/\{n\}/g, String(x.answer + x.look)).replace(/\{detail\}/g, parts.join(" · ")).replace(/\{recap\}/g, recapParts.join(" · "));
    };
    const tot = merge ? {
      start: last.start,
      end: s.end,
      answer: last.answer + s.answer,
      again: last.again + s.again,
      look: last.look + s.look,
      ms: (last.ms || 0) + s.ms
    } : null;
    let wrote = { ...s, line: lineOf(s) };
    try {
      const vault = this.plugin.app.vault;
      let f = vault.getAbstractFileByPath(path);
      if (!f) f = await vault.create(path, wrote.line + "\n");
      else await vault.process(f, (data) => {
        const eol = detectEol(data);
        const L = splitLines(data);
        const at = merge ? L.indexOf(last.line) : -1;
        if (at >= 0) {
          wrote = { ...tot, line: lineOf(tot) };
          L[at] = wrote.line;
          return L.join(eol);
        }
        let i = 0;
        if (L[0] === "---") {
          const e = L.indexOf("---", 1);
          if (e > 0) i = e + 1;
        }
        L.splice(i, 0, wrote.line);
        return L.join(eol);
      });
      this.lastReview = { ...wrote, path };
    } catch (e) {
      console.warn("[card-walk] 复习计时", e);
      new import_obsidian3.Notice(t("logFail", { e: e.message || e }));
    }
  }
};

// src/core/fsrs-state.js
var ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function sanitizeSeen(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k && typeof v === "string" && ISO_DAY_RE.test(v)) out[k] = v;
  }
  return out;
}
function adoptDiskState(disk, revlogCap) {
  if (!disk || disk.v !== 1 || !disk.cards || typeof disk.cards !== "object" || !disk.byDay || typeof disk.byDay !== "object") return null;
  if (!Array.isArray(disk.revlog) || disk.revlog.length > revlogCap || disk.bridges && !Array.isArray(disk.bridges)) return null;
  if (disk.seen != null && (typeof disk.seen !== "object" || Array.isArray(disk.seen))) return null;
  let prevTs = -Infinity, prevCid = "";
  for (let i = 0; i < disk.revlog.length; i++) {
    const r = disk.revlog[i];
    if (!Array.isArray(r) || r.length < 4 || r[0] < prevTs || r[0] === prevTs && r[1] === prevCid) return null;
    prevTs = r[0];
    prevCid = r[1];
  }
  const seen = sanitizeSeen(disk.seen);
  return {
    v: 1,
    updatedAt: disk.updatedAt || 0,
    cards: disk.cards,
    byDay: disk.byDay,
    revlog: disk.revlog,
    ...disk.tutor && Object.keys(disk.tutor).length ? { tutor: disk.tutor } : {},
    ...disk.bridges?.length ? { bridges: disk.bridges.filter((s) => typeof s === "string" && s.includes("|")).slice(-500) } : {},
    ...Object.keys(seen).length ? { seen } : {},
    ...disk.seenInit ? { seenInit: true } : {}
  };
}
var compareLex = (a, b) => a < b ? -1 : a > b ? 1 : 0;
function canonicalStringify(val) {
  if (val === null || typeof val !== "object") return JSON.stringify(val);
  if (Array.isArray(val)) return `[${val.map(canonicalStringify).join(",")}]`;
  const keys = Object.keys(val).filter((k) => val[k] !== void 0).sort(compareLex);
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(val[k])}`).join(",")}}`;
}
function isCardRecNewer(candidate, current) {
  if (!current) return true;
  const diff = (candidate.last || 0) - (current.last || 0) || (candidate.reps || 0) - (current.reps || 0) || (candidate.lapses || 0) - (current.lapses || 0) || (candidate.due || 0) - (current.due || 0) || (candidate.q || 0) - (current.q || 0);
  if (diff !== 0) return diff > 0;
  return compareLex(canonicalStringify(candidate), canonicalStringify(current)) > 0;
}
function normalizeRevlog(rows, revlogCap) {
  const seenRows = /* @__PURE__ */ new Map();
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 4) continue;
    const rk = `${row[0]}:${row[1]}`;
    const prev = seenRows.get(rk);
    if (!prev || compareLex(canonicalStringify(row), canonicalStringify(prev)) > 0) seenRows.set(rk, row);
  }
  const sorted = [...seenRows.values()].sort((x, y) => x[0] - y[0] || compareLex(String(x[1]), String(y[1])));
  return revlogCap == null ? sorted : sorted.slice(-revlogCap);
}
function mergeFsrsState(disk, local, revlogCap) {
  const empty = () => ({ v: 1, updatedAt: 0, cards: {}, byDay: {}, revlog: [] });
  const a = disk || empty(), b = local || empty();
  const cards = { ...a.cards };
  for (const [k, rv] of Object.entries(b.cards || {})) {
    if (isCardRecNewer(rv, cards[k])) cards[k] = rv;
  }
  const byDay = { ...a.byDay };
  for (const [d, n] of Object.entries(b.byDay || {})) byDay[d] = Math.max(byDay[d] || 0, Number(n) || 0);
  const revlog = normalizeRevlog([...a.revlog || [], ...b.revlog || []], revlogCap);
  const tutor = { ...a.tutor };
  for (const [k, n] of Object.entries(b.tutor || {})) tutor[k] = Math.max(tutor[k] || 0, Number(n) || 0);
  const bridgeSet = new Set([...a.bridges || [], ...b.bridges || []].filter((s) => typeof s === "string" && s.includes("|")));
  const bridges = [...bridgeSet].sort().slice(-500);
  const seen = sanitizeSeen(a.seen);
  for (const [k, d] of Object.entries(sanitizeSeen(b.seen))) {
    if (!seen[k] || d < seen[k]) seen[k] = d;
  }
  const seenInit = !!(a.seenInit || b.seenInit);
  return {
    v: 1,
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0),
    cards,
    byDay,
    revlog,
    ...Object.keys(tutor).length ? { tutor } : {},
    ...bridges.length ? { bridges } : {},
    ...Object.keys(seen).length ? { seen } : {},
    ...seenInit ? { seenInit: true } : {}
  };
}
function migrateFsrsNoteKey(state, oldNoteKey, newNoteKey) {
  if (!state || !oldNoteKey || !newNoteKey || oldNoteKey === newNoteKey) return false;
  const prefix = `${oldNoteKey}:`;
  let changed = false;
  if (state.cards && typeof state.cards === "object") {
    for (const k of Object.keys(state.cards)) {
      if (!k.startsWith(prefix)) continue;
      const target = `${newNoteKey}:${k.slice(prefix.length)}`;
      const src = state.cards[k], dst = state.cards[target];
      if (!dst || isCardRecNewer(src, dst)) state.cards[target] = src;
      delete state.cards[k];
      changed = true;
    }
  }
  if (state.seen && Object.prototype.hasOwnProperty.call(state.seen, oldNoteKey)) {
    const oldDay = state.seen[oldNoteKey], newDay = state.seen[newNoteKey];
    if (oldDay && (!newDay || oldDay < newDay)) state.seen[newNoteKey] = oldDay;
    delete state.seen[oldNoteKey];
    changed = true;
  }
  if (Array.isArray(state.revlog)) {
    let revlogChanged = false;
    for (const r of state.revlog) {
      if (Array.isArray(r) && typeof r[1] === "string" && r[1].startsWith(prefix)) {
        r[1] = `${newNoteKey}:${r[1].slice(prefix.length)}`;
        revlogChanged = true;
      }
    }
    if (revlogChanged) {
      state.revlog = normalizeRevlog(state.revlog);
      changed = true;
    }
  }
  if (state.tutor && typeof state.tutor === "object" && Object.prototype.hasOwnProperty.call(state.tutor, oldNoteKey)) {
    const merged = Math.max(Number(state.tutor[oldNoteKey]) || 0, Number(state.tutor[newNoteKey]) || 0);
    if (merged > 0) state.tutor[newNoteKey] = merged;
    delete state.tutor[oldNoteKey];
    if (!Object.keys(state.tutor).length) delete state.tutor;
    changed = true;
  }
  if (Array.isArray(state.bridges) && state.bridges.length) {
    let bridgeChanged = false;
    const seen = /* @__PURE__ */ new Set();
    const next = [];
    for (const entry of state.bridges) {
      if (typeof entry !== "string") continue;
      const sep = entry.indexOf("|");
      if (sep <= 0 || sep >= entry.length - 1 || entry.indexOf("|", sep + 1) !== -1) {
        if (!seen.has(entry)) {
          seen.add(entry);
          next.push(entry);
        }
        continue;
      }
      let a = entry.slice(0, sep), b = entry.slice(sep + 1);
      if (a === oldNoteKey) {
        a = newNoteKey;
        bridgeChanged = true;
      }
      if (b === oldNoteKey) {
        b = newNoteKey;
        bridgeChanged = true;
      }
      if (a === b) {
        bridgeChanged = true;
        continue;
      }
      const canon = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (!seen.has(canon)) {
        seen.add(canon);
        next.push(canon);
      }
    }
    if (bridgeChanged) {
      const sorted = next.sort().slice(-500);
      if (sorted.length) state.bridges = sorted;
      else delete state.bridges;
      changed = true;
    }
  }
  return changed;
}
function reconcileFirstSeen(state, entries, todayBiz) {
  const seeded = !!state?.seenInit;
  const prev = sanitizeSeen(state?.seen);
  if (!entries?.length) return { seen: prev, seenInit: seeded, changed: false };
  const today = typeof todayBiz === "string" && ISO_DAY_RE.test(todayBiz) ? todayBiz : "";
  const next = {};
  const liveKeys = /* @__PURE__ */ new Set();
  let changed = !seeded;
  for (const entry of entries) {
    const key = String(entry?.key || "");
    if (!key) continue;
    liveKeys.add(key);
    const fb = typeof entry.fallbackDay === "string" && ISO_DAY_RE.test(entry.fallbackDay) ? entry.fallbackDay : "";
    const existing = prev[key] || "";
    if (existing) {
      const val = fb && fb < existing ? fb : existing;
      if (val !== existing) changed = true;
      next[key] = val;
    } else {
      const val = !seeded ? fb || today : entry.isJournal && fb ? fb : today || fb;
      if (val) {
        next[key] = val;
        changed = true;
      }
    }
  }
  if (!changed) {
    for (const k of Object.keys(prev)) {
      if (!liveKeys.has(k)) {
        changed = true;
        break;
      }
    }
  }
  return { seen: next, seenInit: true, changed };
}
function captureAnswerSnap(state, cardId, siblings, biz, nowMs2) {
  const cards = state?.cards || {};
  const hadCard = Object.prototype.hasOwnProperty.call(cards, cardId);
  return {
    cardId,
    biz,
    nowMs: nowMs2,
    hadCard,
    prevCard: hadCard ? { ...cards[cardId] } : null,
    siblings: (siblings || []).map((sid) => {
      const existed = Object.prototype.hasOwnProperty.call(cards, sid);
      return { sid, existed, prevBuriedDay: existed ? cards[sid]?.buriedDay ?? null : null };
    })
  };
}
function restoreAnswerSnap(state, snap) {
  if (!state || !snap) return;
  const cards = state.cards || (state.cards = {});
  if (snap.hadCard) cards[snap.cardId] = { ...snap.prevCard };
  else delete cards[snap.cardId];
  for (const { sid, existed, prevBuriedDay } of snap.siblings || []) {
    if (!existed) {
      delete cards[sid];
      continue;
    }
    if (!cards[sid]) continue;
    if (prevBuriedDay) cards[sid].buriedDay = prevBuriedDay;
    else delete cards[sid].buriedDay;
  }
  if (state.byDay && snap.biz && Object.prototype.hasOwnProperty.call(state.byDay, snap.biz)) {
    const nextCount = (Number(state.byDay[snap.biz]) || 0) - 1;
    if (nextCount > 0) state.byDay[snap.biz] = nextCount;
    else delete state.byDay[snap.biz];
  }
  if (Array.isArray(state.revlog)) {
    for (let i = state.revlog.length - 1; i >= 0; i--) {
      const r = state.revlog[i];
      if (Array.isArray(r) && r[0] === snap.nowMs && r[1] === snap.cardId) {
        state.revlog.splice(i, 1);
        break;
      }
    }
  }
}

// src/core/review-scope.js
var ISO_DAY_RE2 = /^\d{4}-\d{2}-\d{2}$/;
function isIsoDay(s) {
  return typeof s === "string" && ISO_DAY_RE2.test(s) && shiftIsoDay(s, 0) === s;
}
function isoDayFromMs(ms) {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return "";
  const d = new Date(n);
  if (Number.isNaN(d.getTime())) return "";
  return [
    String(d.getFullYear()).padStart(4, "0"),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}
function weekStartIso(todayBiz) {
  if (!isIsoDay(todayBiz)) return "";
  const [y, m, d] = todayBiz.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const delta = dow === 0 ? -6 : 1 - dow;
  return shiftIsoDay(todayBiz, delta);
}
function createdWindowRange(preset, todayBiz) {
  if (!isIsoDay(todayBiz)) return { preset: "all", startIso: "", endIso: "" };
  if (preset === "today") return { preset: "today", startIso: todayBiz, endIso: todayBiz };
  if (preset === "week") return { preset: "week", startIso: weekStartIso(todayBiz), endIso: todayBiz };
  if (preset === "7d") return { preset: "7d", startIso: shiftIsoDay(todayBiz, -6), endIso: todayBiz };
  if (preset === "30d") return { preset: "30d", startIso: shiftIsoDay(todayBiz, -29), endIso: todayBiz };
  return { preset: "all", startIso: "", endIso: "" };
}
function matchCreatedWindow(bornDay, range) {
  if (!range?.startIso) return true;
  if (!isIsoDay(bornDay)) return false;
  return bornDay >= range.startIso && (!range.endIso || bornDay <= range.endIso);
}
function resolveCardBornDay(item, {
  journalDay = "",
  firstSeenDay = "",
  addedDays = [],
  ankiCreatedDay = "",
  dayOfMs = isoDayFromMs
} = {}) {
  if (isIsoDay(journalDay)) return journalDay;
  const candidates = [firstSeenDay, ...Array.isArray(addedDays) ? addedDays : [], ankiCreatedDay].filter(isIsoDay);
  if (candidates.length) {
    candidates.sort();
    return candidates[0];
  }
  return item?.at > 0 ? dayOfMs(item.at) : "";
}
function createCreatedReviewScope(preset, todayBiz, label = "") {
  return {
    id: `created:${preset}`,
    kind: "created",
    preset,
    range: createdWindowRange(preset, todayBiz),
    label,
    mode: "audit_all",
    bypassGoal: true,
    bypassFilters: true
  };
}
function normalizeWalkScope(scope) {
  if (!scope) return null;
  const mode = scope.mode === "audit_all" ? "audit_all" : "strict_due";
  return {
    ...scope,
    mode,
    bypassGoal: Boolean(scope.bypassGoal ?? mode === "audit_all"),
    bypassFilters: Boolean(scope.bypassFilters ?? scope.kind === "created")
  };
}
function cmpAuditItem(a, b, bornMap) {
  const ba = bornMap.get(a) || "", bb = bornMap.get(b) || "";
  if (ba !== bb) return bb.localeCompare(ba);
  const pa = a?.file?.path || "", pb = b?.file?.path || "";
  if (pa !== pb) return pa.localeCompare(pb);
  return (a?.line ?? 0) - (b?.line ?? 0);
}
function buildWalkPlan({
  order = [],
  allItems = [],
  scope = null,
  pinItem = null,
  openSet = null,
  dueSet = null,
  noteKeyOf = null,
  bornDayOf = null,
  excludeUids = null
} = {}) {
  const normScope = normalizeWalkScope(scope);
  const isReviewable = (it) => {
    if (!openSet || !noteKeyOf) return true;
    const k = noteKeyOf(it);
    return !k || openSet.has(k);
  };
  const isDue = (it) => {
    if (!dueSet || !noteKeyOf) return false;
    const k = noteKeyOf(it);
    return !!(k && dueSet.has(k));
  };
  const matchesScope = (it) => {
    if (!normScope) return true;
    if (normScope.kind === "created" && normScope.range) {
      return bornDayOf ? matchCreatedWindow(bornDayOf(it), normScope.range) : false;
    }
    if (normScope.keys?.size) return normScope.keys.has(itemUid(it));
    return true;
  };
  const sortByOrderedKeys = (list) => {
    if (!normScope?.orderedKeys?.length) return list;
    const rank = new Map(normScope.orderedKeys.map((k, i) => [k, i]));
    return list.sort((a, b) => (rank.get(itemUid(a)) ?? 1e9) - (rank.get(itemUid(b)) ?? 1e9));
  };
  let out;
  if (normScope?.mode === "audit_all") {
    const seen = /* @__PURE__ */ new Set();
    const pool = [];
    for (const it of allItems || []) {
      const uid = itemUid(it);
      if (!uid || seen.has(uid) || excludeUids?.has(uid)) continue;
      if (!matchesScope(it)) continue;
      seen.add(uid);
      pool.push(it);
    }
    if (normScope.orderedKeys?.length) {
      out = sortByOrderedKeys(pool);
    } else {
      const bornMap = new Map(pool.map((it) => [it, bornDayOf ? bornDayOf(it) : ""]));
      const dueItems = [], openNewItems = [], inspectOnlyItems = [];
      for (const it of pool) {
        if (isDue(it)) dueItems.push(it);
        else if (isReviewable(it)) openNewItems.push(it);
        else inspectOnlyItems.push(it);
      }
      const cmp = (a, b) => cmpAuditItem(a, b, bornMap);
      dueItems.sort(cmp);
      openNewItems.sort(cmp);
      inspectOnlyItems.sort(cmp);
      out = [...dueItems, ...openNewItems, ...inspectOnlyItems];
    }
  } else if (normScope) {
    const matched = (order || []).filter(matchesScope);
    out = matched.length ? matched : (allItems || []).filter(matchesScope);
    out = sortByOrderedKeys(out);
  } else {
    out = [...order || []];
  }
  if (pinItem) {
    const pinUid = itemUid(pinItem);
    out = [pinItem, ...out.filter((it) => itemUid(it) !== pinUid)];
  }
  const reviewableUids = /* @__PURE__ */ new Set();
  const inspectOnlyUids = /* @__PURE__ */ new Set();
  for (const it of out) {
    const uid = itemUid(it);
    if (!uid) continue;
    if (isReviewable(it)) reviewableUids.add(uid);
    else inspectOnlyUids.add(uid);
  }
  return {
    items: out,
    reviewableUids,
    inspectOnlyUids,
    totalCount: out.length,
    reviewableCount: reviewableUids.size,
    inspectOnlyCount: inspectOnlyUids.size
  };
}

// src/host/card-ledger.js
function ankiDayOf(plugin, it) {
  const nid = Number(plugin?.ankiClient?.nidOf?.(it));
  if (!Number.isFinite(nid) || nid <= 1e11) return "";
  return plugin.tracker.businessDay(nid);
}
function journalDayOf(plugin, file, cache = null) {
  if (cache?.has(file)) return cache.get(file);
  const jd = plugin?.poolService?.journalDate?.(file);
  const day = jd ? jd.format("YYYY-MM-DD") : "";
  cache?.set(file, day);
  return day;
}
function cardBornDay(plugin, it) {
  const local = plugin?.scheduler?.local;
  const nk = local ? local.noteKey(it) : "";
  const journalDay = journalDayOf(plugin, it?.file);
  const firstSeenDay = nk ? local?.state?.seen?.[nk] || "" : "";
  const addedDays = local ? local.subCardsOf(it).map((sc) => local.state.cards?.[sc.cardId]?.added).filter(Boolean) : [];
  const ankiCreatedDay = ankiDayOf(plugin, it);
  const dayOfMs = (ms) => plugin.tracker.businessDay(ms);
  return resolveCardBornDay(it, { journalDay, firstSeenDay, addedDays, ankiCreatedDay, dayOfMs });
}
function syncPoolFirstSeen(plugin, pool) {
  const local = plugin?.scheduler?.local;
  if (!local || !pool) return false;
  if (local._seenPoolAt === pool.at && local.state?.seenInit) return false;
  const jCache = /* @__PURE__ */ new Map();
  const dayOfMs = (ms) => plugin.tracker.businessDay(ms);
  const entries = allCards(pool).map((it) => {
    const journalDay = journalDayOf(plugin, it.file, jCache);
    const addedDays = local.subCardsOf(it).map((sc) => local.state.cards?.[sc.cardId]?.added).filter(Boolean);
    const ankiCreatedDay = ankiDayOf(plugin, it);
    return {
      key: local.noteKey(it),
      isJournal: !!journalDay,
      fallbackDay: resolveCardBornDay(it, { journalDay, addedDays, ankiCreatedDay, dayOfMs })
    };
  });
  const res = reconcileFirstSeen(local.state, entries, plugin.tracker.businessDay());
  local._seenPoolAt = pool.at;
  if (res.changed) {
    local.state.seen = res.seen;
    local.state.seenInit = true;
    local.markDirty();
    return true;
  }
  return false;
}

// src/host/alpha-log.js
var logCache = /* @__PURE__ */ new WeakMap();
var LOG_TTL_MS = 30 * 1e3;
var DELTA_LOG_FILES = Object.freeze({
  dismissed: "_dismissed.md",
  promoted: "_promoted.md",
  helped: "_helped.md",
  retired: "_retired.md"
});
function isDeltaLogPath(plugin, filePath) {
  const fp = String(filePath || "");
  const inboxDir = getInboxDir(plugin);
  if (!inboxDir || !fp.startsWith(inboxDir + "/")) return false;
  const rest = fp.slice(inboxDir.length + 1);
  return rest === DELTA_LOG_FILES.dismissed || rest === DELTA_LOG_FILES.promoted || rest === DELTA_LOG_FILES.helped || rest === DELTA_LOG_FILES.retired;
}
function invalidateAlphaCache(vault, kind = null) {
  if (!vault) return;
  if (!kind) {
    logCache.delete(vault);
    return;
  }
  const map = logCache.get(vault);
  if (map) delete map[kind];
}
function alphaKeyOf(item) {
  const k = parseCwMeta(item?.text || "").key;
  if (k && /^[A-Za-z0-9_-]+$/.test(k)) return k;
  return deltaKey(`${item?.file?.path || ""}
${stripCognitiveMarks(item?.text || "").slice(0, 160)}`);
}
function logPathOf(plugin, kind) {
  const inboxDir = getInboxDir(plugin), fileName = DELTA_LOG_FILES[kind];
  return inboxDir && fileName ? `${inboxDir}/${fileName}` : "";
}
function getVaultLogSlots(vault) {
  let slots = logCache.get(vault);
  if (!slots) logCache.set(vault, slots = {});
  return slots;
}
async function readLogSlot(plugin, kind) {
  const logPath = logPathOf(plugin, kind), vault = plugin?.app?.vault;
  if (!logPath || !vault) return null;
  const slots = getVaultLogSlots(vault);
  const cur = slots[kind];
  if (cur?.data && cur.data.logPath === logPath && Date.now() - cur.data.at < LOG_TTL_MS) return cur.data;
  if (cur?.inflight && cur.inflightPath === logPath) return cur.inflight;
  const slot = slots[kind] || (slots[kind] = {});
  slot.inflightPath = logPath;
  const gen = slot.gen = (slot.gen || 0) + 1;
  const run = (async () => {
    const f = vault.getAbstractFileByPath(logPath);
    const raw = f ? await vault.cachedRead(f) : "";
    const entry = {
      at: Date.now(),
      logPath,
      raw,
      entries: null,
      lookup: null
    };
    if (slot.gen === gen) slot.data = entry;
    return entry;
  })().finally(() => {
    if (slot.inflight === run) {
      slot.inflight = null;
      slot.inflightPath = "";
    }
  });
  slot.inflight = run;
  return run;
}
function slotEntries(slotData) {
  if (!slotData) return [];
  if (!slotData.entries) {
    slotData.entries = slotData.raw ? parseDeltaLogEntries(slotData.raw) : [];
  }
  return slotData.entries;
}
function slotLookup(slotData) {
  if (!slotData) return { byKey: /* @__PURE__ */ new Map(), bySrc: /* @__PURE__ */ new Map() };
  if (!slotData.lookup) slotData.lookup = buildHelpedLookup(slotEntries(slotData));
  return slotData.lookup;
}
async function readDeltaLogRaw(plugin, kind) {
  return (await readLogSlot(plugin, kind))?.raw || "";
}
async function readDeltaLogEntries(plugin, kind) {
  return slotEntries(await readLogSlot(plugin, kind));
}
async function readAllDeltaLogs(plugin) {
  const [dismissed, promoted, helped, retired] = await Promise.all([
    readDeltaLogRaw(plugin, "dismissed"),
    readDeltaLogRaw(plugin, "promoted"),
    readDeltaLogRaw(plugin, "helped"),
    readDeltaLogRaw(plugin, "retired")
  ]);
  return { dismissed, promoted, helped, retired };
}
async function appendDeltaLog(plugin, kind, { key = "", topic = "", tag = "", src = "", day = "", dedupe = false } = {}) {
  const path = logPathOf(plugin, kind), vault = plugin?.app?.vault;
  if (!path || !vault) return { ok: false, reason: "noTarget", key, undo: null };
  if (dedupe && key) {
    const cur = await readDeltaLogRaw(plugin, kind);
    if (cur && parseDismissedKeys(cur).has(key)) {
      return { ok: true, skipped: true, key, undo: async () => true };
    }
  }
  const useDay = day || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const line = formatDeltaLogLine({ day: useDay, key, tag, topic, src });
  markInternalWrite(plugin);
  const res = await appendLine(vault, path, PRIVATE_LOG_HEADER, line, PRIVATE_LOG_HEADER);
  invalidateAlphaCache(vault, kind);
  invalidateVaultCaches(plugin, { pool: false, pulse: true });
  return {
    ok: true,
    skipped: false,
    key,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await res.undo();
      if (ok) {
        invalidateAlphaCache(vault, kind);
        invalidateVaultCaches(plugin, { pool: false, pulse: true });
      }
      return ok;
    }
  };
}
async function logPromotedKey(plugin, { key = "", text = "", src = "", day = "" } = {}) {
  if (!key || !getInboxDir(plugin)) return { ok: true, skipped: true, undo: null };
  return appendDeltaLog(plugin, "promoted", {
    key,
    topic: firstWikiLink(text, { stripMarks: true }),
    src,
    day,
    dedupe: true
  });
}
async function logDismissedKey(plugin, { key = "", text = "", fallbackTopic = "", day = "", dedupe = true } = {}) {
  if (!key || !getInboxDir(plugin)) return { ok: false, reason: "changed", undo: null };
  return appendDeltaLog(plugin, "dismissed", {
    key,
    topic: firstWikiLink(text, { stripMarks: true }) || fallbackTopic,
    day,
    dedupe
  });
}
async function logDismissedMany(plugin, entries, todayIso = "") {
  const path = logPathOf(plugin, "dismissed"), vault = plugin?.app?.vault;
  if (!path || !vault || !entries?.length) return { ok: true, undo: null };
  const useDay = todayIso || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const lines = [];
  for (const item of entries) {
    if (!item?.key) continue;
    lines.push(formatDeltaLogLine({
      day: useDay,
      key: item.key,
      topic: firstWikiLink(item.text, { stripMarks: true }) || item.fallbackTopic || ""
    }));
  }
  if (!lines.length) return { ok: true, undo: null };
  markInternalWrite(plugin);
  const res = await appendLine(vault, path, PRIVATE_LOG_HEADER, lines.join("\n"), PRIVATE_LOG_HEADER);
  invalidateAlphaCache(vault, "dismissed");
  invalidateVaultCaches(plugin, { pool: false, pulse: true });
  return {
    ok: true,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await res.undo();
      if (ok) {
        invalidateAlphaCache(vault, "dismissed");
        invalidateVaultCaches(plugin, { pool: false, pulse: true });
      }
      return ok;
    }
  };
}
async function readHelpedEntries(plugin) {
  return readDeltaLogEntries(plugin, "helped");
}
function getCachedHelpedLookup(plugin, entries = null) {
  const vault = plugin?.app?.vault;
  const slot = vault ? logCache.get(vault)?.helped?.data : null;
  if (slot && (!entries || slot.entries === entries)) return slotLookup(slot);
  return buildHelpedLookup(entries || []);
}
function buildHelpedLookup(entries) {
  const byKey = /* @__PURE__ */ new Map(), bySrc = /* @__PURE__ */ new Map();
  if (!Array.isArray(entries) || !entries.length) return { byKey, bySrc };
  entries.forEach((e, idx) => {
    if (e?.key) {
      let s = byKey.get(e.key);
      if (!s) byKey.set(e.key, s = /* @__PURE__ */ new Set());
      s.add(idx);
    }
    if (e?.src) {
      let s = bySrc.get(e.src);
      if (!s) bySrc.set(e.src, s = /* @__PURE__ */ new Set());
      s.add(idx);
    }
  });
  return { byKey, bySrc };
}
function helpedCountInLookup(lookup, item) {
  if (!item || !lookup || !lookup.byKey.size && !lookup.bySrc.size) return 0;
  const keyHits = lookup.byKey.get(alphaKeyOf(item));
  const src = itemSrcRef(item);
  const srcHits = src ? lookup.bySrc.get(src) : null;
  if (!keyHits && !srcHits) return 0;
  if (!keyHits) return srcHits.size;
  if (!srcHits) return keyHits.size;
  const union = new Set(keyHits);
  for (const idx of srcHits) union.add(idx);
  return union.size;
}
async function readHelpedCount(plugin, item) {
  if (!item) return 0;
  const slot = await readLogSlot(plugin, "helped");
  return slot ? helpedCountInLookup(slotLookup(slot), item) : 0;
}
async function logHelpedCard(plugin, item, todayIso = "") {
  if (!item) return { ok: false, reason: "noTarget" };
  const res = await appendDeltaLog(plugin, "helped", {
    key: alphaKeyOf(item),
    topic: firstWikiLink(item.text, { stripMarks: true }),
    src: itemSrcRef(item),
    day: todayIso
  });
  if (!res.ok) return { ok: false, reason: res.reason };
  const count = await readHelpedCount(plugin, item);
  return { ok: true, key: res.key, count, undo: res.undo };
}
async function logRetiredCard(plugin, item, { tag = "obsolete", todayIso = "" } = {}) {
  if (!item) return { ok: true, key: "", undo: async () => true };
  const res = await appendDeltaLog(plugin, "retired", {
    key: alphaKeyOf(item),
    tag,
    topic: firstWikiLink(item.text, { stripMarks: true }),
    src: itemSrcRef(item),
    day: todayIso
  });
  if (!res.ok) return { ok: true, key: "", undo: async () => true };
  return { ok: true, key: res.key, undo: res.undo };
}
async function readWeeklyPromotedCount(plugin, todayIso = "") {
  const raw = await readDeltaLogRaw(plugin, "promoted");
  if (!raw) return 0;
  const end = todayIso || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  return countRecentEntries(raw, shiftIsoDay(end, -6), end);
}
async function readAlphaSummary(plugin, todayIso = "") {
  const [weeklyPromoted, entries] = await Promise.all([
    readWeeklyPromotedCount(plugin, todayIso),
    readHelpedEntries(plugin)
  ]);
  return { weeklyPromoted, totalHelped: entries.length };
}
async function readRetiredCount(plugin) {
  return (await readDeltaLogEntries(plugin, "retired")).length;
}
async function readCrystallizedMap(plugin) {
  const entries = await readDeltaLogEntries(plugin, "retired");
  const out = /* @__PURE__ */ new Map();
  for (const e of entries) {
    if (e.tag !== "crystallized" || !e.topic) continue;
    const k = e.topic.split("/").pop().trim().toLowerCase();
    if (k) out.set(k, (out.get(k) || 0) + 1);
  }
  return out;
}
async function readWeeklyPromoteBreakdown(plugin, todayIso = "") {
  const [promEntries, retEntries] = await Promise.all([
    readDeltaLogEntries(plugin, "promoted"),
    readDeltaLogEntries(plugin, "retired")
  ]);
  const end = todayIso || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const start = shiftIsoDay(end, -6);
  const recentProm = promEntries.filter((e) => e.date >= start && e.date <= end);
  const recentRet = retEntries.filter((e) => e.date >= start && e.date <= end);
  const crystallized = recentRet.filter((e) => e.tag === "crystallized" || e.tag === "merged").length;
  const topics = recentProm.map((e) => e.topic.split("/").pop().trim().toLowerCase()).filter(Boolean);
  return { total: recentProm.length, topics, crystallized };
}
function tutorKeyOf(plugin, item) {
  if (!item) return "";
  return plugin?.scheduler?.local?.noteKey?.(item) || itemUid(item);
}
function getTutorDepthMap(plugin) {
  const out = /* @__PURE__ */ new Map();
  const saved = plugin?.lsGet?.("tutor-depth") || {};
  const localTutor = plugin?.scheduler?.local?.state?.tutor || {};
  for (const src of [saved, localTutor]) {
    if (!src || typeof src !== "object") continue;
    for (const [k, n] of Object.entries(src)) {
      const val = Math.max(0, Number(n) || 0);
      if (k && val > (out.get(k) || 0)) out.set(k, val);
    }
  }
  return out;
}
function bumpTutorDepth(plugin, item, delta = 1) {
  var _a;
  const key = tutorKeyOf(plugin, item);
  if (!key) return 0;
  const saved = { ...plugin?.lsGet?.("tutor-depth") };
  const localTutor = plugin?.scheduler?.local?.state?.tutor || {};
  const prev = Math.max(Number(saved[key]) || 0, Number(localTutor[key]) || 0);
  const next = Math.max(0, prev + delta);
  if (next > 0) saved[key] = next;
  else delete saved[key];
  plugin?.lsSet?.("tutor-depth", saved);
  const loc = plugin?.scheduler?.local;
  if (loc?.loaded && loc.state) {
    (_a = loc.state).tutor || (_a.tutor = {});
    if (next > 0) loc.state.tutor[key] = next;
    else delete loc.state.tutor[key];
    if (delta < 0) loc._tutorOverridden?.add(key);
    (loc.markDirty || loc.scheduleSave)?.call(loc);
  }
  plugin?.emitMap?.({ type: "tutor", it: item, count: next, delta });
  return next;
}
function migrateTutorDepthStorage(plugin, oldKey, newKey) {
  if (!plugin?.lsGet || !plugin?.lsSet || !oldKey || !newKey || oldKey === newKey) return false;
  const saved = plugin.lsGet("tutor-depth");
  if (!saved || typeof saved !== "object" || !Object.prototype.hasOwnProperty.call(saved, oldKey)) return false;
  const next = { ...saved };
  const merged = Math.max(Number(next[oldKey]) || 0, Number(next[newKey]) || 0);
  if (merged > 0) next[newKey] = merged;
  else delete next[newKey];
  delete next[oldKey];
  plugin.lsSet("tutor-depth", next);
  return true;
}

// src/host/local-scheduler.js
var emptyState = () => ({ v: 1, updatedAt: 0, cards: {}, byDay: {}, revlog: [] });
var mergeState = (disk, local) => mergeFsrsState(disk, local, FSRS_REVLOG_CAP);
var LocalScheduler = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.enabled = true;
    this.canAnswer = true;
    this.canSuspendCard = true;
    this.state = emptyState();
    this.loaded = false;
    this.saveTimer = null;
    this.pacingCache = null;
    this._keyCache = /* @__PURE__ */ new WeakMap();
    this._subCache = /* @__PURE__ */ new WeakMap();
    this._diskStat = null;
    this._ghostMap = null;
    this._ghostRef = null;
    this._ghostLen = 0;
    this._dirty = false;
    this._flushChain = Promise.resolve();
    this._tutorOverridden = /* @__PURE__ */ new Set();
    this._cfgCache = {};
  }
  _cached(key, raw, parse) {
    const hit = this._cfgCache[key];
    if (hit && hit.raw === raw) return hit.val;
    return (this._cfgCache[key] = { raw, val: parse(raw) }).val;
  }
  markDirty() {
    this._dirty = true;
    this.state.updatedAt = Date.now();
    this.scheduleSave();
  }
  statePath() {
    const dir = trimSlash(this.plugin.manifest?.dir || "");
    return dir ? `${dir}/${FSRS_STATE_FILE}` : FSRS_STATE_FILE;
  }
  async init() {
    if (this.loaded) return;
    this.loaded = true;
    const ad = this.plugin.app?.vault?.adapter, p = this.statePath();
    if (!ad?.exists || !ad?.read) return;
    try {
      if (await ad.exists(p)) {
        this._diskStat = await ad.stat?.(p).catch(() => null);
        const disk = JSON.parse(await ad.read(p));
        const empty = !this.state.updatedAt && !Object.keys(this.state.cards).length && !this.state.revlog.length;
        const adopted = empty ? adoptDiskState(disk, FSRS_REVLOG_CAP) : null;
        this.state = adopted || mergeState(disk, this.state);
      }
    } catch (e) {
      console.warn("[card-walk] 读取本地 FSRS 状态失败", e);
    }
  }
  scheduleSave() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.flush().catch((e) => console.warn("[card-walk] 保存 FSRS 状态", e)), FSRS_SAVE_DEBOUNCE_MS);
  }
  async flush({ force = false } = {}) {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    const run = async () => {
      var _a;
      if (!force && !this._dirty) return;
      const ad = this.plugin.app?.vault?.adapter, p = this.statePath();
      if (!ad?.write) return;
      const dir = p.includes("/") ? p.split("/").slice(0, -1).join("/") : "";
      if (dir && ad.exists && !await ad.exists(dir)) await ad.mkdir?.(dir);
      const overrides = new Set(this._tutorOverridden), localTutor = this.state.tutor || {};
      this._dirty = false;
      const st = ad.stat ? await ad.stat(p).catch(() => null) : null;
      const diskSame = ad.stat ? !st && !(ad.exists && await ad.exists(p)) || !!(this._diskStat && st && st.mtime === this._diskStat.mtime && st.size === this._diskStat.size) : false;
      if (!diskSame && ad.exists && ad.read && await ad.exists(p)) {
        try {
          this.state = mergeState(JSON.parse(await ad.read(p)), this.state);
        } catch {
        }
      } else if (this.state.revlog.length > FSRS_REVLOG_CAP) {
        this.state.revlog = this.state.revlog.slice(-FSRS_REVLOG_CAP);
      }
      if (overrides.size) {
        (_a = this.state).tutor || (_a.tutor = {});
        for (const k of overrides) {
          const n = Number(localTutor[k]) || 0;
          if (n > 0) this.state.tutor[k] = n;
          else delete this.state.tutor[k];
          this._tutorOverridden.delete(k);
        }
        if (!Object.keys(this.state.tutor).length) delete this.state.tutor;
      }
      this.state.updatedAt = Date.now();
      await ad.write(p, JSON.stringify(this.state));
      if (ad.stat) this._diskStat = await ad.stat(p).catch(() => null);
    };
    return this._flushChain = this._flushChain.then(run, run);
  }
  resolveWeights(subject = "") {
    const s = this.plugin.settings;
    if (subject) {
      const bySubj = this._cached("subjW", s.fsrsSubjectWeights, parseSubjectWeights);
      if (bySubj.has(subject)) return bySubj.get(subject);
    }
    return this._cached("w", s.fsrsWeights, normalizeWeights);
  }
  buildDayCost(todayBiz, day0, activeCardId) {
    const counts = /* @__PURE__ */ new Map();
    for (const [cid, rec] of Object.entries(this.state.cards)) {
      if (cid === activeCardId || rec?.q !== 2 || rec.buriedDay === todayBiz) continue;
      const off = Math.round((rec.due - day0) / DAY_MS);
      counts.set(off, (counts.get(off) || 0) + 1);
    }
    const todayNum = isoDayNum(todayBiz), easyDays = this._cached("easyDays", this.plugin.settings.fsrsEasyDays, parseEasyDays);
    return (d) => ((counts.get(d) || 0) + 1) / (easyDays.has(new Date((todayNum + d) * DAY_MS).getUTCDay()) ? 0.5 : 1);
  }
  fsrsOpts(nowMs2 = Date.now(), cardId = "", reps = 0, withFuzz = false, subject = "") {
    const s = this.plugin.settings, tr = this.plugin.tracker;
    const biz = tr.businessDay(nowMs2);
    const day0 = tr.businessMoment(nowMs2).valueOf();
    const useFuzz = !!(withFuzz && s.fsrsFuzz !== false);
    return {
      w: this.resolveWeights(subject),
      retention: s.fsrsRetention ?? 0.9,
      maxInterval: s.fsrsMaxInterval ?? 36500,
      learnSteps: this._cached("learn", s.fsrsLearnSteps, (v) => parseSteps(v, [6e4, 6e5])),
      relearnSteps: this._cached("relearn", s.fsrsRelearnSteps, (v) => parseSteps(v, [6e5])),
      nextDayDueMs: (days) => day0 + days * DAY_MS,
      dayDiff: (fromMs, toMs) => Math.max(0, isoDayNum(tr.businessDay(toMs)) - isoDayNum(tr.businessDay(fromMs))),
      fuzzRand: useFuzz ? rng(`${cardId}#${reps}#${biz}`) : null,
      dayCost: useFuzz ? this.buildDayCost(biz, day0, cardId) : null
    };
  }
  noteKey(it) {
    const c = this.plugin.app?.metadataCache?.getFileCache(it.file) || null, path = it.file?.path;
    const hit = this._keyCache.get(it);
    if (hit && hit.c === c && hit.text === it.text && hit.path === path) return hit.key;
    const cand = rankedBlockIds(it, c);
    const key = cand[0]?.id ? `b:${path}#${cand[0].id.toLowerCase()}` : `h:${path}#${fnv(cardText(it.text))}`;
    this._keyCache.set(it, { c, text: it.text, path, key });
    return key;
  }
  migrateNoteKey(oldKey, newKey) {
    if (!oldKey || !newKey || oldKey === newKey) return false;
    if (this.state.tutor && Object.prototype.hasOwnProperty.call(this.state.tutor, oldKey)) this._tutorOverridden.add(oldKey);
    const fsrsMoved = migrateFsrsNoteKey(this.state, oldKey, newKey), lsMoved = migrateTutorDepthStorage(this.plugin, oldKey, newKey);
    if (!fsrsMoved && !lsMoved) return false;
    this._keyCache = /* @__PURE__ */ new WeakMap();
    this._subCache = /* @__PURE__ */ new WeakMap();
    this._ghostMap = null;
    if (fsrsMoved) this.markDirty();
    return true;
  }
  subCardsOf(it) {
    const nk = this.noteKey(it);
    const hit = this._subCache.get(it);
    if (hit && hit.nk === nk && hit.text === it.text) return hit.subs;
    let subs;
    if (it.kind === "cloze") {
      const nums = clozeNumbers(it.text);
      subs = (nums.length ? nums : [1]).map((n) => ({ cardId: `${nk}:${n - 1}`, ord: n - 1, _clozeNum: n, _reverse: false }));
    } else {
      subs = isReversedCard(it.text) ? [0, 1].map((ord) => ({ cardId: `${nk}:${ord}`, ord, _clozeNum: null, _reverse: ord === 1 })) : [{ cardId: `${nk}:0`, ord: 0, _clozeNum: null, _reverse: false }];
    }
    this._subCache.set(it, { nk, text: it.text, subs });
    return subs;
  }
  ghostOf(cardId, maxDots = 3) {
    const revlog = this.state.revlog;
    if (!cardId || !Array.isArray(revlog)) return null;
    if (!this._ghostMap || this._ghostRef !== revlog || this._ghostLen !== revlog.length) {
      this._ghostMap = buildGhostMap(revlog, maxDots);
      this._ghostRef = revlog;
      this._ghostLen = revlog.length;
    }
    const lit = this._ghostMap.get(cardId);
    return lit != null ? { lit, total: maxDots } : null;
  }
  isDue(rec, nowMs2, todayEndMs, todayBiz) {
    if (!rec || rec.q === -1 || rec.buriedDay === todayBiz || rec.q === 0) return false;
    return rec.q === 2 ? rec.due < todayEndMs : rec.due <= nowMs2;
  }
  async openNotes(pool) {
    if (!pool) return null;
    const now = Date.now(), tr = this.plugin.tracker, biz = tr.businessDay(now);
    const day0 = tr.businessMoment(now).valueOf(), todayEnd = day0 + DAY_MS;
    const due = /* @__PURE__ */ new Set(), open = /* @__PURE__ */ new Set(), late = /* @__PURE__ */ new Map();
    for (const it of allCards(pool)) {
      const nk = this.noteKey(it);
      for (const sc of this.subCardsOf(it)) {
        const rec = this.state.cards[sc.cardId];
        if (rec?.q === -1 || rec?.buriedDay === biz) continue;
        if (!rec || rec.q === 0) {
          open.add(nk);
          continue;
        }
        if (this.isDue(rec, now, todayEnd, biz)) {
          due.add(nk);
          open.add(nk);
          if (rec.q === 2) {
            const ov = Math.floor((day0 - rec.due) / DAY_MS);
            const tier = ov >= 30 ? 3 : ov >= 7 ? 2 : ov >= 1 ? 1 : 0;
            if (tier > (late.get(nk) || 0)) late.set(nk, tier);
          }
        }
      }
    }
    return { due, open, late };
  }
  async inspectItem(it, { again } = {}) {
    const now = Date.now(), tr = this.plugin.tracker, biz = tr.businessDay(now);
    const day0 = tr.businessMoment(now).valueOf(), todayEnd = day0 + DAY_MS;
    const subs = this.subCardsOf(it);
    const cards = subs.map((sc) => {
      const rec = this.state.cards[sc.cardId] || createNewCard(now, biz);
      const queue = rec.buriedDay === biz ? -2 : rec.q;
      const _due = this.isDue(rec, now, todayEnd, biz);
      return { ...rec, ...sc, queue, interval: rec.ivl, _due };
    });
    const live = cards.filter((x) => x.queue >= 0);
    const card = live.find((x) => x._due) || live.find((x) => x.queue === 0) || [...live].sort((a, b) => a.due - b.due)[0] || cards[0];
    const statusText = card.queue === -1 ? t("suspended") : card.queue < -1 ? t("buried") : card.queue === 0 ? t("isNew") : card._due ? card.queue === 2 ? t("dueToday") : t("learning") : card.queue !== 2 ? t("learning") : card.due > day0 ? t("inDays", { n: Math.max(1, Math.round((card.due - day0) / DAY_MS)) }) : t("interval", { n: card.interval });
    const reviewable = card.queue === 0 || card.queue > 0 && card._due || !!again && (card.queue === 1 || card.queue === 3);
    const subject = !it.lang && this.plugin.subjects?.list?.().length ? this.plugin.subjects.of(it) : "";
    const opts = this.fsrsOpts(now, card.cardId, card.reps, false, subject);
    const _preview = reviewable ? previewRatings(card, now, opts, lang() === "zh") : null;
    const _siblings = subs.map((sc) => sc.cardId).filter((id) => id !== card.cardId);
    return {
      ok: true,
      statusText,
      card: { ...card, _preview, _subject: subject, _siblings },
      reviewable,
      targetCloze: cards.length > 1 && it.kind === "cloze" ? card._clozeNum : null,
      reverse: !!card._reverse,
      off: !reviewable
    };
  }
  async answer(card, ease, durSec) {
    var _a;
    const now = Date.now(), biz = this.plugin.tracker.businessDay(now);
    const burySibs = this.plugin.settings.fsrsBurySiblings ? card._siblings : null;
    const snap = captureAnswerSnap(this.state, card.cardId, burySibs, biz, now);
    const prev = this.state.cards[card.cardId] || createNewCard(now, biz);
    const clean = { s: prev.s, d: prev.d, q: prev.q, due: prev.due, ivl: prev.ivl, step: prev.step, reps: prev.reps, lapses: prev.lapses, last: prev.last, added: prev.added || biz };
    const res = reviewCard(clean, ease, now, this.fsrsOpts(now, card.cardId, clean.reps, true, card._subject || ""));
    this.state.cards[card.cardId] = res.card;
    if (burySibs?.length) {
      for (const sid of burySibs) {
        const sib = (_a = this.state.cards)[sid] || (_a[sid] = createNewCard(now, biz));
        if (sib.q !== -1) sib.buriedDay = biz;
      }
    }
    this.state.byDay[biz] = (this.state.byDay[biz] || 0) + 1;
    this.state.revlog.push([now, card.cardId, ease, Math.round(durSec * 1e3), res.ivlDays, clean.q === 0 ? 1 : clamp(clean.q, 1, 3)]);
    if (this.state.revlog.length > FSRS_REVLOG_CAP + 500) {
      this.state.revlog = this.state.revlog.slice(-FSRS_REVLOG_CAP);
    } else if (this._ghostMap && this._ghostRef === this.state.revlog && this._ghostLen === this.state.revlog.length - 1) {
      stepGhostMap(this._ghostMap, card.cardId, ease, 3);
      this._ghostLen = this.state.revlog.length;
    }
    this.markDirty();
    let undone = false;
    return {
      label: res.isReview ? t("nextDays", { n: res.ivlDays }) : t("soon"),
      prevIvl: clean.ivl,
      nextIvl: res.isReview ? res.ivlDays : 0,
      prevLast: clean.last,
      prevQueue: clean.q,
      undo: async () => {
        if (undone) return false;
        undone = true;
        restoreAnswerSnap(this.state, snap);
        this._ghostMap = null;
        this.markDirty();
        return true;
      }
    };
  }
  async suspendNote(it) {
    var _a, _b;
    const subs = this.subCardsOf(it), biz = this.plugin.tracker.businessDay(), prevs = [];
    for (const sc of subs) {
      const rec = (_a = this.state.cards)[_b = sc.cardId] || (_a[_b] = createNewCard(Date.now(), biz));
      if (rec.q !== -1) {
        prevs.push([sc.cardId, rec.q]);
        rec.pq = rec.q;
        rec.q = -1;
        rec.last = Date.now();
      }
    }
    if (prevs.length) this.markDirty();
    return {
      suspendedIds: prevs.map((x) => x[0]),
      undo: async () => {
        for (const [cid, pq] of prevs) {
          const r = this.state.cards[cid];
          if (r?.q === -1) {
            r.q = r.pq ?? pq;
            delete r.pq;
            r.last = Date.now();
          }
        }
        if (prevs.length) this.markDirty();
        return true;
      }
    };
  }
  async suspendCard(cardId) {
    var _a;
    const biz = this.plugin.tracker.businessDay(), rec = (_a = this.state.cards)[cardId] || (_a[cardId] = createNewCard(Date.now(), biz));
    const pq = rec.q === -1 ? rec.pq ?? 0 : rec.q;
    rec.pq = pq;
    rec.q = -1;
    rec.last = Date.now();
    this.markDirty();
    return { undo: async () => {
      const cur = this.state.cards[cardId];
      if (cur?.q === -1) {
        cur.q = cur.pq ?? pq;
        delete cur.pq;
        cur.last = Date.now();
        this.markDirty();
      }
      return true;
    } };
  }
  async buryCard(cardId) {
    var _a;
    const biz = this.plugin.tracker.businessDay(), rec = (_a = this.state.cards)[cardId] || (_a[cardId] = createNewCard(Date.now(), biz)), prev = rec.buriedDay || "";
    rec.buriedDay = biz;
    this.markDirty();
    return { undo: async () => {
      const cur = this.state.cards[cardId];
      if (cur) {
        if (prev) cur.buriedDay = prev;
        else delete cur.buriedDay;
        this.markDirty();
      }
      return true;
    } };
  }
  async nudgeNoteDue(it) {
    const now = Date.now(), tr = this.plugin.tracker, biz = tr.businessDay(now);
    const day0 = tr.businessMoment(now).valueOf(), todayEnd = day0 + DAY_MS, snaps = [];
    for (const sc of this.subCardsOf(it)) {
      const rec = this.state.cards[sc.cardId];
      if (!rec || rec.q === -1 || rec.q === 0) continue;
      if (this.isDue(rec, now, todayEnd, biz) && rec.buriedDay !== biz) continue;
      snaps.push([sc.cardId, rec.due, rec.buriedDay || "", rec.last || 0]);
      rec.due = rec.q === 2 ? day0 : now;
      delete rec.buriedDay;
      rec.last = now;
    }
    if (!snaps.length) return { ok: false, count: 0, undo: async () => true };
    this.markDirty();
    return {
      ok: true,
      count: snaps.length,
      undo: async () => {
        for (const [id, due, bDay, last] of snaps) {
          const cur = this.state.cards[id];
          if (!cur) continue;
          cur.due = due;
          cur.last = last;
          if (bDay) cur.buriedDay = bDay;
          else delete cur.buriedDay;
        }
        this.markDirty();
        return true;
      }
    };
  }
  async reviewDays() {
    return true;
  }
  getReviewDaysMap() {
    return this.state.byDay;
  }
  hasFreshPacingCache() {
    return !!(this.pacingCache && Date.now() - this.pacingCache.at < PACING_TTL_MS);
  }
  async recentAddedCount(pool) {
    if (this.hasFreshPacingCache()) return this.pacingCache.count;
    const now = Date.now(), cutMs = now - 14 * DAY_MS, cutIso = this.plugin.tracker.businessDay(cutMs);
    let count = 0;
    for (const it of allCards(pool)) {
      const subs = this.subCardsOf(it);
      const recs = subs.map((sc) => this.state.cards[sc.cardId]).filter(Boolean);
      const addedDates = recs.map((r) => r.added).filter(Boolean);
      if (addedDates.length ? addedDates.some((d) => d >= cutIso) : it.at >= cutMs) count++;
    }
    this.pacingCache = { at: now, count };
    return count;
  }
  revlogCsvPath() {
    const dir = trimSlash(this.plugin.manifest?.dir || "");
    return dir ? `${dir}/${FSRS_REVLOG_FILE}` : FSRS_REVLOG_FILE;
  }
  async exportRevlogCsv() {
    await this.init();
    const rows = (this.state.revlog || []).filter((r) => Array.isArray(r) && r.length >= 4);
    const path = this.revlogCsvPath();
    if (!rows.length) return { csv: "", count: 0, path };
    const csv = formatRevlogCsv(rows);
    const ad = this.plugin.app?.vault?.adapter;
    if (ad?.write) {
      const dir = path.includes("/") ? path.split("/").slice(0, -1).join("/") : "";
      if (dir && ad.exists && !await ad.exists(dir)) await ad.mkdir?.(dir);
      await ad.write(path, csv);
    }
    return { csv, count: rows.length, path };
  }
  async resolveAnkiTodayDue(ac, infos, dueSet) {
    try {
      const infoMap = new Map(infos.map((c) => [c.cardId, c]));
      const zero = await ac.anki("findCards", { query: "is:review -is:suspended prop:due=0" });
      if (zero?.length) {
        const hit = infoMap.get(zero[0]) || (await ac.anki("cardsInfo", { cards: [zero[0]] }))?.[0];
        if (hit && Number(hit.queue) === 2 && hit.due != null && Number.isFinite(Number(hit.due))) return Number(hit.due);
      }
      const anchor = infos.find((c) => Number(c.queue) === 2 && c.due != null && Number.isFinite(Number(c.due)));
      if (!anchor) return null;
      const hasProp = async (expr) => !!(await ac.anki("findCards", { query: `cid:${anchor.cardId} ${expr}` }))?.length;
      if (dueSet.has(anchor.cardId)) {
        let lo2 = 0, hi2 = 0;
        if (!await hasProp("prop:due>=0")) {
          lo2 = -1;
          while (!await hasProp(`prop:due>=${lo2}`)) {
            if (lo2 <= -36500) return null;
            hi2 = lo2;
            lo2 = Math.max(-36500, lo2 * 2);
          }
          hi2 = hi2 || -1;
          while (lo2 < hi2) {
            const mid = Math.ceil((lo2 + hi2) / 2);
            if (await hasProp(`prop:due>=${mid}`)) lo2 = mid;
            else hi2 = mid - 1;
          }
        }
        return Number(anchor.due) - lo2;
      }
      let lo = 1, hi = Math.max(2, Number(anchor.interval) || 2);
      while (!await hasProp(`prop:due<=${hi}`)) {
        if (hi >= 36500) return null;
        lo = hi + 1;
        hi = Math.min(36500, hi * 2);
      }
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (await hasProp(`prop:due<=${mid}`)) hi = mid;
        else lo = mid + 1;
      }
      return Number(anchor.due) - lo;
    } catch {
      return null;
    }
  }
  async importFromAnki(pool) {
    const p = this.plugin, ac = p.ankiClient;
    if (p.mobile) throw new Error("AnkiConnect is desktop only");
    if (!pool) pool = await p.poolService.walk();
    const byNid = /* @__PURE__ */ new Map();
    for (const it of allCards(pool)) {
      const nid = ac.nidOf(it);
      if (nid && !byNid.has(nid)) byNid.set(nid, it);
    }
    const nids = [...byNid.keys()], cardIds = [], now = Date.now(), tr = p.tracker, day0 = tr.businessMoment(now).valueOf();
    for (let i = 0; i < nids.length; i += 200) {
      const notes = await ac.anki("notesInfo", { notes: nids.slice(i, i + 200) });
      for (const x of notes || []) for (const cid of x?.cards || []) cardIds.push(cid);
    }
    const infos = [];
    for (let i = 0; i < cardIds.length; i += 200) infos.push(...await ac.anki("cardsInfo", { cards: cardIds.slice(i, i + 200) }) || []);
    const revIds = infos.filter((c) => c.queue === 2).map((c) => c.cardId);
    const dueSet = /* @__PURE__ */ new Set();
    if (revIds.length) {
      for (let i = 0; i < revIds.length; i += 200) {
        const chunk = revIds.slice(i, i + 200);
        const dues = await ac.anki("areDue", { cards: chunk });
        chunk.forEach((cid, idx) => {
          if (dues?.[idx]) dueSet.add(cid);
        });
      }
    }
    const todayAnkiDue = await this.resolveAnkiTodayDue(ac, infos, dueSet);
    let imported = 0, skipped = 0;
    for (const c of infos) {
      const it = byNid.get(Number(c.note ?? c.noteId));
      if (!it) {
        skipped++;
        continue;
      }
      const cid = `${this.noteKey(it)}:${Number(c.ord) || 0}`;
      const cur = this.state.cards[cid];
      const added = c.note ? tr.businessDay(Number(c.note)) : tr.businessDay(it.at);
      const q = Number(c.queue), ivl = Math.max(0, Number(c.interval) || 0);
      const due = q === 2 ? todayAnkiDue != null && c.due != null && Number.isFinite(Number(c.due)) ? day0 + (Number(c.due) - todayAnkiDue) * DAY_MS : dueSet.has(c.cardId) ? day0 : day0 + Math.max(1, ivl) * DAY_MS : (q === 1 || q === 3) && c.due ? Number(c.due) < 1e11 ? Number(c.due) * 1e3 : Number(c.due) : now;
      const importedLast = c.reps ? q === 2 ? Math.min(now, due - Math.max(1, ivl) * DAY_MS + 12 * 36e5) : now : 0;
      if (cur && cur.reps && cur.last >= importedLast && cur.reps >= (c.reps || 0)) {
        skipped++;
        continue;
      }
      const ms = c.memory_state || {};
      const subj = !it.lang && p.subjects?.list?.().length ? p.subjects.of(it) : "";
      const sm2 = memoryStateFromSm2((Number(c.factor) || 2500) / 1e3, ivl || 0.4, p.settings.fsrsRetention ?? 0.9, this.resolveWeights(subj));
      this.state.cards[cid] = {
        s: Number(ms.stability) || sm2.s,
        d: Number(ms.difficulty) || sm2.d,
        q: q < -1 ? 2 : q,
        due,
        ivl,
        step: 0,
        reps: Number(c.reps) || 0,
        lapses: Number(c.lapses) || 0,
        last: importedLast,
        added
      };
      imported++;
    }
    try {
      const byDay = await ac.anki("getNumCardsReviewedByDay");
      for (const [day, cnt] of byDay || []) this.state.byDay[day] = Math.max(this.state.byDay[day] || 0, Number(cnt) || 0);
    } catch {
    }
    this._dirty = true;
    await this.flush({ force: true });
    return { imported, skipped };
  }
  recordVerifiedBridges(bridgeIds) {
    const list = (bridgeIds || []).filter((s) => typeof s === "string" && s.includes("|"));
    if (!list.length) return { added: [], undo: async () => true };
    const prev = [...this.state.bridges || []];
    const set = new Set(prev);
    const added = [];
    for (const id of list) {
      if (!set.has(id)) {
        set.add(id);
        added.push(id);
      }
    }
    if (!added.length) return { added: [], undo: async () => true };
    const next = [...set].slice(-500);
    const nextSet = new Set(next);
    const evicted = prev.filter((id) => !nextSet.has(id));
    this.state.bridges = next;
    this.markDirty();
    return {
      added,
      undo: async () => {
        const addedSet = new Set(added);
        const keep = (this.state.bridges || []).filter((id) => !addedSet.has(id));
        const restored = [...evicted, ...keep];
        const dedup = [...new Set(restored)].slice(-500);
        if (dedup.length) this.state.bridges = dedup;
        else delete this.state.bridges;
        this.markDirty();
        return true;
      }
    };
  }
};

// src/host/scheduler.js
var AnkiScheduler = class {
  constructor(plugin) {
    this.plugin = plugin;
  }
  get enabled() {
    return !!this.plugin.settings.ankiReview;
  }
  get canAnswer() {
    return !this.plugin.mobile || !!this.plugin.sync.relay.on;
  }
  get canSuspendCard() {
    return !this.plugin.mobile;
  }
  async init() {
  }
  async flush() {
  }
  noteKey(it) {
    return this.plugin.ankiClient.nidOf(it);
  }
  openNotes(_pool) {
    return this.plugin.ankiClient.openNotes();
  }
  leechNoteKeys(lt, allowRpc = false) {
    return this.plugin.ankiClient.leechNoteKeys(lt, allowRpc);
  }
  hasFreshPacingCache() {
    return this.plugin.ankiClient.hasFreshPacingCache();
  }
  recentAddedCount(pool) {
    if (this.plugin.mobile) return Promise.resolve(null);
    const nids = this.hasFreshPacingCache() ? null : new Set(allCards(pool).map((it) => this.plugin.ankiClient.nidOf(it)).filter(Boolean));
    return this.plugin.ankiClient.recentAddedCount(nids);
  }
  reviewDays() {
    return this.plugin.ankiClient.reviewDays();
  }
  getReviewDaysMap() {
    return this.plugin.ankiClient.reviewDaysCache?.map || null;
  }
  async inspectItem(it, { again, wasReviewable } = {}) {
    const p = this.plugin, nid = p.ankiClient.nidOf(it);
    if (!nid) return { ok: true, statusText: t("notInAnki"), reviewable: false, off: true };
    if (p.mobile) {
      const snap = p.sync.snap;
      if (!p.sync.relay.on) return { ok: true, statusText: t("noRelay"), reviewable: false, off: true };
      if (!snap) return { ok: true, statusText: t("noSnap"), reviewable: false, off: true };
      const cids = snap.notes[String(nid)];
      if (!cids?.length) return { ok: true, statusText: t("noAnkiCard"), reviewable: false, off: true };
      const due = cids.find((c) => snap.due.has(c)), nw = cids.find((c) => snap.new.has(c)), lr = cids.find((c) => snap.learn.has(c));
      const cid = due || nw || lr || cids[0];
      const card2 = { cardId: cid, lapses: Number(snap.lapses?.[String(cid)] || 0) };
      const by = !again && p.sync.answeredSince(cids);
      const ok = !by && (!!(due || nw) || !!again && !!lr);
      const statusText2 = by ? by === p.local.dev ? t("answeredHere") : t("answeredOn", { dev: p.sync.devName(by) }) : wasReviewable && !ok ? t("changedElsewhere") : due ? t("dueToday") : nw ? t("isNew") : lr ? t("learning") : t("notDue");
      return { ok: true, statusText: statusText2, card: card2, reviewable: ok, targetCloze: null, reverse: false, off: !ok };
    }
    let cards;
    try {
      const ids = await p.ankiClient.anki("findCards", { query: `nid:${nid}` });
      if (!ids.length) return { ok: true, statusText: t("noAnkiCard"), reviewable: false, off: true };
      const [fetchedCards, due] = await Promise.all([
        p.ankiClient.anki("cardsInfo", { cards: ids }),
        p.ankiClient.anki("areDue", { cards: ids })
      ]);
      cards = fetchedCards;
      cards.forEach((x, i) => x._due = due[i]);
    } catch {
      return { ok: false, retryable: true, statusText: t("ankiDown"), reviewable: false, off: false };
    }
    const live = cards.filter((x) => x.queue >= 0);
    const card = live.find((x) => x._due) || live.find((x) => x.queue === 0) || live.sort((a, b) => a.due - b.due)[0] || cards[0];
    const queued = !again && p.sync.pendingFor(cards.map((x) => x.cardId));
    if (queued) return { ok: true, statusText: t("queuedPhone", { dev: p.sync.devName(queued.dev) }), card, reviewable: false, off: true };
    const statusText = await p.ankiClient.cardState(card);
    const reviewable = card.queue === 0 || card.queue > 0 && card._due || !!again && (card.queue === 1 || card.queue === 3);
    return {
      ok: true,
      statusText,
      card,
      reviewable,
      targetCloze: cards.length > 1 && it.kind === "cloze" ? card.ord + 1 : null,
      reverse: false,
      off: !reviewable
    };
  }
  async answer(card, ease, dur) {
    const p = this.plugin;
    if (p.mobile) {
      return { label: await p.sync.recordAnswer(card.cardId, ease, dur) ? t("savedUp") : t("savedLocal"), prevIvl: null, nextIvl: null, prevLast: null, prevQueue: null };
    }
    if (!await p.ankiClient.answerCard(card.cardId, ease, dur)) throw new Error(t("rejected"));
    const [after] = await p.ankiClient.anki("cardsInfo", { cards: [card.cardId] });
    p.ankiClient.invalidateDue();
    p.ankiClient.scheduleSync();
    p.sync.snapSoon();
    return {
      label: after.queue === 2 ? t("nextDays", { n: after.interval }) : t("soon"),
      prevIvl: Number(card.interval) || 0,
      nextIvl: after?.queue === 2 ? Number(after.interval) || 0 : 0,
      prevLast: null,
      prevQueue: Number(card.queue) || 0,
      checkDuration: p.settings.durationCheck ? async () => {
        try {
          const rv = (await p.ankiClient.anki("getReviewsOfCards", { cards: [card.cardId] }))?.[String(card.cardId)] || [];
          const last = rv.reduce((m, x) => !m || x.id > m.id ? x : m, null);
          return !!(last && last.time < 1e3);
        } catch {
          return false;
        }
      } : null
    };
  }
  async suspendNote(it) {
    if (this.plugin.mobile || !this.plugin.settings.ankiReview) return null;
    const nid = this.plugin.ankiClient.nidOf(it);
    return nid ? this.plugin.ankiClient.suspendNote(nid) : null;
  }
  suspendCard(cardId) {
    return this.plugin.ankiClient.suspendCard(cardId);
  }
};
var SchedulerRouter = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.anki = new AnkiScheduler(plugin);
    this.local = new LocalScheduler(plugin);
  }
  isLocal() {
    return this.plugin.settings.schedulerMode !== "anki";
  }
  active() {
    return this.isLocal() ? this.local : this.anki;
  }
  get enabled() {
    return this.active().enabled;
  }
  get canAnswer() {
    return this.active().canAnswer;
  }
  get canSuspendCard() {
    return this.active().canSuspendCard;
  }
  init() {
    return this.local.init();
  }
  flush(opts) {
    return this.local.loaded ? this.local.flush(opts) : Promise.resolve();
  }
  noteKey(it) {
    return this.active().noteKey(it);
  }
  syncFirstSeen(pool) {
    return syncPoolFirstSeen(this.plugin, pool);
  }
  bornDayOf(it) {
    return cardBornDay(this.plugin, it);
  }
  openNotes(pool) {
    if (pool) this.syncFirstSeen(pool);
    return this.active().openNotes(pool);
  }
  hasFreshPacingCache() {
    return this.active().hasFreshPacingCache();
  }
  recentAddedCount(pool) {
    return this.active().recentAddedCount(pool);
  }
  reviewDays() {
    return this.active().reviewDays();
  }
  getReviewDaysMap() {
    return this.active().getReviewDaysMap();
  }
  inspectItem(it, opts) {
    return this.active().inspectItem(it, opts);
  }
  answer(card, ease, dur) {
    return this.active().answer(card, ease, dur);
  }
  suspendNote(it) {
    return this.active().suspendNote(it);
  }
  suspendCard(cardId) {
    return this.active().suspendCard(cardId);
  }
  buryCard(cardId) {
    return this.active().buryCard?.(cardId) || null;
  }
  nudgeNoteDue(it) {
    return this.isLocal() ? this.local.nudgeNoteDue(it) : Promise.resolve({ ok: false, count: 0, undo: async () => true });
  }
  async leechNoteKeys(lt, allowRpc = false) {
    if (!lt || lt <= 0) return /* @__PURE__ */ new Set();
    if (this.isLocal()) {
      const out = /* @__PURE__ */ new Set();
      for (const [cid, rec] of Object.entries(this.local.state.cards || {})) {
        if (rec?.q !== -1 && Number(rec?.lapses) >= lt) {
          const idx = cid.lastIndexOf(":");
          if (idx > 0) out.add(cid.slice(0, idx));
        }
      }
      return out;
    }
    return this.anki.leechNoteKeys(lt, allowRpc);
  }
  ghostOf(card) {
    if (!this.isLocal() || !card?.cardId || !(Number(card.reps) > 0)) return null;
    return this.local.ghostOf(card.cardId, 3);
  }
  upcomingDue(days = 7) {
    if (!this.isLocal()) return null;
    const now = Date.now(), tr = this.plugin.tracker;
    return computeUpcomingDue(this.local.state.cards, tr.businessMoment(now).valueOf(), tr.businessDay(now), days);
  }
};

// src/host/relay.js
var import_obsidian4 = require("obsidian");
var Relay = class {
  constructor(plugin) {
    this.plugin = plugin;
  }
  get on() {
    const s = this.plugin.settings;
    return !!(String(s.relayUrl).trim() && String(s.relayToken).trim());
  }
  async run(cmds) {
    const s = this.plugin.settings;
    const r = await withTimeout(
      (0, import_obsidian4.requestUrl)({
        url: trimSlash(String(s.relayUrl).trim()) + "/pipeline",
        method: "POST",
        contentType: "application/json",
        headers: { Authorization: "Bearer " + String(s.relayToken).trim() },
        body: JSON.stringify(cmds),
        throw: false
      }),
      RELAY_TIMEOUT_MS,
      "timeout"
    );
    let out = null;
    try {
      out = r.json;
    } catch {
    }
    if (r.status !== 200) throw new Error(out?.error || `HTTP ${r.status}`);
    const bad = Array.isArray(out) && out.find((x) => x && x.error);
    if (bad) throw new Error(bad.error);
    return (out || []).map((x) => x?.result);
  }
};
var SyncManager = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.relay = new Relay(plugin);
    this.devices = {};
    this.ans = {};
    this.goalAll = {};
    this.snap = null;
    this.snapV = null;
    this.syncState = this.relay.on ? { connecting: true } : { off: true };
    this.ankiUp = false;
    this.polling = false;
    this.snapping = false;
    this.lastPollAt = 0;
    this.snapCheckedAt = 0;
    this.snapSig = null;
    this._snapDirty = false;
    this.failCount = 0;
    this._lastUiSig = "";
    this.goalPushed = null;
    this.snapTimer = null;
    this.noteCards = null;
  }
  initMobileSnap() {
    const c = this.plugin.lsGet("snap");
    if (c?.v && c.snap) this.setSnap(c.snap, c.v);
  }
  stop() {
    clearTimeout(this.snapTimer);
    this.snapTimer = null;
  }
  loopTick() {
    if (this.plugin.scheduler?.isLocal()) return;
    if (!this.relay.on || this.polling) return;
    const since = Date.now() - (this.lastPollAt || 0);
    const backoff = this.failCount ? Math.min(12e4, 5e3 * Math.pow(2, this.failCount - 1)) : 0;
    if (this.plugin.mobile) {
      if (typeof document !== "undefined" && document.hidden) return;
      if ((this.plugin.views().length || this.outbox().length) && since >= Math.max(4800, backoff)) this.poll();
      return;
    }
    const hidden = typeof document !== "undefined" && document.hidden;
    const base = this.phoneActive() ? 4800 : this.phoneActive(30 * 60 * 1e3) ? 29800 : hidden ? 179800 : 59800;
    if (since >= Math.max(base, backoff)) this.poll();
  }
  phoneActive(within = PHONE_ACTIVE_MS) {
    const now = Date.now();
    return Object.values(this.devices).some((d) => d.kind === "mobile" && now - d.at < within);
  }
  devName(id) {
    return id === this.plugin.local.dev ? this.plugin.local.name : this.devices[id]?.name || id;
  }
  async poll(loud) {
    if (this.plugin.scheduler?.isLocal()) return;
    const p = this.plugin;
    if (!this.relay.on) {
      this.syncState = { off: true };
      this.refreshUI();
      return;
    }
    if (this.polling) return;
    this.polling = true;
    let changed = false, err = null;
    try {
      const now = Date.now(), dev = p.local.dev;
      if (!p.mobile) this.ankiUp = await p.ankiClient.anki("version").then(() => true, () => false);
      const hb = { name: p.local.name, kind: p.mobile ? "mobile" : "desktop", at: now, v: p.manifest.version };
      if (!p.mobile) {
        hb.anki = this.ankiUp;
        hb.checked = this.snapCheckedAt || 0;
      }
      const cmds = [["HSET", RELAY_KEYS.hb, dev, JSON.stringify(hb)]];
      const goal = JSON.stringify(p.local.goalHist || {});
      if (goal !== this.goalPushed) cmds.push(["HSET", RELAY_KEYS.goal, dev, goal]);
      const out = p.mobile ? this.outbox() : [];
      for (const x of out) {
        cmds.push(["HSETNX", RELAY_KEYS.ans, x.id, JSON.stringify({ cid: x.cid, ease: x.ease, dur: x.dur, at: x.at, dev, state: "queued" })]);
      }
      const iHb = cmds.push(["HGETALL", RELAY_KEYS.hb]) - 1;
      const iV = cmds.push(["GET", RELAY_KEYS.snapv]) - 1;
      const iAns = cmds.push(["HGETALL", RELAY_KEYS.ans]) - 1;
      const iGoal = cmds.push(["HGETALL", RELAY_KEYS.goal]) - 1;
      const r = await this.relay.run(cmds);
      this.goalPushed = goal;
      if (out.length) this.markUploaded(out.map((x) => x.id));
      this.devices = parseHash(r[iHb]);
      this.ans = parseHash(r[iAns]);
      this.goalAll = parseHash(r[iGoal]);
      if (p.mobile) {
        const v = r[iV];
        if (v && v !== this.snapV) {
          const [raw] = await this.relay.run([["GET", RELAY_KEYS.snap]]);
          if (raw) {
            const parsed = JSON.parse(raw);
            this.setSnap(parsed, v);
            p.lsSet("snap", { v, snap: parsed });
            changed = true;
          }
        }
        this.pruneMine();
      } else if (this.ankiUp) {
        if (await this.applyQueued()) changed = true;
      }
      this.failCount = 0;
      this.syncState = { ok: true, at: Date.now() };
    } catch (e) {
      err = e;
      this.failCount = Math.min((this.failCount || 0) + 1, 5);
      this.syncState = { ok: false, err: shortErr(e), at: Date.now() };
      if (loud) new import_obsidian4.Notice(t("err", { e: this.syncState.err }));
    } finally {
      this.polling = false;
      this.lastPollAt = Date.now();
    }
    if (!err && !p.mobile && this.ankiUp) await this.maybeSnapshot().catch((e) => console.warn("[card-walk] 推快照", e));
    if (changed) {
      p.ankiClient.invalidateDue();
      p.views().forEach((v) => v.recheck());
    }
    this.refreshUI({ force: changed || !!loud });
  }
  refreshUI({ force = false } = {}) {
    const sv = this.statusView();
    const done = this.plugin.tracker?.goalDone?.() ?? 0;
    const sig = `${sv.level}|${sv.text}|${sv.sub || ""}|${sv.hint || ""}|${done}|${Object.keys(this.devices || {}).length}`;
    if (!force && sig === this._lastUiSig) return;
    this._lastUiSig = sig;
    for (const v of this.plugin.views()) {
      v.renderSync();
      v.updateGoal();
    }
  }
  outbox() {
    return (this.plugin.local.mine || []).filter((x) => !x.up);
  }
  markUploaded(ids) {
    const s = new Set(ids);
    for (const x of this.plugin.local.mine || []) if (s.has(x.id)) x.up = true;
    this.plugin.saveLocal();
  }
  pruneMine() {
    const cut = Date.now() - MINE_TTL_MS, mine = this.plugin.local.mine || [];
    const before = mine.length;
    this.plugin.local.mine = mine.filter((x) => !x.up || x.at > cut || this.ans[x.id] && !isTerminalAnswer(this.ans[x.id]));
    if (this.plugin.local.mine.length !== before) this.plugin.saveLocal();
  }
  async recordAnswer(cid, ease, dur) {
    var _a;
    const p = this.plugin;
    const x = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, cid, ease, dur, at: Date.now(), up: false };
    ((_a = p.local).mine || (_a.mine = [])).push(x);
    p.saveLocal();
    try {
      const body = { cid, ease, dur, at: x.at, dev: p.local.dev, state: "queued" };
      await this.relay.run([["HSETNX", RELAY_KEYS.ans, x.id, JSON.stringify(body)]]);
      this.markUploaded([x.id]);
      this.ans[x.id] = body;
      this.syncState = { ok: true, at: Date.now() };
    } catch (e) {
      this.syncState = { ok: false, err: shortErr(e), at: Date.now() };
    }
    this.refreshUI();
    return x.up;
  }
  answeredSince(cids) {
    const p = this.plugin, at = this.snap?.at || 0;
    if ((p.local.mine || []).some((x) => x.at > at && cids.includes(x.cid))) return p.local.dev;
    const hit = Object.values(this.ans).find((x) => x.at > at && x.state !== "rejected" && cids.includes(x.cid));
    return hit ? hit.dev : null;
  }
  pendingFor(cids) {
    return Object.values(this.ans).find((x) => (x.state === "queued" || x.state === "applying") && cids.includes(x.cid)) || null;
  }
  setSnap(raw, v) {
    this.snap = { ...raw, due: new Set(raw.due || []), new: new Set(raw.new || []), learn: new Set(raw.learn || []), notes: raw.notes || {}, subj: raw.subj || {}, lapses: raw.lapses || {} };
    this.snapV = v;
    this.plugin.ankiClient.invalidateReviewDays();
  }
  recentAnswers() {
    const p = this.plugin, day = dayStartMs(), out = /* @__PURE__ */ new Map();
    for (const [id, x] of Object.entries(this.ans)) {
      if (x.at >= day || !isTerminalAnswer(x)) out.set(id, { id, ...x });
    }
    for (const x of p.local.mine || []) {
      if (!out.has(x.id) && (x.at >= day || !x.up)) {
        out.set(x.id, { id: x.id, cid: x.cid, ease: x.ease, at: x.at, dev: p.local.dev, state: x.up ? "queued" : "local" });
      }
    }
    return [...out.values()].sort((a, b) => b.at - a.at);
  }
  async applyQueued() {
    const p = this.plugin, now = Date.now(), dev = p.local.dev;
    const list = Object.entries(this.ans).map(([id, x]) => ({ id, ...x }));
    const results = [], todo = list.filter((x) => x.state === "queued");
    const staleApplying = list.filter((x) => x.state === "applying" && now - (x.claimAt || 0) > CLAIM_STALE_MS);
    if (staleApplying.length) {
      const staleCids = [...new Set(staleApplying.map((x) => x.cid))];
      const revMap = await p.ankiClient.anki("getReviewsOfCards", { cards: staleCids }) || {};
      for (const x of staleApplying) {
        const rv = revMap[String(x.cid)] || [];
        if (rv.some((r) => r.id >= x.claimAt)) results.push({ ...x, state: "applied", doneAt: now });
        else todo.push(x);
      }
    }
    const old = list.filter((x) => isTerminalAnswer(x) && now - (x.doneAt || x.at) > ANSWER_TTL_MS).map((x) => x.id);
    if (!todo.length && !results.length && !old.length) return false;
    todo.sort((a, b) => a.at - b.at);
    const enc = (x) => JSON.stringify(omitId(x));
    if (todo.length) await this.relay.run(todo.map((x) => ["HSET", RELAY_KEYS.ans, x.id, enc({ ...x, state: "applying", by: dev, claimAt: now })]));
    for (const x of todo) {
      try {
        if (!await p.ankiClient.answerCard(x.cid, x.ease, x.dur || 0)) {
          results.push({ ...x, state: "rejected", err: t("cardDeleted"), doneAt: Date.now() });
          continue;
        }
        let ivl = 0;
        try {
          const [info] = await p.ankiClient.anki("cardsInfo", { cards: [x.cid] });
          if (info?.queue === 2) ivl = info.interval;
        } catch {
        }
        results.push({ ...x, state: "applied", ivl, doneAt: Date.now() });
      } catch {
        results.push({ ...x, state: "queued", claimAt: void 0 });
        break;
      }
    }
    for (const x of todo) if (!results.some((r) => r.id === x.id)) results.push({ ...x, state: "queued", claimAt: void 0 });
    const cmds = results.map((x) => ["HSET", RELAY_KEYS.ans, x.id, enc(x)]);
    if (old.length) cmds.push(["HDEL", RELAY_KEYS.ans, ...old]);
    await this.relay.run(cmds);
    for (const x of results) this.ans[x.id] = omitId(x);
    for (const id of old) delete this.ans[id];
    if (results.some((x) => x.state === "applied")) {
      p.ankiClient.scheduleSync();
      this.snapCheckedAt = 0;
      p.ankiClient.invalidateReviewDays();
    }
    return results.length > 0;
  }
  snapSoon() {
    if (this.plugin.scheduler?.isLocal()) return;
    if (this.plugin.mobile || !this.relay.on) return;
    this._snapDirty = true;
    clearTimeout(this.snapTimer);
    this.snapTimer = setTimeout(() => {
      this.snapCheckedAt = 0;
      this.maybeSnapshot().then(() => this.refreshUI(), () => {
      });
    }, SNAP_SOON_MS);
  }
  async maybeSnapshot() {
    if (this.plugin.mobile || !this.relay.on || this.snapping) return;
    const now = Date.now();
    if (!this.phoneActive(30 * 60 * 1e3) && this.snapSig != null && !this._snapDirty) return;
    if (now - (this.snapCheckedAt || 0) < (this.phoneActive() ? 15e3 : 10 * 60 * 1e3)) return;
    this.snapping = true;
    try {
      const snap = await this.buildSnapshot();
      const body = JSON.stringify(snap), sig = fnv(body);
      if (sig !== this.snapSig) {
        const v = String(now);
        await this.relay.run([["SET", RELAY_KEYS.snap, body.slice(0, -1) + `,"at":${now}}`], ["SET", RELAY_KEYS.snapv, v]]);
        this.snapSig = sig;
      }
      this._snapDirty = false;
      this.snapCheckedAt = now;
    } finally {
      this.snapping = false;
    }
  }
  async buildSnapshot() {
    const p = this.plugin, pool = await p.poolService.walk();
    const nids = [...new Set(allCards(pool).map((it) => p.ankiClient.nidOf(it)).filter(Boolean).map(String))];
    const known = this.noteCards || (this.noteCards = {});
    const miss = nids.filter((n) => !known[n]).map(Number);
    for (let i = 0; i < miss.length; i += 200) {
      const info = await p.ankiClient.anki("notesInfo", { notes: miss.slice(i, i + 200) });
      for (const x of info || []) if (x?.noteId) known[String(x.noteId)] = x.cards || [];
    }
    const notes = {}, mineCids = /* @__PURE__ */ new Set();
    for (const n of nids) if (known[n]) {
      notes[n] = known[n];
      known[n].forEach((c) => mineCids.add(c));
    }
    const [due, nw, learn] = await Promise.all([`is:due ${ANKI_LIVE}`, `is:new ${ANKI_LIVE}`, `is:learn ${ANKI_LIVE}`].map((q) => p.ankiClient.anki("findCards", { query: q })));
    let byDay = {};
    try {
      byDay = Object.fromEntries((await p.ankiClient.anki("getNumCardsReviewedByDay")).slice(0, 60));
    } catch {
    }
    const own = (a) => a.filter((c) => mineCids.has(c)).sort((x, y) => x - y);
    const subj = p.lsGet("subj") || {};
    const late = Object.fromEntries([...await p.ankiClient.lateNotes()].filter(([nid]) => notes[nid]));
    const lt = Math.max(0, Number(p.settings.leechThreshold) || 0), lapses = {};
    if (lt > 0) {
      try {
        const leechCids = own(await p.ankiClient.anki("findCards", { query: `prop:lapses>=${lt} ${ANKI_LIVE}` }));
        for (let i = 0; i < leechCids.length; i += 200) {
          const info = await p.ankiClient.anki("cardsInfo", { cards: leechCids.slice(i, i + 200) });
          for (const c of info || []) if (c?.lapses >= lt) lapses[String(c.cardId)] = Number(c.lapses);
        }
      } catch {
      }
    }
    return { v: 1, notes, due: own(due), new: own(nw), learn: own(learn), late, lapses, byDay, subj: subj.map || {}, subjSig: subj.sig || "" };
  }
  statusView() {
    const p = this.plugin, s = this.syncState || {}, now = Date.now();
    if (!this.relay.on) return { level: "off", text: t(p.mobile ? "offM" : "offD") };
    if (s.connecting) return { level: "off", text: t("connecting") };
    const sub = p.mobile ? this.mobileSummary() : "";
    if (s.ok === false) {
      const local = p.mobile ? this.outbox().length : 0;
      return { level: "bad", text: t("err", { e: s.err }) + (local ? t("errLocal", { n: local }) : ""), sub };
    }
    if (!p.mobile) {
      if (!this.ankiUp) {
        const waiting = Object.values(this.ans).filter((x) => x.state === "queued").length;
        return { level: "warn", text: t("dAnkiDown") + (waiting ? t("dWaiting", { n: waiting }) : "") };
      }
      const day = dayStartMs();
      const fromPhone = Object.values(this.ans).filter((x) => x.state === "applied" && x.dev !== p.local.dev && (x.doneAt || 0) >= day).length;
      const phones = Object.values(this.devices).filter((d) => d.kind === "mobile").sort((a, b) => b.at - a.at);
      const extra = fromPhone ? t("dFromPhone", { n: fromPhone }) : "";
      if (phones[0] && now - phones[0].at < PHONE_ACTIVE_MS) return { level: "ok", text: t("dPhone", { dev: phones[0].name, ago: ago(phones[0].at) }), sub: extra };
      return { level: "ok", text: t("dIdle", { ago: ago(this.snapCheckedAt || s.at) }) + (phones[0] ? t("dNoPhone", { ago: ago(phones[0].at) }) : ""), sub: extra };
    }
    const pcs = Object.values(this.devices).filter((d) => d.kind === "desktop").sort((a, b) => b.at - a.at);
    const pc = pcs[0];
    if (!pc) return { level: "warn", text: t("mNever"), sub };
    if (now - pc.at > ONLINE_MS) return { level: "warn", text: t("mOffline", { ago: ago(pc.at) }), sub, hint: t("hintOffline") };
    if (!pc.anki) return { level: "warn", text: t("mNoAnki"), sub, hint: t("hintNoAnki") };
    return { level: "ok", text: t("mLive", { ago: ago(Math.max(pc.checked || 0, this.snap?.at || 0)) }), sub };
  }
  mobileSummary() {
    const day = dayStartMs();
    const mine = (this.plugin.local.mine || []).filter((x) => x.at >= day);
    if (!mine.length) return "";
    const st = (x) => x.up ? this.ans[x.id]?.state || "queued" : "local";
    const a = mine.filter((x) => st(x) === "applied").length;
    const rj = mine.filter((x) => st(x) === "rejected").length;
    const l = mine.filter((x) => st(x) === "local").length;
    return t("mToday", { n: mine.length, a, w: mine.length - a - rj - l }) + (l ? t("mLocal", { n: l }) : "") + (rj ? t("mRejected", { n: rj }) : "");
  }
};

// src/core/audio-policy.js
var AUDIO_MASTER_GAIN = 0.55;
var AUDIO_PRESETS = [15, 25, 45, 70];
function normalizeVolume(raw, fallback = DEFAULTS.fxVolume) {
  const fb = Number.isFinite(Number(fallback)) ? Math.round(Math.max(0, Math.min(100, Number(fallback)))) : DEFAULTS.fxVolume;
  if (raw === "" || raw == null) return fb;
  const v = Number(raw);
  if (!Number.isFinite(v)) return fb;
  return Math.round(Math.max(0, Math.min(100, v)));
}
function fxVol(s) {
  if (s?.fxSound === false) return 0;
  const n = normalizeVolume(s?.fxVolume) / 100;
  return Math.pow(n, 1.5);
}
function isSoundEnabled(s) {
  return !!(s?.fxSound !== false && normalizeVolume(s?.fxVolume) > 0);
}
function resolveSoundPack(s, isPlayMode, { forcePlay = false, pack = "" } = {}) {
  if (pack) return pack;
  return forcePlay || isPlayMode ? normalizeFxPack(s?.fxPack) : "classic";
}
function toggleSoundState(s) {
  const curVol = normalizeVolume(s?.fxVolume);
  if (isSoundEnabled(s)) return { fxSound: false, fxVolume: curVol };
  return { fxSound: true, fxVolume: curVol > 0 ? curVol : DEFAULTS.fxVolume };
}
function setVolumeState(_s, nextVol) {
  const v = normalizeVolume(nextVol, 0);
  return { fxVolume: v, fxSound: v > 0 };
}

// src/ui/audio-fx.js
var PACK_SPEC = {
  marimba: { upBase: 523.25, downF: [293.66, 220], hardF: 440, durScale: 1.05 },
  paper: { upBase: 587.33, downF: [260, 175], hardF: 493.88, durScale: 0.7 },
  chime: { upBase: 659.25, downF: [392, 293.66], hardF: 523.25, durScale: 1.25 }
};
var packCfg = (pack) => PACK_SPEC[pack] || null;
var jit = (v, pct) => v * (1 + (Math.random() * 2 - 1) * pct);
var BUS = /* @__PURE__ */ new WeakMap();
var NOISE_BUF = /* @__PURE__ */ new WeakMap();
var AUDIO_IDLE_MS = 5e3;
var AudioFX = {
  ctx: null,
  _idleTimer: null,
  touchIdle(ac) {
    clearTimeout(this._idleTimer);
    this._idleTimer = null;
    if (!ac || typeof ac.suspend !== "function") return;
    this._idleTimer = setTimeout(() => {
      this._idleTimer = null;
      if (this.ctx === ac && ac.state === "running") ac.suspend().catch(() => {
      });
    }, AUDIO_IDLE_MS);
  },
  audio() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!this.ctx) this.ctx = new C();
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {
    });
    this.touchIdle(this.ctx);
    return this.ctx;
  },
  noiseBuffer(ac) {
    let buf = NOISE_BUF.get(ac);
    if (buf) return buf;
    const n = Math.max(1, Math.ceil((ac.sampleRate || 44100) * 0.5));
    buf = ac.createBuffer(1, n, ac.sampleRate || 44100);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    NOISE_BUF.set(ac, buf);
    return buf;
  },
  bus(ac) {
    const hit = BUS.get(ac);
    if (hit) return hit;
    const master = ac.createGain();
    master.gain.value = AUDIO_MASTER_GAIN;
    master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 14;
    comp.ratio.value = 4;
    comp.attack.value = 3e-3;
    comp.release.value = 0.12;
    comp.connect(master);
    const room = ac.createGain();
    room.gain.value = 1;
    room.connect(comp);
    if (typeof ac.createDelay === "function") {
      const lpf = ac.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = 2400;
      const wet = ac.createGain();
      wet.gain.value = 0.13;
      lpf.connect(wet);
      wet.connect(comp);
      for (const sec of [0.039, 0.068]) {
        const d = ac.createDelay(0.2);
        d.delayTime.value = sec;
        room.connect(d);
        d.connect(lpf);
      }
    }
    const entry = { dry: comp, room };
    BUS.set(ac, entry);
    return entry;
  },
  tone(ac, dest, f0, f1, dur, delay, gain, type = "sine", cut = 0, attack = 2e-3) {
    const t0 = ac.currentTime + (delay || 0);
    const safeDur = Math.max(attack + 0.01, dur);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + safeDur);
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(2e-4, gain), t0 + attack);
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + safeDur);
    let node = o;
    if (cut) {
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = cut;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + safeDur + 0.04);
  },
  noise(ac, dest, dur, delay, gain, f0, f1, q = 1, attack = 2e-3) {
    const t0 = ac.currentTime + (delay || 0);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    if (dur <= 0.5) {
      const buf = this.noiseBuffer(ac);
      src.buffer = buf;
      const bufDur = typeof buf.duration === "number" ? buf.duration : 0.5;
      const maxOff = Math.max(0, bufDur - dur - 0.02);
      src.start(t0, maxOff > 0 ? Math.random() * maxOff : 0);
    } else {
      const n = Math.max(1, Math.ceil(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      src.buffer = buf;
      src.start(t0);
    }
    f.type = "bandpass";
    f.Q.value = q;
    f.frequency.setValueAtTime(Math.max(40, f0), t0);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(2e-4, gain), t0 + Math.min(attack, dur * 0.4));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.stop(t0 + dur + 0.02);
  },
  hit(ac, dest, pack, freq, dur, delay, gain, opts = {}) {
    const f = jit(Math.max(20, freq), 4e-3), gn = jit(gain, 0.06);
    if (pack === "paper") {
      const pgn = gn * 1.45;
      this.tone(ac, dest, Math.max(95, f * 0.36), Math.max(60, f * 0.18), 0.036, delay, pgn * 0.6, "sine", 0, 18e-4);
      this.noise(ac, dest, 0.014, delay, pgn * 0.48, 2100, 3700, 1.7, 15e-4);
      if (opts.tick !== false) this.noise(ac, dest, 0.01, delay + 0.018, pgn * 0.38, 3200, 4400, 1.8, 1e-3);
      this.tone(ac, dest, f, f, Math.min(0.16, dur * 0.55), delay, pgn * 0.45, "sine", 2400, 2e-3);
      return;
    }
    if (pack === "chime") {
      const cgn = gn * 0.84;
      this.tone(ac, dest, f, f, dur * 1.15, delay, cgn * 0.46, "sine", 0, 2e-3);
      this.tone(ac, dest, f * 1.0023, f * 1.0023, dur * 1.12, delay, cgn * 0.42, "sine", 0, 2e-3);
      this.tone(ac, dest, f * 2, f * 2, dur * 0.52, delay, cgn * 0.22, "sine", 0, 2e-3);
      this.tone(ac, dest, f * 2.756, f * 2.756, dur * 0.26, delay, cgn * 0.08, "sine", 0, 2e-3);
      this.tone(ac, dest, Math.min(12e3, f * 4.5), Math.min(12e3, f * 4.5), 0.014, delay, cgn * 0.06, "sine", 0, 1e-3);
      return;
    }
    this.noise(ac, dest, 0.018, delay, gn * 0.24, Math.min(8e3, f * 3.1), Math.min(9e3, f * 2.2), 2.4, 1e-3);
    this.tone(ac, dest, f * 2.1, f * 1.1, 0.014, delay, gn * 0.16, "sine", 0, 1e-3);
    this.tone(ac, dest, f, f, dur, delay, gn * 0.72, "triangle", 2200, 2e-3);
    this.tone(ac, dest, f, f, dur * 1.05, delay, gn * 0.32, "sine", 0, 2e-3);
    this.tone(ac, dest, f * 3.98, f * 3.98, Math.max(0.04, dur * 0.22), delay, gn * 0.2, "sine", 0, 2e-3);
  },
  arp(ac, dest, pack, ratios, baseF, dur, step, gain, opts) {
    ratios.forEach((r, i) => this.hit(ac, dest, pack, baseF * r, dur, i * step, gain, opts));
  },
  reveal(vol, pack) {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const { dry, room } = this.bus(ac), cfg = packCfg(pack), v = 0.12 * vol;
    if (!cfg) {
      this.noise(ac, dry, 0.15, 0, v, 900, 4200, 0.9, 0.015);
      this.tone(ac, dry, 1318.5, 1318.5, 0.22, 0.08, v * 0.6, "sine", 0, 0.015);
      return;
    }
    if (pack === "paper") {
      this.noise(ac, room, 0.025, 0, v * 0.5, 1200, 2600, 1.4, 2e-3);
      this.noise(ac, room, 0.065, 0.02, v * 0.9, 1700, 4900, 1.2, 2e-3);
      this.hit(ac, room, pack, cfg.upBase * 2, 0.12, 0.032, v * 0.55, { tick: false });
      return;
    }
    this.noise(ac, room, 0.035, 0, v * 0.45, 750, 1900, 1.1, 3e-3);
    this.noise(ac, room, 0.11, 0.018, v * 0.8, 1100, 4400, 0.95, 4e-3);
    this.hit(ac, room, pack, cfg.upBase * 2, 0.2 * cfg.durScale, 0.055, v * 0.58);
  },
  erase(vol, pack) {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const { dry, room } = this.bus(ac), cfg = packCfg(pack), v = 0.15 * vol;
    this.noise(ac, cfg ? room : dry, 0.2, 0, v, 3400, 460, 0.85, 3e-3);
    this.hit(ac, cfg ? room : dry, cfg ? pack : "marimba", 180, 0.18, 0.08, v * 0.65, { tick: false });
  },
  up(vol, shift = 0, pack = "classic", tier = 0) {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const { dry, room } = this.bus(ac), cfg = packCfg(pack);
    const k = Math.pow(2, Math.min(12, Math.max(0, shift)) / 12);
    if (!cfg) {
      const v2 = 0.17 * vol;
      for (const [f, d] of [[523.25, 0], [659.25, 0.07], [783.99, 0.14], [1046.5, 0.21]]) {
        this.tone(ac, dry, f * k, f * k, 0.32, d, v2, "triangle", 0, 0.015);
      }
      this.tone(ac, dry, 1568 * k, 2093 * k, 0.45, 0.27, v2 * 0.4, "sine", 0, 0.015);
      return;
    }
    const b = cfg.upBase * k, v = 0.15 * vol, step = pack === "paper" ? 0.042 : 0.054;
    const ratios = tier >= 3 ? [0.5, 1, 1.25, 1.5, 2, 2.25] : tier === 2 ? [0.5, 1, 1.25, 1.5, 2] : tier === 1 ? [1, 1.25, 1.5, 2] : [1, 1.5];
    this.arp(ac, room, pack, ratios, b, 0.25 * cfg.durScale, step, v);
  },
  easy(vol, shift = 0, pack = "marimba", tier = 0) {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac);
    const k = Math.pow(2, Math.min(12, Math.max(0, shift)) / 12);
    const ratios = tier >= 1 ? [1, 1.5, 2, 2.25, 2.5] : [1, 1.5, 2, 2.5];
    this.arp(ac, room, pack, ratios, cfg.upBase * k, 0.24 * cfg.durScale, 0.036, 0.14 * vol);
  },
  hard(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac), v = 0.13 * vol;
    this.hit(ac, room, pack, cfg.hardF, 0.18 * cfg.durScale, 0, v * 0.85, { tick: false });
    this.hit(ac, room, pack, cfg.hardF * 1.1225, 0.22 * cfg.durScale, 0.07, v * 0.9);
  },
  down(vol, pack = "classic") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const { dry, room } = this.bus(ac), cfg = packCfg(pack);
    if (!cfg) {
      const v2 = 0.22 * vol;
      this.tone(ac, dry, 196, 165, 0.46, 0, v2, "sine", 700, 0.015);
      this.tone(ac, dry, 131, 110, 0.58, 0.1, v2 * 0.75, "sine", 480, 0.015);
      return;
    }
    const v = 0.13 * vol;
    this.hit(ac, room, pack, cfg.downF[0], 0.15 * cfg.durScale, 0, v * 0.85, { tick: false });
    this.hit(ac, room, pack, cfg.downF[1], 0.19 * cfg.durScale, 0.065, v * 0.75, { tick: false });
  },
  flowUp(vol, tier = 1, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac);
    const st = tier >= 3 ? 7 : tier === 2 ? 4 : 0;
    const b = cfg.upBase * Math.pow(2, st / 12);
    this.arp(ac, room, pack, [1, 1.25, 1.5, 2], b, 0.28 * cfg.durScale, 0.048, 0.15 * vol);
  },
  rescue(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac);
    this.arp(ac, room, pack, [0.75, 1, 1.25, 1.5, 2], cfg.upBase, 0.29 * cfg.durScale, 0.052, 0.15 * vol);
  },
  milestone(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac), v = 0.145 * vol;
    this.hit(ac, room, pack, cfg.upBase * 0.5, 0.45 * cfg.durScale, 0, v * 0.75, { tick: false });
    this.arp(ac, room, pack, [1, 1.25, 1.5, 2, 2.25, 2.5], cfg.upBase, 0.36 * cfg.durScale, 0.048, v);
  },
  burn(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac), v = 0.14 * vol;
    this.hit(ac, room, "chime", cfg.upBase * 0.5, 0.55 * cfg.durScale, 0, v * 0.7);
    this.hit(ac, room, "chime", cfg.upBase * 0.75, 0.5 * cfg.durScale, 0.04, v * 0.65);
    this.arp(ac, room, "chime", [1, 1.5, 2, 3], cfg.upBase, 0.44 * cfg.durScale, 0.06, v * 0.85);
  },
  quest(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac), v = 0.13 * vol;
    this.noise(ac, room, 0.014, 0, v * 0.5, 1800, 3200, 1.5, 1e-3);
    this.arp(ac, room, pack, [1.5, 2], cfg.upBase, 0.25 * cfg.durScale, 0.055, v);
  },
  stamp(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac), v = 0.14 * vol;
    this.noise(ac, room, 0.022, 0, v * 0.55, 850, 2400, 1.4, 15e-4);
    this.hit(ac, room, pack, cfg.upBase * 0.5, 0.16 * cfg.durScale, 0, v * 0.72, { tick: false });
    this.arp(ac, room, pack, [1, 1.5, 2], cfg.upBase, 0.24 * cfg.durScale, 0.044, v * 0.88);
  },
  star(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac), v = 0.145 * vol;
    this.arp(ac, room, pack, [1, 1.25, 1.5, 2], cfg.upBase, 0.28 * cfg.durScale, 0.042, v * 0.85);
    this.arp(ac, room, "chime", [2, 2.5, 3], cfg.upBase, 0.34 * cfg.durScale, 0.055, v * 0.65);
  },
  halfway(vol, pack = "marimba") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const cfg = packCfg(pack) || PACK_SPEC.marimba, { room } = this.bus(ac), v = 0.125 * vol;
    this.arp(ac, room, pack, [1, 1.25, 1.5], cfg.upBase, 0.24 * cfg.durScale, 0.048, v);
  },
  goal(vol, pack = "classic") {
    if (!vol) return;
    const ac = this.audio();
    if (!ac) return;
    const { dry, room } = this.bus(ac), cfg = packCfg(pack), v = 0.13 * vol;
    if (!cfg) {
      for (const [f, d] of [[261.63, 0], [329.63, 0.05], [392, 0.1], [523.25, 0.15]]) {
        this.tone(ac, dry, f, f, 1.3, d, v, "triangle", 2400, 0.015);
      }
      [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => this.tone(ac, dry, f, f, 0.28, 0.25 + i * 0.07, v * 0.5, "sine", 0, 0.015));
      return;
    }
    this.arp(ac, room, pack, [0.5, 0.75, 1, 1.25, 1.5], cfg.upBase, 0.55 * cfg.durScale, 0.045, v * 0.85);
    this.arp(ac, room, "chime", [2, 2.25, 2.5, 3], cfg.upBase, 0.36 * cfg.durScale, 0.065, v * 0.55);
  },
  _previewTimers: [],
  clearPreview() {
    for (const id of this._previewTimers) clearTimeout(id);
    this._previewTimers = [];
  },
  preview(vol, pack = "marimba") {
    this.clearPreview();
    if (!vol) return;
    this.reveal(vol, pack);
    if (!packCfg(pack)) {
      this._previewTimers = [
        setTimeout(() => this.up(vol, 0, pack), 600),
        setTimeout(() => this.down(vol, pack), 1500),
        setTimeout(() => this.erase(vol, pack), 2400)
      ];
      return;
    }
    this._previewTimers = [
      setTimeout(() => this.up(vol, 0, pack, 0), 360),
      setTimeout(() => this.up(vol, 4, pack, 1), 780),
      setTimeout(() => this.easy(vol, 7, pack, 2), 1180),
      setTimeout(() => this.rescue(vol, pack), 1620),
      setTimeout(() => this.down(vol, pack), 2150)
    ];
  },
  dispose() {
    clearTimeout(this._idleTimer);
    this._idleTimer = null;
    this.clearPreview();
    if (this.ctx) {
      this.ctx.close?.().catch(() => {
      });
      this.ctx = null;
    }
  }
};

// src/ui/dom.js
var import_obsidian5 = require("obsidian");
var import_view = require("@codemirror/view");
var reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
function glide(el, dy, from = 28) {
  if (!el?.animate || reducedMotion()) return;
  if (dy == null) {
    el.animate([{ transform: `translateY(${from}px)`, opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: GLIDE_MS, easing: GLIDE_EASE });
  } else if (Math.abs(dy) >= 2) {
    el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: GLIDE_MS, easing: GLIDE_EASE });
  }
}
var flipPose = (dy, deg) => `perspective(900px) translateY(${dy}px) rotateX(${deg}deg) scale(${dy ? 0.97 : 1})`;
function flipIn(el, dir = 1) {
  if (!el?.animate || reducedMotion()) return;
  const transformOrigin = dir > 0 ? "50% 100%" : "50% 0%";
  el.animate([
    { transform: flipPose(36 * dir, 26 * dir), transformOrigin, opacity: 0 },
    { transform: flipPose(0, 0), transformOrigin, opacity: 1 }
  ], { duration: GLIDE_MS, easing: GLIDE_EASE });
}
function collapseCard(el, onDone) {
  el.setCssStyles({ height: el.offsetHeight + "px" });
  el.addClass("is-leaving");
  const raf = el.ownerDocument?.defaultView?.requestAnimationFrame || requestAnimationFrame;
  raf(() => el.setCssStyles({ height: "0px" }));
  setTimeout(() => onDone ? onDone() : el.remove(), GLIDE_MS);
}
var nextFrame = (win) => new Promise((r) => (win?.requestAnimationFrame || requestAnimationFrame)(() => r()));
async function centerOn(sc, measure) {
  const win = sc?.ownerDocument?.defaultView || (typeof window !== "undefined" ? window : null);
  for (let i = 0; i < 10; i++) {
    await nextFrame(win);
    await nextFrame(win);
    const m = measure();
    if (!m) return;
    const s = sc.getBoundingClientRect();
    const delta = m.top + m.height / 2 - (s.top + s.height / 2);
    if (Math.abs(delta) < 2) return;
    const before = sc.scrollTop;
    sc.scrollTop = before + delta;
    if (Math.abs(sc.scrollTop - before) < 1) return;
  }
}
function previewElAt(renderer, line) {
  const sec = (renderer.sections || []).find((s) => s.start && s.end && s.lines !== 0 && s.start.line <= line && line <= s.end.line);
  if (!sec || !sec.el || !sec.el.isConnected || !sec.el.firstElementChild) return null;
  const lis = sec.el.querySelectorAll(`li[data-line="${line - sec.start.line}"]`);
  return lis.length ? lis[lis.length - 1] : sec.el.firstElementChild;
}
function ownRange(el) {
  const range = (el.ownerDocument || document).createRange();
  if (el.tagName === "LI") {
    range.setStart(el, 0);
    const sub = [...el.children].find((c) => /^(UL|OL)$/.test(c.tagName) || c.classList.contains("list-children"));
    if (sub) range.setEndBefore(sub);
    else range.setEnd(el, el.childNodes.length);
  } else range.selectNodeContents(el);
  return range;
}
async function revealLine(view, line) {
  if (!view || !view.getMode) return;
  if (view.getMode() === "source") {
    const ed = view.editor, cm = ed && ed.cm;
    if (!cm) return;
    line = Math.max(0, Math.min(line, ed.lastLine()));
    const text = ed.getLine(line);
    const from = text.match(LINE_PREFIX_RE)[0].length;
    const to = Math.max(from, stripBlockId(text).replace(/\s+$/, "").length);
    ed.setSelection({ line, ch: from }, { line, ch: to });
    ed.focus();
    const pos = cm.state.doc.line(line + 1).from;
    cm.dispatch({ effects: import_view.EditorView.scrollIntoView(pos, { y: "center" }) });
    await centerOn(cm.scrollDOM, () => {
      const b = cm.lineBlockAt(pos);
      return { top: cm.documentTop + b.top, height: b.height };
    });
    return;
  }
  const pm = view.previewMode, rd = pm && pm.renderer, sc = rd && rd.previewEl;
  if (!sc) return;
  pm.applyScroll(line);
  let el = null;
  for (let i = 0; i < 12 && !el; i++) {
    await sleep(i ? 80 : 30);
    el = previewElAt(rd, line);
  }
  if (!el) return;
  await centerOn(sc, () => {
    const cur = previewElAt(rd, line);
    return cur ? ownRange(cur).getBoundingClientRect() : null;
  });
  const target = previewElAt(rd, line);
  if (!target) return;
  const sel = (target.ownerDocument?.defaultView || window).getSelection();
  sel.removeAllRanges();
  sel.addRange(ownRange(target));
}
async function openAt(app, file, line, evt) {
  const ws = app.workspace, mod = evt && import_obsidian5.Keymap.isModEvent(evt);
  let leaf = mod === "split" || mod === "window" ? null : ws.getLeavesOfType("markdown").find((l) => {
    const root = l.getRoot();
    return root !== ws.leftSplit && root !== ws.rightSplit && (l.view?.file?.path || l.getViewState().state?.file) === file.path;
  });
  if (leaf) {
    await leaf.loadIfDeferred?.();
    ws.setActiveLeaf(leaf, { focus: true });
    await ws.revealLeaf(leaf);
    leaf.view.setEphemeralState?.({ line });
  } else {
    leaf = ws.getLeaf(mod || "tab");
    await leaf.openFile(file, { eState: { line } });
  }
  await sleep(60);
  await revealLine(leaf.view, line);
}

// src/core/theme.js
var UI_THEMES = ["default", "cyber"];
var normalizeTheme = (v) => UI_THEMES.includes(v) ? v : "default";
var nextTheme = (v) => normalizeTheme(v) === "cyber" ? "default" : "cyber";
var MAP_PALETTES = Object.freeze({
  default: Object.freeze({
    dark: Object.freeze({
      cyber: false,
      paper: "#0b0f14",
      ink: "#dce8f5",
      edge: "#526379",
      gridColor: "#202d3b",
      slab: "#314256",
      litSlab: "#354b65",
      cbd: "#194366",
      base: "#172332",
      shadow: "#0b172a44",
      accent: "#38ccf8",
      rock: ["#8496aa", "#4f627b", "#172433"],
      legacy: ["#8295ab", "#536479", "#26384a"],
      blue: ["#51aef4", "#216ab4", "#103765"],
      glass: ["#78d6f7", "#3888b8", "#1d5278"],
      fresh: ["#8bc8ec", "#538cb2", "#294b6c"],
      hot: ["#65e3ff", "#009ce6", "#17569e"],
      monument: ["#d9efff", "#7fa8c9", "#365674"],
      root: ["#2777a8", "#164e78", "#0b2c47"],
      healthGood: ["#4bd29b", "#2a8c66", "#16503a"],
      healthWarn: ["#f2b755", "#be7c1e", "#6d450c"],
      healthBad: ["#f27676", "#b84545", "#692222"],
      weatherWarn: "#e8a849",
      cliffFill: "#e0a53c24",
      cliffStroke: "#e0a53cbb"
    }),
    light: Object.freeze({
      cyber: false,
      paper: "#f3f5f8",
      ink: "#14181f",
      edge: "#899bad",
      gridColor: "#dae1ea",
      slab: "#d0dbe6",
      litSlab: "#dde8f5",
      cbd: "#d2e9ff",
      base: "#ecf1f8",
      shadow: "#0b172a44",
      accent: "#17569e",
      rock: ["#738599", "#45566c", "#253344"],
      legacy: ["#aabacb", "#76899f", "#4e6074"],
      blue: ["#51aef4", "#216ab4", "#103765"],
      glass: ["#cfefff", "#7db8dd", "#467fa5"],
      fresh: ["#e4f4ff", "#7ba6c7", "#436e93"],
      hot: ["#65e3ff", "#009ce6", "#17569e"],
      monument: ["#ffffff", "#a8c7e0", "#55799c"],
      root: ["#3b82b8", "#235c8d", "#153b5e"],
      healthGood: ["#34a979", "#217a56", "#134b35"],
      healthWarn: ["#e3a033", "#b47412", "#6d4408"],
      healthBad: ["#e05d5d", "#ad3636", "#661b1b"],
      weatherWarn: "#c97b14",
      cliffFill: "#d98a1c1f",
      cliffStroke: "#b87914bb"
    })
  }),
  cyber: Object.freeze({
    dark: Object.freeze({
      cyber: true,
      paper: "#050712",
      ink: "#e4f6ff",
      edge: "#4a5e94",
      gridColor: "#142246",
      slab: "#141e3c",
      litSlab: "#1d2c5a",
      cbd: "#1b245c",
      base: "#0b1126",
      shadow: "#02040d88",
      accent: "#29e3ff",
      bgGlow: ["#0f1b46", "#050712"],
      bgNebula: "rgba(139, 92, 246, 0.16)",
      rock: ["#6c7ca6", "#374469", "#151d36"],
      legacy: ["#7c78a6", "#4a4673", "#221e42"],
      blue: ["#38f2ff", "#5c4df2", "#1e1a66"],
      glass: ["#8bf7ff", "#2ec8e6", "#1b3a6b"],
      fresh: ["#8ec8e8", "#3e588c", "#1b284d"],
      hot: ["#a8ffff", "#00e5ff", "#6b38fb"],
      monument: ["#f2e9ff", "#b58cff", "#4c2c96"],
      root: ["#a56eff", "#6531c9", "#2c1266"],
      healthGood: ["#2ef2b1", "#169c74", "#0a4d3c"],
      healthWarn: ["#ffbe3d", "#c47d14", "#663c06"],
      healthBad: ["#ff4d8d", "#b5225b", "#590e2d"],
      weatherWarn: "#ff9e42",
      cliffFill: "#a855f724",
      cliffStroke: "#c084fccc"
    }),
    light: Object.freeze({
      cyber: true,
      paper: "#edf2fc",
      ink: "#12162b",
      edge: "#7b8bb8",
      gridColor: "#ced9f2",
      slab: "#d4def5",
      litSlab: "#c8d7fa",
      cbd: "#d8d4ff",
      base: "#e4ecfc",
      shadow: "#14103838",
      accent: "#0284c7",
      bgGlow: ["#f5f8ff", "#e4ecfc"],
      bgNebula: "rgba(124, 58, 237, 0.09)",
      rock: ["#6b7796", "#424c6b", "#242b42"],
      legacy: ["#8d87b0", "#625c85", "#3d375c"],
      blue: ["#22d3ee", "#4f46e5", "#261f7a"],
      glass: ["#a5f3fc", "#38bdf8", "#3730a3"],
      fresh: ["#c7e8ff", "#6d88c4", "#3b4e82"],
      hot: ["#38e8ff", "#0284c7", "#6d28d9"],
      monument: ["#ffffff", "#a78bfa", "#5b21b6"],
      root: ["#8b5cf6", "#5b21b6", "#311068"],
      healthGood: ["#10b981", "#059669", "#065f46"],
      healthWarn: ["#f59e0b", "#d97706", "#78350f"],
      healthBad: ["#f43f5e", "#be123c", "#6f0b25"],
      weatherWarn: "#d97706",
      cliffFill: "#7c3aed1a",
      cliffStroke: "#7c3aedbb"
    })
  })
});
function resolveMapPalette(theme, isDark) {
  return MAP_PALETTES[normalizeTheme(theme)][isDark ? "dark" : "light"];
}
var FX_PARTICLE_PALETTES = Object.freeze({
  default: Object.freeze({
    again: ["#e0a53c", "#d67a6b", "#c98a1b", "#e8b88a"],
    hard: ["#e0a53c", "#f0b84c", "#c89b54", "#ffe09a"],
    good: ["#3fa877", "#5cc495", "#ffd166", "#78e08f"],
    easy: ["#48dbfb", "#70e6ff", "#ffd166", "#a29bfe", "#fff2a6"],
    rescue: ["#1dd1a1", "#5cc495", "#ffd166", "#fff2a6"],
    milestone: ["#ffd166", "#f6b93b", "#fff2a6", "#ff9f43", "#78e08f"],
    burn: ["#ffd166", "#f6b93b", "#fff2a6", "#ff9f43", "#78e08f"],
    star: ["#ffd166", "#fff2a6", "#f6b93b", "#ff9f43", "#5cc495"],
    stamp: ["#5cc495", "#1dd1a1", "#ffd166", "#78e08f"],
    up: ["#ffd166", "#ff9f43", "#ff6b6b", "#1dd1a1", "#48dbfb"],
    down: ["#8b97a6", "#6b7785", "#9a8074", "#7d6b6b"]
  }),
  cyber: Object.freeze({
    again: ["#ff4d8d", "#ff7aa8", "#c026d3", "#a77bff"],
    hard: ["#ffbe3d", "#ff9e42", "#a77bff", "#e6f7ff"],
    good: ["#29e3ff", "#2ef2b1", "#a77bff", "#e6f7ff"],
    easy: ["#29e3ff", "#78f5ff", "#a77bff", "#e6f7ff", "#2ef2b1"],
    rescue: ["#2ef2b1", "#29e3ff", "#a77bff", "#e6f7ff"],
    milestone: ["#29e3ff", "#a77bff", "#e6f7ff", "#2ef2b1", "#ffbe3d"],
    burn: ["#a77bff", "#29e3ff", "#e6f7ff", "#c084fc", "#2ef2b1"],
    star: ["#e6f7ff", "#29e3ff", "#a77bff", "#2ef2b1", "#ffbe3d"],
    stamp: ["#29e3ff", "#2ef2b1", "#a77bff", "#e6f7ff"],
    up: ["#29e3ff", "#a77bff", "#2ef2b1", "#e6f7ff", "#ff4d8d"],
    down: ["#4a5e94", "#6b7280", "#7c3aed", "#374151"]
  })
});
function resolveFxPalette(theme, kind, up = true, gold = false) {
  const set = FX_PARTICLE_PALETTES[normalizeTheme(theme)];
  return set[kind] || (gold ? set.milestone : up ? set.up : set.down);
}
function resolveSparkColor(theme, { ease = 3, isBig = false, isStar = false } = {}) {
  if (normalizeTheme(theme) === "cyber") {
    if (isStar || isBig) return "#a77bff";
    if (ease === 1) return "#ff4d8d";
    if (ease === 4) return "#29e3ff";
    return "#2ef2b1";
  }
  if (isStar || isBig) return "#ffd166";
  if (ease === 1) return "#e0a53c";
  if (ease === 4) return "#48dbfb";
  return "#5cc495";
}

// src/ui/fx.js
var activeTheme = "default";
var STAGES2 = /* @__PURE__ */ new WeakMap();
var ACTIVE_STAGES = /* @__PURE__ */ new Set();
var FX_MAX_PARTICLES = 220;
function pushParticle(st, p) {
  if (st.ps.length >= FX_MAX_PARTICLES) st.ps.shift();
  st.ps.push(p);
}
function drawStar(g, x, y, r, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const rad = i % 2 === 0 ? r * 1.45 : r * 0.45;
    if (i === 0) g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  g.closePath();
  g.fill();
  g.restore();
}
function ensureStage() {
  const doc = window.activeDocument || document, win = doc.defaultView || window;
  let st = STAGES2.get(doc);
  if (!st || !st.cv.isConnected) {
    const cv = doc.createElement("canvas");
    cv.className = "cw-fx";
    doc.body.appendChild(cv);
    st = { doc, win, cv, g: cv.getContext("2d"), ps: [], rings: [], comets: [], raf: null, last: 0, W: 0, H: 0, dpr: 1 };
    STAGES2.set(doc, st);
  }
  ACTIVE_STAGES.add(st);
  const dpr = Math.min(win.devicePixelRatio || 1, 2), W = win.innerWidth, H = win.innerHeight;
  if (st.W !== W || st.H !== H || st.dpr !== dpr) {
    st.W = W;
    st.H = H;
    st.dpr = dpr;
    st.cv.width = W * dpr;
    st.cv.height = H * dpr;
    st.cv.setCssStyles({ width: W + "px", height: H + "px" });
  }
  if (st.raf == null) {
    st.last = (win.performance || performance).now();
    const step = (now) => {
      const k = Math.min(34, Math.max(4, now - st.last)) / 16.7;
      st.last = now;
      const g = st.g;
      g.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      g.clearRect(0, 0, st.W, st.H);
      for (let i = st.rings.length - 1; i >= 0; i--) {
        const r = st.rings[i];
        if (r.delay > 0) {
          r.delay -= k * 16.7;
          continue;
        }
        r.rad += r.speed * k;
        if (r.rad >= r.max) {
          st.rings.splice(i, 1);
          continue;
        }
        const p = 1 - r.rad / r.max;
        g.globalAlpha = r.alpha * p;
        g.strokeStyle = r.color;
        g.lineWidth = 2.2 * p + 0.5;
        g.beginPath();
        g.arc(r.x, r.y, r.rad, 0, 6.2832);
        g.stroke();
      }
      for (let i = st.comets.length - 1; i >= 0; i--) {
        const c = st.comets[i];
        c.t = Math.min(1, c.t + k * 16.7 / c.dur);
        const ease = c.t * c.t * (2.6 - 1.6 * c.t);
        const u = 1 - ease;
        const x = u * u * c.x0 + 2 * u * ease * c.cx + ease * ease * c.x1;
        const y = u * u * c.y0 + 2 * u * ease * c.cy + ease * ease * c.y1;
        c.trail.push({ x, y });
        if (c.trail.length > 6) c.trail.shift();
        c.trail.forEach((pt, idx) => {
          const f = (idx + 1) / c.trail.length;
          g.globalAlpha = f * 0.72;
          g.fillStyle = c.color;
          g.beginPath();
          g.arc(pt.x, pt.y, 1.4 + f * (c.gold ? 2.8 : 2.1), 0, 6.2832);
          g.fill();
        });
        g.globalAlpha = 0.95;
        g.fillStyle = "#fff8dc";
        g.beginPath();
        g.arc(x, y, c.gold ? 3 : 2.3, 0, 6.2832);
        g.fill();
        if (c.t >= 1) {
          st.comets.splice(i, 1);
          st.rings.push({ x: c.x1, y: c.y1, rad: 1, max: c.gold ? 28 : 20, speed: 2.3, alpha: 0.7, color: c.color, delay: 0 });
          for (let j = 0; j < 6; j++) {
            const a = Math.PI * 2 * j / 6 + Math.random() * 0.4, sp = 1.2 + Math.random() * 1.6;
            pushParticle(st, { kind: "dot", x: c.x1, y: c.y1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 1.8, c: c.color, life: 1, dec: 0.045, grav: 0.03, drag: 0.92, a: 0, va: 0 });
          }
          try {
            c.onArrive?.();
          } catch (e) {
            console.warn("[card-walk] fx onArrive", e);
          }
        }
      }
      for (let i = st.ps.length - 1; i >= 0; i--) {
        const p = st.ps[i];
        if (p.delay > 0) {
          p.delay -= k * 16.7;
          continue;
        }
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.vy += p.grav * k;
        if (p.maxVy && p.vy > p.maxVy) p.vy = p.maxVy;
        const d = Math.pow(p.drag, k);
        p.vx *= d;
        p.vy *= d;
        p.a += p.va * k;
        if (p.wobble) p.x += Math.sin(p.a) * 0.55 * k;
        p.life -= p.dec * k;
        if (p.life <= 0 || p.y > st.H + 24) {
          st.ps.splice(i, 1);
          continue;
        }
        g.globalAlpha = Math.min(1, p.life * (p.kind === "ribbon" ? 1.5 : 1.2)) * (p.alpha ?? 1);
        g.fillStyle = p.c;
        if (p.kind === "ribbon") {
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.a);
          const fh = p.h * Math.abs(Math.cos(p.a * 1.7)) + 1;
          g.fillRect(-p.w / 2, -fh / 2, p.w, fh);
          g.restore();
        } else if (p.kind === "star") {
          drawStar(g, p.x, p.y, p.r * (0.45 + p.life * 0.7), p.a);
        } else if (p.kind === "streak") {
          const ang = Math.atan2(p.vy, p.vx), len = Math.max(3, Math.hypot(p.vx, p.vy) * 2.5);
          g.save();
          g.translate(p.x, p.y);
          g.rotate(ang);
          g.beginPath();
          g.ellipse(0, 0, len, p.r * 0.72, 0, 0, 6.2832);
          g.fill();
          g.restore();
        } else {
          g.beginPath();
          g.arc(p.x, p.y, p.r * (p.life * 0.7 + 0.3), 0, 6.2832);
          g.fill();
        }
      }
      if (st.ps.length || st.rings.length || st.comets.length) {
        st.raf = win.requestAnimationFrame(step);
      } else {
        st.raf = null;
        ACTIVE_STAGES.delete(st);
        st.cv.width = 0;
        st.cv.height = 0;
        st.cv.remove();
        STAGES2.delete(st.doc);
      }
    };
    st.raf = win.requestAnimationFrame(step);
  }
  return st;
}
var FX = {
  setTheme(theme) {
    activeTheme = normalizeTheme(theme);
  },
  reveal: (vol, pack) => AudioFX.reveal(vol, pack),
  erase: (vol, pack) => AudioFX.erase(vol, pack),
  up: (vol, shift = 0, pack = "classic", tier = 0) => AudioFX.up(vol, shift, pack, tier),
  easy: (vol, shift = 0, pack = "marimba", tier = 0) => AudioFX.easy(vol, shift, pack, tier),
  hard: (vol, pack = "marimba") => AudioFX.hard(vol, pack),
  down: (vol, pack = "classic") => AudioFX.down(vol, pack),
  flowUp: (vol, tier = 1, pack = "marimba") => AudioFX.flowUp(vol, tier, pack),
  rescue: (vol, pack = "marimba") => AudioFX.rescue(vol, pack),
  milestone: (vol, pack = "marimba") => AudioFX.milestone(vol, pack),
  burn: (vol, pack = "marimba") => AudioFX.burn(vol, pack),
  quest: (vol, pack = "marimba") => AudioFX.quest(vol, pack),
  stamp: (vol, pack = "marimba") => AudioFX.stamp(vol, pack),
  star: (vol, pack = "marimba") => AudioFX.star(vol, pack),
  halfway: (vol, pack = "marimba") => AudioFX.halfway(vol, pack),
  goal: (vol, pack = "classic") => AudioFX.goal(vol, pack),
  preview: (vol, pack = "marimba") => AudioFX.preview(vol, pack),
  dispose() {
    for (const st of ACTIVE_STAGES) {
      if (st.raf != null) st.win.cancelAnimationFrame(st.raf);
      st.raf = null;
      st.ps.length = st.rings.length = st.comets.length = 0;
      st.cv.width = 0;
      st.cv.height = 0;
      st.cv.remove();
      STAGES2.delete(st.doc);
    }
    ACTIVE_STAGES.clear();
    AudioFX.dispose();
  },
  _lastFloatAt: 0,
  _lastFloatY: 0,
  _floatStack: 0,
  float(rect, text, cls = "") {
    if (reducedMotion() || !rect) return;
    const now = Date.now();
    if (now - this._lastFloatAt < 460 && Math.abs(rect.top - this._lastFloatY) < 42) {
      this._floatStack = (this._floatStack + 1) % 4;
    } else {
      this._floatStack = 0;
    }
    this._lastFloatAt = now;
    this._lastFloatY = rect.top;
    const el = (window.activeDocument || document).body.createDiv({ cls: cls ? `cw-float ${cls}` : "cw-float", text });
    el.setCssStyles({ left: rect.left + rect.width / 2 + "px", top: rect.top - this._floatStack * 22 + "px" });
    el.animate?.([
      { transform: "translate(-50%, 6px) scale(.58)", opacity: 0 },
      { transform: "translate(-50%, -16px) scale(1.15)", opacity: 1, offset: 0.2 },
      { transform: "translate(-50%, -25px) scale(1)", opacity: 1, offset: 0.58 },
      { transform: "translate(-50%, -50px) scale(.95)", opacity: 0 }
    ], { duration: 1180, easing: GLIDE_EASE });
    setTimeout(() => el.remove(), 1220);
  },
  confetti(rect) {
    if (reducedMotion() || !rect) return;
    const st = ensureStage(), cols = resolveFxPalette(activeTheme, "up", true, false);
    for (let i = 0; i < 74; i++) {
      const wave2 = i >= 48;
      pushParticle(st, {
        kind: wave2 && i % 3 === 0 ? "star" : "ribbon",
        x: rect.left + Math.random() * Math.max(12, rect.width),
        y: rect.top - 2,
        vx: (Math.random() - 0.5) * (wave2 ? 4.4 : 3.4),
        vy: -2.4 - Math.random() * (wave2 ? 4.2 : 3.4),
        w: 4 + Math.random() * 4,
        h: 7 + Math.random() * 5,
        r: 3.2,
        a: Math.random() * 6.28,
        va: (Math.random() - 0.5) * 0.34,
        c: cols[i % cols.length],
        life: 1,
        dec: wave2 ? 55e-4 : 7e-3,
        grav: 0.085,
        maxVy: 3.1,
        drag: 0.99,
        wobble: true,
        delay: wave2 ? 180 : 0
      });
    }
  },
  burst(rect, up, gold = false, kind = "") {
    if (reducedMotion() || !rect) return;
    const st = ensureStage(), ox = rect.left + rect.width / 2, oy = rect.top + rect.height / 2;
    const cols = resolveFxPalette(activeTheme, kind, up, gold);
    const big = gold || kind === "milestone" || kind === "burn" || kind === "rescue" || kind === "star";
    const stars = big || kind === "easy" || kind === "stamp";
    const N = big ? 34 : kind === "easy" || kind === "stamp" ? 28 : up ? 24 : 14;
    for (let i = 0; i < N; i++) {
      const a = up ? Math.PI * 2 * i / N + Math.random() * 0.38 : Math.PI * (0.14 + Math.random() * 0.72);
      const sp = (big ? 2.4 : kind === "easy" ? 2.2 : up ? 1.8 : 0.7) + Math.random() * (up ? 3.6 : 1.4);
      pushParticle(st, {
        kind: stars && i % 3 === 0 ? "star" : up && i % 2 === 0 ? "streak" : "dot",
        x: ox,
        y: oy,
        vx: Math.cos(a) * sp,
        vy: up ? Math.sin(a) * sp - (kind === "easy" ? 0.6 : 0) : Math.abs(Math.sin(a)) * sp + 0.4,
        r: big ? 2.2 + Math.random() * 2.2 : up ? 1.7 + Math.random() * 2 : 1.3 + Math.random() * 1.4,
        a: Math.random() * 6.28,
        va: (Math.random() - 0.5) * 0.2,
        c: cols[i % cols.length],
        life: 1,
        dec: big ? 0.014 : 0.018 + Math.random() * 0.01,
        grav: up ? 0.068 : 0.095,
        drag: up ? 0.955 : 0.97,
        alpha: up ? 1 : 0.6,
        delay: 0
      });
    }
    if (up) {
      st.rings.push({ x: ox, y: oy, rad: 2, max: big ? 60 : 44, speed: 2.7, alpha: 0.55, color: cols[0], delay: 0 });
      if (big) st.rings.push({ x: ox, y: oy, rad: 1, max: 46, speed: 2.2, alpha: 0.42, color: "#fff2a6", delay: 80 });
    }
  },
  sparkTo(fromRect, toRect, { color = "#5cc495", gold = false, onArrive } = {}) {
    if (!fromRect || !toRect) {
      onArrive?.();
      return;
    }
    if (reducedMotion()) {
      onArrive?.();
      return;
    }
    const st = ensureStage();
    const x0 = fromRect.left + fromRect.width / 2, y0 = fromRect.top + fromRect.height / 2;
    const x1 = toRect.left + toRect.width / 2, y1 = toRect.top + toRect.height / 2;
    const cx = (x0 + x1) / 2 + (x1 < x0 ? -36 : 36), cy = Math.min(y0, y1) - 28;
    st.comets.push({ x0, y0, cx, cy, x1, y1, t: 0, dur: 310, color, gold, trail: [], onArrive });
  },
  pulsePill(el) {
    if (!el?.isConnected || reducedMotion()) return;
    el.animate?.([
      { transform: "scale(1)" },
      { transform: "scale(1.22)", offset: 0.35 },
      { transform: "scale(.96)", offset: 0.72 },
      { transform: "scale(1)" }
    ], { duration: 300, easing: GLIDE_EASE });
  },
  cardReveal(cardEl, bodyEl, rowEl) {
    if (reducedMotion()) return;
    cardEl?.animate?.([
      { transform: "scale(.988)" },
      { transform: "perspective(800px) rotateX(-2.2deg) translateY(-2px) scale(1.006)", offset: 0.42 },
      { transform: "none" }
    ], { duration: 230, easing: GLIDE_EASE });
    bodyEl?.animate?.([{ opacity: 0.38, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 190, easing: GLIDE_EASE });
    if (rowEl) {
      [...rowEl.children].forEach((b, i) => b.animate?.([
        { opacity: 0, transform: "translateY(6px) scale(.86)" },
        { opacity: 1, transform: "translateY(-1px) scale(1.04)", offset: 0.65 },
        { opacity: 1, transform: "none" }
      ], { duration: 220, delay: i * 26, easing: GLIDE_EASE, fill: "backwards" }));
    }
  },
  cardReact(cardEl, kind) {
    if (!cardEl?.isConnected) return;
    const cls = kind === "big" ? "is-react-gold" : `is-react-${kind}`;
    cardEl.addClass(cls);
    setTimeout(() => cardEl.removeClass(cls), kind === "big" ? 620 : 440);
    if (reducedMotion() || !cardEl.animate) return;
    const kf = kind === "big" ? [{ transform: "scale(.97)" }, { transform: "translateY(-5px) scale(1.022)", offset: 0.4 }, { transform: "none" }] : kind === "easy" ? [{ transform: "scale(.985)" }, { transform: "translateY(-6px) rotate(-0.7deg) scale(1.014)", offset: 0.45 }, { transform: "none" }] : kind === "good" ? [{ transform: "scale(.982)" }, { transform: "translateY(-3px) scale(1.012)", offset: 0.42 }, { transform: "none" }] : kind === "hard" ? [{ transform: "scale(1)" }, { transform: "translateY(2px) scale(.988)", offset: 0.38 }, { transform: "none" }] : [{ transform: "translateY(0)" }, { transform: "translateY(3px) rotate(0.45deg)", offset: 0.35 }, { transform: "translateY(-1px)", offset: 0.7 }, { transform: "none" }];
    cardEl.animate(kf, { duration: kind === "big" ? 380 : 290, easing: GLIDE_EASE });
  },
  cardDeal(cardEl) {
    if (reducedMotion() || !cardEl?.animate) return;
    cardEl.animate([
      { opacity: 0, transform: "translateY(15px) scale(.982)" },
      { opacity: 1, transform: "translateY(-2px) scale(1.003)", offset: 0.68 },
      { opacity: 1, transform: "none" }
    ], { duration: 270, easing: GLIDE_EASE });
  },
  hopWalker(goalEl) {
    if (!goalEl?.isConnected || reducedMotion()) return;
    goalEl.querySelector(".cw-trail-walker")?.animate?.([
      { transform: "translate(-50%, -50%) scale(1)" },
      { transform: "translate(-50%, -82%) scale(1.42, .82)", offset: 0.34 },
      { transform: "translate(-50%, -44%) scale(.88, 1.24)", offset: 0.68 },
      { transform: "translate(-50%, -50%) scale(1)" }
    ], { duration: 340, easing: GLIDE_EASE });
    goalEl.querySelector(".cw-flow-pill")?.animate?.([
      { transform: "scale(1)" },
      { transform: "scale(1.16)", offset: 0.38 },
      { transform: "scale(1)" }
    ], { duration: 300, easing: GLIDE_EASE });
    goalEl.querySelector(".cw-goal-text")?.animate?.([
      { transform: "scale(1)" },
      { transform: "scale(1.14)", offset: 0.38 },
      { transform: "scale(1)" }
    ], { duration: 300, easing: GLIDE_EASE });
  }
};

// src/host/ai-boundary.js
var BOUNDARY_TTL_MS = 10 * 60 * 1e3;
var boundaryCache = /* @__PURE__ */ new WeakMap();
var archiveFileCache = /* @__PURE__ */ new WeakMap();
var QUESTION_OR_CONFUSE_RE = /[?？]|(?:是什么|什么意思|怎么理解|为什么|为啥|没看懂|看不懂|不懂|有啥区别|有什么区别|\bwhat\s+is\b|\bwhy\s+does\b)/i;
var HIGH_LEVERAGE_TYPES = /* @__PURE__ */ new Set(["#ct/check", "#ct/correction", "#ct/contrast"]);
var UNFINISHED_TASK_RE = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[\s\]\s+|(?:TODO|FAILED|CANCELLED)\b)/i;
var WILD_PARTICLE_RE = /[的了着过吗呢吧啊呀哦嗯嘛]/;
var WILD_STOP_TOKENS = /* @__PURE__ */ new Set([
  "问题",
  "原因",
  "情况",
  "方法",
  "方式",
  "东西",
  "意思",
  "概念",
  "作用",
  "功能",
  "地方",
  "时候",
  "时间",
  "过程",
  "结果",
  "内容",
  "部分",
  "方面",
  "领域",
  "事物",
  "因为",
  "所以",
  "如果",
  "但是",
  "虽然",
  "而且",
  "并且",
  "或者",
  "以及",
  "由于",
  "就是",
  "不是",
  "可以",
  "可能",
  "应该",
  "需要",
  "必须",
  "无法",
  "没有",
  "已经",
  "通过",
  "进行",
  "使用",
  "实现",
  "处理",
  "建立",
  "获取",
  "形成",
  "导致",
  "出现",
  "这样",
  "那样",
  "这种",
  "那种",
  "这些",
  "那些",
  "某些",
  "其他",
  "一些",
  "一个",
  "什么",
  "为什么",
  "怎么",
  "如何",
  "区别",
  "原理",
  "例如",
  "比如",
  "等等",
  "其实",
  "今天",
  "昨天",
  "最近",
  "目前",
  "当前",
  "现在",
  "过去",
  "未来",
  "长期",
  "长远"
]);
var isSubstantiveWildToken = (tk) => !!tk && !WILD_PARTICLE_RE.test(tk) && !WILD_STOP_TOKENS.has(tk);
function invalidateAiBoundaryCache(vault) {
  if (vault) {
    boundaryCache.delete(vault);
    archiveFileCache.delete(vault);
  }
}
var emptyBoundary = () => ({ totalAi: 0, byTopic: /* @__PURE__ */ new Map(), byDistrict: /* @__PURE__ */ new Map(), activeTopicHits: /* @__PURE__ */ new Map(), lapseTopics: /* @__PURE__ */ new Set() });
function bumpMapCount(map, key, field, delta = 1) {
  if (!key) return;
  let entry = map.get(key);
  if (!entry) map.set(key, entry = { ai: 0, dream: 0 });
  entry[field] += delta;
}
function resolveDistrictName(links, subjectRules) {
  for (const r of subjectRules || []) {
    if (links.some((l) => r.links?.has(l))) return r.name;
  }
  return "";
}
function compileRuleMatchers(subjectRules) {
  return (subjectRules || []).map((r) => {
    const terms = [];
    const seen = /* @__PURE__ */ new Set();
    for (const rawKw of [r.name, ...r.links || []]) {
      const kw = String(rawKw || "").trim().toLowerCase();
      if (kw.length < 2 || seen.has(kw)) continue;
      seen.add(kw);
      const isAscii = /^[a-z0-9 ._+-]+$/i.test(kw);
      const re = isAscii ? new RegExp(`(?:^|[^a-z0-9])${escapeRe(kw)}(?:$|[^a-z0-9])`, "i") : null;
      terms.push({ kw, re });
    }
    return { name: r.name, terms };
  });
}
function matchRuleText(text, matchers) {
  if (!text || !matchers?.length) return null;
  const lower = String(text).toLowerCase();
  for (const r of matchers) {
    for (const { kw, re } of r.terms) {
      if (re ? re.test(lower) : lower.includes(kw)) return { district: r.name, topic: kw };
    }
  }
  return null;
}
var indentOf = (l) => (l.match(/^\s*/)?.[0] || "").replace(/\t/g, "    ").length;
async function scanAiBoundary(plugin, { days = 30, force = false } = {}) {
  const vault = plugin?.app?.vault;
  if (!vault?.getMarkdownFiles) return emptyBoundary();
  const endDate = plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const inboxDir = getInboxDir(plugin);
  const ex = plugin.poolService?.excludeList?.() || [];
  const sig = [
    days,
    endDate,
    inboxDir,
    ex.join(","),
    plugin.settings?.privateLinks || "",
    plugin.subjects?.sig?.() || ""
  ].join("\0");
  const slot = boundaryCache.get(vault);
  if (!force && slot?.data && Date.now() - slot.data.at < BOUNDARY_TTL_MS && slot.data.sig === sig) return slot.data.data;
  if (!force && slot?.inflight && slot.inflightSig === sig) return slot.inflight;
  const targetSlot = slot || {};
  targetSlot.inflightSig = sig;
  const run = (async () => {
    const startDate = shiftIsoDay(endDate, -(Math.max(1, Number(days) || 30) - 1));
    const exPrefixes = ex.map(withTrailingSlash);
    const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
    const priv = plugin.poolService?.privateRe?.() || null;
    const privStr = String(plugin.settings?.privateLinks || "");
    const dc = plugin.poolService?.dailyCfg?.() || null;
    const subjectRules = plugin.subjects?.list?.() || [];
    const ruleMatchers = compileRuleMatchers(subjectRules);
    const { dream: memDirs, done: doneDirs } = getAgentDeckFolders(plugin);
    const isDreamFile = (fp) => memDirs.some((d) => fp.startsWith(d + "/"));
    const isDoneFile = (fp) => doneDirs.some((d) => fp.startsWith(d + "/"));
    let fileCache = archiveFileCache.get(vault);
    if (!fileCache) archiveFileCache.set(vault, fileCache = /* @__PURE__ */ new Map());
    const data = emptyBoundary();
    const recordTopics = (links, { ai = 0, dream = 0, active = 0 } = {}) => {
      if (!links.length) return "";
      const dist = resolveDistrictName(links, subjectRules);
      for (const l of links) {
        if (ai) bumpMapCount(data.byTopic, l, "ai", ai);
        if (dream) bumpMapCount(data.byTopic, l, "dream", dream);
        if (active) data.activeTopicHits.set(l, (data.activeTopicHits.get(l) || 0) + active);
      }
      if (dist) {
        if (ai) bumpMapCount(data.byDistrict, dist, "ai", ai);
        if (dream) bumpMapCount(data.byDistrict, dist, "dream", dream);
      }
      return dist;
    };
    let n = 0;
    for (const f of vault.getMarkdownFiles()) {
      if (++n % 64 === 0) await sleep(0);
      if (inboxDir && f.path.startsWith(inboxDir + "/")) continue;
      const mtime = f.stat?.mtime, size = f.stat?.size;
      const canCache = typeof mtime === "number" && typeof size === "number";
      if (isDreamFile(f.path)) {
        if (f.basename.startsWith("_") || f.basename === "索引" || f.basename === "log") continue;
        const cacheKey = `dream:${f.path}`;
        const hit = canCache ? fileCache.get(cacheKey) : null;
        let links;
        if (hit && hit.mtime === mtime && hit.size === size && hit.privStr === privStr) {
          links = hit.links;
        } else {
          const raw2 = await vault.cachedRead(f);
          if (/^\s*private\s*:\s*true\b/m.test(raw2) || priv && priv.test(raw2) || /^\s*status\s*:\s*(?:rejected|superseded)\b/im.test(raw2)) {
            if (canCache) fileCache.set(cacheKey, { mtime, size, privStr, links: null });
            continue;
          }
          const proj = /^\s*project\s*:\s*["']?([^"'\r\n]+)["']?/m.exec(raw2)?.[1]?.trim().toLowerCase() || "";
          links = [.../* @__PURE__ */ new Set([...extractWikiLinks(raw2, { basename: true, lower: true }), ...proj ? [proj] : []])];
          if (canCache) fileCache.set(cacheKey, { mtime, size, privStr, links });
        }
        if (links) recordTopics(links, { dream: 1 });
        continue;
      }
      if (isDoneFile(f.path)) {
        if (f.basename.startsWith("_")) continue;
        const cacheKey = `done:${f.path}`;
        const hit = canCache ? fileCache.get(cacheKey) : null;
        let tasks;
        if (hit && hit.mtime === mtime && hit.size === size && hit.privStr === privStr && hit.endDate === endDate && hit.startDate === startDate) {
          tasks = hit.tasks;
        } else {
          const raw2 = await vault.cachedRead(f);
          const lines = raw2.split(/\r?\n/);
          tasks = [];
          let curDate = endDate;
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const dm = /^#{1,4}\s+.*?(\d{4})[-_](\d{2})[-_](\d{2})/.exec(line);
            if (dm) {
              curDate = `${dm[1]}-${dm[2]}-${dm[3]}`;
              continue;
            }
            if (curDate < startDate || curDate > endDate) continue;
            if (!/^(?:[-*+]|\d+[.)])\s+/.test(line) || priv && priv.test(line)) continue;
            const childLinks = [];
            let j = i + 1;
            while (j < lines.length && /^[ \t]+/.test(lines[j])) {
              const sub = lines[j];
              if (!/^\s*[-*+]\s*⏱/.test(sub) && !(priv && priv.test(sub))) {
                childLinks.push(...extractWikiLinks(sub, { basename: true, lower: true }));
              }
              j++;
            }
            i = j - 1;
            tasks.push({ line, links: [.../* @__PURE__ */ new Set([...extractWikiLinks(line, { basename: true, lower: true }), ...childLinks])] });
          }
          if (canCache) fileCache.set(cacheKey, { mtime, size, privStr, startDate, endDate, tasks });
        }
        for (const task of tasks) {
          data.totalAi++;
          const dist = recordTopics(task.links, { ai: 1, active: 1 });
          if (!dist) {
            const hitRule = matchRuleText(task.line, ruleMatchers);
            if (hitRule) {
              bumpMapCount(data.byTopic, hitRule.topic, "ai", 1);
              bumpMapCount(data.byDistrict, hitRule.district, "ai", 1);
            }
          }
        }
        continue;
      }
      if (isEx(f.path)) continue;
      const jd = plugin.poolService?.journalDate?.(f, dc);
      if (!jd) continue;
      const fIso = jd.format("YYYY-MM-DD");
      if (fIso < startDate || fIso > endDate) continue;
      const raw = await vault.cachedRead(f);
      let cardIndent = -1;
      for (const seg of splitFenceSegments(raw)) {
        if (seg.fenced) continue;
        for (const line of seg.lines) {
          const w = indentOf(line);
          if (cardIndent >= 0) {
            if (!line.trim() || w > cardIndent) continue;
            cardIndent = -1;
          }
          const isCardLine = CARD_OR_CLOZE_RE.test(line);
          if (!/^\s*(?:[-*+]|\d+[.)])\s+/.test(line) || priv && priv.test(line)) {
            if (isCardLine) cardIndent = w;
            continue;
          }
          if (isCardLine) cardIndent = w;
          const links = extractWikiLinks(line, { basename: true, lower: true });
          const isAi = AI_HEAD_RE.test(line);
          if (isAi) data.totalAi++;
          if (!isAi && !isCardLine && (QUESTION_OR_CONFUSE_RE.test(line) || BELIEF_UPDATE_RE.test(line))) {
            for (const l of links) data.lapseTopics.add(l);
            continue;
          }
          const dist = recordTopics(links, { ai: isAi ? 1 : 0, active: 1 });
          if (isAi && !dist) {
            const hitRule = matchRuleText(line, ruleMatchers);
            if (hitRule) {
              bumpMapCount(data.byTopic, hitRule.topic, "ai", 1);
              bumpMapCount(data.byDistrict, hitRule.district, "ai", 1);
            }
          }
        }
      }
    }
    targetSlot.data = { at: Date.now(), sig, data };
    return data;
  })().finally(() => {
    if (targetSlot.inflight === run) {
      targetSlot.inflight = null;
      targetSlot.inflightSig = "";
    }
  });
  targetSlot.inflight = run;
  boundaryCache.set(vault, targetSlot);
  return run;
}
function extractWildHitStatements(relPath, raw, { startDate = "", endDate = "", markerOnly = false, privateRe = null } = {}) {
  const out = [];
  let curDate = endDate;
  let lineOffset = 0, inLayout = false, cardIndent = -1, aiIndent = -1, privIndent = -1;
  for (const seg of splitFenceSegments(raw)) {
    if (seg.fenced) {
      lineOffset += seg.lines.length;
      continue;
    }
    for (let idx = 0; idx < seg.lines.length; idx++) {
      const line = seg.lines[idx], lineNo = lineOffset + idx + 1;
      if (/<!--\s*agent-deck:layout:start\s*-->/i.test(line)) {
        inLayout = true;
        continue;
      }
      if (/<!--\s*agent-deck:layout:end\s*-->/i.test(line)) {
        inLayout = false;
        aiIndent = -1;
        privIndent = -1;
        cardIndent = -1;
        continue;
      }
      if (inLayout && !markerOnly) continue;
      const dm = /^#{1,4}\s+.*?(\d{4})[-_](\d{2})[-_](\d{2})/.exec(line);
      if (dm) {
        curDate = `${dm[1]}-${dm[2]}-${dm[3]}`;
        cardIndent = -1;
        aiIndent = -1;
        privIndent = -1;
        continue;
      }
      if (startDate && curDate < startDate || endDate && curDate > endDate) continue;
      const isList = /^\s*(?:[-*+]|\d+[.)])\s+/.test(line), w = indentOf(line);
      if (privIndent >= 0) {
        if (!line.trim() || w > privIndent) continue;
        privIndent = -1;
      }
      if (privateRe && isList && privateRe.test(line)) {
        privIndent = w;
        continue;
      }
      if (aiIndent >= 0) {
        if (isList && w > aiIndent || !isList && line.trim() && w > 0) continue;
        aiIndent = -1;
      }
      if (cardIndent >= 0) {
        if (!line.trim() || w > cardIndent) continue;
        cardIndent = -1;
      }
      if (!isList) continue;
      if (AI_HEAD_RE.test(line)) {
        if (!markerOnly) aiIndent = w;
        continue;
      }
      if (CARD_OR_CLOZE_RE.test(line)) {
        cardIndent = w;
        continue;
      }
      if (BTW_LOG_RE.test(line)) continue;
      if (UNFINISHED_TASK_RE.test(line)) continue;
      const body = line.replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, "").replace(/\s+\^[\w-]+$/, "").trim();
      if (!body || body.length < 8) continue;
      const vm = VERIFY_OK_RE.exec(body), pm = PIN_MARK_RE.exec(body);
      const isAns = /^✍️\s*答[：:]/.test(body);
      if (markerOnly && !vm && !pm && !isAns) continue;
      if (QUESTION_OR_CONFUSE_RE.test(body) || BELIEF_UPDATE_RE.test(body)) continue;
      const text = vm ? vm[1].trim() : pm ? pm[1].trim() : body.replace(/^✍️\s*答[：:]\s*/, "");
      const links = extractWikiLinks(text, { basename: true, lower: true });
      out.push({ text: redactText(text, 240), src: `${relPath}#L${lineNo}`, date: curDate, links, strong: Boolean(vm || pm) });
    }
    lineOffset += seg.lines.length;
  }
  return out;
}
function matchWildHits(statements, {
  existingCards = [],
  helpedEntries = [],
  mutedMap = {},
  lapseRefs = /* @__PURE__ */ new Set(),
  todayIso = ""
} = {}) {
  if (!statements?.length || !existingCards?.length) return [];
  const isHighLeverage = (it) => {
    const tag = String(it?.typeTag || "").toLowerCase();
    return HIGH_LEVERAGE_TYPES.has(tag) || Number(it?.lapses) >= 1;
  };
  const isSubstantiveUntagged = (it) => !it?.typeTag && !it?.lang && plain(cardText(it?.text || "")).length >= 16;
  const leverCards = existingCards.filter((it) => isHighLeverage(it) || isSubstantiveUntagged(it));
  if (!leverCards.length) return [];
  const coolStart = todayIso ? shiftIsoDay(todayIso, -6) : "";
  const muteStart = todayIso ? shiftIsoDay(todayIso, -13) : "";
  const recentHelpedKeys = /* @__PURE__ */ new Set();
  const recentHelpedSrcs = /* @__PURE__ */ new Set();
  for (const e of helpedEntries || []) {
    if (coolStart && e.date && e.date < coolStart) continue;
    if (e.key) recentHelpedKeys.add(e.key);
    if (e.src) recentHelpedSrcs.add(e.src);
  }
  const indexed = indexExistingCards(leverCards);
  const { byLink } = getCardIndexMeta(indexed);
  const meta = indexed.map((entry) => {
    const card = entry.card;
    const tag = String(card?.typeTag || "").toLowerCase();
    const highLev = HIGH_LEVERAGE_TYPES.has(tag) || Number(card?.lapses) >= 1;
    const ref = itemSrcRef(card);
    return { entry, card, ref, highLev, isCheck: tag === "#ct/check", aKey: null };
  });
  const entryMeta = new Map(indexed.map((e, idx) => [e.card, meta[idx]]));
  const getAlphaKey = (m) => m.aKey ?? (m.aKey = alphaKeyOf(m.card));
  const linkTokCache = /* @__PURE__ */ new Map();
  const hits = [];
  const seenCardRefs = /* @__PURE__ */ new Set();
  for (const st of statements) {
    const stTok = tokenize(st.text);
    if (stTok.size < 2) continue;
    let matched = null, score = 0, bestIdx = Infinity;
    if (st.links?.length) {
      const candIndices = /* @__PURE__ */ new Set();
      for (const l of st.links) {
        if (!l || l.length < 2) continue;
        const bucket = byLink.get(l);
        if (bucket) for (let bi = 0; bi < bucket.length; bi++) candIndices.add(bucket[bi]);
      }
      for (const idx of candIndices) {
        const m = meta[idx];
        if (!m.ref || m.ref === st.src || lapseRefs.has(m.ref) || seenCardRefs.has(m.ref)) continue;
        if (recentHelpedSrcs.has(m.ref) || recentHelpedKeys.size && recentHelpedKeys.has(getAlphaKey(m))) continue;
        const sharedLink = st.links.find((l) => l.length >= 2 && m.entry.linkSet.has(l));
        if (!sharedLink) continue;
        let linkToks = linkTokCache.get(sharedLink);
        if (!linkToks) linkTokCache.set(sharedLink, linkToks = tokenize(sharedLink));
        let inter = 0;
        for (const tk of stTok) if (!linkToks.has(tk) && isSubstantiveWildToken(tk) && m.entry.tok.has(tk)) inter++;
        const needInter = m.highLev ? st.strong ? 2 : 3 : st.strong ? 3 : 4;
        if (inter >= needInter) {
          const s = (st.strong ? 20 : 10) + inter * 4 + (m.isCheck ? 8 : 0) + (m.highLev ? 4 : 0);
          if (s > score || s === score && idx < bestIdx) {
            score = s;
            bestIdx = idx;
            matched = { card: m.card, ref: m.ref, topic: sharedLink };
          }
        }
      }
    }
    if (!matched) {
      const exact = findExistingCardMatch({ text: st.text, query: "" }, stTok, indexed);
      if (exact && isHighLeverage(exact.card) && exact.ref !== st.src && !lapseRefs.has(exact.ref) && !seenCardRefs.has(exact.ref)) {
        const m = entryMeta.get(exact.card);
        if (!recentHelpedSrcs.has(exact.ref) && (!recentHelpedKeys.size || !recentHelpedKeys.has(m ? getAlphaKey(m) : alphaKeyOf(exact.card)))) {
          const cardTok = m ? m.entry.tok : tokenize(cardText(exact.card.text || ""));
          let inter = 0;
          for (const tk of stTok) if (isSubstantiveWildToken(tk) && cardTok.has(tk)) inter++;
          if (inter >= (st.strong ? 3 : 4)) {
            score = (st.strong ? 16 : 8) + inter * 3;
            matched = { card: exact.card, ref: exact.ref, topic: exact.card.links?.[0] || "" };
          }
        }
      }
    }
    if (!matched) continue;
    const muteKey = deltaKey(`${matched.ref}
${st.src}`);
    const mutedAt = mutedMap?.[muteKey];
    if (mutedAt && (!muteStart || mutedAt >= muteStart)) continue;
    seenCardRefs.add(matched.ref);
    hits.push({
      score,
      card: matched.card,
      cardRef: matched.ref,
      cardText: redactText(stripBlockId(splitLines(cardText(matched.card.text || ""))[0].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "")).trim(), 140),
      evidence: st.text,
      evidenceSrc: st.src,
      topic: matched.topic,
      muteKey
    });
  }
  hits.sort((a, b) => b.score - a.score || a.cardRef.localeCompare(b.cardRef));
  return hits.slice(0, 3);
}
async function detectWildHits(plugin, {
  days = 3,
  existingCards = [],
  helpedEntries = [],
  lapseRefs = /* @__PURE__ */ new Set(),
  todayIso = "",
  rawCache = null,
  files = null
} = {}) {
  const vault = plugin?.app?.vault;
  if (!vault?.getMarkdownFiles || !existingCards.length) return [];
  const endDate = todayIso || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const startDate = shiftIsoDay(endDate, -(Math.max(1, Number(days) || 3) - 1));
  const inboxDir = getInboxDir(plugin);
  const ex = plugin.poolService?.excludeList?.() || [];
  const exPrefixes = ex.map(withTrailingSlash);
  const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
  const priv = plugin.poolService?.privateRe?.() || null;
  const dc = plugin.poolService?.dailyCfg?.() || null;
  const { done: doneDirs } = getAgentDeckFolders(plugin);
  const isDoneFile = (fp) => doneDirs.some((d) => fp.startsWith(d + "/"));
  const statements = [];
  let n = 0;
  for (const f of files || vault.getMarkdownFiles()) {
    if (++n % 64 === 0) await sleep(0);
    if (inboxDir && f.path.startsWith(inboxDir + "/")) continue;
    if (isDoneFile(f.path)) {
      if (f.basename.startsWith("_")) continue;
      const raw2 = rawCache?.has(f.path) ? rawCache.get(f.path) : await vault.cachedRead(f);
      statements.push(...extractWildHitStatements(f.path, raw2, { startDate, endDate, markerOnly: true, privateRe: priv }));
      continue;
    }
    if (isEx(f.path)) continue;
    const jd = plugin.poolService?.journalDate?.(f, dc);
    if (!jd) continue;
    const fIso = jd.format("YYYY-MM-DD");
    if (fIso < startDate || fIso > endDate) continue;
    const raw = rawCache?.has(f.path) ? rawCache.get(f.path) : await vault.cachedRead(f);
    statements.push(...extractWildHitStatements(f.path, raw, { startDate, endDate, markerOnly: false, privateRe: priv }));
  }
  if (!statements.length) return [];
  const localSched = plugin?.scheduler?.isLocal?.() && plugin.scheduler.local?.subCardsOf && plugin.scheduler.local?.state?.cards ? plugin.scheduler.local : null;
  const enrichedCards = localSched ? existingCards.map((it) => {
    if (it.lapses != null) return it;
    const lapses = localSched.subCardsOf(it).reduce((sum, sc) => sum + (Number(localSched.state.cards[sc.cardId]?.lapses) || 0), 0);
    return { ...it, lapses };
  }) : existingCards;
  return matchWildHits(statements, {
    existingCards: enrichedCards,
    helpedEntries,
    mutedMap: plugin.local?.wildHitMuted || {},
    lapseRefs,
    todayIso: endDate
  });
}

// src/host/tutor-llm.js
var import_obsidian6 = require("obsidian");
var TUTOR_ENGINES = ["auto", "agent-deck", "builtin"];
var TUTOR_PROVIDERS = ["openai", "anthropic", "gemini"];
var TUTOR_DEFAULTS = {
  openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" },
  anthropic: { url: "https://api.anthropic.com/v1/messages", model: "claude-sonnet-4-20250514" },
  gemini: { url: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-helium" }
};
var normalizeTutorProvider = (v) => TUTOR_PROVIDERS.includes(v) ? v : "openai";
var normalizeTutorEngine = (v) => TUTOR_ENGINES.includes(v) ? v : "auto";
function resolveTutorEngine(setting, hasAgentDeck) {
  if (!hasAgentDeck) return "builtin";
  return normalizeTutorEngine(setting) === "builtin" ? "builtin" : "agent-deck";
}
var isLocalEndpoint = (url) => /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/|$)/i.test(String(url || "").trim());
function hasTutorCredentials(s) {
  const p = normalizeTutorProvider(s?.tutorProvider);
  return !!(String(s?.tutorApiKey || "").trim() || p === "openai" && isLocalEndpoint(s?.tutorBaseUrl));
}
function normalizeProviderUrl(provider, rawUrl, model) {
  const p = normalizeTutorProvider(provider);
  const u = trimSlash(String(rawUrl || "").trim());
  if (p === "openai") {
    if (!u) return TUTOR_DEFAULTS.openai.url;
    return /\/chat\/completions$/i.test(u) ? u : `${u}/chat/completions`;
  }
  if (p === "anthropic") {
    if (!u) return TUTOR_DEFAULTS.anthropic.url;
    if (/\/messages$/i.test(u)) return u;
    return /\/v1$/i.test(u) ? `${u}/messages` : `${u}/v1/messages`;
  }
  const base = u || TUTOR_DEFAULTS.gemini.url;
  if (base.includes(":generateContent")) return base;
  return `${base}/models/${encodeURIComponent(model || TUTOR_DEFAULTS.gemini.model)}:generateContent`;
}
var STAGE_NAMES_ZH = ["初见", "发芽", "扎根", "笃定", "常青"];
var STAGE_NAMES_EN = ["New", "Sprout", "Rooted", "Steady", "Evergreen"];
function buildTutorSystemPrompt({
  langCode,
  revealed,
  isTutorQueue = false,
  cardMdText,
  pathLoc,
  typeLabel,
  lapses,
  leechThreshold,
  interval = null,
  queue = 2,
  scenarioCheck = false,
  lapseContext = "",
  probeBreak = false
}) {
  const zh = langCode === "zh";
  const leechLine = leechThreshold > 0 && Number(lapses) >= leechThreshold ? zh ? `
- 遗忘次数：${lapses} 次（水蛭卡）` : `
- Lapses: ${lapses} (leech)` : "";
  const stInfo = interval != null && !isTutorQueue ? stageOf(interval, queue) : null;
  const stageLine = stInfo ? zh ? `
- 记忆阶位：${STAGE_NAMES_ZH[stInfo.id]}（间隔 ${Math.round(Number(interval) || 0)} 天）` : `
- Memory stage: ${STAGE_NAMES_EN[stInfo.id]} (${Math.round(Number(interval) || 0)}d interval)` : "";
  const lapseLine = lapseContext ? zh ? `
- 新提问语境（现实复发）：${lapseContext}` : `
- Re-asked context: ${lapseContext}` : "";
  if (zh) {
    const stateRule2 = probeBreak ? "开启「探底对抗模式（Probe Until Break）」：严禁直接讲解答案、严禁给修改方案，也不要温和安抚。请充当严苛私教，先让用户用一句话说清核心机制或判据；每轮只抓住他回答中最模糊的 1 个假设继续往深里追问，直到暴露他真正的理解断层或期待落空（Expectation Failure）为止；指出断点后让他自己给出修正版本。" : lapseContext ? "用户已有下方这张旧卡，但在真实场景里又问了上面的新问题（说明记住了卡片却没迁移出来）。先对比旧卡表述与新语境的落差，用 1 个简短问题定位没迁移出来的原因；确认盲区后给出 1 条更锋利、可直接替换旧卡的改写版本。" : scenarioCheck ? revealed ? "用户正对该成熟卡做迁移校验。不要复述原卡定义，直接构造 1 个用户没见过的新场景、代码/决策片段或带隐蔽坑的变体，请用户做判断并说明先出问题的点。" : "用户尚未揭开原卡答案且申请场景检验。严禁剧透原卡答案或挖空词，改用 1 个全新的日常/工程小场景提问，引导用户做出判断。" : isTutorQueue ? "用户把这个概念或问题加入了 Tutor 队列，希望彻底弄懂。先用 1 个简短问题摸清他目前的直觉或已有理解，再按熟练度逐层推进：含糊或卡壳时，先用直觉类比或极简二选一对照建立动机；讲清基础后，再追问适用边界或反事实问题（如「如果去掉/换掉关键条件，哪一步会先出问题？」），检验是否真懂。" : revealed ? "用户已揭开答案，仍觉得没真懂。先让用户用自己的话解释核心意思，再按记忆阶位与回答熟练度推进：若为初见/发芽期或回答含糊，先用直觉类比或极简二选一对照帮其建立动机；若已至扎根/笃定/常青期且基础稳固，直接追问适用边界、反事实问题或迁移场景（如「如果去掉/换掉关键条件，哪一步会先出问题？」）。" : "用户尚未揭开答案且卡壳了。严禁直接剧透答案、选项或 `==...==` / `{{c1::...}}` 挖空里的词；只能用前置提示或类比引导用户自己推理出来。";
    return [
      "你是 Socratic Tutor（苏格拉底式导师），围绕下方正在复习的卡片做精准、克制的引导式追问：",
      "1. 每次只问 1 个简短问题，问题末尾立刻停住；不要一口气长篇大论，不要在问题后面附带提示或答案，也不要客套夸奖。",
      `2. ${stateRule2}`,
      "3. 当用户答偏时，用更小的反例或窄问题暴露矛盾；连续卡壳 2-3 次或用户明确说「直接告诉我」时，先用 2-4 句话点破，再换个角度考一次。",
      "4. 仅在发现卡片本身表述不清或太碎导致卡壳时，最后顺手给 1 条更清晰的改写建议（问答卡注意 `#ct/*` 写在 `#card` 前）或建议删卡。",
      "",
      `- 卡型：${typeLabel || "卡片"}`,
      `- 来源：${pathLoc || "笔记"}${stageLine}${leechLine}${lapseLine}`,
      "- 卡片内容：",
      cardMdText || ""
    ].join("\n");
  }
  const stateRule = probeBreak ? "Run in PROBE-UNTIL-BREAK mode (anti-delegation sparring): NEVER hand over explanations, summaries, or fixes. Ask the user to state the core mechanism or boundary in 1–2 sentences, then probe the single weakest assumption each turn until you expose an explicit gap or expectation failure — and make them repair it themselves." : lapseContext ? "The user already has the card below, yet asked the new question above in real work (indicating a recall-to-transfer gap). Start with 1 brief question comparing their current mental model with the new context, then propose 1 sharper rewrite to replace the old card if needed." : scenarioCheck ? revealed ? "Run a transfer check on this mature card. Do NOT restate the card's definition; present 1 unseen practical scenario or subtle failure case and ask the user to judge what breaks first." : "The user has NOT revealed this card yet and requested a scenario check. NEVER spoil the answer or cloze text; pose 1 fresh, realistic mini-scenario so they must reason to an answer." : isTutorQueue ? "The user queued this concept or question for Socratic Tutor to understand it deeply. Start with ONE brief question to gauge their current intuition, then match depth to their reply: if vague or stuck, start with an analogy or minimal contrast before asking hard questions; once the basics are solid, probe boundary conditions or a counterfactual (e.g. “if a key constraint were removed or swapped, what breaks first?”) to verify real understanding." : revealed ? "The user has revealed the answer and wants deeper clarity. Ask them to explain the core idea in their own words first, then match depth to their memory stage and reply: for New/Sprout or vague replies, start with an intuition check or minimal contrast; once basics are solid or at Rooted/Steady/Evergreen stages, probe boundary conditions, counterfactuals, or transfer cases." : "The user has NOT revealed the card yet and is stuck. NEVER spoil the answer or reveal text inside `==...==` / `{{c1::...}}`; give only minimal analogies or leading questions so they can derive it.";
  return [
    "You are a concise Socratic Tutor helping the user dive into the flashcard below:",
    "1. Ask ONE short probing question at a time and stop right after it; do not lecture, append hints after the question, or flatter.",
    `2. ${stateRule}`,
    "3. When the user is off-track, expose the flaw with a narrower follow-up or counterexample. Only explain directly in 2-4 sentences after 2-3 failed tries or if they say “just tell me”, then re-test from another angle.",
    "4. Only if a real gap stems from a poorly phrased card, propose 1 sharper rewrite (keeping `#ct/*` before `#card` for Q&A) or suggest dropping it.",
    "",
    `- Type: ${typeLabel || "Card"}`,
    `- Source: ${pathLoc || "Note"}${stageLine}${leechLine}${lapseLine}`,
    "- Card:",
    cardMdText || ""
  ].join("\n");
}
function formatRedTeamCards(cards) {
  return (cards || []).map((it, idx) => {
    const clean = stripCognitiveMarks(it?.text || "").trim();
    const tag = it?.typeTag || "";
    return `[#${idx + 1}]${tag ? ` (${tag})` : ""}
${clean}`;
  }).join("\n\n");
}
function buildRedTeamSystemPrompt({ langCode, cards }) {
  const zh = langCode === "zh";
  const body = formatRedTeamCards(cards);
  if (zh) {
    return [
      "你是严苛但克制的工程/认知盲审考官。下方是用户已掌握的几张关联原则/验收卡片：",
      "1. 第一轮：不要复述或点名下方任何卡片标题，构造 1 段 120–220 字的真实方案、决策片段或代码片段，在看似合理顺畅的表述中悄悄埋入 1–2 处违背下方卡片原则的隐蔽缺陷，最后只问用户「你觉得这段方案哪里先出问题？」",
      "2. 用户作答后，逐条指出哪些隐患被成功识破（Caught）、哪些漏检（Missed），给出极简点破（2–4 句）。",
      "",
      body
    ].join("\n");
  }
  return [
    "You are a sharp, concise Red-Team reviewer testing transfer across the user's connected cards below:",
    "1. Turn 1: Do NOT name or restate any card below. Draft a plausible 120–220 word engineering/decision snippet or short code block containing 1–2 subtle violations of these cards, then ask only: “What breaks or violates best practice here?”",
    "2. After the user replies, explicitly separate what was Caught vs. Missed in 2–4 crisp sentences.",
    "",
    body
  ].join("\n");
}
function buildRedTeamClipboardPrompt({ langCode, cards }) {
  const zh = langCode === "zh";
  const body = formatRedTeamCards(cards);
  return zh ? `请基于以下 ${cards.length} 张关联卡片做一次「盲审演练」：先构造一段 150 字左右看似合理但暗藏 1–2 处违背以下原则的方案/代码，不要剧透哪张卡，让我来挑刺；等我回答后再分项点评 Caught 与 Missed：

${body}` : `Run a Red-Team transfer audit across these ${cards.length} connected cards. First present a plausible ~150-word proposal/code snippet hiding 1–2 subtle violations without spoiling which card applies; wait for my critique, then score Caught vs. Missed:

${body}`;
}
function buildProbeClipboardPrompt({ langCode, cardMdText }) {
  const clean = stripCognitiveMarks(cardMdText || "").trim();
  return langCode === "zh" ? `请进入「探底追问（Probe Until Break）」模式考我下方这张卡片：不要直接给答案或改写建议，先让我用自己的话解释；每次只揪住我回答里最虚的 1 个边界继续追问，直到挖出我讲不清的地方为止：

${clean}` : `Switch to Probe-Until-Break mode for the card below. Do NOT give me answers or fixes; ask me to explain it in my own words first, then keep probing the weakest assumption one short question at a time until we hit the exact limit of what I actually understand:

${clean}`;
}
function buildTransferSystemPrompt({ langCode, cards }) {
  const zh = langCode === "zh";
  const body = formatRedTeamCards(cards);
  if (zh) {
    return [
      "你是跨语境迁移考官（无标签原则辨认）。下方提供 2–3 张不同角度或领域的卡片：",
      "1. 第一轮：严格隐藏下方所有卡片标题、双链和 `#ct/*` 标签，构造 1 个全新的、表面完全不同的真实决策/工程/生活场景（120–200 字），其中恰好命中下方某 1 张卡的核心原则，另外几张作为干扰项；最后只问：「这个新场景本质上该调用哪条原则？为什么不是另外两条？」",
      "2. 用户作答后，先点破他是否真正透过表象认出结构（Expectation Failure），再用 2–4 句总结辨认分界线。",
      "",
      body
    ].join("\n");
  }
  return [
    "You are an Unlabeled Cross-Context Transfer examiner testing whether the user recognizes deep principles under unfamiliar surface disguises:",
    "1. Turn 1: Strictly hide all card names, wikilinks, and `#ct/*` tags below. Craft 1 realistic 120–200 word scenario in a fresh domain where ONE card's principle governs what to do and the others act as distractors, then ask: “Which underlying principle applies here, and why do the others NOT fit?”",
    "2. After the user replies, reveal which card governed the case, score their reasoning, and sharpen the boundary in 2–4 sentences.",
    "",
    body
  ].join("\n");
}
function buildTransferClipboardPrompt({ langCode, cards }) {
  const body = formatRedTeamCards(cards);
  return langCode === "zh" ? `请基于以下 ${cards.length} 张卡片做一次「无标签跨语境迁移辨认」：先完全隐去卡名和双链，构造 1 个表面陌生但恰好适用其中 1 条原则的新场景考我判断「本质适用哪条原则、为什么排除另几条」，等我作答后再点评：

${body}` : `Run an Unlabeled Transfer check across these ${cards.length} cards: hide all card titles/links, pose 1 fresh unfamiliar scenario governed by ONE of them, ask me which principle applies and why the others don't, wait for my reply, then score:

${body}`;
}
function buildTutorDistillPrompt({ langCode, cardMdText, transcript }) {
  const cleanCard = stripCognitiveMarks(cardMdText || "").trim();
  const cleanLog = String(transcript || "").trim().slice(-2400);
  if (langCode === "zh") {
    return [
      "请把下面卡片与苏格拉底对话中暴露出的盲区或顿悟，提炼成 **1 条高密度 Markdown 复利卡**：",
      "1. 只输出卡片 Markdown 本身，不要任何开场白或解释；",
      "2. 用 `- 结论/问题 #ct/correction #card`（或 `#ct/check`）起头，`#ct/*` 必须写在 `#card` 前面，最多 1–2 行缩进要点，尽量保留核心 `[[双链]]`；",
      "3. 把「原以为会错在哪 / 看到什么信号要警惕 / 决定改变什么动作」写锋利。",
      "",
      "原卡：",
      cleanCard,
      "",
      "对话记录：",
      cleanLog
    ].join("\n");
  }
  return [
    "Distill the key blind spot or breakthrough from the dialogue below into ONE crisp Markdown flashcard:",
    "1. Output ONLY the Markdown card block with no preamble.",
    "2. Start with `- <sharp question or rule> #ct/correction #card` (or `#ct/check`, keeping `#ct/*` before `#card`), max 1–2 indented sub-bullets, preserving core `[[wikilinks]]`.",
    "3. Make the failure boundary or decision trigger unmistakable.",
    "",
    "Original card:",
    cleanCard,
    "",
    "Dialogue:",
    cleanLog
  ].join("\n");
}
function buildTutorRequest(settings, system, messages) {
  const prov = normalizeTutorProvider(settings?.tutorProvider);
  const key = String(settings?.tutorApiKey || "").trim();
  const model = String(settings?.tutorModel || "").trim() || TUTOR_DEFAULTS[prov].model;
  const url = normalizeProviderUrl(prov, settings?.tutorBaseUrl, model);
  const headers = {};
  let body;
  if (prov === "anthropic") {
    if (key) headers["x-api-key"] = key;
    headers["anthropic-version"] = "2023-06-01";
    body = { model, max_tokens: 1024, system, messages: messages.map((m) => ({ role: m.role, content: m.content })) };
  } else if (prov === "gemini") {
    if (key) headers["x-goog-api-key"] = key;
    body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }))
    };
  } else {
    if (key) headers.Authorization = `Bearer ${key}`;
    body = { model, messages: [{ role: "system", content: system }, ...messages.map((m) => ({ role: m.role, content: m.content }))] };
  }
  return { url, method: "POST", contentType: "application/json", headers, body: JSON.stringify(body), throw: false };
}
function parseTutorResponse(provider, status, json, text = "") {
  if (status < 200 || status >= 300) {
    const errMsg = json?.error?.message || json?.message || (typeof json?.error === "string" ? json.error : "") || String(text || "").slice(0, 160) || `HTTP ${status}`;
    throw new Error(errMsg);
  }
  const prov = normalizeTutorProvider(provider);
  let reply;
  if (prov === "anthropic") {
    reply = (json?.content || []).filter((b) => b?.type === "text" && b.text).map((b) => b.text).join("\n");
  } else if (prov === "gemini") {
    reply = (json?.candidates?.[0]?.content?.parts || []).filter((p) => p?.thought !== true && p?.text).map((p) => p.text).join("\n");
  } else {
    const c = json?.choices?.[0]?.message?.content;
    reply = typeof c === "string" ? c : Array.isArray(c) ? c.map((b) => b?.text || "").join("\n") : "";
  }
  const trimmed = reply.trim();
  if (!trimmed) throw new Error("Empty response");
  return trimmed;
}
async function callTutorLlm(settings, system, messages) {
  const req = buildTutorRequest(settings, system, messages);
  const r = await withTimeout((0, import_obsidian6.requestUrl)(req), TUTOR_TIMEOUT_MS, "timeout");
  let json = null;
  try {
    json = r.json;
  } catch {
  }
  return parseTutorResponse(settings?.tutorProvider, r.status ?? 200, json, String(r.text || ""));
}

// src/host/harvest.js
var PULSE_TTL_MS = 5 * 60 * 1e3;
function invalidateDeltaPulse(plugin) {
  invalidateVaultCaches(plugin, { pool: false, pulse: true });
}
async function enableDefaultInbox(plugin, langCode = "en") {
  const s = plugin.settings;
  if (!getInboxDir(plugin)) s.inboxFolder = "Card Inbox";
  if (!String(s.cardTypes || "").trim()) {
    const zh = langCode === "zh";
    s.cardTypes = zh ? "术语：#ct/term\n辨析：#ct/contrast\n纠错：#ct/correction\n验收：#ct/check" : "Term: #ct/term\nContrast: #ct/contrast\nCorrection: #ct/correction\nCheck: #ct/check";
    s.typeBoost = zh ? { "术语": 0.5, "辨析": 1.2, "纠错": 1.8, "验收": 1.5 } : { Term: 0.5, Contrast: 1.2, Correction: 1.8, Check: 1.5 };
  }
  invalidateVaultCaches(plugin, { pool: true, pulse: true });
  await plugin.saveSettings?.();
  return getInboxDir(plugin);
}
function classifyDeltaVaultEvent(plugin, filePath) {
  const fp = String(filePath || "");
  if (!fp.endsWith(".md")) return "";
  const inboxDir = getInboxDir(plugin);
  if (inboxDir && fp.startsWith(inboxDir + "/")) return "inbox";
  if (!inboxDir) return "";
  const { dream, done } = getAgentDeckFolders(plugin);
  if (dream.some((d) => fp.startsWith(d + "/"))) return "source";
  if (done.some((d) => fp.startsWith(d + "/"))) return "source";
  const todayJournal = plugin?.tracker?.journalPath?.(Date.now());
  if (todayJournal && fp === todayJournal) return "source";
  return "";
}
var _customRuleTrig = null;
var _customRuleIgn = null;
var _customRuleSet = null;
var getCustomRuleSet = (settings) => {
  const tr = settings?.deltaCustomTriggers ?? "", ig = settings?.deltaCustomIgnore ?? "";
  if (_customRuleSet && _customRuleTrig === tr && _customRuleIgn === ig) return _customRuleSet;
  _customRuleTrig = tr;
  _customRuleIgn = ig;
  return _customRuleSet = buildCustomRuleSet(tr, ig);
};
function buildManualInboxDraft(raw, { src = "", todayIso = "", key = "", reasonLabel = "", settings = null, langCode = "zh" } = {}) {
  const isCard = /(?:^|\s)#(?:card|flashcard|reversed)\b|==[^=\n]+==/i.test(raw);
  if (isCard) return normalizeLlmDraft(raw, { src, key, seen: 1 }, { coolIso: todayIso, reasonLabel });
  const arrow = splitBeliefArrow(raw);
  if (arrow) return buildBeliefTemplate(arrow.before, arrow.after, { coolIso: todayIso, src, key, reasonLabel, langCode });
  const cls = classifyQuestion(raw, { mode: "journal", customRules: getCustomRuleSet(settings) });
  return buildTemplateDraft(
    { text: raw, src, key, seen: 1, conceptHint: cls?.conceptHint || "", query: cls?.queryHint || "", suggestedType: cls?.suggestedType || "#ct/term" },
    { coolIso: todayIso, style: "card", reasonLabel }
  );
}
function pushTranscriptQuestion(rawItems, r, endDate, fallbackPrefix = "agent", customRules = null) {
  const cls = classifyQuestion(r?.ask, { mode: "transcript", isBtw: !!r?.isBtw, isSideQuestion: !!r?.isSideQuestion, customRules });
  if (!cls) return;
  const src = String(r.src || `${r.client || r.agent || fallbackPrefix}:${r.sid || "s"}#R${r.round || 1}`);
  rawItems.push({
    key: deltaKey(`${r.client || r.agent}
${r.sid}
${r.round}
${cls.text}`),
    tier: cls.tier,
    baseScore: cls.baseScore,
    score: cls.score,
    isBtw: cls.isBtw,
    btwOrigin: String(r.btwOrigin || ""),
    source: `transcript:${r.agent || r.client || fallbackPrefix}`,
    parentSid: String(r.parentSid || ""),
    parentTitle: String(r.parentTitle || ""),
    reasons: cls.reasons,
    projects: r.project ? [r.project] : [],
    seen: 1,
    src,
    date: r.date || endDate,
    conceptHint: cls.conceptHint,
    query: cls.queryHint,
    text: redactText(cls.text, 600),
    answer: redactText(r.said || "", 400),
    prevAsk: redactText(r.prevAsk || "", 120),
    suggestedType: cls.suggestedType
  });
}
async function harvestDelta(plugin, { days = 1, maxCandidates = 20, dreamQuota = 3 } = {}) {
  const vault = plugin.app.vault;
  const endDate = plugin.tracker.businessDay();
  const startDate = shiftIsoDay(endDate, -(Math.max(1, Number(days) || 1) - 1));
  const maxJournalDate = shiftIsoDay(endDate, 1);
  const memoryStart = shiftIsoDay(endDate, -(Math.max(days, 14) - 1));
  const inboxDir = getInboxDir(plugin);
  const ex = plugin.poolService.excludeList();
  const exPrefixes = ex.map(withTrailingSlash);
  const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
  const priv = plugin.poolService.privateRe();
  const dc = plugin.poolService.dailyCfg();
  const dismissedKeys = /* @__PURE__ */ new Set(), promotedKeys = /* @__PURE__ */ new Set(), pendingKeys = /* @__PURE__ */ new Set(), pendingNorms = /* @__PURE__ */ new Set();
  let alphaProfile = null, helpedEntries = [];
  const files = vault.getMarkdownFiles();
  if (inboxDir) {
    const [logs, hEntries, rEntries] = await Promise.all([
      readAllDeltaLogs(plugin),
      readDeltaLogEntries(plugin, "helped"),
      readDeltaLogEntries(plugin, "retired")
    ]);
    for (const k of parseDismissedKeys(logs.dismissed)) dismissedKeys.add(k);
    for (const k of parseDismissedKeys(logs.promoted)) promotedKeys.add(k);
    helpedEntries = hEntries;
    if (hEntries.length || rEntries.length) alphaProfile = buildAlphaProfile(hEntries, rEntries);
  }
  const rawItems = [], customRules = getCustomRuleSet(plugin.settings);
  let usedAgentDeck = false;
  const getQuestions = getAgentDeckQuestionsApi(plugin);
  if (getQuestions) {
    try {
      const qLimit = Math.min(800, Math.max(250, Math.max(1, Number(days) || 1) * 160));
      const qList = await getQuestions({ days, includeBtw: true, limit: qLimit });
      if (Array.isArray(qList)) {
        usedAgentDeck = true;
        for (const r of qList) pushTranscriptQuestion(rawItems, r, endDate, "agent", customRules);
      }
    } catch {
      usedAgentDeck = false;
    }
  }
  const { dream: memDirs, done: doneDirs } = getAgentDeckFolders(plugin);
  let usedBtwFeed = false;
  for (const dir of memDirs) {
    const feedFile = vault.getAbstractFileByPath(`${dir}/_btw-feed.md`);
    if (!feedFile) continue;
    const feedRows = parseBtwFeed(await vault.cachedRead(feedFile), { startDate, endDate });
    if (feedRows.length) usedBtwFeed = true;
    for (const r of feedRows) pushTranscriptQuestion(rawItems, { ...r, isBtw: true }, endDate, "agent", customRules);
  }
  const isDreamFile = (fp) => memDirs.some((d) => fp.startsWith(d + "/"));
  const isDoneFile = (fp) => doneDirs.some((d) => fp.startsWith(d + "/"));
  const rawCache = /* @__PURE__ */ new Map();
  for (const f of files) {
    if (inboxDir && f.path.startsWith(inboxDir + "/")) {
      if (!f.basename.startsWith("_")) {
        const raw2 = await vault.cachedRead(f);
        for (const k of parsePendingKeys(raw2)) pendingKeys.add(k);
        for (const norm of parsePendingNorms(raw2)) pendingNorms.add(norm);
      }
      continue;
    }
    if (isDreamFile(f.path)) {
      if (f.basename.startsWith("_") || f.basename === "索引" || f.basename === "log") continue;
      const raw2 = await vault.cachedRead(f);
      const cand = parseDreamMemoryCandidate(f.path, raw2, { memoryStart, endDate, privateRe: priv });
      if (cand) rawItems.push(cand);
      continue;
    }
    if (isDoneFile(f.path)) {
      if (f.basename.startsWith("_")) continue;
      const raw2 = await vault.cachedRead(f);
      rawCache.set(f.path, raw2);
      rawItems.push(...extractJournalCandidates(f.path, raw2, endDate, { startDate, endDate, markerOnly: true, privateRe: priv, customRules }));
      continue;
    }
    if (isEx(f.path)) continue;
    const jd = plugin.poolService.journalDate(f, dc);
    if (!jd) continue;
    const fIso = jd.format("YYYY-MM-DD");
    if (fIso < startDate || fIso > maxJournalDate) continue;
    const raw = await vault.cachedRead(f);
    rawCache.set(f.path, raw);
    rawItems.push(...extractJournalCandidates(f.path, raw, fIso, { startDate, endDate, includeAiRounds: !usedAgentDeck, privateRe: priv, customRules }));
  }
  const [pool, aiBoundary] = await Promise.all([plugin.poolService.walk(), scanAiBoundary(plugin)]);
  const existingCards = allCards(pool);
  const liveMap = plugin.mapViews?.()?.[0]?.map || {
    cards: existingCards.map((it) => ({ draft: false, links: it.links || [] })),
    empty: [],
    districts: []
  };
  const tutorTopics = (pool.tutor || []).flatMap((tItem) => extractWikiLinks(tItem.summary || "", { basename: true, lower: true }));
  const debtTopics = new Set(liveMap.aiDebtTopics || []);
  if (!liveMap.districts?.length) {
    const checkTopics = /* @__PURE__ */ new Set();
    for (const it of existingCards) {
      if (String(it.typeTag || "").toLowerCase() === "#ct/check") {
        for (const l of it.links || []) checkTopics.add(String(l).toLowerCase());
      }
    }
    for (const [tp, st] of aiBoundary?.byTopic || []) if (st.ai >= 5 && !checkTopics.has(tp)) debtTopics.add(tp);
  }
  const redZones = plugin.settings?.sovereignZones || {};
  const rules = plugin.subjects?.list?.() || [];
  for (const [distName, pol] of Object.entries(redZones)) {
    if (pol !== "redline") continue;
    debtTopics.add(distName.toLowerCase());
    const rule = rules.find((r) => r.name === distName);
    if (rule) {
      for (const lk of rule.links || []) if (lk.length >= 2) debtTopics.add(lk);
    }
  }
  const topologyProfile = buildMapTopologyProfile(liveMap, {
    boostLinks: split(plugin.settings.boostLinks),
    tutorTopics,
    spotlights: plugin.local?.spotlights || {},
    aiDebtTopics: [...debtTopics],
    todayIso: endDate
  });
  const ranked = rankAndDedupeCandidates(rawItems, { dismissedKeys, pendingKeys, pendingNorms, promotedKeys, alphaProfile, topologyProfile, existingCards, maxCandidates, dreamQuota });
  const lapseRefs = new Set(ranked.candidates.filter((c) => c.hasCard && c.existingCardRef).map((c) => c.existingCardRef));
  const wildHits = inboxDir ? await detectWildHits(plugin, { days: Math.max(Number(days) || 1, 3), existingCards, helpedEntries, lapseRefs, todayIso: endDate, rawCache, files }) : [];
  const btwCount = ranked.candidates.filter((c) => c.isBtw).length;
  const alphaCount = ranked.candidates.filter((c) => c.alphaHits > 0).length;
  return {
    startDate,
    endDate,
    days,
    usedAgentDeck,
    usedBtwFeed,
    stats: { ...ranked.stats, btwCount, alphaCount },
    candidates: ranked.candidates,
    wildHits
  };
}
async function peekDeltaPulse(plugin, { force = false } = {}) {
  const inboxDir = getInboxDir(plugin);
  if (!inboxDir) return null;
  const today = plugin.tracker.businessDay();
  const cur = plugin._deltaPulse;
  if (!force && cur && cur.day === today && Date.now() - cur.at < PULSE_TTL_MS) return cur;
  if (plugin._deltaPulsePromise) return plugin._deltaPulsePromise;
  plugin._deltaPulsePromise = (async () => {
    try {
      const res = await harvestDelta(plugin, { days: 1, maxCandidates: 15, dreamQuota: 2 });
      const highCount = res.candidates.filter((c) => c.isBtw || c.tier === "P0").length;
      const snap = { at: Date.now(), day: today, result: res, count: res.candidates.length, highCount };
      plugin._deltaPulse = snap;
      return snap;
    } catch {
      return null;
    } finally {
      plugin._deltaPulsePromise = null;
    }
  })();
  return plugin._deltaPulsePromise;
}
async function saveInboxDraft(plugin, blockText, { dateIso, key = "" } = {}) {
  const inboxDir = getInboxDir(plugin);
  if (!inboxDir) return { ok: false, reason: "noTarget", targetPath: "" };
  const clean = String(blockText || "").trim();
  if (!clean) return { ok: false, reason: "changed" };
  const targetPath = `${inboxDir}/${dateIso}.md`;
  const vault = plugin.app.vault;
  const existing = vault.getAbstractFileByPath(targetPath);
  let cur = "";
  if (existing) {
    cur = await vault.cachedRead(existing);
    if (key && cur.includes(`key=${key}`)) return { ok: false, reason: "harvestDupKey", path: targetPath };
    if (cur.includes(clean)) return { ok: false, reason: "dupTarget", targetPath };
  }
  const line = existing && cur.trim() ? `
${clean}` : clean;
  markInternalWrite(plugin);
  const res = await appendLine(vault, targetPath, "", line, "");
  invalidateVaultCaches(plugin, { pool: true, pulse: true });
  return {
    ok: true,
    path: targetPath,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await res.undo();
      if (ok) invalidateVaultCaches(plugin, { pool: true, pulse: true });
      return ok;
    }
  };
}
async function saveTutorCandidate(plugin, cand, todayIso, reasonLabel = "") {
  const inboxDir = getInboxDir(plugin);
  if (!inboxDir) return { ok: false, reason: "noTarget" };
  const targetPath = `${inboxDir}/Tutor Queue.md`, vault = plugin.app.vault;
  const line = buildTutorQueueLine(cand, { todayIso, reasonLabel });
  const existing = vault.getAbstractFileByPath(targetPath);
  if (existing) {
    const cur = await vault.cachedRead(existing);
    if (cand?.key && cur.includes(`key=${cand.key}`)) return { ok: false, reason: "harvestDupKey" };
    const norm = normalizeDeltaText(cand?.text);
    if (norm.length >= 6 && parsePendingNorms(cur).has(norm)) return { ok: false, reason: "harvestDupKey" };
    if (cur.includes(line)) return { ok: false, reason: "dupTarget" };
  }
  markInternalWrite(plugin);
  const res = await appendLine(vault, targetPath, "", line, "");
  invalidateVaultCaches(plugin, { pool: true, pulse: true });
  return {
    ok: true,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await res.undo();
      if (ok) invalidateVaultCaches(plugin, { pool: true, pulse: true });
      return ok;
    }
  };
}
async function dismissCandidate(plugin, cand, todayIso) {
  if (!getInboxDir(plugin) || !cand?.key) return { ok: false, reason: "changed" };
  return logDismissedKey(plugin, {
    key: cand.key,
    text: cand.text,
    fallbackTopic: cand.projects?.[0] || "",
    day: todayIso,
    dedupe: true
  });
}
async function generateDraftWithLlm(plugin, cand, { langCode = "zh", coolIso = "", reasonLabel = "" } = {}) {
  const prompt = buildDeltaCardPrompt(cand, { langCode, coolIso });
  const sys = langCode === "zh" ? "你是严谨的间隔重复（SRS）制卡助手。只输出可直接写入 Obsidian 的纯 Markdown 列表卡片（1张），不要代码块，#ct/* 标签写在 #card 前，保留第一行末尾 cw 注释。" : "You are a precise SRS flashcard assistant. Output ONLY 1 plain Markdown list card for Obsidian (no code fences), keep #ct/* before #card, and preserve the trailing cw HTML comment on line 1.";
  const reply = await callTutorLlm(plugin.settings, sys, [{ role: "user", content: prompt }]);
  return normalizeLlmDraft(reply, cand, { coolIso, reasonLabel });
}
async function extractDeepDeltaWithLlm(plugin, pastedText, { langCode = "zh", coolIso = "" } = {}) {
  const inboxFolder = getInboxDir(plugin) || "Card Inbox";
  const prompt = buildDeepDeltaPrompt(redactText(pastedText, 12e3), { langCode, coolIso, inboxFolder });
  const sys = langCode === "zh" ? "你是高信噪比认知增量提炼助手，只抽取信念反转、品味取舍与验收红线卡片，宁缺毋滥，不要代码块。" : "You are a high-signal Cognitive Delta extractor. Output only high-Alpha belief reversals, taste rules, and review redlines as Obsidian list cards without code fences.";
  const reply = await callTutorLlm(plugin.settings, sys, [{ role: "user", content: prompt }]);
  return parseMultiDraftReply(reply, { src: "paste", coolIso, reasonLabel: langCode === "zh" ? "AI深挖" : "AI mine" });
}
async function consolidateWithLlm(plugin, blocks, { langCode = "zh", coolIso = "" } = {}) {
  const prompt = buildConsolidatePrompt(blocks, { langCode, coolIso });
  const sys = langCode === "zh" ? "你是知识压缩助手，把多张碎片卡片合并成 1 张高层次原则/辨析/验收卡片（纯 Markdown，无代码块，#ct/* 在 #card 前）。" : "You condense multiple granular flashcards into 1 higher-level principle/contrast/check Obsidian card (plain Markdown, no fences, #ct/* before #card).";
  const reply = await callTutorLlm(plugin.settings, sys, [{ role: "user", content: prompt }]);
  return normalizeLlmDraft(reply, { src: "", seen: 1, key: deltaKey(`merge
${(blocks || []).join("\n").slice(0, 400)}`) }, { coolIso, reasonLabel: langCode === "zh" ? "多卡合并" : "Consolidated" });
}

// src/host/inbox.js
function insertIntoTarget(data, cleaned, beforeRe) {
  const eol = detectEol(data);
  const L = splitLines(data);
  if (beforeRe) {
    const idx = L.findIndex((l) => beforeRe.test(l));
    if (idx >= 0) {
      const ins = splitLines(cleaned);
      if (idx > 0 && L[idx - 1].trim() !== "") ins.unshift("");
      ins.push("");
      L.splice(idx, 0, ...ins);
      return L.join(eol);
    }
  }
  const trimmed = data.replace(/(?:\r?\n)+$/, "");
  const body = splitLines(cleaned).join(eol);
  return trimmed ? `${trimmed}${eol}${eol}${body}${eol}` : `${body}${eol}`;
}
var fmtCw = (meta) => {
  const cw = buildCwComment(meta || {});
  return cw ? ` ${cw}` : "";
};
function parseAnchorRe(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  try {
    return new RegExp(s);
  } catch {
    return null;
  }
}
async function promoteDraft(plugin, draft, todayIso = "") {
  const vault = plugin.app.vault;
  const targetPath = trimSlashes(plugin.settings.inboxPromoteTarget) || plugin.tracker.journalPath(Date.now());
  const targetFile = vault.getAbstractFileByPath(targetPath);
  if (!targetFile) return { ok: false, reason: "noTarget", targetPath };
  const srcCur = await vault.cachedRead(draft.file);
  if (removeExactBlockText(srcCur, draft.line, draft.text) == null) return { ok: false, reason: "changed" };
  const cleaned = stripCwMeta(draft.text).trimEnd();
  if (splitLines(await vault.cachedRead(targetFile)).join("\n").includes(splitLines(cleaned.trim()).join("\n"))) return { ok: false, reason: "dupTarget", targetPath };
  const beforeRe = parseAnchorRe(plugin.settings.inboxInsertBefore);
  let beforeTarget = "", afterTarget = "";
  markInternalWrite(plugin);
  await vault.process(targetFile, (data) => {
    beforeTarget = data;
    afterTarget = insertIntoTarget(data, cleaned, beforeRe);
    return afterTarget;
  });
  const srcDel = await removeExactBlock(vault, draft.file, draft.line, draft.text);
  if (!srcDel.ok) {
    await restoreExact(vault, targetFile, afterTarget, beforeTarget);
    return { ok: false, reason: "changed" };
  }
  const meta = { ...parseCwMeta(draft.text), ...draft.meta };
  const day = todayIso || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const logRes = await logPromotedKey(plugin, { key: meta.key, text: draft.text, src: meta.src, day });
  const logUndo = logRes.skipped ? null : logRes.undo;
  invalidateVaultCaches(plugin, { pool: true, pulse: true });
  return {
    ok: true,
    targetPath,
    undo: async () => {
      markInternalWrite(plugin);
      if (!await restoreExact(vault, draft.file, srcDel.after, srcDel.before)) return false;
      if (!await restoreExact(vault, targetFile, afterTarget, beforeTarget)) {
        await restoreExact(vault, draft.file, srcDel.before, srcDel.after);
        return false;
      }
      if (logUndo) await logUndo();
      invalidateVaultCaches(plugin, { pool: true, pulse: true });
      return true;
    }
  };
}
async function promoteBlockDirect(plugin, blockText, { key = "", src = "", todayIso = "" } = {}) {
  const vault = plugin.app.vault;
  const targetPath = trimSlashes(plugin.settings.inboxPromoteTarget) || plugin.tracker.journalPath(Date.now());
  const targetFile = vault.getAbstractFileByPath(targetPath);
  if (!targetFile) return { ok: false, reason: "noTarget", targetPath };
  const raw = String(blockText || "").trim(), meta = parseCwMeta(raw), cleaned = stripCwMeta(raw).trimEnd();
  if (!cleaned) return { ok: false, reason: "changed" };
  if (splitLines(await vault.cachedRead(targetFile)).join("\n").includes(splitLines(cleaned.trim()).join("\n"))) return { ok: false, reason: "dupTarget", targetPath };
  const beforeRe = parseAnchorRe(plugin.settings.inboxInsertBefore);
  let beforeTarget = "", afterTarget = "";
  markInternalWrite(plugin);
  await vault.process(targetFile, (data) => {
    beforeTarget = data;
    afterTarget = insertIntoTarget(data, cleaned, beforeRe);
    return afterTarget;
  });
  const day = todayIso || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const logRes = await logPromotedKey(plugin, { key: key || meta.key, text: raw, src: src || meta.src, day });
  const logUndo = logRes.skipped ? null : logRes.undo;
  invalidateVaultCaches(plugin, { pool: true, pulse: true });
  return {
    ok: true,
    targetPath,
    undo: async () => {
      markInternalWrite(plugin);
      if (!await restoreExact(vault, targetFile, afterTarget, beforeTarget)) return false;
      if (logUndo) await logUndo();
      invalidateVaultCaches(plugin, { pool: true, pulse: true });
      return true;
    }
  };
}
async function editDraft(plugin, draft, nextText) {
  const clean = splitLines(nextText || "").join("\n").trimEnd();
  if (!clean.trim()) return { ok: false, reason: "changed" };
  if (clean === splitLines(draft.text || "").join("\n")) return { ok: true, text: clean, unchanged: true, undo: async () => true };
  markInternalWrite(plugin);
  const res = await swapExactBlock(plugin.app.vault, draft.file, draft.line, draft.text, clean);
  if (!res.ok) return { ok: false, reason: "changed" };
  invalidateVaultCaches(plugin, { pool: true });
  return {
    ok: true,
    text: clean,
    unchanged: false,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await restoreExact(plugin.app.vault, draft.file, res.after, res.before);
      if (ok) invalidateVaultCaches(plugin, { pool: true });
      return ok;
    }
  };
}
async function dismissDraft(plugin, draft, todayIso) {
  const vault = plugin.app.vault;
  markInternalWrite(plugin);
  const srcDel = await removeExactBlock(vault, draft.file, draft.line, draft.text);
  if (!srcDel.ok) return { ok: false, reason: "changed" };
  let logUndo = null;
  const key = draft.meta?.key;
  if (key && getInboxDir(plugin)) {
    const lr = await logDismissedKey(plugin, { key, text: draft.text, day: todayIso, dedupe: false });
    logUndo = lr.undo;
  }
  invalidateVaultCaches(plugin, { pool: true, pulse: true });
  return {
    ok: true,
    undo: async () => {
      markInternalWrite(plugin);
      if (!await restoreExact(vault, draft.file, srcDel.after, srcDel.before)) return false;
      if (logUndo) await logUndo();
      invalidateVaultCaches(plugin, { pool: true, pulse: true });
      return true;
    }
  };
}
async function dismissMany(plugin, drafts, todayIso) {
  const vault = plugin.app.vault;
  const byFile = /* @__PURE__ */ new Map();
  for (const d of drafts || []) {
    const key = d?.file?.path;
    if (!key) continue;
    let list = byFile.get(key);
    if (!list) byFile.set(key, list = []);
    list.push(d);
  }
  const edits = [], removed = [];
  markInternalWrite(plugin);
  for (const list of byFile.values()) {
    list.sort((a, b) => b.line - a.line);
    const file = list[0].file;
    let before = "", after = "", count = 0;
    await vault.process(file, (data) => {
      before = data;
      let cur = data;
      for (const d of list) {
        const next = removeExactBlockText(cur, d.line, d.text);
        if (next == null) continue;
        cur = next;
        count++;
        removed.push(d);
      }
      after = cur;
      return count ? cur : data;
    });
    if (count) edits.push({ file, before, after });
  }
  if (!removed.length) return { ok: false, count: 0, undo: async () => true };
  let logUndo = null;
  if (getInboxDir(plugin)) {
    const logEntries = removed.filter((d) => d.meta?.key).map((d) => ({ key: d.meta.key, text: d.text }));
    if (logEntries.length) {
      const lr = await logDismissedMany(plugin, logEntries, todayIso);
      logUndo = lr.undo;
    }
  }
  invalidateVaultCaches(plugin, { pool: true, pulse: true });
  return {
    ok: true,
    count: removed.length,
    undo: async () => {
      markInternalWrite(plugin);
      let all = true;
      for (let i = edits.length - 1; i >= 0; i--) {
        const { file, before, after } = edits[i];
        if (!await restoreExact(vault, file, after, before)) all = false;
      }
      if (logUndo && !await logUndo()) all = false;
      invalidateVaultCaches(plugin, { pool: true, pulse: true });
      return all;
    }
  };
}
async function deferDraft(plugin, draft, todayIso) {
  const base = draft.meta?.cool && draft.meta.cool > todayIso ? draft.meta.cool : todayIso;
  const nextCool = shiftIsoDay(base, 1), lines = splitLines(draft.text);
  const idx = Math.max(0, lines.findIndex((l) => /<!--\s*cw:/.test(l)));
  lines[idx] = setCwCool(lines[idx], nextCool);
  markInternalWrite(plugin);
  const res = await swapExactBlock(plugin.app.vault, draft.file, draft.line, draft.text, lines.join("\n"));
  if (!res.ok) return { ok: false, reason: "changed" };
  invalidateVaultCaches(plugin, { pool: true });
  return {
    ok: true,
    cool: nextCool,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await restoreExact(plugin.app.vault, draft.file, res.after, res.before);
      if (ok) invalidateVaultCaches(plugin, { pool: true });
      return ok;
    }
  };
}
async function moveDraftToTutor(plugin, draft) {
  const vault = plugin.app.vault, inboxDir = getInboxDir(plugin);
  if (!inboxDir) return { ok: false, reason: "changed" };
  if (removeExactBlockText(await vault.cachedRead(draft.file), draft.line, draft.text) == null) return { ok: false, reason: "changed" };
  const firstRaw = splitLines(draft.text)[0] || "";
  let summary = plain(firstRaw.replace(CARD_TAG_STRIP_RE, "")) || plain(draft.text);
  if (summary.length > 120) summary = summary.slice(0, 119) + "…";
  const meta = Object.keys(draft.meta || {}).length ? draft.meta : parseCwMeta(draft.text);
  markInternalWrite(plugin);
  const tgt = await appendLine(vault, `${inboxDir}/Tutor Queue.md`, "", `- [ ] ${summary} #ct/tutor${fmtCw(meta)}`);
  const srcDel = await removeExactBlock(vault, draft.file, draft.line, draft.text);
  if (!srcDel.ok) {
    await tgt.undo();
    return { ok: false, reason: "changed" };
  }
  invalidateVaultCaches(plugin, { pool: true });
  return {
    ok: true,
    undo: async () => {
      markInternalWrite(plugin);
      if (!await restoreExact(vault, draft.file, srcDel.after, srcDel.before)) return false;
      await tgt.undo();
      invalidateVaultCaches(plugin, { pool: true });
      return true;
    }
  };
}
async function keepPlainDraft(plugin, draft) {
  const next = stripCognitiveMarks(unCloze(draft.text.replace(CARD_TAG_STRIP_RE, "")));
  markInternalWrite(plugin);
  const res = await swapExactBlock(plugin.app.vault, draft.file, draft.line, draft.text, next);
  if (!res.ok) return { ok: false, reason: "changed" };
  invalidateVaultCaches(plugin, { pool: true });
  return {
    ok: true,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await restoreExact(plugin.app.vault, draft.file, res.after, res.before);
      if (ok) invalidateVaultCaches(plugin, { pool: true });
      return ok;
    }
  };
}
async function toggleTutorDone(plugin, item) {
  const next = item.text.replace(/^(\s*-\s+\[)\s(\])/, "$1x$2");
  if (next === item.text) return { ok: false, reason: "changed" };
  markInternalWrite(plugin);
  const res = await swapExactBlock(plugin.app.vault, item.file, item.line, item.text, next);
  if (!res.ok) return { ok: false, reason: "changed" };
  invalidateVaultCaches(plugin, { pool: true });
  return {
    ok: true,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await restoreExact(plugin.app.vault, item.file, res.after, res.before);
      if (ok) invalidateVaultCaches(plugin, { pool: true });
      return ok;
    }
  };
}
async function queueTutorItem(plugin, { text = "", src = "", reason = "", key = "", todayIso = "" } = {}) {
  const inboxDir = getInboxDir(plugin);
  if (!inboxDir) return { ok: false, reason: "noTarget" };
  const firstRaw = String(text || "").split(/\r?\n/, 1)[0].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").replace(CARD_TAG_STRIP_RE, "");
  let summary = plain(firstRaw) || plain(String(text || ""));
  if (!summary) return { ok: false, reason: "changed" };
  if (summary.length > 120) summary = summary.slice(0, 119) + "…";
  const targetPath = `${inboxDir}/Tutor Queue.md`, vault = plugin.app.vault;
  const day = todayIso || plugin.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const line = `- [ ] ${summary} #ct/tutor${fmtCw({ src, cool: day, reason, key })}`;
  const existing = vault.getAbstractFileByPath(targetPath);
  if (existing) {
    const cur = await vault.cachedRead(existing);
    if (key && cur.includes(`key=${key}`)) return { ok: false, reason: "harvestDupKey", targetPath, summary };
    if (cur.includes(`- [ ] ${summary} #ct/tutor`)) return { ok: false, reason: "dupTarget", targetPath, summary };
  }
  markInternalWrite(plugin);
  const res = await appendLine(vault, targetPath, "", line, "");
  invalidateVaultCaches(plugin, { pool: true });
  return {
    ok: true,
    path: targetPath,
    line,
    summary,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await res.undo();
      if (ok) invalidateVaultCaches(plugin, { pool: true });
      return ok;
    }
  };
}
async function replaceCardBlock(plugin, item, nextRaw) {
  let cleaned = stripCwMeta(String(nextRaw || "").trim()).trimEnd();
  if (!cleaned) return { ok: false, reason: "changed" };
  const idRe = /(\s+\^[\w-]+)\s*$/;
  const origLines = splitLines(item.text), nextLines = splitLines(cleaned);
  const m0 = origLines[0].match(idRe);
  if (m0 && !idRe.test(nextLines[0])) {
    nextLines[0] += m0[1];
  } else if (origLines.length > 1) {
    const mLast = origLines[origLines.length - 1].match(idRe);
    if (mLast && !nextLines.some((l) => idRe.test(l))) nextLines[nextLines.length - 1] += mLast[1];
  }
  cleaned = nextLines.join("\n");
  if (cleaned === splitLines(item.text || "").join("\n")) return { ok: true, text: cleaned, unchanged: true, undo: async () => true };
  const local = plugin?.scheduler?.local;
  const oldKey = local?.noteKey ? local.noteKey(item) : "";
  markInternalWrite(plugin);
  const res = await swapExactBlock(plugin.app.vault, item.file, item.line, item.text, cleaned);
  if (!res.ok) return { ok: false, reason: "changed" };
  const newKey = local?.noteKey ? local.noteKey({ ...item, text: cleaned }) : "";
  const migrated = !!(oldKey && newKey && oldKey !== newKey && local.migrateNoteKey?.(oldKey, newKey));
  invalidateVaultCaches(plugin, { pool: true });
  return {
    ok: true,
    text: cleaned,
    unchanged: false,
    undo: async () => {
      markInternalWrite(plugin);
      const ok = await restoreExact(plugin.app.vault, item.file, res.after, res.before);
      if (ok) {
        if (migrated) local.migrateNoteKey?.(newKey, oldKey);
        invalidateVaultCaches(plugin, { pool: true });
      }
      return ok;
    }
  };
}

// src/ui/onboarding.js
var import_obsidian7 = require("obsidian");
function starterNotePath(langCode = lang()) {
  return langCode === "zh" ? "认知地图上手示例.md" : "Cognitive Map Quickstart.md";
}
function buildStarterNoteContent(langCode = lang()) {
  if (langCode === "zh") {
    return [
      "# 认知地图上手示例",
      "",
      "> 这是自动创建的示例笔记，用来帮你立刻体验刷卡与 2.5D 认知地图；熟悉后随时可以删掉这个文件。",
      "",
      "- [[记忆方法]] 为什么间隔重复比临时抱佛脚更省力？ #card",
      "  - 在快要忘记时回忆一次，记忆牢固度会显著增长；内置 FSRS-6 算法会自动帮你安排下次复习时间。",
      "- [[卡片语法]] 挖空卡片只需要用 ==双等号== 包住想考自己的关键词，不用写任何复杂标签。",
      "- [[效率工具]] 刷卡时有哪些最常用的单手快捷键？ #card",
      "  - `Space / Enter` 揭开答案或评「良好」· `1–4` 评分 · `M` 一键静音 · `F` 聚焦单卡 · `C` 展开上文 · `Z` 撤销。",
      "- [[认知地图]] 在 2.5D 地图里，柱子越高代表 ==记忆牢固度（天）== 越高，顶部虚线框表示 ==快要忘记、值得复习==。",
      ""
    ].join("\n");
  }
  return [
    "# Cognitive Map Quickstart",
    "",
    "> This sample note helps you try reviewing and the 2.5D Cognitive Map right away. Feel free to delete it anytime.",
    "",
    "- [[Spaced Repetition]] Why is spaced repetition more efficient than cramming? #card",
    "  - Recalling an idea right before you forget sharply boosts memory strength. Built-in FSRS-6 schedules the next review automatically.",
    "- [[Card Syntax]] To make a cloze card, wrap the keyword to hide in ==double equals== — no extra markup needed.",
    "- [[Shortcuts]] What are the fastest one-hand review shortcuts? #card",
    "  - `Space / Enter` reveal or rate Good · `1–4` rate · `M` mute/unmute · `F` focus mode · `C` expand context · `Z` undo.",
    "- [[Cognitive Map]] On the 2.5D map, taller pillars mean higher ==memory strength (days)==, and a dashed top marks ==fading recall ready for review==.",
    ""
  ].join("\n");
}
async function createStarterNote(plugin) {
  const filePath = starterNotePath(lang());
  const vault = plugin?.app?.vault;
  if (!vault) return { ok: false };
  try {
    const existing = vault.getAbstractFileByPath?.(filePath);
    if (existing) {
      new import_obsidian7.Notice(t("starterExists", { p: filePath }));
      await openAt(plugin.app, existing, 0);
      return { ok: true, existed: true, path: filePath, file: existing };
    }
    const file = await vault.create(filePath, buildStarterNoteContent(lang()));
    plugin.notify?.("pool", { renderViews: true, reloadMap: true });
    new import_obsidian7.Notice(t("starterCreated", { p: filePath }));
    return { ok: true, existed: false, path: filePath, file };
  } catch (e) {
    new import_obsidian7.Notice(t("mapFail", { e: e?.message || e }));
    return { ok: false };
  }
}
function renderWalkGuide(view, host, onClose) {
  host.empty();
  const box = host.createDiv({ cls: "cw-card cw-walk-guide" });
  const head = box.createDiv({ cls: "cw-walk-guide-head" });
  head.createEl("strong", { text: t("walkGuideTitle") });
  const closeBtn = head.createEl("button", { cls: "cw-btn-quiet", attr: { "aria-label": t("mapClose") } });
  (0, import_obsidian7.setIcon)(closeBtn, "x");
  closeBtn.onclick = () => onClose?.();
  const sections = [
    { hk: "walkGuideSyntaxH", bk: "walkGuideSyntaxB", code: true },
    { hk: "walkGuideKeysH", bk: "walkGuideKeysB", code: false },
    { hk: "walkGuideModesH", bk: "walkGuideModesB", code: false }
  ];
  sections.forEach(({ hk, bk, code }, i) => {
    const det = box.createEl("details", { cls: "cw-guide-sec" });
    det.open = i < 2;
    det.createEl("summary", { text: t(hk) });
    det.createEl("p", { text: t(bk) });
    if (code) det.createDiv({ cls: "cw-starter-code", text: t("starterSyntaxDemo") });
  });
  const acts = box.createDiv({ cls: "cw-actions" });
  const settingsBtn = acts.createEl("button", { text: t("walkGuideSettingsBtn") });
  settingsBtn.onclick = () => view.plugin.openSettings?.();
  const starterBtn = acts.createEl("button", { text: t("starterCreateBtn"), cls: "mod-cta" });
  starterBtn.onclick = async () => {
    if (starterBtn.disabled) return;
    starterBtn.disabled = true;
    try {
      const res = await createStarterNote(view.plugin);
      if (res.ok) onClose?.();
    } finally {
      if (starterBtn.isConnected) starterBtn.disabled = false;
    }
  };
  acts.createEl("a", {
    cls: "cw-walk-guide-link",
    text: t("mapGuideWiki"),
    attr: { href: MAP_WIKI_URL, target: "_blank", rel: "noopener noreferrer" }
  });
  return box;
}
function renderZeroCardActions(view, box) {
  if (!view?.app?.vault && !view?.plugin?.openSettings) return null;
  box.createDiv({ cls: "cw-starter-code", text: t("starterSyntaxDemo") });
  const acts = box.createDiv({ cls: "cw-actions" });
  const starterBtn = acts.createEl("button", { text: t("starterCreateBtn"), cls: "mod-cta" });
  starterBtn.onclick = async () => {
    if (starterBtn.disabled) return;
    starterBtn.disabled = true;
    try {
      await createStarterNote(view.plugin);
    } finally {
      if (starterBtn.isConnected) starterBtn.disabled = false;
    }
  };
  const settingsBtn = acts.createEl("button", { text: t("walkGuideSettingsBtn") });
  settingsBtn.onclick = () => view.plugin.openSettings?.();
  return acts;
}
function renderMapEmptyState(view, el, statusEl = null) {
  el.addClass("cw-map");
  el.setAttr?.("data-cw-theme", normalizeTheme(view.plugin?.settings?.uiTheme));
  const host = statusEl || el.createDiv({ cls: "cw-map-message" });
  host.empty();
  const box = host.createDiv({ cls: "cw-map-empty-box" });
  box.createEl("strong", { text: t("emptyAll") });
  box.createDiv({ cls: "cw-map-empty-hint", text: t("emptyAllGuide") });
  box.createDiv({ cls: "cw-map-empty-code", text: t("starterSyntaxDemo") });
  const acts = box.createDiv({ cls: "cw-map-empty-acts" });
  const starterBtn = acts.createEl("button", { cls: "cw-map-btn mod-cta", text: t("starterCreateBtn") });
  starterBtn.onclick = async () => {
    if (starterBtn.disabled) return;
    starterBtn.disabled = true;
    try {
      const res = await createStarterNote(view.plugin);
      if (res.ok) view.loadMap?.(true);
    } finally {
      if (starterBtn.isConnected) starterBtn.disabled = false;
    }
  };
  const openWalk = acts.createEl("button", { cls: "cw-map-btn", text: t("open") });
  openWalk.onclick = () => view.plugin.openView?.(true);
  const refresh = acts.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapRefresh") } });
  (0, import_obsidian7.setIcon)(refresh, "refresh-cw");
  refresh.createSpan({ text: t("mapRefresh") });
  refresh.onclick = () => view.loadMap?.(true);
  return box;
}

// src/ui/sound-controller.js
var import_obsidian8 = require("obsidian");
var PENDING_TIMERS = /* @__PURE__ */ new Set();
function packMenuLabel(pk) {
  if (pk === "paper") return t("fxPackPaper");
  if (pk === "chime") return t("fxPackChime");
  return t("fxPackMarimba");
}
function presetMenuLabel(v) {
  if (v === 15) return t("soundPreset15");
  if (v === 25) return t("soundPreset25");
  if (v === 45) return t("soundPreset45");
  return t("soundPreset70");
}
function stopPendingSounds() {
  for (const id of PENDING_TIMERS) clearTimeout(id);
  PENDING_TIMERS.clear();
  AudioFX.clearPreview();
}
function playSoundCue(plugin, cue, opts = {}) {
  if (!plugin || plugin._unloaded || !cue || cue === "none" || !isSoundEnabled(plugin.settings)) return false;
  const run = () => {
    if (plugin._unloaded || !isSoundEnabled(plugin.settings) || opts.guard?.() === false) return false;
    const vol = fxVol(plugin.settings);
    if (!vol) return false;
    const pack = resolveSoundPack(plugin.settings, !!plugin.isPlayMode?.(), opts);
    if (cue === "up" || cue === "easy") {
      AudioFX[cue](vol, opts.shift || 0, pack, opts.tier || 0);
    } else if (cue === "flowUp") {
      AudioFX.flowUp(vol, opts.tier ?? 1, pack);
    } else if (typeof AudioFX[cue] === "function") {
      AudioFX[cue](vol, pack);
    } else {
      return false;
    }
    return true;
  };
  const delayMs = Number(opts.delayMs) || 0;
  if (delayMs > 0) {
    const id = setTimeout(() => {
      PENDING_TIMERS.delete(id);
      run();
    }, delayMs);
    PENDING_TIMERS.add(id);
    return true;
  }
  return run();
}
function openSoundMenu(plugin, evt) {
  if (!plugin) return;
  const s = plugin.settings || {};
  const on = isSoundEnabled(s);
  const curVol = normalizeVolume(s.fxVolume);
  const menu = new import_obsidian8.Menu();
  menu.addItem((item) => {
    item.setTitle(t(on ? "soundMuteAction" : "soundUnmuteAction")).setIcon(on ? "volume-x" : "volume-2").onClick(() => plugin.toggleSound?.({ notice: false }));
  });
  menu.addSeparator();
  for (const v of AUDIO_PRESETS) {
    menu.addItem((item) => {
      item.setTitle(presetMenuLabel(v)).setChecked(on && curVol === v).onClick(async () => {
        await plugin.setSoundVolume?.(v);
        playSoundCue(plugin, "up", { shift: 0, tier: 0 });
      });
    });
  }
  if (s.gamifyEnabled) {
    menu.addSeparator();
    const curPack = normalizeFxPack(s.fxPack);
    for (const pk of FX_PACKS) {
      menu.addItem((item) => {
        item.setTitle(packMenuLabel(pk)).setChecked(curPack === pk).onClick(async () => {
          s.fxPack = pk;
          await plugin.saveSettings?.();
          playSoundCue(plugin, "up", { shift: 0, tier: 0, forcePlay: true });
        });
      });
    }
  }
  menu.addSeparator();
  menu.addItem((item) => {
    item.setTitle(t("soundOpenSettings")).setIcon("sliders-horizontal").onClick(() => plugin.openSettings?.("play"));
  });
  menu.showAtMouseEvent(evt);
}

// src/host/state-sync.js
function renderMatchingViews(plugin, { onlyInbox = false, respectEditing = false } = {}) {
  for (const vw of plugin.views?.() || []) {
    if (respectEditing) {
      if (vw.activeMode === "inbox" || vw.activeMode === "tutor") {
        if (!vw.isEditingInline?.()) vw.render?.();
      } else {
        vw.refreshTabBadges?.();
      }
      continue;
    }
    if (!onlyInbox || vw.activeMode === "inbox") vw.render?.();
  }
}
function notifyStateChange(plugin, kind, opts = {}) {
  if (!plugin) return;
  if (kind === "goal") {
    for (const v of plugin.views?.() || []) v.updateGoal?.();
    return;
  }
  if (kind === "sound") {
    for (const v of plugin.views?.() || []) v.syncSound?.();
    return;
  }
  if (kind === "theme") {
    for (const v of plugin.views?.() || []) v.applyTheme?.();
    for (const mv of plugin.mapViews?.() || []) mv.applyTheme?.();
    return;
  }
  if (kind === "pool") {
    invalidateVaultCaches(plugin, { pool: true, pulse: !!opts.pulse });
    invalidateAiBoundaryCache(plugin.app?.vault);
    if (opts.renderViews) renderMatchingViews(plugin);
    if (opts.reloadMap) {
      for (const mv of plugin.mapViews?.() || []) mv.loadMap?.(!!opts.forceMap, { keepCamera: true });
    }
    if (opts.mapEvent) plugin.emitMap?.(opts.mapEvent);
    return;
  }
  if (kind === "inbox") {
    invalidateVaultCaches(plugin, { pool: opts.pool !== false, pulse: true });
    invalidateAlphaCache(plugin.app?.vault);
    const mapEvt = opts.mapEvent === void 0 ? { type: "inboxChanged" } : opts.mapEvent;
    if (mapEvt) plugin.emitMap?.(mapEvt);
    if (opts.renderViews) renderMatchingViews(plugin, { onlyInbox: !!opts.onlyInbox, respectEditing: !!opts.respectEditing });
    return;
  }
  if (kind === "alpha") {
    invalidateAlphaCache(plugin.app?.vault);
    invalidateVaultCaches(plugin, { pool: false, pulse: true });
    if (opts.updateGoals) notifyStateChange(plugin, "goal");
    if (opts.mapEvent) plugin.emitMap?.(opts.mapEvent);
    return;
  }
  if (kind === "settings") {
    if (opts.pool) {
      invalidateVaultCaches(plugin, { pool: true, pulse: !!opts.pulse });
      invalidateAiBoundaryCache(plugin.app?.vault);
    }
    if (opts.renderViews) renderMatchingViews(plugin);
    if (opts.updateGoals) notifyStateChange(plugin, "goal");
    if (opts.sound) notifyStateChange(plugin, "sound");
    if (opts.theme) notifyStateChange(plugin, "theme");
    if (opts.reloadMap) {
      for (const mv of plugin.mapViews?.() || []) mv.loadMap?.(!!opts.forceMap, { keepCamera: true });
    }
  }
}
function createVaultDeltaWatcher(plugin) {
  let inboxTimer = null, pulseTimer = null, disposed = false;
  const dispose = () => {
    disposed = true;
    clearTimeout(inboxTimer);
    clearTimeout(pulseTimer);
    inboxTimer = null;
    pulseTimer = null;
  };
  const onFile = (file, oldPath = "") => {
    if (disposed || plugin?._unloaded) return;
    const kind = classifyDeltaVaultEvent(plugin, file?.path) || classifyDeltaVaultEvent(plugin, oldPath);
    if (!kind) return;
    const external = Date.now() - (plugin._internalWriteAt || 0) > 800;
    if (kind === "inbox") {
      const isLog = isDeltaLogPath(plugin, file?.path) || isDeltaLogPath(plugin, oldPath);
      notifyStateChange(plugin, isLog ? "alpha" : "inbox", { mapEvent: null });
      if (!external) return;
      clearTimeout(inboxTimer);
      inboxTimer = setTimeout(() => {
        inboxTimer = null;
        if (disposed || plugin._unloaded) return;
        notifyStateChange(plugin, "inbox", { pool: false, renderViews: true, respectEditing: true });
      }, 450);
      return;
    }
    invalidateDeltaPulse(plugin);
    invalidateAiBoundaryCache(plugin.app?.vault);
    const views = plugin.views?.() || [];
    if (!external || !views.some((vw) => vw.containerEl?.isShown?.() !== false)) return;
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(async () => {
      pulseTimer = null;
      if (disposed || plugin._unloaded || !(plugin.views?.() || []).length) return;
      const pl = await peekDeltaPulse(plugin, { force: true });
      if (disposed || plugin._unloaded) return;
      for (const vw of plugin.views?.() || []) {
        if (vw.activeMode === "inbox") {
          if (!vw.isEditingInline?.() && !vw.harvestBusy && (vw.harvestDays || 1) === 1 && pl?.result) {
            vw.harvestState = pl.result;
            vw.render?.();
          }
        } else {
          vw.refreshTabBadges?.();
        }
      }
    }, 3e3);
  };
  return { onFile, dispose };
}

// src/ui/pool-map-view.js
var import_obsidian18 = require("obsidian");

// src/ui/gamify-ui.js
var import_obsidian9 = require("obsidian");
function stageLabel(id) {
  if (id === 1) return t("stage1");
  if (id === 2) return t("stage2");
  if (id === 3) return t("stage3");
  if (id === 4) return t("stage4");
  return t("stage0");
}
function fxPackLabel(pack) {
  if (pack === "paper") return t("fxPackPaper");
  if (pack === "chime") return t("fxPackChime");
  return t("fxPackMarimba");
}
function walkStyleLabel(style) {
  if (style === "warmup") return t("wsWarmup");
  if (style === "archaeology") return t("wsArchaeology");
  if (style === "minefield") return t("wsMinefield");
  if (style === "spatial") return t("wsSpatial");
  return t("wsStandard");
}
function swipeModeLabel(mode) {
  if (mode === "mobile") return t("swipeMobile");
  if (mode === "always") return t("swipeAlways");
  return t("swipeOff");
}
function flowTierLabel(tier) {
  if (tier >= 3) return t("flowLv3");
  if (tier === 2) return t("flowLv2");
  if (tier === 1) return t("flowLv1");
  return "";
}
function renderFlowPill(container, flowCount) {
  const n = Math.max(0, Number(flowCount) || 0);
  if (n < 2) return;
  const tier = flowTier(n), lbl = flowTierLabel(tier);
  container.createSpan({
    cls: `cw-flow-pill is-lv${tier}`,
    text: lbl ? `✦ ${n} · ${lbl}` : `✦ ${n}`,
    attr: { "aria-label": t("flowTip", { n }) }
  });
}
function questLabel(q) {
  if (q.id === "rescue") return t("qRescue", { target: q.target });
  if (q.id === "prune") return t("qPrune", { target: q.target });
  if (q.id === "deepen") return t("qDeepen", { target: q.target });
  if (q.id === "reunion") return t("qReunion", { target: q.target });
  if (q.id === "wander") return t("qWander", { target: q.target });
  if (q.id === "focus5") return t("qFocus5", { target: q.target });
  return t("qWarmup", { target: q.target });
}
function getDailyQuests(plugin, todayBiz) {
  const s = plugin.settings;
  const paused = new Set(Array.isArray(s.pausedSubjects) ? s.pausedSubjects : []);
  const subjectCount = plugin.subjects.list().filter((x) => !paused.has(x.name)).length;
  const dp = s.gamifyEnabled ? plugin.local.dayPlay?.[todayBiz] : null;
  return dailyQuests(todayBiz, dp, {
    goal: plugin.tracker.goalTarget(),
    goalDone: plugin.tracker.goalDone(),
    canAnswer: !plugin.scheduler.enabled || plugin.scheduler.canAnswer,
    hasInboxOrTutor: !!String(s.inboxFolder || "").trim(),
    hasAiTutor: true,
    hasReunion: plugin.scheduler.enabled,
    subjectCount
  });
}
function checkQuestFx(view, todayBiz, seedOnly = false) {
  const p = view.plugin;
  if (!p.settings.gamifyEnabled) return;
  if (view._seenQuestsDay !== todayBiz) {
    view._seenQuestsDay = todayBiz;
    view._seenQuests = /* @__PURE__ */ new Set();
  }
  const q = getDailyQuests(p, todayBiz), newly = [];
  for (const item of q.items) {
    if (item.done && !view._seenQuests.has(item.id)) {
      view._seenQuests.add(item.id);
      if (!seedOnly) newly.push(item);
    }
  }
  if (!newly.length || !p.isPlayMode()) return;
  const s = p.settings;
  if (Date.now() - (view.lastGoalFxAt || 0) >= GOAL_FX_SUPPRESS_MS) {
    playSoundCue(p, "quest", { forcePlay: true, delayMs: 240 });
  }
  if (s.fxAnim) {
    const target = view.goalEl?.querySelector(".cw-quest-pill") || view.goalEl;
    if (target?.isConnected) {
      FX.float(target.getBoundingClientRect(), t("questDoneFloat"), "is-milestone");
      FX.pulsePill(target);
    }
  }
}
function playTriageFx(view, elOrRect, kind = "promote") {
  const p = view?.plugin;
  if (!p) return;
  const s = p.settings, isPlay = p.isPlayMode();
  const rect = elOrRect?.getBoundingClientRect ? elOrRect.getBoundingClientRect() : elOrRect;
  if (kind === "dismiss") playSoundCue(p, "erase");
  else if (kind === "star") playSoundCue(p, "star", { pack: isPlay ? normalizeFxPack(s.fxPack) : "marimba" });
  else if (isPlay) playSoundCue(p, "stamp");
  else playSoundCue(p, "up", { shift: 0, pack: "classic" });
  if (!s.fxAnim || !rect) return;
  if (!isPlay) {
    if (kind !== "dismiss") FX.burst(rect, true);
    return;
  }
  if (kind === "dismiss") return;
  const isStar = kind === "star", isProm = kind === "promote";
  FX.burst(rect, true, isStar, isStar ? "star" : "stamp");
  FX.float(rect, t(isStar ? "starFloat" : isProm ? "promoteFloat" : "draftFloat"), isStar ? "is-milestone" : "is-rescue");
  const target = view.goalEl?.querySelector(".cw-quest-pill, .cw-trail-walker, .cw-goal-text");
  if (target?.isConnected) {
    FX.sparkTo(rect, target.getBoundingClientRect(), {
      color: resolveSparkColor(p.settings?.uiTheme, { isStar }),
      gold: isStar,
      onArrive: () => {
        FX.hopWalker(view.goalEl);
        FX.pulsePill(view.goalEl?.querySelector(".cw-quest-pill"));
      }
    });
  }
}
function tryResolveLeech(view, cardEl, st, rect = null, delayMs = 0) {
  const p = view.plugin, lt = Math.max(0, Number(p.settings.leechThreshold) || 0);
  if (!p.settings.gamifyEnabled || !lt || Number(st?.card?.lapses) < lt) return false;
  const id = String(st.card?.cardId || p.scheduler.noteKey(st.it) || "");
  const added = p.recordDayPlay((dp) => recordDayLeech(dp, id, LEECH_IDS_CAP));
  if (!added) return false;
  recordSessionLeech(view.recap, 1);
  if (p.notify) p.notify("goal");
  else for (const v of p.views()) v.updateGoal();
  if (p.isPlayMode() && p.settings.fxAnim) {
    const r = rect || cardEl?.getBoundingClientRect?.();
    if (r) {
      const pop = () => FX.float(r, t("leechClearedFloat"), "is-rescue");
      if (delayMs > 0) setTimeout(pop, delayMs);
      else pop();
    }
  }
  return true;
}
function playWalkAnswerFx(view, cardEl, st, rect, { ease, swiped, isPlay, trackPlay, stageHit, rescued, ghostCleared, isBig }) {
  const p = view.plugin, good = ease >= 3;
  let hasAnswerFloat = false;
  if (isPlay) {
    const flowRes = view.advanceFlow();
    const goalRecent = Date.now() - (view.lastGoalFxAt || 0) < GOAL_FX_SUPPRESS_MS;
    const fx = pickAnswerFx({ goalRecent, stageHit, rescued, ghostCleared, tieredUp: flowRes.tieredUp, ease });
    if (fx.sound !== "none") {
      playSoundCue(p, fx.sound, { shift: flowPitchStep(flowRes.count), tier: flowRes.tier, forcePlay: true });
    }
    if (p.settings.fxAnim) {
      const burstKind = stageHit?.major ? "milestone" : rescued || ghostCleared ? "rescue" : ease === 4 ? "easy" : ease === 3 ? "good" : ease === 2 ? "hard" : "again";
      FX.burst(rect, ease >= 2, isBig, burstKind);
      FX.cardReact(cardEl, isBig ? "big" : burstKind);
      if (stageHit?.major) {
        FX.float(rect, `${stageLabel(stageHit.from.id)} → ${stageLabel(stageHit.to.id)}`, "is-milestone");
        hasAnswerFloat = true;
      } else if (rescued) {
        FX.float(rect, t("rescuedFloat"), "is-rescue");
        hasAnswerFloat = true;
      } else if (flowRes.tieredUp) {
        FX.float(rect, t("flowUp", { n: flowRes.count }), "is-flow");
        hasAnswerFloat = true;
      } else if (ease === 4) {
        FX.float(rect, t("easyFloat"), "is-flow");
        hasAnswerFloat = true;
      }
    }
    if (stageHit?.major) flashCardSweep(cardEl);
  } else {
    if (p.settings.fxAnim) FX.burst(rect, good);
    playSoundCue(p, good ? "up" : "down", { shift: 0, pack: "classic" });
  }
  if (ghostCleared) {
    cardEl.querySelectorAll(".cw-ghost-dot").forEach((d) => d.addClass("is-lit"));
    if (isPlay && p.settings.fxAnim) {
      const popGhost = () => FX.float(rect, t("ghostClearedFloat"), "is-rescue");
      if (hasAnswerFloat) setTimeout(popGhost, 260);
      else popGhost();
      hasAnswerFloat = true;
    }
  }
  if (ease >= 3) tryResolveLeech(view, cardEl, st, rect, hasAnswerFloat ? 260 : 0);
  if (trackPlay) {
    if (p.notify) p.notify("goal");
    else for (const v of p.views()) v.updateGoal();
  }
  if (isPlay) {
    FX.pulsePill(view.goalEl?.querySelector(".cw-flow-pill"));
    const doneNow = p.tracker.goalDone(), goalNow = p.tracker.goalTarget();
    const gm = goalMilestone(doneNow, goalNow);
    if (gm && view._lastMilestoneDone !== doneNow) {
      view._lastMilestoneDone = doneNow;
      const anchor = view.goalEl?.querySelector(".cw-trail-walker, .cw-trail-lamp, .cw-goal-text");
      if (gm === "halfway" && Date.now() - (view.lastGoalFxAt || 0) >= GOAL_FX_SUPPRESS_MS) {
        playSoundCue(p, "halfway", { forcePlay: true, delayMs: 160, guard: () => !!view.contentEl?.isConnected });
      }
      if (p.settings.fxAnim && anchor?.isConnected) {
        FX.float(anchor.getBoundingClientRect(), t(gm === "lastOne" ? "lastOneFloat" : "halfwayFloat"), gm === "lastOne" ? "is-milestone" : "is-flow");
      }
    }
    if (p.settings.fxAnim && !swiped) {
      const target = view.goalEl?.querySelector(doneNow >= goalNow ? ".cw-trail-lamp" : ".cw-trail-walker") || view.goalEl?.querySelector(".cw-goal-text");
      if (target?.isConnected) {
        const color = resolveSparkColor(p.settings?.uiTheme, { ease, isBig });
        FX.sparkTo(rect, target.getBoundingClientRect(), { color, gold: isBig, onArrive: () => FX.hopWalker(view.goalEl) });
      }
    }
  }
}
function renderTrailBar(container, done, goal) {
  const g = Math.max(1, Number(goal) || 1), d = Math.max(0, Number(done) || 0), over = d > g;
  const goalPct = over ? 82 : 94, mainRatio = Math.min(1, d / g), mainPct = mainRatio * goalPct;
  const bonusRatio = over ? Math.min(1, (d - g) / Math.max(5, g)) : 0;
  const walkerPct = over ? goalPct + bonusRatio * (100 - goalPct) : mainPct;
  const wrap = container.createDiv({ cls: "cw-trail" + (d >= g ? " is-met" : "") });
  const svg = wrap.createSvg("svg", { cls: "cw-trail-svg", attr: { viewBox: "0 0 200 16", preserveAspectRatio: "none" } });
  const goalX = goalPct / 100 * 200, mainX = Math.max(4, mainPct / 100 * 200), walkX = Math.max(goalX, walkerPct / 100 * 200);
  svg.createSvg("line", { cls: "cw-trail-track", attr: { x1: 4, y1: 8, x2: goalX, y2: 8, "vector-effect": "non-scaling-stroke" } });
  if (over) {
    svg.createSvg("line", { cls: "cw-trail-bonus-track", attr: { x1: goalX, y1: 8, x2: 196, y2: 8, "vector-effect": "non-scaling-stroke" } });
    svg.createSvg("line", { cls: "cw-trail-bonus-fill", attr: { x1: goalX, y1: 8, x2: walkX, y2: 8, "vector-effect": "non-scaling-stroke" } });
  }
  if (d > 0) svg.createSvg("line", { cls: "cw-trail-fill", attr: { x1: 4, y1: 8, x2: mainX, y2: 8, "vector-effect": "non-scaling-stroke" } });
  for (const f of [0.25, 0.5, 0.75]) {
    wrap.createSpan({ cls: "cw-trail-mark" + (mainRatio >= f ? " is-passed" : "") }).setCssStyles({ left: `${(f * goalPct).toFixed(2)}%` });
  }
  const lamp = wrap.createSpan({
    cls: "cw-trail-lamp" + (d >= g ? " is-lit" : d === g - 1 ? " is-last-one" : ""),
    attr: d === g - 1 ? { "aria-label": t("goalLastOne") } : void 0
  });
  lamp.setCssStyles({ left: `${goalPct}%` });
  lamp.createSvg("svg", { attr: { viewBox: "0 0 16 16" } }).createSvg("path", { attr: { d: "M6 2h4M5 5h6l-.8 7H5.8L5 5zM4 13h8" } });
  wrap.createSpan({ cls: "cw-trail-walker" }).setCssStyles({ left: `${Math.max(2, Math.min(98, walkerPct)).toFixed(2)}%` });
}
function renderGoalExtras(view, g, row, { streakInfo, showRestPass, quests }) {
  if (showRestPass && streakInfo.passes > 0) {
    const tip = t(streakInfo.passes >= REST_PASS_MAX ? "restPassFullTip" : "restPassTip", { n: streakInfo.passes, left: streakInfo.nextPassIn });
    row.createSpan({ cls: "cw-rest-badge", text: `🛡×${streakInfo.passes}`, attr: { "aria-label": tip } });
  }
  if (!quests) return;
  const allDone = quests.total > 0 && quests.done === quests.total;
  const pill = row.createEl("button", {
    cls: "cw-quest-pill" + (allDone ? " is-done" : ""),
    text: `${allDone ? "✓ " : ""}${quests.done}/${quests.total} ${view.questsOpen ? "▴" : "▾"}`,
    attr: { "aria-label": t("questsTip") }
  });
  pill.onclick = (evt) => {
    evt.stopPropagation();
    view.questsOpen = !view.questsOpen;
    view.updateGoal();
  };
  if (!view.questsOpen) return;
  const det = g.createDiv({ cls: "cw-quest-detail" });
  det.createDiv({ cls: "cw-quest-h", text: t("questsHead") });
  const runQuestAction = (q) => {
    const p = view.plugin;
    view.questsOpen = false;
    const switchWalk = (style) => {
      p.local.walkMode = "main";
      if (style) p.local.walkStyle = style;
      p.saveLocal();
      view.render?.();
    };
    if (q.id === "rescue") switchWalk("minefield");
    else if (q.id === "reunion") switchWalk("archaeology");
    else if (q.id === "wander") switchWalk("spatial");
    else if (q.id === "warmup") switchWalk("warmup");
    else if (q.id === "prune") {
      p.local.walkMode = "inbox";
      p.saveLocal();
      view.render?.();
    } else if (q.id === "focus5") {
      if (view.activeMode === "inbox" || view.activeMode === "tutor") {
        p.local.walkMode = "main";
        p.saveLocal();
        Promise.resolve(view.render?.()).then(() => view.focus?.enter?.());
      } else {
        view.updateGoal?.();
        view.focus?.enter?.();
      }
    } else if (q.id === "deepen") {
      const liveMap = p.mapViews?.()?.[0]?.map;
      const shallow = liveMap?.cards?.find((c) => !c.draft && (c.topology?.shallowTower || 0) > 0);
      if (shallow && p.walkFromMap) {
        p.walkFromMap({ item: shallow.it, openProbe: true });
        return;
      }
      if ((p.poolService?.cache?.tutor?.length || 0) > 0) {
        p.local.walkMode = "tutor";
        p.saveLocal();
        view.render?.();
        return;
      }
      const tb = view.selected?.querySelector?.(".cw-tutor-btn");
      if (tb) {
        view.updateGoal?.();
        tb.click();
      } else switchWalk("");
    }
  };
  for (const q of quests.items) {
    const r = det.createDiv({ cls: "cw-quest-row" + (q.done ? " is-done" : " is-clickable") });
    const top = r.createDiv({ cls: "cw-quest-line" });
    top.createSpan({ text: questLabel(q) });
    top.createSpan({ cls: "cw-quest-num", text: q.done ? "✓" : `${q.progress}/${q.target} →` });
    r.createDiv({ cls: "cw-quest-bar" }).createDiv({ cls: "cw-quest-fill" }).setCssStyles({ width: `${Math.min(100, q.progress / q.target * 100)}%` });
    if (!q.done) r.onclick = (evt) => {
      evt.stopPropagation();
      runQuestAction(q);
    };
  }
  renderUpcomingHill(det, view.plugin.scheduler.upcomingDue(7));
}
function renderGhostDots(cardEl, ghost) {
  cardEl.querySelector(".cw-ghost")?.remove();
  if (!ghost) return;
  const meta = cardEl.querySelector(".cw-meta");
  if (!meta) return;
  const wrap = meta.createSpan({ cls: "cw-ghost", attr: { "aria-label": t("ghostTip", { lit: ghost.lit, total: ghost.total }) } });
  for (let i = 0; i < ghost.total; i++) wrap.createSpan({ cls: "cw-ghost-dot" + (i < ghost.lit ? " is-lit" : "") });
}
function renderUpcomingHill(container, buckets) {
  if (!Array.isArray(buckets) || !buckets.length) return;
  const total = buckets.reduce((s, b) => s + b.count, 0);
  if (!total) return;
  const max = Math.max(1, ...buckets.map((b) => b.count)), box = container.createDiv({ cls: "cw-hill" });
  box.createDiv({ cls: "cw-hill-h", text: t("hillHead", { n: total }) });
  const svg = box.createSvg("svg", { cls: "cw-hill-svg", attr: { viewBox: "0 0 210 34", preserveAspectRatio: "none" } });
  const pts = buckets.map((b, i) => ({ x: 4 + i / Math.max(1, buckets.length - 1) * 202, y: 30 - b.count / max * 23 }));
  let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const mx = ((pts[i - 1].x + pts[i].x) / 2).toFixed(1), my = ((pts[i - 1].y + pts[i].y) / 2).toFixed(1);
    lineD += ` Q ${pts[i - 1].x.toFixed(1)} ${pts[i - 1].y.toFixed(1)} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  lineD += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  svg.createSvg("path", { cls: "cw-hill-area", attr: { d: `${lineD} L ${last.x.toFixed(1)} 32 L ${pts[0].x.toFixed(1)} 32 Z` } });
  svg.createSvg("path", { cls: "cw-hill-line", attr: { d: lineD, "vector-effect": "non-scaling-stroke" } });
  const cols = box.createDiv({ cls: "cw-hill-cols" });
  buckets.forEach((b, i) => cols.createSpan({ cls: "cw-hill-col", text: i === 0 ? t("hillToday") : b.day.slice(8), attr: { "aria-label": t("dayTip", { d: b.day, n: b.count }) } }));
}
function openWalkStyleMenu(view, evt, todayBiz) {
  const p = view.plugin, cur = normalizeWalkStyle(p.local.walkStyle), menu = new import_obsidian9.Menu();
  for (const st of WALK_STYLES) {
    menu.addItem((i) => i.setTitle(walkStyleLabel(st)).setChecked(cur === st).onClick(() => {
      p.local.walkStyle = st;
      p.saveLocal();
      view.render();
    }));
  }
  menu.addSeparator();
  menu.addItem((i) => i.setTitle(t("wsWarmup5")).setIcon("flame").onClick(() => {
    view.target = p.tracker.goalDone() + 5;
    view.targetDay = todayBiz;
    view.wrappedUp = false;
    view.render();
  }));
  menu.showAtMouseEvent(evt);
}
function applyCardFrames(cardEl, st, lateTier, isPlay, leechThreshold, ghost = null) {
  if (!cardEl) return;
  cardEl.removeClass(...ALL_FRAME_CLASSES);
  cardEl.querySelector(".cw-stage-chip")?.remove();
  cardEl.querySelector(".cw-ghost")?.remove();
  if (!isPlay) return;
  const cls = cardFrameClasses({
    again: !!st.it.again,
    typeTag: st.it.typeTag,
    interval: st.card?.interval ?? null,
    lapses: st.card?.lapses ?? 0,
    lateTier: lateTier || 0,
    leechThreshold,
    veteranDays: VETERAN_MIN_DAYS
  });
  if (cls.length) cardEl.addClass(...cls);
  const meta = cardEl.querySelector(".cw-meta");
  if (meta && st.card && st.card.queue === 2 && Number(st.card.interval) >= 3) {
    meta.createSpan({ cls: "cw-stage-chip", text: stageLabel(stageOf(st.card.interval, 2).id) });
  }
  renderGhostDots(cardEl, ghost);
}
function flashCardSweep(cardEl) {
  if (reducedMotion() || !cardEl?.isConnected) return;
  cardEl.removeClass("is-sweep");
  requestAnimationFrame(() => {
    if (!cardEl.isConnected) return;
    cardEl.addClass("is-sweep");
    setTimeout(() => cardEl.removeClass("is-sweep"), 650);
  });
}
function drawCheckSvg(box) {
  const svg = box.createDiv({ cls: "cw-check" }).createSvg("svg", { attr: { viewBox: "0 0 52 52" } });
  svg.createSvg("circle", { attr: { cx: 26, cy: 26, r: 23 } });
  svg.createSvg("path", { attr: { d: "M15 27 l7 7 l15 -16" } });
}
function renderDeltaBridge(container, deltaBridge) {
  if (!deltaBridge?.onOpenInbox) return;
  const { pulseCount = 0, readyDrafts = 0, onOpenInbox } = deltaBridge;
  if (!pulseCount && !readyDrafts) return;
  const label = pulseCount > 0 ? t("finishDeltaPulse", { n: pulseCount }) : t("finishInboxBridge", { n: readyDrafts });
  const btn = container.createEl("button", { cls: "cw-delta-bridge", text: label });
  btn.onclick = () => onOpenInbox(pulseCount > 0);
}
function renderFinishCard(view, box, { done, goal, wrappedUp, isPlay, recap, dayPlay, quests, today, deltaBridge, onMore, onResumeGoal }) {
  const met = done >= goal;
  box.empty();
  box.className = "cw-finish" + (met ? " is-met" : "") + (isPlay ? " is-recap" : "");
  if (met || isPlay && wrappedUp) drawCheckSvg(box);
  const title = met ? t("finishMet", { goal }) : wrappedUp ? t("finishWrap") : t("finish");
  const hint = met ? t("finishMetHint") : wrappedUp ? t("finishWrapHint") : t("finishHint");
  box.createDiv({ cls: "cw-finish-t", text: title });
  box.createDiv({ cls: "cw-hint", text: hint });
  if (!isPlay) {
    renderDeltaBridge(box, deltaBridge);
    const btns2 = box.createDiv({ cls: "cw-finish-btns" });
    btns2.createEl("button", { text: t("more10") }).onclick = () => onMore(10);
    if (wrappedUp && !met && onResumeGoal) btns2.createEl("button", { text: t("resumeGoal") }).onclick = onResumeGoal;
    return;
  }
  const fallback = dayPlayToRecap(dayPlay);
  const hasSession = recap && (recap.answered || recap.burned || recap.helped || recap.leeches);
  const r = hasSession ? recap : fallback || recap || { answered: 0, ms: 0, rescued: 0, milestones: 0, burned: 0, helped: 0, leeches: 0, subjects: {}, oldest: null };
  const card = box.createDiv({ cls: "cw-recap" + (met ? " is-met" : "") });
  const head = card.createDiv({ cls: "cw-recap-head" });
  head.createSpan({ cls: "cw-recap-stamp", text: `${t("viewTitle")} · ${today}` });
  const steps = r.answered || done, mins = r.ms > 0 ? Math.max(1, Math.round(r.ms / 6e4)) : 0;
  const statsText = mins ? t("recapStats", { n: steps, m: mins }) : t("recapStepsOnly", { n: steps });
  head.createSpan({ cls: "cw-recap-stats", text: statsText });
  const hiTexts = [];
  if (r.rescued) hiTexts.push(t("recapRescued", { n: r.rescued }));
  if (r.milestones) hiTexts.push(t("recapMilestones", { n: r.milestones }));
  if (r.helped) hiTexts.push(t("recapHelped", { n: r.helped }));
  if (r.tutor) hiTexts.push(t("recapTutor", { n: r.tutor }));
  if (r.bridges) hiTexts.push(t("recapBridges", { n: r.bridges }));
  if (r.burned) hiTexts.push(t("recapBurned", { n: r.burned }));
  if (r.leeches) hiTexts.push(t("recapLeeches", { n: r.leeches }));
  if (quests?.done > 0) hiTexts.push(t("recapQuests", { d: quests.done, total: quests.total }));
  if (hiTexts.length) {
    const chips = card.createDiv({ cls: "cw-recap-chips" });
    hiTexts.forEach((tx, i) => chips.createSpan({ cls: "cw-recap-chip", text: tx }).setCssStyles({ animationDelay: `${120 + i * 60}ms` }));
  }
  let oldestText = "";
  if (r.oldest) {
    const prefix = r.oldest.prevIvl != null && r.oldest.prevIvl >= 14 ? t("recapOldestDays", { d: Math.round(r.oldest.prevIvl) }) : t("recapOldestLate");
    oldestText = r.oldest.title ? `${prefix} · ${r.oldest.title}` : prefix;
    card.createEl("button", { cls: "cw-recap-oldest", text: oldestText }).onclick = (evt) => {
      const f = view.app.vault.getAbstractFileByPath(r.oldest.path);
      if (f) openAt(view.app, f, r.oldest.line || 0, evt);
    };
  }
  const subjEntries = Object.entries(r.subjects || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  if (subjEntries.length >= 2) {
    const total = subjEntries.reduce((s, [, n]) => s + n, 0), hues = [228, 152, 34, 275, 195, 12];
    const bar = card.createDiv({ cls: "cw-recap-bar", attr: { "aria-label": subjEntries.map(([k, n]) => `${k} ${n}`).join(" · ") } });
    subjEntries.forEach(([name, count], i) => {
      bar.createSpan({ cls: "cw-recap-seg", attr: { "aria-label": `${name}: ${count}` } }).setCssStyles({ width: `${count / total * 100}%`, backgroundColor: `hsl(${hues[i % hues.length]}, 55%, 64%)` });
    });
  }
  renderUpcomingHill(card, view.plugin.scheduler.upcomingDue(7));
  renderDeltaBridge(card, deltaBridge);
  const btns = card.createDiv({ cls: "cw-finish-btns" });
  btns.createEl("button", { text: t("more5") }).onclick = () => onMore(5);
  btns.createEl("button", { text: t("more10") }).onclick = () => onMore(10);
  if (wrappedUp && !met && onResumeGoal) btns.createEl("button", { text: t("resumeGoal") }).onclick = onResumeGoal;
  btns.createEl("button", { text: t("recapCopy"), cls: "cw-btn-quiet" }).onclick = async () => {
    const text = formatRecapCopy({ header: `${t("viewTitle")} · ${today} (${title})`, stats: statsText, highlights: hiTexts, oldest: oldestText });
    try {
      await window.navigator?.clipboard?.writeText(text);
      new import_obsidian9.Notice(t("recapCopied"));
    } catch (e) {
      new import_obsidian9.Notice(t("tutorCopyFail", { e: e?.message || e }));
    }
  };
}

// src/ui/pool-map-selection-bar.js
var import_obsidian14 = require("obsidian");

// src/core/pool-map-selection-state.js
var MAP_MULTI_SELECT_MAX = 4;
var isFormalCard = (c) => Boolean(c && !c.draft && c.uid);
function toggleMultiSelection(list, card, { max = MAP_MULTI_SELECT_MAX, seedCard = null } = {}) {
  const cur = Array.isArray(list) ? list.filter(isFormalCard) : [];
  const cap = Math.max(2, Number(max) || MAP_MULTI_SELECT_MAX);
  if (!card) return { next: cur, changed: false, reason: "" };
  if (card.draft) return { next: cur, changed: false, reason: "draft" };
  if (!card.uid) return { next: cur, changed: false, reason: "" };
  const idx = cur.findIndex((c) => c === card || c.uid === card.uid);
  if (idx >= 0) {
    const next = cur.slice(0, idx).concat(cur.slice(idx + 1));
    return { next, changed: true, reason: "removed" };
  }
  if (!cur.length && isFormalCard(seedCard) && seedCard.uid !== card.uid) {
    return { next: [seedCard, card].slice(0, cap), changed: true, reason: "seeded" };
  }
  if (cur.length >= cap) {
    return { next: cur, changed: false, reason: "max" };
  }
  return { next: [...cur, card], changed: true, reason: "added" };
}
function removeMultiSelectionByUid(list, uid) {
  const cur = Array.isArray(list) ? list : [];
  const next = cur.filter((c) => c && c.uid !== uid);
  return { next, changed: next.length !== cur.length };
}
function swapMultiSelectionOrder(list, idxA = 0, idxB = 1) {
  if (!Array.isArray(list)) return [];
  if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= list.length || idxB >= list.length) {
    return list.slice();
  }
  const next = list.slice();
  const tmp = next[idxA];
  next[idxA] = next[idxB];
  next[idxB] = tmp;
  return next;
}
function reconcileMultiSelection(prevListOrUids, map, { metricOf = null, max = MAP_MULTI_SELECT_MAX } = {}) {
  if (!Array.isArray(prevListOrUids) || !prevListOrUids.length || !map) return [];
  const cap = Math.max(2, Number(max) || MAP_MULTI_SELECT_MAX);
  const byUid = map.byUid instanceof Map ? map.byUid : new Map((map.cards || []).map((c) => [c.uid, c]));
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of prevListOrUids) {
    const uid = typeof entry === "string" ? entry : entry?.uid;
    if (!uid || seen.has(uid)) continue;
    const resolved = byUid.get(uid);
    if (!isFormalCard(resolved)) continue;
    if (metricOf?.(resolved)?.hidden) continue;
    seen.add(uid);
    out.push(resolved);
    if (out.length >= cap) break;
  }
  return out;
}
function buildOrderedSelectionWalkIntent(cards, { label = "" } = {}) {
  const formal = (Array.isArray(cards) ? cards : []).filter(isFormalCard);
  if (!formal.length) return null;
  const uids = [];
  const seen = /* @__PURE__ */ new Set();
  for (const c of formal) {
    if (seen.has(c.uid)) continue;
    seen.add(c.uid);
    uids.push(c.uid);
  }
  if (!uids.length) return null;
  const first = formal[0].court || formal[0].district || "";
  const scopeLabel = String(label || "").trim() || (first ? `${first} (${uids.length})` : `${uids.length}`);
  return {
    scope: {
      label: scopeLabel,
      keys: new Set(uids),
      orderedKeys: uids,
      mode: "audit_all",
      bypassGoal: true,
      bypassFilters: true
    }
  };
}

// src/core/pool-skybridge-planner.js
var INVALID_LINK_RE = /[[\]|#\r\n]/;
var TRAILING_TOKEN_PATTERNS = [
  /[ \t]+\^[\w-]+$/,
  /[ \t]*<!--(?:(?!-->)[\s\S])*-->$/,
  /[ \t]*#(?:card|flashcard|reversed)(?:-reminder|-reverse|\/reverse)?(?![\w-])$/i,
  /[ \t]*#ct\/[a-z0-9-]+(?![\w-])$/i
];
function megaLinkLimitFor(map) {
  return Math.max(35, Math.round((map?.cards?.length || 0) * 0.025));
}
function linkKeyOf(raw) {
  return String(raw || "").split("/").pop().trim().toLowerCase();
}
function sanitizeBridgeLinkName(raw) {
  let s = String(raw || "").trim();
  if (s.startsWith("[[") && s.endsWith("]]")) s = s.slice(2, -2).trim();
  if (!s) return { ok: false, name: "", reason: "empty" };
  if (INVALID_LINK_RE.test(s)) return { ok: false, name: s, reason: "invalid" };
  return { ok: true, name: s, reason: "" };
}
function isMegaLink(linkName, map) {
  const limit = megaLinkLimitFor(map);
  const key = linkKeyOf(linkName);
  const count = key && map?.linkIndex instanceof Map ? map.linkIndex.get(key)?.length || 0 : 0;
  return { isMega: count > limit, count, limit };
}
function sharedBridgeLinks(cardA, cardB, map = null) {
  if (!cardA?.links?.length || !cardB?.links?.length) return [];
  const setB = new Set(cardB.links.map((k) => String(k || "").toLowerCase()));
  const linkIndex = map?.linkIndex instanceof Map ? map.linkIndex : null;
  const linkNames = map?.linkNames instanceof Map ? map.linkNames : null;
  const limit = megaLinkLimitFor(map);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const rawKey of cardA.links) {
    const k = String(rawKey || "").toLowerCase();
    if (!k || seen.has(k) || !setB.has(k)) continue;
    if (linkIndex && (linkIndex.get(k)?.length || 0) > limit) continue;
    seen.add(k);
    out.push(linkNames?.get(k) || rawKey);
  }
  return out;
}
function insertWikiLinkInCardBlock(rawText, linkName) {
  const clean = sanitizeBridgeLinkName(linkName);
  if (!clean.ok) return { text: String(rawText ?? ""), changed: false, alreadyHas: false, error: clean.reason };
  const src = String(rawText ?? "");
  const targetKey = linkKeyOf(clean.name);
  const existing = extractWikiLinks(src, { basename: true, lower: true, stripMarks: true, excludeCode: true });
  if (existing.includes(targetKey)) {
    return { text: src, changed: false, alreadyHas: true, error: "" };
  }
  const eol = detectEol(src);
  const lines = splitLines(src);
  let head = lines[0].replace(/[ \t]+$/, "");
  let suffix = "";
  let matched = true;
  while (matched) {
    matched = false;
    for (const re of TRAILING_TOKEN_PATTERNS) {
      const m = head.match(re);
      if (!m) continue;
      suffix = m[0] + suffix;
      head = head.slice(0, m.index).replace(/[ \t]+$/, "");
      matched = true;
      break;
    }
  }
  const sep = suffix && !/^\s/.test(suffix) ? " " : "";
  const prefix = head ? `${head} ` : "";
  lines[0] = `${prefix}[[${clean.name}]]${sep}${suffix}`;
  return { text: lines.join(eol), changed: true, alreadyHas: false, error: "" };
}
function cardHasLinkKey(card, key) {
  if (!card || !key) return false;
  if ((card.links || []).some((k) => linkKeyOf(k) === key)) return true;
  return extractWikiLinks(card.it?.text || "", { basename: true, lower: true, stripMarks: true, excludeCode: true }).includes(key);
}
function collectBridgeCandidates(cardA, cardB, map) {
  const linkIndex = map?.linkIndex instanceof Map ? map.linkIndex : null;
  const linkNames = map?.linkNames instanceof Map ? map.linkNames : null;
  const limit = megaLinkLimitFor(map);
  const byKey = /* @__PURE__ */ new Map();
  const addFrom = (card, source) => {
    for (const rawKey of card?.links || []) {
      const key = linkKeyOf(rawKey);
      if (!key || key.length < 2) continue;
      const count = linkIndex ? linkIndex.get(key)?.length || 0 : 0;
      if (count > limit) continue;
      const prev = byKey.get(key);
      if (prev) {
        if (prev.source !== source) prev.source = "both";
        continue;
      }
      byKey.set(key, {
        key,
        name: linkNames?.get(key) || rawKey,
        source,
        count,
        defaultDirection: source === "A" ? "intoB" : "intoA"
      });
    }
  };
  addFrom(cardA, "A");
  addFrom(cardB, "B");
  const list = [...byKey.values()].filter((c) => c.source !== "both").map((c) => ({
    ...c,
    touchesJournal: c.source === "A" ? Boolean(cardB?.journal) : Boolean(cardA?.journal)
  })).sort((x, y) => Number(x.touchesJournal) - Number(y.touchesJournal) || (x.source === "A" ? 0 : 1) - (y.source === "A" ? 0 : 1) || x.count - y.count || x.name.localeCompare(y.name));
  if (!list.length) {
    for (const [card, source] of [[cardA, "A"], [cardB, "B"]]) {
      const fallback = !card?.journal && card?.it?.file?.basename ? card.it.file.basename : "";
      const clean = sanitizeBridgeLinkName(fallback);
      if (!clean.ok) continue;
      const key = linkKeyOf(clean.name);
      if (byKey.has(key)) continue;
      const mega = isMegaLink(clean.name, map);
      if (mega.isMega) continue;
      const entry = {
        key,
        name: clean.name,
        source,
        count: mega.count,
        defaultDirection: "both",
        touchesJournal: Boolean(cardA?.journal || cardB?.journal)
      };
      byKey.set(key, entry);
      list.push(entry);
    }
  }
  return list;
}
function planSkybridgeLink(cardA, cardB, map = null, { customLink = "", direction = "auto" } = {}) {
  const sameCourt = Boolean(cardA && cardB && cardA.district === cardB.district && cardA.court === cardB.court);
  const existingShared = sharedBridgeLinks(cardA, cardB, map);
  const alreadyBridged = !sameCourt && existingShared.length > 0;
  const bothJournal = Boolean(cardA?.journal && cardB?.journal);
  const oneJournal = !bothJournal && Boolean(cardA?.journal || cardB?.journal);
  const hasDupId = Boolean(cardA?.duplicate || cardB?.duplicate);
  const megaLimit = megaLinkLimitFor(map);
  const candidates = collectBridgeCandidates(cardA, cardB, map);
  const pickDefaultCandidate = () => {
    if (!candidates.length) return null;
    if (cardA?.journal && !cardB?.journal) {
      return candidates.find((c) => c.source === "A") || candidates[0];
    }
    if (!cardA?.journal && cardB?.journal) {
      return candidates.find((c) => c.source === "B") || candidates[0];
    }
    return candidates.find((c) => c.source === "A" || c.source === "B") || candidates[0];
  };
  const rawInput = String(customLink || "").trim();
  const chosenCand = rawInput ? null : pickDefaultCandidate();
  const checked = sanitizeBridgeLinkName(rawInput || chosenCand?.name || "");
  const linkName = checked.ok ? checked.name : "";
  const linkError = checked.ok ? "" : checked.reason;
  const megaInfo = linkName ? isMegaLink(linkName, map) : { isMega: false, count: 0, limit: megaLimit };
  const targetKey = linkName ? linkKeyOf(linkName) : "";
  const aHas = Boolean(targetKey && cardHasLinkKey(cardA, targetKey));
  const bHas = Boolean(targetKey && cardHasLinkKey(cardB, targetKey));
  const allowedDirections = !targetKey ? [] : aHas && bHas ? [] : aHas ? ["intoB"] : bHas ? ["intoA"] : ["both"];
  let effectiveDirection = allowedDirections[0] || "both";
  if (direction && direction !== "auto" && allowedDirections.includes(direction)) {
    effectiveDirection = direction;
  }
  const targets = [];
  if (linkName && !linkError && allowedDirections.length) {
    if (effectiveDirection === "intoA" || effectiveDirection === "both") targets.push(cardA);
    if (effectiveDirection === "intoB" || effectiveDirection === "both") targets.push(cardB);
  }
  const edits = [];
  for (const card of targets) {
    if (!card?.it) continue;
    const patched = insertWikiLinkInCardBlock(card.it.text, linkName);
    if (!patched.changed) continue;
    edits.push({
      card,
      item: card.it,
      file: card.it.file,
      line: card.it.line,
      before: card.it.text,
      after: patched.text,
      beforeLine: splitLines(card.it.text)[0] || "",
      afterLine: splitLines(patched.text)[0] || "",
      isJournal: Boolean(card.journal),
      duplicate: Boolean(card.duplicate)
    });
  }
  const touchesJournal = edits.some((e) => e.isJournal);
  const willCreateBridge = Boolean(!sameCourt && linkName && !linkError && !megaInfo.isMega && edits.length > 0);
  return {
    linkName,
    linkError,
    isMega: megaInfo.isMega,
    megaCount: megaInfo.count,
    megaLimit,
    sameCourt,
    alreadyBridged,
    existingShared,
    bothJournal,
    oneJournal,
    touchesJournal,
    hasDupId,
    candidates,
    direction: effectiveDirection,
    allowedDirections,
    edits,
    willCreateBridge
  };
}

// src/ui/pool-map-action-popovers.js
var import_obsidian12 = require("obsidian");

// src/core/pool-contrast-draft.js
var cleanTopicToken = (raw) => String(raw || "").replace(/\[\[|\]\]/g, "").replace(/[|#\r\n]/g, " ").replace(/\s+/g, " ").trim();
function pickCardAnchorConcept(card, map = null) {
  if (!card) return "";
  const links = Array.isArray(card.links) ? card.links : [];
  const linkIndex = map?.linkIndex instanceof Map ? map.linkIndex : null;
  const linkNames = map?.linkNames instanceof Map ? map.linkNames : null;
  const limit = megaLinkLimitFor(map);
  if (links.length) {
    const nonMega = links.filter((k) => {
      if (!k || k.length < 2) return false;
      return !linkIndex || (linkIndex.get(k)?.length || 0) <= limit;
    });
    const bestKey = nonMega[0] || links[0];
    const named = cleanTopicToken(linkNames?.get(bestKey) || bestKey);
    if (named) return named;
  }
  if (!card.journal && card.it?.file?.basename) {
    const base = cleanTopicToken(card.it.file.basename);
    if (base) return base;
  }
  const court = cleanTopicToken(card.court);
  if (court) return court;
  return cardStemSummary(card, 24);
}
function cardStemSummary(card, maxLen = 88) {
  const raw = card?.it?.text || "";
  const first = splitLines(cardMd(raw))[0] || raw;
  const text = plain(first).replace(/\s+/g, " ").trim() || plain(raw).replace(/\s+/g, " ").trim();
  if (!text) return card?.court || "";
  return text.length > maxLen ? `${text.slice(0, Math.max(1, maxLen - 1))}…` : text;
}
function contrastPairKey(cardA, cardB) {
  const a = cardA?.uid || itemUid(cardA?.it) || cardStemSummary(cardA, 48);
  const b = cardB?.uid || itemUid(cardB?.it) || cardStemSummary(cardB, 48);
  const pair = [String(a || ""), String(b || "")].sort();
  return deltaKey(`contrast
${pair.join("\n")}`);
}
function buildContrastDraftBlock(cardA, cardB, { map = null, coolIso = "", langCode = "zh", reasonLabel = "" } = {}) {
  if (!cardA || !cardB) return { text: "", key: "", topicA: "", topicB: "" };
  const zh = langCode === "zh";
  const topicA = pickCardAnchorConcept(cardA, map) || (zh ? "概念A" : "Concept A");
  const topicB = pickCardAnchorConcept(cardB, map) || (zh ? "概念B" : "Concept B");
  const sameTopic = topicA.toLowerCase() === topicB.toLowerCase();
  const sumA = cardStemSummary(cardA, 88);
  const sumB = cardStemSummary(cardB, 88);
  const key = contrastPairKey(cardA, cardB);
  const src = itemSrcRef(cardA.it);
  const cw = buildCwComment({
    src,
    cool: coolIso,
    seen: 1,
    reason: reasonLabel || (zh ? "地图对比" : "Map contrast"),
    key
  });
  const head = zh ? sameTopic ? `- [[${topicA}]] 中这两条知识的核心区别与适用边界是什么？ #ct/contrast #card` : `- [[${topicA}]] 与 [[${topicB}]] 的核心区别与适用边界是什么？ #ct/contrast #card` : sameTopic ? `- What is the core distinction and boundary between these two [[${topicA}]] ideas? #ct/contrast #card` : `- What is the core distinction and decision boundary between [[${topicA}]] and [[${topicB}]]? #ct/contrast #card`;
  const lineA = zh ? `  - ${sameTopic ? "要点 1" : `[[${topicA}]]`}：${sumA}` : `  - ${sameTopic ? "Point 1" : `[[${topicA}]]`}: ${sumA}`;
  const lineB = zh ? `  - ${sameTopic ? "要点 2" : `[[${topicB}]]`}：${sumB}` : `  - ${sameTopic ? "Point 2" : `[[${topicB}]]`}: ${sumB}`;
  const lineBoundary = zh ? "  - 分界条件：（待补充：什么场景下该选前者而非后者？）" : "  - Boundary: (TODO: when should you choose the first over the second?)";
  const text = `${head}${cw ? " " + cw : ""}
${lineA}
${lineB}
${lineBoundary}`;
  return { text, key, topicA, topicB };
}
function buildContrastLlmPrompt(cardA, cardB, { map = null, coolIso = "", langCode = "zh", reasonLabel = "" } = {}) {
  const zh = langCode === "zh";
  const topicA = pickCardAnchorConcept(cardA, map);
  const topicB = pickCardAnchorConcept(cardB, map);
  const key = contrastPairKey(cardA, cardB);
  const src = itemSrcRef(cardA?.it);
  const reason = reasonLabel || (zh ? "地图对比" : "Map contrast");
  const cw = buildCwComment({ src, cool: coolIso, seen: 1, reason, key });
  const bodyA = cardMd(cardA?.it?.text || "").trim();
  const bodyB = cardMd(cardB?.it?.text || "").trim();
  const linksHint = topicA && topicB && topicA.toLowerCase() !== topicB.toLowerCase() ? `[[${topicA}]] / [[${topicB}]]` : topicA ? `[[${topicA}]]` : "";
  const system = zh ? "你是严谨的间隔重复（SRS）对比辨析制卡助手。只输出 1 张可直接写入 Obsidian 的纯 Markdown 列表卡片，不要代码块包裹；`#ct/contrast` 必须写在 `#card` 前，并在第一行末尾原样保留 `<!-- cw:... -->` 注释。" : "You are a precise SRS contrast-card writer. Output ONLY 1 plain Markdown list card for Obsidian (no code fences), keep `#ct/contrast` strictly before `#card`, and preserve the exact trailing `<!-- cw:... -->` comment on line 1.";
  const prompt = [
    zh ? "请把下面两张卡片提炼为 1 张锋利的对比辨析卡（聚焦机制差异、易混点与选型/决策分界线，最多 3 条缩进要点）：" : "Synthesize the two cards below into 1 sharp contrast flashcard (focus on mechanism difference, confusion trap, and decision boundary; at most 3 indented bullets):",
    linksHint ? zh ? `- 保留双链：${linksHint}` : `- Preserve wikilinks: ${linksHint}` : "",
    zh ? `- 第一行必须以 \`#ct/contrast #card ${cw}\` 结尾` : `- Line 1 must end with \`#ct/contrast #card ${cw}\``,
    "",
    `### 1 (${cardA?.court || ""})`,
    bodyA,
    "",
    `### 2 (${cardB?.court || ""})`,
    bodyB
  ].filter(Boolean).join("\n");
  return {
    system,
    prompt,
    cand: {
      src,
      seen: 1,
      key,
      text: `${topicA} vs ${topicB}`,
      suggestedType: "#ct/contrast"
    },
    key,
    topicA,
    topicB
  };
}

// src/host/pool-skybridge-vault-writer.js
function applyGroupToContent(data, group2) {
  const eol = detectEol(data);
  const lines = splitLines(data);
  for (const ed of group2) {
    const at = locateBlockLine(lines, ed.item.line, ed.item.text);
    if (at < 0) return { ok: false, after: data };
    lines.splice(at, splitLines(ed.item.text).length, ...splitLines(ed.after));
  }
  return { ok: true, after: lines.join(eol) };
}
async function applySkybridgeLinkEdits(plugin, edits) {
  const vault = plugin?.app?.vault;
  if (!vault?.process) return { ok: false, reason: "changed", changedCount: 0, migrated: [] };
  const valid = (Array.isArray(edits) ? edits : []).filter(
    (ed) => ed?.item?.file && typeof ed.after === "string" && ed.after !== ed.item.text
  );
  if (!valid.length) return { ok: false, reason: "changed", changedCount: 0, migrated: [] };
  const local = plugin?.scheduler?.local;
  const prepared = valid.map((ed) => ({
    ...ed,
    oldKey: local?.noteKey ? local.noteKey(ed.item) : ""
  }));
  const byFile = /* @__PURE__ */ new Map();
  for (const ed of prepared) {
    const key = ed.item.file.path;
    let list = byFile.get(key);
    if (!list) byFile.set(key, list = []);
    list.push(ed);
  }
  const appliedFiles = [];
  const appliedEdits = [];
  const rollbackFiles = async () => {
    markInternalWrite(plugin);
    for (let i = appliedFiles.length - 1; i >= 0; i--) {
      const f = appliedFiles[i];
      try {
        await restoreExact(vault, f.file, f.after, f.before);
      } catch {
      }
    }
  };
  markInternalWrite(plugin);
  for (const list of byFile.values()) {
    list.sort((a, b) => (b.item.line ?? 0) - (a.item.line ?? 0));
    const file = list[0].item.file;
    let before = "", after = "", matched = false;
    try {
      await vault.process(file, (data) => {
        before = data;
        const res = applyGroupToContent(data, list);
        if (!res.ok) return data;
        matched = true;
        after = res.after;
        return after;
      });
    } catch {
      await rollbackFiles();
      return { ok: false, reason: "changed", changedCount: 0, migrated: [] };
    }
    if (!matched) {
      await rollbackFiles();
      return { ok: false, reason: "changed", changedCount: 0, migrated: [] };
    }
    appliedFiles.push({ file, before, after });
    appliedEdits.push(...list);
  }
  const migrated = [];
  if (local?.noteKey && local?.migrateNoteKey) {
    for (const ed of appliedEdits) {
      const newKey = local.noteKey({ ...ed.item, text: ed.after });
      if (ed.oldKey && newKey && ed.oldKey !== newKey && local.migrateNoteKey(ed.oldKey, newKey)) {
        migrated.push({ oldKey: ed.oldKey, newKey });
      }
    }
  }
  invalidateVaultCaches(plugin, { pool: true });
  const undo = async () => {
    markInternalWrite(plugin);
    const restored = [];
    let allOk = true;
    for (let i = appliedFiles.length - 1; i >= 0; i--) {
      const f = appliedFiles[i];
      const ok = await restoreExact(vault, f.file, f.after, f.before);
      if (!ok) {
        allOk = false;
        break;
      }
      restored.push(f);
    }
    if (!allOk) {
      for (const f of restored) {
        try {
          await restoreExact(vault, f.file, f.before, f.after);
        } catch {
        }
      }
      return false;
    }
    for (let i = migrated.length - 1; i >= 0; i--) {
      const { oldKey, newKey } = migrated[i];
      local?.migrateNoteKey?.(newKey, oldKey);
    }
    invalidateVaultCaches(plugin, { pool: true });
    return true;
  };
  return {
    ok: true,
    changedCount: appliedEdits.length,
    fileCount: appliedFiles.length,
    migrated,
    undo
  };
}
async function synthesizeContrastWithLlm(plugin, cardA, cardB, { map = null, coolIso = "", langCode = "zh", reasonLabel = "" } = {}) {
  const built = buildContrastLlmPrompt(cardA, cardB, { map, coolIso, langCode, reasonLabel });
  const reply = await callTutorLlm(plugin.settings, built.system, [{ role: "user", content: built.prompt }]);
  let normalized = normalizeLlmDraft(reply, built.cand, {
    coolIso,
    reasonLabel: reasonLabel || (langCode === "zh" ? "地图对比" : "Map contrast")
  });
  const lines = splitLines(normalized);
  if (lines.length && !/#ct\/contrast(?![\w-])/i.test(lines[0])) {
    if (/#ct\/[a-z0-9-]+(?![\w-])/i.test(lines[0])) {
      lines[0] = lines[0].replace(/#ct\/[a-z0-9-]+(?![\w-])/i, "#ct/contrast");
    } else if (/#(?:card|flashcard|reversed)\b/i.test(lines[0])) {
      lines[0] = lines[0].replace(/(#(?:card|flashcard|reversed)(?:-\w+)?)/i, "#ct/contrast $1");
    } else if (/<!--\s*cw:/.test(lines[0])) {
      lines[0] = lines[0].replace(/(\s*<!--\s*cw:)/, " #ct/contrast$1");
    } else {
      lines[0] = `${lines[0].replace(/[ \t]+$/, "")} #ct/contrast`;
    }
    normalized = lines.join("\n");
  }
  return { text: normalized, key: built.key, topicA: built.topicA, topicB: built.topicB };
}

// src/ui/ui-shared.js
var import_obsidian11 = require("obsidian");

// src/ui/undo-stack.js
var import_obsidian10 = require("obsidian");
var UNDO_TTL_MS = 10 * 60 * 1e3;
var UNDO_STACK_MAX = 30;
var undoStack = [];
var undoListeners = /* @__PURE__ */ new Set();
var undoPruneTimer = null;
var undoTail = Promise.resolve();
var undoScopeOf = (view) => view?.activeMode === "inbox" || view?.activeMode === "tutor" ? "triage" : "walk";
var matchesUndoScope = (entry, scope) => !scope || !entry.scope || entry.scope === scope;
var notifyUndoChange = () => {
  for (const fn of Array.from(undoListeners)) {
    try {
      fn();
    } catch {
    }
  }
};
var clearUndoTimer = () => {
  if (!undoStack.length) {
    clearTimeout(undoPruneTimer);
    undoPruneTimer = null;
  }
};
function findUndoIndex(scope = null) {
  for (let i = undoStack.length - 1; i >= 0; i--) if (matchesUndoScope(undoStack[i], scope)) return i;
  return -1;
}
function pruneUndoStack(now = Date.now(), silent = false) {
  let removed = false;
  for (let i = undoStack.length - 1; i >= 0; i--) if (now - undoStack[i].at > UNDO_TTL_MS) {
    undoStack.splice(i, 1);
    removed = true;
  }
  clearUndoTimer();
  if (removed && !silent) notifyUndoChange();
}
function scheduleUndoPrune() {
  clearTimeout(undoPruneTimer);
  if (!undoStack.length) {
    undoPruneTimer = null;
    return;
  }
  undoPruneTimer = setTimeout(() => {
    undoPruneTimer = null;
    pruneUndoStack();
    if (undoStack.length) scheduleUndoPrune();
  }, UNDO_TTL_MS + 500);
}
function getUndoCount(scope = null) {
  pruneUndoStack(Date.now(), true);
  let n = 0;
  for (const entry of undoStack) if (matchesUndoScope(entry, scope)) n++;
  return n;
}
function subscribeUndo(fn) {
  if (typeof fn !== "function") return () => {
  };
  undoListeners.add(fn);
  return () => {
    undoListeners.delete(fn);
  };
}
function clearLastUndo() {
  clearTimeout(undoPruneTimer);
  undoPruneTimer = null;
  if (!undoStack.length) return;
  undoStack.length = 0;
  notifyUndoChange();
}
function triggerLastUndo(scope = null) {
  const task = undoTail.catch(() => {
  }).then(async () => {
    pruneUndoStack();
    const idx = findUndoIndex(scope);
    if (idx < 0) return false;
    const [entry] = undoStack.splice(idx, 1);
    clearUndoTimer();
    notifyUndoChange();
    return entry.run();
  });
  return undoTail = task;
}
function pushUndoEntry(undoFn, onResult, scope = "") {
  let used = false;
  const entry = {
    at: Date.now(),
    scope,
    run: async () => {
      if (used) return false;
      used = true;
      const idx = undoStack.indexOf(entry);
      if (idx >= 0) {
        undoStack.splice(idx, 1);
        clearUndoTimer();
        notifyUndoChange();
      }
      let ok;
      try {
        ok = !!await undoFn();
      } catch {
        ok = false;
      }
      onResult(ok);
      return ok;
    }
  };
  pruneUndoStack(entry.at, true);
  if (undoStack.length >= UNDO_STACK_MAX) undoStack.shift();
  undoStack.push(entry);
  scheduleUndoPrune();
  notifyUndoChange();
  return { entry, isActive: () => !used && undoStack.includes(entry) };
}
function syncUndoButtons(view) {
  if (!view) return;
  if (view.activeMode === "inbox" || view.activeMode === "tutor") {
    const n = getUndoCount("triage");
    if (view.backBtn && view.backBtn.isConnected !== false) {
      view.backBtn.disabled = !n;
      view.backBtn.setAttr?.("aria-label", t("undoTriageTip"));
    }
    if (view.triageUndoBtn?.isConnected) {
      view.triageUndoBtn.disabled = !n;
      view.triageUndoBtn.setText(n > 1 ? t("undoTriageCount", { n }) : t("undoTriageBtn"));
      view.triageUndoBtn.toggleClass("is-ready", n > 0);
    }
  } else if (view.backBtn) {
    view.backBtn.disabled = !view.history?.length;
    view.backBtn.setAttr?.("aria-label", t("backTip"));
  }
}
function registerUndoHotkey(view) {
  view.scope?.register?.(["Mod"], "z", (evt) => {
    if (evt?.shiftKey || evt?.altKey || evt?.isComposing) return;
    if (typeof evt?.target?.closest === "function" && evt.target.closest("input, textarea, select, [contenteditable='true']")) return;
    const scope = undoScopeOf(view);
    if (!getUndoCount(scope)) return;
    evt?.preventDefault?.();
    triggerLastUndo(scope);
    return false;
  });
}
function pushQuietUndo(undoFn, doneMsg = t("undone"), { scope = "" } = {}) {
  if (!undoFn) return null;
  const { entry, isActive } = pushUndoEntry(undoFn, (ok) => new import_obsidian10.Notice(ok ? doneMsg : t("cantUndo")), scope);
  return { run: () => entry.run(), isActive };
}
function undoNotice(msg, undoFn, { scope = "" } = {}) {
  if (!undoFn) {
    new import_obsidian10.Notice(msg);
    return;
  }
  const { entry } = pushUndoEntry(undoFn, (ok) => new import_obsidian10.Notice(t(ok ? "undone" : "cantUndo")), scope);
  new import_obsidian10.Notice(createFragment((f) => {
    f.appendText(msg);
    f.createEl("button", { text: t("undo") }).onclick = () => entry.run();
  }), 1e4);
}
function commitWithUndo(plugin, { field = "", delta = 1, msg, undo, mapEvent = null, onUndo = null, scope = "" }) {
  const syncGoal = () => plugin.notify ? plugin.notify("goal") : (plugin.views?.() || []).forEach((v) => v.updateGoal?.());
  if (field) {
    plugin.recordDayPlay((dp) => recordDayCount(dp, field, delta));
    syncGoal();
  }
  if (mapEvent) plugin.emitMap?.(mapEvent);
  undoNotice(msg, async () => {
    const ok = await undo();
    if (ok) {
      if (field) {
        plugin.recordDayPlay((dp) => recordDayCount(dp, field, -delta));
        syncGoal();
      }
      if (mapEvent) plugin.emitMap?.(mapEvent);
    }
    await onUndo?.(ok);
    return ok;
  }, { scope });
}

// src/ui/ui-shared.js
function exitTriageRow(view, rowEl, selector = ".cw-harvest-item, .cw-triage-card") {
  if (!rowEl?.isConnected) {
    view.render();
    return;
  }
  const seq = view.renderSeq;
  const live = [...view.contentEl.querySelectorAll(selector)].filter((el) => !el.hasClass("is-leaving"));
  const idx = live.indexOf(rowEl);
  const next = live[idx + 1] || live[idx - 1] || null;
  view._wantSelectIdx = Math.max(0, idx < live.length - 1 ? idx : idx - 1);
  if (next && view.selected === rowEl) view.select(next, true);
  collapseCard(rowEl, () => {
    rowEl.remove();
    if (!view.contentEl?.isConnected || view.renderSeq !== seq) return;
    if (!view.contentEl.querySelector(".is-leaving")) view.render();
  });
}
function restoreTriageSelection(view, scopeEl, selector) {
  const items = [...scopeEl.querySelectorAll(selector)].filter((el) => !el.hasClass("is-leaving"));
  if (!items.length || view.selected?.isConnected) return;
  const hasIdx = Number.isInteger(view._wantSelectIdx);
  const idx = hasIdx ? Math.min(Math.max(0, view._wantSelectIdx), items.length - 1) : 0;
  view._wantSelectIdx = null;
  view.select(items[idx], hasIdx && idx > 0);
}
function bindDraftKeys(ta, { onSubmit, onCancel } = {}) {
  if (!ta) return;
  ta.addEventListener("keydown", (evt) => {
    if ((evt.metaKey || evt.ctrlKey) && evt.key === "Enter" && !evt.isComposing) {
      evt.preventDefault();
      evt.stopPropagation();
      onSubmit?.();
    } else if (evt.key === "Escape" && !evt.isComposing) {
      evt.preventDefault();
      evt.stopPropagation();
      onCancel?.();
    }
  });
}
function springClick(btn) {
  if (!btn || btn.disabled) return false;
  if (!reducedMotion()) {
    btn.animate?.([
      { transform: "scale(.9)" },
      { transform: "scale(1.05)", offset: 0.62 },
      { transform: "none" }
    ], { duration: 150, easing: GLIDE_EASE });
  }
  btn.click();
  return true;
}
function handleViewKey(view, evt, ViewClass) {
  if (evt.defaultPrevented || view.app.workspace.getActiveViewOfType(ViewClass) !== view || evt.altKey || evt.isComposing) return;
  if (typeof evt.target?.closest === "function" && evt.target.closest("input, textarea, select, [contenteditable='true']")) return;
  if (!evt.shiftKey && (evt.key === "z" || evt.key === "Z")) {
    const scope = undoScopeOf(view);
    if (getUndoCount(scope)) {
      evt.preventDefault();
      triggerLastUndo(scope);
      return;
    }
  }
  if (evt.metaKey || evt.ctrlKey) return;
  if ((evt.key === "m" || evt.key === "M") && typeof view.plugin?.toggleSound === "function") {
    evt.preventDefault();
    view.plugin.toggleSound({ notice: true });
    return;
  }
  if (view.activeMode === "tutor") {
    const act = mapTutorKey(evt.key);
    if (!act) return;
    const rows = [...view.contentEl.querySelectorAll(".cw-tutor-row:not(.is-leaving)")];
    if (!rows.length) return;
    const cur = view.selected?.isConnected && view.selected.hasClass("cw-tutor-row") ? view.selected : rows[0];
    if (act.type === "nav") {
      evt.preventDefault();
      const i = rows.indexOf(cur), to = rows[Math.max(0, Math.min(rows.length - 1, (i < 0 ? 0 : i) + act.dir))];
      view.select(to, true);
      return;
    }
    const btn2 = cur.querySelector(`button[data-action="${act.type}"]`);
    if (btn2 && !btn2.disabled) {
      evt.preventDefault();
      view.select(cur, true);
      springClick(btn2);
    }
    return;
  }
  if (view.activeMode === "inbox") {
    const act = mapInboxKey(evt.key);
    if (!act) return;
    const cards = [...view.contentEl.querySelectorAll(".cw-harvest-item:not(.is-leaving), .cw-triage-card:not(.is-leaving)")];
    if (!cards.length) return;
    const cur = view.selected?.isConnected && cards.includes(view.selected) ? view.selected : cards[0];
    if (act.type === "nav") {
      evt.preventDefault();
      const i = cards.indexOf(cur), to = cards[Math.max(0, Math.min(cards.length - 1, (i < 0 ? 0 : i) + act.dir))];
      view.select(to, true);
      return;
    }
    const btn2 = act.type === "promoteNow" ? cur.querySelector('button[data-action="promoteNow"]') || cur.querySelector('button[data-action="promote"]') : cur.querySelector(`button[data-action="${act.type}"]`);
    if (btn2 && !btn2.disabled) {
      evt.preventDefault();
      view.select(cur, true);
      springClick(btn2);
    }
    return;
  }
  if (evt.key === "ArrowDown" || evt.key === "j" || evt.key === "J" || evt.key === "ArrowUp" || evt.key === "k" || evt.key === "K") {
    if (!view.contentEl.querySelector(LIVE_SEL)) return;
    evt.preventDefault();
    view.stepCard(evt.key === "ArrowDown" || evt.key === "j" || evt.key === "J" ? 1 : -1);
    return;
  }
  if ((evt.key === "f" || evt.key === "F") && view.focus && !view.focusBtn?.disabled) {
    evt.preventDefault();
    if (view.focus.focused) view.focus.exit();
    else view.focus.enter();
    return;
  }
  const c = view.selected?.isConnected && view.selected.matches(LIVE_SEL) ? view.selected : null;
  if (!c) return;
  if (c.cwState?.st?.answered && c.cwState.st.flushDone && (evt.key === " " || evt.key === "Enter")) {
    evt.preventDefault();
    c.cwState.st.flushDone();
    return;
  }
  if ((evt.key === "c" || evt.key === "C") && c.cwState?.cycleCrumb) {
    if (c.cwState.cycleCrumb()) evt.preventDefault();
    return;
  }
  if ((evt.key === "o" || evt.key === "O") && c.cwState?.st?.it?.file) {
    evt.preventDefault();
    openAt(view.app, c.cwState.st.it.file, c.cwState.st.it.line);
    return;
  }
  let btn = null;
  if (evt.key === " " || evt.key === "Enter") btn = c.querySelector(".cw-reveal") || c.querySelector(".cw-ease.is-3") || c.querySelector(".cw-audit-pass");
  else if (evt.key === "t" || evt.key === "T") btn = c.querySelector(".cw-tutor-btn");
  else if (evt.key === "s" || evt.key === "S") btn = c.querySelector(".cw-star-btn");
  else if (evt.key === "e" || evt.key === "E") btn = c.querySelector(".cw-edit-btn");
  else if (/^[1-4]$/.test(evt.key)) {
    const k = view.plugin.settings.simpleRating && evt.key === "2" ? "3" : evt.key;
    btn = c.querySelector(`.cw-ease.is-${k}`);
  }
  if (evt.key === " " || btn) evt.preventDefault();
  springClick(btn);
}
async function copyTutorPrompt(text) {
  try {
    if (!window.navigator?.clipboard?.writeText) throw new Error("clipboard unavailable");
    await window.navigator.clipboard.writeText(text);
    new import_obsidian11.Notice(t("tutorCopied"));
    return true;
  } catch (e) {
    new import_obsidian11.Notice(t("tutorCopyFail", { e: e?.message || e }));
    return false;
  }
}
async function dispatchToTutor(view, item, promptText) {
  const delegate = getTutorDelegator(view.plugin);
  if (!delegate) return copyTutorPrompt(promptText);
  try {
    await delegate({ file: item.file, line: item.line, newSession: true, promptSuffix: promptText, explicitVault: true });
    new import_obsidian11.Notice(t("tutorDispatched"));
    return true;
  } catch (e) {
    let copied = false;
    try {
      if (window.navigator?.clipboard?.writeText) {
        await window.navigator.clipboard.writeText(promptText);
        copied = true;
      }
    } catch {
    }
    new import_obsidian11.Notice(t("tutorDispatchFallback", { e: e?.message || e }));
    return copied;
  }
}
function buildCardTutorPrompt(it, reason) {
  const ctx = (it.ctx || []).map((x) => x.text).join(" › ");
  const pathLoc = itemSrcRef(it);
  return formatTutorPrompt(t("tutorPrompt"), {
    typeOrTutor: it.type || (it.kind === "card" ? t("kCard") : t("kCloze")),
    contextOrSrc: ctx ? `${pathLoc} (${ctx})` : pathLoc,
    text: cardMd(it.text),
    reason: reason || t("tutorManual")
  });
}
function renderCardMarkdown(view, parent, markdown, sourcePath, owner = view.renderOwner || view) {
  const body = parent.createDiv({ cls: "cw-text cw-md markdown-rendered" });
  bindInternalLinks(view.app, body, sourcePath);
  import_obsidian11.MarkdownRenderer.render(view.app, markdown, body, sourcePath, owner).catch((e) => {
    if (body.isConnected) body.setText(shortErr(e));
  });
  return body;
}
function bindInternalLinks(app, el, sourcePath) {
  el.addEventListener("click", (evt) => {
    const a = evt.target.closest("a.internal-link");
    if (!a) {
      if (evt.target.closest("a, img")) evt.stopPropagation();
      return;
    }
    evt.preventDefault();
    evt.stopPropagation();
    app.workspace.openLinkText(a.getAttribute("data-href") || a.getAttribute("href"), sourcePath, import_obsidian11.Keymap.isModEvent(evt));
  });
}
function formatSrcLabel(src) {
  const ref = parseSrcRef(src);
  if (!ref) return String(src || "");
  if (ref.kind === "session") {
    const shortSid = ref.sid.length > 10 ? ref.sid.slice(0, 8) : ref.sid;
    return `${ref.client} · ${shortSid}${ref.loc ? `#${ref.loc}` : ""}`;
  }
  const base = ref.path.split("/").pop().replace(/\.md$/i, "");
  if (ref.blockId) return `${base}#^${ref.blockId}`;
  if (ref.line != null) return `${base}#L${ref.line + 1}`;
  return base || ref.raw;
}
async function openMetaSrc(app, src, fallbackFile, fallbackLine = 0, evt = null) {
  const ref = parseSrcRef(src);
  if (!ref) {
    if (fallbackFile) await openAt(app, fallbackFile, fallbackLine, evt);
    return;
  }
  if (ref.kind === "session") {
    await openAgentDeckSession(app, ref.client, ref.sid);
    try {
      await window.navigator?.clipboard?.writeText(ref.raw);
    } catch {
    }
    new import_obsidian11.Notice(t("srcCopied", { s: ref.raw }));
    return;
  }
  const f = app.vault.getAbstractFileByPath(ref.path);
  if (!f) {
    new import_obsidian11.Notice(t("srcMissing", { s: ref.path }));
    return;
  }
  let line = ref.line ?? 0;
  if (ref.blockId) {
    const hit = app.metadataCache.getFileCache(f)?.blocks?.[ref.blockId]?.position?.start?.line;
    if (hit != null) line = hit;
    else new import_obsidian11.Notice(t("srcFallback"));
  }
  await openAt(app, f, line, evt);
}
function renderSrcLink(view, wrap, item) {
  const src = item.meta?.src;
  if (!src) return;
  const a = wrap.createEl("button", { cls: "cw-src-link", text: formatSrcLabel(src), attr: { "aria-label": src, title: src } });
  a.onclick = (evt) => {
    evt.stopPropagation();
    openMetaSrc(view.app, src, item.file, item.line, evt);
  };
}
function renderChipRow(parent, cls, chips, onSelect) {
  const row = parent.createDiv({ cls });
  for (const ch of chips) {
    const b = row.createEl("button", { cls: "cw-subject" + (ch.active ? " is-active" : "") + (ch.paused ? " is-paused" : "") });
    b.createSpan({ text: ch.paused ? `⏸ ${ch.label}` : ch.label });
    b.createSpan({ cls: "cw-subject-n", text: String(ch.count) });
    b.onclick = () => onSelect(ch.val);
  }
  return row;
}
function renderPacingSlot(view, sec, pool, stale) {
  const p = view.plugin, slot = sec.createDiv();
  p.scheduler.recentAddedCount(pool).then((cnt) => {
    if (stale() || !slot.isConnected || cnt == null) return;
    const goal = p.tracker.goalTarget();
    if (cnt / 14 * 8 > goal) slot.createDiv({ cls: "cw-pacing-hint", text: t("pacingHint", { c: cnt, g: goal }) });
  });
}
function renderSubjectChips(view, sec, { subs, mode, paused, pool, since, canDraw }) {
  const p = view.plugin, inRange = allCards(pool).filter((it) => !it.lang && it.at >= since && canDraw(it));
  const count = {};
  let activeTotal = 0;
  for (const it of inRange) {
    const k = p.subjects.of(it);
    count[k] = (count[k] || 0) + 1;
    if (!paused.has(k)) activeTotal++;
  }
  const chips = [{ val: "main", label: t("all"), count: activeTotal, active: mode === "main", paused: false }];
  for (const name of [...subs.map((x) => x.name), t("other")]) {
    const m = "s:" + name, k = count[name] || 0;
    if (k || m === mode) chips.push({ val: m, label: name, count: k, active: m === mode, paused: paused.has(name) });
  }
  renderChipRow(sec, "cw-subjects", chips, (m) => {
    view._mapScope = null;
    p.local.walkMode = m;
    p.saveLocal();
    view.render();
  });
}
function renderTypeChips(view, sec, { typeRules, typeFilter, pool, since, subj, canDraw }) {
  if (!typeRules.length) return;
  const p = view.plugin, list = allCards(pool).filter((it) => !it.lang && it.at >= since && (!subj || p.subjects.of(it) === subj) && canDraw(it));
  const counts = {};
  for (const it of list) if (it.type) counts[it.type] = (counts[it.type] || 0) + 1;
  const chips = [{ val: "", label: t("all"), count: list.length, active: typeFilter === "", paused: false }];
  for (const r of typeRules) {
    const k = counts[r.name] || 0;
    if (k || typeFilter === r.name) chips.push({ val: r.name, label: r.name, count: k, active: typeFilter === r.name, paused: false });
  }
  if (chips.length <= 1) return;
  renderChipRow(sec, "cw-subjects cw-types", chips, (val) => {
    p.local.walkType = val;
    p.saveLocal();
    view.render();
  });
}
function renderWalkEmptyState(view, container, { held = false, lang: lang2 = false, typeFilter = "", subj = "", days = 0 } = {}) {
  const p = view.plugin;
  const box = container.createDiv({ cls: "cw-card cw-empty-state" });
  const msg = held ? t("emptyDue") : lang2 ? t("emptyLang") : typeFilter ? t("emptyType") : subj ? t("emptySubj", { s: subj }) : days ? t("emptyRange", { n: days }) : t("emptyAll");
  box.createDiv({ cls: "cw-text", text: msg });
  if (!held && !lang2 && !typeFilter && !subj && !days) {
    box.createDiv({ cls: "cw-hint", text: t("emptyAllGuide") });
    renderZeroCardActions(view, box);
  }
  const acts = box.createDiv({ cls: "cw-actions" });
  const addAct = (label, fn, cta = false) => {
    const b = acts.createEl("button", { text: label, cls: cta ? "mod-cta" : "" });
    b.onclick = fn;
  };
  if (view._mapScope) addAct(t("mapScopeClear"), () => {
    view._mapScope = null;
    view.render();
  }, true);
  if (days > 0) addAct(t("emptyShowAllRange"), () => {
    p.local.walkRange = "all";
    p.saveLocal();
    view.render();
  }, !view._mapScope);
  if (typeFilter) addAct(t("emptyClearType"), () => {
    p.local.walkType = "";
    p.saveLocal();
    view.render();
  });
  if (subj) addAct(t("emptyShowAllSubj"), () => {
    p.local.walkMode = "main";
    p.saveLocal();
    view.render();
  });
  if (!acts.children.length) acts.remove();
  return box;
}

// src/ui/pool-map-action-popovers.js
function closeExistingPop(scene) {
  const old = scene?.querySelector?.(".cw-map-slot-pop");
  if (!old) return;
  old._cwOnClose?.();
  old.remove();
}
function launchContrastTutor(view, cards) {
  const list = (Array.isArray(cards) ? cards : []).filter((c) => c && !c.draft && c.it);
  if (list.length < 2) return false;
  const intent = buildOrderedSelectionWalkIntent(list, {
    label: t("mapSelectWalkLabel", { first: list[0].court || list[0].district || t("mapTitle"), n: list.length })
  });
  if (!intent) return false;
  view.plugin?.walkFromMap?.({
    ...intent,
    item: list[0].it,
    redTeamItems: list.map((c) => c.it),
    redTeamMode: "transfer"
  });
  return true;
}
function recordLocalVerifiedBridge(view, cardA, cardB, closePop) {
  const p = view.plugin;
  const local = p?.scheduler?.local;
  if (!p?.scheduler?.isLocal?.() || !local?.recordVerifiedBridges) return false;
  const kA = cardA.noteKey || local.noteKey?.(cardA.it);
  const kB = cardB.noteKey || local.noteKey?.(cardB.it);
  const bid = canonicalBridgeId(kA, kB);
  if (!bid) return false;
  const res = local.recordVerifiedBridges([bid]);
  playSoundCue(p, "stamp");
  commitWithUndo(p, {
    field: "tutorActed",
    msg: t("redTeamBridgeSaved"),
    undo: res.undo,
    mapEvent: { type: "bridgesUpdated", cards: [cardA.it, cardB.it] },
    onUndo: (ok) => {
      if (!ok) return;
      const cv = view.canvas;
      if (cv) {
        cv.verifiedBridges = new Set(local.state?.bridges || []);
        cv.invalidate?.();
      }
      p.notify?.("goal");
    }
  });
  closePop?.();
  return true;
}
function openContrastDraftPopover(view, scene, cardA, cardB) {
  if (!scene || !cardA || !cardB) return null;
  closeExistingPop(scene);
  const p = view.plugin;
  const todayIso = p.tracker?.businessDay?.() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const built = buildContrastDraftBlock(cardA, cardB, {
    map: view.map,
    coolIso: todayIso,
    langCode: lang()
  });
  let draftKey = built.key;
  const pop = scene.createDiv("cw-map-slot-pop cw-map-select-pop");
  const close = () => {
    pop._cwOnClose?.();
    pop.remove();
  };
  const head = pop.createDiv("cw-map-bar");
  head.createEl("strong", { text: t("mapContrastTitle") });
  const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
  (0, import_obsidian12.setIcon)(closeBtn, "x");
  closeBtn.onclick = close;
  pop.createDiv({ cls: "cw-hint", text: t("mapContrastSub") });
  const hasInbox = !!getInboxDir(p);
  if (!hasInbox) {
    const warn = pop.createDiv({ cls: "cw-map-callout" });
    warn.createSpan({ text: t("mapContrastNoInbox") });
    const setupBtn = warn.createEl("button", { text: t("inboxSetupBtn") });
    setupBtn.onclick = async () => {
      setupBtn.disabled = true;
      try {
        await p.ensureInboxReady?.();
        if (scene.isConnected) openContrastDraftPopover(view, scene, cardA, cardB);
      } finally {
        if (setupBtn.isConnected) setupBtn.disabled = false;
      }
    };
  }
  const ta = pop.createEl("textarea", {
    cls: "cw-map-draft-ta",
    attr: { rows: "5", "aria-label": t("mapContrastTitle") }
  });
  const scrollDraftTop = () => {
    ta.setSelectionRange?.(0, 0);
    ta.scrollTop = 0;
  };
  ta.value = built.text;
  scrollDraftTop();
  const acts = pop.createDiv("cw-actions cw-map-actions");
  const saveDraft = async () => {
    if (!getInboxDir(p)) {
      await copyTutorPrompt(ta.value);
      close();
      return;
    }
    saveBtn.disabled = true;
    try {
      const res = await saveInboxDraft(p, ta.value, { dateIso: todayIso, key: draftKey });
      if (!res.ok) {
        new import_obsidian12.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      playSoundCue(p, "stamp");
      const refreshInbox = async (ok) => {
        if (!ok) return;
        p.notify?.("inbox", { pool: false, onlyInbox: true, mapEvent: null, renderViews: true });
        if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true });
      };
      commitWithUndo(p, {
        field: "inboxActed",
        msg: t("harvestSaved", { p: res.path }),
        undo: res.undo,
        onUndo: refreshInbox
      });
      close();
      await refreshInbox(true);
    } finally {
      if (saveBtn.isConnected) saveBtn.disabled = false;
    }
  };
  const saveBtn = acts.createEl("button", {
    cls: hasInbox ? "mod-cta" : "",
    text: t(hasInbox ? "mapContrastSaveBtn" : "mapContrastCopyBtn")
  });
  saveBtn.onclick = saveDraft;
  if (hasTutorCredentials(p.settings)) {
    const aiBtn = acts.createEl("button", { text: t("mapContrastAiBtn") });
    aiBtn.onclick = async () => {
      aiBtn.disabled = true;
      aiBtn.setText(t("harvestAiBusy"));
      try {
        const res = await synthesizeContrastWithLlm(p, cardA, cardB, {
          map: view.map,
          coolIso: todayIso,
          langCode: lang()
        });
        if (ta.isConnected && res?.text) {
          ta.value = res.text;
          scrollDraftTop();
          draftKey = res.key || draftKey;
        }
      } catch (e) {
        new import_obsidian12.Notice(t("mapFail", { e: shortErr(e) }));
      } finally {
        if (aiBtn.isConnected) {
          aiBtn.disabled = false;
          aiBtn.setText(t("mapContrastAiBtn"));
        }
      }
    };
  }
  const tutorBtn = acts.createEl("button", { text: t("mapSelectTutorBtn") });
  tutorBtn.onclick = () => {
    close();
    launchContrastTutor(view, [cardA, cardB]);
  };
  bindDraftKeys(ta, { onSubmit: saveDraft, onCancel: close });
  ta.focus?.({ preventScroll: true });
  scrollDraftTop();
  return pop;
}
function openSkybridgePopover(view, scene, cardA, cardB, { onOpenContrast } = {}) {
  if (!scene || !cardA || !cardB) return null;
  closeExistingPop(scene);
  const p = view.plugin;
  const cv = view.canvas;
  if (cv) {
    cv.bridgePreviewHover = true;
    cv.invalidate?.();
  }
  const pop = scene.createDiv("cw-map-slot-pop cw-map-select-pop");
  pop._cwOnClose = () => {
    if (view.canvas) {
      view.canvas.bridgePreviewHover = false;
      view.canvas.invalidate?.();
    }
  };
  const close = () => {
    pop._cwOnClose?.();
    pop.remove();
  };
  const head = pop.createDiv("cw-map-bar");
  head.createEl("strong", { text: t("mapBridgeTitle") });
  const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
  (0, import_obsidian12.setIcon)(closeBtn, "x");
  closeBtn.onclick = close;
  const initPlan = planSkybridgeLink(cardA, cardB, view.map);
  let customLink = initPlan.linkName || "";
  let journalConfirmed = false;
  const inputWrap = pop.createDiv("cw-map-bridge-input-wrap");
  inputWrap.createEl("label", { cls: "cw-hint", text: t("mapBridgeInputLabel") });
  const input = inputWrap.createEl("input", {
    type: "text",
    cls: "cw-map-bridge-input",
    attr: { placeholder: t("mapBridgeInputPh"), "aria-label": t("mapBridgeInputLabel") }
  });
  input.value = customLink;
  const candsWrap = pop.createDiv("cw-map-bridge-cands");
  const body = pop.createDiv("cw-map-bridge-body");
  const renderCands = (plan) => {
    candsWrap.empty();
    if (!plan.candidates.length) {
      candsWrap.hidden = true;
      return;
    }
    candsWrap.hidden = false;
    for (const cand of plan.candidates.slice(0, 6)) {
      const active = cand.name.toLowerCase() === (customLink || "").trim().toLowerCase();
      const label = cand.touchesJournal ? `[[${cand.name}]] · ${t("mapBridgeJournalTag")}` : `[[${cand.name}]]`;
      const chip = candsWrap.createEl("button", {
        cls: "cw-map-btn cw-map-bridge-cand" + (active ? " is-active" : ""),
        text: label,
        attr: { "aria-pressed": String(active) }
      });
      chip.onclick = () => {
        customLink = cand.name;
        input.value = cand.name;
        journalConfirmed = false;
        renderBody();
      };
    }
  };
  const renderBody = () => {
    const plan = planSkybridgeLink(cardA, cardB, view.map, { customLink });
    renderCands(plan);
    body.empty();
    if (plan.alreadyBridged) {
      const box = body.createDiv("cw-map-callout");
      box.createSpan({ text: t("mapBridgeAlready", { links: plan.existingShared.map((x) => `[[${x}]]`).join(" · ") }) });
      if (p.scheduler?.isLocal?.()) {
        const vBtn = box.createEl("button", { text: t("mapBridgeMarkVerified") });
        vBtn.onclick = () => recordLocalVerifiedBridge(view, cardA, cardB, close);
      }
    }
    if (plan.sameCourt) {
      const box = body.createDiv("cw-map-callout cw-map-callout-warn");
      box.createSpan({ text: t("mapBridgeSameCourt") });
      if (onOpenContrast) {
        const cBtn = box.createEl("button", { text: t("mapBridgeTryContrast") });
        cBtn.onclick = () => {
          close();
          onOpenContrast();
        };
      }
    }
    if (plan.oneJournal && !plan.touchesJournal && plan.edits.length > 0) {
      body.createDiv({ cls: "cw-hint", text: t("mapBridgeJournalLock") });
    }
    if (plan.linkError === "invalid") {
      body.createDiv({ cls: "cw-map-callout cw-map-callout-warn", text: t("mapBridgeInvalidLink") });
    } else if (plan.isMega) {
      body.createDiv({
        cls: "cw-map-callout cw-map-callout-warn",
        text: t("mapBridgeMegaWarn", { link: plan.linkName, n: plan.megaCount, max: plan.megaLimit })
      });
    }
    if (plan.bothJournal || plan.touchesJournal) {
      const warn = body.createDiv("cw-map-callout cw-map-callout-warn");
      warn.createSpan({ text: t(plan.bothJournal ? "mapBridgeBothJournalWarn" : "mapBridgeOneJournalWarn") });
      const altRow = warn.createDiv("cw-actions cw-map-actions");
      if (onOpenContrast) {
        const altContrast = altRow.createEl("button", { text: t("mapBridgeAltContrast") });
        altContrast.onclick = () => {
          close();
          onOpenContrast();
        };
      }
      if (p.scheduler?.isLocal?.()) {
        const altVerify = altRow.createEl("button", { text: t("mapBridgeAltVerify") });
        altVerify.onclick = () => recordLocalVerifiedBridge(view, cardA, cardB, close);
      }
      const chkLbl = warn.createEl("label", { cls: "cw-map-bridge-confirm" });
      const chk = chkLbl.createEl("input", { type: "checkbox" });
      chk.checked = journalConfirmed;
      chk.onchange = () => {
        journalConfirmed = !!chk.checked;
        applyBtn.disabled = !canApply();
      };
      chkLbl.createSpan({ text: t("mapBridgeJournalConfirm") });
    }
    if (plan.hasDupId) {
      body.createDiv({ cls: "cw-hint cw-map-bridge-dup", text: t("mapBridgeDupWarn") });
    }
    if (plan.edits.length) {
      body.createDiv({ cls: "cw-hint", text: t("mapBridgePreviewHead", { n: plan.edits.length }) });
      const listEl = body.createDiv("cw-map-bridge-diffs");
      for (const ed of plan.edits) {
        const box = listEl.createDiv("cw-map-bridge-diff");
        const meta = box.createDiv("cw-map-bridge-diff-path");
        meta.createSpan({ text: itemSrcRef(ed.item) });
        if (ed.isJournal) meta.createSpan({ cls: "cw-map-bridge-jtag", text: t("mapBridgeJournalTag") });
        box.createDiv({ cls: "cw-map-diff-before", text: `- ${ed.beforeLine}` });
        box.createDiv({ cls: "cw-map-diff-after", text: `+ ${ed.afterLine}` });
      }
    }
    const canApply = () => Boolean(
      plan.edits.length > 0 && !plan.linkError && !plan.isMega && !plan.sameCourt && (!plan.touchesJournal || journalConfirmed)
    );
    const acts = body.createDiv("cw-actions cw-map-actions");
    const applyBtn = acts.createEl("button", { cls: "mod-cta", text: t("mapBridgeApplyBtn") });
    applyBtn.disabled = !canApply();
    applyBtn.onclick = async () => {
      if (!canApply()) return;
      applyBtn.disabled = true;
      try {
        const res = await applySkybridgeLinkEdits(p, plan.edits);
        if (!res.ok) {
          new import_obsidian12.Notice(t(res.reason || "changed"));
          return;
        }
        playSoundCue(p, "stamp");
        const keepUids = [cardA.uid, cardB.uid];
        const appliedLink = plan.linkName;
        close();
        commitWithUndo(p, {
          msg: t("mapBridgeApplied", { link: appliedLink, n: res.changedCount }),
          undo: res.undo,
          onUndo: async (ok) => {
            if (!ok) return;
            p.notify?.("pool", { renderViews: true });
            if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
          }
        });
        p.notify?.("pool", { renderViews: true });
        if (view.contentEl?.isConnected) {
          await view.loadMap(false, { keepCamera: true });
          const nextCv = view.canvas;
          const nA = view.byUid?.get(keepUids[0]);
          const nB = view.byUid?.get(keepUids[1]);
          if (nextCv && p.settings?.fxAnim && !reducedMotion()) {
            if (nA) nextCv.addPulse({ card: nA, kind: "bridge", label: `[[${appliedLink}]]` });
            if (nB) nextCv.addPulse({ card: nB, kind: "bridge" });
          }
        }
      } finally {
        if (applyBtn.isConnected) applyBtn.disabled = !canApply();
      }
    };
    acts.createEl("button", { text: t("cancel") }).onclick = close;
  };
  input.oninput = () => {
    customLink = input.value;
    journalConfirmed = false;
    renderBody();
  };
  input.addEventListener("keydown", (evt) => {
    if (evt.key === "Escape" && !evt.isComposing) {
      evt.preventDefault();
      evt.stopPropagation();
      close();
    }
  });
  renderBody();
  return pop;
}

// src/ui/pool-map-time-ui.js
var import_obsidian13 = require("obsidian");

// src/core/pool-map-time.js
var TIME_ANCHORS = Object.freeze([-90, -60, -30, -14, -7, 0, 7, 14, 30]);
var REPLAY_LEARN_STEPS = [6e4, 6e5];
var REPLAY_RELEARN_STEPS = [6e5];
var replayDayDiff = (fromMs, toMs) => Math.max(0, Math.floor((toMs - fromMs) / DAY_MS));
var CARD_TIME_META = /* @__PURE__ */ new WeakMap();
function cardTimeMeta(c) {
  let m = CARD_TIME_META.get(c);
  if (m) return m;
  const metaKey = parseCwMeta(c.it?.text || "").key || "";
  let minAdded = "";
  for (const r of c.records || []) {
    if (r?.added && (!minAdded || r.added < minAdded)) minAdded = r.added;
  }
  m = { metaKey, minAdded };
  CARD_TIME_META.set(c, m);
  return m;
}
function buildRevlogIndex(revlog) {
  const out = /* @__PURE__ */ new Map();
  if (!Array.isArray(revlog)) return out;
  for (const row of revlog) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const cid = String(row[1] || "");
    if (!cid) continue;
    let list = out.get(cid);
    if (!list) out.set(cid, list = []);
    list.push(row);
  }
  for (const list of out.values()) list.sort((a, b) => a[0] - b[0]);
  return out;
}
function replayCardAt(rows, targetMs, weights = FSRS6_DEFAULTS) {
  if (!Array.isArray(rows) || !rows.length) return null;
  let cur = null;
  const w = Array.isArray(weights) && weights.length === 21 ? weights : FSRS6_DEFAULTS;
  for (const row of rows) {
    const ts = Number(row[0]);
    if (!Number.isFinite(ts) || ts > targetMs) break;
    if (!cur) cur = createNewCard(ts, "");
    const ease = clamp(Number(row[2]) || 3, 1, 4);
    cur = reviewCard(cur, ease, ts, {
      w,
      retention: 0.9,
      maxInterval: 36500,
      learnSteps: REPLAY_LEARN_STEPS,
      relearnSteps: REPLAY_RELEARN_STEPS,
      nextDayDueMs: (days) => ts + days * DAY_MS,
      dayDiff: replayDayDiff,
      fuzzRand: null
    }).card;
  }
  return cur;
}
function buildHelpedFilter(entries, targetIso) {
  const byKey = /* @__PURE__ */ new Map(), bySrc = /* @__PURE__ */ new Map();
  for (let i = 0; i < (entries || []).length; i++) {
    const e = entries[i];
    if (!e || targetIso && e.date && e.date > targetIso) continue;
    if (e.key) {
      let s = byKey.get(e.key);
      if (!s) byKey.set(e.key, s = /* @__PURE__ */ new Set());
      s.add(i);
    }
    if (e.src) {
      let s = bySrc.get(e.src);
      if (!s) bySrc.set(e.src, s = /* @__PURE__ */ new Set());
      s.add(i);
    }
  }
  return (c) => {
    if (!byKey.size && !bySrc.size) return 0;
    const metaKey = cardTimeMeta(c).metaKey;
    const src = itemSrcRef(c.it);
    const kh = metaKey ? byKey.get(metaKey) : null;
    const sh = src ? bySrc.get(src) : null;
    if (!kh && !sh) return 0;
    if (!kh) return sh.size;
    if (!sh) return kh.size;
    const union = new Set(kh);
    for (const idx of sh) union.add(idx);
    return union.size;
  };
}
function futureCardMetric(c, simNow) {
  let rec = null;
  if (c.records?.length) {
    rec = aggregateSubRecords(c.records, simNow, c.weights);
  } else if (c.record?.s > 0) {
    const r = c.record;
    const recall2 = r.last && r.due <= simNow && r.s > 0 ? forgettingCurve((simNow - r.last) / DAY_MS, r.s, c.weights) : 1;
    rec = { ...r, recall: recall2 };
  }
  const height = c.height;
  const recall = rec ? rec.recall : 1;
  const solid = recall < 0.9 ? height * recall : height;
  return {
    ...c,
    record: rec || c.record,
    recall,
    solid,
    hidden: false,
    approximate: false
  };
}
function cardExistedAt(c, targetMs, targetIso) {
  if (c.bornDay && targetIso) return c.bornDay <= targetIso;
  const minAdded = cardTimeMeta(c).minAdded;
  if (minAdded && targetIso) return minAdded <= targetIso;
  if (c.it?.at > 0) return c.it.at <= targetMs;
  return true;
}
function projectMapAtOffset(map, offsetDays, {
  nowMs: nowMs2 = Date.now(),
  todayIso = "",
  revlogIndex = null,
  helpedEntries = [],
  isLocal = true
} = {}) {
  const off = Math.round(Number(offsetDays) || 0);
  if (!off || !map?.cards) return null;
  const cards = /* @__PURE__ */ new Map();
  const targetMs = nowMs2 + off * DAY_MS;
  const targetIso = todayIso ? shiftIsoDay(todayIso, off) : "";
  if (off > 0) {
    const weatheringUids = [];
    let visibleCount2 = 0, activeCount2 = 0, helpedCount2 = 0;
    for (const c of map.cards) {
      if (c.draft) continue;
      const m = futureCardMetric(c, targetMs);
      cards.set(c.uid, m);
      visibleCount2++;
      if (m.height > PILLAR_BASE_HEIGHT) activeCount2++;
      if (m.helped > 0) helpedCount2 += m.helped;
      if (m.height > PILLAR_BASE_HEIGHT && m.recall < 0.85) weatheringUids.push(c.uid);
    }
    return {
      offsetDays: off,
      targetIso,
      cards,
      courtAlpha: null,
      weatheringUids,
      approximateCount: 0,
      summary: { visibleCount: visibleCount2, activeCount: activeCount2, weatheringCount: weatheringUids.length, helpedCount: helpedCount2 }
    };
  }
  if (!isLocal) return null;
  const countHelpedAt = buildHelpedFilter(helpedEntries, targetIso);
  const courtAlpha = /* @__PURE__ */ new Map();
  let approximateCount = 0, visibleCount = 0, activeCount = 0, weatheringCount = 0, helpedCount = 0;
  for (const c of map.cards) {
    if (c.draft) continue;
    const subIds = c.subCardIds || (c.noteKey ? [`${c.noteKey}:0`] : []);
    const histRecs = [];
    for (const cid of subIds) {
      const rows = revlogIndex?.get(cid);
      if (!rows?.length) continue;
      const h = replayCardAt(rows, targetMs, c.weights);
      if (h) histRecs.push(h);
    }
    const existed = cardExistedAt(c, targetMs, targetIso);
    const helped = existed ? countHelpedAt(c) : 0;
    if (helped > 0 && c.courtObj) {
      courtAlpha.set(c.courtObj, (courtAlpha.get(c.courtObj) || 0) + helped);
    }
    if (histRecs.length) {
      const rec = aggregateSubRecords(histRecs, targetMs, c.weights);
      const height = pillarHeight(rec);
      const burned = Boolean(rec?.q === -1 && (rec.ivl >= BURN_MIN_DAYS || rec.s >= BURN_MIN_DAYS));
      const shortTerm = height > PILLAR_BASE_HEIGHT && !burned && ((rec?.s || 0) < 7 || (rec?.reps || 0) <= 2);
      const stage = burned ? 4 : rec?.reps > 0 && rec.s > 0 ? stageOf(rec.ivl || rec.s, rec.q ?? 2).id : 0;
      const recall = rec ? rec.recall : 1;
      const solid = recall < 0.9 ? height * recall : height;
      const braced = rec?.lapses >= 1 || rec?.d >= 7.1;
      visibleCount++;
      if (height > PILLAR_BASE_HEIGHT) {
        activeCount++;
        if (recall < 0.85) weatheringCount++;
      }
      helpedCount += helped;
      cards.set(c.uid, { ...c, record: rec, height, burned, shortTerm, stage, recall, solid, braced, helped, hidden: false, approximate: false });
      continue;
    }
    if (!existed) {
      cards.set(c.uid, { ...c, height: PILLAR_BASE_HEIGHT, solid: PILLAR_BASE_HEIGHT, recall: 1, burned: false, shortTerm: false, stage: 0, braced: false, helped: 0, hidden: true, approximate: false });
      continue;
    }
    let totalLogs = 0;
    for (const cid of subIds) {
      const rows = revlogIndex?.get(cid);
      if (!rows?.length) continue;
      for (const r of rows) if (Number(r?.[0]) <= nowMs2) totalLogs++;
    }
    const totalReps = (c.records || []).reduce((sum, r) => sum + (Number(r?.reps) || 0), 0);
    const missingHistory = totalReps > 0 && totalLogs < totalReps;
    if (missingHistory) approximateCount++;
    visibleCount++;
    helpedCount += helped;
    cards.set(c.uid, {
      ...c,
      record: null,
      height: PILLAR_BASE_HEIGHT,
      solid: PILLAR_BASE_HEIGHT,
      recall: 1,
      burned: false,
      shortTerm: false,
      stage: 0,
      braced: false,
      helped,
      hidden: false,
      approximate: missingHistory
    });
  }
  return {
    offsetDays: off,
    targetIso,
    cards,
    courtAlpha,
    weatheringUids: [],
    approximateCount,
    summary: { visibleCount, activeCount, weatheringCount, helpedCount }
  };
}

// src/ui/pool-map-time-ui.js
var COMPACT_ANCHORS = /* @__PURE__ */ new Set([-90, -30, -7, 0, 7, 30]);
var CREATED_FILTER_IDS = ["mapCreatedToday", "mapCreatedWeek"];
function buildMapCreatedTests(todayBiz) {
  const todayRange = createdWindowRange("today", todayBiz);
  const weekRange = createdWindowRange("week", todayBiz);
  return {
    mapCreatedToday: (c) => !c.draft && matchCreatedWindow(c.bornDay, todayRange),
    mapCreatedWeek: (c) => !c.draft && matchCreatedWindow(c.bornDay, weekRange)
  };
}
function buildMapFilterTests(view) {
  return {
    ...Object.fromEntries(Object.keys(categories).map((id) => [id, (c) => c.category === id])),
    "mapShallowTower": (c) => !c.draft && (c.topology?.shallowTower || 0) > 0,
    "mapDeepSeed": (c) => !c.draft && !!c.topology?.deepSeed,
    "mapHub": (c) => !c.draft && !!c.topology?.isHub,
    "mapCrystallize": (c) => !c.draft && !!c.courtObj?.crystallizeSuggest,
    mapMissing: (c) => !c.draft && !c.links.length,
    mapUnsorted: (c) => !c.draft && c.links.length && !c.subject,
    "mapDuplicates": (c) => !c.draft && !!c.duplicate,
    "mapDue": (c) => !c.draft && view.notes?.open.has(c.schedKey || view.plugin.scheduler.noteKey(c.it))
  };
}
function buildMapWalkIntent(view) {
  if (!view.matches?.length) return null;
  const formal = view.matches.filter((c) => !c.draft);
  if (!formal.length && view.matches[0]?.draft) {
    return { inboxDraft: view.matches[0].draft };
  }
  const createdVal = view.createdFilter || "";
  const typeVal = view.type?.value || "";
  const areaVal = view.area?.value || "";
  const query = view.search?.value?.trim() || "";
  const parts = [
    areaVal === "__subjects__" ? t("mapCurated") : areaVal,
    createdVal ? t(createdVal) : "",
    typeVal ? t(categories[typeVal] || typeVal) : "",
    view.legendFilter?.label,
    query
  ].filter(Boolean);
  if (createdVal === "mapCreatedToday" || createdVal === "mapCreatedWeek") {
    if (!areaVal && !typeVal && !query && !view.legendFilter) {
      return { preset: createdVal === "mapCreatedToday" ? "today" : "week" };
    }
    return {
      scope: {
        label: parts.join(" · ") || t(createdVal),
        keys: new Set(formal.map((c) => c.uid)),
        mode: "audit_all",
        bypassGoal: true,
        bypassFilters: true
      }
    };
  }
  return { scope: { label: parts.join(" · ") || t("mapTitle"), keys: new Set(formal.map((c) => c.uid)) } };
}
function attachMapCreatedFilters(view, bar) {
  const wrap = bar.createSpan({ cls: "cw-map-created-pills" });
  const btns = CREATED_FILTER_IDS.map((id) => {
    const b = wrap.createEl("button", {
      cls: "cw-map-btn cw-map-created-btn",
      text: t(id),
      attr: { "aria-pressed": "false" }
    });
    b.onclick = () => {
      view.createdFilter = view.createdFilter === id ? "" : id;
      view.apply();
    };
    return [id, b];
  });
  const lastCounts = {};
  const sync = (counts = null) => {
    const cur = view.createdFilter || "";
    for (const [id, b] of btns) {
      if (counts && typeof counts[id] === "number") lastCounts[id] = counts[id];
      const n = lastCounts[id];
      b.setText(typeof n === "number" ? `${t(id)} · ${n}` : t(id));
      b.setAttribute("aria-pressed", String(cur === id));
    }
  };
  return { sync };
}
function closeMapPopovers(scene) {
  const pop = scene?.querySelector?.(".cw-map-slot-pop");
  if (!pop) return false;
  pop._cwOnClose?.();
  pop.remove();
  return true;
}
function attachMapTimeControls(view, scene, tools) {
  const p = view.plugin, cv = view.canvas;
  const isLocal = p.scheduler.isLocal();
  const minDays = isLocal ? -90 : 0, maxDays = 30;
  const anchors = TIME_ANCHORS.filter((d) => d >= minDays && d <= maxDays && COMPACT_ANCHORS.has(d));
  const hudHost = scene.querySelector?.(".cw-map-hud-stack") || scene;
  const simBanner = hudHost.createEl("button", { cls: "cw-map-sim-banner" });
  simBanner.hidden = true;
  const bar = scene.createDiv("cw-map-timebar");
  bar.hidden = true;
  let open = false;
  let offsetDays = 0;
  let revlogIndex = null;
  const cache = /* @__PURE__ */ new Map();
  let rafTimer = null;
  let playing = false, playTimer = null, lastPlayAtZero = false;
  const toggleBtn = tools.createEl("button", {
    cls: "cw-map-btn cw-map-mode",
    attr: { "aria-label": t("mapTimeTip"), "aria-pressed": "false" }
  });
  (0, import_obsidian13.setIcon)(toggleBtn, "clock");
  toggleBtn.createSpan({ text: t("mapTimeShort") });
  const labelEl = bar.createSpan({ cls: "cw-map-time-lbl" });
  const slider = bar.createEl("input", {
    cls: "cw-map-time-slider",
    attr: { type: "range", min: String(minDays), max: String(maxDays), step: "1", value: "0", "aria-label": t("mapTimeTip") }
  });
  const anchorWrap = bar.createDiv({ cls: "cw-map-time-anchors" });
  const anchorBtns = /* @__PURE__ */ new Map();
  for (const d of anchors) {
    const txt = d === 0 ? t("mapTimeToday") : d > 0 ? `+${d}d` : `${d}d`;
    const b = anchorWrap.createEl("button", { cls: "cw-map-btn", text: txt });
    b.onclick = () => {
      stopPlay();
      applyOffset(d);
    };
    anchorBtns.set(d, b);
  }
  const reinforceBtn = bar.createEl("button", { cls: "cw-map-btn cw-map-reinforce" });
  reinforceBtn.hidden = true;
  const playBtn = bar.createEl("button", {
    cls: "cw-map-btn cw-map-time-play",
    attr: { "aria-label": t("mapTimePlay"), "aria-pressed": "false" }
  });
  (0, import_obsidian13.setIcon)(playBtn, "play");
  const TIME_CACHE_CAP = 12;
  const getSnapshot = (d) => {
    if (!d) return null;
    if (cache.has(d)) {
      const hit = cache.get(d);
      cache.delete(d);
      cache.set(d, hit);
      return hit;
    }
    if (d < 0 && !revlogIndex && isLocal) revlogIndex = buildRevlogIndex(p.scheduler.local.state.revlog);
    const snap = projectMapAtOffset(view.map, d, {
      nowMs: Date.now(),
      todayIso: p.tracker.businessDay(),
      revlogIndex,
      helpedEntries: view.helpedEntries || [],
      isLocal
    });
    if (cache.size >= TIME_CACHE_CAP) cache.delete(cache.keys().next().value);
    cache.set(d, snap);
    return snap;
  };
  const syncUi = (snap) => {
    const tag = offsetDays === 0 ? t("mapTimeToday") : offsetDays > 0 ? `+${offsetDays}d` : `${offsetDays}d`;
    labelEl.setText(tag);
    slider.value = String(offsetDays);
    for (const [d, b] of anchorBtns.entries()) b.setAttribute("aria-pressed", String(d === offsetDays));
    if (offsetDays === 0 || !snap) {
      simBanner.hidden = true;
      reinforceBtn.hidden = true;
      return;
    }
    simBanner.hidden = false;
    const sum = snap.summary;
    const delta = !sum ? "" : offsetDays < 0 ? ` · ${t("mapTimeDeltaPast", { a: sum.activeCount, b: view.map?.active || 0, v: sum.visibleCount })}` : ` · ${t("mapTimeDeltaFuture", { n: sum.weatheringCount })}`;
    const approxNote = snap.approximateCount > 0 ? ` · ${t("mapTimeApprox", { n: snap.approximateCount })}` : "";
    const ankiNote = !isLocal ? ` · ${t("mapTimeAnkiOnly")}` : "";
    simBanner.setText(t("mapTimeSimBanner", { d: tag }) + delta + approxNote + ankiNote);
    if (offsetDays > 0 && snap.weatheringUids.length) {
      reinforceBtn.hidden = false;
      reinforceBtn.setText(t("mapTimeReinforce", { n: snap.weatheringUids.length }));
      reinforceBtn.onclick = () => {
        p.walkFromMap({
          scope: {
            label: t("mapTimeReinforceScope", { d: tag }),
            keys: new Set(snap.weatheringUids),
            orderedKeys: snap.weatheringUids
          }
        });
      };
    } else {
      reinforceBtn.hidden = true;
    }
  };
  function applyOffset(next) {
    offsetDays = Math.max(minDays, Math.min(maxDays, Math.round(Number(next) || 0)));
    const snap = getSnapshot(offsetDays);
    cv.timeState = snap;
    syncUi(snap);
    if (view.inspected) {
      if (cv.metricOf?.(view.inspected)?.hidden) view.inspect(null);
      else view.refreshInspector?.();
    }
    view.selectCtrl?.reconcile?.();
    view.mapHud?.syncLegend?.();
    view.mapHud?.syncHover?.();
    cv.invalidate();
  }
  function stopPlay() {
    clearTimeout(playTimer);
    playTimer = null;
    if (!playing) return;
    playing = false;
    (0, import_obsidian13.setIcon)(playBtn, "play");
    playBtn.setAttribute("aria-pressed", "false");
    playBtn.setAttribute("aria-label", t("mapTimePlay"));
  }
  function startPlay() {
    playing = true;
    (0, import_obsidian13.setIcon)(playBtn, "pause");
    playBtn.setAttribute("aria-pressed", "true");
    playBtn.setAttribute("aria-label", t("mapTimePause"));
    let end = maxDays;
    if (offsetDays < 0) end = 0;
    else if (offsetDays === 0 && minDays < 0 && !lastPlayAtZero) {
      end = 0;
      applyOffset(Math.max(minDays, -60));
    } else if (offsetDays >= maxDays) applyOffset(1);
    const step = () => {
      if (!playing) return;
      if (offsetDays >= end) {
        lastPlayAtZero = end === 0;
        stopPlay();
        return;
      }
      if (reducedMotion()) {
        const nx = TIME_ANCHORS.find((a) => a > offsetDays && a <= end);
        applyOffset(nx ?? end);
        playTimer = setTimeout(step, 650);
      } else {
        const inc = offsetDays < -30 ? 2 : 1;
        applyOffset(Math.min(end, offsetDays + inc));
        playTimer = setTimeout(step, 130);
      }
    };
    playTimer = setTimeout(step, reducedMotion() ? 650 : 140);
  }
  playBtn.onclick = () => {
    if (playing) stopPlay();
    else startPlay();
  };
  slider.oninput = () => {
    stopPlay();
    const val = Number(slider.value) || 0;
    clearTimeout(rafTimer);
    offsetDays = val;
    if (cache.has(val) || val === 0) applyOffset(val);
    else {
      labelEl.setText(val > 0 ? `+${val}d` : `${val}d`);
      rafTimer = setTimeout(() => applyOffset(val), 48);
    }
  };
  simBanner.onclick = () => {
    stopPlay();
    applyOffset(0);
  };
  toggleBtn.onclick = () => {
    stopPlay();
    open = !open;
    bar.hidden = !open;
    scene.toggleClass?.("has-timebar", open);
    toggleBtn.setAttribute("aria-pressed", String(open));
    if (!open) {
      if (offsetDays !== 0) applyOffset(0);
      cache.clear();
      revlogIndex = null;
    }
  };
  syncUi(null);
  return {
    isOpen: () => open,
    isPlaying: () => playing,
    toggle: () => toggleBtn.click(),
    togglePlay: () => {
      if (open) {
        if (playing) stopPlay();
        else startPlay();
      }
    },
    close: () => {
      if (open) toggleBtn.click();
    },
    reset: () => {
      stopPlay();
      clearTimeout(rafTimer);
      cache.clear();
      revlogIndex = null;
      applyOffset(0);
    },
    dispose: () => {
      stopPlay();
      scene.toggleClass?.("has-timebar", false);
      clearTimeout(rafTimer);
      cache.clear();
      revlogIndex = null;
    }
  };
}
function renderDraftPreviewBanner(scene, placement) {
  if (!scene) return;
  const host = scene.querySelector?.(".cw-map-hud-stack") || scene;
  let el = host.querySelector(".cw-map-preview-tip");
  if (!placement) {
    if (el) el.hidden = true;
    return;
  }
  if (!el) el = host.createDiv("cw-map-preview-tip");
  el.hidden = false;
  el.empty();
  el.toggleClass?.("is-lapse", placement.mode === "lapse");
  const loc = !placement.court || placement.district === placement.court ? placement.district : `${placement.district} › ${placement.court}`;
  el.createSpan({
    text: placement.mode === "lapse" ? t("mapLapsePreviewTip", { loc, s: placement.stabilityDays || 0, bridges: placement.bridgeCount || 0 }) : t("mapDraftPreviewTip", {
      loc,
      count: placement.courtCount || 0,
      bridges: placement.bridgeCount || 0
    })
  });
  if (placement.denseWarning) {
    el.createSpan({ cls: "cw-map-preview-warn", text: " · " + t("mapDraftDenseHint") });
  }
}
function openEmptySlotPopover(view, scene, slotName) {
  if (!scene || !slotName) return;
  scene.querySelector(".cw-map-slot-pop")?.remove();
  if (view.inspected) view.inspect?.(null);
  const p = view.plugin, cv = view.canvas, key = String(slotName).trim().toLowerCase();
  const todayIso = p.tracker.businessDay();
  const spots = activeSpotlights(p.local?.spotlights, todayIso);
  const lit = spots.has(key);
  const pop = scene.createDiv("cw-map-slot-pop");
  const head = pop.createDiv("cw-map-bar");
  head.createEl("strong", { text: (lit ? "🔦 " : "□ ") + slotName });
  const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
  (0, import_obsidian13.setIcon)(closeBtn, "x");
  closeBtn.onclick = () => pop.remove();
  pop.createDiv({ cls: "cw-hint", text: t("mapEmptySlotSub") });
  const acts = pop.createDiv("cw-actions cw-map-actions");
  const spotBtn = acts.createEl("button", {
    cls: lit ? "" : "mod-cta",
    text: t(lit ? "mapSpotlightOff" : "mapSpotlightOn")
  });
  spotBtn.onclick = () => {
    const cur = { ...p.local.spotlights };
    if (lit) delete cur[key];
    else cur[key] = todayIso;
    p.local.spotlights = cur;
    p.saveLocal();
    cv.spotlights = activeSpotlights(cur, todayIso);
    if (view.empty) renderEmptySlotBar(view, view.empty, view.map?.empty || []);
    cv.invalidate();
    new import_obsidian13.Notice(t(lit ? "mapSpotlightCleared" : "mapSpotlightSet", { topic: slotName }));
    pop.remove();
  };
  if (getInboxDir(p)) {
    const tutBtn = acts.createEl("button", { text: t("mapQueueTutor") });
    tutBtn.onclick = async () => {
      const res = await queueTutorItem(p, {
        text: `[[${slotName}]] ${t("mapExploreSeed")}`,
        reason: t("mapEmptySlot"),
        todayIso
      });
      if (!res.ok) {
        new import_obsidian13.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      commitWithUndo(p, {
        field: "inboxActed",
        msg: t("queuedTutorMsg"),
        undo: res.undo,
        onUndo: (ok) => {
          if (ok) p.notify("inbox", { renderViews: true });
        }
      });
      p.notify("inbox", { renderViews: true });
      pop.remove();
    };
  }
  acts.createEl("button", { text: t("mapCopyExplore") }).onclick = () => {
    copyTutorPrompt(t("mapExplorePrompt", { topic: slotName }));
    pop.remove();
  };
}
function renderEmptySlotBar(view, host, emptyList = []) {
  if (!host) return;
  host.empty();
  if (!emptyList.length) {
    host.setText(t("mapEmpty") + " · 0");
    return;
  }
  host.createSpan({ cls: "cw-hint", text: t("mapEmptySlotsBar") });
  const spots = activeSpotlights(view.plugin?.local?.spotlights, view.plugin?.tracker?.businessDay?.());
  for (const name of emptyList) {
    const lit = spots.has(String(name || "").trim().toLowerCase());
    const b = host.createEl("button", { cls: "cw-map-btn" + (lit ? " is-lit" : ""), text: (lit ? "🔦 " : "□ ") + name });
    b.onclick = () => openEmptySlotPopover(view, view.sceneEl, name);
  }
}
function attachMapMatchNav(view, bar) {
  const wrap = bar.createSpan({ cls: "cw-map-nav" });
  const prevBtn = wrap.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapPrevMatch") } });
  (0, import_obsidian13.setIcon)(prevBtn, "chevron-left");
  const pos = wrap.createSpan({ cls: "cw-map-pos" });
  const nextBtn = wrap.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapNextMatch") } });
  (0, import_obsidian13.setIcon)(nextBtn, "chevron-right");
  const sync = () => {
    const m = view.matches || [], total = view.map?.cards?.length || 0;
    const idx = view.inspected ? m.indexOf(view.inspected) : -1;
    pos.setText(idx >= 0 ? `${idx + 1} / ${m.length}` : `${m.length} / ${total}`);
    prevBtn.disabled = nextBtn.disabled = m.length === 0;
  };
  const step = (dir) => {
    const m = view.matches || [];
    if (!m.length) return;
    const cur = view.inspected ? m.indexOf(view.inspected) : -1;
    const nextIdx = cur < 0 ? dir > 0 ? 0 : m.length - 1 : (cur + dir + m.length) % m.length;
    const target = m[nextIdx];
    view.inspect(target);
    const cv = view.canvas;
    if (cv) cv.animateTo(target.x, target.y, (target.height || 0) * 0.35, Math.max(cv.zoom || 1, 1.8));
  };
  prevBtn.onclick = () => step(-1);
  nextBtn.onclick = () => step(1);
  return { pos, step, sync };
}
function bindMapKeys(view) {
  view.registerDomEvent(view.contentEl.ownerDocument, "keydown", (e) => {
    if (view.app.workspace.getActiveViewOfType(view.constructor) !== view || e.isComposing) return;
    const inField = typeof e.target?.closest === "function" && e.target.closest("input, textarea, select, [contenteditable='true']");
    if (inField) {
      if (e.key === "Escape") {
        if (e.target === view.search && view.search.value) {
          view.search.value = "";
          view.apply();
        }
        e.target.blur?.();
        e.preventDefault();
      }
      return;
    }
    if (!e.shiftKey && !e.altKey && (e.key === "z" || e.key === "Z") && getUndoCount()) {
      e.preventDefault();
      triggerLastUndo();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") {
      if (closeMapPopovers(view.sceneEl)) e.preventDefault();
      else if (view.selectCtrl?.hasSelection?.()) {
        e.preventDefault();
        view.selectCtrl.clear();
      } else if (view.mapHud?.isLegendOpen?.()) {
        e.preventDefault();
        view.mapHud.closeLegend();
      } else if (view.guideEl && !view.guideEl.hidden) {
        e.preventDefault();
        view.toggleGuide(false);
      } else if (view.inspected) {
        e.preventDefault();
        view.inspect(null);
      } else if (view.timeCtrl?.isOpen?.()) {
        e.preventDefault();
        view.timeCtrl.close();
      } else if (view.clearBtn && !view.clearBtn.disabled) {
        e.preventDefault();
        view.clearBtn.click();
      } else if (view.canvas && (view.canvas.focusedDistrict || view.canvas.focusedCourt || Math.abs((view.canvas.zoom || 1) - 1) > 0.02 || Math.abs((view.canvas.angle ?? -0.48) + 0.48) > 0.02)) {
        e.preventDefault();
        view.canvas.reset(true);
      }
    } else if (e.key === "/") {
      e.preventDefault();
      view.search?.focus?.();
      view.search?.select?.();
    } else if (e.key === "0") {
      e.preventDefault();
      view.canvas?.reset?.(true);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      view.canvas?.magnify?.(1.25);
    } else if (e.key === "-") {
      e.preventDefault();
      view.canvas?.magnify?.(0.8);
    } else if (e.key === "q" || e.key === "Q") {
      e.preventDefault();
      view.canvas?.animateAngle?.((view.canvas.angle ?? -0.48) - Math.PI / 4);
    } else if (e.key === "e" || e.key === "E") {
      e.preventDefault();
      view.canvas?.animateAngle?.((view.canvas.angle ?? -0.48) + Math.PI / 4);
    } else if (e.key === "l" || e.key === "L") {
      e.preventDefault();
      view.mapHud?.toggleLegend?.();
    } else if (e.key === "t" || e.key === "T") {
      e.preventDefault();
      view.timeCtrl?.toggle?.();
    } else if (e.key === " " && view.timeCtrl?.isOpen?.()) {
      e.preventDefault();
      view.timeCtrl.togglePlay?.();
    } else if (e.key === "Enter" && view.multiSelected?.length >= 2) {
      e.preventDefault();
      view.selectCtrl?.walkSelected?.();
    } else if (e.key === "Enter" && view.inspected && !view.inspected.draft) {
      e.preventDefault();
      view.plugin?.walkFromMap?.({ item: view.inspected.it });
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      view.matchNav?.step(e.key === "ArrowRight" ? 1 : -1);
    }
  });
}

// src/ui/pool-map-selection-bar.js
var shortChip = (s) => {
  const str = String(s || "");
  return str.length > 12 ? `${str.slice(0, 11)}…` : str;
};
function drawMultiSelectArcs(cv, roof) {
  const raw = cv?.multiSelected;
  if (!Array.isArray(raw) || raw.length < 2) {
    if (cv) cv._multiArcLabels = null;
    return;
  }
  const vis = raw.filter((c) => c && !cv.metricOf?.(c)?.hidden);
  if (vis.length < 2) {
    cv._multiArcLabels = null;
    return;
  }
  const ctx = cv.ctx;
  const labels = [];
  ctx.save();
  for (let i = 0; i < vis.length - 1; i++) {
    const a = vis[i], b = vis[i + 1];
    const p = roof(a), q = roof(b);
    const lift = Math.min(95, Math.abs(p.x - q.x) / 3 + 22);
    const cx = (p.x + q.x) / 2, cy = Math.min(p.y, q.y) - lift;
    const mx = (p.x + q.x) / 2, my = 0.25 * p.y + 0.5 * cy + 0.25 * q.y;
    const sameCourt = a.district === b.district && a.court === b.court;
    const shared = sameCourt ? [] : sharedBridgeLinks(a, b, cv.map);
    const isBridged = shared.length > 0;
    const bid = a.noteKey && b.noteKey ? canonicalBridgeId(a.noteKey, b.noteKey) : "";
    const verified = Boolean(bid && cv.verifiedBridges?.has(bid));
    const previewHot = Boolean(!isBridged && cv.bridgePreviewHover && vis.length === 2);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(cx, cy, q.x, q.y);
    if (isBridged) {
      ctx.setLineDash([]);
      ctx.lineWidth = verified ? 2.1 : 1.75;
      ctx.strokeStyle = cv.hot[0];
      ctx.stroke();
      if (verified) {
        ctx.fillStyle = cv.hot[0];
        ctx.beginPath();
        ctx.moveTo(mx, my - 3.5);
        ctx.lineTo(mx + 3.5, my);
        ctx.lineTo(mx, my + 3.5);
        ctx.lineTo(mx - 3.5, my);
        ctx.closePath();
        ctx.fill();
      }
      if (!cv.drag) labels.push({ x: mx, y: my - 11, text: `✓ [[${shared[0]}]]`, hot: true });
    } else {
      ctx.setLineDash(previewHot ? [6, 3] : [5, 4]);
      ctx.lineWidth = previewHot ? 2.1 : 1.3;
      ctx.strokeStyle = previewHot ? cv.hot[0] : cv.accent + "99";
      ctx.stroke();
    }
  }
  ctx.restore();
  cv._multiArcLabels = labels;
}
function drawMultiSelectBadges(cv, roof, label) {
  const raw = cv?.multiSelected;
  if (!Array.isArray(raw) || !raw.length) return;
  const ctx = cv.ctx;
  if (Array.isArray(cv._multiArcLabels) && typeof label === "function") {
    for (const item of cv._multiArcLabels) {
      label({ x: item.x, y: item.y }, item.text, false, item.hot ? cv.hot[0] : cv.accent);
    }
  }
  ctx.save();
  ctx.font = "700 10px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (!c || cv.metricOf?.(c)?.hidden) continue;
    const p = roof(c);
    if (p.x < -12 || p.x > cv.width + 12 || p.y < -12 || p.y > cv.height + 12) continue;
    const bx = p.x, by = p.y - 14;
    ctx.fillStyle = cv.hot[0];
    ctx.strokeStyle = cv.paper;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cv.paper;
    ctx.fillText(String(i + 1), bx, by + 0.5);
  }
  ctx.restore();
}
function attachMapSelection(view, scene) {
  view.multiSelected = [];
  const bar = scene.createDiv("cw-map-select-bar");
  bar.hidden = true;
  const syncCanvas = (invalidate = true) => {
    const cv = view.canvas;
    if (!cv) return;
    const list = view.multiSelected || [];
    cv.multiSelected = list.length ? list : null;
    cv.multiSelectedSet = list.length ? new Set(list) : null;
    if (!list.length) cv.bridgePreviewHover = false;
    if (invalidate) cv.invalidate?.();
  };
  const walkSelected = () => {
    const list = view.multiSelected || [];
    if (list.length < 2) return false;
    const intent = buildOrderedSelectionWalkIntent(list, {
      label: t("mapSelectWalkLabel", { first: list[0].court || list[0].district || t("mapTitle"), n: list.length })
    });
    if (!intent) return false;
    view.plugin?.walkFromMap?.(intent);
    return true;
  };
  const setSelection = (next, { invalidate = true, closePops = true } = {}) => {
    view.multiSelected = next;
    if (closePops) closeMapPopovers(scene);
    syncCanvas(invalidate);
    renderBar();
  };
  const renderBar = () => {
    const list = view.multiSelected || [];
    bar.empty();
    if (!list.length) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const main = bar.createDiv("cw-map-sel-main");
    const chips = main.createDiv("cw-map-sel-chips");
    list.forEach((c, idx) => {
      const name = c.court || c.district || c.it?.file?.basename || `#${idx + 1}`;
      const chip = chips.createEl("button", {
        cls: "cw-map-sel-chip",
        attr: { "aria-label": t("mapSelectRemoveTip", { name }) }
      });
      chip.createSpan({ cls: "cw-map-sel-num", text: String(idx + 1) });
      chip.createSpan({ cls: "cw-map-sel-name", text: shortChip(name) });
      chip.createSpan({ cls: "cw-map-sel-x", text: "×" });
      chip.onclick = () => {
        const { next } = removeMultiSelectionByUid(view.multiSelected, c.uid);
        setSelection(next);
      };
    });
    if (list.length === 2) {
      const swapBtn = chips.createEl("button", {
        cls: "cw-map-btn cw-map-sel-swap",
        text: "⇄",
        attr: { "aria-label": t("mapSelectSwap"), title: t("mapSelectSwap") }
      });
      swapBtn.onclick = () => setSelection(swapMultiSelectionOrder(view.multiSelected, 0, 1));
    }
    if (list.length === 1) {
      main.createSpan({ cls: "cw-map-sel-hint", text: t("mapSelectNeedMore") });
    } else {
      const acts = main.createDiv("cw-map-sel-acts");
      const walkBtn = acts.createEl("button", {
        cls: "cw-map-btn mod-cta cw-map-sel-walk",
        text: t("mapSelectWalkBtn", { n: list.length })
      });
      walkBtn.onclick = () => walkSelected();
      const twoOnly = list.length !== 2;
      const contrastBtn = acts.createEl("button", {
        cls: "cw-map-btn cw-map-sel-contrast",
        text: t("mapSelectContrastBtn"),
        attr: twoOnly ? { title: t("mapSelectTwoOnly") } : {}
      });
      contrastBtn.disabled = twoOnly;
      contrastBtn.onclick = () => {
        if (view.multiSelected.length === 2) {
          openContrastDraftPopover(view, scene, view.multiSelected[0], view.multiSelected[1]);
        }
      };
      const tutorBtn = acts.createEl("button", {
        cls: "cw-map-btn cw-map-sel-tutor",
        text: t("mapSelectTutorBtn")
      });
      tutorBtn.onclick = () => launchContrastTutor(view, view.multiSelected);
      const bridgeBtn = acts.createEl("button", {
        cls: "cw-map-btn cw-map-sel-bridge",
        text: t("mapSelectBridgeBtn"),
        attr: twoOnly ? { title: t("mapSelectTwoOnly") } : {}
      });
      bridgeBtn.disabled = twoOnly;
      bridgeBtn.onmouseenter = () => {
        if (view.multiSelected.length === 2 && view.canvas) {
          view.canvas.bridgePreviewHover = true;
          view.canvas.invalidate?.();
        }
      };
      bridgeBtn.onmouseleave = () => {
        if (view.canvas && !scene.querySelector?.(".cw-map-select-pop")) {
          view.canvas.bridgePreviewHover = false;
          view.canvas.invalidate?.();
        }
      };
      bridgeBtn.onclick = () => {
        if (view.multiSelected.length === 2) {
          const [a, b] = view.multiSelected;
          openSkybridgePopover(view, scene, a, b, {
            onOpenContrast: () => openContrastDraftPopover(view, scene, a, b)
          });
        }
      };
    }
    const clearBtn = bar.createEl("button", {
      cls: "cw-map-btn cw-map-sel-clear",
      attr: { "aria-label": t("mapSelectClear"), title: t("mapSelectClear") }
    });
    (0, import_obsidian14.setIcon)(clearBtn, "x");
    clearBtn.onclick = () => clear();
  };
  const toggle = (card) => {
    const res = toggleMultiSelection(view.multiSelected, card, {
      max: MAP_MULTI_SELECT_MAX,
      seedCard: view.inspected
    });
    if (res.reason === "draft") {
      new import_obsidian14.Notice(t("mapSelectNoDraft"));
      return false;
    }
    if (res.reason === "max") {
      new import_obsidian14.Notice(t("mapSelectMax", { max: MAP_MULTI_SELECT_MAX }));
      return false;
    }
    if (!res.changed) return false;
    if (view.inspected) view.inspect?.(null);
    setSelection(res.next);
    return true;
  };
  const clear = (invalidate = true) => {
    if (!view.multiSelected?.length) return false;
    setSelection([], { invalidate, closePops: true });
    return true;
  };
  const onPick = (card, mod = null) => {
    if (mod?.shift || mod?.mod) {
      if (card) toggle(card);
      return;
    }
    if (view.multiSelected?.length) clear(false);
    view.inspect?.(card);
  };
  const reconcile = () => {
    const prev = view.multiSelected || [];
    if (!prev.length) return;
    const next = reconcileMultiSelection(prev, view.map, {
      metricOf: view.canvas?.metricOf ? (c) => view.canvas.metricOf(c) : null
    });
    if (next.length !== prev.length || next.some((c, i) => c !== prev[i])) {
      setSelection(next, { closePops: next.length < 2 });
    }
  };
  const restore = (uids) => {
    const next = reconcileMultiSelection(uids, view.map, {
      metricOf: view.canvas?.metricOf ? (c) => view.canvas.metricOf(c) : null
    });
    if (next.length) setSelection(next, { closePops: false });
  };
  return {
    el: bar,
    toggle,
    onPick,
    clear,
    reconcile,
    restore,
    walkSelected,
    has: (card) => Boolean(card && (view.multiSelected || []).some((c) => c === card || c.uid === card.uid)),
    hasSelection: () => Boolean(view.multiSelected?.length),
    dispose: () => {
      view.multiSelected = [];
      if (view.canvas) {
        view.canvas.multiSelected = null;
        view.canvas.multiSelectedSet = null;
        view.canvas.bridgePreviewHover = false;
      }
      bar.remove?.();
    }
  };
}

// src/ui/pool-map-shapes.js
var PALETTES = MAP_PALETTES.default;
function drawStarMark(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.36;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function drawPrism(cv, cx, cy, w, d, z0, z1, colors, opts = {}) {
  const a = cv.rect(cx, cy, w, d, z0), b = cv.rect(cx, cy, w, d, z1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if ((b[j].x - b[i].x) * (a[i].y - b[i].y) >= (b[j].y - b[i].y) * (a[i].x - b[i].x)) continue;
    cv.path([a[i], a[j], b[j], b[i]], colors[b[i].y < b[j].y ? 1 : 2]);
    if (opts.braced) {
      cv.path([a[i], b[j]], null, cv.ink, false);
      cv.path([a[j], b[i]], null, cv.ink, false);
    }
  }
  cv.path(b, opts.roofFill || colors[0], opts.roofStroke || null);
  return b;
}
function collectBridgeNeighbors(target, map, { verifiedBridges = null, metricOf = null, limit = 12 } = {}) {
  if (!target?.links?.length || !map) return [];
  const byCard = /* @__PURE__ */ new Map();
  const visit = (k, a) => {
    if (!a || a === target || a.draft) return;
    if (a.district === target.district && a.court === target.court) return;
    if (metricOf?.(a)?.hidden) return;
    let entry = byCard.get(a);
    if (!entry) {
      const bid = target.noteKey && a.noteKey ? canonicalBridgeId(target.noteKey, a.noteKey) : "";
      entry = { card: a, linkKeys: /* @__PURE__ */ new Set(), verified: !!(bid && verifiedBridges?.has(bid)), crossDistrict: a.district !== target.district };
      byCard.set(a, entry);
    }
    entry.linkKeys.add(k);
  };
  if (map.linkIndex) {
    const megaLimit = Math.max(35, Math.round((map.cards?.length || 0) * 0.025));
    for (const k of target.links) {
      const bucket = map.linkIndex.get(k);
      if (!bucket || bucket.length > megaLimit) continue;
      for (const a of bucket) visit(k, a);
    }
  } else if (map.cards) {
    for (const a of map.cards) {
      for (const k of target.links) if (a.links?.includes(k)) visit(k, a);
    }
  }
  const items = [...byCard.values()].map((entry) => ({
    ...entry,
    sharedLinks: [...entry.linkKeys].map((k) => map.linkNames?.get(k) || k)
  }));
  items.sort((a, b) => Number(b.verified) - Number(a.verified) || Number(b.crossDistrict) - Number(a.crossDistrict) || (b.card.record?.s || 0) - (a.card.record?.s || 0) || String(a.card.uid).localeCompare(String(b.card.uid)));
  return limit > 0 ? items.slice(0, limit) : items;
}
function drawGrid(cv) {
  const { w, h } = cv.map, ctx = cv.ctx, step = w / 20, m = 18 * step;
  ctx.save();
  ctx.globalAlpha = cv.cyber ? cv.alphaMode ? 0.3 : 0.62 : cv.alphaMode ? 0.25 : 0.45;
  ctx.strokeStyle = cv.gridColor;
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  for (let i = -18; i <= 18; i++) {
    const u = i * step;
    const a = cv.project(u, -m), b = cv.project(u, m);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    const c = cv.project(-m, u), d = cv.project(m, u);
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
  }
  ctx.stroke();
  ctx.globalAlpha = cv.alphaMode ? 0.45 : 0.9;
  ctx.lineWidth = 0.9;
  cv.path(cv.rect(0, 0, w, h, 0), null, (cv.cyber ? cv.accent : cv.edge) + "66");
  ctx.restore();
}
function drawFloor(cv) {
  const { w, h, districts, empty } = cv.map, ctx = cv.ctx, xrayActive = cv.xray || cv._legendXray;
  ctx.save();
  for (const d of districts) {
    const x = d.x + d.w / 2, y = d.y + d.h / 2, gap = Math.min(3.5, d.w / 8, d.h / 8);
    const dLive = (d.active || 0) + (d.helpedHits || 0) + (d.tutored || 0) > 0;
    const filterHas = cv.filteredDistricts ? cv.filteredDistricts.has(d) : !cv.filter || d.cards.some((c) => cv.filter.has(c));
    const baseAlpha = !filterHas ? 0.14 : cv.boundaryMode && d.boundaryZone === "neutral" ? 0.28 : xrayActive ? cv.alphaMode && !dLive ? 0.14 : 0.24 : cv.alphaMode ? dLive ? 0.62 : 0.24 : 0.78;
    ctx.globalAlpha = baseAlpha;
    const topRect = cv.rect(x, y, d.w - gap, d.h - gap, 0);
    cv.path(cv.rect(x, y, d.w - gap, d.h - gap, -3), cv.edge);
    cv.path(topRect, cv.base);
    for (const r of d.courts) {
      const g = Math.min(3.4, r.w / 6, r.h / 6);
      const alphaHits = cv.timeState?.courtAlpha ? cv.timeState.courtAlpha.get(r) || 0 : r.alphaHits;
      const fill = alphaHits > 0 ? cv.cbd : r.active > 0 ? cv.litSlab : cv.slab;
      const hotCourt = r === cv.focusedCourt || r === cv.hoveredCourt;
      const stroke = hotCourt ? cv.accent : alphaHits > 0 ? cv.alphaMode ? cv.accent + "88" : cv.accent + "55" : null;
      if (cv.alphaMode && filterHas) {
        ctx.globalAlpha = alphaHits > 0 ? 0.95 : r.active > 0 ? 0.78 : 0.18;
      }
      const rectPts = cv.rect(r.x + r.w / 2, r.y + r.h / 2, r.w - g, r.h - g, 0);
      if (hotCourt) {
        ctx.save();
        ctx.lineWidth = r === cv.focusedCourt ? 1.6 : 1.1;
        cv.path(rectPts, fill, stroke);
        ctx.restore();
      } else cv.path(rectPts, fill, stroke);
    }
    ctx.globalAlpha = !filterHas ? 0.22 : cv.boundaryMode && d.boundaryZone === "neutral" ? 0.42 : xrayActive ? 0.72 : cv.alphaMode && !dLive ? 0.35 : 1;
    cv.path(topRect, null, cv.edge);
    if (cv.boundaryMode && filterHas) {
      if (d.boundaryZone === "cliff" || d.boundaryZone === "novice_cliff") {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = d.boundaryZone === "novice_cliff" ? 1.9 : 1.6;
        cv.path(topRect, cv.cliffFill, cv.cliffStroke);
        if (d.boundaryZone === "novice_cliff" && d.w > 10 && d.h > 10) {
          ctx.lineWidth = 1.1;
          cv.path(cv.rect(x, y, d.w - gap - 5, d.h - gap - 5, 0), null, cv.cliffStroke);
        }
        ctx.restore();
      } else if (d.boundaryZone === "watchtower" || d.boundaryZone === "sovereign") {
        ctx.save();
        ctx.lineWidth = d.boundaryZone === "watchtower" || d.sovereignPolicy === "redline" ? 1.6 : 1.1;
        cv.path(topRect, null, cv.accent + (d.sovereignPolicy === "redline" ? "cc" : d.boundaryZone === "watchtower" ? "aa" : "55"));
        ctx.restore();
      }
    }
  }
  ctx.restore();
  cv.emptyHits = [];
  if (!empty.length) return;
  ctx.save();
  const n = empty.length, side = Math.min(w / Math.max(1, n), 24);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * side, y = -h / 2 - side * 0.8, sz = side * 0.8;
    const lit = cv.spotlights?.has(String(empty[i] || "").toLowerCase());
    const hot = cv.hoveredEmpty?.name === empty[i];
    ctx.setLineDash(lit ? [] : [3, 3]);
    ctx.lineWidth = lit ? 1.5 : 1;
    cv.path(cv.rect(x, y, sz, sz, 0), hot || lit ? cv.cbd : cv.base, hot || lit ? cv.hot[0] : cv.accent);
    const p = cv.project(x, y, 0);
    cv.emptyHits.push({ name: empty[i], x: p.x, y: p.y, r: Math.max(10, sz * p.k * 0.68), lit });
  }
  ctx.restore();
}
function drawFoundations(cv, time) {
  const showShallow = cv.xray || cv._legendXray || cv.shallowHighlight || cv._legendShallow || cv.selected?.topology?.shallowTower || cv.hovered?.topology?.shallowTower;
  if (!cv.map.tutoredCount && !cv.pulses.length && !showShallow) return;
  const ctx = cv.ctx;
  const list = !cv.map.tutoredCount && !cv.pulses.length && !cv.xray && !cv._legendXray && !cv.shallowHighlight && !cv._legendShallow ? cv.selected && cv.hovered && cv.selected !== cv.hovered ? [cv.selected, cv.hovered] : [cv.selected || cv.hovered] : cv.order;
  for (const c of list) {
    if (!c) continue;
    const m = cv.metricOf ? cv.metricOf(c) : c;
    if (m.hidden) continue;
    const inLegend = !cv.legendHighlight || cv.legendHighlight.has(c);
    const shallow = !(c.depth > 0) && c.topology?.shallowTower > 0 && (cv.xray || cv.shallowHighlight || cv._legendShallow || c === cv.selected || c === cv.hovered);
    if (shallow) {
      const topCenter2 = cv.project(c.x, c.y, 0), botCenter2 = cv.project(c.x, c.y, -12);
      const r2 = c.size * topCenter2.k * 0.55;
      if (topCenter2.x < -r2 || topCenter2.x > cv.width + r2 || botCenter2.y < -r2 || topCenter2.y > cv.height + r2) continue;
      const top2 = cv.rect(c.x, c.y, c.size * 0.86, c.size * 0.86, 0);
      const bot2 = cv.rect(c.x, c.y, c.size * 0.68, c.size * 0.68, -12);
      const stroke = c.topology.shallowTower >= 2 ? cv.accent + "88" : cv.edge + "88";
      ctx.save();
      if (!inLegend) ctx.globalAlpha = 0.14;
      ctx.setLineDash([2.5, 2.5]);
      ctx.lineWidth = 1;
      cv.path(bot2, null, stroke);
      for (let i = 0; i < 4; i++) cv.path([top2[i], bot2[i]], null, stroke, false);
      ctx.restore();
      continue;
    }
    if (!(c.depth > 0)) continue;
    const d = cv.foundationDepthAt(c, time);
    if (!(d > 0)) continue;
    const topCenter = cv.project(c.x, c.y, 0), botCenter = cv.project(c.x, c.y, -d);
    const r = c.size * topCenter.k * 0.55;
    if (topCenter.x < -r || topCenter.x > cv.width + r || botCenter.y < -r || topCenter.y > cv.height + r) continue;
    const inFilter = !cv.filter || cv.filter.has(c);
    const muted = (c !== cv.selected || c === cv.activeWalk && !inFilter) && c !== cv.hovered && (!inFilter || !inLegend);
    const top = cv.rect(c.x, c.y, c.size * 0.86, c.size * 0.86, 0);
    const bot = cv.rect(c.x, c.y, c.size * 0.68, c.size * 0.68, -d);
    ctx.save();
    ctx.globalAlpha = muted ? 0.14 : cv._legendXray && inLegend ? 0.95 : cv.xray ? 0.92 : cv.alphaMode ? 0.9 : 0.85;
    cv.path(bot, cv.root[2], cv.accent + "66");
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if ((top[j].x - top[i].x) * (bot[i].y - top[i].y) >= (top[j].y - top[i].y) * (bot[i].x - top[i].x)) continue;
      cv.path([top[i], top[j], bot[j], bot[i]], cv.root[top[i].y < top[j].y ? 1 : 2]);
    }
    for (let z = 10; z < d - 1; z += 10) {
      const wRib = c.size * (0.86 - 0.18 * (z / d));
      cv.path(cv.rect(c.x, c.y, wRib, wRib, -z), null, cv.accent + "55");
    }
    ctx.restore();
  }
}
function drawGhostPreview(cv, time) {
  const gp = cv.ghostPreview;
  if (!gp) return false;
  const now = time || 0;
  if (gp._start == null) gp._start = now;
  const settled = reducedMotion() || now - gp._start >= 1400;
  const ctx = cv.ctx, pulse = settled ? 0.78 : 0.55 + 0.35 * Math.sin(now * 5e-3);
  const a = cv.rect(gp.x, gp.y, gp.size, gp.size, 0), b = cv.rect(gp.x, gp.y, gp.size, gp.size, gp.height || 11);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.setLineDash([3, 2]);
  ctx.lineWidth = 1.4;
  cv.path(a, cv.accent + "28", cv.hot[0]);
  for (let i = 0; i < 4; i++) cv.path([a[i], b[i]], null, cv.hot[0], false);
  cv.path(b, cv.accent + "18", cv.hot[0]);
  ctx.restore();
  return !settled;
}
function drawPillar(cv, c, time) {
  const m = cv.metricOf ? cv.metricOf(c) : c;
  if (m.hidden) return;
  const { x, y, size } = c, height = m.height, ctx = cv.ctx;
  const inFilter = !cv.filter || cv.filter.has(c), inLegend = !cv.legendHighlight || cv.legendHighlight.has(c);
  const bridgeHot = c === cv.bridgeFocus;
  const multiSel = Boolean(cv.multiSelectedSet?.has(c));
  const selected = multiSel || c === cv.selected && (inFilter || c !== cv.activeWalk) || c === cv.activeWalk && inFilter;
  const hovered = c === cv.hovered;
  const muted = !selected && !hovered && !bridgeHot && (!inFilter || !inLegend);
  const h = c.draft ? height : cv.pillarHeightAt(c, time);
  const top = cv.project(x, y, h), bottom = cv.project(x, y);
  const r = size * top.k * 0.52;
  if (top.x < -r || top.x > cv.width + r || top.y > cv.height + r || bottom.y < -r) return;
  if (inFilter) cv.hits.push({ c, top, bottom, r });
  if (c.draft) {
    const a = cv.rect(x, y, size, size, 0), b = cv.rect(x, y, size, size, h);
    const stroke = selected || hovered ? cv.hot[0] : cv.accent;
    ctx.save();
    if (muted) ctx.globalAlpha = 0.2;
    ctx.setLineDash([3, 3]);
    cv.path(a, cv.accent + "1c", stroke);
    for (let i = 0; i < 4; i++) cv.path([a[i], b[i]], null, stroke, false);
    cv.path(b, null, stroke);
    cv.path([b[0], b[2]], null, stroke + "66", false);
    ctx.restore();
    if (c.alphaBoost) drawStarMark(ctx, top.x, top.y - 6, Math.max(3.8, Math.min(5.5, r * 0.42)), cv.hot[0]);
    return;
  }
  const active = height > PILLAR_BASE_HEIGHT, ready = c.category === "outline_ready";
  const hollow = c.category === "fleeting_pseudo" || c.category === "empty_shell";
  const isDormant = height === PILLAR_BASE_HEIGHT && !m.helped && !c.tutorCount && !selected && !hovered;
  const shortGlass = active && !m.burned && m.shortTerm && !selected && !hovered && !bridgeHot;
  const healthPal = !cv.healthMode ? null : c.category === "active_fsrs" || ready ? cv.healthGood || cv.blue : c.category === "overgrown_or_dupid" || c.category === "elliptical_stem" ? cv.healthWarn || cv.rock : c.category === "anki_legacy" ? cv.legacy : cv.healthBad || cv.rock;
  const colors = m.burned ? cv.monument : selected || hovered || bridgeHot ? cv.hot : healthPal ? healthPal : shortGlass ? cv.glass || cv.blue : active ? cv.blue : ready ? cv.fresh : c.category === "anki_legacy" ? cv.legacy : cv.rock;
  ctx.save();
  if (muted) ctx.globalAlpha = 0.13;
  else if (cv.alphaMode && isDormant) ctx.globalAlpha = 0.11;
  else if (shortGlass) ctx.globalAlpha = 0.8;
  if (c.topology?.isHub && inFilter) {
    ctx.strokeStyle = cv.accent + "66";
    ctx.lineWidth = 0.9;
    for (const mult of [1.28, 1.46]) cv.path(cv.rect(x, y, size * mult, size * mult, 0.1), null, cv.accent + "55");
  }
  if (c === cv.activeWalk && inFilter) {
    ctx.strokeStyle = cv.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(bottom.x, bottom.y, Math.max(8, r * 1.45), Math.max(4, r * 0.78), 0, 0, 7);
    ctx.stroke();
  }
  if (bridgeHot) {
    ctx.strokeStyle = cv.hot[0];
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(bottom.x, bottom.y, Math.max(8, r * 1.52), Math.max(4, r * 0.82), 0, 0, 7);
    ctx.stroke();
  }
  if (multiSel) {
    ctx.strokeStyle = cv.hot[0];
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(bottom.x, bottom.y, Math.max(9, r * 1.62), Math.max(4.8, r * 0.88), 0, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = cv.accent;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(bottom.x, bottom.y, Math.max(6.5, r * 1.28), Math.max(3.5, r * 0.68), 0, 0, 7);
    ctx.stroke();
  }
  if (m.helped > 0) {
    ctx.strokeStyle = cv.hot[0] + "99";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(bottom.x, bottom.y, Math.max(7, r * 1.48), Math.max(3.8, r * 0.8), 0, 0, 7);
    ctx.stroke();
  }
  if (c.depth > 0) cv.path(cv.rect(x, y, size * 1.16, size * 1.16, 0.4), cv.root[2], cv.accent + "88");
  if ((active || m.braced || m.burned) && !(cv.alphaMode && isDormant)) {
    cv.path(cv.rect(x + size / 6, y + size / 8, size * 1.25, size * 1.18, 0), cv.shadow);
  }
  if (m.braced || c.category === "overgrown_or_dupid") drawPrism(cv, x, y, size * 1.24, size * 1.24, 0, 2.4, cv.rock, { roofStroke: cv.ink + "66" });
  const roofStroke = selected || hovered || hollow || ready && r > 6 || m.stage >= 2 ? m.stage >= 3 ? cv.hot[0] : colors[2] : shortGlass ? cv.accent + "aa" : active && !m.burned && !cv.healthMode ? cv.hot[0] + "88" : null;
  const tag = String(c.it?.typeTag || "").toLowerCase();
  let roofQuad;
  if (!hollow && tag === "#ct/contrast" && (active || r > 4.5)) {
    const dirs = cv.sa >= 0 ? [-1, 1] : [1, -1];
    for (const dir of dirs) {
      roofQuad = drawPrism(cv, x + dir * size * 0.24, y, size * 0.42, size * 0.86, 0, h, colors, { braced: m.braced, roofStroke });
    }
    roofQuad = cv.rect(x, y, size, size, h);
  } else if (!hollow && tag === "#ct/correction" && h > 8) {
    const splitZ = h * 0.52;
    drawPrism(cv, x, y, size, size, 0, splitZ, colors, { braced: m.braced, roofStroke: cv.ink + "55" });
    roofQuad = drawPrism(cv, x, y, size * 0.78, size * 0.78, splitZ, h, colors, { braced: m.braced, roofStroke });
  } else {
    roofQuad = drawPrism(cv, x, y, size, size, 0, h, colors, {
      braced: m.braced,
      roofFill: hollow ? cv.slab : colors[0],
      roofStroke
    });
  }
  if (shortGlass && h > 9) {
    for (let z = 8; z < h - 2; z += 8) cv.path(cv.rect(x, y, size, size, z), null, cv.accent + "44");
  }
  if (!hollow && tag === "#ct/check" && active) {
    drawPrism(cv, x, y, size * 1.12, size * 1.12, h, h + 2, colors, { roofStroke: cv.hot[0] });
    drawPrism(cv, x, y, size * 0.34, size * 0.34, h + 2, h + 4.4, cv.hot, { roofStroke: cv.accent });
  }
  if (m.burned || m.stage >= 3) {
    const lift = !hollow && tag === "#ct/check" && active ? 4.4 : 0;
    const cap = cv.rect(x, y, size * 0.62, size * 0.62, h + lift + (m.burned ? 2.6 : 1.6));
    cv.path(cap, m.burned ? cv.monument[0] : cv.hot[0], cv.accent);
  }
  if (m.helped > 0) drawStarMark(ctx, top.x, top.y - 7, clamp(r * 0.45, 4.5, 6.5), cv.hot[0]);
  const predObj = c === cv.activeWalk && inFilter && cv.predictions?.[cv.hint];
  const pred = typeof predObj === "number" ? predObj : predObj?.h;
  if (height - h > 0.5 && h === m.solid || pred) {
    const z = pred || height, decay = !pred && m.recall < 0.85;
    const wColor = pred ? cv.accent : decay ? cv.weatherWarn || cv.cliffStroke || cv.edge : m.recall >= 0.7 ? cv.hot[0] : cv.edge;
    const roof = cv.rect(x, y, size, size, z);
    ctx.save();
    ctx.lineWidth = pred || decay ? 1.35 : 0.9;
    ctx.setLineDash([2, 2]);
    cv.path(roof, null, wColor);
    roof.forEach((p, i) => cv.path([p, roofQuad[i]], null, wColor, false));
    ctx.restore();
  }
  ctx.restore();
}

// src/ui/pool-map-overlays.js
var RULER_DAY_TICKS = [0, 1, 7, 30, 180].map((d) => [d, d ? pillarHeight({ s: d, reps: 1 }) : 0]);
var RULER_DEPTH_TICKS = [1, 3, 6].map((n) => [n, tutorFoundationDepth(n)]);
function drawPulses(cv, time) {
  if (!cv.pulses.length) return false;
  const ctx = cv.ctx, keep = [];
  for (const p of cv.pulses) {
    const dur = p.kind === "milestone" || p.kind === "burn" || p.kind === "bridge" ? 1100 : 750;
    const f = clamp((time - p.start) / dur, 0, 1);
    if (f >= 1) continue;
    keep.push(p);
    const c = p.card;
    if (!c) continue;
    const bottom = cv.project(c.x, c.y, 0), top = cv.project(c.x, c.y, c.height);
    ctx.save();
    ctx.globalAlpha = 1 - f * 0.85;
    if (p.kind === "milestone") {
      ctx.strokeStyle = cv.accent;
      ctx.lineWidth = 1.6;
      for (const delay of [0, 0.25]) {
        const g = clamp((f - delay) / (1 - delay), 0, 1);
        if (g > 0) {
          ctx.globalAlpha = (1 - g) * 0.9;
          ctx.beginPath();
          ctx.ellipse(bottom.x, bottom.y, 44 * g, 23 * g, 0, 0, 7);
          ctx.stroke();
        }
      }
      const grad = ctx.createLinearGradient(top.x, top.y, top.x, top.y - 46);
      grad.addColorStop(0, cv.accent + "cc");
      grad.addColorStop(1, cv.accent + "00");
      ctx.globalAlpha = (1 - f) * 0.85;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(top.x, top.y - 46 * (0.4 + 0.6 * f));
      ctx.stroke();
    } else if (p.kind === "rescue") {
      ctx.strokeStyle = cv.hot[0];
      ctx.lineWidth = 1.5;
      for (const s of [1, 0.68]) {
        ctx.beginPath();
        ctx.ellipse(bottom.x, bottom.y, 38 * f * s, 20 * f * s, 0, 0, 7);
        ctx.stroke();
      }
    } else if (p.kind === "burn") {
      ctx.strokeStyle = cv.monument[0];
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(bottom.x, bottom.y, 42 * f, 22 * f, 0, 0, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(top.x, top.y, 12 * (0.5 + f * 0.8), 0, 7);
      ctx.stroke();
    } else if (p.kind === "star") {
      drawStarMark(ctx, top.x, top.y - 10 - 20 * f, 6 * (1 - f * 0.3), cv.hot[0]);
      ctx.strokeStyle = cv.hot[0];
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(top.x + Math.cos(a) * (6 + 10 * f), top.y - 10 + Math.sin(a) * (6 + 10 * f));
        ctx.lineTo(top.x + Math.cos(a) * (12 + 18 * f), top.y - 10 + Math.sin(a) * (12 + 18 * f));
        ctx.stroke();
      }
    } else if (p.kind === "checkin") {
      ctx.strokeStyle = cv.edge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(bottom.x, bottom.y, 26 * f, 14 * f, 0, 0, 7);
      ctx.stroke();
    } else if (p.kind === "dig") {
      const tip = cv.project(c.x, c.y, -(c.depth || 0)), top0 = cv.project(c.x, c.y, 0);
      ctx.strokeStyle = cv.accent;
      ctx.lineWidth = 1.5;
      for (const s of [1, 0.62]) {
        ctx.beginPath();
        ctx.ellipse(tip.x, tip.y, 34 * f * s, 18 * f * s, 0, 0, 7);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(top0.x, top0.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();
      if (p.label) {
        ctx.globalAlpha = 1 - f * 0.75;
        ctx.fillStyle = cv.accent;
        ctx.font = "600 11px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("↓ " + p.label, tip.x, tip.y + 14 + 10 * f);
      }
      ctx.restore();
      continue;
    } else if (p.kind === "bridge") {
      ctx.strokeStyle = cv.hot[0];
      ctx.lineWidth = 1.6;
      for (const s of [1, 0.65]) {
        ctx.beginPath();
        ctx.ellipse(bottom.x, bottom.y, 40 * f * s, 21 * f * s, 0, 0, 7);
        ctx.stroke();
      }
      const r = 5 + 9 * f;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y - r);
      ctx.lineTo(top.x + r, top.y);
      ctx.lineTo(top.x, top.y + r);
      ctx.lineTo(top.x - r, top.y);
      ctx.closePath();
      ctx.stroke();
    } else if (p.kind === "solidify") {
      ctx.strokeStyle = cv.hot[0];
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(bottom.x, bottom.y, 38 * f, 20 * f, 0, 0, 7);
      ctx.stroke();
    } else {
      ctx.strokeStyle = cv.accent;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(bottom.x, bottom.y, 36 * f, 19 * f, 0, 0, 7);
      ctx.stroke();
    }
    const label = p.label || (p.from != null && Math.round(c.height - p.from) !== 0 ? (c.height - p.from > 0 ? "+" : "") + Math.round(c.height - p.from) : "");
    if (label) {
      ctx.globalAlpha = 1 - f * 0.75;
      ctx.fillStyle = p.kind === "checkin" ? cv.edge : p.kind === "burn" ? cv.monument[0] : cv.accent;
      ctx.font = "600 11px system-ui";
      ctx.textAlign = "left";
      ctx.fillText(label, top.x + 8, top.y - 14 - 18 * f);
    }
    ctx.restore();
  }
  cv.pulses = keep;
  return keep.length > 0;
}
function drawOverlays(cv, time) {
  const ctx = cv.ctx;
  ctx.save();
  const inF = (c) => c && (!cv.filter || cv.filter.has(c)) && !cv.metricOf?.(c)?.hidden;
  const activeVis = inF(cv.activeWalk) ? cv.activeWalk : null;
  const selectedVis = inF(cv.selected) ? cv.selected : null;
  const target = cv.hovered || selectedVis || activeVis;
  cv.districtHits = [];
  cv.courtHits = [];
  const roof = (a) => cv.project(a.x, a.y, cv.metricOf ? cv.metricOf(a).height : a.height);
  const arc = (a, b, color) => {
    const p = roof(a), q = roof(b), lift = Math.min(95, Math.abs(p.x - q.x) / 3 + 18);
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo((p.x + q.x) / 2, Math.min(p.y, q.y) - lift, q.x, q.y);
    ctx.stroke();
  };
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  if (target?.duplicate) {
    const group2 = cv.map.duplicates.find((g) => g[0].id === target.id);
    if (group2) {
      for (const a of group2) if (a !== target) arc(target, a, cv.ink + "99");
    }
  }
  if (cv.trail.length && activeVis && cv.trail.at(-1) !== activeVis) arc(cv.trail.at(-1), activeVis, cv.accent);
  ctx.setLineDash([]);
  if (cv.trail.length > 1) {
    const trailRoofs = cv.trail.map(roof);
    cv.path(cv.trail.map((a) => cv.project(a.x, a.y)), null, cv.edge, false);
    ctx.save();
    ctx.lineWidth = cv.playMode ? 1.1 + (cv.flowTier || 0) * 0.35 : 1;
    if (cv.playMode && (cv.flowTier || 0) >= 2) {
      ctx.shadowColor = cv.accent;
      ctx.shadowBlur = 4 + cv.flowTier * 2;
    }
    cv.path(trailRoofs, null, cv.accent, false);
    ctx.restore();
    ctx.fillStyle = cv.accent;
    for (const p of trailRoofs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, 7);
      ctx.fill();
    }
  }
  let anim = false;
  if (cv.goalCelebrate) {
    const rawF = (time - cv.goalCelebrate.start) / 1400;
    if (rawF >= 1 || !cv.trail.length) cv.goalCelebrate = null;
    else {
      anim = true;
      const f = clamp(rawF, 0, 1);
      const idx = f * (cv.trail.length - 1), lo = Math.floor(idx), hi = Math.min(cv.trail.length - 1, lo + 1);
      const p0 = roof(cv.trail[lo]), p1 = roof(cv.trail[hi]), t0 = idx - lo;
      const sx = p0.x + (p1.x - p0.x) * t0, sy = p0.y + (p1.y - p0.y) * t0;
      ctx.save();
      ctx.strokeStyle = cv.hot[0];
      ctx.fillStyle = cv.hot[0];
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(sx, sy, 12, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (cv.ghostPreview?.bridgeTargets?.length) {
    const gp = cv.ghostPreview;
    const gRoof = cv.project(gp.x, gp.y, gp.height || 11);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.25;
    for (const a of gp.bridgeTargets) {
      const q = roof(a), lift = Math.min(95, Math.abs(gRoof.x - q.x) / 3 + 18);
      ctx.strokeStyle = cv.hot[0] + "99";
      ctx.beginPath();
      ctx.moveTo(gRoof.x, gRoof.y);
      ctx.quadraticCurveTo((gRoof.x + q.x) / 2, Math.min(gRoof.y, q.y) - lift, q.x, q.y);
      ctx.stroke();
    }
    ctx.restore();
  }
  const bridgeLabels = [];
  if (target?.links.length) {
    const neighbors = collectBridgeNeighbors(target, cv.map, {
      verifiedBridges: cv.verifiedBridges,
      metricOf: cv.metricOf ? (a) => cv.metricOf(a) : null,
      limit: 12
    });
    const targetRoof = roof(target), focus = cv.bridgeFocus;
    for (let i = 0; i < neighbors.length; i++) {
      const { card: a, sharedLinks, verified } = neighbors[i];
      const isFocus = focus === a;
      const q = roof(a), lift = Math.min(95, Math.abs(targetRoof.x - q.x) / 3 + 18);
      const cx = (targetRoof.x + q.x) / 2, cy0 = Math.min(targetRoof.y, q.y) - lift;
      const mx = (targetRoof.x + q.x) / 2, my = 0.25 * targetRoof.y + 0.5 * cy0 + 0.25 * q.y;
      ctx.save();
      if (focus && !isFocus) ctx.globalAlpha = 0.25;
      if (isFocus || verified) {
        ctx.setLineDash([]);
        ctx.lineWidth = isFocus ? 2.4 : 1.7;
        ctx.strokeStyle = cv.hot[0];
        ctx.beginPath();
        ctx.moveTo(targetRoof.x, targetRoof.y);
        ctx.quadraticCurveTo(cx, cy0, q.x, q.y);
        ctx.stroke();
        ctx.fillStyle = cv.hot[0];
        ctx.beginPath();
        ctx.moveTo(mx, my - 3.5);
        ctx.lineTo(mx + 3.5, my);
        ctx.lineTo(mx, my + 3.5);
        ctx.lineTo(mx - 3.5, my);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = cv.accent + "77";
        ctx.beginPath();
        ctx.moveTo(targetRoof.x, targetRoof.y);
        ctx.quadraticCurveTo(cx, cy0, q.x, q.y);
        ctx.stroke();
      }
      ctx.fillStyle = isFocus || verified ? cv.hot[0] : cv.accent;
      ctx.beginPath();
      ctx.arc(q.x, q.y, isFocus ? 4 : 2.2, 0, 7);
      ctx.fill();
      ctx.restore();
      if ((isFocus || i < 2 && cv.zoom >= 0.9 && !cv.drag) && sharedLinks[0]) {
        bridgeLabels.push({ x: mx, y: my - 11, text: `[[${sharedLinks[0]}]]`, hot: isFocus || verified });
      }
    }
  }
  drawMultiSelectArcs(cv, roof);
  if (target?.depth > 0 && !cv.xray) {
    const d = cv.foundationDepthAt ? cv.foundationDepthAt(target, time) : target.depth;
    const top = cv.rect(target.x, target.y, target.size * 0.86, target.size * 0.86, 0);
    const bot = cv.rect(target.x, target.y, target.size * 0.68, target.size * 0.68, -d);
    ctx.save();
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 2]);
    cv.path(bot, cv.root[1] + "aa", cv.accent);
    for (let i = 0; i < 4; i++) cv.path([top[i], bot[i]], null, cv.accent, false);
    cv.path(top, null, cv.accent);
    ctx.restore();
  }
  if (drawPulses(cv, time)) anim = true;
  ctx.font = "500 11px system-ui";
  ctx.textAlign = "center";
  const labels = [];
  const label = (p, text, primary, stroke = null) => {
    const w = (cv.measureLabel ? cv.measureLabel(text) : ctx.measureText(text).width) + 16;
    const x = clamp(p.x, w / 2 + 3, cv.width - w / 2 - 3);
    const y = clamp(p.y, 13, cv.height - 13);
    if (p.x < 0 || p.x > cv.width || p.y > cv.height || p.y < 0) return null;
    if (labels.some((l) => Math.abs(l.y - y) < 23 && Math.abs(l.x - x) < (l.w + w) / 2 + 5)) return null;
    labels.push({ x, y, w });
    ctx.fillStyle = primary ? cv.accent : cv.paper + "ed";
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 10, w, 20, 4);
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.fillStyle = primary ? cv.paper : cv.ink;
    ctx.fillText(text, x, y + 4);
    return { x: x - w / 2, y: y - 10, w, h: 20 };
  };
  const short = (s) => s.length > 16 ? s.slice(0, 15) + "…" : s;
  const labelCard = (c) => {
    const p = roof(c), x = p.x + (p.x < cv.width / 2 ? 48 : -48), y = p.y < 72 ? p.y + 49 : p.y - 49;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.bezierCurveTo(p.x, (p.y + y) / 2, x, (p.y + y) / 2, x, y);
    ctx.strokeStyle = cv.accent;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, 7);
    ctx.fillStyle = cv.accent;
    ctx.fill();
    const tag = c.draft ? ` · ${t("mapDraftCat")}` : (c.stage >= 1 && c.height > PILLAR_BASE_HEIGHT ? ` · ${stageLabel(c.stage)}` : "") + (c.tutorCount > 0 ? ` · ${t("mapAssetsTutored", { n: c.tutorCount })}` : "");
    label({ x, y }, short(c.court) + tag, true);
  };
  if (cv.hovered && cv.hoverCardActive) {
    const p = roof(cv.hovered);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, 7);
    ctx.fillStyle = cv.accent;
    ctx.fill();
    const pin = selectedVis || activeVis;
    if (pin && pin !== cv.hovered) labelCard(pin);
  } else if (target) labelCard(target);
  const labelDists = [...cv.map.districts].sort((a, b) => Number(b === cv.focusedDistrict || b === cv.hoveredDistrict) - Number(a === cv.focusedDistrict || a === cv.hoveredDistrict) || Number((b.active || 0) > 0) - Number((a.active || 0) > 0) || b.count - a.count);
  for (const d of labelDists) {
    const distHidden = cv.filteredDistricts ? !cv.filteredDistricts.has(d) : cv.filter && !d.cards.some((a) => cv.filter.has(a));
    if (distHidden) continue;
    const small = d.w * d.h * cv.scale ** 2 < 2900;
    if (small && !(d.active > 0) && d !== cv.focusedDistrict && d !== cv.hoveredDistrict) continue;
    const lm = d.landmark && (!cv.filter || cv.filter.has(d.landmark)) && !cv.metricOf?.(d.landmark)?.hidden ? d.landmark : null;
    if (lm) {
      const lmBase = cv.project(lm.x, lm.y, lm.height), lmTip = cv.project(lm.x, lm.y, lm.height + 15);
      ctx.save();
      ctx.strokeStyle = cv.accent;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(lmBase.x, lmBase.y);
      ctx.lineTo(lmTip.x, lmTip.y);
      ctx.stroke();
      ctx.fillStyle = cv.hot[0];
      ctx.beginPath();
      ctx.moveTo(lmTip.x, lmTip.y - 4);
      ctx.lineTo(lmTip.x + 3.2, lmTip.y);
      ctx.lineTo(lmTip.x, lmTip.y + 4);
      ctx.lineTo(lmTip.x - 3.2, lmTip.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
    const pinBase = cv.project(cx, cy, 0), pinTip = cv.project(cx, cy, 14);
    const formal = d.count - (d.drafts || 0);
    const zoneMark = cv.boundaryMode ? d.boundaryZone === "novice_cliff" ? " ⚑⚠" : d.boundaryZone === "cliff" ? " ⚠" : d.boundaryZone === "watchtower" ? ` 🗼×${d.watchtowers || 0}` : d.boundaryZone === "sovereign" ? d.sovereignPolicy === "redline" ? " 🛡⚑" : " 🛡" : "" : "";
    const stat = (d.active ? `${d.active}/${formal}` : String(formal)) + (d.helpedHits ? ` ★${d.helpedHits}` : "") + (d.drafts ? ` +${d.drafts}` : "") + zoneMark;
    const hotDist = d === cv.hoveredDistrict || d === cv.focusedDistrict;
    const box = small ? null : label({ x: pinTip.x, y: pinTip.y - 12 }, "◇ " + short(d.name) + "  " + stat, hotDist && d === cv.focusedDistrict, hotDist ? cv.accent : null);
    if (box) {
      ctx.save();
      ctx.strokeStyle = hotDist ? cv.accent : cv.edge;
      ctx.lineWidth = hotDist ? 1.3 : 0.9;
      ctx.beginPath();
      ctx.moveTo(pinBase.x, pinBase.y);
      ctx.lineTo(pinTip.x, pinTip.y);
      ctx.stroke();
      ctx.restore();
      cv.districtHits.push({ d, ...box });
    } else if (d.active > 0 && pinTip.x >= 0 && pinTip.x <= cv.width && pinTip.y >= 0 && pinTip.y <= cv.height) {
      ctx.save();
      ctx.fillStyle = cv.hot[0];
      ctx.strokeStyle = cv.accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pinTip.x, pinTip.y, 3.5, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (!small && cv.zoom > 1.55 && !cv.drag) for (const r of d.courts) {
      if (r.w * r.h * cv.scale ** 2 > 11e3 && r.name !== d.name) {
        const hotCourt = r === cv.hoveredCourt || r === cv.focusedCourt;
        const cbox = label(cv.project(r.x + r.w / 2, r.y + r.h / 2, 7), short(r.name), r === cv.focusedCourt, hotCourt ? cv.accent : null);
        if (cbox) cv.courtHits.push({ d, r, ...cbox });
      }
    }
  }
  for (const bl of bridgeLabels) label({ x: bl.x, y: bl.y }, short(bl.text), false, bl.hot ? cv.hot[0] : cv.accent + "88");
  drawMultiSelectBadges(cv, roof, label);
  if (cv.hoveredEmpty) {
    const pref = cv.hoveredEmpty.lit ? "🔦 " : "□ ";
    label({ x: cv.hoveredEmpty.x, y: cv.hoveredEmpty.y - 18 }, pref + short(cv.hoveredEmpty.name) + " · " + t(cv.hoveredEmpty.lit ? "mapSpotlightActive" : "mapEmptySlot"), false, cv.accent);
  }
  for (const e of cv.emptyHits || []) {
    if (e.lit && e !== cv.hoveredEmpty) label({ x: e.x, y: e.y - 16 }, "🔦 " + short(e.name), false, cv.accent);
  }
  const pv = cv.project(cv.pivot.x, cv.pivot.y);
  ctx.strokeStyle = cv.accent;
  ctx.beginPath();
  ctx.ellipse(pv.x, pv.y, 10, 6, 0, 0, 7);
  ctx.stroke();
  if (cv.drag) {
    cv.path([pv, { x: pv.x, y: pv.y - 75 }], null, cv.accent, false);
    label({ x: pv.x, y: pv.y - 81 }, Math.round(cv.angle * 180 / Math.PI) + "°", true);
  }
  ctx.restore();
  return anim;
}
function drawRuler(cv) {
  const ctx = cv.ctx;
  cv.rail = [];
  cv.rulerHits = [];
  if (cv.height < 220 || cv.width < 400) return;
  ctx.save();
  const inF = (c) => c && (!cv.filter || cv.filter.has(c)) && !cv.metricOf?.(c)?.hidden;
  const activeVis = inF(cv.activeWalk) ? cv.activeWalk : null, selectedVis = inF(cv.selected) ? cv.selected : null;
  const showPred = Boolean(cv.predictions && activeVis);
  const hasDepth = cv.xray || (cv.map.tutoredCount != null ? cv.map.tutoredCount > 0 : cv.map.cards.some((c) => c.depth > 0));
  const y = hasDepth ? Math.min(cv.height * 0.56, cv.height - 96) : cv.height / 2 + 78;
  const k = 2.55, maxDown = hasDepth ? Math.min(88, Math.max(40, cv.height - y - 16)) : 0;
  ctx.font = "10px system-ui";
  ctx.textAlign = "right";
  ctx.fillStyle = cv.paper + "cc";
  ctx.beginPath();
  ctx.roundRect(4, y - 196, showPred ? 132 : 50, 211 + maxDown, 6);
  ctx.fill();
  cv.path([{ x: 46, y: y + maxDown }, { x: 46, y: y - 181 }], null, cv.edge, false);
  for (const [days, h0] of RULER_DAY_TICKS) {
    const v = y - h0 * k;
    const hotR = cv.hoveredRuler === days || cv.activeRulerDays === days;
    cv.rulerHits.push({ days, x: 4, y: v - 9, w: 46, h: 18 });
    if (hotR) {
      ctx.fillStyle = cv.accent;
      ctx.beginPath();
      ctx.roundRect(6, v - 8, 30, 15, 4);
      ctx.fill();
    }
    cv.path([{ x: hotR ? 36 : 38, y: v }, { x: hotR ? 52 : 49, y: v }], null, hotR ? cv.accent : cv.ink, false);
    ctx.fillStyle = hotR ? cv.paper : cv.ink;
    ctx.fillText(days + "d", 34, v + 3);
  }
  const active = cv.hovered || selectedVis || activeVis;
  const activeM = active && cv.metricOf ? cv.metricOf(active) : active;
  if (active && !active.draft && activeM.height > PILLAR_BASE_HEIGHT) {
    const av = y - activeM.height * k;
    ctx.fillStyle = cv.accent;
    ctx.beginPath();
    ctx.arc(46, av, 3.2, 0, 7);
    ctx.fill();
    if (!showPred && activeM.record?.s) {
      const ds = activeM.record.s < 1 ? "<1d" : Math.round(activeM.record.s) + "d";
      ctx.save();
      ctx.textAlign = "left";
      ctx.fillStyle = cv.accent;
      ctx.fillText(ds, 53, av + 3);
      ctx.restore();
    }
  }
  if (hasDepth && maxDown > 24) {
    const kDown = maxDown / 46;
    for (const [n, d0] of RULER_DEPTH_TICKS) {
      const v = y + d0 * kDown;
      cv.path([{ x: 38, y: v }, { x: 49, y: v }], null, cv.accent, false);
      ctx.fillStyle = cv.accent;
      ctx.fillText("↓" + n, 34, v + 3);
    }
    if (active?.depth > 0) {
      const v = y + active.depth * kDown;
      ctx.fillStyle = cv.accent;
      ctx.beginPath();
      ctx.arc(46, v, 3.5, 0, 7);
      ctx.fill();
    }
  }
  if (!showPred) {
    ctx.restore();
    return;
  }
  ctx.textAlign = "center";
  let last = y + 13;
  if (cv._predRef !== cv.predictions) {
    const norm = ([ease, val]) => [ease, typeof val === "number" ? { h: val, ivl: 0, label: String(ease) } : val];
    cv._predRef = cv.predictions;
    cv._predEntries = Object.entries(cv.predictions).map(norm).sort((a, b) => a[1].h - b[1].h);
  }
  const entries = cv._predEntries;
  for (const [ease, pred] of entries) {
    const v = y - pred.h * k;
    last = Math.min(last - 22, Math.max(v, y - 182 + (entries.length - cv.rail.length - 1) * 22));
    const px = 56, pw = 74, ph = 18;
    cv.path([{ x: 46, y: v }, { x: px, y: last }], null, cv.accent, false);
    cv.rail.push({ x: px, y: last - ph / 2, w: pw, h: ph, ease: +ease });
    ctx.fillStyle = cv.hint === +ease ? cv.accent : cv.ink;
    ctx.beginPath();
    ctx.roundRect(px, last - ph / 2, pw, ph, 5);
    ctx.fill();
    const dayStr = pred.ivl > 0 ? ` · ${pred.ivl < 1 ? "<1d" : Math.round(pred.ivl) + "d"}` : "";
    ctx.fillStyle = cv.paper;
    ctx.fillText(`${ease} ${pred.label}${dayStr}`, px + pw / 2, last + 3.5);
  }
  ctx.restore();
}

// src/ui/pool-map-canvas.js
var tilt = 33 * Math.PI / 180;
var sin = Math.sin(tilt);
var cos = Math.cos(tilt);
var distance = 1120;
var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
var CENTER_X = 0.51;
var CENTER_Y = 0.435;
var PoolMapCanvas = class {
  constructor(host, onPick, onHover, onDistrict) {
    this.el = host.createEl("canvas", { attr: { "aria-label": t("mapHelp"), tabindex: "0" } });
    this.ctx = this.el.getContext("2d", { alpha: false });
    this.win = host.ownerDocument.defaultView;
    this.onPick = onPick;
    this.onHover = onHover;
    this.onDistrict = onDistrict;
    this.pointers = /* @__PURE__ */ new Map();
    this.hits = [];
    this.districtHits = [];
    this.courtHits = [];
    this.emptyHits = [];
    this.rail = [];
    this.rulerHits = [];
    this.trail = [];
    this.pulses = [];
    this._textW = /* @__PURE__ */ new Map();
    this._cursor = "";
    this._palDirty = true;
    this._disposed = false;
    this.uiTheme = "default";
    this.playMode = true;
    this.flowTier = 0;
    this.xray = false;
    this.alphaMode = false;
    this.follow = false;
    this.timeState = null;
    this.ghostPreview = null;
    this.shallowHighlight = false;
    this.verifiedBridges = null;
    this.spotlights = /* @__PURE__ */ new Set();
    this.boundaryMode = false;
    this.healthMode = false;
    this.hoveredDistrict = this.hoveredCourt = this.hoveredEmpty = this.focusedDistrict = this.focusedCourt = this.cameraAnim = null;
    this.legendHighlight = this.bridgeFocus = this.hoveredRuler = this.activeRulerDays = this.multiSelected = this.multiSelectedSet = null;
    this._legendXray = this._legendShallow = this.hoverCardActive = this.bridgePreviewHover = this._selectDown = false;
    this._camSig = "";
    this._spaceHeld = false;
    this._suppressCtx = false;
    this.panDrag = false;
    this._panBtn = 0;
    this.reset();
    this.bind();
    this.resize = new this.win.ResizeObserver(() => this.invalidate());
    this.resize.observe(host);
  }
  dispose() {
    this._disposed = true;
    this.resize?.disconnect();
    this.win?.cancelAnimationFrame(this.frame);
    this.frame = null;
    if (this.win?.removeEventListener) {
      this.win.removeEventListener("keydown", this._onKeyDown);
      this.win.removeEventListener("keyup", this._onKeyUp);
      this.win.removeEventListener("blur", this._onBlur);
    }
    if (this.el) {
      this.el.removeEventListener?.("wheel", this._onWheel);
      this.el.removeEventListener?.("contextmenu", this._onCtx);
      this.el.onpointerdown = this.el.onpointermove = this.el.onpointerleave = null;
      this.el.onpointerup = this.el.onpointercancel = this.el.onlostpointercapture = this.el.ondblclick = null;
      this.el.width = 0;
      this.el.height = 0;
      this.el.remove();
    }
    this.pointers?.clear();
    this._textW?.clear();
    this.hits = [];
    this.districtHits = [];
    this.courtHits = [];
    this.emptyHits = [];
    this.rail = [];
    this.rulerHits = [];
    this.trail = [];
    this.pulses = [];
    this.map = this.sorted = this.order = this.filter = this.filteredDistricts = this.timeState = this.ghostPreview = null;
    this.selected = this.hovered = this.activeWalk = this.hoveredDistrict = this.hoveredCourt = this.hoveredEmpty = this.focusedDistrict = this.focusedCourt = this.cameraAnim = null;
    this.predictions = this.verifiedBridges = this.spotlights = this.legendHighlight = this.bridgeFocus = this.hoveredRuler = this.activeRulerDays = this.multiSelected = this.multiSelectedSet = null;
    this.onPick = this.onHover = this.onDistrict = this.onCourt = this.onCameraChange = this.onFollowChange = this.onEmptyClick = this.onRulerHover = this.onRulerClick = this.onContextMenu = this._onWheel = null;
  }
  setTheme(theme) {
    const next = normalizeTheme(theme);
    if (this.uiTheme !== next) {
      this.uiTheme = next;
      this.refreshTheme();
    }
  }
  refreshTheme() {
    this._palDirty = true;
    this._textW?.clear();
    this.invalidate();
  }
  measureLabel(text) {
    if (!this._textW) return this.ctx.measureText(text).width;
    let w = this._textW.get(text);
    if (w == null) {
      if (this._textW.size >= 512) this._textW.clear();
      w = this.ctx.measureText(text).width;
      this._textW.set(text, w);
    }
    return w;
  }
  reset(animate = false) {
    this.focusedDistrict = this.focusedCourt = null;
    if (animate && !reducedMotion() && this.width && this.height && this.win?.performance) {
      const delta = Math.atan2(Math.sin(-0.48 - this.angle), Math.cos(-0.48 - this.angle));
      this.pivot = { x: 0, y: 0 };
      this.cameraAnim = {
        start: this.win.performance.now(),
        dur: 340,
        fullReset: true,
        from: { zoom: this.zoom, panX: this.panX, panY: this.panY, tx: this.tx, ty: this.ty, angle: this.angle },
        to: { zoom: 1, panX: 0, panY: 0, tx: 0, ty: 0, angle: this.angle + delta }
      };
      this.invalidate();
      return;
    }
    this.cameraAnim = null;
    this.angle = -0.48;
    this.zoom = 1;
    this.tx = this.ty = this.panX = this.panY = 0;
    this.pivot = { x: 0, y: 0 };
    this.invalidate();
  }
  animateAngle(targetAngle) {
    const delta = Math.atan2(Math.sin(targetAngle - this.angle), Math.cos(targetAngle - this.angle));
    if (Math.abs(delta) < 1e-4) return;
    if (reducedMotion() || !this.win?.performance) {
      this.rotate(delta);
      return;
    }
    this.cameraAnim = {
      start: this.win.performance.now(),
      dur: 280,
      pivotRotate: { x: this.pivot.x, y: this.pivot.y, a0: this.angle, tx0: this.tx, ty0: this.ty, delta }
    };
    this.invalidate();
  }
  saveCamera() {
    return { angle: this.angle, zoom: this.zoom, tx: this.tx, ty: this.ty, panX: this.panX, panY: this.panY, pivot: { x: this.pivot.x, y: this.pivot.y } };
  }
  restoreCamera(cam) {
    if (!cam) return;
    this.cameraAnim = null;
    Object.assign(this, { angle: cam.angle ?? -0.48, zoom: cam.zoom ?? 1, tx: cam.tx ?? 0, ty: cam.ty ?? 0, panX: cam.panX ?? 0, panY: cam.panY ?? 0, pivot: cam.pivot ? { x: cam.pivot.x, y: cam.pivot.y } : { x: 0, y: 0 } });
    this.invalidate();
  }
  invalidate() {
    if (!this._disposed && !this.frame) this.frame = this.win.requestAnimationFrame((time) => {
      this.frame = null;
      if (!this._disposed && this.map) this.draw(time);
    });
  }
  addPulse(pulse) {
    this.pulses.push({ ...pulse, start: pulse.start ?? this.win.performance.now() });
    this.invalidate();
  }
  // Rotate in camera space around a ground point. Moving the pivot alone never moves the scene.
  rotate(by) {
    const { x, y } = this.pivot, a = this.angle, b = a + by;
    this.tx += x * (Math.cos(a) - Math.cos(b)) - y * (Math.sin(a) - Math.sin(b));
    this.ty += x * (Math.sin(a) - Math.sin(b)) + y * (Math.cos(a) - Math.cos(b));
    this.angle = b;
    this.invalidate();
  }
  updateCenter() {
    this.cx = this.width * CENTER_X + this.panX;
    this.cy = this.height * CENTER_Y + this.panY;
  }
  baseScale(w = this.width, h = this.height) {
    return Math.min((w - Math.min(90, w * 0.1)) / (this.map.w * 1.29), h / (this.map.w * 0.83 + 60));
  }
  magnify(factor, x = this.width / 2, y = this.height / 2, { clearFocus = true } = {}) {
    if (!this.width || !this.height) return;
    this.cameraAnim = null;
    if (clearFocus) this.focusedDistrict = this.focusedCourt = null;
    this.updateCenter();
    const z = clamp(this.zoom * factor, 0.45, 9);
    this.panX += (x - this.cx) * (1 - z / this.zoom);
    this.panY += (y - this.cy) * (1 - z / this.zoom);
    this.zoom = z;
    this.invalidate();
  }
  focus(c, movePivot = true) {
    if (!c || !this.scale) return;
    this.updateCenter();
    const p = this.project(c.x, c.y, c.height);
    if (!movePivot && p.x >= 28 && p.x <= this.width - 28 && p.y >= 28 && p.y <= this.height - 28) return;
    this.animateTo(c.x, c.y, (c.height || 0) * 0.35, this.zoom, { movePivot });
  }
  animateTo(wx, wy, wz, targetZoom, { movePivot = true } = {}) {
    if (movePivot) this.pivot = { x: wx, y: wy };
    const width = this.el?.clientWidth || this.width, height = this.el?.clientHeight || this.height;
    if (!width || !height) {
      this.zoom = targetZoom;
      this.invalidate();
      return;
    }
    this.width = width;
    this.height = height;
    const targetScale = this.baseScale(width, height) * targetZoom;
    const ca = Math.cos(this.angle), sa = Math.sin(this.angle);
    const u = ca * wx - sa * wy + this.tx, v = sa * wx + ca * wy + this.ty;
    const k = targetScale * distance / Math.max(120, distance - v * cos - wz * sin);
    const targetPanX = width / 2 - width * CENTER_X - u * k;
    const targetPanY = height / 2 - height * CENTER_Y - (v * sin - wz * cos) * k;
    if (reducedMotion()) {
      this.cameraAnim = null;
      this.zoom = targetZoom;
      this.panX = targetPanX;
      this.panY = targetPanY;
      this.invalidate();
      return;
    }
    this.cameraAnim = {
      start: this.win.performance.now(),
      dur: 320,
      from: { zoom: this.zoom, panX: this.panX, panY: this.panY },
      to: { zoom: targetZoom, panX: targetPanX, panY: targetPanY }
    };
    this.invalidate();
  }
  focusDistrict(d, allowToggle = true) {
    if (!d || !this.map) return;
    const toggleBack = allowToggle && this.focusedDistrict === d && !this.focusedCourt;
    this.focusedDistrict = toggleBack ? null : d;
    this.focusedCourt = null;
    const wx = toggleBack ? 0 : d.x + d.w / 2, wy = toggleBack ? 0 : d.y + d.h / 2;
    const span = Math.max(d.w, d.h * 1.45);
    const targetZoom = toggleBack ? 1 : clamp(this.map.w / Math.max(48, span) * 0.76, 1.35, 6.5);
    this.animateTo(wx, wy, 0, targetZoom);
  }
  focusCourt(d, r, allowToggle = true) {
    if (!r || !this.map) return;
    if (allowToggle && this.focusedCourt === r) {
      this.focusDistrict(d, false);
      return;
    }
    this.focusedDistrict = d || null;
    this.focusedCourt = r;
    const span = Math.max(r.w, r.h * 1.45);
    const targetZoom = clamp(this.map.w / Math.max(32, span) * 0.68, 2.2, 7.5);
    this.animateTo(r.x + r.w / 2, r.y + r.h / 2, 0, targetZoom);
  }
  focusBounds(items) {
    if (!items?.length || !this.map) {
      this.reset(true);
      return;
    }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const it of items) {
      if (it.w != null) {
        x0 = Math.min(x0, it.x);
        y0 = Math.min(y0, it.y);
        x1 = Math.max(x1, it.x + it.w);
        y1 = Math.max(y1, it.y + it.h);
      } else {
        const s = (it.size || 12) * 1.5;
        x0 = Math.min(x0, it.x - s);
        y0 = Math.min(y0, it.y - s);
        x1 = Math.max(x1, it.x + s);
        y1 = Math.max(y1, it.y + s);
      }
    }
    this.focusedDistrict = this.focusedCourt = null;
    const span = Math.max(x1 - x0, (y1 - y0) * 1.45);
    const targetZoom = clamp(this.map.w / Math.max(48, span) * 0.78, 1.15, 6.5);
    this.animateTo((x0 + x1) / 2, (y0 + y1) / 2, 0, targetZoom);
  }
  focusCardClose(c) {
    if (!c || !this.map) return;
    const targetZoom = clamp(this.zoom >= 2.8 ? this.zoom : 3.4, 2.6, 6.5);
    this.animateTo(c.x, c.y, (c.height || 0) * 0.35, targetZoom);
  }
  project(x, y, z = 0) {
    const u = this.ca * x - this.sa * y + this.tx, v = this.sa * x + this.ca * y + this.ty;
    const k = this.scale * distance / Math.max(120, distance - v * cos - z * sin);
    return { x: this.cx + u * k, y: this.cy + (v * sin - z * cos) * k, k };
  }
  ground(x, y) {
    const h = (y - this.cy) / this.scale;
    const v = h * distance / Math.max(40, distance * sin + h * cos);
    const u = (x - this.cx) * (distance - v * cos) / distance / this.scale - this.tx;
    const { w, h: height } = this.map;
    return {
      x: clamp(this.ca * u + this.sa * (v - this.ty), -w / 2, w / 2),
      y: clamp(this.ca * (v - this.ty) - this.sa * u, -height / 2, height / 2)
    };
  }
  pick(x, y) {
    let nearest, best = 7;
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const { c, top, bottom, r } = this.hits[i];
      const margin = r + best;
      if (x < top.x - margin && x < bottom.x - margin) continue;
      if (x > top.x + margin && x > bottom.x + margin) continue;
      if (y < top.y - margin || y > bottom.y + margin) continue;
      const s = clamp((y - top.y) / (bottom.y - top.y || 1), 0, 1);
      const d = Math.hypot(x - top.x - s * (bottom.x - top.x), (y - top.y - s * (bottom.y - top.y)) / sin);
      if (d <= r) return c;
      if (d < best) {
        nearest = c;
        best = d;
      }
    }
    return nearest;
  }
  bind() {
    const el = this.el, pts = this.pointers;
    const point = (e) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const span = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const railAt = (p) => this.rail.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    const rulerAt = (p) => (this.rulerHits || []).find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    const distAt = (p) => this.districtHits.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    const courtAt = (p) => (this.courtHits || []).find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    const emptyAt = (p) => this.emptyHits.find((b) => Math.hypot(p.x - b.x, p.y - b.y) <= b.r);
    this._onWheel = (e) => {
      e.preventDefault();
      if (this.follow) {
        this.follow = false;
        this.onFollowChange?.(false);
      }
      const p = point(e);
      this.magnify(Math.exp(-e.deltaY * (e.ctrlKey ? 8e-3 : 2e-3)), p.x, p.y);
    };
    this._onCtx = (e) => {
      if (this._suppressCtx || this.panDrag && this._panBtn === 2) {
        e.preventDefault();
        this._suppressCtx = false;
        return;
      }
      if (this.onContextMenu && this.scale) {
        const p = point(e), dist = distAt(p), court = dist ? null : courtAt(p), card = dist || court ? null : this.pick(p.x, p.y);
        this.onContextMenu(e, { dist: dist?.d || null, court: court?.r || null, courtDist: court?.d || null, card: card || null, ground: this.ground(p.x, p.y) });
      }
    };
    this._onKeyDown = (e) => {
      if (e.code !== "Space" || e.target?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      this._spaceHeld = true;
      if (!this.drag && this._cursor !== "grab") {
        this._cursor = "grab";
        el.style.cursor = "grab";
      }
    };
    this._onKeyUp = (e) => {
      if (e.code === "Space") {
        this._spaceHeld = false;
        if (!this.drag) {
          this._cursor = "";
          el.style.cursor = "grab";
        }
      }
    };
    this._onBlur = () => {
      this._spaceHeld = false;
      this.panDrag = false;
    };
    this.win?.addEventListener?.("keydown", this._onKeyDown);
    this.win?.addEventListener?.("keyup", this._onKeyUp);
    this.win?.addEventListener?.("blur", this._onBlur);
    el.addEventListener("wheel", this._onWheel, { passive: false });
    el.addEventListener("contextmenu", this._onCtx);
    el.onpointerdown = (e) => {
      if (!this.scale || ![0, 1, 2].includes(e.button)) return;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
      const p = point(e);
      pts.set(e.pointerId, p);
      this.origin = p;
      this.drag = pts.size > 1;
      this.panDrag = e.button === 1 || e.button === 2 || e.shiftKey || this._spaceHeld;
      this._selectDown = e.button === 0 && (e.shiftKey || e.metaKey || e.ctrlKey) && !!this.pick(p.x, p.y);
      this._panBtn = e.button;
      this.moveAxis = !this.panDrag && span(p, this.project(this.pivot.x, this.pivot.y)) < 10;
    };
    el.onpointermove = (e) => {
      const p = point(e), last = pts.get(e.pointerId);
      if (!last) {
        if (e.pointerType === "touch" || pts.size) return;
        const rail = railAt(p), ruler = rail ? null : rulerAt(p), dist = rail || ruler ? null : distAt(p);
        const court = rail || ruler || dist ? null : courtAt(p);
        const emptySlot = rail || ruler || dist || court ? null : emptyAt(p);
        const c = rail || ruler || dist || court || emptySlot ? null : this.pick(p.x, p.y);
        const nextCursor = this._spaceHeld ? "grab" : rail || ruler || dist || court || emptySlot || c ? "pointer" : "grab";
        if (this._cursor !== nextCursor) {
          this._cursor = nextCursor;
          el.style.cursor = nextCursor;
        }
        const nextHint = rail?.ease ?? null, nextRuler = ruler?.days ?? null, nextDist = dist?.d ?? null, nextCourt = court?.r ?? null, nextEmpty = emptySlot ?? null, nextHover = c ?? null;
        let dirty = false, hoverEvt = false;
        if ((this.hint ?? null) !== nextHint) {
          this.hint = nextHint;
          dirty = true;
        }
        if ((this.hoveredRuler ?? null) !== nextRuler) {
          this.hoveredRuler = nextRuler;
          this.onRulerHover?.(nextRuler);
          dirty = true;
        }
        if ((this.hoveredDistrict ?? null) !== nextDist) {
          this.hoveredDistrict = nextDist;
          dirty = hoverEvt = true;
        }
        if ((this.hoveredCourt ?? null) !== nextCourt) {
          this.hoveredCourt = nextCourt;
          dirty = hoverEvt = true;
        }
        if ((this.hoveredEmpty ?? null) !== nextEmpty) {
          this.hoveredEmpty = nextEmpty;
          dirty = true;
        }
        if ((this.hovered ?? null) !== nextHover) {
          this.hovered = nextHover;
          dirty = hoverEvt = true;
        }
        if (hoverEvt) this.onHover?.(this.hovered);
        if (dirty) this.invalidate();
        return;
      }
      if (!this.drag && span(this.origin, p) < (this._selectDown ? 7 : 4)) return;
      this.drag = true;
      this.cameraAnim = null;
      if (this.follow) {
        this.follow = false;
        this.onFollowChange?.(false);
      }
      pts.set(e.pointerId, p);
      if (pts.size === 2) {
        const other = [...pts.values()].find((x) => x !== p);
        const midX = (p.x + other.x) / 2, midY = (p.y + other.y) / 2;
        this.focusedDistrict = this.focusedCourt = null;
        this.panX += midX - (last.x + other.x) / 2;
        this.panY += midY - (last.y + other.y) / 2;
        this.magnify(span(other, p) / Math.max(1, span(other, last)), midX, midY);
      } else if (this.moveAxis) this.pivot = this.ground(p.x, p.y);
      else if (e.shiftKey || this.panDrag || this._spaceHeld) {
        this.focusedDistrict = this.focusedCourt = null;
        this.panX += p.x - last.x;
        this.panY += p.y - last.y;
        if (this._panBtn === 2) this._suppressCtx = true;
        if (this._cursor !== "grabbing") {
          this._cursor = "grabbing";
          el.style.cursor = "grabbing";
        }
      } else this.rotate((p.x - last.x) * 9e-3);
      this.invalidate();
    };
    el.onpointerleave = () => {
      const hadHover = !!(this.hovered || this.hint || this.hoveredRuler != null || this.hoveredDistrict || this.hoveredCourt || this.hoveredEmpty);
      const emitHover = !!(this.hovered || this.hoveredDistrict || this.hoveredCourt);
      const emitRuler = this.hoveredRuler != null;
      this.hovered = this.hint = this.hoveredRuler = this.hoveredDistrict = this.hoveredCourt = this.hoveredEmpty = null;
      if (emitRuler) this.onRulerHover?.(null);
      if (emitHover) this.onHover?.(null);
      if (hadHover) this.invalidate();
    };
    el.onpointerup = (e) => {
      if (!pts.delete(e.pointerId)) return;
      const p = point(e);
      if (!this.drag && e.button === 0) {
        const rail = railAt(p), ruler = rail ? null : rulerAt(p), dist = rail || ruler ? null : distAt(p);
        const court = rail || ruler || dist ? null : courtAt(p);
        const emptySlot = rail || ruler || dist || court ? null : emptyAt(p);
        const c = rail || ruler || dist || court || emptySlot ? null : this.pick(p.x, p.y);
        if (e.altKey) this.pivot = c ? { x: c.x, y: c.y } : this.ground(p.x, p.y);
        else if (rail) this.hint = this.hint === rail.ease ? null : rail.ease;
        else if (ruler) this.onRulerClick?.(ruler.days);
        else if (dist) {
          this.focusDistrict(dist.d, true);
          this.onDistrict?.(this.focusedDistrict);
        } else if (court) {
          this.focusCourt(court.d, court.r, true);
          this.onCourt?.(this.focusedDistrict, this.focusedCourt);
        } else if (emptySlot) this.onEmptyClick?.(emptySlot.name);
        else this.onPick?.(c || null, { shift: !!e.shiftKey, mod: !!(e.metaKey || e.ctrlKey) });
      }
      if (!pts.size) {
        this.drag = false;
        this.panDrag = false;
        this._selectDown = false;
      }
      this.invalidate();
    };
    el.onpointercancel = el.onlostpointercapture = (e) => {
      if (pts.delete(e.pointerId) && !pts.size) {
        this.drag = false;
        this.panDrag = false;
        this._selectDown = false;
        this.invalidate();
      }
    };
    el.ondblclick = (e) => {
      if (e.shiftKey || e.metaKey || e.ctrlKey) return;
      const p = point(e), dist = distAt(p), court = dist ? null : courtAt(p), c = dist || court ? null : this.pick(p.x, p.y);
      if (dist) {
        this.focusDistrict(dist.d, false);
        this.onDistrict?.(this.focusedDistrict);
      } else if (court) {
        this.focusCourt(court.d, court.r, false);
        this.onCourt?.(this.focusedDistrict, this.focusedCourt);
      } else if (c) {
        this.focusCardClose(c);
        this.onPick?.(c);
      } else {
        const g = this.ground(p.x, p.y);
        this.animateTo(g.x, g.y, 0, clamp(this.zoom * 1.75, 1.35, 6.5));
      }
    };
  }
  path(points, fill, stroke, close = true) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    if (close) ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  rect(x, y, w, h, z) {
    return corners.map(([i, j]) => this.project(x + i * w / 2, y + j * h / 2, z));
  }
  grid() {
    drawGrid(this);
  }
  floor() {
    drawFloor(this);
  }
  foundationDepthAt(c, time) {
    if (!this.pulses.length) return c.depth || 0;
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      if (p.card === c && p.fromDepth != null) {
        const f = clamp((time - p.start) / 650, 0, 1);
        if (f < 1) return c.depth + (p.fromDepth - c.depth) * Math.cos(f * 8) * Math.exp(-5 * f);
      }
    }
    return c.depth || 0;
  }
  metricOf(c) {
    if (!c || !this.timeState?.cards) return c;
    return this.timeState.cards.get(c.uid) || c;
  }
  pillarHeightAt(c, time) {
    const m = this.metricOf(c);
    if (this.timeState || !this.pulses.length) return m.solid;
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      if (p.card === c && p.from != null) {
        const f = clamp((time - p.start) / 650, 0, 1);
        if (f < 1) return m.height + (p.from - m.height) * Math.cos(f * 8) * Math.exp(-5 * f);
      }
    }
    return m.solid;
  }
  draw(time) {
    const el = this.el, ctx = this.ctx, ratio = Math.min(this.win.devicePixelRatio || 1, 2);
    const w = this.width = el.clientWidth, h = this.height = el.clientHeight;
    if (!w || !h) return;
    if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
    }
    let camMoving = false;
    if (this.cameraAnim) {
      const { start, dur, from, to, pivotRotate, fullReset } = this.cameraAnim;
      const t0 = clamp((time - start) / dur, 0, 1), ease = 1 - Math.pow(1 - t0, 3);
      if (pivotRotate) {
        const a = pivotRotate.a0 + pivotRotate.delta * ease;
        this.angle = a;
        this.tx = pivotRotate.tx0 + pivotRotate.x * (Math.cos(pivotRotate.a0) - Math.cos(a)) - pivotRotate.y * (Math.sin(pivotRotate.a0) - Math.sin(a));
        this.ty = pivotRotate.ty0 + pivotRotate.x * (Math.sin(pivotRotate.a0) - Math.sin(a)) + pivotRotate.y * (Math.cos(pivotRotate.a0) - Math.cos(a));
      } else {
        this.zoom = from.zoom + (to.zoom - from.zoom) * ease;
        this.panX = from.panX + (to.panX - from.panX) * ease;
        this.panY = from.panY + (to.panY - from.panY) * ease;
        if (fullReset) {
          this.tx = from.tx + (to.tx - from.tx) * ease;
          this.ty = from.ty + (to.ty - from.ty) * ease;
          this.angle = from.angle + (to.angle - from.angle) * ease;
        }
      }
      if (t0 >= 1) {
        if (fullReset) {
          this.angle = -0.48;
          this.zoom = 1;
          this.tx = this.ty = this.panX = this.panY = 0;
        }
        this.cameraAnim = null;
      } else camMoving = true;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    if (this._palDirty || !this._pal) {
      const pal = resolveMapPalette(this.uiTheme, !!el.closest?.(".theme-dark"));
      if (this._pal !== pal) {
        this._pal = pal;
        this.bgGlow = this.bgNebula = null;
        this.cyber = false;
        Object.assign(this, pal);
      }
      this._palDirty = false;
    }
    ctx.fillStyle = this.paper;
    ctx.fillRect(0, 0, w, h);
    if (this.bgGlow && typeof ctx.createRadialGradient === "function") {
      const r = Math.max(w, h) * 0.72, g = ctx.createRadialGradient(w * 0.52, h * 0.42, 0, w * 0.52, h * 0.42, r);
      g.addColorStop(0, this.bgGlow[0]);
      g.addColorStop(1, this.bgGlow[1]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      if (this.bgNebula) {
        const n = ctx.createRadialGradient(w * 0.16, h * 0.84, 0, w * 0.16, h * 0.84, r * 0.8);
        n.addColorStop(0, this.bgNebula);
        n.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = n;
        ctx.fillRect(0, 0, w, h);
      }
    }
    this.scale = this.baseScale(w, h) * this.zoom;
    this.updateCenter();
    this.ca = Math.cos(this.angle);
    this.sa = Math.sin(this.angle);
    if (this.sorted !== this.map || this.sortedAngle !== this.angle) {
      if (this.sorted !== this.map || !this.order) {
        this.sorted = this.map;
        this.order = this.map.cards.slice();
      }
      this.sortedAngle = this.angle;
      for (const c of this.order) c._z = c.x * this.sa + c.y * this.ca;
      this.order.sort((a, b) => a._z - b._z);
    }
    this.hits.length = 0;
    this.grid();
    drawFoundations(this, time);
    this.floor();
    for (const c of this.order) drawPillar(this, c, time);
    const ghostAnim = this.ghostPreview ? drawGhostPreview(this, time) : false;
    const anim = drawOverlays(this, time) || ghostAnim;
    drawRuler(this);
    const camSig = `${this.angle.toFixed(4)}|${this.zoom.toFixed(3)}|${this.panX.toFixed(1)}|${this.panY.toFixed(1)}|${w}x${h}`;
    if (camSig !== this._camSig) {
      this._camSig = camSig;
      this.onCameraChange?.();
    }
    if (anim || camMoving) this.invalidate();
  }
};

// src/ui/pool-map-hud.js
var import_obsidian16 = require("obsidian");

// src/ui/pool-map-nav.js
var import_obsidian15 = require("obsidian");

// src/core/think-loop.js
var EVAL_CUE_RE = /验收|红线|反例|必须检查|边界条件|什么时候会失效|什么情况下会出问题|\b(?:redline|check(?:list)?|verify|fails?\s+when|counterexample)\b/i;
var ANALYZE_CUE_RE = /区别|对比|vs\.?|原以为|误区|踩坑|容易混|纠错|≠|→|\b(?:contrast|difference\s+between|instead\s+of|pitfall|misconception)\b/i;
var normTopoTopic2 = (s) => String(s || "").trim().split("/").pop().toLowerCase();
function classifyCognitiveTier(card) {
  if (!card) return "remember";
  const tag = String(card.it?.typeTag || "").toLowerCase();
  if (tag === "#ct/check") return "evaluate";
  if (tag === "#ct/contrast" || tag === "#ct/correction") return "analyze";
  if (tag === "#ct/term") return "remember";
  const text = plain(cardText(card.it?.text || ""));
  if (EVAL_CUE_RE.test(text)) return "evaluate";
  if (ANALYZE_CUE_RE.test(text) || (card.record?.lapses || 0) >= 1 || (card.tutorCount || 0) >= 1) return "analyze";
  return "remember";
}
function summarizeCognitiveDepth(cards, metricOf = null) {
  let remember = 0, analyze = 0, evaluate = 0, taggedCount = 0;
  for (const c of cards || []) {
    const m = metricOf ? metricOf(c) : c;
    if (!c || c.draft || m?.hidden) continue;
    if (c.it?.typeTag) taggedCount++;
    const tier = classifyCognitiveTier(c);
    if (tier === "evaluate") evaluate++;
    else if (tier === "analyze") analyze++;
    else remember++;
  }
  const total = remember + analyze + evaluate;
  if (!total) return { remember: 0, analyze: 0, evaluate: 0, total: 0, taggedCount: 0, pctRemember: 0, pctAnalyze: 0, pctEvaluate: 0 };
  const pctEvaluate = Math.round(evaluate / total * 100);
  const pctAnalyze = Math.round(analyze / total * 100);
  const pctRemember = Math.max(0, 100 - pctEvaluate - pctAnalyze);
  return { remember, analyze, evaluate, total, taggedCount, pctRemember, pctAnalyze, pctEvaluate };
}
function applySovereignPolicies(map, sovereignZones = {}) {
  if (!map?.districts) return map;
  let aiAttributed = 0;
  if (!map._autoDebtTopics) map._autoDebtTopics = [...map.aiDebtTopics || []];
  const cliffSet = /* @__PURE__ */ new Set();
  const debtSet = new Set(map._autoDebtTopics);
  const addDebtTopics = (d) => {
    const dn = normTopoTopic2(d.name);
    if (dn.length >= 2) debtSet.add(dn);
    for (const court of d.courts || []) {
      const cn = normTopoTopic2(court.name);
      if (cn.length >= 2) debtSet.add(cn);
    }
  };
  for (const d of map.districts) {
    if (d._autoBoundaryZone === void 0) d._autoBoundaryZone = d.boundaryZone;
    aiAttributed += d.aiDensity || 0;
    const raw = sovereignZones?.[d.name];
    const policy = raw === "redline" || raw === "delegate" ? raw : "";
    d.sovereignPolicy = policy;
    const isNovice = (d.mature || 0) < 3 && (d.active || 0) < 5;
    d.noviceDistrict = isNovice;
    if (policy === "redline") {
      if ((d.aiDensity || 0) >= 3 && isNovice) {
        d.boundaryZone = "novice_cliff";
        cliffSet.add(d);
        addDebtTopics(d);
      } else if ((d.aiDensity || 0) >= 5 && (d.watchtowers || 0) === 0) {
        d.boundaryZone = "cliff";
        cliffSet.add(d);
        addDebtTopics(d);
      } else {
        d.boundaryZone = "sovereign";
      }
    } else if (policy === "delegate") {
      if ((d.aiDensity || 0) >= 5 && (d.watchtowers || 0) === 0) {
        d.boundaryZone = "cliff";
        cliffSet.add(d);
        addDebtTopics(d);
      } else if ((d.watchtowers || 0) >= 1) {
        d.boundaryZone = "watchtower";
      } else {
        d.boundaryZone = "neutral";
      }
    } else {
      d.boundaryZone = d._autoBoundaryZone;
      if (d.boundaryZone === "cliff") {
        cliffSet.add(d);
        addDebtTopics(d);
      }
    }
    d.noviceCliff = d.boundaryZone === "novice_cliff" || d.boundaryZone === "cliff" && isNovice;
  }
  map.aiAttributed = aiAttributed;
  map.cliffDistricts = [...cliffSet].sort((a, b) => Number(b.boundaryZone === "novice_cliff") - Number(a.boundaryZone === "novice_cliff") || (b.aiDensity || 0) - (a.aiDensity || 0));
  map.aiDebtTopics = [...debtSet];
  return map;
}
function clipRule(text, max) {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/[\s,:;：，、·—/-]+$/, "") + "…";
}
function cleanRuleLine(rawText) {
  const clean = unCloze(cardMd(stripCognitiveMarks(rawText || ""))).replace(/!\[[^\]]*\]\([^)]*\)(?:\{:[^}]*\})?/g, "").replace(/!\[\[[^\]]*\]\]/g, "").replace(/\{:[^{}\n]+\}/g, "").replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, "$2").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*|__/g, "").replace(/\s*\^[a-z0-9-]+\s*$/gim, "").trim();
  const lines = [];
  for (const raw of splitLines(clean)) {
    let l = raw.replace(/^\s*(?:[-*+]|\d+[.)])(?:\s+|$)/, "").replace(/^\s*#{1,6}\s+/, "").trim();
    if (!l || /^\|?(?:\s*:?-+:?\s*\|)+\s*:?-*:?\s*$/.test(l) || /^[-*_]{3,}$/.test(l) || l.startsWith("```") || /^[a-zA-Z][\w-]*::\s*/.test(l)) continue;
    if (l.startsWith("|") && l.endsWith("|")) {
      l = l.slice(1, -1).split("|").map((c) => c.trim()).filter(Boolean).join(" / ");
      if (!l) continue;
    }
    l = l.replace(/\s+/g, " ").trim();
    if (l) lines.push(l);
  }
  if (!lines.length || lines.join("").replace(/\s+/g, "").length < 8) return "";
  if (lines.length === 1) return clipRule(lines[0], 180);
  const body = clipRule(lines.slice(1).join(" · "), 150);
  return `${clipRule(lines[0], 110)} -> ${body}`;
}
function buildAiContextPack(scopeLabel, cards, { langCode = "zh", maxCards = 12, maxChars = 2400 } = {}) {
  const elig = (cards || []).filter((c) => c && !c.draft && c.category !== "empty_shell" && c.category !== "fleeting_pseudo");
  const scored = [];
  const seen = /* @__PURE__ */ new Set();
  for (const c of elig) {
    const text = cleanRuleLine(c.it?.text);
    if (!text) continue;
    const norm = text.toLowerCase().slice(0, 64);
    if (seen.has(norm)) continue;
    seen.add(norm);
    const tag = String(c.it?.typeTag || "").toLowerCase();
    const tier = classifyCognitiveTier(c);
    const s = Number(c.record?.s) || 0;
    const helped = Number(c.helped) || 0;
    const tutorCount = Number(c.tutorCount) || 0;
    const lapses = Number(c.record?.lapses) || 0;
    let score = 0;
    if (tag === "#ct/check") score += 55;
    else if (tag === "#ct/correction") score += 42;
    else if (tag === "#ct/contrast") score += 30;
    else if (tier === "evaluate") score += 24;
    else if (tier === "analyze") score += 14;
    if (helped > 0) score += 26 + Math.min(12, helped * 4);
    if (tutorCount > 0) score += 14 + Math.min(10, tutorCount * 3);
    if (c.braced || lapses >= 1) score += 16;
    if (c.height > PILLAR_BASE_HEIGHT && s > 0) score += Math.min(20, Math.round(Math.log2(1 + s) * 3));
    const bucket = tag === "#ct/check" || tier === "evaluate" ? "evaluate" : tag === "#ct/correction" || tag === "#ct/contrast" || tier === "analyze" || lapses >= 1 ? "correction" : "principle";
    scored.push({ c, text, score, bucket, s, helped });
  }
  scored.sort((a, b) => b.score - a.score || b.helped - a.helped || b.s - a.s || a.text.localeCompare(b.text));
  const picked = scored.slice(0, maxCards);
  if (!picked.length) return { markdown: "", count: 0, buckets: { evaluate: 0, correction: 0, principle: 0 } };
  const zh = langCode === "zh";
  const topic = scopeLabel || (zh ? "全局" : "All");
  const buckets = { evaluate: [], correction: [], principle: [] };
  for (const item of picked) {
    const star = item.helped > 0 ? ` [★${item.helped}]` : "";
    buckets[item.bucket].push(`- ${item.text}${star}`);
  }
  const lines = [
    zh ? `## 个人 AI 验收红线 · ${topic}` : `## Personal AI Review Rubric · ${topic}`,
    zh ? "> 在执行或给结论前，先按下列我亲身踩坑与验收沉淀出的红线核查，发现违背先明确指出。" : "> Audit proposals against these curated personal principles and pitfalls below; flag violations explicitly before suggesting changes."
  ];
  const pushSec = (title, items) => {
    if (!items.length) return;
    lines.push("", `### ${title}`, ...items);
  };
  pushSec(zh ? "验收哨塔（红线）" : "Review Watchtowers (Redlines)", buckets.evaluate);
  pushSec(zh ? "常见误区与辨析" : "Pitfalls & Contrasts", buckets.correction);
  pushSec(zh ? "核心原则" : "Core Principles", buckets.principle);
  let markdown = lines.join("\n");
  if (markdown.length > maxChars) {
    markdown = markdown.slice(0, maxChars).replace(/\n[^\n]*$/, "\n…");
  }
  return {
    markdown,
    count: picked.length,
    buckets: {
      evaluate: buckets.evaluate.length,
      correction: buckets.correction.length,
      principle: buckets.principle.length
    }
  };
}
function pickCognitiveMissions(map, { verifiedBridges = null, maxMissions = 3 } = {}) {
  if (!map?.cards?.length) return [];
  const missions = [];
  if (map.cliffDistricts?.length) {
    const d = map.cliffDistricts[0];
    missions.push({
      id: "cliff",
      kind: "cliff",
      district: d,
      labelKey: d.boundaryZone === "novice_cliff" ? "mapMissionNoviceCliff" : "mapMissionCliff",
      params: { name: d.name, ai: d.aiDensity || 0 }
    });
  }
  const weathering = map.cards.filter((c) => !c.draft && !c.burned && c.height > PILLAR_BASE_HEIGHT && (c.recall ?? 1) < 0.88).sort((a, b) => (a.recall ?? 1) - (b.recall ?? 1));
  if (weathering.length) {
    missions.push({
      id: "weather",
      kind: "weather",
      cards: weathering,
      labelKey: "mapMissionWeather",
      params: { n: weathering.length }
    });
  }
  const shallow = map.cards.filter((c) => !c.draft && (c.topology?.shallowTower || 0) > 0).sort((a, b) => (b.record?.s || 0) - (a.record?.s || 0));
  if (shallow.length) {
    missions.push({
      id: "shallow",
      kind: "shallow",
      card: shallow[0],
      count: shallow.length,
      labelKey: "mapMissionShallow",
      params: { n: shallow.length }
    });
  }
  let bestCryst = null;
  for (const d of map.districts || []) {
    for (const r of d.courts || []) {
      if (r.crystallizeSuggest && (!bestCryst || r.crystallizeSuggest.score > bestCryst.crystallizeSuggest.score)) {
        bestCryst = r;
      }
    }
  }
  if (bestCryst) {
    missions.push({
      id: "crystallize",
      kind: "crystallize",
      court: bestCryst,
      sug: bestCryst.crystallizeSuggest,
      labelKey: "mapMissionCrystallize",
      params: { court: bestCryst.name, n: bestCryst.crystallizeSuggest.count }
    });
  }
  const hubs = map.cards.filter((c) => !c.draft && c.topology?.isHub).map((c) => {
    const bundle = pickRedTeamBundle(c, map);
    if (bundle.length < 2) return null;
    const hasUnverified = !verifiedBridges?.size || bundle.slice(1).some((x) => {
      const a = String(c.noteKey || "").trim(), b = String(x.noteKey || "").trim();
      const bid = a && b ? a < b ? `${a}|${b}` : `${b}|${a}` : "";
      return !bid || !verifiedBridges.has(bid);
    });
    return { c, bundle, hasUnverified };
  }).filter(Boolean).sort((a, b) => Number(b.hasUnverified) - Number(a.hasUnverified) || (b.c.topology?.crossNeighbors || 0) - (a.c.topology?.crossNeighbors || 0));
  if (hubs.length) {
    missions.push({
      id: "hub",
      kind: "hub",
      card: hubs[0].c,
      bundle: hubs[0].bundle,
      labelKey: "mapMissionHub",
      params: { court: hubs[0].c.court, n: hubs[0].bundle.length }
    });
  }
  if (map.empty?.length) {
    missions.push({
      id: "frontier",
      kind: "frontier",
      topic: map.empty[0],
      labelKey: "mapMissionFrontier",
      params: { topic: map.empty[0] }
    });
  }
  return missions.slice(0, Math.max(1, maxMissions));
}

// src/ui/pool-map-nav.js
function seedMapTrail(view) {
  const p = view.plugin, cv = view.canvas;
  if (!cv || !p.scheduler.isLocal()) return;
  const log = p.scheduler.local.state.revlog || [];
  if (!log.length) return;
  const today = p.tracker.businessDay(), minTs = p.tracker.businessMoment().valueOf();
  let start = log.length;
  while (start > 0 && Number(log[start - 1]?.[0]) >= minTs) start--;
  for (let i = start; i < log.length; i++) {
    const row = log[i];
    if (!Array.isArray(row) || row.length < 2 || p.tracker.businessDay(row[0]) !== today) continue;
    const cid = String(row[1] || ""), idx = cid.lastIndexOf(":");
    const c = view.byNoteKey?.get(idx > 0 ? cid.slice(0, idx) : cid);
    if (c && cv.trail.at(-1) !== c) cv.trail.push(c);
  }
}
function exportMapPng(view) {
  const el = view.canvas?.el;
  if (!el?.toDataURL) return false;
  try {
    const url = el.toDataURL("image/png");
    const doc = el.ownerDocument;
    const a = doc.createElement("a");
    const day = view.plugin?.tracker?.businessDay?.() || "snapshot";
    a.href = url;
    a.download = `cognitive-map-${day}.png`;
    doc.body?.appendChild?.(a);
    a.click();
    a.remove?.();
    new import_obsidian15.Notice(t("mapExportedPng"));
    return true;
  } catch {
    return false;
  }
}
function currentScopeLabel(view) {
  const areaVal = view?.area?.value || "";
  const typeVal = view?.type?.value || "";
  const parts = [
    areaVal === "__subjects__" ? t("mapCurated") : areaVal,
    typeVal ? t(categories[typeVal] || typeVal) : "",
    view?.legendFilter?.label,
    view?.search?.value?.trim?.()
  ].filter(Boolean);
  return parts.join(" · ") || t("mapTitle");
}
async function copyAiContextPack(view, scopeLabel, cards) {
  const res = buildAiContextPack(scopeLabel, cards, { langCode: lang() });
  if (!res.count) {
    new import_obsidian15.Notice(t("mapPackEmpty"));
    return false;
  }
  await copyTutorPrompt(res.markdown);
  new import_obsidian15.Notice(t("mapPackCopied", { n: res.count, topic: scopeLabel || t("mapTitle") }));
  return true;
}
async function setDistrictSovereignPolicy(view, district, policy) {
  const p = view.plugin;
  if (!p || !district?.name) return;
  const next = { ...p.settings?.sovereignZones };
  if (policy === "redline" || policy === "delegate") next[district.name] = policy;
  else delete next[district.name];
  p.settings.sovereignZones = next;
  await p.saveSettings?.();
  if (view.map) applySovereignPolicies(view.map, next);
  view._ensureBoundaryMode?.();
  view._syncBoundaryBar?.();
  view.mapHud?.syncHover?.();
  view.mapHud?.syncLocation?.();
  view.canvas?.invalidate?.();
  new import_obsidian15.Notice(t("mapPolicySaved", { name: district.name }));
}
function openCliffWatchtowerPopover(view, scene, district) {
  if (!scene || !district) return;
  scene.querySelector(".cw-map-slot-pop")?.remove();
  if (view.inspected) view.inspect?.(null);
  const p = view.plugin, cv = view.canvas, todayIso = p.tracker.businessDay();
  const isNoviceRed = district.boundaryZone === "novice_cliff";
  const pop = scene.createDiv("cw-map-slot-pop");
  const head = pop.createDiv("cw-map-bar");
  head.createEl("strong", { text: (isNoviceRed ? "⚑⚠ " : "⚠ ") + district.name });
  const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
  (0, import_obsidian15.setIcon)(closeBtn, "x");
  closeBtn.onclick = () => pop.remove();
  pop.createDiv({
    cls: "cw-hint",
    text: isNoviceRed ? t("mapNoviceRedlineDesc", { name: district.name, ai: district.aiDensity || 0, act: district.active || 0 }) : t("mapCliffDesc", { ai: district.aiDensity || 0, wt: district.watchtowers || 0 })
  });
  const acts = pop.createDiv("cw-actions cw-map-actions");
  const probeCard = isNoviceRed || district.noviceCliff ? (district.cards || []).find((c) => !c.draft && c.category !== "empty_shell" && c.category !== "fleeting_pseudo") : null;
  if (probeCard) {
    acts.createEl("button", { cls: isNoviceRed ? "mod-cta" : "", text: t("mapNoviceProbeBtn") }).onclick = () => {
      p.walkFromMap?.({ item: probeCard.it, openProbe: true });
      pop.remove();
    };
  }
  if (getInboxDir(p)) {
    const buildBtn = acts.createEl("button", { cls: isNoviceRed ? "" : "mod-cta", text: t("mapBuildWatchtower") });
    buildBtn.onclick = async () => {
      buildBtn.disabled = true;
      try {
        const key = String(district.name || "").trim().toLowerCase();
        const prevSpot = p.local.spotlights?.[key];
        const cur = { ...p.local.spotlights };
        cur[key] = todayIso;
        p.local.spotlights = cur;
        p.saveLocal();
        cv.spotlights = activeSpotlights(cur, todayIso);
        if (view.empty) renderEmptySlotBar(view, view.empty, view.map?.empty || []);
        cv.invalidate();
        const draftKey = deltaKey(`watchtower
${district.name}
${todayIso}`);
        const block = buildTemplateDraft({
          text: `[[${district.name}]] ${t("mapWatchtowerSeed")}`,
          answer: t("mapWatchtowerAns"),
          key: draftKey,
          suggestedType: "#ct/check"
        }, { coolIso: todayIso, style: "card", typeTag: "#ct/check", reasonLabel: t("mapCliffLabel") });
        const res = await saveInboxDraft(p, block, { dateIso: todayIso, key: draftKey });
        if (!res.ok) {
          new import_obsidian15.Notice(t(res.reason, { p: res.targetPath || "" }));
          return;
        }
        commitWithUndo(p, {
          field: "inboxActed",
          msg: t("mapWatchtowerDraftSaved", { p: res.path }),
          undo: async () => {
            const ok = await res.undo();
            if (ok) {
              const nextSpot = { ...p.local.spotlights };
              if (prevSpot) nextSpot[key] = prevSpot;
              else delete nextSpot[key];
              p.local.spotlights = nextSpot;
              p.saveLocal();
              const curCv = view.canvas;
              if (curCv) {
                curCv.spotlights = activeSpotlights(nextSpot, todayIso);
                curCv.invalidate();
              }
            }
            return ok;
          },
          onUndo: (ok) => {
            if (ok) p.notify("inbox", { renderViews: true });
          }
        });
        p.notify("inbox", { renderViews: true });
        pop.remove();
      } finally {
        if (buildBtn.isConnected) buildBtn.disabled = false;
      }
    };
    const tutBtn = acts.createEl("button", { cls: isNoviceRed && !probeCard ? "mod-cta" : "", text: t("mapQueueTutor") });
    tutBtn.onclick = async () => {
      const res = await queueTutorItem(p, {
        text: `[[${district.name}]] ${t("mapWatchtowerSeed")}`,
        reason: t("mapCliffLabel"),
        todayIso
      });
      if (!res.ok) {
        new import_obsidian15.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      commitWithUndo(p, {
        field: "inboxActed",
        msg: t("queuedTutorMsg"),
        undo: res.undo,
        onUndo: (ok) => {
          if (ok) p.notify("inbox", { renderViews: true });
        }
      });
      p.notify("inbox", { renderViews: true });
      pop.remove();
    };
  }
  if ((district.cards || []).some((x) => !x.draft)) {
    acts.createEl("button", { text: t("mapCtxCopyPack") }).onclick = () => {
      copyAiContextPack(view, district.name, district.cards);
      pop.remove();
    };
  }
  acts.createEl("button", { text: t("mapCopyExplore") }).onclick = () => {
    copyTutorPrompt(t("mapExplorePrompt", { topic: district.name }));
    pop.remove();
  };
}
function attachMapBoundaryControls(view, scene, tools) {
  const map = view.map, cv = view.canvas;
  if (!map || !cv) return;
  const hasBoundaryData = () => (map.aiTotal || 0) > 0 || Object.keys(view.plugin?.settings?.sovereignZones || {}).length > 0;
  const hudHost = scene.querySelector?.(".cw-map-hud-stack") || scene;
  const cliffBar = hudHost.createDiv("cw-map-cliff-bar");
  cliffBar.hidden = true;
  const btn = tools.createEl("button", {
    cls: "cw-map-btn cw-map-mode",
    attr: { "aria-label": t("mapBoundaryTip"), "aria-pressed": String(!!cv.boundaryMode) }
  });
  (0, import_obsidian15.setIcon)(btn, "shield");
  btn.createSpan({ text: t("mapBoundaryShort") });
  btn.hidden = !hasBoundaryData();
  const syncCliffBar = () => {
    const hasData = hasBoundaryData();
    btn.hidden = !hasData;
    if (!hasData && cv.boundaryMode) {
      cv.boundaryMode = false;
      btn.setAttribute("aria-pressed", "false");
    }
    cliffBar.empty();
    if (!cv.boundaryMode || !hasData) {
      cliffBar.hidden = true;
      return;
    }
    cliffBar.hidden = false;
    let sovereign = 0, watchtower = 0, cliff = 0;
    for (const d of map.districts || []) {
      if (d.boundaryZone === "sovereign") sovereign++;
      else if (d.boundaryZone === "watchtower") watchtower++;
      else if (d.boundaryZone === "cliff" || d.boundaryZone === "novice_cliff") cliff++;
    }
    const attrNote = map.aiTotal > 0 ? " · " + t("mapBoundaryAttr", { a: map.aiAttributed || 0, tot: map.aiTotal }) : "";
    cliffBar.createSpan({ text: t("mapBoundarySummary", { s: sovereign, w: watchtower, c: cliff }) + attrNote });
    if (map.cliffDistricts?.length) {
      cliffBar.createSpan({ text: " · " + t("mapCliffBarHead", { n: map.cliffDistricts.length }) });
      for (const d of map.cliffDistricts.slice(0, 4)) {
        const pref = d.boundaryZone === "novice_cliff" ? "⚑ " : "";
        const b = cliffBar.createEl("button", { cls: "cw-map-btn", text: `${pref}${d.name} (${d.aiDensity || 0})` });
        b.onclick = () => {
          cv.focusDistrict(d, false);
          openCliffWatchtowerPopover(view, scene, d);
        };
      }
    }
  };
  btn.onclick = () => {
    if (btn.hidden) return;
    cv.boundaryMode = !cv.boundaryMode;
    btn.setAttribute("aria-pressed", String(!!cv.boundaryMode));
    if (!cv.boundaryMode) closeMapPopovers(scene);
    syncCliffBar();
    cv.invalidate();
  };
  view._syncBoundaryBar = syncCliffBar;
  view._ensureBoundaryMode = () => {
    btn.hidden = !hasBoundaryData();
    if (!btn.hidden && !cv.boundaryMode) btn.click();
  };
  syncCliffBar();
}
function openMapContextMenu(view, evt, hit = {}) {
  evt?.preventDefault?.();
  const p = view.plugin, cv = view.canvas;
  if (!cv) return null;
  const menu = new import_obsidian15.Menu();
  if (hit.card) {
    const c = hit.card;
    if (!c.draft) {
      menu.addItem((i) => i.setTitle(t("mapWalkHere")).setIcon("play").onClick(() => p.walkFromMap?.({ item: c.it })));
      menu.addItem((i) => i.setTitle(t("tutorProbeMenu")).setIcon("crosshair").onClick(() => p.walkFromMap?.({ item: c.it, openProbe: true })));
      if (view.selectCtrl) {
        const inSel = view.selectCtrl.has(c);
        menu.addItem((i) => i.setTitle(t(inSel ? "mapSelectCtxRemove" : "mapSelectCtxAdd")).setIcon(inSel ? "minus-circle" : "plus-circle").onClick(() => view.selectCtrl.toggle(c)));
      }
    }
    menu.addItem((i) => i.setTitle(t("mapCtxFocus")).setIcon("zoom-in").onClick(() => {
      cv.focusCardClose?.(c);
      view.inspect?.(c);
    }));
    menu.addItem((i) => i.setTitle(t("mapCtxPivot")).setIcon("crosshair").onClick(() => {
      cv.pivot = { x: c.x, y: c.y };
      cv.invalidate?.();
    }));
    menu.addItem((i) => i.setTitle(t("openSrc")).setIcon("file-text").onClick(() => openAt(view.app, c.it.file, c.it.line, evt)));
    if (c.topology?.bridgeUids?.length) {
      const ids = [c.uid, ...c.topology.bridgeUids];
      menu.addItem((i) => i.setTitle(t("mapBridgeWalk")).setIcon("git-branch").onClick(() => p.walkFromMap?.({
        item: c.it,
        scope: { label: t("mapBridgeWalkLabel", { topic: c.court }), keys: new Set(ids), orderedKeys: ids }
      })));
    }
  } else if (hit.court) {
    const r = hit.court;
    menu.addItem((i) => i.setTitle(t("mapCtxFocusCourt")).setIcon("focus").onClick(() => {
      cv.focusCourt?.(hit.courtDist, r, false);
      view.onDistrictFocus?.(hit.courtDist);
    }));
    menu.addItem((i) => i.setTitle(t("mapCtxCopyPack")).setIcon("clipboard-copy").onClick(() => copyAiContextPack(view, r.name, r.cards)));
  } else if (hit.dist) {
    const d = hit.dist;
    const formal = (d.cards || []).filter((x) => !x.draft);
    const curPol = d.sovereignPolicy || "";
    menu.addItem((i) => i.setTitle(t("mapCtxFocusDist")).setIcon("focus").onClick(() => {
      cv.focusDistrict?.(d, false);
      view.onDistrictFocus?.(d);
    }));
    if (formal.length) {
      menu.addItem((i) => i.setTitle(t("mapCtxWalkDist", { n: formal.length })).setIcon("play").onClick(() => p.walkFromMap?.({
        scope: { label: d.name, keys: new Set(formal.map((x) => x.uid)) }
      })));
      menu.addItem((i) => i.setTitle(t("mapCtxCopyPack")).setIcon("clipboard-copy").onClick(() => copyAiContextPack(view, d.name, d.cards)));
    }
    menu.addSeparator?.();
    menu.addItem((i) => i.setTitle((curPol === "redline" ? "✓ " : "") + t("mapPolicyRedline")).setIcon("shield").onClick(() => setDistrictSovereignPolicy(view, d, "redline")));
    menu.addItem((i) => i.setTitle((curPol === "delegate" ? "✓ " : "") + t("mapPolicyDelegate")).setIcon("bot").onClick(() => setDistrictSovereignPolicy(view, d, "delegate")));
    menu.addItem((i) => i.setTitle((!curPol ? "✓ " : "") + t("mapPolicyAuto")).setIcon("sliders").onClick(() => setDistrictSovereignPolicy(view, d, "")));
    menu.addSeparator?.();
    menu.addItem((i) => i.setTitle(t("mapCtxPivot")).setIcon("crosshair").onClick(() => {
      cv.pivot = { x: d.x + d.w / 2, y: d.y + d.h / 2 };
      cv.invalidate?.();
    }));
  } else {
    menu.addItem((i) => i.setTitle(t("mapCompassReset")).setIcon("compass").onClick(() => cv.animateAngle?.(-0.48)));
    menu.addItem((i) => i.setTitle(t("mapCompassTurn")).setIcon("rotate-cw").onClick(() => cv.animateAngle?.((cv.angle ?? -0.48) + Math.PI / 2)));
    menu.addItem((i) => i.setTitle(t("mapReset")).setIcon("scan").onClick(() => cv.reset?.(true)));
    menu.addSeparator?.();
    menu.addItem((i) => i.setTitle(t("mapCtxCopyScopePack")).setIcon("clipboard-copy").onClick(() => copyAiContextPack(view, currentScopeLabel(view), view.matches || view.map?.cards || [])));
    menu.addItem((i) => i.setTitle(t("mapExportPng")).setIcon("image").onClick(() => exportMapPng(view)));
  }
  menu.showAtMouseEvent?.(evt);
  return menu;
}
var MINI_W = 144;
var MINI_H = 98;
var MINI_PAD = 6;
function attachMapNav(view, scene) {
  const cv = view.canvas;
  cv.onContextMenu = (e, hit) => openMapContextMenu(view, e, hit);
  const wrap = scene.createDiv("cw-map-minimap");
  wrap.hidden = true;
  const mCanvas = wrap.createEl("canvas", { attr: { width: String(MINI_W), height: String(MINI_H), "aria-label": t("mapMinimapLabel") } });
  const ctx = mCanvas.getContext?.("2d");
  const toMini = (wx, wy, mw, mh) => ({
    x: MINI_PAD + (wx + mw / 2) / Math.max(1, mw) * (MINI_W - MINI_PAD * 2),
    y: MINI_PAD + (wy + mh / 2) / Math.max(1, mh) * (MINI_H - MINI_PAD * 2)
  });
  const toWorld = (mx, my, mw, mh) => ({
    x: (clamp((mx - MINI_PAD) / Math.max(1, MINI_W - MINI_PAD * 2), 0, 1) - 0.5) * mw,
    y: (clamp((my - MINI_PAD) / Math.max(1, MINI_H - MINI_PAD * 2), 0, 1) - 0.5) * mh
  });
  const sync = () => {
    const map = view.map;
    const show = !view.plugin?.mobile && map?.w && map?.h && ((cv.zoom || 1) > 1.2 || Math.hypot(cv.panX || 0, cv.panY || 0) > 40);
    if (!show) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    if (!ctx) return;
    const mw = map.w, mh = map.h;
    ctx.clearRect(0, 0, MINI_W, MINI_H);
    ctx.fillStyle = cv.paper || "#111";
    ctx.fillRect(0, 0, MINI_W, MINI_H);
    for (const d of map.districts || []) {
      const p0 = toMini(d.x, d.y, mw, mh), p1 = toMini(d.x + d.w, d.y + d.h, mw, mh);
      const act = d === cv.focusedDistrict || (d.active || 0) > 0;
      ctx.fillStyle = act ? cv.litSlab || cv.slab || "#38f" : cv.base || "#222";
      ctx.fillRect(p0.x, p0.y, Math.max(1, p1.x - p0.x), Math.max(1, p1.y - p0.y));
      ctx.strokeStyle = d === cv.focusedDistrict ? cv.accent || "#38f" : cv.edge || "#555";
      ctx.lineWidth = d === cv.focusedDistrict ? 1.2 : 0.6;
      ctx.strokeRect(p0.x, p0.y, Math.max(1, p1.x - p0.x), Math.max(1, p1.y - p0.y));
    }
    const hl = cv.legendHighlight || cv.filter;
    ctx.fillStyle = cv.accent || "#38f";
    for (const c of map.cards || []) {
      if (c.draft || !c.record?.s && !hl?.has(c) && c !== cv.selected) continue;
      if (hl && !hl.has(c) && c !== cv.selected) continue;
      const pt = toMini(c.x, c.y, mw, mh);
      ctx.fillRect(pt.x - 1, pt.y - 1, c === cv.selected ? 3 : 2, c === cv.selected ? 3 : 2);
    }
    if (cv.width && cv.height && cv.scale) {
      const pts = [cv.ground(0, 0), cv.ground(cv.width, 0), cv.ground(cv.width, cv.height), cv.ground(0, cv.height)].map((g) => toMini(g.x, g.y, mw, mh));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fillStyle = (cv.accent || "#38f") + "24";
      ctx.fill();
      ctx.strokeStyle = cv.accent || "#38f";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  };
  let scrubbing = false;
  const jump = (e, animate) => {
    const map = view.map;
    if (!map?.w || !map?.h) return;
    const r = mCanvas.getBoundingClientRect();
    const scaleX = MINI_W / Math.max(1, r.width || MINI_W), scaleY = MINI_H / Math.max(1, r.height || MINI_H);
    const w = toWorld((e.clientX - r.left) * scaleX, (e.clientY - r.top) * scaleY, map.w, map.h);
    cv.focusedDistrict = cv.focusedCourt = null;
    if (animate) cv.animateTo?.(w.x, w.y, 0, cv.zoom || 1);
    else {
      const ca = Math.cos(cv.angle), sa = Math.sin(cv.angle), p = cv.project?.(w.x, w.y, 0);
      if (p && cv.width && cv.height && cv.scale) {
        const k = cv.scale * 1120 / Math.max(120, 1120 - (sa * w.x + ca * w.y + cv.ty) * Math.cos(33 * Math.PI / 180));
        cv.panX = cv.width * (0.5 - 0.51) - (ca * w.x - sa * w.y + cv.tx) * k;
        cv.panY = cv.height * (0.5 - 0.435) - (sa * w.x + ca * w.y + cv.ty) * Math.sin(33 * Math.PI / 180) * k;
        cv.invalidate?.();
      } else cv.animateTo?.(w.x, w.y, 0, cv.zoom || 1);
    }
  };
  mCanvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    scrubbing = true;
    try {
      mCanvas.setPointerCapture?.(e.pointerId);
    } catch {
    }
    jump(e, true);
  };
  mCanvas.onpointermove = (e) => {
    if (scrubbing) jump(e, false);
  };
  mCanvas.onpointerup = mCanvas.onpointercancel = () => {
    scrubbing = false;
  };
  sync();
  return {
    sync,
    dispose: () => {
      if (cv) cv.onContextMenu = null;
      mCanvas.onpointerdown = mCanvas.onpointermove = mCanvas.onpointerup = mCanvas.onpointercancel = null;
      wrap.remove?.();
    }
  };
}

// src/ui/pool-map-hud.js
function applyMapTheme(view) {
  const th = normalizeTheme(view.plugin?.settings?.uiTheme);
  view.contentEl?.setAttr?.("data-cw-theme", th);
  if (view.themeBtn) {
    view.themeBtn.setAttribute("aria-pressed", String(th === "cyber"));
    view.themeBtn.setAttribute("aria-label", t("themeTip", { name: t(th === "cyber" ? "themeCyber" : "themeDefault") }));
  }
  view.canvas?.setTheme?.(th);
  view.mapNav?.sync?.();
}
var LEGEND_DEFS = Object.freeze([
  { id: "solid", labelKey: "mapLegendSolid", test: (c, m) => !c.draft && !m.burned && m.height > PILLAR_BASE_HEIGHT && !m.shortTerm },
  { id: "short", labelKey: "mapLegendShort", test: (c, m) => !c.draft && !m.burned && !!m.shortTerm },
  { id: "weather", labelKey: "mapLegendWeather", test: (c, m) => !c.draft && m.height > PILLAR_BASE_HEIGHT && m.recall < 0.9 },
  { id: "braced", labelKey: "mapLegendBraced", test: (c, m) => !c.draft && !!m.braced },
  { id: "burned", labelKey: "mapLegendBurned", test: (c, m) => !c.draft && !!m.burned },
  { id: "pilings", labelKey: "mapLegendPilings", xray: true, test: (c) => !c.draft && (c.tutorCount || 0) > 0 },
  { id: "shallow", labelKey: "mapShallowTower", shallow: true, test: (c) => !c.draft && (c.topology?.shallowTower || 0) > 0 },
  { id: "helped", labelKey: "mapLegendHelped", test: (c, m) => !c.draft && (m.helped || 0) > 0 },
  { id: "hub", labelKey: "mapHub", test: (c) => !c.draft && !!c.topology?.isHub },
  { id: "ready", labelKey: "mapLegendReady", test: (c, m) => !c.draft && m.height <= PILLAR_BASE_HEIGHT && !m.burned }
]);
function buildLegendItems(map, metricOf = null) {
  const cards = map?.cards || [];
  const out = [];
  for (const def of LEGEND_DEFS) {
    let count = 0;
    for (const c of cards) {
      const m = metricOf ? metricOf(c) : c;
      if (m?.hidden) continue;
      if (def.test(c, m)) count++;
    }
    if (count > 0 || cards.length > 0 && (def.id === "solid" || def.id === "ready")) {
      out.push({ ...def, count });
    }
  }
  return out;
}
function formatHoverPeek(card, m, { zoom = 1, bridgeCount = 0 } = {}) {
  if (!card) return null;
  const metric = m || card;
  const title = zoom < 1.5 && card.district && card.district !== card.court ? `${card.district} › ${card.court}` : card.court || card.district || "";
  const stemRaw = card._peek ?? (card._peek = plain(mapFace(card.it, {}, false)).replace(/\s+/g, " ").trim());
  const stem = stemRaw.length > 88 ? stemRaw.slice(0, 86) + "…" : stemRaw;
  const statusParts = [];
  if (card.draft) statusParts.push(t("mapDraftCat"));
  else if (metric.burned) statusParts.push(t("mapBurned"));
  else if (metric.height > PILLAR_BASE_HEIGHT) {
    statusParts.push(stageLabel(metric.stage));
    if (metric.record?.s) statusParts.push(t("mapDays", { n: +metric.record.s.toFixed(1) }));
  } else {
    statusParts.push(t(categories[card.category] || "mapReady"));
  }
  const tags = [];
  const tagType = String(card.it?.typeTag || "").toLowerCase();
  if (!card.draft) {
    if (metric.shortTerm) tags.push(t("mapLegendShort"));
    if (metric.height > PILLAR_BASE_HEIGHT && metric.recall < 0.9) tags.push(t("mapPeekWeather", { n: Math.round(metric.recall * 100) }));
    if (metric.braced) tags.push(t("mapLegendBraced"));
    if (card.tutorCount > 0) tags.push(t("mapTutorDepth", { n: card.tutorCount }));
    else if (card.topology?.shallowTower > 0) tags.push(t("mapShallowTower"));
    if (metric.helped > 0) tags.push(t("mapAssetsHelped", { n: metric.helped }));
    if (card.topology?.isHub) tags.push(t("mapHubTag", { n: card.topology.hubDistricts }));
    if (tagType === "#ct/contrast") tags.push(t("mapPeekContrast"));
    else if (tagType === "#ct/correction") tags.push(t("mapPeekCorrection"));
    else if (tagType === "#ct/check") tags.push(t("mapPeekCheck"));
  }
  if (bridgeCount > 0) tags.push(t("mapPeekBridges", { n: bridgeCount }));
  return { title, status: statusParts.join(" · "), stem, tags: tags.slice(0, 4) };
}
function formatTerritoryPeek(district, court = null, metricOf = null) {
  const scope = court || district;
  if (!scope?.cards?.length) return null;
  let active = 0, ready = 0, warn = 0, legacy = 0, weathering = 0, helped = 0, tutored = 0, formal = 0;
  for (const c of scope.cards) {
    const m = metricOf ? metricOf(c) : c;
    if (c.draft || m?.hidden) continue;
    formal++;
    if (m.helped > 0) helped += m.helped;
    if (c.tutorCount > 0) tutored++;
    if (m.height > PILLAR_BASE_HEIGHT || m.burned) {
      active++;
      if (m.height > PILLAR_BASE_HEIGHT && m.recall < 0.85) weathering++;
    } else if (c.category === "outline_ready") ready++;
    else if (c.category === "anki_legacy") legacy++;
    else warn++;
  }
  if (!formal) return null;
  const pct = (n) => Math.round(n / formal * 1e3) / 10;
  const segments = [
    { cls: "is-active", w: pct(active) },
    { cls: "is-ready", w: pct(ready) },
    { cls: "is-warn", w: pct(warn) },
    { cls: "is-legacy", w: pct(legacy) }
  ].filter((s) => s.w > 0);
  const title = court && district && court.name !== district.name ? `${district.name} › ${court.name}` : scope.name || "";
  const status = court ? `${active}/${formal}` : t("mapTerrCourts", { n: formal, c: district.courts?.length || 1 });
  const topCourts = !court && district?.courts?.length >= 2 ? district.courts.slice().sort((a, b) => b.count - a.count).slice(0, 3).map((r) => r.name).join(" · ") : "";
  const tags = [];
  if (district?.sovereignPolicy === "redline") tags.push(t("mapPolicyRedlineShort"));
  else if (district?.sovereignPolicy === "delegate") tags.push(t("mapPolicyDelegateShort"));
  if (warn > 0) tags.push(t("mapTerrWarn", { n: warn }));
  if (weathering > 0) tags.push(t("mapTimeDeltaFuture", { n: weathering }));
  if (helped > 0) tags.push(t("mapAssetsHelped", { n: helped }));
  if (tutored > 0) tags.push(t("mapAssetsTutored", { n: tutored }));
  const depth = summarizeCognitiveDepth(scope.cards, metricOf);
  const depthLine = depth.total >= 3 ? t("mapTerrDepth", { r: depth.pctRemember, a: depth.pctAnalyze, e: depth.pctEvaluate }) : "";
  return { title, status, segments, depthLine, topCourts, tags: tags.slice(0, 3), anchor: { x: scope.x + scope.w / 2, y: scope.y + scope.h / 2 } };
}
function attachMapHud(view, scene, legendEl, hudStack) {
  const cv = view.canvas, host = scene;
  const hoverEl = host.createDiv("cw-map-hover-card");
  hoverEl.hidden = true;
  const legendBtn = legendEl.createEl("button", {
    cls: "cw-map-btn cw-map-legend-btn",
    attr: { "aria-label": t("mapLegendTip"), "aria-pressed": "false" }
  });
  (0, import_obsidian16.setIcon)(legendBtn, "layout-grid");
  legendBtn.createSpan({ text: t("mapLegendBtn") });
  const legendPop = hudStack.createDiv("cw-map-legend-pop");
  legendPop.hidden = true;
  const crumbEl = hudStack.createDiv("cw-map-crumb");
  crumbEl.hidden = true;
  const missionEl = hudStack.createDiv("cw-map-missions");
  missionEl.hidden = true;
  const compass = host.createDiv("cw-map-compass");
  const dialBtn = compass.createEl("button", { cls: "cw-map-btn cw-compass-dial", attr: { "aria-label": t("mapCompassReset") } });
  const needle = dialBtn.createSpan({ cls: "cw-compass-needle" });
  needle.createSpan({ cls: "cw-compass-n", text: "N" });
  const turnBtn = compass.createEl("button", { cls: "cw-map-btn cw-compass-turn", attr: { "aria-label": t("mapCompassTurn") } });
  (0, import_obsidian16.setIcon)(turnBtn, "rotate-cw");
  dialBtn.onclick = () => cv.animateAngle?.(-0.48);
  turnBtn.onclick = () => cv.animateAngle?.((cv.angle ?? -0.48) + Math.PI / 2);
  let hoverAnchor = null;
  const positionHover = () => {
    if (hoverEl.hidden || !hoverAnchor || !cv.scale) return;
    const p = cv.project(hoverAnchor.x, hoverAnchor.y, hoverAnchor.z || 0);
    const w = host.clientWidth || cv.width || 600, h = host.clientHeight || cv.height || 400;
    const inspW = view.inspectorEl && !view.inspectorEl.hidden ? (view.inspectorEl.offsetWidth || 320) + 18 : 0;
    const cardW = hoverEl.offsetWidth || 248, cardH = hoverEl.offsetHeight || 96;
    const maxRight = Math.max(20, w - inspW - cardW - 10);
    let x = p.x + 16;
    if (x > maxRight) x = p.x - cardW - 16;
    x = clamp(x, 10, Math.max(10, w - cardW - 10));
    let y = p.y - cardH - 12;
    if (y < 54) y = p.y + 18;
    y = clamp(y, 10, Math.max(10, h - cardH - 46));
    hoverEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  };
  const syncHover = () => {
    const c = cv.hovered, hc = !c ? cv.hoveredCourt : null, hd = !c && !hc ? cv.hoveredDistrict : null;
    if (cv.drag || view.plugin?.mobile || c && c === view.inspected || !c && !hc && !hd) {
      hoverEl.hidden = true;
      hoverAnchor = null;
      if (cv) cv.hoverCardActive = false;
      return;
    }
    const mFn = cv.metricOf ? (a) => cv.metricOf(a) : null;
    if (c) {
      const m = mFn ? mFn(c) : c;
      const bridgeCount = collectBridgeNeighbors(c, view.map, {
        verifiedBridges: cv.verifiedBridges,
        metricOf: mFn,
        limit: 12
      }).length;
      const info = formatHoverPeek(c, m, { zoom: cv.zoom || 1, bridgeCount });
      if (!info) {
        hoverEl.hidden = true;
        hoverAnchor = null;
        cv.hoverCardActive = false;
        return;
      }
      hoverEl.empty();
      const head = hoverEl.createDiv("cw-mh-head");
      head.createSpan({ cls: "cw-mh-title", text: info.title });
      head.createSpan({ cls: "cw-mh-stat", text: info.status });
      if (info.stem) hoverEl.createDiv({ cls: "cw-mh-stem", text: info.stem });
      if (info.tags.length) {
        const row = hoverEl.createDiv("cw-mh-tags");
        for (const tag of info.tags) row.createSpan({ cls: "cw-mh-tag", text: tag });
      }
      hoverAnchor = { x: c.x, y: c.y, z: m.height || 0 };
      cv.hoverCardActive = true;
    } else {
      const distObj = hc ? (view.map?.districts || []).find((d) => d.courts?.includes(hc)) : hd;
      const info = formatTerritoryPeek(distObj, hc, mFn);
      if (!info) {
        hoverEl.hidden = true;
        hoverAnchor = null;
        cv.hoverCardActive = false;
        return;
      }
      hoverEl.empty();
      const head = hoverEl.createDiv("cw-mh-head");
      head.createSpan({ cls: "cw-mh-title", text: info.title });
      head.createSpan({ cls: "cw-mh-stat", text: info.status });
      const bar = hoverEl.createDiv("cw-mh-bar");
      for (const seg of info.segments) bar.createSpan({ cls: `cw-mh-seg ${seg.cls}`, attr: { style: `width:${seg.w}%` } });
      if (info.depthLine) hoverEl.createDiv({ cls: "cw-mh-depth", text: info.depthLine });
      if (info.topCourts) hoverEl.createDiv({ cls: "cw-mh-stem", text: info.topCourts });
      if (info.tags.length) {
        const row = hoverEl.createDiv("cw-mh-tags");
        for (const tag of info.tags) row.createSpan({ cls: "cw-mh-tag", text: tag });
      }
      hoverEl.createDiv({ cls: "cw-mh-hint", text: t("mapTerrClickHint") });
      hoverAnchor = { x: info.anchor.x, y: info.anchor.y, z: 10 };
      cv.hoverCardActive = false;
    }
    hoverEl.hidden = false;
    positionHover();
  };
  const applyHighlightFor = (item) => {
    if (!item) {
      const locked = view.legendFilter;
      if (locked) {
        const set = /* @__PURE__ */ new Set();
        for (const c of view.map?.cards || []) {
          const m = cv.metricOf ? cv.metricOf(c) : c;
          if (!m?.hidden && locked.test(c, m)) set.add(c);
        }
        cv.legendHighlight = set;
        cv._legendXray = !!locked.xray;
        cv._legendShallow = !!locked.shallow;
      } else {
        cv.legendHighlight = null;
        cv._legendXray = false;
        cv._legendShallow = false;
      }
    } else {
      const set = /* @__PURE__ */ new Set();
      for (const c of view.map?.cards || []) {
        const m = cv.metricOf ? cv.metricOf(c) : c;
        if (!m?.hidden && item.test(c, m)) set.add(c);
      }
      cv.legendHighlight = set;
      cv._legendXray = !!item.xray;
      cv._legendShallow = !!item.shallow;
    }
    cv.invalidate?.();
  };
  const frameLockMatches = () => {
    const m = view.matches || [];
    if (m.length === 1) cv.focusCardClose?.(m[0]);
    else if (m.length > 1 && m.length <= 25) cv.focusBounds?.(m);
  };
  const makeRulerFilter = (days) => ({
    id: `ruler:${days}`,
    rulerDays: days,
    label: days === 0 ? t("mapRulerDormant") : t("mapRulerBand", { d: days }),
    xray: false,
    shallow: false,
    test: (c, m) => !c.draft && (days === 0 ? m.height <= PILLAR_BASE_HEIGHT && !m.burned : !m.burned && (m.record?.s || 0) >= days)
  });
  cv.onRulerHover = (days) => applyHighlightFor(days == null ? null : makeRulerFilter(days));
  cv.onRulerClick = (days) => {
    const id = `ruler:${days}`;
    view.legendFilter = view.legendFilter?.id === id ? null : makeRulerFilter(days);
    applyHighlightFor(null);
    view.apply?.({ keepView: true });
    if (view.legendFilter) frameLockMatches();
    syncLegend();
  };
  const syncLegendBtn = () => {
    const open = !legendPop.hidden, locked = !!view.legendFilter;
    legendBtn.setAttribute("aria-pressed", String(open || locked));
    legendBtn.toggleClass?.("has-lock", locked);
  };
  const syncLegend = () => {
    legendPop.empty();
    const metricFn = cv.metricOf ? (c) => cv.metricOf(c) : null;
    const depth = summarizeCognitiveDepth(view.map?.cards || [], metricFn);
    if (depth.total >= 1) {
      const dBox = legendPop.createDiv("cw-map-depth-box");
      const dBar = dBox.createDiv("cw-depth-bar");
      for (const [tier, w] of [["remember", depth.pctRemember], ["analyze", depth.pctAnalyze], ["evaluate", depth.pctEvaluate]]) {
        if (w > 0) dBar.createSpan({ cls: `cw-depth-seg is-${tier}`, attr: { style: `width:${w}%` } });
      }
      const dPills = dBox.createDiv("cw-depth-pills");
      for (const [tier, key, pct] of [
        ["remember", "mapDepthRemember", depth.pctRemember],
        ["analyze", "mapDepthAnalyze", depth.pctAnalyze],
        ["evaluate", "mapDepthEvaluate", depth.pctEvaluate]
      ]) {
        const id = `tier:${tier}`;
        const active = view.legendFilter?.id === id;
        const item = {
          id,
          label: t(key, { p: pct }),
          xray: false,
          shallow: false,
          test: (c, m) => !c.draft && !m?.hidden && classifyCognitiveTier(c) === tier
        };
        const pb = dPills.createEl("button", {
          cls: `cw-map-btn cw-depth-pill is-${tier}`,
          text: item.label,
          attr: { "aria-pressed": String(active) }
        });
        pb.onpointerenter = pb.onfocus = () => applyHighlightFor(item);
        pb.onpointerleave = pb.onblur = () => applyHighlightFor(null);
        pb.onclick = () => {
          view.legendFilter = view.legendFilter?.id === id ? null : item;
          applyHighlightFor(null);
          view.apply?.({ keepView: true });
          if (view.legendFilter) frameLockMatches();
          syncLegend();
        };
      }
    }
    legendPop.createDiv({ cls: "cw-hint cw-map-legend-hint", text: t("mapLegendHint") });
    const grid = legendPop.createDiv("cw-map-legend-grid");
    const items = buildLegendItems(view.map, metricFn);
    for (const item of items) {
      const active = view.legendFilter?.id === item.id;
      const b = grid.createEl("button", {
        cls: "cw-map-btn cw-map-leg-item",
        attr: { "aria-pressed": String(active) }
      });
      b.createSpan({ cls: `cw-leg-sw is-${item.id}` });
      b.createSpan({ cls: "cw-leg-lbl", text: t(item.labelKey) });
      b.createSpan({ cls: "cw-leg-cnt", text: String(item.count) });
      b.onpointerenter = b.onfocus = () => applyHighlightFor(item);
      b.onpointerleave = b.onblur = () => applyHighlightFor(null);
      b.onclick = () => {
        view.legendFilter = view.legendFilter?.id === item.id ? null : {
          id: item.id,
          label: t(item.labelKey),
          xray: !!item.xray,
          shallow: !!item.shallow,
          test: item.test
        };
        applyHighlightFor(null);
        view.apply?.({ keepView: true });
        if (view.legendFilter) frameLockMatches();
        syncLegend();
      };
    }
    syncLegendBtn();
  };
  const closeLegend = () => {
    if (legendPop.hidden) return false;
    legendPop.hidden = true;
    applyHighlightFor(null);
    syncLegendBtn();
    return true;
  };
  const toggleLegend = () => {
    legendBtn.click();
  };
  legendBtn.onclick = () => {
    if (legendPop.hidden) {
      syncLegend();
      legendPop.hidden = false;
    } else legendPop.hidden = true;
    syncLegendBtn();
  };
  const syncLocation = () => {
    const areaVal = view.area?.value || "";
    const d = cv.focusedDistrict || (areaVal && areaVal !== "__subjects__" ? view.map?.districts?.find((x) => x.name === areaVal) : null);
    const r = cv.focusedCourt;
    if (!d && !r && areaVal !== "__subjects__") {
      crumbEl.hidden = true;
      return;
    }
    crumbEl.hidden = false;
    crumbEl.empty();
    const root = crumbEl.createEl("button", { cls: "cw-map-btn", text: t("mapOverview") });
    root.onclick = () => {
      if (view.area) view.area.value = "";
      cv.focusedDistrict = cv.focusedCourt = null;
      view.apply?.({ keepView: true });
      cv.reset?.(true);
      syncLocation();
    };
    if (areaVal === "__subjects__" && !d) {
      crumbEl.createSpan({ cls: "cw-map-crumb-sep", text: "›" });
      crumbEl.createSpan({ cls: "cw-map-crumb-cur", text: t("mapCurated") });
    }
    if (d) {
      crumbEl.createSpan({ cls: "cw-map-crumb-sep", text: "›" });
      if (r) {
        const db = crumbEl.createEl("button", { cls: "cw-map-btn", text: d.name });
        db.onclick = () => {
          cv.focusDistrict?.(d, false);
          syncLocation();
        };
      } else crumbEl.createSpan({ cls: "cw-map-crumb-cur", text: d.name });
    }
    if (r) {
      crumbEl.createSpan({ cls: "cw-map-crumb-sep", text: "›" });
      crumbEl.createSpan({ cls: "cw-map-crumb-cur", text: r.name });
    }
    const packCards = r ? r.cards : d ? d.cards : (view.map?.cards || []).filter((c) => c.subject);
    const packLabel = r ? r.name : d ? d.name : t("mapCurated");
    const hasFormal = (packCards || []).some((c) => !c.draft);
    if (hasFormal || d) {
      const acts = crumbEl.createSpan({ cls: "cw-map-crumb-acts" });
      if (hasFormal) {
        const cb = acts.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapCtxCopyPack"), title: t("mapCtxCopyPack") } });
        (0, import_obsidian16.setIcon)(cb, "clipboard-copy");
        cb.onclick = () => copyAiContextPack(view, packLabel, packCards);
      }
      if (d) {
        const isRed = d.sovereignPolicy === "redline";
        const tip = t(isRed ? "mapPolicyAuto" : "mapPolicyRedline");
        const rb = acts.createEl("button", {
          cls: "cw-map-btn cw-map-crumb-redline",
          attr: { "aria-label": tip, title: tip, "aria-pressed": String(isRed) }
        });
        (0, import_obsidian16.setIcon)(rb, "shield");
        rb.onclick = () => setDistrictSovereignPolicy(view, d, isRed ? "" : "redline");
      }
    }
  };
  let lastAngle = null;
  const syncCamera = () => {
    const a = cv.angle ?? -0.48;
    if (lastAngle === null || Math.abs(a - lastAngle) > 1e-3) {
      lastAngle = a;
      const deg = Math.atan2(Math.sin(a), Math.cos(a) * Math.sin(33 * Math.PI / 180)) * 180 / Math.PI;
      needle.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      const rot = Math.abs(Math.atan2(Math.sin(a + 0.48), Math.cos(a + 0.48))) > 0.04;
      dialBtn.toggleClass?.("is-rotated", rot);
    }
    positionHover();
  };
  const runMission = (m) => {
    const p = view.plugin;
    if (m.kind === "cliff" && m.district) {
      cv.focusDistrict?.(m.district, false);
      view._ensureBoundaryMode?.();
      openCliffWatchtowerPopover(view, scene, m.district);
    } else if (m.kind === "weather" && m.cards?.length) {
      const ids = m.cards.map((c) => c.uid);
      p?.walkFromMap?.({ scope: { label: t("mapMissionWeatherScope"), keys: new Set(ids), orderedKeys: ids } });
    } else if (m.kind === "shallow" && m.card) {
      cv.focusCardClose?.(m.card);
      p?.walkFromMap?.({ item: m.card.it, openProbe: true });
    } else if (m.kind === "crystallize" && m.sug?.cards?.length) {
      p?.walkFromMap?.({ mergeCards: m.sug.cards.map((x) => x.it), mergeRetireTag: "crystallized" });
    } else if (m.kind === "hub" && m.card && m.bundle?.length >= 2) {
      cv.focusCardClose?.(m.card);
      p?.walkFromMap?.({ item: m.card.it, redTeamItems: m.bundle.map((x) => x.it), redTeamMode: "redteam" });
    } else if (m.kind === "frontier" && m.topic) {
      openEmptySlotPopover(view, scene, m.topic);
    }
  };
  const syncMissions = () => {
    missionEl.empty();
    const missions = view._missionsDismissed ? [] : pickCognitiveMissions(view.map, { verifiedBridges: cv.verifiedBridges, maxMissions: 3 });
    if (!missions.length) {
      missionEl.hidden = true;
      return;
    }
    missionEl.hidden = false;
    missionEl.createSpan({ cls: "cw-map-missions-h", text: t("mapMissionsHead") });
    for (const m of missions) {
      const b = missionEl.createEl("button", { cls: `cw-map-btn cw-map-mission-chip is-${m.kind}`, text: t(m.labelKey, m.params) });
      b.onclick = () => runMission(m);
    }
    const hideBtn = missionEl.createEl("button", { cls: "cw-map-btn cw-map-mission-hide", text: "×", attr: { "aria-label": t("mapClose") } });
    hideBtn.onclick = () => {
      view._missionsDismissed = true;
      syncMissions();
    };
  };
  syncLegend();
  syncLocation();
  syncMissions();
  syncCamera();
  return {
    syncHover,
    syncLegend,
    syncLocation,
    syncMissions,
    syncCamera,
    isLegendOpen: () => !legendPop.hidden,
    toggleLegend,
    closeLegend,
    dispose: () => {
      if (cv) {
        cv.hoverCardActive = false;
        cv.onRulerHover = cv.onRulerClick = null;
      }
      hoverEl.remove?.();
      legendPop.remove?.();
      crumbEl.remove?.();
      missionEl.remove?.();
      compass.remove?.();
    }
  };
}

// src/ui/pool-map-inspector.js
var import_obsidian17 = require("obsidian");
function summarizeMapPool(p, pool, helpedEntries) {
  p.scheduler.syncFirstSeen?.(pool);
  const local = p.scheduler.local, dates = /* @__PURE__ */ new Map(), weights = /* @__PURE__ */ new Map();
  const rules = p.subjects.list(), helpedLookup = getCachedHelpedLookup(p, helpedEntries), tutorDepthMap = getTutorDepthMap(p);
  const cards = allCards(pool).map((it) => {
    if (!dates.has(it.file)) dates.set(it.file, !!p.poolService.journalDate(it.file));
    const journal = dates.get(it.file);
    const subject = journal ? rules.find((r) => it.links.some((l) => r.links.has(l)))?.name : p.subjects.ruleSubject(it);
    const key = local.noteKey(it), schedKey = p.scheduler.noteKey(it);
    const blockId = key.startsWith("b:") ? key.slice(key.lastIndexOf("#") + 1) : null;
    const subs = local.subCardsOf(it);
    const records = subs.map((sc) => local.state.cards[sc.cardId]).filter((r) => r?.reps);
    const subCardIds = subs.map((sc) => sc.cardId);
    if (!weights.has(subject)) weights.set(subject, local.resolveWeights(subject));
    const tutorCount = tutorDepthMap.get(key) || tutorDepthMap.get(itemUid(it)) || 0;
    const bornDay = p.scheduler.bornDayOf ? p.scheduler.bornDayOf(it) : "";
    return {
      it,
      journal,
      subject,
      blockId,
      noteKey: key,
      schedKey,
      records,
      subCardIds,
      bornDay,
      helped: helpedCountInLookup(helpedLookup, it),
      tutorCount,
      weights: weights.get(subject),
      legacy: !!p.ankiClient.nidOf(it)
    };
  });
  for (const d of pool.inbox || []) {
    const rawLinks = [...(d.cards || []).flatMap((x) => x.links || []), ...extractWikiLinks(d.text, { basename: true, lower: true })];
    const links = [...new Set(rawLinks.filter(Boolean))];
    const subject = rules.find((r) => links.some((l) => r.links.has(l)))?.name || null;
    const it = {
      file: d.file,
      line: d.line,
      end: d.end,
      text: d.text,
      kind: d.cards?.[0]?.kind || "card",
      links,
      type: d.type,
      typeTag: d.cards?.[0]?.typeTag || null
    };
    cards.push({ it, journal: true, subject, draft: d, noteKey: "", bornDay: d.dateIso || "", helped: 0, tutorCount: 0 });
  }
  return cards;
}
async function runImportAnki(view) {
  const p = view.plugin;
  if (view._importingAnki || p.mobile || !p.scheduler.isLocal()) return;
  view._importingAnki = true;
  new import_obsidian17.Notice(t("mapImportingAnki"));
  try {
    const res = await p.scheduler.local.importFromAnki();
    new import_obsidian17.Notice(t("mapImportedAnki", { n: res.imported || 0 }));
    for (const v of p.views()) v.recheck?.();
    if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
  } catch (e) {
    new import_obsidian17.Notice(t("mapFail", { e: shortErr(e) }));
  } finally {
    view._importingAnki = false;
  }
}
async function doUncard(view, c) {
  const p = view.plugin;
  const res = await p.poolService.uncard(c.it);
  if (!res.ok) {
    new import_obsidian17.Notice(t(res.reason));
    return;
  }
  commitWithUndo(p, {
    field: "pruned",
    msg: t("uncarded", { f: c.it.file.basename }),
    undo: res.undo,
    onUndo: async (ok) => {
      if (!ok) return;
      p.notify("pool", { renderViews: true });
      if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
    }
  });
  p.notify("pool", { renderViews: true });
  if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
}
async function doFixDupId(view, c) {
  const p = view.plugin, fc = view.app.metadataCache.getFileCache(c.it.file);
  const existing = /* @__PURE__ */ new Set([
    ...view.map.cards.map((x) => x.id).filter(Boolean),
    ...Object.keys(fc?.blocks || {}).map((id) => id.toLowerCase())
  ]);
  const newId = generateUniqueBlockId(existing);
  const re = new RegExp(`(^|\\s)\\^${escapeRe(c.id)}(?=\\s|$)`, "i");
  const hit = rankedBlockIds(c.it, fc).find((x) => x.id.toLowerCase() === c.id.toLowerCase());
  const targetLine = hit ? hit.line : c.it.line;
  const inBlock = targetLine >= c.it.line && targetLine <= (c.it.end ?? c.it.line);
  const raw = inBlock ? c.it.text : splitLines(await view.app.vault.cachedRead(c.it.file))[targetLine] || "";
  const nextText = raw.replace(re, `$1^${newId}`);
  if (nextText === raw) {
    new import_obsidian17.Notice(t("changed"));
    return;
  }
  markInternalWrite(p);
  const res = await swapExactBlock(view.app.vault, c.it.file, inBlock ? c.it.line : targetLine, raw, nextText);
  if (!res.ok) {
    new import_obsidian17.Notice(t("changed"));
    return;
  }
  invalidateVaultCaches(p, { pool: true });
  commitWithUndo(p, {
    field: "pruned",
    msg: t("mapFixedDup", { id: newId }),
    undo: async () => {
      markInternalWrite(p);
      const ok = await restoreExact(view.app.vault, c.it.file, res.after, res.before);
      if (ok) invalidateVaultCaches(p, { pool: true });
      return ok;
    },
    onUndo: async (ok) => {
      if (!ok) return;
      p.notify("pool", { renderViews: true });
      if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
    }
  });
  p.notify("pool", { renderViews: true });
  if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
}
async function doQueueTutor(view, c) {
  const p = view.plugin;
  const res = await queueTutorItem(p, {
    text: c.it.text,
    src: itemSrcRef(c.it),
    reason: t(categories[c.category]),
    todayIso: p.tracker.businessDay()
  });
  if (!res.ok) {
    new import_obsidian17.Notice(t(res.reason, { p: res.targetPath || "" }));
    return;
  }
  commitWithUndo(p, {
    field: "inboxActed",
    msg: t("queuedTutorMsg"),
    undo: res.undo,
    onUndo: (ok) => {
      if (ok) p.notify("inbox", { renderViews: true });
    }
  });
  p.notify("inbox", { renderViews: true });
}
function renderDraftInspector(view, host, card, c) {
  const p = view.plugin, d = c.draft, todayIso = p.tracker.businessDay();
  const meta = card.createDiv("cw-triage-meta cw-map-meta");
  meta.createSpan({ cls: "cw-score-chip", text: t("mapDraftCat") });
  meta.createSpan({ text: t("draftStats", { c: d.cardCount, b: d.blankCount }) });
  if (d.type) meta.createSpan({ cls: "cw-type-badge", text: d.type });
  if (d.meta?.reason) meta.createSpan({ cls: "cw-muted-tag", text: d.meta.reason });
  const content = card.createDiv("cw-map-content");
  view.inspectMd = view.addChild(new import_obsidian17.Component());
  renderCardMarkdown(view, content, cardMd(d.text), d.file.path, view.inspectMd).addClass("cw-map-md");
  renderSrcLink(view, card, d);
  const refreshAll = async (ok, mapOpts = {}) => {
    if (!ok) return;
    if (p.notify) p.notify("inbox", { pool: false, onlyInbox: true, mapEvent: null, renderViews: true });
    else for (const v of p.views()) if (v.activeMode === "inbox") v.render();
    if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true, ...mapOpts });
  };
  const actions = card.createDiv("cw-actions cw-map-actions");
  const promBtn = actions.createEl("button", { cls: "mod-cta", text: t("promote") });
  promBtn.onclick = async () => {
    promBtn.disabled = true;
    try {
      const res = await promoteDraft(p, d, todayIso);
      if (!res.ok) {
        new import_obsidian17.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      playSoundCue(p, "stamp");
      commitWithUndo(p, { field: "inboxActed", msg: t("promotedTo", { p: res.targetPath }), undo: res.undo, onUndo: (ok) => refreshAll(ok) });
      await refreshAll(true, { solidifyText: stripCwMeta(d.text).trim() });
    } finally {
      if (promBtn.isConnected) promBtn.disabled = false;
    }
  };
  const disBtn = actions.createEl("button", { text: t("dismiss") });
  disBtn.onclick = async () => {
    disBtn.disabled = true;
    try {
      const res = await dismissDraft(p, d, todayIso);
      if (!res.ok) {
        new import_obsidian17.Notice(t(res.reason));
        return;
      }
      playSoundCue(p, "erase");
      commitWithUndo(p, { field: "inboxActed", msg: t("dismissedMsg"), undo: res.undo, onUndo: (ok) => refreshAll(ok) });
      await refreshAll(true);
    } finally {
      if (disBtn.isConnected) disBtn.disabled = false;
    }
  };
  actions.createEl("button", { text: t("mapDraftDetail") }).onclick = () => p.walkFromMap({ inboxDraft: d });
  const src = actions.createEl("button", {
    cls: "cw-src-link cw-src-tail",
    text: d.file.basename + "#L" + (d.line + 1),
    attr: { "aria-label": t("openSrc") + " · " + d.file.path }
  });
  src.onclick = (e) => openAt(view.app, d.file, d.line, e);
}
function renderRetentionSparkline(parent, c, m, simOff) {
  if (c.draft || m.burned || !(m.record?.s > 0)) return;
  const doc = parent.ownerDocument;
  if (!doc?.createElementNS) return;
  const NS = "http://www.w3.org/2000/svg";
  const s = m.record.s, maxD = Math.max(14, Math.min(90, Math.round(s * 2.5)));
  const nowMs2 = Date.now() + (simOff || 0) * DAY_MS;
  const elapsed = m.record.last ? clamp((nowMs2 - m.record.last) / DAY_MS, 0, maxD) : 0;
  const W = 220, H = 40, px = (d) => 4 + d / maxD * (W - 8), py = (r) => 4 + (1 - clamp(r, 0, 1)) * (H - 8);
  const wrap = parent.createDiv("cw-map-curve");
  const svg = doc.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "cw-map-curve-svg");
  const mk = (tag, attrs) => {
    const el = doc.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };
  const y90 = py(0.9).toFixed(1);
  svg.appendChild(mk("line", { x1: 4, y1: y90, x2: W - 4, y2: y90, class: "cw-curve-ref" }));
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const tDay = i / 24 * maxD;
    pts.push(`${px(tDay).toFixed(1)},${py(forgettingCurve(tDay, s, c.weights)).toFixed(1)}`);
  }
  svg.appendChild(mk("polygon", { points: `${px(0).toFixed(1)},${H - 4} ${pts.join(" ")} ${px(maxD).toFixed(1)},${H - 4}`, class: "cw-curve-area" }));
  svg.appendChild(mk("polyline", { points: pts.join(" "), class: "cw-curve-line" }));
  svg.appendChild(mk("circle", { cx: px(elapsed).toFixed(1), cy: py(forgettingCurve(elapsed, s, c.weights)).toFixed(1), r: 3.4, class: "cw-curve-dot" }));
  wrap.appendChild(svg);
  const cap = wrap.createDiv("cw-map-curve-cap");
  cap.createSpan({ text: t("mapCurveLabel", { s: +s.toFixed(1) }) });
  cap.createSpan({ text: t("mapCurveHorizon", { d: maxD }) });
}
function renderMapInspector(view, host, c) {
  if (!host) return;
  if (view.inspectMd) {
    view.removeChild(view.inspectMd);
    view.inspectMd = null;
  }
  host.empty();
  if (!c) {
    host.hidden = true;
    return;
  }
  host.hidden = false;
  const p = view.plugin, it = c.it;
  const bar = host.createDiv("cw-map-bar");
  bar.createEl("strong", { text: c.district === c.court ? c.court : c.district + " › " + c.court });
  const siblings = !c.draft ? (c.courtObj?.cards || []).filter((x) => !x.draft && !view.canvas?.metricOf?.(x)?.hidden) : [];
  const sibIdx = siblings.indexOf(c);
  if (siblings.length >= 2 && sibIdx >= 0) {
    const sibNav = bar.createSpan({ cls: "cw-map-sib-nav" });
    const stepSib = (dir) => {
      const nxt = siblings[(sibIdx + dir + siblings.length) % siblings.length];
      view.inspect(nxt);
      view.canvas?.animateTo?.(nxt.x, nxt.y, (nxt.height || 0) * 0.35, Math.max(view.canvas.zoom || 1, 2.2));
    };
    const pb = sibNav.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapSibPrev") } });
    (0, import_obsidian17.setIcon)(pb, "chevron-left");
    pb.onclick = () => stepSib(-1);
    sibNav.createSpan({ cls: "cw-map-sib-pos", text: `${sibIdx + 1}/${siblings.length}` });
    const nb = sibNav.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapSibNext") } });
    (0, import_obsidian17.setIcon)(nb, "chevron-right");
    nb.onclick = () => stepSib(1);
  }
  const closeBtn = bar.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
  (0, import_obsidian17.setIcon)(closeBtn, "x");
  closeBtn.onclick = () => view.inspect(null);
  const card = host.createDiv("cw-map-card cw-harvest-item is-selected");
  if (c.draft) {
    renderDraftInspector(view, host, card, c);
    return;
  }
  const simOff = view.canvas?.timeState?.offsetDays || 0;
  const m = simOff && view.canvas?.metricOf ? view.canvas.metricOf(c) : c;
  const meta = card.createDiv("cw-triage-meta cw-map-meta");
  if (simOff !== 0) {
    meta.createSpan({ cls: "cw-score-chip", text: t("mapSimTag", { d: simOff > 0 ? `+${simOff}d` : `${simOff}d` }) });
  }
  if (m.approximate) meta.createSpan({ cls: "cw-muted-tag", text: t("mapApproxTag") });
  if (m.burned || m.height > PILLAR_BASE_HEIGHT) {
    meta.createSpan({ cls: "cw-score-chip", text: m.burned ? t("mapBurned") : stageLabel(m.stage) });
  }
  if (it.typeTag || it.type) meta.createSpan({ cls: "cw-type-badge", text: it.typeTag || it.type });
  const showCat = !(m.burned || m.height > PILLAR_BASE_HEIGHT && c.category === "active_fsrs");
  if (showCat) meta.createSpan({ cls: "cw-meta-sep", text: t(categories[c.category]) });
  if (m.record?.s) meta.createSpan({ text: t("mapDays", { n: +m.record.s.toFixed(1) }) });
  if (m.recall < 0.95) meta.createSpan({ text: t("mapRecall", { n: Math.round(m.recall * 100) }) });
  if (c.tutorCount > 0) meta.createSpan({ cls: "cw-score-chip", text: t("mapTutorDepth", { n: c.tutorCount }) });
  const crystCount = view.map?.crystallizedByTopic?.get(String(c.court || "").toLowerCase()) || 0;
  if (!simOff && c.topology?.silentMastery) meta.createSpan({ cls: "cw-alpha-chip", text: t("mapSilentMasteryTag") });
  else if (c.topology?.isHub) meta.createSpan({ cls: "cw-alpha-chip", text: t("mapHubTag", { n: c.topology.hubDistricts }) });
  else if (!simOff && c.topology?.shallowTower > 0) meta.createSpan({ cls: "cw-muted-tag", text: t("mapShallowTag") });
  else if (!simOff && c.topology?.deepSeed) meta.createSpan({ cls: "cw-score-chip", text: t("mapDeepSeedTag") });
  else if (crystCount > 0) meta.createSpan({ cls: "cw-score-chip", text: t("mapCrystallizedBadge", { n: crystCount }) });
  if (m.helped > 0) meta.createSpan({ cls: "cw-helped-badge", text: t("mapAssetsHelped", { n: m.helped }) });
  if (c.duplicate) meta.createSpan({ text: t("mapDup", { n: c.duplicate }) });
  const front = mapFace(it, {}, false), back = mapFace(it, {}, true), hasBack = front !== back;
  const text = hasBack && view.inspectFull ? back : front;
  const content = card.createDiv("cw-map-content");
  view.inspectMd = view.addChild(new import_obsidian17.Component());
  renderCardMarkdown(view, content, text, it.file.path, view.inspectMd).addClass("cw-map-md");
  renderRetentionSparkline(card, c, m, simOff);
  const neighbors = collectBridgeNeighbors(c, view.map, {
    verifiedBridges: view.canvas?.verifiedBridges,
    metricOf: view.canvas?.metricOf ? (a) => view.canvas.metricOf(a) : null,
    limit: 12
  });
  if (neighbors.length) {
    const box = card.createDiv("cw-map-bridges");
    box.createDiv({ cls: "cw-map-bridges-h", text: t("mapBridgesHead", { n: neighbors.length }) });
    const list = box.createDiv("cw-map-bridges-list");
    const renderChips = (showAll) => {
      list.empty();
      const shown = showAll ? neighbors : neighbors.slice(0, 6);
      const items = shown.map((nb) => {
        const link = nb.sharedLinks[0] || "";
        const court = nb.card.court || "";
        const tail = court && court.toLowerCase() !== link.toLowerCase() ? ` · ${court}` : nb.crossDistrict && nb.card.district ? ` · ${nb.card.district}` : "";
        const baseLbl = (nb.verified ? "◆ " : "") + (link || court) + tail;
        const preview = plain(mapFace(nb.card.it, {}, false)).replace(/\s+/g, " ").trim().slice(0, 70);
        return { nb, baseLbl, preview };
      });
      const labelCounts = /* @__PURE__ */ new Map();
      for (const item of items) labelCounts.set(item.baseLbl, (labelCounts.get(item.baseLbl) || 0) + 1);
      for (const { nb, baseLbl, preview } of items) {
        const dup = (labelCounts.get(baseLbl) || 0) > 1 && preview;
        const lbl = dup ? `${baseLbl} · ${preview.slice(0, 12)}${preview.length > 12 ? "…" : ""}` : baseLbl;
        const chip = list.createEl("button", {
          cls: "cw-map-bridge-chip" + (nb.verified ? " is-verified" : ""),
          text: lbl,
          attr: { "aria-label": t("mapBridgeFlyTip") + (preview ? " · " + preview : "") }
        });
        chip.onpointerenter = () => {
          if (view.canvas) {
            view.canvas.bridgeFocus = nb.card;
            view.canvas.invalidate?.();
          }
        };
        chip.onpointerleave = () => {
          if (view.canvas && view.canvas.bridgeFocus === nb.card) {
            view.canvas.bridgeFocus = null;
            view.canvas.invalidate?.();
          }
        };
        chip.onclick = () => {
          if (view.canvas) view.canvas.bridgeFocus = null;
          view.inspect(nb.card);
          view.canvas?.animateTo?.(nb.card.x, nb.card.y, (nb.card.height || 0) * 0.35, Math.max(view.canvas.zoom || 1, 2.2));
        };
      }
      if (!showAll && neighbors.length > 6) {
        const more = list.createEl("button", { cls: "cw-map-bridge-chip", text: t("mapBridgesMore", { n: neighbors.length - 6 }) });
        more.onclick = () => renderChips(true);
      }
    };
    renderChips(false);
  }
  const crystSug = c.courtObj?.crystallizeSuggest;
  if (crystSug && getInboxDir(p)) {
    const callout = card.createDiv("cw-map-callout");
    callout.createSpan({ text: t("mapCrystallizeHint", { n: crystSug.count }) });
    callout.createEl("button", { text: t("mapCrystallizeBtn", { n: crystSug.count }) }).onclick = () => p.walkFromMap({
      mergeCards: crystSug.cards.map((x) => x.it),
      mergeRetireTag: "crystallized"
    });
  }
  const actions = card.createDiv("cw-actions cw-map-actions cw-map-actions-primary");
  const walkBtn = actions.createEl("button", { cls: "mod-cta", text: t("mapWalkHere") });
  walkBtn.onclick = () => p.walkFromMap({ item: it });
  if (hasBack) {
    const toggleBtn = actions.createEl("button", { text: t(view.inspectFull ? "mapHideFull" : "mapShowFull") });
    toggleBtn.onclick = () => {
      view.inspectFull = !view.inspectFull;
      renderMapInspector(view, host, c);
    };
  }
  const subjects = p.subjects.list();
  if (!c.subject && c.links.length && subjects.length) {
    const sel = actions.createEl("select", { cls: "cw-map-assign", attr: { "aria-label": t("mapAssignSubj") } });
    sel.createEl("option", { text: t("mapAssignSubj"), value: "" });
    for (const s of subjects) sel.createEl("option", { text: s.name, value: s.name });
    sel.onchange = async () => {
      const name = sel.value;
      if (!name) return;
      const prevSubjects = p.settings.subjects;
      const res = appendLinkToSubjectRules(prevSubjects, name, c.court);
      if (!res.changed) return;
      p.settings.subjects = res.text;
      await p.saveSettings();
      commitWithUndo(p, {
        field: "pruned",
        msg: t("mapAssignedSubj", { link: c.court, subject: name }),
        undo: async () => {
          if (p.settings.subjects !== res.text) return false;
          p.settings.subjects = prevSubjects;
          await p.saveSettings();
          return true;
        },
        onUndo: async (ok) => {
          if (!ok) return;
          if (p.notify) p.notify("settings", { renderViews: true });
          else for (const v of p.views()) v.render();
          if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
        }
      });
      if (p.notify) p.notify("settings", { renderViews: true });
      else for (const v of p.views()) v.render();
      if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
    };
  }
  if (c.duplicate > 1 && c.id) {
    actions.createEl("button", { text: t("mapFixDup") }).onclick = () => doFixDupId(view, c);
  }
  if (!p.mobile && p.scheduler.isLocal() && c.category === "anki_legacy") {
    actions.createEl("button", { text: t("mapImportAnki") }).onclick = () => runImportAnki(view);
  }
  const src = actions.createEl("button", {
    cls: "cw-src-link cw-src-tail",
    text: it.file.basename + "#L" + (it.line + 1),
    attr: { "aria-label": t("openSrc") + " · " + it.file.path }
  });
  src.onclick = (e) => openAt(view.app, it.file, it.line, e);
  const moreSpecs = [];
  if (c.category !== "empty_shell" && c.category !== "fleeting_pseudo") {
    moreSpecs.push({ label: t("tutorProbeBtn"), attr: { "aria-label": t("tutorProbeTip") }, run: () => p.walkFromMap({ item: it, openProbe: true }) });
  }
  if (c.topology?.shallowTower > 0) {
    moreSpecs.push({ label: t("scenarioBtn"), run: () => p.walkFromMap({ item: it, openScenario: true }) });
  }
  if (c.topology?.bridgeUids?.length) {
    const ids = [c.uid, ...c.topology.bridgeUids];
    moreSpecs.push({
      label: t("mapBridgeWalk"),
      run: () => p.walkFromMap({ item: it, scope: { label: t("mapBridgeWalkLabel", { topic: c.court }), keys: new Set(ids), orderedKeys: ids } })
    });
  }
  const redBundle = pickRedTeamBundle(c, view.map);
  if (redBundle.length >= 2) {
    const bundleIts = redBundle.map((x) => x.it);
    moreSpecs.push({ label: t("redTeamBtn", { n: redBundle.length }), run: () => p.walkFromMap({ item: it, redTeamItems: bundleIts, redTeamMode: "redteam" }) });
    moreSpecs.push({ label: t("transferShortBtn"), attr: { "aria-label": t("transferMenu") }, run: () => p.walkFromMap({ item: it, redTeamItems: bundleIts, redTeamMode: "transfer" }) });
  }
  if (getInboxDir(p) && (c.category === "overgrown_or_dupid" || c.category === "elliptical_stem" || c.braced || c.topology?.shallowTower > 0)) {
    moreSpecs.push({ label: t("mapQueueTutor"), run: () => doQueueTutor(view, c) });
  }
  if (["fleeting_pseudo", "empty_shell", "unanchored_knowledge"].includes(c.category)) {
    moreSpecs.push({ label: t("uncardShort"), run: () => doUncard(view, c) });
  }
  if (moreSpecs.length) {
    const more = card.createEl("details", { cls: "cw-map-more" });
    more.createEl("summary", { text: t("mapInspMoreBtn", { n: moreSpecs.length }) });
    const moreActions = more.createDiv("cw-actions cw-map-actions cw-map-actions-more");
    for (const s of moreSpecs) {
      moreActions.createEl("button", { text: s.label, ...s.attr ? { attr: s.attr } : {} }).onclick = s.run;
    }
  }
}
function renderMapGuide(host, onClose) {
  host.empty();
  const bar = host.createDiv("cw-map-bar");
  bar.createEl("strong", { text: t("mapGuideTitle") });
  const closeBtn = bar.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
  (0, import_obsidian17.setIcon)(closeBtn, "x");
  closeBtn.onclick = () => onClose?.();
  const list = host.createDiv("cw-map-guide-list");
  const sections = [
    ["mapGuideBlocksH", "mapGuideBlocksB"],
    ["mapGuideUseH", "mapGuideUseB"],
    ["mapGuideAlgoH", "mapGuideAlgoB"],
    ["mapGuidePalaceH", "mapGuidePalaceB"],
    ["mapGuideRefsH", "mapGuideRefsB"]
  ];
  sections.forEach(([hk, bk], i) => {
    const sec = list.createEl("details", { cls: "cw-map-guide-sec", attr: i < 2 ? { open: "" } : {} });
    sec.open = i < 2;
    sec.createEl("summary", { text: t(hk) });
    sec.createEl("p", { text: t(bk) });
  });
  const foot = host.createDiv("cw-map-guide-foot");
  foot.createEl("a", {
    cls: "cw-map-guide-link",
    text: t("mapGuideWiki"),
    attr: { href: MAP_WIKI_URL, target: "_blank", rel: "noopener noreferrer" }
  });
}

// src/ui/pool-map-view.js
var MAP_VIEW = "card-walk-map";
function button(parent, icon, key, action, cls = "cw-map-btn") {
  const b = parent.createEl("button", { cls, attr: { "aria-label": t(key) } });
  if (icon) (0, import_obsidian18.setIcon)(b, icon);
  else b.setText(t(key));
  b.onclick = action;
  return b;
}
function modeButton(parent, icon, tipKey, labelKey, onToggle) {
  const b = parent.createEl("button", { cls: "cw-map-btn cw-map-mode", attr: { "aria-label": t(tipKey) } });
  (0, import_obsidian18.setIcon)(b, icon);
  b.createSpan({ text: t(labelKey) });
  b.onclick = () => b.setAttribute("aria-pressed", String(!!onToggle()));
  return b;
}
var PoolMapView = class extends import_obsidian18.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.seq = 0;
    this.flowCount = 0;
  }
  getViewType() {
    return MAP_VIEW;
  }
  getDisplayText() {
    return t("mapTitle");
  }
  getIcon() {
    return "map";
  }
  async onOpen() {
    bindMapKeys(this);
    this.registerEvent(this.app.workspace.on("css-change", () => this.canvas?.refreshTheme ? this.canvas.refreshTheme() : this.canvas?.invalidate()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf !== this.leaf || !this.map) return;
      if (this._staleReload || this.version !== this.revision()) {
        const force = !!this._staleReload;
        this._staleReload = this._staleDirty = false;
        this.loadMap(force, { keepCamera: true });
      } else if (this._staleDirty) {
        this._staleDirty = false;
        this.updateLegend?.();
        this.updateStats();
        this.apply({ keepView: true });
        this.updateHud();
      }
    }));
    await this.loadMap();
  }
  revision() {
    const p = this.plugin;
    return [p.settings.schedulerMode, p.scheduler.local.state.updatedAt || 0, p.poolService?.cache?.at || 0, p.settings.subjects, p.settings.boostLinks, p.settings.inboxFolder, JSON.stringify(p.settings.sovereignZones || {})].join("|");
  }
  cleanup(bumpSeq = true) {
    if (bumpSeq) this.seq++;
    clearTimeout(this._searchTimer);
    this._searchTimer = null;
    this.timeCtrl?.dispose();
    this.selectCtrl?.dispose();
    this.mapHud?.dispose();
    this.mapNav?.dispose();
    this.canvas?.dispose();
    if (this.inspectMd) this.removeChild(this.inspectMd);
    this.canvas = this.map = this.inspected = this.inspectMd = this.guideEl = this.guideBtn = this.themeBtn = this.assetsEl = this.byUid = this.byNoteKey = this.timeCtrl = this.selectCtrl = this.multiSelected = this.createdCtrl = this.createdTests = this.mapHud = this.mapNav = this.matchNav = this.helpedEntries = this.sceneEl = this.hudStackEl = this.matches = this.notes = this.tests = this.legendFilter = this._syncBoundaryBar = this._ensureBoundaryMode = this.alphaBtn = this.xrayBtn = this.followBtn = this.healthBtn = this.inspectorEl = this.stats = this.empty = this.search = this.area = this.type = this.hud = this.position = this.walkBtn = this.clearBtn = null;
    this.createdFilter = "";
    this.contentEl.empty();
  }
  async onClose() {
    this.cleanup();
    this.plugin.viewClosed();
  }
  async loadMap(force = false, { keepCamera = false, solidifyText = "" } = {}) {
    const hadMap = keepCamera && !!this.map, cam = keepCamera ? this.canvas?.saveCamera() : null;
    const xray = keepCamera ? !!this.canvas?.xray : false, alphaMode = keepCamera ? !!this.canvas?.alphaMode : false;
    const follow = keepCamera ? !!this.canvas?.follow : false, boundaryMode = keepCamera ? !!this.canvas?.boundaryMode : false, healthMode = keepCamera ? !!this.canvas?.healthMode : false;
    const prevUid = keepCamera ? this.inspected?.uid : null, prevMulti = keepCamera ? (this.multiSelected || []).map((c) => c.uid) : null;
    const prevFilters = hadMap ? { q: this.search?.value || "", area: this.area?.value || "", type: this.type?.value || "", created: this.createdFilter || "" } : null;
    const p = this.plugin, el = this.contentEl, seq = ++this.seq;
    let status = null;
    if (!hadMap) {
      this.cleanup(false);
      el.addClass("cw-map");
      status = el.createDiv({ cls: "cw-map-message", text: t("mapScan") });
    }
    try {
      if (force) p.notify?.("pool");
      const [pool, helpedEntries, retiredCount, crystallizedByTopic, aiBoundary] = await Promise.all([
        p.poolService.walk(),
        readHelpedEntries(p),
        readRetiredCount(p),
        readCrystallizedMap(p),
        scanAiBoundary(p)
      ]);
      if (seq !== this.seq) return;
      const notes = p.scheduler.enabled ? await p.scheduler.openNotes(pool).catch(() => null) : null;
      if (seq !== this.seq) return;
      const nextNotes = notes && { ...notes, open: new Set(notes.open), due: new Set(notes.due) };
      const map = annotateMapTopology(auditPool(summarizeMapPool(p, pool, helpedEntries), split(p.settings.boostLinks), Date.now(), p.subjects.list().map((s) => s.name)));
      map.crystallizedByTopic = crystallizedByTopic;
      detectCrystallizeCourts(map);
      classifyBoundaryZones(map, aiBoundary);
      applySovereignPolicies(map, p.settings.sovereignZones);
      detectSilentMastery(map, aiBoundary?.activeTopicHits, aiBoundary?.lapseTopics);
      const rev = this.revision();
      if (hadMap) this.cleanup(false);
      this.notes = nextNotes;
      this.retiredCount = retiredCount;
      this.helpedEntries = helpedEntries;
      this.version = rev;
      if (!map.cards.length) {
        renderMapEmptyState(this, el, status);
        return;
      }
      this.map = map;
      status?.remove();
      this.build(cam, prevUid, xray, alphaMode, follow, solidifyText, boundaryMode, prevFilters, healthMode, prevMulti);
    } catch (e) {
      if (!el.isConnected || seq !== this.seq) return;
      if (hadMap) {
        new import_obsidian18.Notice(t("mapFail", { e: shortErr(e) }));
        return;
      }
      this.cleanup(false);
      const msg = el.createDiv({ cls: "cw-map-message", text: t("mapFail", { e: shortErr(e) }) });
      button(msg, null, "retry", () => this.loadMap(true));
    }
  }
  build(cam = null, prevUid = null, xray = false, alphaMode = false, follow = false, solidifyText = "", boundaryMode = false, prevFilters = null, healthMode = false, prevMulti = null) {
    const el = this.contentEl, p = this.plugin;
    this.legendFilter = null;
    this.byUid = /* @__PURE__ */ new Map();
    this.byNoteKey = /* @__PURE__ */ new Map();
    for (const c of this.map.cards) {
      this.byUid.set(c.uid, c);
      if (c.noteKey && !this.byNoteKey.has(c.noteKey)) this.byNoteKey.set(c.noteKey, c);
      if (c.schedKey && !this.byNoteKey.has(c.schedKey)) this.byNoteKey.set(c.schedKey, c);
    }
    this.map.byUid = this.byUid;
    const head = el.createDiv("cw-map-head");
    (0, import_obsidian18.setIcon)(head.createSpan(), "map");
    head.createEl("strong", { text: t("mapTitle") });
    head.createSpan({ text: t("mapCount", { n: this.map.cards.length - this.map.draftCount }) });
    this.hud = head.createEl("button", { cls: "cw-map-hud", attr: { "aria-label": t("open") } });
    this.hud.onclick = () => p.openView(true);
    this.stats = head.createDiv("cw-map-stats");
    this.themeBtn = button(head, "palette", "mapThemeTip", () => p.toggleUiTheme?.());
    button(head, "refresh-cw", "mapRefresh", () => this.loadMap(true, { keepCamera: true }));
    const bar = el.createDiv("cw-map-toolbar");
    this.search = bar.createEl("input", { type: "search", placeholder: t("mapFind"), attr: { "aria-label": t("mapFind") } });
    this.search.oninput = () => {
      clearTimeout(this._searchTimer);
      this._searchTimer = setTimeout(() => this.apply(), 150);
    };
    this.area = bar.createEl("select", { attr: { "aria-label": t("mapAreas") } });
    this.area.createEl("option", { text: t("mapAreas"), value: "" });
    const curatedCount = this.map.cards.filter((c) => c.subject).length;
    if (curatedCount > 0 && curatedCount < this.map.cards.length) this.area.createEl("option", { text: t("mapCurated") + " · " + curatedCount, value: "__subjects__" });
    for (const d of this.map.districts) this.area.createEl("option", { text: d.name + " · " + d.count, value: d.name });
    this.type = bar.createEl("select", { attr: { "aria-label": t("mapTypes") } });
    this.type.onchange = () => this.apply();
    this.createdCtrl = attachMapCreatedFilters(this, bar);
    this.area.onchange = () => {
      this.apply({ keepView: true });
      const val = this.area.value, d = val && val !== "__subjects__" ? this.map.districts.find((x) => x.name === val) : null;
      if (val === "__subjects__") this.canvas?.focusBounds(this.map.districts.filter((x) => x.cards.some((c) => c.subject)));
      else if (d) this.canvas?.focusDistrict(d, false);
      else this.canvas?.reset(true);
      this.mapHud?.syncLocation();
    };
    this.matchNav = attachMapMatchNav(this, bar);
    this.position = this.matchNav.pos;
    this.walkBtn = button(bar, null, "mapWalkScope", () => this.walkCurrentScope(), "cw-map-btn cw-map-walk-btn");
    this.clearBtn = button(bar, "x", "mapClear", () => {
      this.search.value = this.area.value = this.type.value = "";
      this.createdFilter = "";
      this.legendFilter = null;
      closeMapPopovers(this.sceneEl);
      renderDraftPreviewBanner(this.sceneEl, null);
      if (this.canvas) {
        this.canvas.ghostPreview = this.canvas.legendHighlight = this.canvas.activeRulerDays = null;
        this.canvas._legendXray = this.canvas._legendShallow = false;
        this.canvas.reset(true);
      }
      this.apply({ keepView: true });
      this.mapHud?.syncLegend();
    });
    const body = el.createDiv("cw-map-body"), scene = this.sceneEl = body.createDiv("cw-map-scene");
    const cv = this.canvas = new PoolMapCanvas(scene, (c, mod) => this.selectCtrl ? this.selectCtrl.onPick(c, mod) : this.inspect(c), () => this.mapHud?.syncHover(), (d) => this.onDistrictFocus(d));
    cv.map = this.map;
    cv.playMode = p.isPlayMode();
    cv.xray = xray;
    cv.alphaMode = alphaMode;
    cv.follow = follow;
    cv.boundaryMode = boundaryMode;
    cv.healthMode = healthMode;
    cv.verifiedBridges = new Set(p.scheduler.local?.state?.bridges || []);
    cv.spotlights = activeSpotlights(p.local?.spotlights, p.tracker.businessDay());
    cv.onFollowChange = (on) => this.followBtn?.setAttribute("aria-pressed", String(!!on));
    cv.onEmptyClick = (name) => openEmptySlotPopover(this, scene, name);
    cv.onCourt = (d, _r) => this.onDistrictFocus(d);
    cv.onCameraChange = () => {
      this.mapHud?.syncCamera();
      this.mapNav?.sync();
    };
    this.applyTheme();
    if (cam) cv.restoreCamera(cam);
    this.seedTrail();
    const hudStack = this.hudStackEl = scene.createDiv("cw-map-hud-stack");
    const legend = hudStack.createDiv("cw-map-legend");
    legend.createSpan({ text: t(p.scheduler.isLocal() ? "mapHeight" : "mapLocal") });
    this.assetsEl = legend.createSpan();
    this.updateLegend();
    if (this.map.draftCount) {
      legend.createEl("button", { cls: "cw-map-btn", text: t("mapDraft", { n: this.map.draftCount }) }).onclick = () => {
        this.type.value = this.type.value === "inbox_draft" ? "" : "inbox_draft";
        this.apply();
      };
    }
    if (!p.mobile && p.scheduler.isLocal() && this.map.legacyCount > 0) {
      legend.createEl("button", { cls: "cw-map-btn cw-map-anki-btn", text: t("mapImportAnki") + ` (${this.map.legacyCount})` }).onclick = () => runImportAnki(this);
    }
    this.mapHud = attachMapHud(this, scene, legend, hudStack);
    this.mapNav = attachMapNav(this, scene);
    this.empty = hudStack.createDiv("cw-map-empty");
    this.empty.hidden = true;
    const tools = scene.createDiv("cw-map-tools");
    tools.createSpan({ cls: "cw-map-tools-hint", text: t(p.mobile ? "mapTouch" : "mapHelp") });
    const lenses = tools.createSpan({ cls: "cw-map-lenses" });
    this.alphaBtn = modeButton(lenses, "sparkles", "mapAlphaView", "mapAlphaShort", () => (cv.invalidate(), cv.alphaMode = !cv.alphaMode));
    this.alphaBtn.setAttribute("aria-pressed", String(cv.alphaMode));
    this.healthBtn = modeButton(lenses, "activity", "mapHealthTip", "mapHealthShort", () => (cv.invalidate(), cv.healthMode = !cv.healthMode));
    this.healthBtn.setAttribute("aria-pressed", String(cv.healthMode));
    this.xrayBtn = modeButton(lenses, "layers", "mapXray", "mapXrayShort", () => {
      cv.xray = !cv.xray;
      if (cv.xray && !this.map.tutoredCount) new import_obsidian18.Notice(t("mapXrayEmpty"));
      cv.invalidate();
      return cv.xray;
    });
    this.xrayBtn.setAttribute("aria-pressed", String(cv.xray));
    this.followBtn = modeButton(lenses, "navigation", "mapFollow", "mapFollowShort", () => {
      cv.follow = !cv.follow;
      if (cv.follow) cv.focusCardClose(this.inspected || cv.activeWalk);
      return cv.follow;
    });
    this.followBtn.setAttribute("aria-pressed", String(cv.follow));
    this.timeCtrl = attachMapTimeControls(this, scene, lenses);
    attachMapBoundaryControls(this, scene, lenses);
    tools.createSpan({ cls: "cw-map-sep" });
    button(tools, "minus", "mapZoomOut", () => cv.magnify(0.8));
    button(tools, "plus", "mapZoomIn", () => cv.magnify(1.25));
    button(tools, "scan", "mapReset", () => cv.reset(true));
    button(tools, "locate-fixed", "mapCenter", () => {
      const target = this.inspected || cv.activeWalk;
      if (!target) return;
      if (cv.zoom < 2.2) cv.focusCardClose(target);
      else cv.focus(target);
    });
    this.guideBtn = button(tools, "help-circle", "mapGuide", () => this.toggleGuide());
    this.guideBtn.setAttribute("aria-pressed", "false");
    this.inspectorEl = scene.createDiv("cw-map-inspector");
    this.inspectorEl.hidden = true;
    this.guideEl = scene.createDiv("cw-map-guide");
    this.guideEl.hidden = true;
    this.selectCtrl = attachMapSelection(this, scene);
    this.updateStats();
    if (prevFilters) {
      if (this.search) this.search.value = prevFilters.q;
      if (this.area && [...this.area.options].some((o) => o.value === prevFilters.area)) this.area.value = prevFilters.area;
      if (this.type && [...this.type.options].some((o) => o.value === prevFilters.type)) this.type.value = prevFilters.type;
      this.createdFilter = prevFilters.created || "";
    }
    this.apply({ keepView: true });
    const walkView = p.views()[0], st = walkView?.selected?.cwState?.st;
    if (st?.it) this.onWalkEvent({ type: "select", it: st.it, st, flow: walkView.flow }, { initial: true });
    if (solidifyText) {
      const headLine = splitLines(solidifyText)[0].trim();
      const hit = this.map.cards.find((x) => !x.draft && x.it.text.trim().startsWith(headLine));
      if (hit) {
        if (p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: hit, kind: "solidify", from: 0, label: t("promoteFloat") });
        cv.focus(hit, false);
      }
    }
    if (prevMulti?.length) this.selectCtrl?.restore(prevMulti);
    else if (prevUid && this.byUid.has(prevUid)) this.inspect(this.byUid.get(prevUid));
    this.updateHud();
  }
  applyTheme() {
    applyMapTheme(this);
  }
  seedTrail() {
    seedMapTrail(this);
  }
  resolveCard(it) {
    if (!it) return null;
    return this.byUid?.get(itemUid(it)) || this.byNoteKey?.get(this.plugin.scheduler.noteKey(it)) || null;
  }
  toggleGuide(force = this.guideEl?.hidden) {
    if (!this.guideEl) return;
    const open = Boolean(force);
    this.guideEl.hidden = !open;
    this.guideBtn?.setAttribute("aria-pressed", String(open));
    if (open) {
      closeMapPopovers(this.sceneEl);
      this.mapHud?.closeLegend();
      if (this.inspected) this.inspect(null);
      renderMapGuide(this.guideEl, () => this.toggleGuide(false));
    }
  }
  refreshInspector() {
    if (this.inspected && this.inspectorEl) renderMapInspector(this, this.inspectorEl, this.inspected);
  }
  inspect(c) {
    closeMapPopovers(this.sceneEl);
    if (c && this.multiSelected?.length) this.selectCtrl?.clear(false);
    if (c && this.guideEl && !this.guideEl.hidden) this.toggleGuide(false);
    this.inspected = c || null;
    this.inspectFull = false;
    if (this.canvas) {
      this.canvas.ghostPreview = this.canvas.bridgeFocus = null;
      this.canvas.selected = c || this.canvas.activeWalk || null;
      this.canvas.invalidate();
    }
    this.mapHud?.syncHover();
    renderDraftPreviewBanner(this.sceneEl, null);
    renderMapInspector(this, this.inspectorEl, this.inspected);
    this.createdCtrl?.sync();
    this.matchNav?.sync();
  }
  walkCurrentScope() {
    const intent = buildMapWalkIntent(this);
    if (intent) this.plugin.walkFromMap(intent);
  }
  onDistrictFocus(d) {
    if (this.area) this.area.value = d ? d.name : "";
    this.apply({ keepView: true });
    this.mapHud?.syncLocation();
    if (d && this.canvas?.boundaryMode && (d.boundaryZone === "cliff" || d.boundaryZone === "novice_cliff") && this.sceneEl) {
      openCliffWatchtowerPopover(this, this.sceneEl, d);
    }
  }
  updateHud() {
    if (!this.hud) return;
    const p = this.plugin, done = p.tracker.goalDone(), goal = p.tracker.goalTarget();
    const parts = [t(done >= goal ? "goalMet" : "goal", { done, goal })];
    if (p.isPlayMode() && this.flowCount >= 2) parts.push(`✦ ${this.flowCount}`);
    if (this.canvas?.trail?.length) parts.push(t("mapTrailCount", { n: this.canvas.trail.length }));
    this.hud.setText(parts.join(" · "));
    this.hud.toggleClass("is-met", done >= goal);
    this.hud.setAttr?.("data-flow", p.isPlayMode() ? String(flowTier(this.flowCount)) : "0");
  }
  updateLegend() {
    if (!this.assetsEl?.isConnected || !this.map) return;
    const assets = [
      this.map.helpedTotal ? t("mapAssetsHelped", { n: this.map.helpedTotal }) : "",
      this.map.tutoredCount ? t("mapAssetsTutored", { n: this.map.tutoredCount }) : "",
      this.retiredCount ? t("mapRenewed", { n: this.retiredCount }) : ""
    ].filter(Boolean);
    this.assetsEl.setText(assets.join(" · "));
    this.assetsEl.hidden = !assets.length;
  }
  updateStats() {
    const { cards, active, missing, empty, uncategorized } = this.map;
    this.stats.empty();
    const tests = buildMapFilterTests(this);
    this.tests = tests;
    this.createdTests = buildMapCreatedTests(this.plugin?.tracker?.businessDay?.() || "");
    const testEntries = Object.entries(tests), createdEntries = Object.entries(this.createdTests);
    const counts = Object.fromEntries(testEntries.map(([id]) => [id, 0]));
    const createdCounts = Object.fromEntries(createdEntries.map(([id]) => [id, 0]));
    for (const c of cards) {
      for (const [id, fn] of testEntries) if (fn(c)) counts[id]++;
      for (const [id, fn] of createdEntries) if (fn(c)) createdCounts[id]++;
    }
    this.createdCtrl?.sync(createdCounts);
    const prev = this.type.value;
    this.type.empty();
    this.type.createEl("option", { text: t("mapTypes"), value: "" });
    for (const id of Object.keys(tests)) {
      this.type.createEl("option", { value: id, text: t(categories[id] || id) + " · " + counts[id] });
    }
    this.type.value = prev;
    const rate = ((p0) => p0 > 0 && p0 < 0.1 ? "<0.1%" : p0.toFixed(1) + "%")(100 * active / Math.max(1, cards.length - (this.map.draftCount || 0)));
    for (const [key, n, id] of [
      ["mapRate", active, "active_fsrs"],
      ["mapMissing", missing, "mapMissing"],
      ["mapUnsorted", uncategorized, "mapUnsorted"],
      ["mapEmpty", empty.length]
    ]) {
      const b = this.stats.createEl("button", { cls: "cw-map-stat" });
      b.createEl("b", { text: String(n) + (id === "active_fsrs" ? " · " + rate : "") });
      b.createSpan({ text: t(key) });
      if (id) b.dataset.filter = id;
      b.onclick = () => {
        if (id) {
          this.type.value = this.type.value === id ? "" : id;
          this.apply();
        } else this.empty.hidden = !this.empty.hidden;
      };
    }
    renderEmptySlotBar(this, this.empty, empty);
    this.mapHud?.syncLegend?.();
    this.mapHud?.syncMissions?.();
  }
  apply({ keepView = false } = {}) {
    const q = this.search.value.trim().toLowerCase(), area = this.area.value, test = this.tests[this.type.value], createdTest = this.createdTests?.[this.createdFilter], lf = this.legendFilter;
    const cv = this.canvas;
    this.matches = this.map.cards.filter((c) => (!area || (area === "__subjects__" ? !!c.subject : c.district === area)) && (!test || test(c)) && (!createdTest || createdTest(c)) && (!lf || lf.test(c, cv?.metricOf ? cv.metricOf(c) : c)) && (!q || (c._search ?? (c._search = [c.it.text, c.it.file.path, ...c.links].join(" ").toLowerCase())).includes(q)));
    for (const b of this.stats.querySelectorAll("[data-filter]")) b.setAttribute("aria-pressed", String(b.dataset.filter === this.type.value));
    const hasFilter = !!(q || area || this.type.value || this.createdFilter || lf);
    cv.filter = this.matches.length === this.map.cards.length ? null : new Set(this.matches);
    cv.filteredDistricts = cv.filter ? new Set(this.matches.map((c) => c.districtObj).filter(Boolean)) : null;
    cv.shallowHighlight = this.type.value === "mapShallowTower" || !!lf?.shallow;
    cv.activeRulerDays = lf?.rulerDays ?? null;
    cv._legendXray = !!lf?.xray;
    cv._legendShallow = !!lf?.shallow;
    this.createdCtrl?.sync();
    this.matchNav?.sync();
    this.mapHud?.syncLocation?.();
    this.mapNav?.sync?.();
    this.clearBtn.disabled = !hasFilter;
    this.walkBtn.disabled = this.matches.length === 0;
    if (!keepView && hasFilter && this.matches.length) cv.focus(this.matches[0], false);
    cv.invalidate();
  }
  syncCard(c) {
    recomputeMapStats(this.map);
    updateCardTopology(this.map, c);
    this.version = this.revision();
  }
  onWalkEvent(evt, opts = {}) {
    if (!this.map || !this.canvas || !evt) return;
    const p = this.plugin, cv = this.canvas;
    const hidden = typeof this.containerEl?.isShown === "function" && !this.containerEl.isShown();
    if (hidden) {
      if (evt.type === "uncard" || evt.type === "inboxChanged" || evt.type === "answer" || evt.type === "burn" || evt.type === "helped" || evt.type === "tutor") this._staleReload = true;
      return;
    }
    if (evt.type === "playMode") {
      cv.playMode = !!evt.on;
      this.updateHud();
      cv.invalidate();
      return;
    }
    if (evt.type === "goalMet") {
      if (p.isPlayMode() && p.settings.fxAnim && !reducedMotion()) {
        cv.goalCelebrate = { start: cv.win.performance.now() };
        cv.invalidate();
      }
      this.updateHud();
      return;
    }
    if (evt.type === "bridgesUpdated") {
      cv.verifiedBridges = new Set(p.scheduler.local?.state?.bridges || []);
      const c0 = evt.cards?.[0] ? this.resolveCard(evt.cards[0]) : null;
      if (c0 && p.settings.fxAnim && !reducedMotion()) {
        cv.addPulse({ card: c0, kind: "bridge", label: t("mapBridgeVerifiedPulse") });
        cv.focus(c0, false);
      }
      this.mapHud?.syncMissions?.();
      cv.invalidate();
      return;
    }
    if (evt.type === "uncard" || evt.type === "inboxChanged") {
      this.loadMap(true, { keepCamera: true });
      return;
    }
    if (evt.type === "previewDraft") {
      const pl = evt.preview ? resolveDraftPlacement(evt.preview, this.map, p.subjects?.list?.() || []) : null;
      const exactCard = pl?.mode === "draft" || pl?.mode === "lapse" ? pl.card : null;
      cv.ghostPreview = pl && !exactCard ? pl : null;
      if (exactCard) cv.selected = exactCard;
      if (pl) {
        const t0 = exactCard || pl;
        if (cv.follow) cv.focusCardClose(t0);
        else cv.focus(t0, false);
      }
      if (pl?.mode === "lapse" && exactCard && p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: exactCard, kind: "checkin" });
      if (this.sceneEl) renderDraftPreviewBanner(this.sceneEl, pl);
      cv.invalidate();
      return;
    }
    if (evt.type === "hint") {
      const nh = evt.ease ?? null;
      if (cv.hint !== nh) {
        cv.hint = nh;
        cv.invalidate();
      }
      return;
    }
    if (evt.type === "select") {
      const passive = opts.initial || evt.reason === "refill" || evt.reason === "reveal";
      cv.ghostPreview = null;
      if (this.sceneEl) renderDraftPreviewBanner(this.sceneEl, null);
      this.flowCount = evt.flow?.count || 0;
      cv.flowTier = p.isPlayMode() ? flowTier(this.flowCount) : 0;
      const c2 = evt.it ? this.resolveCard(evt.it) : null;
      cv.activeWalk = c2;
      if (!passive && this.inspected) this.inspect(null);
      else if (!this.inspected) cv.selected = c2;
      if (c2 && p.scheduler.isLocal() && evt.st?.revealed && !evt.st?.answered && evt.st?.reviewable && evt.st?.card) {
        const card = evt.st.card, now = Date.now();
        const grades = p.settings.simpleRating ? [1, 3] : [1, 2, 3, 4];
        const fsrsOpts = p.scheduler.local.fsrsOpts(now, card.cardId, card.reps, false, card._subject);
        cv.predictions = Object.fromEntries(grades.map((g) => {
          const next = reviewCard(card, g, now, fsrsOpts).card;
          const labelKey = p.settings.simpleRating ? g === 1 ? "simpleAgain" : "simpleGood" : "ease" + g;
          const ivl = next.q === 2 ? next.ivl || next.s : Math.max(0.01, (next.due - now) / DAY_MS);
          return [g, { h: pillarHeight(next), ivl, label: t(labelKey) }];
        }));
      } else cv.predictions = null;
      cv.hint = null;
      if (c2 && !passive) {
        if (cv.follow) cv.focusCardClose(c2);
        else cv.focus(c2, false);
      }
      this.updateHud();
      cv.invalidate();
      return;
    }
    const c = evt.it ? this.resolveCard(evt.it) : null;
    if (!c) return;
    if (evt.type === "answer") {
      this.flowCount = evt.flow?.count || 0;
      cv.flowTier = p.isPlayMode() ? flowTier(this.flowCount) : 0;
      const oldHeight = c.solid, key = p.scheduler.noteKey(c.it);
      if (p.scheduler.isLocal() && (evt.undone || evt.card?.cardId)) {
        const rawRecs = p.scheduler.local.subCardsOf(c.it).map((sc) => p.scheduler.local.state.cards[sc.cardId]);
        if (evt.undone || rawRecs.some((r) => r?.reps)) {
          applyCardMetrics(c, rawRecs, Date.now());
          this.syncCard(c);
        }
      }
      cv.predictions = cv.hint = null;
      if (evt.undone) {
        if (key) this.notes?.open.add(key);
        if (cv.trail.at(-1) === c) cv.trail.pop();
      } else {
        this.notes?.open.delete(key);
        this.notes?.due.delete(key);
        if (cv.trail.at(-1) !== c) cv.trail.push(c);
        if (p.settings.fxAnim && !reducedMotion()) {
          if (p.isPlayMode() && evt.stageHit?.major) cv.addPulse({ card: c, kind: "milestone", from: oldHeight, label: `${stageLabel(evt.stageHit.from.id)} → ${stageLabel(evt.stageHit.to.id)}` });
          else if (p.isPlayMode() && (evt.rescued || evt.ghostCleared)) cv.addPulse({ card: c, kind: "rescue", from: oldHeight, label: t(evt.ghostCleared ? "ghostClearedFloat" : "rescuedFloat") });
          else cv.addPulse({ card: c, kind: evt.ease >= 3 ? "grow" : "checkin", from: oldHeight });
        }
      }
      this.updateLegend?.();
      this.updateStats();
      this.apply({ keepView: true });
      this.updateHud();
    } else if (evt.type === "burn") {
      const key = p.scheduler.noteKey(c.it);
      if (evt.undone) {
        if (p.scheduler.isLocal()) applyCardMetrics(c, p.scheduler.local.subCardsOf(c.it).map((sc) => p.scheduler.local.state.cards[sc.cardId]), Date.now());
        else {
          c.burned = false;
          c.stage = c.record?.reps > 0 ? stageOf(c.record.ivl || c.record.s, 2).id : 0;
          c.shortTerm = c.height > PILLAR_BASE_HEIGHT && ((c.record?.s || 0) < 7 || (c.record?.reps || 0) <= 2);
        }
        this.notes?.open.add(key);
      } else {
        c.burned = true;
        c.shortTerm = false;
        c.stage = 4;
        this.notes?.open.delete(key);
        this.notes?.due.delete(key);
        if (p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: c, kind: "burn", label: t("burnFloat") });
      }
      this.syncCard(c);
      this.updateStats();
      this.apply({ keepView: true });
      this.updateHud();
    } else if (evt.type === "helped") {
      c.helped = Math.max(0, (c.helped || 0) + (evt.delta || 1));
      this.syncCard(c);
      this.updateLegend?.();
      this.updateStats();
      this.apply({ keepView: true });
      if ((evt.delta || 1) > 0 && p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: c, kind: "star", label: "★" });
    } else if (evt.type === "tutor") {
      const oldDepth = c.depth || 0;
      c.tutorCount = Math.max(0, Number(evt.count) || 0);
      c.depth = tutorFoundationDepth(c.tutorCount);
      this.syncCard(c);
      this.updateLegend?.();
      this.updateStats();
      if ((evt.delta ?? 1) > 0 && p.settings.fxAnim && !reducedMotion()) {
        cv.addPulse({ card: c, kind: "dig", fromDepth: oldDepth, label: t("mapTutorDepth", { n: c.tutorCount }) });
        if (cv.follow) cv.focusCardClose(c);
        else cv.focus(c, false);
      }
    }
    if (this.inspected === c) renderMapInspector(this, this.inspectorEl, c);
    cv.invalidate();
  }
};

// src/ui/view.js
var import_obsidian29 = require("obsidian");

// src/ui/focus.js
var import_obsidian19 = require("obsidian");
var FocusController = class {
  constructor(view) {
    this.view = view;
    this.focused = false;
    this.handlers = [];
    this.ro = null;
    this.roWin = null;
    this._roRaf = null;
  }
  cancelRecenter() {
    if (this._roRaf != null) {
      ((this.roWin || window).cancelAnimationFrame || cancelAnimationFrame)(this._roRaf);
      this._roRaf = null;
    }
  }
  dispose() {
    this.cancelRecenter();
    this.ro?.disconnect();
    this.ro = null;
    this.roWin = null;
    this.unbindKeys();
  }
  unbindKeys() {
    const scope = this.view.scope;
    for (const h of this.handlers) scope?.unregister(h);
    this.handlers = [];
  }
  bindKeys() {
    this.unbindKeys();
    const v = this.view, hm = v.app.hotkeyManager;
    const keysOf = (id, fallback) => hm?.getHotkeys?.(id) || hm?.getDefaultHotkeys?.(id) || fallback;
    const bind = (keys, fn) => (keys || []).map((h) => v.scope.register(h.modifiers || [], h.key, () => {
      fn();
      return false;
    }));
    this.handlers = [
      ...bind(keysOf("bullet:zoom-in", [{ modifiers: ["Alt", "Mod"], key: "ArrowRight" }]), () => this.enter()),
      ...bind(keysOf("bullet:zoom-out", [{ modifiers: ["Alt", "Mod"], key: "ArrowLeft" }]), () => this.exit())
    ];
  }
  onEscape(evt, viewType) {
    if (!this.focused || evt.key !== "Escape" || evt.metaKey || evt.ctrlKey || evt.altKey || evt.shiftKey || evt.isComposing) return;
    if (typeof evt.target?.closest === "function" && evt.target.closest(".cw-tutor-drawer, .cw-draft-ed, .cw-tutor-save")) return;
    if (this.view.app.workspace.getActiveViewOfType(viewType) !== this.view) return;
    this.exit();
    evt.preventDefault();
    evt.stopPropagation();
  }
  enter() {
    const v = this.view;
    const sel = v.selected?.isConnected && v.selected.matches(LIVE_SEL) ? v.selected : null;
    const c = sel || v.contentEl.querySelector(LIVE_SEL);
    if (!c) {
      new import_obsidian19.Notice(t("noFocus"));
      return;
    }
    if (this.focused && c.hasClass("is-focus")) return;
    const before = c.getBoundingClientRect().top;
    this.focused = true;
    v.contentEl.addClass("cw-focus-mode");
    this.focusOn(c, before);
  }
  focusOn(c, before, dir = 1) {
    const v = this.view, el = v.contentEl;
    el.querySelectorAll(".cw-walk.is-focus").forEach((x) => {
      if (x !== c) {
        x.removeClass("is-focus", "has-more");
        x.setCssStyles({ marginTop: "" });
      }
    });
    c.addClass("is-focus");
    c.toggleClass("has-more", el.querySelectorAll(LIVE_SEL).length > 1 || !!v.walkQueue?.length);
    v.select(c);
    el.scrollTop = 0;
    this.place(c);
    if (before == null) flipIn(c, dir);
    else glide(c, before - c.getBoundingClientRect().top);
    const win = el.ownerDocument?.defaultView || window, RO = win.ResizeObserver || ResizeObserver;
    if (!this.ro || this.roWin !== win) {
      this.cancelRecenter();
      this.ro?.disconnect();
      this.roWin = win;
      this.ro = typeof RO === "function" ? new RO(() => {
        if (this._roRaf != null) return;
        this._roRaf = (win.requestAnimationFrame || requestAnimationFrame)(() => {
          this._roRaf = null;
          this.recenter();
        });
      }) : null;
    }
    this.ro?.disconnect();
    this.ro?.observe(el);
    this.ro?.observe(c);
  }
  place(c) {
    c.setCssStyles({ marginTop: "" });
    const el = this.view.contentEl;
    const topOf = () => {
      let y2 = 0, n = c;
      for (; n && n !== el; n = n.offsetParent) y2 += n.offsetTop;
      return n === el ? y2 : null;
    };
    const y = topOf();
    if (y == null) return;
    const want = el.scrollTop + (el.clientHeight - c.offsetHeight) / 2;
    if (want <= y) return;
    const win = c.ownerDocument?.defaultView || window;
    const base = parseFloat((win.getComputedStyle || getComputedStyle)(c).marginTop) || 0;
    let push = base + want - y;
    c.setCssStyles({ marginTop: Math.round(push) + "px" });
    push += want - topOf();
    c.setCssStyles({ marginTop: Math.round(Math.max(0, push)) + "px" });
  }
  recenter() {
    const c = this.focused && this.view.contentEl.querySelector(".cw-walk.is-focus:not(.is-exiting)");
    if (!c) return;
    const before = c.offsetTop;
    this.place(c);
    if (!c.getAnimations?.().length) glide(c, before - c.offsetTop);
  }
  flipOut(c, dir = 1) {
    if (!c?.isConnected || !c.animate || reducedMotion()) return;
    const el = this.view.contentEl, box = el.getBoundingClientRect(), r = c.getBoundingClientRect();
    const ghost = c.cloneNode(true);
    ghost.className = "cw-card cw-flip-ghost";
    ghost.setCssStyles({
      top: `${r.top - box.top - el.clientTop + el.scrollTop}px`,
      left: `${r.left - box.left - el.clientLeft}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      marginTop: "0"
    });
    el.appendChild(ghost);
    const origin = dir > 0 ? "50% 0%" : "50% 100%";
    ghost.animate([
      { transform: flipPose(0, 0), transformOrigin: origin, opacity: 1 },
      { transform: flipPose(-32 * dir, -34 * dir), transformOrigin: origin, opacity: 0 }
    ], { duration: GLIDE_MS, easing: GLIDE_EASE, fill: "forwards" }).finished.catch(() => {
    }).then(() => ghost.remove());
  }
  exit() {
    if (!this.focused) return;
    const v = this.view, el = v.contentEl;
    const c = el.querySelector(".cw-walk.is-focus");
    const before = c?.getBoundingClientRect().top;
    this.focused = false;
    this.cancelRecenter();
    this.ro?.disconnect();
    el.removeClass("cw-focus-mode");
    if (!c) return;
    c.removeClass("is-focus", "has-more");
    c.setCssStyles({ marginTop: "" });
    c.scrollIntoView({ block: "nearest" });
    glide(c, before - c.getBoundingClientRect().top);
    if (!reducedMotion()) {
      for (const x of el.querySelectorAll(".cw-sec, .cw-walk")) {
        if (x !== c && x !== c.parentElement) x.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: GLIDE_MS, easing: "ease" });
      }
    }
  }
};

// src/ui/gamepad.js
var GamepadController = class {
  constructor(view, viewType) {
    this.view = view;
    this.viewType = viewType;
    this.raf = null;
    this.prev = /* @__PURE__ */ new Map();
    this.lastStickDir = 0;
    this.lastActAt = 0;
    this.bound = false;
    this._rafWin = null;
  }
  win() {
    return this.view.contentEl?.ownerDocument?.defaultView || window;
  }
  doc() {
    return this.view.contentEl?.ownerDocument || document;
  }
  bind() {
    if (this.bound) return;
    this.bound = true;
    const win = this.win(), doc = this.doc();
    this.view.registerDomEvent(win, "gamepadconnected", () => this.sync());
    this.view.registerDomEvent(win, "gamepaddisconnected", () => this.sync());
    this.view.registerDomEvent(doc, "visibilitychange", () => this.sync());
    this.view.registerDomEvent(win, "focus", () => this.sync());
    this.view.registerDomEvent(win, "blur", () => this.sync());
    this.view.registerEvent?.(this.view.app?.workspace?.on?.("active-leaf-change", () => this.sync()));
  }
  pads() {
    try {
      const list = this.win().navigator?.getGamepads?.();
      if (!list) return [];
      const out = [];
      for (let i = 0; i < list.length; i++) {
        const g = list[i];
        if (g && g.connected) out.push(g);
      }
      return out;
    } catch {
      return [];
    }
  }
  canPoll() {
    const v = this.view, doc = this.doc();
    if (!v.plugin.settings.gamepadEnabled || doc.hidden) return false;
    if (v.activeMode === "inbox" || v.activeMode === "tutor") return false;
    if (v.app?.workspace?.getActiveViewOfType?.(this.viewType) !== v) return false;
    if (typeof doc.hasFocus === "function" && !doc.hasFocus()) return false;
    return true;
  }
  sync() {
    this.bind();
    if (!this.canPoll() || !this.pads().length) {
      this.stop();
      return;
    }
    if (this.raf == null) {
      const win = this.win();
      this._rafWin = win;
      this.raf = (win.requestAnimationFrame || requestAnimationFrame)(() => this.tick());
    }
  }
  stop() {
    if (this.raf != null) {
      ((this._rafWin || window).cancelAnimationFrame || cancelAnimationFrame)(this.raf);
      this.raf = null;
      this._rafWin = null;
    }
    this.prev.clear();
    this.lastStickDir = 0;
  }
  dispose() {
    this.stop();
  }
  activeCard() {
    const v = this.view;
    const cur = v.selected?.isConnected && v.selected.matches(LIVE_SEL) ? v.selected : null;
    if (cur) return cur;
    const first = v.contentEl.querySelector(LIVE_SEL);
    if (first) v.select(first, true);
    return first;
  }
  fire(action) {
    if (!action) return;
    const now = (this.win().performance || performance).now();
    if (now - this.lastActAt < 140) return;
    this.lastActAt = now;
    const v = this.view;
    if (action.type === "nav") {
      v.stepCard(action.dir);
      return;
    }
    if (action.type === "back") {
      v.back();
      return;
    }
    if (action.type === "focus") {
      if (v.focus.focused) v.focus.exit();
      else v.focus.enter();
      return;
    }
    const c = this.activeCard();
    if (!c) return;
    const btn = action.type === "reveal" ? c.querySelector(".cw-reveal") : c.querySelector(`.cw-ease.is-${action.ease}`);
    if (btn && !btn.disabled) btn.click();
  }
  tick() {
    this.raf = null;
    if (!this.canPoll()) {
      this.stop();
      return;
    }
    const pads = this.pads();
    if (!pads.length) {
      this.stop();
      return;
    }
    const v = this.view, p = v.plugin, doc = this.doc(), ae = doc.activeElement;
    const canAct = !(typeof ae?.closest === "function" && ae.closest("input, textarea, select, [contenteditable='true']"));
    for (let pi = 0; pi < pads.length; pi++) {
      const pad = pads[pi];
      let prevBtns = this.prev.get(pad.index);
      if (!prevBtns) {
        prevBtns = Array.from({ length: pad.buttons.length }, () => false);
        this.prev.set(pad.index, prevBtns);
      }
      const btns = pad.buttons;
      let opts = null;
      for (let i = 0; i < btns.length; i++) {
        const pressed = !!btns[i]?.pressed;
        if (canAct && pressed && !prevBtns[i]) {
          if (!opts) {
            const c = this.activeCard();
            opts = { revealed: !!c?.cwState?.st?.revealed, simpleRating: !!p.settings.simpleRating };
          }
          this.fire(mapGamepadAction(i, opts));
        }
        prevBtns[i] = pressed;
      }
      if (prevBtns.length > btns.length) prevBtns.length = btns.length;
      const ay = Number(pad.axes?.[1]) || 0;
      const dir = ay < -0.6 ? -1 : ay > 0.6 ? 1 : 0;
      if (Math.abs(ay) < 0.35) this.lastStickDir = 0;
      else if (canAct && dir && dir !== this.lastStickDir) {
        this.lastStickDir = dir;
        this.fire({ type: "nav", dir });
      }
    }
    if (this.prev.size > pads.length) {
      for (const k of this.prev.keys()) {
        if (!pads.some((pad) => pad.index === k)) this.prev.delete(k);
      }
    }
    const win = this.win();
    this._rafWin = win;
    this.raf = (win.requestAnimationFrame || requestAnimationFrame)(() => this.tick());
  }
};

// src/ui/sync-panel.js
var import_obsidian20 = require("obsidian");
function renderSync(view) {
  const el = view.syncEl;
  if (!el?.isConnected) return;
  const p = view.plugin;
  if (p.scheduler?.isLocal()) {
    el.empty();
    if (!p.ankiOffer) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.className = "cw-sync is-ok is-off";
    const line2 = el.createDiv({ cls: "cw-sync-line" });
    line2.createSpan({ cls: "cw-dot" });
    line2.createSpan({ cls: "cw-sync-text", text: t("localModeStatus") });
    const box = el.createDiv({ cls: "cw-anki-offer" });
    box.createDiv({ cls: "cw-anki-offer-text", text: t(p.ankiOffer === "live" ? "ankiOfferLive" : "ankiOfferVault") });
    const btns = box.createDiv({ cls: "cw-anki-offer-btns" });
    btns.createEl("button", { cls: "cw-btn mod-cta", text: t("ankiOfferYes") }).addEventListener("click", () => p.setSchedulerMode("anki"));
    btns.createEl("button", { cls: "cw-btn", text: t("ankiOfferNo") }).addEventListener("click", () => p.dismissAnkiOffer());
    return;
  }
  el.hidden = false;
  const v = p.sync.statusView();
  el.empty();
  el.className = `cw-sync is-${v.level}`;
  const line = el.createDiv({ cls: "cw-sync-line" });
  line.createSpan({ cls: "cw-dot" });
  line.createSpan({ cls: "cw-sync-text", text: v.text });
  if (p.sync.relay.on) line.createSpan({ cls: "cw-sync-caret", text: view.syncOpen ? "▾" : "▸" });
  if (v.sub) el.createDiv({ cls: "cw-sync-sub", text: v.sub });
  if (v.hint) el.createDiv({ cls: "cw-sync-hint", text: v.hint });
  line.onclick = () => {
    if (!p.sync.relay.on) return;
    view.syncOpen = !view.syncOpen;
    if (view.syncOpen) p.sync.poll();
    renderSync(view);
  };
  if (view.syncOpen && p.sync.relay.on) renderSyncDetail(view, el.createDiv({ cls: "cw-sync-detail" }));
}
function renderSyncDetail(view, box) {
  const p = view.plugin, now = Date.now();
  box.createDiv({ cls: "cw-sync-h", text: t("devices") });
  for (const [id, d] of Object.entries(p.sync.devices || {}).sort((a, b) => b[1].at - a[1].at)) {
    const row = box.createDiv({ cls: "cw-dev" + (now - d.at < (d.kind === "mobile" ? PHONE_ACTIVE_MS : ONLINE_MS) ? " is-on" : "") });
    row.createSpan({ text: (d.kind === "mobile" ? "📱 " : "💻 ") + (d.name || id) + (id === p.local.dev ? t("thisDev") : "") });
    row.createSpan({ cls: "cw-dev-at", text: ago(d.at) + (d.kind === "desktop" ? ` · ${d.anki ? t("ankiOn") : t("ankiOff")}` : "") });
  }
  box.createDiv({ cls: "cw-sync-h", text: t("recent") });
  const list = p.sync.recentAnswers();
  if (!list.length) {
    box.createDiv({ cls: "cw-hint", text: t("none") });
    return;
  }
  const step = (st, label, done, warn) => st.createSpan({ cls: "cw-stage" + (done ? " is-done" : "") + (warn ? " is-bad" : ""), text: label });
  for (const x of list.slice(0, 30)) {
    const row = box.createDiv({ cls: "cw-ans" }), stage = x.state;
    row.createSpan({ cls: "cw-ans-at", text: (0, import_obsidian20.moment)(x.at).format("HH:mm") });
    row.createSpan({ cls: `cw-ans-ease is-${x.ease}`, text: t("ease" + x.ease) });
    row.createSpan({ cls: "cw-ans-dev", text: p.sync.devName(x.dev) });
    const st = row.createSpan({ cls: "cw-stages" });
    step(st, t("stSaved"), true);
    st.createSpan({ cls: "cw-stage-sep", text: "→" });
    step(st, t("stUp"), stage !== "local");
    st.createSpan({ cls: "cw-stage-sep", text: "→" });
    step(
      st,
      stage === "rejected" ? t("rejectedAs", { e: x.err || "" }) : stage === "applied" ? `${t("stAnki")} · ${x.ivl ? t("ivl", { n: x.ivl }) : t("ivl0")}` : t("stAnki"),
      stage === "applied",
      stage === "rejected"
    );
  }
}

// src/ui/harvest-view.js
var import_obsidian24 = require("obsidian");

// src/ui/inbox-tools.js
var import_obsidian21 = require("obsidian");
async function queueWalkCard(view, it, reason) {
  const p = view.plugin;
  const res = await queueTutorItem(p, { text: it.text, src: itemSrcRef(it), reason, todayIso: p.tracker.businessDay() });
  if (!res.ok) {
    new import_obsidian21.Notice(t(res.reason, { p: res.targetPath || "" }));
    return false;
  }
  commitWithUndo(p, { field: "inboxActed", scope: "walk", msg: t("queuedTutorMsg"), undo: res.undo });
  return true;
}
async function triggerMarkHelped(view, it, cardEl, anchorEl, { badgeEl = null, onChanged = null } = {}) {
  const p = view.plugin;
  const res = await logHelpedCard(p, it, p.tracker.businessDay());
  if (!res.ok) return false;
  await onChanged?.();
  recordSessionHelped(view.recap, 1);
  p.emitMap?.({ type: "helped", it, delta: 1 });
  playTriageFx(view, anchorEl || cardEl, "star");
  if (p.isPlayMode()) {
    if (cardEl) flashCardSweep(cardEl);
    if (badgeEl) FX.pulsePill(badgeEl);
  }
  commitWithUndo(p, {
    field: "helped",
    scope: "walk",
    msg: t("markedHelpedMsg"),
    undo: res.undo,
    onUndo: async (ok) => {
      if (!ok) return;
      await onChanged?.();
      recordSessionHelped(view.recap, -1);
      p.emitMap?.({ type: "helped", it, delta: -1 });
    }
  });
  return true;
}
function renderLeechBar(view, cardEl, st, onUncard) {
  cardEl.querySelector(".cw-leech")?.remove();
  const p = view.plugin, lt = Math.max(0, Number(p.settings.leechThreshold) || 0), lapses = Number(st.card?.lapses) || 0;
  if (!st.revealed || st.answered || !lt || lapses < lt) return;
  const bar = cardEl.createDiv({ cls: "cw-leech" });
  bar.createSpan({ cls: "cw-leech-msg", text: t(p.isPlayMode() ? "leechPlayMsg" : "leechMsg", { n: lapses }) });
  const btns = bar.createSpan({ cls: "cw-leech-btns" });
  btns.createEl("button", { text: t("copyTutor") }).onclick = async (evt) => {
    evt.stopPropagation();
    const r = evt.currentTarget.getBoundingClientRect();
    if (await copyTutorPrompt(buildCardTutorPrompt(st.it, t("leechMsg", { n: lapses })))) tryResolveLeech(view, cardEl, st, r);
  };
  if (getTutorDelegator(p)) {
    btns.createEl("button", { text: t("dispatchTutor") }).onclick = async (evt) => {
      evt.stopPropagation();
      const r = evt.currentTarget.getBoundingClientRect();
      if (await dispatchToTutor(view, st.it, buildCardTutorPrompt(st.it, t("leechMsg", { n: lapses })))) tryResolveLeech(view, cardEl, st, r);
    };
  }
  if (getInboxDir(p)) {
    btns.createEl("button", { text: t("queueTutorShort") }).onclick = async (evt) => {
      evt.stopPropagation();
      const r = evt.currentTarget.getBoundingClientRect();
      if (await queueWalkCard(view, st.it, t("leechMsg", { n: lapses }))) tryResolveLeech(view, cardEl, st, r);
    };
  }
  if (p.scheduler.canSuspendCard && st.card?.cardId) {
    btns.createEl("button", { text: t("suspendOne") }).onclick = async (evt) => {
      evt.stopPropagation();
      const r = evt.currentTarget.getBoundingClientRect();
      try {
        const res = await p.scheduler.suspendCard(st.card.cardId);
        if (!p.scheduler.isLocal()) p.sync.snapSoon();
        tryResolveLeech(view, cardEl, st, r);
        commitWithUndo(p, { field: "pruned", scope: "walk", msg: t("suspendedOne"), undo: res.undo });
        st.done?.();
      } catch (e) {
        new import_obsidian21.Notice(t("notRecorded", { e: e.message || e }));
      }
    };
  }
  btns.createEl("button", { text: t("uncardShort") }).onclick = (evt) => {
    evt.stopPropagation();
    onUncard();
  };
}
function toggleWalkCardEdit(view, cardEl, st) {
  const old = cardEl.querySelector(".cw-draft-ed");
  const closeEd = () => {
    cardEl.querySelector(".cw-draft-ed")?.remove();
    view.select?.(cardEl);
    if (st.answered && st.deferredDone) {
      st.deferredDone = false;
      st.done?.();
    }
  };
  if (old) {
    closeEd();
    return;
  }
  const p = view.plugin, ed = cardEl.createDiv({ cls: "cw-draft-ed" });
  ed.addEventListener("click", (evt) => evt.stopPropagation());
  ed.addEventListener("mousedown", (evt) => evt.stopPropagation());
  const ta = ed.createEl("textarea", { attr: { rows: 4 } });
  ta.value = st.it.text;
  ta.focus();
  const acts = ed.createDiv({ cls: "cw-actions" });
  const saveBtn = acts.createEl("button", { text: t("saveDraftBtn"), cls: "mod-cta" });
  const cancelBtn = acts.createEl("button", { text: t("cancel"), cls: "cw-btn-quiet" });
  const srcBtn = acts.createEl("button", {
    cls: "cw-src-link cw-src-tail",
    text: t("openSrc"),
    attr: { "aria-label": st.it.file?.path || t("openSrc") }
  });
  srcBtn.onclick = (evt) => {
    evt.stopPropagation();
    if (st.it.file) openAt(view.app, st.it.file, st.it.line, evt);
  };
  cancelBtn.onclick = closeEd;
  saveBtn.onclick = async () => {
    saveBtn.disabled = true;
    cancelBtn.disabled = true;
    try {
      const prevText = st.it.text;
      const res = await replaceCardBlock(p, st.it, ta.value);
      if (!res.ok) {
        new import_obsidian21.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      closeEd();
      if (res.unchanged) return;
      st.onReplace?.(res.text);
      commitWithUndo(p, {
        field: "",
        delta: 0,
        scope: "walk",
        msg: t("cardReplaced"),
        mapEvent: { type: "inboxChanged" },
        undo: async () => {
          const ok = await res.undo();
          if (ok) st.onReplace?.(prevText);
          return ok;
        }
      });
    } finally {
      if (saveBtn.isConnected) saveBtn.disabled = false;
      if (cancelBtn.isConnected) cancelBtn.disabled = false;
    }
  };
  bindDraftKeys(ta, { onSubmit: () => saveBtn.click(), onCancel: closeEd });
}
function addToMergeBasket(view, it) {
  if (!it) return;
  const basket = view._mergeCards || (view._mergeCards = []);
  const uid = itemUid(it);
  if (basket.some((x) => itemUid(x) === uid)) {
    new import_obsidian21.Notice(t("mergeBasketDup"));
    return;
  }
  if (basket.length >= MERGE_BASKET_MAX) {
    new import_obsidian21.Notice(t("mergeBasketFull"));
    return;
  }
  basket.push(it);
  view._mergeMode = true;
  new import_obsidian21.Notice(t("mergeAddedMsg"));
}
function renderInboxQuickAdd(view, sec, todayIso) {
  const p = view.plugin, wrap = sec.createDiv({ cls: "cw-inbox-add" });
  const row = wrap.createDiv({ cls: "cw-tutor-add" });
  let beliefMode = !!view._inboxBeliefMode;
  const singleInp = row.createEl("input", { attr: { type: "text", placeholder: t("inboxAddPlaceholder") } });
  const pairBox = row.createDiv({ cls: "cw-belief-pair" });
  const beforeInp = pairBox.createEl("input", { attr: { type: "text", placeholder: t("inboxBeliefBefore") } });
  const afterInp = pairBox.createEl("input", { attr: { type: "text", placeholder: t("inboxBeliefAfter") } });
  const modeBtn = row.createEl("button", { text: t("inboxBeliefToggle"), cls: "cw-btn-quiet" });
  const addBtn = row.createEl("button", { text: t("tutorAddBtn"), cls: "mod-cta" });
  const syncMode = () => {
    modeBtn.toggleClass("is-active", beliefMode);
    singleInp.setCssStyles({ display: beliefMode ? "none" : "" });
    pairBox.setCssStyles({ display: beliefMode ? "" : "none" });
  };
  syncMode();
  modeBtn.onclick = () => {
    beliefMode = view._inboxBeliefMode = !beliefMode;
    syncMode();
    (beliefMode ? beforeInp : singleInp).focus();
  };
  const submit = async () => {
    if (addBtn.disabled) return;
    const today = todayIso || p.tracker.businessDay(), lc = lang(), reasonLabel = t("manualCapture");
    let draft, key;
    if (beliefMode) {
      const b = beforeInp.value.trim(), a = afterInp.value.trim();
      if (!b || !a) return;
      key = deltaKey(`manual
belief
${b}
${a}`);
      draft = buildBeliefTemplate(b, a, { coolIso: today, key, reasonLabel, langCode: lc });
    } else {
      const raw = singleInp.value.trim();
      if (!raw) return;
      key = deltaKey(`manual
${today}
${raw}`);
      draft = buildManualInboxDraft(raw, { todayIso: today, key, reasonLabel, settings: p.settings, langCode: lc });
    }
    addBtn.disabled = true;
    const rect = addBtn.getBoundingClientRect();
    try {
      const res = await saveInboxDraft(p, draft, { dateIso: today, key });
      if (!res.ok) {
        new import_obsidian21.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      beforeInp.value = "";
      afterInp.value = "";
      singleInp.value = "";
      playTriageFx(view, rect, "draft");
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        msg: t("harvestSaved", { p: res.path }),
        undo: res.undo,
        mapEvent: { type: "inboxChanged" },
        onUndo: () => view.render()
      });
      view.render();
    } finally {
      if (addBtn.isConnected) addBtn.disabled = false;
    }
  };
  addBtn.onclick = submit;
  for (const el of [singleInp, beforeInp, afterInp]) {
    el.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" && !evt.isComposing) {
        evt.preventDefault();
        submit();
      }
    });
  }
}
function renderInboxBudgetBar(view, sec, todayIso, hasItems = false) {
  const p = view.plugin, bar = sec.createDiv({ cls: "cw-budget-bar" });
  const info = bar.createSpan({ cls: "cw-budget-info" });
  const budget = Math.max(0, Number(p.settings.inboxWeeklyBudget) || 0);
  Promise.all([readAlphaSummary(p, todayIso), readWeeklyPromoteBreakdown(p, todayIso)]).then(([{ weeklyPromoted, totalHelped }, breakdown]) => {
    if (!info.isConnected) return;
    info.empty();
    if (budget > 0) {
      const chip = info.createSpan({ cls: "cw-hint" + (weeklyPromoted >= budget ? " is-over" : ""), text: t("budgetLabel", { n: weeklyPromoted, max: budget }) });
      if (weeklyPromoted >= budget) chip.createSpan({ cls: "cw-budget-warn", text: " " + t("budgetFull") });
    }
    if (breakdown.total > 0 || breakdown.crystallized > 0) {
      const liveMap = p.mapViews?.()?.[0]?.map;
      let frontierN = 0, reinforceN = 0;
      for (const tp of breakdown.topics) {
        const hit = liveMap?.districts?.some((d) => d.courts?.some((r) => r.name.toLowerCase() === tp && r.active >= 2));
        if (hit) reinforceN++;
        else frontierN++;
      }
      const parts = [];
      if (frontierN > 0) parts.push(t("budgetFlowNew", { n: frontierN }));
      if (reinforceN > 0) parts.push(t("budgetFlowReinforce", { n: reinforceN }));
      if (breakdown.crystallized > 0) parts.push(t("budgetFlowCryst", { n: breakdown.crystallized }));
      if (parts.length) info.createSpan({ cls: "cw-hint", text: " · " + parts.join(" / ") });
    }
    if (totalHelped > 0) {
      info.createSpan({ cls: "cw-alpha-chip cw-alpha-total", text: t("alphaHitChip", { n: totalHelped }) });
    }
  });
  const right = bar.createSpan({ cls: "cw-budget-acts" });
  if (hasItems && !p.mobile) right.createSpan({ cls: "cw-hint cw-inbox-keys", text: t("inboxKeysHint") });
  const basketCount = view._mergeCards?.length || 0;
  const mLabel = t(view._mergeMode ? "mergeCancelBtn" : "mergeToggleBtn") + (!view._mergeMode && basketCount ? ` (${basketCount})` : "");
  right.createEl("button", { text: mLabel, cls: "cw-btn-quiet" + (view._mergeMode ? " is-active" : "") }).onclick = () => {
    view._mergeMode = !view._mergeMode;
    if (!view._mergeMode) {
      view._mergeDraftIds?.clear();
      view._mergePreview = "";
    }
    view.render();
  };
}
function renderPasteExtractBox(view, box, todayIso) {
  const p = view.plugin, wrap = box.createDiv({ cls: "cw-paste-box" });
  const ta = wrap.createEl("textarea", { attr: { rows: 4, placeholder: t("pasteChatPh") } });
  ta.value = view._pasteDraft || "";
  ta.addEventListener("input", () => {
    view._pasteDraft = ta.value;
  });
  const acts = wrap.createDiv({ cls: "cw-actions" });
  const coolIso = shiftIsoDay(todayIso, 1), inboxFolder = getInboxDir(p) || "Card Inbox";
  const lc = lang();
  let primaryBtn = null;
  if (hasTutorCredentials(p.settings)) {
    const aiBtn = acts.createEl("button", { text: t("pasteDeepAiBtn"), cls: "mod-cta" });
    primaryBtn = aiBtn;
    aiBtn.onclick = async () => {
      const raw = ta.value.trim();
      if (!raw) {
        new import_obsidian21.Notice(t("pasteEmpty"));
        return;
      }
      aiBtn.disabled = true;
      aiBtn.setText(t("harvestAiBusy"));
      try {
        const cards = await extractDeepDeltaWithLlm(p, raw, { langCode: lc, coolIso });
        if (!cards.length) {
          new import_obsidian21.Notice(t("pasteNoHits"));
          return;
        }
        view._pasteAiCards = cards;
        view.render();
      } catch (e) {
        new import_obsidian21.Notice(t("tutorErr", { e: e?.message || e }));
      } finally {
        if (aiBtn.isConnected) {
          aiBtn.disabled = false;
          aiBtn.setText(t("pasteDeepAiBtn"));
        }
      }
    };
  }
  const locBtn = acts.createEl("button", { text: t("pasteLocalBtn"), cls: hasTutorCredentials(p.settings) ? "" : "mod-cta" });
  if (!primaryBtn) primaryBtn = locBtn;
  locBtn.onclick = async () => {
    const raw = ta.value.trim();
    if (!raw) {
      new import_obsidian21.Notice(t("pasteEmpty"));
      return;
    }
    const cands = extractPastedChatCandidates(raw, {
      todayIso,
      classifyFn: classifyQuestion,
      deltaKeyFn: deltaKey,
      redactFn: redactText,
      customRules: getCustomRuleSet(p.settings)
    });
    if (!cands.length) {
      new import_obsidian21.Notice(t("pasteNoHits"));
      return;
    }
    const existingCards = allCards(await p.poolService.walk());
    const ranked = rankAndDedupeCandidates(cands, { existingCards, maxCandidates: 20, dreamQuota: 0 });
    const cur = view.harvestState?.candidates || [];
    const seen = new Set(cur.map((c) => c.key));
    const merged = [...ranked.candidates.filter((c) => !seen.has(c.key)), ...cur];
    view.harvestState = { ...view.harvestState || { startDate: todayIso, endDate: todayIso, days: 1, usedAgentDeck: false, usedBtwFeed: false, stats: {} }, candidates: merged };
    view.harvestOpen = true;
    new import_obsidian21.Notice(t("pasteFound", { n: ranked.candidates.length }));
    view.render();
  };
  acts.createEl("button", { text: t("pasteCopyPromptBtn"), cls: "cw-btn-quiet" }).onclick = () => {
    const raw = ta.value.trim();
    if (!raw) {
      new import_obsidian21.Notice(t("pasteEmpty"));
      return;
    }
    copyTutorPrompt(buildDeepDeltaPrompt(redactText(raw, 12e3), { langCode: lc, coolIso, inboxFolder }));
  };
  bindDraftKeys(ta, { onSubmit: () => primaryBtn?.click(), onCancel: () => {
    view._pasteOpen = false;
    view.render();
  } });
  const aiCards = view._pasteAiCards || [];
  if (!aiCards.length) return;
  const out = wrap.createDiv({ cls: "cw-paste-ai-out" });
  out.createDiv({ cls: "cw-hint", text: t("pasteAiSaved", { n: aiCards.length }) });
  const tas = aiCards.map((md, idx) => {
    const area = out.createEl("textarea", { attr: { rows: 3 } });
    area.value = md;
    area.addEventListener("input", () => {
      aiCards[idx] = area.value;
    });
    return area;
  });
  const saveAll = out.createEl("button", { text: t("pasteSaveAll"), cls: "mod-cta" });
  saveAll.onclick = async () => {
    saveAll.disabled = true;
    const rect = saveAll.getBoundingClientRect();
    const undos = [];
    let targetPath = "", lastErr = "", lastPath = "";
    try {
      for (const area of tas) {
        const key = parseCwMeta(area.value).key || deltaKey(`paste-ai
${area.value}`);
        const res = await saveInboxDraft(p, area.value, { dateIso: todayIso, key });
        if (res.ok) {
          undos.push(res.undo);
          targetPath = res.path;
        } else if (res.reason) {
          lastErr = res.reason;
          lastPath = res.targetPath || "";
        }
      }
      if (!undos.length) {
        if (lastErr) new import_obsidian21.Notice(t(lastErr, { p: lastPath }));
        return;
      }
      playTriageFx(view, rect, "draft");
      view._pasteAiCards = [];
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        delta: undos.length,
        msg: t("harvestSaved", { p: targetPath }),
        mapEvent: { type: "inboxChanged" },
        undo: async () => {
          let ok = true;
          for (const fn of [...undos].reverse()) if (!await fn()) ok = false;
          return ok;
        },
        onUndo: () => view.render()
      });
      view.render();
    } finally {
      if (saveAll.isConnected) saveAll.disabled = false;
    }
  };
}
function renderMergePanel(view, sec, drafts, todayIso) {
  const basket = view._mergeCards || (view._mergeCards = []), ids = view._mergeDraftIds || (view._mergeDraftIds = /* @__PURE__ */ new Set());
  if (!view._mergeMode && !basket.length && !ids.size) return;
  const selDrafts = (drafts || []).filter((d) => ids.has(itemUid(d)));
  const selBlocks = [...selDrafts.map((d) => d.text), ...basket.map((c) => c.text)];
  const box = sec.createDiv({ cls: "cw-card cw-merge-panel" });
  const head = box.createDiv({ cls: "cw-draft-bar" });
  head.createSpan({ cls: "cw-hint", text: basket.length ? t("mergeBasketLabel", { n: basket.length }) : t("mergeToggleBtn") });
  if (basket.length) {
    head.createEl("button", { text: t("mergeClearBasket"), cls: "cw-btn-quiet" }).onclick = () => {
      view._mergeCards = [];
      view.render();
    };
  }
  if (selBlocks.length < 2) {
    box.createDiv({ cls: "cw-hint", text: t("mergeNeedTwo") });
    return;
  }
  const p = view.plugin, coolIso = shiftIsoDay(todayIso, 1), lc = lang();
  const ta = box.createEl("textarea", { attr: { rows: 4 } });
  ta.value = view._mergePreview || buildConsolidateTemplate(selBlocks, { coolIso, langCode: lc });
  ta.addEventListener("input", () => {
    view._mergePreview = ta.value;
  });
  const genRow = box.createDiv({ cls: "cw-actions" });
  if (hasTutorCredentials(p.settings)) {
    const aiBtn = genRow.createEl("button", { text: t("mergeAiBtn"), cls: "mod-cta" });
    aiBtn.onclick = async () => {
      aiBtn.disabled = true;
      aiBtn.setText(t("harvestAiBusy"));
      try {
        ta.value = view._mergePreview = await consolidateWithLlm(p, selBlocks, { langCode: lc, coolIso });
      } catch (e) {
        new import_obsidian21.Notice(t("tutorErr", { e: e?.message || e }));
      } finally {
        if (aiBtn.isConnected) {
          aiBtn.disabled = false;
          aiBtn.setText(t("mergeAiBtn"));
        }
      }
    };
  }
  genRow.createEl("button", { text: t("mergeTplBtn"), cls: "cw-btn-quiet" }).onclick = () => {
    ta.value = view._mergePreview = buildConsolidateTemplate(selBlocks, { coolIso, langCode: lc });
  };
  genRow.createEl("button", { text: t("mergeCopyBtn"), cls: "cw-btn-quiet" }).onclick = () => copyTutorPrompt(buildConsolidatePrompt(selBlocks, { langCode: lc, coolIso }));
  const optsRow = box.createDiv({ cls: "cw-merge-opts" });
  let clearSrc = true, retireCards = !!view._mergeRetireDefault;
  if (selDrafts.length) {
    const lbl = optsRow.createEl("label");
    const chk = lbl.createEl("input", { attr: { type: "checkbox" } });
    chk.checked = true;
    chk.onchange = () => {
      clearSrc = chk.checked;
    };
    lbl.appendText(" " + t("mergeClearSrc"));
  }
  if (basket.length) {
    const lbl = optsRow.createEl("label");
    const chk = lbl.createEl("input", { attr: { type: "checkbox" } });
    chk.checked = retireCards;
    chk.onchange = () => {
      retireCards = chk.checked;
    };
    lbl.appendText(" " + t(view._mergeRetireTag === "crystallized" ? "mergeCrystallizeCards" : "mergeRetireCards"));
  }
  const commitRow = box.createDiv({ cls: "cw-actions" });
  const saveBtn = commitRow.createEl("button", { text: t("harvestSave") });
  const promBtn = commitRow.createEl("button", { text: t("harvestPromoteNow"), cls: "mod-cta" });
  const runCommit = async (direct, btn) => {
    if (saveBtn.disabled || promBtn.disabled) return;
    saveBtn.disabled = true;
    promBtn.disabled = true;
    const rect = btn.getBoundingClientRect();
    try {
      const undos = [], key = parseCwMeta(ta.value).key || deltaKey(`merge
${ta.value}`);
      const res = direct ? await promoteBlockDirect(p, ta.value, { key, todayIso }) : await saveInboxDraft(p, ta.value, { dateIso: todayIso, key });
      if (!res.ok) {
        new import_obsidian21.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      undos.push(res.undo);
      if (clearSrc && selDrafts.length) {
        const dr = await dismissMany(p, selDrafts, todayIso);
        if (dr.ok && dr.undo) undos.push(dr.undo);
      }
      if (retireCards && basket.length) {
        const retTag = view._mergeRetireTag || "merged";
        const sorted = [...basket].sort((a, b) => a.file.path.localeCompare(b.file.path) || b.line - a.line);
        for (const c of sorted) {
          const ur = await p.poolService.uncard(c);
          if (ur.ok) {
            undos.push(ur.undo);
            const rr = await logRetiredCard(p, c, { tag: retTag, todayIso });
            if (rr.undo) undos.push(rr.undo);
          }
        }
      }
      playTriageFx(view, rect, direct ? "promote" : "draft");
      view._mergeCards = [];
      view._mergeDraftIds?.clear();
      view._mergePreview = "";
      view._mergeMode = false;
      view._mergeRetireTag = "merged";
      view._mergeRetireDefault = false;
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        delta: 1,
        msg: t("mergeDoneMsg"),
        mapEvent: { type: "inboxChanged" },
        undo: async () => {
          let ok = true;
          for (const fn of [...undos].reverse()) if (!await fn()) ok = false;
          return ok;
        },
        onUndo: () => view.render()
      });
      view.render();
    } finally {
      if (saveBtn.isConnected) saveBtn.disabled = false;
      if (promBtn.isConnected) promBtn.disabled = false;
    }
  };
  saveBtn.onclick = () => runCommit(false, saveBtn);
  promBtn.onclick = () => runCommit(true, promBtn);
  bindDraftKeys(ta, {
    onSubmit: () => promBtn.click(),
    onCancel: () => {
      view._mergeMode = false;
      view._mergeDraftIds?.clear();
      view._mergePreview = "";
      view.render();
    }
  });
}

// src/ui/tutor-chat.js
var import_obsidian23 = require("obsidian");

// src/ui/redteam-tutor.js
var import_obsidian22 = require("obsidian");
function cardShortTitle(it) {
  const first = splitLines(it?.text)[0].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").replace(/<!--[\s\S]*?-->/g, "").replace(/#[\w/-]+/g, "").replace(/\^[\w-]+/g, "").trim();
  return first.length > 36 ? first.slice(0, 35) + "…" : first || it?.file?.basename || "Card";
}
function pickWalkRedTeamCards(plugin, it, maxCards = 3) {
  if (!it) return [];
  const mv = plugin?.mapViews?.()?.[0];
  const target = mv?.resolveCard?.(it);
  if (target && mv?.map) {
    const bundle = pickRedTeamBundle(target, mv.map, maxCards);
    if (bundle.length >= 2) return bundle.map((x) => x.it);
  }
  const cards = allCards(plugin?.poolService?.cache);
  if (cards.length < 2) return [];
  const myUid = itemUid(it);
  const linkFreq = /* @__PURE__ */ new Map();
  for (const c of cards) {
    for (const l of c.links || []) {
      const k = String(l || "").toLowerCase();
      if (k) linkFreq.set(k, (linkFreq.get(k) || 0) + 1);
    }
  }
  const megaLimit = Math.max(35, Math.round(cards.length * 0.025));
  const myLinks = new Set((it.links || []).map((l) => String(l || "").toLowerCase()).filter((l) => l.length >= 2 && (linkFreq.get(l) || 0) <= megaLimit));
  if (!myLinks.size) return [];
  const tagScore = (tag) => tag === "#ct/check" ? 40 : tag === "#ct/correction" ? 34 : tag === "#ct/contrast" ? 22 : 5;
  const cands = cards.filter((x) => {
    if (itemUid(x) === myUid || x.lang) return false;
    if (!(x.links || []).some((l) => myLinks.has(String(l || "").toLowerCase()))) return false;
    return stripCognitiveMarks(x.text || "").trim().length >= 16;
  }).sort((a, b) => tagScore(String(b.typeTag || "").toLowerCase()) - tagScore(String(a.typeTag || "").toLowerCase()));
  return cands.length ? [it, ...cands.slice(0, Math.max(1, maxCards - 1))] : [];
}
function renderRedTeamSettlement(view, container, anchorEl, cards, sess, onRefresh) {
  const p = view.plugin;
  const settle = container.createDiv({ cls: "cw-redteam-settle" });
  settle.createDiv({ cls: "cw-hint", text: t("redTeamSettleHint") });
  for (const it of cards) {
    const row = settle.createDiv({ cls: "cw-redteam-row" });
    const lbl = row.createEl("button", { cls: "cw-src-link cw-redteam-card-lbl", text: cardShortTitle(it), attr: { title: itemSrcRef(it) } });
    lbl.onclick = (evt) => {
      evt.stopPropagation();
      if (it.file) openAt(view.app, it.file, it.line || 0, evt);
    };
    const acts = row.createSpan({ cls: "cw-redteam-acts" });
    if (it === cards[0] && anchorEl?.cwState?.st) {
      const edB = acts.createEl("button", { text: "✎", cls: "cw-btn-quiet", attr: { "aria-label": t("editCardTip") } });
      edB.onclick = (evt) => {
        evt.stopPropagation();
        toggleWalkCardEdit(view, anchorEl, anchorEl.cwState.st);
      };
    }
    if (getInboxDir(p)) {
      const starB = acts.createEl("button", { text: "★", cls: "cw-btn-quiet", attr: { "aria-label": t("markHelped") } });
      starB.onclick = async () => {
        starB.disabled = true;
        await triggerMarkHelped(view, it, anchorEl, starB);
      };
    }
    const digB = acts.createEl("button", { text: "↓ +1", cls: "cw-btn-quiet", attr: { "aria-label": t("redTeamDigTip") } });
    digB.onclick = () => {
      bumpTutorDepth(p, it, 1);
      digB.disabled = true;
      playTriageFx(view, digB, "draft");
    };
    if (p.scheduler.isLocal()) {
      const dueB = acts.createEl("button", { text: t("nudgeDueBtn"), cls: "cw-btn-quiet" });
      dueB.onclick = async () => {
        const res = await p.scheduler.nudgeNoteDue(it);
        if (!res.ok) {
          new import_obsidian22.Notice(t("nudgeAlreadyDue"));
          return;
        }
        undoNotice(t("nudgedDueMsg"), async () => res.undo());
        dueB.disabled = true;
      };
    }
  }
  if (p.scheduler.isLocal() && !sess.bridgesCommitted) {
    const bridgeBtn = settle.createEl("button", { text: t("redTeamCommitBridge"), cls: "mod-cta" });
    bridgeBtn.onclick = () => {
      const k0 = p.scheduler.local.noteKey(cards[0]);
      const pairs = cards.slice(1).map((x) => canonicalBridgeId(k0, p.scheduler.local.noteKey(x))).filter(Boolean);
      const res = p.scheduler.local.recordVerifiedBridges(pairs);
      sess.bridgesCommitted = true;
      const bridgeDelta = Math.max(1, pairs.length);
      recordSessionBridge(view.recap, bridgeDelta);
      p.recordDayPlay?.((dp) => recordDayCount(dp, "bridgesVerified", bridgeDelta));
      playTriageFx(view, bridgeBtn, "promote");
      commitWithUndo(p, {
        field: "tutorActed",
        msg: t("redTeamBridgeSaved"),
        undo: res.undo,
        mapEvent: { type: "bridgesUpdated", cards },
        onUndo: (ok) => {
          if (!ok) return;
          sess.bridgesCommitted = false;
          recordSessionBridge(view.recap, -bridgeDelta);
          p.recordDayPlay?.((dp) => recordDayCount(dp, "bridgesVerified", -bridgeDelta));
          p.notify?.("goal");
          onRefresh();
        }
      });
      onRefresh();
    };
  }
}
async function openRedTeamAudit(view, anchorEl, cards, { btn = null, initialMode = "redteam" } = {}) {
  if (!anchorEl || !Array.isArray(cards) || cards.length < 2) return;
  const wantMode = initialMode === "transfer" ? "transfer" : "redteam";
  const old = anchorEl.querySelector(".cw-redteam-drawer");
  if (old) {
    if (old._cwMode !== wantMode && old._switchMode) {
      old.removeClass("is-hidden");
      await old._switchMode(wantMode);
      return;
    }
    old.toggleClass("is-hidden", !old.hasClass("is-hidden"));
    return;
  }
  const p = view.plugin, lc = lang(), hasDeck = !!getTutorDelegator(p);
  const engine = p.settings.tutorEngine === "agent-deck" && hasDeck ? "agent-deck" : hasTutorCredentials(p.settings) ? "builtin" : resolveTutorEngine(p.settings.tutorEngine, hasDeck);
  const drawer = anchorEl.createDiv({ cls: "cw-tutor-drawer cw-redteam-drawer" });
  const closeDrawer = () => {
    drawer.addClass("is-hidden");
    if (anchorEl.cwState?.st?.deferredDone) {
      anchorEl.cwState.st.deferredDone = false;
      anchorEl.cwState.st.done?.();
    }
  };
  drawer.addEventListener("click", (evt) => evt.stopPropagation());
  drawer.addEventListener("mousedown", (evt) => evt.stopPropagation());
  drawer.addEventListener("keydown", (evt) => {
    if (evt.key === "Escape") {
      evt.preventDefault();
      evt.stopPropagation();
      closeDrawer();
    }
  });
  const sess = { mode: wantMode, messages: [], busy: false, error: "", userReplied: false, depthBumped: false, bridgesCommitted: false };
  const head = drawer.createDiv({ cls: "cw-tutor-head" });
  const titleEl = head.createSpan({ cls: "cw-tutor-title", text: t(wantMode === "transfer" ? "transferTitle" : "redTeamTitle", { n: cards.length }) });
  const hBtns = head.createSpan({ cls: "cw-tutor-head-btns" });
  const getClip = () => (sess.mode === "transfer" ? buildTransferClipboardPrompt : buildRedTeamClipboardPrompt)({ langCode: lc, cards });
  const modeBtn = hBtns.createEl("button", {
    text: t("transferModeBtn"),
    cls: "cw-btn-quiet cw-redteam-mode",
    attr: { "aria-pressed": String(wantMode === "transfer") }
  });
  hBtns.createEl("button", { text: t("tutorCopyShort"), cls: "cw-btn-quiet" }).onclick = () => copyTutorPrompt(getClip());
  hBtns.createEl("button", { text: "×", cls: "cw-btn-quiet", attr: { "aria-label": t("tutorCloseTip") } }).onclick = closeDrawer;
  const body = drawer.createDiv({ cls: "cw-tutor-body" });
  const syncHead = () => {
    const isTr = sess.mode === "transfer";
    drawer._cwMode = sess.mode;
    titleEl.setText(t(isTr ? "transferTitle" : "redTeamTitle", { n: cards.length }));
    modeBtn.setAttribute("aria-pressed", String(isTr));
    modeBtn.toggleClass?.("is-active", isTr);
  };
  if (engine === "agent-deck" || !hasTutorCredentials(p.settings)) {
    const runExternal = async () => {
      if (sess.busy) return;
      sess.busy = true;
      const prompt = getClip();
      try {
        if (engine === "agent-deck") {
          if (btn) btn.disabled = true;
          try {
            if (await dispatchToTutor(view, cards[0], prompt)) {
              for (const it of cards) bumpTutorDepth(p, it, 1);
              recordSessionTutor(view.recap, 1);
              p.recordDayPlay?.((dp) => recordDayCount(dp, "tutorActed", 1));
              p.notify?.("goal");
            }
          } finally {
            if (btn?.isConnected) btn.disabled = false;
          }
        } else {
          await copyTutorPrompt(prompt);
        }
      } finally {
        sess.busy = false;
      }
    };
    const renderExternal = () => {
      if (!body.isConnected) return;
      syncHead();
      body.empty();
      if (engine !== "agent-deck" && !hasTutorCredentials(p.settings)) {
        const setup = body.createDiv({ cls: "cw-tutor-setup" });
        setup.createSpan({ cls: "cw-hint", text: t("tutorNoKey") + " " });
        setup.createEl("button", { text: t("tutorOpenSettings"), cls: "cw-btn-quiet" }).onclick = () => {
          if (p.openSettings) p.openSettings("tutor");
          else {
            view.app.setting?.open?.();
            view.app.setting?.openTabById?.(p.manifest?.id);
          }
        };
      }
      body.createDiv({ cls: "cw-hint", text: t(sess.mode === "transfer" ? "transferExternalHint" : "redTeamExternalHint") });
      renderRedTeamSettlement(view, body, anchorEl, cards, sess, renderExternal);
    };
    drawer._switchMode = async (m) => {
      if (sess.busy) return;
      sess.mode = m === "transfer" ? "transfer" : "redteam";
      renderExternal();
      await runExternal();
    };
    modeBtn.onclick = () => drawer._switchMode(sess.mode === "transfer" ? "redteam" : "transfer");
    renderExternal();
    await runExternal();
    return;
  }
  let renderOwner = null;
  const disposeOwner = () => {
    if (!renderOwner) return;
    (view.renderOwner || view).removeChild?.(renderOwner);
    renderOwner = null;
  };
  if (anchorEl.cwState) {
    const prevDispose = anchorEl.cwState.dispose;
    anchorEl.cwState.dispose = () => {
      disposeOwner();
      prevDispose?.();
    };
  }
  const renderBody = () => {
    if (!body.isConnected) return;
    disposeOwner();
    renderOwner = (view.renderOwner || view).addChild?.(new import_obsidian22.Component()) || view;
    body.empty();
    const msgsEl = body.createDiv({ cls: "cw-tutor-msgs" });
    for (const m of sess.messages) {
      if (m.hidden) continue;
      const bubble = msgsEl.createDiv({ cls: `cw-tutor-msg is-${m.role}` });
      if (m.role === "assistant") {
        const mdEl = bubble.createDiv({ cls: "cw-md markdown-rendered" });
        bindInternalLinks(view.app, mdEl, cards[0].file?.path || "");
        import_obsidian22.MarkdownRenderer.render(view.app, m.content, mdEl, cards[0].file?.path || "", renderOwner);
      } else {
        bubble.setText(m.content);
      }
    }
    if (sess.busy) msgsEl.createDiv({ cls: "cw-tutor-msg is-status", text: t("tutorThinking") });
    if (sess.error) {
      const errEl = msgsEl.createDiv({ cls: "cw-tutor-msg is-err" });
      errEl.createSpan({ text: t("tutorErr", { e: sess.error }) });
      errEl.createEl("button", { text: t("retry") }).onclick = () => runTurn();
    }
    msgsEl.scrollTop = msgsEl.scrollHeight;
    const form = body.createDiv({ cls: "cw-tutor-form" });
    const ta = form.createEl("textarea", { attr: { rows: 2, placeholder: t(sess.mode === "transfer" ? "transferPh" : "redTeamPh") } });
    ta.disabled = sess.busy;
    const sendBtn = form.createEl("button", { text: t("tutorSend"), cls: "mod-cta" });
    sendBtn.disabled = sess.busy;
    const submit = () => {
      const text = ta.value.trim();
      if (!text || sess.busy) return;
      ta.value = "";
      sess.userReplied = true;
      sess.messages.push({ role: "user", content: text });
      runTurn();
    };
    ta.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" && !evt.shiftKey && !evt.isComposing) {
        evt.preventDefault();
        submit();
      }
    });
    sendBtn.onclick = submit;
    if (sess.userReplied && !sess.busy) {
      renderRedTeamSettlement(view, body, anchorEl, cards, sess, renderBody);
    }
  };
  const runTurn = async () => {
    if (sess.busy) return;
    sess.busy = true;
    sess.error = "";
    renderBody();
    try {
      const sys = (sess.mode === "transfer" ? buildTransferSystemPrompt : buildRedTeamSystemPrompt)({ langCode: lc, cards });
      const apiMsgs = sess.messages.map((m) => ({ role: m.role, content: m.content }));
      const reply = await callTutorLlm(p.settings, sys, apiMsgs);
      sess.messages.push({ role: "assistant", content: reply });
      if (sess.userReplied && !sess.depthBumped) {
        sess.depthBumped = true;
        for (const it of cards) bumpTutorDepth(p, it, 1);
        recordSessionTutor(view.recap, 1);
        p.recordDayPlay?.((dp) => recordDayCount(dp, "tutorActed", 1));
        p.notify?.("goal");
      }
    } catch (e) {
      sess.error = e?.message || String(e);
      if (drawer.isConnected) new import_obsidian22.Notice(t("tutorErr", { e: sess.error }));
    } finally {
      sess.busy = false;
      if (drawer.isConnected) renderBody();
    }
  };
  const startMode = () => {
    syncHead();
    sess.messages = [{ role: "user", content: t(sess.mode === "transfer" ? "transferKickoff" : "redTeamKickoff"), hidden: true }];
    sess.userReplied = false;
    sess.error = "";
    runTurn();
  };
  drawer._switchMode = (m) => {
    if (sess.busy) return;
    sess.mode = m === "transfer" ? "transfer" : "redteam";
    startMode();
  };
  modeBtn.onclick = () => drawer._switchMode(sess.mode === "transfer" ? "redteam" : "transfer");
  startMode();
}

// src/ui/tutor-chat.js
function tutorEngineLabel(v) {
  const k = normalizeTutorEngine(v);
  if (k === "agent-deck") return t("tutorEngDeck");
  if (k === "builtin") return t("tutorEngBuiltin");
  return t("tutorEngAuto");
}
function tutorProviderLabel(v) {
  const k = normalizeTutorProvider(v);
  if (k === "anthropic") return t("sTutorProvAnthropic");
  if (k === "gemini") return t("sTutorProvGemini");
  return t("sTutorProvOpenai");
}
function tutorReason(st, lt) {
  const lapses = Number(st.card?.lapses) || 0;
  if (!st.revealed) return t("tutorBeforeReveal");
  if (lt > 0 && lapses >= lt) return t("leechMsg", { n: lapses });
  return t("tutorAfterReveal");
}
async function openCardTutor(view, cardEl, st, btn, { scenarioCheck = false, probeBreak = false } = {}) {
  const p = view.plugin;
  const hasDeck = !!getTutorDelegator(p);
  const ready = hasTutorCredentials(p.settings);
  const engine = scenarioCheck && ready ? "builtin" : resolveTutorEngine(p.settings.tutorEngine, hasDeck);
  const lt = Math.max(0, Number(p.settings.leechThreshold) || 0);
  const reason = scenarioCheck ? t("tutorScenarioReason") : probeBreak ? t("tutorProbeBtn") : tutorReason(st, lt);
  const buildDeckPrompt = () => probeBreak ? buildProbeClipboardPrompt({ langCode: lang(), cardMdText: cardMd(st.it.text) }) : buildCardTutorPrompt(st.it, reason);
  if (engine === "agent-deck") {
    if (btn) btn.disabled = true;
    try {
      if (await dispatchToTutor(view, st.it, buildDeckPrompt())) {
        if (!st.isTutorQueue) bumpTutorDepth(p, st.it, 1);
        recordSessionTutor(view.recap, 1);
        tryResolveLeech(view, cardEl, st, btn?.getBoundingClientRect?.());
      }
    } finally {
      if (btn?.isConnected) btn.disabled = false;
    }
    return;
  }
  const wasScenario = !!st.scenarioCheck, wasProbe = !!st.probeBreak;
  if (scenarioCheck) st.scenarioCheck = true;
  if (probeBreak) st.probeBreak = true;
  const ko = probeBreak ? t("tutorProbeKickoff") : scenarioCheck ? t("scenarioKickoff") : "";
  toggleInlineTutor(view, cardEl, st, reason, ko, { autoSendIfOpen: scenarioCheck && !wasScenario || probeBreak && !wasProbe });
}
function extractCardFromReply(md) {
  for (const seg of splitFenceSegments(md)) {
    if (seg.fenced) continue;
    for (let i = 0; i < seg.lines.length; i++) {
      const l = seg.lines[i];
      if (/^\s*(?:[-*+]|\d+[.)])\s+/.test(l) && (/#(?:card|flashcard|reversed)\b/i.test(l) || /==[^=\n]+==/.test(l))) {
        const base = l.match(/^\s*/)[0].length, out = [l.trimStart()];
        for (let j = i + 1; j < seg.lines.length; j++) {
          const nl = seg.lines[j];
          if (!nl.trim() || nl.match(/^\s*/)[0].length <= base) break;
          out.push(nl.slice(base));
        }
        return out.join("\n");
      }
    }
  }
  return "";
}
function openTutorQueueChat(view, rowEl, item) {
  const st = rowEl._tutorSt || (rowEl._tutorSt = {
    it: { file: item.file, line: item.line, text: item.summary, kind: "card", type: t("tutorLabel"), ctx: [] },
    revealed: true,
    isTutorQueue: true,
    queueItem: item,
    rowEl,
    card: null,
    metaSrc: item.meta?.src || itemSrcRef(item),
    metaKey: item.meta?.key || ""
  });
  st.queueItem = item;
  st.rowEl = rowEl;
  toggleInlineTutor(view, rowEl, st, item.meta?.reason || t("tutorLabel"));
}
function openWildLapseTutor(view, rowEl, cand, matchedItem) {
  if (!matchedItem) new import_obsidian23.Notice(t("lapseCardMissing"));
  const it = matchedItem || { file: { path: cand.src || "Card Inbox" }, line: 0, text: cand.existingCardText || cand.text, kind: "card", type: t("tutorLabel"), ctx: [] };
  const st = rowEl._lapseTutorSt || (rowEl._lapseTutorSt = {
    it,
    revealed: true,
    isTutorQueue: !matchedItem,
    card: null,
    lapseContext: cand.text,
    metaSrc: cand.existingCardRef || cand.src || "",
    metaKey: cand.key || "",
    onReplace: matchedItem ? (nextText) => {
      matchedItem.text = nextText;
      matchedItem.end = matchedItem.line + splitLines(nextText).length - 1;
      cand.existingCardText = nextText;
    } : null
  });
  toggleInlineTutor(view, rowEl, st, t("wildLapseReason"), t("wildLapseKickoff"), { autoSendIfOpen: false });
}
function buildSystem(view, st) {
  const p = view.plugin, it = st.it;
  const ctx = (it.ctx || []).map((x) => x.text).join(" › ");
  const baseLoc = st.metaSrc || itemSrcRef(it);
  const pathLoc = baseLoc + (ctx ? ` (${ctx})` : "");
  return buildTutorSystemPrompt({
    langCode: lang(),
    revealed: !!st.revealed,
    isTutorQueue: !!st.isTutorQueue,
    cardMdText: cardMd(it.text),
    pathLoc,
    typeLabel: it.type || (it.kind === "card" ? t("kCard") : t("kCloze")),
    lapses: Number(st.card?.lapses) || 0,
    leechThreshold: Math.max(0, Number(p.settings.leechThreshold) || 0),
    interval: st.card?.interval ?? null,
    queue: st.card?.queue ?? 2,
    scenarioCheck: !!st.scenarioCheck,
    lapseContext: st.lapseContext || "",
    probeBreak: !!st.probeBreak
  });
}
function toggleInlineTutor(view, cardEl, st, reason, promptOverride = "", { autoSendIfOpen = false } = {}) {
  const p = view.plugin;
  if (st.tutorEl?.isConnected) {
    if (autoSendIfOpen && promptOverride && hasTutorCredentials(p.settings) && !st.tutorSession?.busy && st.tutorSession?.messages?.length > 0) {
      st.tutorEl.removeClass("is-hidden");
      st.tutorSend?.(promptOverride);
      return;
    }
    const hide = !st.tutorEl.hasClass("is-hidden");
    st.tutorEl.toggleClass("is-hidden", hide);
    if (!hide) st.tutorEl.querySelector("textarea")?.focus();
    return;
  }
  const hasDeck = !!getTutorDelegator(p);
  const sess = st.tutorSession || (st.tutorSession = { messages: [], busy: false, error: "" });
  const drawer = cardEl.createDiv({ cls: "cw-tutor-drawer" });
  st.tutorEl = drawer;
  const closeDrawer = () => {
    drawer.addClass("is-hidden");
    if (st.answered && st.deferredDone) {
      st.deferredDone = false;
      st.done?.();
    }
  };
  drawer.addEventListener("click", (evt) => evt.stopPropagation());
  drawer.addEventListener("mousedown", (evt) => evt.stopPropagation());
  drawer.addEventListener("keydown", (evt) => {
    if (evt.key === "Escape") {
      evt.preventDefault();
      evt.stopPropagation();
      closeDrawer();
    }
  });
  const head = drawer.createDiv({ cls: "cw-tutor-head" });
  head.createSpan({ cls: "cw-tutor-title", text: "Socratic Tutor" });
  const hbtns = head.createSpan({ cls: "cw-tutor-head-btns" });
  const contentBox = drawer.createDiv({ cls: "cw-tutor-body" });
  const finishTutorAction = async (btnEl, fxKind, mainUndo, msgText, finishQueue = false, mapEvent = null) => {
    const rect = btnEl.getBoundingClientRect();
    let qDone = null;
    if (finishQueue && st.isTutorQueue && st.queueItem && !st.queueCompleted) {
      const dr = await toggleTutorDone(p, st.queueItem);
      if (dr.ok) {
        qDone = dr;
        st.queueCompleted = true;
      }
    }
    if (!st.isTutorQueue) bumpTutorDepth(p, st.it, 1);
    recordSessionTutor(view.recap, 1);
    playTriageFx(view, rect, fxKind);
    commitWithUndo(p, {
      field: "tutorActed",
      msg: msgText,
      mapEvent,
      undo: async () => {
        let ok = await mainUndo();
        if (qDone?.undo) {
          if (await qDone.undo()) st.queueCompleted = false;
          else ok = false;
        }
        return ok;
      },
      onUndo: (ok) => {
        if (ok && !st.isTutorQueue) bumpTutorDepth(p, st.it, -1);
        if (ok) recordSessionTutor(view.recap, -1);
        if (qDone) view.render();
      }
    });
    if (qDone && st.rowEl?.isConnected) exitTriageRow(view, st.rowEl, ".cw-tutor-row");
  };
  const disposeMsgsOwner = () => {
    if (!st._msgsOwner) return;
    (view.renderOwner || view).removeChild?.(st._msgsOwner);
    st._msgsOwner = null;
  };
  st._tutorDispose = disposeMsgsOwner;
  const openSaveEditor = (hostEl, rawReply = "", detected = "") => {
    const old = hostEl.querySelector(".cw-tutor-save");
    if (old && !detected) {
      old.remove();
      return;
    }
    old?.remove();
    const hasInbox = !!getInboxDir(p);
    if (!hasInbox && st.isTutorQueue) return;
    const box = hostEl.createDiv({ cls: "cw-tutor-save" });
    const ta = box.createEl("textarea", { attr: { rows: 3 } });
    const today = p.tracker.businessDay();
    const src = st.metaSrc || itemSrcRef(st.it);
    const cleanStem = stripBlockId(stripCognitiveMarks(cardText(splitLines(st.it.text)[0] || "")).replace(LIST_PREFIX_RE, "")).trim();
    const snippet = splitLines(rawReply).map((l) => l.trim()).filter(Boolean).slice(0, 2).join(" ").slice(0, 140);
    const baseMd = detected || `- ${cleanStem} #ct/correction #card
  - ${snippet}`;
    const draftKey = st.metaKey || deltaKey(`tutor
${src}
${baseMd}`);
    ta.value = normalizeLlmDraft(baseMd, { src, key: draftKey }, { coolIso: today, reasonLabel: "Tutor" });
    ta.focus();
    const sActs = box.createDiv({ cls: "cw-actions" });
    const setBusy = (busy) => sActs.querySelectorAll("button").forEach((b) => {
      if (b.isConnected) b.disabled = busy;
    });
    let primaryBtn = null;
    if (hasInbox) {
      const commitBtn = sActs.createEl("button", { text: t("harvestSave") });
      commitBtn.onclick = async () => {
        setBusy(true);
        try {
          const res = await saveInboxDraft(p, ta.value, { dateIso: today, key: draftKey });
          if (!res.ok) {
            new import_obsidian23.Notice(t(res.reason, { p: res.targetPath || "" }));
            return;
          }
          box.remove();
          await finishTutorAction(commitBtn, "draft", res.undo, t("harvestSaved", { p: res.path }), true, { type: "inboxChanged" });
        } finally {
          setBusy(false);
        }
      };
      const promBtn = sActs.createEl("button", {
        text: t(st.isTutorQueue ? "tutorPromoteDone" : "harvestPromoteNow"),
        cls: st.isTutorQueue ? "mod-cta" : ""
      });
      if (st.isTutorQueue) primaryBtn = promBtn;
      promBtn.onclick = async () => {
        setBusy(true);
        try {
          const res = await promoteBlockDirect(p, ta.value, { key: draftKey, src, todayIso: today });
          if (!res.ok) {
            new import_obsidian23.Notice(t(res.reason, { p: res.targetPath || "" }));
            return;
          }
          box.remove();
          await finishTutorAction(promBtn, "promote", res.undo, t("promotedTo", { p: res.targetPath }), true, { type: "inboxChanged" });
        } finally {
          setBusy(false);
        }
      };
    }
    if (!st.isTutorQueue) {
      const repBtn = sActs.createEl("button", { text: t("replaceCardBtn"), cls: "mod-cta" });
      primaryBtn = repBtn;
      repBtn.onclick = async () => {
        setBusy(true);
        try {
          const prevText = st.it.text;
          const res = await replaceCardBlock(p, st.it, ta.value);
          if (!res.ok) {
            new import_obsidian23.Notice(t(res.reason, { p: res.targetPath || "" }));
            return;
          }
          st.onReplace?.(res.text);
          box.remove();
          await finishTutorAction(repBtn, "promote", async () => {
            const ok = await res.undo();
            if (ok) st.onReplace?.(prevText);
            return ok;
          }, t("cardReplaced"), false);
        } finally {
          setBusy(false);
        }
      };
    }
    bindDraftKeys(ta, { onSubmit: () => primaryBtn?.click(), onCancel: () => box.remove() });
  };
  const renderBody = () => {
    disposeMsgsOwner();
    contentBox.empty();
    hbtns.empty();
    const ready = hasTutorCredentials(p.settings);
    const curMode = () => st.probeBreak ? "probe" : st.scenarioCheck ? "scenario" : "socratic";
    const modePrompt = (m = curMode()) => {
      if (m === "probe") return buildProbeClipboardPrompt({ langCode: lang(), cardMdText: cardMd(st.it.text) });
      if (m === "scenario") return buildCardTutorPrompt(st.it, t("tutorScenarioReason"));
      return buildCardTutorPrompt(st.it, reason);
    };
    if (!ready) {
      st._msgsOwner = null;
      hbtns.createEl("button", { text: "×", cls: "cw-btn-quiet", attr: { "aria-label": t("tutorCloseTip") } }).onclick = closeDrawer;
      const box = contentBox.createDiv({ cls: "cw-tutor-setup" });
      box.createDiv({ cls: "cw-hint", text: t("tutorNoKey") });
      const acts = box.createDiv({ cls: "cw-actions" });
      acts.createEl("button", { text: t("tutorOpenSettings"), cls: "mod-cta" }).onclick = () => {
        if (p.openSettings) p.openSettings("tutor");
        else {
          view.app.setting?.open?.();
          view.app.setting?.openTabById?.(p.manifest?.id);
        }
      };
      if (hasDeck) {
        const db = acts.createEl("button", { text: t("dispatchTutor") });
        db.onclick = async () => {
          if (await dispatchToTutor(view, st.it, modePrompt())) {
            if (!st.isTutorQueue) bumpTutorDepth(p, st.it, 1);
            recordSessionTutor(view.recap, 1);
            tryResolveLeech(view, cardEl, st, db.getBoundingClientRect());
          }
        };
      }
      const cb = acts.createEl("button", { text: t("copyTutor") });
      cb.onclick = async () => {
        if (await copyTutorPrompt(modePrompt())) tryResolveLeech(view, cardEl, st, cb.getBoundingClientRect());
      };
      return;
    }
    st._msgsOwner = (view.renderOwner || view).addChild?.(new import_obsidian23.Component()) || view;
    const switchMode = (nextMode) => {
      if (sess.busy) return;
      st.probeBreak = nextMode === "probe";
      st.scenarioCheck = nextMode === "scenario";
      sess.messages = [];
      sess.error = "";
      renderBody();
      startIfEmpty();
    };
    const modeBar = contentBox.createDiv({ cls: "cw-tutor-modes" });
    for (const [mKey, lblKey] of [["socratic", "tutorModeSocratic"], ["probe", "tutorProbeBtn"], ["scenario", "scenarioBtn"]]) {
      const active = curMode() === mKey;
      const mb = modeBar.createEl("button", {
        text: t(lblKey),
        cls: "cw-btn-quiet" + (active ? " is-active" : ""),
        attr: { "aria-pressed": String(active) }
      });
      mb.onclick = () => switchMode(mKey);
    }
    const redBundle = !st.isTutorQueue ? pickWalkRedTeamCards(p, st.it) : [];
    if (redBundle.length >= 2) {
      modeBar.createEl("button", { text: t("redTeamBtn", { n: redBundle.length }), cls: "cw-btn-quiet" }).onclick = () => {
        drawer.addClass("is-hidden");
        openRedTeamAudit(view, cardEl, redBundle, { initialMode: "redteam" });
      };
    }
    hbtns.createEl("button", { text: t("tutorJustTell"), cls: "cw-btn-quiet" }).onclick = () => sendMessage(t("tutorJustTellPrompt"));
    if (hasDeck) {
      const dk = hbtns.createEl("button", { text: t("tutorToDeck"), cls: "cw-btn-quiet" });
      dk.onclick = async () => {
        if (await dispatchToTutor(view, st.it, modePrompt())) {
          if (!st.isTutorQueue) bumpTutorDepth(p, st.it, 1);
          recordSessionTutor(view.recap, 1);
          tryResolveLeech(view, cardEl, st, dk.getBoundingClientRect());
        }
      };
    }
    const cp = hbtns.createEl("button", { text: t("tutorCopyShort"), cls: "cw-btn-quiet" });
    cp.onclick = async () => {
      if (await copyTutorPrompt(modePrompt())) tryResolveLeech(view, cardEl, st, cp.getBoundingClientRect());
    };
    hbtns.createEl("button", { text: "↻", cls: "cw-btn-quiet", attr: { "aria-label": t("tutorResetTip") } }).onclick = () => {
      if (!sess.busy) {
        sess.messages = [];
        sess.error = "";
        renderBody();
        startIfEmpty();
      }
    };
    hbtns.createEl("button", { text: "×", cls: "cw-btn-quiet", attr: { "aria-label": t("tutorCloseTip") } }).onclick = closeDrawer;
    const msgsEl = contentBox.createDiv({ cls: "cw-tutor-msgs" });
    const hasInbox = !!getInboxDir(p);
    for (const m of sess.messages) {
      if (m.hidden) continue;
      const bubble = msgsEl.createDiv({ cls: `cw-tutor-msg cw-md markdown-rendered is-${m.role}` });
      if (m.role === "assistant") {
        bindInternalLinks(view.app, bubble, st.it.file.path);
        import_obsidian23.MarkdownRenderer.render(view.app, m.content, bubble, st.it.file.path, st._msgsOwner || view);
        if (hasInbox || !st.isTutorQueue) {
          const detected = extractCardFromReply(m.content);
          const saveBtn = bubble.createEl("button", {
            text: detected ? `✦ ${t("tutorSaveDraft")}` : t("tutorSaveDraft"),
            cls: "cw-btn-quiet cw-tutor-save-btn" + (detected ? " is-detected" : "")
          });
          saveBtn.onclick = () => openSaveEditor(bubble, m.content, detected);
        }
      } else {
        bubble.setText(m.content);
      }
    }
    if (sess.busy) msgsEl.createDiv({ cls: "cw-tutor-msg is-status", text: t("tutorThinking") });
    if (sess.error) {
      const errEl = msgsEl.createDiv({ cls: "cw-tutor-msg is-err" });
      errEl.createSpan({ text: t("tutorErr", { e: sess.error }) });
      errEl.createEl("button", { text: t("retry") }).onclick = () => retryLast();
    }
    msgsEl.scrollTop = msgsEl.scrollHeight;
    const form = contentBox.createDiv({ cls: "cw-tutor-form" });
    const ta = form.createEl("textarea", { attr: { rows: 2, placeholder: t("tutorPlaceholder") } });
    ta.disabled = sess.busy;
    const sendBtn = form.createEl("button", { text: t("tutorSend"), cls: "mod-cta" });
    sendBtn.disabled = sess.busy;
    if (!sess.busy && sess.messages.some((m) => m.role === "user" && !m.hidden) && (hasInbox || !st.isTutorQueue)) {
      const distBtn = form.createEl("button", { text: t("tutorDistillBtn"), cls: "cw-btn-quiet cw-tutor-distill-btn" });
      distBtn.onclick = async () => {
        distBtn.disabled = true;
        distBtn.setText(t("harvestAiBusy"));
        try {
          const transcript = sess.messages.filter((m) => !m.hidden).map((m) => `${m.role}: ${m.content}`).join("\n");
          const sys = buildTutorDistillPrompt({ langCode: lang(), cardMdText: cardMd(st.it.text), transcript });
          const distilled = await callTutorLlm(p.settings, sys, [{ role: "user", content: transcript || cardMd(st.it.text) }]);
          const cardBlock = extractCardFromReply(distilled) || distilled.trim();
          openSaveEditor(contentBox, distilled, cardBlock);
        } catch (e) {
          new import_obsidian23.Notice(t("tutorErr", { e: e?.message || e }));
        } finally {
          if (distBtn.isConnected) {
            distBtn.disabled = false;
            distBtn.setText(t("tutorDistillBtn"));
          }
        }
      };
    }
    const submit = () => {
      const text = ta.value.trim();
      if (!text || sess.busy) return;
      ta.value = "";
      sendMessage(text);
    };
    ta.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" && !evt.shiftKey && !evt.isComposing) {
        evt.preventDefault();
        submit();
      }
    });
    sendBtn.onclick = submit;
    if (!sess.busy && sess.messages.some((m) => !m.hidden)) ta.focus();
  };
  const runTurn = async () => {
    if (sess.busy) return;
    sess.busy = true;
    sess.error = "";
    renderBody();
    try {
      const apiMsgs = sess.messages.map((m) => ({ role: m.role, content: m.content }));
      const reply = await callTutorLlm(p.settings, buildSystem(view, st), apiMsgs);
      const lastUser = [...sess.messages].reverse().find((m) => m.role === "user");
      sess.messages.push({ role: "assistant", content: reply });
      if (!st.isTutorQueue && lastUser && !lastUser.hidden) {
        bumpTutorDepth(p, st.it, 1);
        recordSessionTutor(view.recap, 1);
      }
      tryResolveLeech(view, cardEl, st, drawer.getBoundingClientRect());
    } catch (e) {
      sess.error = e?.message || String(e);
      new import_obsidian23.Notice(t("tutorErr", { e: sess.error }));
    } finally {
      sess.busy = false;
      if (drawer.isConnected) renderBody();
    }
  };
  const sendMessage = (text) => {
    if (sess.busy) return;
    sess.messages.push({ role: "user", content: text });
    runTurn();
  };
  st.tutorSend = sendMessage;
  const retryLast = () => {
    if (sess.busy) return;
    const ko = st.probeBreak ? t("tutorProbeKickoff") : promptOverride || t("tutorKickoff");
    if (!sess.messages.length) sess.messages.push({ role: "user", content: ko, hidden: true });
    runTurn();
  };
  const startIfEmpty = () => {
    if (!hasTutorCredentials(p.settings) || sess.messages.length || sess.busy) return;
    const ko = st.probeBreak ? t("tutorProbeKickoff") : st.scenarioCheck ? t("scenarioKickoff") : promptOverride || t("tutorKickoff");
    sess.messages.push({ role: "user", content: ko, hidden: true });
    runTurn();
  };
  renderBody();
  startIfEmpty();
}

// src/ui/harvest-view.js
var REASON_KEY = {
  btw: "reasonBtw",
  alpha: "reasonAlpha",
  concept: "reasonConcept",
  confuse: "reasonConfuse",
  contrast: "reasonContrast",
  hypothesis: "reasonHypothesis",
  belief: "reasonBelief",
  taste: "reasonTaste",
  custom: "reasonCustom",
  digest: "reasonDigest",
  termFix: "reasonTermFix",
  verify: "reasonVerify",
  qMark: "reasonQMark",
  userAns: "reasonUserAns",
  refuted: "reasonRefuted",
  dream: "reasonDream",
  spotlight: "reasonSpotlight",
  frontier: "reasonFrontier",
  debt: "reasonDebt",
  saturated: "reasonSaturated"
};
var reasonText = (r) => REASON_KEY[r] ? t(REASON_KEY[r]) : r;
var CT_OPTS = ["#ct/term", "#ct/contrast", "#ct/correction", "#ct/check"];
function renderInboxSetupCard(view, sec) {
  const p = view.plugin, box = sec.createDiv({ cls: "cw-card cw-harvest" });
  box.createDiv({ cls: "cw-text", text: t("inboxSetupMsg") });
  const acts = box.createDiv({ cls: "cw-actions" });
  acts.createEl("button", { text: t("inboxSetupBtn"), cls: "mod-cta" }).onclick = async () => {
    await enableDefaultInbox(p, lang());
    view.showInboxSetup = false;
    p.local.walkMode = "inbox";
    p.saveLocal();
    new import_obsidian24.Notice(t("inboxSetupDone"));
    await runHarvestNow(view, view.harvestDays || 1);
  };
}
async function runHarvestNow(view, days = view.harvestDays || 1) {
  const p = view.plugin, seq = view._harvestSeq = (view._harvestSeq || 0) + 1;
  view.harvestDays = days;
  view.harvestBusy = true;
  view.harvestOpen = true;
  view.render();
  try {
    const res = await harvestDelta(p, { days });
    if (seq !== view._harvestSeq) return;
    view.harvestState = res;
    if (days === 1) {
      const highCount = res.candidates.filter((c) => c.isBtw || c.tier === "P0").length;
      p._deltaPulse = { at: Date.now(), day: p.tracker.businessDay(), result: res, count: res.candidates.length, highCount };
    }
  } catch (e) {
    if (seq === view._harvestSeq) new import_obsidian24.Notice(t("notRecorded", { e: e?.message || e }));
  } finally {
    if (seq === view._harvestSeq) {
      view.harvestBusy = false;
      if (view.contentEl?.isConnected) view.render();
    }
  }
}
function renderDraftEditor(view, row, cand, todayIso, onSaved) {
  row.querySelector(".cw-draft-ed")?.remove();
  const p = view.plugin, ed = row.createDiv({ cls: "cw-draft-ed" });
  let style = "card", typeTag = cand.suggestedType || "#ct/term", coolIso = todayIso, pendingResetStyle = "";
  const reasonLabel = (cand.reasons || []).slice(0, 2).map(reasonText).join(" · ");
  const makeDraft = () => buildTemplateDraft(cand, { coolIso, style, typeTag, reasonLabel });
  const top = ed.createDiv({ cls: "cw-draft-bar" });
  const mkSeg = (parent) => parent.createSpan({ cls: "cw-harvest-days cw-seg" });
  const mkBtn = (seg, label, active, onClick) => {
    const b = seg.createEl("button", { text: label, cls: active ? "is-active" : "" });
    b.onclick = onClick;
    return b;
  };
  const ta = ed.createEl("textarea", { attr: { rows: 4 } });
  let lastAuto = makeDraft();
  ta.value = lastAuto;
  const patchLine1 = (fn) => {
    const lines = ta.value.split(/\r?\n/);
    lines[0] = fn(lines[0] || "");
    ta.value = lines.join("\n");
  };
  const applyCool = (nextCool) => {
    coolIso = nextCool;
    pendingResetStyle = "";
    if (ta.value === lastAuto) ta.value = lastAuto = makeDraft();
    else patchLine1((l) => setCwCool(l, nextCool));
    refreshControls();
  };
  const applyType = (nextType) => {
    typeTag = nextType;
    pendingResetStyle = "";
    if (ta.value === lastAuto) {
      ta.value = lastAuto = makeDraft();
      return;
    }
    patchLine1((l) => /(^|\s)#ct\/[a-z0-9-]+/i.test(l) ? l.replace(/((?:^|\s))#ct\/[a-z0-9-]+/i, `$1${nextType}`) : l.replace(/(\s+(?:#card\b|<!--\s*cw:|\^[\w-]+)|$)/i, ` ${nextType}$1`));
  };
  const switchStyle = (nextStyle) => {
    if (nextStyle === style) return;
    if (ta.value === lastAuto || pendingResetStyle === nextStyle) {
      style = nextStyle;
      pendingResetStyle = "";
      ta.value = lastAuto = makeDraft();
      refreshControls();
      return;
    }
    pendingResetStyle = nextStyle;
    new import_obsidian24.Notice(t("harvestConfirmReset"));
  };
  const refreshControls = () => {
    top.empty();
    const styleSeg = mkSeg(top);
    mkBtn(styleSeg, t("harvestStyleQa"), style === "card", () => switchStyle("card"));
    mkBtn(styleSeg, t("harvestStyleCloze"), style === "cloze", () => switchStyle("cloze"));
    const sel = top.createEl("select", { cls: "cw-ct-sel" });
    for (const ct of CT_OPTS) {
      const opt = sel.createEl("option", { text: ct, attr: { value: ct } });
      if (ct === typeTag) opt.selected = true;
    }
    sel.onchange = () => applyType(sel.value);
    const coolSeg = mkSeg(top);
    mkBtn(coolSeg, t("harvestCoolNow"), coolIso === todayIso, () => applyCool(todayIso));
    mkBtn(coolSeg, t("harvestCool1d"), coolIso !== todayIso, () => applyCool(shiftIsoDay(todayIso, 1)));
  };
  refreshControls();
  const acts = ed.createDiv({ cls: "cw-actions" });
  if (hasTutorCredentials(p.settings)) {
    const aiBtn = acts.createEl("button", { text: t("harvestAiGen"), cls: "cw-btn-quiet" });
    aiBtn.onclick = async () => {
      aiBtn.disabled = true;
      aiBtn.setText(t("harvestAiBusy"));
      try {
        ta.value = await generateDraftWithLlm(p, cand, { langCode: lang(), coolIso, reasonLabel });
        pendingResetStyle = "";
      } catch (e) {
        new import_obsidian24.Notice(t("tutorErr", { e: e?.message || e }));
      } finally {
        if (aiBtn.isConnected) {
          aiBtn.disabled = false;
          aiBtn.setText(t("harvestAiGen"));
        }
      }
    };
  }
  const saveBtn = acts.createEl("button", { text: t("harvestSave"), cls: "mod-cta" });
  const promBtn = acts.createEl("button", { text: t("harvestPromoteNow") });
  const setBusy = (busy) => {
    if (saveBtn.isConnected) saveBtn.disabled = busy;
    if (promBtn.isConnected) promBtn.disabled = busy;
  };
  const commit = async (btnEl, fxKind, fn, fmtMsg) => {
    setBusy(true);
    const rect = btnEl.getBoundingClientRect();
    try {
      const res = await fn();
      if (!res.ok) {
        new import_obsidian24.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      playTriageFx(view, rect, fxKind);
      const idx = onSaved();
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        msg: fmtMsg(res),
        undo: res.undo,
        mapEvent: { type: "inboxChanged" },
        onUndo: (ok) => {
          if (ok && view.harvestState?.candidates) {
            view.harvestOpen = true;
            const cs = view.harvestState.candidates;
            if (!cs.some((c) => c === cand || cand.key && c.key === cand.key)) cs.splice(Math.min(Math.max(0, idx), cs.length), 0, cand);
          }
          view.render();
        }
      });
      exitTriageRow(view, row);
    } finally {
      setBusy(false);
    }
  };
  saveBtn.onclick = () => commit(saveBtn, "draft", () => saveInboxDraft(p, ta.value, { dateIso: todayIso, key: cand.key }), (r) => t("harvestSaved", { p: r.path }));
  promBtn.onclick = () => commit(promBtn, "promote", () => promoteBlockDirect(p, ta.value, { key: cand.key, src: cand.src, todayIso }), (r) => t("promotedTo", { p: r.targetPath }));
  bindDraftKeys(ta, { onSubmit: () => saveBtn.click(), onCancel: () => {
    ed.remove();
    view.select(row);
  } });
  ta.focus();
}
function renderCandidateRow(view, wrap, cand, todayIso) {
  const p = view.plugin, row = wrap.createDiv({ cls: "cw-harvest-item" + (cand.isBtw ? " is-btw" : "") });
  row._draftPreview = {
    uid: "",
    kind: "candidate",
    text: cand.text,
    links: extractWikiLinks(cand.text, { basename: true, lower: true }),
    projects: cand.projects || [],
    existingCardRef: cand.hasCard ? cand.existingCardRef || "" : "",
    key: cand.key || ""
  };
  row.addEventListener("mousedown", () => view.select(row));
  const meta = row.createDiv({ cls: "cw-triage-meta" });
  if (cand.isBtw) meta.createSpan({ cls: "cw-btw-badge", text: "BTW" });
  if (cand.alphaHits > 0) meta.createSpan({ cls: "cw-alpha-chip", text: t("reasonAlpha") });
  meta.createSpan({ cls: "cw-score-chip", text: `${cand.tier} · ${cand.score}` });
  if (cand.suggestedType) meta.createSpan({ cls: "cw-type-badge", text: cand.suggestedType });
  const srcName = cand.source.replace(/^transcript:/, "");
  const reasonParts = (cand.reasons || []).filter((x) => x !== "btw" && x !== "alpha").slice(0, 2).map(reasonText);
  meta.createSpan({ cls: "cw-meta-sep", text: [srcName, ...reasonParts].filter(Boolean).join(" · ") });
  if (cand.saturated) meta.createSpan({ cls: "cw-muted-tag", text: t("harvestSaturatedHint") });
  if (cand.hasCard && cand.existingCardRef) {
    const refBtn = meta.createEl("button", {
      cls: "cw-src-link is-dup is-lapse",
      text: t("harvestHasCard", { r: formatSrcLabel(cand.existingCardRef) }),
      attr: { "aria-label": cand.existingCardRef, title: cand.existingCardRef }
    });
    refBtn.onclick = (evt) => {
      evt.stopPropagation();
      openMetaSrc(view.app, cand.existingCardRef, null, 0, evt);
    };
  }
  row.createDiv({ cls: "cw-text", text: cand.text });
  if (cand.parentTitle || cand.isBtw && cand.parentSid) {
    const label = t("harvestParentTask", { t: cand.parentTitle || cand.parentSid.slice(0, 8) });
    if (cand.parentSid) {
      const client = String(cand.src || "").split(":")[0] || cand.source.replace(/^transcript:/, "").replace(/^antigravity$/, "agy");
      const parentSrc = `${client}:${cand.parentSid}`;
      const pBtn = row.createEl("button", { cls: "cw-harvest-parent", text: label, attr: { title: parentSrc } });
      pBtn.onclick = (evt) => {
        evt.stopPropagation();
        openMetaSrc(view.app, parentSrc, null, 0, evt);
      };
    } else {
      row.createDiv({ cls: "cw-hint", text: label });
    }
  }
  if (cand.prevAsk) row.createDiv({ cls: "cw-hint", text: t("harvestPrevQ", { q: cand.prevAsk }) });
  if (cand.answer) {
    const det = row.createEl("details", { cls: "cw-harvest-ans" });
    det.createEl("summary", { text: t("harvestAnsPreview") });
    det.createDiv({ cls: "cw-harvest-ans-body", text: cand.answer });
  } else if (cand.isBtw && cand.btwOrigin === "claude-history") {
    row.createDiv({ cls: "cw-hint", text: t("harvestNoBtwAns") });
  }
  const dropCand = () => {
    if (!view.harvestState?.candidates) return -1;
    const idx = view.harvestState.candidates.indexOf(cand);
    if (idx >= 0) view.harvestState.candidates.splice(idx, 1);
    return idx;
  };
  const restoreCand = (idx) => {
    const cs = view.harvestState?.candidates;
    if (!cs) return;
    view.harvestOpen = true;
    if (!cs.some((c) => c === cand || cand.key && c.key === cand.key)) cs.splice(Math.min(Math.max(0, idx), cs.length), 0, cand);
  };
  const exitRow = () => exitTriageRow(view, row);
  const acts = row.createDiv({ cls: "cw-actions" });
  const reasonLabel = (cand.reasons || []).slice(0, 2).map(reasonText).join(" · ");
  const findHit = async () => allCards(await p.poolService.walk()).find((x) => itemSrcRef(x) === cand.existingCardRef) || null;
  const runQuickCommit = async (btn, fxKind, fn, fmtMsg) => {
    if (btn.disabled) return;
    btn.disabled = true;
    const rect = btn.getBoundingClientRect();
    try {
      const draft = buildTemplateDraft(cand, { coolIso: todayIso, style: "card", typeTag: cand.suggestedType, reasonLabel });
      const res = await fn(draft);
      if (!res.ok) {
        new import_obsidian24.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      const idx = dropCand();
      playTriageFx(view, rect, fxKind);
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        msg: fmtMsg(res),
        undo: res.undo,
        mapEvent: { type: "inboxChanged" },
        onUndo: (ok) => {
          if (ok) restoreCand(idx);
          view.render();
        }
      });
      exitRow();
    } finally {
      if (btn.isConnected) btn.disabled = false;
    }
  };
  if (cand.hasCard && cand.existingCardRef) {
    const revBtn = acts.createEl("button", { text: t("harvestRevisitTutor"), cls: "mod-cta", attr: { "data-action": "promote" } });
    revBtn.onclick = async () => openWildLapseTutor(view, row, cand, await findHit());
    if (p.scheduler.isLocal()) {
      const nb = acts.createEl("button", { text: t("nudgeDueBtn"), attr: { "data-action": "defer" } });
      nb.onclick = async () => {
        const hit = await findHit();
        if (!hit) {
          new import_obsidian24.Notice(t("lapseCardMissing"));
          return;
        }
        const res = await p.scheduler.nudgeNoteDue(hit);
        if (!res.ok) {
          new import_obsidian24.Notice(t("nudgeAlreadyDue"));
          return;
        }
        undoNotice(t("nudgedDueMsg"), async () => {
          const ok = await res.undo();
          view.render();
          return ok;
        }, { scope: "triage" });
      };
    }
  } else {
    const qBtn = acts.createEl("button", { text: t("harvestQuickInbox"), cls: "mod-cta", attr: { "data-action": "promote" } });
    qBtn.onclick = () => runQuickCommit(qBtn, "draft", (d) => saveInboxDraft(p, d, { dateIso: todayIso, key: cand.key }), (r) => t("harvestSaved", { p: r.path }));
    if (cand.answer) {
      const pBtn = acts.createEl("button", { text: t("harvestPromoteNow"), attr: { "data-action": "promoteNow" } });
      pBtn.onclick = () => runQuickCommit(pBtn, "promote", (d) => promoteBlockDirect(p, d, { key: cand.key, src: cand.src, todayIso }), (r) => t("promotedTo", { p: r.targetPath }));
    }
  }
  acts.createEl("button", { text: t("harvestDraft"), cls: "cw-btn-quiet", attr: { "data-action": "edit" } }).onclick = () => {
    if (row.querySelector(".cw-draft-ed")) {
      row.querySelector(".cw-draft-ed").remove();
      return;
    }
    renderDraftEditor(view, row, cand, todayIso, () => dropCand());
  };
  const tutorBtn = acts.createEl("button", { text: t("toTutor"), attr: { "data-action": "tutor" } });
  tutorBtn.onclick = async () => {
    tutorBtn.disabled = true;
    const rect = tutorBtn.getBoundingClientRect();
    try {
      const rLabel = cand.hasCard ? [t("wildLapseReason"), reasonLabel].filter(Boolean).join(" · ") : reasonLabel;
      const cSend = cand.hasCard && cand.existingCardRef ? { ...cand, src: cand.existingCardRef } : cand;
      const res = await saveTutorCandidate(p, cSend, todayIso, rLabel);
      if (!res.ok) {
        new import_obsidian24.Notice(t(res.reason));
        return;
      }
      const idx = dropCand();
      playTriageFx(view, rect, "draft");
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        msg: t("movedTutorMsg"),
        undo: res.undo,
        mapEvent: { type: "inboxChanged" },
        onUndo: (ok) => {
          if (ok) restoreCand(idx);
          view.render();
        }
      });
      exitRow();
    } finally {
      if (tutorBtn.isConnected) tutorBtn.disabled = false;
    }
  };
  const disBtn = acts.createEl("button", { text: t("dismiss"), cls: "cw-btn-quiet", attr: { "data-action": "dismiss" } });
  disBtn.onclick = async () => {
    disBtn.disabled = true;
    const rect = disBtn.getBoundingClientRect();
    try {
      const res = await dismissCandidate(p, cand, todayIso);
      if (!res.ok) {
        new import_obsidian24.Notice(t(res.reason));
        return;
      }
      const idx = dropCand();
      playTriageFx(view, rect, "dismiss");
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        msg: t("harvestDismissed"),
        undo: res.undo,
        mapEvent: { type: "inboxChanged" },
        onUndo: (ok) => {
          if (ok) restoreCand(idx);
          view.render();
        }
      });
      exitRow();
    } finally {
      if (disBtn.isConnected) disBtn.disabled = false;
    }
  };
  if (cand.src) {
    const srcBtn = acts.createEl("button", {
      cls: "cw-src-link cw-src-tail",
      text: formatSrcLabel(cand.src),
      attr: { "aria-label": cand.src, title: cand.src }
    });
    srcBtn.onclick = (evt) => {
      evt.stopPropagation();
      openMetaSrc(view.app, cand.src, null, 0, evt);
    };
  }
}
async function findDelegateAnchor(view, inboxDir, todayIso) {
  const p = view.plugin, vault = view.app.vault, files = vault.getMarkdownFiles();
  const jp = p.tracker?.journalPath?.(Date.now());
  const todayJournal = jp && vault.getAbstractFileByPath(jp) || files.find((f) => p.poolService.journalDate(f)?.format("YYYY-MM-DD") === todayIso);
  const inboxFiles = inboxDir ? files.filter((f) => f.path.startsWith(inboxDir + "/") && !f.basename.startsWith("_")).sort((a, b) => b.path.localeCompare(a.path)) : [];
  for (const f of [todayJournal, ...inboxFiles].filter(Boolean)) {
    const lines = (await vault.cachedRead(f)).split(/\r?\n/);
    const line = lines.findIndex((l) => /^\s*(?:[-*+]|\d+[.)])\s+/.test(l));
    if (line >= 0) return { file: f, line };
  }
  return null;
}
function renderHarvestPanel(view, sec, todayIso) {
  const p = view.plugin, days = view.harvestDays || 1, box = sec.createDiv({ cls: "cw-card cw-harvest" });
  const bar = box.createDiv({ cls: "cw-harvest-bar" });
  bar.createSpan({ cls: "cw-harvest-title", text: t("harvestTitle") });
  const dGroup = bar.createSpan({ cls: "cw-harvest-days" });
  for (const d of [1, 3, 7]) {
    const b = dGroup.createEl("button", { text: `${d}d`, cls: "cw-btn-quiet" + (days === d ? " is-active" : "") });
    b.onclick = () => {
      view.harvestDays = d;
      runHarvestNow(view, d);
    };
  }
  const scanBtn = bar.createEl("button", { text: view.harvestBusy ? t("harvestScanning") : t("harvestScan"), cls: "mod-cta" });
  scanBtn.disabled = !!view.harvestBusy;
  scanBtn.onclick = () => runHarvestNow(view, view.harvestDays || 1);
  const pasteBtn = bar.createEl("button", { text: t("pasteChatBtn"), cls: "cw-btn-quiet" + (view._pasteOpen ? " is-active" : "") });
  pasteBtn.onclick = () => {
    view._pasteOpen = !view._pasteOpen;
    view.render();
  };
  const st = view.harvestState;
  if (st && st.candidates?.length) {
    const open = view.harvestOpen !== false;
    bar.createEl("button", { text: open ? t("harvestHide") : t("harvestExpand"), cls: "cw-btn-quiet" }).onclick = () => {
      view.harvestOpen = !open;
      view.render();
    };
  }
  if (view._pasteOpen) renderPasteExtractBox(view, box, todayIso);
  if (!st) return;
  const cands = st.candidates || [];
  const srcLabel = st.usedAgentDeck ? t("harvestSrcDeck") : st.usedBtwFeed ? t("harvestSrcFeed") : t("harvestSrcLocal");
  const btwCount = cands.filter((c) => c.isBtw).length;
  const sub = box.createDiv({ cls: "cw-harvest-sub" });
  sub.createSpan({ cls: "cw-hint", text: cands.length ? t("harvestStats", { n: cands.length, b: btwCount, src: srcLabel }) : t("harvestEmpty") });
  if (st.wildHits?.length && view.harvestOpen !== false) {
    const whBox = box.createDiv({ cls: "cw-wildhit-box" });
    whBox.createDiv({ cls: "cw-wildhit-head", text: t("wildHitHead", { n: st.wildHits.length }) });
    for (const hit of st.wildHits) {
      const row = whBox.createDiv({ cls: "cw-wildhit-row" });
      const evRow = row.createDiv({ cls: "cw-wildhit-ev" });
      evRow.createSpan({ text: hit.evidence + " " });
      if (hit.evidenceSrc) {
        evRow.createEl("button", {
          cls: "cw-src-link",
          text: formatSrcLabel(hit.evidenceSrc),
          attr: { "aria-label": hit.evidenceSrc, title: hit.evidenceSrc }
        }).onclick = (evt) => {
          evt.stopPropagation();
          openMetaSrc(view.app, hit.evidenceSrc, null, 0, evt);
        };
      }
      const cardRow = row.createDiv({ cls: "cw-hint cw-wildhit-card-row" });
      const toggleBtn = cardRow.createEl("button", {
        cls: "cw-wildhit-card-btn",
        attr: { type: "button", "aria-expanded": "false", "aria-label": t("wildHitPreviewTip"), title: t("wildHitPreviewTip") }
      });
      toggleBtn.createSpan({ cls: "cw-wildhit-card-title", text: hit.cardText });
      if (hit.topic) toggleBtn.createSpan({ cls: "cw-muted-tag cw-wildhit-topic", text: hit.topic });
      if (hit.cardRef) {
        cardRow.createEl("button", {
          cls: "cw-src-link",
          text: formatSrcLabel(hit.cardRef),
          attr: { "aria-label": hit.cardRef, title: hit.cardRef }
        }).onclick = (evt) => {
          evt.stopPropagation();
          openMetaSrc(view.app, hit.cardRef, null, 0, evt);
        };
      }
      const previewEl = row.createDiv({ cls: "cw-wildhit-card-preview" });
      previewEl.hidden = true;
      let previewRendered = false;
      toggleBtn.onclick = (evt) => {
        evt?.stopPropagation?.();
        const open = previewEl.hidden;
        previewEl.hidden = !open;
        toggleBtn.toggleClass("is-open", open);
        toggleBtn.setAttr("aria-expanded", open ? "true" : "false");
        if (open && !previewRendered) {
          previewRendered = true;
          renderCardMarkdown(view, previewEl, hit.card?.text ? clozeReveal(cardMd(hit.card.text)) : hit.cardText, hit.card?.file?.path || "");
        }
      };
      const dismissHitRow = () => {
        const head = whBox.querySelector(".cw-wildhit-head");
        collapseCard(row, () => {
          row.remove();
          if (!whBox.isConnected) return;
          if (st.wildHits.length) head?.setText(t("wildHitHead", { n: st.wildHits.length }));
          else whBox.remove();
        });
      };
      const acts = row.createDiv({ cls: "cw-actions" });
      const okBtn = acts.createEl("button", { cls: "mod-cta", text: t("wildHitConfirm") });
      okBtn.onclick = async () => {
        okBtn.disabled = true;
        const rect = okBtn.getBoundingClientRect();
        const res = await logHelpedCard(p, hit.card, todayIso);
        if (!res.ok) {
          okBtn.disabled = false;
          return;
        }
        const idx = st.wildHits.indexOf(hit);
        if (idx >= 0) st.wildHits.splice(idx, 1);
        playTriageFx(view, rect, "star");
        p.emitMap?.({ type: "helped", it: hit.card, delta: 1 });
        commitWithUndo(p, {
          field: "helped",
          scope: "triage",
          msg: t("markedHelpedMsg"),
          undo: res.undo,
          onUndo: (ok) => {
            if (!ok) return;
            p.emitMap?.({ type: "helped", it: hit.card, delta: -1 });
            view.harvestOpen = true;
            if (st.wildHits && !st.wildHits.includes(hit)) st.wildHits.splice(Math.min(Math.max(0, idx), st.wildHits.length), 0, hit);
            if (view.contentEl?.isConnected) view.render();
          }
        });
        dismissHitRow();
      };
      acts.createEl("button", { cls: "cw-btn-quiet", text: t("wildHitIgnore") }).onclick = () => {
        const prevVal = p.local.wildHitMuted?.[hit.muteKey];
        const muteStart = shiftIsoDay(todayIso, -13);
        const muted = {};
        for (const [k, d] of Object.entries(p.local.wildHitMuted || {})) {
          if (d && (!muteStart || d >= muteStart)) muted[k] = d;
        }
        muted[hit.muteKey] = todayIso;
        p.local.wildHitMuted = muted;
        p.saveLocal();
        const idx = st.wildHits.indexOf(hit);
        if (idx >= 0) st.wildHits.splice(idx, 1);
        undoNotice(t("wildHitIgnored"), async () => {
          const cur = { ...p.local.wildHitMuted };
          if (prevVal != null) cur[hit.muteKey] = prevVal;
          else delete cur[hit.muteKey];
          p.local.wildHitMuted = cur;
          p.saveLocal();
          view.harvestOpen = true;
          if (st.wildHits && !st.wildHits.includes(hit)) st.wildHits.splice(Math.min(Math.max(0, idx), st.wildHits.length), 0, hit);
          if (view.contentEl?.isConnected) view.render();
          return true;
        }, { scope: "triage" });
        dismissHitRow();
      };
    }
  }
  if (!cands.length || view.harvestOpen === false) return;
  const batchBar = sub.createSpan({ cls: "cw-harvest-batch" });
  const inboxDir = getInboxDir(p) || "Card Inbox";
  const getBatchPrompt = () => buildBatchDeltaPrompt(cands, { langCode: lang(), todayIso, coolIso: shiftIsoDay(todayIso, 1), inboxFolder: inboxDir });
  batchBar.createEl("button", { text: t("harvestBatchPrompt"), cls: "cw-btn-quiet" }).onclick = () => copyTutorPrompt(getBatchPrompt());
  const delegate = getTutorDelegator(p);
  if (delegate) {
    const delBtn = batchBar.createEl("button", { text: t("harvestBatchDelegate"), cls: "cw-btn-quiet" });
    delBtn.onclick = async () => {
      delBtn.disabled = true;
      const batchPrompt = getBatchPrompt();
      try {
        const anchor = await findDelegateAnchor(view, inboxDir, todayIso);
        if (!anchor) {
          await copyTutorPrompt(batchPrompt);
          return;
        }
        const out = await delegate({ file: anchor.file, line: anchor.line, newSession: true, promptSuffix: batchPrompt, explicitVault: true });
        if (out === false) throw new Error("dispatch cancelled");
        new import_obsidian24.Notice(t("tutorDispatched"));
      } catch (e) {
        await copyTutorPrompt(batchPrompt);
        new import_obsidian24.Notice(t("tutorDispatchFallback", { e: e?.message || e }));
      } finally {
        if (delBtn.isConnected) delBtn.disabled = false;
      }
    };
  }
  const list = box.createDiv({ cls: "cw-harvest-list" });
  for (const cand of cands) renderCandidateRow(view, list, cand, todayIso);
}

// src/ui/triage-view.js
var import_obsidian25 = require("obsidian");
function renderTriageUndoBtn(view, nav) {
  const b = nav.createEl("button", {
    cls: "cw-btn-quiet cw-triage-undo-btn",
    text: t("undoTriageBtn"),
    attr: { "aria-label": t("undoTriageTip") }
  });
  b.onclick = () => triggerLastUndo("triage");
  view.triageUndoBtn = b;
  syncUndoButtons(view);
  return b;
}
var BTW_REASON_RE = /\bbtw\b|\/btw/i;
var INBOX_LIVE_SEL = ".cw-harvest-item, .cw-triage-card";
var withBusy = (btn, fn) => async (evt) => {
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    await fn(evt);
  } finally {
    if (btn.isConnected) btn.disabled = false;
  }
};
function renderInboxCard(view, box, d, todayIso, opts = {}) {
  const p = view.plugin, card = box.createDiv({ cls: "cw-card cw-triage-card" });
  card.dataset.draftUid = itemUid(d);
  card._draftPreview = {
    uid: itemUid(d),
    kind: "draft",
    text: d.text,
    links: extractWikiLinks(d.text, { basename: true, lower: true }),
    key: d.meta?.key || ""
  };
  card.addEventListener("mousedown", () => view.select(card));
  const meta = card.createDiv({ cls: "cw-triage-meta" });
  if (view._mergeMode) {
    const ids = view._mergeDraftIds || (view._mergeDraftIds = /* @__PURE__ */ new Set()), uid = itemUid(d);
    const chk = meta.createEl("input", { cls: "cw-merge-chk", attr: { type: "checkbox" } });
    chk.checked = ids.has(uid);
    chk.onclick = (e) => e.stopPropagation();
    chk.onchange = () => {
      if (chk.checked) ids.add(uid);
      else ids.delete(uid);
      view.render();
    };
  }
  meta.createSpan({ text: `${d.file.basename} · ${t("draftStats", { c: d.cardCount, b: d.blankCount })}` });
  if (BTW_REASON_RE.test(String(d.meta?.reason || ""))) meta.createSpan({ cls: "cw-btw-badge", text: "BTW" });
  if (opts.coolBadge) meta.createSpan({ cls: "cw-muted-tag", text: t("coolUntil", { d: opts.coolBadge }) });
  if (d.type) meta.createSpan({ cls: "cw-type-badge", text: d.type });
  if (!d.hasLink) meta.createSpan({ cls: "cw-muted-tag", text: t("noLinkTag") });
  if (d.meta?.reason) meta.createSpan({ cls: "cw-muted-tag", text: d.meta.reason });
  renderCardMarkdown(view, card, cardMd(d.text), d.file.path);
  renderSrcLink(view, card, d);
  const wrapUndo = (res, msg, field = "inboxActed", delta = 1) => commitWithUndo(p, {
    field,
    delta,
    scope: "triage",
    msg,
    undo: res.undo,
    mapEvent: { type: "inboxChanged" },
    onUndo: () => view.render()
  });
  const exitCard = () => exitTriageRow(view, card, INBOX_LIVE_SEL);
  const actions = card.createDiv({ cls: "cw-actions cw-triage-actions" });
  const bProm = actions.createEl("button", { text: t("promote"), cls: "mod-cta", attr: { "data-action": "promote" } });
  bProm.onclick = withBusy(bProm, async () => {
    const rect = bProm.getBoundingClientRect();
    const res = await promoteDraft(p, d, todayIso);
    if (!res.ok) {
      new import_obsidian25.Notice(t(res.reason, { p: res.targetPath || "" }));
      return;
    }
    playTriageFx(view, rect, "promote");
    wrapUndo(res, t("promotedTo", { p: res.targetPath }));
    exitCard();
  });
  const bDis = actions.createEl("button", { text: t("dismiss"), attr: { "data-action": "dismiss" } });
  bDis.onclick = withBusy(bDis, async () => {
    const rect = bDis.getBoundingClientRect();
    const res = await dismissDraft(p, d, todayIso);
    if (!res.ok) {
      new import_obsidian25.Notice(t(res.reason));
      return;
    }
    playTriageFx(view, rect, "dismiss");
    wrapUndo(res, t("dismissedMsg"));
    exitCard();
  });
  const bTut = actions.createEl("button", { text: t("toTutor"), attr: { "data-action": "tutor" } });
  bTut.onclick = withBusy(bTut, async () => {
    const rect = bTut.getBoundingClientRect();
    const res = await moveDraftToTutor(p, d);
    if (!res.ok) {
      new import_obsidian25.Notice(t(res.reason));
      return;
    }
    playTriageFx(view, rect, "draft");
    wrapUndo(res, t("movedTutorMsg"));
    exitCard();
  });
  const bDef = actions.createEl("button", { text: t("defer1d"), cls: "cw-btn-quiet", attr: { "data-action": "defer" } });
  bDef.onclick = withBusy(bDef, async () => {
    const res = await deferDraft(p, d, todayIso);
    if (!res.ok) {
      new import_obsidian25.Notice(t(res.reason));
      return;
    }
    wrapUndo(res, t("deferredTo", { d: res.cool }));
    exitCard();
  });
  actions.createEl("button", { text: t("editDraftBtn"), cls: "cw-btn-quiet", attr: { "data-action": "edit" } }).onclick = () => {
    const old = card.querySelector(".cw-draft-ed");
    if (old) {
      old.remove();
      return;
    }
    const ed = card.createDiv({ cls: "cw-draft-ed" });
    const ta = ed.createEl("textarea", { attr: { rows: 4 } });
    ta.value = d.text;
    ta.focus();
    const eActs = ed.createDiv({ cls: "cw-actions" });
    const bSave = eActs.createEl("button", { text: t("saveDraftBtn") });
    const bSaveProm = eActs.createEl("button", { text: t("saveAndPromote"), cls: "mod-cta" });
    const setBusy = (busy) => {
      bSave.disabled = busy;
      bSaveProm.disabled = busy;
    };
    bSave.onclick = async () => {
      setBusy(true);
      try {
        const res = await editDraft(p, d, ta.value);
        if (!res.ok) {
          new import_obsidian25.Notice(t(res.reason));
          return;
        }
        if (res.unchanged) {
          ed.remove();
          return;
        }
        wrapUndo(res, t("draftUpdated"), "", 0);
        view.render();
      } finally {
        if (ed.isConnected) setBusy(false);
      }
    };
    bSaveProm.onclick = async () => {
      setBusy(true);
      const rect = bSaveProm.getBoundingClientRect();
      try {
        const edRes = await editDraft(p, d, ta.value);
        if (!edRes.ok) {
          new import_obsidian25.Notice(t(edRes.reason));
          return;
        }
        const updated = { ...d, text: edRes.text, end: d.line + splitLines(edRes.text).length - 1 };
        const promRes = await promoteDraft(p, updated, todayIso);
        if (!promRes.ok) {
          if (!edRes.unchanged) await edRes.undo();
          new import_obsidian25.Notice(t(promRes.reason, { p: promRes.targetPath || "" }));
          return;
        }
        playTriageFx(view, rect, "promote");
        wrapUndo({
          undo: async () => {
            if (!await promRes.undo()) return false;
            return edRes.unchanged ? true : edRes.undo();
          }
        }, t("promotedTo", { p: promRes.targetPath }));
        exitCard();
      } finally {
        if (ed.isConnected) setBusy(false);
      }
    };
    bindDraftKeys(ta, { onSubmit: () => bSaveProm.click(), onCancel: () => {
      ed.remove();
      view.select(card);
    } });
  };
  card.addEventListener("contextmenu", (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    const menu = new import_obsidian25.Menu();
    menu.addItem((i) => i.setTitle(t("keepPlain")).setIcon("eraser").onClick(async () => {
      const res = await keepPlainDraft(p, d);
      if (!res.ok) {
        new import_obsidian25.Notice(t(res.reason));
        return;
      }
      wrapUndo(res, t("keptPlainMsg"));
      view.render();
    }));
    menu.addItem((i) => i.setTitle(t("openSrc")).setIcon("file-text").onClick(() => openMetaSrc(view.app, d.meta?.src, d.file, d.line)));
    menu.showAtMouseEvent(evt);
  });
}
function renderInboxTab(view, sec, pool, todayIso) {
  const p = view.plugin;
  if (!view.harvestState && !view.harvestBusy && view._autoHarvestDay !== todayIso) {
    view._autoHarvestDay = todayIso;
    if (p._deltaPulse?.day === todayIso && p._deltaPulse.result) {
      view.harvestState = p._deltaPulse.result;
      view.harvestOpen = p._deltaPulse.count > 0;
    } else {
      setTimeout(() => {
        if (!p._unloaded && view.contentEl?.isConnected && view.activeMode === "inbox" && !view.harvestState && !view.harvestBusy) runHarvestNow(view, 1);
      }, 0);
    }
  }
  renderHarvestPanel(view, sec, todayIso);
  renderInboxQuickAdd(view, sec, todayIso);
  const drafts = pool.inbox || [];
  const hasHarvestItems = !!(view.harvestOpen !== false && view.harvestState?.candidates?.length);
  renderInboxBudgetBar(view, sec, todayIso, drafts.length > 0 || hasHarvestItems);
  renderMergePanel(view, sec, drafts, todayIso);
  if (!drafts.length) {
    sec.createDiv({ cls: "cw-hint", text: t("inboxEmpty") });
    restoreTriageSelection(view, sec, INBOX_LIVE_SEL);
    return;
  }
  const { ready, cooling, stale } = partitionInboxDrafts(drafts, todayIso);
  const isBtwDraft = (d) => BTW_REASON_RE.test(String(d.meta?.reason || "")) ? 1 : 0;
  ready.sort((a, b) => String(b.dateIso || "").localeCompare(String(a.dateIso || "")) || isBtwDraft(b) - isBtwDraft(a));
  for (const d of ready) renderInboxCard(view, sec, d, todayIso);
  restoreTriageSelection(view, sec, INBOX_LIVE_SEL);
  let coolDet = null, staleDet = null, ensureCooling = null, ensureStale = null;
  if (cooling.length) {
    coolDet = sec.createEl("details", { cls: "cw-triage-details" });
    coolDet.createEl("summary", { text: t("coolingH", { n: cooling.length }) });
    let rendered = false;
    ensureCooling = () => {
      if (rendered) return;
      rendered = true;
      for (const d of cooling) renderInboxCard(view, coolDet, d, todayIso, { coolBadge: d.meta.cool });
    };
    coolDet.addEventListener("toggle", () => {
      if (coolDet.open) ensureCooling();
    });
  }
  if (stale.length) {
    staleDet = sec.createEl("details", { cls: "cw-triage-details" });
    const sum = staleDet.createEl("summary");
    sum.createSpan({ text: t("staleH", { n: stale.length }) });
    const disAll = sum.createEl("button", { text: t("dismissAllStale"), cls: "cw-btn-quiet" });
    disAll.onclick = withBusy(disAll, async (evt) => {
      evt.preventDefault();
      evt.stopPropagation();
      const res = await dismissMany(p, stale, todayIso);
      if (!res.ok) return;
      playTriageFx(view, disAll, "dismiss");
      commitWithUndo(p, {
        field: "inboxActed",
        scope: "triage",
        delta: res.count || 0,
        msg: t("dismissedManyMsg", { n: res.count }),
        undo: res.undo,
        mapEvent: { type: "inboxChanged" },
        onUndo: () => view.render()
      });
      view.render();
    });
    let rendered = false;
    ensureStale = () => {
      if (rendered) return;
      rendered = true;
      for (const d of stale) renderInboxCard(view, staleDet, d, todayIso);
    };
    staleDet.addEventListener("toggle", () => {
      if (staleDet.open) ensureStale();
    });
  }
  if (view._focusDraftUid) {
    const want = view._focusDraftUid;
    view._focusDraftUid = null;
    if (coolDet && cooling.some((d) => itemUid(d) === want)) {
      ensureCooling();
      coolDet.open = true;
    } else if (staleDet && stale.some((d) => itemUid(d) === want)) {
      ensureStale();
      staleDet.open = true;
    }
    const hit = [...sec.querySelectorAll(".cw-triage-card")].find((el) => el.dataset.draftUid === want);
    if (hit) {
      const det = hit.closest("details");
      if (det) det.open = true;
      view.select(hit, true);
    }
  }
}
function renderTutorTab(view, sec, pool, todayIso) {
  const p = view.plugin, addBar = sec.createDiv({ cls: "cw-tutor-add" });
  const inp = addBar.createEl("input", { attr: { type: "text", placeholder: t("tutorAddPlaceholder") } });
  const addBtn = addBar.createEl("button", { text: t("tutorAddBtn"), cls: "mod-cta" });
  const submitAdd = async () => {
    const val = inp.value.trim();
    if (!val || addBtn.disabled) return;
    addBtn.disabled = true;
    inp.disabled = true;
    try {
      const res = await queueTutorItem(p, { text: val, todayIso: todayIso || p.tracker.businessDay(), reason: t("tutorManualAdd") });
      if (!res.ok) {
        if ((res.reason === "dupTarget" || res.reason === "harvestDupKey") && res.summary) {
          p._pendingTutorSummary = res.summary;
          new import_obsidian25.Notice(t(res.reason, { p: res.targetPath || "" }));
          view.render();
          return;
        }
        new import_obsidian25.Notice(t(res.reason, { p: res.targetPath || "" }));
        return;
      }
      p._pendingTutorSummary = res.summary;
      commitWithUndo(p, { field: "inboxActed", scope: "triage", msg: t("queuedTutorMsg"), undo: res.undo, onUndo: () => view.render() });
      view.render();
    } finally {
      if (addBtn.isConnected) {
        addBtn.disabled = false;
        inp.disabled = false;
      }
    }
  };
  addBtn.onclick = submitAdd;
  inp.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter" && !evt.isComposing) {
      evt.preventDefault();
      submitAdd();
    }
  });
  const items = pool.tutor || [];
  if (!items.length) {
    sec.createDiv({ cls: "cw-hint", text: t("tutorEmpty") });
    return;
  }
  if (!p.mobile) sec.createDiv({ cls: "cw-hint cw-inbox-keys cw-tutor-keys", text: t("tutorKeysHint") });
  const wantOpen = p._pendingTutorSummary;
  for (const it of items) {
    const row = sec.createDiv({ cls: "cw-card cw-tutor-row" });
    row.addEventListener("mousedown", () => view.select(row));
    row.createDiv({ cls: "cw-text", text: it.summary });
    const meta = row.createDiv({ cls: "cw-triage-meta" });
    meta.createSpan({ text: it.file.basename });
    if (it.meta?.reason) meta.createSpan({ cls: "cw-muted-tag", text: it.meta.reason });
    renderSrcLink(view, row, it);
    const actions = row.createDiv({ cls: "cw-actions" });
    const prompt = formatTutorPrompt(t("tutorPrompt"), {
      typeOrTutor: t("tutorLabel"),
      contextOrSrc: it.meta?.src || itemSrcRef(it),
      text: it.summary,
      reason: it.meta?.reason || t("tutorLabel")
    });
    const hasDeck = !!getTutorDelegator(p);
    const ready = hasTutorCredentials(p.settings);
    const eng = resolveTutorEngine(p.settings.tutorEngine, hasDeck);
    if (eng === "agent-deck" && !ready) {
      actions.createEl("button", { text: t("dispatchTutor"), cls: "mod-cta", attr: { "data-action": "chat" } }).onclick = () => dispatchToTutor(view, it, prompt);
    } else {
      actions.createEl("button", { text: t("tutorChat"), cls: "mod-cta", attr: { "data-action": "chat" } }).onclick = () => openTutorQueueChat(view, row, it);
      if (hasDeck) actions.createEl("button", { text: t("dispatchTutor") }).onclick = () => dispatchToTutor(view, it, prompt);
    }
    actions.createEl("button", { text: t("copyTutor") }).onclick = () => copyTutorPrompt(prompt);
    const bDone = actions.createEl("button", { text: t("tutorDone"), attr: { "data-action": "done" } });
    bDone.onclick = withBusy(bDone, async () => {
      const rect = bDone.getBoundingClientRect();
      const res = await toggleTutorDone(p, it);
      if (!res.ok) {
        new import_obsidian25.Notice(t(res.reason));
        return;
      }
      playTriageFx(view, rect, "promote");
      commitWithUndo(p, { field: "tutorActed", scope: "triage", msg: t("tutorDoneMsg"), undo: res.undo, onUndo: () => view.render() });
      exitTriageRow(view, row, ".cw-tutor-row");
    });
    if (wantOpen && it.summary === wantOpen) {
      p._pendingTutorSummary = "";
      view.select(row);
      openTutorQueueChat(view, row, it);
    }
  }
  restoreTriageSelection(view, sec, ".cw-tutor-row");
}
function renderWalkTabs(view, title, { mode, subj, hasLang, inboxOn, pool, todayBiz, beforeEl = null }) {
  if (!hasLang && !inboxOn) return;
  const p = view.plugin, tabs = title.createSpan({ cls: "cw-tabs cw-mode-tabs" });
  if (beforeEl?.parentElement === title) title.insertBefore(tabs, beforeEl);
  const readyCount = partitionInboxDrafts(pool.inbox || [], todayBiz).ready.length;
  const tutorCount = (pool.tutor || []).length;
  const pulse = mode === "inbox" && view.harvestState ? (() => {
    const cs = view.harvestState.candidates || [];
    return { day: todayBiz, count: cs.length, highCount: cs.filter((c) => c.isBtw || c.tier === "P0").length };
  })() : p._deltaPulse?.day === todayBiz ? p._deltaPulse : null;
  const fmtInboxBadge = (pl) => {
    const base = readyCount ? readyCount > INBOX_BADGE_CAP ? `${INBOX_BADGE_CAP}+` : String(readyCount) : "";
    return pl?.highCount > 0 ? base ? `${base}✦` : `✦${pl.highCount}` : base;
  };
  const mk = (label, active, m, badge, isPulse = false) => {
    const b = tabs.createEl("button", { text: label, cls: active ? "is-active" : "" });
    if (badge) b.createSpan({ cls: "cw-badge-cap" + (isPulse ? " is-pulse" : ""), text: badge });
    b.onclick = () => {
      view._wantSelectIdx = null;
      view._mapScope = null;
      p.local.walkMode = m;
      p.saveLocal();
      view.render();
    };
    return b;
  };
  mk(t("tabMain"), mode === "main" || !!subj, "main");
  if (hasLang) mk(t("tabLang"), mode === "lang", "lang");
  if (inboxOn) {
    const inbBtn = mk(t("tabInbox"), mode === "inbox", "inbox", fmtInboxBadge(pulse), !!(pulse?.highCount > 0));
    if (!pulse && mode !== "inbox" && !p._deltaPulsePromise) {
      peekDeltaPulse(p).then((pl) => {
        if (!inbBtn.isConnected || !pl?.highCount) return;
        inbBtn.querySelector(".cw-badge-cap")?.remove();
        inbBtn.createSpan({ cls: "cw-badge-cap is-pulse", text: fmtInboxBadge(pl) });
      });
    }
    mk(t("tabTutor"), mode === "tutor", "tutor", tutorCount ? String(tutorCount) : "");
  }
}
function showWalkCardMenu(view, evt, it, st, onUncard, cardEl, opts = {}) {
  evt.preventDefault();
  evt.stopPropagation();
  const p = view.plugin, menu = new import_obsidian25.Menu(), hasInbox = !!getInboxDir(p);
  if (typeof onUncard === "function") {
    menu.addItem((i) => i.setTitle(it.kind === "card" ? t("uncardCard") : t("uncardCloze")).setIcon("eraser").onClick(onUncard));
  }
  if (hasInbox && typeof opts.onRetireObsolete === "function") {
    menu.addItem((i) => i.setTitle(t("retireObsolete")).setIcon("archive").onClick(opts.onRetireObsolete));
  }
  if (st?.card?.cardId && p.scheduler.isLocal()) {
    menu.addItem((i) => i.setTitle(t("buryCard")).setIcon("clock").onClick(async () => {
      const res = await p.scheduler.buryCard(st.card.cardId);
      if (res?.undo) undoNotice(t("buriedOne"), res.undo, { scope: "walk" });
      st.done?.();
    }));
  }
  const redBundle = pickWalkRedTeamCards(p, it);
  if (hasInbox) {
    menu.addItem((i) => i.setTitle(t("markHelped")).setIcon("sparkles").onClick(() => {
      triggerMarkHelped(view, it, cardEl, cardEl, { badgeEl: opts.helpedBadge, onChanged: opts.onHelped });
    }));
    menu.addItem((i) => i.setTitle(t("mergeAddCard")).setIcon("layers").onClick(() => addToMergeBasket(view, it)));
    menu.addItem((i) => i.setTitle(t("queueTutor")).setIcon("list-plus").onClick(() => queueWalkCard(view, it, t("tutorManual"))));
  }
  if (st) {
    menu.addItem((i) => i.setTitle(t("tutorProbeMenu")).setIcon("crosshair").onClick(() => openCardTutor(view, cardEl, st, null, { probeBreak: true })));
  }
  if (redBundle.length >= 2) {
    menu.addItem((i) => i.setTitle(t("redTeamMenu")).setIcon("shield-alert").onClick(() => openRedTeamAudit(view, cardEl, redBundle, { initialMode: "redteam" })));
    menu.addItem((i) => i.setTitle(t("transferMenu")).setIcon("shuffle").onClick(() => openRedTeamAudit(view, cardEl, redBundle, { initialMode: "transfer" })));
  }
  menu.addItem((i) => i.setTitle(t("copyTutor")).setIcon("message-circle").onClick(async () => {
    if (await copyTutorPrompt(buildCardTutorPrompt(it, t("tutorManual")))) tryResolveLeech(view, cardEl, st);
  }));
  if (getTutorDelegator(p)) {
    menu.addItem((i) => i.setTitle(t("dispatchTutor")).setIcon("send").onClick(async () => {
      if (await dispatchToTutor(view, it, buildCardTutorPrompt(it, t("tutorManual")))) tryResolveLeech(view, cardEl, st);
    }));
  }
  menu.addItem((i) => i.setTitle(t("openSrc")).setIcon("file-text").onClick(() => openAt(view.app, it.file, it.line)));
  menu.showAtMouseEvent(evt);
}

// src/ui/walk-session.js
var import_obsidian26 = require("obsidian");
function scopeLabelForPreset(preset) {
  if (preset === "today") return t("auditScopeToday");
  if (preset === "week") return t("auditScopeWeek");
  return t("auditScope7d");
}
function clearTransientViewTargets(vw) {
  vw._mapScope = null;
  vw._scopePassed = null;
  vw._pinItem = null;
  vw._openScenarioUid = null;
  vw._openProbeUid = null;
  vw._redTeamUid = null;
  vw._redTeamItems = null;
  vw._redTeamMode = null;
}
async function openWalkSession(plugin, intent = {}) {
  const {
    preset = "",
    item = null,
    scope = null,
    inboxDraft = null,
    openScenario = false,
    openProbe = false,
    mergeCards = null,
    mergeRetireTag = "merged",
    redTeamItems = null,
    redTeamMode = "redteam"
  } = intent || {};
  const ws = plugin.app.workspace;
  const todayBiz = plugin.tracker.businessDay();
  const resolvedScope = preset === "today" || preset === "week" || preset === "7d" ? createCreatedReviewScope(preset, todayBiz, scopeLabelForPreset(preset)) : scope ? normalizeWalkScope(scope) : null;
  if (inboxDraft || mergeCards?.length) {
    plugin.local.walkMode = "inbox";
    plugin.saveLocal();
  } else if (item) {
    const wantLang = !!item.lang;
    if (wantLang && plugin.poolService.langOn()) plugin.local.walkMode = "lang";
    else if (plugin.local.walkMode === "inbox" || plugin.local.walkMode === "tutor" || plugin.local.walkMode === "lang" !== wantLang) {
      plugin.local.walkMode = "main";
    }
    plugin.saveLocal();
  } else if (resolvedScope?.bypassFilters && plugin.local.walkMode !== "main") {
    plugin.local.walkMode = "main";
    plugin.saveLocal();
  } else if (resolvedScope && (plugin.local.walkMode === "inbox" || plugin.local.walkMode === "tutor")) {
    plugin.local.walkMode = "main";
    plugin.saveLocal();
  }
  plugin.pruneDuplicateViews?.();
  let leaf = plugin.pickViewLeaf?.(ws.getLeavesOfType(VIEW)) || ws.getLeavesOfType(VIEW)[0];
  if (!leaf) {
    leaf = plugin.mobile ? ws.getLeaf("tab") : ws.getRightLeaf(false);
    plugin._skipNextViewOpenRender = true;
    try {
      await leaf.setViewState({ type: VIEW, active: true });
    } finally {
      plugin._skipNextViewOpenRender = false;
    }
  } else await leaf.loadIfDeferred?.();
  const vw = leaf.view;
  if (vw?.getViewType?.() === VIEW) {
    clearTransientViewTargets(vw);
    if (mergeCards?.length) {
      vw._mergeCards = mergeCards.slice(0, MERGE_BASKET_MAX);
      vw._mergeMode = true;
      vw._mergeRetireTag = mergeRetireTag || "merged";
      vw._mergeRetireDefault = mergeRetireTag === "crystallized";
      vw._mergePreview = "";
    } else if (inboxDraft) {
      vw._focusDraftUid = itemUid(inboxDraft);
    } else {
      vw._mapScope = resolvedScope;
      vw._scopePassed = resolvedScope?.mode === "audit_all" ? /* @__PURE__ */ new Set() : null;
      vw._pinItem = item || null;
      vw._openScenarioUid = openScenario && item ? itemUid(item) : null;
      vw._openProbeUid = openProbe && item ? itemUid(item) : null;
      vw._redTeamUid = redTeamItems?.length >= 2 && item ? itemUid(item) : null;
      vw._redTeamItems = redTeamItems?.length >= 2 ? redTeamItems : null;
      vw._redTeamMode = redTeamItems?.length >= 2 ? redTeamMode : null;
    }
    const done = plugin.tracker.goalDone(), wantTarget = vw.target > 0 ? vw.target : plugin.tracker.goalTarget();
    if (!inboxDraft && !mergeCards?.length && !resolvedScope?.bypassGoal && done >= wantTarget) {
      vw.target = done + Math.max(1, resolvedScope ? Math.min(10, resolvedScope.keys?.size || 1) : 1);
      vw.targetDay = todayBiz;
    }
    vw.wrappedUp = false;
    await vw.render();
  }
  ws.revealLeaf(leaf);
  ws.setActiveLeaf(leaf, { focus: true });
}
function renderQuickReviewBar(view, container, { pool, todayBiz } = {}) {
  const p = view.plugin;
  const todayRange = createdWindowRange("today", todayBiz);
  const weekRange = createdWindowRange("week", todayBiz);
  let todayCount = 0, weekCount = 0;
  for (const it of allCards(pool)) {
    const born = p.scheduler.bornDayOf ? p.scheduler.bornDayOf(it) : "";
    if (matchCreatedWindow(born, todayRange)) todayCount++;
    if (matchCreatedWindow(born, weekRange)) weekCount++;
  }
  const bar = container.createDiv({ cls: "cw-quick-review" });
  const activePreset = view._mapScope?.kind === "created" ? view._mapScope.preset : "";
  const addBtn = (preset, labelKey, tipKey, count) => {
    const active = activePreset === preset;
    const b = bar.createEl("button", {
      cls: "cw-quick-btn" + (active ? " is-active" : ""),
      attr: { "aria-label": t(tipKey), "aria-pressed": String(active) }
    });
    b.createSpan({ text: t(labelKey) });
    b.createSpan({ cls: "cw-quick-n", text: String(count) });
    b.onclick = () => {
      if (active) view.clearScope?.();
      else openWalkSession(p, { preset });
    };
  };
  addBtn("today", "quickToday", "quickTodayTip", todayCount);
  addBtn("week", "quickWeek", "quickWeekTip", weekCount);
  return bar;
}
function renderScopeBanner(view, container, { plan = null, pool = null, todayBiz = "" } = {}) {
  const scope = view._mapScope;
  if (!scope) return null;
  const p = view.plugin;
  const wrap = container.createDiv({ cls: "cw-map-scope-bar" });
  let text;
  if (scope.mode === "audit_all" && plan) {
    text = plan.reviewableCount > 0 && plan.inspectOnlyCount > 0 ? t("auditBannerSplit", { label: scope.label, n: plan.totalCount, rev: plan.reviewableCount, chk: plan.inspectOnlyCount }) : t("auditBanner", { label: scope.label, n: plan.totalCount });
  } else {
    text = t("mapScopeBanner", { label: scope.label || t("mapTitle"), n: plan?.totalCount ?? scope.keys?.size ?? 0 });
  }
  wrap.createSpan({ text });
  const clear = wrap.createEl("button", {
    cls: "cw-btn-quiet",
    text: t(scope.mode === "audit_all" ? "auditExit" : "mapScopeClear")
  });
  clear.onclick = () => {
    if (view.clearScope) view.clearScope();
    else {
      view._mapScope = null;
      view._scopePassed = null;
      view.render();
    }
  };
  if (scope.kind === "created" && scope.range && getInboxDir(p) && pool?.inbox?.length) {
    const draftCount = partitionInboxDrafts(pool.inbox, todayBiz).ready.filter((d) => matchCreatedWindow(d.dateIso, scope.range)).length;
    if (draftCount > 0) {
      const hint = container.createEl("button", {
        cls: "cw-scope-draft-hint cw-btn-quiet",
        text: t("auditDraftHint", { n: draftCount })
      });
      hint.onclick = () => {
        view._mapScope = null;
        view._scopePassed = null;
        p.local.walkMode = "inbox";
        p.saveLocal();
        view.render();
      };
    }
  }
  return wrap;
}
function renderAuditEmptyState(view, container, scope, { completed = false, passedCount = 0 } = {}) {
  const p = view.plugin;
  const box = container.createDiv({ cls: "cw-card cw-empty-state cw-audit-empty" });
  if (completed || passedCount > 0) {
    box.createDiv({ cls: "cw-text", text: t("auditDoneTitle", { label: scope?.label || "" }) });
    box.createDiv({ cls: "cw-hint", text: t("auditDoneHint", { n: passedCount }) });
    const acts = box.createDiv({ cls: "cw-actions" });
    const replay = acts.createEl("button", { text: t("auditReplay"), cls: "mod-cta" });
    replay.onclick = () => {
      view._scopePassed = /* @__PURE__ */ new Set();
      view.render();
    };
    acts.createEl("button", { text: t("auditExit") }).onclick = () => view.clearScope?.();
    return box;
  }
  const msgKey = scope?.preset === "today" ? "auditEmptyToday" : scope?.preset === "week" ? "auditEmptyWeek" : scope?.preset === "7d" ? "auditEmpty7d" : "auditEmptyFiltered";
  box.createDiv({ cls: "cw-text", text: t(msgKey) });
  if (scope?.preset === "today" || scope?.preset === "week") {
    const acts = box.createDiv({ cls: "cw-actions" });
    if (scope.preset === "today") {
      acts.createEl("button", { text: t("auditTryWeek"), cls: "mod-cta" }).onclick = () => openWalkSession(p, { preset: "week" });
    } else {
      acts.createEl("button", { text: t("auditTry7d"), cls: "mod-cta" }).onclick = () => openWalkSession(p, { preset: "7d" });
    }
  }
  return box;
}
function renderAuditPassActions(view, row, statusEl, st, cardEl) {
  const p = view.plugin;
  const auditRow = row.createDiv({ cls: "cw-audit-row" });
  const passBtn = auditRow.createEl("button", { cls: "cw-audit-pass mod-cta" });
  passBtn.createSpan({ text: t("auditPassBtn") });
  if (!p.mobile) passBtn.createEl("kbd", { cls: "cw-kbd", text: "␣" });
  passBtn.onclick = (evt) => {
    evt.stopPropagation();
    st.audited = true;
    const uid = itemUid(st.it);
    if (uid) (view._scopePassed || (view._scopePassed = /* @__PURE__ */ new Set())).add(uid);
    row.empty();
    if (statusEl) {
      statusEl.removeClass("is-off");
      statusEl.addClass("is-done");
      statusEl.setText(t("auditPassedStatus"));
    }
    st.done?.();
  };
  if (p.scheduler.isLocal() && st.card && st.card.queue >= 1) {
    const nudgeBtn = auditRow.createEl("button", { cls: "cw-audit-nudge", text: t("nudgeDueBtn") });
    nudgeBtn.onclick = async (evt) => {
      evt.stopPropagation();
      nudgeBtn.disabled = true;
      try {
        const res = await p.scheduler.nudgeNoteDue(st.it);
        if (!res?.ok) {
          new import_obsidian26.Notice(t("nudgeAlreadyDue"));
          return;
        }
        commitWithUndo(p, {
          msg: t("nudgedDueMsg"),
          undo: res.undo,
          onUndo: () => cardEl.cwState?.refill?.()
        });
        await cardEl.cwState?.refill?.();
      } finally {
        if (nudgeBtn.isConnected) nudgeBtn.disabled = false;
      }
    };
  }
  return auditRow;
}
function applyWalkSessionScope(view, container, { order, pool, notes, todayBiz }) {
  const p = view.plugin;
  let plan = null;
  if (view._mapScope || view._pinItem) {
    plan = buildWalkPlan({
      order,
      allItems: allCards(pool),
      scope: view._mapScope,
      pinItem: view._pinItem,
      openSet: notes?.open || null,
      dueSet: notes?.due || null,
      noteKeyOf: (it) => p.scheduler.noteKey(it),
      bornDayOf: (it) => p.scheduler.bornDayOf?.(it) || "",
      excludeUids: view.isAuditScope?.() ? view._scopePassed : null
    });
    order.splice(0, order.length, ...plan.items);
    view._pinItem = null;
  }
  if (view._mapScope) renderScopeBanner(view, container, { plan, pool, todayBiz });
  if (!order.length && (view.isAuditScope?.() || view._mapScope?.mode === "audit_all")) {
    const passed = view._scopePassed?.size || 0;
    renderAuditEmptyState(view, container, view._mapScope, { completed: passed > 0, passedCount: passed });
    return { handledEmpty: true, plan };
  }
  return { handledEmpty: false, plan };
}

// src/ui/view-header.js
var import_obsidian27 = require("obsidian");
function syncThemeButton(view) {
  const btn = view?.themeBtn;
  if (!btn) return;
  const isCyber = normalizeTheme(view.plugin?.settings?.uiTheme) === "cyber";
  btn.toggleClass("is-active", isCyber);
  btn.setAttr("aria-pressed", String(isCyber));
  btn.setAttr("aria-label", t("themeTip", { name: t(isCyber ? "themeCyber" : "themeDefault") }));
}
function syncSoundButton(view) {
  const btn = view?.soundBtn;
  if (!btn) return;
  const on = isSoundEnabled(view.plugin?.settings);
  const vol = normalizeVolume(view.plugin?.settings?.fxVolume);
  (0, import_obsidian27.setIcon)(btn, on ? "volume-2" : "volume-x");
  btn.toggleClass("is-muted", !on);
  btn.setAttr("aria-pressed", String(!on));
  btn.setAttr("aria-label", on ? t("soundTipOn", { v: vol }) : t("soundTipOff"));
}
function syncPauseButton(view) {
  const on = !!view.plugin.tracker.paused;
  view.contentEl.toggleClass("is-paused", on);
  if (!view.pauseBtn) return;
  view.pauseBtn.setText(on ? "▶︎" : "‖");
  view.pauseBtn.setAttr("aria-label", t(on ? "resumeTip" : "pauseTip"));
}
function toggleWalkGuide(view, force = !view.guideOpen) {
  view.guideOpen = Boolean(force);
  const host = view.guideHost;
  if (host) {
    host.hidden = !view.guideOpen;
    if (view.guideOpen) renderWalkGuide(view, host, () => toggleWalkGuide(view, false));
    else host.empty();
  }
  if (view.guideBtn) {
    view.guideBtn.setAttr("aria-pressed", String(view.guideOpen));
    view.guideBtn.toggleClass("is-active", view.guideOpen);
  }
}
function renderViewHeader(view, topEl, today) {
  const p = view.plugin;
  const head = topEl.createDiv({ cls: "cw-head" });
  head.createEl("b", { text: t("head", { date: today }) });
  const btns = head.createSpan({ cls: "cw-head-btns" });
  view.backEls = [];
  const map = btns.createEl("button", { cls: "cw-open-map", attr: { "aria-label": t("mapOpen") } });
  (0, import_obsidian27.setIcon)(map, "map");
  map.onclick = () => p.openMap();
  view.backBtn = btns.createEl("button", { text: "↶", attr: { "aria-label": t("backTip") } });
  view.backBtn.onclick = () => view.activeMode === "inbox" || view.activeMode === "tutor" ? triggerLastUndo("triage") : view.back();
  syncUndoButtons(view);
  view.focusBtn = btns.createEl("button", { text: "◎", cls: "cw-focus-btn", attr: { "aria-label": t("focusTip") } });
  view.focusBtn.onclick = () => {
    if (view.focusBtn.disabled) return;
    if (view.focus.focused) view.focus.exit();
    else view.focus.enter();
  };
  btns.createEl("button", { text: "↻", attr: { "aria-label": t("againTip") } }).onclick = () => {
    if (view.activeMode === "inbox" || view.activeMode === "tutor") p.notify?.("pool");
    else view.shift++;
    view.wrappedUp = false;
    view.render();
  };
  view.soundBtn = btns.createEl("button", { cls: "cw-sound-btn" });
  view.soundBtn.onclick = () => p.toggleSound?.({ notice: false });
  view.soundBtn.addEventListener("contextmenu", (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    openSoundMenu(p, evt);
  });
  syncSoundButton(view);
  view.themeBtn = btns.createEl("button", { cls: "cw-theme-btn" });
  (0, import_obsidian27.setIcon)(view.themeBtn, "palette");
  view.themeBtn.onclick = () => p.toggleUiTheme?.({ notice: false });
  syncThemeButton(view);
  view.playBtn = p.settings.gamifyEnabled ? btns.createEl("button", { text: "✦", cls: "cw-play-btn" }) : null;
  if (view.playBtn) view.playBtn.onclick = () => p.setPlayMode(!p.isPlayMode());
  view.pauseBtn = p.settings.reviewLog ? btns.createEl("button", { cls: "cw-pause-btn" }) : null;
  if (view.pauseBtn) view.pauseBtn.onclick = () => p.tracker.setPaused(!p.tracker.paused);
  syncPauseButton(view);
  view.guideBtn = btns.createEl("button", {
    cls: "cw-guide-btn" + (view.guideOpen ? " is-active" : ""),
    attr: { "aria-label": t("walkGuideTip"), "aria-pressed": String(!!view.guideOpen) }
  });
  (0, import_obsidian27.setIcon)(view.guideBtn, "help-circle");
  view.guideBtn.onclick = () => toggleWalkGuide(view);
  view.guideHost = topEl.createDiv({ cls: "cw-walk-guide-host" });
  view.guideHost.hidden = !view.guideOpen;
  if (view.guideOpen) renderWalkGuide(view, view.guideHost, () => toggleWalkGuide(view, false));
}

// src/ui/walk-card.js
var import_obsidian28 = require("obsidian");

// src/ui/interlude.js
var IMG_EXTS = /* @__PURE__ */ new Set(["png", "jpg", "jpeg", "webp", "gif", "avif", "bmp"]);
var cacheMap = /* @__PURE__ */ new WeakMap();
async function loadInterludes(plugin) {
  const s = plugin.settings, vault = plugin.app?.vault;
  const target = trimSlashes(s.interludeFolder || "");
  if (!target || !vault) return [];
  const cacheKey = `${target}|${s.excludeFolders || ""}|${s.privateLinks || ""}`;
  const cache = cacheMap.get(vault);
  if (cache && cache.key === cacheKey && Date.now() - cache.at < POOL_TTL_MS) return cache.items;
  const ex = plugin.poolService.excludeList();
  const isEx = (fp) => ex.some((x) => fp === x || fp.startsWith(withTrailingSlash(x)));
  const privRe = plugin.poolService.privateRe();
  const mc = plugin.app.metadataCache;
  const items = [];
  const candidates = [];
  const targetNode = vault.getAbstractFileByPath ? vault.getAbstractFileByPath(target) || vault.getAbstractFileByPath(`${target}.md`) : null;
  if (targetNode) {
    const walkNode = (node) => {
      if (!node) return;
      if (Array.isArray(node.children)) {
        for (const ch of node.children) walkNode(ch);
      } else {
        candidates.push(node);
      }
    };
    walkNode(targetNode);
  } else if (!vault.getAbstractFileByPath) {
    for (const f of vault.getFiles()) {
      const fp = f.path;
      if (fp === target || fp === `${target}.md` || fp.startsWith(`${target}/`)) candidates.push(f);
    }
  }
  for (const f of candidates) {
    const fp = f.path;
    if (isEx(fp) || f.basename.startsWith("_")) continue;
    const ext = String(f.extension || "").toLowerCase();
    if (IMG_EXTS.has(ext)) {
      items.push({ kind: "img", key: fp, file: f, line: 0 });
    } else if (ext === "md") {
      if (mc.getFileCache(f)?.frontmatter?.private === true) continue;
      const raw = await vault.cachedRead(f);
      for (const q of parseInterludeQuotes(raw, privRe)) {
        items.push({ kind: "quote", key: `${fp}:${q.line}`, file: f, line: q.line, text: q.text });
      }
    }
  }
  cacheMap.set(vault, { key: cacheKey, at: Date.now(), items });
  return items;
}
function clearInterlude(view) {
  for (const el of view.contentEl.querySelectorAll(".cw-interlude")) collapseCard(el);
}
async function maybeShowInterlude(view) {
  const p = view.plugin;
  if (!p.isPlayMode() || !String(p.settings.interludeFolder || "").trim()) return;
  view.interludeCount = (view.interludeCount || 0) + 1;
  const every = Math.max(1, parseInt(p.settings.interludeEvery, 10) || 10);
  if (view.interludeCount % every !== 0) return;
  const items = await loadInterludes(p);
  if (!items.length || !view.walkBox?.isConnected) return;
  const pool = items.length > 1 ? items.filter((x) => x.key !== view.lastInterludeKey) : items;
  const pick = pool[Math.floor(Math.random() * pool.length)] || items[0];
  view.lastInterludeKey = pick.key;
  view.contentEl.querySelectorAll(".cw-interlude").forEach((el) => el.remove());
  const card = view.walkBox.createDiv({ cls: "cw-card cw-interlude" });
  const anchor = [...view.walkBox.children].find((x) => x !== card && (x.hasClass("cw-walk") || x.hasClass("cw-finish")));
  if (anchor) view.walkBox.insertBefore(card, anchor);
  const meta = card.createDiv({ cls: "cw-meta" });
  meta.createSpan({ text: `${t("interludeTag")} · ` });
  const src = meta.createEl("button", { cls: "cw-interlude-src", text: pick.file.basename });
  src.onclick = (evt) => {
    evt.stopPropagation();
    openAt(view.app, pick.file, pick.line, evt);
  };
  if (pick.kind === "img") {
    card.createEl("img", {
      cls: "cw-interlude-img",
      attr: { src: view.app.vault.getResourcePath(pick.file), alt: pick.file.basename, loading: "lazy" }
    });
  } else {
    card.createDiv({ cls: "cw-interlude-quote", text: pick.text });
  }
  const acts = card.createDiv({ cls: "cw-actions" });
  acts.createEl("button", { text: t("interludeNext"), cls: "cw-btn-quiet" }).onclick = (evt) => {
    evt.stopPropagation();
    collapseCard(card);
  };
}

// src/ui/swipe.js
var IGNORE_SEL = "button, a, img, input, textarea, select, .cw-crumb, .cw-tutor-drawer, .cw-draft-ed, .cw-leech";
function attachFocusSwipe(view, cardEl, st) {
  let tr = null, badge = null;
  const clearBadge = () => {
    if (badge) {
      badge.remove();
      badge = null;
    }
  };
  const snapBack = () => {
    clearBadge();
    cardEl.removeClass("is-swiping");
    cardEl.setCssStyles({
      transition: reducedMotion() ? "none" : "transform .18s cubic-bezier(.2,.8,.2,1)",
      transform: "",
      opacity: ""
    });
    setTimeout(() => {
      if (cardEl.isConnected && !st._swipeExit) cardEl.setCssStyles({ transition: "" });
    }, 190);
  };
  const easeFor = (cur) => cur.axis === "x" ? cur.dx < 0 ? 1 : 3 : cur.dy < 0 ? 4 : 2;
  const updateBadge = (ease, ready, simple) => {
    if (!badge) badge = cardEl.createDiv({ cls: "cw-swipe-badge" });
    badge.className = `cw-swipe-badge is-${ease}` + (ready ? " is-ready" : "");
    badge.setText(simple ? t(ease === 1 ? "simpleAgain" : "simpleGood") : t("ease" + ease));
  };
  cardEl.addEventListener("pointerdown", (evt) => {
    const p = view.plugin;
    if (!cardEl.hasClass("is-focus") || st.answered || !isSwipeEnabled(p.settings.swipeGesture, p.mobile)) return;
    if (evt.pointerType === "mouse" && evt.button !== 0 || evt.shiftKey) return;
    if (typeof evt.target?.closest === "function" && evt.target.closest(IGNORE_SEL)) return;
    tr = { id: evt.pointerId, x0: evt.clientX, y0: evt.clientY, dx: 0, dy: 0, axis: "", moved: false, locked: false, ready: false, type: evt.pointerType };
  });
  cardEl.addEventListener("pointermove", (evt) => {
    if (!tr || evt.pointerId !== tr.id || st.answered || !cardEl.hasClass("is-focus")) return;
    const p = view.plugin, dx = evt.clientX - tr.x0, dy = evt.clientY - tr.y0;
    if (!tr.moved) {
      if (Math.hypot(dx, dy) < 8) return;
      tr.moved = true;
      if (!st.revealed || !st.reviewable) {
        tr = null;
        return;
      }
      const mdEl = cardEl.querySelector(".cw-md");
      const canScrollY = !!(mdEl && mdEl.scrollHeight > mdEl.clientHeight + 4);
      const allowY = !canScrollY && !p.settings.simpleRating;
      const axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      if (axis === "y" && !allowY) {
        tr = null;
        return;
      }
      if (tr.type === "mouse" && (cardEl.ownerDocument?.defaultView || window).getSelection?.()?.isCollapsed === false) {
        tr = null;
        return;
      }
      tr.axis = axis;
      tr.locked = true;
      tr.width = cardEl.offsetWidth || 260;
      cardEl.addClass("is-swiping");
      cardEl.setCssStyles({ transition: "none" });
      try {
        cardEl.setPointerCapture?.(tr.id);
      } catch {
      }
    }
    if (!tr.locked) return;
    tr.dx = dx;
    tr.dy = dy;
    const ease = easeFor(tr);
    const offset = tr.axis === "x" ? Math.abs(dx) : Math.abs(dy);
    const thresh = tr.axis === "x" ? Math.min(96, Math.max(58, (tr.width || 260) * 0.28)) : 64;
    const ready = offset >= thresh;
    if (ready && !tr.ready) window.navigator?.vibrate?.(10);
    tr.ready = ready;
    const rot = tr.axis === "x" ? Math.max(-8, Math.min(8, dx / 24)) : 0;
    const ty = tr.axis === "y" ? dy : dy * 0.18;
    cardEl.setCssStyles({ transform: `translate(${Math.round(dx)}px, ${Math.round(ty)}px) rotate(${rot.toFixed(2)}deg)` });
    if (offset >= 24) updateBadge(ease, ready, !!p.settings.simpleRating);
    else clearBadge();
  });
  cardEl.addEventListener("pointerup", (evt) => {
    if (!tr || evt.pointerId !== tr.id) return;
    const cur = tr;
    tr = null;
    if (!cur.moved) return;
    if (!cur.locked) return;
    try {
      if (cardEl.hasPointerCapture?.(cur.id)) cardEl.releasePointerCapture(cur.id);
    } catch {
    }
    if (cur.ready) {
      const btn = cardEl.querySelector(`.cw-ease.is-${easeFor(cur)}`);
      if (btn && !btn.disabled) {
        clearBadge();
        cardEl.removeClass("is-swiping");
        st._swipeExit = true;
        cardEl.addClass("is-swipe-fly");
        if (!reducedMotion()) {
          const tx = cur.axis === "x" ? cur.dx < 0 ? -260 : 260 : 0;
          const ty = cur.axis === "y" ? cur.dy < 0 ? -220 : 220 : 0;
          cardEl.setCssStyles({ transition: "transform .12s ease-out, opacity .12s ease-out", transform: `translate(${tx}px, ${ty}px)`, opacity: "0" });
        }
        btn.click();
        return;
      }
    }
    snapBack();
  });
  cardEl.addEventListener("pointercancel", (evt) => {
    if (!tr || evt.pointerId !== tr.id) return;
    const locked = tr.locked;
    tr = null;
    if (locked) snapBack();
  });
}

// src/ui/walk-card.js
function createCardState(it, prev, full, hidden, done, startRevealed = false) {
  return { revealed: !!prev || !!startRevealed || hidden === full, answered: !!prev, inspected: false, level: null, card: null, reviewable: false, reverse: false, it, goal: !!it.again, done };
}
function renderWalkCard(view, parent, it, depth, opts = {}) {
  const prev = depth ? it : null;
  if (prev) it = prev.it;
  const p = view.plugin, c = parent.createDiv({ cls: `cw-card cw-walk is-${it.kind}` + (prev ? " is-prev" : "") });
  const jd = p.poolService.journalDate(it.file), where = jd ? jd.format("YYYY-MM-DD") : it.file.basename;
  const subj = !it.lang && p.subjects.list().length ? ` · ${p.subjects.of(it)}` : "";
  const metaEl = c.createDiv({ cls: "cw-meta" });
  metaEl.createSpan({ text: `${it.kind === "card" ? t("kCard") : t("kCloze")} · ` });
  const metaSrc = metaEl.createEl("button", {
    cls: "cw-meta-src",
    text: where,
    attr: { "aria-label": `${t("openSrc")} · ${it.file.path}`, title: it.file.path }
  });
  metaSrc.onclick = (evt) => {
    evt.stopPropagation();
    openAt(view.app, it.file, it.line, evt);
  };
  const tailText = `${subj}` + (it.again ? t("again") : "") + (prev ? t("prevTag", { n: depth }) : "");
  if (tailText) metaEl.createSpan({ text: tailText });
  if (it.type) metaEl.createSpan({ cls: "cw-type-badge", text: it.type });
  const helpedBadge = metaEl.createSpan({ cls: "cw-helped-badge" });
  helpedBadge.setCssStyles({ display: "none" });
  let helpedCnt = 0;
  const paintStarBtns = () => {
    for (const sb of c.querySelectorAll(".cw-star-btn")) {
      sb.setText(helpedCnt > 0 ? `★ ${helpedCnt}` : "★");
      sb.toggleClass("is-lit", helpedCnt > 0);
    }
  };
  const refreshHelped = () => readHelpedCount(p, it).then((cnt) => {
    helpedCnt = cnt;
    if (!helpedBadge.isConnected) return;
    helpedBadge.setCssStyles({ display: cnt > 0 ? "" : "none" });
    if (cnt > 0) {
      helpedBadge.setText(`★ ${cnt}`);
      helpedBadge.setAttr("aria-label", t("helpedBadgeTip", { n: cnt }));
    }
    paintStarBtns();
  });
  refreshHelped();
  const bc = it.ctx?.length ? c.createDiv({ cls: "cw-crumbs" }) : null, body = c.createDiv({ cls: "cw-text cw-md markdown-rendered" });
  bindInternalLinks(view.app, body, it.file.path);
  let md = cardMd(it.text), lines = splitLines(md), full = clozeReveal(md);
  const hiddenOf = (target, rev) => {
    if (it.kind === "card") {
      if (rev && lines.length > 1) return cardMd(lines.slice(1).join("\n")) + "\n\n…";
      return lines[0] + (lines.length > 1 ? "\n\n…" : "");
    }
    return clozeMask(md, target);
  };
  const st = createCardState(it, prev, full, hiddenOf(null, false), (doneOpts) => view.dismissWalk(c, doneOpts), !!opts?.startRevealed);
  c.toggleClass("is-revealed", st.revealed);
  const makeTutorBtn = (target) => {
    const eng = resolveTutorEngine(p.settings.tutorEngine, !!getTutorDelegator(p));
    const tb = target.createEl("button", {
      text: t("tutorBtn"),
      cls: "cw-tutor-btn",
      attr: { "aria-label": t(eng === "agent-deck" ? "tutorBtnDeckTip" : "tutorBtnChatTip") }
    });
    tb.onclick = (evt) => {
      evt.stopPropagation();
      openCardTutor(view, c, st, tb);
    };
  };
  const makeStarBtn = (target) => {
    if (!getInboxDir(p)) return;
    const sb = target.createEl("button", {
      text: helpedCnt > 0 ? `★ ${helpedCnt}` : "★",
      cls: "cw-star-btn cw-btn-quiet" + (helpedCnt > 0 ? " is-lit" : ""),
      attr: { "aria-label": t("starShortTip") }
    });
    sb.onclick = async (evt) => {
      evt.stopPropagation();
      if (sb.disabled) return;
      sb.disabled = true;
      try {
        await triggerMarkHelped(view, it, c, sb, { badgeEl: helpedBadge, onChanged: refreshHelped });
      } finally {
        if (sb.isConnected) sb.disabled = false;
      }
    };
  };
  const makeEditBtn = (target) => {
    const eb = target.createEl("button", { text: "✎", cls: "cw-edit-btn cw-btn-quiet", attr: { "aria-label": t("editCardTip") } });
    eb.onclick = (evt) => {
      evt.stopPropagation();
      toggleWalkCardEdit(view, c, st);
    };
  };
  const makeMoreBtn = (target, onUncard, extraOpts = {}) => {
    const mb = target.createEl("button", { text: "⋯", cls: "cw-more-btn cw-btn-quiet", attr: { "aria-label": t("moreActionsTip") } });
    mb.onclick = (evt) => {
      evt.stopPropagation();
      showWalkCardMenu(view, evt, it, st, onUncard, c, extraOpts);
    };
  };
  const lateOf = () => view.lastLate?.get(p.scheduler.noteKey(it)) || 0;
  const leechLimit = () => Math.max(0, Number(p.settings.leechThreshold) || 0);
  const refreshFrames = () => applyCardFrames(c, st, lateOf(), p.isPlayMode(), leechLimit(), p.isPlayMode() ? p.scheduler.ghostOf(st.card) : null);
  let paintOwner = null, disposed = false, hasPainted = false;
  const disposePaintOwner = () => {
    if (!paintOwner) return;
    (view.renderOwner || view).removeChild?.(paintOwner);
    paintOwner = null;
  };
  const paint = async () => {
    if (disposed) return;
    const seq = st.paintSeq = (st.paintSeq || 0) + 1, m = st.revealed ? full : hiddenOf(st.target ?? null, st.reverse), x = st.level != null && it.ctx[st.level];
    let out = m;
    if (x) {
      const L = splitLines(await view.app.vault.cachedRead(it.file)), items = view.app.metadataCache.getFileCache(it.file)?.listItems || [], end = listEnds(items).get(x.line);
      if (disposed || seq !== st.paintSeq || !body.isConnected) return;
      if (end == null || L.slice(it.line, it.end + 1).join("\n") !== it.text) {
        new import_obsidian28.Notice(t("ctxStale"));
        st.level = null;
        crumbs();
      } else out = ctxMd(L, x.line, end, it, !st.revealed && it.kind === "card" ? lines[0] + (lines.length > 1 ? "\n	- …" : "") : m);
    }
    if (disposed || seq !== st.paintSeq || !body.isConnected) return;
    hasPainted = true;
    disposePaintOwner();
    paintOwner = (view.renderOwner || view).addChild?.(new import_obsidian28.Component()) || view;
    body.empty();
    await import_obsidian28.MarkdownRenderer.render(view.app, out, body, it.file.path, paintOwner);
    if (disposed || seq !== st.paintSeq || out === m) return;
    const tw = (body.ownerDocument || document).createTreeWalker(body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode()) && !n.data.includes(SELF_MARK)) ;
    const li = n && (n.data = n.data.replace(SELF_MARK, ""), n.parentElement.closest("li"));
    if (!li) return;
    li.addClass("cw-ctx-self");
    body.scrollTop += li.getBoundingClientRect().top - body.getBoundingClientRect().top - 24;
  };
  const crumbs = () => {
    if (!bc) return;
    bc.empty();
    it.ctx.slice(0, st.level ?? it.ctx.length).forEach((x, i) => {
      if (i) bc.createSpan({ cls: "cw-crumb-sep", text: " › " });
      const tx = plain(x.text), a = bc.createSpan({ cls: "cw-crumb", text: tx.length > 40 ? tx.slice(0, 39) + "…" : tx, attr: { "aria-label": (tx.length > 40 ? tx + "\n" : "") + t("crumbTip") } });
      a.onclick = (evt) => {
        evt.stopPropagation();
        if (import_obsidian28.Keymap.isModEvent(evt)) openAt(view.app, it.file, x.line, evt);
        else {
          st.level = i;
          p.recordDayPlay((dp) => recordDayCount(dp, "ctxExpanded", 1));
          crumbs();
          paint();
        }
      };
    });
    if (st.level == null) return;
    bc.createSpan({ cls: "cw-crumb cw-crumb-fold", text: t("fold") }).onclick = (evt) => {
      evt.stopPropagation();
      st.level = null;
      crumbs();
      paint();
    };
  };
  const cycleCrumb = () => {
    if (!it.ctx?.length) return false;
    st.level = st.level == null ? it.ctx.length - 1 : st.level > 0 ? st.level - 1 : null;
    if (st.level != null) p.recordDayPlay((dp) => recordDayCount(dp, "ctxExpanded", 1));
    crumbs();
    paint();
    return true;
  };
  crumbs();
  const deferFirstPaint = !prev && !!p.scheduler.enabled && !!p.scheduler.isLocal?.();
  if (!deferFirstPaint) paint();
  st.onReplace = (nextText) => {
    it.text = nextText;
    it.end = it.line + splitLines(nextText).length - 1;
    md = cardMd(nextText);
    lines = splitLines(md);
    full = clozeReveal(md);
    paint();
    if (!prev && !st.answered && statusEl) refill();
  };
  const dispose = () => {
    disposed = true;
    disposePaintOwner();
    st._tutorDispose?.();
  };
  if (prev) {
    c.cwState = { st, refill: () => {
    }, refreshMode: refreshFrames, cycleCrumb, dispose };
    refreshFrames();
    const foot = c.createDiv({ cls: "cw-prev-foot" });
    foot.createDiv({ cls: "cw-anki is-done", text: `${t("ease" + prev.ease)} · ${prev.label}` });
    const fBtns = foot.createSpan({ cls: "cw-prev-btns" });
    if (depth === 1 && prev.undoEntry?.isActive?.()) {
      const ub = fBtns.createEl("button", { text: t("undoAnswerBtn"), cls: "cw-btn-quiet cw-undo-ans-btn", attr: { "aria-label": t("undoAnswerTip") } });
      ub.onclick = (evt) => {
        evt.stopPropagation();
        prev.undoEntry.run();
      };
    }
    makeStarBtn(fBtns);
    makeTutorBtn(fBtns);
    makeEditBtn(fBtns);
    makeMoreBtn(fBtns, null, { onHelped: refreshHelped, helpedBadge });
    c.addEventListener("mousedown", () => view.select(c));
    c.onclick = (evt) => {
      if (import_obsidian28.Keymap.isModEvent(evt)) openAt(view.app, it.file, it.line, evt);
    };
    c.addEventListener("contextmenu", (evt) => showWalkCardMenu(view, evt, it, st, null, c, { onHelped: refreshHelped, helpedBadge }));
    return c;
  }
  const retireCard = async (mode = "uncard") => {
    const res = await p.poolService.uncard(it);
    if (!res.ok) {
      new import_obsidian28.Notice(t(res.reason));
      return;
    }
    const ret = mode === "obsolete" ? await logRetiredCard(p, it, { tag: "obsolete" }) : null;
    tryResolveLeech(view, c, st);
    commitWithUndo(p, {
      field: "pruned",
      scope: "walk",
      msg: mode === "obsolete" ? t("retiredObsoleteMsg") : t("uncarded", { f: it.file.basename }),
      mapEvent: { type: "uncard", it },
      undo: async () => {
        const ok = await res.undo();
        if (ok && ret?.undo) await ret.undo();
        return ok;
      }
    });
    playSoundCue(p, "erase");
    view.dismissWalk(c);
  };
  const doUncard2 = () => retireCard("uncard");
  const doRetireObsolete = () => retireCard("obsolete");
  const row = c.createDiv({ cls: "cw-actions" }), statusEl = p.scheduler.enabled ? c.createDiv({ cls: "cw-anki", text: "…" }) : null;
  const doBurn = async (bb) => {
    const rect = bb.getBoundingClientRect();
    row.querySelectorAll("button").forEach((x) => x.disabled = true);
    p.tracker.spend(st);
    try {
      const res = await p.scheduler.suspendCard(st.card.cardId);
      if (!p.scheduler.isLocal()) p.sync.snapSoon();
      st.answered = true;
      if (!st.goal) p.tracker.tick(st, "look");
      row.empty();
      c.querySelector(".cw-leech")?.remove();
      if (statusEl) {
        statusEl.removeClass("is-off");
        statusEl.addClass("is-done");
        statusEl.setText(t("burnFloat"));
      }
      recordSessionBurn(view.recap, 1);
      playSoundCue(p, "burn", { forcePlay: true });
      if (p.settings.fxAnim) {
        FX.burst(rect, true, true, "burn");
        FX.float(rect, t("burnFloat"), "is-burn");
        FX.cardReact(c, "big");
      }
      tryResolveLeech(view, c, st, rect, 260);
      if (p.settings.fxAnim) {
        const target = view.goalEl?.querySelector(".cw-trail-walker, .cw-trail-lamp, .cw-goal-text");
        if (target?.isConnected) FX.sparkTo(rect, target.getBoundingClientRect(), { color: "#e5a93c", gold: true, onArrive: () => FX.hopWalker(view.goalEl) });
      }
      flashCardSweep(c);
      p.emitMap?.({ type: "burn", it, card: st.card });
      commitWithUndo(p, {
        field: "burned",
        scope: "walk",
        msg: t("burnedOne"),
        undo: res.undo,
        onUndo: (ok) => {
          if (!ok) return;
          recordSessionBurn(view.recap, -1);
          p.emitMap?.({ type: "burn", it, card: st.card, undone: true });
        }
      });
      setTimeout(() => st.done?.(), 650);
    } catch (e) {
      row.querySelectorAll("button").forEach((x) => x.disabled = false);
      new import_obsidian28.Notice(t("notRecorded", { e: e.message || e }));
    }
  };
  const syncScenarioBtn = () => {
    const tools = row.querySelector(".cw-card-tools");
    if (!tools || st.answered || !st.card || stageOf(st.card.interval, st.card.queue ?? 2).id < 2 || Number(st.card.interval) < MATURE_SCENARIO_MIN_DAYS || tools.querySelector(".cw-scenario-btn")) return;
    const sb = tools.createEl("button", { text: t("scenarioBtn"), cls: "cw-scenario-btn cw-btn-quiet", attr: { "aria-label": t("scenarioTip") } });
    const endEl = tools.querySelector(".cw-tools-end");
    if (endEl) tools.insertBefore(sb, endEl);
    sb.onclick = (evt) => {
      evt.stopPropagation();
      openCardTutor(view, c, st, sb, { scenarioCheck: true });
    };
  };
  const syncButtons = () => {
    if (!st.revealed || st.answered) return;
    row.empty();
    row.addClass("cw-actions-stack");
    if (st.reviewable) {
      const easeRow = row.createDiv({ cls: "cw-ease-row" + (p.settings.simpleRating ? " is-simple" : "") });
      answerButtons(view, easeRow, statusEl, st, c);
    } else if (view.isAuditScope?.() && (st.inspected || !p.scheduler.enabled)) {
      renderAuditPassActions(view, row, statusEl, st, c);
    }
    const tools = row.createDiv({ cls: "cw-card-tools" });
    if (p.isPlayMode() && canBurnCard({
      revealed: st.revealed,
      answered: st.answered,
      canSuspendCard: p.scheduler.canSuspendCard,
      cardId: st.card?.cardId,
      interval: st.card?.interval,
      minDays: BURN_MIN_DAYS
    })) {
      const bb = tools.createEl("button", { text: t("burnBtn"), cls: "cw-burn-btn", attr: { "aria-label": t("burnTip") } });
      bb.onclick = (evt) => {
        evt.stopPropagation();
        doBurn(bb);
      };
    }
    const endTools = tools.createSpan({ cls: "cw-tools-end" });
    makeTutorBtn(endTools);
    syncScenarioBtn();
    makeStarBtn(endTools);
    makeEditBtn(endTools);
    makeMoreBtn(endTools, doUncard2, { onRetireObsolete: doRetireObsolete, onHelped: refreshHelped, helpedBadge });
    renderLeechBar(view, c, st, doUncard2);
  };
  const reveal = () => {
    if (st.revealed) return;
    st.revealed = true;
    c.toggleClass("is-revealed", true);
    paint();
    playSoundCue(p, "reveal");
    p.tracker.spend(st);
    if ((!p.scheduler.enabled || st.inspected && !st.reviewable) && !(view.isAuditScope?.() && !st.reviewable)) p.tracker.tick(st, "look");
    syncButtons();
    if (view.selected === c) p.emitMap?.({ type: "select", it, st, flow: view.flow, reason: "reveal" });
    if (p.isPlayMode() && p.settings.fxAnim) FX.cardReveal(c, body, row);
  };
  if (hiddenOf(null, false) !== full && !opts?.startRevealed) {
    row.addClass("cw-actions-stack");
    const rb = row.createEl("button", { cls: "cw-reveal" });
    rb.createSpan({ text: t("reveal") });
    if (!p.mobile) rb.createEl("kbd", { cls: "cw-kbd", text: "␣" });
    rb.onclick = (evt) => {
      evt.stopPropagation();
      reveal();
    };
    const tools = row.createDiv({ cls: "cw-card-tools" });
    const endTools = tools.createSpan({ cls: "cw-tools-end" });
    makeTutorBtn(endTools);
    makeEditBtn(endTools);
    makeMoreBtn(endTools, doUncard2, { onRetireObsolete: doRetireObsolete, onHelped: refreshHelped, helpedBadge });
  } else syncButtons();
  const runPendingMapAction = () => {
    const uid = itemUid(it);
    if (view._openScenarioUid === uid) {
      view._openScenarioUid = null;
      openCardTutor(view, c, st, null, { scenarioCheck: true });
    }
    if (view._openProbeUid === uid) {
      view._openProbeUid = null;
      openCardTutor(view, c, st, null, { probeBreak: true });
    }
    if (view._redTeamUid === uid && view._redTeamItems?.length >= 2) {
      const bundle = view._redTeamItems, mode = view._redTeamMode || "redteam";
      view._redTeamUid = null;
      view._redTeamItems = null;
      view._redTeamMode = null;
      openRedTeamAudit(view, c, bundle, { initialMode: mode });
    }
  };
  const refill = async () => {
    if (!statusEl || st.answered) return;
    statusEl.empty();
    statusEl.removeClass("is-off");
    const res = await p.scheduler.inspectItem(it, { again: !!it.again, wasReviewable: st.reviewable });
    if (!c.isConnected) return;
    if (!res.ok) {
      if (!hasPainted) paint();
      statusEl.setText(res.statusText);
      if (res.retryable) statusEl.createEl("button", { text: t("retry") }).onclick = (evt) => {
        evt.stopPropagation();
        refill();
      };
      st.inspected = true;
      st.reviewable = false;
      statusEl.toggleClass("is-off", !!res.off);
      refreshFrames();
      syncButtons();
      runPendingMapAction();
      return;
    }
    st.card = res.card || null;
    const needRepaint = !hasPainted || !st.revealed && res.targetCloze && st.target !== res.targetCloze || !st.revealed && !!res.reverse !== st.reverse;
    if (res.targetCloze) st.target = res.targetCloze;
    st.reverse = !!res.reverse;
    if (needRepaint) paint();
    st.inspected = true;
    st.reviewable = !!res.reviewable;
    statusEl.setText(res.statusText);
    statusEl.toggleClass("is-off", !!res.off);
    refreshFrames();
    syncButtons();
    syncScenarioBtn();
    runPendingMapAction();
    if (view.selected === c) p.emitMap?.({ type: "select", it, st, flow: view.flow, reason: "refill" });
  };
  c.cwState = { st, refill, refreshMode: () => {
    refreshFrames();
    syncButtons();
  }, cycleCrumb, dispose };
  refreshFrames();
  if (statusEl) refill();
  else runPendingMapAction();
  attachFocusSwipe(view, c, st);
  c.addEventListener("mousedown", () => view.select(c));
  c.onclick = (evt) => {
    if (import_obsidian28.Keymap.isModEvent(evt)) openAt(view.app, it.file, it.line, evt);
  };
  c.addEventListener("contextmenu", (evt) => showWalkCardMenu(view, evt, it, st, doUncard2, c, { onRetireObsolete: doRetireObsolete, onHelped: refreshHelped, helpedBadge }));
  return c;
}
function answerButtons(view, row, el, st, cardEl) {
  const p = view.plugin, eases = p.settings.simpleRating ? [1, 3] : [1, 2, 3, 4];
  for (const ease of eases) {
    const b = row.createEl("button", { cls: `cw-ease is-${ease}` });
    const top = b.createSpan({ cls: "cw-ease-top" });
    top.createSpan({ text: p.settings.simpleRating ? t(ease === 1 ? "simpleAgain" : "simpleGood") : t("ease" + ease) });
    if (!p.mobile) top.createEl("kbd", { cls: "cw-kbd", text: ease === 3 && p.settings.simpleRating ? "␣" : String(ease) });
    const ivlHint = st.card?._preview?.[ease];
    if (ivlHint) b.createSpan({ cls: "cw-ease-ivl", text: ivlHint });
    b.onmouseenter = b.onfocus = () => p.emitMap?.({ type: "hint", it: st.it, ease });
    b.onmouseleave = b.onblur = () => p.emitMap?.({ type: "hint", it: st.it, ease: null });
    b.onclick = async (evt) => {
      evt.stopPropagation();
      const rect = b.getBoundingClientRect();
      row.querySelectorAll("button").forEach((x) => x.disabled = true);
      p.tracker.spend(st);
      const dur = Math.max(1, Math.round(st.ms / 1e3)), prevIvl = st.card?.interval ?? null, prevQ = st.card?.queue ?? 2;
      const swiped = !!st._swipeExit;
      st._swipeExit = false;
      const prevGhost = p.isPlayMode() ? p.scheduler.ghostOf(st.card) : null;
      clearInterlude(view);
      try {
        const res = await p.scheduler.answer(st.card, ease, dur);
        st.answered = true;
        st.ease = ease;
        st.label = res.label;
        p.tracker.tick(st, "answer", ease);
        let againOffset = 0, againItem = null;
        if (ease === 1 && st.it && !st.it.again && view.walkQueue) {
          againOffset = Math.min(3, view.walkQueue.length);
          againItem = { ...st.it, again: true };
          view.walkQueue.splice(againOffset, 0, againItem);
          view.updateLeft();
        }
        const actionsBox = cardEl.querySelector(".cw-actions") || row;
        actionsBox.empty();
        cardEl.querySelector(".cw-leech")?.remove();
        el.removeClass("is-off");
        el.addClass("is-done");
        const isPlay = p.isPlayMode(), trackPlay = !!p.settings.gamifyEnabled, effPrev = res.prevIvl ?? prevIvl;
        const stageHit = trackPlay ? crossedStage(effPrev, res.nextIvl, ease, res.prevQueue ?? prevQ) : null;
        const rescued = !!(trackPlay && st.it.again && ease >= 3);
        const ghostCleared = !!(prevGhost && ease >= 3 && prevGhost.lit + 1 >= prevGhost.total);
        el.setText(
          isPlay && ease === 1 && againOffset > 0 ? t("againTuck", { n: againOffset }) : res.label + (isPlay && res.nextIvl >= 3 && stageHit && !stageHit.major ? ` · ${stageLabel(stageHit.to.id)}` : "")
        );
        const lateTier = view.lastLate?.get(p.scheduler.noteKey(st.it)) || 0;
        const prevFlow = { ...view.flow };
        let ansInfo = null, dayAnsInfo = null;
        if (trackPlay) {
          const subj = !st.it.lang && p.subjects.list().length ? p.subjects.of(st.it) : "";
          const title = plain(splitLines(cardMd(st.it.text))[0]);
          ansInfo = { rescued, majorMilestone: !!stageHit?.major, subject: subj, prevIvl: effPrev, at: st.it.at || 0, lateTier, title, path: st.it.file.path, line: st.it.line };
          dayAnsInfo = { ...ansInfo, focused: !!view.focus.focused, reunion: effPrev != null && Number(effPrev) >= 30 || lateTier >= 2 };
          recordSessionAnswer(view.recap, { ms: st.ms || 0, ...ansInfo });
          p.recordDayPlay((dp) => recordDayAnswer(dp, dayAnsInfo));
        }
        const isBig = !!(isPlay && (stageHit?.major || rescued || ghostCleared));
        playWalkAnswerFx(view, cardEl, st, rect, { ease, swiped, isPlay, trackPlay, stageHit, rescued, ghostCleared, isBig });
        p.emitMap?.({ type: "answer", it: st.it, ease, card: st.card, res, stageHit, rescued, ghostCleared, flow: view.flow });
        maybeShowInterlude(view);
        const delay = swiped ? 100 : !isPlay ? 450 : isBig ? 720 : ease === 1 ? 480 : 380;
        let doneFired = false;
        const runDone = () => {
          if (doneFired) return;
          doneFired = true;
          st.flushDone = null;
          if (st.tutorEl?.isConnected && !st.tutorEl.hasClass("is-hidden") || cardEl.querySelector(".cw-tutor-drawer:not(.is-hidden), .cw-draft-ed")) {
            st.deferredDone = true;
            return;
          }
          st.done?.(swiped ? { skipFlipOut: true } : void 0);
        };
        const dismissTimer = setTimeout(runDone, delay);
        st.flushDone = () => {
          clearTimeout(dismissTimer);
          runDone();
        };
        if (typeof res.undo === "function") {
          st.undoEntry = pushQuietUndo(async () => {
            clearTimeout(dismissTimer);
            doneFired = true;
            st.flushDone = null;
            if (!await res.undo()) return false;
            p.tracker.untick(st);
            if (trackPlay && ansInfo) {
              revertSessionAnswer(view.recap, { ms: st.ms || 0, ...ansInfo });
              p.recordDayPlay((dp) => revertDayAnswer(dp, dayAnsInfo));
            }
            if (isPlay) {
              view.flow = prevFlow;
              view.contentEl?.setAttr("data-flow", String(flowTier(view.flow.count)));
            }
            if (againItem && view.walkQueue) {
              const qi = view.walkQueue.indexOf(againItem);
              if (qi >= 0) view.walkQueue.splice(qi, 1);
            }
            const hi = view.history?.findIndex((x) => x.undoEntry === st.undoEntry) ?? -1;
            if (hi >= 0) view.history.splice(hi, 1);
            if (view.backBtn) view.backBtn.disabled = !view.history?.length;
            if (cardEl.isConnected) {
              cardEl.cwState?.dispose?.();
              cardEl.remove();
            }
            p.emitMap?.({ type: "answer", it: st.it, undone: true, flow: view.flow });
            if (p.notify) p.notify("goal");
            else for (const v of p.views()) v.updateGoal();
            view.restoreUndoneCard?.(st.it);
            return true;
          }, t("answerUndone"), { scope: "walk" });
        }
        if (res.checkDuration && await res.checkDuration()) el.setText(el.getText() + t("durWarn"));
      } catch (e) {
        if (swiped) {
          cardEl.removeClass("is-swiping", "is-swipe-fly");
          cardEl.setCssStyles({ transform: "", opacity: "", transition: "" });
        }
        row.querySelectorAll("button").forEach((x) => x.disabled = false);
        new import_obsidian28.Notice(t("notRecorded", { e: e.message || e }));
      }
    };
  }
}

// src/ui/view.js
var CardView = class _CardView extends import_obsidian29.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.shift = 0;
    this.focus = new FocusController(this);
    this.flow = { count: 0, lastAt: 0 };
    this.recap = createSessionRecap();
    this.recapDay = "";
    this.wrappedUp = false;
    this.lastGoalFxAt = 0;
    this.lastLate = null;
    this.finishBox = this.wrapBtn = this.playBtn = this.soundBtn = this.themeBtn = this.guideBtn = this.guideHost = this.styleBtn = this.tabsTitleEl = this._tabsMeta = this.renderOwner = this.triageUndoBtn = this._unsubUndo = null;
    this.questsOpen = false;
    this.guideOpen = false;
    this._seenQuestsDay = "";
    this._seenQuests = /* @__PURE__ */ new Set();
    this.gamepad = new GamepadController(this, _CardView);
    this.interludeCount = 0;
    this.lastInterludeKey = "";
    this.harvestState = null;
    this.harvestDays = 1;
    this.showInboxSetup = false;
  }
  getViewType() {
    return VIEW;
  }
  getDisplayText() {
    return t("viewTitle");
  }
  getIcon() {
    return "layers";
  }
  resetRenderOwner() {
    if (this.renderOwner) this.removeChild?.(this.renderOwner);
    this.renderOwner = this.addChild?.(new import_obsidian29.Component()) || null;
  }
  async onClose() {
    this.focus.dispose();
    this.gamepad.dispose();
    this._unsubUndo?.();
    this._unsubUndo = null;
    if (this.renderOwner) {
      this.removeChild?.(this.renderOwner);
      this.renderOwner = null;
    }
    this.plugin.viewClosed();
  }
  async onOpen() {
    const doc = this.contentEl.ownerDocument || document;
    this.registerDomEvent(doc, "keydown", (evt) => this.onKey(evt));
    this.registerDomEvent(doc, "keydown", (evt) => this.focus.onEscape(evt, _CardView), true);
    this.scope = new import_obsidian29.Scope(this.app.scope);
    registerUndoHotkey(this);
    this.register(() => this.focus.dispose());
    this.register(() => {
      this.gamepad.dispose();
      this._unsubUndo?.();
      this._unsubUndo = null;
    });
    this._unsubUndo?.();
    this._unsubUndo = subscribeUndo(() => syncUndoButtons(this));
    this.plugin.tracker.mark = Date.now();
    const skipOpenRender = !!this.plugin._skipNextViewOpenRender;
    this.plugin._skipNextViewOpenRender = false;
    if (!skipOpenRender) await this.render();
    if (!this.plugin.scheduler.isLocal()) this.plugin.sync.poll();
    this.gamepad.sync();
  }
  stepCard(dir) {
    const cards = [...this.contentEl.querySelectorAll(LIVE_SEL)], c = this.selected?.isConnected && this.selected.matches(LIVE_SEL) ? this.selected : null;
    if (!cards.length) return;
    if (dir < 0 && c && cards[0] === c && this.history?.length > this.backEls.length) {
      this.back();
      return;
    }
    const i = c ? cards.indexOf(c) + (dir > 0 ? 1 : -1) : 0, to = cards[Math.max(0, Math.min(cards.length - 1, i))];
    if (this.focus.focused) {
      if (to !== c) {
        this.focus.flipOut(c, dir);
        this.focus.focusOn(to, null, dir);
      }
    } else this.select(to, true);
  }
  onKey(evt) {
    handleViewKey(this, evt, _CardView);
  }
  isEditingInline() {
    const el = this.contentEl;
    if (!el?.isConnected) return false;
    if (el.querySelector(".cw-draft-ed, .cw-tutor-save, .cw-paste-box, .cw-merge-panel, .cw-tutor-drawer:not(.is-hidden), .is-leaving")) return true;
    const ae = el.ownerDocument?.activeElement;
    if (typeof ae?.matches === "function" && el.contains(ae) && ae.matches("input, textarea, select, [contenteditable='true']")) return true;
    return [...el.querySelectorAll(".cw-inbox-add input, .cw-tutor-add input")].some((i) => i.value?.trim());
  }
  async refreshTabBadges() {
    const title = this.tabsTitleEl;
    if (!title?.isConnected || !this._tabsMeta) return;
    const prevPulse = title.querySelector(".cw-mode-tabs .cw-badge-cap.is-pulse")?.textContent || "";
    const pool = await this.plugin.poolService.walk();
    if (!title.isConnected || !this._tabsMeta) return;
    title.querySelector(".cw-mode-tabs")?.remove();
    renderWalkTabs(this, title, { ...this._tabsMeta, pool, todayBiz: this.plugin.tracker.businessDay(), beforeEl: null });
    const nextBadge = title.querySelector(".cw-mode-tabs .cw-badge-cap.is-pulse");
    if (nextBadge && nextBadge.textContent !== prevPulse && this.plugin.isPlayMode() && this.plugin.settings.fxAnim) {
      FX.pulsePill(nextBadge);
    }
    if (this.finishBox?.isConnected) this.paintFinish();
  }
  select(c, scroll) {
    if (this.selected && this.selected !== c) this.selected.removeClass("is-selected");
    this.selected = c || null;
    if (c) {
      c.addClass("is-selected");
      if (scroll) c.scrollIntoView({ block: "nearest" });
    }
    if (!c?.cwState?.st?.it && c?._draftPreview) {
      this.plugin.emitMap?.({ type: "previewDraft", preview: c._draftPreview });
    } else if (!c?.cwState?.st?.it && (this.activeMode === "inbox" || !c)) {
      this.plugin.emitMap?.({ type: "previewDraft", preview: null });
    } else {
      this.plugin.emitMap?.({ type: "select", it: c?.cwState?.st?.it || null, st: c?.cwState?.st || null, flow: this.flow });
    }
  }
  async render() {
    const seq = this.renderSeq = (this.renderSeq || 0) + 1, stale = () => seq !== this.renderSeq;
    const el = this.contentEl, p = this.plugin, today = p.tracker.businessDay();
    const prevMode = this._lastRenderMode || "", prevScroll = !this.focus.focused && prevMode ? el.scrollTop : 0;
    if (this.recapDay !== today) {
      this.recap = createSessionRecap();
      this.recapDay = today;
    }
    this.finishBox = null;
    this.wrapBtn = null;
    this.styleBtn = null;
    this.tabsTitleEl = null;
    this._tabsMeta = null;
    this.triageUndoBtn = null;
    this.resetRenderOwner();
    el.empty();
    el.addClass("cw-view");
    el.toggleClass("cw-swipe-on", isSwipeEnabled(p.settings.swipeGesture, p.mobile));
    this.selected = null;
    this.focus.bindKeys();
    if (p.settings.gamifyEnabled) checkQuestFx(this, today, true);
    const top = el.createDiv({ cls: "cw-top" });
    renderViewHeader(this, top, today);
    this.applyTheme();
    this.applyPlayMode();
    this.syncEl = top.createDiv({ cls: "cw-sync" });
    renderSync(this);
    this.goalEl = top.createDiv({ cls: "cw-goal" });
    this.updateGoal();
    await this.renderWalk(el, today, stale);
    if (!stale()) {
      const sameMode = prevMode === this.activeMode;
      this._lastRenderMode = this.activeMode;
      if (this.focus.focused) {
        const f = el.querySelector(LIVE_SEL);
        if (f) this.focus.focusOn(f, null);
        else this.focus.exit();
      } else {
        if (!this.selected?.isConnected) {
          const f = el.querySelector(LIVE_SEL);
          if (f) this.select(f);
        }
        if (sameMode && prevScroll > 0) el.scrollTop = prevScroll;
      }
      this.gamepad.sync();
    }
  }
  applyPlayMode() {
    const on = this.plugin.isPlayMode();
    this.contentEl.toggleClass("cw-play-mode", on);
    this.contentEl.setAttr("data-flow", on ? String(flowTier(this.flow.count)) : "0");
    if (this.playBtn) this.playBtn.setAttr("aria-label", t(on ? "playTipOff" : "playTipOn"));
    for (const c of this.contentEl.querySelectorAll(".cw-walk")) c.cwState?.refreshMode?.();
    if (this.goalEl?.isConnected) this.updateGoal();
    if (this.finishBox?.isConnected) this.paintFinish();
  }
  advanceFlow() {
    this.flow = advanceFlow(this.flow, Date.now(), { paused: this.plugin.tracker.paused, idleMs: SESSION_IDLE_MS });
    if (this.plugin.isPlayMode()) this.contentEl.setAttr("data-flow", String(this.flow.tier));
    return this.flow;
  }
  applyTheme() {
    const th = normalizeTheme(this.plugin.settings?.uiTheme);
    this.contentEl?.setAttr?.("data-cw-theme", th);
    syncThemeButton(this);
  }
  syncSound() {
    syncSoundButton(this);
  }
  updatePause() {
    syncPauseButton(this);
  }
  renderSync() {
    renderSync(this);
  }
  updateGoal() {
    const g = this.goalEl;
    if (!g?.isConnected) return;
    const p = this.plugin, isPlay = p.isPlayMode(), done = p.tracker.goalDone(), goal = p.tracker.goalTarget(), today = p.tracker.businessDay();
    g.empty();
    g.toggleClass("is-met", done >= goal);
    if (isPlay) renderTrailBar(g, done, goal);
    else g.createDiv({ cls: "cw-goal-bar" }).createDiv({ cls: "cw-goal-fill" }).setCssStyles({ width: Math.min(100, done / goal * 100) + "%" });
    if (isPlay) renderFlowPill(g, this.flow.count);
    g.createSpan({ cls: "cw-goal-text", text: t(done >= goal ? "goalMet" : "goal", { done, goal }) });
    const days = p.scheduler.getReviewDaysMap(), quests = isPlay ? getDailyQuests(p, today) : null;
    if (days) {
      const row = g.createDiv({ cls: "cw-streak" });
      const n = (d) => Math.max(days[d] || 0, p.tracker.dayCount(d));
      const showRestPass = isPlay && !!p.settings.gamifyRestPass;
      const info = isPlay ? computeStreak(n, goal, today, { restPass: showRestPass, passEvery: REST_PASS_EVERY, maxPasses: REST_PASS_MAX }) : null;
      for (let i = 13; i >= 0; i--) {
        const d = shiftIsoDay(today, -i), k = n(d), isRest = !!(info && k === 0 && info.restDays.has(d));
        row.createSpan({
          cls: "cw-day" + (k >= goal ? " is-met" : k ? " is-some" : isRest ? " is-rest" : ""),
          attr: { "aria-label": isRest ? t("dayRestTip", { d }) : t("dayTip", { d, n: k }) }
        });
      }
      let streak = 0;
      if (info) streak = info.streak;
      else for (let i = n(today) ? 0 : 1; n(shiftIsoDay(today, -i)); i++) streak++;
      row.createSpan({ cls: "cw-streak-text", text: streak ? t("streak", { n: streak }) : t("streak0") });
      if (isPlay) renderGoalExtras(this, g, row, { streakInfo: info, showRestPass, quests });
    } else {
      if (isPlay) {
        const row = g.createDiv({ cls: "cw-streak" });
        renderGoalExtras(this, g, row, { streakInfo: { passes: 0, nextPassIn: 0 }, showRestPass: false, quests });
      }
      p.scheduler.reviewDays().then((ok) => {
        if (ok) this.updateGoal();
      });
    }
    if (isPlay) checkQuestFx(this, today, false);
    this.updateLeft();
  }
  bumpGoal() {
    const g = this.goalEl;
    if (!g?.isConnected || reducedMotion()) return;
    g.querySelector(".cw-goal-fill")?.animate?.([{ filter: "brightness(1.35)", transform: "scaleY(1.6)" }, { filter: "none", transform: "none" }], { duration: 420, easing: GLIDE_EASE });
    g.querySelector(".cw-trail-walker")?.animate?.([{ transform: "translate(-50%, -50%) scale(1.5)" }, { transform: "translate(-50%, -50%) scale(1)" }], { duration: 420, easing: GLIDE_EASE });
    g.querySelector(".cw-goal-text")?.animate?.([{ transform: "scale(1.18)" }, { transform: "none" }], { duration: 320, easing: GLIDE_EASE });
  }
  updateLeft() {
    const el = this.leftEl;
    if (!el?.isConnected) return;
    const k = this.activeMode === "inbox" || this.activeMode === "tutor" ? 0 : this.contentEl.querySelectorAll(LIVE_SEL + ":not(.is-prev)").length + (this.walkQueue?.length || 0);
    el.setText(k ? t(this.wrappedUp ? "leftWrap" : "left", { n: k }) : "");
    if (this.wrapBtn) {
      const show = k > 2 && !this.wrappedUp || k > 0 && this.wrappedUp;
      this.wrapBtn.setCssStyles({ display: show ? "" : "none" });
      this.wrapBtn.setText(t(this.wrappedUp ? "resumeGoal" : "wrapUp"));
      this.wrapBtn.setAttr("aria-label", t(this.wrappedUp ? "resumeGoal" : "wrapUpTip"));
    }
  }
  doWrapUp() {
    if (!this.walkBox?.isConnected || this.wrappedUp || this.activeMode === "inbox" || this.activeMode === "tutor") return;
    const vis = [...this.walkBox.querySelectorAll(LIVE_SEL + ":not(.is-prev)")].map((el) => ({
      id: el,
      again: !!el.cwState?.st?.it?.again,
      revealed: !!el.cwState?.st?.revealed,
      priority: el === this.selected || el.hasClass("is-focus")
    }));
    const q = (this.walkQueue || []).map((it, idx) => ({ id: idx, again: !!it.again }));
    const plan = planWrapUp(vis, q, 2);
    this.walkQueue = (this.walkQueue || []).filter((_, idx) => plan.keepQueueIds.has(idx));
    this.wrappedUp = true;
    let droppedSelected = false;
    for (const v of vis) {
      if (!plan.dropVisibleIds.has(v.id)) continue;
      if (this.selected === v.id) {
        this.select(null);
        droppedSelected = true;
      }
      v.id.cwState?.dispose?.();
      collapseCard(v.id, () => {
        v.id.remove();
        this.updateLeft();
      });
    }
    if (droppedSelected) {
      const first = this.walkBox.querySelector(LIVE_SEL + ":not(.is-prev)");
      if (first) this.select(first, true);
    }
    this.updateLeft();
  }
  paintFinish() {
    if (!this.finishBox?.isConnected) return;
    const p = this.plugin, done = p.tracker.goalDone(), goal = p.tracker.goalTarget(), today = p.tracker.businessDay();
    const inboxOn = !!getInboxDir(p);
    const readyDrafts = inboxOn ? partitionInboxDrafts(p.poolService.cache?.inbox || [], today).ready.length : 0;
    const pulse = inboxOn && p._deltaPulse?.day === today ? p._deltaPulse : null;
    if (inboxOn && !pulse && !p._deltaPulsePromise) {
      peekDeltaPulse(p).then((pl) => {
        if (pl?.count && this.finishBox?.isConnected) this.paintFinish();
      });
    }
    renderFinishCard(this, this.finishBox, {
      done,
      goal,
      wrappedUp: this.wrappedUp,
      isPlay: p.isPlayMode(),
      recap: this.recap,
      dayPlay: p.settings.gamifyEnabled ? p.local.dayPlay?.[today] : null,
      quests: p.isPlayMode() ? getDailyQuests(p, today) : null,
      today,
      deltaBridge: inboxOn ? {
        pulseCount: pulse?.count || 0,
        readyDrafts,
        onOpenInbox: async (scan) => {
          this._wantSelectIdx = null;
          p.local.walkMode = "inbox";
          p.saveLocal();
          if (scan && pulse?.result) {
            this.harvestState = pulse.result;
            this.harvestOpen = true;
            await this.render();
          } else if (scan) await runHarvestNow(this, 1);
          else await this.render();
        }
      } : null,
      onMore: (n) => {
        this.target = this.wrappedUp && done < goal ? done + n : Math.max(goal, done) + n;
        this.wrappedUp = false;
        this.targetDay = today;
        this.render();
      },
      onResumeGoal: () => {
        this.target = 0;
        this.wrappedUp = false;
        this.render();
      }
    });
  }
  isAuditScope() {
    return this._mapScope?.mode === "audit_all";
  }
  clearScope() {
    this._mapScope = null;
    this._scopePassed = null;
    this.render();
  }
  walkFinished(box) {
    box.querySelector(".cw-walk-keys")?.remove();
    if (this.isAuditScope()) {
      renderAuditEmptyState(this, box, this._mapScope, { completed: true, passedCount: this._scopePassed?.size || 0 });
      this.updateLeft();
      return;
    }
    this.finishBox = box.createDiv({ cls: "cw-finish" });
    this.paintFinish();
    this.updateLeft();
  }
  async renderWalk(el, today, stale = () => false) {
    const p = this.plugin, n = p.settings.reviewCount, subs = p.subjects.list(), hasLang = p.poolService.langOn();
    const inboxOn = !!getInboxDir(p), want = p.local.walkMode;
    const setupInbox = !inboxOn && want === "inbox" && this.showInboxSetup;
    const typeRules = parseCardTypes(p.settings.cardTypes);
    const typeFilter = typeRules.some((r) => r.name === p.local.walkType) ? p.local.walkType : "";
    const mode = want === "main" || want === "lang" && hasLang || (want === "inbox" || want === "tutor") && inboxOn || setupInbox || want?.startsWith("s:") && (subs.some((x) => "s:" + x.name === want) || want === "s:" + t("other")) ? want : "main";
    this.activeMode = mode;
    const triage = mode === "inbox" || mode === "tutor";
    if (triage) {
      this._mapScope = null;
      if (this.focus.focused) this.focus.exit();
    }
    if (this.focusBtn) this.focusBtn.disabled = triage;
    syncUndoButtons(this);
    const subj = mode.startsWith("s:") ? mode.slice(2) : null;
    const range = WALK_RANGES.some((r) => r[0] === p.local.walkRange) ? p.local.walkRange : "all";
    const days = WALK_RANGES.find((r) => r[0] === range)[2];
    const since = days ? (0, import_obsidian29.moment)(today, "YYYY-MM-DD").subtract(days - 1, "days").valueOf() : -Infinity;
    const pool = await p.poolService.walk();
    if (stale()) return;
    p.scheduler.syncFirstSeen?.(pool);
    const todayBiz = p.tracker.businessDay(), s = el.createDiv({ cls: "cw-sec cw-walk-sec" });
    const nav = s.createDiv({ cls: "cw-sec-h cw-nav-row" }), title = nav.createSpan({ cls: "cw-nav-left" });
    if (!hasLang && !inboxOn) title.setText(t("walk"));
    this.tabsTitleEl = title;
    this._tabsMeta = { mode, subj, hasLang, inboxOn };
    renderWalkTabs(this, title, { mode, subj, hasLang, inboxOn, pool, todayBiz });
    if (mode === "inbox") {
      renderTriageUndoBtn(this, nav);
      if (setupInbox) renderInboxSetupCard(this, s);
      else renderInboxTab(this, s, pool, todayBiz);
      return;
    }
    if (mode === "tutor") {
      renderTriageUndoBtn(this, nav);
      renderTutorTab(this, s, pool, todayBiz);
      return;
    }
    const lang2 = mode === "lang", paused = new Set(Array.isArray(p.settings.pausedSubjects) ? p.settings.pausedSubjects : []);
    let notes = null;
    if (p.scheduler.enabled) {
      try {
        notes = await p.scheduler.openNotes(pool);
      } catch {
      }
    }
    if (stale()) return;
    this.lastLate = notes?.late || null;
    const inScope = (it) => !!it.lang === lang2 && it.at >= since && (!subj || p.subjects.of(it) === subj) && (lang2 || subj || !paused.has(p.subjects.of(it))) && (lang2 || !typeFilter || it.type === typeFilter);
    const canDraw = (it) => {
      if (!notes) return true;
      const k = p.scheduler.noteKey(it);
      return !k || notes.open.has(k);
    };
    const pick = (arr) => arr.filter((it) => inScope(it) && canDraw(it));
    const src = { card: pick(pool.card), cloze: pick(pool.cloze) }, dueN = notes?.due || /* @__PURE__ */ new Set();
    const rand = rng(today + "#" + this.shift + "#" + mode + "#" + range + "#" + typeFilter), weigh = p.poolService.drawWeigher(notes), shuffle = (arr, r) => weightedShuffle(arr, r, weigh);
    const due = dueN.size ? shuffle([...src.card, ...src.cloze].filter((it) => dueN.has(p.scheduler.noteKey(it))), rand) : [];
    const bypass = !!this._mapScope?.bypassFilters;
    this.leftEl = null;
    if (!bypass) {
      const rtabs = nav.createSpan({ cls: "cw-tabs cw-range" });
      for (const [r, key] of WALK_RANGES) rtabs.createEl("button", { text: t(key), cls: r === range ? "is-active" : "" }).onclick = async () => {
        p.local.walkRange = r;
        p.saveLocal();
        this.render();
      };
      const bar = s.createDiv({ cls: "cw-walk-bar" });
      bar.createEl("span", { cls: "cw-hint cw-walk-counts", text: t("counts", { c: src.card.length, z: src.cloze.length }) + (due.length ? t("dueN", { n: due.length }) : "") });
      this.leftEl = bar.createSpan({ cls: "cw-hint cw-left" });
      this.styleBtn = bar.createEl("button", { text: `${walkStyleLabel(normalizeWalkStyle(p.local.walkStyle))} ▾`, cls: "cw-style-btn", attr: { "aria-label": t("walkStyleTip") } });
      this.styleBtn.onclick = (evt) => openWalkStyleMenu(this, evt, today);
      this.wrapBtn = bar.createEl("button", { text: t("wrapUp"), cls: "cw-wrap-btn", attr: { "aria-label": t("wrapUpTip") } });
      this.wrapBtn.setCssStyles({ display: "none" });
      this.wrapBtn.onclick = () => {
        if (this.wrappedUp) {
          this.wrappedUp = false;
          this.render();
        } else this.doWrapUp();
      };
    }
    renderQuickReviewBar(this, s, { pool, todayBiz });
    if (!bypass && p.scheduler.enabled && !lang2) renderPacingSlot(this, s, pool, stale);
    if (!bypass && subs.length && (mode === "main" || subj)) renderSubjectChips(this, s, { subs, mode, paused, pool, since, canDraw });
    if (!bypass && !lang2) renderTypeChips(this, s, { typeRules, typeFilter, pool, since, subj, canDraw });
    const order = [...due], taken = new Set(due);
    const lists = weightedShuffle(Object.keys(src), rand, () => 1).map((k) => shuffle(src[k], rand).filter((x) => !taken.has(x)));
    for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) order.push(l[i]);
    const walkStyle = normalizeWalkStyle(p.local.walkStyle);
    if (walkStyle === "spatial") {
      const can = (it) => !notes || notes.open.has(p.scheduler.noteKey(it));
      const openOrder = order.filter(can), heldOrder = order.filter((it) => !can(it));
      const sortedOpen = buildSpatialWalkOrder(openOrder, (it) => ({
        isDue: dueN.has(p.scheduler.noteKey(it)),
        subject: !it.lang ? p.subjects.of(it) : "",
        typeTag: it.typeTag || ""
      }), subs.map((x) => x.name));
      order.splice(0, order.length, ...sortedOpen, ...heldOrder);
    } else if (p.isPlayMode() && walkStyle !== "standard") {
      const lt = Math.max(0, Number(p.settings.leechThreshold) || 0);
      const leeches = lt > 0 && (walkStyle === "minefield" || walkStyle === "warmup") ? await p.scheduler.leechNoteKeys(lt, walkStyle === "minefield") : /* @__PURE__ */ new Set();
      if (stale()) return;
      const can = (it) => !notes || notes.open.has(p.scheduler.noteKey(it));
      const openOrder = order.filter(can), heldOrder = order.filter((it) => !can(it));
      const needLen = walkStyle === "warmup" || walkStyle === "deep";
      const sortedOpen = sortByWalkStyle(openOrder, walkStyle, (it) => {
        const nk = p.scheduler.noteKey(it);
        return { len: needLen ? plain(cardMd(it.text)).length : 0, at: it.at || 0, isDue: dueN.has(nk), lateTier: notes?.late?.get(nk) || 0, typeTag: it.typeTag || "", isLeech: !!(nk && leeches.has(nk)) };
      });
      order.splice(0, order.length, ...sortedOpen, ...heldOrder);
    } else if (notes) {
      const can = (it) => notes.open.has(p.scheduler.noteKey(it));
      order.splice(0, order.length, ...order.filter(can), ...order.filter((it) => !can(it)));
    }
    if (applyWalkSessionScope(this, s, { order, pool, notes, todayBiz }).handledEmpty) return;
    if (!order.length) {
      const held = allCards(pool).some(inScope);
      renderWalkEmptyState(this, s, { held, lang: lang2, typeFilter, subj, days });
      return;
    }
    if (!this.leftEl) this.leftEl = s.createDiv({ cls: "cw-walk-bar" }).createSpan({ cls: "cw-hint cw-left" });
    this.walkBox = s;
    if (this.targetDay !== today) {
      this.target = 0;
      this.wrappedUp = false;
      this.targetDay = today;
    }
    let batch = order;
    if (!this._mapScope?.bypassGoal) {
      const wantTarget = this.target > 0 ? this.target : p.tracker.goalTarget();
      const left = Math.max(0, wantTarget - p.tracker.goalDone());
      if (!left) {
        this.walkQueue = [];
        this.walkFinished(s);
        return;
      }
      batch = order.slice(0, left);
    }
    this.walkQueue = batch.slice(n);
    for (const it of batch.slice(0, n)) this.walkCard(s, it);
    if (!p.mobile) s.createDiv({ cls: "cw-hint cw-walk-keys", text: t("walkKeysHint") });
    this.updateLeft();
  }
  dismissWalk(c, { skipFlipOut = false } = {}) {
    if (!c.matches(LIVE_SEL)) return;
    const st = c.cwState?.st;
    if (this.isAuditScope() && (st?.audited || st?.answered && st.ease !== 1) && st?.it) {
      const uid = itemUid(st.it);
      if (uid) (this._scopePassed || (this._scopePassed = /* @__PURE__ */ new Set())).add(uid);
    }
    if (st?.answered) {
      this.dropBack();
      (this.history || (this.history = [])).push({ it: st.it, ease: st.ease, label: st.label, undoEntry: st.undoEntry || null });
      if (this.history.length > 80) this.history.splice(0, this.history.length - 80);
      if (this.backBtn) this.backBtn.disabled = false;
    }
    const inFocus = this.focus.focused && c.hasClass("is-focus");
    const boxNow = c.parentElement, wasSelNow = this.selected === c;
    if (!inFocus && wasSelNow && boxNow) {
      const live = [...boxNow.querySelectorAll(LIVE_SEL + ":not(.is-prev)")], curIdx = live.indexOf(c);
      const restNow = live.filter((x) => x !== c);
      const imm = restNow[Math.min(Math.max(0, curIdx), restNow.length - 1)] || null;
      if (imm) this.select(imm, true);
    }
    const finish = () => {
      const box = c.parentElement, wasSel = this.selected === c, at = box ? [...box.querySelectorAll(".cw-walk:not(.is-prev)")].indexOf(c) : -1;
      c.cwState?.dispose?.();
      c.remove();
      const next = box === this.walkBox ? this.walkQueue?.shift() : null;
      if (next) {
        const nc = this.walkCard(box, next);
        const kh = box.querySelector(".cw-walk-keys");
        if (kh) box.insertBefore(nc, kh);
        if (this.plugin.isPlayMode() && this.plugin.settings.fxAnim && !inFocus) FX.cardDeal(nc);
      } else if (box && !box.querySelector(".cw-walk:not(.is-prev)") && box === this.walkBox) this.walkFinished(box);
      this.updateLeft();
      if (wasSel || wasSelNow || inFocus) {
        const rest = box ? [...box.querySelectorAll(LIVE_SEL + ":not(.is-prev)")] : [];
        const to = rest[Math.min(Math.max(0, at), rest.length - 1)];
        if (inFocus && this.focus.focused) {
          if (to) this.focus.focusOn(to, null);
          else this.focus.exit();
        } else if (!this.selected?.isConnected || !this.selected.matches(LIVE_SEL)) this.select(to, true);
      }
    };
    if (inFocus) {
      c.addClass("is-exiting");
      if (!skipFlipOut) this.focus.flipOut(c, 1);
      finish();
    } else collapseCard(c, finish);
  }
  back() {
    const box = this.walkBox, cur = this.focus.focused ? this.contentEl.querySelector(".cw-walk.is-focus:not(.is-exiting)") : this.selected;
    const depth = this.backEls.indexOf(cur) + 1 + 1;
    let c = this.backEls[depth - 1];
    if (!c?.isConnected) {
      const h = this.history || [];
      if (depth > h.length || !box?.isConnected) {
        new import_obsidian29.Notice(t("noPrev"));
        return;
      }
      c = this.walkCard(box, h[h.length - depth], depth);
      const top = [...box.children].find((x) => x !== c && (x.hasClass("cw-walk") || x.hasClass("cw-finish")));
      if (top) box.insertBefore(c, top);
      this.backEls[depth - 1] = c;
      if (!this.focus.focused) glide(c, null, -28);
    }
    if (this.focus.focused) {
      if (c !== cur) {
        this.focus.flipOut(cur, -1);
        this.focus.focusOn(c, null, -1);
      }
    } else this.select(c, true);
  }
  dropBack() {
    for (const e of this.backEls || []) {
      e.cwState?.dispose?.();
      if (e.isConnected) collapseCard(e);
    }
    this.backEls = [];
  }
  restoreUndoneCard(it) {
    if (!it || !this.contentEl?.isConnected || !this.walkBox?.isConnected || this.activeMode === "inbox" || this.activeMode === "tutor") return;
    this.dropBack();
    if (this.finishBox?.isConnected) {
      this.finishBox.remove();
      this.finishBox = null;
    }
    const nc = this.walkCard(this.walkBox, it, 0, { startRevealed: true });
    const firstLive = this.walkBox.querySelector(LIVE_SEL);
    if (firstLive && firstLive !== nc) this.walkBox.insertBefore(nc, firstLive);
    if (this.focus.focused) this.focus.focusOn(nc, null, -1);
    else this.select(nc, true);
    this.updateLeft();
  }
  walkCard(parent, it, depth, opts) {
    return renderWalkCard(this, parent, it, depth, opts);
  }
  recheck() {
    for (const c of this.contentEl.querySelectorAll(LIVE_SEL)) c.cwState?.refill();
  }
};

// src/ui/settings.js
var import_obsidian31 = require("obsidian");

// src/ui/settings-sections.js
var import_obsidian30 = require("obsidian");
function renderCoreSection(ctx) {
  const { p, s, group: group2, text, num, tog, area, save, redisplay, fillSubjBoostRef } = ctx;
  const isAnki = s.schedulerMode === "anki";
  const gCore = group2("core", t("sGrpCore"), true);
  new import_obsidian30.Setting(gCore).setName(t("sSchedMode")).setDesc(t("sSchedModeD")).addDropdown((dd) => {
    dd.addOption("local", t("sSchedLocal")).addOption("anki", t("sSchedAnki")).setValue(isAnki ? "anki" : "local").onChange(async (v) => {
      await p.setSchedulerMode(v);
      redisplay();
    });
  });
  num(gCore, t("sGoal"), "", "reviewGoal");
  num(gCore, t("sCount"), "", "reviewCount");
  new import_obsidian30.Setting(gCore).setName(t("sSimpleRating")).setDesc(t("sSimpleRatingD")).addToggle((x) => x.setValue(!!s.simpleRating).onChange(async (v) => {
    s.simpleRating = v;
    await save();
    p.notify("settings", { renderViews: true });
  }));
  tog(gCore, t("sAutoOpen"), t("sAutoOpenD"), "autoOpen");
  text(gCore, t("sJournal"), t("sJournalD"), "journalFolder");
  text(gCore, t("sExclude"), t("sExcludeD"), "excludeFolders");
  text(gCore, t("sPrivate"), t("sPrivateD"), "privateLinks");
  const subjDesc = getSemanticEmbedder(p) ? `${t("sSubjectsD")} ${t("sSubjectsSemanticD")}` : t("sSubjectsD");
  const subjArea = area(gCore, t("sSubjects"), subjDesc, "subjects", 6);
  subjArea.inputEl.addEventListener("blur", () => fillSubjBoostRef.fn());
  new import_obsidian30.Setting(gCore).setName(t("sSuggest")).setDesc(t("sSuggestD")).addButton((b) => b.setButtonText(t("sSuggestB")).onClick(async () => {
    b.setDisabled(true);
    try {
      const lines = await p.subjects.suggest();
      if (!lines.length) {
        new import_obsidian30.Notice(t("suggestNone"));
        return;
      }
      s.subjects = [String(s.subjects || "").trim(), ...lines].filter(Boolean).join("\n");
      subjArea.setValue(s.subjects);
      await save();
      fillSubjBoostRef.fn();
      new import_obsidian30.Notice(t("suggestAdded", { n: lines.length }));
    } finally {
      b.setDisabled(false);
    }
  }));
}
function renderAudioPlaySection(ctx) {
  const { p, s, group: group2, text, num, tog, save, saveSoon, redisplay } = ctx;
  const gPlay = group2("play", t("sGrpPlay"), true);
  new import_obsidian30.Setting(gPlay).setName(t("sSound")).setDesc(t("sSoundD")).addToggle((x) => {
    x.setValue(s.fxSound !== false).onChange(async (v) => {
      if (p.setSoundEnabled) await p.setSoundEnabled(v);
      else {
        s.fxSound = v;
        await save();
        p.notify?.("sound");
      }
      redisplay();
    });
  });
  if (s.fxSound !== false) {
    const volSetting = new import_obsidian30.Setting(gPlay).setName(`${t("sVol")} (${normalizeVolume(s.fxVolume)}%)`).setDesc(t("sVolD"));
    volSetting.addSlider((sl) => sl.setLimits(0, 100, 5).setValue(normalizeVolume(s.fxVolume)).setDynamicTooltip().onChange((v) => {
      const next = setVolumeState(s, v);
      s.fxVolume = next.fxVolume;
      s.fxSound = next.fxSound;
      volSetting.setName(`${t("sVol")} (${next.fxVolume}%)`);
      p.notify?.("sound");
      saveSoon();
    })).addButton((b) => b.setButtonText(t("sTry")).onClick(() => {
      if (normalizeVolume(s.fxVolume) === 0) return;
      playSoundCue(p, "preview", { forcePlay: !!s.gamifyEnabled });
      if (s.gamifyEnabled && s.fxAnim) FX.burst(b.buttonEl.getBoundingClientRect(), true, false, "good");
    }));
    if (s.gamifyEnabled) {
      new import_obsidian30.Setting(gPlay).setName(t("sFxPack")).setDesc(t("sFxPackD")).addDropdown((dd) => {
        for (const pk of FX_PACKS) dd.addOption(pk, fxPackLabel(pk));
        dd.setValue(normalizeFxPack(s.fxPack)).onChange(async (v) => {
          s.fxPack = normalizeFxPack(v);
          await save();
          playSoundCue(p, "up", { shift: 0, tier: 0, forcePlay: true });
        });
      });
    }
  }
  tog(gPlay, t("sAnim"), t("sAnimD"), "fxAnim");
  new import_obsidian30.Setting(gPlay).setName(t("sUiTheme")).setDesc(t("sUiThemeD")).addDropdown((dd) => {
    for (const th of UI_THEMES) dd.addOption(th, t(th === "cyber" ? "themeCyber" : "themeDefault"));
    dd.setValue(normalizeTheme(s.uiTheme)).onChange(async (v) => {
      if (p.setUiTheme) await p.setUiTheme(v);
      else {
        s.uiTheme = normalizeTheme(v);
        await save();
        p.notify?.("theme");
      }
    });
  });
  new import_obsidian30.Setting(gPlay).setName(t("sGamify")).setDesc(t("sGamifyD")).addToggle((x) => x.setValue(!!s.gamifyEnabled).onChange(async (v) => {
    s.gamifyEnabled = v;
    await save();
    p.notify("settings", { renderViews: true });
    redisplay();
  }));
  if (s.gamifyEnabled) {
    new import_obsidian30.Setting(gPlay).setName(t("sRestPass")).setDesc(t("sRestPassD")).addToggle((x) => x.setValue(!!s.gamifyRestPass).onChange(async (v) => {
      s.gamifyRestPass = v;
      await save();
      p.notify("goal");
    }));
    text(gPlay, t("sInterludeFolder"), t("sInterludeFolderD"), "interludeFolder");
    num(gPlay, t("sInterludeEvery"), t("sInterludeEveryD"), "interludeEvery", 1);
  }
  new import_obsidian30.Setting(gPlay).setName(t("sSwipe")).setDesc(t("sSwipeD")).addDropdown((dd) => {
    for (const m of SWIPE_MODES) dd.addOption(m, swipeModeLabel(m));
    dd.setValue(normalizeSwipeMode(s.swipeGesture)).onChange(async (v) => {
      s.swipeGesture = normalizeSwipeMode(v);
      await save();
      p.views().forEach((vw) => vw.contentEl.toggleClass("cw-swipe-on", isSwipeEnabled(s.swipeGesture, p.mobile)));
    });
  });
  new import_obsidian30.Setting(gPlay).setName(t("sGamepad")).setDesc(t("sGamepadD")).addToggle((x) => x.setValue(!!s.gamepadEnabled).onChange(async (v) => {
    s.gamepadEnabled = v;
    await save();
    p.views().forEach((vw) => vw.gamepad?.sync());
  }));
}
function renderDeltaSection(ctx) {
  const { p, s, group: group2, text, num, area, saveSoon, flushSave, redisplay } = ctx;
  const gDelta = group2("delta", t("sGrpDelta"), !!getInboxDir(p));
  if (!getInboxDir(p) || !String(s.cardTypes || "").trim()) {
    new import_obsidian30.Setting(gDelta).setName(t("sCogPreset")).setDesc(t("sCogPresetD")).addButton((b) => b.setButtonText(t("sCogPresetBtn")).setCta().onClick(async () => {
      await enableDefaultInbox(p, lang());
      p.notify("settings", { renderViews: true, reloadMap: true });
      new import_obsidian30.Notice(t("inboxSetupDone"));
      redisplay();
    }));
  }
  new import_obsidian30.Setting(gDelta).setName(t("sInbox")).setDesc(t("sInboxD")).addText((x) => {
    x.setValue(String(s.inboxFolder ?? "")).onChange((v) => {
      s.inboxFolder = v;
      saveSoon({ pool: true, pulse: true });
    });
    x.inputEl.addEventListener("blur", () => {
      flushSave();
      p.notify("settings", { renderViews: true, reloadMap: true });
    });
  });
  const bwSet = num(gDelta, t("sWeeklyBudget"), t("sWeeklyBudgetD"), "inboxWeeklyBudget", 0);
  bwSet.settingEl.querySelector("input")?.addEventListener("blur", () => {
    flushSave();
    p.notify("settings", { renderViews: true });
  });
  const typeArea = area(gDelta, t("sCardTypes"), t("sCardTypesD"), "cardTypes", 4);
  typeArea.inputEl.addEventListener("change", () => {
    flushSave();
    p.notify("settings", { pool: true, renderViews: true });
  });
  const typeBox = gDelta.createDiv();
  const fillTypeBoost = () => {
    typeBox.empty();
    const rules = parseCardTypes(s.cardTypes);
    if (!rules.length) return;
    new import_obsidian30.Setting(typeBox).setName(t("sTypeBoost")).setDesc(t("sTypeBoostD"));
    for (const r of rules) {
      new import_obsidian30.Setting(typeBox).setName(`${r.name} (${r.tag})`).addText((x) => x.setValue(String(s.typeBoost?.[r.name] ?? 1)).onChange((v) => {
        const n = parseFloat(v);
        if (n >= 0.1) {
          (s.typeBoost || (s.typeBoost = {}))[r.name] = n;
          saveSoon();
        }
      }));
    }
  };
  typeArea.inputEl.addEventListener("blur", fillTypeBoost);
  fillTypeBoost();
  const trigArea = area(gDelta, t("sDeltaTriggers"), t("sDeltaTriggersD"), "deltaCustomTriggers", 3);
  trigArea.inputEl.addEventListener("blur", () => {
    const { invalid } = parseCustomRules(trigArea.getValue(), { allowTag: true });
    if (invalid.length) new import_obsidian30.Notice(t("sDeltaRuleBad", { r: invalid[0] }));
  });
  const igArea = area(gDelta, t("sDeltaIgnore"), t("sDeltaIgnoreD"), "deltaCustomIgnore", 3);
  igArea.inputEl.addEventListener("blur", () => {
    const { invalid } = parseCustomRules(igArea.getValue(), { allowTag: false });
    if (invalid.length) new import_obsidian30.Notice(t("sDeltaRuleBad", { r: invalid[0] }));
  });
  text(gDelta, t("sPromoteTarget"), t("sPromoteTargetD"), "inboxPromoteTarget");
  text(gDelta, t("sInsertBefore"), t("sInsertBeforeD"), "inboxInsertBefore");
  num(gDelta, t("sLeech"), t("sLeechD"), "leechThreshold", 0);
}
function renderTutorSection(ctx) {
  const { p, s, group: group2, save, saveSoon, redisplay } = ctx;
  const gTutor = group2("tutor", t("sGrpTutor"));
  const hasDeck = !!getTutorDelegator(p);
  if (hasDeck) {
    new import_obsidian30.Setting(gTutor).setName(t("sTutorEngine")).setDesc(t("sTutorEngineD")).addDropdown((dd) => {
      for (const eng of TUTOR_ENGINES) dd.addOption(eng, tutorEngineLabel(eng));
      dd.setValue(normalizeTutorEngine(s.tutorEngine)).onChange(async (v) => {
        s.tutorEngine = normalizeTutorEngine(v);
        await save();
        redisplay();
        p.notify("settings", { renderViews: true });
      });
    });
  } else {
    new import_obsidian30.Setting(gTutor).setName(t("sTutorEngine")).setDesc(t("sTutorNoDeckD"));
  }
  if (!hasDeck || normalizeTutorEngine(s.tutorEngine) !== "agent-deck") {
    const prov = normalizeTutorProvider(s.tutorProvider);
    new import_obsidian30.Setting(gTutor).setName(t("sTutorProvider")).addDropdown((dd) => {
      for (const pr of TUTOR_PROVIDERS) dd.addOption(pr, tutorProviderLabel(pr));
      dd.setValue(prov).onChange(async (v) => {
        s.tutorProvider = normalizeTutorProvider(v);
        await save();
        redisplay();
      });
    });
    new import_obsidian30.Setting(gTutor).setName(t("sTutorBaseUrl")).setDesc(t("sTutorBaseUrlD")).addText((x) => {
      x.setPlaceholder(TUTOR_DEFAULTS[prov].url).setValue(String(s.tutorBaseUrl || "")).onChange((v) => {
        s.tutorBaseUrl = v;
        saveSoon();
      });
    });
    new import_obsidian30.Setting(gTutor).setName(t("sTutorModel")).setDesc(t("sTutorModelD")).addText((x) => {
      x.setPlaceholder(TUTOR_DEFAULTS[prov].model).setValue(String(s.tutorModel || "")).onChange((v) => {
        s.tutorModel = v;
        saveSoon();
      });
    });
    new import_obsidian30.Setting(gTutor).setName(t("sTutorApiKey")).setDesc(t("sTutorApiKeyD")).addText((x) => {
      x.inputEl.type = "password";
      x.setValue(String(s.tutorApiKey || "")).onChange((v) => {
        s.tutorApiKey = v;
        saveSoon();
      });
    });
    const tutorTestSet = new import_obsidian30.Setting(gTutor).setName(t("sTutorTest"));
    if (prov === "openai") {
      tutorTestSet.addButton((b) => b.setButtonText(t("sTutorOllamaBtn")).onClick(async () => {
        s.tutorBaseUrl = "http://127.0.0.1:11434/v1";
        if (!String(s.tutorModel || "").trim()) s.tutorModel = "qwen2.5:7b";
        await save();
        new import_obsidian30.Notice(t("sTutorOllamaSet"));
        redisplay();
      }));
    }
    tutorTestSet.addButton((b) => b.setButtonText(t("sTest")).onClick(async () => {
      if (!hasTutorCredentials(s)) {
        tutorTestSet.setDesc(t("tutorNoKey"));
        return;
      }
      b.setDisabled(true);
      const t0 = Date.now();
      try {
        await callTutorLlm(s, "Reply with OK.", [{ role: "user", content: "OK" }]);
        tutorTestSet.setDesc(t("sTestOk", { ms: Date.now() - t0 }));
      } catch (e) {
        tutorTestSet.setDesc(t("sTestFail", { e: shortErr(e) }));
      } finally {
        b.setDisabled(false);
      }
    }));
  }
}
function renderAdvancedSection(ctx) {
  const { p, s, containerEl, group: group2, text, num, tog, area, save, saveSoon, flushSave, fillSubjBoostRef } = ctx;
  const isAnki = s.schedulerMode === "anki";
  const gAdv = group2("adv", t("sGrpAdv"));
  new import_obsidian30.Setting(gAdv).setName(t("sWeight")).setHeading();
  num(gAdv, t("sRecent"), t("sRecentD"), "recentBoost", 1, true);
  num(gAdv, t("sDue"), t("sDueD"), "dueBoost", 1, true);
  area(gAdv, t("sBoost"), t("sBoostD"), "boostLinks", 3);
  num(gAdv, t("sBoostN"), t("sBoostND"), "linkBoost", 1, true);
  const subjBox = gAdv.createDiv();
  fillSubjBoostRef.fn = () => {
    subjBox.empty();
    const subs = p.subjects.list();
    if (!subs.length) return;
    const paused = new Set(Array.isArray(s.pausedSubjects) ? s.pausedSubjects : []);
    new import_obsidian30.Setting(subjBox).setName(t("sSubjB")).setDesc(t("sSubjBD"));
    for (const name of [...subs.map((x) => x.name), t("other")]) {
      new import_obsidian30.Setting(subjBox).setName(name).addText((x) => x.setValue(String(s.subjectBoost?.[name] ?? 1)).onChange((v) => {
        const n = parseFloat(v);
        if (n >= 1) {
          (s.subjectBoost || (s.subjectBoost = {}))[name] = n;
          saveSoon();
        }
      })).addToggle((tg) => tg.setTooltip(t("sSubjPauseTip")).setValue(paused.has(name)).onChange(async (on) => {
        if (on) paused.add(name);
        else paused.delete(name);
        s.pausedSubjects = [...paused];
        await save();
      }));
    }
  };
  fillSubjBoostRef.fn();
  new import_obsidian30.Setting(gAdv).setName(t("sLang")).setHeading();
  text(gAdv, t("sLangP"), t("sLangPD"), "langPattern");
  text(gAdv, t("sLangE"), t("sLangED"), "langExcept");
  tog(gAdv, t("sLangG"), t("sLangGD"), "langGuess");
  text(gAdv, t("sKnow"), t("sKnowD"), "knowledgeFolders");
  if (!isAnki) {
    new import_obsidian30.Setting(gAdv).setName(t("sSched")).setHeading();
    new import_obsidian30.Setting(gAdv).setName(t("sFsrsRet")).setDesc(t("sFsrsRetD")).addText((x) => x.setValue(String(s.fsrsRetention ?? 0.9)).onChange((v) => {
      const n = parseFloat(v);
      if (n >= 0.7 && n <= 0.97) {
        s.fsrsRetention = n;
        saveSoon();
      }
    }));
    num(gAdv, t("sFsrsMax"), "", "fsrsMaxInterval", 1);
    text(gAdv, t("sFsrsLearn"), t("sFsrsLearnD"), "fsrsLearnSteps");
    text(gAdv, t("sFsrsRelearn"), t("sFsrsLearnD"), "fsrsRelearnSteps");
    tog(gAdv, t("sFsrsFuzz"), t("sFsrsFuzzD"), "fsrsFuzz");
    tog(gAdv, t("sFsrsBury"), t("sFsrsBuryD"), "fsrsBurySiblings");
    text(gAdv, t("sFsrsEasyDays"), t("sFsrsEasyDaysD"), "fsrsEasyDays");
    const wArea = area(gAdv, t("sFsrsWeights"), t("sFsrsWeightsD"), "fsrsWeights", 3);
    wArea.inputEl.addEventListener("blur", () => {
      if (!isValidWeightsInput(wArea.getValue())) new import_obsidian30.Notice(t("sFsrsWeightsBad"));
    });
    const swArea = area(gAdv, t("sFsrsSubjWeights"), t("sFsrsSubjWeightsD"), "fsrsSubjectWeights", 3);
    swArea.inputEl.addEventListener("blur", () => {
      if (!isValidSubjectWeightsInput(swArea.getValue())) new import_obsidian30.Notice(t("sFsrsSubjWeightsBad"));
    });
    new import_obsidian30.Setting(gAdv).setName(t("sExportRevlog")).setDesc(t("sExportRevlogD")).addButton((b) => b.setButtonText(t("sExportRevlogB")).onClick(async () => {
      b.setDisabled(true);
      try {
        const res = await p.scheduler.local.exportRevlogCsv();
        if (!res.count) {
          new import_obsidian30.Notice(t("exportRevlogEmpty"));
          return;
        }
        if (!p.mobile && typeof URL?.createObjectURL === "function") {
          const url = URL.createObjectURL(new Blob([res.csv], { type: "text/csv;charset=utf-8" }));
          const a = (containerEl.ownerDocument || document).body.createEl("a", { attr: { href: url, download: `cognitive-map-revlog-${p.tracker.businessDay()}.csv` } });
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1e3);
        }
        new import_obsidian30.Notice(t("exportRevlogOk", res));
      } catch (e) {
        new import_obsidian30.Notice(t("exportRevlogFail", { e: e?.message || e }));
      } finally {
        b.setDisabled(false);
      }
    }));
    if (!p.mobile) {
      new import_obsidian30.Setting(gAdv).setName(t("sImportAnki")).setDesc(t("sImportAnkiD")).addButton((b) => b.setButtonText(t("sImportAnkiB")).onClick(async () => {
        b.setDisabled(true);
        try {
          const res = await p.scheduler.local.importFromAnki();
          new import_obsidian30.Notice(t("importAnkiOk", res));
          p.notify("settings", { renderViews: true, reloadMap: true });
        } catch (e) {
          new import_obsidian30.Notice(t("importAnkiFail", { e: e?.message || e }));
        } finally {
          b.setDisabled(false);
        }
      }));
    }
  } else {
    new import_obsidian30.Setting(gAdv).setName(t("sAnki")).setHeading();
    tog(gAdv, t("sAnkiR"), t("sAnkiRD"), "ankiReview");
    text(gAdv, t("sAnkiUrl"), "", "ankiUrl");
    tog(gAdv, t("sDurChk"), t("sDurChkD"), "durationCheck");
    tog(gAdv, t("sAutoSync"), t("sAutoSyncD"), "ankiAutoSync");
    new import_obsidian30.Setting(gAdv).setName(t("sSync")).setDesc(t("sSyncD")).setHeading();
    text(gAdv, t("sRelayUrl"), t("sRelayUrlD"), "relayUrl");
    new import_obsidian30.Setting(gAdv).setName(t("sRelayTok")).setDesc(t("sRelayTokD")).addText((x) => {
      x.inputEl.type = "password";
      x.setValue(String(s.relayToken || "")).onChange((v) => {
        s.relayToken = v;
        saveSoon({ relay: true });
      });
      x.inputEl.addEventListener("blur", flushSave);
    });
    new import_obsidian30.Setting(gAdv).setName(t("sDevName")).setDesc(t("sDevNameD")).addText((x) => x.setValue(p.local.name).onChange((v) => {
      p.local.name = v.trim() || p.local.name;
      saveSoon({ data: false, local: true });
    }));
    const testBtn = new import_obsidian30.Setting(gAdv).setName(t("sTest"));
    testBtn.addButton((b) => b.setButtonText(t("sTest")).onClick(async () => {
      const t0 = Date.now();
      try {
        await p.sync.relay.run([["PING"]]);
        testBtn.setDesc(t("sTestOk", { ms: Date.now() - t0 }));
        p.sync.syncState = { connecting: true };
        p.sync.poll();
      } catch (e) {
        testBtn.setDesc(t("sTestFail", { e: e.message || e }));
      }
    }));
  }
  tog(gAdv, t("sLog"), t("sLogD"), "reviewLog");
  text(gAdv, t("sLogTpl"), t("sLogTplD", { tpl: t("logTpl") }), "reviewLogTemplate");
}

// src/ui/settings.js
var POOL_DIRTY_KEYS = /* @__PURE__ */ new Set(["journalFolder", "excludeFolders", "privateLinks", "langPattern", "langExcept", "langGuess", "knowledgeFolders"]);
var RELAY_KEYS2 = /* @__PURE__ */ new Set(["relayUrl", "relayToken"]);
var CWSettings = class extends import_obsidian31.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this._openGroups = null;
    this._flushSave = null;
  }
  openGroup(id) {
    if (!this._openGroups) {
      this._openGroups = /* @__PURE__ */ new Set(["core", "play", ...getInboxDir(this.plugin) ? ["delta"] : []]);
    }
    if (id) this._openGroups.add(id);
  }
  hide() {
    this._flushSave?.();
  }
  display() {
    this._flushSave?.();
    const c = this.containerEl;
    c.empty();
    const p = this.plugin, s = p.settings;
    if (!this._openGroups) {
      this._openGroups = /* @__PURE__ */ new Set(["core", "play", ...getInboxDir(p) ? ["delta"] : []]);
    }
    const save = () => p.saveSettings();
    let saveTimer = null, pendingOpts = { pool: false, pulse: false, relay: false, data: false, local: false };
    const flushSave = () => {
      clearTimeout(saveTimer);
      saveTimer = null;
      const { pool, pulse, relay, data, local } = pendingOpts;
      pendingOpts = { pool: false, pulse: false, relay: false, data: false, local: false };
      if (pool) p.notify("settings", { pool: true, pulse });
      if (relay && !p.scheduler.isLocal()) {
        if (p.sync?.relay?.on) p.startSync();
        else {
          p.stopSync();
          p.sync?.stop();
        }
      }
      if (local) p.saveLocal();
      if (data) save();
    };
    this._flushSave = flushSave;
    const saveSoon = (opts = {}) => {
      if (opts.data !== false) pendingOpts.data = true;
      if (opts.local) pendingOpts.local = true;
      if (opts.pool) pendingOpts.pool = true;
      if (opts.pulse) pendingOpts.pulse = true;
      if (opts.relay) pendingOpts.relay = true;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(flushSave, 300);
    };
    const quick = c.createDiv({ cls: "cw-set-quick" });
    quick.createSpan({ cls: "cw-set-quick-label", text: t("sQuickActions") });
    const qBtns = quick.createDiv({ cls: "cw-set-quick-btns" });
    qBtns.createEl("button", { text: t("open") }).onclick = () => p.openView?.(true);
    qBtns.createEl("button", { text: t("mapOpen") }).onclick = () => p.openMap?.();
    const stBtn = qBtns.createEl("button", { text: t("starterCreateBtn"), cls: "mod-cta" });
    stBtn.onclick = async () => {
      if (stBtn.disabled) return;
      stBtn.disabled = true;
      try {
        await createStarterNote(p);
      } finally {
        if (stBtn.isConnected) stBtn.disabled = false;
      }
    };
    const group2 = (id, title, defOpen = false) => {
      const det = c.createEl("details", { cls: "cw-set-group" });
      det.open = this._openGroups ? this._openGroups.has(id) : defOpen;
      det.createEl("summary", { cls: "cw-set-sum", text: title });
      det.addEventListener("toggle", () => {
        if (det.open) this._openGroups.add(id);
        else this._openGroups.delete(id);
      });
      return det.createDiv({ cls: "cw-set-body" });
    };
    const text = (host, name, desc, key) => new import_obsidian31.Setting(host).setName(name).setDesc(desc || "").addText((x) => {
      x.setValue(String(s[key] ?? "")).onChange((v) => {
        s[key] = v;
        saveSoon({ pool: POOL_DIRTY_KEYS.has(key), relay: RELAY_KEYS2.has(key) });
      });
      if (POOL_DIRTY_KEYS.has(key) || RELAY_KEYS2.has(key)) x.inputEl.addEventListener("blur", flushSave);
    });
    const num = (host, name, desc, key, min = 1, float = false) => new import_obsidian31.Setting(host).setName(name).setDesc(desc || "").addText((x) => {
      x.setValue(String(s[key])).onChange((v) => {
        const n = float ? parseFloat(v) : parseInt(v, 10);
        if (Number.isFinite(n) && n >= min) {
          s[key] = n;
          saveSoon();
        }
      });
      x.inputEl.addEventListener("blur", () => {
        x.setValue(String(s[key]));
      });
    });
    const tog = (host, name, desc, key) => new import_obsidian31.Setting(host).setName(name).setDesc(desc || "").addToggle((x) => x.setValue(!!s[key]).onChange(async (v) => {
      s[key] = v;
      if (POOL_DIRTY_KEYS.has(key)) p.notify("settings", { pool: true });
      await save();
    }));
    const area = (host, name, desc, key, rows) => {
      let ta;
      new import_obsidian31.Setting(host).setName(name).setDesc(desc).addTextArea((x) => {
        ta = x;
        x.setValue(String(s[key] ?? "")).onChange((v) => {
          s[key] = v;
          saveSoon();
        });
        x.inputEl.rows = rows;
        x.inputEl.addClass("cw-wide");
      });
      return ta;
    };
    const ctx = {
      p,
      s,
      containerEl: c,
      group: group2,
      text,
      num,
      tog,
      area,
      save,
      saveSoon,
      flushSave,
      redisplay: () => this.display(),
      fillSubjBoostRef: { fn: () => {
      } }
    };
    renderCoreSection(ctx);
    renderAudioPlaySection(ctx);
    renderDeltaSection(ctx);
    renderTutorSection(ctx);
    renderAdvancedSection(ctx);
  }
};

// src/main.js
var CardWalk = class extends import_obsidian32.Plugin {
  async onload() {
    this.mobile = !!import_obsidian32.Platform?.isMobile;
    initI18n(() => obsidian.getLanguage?.() || import_obsidian32.moment.locale() || "en");
    const rawData = await this.loadData();
    const hadAnkiSeconds = !!rawData && Object.prototype.hasOwnProperty.call(rawData, "ankiSeconds");
    this.settings = Object.assign({}, DEFAULTS, rawData);
    if ("ankiSeconds" in this.settings) delete this.settings.ankiSeconds;
    if (hadAnkiSeconds) await this.saveData(this.settings);
    FX.setTheme(this.settings.uiTheme);
    this.local = this.loadLocal();
    this.ankiClient = new AnkiClient(this);
    this.subjects = new SubjectIndex(this);
    this.poolService = new CardPool(this);
    this.tracker = new ReviewTracker(this);
    this.sync = new SyncManager(this);
    this.scheduler = new SchedulerRouter(this);
    this._syncCleanups = [];
    this.ankiOffer = null;
    this.ankiProbed = false;
    this._unloaded = false;
    this._vaultEditRev = 0;
    this.deltaWatcher = createVaultDeltaWatcher(this);
    await this.scheduler.init();
    if (this.mobile && !this.scheduler.isLocal()) this.sync.initMobileSnap();
    this.registerView(MAP_VIEW, (leaf) => new PoolMapView(leaf, this));
    this.addCommand({ id: "open-map", name: t("mapOpen"), callback: () => this.openMap() });
    this.registerView(VIEW, (leaf) => new CardView(leaf, this));
    this.registerHoverLinkSource(VIEW, { display: t("viewTitle"), defaultMod: true });
    this.settingTab = new CWSettings(this.app, this);
    this.addSettingTab(this.settingTab);
    this.addRibbonIcon("layers", t("open"), () => this.openView(true));
    this.addCommand({ id: "open", name: t("open"), callback: () => this.openView(true) });
    this.addCommand({ id: "review-today", name: t("cmdReviewToday"), callback: () => openWalkSession(this, { preset: "today" }) });
    this.addCommand({ id: "review-week", name: t("cmdReviewWeek"), callback: () => openWalkSession(this, { preset: "week" }) });
    this.addCommand({
      id: "sync-now",
      name: t("syncNow"),
      callback: async () => {
        if (this.scheduler.isLocal()) {
          await this.scheduler.flush({ force: true });
          new import_obsidian32.Notice(t("localSaved"));
        } else this.sync.poll(true);
      }
    });
    this.addCommand({
      id: "toggle-play-mode",
      name: t("togglePlayMode"),
      callback: () => {
        if (!this.settings.gamifyEnabled) {
          new import_obsidian32.Notice(t("playModeDisabled"));
          return;
        }
        this.setPlayMode(!this.isPlayMode());
      }
    });
    this.addCommand({
      id: "toggle-sound",
      name: t("toggleSound"),
      callback: () => this.toggleSound({ notice: true })
    });
    this.addCommand({
      id: "toggle-theme",
      name: t("toggleTheme"),
      callback: () => this.toggleUiTheme({ notice: true })
    });
    this.addCommand({
      id: "create-starter-note",
      name: t("cmdCreateStarter"),
      callback: () => createStarterNote(this)
    });
    this.addCommand({
      id: "harvest-delta",
      name: t("harvestCmd"),
      callback: async () => {
        this.local.walkMode = "inbox";
        this.saveLocal();
        await this.openView(true);
        const vw = this.views()[0];
        if (!vw) return;
        if (!getInboxDir(this)) {
          vw.showInboxSetup = true;
          await vw.render();
          return;
        }
        await runHarvestNow(vw);
      }
    });
    const captureEditor = (editor, ctx) => {
      const raw = (editor.getSelection() || "").trim() || editor.getLine(editor.getCursor().line).trim();
      if (!raw) {
        new import_obsidian32.Notice(t("cmdEmptyLine"));
        return null;
      }
      const file = ctx?.file || this.app.workspace.getActiveFile();
      return { raw, src: file ? itemSrcRef({ file, line: editor.getCursor().line }) : "" };
    };
    this.addCommand({
      id: "send-to-tutor",
      name: t("cmdSendTutor"),
      editorCallback: async (editor, ctx) => {
        const cap = captureEditor(editor, ctx);
        if (!cap) return;
        await this.ensureInboxReady();
        const res = await queueTutorItem(this, { text: cap.raw, src: cap.src, reason: t("tutorManualAdd"), todayIso: this.tracker.businessDay() });
        if (res.ok) {
          this._pendingTutorSummary = res.summary;
          commitWithUndo(this, {
            field: "inboxActed",
            msg: t("queuedTutorMsg"),
            undo: res.undo,
            onUndo: () => this.views().forEach((vw) => vw.render())
          });
        } else if ((res.reason === "dupTarget" || res.reason === "harvestDupKey") && res.summary) {
          new import_obsidian32.Notice(t(res.reason, { p: res.targetPath || "" }));
          this._pendingTutorSummary = res.summary;
        } else {
          new import_obsidian32.Notice(t(res.reason, { p: res.targetPath || "" }));
          return;
        }
        this.local.walkMode = "tutor";
        this.saveLocal();
        await this.openView(true);
      }
    });
    this.addCommand({
      id: "send-to-inbox",
      name: t("cmdSendInbox"),
      editorCallback: async (editor, ctx) => {
        const cap = captureEditor(editor, ctx);
        if (!cap) return;
        await this.ensureInboxReady();
        const today = this.tracker.businessDay(), key = deltaKey(`manual
${cap.src}
${cap.raw}`);
        const draft = buildManualInboxDraft(cap.raw, { src: cap.src, todayIso: today, key, reasonLabel: t("manualCapture"), settings: this.settings, langCode: lang() });
        const res = await saveInboxDraft(this, draft, { dateIso: today, key });
        if (!res.ok) {
          new import_obsidian32.Notice(t(res.reason, { p: res.targetPath || "" }));
          return;
        }
        commitWithUndo(this, {
          field: "inboxActed",
          msg: t("harvestSaved", { p: res.path }),
          undo: res.undo,
          mapEvent: { type: "inboxChanged" },
          onUndo: () => this.views().forEach((vw) => vw.render())
        });
        this.local.walkMode = "inbox";
        this.saveLocal();
        await this.openView(true);
      }
    });
    this.app.workspace.onLayoutReady(async () => {
      if (this._unloaded) return;
      this.registerEvent(this.app.vault.on("modify", (f) => this.onVaultDeltaFile(f)));
      this.registerEvent(this.app.vault.on("create", (f) => this.onVaultDeltaFile(f)));
      this.registerEvent(this.app.vault.on("delete", (f) => this.onVaultDeltaFile(f)));
      this.registerEvent(this.app.vault.on("rename", (f, oldPath) => this.onVaultDeltaFile(f, oldPath)));
      const today = todayKey();
      this.pruneDuplicateViews();
      if (this.settings.autoOpen && this.local.lastAutoOpen !== today) {
        this.local.lastAutoOpen = today;
        this.saveLocal();
        await this.openView(false);
      }
      this.startSync();
      this.checkAnkiOffer().catch((e) => console.warn("[card-walk] Anki 探测", e));
      if (!this.mobile) {
        this.classifyTimer = setTimeout(() => this.subjects.classify({ scheduled: true }).catch((e) => console.warn("[card-walk] 归学科", e)), 3e4);
        this.registerInterval(window.setInterval(() => this.subjects.classify({ scheduled: true }).catch((e) => console.warn("[card-walk] 归学科", e)), 30 * 60 * 1e3));
      }
    });
  }
  onVaultDeltaFile(file, oldPath = "") {
    if (file?.path?.endsWith(".md") || oldPath?.endsWith(".md")) this._vaultEditRev = (this._vaultEditRev || 0) + 1;
    this.deltaWatcher?.onFile(file, oldPath);
  }
  notify(kind, opts) {
    return notifyStateChange(this, kind, opts);
  }
  async ensureInboxReady() {
    if (getInboxDir(this)) return;
    await enableDefaultInbox(this, lang());
    new import_obsidian32.Notice(t("inboxSetupDone"));
  }
  onunload() {
    this._unloaded = true;
    clearTimeout(this.classifyTimer);
    this.deltaWatcher?.dispose();
    this.classifyTimer = null;
    this.stopSync();
    this.sync?.stop();
    clearLastUndo();
    stopPendingSounds();
    FX.dispose();
    this.flushPending();
  }
  flushPending() {
    this.ankiClient?.flushPending();
    this.scheduler?.flush().catch((e) => console.warn("[card-walk] flush scheduler", e));
    this.tracker?.flush();
  }
  viewClosed() {
    this.flushPending();
    if (!this.scheduler?.isLocal()) this.sync?.poll();
  }
  startSync() {
    if (this.scheduler?.isLocal() || !this.sync?.relay?.on || this._syncCleanups.length) return;
    const tick = () => this.sync.loopTick();
    let hasWorker = false;
    try {
      const url = URL.createObjectURL(new Blob(["setInterval(() => postMessage(0), 5000)"], { type: "text/javascript" }));
      const w = new Worker(url);
      w.onmessage = tick;
      this._syncCleanups.push(() => {
        w.terminate();
        URL.revokeObjectURL(url);
      });
      hasWorker = true;
    } catch (e) {
      console.warn("[card-walk] Worker 定时器起不来，只用普通定时器", e);
    }
    if (!hasWorker) {
      const iv = window.setInterval(tick, 5e3);
      this._syncCleanups.push(() => window.clearInterval(iv));
    }
    const onVis = () => {
      if (!document.hidden && this.sync?.relay?.on && Date.now() - (this.sync.lastPollAt || 0) >= 3e3) this.sync.poll();
    };
    document.addEventListener("visibilitychange", onVis);
    this._syncCleanups.push(() => document.removeEventListener("visibilitychange", onVis));
    this.sync.poll();
  }
  stopSync() {
    for (const fn of this._syncCleanups.splice(0)) fn();
  }
  async setSchedulerMode(mode) {
    const next = mode === "anki" ? "anki" : "local";
    if (next === "anki") {
      if (this.scheduler.local.saveTimer) await this.scheduler.flush();
      this.settings.schedulerMode = "anki";
      this.settings.ankiPrompt = "accepted";
      this.ankiOffer = null;
      await this.saveData(this.settings);
      if (this.mobile) this.sync.initMobileSnap();
      this.startSync();
    } else {
      this.stopSync();
      this.sync.stop();
      this.settings.schedulerMode = "local";
      if (!this.settings.ankiPrompt) this.settings.ankiPrompt = "dismissed";
      this.ankiOffer = null;
      await this.scheduler.init();
      await this.saveData(this.settings);
    }
    this.views().forEach((vw) => vw.render());
  }
  async dismissAnkiOffer() {
    this.ankiOffer = null;
    this.settings.ankiPrompt = "dismissed";
    await this.saveData(this.settings);
    this.views().forEach((vw) => vw.syncEl && renderSync(vw));
  }
  async checkAnkiOffer() {
    if (this.ankiProbed || !shouldProbeAnki({ mobile: this.mobile, schedulerMode: this.settings.schedulerMode, ankiPrompt: this.settings.ankiPrompt })) return;
    this.ankiProbed = true;
    const live = await this.ankiClient.probeVersion();
    if (this._unloaded || this.settings.schedulerMode === "anki" || this.settings.ankiPrompt) return;
    if (live) {
      this.ankiOffer = "live";
      this.views().forEach((vw) => vw.syncEl && renderSync(vw));
      return;
    }
    const vaultHit = hasAnkiVaultHint({
      manifests: this.app.plugins?.manifests,
      files: this.app.vault.getMarkdownFiles(),
      getCache: (f) => this.app.metadataCache.getFileCache(f),
      relayUrl: this.settings.relayUrl
    });
    if (vaultHit) {
      this.ankiOffer = "vault";
      this.views().forEach((vw) => vw.syncEl && renderSync(vw));
      return;
    }
    this.settings.ankiPrompt = "dismissed";
    await this.saveData(this.settings);
  }
  onGoalMet(goal, views) {
    const now = Date.now();
    for (const v of views) v.lastGoalFxAt = now;
    this.emitMap({ type: "goalMet", goal });
    const bar = views.map((v) => v.goalEl).find((g) => g?.isConnected);
    if (this.settings.fxAnim && bar) {
      const lamp = bar.querySelector(".cw-trail-lamp");
      const anchor = lamp || bar;
      setTimeout(() => {
        if (this._unloaded || !anchor.isConnected) return;
        FX.confetti(anchor.getBoundingClientRect());
        lamp?.animate?.([{ transform: "translate(-50%, -50%) scale(1)" }, { transform: "translate(-50%, -50%) scale(1.85)", offset: 0.35 }, { transform: "translate(-50%, -50%) scale(1)" }], { duration: 420 });
      }, 250);
    }
    playSoundCue(this, "goal", { delayMs: 250 });
    new import_obsidian32.Notice(t("goalDone", { goal }));
  }
  isPlayMode() {
    return resolvePlayMode(this.settings.gamifyEnabled, this.local.playMode);
  }
  setPlayMode(on) {
    this.local.playMode = !!on;
    this.saveLocal();
    for (const v of this.views()) v.applyPlayMode();
    this.emitMap({ type: "playMode", on: this.isPlayMode() });
  }
  recordDayPlay(fn) {
    var _a;
    if (!this.settings.gamifyEnabled) return null;
    const day = this.tracker.businessDay();
    const map = (_a = this.local).dayPlay || (_a.dayPlay = {});
    const entry = ensureDayPlay(map, day, DAY_PLAY_DAYS);
    const res = fn(entry, day);
    this.saveLocal();
    return res;
  }
  async _commitSound(next, notice = false) {
    this.settings.fxSound = next.fxSound;
    this.settings.fxVolume = next.fxVolume;
    if (!next.fxSound) stopPendingSounds();
    await this.saveSettings();
    this.notify("sound");
    if (notice) new import_obsidian32.Notice(next.fxSound ? t("soundOnNotice", { v: next.fxVolume }) : t("soundOffNotice"));
  }
  setSoundEnabled(on, { notice = false } = {}) {
    const nextOn = !!on, cur = normalizeVolume(this.settings.fxVolume);
    return this._commitSound({ fxSound: nextOn, fxVolume: nextOn && cur === 0 ? DEFAULTS.fxVolume : cur }, notice);
  }
  toggleSound({ notice = false } = {}) {
    return this._commitSound(toggleSoundState(this.settings), notice);
  }
  setSoundVolume(vol) {
    return this._commitSound(setVolumeState(this.settings, vol), false);
  }
  async setUiTheme(theme, { notice = false } = {}) {
    const next = normalizeTheme(theme);
    this.settings.uiTheme = next;
    FX.setTheme(next);
    await this.saveSettings();
    this.notify("theme");
    if (notice) new import_obsidian32.Notice(t("themeChanged", { name: t(next === "cyber" ? "themeCyber" : "themeDefault") }));
  }
  toggleUiTheme(opts = {}) {
    return this.setUiTheme(nextTheme(this.settings.uiTheme), opts);
  }
  openSettings(groupId = "") {
    if (groupId) this.settingTab?.openGroup?.(groupId);
    this.app.setting?.open?.();
    this.app.setting?.openTabById?.(this.manifest?.id);
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  lsGet(k) {
    try {
      return this.app.loadLocalStorage ? this.app.loadLocalStorage("card-walk-" + k) : JSON.parse(window.localStorage.getItem("card-walk-" + k) || "null");
    } catch {
      return null;
    }
  }
  lsSet(k, v) {
    try {
      if (this.app.saveLocalStorage) this.app.saveLocalStorage("card-walk-" + k, v);
      else window.localStorage.setItem("card-walk-" + k, JSON.stringify(v));
    } catch (e) {
      console.warn("[card-walk] 本机存储", e);
    }
  }
  loadLocal() {
    const m = this.mobile;
    const l = Object.assign({ goalHist: {}, walkMode: "main", walkRange: "all", walkStyle: "standard", lastAutoOpen: "", mine: [], playMode: null }, this.lsGet("local") || {});
    if (!l.dev) l.dev = (m ? "m-" : "d-") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (!l.name) l.name = m ? import_obsidian32.Platform.isIosApp ? import_obsidian32.Platform.isTablet ? "iPad" : "iPhone" : "Android" : import_obsidian32.Platform.isMacOS ? "Mac" : import_obsidian32.Platform.isWin ? "Windows" : "Linux";
    this.lsSet("local", l);
    return l;
  }
  saveLocal() {
    this.lsSet("local", this.local);
  }
  async openMap() {
    const ws = this.app.workspace;
    let leaf = ws.getLeavesOfType(MAP_VIEW)[0];
    if (!leaf) {
      leaf = ws.getLeaf("tab");
      await leaf.setViewState({ type: MAP_VIEW, active: true });
    } else await leaf.loadIfDeferred?.();
    await ws.revealLeaf(leaf);
    ws.setActiveLeaf(leaf, { focus: true });
  }
  pickViewLeaf(leaves = this.app.workspace.getLeavesOfType(VIEW)) {
    if (!leaves?.length) return null;
    return leaves.find((l) => l.parent?.children?.[l.parent.currentTab] === l || l.tabHeaderEl?.hasClass?.("is-active") || l.view?.containerEl?.isShown?.()) || leaves.find((l) => !l.isDeferred) || leaves[0];
  }
  pruneDuplicateViews() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW);
    if (leaves.length < 2) return;
    const byParent = /* @__PURE__ */ new Map();
    for (const leaf of leaves) {
      const key = leaf.parent || leaf;
      if (!byParent.has(key)) byParent.set(key, []);
      byParent.get(key).push(leaf);
    }
    for (const group2 of byParent.values()) {
      if (group2.length < 2) continue;
      const keep = this.pickViewLeaf(group2);
      for (const leaf of group2) if (leaf !== keep) leaf.detach();
    }
  }
  async openView(reveal) {
    this.pruneDuplicateViews();
    let leaf = this.pickViewLeaf();
    if (!leaf) {
      leaf = this.mobile ? this.app.workspace.getLeaf("tab") : this.app.workspace.getRightLeaf(false);
      await leaf.setViewState({ type: VIEW, active: reveal });
    } else {
      await leaf.loadIfDeferred?.();
      if (leaf.view?.render) await leaf.view.render();
    }
    if (reveal) this.app.workspace.revealLeaf(leaf);
  }
  mapViews() {
    return this.app.workspace.getLeavesOfType(MAP_VIEW).map((l) => l.view).filter((v) => v instanceof PoolMapView);
  }
  emitMap(evt) {
    for (const mv of this.mapViews()) mv.onWalkEvent?.(evt);
  }
  walkFromMap(opts = {}) {
    return openWalkSession(this, opts);
  }
  views() {
    return this.app.workspace.getLeavesOfType(VIEW).map((l) => l.view).filter((v) => v instanceof CardView);
  }
  // 外部插件兼容门面：nautilus-notify 调 anki()，vault-flashcard/verify.sh 读/清 pool 并调 walkPool()
  anki(action, params) {
    return this.ankiClient.anki(action, params);
  }
  get pool() {
    return this.poolService.cache;
  }
  set pool(v) {
    this.poolService.cache = v;
  }
  walkPool() {
    return this.poolService.walk();
  }
};
module.exports = module.exports.default;
