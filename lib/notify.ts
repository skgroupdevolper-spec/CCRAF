import "server-only";
import { insert } from "./db";
import { publish } from "./realtime";

/** Store a notification and push it live over SSE. */
export async function notify(n: { title: string; body?: string; link?: string; audience: "admin" | "public"; kind?: string; extra?: any }) {
  const row = await insert("notifications", { title: n.title, body: n.body || "", link: n.link || "", audience: n.audience, kind: n.kind || "info", isRead: false });
  publish(n.audience, "notification", { ...row, ...(n.extra || {}) });
  return row;
}
