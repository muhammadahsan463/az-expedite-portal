import fs from "fs";
import path from "path";
import { createCanvas } from "@napi-rs/canvas";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const pdfPath = path.join(process.cwd(), "public/templates/agreement.pdf");
const outDir = path.join(process.cwd(), "public/templates/pages");
fs.mkdirSync(outDir, { recursive: true });

const data = new Uint8Array(fs.readFileSync(pdfPath));
const doc = await pdfjs.getDocument({
  data,
  useSystemFonts: true,
  disableFontFace: true,
}).promise;

console.log("pages", doc.numPages);

for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const scale = 2;
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(Math.floor(viewport.width), Math.floor(viewport.height));
  const ctx = canvas.getContext("2d");
  await page.render({
    canvasContext: ctx,
    viewport,
  }).promise;
  const out = path.join(outDir, `page-${i}.jpg`);
  fs.writeFileSync(out, canvas.toBuffer("image/jpeg"));
  console.log("wrote", out, fs.statSync(out).size);
}

console.log("done");
