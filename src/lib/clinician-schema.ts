import { z } from "zod";
import { site } from "./site";

export const professions = [
  "Ophthalmologist",
  "Optometrist",
  "Ophthalmic nurse",
  "Dispensing optician",
  "Other eye care professional",
] as const;

export const regulators = [
  { value: "MDCN", label: "MDCN (Medical and Dental Council of Nigeria)" },
  { value: "ODORBN", label: "ODORBN (Optometrists and Dispensing Opticians Registration Board)" },
  { value: "NMCN", label: "NMCN (Nursing and Midwifery Council of Nigeria)" },
  { value: "Other", label: "Other" },
] as const;

export const availabilityOptions = [
  "Weekday mornings",
  "Weekday afternoons",
  "Weekday evenings",
  "Saturdays",
  "Sundays",
] as const;

export const equipmentOptions = [
  "Portable / handheld slit lamp",
  "Direct ophthalmoscope",
  "Indirect ophthalmoscope",
  "Retinoscope",
  "Auto-refractor",
  "Trial lens set & frame",
  "Tonometer",
  "Visual acuity charts",
] as const;

export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

const req = (msg: string) => z.string().trim().min(1, msg);

export const clinicianSchema = z.object({
  fullName: req("Please enter your full name").max(120),
  email: z.email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter a valid phone number")),
  profession: z.enum(professions, { error: "Please choose your profession" }),
  regulator: z.enum(regulators.map((r) => r.value) as [string, ...string[]], { error: "Please choose your registration body" }),
  registrationNumber: req("Please enter your registration / folio number").max(60),
  yearsExperience: z.coerce
    .number({ error: "Enter a number of years" })
    .int("Enter whole years")
    .min(0, "Enter a number of years")
    .max(60, "Enter a number of years"),
  currentPractice: z.string().trim().max(200).optional(),
  cities: z.array(z.enum(site.cities)).min(1, "Choose at least one city"),
  areas: z.string().trim().max(400).optional(),
  availability: z.array(z.enum(availabilityOptions)).min(1, "Choose at least one availability slot"),
  equipment: z.array(z.enum(equipmentOptions)).default([]),
  ownTransport: z.enum(["yes", "no"], { error: "Please choose yes or no" }),
  linkedin: z.union([z.url("Enter a full link starting with https://"), z.literal("")]).optional(),
  about: z.string().trim().max(1500).optional(),
  confirmAccurate: z.literal("on", { error: "Please confirm your information is accurate" }),
  consentVerify: z.literal("on", { error: "We need your consent to verify your credentials" }),
  ackNoPayment: z.literal("on", { error: "Please confirm you will not collect payment from patients" }),
});

export type ClinicianApplication = z.infer<typeof clinicianSchema>;

export function validateFile(file: FormDataEntryValue | null, label: string): string | null {
  if (!(file instanceof File) || file.size === 0) return `Please attach your ${label}`;
  if (file.size > MAX_FILE_BYTES) return `${label[0].toUpperCase() + label.slice(1)} must be 2 MB or smaller`;
  if (!ALLOWED_FILE_TYPES.includes(file.type)) return "Upload a PDF, Word document, JPG or PNG";
  return null;
}
