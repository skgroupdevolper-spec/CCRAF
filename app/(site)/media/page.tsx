import { all } from "@/lib/db";
import { PageBanner } from "@/components/site/Cards";
import { youtubeEmbed } from "@/lib/utils";
import { Play, ExternalLink } from "lucide-react";
export const metadata = { title: "Media" };
export default async function Page() {
  const rows = await all("gallery");
  const images = rows.filter((r) => r.kind === "image");
  const videos = rows.filter((r) => r.kind === "video");
  const press = rows.filter((r) => r.kind === "press");
  return (
    <>
      <PageBanner title="Media" subtitle="Photos, videos and press coverage of our work." crumbs={[{ label: "Media" }]} />
      <div className="container-x py-14 space-y-16">
        {videos.length > 0 && (
          <section><h2 className="mb-6">Videos</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {videos.map((v) => {
                const e = youtubeEmbed(v.url);
                return e ? <div key={v.id} className="aspect-video rounded-theme overflow-hidden shadow-lg"><iframe src={e} className="w-full h-full" allowFullScreen loading="lazy" title={v.title} /></div>
                  : <a key={v.id} href={v.url} target="_blank" rel="noreferrer" className="aspect-video rounded-theme bg-gradient-brand text-white grid place-items-center text-center p-6"><span><Play size={44} className="mx-auto" fill="currentColor" /><b className="block mt-3 text-xl">{v.title}</b><span className="text-white/80">{v.caption}</span></span></a>;
              })}
            </div>
          </section>
        )}
        <section><h2 className="mb-6">Photo gallery</h2>
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [&>*]:mb-4">
            {images.map((r) => <a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="block rounded-theme overflow-hidden group relative reveal"><img src={r.url} alt={r.title} loading="lazy" className="w-full group-hover:scale-105 transition duration-700" /><span className="absolute inset-x-0 bottom-0 p-3 text-white text-sm bg-gradient-to-t from-black/60 opacity-0 group-hover:opacity-100 transition">{r.title}</span></a>)}
          </div>
        </section>
        {press.length > 0 && (
          <section><h2 className="mb-6">In the news</h2>
            <div className="grid md:grid-cols-2 gap-4">{press.map((p) => <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="card p-5 flex justify-between gap-4 hover:text-primary"><span><b>{p.title}</b><span className="block text-sm text-muted">{p.caption}</span></span><ExternalLink size={18} /></a>)}</div>
          </section>
        )}
      </div>
    </>
  );
}
