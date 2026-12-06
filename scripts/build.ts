/**
 * Writes the cards (cards/*.svg) and the README's two lists from what read.ts reads. .github/workflows/cards.yml runs
 * it every hour and commits whatever changed. A card or list whose source failed stays as last committed; the run
 * fails only when a card has never been drawn at all. The desk is always drawn: without tokens.ci its screen says NO SIGNAL.
 *
 *   CARDS_GITHUB_TOKEN=… node scripts/build.ts
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import type { Size, Theme } from "./draw.ts";
import { desk } from "./desk.ts";
import { listed, replaceBlock, renderList, tokyoDate } from "./figures.ts";
import { ai, files, year } from "./panels.ts";
import { readDaily, readDesk, readFiles, readGithub, readPosts, readTokens, readYear } from "./read.ts";

const root = new URL("../", import.meta.url);
const VARIANTS = [["dark", "wide"], ["light", "wide"], ["dark", "narrow"], ["light", "narrow"]] as const;
const path = (card: string, theme: Theme, size: Size) => `cards/${card}-${theme}${size === "narrow" ? "-narrow" : ""}.svg`;

const problems: string[] = [];
async function attempt<T>(what: string, run: () => Promise<T>): Promise<T | null> {
  try {
    return await run();
  } catch (error) {
    problems.push(`${what}: ${(error as Error).message}`);
    return null;
  }
}

const [screen, daily, posts, github, tokens] = await Promise.all([
  readDesk(),
  attempt("Daily", () => readDaily()),
  attempt("blog feed", () => readPosts()),
  attempt("GitHub", () => readGithub()),
  attempt("tokens.ci", () => readTokens()),
]);
const yearCard = github && (await attempt("GitHub calendar", () => readYear(github)));
const filesCard = github && posts && (await attempt("blog", () => readFiles(github, posts)));
const shown = (daily ?? []).filter(listed);

const cards: Record<string, ((t: Theme, s: Size) => string) | null> = {
  desk: (t, s) => desk(t, s, { asOf: tokyoDate(), ...screen, daily: shown.slice(0, 3) }),
  year: yearCard ? (t, s) => year(t, s, yearCard) : null,
  ai: tokens ? (t, s) => ai(t, s, tokens) : null,
  files: filesCard ? (t, s) => files(t, s, filesCard) : null,
};

await mkdir(new URL("cards/", root), { recursive: true });
let fatal = false;
for (const [card, draw] of Object.entries(cards)) {
  for (const [theme, size] of VARIANTS) {
    const file = new URL(path(card, theme, size), root);
    if (draw) await writeFile(file, draw(theme, size));
    else if (!existsSync(file)) fatal = true;
  }
  console.log(`${card}: ${draw ? "drawn" : "kept"}`);
}

let readme = await readFile(new URL("README.md", root), "utf8");
if (posts) readme = replaceBlock(readme, "writing", renderList(posts.filter(listed).map(p => ({ title: p.title, link: p.link, date: new Date(p.at).toISOString().slice(0, 10) }))));
if (daily) readme = replaceBlock(readme, "daily", renderList(shown.slice(0, 5)));
await writeFile(new URL("README.md", root), readme);

for (const p of problems) console.log(`::warning::${p}`);
if (fatal) {
  console.log("::error::a card has never been drawn and its source failed");
  process.exit(1);
}
