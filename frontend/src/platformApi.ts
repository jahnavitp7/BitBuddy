export async function api(path: string, body?: unknown) {
  const r = await fetch("/api/platform/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const d = await r.json();
  if (!r.ok)
    throw Error(typeof d.detail === "string" ? d.detail : "Request failed");
  return d;
}
export async function extract(kind: string, file: Blob) {
  const r = await fetch("/api/platform/extract/" + kind, {
    method: "POST",
    body: file,
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.detail);
  return d;
}
export type Entry = { kind: string; key: string; value: any; updated: string };
export type Save = (kind: string, key: string, value: any) => Promise<void>;
