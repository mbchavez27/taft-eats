import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import lighthouse, { desktopConfig, generateReport } from "lighthouse";

/**
 * Scores the site with Lighthouse, from 0 to 100. Needs the site running with samples, at SITE_URL or
 * http://localhost:3000. Every page is measured a few times and the middle one counts, because one slow
 * moment of the computer changes a score. The full reports go to lighthouse-report.
 */
const site = process.env.SITE_URL ?? "http://localhost:3000";
const runs = 3;
const port = 9333;
const reports = new URL("../lighthouse-report/", import.meta.url);

const pages = [
  { name: "Home", path: "/" },
  { name: "Restaurant", path: "/restaurants/kanto-kusina" },
];
const devices = [
  { name: "phone", config: undefined },
  { name: "laptop", config: desktopConfig },
];
/** The lowest score that passes. Speed has some room, because the computers of GitHub are not equally fast. */
const categories = [
  { id: "performance", name: "Performance", lowest: 80 },
  { id: "accessibility", name: "Accessibility", lowest: 100 },
  { id: "best-practices", name: "Best practices", lowest: 95 },
  { id: "seo", name: "SEO", lowest: 100 },
];

const scoreOf = (result, id) => Math.round((result.categories[id].score ?? 0) * 100);

async function measure(url, config) {
  const results = [];
  for (let run = 0; run < runs; run++) {
    const { lhr } = await lighthouse(url, { port, logLevel: "error", onlyCategories: categories.map(({ id }) => id) }, config);
    if (lhr.runtimeError) throw new Error(`${url}: ${lhr.runtimeError.message}`);
    results.push(lhr);
  }
  results.sort((a, b) => scoreOf(a, "performance") - scoreOf(b, "performance"));
  return results[Math.floor(runs / 2)];
}

mkdirSync(reports, { recursive: true });
const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });
const rows = [];
let isTooLow = false;

try {
  for (const page of pages) {
    for (const device of devices) {
      const result = await measure(new URL(page.path, site).href, device.config);
      writeFileSync(new URL(`${page.name}-${device.name}.html`.toLowerCase(), reports), generateReport(result, "html"));
      const scores = categories.map(({ id, name, lowest }) => {
        const score = scoreOf(result, id);
        const isLow = score < lowest;
        isTooLow ||= isLow;
        console.log(`${isLow ? "TOO LOW" : "ok"}  ${page.name}, ${device.name}, ${name}: ${score}, at least ${lowest}`);
        return isLow ? `**${score}** (needs ${lowest})` : String(score);
      });
      rows.push([`${page.name}, ${device.name}`, ...scores]);
    }
  }
} finally {
  await browser.close();
}

// Shows the scores on the page of the run on GitHub.
if (process.env.GITHUB_STEP_SUMMARY) {
  const header = ["Page", ...categories.map(({ name }) => name)];
  const table = [header, header.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Lighthouse\n\n${table}\n`);
}

process.exitCode = isTooLow ? 1 : 0;
