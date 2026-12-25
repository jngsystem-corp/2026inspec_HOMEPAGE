import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import PageLayout from "@/components/PageLayout";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import DemoShot from "@/components/DemoShot";
import { DraftTextArt, RecordFlowArt, SignFlowArt } from "./illustrations";

const BASE = "https://inspec.jngsystem.co.kr";
const PAGE_URL = `${BASE}/solution/`;
const TITLE = "정보통신설비 점검 관리 시스템 Inspectir(인스펙티어) — 설비 등록부터 점검 이력·보고서까지";
const DESCRIPTION =
  "정보통신설비 성능점검·유지보수 대행에 쓰는 자체 개발 점검 관리 시스템 Inspectir(인스펙티어)를 소개합니다. 설비 등록, 휴대폰 현장 점검, 점검표와 결과 보고서, 회차별 이력을 시연 화면으로 보여 드립니다.";
const SHARE_IMAGE = {
  url: `${BASE}/images/inspectir/share-solution.png`,
  width: 1200,
  height: 630,
  alt: "정보통신 점검 솔루션 Inspectir(인스펙티어) — 한 번 등록한 설비에 다음 점검 기록도 이어집니다",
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

const documents = [
  { name: "유지보수·관리 점검표", kind: "유지보수·관리 점검(반기별)", content: "설비별 외관·기능·안전 항목의 판정" },
  { name: "성능점검표", kind: "성능점검(연 1회)", content: "설비별 성능 항목의 판정과 부적합 내역" },
  { name: "성능개선 계획", kind: "성능점검", content: "부적합 항목을 모은 개선 계획" },
  { name: "점검 결과 보고서", kind: "점검 종류별", content: "표지·목차와 해당 점검 종류의 서류를 묶은 한 권" },
];

const equipment = [
  { name: "CCTV 카메라", spec: "돔형 2MP", count: "48대", maker: "가나전자(가상)", place: "지하 1~3층 주차장·각 층 복도", year: "2021" },
  { name: "CCTV 카메라", spec: "불릿형 4MP", count: "12대", maker: "가나전자(가상)", place: "건물 외곽·출입구", year: "2021" },
  { name: "녹화장치(NVR/DVR)", spec: "NVR 32채널", count: "2대", maker: "가나전자(가상)", place: "지하 1층 방재실", year: "2021" },
  { name: "운영 PC", spec: "관제용 PC", count: "1식", maker: "다라시스템(가상)", place: "지하 1층 방재실", year: "2021" },
];

const DEFECT = "지하 2층 주차장 3번 카메라 렌즈 오염으로 녹화 영상이 흐리게 저장됨. 렌즈 세척 및 돔 커버 교체 필요.";

const defectRecords = [
  { name: "성능점검표", cell: "점검결과 · 비고", content: `부적합 — ${DEFECT}` },
  { name: "점검결과 내역서", cell: "부적합 내역", content: DEFECT },
  { name: "성능개선 계획", cell: "부적합사항 · 개선사항", content: "녹화 영상 재생 및 품질 확인 [부적합] — 개선 조치 필요" },
];

const phoneSteps = [
  { title: "장비 선택", desc: "등록해 둔 장비가 점검 목록으로 나옵니다.", alt: "시연타워 2026 성능점검의 점검 대상 설비 7종 목록 — 모두 대기 상태" },
  { title: "항목 판정", desc: "적합·부적합·해당없음 가운데 고릅니다.", alt: "영상정보처리기기 시스템의 점검 항목 목록과 적합·부적합·해당없음 버튼" },
  { title: "사유와 사진", desc: "부적합은 사유를 적고 사진을 첨부합니다.", alt: "녹화 영상 재생 및 품질 확인 항목의 부적합 판정, 사유 글과 사진 1장" },
  { title: "장비별 완료", desc: "부적합 건수가 장비 옆에 표시됩니다.", alt: "점검 대상 설비 7종이 모두 완료되고 영상정보처리기기 시스템에 부적합 1이 표시된 목록" },
  { title: "진행현황", desc: "남은 항목이 있는지 확인합니다.", alt: "전체 진행률 100퍼센트, 65개 항목 가운데 65개 판정, 부적합 1건이 표시된 화면" },
];

const scopes = [
  { title: "당사 담당자가 하는 일", items: ["Inspectir(인스펙티어)로 설비를 등록", "점검 결과를 같은 설비 이력에 이어서 관리", "점검표와 결과 보고서를 작성", "설비별로 지난 점검 결과와 부적합 이력을 확인"] },
  { title: "계약별로 달라지는 것", items: ["점검 대행료", "제공 서류", "전달 방식", "세부 조건은 계약 시 안내"] },
];

function Tags({ items }: { items: string[] }) {
  return items.map((item) => <Fragment key={item}><span className="ds-tag">{item}</span>{" "}</Fragment>);
}

export default function SolutionPage() {
  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <BreadcrumbSchema items={[{ name: "홈", path: "/" }, { name: "점검 시스템", path: "/solution/" }]} />

      {/* ── 머리 ── */}
      <section className="ds ds-dark section-padding bg-bg-inverse">
        <div className="container-main grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 lg:gap-14 items-center">
          <div>
            <h1 className="ds-display-1 text-balance">
              한 번 등록한 설비에 <span className="whitespace-nowrap">다음 점검</span> 기록도 이어집니다
            </h1>
            <p className="ds-body-1 mt-4 max-w-[34em]">
              제이앤지시스템은 정보통신설비 점검을 대행할 때 자체 개발한 점검 관리 시스템 Inspectir(인스펙티어)를 씁니다.
              당사 점검 담당자가 설비를 등록하고 이후 점검 결과를 같은 설비 이력에 이어서 관리합니다.
              설비가 바뀌면 목록을 수정하고 점검 때마다 판정과 사진을 새로 기록합니다.
              이 기록을 바탕으로 점검표와 결과 보고서를 작성합니다.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href="/contact" className="ds-btn ds-btn-1">점검 상담 신청</Link>
              <a href="#documents" className="ds-link">고객이 받는 서류 <span aria-hidden="true">›</span></a>
            </div>
            <p className="ds-cond">
              이 설비별 이력 관리는 점검·유지보수 계약에 포함되며 별도 시스템 이용료가 없습니다.<br />
              당사 정보통신설비 점검·유지보수 계약 고객에게 적용됩니다. 점검 대행료와 제공 서류·전달 방식은 계약 조건에 따릅니다.
            </p>
          </div>
          <figure>
            <div className="ds-art"><RecordFlowArt /></div>
            <figcaption className="ds-tags"><Tags items={["기록 흐름 예시"]} /></figcaption>
          </figure>
        </div>
      </section>

      {/* ── 한 흐름 ── */}
      <section className="ds section-padding bg-bg-2">
        <div className="container-main">
          <h2 className="ds-title-1">설비 등록부터 보고서까지 한 흐름</h2>
          <p className="ds-body-1 ds-read mt-3">
            가상 건물 「시연타워」에 점검 대상 설비 7종을 등록하고, 2026년 성능점검 65개 항목을 휴대폰 화면에서 입력한 결과입니다.
          </p>
          <ol className="mt-6 md:mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
            <li>
              <DemoShot name="flow-1-register" width={760} height={812} alt="시연타워의 영상정보처리기기 장비 4줄과 점검 대상 설비 목록이 등록된 화면" />
              <h3 className="ds-title-3 mt-4"><span className="inline-block min-w-4 text-link">1</span>{" "}대상 장비 등록</h3>
              <p className="ds-body-2 mt-1">건물과 점검 대상 설비를 고르고, 장비별 규격·수량·설치 위치·설치연도를 적습니다.</p>
            </li>
            <li>
              <DemoShot name="flow-2-field" width={760} height={811} alt="등록한 점검 대상 설비 7종이 점검 목록에 뜬 휴대폰 화면과, 한 항목을 부적합으로 판정하고 사유와 사진을 남긴 휴대폰 화면" />
              <h3 className="ds-title-3 mt-4"><span className="inline-block min-w-4 text-link">2</span>{" "}휴대폰 현장 점검</h3>
              <p className="ds-body-2 mt-1">등록한 장비가 점검 목록에 그대로 뜹니다. 적합·부적합·해당없음 가운데 고르고, 부적합 항목에는 사유와 사진을 남깁니다.</p>
            </li>
            <li>
              <DemoShot name="flow-3-report" width={760} height={812} alt="영상정보처리기기 성능점검표와 점검결과 내역서 두 장" />
              <h3 className="ds-title-3 mt-4"><span className="inline-block min-w-4 text-link">3</span>{" "}점검표·보고서 정리</h3>
              <p className="ds-body-2 mt-1">판정과 사유는 성능점검표와 점검결과 내역서에, 사진은 점검항목별 상세에 들어가고 보고서 한 권으로 묶입니다.</p>
            </li>
          </ol>
          <p className="ds-tags">
            <Tags items={["시연용 자료", "인스펙티어 실제 화면"]} />
            <span className="ds-support-1">이 쪽의 건물·이름·주소·제조사는 모두 가상입니다.</span>
          </p>
        </div>
      </section>

      {/* ── 고객이 받는 서류 ── */}
      <section id="documents" className="ds section-padding scroll-mt-16">
        <div className="container-main">
          <h2 className="ds-title-1">고객이 받는 서류</h2>
          <p className="ds-body-1 ds-read mt-3">
            점검 기록을 바탕으로 점검표와 결과 보고서를 작성합니다. 제공 서류와 전달 방법은 계약 범위에 따라 안내해 드립니다.
          </p>
          <div className="mt-6 md:mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-14 items-center">
            <div>
              <h3 className="ds-title-2">보고서 한 권으로 묶습니다</h3>
              <ul className="ds-lines mt-4">
                <li>성능점검 결과보고서는 표지·목차·점검표·점검결과 내역서·성능개선 계획을 한 문서로 묶습니다.</li>
                <li>표지에 「보존 5년 (법정)」이 표기됩니다.</li>
                <li>발행본은 발행 시점의 내용을 그대로 보관합니다.</li>
                <li>시연타워의 2026년 성능점검 결과보고서는 66쪽입니다.</li>
              </ul>
            </div>
            <figure>
              <DemoShot name="report-book" width={1382} height={966} alt="왼쪽은 보고서 디자인 선택과 1차 발행 이력이 보이는 화면, 오른쪽은 정보통신설비 성능점검 결과보고서 표지와 목차" />
              <figcaption className="ds-tags"><Tags items={["시연용 자료", "제공 서류 견본"]} /></figcaption>
            </figure>
          </div>
          <div className="ds-table-wrap mt-10 md:mt-14" tabIndex={0} role="region" aria-label="점검 종류별 서류 표">
            <table className="ds-table">
              <caption>점검 종류별 작성 서류</caption>
              <thead>
                <tr><th scope="col">서류</th><th scope="col">점검 종류</th><th scope="col">담기는 내용</th><th scope="col">제공 조건</th></tr>
              </thead>
              <tbody>
                {documents.map(({ name, kind, content }) => (
                  <tr key={name}><th scope="row">{name}</th><td>{kind}</td><td>{content}</td><td>계약 범위에 따라 별도 안내</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── 설비 등록과 회차별 이력 ── */}
      <section className="ds section-padding bg-bg-2">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 lg:gap-14 items-center">
            <div className="lg:order-2">
              <h2 className="ds-title-1">설비 등록과 회차별 이력</h2>
              <p className="ds-body-1 mt-4">
                등록한 설비 목록은 건물에 저장됩니다. 당사 담당자는 설비별로 지난 점검 결과와 부적합 이력을 확인할 수 있습니다.
              </p>
              <ol className="ds-lines mt-6">
                <li>
                  <p className="ds-eyebrow">2026년 · 장비 등록</p>
                  <p className="ds-title-3">시연타워 점검 대상 7종</p>
                  <p className="ds-body-2 mt-1">영상정보처리기기 시스템 외 6종</p>
                </li>
                <li>
                  <p className="ds-eyebrow">2026년 성능점검</p>
                  <p className="ds-title-3">65개 항목 판정 · 부적합 1건</p>
                  <p className="ds-body-2 mt-1">영상정보처리기기 17항목 = 적합 15 · 부적합 1 · 해당없음 1</p>
                </li>
                <li>
                  <p className="ds-eyebrow">2027년 성능점검</p>
                  <p className="ds-title-3">같은 점검 대상 설비 7종이 점검 목록에 다시 나옵니다</p>
                  <p className="ds-body-2 mt-1">당사 담당자가 「점검 시작」을 누르면 새 회차가 열립니다. 판정과 사진은 새로 기록합니다.</p>
                </li>
              </ol>
            </div>
            <figure>
              <DemoShot name="once-2027" width={1382} height={912} alt="왼쪽은 설비현황이 완료된 상태에서 2027년 점검 시작을 안내하는 시연타워 건물 화면, 오른쪽은 2026년에 등록한 점검 대상 설비 7종이 2027년 성능점검 목록에 뜬 휴대폰 화면" />
              <figcaption className="ds-tags"><Tags items={["시연용 자료", "내부 점검 화면"]} /></figcaption>
            </figure>
          </div>
          <div className="ds-table-wrap mt-10 md:mt-14" tabIndex={0} role="region" aria-label="시연타워 영상정보처리기기 시스템 장비 목록 표">
            <table className="ds-table">
              <caption>시연타워에 등록한 장비 — 영상정보처리기기 시스템</caption>
              <thead>
                <tr>
                  <th scope="col">설비명</th><th scope="col">규격</th><th scope="col" className="ds-num">수량</th>
                  <th scope="col">제조사</th><th scope="col">설치 위치</th><th scope="col" className="ds-num">설치연도</th>
                </tr>
              </thead>
              <tbody>
                {equipment.map(({ name, spec, count, maker, place, year }) => (
                  <tr key={spec}>
                    <th scope="row">{name}</th><td>{spec}</td><td className="ds-num">{count}</td>
                    <td className="whitespace-nowrap">{maker}</td><td>{place}</td><td className="ds-num">{year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── 휴대폰 현장 점검 ── */}
      <section className="ds section-padding">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-14 items-center">
            <div>
              <h2 className="ds-title-1">휴대폰 현장 점검</h2>
              <p className="ds-body-1 mt-4">부적합 항목에는 사유를 적고 현장 사진을 함께 첨부할 수 있습니다.</p>
              <dl className="ds-lines mt-6 *:grid *:grid-cols-[88px_minmax(0,1fr)] *:gap-4 [&_dt]:font-semibold [&_dt]:text-fg-3">
                <div><dt>설비명</dt><dd>영상정보처리기기 시스템</dd></div>
                <div><dt>점검 항목</dt><dd>녹화 영상 재생 및 품질 확인</dd></div>
                <div><dt>결과</dt><dd><span className="ds-badge ds-badge-danger">부적합</span></dd></div>
                <div><dt>사유</dt><dd>{DEFECT}</dd></div>
                <div><dt>사진</dt><dd>1장</dd></div>
                <div><dt>점검자</dt><dd>김점검</dd></div>
              </dl>
            </div>
            <figure>
              <DemoShot name="field-scene" width={1360} height={765} alt="통신실에서 휴대폰으로 점검을 기록하는 장면을 그린 이미지와 실제 인스펙티어 휴대폰 화면" />
              <figcaption className="ds-tags">
                <Tags items={["시연용 자료", "배경 = AI 생성 이미지", "휴대폰 화면 = 인스펙티어 실제 화면"]} />
              </figcaption>
            </figure>
          </div>
          <ol className="mt-10 md:mt-14 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-x-4 gap-y-6 md:gap-5">
            {phoneSteps.map(({ title, desc, alt }, index) => (
              // 폰에서는 판정·사유가 읽히도록 3번 화면만 한 줄을 다 쓴다
              <li key={title} className={index === 2 ? "max-md:col-span-2 max-md:[&_.ds-shot]:max-w-[280px] max-md:[&_.ds-shot]:mx-auto" : undefined}>
                <DemoShot name={`step-${index + 1}`} width={417} height={839} alt={alt} />
                <h3 className="ds-title-3 mt-4"><span className="inline-block min-w-4 text-link">{index + 1}</span>{" "}{title}</h3>
                <p className="ds-body-2 mt-1">{desc}</p>
              </li>
            ))}
          </ol>
          <p className="ds-tags"><Tags items={["시연용 자료", "내부 점검 화면"]} /></p>
        </div>
      </section>

      {/* ── 점검 결과에서 개선계획으로 ── */}
      <section className="ds section-padding bg-bg-2">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 lg:gap-14 items-center">
            <div className="lg:order-2">
              <h2 className="ds-title-1">점검 결과에서 개선계획으로</h2>
              <p className="ds-body-1 mt-4">성능점검에서 확인한 부적합 항목을 모아 성능개선 계획을 작성할 수 있습니다.</p>
              <p className="ds-body-2 mt-4">현장에서 적은 사유와 사진은 보고서의 「점검항목별 상세」에 같은 내용으로 실립니다.</p>
            </div>
            <figure>
              <DemoShot name="item-detail-ng" width={1364} height={866} alt="보고서의 점검항목별 상세 — 녹화 영상 재생 및 품질 확인 부적합, 비고란의 사유와 카메라 예시 사진 1장" />
              <figcaption className="ds-tags"><Tags items={["시연용 자료", "제공 서류 견본"]} /></figcaption>
            </figure>
          </div>
          <div className="ds-table-wrap mt-10 md:mt-14" tabIndex={0} role="region" aria-label="부적합 1건이 서류에 적힌 내용 표">
            <table className="ds-table ds-table-fit">
              <caption>부적합 1건이 서류마다 적힌 내용</caption>
              <thead><tr><th scope="col">서류</th><th scope="col">칸</th><th scope="col">적힌 내용</th></tr></thead>
              <tbody>
                {defectRecords.map(({ name, cell, content }) => (
                  <tr key={name}>
                    <th scope="row" className="md:whitespace-nowrap">{name}</th><td className="md:whitespace-nowrap">{cell}</td><td>{content}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ds-tags"><Tags items={["시연용 자료"]} /></p>
        </div>
      </section>

      {/* ── 메일 열람·확인 서명 (그린 순서 예시) ── */}
      <section className="ds section-padding">
        <div className="container-main grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-14 items-center">
          <div>
            <h2 className="ds-title-1">메일 열람·확인 서명</h2>
            <p className="ds-body-1 mt-4">
              메일로 받은 링크에서 별도 회원가입 없이 수령·확인 서명을 할 수 있으며, 요약 정보가 있는 경우 함께 확인할 수 있습니다.
            </p>
            <a href="#scope" className="ds-link mt-4">점검 계약에 포함되는 범위 <span aria-hidden="true">›</span></a>
          </div>
          <figure>
            <div className="ds-art"><SignFlowArt /></div>
            <figcaption className="ds-tags"><Tags items={["순서 예시 · 실제 화면 아님"]} /></figcaption>
          </figure>
        </div>
      </section>

      {/* ── 점검 계약에 포함되는 범위 ── */}
      <section id="scope" className="ds section-padding scroll-mt-16 bg-bg-2">
        <div className="container-main">
          <h2 className="ds-title-1">점검 계약에 포함되는 범위</h2>
          <p className="ds-body-1 ds-read mt-3">
            한 번 등록한 설비를 기준으로 점검 때마다 기록을 쌓습니다. 이 설비별 이력 관리는 점검·유지보수 계약에 포함되며 별도 시스템 이용료가 없습니다.
          </p>
          <p className="ds-cond">
            당사 정보통신설비 점검·유지보수 계약 고객에게 적용됩니다. 점검 대행료와 제공 서류·전달 방식은 계약 조건에 따릅니다.
          </p>
          <div className="mt-6 md:mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6 lg:gap-10 *:border-t-2 *:border-brand-40 *:pt-4">
            <div>
              <h3 className="ds-title-3">포함되는 것 <span className="ds-support-1 whitespace-nowrap font-normal tracking-normal">점검·유지보수 계약 기간 동안</span></h3>
              <ul className="ds-lines mt-2 border-t-0"><li>설비 등록</li><li>점검 기록</li><li>보고서 작성</li><li>이력 관리</li></ul>
            </div>
            {scopes.map(({ title, items }) => (
              <div key={title}>
                <h3 className="ds-title-3">{title}</h3>
                <ul className="ds-lines mt-2 border-t-0">{items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 준비 중인 기능 — 지금 되는 것처럼 쓰지 않는다 ── */}
      <section className="ds section-padding">
        <div className="container-main grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-14 items-center">
          <div className="lg:order-2">
            <h2 className="ds-title-1">준비 중인 건물 관리 기능</h2>
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3 className="ds-title-2">안내 방송 멘트 생성</h3>
              <span className="ds-badge ds-badge-soon">준비 중</span>
            </div>
            <p className="ds-body-1 mt-3">
              입력한 글을 바탕으로 건물 안내 방송용 문안 초안을 만드는 기능을 준비하고 있습니다.
              추가 기능 중 일부는 유료로 제공될 예정이며, 이용 조건은 기능별로 안내하겠습니다.
            </p>
          </div>
          <div className="ds-art"><DraftTextArt /></div>
        </div>
      </section>

      {/* ── 상담 신청 ── */}
      <section className="ds ds-dark section-padding-sm bg-bg-inverse">
        <div className="container-main flex flex-wrap items-center justify-between gap-8">
          <div>
            <h2 className="ds-display-2">점검 상담 신청</h2>
            <p className="ds-body-1 mt-2">제공 서류와 전달 방법은 계약 범위에 따라 안내해 드립니다.</p>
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
