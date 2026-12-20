export function renderLivePage() {
  return new Response(TERMINAL_HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

const TIME_ZONE = "Asia/Tashkent";
const WHOAMI_LINES = [
  "Shahboz Munirov — product-focused software engineer.",
  "Day job: software engineer at EPAM Systems.",
  "Side build: Gnezdo Travel (real-estate / PMS platform).",
  "Building product and engineering end to end.",
];

const STATUS_WINDOWS = [
  { start: 6, end: 9, line: "waking up · espresso · triage inbox" },
  { start: 9, end: 11, line: "morning stack · review PRs, plan the day" },
  { start: 11, end: 13, line: "deep work · heads down on Gnezdo features" },
  { start: 13, end: 14, line: "lunch + thinking · long walk, no meetings" },
  { start: 14, end: 18, line: "shipping · builds, deploys, dashboards" },
  { start: 18, end: 21, line: "evening review · wrap up, write notes" },
  { start: 21, end: 24, line: "side project · Gnezdo Travel experiments" },
  { start: 0, end: 6, line: "quiet hours · reading, light tinkering" },
];

function statusForHour(hour) {
  for (const w of STATUS_WINDOWS) {
    if (w.end <= w.start) {
      if (hour >= w.start || hour < w.end) return w.line;
    } else if (hour >= w.start && hour < w.end) {
      return w.line;
    }
  }
  return STATUS_WINDOWS[STATUS_WINDOWS.length - 1].line;
}

function statusDateLine(date) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(
    fmt
      .formatToParts(date)
      .filter((p) => p.type !== "literal")
      .map((p) => [p.type, p.value]),
  );
  return `${parts.weekday} ${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

const TERMINAL_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>shakhbozms@github:~$</title>
<style>
  :root {
    --bg: #0d1117;
    --fg: #e6edf3;
    --dim: #8b949e;
    --accent: #58a6ff;
    --green: #3fb950;
    --yellow: #d29922;
    --red: #f85149;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    height: 100%;
    background: var(--bg);
    color: var(--fg);
    font-family: ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas, monospace;
    font-size: 14px;
  }
  #term {
    max-width: 760px;
    margin: 0 auto;
    padding: 24px 20px 40px;
    min-height: 100%;
  }
  .titlebar {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
    color: var(--dim);
  }
  .dot { width: 11px; height: 11px; border-radius: 50%; display:inline-block; }
  .dot.r { background: #ff5f56; }
  .dot.y { background: #ffbd2e; }
  .dot.g { background: #27c93f; }
  #log { white-space: pre-wrap; word-break: break-word; line-height: 1.55; }
  .line-prompt { color: var(--green); }
  .path { color: var(--accent); }
  .cmd { color: var(--fg); }
  .dim { color: var(--dim); }
  .accent { color: var(--accent); }
  .yellow { color: var(--yellow); }
  .red { color: var(--red); }
  a { color: var(--accent); text-decoration: none; border-bottom: 1px dotted var(--accent); }
  a:hover { opacity: 0.8; }
  #inputRow { display: flex; align-items: center; margin-top: 4px; }
  #inputRow .prompt { color: var(--green); white-space: nowrap; }
  #inputRow .path { color: var(--accent); white-space: nowrap; margin-left: 2px; }
  #stdin {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: var(--fg);
    font: inherit;
    margin-left: 8px;
    caret-color: var(--fg);
  }
  ::selection { background: #264f78; }
  .hint { color: var(--dim); font-size: 12px; margin-top: 24px; }
</style>
</head>
<body>
<div id="term">
  <div class="titlebar">
    <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
    &nbsp;shakhbozms@github — 80×24
  </div>
  <div id="log"></div>
  <div id="inputRow">
    <span class="prompt">shakhbozms@github</span><span class="path">:~$</span>
    <input id="stdin" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus />
  </div>
  <div class="hint">try: help · about · stack · projects · contact · stats · sudo hire-me</div>
</div>

<script>
const TIME_ZONE = "Asia/Tashkent";
const log = document.getElementById("log");
const stdin = document.getElementById("stdin");
const history = [];
let histPos = -1;

function print(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  log.appendChild(div);
  window.scrollTo(0, document.body.scrollHeight);
}

function promptLine(cmdText) {
  print('<span class="line-prompt">shakhbozms@github</span><span class="path">:~$</span> <span class="cmd">' + escapeHtml(cmdText) + '</span>');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

const COMMANDS = {
  help() {
    return [
      "available commands:",
      "  whoami       one-liner about me",
      "  about        who I am (longer)",
      "  stack        tech I build with",
      "  projects     shipped things (aka ls)",
      "  status       local time + what I'm doing",
      "  contact      how to reach me",
      "  stats        live GitHub stats (fetched right now)",
      "  resume       link to full background",
      "  clear        clear the screen",
      "  sudo hire-me ...",
    ].join("\\n");
  },
  whoami() {
    return [
      "Shahboz Munirov — product-focused software engineer.",
      "Day job: software engineer at EPAM Systems.",
      "Side build: Gnezdo Travel (real-estate / PMS platform).",
      "Building product and engineering end to end.",
    ].join("\\n");
  },
  status() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = Object.fromEntries(
      fmt
        .formatToParts(now)
        .filter((p) => p.type !== "literal")
        .map((p) => [p.type, p.value]),
    );
    const hour = Number(parts.hour);
    const w = statusForHour(hour);
    return [
      "local: " + statusDateLine(now) + " · " + TIME_ZONE,
      "▌ " + w.header,
      "↳ " + w.body,
      w.mood,
    ].join("\\n");
  },
  about() {
    return [
      "Shahboz — product engineer, Tashkent, UZ.",
      "Working across product + engineering on <a href=\\"https://github.com/shakhbozmn/gnezdo-public\\" target=\\"_blank\\">Gnezdo</a>, a real-estate booking / PMS platform.",
      "Comfortable owning a feature end to end: spec, build, ship, monitor.",
    ].join("\\n");
  },
  stack() {
    return [
      "frontend:  React · Next.js · TypeScript · React Native · Expo · Tailwind",
      "backend:   Node.js · FeathersJS · MongoDB · PostgreSQL · Redis",
      "infra:     Docker · Traefik · Portainer · Grafana · GitHub Actions · Cloudflare Workers",
      "currently learning: Swift, Kotlin (going native)",
    ].join("\\n");
  },
  projects() {
    return [
      '<a href="https://github.com/shakhbozmn/gnezdo-public" target="_blank">gnezdo-travel</a>           PMS + channel manager (Next.js)',
      '<a href="https://github.com/shakhbozmn/feathers-board" target="_blank">feathers-board</a>          FeathersJS v5 playground',
      '<a href="https://github.com/shakhbozmn/4work" target="_blank">4work</a>                   two-sided freelance marketplace (Django)',
      '<a href="https://github.com/shakhbozmn/scrap-fortress" target="_blank">scrap-fortress</a>          Unity tower defense',
      '<a href="https://github.com/shakhbozmn/flight-delay-prediction" target="_blank">flight-delay-prediction</a>  US flight-delay risk classifier',
    ].join("\\n");
  },
  ls() { return COMMANDS.projects(); },
  contact() {
    return [
      'telegram  <a href="https://t.me/shahbozms" target="_blank">t.me/shahbozms</a>   (fastest, ≤2h)',
      'email     <a href="mailto:shakhbozmn@gmail.com">shakhbozmn@gmail.com</a>',
      'linkedin  <a href="https://linkedin.com/in/shahbozms" target="_blank">/in/shahbozms</a>   (work stuff)',
      'website   <a href="https://shahbozms.uz" target="_blank">shahbozms.uz</a>   (long-form writeups)',
    ].join("\\n");
  },
  resume() {
    return 'full background → <a href="https://shahbozms.uz" target="_blank">shahbozms.uz</a>';
  },
  async stats() {
    print('<span class="dim">fetching live data from api.github.com...</span>');
    try {
      const res = await fetch("https://api.github.com/users/shakhbozmn");
      const remaining = res.headers.get("x-ratelimit-remaining");
      const resetHeader = res.headers.get("x-ratelimit-reset");

      if (res.status === 403 || res.status === 429) {
        const resetMsg = resetHeader
          ? " resets at " + new Date(parseInt(resetHeader, 10) * 1000).toLocaleTimeString()
          : "";
        return '<span class="red">rate-limited by GitHub (60 unauthenticated requests/hr, shared across your network).</span>' +
               (resetMsg ? '<br><span class="dim">' + resetMsg + '</span>' : "");
      }

      if (res.status === 404) {
        return '<span class="red">GitHub returned 404 — check the username in the stats command.</span>';
      }

      if (!res.ok) {
        return '<span class="red">GitHub API returned HTTP ' + res.status + ' (' + res.statusText + ').</span>';
      }

      const data = await res.json();
      return [
        "public_repos: " + data.public_repos,
        "followers:    " + data.followers,
        "following:     " + data.following,
        "profile created: " + new Date(data.created_at).toISOString().slice(0, 10),
        remaining ? '<span class="dim">(rate limit remaining: ' + remaining + '/60)</span>' : "",
      ].filter(Boolean).join("\\n");
    } catch (e) {
      return '<span class="red">network error reaching api.github.com: ' + escapeHtml(String(e.message || e)) + '</span>';
    }
  },
  clear() {
    log.innerHTML = "";
    return null;
  },
};

COMMANDS["sudo hire-me"] = () => [
  '<span class="yellow">[sudo] password for shakhbozms:</span>',
  "Nice try — no root access needed. Just use the <b>contact</b> command instead 🙂",
].join("\\n");

async function run(raw) {
  const cmdKey = raw.trim().toLowerCase();
  promptLine(raw);

  if (cmdKey === "") return;

  history.push(raw);
  histPos = history.length;

  const handler = COMMANDS[cmdKey];
  if (!handler) {
    print('<span class="red">command not found:</span> ' + escapeHtml(raw) + '  <span class="dim">(try "help")</span>');
    return;
  }

  const out = await handler();
  if (out !== null && out !== undefined) print(out);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function typeIntoInput(text) {
  for (let i = 0; i < text.length; i++) {
    stdin.value += text[i];
    await sleep(28 + Math.random() * 45);
  }
  await sleep(260);
}

let autoplaying = true;

const BOOT_SEQUENCE = ["whoami", "about", "stack", "projects"];

async function boot() {
  print('<span class="dim">connecting to shakhbozms@github ...</span>');
  await sleep(500);
  print('<span class="dim">autoplaying a quick tour — press any key to take over</span>');
  await sleep(700);

  for (const cmd of BOOT_SEQUENCE) {
    if (!autoplaying) break;
    await typeIntoInput(cmd);
    if (!autoplaying) break;
    const val = stdin.value;
    stdin.value = "";
    await run(val);
    await sleep(1100);
  }

  if (autoplaying) {
    print('<span class="dim">— tour complete. it\\'s your turn: try <span class="accent">contact</span>, <span class="accent">stats</span>, or <span class="accent">sudo hire-me</span> —</span>');
    autoplaying = false;
  }
  stdin.focus();
}

function interruptAutoplay() {
  if (autoplaying) {
    autoplaying = false;
    stdin.value = "";
    print('<span class="dim">— tour interrupted, you\\'ve got the wheel —</span>');
  }
}

stdin.addEventListener("keydown", async (e) => {
  if (autoplaying && e.key !== "Enter") interruptAutoplay();

  if (e.key === "Enter") {
    if (autoplaying) return;
    const val = stdin.value;
    stdin.value = "";
    await run(val);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (histPos > 0) { histPos--; stdin.value = history[histPos]; }
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (histPos < history.length - 1) { histPos++; stdin.value = history[histPos]; }
    else { histPos = history.length; stdin.value = ""; }
  }
});

document.addEventListener("click", () => stdin.focus());
document.addEventListener("keydown", () => stdin.focus());

boot();
</script>
</body>
</html>`;
