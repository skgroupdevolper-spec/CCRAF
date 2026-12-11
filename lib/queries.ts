import "server-only";
import { all } from "./db";

export async function activeAnnouncements() {
  const rows = await all("announcements", { active: true });
  const now = Date.now();
  return rows.filter((a) => (!a.startAt || new Date(a.startAt).getTime() <= now) && (!a.endAt || new Date(a.endAt).getTime() >= now));
}
