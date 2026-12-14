import fs from "node:fs";
import path from "node:path";

const [outputDir, stage] = process.argv.slice(2);
if (!outputDir || !["before", "after"].includes(stage)) {
  console.error("Usage: node audit/summarize-lighthouse.mjs <output-directory> before|after");
  process.exit(2);
}

const rows = [];
for (const app of ["website", "backoffice"]) {
  for (const device of ["desktop", "mobile"]) {
    const reportPath = path.join(outputDir, `${app}-${device}.report.json`);
    const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const score = category => Math.round((report.categories[category]?.score ?? 0) * 100);
    rows.push({
      app,
      device,
      performance: score("performance"),
      accessibility: score("accessibility"),
      bestPractices: score("best-practices"),
      seo: score("seo"),
      lcpMs: report.audits["largest-contentful-paint"]?.numericValue ?? null,
      fcpMs: report.audits["first-contentful-paint"]?.numericValue ?? null,
      tbtMs: report.audits["total-blocking-time"]?.numericValue ?? null,
      cls: report.audits["cumulative-layout-shift"]?.numericValue ?? null,
      url: report.finalUrl,
      lighthouseVersion: report.lighthouseVersion,
      hostUserAgent: report.environment?.hostUserAgent ?? null,
      benchmarkIndex: report.environment?.benchmarkIndex ?? null,
      fetchTime: report.fetchTime,
    });
  }
}

const round = value => value == null ? "—" : `${Math.round(value)} ms`;
const captureTimes = rows.map(row => Date.parse(row.fetchTime)).filter(Number.isFinite);
const captureRange = captureTimes.length
  ? `${new Date(Math.min(...captureTimes)).toISOString()} to ${new Date(Math.max(...captureTimes)).toISOString()}`
  : "unknown";
fs.writeFileSync(
  path.join(outputDir, "summary.json"),
  `${JSON.stringify({ stage, results: rows }, null, 2)}\n`,
);

const table = [
  `# Lighthouse ${stage} results`,
  "",
  "| App | Viewport | Performance | Accessibility | Best practices | SEO | LCP | FCP | TBT | CLS |",
  "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...rows.map(row =>
    `| ${row.app} | ${row.device} | ${row.performance} | ${row.accessibility} | ${row.bestPractices} | ${row.seo} | ${round(row.lcpMs)} | ${round(row.fcpMs)} | ${round(row.tbtMs)} | ${row.cls?.toFixed(3) ?? "—"} |`,
  ),
  "",
  `Captured by Lighthouse ${rows[0]?.lighthouseVersion ?? "unknown"} between ${captureRange}.`,
  "This is one local Lighthouse run per viewport. Treat score differences as observations, not causal improvements; repeat runs and compare medians before making performance claims.",
  "Each row has a JSON report, HTML report, trace, DevTools log, and separate JPEG/PNG final screenshot.",
  "",
];
fs.writeFileSync(path.join(outputDir, "summary.md"), `${table.join("\n")}\n`);
