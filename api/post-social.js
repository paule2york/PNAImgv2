import { queryByStatus, setStatus, getProp } from "../lib/notion.js";
import { postFacebook, postInstagram } from "../lib/social.js";

export default async function handler(req, res) {
  if (req.query.secret !== process.env.CRON_SECRET) return res.status(401).end();
  const rows = await queryByStatus("Ready to Post");
  let posted = 0;
  for (const page of rows) {
    const imageUrl = getProp(page, "Image", "files");
    const headline = getProp(page, "Headline (Sindhi)", "title");
    const detail = getProp(page, "News Detail", "rich_text");
    const caption = `${headline}\n\n${detail}\n\n#PNASindhi #SindhiNews #Pakistan`;
    const fbId = await postFacebook(imageUrl, caption);
    let igId = "";
    try { igId = await postInstagram(imageUrl, caption); } catch (e) {}
    const link = fbId ? ("https://www.facebook.com/" + fbId) : "";
    await setStatus(page.id, "Posted", { "Post Link": { url: link || null } });
    posted++;
  }
  res.json({ ok: true, posted });
}
