import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import { readFileSync } from "fs";
import path from "path";
import { put } from "@vercel/blob";

const W = 1122, H = 1402;
const root = process.cwd();
const fontB64 = readFileSync(path.join(root, "sindhi.ttf")).toString("base64");
const baseB64 = readFileSync(path.join(root, "template_base.png")).toString("base64");
const logoB64 = readFileSync(path.join(root, "logo.png")).toString("base64");
const defaultPhotoB64 = readFileSync(path.join(root, "default-photo.jpg")).toString("base64");

function html(headline, photoUrl) {
  const photoSrc = (photoUrl && /^https?:\/\//.test(photoUrl))
    ? photoUrl
    : `data:image/jpeg;base64,${defaultPhotoB64}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:'Sindhi';src:url(data:font/ttf;base64,${fontB64}) format('truetype');}
  *{margin:0;padding:0;box-sizing:border-box}
  .stage{position:relative;width:${W}px;height:${H}px;
    background:url(data:image/png;base64,${baseB64});background-size:${W}px ${H}px;}
  .photo{position:absolute;top:0;left:0;width:${W}px;height:774px;object-fit:cover;}
  .logo{position:absolute;top:34px;right:34px;width:140px;}
  .headline{position:absolute;top:790px;right:52px;left:100px;height:465px;
    display:flex;align-items:center;justify-content:flex-end;
    direction:rtl;text-align:right;color:#fff;
    font-family:'Sindhi';font-size:80px;line-height:1.5;
    text-shadow:3px 3px 4px rgba(70,0,0,.7);}
  </style></head><body>
  <div class="stage">
    <img class="photo" src="${photoSrc}"/>
    <img class="logo" src="data:image/png;base64,${logoB64}"/>
    <div class="headline">${String(headline).replace(/</g, "&lt;")}</div>
  </div></body></html>`;
}

export async function renderImage({ headline, photoUrl, id }) {
  const browser = await puppeteer.launch({
    args: chromium.args,
    executablePath: await chromium.executablePath(),
    headless: true,
    defaultViewport: { width: W, height: H },
  });
  const page = await browser.newPage();
  await page.setContent(html(headline, photoUrl), { waitUntil: "networkidle0" });
  const buf = await page.screenshot({ type: "png" });
  await browser.close();
  const { url } = await put(`news/${id}.png`, buf, { access: "public", contentType: "image/png" });
  return url;
}
