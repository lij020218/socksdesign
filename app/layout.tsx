import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "러블리삭스하우스 | 오늘 착장에 어울리는 양말",
  description: "오늘의 착장을 올리면, 어울리는 양말을 골라 신겨드립니다.",
};

export const viewport: Viewport = { themeColor: "#ebebe9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
