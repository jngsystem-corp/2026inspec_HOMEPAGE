/** 끝의 / 차이를 무시하고 지금 보고 있는 쪽인지 비교한다(trailingSlash 때문에 주소는 /service/, 메뉴는 /service). */
export function isCurrentPath(pathname: string, href: string): boolean {
  const normalize = (path: string) => path.replace(/\/+$/, "") || "/";
  return normalize(pathname) === normalize(href);
}
