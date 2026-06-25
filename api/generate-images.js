import { queryByStatus, setStatus, getProp } from "../lib/notion.js";
import { renderImage } from "../lib/render.js";

export default async function handler(req, res) {
  if (req.query.secret !== process.env.CRON_SECRET) return res.status(401).end();
  const rows = await queryByStatus("Approved");
  let done = 0;
  for (const page of rows) {
    const headline = getProp(page, "Headline (Sindhi)", "title");
    // ASLI article photo mile to wahi, warna render.js khud default-photo inline kar dega
    const photo = getProp(page, "Image", "files") || "";
    const url = await renderImage({ headline, photoUrl: photo, id: page.id });
    await setStatus(page.id, "Image Review", {
      "Image": { files: [{ name: "news.png", external: { url } }] },
    });
    done++;
  }
  res.json({ ok: true, done });
}
