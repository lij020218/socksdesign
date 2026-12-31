import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 착용 합성 API가 상품 사진 파일을 직접 읽습니다.
  outputFileTracingIncludes: { "/api/try-on": ["./public/**/*"] },
};

export default nextConfig;
