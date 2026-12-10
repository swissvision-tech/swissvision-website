import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClinicianForm } from "./clinician-form";
import { Logo } from "@/components/logo";
import { Photo } from "@/components/photo";
import { validInvite } from "@/lib/invite";
import { site } from "@/lib/site";

/**
 * Invite-only. Not linked from anywhere on the site.
 * Reachable only at /join/<CLINICIAN_INVITE_CODE>; any other code is a 404.
 */
export const metadata: Metadata = {
  title: "Practitioner application",
  robots: { index: false, follow: false, nocache: true },
};

// Prerender only the page for the current invite code. Any other code is rendered on
// request and hits notFound() below. (Cache Components needs at least one param, hence
// the placeholder, which also 404s.)
function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export function generateStaticParams() {
  return [{ code: process.env.CLINICIAN_INVITE_CODE || "no-invite-code-set" }];
}

export default async function ClinicianNetworkPage({ params }: PageProps<"/join/[code]">) {
  const { code } = await params;
  if (!validInvite(code) && !validInvite(safeDecode(code))) notFound();

  return (
    <>
      <header className="bg-ink text-ivory">
        <div className="container-lux flex h-20 items-center justify-between">
          <Logo tone="dark" href={null} />
          <span className="eyebrow hidden text-ivory/50 sm:block">By invitation</span>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-ink text-ivory">
          <div className="container-lux grid items-end gap-14 pb-20 pt-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow rise text-brand-soft">Home Eye Care Practitioner Application &amp; Onboarding</p>
              <h1 className="display rise rise-2 mt-6 text-5xl sm:text-6xl md:text-7xl">
                Welcome to SwissVision <em className="text-brand-soft">Home Eye Care.</em>
              </h1>
              <p className="rise rise-3 mt-6 max-w-xl text-lg leading-relaxed text-ivory/65">
                We are building a network of competent, professional and patient-centred eye care practitioners to
                deliver quality vision care within the comfort of clients&rsquo; homes and offices.
              </p>
              <p className="rise rise-3 mt-4 max-w-xl leading-relaxed text-ivory/50">
                Please complete this form accurately. Information provided will be used for professional screening,
                credential verification, service allocation and operational onboarding.
              </p>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <Photo slot="clinician-hero" priority sizes="(min-width: 1024px) 33vw, 100vw" />
            </div>
          </div>
        </section>

        <section className="container-lux py-20">
          <div className="max-w-5xl">
            <div className="mb-16 border-l-2 border-brand bg-white/60 px-6 py-5">
              <p className="eyebrow text-brand-deep">How payment works</p>
              <p className="mt-3 max-w-3xl leading-relaxed text-ink/75">
                Patients pay SwissVision directly and never pay the visiting clinician. Your fees are paid to you by
                SwissVision. Clinicians must not request or accept cash or transfers from patients.
              </p>
            </div>
            <ClinicianForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10">
        <div className="container-lux flex flex-col justify-between gap-3 py-8 text-xs text-ink/45 sm:flex-row">
          <p>
            {site.name} · a service of {site.parent}. This page is confidential; please do not share the link.
          </p>
          <p className="font-display text-base italic text-ink/60">Your Vision. Our Priority.</p>
        </div>
      </footer>
    </>
  );
}
