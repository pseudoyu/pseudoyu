/**
 * The README's top picture, a desk: who, one line on what I do these days, and on the desk the Machine with the live
 * reading on its screen. Same frame, type, grid and palette as the sheets under it (panels.ts), so they read as one.
 *
 * The objects are pseudoyu.com's desk (branch feat/machine-redesign: MachineCrt.vue, the desk scene's lamp, mini and
 * printer) drawn flat, in that branch's colours (src/styles/poi.css: plastic, navy glass, cream phosphor). Each one
 * shows something real or nothing: the screen the reading from heyanpo and tokens.ci, the mini one light per agent
 * running, the printer the Daily's (@pseudoyulife) newest posts on its slip, the lamp lit in the dark version.
 * The desk's floor plan and photo prints stay off: no house on GitHub.
 *
 * Motion is CSS inside the SVG, which GitHub's <img> runs (no script runs there): the cursor blinks, one band of light
 * rolls down the glass, the mini's lights breathe. All of it stops under prefers-reduced-motion.
 */
import { SEL, T, TOKENS, clock, esc, fit, floored, frame, groove, width, type NowData, type Size, type Theme } from "./draw.ts";
import type { DailyEntry } from "./figures.ts";

// ---------------------------------------------------------------------------
// Palette: pseudoyu.com feat/machine-redesign, src/styles/poi.css
// ---------------------------------------------------------------------------

const OBJ = {
  light: {
    caseA: "#dfd8c6", caseB: "#cbc2ab", caseC: "#bdb49d", caseHi: "#f6f1e4", caseLo: "#8c8471", caseK: "#3b362d", plateA: "#3a3933", plateB: "#0e0e0d",
    deskTop: "#bfb59d", deskFront: "#8c8471", deskSeam: "#b1a78e", deskK: "#3b362d", mini: "#f6f1e4", miniK: "#8c8471", ledOff: "#b5ad98",
    slip: "#fbf8f0", slipInk: "#3f3a31", shade: "#dfd8c6", lampBase: "#1d1b17",
  },
  dark: {
    caseA: "#262625", caseB: "#171716", caseC: "#262625", caseHi: "#3c3c3a", caseLo: "#000000", caseK: "#6e6e6b", plateA: "#050505", plateB: "#050505",
    deskTop: "#161513", deskFront: "#0d0c0b", deskSeam: "#1d1c19", deskK: "#3c3c3a", mini: "#2b2b29", miniK: "#6e6e6b", ledOff: "#3c3c3a",
    slip: "#d9d3c3", slipInk: "#2a2722", shade: "#2b2b29", lampBase: "#050505",
  },
} as const;
const GLASS = { mid: "#0c1a3d", core: "#13265a", rim: "#060d22", edge: "#2a3f73", text: "#ece4cf", dim: "#8d93a8" };

