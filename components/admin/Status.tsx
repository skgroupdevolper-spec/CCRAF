import { cx } from "@/lib/utils";

export default function Status({ s }: { s: string }) {
  const c: Record<string, string> = { paid: "bg-green-100 text-green-700", pending: "bg-amber-100 text-amber-700", created: "bg-gray-100 text-gray-600", failed: "bg-red-100 text-red-700", refunded: "bg-purple-100 text-purple-700", new: "bg-blue-100 text-blue-700", accepted: "bg-green-100 text-green-700", rejected: "bg-red-100 text-red-700", reviewing: "bg-amber-100 text-amber-700" };
  return <span className={cx("px-2 py-0.5 rounded-full text-xs font-semibold capitalize", c[s] || "bg-gray-100")}>{s}</span>;
}
