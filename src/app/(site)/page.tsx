import Link from "next/link";
import { Photo } from "@/components/photo";
import { branches, citiesText, payment, services, site } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Statement />
      <Services />
      <Experience />
      <PaymentAndHmo />
      <Eyewear />
      <Corporate />
      <Locations />
      <Faq />
      <ClosingCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-ivory">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-brand/20 blur-[140px]"
      />
      <div className="container-lux relative grid items-center gap-14 pb-20 pt-16 md:pb-28 md:pt-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow rise text-brand-soft">
            {site.parent} · {site.cities.join(" · ")}
          </p>
          <h1 className="display rise rise-2 mt-8 text-[3.2rem] sm:text-[4.4rem] lg:text-[5.6rem]">
            Clinical eye care,
            <br />
            <em className="font-normal text-brand-soft">brought to you.</em>
          </h1>
          <p className="rise rise-3 mt-8 max-w-xl text-lg leading-relaxed text-ivory/70">
            A full eye examination at your residence or office, at a time that suits you. No waiting rooms
            and no traffic.
          </p>
          <div className="rise rise-3 mt-11 flex flex-col gap-4 sm:flex-row">
            <Link href="/book" className="btn-light">
              Request a home visit <Arrow />
            </Link>
            <a href="#experience" className="btn-ghost text-ivory">
              How it works
            </a>
          </div>
          <dl className="mt-16 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {[
              ["Home & office", "Visits"],
              ["Three cities", site.cities.join(" · ")],
              ["HMO services", "Available"],
            ].map(([a, b]) => (
              <div key={a}>
                <dt className="font-display text-lg sm:text-2xl">{a}</dt>
                <dd className="mt-1 text-[11px] uppercase tracking-[0.2em] text-ivory/45">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative lg:col-span-5">
          <Photo slot="hero" priority sizes="(min-width: 1024px) 40vw, 100vw" />
          <div className="absolute -bottom-6 -left-6 hidden border border-white/10 bg-ink-2/95 p-6 backdrop-blur md:block">
            <p className="eyebrow text-brand-soft">Discreet by design</p>
            <p className="mt-2 max-w-[15rem] font-display text-xl leading-snug">
              Your appointment is kept confidential.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Statement() {
  return (
    <section className="container-lux py-24 md:py-32">
      <div className="grid gap-10 md:grid-cols-12">
        <p className="eyebrow text-brand-deep md:col-span-3">Our approach</p>
        <p className="display text-3xl text-ink sm:text-4xl md:col-span-9 md:text-[2.9rem] md:leading-[1.15]">
          We bring the clinic&rsquo;s diagnostic care to your door. You get an unhurried examination, a clear
          explanation of the results and a clinician who has <em className="text-brand-deep">time for you</em>.
        </p>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="scroll-mt-20 bg-sand/60 py-24 md:py-32">
      <div className="container-lux">
        <SectionHeading eyebrow="Services" title="Care, arranged around you." />
        <div className="mt-16 grid gap-x-10 gap-y-16 md:grid-cols-2">
          {services.map((s, i) => (
            <article key={s.id} className="group">
              <div className="overflow-hidden">
                <div className="transition-transform duration-[1.4s] ease-lux group-hover:scale-[1.03]">
                  <Photo slot={s.image} sizes="(min-width: 768px) 50vw, 100vw" />
                </div>
              </div>
              <div className="mt-7 flex items-baseline gap-5">
                <span className="font-display text-lg text-stone">0{i + 1}</span>
                <div>
                  <p className="eyebrow text-brand-deep">{s.kicker}</p>
                  <h3 className="mt-3 font-display text-3xl">{s.title}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-ink/65">{s.body}</p>
                  <Link
                    href={`/book?service=${s.id}`}
                    className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-ink underline-offset-8 hover:underline"
                  >
                    Book this service <Arrow />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    title: "Request",
    body: "Tell us who needs to be seen, where, and when suits you. It takes about three minutes.",
  },
  {
    title: "Confirmation",
    body: "Our team calls or messages you on WhatsApp to confirm the time and address, and sends you SwissVision's official payment details.",
  },
  {
    title: "The visit",
    body: "Your clinician arrives on time with portable diagnostic equipment, carries out a full, unhurried examination and explains your findings and prescription.",
  },
  {
    title: "Dispatch or pick up",
    body: "Your prescription eyewear can be dispatched to your home or office, or you can pick it up from one of our branches at a time convenient for you.",
  },
  {
    title: "Aftercare",
    body: "A follow-up call or message to check how you're settling into your new lenses, answer any questions and let you know when your next eye check is due.",
  },
];

function Experience() {
  return (
    <section id="experience" className="scroll-mt-20 py-24 md:py-32">
      <div className="container-lux grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Photo slot="experience" sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <SectionHeading eyebrow="The visit" title="Five simple steps." />
          <ol className="mt-14">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[4rem_1fr] border-t border-ink/10 py-9">
                <span className="font-display text-4xl font-light text-brand">{i + 1}</span>
                <div>
                  <h3 className="font-display text-2xl">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink/65">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/book" className="btn-primary mt-6">
            Begin your request <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

function PaymentAndHmo() {
  return (
    <section id="payment" className="scroll-mt-20 bg-sand/60 py-24 md:py-28">
      <div className="container-lux grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading eyebrow="Payment & HMO" title="Simple, secure payment." />
        </div>
        <div className="grid gap-px bg-ink/10 sm:grid-cols-2 lg:col-span-8">
          <div className="bg-ivory p-10">
            <p className="eyebrow text-brand-deep">HMO services available</p>
            <p className="mt-4 font-display text-2xl leading-snug">Use your health insurance cover.</p>
            <p className="mt-4 leading-relaxed text-ink/65">
              Tell us your HMO provider when you book. We&rsquo;ll confirm your cover before the visit, so there are
              no surprises on the day.
            </p>
          </div>
          <div className="bg-ivory p-10">
            <p className="eyebrow text-brand-deep">Pay SwissVision only</p>
            <p className="mt-4 font-display text-2xl leading-snug">Never pay the visiting clinician.</p>
            <p className="mt-4 leading-relaxed text-ink/65">
              Official payment details are sent by our team when your appointment is confirmed. Only pay into an
              account in the name of {payment.accountName}. If anyone asks you to pay them directly, please
              call us first.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Eyewear() {
  return (
    <section className="bg-ink-2 text-ivory">
      <div className="container-lux grid items-center gap-14 py-24 md:grid-cols-2 md:py-28">
        <Photo slot="frames" sizes="(min-width: 768px) 50vw, 100vw" />
        <div className="md:pl-8">
          <p className="eyebrow text-brand-soft">From prescription to frame</p>
          <h2 className="display mt-6 text-4xl sm:text-5xl">
            Finish with eyewear <em className="text-brand-soft">worthy of you.</em>
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-ivory/65">
            We have gone the extra mile to put together various authentic brands to suit your style. SwissGlasses
            houses authentic eyewear brands. Your lenses are fitted into optical frames and delivery can be made at
            your doorstep.
          </p>
          <a
            href="https://www.swissglasses.com.ng"
            target="_blank"
            rel="noopener"
            className="btn-ghost mt-10 text-ivory"
          >
            Explore SwissGlasses <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}

function Corporate() {
  return (
    <section id="corporate" className="scroll-mt-20 py-24 md:py-32">
      <div className="container-lux grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeading eyebrow="For organisations" title="Eye health for the people who run your business." />
          <p className="mt-8 max-w-lg leading-relaxed text-ink/65">
            Long hours in front of screens take a toll on the eyes. We set up a discreet screening station at
            your office and see your staff one by one, with minimal disruption to the working day.
          </p>
          <ul className="mt-10 space-y-4">
            {[
              "Scheduled around your team's calendar",
              "Individual, confidential results for each employee",
              "A summary for HR (no personal medical details)",
              "Eyewear arranged through SwissGlasses",
            ].map((t) => (
              <li key={t} className="flex items-start gap-4 text-ink/80">
                <span className="mt-2.5 h-px w-6 shrink-0 bg-brand" />
                {t}
              </li>
            ))}
          </ul>
          <Link href="/book?service=corporate" className="btn-primary mt-12">
            Arrange a corporate visit <Arrow />
          </Link>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Photo slot="service-corporate" sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </div>
    </section>
  );
}

function Locations() {
  return (
    <section id="locations" className="scroll-mt-20 bg-sand/60 py-24 md:py-32">
      <div className="container-lux">
        <SectionHeading eyebrow="Where we are" title={`${citiesText}.`} />
        <p className="mt-6 max-w-xl leading-relaxed text-ink/65">
          Home and office visits are run from our locations below. Where a branch address is listed, you are
          always welcome to visit in person.
        </p>
        <div className="mt-14 grid gap-px bg-ink/10 md:grid-cols-3">
          {branches.map((b) => (
            <div key={b.name} className="flex flex-col bg-ivory p-8 lg:p-10">
              <p className="eyebrow text-brand-deep">{b.city}</p>
              <h3 className="mt-4 font-display text-3xl">{b.name}</h3>
              <p className="mt-4 max-w-sm leading-relaxed text-ink/65">
                {b.address || "Home and office visits across the city, by appointment."}
              </p>
              <div className="mt-auto flex flex-wrap gap-x-8 gap-y-3 pt-8 text-sm">
                {b.phone && (
                  <a href={`tel:${b.tel}`} className="font-semibold underline-offset-8 hover:underline">
                    {b.phone}
                  </a>
                )}
                {b.address ? (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`}
                    target="_blank"
                    rel="noopener"
                    className="text-ink/60 underline-offset-8 hover:text-ink hover:underline"
                  >
                    Directions
                  </a>
                ) : (
                  <Link href={`/book`} className="font-semibold underline-offset-8 hover:underline">
                    Book a visit
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const faqs = [
  {
    q: "Which areas do you cover?",
    a: `We visit homes and offices across ${citiesText}. Tell us your address when you book and we will confirm availability.`,
  },
  {
    q: "Do you accept HMOs?",
    a: "Yes, HMO services are available. Choose HMO when you book and tell us your provider, and we will confirm your cover before the visit.",
  },
  {
    q: "How do I pay?",
    a: `${payment.howToPay} ${payment.howNotToPay}`,
  },
  {
    q: "Is a home examination as thorough as one in the clinic?",
    a: "Our clinicians carry portable diagnostic equipment for a comprehensive examination. If you need something that only clinic equipment can do, we will tell you and arrange it at SwissVision Eye Clinic.",
  },
  {
    q: "How is my appointment confirmed?",
    a: "Submitting the form sends a request. Our team then contacts you by your preferred method, call or WhatsApp, to confirm the date, time and details.",
  },
  {
    q: "Can you see several family members in one visit?",
    a: "Yes. Choose the Family Eye Care Visit and tell us how many people will be seen, and we will allow enough time for each.",
  },
  {
    q: "How do I get new glasses after the visit?",
    a: "Your prescription can be filled by SwissGlasses, with designer frames and precision lens fitting. We can dispatch your eyewear to you, or you can pick it up from a branch at a time that suits you.",
  },
];

function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 py-24 md:py-32">
      <div className="container-lux grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading eyebrow="Questions" title="Good to know." />
        </div>
        <div className="lg:col-span-8">
          {faqs.map((f) => (
            <details key={f.q} className="group border-t border-ink/10 py-7 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="relative h-4 w-4 shrink-0">
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-ink" />
                  <span className="absolute left-1/2 top-0 h-4 w-px bg-ink transition-transform duration-500 group-open:rotate-90" />
                </span>
              </summary>
              <p className="mt-4 max-w-2xl leading-relaxed text-ink/65">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="relative bg-ink text-ivory">
      {/* Mirrored so the still life sits on the right, clear of the headline */}
      <div className="absolute inset-0 -scale-x-100 opacity-70">
        <Photo slot="cta-banner" rounded={false} className="!aspect-auto h-full w-full" sizes="100vw" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
      <div className="container-lux relative py-28 md:py-36">
        <p className="eyebrow text-brand-soft">By appointment</p>
        <h2 className="display mt-6 max-w-2xl text-5xl sm:text-6xl">
          Your next eye examination, <em className="text-brand-soft">at home.</em>
        </h2>
        <Link href="/book" className="btn-light mt-12">
          Request a home/office appointment <Arrow />
        </Link>
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="eyebrow text-brand-deep">{eyebrow}</p>
      <h2 className="display mt-5 max-w-2xl text-4xl sm:text-5xl md:text-[3.6rem]">{title}</h2>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden>
      <path d="M0 5h16m0 0L12 1m4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
