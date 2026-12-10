import { z } from "zod";
import { site } from "./site";

// ── Options ───────────────────────────────────────────────────────

export const genders = ["Female", "Male"] as const;

export const professions = ["Optometrist", "Ophthalmologist"] as const;

/** The board each designation registers with (shown in the application email). */
export const registrationBody: Record<(typeof professions)[number], string> = {
  Optometrist: "ODORBN",
  Ophthalmologist: "MDCN",
};

export const procedureOptions = [
  "Visual acuity assessment",
  "Objective refraction",
  "Subjective refraction",
  "Binocular vision assessment",
  "Anterior segment examination",
  "Tonometry",
  "Fundus examination",
  "Contact lens assessment",
  "Presbyopia assessment",
  "Low vision assessment",
  "Paediatric vision assessment",
  "Clinical documentation and patient counselling",
] as const;

export const equipmentOptions = [
  "VA chart",
  "Retinoscope",
  "Direct ophthalmoscope",
  "Trial box",
  "Portable tonometer",
  "Near vision chart",
  "Occluder and pinhole occluder",
  "Adjustable trial frame",
  "Portable slit lamp",
  "PD ruler",
  "Handheld diagnostic torch",
  "Lensmeter / focimeter",
] as const;

export const dayOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export const holidayOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "arrangement", label: "By arrangement" },
] as const;

export const feeOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "open", label: "Open to discussion" },
] as const;

// ── Uploads (stored on Cloudinary, see src/lib/cloudinary.ts) ──────

/** Cloudinary folder for practitioner documents. */
export const UPLOAD_ROOT = "swissvision/practitioner-applications";

/** Cloudinary's free plan accepts files up to 10 MB. Large photos are resized in the browser first. */
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

const DOCS = ["pdf", "jpg", "png", "doc", "docx"] as const;
const SCANS = ["pdf", "jpg", "png"] as const;
const PHOTOS = ["jpg", "png"] as const;

export const uploadFields = [
  { name: "licence", label: "Current practising licence", formats: SCANS, maxFiles: 1 },
  { name: "cv", label: "Professional CV", formats: DOCS, maxFiles: 1 },
  { name: "idProof", label: "Proof of identity", formats: SCANS, maxFiles: 1 },
  { name: "references", label: "Professional references", formats: DOCS, maxFiles: 4 },
  { name: "equipmentPhotos", label: "Equipment photographs", formats: PHOTOS, maxFiles: 6 },
] as const;

export type UploadName = (typeof uploadFields)[number]["name"];

/** "Attach only one file here" / "Attach up to 4 files here". */
export const tooManyFiles = (max: number) => (max === 1 ? "Attach only one file here" : `Attach up to ${max} files here`);

/** The file extension we use for a file name, or null if it isn't one we accept. */
export function extensionOf(fileName: string): string | null {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "jpeg") return "jpg";
  return ["pdf", "jpg", "png", "doc", "docx"].includes(ext) ? ext : null;
}

export const acceptFor = (formats: readonly string[]) =>
  formats.map((f) => (f === "jpg" ? ".jpg,.jpeg" : `.${f}`)).join(",");

