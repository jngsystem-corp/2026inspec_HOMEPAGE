import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import PageLayout from "@/components/PageLayout";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import SolutionShot from "./SolutionShot";

const BASE = "https://inspec.jngsystem.co.kr";
const PAGE_URL = `${BASE}/solution/`;
const TITLE = "정보통신설비 점검 관리 시스템 Inspectir(인스펙티어) — 설비 등록부터 점검 이력·보고서까지";
const DESCRIPTION =
  "정보통신설비 성능점검·유지보수 대행에 쓰는 자체 개발 점검 관리 시스템 Inspectir(인스펙티어)를 소개합니다. 설비 등록, 휴대폰 현장 점검, 점검표와 결과 보고서, 회차별 이력을 시연 화면으로 보여 드립니다.";
const SHARE_IMAGE = {
  url: `${BASE}/images/inspectir/share-solution.png`,
  width: 1200,
  height: 630,
  alt: "정보통신 점검 솔루션 Inspectir(인스펙티어) — 설비는 한 번 등록하고, 점검 기록은 계속 이어 갑니다",
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "제이앤지시스템 JNGSYSTEM",
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
};

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${PAGE_URL}#webpage`,
  url: PAGE_URL,
  name: TITLE,
  description: DESCRIPTION,
  inLanguage: "ko-KR",
  isPartOf: { "@id": `${BASE}/#website` },
  publisher: { "@id": `${BASE}/#organization` },
};

const steps = [
  { href: "#register", label: "설비 등록" },
  { href: "#field", label: "현장 점검" },
  { href: "#documents", label: "보고서" },
  { href: "#next", label: "다음 점검" },
];

// 시연타워 부적합 1건 — 그림 속 점검 화면에 적힌 내용과 같다
const defect = [
  { term: "문제가 있는 곳", desc: "지하 2층 주차장 3번 카메라" },
  { term: "확인한 내용", desc: "렌즈가 오염되어 녹화 영상이 흐리게 저장됨" },
  { term: "필요한 조치", desc: "렌즈 세척, 돔 커버 교체" },
];

const documents = [
  { name: "유지보수·관리 점검표", kind: "유지보수·관리 점검(반기별)", content: "설비별 외관·기능·안전 항목의 판정" },
  { name: "성능점검표", kind: "성능점검(연 1회)", content: "설비별 성능 항목의 판정과 부적합 사유" },
  { name: "점검결과 내역서", kind: "성능점검(연 1회)", content: "설비별 점검 결과와 부적합 내역" },
  { name: "성능개선 계획", kind: "성능점검(연 1회)", content: "부적합 항목을 모은 개선 계획" },
  { name: "점검 결과 보고서", kind: "점검 종류별", content: "표지·목차와 해당 점검 종류의 서류를 묶은 한 권" },
];

const rounds = [
  { term: "2026년 성능점검", desc: "설비 7종, 65개 항목 판정. 부적합 1건" },
  { term: "2027년 성능점검", desc: "같은 설비 7종이 점검 전 상태로 표시됨" },
];

const scopes = [
  { title: "계약 기간 동안 포함되는 것", items: ["설비 등록", "점검 기록", "보고서 작성", "설비별 이력 관리"] },
  { title: "계약에 따라 달라지는 것", items: ["점검 대행료", "제공 서류", "전달 방식"] },
];

const CONDITION =
  "당사 정보통신설비 점검·유지보수 계약 고객에게 적용됩니다. 점검 대행료와 제공 서류·전달 방식은 계약 조건에 따릅니다.";

function Tags({ items }: { items: string[] }) {
  return items.map((item) => <Fragment key={item}><span className="ds-tag">{item}</span>{" "}</Fragment>);
}

