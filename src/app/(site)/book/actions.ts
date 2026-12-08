"use server";

import { bookingSchema, crossFieldErrors, fieldErrors, makeReference, serviceOptions, type FormState } from "@/lib/booking-schema";
import { detailsTable, emailShell, esc, postWebhook, recipients, sendEmail } from "@/lib/notify";
import { payment, site } from "@/lib/site";

const formatDate = (iso?: string) =>
  iso
    ? new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(`${iso}T00:00:00Z`),
      )
    : "";

export async function requestAppointment(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === "string") as [string, string][],
  );
  const values = Object.fromEntries(Object.entries(raw).filter(([k]) => !k.startsWith("$")));

  // Spam traps: a hidden field bots fill in, and an implausibly fast submission.
  const startedAt = Number(raw.startedAt);
  if (raw.website || (startedAt && Date.now() - startedAt < 4000)) {
    return { status: "success", reference: makeReference() };
  }

  const parsed = bookingSchema.safeParse(raw);
  const errors = { ...(parsed.success ? {} : fieldErrors(parsed.error)), ...crossFieldErrors(raw) };
  if (!parsed.success || Object.keys(errors).length > 0) {
    // Report errors in the order the fields appear on the form.
    const order = Object.keys(bookingSchema.shape);
    const sorted = Object.fromEntries(Object.entries(errors).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b)));
    return { status: "error", message: "A few details need your attention.", errors: sorted, values };
  }

  const b = parsed.data;
  const reference = makeReference();
  const serviceLabel = serviceOptions.find((s) => s.id === b.service)?.label ?? b.service;
  const serviceDetail =
    b.service === "family"
      ? `${b.familySize} people`
      : b.service === "corporate"
        ? `${b.companyName} · approx. ${b.staffCount} staff`
        : b.service === "other"
          ? b.otherService
          : "";
  const yes = (v: string) => (v === "yes" ? "Yes" : "No");

  // The clinic notification is essential; if it fails the visitor must try again.
  try {
    await sendEmail({
      to: recipients("BOOKINGS_TO_EMAIL"),
      subject: `New appointment request ${reference}: ${b.fullName} (${b.city}, ${formatDate(b.preferredDate)})`,
      replyTo: b.email,
      html: emailShell(
        `New request · ${reference}`,
        `<p style="font:14px/1.6 Arial,sans-serif;color:#0b1220;margin:0">
          ${esc(b.fullName)} prefers to be contacted by <b>${b.contactMethod === "whatsapp" ? "WhatsApp" : "phone call"}</b>
          on <a href="tel:${esc(b.phone)}">${esc(b.phone)}</a>.
        </p>` +
          detailsTable([
            ["Contact", [["Full name", b.fullName], ["Phone (WhatsApp)", b.phone], ["Email", b.email], ["Preferred contact", b.contactMethod === "whatsapp" ? "WhatsApp" : "Call"]]],
            [
              "Service",
              [
                ["Service", serviceLabel],
                ["Details", serviceDetail],
                ["Payment", b.paymentMethod === "hmo" ? "HMO" : "Self-pay"],
                ["HMO provider", b.paymentMethod === "hmo" ? b.hmoProvider : ""],
                ["Enrollee / membership ID", b.paymentMethod === "hmo" ? b.hmoId : ""],
              ],
            ],
            [
              "Appointment",
              [
                ["Preferred date", formatDate(b.preferredDate)],
                ["Preferred time", b.preferredTime],
                ["Alternative date", formatDate(b.alternativeDate)],
                ["First SwissVision appointment", yes(b.firstVisit)],
              ],
            ],
            ["Location", [["City", b.city], ["Address", b.address], ["Estate / landmark", b.landmark], ["Gate / access notes", b.accessNotes]]],
            [
              "Additional information",
              [
                ["Eye concern", b.eyeConcern],
                ["Wears glasses / contacts", yes(b.wearsCorrection)],
                ["Special assistance", b.specialAssistance],
                ["Heard about us via", b.referral],
              ],
            ],
          ]),
      ),
    });
  } catch (err) {
    console.error("Booking notification failed", err);
    return {
      status: "error",
      message: "We couldn't send your request just now. Please try again, or call one of our branches.",
      values,
    };
  }

  // The visitor's confirmation and the webhook are best-effort.
  try {
    await sendEmail({
      to: [b.email],
      subject: `We've received your request (${reference}) | ${site.name}`,
      html: emailShell(
        `Thank you, ${b.fullName.split(" ")[0]}.`,
        `<p style="font:15px/1.7 Arial,sans-serif;color:#0b1220">
          We have received your request for a <b>${esc(serviceLabel)}</b> on
          <b>${esc(formatDate(b.preferredDate))}</b>, ${esc(b.preferredTime)}.
        </p>
        <p style="font:15px/1.7 Arial,sans-serif;color:#0b1220">
          This is a request, not yet a confirmed booking. A member of our team will
          ${b.contactMethod === "whatsapp" ? "message you on WhatsApp" : "call you"} on ${esc(b.phone)} to confirm the details.
        </p>
        <div style="margin-top:24px;padding:16px 20px;background:#f7f3ec;border-left:3px solid #2b8fd3;font:14px/1.6 Arial,sans-serif;color:#0b1220">
          <b>About payment</b><br />
          ${esc(payment.howToPay)}<br /><br />
          ${esc(payment.howNotToPay)}
        </div>
        <p style="font:13px/1.6 Arial,sans-serif;color:#8a8578;margin-top:28px">Your reference: <b style="color:#0b1220">${reference}</b></p>`,
      ),
    });

  } catch (err) {
    console.error("Confirmation email failed", err);
  }
  await postWebhook("appointment", { reference, ...b, serviceLabel });

  return { status: "success", reference };
}
