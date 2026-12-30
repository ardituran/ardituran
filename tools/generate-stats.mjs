#!/usr/bin/env node
// Generate GitHub stats and top languages SVG files from the GitHub API.
// Usage: GITHUB_TOKEN=... node tools/generate-stats.mjs dist
// The workflow .github/workflows/stats.yml publishes the output branch.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const username = process.env.GITHUB_USERNAME || "ardituran";
const token = process.env.GITHUB_TOKEN || "";
const outDir = process.argv[2] || "dist";
const api = "https://api.github.com";

const languageColors = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Gherkin: "#5b2063",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Ruby: "#701516",
  Python: "#3572a5",
  Java: "#b07219",
  Go: "#00add8",
  PHP: "#4f5d95",
  "C#": "#178600",
  "C++": "#f34b7d",
  "Jupyter Notebook": "#da5b0b",
  Dockerfile: "#384d54",
  Makefile: "#427819",
  PowerShell: "#012456",
  Kotlin: "#a97bff",
  Swift: "#f05138",
  Dart: "#00b4ab",
  Vue: "#41b883",
  SCSS: "#c6538c",
  MDX: "#fcb32c",
  Batchfile: "#c1f12e",
  "Vim Script": "#199f4b",
  Lua: "#000080",
  Perl: "#0298c3",
  R: "#198ce7",
  Scala: "#c22d40",
  Elixir: "#6e4a7e",
  Erlang: "#b83998",
  Haskell: "#5e5086",
  Clojure: "#db5855",
  Rust: "#dea584",
  Zig: "#ec915c",
  Svelte: "#ff3e00",
  Astro: "#ff5a03",
  Nix: "#7e7eff",
};
const fallbackColor = "#8b949e";

const palettes = {
  light: {
    title: "#24292f",
    value: "#24292f",
    label: "#57606a",
    border: "#d0d7de",
    barTrack: "#eaeef2",
    dot: "#d0d7de",
  },
  dark: {
    title: "#e6edf3",
    value: "#e6edf3",
    label: "#8b949e",
    border: "#30363d",
    barTrack: "#21262d",
    dot: "#30363d",
  },
};

const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": `${username}-profile-stats`,
};
if (token) headers.Authorization = `Bearer ${token}`;

