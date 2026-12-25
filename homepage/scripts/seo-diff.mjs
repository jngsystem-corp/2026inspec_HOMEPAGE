// 빌드 결과 두 벌을 비교해 검색 요소·본문·링크·그림이 뜻하지 않게 바뀌지 않았는지 확인한다(외부 패키지 없음).
//
//   node scripts/seo-diff.mjs snapshot <out 폴더 | https://주소> <저장할 파일.json> [커밋 번호]
//   node scripts/seo-diff.mjs compare  <기준본.json> <out 폴더 | https://주소 | 저장본.json> [승인 목록.json]
//
// 승인 목록 = { "/": ["- text main h1 | 옛 글", "+ text main h1 | 새 글"], "*": [모든 쪽 공통] }
// 실제 차이가 승인 목록과 정확히 같을 때만 통과한다(승인했는데 안 바뀐 것도 실패).
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";

// 비교 대상 주소는 고정이다. 새 주소는 따로 검사한다.
const PAGES = [
  "/", "/service/", "/target/", "/equipment/", "/process/",
  "/law/", "/manager-appointment/", "/faq/", "/contact/", "/privacy/",
];
const FILES = ["/robots.txt", "/sitemap.xml"];

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const INLINE = new Set(["a", "abbr", "b", "br", "em", "i", "small", "span", "strong", "sub", "sup", "u"]);
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·" };

const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, name) => {
    if (name[0] !== "#") return ENTITIES[name] ?? whole;
    const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return String.fromCodePoint(code);
  });
const squash = (s) => s.replace(/\s+/g, " ").trim();
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 10);
const sortKeys = (v) =>
  Array.isArray(v) ? v.map(sortKeys)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]))
      : v;

function parseAttrs(raw) {
  const attrs = {};
  for (const m of raw.matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

/** HTML 한 쪽 → 비교할 줄 목록. 짝이 안 맞는 태그는 오류로 본다. */
function extract(html) {
  const lines = [];
  const counts = {};
  const stack = [];
  const links = [];
  let block = null; // 모으는 중인 글 덩어리 { where, text }
  let svg = null;
  let h1 = 0;

  const region = () => stack.map((e) => e.tag).find((t) => ["head", "header", "main", "footer", "nav"].includes(t)) ?? "body";
  const flush = () => {
    if (block && squash(block.text)) lines.push(`text ${block.where} | ${squash(block.text)}`);
    block = null;
  };
  const addText = (text) => {
    const owner = [...stack].reverse().find((e) => !INLINE.has(e.tag))?.tag ?? "root";
    const where = `${region()} ${owner}`;
    if (block && block.where !== where) flush();
    block ??= { where, text: "" };
    block.text += text;
    for (const link of links) link.text += text;
  };

  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(script|style)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>([\s\S]*?)<\/\1>|<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|[^<]+|</gi;
  for (const m of html.matchAll(re)) {
    if (m[0].startsWith("<!")) continue;
    if (m[1]) { // script · style
      const attrs = parseAttrs(m[2]);
      if (attrs.type === "application/ld+json") {
        lines.push(`search json-ld | ${JSON.stringify(sortKeys(JSON.parse(m[3])))}`);
      } else {
        const kind = m[1].toLowerCase() === "style" ? "style" : attrs.src ? "script[src]" : null; // 인라인 스크립트는 화면 데이터라 세지 않는다
        if (kind) counts[kind] = (counts[kind] ?? 0) + 1;
      }
      continue;
    }
    if (!m[5]) { // 글
      if (!svg) addText(decode(m[0]));
      continue;
    }
    const tag = m[5].toLowerCase();
    if (m[4]) { // 닫는 태그
      const open = stack.pop();
      if (open?.tag !== tag) throw new Error(`태그 짝이 맞지 않음: <${open?.tag}> … </${tag}>`);
      if (svg) {
        svg.raw += m[0];
        if (stack.length === svg.depth) {
          lines.push(`image ${region()} svg | ${svg.label} ${hash(svg.raw)}`);
          svg = null;
        }
        continue;
      }
      if (tag === "a") {
        const link = links.pop();
        lines.push(`link ${link.where} | ${link.href} | ${squash(link.text)}`);
      }
      if (!INLINE.has(tag)) flush();
      continue;
    }
    const attrs = parseAttrs(m[6]);
    const selfClosing = VOID.has(tag) || m[6].trimEnd().endsWith("/");
    if (svg) {
      svg.raw += m[0];
      if (!selfClosing) stack.push({ tag });
      continue;
    }
    if (!INLINE.has(tag)) flush();
    if (tag === "br") addText(" ");
    if (tag === "h1") h1 += 1;
    if (tag === "meta" && (attrs.name || attrs.property)) lines.push(`search meta ${attrs.name ?? attrs.property} | ${attrs.content}`);
    if (tag === "link") {
      if (["canonical", "alternate"].includes(attrs.rel)) lines.push(`search ${attrs.rel} | ${attrs.href}`);
      else if (attrs.rel === "preload" && attrs.as === "image") lines.push(`image preload | ${attrs.href ?? ""} ${attrs.imagesrcset ?? ""}`.trimEnd());
      else {
        const kind = `link[${attrs.rel}${attrs.as ? ` ${attrs.as}` : ""}]`;
        counts[kind] = (counts[kind] ?? 0) + 1;
      }
    }
    if (tag === "img") {
      const keep = ["src", "srcset", "alt", "width", "height", "sizes", "loading", "fetchpriority", "style"];
      lines.push(`image ${region()} img | ${keep.filter((k) => k in attrs).map((k) => `${k}="${attrs[k]}"`).join(" ")}`);
    } else if (/gradient|brightness|url\(/.test(attrs.style ?? "")) {
      lines.push(`image ${region()} style | ${attrs.style}`); // 배경 덮개
    }
    for (const name of ["aria-label", "title", "placeholder"]) {
      if (attrs[name]) lines.push(`text ${region()} ${tag}@${name} | ${attrs[name]}`);
    }
    if (tag === "a") links.push({ where: region(), href: attrs.href ?? "", text: "" });
    if (tag === "svg") svg = { raw: m[0], depth: stack.length, label: attrs["aria-hidden"] === "true" ? "장식" : "정보" };
    if (!selfClosing) stack.push({ tag });
  }
  if (stack.length) throw new Error(`닫히지 않은 태그: ${stack.map((e) => e.tag).join(" > ")}`);

  const one = (label, prefix) => {
    const n = lines.filter((l) => l.startsWith(prefix)).length;
    if (n !== 1) throw new Error(`${label} 개수가 1이 아님: ${n}`);
  };
  one("title", "text head title |");
  one("description", "search meta description |");
  one("canonical", "search canonical |");
  lines.push(`search h1 개수 | ${h1}`);
  for (const kind of Object.keys(counts).sort()) lines.push(`count ${kind} | ${counts[kind]}`);
  return lines;
}

function htmlPages(dir) {
  const found = [];
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const path = join(d, name);
      if (statSync(path).isDirectory()) { if (name !== "_next") walk(path); }
      else if (name === "index.html") found.push(`/${relative(dir, d).split(sep).join("/")}/`.replace("//", "/"));
    }
  };
  walk(dir);
  return found.sort();
}

async function load(source) {
  if (source.endsWith(".json")) return JSON.parse(readFileSync(source, "utf8"));
  const remote = /^https?:/.test(source);
  const read = async (path) => {
    if (!remote) return readFileSync(join(source, path.endsWith("/") ? `${path}index.html` : path), "utf8");
    const res = await fetch(new URL(path, source));
    if (!res.ok) throw new Error(`응답 ${res.status}`);
    return res.text();
  };
  const pages = {};
  await Promise.all([...PAGES, ...FILES].map(async (path) => {
    try {
      const body = await read(path);
      pages[path] = FILES.includes(path)
        ? body.trim().split(/\r?\n/).map((l) => `file | ${l.trim()}`)
        : extract(body);
    } catch (error) {
      throw new Error(`${path} 읽기 실패 — ${error.message}`);
    }
  }));
  if (!remote) pages["쪽 목록"] = htmlPages(source).map((p) => `page | ${p}`);
  return { source, pages };
}

/** 순서까지 보는 줄 비교(최장 공통 부분열). */
function diff(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; }
    else if (j >= b.length || (i < a.length && t[i + 1][j] >= t[i][j + 1])) out.push(`- ${a[i++]}`);
    else out.push(`+ ${b[j++]}`);
  }
  return out;
}

