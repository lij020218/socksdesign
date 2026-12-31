// 상품 이미지와 예시 룩을 렌더링해 public/에 저장합니다.
// 실행: npm run render:products            전체
//       npm run render:products -- rib-red  이름에 rib-red가 들어간 것만
// (Playwright와 Chromium이 설치되어 있어야 합니다)
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { build } from "esbuild";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("..", import.meta.url).pathname;

const bundle = await build({
  entryPoints: [`${root}scripts/render-entry.ts`],
  bundle: true,
  write: false,
  format: "iife",
});
await mkdir(`${root}public/products`, { recursive: true });
await mkdir(`${root}public/looks`, { recursive: true });

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const open = async () => {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  return page;
};
const pages = await Promise.all([open(), open(), open()]);
const only = process.argv[2] ?? "";
const jobs = (await pages[0].evaluate(() => window.jobs)).filter((j) => j.includes(only));
await Promise.all(
  pages.map(async (page) => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const url = await page.evaluate((j) => window.run(j), job);
      await writeFile(`${root}public/${job}.webp`, Buffer.from(url.split(",")[1], "base64"));
      console.log(job);
    }
  }),
);
await browser.close();
