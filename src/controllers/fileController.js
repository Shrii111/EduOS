import {
  listDir,
  readFile as readFileCore,
  writeFile as writeFileCore,
  makeDir,
  remove,
  move,
  copy,
  search,
  BASE_DIR,
} from "../core/fileSystem.js";

export async function getBase(req, res) {
  res.json({ baseDir: BASE_DIR });
}

export async function list(req, res) {
  try {
    const { path = "." } = req.query;
    const data = await listDir(path);
    res.json(data);
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

export async function read(req, res) {
  try {
    const { path } = req.query;
    if (!path) return res.status(400).json({ error: "path is required" });
    const content = await readFileCore(path);
    res.type("text/plain").send(content);
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

export async function write(req, res) {
  try {
    const { path, content = "" } = req.body || {};
    if (!path) return res.status(400).json({ error: "path is required" });
    await writeFileCore(path, String(content));
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

export async function mkdir(req, res) {
  try {
    const { path } = req.body || {};
    if (!path) return res.status(400).json({ error: "path is required" });
    await makeDir(path);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

export async function removePath(req, res) {
  try {
    const { path } = req.body || {};
    if (!path) return res.status(400).json({ error: "path is required" });
    await remove(path);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

export async function movePath(req, res) {
  try {
    const { from, to } = req.body || {};
    if (!from || !to) return res.status(400).json({ error: "from and to are required" });
    await move(from, to);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

export async function copyPath(req, res) {
  try {
    const { from, to } = req.body || {};
    if (!from || !to) return res.status(400).json({ error: "from and to are required" });
    await copy(from, to);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

export async function searchFs(req, res) {
  try {
    const { path = ".", q = "" } = req.query;
    if (!q) return res.status(400).json({ error: "q (query) is required" });
    const results = await search(String(path), String(q));
    res.json({ results });
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
}

