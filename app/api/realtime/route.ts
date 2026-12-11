import { bus, type RTEvent } from "@/lib/realtime";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const channel = new URL(req.url).searchParams.get("channel") === "admin" ? "admin" : "public";
  if (channel === "admin" && !(await getSession())) return new Response("Unauthorized", { status: 401 });
  const enc = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream({
    start(ctrl) {
      const send = (event: string, data: any) => {
        try { ctrl.enqueue(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)); } catch {}
      };
      send("hello", { channel, at: Date.now() });
      const on = (e: RTEvent) => {
        if (e.channel === channel || (channel === "admin" && e.type === "donation")) send(e.type, e.data);
      };
      bus.on("event", on);
      const ping = setInterval(() => { try { ctrl.enqueue(enc.encode(`: ping\n\n`)); } catch {} }, 25000);
      cleanup = () => { bus.off("event", on); clearInterval(ping); };
      req.signal.addEventListener("abort", () => { cleanup(); try { ctrl.close(); } catch {} });
    },
    cancel() { cleanup(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" } });
}
