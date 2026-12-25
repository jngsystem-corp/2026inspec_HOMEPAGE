import Image from "next/image";

interface DemoShotProps {
  /** public/images/inspectir/ 안의 파일 이름(확장자 제외) */
  name: string;
  width: number;
  height: number;
  alt: string;
}

/** 시연용 자료로 찍은 화면·서류 그림. 개인정보 검수를 통과한 파일만 쓴다. */
export default function DemoShot({ name, width, height, alt }: DemoShotProps) {
  return (
    <div className="ds-shot">
      <Image
        src={`/images/inspectir/${name}.webp`}
        width={width}
        height={height}
        alt={alt}
        className="w-full h-auto"
      />
    </div>
  );
}
