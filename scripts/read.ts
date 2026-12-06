/**
 * Everything the cards and lists show, read once per run of build.ts. Each reader throws when its source fails, and
 * build.ts then keeps that card or list as last committed. GitHub needs a token (CARDS_GITHUB_TOKEN, a repo secret: a
 * classic token with no scopes): GraphQL wants one for any query, and search and the repo reads run past the
 * anonymous limit. Every other source is public and keyless.
 */
import { nowFromSources, tokensLastDays, type NowData } from "./draw.ts";
import { dailyEntry, feedItems, tokenFigures, tokyoDate, yearFigures, type DailyEntry, type FeedItem, type TokensProfile } from "./figures.ts";
import type { FilesCard, YearCard } from "./panels.ts";

const USER = "pseudoyu";
const API = "https://api.github.com";
const UA = "pseudoyu-profile-cards";

/** The open-source rows, in the order they are listed; `commits` counts my commits, `PRs` my merged pull requests. */
export const OPEN_SOURCE = [
  { repo: "DIYgod/RSSHub", name: "RSSHub", role: "Core maintainer", unit: "commits" },
  { repo: "multica-ai/multica", name: "Multica", role: "Telegram integration maintainer", unit: "PRs" },
  { repo: "egoist/mygo", name: "MyGo", role: "Contributor", unit: "PRs" },
  { repo: "DIYgod/pinky", name: "Pinky", role: "Contributor", unit: "PRs" },
  { repo: "21stware/bowel", name: "Bowel", role: "Maintainer", unit: "PRs" },
  { repo: "RSSNext/Folo", name: "Folo", role: "Contributor", unit: "PRs" },
] as const;

