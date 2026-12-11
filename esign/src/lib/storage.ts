import fs from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";

export async function saveSignedPdfBytes(
  agreementId: string,
  bytes: Uint8Array
): Promise<string> {
  const filename = `signed/${agreementId}.pdf`;

  // Prefer Vercel Blob in production
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(filename, Buffer.from(bytes), {
      access: "public",
      contentType: "application/pdf",
      addRandomSuffix: false,
      allowOverwrite: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  }

  const dir = path.join(process.cwd(), "storage", "signed");
  await fs.mkdir(dir, { recursive: true });
  const fullPath = path.join(dir, `${agreementId}.pdf`);
  await fs.writeFile(fullPath, bytes);
  return path.join("storage", "signed", `${agreementId}.pdf`);
}

export async function readSignedPdfBytes(storedPath: string): Promise<Uint8Array> {
  if (storedPath.startsWith("http://") || storedPath.startsWith("https://")) {
    const res = await fetch(storedPath);
    if (!res.ok) throw new Error("Signed PDF not found in blob storage");
    return new Uint8Array(await res.arrayBuffer());
  }

  const fullPath = path.isAbsolute(storedPath)
    ? storedPath
    : path.join(process.cwd(), storedPath);
  return new Uint8Array(await fs.readFile(fullPath));
}
