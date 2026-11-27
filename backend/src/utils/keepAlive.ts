/**
 * Keep a free Render instance awake.
 *
 * Render puts free web services to sleep after 15 minutes without inbound requests, and the
 * next visitor waits 30-60s for a cold start. Every KEEPALIVE_MINUTES (default 14, must stay
 * under 15) the server calls its own public /api/health URL, which counts as inbound traffic.
 *
 * Runs only when a public URL is known: RENDER_EXTERNAL_URL (set by Render automatically) or
 * KEEPALIVE_URL. Set KEEPALIVE_DISABLED=true to turn it off.
 */
let status: { url: string; everyMinutes: number; lastPingAt: string | null } | null = null;

/** Exposed on /api/health so deploys can be checked from outside. */
export const getKeepAliveStatus = () => status;

export const startKeepAlive = (): void => {
  const base = process.env.KEEPALIVE_URL || process.env.RENDER_EXTERNAL_URL;
  if (!base || process.env.KEEPALIVE_DISABLED === "true") return;

  const minutes = Math.min(Number(process.env.KEEPALIVE_MINUTES) || 14, 14);
  const url = `${base.replace(/\/+$/, "")}/api/health`;

  status = { url, everyMinutes: minutes, lastPingAt: null };

  const ping = async () => {
    if (status) status.lastPingAt = new Date().toISOString();
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok) console.warn(`[keep-alive] ${url} returned ${res.status}`);
    } catch (err) {
      console.warn(`[keep-alive] ping failed: ${(err as Error).message}`);
    }
  };

  setInterval(ping, minutes * 60 * 1000);
  console.log(`[keep-alive] Pinging ${url} every ${minutes} minutes`);
};