function css(theme: Theme) {
  const o = OBJ[theme];
  return `.cs{fill:url(#case);stroke:${o.caseK}}.chi{fill:none;stroke:${o.caseHi}}.clo{fill:none;stroke:${o.caseLo}}`
    + `.scw{fill:${o.caseHi};stroke:${o.caseLo}}.grl{stroke:${o.caseLo};stroke-width:1}`
    + `.pl{fill:url(#plate)}.plt{fill:${GLASS.text};font-size:8px;font-weight:600;letter-spacing:.14em}.plt .b{fill:#8b8b88}`
    + `.bz{fill:url(#plate);stroke:${o.caseK}}.gl{fill:url(#glass);stroke:${GLASS.edge}}`
    + `.sl{fill:#000;opacity:.22}.roll{fill:url(#roll)}`
    + `.ph{fill:${GLASS.text};font-size:10px;letter-spacing:.04em}.ph .k{fill:${GLASS.dim}}.ph.dim{fill:${GLASS.dim}}.ph .y,.y{fill:${SEL}}`
    + `.dt{fill:${o.deskTop}}.df{fill:${o.deskFront}}.dk{fill:none;stroke:${o.deskK}}.ds{fill:none;stroke:${o.deskSeam}}`
    + `.mn{fill:${o.mini};stroke:${o.miniK}}.lo-{fill:${o.ledOff}}.led{fill:${GLASS.text}}`
    + `.slp{fill:${o.slip};stroke:${o.caseLo}}.sli{fill:${o.slipInk};font-size:8px;letter-spacing:.02em}.sli.h{font-weight:600;letter-spacing:.06em}.sli.m{opacity:.62;font-size:7px;letter-spacing:.08em}.tear{fill:none;stroke:${o.caseLo};stroke-dasharray:2 2}`
    + `.shd{fill:${o.shade};stroke:${o.caseK}}.lb{fill:${o.lampBase}}.arm{stroke:${o.lampBase};stroke-width:3;fill:none;stroke-linecap:round}`
    + `.lit{fill:url(#cone)}.bulb{fill:#ffe3a8}`
    + `.cur{animation:blink 1.06s steps(1,end) infinite}@keyframes blink{50%{opacity:0}}`
    + `.roll{animation:roll 9s linear infinite}@keyframes roll{from{transform:translateY(-36px)}to{transform:translateY(140px)}}`
    + `.led{animation:breathe 4.8s ease-in-out infinite}@keyframes breathe{50%{opacity:.6}}`
    + `@media (prefers-reduced-motion:reduce){.cur,.roll,.led{animation:none}.roll{display:none}}`
    + `.id{fill:${TOKENS[theme].text2};font-size:12px;letter-spacing:.01em}`;
}

function defs(theme: Theme) {
  const o = OBJ[theme];
  return `<defs>`
    + `<linearGradient id="case" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="${o.caseA}"/><stop offset=".7" stop-color="${o.caseB}"/><stop offset="1" stop-color="${o.caseC}"/></linearGradient>`
    + `<linearGradient id="plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.plateA}"/><stop offset="1" stop-color="${o.plateB}"/></linearGradient>`
    + `<radialGradient id="glass" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="${GLASS.core}"/><stop offset=".55" stop-color="${GLASS.mid}"/><stop offset="1" stop-color="${GLASS.rim}"/></radialGradient>`
    + `<linearGradient id="roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ece4cf" stop-opacity="0"/><stop offset=".5" stop-color="#ece4cf" stop-opacity=".07"/><stop offset="1" stop-color="#ece4cf" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd48a" stop-opacity=".28"/><stop offset="1" stop-color="#ffd48a" stop-opacity="0"/></linearGradient>`
    + `<pattern id="lines" width="4" height="3" patternUnits="userSpaceOnUse"><rect y="2" width="4" height="1" class="sl"/></pattern>`
    + `</defs>`;
}

// ---------------------------------------------------------------------------
// The objects, each drawn at its own origin and placed with a transform
// ---------------------------------------------------------------------------

