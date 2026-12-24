// Runs once when the server starts.
// - Keeps the server alive if some background task throws (logs it instead of crashing → no 502).
// - Prepares all resized images in the background after every start/deploy.
// - Makes a daily copy of the database (keeps the last 14 days) in DATA_DIR/backups.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const g = globalThis as unknown as { __ccrafGuard?: boolean };
  if (g.__ccrafGuard) return;
  g.__ccrafGuard = true;

  process.on("unhandledRejection", (r) => console.error("[guard] unhandled rejection:", r));
  process.on("uncaughtException", (e) => console.error("[guard] uncaught exception:", e));

  const { warmUp } = await import("./lib/warmup");
  setTimeout(() => warmUp().catch((e) => console.error("[warmup]", e)), 45_000);

  const { dailyBackup } = await import("./lib/backup");
  setTimeout(() => dailyBackup().catch((e) => console.error("[backup]", e)), 60_000);
  setInterval(() => dailyBackup().catch((e) => console.error("[backup]", e)), 6 * 60 * 60 * 1000).unref?.();
}
