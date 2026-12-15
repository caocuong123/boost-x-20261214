// Boost X entry helper: validate POSTS.json, then copy it for the grader.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Input and output folders can be overridden through the environment.
const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const sourcePath = join(botDir, "POSTS.json");
const targetPath = join(outputDir, "POSTS.json");

// Read the entry file and fail clearly when it is missing.
if (!existsSync(sourcePath)) {
  throw new Error(`POSTS.json not found at ${sourcePath}`);
}
const raw = readFileSync(sourcePath, "utf8");
const data: unknown = JSON.parse(raw);

// The entry must be an object holding a posts array.
if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error('POSTS.json must contain a "posts" array');
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must list between 1 and 4 post URLs");
}

// Every entry has to point at a post on x.com.
const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`invalid x.com post URL: ${String(post)}`);
  }
}

// Copy the validated file into the output folder for grading.
mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, raw, "utf8");
console.log(`boost-x entry: copied POSTS.json with ${posts.length} post(s)`);
