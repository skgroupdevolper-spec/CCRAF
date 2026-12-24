"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/** Password box with a show/hide eye button. */
export default function PasswordInput({ value, onChange, className = "input", placeholder, autoComplete = "new-password", required, name }: {
  value: string; onChange: (v: string) => void; className?: string; placeholder?: string; autoComplete?: string; required?: boolean; name?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? "text" : "password"} name={name} className={className + " !pr-11"} value={value ?? ""} placeholder={placeholder} autoComplete={autoComplete} required={required}
        onChange={(e) => onChange(e.target.value)} spellCheck={false} autoCapitalize="off" />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} title={show ? "Hide" : "Show"}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg grid place-items-center text-gray-500 hover:text-[var(--c-primary)] hover:bg-black/5 transition">
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