/** The Machine: MachineCrt.vue's case, plate, grille, eye, bezel, glass and knobs, 250 by 200. */
function machine(lines: string) {
  const screw = (x: number, y: number) => `<circle class="scw" cx="${x}" cy="${y}" r="2.5"/><path class="grl" d="M${x - 1.6} ${y}H${x + 1.6}"/>`;
  const grille = Array.from({ length: 18 }, (_, i) => `<path class="grl" d="M${128 + i * 4.2} 10V24"/>`).join("");
  return `<rect class="cs" x=".5" y=".5" width="249" height="199"/><path class="chi" d="M1.5 198.5V1.5H248.5"/><path class="clo" d="M248.5 1.5V198.5H1.5"/>`
    + screw(7, 7) + screw(243, 7) + screw(7, 193) + screw(243, 193)
    + `<rect class="pl" x="13" y="9" width="108" height="15"/><text class="plt" x="19" y="19.5">MACHINE <tspan class="b">MONITOR</tspan></text>`
    + grille
    + `<circle cx="215" cy="17" r="6.5" fill="#05070c" stroke="${GLASS.edge}"/><circle cx="215" cy="17" r="3" fill="#2d4a9a"/><circle cx="213.6" cy="15.6" r="1" fill="#9db8ff"/>`
    + `<rect x="227" y="13" width="7" height="7" fill="none" stroke="#8b8b88"/>`
    + `<rect class="bz" x="10" y="30" width="230" height="136"/>`
    + `<clipPath id="g"><rect x="17" y="37" width="216" height="122" rx="14" ry="16"/></clipPath>`
    + `<rect class="gl" x="17" y="37" width="216" height="122" rx="14" ry="16"/>`
    + `<g clip-path="url(#g)">${lines}<rect x="17" y="37" width="216" height="122" fill="url(#lines)"/><rect class="roll" x="17" y="37" width="216" height="36"/></g>`
    + `<circle cx="30" cy="182" r="8" class="shd"/><path class="arm" style="stroke-width:1.5" d="M30 182l4-5"/>`
    + `<circle cx="54" cy="182" r="8" class="shd"/><path class="arm" style="stroke-width:1.5" d="M54 182l-3-6"/>`
    + Array.from({ length: 10 }, (_, i) => `<path class="grl" d="M${96 + i * 4} 176V188"/>`).join("")
    + `<rect x="196" y="177" width="36" height="10" fill="none" stroke="#8b8b88"/><rect x="200" y="181" width="10" height="2" fill="${GLASS.text}"/>`;
}

/** One line of phosphor on the glass: `k` is a dim label column, the rest the reading. */
const ph = (y: number, k: string, v: string, cls = "") => `<text class="ph${cls ? ` ${cls}` : ""}" x="28" y="${y}"><tspan class="k">${esc(k.padEnd(8, " ").replace(/ /g, " "))}</tspan>${esc(v)}</text>`;
const ROOM = 194;
const fitPh = (s: string, used: number) => fit(s, ROOM - used, 10, 0.4);

/** The reading on the screen: seven lines, or NO SIGNAL. */
function screen(d: NowData) {
  const y = (i: number) => 55 + i * 14;
  const prompt = (i: number) => `<text class="ph" x="28" y="${y(i)}"><tspan class="y">&gt;#</tspan></text><rect class="cur" x="44" y="${y(i) - 8}" width="6" height="10" fill="${SEL}"/>`;
  if (d.state === "down") {
    return `<text class="ph" x="28" y="${y(0)}">NO SIGNAL</text>`
      + `<text class="ph dim" x="28" y="${y(1)}">Nothing from the mini right now.</text>` + ph(y(3), "CHECKED", `${clock(d.at)} JST`) + prompt(5);
  }
  const lab = width("AUDIO".padEnd(8, " "), 10, 0.4);
  const audio = d.song
    ? ph(y(1), "AUDIO", fitPh(d.song.title, lab)) + ph(y(2), "", fitPh(d.song.artist.toUpperCase(), lab), "")
    : ph(y(1), "AUDIO", "SILENT") + (d.liked ? ph(y(2), "", fitPh(`LIKED · ${d.liked.title}`, lab), "dim") : "");
  const kinds = d.kinds.map(([k, c]) => `${k.toUpperCase()} ${c}`).join(" ");
  const hosts = `<text class="ph" x="28" y="${y(5)}"><tspan class="k">${"HOSTS".padEnd(8, " ").replace(/ /g, "\u00a0")}</tspan>${d.hosts.map(h => `<tspan${h.up ? "" : ' class="k"'}>${h.name.toUpperCase()}</tspan>`).join(" ")}</text>`;
  return ph(y(0), "NOW", `${clock(d.at)} JST`)
    + audio
    + ph(y(3), "AGENTS", fitPh(`${d.agents}${kinds ? ` · ${kinds}` : ""}`, lab))
    + ph(y(4), "TOKENS", d.tokens === null ? "— TOKENS.CI DOWN" : `${floored(d.tokens)} IN 7 DAYS`)
    + hosts + prompt(6);
}

