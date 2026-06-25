import { Client } from "@notionhq/client";
export const notion = new Client({ auth: process.env.NOTION_TOKEN });
const DB = process.env.NOTION_DB_ID;

export async function queryByStatus(status) {
  const r = await notion.databases.query({
    database_id: DB,
    filter: { property: "Status", status: { equals: status } },
  });
  return r.results;
}

export async function setStatus(pageId, status, extra = {}) {
  await notion.pages.update({
    page_id: pageId,
    properties: { Status: { status: { name: status } }, ...extra },
  });
}

export async function createNews({ headline, detail, source, category, date, image }) {
  const properties = {
    "Headline (Sindhi)": { title: [{ text: { content: headline } }] },
    "News Detail": { rich_text: [{ text: { content: detail || "" } }] },
    "Source / Channel": { rich_text: [{ text: { content: source || "" } }] },
    "Category": { select: { name: category } },
    "Status": { status: { name: "New" } },
    "Date": { date: { start: date } },
  };
  if (image) properties["Image"] = { files: [{ name: "photo.jpg", external: { url: image } }] };
  await notion.pages.create({ parent: { database_id: DB }, properties });
}

export async function exists(headline) {
  const r = await notion.databases.query({
    database_id: DB,
    filter: { property: "Headline (Sindhi)", title: { equals: headline } },
    page_size: 1,
  });
  return r.results.length > 0;
}

export function getProp(page, name, type) {
  const p = page.properties[name];
  if (!p) return "";
  if (type === "title") return p.title?.[0]?.plain_text || "";
  if (type === "rich_text") return p.rich_text?.[0]?.plain_text || "";
  if (type === "select") return p.select?.name || "";
  if (type === "url") return p.url || "";
  if (type === "files") return p.files?.[0]?.external?.url || p.files?.[0]?.file?.url || "";
  return "";
}
