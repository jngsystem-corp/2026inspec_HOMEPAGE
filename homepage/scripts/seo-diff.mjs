// 빌드 결과 두 벌을 비교해 검색 요소·본문·링크·그림이 뜻하지 않게 바뀌지 않았는지 확인한다(외부 패키지 없음).
//
//   node scripts/seo-diff.mjs snapshot <out 폴더 | https://주소> <저장할 파일.json> [커밋 번호]
//   node scripts/seo-diff.mjs compare  <기준본.json> <out 폴더 | https://주소 | 저장본.json> [승인 목록.json]
//   node scripts/seo-diff.mjs search   <기준본.json> <…>          검색 요소와 h1 만 비교(최초 기준본과 대조할 때)
//
// 승인 목록 = { "/": ["- text main h1 | 옛 글", "+ text main h1 | 새 글"], "*": [모든 쪽 공통] }
// 실제 차이가 승인 목록과 순서까지 같을 때만 통과한다(승인했는데 안 바뀐 것도 실패).
// 검색 요소(title·description·canonical·robots·og·twitter·JSON-LD)와 홈이 아닌 쪽의 h1 은 승인 목록에 적어도 실패한다.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";

// 기존 10쪽은 언제나 있어야 한다. 나중에 생긴 쪽은 기준본에 있을 때부터 비교한다.
const PAGES = [
  "/", "/service/", "/target/", "/equipment/", "/process/",
  "/law/", "/manager-appointment/", "/faq/", "/contact/", "/privacy/",
];
const LATER_PAGES = ["/solution/"];
const FILES = ["/robots.txt", "/sitemap.xml"];

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const INLINE = new Set(["a", "abbr", "b", "br", "em", "i", "small", "span", "strong", "sub", "sup", "u"]);
const GROUPS = new Set(["article", "details", "dl", "figure", "form", "ol", "section", "table", "ul"]); // 묶음의 시작과 끝도 비교한다
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·" };

const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, name) => {
    if (name[0] !== "#") return ENTITIES[name] ?? whole;
    const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return String.fromCodePoint(code);
  });
const squash = (s) => s.replace(/[ \t\r\n\f]+/g, " ").replace(/^ | $/g, ""); // 줄바꿈 방지 공백은 글자로 남긴다
const LOCKED = /^[-+] (search |text head title \|)/;
const H1 = /^[-+] text \S.* h1 \|/;
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 10);
const sortKeys = (v) =>
  Array.isArray(v) ? v.map(sortKeys)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]))
      : v;

