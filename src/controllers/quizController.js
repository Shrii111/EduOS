import fsp from "fs/promises";
import path from "path";
import { BASE_DIR } from "../core/fileSystem.js";

const historyFile = path.join(BASE_DIR, "quiz", "history.json");

async function ensureFile() {
  try {
    await fsp.mkdir(path.dirname(historyFile), { recursive: true });
    await fsp.access(historyFile).catch(async () => {
      await fsp.writeFile(historyFile, "[]", "utf8");
    });
  } catch {}
}

export async function getHistory(req, res) {
  try {
    await ensureFile();
    const data = await fsp.readFile(historyFile, "utf8");
    const arr = JSON.parse(data || "[]");
    res.json({ history: arr });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
}

export async function addAttempt(req, res) {
  try {
    await ensureFile();
    const { attempt } = req.body || {};
    if (!attempt || typeof attempt !== "object") return res.status(400).json({ error: "attempt object required" });
    const raw = await fsp.readFile(historyFile, "utf8");
    const arr = JSON.parse(raw || "[]");
    arr.push(attempt);
    await fsp.writeFile(historyFile, JSON.stringify(arr, null, 2), "utf8");
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
}
