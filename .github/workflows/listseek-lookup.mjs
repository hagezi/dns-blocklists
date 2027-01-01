// Domain check for allowlist and denylist requests.
//
// Reads the domains from the issue form, looks them up on the HaGeZi lists via listseek and posts
// one bot comment (updated in place). For allowlist requests, and for denylist requests in the
// malware category, it also asks security DNS resolvers and threat intel services about the domains
// and sets labels from the result.
//
// Labels it sets: blocked-by-secure-dns, flagged-by-security-vendor, not-listed, and allow / deny plus
// the assignee on requests that came in without them (filed through the API instead of the web form).
// It also sets "already included" on a new malware denylist request whose domains are all on a Threat
// Intelligence Feeds list already, and starts the label reply workflow for it.
// Labels it reads: allow / deny (request type), "waiting for feedback" (scheduled re-check),
// vendor-false-positive (maintainer override, security labels stay off), fixed-pending-release (hands off).
//
// Environment:
//   GITHUB_TOKEN   token with issues: write
//   ISSUE_NUMBER   issue to check on manual runs (workflow_dispatch)
//   ABUSECH_KEY    optional, abuse.ch Auth-Key for URLhaus and ThreatFox
//   VT_KEY         optional, VirusTotal API key (free tier: 4 lookups per minute, 500 per day)
//   NETAPI_KEY     optional, NetAPI token, only raises the rate limit
//   SECDNS=0       switches the security DNS check off
//   NETAPI=0       switches the NetAPI lookup off
//   EDGE_ADS=0     switches the Microsoft Edge abusive ads list off
//   CTI=0          switches the DNSBunker CTI list off
//   TIME_BUDGET_S  overall time budget in seconds, keep it below the job timeout
//   RECHECK_SWEEP=1  scheduled mode: re-checks the open allowlist requests that wait for a block or flag to go away
//   DRY_RUN=1      prints the comment instead of posting it (DRY_OUT=<file> writes it to a file)

import { readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import http2 from "node:http2";
import { domainToASCII, fileURLToPath } from "node:url";

const PAGE = process.env.LISTSEEK_URL || "https://hagezi-mirror.dnsbunker.org/listseek.php";
const GH = process.env.GITHUB_API_URL || "https://api.github.com";
const UA = "hagezi-dns-blocklists-listseek-lookup (+https://github.com/hagezi/dns-blocklists)";
const MARKER = "<!-- listseek-lookup";
const DRY = process.env.DRY_RUN === "1";
const MAX_DOMAINS = 150;     // domains looked up per issue
const BATCH = 50;            // domains per listseek request
const RDAP_MAX = 10;         // no registration lookups above this many domains
const DETAIL_MAX = 20;       // no per-domain details above this many domains
const ROWS_MAX = 12;         // rules shown per domain
const SUMMARY_LISTS = 6;     // list families shown per table cell
const HELD_MAX = 10;         // domains with removal links in the callout, the rest is in the details
const COMMENT_LIMIT = 64000; // GitHub allows 65536 characters per comment
const NEW_DAYS = 30;         // registered within this many days counts as newly registered
const RECHECK_MIN_S = 3600;  // a comment on a flagged issue triggers a new check at most this often
// scheduled re-check: open allowlist requests with a security label that wait for feedback
const WAITING_LABEL = "waiting for feedback";
const SWEEP_MAX = 20;        // issues re-checked per scheduled run
const SWEEP_BUDGET_S = 5400; // no new issue is started after this many seconds
const SWEEP_PAUSE_S = 60;    // pause between issues, keeps VirusTotal's 4 lookups per minute
const SEC_CONFIRM_S = 180;   // a clean DNS result is checked again after this long before a label is dropped
const LIST_CONFIRM_S = 120;  // the lists are looked up again after this long before a request is closed
const CLEARED_MARKER = "<!-- domain-check-cleared -->";

// labels set from the results, created on first use
const LABELS = {
  secureDns: { name: "blocked-by-secure-dns", color: "ff0000", description: "Blocked by at least one security DNS resolver" },
  vendor: { name: "flagged-by-security-vendor", color: "ff8c00", description: "Flagged as malicious by security vendors (VirusTotal, NetAPI)" },
  notListed: { name: "not-listed", color: "bfbfbf", description: "None of the requested domains is on the HaGeZi lists" },
};
// set by the maintainer when the vendors got it wrong: the security labels come off and stay off
const OVERRIDE_LABEL = "vendor-false-positive";
// set by the maintainer once a fix is in, the release workflow closes the issue, so the check keeps its hands off
const FIXED_LABEL = "fixed-pending-release";
// set on a new malware denylist request when every requested domain is on a TIF list already;
// the label reply workflow then answers and closes the issue
const INCLUDED_LABEL = "already included";
const REPLY_WORKFLOW = "label-replies.yml";
// overall time budget, stays below the job's timeout-minutes so a comment still gets written
const DEADLINE = Date.now() + (Number(process.env.TIME_BUDGET_S) || 420) * 1000;
const RESERVE = 45000; // kept free for reading/writing the comment
const left = () => DEADLINE - Date.now();

const REPORTED = {
  "multi light": ["light"],
  "multi normal": ["multi"],
  "multi pro": ["pro"],
  "multi pro mini": ["pro.mini"],
  "multi pro++": ["pro.plus"],
  "multi pro++ mini": ["pro.plus.mini"],
  "multi ultimate": ["ultimate"],
  "multi ultimate mini": ["ultimate.mini"],
  "fake": ["fake"],
  "pop-up ads": ["popupads"],
  "threat intelligence feeds": ["tif"],
  "threat intelligence feeds medium": ["tif.medium"],
  "threat intelligence feeds mini": ["tif.mini"],
  "threat intelligence feeds ips": ["tif-ips"],
  "doh/vpn/tor/proxy bypass": ["doh-vpn-proxy-bypass"],
  "doh bypass": ["doh", "doh.top"],
  "doh bypass ips": ["doh-ips"],
  "safesearch not supported": ["nosafesearch"],
  "dynamic dns": ["dyndns"],
  "badware hoster": ["hoster"],
  "most abused tlds": ["spam-tlds*"],
  "anti piracy": ["anti.piracy"],
  "gambling": ["gambling*"],
  "social networks": ["social"],
  "nsfw": ["nsfw"],
  "native tracker": ["native.*"],
  "referral": ["blocklist-referral-native", "whitelist-referral*"],
  "url shortener": ["urlshortener", "whitelist-urlshortener"],
};

// template entries without a list listseek can search, they are left out instead of shown as "not mapped"
const REPORTED_IGNORE = new Set(["dns rebind protection"]);

const SKIP = new Set(["0.0.0.0", "127.0.0.1", "::", "::1", "localhost"]);
const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?$/;
const IPV6 = /^[0-9a-f]*:[0-9a-f]*:[0-9a-f:.]*(?:\/\d{1,3})?$/i;
const LABEL = "(?:\\*|[\\p{L}\\p{N}_](?:[\\p{L}\\p{N}_-]*[\\p{L}\\p{N}_])?)";
const DOMAIN = new RegExp(`^${LABEL}(?:\\.${LABEL})+$`, "u");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lc = (s) => String(s ?? "").toLowerCase();
const uniq = (a) => [...new Set(a)];
const now = () => Math.floor(Date.now() / 1000);
const day = (ts) => new Date(ts * 1000).toISOString().slice(0, 10);
const stamp = (ts) => new Date(ts * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC";
const clean = (s) => String(s ?? "").replace(/[\p{Cc}\p{Cf}]+/gu, " ");
const code = (s) => "`" + clean(s).replace(/`/g, "'").trim() + "`";
const cell = (s) => String(s).replace(/\|/g, "\\|");
const plain = (s, n = 80) => clean(s).replace(/[^\p{L}\p{N} .,&'()+\/-]/gu, "").replace(/\s+/g, " ").trim().slice(0, n);
const hostName = (s) => lc(s).replace(/[^a-z0-9.-]/g, "");
const isNrd = (stem) => /^(nrd|dga)/i.test(stem);
const specMatch = (spec, stem) => (spec.endsWith("*") ? stem.startsWith(spec.slice(0, -1)) : stem === spec);
const short = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + "…" : String(s));
const statusName = (s) => (s === "Dead" ? "Dead (no DNS)" : s);
const lookupUrl = (items) => `${PAGE}?domains=${encodeURIComponent(items.join("\n"))}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const labelNames = (issue) => (issue.labels ?? []).map((l) => lc(typeof l === "string" ? l : l.name));
const log = (s) => console.log(s);
// workflow commands need %, CR and LF escaped, otherwise multi-line messages break
const cmd = (s) => String(s).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
const warn = (s) => console.log(`::warning::${cmd(s)}`);

function age(ts) {
  const d = Math.floor((now() - ts) / 86400);
  if (d < 1) return "today";
  if (d < 60) return `${d} day${d === 1 ? "" : "s"} ago`;
  const m = Math.floor(d / 30.44);
  if (m < 24) return `${m} months ago`;
  return `${Math.floor(d / 365.25)} years ago`;
}

async function gh(method, path, body) {
  const headers = { accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": UA };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  if (body) headers["content-type"] = "application/json";
  // POST is only retried when GitHub certainly did not process it (rate limit),
  // otherwise a lost response could lead to a duplicate comment
  const safe = method !== "POST";
  let last = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(GH + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30000),
      });
      if (res.ok) return res.status === 204 ? null : res.json();
      last = `${res.status} ${(await res.text()).slice(0, 300)}`;
      const limited = res.status === 429 || (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0");
      if (!limited && !(safe && res.status >= 500)) break;
    } catch (e) {
      last = e.message;
      if (!safe) break;
    }
    if (attempt < 3) await sleep(5000 * attempt);
  }
  throw new Error(`GitHub ${method} ${path}: ${last}`);
}

async function listseek(params, { attempts = 4, timeout = 90000 } = {}) {
  const url = `${PAGE}?${new URLSearchParams({ api: "1", ...params })}`;
  let last = "";
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let wait = 5 * attempt;
    const budget = left() - RESERVE;
    if (budget < 10000) {
      last = last || "time budget used up";
      break;
    }
    try {
      const res = await fetch(url, {
        headers: { accept: "application/json", "user-agent": UA },
        signal: AbortSignal.timeout(Math.min(timeout, budget)),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && !data.error) return data;
      last = `${res.status} ${data?.error ?? ""}`.trim();
      if (res.status !== 429 && res.status < 500) break;
      wait = Number(res.headers.get("retry-after")) || (res.status === 429 ? 60 : wait);
    } catch (e) {
      last = e.message;
    }
    if (attempt < attempts) {
      const ms = Math.min(wait, 90) * 1000;
      if (left() - RESERVE - ms < 10000) break;
      await sleep(ms);
    }
  }
  throw new Error(`listseek ${params.rdap ? "RDAP" : "search"} failed: ${last}`);
}

// headings inside code fences are ignored, so a "# comment" line in the
// domain field (hosts file style) does not cut the field short
function sections(body) {
  const heads = [];
  let fence = null;
  let pos = 0;
  for (const line of body.split("\n")) {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
    } else if (!fence) {
      const m = line.match(/^#{1,6}[ \t]+(.+?)[ \t#]*$/);
      if (m) heads.push({ title: m[1].trim(), start: pos, end: pos + line.length });
    }
    pos += line.length + 1;
  }
  return heads.map((h, i) => [h.title, body.slice(h.end, i + 1 < heads.length ? heads[i + 1].start : body.length).trim()]);
}

function hostOf(token) {
  let h = token
    .replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, ".")
    .replace(/^h[tx]{2}ps?(?:\[:\]|:)\/\//i, "")
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, "")
    .replace(/^(?:@@)?\|\|/, "");
  if (IPV4.test(h) || IPV6.test(h)) return lc(h);
  h = h.split(/[\/?#^$]/)[0].replace(/^[^@]*@/, "");
  if (/^\[[0-9a-f:]+\]/i.test(h)) h = h.slice(1, h.indexOf("]"));
  else if ((h.match(/:/g) ?? []).length === 1) h = h.split(":")[0];
  return lc(h).replace(/\.+$/, "");
}

function candidate(h) {
  if (!h || h.length > 253 || SKIP.has(h)) return false;
  if (IPV4.test(h) || IPV6.test(h)) return true;
  if (!DOMAIN.test(h)) return false;
  const tld = h.slice(h.lastIndexOf(".") + 1);
  return tld === "*" || (tld.length >= 2 && !/^\d+$/.test(tld));
}

function extract(text) {
  // refang before splitting, so "evil [.] com", "evil\.com" and "host[:]8080" survive
  const src = String(text ?? "")
    .replace(/^\s*```.*$/gm, " ")
    .replace(/_No response_/gi, " ")
    .replace(/[ \t]*[[({][ \t]*(?:\.|dot)[ \t]*[\])}][ \t]*/gi, ".")
    .replace(/\\\./g, ".")
    .replace(/\[:\/\/\]|\(:\/\/\)/g, "://")
    .replace(/\[:\]|\(:\)/g, ":");
  const seen = new Set();
  const out = [];
  for (const part of src.split(/[\s,;]+/)) {
    const token = part.replace(/^[("'`<{]+|[)"'`>}:!?.]+$/g, "").replace(/^\[(?!\.\])|(?<!\[\.)\]$/g, "");
    const h = hostOf(token);
    if (!candidate(h) || seen.has(h)) continue;
    seen.add(h);
    out.push(h);
  }
  return out;
}

function parseIssue(issue) {
  const body = String(issue.body ?? "").replace(/\r\n?/g, "\n");
  const sec = sections(body);
  const labels = labelNames(issue);
  const field = sec.find(([h]) => /^which domain\(s\)/i.test(h));
  let kind = null;
  if (field) kind = /unblock|allow/i.test(field[0]) ? "allow" : "deny";
  else if (labels.includes("allow")) kind = "allow";
  else if (labels.includes("deny")) kind = "deny";
  if (!kind) return null;
  const listField = sec.find(([h]) => /^which blocklist\(s\)/i.test(h))?.[1] ?? "";
  const reported = /^_no response_$/i.test(listField)
    ? []
    : uniq(listField.split(/,\s*|\n+/).map((s) => s.trim().replace(/^[-*+][ \t]+(?:\[[ xX]\][ \t]+)?/, "").trim()).filter(Boolean)).slice(0, 30);
  const domains = extract(field ? field[1] : issue.title);
  if (!field && domains.length === 0) return null;
  // no form fields (e.g. filed as a question and labelled deny by hand): look for the category in the whole text
  const category = sec.find(([h]) => /^which category/i.test(h))?.[1] ?? (field ? "" : `${issue.title}\n${body}`);
  return { kind, domains, reported, category };
}

async function findComment(repo, number) {
  for (let page = 1; page <= 30; page++) {
    const list = await gh("GET", `/repos/${repo}/issues/${number}/comments?per_page=100&page=${page}`);
    const hit = list.find((c) => c.user?.type === "Bot" && String(c.body ?? "").startsWith(MARKER));
    if (hit) return hit;
    if (list.length < 100) return null;
  }
  return null;
}

async function lookup(domains) {
  const out = { lists: {}, queried: 0, missing: new Set(), failed: new Set(), partial: false, stale: 0, invalid: 0, results: new Map() };
  for (let i = 0; i < domains.length; i += BATCH) {
    const d = await listseek({ domains: domains.slice(i, i + BATCH).join("\n"), nrd_dga: "1" });
    Object.assign(out.lists, d.lists ?? {});
    out.queried = Math.max(out.queried, d.queried ?? 0);
    (d.missing ?? []).forEach((x) => out.missing.add(x));
    (d.failed ?? []).forEach((x) => out.failed.add(x));
    out.partial ||= Boolean(d.partial);
    out.stale = Math.max(out.stale, d.stale ?? 0);
    out.invalid += d.invalid ?? 0;
    for (const r of d.results ?? []) if (!out.results.has(r.display)) out.results.set(r.display, r);
  }
  out.results = [...out.results.values()];
  return out;
}

const isAddress = (r) => Boolean(r.cidr) || IPV4.test(r.core) || String(r.core).includes(":");

async function registrations(results) {
  const map = new Map();
  const targets = results.filter((r) => !isAddress(r) && !String(r.display).includes("*"));
  if (targets.length === 0 || targets.length > RDAP_MAX) return null;
  for (const r of targets) {
    // RDAP is a nice-to-have, never let it eat the time the comment needs
    if (left() - RESERVE < 30000) {
      warn("time budget low, remaining RDAP lookups skipped");
      map.set(r.id, null);
      continue;
    }
    const core = lc(r.core);
    const known = [...map.values()].find((x) => x?.name && (core === lc(x.name) || core.endsWith("." + lc(x.name))));
    if (known) {
      map.set(r.id, known);
      continue;
    }
    try {
      map.set(r.id, (await listseek({ rdap: r.core }, { attempts: 2, timeout: 25000 })).rdap ?? null);
    } catch (e) {
      warn(e.message);
      map.set(r.id, null);
    }
  }
  return map;
}

// ---------- security DNS check (allowlist requests, denylist requests in the malware category) ----------
// Asks security resolvers via DoH whether they block a domain. Quad9 needs HTTP/2
// for DoH, the built-in fetch only speaks HTTP/1.1, so this uses node:http2 directly.
const SECDNS = process.env.SECDNS !== "0";
const SEC_DENY_CATEGORY = /malware|badware|phishing|scam/i;
const SEC_MAX = 50;      // domains checked per issue
const SEC_PAR = 5;       // domains checked in parallel
const SEC_TIMEOUT = 8000;
const SEC_EDE = new Set([4, 15, 16, 17]); // Extended DNS Errors: Forged Answer, Blocked, Censored, Filtered
// Umbrella block page IPs that count as a security block, same as checkSec.sh
// (.104 domain list, .106 content and .110 are not security verdicts and are ignored)
const UMBRELLA = { "146.112.61.105": "C&C", "146.112.61.107": "malware", "146.112.61.108": "phishing" };
// base = unfiltered resolver used to tell a block from a domain that really does not exist
const SEC_RESOLVERS = [
  { name: "Quad9", url: "https://dns.quad9.net/dns-query", base: "https://dns10.quad9.net/dns-query", quad9: true,
    report: (d) => `https://quad9.net/result/?url=${encodeURIComponent(d)}#domain-tester` },
  { name: "Cloudflare", url: "https://security.cloudflare-dns.com/dns-query", base: "https://cloudflare-dns.com/dns-query",
    // feedback page shows the categorization and has the form to dispute it
    report: (d) => `https://radar.cloudflare.com/domains/feedback/${encodeURIComponent(d)}` },
  // DNS4EU (Whalebone) answers blocked domains with the IP of its warning page instead of NXDOMAIN
  { name: "DNS4EU", url: "https://protective.joindns4.eu/dns-query", base: "https://unfiltered.joindns4.eu/dns-query",
    blockIps: new Set(["51.15.69.11"]),
    report: () => "https://joindns4.eu/for-public#report-a-site" },
  { name: "Umbrella", url: "https://doh.opendns.com/dns-query", base: "https://cloudflare-dns.com/dns-query",
    // Umbrella security categories are disputed via a Talos web reputation ticket
    report: (d) => `https://talosintelligence.com/reputation_center/web_reputation?domain=${encodeURIComponent(d)}&type=domain` },
  // CleanBrowsing security filter (phishing, spam and malicious domains) blocks with NXDOMAIN and has no unfiltered sibling
  { name: "CleanBrowsing", url: "https://doh.cleanbrowsing.org/doh/security-filter/", base: "https://cloudflare-dns.com/dns-query",
    // Categorify is CleanBrowsing's lookup tool, it shows the categories and takes recategorization requests
    report: (d) => `https://categorify.org/?website=${encodeURIComponent(d)}` },
];

// "*.example.com" is checked as example.com, resolvers and threat intel only know real names.
// Other patterns (ads*.example.com), IPs and bare TLDs (*.cc) are skipped.
const secHosts = (domains) =>
  uniq(domains.map((d) => (d.startsWith("*.") ? d.slice(2) : d)))
    .filter((d) => !d.includes("*") && !IPV4.test(d) && !d.includes(":") && d.includes("."));

function dnsQuery(name) {
  const parts = [Buffer.from([0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1])]; // id 0 (RFC 8484), RD, 1 question, 1 additional
  for (const label of name.split(".")) {
    const b = Buffer.from(label, "ascii");
    if (b.length === 0 || b.length > 63) throw new Error("invalid label");
    parts.push(Buffer.from([b.length]), b);
  }
  parts.push(Buffer.from([0, 0, 1, 0, 1]));                     // root, QTYPE A, QCLASS IN
  parts.push(Buffer.from([0, 0, 41, 0x10, 0, 0, 0, 0, 0, 0, 0])); // EDNS OPT, 4096 bytes, so we get EDE back
  return Buffer.concat(parts);
}

function skipName(b, o) {
  for (let n = 0; n < 128; n++) {
    const l = b[o];
    if (l === undefined) throw new Error("truncated answer");
    if (l === 0) return o + 1;
    if ((l & 0xc0) === 0xc0) return o + 2;
    o += l + 1;
  }
  throw new Error("invalid name");
}

function dnsParse(b) {
  if (b.length < 12) throw new Error("short answer");
  const rcode = b[3] & 15;
  const [qd, an, ns, ar] = [4, 6, 8, 10].map((i) => b.readUInt16BE(i));
  let o = 12;
  for (let i = 0; i < qd; i++) o = skipName(b, o) + 4;
  const ips = [];
  const ede = [];
  for (let i = 0; i < an + ns + ar; i++) {
    o = skipName(b, o);
    const type = b.readUInt16BE(o);
    const len = b.readUInt16BE(o + 8);
    const d = o + 10;
    if (d + len > b.length) throw new Error("truncated answer");
    if (i < an && type === 1 && len === 4) ips.push([...b.subarray(d, d + 4)].join("."));
    if (type === 41) {
      for (let p = d; p + 4 <= d + len; ) {
        const c = b.readUInt16BE(p);
        const l = b.readUInt16BE(p + 2);
        if (c === 15 && l >= 2) ede.push(b.readUInt16BE(p + 4));
        p += 4 + l;
      }
    }
    o = d + len;
  }
  return { rcode, ns, ips, ede };
}

const h2sessions = new Map();
function h2session(origin) {
  let s = h2sessions.get(origin);
  if (!s || s.closed || s.destroyed) {
    s = http2.connect(origin);
    s.on("error", () => h2sessions.delete(origin));
    s.on("close", () => h2sessions.delete(origin));
    h2sessions.set(origin, s);
  }
  return s;
}
function h2close() {
  for (const s of h2sessions.values()) s.close();
  h2sessions.clear();
}

function h2post(url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    let req;
    const timer = setTimeout(() => {
      req?.close(http2.constants.NGHTTP2_CANCEL);
      reject(new Error("timeout"));
    }, SEC_TIMEOUT);
    try {
      req = h2session(u.origin).request({
        ":method": "POST", ":path": u.pathname + u.search,
        "content-type": "application/dns-message", accept: "application/dns-message",
        "user-agent": UA, "content-length": body.length,
      });
    } catch (e) {
      clearTimeout(timer);
      return reject(e);
    }
    let status = 0;
    const chunks = [];
    req.on("response", (h) => { status = h[":status"]; });
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      clearTimeout(timer);
      status === 200 ? resolve(Buffer.concat(chunks)) : reject(new Error(`HTTP ${status}`));
    });
    req.on("error", (e) => { clearTimeout(timer); reject(e); });
    req.end(body);
  });
}

async function doh(url, name) {
  let last = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return dnsParse(await h2post(url, dnsQuery(name)));
    } catch (e) {
      last = e.message;
      if (attempt < 2) await sleep(1000);
    }
  }
  return { error: last };
}

