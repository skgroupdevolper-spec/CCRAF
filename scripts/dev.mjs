// `npm run dev`: in GitHub Codespaces (used for demos) run the fast production build instead of the slow dev server.
// Use `npm run dev:watch` for live-reload development anywhere.
import { spawnSync, spawn } from "node:child_process";
const run = (cmd, args) => spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
if (process.env.CODESPACES === "true" && !process.env.FORCE_DEV) {
  console.log("Codespaces detected → building the fast production site…");
  const b = run("npx", ["next", "build"]);
  if (b.status !== 0) process.exit(b.status ?? 1);
  spawn("npx", ["next", "start", "-p", process.env.PORT || "3000"], { stdio: "inherit" });
} else {
  spawn("npx", ["next", "dev"], { stdio: "inherit" });
}