export default function SolutionPage() {
  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <BreadcrumbSchema items={[{ name: "홈", path: "/" }, { name: "점검 시스템", path: "/solution/" }]} />

      {/* ── 머리 ── */}
      <section className="ds ds-dark bg-bg-inverse">
        <div className="container-main py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-10 lg:gap-14 items-center">
          <div>
            <p className="font-semibold text-brand-110">정보통신설비 성능점검·유지보수 대행</p>
            <h1 className="ds-display-1 mt-3">
              설비는 한 번 등록하고, <br />
              점검 기록은 <span className="whitespace-nowrap">계속 이어 갑니다</span>
            </h1>
            <p className="ds-body-1 mt-5 max-w-[34em]">
              제이앤지시스템은 자체 개발한 점검 관리 시스템 Inspectir(인스펙티어)로 고객 건물의 정보통신설비를 점검합니다.
              처음에 설비 목록을 등록해 두고 점검 때마다 결과를 이어서 기록합니다.
              어느 설비에 어떤 문제가 있었는지 사유와 사진으로 남기고, 점검표와 결과 보고서로 정리합니다.
              다음 점검 때는 담당자가 지난 기록부터 확인합니다.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href="/contact" className="ds-btn ds-btn-1">점검 상담 신청</Link>
              <a href="#documents" className="ds-link">보고서 견본 보기 <span aria-hidden="true">›</span></a>
            </div>
            <p className="ds-cond">
              설비별 이력 관리는 점검·유지보수 계약에 포함되며 별도 시스템 이용료가 없습니다.<br />
              {CONDITION}
            </p>
          </div>
          <SolutionShot
            name="sol-hero" width={1240} height={1200} mobile={{ name: "sol-hero-m", width: 686, height: 700 }} eager
            alt="인스펙티어의 건물 점검 현황 화면, 성능점검 결과보고서 표지, 휴대폰에서 부적합 사유와 사진을 기록한 화면"
          />
        </div>
      </section>

      {/* ── 시연 안내와 순서 ── */}
      <section className="ds bg-bg-1 border-b border-stroke-2" aria-label="페이지 순서">
        <div className="container-main py-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
          <p className="ds-body-2">
            가상 건물 「시연타워」를 인스펙티어로 점검한 과정을 실제 화면으로 보여 드립니다.
            <span className="block ds-support-1">건물·이름·주소·제조사는 모두 가상입니다.</span>
          </p>
          <ol className="grid grid-cols-2 sm:flex gap-x-7 max-sm:w-full">
            {steps.map(({ href, label }, index) => (
              <li key={href}><a href={href} className="ds-link"><span className="text-fg-3">{index + 1}</span>{" "}{label}</a></li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 1 설비 등록 ── */}
      <section id="register" className="ds section-padding scroll-mt-16 bg-bg-2">
        <div className="container-main grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] gap-8 lg:gap-14 items-center">
          <div>
            <p className="ds-eyebrow">1 설비 등록</p>
            <h2 className="ds-title-1 mt-2">어떤 설비가 어디에 몇 대 있는지 먼저 정리합니다</h2>
            <p className="ds-body-1 mt-4">
              당사 담당자가 건물의 점검 대상 설비를 고르고, 장비별 규격·수량·제조사·설치 위치·설치연도를 등록합니다.
            </p>
            <p className="ds-body-1 mt-3">
              이 목록은 건물별로 저장되어 다음 점검에서도 씁니다. 설비가 바뀌면 달라진 내용만 고칩니다.
            </p>
          </div>
          <figure>
            <SolutionShot
              name="sol-register" width={1520} height={960} mobile={{ name: "sol-register-m", width: 686, height: 688 }}
              alt="시연타워의 점검 대상 현황 서식과 영상정보처리기기 시스템 장비 목록. CCTV 카메라 48대와 12대, 녹화장치 2대, 운영 PC 1식이 등록되어 있다"
            />
            <figcaption className="ds-support-1 mt-3">
              시연타워의 점검 대상 설비 7종 가운데 영상정보처리기기(CCTV) 시스템의 장비 목록입니다.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ── 2 현장 점검 ── */}
      <section id="field" className="ds section-padding scroll-mt-16">
        <div className="container-main">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_200px] gap-6 md:gap-14 items-end">
            <div>
              <p className="ds-eyebrow">2 현장 점검</p>
              <h2 className="ds-title-1 mt-2">문제가 있는 설비는 사유와 사진을 남깁니다</h2>
              <p className="ds-body-1 mt-4 max-w-[40em]">
                점검 담당자가 현장에서 휴대폰으로 항목마다 적합·부적합·해당없음을 판정합니다.
                부적합이면 무엇이 문제인지 적고 사진을 붙입니다. 이 내용은 보고서의 「점검항목별 상세」에 그대로 실립니다.
              </p>
            </div>
            <figure className="max-md:flex max-md:items-end max-md:gap-3">
              <SolutionShot
                name="sol-scene" width={480} height={480} className="max-md:w-[120px] max-md:shrink-0"
                alt="안전모를 쓴 점검 담당자가 통신실에서 휴대폰으로 점검 내용을 기록하는 모습"
              />
              <figcaption className="ds-support-1 md:mt-2">현장 점검 모습<br />(AI 생성 이미지)</figcaption>
            </figure>
          </div>
          <SolutionShot
            name="sol-field" width={1920} height={992} mobile={{ name: "sol-field-m", width: 686, height: 1448 }} className="mt-8 md:mt-10"
            alt="휴대폰에서 녹화 영상 재생 및 품질 확인 항목을 부적합으로 판정하고 사유와 사진을 기록한 화면과, 같은 사유와 사진이 실린 보고서의 점검항목별 상세"
          />
          <p className="ds-tags"><Tags items={["시연용 자료", "점검 화면·보고서 일부"]} /></p>
          <dl className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {defect.map(({ term, desc }) => (
              <div key={term} className="border-t-2 border-brand-40 pt-3">
                <dt className="ds-support-1">{term}</dt>
                <dd className="ds-title-3 mt-1">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── 3 보고서 ── */}
      <section id="documents" className="ds section-padding scroll-mt-16 bg-bg-2">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-14 items-center">
            <div>
              <p className="ds-eyebrow">3 보고서</p>
              <h2 className="ds-title-1 mt-2">점검 결과와 개선할 점을 보고서 한 권에 담습니다</h2>
              <p className="ds-body-1 mt-4">
                성능점검 결과보고서는 점검표와 점검결과 내역서, 성능개선 계획을 표지·목차와 함께 한 문서로 묶습니다.
                현장에서 부적합으로 판정한 항목은 성능개선 계획에 모아 적습니다.
              </p>
              <ul className="ds-lines mt-6">
                <li>보고서 표지에는 「보존 5년 (법정)」이라고 표시합니다.</li>
                <li>시연타워의 2026년 성능점검 결과보고서는 66쪽입니다.</li>
              </ul>
            </div>
            <figure>
              <SolutionShot
                name="sol-report" width={1360} height={1192} mobile={{ name: "sol-report-m", width: 686, height: 800 }}
                alt="정보통신설비 성능점검 결과보고서의 표지와, 성능점검표·점검결과 내역서·성능개선 계획이 적힌 목차"
              />
              <figcaption className="ds-tags"><Tags items={["시연용 자료", "제공 서류 견본"]} /></figcaption>
            </figure>
          </div>

          <div className="ds-table-wrap mt-10 md:mt-14">
            <table className="ds-table ds-table-fit">
              <caption>점검 종류별로 작성하는 서류</caption>
              <thead>
                <tr><th scope="col">서류</th><th scope="col">점검 종류</th><th scope="col">담기는 내용</th></tr>
              </thead>
              <tbody>
                {documents.map(({ name, kind, content }) => (
                  <tr key={name}><th scope="row">{name}</th><td>{kind}</td><td>{content}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ds-support-1 mt-3">제공 서류와 전달 방식은 계약 조건에 따라 달라집니다.</p>

          <div className="mt-10 md:mt-12 grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-2 md:gap-14">
            <h3 className="ds-title-2">보고서 수령은 이메일로 확인합니다</h3>
            <p className="ds-body-1">
              이메일로 받은 링크를 열어 회원가입 없이 수령 확인 서명을 할 수 있습니다. 요약 정보가 있으면 함께 볼 수 있습니다.
            </p>
          </div>
        </div>
      </section>

      {/* ── 4 다음 점검 ── */}
      <section id="next" className="ds section-padding scroll-mt-16">
        <div className="container-main grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-14 items-center">
          <div>
            <p className="ds-eyebrow">4 다음 점검</p>
            <h2 className="ds-title-1 mt-2">다음 점검은 지난번 설비 목록에서 시작합니다</h2>
            <p className="ds-body-1 mt-4">
              2026년에 등록한 설비가 2027년 점검 목록에도 나옵니다.
              당사 담당자는 설비별로 지난 점검 결과와 부적합 이력을 확인하고, 이번 점검의 판정과 사진을 새로 기록합니다.
            </p>
            <dl className="ds-lines mt-6">
              {rounds.map(({ term, desc }) => (
                <div key={term}><dt className="ds-eyebrow">{term}</dt><dd className="ds-body-1">{desc}</dd></div>
              ))}
            </dl>
          </div>
          <figure>
            <SolutionShot
              name="sol-next" width={1360} height={1140} mobile={{ name: "sol-next-m", width: 686, height: 1080 }}
              alt="시연타워의 2026년 성능점검 목록에는 설비가 모두 완료로, 2027년 성능점검 목록에는 같은 설비가 대기로 표시된 휴대폰 화면"
            />
            <figcaption className="ds-tags"><Tags items={["시연용 자료", "인스펙티어 실제 화면"]} /></figcaption>
          </figure>
        </div>
      </section>

      {/* ── 계약 범위와 준비 중인 기능(지금 되는 것처럼 쓰지 않는다) ── */}
      <section id="scope" className="ds section-padding scroll-mt-16 bg-bg-2">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-14">
            <div>
              <h2 className="ds-title-1">설비별 이력 관리는 점검 계약에 포함됩니다</h2>
              <p className="ds-body-1 mt-4">점검·유지보수 계약 고객은 별도 시스템 이용료를 내지 않습니다.</p>
              <p className="ds-cond">{CONDITION}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-10">
              {scopes.map(({ title, items }) => (
                <div key={title} className="border-t-2 border-brand-40 pt-4">
                  <h3 className="ds-title-3">{title}</h3>
                  <ul className="ds-lines mt-2 border-t-0">{items.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-10 md:mt-14 pt-6 border-t border-stroke-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3 className="ds-title-3">안내 방송 멘트 생성</h3>
              <span className="ds-badge ds-badge-soon">준비 중</span>
            </div>
            <p className="ds-body-2 mt-2 max-w-[52em]">
              입력한 글을 바탕으로 건물 안내 방송용 문안 초안을 만드는 기능을 준비하고 있습니다.
              추가 기능 중 일부는 유료로 제공될 예정이며, 이용 조건은 기능별로 안내하겠습니다.
            </p>
          </div>
        </div>
      </section>

      {/* ── 상담 신청 ── */}
      <section className="ds ds-dark section-padding-sm bg-bg-inverse">
        <div className="container-main flex flex-wrap items-center justify-between gap-8">
          <div>
            <h2 className="ds-display-2">우리 건물에 필요한 점검을 상담해 보세요</h2>
            <p className="ds-body-1 mt-2">건물 규모와 설비를 알려 주시면 점검 범위와 제공 서류를 안내해 드립니다.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="ds-btn ds-btn-1">점검 상담 신청</Link>
            <a href="tel:02-3444-3570" className="ds-btn ds-btn-2">02-3444-3570</a>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