/** The mini, 92 by 24: one light per agent running, up to 16. */
function mini(agents: number) {
  const lit = Math.min(agents, 16);
  return `<rect class="mn" x=".5" y=".5" width="91" height="23" rx="3"/><path class="ds" d="M4 5.5H88"/>`
    + Array.from({ length: 16 }, (_, i) => `<rect class="${i < lit ? "led" : "lo-"}" x="${16 + i * 4.4}" y="16" width="2.6" height="2"/>`).join("");
}

/**
 * The printer, 112 by 58, and its slip: the Daily's newest posts, each a date and kind over up to two lines of the
 * post, torn off above the last one that fits. No slip when the Daily could not be read.
 */
function printer(entries: DailyEntry[]) {
  const lines = entries.flatMap(e => [{ cls: "sli m", text: `${e.date.slice(5).replace("-", ".")} ${e.kind}` }, ...slipLines(e.text, 2).map(text => ({ cls: "sli", text })), { cls: "", text: "" }]).slice(0, -1);
  const h = 30 + lines.length * 10;
  const slip = entries.length
    ? `<rect class="slp" x="8.5" y="${8.5 - h}" width="96" height="${h}"/><path class="tear" d="M8.5 ${8.5 - h}H104.5"/>`
      + T("sli h", 14, 22 - h, "@PSEUDOYULIFE")
      + lines.map((l, i) => (l.text ? T(l.cls, 14, 36 - h + i * 10, l.text) : "")).join("")
    : "";
  return slip
    + `<rect class="cs" x=".5" y=".5" width="111" height="57" rx="4"/><path class="chi" d="M2 55V4H110"/>`
    + `<rect x="10" y="6" width="92" height="5" fill="#0e0e0d"/>`
    + `<text class="plt" x="10" y="36" style="fill:#3f3a31;font-size:7px">PSEUDOYU</text><text class="plt" x="10" y="46" style="fill:#5a5447;font-size:6px">DAILY · INTERCEPTS</text>`
    + `<circle cx="100" cy="44" r="1.6" fill="${GLASS.text}"/>`;
}
const SLIP = 84;
/** Up to `lines` lines of a post at the slip's 8px, broken between words (any wide glyph is a word), the last cut with an ellipsis. */
export function slipLines(text: string, lines = 2) {
  const words = text.replace(/\s+/g, " ").trim().match(/[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠]|[^\sᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠]+\s?|\s/gu) ?? [];
  const out: string[] = [];
  let line = "";
  let i = 0;
  for (; i < words.length; i++) {
    const next = line + words[i];
    if (width(next.trimEnd(), 8, 0.16) <= SLIP) { line = next; continue; }
    if (line.trim()) out.push(line.trimEnd());
    line = words[i].trimStart();
    if (out.length === lines) break;
  }
  if (out.length < lines && line.trim()) { out.push(line.trimEnd()); i = words.length; }
  if (i < words.length) out[lines - 1] = fit(`${out[lines - 1]}…`, SLIP, 8, 0.16);
  return out.slice(0, lines);
}

/** The lamp, 48 by 104, base at the bottom; in the dark version it is on and lights the desk below it. */
function lamp(on: boolean) {
  return (on ? `<path class="lit" d="M38 44L60 38L96 112L8 112Z"/><ellipse cx="52" cy="112" rx="46" ry="7" fill="#ffd48a" opacity=".12"/>` : "")
    + `<ellipse class="lb" cx="18" cy="110" rx="16" ry="3.5"/><path class="arm" d="M18 108L12 62L40 30"/>`
    + `<path class="shd" d="M32 30L46 22L62 40L38 46Z"/>` + (on ? `<ellipse class="bulb" cx="50" cy="42" rx="5" ry="2"/>` : "");
}

/** The desk: a top face and a front edge across `x0`..`x1`, the top at `y`. */
function slab(x0: number, x1: number, y: number, depth = 28, front = 20) {
  return `<rect class="dt" x="${x0}" y="${y}" width="${x1 - x0}" height="${depth}"/>`
    + `<path class="ds" d="M${x0} ${y + 9.5}H${x1}M${x0} ${y + 19.5}H${x1}"/>`
    + `<rect class="df" x="${x0}" y="${y + depth}" width="${x1 - x0}" height="${front}"/><path class="dk" d="M${x0} ${y + depth + 0.5}H${x1}M${x0} ${y + 0.5}H${x1}"/>`;
}