function parseAttrs(raw) {
  const attrs = {};
  for (const m of raw.matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const name = m[1].toLowerCase();
    if (name in attrs) throw new Error(`한 태그에 같은 속성이 두 번: ${name}`); // 브라우저는 앞의 것만 쓴다
    attrs[name] = decode(m[2] ?? m[3] ?? m[4] ?? "");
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
  const ids = new Set();

  const region = () => stack.map((e) => e.tag).find((t) => ["head", "header", "main", "footer", "nav"].includes(t)) ?? "body";
  const flush = () => {
    if (block && squash(block.text)) lines.push(`text ${block.where} | ${squash(block.text)}`);
    block = null;
  };
  const addText = (text) => {
    const tags = stack.map((e) => e.tag).filter((t) => !INLINE.has(t) && !["html", "body"].includes(t));
    const where = tags.filter((t, i) => t !== "div" || i === tags.length - 1).join(" ") || "root"; // 글이 놓인 자리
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
      if (svg) svg.raw += m[0];
      else addText(decode(m[0]));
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
      if (GROUPS.has(tag)) lines.push(`tree ${region()} | </${tag}>`);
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
    if (attrs.id) ids.add(attrs.id);
    if ("hidden" in attrs) lines.push(`tree ${region()} | <${tag} hidden>`);
    if (region() !== "head" && ((tag === "meta" && (attrs.name || attrs.property)) || attrs.rel === "canonical"))
      throw new Error(`검색 요소가 head 밖에 있음: ${m[0]}`);
    if (tag === "meta" && (attrs.name || attrs.property)) lines.push(`search meta ${attrs.name ? "name" : "property"}=${attrs.name ?? attrs.property} | ${attrs.content}`);
    if (tag === "link") {
      if (["canonical", "alternate"].includes(attrs.rel)) lines.push(`search ${attrs.rel} | ${attrs.href}`);
      else if (attrs.rel === "preload" && attrs.as === "image") lines.push(`image preload | ${["href", "imagesrcset", "imagesizes", "media"].filter((k) => attrs[k]).map((k) => `${k}="${attrs[k]}"`).join(" ")}`);
      else {
        const kind = `link[${attrs.rel}${attrs.as ? ` ${attrs.as}` : ""}]`;
        counts[kind] = (counts[kind] ?? 0) + 1;
      }
    }
    if (GROUPS.has(tag)) lines.push(`tree ${region()} | <${tag}>`);
    if (tag === "img" || tag === "source") {
      const keep = ["src", "srcset", "media", "alt", "width", "height", "sizes", "loading", "fetchpriority", "style"];
      const fit = (attrs.class ?? "").match(/\bobject-\S+/g)?.join(" ") ?? "";
      lines.push(`image ${region()} ${tag} | ${keep.filter((k) => k in attrs).map((k) => `${k}="${attrs[k]}"`).join(" ")} ${fit}`.trimEnd());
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

  for (const line of lines) {
    const target = line.match(/^link \S+ \| #([^ ]+) \|/)?.[1];
    if (target && !ids.has(decodeURIComponent(target))) throw new Error(`쪽 안 링크의 도착점이 없음: #${target}`);
  }
  const one = (label, prefix) => {
    const n = lines.filter((l) => l.startsWith(prefix)).length;
    if (n !== 1) throw new Error(`${label} 개수가 1이 아님: ${n}`);
  };
  one("title", "text head title |");
  one("description", "search meta name=description |");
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
  const later = LATER_PAGES.filter((path) => remote || existsSync(join(source, path)));
  await Promise.all([...PAGES, ...later, ...FILES].map(async (path) => {
    try {
      const body = await read(path);
      pages[path] = FILES.includes(path)
        ? body.trim().split(/\r?\n/).map((l) => `file | ${l.trim()}`)
        : extract(body);
    } catch (error) {
      if (later.includes(path) && error.message === "응답 404") return;
      throw new Error(`${path} 읽기 실패 — ${error.message}`);
    }
  }));
  if (!remote) pages["쪽 목록"] = htmlPages(source).map((p) => `page | ${p}`);
  return { source, pages };
}

/** 기준본에 아직 없는 새 쪽은 견줄 것이 없으므로 꼭 맞아야 하는 값만 본다. */
function checkNewPage(path, lines) {
  const url = `https://inspec.jngsystem.co.kr${path}`;
  for (const need of [`search canonical | ${url}`, `search meta property=og:url | ${url}`, "search meta name=robots | index, follow", "search h1 개수 | 1"])
    if (!lines.includes(need)) throw new Error(`새 쪽 ${path} 에 없음: ${need}`);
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

/** 승인 목록(쪽별 · 공통)을 앞에서부터 순서대로 맞춰 본다. 남은 것이 문제다. */
function settle(found, lists, page) {
  const rest = lists.map((list) => [...list]);
  const unapproved = found.filter((line) => {
    if (LOCKED.test(line) || (H1.test(line) && page !== "/")) return true;
    const list = rest.find((l) => l[0] === line);
    list?.shift();
    return !list;
  });
  return { unapproved, missing: rest.flat() };
}

const [mode, first, second, third] = process.argv.slice(2);
if (mode === "snapshot" && first && second) {
  const data = await load(first);
  writeFileSync(second, JSON.stringify({ commit: third ?? null, ...data }, null, 1));
  console.log(`저장: ${second} (커밋 ${third ?? "미기록"} · ${PAGES.length}쪽)`);
} else if ((mode === "compare" || mode === "search") && first && second) {
  if (third && !existsSync(third)) throw new Error(`승인 목록이 없음: ${third}`);
  const [base, now] = await Promise.all([load(first), load(second)]);
  const allow = third ? JSON.parse(readFileSync(third, "utf8")) : {};
  for (const [name, data] of [["기준본", base], ["비교 대상", now]])
    for (const path of [...PAGES, ...FILES])
      if (!data.pages[path]?.length) throw new Error(`${name}에 ${path} 가 없음`);
  for (const key of Object.keys(allow))
    if (key !== "*" && !base.pages[key]) throw new Error(`승인 목록의 주소가 기준본에 없음: ${key}`);
  for (const path of LATER_PAGES)
    if (!base.pages[path] && now.pages[path]) checkNewPage(path, now.pages[path]);
  let bad = 0;
  for (const page of Object.keys(base.pages)) {
    if (page === "쪽 목록" && !now.pages[page]) continue; // 실제 주소와 비교할 때는 폴더 목록이 없다
    if (!now.pages[page]) throw new Error(`비교 대상에 ${page} 가 없음`);
    let found = diff(base.pages[page], now.pages[page]);
    if (mode === "search") found = found.filter((line) => LOCKED.test(line) || H1.test(line));
    const isPage = [...PAGES, ...LATER_PAGES].includes(page);
    const { unapproved, missing } = settle(found, [allow[page] ?? [], isPage ? allow["*"] ?? [] : []], page);
    const problems = unapproved.length + missing.length;
    bad += problems;
    console.log(`${problems ? "실패" : "통과"}  ${page}  차이 ${found.length} · 승인 ${found.length - unapproved.length}`);
    for (const line of unapproved) console.log(`    승인 안 됨  ${line.slice(0, 400)}`);
    for (const line of missing) console.log(`    승인했는데 없음  ${line.slice(0, 400)}`);
  }
  console.log(bad ? `\n실패 — 문제 ${bad}건` : `\n통과 — 기준본(커밋 ${base.commit ?? "미기록"})과 승인된 차이뿐`);
  process.exitCode = bad ? 1 : 0;
} else {
  console.error("사용법: seo-diff.mjs snapshot <out|주소> <파일> [커밋]  |  compare|search <기준본.json> <out|주소|저장본> [승인 목록.json]");
  process.exitCode = 2;
}
