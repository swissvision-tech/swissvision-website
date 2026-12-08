import type { Metadata } from "next";
import { BookingForm } from "./booking-form";
import { branches, payment } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request an appointment",
  description: "Request a private eye examination at your home or office in Lagos, Abuja or Port Harcourt.",
};

export default function BookPage() {
  return (
    <>
      <section className="bg-ink text-ivory">
        <div className="container-lux pb-20 pt-16 md:pb-24 md:pt-24">
          <p className="eyebrow rise text-brand-soft">Appointments</p>
          <h1 className="display rise rise-2 mt-6 max-w-3xl text-5xl sm:text-6xl md:text-7xl">
            Request a <em className="text-brand-soft">home or office</em> visit.
          </h1>
          <p className="rise rise-3 mt-6 max-w-xl text-lg leading-relaxed text-ivory/65">
            Fill in the details below and our team will contact you to confirm your appointment.
          </p>
        </div>
      </section>

      <section className="container-lux grid gap-16 py-20 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <BookingForm />
        </div>
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow text-brand-deep">Prefer to speak to us?</p>
            <div className="mt-6 grid gap-6">
              {branches.filter((b) => b.phone).map((b) => (
                <div key={b.name} className="border-t border-ink/10 pt-5">
                  <p className="font-display text-xl">{b.name}</p>
                  <a href={`tel:${b.tel}`} className="mt-1 inline-block text-sm font-semibold underline-offset-4 hover:underline">
                    {b.phone}
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-12 border border-ink/10 bg-white/60 p-6">
              <p className="eyebrow text-brand-deep">Payment</p>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                HMO services are available. Self-pay clients receive official payment details from our team when
                the appointment is confirmed.
              </p>
              <p className="mt-3 text-sm font-semibold leading-relaxed text-ink">{payment.short}</p>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