async function get(url: string, init: RequestInit = {}, ms = 20_000) {
  const res = await fetch(url, { ...init, headers: { "User-Agent": UA, ...(init.headers as Record<string, string>) }, signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`${res.status} on ${url.split("?")[0]}`);
  return res;
}

function token() {
  const t = process.env.CARDS_GITHUB_TOKEN;
  if (!t) throw new Error("CARDS_GITHUB_TOKEN is not set");
  return t;
}
const gh = (path: string) => get(`${API}${path}`, { headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token()}` } });
const json = async <T>(path: string) => (await gh(path)).json() as Promise<T>;

async function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await get(`${API}/graphql`, { method: "POST", headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
  const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (!body.data || body.errors?.length) throw new Error(`GitHub GraphQL: ${body.errors?.map(e => e.message).join("; ") ?? "no data"}`);
  return body.data;
}

/** Every page of a list endpoint. */
async function all<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const batch = await json<T[]>(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

/** My merged public PRs, one repo name per PR. Search stops at 1,000 results, so a range over that is split in two. */
async function mergedPrs(from = "2010-01-01", to = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)): Promise<string[]> {
  type Page = { total_count: number; items: { repository_url: string }[] };
  const q = encodeURIComponent(`author:${USER} type:pr is:merged is:public merged:${from}..${to}`);
  const first = await json<Page>(`/search/issues?q=${q}&per_page=100&page=1`);
  if (first.total_count > 1000 && from < to) {
    const mid = new Date((Date.parse(from) + Date.parse(to)) / 2).toISOString().slice(0, 10);
    const next = new Date(Date.parse(mid) + 86_400_000).toISOString().slice(0, 10);
    return [...(await mergedPrs(from, mid)), ...(await mergedPrs(next, to))];
  }
  const items = [...first.items];
  for (let page = 2; items.length < first.total_count && page <= 10; page++) items.push(...(await json<Page>(`/search/issues?q=${q}&per_page=100&page=${page}`)).items);
  if (items.length < first.total_count) throw new Error(`search returned ${items.length} of ${first.total_count} PRs`);
  return items.map(i => i.repository_url.replace(`${API}/repos/`, ""));
}

/** My commits on a repo's default branch, from the last page number of a one-per-page listing. */
async function commitCount(repo: string) {
  const res = await gh(`/repos/${repo}/commits?author=${USER}&per_page=1`);
  const last = res.headers.get("link")?.match(/[?&]page=(\d+)>; rel="last"/);
  return last ? Number(last[1]) : ((await res.json()) as unknown[]).length;
}

/** GitHub's side: merged PRs, own repos' stars, and the open-source rows. Shared by cards 01 and 03. */
export async function readGithub() {
  const [prs, owned, rows] = await Promise.all([
    mergedPrs(),
    all<{ fork: boolean; stargazers_count: number }>(`/users/${USER}/repos?type=owner`),
    Promise.all(OPEN_SOURCE.map(async p => ({ ...p, stars: (await json<{ stargazers_count: number }>(`/repos/${p.repo}`)).stargazers_count, commits: p.unit === "commits" ? await commitCount(p.repo) : 0 }))),
  ]);
  const byRepo: Record<string, number> = {};
  for (const r of prs) byRepo[r] = (byRepo[r] ?? 0) + 1;
  const source = owned.filter(r => !r.fork);
  return {
    mergedPrs: prs.length,
    prRepos: Object.keys(byRepo).length,
    ownStars: source.reduce((s, r) => s + r.stargazers_count, 0),
    sourceRepos: source.length,
    projects: rows.map(p => ({ name: p.name, role: p.role, stars: p.stars, mine: p.unit === "commits" ? p.commits : byRepo[p.repo] ?? 0, unit: p.unit })),
  };
}
export type Github = Awaited<ReturnType<typeof readGithub>>;

/** Card 01: this year's calendar (private contributions included, as every viewer sees it) and its languages. */
export async function readYear(github: Github): Promise<YearCard> {
  const asOf = tokyoDate();
  const year = Number(asOf.slice(0, 4));
  const head = "query($login: String!, $from: DateTime!, $to: DateTime!) { user(login: $login) { contributionsCollection(from: $from, to: $to) {";
  const vars = { login: USER, from: `${year}-01-01T00:00:00+09:00`, to: `${year}-12-31T23:59:59+09:00` };
  type C = { user: { contributionsCollection: { contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] } } } };
  type R = { user: { contributionsCollection: { commitContributionsByRepository: { contributions: { totalCount: number }; repository: { primaryLanguage: { name: string } | null } | null }[] } } };
  const [cal, repos] = await Promise.all([
    graphql<C>(`${head} contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`, vars),
    graphql<R>(`${head} commitContributionsByRepository(maxRepositories: 100) { contributions { totalCount } repository { primaryLanguage { name } } } } } }`, vars),
  ]);
  const days = cal.user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays).map(d => ({ date: d.date, count: d.contributionCount }));
  if (days.length < 365) throw new Error(`calendar has ${days.length} days`);
  const langs = repos.user.contributionsCollection.commitContributionsByRepository.flatMap(r => (r.repository ? [{ commits: r.contributions.totalCount, language: r.repository.primaryLanguage?.name ?? null }] : []));
  const { mergedPrs, prRepos, ownStars, sourceRepos } = github;
  return { ...yearFigures(year, asOf, days, langs), mergedPrs, prRepos, ownStars, sourceRepos };
}

/** tokens.ci's public profile (about 320KB), read once a run: the desk's screen and card 02 both use it. */
let profile: Promise<TokensProfile> | undefined;
const tokensProfile = () => (profile ??= get("https://tokens.ci/api/users/pseudoyu").then(r => r.json() as Promise<TokensProfile>));

/** Card 02. */
export const readTokens = async () => tokenFigures(await tokensProfile());

/** The blog: posts in pseudoyu.com's source tree (pages/zh/YYYY/…) and the year of the first. */
async function blogCount() {
  const tree = await json<{ truncated: boolean; tree: { path: string; type: string }[] }>("/repos/pseudoyu/pseudoyu.com/git/trees/HEAD?recursive=1");
  if (tree.truncated) throw new Error("pseudoyu.com tree truncated");
  const years = tree.tree.flatMap(i => (i.type === "blob" ? i.path.match(/^pages\/zh\/(\d{4})\/.+\.mdx?$/)?.slice(1) ?? [] : []));
  if (!years.length) throw new Error("no posts in pseudoyu.com");
  return { posts: years.length, since: Math.min(...years.map(Number)) };
}

/** The blog feed's newest posts, dated by the feed itself (UTC: a post stamped 23:59 would move a day in Tokyo). */
export async function readPosts(n = 3): Promise<FeedItem[]> {
  const items = feedItems(await (await get("https://www.pseudoyu.com/feed.xml")).text(), n);
  if (!items.length) throw new Error("blog feed: no posts");
  return items;
}

/** Card 03. */
export async function readFiles(github: Github, posts: FeedItem[]): Promise<FilesCard> {
  const { posts: count, since } = await blogCount();
  return { asOf: tokyoDate(), projects: github.projects, posts: count, since, latest: { title: posts[0].title, date: new Date(posts[0].at).toISOString().slice(0, 10) } };
}

/** The Daily (t.me/pseudoyulife, mirrored on pseudoyu.com/daily): its newest posts, synced ones included. */
export async function readDaily(n = 5): Promise<DailyEntry[]> {
  const items = feedItems(await (await get("https://www.pseudoyu.com/daily/feed.xml")).text(), n);
  if (!items.length) throw new Error("Daily feed: no posts");
  return items.map(dailyEntry);
}

/** The desk's screen: heyanpo's reading (song, agents, which machines are on) and tokens.ci's past week. */
export async function readNow(): Promise<NowData> {
  const heyanpo = async (path: string) => (await get(`https://heyanpo.com/api/${path}`, { headers: { Accept: "application/json" } }, 8000)).json() as Promise<unknown>;
  const [home, records, tokens] = await Promise.allSettled([heyanpo("home"), heyanpo("records"), tokensProfile().then(p => tokensLastDays(p))]);
  const value = <T>(r: PromiseSettledResult<T>) => (r.status === "fulfilled" ? r.value : null);
  for (const [name, r] of [["heyanpo home", home], ["heyanpo records", records], ["tokens.ci", tokens]] as const)
    if (r.status === "rejected") console.log(`::warning::${name}: ${(r.reason as Error).message}`);
  return nowFromSources(value(home), value(records), value(tokens));
}
