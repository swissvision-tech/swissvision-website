import { validInvite } from "@/lib/invite";
import { checkEmail } from "@/lib/notify";

/**
 * Staff-only check that the live server can send email. Shows which mail settings are present
 * (never their values) and Gmail's answer to a test login. No email is sent.
 *
 *   curl -X POST -H "x-check-key: <CLINICIAN_INVITE_CODE>" https://<site>/api/mail-check
 */
export async function POST(request: Request) {
  const headers = { "cache-control": "no-store", "x-robots-tag": "noindex" };
  if (!validInvite(request.headers.get("x-check-key") ?? "")) {
    return new Response("Not found", { status: 404, headers });
  }
  return Response.json(await checkEmail(), { headers });
}
