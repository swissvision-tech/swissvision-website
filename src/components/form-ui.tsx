import type { ReactNode } from "react";

export function FormSection({
  letter,
  title,
  intro,
  children,
}: {
  letter: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="grid gap-8 border-t border-ink/15 pt-12 md:grid-cols-12">
      <legend className="sr-only">{title}</legend>
      <div className="md:col-span-4" aria-hidden>
        <span className="font-display text-5xl font-light text-brand">{letter}</span>
        <p className="mt-3 font-display text-2xl">{title}</p>
        {intro && <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/55">{intro}</p>}
      </div>
      <div className="grid gap-9 md:col-span-8">{children}</div>
    </fieldset>
  );
}

export function Field({
  label,
  name,
  error,
  hint,
  optional,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div data-field={name}>
      <label htmlFor={name} className="field-label">
        {label}
        {optional && <span className="ml-2 normal-case tracking-normal text-ink/35">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-2 text-xs text-ink/45">{hint}</p>}
      <FieldError name={name} error={error} />
    </div>
  );
}

/** For radio/checkbox groups where the label isn't tied to a single input. */
export function Group({
  label,
  name,
  error,
  optional,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={`${name}-label`} data-field={name}>
      <p id={`${name}-label`} className="field-label">
        {label}
        {optional && <span className="ml-2 normal-case tracking-normal text-ink/35">(optional)</span>}
      </p>
      {children}
      <FieldError name={name} error={error} />
    </div>
  );
}

export function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${name}-error`} className="mt-2 text-sm text-red-800" role="alert">
      {error}
    </p>
  );
}

export function Pills({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: readonly { value: string; label: string }[];
  defaultValue?: string;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((o) => (
        <label key={o.value} className="pill">
          <input type="radio" name={name} value={o.value} defaultChecked={defaultValue === o.value} className="sr-only" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

export function Consent({
  name,
  defaultChecked,
  error,
  children,
}: {
  name: string;
  defaultChecked?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div data-field={name} className="group/consent">
      <label className="group flex cursor-pointer items-start gap-4">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className="peer sr-only"
        />
        {/* Visible box: reacts to the real (visually hidden) checkbox above */}
        <span
          aria-hidden
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border bg-white text-transparent transition-colors duration-200 group-hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${
            error ? "border-red-700" : "border-ink/40"
          }`}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
            <path d="M4.5 10.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          </svg>
        </span>
        <span className="leading-relaxed text-ink/80">{children}</span>
      </label>
      {/* Hide the message as soon as the box is ticked */}
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-2 text-sm text-red-800 group-has-[:checked]/consent:hidden">
          {error}
        </p>
      )}
    </div>
  );
}

/** Payment guidance: who to pay and who not to pay. No account numbers, by design. */
export function PaymentNotice({ howToPay, howNotToPay }: { howToPay: string; howNotToPay: string }) {
  return (
    <div className="grid gap-px bg-ink/10 sm:grid-cols-2">
      <div className="bg-white/70 p-6">
        <p className="eyebrow text-brand-deep">How to pay</p>
        <p className="mt-3 text-sm leading-relaxed text-ink/75">{howToPay}</p>
      </div>
      <div className="bg-white/70 p-6">
        <p className="eyebrow text-red-800">Please don&rsquo;t</p>
        <p className="mt-3 text-sm leading-relaxed text-ink/75">{howNotToPay}</p>
      </div>
    </div>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full py-6 text-[12px] disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:px-12">
      {pending ? "Sending…" : children}
    </button>
  );
}

/** Hidden spam traps: a decoy field and a timestamp. */
export function SpamTraps({ startedAt }: { startedAt: number | null }) {
  return (
    <>
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="startedAt" value={startedAt ?? ""} />
    </>
  );
}
