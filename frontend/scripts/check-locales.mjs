import fs from "node:fs";
import path from "node:path";

const localesDir = path.resolve(process.cwd(), "locales");
const base = JSON.parse(fs.readFileSync(path.join(localesDir, "en.json"), "utf8"));
const baseKeys = Object.keys(base);

let hasError = false;
for (const file of fs.readdirSync(localesDir).filter((f) => f.endsWith(".json") && f !== "en.json")) {
  const data = JSON.parse(fs.readFileSync(path.join(localesDir, file), "utf8"));
  const keys = Object.keys(data);
  const missing = baseKeys.filter((k) => !(k in data) || !String(data[k]).trim());
  const extra = keys.filter((k) => !(k in base));
  if (missing.length || extra.length) {
    hasError = true;
    console.error(`${file}: missing=${missing.join(",") || "none"} extra=${extra.join(",") || "none"}`);
  } else {
    console.log(`${file}: OK (${keys.length} keys)`);
  }
}

if (hasError) process.exit(1);
