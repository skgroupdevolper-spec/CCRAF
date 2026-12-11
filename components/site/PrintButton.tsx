"use client";
import { Printer } from "lucide-react";
export default function PrintButton() {
  return <button onClick={() => window.print()} className="btn btn-primary"><Printer size={16} /> Download / Print receipt</button>;
}
