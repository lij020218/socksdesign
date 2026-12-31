import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/bagel-fat-one/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "러블리삭스하우스 | 오늘 착장에 어울리는 양말",
  description: "착장 사진을 올리면 어울리는 양말 세 켤레를 골라 신은 모습까지 보여드려요.",
};

export const viewport: Viewport = { themeColor: "#ffd0da" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
