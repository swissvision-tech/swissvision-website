import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import type { UploadedDocument } from "./clinician-schema";

/**
 * Practitioner documents (licences, IDs, CVs…) go straight from the applicant's browser to
 * Cloudinary, so they never pass through the site's server. They are stored as
 * "authenticated" assets: not public, and only viewable through signed links like the ones
 * in the application email.
 */
const cloud = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

export const cloudinaryReady = !!(cloud && apiKey && apiSecret);
if (cloudinaryReady) {
  cloudinary.config({ cloud_name: cloud, api_key: apiKey, api_secret: apiSecret, secure: true, urlAnalytics: false });
}

export { UPLOAD_ROOT } from "./clinician-schema";

/** Word files are stored as raw files; PDFs and photos as images. */
export const resourceTypeFor = (ext: string) => (ext === "doc" || ext === "docx" ? "raw" : "image");

/** A random folder name for one batch of uploads. */
export const newBatchId = () => randomBytes(9).toString("base64url");

/** Signed parameters for one direct browser upload. */
export function signUpload(publicId: string, ext: string, allowedFormats: readonly string[]) {
  const resourceType = resourceTypeFor(ext);
  const params: Record<string, string | number> = {
    public_id: publicId,
    type: "authenticated",
    tags: "practitioner-application",
    timestamp: Math.round(Date.now() / 1000),
  };
  // Cloudinary checks image/PDF formats itself; raw files are named with their extension instead.
  if (resourceType === "image") params.allowed_formats = allowedFormats.filter((f) => f !== "doc" && f !== "docx").join(",");
  const signature = cloudinary.utils.api_sign_request(params, apiSecret!);
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud}/${resourceType}/upload`,
    fields: { ...params, api_key: apiKey!, signature },
  };
}

/** True when Cloudinary really stored this file for us (its response signature checks out). */
export function verifyUpload(doc: UploadedDocument) {
  if (!apiSecret) return false;
  // Cloudinary signs its upload response as sha1("public_id=…&version=…" + API secret).
  const expected = createHash("sha1").update(`public_id=${doc.publicId}&version=${doc.version}${apiSecret}`).digest("hex");
  const given = Buffer.from(doc.signature);
  return given.length === expected.length && timingSafeEqual(given, Buffer.from(expected));
}

/** A signed link to view or download a stored document. */
export function documentUrl(doc: UploadedDocument) {
  return cloudinary.url(doc.publicId, {
    resource_type: doc.resourceType,
    type: "authenticated",
    sign_url: true,
    version: doc.version,
    ...(doc.resourceType === "image" ? { format: doc.format } : {}),
  });
}
