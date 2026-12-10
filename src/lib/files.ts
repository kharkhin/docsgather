import { get, set, del } from "idb-keyval";
import JSZip from "jszip";
import type { Client, DocRequest, FileMeta } from "./types";
import { slug } from "./util";

// Uploaded file bytes live in the browser's IndexedDB in this prototype.
// In production they move to private object storage with signed, expiring links.

export async function saveFile(id: string, file: Blob) {
  await set(`file:${id}`, file);
}

export async function loadFile(meta: FileMeta): Promise<Blob> {
  const blob = meta.demo ? undefined : await get<Blob>(`file:${meta.id}`);
  if (blob) return blob;
  return new Blob(
    [`DocsGather demo file\n\nThis stands in for "${meta.name}", which was seeded as sample data.\n`],
    { type: "text/plain" },
  );
}

export async function deleteFile(id: string) {
  await del(`file:${id}`);
}

function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function downloadOne(meta: FileMeta) {
  const blob = await loadFile(meta);
  triggerDownload(blob, meta.demo ? meta.name.replace(/\.[^.]+$/, "") + " (demo).txt" : meta.name);
}

/** One folder per checklist item, numbered in checklist order. */
export async function downloadZip(req: DocRequest, client: Client | undefined) {
  const zip = new JSZip();
  const root = zip.folder(slug(client?.company ?? "client") + "-" + slug(req.title))!;
  let count = 0;
  for (const [idx, item] of req.items.entries()) {
    const folderName = `${String(idx + 1).padStart(2, "0")}-${slug(item.label)}`;
    if (item.files.length) {
      const f = root.folder(folderName)!;
      for (const meta of item.files) {
        const blob = await loadFile(meta);
        f.file(meta.demo ? meta.name + ".txt" : meta.name, blob);
        count++;
      }
    }
    if (item.value) {
      root.folder(folderName)!.file("answer.txt", `${item.label}\n\n${item.value}\n`);
      count++;
    }
  }
  const log = req.events.map((e) => `${e.at}\t${e.actor}\t${e.text}`).join("\n");
  root.file("audit-trail.tsv", "time\tactor\tevent\n" + log + "\n");
  const blob = await zip.generateAsync({ type: "blob" });
  triggerDownload(blob, `${slug(client?.company ?? "client")}-${slug(req.title)}.zip`);
  return count;
}
