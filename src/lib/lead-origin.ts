/**
 * Records where a visitor came from (Google search, Instagram, an ad link…) on their first
 * page view of the session, so enquiries can say which channel brought them.
 * Nothing is shown to the visitor; staff see one line at the end of the enquiry message.
 */
const KEY = "slv_lead_origin";

function classify(referrer: string, params: URLSearchParams): string {
  const utm = params.get("utm_source");
  if (utm) {
    const parts = [utm, params.get("utm_medium"), params.get("utm_campaign")].filter(Boolean);
    return `Campaign link (${parts.join(" / ")})`;
  }
  if (params.get("gclid")) return "Google Ads";
  if (params.get("fbclid")) return "Facebook / Instagram link";
  let host = "";
  try {
    host = referrer ? new URL(referrer).hostname.replace(/^www\./, "") : "";
  } catch {
    host = "";
  }
  if (!host) return "Direct visit (typed the address, bookmark, or app)";
  if (host.endsWith("slvgroup.co.in")) return "";
  if (/(^|\.)google\./.test(host)) return "Google search";
  if (/bing\.com$/.test(host)) return "Bing search";
  if (/duckduckgo\.com$|yahoo\.com$/.test(host)) return "Web search";
  if (/instagram\.com$/.test(host)) return "Instagram";
  if (/facebook\.com$|fb\.com$/.test(host)) return "Facebook";
  if (/whatsapp\.(com|net)$/.test(host)) return "WhatsApp";
  if (/youtube\.com$/.test(host)) return "YouTube";
  if (/chatgpt\.com$|openai\.com$|perplexity\.ai$|claude\.ai$|gemini\.google\.com$/.test(host))
    return `AI assistant (${host})`;
  return `Website: ${host}`;
}

/** Call once on page load; keeps the first origin seen in this browser session. */
export function captureLeadOrigin(): void {
  if (typeof window === "undefined") return;
  try {
    if (window.sessionStorage.getItem(KEY)) return;
    const origin = classify(document.referrer, new URLSearchParams(window.location.search));
    if (origin) {
      const landing = window.location.pathname;
      window.sessionStorage.setItem(KEY, `${origin}, first page ${landing}`);
    }
  } catch {
    // Storage blocked (private mode etc.) — enquiries simply won't carry an origin.
  }
}

/** Adds "Visitor came from: …" as a last line of an enquiry message. */
export function withLeadOrigin(message: string | null | undefined): string {
  let origin = "";
  try {
    origin = typeof window !== "undefined" ? (window.sessionStorage.getItem(KEY) ?? "") : "";
  } catch {
    origin = "";
  }
  const base = (message ?? "").trim();
  if (!origin) return base;
  return `${base}${base ? "\n\n" : ""}Visitor came from: ${origin}`;
}
