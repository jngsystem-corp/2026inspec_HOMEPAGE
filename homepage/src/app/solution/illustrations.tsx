// 직접 그린 그림. 글자·외부 참조·상표를 넣지 않는다. 실제 서비스 화면처럼 쓰지 않는다.

/** 설비 한 대에 회차별 기록이 이어지는 관계 */
export function RecordFlowArt() {
  return (
    <svg viewBox="0 0 480 360" width="480" height="360" role="img" aria-labelledby="art-record-flow" fill="none" stroke="#0D2B5E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <title id="art-record-flow">건물에 등록한 설비 한 대에 회차별 점검 기록이 차례로 이어지고, 다음 회차 기록이 들어갈 빈 자리가 같은 설비에 연결되어 있다</title>
      <rect width="480" height="360" rx="10" fill="#E8F1FF" stroke="none"/>
      <path d="M20 308h224"/>
      <g transform="translate(28 116)">
        <rect x="18" y="-16" width="30" height="16" rx="3" fill="#FFFFFF"/><path d="M66 0v-26M58-20l8-6 8 6"/>
        <rect width="92" height="192" rx="4" fill="#FFFFFF"/>
        <g fill="#C7E2FF" stroke="none"><rect x="14" y="16" width="18" height="18" rx="2"/><rect x="37" y="16" width="18" height="18" rx="2"/><rect x="14" y="48" width="18" height="18" rx="2"/><rect x="37" y="48" width="18" height="18" rx="2"/><rect x="60" y="48" width="18" height="18" rx="2"/><rect x="14" y="80" width="18" height="18" rx="2"/><rect x="37" y="80" width="18" height="18" rx="2"/><rect x="60" y="80" width="18" height="18" rx="2"/><rect x="14" y="112" width="18" height="18" rx="2"/><rect x="37" y="112" width="18" height="18" rx="2"/><rect x="60" y="112" width="18" height="18" rx="2"/></g>
        <rect x="60" y="16" width="18" height="18" rx="2" fill="#1055AE" stroke="none"/>
        <rect x="33" y="154" width="26" height="38" rx="2" fill="#E8F1FF"/>
      </g>
      <g stroke="#1055AE"><path d="M112 141h76v24" strokeDasharray="2 6"/><path d="M183 163l5 6 5-6"/></g>
      <g transform="translate(148 176)">
        <rect width="80" height="132" rx="6" fill="#FFFFFF"/>
        <g fill="#E8F1FF"><rect x="10" y="14" width="60" height="20" rx="3"/><rect x="10" y="42" width="60" height="20" rx="3"/><rect x="10" y="70" width="60" height="20" rx="3"/><rect x="10" y="98" width="60" height="20" rx="3"/></g>
        <g fill="#1055AE" stroke="none"><circle cx="21" cy="24" r="3"/><circle cx="32" cy="24" r="3"/><circle cx="21" cy="52" r="3"/><circle cx="32" cy="52" r="3"/><circle cx="21" cy="80" r="3"/><circle cx="21" cy="108" r="3"/></g>
        <path d="M44 24h16M44 52h16M44 80h16M44 108h16"/>
      </g>
      <g stroke="#1055AE"><path d="M234 242h18M252 72v216M252 72h14M252 180h14M252 288h14" strokeDasharray="2 6"/><path d="M264 67l6 5-6 5M264 175l6 5-6 5M264 283l6 5-6 5"/></g>
      <g fill="#1055AE" stroke="none"><circle cx="252" cy="72" r="5"/><circle cx="252" cy="180" r="5"/></g><circle cx="252" cy="288" r="5" fill="#FFFFFF" stroke="#1055AE"/>
      <g transform="translate(278 36)"><rect width="178" height="72" rx="6" fill="#FFFFFF"/><rect x="18" y="20" width="36" height="34" rx="3" fill="#E8F1FF"/><path d="M18 31h36M28 15v9M44 15v9"/><path d="M29 42l5 5 9-9" stroke="#1055AE"/><g fill="#C7E2FF" stroke="none"><rect x="72" y="20" width="60" height="4" rx="2"/><rect x="72" y="34" width="86" height="4" rx="2"/><rect x="72" y="48" width="72" height="4" rx="2"/></g></g>
      <g transform="translate(278 144)"><rect width="178" height="72" rx="6" fill="#FFFFFF"/><rect x="18" y="20" width="36" height="34" rx="3" fill="#E8F1FF"/><path d="M18 31h36M28 15v9M44 15v9"/><path d="M29 42l5 5 9-9" stroke="#1055AE"/><g fill="#C7E2FF" stroke="none"><rect x="72" y="20" width="60" height="4" rx="2"/><rect x="72" y="34" width="72" height="4" rx="2"/><rect x="72" y="48" width="86" height="4" rx="2"/></g></g>
      <g transform="translate(278 252)"><rect width="178" height="72" rx="6" strokeDasharray="6 6"/><rect x="18" y="20" width="36" height="34" rx="3" fill="#FFFFFF"/><path d="M18 31h36M28 15v9M44 15v9"/></g>
    </svg>
  );
}

