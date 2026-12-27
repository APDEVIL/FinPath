// Enlarge, greyscale and invert dark screenshots before OCR
async function prepare(file: File) {
  const img = await createImageBitmap(file);
  const s = Math.max(1, Math.min(3, 1400 / img.width));
  const c = document.createElement("canvas");
  c.width = img.width * s; c.height = img.height * s;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height);
  const p = d.data;
  let sum = 0;
  for (let i = 0; i < p.length; i += 4) sum += p[i]! * 0.3 + p[i + 1]! * 0.6 + p[i + 2]! * 0.1;
  const dark = sum / (p.length / 4) < 128;
  for (let i = 0; i < p.length; i += 4) {
    const y = p[i]! * 0.3 + p[i + 1]! * 0.6 + p[i + 2]! * 0.1;
    p[i] = p[i + 1] = p[i + 2] = dark ? 255 - y : y;
  }
  g.putImageData(d, 0, 0);
  return c;
}

export function parse(text: string, kind: "recipient" | "victim") {
  const label = kind === "victim" ? /\bTo\s*[:;]/i : /\bFrom\s*[:;]/i;
  const start = text.search(label);
  const part = start >= 0 ? text.slice(start) : "";
  const id = part.match(/([a-z0-9._-]+)\s?@\s?([a-z]+)/i);
  return {
    ref: text.match(/(?<!\d)\d{12}(?!\d)/)?.[0] ?? "",
    senderId: id ? `${id[1]!.replace(/^[._-]+/, "")}@${id[2]}` : "",
    amount: text.match(/(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d\d)?)/i)?.[1]?.replace(/,/g, "") ?? "",
    when: text.match(/\d{1,2} [A-Z][a-z]{2,8} \d{4},? *\d{1,2}[:.]\d\d *[ap]m/i)?.[0] ?? "",
    app: text.match(/G(?:oogle)? ?Pay|PhonePe(?=[\s\S]*Google Pay)|Paytm|BHIM|PhonePe/i)?.[0] ?? "",
  };
}

export async function readScreenshot(file: File, kind: "recipient" | "victim") {
  const { recognize } = await import("tesseract.js");
  const { data } = await recognize(await prepare(file), "eng");
  return parse(data.text, kind);
}