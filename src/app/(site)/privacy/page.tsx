import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy notice" };

// NOTE: Template wording — have the client (and ideally their legal adviser) review before launch.
export default function PrivacyPage() {
  const sections: [string, string][] = [
    [
      "What we collect",
      "When you request an appointment we collect your name, phone number, email address, the address of the visit, and the health information you choose to share with us, such as eye concerns or whether you wear glasses.",
    ],
    [
      "Why we collect it",
      "We use this information only to arrange and confirm your appointment, to prepare your clinician for the visit, and to provide your care and follow-up. We do not sell your information or use it for unrelated marketing.",
    ],
    [
      "Who can see it",
      `Your information is available only to the ${site.parent} team and the clinician assigned to your visit. Our email and hosting providers process it on our behalf.`,
    ],
    [
      "How long we keep it",
      "We keep appointment and clinical records for as long as needed to provide your care and to meet our legal and professional obligations.",
    ],
    [
      "Your rights",
      `Under the Nigeria Data Protection Act 2023 you may ask to see, correct or delete your personal information, or withdraw your consent, at any time. Contact us at ${site.email}.`,
    ],
  ];
  return (
    <section className="container-lux max-w-3xl py-24">
      <p className="eyebrow text-brand-deep">Privacy notice</p>
      <h1 className="display mt-6 text-5xl">Your privacy matters.</h1>
      <div className="mt-14 grid gap-10">
        {sections.map(([h, p]) => (
          <div key={h} className="border-t border-ink/10 pt-8">
            <h2 className="font-display text-2xl">{h}</h2>
            <p className="mt-3 leading-relaxed text-ink/70">{p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
