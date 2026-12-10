"use server";

import {
  checkDocuments,
  clinicianSchema,
  extensionOf,
  feeOptions,
  fieldOrder,
  holidayOptions,
  multiFields,
  registrationBody,
  tooManyFiles,
  uploadFields,
  UPLOAD_ROOT,
} from "@/lib/clinician-schema";
import { cloudinaryReady, documentUrl, newBatchId, resourceTypeFor, signUpload, verifyUpload } from "@/lib/cloudinary";
import { fieldErrors, makeReference, type FormState } from "@/lib/booking-schema";
import { validInvite } from "@/lib/invite";
import { detailsTable, emailShell, esc, postWebhook, recipients, sendEmail } from "@/lib/notify";
import { site } from "@/lib/site";

const yes = (v: string) => (v === "yes" ? "Yes" : "No");
const labelOf = (options: readonly { value: string; label: string }[], v: string) => options.find((o) => o.value === v)?.label ?? v;

export type UploadTicket = { url: string; fields: Record<string, string | number> };

/**
 * Step 1 of an application with documents: sign one direct-to-Cloudinary upload per file.
 * Only invite holders can get upload permission, and only for the fields and formats we accept.
 */
export async function prepareUploads(
  invite: string,
  files: { field: string; name: string }[],
): Promise<{ tickets: UploadTicket[] } | { error: string }> {
  if (!validInvite(invite)) return { error: "This invitation link is no longer valid. Please contact SwissVision for a new one." };
  if (!cloudinaryReady) {
    console.error("Document upload requested but CLOUDINARY_* variables are not set");
    return { error: "Document uploads aren't available just now. Please try again later or contact SwissVision." };
  }
  if (!Array.isArray(files) || files.length === 0 || files.length > 20) return { error: "Please attach your documents again." };

  const batch = newBatchId();
  const counts: Record<string, number> = {};
  const tickets: UploadTicket[] = [];
  for (const { field, name } of files) {
    const spec = uploadFields.find((f) => f.name === field);
    const ext = extensionOf(String(name));
    if (!spec || !ext || !(spec.formats as readonly string[]).includes(ext)) return { error: `${name} isn't a file type we accept here.` };
    const n = (counts[field] = (counts[field] ?? 0) + 1);
    if (n > spec.maxFiles) return { error: `${spec.label}: ${tooManyFiles(spec.maxFiles).toLowerCase()}.` };
    const publicId = `${UPLOAD_ROOT}/${batch}/${field}-${n}${resourceTypeFor(ext) === "raw" ? `.${ext}` : ""}`;
    tickets.push(signUpload(publicId, ext, spec.formats));
  }
  return { tickets };
}

