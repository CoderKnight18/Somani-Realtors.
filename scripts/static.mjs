import { readdir, copyFile, writeFile } from "node:fs/promises";
import path from "node:path";
if (process.env.STATIC_DEMO === "1") {
  // Serve both the nested Windows export and the flat segment URL requested by Next's browser router.
  for (const file of await readdir("out", { recursive: true })) {
    if (!file.endsWith(".txt")) continue;
    const parts = file.split(path.sep);
    const start = parts.findIndex((p) => p.startsWith("__next."));
    if (start < 0 || start === parts.length - 1) continue;
    const alias = path.join(
      "out",
      ...parts.slice(0, start),
      parts.slice(start).join("."),
    );
    await copyFile(path.join("out", file), alias);
  }
  await writeFile("out/.nojekyll", "");
}