/** 승인 목록과 같은 줄을 하나씩 지운다. 남은 것이 문제다. */
function settle(found, approved) {
  const rest = [...approved];
  const unapproved = found.filter((line) => {
    const at = rest.indexOf(line);
    if (at < 0) return true;
    rest.splice(at, 1);
    return false;
  });
  return { unapproved, missing: rest };
}

const [mode, first, second, third] = process.argv.slice(2);
if (mode === "snapshot" && first && second) {
  const data = await load(first);
  writeFileSync(second, JSON.stringify({ commit: third ?? null, ...data }, null, 1));
  console.log(`저장: ${second} (커밋 ${third ?? "미기록"} · ${PAGES.length}쪽)`);
} else if (mode === "compare" && first && second) {
  if (third && !existsSync(third)) throw new Error(`승인 목록이 없음: ${third}`);
  const [base, now] = await Promise.all([load(first), load(second)]);
  const allow = third ? JSON.parse(readFileSync(third, "utf8")) : {};
  let bad = 0;
  for (const page of Object.keys(base.pages)) {
    if (!now.pages[page]) {
      if (page === "쪽 목록") continue; // 실제 주소와 비교할 때는 폴더 목록이 없다
      throw new Error(`${page} 가 비교 대상에 없음`);
    }
    const found = diff(base.pages[page], now.pages[page]);
    const approved = [...(PAGES.includes(page) ? allow["*"] ?? [] : []), ...(allow[page] ?? [])];
    const { unapproved, missing } = settle(found, approved);
    bad += unapproved.length + missing.length;
    console.log(`${unapproved.length + missing.length ? "실패" : "통과"}  ${page}  차이 ${found.length} · 승인 ${approved.length - missing.length}`);
    for (const line of unapproved) console.log(`    승인 안 됨  ${line.slice(0, 400)}`);
    for (const line of missing) console.log(`    승인했는데 없음  ${line.slice(0, 400)}`);
  }
  console.log(bad ? `\n실패 — 문제 ${bad}건` : `\n통과 — 기준본(커밋 ${base.commit ?? "미기록"})과 승인된 차이뿐`);
  process.exitCode = bad ? 1 : 0;
} else {
  console.error("사용법: seo-diff.mjs snapshot <out|주소> <파일> [커밋]  |  compare <기준본.json> <out|주소|저장본> [승인 목록.json]");
  process.exitCode = 2;
}
