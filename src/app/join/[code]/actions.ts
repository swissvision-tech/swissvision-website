"use server";

import { clinicianSchema, validateFile } from "@/lib/clinician-schema";
import { fieldErrors, makeReference, type FormState } from "@/lib/booking-schema";
import { validInvite } from "@/lib/invite";
import { detailsTable, emailShell, postWebhook, recipients, sendEmail } from "@/lib/notify";
import { site } from "@/lib/site";

export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  // Only people holding the invite link may submit.
  if (!validInvite(String(formData.get("invite") ?? ""))) {
    return { status: "error", message: "This invitation link is no longer valid. Please contact SwissVision for a new one." };
  }

  const multi = ["cities", "availability", "equipment"] as const;
  const raw: Record<string, unknown> = {};
  const values: Record<string, string> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v !== "string" || k.startsWith("$")) continue;
    if ((multi as readonly string[]).includes(k)) continue;
    raw[k] = v;
    values[k] = v;
  }
  for (const k of multi) {
    raw[k] = formData.getAll(k).map(String);
    values[k] = (raw[k] as string[]).join("|");
  }

  const startedAt = Number(raw.startedAt);
  if (raw.website || (startedAt && Date.now() - startedAt < 4000)) {
    return { status: "success", reference: makeReference("SVC") };
  }

  const parsed = clinicianSchema.safeParse(raw);
  const errors = parsed.success ? {} : fieldErrors(parsed.error);
  const cv = formData.get("cv");
  const licence = formData.get("licence");
  const cvError = validateFile(cv, "CV");
  const licenceError = validateFile(licence, "practising licence");
  if (cvError) errors.cv = cvError;
  if (licenceError) errors.licence = licenceError;

  if (!parsed.success || cvError || licenceError) {
    return {
      status: "error",
      message: "A few details need your attention. For security, please re-attach your documents.",
      errors,
      values,
    };
  }

  const a = parsed.data;
  const reference = makeReference("SVC");
  const ext = (f: File) => f.name.split(".").pop()?.toLowerCase() ?? "pdf";
  const safeName = a.fullName.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  const cvFile = cv as File;
  const licenceFile = licence as File;

  try {
    await sendEmail({
      to: recipients("CLINICIANS_TO_EMAIL"),
      subject: `Clinician application ${reference}: ${a.fullName} (${a.profession}, ${a.cities.join(" & ")})`,
      replyTo: a.email,
      attachments: [
        { filename: `${safeName}-CV.${ext(cvFile)}`, content: Buffer.from(await cvFile.arrayBuffer()) },
        { filename: `${safeName}-Licence.${ext(licenceFile)}`, content: Buffer.from(await licenceFile.arrayBuffer()) },
      ],
      html: emailShell(
        `Clinician application · ${reference}`,
        detailsTable([
          ["Applicant", [["Full name", a.fullName], ["Email", a.email], ["Phone", a.phone], ["LinkedIn", a.linkedin]]],
          [
            "Credentials",
            [
              ["Profession", a.profession],
              ["Registration body", a.regulator],
              ["Registration / folio no.", a.registrationNumber],
              ["Years of experience", a.yearsExperience],
              ["Current practice", a.currentPractice],
            ],
          ],
          [
            "Coverage & availability",
            [
              ["Cities", a.cities.join(", ")],
              ["Areas covered", a.areas],
              ["Availability", a.availability.join(", ")],
              ["Own transport", a.ownTransport === "yes" ? "Yes" : "No"],
              ["Own portable equipment", a.equipment.join(", ") || "None listed"],
            ],
          ],
          ["About", [["Notes", a.about]]],
        ]) +
          `<p style="font:13px/1.6 Arial,sans-serif;color:#8a8578;margin-top:24px">CV and licence are attached. Please verify registration with the relevant board before onboarding. The applicant has confirmed they will not collect payment from patients.</p>`,
      ),
    });
  } catch (err) {
    console.error("Clinician application email failed", err);
    return { status: "error", message: "We couldn't submit your application just now. Please try again shortly.", values };
  }

  try {
    await sendEmail({
      to: [a.email],
      subject: `Application received (${reference}) | ${site.name}`,
      html: emailShell(
        `Thank you, ${a.fullName.split(" ")[0]}.`,
        `<p style="font:15px/1.7 Arial,sans-serif;color:#0b1220">We have received your application to join the SwissVision clinician network. Our team will review your credentials and contact you about the next steps.</p>
         <p style="font:13px/1.6 Arial,sans-serif;color:#8a8578;margin-top:28px">Reference: <b style="color:#0b1220">${reference}</b></p>`,
      ),
    });
  } catch (err) {
    console.error("Applicant confirmation email failed", err);
  }
  await postWebhook("clinician", { reference, ...a });

  return { status: "success", reference };
}
