import { test } from "@playwright/test";
import { execSync } from "child_process";
import path from "path";
import fs from "fs";

async function smoothScrollTo(
  page: any,
  selectorOrY: string | number,
  durationMs: number = 1000,
  margin: number = -50,
  container?: string
) {
  await page.evaluate(
    async (args: {
      selectorOrY: string | number;
      durationMs: number;
      margin: number;
      container?: string;
    }) => {
      const { selectorOrY, durationMs, margin, container } = args;

      // コンテナを取得（未指定の場合はwindow）
      const scrollContainer = container
        ? document.querySelector(container)
        : null;
      const isModal = !!scrollContainer;

      let targetY;
      if (typeof selectorOrY === "string") {
        const el = document.querySelector(selectorOrY);
        if (!el) return;
        if (isModal) {
          // モーダル内の要素の相対位置を取得
          const containerRect = scrollContainer!.getBoundingClientRect();
          const elRect = el.getBoundingClientRect();
          targetY =
            elRect.top -
            containerRect.top +
            scrollContainer!.scrollTop -
            margin;
        } else {
          targetY = (el as HTMLElement).offsetTop - margin;
        }
      } else {
        targetY = Number(selectorOrY);
      }

      const currentY = isModal ? scrollContainer!.scrollTop : window.scrollY;
      const distance = targetY - currentY;
      const steps = Math.max(30, Math.floor(durationMs / 20));

      for (let i = 0; i <= steps; i++) {
        const progress = i / steps;
        // easeInOutQuad easing function
        const eased =
          progress < 0.5
            ? 2 * progress * progress
            : -1 + (4 - 2 * progress) * progress;
        const currentPosition = currentY + distance * eased;

        if (isModal) {
          scrollContainer!.scrollTo(0, currentPosition);
        } else {
          window.scrollTo(0, currentPosition);
        }
        await new Promise((resolve) => setTimeout(resolve, durationMs / steps));
      }
    },
    { selectorOrY, durationMs, margin, container }
  );
  await page.waitForTimeout(200);
}

test("Record localhost:3000 operations", async ({ page }) => {
  // Start recording
  await page.goto("http://localhost:3000/");

  // Wait for page to load
  await page.waitForLoadState("networkidle");

  await smoothScrollTo(page, "#filters", 1000, 0);

  await page.getByRole("button", { name: "男女共通" }).click();
  await page.waitForTimeout(700);

  await page.getByRole("button", { name: "女性向け" }).click();
  await page.waitForTimeout(700);

  await page.getByRole("button", { name: "男性向け" }).click();
  await page.waitForTimeout(700);

  await page.getByRole("button", { name: "◎" }).click();
  await page.waitForTimeout(700);

  await page
    .locator("#filters")
    .getByRole("button", { name: "すべて" })
    .first()
    .click();
  await page.waitForTimeout(800);

  await smoothScrollTo(page, "#gantt-chart", 2000, 0);
  await page.waitForTimeout(500);
  await smoothScrollTo(page, "#explorer", 4000, -200);

  await page.locator("#card-コエンザイムQ10").click();
  await page.waitForTimeout(800);
  const modal = page.locator(".fixed.inset-0 .overflow-y-auto");
  const scrollHeight = await modal.evaluate((el) => el.scrollHeight);
  await smoothScrollTo(
    page,
    scrollHeight,
    3000,
    0,
    ".fixed.inset-0 .overflow-y-auto"
  );
  await page.waitForTimeout(100);
});

test.afterAll(async () => {
  try {
    console.log("Converting video to GIF...");

    const testResultsDir = "tests/test-results";
    let videoPath = "";

    if (fs.existsSync(testResultsDir)) {
      const files = fs.readdirSync(testResultsDir, {
        recursive: true,
        withFileTypes: true,
      });
      const videoFiles = files
        .filter((dirent) => dirent.isFile() && dirent.name.endsWith(".webm"))
        .map((dirent) => {
          const dirPath =
            (dirent as any).parentPath ||
            (dirent as any).path ||
            testResultsDir;
          return path.join(dirPath, dirent.name);
        })
        .sort(
          (a, b) =>
            fs.statSync(b).mtime.getTime() - fs.statSync(a).mtime.getTime()
        );

      if (videoFiles.length > 0) {
        videoPath = videoFiles[0];
      }
    }

    if (videoPath && fs.existsSync(videoPath)) {
      console.log(`Converting: ${videoPath}`);
      const outputGif = "tamalab-recording.gif";
      const palettePath = "/tmp/palette.png";

      // パレット生成
      const ffmpegPaletteCmd = `ffmpeg -y -i "${videoPath}" -vf "fps=10,scale=1280:-1:flags=lanczos,palettegen" "${palettePath}"`;
      execSync(ffmpegPaletteCmd, { stdio: "inherit" });

      // GIF生成
      const ffmpegGifCmd = `ffmpeg -y -i "${videoPath}" -i "${palettePath}" -filter_complex "fps=10,scale=1280:-1:flags=lanczos[x];[x][1:v]paletteuse" "${outputGif}"`;
      execSync(ffmpegGifCmd, { stdio: "inherit" });

      console.log(`GIF created: ${outputGif}`);

      // GIF圧縮処理（画質を保持しつつファイルサイズを削減）
      try {
        console.log("Compressing GIF...");
        const compressedGif = "tamalab-recording-compressed.gif";
        
        // gifsicleを使用した高品質圧縮
        const gifsicleCmd = `gifsicle -O3 --lossy=30 --colors=256 "${outputGif}" -o "${compressedGif}"`;
        execSync(gifsicleCmd, { stdio: "inherit" });
        
        // 圧縮結果を確認
        const originalSize = fs.statSync(outputGif).size;
        const compressedSize = fs.statSync(compressedGif).size;
        const compressionRatio = ((originalSize - compressedSize) / originalSize * 100).toFixed(1);
        
        console.log(`Original size: ${(originalSize / 1024 / 1024).toFixed(2)}MB`);
        console.log(`Compressed size: ${(compressedSize / 1024 / 1024).toFixed(2)}MB`);
        console.log(`Compression ratio: ${compressionRatio}%`);
        console.log(`Compressed GIF created: ${compressedGif}`);
        
        // 元のGIFを削除して圧縮版にリネーム
        fs.unlinkSync(outputGif);
        fs.renameSync(compressedGif, outputGif);
        console.log(`Final GIF: ${outputGif}`);
        
      } catch (compressionError) {
        console.warn("GIF compression failed, keeping original:", compressionError);
      }
    } else {
      console.log("No video files found for conversion");
    }
  } catch (error) {
    console.error("GIF変換に失敗しました:", error);
  }
});
