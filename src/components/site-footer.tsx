import Link from "next/link";
import { Logo } from "./logo";
import { branches, payment, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ivory">
      <div className="container-lux py-20">
        {/* Brand + contact */}
        <div className="grid gap-12 border-b border-white/10 pb-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo tone="dark" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/60">
              A private home and office eye care service from {site.parent}. HMO services available.
            </p>
            <Link href="/book" className="btn-light mt-8">
              Book a visit
            </Link>
          </div>
          <div className="md:col-span-3 md:col-start-7">
            <p className="eyebrow text-brand-soft">Contact</p>
            <a href={`mailto:${site.email}`} className="mt-4 block text-sm text-ivory/85 hover:text-ivory">
              {site.email}
            </a>
            <a href="https://www.swissglasses.com.ng" className="mt-3 block text-sm text-ivory/85 hover:text-ivory" target="_blank" rel="noopener">
              swissglasses.com.ng
            </a>
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow text-brand-soft">Payment</p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/60">{payment.short}</p>
          </div>
        </div>

        {/* Locations */}
        <div className="grid gap-10 pt-14 md:grid-cols-3">
          {branches.map((b) => (
            <div key={b.name}>
              <p className="eyebrow text-brand-soft">{b.city}</p>
              <p className="mt-4 font-display text-2xl">{b.name}</p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-ivory/60">
                {b.address || "Home and office visits by appointment."}
              </p>
              {b.phone && (
                <div className="mt-3 flex flex-col items-start gap-1">
                  {[b, ...(b.morePhones ?? [])].map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`} className="text-sm text-ivory/85 hover:text-ivory">
                      {p.phone}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-lux flex flex-col justify-between gap-3 py-6 text-xs text-ivory/45 sm:flex-row">
          <p>
            © <Year /> {site.parent}. All rights reserved.
          </p>
          <Link href="/privacy" className="hover:text-ivory">
            Privacy notice
          </Link>
        </div>
      </div>
    </footer>
  );
}

async function Year() {
  "use cache";
  return new Date().getFullYear();
}
