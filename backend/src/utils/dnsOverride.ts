import dns from "dns";

/**
 * Optional DNS override for local development.
 *
 * mongodb+srv:// URIs need a DNS SRV lookup. Some home routers and ISP resolvers refuse
 * those, which shows up as "querySrv ECONNREFUSED" even when Atlas network access is open.
 * Set DNS_SERVERS=8.8.8.8,1.1.1.1 in backend/.env to make Node resolve through public DNS.
 * Leave it unset on Render.
 */
export const applyDnsOverride = (): void => {
  const servers = (process.env.DNS_SERVERS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!servers.length) return;
  dns.setServers(servers);
  dns.promises.setServers(servers);
  console.log(`[dns] Using DNS servers: ${servers.join(", ")}`);
};
