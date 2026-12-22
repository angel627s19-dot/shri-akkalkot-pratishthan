import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

function detectImageExtension(buffer: Buffer): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mime: "image/png", ext: "png" };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

export async function saveUploadedImage(params: {
  file: File;
  folder: "gallery" | "pages" | "events" | "avatars" | "branding";
  maxSizeBytes?: number;
}): Promise<{ url: string; mimeType: string; sizeBytes: number; storageProvider: "cloudinary" | "local" }> {
  const maxBytes = params.maxSizeBytes ?? 5 * 1024 * 1024;
  if (params.file.size === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (params.file.size > maxBytes) {
    throw new Error(`File exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  }
  if (params.file.type && !ALLOWED_IMAGE_TYPES.has(params.file.type)) {
    throw new Error("Unsupported image format. Only JPG, PNG, and WEBP are allowed.");
  }

  const arrayBuffer = await params.file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const detected = detectImageExtension(buffer);
  if (!detected) {
    throw new Error("Invalid image file contents. Magic bytes verification failed.");
  }

  // Upload to Cloudinary if credentials are configured
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `shri-akkalkot-pratishthan/${params.folder}`;
    const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(signatureBase).digest("hex");

    const formData = new FormData();
    formData.append("file", new Blob([buffer], { type: detected.mime }), `upload.${detected.ext}`);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Cloudinary upload failed: ${errText}`);
    }
    const data = (await res.json()) as { secure_url?: string };
    if (!data.secure_url) {
      throw new Error("Cloudinary did not return a secure URL.");
    }
    return {
      url: data.secure_url,
      mimeType: detected.mime,
      sizeBytes: buffer.length,
      storageProvider: "cloudinary",
    };
  }

  // Fallback to validated secure local file storage under public/uploads/
  const uploadDir = path.join(process.cwd(), "public", "uploads", params.folder);
  await fs.mkdir(uploadDir, { recursive: true });
  const fileName = `${crypto.randomUUID()}.${detected.ext}`;
  const fullPath = path.join(uploadDir, fileName);
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/uploads/${params.folder}/${fileName}`,
    mimeType: detected.mime,
    sizeBytes: buffer.length,
    storageProvider: "local",
  };
}
