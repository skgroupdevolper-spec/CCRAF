"use client";
// Last-resort page if even the site layout fails. Plain HTML, no dependencies, so it always renders.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en"><body style={{ fontFamily: "system-ui, sans-serif", background: "#fff8f3", color: "#1f1b2e", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, textAlign: "center", padding: 24 }}>
      <div>
        <h1 style={{ fontSize: 30, margin: 0 }}>CCRAF</h1>
        <p style={{ color: "#6b6478", margin: "12px 0 22px" }}>We&apos;re refreshing the page. Please try again in a moment.</p>
        <button onClick={() => reset()} style={{ background: "linear-gradient(90deg,#f97316,#db2777)", color: "#fff", border: 0, borderRadius: 999, padding: "12px 26px", fontWeight: 700, cursor: "pointer" }}>Try again</button>
        <p style={{ marginTop: 18 }}><a href="/" style={{ color: "#db2777" }}>Home</a> · <a href="tel:+917737224701" style={{ color: "#db2777" }}>+91 77372 24701</a></p>
      </div>
    </body></html>
  );
}
