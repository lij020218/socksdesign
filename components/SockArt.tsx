import { useId } from "react";
import { flatSockSvg, wornSvg, type WornInput } from "@/lib/sockArt";
import type { SockLook } from "@/lib/types";

// SVG 문자열은 카탈로그 값과 형식이 검증된 색상 코드로만 만들어집니다.
const useSvgId = () => useId().replace(/[^a-zA-Z0-9]/g, "");

export function FlatSock({ look }: { look: SockLook }) {
  const id = useSvgId();
  return <div className="art" dangerouslySetInnerHTML={{ __html: flatSockSvg(look, id) }} />;
}

export function WornLegs(props: WornInput & { label?: string }) {
  const id = useSvgId();
  const { label, ...input } = props;
  return (
    <div
      className="art"
      role={label ? "img" : undefined}
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: wornSvg(input, id) }}
    />
  );
}