/** Step 2: the application itself, with the list of documents already stored on Cloudinary. */
export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  // Only people holding the invite link may submit.
  if (!validInvite(String(formData.get("invite") ?? ""))) {
    return { status: "error", message: "This invitation link is no longer valid. Please contact SwissVision for a new one." };
  }

  const raw: Record<string, unknown> = {};
  const values: Record<string, string> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v !== "string" || k.startsWith("$") || (multiFields as readonly string[]).includes(k)) continue;
    raw[k] = v;
    values[k] = v;
  }
  for (const k of multiFields) {
    raw[k] = formData.getAll(k).map(String);
    values[k] = (raw[k] as string[]).join("|");
  }

  // Spam traps: a hidden field bots fill in, and an implausibly fast submission.
  const startedAt = Number(raw.startedAt);
  if (raw.website || (startedAt && Date.now() - startedAt < 4000)) {
    return { status: "success", reference: makeReference("SVC") };
  }

  const parsed = clinicianSchema.safeParse(raw);
  const uploads = checkDocuments(formData.get("documents"), raw, verifyUpload);
  const errors = { ...(parsed.success ? {} : fieldErrors(parsed.error)), ...uploads.errors };
  if (!parsed.success || Object.keys(errors).length > 0) {
    const sorted = Object.fromEntries(Object.entries(errors).sort(([a], [b]) => fieldOrder.indexOf(a) - fieldOrder.indexOf(b)));
    return { status: "error", message: "A few details need your attention.", errors: sorted, values };
  }

  const a = parsed.data;
  const reference = makeReference("SVC");
  const submittedOn = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(new Date());

  // Signed links to each document on Cloudinary, grouped by field in form order.
  const documents = uploadFields.flatMap((f) => {
    const mine = uploads.docs.filter((d) => d.field === f.name);
    return mine.map((d, i) => ({ label: mine.length > 1 ? `${f.label} (${i + 1})` : f.label, name: d.name, url: documentUrl(d) }));
  });
  const documentLinks = documents.length
    ? `<h3 style="margin:28px 0 8px;font:600 11px/1 Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#19669a">8. Documents</h3>
       <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font:14px/1.5 Arial,sans-serif;color:#0b1220">${documents
         .map(
           (d) => `<tr>
             <td style="padding:8px 16px 8px 0;border-bottom:1px solid #ebe3d5;color:#8a8578;width:38%;vertical-align:top">${esc(d.label)}</td>
             <td style="padding:8px 0;border-bottom:1px solid #ebe3d5"><a href="${esc(d.url)}" style="color:#19669a">${esc(d.name)}</a></td>
           </tr>`,
         )
         .join("")}</table>`
    : "";

  try {
    await sendEmail({
      to: recipients("CLINICIANS_TO_EMAIL"),
      subject: `Practitioner application ${reference}: ${a.fullName} (${a.profession}, ${a.cities.join(" & ")})`,
      replyTo: a.email,
      html: emailShell(
        `Practitioner application · ${reference}`,
        detailsTable([
          [
            "1. Personal information",
            [
              ["Full name", a.fullName],
              ["Phone", a.phone],
              ["WhatsApp", a.whatsapp],
              ["Email", a.email],
              ["Residential address", a.address],
              ["City / State", a.cityState],
              ["Gender", a.gender],
              ["Emergency contact", `${a.emergencyName}, ${a.emergencyPhone}`],
            ],
          ],
          [
            "2. Professional qualifications",
            [
              ["Designation", `${a.profession} (registers with ${registrationBody[a.profession]})`],
              ["Institution of training", a.institution],
              ["Year of graduation", a.graduationYear],
              ["Current practising licence", yes(a.hasLicence)],
              ["Registration number", a.registrationNumber],
              ["Years of clinical experience", a.yearsExperience],
              ["Worked in a private clinic, hospital or community eye care setting", yes(a.priorSetting)],
              ["Current / most recent workplace", a.workplace],
            ],
          ],
          [
            "3. Clinical competence",
            [
              ["Can perform independently", a.procedures.join(", ")],
              ["Can identify conditions needing urgent referral", yes(a.urgentReferral)],
              ["Sudden vision loss / suspected acute glaucoma on a home visit", a.acuteCase],
              ["Will follow SwissVision protocols, privacy and referral procedures", yes(a.followProtocols)],
            ],
          ],
          [
            "4. Equipment owned or accessible",
            [
              ["Equipment", a.equipment.join(", ") || "None listed"],
              ["Other equipment", a.equipmentOther],
            ],
          ],
          [
            "5. Availability & coverage",
            [
              ["Cities", a.cities.join(", ")],
              ["Areas covered", a.areas],
              ["Available for out-of-state visits", yes(a.outOfState)],
              ["Days available", a.days.join(", ")],
              ["Public holidays", labelOf(holidayOptions, a.publicHolidays)],
            ],
          ],
          [
            "6. Professional conduct",
            [
              ["Handling an unhappy client", a.unhappyClient],
              ["Comfortable with high-net-worth and corporate clients", yes(a.premiumClients)],
              ["Will wear SwissVision-approved attire", yes(a.attire)],
              ["Will follow communication, punctuality and etiquette standards", yes(a.etiquette)],
            ],
          ],
          ["7. Commercial terms", [["Full-time or agreed fee-per-day arrangement", labelOf(feeOptions, a.feeArrangement)]]],
        ]) +
          documentLinks +
          detailsTable([
            [
              "9. Declaration",
              [
                ["Signed (typed name)", a.signature],
                ["Date", submittedOn],
              ],
            ],
          ]) +
          `<p style="font:13px/1.6 Arial,sans-serif;color:#8a8578;margin-top:24px">Document links are private to SwissVision: please don't forward this email. The applicant confirmed their information is accurate, consented to credential verification, agreed to SwissVision's clinical standards, privacy policies and procedures if onboarded, and confirmed they will not collect payment from patients. Please verify registration with ${esc(registrationBody[a.profession])} before onboarding.</p>`,
      ),
    });
  } catch (err) {
    console.error("Practitioner application email failed", err);
    return { status: "error", message: "We couldn't submit your application just now. Please try again shortly.", values };
  }

  try {
    await sendEmail({
      to: [a.email],
      subject: `Application received (${reference}) | ${site.name}`,
      html: emailShell(
        `Thank you, ${a.fullName.split(" ")[0]}.`,
        `<p style="font:15px/1.7 Arial,sans-serif;color:#0b1220">We have received your application to join SwissVision Home Eye Care. Our team will review your credentials and contact you about the next steps.</p>
         <p style="font:15px/1.7 Arial,sans-serif;color:#0b1220">Please note that submitting an application does not automatically qualify you for engagement with SwissVision.</p>
         <p style="font:13px/1.6 Arial,sans-serif;color:#8a8578;margin-top:28px">Reference: <b style="color:#0b1220">${reference}</b></p>`,
      ),
    });
  } catch (err) {
    console.error("Applicant confirmation email failed", err);
  }
  await postWebhook("clinician", { reference, ...a, documents });

  return { status: "success", reference };
}