export function formatsText(formats: readonly string[]) {
  const names = [...new Set(formats.map((f) => ({ pdf: "PDF", jpg: "JPG", png: "PNG", doc: "Word", docx: "Word" })[f]!))];
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names.at(-1)}` : names[0];
}

/** What the browser sends back for each file once Cloudinary has stored it. */
export const uploadedDocument = z.object({
  field: z.enum(uploadFields.map((f) => f.name) as [UploadName, ...UploadName[]]),
  publicId: z.string().max(300),
  version: z.number().int().positive(),
  signature: z.string().max(100),
  resourceType: z.enum(["image", "raw"]),
  format: z.string().max(10).toLowerCase(),
  bytes: z.number().int().nonnegative(),
  name: z.string().max(200),
});
export type UploadedDocument = z.infer<typeof uploadedDocument>;

// ── Schema ────────────────────────────────────────────────────────

const req = (msg: string, max = 200) => z.string({ error: msg }).trim().min(1, msg).max(max);
const longText = (msg: string) => z.string({ error: msg }).trim().min(1, msg).max(2000);
const yesNo = z.enum(["yes", "no"], { error: "Please choose yes or no" });
const phone = (msg: string) =>
  z
    .string({ error: msg })
    .trim()
    .transform((v) => v.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{10,15}$/, msg));
const wholeNumber = (msg: string, min: number, max: number) =>
  z
    .string({ error: msg })
    .trim()
    .regex(/^\d+$/, msg)
    .transform(Number)
    .pipe(z.number().min(min, msg).max(max, msg));

export const clinicianSchema = z.object({
  // 1. Personal information
  fullName: req("Please enter your full name", 120),
  phone: phone("Enter a valid phone number"),
  whatsapp: phone("Enter a valid WhatsApp number"),
  email: z.email("Enter a valid email address"),
  address: req("Please enter your residential address", 400),
  cityState: req("Please enter your city and state", 120),
  gender: z.enum(genders, { error: "Please choose one" }),
  emergencyName: req("Please enter an emergency contact", 120),
  emergencyPhone: phone("Enter a valid phone number for your emergency contact"),

  // 2. Professional qualifications
  profession: z.enum(professions, { error: "Please choose your designation" }),
  institution: req("Please enter where you trained"),
  graduationYear: wholeNumber("Enter the year you graduated, e.g. 2015", 1950, new Date().getFullYear()),
  hasLicence: yesNo,
  registrationNumber: req("Please enter your registration number", 60),
  yearsExperience: wholeNumber("Enter a number of years", 0, 60),
  priorSetting: yesNo,
  workplace: req("Please name your current or most recent workplace"),

  // 3. Clinical competence
  procedures: z.array(z.enum(procedureOptions)).min(1, "Choose at least one procedure"),
  urgentReferral: yesNo,
  acuteCase: longText("Please describe how you would handle this"),
  followProtocols: yesNo,

  // 4. Equipment
  equipment: z.array(z.enum(equipmentOptions)).default([]),
  equipmentOther: z.string().trim().max(300).optional(),

  // 5. Availability & coverage
  cities: z.array(z.enum(site.cities)).min(1, "Choose at least one city"),
  areas: req("Please tell us which areas you can cover", 400),
  outOfState: yesNo,
  days: z.array(z.enum(dayOptions)).min(1, "Choose at least one day"),
  publicHolidays: z.enum(["yes", "no", "arrangement"], { error: "Please choose one" }),

  // 6. Professional conduct
  unhappyClient: longText("Please describe how you would handle this"),
  premiumClients: yesNo,
  attire: yesNo,
  etiquette: yesNo,

  // 7. Commercial terms
  feeArrangement: z.enum(["yes", "no", "open"], { error: "Please choose one" }),

  // 9. Declaration
  confirmAccurate: z.literal("on", { error: "Please confirm your information is accurate" }),
  consentVerify: z.literal("on", { error: "Please give your consent to continue" }),
  ackNoPayment: z.literal("on", { error: "Please confirm you will not collect payment from patients" }),
  signature: req("Please type your full name as your signature", 120),
});

export type ClinicianApplication = z.infer<typeof clinicianSchema>;

/** Fields that hold several values (checkbox groups). */
export const multiFields = ["procedures", "equipment", "cities", "days"] as const;

/** Every field in the order it appears on the form (uploads sit just before the declaration), for ordering errors. */
export const fieldOrder: string[] = (() => {
  const keys = Object.keys(clinicianSchema.shape);
  const declaration = keys.indexOf("confirmAccurate");
  return [...keys.slice(0, declaration), "uploads", ...uploadFields.map((f) => f.name), ...keys.slice(declaration)];
})();

/**
 * Check the uploaded documents listed by the browser (the files themselves are on Cloudinary).
 * `verify` confirms Cloudinary really stored each one. The licence is required only if the
 * applicant has one; equipment photos only if they own equipment.
 */
export function checkDocuments(
  json: unknown,
  a: { hasLicence?: unknown; equipment?: unknown; equipmentOther?: unknown },
  verify: (d: UploadedDocument) => boolean,
) {
  const errors: Record<string, string> = {};
  let docs: UploadedDocument[] = [];
  try {
    docs = z.array(uploadedDocument).max(20).parse(JSON.parse(String(json ?? "[]")));
  } catch {
    return { errors: { uploads: "We couldn't read your documents. Please attach them again." }, docs: [] };
  }

  const ownsEquipment = (Array.isArray(a.equipment) && a.equipment.length > 0) || !!String(a.equipmentOther ?? "").trim();
  const required: Record<UploadName, boolean> = {
    licence: a.hasLicence === "yes",
    cv: true,
    idProof: true,
    references: true,
    equipmentPhotos: ownsEquipment,
  };

  for (const f of uploadFields) {
    const mine = docs.filter((d) => d.field === f.name);
    const pattern = new RegExp(`^${UPLOAD_ROOT}/[A-Za-z0-9_-]{12}/${f.name}-\\d+(\\.(doc|docx))?$`);
    if (mine.length === 0) {
      if (required[f.name]) errors[f.name] = `Please attach your ${f.label[0].toLowerCase()}${f.label.slice(1)}`;
    } else if (mine.length > f.maxFiles) errors[f.name] = tooManyFiles(f.maxFiles);
    else if (mine.some((d) => !pattern.test(d.publicId) || !verify(d)))
      errors[f.name] = "This upload couldn't be confirmed. Please attach the file again.";
  }
  return { errors, docs };
}
