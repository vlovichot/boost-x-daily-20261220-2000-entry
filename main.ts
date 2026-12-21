import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const data = JSON.parse(readFileSync(source, "utf8"));

if (!data || !Array.isArray(data.posts)) throw new Error("POSTS.json must have a posts array");
const posts: string[] = data.posts;
if (posts.length < 1 || posts.length > 4)
  throw new Error(`POSTS.json must list between 1 and 4 posts, but it lists ${posts.length}`);

const pattern = /^https:\/\/x\.com\/sjwlowic\/status\/(\d+)$/;
const ids: bigint[] = [];
const seen = new Set<string>();
for (const url of posts) {
  const m = pattern.exec(url);
  if (!m) throw new Error(`invalid post URL: ${url}`);
  if (seen.has(url)) throw new Error(`duplicate post: ${url}`);
  seen.add(url);
  ids.push(BigInt(m[1]));
}
for (let i = 1; i < ids.length; i++) {
  if (ids[i] <= ids[i - 1]) throw new Error("post ids must be ascending");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2] ?? ".";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`ok: ${posts.length} posts validated, wrote ${join(outDir, "POSTS.json")}`);
process.exit(0);