async function getJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function getRepos() {
  const repos = [];
  for (let page = 1; ; page += 1) {
    const batch = await getJson(
      `${api}/users/${username}/repos?per_page=100&type=owner&page=${page}`,
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos.filter((repo) => !repo.fork);
}

async function searchCount(query) {
  const data = await getJson(
    `${api}/search/issues?q=${encodeURIComponent(query)}&per_page=1`,
  );
  return data.total_count;
}

async function commitCount() {
  const data = await getJson(
    `${api}/search/commits?q=${encodeURIComponent(`author:${username}`)}&per_page=1`,
  );
  return data.total_count;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function svgOpen(width, height, palette) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif">
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="none" stroke="${palette.border}" stroke-width="1" />`;
}

function statsSvg(stats, palette, title) {
  const width = 400;
  const height = 200;
  const cells = [
    ["Total stars", stats.stars],
    ["Followers", stats.followers],
    ["Total commits", stats.commits],
    ["Total pull requests", stats.pullRequests],
    ["Total issues", stats.issues],
    ["Public repositories", stats.repos],
  ];
  const columns = [20, 210];
  const rows = [76, 122, 168];
  const parts = [svgOpen(width, height, palette)];
  parts.push(
    `  <text x="20" y="34" font-size="16" font-weight="600" fill="${palette.title}">${escapeXml(title)}</text>`,
  );
  cells.forEach(([label, value], index) => {
    const x = columns[index % 2];
    const y = rows[Math.floor(index / 2)];
    parts.push(
      `  <text x="${x}" y="${y}" font-size="11" letter-spacing="0.4" fill="${palette.label}">${escapeXml(label.toUpperCase())}</text>`,
    );
    parts.push(
      `  <text x="${x}" y="${y + 22}" font-size="22" font-weight="600" fill="${palette.value}">${formatNumber(value)}</text>`,
    );
  });
  parts.push("</svg>");
  return `${parts.join("\n")}\n`;
}

function languagesSvg(languages, palette, title) {
  const width = 400;
  const height = 200;
  const barX = 20;
  const barY = 48;
  const barWidth = width - 40;
  const barHeight = 10;
  const top = languages.slice(0, 6);
  const topBytes = top.reduce((sum, item) => sum + item.bytes, 0);
  const totalBytes = languages.reduce((sum, item) => sum + item.bytes, 0);
  const parts = [svgOpen(width, height, palette)];
  parts.push(
    `  <defs><clipPath id="bar"><rect x="${barX}" y="${barY}" width="${barWidth}" height="${barHeight}" rx="5" /></clipPath></defs>`,
  );
  parts.push(
    `  <text x="20" y="34" font-size="16" font-weight="600" fill="${palette.title}">${escapeXml(title)}</text>`,
  );
  parts.push(
    `  <rect x="${barX}" y="${barY}" width="${barWidth}" height="${barHeight}" rx="5" fill="${palette.barTrack}" />`,
  );
  parts.push(`  <g clip-path="url(#bar)">`);
  let cursor = barX;
  const segments = top.map((item) => ({
    color: languageColors[item.name] || fallbackColor,
    share: totalBytes ? item.bytes / totalBytes : 0,
  }));
  if (totalBytes > topBytes) {
    segments.push({
      color: fallbackColor,
      share: (totalBytes - topBytes) / totalBytes,
    });
  }
  segments.forEach((segment, index) => {
    const segmentWidth =
      index === segments.length - 1
        ? barX + barWidth - cursor
        : Math.max(0, segment.share * barWidth);
    if (segmentWidth > 0.5) {
      parts.push(
        `  <rect x="${cursor.toFixed(2)}" y="${barY}" width="${segmentWidth.toFixed(2)}" height="${barHeight}" fill="${segment.color}" />`,
      );
    }
    cursor += segmentWidth;
  });
  parts.push(`  </g>`);

  const columns = [20, 210];
  const rows = [92, 124, 156];
  top.forEach((item, index) => {
    const x = columns[index % 2];
    const y = rows[Math.floor(index / 2)];
    const percent = totalBytes ? (item.bytes / totalBytes) * 100 : 0;
    const color = languageColors[item.name] || fallbackColor;
    const name = item.name.length > 18 ? `${item.name.slice(0, 17)}…` : item.name;
    parts.push(
      `  <circle cx="${x + 5}" cy="${y - 4}" r="5" fill="${color}" />`,
    );
    parts.push(
      `  <text x="${x + 18}" y="${y}" font-size="13" fill="${palette.value}">${escapeXml(name)}</text>`,
    );
    parts.push(
      `  <text x="${x + 175}" y="${y}" font-size="13" text-anchor="end" fill="${palette.label}">${percent.toFixed(1)}%</text>`,
    );
  });
  parts.push("</svg>");
  return `${parts.join("\n")}\n`;
}

async function main() {
  const [user, repos] = await Promise.all([
    getJson(`${api}/users/${username}`),
    getRepos(),
  ]);

  const languageTotals = new Map();
  for (const repo of repos) {
    const languages = await getJson(repo.languages_url);
    for (const [name, bytes] of Object.entries(languages)) {
      languageTotals.set(name, (languageTotals.get(name) || 0) + bytes);
    }
  }
  const languages = [...languageTotals.entries()]
    .map(([name, bytes]) => ({ name, bytes }))
    .sort((a, b) => b.bytes - a.bytes);

  const [commits, pullRequests, issues] = await Promise.all([
    commitCount(),
    searchCount(`author:${username} type:pr`),
    searchCount(`author:${username} type:issue`),
  ]);

  const stats = {
    stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    followers: user.followers,
    commits,
    pullRequests,
    issues,
    repos: repos.length,
  };

  const displayName = user.name || username;
  await mkdir(outDir, { recursive: true });
  const files = {
    "github-stats.svg": statsSvg(stats, palettes.light, `${displayName} GitHub stats`),
    "github-stats-dark.svg": statsSvg(stats, palettes.dark, `${displayName} GitHub stats`),
    "top-languages.svg": languagesSvg(languages, palettes.light, "Top languages"),
    "top-languages-dark.svg": languagesSvg(languages, palettes.dark, "Top languages"),
  };
  for (const [name, content] of Object.entries(files)) {
    await writeFile(join(outDir, name), content, "utf8");
  }
  console.log(
    `Generated ${Object.keys(files).length} files in ${outDir}: ${formatNumber(stats.stars)} stars, ${formatNumber(stats.commits)} commits, ${formatNumber(stats.pullRequests)} PRs, ${formatNumber(stats.issues)} issues, ${formatNumber(stats.followers)} followers, ${stats.repos} repos, ${languages.length} languages.`,
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
