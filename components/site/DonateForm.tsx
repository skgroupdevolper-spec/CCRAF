"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Heart, CreditCard, QrCode, Landmark, Check, Copy, Smartphone, Loader2, ArrowLeft } from "lucide-react";
import type { PublicSettings } from "@/lib/settings";
import { cx } from "@/lib/utils";

type Cause = { id: number; slug: string; title: string; image?: string; impactNote?: string; suggestedAmounts?: string[] };

declare global { interface Window { Razorpay?: any } }

const scripts = new Map<string, Promise<boolean>>();
function loadScript(src: string) {
  if (typeof window !== "undefined" && (window as any).Razorpay && src.includes("razorpay")) return Promise.resolve(true);
  let p = scripts.get(src);
  if (!p) {
    p = new Promise<boolean>((res) => {
      const s = document.createElement("script");
      s.src = src; s.async = true; s.onload = () => res(true); s.onerror = () => { scripts.delete(src); res(false); };
      document.body.appendChild(s);
    });
    scripts.set(src, p);
  }
  return p;
}

export default function DonateForm({ s, causes, initialCause, initialAmount }: { s: PublicSettings; causes: Cause[]; initialCause?: string; initialAmount?: number }) {
  const router = useRouter();
  const p = s.payments;
  const [step, setStep] = useState(1);
  const [causeSlug, setCauseSlug] = useState(initialCause || "");
  const cause = causes.find((c) => c.slug === causeSlug);
  const presets = (cause?.suggestedAmounts?.length ? cause.suggestedAmounts.map(Number) : p.presetAmounts).filter(Boolean);
  const [amount, setAmount] = useState<number>(initialAmount || presets[1] || 1000);
  const [custom, setCustom] = useState(initialAmount && !presets.includes(initialAmount) ? String(initialAmount) : "");
  const methods = useMemo(() => [
    p.razorpay.enabled && { k: "razorpay", l: "UPI / Card / Netbanking", I: CreditCard },
    p.upi.enabled && { k: "upi", l: "UPI QR", I: QrCode },
    p.bank.enabled && { k: "bank", l: "Bank transfer", I: Landmark },
  ].filter(Boolean) as { k: string; l: string; I: any }[], [p]);
  const [method, setMethod] = useState(methods[0]?.k || "upi");
  const [f, setF] = useState({ name: "", email: "", phone: "", pan: "", address: "", message: "", anonymous: false, want80G: false, showOnWall: true });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [qr, setQr] = useState("");
  const [utr, setUtr] = useState("");
  const [manualDone, setManualDone] = useState<string | null>(null);

  const finalAmount = custom ? Number(custom) : amount;
  const upiLink = `upi://pay?pa=${encodeURIComponent(p.upi.vpa)}&pn=${encodeURIComponent(p.upi.payeeName)}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent("Donation " + (cause?.title || s.general.siteName)).slice(0, 80)}`;

  // Warm up Razorpay while the donor types: connect early and download the checkout script in advance.
  useEffect(() => {
    if (step !== 2 || method !== "razorpay") return;
    for (const h of ["https://checkout.razorpay.com", "https://api.razorpay.com"]) {
      if (!document.querySelector(`link[rel="preconnect"][href="${h}"]`)) { const l = document.createElement("link"); l.rel = "preconnect"; l.href = h; l.crossOrigin = "anonymous"; document.head.appendChild(l); }
    }
    loadScript("https://checkout.razorpay.com/v1/checkout.js");
  }, [step, method]);

  useEffect(() => {
    if (method === "upi" && step === 2) QRCode.toDataURL(upiLink, { width: 260, margin: 1, color: { dark: "#111827" } }).then(setQr).catch(() => {});
  }, [method, step, upiLink]);

  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));
  // Field-by-field checks: the button always works; if something is missing, that field turns red with a clear message.
  const digits = f.phone.replace(/\D/g, "");
  const errors: Record<string, string> = {};
  if (f.name.trim().length < 2) errors.name = "Please enter your full name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) errors.email = "Please enter a valid email, e.g. name@gmail.com";
  if (digits.length < 10 || digits.length > 13) errors.phone = "Please enter a 10-digit mobile number";
  if (f.want80G && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(f.pan.replace(/\s/g, "").toUpperCase())) errors.pan = "PAN should be 10 characters like ABCDE1234F (or untick 80G receipt)";
  if (f.want80G && f.address.trim().length < 4) errors.address = "Address is needed for the 80G receipt";
  const valid = Object.keys(errors).length === 0;
  const [tried, setTried] = useState(false);
  const bad = (k: string) => tried && errors[k];
  const fieldCls = (k: string) => cx("input", bad(k) && "!border-red-500 ring-2 ring-red-200");
  const Err = ({ k }: { k: string }) => (bad(k) ? <p className="text-xs text-red-600 mt-1 font-medium">{errors[k]}</p> : null);
  function check() {
    if (valid) return true;
    setTried(true);
    const first = ["name", "email", "phone", "pan", "address"].find((k) => errors[k]);
    const el = first ? (document.querySelector(`[data-field="${first}"]`) as HTMLInputElement | null) : null;
    el?.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => el?.focus(), 350);
    return false;
  }

  async function payOnline() {
    if (!check()) return;
    setErr(""); setBusy(true);
    try {
      const scriptReady = loadScript("https://checkout.razorpay.com/v1/checkout.js"); // in parallel with the order
      const r = await fetch("/api/donate/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, phone: f.phone.trim(), pan: f.want80G ? f.pan.replace(/\s/g, "").toUpperCase() : "", amount: finalAmount, cause: causeSlug }) });
      const o = await r.json();
      if (!r.ok) throw new Error(o.error || "Could not start payment");
      if (o.demo) {
        const v = await fetch("/api/donate/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ demo: true, donationId: o.donationId, token: o.token }) }).then((r) => r.json());
        if (v.token) return router.push(`/donate/receipt/${v.token}`);
        throw new Error(v.error || "Demo payment failed");
      }
      const ok = await scriptReady;
      if (!ok || !window.Razorpay) throw new Error("Could not load Razorpay. Check your connection.");
      const rz = new window.Razorpay({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: "INR",
        name: s.general.siteName, description: cause?.title || "Donation", image: s.general.logo,
        prefill: { name: f.name, email: f.email, contact: f.phone },
        notes: { cause: cause?.title || "General Fund" },
        theme: { color: s.theme.primary },
        handler: async (resp: any) => {
          setBusy(true);
          const v = await fetch("/api/donate/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...resp, donationId: o.donationId }) }).then((r) => r.json());
          if (v.token) router.push(`/donate/receipt/${v.token}`);
          else { setErr(v.error || "Verification failed. If money was debited, contact us."); setBusy(false); }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", (e: any) => { setErr(e?.error?.description || "Payment failed"); setBusy(false); });
      rz.open();
    } catch (e: any) {
      setErr(e.message); setBusy(false);
    }
  }

  async function submitManual() {
    setErr(""); setBusy(true);
    const r = await fetch("/api/donate/manual", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, pan: f.want80G ? f.pan.toUpperCase() : "", amount: finalAmount, cause: causeSlug, method, utr }) });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return setErr(j.error || "Could not submit");
    setManualDone(j.token);
  }

  const copy = (t: string) => navigator.clipboard?.writeText(t);

  if (manualDone)
    return (
      <div className="card p-8 text-center page-enter">
        <Check size={56} className="mx-auto text-secondary" />
        <h2 className="mt-3">Thank you, {f.name.split(" ")[0]}!</h2>
        <p className="text-muted mt-2">We&apos;ve recorded your {method === "upi" ? "UPI" : "bank"} transfer. Our team will verify it and email your 80G receipt shortly.</p>
        <a href={`/donate/receipt/${manualDone}`} className="btn btn-primary mt-6">View acknowledgement</a>
      </div>
    );

  return (
    <div className="glow relative overflow-hidden">
      <div className="px-5 md:px-8 py-4 text-white flex items-center justify-between gap-3 bg-gradient-brand">
        <span className="flex items-center gap-2 font-head font-bold"><Heart size={18} fill="currentColor" /> Make a donation</span>
        <span className="text-[11px] uppercase tracking-wider bg-white/20 rounded-full px-3 py-1 font-bold">🔒 Secure · 80G</span>
      </div>
      <div className="p-5 md:p-8">
      {/* steps */}
      <div className="flex items-center gap-3 mb-6">
        {[1, 2].map((n) => (
          <div key={n} className="flex items-center gap-2 flex-1">
            <span className={cx("w-8 h-8 rounded-full grid place-items-center text-sm font-bold transition", step >= n ? "bg-gradient-brand text-white" : "bg-black/5 text-muted")}>{step > n ? <Check size={16} /> : n}</span>
            <span className={cx("text-sm font-semibold", step >= n ? "" : "text-muted")}>{n === 1 ? "Choose amount" : "Your details & pay"}</span>
            {n === 1 && <span className="flex-1 h-0.5 bg-black/10 rounded" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="page-enter">
          <label className="label">I want to support</label>
          <select className="input" value={causeSlug} onChange={(e) => setCauseSlug(e.target.value)}>
            <option value="">Where it&apos;s needed most (General Fund)</option>
            {causes.map((c) => <option key={c.id} value={c.slug}>{c.title}</option>)}
          </select>
          {cause?.impactNote && <p className="text-sm mt-2 text-secondary font-semibold">💡 {cause.impactNote}</p>}

          <label className="label mt-6">Select amount</label>
          <div className="grid grid-cols-3 gap-2.5">
            {presets.map((a) => (
              <button key={a} type="button" onClick={() => { setAmount(a); setCustom(""); }}
                className={cx("relative rounded-2xl py-4 font-head font-bold text-lg transition active:scale-95", !custom && amount === a ? "text-white shadow-[0_12px_24px_-10px_var(--c-primary)] bg-gradient-brand" : "bg-primary/6 hover:bg-primary/12 text-ink")}>
                {!custom && amount === a && <Check size={14} className="absolute top-2 right-2" />}
                ₹{a.toLocaleString("en-IN")}
              </button>
            ))}
            <div className={cx("col-span-3 sm:col-span-3 flex items-center rounded-2xl border-2 border-dashed px-4 transition", custom ? "border-primary bg-primary/5" : "border-black/15")}>
              <span className="font-bold text-lg text-muted">₹</span>
              <input inputMode="numeric" placeholder="Enter other amount" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))} className="flex-1 bg-transparent outline-none py-3.5 px-2 text-lg font-semibold" />
            </div>
          </div>
          {finalAmount < p.minAmount && <p className="text-sm text-red-600 mt-2">Minimum donation is ₹{p.minAmount}</p>}
          <button disabled={finalAmount < p.minAmount} onClick={() => setStep(2)} className="btn btn-primary w-full mt-6 !py-4 text-base disabled:opacity-50">
            Continue with ₹{(finalAmount || 0).toLocaleString("en-IN")} <Heart size={18} fill="currentColor" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="page-enter">
          <button onClick={() => setStep(1)} className="text-sm text-muted flex items-center gap-1 mb-4"><ArrowLeft size={14} /> ₹{finalAmount.toLocaleString("en-IN")} · {cause?.title || "General Fund"} (change)</button>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2"><label className="label">Full name *</label><input data-field="name" className={fieldCls("name")} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /><Err k="name" /></div>
            <div><label className="label">Email *</label><input data-field="email" type="email" className={fieldCls("email")} value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /><Err k="email" /></div>
            <div><label className="label">Mobile *</label><input data-field="phone" type="tel" inputMode="tel" className={fieldCls("phone")} value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="10-digit mobile" /><Err k="phone" /></div>
          </div>
          <label className="flex items-center gap-2 mt-4 text-[15px] cursor-pointer"><input type="checkbox" checked={f.want80G} onChange={(e) => set("want80G", e.target.checked)} className="w-4 h-4 accent-[var(--c-primary)]" /> I want an 80G tax-exemption receipt</label>
          {f.want80G && (
            <div className="grid sm:grid-cols-2 gap-3 mt-3 page-enter">
              <div><label className="label">PAN *</label><input data-field="pan" className={cx(fieldCls("pan"), "uppercase")} maxLength={10} value={f.pan} onChange={(e) => set("pan", e.target.value.replace(/\s/g, "").toUpperCase())} placeholder="ABCDE1234F" /><Err k="pan" /></div>
              <div><label className="label">Address *</label><input data-field="address" className={fieldCls("address")} value={f.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" /><Err k="address" /></div>
            </div>
          )}
          <label className="label mt-4">Leave a message of support (optional)</label>
          <textarea className="input" rows={2} maxLength={300} value={f.message} onChange={(e) => set("message", e.target.value)} placeholder="e.g. Proud to support the children of Jaipur ❤️" />
          <label className="flex items-center gap-2 mt-3 text-[15px] cursor-pointer"><input type="checkbox" checked={f.showOnWall} onChange={(e) => set("showOnWall", e.target.checked)} className="w-4 h-4" /> Show my name & message on the Donor Wall (after review)</label>
          <label className="flex items-center gap-2 mt-2 text-[15px] cursor-pointer"><input type="checkbox" checked={f.anonymous} onChange={(e) => set("anonymous", e.target.checked)} className="w-4 h-4" /> Show me as "Anonymous" instead of my name</label>

          <label className="label mt-6">Payment method</label>
          <div className="grid grid-cols-3 gap-2">
            {methods.map(({ k, l, I }) => (
              <button key={k} type="button" onClick={() => setMethod(k)} className={cx("rounded-2xl p-3 border-2 text-center text-[13px] font-semibold transition", method === k ? "border-primary bg-primary/8 text-primary shadow-sm" : "border-transparent bg-black/[.03] hover:bg-black/[.05]")}>
                <I className="mx-auto mb-1" size={22} />{l}
              </button>
            ))}
          </div>

          {method === "razorpay" && (
            <div className="mt-5">
              {p.demoMode && !p.razorpay.keyId && <p className="text-xs p-3 rounded-xl bg-amber-50 text-amber-800 mb-3">Demo mode: Razorpay keys aren&apos;t set yet, so payments are simulated. Add keys in Admin → Settings → Payments.</p>}
              <button disabled={busy} onClick={payOnline} className="btn btn-primary w-full !py-4 text-base disabled:opacity-50">
                {busy ? <Loader2 className="animate-spin" size={18} /> : <Heart size={18} fill="currentColor" />} Donate ₹{finalAmount.toLocaleString("en-IN")} securely
              </button>
              <p className="text-xs text-center text-muted mt-2">UPI · GPay · PhonePe · Paytm · Cards · Netbanking · Wallets</p>
            </div>
          )}

          {method === "upi" && (
            <div className="mt-5 grid sm:grid-cols-[auto_minmax(0,1fr)] gap-5 items-center">
              <div className="mx-auto p-3 bg-white rounded-2xl shadow-inner border">{p.upi.qrImage ? <img src={p.upi.qrImage} alt="UPI QR" className="w-52 h-52" /> : qr ? <img src={qr} alt="UPI QR" className="w-52 h-52" /> : <div className="w-52 h-52 grid place-items-center"><Loader2 className="animate-spin" /></div>}</div>
              <div className="space-y-3">
                <p className="text-[15px]">Scan with any UPI app or tap below on your phone.</p>
                <button type="button" onClick={() => copy(p.upi.vpa)} className="w-full flex justify-between items-center px-4 py-3 rounded-xl bg-black/5 font-mono text-sm">{p.upi.vpa} <Copy size={15} /></button>
                <a href={upiLink} className="btn btn-secondary w-full lg:hidden"><Smartphone size={16} /> Pay with UPI app</a>
                <input className="input" placeholder="UPI transaction ID / UTR (after paying)" value={utr} onChange={(e) => setUtr(e.target.value)} />
                <button disabled={utr.length < 6 || busy} onClick={() => check() && submitManual()} className="btn btn-primary w-full disabled:opacity-50">I have paid</button>
              </div>
            </div>
          )}

          {method === "bank" && (
            <div className="mt-5 space-y-3">
              <div className="rounded-2xl border p-4 text-[15px] space-y-1.5">
                {[["Account name", p.bank.accountName], ["Account no.", p.bank.accountNo], ["IFSC", p.bank.ifsc], ["Bank", `${p.bank.bankName}, ${p.bank.branch}`]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><span className="text-muted">{k}</span><button type="button" onClick={() => copy(String(v))} className="font-semibold text-right flex items-center gap-1.5">{v} <Copy size={13} className="text-muted" /></button></div>
                ))}
              </div>
              <input className="input" placeholder="UTR / reference number (after transfer)" value={utr} onChange={(e) => setUtr(e.target.value)} />
              <button disabled={utr.length < 6 || busy} onClick={() => check() && submitManual()} className="btn btn-primary w-full disabled:opacity-50">Submit transfer details</button>
            </div>
          )}
          {tried && !valid ? <p className="text-sm text-red-600 mt-3 font-medium">Please correct the field{Object.keys(errors).length > 1 ? "s" : ""} marked in red above.</p> : null}
          {err && <p className="text-sm text-red-600 mt-3">{err}</p>}
        </div>
      )}
      </div>
      {busy && method === "razorpay" && <div className="absolute inset-0 rounded-theme bg-white/50 backdrop-blur-[1px]" />}
    </div>
  );
}
