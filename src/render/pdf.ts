import { spawn } from "node:child_process";
import { access, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function findChromiumBrowser(): Promise<string | null> {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe") : undefined,
    process.env.PROGRAMFILES ? join(process.env.PROGRAMFILES, "Google", "Chrome", "Application", "chrome.exe") : undefined,
    process.env["PROGRAMFILES(X86)"] ? join(process.env["PROGRAMFILES(X86)"], "Google", "Chrome", "Application", "chrome.exe") : undefined,
    process.env.PROGRAMFILES ? join(process.env.PROGRAMFILES, "Microsoft", "Edge", "Application", "msedge.exe") : undefined,
    process.env["PROGRAMFILES(X86)"] ? join(process.env["PROGRAMFILES(X86)"], "Microsoft", "Edge", "Application", "msedge.exe") : undefined,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter((candidate): candidate is string => typeof candidate === "string" && candidate.length > 0);

  for (const candidate of candidates) {
    if (await exists(candidate)) return candidate;
  }
  return null;
}

export async function exportPdf(htmlPath: string, pdfPath: string): Promise<string> {
  const browser = await findChromiumBrowser();
  if (!browser) {
    throw new Error("PDF export requires a locally installed Chromium-based browser. Set CHROME_PATH to its executable.");
  }
  const absoluteHtml = resolve(htmlPath);
  const absolutePdf = resolve(pdfPath);
  await mkdir(dirname(absolutePdf), { recursive: true });
  const profile = await mkdtemp(join(tmpdir(), "outside-in-chromium-"));
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--disable-crash-reporter",
    "--disable-breakpad",
    "--disable-background-networking",
    "--disable-extensions",
    "--no-pdf-header-footer",
    "--virtual-time-budget=5000",
    `--user-data-dir=${profile}`,
    `--print-to-pdf=${absolutePdf}`,
    pathToFileURL(absoluteHtml).href,
  ];

  try {
    await new Promise<void>((resolvePromise, reject) => {
      const child = spawn(browser, args, { shell: false, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
      let stderr = "";
      child.stderr.setEncoding("utf8");
      child.stderr.on("data", (chunk: string) => { stderr += chunk; });
      child.once("error", reject);
      child.once("close", (code) => {
        if (code === 0) resolvePromise();
        else reject(new Error(`Browser PDF export failed with exit code ${code ?? "unknown"}: ${stderr.trim()}`));
      });
    });
  } finally {
    await rm(profile, { recursive: true, force: true });
  }

  if (!(await exists(absolutePdf))) throw new Error("Browser exited successfully but did not create the PDF file.");
  return absolutePdf;
}
