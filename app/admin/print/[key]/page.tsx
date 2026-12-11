import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { runReport, paramsFrom, fmtCell } from "@/lib/reports";
import { full } from "@/lib/image";
import PrintBar from "@/components/admin/PrintBar";

export const metadata = { title: "Report PDF", robots: { index: false } };

// Branded, print-ready report. The browser's "Save as PDF" turns it into a real (text-searchable) PDF.
export default async function PrintReport({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<Record<string, string>> }) {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const { key } = await params;
  const sp = await searchParams;
  const r = await runReport(key, paramsFrom(sp));
  if (!r) notFound();
  const st = await getSettings();
  const profiles = sp.view === "profiles" && r.cards;
  const landscape = !profiles && r.columns.length > 7;
  const num = (f?: string) => f && ["inr", "num", "pct"].includes(f);
  const now = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  const name = sp.id && r.rows[0] ? `${r.title.replace(/ report$/i, "")} profile — ${r.rows[0].org || r.rows[0].name}` : r.title;

  return (
    <div className="rp">
      <style>{`
        @page { size: A4 ${landscape ? "landscape" : "portrait"}; margin: 14mm 12mm 16mm;
          @bottom-left { content: "${(st.general.fullName || st.general.siteName).replace(/"/g, "")} · ${name.replace(/"/g, "")}"; font: 8pt sans-serif; color: #888; }
          @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 8pt sans-serif; color: #888; } }
        html, body { background: #eee8e3; }
        .rp { font-family: var(--f-body), system-ui, sans-serif; color: #241d2e; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .sheet { max-width: ${landscape ? "1120px" : "820px"}; margin: 24px auto; background: #fff; padding: 34px 38px; border-radius: 14px; box-shadow: 0 10px 40px -15px rgba(0,0,0,.3); }
        .rp h1, .rp h2, .rp h3 { font-family: var(--f-head), system-ui, sans-serif; }
        .band { background: linear-gradient(120deg, var(--c-primary), var(--c-accent) 55%, var(--c-highlight)); color: #fff; border-radius: 14px; padding: 20px 24px; display: flex; align-items: center; gap: 18px; }
        .band img { height: 54px; width: auto; }
        .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px 0; }
        .tile { border: 1px solid #eee3dc; border-radius: 12px; padding: 10px 12px; break-inside: avoid; border-top: 3px solid var(--c-primary); }
        .tile:nth-child(4n+2) { border-top-color: var(--c-accent); } .tile:nth-child(4n+3) { border-top-color: var(--c-highlight); } .tile:nth-child(4n+4) { border-top-color: var(--c-secondary); }
        .charts { display: grid; grid-template-columns: repeat(${landscape ? 3 : 2}, 1fr); gap: 12px; margin-bottom: 18px; }
        .chart { border: 1px solid #eee3dc; border-radius: 12px; padding: 12px 14px; break-inside: avoid; }
        .bar { height: 7px; border-radius: 9px; background: #f2ece8; overflow: hidden; margin: 2px 0 7px; } .bar > i { display: block; height: 100%; background: linear-gradient(90deg, var(--c-primary), var(--c-highlight)); border-radius: 9px; }
        table.t { width: 100%; border-collapse: collapse; font-size: ${landscape ? "8.6pt" : "9pt"}; }
        table.t thead { display: table-header-group; } table.t tr { break-inside: avoid; }
        table.t th { text-align: left; background: #2a1f3a; color: #fff; padding: 7px 8px; font-weight: 600; white-space: nowrap; }
        table.t td { padding: 6px 8px; border-bottom: 1px solid #f0e8e3; vertical-align: top; }
        table.t tbody tr:nth-child(even) td { background: #fbf8f6; }
        .r { text-align: right; } .nw { white-space: nowrap; }
        .card { border: 1px solid #eee3dc; border-radius: 14px; padding: 16px 18px; margin-bottom: 14px; break-inside: avoid; }
        .card .hd { display: flex; gap: 14px; align-items: center; padding-bottom: 10px; margin-bottom: 10px; border-bottom: 2px solid var(--c-primary); }
        .card .ph { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: 3px solid #fff; box-shadow: 0 0 0 2px var(--c-primary); }
        .card .av { width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; color: #fff; font: 800 22px var(--f-head); background: linear-gradient(135deg, var(--c-primary), var(--c-highlight)); }
        .kv { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; font-size: 9.2pt; } .kv div { break-inside: avoid; } .kv b { display: block; font-size: 7.6pt; color: #8a8096; font-weight: 600; text-transform: uppercase; letter-spacing: .04em; }
        .kv .wide { grid-column: 1 / -1; }
        .foot { margin-top: 22px; padding-top: 12px; border-top: 1px solid #eee3dc; font-size: 8pt; color: #8a8096; display: flex; justify-content: space-between; gap: 12px; }
        .sign { margin-top: 36px; display: flex; justify-content: flex-end; } .sign div { border-top: 1px solid #241d2e; padding-top: 6px; font-size: 9pt; min-width: 200px; text-align: center; }
        @media print { html, body { background: #fff; } .sheet { margin: 0; padding: 0; box-shadow: none; border-radius: 0; max-width: none; } .noprint { display: none !important; } }
        @media (max-width: 700px) { .tiles { grid-template-columns: 1fr 1fr; } .charts { grid-template-columns: 1fr; } .sheet { padding: 18px; margin: 0; border-radius: 0; } }
      `}</style>
      <PrintBar back={`/admin/reports/${key}`} />
      <div className="sheet">
        <div className="band">
          {st.general.logo && <img src={full(st.general.logo)} alt="" />}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "9pt", opacity: 0.9, letterSpacing: ".12em", textTransform: "uppercase", fontWeight: 700 }}>{st.general.fullName || st.general.siteName}</div>
            <h1 style={{ margin: "4px 0 2px", fontSize: "21pt", fontWeight: 800 }}>{name}</h1>
            <div style={{ fontSize: "10pt", opacity: 0.95 }}>Period: <b>{r.period}</b> · Generated {now} by {s.name}</div>
          </div>
        </div>

        {!sp.id && (
          <div className="tiles">
            {r.summary.map((x) => <div key={x.label} className="tile"><div style={{ fontSize: "8pt", color: "#8a8096" }}>{x.label}</div><div style={{ font: "800 15pt var(--f-head)", marginTop: 2 }}>{fmtCell(x.value, x.fmt)}</div></div>)}
          </div>
        )}

        {!sp.id && r.charts.some((c) => c.rows.length) && (
          <div className="charts">
            {r.charts.filter((c) => c.rows.length).map((c) => {
              const max = Math.max(1, ...c.rows.map((x) => x.value));
              return (
                <div key={c.title} className="chart">
                  <h3 style={{ margin: "0 0 8px", fontSize: "10pt" }}>{c.title}</h3>
                  {c.rows.slice(0, 8).map((x, i) => (
                    <div key={i} style={{ fontSize: "8.4pt" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.label}</span><b>{fmtCell(x.value, c.fmt)}</b></div>
                      <div className="bar"><i style={{ width: `${(x.value / max) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {profiles ? (
          <>
            {!sp.id && <h2 style={{ fontSize: "13pt", margin: "6px 0 12px" }}>Profiles ({r.cards!.length})</h2>}
            {r.cards!.length === 0 && <p style={{ color: "#8a8096" }}>No records for this period.</p>}
            {r.cards!.map((c, i) => (
              <div key={i} className="card">
                <div className="hd">
                  {c.photo ? <img className="ph" src={full(c.photo)} alt="" /> : <span className="av">{String(c.title || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>}
                  <div><h3 style={{ margin: 0, fontSize: "13pt" }}>{c.title}</h3><div style={{ fontSize: "9pt", color: "#8a8096", textTransform: "capitalize" }}>{c.subtitle}</div></div>
                </div>
                <div className="kv">
                  {c.fields.map(([k, v], j) => <div key={j} className={String(v).length > 90 ? "wide" : ""}><b>{k}</b>{v || "—"}</div>)}
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            <h2 style={{ fontSize: "13pt", margin: "6px 0 10px" }}>Records ({r.rows.length.toLocaleString("en-IN")})</h2>
            {r.rows.length === 0 ? <p style={{ color: "#8a8096" }}>No records for this period.</p> : (
              <table className="t">
                <thead><tr><th>#</th>{r.columns.map((c) => <th key={c.key} className={num(c.fmt) ? "r" : ""}>{c.label}</th>)}</tr></thead>
                <tbody>
                  {r.rows.map((row, i) => (
                    <tr key={i}><td className="nw" style={{ color: "#8a8096" }}>{i + 1}</td>{r.columns.map((c) => <td key={c.key} className={num(c.fmt) ? "r nw" : c.wide ? "" : "nw"} style={{ textTransform: c.key === "status" || c.key === "method" ? "capitalize" : undefined }}>{fmtCell(row[c.key], c.fmt)}</td>)}</tr>
                  ))}
                </tbody>
                {r.columns.some((c) => c.fmt === "inr") && (
                  <tfoot><tr><td></td>{r.columns.map((c, j) => <td key={c.key} className={num(c.fmt) ? "r nw" : ""} style={{ fontWeight: 800, borderTop: "2px solid #241d2e" }}>{j === 0 ? "Total" : c.fmt === "inr" ? fmtCell(r.rows.reduce((t, x) => t + Number(x[c.key] || 0), 0), "inr") : ""}</td>)}</tr></tfoot>
                )}
              </table>
            )}
          </>
        )}

        {(key === "tax80g" || key === "overview") && <div className="sign"><div>Authorised Signatory<br /><span style={{ color: "#8a8096" }}>{st.general.fullName || st.general.siteName}</span></div></div>}

        <div className="foot">
          <span>{st.general.fullName || st.general.siteName} · {st.contact.address}<br />{st.contact.phone} · {st.contact.email}</span>
          <span style={{ textAlign: "right" }}>Confidential — for internal use.<br />12A · 80G · CSR-1 registered</span>
        </div>
      </div>
    </div>
  );
}
