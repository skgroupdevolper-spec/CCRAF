import { all } from "@/lib/db";
import { PageBanner } from "@/components/site/Cards";
import { activeAnnouncements } from "@/lib/queries";
import { timeAgo } from "@/lib/utils";
import Link from "next/link";
import { Bell, Megaphone, Heart } from "lucide-react";
import NewsletterForm from "@/components/site/NewsletterForm";
export const metadata = { title: "Live Updates" };
export default async function Page() {
  const [notifs, anns] = await Promise.all([all("notifications", { audience: "public" }, "id DESC", 50), activeAnnouncements()]);
  return (
    <>
      <PageBanner title="Live Updates" subtitle="New campaigns, events and news — as they happen." crumbs={[{ label: "Updates" }]} />
      <section className="container-x py-12 max-w-3xl">
        <div className="card p-5 mb-8 flex flex-col sm:flex-row items-center gap-4 justify-between"><b>Get updates by email</b><NewsletterForm /></div>
        {anns.filter((a) => a.display !== "ticker").map((a) => (
          <Link key={"a" + a.id} href={a.ctaUrl || "#"} className="card overflow-hidden flex mb-4 tilt">
            {a.image && <img src={a.image} alt="" className="w-28 md:w-40 object-cover" />}
            <div className="p-5"><span className="text-xs font-bold uppercase text-accent flex items-center gap-1"><Megaphone size={13} /> Announcement</span><h3 className="mt-1">{a.title}</h3>{a.message && <p className="text-muted text-[15px] mt-1">{a.message}</p>}</div>
          </Link>
        ))}
        <ol className="relative border-l-2 border-primary/20 ml-3 mt-8 space-y-6">
          {notifs.map((n) => (
            <li key={n.id} className="pl-6 relative">
              <span className="absolute -left-[13px] top-1 w-6 h-6 rounded-full bg-gradient-brand text-white grid place-items-center">{n.kind === "donation" ? <Heart size={12} /> : <Bell size={12} />}</span>
              <div className="text-xs text-muted">{timeAgo(n.createdAt)}</div>
              <h3 className="text-lg">{n.link ? <Link href={n.link} className="hover:text-primary">{n.title}</Link> : n.title}</h3>
              {n.body && <p className="text-muted">{n.body}</p>}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
