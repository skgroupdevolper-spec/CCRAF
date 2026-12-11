import { getSettings } from "@/lib/settings";
import { PageBanner } from "@/components/site/Cards";
import SmartForm from "@/components/site/Forms";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { SocialIcon } from "@/components/Social";
export const metadata = { title: "Contact Us" };
export default async function Page() {
  const s = await getSettings();
  const items = [
    { I: Phone, l: "Call us", v: s.contact.phone, h: `tel:${s.contact.phone}` },
    { I: Mail, l: "Email", v: s.contact.email, h: `mailto:${s.contact.email}` },
    { I: MapPin, l: "Corporate office", v: s.contact.address },
    { I: Clock, l: "Hours", v: s.contact.hours },
  ];
  return (
    <>
      <PageBanner title="Contact Us" subtitle="We'd love to hear from you." crumbs={[{ label: "Contact" }]} />
      <section className="container-x py-14 grid lg:grid-cols-[400px_1fr] gap-8">
        <div className="space-y-4">
          {items.map(({ I, l, v, h }) => (
            <a key={l} href={h} className="card p-5 flex gap-4 items-start tilt">
              <span className="w-12 h-12 rounded-2xl bg-gradient-brand text-white grid place-items-center shrink-0"><I size={20} /></span>
              <span><span className="text-sm text-muted">{l}</span><b className="block">{v}</b></span>
            </a>
          ))}
          <a href={`https://wa.me/${s.contact.whatsapp}`} target="_blank" rel="noreferrer" className="btn w-full text-white" style={{ background: "#25D366" }}><SocialIcon name="whatsapp" /> Chat on WhatsApp</a>
        </div>
        <div className="card p-6 md:p-10"><h2 className="mb-6">Send us a message</h2><SmartForm kind="contact" /></div>
      </section>
      {s.contact.mapEmbed && <section className="container-x pb-10"><iframe src={s.contact.mapEmbed} className="w-full h-[380px] rounded-theme border-0" loading="lazy" title="map" /></section>}
    </>
  );
}
