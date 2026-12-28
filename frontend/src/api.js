export const api = {
  get: (path) => fetch(`/api${path}`).then((r) => r.json()),
  post: (path, body) =>
    fetch(`/api${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json()),
  upload: async (path, file) => {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch(`/api${path}`, { method: "POST", body: fd });
    const data = await r.json();
    if (!r.ok) throw new Error(JSON.stringify(data.detail || data));
    return data;
  },
};