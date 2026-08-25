"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/citas", label: "Citas" },
  { href: "/citas/nueva", label: "Nueva cita" },
  { href: "/tarifario", label: "Tarifario" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 border-r border-border bg-card hidden md:flex md:flex-col">
      <div className="px-5 py-6 border-b border-border">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white font-bold text-sm">
            CF
          </span>
          <span className="font-semibold tracking-tight text-lg">Carflow</span>
        </Link>
        <p className="mt-1 text-xs text-muted">Citas &amp; cotizador de wraps</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map((link) => {
          const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active ? "bg-brand/10 text-brand-dark" : "text-foreground/80 hover:bg-black/5"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-4 border-t border-border text-xs text-muted">Carflow Wraps &amp; Design</div>
    </aside>
  );
}