// ok = resolves, blocked, nx = does not exist anywhere, error = no usable answer
function verdict(r, f, base) {
  if (!f || f.error) return { state: "error" };
  if (f.ede.some((c) => SEC_EDE.has(c))) return { state: "blocked" };
  const umb = f.ips.find((ip) => ip in UMBRELLA);
  if (umb) return { state: "blocked", reason: UMBRELLA[umb] };
  const baseOk = base && !base.error;
  if (f.ips.includes("0.0.0.0") && !(baseOk && base.ips.includes("0.0.0.0"))) return { state: "blocked" };
  // known block page IPs; if the unfiltered sibling returns the same IP it's a court-ordered block on all variants, not a security block
  if (r.blockIps && f.ips.some((ip) => r.blockIps.has(ip)) && !(baseOk && base.ips.some((ip) => r.blockIps.has(ip)))) return { state: "blocked" };
  if (f.rcode === 0 && f.ips.length) return { state: "ok" };
  if (f.rcode === 3) {
    // Quad9 documents it: NXDOMAIN with an empty authority section is a block
    if (r.quad9) return { state: f.ns === 0 ? "blocked" : "nx" };
    if (baseOk && base.rcode === 0) return { state: "blocked" };
    if (baseOk && base.rcode === 3) return { state: "nx" };
    return { state: "error" };
  }
  if (f.rcode === 0) {
    // NODATA while the unfiltered resolver has addresses: answer was stripped
    return baseOk && base.ips.length ? { state: "blocked" } : { state: "ok" };
  }
  return { state: "error" }; // SERVFAIL, REFUSED, ...
}

async function checkDomain(display) {
  const ascii = domainToASCII(display);
  if (!ascii) return { domain: display, results: SEC_RESOLVERS.map(() => ({ state: "error" })) };
  const bases = uniq(SEC_RESOLVERS.map((r) => r.base));
  const [baseAnswers, answers] = await Promise.all([
    Promise.all(bases.map((u) => doh(u, ascii))),
    Promise.all(SEC_RESOLVERS.map((r) => doh(r.url, ascii))),
  ]);
  const byBase = new Map(bases.map((u, i) => [u, baseAnswers[i]]));
  const results = SEC_RESOLVERS.map((r, i) => verdict(r, answers[i], byBase.get(r.base)));
  // block page IPs can change: if a resolver with known block IPs answers something completely different
  // from its unfiltered sibling, say so in the log, so a new block page IP gets noticed
  SEC_RESOLVERS.forEach((r, i) => {
    const f = answers[i];
    const b = byBase.get(r.base);
    if (r.blockIps && results[i].state === "ok" && f?.ips?.length && b?.ips?.length && !f.ips.some((ip) => b.ips.includes(ip))) {
      warn(`${r.name} answered ${f.ips.join(", ")} for ${ascii}, its unfiltered resolver ${b.ips.join(", ")}. If that is a block page IP, add it to blockIps.`);
    }
  });
  return { domain: display, results };
}

async function securityCheck(domains) {
  const names = secHosts(domains);
  const todo = names.slice(0, SEC_MAX);
  if (todo.length === 0) return null;
  const rows = [];
  try {
    for (let i = 0; i < todo.length; i += SEC_PAR) {
      if (left() - RESERVE < 20000) {
        warn("time budget low, security DNS check cut short");
        break;
      }
      rows.push(...(await Promise.all(todo.slice(i, i + SEC_PAR).map(checkDomain))));
    }
  } finally {
    h2close();
  }
  const states = rows.flatMap((r) => r.results.map((x) => x.state));
  return {
    rows,
    total: names.length,
    blocked: states.includes("blocked"),
    complete: rows.length === names.length && !states.includes("error"),
  };
}

// ---------- threat intel APIs (optional, only with keys as repo secrets) ----------
// ABUSECH_KEY: free Auth-Key from auth.abuse.ch, used for URLhaus and ThreatFox
// VT_KEY: free VirusTotal key, public API allows 4 lookups per minute and 500 per day
const ABUSECH_KEY = process.env.ABUSECH_KEY || "";
const VT_KEY = process.env.VT_KEY || "";
const VT_MAX = 8;         // domains looked up on VirusTotal per issue
const VT_FLAG_MIN = 1;    // malicious verdicts that count as "flagged"
const INTEL_PAR = 3;      // abuse.ch lookups in parallel
const INTEL_TIMEOUT = 20000;
const NO_RESULT = new Set(["no_result", "no_results"]);
const warned = new Set();
function keyCheck(service, status) {
  // a rejected key shows up as ❔ in the table, the log says why
  if ((status === 401 || status === 403) && !warned.has(service)) {
    warned.add(service);
    warn(`${service} rejected the API key (HTTP ${status}), check the repository secret`);
  }
}

async function apiJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { accept: "application/json", "user-agent": UA, ...(opts.headers ?? {}) },
    signal: AbortSignal.timeout(Math.max(5000, Math.min(INTEL_TIMEOUT, left() - RESERVE))),
  });
  return { status: res.status, retryAfter: res.headers.get("retry-after"), data: await res.json().catch(() => null) };
}

// one more try after a rate limit, a server error or a network error
async function apiJsonRetry(url, opts) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await apiJson(url, opts);
      if (res.status !== 429 && res.status < 500) return res;
    } catch (e) {
      if (attempt >= 2) throw e;
    }
    if (attempt >= 2) return res;
    const wait = Math.min(Number(res?.retryAfter) || 5, 30) * 1000;
    if (left() - RESERVE - wait < 20000) return res ?? { status: 0, data: null };
    await sleep(wait);
  }
}

async function urlhausHost(d) {
  const { status, data } = await apiJsonRetry("https://urlhaus-api.abuse.ch/v1/host/", {
    method: "POST",
    headers: { "Auth-Key": ABUSECH_KEY, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ host: d }).toString(),
  });
  keyCheck("URLhaus", status);
  if (status !== 200 || !data) return { state: "error" };
  if (NO_RESULT.has(data.query_status)) return { state: "clean" };
  if (data.query_status !== "ok") return { state: "error" };
  const urls = Array.isArray(data.urls) ? data.urls : [];
  const count = Number(data.url_count) || urls.length;
  // URLhaus reports the Spamhaus DBL and SURBL status of hosts it knows
  const dbl = Boolean(data.blacklists?.spamhaus_dbl) && data.blacklists.spamhaus_dbl !== "not listed";
  const surbl = data.blacklists?.surbl === "listed";
  if (!count && !dbl && !surbl) return { state: "clean" };
  return { state: "hit", count, online: urls.filter((u) => u.url_status === "online").length, dbl, surbl, link: `https://urlhaus.abuse.ch/host/${encodeURIComponent(d)}/` };
}

function iocHost(ioc, type) {
  if (type === "domain") return lc(ioc);
  if (type === "url") {
    try {
      return lc(new URL(String(ioc)).hostname);
    } catch {
      return null;
    }
  }
  return null; // ip:port and hashes don't belong to a domain
}

async function threatfox(d) {
  // wildcard search also finds URL IOCs on the domain, the hits are filtered to the domain and its subdomains
  const { status, data } = await apiJsonRetry("https://threatfox-api.abuse.ch/api/v1/", {
    method: "POST",
    headers: { "Auth-Key": ABUSECH_KEY, "content-type": "application/json" },
    body: JSON.stringify({ query: "search_ioc", search_term: d }),
  });
  keyCheck("ThreatFox", status);
  if (status !== 200 || !data) return { state: "error" };
  if (NO_RESULT.has(data.query_status)) return { state: "clean" };
  if (data.query_status !== "ok" || !Array.isArray(data.data)) return { state: "error" };
  const hits = data.data.filter((x) => {
    const h = iocHost(x.ioc, x.ioc_type);
    return h && (h === d || h.endsWith("." + d));
  });
  if (!hits.length) return { state: "clean" };
  const families = uniq(hits.map((x) => plain(x.malware_printable || x.threat_type || "", 30)).filter(Boolean)).slice(0, 3);
  return { state: "hit", count: hits.length, families, link: `https://threatfox.abuse.ch/ioc/${Number(hits[0].id)}/` };
}

// NetAPI compromised-check: free, works without a key (30/min, 1000/day), a key raises it to 60/min, 5000/day.
// Data is CC BY 4.0, the legend credits NetAPI. NETAPI=0 switches it off.
const NETAPI = process.env.NETAPI !== "0";
const NETAPI_KEY = process.env.NETAPI_KEY || "";
const NETAPI_MAX = 30;

async function netapi(d) {
  const { status, data } = await apiJsonRetry(`https://netapi.com/api-json/?method=compromised-check&value=${encodeURIComponent(d)}`, {
    headers: NETAPI_KEY ? { authorization: `Bearer ${NETAPI_KEY}` } : {},
  });
  keyCheck("NetAPI", status);
  const x = data?.result ?? data?.data ?? data;
  if (status !== 200 || !x || typeof x !== "object") return { state: "error" };
  // only link to netapi.com, never to whatever URL the answer carries
  const page = typeof x.lists?.page === "string" && x.lists.page.startsWith("https://netapi.com/") ? x.lists.page : "https://netapi.com/compromised-urls/";
  const matched = x.matched_value ? hostName(x.matched_value) : null;
  if (x.listed_now === true) return { state: "hit", type: plain(x.threat_type || x.block_reason || "", 30), matched: matched && matched !== d ? matched : null, link: page };
  if (x.listed_ever === true) return { state: "past", link: page };
  if (x.listed_now === false) return { state: "clean" };
  return { state: "error" };
}

// Microsoft Edge's list of sites with abusive ads (Edge blocks the ads on these sites). Allowlist
// requests only, as a hint why a domain may be listed. It is no malware verdict and sets no label.
// The endpoint is undocumented, so anything unexpected just skips the check.
const EDGE_ADS = process.env.EDGE_ADS !== "0";
const EDGE_ADS_URL = "https://edge.microsoft.com/abusiveadblocking/api/v1/blocklist";

async function edgeAdsList() {
  const { status, data } = await apiJsonRetry(EDGE_ADS_URL);
  const sites = data?.sites;
  if (status !== 200 || !Array.isArray(sites) || sites.length === 0) throw new Error(`HTTP ${status}, no site list in the answer`);
  return new Set(sites.map((x) => hostName(x?.url)).filter((h) => h.includes(".")));
}

