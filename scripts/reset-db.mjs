// Deletes the local SQLite database so it is re-created and re-seeded on next start.
import fs from "node:fs";
const file = (process.env.DATABASE_URL || "file:./data/ccraf.db").replace("file:", "");
for (const f of [file, file + "-wal", file + "-shm"]) if (fs.existsSync(f)) fs.rmSync(f);
console.log("Database reset. Run `npm run dev` and it will be seeded with CCRAF content.");
