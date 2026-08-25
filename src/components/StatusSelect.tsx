"use client";

import { useTransition } from "react";
import { STATUS_COLORS } from "@/lib/format";

export default function StatusSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => Promise<void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={value}
      disabled={pending}
      onChange={(e) => startTransition(() => onChange(e.target.value))}
      className={`text-xs font-medium rounded-full px-3 py-1.5 border-0 outline-none cursor-pointer disabled:opacity-60 ${STATUS_COLORS[value] ?? "bg-slate-100 text-slate-700"}`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
