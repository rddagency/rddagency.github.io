// Optional helper for changing the production URL or adding a verification token.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const [address, token] = process.argv.slice(2);
const url = new URL(address);
if (
  url.protocol !== "https:" ||
  url.username ||
  url.password ||
  url.search ||
  url.hash ||
  !/^\/[A-Za-z0-9_./-]*$/.test(url.pathname)
)
  throw Error("Use a clean HTTPS site address including the repository path if applicable.");
if (token && !/^[a-zA-Z0-9_-]+$/.test(token)) throw Error("Supply only the verification content value.");
const next = url.href.replace(/\/*$/, "/");
const current = readFileSync(join(root, "sitemap.xml"), "utf8").match(/<loc>([^<]+)<\/loc>/)[1];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith(".") && entry.name !== "node_modules") walk(path);
      continue;
    }
    if (!entry.isFile() || !/(\.html$|^robots\.txt$|^sitemap\.xml$)/.test(entry.name)) continue;
    const original = readFileSync(path, "utf8");
    let text = original.replaceAll(current, next);
    if (path === join(root, "index.html")) {
      const marker = "<!-- Google Search Console verification tag goes here -->";
      if (current !== next || token)
        text = text.replace(/<meta\s+name="google-site-verification"[^>]*>/g, marker);
      if (token)
        text = text.replace(marker, '<meta name="google-site-verification" content="' + token + '">');
    }
    if (original !== text) writeFileSync(path, text);
  }
}
walk(root);
console.log("Site URL:", next);
