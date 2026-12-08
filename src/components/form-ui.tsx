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
    <div data-field={name}>
      <label className="flex cursor-pointer items-start gap-4">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          aria-invalid={!!error}
          className="mt-1 h-5 w-5 shrink-0 cursor-pointer appearance-none border border-ink/40 bg-white transition-colors checked:border-ink checked:bg-ink checked:bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22><path d=%22M5 10.5l3 3 7-7%22 fill=%22none%22 stroke=%22%23f7f3ec%22 stroke-width=%221.6%22/></svg>')] checked:bg-center"
        />
        <span className="leading-relaxed text-ink/80">{children}</span>
      </label>
      <FieldError name={name} error={error} />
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
