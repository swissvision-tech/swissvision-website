"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { useClientValue } from "@/lib/use-client-value";
import { prepareUploads, submitApplication } from "./actions";
import type { FormState } from "@/lib/booking-schema";
import {
  MAX_FILE_BYTES,
  acceptFor,
  dayOptions,
  equipmentOptions,
  feeOptions,
  genders,
  holidayOptions,
  procedureOptions,
  professions,
  extensionOf,
  formatsText,
  tooManyFiles,
  uploadFields,
  type UploadedDocument,
} from "@/lib/clinician-schema";
import { site } from "@/lib/site";
import { Consent, Field, FieldError, FormSection, Group, Pills, SpamTraps, SubmitButton } from "@/components/form-ui";

const initial: FormState = { status: "idle" };

const yesNo = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const uploadHints: Record<string, string> = {
  licence: "Required if you have a current practising licence.",
  cv: "PDF or Word preferred.",
  idProof: "National ID card, international passport, driver's licence or voter's card.",
  references: "At least two references. One document with both is fine, or attach up to four files.",
  equipmentPhotos: "Required if you own equipment. Up to six photos.",
};

export function ClinicianForm() {
  const [state, action, pending] = useActionState(submitApplication, initial);
  const [progress, setProgress] = useState<string | null>(null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  // Files already stored on Cloudinary, so fixing a typo and resubmitting doesn't upload them again.
  const uploaded = useRef(new Map<File, UploadedDocument>());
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
  const today = useClientValue(
    "join:today",
    () => new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(new Date()),
    "",
  );
  const formRef = useRef<HTMLFormElement>(null);
  const v = state.values ?? {};
  const e: Record<string, string> = { ...(state.errors ?? {}), ...clientErrors };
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

  // Submitted by hand (not through the form's action): documents are uploaded straight from the
  // browser to Cloudinary first, then the application is sent with links to them. The form is
  // never cleared, so if something needs fixing the attached files are still there.
  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form);
    const problems: Record<string, string> = {};

    // Check the chosen files before uploading anything.
    const picked: { field: string; file: File }[] = [];
    for (const f of uploadFields) {
      const files = data.getAll(f.name).filter((x): x is File => x instanceof File && x.size > 0);
      data.delete(f.name);
      if (files.length > f.maxFiles) problems[f.name] = tooManyFiles(f.maxFiles);
      else if (files.some((x) => !(f.formats as readonly string[]).includes(extensionOf(x.name) ?? "")))
        problems[f.name] = `Upload ${f.formats.length === 2 ? "JPG or PNG photos" : `a ${formatsText(f.formats)} file`}`;
      else files.forEach((file) => picked.push({ field: f.name, file }));
    }

    const finish = (errs: Record<string, string>) => {
      setClientErrors(errs);
      setProgress(null);
      const first = Object.keys(errs)[0];
      form.querySelector(`[data-field="${first}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    if (Object.keys(problems).length) return finish(problems);
    setClientErrors({});

    try {
      const todo = picked.filter((p) => uploaded.current.get(p.file)?.field !== p.field);
      if (todo.length) {
        setProgress("Preparing your documents…");
        const ready = await Promise.all(todo.map((p) => shrinkPhoto(p.file)));
        const tooBig = todo.find((p, i) => ready[i].size > MAX_FILE_BYTES);
        if (tooBig) return finish({ [tooBig.field]: `${tooBig.file.name} is larger than 10 MB. Please upload a smaller file.` });

        const prep = await prepareUploads(invite, todo.map((p) => ({ field: p.field, name: p.file.name })));
        if ("error" in prep) return finish({ uploads: prep.error });

        for (let i = 0; i < todo.length; i++) {
          setProgress(`Uploading documents (${i + 1} of ${todo.length})…`);
          const body = new FormData();
          for (const [k, val] of Object.entries(prep.tickets[i].fields)) body.append(k, String(val));
          body.append("file", ready[i]);
          const res = await fetch(prep.tickets[i].url, { method: "POST", body });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || !json.public_id) {
            console.error("Cloudinary upload failed", json);
            return finish({ [todo[i].field]: `We couldn't upload ${todo[i].file.name}. ${json.error?.message ?? "Please try again."}` });
          }
          uploaded.current.set(todo[i].file, {
            field: todo[i].field as UploadedDocument["field"],
            publicId: json.public_id,
            version: json.version,
            signature: json.signature,
            resourceType: json.resource_type,
            format: json.format ?? extensionOf(todo[i].file.name) ?? "",
            bytes: json.bytes,
            name: todo[i].file.name,
          });
        }
      }
    } catch (err) {
      console.error(err);
      return finish({ uploads: "We couldn't upload your documents. Please check your connection and try again." });
    }

    setProgress(null);
    data.set("documents", JSON.stringify(picked.map((p) => uploaded.current.get(p.file))));
    startTransition(() => action(data));
  }

  if (state.status === "success") {
    return (
      <div id="form-done" className="rise scroll-mt-28 border border-ink/10 bg-white/60 p-10 sm:p-16">
        <p className="eyebrow text-brand-deep">Application received</p>
        <h2 className="display mt-6 text-5xl">Thank you.</h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/70">
          Our team will review your credentials and be in touch about the next steps. A confirmation has been sent to
          your email.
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
  const text = (name: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={name} name={name} required defaultValue={v[name]} className="field" {...err(name)} {...props} />
  );
  const area = (name: string, placeholder?: string) => (
    <textarea id={name} name={name} rows={4} required maxLength={2000} defaultValue={v[name]} placeholder={placeholder} className="field resize-none" {...err(name)} />
  );
  const choose = (label: string, name: string, options: readonly { value: string; label: string }[] = yesNo) => (
    <Group label={label} name={name} error={e[name]}>
      <Pills name={name} defaultValue={v[name]} options={options} />
    </Group>
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} className="relative grid gap-16">
      <SpamTraps startedAt={startedAt} />
      <input type="hidden" name="invite" value={invite} />

      {state.status === "error" && state.message && (
        <div role="alert" className="border-l-2 border-red-800 bg-red-50/60 px-6 py-4 text-sm text-red-900">
          {state.message}
        </div>
      )}

      <FormSection letter="01" title="Personal information">
        <Field label="Full name" name="fullName" error={e.fullName}>
          {text("fullName", { autoComplete: "name" })}
        </Field>
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Phone number" name="phone" error={e.phone}>
            {text("phone", { type: "tel", autoComplete: "tel" })}
          </Field>
          <Field label="WhatsApp number" name="whatsapp" error={e.whatsapp}>
            {text("whatsapp", { type: "tel" })}
          </Field>
        </div>
        <Field label="Email address" name="email" error={e.email}>
          {text("email", { type: "email", autoComplete: "email" })}
        </Field>
        <Field label="Residential address" name="address" error={e.address}>
          {text("address", { autoComplete: "street-address" })}
        </Field>
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="City / State" name="cityState" error={e.cityState}>
            {text("cityState", { placeholder: "E.g. Lekki, Lagos" })}
          </Field>
          {choose("Gender", "gender", genders.map((g) => ({ value: g, label: g })))}
        </div>
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Emergency contact name" name="emergencyName" error={e.emergencyName}>
            {text("emergencyName")}
          </Field>
          <Field label="Emergency contact phone number" name="emergencyPhone" error={e.emergencyPhone}>
            {text("emergencyPhone", { type: "tel" })}
          </Field>
        </div>
      </FormSection>

      <FormSection letter="02" title="Professional qualifications" intro="We verify every registration with the relevant board before onboarding.">
        {choose("What is your professional designation?", "profession", professions.map((p) => ({ value: p, label: p })))}
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Name of institution of training" name="institution" error={e.institution}>
            {text("institution")}
          </Field>
          <Field label="Year of graduation" name="graduationYear" error={e.graduationYear}>
            {text("graduationYear", { inputMode: "numeric", pattern: "[0-9]{4}", placeholder: "E.g. 2015", className: "field max-w-[10rem]" })}
          </Field>
        </div>
        {choose("Do you have a current practising licence?", "hasLicence")}
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Registration number" name="registrationNumber" error={e.registrationNumber}>
            {text("registrationNumber")}
          </Field>
          <Field label="Years of clinical experience" name="yearsExperience" error={e.yearsExperience}>
            {text("yearsExperience", { type: "number", min: 0, max: 60, className: "field max-w-[10rem]" })}
          </Field>
        </div>
        {choose("Have you previously worked in a private eye clinic, hospital or community eye care setting?", "priorSetting")}
        <Field label="Name your current or most recent workplace" name="workplace" error={e.workplace}>
          {text("workplace")}
        </Field>
      </FormSection>

      <FormSection letter="03" title="Clinical competence">
        <Group label="Which of these procedures can you competently perform on your own?" name="procedures" error={e.procedures}>
          <Checks name="procedures" options={procedureOptions} selected={list("procedures")} />
        </Group>
        {choose("Are you competent in identifying ocular conditions requiring urgent referral?", "urgentReferral")}
        <Field
          label="How do you handle a patient who presents with sudden vision loss or suspected acute glaucoma during a home visit?"
          name="acuteCase"
          error={e.acuteCase}
        >
          {area("acuteCase")}
        </Field>
        {choose("Are you willing to adhere to SwissVision clinical protocols, patient privacy requirements and referral procedures?", "followProtocols")}
      </FormSection>

      <FormSection letter="04" title="Equipment" intro="Tick the equipment you currently own or have reliable access to.">
        <Group label="Equipment" name="equipment" optional>
          <Checks name="equipment" options={equipmentOptions} selected={list("equipment")} />
        </Group>
        <Field label="Other diagnostic equipment" name="equipmentOther" optional>
          <input id="equipmentOther" name="equipmentOther" maxLength={300} defaultValue={v.equipmentOther} className="field" placeholder="Please specify" />
        </Field>
      </FormSection>

      <FormSection letter="05" title="Availability & service coverage">
        <Group label="Cities you can cover" name="cities" error={e.cities}>
          <Checks name="cities" options={site.cities} selected={list("cities")} />
        </Group>
        <Field label="Which areas can you cover for home visits?" name="areas" error={e.areas} hint="E.g. Lekki, Ikoyi, VI, Ajah; or Maitama, Asokoro, Wuse 2.">
          {text("areas")}
        </Field>
        {choose("Are you available for out-of-state visits?", "outOfState")}
        <Group label="Which days are you available?" name="days" error={e.days}>
          <Checks name="days" options={dayOptions} selected={list("days")} />
        </Group>
        {choose("Are you available for public holiday appointments?", "publicHolidays", holidayOptions)}
      </FormSection>

      <FormSection letter="06" title="Professional conduct & client experience">
        <Field label="How would you handle an unhappy or dissatisfied client?" name="unhappyClient" error={e.unhappyClient}>
          {area("unhappyClient")}
        </Field>
        {choose("Are you comfortable communicating professionally with high-net-worth and corporate clients?", "premiumClients")}
        {choose("Are you willing to wear SwissVision-approved professional attire?", "attire")}
        {choose("Are you willing to follow SwissVision's patient communication, punctuality and service etiquette standards?", "etiquette")}
      </FormSection>

      <FormSection letter="07" title="Commercial terms">
        {choose("Are you comfortable with a full-time or an agreed fee-per-day arrangement?", "feeArrangement", feeOptions)}
      </FormSection>

      <FormSection letter="08" title="Documents" intro="PDF, Word, JPG or PNG, up to 10 MB each. Your documents are stored securely and seen only by the SwissVision team.">
        <div data-field="uploads">
          <FieldError name="uploads" error={e.uploads} />
        </div>
        {uploadFields.map((f) => (
          <Field key={f.name} label={f.label} name={f.name} error={e[f.name]} hint={uploadHints[f.name]}>
            <input
              id={f.name}
              name={f.name}
              type="file"
              accept={acceptFor(f.formats)}
              multiple={f.maxFiles > 1}
              required={f.name === "cv" || f.name === "idProof" || f.name === "references"}
              className="file-input"
              {...err(f.name)}
            />
          </Field>
        ))}
      </FormSection>

      <FormSection letter="09" title="Declaration">
        <Consent name="confirmAccurate" defaultChecked={v.confirmAccurate === "on"} error={e.confirmAccurate}>
          I confirm that the information provided is accurate and complete. I understand that submission of this form
          does not automatically qualify me for engagement with SwissVision.
        </Consent>
        <Consent name="consentVerify" defaultChecked={v.consentVerify === "on"} error={e.consentVerify}>
          I consent to professional credential verification and agree to comply with SwissVision&rsquo;s clinical
          standards, patient privacy policies and operational procedures if onboarded.
        </Consent>
        <Consent name="ackNoPayment" defaultChecked={v.ackNoPayment === "on"} error={e.ackNoPayment}>
          I understand that all patient payments are made only to SwissVision designated accounts. I will not request or accept cash,
          transfers or any other payment from patients or their families.
        </Consent>
        <div className="grid gap-9 sm:grid-cols-2">
          <Field label="Signature (type your full name)" name="signature" error={e.signature}>
            {text("signature", { autoComplete: "name", className: "field font-display text-2xl italic" })}
          </Field>
          <div>
            <p className="field-label">Date</p>
            <p className="border-b border-ink/20 py-3 text-[16px]">{today || " "}</p>
          </div>
        </div>
        <div>
          <SubmitButton pending={pending || !!progress}>Submit application</SubmitButton>
          {progress && (
            <p className="mt-4 text-sm text-ink/60" role="status">
              {progress}
            </p>
          )}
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

/** Phone photos are often 3–6 MB. Resize large JPG/PNG images to at most 2000 px before upload. */
async function shrinkPhoto(file: File): Promise<File> {
  if (!/^image\/(jpeg|png)$/.test(file.type) || file.size <= 500 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff"; // PNG transparency becomes white, not black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}