// the domain itself or one of its parent domains is on the list
function hostOnList(list, d) {
  const labels = d.split(".");
  for (let i = 0; i <= labels.length - 2; i++) {
    const host = labels.slice(i).join(".");
    if (list.has(host)) return { state: "hit", matched: host === d ? null : host };
  }
  return { state: "clean" };
}

// DNSBunker CTI: a verified list of active malicious domains. A hit is shown as a hint only and sets
// no label. On allowlist requests it links to the list's issue tracker and pings the list's account.
// There is no lookup API, so the whole file is loaded. The scheduled run downloads it once (CTI_FILE).
const CTI = process.env.CTI !== "0";
const CTI_URL = "https://raw.githubusercontent.com/DNSBunker/CTI/refs/heads/main/domains.txt";
const CTI_REPORT = "https://github.com/DNSBunker/CTI/issues";
const CTI_PING = "@DNSBunker"; // mentioned on allowlist requests with a hit
const CTI_MIN = 1000; // fewer entries than this means the download is broken

async function ctiText() {
  if (process.env.CTI_FILE) return readFile(process.env.CTI_FILE, "utf8");
  const res = await fetch(CTI_URL, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(Math.max(5000, Math.min(60000, left() - RESERVE))) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function ctiList() {
  // the file starts with "#" comment lines, everything else is one domain per line
  const hosts = (await ctiText()).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map(hostName).filter((h) => h.includes("."));
  if (hosts.length < CTI_MIN) throw new Error(`only ${hosts.length} entries in the file`);
  return new Set(hosts);
}

const vtTimes = [];
let vtStopped = false;
async function vtSlot() {
  // at most 4 requests in any 60 seconds
  while (vtTimes.length >= 4) {
    const wait = vtTimes[0] + 61000 - Date.now();
    if (wait <= 0) {
      vtTimes.shift();
      continue;
    }
    if (left() - RESERVE - wait < 15000) return false;
    await sleep(wait);
  }
  vtTimes.push(Date.now());
  return true;
}

async function virustotal(d) {
  if (vtStopped || !(await vtSlot())) return { state: "skipped" };
  const link = `https://www.virustotal.com/en/domain/${encodeURIComponent(d)}/information/`;
  const { status, data } = await apiJson(`https://www.virustotal.com/api/v3/domains/${encodeURIComponent(d)}`, { headers: { "x-apikey": VT_KEY } });
  keyCheck("VirusTotal", status);
  if (status === 404) return { state: "unknown", link };
  if (status === 429) {
    vtStopped = true; // quota used up, no point in trying the rest
    return { state: "skipped" };
  }
  if (status !== 200) return { state: "error" };
  const st = data?.data?.attributes?.last_analysis_stats ?? {};
  const mal = Number(st.malicious) || 0;
  const sus = Number(st.suspicious) || 0;
  const total = Object.values(st).reduce((a, b) => a + (Number(b) || 0), 0);
  return { state: mal >= VT_FLAG_MIN ? "hit" : sus ? "warn" : "clean", mal, sus, total, link };
}

async function threatIntel(domains, kind) {
  const useAbuse = Boolean(ABUSECH_KEY);
  const useVt = Boolean(VT_KEY);
  const useNetapi = NETAPI;
  const wantEdge = EDGE_ADS && kind === "allow";
  let useEdge = false;
  let useCti = false;
  const names = secHosts(domains).slice(0, SEC_MAX);
  if ((!useAbuse && !useVt && !useNetapi && !wantEdge && !CTI) || names.length === 0) return null;
  const rows = names.map((domain) => ({ domain, ascii: domainToASCII(domain) || domain }));
  const safe = (p) => p.catch((e) => {
    warn(`threat intel lookup failed: ${e.message}`);
    return { state: "error" };
  });
  const jobs = [];
  if (useAbuse) {
    jobs.push((async () => {
      for (let i = 0; i < rows.length; i += INTEL_PAR) {
        if (left() - RESERVE < 20000) break;
        await Promise.all(rows.slice(i, i + INTEL_PAR).map(async (r) => {
          [r.urlhaus, r.threatfox] = await Promise.all([safe(urlhausHost(r.ascii)), safe(threatfox(r.ascii))]);
        }));
      }
    })());
  }
  if (useVt) {
    jobs.push((async () => {
      for (const r of rows.slice(0, VT_MAX)) r.vt = await safe(virustotal(r.ascii));
    })());
  }
  if (useNetapi) {
    jobs.push((async () => {
      const todo = rows.slice(0, NETAPI_MAX);
      for (let i = 0; i < todo.length; i += INTEL_PAR) {
        if (left() - RESERVE < 20000) break;
        await Promise.all(todo.slice(i, i + INTEL_PAR).map(async (r) => { r.netapi = await safe(netapi(r.ascii)); }));
      }
    })());
  }
  if (wantEdge) {
    jobs.push((async () => {
      // one download covers all domains; without the list the column is left out
      const list = await edgeAdsList().catch((e) => warn(`Edge abusive ads list not available, check skipped: ${e.message}`) ?? null);
      if (!list) return;
      useEdge = true;
      for (const r of rows) r.edge = hostOnList(list, r.ascii);
    })());
  }
  if (CTI) {
    jobs.push((async () => {
      const list = await ctiList().catch((e) => warn(`DNSBunker CTI list not available, check skipped: ${e.message}`) ?? null);
      if (!list) return;
      useCti = true;
      for (const r of rows) r.cti = hostOnList(list, r.ascii);
    })());
  }
  await Promise.all(jobs);
  return { rows, useAbuse, useVt, useNetapi, useEdge, useCti, vtLimited: rows.length > VT_MAX, netapiLimited: rows.length > NETAPI_MAX };
}

function intelCells(r, intel, kind) {
  const cells = [];
  if (intel.useVt) {
    const v = r?.vt;
    if (!v) cells.push("⏭");
    else if (v.state === "hit") cells.push(`[⛔ ${v.mal}/${v.total}](${v.link})`);
    else if (v.state === "warn") cells.push(`[⚠️ ${v.sus}/${v.total}](${v.link})`);
    else if (v.state === "clean") cells.push(`[✅ 0/${v.total}](${v.link})`);
    else if (v.state === "unknown") cells.push("➖");
    else if (v.state === "skipped") cells.push("⏭");
    else cells.push("❔");
  }
  if (intel.useAbuse) {
    const u = r?.urlhaus;
    if (!u) cells.push("⏭");
    else if (u.state === "hit") {
      cells.push(`[⛔ ${[u.count ? plural(u.count, "URL") : "", u.dbl ? "DBL" : "", u.surbl ? "SURBL" : ""].filter(Boolean).join(" · ")}](${u.link})`);
    } else cells.push(u.state === "clean" ? "✅" : "❔");
    const t = r?.threatfox;
    if (!t) cells.push("⏭");
    else if (t.state === "hit") cells.push(`[⛔ ${t.families.length === 1 ? t.families[0] : plural(t.count, "IOC")}](${t.link})`);
    else cells.push(t.state === "clean" ? "✅" : "❔");
  }
  if (intel.useNetapi) {
    const n = r?.netapi;
    if (!n) cells.push("⏭");
    else if (n.state === "hit") cells.push(`[⛔ ${n.type || "listed"}${n.matched ? ` via ${n.matched}` : ""}](${n.link})`);
    else if (n.state === "past") cells.push(`[⚠️ earlier](${n.link})`);
    else cells.push(n.state === "clean" ? "✅" : "❔");
  }
  if (intel.useCti) {
    const c = r?.cti;
    const text = `⚠️ listed${c?.matched ? ` via ${c.matched}` : ""}`;
    cells.push(c?.state !== "hit" ? "✅" : kind === "allow" ? `[${text}](${CTI_REPORT})` : text);
  }
  if (intel.useEdge) {
    const e = r?.edge;
    cells.push(e?.state === "hit" ? `⚠️ listed${e.matched ? ` via ${e.matched}` : ""}` : "✅");
  }
  return cells;
}

function flags(domain, sec, intel) {
  const r = sec?.rows.find((x) => x.domain === domain);
  const i = intel?.rows.find((x) => x.domain === domain);
  return {
    dns: SEC_RESOLVERS.filter((_, n) => r?.results[n]?.state === "blocked"),
    vt: i?.vt?.state === "hit" ? i.vt : null,
    urlhaus: i?.urlhaus?.state === "hit" ? i.urlhaus : null,
    threatfox: i?.threatfox?.state === "hit" ? i.threatfox : null,
    netapi: i?.netapi?.state === "hit" ? i.netapi : null,
  };
}

// one line per source, so it's clear who blocks or flags what
function findingLines(domains, f) {
  const line = (label, hits, detail) => (hits.length ? [`**${label}:** ${hits.map((d) => `${code(d)} (${detail(f.get(d))})`).join(", ")}`, ""] : []);
  return [
    ...line("Blocked by security DNS", domains.filter((d) => f.get(d).dns.length), (x) => x.dns.map((v) => v.name).join(", ")),
    ...line("Flagged on VirusTotal", domains.filter((d) => f.get(d).vt), (x) => `${x.vt.mal} of ${x.vt.total} engines`),
  ];
}

// services for a manual check; page.domain on urlscan.io also matches subdomains
const CHECKS = [
  ["Google Safe Browsing", (d) => `https://transparencyreport.google.com/safe-browsing/search?url=${d}`],
  ["VirusTotal", (d) => `https://www.virustotal.com/en/domain/${d}/information/`],
  ["urlscan.io", (d) => `https://urlscan.io/search/#page.domain:${d}`],
  ["URLhaus", (d) => `https://urlhaus.abuse.ch/host/${d}/`],
  ["SOCRadar", (d) => `https://socradar.io/free-tools/ioc-radar/${d}`],
];
// allowlist: the reporter asks the vendor for removal; denylist: the block backs up the request
const vendorLead = (kind) => (kind === "allow" ? "Request removal at" : "Blocked by");
const vendorLinks = (d, f) => f.dns.map((v) => `[${v.name}](${v.report(d)})`).join(" · ");

// one line for the callout: the vendors that block the domain come first, that's where a removal is requested
function secLinks(domain, f, kind = "allow") {
  const d = domainToASCII(domain) || domain;
  const checks = CHECKS.map(([name, url]) => `[${name}](${url(encodeURIComponent(d))})`).join(" · ");
  const vendors = vendorLinks(d, f);
  return `- ${code(domain)}: ${vendors ? `${lc(vendorLead(kind))} ${vendors} · ` : ""}check ${checks}`;
}

// the same links as a table for the details: one row per domain, one column per service
function checkTable(domains, f, kind) {
  const anyVendor = domains.some((d) => f.get(d).dns.length);
  const heads = ["Domain", ...(anyVendor ? [vendorLead(kind)] : []), ...CHECKS.map(([name]) => name)];
  const rows = domains.map((domain) => {
    const d = domainToASCII(domain) || domain;
    const cols = [code(domain), ...(anyVendor ? [vendorLinks(d, f.get(domain)) || "-"] : []), ...CHECKS.map(([, url]) => `[open](${url(encodeURIComponent(d))})`)];
    return `| ${cols.map(cell).join(" | ")} |`;
  });
  return [`| ${heads.join(" | ")} |`, `|${" --- |".repeat(heads.length)}`, ...rows];
}

// Short verdict for the summary table: what blocks or flags the domain and what needs a look.
// Which services came back clean is in the details table.
function repCell(d, n, sec, intel, kind) {
  const s = sec?.rows.find((x) => x.domain === d);
  const i = intel?.rows.find((x) => x.domain === d);
  const hit = [];
  const note = [];
  let open = false; // a check that should have run gave no result
  // all resolvers agree that the name doesn't resolve, so there is nothing to block there
  const gone = Boolean(s) && s.results.every((x) => x.state === "nx");
  if (sec) {
    SEC_RESOLVERS.forEach((v, k) => {
      const st = s?.results[k];
      if (st?.state === "blocked") hit.push(`${v.name}${st.reason ? ` (${st.reason})` : ""}`);
      else if (st?.state !== "ok" && st?.state !== "nx") open = true;
    });
  }
  if (intel?.useVt) {
    const v = i?.vt;
    if (v?.state === "hit") hit.push(`VirusTotal (${v.mal}/${v.total})`);
    else if (v?.state === "warn") note.push(`VirusTotal (${v.sus} suspicious)`);
    else if (v?.state !== "clean" && v?.state !== "unknown" && (v || n < VT_MAX)) open = true; // past VT_MAX it is skipped on purpose
  }
  if (intel?.useAbuse) {
    if (i?.urlhaus?.state === "hit") hit.push("URLhaus");
    else if (i?.urlhaus?.state !== "clean") open = true;
    if (i?.threatfox?.state === "hit") hit.push("ThreatFox");
    else if (i?.threatfox?.state !== "clean") open = true;
  }
  if (intel?.useNetapi) {
    const x = i?.netapi;
    if (x?.state === "hit") hit.push("NetAPI");
    else if (x?.state === "past") note.push("NetAPI (listed earlier)");
    else if (x?.state !== "clean" && (x || n < NETAPI_MAX)) open = true;
  }
  // allowlist requests link to the list's issue tracker
  if (intel?.useCti && i?.cti?.state === "hit") note.push(kind === "allow" ? `[DNSBunker CTI](${CTI_REPORT})` : "DNSBunker CTI");
  if (intel?.useEdge && i?.edge?.state === "hit") note.push("Edge abusive ads list");
  const parts = [];
  if (gone) parts.push("➖ does not exist");
  if (hit.length) parts.push(`⛔ ${hit.join(", ")}`);
  if (note.length) parts.push(`⚠️ ${note.join(", ")}`);
  if (open) parts.push("❔ incomplete");
  return parts.length ? parts.join(" · ") : "✅ clean";
}

// The full table with every resolver and service, plus links for a manual check. Shown collapsed.
function repDetails(domains, f, sec, intel, kind, wildcards) {
  const icon = { ok: "✅", blocked: "⛔", nx: "➖", error: "❔" };
  const heads = [
    ...(sec ? SEC_RESOLVERS.map((r) => r.name) : []),
    ...(intel?.useVt ? ["VirusTotal"] : []),
    ...(intel?.useAbuse ? ["URLhaus", "ThreatFox"] : []),
    ...(intel?.useNetapi ? ["NetAPI"] : []),
    ...(intel?.useCti ? ["DNSBunker CTI"] : []),
    ...(intel?.useEdge ? ["Edge ads"] : []),
  ];
  const rows = domains.map((d) => {
    const s = sec?.rows.find((x) => x.domain === d);
    const dns = sec ? SEC_RESOLVERS.map((_, k) => (s ? icon[s.results[k].state] + (s.results[k].reason ? ` ${s.results[k].reason}` : "") : "⏭")) : [];
    const intelRow = intel?.rows.find((x) => x.domain === d);
    return `| ${[code(d), ...dns, ...(intel ? intelCells(intelRow, intel, kind) : [])].map(cell).join(" | ")} |`;
  });
  const legend = ["⛔ blocked or flagged · ✅ clean · ➖ domain does not exist or is not known · ❔ no answer · ⏭ skipped"];
  if (intel?.useVt) legend.push("VirusTotal shows malicious verdicts out of all engines");
  if (intel?.useAbuse) legend.push("URLhaus also shows Spamhaus DBL and SURBL listings for hosts it knows. ThreatFox only covers the last 6 months");
  if (intel?.useNetapi) legend.push("NetAPI ⚠️ means listed earlier, compromised domain data by NetAPI (CC BY 4.0)");
  if (intel?.useCti) legend.push("DNSBunker CTI ⚠️ means the domain is on the DNSBunker CTI list");
  if (intel?.useEdge) legend.push("Edge ads ⚠️ means Microsoft Edge lists the site for abusive ads, that is a hint why it may be blocked and not a malware verdict");
  if (intel?.useNetapi && intel.netapiLimited) legend.push(`NetAPI checked the first ${NETAPI_MAX} domains`);
  if (wildcards) legend.push("Wildcards are checked as their base domain (*.example.com as example.com)");
  if (sec && sec.rows.length < sec.total) legend.push(`security DNS checked ${sec.rows.length} of ${sec.total} domains`);
  if (intel?.useVt && intel.vtLimited) legend.push(`VirusTotal checked the first ${VT_MAX} domains, the free API allows 4 lookups per minute`);
  return [
    "<details><summary>Reputation details</summary>",
    "",
    `| Domain | ${heads.join(" | ")} |`,
    `|${" --- |".repeat(heads.length + 1)}`,
    ...rows,
    "",
    `<sub>${legend.join(". ")}.</sub>`,
    "",
    "**Check yourself**",
    "",
    ...checkTable(domains.slice(0, DETAIL_MAX), f, kind),
    "",
    "</details>",
    "",
  ];
}

// True when a check that should have run gave no result. Lookups skipped on purpose
// (VirusTotal past VT_MAX, NetAPI past NETAPI_MAX) don't count, the legend covers those.
function repIncomplete(sec, intel) {
  const dnsOpen = sec && (sec.rows.length < sec.total || sec.rows.some((r) => r.results.some((x) => x.state === "error")));
  const intelOpen = intel?.rows.some((r, n) => {
    if (intel.useVt && n < VT_MAX && (!r.vt || ["error", "skipped"].includes(r.vt.state))) return true;
    if (intel.useNetapi && n < NETAPI_MAX && (!r.netapi || r.netapi.state === "error")) return true;
    return intel.useAbuse && [r.urlhaus, r.threatfox].some((x) => !x || x.state === "error");
  });
  return Boolean(dnsOpen || intelOpen);
}

// Entries for the callout: what the reporter should do (allowlist) or what backs up the request (denylist).
function repItems(domains, f, kind, incomplete, overridden) {
  const items = [];
  if (kind === "allow") {
    // only security DNS blocks and VirusTotal flags hold up an unblock
    const held = domains.filter((d) => f.get(d).dns.length || f.get(d).vt);
    if (held.length && overridden) {
      items.push({
        level: 1,
        lines: [...findingLines(domains, f), "The maintainer reviewed these results and treats them as a false positive, so they don't hold this request back."],
      });
    } else if (held.length) {
      items.push({
        level: 3,
        lines: [
          ...findingLines(domains, f),
          // most reporters are users, not site owners, and only the owner can get a vendor block lifted
          "If this is your site, ask the vendors below to review and remove the block or flag, then leave a comment here once it's gone. If it isn't, please let the site owner know, since only they can get it lifted.",
          "",
          ...held.slice(0, HELD_MAX).map((d) => secLinks(d, f.get(d))),
          ...(held.length > HELD_MAX ? [`- ...and ${plural(held.length - HELD_MAX, "more domain")}, see the reputation details below`] : []),
        ],
      });
    }
  } else {
    const backed = domains
      .map((d) => {
        const x = f.get(d);
        const src = [...x.dns.map((v) => v.name), ...(x.vt ? ["VirusTotal"] : []), ...(x.urlhaus ? ["URLhaus"] : []), ...(x.threatfox ? ["ThreatFox"] : []), ...(x.netapi ? ["NetAPI"] : [])];
        return src.length ? `${code(d)} (${src.join(", ")})` : null;
      })
      .filter(Boolean);
    if (backed.length) items.push({ level: 1, lines: [`**Backed up by reputation checks:** ${backed.join(", ")}`] });
  }
  if (incomplete) items.push({ level: 1, lines: ["Some reputation checks didn't return a result (❔), so this picture may be incomplete."] });
  return items;
}

// allowlist requests: one line that pings the DNSBunker account about the domains on its list
function ctiPing(intel, kind) {
  if (kind !== "allow" || !intel?.useCti) return [];
  const hits = intel.rows.filter((r) => r.cti?.state === "hit").map((r) => r.domain);
  if (!hits.length) return [];
  return [`${CTI_PING} ${hits.map(code).join(", ")} ${hits.length === 1 ? "is" : "are"} on the DNSBunker CTI list, could you take a look?`, ""];
}

// Reputation of the requested domains: the short verdict per domain for the summary table,
// collapsed details, callout entries and the ping line.
function reputation(sec, intel, kind, wildcards = false, overridden = false) {
  if (!sec && !intel) return { active: false, cell: () => "-", details: [], items: [], ping: [] };
  const domains = uniq([...(sec?.rows ?? []), ...(intel?.rows ?? [])].map((r) => r.domain));
  const f = new Map(domains.map((d) => [d, flags(d, sec, intel)]));
  const incomplete = repIncomplete(sec, intel);
  if (incomplete) warn("some reputation checks didn't return a result, re-run the workflow later for a complete picture");
  const verdicts = new Map(domains.map((d, n) => [d, repCell(d, n, sec, intel, kind)]));
  // a table row carries the name as listseek shows it, wildcards were checked as their base domain;
  // IPs, other patterns and domains past the limit were not checked at all
  const verdict = (r) => {
    const names = [r.display, r.core].filter(Boolean).map(lc).flatMap((x) => [x, x.replace(/^\*\./, "")]);
    return verdicts.get(names.find((x) => verdicts.has(x))) ?? "-";
  };
  return { active: true, cell: verdict, details: repDetails(domains, f, sec, intel, kind, wildcards), items: repItems(domains, f, kind, incomplete, overridden), ping: ctiPing(intel, kind) };
}

// all hints in one callout, its type follows the most serious entry (1 note, 2 warning, 3 caution)
function callout(items) {
  if (!items.length) return [];
  const level = Math.max(...items.map((x) => x.level));
  const type = { 1: "NOTE", 2: "WARNING", 3: "CAUTION" }[level];
  const sorted = [...items].sort((a, b) => b.level - a.level); // most serious first, sort is stable
  const lines = sorted.flatMap((x, n) => [...(n ? [""] : []), ...x.lines]);
  return [`> [!${type}]`, ...lines.map((l) => (l ? `> ${l}` : ">")), ""];
}

// which labels the checks call for; on = should be set, sure = the check was complete,
// a label is only removed after a complete check, a timeout or a used up quota must not drop it
function labelStates(sec, intel, nl = null) {
  const out = [];
  // allowlist requests only: set when no requested domain is on the lists, removed only after a complete lookup
  if (nl) out.push({ ...LABELS.notListed, on: nl.all, sure: nl.complete });
  if (sec) out.push({ ...LABELS.secureDns, on: sec.blocked, sure: sec.complete });
  // VirusTotal (malicious verdict) and NetAPI (listed right now) both count as a vendor flag
  if (intel?.useVt || intel?.useNetapi) {
    const vtRows = intel.useVt ? intel.rows.slice(0, VT_MAX) : [];
    const naRows = intel.useNetapi ? intel.rows.slice(0, NETAPI_MAX) : [];
    out.push({
      ...LABELS.vendor,
      on: vtRows.some((r) => r.vt?.state === "hit") || naRows.some((r) => r.netapi?.state === "hit"),
      sure:
        (!intel.useVt || (!intel.vtLimited && vtRows.every((r) => ["hit", "warn", "clean", "unknown"].includes(r.vt?.state)))) &&
        (!intel.useNetapi || (!intel.netapiLimited && naRows.every((r) => ["hit", "past", "clean"].includes(r.netapi?.state)))),
    });
  }
  return out;
}

// what a check result means for one label: add it, remove it, or leave it alone (null)
const labelAction = (st, has) => (st.on && !has ? "add" : !st.on && st.sure && has ? "remove" : null);

async function syncLabels(repo, issue, states) {
  const current = new Set(labelNames(issue));
  for (const st of states) {
    const action = labelAction(st, current.has(st.name));
    if (action === "add") {
      try {
        await gh("POST", `/repos/${repo}/labels`, { name: st.name, color: st.color, description: st.description });
      } catch (e) {
        if (!/: 422 /.test(e.message)) throw e; // 422 = label exists already
      }
      await gh("POST", `/repos/${repo}/issues/${issue.number}/labels`, { labels: [st.name] });
      log(`added label ${st.name}`);
    } else if (action === "remove") {
      await gh("DELETE", `/repos/${repo}/issues/${issue.number}/labels/${encodeURIComponent(st.name)}`);
      log(`removed label ${st.name}`);
    }
  }
}

function analyse(r, lists) {
  const label = (stem) => lists[stem]?.label ?? stem;
  const files = (test) => r.rows.filter((x) => test(x.kind)).flatMap((x) => x.files ?? []);
  const block = files((k) => k === "block");
  const allow = files((k) => k !== "block");
  const perm = block.filter((f) => !isNrd(f.list));
  const nrd = block.filter((f) => isNrd(f.list));
  let status;
  if (r.dead) status = "Dead";
  else if (perm.length && allow.length) status = "Blocked + allow rule";
  else if (perm.length) status = "Blocked";
  else if (nrd.length) status = allow.length ? "NRD/DGA + allow rule" : "NRD/DGA only";
  else if (allow.length) status = "Allow rule only";
  else status = "Not listed";
  return {
    status,
    blockedBy: uniq([...perm, ...nrd].map((f) => label(f.list))),
    allowedBy: uniq(allow.map((f) => label(f.list))),
  };
}

// allowlist requests: requested domains that no HaGeZi list blocks, NRD/DGA lists included
function notListed(data) {
  const rows = data.results.map((r) => [r.display, analyse(r, data.lists)]);
  const free = rows.filter(([, a]) => a.blockedBy.length === 0).map(([d]) => d);
  return { free, all: rows.length > 0 && free.length === rows.length, complete: !(data.partial || data.failed.size || data.missing.size) };
}

// denylist requests: every requested domain has a block rule on a Threat Intelligence Feeds list
// (full, medium, mini or IPs) and no allow rule. Needs a complete lookup with a result for each domain.
const isTif = (stem) => /^tif(?:[.-]|$)/i.test(stem);
function allOnTif(data, asked) {
  if (data.partial || data.failed.size || data.missing.size) return false;
  if (asked === 0 || data.results.length !== asked) return false;
  return data.results.every((r) => r.rows.every((x) => x.kind === "block") && r.rows.some((x) => (x.files ?? []).some((f) => isTif(f.list))));
}

function notListedItem(nl) {
  if (!nl?.free.length) return null;
  const text = nl.all
    ? `${nl.free.length === 1 ? "the requested domain isn't" : "none of the requested domains are"} blocked by the current HaGeZi lists. The block most likely comes from another blocklist, a browser add-on or an outdated list version in your setup. The query log of your DNS filter usually shows which list blocked it.`
    : `${nl.free.map(code).join(", ")}. ${nl.free.length === 1 ? "This domain isn't" : "These domains aren't"} blocked by the current HaGeZi lists, so there is nothing to unblock here.`;
  return { level: 1, lines: [`**Not on the HaGeZi lists:** ${text}`] };
}

// "TIF - Full", "TIF - Medium" -> **TIF** (Full, Medium); "Multi PRO", "Multi ULTIMATE" -> **Multi** (PRO, ULTIMATE);
// more than two lists of one family are counted instead of listed
function groupLists(labels) {
  const fams = new Map();
  for (const l of labels) {
    const name = plain(l, 60);
    const m = name.match(/^(.+?) - (.+)$/) ?? name.match(/^(Multi) (.+)$/);
    const fam = m ? m[1] : name;
    if (!fams.has(fam)) fams.set(fam, []);
    fams.get(fam).push(m ? m[2] : null);
  }
  const parts = [...fams.entries()].map(([fam, vs]) => {
    const named = vs.filter(Boolean);
    if (!named.length) return `**${fam}**`;
    if (vs.length <= 2 && named.length === vs.length) return `**${fam}** (${named.join(", ")})`;
    return `**${fam}** (${vs.length} lists)`;
  });
  if (parts.length === 0) return "-";
  return parts.length > SUMMARY_LISTS ? `${parts.slice(0, SUMMARY_LISTS).join(" · ")} · +${parts.length - SUMMARY_LISTS} more` : parts.join(" · ");
}

function statusText(s) {
  return s.startsWith("Blocked") ? `**${s}**` : statusName(s);
}

function ruleHost(rule) {
  const m = String(rule).replace(/^@@/, "").match(/^\|\|([^\^$\/|]+)/);
  return m ? lc(m[1]) : null;
}

function matchText(r, x, pattern) {
  if (x.via) return `${(r.cname ?? []).includes(x.via) ? "CNAME" : "via"} ${code(x.via)}`;
  if (pattern) return "pattern";
  const h = ruleHost(x.rule);
  const core = lc(r.core);
  if (!h || h.includes("*")) return "wildcard";
  if (h === core) return "exact";
  if (core.endsWith("." + h)) return `parent ${code(h)}`;
  return "rule";
}

function reportedState(r, name) {
  const specs = REPORTED[lc(name)];
  if (!specs) return null;
  const hit = (test) => r.rows.some((x) => test(x.kind) && (x.files ?? []).some((f) => specs.some((s) => specMatch(s, f.list))));
  return { blocks: hit((k) => k === "block"), allows: hit((k) => k !== "block") };
}

function reportedLine(r, kind, reported) {
  const names = reported.filter((name) => !REPORTED_IGNORE.has(lc(name)));
  if (names.length === 0) return null;
  const parts = names.map((name) => {
    const st = reportedState(r, name);
    const shown = plain(name, 60);
    if (!st) return `${shown}: not mapped`;
    const { blocks, allows } = st;
    const state = blocks && allows ? "**blocks**, allow rule too" : blocks ? "**blocks**" : allows ? "allow rule" : "not listed";
    return `${shown}: ${state}`;
  });
  return `**${kind === "allow" ? "Reported lists" : "Lists in use"}:** ${parts.join(" · ")}`;
}

function regLine(x) {
  if (!x) return null;
  const name = hostName(x.name ?? x.query);
  if (!x.registered && !x.expires && !x.registrar) return x.error ? `**Registration:** no RDAP data for ${code(name)}` : null;
  const parts = [];
  if (x.registered) parts.push(`registered ${day(x.registered)} (${age(x.registered)})`);
  if (x.expires) parts.push(`expires ${day(x.expires)}`);
  if (x.registrar) parts.push(`registrar ${plain(x.registrar)}`);
  const hold = (x.status ?? []).filter((s) => /hold|redemption|pending delete/i.test(s)).map((s) => plain(s, 40));
  if (hold.length) parts.push(`status ${hold.join(", ")}`);
  const fresh = x.registered && now() - x.registered < NEW_DAYS * 86400 ? " ⚠️ newly registered" : "";
  return `**Registration** (${code(name)}): ${parts.join(", ")}${fresh}`;
}

function ruleRows(r, lists) {
  const label = (stem) => lists[stem]?.label ?? stem;
  const type = { block: "block", allow: "exception", whitelist: "allowlist" };
  const pattern = String(r.display).includes("*");
  const rows = r.rows.slice(0, ROWS_MAX).map((x) => {
    const where = (x.files ?? []).map((f) => label(f.list) + (f.since > 0 ? ` (added ${day(f.since)})` : ""));
    const via = matchText(r, x, pattern);
    return `| ${cell(code(short(x.rule, 140)))} | ${type[x.kind] ?? plain(x.kind, 20)} | ${cell(where.join(", "))} | ${cell(via)} |`;
  });
  if (rows.length === 0) return [];
  const more = r.rows.length - ROWS_MAX;
  return [
    "| Rule | Type | Lists | Match |",
    "| --- | --- | --- | --- |",
    ...rows,
    ...(more > 0 ? ["", `_${plural(more, "more rule")} not shown._`] : []),
  ];
}

// Rule details for one domain: the matching rules and what else is known about it.
// A domain without rules and without anything else to say is left out.
function domainSection(r, a, ctx, reg) {
  const label = (stem) => ctx.lists[stem]?.label ?? stem;
  const facts = [regLine(reg)].filter(Boolean);
  if (r.cname?.length) facts.push(`**CNAME chain:** ${[r.core, ...r.cname].map(code).join(" → ")}`);
  if (r.unicode) facts.push(`**Unicode form:** ${code(r.unicode)}`);
  if (r.lookalike) facts.push("⚠️ **Look-alike:** the Unicode form mixes scripts, which is a common phishing trick.");
  if (r.removed?.length) {
    const items = r.removed.slice(0, 5).map((x) => `${code(x.rule)} from ${label(x.list)} on ${day(x.removed)}`);
    facts.push(`**Recently removed:** ${items.join("; ")}${r.removed.length > 5 ? "; …" : ""}`);
  }
  if (r.dead) facts.push("No DNS records found (A/AAAA/NS/SOA), so the domain may no longer exist.");
  if (r.notes?.includes("nrd")) facts.push("Listed on an NRD or DGA list (newly registered or algorithmically generated domains).");
  if (r.notes?.includes("truncated")) facts.push("listseek found more matching rules than shown here. Open listseek for the full set.");
  if (r.incomplete) facts.push("⚠️ Lookup incomplete: not every list could be searched in time.");
  const table = ruleRows(r, ctx.lists);
  if (!table.length && !facts.length) return [];
  const reported = reportedLine(r, ctx.kind, ctx.reported);
  if (reported) facts.unshift(reported);
  return [
    `**${code(r.display)}** · ${statusName(a.status)} · [open in listseek](${lookupUrl([r.display])})`,
    "",
    ...(table.length ? [...table, ""] : []),
    ...(facts.length ? [...facts.map((x) => `- ${x}`), ""] : []),
  ];
}

function render(ctx, mode) {
  const { kind, data, regs, total, checked, key } = ctx;
  const results = data.results;
  const analysed = results.map((r) => [r, analyse(r, data.lists)]);
  const counts = {};
  for (const [, a] of analysed) counts[a.status] = (counts[a.status] ?? 0) + 1;
  const updated = Math.max(0, ...Object.values(data.lists).map((l) => l.updated ?? 0));
  const rep = reputation(ctx.sec, ctx.intel, kind, ctx.wildcards, ctx.overridden);

  // head line: the status counts
  const out = [`${MARKER} v1 key=${key} -->`, "### Domain check", "", Object.entries(counts).map(([s, n]) => `**${statusName(s)}:** ${n}`).join(" · "), ""];

  // what needs attention comes first, in one callout
  const items = [];
  const warnings = [];
  if (total > checked) warnings.push(`Only the first ${checked} of ${total} domains were checked.`);
  if (data.partial || data.failed.size || data.missing.size)
    warnings.push(`The lookup is incomplete${data.failed.size + data.missing.size ? ` (${data.failed.size + data.missing.size} lists could not be searched)` : ""}, some hits may be missing.`);
  if (data.stale) warnings.push(`${data.stale} list index${data.stale === 1 ? " is" : "es are"} being rebuilt, results may lag behind the latest list update.`);
  if (data.invalid) warnings.push(`listseek ignored ${data.invalid === 1 ? "1 entry that is not a valid domain" : `${data.invalid} entries that are not valid domains`}.`);
  if (warnings.length) items.push({ level: 2, lines: [`**Lookup:** ${warnings.join(" ")}`] });
  if (kind === "allow") {
    const nl = notListedItem(ctx.notListed);
    if (nl) items.push(nl);
  }
  items.push(...rep.items);
  out.push(...callout(items));

  // one table for everything: the columns for reported lists, allow rules and reputation only show up when there is something to put in
  const mapped = ctx.reported.filter((n) => REPORTED[lc(n)]);
  const anyAllow = analysed.some(([, a]) => a.allowedBy.length);
  const isNew = (r) => {
    const x = regs?.get(r.id);
    return Boolean(x?.registered) && now() - x.registered < NEW_DAYS * 86400;
  };
  // ✓ a reported list blocks it, "no" it is blocked by other lists only, "-" it is not blocked at all
  const reportedCell = (r, a) => (mapped.some((n) => reportedState(r, n).blocks) ? "✓" : a.blockedBy.length ? "no" : "-");
  const heads = [
    "Domain",
    "Status",
    ...(mapped.length ? [kind === "allow" ? "Reported" : "Your lists"] : []),
    "Blocked by",
    ...(anyAllow ? ["Allow rules"] : []),
    ...(rep.active ? ["Reputation"] : []),
  ];
  out.push(
    `| ${heads.join(" | ")} |`,
    `|${" --- |".repeat(heads.length)}`,
    ...analysed.map(([r, a]) => {
      const dom = code(r.display) + (r.lookalike ? " ⚠️ look-alike" : "") + (isNew(r) ? " ⚠️ newly registered" : "");
      const cols = [
        dom,
        statusText(a.status),
        ...(mapped.length ? [reportedCell(r, a)] : []),
        groupLists(a.blockedBy),
        ...(anyAllow ? [groupLists(a.allowedBy)] : []),
        ...(rep.active ? [rep.cell(r)] : []),
      ];
      return `| ${cols.map(cell).join(" | ")} |`;
    }),
    "",
  );

  // details, all collapsed; "table" leaves out the rule details, "brief" the reputation details too
  if (mode !== "brief") out.push(...rep.details);
  else if (rep.details.length) out.push(`_Details left out, the comment would be too long for GitHub. [Open listseek](${lookupUrl(results.map((r) => r.display))}) for the rules._`, "");
  if (mode === "full" && results.length <= DETAIL_MAX) {
    const dctx = { ...ctx, lists: data.lists };
    const sections = analysed.flatMap(([r, a]) => domainSection(r, a, dctx, regs?.get(r.id)));
    if (sections.length) out.push("<details><summary>Rule details</summary>", "", ...sections, "</details>", "");
  }
  out.push(...rep.ping);
  out.push(
    `<sub>Automated check via [listseek](${lookupUrl(results.map((r) => r.display))}) to help with triage. It doesn't decide on this ${kind === "allow" ? "allowlist" : "denylist"} request. ${data.queried} lists searched incl. NRD/DGA${updated ? `, synced ${stamp(updated)}` : ""}. Checked ${stamp(now())}, updated when the domain list changes.</sub>`,
  );
  return out.join("\n");
}

function emptyComment(kind, key) {
  return [
    `${MARKER} v1 key=${key} -->`,
    "### Domain check",
    "",
    `No domains were found in the domain field of this ${kind === "allow" ? "allowlist" : "denylist"} request. Please list the domains one per line, for example \`ads.example.com\`.`,
    "",
    `<sub>Checked ${stamp(now())}, updated when the domain list changes.</sub>`,
  ].join("\n");
}

const SECURITY_LABELS = [LABELS.secureDns.name, LABELS.vendor.name];
// the scheduled re-check only covers open allowlist requests that carry a security label and wait for feedback
const awaitsRemoval = (issue) => {
  const names = labelNames(issue);
  return issue.state === "open" && !issue.pull_request && names.includes("allow") && names.includes(WAITING_LABEL) && !names.includes(OVERRIDE_LABEL) && !names.includes(FIXED_LABEL) && names.some((l) => SECURITY_LABELS.includes(l));
};

// A request closed as completed is settled, so the check labels come off. Closed as "not planned"
// (stale, declined) they stay: they show why the request went nowhere, also in the related-issues list.
const settled = (issue) => issue.state === "closed" && issue.state_reason === "completed";
const CHECK_LABELS = Object.values(LABELS).map((l) => l.name);
async function dropCheckLabels(repo, issue) {
  for (const name of CHECK_LABELS.filter((l) => labelNames(issue).includes(l))) {
    if (DRY) {
      log(`dry run: would remove label ${name} from #${issue.number}`);
      continue;
    }
    await gh("DELETE", `/repos/${repo}/issues/${issue.number}/labels/${encodeURIComponent(name)}`);
    log(`removed label ${name} from #${issue.number}`);
  }
}

// Issues closed by another workflow don't send a "closed" event (GitHub doesn't start workflows for
// actions done with the default token), so the scheduled run picks up what is left over.
async function cleanClosed(repo) {
  const seen = new Set();
  for (const name of CHECK_LABELS) {
    const batch = await gh("GET", `/repos/${repo}/issues?state=closed&labels=${encodeURIComponent(name)}&sort=updated&direction=desc&per_page=100`);
    for (const issue of batch) {
      if (issue.pull_request || !settled(issue) || seen.has(issue.number)) continue;
      seen.add(issue.number);
      await dropCheckLabels(repo, issue);
    }
  }
}

// Issues created through the API (scripts, AI tools) carry the form text, but GitHub only applies a
// template's labels and assignees to issues filed through the web form. This fills in what is missing.
async function adoptRequest(repo, issue, kind) {
  const todo = [];
  if (!labelNames(issue).some((l) => l === "allow" || l === "deny")) todo.push(["labels", { labels: [kind] }]);
  if (!(issue.assignees ?? []).length) todo.push(["assignees", { assignees: [repo.split("/")[0]] }]);
  for (const [what, body] of todo) {
    if (DRY) {
      log(`dry run: would set ${what} ${JSON.stringify(Object.values(body)[0])} on #${issue.number}`);
      continue;
    }
    try {
      await gh("POST", `/repos/${repo}/issues/${issue.number}/${what}`, body);
      log(`set ${what} ${JSON.stringify(Object.values(body)[0])} on #${issue.number}`);
      if (what === "labels") issue.labels = [...(issue.labels ?? []), { name: kind }];
    } catch (e) {
      warn(`could not set ${what} on #${issue.number}: ${e.message}`);
    }
  }
}

// Scheduled mode: finds the issues that wait for a block or flag to go away and checks each one in
// its own process, so every issue gets a fresh time budget and one failure doesn't stop the rest.
async function sweep(repo) {
  const started = Date.now();
  await cleanClosed(repo).catch((e) => warn(`label cleanup on closed issues failed: ${e.message}`));
  const found = [];
  for (let page = 1; page <= 5; page++) {
    const labels = encodeURIComponent(`allow,${WAITING_LABEL}`);
    const batch = await gh("GET", `/repos/${repo}/issues?state=open&labels=${labels}&sort=created&direction=asc&per_page=100&page=${page}`);
    found.push(...batch.filter(awaitsRemoval));
    if (batch.length < 100) break;
  }
  if (found.length === 0) return log("no open allowlist request is waiting for a block or flag to go away");
  // start at a different issue each day, so all of them get their turn even when a run hits its limits
  const start = Math.floor(Date.now() / 86400000) % found.length;
  const todo = [...found.slice(start), ...found.slice(0, start)].slice(0, SWEEP_MAX);
  log(`${plural(found.length, "issue")} waiting, checking ${todo.length}`);
  const env = { ...process.env, SCHEDULED: "1" };
  delete env.RECHECK_SWEEP;
  delete env.GITHUB_EVENT_PATH;
  // the DNSBunker CTI list is big, so it is downloaded once here and shared with every check below
  let ctiFile = null;
  if (CTI && !env.CTI_FILE) {
    try {
      ctiFile = join(tmpdir(), `dnsbunker-cti-${process.pid}.txt`);
      await writeFile(ctiFile, await ctiText());
      env.CTI_FILE = ctiFile;
    } catch (e) {
      warn(`DNSBunker CTI list not downloaded up front, each check loads it itself: ${e.message}`);
      ctiFile = null;
    }
  }
  let failed = 0;
  for (const [n, issue] of todo.entries()) {
    if (Date.now() - started > SWEEP_BUDGET_S * 1000) {
      warn(`time is up, ${plural(todo.length - n, "issue")} left for the next run`);
      break;
    }
    if (n && VT_KEY) await sleep(SWEEP_PAUSE_S * 1000);
    log(`::group::#${issue.number} ${cmd(issue.title)}`);
    const code = await new Promise((resolve) => {
      const child = spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...env, ISSUE_NUMBER: String(issue.number) }, stdio: "inherit" });
      child.on("error", () => resolve(1));
      child.on("close", resolve);
    });
    log("::endgroup::");
    if (code !== 0) failed++;
  }
  if (ctiFile) await rm(ctiFile, { force: true });
  if (failed) {
    console.log(`::error::${plural(failed, "re-check")} failed`);
    process.exitCode = 1;
  }
}

