"use client";

import { useActionState, useEffect, useRef } from "react";
import { useClientValue } from "@/lib/use-client-value";
import { submitApplication } from "./actions";
import type { FormState } from "@/lib/booking-schema";
import { availabilityOptions, equipmentOptions, professions, regulators } from "@/lib/clinician-schema";
import { site } from "@/lib/site";
import { Consent, Field, FormSection, Group, Pills, SpamTraps, SubmitButton } from "@/components/form-ui";

const initial: FormState = { status: "idle" };

export function ClinicianForm() {
  const [state, action, pending] = useActionState(submitApplication, initial);
  // The page is served at /join/<invite-code>; the code proves the link was issued by SwissVision.
  const invite = useClientValue(
    "join:invite",
    () => {
      const m = window.location.pathname.match(/^\/join\/([^/]+)/);
      return m ? decodeURIComponent(m[1]) : "";
    },
    "",
  );
  const startedAt = useClientValue("join:startedAt", () => Date.now(), null);
  const formRef = useRef<HTMLFormElement>(null);
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const list = (k: string) => (v[k] ? v[k].split("|") : []);

  useEffect(() => {
    if (state.status === "success") {
      document.getElementById("form-done")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (state.status !== "error") return;
    const first = state.errors && Object.keys(state.errors)[0];
    const el = first ? formRef.current?.querySelector(`[data-field="${first}"]`) : null;
    (el ?? formRef.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state]);

  if (state.status === "success") {
    return (
      <div id="form-done" className="rise scroll-mt-28 border border-ink/10 bg-white/60 p-10 sm:p-16">
        <p className="eyebrow text-brand-deep">Application received</p>
        <h2 className="display mt-6 text-5xl">Thank you.</h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/70">
          Our clinical team will review your credentials and be in touch about the next steps. A confirmation
          has been sent to your email.
        </p>
        <p className="mt-10 text-sm text-ink/55">
          Reference <span className="ml-2 font-display text-2xl tracking-wider text-ink">{state.reference}</span>
        </p>
      </div>
    );
  }

  const err = (name: string) => ({
    "aria-invalid": !!e[name] || undefined,
    "aria-describedby": e[name] ? `${name}-error` : undefined,
  });

  return (
    <form ref={formRef} action={action} className="relative grid gap-16">
      <SpamTraps startedAt={startedAt} />
      <input type="hidden" name="invite" value={invite} />

      {state.status === "error" && state.message && (
        <div role="alert" className="border-l-2 border-red-800 bg-red-50/60 px-6 py-4 text-sm text-red-900">
          {state.message}
        </div>
      )}

      <FormSection letter="01" title="About you">
        <Field label="Full name (as registered)" name="fullName" error={e.fullName}>
          <input id="fullName" name="fullName" required autoComplete="name" defaultValue={v.fullName} className="field" {...err("fullName")} />
        </Field>
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Email address" name="email" error={e.email}>
            <input id="email" name="email" type="email" required autoComplete="email" defaultValue={v.email} className="field" {...err("email")} />
          </Field>
          <Field label="Phone (WhatsApp-enabled)" name="phone" error={e.phone}>
            <input id="phone" name="phone" type="tel" required autoComplete="tel" defaultValue={v.phone} className="field" {...err("phone")} />
          </Field>
        </div>
        <Field label="LinkedIn profile" name="linkedin" optional error={e.linkedin}>
          <input id="linkedin" name="linkedin" type="url" placeholder="https://linkedin.com/in/…" defaultValue={v.linkedin} className="field" {...err("linkedin")} />
        </Field>
      </FormSection>

      <FormSection letter="02" title="Credentials" intro="We verify every registration with the relevant board before onboarding.">
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Profession" name="profession" error={e.profession}>
            <select id="profession" name="profession" required defaultValue={v.profession ?? ""} className="field" {...err("profession")}>
              <option value="" disabled>
                Select…
              </option>
              {professions.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
          <Field label="Registration body" name="regulator" error={e.regulator}>
            <select id="regulator" name="regulator" required defaultValue={v.regulator ?? ""} className="field" {...err("regulator")}>
              <option value="" disabled>
                Select…
              </option>
              {regulators.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Registration / folio number" name="registrationNumber" error={e.registrationNumber}>
            <input id="registrationNumber" name="registrationNumber" required defaultValue={v.registrationNumber} className="field" {...err("registrationNumber")} />
          </Field>
          <Field label="Years in practice" name="yearsExperience" error={e.yearsExperience}>
            <input id="yearsExperience" name="yearsExperience" type="number" min={0} max={60} required defaultValue={v.yearsExperience} className="field" {...err("yearsExperience")} />
          </Field>
        </div>
        <Field label="Current hospital / practice" name="currentPractice" optional>
          <input id="currentPractice" name="currentPractice" defaultValue={v.currentPractice} className="field" />
        </Field>
      </FormSection>

      <FormSection letter="03" title="Coverage & availability">
        <Group label="Cities you can cover" name="cities" error={e.cities}>
          <Checks name="cities" options={site.cities} selected={list("cities")} />
        </Group>
        <Field label="Areas / neighbourhoods you can reach" name="areas" optional hint="E.g. Lekki, Ikoyi, VI, Ajah; or Maitama, Asokoro, Wuse 2.">
          <input id="areas" name="areas" defaultValue={v.areas} className="field" />
        </Field>
        <Group label="When are you typically available?" name="availability" error={e.availability}>
          <Checks name="availability" options={availabilityOptions} selected={list("availability")} />
        </Group>
        <Group label="Do you have your own transport?" name="ownTransport" error={e.ownTransport}>
          <Pills
            name="ownTransport"
            defaultValue={v.ownTransport}
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
          />
        </Group>
        <Group label="Portable equipment you own" name="equipment" optional>
          <Checks name="equipment" options={equipmentOptions} selected={list("equipment")} />
        </Group>
        <Field label="Anything else we should know?" name="about" optional>
          <textarea id="about" name="about" rows={3} defaultValue={v.about} className="field resize-none" placeholder="Sub-specialties, languages spoken, home-visit experience…" />
        </Field>
      </FormSection>

      <FormSection letter="04" title="Documents" intro="PDF, Word, JPG or PNG. Maximum 2 MB each.">
        <Field label="Curriculum vitae" name="cv" error={e.cv}>
          <input id="cv" name="cv" type="file" required accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="file-input" {...err("cv")} />
        </Field>
        <Field label="Current practising licence" name="licence" error={e.licence}>
          <input id="licence" name="licence" type="file" required accept=".pdf,.jpg,.jpeg,.png" className="file-input" {...err("licence")} />
        </Field>
      </FormSection>

      <FormSection letter="05" title="Declaration">
        <Consent name="confirmAccurate" defaultChecked={v.confirmAccurate === "on"} error={e.confirmAccurate}>
          I confirm that the information I have provided is accurate and complete.
        </Consent>
        <Consent name="consentVerify" defaultChecked={v.consentVerify === "on"} error={e.consentVerify}>
          I consent to SwissVision verifying my credentials with the relevant registration body and contacting
          me about this application.
        </Consent>
        <Consent name="ackNoPayment" defaultChecked={v.ackNoPayment === "on"} error={e.ackNoPayment}>
          I understand that all patient payments are made directly to SwissVision. I will not request or accept
          cash, transfers or any other payment from patients or their families.
        </Consent>
        <div>
          <SubmitButton pending={pending}>Submit application</SubmitButton>
        </div>
      </FormSection>
    </form>
  );
}

function Checks({ name, options, selected }: { name: string; options: readonly string[]; selected: string[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((o) => (
        <label key={o} className="pill">
          <input type="checkbox" name={name} value={o} defaultChecked={selected.includes(o)} className="sr-only" />
          {o}
        </label>
      ))}
    </div>
  );
}
