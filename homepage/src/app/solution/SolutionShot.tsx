import { getImageProps } from "next/image";

interface ShotFile {
  /** public/images/inspectir/ 안의 파일 이름(확장자 제외) */
  name: string;
  width: number;
  height: number;
}

interface SolutionShotProps extends ShotFile {
  alt: string;
  /** 폰에서는 글자가 읽히도록 크게 자른 그림을 따로 보여 준다 */
  mobile?: ShotFile;
  /** 첫 화면 그림만 켠다 */
  eager?: boolean;
  className?: string;
}

const srcOf = (name: string) => `/images/inspectir/${name}.webp`;

/** 시연용 자료로 찍은 솔루션 화면·서류 그림. 개인정보 검수를 통과한 파일만 쓴다. */
export default function SolutionShot({ name, width, height, alt, mobile, eager, className = "" }: SolutionShotProps) {
  const { props } = getImageProps({ src: srcOf(name), width, height, alt, loading: eager ? "eager" : "lazy" });
  return (
    <picture className={`block ${className}`}>
      {mobile && (
        <source media="(max-width: 767px)" srcSet={srcOf(mobile.name)} width={mobile.width} height={mobile.height} />
      )}
      <img {...props} alt={alt} className="w-full h-auto rounded-card" />
    </picture>
  );
}
