/**
 * 문의 폼 → BaroOS 접수함 전달 (POST /api/baro-inquiry).
 *
 * 메일(Web3Forms) 발송에 덧붙이는 길이다 — 여기서 실패해도 메일 접수와 방문자 화면은 그대로다.
 * 계약 = baro 저장소 Story 18.5 「연결 사양 v1」(서명·헤더·응답·재시도).
 * 봇 확인(Turnstile)을 통과한 문의만 전달한다 — 통과하지 못한 문의는 메일로만 남는다.
 * 환경값(Cloudflare Pages · Production)이 하나라도 없으면 아무것도 하지 않는다:
 *   BARO_INQUIRY_URL     https://<BaroOS Supabase>/functions/v1/site-inquiry
 *   BARO_INQUIRY_SECRET  이 사이트 전용 서명 키(32자 이상 · BaroOS 에 등록한 값과 같은 값)
 *   BARO_TURNSTILE_SECRET  봇 확인 비밀 키(폼의 BOT_CHECK_SITEKEY 와 한 쌍)
 */
const SITE = "inspec";
const FORM_KINDS = ["consultation", "quote_direct"];
const MAX_BODY_BYTES = 32_768;
const MESSAGE_MAX = 4_000; // BaroOS 가 2,000자로 줄이고 표식을 남긴다 — 여기서는 전송 크기만 지킨다
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const BOT_CHECK_ACTION = "baro-inquiry"; // 폼의 위젯과 같은 값
const ATTEMPT_TIMEOUT_MS = 6_000;
const RETRY_DELAYS_MS = [1_000, 5_000]; // waitUntil 한도(30초) 안에서 끝나는 만큼만

interface Env {
  BARO_INQUIRY_URL?: string;
  BARO_INQUIRY_SECRET?: string;
  BARO_TURNSTILE_SECRET?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
}

const text = (value: unknown, max: number): string =>
  typeof value === "string" ? [...value.trim()].slice(0, max).join("") : "";

/** 브라우저가 보낸 값 → 연결 사양 본문. 꼭 있어야 할 값이 없으면 null. */
export function buildPayload(raw: unknown, now: Date): string | null {
  if (typeof raw !== "object" || raw === null) return null;
  const input = raw as Record<string, unknown>;
  const formKind = FORM_KINDS.find((kind) => kind === input.formKind);
  const name = text(input.name, 100);
  const phone = text(input.phone, 40);
  const message = text(input.message, MESSAGE_MAX);
  if (!formKind || !name || !phone || !message) return null;

  const email = text(input.email, 255);
  return JSON.stringify({
    site: SITE,
    form_kind: formKind,
    submission_id: crypto.randomUUID(),
    submitted_at: now.toISOString(),
    // 메일 주소가 BaroOS 상한(120자)을 넘으면 요청 전체가 거절되므로 그 칸만 뺀다(전화는 필수라 연락은 된다)
    contact: { name, phone, email: email.length <= 120 ? email : "", company: text(input.company, 100) },
    message,
    tracking: typeof input.tracking === "object" && input.tracking !== null ? input.tracking : {},
  });
}

/** `v1=` + hex(HMAC-SHA256(키, "v1:<초>:<site>:" + 본문)) */
export async function sign(secret: string, timestamp: string, body: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`v1:${timestamp}:${SITE}:${body}`));
  return `v1=${Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

/** 봇 확인 토큰 검증. 통과 200 · 거절 403 · 확인 서버 장애 503 */
async function verifyBotCheck(secret: string, token: unknown, hostname: string): Promise<200 | 403 | 503> {
  if (typeof token !== "string" || !token || token.length > 2_048) return 403;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
    });
    const result = (await res.json()) as { success?: boolean; hostname?: string; action?: string; "error-codes"?: string[] };
    if (result.success && result.hostname === hostname && result.action === BOT_CHECK_ACTION) return 200;
    console.error(`baro-inquiry: 봇 확인 거절 ${(result["error-codes"] ?? []).join(",") || "사이트·용도 불일치"}`);
    return res.status >= 500 ? 503 : 403;
  } catch {
    console.error("baro-inquiry: 봇 확인 서버 응답 없음");
    return 503;
  }
}

async function deliver(url: string, secret: string, body: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    let status = 0; // 0 = 통신 실패·시간 초과
    try {
      const timestamp = String(Math.floor(Date.now() / 1000));
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-baro-site": SITE,
          "x-baro-site-timestamp": timestamp,
          "x-baro-site-signature": await sign(secret, timestamp, body),
        },
        body,
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      });
      status = res.status;
    } catch {
      // 아래에서 재시도
    }
    if (status === 200) return;
    console.error(`baro-inquiry: 전달 실패 status=${status} attempt=${attempt + 1}`); // 문의 내용은 적지 않는다
    if ((status !== 0 && status < 500) || attempt >= RETRY_DELAYS_MS.length) return;
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
  }
}

export const onRequestPost = async ({ request, env, waitUntil }: PagesContext): Promise<Response> => {
  // 같은 사이트의 폼에서 온 요청만 받는다
  if (request.headers.get("Origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
  if (!env.BARO_INQUIRY_URL || !env.BARO_INQUIRY_SECRET || !env.BARO_TURNSTILE_SECRET) return new Response(null, { status: 204 });

  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return new Response(null, { status: 413 });

  let payload: string | null = null;
  let token: unknown;
  try {
    const input: unknown = JSON.parse(raw);
    payload = buildPayload(input, new Date());
    token = (input as { botCheckToken?: unknown }).botCheckToken;
  } catch {
    // 아래에서 400
  }
  if (payload === null) return new Response(null, { status: 400 });

  const verdict = await verifyBotCheck(env.BARO_TURNSTILE_SECRET, token, new URL(request.url).hostname);
  if (verdict !== 200) return new Response(null, { status: verdict });

  waitUntil(deliver(env.BARO_INQUIRY_URL, env.BARO_INQUIRY_SECRET, payload));
  return new Response(null, { status: 202 });
};
