import { z } from "zod";
import { site, staffRanges, timeWindows } from "./site";

export const serviceOptions = [
  { id: "home-exam", label: "Comprehensive Eye Examination at Home or Office" },
  { id: "family", label: "Family Eye Care Visit" },
  { id: "corporate", label: "Corporate Office Eye Check" },
  { id: "follow-up", label: "Follow-up Consultation" },
  { id: "other", label: "Other" },
] as const;

export const referralSources = [
  "Referred by a friend or family",
  "SwissGlasses store",
  "SwissVision Eye Clinic",
  "Instagram",
  "Google search",
  "My employer",
  "Other",
] as const;

/** Today's date in Lagos as YYYY-MM-DD. */
export function todayInLagos() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

const req = (msg: string) => z.string().trim().min(1, msg);
const yesNo = z.enum(["yes", "no"], { error: "Please choose yes or no" });
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date");
const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ""))
  .pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter a valid phone number, e.g. 0803 000 0000"));

export const bookingSchema = z
  .object({
    // A. Contact
    fullName: req("Please enter your full name").max(120),
    phone,
    email: z.email("Enter a valid email address"),
    contactMethod: z.enum(["call", "whatsapp"], { error: "How should we reach you?" }),

    // B. Service
    service: z.enum(serviceOptions.map((s) => s.id) as [string, ...string[]], {
      error: "Please choose a service",
    }),
    familySize: z.string().trim().optional(),
    companyName: z.string().trim().max(160).optional(),
    staffCount: z.string().trim().optional(),
    otherService: z.string().trim().max(500).optional(),
    paymentMethod: z.enum(["self", "hmo"], { error: "How will you be paying?" }),
    hmoProvider: z.string().trim().max(120).optional(),
    hmoId: z.string().trim().max(60).optional(),

    // C. Appointment
    preferredDate: isoDate,
    preferredTime: z.enum(timeWindows, { error: "Please choose a time window" }),
    alternativeDate: z.union([isoDate, z.literal("")]).optional(),
    firstVisit: yesNo,

    // D. Location
    city: z.enum(site.cities, { error: "Please choose a city" }),
    address: req("Please enter the full address").max(400),
    landmark: req("Please enter the estate or a nearby landmark").max(200),
    accessNotes: z.string().trim().max(400).optional(),

    // E. Additional
    eyeConcern: z.string().trim().max(1500).optional(),
    wearsCorrection: yesNo,
    specialAssistance: z.string().trim().max(1000).optional(),
    referral: z.string().trim().max(80).optional(),

    // F. Confirmation
    ackRequest: z.literal("on", { error: "Please confirm you understand this is a request" }),
    consentContact: z.literal("on", { error: "We need your consent to contact you about the appointment" }),
    ackPayment: z.literal("on", { error: "Please confirm you understand how payment works" }),
  });

/**
 * Rules that depend on several fields. Kept outside the schema so they are
 * reported together with the field errors, not only once those pass.
 */
export function crossFieldErrors(d: Record<string, string | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  const today = todayInLagos();
  const isDate = (v?: string) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

  if (isDate(d.preferredDate) && d.preferredDate! < today) out.preferredDate = "Please choose today or a later date";
  if (isDate(d.alternativeDate)) {
    if (d.alternativeDate! < today) out.alternativeDate = "Please choose today or a later date";
    else if (d.alternativeDate === d.preferredDate) out.alternativeDate = "Choose a different day from your preferred date";
  }

  if (d.service === "family") {
    const n = Number(d.familySize);
    if (!Number.isInteger(n) || n < 2 || n > 20) out.familySize = "How many people will be seen? (2 to 20)";
  }
  if (d.service === "corporate") {
    if (!d.companyName?.trim()) out.companyName = "Please enter the organisation's name";
    if (!staffRanges.includes(d.staffCount as (typeof staffRanges)[number]))
      out.staffCount = "Please choose an approximate staff number";
  }
  if (d.service === "other" && !d.otherService?.trim()) out.otherService = "Please tell us what you need";
  if (d.paymentMethod === "hmo" && !d.hmoProvider?.trim()) out.hmoProvider = "Please tell us your HMO provider";
  return out;
}

export type Booking = z.infer<typeof bookingSchema>;

export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Record<string, string>;
  reference?: string;
  values?: Record<string, string>;
};

/** Flatten zod issues into { field: firstMessage }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

/** Short human-friendly reference, e.g. SVH-7K3Q9P */
export function makeReference(prefix = "SVH") {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `${prefix}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}
