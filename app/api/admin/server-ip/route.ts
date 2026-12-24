// Admin only (protected by proxy.ts): the public IP address(es) this server uses for outgoing calls,
// e.g. for Razorpay's "allowed IP addresses" setting.
import { getSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
async function ip(url: string) {
  try { return (await (await fetch(url, { signal: AbortSignal.timeout(6000), cache: "no-store" })).text()).trim(); } catch { return null; }
}
export async function GET() {
  if (!(await getSession())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const [a, b, v6] = await Promise.all([ip("https://api.ipify.org"), ip("https://ipv4.icanhazip.com"), ip("https://api64.ipify.org")]);
  return Response.json({ ipv4: [...new Set([a, b].filter(Boolean))], ipv6OrV4: v6 }, { headers: { "Cache-Control": "no-store" } });
}