/** 메일 → 요약 확인 → 서명 순서. 실제 화면이 아니다 */
export function SignFlowArt() {
  return (
    <svg viewBox="0 0 640 240" width="640" height="240" role="img" aria-labelledby="art-sign-flow" fill="none" stroke="#0D2B5E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <title id="art-sign-flow">메일로 받은 링크를 열고, 요약 정보가 있으면 확인한 뒤 수령·확인 서명을 하는 순서</title>
      <rect width="640" height="240" fill="#E8F1FF" stroke="none"/>
      <g transform="translate(48 72)"><rect width="136" height="96" rx="8" fill="#FFFFFF"/><path d="M4 8l64 48 64-48"/><circle cx="136" cy="0" r="12" fill="#1055AE" stroke="#FFFFFF"/></g>
      <g transform="translate(252 32)"><rect width="136" height="176" rx="8" fill="#FFFFFF"/><rect x="20" y="22" width="56" height="6" rx="3" fill="#0D2B5E" stroke="none"/><g fill="#C7E2FF" stroke="none"><rect x="44" y="50" width="72" height="4" rx="2"/><rect x="44" y="76" width="60" height="4" rx="2"/><rect x="44" y="102" width="68" height="4" rx="2"/></g><path d="M22 52l4 4 8-8M22 78l4 4 8-8M22 104l4 4 8-8" stroke="#1055AE"/><rect x="20" y="134" width="96" height="24" rx="5" fill="#1055AE" stroke="none"/></g>
      <g transform="translate(456 72)"><rect width="136" height="96" rx="8" fill="#FFFFFF"/><path d="M20 72h96" stroke="#C7E2FF"/><path d="M28 60c10-28 20-28 16-6s12 8 18-4 10 0 14 4 14-2 22-8" stroke="#1055AE"/></g>
      <g stroke="#1055AE"><path d="M198 120h36M402 120h36" strokeDasharray="2 6"/><path d="M233 114l7 6-7 6M437 114l7 6-7 6"/></g>
    </svg>
  );
}

/** 입력한 글 → 문안 초안(장식) */
export function DraftTextArt() {
  return (
    <svg viewBox="0 0 480 360" width="480" height="360" aria-hidden="true" fill="none" stroke="#0D2B5E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="480" height="360" fill="#E8F1FF" stroke="none"/>
      <path d="M28 312h424"/>
      <g transform="translate(48 56)">
        <rect width="188" height="256" rx="10" fill="#FFFFFF"/><rect x="24" y="26" width="72" height="6" rx="3" fill="#0D2B5E" stroke="none"/>
        <path d="M34 52h120a10 10 0 0 1 10 10v64a10 10 0 0 1-10 10H72l-18 18v-18H34a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10z" fill="#E8F1FF"/>
        <path d="M44 76h100M44 94h100M44 112h60"/>
        <g fill="#C7E2FF" stroke="none"><rect x="24" y="174" width="140" height="4" rx="2"/><rect x="24" y="192" width="116" height="4" rx="2"/><rect x="24" y="210" width="84" height="4" rx="2"/></g>
      </g>
      <path d="M160 270l5-19 72-72 14 14-72 72z" fill="#C7E2FF"/><path d="M165 251l14 14M226 190l14 14"/>
      <g stroke="#1055AE"><path d="M256 180h56" strokeDasharray="2 6"/><path d="M311 174l7 6-7 6"/></g>
      <g transform="translate(332 76)">
        <rect x="12" y="12" width="110" height="204" rx="8" fill="#C7E2FF"/>
        <rect width="110" height="204" rx="8" fill="#FFFFFF"/>
        <rect x="16" y="20" width="46" height="6" rx="3" fill="#0D2B5E" stroke="none"/>
        <g fill="#C7E2FF" stroke="none"><rect x="16" y="46" width="78" height="4" rx="2"/><rect x="16" y="62" width="78" height="4" rx="2"/><rect x="16" y="78" width="58" height="4" rx="2"/><rect x="16" y="106" width="78" height="4" rx="2"/><rect x="16" y="122" width="70" height="4" rx="2"/><rect x="16" y="138" width="44" height="4" rx="2"/></g>
        <rect x="16" y="166" width="44" height="18" rx="4" fill="#1055AE" stroke="none"/>
      </g>
    </svg>
  );
}
