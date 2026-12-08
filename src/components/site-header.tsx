import Link from "next/link";
import { Logo } from "./logo";

const nav = [
  { href: "/#services", label: "Services" },
  { href: "/#experience", label: "The visit" },
  { href: "/#corporate", label: "Corporate" },
  { href: "/#locations", label: "Locations" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink text-ivory">
      <div className="container-lux flex h-20 items-center justify-between">
        <Logo tone="dark" />

        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-[12px] font-medium uppercase tracking-[0.2em] text-ivory/70 transition-colors hover:text-ivory"
            >
              {n.label}
            </Link>
          ))}
          <Link href="/book" className="btn-light !px-5 !py-3">
            Book a visit
          </Link>
        </nav>

        {/* Mobile menu: no JavaScript needed */}
        <details className="group relative lg:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden" aria-label="Menu">
            <span className="relative block h-3 w-6">
              <span className="absolute inset-x-0 top-0 h-px bg-ivory transition-transform group-open:translate-y-1.5 group-open:rotate-45" />
              <span className="absolute inset-x-0 bottom-0 h-px bg-ivory transition-transform group-open:-translate-y-1.5 group-open:-rotate-45" />
            </span>
          </summary>
          <div className="fixed inset-x-0 top-20 border-t border-white/10 bg-ink px-6 pb-10 pt-6">
            <ul className="flex flex-col">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="block border-b border-white/10 py-4 font-display text-2xl">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/book" className="btn-light mt-8 w-full">
              Book a visit
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}
