import { NextResponse, type NextRequest } from "next/server";
import { authSecret } from "@/lib/secret";
import { adminPath } from "@/lib/admin-path";
import { jwtVerify } from "jose";

const secret = () => authSecret();
async function signedIn(req: NextRequest) {
  const token = req.cookies.get("ccraf_admin")?.value;
  if (!token) return false;
  try { await jwtVerify(token, secret()); return true; } catch { return false; }
}
// Shows the site's normal "page not found" so /admin looks like it doesn't exist.
const notFound = (req: NextRequest) => NextResponse.rewrite(new URL("/__not-found", req.url), { status: 404 });

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const slug = adminPath();

  // private login address
  if (pathname === `/${slug}` || pathname === `/${slug}/`) {
    if (await signedIn(req)) return NextResponse.redirect(new URL("/admin", req.url));
    const res = NextResponse.rewrite(new URL("/admin/login", req.url));
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  const isApi = pathname.startsWith("/api/admin");
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (!isApi && !isAdmin) return NextResponse.next();

  if (pathname === "/admin/login") return notFound(req); // only reachable through the private address
  if (await signedIn(req)) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  if (isApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return notFound(req);
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|uploads/|wp-content/|sw.js).*)"] };
