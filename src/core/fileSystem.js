import fs from "fs";
import fsp from "fs/promises";
import path from "path";

export const BASE_DIR = process.env.FS_BASE_DIR
  ? path.resolve(process.env.FS_BASE_DIR)
  : path.resolve(process.cwd(), "data");

// Ensure BASE_DIR exists
try { fs.mkdirSync(BASE_DIR, { recursive: true }); } catch {}

export function resolveSafe(relOrAbs) {
  const p = path.isAbsolute(relOrAbs)
    ? relOrAbs
    : path.resolve(BASE_DIR, relOrAbs);
  // Return the normalized path without sandbox restriction
  return path.resolve(p);
}

export async function statSafe(rel) {
  const full = resolveSafe(rel);
  const st = await fsp.stat(full);
  return { full, st };
}

export async function listDir(rel = ".") {
  const dir = resolveSafe(rel);
  const names = await fsp.readdir(dir);
  const items = await Promise.all(
    names.map(async (name) => {
      const p = path.join(dir, name);
      const st = await fsp.stat(p);
      return {
        name,
        path: path.relative(BASE_DIR, p),
        isDir: st.isDirectory(),
        size: st.size,
        mtime: st.mtimeMs,
        ctime: st.ctimeMs,
      };
    })
  );
  return { base: path.relative(process.cwd(), BASE_DIR), path: path.relative(BASE_DIR, dir), items };
}

export async function readFile(rel) {
  const full = resolveSafe(rel);
  return await fsp.readFile(full, "utf8");
}

export async function writeFile(rel, content = "") {
  const full = resolveSafe(rel);
  await fsp.mkdir(path.dirname(full), { recursive: true });
  await fsp.writeFile(full, content, "utf8");
}

export async function makeDir(rel) {
  const full = resolveSafe(rel);
  await fsp.mkdir(full, { recursive: true });
}

export async function remove(rel) {
  const full = resolveSafe(rel);
  await fsp.rm(full, { recursive: true, force: true });
}

export async function move(fromRel, toRel) {
  const from = resolveSafe(fromRel);
  const to = resolveSafe(toRel);
  await fsp.mkdir(path.dirname(to), { recursive: true });
  await fsp.rename(from, to);
}

export async function copy(fromRel, toRel) {
  const from = resolveSafe(fromRel);
  const to = resolveSafe(toRel);
  const st = await fsp.stat(from);
  await fsp.mkdir(path.dirname(to), { recursive: true });
  if (st.isDirectory()) {
    await copyDir(from, to);
  } else {
    await fsp.copyFile(from, to);
  }
}

async function copyDir(src, dest) {
  await fsp.mkdir(dest, { recursive: true });
  const entries = await fsp.readdir(src, { withFileTypes: true });
  for (const e of entries) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) await copyDir(s, d);
    else await fsp.copyFile(s, d);
  }
}

export async function search(rel, q) {
  const dir = resolveSafe(rel || ".");
  const results = [];
  async function walk(current) {
    const entries = await fsp.readdir(current, { withFileTypes: true });
    for (const e of entries) {
      const p = path.join(current, e.name);
      const relPath = path.relative(BASE_DIR, p);
      if (e.isDirectory()) {
        await walk(p);
      } else {
        if (e.name.toLowerCase().includes(q.toLowerCase())) {
          results.push({ relPath, hit: "name" });
        } else {
          try {
            const content = await fsp.readFile(p, "utf8");
            if (content.toLowerCase().includes(q.toLowerCase())) results.push({ relPath, hit: "content" });
          } catch {}
        }
      }
    }
  }
  await walk(dir);
  return results;
}

