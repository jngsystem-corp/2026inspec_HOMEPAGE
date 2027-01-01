// 실행: node --test tests/functions/baro-inquiry.test.mjs (Node 22.18+ · 외부 전송 0)
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { onRequestPost, sign } from "../../functions/api/baro-inquiry.ts";

const ORIGIN = "https://site.test";
const ENV = { BARO_INQUIRY_URL: "https://baro.test/site-inquiry", BARO_INQUIRY_SECRET: "k".repeat(32) };
const FORM = { formKind: "quote_direct", name: "가짜 담당", phone: "010-0000-0000", email: "fake@example.com", company: "가짜상사", message: "문의 내용: 시험" };
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

async function submit({ body = FORM, origin = ORIGIN, env = ENV, statuses = [200] } = {}) {
  const sent = [];
  globalThis.fetch = async (url, init) => {
    sent.push({ url, ...init });
    return new Response(null, { status: statuses[sent.length - 1] });
  };
  const pending = [];
  const res = await onRequestPost({
    request: new Request(`${ORIGIN}/api/baro-inquiry`, { method: "POST", headers: { Origin: origin }, body: JSON.stringify(body) }),
    env,
    waitUntil: (p) => pending.push(p),
  });
  await Promise.all(pending);
  return { status: res.status, sent };
}

test("연결 사양 v1 서명", async () => {
  assert.equal(
    await sign("baro-site-inquiry-test-vector-key-0001", "1763510400", '{"site":"inspec","form_kind":"contact"}'),
    "v1=21b8652a0b358274e15af761d98218c2f4c4af8c2b3e82295f971426db74375f",
  );
});

test("정상 문의 = 서명해서 1번 전달", async () => {
  const { status, sent } = await submit();
  assert.equal(status, 202);
  assert.equal(sent.length, 1);
  const { headers, body } = sent[0];
  assert.equal(headers["x-baro-site-signature"], await sign(ENV.BARO_INQUIRY_SECRET, headers["x-baro-site-timestamp"], body));
  assert.equal(JSON.parse(body).contact.company, "가짜상사");
});

test("환경값이 없으면 아무것도 보내지 않는다", async () => {
  const { status, sent } = await submit({ env: {} });
  assert.deepEqual([status, sent.length], [204, 0]);
});

test("다른 사이트에서 온 요청·빈 필수 칸은 전달하지 않는다", async () => {
  assert.deepEqual(await submit({ origin: "https://evil.test" }), { status: 403, sent: [] });
  assert.deepEqual(await submit({ body: { ...FORM, phone: " " } }), { status: 400, sent: [] });
});

test("500 은 같은 접수 번호로 다시 보내고, 401 은 다시 보내지 않는다", async () => {
  const retried = await submit({ statuses: [500, 200] });
  assert.equal(retried.sent.length, 2);
  assert.equal(retried.sent[0].body, retried.sent[1].body);
  assert.equal((await submit({ statuses: [401] })).sent.length, 1);
});
