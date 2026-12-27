import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { stylesFromHtml, themeFromCss } from "@/docs/siteTheme";

const MAX_BYTES = 1_500_000;
const MAX_SHEETS = 40;
const TIMEOUT = 8000;
const UA = "Mozilla/5.0 (compatible; uizg-theme-import)";

/** Loopback, private, link-local (cloud metadata), CGNAT and unique-local addresses. */
function isPrivate(ip: string) {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v.startsWith("::ffff:")) return isPrivate(v.slice(7));
    return v === "::" || v === "::1" || /^f[cd]/.test(v) || /^fe[89ab]/.test(v);
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

// ponytail: checks DNS before each request, so a host that re-resolves between the check and the fetch
// (DNS rebinding) could slip through. Pin the resolved IP in a custom agent if this ever serves untrusted users at scale.
async function assertPublic(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http and https URLs work.");
  if (url.username || url.password) throw new Error("URLs with credentials aren't allowed.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("That address isn't public.");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivate(a.address))) throw new Error("That address isn't public.");
}

/** Fetches text from a public URL, following up to 3 redirects (each checked), capped in size and time. */
async function fetchText(input: string): Promise<{ text: string; url: string }> {
  let url = new URL(input);
  for (let hop = 0; hop < 4; hop++) {
    await assertPublic(url);
    const res = await fetch(url, { redirect: "manual", headers: { "user-agent": UA, accept: "text/html,text/css,*/*;q=0.8" }, signal: AbortSignal.timeout(TIMEOUT) });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = new URL(res.headers.get("location")!, url);
      continue;
    }
    if (!res.ok || !res.body) throw new Error(`${url.hostname} answered ${res.status}.`);
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) { await reader.cancel(); break; } // keep what we have; CSS is still useful truncated
      chunks.push(value);
    }
    return { text: new TextDecoder().decode(Buffer.concat(chunks)), url: url.href };
  }
  throw new Error("Too many redirects.");
}

/** GET /api/site-theme?url=https://example.com → { name, tokens, notes } */
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("url")?.trim();
  if (!raw) return Response.json({ error: "Add a website address." }, { status: 400 });
  try {
    const page = await fetchText(/^[a-z][\w+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    const { links, inline } = stylesFromHtml(page.text, page.url);
    const sheets = await Promise.allSettled(links.slice(0, MAX_SHEETS).map((l) => fetchText(l).then((r) => r.text)));
    const css = [...sheets.flatMap((s) => (s.status === "fulfilled" ? [s.value] : [])), ...inline].join("\n");
    if (!css.trim()) return Response.json({ error: "No styles found on that page. It may build them with JavaScript." }, { status: 422 });
    const { tokens, notes } = themeFromCss(css, page.text);
    if (!Object.keys(tokens).length) return Response.json({ error: "Couldn't read any theme values from that site." }, { status: 422 });
    const name = new URL(page.url).hostname.replace(/^www\./, "");
    return Response.json({ name, tokens, notes, stylesheets: links.length });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Couldn't load that site." }, { status: 502 });
  }
}