// ---------------------------------------------------------------------------
// 1 · The desk
// ---------------------------------------------------------------------------

export type DeskData = { now: NowData; daily: DailyEntry[] };

/** The copy beside the desk. One line who, one line what these days; the links sit under the pictures in Markdown. */
export const COPY = {
  label: "ADMIN · PSEUDOYU",
  who: ["Founder of Web3Insight.", "Core maintainer of RSSHub."],
  now: ["These days I run coding agents more", "than I type. The machine watches them."],
};

function deskAlt(d: DeskData) {
  const n = d.now;
  const reading = n.state === "down"
    ? "The machine's screen says no signal."
    : `On the machine's screen: ${n.song ? `${n.song.title} by ${n.song.artist} playing` : "nothing playing"}, ${n.agents} coding agents running, ${n.tokens ? `${floored(n.tokens)} tokens in the past seven days` : "no token count"}.`;
  return `pseudoyu, in Tokyo. ${COPY.who.join(" ")} ${COPY.now.join(" ")} ${reading}${d.daily.length ? ` On the printer, the Daily's newest: ${d.daily.map(e => e.text.slice(0, 60)).join(" / ")}.` : ""}`;
}

export function desk(theme: Theme, size: Size, d: DeskData) {
  const dark = theme === "dark";
  const agents = d.now.state === "live" ? d.now.agents : 0;
  const right = d.now.state === "live" ? `AS OF ${clock(d.now.at)} JST` : `NO SIGNAL · ${clock(d.now.at)} JST`;
  const struck = `<tspan class="x" text-decoration="line-through">boring</tspan>`;
  const o = { theme, alt: deskAlt(d), sans: true, css: css(theme), lost: d.now.state === "down" };
  if (size === "narrow") {
    return frame(400, 500, "ADMIN FILE · PSEUDOYU", right, defs(theme)
      + T("l", 16, 58, COPY.label)
      + `<text class="h1" x="16" y="90" style="font-size:22px">pseudoyu, in Tokyo, is</text>`
      + `<text class="h1" x="16" y="118" style="font-size:22px">shipping ${struck} projects.</text>`
      + T("id", 16, 152, COPY.who[0]) + T("id", 16, 170, COPY.who[1])
      + groove(16, 384, 186)
      + T("id", 16, 210, COPY.now[0]) + T("id", 16, 228, COPY.now[1])
      + slab(2, 398, 450, 26, 22)
      + `<g transform="translate(0 356) scale(.8)">${lamp(dark)}</g>`
      + `<g transform="translate(52 254) scale(.96)">${machine(screen(d.now))}</g>`
      + `<g transform="translate(296 408) scale(.9)">${printer(d.daily)}</g>`
      + `<g transform="translate(144 450) scale(.9)">${mini(agents)}</g>`,
      { ...o, narrow: true });
  }
  return frame(846, 318, "ADMIN FILE · PSEUDOYU", right, defs(theme)
    + slab(2, 844, 266, 28, 22)
    + T("l", 28, 62, COPY.label)
    + `<text class="h1" x="28" y="98" style="font-size:24px">pseudoyu, in Tokyo, is</text>`
    + `<text class="h1" x="28" y="128" style="font-size:24px">shipping ${struck} projects.</text>`
    + T("id", 28, 166, COPY.who[0]) + T("id", 28, 184, COPY.who[1])
    + groove(28, 340, 202)
    + T("id", 28, 228, COPY.now[0]) + T("id", 28, 246, COPY.now[1])
    + `<g transform="translate(372 160)">${lamp(dark)}</g>`
    + `<g transform="translate(450 72)">${machine(screen(d.now))}</g>`
    + `<g transform="translate(716 214)">${printer(d.daily)}</g>`
    + `<g transform="translate(536 268)">${mini(agents)}</g>`,
    o);
}
