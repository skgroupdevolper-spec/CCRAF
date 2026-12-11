import { PageBanner } from "@/components/site/Cards";
import SmartForm from "@/components/site/Forms";
import Link from "next/link";
import { Heart, Handshake, Users, GraduationCap } from "lucide-react";
import { cx } from "@/lib/utils";
export const metadata = { title: "Get Involved" };
const WAYS = [
  { k: "volunteer", t: "Volunteer", d: "Give your time and skills at sessions, drives and events.", I: Users },
  { k: "partner", t: "Partner With Us", d: "CSR, institutions and NGOs — scale what works together.", I: Handshake },
  { k: "internship", t: "Internship", d: "Hands-on learning for psychology & social-work students.", I: GraduationCap },
];
export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type = "volunteer" } = await searchParams;
  const kind = (["volunteer", "partner", "internship"].includes(type) ? type : "volunteer") as any;
  return (
    <>
      <PageBanner title="Get Involved" subtitle="There are many ways to be part of the change." crumbs={[{ label: "Get Involved" }]} />
      <section className="container-x py-14">
        <div className="grid md:grid-cols-4 gap-5">
          {WAYS.map(({ k, t, d, I }) => (
            <Link key={k} href={`/get-involved?type=${k}#form`} className={cx("card p-6 tilt", kind === k && "ring-2 ring-primary")}>
              <span className="w-12 h-12 rounded-2xl bg-primary/10 text-primary grid place-items-center"><I /></span>
              <h3 className="mt-4">{t}</h3><p className="text-muted text-[15px] mt-1">{d}</p>
            </Link>
          ))}
          <Link href="/donate" className="rounded-theme p-6 bg-gradient-brand text-white tilt">
            <span className="w-12 h-12 rounded-2xl bg-white/20 grid place-items-center"><Heart fill="currentColor" /></span>
            <h3 className="mt-4">Donate</h3><p className="text-white/85 text-[15px] mt-1">Fund sessions, skills and care.</p>
          </Link>
        </div>
        <div id="form" className="card p-6 md:p-10 mt-10 max-w-3xl mx-auto scroll-mt-28">
          <h2 className="mb-6 capitalize">{kind === "partner" ? "Partner with us" : `Join as ${kind === "internship" ? "an intern" : "a volunteer"}`}</h2>
          <SmartForm kind={kind} />
        </div>
      </section>
    </>
  );
}
