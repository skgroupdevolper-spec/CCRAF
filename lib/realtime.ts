import "server-only";
import { EventEmitter } from "node:events";

// In-process event bus used by the /api/realtime Server-Sent-Events stream.
// Works on any long-running Node server (VPS, Docker, Render, Railway). On serverless
// hosts the client falls back to polling /api/notifications automatically.
const g = globalThis as unknown as { __bus?: EventEmitter };
export const bus = g.__bus || (g.__bus = new EventEmitter());
bus.setMaxListeners(1000);

export type RTEvent = { channel: "public" | "admin"; type: string; data: any };

export function publish(channel: RTEvent["channel"], type: string, data: any) {
  bus.emit("event", { channel, type, data, at: Date.now() } as RTEvent);
}
