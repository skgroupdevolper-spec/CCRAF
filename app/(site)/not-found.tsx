import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-x py-28 text-center">
      <div className="text-8xl font-head font-extrabold text-gradient">404</div>
      <h2 className="mt-4">This page wandered off</h2>
      <p className="text-muted mt-2">But there are many ways you can still make a difference.</p>
      <div className="mt-8 flex justify-center gap-3"><Link href="/" className="btn btn-ghost">Go home</Link><Link href="/donate" className="btn btn-primary">Donate</Link></div>
    </div>
  );
}