async function main() {
  const repo = process.env.GITHUB_REPOSITORY || "hagezi/dns-blocklists";
  if (process.env.RECHECK_SWEEP === "1") return sweep(repo);
  const scheduled = process.env.SCHEDULED === "1";
  const event = process.env.GITHUB_EVENT_PATH ? JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, "utf8")) : {};
  const manual = !event.issue;
  const issue = event.issue ?? (await gh("GET", `/repos/${repo}/issues/${Number(process.env.ISSUE_NUMBER || event.inputs?.issue)}`));
  if (issue.pull_request) return log("pull request, skipped");
  if (event.action === "closed") return settled(issue) ? dropCheckLabels(repo, issue) : log("closed as not planned, labels stay");
  if (!manual && labelNames(issue).includes(FIXED_LABEL)) return log(`"${FIXED_LABEL}" is set, the release workflow takes it from here, skipped`);
  // the labels may have changed since the scheduled run listed the issue
  if (scheduled && !awaitsRemoval(issue)) return log("no longer waiting for a block or flag to go away, skipped");
  if (event.action === "edited" && !event.changes?.body) return log("body unchanged, skipped");
  const parsed = parseIssue(issue);
  if (!parsed) return log("not an allowlist or denylist request, skipped");
  const { kind, domains, reported, category } = parsed;
  // not on scheduled runs: those only touch an issue when a result changed
  if (!scheduled && issue.state !== "closed") await adoptRequest(repo, issue, kind);
  // allowlist: always; denylist: only for malware/phishing, ads or tracking never show up there
  const secWanted = kind === "allow" || (kind === "deny" && SEC_DENY_CATEGORY.test(category));
  // the key decides whether an edit needs a new lookup, so it covers everything that changes the comment
  const key = createHash("sha256").update(JSON.stringify([kind, domains.map(lc), reported, secWanted])).digest("hex").slice(0, 16);
  const existing = DRY && !process.env.GITHUB_TOKEN ? null : await findComment(repo, issue.number);
  // a comment on a flagged issue asks for a fresh check, at most once per RECHECK_MIN_S
  const recheck = Boolean(event.comment) && event.action === "created";
  if (recheck) {
    if (event.comment.user?.type === "Bot") return log("bot comment, skipped");
    const flagged = labelNames(issue).some((l) => SECURITY_LABELS.includes(l));
    if (!flagged) return log("comment on an issue without security labels, skipped");
    if (!existing) return log("no lookup comment yet, skipped");
    const sinceMs = Date.now() - Date.parse(existing.updated_at);
    if (sinceMs < RECHECK_MIN_S * 1000) return log(`last check ${Math.round(sinceMs / 60000)} min ago, re-check skipped (once per ${RECHECK_MIN_S / 60} min)`);
    log("re-check requested by a comment");
  }
  // the maintainer's false-positive label switches the security labels off, taking it away switches them back on
  const overridden = labelNames(issue).includes(OVERRIDE_LABEL);
  const overrideChanged = ["labeled", "unlabeled"].includes(event.action) && lc(event.label?.name ?? "") === OVERRIDE_LABEL;
  // manual runs, reopened issues, re-checks and a changed false-positive label always refresh
  const force = manual || event.action === "reopened" || recheck || overrideChanged;
  if (!force && existing && String(existing.body).includes(`key=${key}`)) return log("domains unchanged, skipped");
  let body;
  let sec = null;
  let intel = null;
  let nl = null;
  let included = false;
  const use = domains.slice(0, MAX_DOMAINS);
  if (domains.length === 0) {
    if (event.action === "edited" && !existing) return log("no domains, skipped");
    body = emptyComment(kind, key);
  } else {
    let data;
    try {
      data = await lookup(use);
    } catch (e) {
      // red run instead of a silent green one, so it can be re-run once listseek is back
      console.log(`::error::${cmd(e.message)}`);
      process.exitCode = 1;
      return;
    }
    // a new malware report whose domains are all on a TIF list is settled, no need to ask the vendors
    included = event.action === "opened" && kind === "deny" && SEC_DENY_CATEGORY.test(category) && use.length === domains.length &&
      !labelNames(issue).includes(INCLUDED_LABEL) && allOnTif(data, use.length);
    if (secWanted && !included) {
      // DNS check and API lookups run side by side, VirusTotal's rate limit makes it the slowest part
      [sec, intel] = await Promise.all([
        SECDNS ? securityCheck(use).catch((e) => warn(`security DNS check failed: ${e.message}`) ?? null) : null,
        threatIntel(use, kind).catch((e) => warn(`threat intel failed: ${e.message}`) ?? null),
      ]);
    }
    // One clean answer isn't enough to drop the label on a scheduled run, resolvers flap while a
    // vendor updates its lists. Ask again a little later and go with the second result.
    if (scheduled && sec?.complete && !sec.blocked && labelNames(issue).includes(LABELS.secureDns.name)) {
      if (left() - RESERVE > (SEC_CONFIRM_S + 30) * 1000) {
        log(`security DNS looks clean, checking again in ${SEC_CONFIRM_S} s`);
        await sleep(SEC_CONFIRM_S * 1000);
        sec = (await securityCheck(use).catch((e) => warn(`security DNS check failed: ${e.message}`) ?? null)) ?? { ...sec, complete: false };
      } else {
        sec.complete = false; // no time left to confirm, the label stays for now
      }
    }
    if (kind === "allow" && data.results.length) nl = notListed(data);
    if (data.results.length === 0) {
      body = emptyComment(kind, key);
    } else {
      const regs = await registrations(data.results);
      const ctx = { kind, reported, data, regs, sec, intel, notListed: nl, wildcards: use.some((d) => d.startsWith("*.")), overridden, total: domains.length, checked: use.length, key };
      body = render(ctx, "full");
      if (body.length > COMMENT_LIMIT) body = render(ctx, "table");
      if (body.length > COMMENT_LIMIT) body = render(ctx, "brief");
      if (body.length > COMMENT_LIMIT) {
        // cut at a line break and say so, instead of ending mid-table
        const cut = body.lastIndexOf("\n", COMMENT_LIMIT - 200);
        body = body.slice(0, cut > 0 ? cut : COMMENT_LIMIT - 200) +
          `\n\n_Output truncated. [Open listseek](${lookupUrl(use)}) for the full result._`;
      }
    }
  }
  const labels = overridden
    ? [...labelStates(sec, intel, nl).filter((st) => !SECURITY_LABELS.includes(st.name)), ...[LABELS.secureDns, LABELS.vendor].map((l) => ({ ...l, on: false, sure: true }))]
    : labelStates(sec, intel, nl);
  const current = new Set(labelNames(issue));
  // A re-check that finds none of the requested domains on the lists anymore closes the request, there is
  // nothing left to unblock. That only goes for requests the last check still found blocked, one that was
  // never listed stays open for an answer.
  const done = (scheduled || recheck) && kind === "allow" && Boolean(nl?.all) && !current.has(LABELS.notListed.name);
  if (done) {
    // Closing is the one step that doesn't correct itself, so it needs two complete lookups that agree.
    // Without them nothing is written at all: a "not-listed" label set now would keep the request open for good.
    const unsure = (why) => log(`no requested domain looks blocked anymore, but ${why}, left for the next check`);
    if (!nl.complete) return unsure("the lookup was incomplete");
    if (left() - RESERVE < (LIST_CONFIRM_S + 60) * 1000) return unsure("there is no time left to confirm it");
    log(`no requested domain looks blocked anymore, looking up again in ${LIST_CONFIRM_S} s`);
    await sleep(LIST_CONFIRM_S * 1000);
    const again = await lookup(use).then(notListed).catch(() => null);
    if (!again?.all || !again.complete) return unsure("the second lookup disagrees");
  }
  // A scheduled re-check only writes when something changes. Updating the comment counts as activity,
  // and an issue that is still blocked should keep running towards its stale date.
  if (scheduled && !done && !labels.some((st) => labelAction(st, current.has(st.name)))) return log("nothing changed, comment and labels left as they are");
  if (DRY) {
    if (process.env.DRY_OUT) await writeFile(process.env.DRY_OUT, body);
    else log(body);
    for (const st of labels) log(`dry run: label ${st.name} ${st.on ? "would be set" : st.sure ? "would be removed if present" : "unchanged (incomplete check)"}`);
    if (included) log(`dry run: would set "${INCLUDED_LABEL}" on #${issue.number} and start ${REPLY_WORKFLOW}`);
    if (done) log(`dry run: would remove the check labels and "${WAITING_LABEL}" and close #${issue.number} as completed`);
    return log(`dry run: ${existing ? "would update comment " + existing.id : "would create comment"} on #${issue.number}`);
  }
  // The checks take minutes. If someone closed the issue in the meantime (a maintainer, the stale
  // script), leave it alone, above all don't close it a second time with a different reason.
  if (event.issue || scheduled) {
    const fresh = await gh("GET", `/repos/${repo}/issues/${issue.number}`).catch((e) => warn(`could not re-read the issue: ${e.message}`) ?? null);
    if (fresh?.state === "closed") return log("issue was closed in the meantime, nothing written");
    // closing needs certainty, everything else is safe to write either way
    if (!fresh && done) return log("could not confirm the issue is still open, left for the next check");
  }
  if (existing) {
    await gh("PATCH", `/repos/${repo}/issues/comments/${existing.id}`, { body });
    log(`updated comment ${existing.id} on #${issue.number}`);
  } else {
    const c = await gh("POST", `/repos/${repo}/issues/${issue.number}/comments`, { body });
    log(`created comment ${c.id} on #${issue.number}`);
  }
  if (included) {
    await gh("POST", `/repos/${repo}/issues/${issue.number}/labels`, { labels: [INCLUDED_LABEL] });
    log(`set label "${INCLUDED_LABEL}" on #${issue.number}, every requested domain is on a TIF list`);
    // A label set with the workflow token starts no other workflow, so the reply workflow is started
    // by hand. workflow_dispatch is the one event GitHub lets the workflow token trigger.
    try {
      await gh("POST", `/repos/${repo}/actions/workflows/${REPLY_WORKFLOW}/dispatches`, { ref: process.env.GITHUB_REF_NAME || "main", inputs: { issue: String(issue.number), label: INCLUDED_LABEL } });
      log(`started ${REPLY_WORKFLOW} for #${issue.number}`);
    } catch (e) {
      warn(`"${INCLUDED_LABEL}" is set on #${issue.number}, but ${REPLY_WORKFLOW} could not be started: ${e.message}`);
    }
    return;
  }
  if (done) {
    for (const name of [WAITING_LABEL, ...CHECK_LABELS]) {
      if (!current.has(name)) continue;
      await gh("DELETE", `/repos/${repo}/issues/${issue.number}/labels/${encodeURIComponent(name)}`);
      log(`removed label ${name}`);
    }
    const text = `${domains.length === 1 ? "The requested domain is" : "The requested domains are"} no longer blocked by the HaGeZi lists, so this request is done. Closing it as completed.`;
    await gh("POST", `/repos/${repo}/issues/${issue.number}/comments`, { body: `${text}\n\n${CLEARED_MARKER}` });
    await gh("PATCH", `/repos/${repo}/issues/${issue.number}`, { state: "closed", state_reason: "completed" });
    return log(`closed #${issue.number} as completed, no requested domain is on the lists anymore`);
  }
  try {
    await syncLabels(repo, issue, labels);
  } catch (e) {
    return warn(`label update failed: ${e.message}`);
  }
  // the last security label is gone: tell the maintainer and the reporter, a comment edit notifies nobody
  for (const st of labels) {
    const action = labelAction(st, current.has(st.name));
    if (action === "add") current.add(st.name);
    if (action === "remove") current.delete(st.name);
  }
  if (scheduled && !SECURITY_LABELS.some((l) => current.has(l))) {
    // from here on the request waits for the maintainer, not for the reporter
    if (current.has(WAITING_LABEL)) {
      await gh("DELETE", `/repos/${repo}/issues/${issue.number}/labels/${encodeURIComponent(WAITING_LABEL)}`);
      log(`removed label ${WAITING_LABEL}`);
    }
    const text = "The security DNS blocks and vendor flags on the requested domains are gone, so this request can be looked at again.";
    await gh("POST", `/repos/${repo}/issues/${issue.number}/comments`, { body: `${text}\n\n${CLEARED_MARKER}` });
    log(`posted the all-clear comment on #${issue.number}`);
  }
}

main().catch((e) => {
  console.log(`::error::${cmd(e.message)}`);
  process.exitCode = 1;
});