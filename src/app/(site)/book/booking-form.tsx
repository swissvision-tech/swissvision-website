"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { useClientValue } from "@/lib/use-client-value";
import { requestAppointment } from "./actions";
import { referralSources, serviceOptions, type FormState } from "@/lib/booking-schema";
import { payment, site, staffRanges, timeWindows } from "@/lib/site";
import { Consent, Field, FormSection, Group, PaymentNotice, Pills, SpamTraps, SubmitButton } from "@/components/form-ui";

const initial: FormState = { status: "idle" };
const serviceIds = serviceOptions.map((s) => s.id) as string[];

function lagosToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

export function BookingForm() {
  const [state, action, pending] = useActionState(requestAppointment, initial);
  const [chosen, setService] = useState<string>("");
  const [payChoice, setPayment] = useState<string>("");
  const formRef = useRef<HTMLFormElement>(null);

  // Browser-only values: today's date, when the form was opened, and ?service= preselection.
  const minDate = useClientValue("book:minDate", lagosToday, undefined);
  const startedAt = useClientValue("book:startedAt", () => Date.now(), null);
  const preselected = useClientValue(
    "book:service",
    () => {
      const pre = new URLSearchParams(window.location.search).get("service") ?? "";
      return serviceIds.includes(pre) ? pre : "";
    },
    "",
  );

  const v = state.values ?? {};
  const e = state.errors ?? {};
  const service = chosen || v.service || preselected;
  const paymentMethod = payChoice || v.paymentMethod || "";

  // After a failed submission: restore the service selection and jump to the first problem.
  useEffect(() => {
    if (state.status !== "error") return;
    const first = state.errors && Object.keys(state.errors)[0];
    const el = first ? formRef.current?.querySelector(`[data-field="${first}"]`) : null;
    (el ?? formRef.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state]);

  useEffect(() => {
    if (state.status === "success") document.getElementById("form-done")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state.status]);

  if (state.status === "success") return <Success reference={state.reference} />;

  const err = (name: string) => ({
    "aria-invalid": !!e[name] || undefined,
    "aria-describedby": e[name] ? `${name}-error` : undefined,
  });

  return (
    <form ref={formRef} action={action} noValidate={false} className="relative grid gap-16">
      <SpamTraps startedAt={startedAt} />

      {state.status === "error" && state.message && (
        <div role="alert" className="border-l-2 border-red-800 bg-red-50/60 px-6 py-4 text-sm text-red-900">
          {state.message}
        </div>
      )}

      {/* A. Contact */}
      <FormSection letter="A" title="Your details" intro="So we can confirm your appointment with you directly.">
        <Field label="Full name" name="fullName" error={e.fullName}>
          <input id="fullName" name="fullName" required autoComplete="name" defaultValue={v.fullName} className="field" {...err("fullName")} />
        </Field>
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Phone number (WhatsApp-enabled)" name="phone" error={e.phone}>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              placeholder="0803 000 0000"
              defaultValue={v.phone}
              className="field"
              {...err("phone")}
            />
          </Field>
          <Field label="Email address" name="email" error={e.email}>
            <input id="email" name="email" type="email" required autoComplete="email" defaultValue={v.email} className="field" {...err("email")} />
          </Field>
        </div>
        <Group label="Preferred contact method" name="contactMethod" error={e.contactMethod}>
          <Pills
            name="contactMethod"
            defaultValue={v.contactMethod}
            options={[
              { value: "call", label: "Phone call" },
              { value: "whatsapp", label: "WhatsApp" },
            ]}
          />
        </Group>
      </FormSection>

      {/* B. Service */}
      <FormSection letter="B" title="Service required" intro="What would you like to book?">
        <Group label="Service" name="service" error={e.service}>
          <div className="grid gap-3">
            {serviceOptions.map((s) => (
              <label key={s.id} className="choice">
                <input
                  type="radio"
                  name="service"
                  value={s.id}
                  checked={service === s.id}
                  onChange={() => setService(s.id)}
                  className="mt-1 h-4 w-4 shrink-0 accent-ink"
                />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        </Group>

        {service === "family" && (
          <Field label="Number of people to be seen" name="familySize" error={e.familySize} hint="Including children.">
            <input
              id="familySize"
              name="familySize"
              type="number"
              min={2}
              max={20}
              required
              defaultValue={v.familySize}
              className="field max-w-[10rem]"
              {...err("familySize")}
            />
          </Field>
        )}

        {service === "corporate" && (
          <div className="grid gap-9 sm:grid-cols-2">
            <Field label="Organisation name" name="companyName" error={e.companyName}>
              <input id="companyName" name="companyName" required autoComplete="organization" defaultValue={v.companyName} className="field" {...err("companyName")} />
            </Field>
            <Field label="Approximate staff number" name="staffCount" error={e.staffCount}>
              <select id="staffCount" name="staffCount" required defaultValue={v.staffCount ?? ""} className="field" {...err("staffCount")}>
                <option value="" disabled>
                  Select…
                </option>
                {staffRanges.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </Field>
          </div>
        )}

        {service === "other" && (
          <Field label="Tell us what you need" name="otherService" error={e.otherService}>
            <textarea id="otherService" name="otherService" rows={3} required defaultValue={v.otherService} className="field resize-none" {...err("otherService")} />
          </Field>
        )}

        <Group label="How will you be paying?" name="paymentMethod" error={e.paymentMethod}>
          <div className="flex flex-wrap gap-3">
            {[
              { value: "self", label: "Self-pay" },
              { value: "hmo", label: "HMO" },
            ].map((o) => (
              <label key={o.value} className="pill">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={o.value}
                  checked={paymentMethod === o.value}
                  onChange={() => setPayment(o.value)}
                  className="sr-only"
                />
                {o.label}
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink/45">HMO services are available. We&rsquo;ll confirm your cover before the visit.</p>
        </Group>

        {paymentMethod === "hmo" && (
          <div className="grid gap-9 sm:grid-cols-2">
            <Field label="HMO provider" name="hmoProvider" error={e.hmoProvider}>
              <input id="hmoProvider" name="hmoProvider" required defaultValue={v.hmoProvider} className="field" placeholder="Name of your HMO" {...err("hmoProvider")} />
            </Field>
            <Field label="Enrollee / membership ID" name="hmoId" optional>
              <input id="hmoId" name="hmoId" defaultValue={v.hmoId} className="field" />
            </Field>
          </div>
        )}
      </FormSection>

      {/* C. Appointment */}
      <FormSection letter="C" title="Appointment details" intro="We'll do our best to accommodate your preferred time.">
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Preferred date" name="preferredDate" error={e.preferredDate}>
            <input id="preferredDate" name="preferredDate" type="date" required min={minDate} defaultValue={v.preferredDate} className="field" {...err("preferredDate")} />
          </Field>
          <Field label="Preferred time" name="preferredTime" error={e.preferredTime}>
            <select id="preferredTime" name="preferredTime" required defaultValue={v.preferredTime ?? ""} className="field" {...err("preferredTime")}>
              <option value="" disabled>
                Select a time window…
              </option>
              {timeWindows.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Alternative date" name="alternativeDate" optional error={e.alternativeDate}>
          <input id="alternativeDate" name="alternativeDate" type="date" min={minDate} defaultValue={v.alternativeDate} className="field sm:max-w-[calc(50%-1.125rem)]" {...err("alternativeDate")} />
        </Field>
        <Group label="Is this your first SwissVision appointment?" name="firstVisit" error={e.firstVisit}>
          <Pills name="firstVisit" defaultValue={v.firstVisit} options={yesNo} />
        </Group>
      </FormSection>

      {/* D. Location */}
      <FormSection letter="D" title="Location details" intro="Where should our clinician meet you?">
        <Group label="City" name="city" error={e.city}>
          <Pills name="city" defaultValue={v.city} options={site.cities.map((c) => ({ value: c, label: c }))} />
        </Group>
        <Field label="Full home or office address" name="address" error={e.address}>
          <textarea id="address" name="address" rows={2} required autoComplete="street-address" defaultValue={v.address} className="field resize-none" {...err("address")} />
        </Field>
        <Field label="Estate / landmark" name="landmark" error={e.landmark}>
          <input id="landmark" name="landmark" required defaultValue={v.landmark} className="field" {...err("landmark")} />
        </Field>
        <Field label="Gate or security access notes" name="accessNotes" optional hint="E.g. gate code, who to ask for at reception, parking.">
          <input id="accessNotes" name="accessNotes" defaultValue={v.accessNotes} className="field" />
        </Field>
      </FormSection>

      {/* E. Additional information */}
      <FormSection letter="E" title="Additional information" intro="This helps your clinician prepare for the visit.">
        <Field label="Is there a specific eye concern you would like us to know about?" name="eyeConcern" optional>
          <textarea id="eyeConcern" name="eyeConcern" rows={3} defaultValue={v.eyeConcern} className="field resize-none" placeholder="E.g. blurred vision when reading, dry or itchy eyes, headaches…" />
        </Field>
        <Group label="Do you currently wear glasses or contact lenses?" name="wearsCorrection" error={e.wearsCorrection}>
          <Pills name="wearsCorrection" defaultValue={v.wearsCorrection} options={yesNo} />
        </Group>
        <Field label="Any special assistance required during the visit?" name="specialAssistance" optional>
          <textarea id="specialAssistance" name="specialAssistance" rows={2} defaultValue={v.specialAssistance} className="field resize-none" placeholder="E.g. mobility needs, a young child, an elderly relative…" />
        </Field>
        <Field label="How did you hear about us?" name="referral" optional>
          <select id="referral" name="referral" defaultValue={v.referral ?? ""} className="field">
            <option value="">Select…</option>
            {referralSources.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </Field>
      </FormSection>

      {/* F. Confirmation */}
      <FormSection letter="F" title="Booking confirmation">
        <PaymentNotice howToPay={payment.howToPay} howNotToPay={payment.howNotToPay} />
        <Consent name="ackRequest" defaultChecked={v.ackRequest === "on"} error={e.ackRequest}>
          I understand that my booking is a request and will be confirmed by SwissVision.
        </Consent>
        <Consent name="consentContact" defaultChecked={v.consentContact === "on"} error={e.consentContact}>
          I consent to SwissVision contacting me regarding my appointment.
        </Consent>
        <Consent name="ackPayment" defaultChecked={v.ackPayment === "on"} error={e.ackPayment}>
          I understand that payment is made only to SwissVision through the official details sent by the team, and
          not to the visiting clinician.
        </Consent>
        <p className="text-xs leading-relaxed text-ink/45">
          Your information is used only to arrange and provide your care. See our{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            privacy notice
          </Link>
          .
        </p>
        <div>
          <SubmitButton pending={pending}>Request a home/office eye care appointment</SubmitButton>
        </div>
      </FormSection>
    </form>
  );
}

const yesNo = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

function Success({ reference }: { reference?: string }) {
  return (
    <div id="form-done" className="rise scroll-mt-28 border border-ink/10 bg-white/60 p-10 sm:p-16">
      <p className="eyebrow text-brand-deep">Request received</p>
      <h2 className="display mt-6 text-5xl">Thank you.</h2>
      <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/70">
        Your appointment request is with our team. We will contact you shortly by your preferred method to
        confirm the date and time. A copy of your request has been sent to your email.
      </p>
      <p className="mt-6 max-w-lg border-l-2 border-brand pl-4 text-sm leading-relaxed text-ink/70">
        <strong className="font-semibold text-ink">About payment:</strong> our team will send official payment
        details when confirming your appointment. {payment.short}
      </p>
      {reference && (
        <p className="mt-10 text-sm text-ink/55">
          Your reference <span className="ml-2 font-display text-2xl tracking-wider text-ink">{reference}</span>
        </p>
      )}
      <div className="mt-12 flex flex-col gap-4 sm:flex-row">
        <Link href="/" className="btn-primary">
          Return home
        </Link>
        {site.whatsapp && (
          <a
            href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hello SwissVision, I just requested a home visit (ref ${reference}).`)}`}
            target="_blank"
            rel="noopener"
            className="btn-ghost"
          >
            Message us on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
